// Het verschil tussen twee standen van een dossier, voor "wat veranderde er door mijn antwoord".
// Een zuivere vergelijking van wat in beide dossiers staat; er wordt niets opnieuw uitgerekend.
// Concept, opgesteld met hulp van AI; geen juridisch advies.

/** @typedef {import('./typen.js').Dossier} Dossier */
/** @typedef {import('./typen.js').Verschil} Verschil */

const aantal = (n, een, meer) => n + ' ' + (n === 1 ? een : meer);

/**
 * @param {Dossier} voor
 * @param {Dossier} na
 * @returns {Verschil}
 */
export function verschil(voor, na) {
  const gekozen = (d) => d.eisen.filter((e) => e.status === 'gekozen');
  const inVoor = new Set(gekozen(voor).map((e) => e.id)), inNa = new Set(gekozen(na).map((e) => e.id));
  const kort = (e) => ({ id: e.id, titel: e.titel });
  const erbij = gekozen(na).filter((e) => !inVoor.has(e.id)).map(kort), eraf = gekozen(voor).filter((e) => !inNa.has(e.id)).map(kort);

  const stand = (d) => ({ K: d.niveau.K, D: d.niveau.D, eis: d.niveau.eis, streef: d.niveau.streef, geldend: d.niveau.geldend, voorlopig: !!d.niveau.voorlopig });
  const van = stand(voor), naar = stand(na);
  const niveauAnders = van.eis !== naar.eis || van.streef !== naar.streef || van.geldend !== naar.geldend;

  const sleutel = (r) => r.code + '|' + r.tekst, redenen = (d) => d.poort.redenen.filter((r) => r.blokkeert);
  const rVoor = new Set(redenen(voor).map(sleutel)), rNa = new Set(redenen(na).map(sleutel));
  const reden = (r) => ({ code: r.code, tekst: r.tekst });

  const delen = [];
  if (van.geldend !== naar.geldend) delen.push('Het niveau ging van ' + van.geldend + ' naar ' + naar.geldend);
  else if (van.streef !== naar.streef) delen.push('Het streefniveau ging van ' + van.streef + ' naar ' + naar.streef);
  if (erbij.length || eraf.length) delen.push([erbij.length ? aantal(erbij.length, 'eis', 'eisen') + ' erbij' : '', eraf.length ? aantal(eraf.length, 'eis', 'eisen') + ' eraf' : ''].filter(Boolean).join(', '));
  if (!voor.poort.mag && na.poort.mag) delen.push('het dossier kan nu definitief worden');
  if (voor.poort.mag && !na.poort.mag) delen.push('het dossier kan niet meer definitief worden');
  const zin = delen.length ? delen.join('; ').replace(/^./, (c) => c.toUpperCase()) + '.' : 'Niveau en eisen bleven gelijk.';

  return {
    gewijzigd: niveauAnders || erbij.length > 0 || eraf.length > 0 || voor.poort.mag !== na.poort.mag || [...rVoor].some((s) => !rNa.has(s)) || [...rNa].some((s) => !rVoor.has(s)),
    niveau: { van, naar, gewijzigd: niveauAnders },
    eisen: { erbij, eraf },
    poort: { mag: { van: voor.poort.mag, naar: na.poort.mag }, aanZet: { van: voor.poort.aanZet || null, naar: na.poort.aanZet || null },
      erbij: redenen(na).filter((r) => !rVoor.has(sleutel(r))).map(reden), eraf: redenen(voor).filter((r) => !rNa.has(sleutel(r))).map(reden) },
    zin,
  };
}
