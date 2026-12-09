// Builds the `deps` object the portable core needs, from files on disk (Node only).
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { laadEnv } from './env.js';
import { laadSite } from './laad-site.js';
import { laadCorpus } from '../bronnen.js';
import { maakGreenPT, maakMockProvider } from '../ai/provider.js';
import { maakBestandsOpslag } from './opslag-bestand.js';
import { maakKantoorOpslag } from './opslag-kantoor.js';

export const SYSTEEM = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const REPO = path.resolve(SYSTEEM, '..');

function leesJson(rel) {
  const p = path.join(SYSTEEM, rel);
  if (!fs.existsSync(p)) {
    throw new Error(`${rel} ontbreekt. Bouw eerst de data: npm run bouw:bronnen && npm run bouw:catalogus (data/clausules.json: python3 scripts/bouw_selectie.py)`);
  }
  return JSON.parse(fs.readFileSync(p, 'utf8'));
}

function laadCasussen() {
  const map = path.join(SYSTEEM, 'casussen');
  return fs.readdirSync(map).filter((n) => n.endsWith('.json')).sort().map((n) => ({
    id: n.replace(/\.json$/, ''),
    ...JSON.parse(fs.readFileSync(path.join(map, n), 'utf8')),
  }));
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
    site: laadSite(REPO),
    corpus: laadCorpus(leesJson('data/corpus.json')),
    catalogusVng: leesJson('data/catalogus-vng.json'),
    kandidaatPassages: leesJson('data/kandidaat-passages.json'),
    sjabloonLetterlijk: leesJson('data/sjabloon-letterlijk.json'),
    clausules: leesJson('data/clausules.json'),
    casussen: laadCasussen(),
    provider,
    opslag: maakBestandsOpslag(opties.opslagMap || path.join(SYSTEEM, 'data', 'sessies')),
    kantoorOpslag: maakKantoorOpslag(opties.kantoorMap || path.join(SYSTEEM, 'data', 'kantoor')),
    kantoorToken: process.env.KANTOOR_TOKEN || '',
    nu: () => new Date(),
    id: () => `an_${crypto.randomBytes(5).toString('hex')}`,
    aiAllesToegestaan: true,
  };
}
