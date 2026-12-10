// Bestandsopslag voor dossiers en de stand van het Kantoor: één JSON-bestand per sleutel in systeem/data/sessies/ (gitignored).
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';

const GELDIG_ID = /^[a-z0-9_-]{4,64}$/i;

export function maakBestandsOpslag(map) {
  const pad = (id) => {
    if (!GELDIG_ID.test(id)) return null;
    return path.join(map, `${id}.json`);
  };
  return {
    async lees(id) {
      const p = pad(id);
      if (!p) return null;
      try {
        return JSON.parse(await fs.readFile(p, 'utf8'));
      } catch (e) {
        if (e.code === 'ENOENT') return null;
        throw e;
      }
    },
    async schrijf(sessie) {
      const p = pad(sessie.id);
      if (!p) throw new Error(`Ongeldig sessie-id '${sessie.id}'.`);
      await fs.mkdir(map, { recursive: true });
      const tmp = `${p}.${crypto.randomUUID()}.tmp`;
      await fs.writeFile(tmp, JSON.stringify(sessie));
      await fs.rename(tmp, p);
    },
  };
}
