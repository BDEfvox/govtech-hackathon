// Een zip zonder compressie, genoeg voor een Word-bestand. Vaste datum (1-1-1980): geen klok,
// dus dezelfde inhoud geeft dezelfde bytes.

const CRC_TABEL = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

export function crc32(bytes) {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) c = CRC_TABEL[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

const DATUM = 0x21;      // 1980-01-01 in DOS-vorm
const UTF8 = 0x0800;     // vlag: bestandsnamen zijn UTF-8

// Een kop van een zip-record: elk paar is [aantal bytes, waarde], alles little-endian.
function kop(velden) {
  const uit = new Uint8Array(velden.reduce((t, [n]) => t + n, 0));
  const zicht = new DataView(uit.buffer);
  let plek = 0;
  velden.forEach(([n, waarde]) => {
    if (n === 2) zicht.setUint16(plek, waarde, true); else zicht.setUint32(plek, waarde, true);
    plek += n;
  });
  return uit;
}

function plak(delen) {
  const uit = new Uint8Array(delen.reduce((t, d) => t + d.length, 0));
  let plek = 0;
  delen.forEach((d) => { uit.set(d, plek); plek += d.length; });
  return uit;
}

/**
 * @param {[string, string][]} bestanden  Paren [pad in de zip, tekst]; de tekst wordt UTF-8.
 * @returns {Uint8Array}
 */
export function maakZip(bestanden) {
  const codeer = new TextEncoder();
  const lokaal = [], register = [];
  let begin = 0;
  bestanden.forEach(([pad, tekst]) => {
    const naam = codeer.encode(pad), inhoud = codeer.encode(tekst);
    // Versie, vlag, methode 0 (opslaan), tijd, datum, crc, grootte (twee keer), lengte van naam en extra.
    const gedeeld = [[2, 20], [2, UTF8], [2, 0], [2, 0], [2, DATUM], [4, crc32(inhoud)], [4, inhoud.length], [4, inhoud.length], [2, naam.length], [2, 0]];
    lokaal.push(kop([[4, 0x04034b50], ...gedeeld]), naam, inhoud);
    register.push(kop([[4, 0x02014b50], [2, 20], ...gedeeld, [2, 0], [2, 0], [2, 0], [4, 0], [4, begin]]), naam);
    begin += 30 + naam.length + inhoud.length;
  });
  const grootte = register.reduce((t, d) => t + d.length, 0);
  const slot = kop([[4, 0x06054b50], [2, 0], [2, 0], [2, bestanden.length], [2, bestanden.length], [4, grootte], [4, begin], [2, 0]]);
  return plak([...lokaal, ...register, slot]);
}
