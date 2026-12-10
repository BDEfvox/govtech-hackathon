// Cloudflare Worker: bedient de demo-site (sites/demo/dist/) als statische bestanden en de JSON-API onder /api/*.
// Databestanden worden als JSON-modules geïmporteerd zodat ze eenmalig bij het opstarten worden geparsed,
// niet bij elk verzoek (houdt het CPU-gebruik op het gratis plan laag).
import corpusJson from '../../data/corpus.json';
import clausules from '../../data/clausules.json';
import * as bronnen from '../bronnen.js';
import { wetRegels } from '../wet.js';
import { maakGreenPTUitEnv } from '../ai/provider.js';
import { CORS, MAX_BODY, maakApi, nieuwId } from '../api.js';
import { metDossierApi } from '../dossier-api.js';
import { maakD1Opslag } from './opslag-d1.js';
import { maakLimiet, metLimiet } from '../limiet.js';
import { maakD1LimietOpslag } from './opslag-limiet-d1.js';
import { poort } from './poort.js';
import { valideerTenderspecifiek } from '../tenderspecifiek.js';
import { MeetbaarFout } from '../meetbaar-hulp.js';

const corpus = bronnen.laadCorpus(corpusJson);

// Opwarmen bij de start (telt mee voor het opstartbudget, niet voor de CPU-limiet per verzoek): één aanroep van
// wetRegels normaliseert de bronnen voor de WET-citaten, zodat het eerste echte verzoek snel blijft.
wetRegels({ func: { bestuurslaag: 'gemeente', leveringsmodel: 'saas', persoonsgegevens: true } }, { corpus, bronnen });

const stuurFout = (status, code, fout) => Response.json({ fout, code }, { status, headers: CORS });

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    // Wachtwoordpoort alleen voor de pagina's (werkt omdat run_worker_first = true in wrangler.toml). De API blijft
    // open: de demo-site (sites/demo, lokaal geopend) roept hem vanaf een andere origin aan en kan geen wachtwoord
    // meesturen. De dure AI-paden hebben hun eigen limiet per IP.
    if (!url.pathname.startsWith('/api/')) return poort(request, env.SITE_WACHTWOORD) ?? env.ASSETS.fetch(request);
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
    const deps = {
      corpus, clausules, provider: maakGreenPTUitEnv(env), opslag: maakD1Opslag(env.DB), nu: () => new Date(), id: nieuwId,
    };
    const limiet = maakLimiet({ opslag: maakD1LimietOpslag(env.DB) });
    // Een ongeldig tenderspecifiek-verzoek roept geen model aan en telt dus niet mee voor de limiet.
    const kostNiets = (v) => {
      if (v.pad !== '/api/tenderspecifiek' || v.method !== 'POST') return false;
      try { valideerTenderspecifiek(v.body, clausules); return false; } catch (e) { if (e instanceof MeetbaarFout) return true; throw e; }
    };
    const handel = metLimiet(metDossierApi(maakApi(deps), deps), limiet, request.headers.get('CF-Connecting-IP'), kostNiets);
    const antwoord = await handel({ method: request.method, pad: url.pathname, query: url.searchParams, body });
    return new Response(antwoord.body, { status: antwoord.status, headers: { ...antwoord.headers, ...CORS } });
  },
};
