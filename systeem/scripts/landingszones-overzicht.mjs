// Schrijft docs/landingszones.md uit systeem/data/landingszones.json.
// Gebruik: node scripts/landingszones-overzicht.mjs [zone.json]
//   zonder argument: overzicht van alle soorten landingszones;
//   met argument: toets één eigen zone (JSON met dezelfde velden) en print de uitkomst.
import { writeFileSync } from 'node:fs';
import path from 'node:path';
import { PROFIELEN, PIJLERS, SEAL_PER_PROFIEL, REGELS, toetsProfiel, hoogsteProfiel, controleerZone } from '../src/landingszones.js';
import { REPO, leesJson } from './kern.mjs';

const data = leesJson('data/landingszones.json');
const teken = { ja: 'ja', uitzondering: 'uitz.', nee: 'nee' };

if (process.argv[2]) {
  const zone = leesJson(path.resolve(process.argv[2]));
  const fouten = controleerZone(zone, data.eigenschappen);
  if (fouten.length) { console.error(fouten.join('\n')); process.exit(1); }
  console.log(JSON.stringify({ hoogsteProfiel: hoogsteProfiel(zone), toetsing: PROFIELEN.map((p) => toetsProfiel(zone, p)) }, null, 2));
  process.exit(0);
}

const r = [
  '# Landingszones per SVB-profiel (bonus C5)', '',
  'Gegenereerd met `node systeem/scripts/landingszones-overzicht.mjs`; niet met de hand bewerken.', '',
  data.begrip, '',
  'Per landingszone toetst het systeem drie pijlers, met regels die elk naar een criterium in de openbare SVB-checklists (concept v0.4) wijzen:', '',
  '- **Toestaan**: mag de data daar staan (locatie, rechtsmacht, zeggenschap).',
  '- **Landen**: kan de landing zone de workload technisch dragen (sleutels, control plane).',
  '- **Leveren**: kan de leverancier het bewijs en de exit leveren (export, audit).', '',
  'Deze indeling in drie pijlers is onze werkindeling en moet nog met de SVB worden afgestemd. Profielen stapelen: B bevat A, C bevat A en B. Indicatief geldt A ~ SEAL-2, B ~ SEAL-3, C ~ SEAL-4 (SVB). Geen LLM, geen weging: de uitkomst volgt uit de regels hieronder.', '',
  '## Overzicht', '',
];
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
r.push(
  '', '## Let op', '',
  '- De eigenschappen per soort zijn typische aannames, geen oordeel over een bepaald product. Voor een concreet aanbod vult de ambtenaar de eigenschappen in op basis van bewijs en toetst met `node systeem/scripts/landingszones-overzicht.mjs eigen-zone.json`.',
  '- Het alternatieve landingspad (T4) en de exitstrategie (T1) hangen af van de opdracht, niet van de zone; die toetst de eisenset per opdracht.',
  '- Bronnen: SVB-checklists profiel A/B/C en ATLAS v0.7 (begrippenlijst), openbaar in govtechnl/onegov3-inkooptafel, `resources/svb/`. Concept, geen vastgesteld beleid. Geen juridisch advies.',
);
writeFileSync(path.join(REPO, 'docs', 'landingszones.md'), r.join('\n') + '\n');
console.log('docs/landingszones.md geschreven');
