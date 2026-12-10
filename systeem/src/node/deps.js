// Bouwt het `deps`-object voor de portable core vanaf bestanden op schijf (alleen Node).
import fs from 'node:fs';
import path from 'node:path';
import { laadEnv } from './env.js';
import { laadCorpus } from '../bronnen.js';
import { maakGreenPTUitEnv, maakMockProvider } from '../ai/provider.js';
import { nieuwId } from '../api.js';
import { maakBestandsOpslag } from './opslag-bestand.js';
import { maakKantoorOpslag } from './opslag-kantoor.js';
import { SYSTEEM, REPO } from '../../scripts/kern.mjs';

export { SYSTEEM, REPO };

function leesJson(rel) {
  const p = path.join(SYSTEEM, rel);
  if (!fs.existsSync(p)) {
    throw new Error(`${rel} ontbreekt. Bouw eerst de data: npm run bouw:bronnen (data/clausules.json: python3 scripts/bouw_selectie.py)`);
  }
  return JSON.parse(fs.readFileSync(p, 'utf8'));
}

/** @param {{ mock?: boolean, opslagMap?: string, kantoorMap?: string }} opties */
export function maakNodeDeps(opties = {}) {
  laadEnv(SYSTEEM);
  return {
    corpus: laadCorpus(leesJson('data/corpus.json')),
    clausules: leesJson('data/clausules.json'),
    provider: opties.mock ? maakMockProvider({}) : maakGreenPTUitEnv(process.env),
    opslag: maakBestandsOpslag(opties.opslagMap || path.join(SYSTEEM, 'data', 'sessies')),
    kantoorOpslag: maakKantoorOpslag(opties.kantoorMap || path.join(SYSTEEM, 'data', 'kantoor')),
    kantoorToken: process.env.KANTOOR_TOKEN || '',
    nu: () => new Date(),
    id: nieuwId,
  };
}
