// Lokale server: bedient de site van het andere team (sites/wizard/), de test-UI (/systeem/), de portable core
// (/systeem/kern/), de JSON-API (/api/*) en de optionele Kantoor-koppeling (/kantoor/*, /register/*).
// Gebruik: npm start -- [--mock] [--poort 8787] [--open] [--zonder-limiet]
import http from 'node:http';
import path from 'node:path';
import { ApiFout, CORS, MAX_BODY, maakApi } from '../api.js';
import { maakNodeDeps, SYSTEEM, REPO } from './deps.js';
import { metDossierApi } from '../dossier-api.js';
import { maakStatisch } from './statisch.js';
import { maakKantoorApi } from '../kantoor.js';
import { maakGeheugenLimietOpslag, maakLimiet, metLimiet } from '../limiet.js';
import { isHoofd } from '../../scripts/kern.mjs';

// De Kantoor-routes vragen naast de gewone CORS-koppen een Bearer-token en PUT.
const KANTOOR_CORS = {
  ...CORS,
  'access-control-allow-headers': 'content-type, authorization',
  'access-control-allow-methods': 'GET, POST, PUT, OPTIONS',
};

const statisch = maakStatisch([
  { prefix: '/systeem/kern/', map: path.join(SYSTEEM, 'src'), kern: true },
  { prefix: '/systeem/', map: path.join(SYSTEEM, 'ui') },
  { prefix: '/', map: path.join(REPO, 'sites', 'wizard') },
]);

/** Vertaal een URL-pad naar een bestand op schijf, of null. */
export const bestandVoor = statisch.bestandVoor;

function leesBody(req) {
  return new Promise((resolve, reject) => {
    let n = 0;
    const delen = [];
    req.on('data', (d) => {
      n += d.length;
      if (n > MAX_BODY) {
        reject(new ApiFout(413, 'te_groot', 'Verzoek te groot.'));
        return;
      }
      delen.push(d);
    });
    req.on('end', () => resolve(Buffer.concat(delen).toString('utf8')));
    req.on('error', reject);
  });
}

function leesPad(fn) {
  try {
    return fn();
  } catch (e) {
    if (e instanceof URIError || e instanceof TypeError) {
      throw new ApiFout(400, 'ongeldig_pad', 'Ongeldig pad in het verzoek.');
    }
    throw e;
  }
}

function stuurFout(res, e) {
  if (!(e instanceof ApiFout)) {
    console.error(e);
    e = new ApiFout(500, 'interne_fout', 'Interne fout in de analyse.');
  }
  if (res.headersSent) {
    res.destroy();
    return;
  }
  res.writeHead(e.status, { 'content-type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify({ fout: e.message, code: e.code }));
}

function start() {
  const args = process.argv.slice(2);
  const mock = args.includes('--mock');
  const poortArg = args.indexOf('--poort');
  const poort = Number(poortArg >= 0 ? args[poortArg + 1] : process.env.PORT || 8787);
  if (!Number.isInteger(poort) || poort < 1 || poort > 65535) {
    console.error('Ongeldige poort. Gebruik --poort met een geheel getal van 1 t/m 65535.');
    process.exit(2);
  }
  const host = args.includes('--open') || process.env.HOST === '0.0.0.0' ? '0.0.0.0' : '127.0.0.1';

  const deps = maakNodeDeps({ mock });
  const handel = metDossierApi(maakApi(deps), deps);
  const kantoorHandel = maakKantoorApi(deps);
  const limiet = args.includes('--zonder-limiet') ? null : maakLimiet({ opslag: maakGeheugenLimietOpslag() });

  const server = http.createServer(async (req, res) => {
    try {
      const url = leesPad(() => new URL(req.url, `http://${req.headers.host || 'localhost'}`));
      const kantoorPad = /^\/(kantoor|register)\//.test(url.pathname);
      const apiPad = url.pathname.startsWith('/api/') || kantoorPad;
      if (apiPad) {
        for (const [naam, waarde] of Object.entries(kantoorPad ? KANTOOR_CORS : CORS)) res.setHeader(naam, waarde);
      }
      if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return; }

      if (apiPad) {
        let body = null;
        if (req.method === 'POST' || req.method === 'PUT') {
          const tekst = await leesBody(req);
          try {
            body = tekst ? JSON.parse(tekst) : {};
          } catch (e) {
            if (e instanceof SyntaxError) throw new ApiFout(400, 'ongeldige_json', 'Ongeldige JSON in het verzoek.');
            throw e;
          }
        }
        if (kantoorPad) {
          const k = await kantoorHandel({ method: req.method, pad: url.pathname, headers: req.headers, body });
          if (k) { res.writeHead(k.status, k.headers); res.end(k.body); return; }
        }
        const begrensd = limiet ? metLimiet(handel, limiet, req.socket.remoteAddress) : handel;
        const antwoord = await begrensd({ method: req.method, pad: url.pathname, query: url.searchParams, body });
        res.writeHead(antwoord.status, antwoord.headers);
        res.end(antwoord.body);
        return;
      }
      const alleenKop = req.method === 'HEAD';
      if ((req.method === 'GET' || alleenKop) && statisch.serveer(res, url.pathname, { alleenKop, onFout: (e) => stuurFout(res, e) })) return;
      res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
      res.end('Niet gevonden');
    } catch (e) {
      stuurFout(res, e);
    }
  });

  server.listen(poort, host, () => {
    const ai = deps.provider.beschikbaar ? `AI aan (${deps.provider.naam})` : `AI uit: ${deps.provider.reden}`;
    console.log(`Ons systeem draait op http://${host}:${poort}  ·  site: /  ·  test-UI: /systeem/  ·  API: /api/status  ·  ${ai}`);
  });
}

if (isHoofd(import.meta.url)) start();
