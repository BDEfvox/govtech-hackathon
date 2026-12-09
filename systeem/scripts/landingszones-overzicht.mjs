// Schrijft docs/landingszones.md uit systeem/data/landingszones.json.
// Gebruik: node scripts/landingszones-overzicht.mjs [zone.json]
//   zonder argument: overzicht van alle soorten landingszones;
//   met argument: toets één eigen zone (JSON met dezelfde velden) en print de uitkomst.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { PROFIELEN, PIJLERS, SEAL_PER_PROFIEL, REGELS, toetsProfiel, hoogsteProfiel, controleerZone } from '../src/landingszones.js';

const hier = (p) => fileURLToPath(new URL(p, import.meta.url));
const data = JSON.parse(readFileSync(hier('../data/landingszones.json'), 'utf8'));
const teken = { ja: 'ja', uitzondering: 'uitz.', nee: 'nee' };

if (process.argv[2]) {
  const zone = JSON.parse(readFileSync(process.argv[2], 'utf8'));
  const fouten = controleerZone(zone, data.eigenschappen);
  if (fouten.length) { console.error(fouten.join('\n')); process.exit(1); }
  console.log(JSON.stringify({ hoogsteProfiel: hoogsteProfiel(zone), toetsing: PROFIELEN.map((p) => toetsProfiel(zone, p)) }, null, 2));
  process.exit(0);
}

const r = [];
r.push('# Landingszones per SVB-profiel (bonus C5)', '');
r.push('Gegenereerd met `node systeem/scripts/landingszones-overzicht.mjs`; niet met de hand bewerken.', '');
r.push(`${data.begrip}`, '');
r.push('Per landingszone toetst het systeem drie pijlers, met regels die elk naar een criterium in de openbare SVB-checklists (concept v0.4) wijzen:', '');
r.push('- **Toestaan**: mag de data daar staan (locatie, rechtsmacht, zeggenschap).');
r.push('- **Landen**: kan de landing zone de workload technisch dragen (sleutels, control plane).');
r.push('- **Leveren**: kan de leverancier het bewijs en de exit leveren (export, audit).', '');
r.push('Deze indeling in drie pijlers is onze werkindeling en moet nog met de SVB worden afgestemd. Profielen stapelen: B bevat A, C bevat A en B. Indicatief geldt A ~ SEAL-2, B ~ SEAL-3, C ~ SEAL-4 (SVB). Geen LLM, geen weging: de uitkomst volgt uit de regels hieronder.', '');
r.push('## Overzicht', '');
r.push('| Zone | Soort | Hoogste profiel | ' + PROFIELEN.map((p) => `${p} (SEAL-${SEAL_PER_PROFIEL[p]}) T/L/L`).join(' | ') + ' |');
r.push('|---|---|---|' + PROFIELEN.map(() => '---').join('|') + '|');
for (const z of data.zones) {
  const cel = PROFIELEN.map((p) => { const t = toetsProfiel(z, p); return PIJLERS.map((q) => teken[t.pijlers[q].uitkomst]).join(' / '); });
  r.push(`| ${z.id} | ${z.naam} | **${hoogsteProfiel(z) ?? 'geen'}** | ${cel.join(' | ')} |`);
}
r.push('', 'T/L/L = Toestaan / Landen / Leveren. "uitz." = alleen met bestuurlijk uitzonderingsbesluit en geaccepteerd restrisico.', '');
r.push('## Waarom een zone een profiel niet haalt', '');
for (const z of data.zones) {
  const h = hoogsteProfiel(z);
  const volgend = PROFIELEN[h ? PROFIELEN.indexOf(h) + 1 : 0];
  if (!volgend) continue;
  const t = toetsProfiel(z, volgend);
  const redenen = PIJLERS.flatMap((q) => t.pijlers[q].redenen.map((x) => `${q}: ${x.reden} (${x.criterium})`));
  r.push(`- **${z.id}** haalt profiel ${volgend} niet: ${redenen.join('; ')}.`);
}
r.push('', '## Regels', '');
r.push('| Profiel | Pijler | Criterium (SVB-checklist) | Eis |', '|---|---|---|---|');
for (const x of REGELS) r.push(`| ${x.profiel} | ${x.pijler} | ${x.criterium} | ${x.eis} |`);
r.push('', '## Let op', '');
r.push('- De eigenschappen per soort zijn typische aannames, geen oordeel over een bepaald product. Voor een concreet aanbod vult de ambtenaar de eigenschappen in op basis van bewijs en toetst met `node systeem/scripts/landingszones-overzicht.mjs eigen-zone.json`.');
r.push('- Het alternatieve landingspad (T4) en de exitstrategie (T1) hangen af van de opdracht, niet van de zone; die toetst de eisenset per opdracht.');
r.push('- Bronnen: SVB-checklists profiel A/B/C en ATLAS v0.7 (begrippenlijst), openbaar in govtechnl/onegov3-inkooptafel, `resources/svb/`. Concept, geen vastgesteld beleid. Geen juridisch advies.');
writeFileSync(hier('../../docs/landingszones.md'), r.join('\n') + '\n');
console.log('docs/landingszones.md geschreven');
