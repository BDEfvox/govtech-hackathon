// Van Document naar Markdown. Regels die met '#### ' beginnen zijn precies de eisen.

import { ERNST, GEEN_BRON, kopregel } from './gemeen.js';

// Tekst uit het dossier mag de opbouw niet veranderen: geen eigen regels, koppen of HTML.
const veilig = (t) => String(t == null ? '' : t).replace(/\s*[\r\n]+\s*/g, ' ').replace(/</g, '&lt;');
const alinea = (t) => veilig(t).replace(/^(\s*)([#>])/, '$1\\$2');
const cel = (t) => veilig(t).replace(/\|/g, '\\|');
const rij = (cellen) => '| ' + cellen.map(cel).join(' | ') + ' |';

const BLOK = {
  kop: (b) => ['### ' + veilig(b.tekst), ''],
  alinea: (b) => [alinea(b.tekst), ''],
  melding: (b) => ['> **' + ERNST[b.ernst] + ':** ' + veilig(b.tekst), ''],
  lijst: (b) => [...b.punten.map((p) => '- ' + veilig(p)), ''],
  tabel: (b) => [rij(b.kolommen), '|' + b.kolommen.map(() => '---').join('|') + '|', ...b.rijen.map(rij), ''],
  eis: ({ eis: e }) => [
    '#### ' + veilig(e.nummer + ' ' + e.titel) + (e.markering ? ' _(' + veilig(e.markering) + ')_' : ''), '',
    ...e.leden.map((l, i) => (i + 1) + '. ' + veilig(l)), '',
    '_Bron: ' + veilig(e.bron || GEEN_BRON) + '_', '',
    'Waarom deze eis geldt: ' + veilig(e.reden), '',
    ...(e.voetnoten.length ? [...e.voetnoten.map((v) => '- ' + veilig(v)), ''] : []),
  ],
};

export function naarMarkdown(document) {
  const regels = ['# ' + veilig(document.titel), '', '**' + document.stempel + '** · ' + veilig(kopregel(document)), ''];
  document.delen.forEach((d) => {
    regels.push('## ' + veilig(d.titel), '');
    d.blokken.forEach((b) => regels.push(...BLOK[b.soort](b)));
  });
  regels.push('---', alinea(document.voetnoot), '');
  return regels.join('\n');
}
