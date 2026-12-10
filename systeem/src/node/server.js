// Lokale server: de schermen (/schermen/) met de kern (/kern/dist/) en de lettertypen, en de dossier-API (/api/*).
// Gebruik: npm start -- [--mock] [--poort 8787] [--open]
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { maakGreenPTUitEnv, maakMockProvider } from '../ai/provider.js';
import { metDossierApi } from '../dossier-api.js';
import { ApiFout, CORS, MAX_BODY, onbekendPad } from '../http.js';
import { laadEnv } from './env.js';
import { maakBestandsOpslag } from './opslag-bestand.js';
import { maakStatisch } from './statisch.js';

const SYSTEEM = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const REPO = path.resolve(SYSTEEM, '..');

const statisch = maakStatisch(['/schermen/', '/kern/dist/', '/site/lettertypen/']
  .map((prefix) => ({ prefix, map: path.join(REPO, prefix) })));

function leesBody(req) {
  return new Promise((resolve, reject) => {
    let n = 0;
    const delen = [];
    req.on('data', (d) => {
      n += d.length;
      if (n > MAX_BODY) reject(new ApiFout(413, 'te-groot', 'Verzoek te groot.'));
      else delen.push(d);
    });
    req.on('end', () => resolve(Buffer.concat(delen).toString('utf8')));
    req.on('error', reject);
  });
}

async function leesJson(req) {
  const tekst = await leesBody(req);
  try {
    return tekst ? JSON.parse(tekst) : {};
  } catch {
    throw new ApiFout(400, 'ongeldige-json', 'Ongeldige JSON in het verzoek.');
  }
}

function stuur(res, { status, headers, body }) {
  res.writeHead(status, headers);
  res.end(body);
}

/** De server zonder te luisteren, zodat de test hem op een vrije poort kan zetten. */
export function maakServer({ opslag, provider, corpus, nu = () => new Date() }) {
  const handel = metDossierApi(onbekendPad, { opslag, provider, corpus, nu });
  return http.createServer(async (req, res) => {
    try {
      let url;
      try {
        url = new URL(req.url, 'http://localhost');
      } catch {
        throw new ApiFout(400, 'ongeldig-pad', 'Ongeldig pad in het verzoek.');
      }
      if (url.pathname.startsWith('/api/')) {
        for (const [naam, waarde] of Object.entries(CORS)) res.setHeader(naam, waarde);
        if (req.method === 'OPTIONS') return stuur(res, { status: 204 });
        const body = req.method === 'POST' ? await leesJson(req) : null;
        return stuur(res, await handel({ method: req.method, pad: url.pathname, query: url.searchParams, body }));
      }
      if (req.method === 'GET' || req.method === 'HEAD') {
        if (url.pathname === '/') return stuur(res, { status: 302, headers: { location: '/schermen/index.html' } });
        if (statisch.serveer(res, url.pathname, { alleenKop: req.method === 'HEAD' })) return;
      }
      stuur(res, { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8' }, body: 'Niet gevonden' });
    } catch (e) {
      if (!(e instanceof ApiFout)) console.error(e);
      if (res.headersSent) return res.destroy();
      stuur(res, (e instanceof ApiFout ? e : new ApiFout(500, 'interne-fout', 'Interne fout in de server.')).antwoord());
    }
  });
}

function start() {
  const args = process.argv.slice(2);
  const poortArg = args.indexOf('--poort');
  const poort = Number(poortArg >= 0 ? args[poortArg + 1] : process.env.PORT || 8787);
  if (!Number.isInteger(poort) || poort < 1 || poort > 65535) {
    console.error('Ongeldige poort. Gebruik --poort met een geheel getal van 1 t/m 65535.');
    process.exit(2);
  }
  const host = args.includes('--open') || process.env.HOST === '0.0.0.0' ? '0.0.0.0' : '127.0.0.1';

  laadEnv(SYSTEEM);
  const provider = args.includes('--mock') ? maakMockProvider() : maakGreenPTUitEnv(process.env);
  const server = maakServer({
    provider,
    opslag: maakBestandsOpslag(path.join(SYSTEEM, 'data', 'sessies')),
    corpus: JSON.parse(fs.readFileSync(path.join(SYSTEEM, 'data', 'corpus.json'), 'utf8')),
  });
  server.listen(poort, host, () => {
    const ai = provider.beschikbaar ? `AI-signaal aan (${provider.naam})` : `AI-signaal uit: ${provider.reden}`;
    console.log(`Ons systeem draait op http://${host}:${poort}  ·  schermen: /  ·  API: /api/naslag  ·  ${ai}`);
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) start();
