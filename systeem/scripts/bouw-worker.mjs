// Bereidt de Worker-deploy voor: kopieert site/ naar dist-site/ (met de routekaart van ons systeem op /systeem/,
// de API-testpagina op /systeem/test/ en het prototype op /systeem/prototype/).
// Naast elke kopie van ui/ komt kern/: de portable core uit src/ (zonder node/ en worker/), zodat de Proef in de
// browser dezelfde functies importeert als de tests (zie scripts/kern.mjs; lokaal: npm run ui).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { kopieerKern } from './kern.mjs';

const SYSTEEM = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REPO = path.resolve(SYSTEEM, '..');
const DOEL = path.join(SYSTEEM, 'dist-site');

// --zonder-site: zet alleen de API en de test-UI klaar (op / en /systeem/), niet de site van het andere team.
const zonderSite = process.argv.includes('--zonder-site');
fs.rmSync(DOEL, { recursive: true, force: true });
if (zonderSite) {
  fs.cpSync(path.join(SYSTEEM, 'ui'), DOEL, { recursive: true });
  kopieerKern(DOEL);
} else {
  fs.cpSync(path.join(REPO, 'site'), DOEL, {
    recursive: true,
    filter: (bron) => !bron.includes(`${path.sep}tests`) && !bron.endsWith('.py'),
  });
}
fs.cpSync(path.join(SYSTEEM, 'ui'), path.join(DOEL, 'systeem'), { recursive: true });
kopieerKern(path.join(DOEL, 'systeem'));

console.log(`dist-site klaar (${zonderSite ? 'alleen API + test-UI' : 'site + test-UI'}).`);
