// Providers voor de AI-laag: GreenPT (echt) en een deterministische mock (alleen voor tests en `--mock`).
//
// GEBRUIKTE GREENPT-VORMEN (gelezen op 9 dec 2026; de docs zijn de bron, niet dit commentaar)
//
// 1. Chat — https://docs.greenpt.ai/chat-completion  (en https://docs.greenpt.ai/reasoning)
//    POST {basis}/v1/chat/completions   Authorization: Bearer <sleutel>   Content-Type: application/json
//    Body:  { model, messages:[{role:'system'|'user',content}], max_tokens, temperature,
//             response_format:{type:'json_object'}, reasoning_effort:'none' }
//      - response_format json_object | json_schema wordt in de reasoning-docs genoemd ("ask for it with
//        response_format (json_object or json_schema)"). Wij sturen json_object én vragen JSON in de prompt.
//      - reasoning_effort: 'none' | 'minimal' | 'low' | 'medium' | 'high' voor glm-5.3 / glm-5.3-flash;
//        deepseek-v4.1-flash-1017 (standaard) nam 'none' aan in de live opnames van 9 dec.
//        Andere modellen accepteren andere waarden (green-r weigert 'none'); zet `redenering: null` om te weglaten.
//    Response: { id, object, created, model, choices:[{index, message:{role, content, reasoning_content?},
//                finish_reason}], usage:{prompt_tokens, completion_tokens, total_tokens, ...},
//                impact:{ inferenceTime:{total,unit:'ms'}, energy:{total,unit:'Wms'},
//                         emissions:{total,unit:'ugCO2e'}, version } }
//    Fouten: 401 'Unauthorized', 402 {"error":"No remaining credits (EUR)"}, 429 (RateLimit-*, Retry-After),
//            503/504 met Retry-After (meestal 5 s) en {"error":"Service temporarily at capacity. Please retry."}.
//    Limiet: 600 verzoeken per 5 minuten per account, gedeeld over alle endpoints.
//
// 2. Metis — https://docs.greenpt.ai/systemone
//    POST {basis}/v1/systemone   (zelfde Bearer-sleutel)
//    Body:  { model:'metis', state:<string|object>, questions:{ <id>: { type:'noul'|'choice'|'score',
//             instructions:<vraag>, criteria? } } }          — 1..32 vragen, `questions` is een OBJECT (geen array).
//      noul:   criteria optioneel { true:'…', false:'…' }
//      choice: criteria verplicht { optieSleutel: beschrijving, … } (2..255)
//      score:  criteria verplicht [ beschrijving laagste, …, hoogste ] (2..10)
//    Response: { model:'metis', answers:{ <id>: …}, usage:{input_tokens, output_tokens:0}, impact:{…zelfde vorm…} }
//      noul:   { type:'noul', noul:<kans op ja>}                        — GEEN confidence-veld
//      choice: { type:'choice', choice, probabilities:{optie:p}, confidence }
//      score:  { type:'score', score, legend, probabilities:{'0':p,…}, confidence }
//    Vragen in één verzoek worden gezamenlijk beslist ("one question can inform the answer to another").
//
// Eenheden van `impact`: energy.total in Wms (wattmilliseconde): Wh = Wms / 3.600.000 (docs-voorbeeld:
// 16882 Wms = 0,0047 Wh, gelijk aan de 0,0047 Wh uit de lanceringsberichten). emissions.total in microgram CO2e.
// De exacte veldnamen van `impact` staan in de docs; eenheden die we niet kennen laten we op null staan
// (nooit raden) en de ruwe waarde blijft in `impact.raw`.

import { korteHash } from './json.js';
import { hoeveelheden, normaliseerWaarde, DUUR_EENHEDEN } from '../getallen.js';

export const STANDAARD_BASIS = 'https://api.greenpt.ai';

/** Fout van de AI-laag. `code` is machineleesbaar; het bericht is Nederlands en bevat nooit de API-sleutel. */
export class AiFout extends Error {
  constructor(code, bericht, extra = {}) {
    super(bericht);
    this.name = 'AiFout';
    this.code = code;
    if (extra.status !== undefined) this.status = extra.status;
  }
}

/** Normaliseert het `impact`-object van GreenPT naar { energieWh, co2Gram, inferentieMs, raw }. */
export function normaliseerImpact(impact) {
  if (!impact || typeof impact !== 'object') return null;
  const getal = (x) => (x && typeof x.total === 'number' && Number.isFinite(x.total) ? x : null);
  const e = getal(impact.energy);
  const c = getal(impact.emissions);
  const t = getal(impact.inferenceTime);
  const eenheid = (x) => String(x.unit || '').toLowerCase().replace(/\s+/g, '');
  let energieWh = null;
  if (e) {
    const u = eenheid(e);
    if (u === 'wms') energieWh = e.total / 3.6e6;
    else if (u === 'wh') energieWh = e.total;
    else if (u === 'mwh') energieWh = e.total / 1000;
    else if (u === 'kwh') energieWh = e.total * 1000;
    else if (u === 'ws' || u === 'j') energieWh = e.total / 3600;
  }
  let co2Gram = null;
  if (c) {
    const u = eenheid(c);
    if (u === 'ugco2e' || u === 'µgco2e' || u === 'μgco2e') co2Gram = c.total / 1e6;
    else if (u === 'mgco2e') co2Gram = c.total / 1e3;
    else if (u === 'gco2e') co2Gram = c.total;
    else if (u === 'kgco2e') co2Gram = c.total * 1e3;
  }
  let inferentieMs = null;
  if (t) {
    const u = eenheid(t);
    if (u === 'ms') inferentieMs = t.total;
    else if (u === 's') inferentieMs = t.total * 1000;
  }
  return { energieWh, co2Gram, inferentieMs, raw: impact };
}

/** Voegt de tokentelling van GreenPT (`usage`) toe aan de impact; zonder telling blijft de impact zoals hij was. */
function metTokens(impact, invoer, uitvoer) {
  const getal = (x) => (typeof x === 'number' && Number.isFinite(x) ? x : null);
  if (getal(invoer) === null && getal(uitvoer) === null) return impact;
  return { ...(impact || { energieWh: null, co2Gram: null, inferentieMs: null, raw: null }), invoerTokens: getal(invoer), uitvoerTokens: getal(uitvoer) };
}

const wacht = (ms) => new Promise((r) => setTimeout(r, ms));

function scrub(tekst, sleutel) {
  let t = String(tekst ?? '');
  if (sleutel) t = t.split(sleutel).join('[sleutel]');
  return t.replace(/sk-[A-Za-z0-9_\-]{8,}/g, '[sleutel]').replace(/Bearer\s+\S+/gi, 'Bearer [sleutel]');
}

function statusBericht(status, serverTekst) {
  const s = serverTekst ? ` Antwoord van de server: ${serverTekst}` : '';
  if (status === 401) return 'GreenPT weigert de API-sleutel (401). Controleer GREENPT_API_KEY.';
  if (status === 402) return 'Het tegoed bij GreenPT is op (402).';
  if (status === 429) return 'GreenPT meldt te veel verzoeken (429), ook na een nieuwe poging. Wacht even en probeer opnieuw.';
  if (status === 400 || status === 422) return `GreenPT wijst het verzoek af (${status}).${s}`;
  if (status >= 500) return `GreenPT is tijdelijk niet beschikbaar (${status}), ook na een nieuwe poging.${s}`;
  return `GreenPT gaf een onverwachte HTTP-status (${status}).${s}`;
}

/**
 * GreenPT-provider. Zonder apiKey: beschikbaar=false met reden en elke aanroep gooit AiFout('niet-beschikbaar').
 * `slaap` en `retryWachtMs` zijn er zodat tests niet echt hoeven te wachten.
 */
export function maakGreenPT({
  apiKey,
  basisUrl = STANDAARD_BASIS,
  // Standaard het model van de live opnames (9 dec 2026); verwerkt reasoning_effort 'none' zonder fout.
  chatModel = 'deepseek-v4.1-flash-1017',
  signaalModel = 'metis',
  fetch: fetchFn,
  timeoutMs = 60000,
  redenering = 'none',
  slaap = wacht,
  retryWachtMs = 1000,
} = {}) {
  const doFetch = fetchFn || ((...a) => globalThis.fetch(...a));
  const basis = String(basisUrl).replace(/\/+$/, '').replace(/\/v1$/, '');
  let reden;
  if (!apiKey || !String(apiKey).trim()) reden = 'Geen GREENPT_API_KEY ingesteld; AI-stappen niet gedraaid.';
  else if (!fetchFn && typeof globalThis.fetch !== 'function') reden = 'Deze omgeving heeft geen fetch; AI-stappen niet gedraaid.';
  const beschikbaar = !reden;

  async function verzoek(pad, body, soort) {
    if (!beschikbaar) throw new AiFout('niet-beschikbaar', reden);
    const url = `${basis}${pad}`;
    for (let poging = 0; poging < 2; poging++) {
      const ac = new AbortController();
      const timer = setTimeout(() => ac.abort(), timeoutMs);
      let res;
      let tekst;
      try {
        res = await doFetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
          body: JSON.stringify(body),
          signal: ac.signal,
        });
        tekst = await res.text();
      } catch (e) {
        if (ac.signal.aborted) {
          throw new AiFout('timeout', `GreenPT (${soort}) antwoordde niet binnen ${Math.round(timeoutMs / 1000)} seconden.`);
        }
        throw new AiFout('netwerk', `Geen verbinding met GreenPT (${soort}): ${scrub(e?.message, apiKey)}`);
      } finally {
        clearTimeout(timer);
      }
      if (res.ok) {
        try {
          return JSON.parse(tekst);
        } catch {
          throw new AiFout('antwoord-ongeldig', `GreenPT (${soort}) gaf geen leesbare JSON terug.`, { status: res.status });
        }
      }
      const herhaalbaar = res.status === 429 || res.status >= 500;
      if (herhaalbaar && poging === 0) {
        const ra = Number(res.headers?.get?.('retry-after'));
        await slaap(Number.isFinite(ra) && ra > 0 ? Math.min(ra * 1000, 10000) : retryWachtMs);
        continue;
      }
      let serverTekst = '';
      try {
        const j = JSON.parse(tekst);
        serverTekst = typeof j.error === 'string' ? j.error : j.error?.message || '';
      } catch {
        serverTekst = tekst;
      }
      throw new AiFout(`http-${res.status}`, statusBericht(res.status, scrub(serverTekst, apiKey).slice(0, 200)), { status: res.status });
    }
    /* c8 ignore next */
    throw new AiFout('onbekend', 'GreenPT-aanroep mislukt.');
  }

  return {
    naam: 'greenpt',
    beschikbaar,
    ...(reden ? { reden } : {}),
    chatModel,
    signaalModel,

    async chat({ systeem, gebruiker, json = true, maxTokens = 4000, temperatuur = 0 }) {
      const body = {
        model: chatModel,
        messages: [
          ...(systeem ? [{ role: 'system', content: systeem }] : []),
          { role: 'user', content: gebruiker },
        ],
        max_tokens: maxTokens,
        temperature: temperatuur,
      };
      if (json) body.response_format = { type: 'json_object' };
      if (redenering) body.reasoning_effort = redenering;
      const r = await verzoek('/v1/chat/completions', body, 'chat');
      const keuze = r?.choices?.[0];
      const inhoud = keuze?.message?.content;
      if (typeof inhoud !== 'string' || !inhoud.trim()) {
        const afgekapt = keuze?.finish_reason === 'length';
        throw new AiFout(
          'leeg-antwoord',
          afgekapt
            ? 'GreenPT brak het antwoord af (max_tokens bereikt) zonder bruikbare tekst.'
            : 'GreenPT gaf een leeg antwoord.'
        );
      }
      return {
        tekst: inhoud,
        model: r.model || chatModel,
        impact: metTokens(normaliseerImpact(r.impact), r.usage?.prompt_tokens, r.usage?.completion_tokens),
        afgekapt: keuze.finish_reason === 'length',
      };
    },

    async beslis({ state, vragen }) {
      if (!Array.isArray(vragen) || vragen.length < 1 || vragen.length > 32) {
        throw new AiFout('ongeldig', 'Metis neemt 1 tot 32 vragen per verzoek.');
      }
      const questions = {};
      for (const v of vragen) {
        if (!v.id || questions[v.id]) throw new AiFout('ongeldig', `Vraag-id ontbreekt of is dubbel: ${v.id}`);
        questions[v.id] = metisVraag(v);
      }
      const r = await verzoek(
        '/v1/systemone',
        { model: signaalModel, state, questions },
        'Metis'
      );
      const antwoorden = vragen.map((v) => leesAntwoord(v, r?.answers?.[v.id]));
      return { antwoorden, model: r.model || signaalModel, impact: metTokens(normaliseerImpact(r.impact), r.usage?.input_tokens, r.usage?.output_tokens), ruw: r };
    },
  };
}

function metisVraag(v) {
  const q = { type: v.type, instructions: v.vraag };
  if (v.type === 'noul') {
    if (v.criteria) q.criteria = v.criteria;
  } else if (v.type === 'choice') {
    const o = v.opties;
    if (Array.isArray(o)) q.criteria = Object.fromEntries(o.map((x) => [x, x]));
    else if (o && typeof o === 'object') q.criteria = o;
    else throw new AiFout('ongeldig', `Keuzevraag ${v.id} heeft opties nodig.`);
  } else if (v.type === 'score') {
    if (!Array.isArray(v.opties) || v.opties.length < 2) throw new AiFout('ongeldig', `Scorevraag ${v.id} heeft 2 tot 10 niveaus nodig.`);
    q.criteria = v.opties;
  } else {
    throw new AiFout('ongeldig', `Onbekend vraagtype voor Metis: ${v.type}`);
  }
  return q;
}

/** Leest één Metis-antwoord en vereist geldige kansen voor noul, de gemaakte keuze of alle scoreniveaus. */
function leesAntwoord(v, a) {
  if (!a || typeof a !== 'object') throw new AiFout('antwoord-ongeldig', `Metis gaf geen antwoord op vraag "${v.id}".`);
  const geefOp = () => new AiFout('antwoord-ongeldig', `Metis-antwoord op "${v.id}" is niet te lezen: ${JSON.stringify(a).slice(0, 200)}`);
  const kans = (x) => (typeof x === 'number' && x >= 0 && x <= 1 ? x : null);
  if (v.type === 'noul') {
    const p =
      kans(a.noul) ??
      kans(a.probabilities?.true) ??
      kans(a.probabilities?.yes) ??
      kans(a.probabilities?.ja) ??
      kans(a.probability);
    if (p === null) throw geefOp();
    return { id: v.id, type: 'noul', antwoord: p >= 0.5 ? 'ja' : 'nee', kans: p, ruw: a };
  }
  if (v.type === 'choice') {
    if (typeof a.choice !== 'string') throw geefOp();
    const p = kans(a.probabilities?.[a.choice]);
    if (p === null) throw geefOp();
    return { id: v.id, type: 'choice', antwoord: a.choice, kans: p, zekerheid: kans(a.confidence), ruw: a };
  }
  const probs = a.probabilities && typeof a.probabilities === 'object' ? Object.entries(a.probabilities) : [];
  if (!probs.length || probs.some(([, p]) => kans(p) === null)) throw geefOp();
  const [niveau, p] = probs.reduce((m, x) => (x[1] > m[1] ? x : m));
  return { id: v.id, type: 'score', antwoord: niveau, kans: p, score: a.score ?? null, zekerheid: kans(a.confidence), ruw: a };
}

// ───────────────────────────── Mock ─────────────────────────────

const woorden = (t) =>
  new Set(
    String(t)
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s]/gu, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 4)
  );

function overlap(a, b) {
  let n = 0;
  for (const w of a) if (b.has(w)) n++;
  return n;
}

function zinnen(tekst) {
  return tekst
    .split(/(?<=[.!?;])\s+/)
    .map((z) => z.trim())
    .filter((z) => z.replace(/\s+/g, ' ').length >= 30);
}

function leesPassages(prompt) {
  const map = new Map();
  const re = /### PASSAGE (\S+) \|[^\n]*\n([\s\S]*?)\n### EINDE PASSAGE/g;
  let m;
  while ((m = re.exec(prompt))) map.set(m[1], m[2]);
  return map;
}

/**
 * Deterministische, offline provider voor tests en de expliciete `--mock`-demovlag. Meldt model 'mock' en impact null.
 * Leest de gestructureerde blokken uit de prompts van prompts.js en meetbaar.js; er gebeurt geen echte analyse.
 * `meetwaardeFouten: { verzonnenCitaat: [grootheid-id], waardeNietInCitaat: [grootheid-id], verzonnenKandidaat:
 * [grootheid-id] }` laat de mock voor die grootheden bewust fouten maken, om de controles te laten zien: alleen een
 * kandidaat met een verzonnen citaat, alleen een kandidaat met een waarde buiten het citaat, of naast echte
 * kandidaten één met een verzonnen citaat.
 */
export function maakMockProvider(opties = {}) {
  const modelNaam = opties.model || 'mock';
  return {
    naam: 'mock',
    beschikbaar: true,
    chatModel: modelNaam,
    signaalModel: modelNaam,

    async chat({ gebruiker }) {
      const taak = /^TAAK: (\w+)/m.exec(gebruiker)?.[1];
      const passages = leesPassages(gebruiker);
      let uit;
      if (taak === 'verificatie') uit = mockVerificatie(gebruiker, passages);
      else if (taak === 'extra') uit = mockExtra(passages);
      else if (taak === 'meetwaarde') uit = mockMeetwaarde(gebruiker, passages, opties.meetwaardeFouten ?? {});
      else throw new AiFout('mock', 'De mock-provider kent deze taak niet.');
      return { tekst: JSON.stringify(uit), model: modelNaam, impact: null };
    },

    async beslis({ state, vragen }) {
      const s = typeof state === 'string' ? state : JSON.stringify(state);
      const antwoorden = vragen.map((v) => {
        const h = parseInt(korteHash(`${s}|${v.id}|${v.vraag}`), 16);
        const p = Math.round((0.05 + 0.9 * ((h % 10007) / 10006)) * 1000) / 1000;
        if (v.type === 'noul') return { id: v.id, type: 'noul', antwoord: p >= 0.5 ? 'ja' : 'nee', kans: p, ruw: { type: 'noul', noul: p } };
        const o = Array.isArray(v.opties) ? v.opties : Object.keys(v.opties || {});
        const gekozen = o[h % Math.max(o.length, 1)];
        return { id: v.id, type: v.type, antwoord: String(gekozen), kans: p, ruw: { mock: true } };
      });
      return { antwoorden, model: modelNaam, impact: null, ruw: { mock: true } };
    },
  };
}

function mockVerificatie(prompt, passages) {
  const resultaten = [];
  const re = /### EIS (\S+)\nTitel: ([^\n]*)\nTekst: ([\s\S]*?)\n(?:Bronaanwijzing[^\n]*\n)?Passages: ([^\n]*)\n### EINDE EIS/g;
  let m;
  while ((m = re.exec(prompt))) {
    const [, eisId, titel, tekst, lijst] = m;
    const eisW = woorden(`${titel} ${tekst}`);
    let beste = null;
    for (const pid of lijst.split(' | ').map((x) => x.trim())) {
      const ptekst = passages.get(pid);
      if (!ptekst) continue;
      for (const zin of zinnen(ptekst)) {
        const o = overlap(eisW, woorden(zin));
        if (!beste || o > beste.o) beste = { o, pid, zin };
      }
    }
    if (!beste || beste.o < 2) {
      resultaten.push({ eisId, steunt: 'geen', passageId: null, citaat: null, uitleg: null });
    } else {
      resultaten.push({
        eisId,
        steunt: beste.o >= 3 ? 'ja' : 'deels',
        passageId: beste.pid,
        citaat: beste.zin,
        uitleg: `De bronpassage noemt dezelfde onderwerpen als deze eis (${beste.o} gemeenschappelijke begrippen); de eis vertaalt dit naar een toetsbare vraag aan de leverancier. (Mock-uitleg.)`,
      });
    }
  }
  return { resultaten };
}

function mockExtra(passages) {
  const kand = [];
  for (const [pid, tekst] of passages) for (const zin of zinnen(tekst)) kand.push({ pid, zin });
  const voorstellen = [];
  if (kand[0]) {
    voorstellen.push({
      titel: `Mock-voorstel A: ${kand[0].zin.split(/\s+/).slice(0, 5).join(' ')}`,
      tekst: kand[0].zin,
      soort: 'contractbepaling',
      bewijs: { wat: 'Contract', sterkte: 2, moment: 'tijdens contract' },
      passageId: kand[0].pid,
      citaat: kand[0].zin,
      reden: 'Mock: letterlijk overgenomen zin uit de eerste passage.',
    });
  }
  const tweede = kand.find((k, i) => i > 0 && k.zin !== kand[0].zin) || kand[0];
  if (tweede) {
    const w = tweede.zin.split(' ');
    w.splice(Math.max(1, Math.floor(w.length / 2)), 0, 'uitdrukkelijk');
    const aangepast = w.join(' ');
    voorstellen.push({
      titel: `Mock-voorstel B: ${tweede.zin.split(/\s+/).slice(0, 5).join(' ')}`,
      tekst: aangepast,
      soort: 'wens',
      bewijs: { wat: 'Document', sterkte: 3, moment: 'bij inschrijving' },
      passageId: tweede.pid,
      citaat: aangepast,
      reden: 'Mock: bewust aangepast citaat, bedoeld om de afwijzing te oefenen.',
    });
  }
  return { voorstellen };
}

// Meetwaarde: per bron de eerste zin (in passagevolgorde) met een hoeveelheid in de gevraagde eenheid, hoogstens drie
// bronnen. Geen oordeel over de inhoud; alleen getallen en eenheden. Voor eenheid 'tekst' geeft de mock geen waarde.
// De kandidaten staan bewust in omgekeerde passagevolgorde, zodat de vaste volgorderegel iets te doen heeft.
const MOCK_EENHEID_WOORD = { uur: ['uur', 'uur'], minuut: ['minuut', 'minuten'], werkdag: ['werkdag', 'werkdagen'], dag: ['dag', 'dagen'], week: ['week', 'weken'], maand: ['maand', 'maanden'], jaar: ['jaar', 'jaar'] };

function mockWaardeUit(zin, eenheid) {
  const toks = hoeveelheden(zin);
  const nl = (n) => String(n).replace('.', ',');
  const metWoord = (t) => `${nl(t.getal)} ${MOCK_EENHEID_WOORD[t.eenheid][t.getal === 1 ? 0 : 1]}`;
  if (eenheid === '%') { const t = toks.find((x) => x.eenheid === '%'); return t ? `${nl(t.getal)}%` : null; }
  if (eenheid === 'tijd') { const t = toks.filter((x) => x.tijd); return t.length >= 2 ? `${t[0].tijd}-${t[1].tijd}` : null; }
  if (eenheid === 'frequentie') { const m = /per (dag|week|maand|kwartaal|jaar)/.exec(normaliseerWaarde(zin)); return m ? m[0] : null; }
  if (eenheid === 'duur') { const t = toks.find((x) => DUUR_EENHEDEN.includes(x.eenheid)); return t ? metWoord(t) : null; }
  if (MOCK_EENHEID_WOORD[eenheid]) { const t = toks.find((x) => x.eenheid === eenheid); return t ? metWoord(t) : null; }
  return null;
}

function mockMeetwaarde(prompt, passages, fouten) {
  const id = /^id: (\S+)/m.exec(prompt)?.[1] ?? 'onbekend';
  const naam = /^naam: ([^\n]+)/m.exec(prompt)?.[1] ?? id;
  const eenheid = /^eenheid: (\S+)/m.exec(prompt)?.[1] ?? 'tekst';
  const perBron = new Map();
  for (const [pid, tekst] of passages) {
    const bron = pid.split('#')[0];
    if (perBron.has(bron)) continue;
    for (const zin of zinnen(tekst)) {
      if (zin.includes('…')) continue;
      const waarde = mockWaardeUit(zin, eenheid);
      if (!waarde) continue;
      perBron.set(bron, { waarde, passageId: pid, zin });
      break;
    }
  }
  const treffers = [...perBron.values()];
  if (!treffers.length) return { geenWaarde: true, reden: `[mock] Geen zin met een hoeveelheid in de eenheid "${eenheid}" in de passages.` };

  const echt = ({ waarde, passageId, zin }) => ({ waarde, passageId, citaat: zin, toelichting: `[mock] Eerste zin in deze bron met een hoeveelheid in de eenheid "${eenheid}".` });
  const verzonnen = ({ waarde, passageId }) => ({ waarde, passageId, citaat: `Volgens deze bron bedraagt de ${naam.toLowerCase()} altijd ${waarde}.`, toelichting: '[mock] Bewust verzonnen citaat, om de citaatcontrole te laten zien.' });
  const heeft = (soort) => (fouten[soort] ?? []).includes(id);
  if (heeft('verzonnenCitaat')) return { kandidaten: [verzonnen(treffers[0])] };
  if (heeft('waardeNietInCitaat')) {
    const [{ waarde, passageId, zin }] = treffers;
    const anders = waarde.replace(/\d+/, (n) => String(Number(n) + 1));
    return { kandidaten: [{ waarde: anders, passageId, citaat: zin, toelichting: '[mock] Bewust een waarde die niet in het citaat staat, om de waardecontrole te laten zien.' }] };
  }
  if (heeft('verzonnenKandidaat')) {
    return { kandidaten: [verzonnen(treffers[2] ?? treffers[0]), ...treffers.slice(0, 2).map(echt).reverse()] };
  }
  return { kandidaten: treffers.slice(0, 3).map(echt).reverse() };
}
