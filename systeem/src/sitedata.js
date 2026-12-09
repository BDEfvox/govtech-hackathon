// Haalt uit de site-globals (CS) alleen op wat het systeem mag gebruiken.
// Velden uit de vertrouwelijke maatregelenbibliotheek worden niet gelezen of doorgegeven.

function schoon(waarde) {
  if (Array.isArray(waarde)) return waarde.map(schoon);
  if (waarde && typeof waarde === 'object') {
    return Object.fromEntries(Object.keys(waarde)
      .filter((k) => !/^maatregelen$|svb|atlas/i.test(k))
      .map((k) => [k, schoon(waarde[k])]));
  }
  return waarde;
}

/**
 * @param {object} CS de global van de site nadat regels.js, tendersoorten.js, sjabloon-teksten.js en sjabloon.js geladen zijn
 * @returns {{ sjabloon: object, artikelen: object[], tendersoorten: {id,label,groep}[], regels: { niveaus: object[], gegevenssoorten: object[] } }}
 */
export function laadSiteData(CS) {
  if (!CS || !CS.sjabloon || typeof CS.sjabloon.eisen !== 'function' || typeof CS.sjabloon.afgevallen !== 'function') {
    throw new Error('Site-data onvolledig: CS.sjabloon.eisen en CS.sjabloon.afgevallen ontbreken. Laad sjabloon.js.');
  }
  const teksten = CS.sjabloonTeksten;
  if (!teksten || !Array.isArray(teksten.artikelen)) throw new Error('Site-data onvolledig: CS.sjabloonTeksten.artikelen ontbreekt. Laad sjabloon-teksten.js.');
  if (!CS.regels || !Array.isArray(CS.regels.niveaus)) throw new Error('Site-data onvolledig: CS.regels.niveaus ontbreekt. Laad regels.js.');
  if (!Array.isArray(CS.tendersoorten)) throw new Error('Site-data onvolledig: CS.tendersoorten ontbreekt. Laad tendersoorten.js.');
  return {
    sjabloon: {
      eisen: (...args) => schoon(CS.sjabloon.eisen(...args)),
      afgevallen: (...args) => schoon(CS.sjabloon.afgevallen(...args)),
    },
    artikelen: schoon(teksten.artikelen),
    tendersoorten: CS.tendersoorten.map((t) => ({ id: t.id, label: t.label, groep: t.groep })),
    regels: {
      niveaus: schoon(CS.regels.niveaus),
      gegevenssoorten: schoon(CS.regels.gegevenssoorten || []),
    },
  };
}
