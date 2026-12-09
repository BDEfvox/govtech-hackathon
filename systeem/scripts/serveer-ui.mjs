// Lokaal serveren van de routekaart (ui/) zoals de Worker dat doet: ui/ op / en de portable core op /kern/.
// Gebruik: npm run ui   (of: node scripts/serveer-ui.mjs [--poort 8790])
// Geen npm-pakketten. Serveert alleen ui/ en src/ (zonder node/ en worker/), nooit de rest van systeem/ (daar staat .env).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { SRC, UI, isKernBestand } from './kern.mjs';

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.md': 'text/markdown; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8',
};

/** Vertaal een URL-pad naar een bestand, of null. Exporteerbaar voor een test. */
export function bestandVoor(urlPad) {
  let pad;
  try {
    pad = decodeURIComponent(urlPad.split('?')[0].split('#')[0]);
  } catch {
    return null;
  }
  if (pad.includes('\0')) return null;
  if (pad.startsWith('/kern/')) {
    const rel = pad.slice('/kern/'.length);
    if (!isKernBestand(rel)) return null;
    const b = path.resolve(SRC, rel);
    return b.startsWith(SRC + path.sep) ? b : null;
  }
  const rel = pad.replace(/^\/+/, '');
  let b = path.resolve(UI, rel);
  if (b !== UI && !b.startsWith(UI + path.sep)) return null;
  if (fs.existsSync(b) && fs.statSync(b).isDirectory()) b = path.join(b, 'index.html');
  return b;
}

function start(poort) {
  const server = http.createServer((req, res) => {
    const b = bestandVoor(req.url ?? '/');
    if (!b || !fs.existsSync(b) || !fs.statSync(b).isFile()) {
      res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
      res.end('Niet gevonden');
      return;
    }
    res.writeHead(200, { 'content-type': MIME[path.extname(b)] ?? 'application/octet-stream', 'cache-control': 'no-store' });
    fs.createReadStream(b).pipe(res);
  });
  server.listen(poort, '127.0.0.1', () => {
    console.log(`Routekaart lokaal: http://127.0.0.1:${server.address().port}/  (kern/ = src/ zonder node/ en worker/)`);
    console.log('Stoppen: Ctrl+C. De pagina doet geen AI-aanroepen; de Proef speelt de opname af.');
  });
  return server;
}

const isHoofd = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname);
if (isHoofd) {
  const { values } = parseArgs({ options: { poort: { type: 'string', default: process.env.PORT ?? '8790' } } });
  start(Number(values.poort));
}
