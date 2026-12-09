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
// Portable core: geen node:-imports.

export const METIS_VERSIE = 'metis-meetbaar-2026-12-09.1';
export const METIS_DREMPEL = 0.5;
export const MARGE_ALTERNATIEF = 0.25;
export const DREMPEL_SPREIDING = 0.3;
export const MAX_ZINNEN = 3;
const CONTEXT_TEKENS = 300;
const PARALLEL = 4;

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

const rond = (x) => Math.round(x * 1000) / 1000;
const getal = (x) => (typeof x === 'number' && Number.isFinite(x) ? x : 0);
const fmt = (x) => (typeof x === 'number' ? x.toFixed(2).replace('.', ',') : 'n.v.t.');
const tijdstip = (nu) => {
  const t = nu();
  return t instanceof Date ? t.toISOString() : new Date(t).toISOString();
};
const ms = (nu) => new Date(tijdstip(nu)).getTime();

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

async function pool(taken, max, f) {
  let i = 0;
  const werker = async () => {
    while (i < taken.length) await f(taken[i++]);
  };
  await Promise.all(Array.from({ length: Math.min(max, taken.length) }, werker));
}

/** Vlaggen volgens de vaste drempels, uit de kansen van de kandidaten (index 0 is de bovenste waarde). */
export function bepaalVlaggen(kandidaten) {
  const top = kandidaten[0]?.metis;
  if (!top) return [];
  const vlaggen = [];
  if (top.kans < METIS_DREMPEL) {
    vlaggen.push({ code: 'past-twijfel', kans: top.kans, uitleg: `Metis acht het onwaarschijnlijk dat "${kandidaten[0].waarde}" bij deze open plek past (kans ${fmt(top.kans)}).` });
  }
  kandidaten.slice(1).forEach((k, i) => {
    if (k.metis && k.metis.kans - top.kans >= MARGE_ALTERNATIEF) {
      vlaggen.push({ code: 'alternatief-past-beter', alternatief: i, kans: k.metis.kans, uitleg: `Metis acht alternatief "${k.waarde}" uit ${k.bron?.titel ?? 'een andere bron'} beter passend (${fmt(k.metis.kans)} tegen ${fmt(top.kans)}).` });
    }
  });
  if (typeof top.spreiding === 'number' && top.spreiding >= DREMPEL_SPREIDING) {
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
  // mislukte aanroep nooit een oude kans laat staan naast "niet-gedraaid".
  for (const v of voorstellen) {
    delete v.metis;
    delete v.signalen;
    for (const a of v.alternatieven ?? []) delete a.metis;
  }
  delete kopie.metis;
  delete kopie.beoordelingsvolgorde;
  if (Array.isArray(kopie.log)) kopie.log = kopie.log.filter((s) => s.wie !== 'metis' && s.actie !== 'volgorde-beoordelen');
  const sporen = spoor ? [] : null;
  const kan = !!provider && provider.beschikbaar !== false && typeof provider.beslis === 'function';
  const metis = {
    versie: METIS_VERSIE,
    model: provider?.signaalModel ?? null,
    beschikbaar: kan,
    ...(kan ? {} : { reden: provider?.reden ?? (provider ? 'Deze provider kan geen Metis-vragen stellen.' : 'Er is geen AI-provider.') }),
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
      const ks = kansen[i].map(rond);
      const kans = rond(ks.reduce((a, b) => a + b, 0) / ks.length);
      k.metis = { kans, kansen: ks, spreiding: ks.length > 1 ? rond(Math.abs(ks[0] - ks[1])) : null };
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
