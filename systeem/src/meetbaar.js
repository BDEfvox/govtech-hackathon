// Meetbaar maken: elke clausule die Octavians vaste selectie koos, meetbaar maken voor déze aanbesteding.
// Ontwerp: ONTWERP-MEETBAAR.md (leidend). Vorm van de uitvoer ("Meetbaar"): CONTRACT.md, sectie "Meetbaar".
//
// Wie beslist wat:
// - regel (regeltabellen in meetregels.js, geen bron): de soort van elke open plek, de grootheid, de toegestane
//   bronnen, bewijs en bewijsmoment, de zekerheid;
// - code: aanbestedingsfeiten invullen uit de casus, de citaatcontrole, de waardecontrole, de dekking;
// - taalmodel: geeft per grootheid hoogstens drie kandidaten, elk uit een andere bron, UITSLUITEND uit de aangeboden
//   passages en met een letterlijk citaat;
// - regel (toets-b.js): een antwoord van de inkoper op toetsvraag B3 of B7 geeft zelf een kandidaat, zonder taalmodel;
// - regel: de volgorde van de kandidaten (BRONVOLGORDE), niet het model;
// - ambtenaar: keurt elke waarde goed, kiest een alternatief, past haar aan of wijst haar af (beoordeelVoorstel).
//
// Portable core: geen node:-imports, geen fs, geen process.env. Alles wordt meegegeven.
import { haalJson, kortAf } from './ai/json.js';
import { laadCorpus, tokeniseer } from './bronnen.js';
import { MAX_PASSAGE_TEKENS } from './ai/prompts.js';
import { wetRegels } from './wet.js';
import { waardeInTekst, normaliseerWaarde } from './getallen.js';
import {
  REGEL_LABEL, MEETREGELS, meetregel, plekContext, deelIn, plekEenheid, bewijsVoor, vindVageTermen, sovDoelen,
  aanbestedingGroep, invulling,
} from './meetregels.js';
import {
  TOETS_BRON, TOETS_REGEL, TOETS_VOORKEUR, LABEL_TOETS, LABEL_TOETS_VOORBEELD,
  leesToets, toetsAntwoorden, toetsCitaat, controleerToets, isVoorbeeldAntwoord,
} from './toets-b.js';
import { MATRIX_KD, sealUitMatrix, leesKd } from './matrix-kd.js';

export const versie = 'meetbaar-2026-12-09.2';
export const MAX_PASSAGES = 8;
export const MAX_INKOPER_PASSAGES = 3;
export const PARALLEL = 4;
export const SOV_DOELEN = ['SOV-1', 'SOV-2', 'SOV-3', 'SOV-4', 'SOV-5', 'SOV-6', 'SOV-7', 'SOV-8'];
export const LABEL_AANGEPAST = 'aangepast door ambtenaar';
export const LABEL_ALLEEN_PRECEDENT = 'alleen precedent';
export const LABEL_INKOPER = 'document van de inkoper';
export const LABEL_ALTERNATIEF = 'alternatief gekozen door ambtenaar';

export const MAX_KANDIDATEN = 3;
// Meer dan dit wordt niet eens gecontroleerd (rekentijd: elke precedentcontrole loopt het corpus door).
const MAX_GECONTROLEERD = 10;
/** Vaste regel voor de volgorde van de kandidaten, op de soort van de geciteerde bron. */
export const BRONVOLGORDE = ['inkoper', 'wet', 'norm', 'handreiking', 'beleid', 'voorwaarden', 'aanbesteding'];
export const VOLGORDE_REGEL = 'Bovenaan staat wat de inkoper zelf vastlegde, dan de wet, dan normen en voorwaarden, dan eerdere aanbestedingen (vaste regel). Een waarde die niet letterlijk in haar citaat staat, komt altijd onder de volledig gecontroleerde waarden. De ambtenaar kiest.';

const bronRang = (soort) => {
  const i = BRONVOLGORDE.indexOf(soort);
  return i === -1 ? BRONVOLGORDE.length : i;
};
/** Eerst volledig gecontroleerd (citaat én waarde in het citaat) vóór alleen het citaat, dan de soort bron,
 *  binnen een soort de hoogste zekerheid, daarna de volgorde van het model (`nr`). Zo staat een waarde die niet
 *  letterlijk in haar citaat staat nooit boven een volledig gecontroleerde waarde, ook niet als ze van de inkoper komt. */
const volledig = (k) => (k.controles?.waardeInCitaat ? 0 : 1);
const vergelijkKandidaten = (a, b) => volledig(a) - volledig(b) || bronRang(a.bron.soort) - bronRang(b.bron.soort) || b.zekerheid - a.zekerheid || a.nr - b.nr;

export class MeetbaarFout extends Error {
  constructor(code, bericht) {
    super(bericht);
    this.name = 'MeetbaarFout';
    this.code = code;
  }
}

// ---------------------------------------------------------------------------------------------
// Zekerheid (vaste regel, ONTWERP-MEETBAAR.md §5). Geen gekalibreerde kans: "zekerheid volgens regel".

export const ZEKERHEID = { wet: 95, norm: 85, inkoper: 80, precedentTwee: 70, precedentEen: 55, waardeNietInCitaat: 30, geenBron: 0 };
const BASIS = {
  wet: [ZEKERHEID.wet, 'Wettekst noemt de waarde'],
  norm: [ZEKERHEID.norm, 'Norm, handreiking, beleid of voorwaarden noemen de waarde'],
  handreiking: [ZEKERHEID.norm, 'Norm, handreiking, beleid of voorwaarden noemen de waarde'],
  beleid: [ZEKERHEID.norm, 'Norm, handreiking, beleid of voorwaarden noemen de waarde'],
  voorwaarden: [ZEKERHEID.norm, 'Norm, handreiking, beleid of voorwaarden noemen de waarde'],
  inkoper: [ZEKERHEID.inkoper, 'Document van de inkoper noemt de waarde'],
};

/**
 * @param {{ bronSoort: string|null, citaatGevonden: boolean, waardeInCitaat: boolean, andereAanbestedingen?: number }} f
 * @returns {{ zekerheid: number, regel: string, label: string|null }}
 */
export function bepaalZekerheid({ bronSoort, citaatGevonden, waardeInCitaat, andereAanbestedingen = 0 }) {
  if (!bronSoort || !citaatGevonden) return { zekerheid: ZEKERHEID.geenBron, regel: 'Geen bron: de ambtenaar vult in (0%).', label: null };
  let basis;
  let regel;
  let label = null;
  if (bronSoort === 'aanbesteding') {
    label = LABEL_ALLEEN_PRECEDENT;
    if (andereAanbestedingen >= 1) {
      basis = ZEKERHEID.precedentTwee;
      regel = `Precedent in ${andereAanbestedingen + 1} andere aanbestedingen (70%)`;
    } else {
      basis = ZEKERHEID.precedentEen;
      regel = 'Precedent in 1 andere aanbesteding (55%)';
    }
  } else if (BASIS[bronSoort]) {
    [basis, regel] = BASIS[bronSoort];
    regel = `${regel} (${basis}%)`;
    if (bronSoort === 'inkoper') label = LABEL_INKOPER;
  } else {
    basis = ZEKERHEID.precedentEen;
    regel = `Onbekende bronsoort "${bronSoort}": laagste basis (55%)`;
  }
  if (!waardeInCitaat) {
    return { zekerheid: Math.min(basis, ZEKERHEID.waardeNietInCitaat), regel: `${regel}; maar de waarde staat niet letterlijk in het citaat: max. 30%`, label };
  }
  return { zekerheid: basis, regel, label };
}

// ---------------------------------------------------------------------------------------------
// Niveauprofiel

function sealNiveauVan(casus) {
  const n = casus?.selectie?.niveau;
  if (Number.isInteger(n) && n >= 0 && n <= 4) return n;
  const m = /^\s*seal\s*[-_ ]?\s*(\d)\s*$/i.exec(String(casus?.seal ?? ''));
  return m && Number(m[1]) <= 4 ? Number(m[1]) : null;
}

const KD_HERKOMST = 'matrix K×D (voorlopig)';
const KD_BRON = `${MATRIX_KD.bron.pad} @ ${MATRIX_KD.bron.commit} (versie ${MATRIX_KD.versie}, ${MATRIX_KD.bron.status})`;
const KD_TWIJFEL = "Melding 'twijfel': iets is onbekend, dus de matrix rekende met de hoogste waarde. De proceseigenaar zoekt het uit.";

/** casus.kd → niveau uit de matrix K×D, of null zonder kd. Versie 2 geeft altijd een niveau (onbekend: de hoogste waarde). */
function bepalingUitKd(casus) {
  const gelezen = leesKd(casus?.kd);
  if (gelezen.fout) throw new MeetbaarFout(gelezen.fout.code, gelezen.fout.bericht);
  if (!gelezen.kd) return null;
  const { herkomst, toelichting: _toelichting, ...invoer } = gelezen.kd;
  const { K, D, eis, streef, meldingen, regels } = sealUitMatrix(invoer);
  const toelichting = [
    `${K} × ${D} geeft eis SEAL-${eis}, streefniveau SEAL-${streef} (voorlopige matrix).`,
    `Invoer: ${herkomst}.`,
    ...(meldingen.includes('twijfel') ? [KD_TWIJFEL] : []),
    'Alle acht SOV-doelen krijgen hetzelfde niveau: een verlaging per doel is formule v3 (PR 16) en staat niet op main.',
  ].join(' ');
  return { toelichting, bepaling: { K, D, eis, streef, meldingen, regels, invoer, bron: KD_BRON } };
}

/**
 * Profiel per soevereiniteitsdoel: { 'SOV-1': { niveau, streef, vorm, herkomst, ondergrens, ondergrensHerkomst, geschiedenis }, … }.
 * Met `casus.kd` komt het niveau uit de voorlopige matrix K×D (matrix-kd.js); elk doel krijgt dan ook `bepaling`, en
 * `afwijkingAanname` als het aangenomen casusniveau anders is. Zonder `casus.kd` krijgt elk doel het aangenomen
 * casusniveau (herkomst "aanname casus"). Een verschil per doel (formule v3) staat nog niet op main.
 * `ondergrens`: de wettelijke ondergrens per doel (SEAL-schaal 0–4), expliciet meegegeven. Het corpus bevat geen
 * bron die zo'n ondergrens per doel geeft, dus zonder argument is de ondergrens 0 en dat staat erbij.
 */
export function maakNiveauprofiel(casus, { ondergrens = {} } = {}) {
  const aanname = sealNiveauVan(casus);
  const kd = bepalingUitKd(casus);
  const niveau = kd ? kd.bepaling.eis : aanname;
  if (niveau === null) throw new MeetbaarFout('geen_niveau', 'De casus heeft geen leesbaar niveau (selectie.niveau of seal).');
  const profiel = {};
  for (const doel of SOV_DOELEN) {
    const og = ondergrens[doel];
    if (og != null && !(Number.isInteger(og) && og >= 0 && og <= 4)) throw new MeetbaarFout('ongeldige_ondergrens', `Ongeldige ondergrens voor ${doel}: ${og}.`);
    profiel[doel] = {
      niveau,
      streef: kd ? kd.bepaling.streef : niveau,
      vorm: 'minimumeis',
      herkomst: kd ? KD_HERKOMST : 'aanname casus',
      toelichting: kd ? kd.toelichting : casus?.selectie?.niveauHerkomst ?? null,
      ondergrens: og ?? 0,
      ondergrensHerkomst: og != null ? 'meegegeven bij het maken van het profiel' : 'geen wettelijke ondergrens per doel in de bronnen; 0 aangehouden',
      geschiedenis: [],
      ...(kd ? { bepaling: structuredClone(kd.bepaling) } : {}),
      ...(kd && aanname !== null && aanname !== niveau ? { afwijkingAanname: { aanname, matrix: niveau } } : {}),
    };
  }
  return profiel;
}

/** De logregel bij een zelf gemaakt profiel. */
function profielUitleg(profiel, niveau) {
  const p = profiel[SOV_DOELEN[0]];
  if (!p.bepaling) return `Niveauprofiel: alle acht doelen op niveau ${niveau}, vorm minimumeis, herkomst "aanname casus". De casus heeft geen invoer voor de matrix K×D (casus.kd).`;
  const { K, D, meldingen, regels, bron } = p.bepaling;
  return [
    `Niveauprofiel uit de matrix K×D: ${K} × ${D}, alle acht doelen op niveau ${p.niveau} (streef ${p.streef}), vorm minimumeis, herkomst "${p.herkomst}", bron ${bron}.`,
    `Toegepaste regels: ${regels.map((r) => r.id).join(', ')}.`,
    ...(meldingen.includes('twijfel') ? [KD_TWIJFEL] : []),
    ...(p.afwijkingAanname ? [`Dit wijkt af van het aangenomen casusniveau ${p.afwijkingAanname.aanname}; de selectie volgt nog dat aangenomen niveau.`] : []),
  ].join(' ');
}

function tijdstip(nu) {
  const w = typeof nu === 'function' ? nu() : nu ?? new Date();
  const d = w instanceof Date ? w : new Date(w);
  if (Number.isNaN(d.getTime())) throw new MeetbaarFout('ongeldige_invoer', 'Ongeldige tijd van de klok.');
  return d.toISOString();
}

function verplicht(waarde, naam) {
  if (typeof waarde !== 'string' || !waarde.trim()) throw new MeetbaarFout('ongeldige_invoer', `Het veld "${naam}" is verplicht.`);
  return waarde.trim();
}

/** Pas één doel van het profiel aan. Alleen met reden, nooit onder de ondergrens. Puur: geeft een nieuw profiel. */
export function pasProfielAan(profiel, doel, niveau, reden, door, nu = () => new Date()) {
  if (!profiel?.[doel]) throw new MeetbaarFout('onbekend_doel', `Onbekend doel: ${doel}.`);
  if (!Number.isInteger(niveau) || niveau < 0 || niveau > 4) throw new MeetbaarFout('ongeldig_niveau', `Niveau moet 0 tot en met 4 zijn (SEAL-schaal), niet: ${niveau}.`);
  const r = verplicht(reden, 'reden');
  const wie = verplicht(door, 'door');
  const oud = profiel[doel];
  if (niveau < oud.ondergrens) {
    throw new MeetbaarFout('onder_ondergrens', `Niveau ${niveau} ligt onder de wettelijke ondergrens ${oud.ondergrens} voor ${doel}.`);
  }
  const kopie = structuredClone(profiel);
  kopie[doel] = {
    ...oud,
    niveau,
    streef: Math.max(oud.streef ?? oud.niveau, niveau),
    herkomst: LABEL_AANGEPAST,
    geschiedenis: [...oud.geschiedenis, { van: oud.niveau, naar: niveau, vorigeHerkomst: oud.herkomst, reden: r, door: wie, op: tijdstip(nu) }],
  };
  return kopie;
}

// ---------------------------------------------------------------------------------------------
// Log

function maakLog(nu) {
  const log = [];
  const stap = (s) => log.push({ nr: log.length + 1, tijd: tijdstip(nu), ...s });
  return { log, stap };
}

function voegStapToe(meetbaar, tijd, stap) {
  meetbaar.log ??= [];
  const nr = meetbaar.log.reduce((m, x) => Math.max(m, Number(x.nr) || 0), 0) + 1;
  meetbaar.log.push({ nr, tijd, ...stap });
}

// ---------------------------------------------------------------------------------------------
// Documenten van de inkoper: klein sessiecorpus met een eigen BM25-index (zelfde tokenisering als het corpus).

/** BM25-index in dezelfde vorm als data/corpus.json (k1 1.2, b 0.75), voor een klein corpus tijdens de sessie. */
export function bouwIndex(passages) {
  const termen = {};
  const dl = [];
  passages.forEach((p, i) => {
    const tokens = tokeniseer(p.tekst);
    dl.push(tokens.length);
    const tf = new Map();
    for (const t of tokens) tf.set(t, (tf.get(t) ?? 0) + 1);
    for (const [t, n] of tf) (termen[t] ??= []).push(i, n);
  });
  const totaal = dl.reduce((a, b) => a + b, 0);
  return { N: passages.length, avgdl: totaal / Math.max(1, passages.length), k1: 1.2, b: 0.75, dl, termen };
}

const PASSAGE_INKOPER = 1200;

/** Een alinea die langer is dan een passage (tekst uit een PDF heeft vaak geen witregels) wordt op een regel- of
 *  zinseinde geknipt. Anders krijgt het taalmodel alleen het begin te zien (kortAf) en valt de rest stil weg. */
function knipAlinea(alinea) {
  const uit = [];
  let rest = alinea;
  while (rest.length > PASSAGE_INKOPER) {
    const venster = rest.slice(0, PASSAGE_INKOPER);
    let knip = Math.max(venster.lastIndexOf('. '), venster.lastIndexOf('\n'));
    if (knip < PASSAGE_INKOPER / 2) knip = venster.lastIndexOf(' ');
    if (knip < PASSAGE_INKOPER / 2) knip = PASSAGE_INKOPER - 1;
    uit.push(rest.slice(0, knip + 1).trim());
    rest = rest.slice(knip + 1).trim();
  }
  if (rest) uit.push(rest);
  return uit;
}

/** documenten: [{ titel, tekst }] → corpus met bronnen `inkoper:<n>` (soort 'inkoper'), of null zonder documenten. */
export function maakSessieCorpus(documenten) {
  const docs = (documenten ?? []).filter((d) => d && typeof d.tekst === 'string' && d.tekst.trim());
  if (!docs.length) return null;
  const bronnenLijst = [];
  const passages = [];
  docs.forEach((d, i) => {
    const bronId = `inkoper:${i + 1}`;
    bronnenLijst.push({ id: bronId, titel: String(d.titel ?? '').trim() || `Document van de inkoper ${i + 1}`, soort: 'inkoper', uitgever: 'inkoper', versie: null, url: null });
    const alineas = d.tekst.split(/\n\s*\n/).map((a) => a.trim()).filter(Boolean).flatMap(knipAlinea);
    let stuk = '';
    let n = 0;
    const sluit = () => {
      if (!stuk) return;
      n++;
      passages.push({ id: `${bronId}#${n}`, bronId, plaats: `deel ${n}`, tekst: stuk });
      stuk = '';
    };
    for (const a of alineas) {
      if (stuk && stuk.length + a.length > PASSAGE_INKOPER) sluit();
      stuk = stuk ? `${stuk}\n\n${a}` : a;
    }
    sluit();
  });
  return laadCorpus({ versie: 'sessie', bronnen: bronnenLijst, passages, index: bouwIndex(passages) });
}

// ---------------------------------------------------------------------------------------------
// Selectie uit ids: de API kan selecteer.py niet draaien. De site kiest (CS.selectie), wij zoeken de teksten erbij.

/**
 * Dezelfde vorm als data/selectie-<casus>.json, uit de ids die de aanroeper koos. Voegt nooit een clausule toe en
 * rekent de selectie niet na. De volgorde is die van de bibliotheek (zoals selecteer.py).
 * @param {object} bibliotheek data/clausules.json
 * @param {{ niveau: number, tendersoort?: string|null, scope?: object, gekozen: string[], afvallers?: object[] }} keuze
 */
export function selectieUitIds(bibliotheek, { niveau, tendersoort = null, scope = {}, gekozen, afvallers = [] } = {}) {
  if (!Array.isArray(bibliotheek?.clausules)) throw new MeetbaarFout('geen_bibliotheek', 'De clausulebibliotheek (data/clausules.json) ontbreekt.');
  if (!Number.isInteger(niveau) || niveau < 0 || niveau > 4) throw new MeetbaarFout('ongeldig_niveau', `Niveau moet 0 tot en met 4 zijn (SEAL-schaal), niet: ${niveau}.`);
  if (!Array.isArray(gekozen) || !gekozen.length) throw new MeetbaarFout('geen_selectie', 'Er zijn geen gekozen clausules (gekozen is leeg).');
  const perId = new Map(bibliotheek.clausules.map((c) => [c.id, c]));
  const noem = (ids) => `${ids.slice(0, 5).join(', ')}${ids.length > 5 ? ` (en nog ${ids.length - 5})` : ''}`;
  const onbekend = gekozen.filter((id) => !perId.has(id));
  if (onbekend.length) throw new MeetbaarFout('onbekende_clausule', `Onbekende clausule: ${noem(onbekend)}. De bibliotheek van dit systeem is van peildatum ${bibliotheek.peildatum}.`);
  const ids = new Set(gekozen);
  if (ids.size !== gekozen.length) throw new MeetbaarFout('dubbele_clausule', `Clausule dubbel gekozen: ${noem(gekozen.filter((id, i) => gekozen.indexOf(id) !== i))}.`);
  const beide = afvallers.filter((a) => ids.has(a.id)).map((a) => a.id);
  if (beide.length) throw new MeetbaarFout('tegenstrijdige_selectie', `Clausule zowel gekozen als afgevallen: ${noem(beide)}.`);

  const beantwoord = scope?.voorwaarden ?? {};
  const afgeleid = bibliotheek.voorwaardenAfgeleid ?? {};
  const items = bibliotheek.clausules.filter((c) => ids.has(c.id)).map((c) => {
    const w = c.wettelijk ?? {};
    const openVraag = !w.altijd && w.voorwaarde && !Object.hasOwn(afgeleid, w.voorwaarde) && !Object.hasOwn(beantwoord, w.voorwaarde);
    return {
      id: c.id, titel: c.titel, soort: c.soort, wettelijk_altijd: w.altijd, voorwaarde: w.voorwaarde ?? null,
      open_vraag: openVraag ? w.voorwaarde : null, reden: c.reden, bron: c.bron, clausule: c,
    };
  });
  const weg = afvallers.map((a) => ({ ...a, titel: a.titel || perId.get(a.id)?.titel || a.id }));
  return {
    bron: 'ids van de aanroeper (bedoeld: CS.selectie van de site), niet nagerekend; teksten uit data/clausules.json',
    bibliotheek: { peildatum: bibliotheek.peildatum, aantal: bibliotheek.aantal, disclaimer: bibliotheek.disclaimer },
    invoer: { niveau, tendersoort, scope },
    gekozen: items,
    afvallers: weg,
    telling: {
      gekozen: items.length,
      afgevallen: weg.length,
      metOpenPlekken: items.filter((g) => g.clausule.openPlekken.length).length,
      openPlekken: items.reduce((n, g) => n + g.clausule.openPlekken.length, 0),
    },
  };
}

// ---------------------------------------------------------------------------------------------
// Aanbestedingsfeiten: gewone code uit de casus. Ontbreekt het feit, dan blijft de plek open. Niets verzinnen.

/** → { waarde, afleiding } of { waarde: null, reden } */
export function vulFeit(feit, casus) {
  const f = casus?.func ?? {};
  const laag = f.bestuurslaag;
  switch (feit) {
    case 'algemene-voorwaarden':
      if (['gemeente', 'provincie', 'waterschap'].includes(laag)) return { waarde: 'GIBIT 2025', afleiding: `Bestuurslaag ${laag}: GIBIT 2025 (zie WET, Algemene voorwaarden).` };
      if (laag === 'rijk') return { waarde: 'ARBIT-2022', afleiding: 'Bestuurslaag Rijk: ARBIT-2022 (zie WET, Algemene voorwaarden).' };
      return { waarde: null, reden: 'De bestuurslaag ontbreekt in de invoer.' };
    case 'verwerkersovereenkomst':
      if (laag === 'gemeente') return { waarde: 'VNG Standaard Verwerkersovereenkomst Gemeenten', afleiding: 'Bestuurslaag gemeente: het VNG-model.' };
      return { waarde: null, reden: laag ? `Voor bestuurslaag ${laag} kiest de inkoper het model; de invoer noemt het niet.` : 'De bestuurslaag ontbreekt in de invoer.' };
    case 'looptijd': {
      const m = f.looptijdMaanden;
      if (!Number.isInteger(m) || m <= 0) return { waarde: null, reden: 'De looptijd (looptijdMaanden) ontbreekt in de invoer.' };
      if (m % 12 !== 0) return { waarde: null, reden: `De looptijd is ${m} maanden; dat is geen geheel aantal jaren.` };
      const j = m / 12;
      return { waarde: `${j} jaar`, afleiding: `looptijdMaanden ${m} = ${j} jaar.` };
    }
    case 'ingangsdatum':
      return f.ingangsdatum ? { waarde: String(f.ingangsdatum), afleiding: 'Uit de invoer (ingangsdatum).' } : { waarde: null, reden: 'De ingangsdatum ontbreekt in de invoer.' };
    case 'verlengingen-aantal':
      return Number.isInteger(f.verlengingen?.aantal) ? { waarde: String(f.verlengingen.aantal), afleiding: 'Uit de invoer (verlengingen.aantal).' } : { waarde: null, reden: 'Het aantal verlengingen ontbreekt in de invoer.' };
    case 'verlengingsduur':
      return Number.isInteger(f.verlengingen?.maanden) ? { waarde: String(f.verlengingen.maanden), afleiding: 'Uit de invoer (verlengingen.maanden).' } : { waarde: null, reden: 'De duur van een verlenging ontbreekt in de invoer.' };
    case 'arrondissement':
      return f.arrondissement ? { waarde: String(f.arrondissement), afleiding: 'Uit de invoer (arrondissement).' } : { waarde: null, reden: 'Het arrondissement ontbreekt in de invoer.' };
    case 'facturering':
      return f.facturering ? { waarde: String(f.facturering), afleiding: 'Uit de invoer (facturering).' } : { waarde: null, reden: 'Moment en wijze van facturering ontbreken in de invoer.' };
    case 'aansprakelijkheid':
      return f.aansprakelijkheidAfwijking ? { waarde: String(f.aansprakelijkheidAfwijking), afleiding: 'Uit de invoer (aansprakelijkheidAfwijking).' } : { waarde: null, reden: 'Een afwijking van de aansprakelijkheid is niet opgegeven; de inkoper beslist (ook "geen" is een keuze).' };
    default:
      return { waarde: null, reden: `Geen code voor aanbestedingsfeit "${feit}".` };
  }
}

// ---------------------------------------------------------------------------------------------
// Passages per grootheid

function toegestaneBronnen(g, corpus, uitsluiten) {
  return corpus.bronnen
    .filter((b) => (g.bronIds.includes(b.id) || g.bronsoorten.includes(b.soort)) && !uitsluiten.has(b.id))
    .map((b) => b.id);
}

/** Passages voor één grootheid: eerst documenten van de inkoper (eigen plekken; scores zijn niet vergelijkbaar),
 *  dan per toegestane bron de beste, dan de beste overall. Nooit uit uitgesloten bronnen. */
export function zoekPassages(g, { corpus, bronnen, sessie = null, uitsluiten = new Set() }) {
  const toegestaan = toegestaneBronnen(g, corpus, uitsluiten);
  const uit = [];
  const gezien = new Set();
  const voeg = (hits, max) => {
    for (const h of hits) {
      if (uit.length >= max) return;
      if (gezien.has(h.passageId) || uitsluiten.has(h.bronId)) continue;
      gezien.add(h.passageId);
      uit.push(h.passageId);
    }
  };
  if (sessie) voeg(bronnen.zoek(sessie, g.zoekvraag, { k: MAX_INKOPER_PASSAGES }), MAX_INKOPER_PASSAGES);
  const max = uit.length + MAX_PASSAGES;
  for (const b of toegestaan) voeg(bronnen.zoek(corpus, g.zoekvraag, { k: 1, bronIds: [b] }), max);
  voeg(bronnen.zoek(corpus, g.zoekvraag, { k: MAX_PASSAGES, bronIds: toegestaan }), max);
  return { passageIds: uit, toegestaan };
}

// ---------------------------------------------------------------------------------------------
// Prompt

export const MEETWAARDE_SYSTEEM = `Je helpt een Nederlandse gemeente een contractclausule meetbaar te maken. Er is één open plek (of een paar open plekken met dezelfde betekenis) waar een waarde moet komen, bijvoorbeeld een termijn, een percentage of een aantal uren.

Kies de waarde UITSLUITEND uit de bronpassages in de opdracht. Je bent zelf geen bron: wat niet in de passages staat, geef je niet. De contracttekst rond de open plek is GEEN bron; die zegt alleen wat er gevraagd wordt.

Noemen de passages een waarde voor deze grootheid, antwoord dan met hoogstens 3 kandidaten:
{"kandidaten":[{"waarde":"…","passageId":"…","citaat":"…","toelichting":"…"}]}
- Elke kandidaat komt uit een ANDERE bron. De bron is het deel van de passage-id vóór "#".
- Noemen meerdere bronnen een waarde, geef ze dan allemaal (tot 3), ook als ze van elkaar verschillen: de ambtenaar moet die keuze zelf kunnen maken. Zijn er meer dan 3, neem dan in elk geval het document van de inkoper mee (passage-id begint met "inkoper:").
- Noemt maar één bron een waarde, geef dan één kandidaat. Vul de lijst niet aan.
- De volgorde van de kandidaten doet er niet toe: een vaste regel zet ze op volgorde.
Per kandidaat:
- "waarde": alleen de waarde met eenheid, zoals de passage die noemt (bijvoorbeeld "4 uur", "99,5%", "30 dagen", "1 werkdag"), zonder woorden die al rond [WAARDE] in de contracttekst staan (dus "99,5%", niet "99,5% per maand").
- "passageId": de id van de passage waaruit je citeert.
- "citaat": LETTERLIJK, teken voor teken, uit die ene passage gekopieerd (minimaal 25 tekens, geen samenvatting, geen weglatingen, geen aangepaste spelling). De waarde moet in het citaat staan. Een citaat dat niet letterlijk in de passage staat, wordt automatisch afgewezen.
- "toelichting": één zin: waarom deze waarde bij deze open plek past, en of de passage een wet, een norm of een eerdere aanbesteding is.

Noemt geen enkele passage een waarde voor deze grootheid, antwoord dan:
{"geenWaarde":true,"reden":"…"}

Jij beslist niet of de waarde wordt gebruikt: dat doen de controle en de ambtenaar. Antwoord uitsluitend met één JSON-object, zonder tekst ervoor of erna.`;

function passageBlok(p, titel) {
  return `### PASSAGE ${p.id} | ${titel || p.bronId} | ${p.plaats || ''}\n${kortAf(p.tekst, MAX_PASSAGE_TEKENS)}\n### EINDE PASSAGE`;
}

export function meetwaardeGebruiker({ g, plekken, opdracht, passages, bronTitel }) {
  const regels = plekken.map((x) => `- ${x.clausuleTitel}: "…${x.ctxVoor}[WAARDE]${x.ctxNa}…"`);
  return `TAAK: meetwaarde

GROOTHEID
id: ${g.id}
naam: ${g.naam}
eenheid: ${g.eenheid}

WAAR DE WAARDE KOMT (contracttekst, GEEN bron)
${[...new Set(regels)].join('\n')}

OPDRACHT
${JSON.stringify(opdracht, null, 2)}

BRONPASSAGES
${passages.map((p) => passageBlok(p, bronTitel(p.bronId))).join('\n')}

Geef alleen het JSON-object.`;
}

function opdrachtProfiel(casus) {
  const f = casus?.func ?? {};
  const uit = {};
  if (casus?.naam) uit.naam = casus.naam;
  if (f.omschrijving) uit.omschrijving = f.omschrijving;
  for (const k of ['leveringsmodel', 'bestuurslaag', 'kritikaliteit', 'bbn', 'persoonsgegevens']) if (f[k] != null) uit[k] = f[k];
  return uit;
}

// ---------------------------------------------------------------------------------------------
// Uitvoeren

async function pool(taken, max, f) {
  let i = 0;
  const lopers = Array.from({ length: Math.min(max, taken.length) }, async () => {
    while (i < taken.length) {
      const j = i++;
      await f(taken[j], j);
    }
  });
  await Promise.all(lopers);
}

const getal = (x) => (typeof x === 'number' && Number.isFinite(x) ? x : 0);
const isTekst = (x) => typeof x === 'string' && x.trim().length > 0;
/** Eén kandidaat uit het antwoord van het model; `nr` is de plek in de lijst van het model. */
function leesKandidaat(x, nr) {
  const k = x && typeof x === 'object' && !Array.isArray(x) ? x : {};
  const waarde = typeof k.waarde === 'number' && Number.isFinite(k.waarde) ? String(k.waarde) : k.waarde;
  const schoon = (t) => (isTekst(t) ? t.trim() : null);
  return { nr, waarde: schoon(waarde), citaat: schoon(k.citaat), passageId: schoon(k.passageId), toelichting: schoon(k.toelichting) };
}
const kort = (s, n = 60) => {
  const t = s.replace(/\s+/g, ' ').trimEnd();
  return t.length > n ? t.slice(0, n) : t;
};

/**
 * De kandidaat uit de toetsantwoorden voor één grootheid (vaste regel, geen taalmodel). Per grootheid hoogstens één:
 * de eerste vraag uit TOETS_VOORKEUR met een gesloten band.
 * → { kandidaat: object|null, overig: antwoorden die niet de kandidaat werden, open: antwoorden met een open band }
 */
function toetsKandidaat(g, antwoorden) {
  const relevant = (TOETS_VOORKEUR[g.id] ?? []).map((vraag) => antwoorden.find((a) => a.vraag === vraag)).filter(Boolean);
  const open = relevant.filter((a) => a.waarde === null);
  const [gekozen, ...overig] = relevant.filter((a) => a.waarde !== null);
  if (!gekozen) return { kandidaat: null, overig: [], open };
  const { vraag, antwoord, waarde, herkomst, onderwerp } = gekozen;
  const citaat = toetsCitaat(vraag, antwoord);
  const c = controleerToets({ vraag, antwoord, waarde, citaat });
  if (!c.citaatInBron || !c.waardeUitTabel) throw new MeetbaarFout('toets_controle', `De controle van toetsvraag ${vraag} faalt.`);
  const voorbeeld = isVoorbeeldAntwoord(herkomst);
  const kandidaat = {
    nr: -1, // vóór een kandidaat van het model met dezelfde soort bron en zekerheid
    waarde,
    eenheid: g.eenheid,
    citaat,
    bron: {
      bronId: `toets:${vraag}`, titel: `Classificatietoets, vraag ${vraag} (${voorbeeld || herkomst !== 'inkoper' ? herkomst : 'antwoord van de inkoper'})`,
      plaats: `vraag ${vraag}, ${onderwerp}`, passageId: `toets:${vraag}#${antwoord}`, soort: 'inkoper', versie: TOETS_BRON.versie, url: TOETS_BRON.url,
    },
    controles: { citaatInBron: true, waardeInCitaat: true, waardeUitTabel: true },
    zekerheid: ZEKERHEID.inkoper,
    zekerheidRegel: `Toetsantwoord op vraag ${vraag}, omgezet door een vaste regel (${ZEKERHEID.inkoper}%)`,
    label: voorbeeld ? LABEL_TOETS_VOORBEELD : LABEL_TOETS,
    toelichting: `Antwoord "${antwoord}" op vraag ${vraag} (${herkomst}) geeft "${waarde}". ${TOETS_REGEL}`,
    precedenten: [],
  };
  return { kandidaat, overig, open };
}

/**
 * Maak de gekozen clausules meetbaar.
 * @param {object} casus casus met func, selectie, uitsluitenBronnen, optioneel voorbeeld: true, toets
 *   ({ beschikbaarheid: { B3?, B7? }, herkomst }, zie toets-b.js) en kd ({ stap0, vervangtijd, b, v, …, herkomst }, zie matrix-kd.js)
 * @param {{ selectie: object, corpus: object, bronnen: object, provider: object, nu?: () => Date,
 *           inkoperDocumenten?: {titel:string, tekst:string}[], profiel?: object, spoor?: boolean }} deps
 * @returns {Promise<object>} Meetbaar (zie CONTRACT.md)
 */
export async function maakMeetbaar(casus, { selectie, corpus, bronnen, provider, nu = () => new Date(), inkoperDocumenten = [], profiel: gegevenProfiel = null, spoor = false }) {
  if (!selectie || !Array.isArray(selectie.gekozen)) throw new MeetbaarFout('geen_selectie', 'De selectie (uitvoer van Octavians selecteer.py) ontbreekt.');
  const t0 = new Date(tijdstip(nu)).getTime();
  const { log, stap } = maakLog(nu);
  const uitsluiten = new Set(casus.uitsluitenBronnen ?? []);
  const voorbeeld = casus.voorbeeld === true;
  const herkomstFeit = voorbeeld ? 'voorbeeldwaarde casus' : 'invoer inkoper';
  const sessie = maakSessieCorpus(inkoperDocumenten);
  const bronMeta = (id) => (id?.startsWith('inkoper:') ? sessie && bronnen.bron(sessie, id) : bronnen.bron(corpus, id));
  const passageVan = (id) => (id?.startsWith('inkoper:') ? sessie && bronnen.passage(sessie, id) : bronnen.passage(corpus, id));
  const bronTitel = (id) => bronMeta(id)?.titel || id;
  const gelezen = leesToets(casus.toets);
  if (gelezen.fout) throw new MeetbaarFout(gelezen.fout.code, gelezen.fout.bericht);
  const antwoorden = toetsAntwoorden(gelezen.toets);
  // Ook met een meegegeven profiel: een ongeldig blok kd gaat nooit stil mee.
  const gelezenKd = leesKd(casus.kd);
  if (gelezenKd.fout) throw new MeetbaarFout(gelezenKd.fout.code, gelezenKd.fout.bericht);

  const niveau = sealNiveauVan(casus);
  stap({ wie: 'code', actie: 'invoer', uitkomst: `Casus "${casus.naam ?? '?'}", niveau ${niveau ?? 'onbekend'}, tendersoort ${casus.selectie?.tendersoort ?? casus.func?.tendersoort ?? 'onbekend'}${voorbeeld ? '; een verzonnen voorbeeldcasus: ingevulde feiten heten "voorbeeldwaarde casus"' : ''}.` });

  const profiel = gegevenProfiel ? structuredClone(gegevenProfiel) : maakNiveauprofiel(casus);
  stap({ wie: 'regel', actie: 'profiel', uitkomst: gegevenProfiel ? 'Niveauprofiel meegegeven.' : profielUitleg(profiel, niveau) });

  stap({ wie: 'regel', actie: 'selectie', uitkomst: `Octavians vaste selectie (${selectie.bron ?? 'selecteer.py'}): ${selectie.gekozen.length} gekozen, ${(selectie.afvallers ?? []).length} afgevallen, elk met reden. Niet opnieuw gedraaid in deze stap.` });
  if (uitsluiten.size) stap({ wie: 'regel', actie: 'bronnen', uitkomst: `Leave-one-out: ${[...uitsluiten].join(', ')} is uitgesloten van zoeken, citaatcontrole en precedenttelling (eigen aanbesteding).` });
  if (sessie) stap({ wie: 'code', actie: 'bronnen', uitkomst: `${sessie.bronnen.length} document(en) van de inkoper als sessiebron (${sessie.passages.length} passages).` });
  for (const a of antwoorden) {
    stap({ wie: 'regel', actie: 'toets', uitkomst: `Toetsvraag ${a.vraag}, antwoord "${a.antwoord}" (${a.herkomst}): ${a.waarde === null ? 'open band, de inkoper moet zelf een grens noemen; geen waarde' : `de grens is "${a.waarde}", voor ${a.grootheden.join(' en ')}`}. Geen taalmodel.` });
  }

  // --- clausules en open plekken ---
  const clausules = [];
  const perGrootheid = new Map();
  const tel = {};
  for (const k of selectie.gekozen) {
    const c = k.clausule ?? {};
    const sov = sovDoelen(k.bron ?? c.bron);
    const vormen = [...new Set(sov.map((d) => profiel[d]?.vorm).filter(Boolean))];
    const b = bewijsVoor(c);
    const cl = {
      id: k.id,
      titel: k.titel ?? c.titel,
      hoofdstuk: c.hoofdstuk ?? null,
      soortRegel: b.soortRegel,
      sov,
      vorm: vormen.length ? vormen.join(' / ') : null,
      bewijs: b.bewijs,
      moment: b.moment,
      bewijsRegel: b.regel,
      bronClausule: k.bron ?? c.bron ?? null,
      tekst: Array.isArray(c.tekst) ? [...c.tekst] : [],
      openPlekken: [],
    };
    (c.openPlekken ?? []).forEach((p, i) => {
      const ctx = plekContext(c, p);
      const d = deelIn(ctx);
      tel[d.soort] = (tel[d.soort] ?? 0) + 1;
      const plek = { nr: i + 1, lid: p.lid, label: p.label ?? '', start: p.start, eind: p.eind, soort: d.soort, regel: d.regel, toelichting: d.toelichting };
      if (d.soort === 'aanbestedingsfeit') {
        plek.feit = d.feit;
        const v = vulFeit(d.feit, casus);
        if (v.waarde) Object.assign(plek, { waarde: v.waarde, herkomst: herkomstFeit, afleiding: v.afleiding, status: 'ingevuld', wie: 'systeem' });
        else Object.assign(plek, { waarde: null, herkomst: null, status: 'open', wie: 'inkoper', reden: `in te vullen door inkoper: ${v.reden}` });
        stap({ wie: 'code', actie: 'feit', onderwerp: `${cl.id}#${plek.nr}`, uitkomst: v.waarde ? `${d.feit}: "${v.waarde}" (${v.afleiding})` : `${d.feit}: open, in te vullen door inkoper (${v.reden})` });
      } else if (d.soort === 'profielkeuze') {
        // Het profiel geeft alleen het huidige (minimum)niveau. Een doel- of eindniveau is een keuze van de inkoper.
        const doel = sov[0] ?? null;
        const p0 = doel ? profiel[doel] : null;
        if (/doel|eind|groei/.test(plek.label.toLowerCase())) Object.assign(plek, { waarde: null, status: 'open', wie: 'inkoper', reden: 'in te vullen door inkoper: een doelniveau volgt niet uit het profiel, dat alleen het huidige niveau geeft.' });
        else if (p0) Object.assign(plek, { waarde: `SEAL-${p0.niveau}`, herkomst: p0.herkomst, status: 'ingevuld', wie: 'systeem' });
        else Object.assign(plek, { waarde: null, status: 'open', wie: 'inkoper', reden: 'in te vullen door inkoper: de clausule noemt geen SOV-doel.' });
      } else if (d.soort === 'inschrijver') {
        Object.assign(plek, { waarde: null, status: 'open', wie: 'inschrijver', reden: 'in te vullen door inschrijver' });
      } else if (d.soort === 'beleidskeuze') {
        Object.assign(plek, { waarde: null, status: 'open', wie: 'inkoper', reden: 'beleidskeuze: in te vullen door inkoper. Het systeem stelt geen waarde voor.' });
        stap({ wie: 'regel', actie: 'beleidskeuze', onderwerp: `${cl.id}#${plek.nr}`, uitkomst: `niet-gedraaid: "${plek.label}" is een beleidskeuze; het systeem stelt geen waarde voor en zoekt (nog) geen voorbeeld met citaat.` });
      } else if (d.soort === 'meetwaarde') {
        plek.grootheid = d.grootheid;
        plek.eenheid = plekEenheid(ctx, d.grootheid);
        plek.voorstelId = `voorstel:${d.grootheid}`;
        if (!perGrootheid.has(d.grootheid)) perGrootheid.set(d.grootheid, []);
        perGrootheid.get(d.grootheid).push({ cl, plek, clausuleTitel: cl.titel, ctxVoor: ctx.voorOrigineel.slice(-70).trimStart(), ctxNa: kort(ctx.naOrigineel, 50) });
      } else {
        Object.assign(plek, { waarde: null, status: 'open', wie: 'inkoper', reden: 'onbekende open plek, in te vullen door inkoper' });
        stap({ wie: 'regel', actie: 'indeling', onderwerp: `${cl.id}#${plek.nr}`, uitkomst: `Onbekende open plek "${plek.label}": in te vullen door inkoper.` });
      }
      cl.openPlekken.push(plek);
    });
    clausules.push(cl);
  }
  const totaalPlekken = clausules.reduce((n, c) => n + c.openPlekken.length, 0);
  stap({ wie: 'regel', actie: 'indeling', uitkomst: `${totaalPlekken} open plekken ingedeeld (${REGEL_LABEL}): ${Object.entries(tel).map(([s, n]) => `${s} ${n}`).join(', ')}. ${perGrootheid.size} grootheden gaan naar het taalmodel (één aanroep per grootheid).` });
  stap({ wie: 'regel', actie: 'bewijs', uitkomst: `Bewijs, bewijsmoment en soort regel per clausule uit BEWIJSREGELS (${REGEL_LABEL}).` });

  // --- meetwaarden: één taalmodelaanroep per grootheid, hoogstens drie kandidaten ---
  const opdracht = opdrachtProfiel(casus);
  const voorstellen = [];
  const ai = { model: provider?.chatModel ?? null, beschikbaar: provider?.beschikbaar !== false, ...(provider?.beschikbaar === false ? { reden: provider.reden ?? 'De provider is niet beschikbaar.' } : {}), aanroepen: 0, invoerTokens: 0, uitvoerTokens: 0, energieWh: 0, co2Gram: 0, fouten: 0, perAanroep: [] };
  const sporen = spoor ? [] : null;
  const spoorPassages = spoor ? {} : null;
  const taken = [...perGrootheid.entries()].map(([gid, plekken]) => ({ g: meetregel(gid), plekken }));
  for (const a of antwoorden) {
    const weg = a.grootheden.filter((gid) => !perGrootheid.has(gid));
    if (weg.length) stap({ wie: 'regel', actie: 'toets', uitkomst: `Toetsvraag ${a.vraag}: ${weg.join(' en ')} komt in de gekozen clausules niet voor; het antwoord wordt daar niet gebruikt.` });
  }

  /** De controles op één kandidaat: citaat, waarde, precedent en zekerheid. → { kandidaat } of { reden } */
  function controleerKandidaat(k, { g, v, passageIds }) {
    const { nr, waarde, citaat, passageId, toelichting } = k;
    if (!waarde || !citaat) return { reden: 'geen waarde met citaat' };

    // (a) citaat letterlijk in een van de aangeboden passages (nooit in een uitgesloten bron)
    const volgorde = [...(passageIds.includes(passageId) ? [passageId] : []), ...passageIds.filter((p) => p !== passageId)];
    let vc = null;
    let reden = null;
    for (const pid of volgorde) {
      const r = bronnen.vindCitaat(pid.startsWith('inkoper:') ? sessie : corpus, citaat, { passageId: pid });
      if (r.gevonden && !uitsluiten.has(r.bronId)) { vc = r; break; }
      reden ??= r.reden;
    }
    if (!vc) return { reden: `citaat niet letterlijk gevonden in de aangeboden passages${reden ? ` (${reden})` : ''}` };
    const meta = bronMeta(vc.bronId) ?? {};
    const bron = { bronId: vc.bronId, titel: meta.titel ?? vc.bronId, plaats: vc.plaats ?? null, passageId: vc.passageId, soort: meta.soort ?? null, versie: meta.versie ?? null, url: meta.url ?? null };
    stap({ wie: 'code', actie: 'citaatcontrole', onderwerp: v.id, uitkomst: `Citaat letterlijk gevonden in ${bron.titel}, ${bron.plaats ?? 'onbekende plaats'}.` });

    // (b) waarde in het citaat
    const inCitaat = waardeInTekst(waarde, citaat);
    stap({ wie: 'code', actie: 'waardecontrole', onderwerp: v.id, uitkomst: inCitaat ? `De waarde "${waarde}" staat in het citaat (na normalisatie van getallen en eenheden).` : `Gemarkeerd: de waarde "${waarde}" staat NIET letterlijk in het citaat.` });

    // precedent in andere aanbestedingen (zelfde genormaliseerde waarde, zelfde onderwerp)
    let precedenten = [];
    if (meta.soort === 'aanbesteding' && inCitaat) {
      const eigen = aanbestedingGroep(meta);
      const groepen = new Map();
      for (const b of corpus.bronnen) {
        if (b.soort !== 'aanbesteding' || uitsluiten.has(b.id)) continue;
        const groep = aanbestedingGroep(b);
        if (groep === eigen || groepen.has(groep)) continue;
        for (const p of corpus.passages) {
          if (p.bronId !== b.id) continue;
          const laag = p.tekst.toLowerCase();
          if (!g.kernwoorden.some((w) => laag.includes(w))) continue;
          if (waardeInTekst(waarde, p.tekst)) { groepen.set(groep, { bronId: b.id, passageId: p.id, titel: b.titel }); break; }
        }
      }
      precedenten = [...groepen.entries()].map(([aanbesteding, x]) => ({ aanbesteding, ...x }));
    }
    const z = bepaalZekerheid({ bronSoort: meta.soort ?? null, citaatGevonden: true, waardeInCitaat: inCitaat, andereAanbestedingen: precedenten.length });
    stap({ wie: 'regel', actie: 'zekerheid', onderwerp: v.id, uitkomst: `"${waarde}" ${z.zekerheid}%: ${z.regel}${precedenten.length ? ` (bevestigd in ${precedenten.map((x) => x.passageId).join(', ')})` : ''}.` });
    return {
      kandidaat: {
        nr, waarde, eenheid: g.eenheid, citaat, bron,
        controles: { citaatInBron: true, waardeInCitaat: inCitaat },
        zekerheid: z.zekerheid, zekerheidRegel: z.regel, label: z.label, toelichting, precedenten,
      },
    };
  }

  /** Een leeg voorstel voor één grootheid. */
  function nieuwVoorstel(g, plekken) {
    return {
      id: `voorstel:${g.id}`,
      grootheid: g.id,
      naam: g.naam,
      eenheid: g.eenheid,
      waarde: null,
      citaat: null,
      bron: null,
      controles: { citaatInBron: null, waardeInCitaat: null },
      zekerheid: ZEKERHEID.geenBron,
      zekerheidRegel: 'Geen bron: de ambtenaar vult in (0%).',
      label: null,
      toelichting: null,
      precedenten: [],
      gebruiktIn: plekken.map((x) => ({ clausuleId: x.cl.id, plekNr: x.plek.nr })),
      bronnen: { regel: `meet-${g.id}`, label: REGEL_LABEL, toegestaan: [], uitgesloten: [...uitsluiten] },
      passageIds: [],
      status: 'geen-waarde',
      afgewezen: null,
      alternatieven: [],
      afgewezenKandidaten: [],
      volgordeRegel: VOLGORDE_REGEL,
      beoordeling: { status: 'open', waarde: null, reden: null, door: null, op: null, label: null, geschiedenis: [] },
    };
  }

  /** De vraag aan het taalmodel voor één grootheid. → de gecontroleerde kandidaten ([] als er geen zijn; de reden
   *  staat dan in v.status en v.toelichting). */
  async function vraagModel(v, g, plekken) {
    const { passageIds, toegestaan } = zoekPassages(g, { corpus, bronnen, sessie, uitsluiten });
    v.passageIds = passageIds;
    v.bronnen.toegestaan = [...(sessie ? sessie.bronnen.map((b) => b.id) : []), ...toegestaan];
    stap({ wie: 'regel', actie: 'passages-zoeken', onderwerp: v.id, uitkomst: `${passageIds.length} passages (BM25) uit ${toegestaan.length} toegestane bronnen${uitsluiten.size ? `, zonder ${[...uitsluiten].join(', ')}` : ''}.` });
    if (!passageIds.length) {
      v.status = 'geen-passages';
      v.toelichting = 'Geen passages gevonden in de toegestane bronnen; er is niets aan het taalmodel voorgelegd.';
      stap({ wie: 'taalmodel', actie: 'voorstel', onderwerp: v.id, uitkomst: 'niet-gedraaid: geen passages gevonden in de toegestane bronnen.' });
      return [];
    }
    if (provider?.beschikbaar === false) {
      v.status = 'niet-gedraaid';
      v.toelichting = `Het taalmodel is niet gedraaid: ${ai.reden}`;
      stap({ wie: 'taalmodel', actie: 'voorstel', onderwerp: v.id, uitkomst: `niet-gedraaid: ${ai.reden}` });
      return [];
    }
    const passages = passageIds.map(passageVan);
    const gebruiker = meetwaardeGebruiker({ g, plekken, opdracht, passages, bronTitel });
    if (spoor) for (const p of passages) spoorPassages[p.id] ??= { id: p.id, bronId: p.bronId, titel: bronTitel(p.bronId), plaats: p.plaats ?? null, tekst: kortAf(p.tekst, MAX_PASSAGE_TEKENS) };

    let antwoord;
    const start = new Date(tijdstip(nu)).getTime();
    try {
      antwoord = await provider.chat({ systeem: MEETWAARDE_SYSTEEM, gebruiker, json: true, maxTokens: 4000, temperatuur: 0 });
    } catch (e) {
      ai.aanroepen++;
      ai.fouten++;
      ai.perAanroep.push({ voorstelId: v.id, ms: new Date(tijdstip(nu)).getTime() - start, fout: e.message });
      if (spoor) sporen.push({ voorstelId: v.id, gebruiker, antwoord: null, fout: e.message });
      v.status = 'fout';
      v.toelichting = `Modelaanroep mislukt: ${e.message}`;
      stap({ wie: 'taalmodel', actie: 'voorstel', onderwerp: v.id, uitkomst: `niet-gedraaid: modelaanroep mislukt (${e.message}).`, model: ai.model });
      return [];
    }
    const imp = antwoord.impact || null;
    ai.aanroepen++;
    ai.invoerTokens += getal(imp?.invoerTokens);
    ai.uitvoerTokens += getal(imp?.uitvoerTokens);
    ai.energieWh += getal(imp?.energieWh);
    ai.co2Gram += getal(imp?.co2Gram);
    if (antwoord.model) ai.model = antwoord.model;
    ai.perAanroep.push({ voorstelId: v.id, ms: new Date(tijdstip(nu)).getTime() - start, tokens: { invoer: imp?.invoerTokens ?? null, uitvoer: imp?.uitvoerTokens ?? null }, energieWh: imp?.energieWh ?? null, co2Gram: imp?.co2Gram ?? null });
    if (spoor) sporen.push({ voorstelId: v.id, gebruiker, antwoord: typeof antwoord.tekst === 'string' ? antwoord.tekst : null, afgekapt: antwoord.afgekapt === true });
    const stapModel = { wie: 'taalmodel', actie: 'voorstel', onderwerp: v.id, model: antwoord.model ?? ai.model, impact: imp ? { energieWh: imp.energieWh ?? null, co2Gram: imp.co2Gram ?? null, invoerTokens: imp.invoerTokens ?? null, uitvoerTokens: imp.uitvoerTokens ?? null } : null };

    let j;
    let kandidaten = [];
    try {
      if (antwoord.afgekapt === true) throw new Error('het antwoord is afgebroken (max_tokens bereikt)');
      j = haalJson(antwoord.tekst);
      if (!j || typeof j !== 'object' || Array.isArray(j)) throw new Error('het antwoord is geen JSON-object');
      if (j.geenWaarde !== true) {
        // de oude vorm met één object telt als een lijst met één kandidaat
        kandidaten = (Array.isArray(j.kandidaten) ? j.kandidaten : [j]).map(leesKandidaat);
        if (kandidaten.length && !kandidaten.some((k) => k.waarde && k.citaat)) throw new Error('het antwoord heeft geen waarde met citaat en geen "geenWaarde"');
      }
    } catch (e) {
      ai.fouten++;
      v.status = 'fout';
      v.toelichting = `Antwoord van het taalmodel niet bruikbaar: ${e.message}`;
      stap({ ...stapModel, uitkomst: `niet-gedraaid: antwoord niet bruikbaar (${e.message}).` });
      return [];
    }
    if (!kandidaten.length) {
      v.status = 'geen-waarde';
      v.toelichting = isTekst(j.reden) ? j.reden.trim() : 'Het taalmodel vond geen waarde in de passages.';
      stap({ ...stapModel, uitkomst: `Geen waarde in de bronnen: ${v.toelichting}` });
      return [];
    }
    stap({ ...stapModel, uitkomst: `Voorstel ${kandidaten.map((k) => `"${k.waarde ?? '?'}" uit ${k.passageId ?? 'onbekende passage'}`).join('; ')}.` });

    const valtAf = (k, reden) => v.afgewezenKandidaten.push({ waarde: k.waarde, citaat: k.citaat, passageId: k.passageId, reden });
    const gecontroleerd = [];
    for (const k of kandidaten) {
      if (k.nr >= MAX_GECONTROLEERD) {
        valtAf(k, `niet gecontroleerd: het model gaf meer dan ${MAX_GECONTROLEERD} kandidaten`);
        continue;
      }
      const uit = controleerKandidaat(k, { g, v, passageIds });
      if (uit.reden) {
        valtAf(k, uit.reden);
        stap({ wie: 'code', actie: 'citaatcontrole', onderwerp: v.id, uitkomst: `Afgewezen "${k.waarde ?? '?'}": ${uit.reden}.` });
      } else gecontroleerd.push(uit.kandidaat);
    }
    if (!gecontroleerd.length) {
      v.status = 'afgewezen';
      v.controles = { citaatInBron: false, waardeInCitaat: null };
      v.afgewezen = { ...(v.afgewezenKandidaten.find((x) => x.waarde && x.citaat) ?? v.afgewezenKandidaten[0]) };
      v.toelichting = 'Geen voorgesteld citaat staat letterlijk in een aangeboden passage; het voorstel is afgewezen. De ambtenaar vult in.';
    }
    return gecontroleerd;
  }

  /** Zet de kandidaten (model en regel) op volgorde volgens de vaste regel en vul het voorstel. */
  function kiesKandidaten(v, gecontroleerd) {
    // volgorde volgens de vaste regel; per bron blijft de beste over, hoogstens MAX_KANDIDATEN
    const gekozen = [];
    for (const k of [...gecontroleerd].sort(vergelijkKandidaten)) {
      const reden = gekozen.some((x) => x.bron.bronId === k.bron.bronId)
        ? `tweede kandidaat uit dezelfde bron (${k.bron.titel})`
        : gekozen.length >= MAX_KANDIDATEN ? `meer dan ${MAX_KANDIDATEN} kandidaten; deze staat volgens de vaste regel lager` : null;
      if (!reden) {
        gekozen.push(k);
        continue;
      }
      v.afgewezenKandidaten.push({ waarde: k.waarde, citaat: k.citaat, passageId: k.bron.passageId, reden });
      stap({ wie: 'regel', actie: 'volgorde', onderwerp: v.id, uitkomst: `Niet getoond "${k.waarde}": ${reden}.` });
    }

    const [top, ...rest] = gekozen.map(({ nr, ...k }) => k);
    Object.assign(v, top);
    v.alternatieven = rest;
    v.status = top.controles.waardeInCitaat ? 'voorgesteld' : 'waarde-niet-in-citaat';
    if (rest.length) {
      const vanModel = gekozen.filter((k) => k.nr >= 0);
      const anders = vanModel.some((k, i) => i > 0 && k.nr < vanModel[i - 1].nr);
      stap({ wie: 'regel', actie: 'volgorde', onderwerp: v.id, uitkomst: `${gekozen.map((k, i) => `${i + 1}. "${k.waarde}" uit ${k.bron.titel} (${k.bron.soort ?? 'onbekende soort'}, ${k.zekerheid}%)`).join('; ')}. Vaste regel op de soort bron${anders ? '; het model noemde ze in een andere volgorde' : ''}. De ambtenaar kiest.` });
    }
  }

  await pool(taken, PARALLEL, async ({ g, plekken }) => {
    const v = nieuwVoorstel(g, plekken);
    voorstellen.push(v);
    const gecontroleerd = await vraagModel(v, g, plekken);

    const t = toetsKandidaat(g, antwoorden);
    for (const a of t.open) stap({ wie: 'regel', actie: 'toets', onderwerp: v.id, uitkomst: `Toetsvraag ${a.vraag}, antwoord "${a.antwoord}": open band, de inkoper moet zelf een grens noemen.` });
    for (const a of t.overig) {
      const reden = `ander toetsantwoord; vraag ${t.kandidaat.bron.bronId.slice(6)} gaat volgens de vaste regel voor`;
      v.afgewezenKandidaten.push({ waarde: a.waarde, citaat: toetsCitaat(a.vraag, a.antwoord), passageId: `toets:${a.vraag}#${a.antwoord}`, reden });
      stap({ wie: 'regel', actie: 'toets', onderwerp: v.id, uitkomst: `Niet als kandidaat "${a.waarde}" uit vraag ${a.vraag}: ${reden}.` });
    }
    if (t.kandidaat) {
      v.afgewezen = null; // de reden per kandidaat van het model blijft in afgewezenKandidaten staan
      stap({ wie: 'regel', actie: 'toets', onderwerp: v.id, uitkomst: `Kandidaat "${t.kandidaat.waarde}" uit toetsvraag ${t.kandidaat.bron.bronId.slice(6)}, beslist door een vaste regel (geen taalmodel). Gecontroleerd: het citaat staat letterlijk in de opgeslagen toetstekst en de waarde volgt uit de tabel. ${t.kandidaat.zekerheid}%.` });
    }
    const alle = t.kandidaat ? [t.kandidaat, ...gecontroleerd] : gecontroleerd;
    if (alle.length) kiesKandidaten(v, alle);
  });

  // volgorde van de regeltabel, niet van binnenkomst
  const volg = new Map(MEETREGELS.map((m, i) => [`voorstel:${m.id}`, i]));
  voorstellen.sort((a, b) => volg.get(a.id) - volg.get(b.id));
  ai.perAanroep.sort((a, b) => volg.get(a.voorstelId) - volg.get(b.voorstelId));
  if (spoor) sporen.sort((a, b) => volg.get(a.voorstelId) - volg.get(b.voorstelId));
  const logVolg = (s) => (s.onderwerp?.startsWith('voorstel:') ? volg.get(s.onderwerp) : -1);
  // stappen van parallelle aanroepen per voorstel bij elkaar zetten, dan opnieuw nummeren
  const vast = log.filter((s) => logVolg(s) === -1);
  const perVoorstel = log.filter((s) => logVolg(s) !== -1).sort((a, b) => logVolg(a) - logVolg(b) || a.nr - b.nr);
  log.length = 0;
  for (const s of [...vast, ...perVoorstel]) log.push(s);
  log.forEach((s, i) => { s.nr = i + 1; });

  // --- open plekken vullen met het voorstel ---
  const voorstelVan = new Map(voorstellen.map((v) => [v.id, v]));
  for (const cl of clausules) {
    for (const plek of cl.openPlekken) {
      if (plek.soort !== 'meetwaarde') continue;
      const v = voorstelVan.get(plek.voorstelId);
      if (v.waarde && v.controles.citaatInBron) {
        const inv = invulling(v.waarde, plek.eenheid);
        if (inv.past) {
          const herkomst = v.bron.bronId.startsWith('toets:') ? 'toetsantwoord, omgezet door een vaste regel' : 'voorstel taalmodel met citaat';
          Object.assign(plek, { waarde: inv.tekst, herkomst, status: 'voorgesteld', wie: 'ambtenaar' });
          if (v.controles.waardeInCitaat === false) Object.assign(plek, { gemarkeerd: true, reden: 'Gemarkeerd: de voorgestelde waarde staat niet letterlijk in het citaat (zekerheid max. 30%).' });
        }
        else {
          Object.assign(plek, { waarde: null, herkomst: null, status: 'eenheid-past-niet', wie: 'ambtenaar', reden: inv.reden });
          stap({ wie: 'code', actie: 'eenheid', onderwerp: `${cl.id}#${plek.nr}`, uitkomst: `Niet ingevuld: ${inv.reden}` });
        }
      } else {
        Object.assign(plek, { waarde: null, herkomst: null, status: 'geen-voorstel', wie: 'ambtenaar', reden: 'Geen bruikbare waarde uit de bronnen: de ambtenaar vult in.' });
      }
    }
  }

  // --- vage termen (alleen een melding) ---
  const vaag = [];
  for (const cl of clausules) {
    cl.tekst.forEach((lid, i) => {
      for (const v of vindVageTermen(lid)) {
        vaag.push({ clausuleId: cl.id, lid: i, term: v.term, context: lid.slice(Math.max(0, v.index - 50), v.index + v.term.length + 50).trim(), melding: 'Vage term: maak meetbaar of licht toe. Geen waarde ingevuld (alleen een melding).' });
      }
    });
  }
  stap({ wie: 'code', actie: 'vaag', uitkomst: vaag.length ? `${vaag.length} vage term(en) gemarkeerd (${[...new Set(vaag.map((x) => x.term))].join(', ')}); geen model vult die in.` : 'Geen vage termen gevonden.' });

  // --- dekking: wettelijke plichten (WET, groep ondergrens) ---
  const dekking = bepaalDekking(casus, clausules, { corpus, bronnen });
  stap({ wie: 'code', actie: 'dekking', uitkomst: `${dekking.length} wettelijke plichten: ${dekking.filter((d) => d.status === 'gedekt').length} gedekt, ${dekking.filter((d) => d.status === 'niet gedekt').length} niet gedekt.` });

  const telStatus = (s) => clausules.reduce((n, c) => n + c.openPlekken.filter((p) => p.status === s).length, 0);
  return {
    versie,
    casus: {
      naam: casus.naam ?? null,
      organisatie: casus.organisatie ?? null,
      niveau,
      niveauHerkomst: casus.selectie?.niveauHerkomst ?? null,
      tendersoort: casus.selectie?.tendersoort ?? casus.func?.tendersoort ?? null,
      voorbeeld,
      uitsluitenBronnen: [...uitsluiten],
      inkoperDocumenten: sessie ? sessie.bronnen.map((b) => ({ bronId: b.id, titel: b.titel })) : [],
    },
    profiel,
    selectie: {
      bron: selectie.bron ?? null,
      bibliotheek: selectie.bibliotheek ?? null,
      telling: selectie.telling ?? { gekozen: selectie.gekozen.length, afgevallen: (selectie.afvallers ?? []).length },
      afvallers: (selectie.afvallers ?? []).map((a) => ({ id: a.id, titel: a.titel, regel: a.regel ?? null, groep: a.groep ?? null, reden: a.reden })),
    },
    clausules,
    voorstellen,
    toetsantwoorden: antwoorden,
    vaag,
    dekking,
    telling: {
      clausules: clausules.length,
      openPlekken: totaalPlekken,
      perSoort: tel,
      grootheden: perGrootheid.size,
      ingevuld: telStatus('ingevuld'),
      voorgesteld: telStatus('voorgesteld'),
      open: telStatus('open') + telStatus('geen-voorstel') + telStatus('eenheid-past-niet'),
    },
    log,
    ai,
    duurMs: new Date(tijdstip(nu)).getTime() - t0,
    ...(spoor ? { spoor: { systeem: MEETWAARDE_SYSTEEM, aanroepen: sporen, passages: spoorPassages } } : {}),
  };
}

// ---------------------------------------------------------------------------------------------
// Dekking

const WET_NAMEN = {
  avg: 'AVG',
  'aanbestedingswet-2012': 'Aanbestedingswet',
  'gibit-2025': 'GIBIT',
  'arbit-2022': 'ARBIT',
  'arvodi-2025': 'ARVODI',
  'gids-proportionaliteit': 'Gids Proportionaliteit',
  'rijk-cloudbeleid-2026': 'cloudbeleid',
};

/**
 * Wettelijke plichten (wet.js, groep 'ondergrens') die geen gekozen clausule dekt, worden "niet gedekt". Een clausule
 * dekt een plicht als één deel van haar bronveld (gesplitst op ';') dezelfde wet én hetzelfde artikelnummer noemt
 * (lid telt niet mee), of als een ingevuld aanbestedingsfeit de wet bij naam noemt (bijvoorbeeld "GIBIT 2025").
 * Grenzen voor het schrijven van eisen (groepen proportionaliteit en specificaties) zijn geen plichten om te dekken.
 */
export function bepaalDekking(casus, clausules, { corpus, bronnen } = {}) {
  const regels = wetRegels(casus, corpus && bronnen ? { corpus, bronnen } : {}).filter((r) => r.groep === 'ondergrens');
  return regels.map((r) => {
    const wet = WET_NAMEN[r.bron.bronId] ?? null;
    const artikel = /art\.\s*(\d+(?:\.\d+)?[a-z]?)/i.exec(r.bron.plaats ?? '')?.[1] ?? null;
    const door = [];
    if (wet && artikel) {
      const artRe = new RegExp(`art(?:ikel|\\.)?\\s*${artikel.replace('.', '\\.')}(?![\\d.]\\d|\\d)`, 'i');
      for (const c of clausules) {
        const delen = String(c.bronClausule ?? '').split(';');
        if (delen.some((d) => d.toLowerCase().includes(wet.toLowerCase()) && artRe.test(d))) door.push({ clausuleId: c.id, via: 'bronveld' });
      }
    }
    if (wet) {
      for (const c of clausules) {
        for (const p of c.openPlekken) {
          if (p.soort === 'aanbestedingsfeit' && p.waarde && p.waarde.toLowerCase().includes(wet.toLowerCase())) door.push({ clausuleId: c.id, plekNr: p.nr, via: 'aanbestedingsfeit' });
        }
      }
    }
    return {
      wetRegel: r.id,
      titel: r.titel,
      regel: r.regel,
      bron: { bronId: r.bron.bronId, titel: r.bron.titel ?? null, plaats: r.bron.plaats, citaat: r.bron.citaat, url: r.bron.url ?? null },
      status: door.length ? 'gedekt' : 'niet gedekt',
      gedektDoor: door,
      toelichting: door.length
        ? null
        : !artikel
          ? 'Deze plicht heeft geen artikelnummer en geen gekozen clausule of aanbestedingsfeit noemt de bron: niet gedekt door een clausule.'
          : `Geen gekozen clausule noemt ${wet ?? r.bron.bronId} art. ${artikel} in haar bronveld.`,
    };
  });
}

// ---------------------------------------------------------------------------------------------
// Beoordeling door de ambtenaar (puur: meetbaar erin, nieuw meetbaar eruit)

export const OORDELEN = ['akkoord', 'andere-waarde', 'afgewezen'];

/**
 * @param {object} meetbaar
 * @param {string} voorstelId
 * @param {{ oordeel: 'akkoord'|'andere-waarde'|'afgewezen', waarde?: string, alternatief?: number, reden?: string, door: string }} b
 *   `alternatief`: index in voorstel.alternatieven; alleen bij 'andere-waarde', in plaats van `waarde`.
 */
export function beoordeelVoorstel(meetbaar, voorstelId, { oordeel, waarde, alternatief, reden, door } = {}, nu = () => new Date()) {
  const kopie = structuredClone(meetbaar);
  const v = (kopie.voorstellen ?? []).find((x) => x.id === voorstelId);
  if (!v) throw new MeetbaarFout('onbekend_voorstel', `Onbekend voorstel: ${voorstelId}`);
  if (!OORDELEN.includes(oordeel)) throw new MeetbaarFout('ongeldig_oordeel', `Oordeel moet ${OORDELEN.join(', ')} zijn, niet: ${String(oordeel)}`);
  const wie = verplicht(door, 'door');
  const tijd = tijdstip(nu);
  const kiestAlternatief = alternatief !== undefined && alternatief !== null;
  if (kiestAlternatief && oordeel !== 'andere-waarde') throw new MeetbaarFout('ongeldige_invoer', '"alternatief" hoort alleen bij het oordeel "andere-waarde".');
  let nieuw;
  if (kiestAlternatief) {
    if (waarde !== undefined && waarde !== null && waarde !== '') throw new MeetbaarFout('ongeldige_invoer', 'Geef "waarde" of "alternatief", niet allebei.');
    const lijst = v.alternatieven ?? [];
    if (!Number.isInteger(alternatief) || alternatief < 0 || alternatief >= lijst.length) {
      throw new MeetbaarFout('ongeldig_alternatief', lijst.length ? `"alternatief" moet een geheel getal van 0 tot en met ${lijst.length - 1} zijn.` : 'Dit voorstel heeft geen alternatieven.');
    }
    const a = lijst[alternatief];
    nieuw = {
      status: 'andere-waarde', waarde: a.waarde, reden: isTekst(reden) ? reden.trim() : `alternatief uit ${a.bron.titel}`, label: LABEL_ALTERNATIEF,
      alternatief, bron: { ...a.bron }, citaat: a.citaat, zekerheid: a.zekerheid, metisKans: a.metis?.kans ?? null,
    };
  } else if (oordeel === 'akkoord') {
    if (!v.waarde || v.controles?.citaatInBron !== true) throw new MeetbaarFout('geen_waarde', 'Er is geen gecontroleerde waarde om mee akkoord te gaan; kies "andere-waarde" met een reden.');
    nieuw = { status: 'akkoord', waarde: v.waarde, reden: typeof reden === 'string' && reden.trim() ? reden.trim() : null, label: v.zekerheid > 0 ? 'voorstel goedgekeurd' : null, metisKans: v.metis?.kans ?? null };
  } else if (oordeel === 'andere-waarde') {
    const w = verplicht(waarde, 'waarde');
    nieuw = { status: 'andere-waarde', waarde: w, reden: verplicht(reden, 'reden'), label: LABEL_AANGEPAST };
  } else {
    nieuw = { status: 'afgewezen', waarde: null, reden: verplicht(reden, 'reden'), label: null };
  }
  const oud = v.beoordeling ?? { geschiedenis: [] };
  v.beoordeling = {
    ...nieuw,
    door: wie,
    op: tijd,
    geschiedenis: [...(oud.geschiedenis ?? []), ...(oud.status && oud.status !== 'open' ? [{ status: oud.status, waarde: oud.waarde, reden: oud.reden, door: oud.door, op: oud.op, ...(oud.alternatief != null ? { alternatief: oud.alternatief } : {}) }] : [])],
  };
  voegStapToe(kopie, tijd, {
    wie: 'ambtenaar',
    actie: 'beoordeling',
    onderwerp: voorstelId,
    door: wie,
    uitkomst: oordeel === 'akkoord' ? `Akkoord met "${v.waarde}".` : kiestAlternatief ? `Alternatief "${nieuw.waarde}" uit ${nieuw.bron.titel} (${LABEL_ALTERNATIEF}): ${nieuw.reden}` : oordeel === 'andere-waarde' ? `Andere waarde "${nieuw.waarde}" (${LABEL_AANGEPAST}): ${nieuw.reden}` : `Afgewezen: ${nieuw.reden}`,
  });
  return kopie;
}

/** Pas het profiel van een Meetbaar aan (met reden) en log dat Octavians selectie NIET opnieuw is gedraaid. */
export function wijzigProfiel(meetbaar, doel, niveau, reden, door, nu = () => new Date()) {
  const kopie = structuredClone(meetbaar);
  kopie.profiel = pasProfielAan(kopie.profiel, doel, niveau, reden, door, nu);
  const tijd = tijdstip(nu);
  const oud = meetbaar.profiel[doel];
  for (const c of kopie.clausules) {
    if (!c.sov.includes(doel)) continue;
    const vormen = [...new Set(c.sov.map((d) => kopie.profiel[d]?.vorm).filter(Boolean))];
    c.vorm = vormen.join(' / ') || null;
  }
  voegStapToe(kopie, tijd, { wie: 'ambtenaar', actie: 'profiel', onderwerp: doel, door: door.trim(), uitkomst: `${doel}: niveau ${oud.niveau} → ${niveau}. Reden: ${reden.trim()}` });
  voegStapToe(kopie, tijd, { wie: 'regel', actie: 'selectie', onderwerp: doel, uitkomst: `niet-gedraaid: Octavians selectie is niet opnieuw gedraaid na deze profielwijziging; de gekozen clausules zijn nog die van niveau ${meetbaar.casus?.niveau ?? '?'}.` });
  return kopie;
}

export { normaliseerWaarde, waardeInTekst };
export { invulling };
export { maakMeetbaarPve, meetbaarPve, variabelen } from './meetbaar-pve.js';
export { voegMetisToe, voegClausuleMetisToe, voegAfvallerMetisToe, voegMetisRondesSamen, kanBeslissen, redenGeenMetis } from './meetbaar-metis.js';
