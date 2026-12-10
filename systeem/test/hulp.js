// Gedeelde hulp voor de tests: bestanden, vaste klok, API met opslag in het geheugen, site-scripts en veelgebruikte controles.
import { deepEqual, equal, fail, match } from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { maakApi } from '../src/api.js';
import { maakMockProvider } from '../src/ai/provider.js';
import { laadCorpus } from '../src/bronnen.js';

export const SYSTEEM = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const REPO = path.resolve(SYSTEEM, '..');
export const SITE = path.join(REPO, 'sites', 'wizard');

export const leesTekst = (rel) => fs.readFileSync(path.join(SYSTEEM, rel), 'utf8');
export const lees = (rel) => JSON.parse(leesTekst(rel));

let _corpus = null;
/** Gecachte corpus-instantie (tests muteren het corpus niet). */
export const laadTestCorpus = () => (_corpus ??= laadCorpus(lees('data/corpus.json')));

export const klok = () => new Date('2026-12-10T09:00:00.000Z');
/** Een klok die bij elke aanroep een milliseconde verder staat. */
export function tikkendeKlok() {
  let tik = 0;
  return () => new Date(Date.UTC(2026, 11, 10, 9, 0, 0, tik++));
}

export function geheugenOpslag(init = []) {
  const rijen = new Map(init);
  return {
    rijen,
    async lees(id) { return structuredClone(rijen.get(id) ?? null); },
    async schrijf(o) { rijen.set(o.id, structuredClone(o)); },
    async lijst() { return [...rijen.values()].map((o) => ({ id: o.id, status: o.status })); },
  };
}

/**
 * De echte API met de mockprovider en opslag in het geheugen. `vraag(method, pad, body)` geeft het antwoord met de
 * geparste JSON in `data` (null bij een ander type); een zoekdeel mag in het pad staan.
 */
export function maakTestApi(anders = {}) {
  let n = 0;
  const deps = {
    corpus: laadTestCorpus(),
    clausules: lees('data/clausules.json'),
    provider: maakMockProvider(),
    opslag: geheugenOpslag(),
    nu: klok,
    id: () => `an_test${++n}`,
    logFout(e) { fail(e.stack ?? String(e)); },
    ...anders,
  };
  const handel = maakApi(deps);
  const vraag = async (method, pad, body) => {
    const [kaal, zoek = ''] = pad.split('?');
    const r = await handel({ method, pad: kaal, query: new URLSearchParams(zoek), body });
    const isJson = r.headers['content-type'].startsWith('application/json');
    return { ...r, data: isJson ? JSON.parse(r.body) : null };
  };
  return { vraag, deps };
}

/** Een foutantwoord van de API: status, precies de velden `code` en `fout`, en eventueel een patroon in de tekst. */
export function isFout(r, status, code, patroon) {
  equal(r.status, status, r.body);
  deepEqual(Object.keys(r.data).sort(), ['code', 'fout']);
  equal(r.data.code, code, r.data.fout);
  equal(typeof r.data.fout, 'string');
  if (patroon) match(r.data.fout, patroon);
}

/** Per veld vergelijken; een sleutel mag een pad met punten zijn. Objecten en lijsten diep, de rest strikt. */
export function velden(object, verwacht, bij = '') {
  for (const [pad, waarde] of Object.entries(verwacht)) {
    const echt = pad.split('.').reduce((o, k) => o?.[k], object);
    const vergelijk = waarde !== null && typeof waarde === 'object' ? deepEqual : equal;
    vergelijk(echt, waarde, `${bij} ${pad}`.trim());
  }
}

/** Elk patroon moet in de tekst voorkomen. */
export const matcht = (tekst, ...patronen) => patronen.forEach((p) => match(tekst, p));

/** Geen twee logstappen met hetzelfde nummer. */
export const uniekeNummers = (log) => equal(new Set(log.map((s) => s.nr)).size, log.length, 'lognummers blijven uniek');

/** Staat er ergens in `x` een sleutel die op het patroon past? */
export function heeftSleutel(x, patroon) {
  if (Array.isArray(x)) return x.some((y) => heeftSleutel(y, patroon));
  if (x && typeof x === 'object') return Object.entries(x).some(([k, v]) => patroon.test(k) || heeftSleutel(v, patroon));
  return false;
}

/** De passageblokken uit een prompt aan het taalmodel. */
export const passagesUit = (prompt) =>
  [...prompt.matchAll(/### PASSAGE (\S+) \| [^\n]*\n([\s\S]*?)\n### EINDE PASSAGE/g)].map((m) => ({ id: m[1], tekst: m[2] }));

/** Een clausule met één lid; elke [INVULLEN…] in de tekst is een open plek. */
export const clausuleMet = (tekst) => ({
  tekst: [tekst],
  openPlekken: [...tekst.matchAll(/\[INVULLEN(?::\s*([^\]]+))?\]/g)]
    .map((m) => ({ lid: 0, label: (m[1] ?? '').trim(), start: m.index, eind: m.index + m[0].length })),
});

/** Laad alle <script src="js/…"> uit sites/wizard/index.html in volgorde zonder DOM in een verse CS. */
export function laadVolledigeSite() {
  const html = fs.readFileSync(path.join(SITE, 'index.html'), 'utf8');
  const scripts = [...html.matchAll(/<script src="(js\/[^"]+)"><\/script>/g)].map((m) => m[1]);
  const vereis = createRequire(path.join(SITE, 'js', 'x.js'));
  const CS = {};
  metSite(CS, () => {
    for (const rel of scripts) {
      const pad = path.join(SITE, rel);
      delete vereis.cache[vereis.resolve(pad)];
      vereis(pad);
    }
  });
  return { CS, scripts };
}

/** Voer `fn` uit met `globalThis.CS = CS` en herstel de vorige waarde daarna (sync of async). */
export function metSite(CS, fn) {
  const had = Object.hasOwn(globalThis, 'CS');
  const vorige = globalThis.CS;
  globalThis.CS = CS;
  const herstel = () => { if (had) globalThis.CS = vorige; else delete globalThis.CS; };
  let r;
  try {
    r = fn();
  } catch (e) {
    herstel();
    throw e;
  }
  if (typeof r?.then === 'function') return r.finally(herstel);
  herstel();
  return r;
}
