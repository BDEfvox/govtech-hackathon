// Lokaal serveren van de routekaart (ui/) zoals de Worker dat doet: ui/ op / en de portable core op /kern/.
// Gebruik: npm run ui   (of: node scripts/serveer-ui.mjs [--poort 8790])
// Geen npm-pakketten. Serveert alleen ui/ en src/ (zonder node/ en worker/), nooit de rest van systeem/ (daar staat .env).
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { SRC, UI } from './kern.mjs';
import { maakStatisch } from '../src/node/statisch.js';

const statisch = maakStatisch([
  { prefix: '/kern/', map: SRC, kern: true },
  { prefix: '/', map: UI },
]);

/** Vertaal een URL-pad naar een bestand, of null. Exporteerbaar voor een test. */
export const bestandVoor = statisch.bestandVoor;

function start(poort) {
  const server = http.createServer((req, res) => {
    const alleenKop = req.method === 'HEAD';
    if ((req.method === 'GET' || alleenKop) && statisch.serveer(res, req.url ?? '/', { alleenKop, cacheControl: 'no-store' })) return;
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('Niet gevonden');
  });
  server.listen(poort, '127.0.0.1', () => {
    console.log(`Routekaart lokaal: http://127.0.0.1:${server.address().port}/  (kern/ = src/ zonder node/ en worker/)`);
    console.log('Stoppen: Ctrl+C. De pagina doet geen AI-aanroepen; de Proef speelt de opname af.');
  });
  return server;
}

const isHoofd = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isHoofd) {
  const { values } = parseArgs({ options: { poort: { type: 'string', default: process.env.PORT ?? '8790' } } });
  start(Number(values.poort));
}
