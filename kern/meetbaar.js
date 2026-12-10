// Meetbaar maken: open plekken vullen met een waarde, een letterlijk citaat en een zekerheid volgens
// vaste regels; de ambtenaar beslist. Geen taalmodel kiest hier iets: de ingespoten signaalgever levert
// alleen signalen. Zuiver: een dossier erin, een nieuw dossier eruit; geen klok, schijf of netwerk.
//
// De laatste parameter `magDefinitief(dossier) → Poort` is de poort (kern/poort.js); index.js bindt haar,
// net als de bundel. Concept, opgesteld met hulp van AI; geen juridisch advies.

import { KernFout } from './fout.js';
import { vindCitaat, zinnen } from './bronnen.js';
import { MEETREGELS, grootheidVan, plekVorm, waardenIn, waardeInTekst } from './meetregels.js';

/** @typedef {import('./typen.js').Dossier} Dossier */
/** @typedef {import('./typen.js').Bron} Bron */
/** @typedef {import('./typen.js').Kandidaat} Kandidaat */

// Volgorde en zekerheid per soort bron (systeem/ONTWERP-MEETBAAR.md §5). De zekerheid zegt hoe sterk de
// bron is, niet of de waarde past: dat beoordeelt de ambtenaar.
const BRONVOLGORDE = ['inkoper', 'wet', 'norm', 'handreiking', 'beleid', 'voorwaarden', 'aanbesteding'];
const NORM = [85, 'Z-NORM', 'Een norm, handreiking, beleid of voorwaarden noemen de waarde'];
const ZEKERHEID = {
  inkoper: [80, 'Z-INKOPER', 'Een document van de inkoper noemt de waarde'],
  wet: [95, 'Z-WET', 'De wettekst noemt de waarde'],
  norm: NORM, handreiking: NORM, beleid: NORM, voorwaarden: NORM,
  aanbesteding: [55, 'Z-PRECEDENT', 'Alleen precedent: één eerdere aanbesteding noemt de waarde'],
};
const PRECEDENT_TWEE = [70, 'Z-PRECEDENT-TWEE', 'Alleen precedent: meer dan één eerdere aanbesteding noemt de waarde'];
const MAX_KANDIDATEN = 3;

const zekerheid = ([procent, regel, uitleg]) => ({ procent, regel, uitleg: `${uitleg} (${procent}%).` });
const tekstVan = (x) => (typeof x === 'string' ? x.trim() : '');

function mag(regel, bron) {
  if (regel.uitgesloten?.[bron.id] || !ZEKERHEID[bron.soort]) return false;
  return bron.soort === 'inkoper' || bron.soort === 'aanbesteding' || regel.bronIds.includes(bron.id);
}

// Documenten van dezelfde aanbesteding (zelfde kenmerk in de titel) tellen als één precedent.
const aanbesteding = (bron) => /kenmerk\s+(\d+)/i.exec(bron.titel)?.[1] ?? bron.id;

// De kandidaten voor één plek: per bron de beste zin, op volgorde van soort bron, afstand tot het kernwoord
// en daarna id van de bron, zodat dezelfde invoer altijd dezelfde uitvoer geeft.
function kandidatenVoor(grootheid, vorm, bronnen, zinnenVan) {
  const regel = MEETREGELS.find((m) => m.id === grootheid);
  const perBron = [];
  const precedenten = new Map();   // waarde -> aanbestedingen die haar noemen
  for (const bron of bronnen) {
    if (!mag(regel, bron)) continue;
    let beste = null;
    for (const { zin, plaats } of zinnenVan(bron)) {
      for (const { waarde, afstand } of waardenIn(grootheid, vorm, zin)) {
        if (!waardeInTekst(waarde, zin) || !vindCitaat(bron, zin)) continue;
        if (bron.soort === 'aanbesteding') precedenten.set(waarde, (precedenten.get(waarde) ?? new Set()).add(aanbesteding(bron)));
        if (!beste || afstand < beste.afstand) beste = { waarde, afstand, citaat: zin, plaats, bron };
      }
    }
    if (beste) perBron.push(beste);
  }
  perBron.sort((a, b) => BRONVOLGORDE.indexOf(a.bron.soort) - BRONVOLGORDE.indexOf(b.bron.soort)
    || a.afstand - b.afstand || (a.bron.id < b.bron.id ? -1 : 1));
  return perBron.slice(0, MAX_KANDIDATEN).map(({ waarde, citaat, plaats, bron }) => ({
    waarde,
    citaat,
    bron: { id: bron.id, titel: bron.titel, soort: bron.soort, plaats },
    zekerheid: zekerheid(bron.soort === 'aanbesteding' && precedenten.get(waarde).size > 1 ? PRECEDENT_TWEE : ZEKERHEID[bron.soort]),
  }));
}

function nietDefinitief(dossier) {
  if (dossier.status === 'definitief') throw new KernFout('dossier-definitief', 'Dit dossier is definitief en kan niet meer worden gewijzigd.');
}

// Wat de signaalgever teruggeeft wordt een Signaal en niets anders. Hij is altijd het taalmodel.
function signaalVan(s, plekId) {
  if (!tekstVan(s?.tekst)) return null;
  const uit = { van: 'taalmodel', soort: tekstVan(s.soort) || 'signaal', tekst: s.tekst.trim(), plekId };
  if (Number.isFinite(s.sterkte)) uit.sterkte = Math.max(0, Math.min(1, s.sterkte));
  return uit;
}

/**
 * Vult de open plekken van de gekozen eisen. Zie index.js (`maakMeetbaar`) voor het gedrag.
 * @returns {Promise<Dossier>}
 */
export async function maakMeetbaar(bundel, dossier, middelen, magDefinitief) {
  nietDefinitief(dossier);
  const { bronnen = [], wanneer, signalen, eisIds } = middelen ?? {};
  if (!tekstVan(wanneer)) throw new KernFout('door-ongeldig', 'Geef het tijdstip mee (middelen.wanneer).');
  const uit = structuredClone(dossier);
  const log = (wie, actie, tekst, reden) => uit.logboek.push({ wanneer, wie, naam: '', actie, tekst, ...(reden ? { reden } : {}) });

  const knip = new Map();
  const zinnenVan = (bron) => {
    if (!knip.has(bron)) knip.set(bron, bron.passages.flatMap((p) => zinnen(p.tekst).map((zin) => ({ zin, plaats: p.plaats ?? '' }))));
    return knip.get(bron);
  };
  const gezocht = new Map();   // grootheid + vorm -> kandidaten
  const grootheden = new Set();
  const gevuld = [];
  let open = 0;
  let zonderRegel = 0;

  for (const eis of uit.eisen) {
    if (eis.status !== 'gekozen' || (eisIds && !eisIds.includes(eis.id))) continue;
    for (const plek of eis.plekken) {
      if (plek.oordeel) continue;
      const vorige = plek.citaat;
      plek.grootheid = grootheidVan(eis, plek);
      let kandidaten = [];
      if (plek.grootheid) {
        grootheden.add(plek.grootheid);
        const vorm = plekVorm(eis, plek);
        const sleutel = `${plek.grootheid} ${vorm.alleenGetal} ${vorm.eenheden}`;
        if (!gezocht.has(sleutel)) gezocht.set(sleutel, kandidatenVoor(plek.grootheid, vorm, bronnen, zinnenVan));
        kandidaten = structuredClone(gezocht.get(sleutel));
      } else zonderRegel++;
      const [eerste, ...alternatieven] = kandidaten;
      Object.assign(plek, eerste
        ? { status: 'voorgesteld', ...eerste, alternatieven }
        : { status: 'open', waarde: null, citaat: null, bron: null, zekerheid: null, alternatieven });
      // Een signaal over een vorig voorstel zegt niets over het nieuwe.
      if (plek.citaat !== vorige) eis.signalen = eis.signalen.filter((s) => !(s.van === 'taalmodel' && s.plekId === plek.id));
      if (eerste) gevuld.push({ eis, plek });
      else open++;
    }
  }

  log('regel', 'plek-gevuld', `${gevuld.length} open plekken kregen een voorstel met citaat; ${open} bleven open, waarvan ${zonderRegel} zonder meetregel.`);
  for (const regel of MEETREGELS.filter((m) => m.uitgesloten && grootheden.has(m.id))) {
    for (const [id, waarom] of Object.entries(regel.uitgesloten)) {
      if (bronnen.some((b) => b.id === id)) log('regel', 'plek-gevuld', `Bron ${id} is niet gebruikt voor "${regel.naam}".`, waarom);
    }
  }

  if (typeof signalen !== 'function') log('taalmodel', 'niet-gedraaid', 'Signalen zijn niet gedraaid.', 'Er is geen signaalgever aangesloten.');
  else {
    for (const { eis, plek } of gevuld) {
      try {
        const antwoord = await signalen(structuredClone({ eis, plekId: plek.id, waarde: plek.waarde, citaat: plek.citaat }));
        if (!Array.isArray(antwoord)) throw new Error('De signaalgever gaf geen lijst terug.');
        const nieuw = antwoord.map((s) => signaalVan(s, plek.id)).filter(Boolean);
        eis.signalen = eis.signalen.filter((s) => !(s.van === 'taalmodel' && s.plekId === plek.id)).concat(nieuw);
      } catch (e) {
        log('taalmodel', 'niet-gedraaid', 'Signalen zijn niet (volledig) gedraaid.', String(e?.message || e));
        break;
      }
    }
  }
  uit.poort = magDefinitief(uit);
  return uit;
}

/**
 * Legt het oordeel van de ambtenaar over één open plek vast. Zie index.js (`beoordeelPlek`).
 * @returns {Dossier}
 */
export function beoordeelPlek(bundel, dossier, plekId, oordeel, magDefinitief) {
  nietDefinitief(dossier);
  const o = oordeel ?? {};
  const door = o.door ?? {};
  if (!tekstVan(door.wie) || !['ambtenaar', 'jurist', 'kantoor'].includes(door.rol) || !tekstVan(door.wanneer)) {
    throw new KernFout('door-ongeldig', 'Geef op wie dit doet: naam, rol (ambtenaar, jurist of kantoor) en tijdstip.');
  }
  const uit = structuredClone(dossier);
  const plek = uit.eisen.flatMap((e) => e.plekken).find((p) => p.id === plekId);
  if (!plek) throw new KernFout('plek-onbekend', `Deze open plek bestaat niet: ${plekId}`);
  if (!['akkoord', 'eigen-waarde', 'afgewezen'].includes(o.oordeel)) {
    throw new KernFout('oordeel-ongeldig', 'Het oordeel moet akkoord, eigen-waarde of afgewezen zijn.');
  }
  if (o.oordeel === 'akkoord' && !(plek.waarde && plek.citaat)) throw new KernFout('geen-voorstel', 'Er is geen voorstel om mee akkoord te gaan.');
  const reden = tekstVan(o.reden);
  if (o.oordeel !== 'akkoord' && reden.length < 10) throw new KernFout('reden-verplicht', 'Geef een reden van minstens tien tekens.');
  if (o.oordeel === 'eigen-waarde') {
    if (!tekstVan(o.waarde)) throw new KernFout('waarde-verplicht', 'Geef de waarde op.');
    Object.assign(plek, { waarde: o.waarde.trim(), citaat: null, bron: null, zekerheid: null });
  }
  const wie = { wie: door.wie.trim(), rol: door.rol, wanneer: door.wanneer, ...(tekstVan(door.functie) ? { functie: door.functie.trim() } : {}) };
  plek.status = o.oordeel;
  plek.oordeel = { oordeel: o.oordeel, reden, door: wie };
  uit.logboek.push({
    wanneer: wie.wanneer, wie: wie.rol, naam: wie.wie, actie: 'plek-beoordeeld',
    tekst: `Open plek ${plekId}: ${o.oordeel}${o.oordeel === 'afgewezen' ? '' : ` (${plek.waarde})`}.`,
    ...(reden ? { reden } : {}),
  });
  uit.poort = magDefinitief(uit);
  return uit;
}
