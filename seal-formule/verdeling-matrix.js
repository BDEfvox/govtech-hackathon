#!/usr/bin/env node
// Verdeling van het SEAL-niveau volgens de eigen matrix K x D (versie 2, vloer SEAL-2) over de 7.815 IT-tenders
// van de kalibratie. Vervangt de cijfers van formule v3 (78% SEAL-2, 1,1% SEAL-4) in pitch en documenten.
//
// Werkwijze: per tender de tendersoort uit kalibratie.csv; K en D staan vast per soort (MATRIX-K-D.md hoofdstuk 0).
// Het niveau komt uit dezelfde code als de actieve demo-site: sites/demo/js/matrix.js met sites/demo/js/matrix-regels.js
// (gegenereerd uit seal-formule/kd-per-soort.yaml en matrix-k-d.yaml). Geen taalmodel, geen ruwe tenderteksten nodig.
//
// Let op: dit is het niveau ZONDER kolomkoppen. In de demo kunnen aangevinkte gegevens D alleen verhogen (het zaaksysteem
// gaat met BSN van D2 naar D3). De verdeling is dus een ondergrens: echte tenders komen eerder hoger uit, nooit lager.
//
// Draaien:  node seal-formule/verdeling-matrix.js            (toont de verdeling)
//           node seal-formule/verdeling-matrix.js --schrijf  (schrijft ook seal-formule/verdeling-matrix.md)
'use strict';
const fs = require('fs');
const path = require('path');

const REPO = path.join(__dirname, '..');
global.window = global;
global.CS = global.CS || {};
require(path.join(REPO, 'sites/demo/js/matrix-regels.js'));
require(path.join(REPO, 'sites/demo/js/matrix.js'));
const M = global.CS.matrix;

function velden(regel) {
  const uit = [];
  let cur = '';
  let quote = false;
  for (const c of regel) {
    if (c === '"') quote = !quote;
    else if (c === ',' && !quote) { uit.push(cur); cur = ''; } else cur += c;
  }
  uit.push(cur);
  return uit;
}

const regels = fs.readFileSync(path.join(__dirname, 'kalibratie.csv'), 'utf8').split('\n').filter(Boolean);
const kop = velden(regels[0]);
const iSoort = kop.indexOf('soort');
if (iSoort < 0) throw new Error('kolom soort ontbreekt in kalibratie.csv');

const tel = { eis: { 2: 0, 3: 0, 4: 0 }, streef: { 2: 0, 3: 0, 4: 0 } };
const perSoort = {};
const onbekend = {};
let n = 0;
for (const r of regels.slice(1)) {
  const soort = velden(r)[iSoort];
  const v = M.voorstel({ tender: soort });
  if (!v.soort) onbekend[soort] = (onbekend[soort] || 0) + 1;
  if (v.eis < 2) throw new Error('niveau onder de vloer bij ' + soort);
  tel.eis[v.eis]++;
  tel.streef[v.streef]++;
  const p = perSoort[soort] = perSoort[soort] || { n: 0, K: v.K, D: v.D, eis: v.eis, streef: v.streef };
  p.n++;
  n++;
}

// Per soort (alle soorten in de tabel, zonder weging naar aantal tenders).
const soorten = Object.keys(global.CS.matrixRegels.soorten);
const perTabel = { eis: { 2: 0, 3: 0, 4: 0 }, streef: { 2: 0, 3: 0, 4: 0 } };
for (const s of soorten) {
  const v = M.voorstel({ tender: s });
  perTabel.eis[v.eis]++;
  perTabel.streef[v.streef]++;
}

const pct = (x, totaal) => (100 * x / totaal).toFixed(1).replace('.', ',') + '%';
const getal = (x) => String(x).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const vier = Object.entries(perSoort).filter(([, p]) => p.streef === 4).sort((a, b) => b[1].n - a[1].n);
const eisVier = vier.filter(([, p]) => p.eis === 4);

const regelsUit = [];
regelsUit.push('tenders: ' + n + (Object.keys(onbekend).length ? ', onbekende soorten: ' + JSON.stringify(onbekend) : ''));
for (const k of ['eis', 'streef']) {
  regelsUit.push(k + ': ' + [2, 3, 4].map((l) => 'SEAL-' + l + ' ' + tel[k][l] + ' (' + pct(tel[k][l], n) + ')').join(', '));
}
regelsUit.push('per soort (' + soorten.length + '): eis ' + [2, 3, 4].map((l) => l + ': ' + perTabel.eis[l]).join(', ') +
  '; streef 4: ' + perTabel.streef[4]);
console.log(regelsUit.join('\n'));

if (process.argv.includes('--schrijf')) {
  const md = [];
  md.push('# Verdeling van het SEAL-niveau met de matrix K × D (vloer SEAL-2)');
  md.push('');
  md.push('Gemaakt met `node seal-formule/verdeling-matrix.js --schrijf`. Niet met de hand bewerken.');
  md.push('');
  md.push('**Wat:** het SEAL-niveau dat de eigen matrix K × D (versie 2, `matrix-k-d.yaml`) geeft voor elk van de ' +
    getal(n) + ' IT-tenders uit `kalibratie.csv`. Elke tender heeft daar een tendersoort; K en D staan vast per soort ' +
    '(`kd-per-soort.yaml`, MATRIX-K-D.md hoofdstuk 0). Het niveau komt uit dezelfde code als de actieve demo-site ' +
    '(`sites/demo/js/matrix.js`). Vervangt de cijfers van formule v3 (78% SEAL-2, 1,1% SEAL-4), die nog in oudere teksten staan.');
  md.push('');
  md.push('**Let op:** dit is het niveau zonder kolomkoppen en zonder antwoorden in stap 1. In de demo kunnen aangevinkte ' +
    'gegevens D alleen verhogen (het voorbeeld zaaksysteem gaat met BSN van D2 naar D3, dus van SEAL-2 naar SEAL-3), en ' +
    'de antwoorden over uitval en vervangbaarheid kunnen K en V alleen verhogen. De verdeling is een ondergrens. ' +
    'De standaardwaarden per soort zijn een teamvoorstel; het Kantoor (een concept) zou ze vaststellen.');
  md.push('');
  md.push('## Per tender (' + getal(n) + ')');
  md.push('');
  md.push('| | SEAL-2 | SEAL-3 | SEAL-4 |');
  md.push('|---|---|---|---|');
  md.push('| **Eis** (minimumeis in het contract) | ' + [2, 3, 4].map((l) => getal(tel.eis[l]) + ' (' + pct(tel.eis[l], n) + ')').join(' | ') + ' |');
  md.push('| **Streefniveau** (extra punten bij de gunning) | ' + [2, 3, 4].map((l) => getal(tel.streef[l]) + ' (' + pct(tel.streef[l], n) + ')').join(' | ') + ' |');
  md.push('');
  md.push('- Geen enkele tender komt onder SEAL-2: de vloer geldt altijd.');
  md.push('- SEAL-4 als harde eis: ' + tel.eis[4] + ' tenders (' + eisVier.map(([s, p]) => s + ' ' + p.n).join(', ') +
    '). In deze kalibratie komt elke eis 4 uit D4 (levensgevaar of staatsgeheim); los daarvan kan alleen een wettelijk minimum, aparte invoer die de demo niet doorgeeft, eis 4 geven.');
  const streefVier = vier.filter(([, p]) => p.eis === 3);
  md.push('- SEAL-4 als streefniveau (eis 3, extra punten voor 4): ' + streefVier.reduce((t, [, p]) => t + p.n, 0) +
    ' tenders in ' + streefVier.length + ' soorten. Samen met de ' + tel.eis[4] + ' tenders met eis 4 hebben ' +
    tel.streef[4] + ' tenders streefniveau 4.');
  md.push('');
  md.push('## Per soort (' + soorten.length + ' soorten in de tabel, niet gewogen)');
  md.push('');
  md.push('Eis SEAL-2: ' + perTabel.eis[2] + ', SEAL-3: ' + perTabel.eis[3] + ', SEAL-4: ' + perTabel.eis[4] +
    '. Streefniveau 4: ' + perTabel.streef[4] + ' soorten.');
  md.push('');
  md.push('## Soorten met streefniveau 4 in de kalibratie');
  md.push('');
  md.push('| Soort | Tenders | K | D | Eis | Streef |');
  md.push('|---|---|---|---|---|---|');
  for (const [s, p] of vier) md.push('| ' + s + ' | ' + p.n + ' | K' + p.K + ' | D' + p.D + ' | ' + p.eis + ' | ' + p.streef + ' |');
  md.push('');
  md.push('## Vergelijking met formule v3');
  md.push('');
  md.push('Formule v3 gaf op dezelfde tenders als streefniveau: SEAL-1 6,1%, SEAL-2 77,6%, SEAL-3 15,2%, SEAL-4 1,1% ' +
    '(`rapport-v3.md`). De matrix kent geen SEAL-0 of SEAL-1 meer (ondergrens ATLAS/SVB), en in het automatische tendervoorstel ' +
    'komt SEAL-4 als harde eis alleen uit D4. Het beeld blijft: de meeste ICT-inkoop op 2, een staart op 3, en 4 alleen waar het moet.');
  md.push('');
  md.push('Nog open: in `kern/gegevens/correcties.yaml` staan correcties op K en D (bijvoorbeeld ict-zaak en ict-m365 naar D3) ' +
    'die nog niet in `kd-per-soort.yaml` en de demo zitten. Met die correcties (eenmalig nagerekend op 10 december) wordt het: eis SEAL-2 73,5%, SEAL-3 26,4%, ' +
    'SEAL-4 0,1%; streefniveau 4 bij 8,2%. De zes voorbeelden van de demo veranderen daar niet door.');
  md.push('');
  fs.writeFileSync(path.join(__dirname, 'verdeling-matrix.md'), md.join('\n'));
  console.log('geschreven: seal-formule/verdeling-matrix.md');
}
