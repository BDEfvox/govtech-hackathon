// Wat het document en de bestandsvormen delen: open plekken herkennen, datums en vaste teksten.

// Een open plek zoals hij in de tekst van een eis staat. De haakjes laten `split` de plek bewaren.
const PLEK = /(\[INVULLEN:[^\]]*\])/;

/** Knipt tekst in gewone stukken en open plekken, zodat een weergave de plekken kan markeren. */
export function stukken(tekst) {
  return String(tekst).split(PLEK).map((t, i) => ({ tekst: t, plek: i % 2 === 1 })).filter((s) => s.tekst);
}

/** '2026-12-10T09:30:00.000Z' wordt '10-12-2026 09:30 UTC'. De kern rekent geen tijdzones om. */
export function datumNl(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}:\d{2}).*?(Z)?$)?/.exec(String(iso));
  return m ? m[3] + '-' + m[2] + '-' + m[1] + (m[4] ? ' ' + m[4] + (m[5] ? ' UTC' : '') : '') : String(iso);
}

export const ERNST = { blokkeert: 'Houdt definitief tegen', 'let-op': 'Let op', info: 'Ter informatie' };
export const GEEN_BRON = 'geen bron opgegeven';

export function kopregel(document) {
  return 'kenmerk ' + document.kenmerk + (document.datum ? ' · ' + datumNl(document.datum) : '');
}
