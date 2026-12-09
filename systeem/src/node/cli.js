// Trial run without the server: node src/node/cli.js casussen/hilversum-esb.json [--mock] [--uit pad.json]
// Runs the rule streams, then all AI steps (or marks them 'niet gedraaid' without a key),
// prints a summary + the top of the redeneerboom, and writes the full Analyse JSON.
import fs from 'node:fs';
import path from 'node:path';
import { maakAnalyse, voerAiStapUit } from '../analyse.js';
import { maakNodeDeps, SYSTEEM } from './deps.js';

const args = process.argv.slice(2);
const mock = args.includes('--mock');
const uitIdx = args.indexOf('--uit');
if (uitIdx >= 0 && (!args[uitIdx + 1] || args[uitIdx + 1].startsWith('--'))) {
  console.error('Geef na --uit een pad naar het uitvoerbestand op.');
  process.exit(2);
}
const invoerPad = args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--uit');
if (!invoerPad) {
  console.error('Gebruik: npm run proef -- casussen/<casus>.json [--mock] [--uit uitvoer.json]');
  process.exit(2);
}

const deps = maakNodeDeps({ mock });
const invoer = JSON.parse(fs.readFileSync(path.resolve(invoerPad), 'utf8'));
const t0 = Date.now();
let analyse = maakAnalyse(invoer, deps);
const tRegels = Date.now() - t0;
analyse = await voerAiStapUit(analyse, deps, { alles: true });
const tTotaal = Date.now() - t0;

const s = analyse.samenvatting;
const telling = (lijst, sleutel) => lijst.reduce((m, x) => ((m[x[sleutel]] = (m[x[sleutel]] || 0) + 1), m), {});
console.log(`\n=== ${invoer.naam} (${invoer.organisatie || ''}), ${invoer.seal.toUpperCase()} ===`);
console.log(`Status: ${analyse.status}  ·  AI: ${analyse.ai.beschikbaar ? analyse.ai.chatModel + ' + ' + analyse.ai.signaalModel : analyse.ai.reden}`);
console.log(`Tijd: regels ${tRegels} ms, totaal ${tTotaal} ms`);
console.log('Samenvatting:', JSON.stringify(s));
console.log('Per catalogus:', JSON.stringify(telling(analyse.suggesties, 'catalogus')), ' weggelaten:', JSON.stringify(telling(analyse.weggelaten, 'catalogus')));
console.log('Per soort:', JSON.stringify(telling(analyse.suggesties, 'soort')));
console.log('Verificatie:', JSON.stringify(telling(analyse.suggesties.map((x) => ({ v: x.bron ? x.bron.verificatie : 'geen bron' })), 'v')));
const metControles = analyse.suggesties.filter((x) => x.controles && x.controles.length);
console.log(`WET-controles: ${metControles.length} suggesties met waarschuwingen`);
for (const x of metControles.slice(0, 5)) console.log(`  - ${x.id}: ${x.controles.map((c) => c.code).join(', ')}`);
console.log('\nWET:');
for (const w of analyse.wet) console.log(`  [${w.groep}] ${w.titel}: ${w.uitkomst}`);
console.log('\nRedeneerboom (2 niveaus):');
const toon = (k, diepte) => {
  console.log(`${'  '.repeat(diepte + 1)}${k.wie ? `[${k.wie}] ` : ''}${k.label}`);
  if (diepte < 1) for (const c of k.kinderen || []) toon(c, diepte + 1);
};
toon(analyse.boom, 0);

const uit = uitIdx >= 0 ? path.resolve(args[uitIdx + 1]) : path.join(SYSTEEM, 'data', 'proef', `${path.basename(invoerPad, '.json')}${mock ? '-mock' : ''}.json`);
fs.mkdirSync(path.dirname(uit), { recursive: true });
fs.writeFileSync(uit, JSON.stringify(analyse, null, 1));
console.log(`\nVolledige analyse: ${uit}`);
