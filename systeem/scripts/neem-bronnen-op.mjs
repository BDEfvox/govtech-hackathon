// Neemt de bronnen-eerst-run op voor het prototype bronnen-eerst (ui/prototype/): één casus, twee SEAL-niveaus, met prompts, ruwe antwoorden
// en passageteksten. Schrijft ui/prototype/bronnen-eerst-<casus>.json. Doet echte GreenPT-aanroepen (of --mock).
// Gebruik: node scripts/neem-bronnen-op.mjs [casussen/hilversum-esb.json] [--niveaus seal4,seal2] [--mock]
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import * as bronnen from '../src/bronnen.js';
import { maakGreenPTUitEnv } from '../src/ai/provider.js';
import { laadEnv } from '../src/node/env.js';
import { bouwUitBronnen, sealNiveau } from '../src/opbouw.js';
import { SYSTEEM, leesJson, laadCorpusBestand } from './kern.mjs';
import { maakProefMock } from './proef-bronnen-eerst.mjs';

const { values, positionals } = parseArgs({ allowPositionals: true, options: { niveaus: { type: 'string', default: 'seal4,seal2' }, mock: { type: 'boolean', default: false } } });
const casusPad = path.resolve(SYSTEEM, positionals[0] || 'casussen/hilversum-esb.json');
const casusId = path.basename(casusPad, '.json');
const invoer = leesJson(casusPad);
const corpus = laadCorpusBestand();
laadEnv(SYSTEEM);

const runs = [];
const passages = {};
let systeem = null;
for (const seal of values.niveaus.split(',').map((x) => x.trim()).filter(Boolean)) {
  const provider = values.mock ? maakProefMock() : maakGreenPTUitEnv(process.env, { basisUrl: undefined, timeoutMs: 120000 });
  if (!values.mock && !provider.beschikbaar) { console.error(provider.reden); process.exit(1); }
  const inv = { ...invoer, seal };
  const uit = await bouwUitBronnen(inv, { corpus, bronnen, provider, spoor: true });
  Object.assign(passages, uit.spoor.passages);
  systeem = uit.spoor.systeem;
  const { spoor, ...rest } = uit;
  runs.push({
    seal, niveau: sealNiveau(inv),
    echteSeal: invoer.seal === seal,
    sealHerkomst: invoer.seal === seal ? invoer.sealHerkomst ?? null : `Testvariant: zelfde FUNC, SEAL-niveau door ons gekozen (de aanbesteding vraagt ${invoer.seal.replace('seal', 'SEAL-')}).`,
    ...rest,
    sporen: spoor.aanroepen,
  });
  console.log(`${seal}: ${uit.eisen.length} eisen, ${uit.verworpen.length} verworpen, ${uit.impact.aanroepen} aanroepen, ${uit.impact.invoerTokens}/${uit.impact.uitvoerTokens} tokens, ${uit.impact.energieWh.toFixed(2)} Wh, ${(uit.duurMs / 1000).toFixed(1)} s`);
}

const opname = {
  versie: 'proeflab-bronnen-eerst-1',
  gemaakt: new Date().toISOString(),
  mock: values.mock,
  casus: { id: casusId, naam: invoer.naam, organisatie: invoer.organisatie, seal: invoer.seal, sealHerkomst: invoer.sealHerkomst ?? null, toelichting: invoer.toelichting ?? null },
  uitgesloten: corpus.bronnen.filter((b) => b.soort === 'aanbesteding').map((b) => ({ id: b.id, titel: b.titel })),
  bronnen: corpus.bronnen.filter((b) => b.soort !== 'aanbesteding').map((b) => ({ id: b.id, titel: b.titel, soort: b.soort, versie: b.versie ?? null, url: b.url ?? null })),
  systeemPrompt: systeem,
  passages,
  runs,
};
const doel = path.join(SYSTEEM, 'ui', 'prototype', `bronnen-eerst-${casusId}${values.mock ? '-mock' : ''}.json`);
fs.writeFileSync(doel, JSON.stringify(opname));
console.log(`Opname: ${doel} (${Math.round(fs.statSync(doel).size / 1024)} kB)`);
