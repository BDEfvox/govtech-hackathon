// Van Document naar één printbare HTML-pagina zonder externe verwijzingen.
// Kleuren volgen de Rijksoverheid-stijl van de site (Rijksoverheid-vormgeving).

import { stukken, ERNST, GEEN_BRON, kopregel } from './gemeen.js';

const STIJL = `
@page{size:A4;margin:20mm 18mm}
body{font:16px/1.5 "Source Sans 3",Calibri,"Segoe UI",Arial,sans-serif;color:#000;background:#fff;max-width:52rem;margin:2rem auto;padding:0 1rem;overflow-wrap:break-word}
h1,h2,h3,h4{color:#154273;line-height:1.25;break-after:avoid}
h4{margin-bottom:.25rem}
mark{background:#ffe600;color:#000;print-color-adjust:exact;-webkit-print-color-adjust:exact}
.stempel{display:inline-block;border:3px solid;padding:.1rem .75rem;font-weight:700;letter-spacing:.15em;color:#d52b1e}
.definitief .stempel{color:#39870c}
.melding{border-left:4px solid #d52b1e;background:#ffe2da;padding:.4rem .75rem;print-color-adjust:exact;-webkit-print-color-adjust:exact}
.melding--let-op{border-color:#ffb612;background:#fff4df}
.melding--info{border-color:#007bc7;background:#e2eaf7}
.tabelwrap{overflow-x:auto}
table{border-collapse:collapse;width:100%;font-size:.8em}
th,td{border:1px solid #999;padding:.25rem .4rem;text-align:left;vertical-align:top}
th{background:#e6e6e6}
tr{break-inside:avoid}
article{break-inside:avoid;margin:1rem 0}
article ol{margin:.25rem 0}
.klein{color:#535353;font-size:.85em;margin:.25rem 0}
.paginastempel{display:none}
@media print{
  body{margin:0;max-width:none;padding:0;font-size:10.5pt}
  .tabelwrap{overflow:visible}
  .concept .paginastempel{display:block;position:fixed;top:45%;left:0;right:0;text-align:center;transform:rotate(-30deg);font-size:80pt;font-weight:700;color:rgba(213,43,30,.13);pointer-events:none;print-color-adjust:exact;-webkit-print-color-adjust:exact}
}`;

const esc = (t) => String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const metPlekken = (t) => stukken(t).map((s) => (s.plek ? '<mark>' + esc(s.tekst) + '</mark>' : esc(s.tekst))).join('');
const reeks = (tag, items) => items.map((x) => '<' + tag + '>' + x + '</' + tag + '>').join('');

const BLOK = {
  kop: (b) => '<h3>' + esc(b.tekst) + '</h3>',
  alinea: (b) => '<p>' + esc(b.tekst) + '</p>',
  melding: (b) => '<p class="melding melding--' + esc(b.ernst) + '"><strong>' + ERNST[b.ernst] + ':</strong> ' + esc(b.tekst) + '</p>',
  lijst: (b) => '<ul>' + reeks('li', b.punten.map(esc)) + '</ul>',
  tabel: (b) => '<div class="tabelwrap"><table><thead><tr>' + reeks('th', b.kolommen.map(esc)) + '</tr></thead><tbody>' +
    reeks('tr', b.rijen.map((r) => reeks('td', r.map(metPlekken)))) + '</tbody></table></div>',
  eis: ({ eis: e }) => '<article data-eis="' + esc(e.id) + '"><h4>' + esc(e.nummer + ' ' + e.titel) +
    (e.markering ? ' <small>(' + esc(e.markering) + ')</small>' : '') + '</h4><ol>' + reeks('li', e.leden.map(metPlekken)) + '</ol>' +
    '<p class="klein">Bron: ' + esc(e.bron || GEEN_BRON) + '</p><p class="klein">Waarom deze eis geldt: ' + esc(e.reden) + '</p>' +
    (e.voetnoten.length ? '<ul class="klein">' + reeks('li', e.voetnoten.map(esc)) + '</ul>' : '') + '</article>',
};

export function naarHtml(document) {
  return [
    '<!doctype html>',
    '<html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">',
    '<title>' + esc(document.titel) + '</title><style>' + STIJL + '</style></head>',
    '<body class="' + esc(document.status) + '"><div class="paginastempel">' + esc(document.stempel) + '</div>',
    '<h1>' + esc(document.titel) + '</h1>',
    '<p><span class="stempel">' + esc(document.stempel) + '</span> ' + esc(kopregel(document)) + '</p>',
    ...document.delen.map((d) => '<section data-deel="' + esc(d.soort) + '"><h2>' + esc(d.titel) + '</h2>\n' +
      d.blokken.map((b) => BLOK[b.soort](b)).join('\n') + '</section>'),
    '<hr><p class="klein">' + esc(document.voetnoot) + '</p></body></html>',
    '',
  ].join('\n');
}
