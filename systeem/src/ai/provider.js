// Providers voor het signaal bij meetbaar maken: GreenPT (echt) en een deterministische mock (tests en `--mock`).
// Alleen Metis: het model geeft een kans, het schrijft en beslist niets.
//
// GEBRUIKTE GREENPT-VORM — https://docs.greenpt.ai/systemone (gelezen op 9 dec 2026; de docs zijn de bron)
//    POST {basis}/v1/systemone   Authorization: Bearer <sleutel>   Content-Type: application/json
//    Body:  { model:'metis', state:<string|object>, questions:{ <id>: { type:'noul',
//             instructions:<vraag>, criteria?: { true:'…', false:'…' } } } }
//           — 1..32 vragen, `questions` is een OBJECT (geen array).
//    Response: { model:'metis', answers:{ <id>: { type:'noul', noul:<kans op ja> } }, … }
//    Fouten: 401, 402 (tegoed op), 429 (Retry-After), 503/504 met Retry-After.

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
  signaalModel = 'metis',
  fetch: fetchFn,
  timeoutMs = 60000,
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
    signaalModel,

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
      return { antwoorden, model: r.model || signaalModel };
    },
  };
}

/** GreenPT met de instellingen uit de omgeving (process.env of de env van de Worker). `extra` gaat voor. */
export const maakGreenPTUitEnv = (env, extra = {}) => maakGreenPT({
  apiKey: env.GREENPT_API_KEY || '',
  basisUrl: env.GREENPT_BASE_URL || undefined,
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

/** Korte deterministische hash (cyrb53, 10 hex-tekens). Geen cryptografie; alleen voor stabiele ids en de mock. */
export function korteHash(tekst) {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < tekst.length; i++) {
    const c = tekst.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 2654435761);
    h2 = Math.imul(h2 ^ c, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  const n = 4294967296 * (2097151 & h2) + (h1 >>> 0);
  return n.toString(16).padStart(14, '0').slice(-10);
}

/** Deterministische, offline provider voor tests en de expliciete `--mock`-vlag. Er gebeurt geen echte analyse. */
export function maakMockProvider() {
  return {
    naam: 'mock',
    beschikbaar: true,
    signaalModel: 'mock',

    async beslis({ state, vragen }) {
      const s = typeof state === 'string' ? state : JSON.stringify(state);
      const antwoorden = vragen.map((v) => {
        const h = parseInt(korteHash(`${s}|${v.id}|${v.vraag}`), 16);
        const p = Math.round((0.05 + 0.9 * ((h % 10007) / 10006)) * 1000) / 1000;
        return { id: v.id, type: 'noul', antwoord: p >= 0.5 ? 'ja' : 'nee', kans: p, ruw: { type: 'noul', noul: p } };
      });
      return { antwoorden, model: 'mock' };
    },
  };
}
