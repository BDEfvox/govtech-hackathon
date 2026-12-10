// Proef: eisen opbouwen uit bronnen (src/opbouw.js). Eén testrun, los van de bestaande pijplijn.
// Gebruik: node scripts/proef-bronnen-eerst.mjs casussen/hilversum-esb.json [--seal seal2] [--mock] [--uit pad]
//   --mock   deterministische nepprovider, geen netwerk en geen sleutel nodig
//   --uit    pad van het JSON-bestand (het rapport komt ernaast, met .md)
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import * as bronnen from '../src/bronnen.js';
import { maakGreenPTUitEnv } from '../src/ai/provider.js';
import { korteHash } from '../src/ai/json.js';
import { SOORTEN, MOMENTEN } from '../src/ai/prompts.js';
import { laadEnv } from '../src/node/env.js';
import { bouwUitBronnen, REGEL_LABEL, sealNiveau } from '../src/opbouw.js';
import { SYSTEEM, leesJson, laadCorpusBestand, draaiHoofd } from './kern.mjs';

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
      const re = /### PASSAGE (\S+) \| [^\n]*\n([\s\S]*?)\n### EINDE PASSAGE/g;
      const passages = [...gebruiker.matchAll(re)].map(([, id, tekst]) => ({ id, tekst }));
      const citeer = (p) => {
        const r = p.tekst.split('\n').map((x) => x.trim()).find((x) => x.length >= 60 && !x.endsWith('…'));
        if (!r) return null;
        const stuk = r.length > 140 ? r.slice(0, 140).replace(/\s+\S*$/, '') : r;
        return stuk.length >= 40 ? { passageId: p.id, citaat: stuk } : null;
      };
      const echt = passages.map((p) => citeer(p)).filter(Boolean).slice(0, 2);
      const eisen = echt.map((c, i) => ({
        titel: `[mock] Eis ${i + 1} bij ${regelId}`,
        tekst: `[mock] De inschrijver toont aan dat de dienst voldoet aan wat de bron hier vastlegt (${regelId}, punt ${i + 1}).`,
        soort: SOORTEN[i % SOORTEN.length],
        bewijs: 'Beschrijving en onderbouwing in de inschrijving',
        moment: MOMENTEN[0],
        citaten: [c],
        waarom: '[mock] Het citaat benoemt de norm waaruit deze eis volgt.',
      }));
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
  const p = (...regels) => L.push(...regels);
  const eisVan = new Map(uit.eisen.map((e) => [e.id, e]));
  const tel = (s) => uit.regels.filter((r) => r.status === s).length;
  const overschreven = uit.sealOverschreven ? ` · SEAL overschreven: ${uit.sealOorspronkelijk} → ${uit.profiel.seal}` : '';
  const geteld = `eisen: ${tel('eisen')} · geen eis: ${tel('geen-eis')} · fout: ${tel('fout')}`;
  const aantallen = `Eisen: ${uit.eisen.length}, verworpen: ${uit.verworpen.length}.`;
  p(
    `# Eisen uit bronnen: ${casus}${mock ? ' (MOCK, geen echt model)' : ''}`, '',
    `Model: ${uit.model ?? 'onbekend'} · versie ${uit.versie}${overschreven}`, '',
    'Wat naar het model ging (profiel):', '```json', JSON.stringify(uit.profiel, null, 2), '```', '',
    `Regels: ${uit.regels.length} · ${geteld} · niet van toepassing: ${tel('niet-van-toepassing')}. ${aantallen}`, '',
  );
  for (const r of uit.regels) {
    p(`## ${r.id} — ${r.status}`, '', `- Aanleiding: **${r.aanleiding}** (${REGEL_LABEL})`,
      `- ${r.geldt ? 'Reden' : 'Niet van toepassing, want'}: ${r.reden}`);
    if (r.geldt) {
      p(`- Bronnen: ${r.bronIds.join(', ')}`);
      if (r.passageIds.length) p('- Passages die het model kreeg:');
      for (const id of r.passageIds) {
        const pas = uit._passages?.[id];
        p(`  - ${id}${pas ? ` — ${pas.titel}, ${pas.plaats}` : ''}`);
      }
    }
    if (r.status === 'fout') p(`- **FOUT**: ${r.fout}`);
    if (r.status === 'geen-eis') p(`- **Geen eis**: ${r.geenEisReden}`);
    for (const e of r.eisIds.map((id) => eisVan.get(id))) {
      p('', `### ${e.id}: ${e.titel}`, '');
      for (const c of e.citaten) p(`> "${c.citaat}"  \n> — ${c.titel}, ${c.plaats ?? 'onbekende plaats'}`);
      p('', `→ **${e.titel}** (${e.soort}, ${e.moment})`, '', `${e.tekst}`, '',
        `Bewijs: ${typeof e.bewijs === 'string' ? e.bewijs : JSON.stringify(e.bewijs)}`, '', `Waarom: ${e.uitleg ?? '(geen uitleg)'}`);
      if (e.controles.length) p('', ...e.controles.map((c) => `- ⚠ WET-controle \`${c.code}\` (${c.ernst}): ${c.tekst}`));
    }
    const vw = uit.verworpen.filter((v) => v.regel === r.id);
    if (vw.length) p('', `Verworpen bij deze regel: ${vw.map((v) => v.id).join(', ')}`);
    p('');
  }
  p('## Verworpen eisen', '');
  if (!uit.verworpen.length) p('Geen.');
  for (const v of uit.verworpen) {
    p(`- **${v.id}**: ${v.titel ?? '(zonder titel)'} — ${v.reden}`);
    for (const c of v.citaten) p(`  - voorgesteld citaat: "${String(c?.citaat ?? '').slice(0, 160)}"`);
  }
  const vlaggen = uit.eisen.flatMap((e) => e.controles.map((c) => `${e.id}: ${c.code}`));
  p(
    '', '## WET-grenzen die aan elke prompt zijn meegegeven', '',
    ...uit.wet.map((w) => `- **${w.titel}** (${w.groep}): ${w.regel}`),
    '', `Controle op de geschreven eisen: ${vlaggen.length ? vlaggen.join('; ') : 'geen vlaggen.'}`,
    '', '## Totalen', '',
    `- Aanroepen: ${uit.impact.aanroepen}`,
    `- Tokens: ${uit.impact.invoerTokens} in, ${uit.impact.uitvoerTokens} uit`,
    `- Energie: ${f3(uit.impact.energieWh)} Wh · CO₂: ${f3(uit.impact.co2Gram)} g`,
    `- Duur: ${(uit.duurMs / 1000).toFixed(1)} s`,
  );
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
  const invoer = leesJson(casusPad);
  const casus = path.basename(casusPad, '.json');

  const sealOverschreven = Boolean(values.seal);
  const sealOorspronkelijk = invoer.seal;
  if (values.seal) {
    if (sealNiveau({ seal: values.seal }) === null) throw new Error(`Onleesbaar SEAL-niveau: ${values.seal} (verwacht seal0 t/m seal4).`);
    invoer.seal = values.seal.toLowerCase().replace(/[-_ ]/g, '');
  }
  if (sealNiveau(invoer) === null) throw new Error(`De casus heeft geen leesbaar SEAL-niveau (${JSON.stringify(invoer.seal)}).`);

  let provider;
  if (values.mock) provider = maakProefMock();
  else {
    laadEnv(SYSTEEM);
    if (!process.env.GREENPT_API_KEY) throw new Error('GREENPT_API_KEY ontbreekt (zet hem in systeem/.env), of gebruik --mock.');
    provider = maakGreenPTUitEnv(process.env);
  }
  const corpus = laadCorpusBestand();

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

await draaiHoofd(import.meta.url, main);
