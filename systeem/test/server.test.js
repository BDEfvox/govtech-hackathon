// De server op een vrije poort: de schermen met alles wat zij laden, niets daarbuiten, en de dossier-API over HTTP.
import test from 'node:test';
import { equal, match, ok } from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { maakServer } from '../src/node/server.js';
import { geheugenOpslag, laadTestCorpus } from './hulp.js';

const SCHERMEN = fileURLToPath(new URL('../../schermen', import.meta.url));

async function metServer(fn) {
  const server = maakServer({ opslag: geheugenOpslag(), corpus: laadTestCorpus() });
  await new Promise((klaar) => server.listen(0, '127.0.0.1', klaar));
  // http.request in plaats van fetch: die laat '..' in het pad staan, zodat de controle echt geraakt wordt.
  const vraag = (pad, { method = 'GET', body } = {}) => new Promise((resolve, reject) => {
    const req = http.request({ port: server.address().port, host: '127.0.0.1', path: pad, method }, (res) => {
      let tekst = '';
      res.on('data', (d) => { tekst += d; }).on('end', () => resolve({ status: res.statusCode, headers: res.headers, tekst }));
    });
    req.on('error', reject).end(body);
  });
  try {
    await fn(vraag);
  } finally {
    server.close();
  }
}

test('elk scherm en elk bestand dat het laadt wordt geserveerd', () => metServer(async (vraag) => {
  equal((await vraag('/')).headers.location, '/schermen/index.html');
  const paginas = ['index.html', ...fs.readdirSync(SCHERMEN).map((m) => `${m}/index.html`)]
    .filter((p) => fs.existsSync(path.join(SCHERMEN, p)));
  ok(paginas.length >= 6, paginas.join());
  const gezien = new Set();
  for (const pagina of paginas) {
    const url = new URL(`/schermen/${pagina}`, 'http://x');
    const html = await vraag(url.pathname);
    equal(html.status, 200, pagina);
    for (const [, verwijzing] of html.tekst.matchAll(/<(?:script|link)\b[^>]*?\b(?:src|href)="(?!data:)([^"]+)"/g)) {
      const doel = new URL(verwijzing, url);
      const r = await vraag(doel.pathname);
      equal(r.status, 200, `${pagina} -> ${verwijzing}`);
      if (!doel.pathname.endsWith('.css')) continue;
      for (const [, teken] of r.tekst.matchAll(/url\("(?!data:)([^"]+)"\)/g)) gezien.add(new URL(teken, doel).pathname);
    }
  }
  ok(gezien.size > 0);
  for (const pad of gezien) equal((await vraag(pad)).headers['content-type'], 'font/woff2', pad);
}));

test('niets buiten de drie mappen', () => metServer(async (vraag) => {
  for (const pad of ['/systeem/data/corpus.json', '/schermen/../systeem/package.json', '/schermen/%2e%2e/README.md',
    '/schermen/..%2fREADME.md', '/kern/dist/..%2findex.js', '/README.md', '/schermen/bestaat-niet', '/schermen/%00']) {
    equal((await vraag(pad)).status, 404, pad);
  }
}));

test('de dossier-API over HTTP, met nette fouten', () => metServer(async (vraag) => {
  const door = { wie: 'A. Ambtenaar', rol: 'ambtenaar', functie: 'inkoopadviseur' };
  const gemaakt = await vraag('/api/dossiers', { method: 'POST', body: JSON.stringify({ id: 'proef', invoer: { tendersoort: 'ict-zaak' }, door }) });
  equal(gemaakt.status, 201, gemaakt.tekst);
  equal(gemaakt.headers['access-control-allow-origin'], '*');
  equal(JSON.parse((await vraag('/api/dossiers/proef')).tekst).id, 'proef');
  match((await vraag('/api/dossiers/proef/document?vorm=docx')).headers['content-disposition'], /\.docx"$/);
  equal((await vraag('/api/dossiers', { method: 'OPTIONS' })).status, 204);
  for (const [pad, opties, status, code] of [
    ['/api/status', {}, 404, 'onbekend-pad'],
    ['/api/dossiers', { method: 'POST', body: '{' }, 400, 'ongeldige-json'],
    ['/api/dossiers', { method: 'POST', body: 'x'.repeat(1_000_001) }, 413, 'te-groot'],
  ]) {
    const r = await vraag(pad, opties);
    equal(r.status, status, r.tekst);
    equal(JSON.parse(r.tekst).fout.code, code);
  }
}));
