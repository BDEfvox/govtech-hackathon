// De SEAL-eisen van één opgeslagen Meetbaar: dezelfde berekening voor de pagina, de PvE-export en de API.
// Portable core: geen node:-imports.
import { maakSealEisen, leesStreef, SOV_DOELEN } from './seal-eisen.js';

export const GEEN_PROFIEL = 'Geen SEAL-eisen: dit Meetbaar heeft geen niveauprofiel met een niveau (0 tot en met 4) en een geldig streefniveau (niveau tot en met 4) voor alle acht SOV-doelen.';

/** Leesbare namen van de bronnen in de regeltabel; een onbekende bron houdt haar id. */
export const SEAL_BRON_TITELS = {
  'eu-csf-2025': 'EU Cloud Sovereignty Framework',
  'eu-csf-guidance': 'CSF-implementatiegids',
  'dictu-toetsingsinstrument-2026': 'DICTU Toetsingsinstrument Soevereiniteit Clouddiensten v1.0.1',
  'gibit-2025': 'GIBIT 2025',
};

export const sealBronTitel = (bronId) => SEAL_BRON_TITELS[bronId] ?? bronId;

const heeftProfiel = (profiel) => SOV_DOELEN.every((d) => {
  const n = profiel?.[d]?.niveau;
  return Number.isInteger(n) && n >= 0 && n <= 4 && !leesStreef(profiel[d]).fout;
});

/**
 * De selectie voor de verwante clausules. Een Meetbaar bewaart in `selectie` alleen de afvallers; de gekozen
 * clausules staan in `clausules`, met de bronvermelding van Octavian (`bronClausule`).
 */
function selectieVan(meetbaar) {
  if (meetbaar.selectie?.gekozen) return meetbaar.selectie;
  return {
    gekozen: (meetbaar.clausules ?? []).map((c) => ({ id: c.id, titel: c.titel, bron: c.bronClausule })),
    afvallers: meetbaar.selectie?.afvallers ?? [],
  };
}

/**
 * @returns {{ uitkomst: object, reden: null } | { uitkomst: null, reden: string }}
 *   `uitkomst` is die van maakSealEisen. Zonder geldig profiel geen uitkomst maar de reden, geen fout.
 */
export function sealEisenVoor(meetbaar) {
  if (!heeftProfiel(meetbaar?.profiel)) return { uitkomst: null, reden: GEEN_PROFIEL };
  return { uitkomst: maakSealEisen(meetbaar.profiel, { selectie: selectieVan(meetbaar) }), reden: null };
}
