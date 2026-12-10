// Gedeelde hulpfuncties voor de tests: paden, JSON/tekst lezen, corpus, vaste klok, geheugenopslag en site-scripts.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { laadCorpus } from '../src/bronnen.js';

export const SYSTEEM = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const REPO = path.resolve(SYSTEEM, '..');
export const SITE = path.join(REPO, 'site');

export const leesTekst = (rel) => fs.readFileSync(path.join(SYSTEEM, rel), 'utf8');
export const lees = (rel) => JSON.parse(leesTekst(rel));

let _corpus = null;
/** Gecachte corpus-instantie (tests muteren het corpus niet). */
export function laadTestCorpus() {
  return (_corpus ??= laadCorpus(lees('data/corpus.json')));
}

export const klok = () => new Date('2026-12-10T09:00:00.000Z');

export function geheugenOpslag(init = []) {
  const rijen = new Map(init);
  return {
    rijen,
    async lees(id) { return structuredClone(rijen.get(id) ?? null); },
    async schrijf(o) { rijen.set(o.id, structuredClone(o)); },
    async lijst() { return [...rijen.values()].map((o) => ({ id: o.id, status: o.status })); },
  };
}

/** Laad alle <script src="js/…"> uit site/index.html in volgorde zonder DOM in een verse CS. */
export function laadVolledigeSite() {
  const html = fs.readFileSync(path.join(SITE, 'index.html'), 'utf8');
  const scripts = [...html.matchAll(/<script src="(js\/[^"]+)"><\/script>/g)].map((m) => m[1]);
  const vereis = createRequire(path.join(SITE, 'js', 'x.js'));
  const had = Object.prototype.hasOwnProperty.call(globalThis, 'CS');
  const vorige = globalThis.CS;
  globalThis.CS = {};
  try {
    for (const rel of scripts) {
      const pad = path.join(SITE, rel);
      delete vereis.cache[vereis.resolve(pad)];
      vereis(pad);
    }
    return { CS: globalThis.CS, scripts };
  } finally {
    if (had) globalThis.CS = vorige; else delete globalThis.CS;
  }
}

/** Voer `fn` uit met `globalThis.CS = CS` en herstel de vorige waarde daarna (sync of async). */
export function metSite(CS, fn) {
  const had = Object.prototype.hasOwnProperty.call(globalThis, 'CS');
  const vorige = globalThis.CS;
  globalThis.CS = CS;
  const herstel = () => { if (had) globalThis.CS = vorige; else delete globalThis.CS; };
  try {
    const r = fn();
    if (r && typeof r.then === 'function') return r.finally(herstel);
    herstel();
    return r;
  } catch (e) {
    herstel();
    throw e;
  }
}
