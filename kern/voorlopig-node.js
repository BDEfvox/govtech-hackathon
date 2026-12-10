// De voorlopige kern in Node: laadt eerst de bestaande scripts uit site/js (zoals site/tests/hulp.js
// dat doet, met require) en geeft daarna hetzelfde oppervlak als index.js.
//   import * as Kern from '../kern/voorlopig-node.js'
// Dit bestand mag `node:` gebruiken; voorlopig.js zelf niet (dat draait ook in de browser).

import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { OUDE_SCRIPTS } from './oude-scripts.js';

const require = createRequire(import.meta.url);
const siteJs = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'site', 'js');
OUDE_SCRIPTS.forEach((naam) => require(path.join(siteJs, naam + '.js')));

export * from './voorlopig.js';
