// Metis-kansen per SEAL-eis lezen uit een opname (scripts/seal-metis-proef.mjs), voor de pagina.
// Pure functies zonder imports, zodat de tests ze in Node draaien. De huidige regelsVersie geeft de pagina mee
// (uit de uitvoer van maakSealEisen). Een opname bij een andere versie is verouderd: dan komen er geen kansen terug.

export const SEAL_METIS_OPNAME_VERSIE = 'proeflab-seal-metis-1';

export const sealMetisUrl = (casusId) => new URL(`./seal-metis-${casusId}.json`, import.meta.url).href;

const uitslag = (status, reden = null, extra = {}) => ({ status, reden, ...extra });

/** Is deze opname bruikbaar bij deze regeltabel? → { status: 'ok' | 'ontbreekt' | 'verouderd' | 'fout', reden } */
export function controleerSealMetis(opname, { regelsVersie } = {}) {
  if (!opname) return uitslag('ontbreekt', 'Er is geen Metis-opname voor deze casus.');
  if (opname.versie !== SEAL_METIS_OPNAME_VERSIE || !opname.eisen || typeof opname.eisen !== 'object') {
    return uitslag('fout', `Onleesbare Metis-opname (versie ${String(opname.versie)}).`);
  }
  if (!regelsVersie) return uitslag('fout', 'De huidige versie van de regeltabel ontbreekt; de opname is niet te controleren.');
  if (opname.regelsVersie !== regelsVersie) {
    return uitslag('verouderd', `De Metis-opname hoort bij regeltabel ${opname.regelsVersie}; de huidige is ${regelsVersie}. Draai Metis opnieuw.`);
  }
  return uitslag('ok');
}

/**
 * Het Metis-blok van één SEAL-eis. Geef `eis` mee om ook te controleren dat de opname over hetzelfde niveau en dezelfde
 * vorm gaat (na een gewijzigd profiel houdt een eis hetzelfde id maar niet hetzelfde niveau).
 * → { status, reden, mock, metis } ; metis is null bij elke status behalve 'ok'.
 */
export function metisVoorEis(opname, eisId, { regelsVersie, eis = null } = {}) {
  const mock = opname?.mock === true;
  const geen = (status, reden) => ({ status, reden, mock, metis: null });
  const c = controleerSealMetis(opname, { regelsVersie });
  if (c.status !== 'ok') return geen(c.status, c.reden);
  const metis = Object.hasOwn(opname.eisen, eisId) ? opname.eisen[eisId] : null;
  if (!metis) return geen('ontbreekt', 'Metis heeft deze eis niet beoordeeld.');
  const k = metis.koppeling;
  if (eis && k && (k.gekozen !== eis.niveau || k.sealNiveau !== (eis.anker?.seal ?? eis.sealNiveau))) {
    return geen('verouderd', `Metis beoordeelde niveau ${k.gekozen} bij SEAL-${k.sealNiveau}; deze eis is nu anders. Draai Metis opnieuw.`);
  }
  return { status: 'ok', reden: null, mock, metis };
}

/**
 * Haalt de opname van een casus op. Een ontbrekend bestand (404) is geen fout. Gooit nooit.
 * `haal` is fetch (of een namaak in de test). → { status, reden, opname } ; opname is null als ze niet te lezen is.
 */
export async function laadSealMetis(casusId, haal, { regelsVersie } = {}) {
  try {
    const antwoord = await haal(sealMetisUrl(casusId));
    if (antwoord.status === 404) return { ...controleerSealMetis(null), opname: null };
    if (!antwoord.ok) return uitslag('fout', `De Metis-opname kon niet worden geladen (${antwoord.status}).`, { opname: null });
    const opname = await antwoord.json();
    if (opname?.casusId !== casusId) return uitslag('fout', `De Metis-opname hoort bij casus ${String(opname?.casusId)}.`, { opname: null });
    return { ...controleerSealMetis(opname, { regelsVersie }), opname };
  } catch (e) {
    return uitslag('fout', e?.message ?? String(e), { opname: null });
  }
}
