// Local server: serves the teammate's site (site/), the minimal test UI (/systeem/) and the JSON API (/api/*).
// Usage: npm start -- [--mock] [--poort 8787] [--open]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { ApiFout, maakApi } from '../api.js';
import { maakNodeDeps, SYSTEEM, REPO } from './deps.js';
import { maakKantoorApi } from '../kantoor.js';

const args = process.argv.slice(2);
const mock = args.includes('--mock');
const poortArg = args.indexOf('--poort');
const poort = Number(poortArg >= 0 ? args[poortArg + 1] : process.env.PORT || 8787);
if (!Number.isInteger(poort) || poort < 1 || poort > 65535) {
  console.error('Ongeldige poort. Gebruik --poort met een geheel getal van 1 t/m 65535.');
  process.exit(2);
}
const host = args.includes('--open') || process.env.HOST === '0.0.0.0' ? '0.0.0.0' : '127.0.0.1';
const MAX_BODY = 1_000_000;

const deps = maakNodeDeps({ mock });
const handel = maakApi(deps);
const kantoorHandel = maakKantoorApi(deps);

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon',
};
const STATISCH = [
  ['/systeem/', path.join(SYSTEEM, 'ui')],
  ['/', path.join(REPO, 'site')],
];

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

function stuurStatisch(res, urlPad) {
  for (const [prefix, map] of STATISCH) {
    if (!urlPad.startsWith(prefix)) continue;
    let rel = leesPad(() => decodeURIComponent(urlPad.slice(prefix.length))) || 'index.html';
    if (rel.endsWith('/')) rel += 'index.html';
    const bestand = path.resolve(map, rel);
    if (!bestand.startsWith(map + path.sep) && bestand !== map) break;
    let echtBestand;
    let echteMap;
    try {
      echtBestand = fs.realpathSync(bestand);
      echteMap = fs.realpathSync(map);
      if (!echtBestand.startsWith(echteMap + path.sep)) break;
      if (!fs.statSync(echtBestand).isFile()) continue;
    } catch (e) {
      if (e.code === 'ENOENT' || e.code === 'ENOTDIR') continue;
      throw e;
    }
    res.setHeader('content-type', MIME[path.extname(bestand)] || 'application/octet-stream');
    const stream = fs.createReadStream(echtBestand);
    stream.on('error', (e) => stuurFout(res, e));
    stream.pipe(res);
    return true;
  }
  return false;
}

const server = http.createServer(async (req, res) => {
  try {
    const url = leesPad(() => new URL(req.url, `http://${req.headers.host || 'localhost'}`));
    const kantoorPad = /^\/(kantoor|register)\//.test(url.pathname);
    const apiPad = url.pathname.startsWith('/api/') || kantoorPad;
    if (apiPad) {
      res.setHeader('access-control-allow-origin', '*');
      res.setHeader('access-control-allow-headers', 'content-type, authorization');
      res.setHeader('access-control-allow-methods', 'GET, POST, PUT, OPTIONS');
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
      const antwoord = await handel({ method: req.method, pad: url.pathname, query: url.searchParams, body });
      res.writeHead(antwoord.status, antwoord.headers);
      res.end(antwoord.body);
      return;
    }
    if (req.method === 'GET' && stuurStatisch(res, url.pathname)) return;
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
