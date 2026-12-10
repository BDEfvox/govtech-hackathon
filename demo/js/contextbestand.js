// Context en richtlijnen uit een bestand (wens Octavian 10 dec): Word (.docx) of tekst (.txt, .md).
// Alles gebeurt in de browser; het bestand verlaat de computer niet. Alleen de tekst wordt bewaard.
(function (root) {
  var CS = root.CS = root.CS || {};
  function u16(b, i) { return b[i] | (b[i + 1] << 8); }
  function u32(b, i) { return (b[i] | (b[i + 1] << 8) | (b[i + 2] << 16) | (b[i + 3] << 24)) >>> 0; }
  async function inflate(bytes) {
    var ds = new DecompressionStream('deflate-raw');
    var uit = new Response(new Blob([bytes]).stream().pipeThrough(ds));
    return new Uint8Array(await uit.arrayBuffer());
  }
  // Zoek één onderdeel in een zip (docx) via de centrale map.
  async function zipOnderdeel(b, naam) {
    var eocd = -1;
    for (var i = b.length - 22; i >= Math.max(0, b.length - 66000); i--) { if (u32(b, i) === 0x06054b50) { eocd = i; break; } }
    if (eocd < 0) throw new Error('Dit is geen geldig Word-bestand (.docx).');
    var n = u16(b, eocd + 10), p = u32(b, eocd + 16);
    for (var k = 0; k < n; k++) {
      if (u32(b, p) !== 0x02014b50) break;
      var methode = u16(b, p + 10), comp = u32(b, p + 20), ln = u16(b, p + 28), lx = u16(b, p + 30), lc = u16(b, p + 32), lok = u32(b, p + 42);
      var nm = new TextDecoder().decode(b.subarray(p + 46, p + 46 + ln));
      if (nm === naam) {
        var start = lok + 30 + u16(b, lok + 26) + u16(b, lok + 28), data = b.subarray(start, start + comp);
        return methode === 0 ? data : inflate(data);
      }
      p += 46 + ln + lx + lc;
    }
    throw new Error('In dit bestand staat geen Word-tekst.');
  }
  function xmlNaarTekst(xml) {
    function ont(t) { return t.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&'); }
    return xml.split(/<\/w:p>/).map(function (par) {
      var m, uit = '', re = /<w:t(?:\s[^>]*)?>([^<]*)<\/w:t>|<w:tab\/>|<w:br\/>/g;
      while ((m = re.exec(par))) uit += m[1] != null ? ont(m[1]) : (m[0] === '<w:tab/>' ? '\t' : '\n');
      return uit.trim();
    }).filter(Boolean).join('\n');
  }
  async function leesTekst(bestand) {
    var naam = String(bestand && bestand.name || '').toLowerCase();
    if (/\.(txt|md)$/.test(naam)) return (await bestand.text()).trim();
    if (/\.doc$/.test(naam)) throw new Error('Oude Word-bestanden (.doc) kunnen wij niet lezen. Sla het op als .docx en probeer opnieuw.');
    if (!/\.docx$/.test(naam)) throw new Error('Kies een Word-bestand (.docx) of een tekstbestand (.txt).');
    if (typeof DecompressionStream === 'undefined') throw new Error('Uw browser kan dit Word-bestand niet uitpakken. Plak de tekst in het vak.');
    var b = new Uint8Array(await bestand.arrayBuffer());
    return xmlNaarTekst(new TextDecoder().decode(await zipOnderdeel(b, 'word/document.xml')));
  }
  CS.contextBestand = { leesTekst: leesTekst, xmlNaarTekst: xmlNaarTekst };
  if (typeof module !== 'undefined' && module.exports) module.exports = CS.contextBestand;
})(typeof globalThis !== 'undefined' ? globalThis : this);
