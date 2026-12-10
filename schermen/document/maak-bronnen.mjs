#!/usr/bin/env node
// Maakt schermen/document/bronnen.js uit het bestaande openbare corpus (systeem/data/corpus.json).
// De kern vraagt de aanroeper om de bronnen aan te leveren (Kern.maakMeetbaar, `middelen.bronnen`).
// Een los bestand (file://) kan geen JSON ophalen, dus staat het corpus hier als gewoon script.
// Dit script verandert niets aan de inhoud: zelfde bronnen, zelfde passages, zelfde vindplaatsen.
//
//   node schermen/document/maak-bronnen.mjs

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HIER = path.dirname(fileURLToPath(import.meta.url));
const corpus = JSON.parse(fs.readFileSync(path.join(HIER, '..', '..', 'systeem', 'data', 'corpus.json'), 'utf8'));
const bronnen = corpus.bronnen.map((b) => ({
  id: b.id, titel: b.titel, soort: b.soort,
  passages: corpus.passages.filter((p) => p.bronId === b.id).map((p) => ({ plaats: p.plaats || '', tekst: p.tekst })),
}));
const kop = '// Gemaakt door maak-bronnen.mjs uit systeem/data/corpus.json (gebouwd ' + corpus.gebouwd + '). Niet met de hand wijzigen.\n' +
  '// ' + bronnen.length + ' openbare bronnen, ' + corpus.passages.length + ' passages. Wordt pas geladen als iemand "Zoek in de bronnen" kiest.\n';
fs.writeFileSync(path.join(HIER, 'bronnen.js'), kop + 'window.DocumentBronnen = ' + JSON.stringify(bronnen) + ';\n');
console.log('bronnen.js: ' + bronnen.length + ' bronnen, ' + corpus.passages.length + ' passages');
