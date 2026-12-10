// Proef: tenderspecifieke eisen (src/tenderspecifiek.js) voor één verzoek draaien en de uitkomst wegschrijven.
// Gebruik: node scripts/tenderspecifiek-proef.mjs --invoer <invoer.json> [--mock] --uit <pad.json>
//            [--demo-opname <casusId> --demo-bestand <pad.js>]
// Het invoerbestand is het verzoek van POST /api/tenderspecifiek (voorbeeld: casussen/tenderspecifiek/).
// Zonder --mock: GreenPT met GREENPT_API_KEY uit systeem/.env (geen terugval op de mock).
// Met --demo-opname komt de opname ook in een JS-bestand voor de demo-site: één regel per casus; een bestaande regel
// van dezelfde casus wordt vervangen, de rest blijft staan.
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import * as bronnen from '../src/bronnen.js';
import { maakGreenPTUitEnv, maakMockProvider } from '../src/ai/provider.js';
import { laadEnv } from '../src/node/env.js';
import { maakTenderspecifiek } from '../src/tenderspecifiek.js';
import { SYSTEEM, leesJson, laadCorpusBestand, draaiHoofd } from './kern.mjs';

const GEBRUIK = 'Gebruik: node scripts/tenderspecifiek-proef.mjs --invoer <invoer.json> [--mock] --uit <pad.json> [--demo-opname <casusId> --demo-bestand <pad.js>]';

const kopVan = (casusId) => `(function(r){var CS=r.CS=r.CS||{};CS.tsOpnames=CS.tsOpnames||{};CS.tsOpnames[${JSON.stringify(casusId)}]=`;

/** De regel van één casus in het opnamebestand van de demo. */
export const demoRegel = (casusId, opname) => `${kopVan(casusId)}${JSON.stringify(opname)};})(typeof window!=='undefined'?window:globalThis);`;

/** Voegt de opname samen met de bestaande inhoud: de regel van deze casus wordt vervangen, andere regels blijven. */
export function voegDemoOpnameToe(inhoud, casusId, opname) {
  const regels = String(inhoud ?? '').split('\n').filter((r) => r.trim() && !r.startsWith(kopVan(casusId)));
  return `${[...regels, demoRegel(casusId, opname)].join('\n')}\n`;
}

async function main() {
  const { values } = parseArgs({
    options: {
      invoer: { type: 'string' }, uit: { type: 'string' }, mock: { type: 'boolean', default: false },
      'demo-opname': { type: 'string' }, 'demo-bestand': { type: 'string' },
    },
  });
  if (!values.invoer || !values.uit) throw new Error(GEBRUIK);
  const casusId = values['demo-opname'];
  const demoBestand = values['demo-bestand'];
  if (Boolean(casusId) !== Boolean(demoBestand)) throw new Error(`--demo-opname en --demo-bestand horen bij elkaar. ${GEBRUIK}`);
  if (casusId && !/^[a-z0-9][a-z0-9_-]{0,79}$/i.test(casusId)) throw new Error('De casusId mag alleen letters, cijfers, streepjes en liggende strepen bevatten.');

  const invoer = JSON.parse(fs.readFileSync(path.resolve(values.invoer), 'utf8'));
  let provider;
  if (values.mock) provider = maakMockProvider();
  else {
    laadEnv(SYSTEEM);
    provider = maakGreenPTUitEnv(process.env, { timeoutMs: 120000 });
    if (!provider.beschikbaar) throw new Error(`${provider.reden} Gebruik --mock voor een run zonder netwerk.`);
  }

  const uitkomst = await maakTenderspecifiek(invoer, {
    corpus: laadCorpusBestand(), bronnen, clausules: leesJson('data/clausules.json'), provider,
  });

  const doel = path.resolve(values.uit);
  fs.mkdirSync(path.dirname(doel), { recursive: true });
  fs.writeFileSync(doel, `${JSON.stringify({ invoer, uitkomst }, null, 2)}\n`);

  const { verbruik: v } = uitkomst;
  console.log(`Tenderspecifiek${uitkomst.mock ? ' [MOCK]' : ''} · chat ${uitkomst.model.chat} · signaal ${uitkomst.model.signaal}`);
  console.log(`Eisen ${uitkomst.eisen.length} · afgevallen ${uitkomst.afgevallen.length} · chat ${v.chatAanroepen} · Metis ${v.metisAanroepen} · ${v.energieWh === null ? 'energie onbekend' : `${v.energieWh.toFixed(3)} Wh`}`);
  for (const e of uitkomst.eisen) {
    const m = e.metis;
    console.log(`  ${e.id}  ${m.fout ? 'Metis-fout' : `Metis ${m.kans.toFixed(2)}`}${m.vlaggen.length ? ` [${m.vlaggen.join(', ')}]` : ''}  ${e.titel}`);
    if (m.fout) console.log(`        ${m.fout}`);
  }
  for (const a of uitkomst.afgevallen) console.log(`  afgevallen: ${a.titel} — ${a.reden}`);
  console.log(`Uitkomst: ${doel}`);

  if (casusId) {
    const demo = path.resolve(demoBestand);
    const oud = fs.existsSync(demo) ? fs.readFileSync(demo, 'utf8') : '';
    fs.mkdirSync(path.dirname(demo), { recursive: true });
    fs.writeFileSync(demo, voegDemoOpnameToe(oud, casusId, { opgenomen: new Date().toISOString(), invoer, uitkomst }));
    console.log(`Demo-opname "${casusId}": ${demo}${uitkomst.mock ? ' (let op: MOCK-uitkomst)' : ''}`);
  }
}

await draaiHoofd(import.meta.url, main);
