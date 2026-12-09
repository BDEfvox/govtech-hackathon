// Alleen voor Node: laadt de scripts van de statische site (site/js) in een verse CS-global
// en geeft de site-data terug zoals src/sitedata.js die levert.
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { laadSiteData } from '../sitedata.js';

const HIER = path.dirname(fileURLToPath(import.meta.url));
export const STANDAARD_REPO = path.resolve(HIER, '..', '..', '..');
export const SITE_SCRIPTS = ['regels.js', 'tendersoorten.js', 'sjabloon-teksten.js', 'sjabloon.js'];

/**
 * @param {string} [repo] hoofdmap van de repository (bevat site/js); standaard de map boven systeem/
 * @returns {ReturnType<typeof laadSiteData>}
 */
export function laadSite(repo = STANDAARD_REPO) {
  const jsMap = path.join(repo, 'site', 'js');
  const vereis = createRequire(path.join(jsMap, 'x.js'));
  const had = Object.prototype.hasOwnProperty.call(globalThis, 'CS');
  const vorige = globalThis.CS;
  const CS = {};
  globalThis.CS = CS;
  try {
    for (const f of SITE_SCRIPTS) {
      const pad = path.join(jsMap, f);
      // Een script draait maar één keer per process, tenzij we het uit de cache halen: we willen elke keer een verse CS.
      delete vereis.cache[vereis.resolve(pad)];
      vereis(pad);
    }
  } finally {
    if (had) globalThis.CS = vorige;
    else delete globalThis.CS;
  }
  return laadSiteData(CS);
}
