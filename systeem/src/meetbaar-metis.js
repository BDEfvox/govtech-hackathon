// Metis-kansen voor de meetbaar-stroom. Per grootheid beoordeelt Metis (GreenPT /v1/systemone) of elke kandidaat-waarde
// bij de open plek past: gaat het citaat over hetzelfde als wat de clausule daar regelt, en is de waarde daarvoor bedoeld?
//
// Metis is alleen een signaal. Het verandert nooit de waarde, de volgorde van de kandidaten, de zekerheid of de selectie.
// Het geeft per kandidaat een kans, zet vlaggen volgens vaste drempels en bepaalt de volgorde van beoordelen.
// De ambtenaar beslist.
//
// Vaste regel voor de kans: Metis beoordeelt alle kandidaten van een grootheid samen (zo vergelijkt het ze), twee keer:
// in de volgorde van de regel en omgekeerd. De kans is het gemiddelde van beide; het verschil heet spreiding.
// Waarom twee keer: in een proef op 9 dec 2026 gaf Metis de bovenste kandidaat een duwtje (AVG 72 uur: 0,17 als
// tweede, 0,59 als eerste). Met één kandidaat is er één aanroep en geen spreiding.
//
// Naar Metis gaan alleen de grootheid, de zinnen rond de open plek en de kandidaten (waarde, citaat, titel van de bron).
// Nooit SVB- of ATLAS-velden.
//
// Een tweede, losse ronde (voegClausuleMetisToe) stelt per gekozen clausule vier ja/nee-vragen: toetsbaar, maas,
// uitsluiting en relevant. Een derde (voegAfvallerMetisToe, onderaan) stelt voor clausules die de vaste selectie liet
// vallen alleen de vraag relevant. Ook die geven alleen kansen en vlaggen. De drie rondes raken elkaars velden niet.
// Portable core: geen node:-imports.

import { variabelen } from './meetbaar-pve.js';

export const METIS_VERSIE = 'metis-meetbaar-2026-12-09.1';
export const METIS_DREMPEL = 0.5;
export const MARGE_ALTERNATIEF = 0.25;
export const DREMPEL_SPREIDING = 0.3;
export const MAX_ZINNEN = 3;
const CONTEXT_TEKENS = 300;
export const PARALLEL = 4;

export const METIS_CRITERIA = {
  true: 'Het citaat gaat over hetzelfde als wat de clausule op de open plek regelt, en de waarde is daarvoor bedoeld.',
  false: 'Het citaat gaat over iets anders (ander onderwerp, andere partij of ander doel), of de waarde is daar niet voor bedoeld.',
};
export const metisVraag = (nr, waarde) => `Past kandidaat ${nr} ("${waarde}") bij de open plek?`;

export const METIS_REGEL =
  'Metis beoordeelt alle kandidaten van een grootheid samen, twee keer: in de volgorde van de regel en omgekeerd. De kans is het gemiddelde; het verschil is de spreiding. Metis verandert geen waarde, volgorde of zekerheid (vaste regel).';
export const VLAG_REGELS = {
  'past-twijfel': `De bovenste waarde krijgt een kans onder ${METIS_DREMPEL}.`,
  'alternatief-past-beter': `Een alternatief krijgt een kans die minstens ${MARGE_ALTERNATIEF} hoger is dan die van de bovenste waarde.`,
  wisselvallig: `De twee beoordelingen van de bovenste waarde verschillen ${DREMPEL_SPREIDING} of meer.`,
};
export const VOLGORDE_BEOORDELEN_REGEL =
  'Eerst de voorstellen met een Metis-vlag, dan de laagste Metis-kans van de bovenste waarde, dan de volgorde van de regeltabel. Voorstellen zonder waarde of zonder kans komen daarna (vaste regel).';

const duizendsten = (x) => Math.round(x * 1000);
export const rond = (x) => duizendsten(x) / 1000;
export const getal = (x) => (typeof x === 'number' && Number.isFinite(x) ? x : 0);
export const fmt = (x) => (typeof x === 'number' ? x.toFixed(2).replace('.', ',') : 'n.v.t.');
export const tijdstip = (nu) => {
  const t = nu();
  return t instanceof Date ? t.toISOString() : new Date(t).toISOString();
};
export const ms = (nu) => new Date(tijdstip(nu)).getTime();

/** Kan deze provider Metis-vragen beantwoorden? En zo niet: waarom niet. */
export const kanBeslissen = (provider) => !!provider && provider.beschikbaar !== false && typeof provider.beslis === 'function';
export const redenGeenMetis = (provider) => provider?.reden ?? (provider ? 'Deze provider kan geen Metis-vragen stellen.' : 'Er is geen AI-provider.');

/** De zinnen rond de open plekken van een voorstel, met [OPEN PLEK] op de plaats van de waarde. */
export function plekZinnen(meetbaar, v, max = MAX_ZINNEN) {
  const clausules = new Map((meetbaar.clausules ?? []).map((c) => [c.id, c]));
  const uit = [];
  for (const { clausuleId, plekNr } of v.gebruiktIn ?? []) {
    const c = clausules.get(clausuleId);
    const p = c?.openPlekken?.find((x) => x.nr === plekNr);
    const lid = p ? c.tekst?.[p.lid] : null;
    if (!lid || !Number.isInteger(p.start) || !Number.isInteger(p.eind)) continue;
    const zin = `${lid.slice(Math.max(0, p.start - CONTEXT_TEKENS), p.start)}[OPEN PLEK]${lid.slice(p.eind, p.eind + CONTEXT_TEKENS)}`;
    uit.push({ clausule: c.titel ?? c.id, tekst: zin.trim() });
    if (uit.length >= max) break;
  }
  return uit;
}

/** De kandidaten van een voorstel in de volgorde van de regel: eerst de bovenste waarde, dan de alternatieven. */
export function kandidatenVan(v) {
  if (!v.waarde || v.controles?.citaatInBron !== true) return [];
  return [v, ...(v.alternatieven ?? [])];
}

/** De state en vragen voor één Metis-aanroep; `volgorde` is een lijst indexen in de kandidatenlijst. */
export function metisVerzoek(meetbaar, v, kandidaten, volgorde) {
  const state = {
    openPlek: { grootheid: v.naam, eenheid: v.eenheid ?? null, inClausule: plekZinnen(meetbaar, v) },
    kandidaten: volgorde.map((i, pos) => ({ nr: pos + 1, waarde: kandidaten[i].waarde, citaat: kandidaten[i].citaat, bron: kandidaten[i].bron?.titel ?? null })),
  };
  const vragen = volgorde.map((i, pos) => ({ id: `past_${pos + 1}`, type: 'noul', vraag: metisVraag(pos + 1, kandidaten[i].waarde), criteria: METIS_CRITERIA }));
  return { state, vragen };
}

export async function pool(taken, max, f) {
  let i = 0;
  const werker = async () => {
    while (i < taken.length) await f(taken[i++]);
  };
  await Promise.all(Array.from({ length: Math.min(max, taken.length) }, werker));
}

/** De kans van één kandidaat uit de rondes: gemiddelde en (bij twee volgordes) het verschil, op drie decimalen. */
export function middelKansen(ruw) {
  const kansen = ruw.map(rond);
  const kans = rond(kansen.reduce((a, b) => a + b, 0) / kansen.length);
  return { kans, kansen, spreiding: kansen.length > 1 ? rond(Math.abs(kansen[0] - kansen[1])) : null };
}

/** Vlaggen volgens de vaste drempels, uit de kansen van de kandidaten (index 0 is de bovenste waarde). */
export function bepaalVlaggen(kandidaten) {
  const top = kandidaten[0]?.metis;
  if (!top) return [];
  const vlaggen = [];
  const topKans = duizendsten(top.kans);
  if (topKans < duizendsten(METIS_DREMPEL)) {
    vlaggen.push({ code: 'past-twijfel', kans: top.kans, uitleg: `Metis acht het onwaarschijnlijk dat "${kandidaten[0].waarde}" bij deze open plek past (kans ${fmt(top.kans)}).` });
  }
  kandidaten.slice(1).forEach((k, i) => {
    if (k.metis && duizendsten(k.metis.kans) - topKans >= duizendsten(MARGE_ALTERNATIEF)) {
      vlaggen.push({ code: 'alternatief-past-beter', alternatief: i, kans: k.metis.kans, uitleg: `Metis acht alternatief "${k.waarde}" uit ${k.bron?.titel ?? 'een andere bron'} beter passend (${fmt(k.metis.kans)} tegen ${fmt(top.kans)}).` });
    }
  });
  if (typeof top.spreiding === 'number' && duizendsten(top.spreiding) >= duizendsten(DREMPEL_SPREIDING)) {
    vlaggen.push({ code: 'wisselvallig', spreiding: top.spreiding, uitleg: `Metis gaf de bovenste waarde in de twee volgordes sterk verschillende kansen (${top.kansen.map(fmt).join(' en ')}).` });
  }
  return vlaggen;
}

/** De volgorde van beoordelen (vaste regel): gevlagd, dan laagste kans van de bovenste waarde, dan de regeltabel. */
export function beoordelingsvolgorde(voorstellen) {
  const index = new Map(voorstellen.map((v, i) => [v.id, i]));
  const sleutel = (v) => {
    const k = v.metis?.kans;
    if (typeof k !== 'number') return [2, 1];
    return [v.signalen?.vlaggen?.length ? 0 : 1, k];
  };
  return [...voorstellen]
    .sort((a, b) => {
      const [ga, ka] = sleutel(a);
      const [gb, kb] = sleutel(b);
      return ga - gb || ka - kb || index.get(a.id) - index.get(b.id);
    })
    .map((v) => v.id);
}

/**
 * Voegt Metis-kansen toe aan een Meetbaar. Puur: geeft een kopie terug.
 * Toegevoegd: `metis` op elke gecontroleerde kandidaat (het voorstel zelf en zijn alternatieven), `signalen` op elk
 * voorstel, en op het Meetbaar `metis` (verbruik en regels) en `beoordelingsvolgorde`. Verder verandert er niets
 * behalve de log (stappen van Metis erbij).
 * @param {object} meetbaar
 * @param {{ provider: object, nu?: () => Date, spoor?: boolean }} deps
 * @returns {Promise<{ meetbaar: object, spoor: object[]|null }>}
 */
export async function voegMetisToe(meetbaar, { provider, nu = () => new Date(), spoor = false }) {
  const kopie = structuredClone(meetbaar);
  const voorstellen = kopie.voorstellen ?? [];
  // Een nieuwe ronde vervangt een eerdere: oude kansen, signalen en Metis-stappen gaan eerst weg, zodat een
  // mislukte aanroep nooit een oude kans laat staan naast "niet-gedraaid". De ronde per clausule blijft staan.
  for (const v of voorstellen) {
    delete v.metis;
    delete v.signalen;
    for (const a of v.alternatieven ?? []) delete a.metis;
  }
  delete kopie.metis;
  delete kopie.beoordelingsvolgorde;
  if (Array.isArray(kopie.log)) kopie.log = kopie.log.filter((s) => !(s.wie === 'metis' && s.actie === 'kans') && s.actie !== 'volgorde-beoordelen');
  const sporen = spoor ? [] : null;
  const kan = kanBeslissen(provider);
  const metis = {
    versie: METIS_VERSIE,
    model: provider?.signaalModel ?? null,
    beschikbaar: kan,
    ...(kan ? {} : { reden: redenGeenMetis(provider) }),
    regel: METIS_REGEL,
    criteria: METIS_CRITERIA,
    drempels: { past: METIS_DREMPEL, margeAlternatief: MARGE_ALTERNATIEF, spreiding: DREMPEL_SPREIDING },
    vlagRegels: VLAG_REGELS,
    aanroepen: 0,
    invoerTokens: 0,
    energieWh: 0,
    co2Gram: 0,
    fouten: 0,
    gesignaleerd: 0,
    gevlagd: 0,
    perAanroep: [],
  };
  const stappen = [];
  const stap = (s) => stappen.push({ tijd: tijdstip(nu), ...s });

  const taken = [];
  for (const v of voorstellen) {
    const kandidaten = kandidatenVan(v);
    if (!kandidaten.length) {
      v.signalen = { bron: 'niet-gedraaid', vlaggen: [], reden: 'Geen gecontroleerde waarde om aan Metis voor te leggen.' };
      continue;
    }
    if (!kan) {
      v.signalen = { bron: 'niet-gedraaid', vlaggen: [], reden: `Metis niet gedraaid: ${metis.reden}` };
      stap({ wie: 'metis', actie: 'kans', onderwerp: v.id, uitkomst: `niet-gedraaid: ${metis.reden}` });
      continue;
    }
    taken.push({ v, kandidaten });
  }

  await pool(taken, PARALLEL, async ({ v, kandidaten }) => {
    const vooruit = kandidaten.map((_, i) => i);
    const rondes = kandidaten.length > 1 ? [['regelvolgorde', vooruit], ['omgekeerd', [...vooruit].reverse()]] : [['regelvolgorde', vooruit]];
    const kansen = kandidaten.map(() => []);
    let model = provider.signaalModel ?? null;
    for (const [naam, volgorde] of rondes) {
      const { state, vragen } = metisVerzoek(kopie, v, kandidaten, volgorde);
      const start = ms(nu);
      let r;
      try {
        r = await provider.beslis({ state, vragen });
        const per = new Map((r.antwoorden ?? []).map((a) => [a?.id, a?.kans]));
        const ontbreekt = vragen.filter((q) => !(typeof per.get(q.id) === 'number' && per.get(q.id) >= 0 && per.get(q.id) <= 1));
        if (ontbreekt.length) throw new Error(`geen kans op ${ontbreekt.map((q) => q.id).join(', ')}`);
        volgorde.forEach((i, pos) => kansen[i].push(per.get(`past_${pos + 1}`)));
      } catch (e) {
        metis.aanroepen++;
        metis.fouten++;
        metis.perAanroep.push({ voorstelId: v.id, volgorde: naam, ms: ms(nu) - start, fout: e.message });
        if (spoor) sporen.push({ voorstelId: v.id, volgorde: naam, state, vragen, antwoorden: null, fout: e.message });
        v.signalen = { bron: 'niet-gedraaid', vlaggen: [], reden: `Metis-aanroep mislukt (${naam}): ${e.message}` };
        stap({ wie: 'metis', actie: 'kans', onderwerp: v.id, uitkomst: `niet-gedraaid: Metis-aanroep mislukt (${naam}): ${e.message}`, model });
        return;
      }
      const imp = r.impact ?? null;
      if (r.model) model = r.model;
      metis.aanroepen++;
      metis.invoerTokens += getal(imp?.invoerTokens);
      metis.energieWh += getal(imp?.energieWh);
      metis.co2Gram += getal(imp?.co2Gram);
      metis.perAanroep.push({ voorstelId: v.id, volgorde: naam, ms: ms(nu) - start, tokens: imp?.invoerTokens ?? null, energieWh: imp?.energieWh ?? null, co2Gram: imp?.co2Gram ?? null });
      if (spoor) sporen.push({ voorstelId: v.id, volgorde: naam, state, vragen, antwoorden: (r.antwoorden ?? []).map((a) => ({ id: a.id, kans: a.kans })) });
    }
    kandidaten.forEach((k, i) => {
      k.metis = middelKansen(kansen[i]);
    });
    const vlaggen = bepaalVlaggen(kandidaten);
    v.signalen = { bron: provider.naam === 'mock' ? 'mock' : 'metis', model, aanroepen: rondes.length, vlaggen };
    metis.gesignaleerd++;
    if (vlaggen.length) metis.gevlagd++;
    stap({
      wie: 'metis',
      actie: 'kans',
      onderwerp: v.id,
      model,
      uitkomst: `Kans dat de waarde past: ${kandidaten.map((k) => `"${k.waarde}" ${fmt(k.metis.kans)}`).join('; ')}${rondes.length > 1 ? ' (gemiddelde van twee volgordes)' : ''}.${vlaggen.length ? ` Vlag: ${vlaggen.map((x) => x.code).join(', ')}.` : ''} Waarde, volgorde en zekerheid blijven gelijk.`,
    });
  });

  // volgorde van de regeltabel aanhouden in de log en in perAanroep, niet die van binnenkomst
  const plaats = new Map(voorstellen.map((v, i) => [v.id, i]));
  metis.perAanroep.sort((a, b) => plaats.get(a.voorstelId) - plaats.get(b.voorstelId) || (a.volgorde === 'regelvolgorde' ? -1 : 1));
  stappen.sort((a, b) => plaats.get(a.onderwerp) - plaats.get(b.onderwerp));
  if (spoor) sporen.sort((a, b) => plaats.get(a.voorstelId) - plaats.get(b.voorstelId) || (a.volgorde === 'regelvolgorde' ? -1 : 1));
  metis.invoerTokens = Math.round(metis.invoerTokens);

  kopie.metis = metis;
  kopie.beoordelingsvolgorde = { regel: VOLGORDE_BEOORDELEN_REGEL, ids: beoordelingsvolgorde(voorstellen) };
  stap({ wie: 'regel', actie: 'volgorde-beoordelen', uitkomst: kan ? `${metis.gesignaleerd} voorstellen met een Metis-kans, ${metis.gevlagd} gevlagd. ${VOLGORDE_BEOORDELEN_REGEL}` : `niet-gedraaid: zonder Metis-kansen blijft de volgorde van de regeltabel.` });

  const log = kopie.log ?? (kopie.log = []);
  let nr = log.reduce((m, x) => Math.max(m, Number(x.nr) || 0), 0);
  for (const s of stappen) log.push({ nr: ++nr, ...s });
  return { meetbaar: kopie, spoor: sporen };
}

// ---------------------------------------------------------------------------------------------
// Tweede ronde: per gekozen clausule vier ja/nee-vragen. Eén aanroep per clausule.

export const CLAUSULE_METIS_VERSIE = 'metis-clausules-2026-12-09.1';
export const DREMPEL_TOETSBAAR = 0.5; // vlag niet-toetsbaar: kans onder deze waarde
export const DREMPEL_MAAS = 0.5; // vlag maas: deze kans of hoger
export const DREMPEL_UITSLUITING = 0.5; // vlag uitsluiting: deze kans of hoger
export const DREMPEL_RELEVANT = 0.5; // vlag mogelijk-niet-relevant: kans onder deze waarde

// Letterlijk de vragen en criteria die op 9 dec 2026 live zijn beproefd; wijzig ze niet zonder nieuwe proef.
export const CLAUSULE_VRAGEN = [
  {
    id: 'toetsbaar',
    vraag: 'Is deze clausule toetsbaar: kan een beoordelaar met het genoemde bewijs vaststellen of de leverancier eraan voldoet?',
    criteria: {
      true: 'De clausule noemt een meetbare norm (een getal, termijn of concreet resultaat) en een bewijs waarmee een beoordelaar kan vaststellen of de leverancier voldoet.',
      false: 'De clausule gebruikt vage woorden of noemt geen norm of bewijs, zodat de beoordeling een mening wordt.',
    },
  },
  {
    id: 'maas',
    vraag: 'Laat deze clausule een maas waarmee een leverancier de eis kan ontwijken?',
    criteria: {
      true: 'Er is een uitzondering, een open of vage term, een ontbrekende termijn of gevolg, of een verwijzing naar eigen beleid van de leverancier waarmee die onder de eis uit kan.',
      false: 'Termijnen, uitzonderingen en gevolgen zijn vastgelegd; de leverancier kan de eis niet ontwijken.',
    },
  },
  {
    id: 'uitsluiting',
    vraag: 'Sluit deze clausule leveranciers uit op nationaliteit, vestigingsplaats of eigendom in plaats van op wat de dienst moet doen?',
    criteria: {
      true: 'De clausule eist een bepaalde nationaliteit, vestigingsplaats of eigenaar van de leverancier zonder dat te koppelen aan een prestatie of een risico van deze opdracht.',
      false: 'De clausule stelt een prestatie, resultaat of risicobeheersing die elke leverancier kan leveren, of koppelt een herkomsteis aan een benoemd risico.',
    },
  },
  {
    id: 'relevant',
    vraag: 'Hoort deze clausule bij deze opdracht?',
    criteria: {
      true: 'De clausule regelt iets dat bij deze opdracht hoort.',
      false: 'De clausule regelt iets dat bij deze opdracht niet speelt.',
    },
  },
];

export const CLAUSULE_VLAG_REGELS = {
  'niet-toetsbaar': `De kans op toetsbaar is lager dan ${DREMPEL_TOETSBAAR}.`,
  maas: `De kans op een maas is ${DREMPEL_MAAS} of hoger.`,
  uitsluiting: `De kans op uitsluiting op herkomst is ${DREMPEL_UITSLUITING} of hoger.`,
  'mogelijk-niet-relevant': `De kans dat de clausule bij deze opdracht hoort is lager dan ${DREMPEL_RELEVANT}.`,
};

// Twee decimalen, behalve als dat een kans net onder de drempel als de drempel zelf zou tonen ("0,50" bij 0,498).
export function toon(x, drempel = 0.5) {
  const grens = duizendsten(drempel);
  return duizendsten(x) < grens && duizendsten(Number(x.toFixed(2))) >= grens ? x.toFixed(3).replace('.', ',') : fmt(x);
}

/** De leden van een clausule als "1. …", met op elke open plek de huidige waarde of "[nog in te vullen: …]". */
export function clausuleTekst(meetbaar, c) {
  // dezelfde variabelen als in het PvE ({{opdrachtgever}}, {{aankoop}}, {{niveau}}, {{niveaunaam}}); een onbekende
  // variabele wordt een zichtbare open plek, zodat Metis nooit een kale {{…}} leest
  const vars = variabelen(meetbaar);
  return (c.tekst ?? []).map((lid, i) => {
    let t = lid;
    // van achter naar voor, want start en eind wijzen in de ruwe lidtekst
    const plekken = (c.openPlekken ?? []).filter((p) => p.lid === i && Number.isInteger(p.start) && Number.isInteger(p.eind)).sort((a, b) => b.start - a.start);
    for (const p of plekken) t = t.slice(0, p.start) + (p.waarde || `[nog in te vullen: ${p.label || 'waarde'}]`) + t.slice(p.eind);
    return `${i + 1}. ${t.replace(/\{\{\s*([\w-]+)\s*\}\}/g, (_, naam) => vars[naam] ?? `[nog in te vullen: ${naam}]`)}`;
  });
}

/** De state en vragen voor de Metis-aanroep over één clausule. Alleen deze velden gaan naar Metis. */
export function clausuleVerzoek(meetbaar, c) {
  const casus = meetbaar.casus ?? {};
  const state = {
    opdracht: { naam: casus.naam ?? null, tendersoort: casus.tendersoort ?? null, sealNiveau: casus.niveau ?? null },
    clausule: { titel: c.titel ?? c.id, soortRegel: c.soortRegel ?? null, bewijs: c.bewijs ?? null, moment: c.moment ?? null, tekst: clausuleTekst(meetbaar, c) },
  };
  const vragen = CLAUSULE_VRAGEN.map((q) => ({ id: q.id, type: 'noul', vraag: q.vraag, criteria: { ...q.criteria } }));
  return { state, vragen };
}

/** Vlaggen volgens de vaste drempels, uit de (afgeronde) kansen van één clausule. */
export function bepaalClausuleVlaggen(k) {
  const vlaggen = [];
  if (duizendsten(k.toetsbaar) < duizendsten(DREMPEL_TOETSBAAR)) {
    vlaggen.push({ code: 'niet-toetsbaar', kans: k.toetsbaar, uitleg: `Metis twijfelt of een beoordelaar met het genoemde bewijs kan vaststellen of de leverancier voldoet (kans op toetsbaar ${toon(k.toetsbaar)}). Controleer de norm en het bewijs.` });
  }
  if (duizendsten(k.maas) >= duizendsten(DREMPEL_MAAS)) {
    vlaggen.push({ code: 'maas', kans: k.maas, uitleg: `Metis ziet een mogelijke maas waarmee een leverancier de eis kan ontwijken (kans ${toon(k.maas)}). Controleer uitzonderingen, open termen, termijnen en gevolgen.` });
  }
  if (duizendsten(k.uitsluiting) >= duizendsten(DREMPEL_UITSLUITING)) {
    vlaggen.push({ code: 'uitsluiting', kans: k.uitsluiting, uitleg: `Metis: deze clausule kan leveranciers uitsluiten op herkomst. Controleer of de eis gekoppeld is aan een benoemd risico en proportioneel is. (Kans ${toon(k.uitsluiting)}.)` });
  }
  if (duizendsten(k.relevant) < duizendsten(DREMPEL_RELEVANT)) {
    vlaggen.push({ code: 'mogelijk-niet-relevant', kans: k.relevant, uitleg: `Octavians vaste selectie koos deze clausule; Metis twijfelt of ze bij deze opdracht hoort. De regel beslist; bespreek het. (Kans dat ze erbij hoort: ${toon(k.relevant)}.)` });
  }
  return vlaggen;
}

/**
 * Voegt per gekozen clausule Metis-kansen en vlaggen toe. Puur: geeft een kopie terug.
 * Toegevoegd: `metis` en `signalen` op elke verwerkte clausule, `metisClausules` op het Meetbaar en per clausule een
 * logstap. Verder verandert er niets. Een clausule met een uitkomst (ook een mislukte) wordt niet opnieuw gevraagd,
 * behalve met `opnieuw`; zo kan de aanroeper in stukken van `max` werken. De tellers tellen over de stukken op.
 * @param {object} meetbaar
 * @param {{ provider: object, nu?: () => Date, max?: number, spoor?: boolean, opnieuw?: boolean }} deps
 * @returns {Promise<{ meetbaar: object, spoor: object[]|null, voortgang: { gedaan: number, totaal: number, klaar: boolean } }>}
 */
export async function voegClausuleMetisToe(meetbaar, { provider, nu = () => new Date(), max = Infinity, spoor = false, opnieuw = false }) {
  const kopie = structuredClone(meetbaar);
  const clausules = kopie.clausules ?? [];
  const sporen = spoor ? [] : null;
  const kan = kanBeslissen(provider);
  const voortgang = () => {
    const gedaan = clausules.filter((c) => c.signalen).length;
    return { gedaan, totaal: clausules.length, klaar: gedaan === clausules.length };
  };
  // zonder Metis wordt er ook niets gewist
  if (opnieuw && kan) {
    for (const c of clausules) {
      delete c.metis;
      delete c.signalen;
    }
    delete kopie.metisClausules;
    if (Array.isArray(kopie.log)) kopie.log = kopie.log.filter((s) => !(s.wie === 'metis' && s.actie === 'clausule'));
  }
  const oud = kopie.metisClausules;
  // zonder Metis blijft elke clausule onverwerkt, zodat een latere ronde met provider haar alsnog doet
  const taken = kan ? clausules.filter((c) => !c.signalen).slice(0, Math.max(0, max)) : [];
  if (kan && !taken.length && oud?.beschikbaar) return { meetbaar: kopie, spoor: sporen, voortgang: voortgang() };

  const ronde = {
    versie: CLAUSULE_METIS_VERSIE,
    model: oud?.model ?? provider?.signaalModel ?? null,
    beschikbaar: kan,
    ...(kan ? {} : { reden: redenGeenMetis(provider) }),
    vragen: structuredClone(CLAUSULE_VRAGEN),
    drempels: { toetsbaar: DREMPEL_TOETSBAAR, maas: DREMPEL_MAAS, uitsluiting: DREMPEL_UITSLUITING, relevant: DREMPEL_RELEVANT },
    vlagRegels: { ...CLAUSULE_VLAG_REGELS },
    aanroepen: oud?.aanroepen ?? 0,
    invoerTokens: oud?.invoerTokens ?? 0,
    energieWh: oud?.energieWh ?? 0,
    co2Gram: oud?.co2Gram ?? 0,
    fouten: oud?.fouten ?? 0,
    gesignaleerd: 0,
    gevlagd: 0,
    perVlag: {},
    voortgang: null,
    perAanroep: [...(oud?.perAanroep ?? [])],
  };
  const stappen = [];
  const stap = (c, uitkomst, model) => stappen.push({ tijd: tijdstip(nu), wie: 'metis', actie: 'clausule', onderwerp: c.id, uitkomst, model });

  await pool(taken, PARALLEL, async (c) => {
    const { state, vragen } = clausuleVerzoek(kopie, c);
    const start = ms(nu);
    let r;
    let per;
    try {
      r = await provider.beslis({ state, vragen });
      per = new Map((r.antwoorden ?? []).map((a) => [a?.id, a?.kans]));
      const ontbreekt = vragen.filter((q) => !(typeof per.get(q.id) === 'number' && per.get(q.id) >= 0 && per.get(q.id) <= 1));
      if (ontbreekt.length) throw new Error(`geen kans op ${ontbreekt.map((q) => q.id).join(', ')}`);
    } catch (e) {
      const model = provider.signaalModel ?? null;
      ronde.aanroepen++;
      ronde.fouten++;
      ronde.perAanroep.push({ clausuleId: c.id, ms: ms(nu) - start, fout: e.message });
      if (sporen) sporen.push({ clausuleId: c.id, state, vragen, antwoorden: null, fout: e.message });
      c.signalen = { bron: 'niet-gedraaid', model, vlaggen: [], reden: `Metis-aanroep mislukt: ${e.message}` };
      stap(c, `niet-gedraaid: Metis-aanroep mislukt: ${e.message}`, model);
      return;
    }
    const imp = r.impact ?? null;
    const model = r.model ?? provider.signaalModel ?? null;
    ronde.model = model;
    ronde.aanroepen++;
    ronde.invoerTokens += getal(imp?.invoerTokens);
    ronde.energieWh += getal(imp?.energieWh);
    ronde.co2Gram += getal(imp?.co2Gram);
    ronde.perAanroep.push({ clausuleId: c.id, ms: ms(nu) - start, tokens: imp?.invoerTokens ?? null, energieWh: imp?.energieWh ?? null, co2Gram: imp?.co2Gram ?? null });
    if (sporen) sporen.push({ clausuleId: c.id, state, vragen, antwoorden: (r.antwoorden ?? []).map((a) => ({ id: a.id, kans: a.kans })) });
    c.metis = Object.fromEntries(CLAUSULE_VRAGEN.map((q) => [q.id, rond(per.get(q.id))]));
    const vlaggen = bepaalClausuleVlaggen(c.metis);
    c.signalen = { bron: provider.naam === 'mock' ? 'mock' : 'metis', model, vlaggen };
    stap(c, `${CLAUSULE_VRAGEN.map((q) => `${q.id} ${toon(c.metis[q.id])}`).join('; ')}.${vlaggen.length ? ` Vlag: ${vlaggen.map((x) => x.code).join(', ')}.` : ''} De selectie en de tekst blijven gelijk.`, model);
  });

  // volgorde van de clausules aanhouden, niet die van binnenkomst
  const plaats = new Map(clausules.map((c, i) => [c.id, i]));
  stappen.sort((a, b) => plaats.get(a.onderwerp) - plaats.get(b.onderwerp));
  ronde.perAanroep.sort((a, b) => plaats.get(a.clausuleId) - plaats.get(b.clausuleId));
  if (sporen) sporen.sort((a, b) => plaats.get(a.clausuleId) - plaats.get(b.clausuleId));
  ronde.invoerTokens = Math.round(ronde.invoerTokens);
  ronde.gesignaleerd = clausules.filter((c) => c.metis).length;
  ronde.gevlagd = clausules.filter((c) => c.signalen?.vlaggen?.length).length;
  ronde.perVlag = Object.fromEntries(Object.keys(CLAUSULE_VLAG_REGELS).map((code) => [code, clausules.filter((c) => c.signalen?.vlaggen?.some((x) => x.code === code)).length]));
  ronde.voortgang = voortgang();
  kopie.metisClausules = ronde;

  if (stappen.length) {
    const log = kopie.log ?? (kopie.log = []);
    let nr = log.reduce((m, x) => Math.max(m, Number(x.nr) || 0), 0);
    for (const s of stappen) log.push({ nr: ++nr, ...s });
  }
  return { meetbaar: kopie, spoor: sporen, voortgang: voortgang() };
}

// ---------------------------------------------------------------------------------------------
// Derde ronde: hoort een afgevallen clausule toch bij deze opdracht? Eén vraag, één aanroep per afvaller.

export const AFVALLER_METIS_VERSIE = 'metis-afvallers-2026-12-09.1';
// Vlag mogelijk-gemist: deze kans of hoger. In een live-proef van 9 dec 2026 gaven gekozen clausules meestal 0,64 tot
// 0,81; van de 42 afvallers door R-TENDER en R-OMVANG scoorden er 6 op 0,6 of hoger.
export const DREMPEL_GEMIST = 0.6;
// Alleen bij deze selectieregels zegt "past bij de opdracht" iets. R-NIVEAU ontbreekt bewust: dat zijn varianten van
// een ander niveau.
export const REGELS_MET_METIS = ['R-TENDER', 'R-OMVANG', 'R-SCOPE', 'R-DATASOORT', 'R-VOORWAARDE'];
export const REDEN_NIVEAU = 'Afgevallen op niveau (R-NIVEAU): relevantie zegt hier niets.';

// Dezelfde vraagtekst en criteria als bij de gekozen clausules.
const AFVALLER_VRAAG = CLAUSULE_VRAGEN.find((q) => q.id === 'relevant');

/** Waarom Metis deze afvaller niet krijgt, of null als hij wel aan de beurt komt. */
function redenOverslaan(a, perId) {
  if (a.regel === 'R-NIVEAU') return REDEN_NIVEAU;
  if (!REGELS_MET_METIS.includes(a.regel)) return `Geen Metis-vraag bij deze afvalreden (regel ${a.regel ?? 'onbekend'}).`;
  if (!perId.has(a.id)) return 'Niet in de clausulebibliotheek: er is geen tekst om aan Metis voor te leggen.';
  return null;
}

/** De state en vraag voor de Metis-aanroep over één afgevallen clausule (`c` komt uit de bibliotheek). */
export function afvallerVerzoek(meetbaar, c) {
  const casus = meetbaar.casus ?? {};
  const state = {
    opdracht: { naam: casus.naam ?? null, tendersoort: casus.tendersoort ?? null, sealNiveau: casus.niveau ?? null },
    clausule: { titel: c.titel ?? c.id, tekst: clausuleTekst(meetbaar, c) },
  };
  const vragen = [{ id: AFVALLER_VRAAG.id, type: 'noul', vraag: AFVALLER_VRAAG.vraag, criteria: { ...AFVALLER_VRAAG.criteria } }];
  return { state, vragen };
}

/** De vlag volgens de vaste drempel, uit de (afgeronde) kans van één afvaller. */
export function bepaalAfvallerVlaggen(a, relevant) {
  if (!(duizendsten(relevant) >= duizendsten(DREMPEL_GEMIST))) return [];
  const reden = String(a.reden ?? 'geen reden opgegeven').replace(/[\s.]+$/, '');
  return [{ code: 'mogelijk-gemist', kans: relevant, uitleg: `De regel ${a.regel} liet deze clausule weg: ${reden}. Metis acht haar wel passend bij deze opdracht (${toon(relevant, DREMPEL_GEMIST)}). De regel beslist; bespreek het als de reden niet klopt.` }];
}

/**
 * Vraagt Metis voor afgevallen clausules of ze toch bij de opdracht horen. Puur: geeft een kopie terug.
 * Toegevoegd: `metis` en `signalen` op `selectie.afvallers[]`, `metisAfvallers` op het Meetbaar en per afvaller met
 * een kans een logstap. Verder verandert er niets: de selectie blijft gelijk. Een afvaller met een uitkomst (ook een
 * mislukte) wordt niet opnieuw gevraagd, behalve met `opnieuw`; zo kan de aanroeper in stukken van `max` werken.
 * Overgeslagen afvallers kosten geen aanroep en tellen niet in `max` of `voortgang`.
 * @param {object} meetbaar
 * @param {{ provider: object, bibliotheek: { clausules: object[] }, nu?: () => Date, max?: number, spoor?: boolean, opnieuw?: boolean }} deps
 * @returns {Promise<{ meetbaar: object, spoor: object[]|null, voortgang: { gedaan: number, totaal: number, klaar: boolean } }>}
 */
export async function voegAfvallerMetisToe(meetbaar, { provider, bibliotheek, nu = () => new Date(), max = Infinity, spoor = false, opnieuw = false }) {
  if (!Array.isArray(bibliotheek?.clausules)) throw new Error('De clausulebibliotheek (data/clausules.json) ontbreekt.');
  const perId = new Map(bibliotheek.clausules.map((c) => [c.id, c]));
  const kopie = structuredClone(meetbaar);
  const afvallers = kopie.selectie?.afvallers ?? [];
  const teVragen = afvallers.filter((a) => !redenOverslaan(a, perId));
  const sporen = spoor ? [] : null;
  const kan = kanBeslissen(provider);
  const voortgang = () => {
    const gedaan = teVragen.filter((a) => a.signalen).length;
    return { gedaan, totaal: teVragen.length, klaar: gedaan === teVragen.length };
  };
  // zonder Metis wordt er ook niets gewist
  if (opnieuw && kan) {
    for (const a of afvallers) {
      delete a.metis;
      delete a.signalen;
    }
    delete kopie.metisAfvallers;
    if (Array.isArray(kopie.log)) kopie.log = kopie.log.filter((s) => !(s.wie === 'metis' && s.actie === 'afvaller'));
  }
  const oud = kopie.metisAfvallers;
  // zonder Metis blijft elke afvaller onverwerkt, zodat een latere ronde met provider haar alsnog doet
  const taken = kan ? teVragen.filter((a) => !a.signalen).slice(0, Math.max(0, max)) : [];
  if (kan && !taken.length && oud?.beschikbaar) return { meetbaar: kopie, spoor: sporen, voortgang: voortgang() };
  if (kan) {
    for (const a of afvallers) {
      const reden = redenOverslaan(a, perId);
      if (reden) a.signalen = { bron: 'niet-gedraaid', model: null, vlaggen: [], reden };
    }
  }

  const ronde = {
    versie: AFVALLER_METIS_VERSIE,
    model: oud?.model ?? provider?.signaalModel ?? null,
    beschikbaar: kan,
    ...(kan ? {} : { reden: redenGeenMetis(provider) }),
    vraag: AFVALLER_VRAAG.vraag,
    criteria: { ...AFVALLER_VRAAG.criteria },
    drempel: DREMPEL_GEMIST,
    regelsMetMetis: [...REGELS_MET_METIS],
    aanroepen: oud?.aanroepen ?? 0,
    invoerTokens: oud?.invoerTokens ?? 0,
    energieWh: oud?.energieWh ?? 0,
    co2Gram: oud?.co2Gram ?? 0,
    fouten: oud?.fouten ?? 0,
    gesignaleerd: 0,
    gevlagd: 0,
    overgeslagen: afvallers.length - teVragen.length,
    voortgang: null,
    perAanroep: [...(oud?.perAanroep ?? [])],
  };
  const stappen = [];

  await pool(taken, PARALLEL, async (a) => {
    const { state, vragen } = afvallerVerzoek(kopie, perId.get(a.id));
    const start = ms(nu);
    let r;
    let kans;
    try {
      r = await provider.beslis({ state, vragen });
      kans = (r.antwoorden ?? []).find((x) => x?.id === 'relevant')?.kans;
      if (!(typeof kans === 'number' && kans >= 0 && kans <= 1)) throw new Error('geen kans op relevant');
    } catch (e) {
      ronde.aanroepen++;
      ronde.fouten++;
      ronde.perAanroep.push({ afvallerId: a.id, ms: ms(nu) - start, fout: e.message });
      if (sporen) sporen.push({ afvallerId: a.id, state, vragen, antwoorden: null, fout: e.message });
      a.signalen = { bron: 'niet-gedraaid', model: provider.signaalModel ?? null, vlaggen: [], reden: `Metis-aanroep mislukt: ${e.message}` };
      return;
    }
    const imp = r.impact ?? null;
    const model = r.model ?? provider.signaalModel ?? null;
    ronde.model = model;
    ronde.aanroepen++;
    ronde.invoerTokens += getal(imp?.invoerTokens);
    ronde.energieWh += getal(imp?.energieWh);
    ronde.co2Gram += getal(imp?.co2Gram);
    ronde.perAanroep.push({ afvallerId: a.id, ms: ms(nu) - start, tokens: imp?.invoerTokens ?? null, energieWh: imp?.energieWh ?? null, co2Gram: imp?.co2Gram ?? null });
    if (sporen) sporen.push({ afvallerId: a.id, state, vragen, antwoorden: (r.antwoorden ?? []).map((x) => ({ id: x.id, kans: x.kans })) });
    a.metis = { relevant: rond(kans) };
    const vlaggen = bepaalAfvallerVlaggen(a, a.metis.relevant);
    a.signalen = { bron: provider.naam === 'mock' ? 'mock' : 'metis', model, vlaggen };
    stappen.push({ tijd: tijdstip(nu), wie: 'metis', actie: 'afvaller', onderwerp: a.id, uitkomst: `relevant ${toon(a.metis.relevant, DREMPEL_GEMIST)}.${vlaggen.length ? ` Vlag: ${vlaggen.map((x) => x.code).join(', ')}.` : ''} De selectie blijft gelijk.`, model });
  });

  // volgorde van de afvallers aanhouden, niet die van binnenkomst
  const plaats = new Map(afvallers.map((a, i) => [a.id, i]));
  stappen.sort((a, b) => plaats.get(a.onderwerp) - plaats.get(b.onderwerp));
  ronde.perAanroep.sort((a, b) => plaats.get(a.afvallerId) - plaats.get(b.afvallerId));
  if (sporen) sporen.sort((a, b) => plaats.get(a.afvallerId) - plaats.get(b.afvallerId));
  ronde.invoerTokens = Math.round(ronde.invoerTokens);
  ronde.gesignaleerd = afvallers.filter((a) => a.metis).length;
  ronde.gevlagd = afvallers.filter((a) => a.signalen?.vlaggen?.length).length;
  ronde.voortgang = voortgang();
  kopie.metisAfvallers = ronde;

  if (stappen.length) {
    const log = kopie.log ?? (kopie.log = []);
    let nr = log.reduce((m, x) => Math.max(m, Number(x.nr) || 0), 0);
    for (const s of stappen) log.push({ nr: ++nr, ...s });
  }
  return { meetbaar: kopie, spoor: sporen, voortgang: voortgang() };
}

// ---------------------------------------------------------------------------------------------
// Samenvoegen na gelijktijdig werk. In de Worker loopt een tweede verzoek soms in een andere instantie, buiten de
// wachtrij per id van de API. Een oordeel van de ambtenaar tijdens een stap van de ronde per clausule of per afvaller
// zou dan verdwijnen, omdat die stap het resultaat bewaart dat ze vóór de Metis-aanroepen las.

const isRondeStap = (s) => s?.wie === 'metis' && (s.actie === 'clausule' || s.actie === 'afvaller');
const stapSleutel = (s) => `${s.nr}|${s.actie}|${s.onderwerp}|${s.tijd}`;

/**
 * Zet de uitkomsten van de rondes per clausule en per afvaller uit `metMetis` op `vers`.
 * `basis` is de versie waarop die rondes draaiden, `vers` de bewaarde versie die intussen veranderde (bijvoorbeeld
 * door een oordeel of een profielwijziging). Uit `metMetis` komen alleen `clausules[].metis/signalen`,
 * `selectie.afvallers[].metis/signalen`, `metisClausules`, `metisAfvallers`, `metisVoortgang` en de logstappen van
 * deze twee rondes; al het andere komt uit `vers`. Stappen die in `basis` nog niet stonden, krijgen een nieuw nummer
 * na de laatste stap van `vers`.
 */
export function voegMetisRondesSamen(vers, metMetis, basis) {
  const uit = structuredClone(vers);
  const neem = (doel, bron) => {
    for (const veld of ['metis', 'signalen']) {
      if (bron && bron[veld] !== undefined) doel[veld] = structuredClone(bron[veld]);
      else delete doel[veld];
    }
  };
  const clausules = new Map((metMetis.clausules ?? []).map((c) => [c.id, c]));
  for (const c of uit.clausules ?? []) neem(c, clausules.get(c.id));
  const afvallers = new Map((metMetis.selectie?.afvallers ?? []).map((a) => [a.id, a]));
  for (const a of uit.selectie?.afvallers ?? []) neem(a, afvallers.get(a.id));
  for (const veld of ['metisClausules', 'metisAfvallers', 'metisVoortgang']) {
    if (metMetis[veld] !== undefined) uit[veld] = structuredClone(metMetis[veld]);
    else delete uit[veld];
  }

  const bekend = new Set((basis.log ?? []).filter(isRondeStap).map(stapSleutel));
  const rondeStappen = (metMetis.log ?? []).filter(isRondeStap);
  const behouden = rondeStappen.filter((s) => bekend.has(stapSleutel(s)));
  const overig = (uit.log ?? []).filter((s) => !isRondeStap(s));
  let nr = [...overig, ...behouden].reduce((m, s) => Math.max(m, Number(s.nr) || 0), 0);
  const nieuw = rondeStappen.filter((s) => !bekend.has(stapSleutel(s))).map((s) => ({ ...structuredClone(s), nr: ++nr }));
  uit.log = [...overig, ...structuredClone(behouden), ...nieuw].sort((a, b) => (Number(a.nr) || 0) - (Number(b.nr) || 0));
  return uit;
}
