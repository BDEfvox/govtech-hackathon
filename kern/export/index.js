// Van Document naar bestand. Leest alleen het Document: geen dossier, geen bundel. Daardoor kan
// geen enkele vorm iets anders tonen of anders tellen dan het scherm.

import { KernFout } from '../fout.js';
import { naarMarkdown } from './markdown.js';
import { naarCsv } from './csv.js';
import { naarHtml } from './html.js';
import { naarDocx } from './docx.js';

const VORMEN = {
  markdown: ['md', 'text/markdown', naarMarkdown],
  csv: ['csv', 'text/csv', naarCsv],
  html: ['html', 'text/html', naarHtml],
  docx: ['docx', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', naarDocx],
  json: ['json', 'application/json', (document) => JSON.stringify(document, null, 2)],
};

const naamVan = (titel) => String(titel).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'eisenset';

/**
 * @param {import('../typen.js').Document} document
 * @param {'markdown'|'csv'|'html'|'docx'|'json'} vorm
 * @returns {import('../typen.js').Bestand}
 */
export function exporteer(document, vorm) {
  if (!Object.prototype.hasOwnProperty.call(VORMEN, vorm)) throw new KernFout('vorm-onbekend', 'Onbekende exportvorm: ' + vorm);
  const [extensie, mime, maak] = VORMEN[vorm];
  return { naam: naamVan(document.titel) + (document.status === 'definitief' ? '' : '-concept') + '.' + extensie, mime, inhoud: maak(document) };
}
