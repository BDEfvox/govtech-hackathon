// Bouwt het `deps`-object voor de portable core vanaf bestanden op schijf (alleen Node).
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { laadEnv } from './env.js';
import { laadCorpus } from '../bronnen.js';
import { maakGreenPT, maakMockProvider } from '../ai/provider.js';
import { maakBestandsOpslag } from './opslag-bestand.js';

export const SYSTEEM = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const REPO = path.resolve(SYSTEEM, '..');

function leesJson(rel) {
  const p = path.join(SYSTEEM, rel);
  if (!fs.existsSync(p)) {
    throw new Error(`${rel} ontbreekt. Bouw eerst de data: npm run bouw:bronnen (data/clausules.json: python3 scripts/bouw_selectie.py)`);
  }
  return JSON.parse(fs.readFileSync(p, 'utf8'));
}

/** @param {{ mock?: boolean, opslagMap?: string }} opties */
export function maakNodeDeps(opties = {}) {
  laadEnv(SYSTEEM);
  let provider;
  if (opties.mock) {
    provider = maakMockProvider({});
  } else {
    provider = maakGreenPT({
      apiKey: process.env.GREENPT_API_KEY || '',
      basisUrl: process.env.GREENPT_BASE_URL || undefined,
      chatModel: process.env.GREENPT_CHAT_MODEL || undefined,
      signaalModel: process.env.GREENPT_SIGNAAL_MODEL || undefined,
    });
  }
  return {
    corpus: laadCorpus(leesJson('data/corpus.json')),
    clausules: leesJson('data/clausules.json'),
    provider,
    opslag: maakBestandsOpslag(opties.opslagMap || path.join(SYSTEEM, 'data', 'sessies')),
    nu: () => new Date(),
    id: () => crypto.randomBytes(5).toString('hex'),
  };
}
