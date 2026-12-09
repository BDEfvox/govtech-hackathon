// Proef: eisen opbouwen uit bronnen (src/opbouw.js). Eén testrun, los van de bestaande pijplijn.
// Gebruik: node scripts/proef-bronnen-eerst.mjs casussen/hilversum-esb.json [--seal seal2] [--mock] [--uit pad]
//   --mock   deterministische nepprovider, geen netwerk en geen sleutel nodig
//   --uit    pad van het JSON-bestand (het rapport komt ernaast, met .md)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import * as bronnen from '../src/bronnen.js';
import { maakGreenPT } from '../src/ai/provider.js';
import { korteHash } from '../src/ai/json.js';
import { SOORTEN, MOMENTEN } from '../src/ai/prompts.js';
import { laadEnv } from '../src/node/env.js';
import { bouwUitBronnen, REGEL_LABEL, sealNiveau } from '../src/opbouw.js';

const SYSTEEM = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// ---------------------------------------------------------------------------------------------
// Mock: leest de passageblokken uit de prompt en citeert er letterlijk uit. Eén eis met een verzonnen citaat
// (de eerste aanroep en ongeveer elke vierde regel) laat zien dat de controle afwijst.
export function maakProefMock() {
  let teller = 0;
  return {
    naam: 'mock',
    chatModel: 'mock',
    async chat({ gebruiker }) {
      const nr = teller++;
      const regelId = /^id: (\S+)/m.exec(gebruiker)?.[1] ?? 'onbekend';
      const passages = [];
      const re = /### PASSAGE (\S+) \| [^\n]*\n([\s\S]*?)\n### EINDE PASSAGE/g;
      let m;
      while ((m = re.exec(gebruiker))) passages.push({ id: m[1], tekst: m[2] });
      const citeer = (p, vanaf = 0) => {
        const regels = p.tekst.split('\n').map((r) => r.trim()).filter((r) => r.length >= 60 && !r.endsWith('…'));
        const r = regels[vanaf];
        if (!r) return null;
        const stuk = r.length > 140 ? r.slice(0, 140).replace(/\s+\S*$/, '') : r;
        return stuk.length >= 40 ? { passageId: p.id, citaat: stuk } : null;
      };
      const echt = [];
      for (const p of passages) {
        const c = citeer(p);
        if (c) echt.push(c);
        if (echt.length === 2) break;
      }
      const eisen = [];
      echt.forEach((c, i) => {
        eisen.push({
          titel: `[mock] Eis ${i + 1} bij ${regelId}`,
          tekst: `[mock] De inschrijver toont aan dat de dienst voldoet aan wat de bron hier vastlegt (${regelId}, punt ${i + 1}).`,
          soort: SOORTEN[i % SOORTEN.length],
          bewijs: 'Beschrijving en onderbouwing in de inschrijving',
          moment: MOMENTEN[0],
          citaten: [c],
          waarom: '[mock] Het citaat benoemt de norm waaruit deze eis volgt.',
        });
      });
      if (nr === 0 || parseInt(korteHash(regelId), 16) % 4 === 0) {
        eisen.push({
          titel: `[mock] Eis met verzonnen citaat bij ${regelId}`,
          tekst: '[mock] Deze eis hoort te worden verworpen: het citaat staat nergens in de bron.',
          soort: SOORTEN[0],
          bewijs: 'n.v.t.',
          moment: MOMENTEN[0],
          citaten: [{ passageId: passages[0]?.id ?? 'x', citaat: 'Leveranciers moeten altijd het groene keurmerk van de gemeente voeren op elke server.' }],
          waarom: '[mock] Bewust verzonnen om de afwijzing te laten zien.',
        });
      }
      const uit = eisen.length ? { eisen, geenEis: null } : { eisen: [], geenEis: { reden: '[mock] Geen bruikbare regel in de passages.' } };
      const tekst = JSON.stringify(uit);
      return { tekst, model: 'mock', impact: { energieWh: null, co2Gram: null, invoerTokens: Math.ceil(gebruiker.length / 4), uitvoerTokens: Math.ceil(tekst.length / 4) } };
    },
  };
}

// ---------------------------------------------------------------------------------------------
// Rapport

const f3 = (x) => (typeof x === 'number' ? x.toLocaleString('nl-NL', { maximumFractionDigits: 4 }) : 'onbekend');

export function maakRapport(uit, { casus, mock }) {
  const L = [];
  const eisVan = new Map(uit.eisen.map((e) => [e.id, e]));
  const verwVan = (id) => uit.verworpen.filter((v) => v.regel === id);
  L.push(`# Eisen uit bronnen: ${casus}${mock ? ' (MOCK, geen echt model)' : ''}`);
  L.push('');
  L.push(`Model: ${uit.model ?? 'onbekend'} · versie ${uit.versie}${uit.sealOverschreven ? ` · SEAL overschreven: ${uit.sealOorspronkelijk} → ${uit.profiel.seal}` : ''}`);
  L.push('');
  L.push('Wat naar het model ging (profiel):');
  L.push('```json');
  L.push(JSON.stringify(uit.profiel, null, 2));
  L.push('```');
  L.push('');
  const tel = (s) => uit.regels.filter((r) => r.status === s).length;
  L.push(`Regels: ${uit.regels.length} · eisen: ${tel('eisen')} · geen eis: ${tel('geen-eis')} · fout: ${tel('fout')} · niet van toepassing: ${tel('niet-van-toepassing')}. Eisen: ${uit.eisen.length}, verworpen: ${uit.verworpen.length}.`);
  L.push('');
  for (const r of uit.regels) {
    L.push(`## ${r.id} — ${r.status}`);
    L.push('');
    L.push(`- Aanleiding: **${r.aanleiding}** (${REGEL_LABEL})`);
    L.push(`- ${r.geldt ? 'Reden' : 'Niet van toepassing, want'}: ${r.reden}`);
    if (r.geldt) {
      L.push(`- Bronnen: ${r.bronIds.join(', ')}`);
      if (r.passageIds.length) {
        L.push('- Passages die het model kreeg:');
        for (const id of r.passageIds) {
          const pas = uit._passages?.[id];
          L.push(`  - ${id}${pas ? ` — ${pas.titel}, ${pas.plaats}` : ''}`);
        }
      }
    }
    if (r.status === 'fout') L.push(`- **FOUT**: ${r.fout}`);
    if (r.status === 'geen-eis') L.push(`- **Geen eis**: ${r.geenEisReden}`);
    for (const id of r.eisIds) {
      const e = eisVan.get(id);
      L.push('');
      L.push(`### ${e.id}: ${e.titel}`);
      L.push('');
      for (const c of e.citaten) L.push(`> "${c.citaat}"  \n> — ${c.titel}, ${c.plaats ?? 'onbekende plaats'}`);
      L.push('');
      L.push(`→ **${e.titel}** (${e.soort}, ${e.moment})`);
      L.push('');
      L.push(`${e.tekst}`);
      L.push('');
      L.push(`Bewijs: ${typeof e.bewijs === 'string' ? e.bewijs : JSON.stringify(e.bewijs)}`);
      L.push('');
      L.push(`Waarom: ${e.uitleg ?? '(geen uitleg)'}`);
      if (e.controles.length) {
        L.push('');
        for (const c of e.controles) L.push(`- ⚠ WET-controle \`${c.code}\` (${c.ernst}): ${c.tekst}`);
      }
    }
    const vw = verwVan(r.id);
    if (vw.length) {
      L.push('');
      L.push(`Verworpen bij deze regel: ${vw.map((v) => v.id).join(', ')}`);
    }
    L.push('');
  }
  L.push('## Verworpen eisen');
  L.push('');
  if (!uit.verworpen.length) L.push('Geen.');
  for (const v of uit.verworpen) {
    L.push(`- **${v.id}**: ${v.titel ?? '(zonder titel)'} — ${v.reden}`);
    for (const c of v.citaten) L.push(`  - voorgesteld citaat: "${String(c?.citaat ?? '').slice(0, 160)}"`);
  }
  L.push('');
  L.push('## WET-grenzen die aan elke prompt zijn meegegeven');
  L.push('');
  for (const w of uit.wet) L.push(`- **${w.titel}** (${w.groep}): ${w.regel}`);
  const vlaggen = uit.eisen.flatMap((e) => e.controles.map((c) => `${e.id}: ${c.code}`));
  L.push('');
  L.push(`Controle op de geschreven eisen: ${vlaggen.length ? vlaggen.join('; ') : 'geen vlaggen.'}`);
  L.push('');
  L.push('## Totalen');
  L.push('');
  L.push(`- Aanroepen: ${uit.impact.aanroepen}`);
  L.push(`- Tokens: ${uit.impact.invoerTokens} in, ${uit.impact.uitvoerTokens} uit`);
  L.push(`- Energie: ${f3(uit.impact.energieWh)} Wh · CO₂: ${f3(uit.impact.co2Gram)} g`);
  L.push(`- Duur: ${(uit.duurMs / 1000).toFixed(1)} s`);
  return `${L.join('\n')}\n`;
}

// ---------------------------------------------------------------------------------------------

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { seal: { type: 'string' }, mock: { type: 'boolean' }, uit: { type: 'string' } },
  });
  if (positionals.length !== 1) throw new Error('Gebruik: node scripts/proef-bronnen-eerst.mjs casussen/<casus>.json [--seal seal2] [--mock] [--uit pad]');
  const casusPad = path.resolve(positionals[0]);
  const invoer = JSON.parse(fs.readFileSync(casusPad, 'utf8'));
  const casus = path.basename(casusPad, '.json');

  let sealOverschreven = false;
  const sealOorspronkelijk = invoer.seal;
  if (values.seal) {
    if (sealNiveau({ seal: values.seal }) === null) throw new Error(`Onleesbaar SEAL-niveau: ${values.seal} (verwacht seal0 t/m seal4).`);
    invoer.seal = values.seal.toLowerCase().replace(/[-_ ]/g, '');
    sealOverschreven = true;
  }
  if (sealNiveau(invoer) === null) throw new Error(`De casus heeft geen leesbaar SEAL-niveau (${JSON.stringify(invoer.seal)}).`);

  let provider;
  if (values.mock) provider = maakProefMock();
  else {
    laadEnv(SYSTEEM);
    if (!process.env.GREENPT_API_KEY) throw new Error('GREENPT_API_KEY ontbreekt (zet hem in systeem/.env), of gebruik --mock.');
    provider = maakGreenPT({
      apiKey: process.env.GREENPT_API_KEY,
      basisUrl: process.env.GREENPT_BASE_URL || undefined,
      chatModel: process.env.GREENPT_CHAT_MODEL || undefined,
    });
  }
  const corpus = bronnen.laadCorpus(JSON.parse(fs.readFileSync(path.join(SYSTEEM, 'data', 'corpus.json'), 'utf8')));

  const uit = await bouwUitBronnen(invoer, { corpus, bronnen, provider });
  uit.casus = casus;
  uit.mock = Boolean(values.mock);
  if (sealOverschreven) { uit.sealOverschreven = true; uit.sealOorspronkelijk = sealOorspronkelijk; }

  // passage-titels voor het rapport (niet in het JSON-bestand)
  const passages = {};
  for (const r of uit.regels) for (const id of r.passageIds) {
    const p = bronnen.passage(corpus, id);
    passages[id] = { titel: bronnen.bron(corpus, p.bronId)?.titel ?? p.bronId, plaats: p.plaats ?? '' };
  }
  const rapport = maakRapport({ ...uit, _passages: passages }, { casus, mock: values.mock });

  const sealTag = String(uit.profiel.seal);
  const basis = values.uit
    ? path.resolve(values.uit).replace(/\.json$/, '')
    : path.join(SYSTEEM, 'data', 'proef', `bronnen-eerst-${casus}-${sealTag}${values.mock ? '-mock' : ''}`);
  fs.mkdirSync(path.dirname(basis), { recursive: true });
  fs.writeFileSync(`${basis}.json`, `${JSON.stringify(uit, null, 2)}\n`);
  fs.writeFileSync(`${basis}.md`, rapport);

  const tel = (s) => uit.regels.filter((r) => r.status === s).length;
  console.log(`Eisen uit bronnen: ${casus} (${sealTag}${sealOverschreven ? `, overschreven van ${sealOorspronkelijk}` : ''})${values.mock ? ' [MOCK]' : ''}`);
  console.log(`Regels: ${uit.regels.length} (eisen ${tel('eisen')}, geen eis ${tel('geen-eis')}, fout ${tel('fout')}, niet van toepassing ${tel('niet-van-toepassing')})`);
  console.log(`Eisen: ${uit.eisen.length} · verworpen: ${uit.verworpen.length} · WET-vlaggen: ${uit.eisen.reduce((n, e) => n + e.controles.length, 0)}`);
  console.log(`Aanroepen: ${uit.impact.aanroepen} · tokens ${uit.impact.invoerTokens}/${uit.impact.uitvoerTokens} · ${f3(uit.impact.energieWh)} Wh · ${f3(uit.impact.co2Gram)} g CO₂ · ${(uit.duurMs / 1000).toFixed(1)} s`);
  for (const r of uit.regels.filter((x) => x.status === 'fout')) console.log(`  FOUT ${r.id}: ${r.fout}`);
  console.log(`JSON:     ${basis}.json`);
  console.log(`Rapport:  ${basis}.md`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    await main();
  } catch (fout) {
    console.error(fout.message);
    process.exitCode = 1;
  }
}
