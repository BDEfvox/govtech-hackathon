// Van Document naar CSV: één regel per eis, eerst de gekozen eisen, dan de afgevallen eisen.
// Het bestand begint met een BOM, zodat Excel de accenten goed leest.

const KOLOMMEN = ['id', 'nummer', 'eis', 'status', 'regel_of_markering', 'reden', 'bron', 'tekst'];

// Eén eis is altijd één regel. Een cel die een formule zou worden, krijgt een apostrof ervoor.
function veld(x) {
  let t = String(x == null ? '' : x).replace(/[\r\n]+/g, ' ');
  if (/^[=+\-@\t]/.test(t)) t = "'" + t;
  return /[";,]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t;
}

export function naarCsv(document) {
  const regels = [KOLOMMEN];
  document.delen.forEach((d) => d.blokken.forEach((b) => {
    if (d.soort === 'eisen' && b.soort === 'eis') {
      const e = b.eis;
      regels.push([e.id, e.nummer, e.titel, 'gekozen', e.markering, e.reden, e.bron, e.leden.join(' ')]);
    }
    if (d.soort === 'afgevallen' && b.soort === 'tabel') {
      const kolom = (rij, naam) => rij[b.kolommen.indexOf(naam)];
      b.rijen.forEach((r) => regels.push([kolom(r, 'Id'), '', kolom(r, 'Eis'), 'afgevallen', kolom(r, 'Regel'), kolom(r, 'Reden'), kolom(r, 'Bron'), '']));
    }
  }));
  return '﻿' + regels.map((r) => r.map(veld).join(',')).join('\r\n') + '\r\n';
}
