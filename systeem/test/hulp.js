// Gedeelde hulp voor de tests: het corpus, opslag in het geheugen en veldvergelijking.
import { deepEqual, equal } from 'node:assert/strict';
import fs from 'node:fs';

let _corpus = null;
/** Gecachte corpus-instantie (tests muteren het corpus niet). */
export const laadTestCorpus = () => (_corpus ??= JSON.parse(fs.readFileSync(new URL('../data/corpus.json', import.meta.url), 'utf8')));

export function geheugenOpslag() {
  const rijen = new Map();
  return {
    async lees(id) { return structuredClone(rijen.get(id) ?? null); },
    async schrijf(o) { rijen.set(o.id, structuredClone(o)); },
  };
}

/** Per veld vergelijken; een sleutel mag een pad met punten zijn. Objecten en lijsten diep, de rest strikt. */
export function velden(object, verwacht) {
  for (const [pad, waarde] of Object.entries(verwacht)) {
    const echt = pad.split('.').reduce((o, k) => o?.[k], object);
    const vergelijk = waarde !== null && typeof waarde === 'object' ? deepEqual : equal;
    vergelijk(echt, waarde, pad);
  }
}
