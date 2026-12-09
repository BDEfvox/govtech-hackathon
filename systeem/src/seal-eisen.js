// SEAL-eisen: van het niveauprofiel per soevereiniteitsdoel naar meetbare eisen, bronnen eerst.
//
// Zelfde werkwijze als bij de andere eisen (ONTWERP-MEETBAAR.md):
// - een vaste regeltabel (SEAL_CRITERIA in seal-criteria.js, "regel van ons, geen bron") zegt per doel welke
//   criteria uit de openbare bronnen toetsen, en per SEAL-niveau welk niveau van dat criterium minimaal moet;
// - de tekst van elke eis is het letterlijke citaat van dat niveau (DICTU-toetsingsinstrument of het CSF zelf);
//   een test controleert elk citaat met vindCitaat in het corpus;
// - zekerheid volgens een vaste regel (hoe sterk de CSF-tekst de keuze van dít niveau steunt), bewijs met
//   sterkte 1-5 (brief §8.5), bewijsmoment en vorm (minimumeis of gunningscriterium) per eis;
// - wat op een niveau niet gevraagd wordt, staat erbij met een reden; een doel zonder eis ook.
// Geen taalmodel beslist hier iets. Metis kan later alleen een signaal geven.
//
// Portable core: geen node:-imports, geen fs, geen process.env.
import { SEAL_CRITERIA, CSF_DOELEN, CSF_SEAL, CSF_CELLEN, CSF_CELLEN_ONVOLLEDIG, CSF_OVERIG, CSF_WEGING, KORTE_CITATEN, REGELS_VERSIE } from './seal-criteria.js';
import { vindVageTermen, sovDoelen, VAGE_TERMEN } from './meetregels.js';

export const versie = 'seal-eisen-2026-12-10.4';
export const REGEL_LABEL = 'regel van ons, geen bron';
export const SOV_DOELEN = ['SOV-1', 'SOV-2', 'SOV-3', 'SOV-4', 'SOV-5', 'SOV-6', 'SOV-7', 'SOV-8'];
export const DICTU = 'dictu-toetsingsinstrument-2026';
export const ONVOLLEDIG_LABEL = 'tekst uit de opmaak, niet automatisch gecontroleerd';

/** Vage termen die in de SEAL-bronnen voorkomen, bovenop de algemene lijst (VAGE_TERMEN). Alleen een melding. */
export const SEAL_VAGE_TERMEN = ['grotendeels', 'hoogover', 'op termijn', 'veelvuldig', 'majority', 'real time', 'realtime', 'periodiek', 'regelmatig'];

/** Bewijs van zwak naar sterk (brief §8.5). */
export const BEWIJS_STERKTE = {
  1: 'eigen verklaring',
  2: 'contractuele verplichting met auditrecht',
  3: 'document (architectuur, register of plan)',
  4: 'test of demonstratie',
  5: 'onafhankelijke audit of certificaat',
};

/**
 * Zekerheid volgens regel: hoe sterk steunt de CSF-tekst de keuze van dít criteriumniveau bij dít SEAL-niveau?
 * Geen bron legt SEAL-niveaus naast DICTU-niveaus (DICTU verscheen vóór de SEAL-niveaus), dus nooit hoger dan 60%.
 * Een minimumeis krijgt nooit 45%: een stap omhoog zonder anker wordt geen minimum (REGELS.stapZonderAnker).
 */
export const ZEKERHEID_SEAL = { ankerDitNiveau: 60, ankerGestapeld: 60, ankerLagerNiveau: 45 };
export const ZEKERHEID_UITLEG = {
  ankerDitNiveau: 'De CSF-tabel noemt dit onderwerp bij dit SEAL-niveau (citaat). Welk niveau van het criterium daarbij hoort, is onze koppeling: 60%.',
  ankerGestapeld: 'De CSF-tabel noemt dit onderwerp bij een lager SEAL-niveau en hier geldt hetzelfde criteriumniveau (de niveaus stapelen). Welk niveau daarbij hoort, is onze koppeling: 60%.',
  ankerLagerNiveau: 'De CSF-tabel noemt dit onderwerp bij een lager SEAL-niveau; de stap omhoog naar deze drempel voor punten volgt onze vaste regel (SEAL-n → niveau n+1): 45%. Alleen bij een gunningscriterium; een minimumeis krijgt zo een stap nooit.',
};

export const REGELS = {
  minimum: 'Een minimumeis (knock-out) alleen waar de CSF-tabel het onderwerp op dit of een lager SEAL-niveau noemt. Het niveau van het criterium volgt de vaste regel SEAL-n → niveau n+1, tenzij de CSF-tekst een ander niveau aanwijst; dat staat dan bij de eis.',
  stapZonderAnker: 'Noemt de CSF-tabel het onderwerp niet opnieuw op dit SEAL-niveau, dan wordt een stap omhoog (de regel n+1 zonder eigen anker) geen minimumeis: het minimum blijft het niveau bij het hoogste anker, het hogere niveau telt alleen in de gunning. Beleidskeuze van ons; wacht op goedkeuring (ONTWERP-SEAL-EISEN.md §9).',
  cumulatief: 'De niveaus stapelen: wat SEAL-2 vraagt, geldt ook op SEAL-3 en SEAL-4.',
  vorm: 'Tot het eisniveau is het een minimumeis. Een hoger niveau (tot het streefniveau en daarboven) telt alleen in de gunning, zoals het CSF zegt: de score vergelijkt inschrijvingen die het minimum halen.',
  nooitKnockOut: 'Criteria over vestiging, eigendom, nationaliteit of werkplek van personeel (ook waar de beheercapaciteit zit, 5.5.2) worden nooit een knock-out-eis (Aanbestedingswet 2.90 lid 8, richtlijn 2014/24 art. 18 en 25, GPA art. IV; brief §7). Ze tellen hooguit als gunningscriterium; de functionele criteria doen het uitsluitende werk.',
  nationaal: 'Een niveau dat iets in Nederland vraagt (filiaal, opslag of capaciteit in NL) is nooit een minimumeis en levert geen extra punten op: binnen de EU geen voorkeur voor het eigen land (art. 18 VWEU geldt ook voor gunningscriteria). Wie zo een niveau haalt, krijgt de punten van het hoogste niveau eronder zonder Nederland-eis.',
  herkomst: 'Een niveau dat Europese herkomst vraagt (een "erkende Europese partij" of "erkende EU-partner" als auditor, "European teams", of voorrang voor Europese klanten) is nooit een minimumeis: het minimum zakt naar het hoogste niveau zonder herkomsteis, het herkomstniveau telt alleen in de gunning (Aanbestedingswet 2.76 lid 2-4). Een knock-out met een audit vraagt een onafhankelijke auditor, geaccrediteerd door een nationale accreditatie-instantie (of gelijkwaardig).',
  geenKnockOut: 'Een criterium dat voor een clouddienst niet proportioneel als knock-out te stellen is (nu: het Common Criteria-niveau, dat producten certificeert en geen dienst) is op elk SEAL-niveau een gunningscriterium met drempel (Aanbestedingswet 1.10).',
  punten: 'Punten per niveau van de schaal (regel van ons): 1 punt per gepubliceerd niveau van de schaal boven het minimum (bij een minimumeis; het minimum zelf 0 punten) of vanaf de drempel (bij een gunningscriterium; daaronder 0 punten). Ontbreekt een niveau in de schaal (bijvoorbeeld 2 en dan 4), dan is de stap één punt. Een Nederland-niveau telt niet als stap: 0 extra punten. Onder het minimum: geen punten (uitsluiting). Zonder bewijs: 0 punten, geen uitsluiting.',
  weging: 'Per doel weegt de score met de weging uit het CSF ("weighted as below"); de opdrachtgever mag die weging aanpassen.',
  score: 'Score per criterium = punten / maxPunten (0–1); score per doel = gemiddelde van de criteria met punten; totaalscore = som van weging × doelscore (weging uit de CSF, aanpasbaar).',
  nietGevraagd: 'Noemt de CSF-tabel een onderwerp niet tot en met het vereiste niveau, dan komt er geen eis voor dat criterium. Het staat bij "niet gevraagd" met de reden.',
  seal0: 'SEAL-0 vraagt niets: geen SEAL-eisen.',
  seal1: 'Het CSF geeft voor SEAL-1 geen beschrijving per doel; alleen de definitie (EU-recht formeel van toepassing). Daarom op SEAL-1 alleen die ene eis.',
};

export const ZONDER_BEWIJS = 'Zonder bewijs: 0 punten, geen uitsluiting.';
/** Vaste zin in de toets van elke minimumeis: het citaat van het niveau is een ondergrens, geen plafond (review H1). */
export const HOGER_VOLDOET = 'Een hoger niveau van de schaal voldoet ook; een beperking in de niveautekst (bijvoorbeeld ‘maar …’) is geen voorwaarde.';
/** Vaste zin in de gunningstekst; met de uitzondering als de schaal een Nederland-niveau heeft (review M3). */
export const PUNT_PER_NIVEAU = 'Elk hoger niveau van de schaal geeft een punt meer.';
export const PUNT_PER_NIVEAU_NL = 'Elk hoger niveau van de schaal geeft een punt meer, behalve een niveau dat iets in Nederland vraagt (zie de schaal).';
/** Vaste zin in de toets als een herkomstniveau onder een hoger, tellend niveau ligt (review M6). */
export const HERKOMST_GEEN_VOORWAARDE = 'Een herkomstniveau (bijvoorbeeld ‘erkende Europese partij’) is geen voorwaarde voor een hoger niveau; daar volstaat een onafhankelijke auditor, geaccrediteerd door een nationale accreditatie-instantie (of gelijkwaardig).';
const VORM_SOORT = { minimumeis: 'knock-out-eis', gunningscriterium: 'gunningscriterium' };

function niveauVan(c, k) {
  const n = c.niveaus?.[k];
  if (!n) throw new Error(`Criterium ${c.id} heeft geen niveau ${k}.`);
  return n;
}
const citaatTekst = (n) => (n.citaten ?? []).join(' … ');
const label = (c) => (c.nummer ? `${c.nummer} ${c.titel}` : c.titel);
/** De zinnen die de toets citeert: [{ bronId, citaat }]. Alleen wat bij de eistekst hoort (niveau.toets), anders de citaten van het niveau. */
const toetsCitaten = (c, n) => (n.toets ?? n.citaten ?? []).map((x) => (typeof x === 'string' ? { bronId: c.bronId, citaat: x } : x));
const isNationaal = (c, k) => (c.nationaal ?? []).includes(k);
const isHerkomst = (c, k) => (c.herkomst ?? []).includes(k);

/** Het hoogste niveau ≤ k dat geen Nederland-niveau is, of null. */
function zonderNationaal(c, k) {
  for (let i = k; i >= 1; i--) if (c.niveaus?.[i] && !isNationaal(c, i)) return i;
  return null;
}
/** Het hoogste niveau ≤ k dat minimum mag zijn: geen Nederland-niveau en geen herkomstniveau, of null. */
function effectief(c, k) {
  for (let i = k; i >= 1; i--) if (c.niveaus?.[i] && !isNationaal(c, i) && !isHerkomst(c, i)) return i;
  return null;
}

/** CSF-ankers voor dit criterium tot en met SEAL-n: [{ seal, bronId, citaat }]. */
function ankersTot(c, n) {
  const uit = [];
  for (let s = 1; s <= n; s++) for (const a of c.anker?.[s] ?? []) uit.push({ seal: s, ...a });
  return uit;
}

function bewijsVoor(c, k) {
  const b = c.bewijsPerNiveau?.[k] ?? c.bewijs;
  return { tekst: b.tekst, sterkte: b.sterkte, sterkteNaam: BEWIJS_STERKTE[b.sterkte] };
}

/**
 * Punten per niveau volgens REGELS.punten; null onder het minimum. Telt de gepubliceerde niveaus van de schaal
 * (een ontbrekend niveau is geen stap); een Nederland-niveau telt niet mee.
 */
function puntenVan(c, k, { minimum, drempel }) {
  if (minimum != null && k < minimum) return null;
  if (minimum == null && k < drempel) return 0;
  const vanaf = minimum != null ? minimum + 1 : drempel;
  return Object.keys(c.niveaus).map(Number).filter((j) => j >= vanaf && j <= k && !isNationaal(c, j)).length;
}

function schaalVan(c, { minimum, drempel, streefNiveau, stap }) {
  return Object.keys(c.niveaus).map(Number).sort((a, b) => a - b).map((k) => {
    const n = c.niveaus[k];
    let status;
    // Een Nederland- of herkomstniveau onder het minimum: één eenduidige status, niet "uitsluiting" én "nooit minimum".
    const onderMinimum = minimum != null && k < minimum;
    if (onderMinimum && (isHerkomst(c, k) || isNationaal(c, k))) {
      // "nooit minimum", "Europese herkomst" en "Nederland" blijven erin: seal-eisen-metis.js leest die woorden.
      status = isHerkomst(c, k)
        ? 'telt niet: herkomstniveau (vraagt Europese herkomst, daarom nooit minimum); het minimum ligt hoger'
        : 'telt niet: Nederland-niveau (vraagt iets in Nederland, daarom nooit minimum); het minimum ligt hoger';
    } else {
      if (minimum != null) status = onderMinimum ? 'onder het minimum: uitsluiting' : k === minimum ? 'minimum' : 'boven het minimum: telt in de gunning';
      else status = k < drempel ? 'geen punten (sluit niet uit)' : 'punten in de gunning';
      if (streefNiveau != null && k === streefNiveau) status += ' (streefniveau)';
      if (stap != null && k === stap) status += ' (regel n+1 zonder eigen CSF-anker op dit SEAL-niveau: telt alleen in de gunning)';
      if (isNationaal(c, k)) status += '; vraagt iets in Nederland, daarom nooit minimum en geen extra punten (art. 18 VWEU geldt ook voor gunningscriteria)';
      if (isHerkomst(c, k)) status += '; vraagt Europese herkomst (van een auditor, team of klant), daarom nooit minimum (Aanbestedingswet 2.76)';
    }
    const telt = minimum != null ? k >= minimum : true;
    const punten = puntenVan(c, k, { minimum, drempel });
    // Open plekken bij elk niveau dat telt (minimum of punten): ook een hoger, scorend niveau kan een waarde vragen.
    const scorend = minimum != null ? k >= minimum : k >= drempel;
    return {
      niveau: k, naam: n.naam, status,
      citaten: [...(n.citaten ?? [])],
      bewijs: telt ? bewijsVoor(c, k) : null,
      punten,
      openPlekken: scorend ? (c.openPlekken?.[k] ?? []).map(({ label, soort, grootheid, toelichting }) => ({ label, soort, grootheid: grootheid ?? null, toelichting })) : [],
    };
  });
}

function eisTekst(c, vorm, k) {
  const n = niveauVan(c, k);
  if (c.eisTekst) return c.eisTekst(vorm, k, n);
  const wat = c.nummer ? `niveau ${k} (“${n.naam}”) van criterium ${label(c)} van het DICTU-toetsingsinstrument` : `“${n.naam}”`;
  if (vorm === 'minimumeis') {
    // Een niveau zonder aaneengesloten citaat in de bron: dan geen lege aanhaling.
    const citaat = citaatTekst(n);
    return `De inschrijver toont aan dat de dienst minimaal voldoet aan ${wat}${citaat ? `: “${citaat}”` : '.'} Een inschrijving die dit niet aantoont, wordt uitgesloten.`;
  }
  const citaat = citaatTekst(n);
  const metNl = Object.keys(c.niveaus).map(Number).some((j) => j > k && isNationaal(c, j));
  return `Punten in de gunning (volgens de schaal bij deze eis) als de inschrijver met bewijs aantoont dat de dienst minimaal voldoet aan ${wat}${citaat ? `: “${citaat}”` : '.'} ${metNl ? PUNT_PER_NIVEAU_NL : PUNT_PER_NIVEAU} ${ZONDER_BEWIJS}`;
}

const klein = (t) => t.replace(/\.$/, '').replace(/^./, (x) => x.toLowerCase());
const puntWoord = (p) => `${p} ${p === 1 ? 'punt' : 'punten'}`;

/** Per scorend niveau: wat het niveau vraagt (voorwaarde of naam), de punten en het bewijs. */
function puntenRegels(c, schaal, vanaf) {
  return schaal.filter((x) => x.niveau >= vanaf && x.punten != null).map((x) => {
    const n = c.niveaus[x.niveau];
    const nl = isNationaal(c, x.niveau) ? ', geen extra punt want dit niveau vraagt iets in Nederland' : '';
    return `niveau ${x.niveau} (${n.voorwaarde ?? n.naam}): ${puntWoord(x.punten)}${nl}, met als bewijs ${klein(x.bewijs.tekst)}`;
  });
}

/** Ligt er een herkomstniveau onder het hoogste niveau dat telt (minimum of punten)? Dan mag de stapelregel het niet verplicht maken. */
function herkomstOnderTellend(c, schaal, k) {
  const tellend = schaal.filter((x) => x.niveau >= k && x.punten != null).map((x) => x.niveau);
  const hoogste = tellend.length ? Math.max(...tellend) : k;
  return (c.herkomst ?? []).some((h) => h < hoogste);
}

function basisToets(c, vorm, k, bewijs, schaal) {
  const n = niveauVan(c, k);
  const eigen = c.toetsTekst?.(vorm, k, n);
  if (eigen) return eigen;
  if (vorm === 'minimumeis') {
    // Het veld `toets` van het niveau gaat voor de citaten (toetsCitaten): zo citeert de toets alleen het positieve deel.
    const citaat = toetsCitaten(c, n).map((x) => x.citaat).join(' … ');
    const toont = citaat ? `laat zien dat: “${citaat}”` : `niveau ${k} aantoont: ${n.naam}.`;
    const hoger = puntenRegels(c, schaal, k + 1);
    return `Voldoet als ${klein(bewijs.tekst)} ${toont} Voldoet niet als dat bewijs ontbreekt of alleen een lager niveau aantoont.${hoger.length ? ` Daarboven punten in de gunning: ${hoger.join('; ')}. Een hoger niveau telt alleen als ook de voorwaarden van de lagere niveaus gelden.` : ''}`;
  }
  return `Punten volgens de schaal: ${puntenRegels(c, schaal, k).join('; ')}. Een hoger niveau telt alleen als ook de voorwaarden van de lagere niveaus gelden; een lager niveau geeft 0 punten. ${ZONDER_BEWIJS}`;
}

function toetsTekst(c, vorm, k, bewijs, schaal) {
  const delen = [basisToets(c, vorm, k, bewijs, schaal)];
  if (vorm === 'minimumeis') delen.push(HOGER_VOLDOET);
  if (herkomstOnderTellend(c, schaal, k)) delen.push(HERKOMST_GEEN_VOORWAARDE);
  return delen.join(' ');
}

/** Het hoogste aantal punten in de schaal, of null als de schaal geen punten geeft (dan telt de eis niet in de score). */
export function maxPuntenVan(schaal) {
  const p = schaal.map((x) => x.punten).filter((x) => typeof x === 'number');
  const max = p.length ? Math.max(...p) : 0;
  return max > 0 ? max : null;
}

function bronnenVan(c, k, ankers) {
  const n = niveauVan(c, k);
  const uit = [];
  for (const citaat of n.citaten ?? []) uit.push({ bronId: c.bronId, rol: `niveau ${k}`, citaat });
  // De zin die de toets citeert, als die niet al bij het niveau staat.
  for (const t of toetsCitaten(c, n)) {
    if (!uit.some((b) => b.citaat === t.citaat)) uit.push({ bronId: t.bronId, rol: `toets niveau ${k}`, citaat: t.citaat });
  }
  if (c.leidendeVraag) uit.push({ bronId: c.bronId, rol: 'leidende vraag', citaat: c.leidendeVraag });
  for (const b of c.beschrijving ?? []) uit.push({ bronId: c.bronId, rol: 'beschrijving van het criterium', citaat: b });
  for (const d of c.definities ?? []) uit.push({ bronId: d.bronId, rol: d.rol, citaat: d.citaat });
  for (const f of c.factoren ?? []) uit.push({ bronId: 'eu-csf-2025', rol: `bijdragende factor ${c.sov}`, citaat: f });
  for (const a of ankers) {
    const rol = a.bronId === 'eu-csf-2025' ? `CSF-definitie SEAL-${a.seal}` : `CSF-tabel, ${c.sov} bij SEAL-${a.seal}`;
    uit.push({ bronId: a.bronId, rol, citaat: a.citaat, ...(a.fragment ? { fragment: true } : {}), ...(a.kort ? { kort: true } : {}) });
  }
  return uit;
}

/** Waarom het criteriumniveau is wat het is, als de tabel bij dit SEAL-niveau geen eigen toelichting heeft. */
function standaardKeuze(c, { ankerSeal, ankers, ankerHier, hoogsteAnker, k, ruwDoel, stap, vorm }) {
  const eerste = Math.min(...ankers.map((a) => a.seal));
  if (stap != null) {
    return `Op SEAL-${ankerSeal} noemt de CSF-tabel dit onderwerp niet opnieuw. ${stap === ruwDoel ? `De regel SEAL-n → niveau n+1 geeft niveau ${stap}` : `De tabel geeft niveau ${ruwDoel}, na de Nederland- of herkomstregel niveau ${stap}`}, maar een stap omhoog zonder eigen anker wordt geen minimum: het minimum blijft niveau ${k} (anker bij SEAL-${hoogsteAnker}); niveau ${stap} telt alleen in de gunning.`;
  }
  if (ruwDoel != null && ruwDoel !== k) {
    const waarom = [isNationaal(c, ruwDoel) ? 'iets in Nederland' : null, isHerkomst(c, ruwDoel) ? 'Europese herkomst' : null].filter(Boolean).join(' en ');
    return `De tabel geeft niveau ${ruwDoel}, maar dat niveau vraagt ${waarom}: ${vorm === 'minimumeis' ? 'minimum' : 'drempel'} niveau ${k}; niveau ${ruwDoel} telt alleen in de gunning.`;
  }
  if (!ankerHier) return `Zelfde niveau als bij het CSF-anker op SEAL-${hoogsteAnker}: de niveaus stapelen.`;
  if (k === ankerSeal + 1) return `Geen eigen toelichting bij SEAL-${ankerSeal}: het niveau volgt de vaste regel SEAL-n → niveau n+1, vanaf het CSF-anker bij SEAL-${eerste}.`;
  return `Geen eigen toelichting bij SEAL-${ankerSeal}: niveau ${k}, bij het CSF-anker op dit SEAL-niveau.`;
}

/**
 * Het streefniveau van één doel: ontbreekt het, dan het niveau zelf. Anders een geheel getal met niveau ≤ streef ≤ 4;
 * alles daarbuiten is een fout (geen stille terugval). → { streef } of { fout }.
 */
export function leesStreef(p) {
  if (p?.streef == null) return { streef: p?.niveau };
  if (!Number.isInteger(p.streef) || p.streef < p.niveau || p.streef > 4) {
    return { fout: `streefniveau ${JSON.stringify(p.streef)} is geen geheel getal van ${p.niveau} (het niveau) tot en met 4` };
  }
  return { streef: p.streef };
}

/**
 * Maak de SEAL-eisen voor één aanbesteding uit het niveauprofiel.
 * Alleen SOV-1 tot en met SOV-8 tellen; andere sleutels in het profiel worden genegeerd.
 * @param {Record<string,{niveau:number, streef?:number, herkomst?:string, vorm?:string}>} profiel  zoals maakNiveauprofiel
 * @param {{ selectie?: { gekozen: {id,titel,bron}[] } }} [opties]  Octavians selectie, alleen om verwante clausules te tonen
 */
export function maakSealEisen(profiel, { selectie = null } = {}) {
  if (!profiel || typeof profiel !== 'object') throw new Error('Geen niveauprofiel.');
  const eisen = [];
  const doelen = [];
  const log = [];
  for (const sov of SOV_DOELEN) {
    const p = profiel[sov];
    if (!p || !Number.isInteger(p.niveau) || p.niveau < 0 || p.niveau > 4) throw new Error(`Het profiel heeft geen geldig niveau voor ${sov}.`);
    const n = p.niveau;
    const gelezen = leesStreef(p);
    if (gelezen.fout) throw new Error(`Het profiel heeft een ongeldig streefniveau voor ${sov}: ${gelezen.fout}.`);
    const streef = gelezen.streef;
    const meta = CSF_DOELEN[sov];
    const weging = CSF_WEGING[sov];
    const doel = {
      sov, naam: meta.naam, nl: meta.nl, niveau: n, streef, herkomst: p.herkomst ?? null,
      csfCel: (CSF_CELLEN[sov]?.[n] ?? []).map((citaat) => ({ bronId: 'eu-csf-guidance', citaat })),
      csfCelOnvolledig: CSF_CELLEN_ONVOLLEDIG.filter((x) => x.sov === sov && x.seal === n).map((x) => ({ tekst: x.tekst, bronId: 'eu-csf-guidance', label: ONVOLLEDIG_LABEL })),
      weging: weging ? { waarde: weging.waarde, citaat: weging.citaat, bronId: 'eu-csf-2025' } : null,
      eisIds: [], nietGevraagd: [], geenEisReden: null,
      verwanteClausules: (selectie?.gekozen ?? []).filter((g) => sovDoelen(g.bron).includes(sov)).map((g) => ({ id: g.id, titel: g.titel })),
    };
    doelen.push(doel);
    if (n === 0 && streef === 0) {
      doel.geenEisReden = `${REGELS.seal0} CSF over SEAL-0: “${CSF_SEAL[0]}”`;
      log.push({ wie: 'regel', actie: 'doel', sov, uitkomst: 'SEAL-0: geen SEAL-eisen.' });
      continue;
    }
    for (const c of SEAL_CRITERIA.filter((x) => x.sov === sov)) {
      const ruw = c.minimum?.[n] ?? null;
      const ruwStreef = streef > n ? c.minimum?.[streef] ?? null : null;
      if (ruw == null && ruwStreef == null) {
        doel.nietGevraagd.push({ criterium: c.id, titel: label(c), reden: c.nietGevraagdReden?.[n] ?? `De CSF-tabel noemt dit onderwerp niet tot en met SEAL-${n}: geen eis op dit niveau (${REGEL_LABEL}).` });
        continue;
      }
      const ankerSeal = ruw != null ? n : streef;
      const ankers = ankersTot(c, ankerSeal);
      if (!ankers.length) throw new Error(`Criterium ${c.id} vraagt op SEAL-${ankerSeal} iets zonder CSF-anker; dat verbiedt de regel.`);
      const ankerHier = ankers.some((a) => a.seal === ankerSeal);
      const hoogsteAnker = Math.max(...ankers.map((a) => a.seal));
      const ankerRuw = c.minimum?.[hoogsteAnker] ?? null;

      const waarschuwingen = [];
      let vorm;
      let minimum = null;
      let drempel = null;
      let stap = null;
      let ruwDoel;
      if (ruw != null && !c.nooitKnockOut && !c.geenKnockOut) {
        ruwDoel = ruw;
        let m = effectief(c, ruw);
        if (m !== ruw) {
          const wat = [isNationaal(c, ruw) ? REGELS.nationaal : null, isHerkomst(c, ruw) ? REGELS.herkomst : null].filter(Boolean).join(' ');
          waarschuwingen.push(`Niveau ${ruw} is nooit minimum; ${m != null ? `minimum op niveau ${m}` : 'geen minimum'}, niveau ${ruw} telt alleen in de gunning. ${wat}`);
        }
        // Stap omhoog zonder eigen anker: het minimum blijft het niveau bij het hoogste anker.
        const ankerMin = ankerRuw != null ? effectief(c, ankerRuw) : null;
        if (!ankerHier && m != null && ankerMin != null && m > ankerMin) {
          stap = m;
          m = ankerMin;
          waarschuwingen.push(`Op SEAL-${n} noemt de CSF-tabel dit onderwerp niet opnieuw: niveau ${stap} (${stap === ruw ? 'regel n+1' : `de tabel geeft ${ruw}, na de Nederland- of herkomstregel ${stap}`}) wordt geen minimum. Minimum blijft niveau ${m} (anker bij SEAL-${hoogsteAnker}); niveau ${stap} telt in de gunning. ${REGELS.stapZonderAnker}`);
        }
        minimum = m;
        vorm = minimum != null ? 'minimumeis' : 'gunningscriterium';
        if (minimum == null) drempel = zonderNationaal(c, ruw) ?? ruw;
      } else {
        vorm = 'gunningscriterium';
        ruwDoel = ruw ?? ruwStreef;
        drempel = zonderNationaal(c, ruwDoel) ?? ruwDoel;
        if (drempel !== ruwDoel) waarschuwingen.push(`Niveau ${ruwDoel} vraagt iets in Nederland; drempel op niveau ${drempel}. ${REGELS.nationaal}`);
        if (ruw != null && c.nooitKnockOut) waarschuwingen.push(`Nooit knock-out: ${c.nooitKnockOut} ${REGELS.nooitKnockOut}`);
        if (ruw != null && c.geenKnockOut) waarschuwingen.push(`Geen knock-out: ${c.geenKnockOut}`);
        if (ruw == null) waarschuwingen.push(`Alleen gevraagd omdat het streefniveau SEAL-${streef} is; op het eisniveau SEAL-${n} vraagt de CSF-tabel dit niet.`);
      }
      const k = minimum ?? drempel;
      const streefEff = ruwStreef != null ? zonderNationaal(c, ruwStreef) : null;
      // Ook als het streefprofiel de eis pas oplevert (dan is de drempel het streefniveau).
      const streefNiveau = streefEff != null && (streefEff > k || ruw == null) ? streefEff : null;
      // Zekerheid vergelijkt het effectieve niveau met het effectieve niveau bij het hoogste anker.
      const ankerK = ankerRuw == null ? null : vorm === 'minimumeis' ? effectief(c, ankerRuw) : zonderNationaal(c, ankerRuw);
      const gestapeld = !ankerHier && ankerK != null && ankerK === k;
      const ankerStatus = ankerHier ? 'ankerDitNiveau' : gestapeld ? 'ankerGestapeld' : 'ankerLagerNiveau';
      const zekerheid = { waarde: ZEKERHEID_SEAL[ankerStatus], regel: ZEKERHEID_UITLEG[ankerStatus] };
      const bewijs = bewijsVoor(c, k);
      const schaal = schaalVan(c, { minimum, drempel: k, streefNiveau, stap });
      // Vage termen in het citaat, de zinnen van de toets en de eistekst; elke term één keer.
      const vaagIn = [citaatTekst(niveauVan(c, k)), ...toetsCitaten(c, niveauVan(c, k)).map((x) => x.citaat), eisTekst(c, vorm, k)].join(' \n ');
      for (const term of new Set(vindVageTermen(vaagIn, [...VAGE_TERMEN, ...SEAL_VAGE_TERMEN]).map((t) => t.term.toLowerCase()))) {
        waarschuwingen.push(`Vage term: “${term}”. De ambtenaar maakt die meetbaar (zie de open plekken) of aanvaardt hem met een reden.`);
      }
      if (c.letOp) waarschuwingen.push(c.letOp);
      const keuzeTabel = stap == null ? c.keuze?.[ankerSeal] : null;
      const keuze = [keuzeTabel ?? standaardKeuze(c, { ankerSeal, ankers, ankerHier, hoogsteAnker, k, ruwDoel, stap, vorm }), c.lezing ? `Lezing: ${c.lezing}` : null].filter(Boolean).join(' ');
      const eis = {
        id: `seal-${sov.slice(4)}-${c.id}`,
        sov, sovNaam: meta.naam,
        criterium: { id: c.id, nummer: c.nummer ?? null, titel: c.titel, bronId: c.bronId },
        sealNiveau: n, streef,
        vorm, soortRegel: VORM_SOORT[vorm],
        niveau: k, niveauNaam: niveauVan(c, k).naam,
        minimumNiveau: minimum, drempel: minimum == null ? k : null, streefNiveau,
        tekst: eisTekst(c, vorm, k),
        toets: toetsTekst(c, vorm, k, bewijs, schaal),
        schaal, maxPunten: maxPuntenVan(schaal),
        bewijs, moment: c.moment, vervolg: c.vervolg ?? null,
        bronnen: bronnenVan(c, k, ankers),
        anker: { status: { ankerDitNiveau: 'anker-dit-niveau', ankerGestapeld: 'anker-gestapeld', ankerLagerNiveau: 'anker-lager-niveau' }[ankerStatus], seal: ankerSeal, hoogsteAnker },
        zekerheid,
        koppeling: { regel: REGEL_LABEL, waarom: c.waarom, keuze },
        clausules: (c.clausules ?? []).map((id) => {
          const g = selectie?.gekozen?.find((x) => x.id === id);
          const a = selectie?.afvallers?.find((x) => x.id === id);
          return { id, titel: g?.titel ?? a?.titel ?? null, inSelectie: selectie ? Boolean(g) : null, afvalregel: a?.regel ?? null };
        }),
        spanning: c.spanning ?? null,
        waarschuwingen,
        openPlekken: c.openPlekken?.[k] ?? [],
        beslisser: 'regel',
      };
      eisen.push(eis);
      doel.eisIds.push(eis.id);
      log.push({ wie: 'regel', actie: 'seal-eis', sov, eisId: eis.id, uitkomst: `${vorm}, ${label(c)} niveau ${k}, zekerheid ${zekerheid.waarde}%` });
    }
    if (!doel.eisIds.length) {
      doel.geenEisReden = n === 1 && streef === 1
        ? `${REGELS.seal1} Geen meetbare eis voor ${sov} op SEAL-1.`
        : `Geen meetbare eis in de bronnen voor ${sov} op SEAL-${n}${streef > n ? ` (streef SEAL-${streef})` : ''}.`;
      log.push({ wie: 'regel', actie: 'doel', sov, uitkomst: doel.geenEisReden });
    }
  }
  const telling = {
    eisen: eisen.length,
    minimumeisen: eisen.filter((e) => e.vorm === 'minimumeis').length,
    gunningscriteria: eisen.filter((e) => e.vorm === 'gunningscriterium').length,
    nietGevraagd: doelen.reduce((s, d) => s + d.nietGevraagd.length, 0),
    doelenZonderEis: doelen.filter((d) => !d.eisIds.length).map((d) => d.sov),
  };
  return { versie, regelsVersie: REGELS_VERSIE, label: REGEL_LABEL, regels: REGELS, csf: CSF_OVERIG, doelen, eisen, telling, log };
}

/**
 * Score van één inschrijving volgens REGELS.score. Puur: rekent alleen met de uitkomst van maakSealEisen.
 * - per eis: punten van het gekozen niveau / maxPunten (0–1); een eis zonder maxPunten telt niet mee (score null);
 *   geen keuze voor een eis: 0 punten (zonder bewijs: 0 punten, geen uitsluiting), `gekozen: false`;
 *   een niveau onder het minimum (punten null): uitsluiting, de totaalscore is dan null;
 * - per doel: gemiddelde van de eisen met punten; een doel zonder eisen met punten telt niet mee (score null);
 * - totaal: som van weging × doelscore over de doelen die meetellen (null als geen doel meetelt). De weging (CSF, of `opties.weging`) wordt over
 *   die doelen herschaald naar 1, zodat het totaal 0–1 is. Ontbreekt de weging bij een doel dat meetelt: gelijke weging.
 * Een onbekend eisId of een niveau dat niet in de schaal staat, geeft een fout (geen stille terugval).
 * @param {{doelen:any[], eisen:any[]}} uitkomst  van maakSealEisen
 * @param {Record<string, number>} gekozen  { [eisId]: niveau }
 * @param {{ weging?: Record<string, number> }} [opties]  aangepaste weging per doel (zelfde schaal als het CSF, bv. procenten)
 */
export function berekenScore(uitkomst, gekozen = {}, { weging = null } = {}) {
  if (!uitkomst?.eisen || !uitkomst?.doelen) throw new Error('Geen uitkomst van maakSealEisen.');
  const perId = new Map(uitkomst.eisen.map((e) => [e.id, e]));
  for (const id of Object.keys(gekozen ?? {})) if (!perId.has(id)) throw new Error(`Onbekende eis in de keuze: ${id}.`);
  const eisen = uitkomst.eisen.map((e) => {
    const maxPunten = e.maxPunten !== undefined ? e.maxPunten : maxPuntenVan(e.schaal);
    const k = gekozen?.[e.id];
    if (k == null) return { eisId: e.id, sov: e.sov, vorm: e.vorm, gekozen: false, niveau: null, punten: 0, maxPunten, score: maxPunten == null ? null : 0, uitgesloten: false };
    const rij = e.schaal.find((x) => x.niveau === k);
    if (!rij) throw new Error(`Niveau ${JSON.stringify(k)} staat niet in de schaal van ${e.id}.`);
    const uitgesloten = rij.punten == null;
    const punten = uitgesloten ? null : rij.punten;
    const score = maxPunten == null || uitgesloten ? null : punten / maxPunten;
    return { eisId: e.id, sov: e.sov, vorm: e.vorm, gekozen: true, niveau: k, punten, maxPunten, score, uitgesloten };
  });
  const doelen = uitkomst.doelen.map((d) => {
    const metPunten = eisen.filter((x) => x.sov === d.sov && x.maxPunten != null);
    const telt = metPunten.length > 0;
    const uitgesloten = metPunten.some((x) => x.uitgesloten);
    const score = telt && !uitgesloten ? metPunten.reduce((s, x) => s + x.score, 0) / metPunten.length : null;
    const w = weging?.[d.sov] ?? d.weging?.waarde ?? null;
    return { sov: d.sov, telt, score, eisen: metPunten.length, wegingCsf: d.weging?.waarde ?? null, weging: w, gewicht: null };
  });
  const tellend = doelen.filter((d) => d.telt);
  const gelijk = tellend.some((d) => d.weging == null || !(d.weging >= 0));
  const som = gelijk ? tellend.length : tellend.reduce((s, d) => s + d.weging, 0);
  const wegingBron = gelijk ? 'gelijk' : weging ? 'aangepast' : 'csf';
  for (const d of tellend) d.gewicht = som > 0 ? (gelijk ? 1 : d.weging) / som : 0;
  const uitgeslotenOp = eisen.filter((x) => x.uitgesloten).map((x) => x.eisId);
  // Geen doel telt mee: geen score mogelijk (null), niet 0.
  const totaal = uitgeslotenOp.length || !tellend.length ? null : tellend.reduce((s, d) => s + d.gewicht * d.score, 0);
  return {
    regel: REGELS.score,
    weging: wegingBron,
    wegingUitleg: gelijk
      ? 'Gelijke weging: bij minstens één doel dat meetelt ontbreekt de weging.'
      : `Weging ${wegingBron === 'csf' ? 'uit het CSF' : 'aangepast door de opdrachtgever'}, herschaald over de doelen die meetellen.`,
    uitgesloten: uitgeslotenOp.length > 0,
    uitgeslotenOp,
    totaal,
    doelen,
    eisen,
  };
}

/**
 * Alle citaten in de regeltabel, voor de controle met vindCitaat: [{ bronId, citaat, waar, kort? }].
 * `kort`: korter dan de 25 tekens van vindCitaat; de test controleert het als letterlijke tekst in de bron.
 */
export function alleCitaten() {
  const uit = [];
  const voeg = (bronId, citaat, waar, kort = false) => uit.push({ bronId, citaat, waar, ...(kort || KORTE_CITATEN.has(citaat) ? { kort: true } : {}) });
  for (const c of SEAL_CRITERIA) {
    if (c.leidendeVraag) voeg(c.bronId, c.leidendeVraag, `${c.id} leidende vraag`);
    for (const b of c.beschrijving ?? []) voeg(c.bronId, b, `${c.id} beschrijving`);
    for (const d of c.definities ?? []) voeg(d.bronId, d.citaat, `${c.id} ${d.rol}`);
    for (const [k, n] of Object.entries(c.niveaus)) {
      for (const citaat of n.citaten ?? []) voeg(c.bronId, citaat, `${c.id} niveau ${k}`);
      for (const t of toetsCitaten(c, n)) voeg(t.bronId, t.citaat, `${c.id} toets niveau ${k}`);
    }
    for (const f of c.factoren ?? []) voeg('eu-csf-2025', f, `${c.id} factor`);
    for (const [s, as] of Object.entries(c.anker ?? {})) for (const a of as) voeg(a.bronId, a.citaat, `${c.id} anker SEAL-${s}`, a.kort);
  }
  for (const [sov, cellen] of Object.entries(CSF_CELLEN)) for (const [s, cs] of Object.entries(cellen)) for (const citaat of cs) voeg('eu-csf-guidance', citaat, `CSF-tabel ${sov} SEAL-${s}`);
  for (const [s, citaat] of Object.entries(CSF_SEAL)) voeg('eu-csf-2025', citaat, `CSF SEAL-${s}`);
  for (const [k, o] of Object.entries(CSF_OVERIG)) voeg(o.bronId, o.citaat, `CSF ${k}`);
  for (const [sov, w] of Object.entries(CSF_WEGING)) voeg('eu-csf-2025', w.citaat, `CSF weging ${sov}`);
  return uit;
}
