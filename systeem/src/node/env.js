// Minimale .env-lader (zonder afhankelijkheden). Leest systeem/.env indien aanwezig; echte omgevingsvariabelen winnen.
import fs from 'node:fs';
import path from 'node:path';

export function laadEnv(map) {
  const bestand = path.join(map, '.env');
  if (!fs.existsSync(bestand)) return;
  for (const regel of fs.readFileSync(bestand, 'utf8').split(/\r?\n/)) {
    const m = regel.match(/^\s*(?:export\s+)?([A-Z0-9_]+)\s*=(.*)$/);
    if (!m) continue;
    const geciteerd = m[2].trim().match(/^(['"])(.*?)\1(?:\s+#.*)?$/);
    const waarde = geciteerd ? geciteerd[2] : m[2].replace(/\s+#.*$/, '').trim();
    if (process.env[m[1]] === undefined) process.env[m[1]] = waarde;
  }
}
