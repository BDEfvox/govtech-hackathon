// File storage for analyses: one JSON file per analyse in systeem/data/sessies/ (gitignored).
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
    async schrijf(analyse) {
      const p = pad(analyse.id);
      if (!p) throw new Error(`Ongeldig analyse-id '${analyse.id}'.`);
      await fs.mkdir(map, { recursive: true });
      const tmp = `${p}.${crypto.randomUUID()}.tmp`;
      await fs.writeFile(tmp, JSON.stringify(analyse));
      await fs.rename(tmp, p);
    },
    async lijst() {
      let namen;
      try {
        namen = await fs.readdir(map);
      } catch (e) {
        if (e.code === 'ENOENT') return [];
        throw e;
      }
      const uit = [];
      for (const n of namen.filter((x) => x.endsWith('.json'))) {
        try {
          const a = JSON.parse(await fs.readFile(path.join(map, n), 'utf8'));
          if (typeof a?.id !== 'string' || !GELDIG_ID.test(a.id)) throw new Error('Ongeldig analyse-id.');
          uit.push({ id: a.id, naam: a.invoer && a.invoer.naam, status: a.status, bijgewerkt: a.bijgewerkt });
        } catch (e) {
          console.warn(`Analysebestand '${n}' overgeslagen.`, e);
        }
      }
      return uit.sort((x, y) => String(y.bijgewerkt).localeCompare(String(x.bijgewerkt)));
    },
  };
}
