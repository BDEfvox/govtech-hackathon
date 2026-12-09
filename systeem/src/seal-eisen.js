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
import { SEAL_CRITERIA, CSF_DOELEN, CSF_SEAL, CSF_CELLEN, CSF_OVERIG, REGELS_VERSIE } from './seal-criteria.js';
import { vindVageTermen, sovDoelen } from './meetregels.js';

export const versie = 'seal-eisen-2026-12-10.1';
export const REGEL_LABEL = 'regel van ons, geen bron';
export const SOV_DOELEN = ['SOV-1', 'SOV-2', 'SOV-3', 'SOV-4', 'SOV-5', 'SOV-6', 'SOV-7', 'SOV-8'];
export const DICTU = 'dictu-toetsingsinstrument-2026';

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
 */
export const ZEKERHEID_SEAL = { ankerDitNiveau: 60, ankerGestapeld: 60, ankerLagerNiveau: 45 };
export const ZEKERHEID_UITLEG = {
  ankerDitNiveau: 'De CSF-tabel noemt dit onderwerp bij dit SEAL-niveau (citaat). Welk niveau van het criterium daarbij hoort, is onze koppeling: 60%.',
  ankerGestapeld: 'De CSF-tabel noemt dit onderwerp bij een lager SEAL-niveau en hier geldt hetzelfde criteriumniveau (de niveaus stapelen). Welk niveau daarbij hoort, is onze koppeling: 60%.',
  ankerLagerNiveau: 'De CSF-tabel noemt dit onderwerp bij een lager SEAL-niveau; de stap omhoog naar dit criteriumniveau volgt onze vaste regel (SEAL-n → niveau n+1): 45%.',
};

export const REGELS = {
  minimum: 'Een minimumeis (knock-out) alleen waar de CSF-tabel het onderwerp op dit of een lager SEAL-niveau noemt. Het niveau van het criterium volgt de vaste regel SEAL-n → niveau n+1, tenzij de CSF-tekst een ander niveau aanwijst; dat staat dan bij de eis.',
  cumulatief: 'De niveaus stapelen: wat SEAL-2 vraagt, geldt ook op SEAL-3 en SEAL-4.',
  vorm: 'Tot het eisniveau is het een minimumeis. Een hoger niveau (tot het streefniveau en daarboven) telt alleen in de gunning, zoals het CSF zegt: de score vergelijkt inschrijvingen die het minimum halen.',
  nooitKnockOut: 'Criteria over vestiging, eigendom of nationaliteit van personeel worden nooit een knock-out-eis (Aanbestedingswet 2.90 lid 8, richtlijn 2014/24 art. 18 en 25, GPA art. IV; brief §7). Ze tellen hooguit als gunningscriterium; de functionele criteria doen het uitsluitende werk.',
  nationaal: 'Een niveau dat iets in Nederland vraagt (filiaal, opslag of capaciteit in NL) is nooit een minimumeis: binnen de EU geen voorkeur voor het eigen land. Het telt hooguit in de gunning.',
  nietGevraagd: 'Noemt de CSF-tabel een onderwerp niet tot en met het vereiste niveau, dan komt er geen eis voor dat criterium. Het staat bij "niet gevraagd" met de reden.',
  seal0: 'SEAL-0 vraagt niets: geen SEAL-eisen.',
  seal1: 'Het CSF geeft voor SEAL-1 geen beschrijving per doel; alleen de definitie (EU-recht formeel van toepassing). Daarom op SEAL-1 alleen die ene eis.',
};

const VORM_SOORT = { minimumeis: 'knock-out-eis', gunningscriterium: 'gunningscriterium' };

function niveauVan(c, k) {
  const n = c.niveaus?.[k];
  if (!n) throw new Error(`Criterium ${c.id} heeft geen niveau ${k}.`);
  return n;
}
const citaatTekst = (n) => (n.citaten ?? []).join(' … ');
const label = (c) => (c.nummer ? `${c.nummer} ${c.titel}` : c.titel);

/** Het hoogste niveau ≤ k dat geen Nederland-niveau is, of null. */
function zonderNationaal(c, k) {
  for (let i = k; i >= 1; i--) if (c.niveaus?.[i] && !(c.nationaal ?? []).includes(i)) return i;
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

function schaalVan(c, { minimum, drempel, streefNiveau }) {
  return Object.keys(c.niveaus).map(Number).sort((a, b) => a - b).map((k) => {
    const n = c.niveaus[k];
    let status;
    if (minimum != null) status = k < minimum ? 'onder het minimum: uitsluiting' : k === minimum ? 'minimum' : 'boven het minimum: telt in de gunning';
    else status = k < drempel ? 'geen punten (sluit niet uit)' : 'punten in de gunning';
    if (streefNiveau != null && k === streefNiveau) status += ' (streefniveau)';
    if ((c.nationaal ?? []).includes(k)) status += '; vraagt iets in Nederland, daarom nooit minimum';
    return { niveau: k, naam: n.naam, status };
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
  return `De inschrijver geeft aan welk niveau van ${c.nummer ? `criterium ${label(c)}` : c.titel} de dienst haalt, met bewijs. Vanaf ${wat} krijgt de inschrijving punten volgens de gepubliceerde schaal; een lager niveau sluit niet uit.`;
}

function toetsTekst(c, vorm, k, bewijs) {
  const n = niveauVan(c, k);
  if (vorm === 'minimumeis') {
    const citaat = citaatTekst(n);
    const toont = citaat ? `laat zien dat: “${citaat}”` : `niveau ${k} aantoont: ${n.naam}.`;
    return `Voldoet als ${bewijs.tekst.replace(/\.$/, '').replace(/^./, (x) => x.toLowerCase())} ${toont} Voldoet niet als dat bewijs ontbreekt of alleen een lager niveau aantoont.`;
  }
  return `De beoordelaar kent punten toe per niveau van de schaal, op grond van ${bewijs.tekst.replace(/\.$/, '').replace(/^./, (x) => x.toLowerCase())}. Zonder bewijs: geen punten.`;
}

function bronnenVan(c, k, ankers) {
  const n = niveauVan(c, k);
  const uit = [];
  for (const citaat of n.citaten ?? []) uit.push({ bronId: c.bronId, rol: `niveau ${k}`, citaat });
  if (c.leidendeVraag) uit.push({ bronId: c.bronId, rol: 'leidende vraag', citaat: c.leidendeVraag });
  for (const f of c.factoren ?? []) uit.push({ bronId: 'eu-csf-2025', rol: `bijdragende factor ${c.sov}`, citaat: f });
  for (const a of ankers) {
    const rol = a.bronId === 'eu-csf-2025' ? `CSF-definitie SEAL-${a.seal}` : `CSF-tabel, ${c.sov} bij SEAL-${a.seal}`;
    uit.push({ bronId: a.bronId, rol, citaat: a.citaat, ...(a.fragment ? { fragment: true } : {}), ...(a.kort ? { kort: true } : {}) });
  }
  return uit;
}

/**
 * Maak de SEAL-eisen voor één aanbesteding uit het niveauprofiel.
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
    const streef = Number.isInteger(p.streef) && p.streef > n ? Math.min(p.streef, 4) : n;
    const meta = CSF_DOELEN[sov];
    const doel = {
      sov, naam: meta.naam, nl: meta.nl, niveau: n, streef, herkomst: p.herkomst ?? null,
      csfCel: (CSF_CELLEN[sov]?.[n] ?? []).map((citaat) => ({ bronId: 'eu-csf-guidance', citaat })),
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
      const waarschuwingen = [];
      let vorm;
      let minimum = null;
      let drempel = null;
      if (ruw != null && !c.nooitKnockOut) {
        minimum = zonderNationaal(c, ruw);
        if (minimum !== ruw) waarschuwingen.push(`Niveau ${ruw} vraagt iets in Nederland; minimum op niveau ${minimum}, niveau ${ruw} telt alleen in de gunning. ${REGELS.nationaal}`);
        vorm = minimum != null ? 'minimumeis' : 'gunningscriterium';
        if (minimum == null) drempel = ruw;
      } else {
        vorm = 'gunningscriterium';
        drempel = ruw ?? ruwStreef;
        if (ruw != null && c.nooitKnockOut) waarschuwingen.push(`Nooit knock-out: ${c.nooitKnockOut} ${REGELS.nooitKnockOut}`);
        if (ruw == null) waarschuwingen.push(`Alleen gevraagd omdat het streefniveau SEAL-${streef} is; op het eisniveau SEAL-${n} vraagt de CSF-tabel dit niet.`);
      }
      const k = minimum ?? drempel;
      const streefNiveau = ruwStreef != null && ruwStreef > k ? ruwStreef : null;
      const ankers = ankersTot(c, ruw != null ? n : streef);
      const ankerSeal = ruw != null ? n : streef;
      if (!ankers.length) throw new Error(`Criterium ${c.id} vraagt op SEAL-${ankerSeal} iets zonder CSF-anker; dat verbiedt de regel.`);
      const ankerHier = ankers.some((a) => a.seal === ankerSeal);
      const hoogsteAnker = Math.max(...ankers.map((a) => a.seal));
      const gestapeld = !ankerHier && c.minimum?.[hoogsteAnker] === c.minimum?.[ankerSeal];
      const ankerStatus = ankerHier ? 'ankerDitNiveau' : gestapeld ? 'ankerGestapeld' : 'ankerLagerNiveau';
      const zekerheid = { waarde: ZEKERHEID_SEAL[ankerStatus], regel: ZEKERHEID_UITLEG[ankerStatus] };
      const bewijs = bewijsVoor(c, k);
      for (const t of vindVageTermen(citaatTekst(niveauVan(c, k)))) waarschuwingen.push(`Vage term in de bron: “${t.term}”. De ambtenaar maakt die meetbaar of aanvaardt hem met een reden.`);
      if (c.letOp) waarschuwingen.push(c.letOp);
      const eis = {
        id: `seal-${sov.slice(4)}-${c.id}`,
        sov, sovNaam: meta.naam,
        criterium: { id: c.id, nummer: c.nummer ?? null, titel: c.titel, bronId: c.bronId },
        sealNiveau: n, streef,
        vorm, soortRegel: VORM_SOORT[vorm],
        niveau: k, niveauNaam: niveauVan(c, k).naam,
        minimumNiveau: minimum, drempel: minimum == null ? k : null, streefNiveau,
        tekst: eisTekst(c, vorm, k),
        toets: toetsTekst(c, vorm, k, bewijs),
        schaal: schaalVan(c, { minimum, drempel: k, streefNiveau }),
        bewijs, moment: c.moment, vervolg: c.vervolg ?? null,
        bronnen: bronnenVan(c, k, ankers),
        anker: { status: { ankerDitNiveau: 'anker-dit-niveau', ankerGestapeld: 'anker-gestapeld', ankerLagerNiveau: 'anker-lager-niveau' }[ankerStatus], seal: ankerSeal, hoogsteAnker },
        zekerheid,
        koppeling: {
          regel: REGEL_LABEL,
          waarom: c.waarom,
          keuze: c.keuze?.[ankerSeal] ?? `Geen eigen toelichting bij SEAL-${ankerSeal}: het niveau volgt de vaste regel SEAL-n → niveau n+1, vanaf het CSF-anker bij SEAL-${Math.min(...ankers.map((a) => a.seal))}.`,
        },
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

/** Alle citaten in de regeltabel, voor de controle met vindCitaat: [{ bronId, citaat, waar }]. */
export function alleCitaten() {
  const uit = [];
  for (const c of SEAL_CRITERIA) {
    if (c.leidendeVraag) uit.push({ bronId: c.bronId, citaat: c.leidendeVraag, waar: `${c.id} leidende vraag` });
    for (const [k, n] of Object.entries(c.niveaus)) for (const citaat of n.citaten ?? []) uit.push({ bronId: c.bronId, citaat, waar: `${c.id} niveau ${k}` });
    for (const f of c.factoren ?? []) uit.push({ bronId: 'eu-csf-2025', citaat: f, waar: `${c.id} factor` });
    for (const [s, as] of Object.entries(c.anker ?? {})) for (const a of as) uit.push({ bronId: a.bronId, citaat: a.citaat, waar: `${c.id} anker SEAL-${s}` });
  }
  for (const [sov, cellen] of Object.entries(CSF_CELLEN)) for (const [s, cs] of Object.entries(cellen)) for (const citaat of cs) uit.push({ bronId: 'eu-csf-guidance', citaat, waar: `CSF-tabel ${sov} SEAL-${s}` });
  for (const [s, citaat] of Object.entries(CSF_SEAL)) uit.push({ bronId: 'eu-csf-2025', citaat, waar: `CSF SEAL-${s}` });
  for (const [k, o] of Object.entries(CSF_OVERIG)) uit.push({ bronId: o.bronId, citaat: o.citaat, waar: `CSF ${k}` });
  return uit;
}
