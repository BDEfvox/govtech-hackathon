// Bestandsopslag voor de Kantoor-koppeling: een JSON-bestand per naam in systeem/data/kantoor/ (gitignored).
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';

const GELDIG = /^[a-z0-9-]{1,200}$/;

export function maakKantoorOpslag(map) {
  const pad = (naam) => {
    if (!GELDIG.test(naam)) throw new Error(`Ongeldige naam '${naam}'.`);
    return path.join(map, `${naam}.json`);
  };
  return {
    async lees(naam) {
      try {
        return JSON.parse(await fs.readFile(pad(naam), 'utf8'));
      } catch (e) {
        if (e.code === 'ENOENT') return null;
        throw e;
      }
    },
    async schrijf(naam, waarde) {
      await fs.mkdir(map, { recursive: true });
      const tmp = `${pad(naam)}.${crypto.randomUUID()}.tmp`;
      await fs.writeFile(tmp, JSON.stringify(waarde));
      await fs.rename(tmp, pad(naam));
    },
  };
}
