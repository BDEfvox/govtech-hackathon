// Bouwt data/catalogus-vng.json en data/kandidaat-passages.json. Draait bij het bouwen, niet per verzoek.
//   node scripts/bouw-catalogus.mjs
// Vereist data/corpus.json (npm run bouw:bronnen). Zonder corpus stopt het script: er wordt niets verzonnen.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { laadCorpus, vindCitaat, zoek, normaliseer, bron as bronMeta } from '../src/bronnen.js';
import { laadSite } from '../src/node/laad-site.js';
import { VNG_BRON_ID } from '../src/regels-vng.js';
import { passagesUitVerwijzing } from '../src/bronverwijzing.js';

const SYSTEEM = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REPO = path.resolve(SYSTEEM, '..');
const corpusPad = path.join(SYSTEEM, 'data', 'corpus.json');
const vngPad = path.join(REPO, 'docs', 'overview', 'data', 'vng-cloud-pve.json');

if (!fs.existsSync(corpusPad)) {
  console.error('data/corpus.json ontbreekt. Draai eerst: npm run bouw:bronnen');
  process.exit(1);
}
if (!fs.existsSync(vngPad)) {
  console.error(`${vngPad} ontbreekt.`);
  process.exit(1);
}

const corpusJson = JSON.parse(fs.readFileSync(corpusPad, 'utf8'));
const corpus = laadCorpus(corpusJson);
const vng = JSON.parse(fs.readFileSync(vngPad, 'utf8'));
const meta = bronMeta(corpus, VNG_BRON_ID);
if (!meta) {
  console.error(`Bron ${VNG_BRON_ID} staat niet in het corpus.`);
  process.exit(1);
}

// Eerst de eigen rij van de eis in de bijlage PvE ("Bijlage PvE, G27"); pas daarna de hele handreiking.
// Zo wijst een toelichting die ook in hoofdstuk 3 onder een andere eis staat, naar de juiste plek.
function controle(tekst, eisId) {
  const eigen = corpus.passages.filter((p) => p.bronId === VNG_BRON_ID && p.plaats === `Bijlage PvE, ${eisId}`);
  for (const p of eigen) {
    const r = vindCitaat(corpus, tekst, { bronId: VNG_BRON_ID, passageId: p.id });
    if (r.gevonden) return { gevonden: true, plaats: r.plaats ?? null, passageId: r.passageId ?? null };
  }
  const r = vindCitaat(corpus, tekst, { bronId: VNG_BRON_ID });
  if (r.gevonden) return { gevonden: true, plaats: r.plaats ?? null, passageId: r.passageId ?? null };
  return { gevonden: false, reden: r.reden ?? 'niet gevonden' };
}

const eisen = vng.requirements.map((r) => ({
  id: r.id,
  type: r.type,
  scope: r.scope,
  risk: r.risk,
  name: r.name,
  explanation: r.explanation,
  proof: r.proof,
  controle: { naam: controle(r.name, r.id), uitleg: controle(r.explanation, r.id) },
}));

const catalogus = {
  versie: 1,
  gebouwd: corpusJson.gebouwd ?? null,
  bron: {
    bronId: VNG_BRON_ID,
    titel: meta.titel,
    versie: meta.versie ?? null,
    url: meta.url ?? vng.source?.url ?? null,
    opgehaald: meta.opgehaald ?? null,
    status: vng.source?.status ?? null,
    opmerking: vng.source?.note ?? null,
  },
  risks: vng.risks,
  levels: vng.levels,
  eisen,
};
fs.writeFileSync(path.join(SYSTEEM, 'data', 'catalogus-vng.json'), JSON.stringify(catalogus, null, 1) + '\n');

// --- kandidaat-passages: per kandidaat eerst de passages uit de eigen bronverwijzing van de catalogus
// (max 3), dan BM25-treffers aangevuld tot 5. Zo zoekt de AI eerst in de bronnen die de catalogus zelf noemt. ---
const zonderPlaatshouders = (t) => String(t || '').replace(/\{\{[^}]*\}\}/g, ' ').replace(/\[INVULLEN:[^\]]*\]/g, ' ');
const MAX_PASSAGES = 5;
const MAX_UIT_VERWIJZING = 3;
const passages = {};
const nietHerkend = new Map();
function vulAan(eerst, tekst) {
  const ids = eerst.slice(0, MAX_UIT_VERWIJZING);
  for (const h of zoek(corpus, tekst, { k: MAX_PASSAGES + 3 })) {
    if (ids.length >= MAX_PASSAGES) break;
    if (!ids.includes(h.passageId)) ids.push(h.passageId);
  }
  return ids;
}
for (const e of eisen) {
  passages[`vng:${e.id}`] = vulAan([], `${e.name} ${e.explanation}`);
}
const site = laadSite(REPO);
let metVerwijzing = 0;
for (const a of site.artikelen) {
  const tekst = `${a.titel || ''} ${(a.leden || []).map(zonderPlaatshouders).join(' ')}`;
  const v = passagesUitVerwijzing(corpus, a.bron, tekst);
  if (v.passageIds.length) metVerwijzing++;
  for (const d of v.onbekend) nietHerkend.set(d, (nietHerkend.get(d) || 0) + 1);
  passages[`sjabloon:${a.id}`] = vulAan(v.passageIds, tekst);
}
console.log(`bronverwijzing: ${metVerwijzing} van ${site.artikelen.length} sjabloonartikelen kregen passages uit hun eigen bronverwijzing`);
if (nietHerkend.size) console.log(`niet herkende verwijzingen (${nietHerkend.size}): ${[...nietHerkend.keys()].slice(0, 12).join(' | ')}${nietHerkend.size > 12 ? ' …' : ''}`);
fs.writeFileSync(path.join(SYSTEEM, 'data', 'kandidaat-passages.json'), JSON.stringify(passages, null, 1) + '\n');

// --- sjabloon-letterlijk: welke leden (zonder invulvelden) staan letterlijk in een bron? Bouwtijd, zodat de
// request-tijd alleen een opzoeking doet. Sleutel = genormaliseerde lidtekst. ---
const letterlijk = {};
let ledenGezocht = 0;
for (const a of site.artikelen) {
  for (const lid of a.leden || []) {
    const t = String(lid || '').trim();
    if (!t || /\{\{|\[INVULLEN:/.test(t)) continue;
    ledenGezocht++;
    const r = vindCitaat(corpus, t);
    if (r.gevonden) letterlijk[normaliseer(t)] = { bronId: r.bronId, passageId: r.passageId, plaats: r.plaats ?? null };
  }
}
fs.writeFileSync(path.join(SYSTEEM, 'data', 'sjabloon-letterlijk.json'), JSON.stringify(letterlijk, null, 1) + '\n');
console.log(`sjabloon-letterlijk.json: ${Object.keys(letterlijk).length} van ${ledenGezocht} leden zonder invulvelden letterlijk in een bron`);

const naamGevonden = eisen.filter((e) => e.controle.naam.gevonden).length;
const uitlegGevonden = eisen.filter((e) => e.controle.uitleg.gevonden).length;
const zonder = eisen.filter((e) => !e.controle.uitleg.gevonden).map((e) => `${e.id}${e.controle.naam.gevonden ? ' (naam wel)' : ' (naam ook niet)'}`);
console.log(`catalogus-vng.json: ${eisen.length} eisen; naam letterlijk gevonden: ${naamGevonden}; toelichting letterlijk gevonden: ${uitlegGevonden}`);
if (zonder.length) console.log(`Toelichting niet letterlijk gevonden bij: ${zonder.join(', ')}`);
console.log(`kandidaat-passages.json: ${Object.keys(passages).length} kandidaten (${eisen.length} vng + ${site.artikelen.length} sjabloon)`);
