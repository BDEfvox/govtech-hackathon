// Alleen voor tests: laadt de rekenregels van de oude site (sites/wizard/js) en geeft `CS` terug, zodat een test de
// kern naast het oude systeem kan leggen. De kern zelf gebruikt deze scripts niet meer.
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const siteJs = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'sites', 'wizard', 'js');
['hulp', 'tendersoorten', 'selectieregels', 'selectie', 'herkenning', 'matrix-regels', 'matrix'].forEach((naam) => require(path.join(siteJs, naam + '.js')));

export const CS = globalThis.CS;
