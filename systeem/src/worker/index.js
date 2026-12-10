// Cloudflare Worker: de schermen als statische bestanden (scripts/bouw-worker.mjs) en de dossier-API onder /api/*.
// Het corpus wordt als JSON-module geïmporteerd, zodat het eenmalig bij het opstarten wordt geparsed.
import corpus from '../../data/corpus.json';
import { maakGreenPTUitEnv } from '../ai/provider.js';
import { metDossierApi } from '../dossier-api.js';
import { ApiFout, CORS, MAX_BODY, onbekendPad } from '../http.js';
import { maakD1Opslag } from './opslag-d1.js';

async function leesJson(request) {
  const teGroot = () => new ApiFout(413, 'te-groot', 'Verzoek te groot.');
  if (Number(request.headers.get('content-length')) > MAX_BODY) throw teGroot();
  const tekst = await request.text();
  if (new TextEncoder().encode(tekst).byteLength > MAX_BODY) throw teGroot();
  try {
    return tekst ? JSON.parse(tekst) : {};
  } catch {
    throw new ApiFout(400, 'ongeldige-json', 'Ongeldige JSON in het verzoek.');
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(request);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    let antwoord;
    try {
      const body = request.method === 'POST' ? await leesJson(request) : null;
      const handel = metDossierApi(onbekendPad,
        { opslag: maakD1Opslag(env.DB), provider: maakGreenPTUitEnv(env), corpus, nu: () => new Date() });
      antwoord = await handel({ method: request.method, pad: url.pathname, query: url.searchParams, body });
    } catch (e) {
      if (!(e instanceof ApiFout)) throw e;
      antwoord = e.antwoord();
    }
    return new Response(antwoord.body, { status: antwoord.status, headers: { ...antwoord.headers, ...CORS } });
  },
};
