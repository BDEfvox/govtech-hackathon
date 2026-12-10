#!/usr/bin/env node
// Maakt kern/dist/kern.js: de hele kern als één gewoon script dat `globalThis.Kern` zet.
// Daardoor laadt een scherm de kern met <script src=".../kern/dist/kern.js">, ook als los bestand
// (file://), waar de browser ES-modules weigert. Geen afhankelijkheden.
//
//   node kern/bundel.mjs                 schrijft kern/dist/kern.js
//   node kern/bundel.mjs --controleer    faalt (exitcode 1) als kern/dist/kern.js niet bij is
//   node kern/bundel.mjs --ingang index.js   bundelt de echte kern in plaats van de voorlopige
//
// De ingang is nu voorlopig.js (met de scripts uit site/js ervoor). Zodra de echte kern klaar is,
// wordt de standaard-ingang index.js; schermen merken daar niets van.
//
// Wat de bundelaar begrijpt (en wat modules in kern/ dus mogen gebruiken):
//   import { a, b as c } from './x.js';     import * as X from './x.js';
//   export function f / export async function f / export class C / export const x = …
//   export { a, b as c };    export { a } from './x.js';    export * from './x.js';
// Niet: export default, export let, dynamische import(), kringen tussen modules, en een regel in
// een tekst of commentaar die met `import ` of `export ` begint.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { OUDE_SCRIPTS } from './oude-scripts.js';

const KERN = path.dirname(fileURLToPath(import.meta.url));
const UIT = path.join(KERN, 'dist', 'kern.js');
const args = process.argv.slice(2);
const ingangNaam = args.includes('--ingang') ? args[args.indexOf('--ingang') + 1] : 'voorlopig.js';
const metOudeScripts = ingangNaam === 'voorlopig.js';

const modules = new Map();   // sleutel (pad binnen kern/) -> omgezette broncode
const bezig = new Set();

function sleutel(bestand) { return path.relative(KERN, bestand).split(path.sep).join('/'); }

function zetOm(bestand) {
  const naam = sleutel(bestand);
  if (modules.has(naam)) return naam;
  if (bezig.has(naam)) throw new Error('kring tussen modules bij ' + naam);
  if (naam.startsWith('..')) throw new Error('een module buiten kern/ kan niet in de bundel: ' + naam);
  bezig.add(naam);
  let code = fs.readFileSync(bestand, 'utf8');
  const uitvoer = [];   // regels 'naam: waarde' voor het object dat de module teruggeeft
  const dep = (pad) => zetOm(path.resolve(path.dirname(bestand), pad));
  if (/^export\s+default\b/m.test(code) || /^export\s+let\b/m.test(code) || /\bimport\s*\(\s*['"]\.[^)]*\)\s*(?!\.)/.test(code.replace(/\{import\(/g, ''))) {
    throw new Error(naam + ': export default, export let en dynamische import() kan de bundelaar niet aan');
  }
  // export * from './x.js';
  code = code.replace(/^export\s*\*\s*from\s*['"]([^'"]+)['"];?[ \t]*$/gm, (m, pad) => { uitvoer.push('...__m[' + JSON.stringify(dep(pad)) + ']'); return ''; });
  // export { a, b as c } from './x.js';
  code = code.replace(/^export\s*\{([^}]*)\}\s*from\s*['"]([^'"]+)['"];?[ \t]*$/gm, (m, namen, pad) => {
    const d = dep(pad);
    namen.split(',').map((x) => x.trim()).filter(Boolean).forEach((x) => { const [van, als] = x.split(/\s+as\s+/); uitvoer.push((als || van) + ': __m[' + JSON.stringify(d) + '].' + van); });
    return '';
  });
  // import { a, b as c } from './x.js';   import * as X from './x.js';
  code = code.replace(/^import\s*\{([^}]*)\}\s*from\s*['"]([^'"]+)['"];?[ \t]*$/gm, (m, namen, pad) =>
    'const { ' + namen.split(',').map((x) => x.trim()).filter(Boolean).map((x) => x.replace(/\s+as\s+/, ': ')).join(', ') + ' } = __m[' + JSON.stringify(dep(pad)) + '];');
  code = code.replace(/^import\s*\*\s*as\s+(\w+)\s*from\s*['"]([^'"]+)['"];?[ \t]*$/gm, (m, als, pad) => 'const ' + als + ' = __m[' + JSON.stringify(dep(pad)) + '];');
  code = code.replace(/^import\s*['"]([^'"]+)['"];?[ \t]*$/gm, (m, pad) => { dep(pad); return ''; });
  // export { a, b as c };
  code = code.replace(/^export\s*\{([^}]*)\};?[ \t]*$/gm, (m, namen) => {
    namen.split(',').map((x) => x.trim()).filter(Boolean).forEach((x) => { const [van, als] = x.split(/\s+as\s+/); uitvoer.push((als || van) + ': ' + van); });
    return '';
  });
  // export function f, export async function f, export class C, export const x
  code = code.replace(/^export\s+((?:async\s+)?function\*?\s+|class\s+|const\s+)(\w+)/gm, (m, soort, n) => { uitvoer.push(n + ': ' + n); return soort + n; });
  if (/^(?:import|export)\b/m.test(code)) {
    const regel = code.split('\n').find((r) => /^(?:import|export)\b/.test(r));
    throw new Error(naam + ': deze regel begrijpt de bundelaar niet: ' + regel);
  }
  bezig.delete(naam);
  modules.set(naam, '__m[' + JSON.stringify(naam) + '] = (function () {\n' + code.trimEnd() + '\nreturn { ' + uitvoer.join(', ') + ' };\n})();');
  return naam;
}

const ingang = zetOm(path.join(KERN, ingangNaam));
const delen = [
  '// GEGENEREERD door kern/bundel.mjs uit kern/' + ingangNaam + '. Niet met de hand wijzigen: draai `node kern/bundel.mjs`.',
  '// Zet globalThis.Kern: het publieke oppervlak van de kern (zie kern/index.js).',
];
if (metOudeScripts) {
  delen.push('// Voorlopige kern: hieronder staan eerst de scripts uit site/js waar zij op rust (ze zetten globalThis.CS).');
  OUDE_SCRIPTS.forEach((n) => { delen.push('/* ---- site/js/' + n + '.js ---- */', fs.readFileSync(path.join(KERN, '..', 'site', 'js', n + '.js'), 'utf8').trimEnd()); });
}
delen.push('(function () {', '"use strict";', 'var __m = {};');
for (const [naam, code] of modules) delen.push('/* ---- kern/' + naam + ' ---- */', code);
delen.push('globalThis.Kern = __m[' + JSON.stringify(ingang) + '];', '})();', '');
const tekst = delen.join('\n');

if (args.includes('--controleer')) {
  const staat = fs.existsSync(UIT) ? fs.readFileSync(UIT, 'utf8') : '';
  if (staat !== tekst) { console.error('kern/dist/kern.js is niet bij. Draai: node kern/bundel.mjs'); process.exit(1); }
  console.log('kern/dist/kern.js is bij.');
} else {
  fs.mkdirSync(path.dirname(UIT), { recursive: true });
  fs.writeFileSync(UIT, tekst);
  console.log('geschreven: kern/dist/kern.js (' + Math.round(tekst.length / 1024) + ' kB, ' + modules.size + ' modules, ingang ' + ingangNaam + ')');
}
