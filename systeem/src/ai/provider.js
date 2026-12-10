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
//    Body:  { model:'metis', state:<string|object>, questions:{ <id>: { type:'noul',
//             instructions:<vraag>, criteria?: { true:'…', false:'…' } } } }
//           — 1..32 vragen, `questions` is een OBJECT (geen array).
//    Response: { model:'metis', answers:{ <id>: { type:'noul', noul:<kans op ja> } },
//                usage:{input_tokens, output_tokens:0}, impact:{…zelfde vorm…} }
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

const ENERGIE_DEEL = { wms: 3.6e6, wh: 1, mwh: 1e3, kwh: 1e-3, ws: 3600, j: 3600 };
const CO2_DEEL = { ugco2e: 1e6, 'µgco2e': 1e6, 'μgco2e': 1e6, mgco2e: 1e3, gco2e: 1, kgco2e: 1e-3 };
const TIJD_DEEL = { ms: 1, s: 1e-3 };

function schaal(meting, tabel) {
  if (!meting || typeof meting.total !== 'number' || !Number.isFinite(meting.total)) return null;
  const deler = tabel[String(meting.unit || '').toLowerCase().replace(/\s+/g, '')];
  return deler === undefined ? null : meting.total / deler;
}

/** Normaliseert het `impact`-object van GreenPT naar { energieWh, co2Gram, inferentieMs, raw }. */
export function normaliseerImpact(impact) {
  if (!impact || typeof impact !== 'object') return null;
  return {
    energieWh: schaal(impact.energy, ENERGIE_DEEL),
    co2Gram: schaal(impact.emissions, CO2_DEEL),
    inferentieMs: schaal(impact.inferenceTime, TIJD_DEEL),
    raw: impact,
  };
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

/** GreenPT met de instellingen uit de omgeving (process.env of de env van de Worker). `extra` gaat voor. */
export const maakGreenPTUitEnv = (env, extra = {}) => maakGreenPT({
  apiKey: env.GREENPT_API_KEY || '',
  basisUrl: env.GREENPT_BASE_URL || undefined,
  chatModel: env.GREENPT_CHAT_MODEL || undefined,
  signaalModel: env.GREENPT_SIGNAAL_MODEL || undefined,
  ...extra,
});

function metisVraag(v) {
  if (v.type !== 'noul') throw new AiFout('ongeldig', `Onbekend vraagtype voor Metis: ${v.type}`);
  const q = { type: 'noul', instructions: v.vraag };
  if (v.criteria) q.criteria = v.criteria;
  return q;
}

/** Leest één Metis-antwoord (`noul`) en vereist een geldige kans. */
function leesAntwoord(v, a) {
  if (!a || typeof a !== 'object') throw new AiFout('antwoord-ongeldig', `Metis gaf geen antwoord op vraag "${v.id}".`);
  const kans = (x) => (typeof x === 'number' && x >= 0 && x <= 1 ? x : null);
  const p =
    kans(a.noul) ??
    kans(a.probabilities?.true) ??
    kans(a.probabilities?.yes) ??
    kans(a.probabilities?.ja) ??
    kans(a.probability);
  if (p === null) {
    throw new AiFout('antwoord-ongeldig', `Metis-antwoord op "${v.id}" is niet te lezen: ${JSON.stringify(a).slice(0, 200)}`);
  }
  return { id: v.id, type: 'noul', antwoord: p >= 0.5 ? 'ja' : 'nee', kans: p, ruw: a };
}

// ───────────────────────────── Mock ─────────────────────────────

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
 * Leest de gestructureerde blokken uit de prompt van meetbaar.js; er gebeurt geen echte analyse.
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
      if (taak !== 'meetwaarde' && taak !== 'tenderspecifiek') throw new AiFout('mock', 'De mock-provider kent deze taak niet.');
      const uit = taak === 'tenderspecifiek'
        ? mockTenderspecifiek(gebruiker, leesPassages(gebruiker))
        : mockMeetwaarde(gebruiker, leesPassages(gebruiker), opties.meetwaardeFouten ?? {});
      return { tekst: JSON.stringify(uit), model: modelNaam, impact: null };
    },

    async beslis({ state, vragen }) {
      const s = typeof state === 'string' ? state : JSON.stringify(state);
      const antwoorden = vragen.map((v, positie) => {
        const h = parseInt(korteHash(`${s}|${v.id}|${v.vraag}`), 16);
        const p = state?.taak === 'tenderspecifiek'
          ? mockTenderspecifiekKans(state, v.id, positie, h)
          : Math.round((0.05 + 0.9 * ((h % 10007) / 10006)) * 1000) / 1000;
        return { id: v.id, type: 'noul', antwoord: p >= 0.5 ? 'ja' : 'nee', kans: p, ruw: { type: 'noul', noul: p } };
      });
      return { antwoorden, model: modelNaam, impact: null, ruw: { mock: true } };
    },
  };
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

// Tenderspecifiek: per zin uit de context een eis met een echte zin uit een passage als citaat, plus één eis met een
// verzonnen citaat (de afvaller), zodat de citaatcontrole zichtbaar is. Geen oordeel over de inhoud.
function mockTenderspecifiek(prompt, passages) {
  const context = /^### CONTEXT\n([\s\S]*?)\n### EINDE CONTEXT$/m.exec(prompt)?.[1] ?? '';
  const max = Number(/^Schrijf hoogstens (\d+) eisen\./m.exec(prompt)?.[1] ?? 5);
  const voorbeeld = /^### VOORBEELD (\S+) \|/m.exec(prompt)?.[1] ?? null;
  const kort = (z, n) => (z.length <= n ? z : z.slice(0, n).replace(/\s+\S*$/, ''));
  const behoeften = context.split(/(?<=[.!?;])\s+|\n+/).map((z) => z.trim()).filter((z) => z.length >= 25);
  if (!behoeften.length && context.trim()) behoeften.push(context.trim());
  const citaten = [];
  for (const [passageId, tekst] of passages) {
    const zin = zinnen(tekst).find((z) => !z.includes('…') && z.length >= 40);
    if (zin) citaten.push({ passageId, citaat: kort(zin, 200) });
  }
  if (!behoeften.length || !citaten.length) return { eisen: [] };
  const eis = (nr, aanleiding, bron) => ({
    titel: `[mock] Eis ${nr} uit uw context`,
    tekst: `[mock] De leverancier voldoet aantoonbaar aan deze behoefte: "${kort(aanleiding, 160)}"`,
    meetwaarde: `[mock] 100% van de steekproef, binnen ${nr * 5} werkdagen`,
    bewijs: '[mock] Testrapport van een steekproef, of gelijkwaardig',
    moment: 'tijdens contract',
    aanleidingCitaat: kort(aanleiding, 200),
    sjabloonEisId: nr === 1 ? voorbeeld : null,
    bronPassageId: bron.passageId,
    bronCitaat: bron.citaat,
    redenering: '[mock] Geen echte analyse: een zin uit de context naast een zin uit een passage.',
  });
  const aantal = Math.min(max, behoeften.length, 3);
  const eisen = Array.from({ length: aantal }, (_, i) => eis(i + 1, behoeften[i], citaten[i % citaten.length]));
  eisen.push({
    ...eis(aantal + 1, behoeften[0], { passageId: citaten[0].passageId, citaat: 'Dit citaat is door de mock verzonnen en staat in geen enkele bron.' }),
    titel: '[mock] Eis met een verzonnen citaat',
  });
  return { eisen };
}

// Vaste, herkenbare kansen: positieve vragen hoog, negatieve (maas, uitsluiting, nieuw) laag. De tweede eis krijgt een
// maas. De vraag die bovenaan staat krijgt een klein duwtje, zodat er een spreiding is.
function mockTenderspecifiekKans(state, id, positie, h) {
  const negatief = ['maas', 'uitsluiting', 'nieuw'].includes(id);
  let p = (negatief ? 0.1 : 0.75) + (h % 100) / 1000;
  if (id === 'maas' && String(state.clausule?.titel).includes('Eis 2 ')) p = 0.68;
  if (positie === 0) p += 0.04;
  return Math.round(p * 1000) / 1000;
}
