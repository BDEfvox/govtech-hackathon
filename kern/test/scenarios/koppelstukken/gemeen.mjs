// Gedeelde bouwstenen voor de koppelstukken van de scenariodraaier.
// Een koppelstuk vertaalt de invoer van een scenario (domeintermen) naar één systeem en geeft metingen terug.
// Nul afhankelijkheden; alleen node:-modules.
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const HIER = path.dirname(fileURLToPath(import.meta.url));
export const REPO = path.resolve(HIER, '..', '..', '..', '..');

/** Het systeem heeft deze functie niet. Telt als gefaald met de reden "bestaat niet". */
export class Ontbreekt extends Error {
  constructor(reden) { super(reden); this.name = 'Ontbreekt'; }
}
export function ontbreekt(reden) { throw new Ontbreekt(reden); }

/** Het systeem liep vast of weigerde waar het scenario dat niet verwacht. Telt als gefaald, niet als "bestaat niet". */
export class SysteemFout extends Error {
  constructor(reden) { super(reden); this.name = 'SysteemFout'; }
}

/** Het koppelstuk zelf kent de gevraagde meting of handeling niet: een fout van de meetlat, niet van het systeem. */
export class KoppelstukFout extends Error {
  constructor(reden) { super(reden); this.name = 'KoppelstukFout'; }
}

export const lijst = (x) => (x == null ? [] : Array.isArray(x) ? x : [x]);
export const uniek = (a) => [...new Set(a)];

/** Kiest een eis uit een lijst rijen { id, wettelijk, kern } aan de hand van de aanduiding in een handeling. */
export function kiesEis(rijen, aanduiding) {
  const vrij = (r) => !r.wettelijk && !r.kern;
  if (aanduiding === 'eerste-vrije') return rijen.find(vrij) || null;
  if (aanduiding === 'eerste-wettelijke') return rijen.find((r) => r.wettelijk) || null;
  if (aanduiding === 'eerste-kern') return rijen.find((r) => r.kern && !r.wettelijk) || null;
  return rijen.find((r) => r.id === aanduiding) || null;
}

/** Soort reden uit de workflow (stap 7) naar de twee woorden die de scenario's gebruiken. */
export const SOORT_REDEN = ['tenderspecifiek', 'fout-in-systeem'];

/** Maakt een sessie: metingen worden pas berekend als een verwachting erom vraagt. */
export function maakSessie(metingen, extra = {}) {
  return {
    ...extra,
    meet(pad) {
      if (!Object.prototype.hasOwnProperty.call(metingen, pad)) {
        throw new KoppelstukFout(`het koppelstuk kent de meting '${pad}' niet`);
      }
      const m = metingen[pad];
      return typeof m === 'function' ? m() : m;
    },
  };
}

/** Uitkomst van handeling nr (1 = de eerste): { aanvaard, reden }. */
export function handelingMetingen(uitkomsten) {
  const m = {};
  uitkomsten.forEach((u, i) => {
    m[`handeling.${i + 1}.aanvaard`] = () => { if (u.ontbreekt) ontbreekt(u.ontbreekt); return u.aanvaard === true; };
  });
  m['handelingen.alleAanvaard'] = () => uitkomsten.every((u) => { if (u.ontbreekt) ontbreekt(u.ontbreekt); return u.aanvaard === true; });
  return m;
}
