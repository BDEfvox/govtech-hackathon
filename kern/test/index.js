// Ingang voor `node --test kern/test/`: laadt elk bestand `*.test.js` in deze map.
// (Node 22 en hoger leest een map als module; zonder dit bestand vindt `node --test kern/test/` niets.)
// De scenario's in kern/test/scenarios/ hebben een eigen draaier en worden hier niet geladen.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const hier = path.dirname(fileURLToPath(import.meta.url));
for (const naam of fs.readdirSync(hier).filter((n) => n.endsWith('.test.js')).sort()) {
  await import(pathToFileURL(path.join(hier, naam)).href);
}
