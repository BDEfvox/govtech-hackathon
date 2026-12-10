// Maakt sites/wizard/js/bijlagen-data.js: vaste gegevens voor de bijlagen van het rapport (geen logica in de site).
// - C5 landingszones (systeem/src/landingszones.js): welke soort landingszone past per SEAL-niveau.
// - C1 levensvatbaarheid open source (levensvatbaarheid/regels.json): de toetsregels.
// Aanroepen vanuit de repo-root: node sites/wizard/tools/maak_bijlagen.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { zonesVoorSeal } from '../../../systeem/src/landingszones.js';
const lz = JSON.parse(readFileSync('systeem/data/landingszones.json', 'utf8'));
const lv = JSON.parse(readFileSync('levensvatbaarheid/regels.json', 'utf8'));
const zones = {};
for (const s of [2, 3, 4]) {
  zones[s] = zonesVoorSeal(lz.zones, s).map((z) => ({ naam: z.naam, profiel: z.profiel, uitkomst: z.uitkomst,
    reden: Object.values(z.pijlers).flatMap((p) => p.redenen.map((r) => r.reden))[0] || '' }));
}
const data = { landingszones: { toelichting: lz.toelichting, perNiveau: zones },
  levensvatbaarheid: { toelichting: lv.toelichting, regels: lv.regels.map((r) => ({ id: r.id, naam: r.naam, soort: r.soort, waarom: r.waarom })) } };
writeFileSync('sites/wizard/js/bijlagen-data.js', '// GEGENEREERD door sites/wizard/tools/maak_bijlagen.mjs. Niet met de hand wijzigen.\n(function (root) { var CS = root.CS = root.CS || {}; CS.bijlagen = ' + JSON.stringify(data) + '; })(typeof globalThis !== \'undefined\' ? globalThis : this);\n');
console.log('bijlagen-data.js:', Object.values(zones).map((l) => l.filter((z) => z.uitkomst === 'ja').length).join('/'), 'passende zones bij SEAL 2/3/4;', lv.regels.length, 'regels levensvatbaarheid');
