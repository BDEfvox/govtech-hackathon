// De orchestrator: invoer -> regelstromen -> WET -> controles -> log -> boom, daarna de AI-stappen in stukken.
// Pure functies: analyse erin, nieuwe analyse eruit (structuredClone). Geen taalmodel kiest of laat iets vallen:
// het AI-deel zoekt bronnen, stelt extra eisen voor (alleen met een letterlijk citaat) en geeft signalen.
import { valideer } from './invoer.js';
import { sjabloonStroom } from './regels-sjabloon.js';
import { passagesVoorHeranalyse } from './bronverwijzing.js';
import { vngStroom } from './regels-vng.js';
import { wetRegels, controleer } from './wet.js';
import { bouwBoom } from './boom.js';
import * as bronnenModule from './bronnen.js';
import * as aiModule from './ai/index.js';

export const AI_VERIFICATIE_BATCH = 8;
export const AI_VERIFICATIE_AANROEPEN = 5;
export const AI_SIGNALEN_PER_STAP = 30;

export class InvoerFout extends Error {
  constructor(fouten) {
    super(`Ongeldige invoer: ${fouten.map((f) => f.bericht).join(' ')}`);
    this.name = 'InvoerFout';
    this.domein = true;
    this.code = 'ongeldige_invoer';
    this.status = 400;
    this.fouten = fouten;
  }
}

export class AiNietBeschikbaar extends Error {
  constructor(reden) {
    super(`AI is niet beschikbaar: ${reden}`);
    this.name = 'AiNietBeschikbaar';
    this.code = 'ai_niet_beschikbaar';
    this.status = 503;
    this.domein = true;
  }
}

function tijd(deps) {
  const w = typeof deps.nu === 'function' ? deps.nu() : (deps.nu ?? new Date());
  return (w instanceof Date ? w : new Date(w)).toISOString();
}

/** Voegt een stap toe aan het logboek (nr en tijd komen van hier) en telt de impact van AI-aanroepen op. */
function maakLogger(analyse, deps) {
  return (stap) => {
    const volledig = { nr: analyse.log.length + 1, tijd: tijd(deps), ...stap };
    analyse.log.push(volledig);
    const imp = stap.impact;
    if (imp && typeof imp === 'object') {
      const t = analyse.ai.impact;
      // een verificatie-aanroep beoordeelt meerdere eisen; elke stap draagt dan zijn aandeel (1/n) van die ene aanroep
      t.aanroepen = Math.round((t.aanroepen + (typeof imp.aandeel === 'number' ? imp.aandeel : 1)) * 1000) / 1000;
      t.energieWh = afronden(t.energieWh + (Number(imp.energieWh) || 0));
      t.co2Gram = afronden(t.co2Gram + (Number(imp.co2Gram) || 0));
      if (imp.invoerTokens != null) t.invoerTokens = afronden((t.invoerTokens || 0) + Number(imp.invoerTokens));
      if (imp.uitvoerTokens != null) t.uitvoerTokens = afronden((t.uitvoerTokens || 0) + Number(imp.uitvoerTokens));
    }
  };
}
const afronden = (n) => Math.round(n * 1e6) / 1e6;

function providerStatus(provider) {
  if (!provider) return { beschikbaar: false, reden: 'Geen AI-provider geconfigureerd; AI-stappen niet gedraaid.' };
  if (provider.beschikbaar === false) return { beschikbaar: false, reden: provider.reden || 'De AI-provider meldt dat hij niet beschikbaar is.' };
  return { beschikbaar: true, reden: null };
}

/** Telt het overzicht in `samenvatting`. Beoordelingen tellen ook mee, zodat het overzicht na elke wijziging klopt. */
export function maakSamenvatting(analyse) {
  const s = analyse.suggesties;
  const regel = s.filter((x) => x.stroom !== 'ai');
  const ai = s.filter((x) => x.stroom === 'ai');
  const tel = (lijst, v) => lijst.filter((x) => x.bron && x.bron.verificatie === v).length;
  const b = { open: 0, correct: 0, incorrect: 0, aangepast: 0 };
  for (const x of s) {
    const st = x.beoordeling?.status ?? 'open';
    if (st === 'correct') b.correct++;
    else if (st === 'incorrect') b.incorrect++;
    else if (st === 'aangepast') b.aangepast++;
    else b.open++;
  }
  return {
    kandidaten: regel.length + analyse.weggelaten.length,
    voorgesteld: regel.length,
    weggelaten: analyse.weggelaten.length,
    letterlijkInBron: tel(s, 'letterlijk-in-bron'),
    onderbouwdMetCitaat: tel(s, 'onderbouwd-met-citaat'),
    geenBron: tel(s, 'geen-bron-gevonden'),
    nietGecontroleerd: tel(s, 'niet-gecontroleerd'),
    aiVoorstellen: ai.length,
    aiVerworpen: (analyse.aiVerworpen || []).length,
    ...b,
  };
}

const heeftSignalen = (s) => s?.bron === 'metis' || s?.bron === 'mock';
const signaalVoor = (kaart, id) => kaart instanceof Map ? kaart.get(id) : kaart?.[id];
const geenSignalen = (reden) => ({ bron: 'niet-gedraaid', relevantie: null, bronSteunt: null, vlaggen: [], reden });
const GEEN_SIGNAALUITSLAG = 'Metis gaf geen uitslag voor deze eis.';
const foutmelding = (e) => e?.message || String(e);
const aiFouten = () => ({ verificatie: 0, extra: 0, signalen: 0 });

function berekenVolgorde(analyse) {
  const s = analyse.suggesties;
  const gesignaleerd = s.some((x) => heeftSignalen(x.signalen));
  const index = new Map(s.map((x, i) => [x.id, i]));
  let rij;
  if (gesignaleerd) {
    const onzeker = (x) => {
      const g = x.signalen;
      if (!heeftSignalen(g)) return 1;
      const w = [g.relevantie, g.bronSteunt].filter((v) => typeof v === 'number');
      return w.length ? Math.min(...w) : 1;
    };
    const geVlagd = (x) => (heeftSignalen(x.signalen) && x.signalen.vlaggen?.length ? 0 : 1);
    rij = [...s].sort((a, b) => geVlagd(a) - geVlagd(b) || onzeker(a) - onzeker(b) || index.get(a.id) - index.get(b.id));
  } else {
    rij = s;
  }
  rij.forEach((x, i) => { x.volgorde = i + 1; });
}

function ververs(analyse, deps) {
  berekenVolgorde(analyse);
  analyse.samenvatting = maakSamenvatting(analyse);
  analyse.boom = bouwBoom(analyse);
  analyse.bijgewerkt = tijd(deps);
}

function kandidaatVoor(s, deps) {
  return {
    id: s.id,
    titel: s.titel,
    tekst: s.tekst,
    bronHint: s.bron?.bronHint ?? null,
    passageIds: deps.kandidaatPassages?.[s.id] ?? [],
  };
}

function alsObject(bron) {
  return bron && typeof bron === 'object' ? bron : {};
}

/** Past één resultaat van verifieer() toe op een suggestie. */
function pasVerificatieToe(s, r) {
  const oud = alsObject(s.bron);
  if (r.fout) {
    s.bron = { ...oud, verificatie: 'niet-gecontroleerd', reden: `AI-controle mislukt: ${r.fout}` };
    return;
  }
  if (r.bron) {
    s.bron = { ...r.bron, steunt: r.steunt ?? null, bronHint: oud.bronHint ?? null };
  } else {
    s.bron = {
      ...oud, bronId: null, titel: null, versie: null, url: null, opgehaald: null, plaats: null, passageId: null, citaat: null,
      verificatie: 'geen-bron-gevonden', gevondenDoor: null, steunt: r.steunt ?? null,
      reden: r.verworpen || 'Geen passage in de opgeslagen bronnen gevonden die deze eis ondersteunt.',
    };
  }
  if (r.uitleg) s.uitleg = r.uitleg;
}

/**
 * @param {object} invoer
 * @param {{ site, catalogusVng, corpus?, kandidaatPassages?, provider?, nu?, id?, bronnen? }} deps
 * @returns {object} Analyse met status 'regels-klaar'
 */
export function maakAnalyse(invoer, deps) {
  const bekend = { tendersoorten: deps.site.tendersoorten.map((t) => t.id), gegevenssoorten: deps.site.regels.gegevenssoorten.map((g) => g.id) };
  const v = valideer(invoer, bekend);
  if (!v.ok) throw new InvoerFout(v.fouten);
  const inv = v.invoer;
  const bronnen = deps.bronnen ?? bronnenModule;
  const corpus = deps.corpus ?? null;
  const nu = tijd(deps);
  const prov = providerStatus(deps.provider);

  const analyse = {
    id: deps.id ? deps.id() : `an_${Math.random().toString(16).slice(2, 8)}`,
    aangemaakt: nu,
    bijgewerkt: nu,
    invoer: inv,
    status: 'regels-klaar',
    voortgang: { stap: 'verificatie', gedaan: 0, totaal: 0 },
    ai: {
      beschikbaar: prov.beschikbaar,
      reden: prov.reden,
      chatModel: deps.provider?.chatModel ?? null,
      signaalModel: deps.provider?.signaalModel ?? null,
      impact: { energieWh: 0, co2Gram: 0, aanroepen: 0 },
      fouten: aiFouten(),
      verwerkt: { verificatie: [], signalen: [] },
    },
    wet: [],
    suggesties: [],
    weggelaten: [],
    aiVerworpen: [],
    boom: null,
    log: [],
    samenvatting: null,
  };
  const log = maakLogger(analyse, deps);

  // Invoer van de inkoper: SEAL en FUNC worden vastgelegd, nooit door het systeem gekozen.
  const niveau = deps.site.regels.niveaus.find((n) => n.id === inv.seal);
  log({ wie: 'Inkoper', actie: 'invoer', kandidaatId: null, uitkomst: `SEAL-niveau ${niveau?.label || inv.seal}${niveau?.naam ? ` (${niveau.naam})` : ''} gekozen door de inkoper${inv.sealHerkomst ? `. Herkomst: ${inv.sealHerkomst}` : ''}.` });
  const f = inv.func;
  const tender = deps.site.tendersoorten.find((t) => t.id === f.tendersoort);
  log({
    wie: 'Inkoper', actie: 'invoer', kandidaatId: null,
    uitkomst: [
      `Leveringsmodel ${f.leveringsmodel}`, `onderdeel ${f.onderdeel}`, `bestuurslaag ${f.bestuurslaag}`,
      f.persoonsgegevens ? 'met persoonsgegevens' : 'zonder persoonsgegevens',
      tender ? `tendersoort "${tender.label}"` : 'geen tendersoort opgegeven',
      f.bbn ? `BBN ${f.bbn.replace('BBN', '')}` : 'BBN onbekend',
      typeof f.waarde === 'number' ? `waarde € ${f.waarde.toLocaleString('nl-NL')}` : 'waarde onbekend',
    ].join(', ') + '.',
  });

  // Regelstromen
  const sjab = sjabloonStroom(inv, deps.site, { corpus, bronnen, letterlijk: deps.sjabloonLetterlijk || null });
  const vng = vngStroom(inv, deps.catalogusVng);
  for (const stap of [...vng.stappen, ...sjab.stappen]) log(stap);
  analyse.suggesties = [...vng.kandidaten, ...sjab.kandidaten];
  analyse.weggelaten = [...vng.weggelaten, ...sjab.weggelaten];

  // WET
  analyse.wet = wetRegels(inv, { corpus, bronnen });
  log({ wie: 'Regel', actie: 'wet', kandidaatId: null, uitkomst: `${analyse.wet.length} wettelijke regels toegepast (${[...new Set(analyse.wet.map((w) => w.groep))].join(', ')}).` });

  // Deterministische controles op elke suggestie
  for (const s of analyse.suggesties) {
    s.controles = controleer(s, inv);
    if (s.controles.length) log({ wie: 'Regel', actie: 'controle', kandidaatId: s.id, uitkomst: `Controle: ${s.controles.map((c) => c.code).join(', ')}.` });
  }

  const nodig = analyse.suggesties.filter((s) => s.bron?.verificatie === 'niet-gecontroleerd').length;
  analyse.voortgang = { stap: nodig ? 'verificatie' : 'extra', gedaan: 0, totaal: nodig };
  ververs(analyse, deps);
  return analyse;
}

async function zonderAi(analyse, deps, reden) {
  analyse.ai.beschikbaar = false;
  analyse.ai.reden = reden;
  const log = maakLogger(analyse, deps);
  log({ wie: 'Chat-LLM', actie: 'verificatie', kandidaatId: null, uitkomst: `niet gedraaid: ${reden}` });
  log({ wie: 'Chat-LLM', actie: 'extra', kandidaatId: null, uitkomst: `niet gedraaid: ${reden}` });
  log({ wie: 'Metis', actie: 'signalen', kandidaatId: null, uitkomst: `niet gedraaid: ${reden}` });
  analyse.status = 'klaar-zonder-ai';
  analyse.voortgang = { stap: 'klaar', gedaan: analyse.voortgang.gedaan, totaal: analyse.voortgang.totaal };
}

/**
 * Voert het volgende stuk AI-werk uit. Roep herhaald aan tot status 'klaar' of 'klaar-zonder-ai'.
 * @param {object} analyse
 * @param {object} deps zie maakAnalyse; deps.ai mag de functies uit src/ai vervangen (voor tests)
 * @param {{ alles?: boolean }} [opties]
 */
export async function voerAiStapUit(analyse, deps, { alles = false } = {}) {
  const a = structuredClone(analyse);
  if (a.status === 'klaar' || a.status === 'klaar-zonder-ai') return a;
  const bronnen = deps.bronnen ?? bronnenModule;
  const corpus = deps.corpus ?? null;
  const ai = deps.ai ?? aiModule;
  const provider = deps.provider;
  const prov = providerStatus(provider);
  a.ai.verwerkt = a.ai.verwerkt || { verificatie: [], signalen: [] };
  a.ai.fouten ??= aiFouten();

  if (!prov.beschikbaar) {
    await zonderAi(a, deps, prov.reden);
    ververs(a, deps);
    return a;
  }
  a.ai.beschikbaar = true;
  a.ai.reden = null;
  a.ai.chatModel = provider.chatModel ?? a.ai.chatModel;
  a.ai.signaalModel = provider.signaalModel ?? a.ai.signaalModel;
  const log = maakLogger(a, deps);
  a.status = 'ai-bezig';

  do {
    const fase = a.voortgang.stap;
    if (fase === 'verificatie') {
      const gedaan = new Set(a.ai.verwerkt.verificatie);
      const open = a.suggesties.filter((s) => s.bron?.verificatie === 'niet-gecontroleerd' && !gedaan.has(s.id));
      const totaal = a.suggesties.filter((s) => s.bron?.verificatie === 'niet-gecontroleerd' || gedaan.has(s.id)).length;
      const stuk = alles ? open : open.slice(0, AI_VERIFICATIE_BATCH * AI_VERIFICATIE_AANROEPEN);
      const batches = [];
      for (let i = 0; i < stuk.length; i += AI_VERIFICATIE_BATCH) batches.push(stuk.slice(i, i + AI_VERIFICATIE_BATCH));
      // De aanroepen van één stuk lopen tegelijk (elk ~30 s bij GreenPT); na afloop passen we ze in vaste volgorde toe.
      const uitslagen = await Promise.all(batches.map(async (batch) => {
        try {
          return await ai.verifieer(batch.map((s) => kandidaatVoor(s, deps)), { provider, corpus, bronnen, log });
        } catch (e) {
          const fout = foutmelding(e);
          log({ wie: 'Chat-LLM', actie: 'verificatie', kandidaatId: null, uitkomst: `niet gedraaid: ${fout}`, model: provider.chatModel ?? null, impact: null });
          return batch.map((s) => ({ kandidaatId: s.id, fout }));
        }
      }));
      batches.forEach((batch, b) => {
        const resultaten = uitslagen[b] ?? [];
        let mislukt = false;
        batch.forEach((s, j) => {
          const r = resultaten.find((x) => x?.kandidaatId === s.id) ?? resultaten[j];
          const resultaat = r?.kandidaatId === s.id ? r : { fout: 'de AI gaf geen uitslag voor deze eis' };
          if (resultaat.fout) mislukt = true;
          pasVerificatieToe(s, resultaat);
          s.controles = controleer(s, a.invoer);
          a.ai.verwerkt.verificatie.push(s.id);
        });
        if (mislukt) a.ai.fouten.verificatie++;
      });
      const rest = a.suggesties.filter((s) => s.bron?.verificatie === 'niet-gecontroleerd' && !a.ai.verwerkt.verificatie.includes(s.id)).length;
      a.voortgang = { stap: 'verificatie', gedaan: totaal - rest, totaal };
      if (rest === 0) a.voortgang = { stap: 'extra', gedaan: 0, totaal: 1 };
    } else if (fase === 'extra') {
      const bestaand = a.suggesties.map((s) => ({ id: s.id, titel: s.titel, tekst: s.tekst, bron: s.bron }));
      const logStart = a.log.length;
      try {
        const r = await ai.zoekExtra(a.invoer, bestaand, { provider, corpus, bronnen, log, max: 8 });
        for (const v of r.voorstellen || []) {
          if (a.suggesties.some((s) => s.id === v.id)) continue;
          v.controles = controleer(v, a.invoer);
          a.suggesties.push(v);
          if (v.controles.length) log({ wie: 'Regel', actie: 'controle', kandidaatId: v.id, uitkomst: `Controle: ${v.controles.map((c) => c.code).join(', ')}.` });
        }
        a.aiVerworpen = [...(a.aiVerworpen || []), ...(r.verworpen || [])];
      } catch (e) {
        a.ai.fouten.extra = 1;
        if (!a.log.slice(logStart).some((s) => s.actie === 'extra-voorstellen' && /^niet[ -]gedraaid\b/i.test(s.uitkomst))) {
          log({ wie: 'Chat-LLM', actie: 'extra', kandidaatId: null, uitkomst: `niet gedraaid: ${foutmelding(e)}`, model: provider.chatModel ?? null, impact: null });
        }
      }
      a.voortgang = { stap: 'signalen', gedaan: 0, totaal: a.suggesties.length };
    } else if (fase === 'signalen') {
      const gedaan = new Set(a.ai.verwerkt.signalen);
      const open = a.suggesties.filter((s) => !gedaan.has(s.id));
      const stuk = alles ? open : open.slice(0, AI_SIGNALEN_PER_STAP);
      let kaart;
      let reden;
      try {
        kaart = await ai.signaleer(stuk, a.invoer, { provider, log, max: stuk.length });
      } catch (e) {
        reden = `Metis-aanroep mislukt: ${foutmelding(e)}`;
        log({ wie: 'Metis', actie: 'signalen', kandidaatId: null, uitkomst: `niet gedraaid: ${reden}`, model: provider.signaalModel ?? null, impact: null });
      }
      for (const s of stuk) {
        const sig = signaalVoor(kaart, s.id);
        if (!sig && !reden) {
          log({ wie: 'Metis', actie: 'signalen', kandidaatId: s.id, uitkomst: `niet gedraaid: ${GEEN_SIGNAALUITSLAG}`, model: provider.signaalModel ?? null, impact: null });
        }
        s.signalen = sig ?? geenSignalen(reden ?? GEEN_SIGNAALUITSLAG);
        if (s.signalen.bron === 'niet-gedraaid') a.ai.fouten.signalen++;
        a.ai.verwerkt.signalen.push(s.id);
      }
      const rest = a.suggesties.filter((s) => !a.ai.verwerkt.signalen.includes(s.id)).length;
      a.voortgang = { stap: 'signalen', gedaan: a.suggesties.length - rest, totaal: a.suggesties.length };
      if (rest === 0) a.voortgang = { stap: 'klaar', gedaan: a.suggesties.length, totaal: a.suggesties.length };
    }
    // Zonder 'alles' stoppen we na dit ene stuk; met 'alles' gaan we door tot klaar.
  } while (alles && a.voortgang.stap !== 'klaar');

  if (a.voortgang.stap === 'klaar') a.status = 'klaar';
  ververs(a, deps);
  return a;
}

/**
 * Draait de verificatie opnieuw voor één suggestie, met de reden van de ambtenaar als feedback.
 * Alle andere oordelen blijven staan. Zonder beschikbare AI: AiNietBeschikbaar (er is dan niets opnieuw geanalyseerd).
 */
export async function heranalyseer(analyse, suggestieId, toelichting, deps) {
  const prov = providerStatus(deps.provider);
  if (!prov.beschikbaar) throw new AiNietBeschikbaar(prov.reden);
  const a = structuredClone(analyse);
  const s = a.suggesties.find((x) => x.id === suggestieId);
  if (!s) throw Object.assign(new Error(`Onbekende suggestie: ${suggestieId}`), { code: 'onbekende_suggestie', status: 404, domein: true });
  const bronnen = deps.bronnen ?? bronnenModule;
  const ai = deps.ai ?? aiModule;
  const log = maakLogger(a, deps);

  const { geschiedenis: eerder, ...huidig } = s.beoordeling;
  const oud = {
    ...structuredClone(huidig),
    bron: structuredClone(s.bron),
    uitleg: s.uitleg ?? null,
    heranalyseVerzoek: toelichting ?? null,
    heranalyseOp: tijd(deps),
  };
  const geschiedenis = [...(eerder || []), oud];
  const vorigeFout = eerder?.findLast((x) => x.heranalyseOp)?.heranalyseFout;
  const afgewezen = s.bron?.passageId ?? vorigeFout?.afgewezenPassageId ?? null;

  log({ wie: 'Ambtenaar', actie: 'opnieuw', kandidaatId: s.id, uitkomst: `Vraagt een nieuwe analyse${toelichting ? `: ${toelichting}` : '.'}` });
  const logStart = a.log.length;
  let resultaat;
  try {
    // Fresh passages: the sources the reason names first, never the passage that was just rejected.
    const basis = { ...kandidaatVoor(s, deps), tekst: s.tekst };
    const keuze = deps.corpus
      ? passagesVoorHeranalyse(deps.corpus, { titel: s.titel, tekst: s.tekst, voorberekend: basis.passageIds || [], afgewezen }, toelichting)
      : { passageIds: (basis.passageIds || []).filter((id) => id !== afgewezen), genoemd: [] };
    log({
      wie: 'Regel', actie: 'passages-zoeken', kandidaatId: s.id,
      uitkomst: `${keuze.passageIds.length} passages voor de heranalyse${keuze.genoemd.length ? ` (genoemde bronnen: ${keuze.genoemd.join(', ')})` : ''}${afgewezen ? `; afgewezen passage ${afgewezen} niet opnieuw aangeboden` : ''}.`,
    });
    const r = await ai.verifieer([{ ...basis, passageIds: keuze.passageIds }], { provider: deps.provider, corpus: deps.corpus ?? null, bronnen, log, feedback: toelichting ?? null });
    resultaat = r?.find((x) => x?.kandidaatId === s.id);
  } catch (e) {
    resultaat = { fout: foutmelding(e) };
  }
  resultaat ??= { fout: 'de AI gaf geen uitslag voor deze eis' };
  s.uitleg = null;
  if (resultaat.fout) {
    const reden = `AI-controle mislukt: ${resultaat.fout}`;
    s.bron = {
      bronId: null, titel: null, versie: null, url: null, opgehaald: null, plaats: null, passageId: null, citaat: null,
      verificatie: 'niet-gecontroleerd', gevondenDoor: null, steunt: null, bronHint: s.bron?.bronHint ?? null, reden,
    };
    oud.heranalyseFout = { reden, afgewezenPassageId: afgewezen };
    s.beoordeling = { ...huidig, geschiedenis };
    s.signalen = geenSignalen('Metis niet gedraaid omdat de AI-controle is mislukt.');
    s.controles = controleer(s, a.invoer);
    if (!a.log.slice(logStart).some((stap) => stap.actie === 'verificatie' && /^niet[ -]gedraaid\b/i.test(stap.uitkomst))) {
      log({ wie: 'Chat-LLM', actie: 'verificatie', kandidaatId: s.id, uitkomst: `niet gedraaid: ${reden}`, model: deps.provider.chatModel ?? null, impact: null });
    }
    ververs(a, deps);
    return a;
  }
  pasVerificatieToe(s, resultaat);
  s.controles = controleer(s, a.invoer);

  // Metis opnieuw voor deze ene suggestie, want de bron kan veranderd zijn.
  if (heeftSignalen(s.signalen) || vorigeFout) {
    s.signalen = geenSignalen();
    try {
      const kaart = await ai.signaleer([s], a.invoer, { provider: deps.provider, log, max: 1 });
      const sig = signaalVoor(kaart, s.id);
      if (sig) s.signalen = sig;
      else {
        s.signalen = geenSignalen(GEEN_SIGNAALUITSLAG);
        log({ wie: 'Metis', actie: 'signalen', kandidaatId: s.id, uitkomst: `niet gedraaid: ${GEEN_SIGNAALUITSLAG}`, model: deps.provider.signaalModel ?? null, impact: null });
      }
    } catch (e) {
      const reden = `Metis-aanroep mislukt: ${foutmelding(e)}`;
      s.signalen = geenSignalen(reden);
      log({ wie: 'Metis', actie: 'signalen', kandidaatId: s.id, uitkomst: `niet gedraaid: ${reden}`, model: deps.provider.signaalModel ?? null, impact: null });
    }
  }

  s.beoordeling = { status: 'opnieuw-geanalyseerd', door: null, op: null, toelichting: null, geschiedenis };
  ververs(a, deps);
  return a;
}
