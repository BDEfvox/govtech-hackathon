// Cloudflare Worker: bedient site/ als statische bestanden en de JSON-API onder /api/*.
// Databestanden worden als JSON-modules geïmporteerd zodat ze eenmalig bij het opstarten worden geparsed,
// niet bij elk verzoek (houdt het CPU-gebruik op het gratis plan laag).
import corpusJson from '../../data/corpus.json';
import clausules from '../../data/clausules.json';
import * as bronnen from '../bronnen.js';
import { wetRegels } from '../wet.js';
import { maakGreenPT } from '../ai/provider.js';
import { maakApi } from '../api.js';
import { maakD1Opslag } from './opslag-d1.js';

const corpus = bronnen.laadCorpus(corpusJson);
const MAX_BODY = 1_000_000;

// Opwarmen bij de start (telt mee voor het opstartbudget, niet voor de CPU-limiet per verzoek): één aanroep van
// wetRegels normaliseert de bronnen voor de WET-citaten, zodat het eerste echte verzoek snel blijft.
wetRegels({ func: { bestuurslaag: 'gemeente', leveringsmodel: 'saas', persoonsgegevens: true } }, { corpus, bronnen });

function nieuwId() {
  const b = new Uint8Array(5);
  crypto.getRandomValues(b);
  return [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
}

function maakWorkerApi(env) {
  return maakApi({
    corpus, clausules,
    provider: maakGreenPT({
      apiKey: env.GREENPT_API_KEY || '',
      basisUrl: env.GREENPT_BASE_URL || undefined,
      chatModel: env.GREENPT_CHAT_MODEL || undefined,
      signaalModel: env.GREENPT_SIGNAAL_MODEL || undefined,
    }),
    opslag: maakD1Opslag(env.DB),
    nu: () => new Date(),
    id: nieuwId,
  });
}

const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-headers': 'content-type',
  'access-control-allow-methods': 'GET, POST, OPTIONS',
};

function stuurFout(status, code, fout) {
  return Response.json({ fout, code }, { status, headers: CORS });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(request);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    let body = null;
    if (request.method === 'POST') {
      if (Number(request.headers.get('content-length')) > MAX_BODY) {
        return stuurFout(413, 'te_groot', 'Verzoek te groot.');
      }
      try {
        const tekst = await request.text();
        if (tekst.length > MAX_BODY || new TextEncoder().encode(tekst).byteLength > MAX_BODY) {
          return stuurFout(413, 'te_groot', 'Verzoek te groot.');
        }
        body = tekst ? JSON.parse(tekst) : {};
      } catch {
        return stuurFout(400, 'ongeldige_json', 'Ongeldige JSON in het verzoek.');
      }
    }
    const handel = maakWorkerApi(env);
    const antwoord = await handel({ method: request.method, pad: url.pathname, query: url.searchParams, body });
    return new Response(antwoord.body, { status: antwoord.status, headers: { ...antwoord.headers, ...CORS } });
  },
};
