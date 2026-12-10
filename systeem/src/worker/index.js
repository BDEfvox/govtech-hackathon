// Cloudflare Worker entry: serves site/ as static assets and the JSON API under /api/*.
// Data files are imported as JSON modules so they are parsed once at isolate start-up,
// not on every request (keeps request CPU low on the free plan).
import '../../../site/js/regels.js';
import '../../../site/js/tendersoorten.js';
import '../../../site/js/sjabloon-teksten.js';
import '../../../site/js/sjabloon.js';
import corpusJson from '../../data/corpus.json';
import catalogusVng from '../../data/catalogus-vng.json';
import kandidaatPassages from '../../data/kandidaat-passages.json';
import sjabloonLetterlijk from '../../data/sjabloon-letterlijk.json';
import casussen from '../../data/casussen.json';
import clausules from '../../data/clausules.json';
import { laadSiteData } from '../sitedata.js';
import { laadCorpus } from '../bronnen.js';
import { maakGreenPT } from '../ai/provider.js';
import { maakApi } from '../api.js';
import { maakAnalyse } from '../analyse.js';
import { maakD1Opslag } from './opslag-d1.js';

const site = laadSiteData(globalThis.CS);
const corpus = laadCorpus(corpusJson);
const MAX_BODY = 1_000_000;

// Warm-up at start-up (counts against the start-up budget, not a request's CPU limit): one rule-stream run
// normalises the sources the WET citations use, so the first real request stays fast.
maakAnalyse(casussen[0], {
  site, corpus, catalogusVng, kandidaatPassages, sjabloonLetterlijk, provider: null,
  nu: () => new Date(0), id: () => 'an_opwarmen',
});

function nieuwId() {
  const b = new Uint8Array(5);
  crypto.getRandomValues(b);
  return 'an_' + [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
}

function maakWorkerApi(env) {
  return maakApi({
    site, corpus, catalogusVng, kandidaatPassages, sjabloonLetterlijk, casussen, clausules,
    provider: maakGreenPT({
      apiKey: env.GREENPT_API_KEY || '',
      basisUrl: env.GREENPT_BASE_URL || undefined,
      chatModel: env.GREENPT_CHAT_MODEL || undefined,
      signaalModel: env.GREENPT_SIGNAAL_MODEL || undefined,
    }),
    opslag: maakD1Opslag(env.DB),
    nu: () => new Date(),
    id: nieuwId,
    aiAllesToegestaan: false,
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
