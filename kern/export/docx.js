// Van Document naar een Word-bestand, zonder afhankelijkheden. De stijl 'Artikel' staat alleen op
// de kop van een eis. Open plekken zijn geel; de stempel staat in de koptekst van elke pagina.
// De volgorde van elementen binnen pPr, rPr en tblPr volgt het schema: Word weigert een andere.

import { stukken, ERNST, GEEN_BRON, kopregel } from './gemeen.js';
import { maakZip } from './zip.js';

const BLAUW = '154273', ROOD = 'D52B1E', GROEN = '39870C', GRIJS = '535353';
const TEKSTBREEDTE = 9638;   // A4 met marges van 2 cm, in twintigste punten
const NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
const XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
const WORD = 'application/vnd.openxmlformats-officedocument.wordprocessingml.';
const RELATIE = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/';

// Tekens die niet in XML 1.0 mogen, maken het bestand onleesbaar.
const esc = (t) => String(t == null ? '' : t)
  .replace(/[^\t\n\r -퟿-�\u{10000}-\u{10FFFF}]/gu, '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function run(tekst, rPr = '') {
  const inhoud = String(tekst).split(/\r\n|\r|\n/).map((r) => '<w:t xml:space="preserve">' + esc(r) + '</w:t>').join('<w:br/>');
  return '<w:r>' + (rPr ? '<w:rPr>' + rPr + '</w:rPr>' : '') + inhoud + '</w:r>';
}
const runs = (tekst) => stukken(tekst).map((s) => run(s.tekst, s.plek ? '<w:highlight w:val="yellow"/>' : '')).join('');
const p = (stijl, inhoud) => '<w:p><w:pPr><w:pStyle w:val="' + stijl + '"/></w:pPr>' + inhoud + '</w:p>';
const tekstP = (stijl, tekst) => p(stijl, runs(tekst));

// Kolommen met meer tekst worden breder; het langste korte woord (zoals een regel-id) past op één regel.
function breedtes(kolommen, rijen) {
  const gewicht = kolommen.map((k, i) => {
    const cellen = rijen.map((r) => String(r[i]));
    const woord = Math.max(...[k, ...cellen].flatMap((c) => c.split(/\s+/)).map((w) => w.length));
    const gemiddeld = cellen.reduce((t, c) => t + c.length, 0) / (cellen.length || 1);
    return Math.max(Math.min(woord + 2, 16), Math.min(60, gemiddeld));
  });
  const som = gewicht.reduce((a, b) => a + b, 0);
  return gewicht.map((g) => Math.floor((TEKSTBREEDTE * g) / som));
}

function tabel(kolommen, rijen) {
  const b = breedtes(kolommen, rijen);
  const rij = (cellen, kopRij) => '<w:tr>' + (kopRij ? '<w:trPr><w:tblHeader/></w:trPr>' : '') + cellen.map((c, i) =>
    '<w:tc><w:tcPr><w:tcW w:w="' + b[i] + '" w:type="dxa"/>' + (kopRij ? '<w:shd w:val="clear" w:color="auto" w:fill="E6E6E6"/>' : '') +
    '</w:tcPr>' + tekstP(kopRij ? 'Celkop' : 'Cel', c) + '</w:tc>').join('') + '</w:tr>';
  const randen = ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map((r) => '<w:' + r + ' w:val="single" w:sz="4" w:space="0" w:color="999999"/>').join('');
  return '<w:tbl><w:tblPr><w:tblW w:w="5000" w:type="pct"/><w:tblBorders>' + randen + '</w:tblBorders></w:tblPr>' +
    '<w:tblGrid>' + b.map((w) => '<w:gridCol w:w="' + w + '"/>').join('') + '</w:tblGrid>' +
    rij(kolommen, true) + rijen.map((r) => rij(r, false)).join('') + '</w:tbl>' + p('Normal', '');
}

const BLOK = {
  kop: (b) => tekstP('Heading2', b.tekst),
  alinea: (b) => tekstP('Normal', b.tekst),
  melding: (b) => p('Melding', run(ERNST[b.ernst] + ': ', '<w:b/>') + runs(b.tekst)),
  lijst: (b) => b.punten.map((punt) => tekstP('Punt', '• ' + punt)).join(''),
  tabel: (b) => tabel(b.kolommen, b.rijen),
  eis: ({ eis: e }) => p('Artikel', run(e.nummer + ' ' + e.titel) +
      (e.markering ? run(' (' + e.markering + ')', '<w:b w:val="0"/><w:i/><w:color w:val="' + ROOD + '"/>') : '')) +
    e.leden.map((lid, i) => p('Lid', run(e.nummer + '.' + (i + 1) + ' ') + runs(lid))).join('') +
    tekstP('Klein', 'Bron: ' + (e.bron || GEEN_BRON)) +
    tekstP('Klein', 'Waarom deze eis geldt: ' + e.reden) +
    e.voetnoten.map((v) => tekstP('Klein', v)).join(''),
};

function stijl(id, naam, pPr, rPr) {
  return '<w:style w:type="paragraph" w:styleId="' + id + '"' + (id === 'Normal' ? ' w:default="1"' : '') + '><w:name w:val="' + naam + '"/>' +
    (id === 'Normal' ? '' : '<w:basedOn w:val="Normal"/><w:next w:val="Normal"/>') + '<w:qFormat/>' +
    (pPr ? '<w:pPr>' + pPr + '</w:pPr>' : '') + (rPr ? '<w:rPr>' + rPr + '</w:rPr>' : '') + '</w:style>';
}
const kleur = (k, sz) => '<w:color w:val="' + k + '"/><w:sz w:val="' + sz + '"/>';
const ruimte = (voor, na) => '<w:spacing w:before="' + voor + '" w:after="' + na + '"/>';
const niveau = (n) => '<w:outlineLvl w:val="' + n + '"/>';

function stijlen() {
  return XML + '<w:styles ' + NS + '><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/>' +
    '<w:sz w:val="21"/><w:lang w:val="nl-NL"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr>' + ruimte(0, 120) + '</w:pPr></w:pPrDefault></w:docDefaults>' +
    stijl('Normal', 'Normal', '', '') +
    stijl('Title', 'Title', ruimte(0, 120), '<w:b/>' + kleur(BLAUW, 40)) +
    stijl('Heading1', 'heading 1', '<w:keepNext/>' + ruimte(360, 160) + niveau(0), '<w:b/>' + kleur(BLAUW, 30)) +
    stijl('Heading2', 'heading 2', '<w:keepNext/>' + ruimte(240, 120) + niveau(1), '<w:b/>' + kleur(BLAUW, 25)) +
    stijl('Artikel', 'Artikel', '<w:keepNext/>' + ruimte(200, 80) + niveau(2), '<w:b/>' + kleur(BLAUW, 22)) +
    stijl('Lid', 'Lid', ruimte(0, 80) + '<w:ind w:left="567" w:hanging="567"/>', '') +
    stijl('Punt', 'Punt', ruimte(0, 60) + '<w:ind w:left="284" w:hanging="284"/>', '') +
    stijl('Klein', 'Klein', ruimte(0, 40) + '<w:ind w:left="567"/>', kleur(GRIJS, 17)) +
    stijl('Cel', 'Tabelcel', ruimte(0, 0), '<w:sz w:val="16"/>') +
    stijl('Celkop', 'Tabelkop', ruimte(0, 0), '<w:b/><w:sz w:val="16"/>') +
    stijl('Melding', 'Melding', '<w:pBdr><w:left w:val="single" w:sz="24" w:space="8" w:color="' + ROOD + '"/></w:pBdr><w:ind w:left="227"/>', '') +
    stijl('Stempel', 'Stempel', '<w:jc w:val="right"/>', '<w:b/><w:color w:val="' + ROOD + '"/><w:spacing w:val="40"/><w:sz w:val="28"/>') +
    stijl('Voettekst', 'Voettekst', ruimte(0, 0), kleur(GRIJS, 15)) +
    '</w:styles>';
}

const overzicht = (delen) => XML + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
  '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>' +
  delen.map(([pad, soort]) => '<Override PartName="/' + pad + '" ContentType="' + WORD + soort + '+xml"/>').join('') + '</Types>';
const relaties = (lijst) => XML + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
  lijst.map(([id, soort, doel]) => '<Relationship Id="' + id + '" Type="' + RELATIE + soort + '" Target="' + doel + '"/>').join('') + '</Relationships>';

/** @returns {Uint8Array} */
export function naarDocx(document) {
  const stempelkleur = document.status === 'definitief' ? '<w:color w:val="' + GROEN + '"/>' : '';
  const romp = tekstP('Title', document.titel) +
    p('Normal', run(document.stempel, '<w:b/>') + run(' · ' + kopregel(document))) +
    document.delen.map((d) => tekstP('Heading1', d.titel) + d.blokken.map((b) => BLOK[b.soort](b)).join('')).join('') +
    tekstP('Voettekst', document.voetnoot);
  const pagina = '<w:sectPr><w:headerReference w:type="default" r:id="rId2"/><w:footerReference w:type="default" r:id="rId3"/>' +
    '<w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="567" w:footer="567" w:gutter="0"/></w:sectPr>';
  return maakZip([
    ['[Content_Types].xml', overzicht([['word/document.xml', 'document.main'], ['word/styles.xml', 'styles'], ['word/header1.xml', 'header'], ['word/footer1.xml', 'footer']])],
    ['_rels/.rels', relaties([['rId1', 'officeDocument', 'word/document.xml']])],
    ['word/_rels/document.xml.rels', relaties([['rId1', 'styles', 'styles.xml'], ['rId2', 'header', 'header1.xml'], ['rId3', 'footer', 'footer1.xml']])],
    ['word/document.xml', XML + '<w:document ' + NS + '><w:body>' + romp + pagina + '</w:body></w:document>'],
    ['word/styles.xml', stijlen()],
    ['word/header1.xml', XML + '<w:hdr ' + NS + '>' + p('Stempel', run(document.stempel, stempelkleur)) + '</w:hdr>'],
    ['word/footer1.xml', XML + '<w:ftr ' + NS + '>' + tekstP('Voettekst', kopregel(document) + ' · concept, geen juridisch advies') +
      '<w:p><w:pPr><w:pStyle w:val="Voettekst"/><w:jc w:val="right"/></w:pPr><w:fldSimple w:instr=" PAGE ">' + run('1') + '</w:fldSimple></w:p></w:ftr>'],
  ]);
}
