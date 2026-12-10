// Proef: Metis per SEAL-eis (src/seal-eisen-metis.js) en een opname voor de pagina.
// Gebruik: node scripts/seal-metis-proef.mjs --casus zaaksysteem-saas [--mock] [--env <map met .env>] [--uit <pad>]
//   --casus  selectie en casus komen uit ui/proef/meetbaar-<casus>.json (alleen gelezen); het niveauprofiel is dat van de
//            Proef: opnieuw uitgerekend uit de matrix K×D met het blok kd van casussen/<casus>.json (metMatrixProfiel)
//   --mock   deterministische nepprovider, geen netwerk en geen sleutel; de opname heet dan -mock en heeft mock: true
//   --env    map met .env (GREENPT_API_KEY); standaard systeem/. De sleutel wordt nooit afgedrukt.
//   --uit    pad van de opname; standaard ui/proef/seal-metis-<casus>.json
// Na een nieuwe versie van de regeltabel: dit commando per casus opnieuw draaien.
// Lukt geen enkele aanroep, dan wordt er niets geschreven.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { maakGreenPT, maakMockProvider } from '../src/ai/provider.js';
import { laadEnv } from '../src/node/env.js';
import { maakSealEisen } from '../src/seal-eisen.js';
import { voegSealMetisToe } from '../src/seal-eisen-metis.js';
import * as kern from '../src/meetbaar.js';
import { metMatrixProfiel } from '../ui/proef/proef-data.js';
import { SEAL_METIS_OPNAME_VERSIE, vingerafdruk } from '../ui/proef/seal-metis.js';

const SYSTEEM = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/** De meetbaar-uitkomst van een casus met hetzelfde profiel als de Proef. Gooit als de matrix geen profiel geeft. */
export function meetbaarVoorCasus(casusId) {
  const bron = path.join(SYSTEEM, 'ui', 'proef', `meetbaar-${casusId}.json`);
  if (!fs.existsSync(bron)) throw new Error(`Geen meetbaar-opname voor deze casus: ${bron}`);
  const opname = JSON.parse(fs.readFileSync(bron, 'utf8'));
  const casus = path.join(SYSTEEM, 'casussen', `${casusId}.json`);
  const kd = fs.existsSync(casus) ? JSON.parse(fs.readFileSync(casus, 'utf8')).kd : undefined;
  const { meetbaar } = metMatrixProfiel(opname, kd, kern);
  // metMatrixProfiel valt stil terug op de opname; hier kost een verkeerd profiel tokens, dus dan stoppen.
  if (kd && !Object.values(meetbaar.profiel).every((p) => p.bepaling)) throw new Error(`Het blok kd van casussen/${casusId}.json geeft geen profiel uit de matrix.`);
  return meetbaar;
}

/** De opname voor één casus uit de bestaande meetbaar-opname. Gooit als geen enkele ronde lukte. */
export async function maakSealMetisOpname(casusId, meetbaar, { provider, mock = false, nu = () => new Date() }) {
  const seal = maakSealEisen(meetbaar.profiel, { selectie: meetbaar.selectie });
  const { sealResultaat } = await voegSealMetisToe(seal, { provider, opdracht: meetbaar.casus, nu });
  const m = sealResultaat.metis;
  if (sealResultaat.eisen.length && !m.gesignaleerd) {
    const fout = m.reden ?? m.perAanroep.find((a) => a.fout)?.fout ?? 'onbekende fout';
    throw new Error(`Metis niet gedraaid, niets geschreven: ${fout}`);
  }
  return {
    versie: SEAL_METIS_OPNAME_VERSIE,
    gemaakt: nu().toISOString(),
    mock,
    casusId,
    regelsVersie: sealResultaat.regelsVersie,
    sealEisenVersie: sealResultaat.versie,
    model: m.model,
    eisen: Object.fromEntries(sealResultaat.eisen.map((e) => [e.id, { vingerafdruk: vingerafdruk(e), ...e.metis }])),
    beoordelingsvolgorde: sealResultaat.beoordelingsvolgorde,
    verbruik: {
      aanroepen: m.aanroepen, fouten: m.fouten, invoerTokens: m.invoerTokens, energieWh: m.energieWh, co2Gram: m.co2Gram,
      gesignaleerd: m.gesignaleerd, gevlagd: m.gevlagd, perVlag: m.perVlag, perAanroep: m.perAanroep,
    },
  };
}

function drukAf(opname) {
  const v = opname.verbruik;
  console.log(`Metis per SEAL-eis: ${opname.casusId}${opname.mock ? ' [MOCK]' : ''} · model ${opname.model} · regeltabel ${opname.regelsVersie}`);
  console.log(`Eisen ${Object.keys(opname.eisen).length} · aanroepen ${v.aanroepen} (fouten ${v.fouten}) · tokens ${v.invoerTokens} · ${v.energieWh.toFixed(3)} Wh · ${v.gevlagd} eisen gevlagd`);
  console.log(`Per vlag: ${Object.entries(v.perVlag).map(([code, n]) => `${code} ${n}`).join(', ')}`);
  for (const id of opname.beoordelingsvolgorde.ids) {
    const m = opname.eisen[id];
    const e = m.eis?.kansen ? Object.entries(m.eis.kansen).map(([n, k]) => `${n} ${k.toFixed(2)}`).join(', ') : `niet-gedraaid: ${m.eis?.reden}`;
    const k = m.koppeling?.kandidaten
      ? m.koppeling.kandidaten.map((x) => `${x.niveau === m.koppeling.gekozen ? '*' : ''}${x.niveau}: ${x.kans.toFixed(2)}${x.spreiding != null ? ` ±${x.spreiding.toFixed(2)}` : ''}`).join(', ')
      : `niet-gedraaid: ${m.koppeling?.reden}`;
    console.log(`  ${id}`);
    console.log(`    eis: ${e}`);
    console.log(`    koppeling (SEAL-${m.koppeling?.sealNiveau}, * = gekozen): ${k}`);
    for (const x of m.vlaggen) console.log(`    vlag ${x.code} ${x.kans.toFixed(2)}${x.code === 'ander-niveau-past-beter' ? ` (niveau ${x.niveau})` : ''}`);
  }
}

async function main() {
  const { values } = parseArgs({ options: { casus: { type: 'string' }, mock: { type: 'boolean', default: false }, env: { type: 'string' }, uit: { type: 'string' } } });
  if (!values.casus) throw new Error('Gebruik: node scripts/seal-metis-proef.mjs --casus <casus> [--mock] [--env <map met .env>] [--uit <pad>]');
  const casusId = values.casus.replace(/\.json$/, '');
  const meetbaar = meetbaarVoorCasus(casusId);

  let provider;
  if (values.mock) provider = maakMockProvider();
  else {
    const map = path.resolve(values.env ?? SYSTEEM);
    if (values.env && !fs.existsSync(path.join(map, '.env'))) throw new Error(`Geen .env in ${map}`);
    laadEnv(map);
    provider = maakGreenPT({ apiKey: process.env.GREENPT_API_KEY || '', basisUrl: process.env.GREENPT_BASE_URL || undefined });
    if (!provider.beschikbaar) throw new Error(`${provider.reden} Gebruik --mock voor een run zonder netwerk.`);
  }

  const opname = await maakSealMetisOpname(casusId, meetbaar, { provider, mock: values.mock });
  const doel = values.uit ? path.resolve(values.uit) : path.join(SYSTEEM, 'ui', 'proef', `seal-metis-${casusId}${values.mock ? '-mock' : ''}.json`);
  fs.mkdirSync(path.dirname(doel), { recursive: true });
  fs.writeFileSync(doel, `${JSON.stringify(opname)}\n`);
  drukAf(opname);
  console.log(`Opname: ${doel} (${Math.round(fs.statSync(doel).size / 1024)} kB)`);
  if (opname.verbruik.fouten) {
    console.error(`Let op: ${opname.verbruik.fouten} mislukte aanroep(en): ${opname.verbruik.perAanroep.filter((a) => a.fout).map((a) => a.fout).join(' | ')}`);
    process.exitCode = 1;
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    await main();
  } catch (fout) {
    console.error(fout.message);
    process.exitCode = 1;
  }
}
