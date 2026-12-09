// Proef: de gekozen clausules van een casus meetbaar maken (src/meetbaar.js) en een opname wegschrijven.
// Gebruik: node scripts/meetbaar-proef.mjs --casus zaaksysteem-saas [--mock] [--uit <pad>] [--alleen-metis | --alleen-metis-afvallers]
//   --casus  naam van casussen/<casus>.json; de selectie komt uit data/selectie-<casus>.json
//   --mock   deterministische nepprovider, geen netwerk en geen sleutel nodig. De mock geeft voor drie grootheden
//            bewust een verzonnen citaat of een waarde buiten het citaat, zodat de controles zichtbaar zijn.
//   --uit    pad van de opname (het Meetbaar-object plus het spoor van prompts en antwoorden);
//            standaard ui/proef/meetbaar-<casus>.json (met --mock: ui/proef/meetbaar-<casus>-mock.json)
//   --alleen-metis  draai alleen de Metis-rondes (src/meetbaar-metis.js: per waarde, per clausule en per afvaller) op
//            een bestaande opname en schrijf die terug. De chataanroepen, waarden, volgorde en zekerheid blijven precies
//            gelijk. Zonder deze vlag doet een volledige run eerst de chataanroepen en daarna Metis.
//   --alleen-metis-afvallers  draai op een bestaande opname alleen de ronde per afgevallen clausule. De andere rondes
//            blijven staan: de energiemeting van GreenPT verschilt per keer, dus die draaien we niet opnieuw.
// Documenten van de inkoper: casus.inkoperDocumenten = [{ titel, pad, herkomst }], pad relatief aan casussen/.
// Zonder --mock: GreenPT met GREENPT_API_KEY uit systeem/.env. Model uit GREENPT_CHAT_MODEL, anders
// deepseek-v4.1-flash-1017 (het model van de opname op main); redenering zoals de provider standaard doet.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import * as bronnen from '../src/bronnen.js';
import { maakGreenPT, maakMockProvider } from '../src/ai/provider.js';
import { laadEnv } from '../src/node/env.js';
import { maakMeetbaar, voegMetisToe, voegClausuleMetisToe, voegAfvallerMetisToe } from '../src/meetbaar.js';

const SYSTEEM = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const STANDAARD_MODEL = 'deepseek-v4.1-flash-1017';
/** Bewuste fouten van de mock in de proef (zie --mock). */
export const MOCK_FOUTEN = { verzonnenCitaat: ['rapportagefrequentie'], waardeNietInCitaat: ['geheimhoudingsduur'], verzonnenKandidaat: ['beschikbaarheid'] };

const leesJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));

/** De ronde per afgevallen clausule, met spoor. Een eerdere ronde wordt vervangen. */
async function draaiAfvallers(invoer, provider) {
  const bibliotheek = leesJson(path.join(SYSTEEM, 'data', 'clausules.json'));
  const afvallers = await voegAfvallerMetisToe(invoer, { provider, bibliotheek, spoor: true, opnieuw: true });
  return { meetbaar: afvallers.meetbaar, spoor: { metisAfvallers: afvallers.spoor } };
}

/** Alle drie de Metis-rondes, met spoor. Eerdere rondes worden vervangen. */
async function draaiMetis(invoer, provider) {
  const waarden = await voegMetisToe(invoer, { provider, spoor: true });
  const clausules = await voegClausuleMetisToe(waarden.meetbaar, { provider, spoor: true, opnieuw: true });
  const afvallers = await draaiAfvallers(clausules.meetbaar, provider);
  return { meetbaar: afvallers.meetbaar, spoor: { metis: waarden.spoor, metisClausules: clausules.spoor, ...afvallers.spoor } };
}

async function main() {
  const { values } = parseArgs({ options: { casus: { type: 'string' }, mock: { type: 'boolean', default: false }, uit: { type: 'string' }, 'alleen-metis': { type: 'boolean', default: false }, 'alleen-metis-afvallers': { type: 'boolean', default: false } } });
  if (!values.casus) throw new Error('Gebruik: node scripts/meetbaar-proef.mjs --casus <casus> [--mock] [--uit <pad>] [--alleen-metis | --alleen-metis-afvallers]');
  if (values['alleen-metis'] && values['alleen-metis-afvallers']) throw new Error('Kies --alleen-metis of --alleen-metis-afvallers, niet allebei.');
  const casusId = values.casus.replace(/\.json$/, '');
  const casusPad = path.join(SYSTEEM, 'casussen', `${casusId}.json`);
  const selectiePad = path.join(SYSTEEM, 'data', `selectie-${casusId}.json`);
  if (!fs.existsSync(casusPad)) throw new Error(`Casus niet gevonden: ${casusPad}`);
  if (!fs.existsSync(selectiePad)) throw new Error(`Selectie niet gevonden: ${selectiePad} (maak die met scripts/bouw_selectie.py).`);
  const casus = leesJson(casusPad);
  const selectie = leesJson(selectiePad);
  const corpus = bronnen.laadCorpus(leesJson(path.join(SYSTEEM, 'data', 'corpus.json')));
  const inkoperDocumenten = (casus.inkoperDocumenten || []).map((d) => ({
    titel: d.herkomst ? `${d.titel} (${d.herkomst})` : d.titel,
    tekst: fs.readFileSync(path.join(SYSTEEM, 'casussen', d.pad), 'utf8'),
  }));

  let provider;
  if (values.mock) provider = maakMockProvider({ meetwaardeFouten: MOCK_FOUTEN });
  else {
    laadEnv(SYSTEEM);
    provider = maakGreenPT({
      apiKey: process.env.GREENPT_API_KEY || '',
      basisUrl: process.env.GREENPT_BASE_URL || undefined,
      chatModel: process.env.GREENPT_CHAT_MODEL || STANDAARD_MODEL,
      timeoutMs: 120000,
    });
    if (!provider.beschikbaar) throw new Error(`${provider.reden} Gebruik --mock voor een run zonder netwerk.`);
  }

  const doel = values.uit
    ? path.resolve(values.uit)
    : path.join(SYSTEEM, 'ui', 'proef', `meetbaar-${casusId}${values.mock ? '-mock' : ''}.json`);
  let opname;
  if (values['alleen-metis'] || values['alleen-metis-afvallers']) {
    if (!fs.existsSync(doel)) throw new Error(`Geen opname om Metis op te draaien: ${doel}`);
    const oud = leesJson(doel);
    const alleenAfvallers = values['alleen-metis-afvallers'];
    const { meetbaar, spoor: metisSporen } = await (alleenAfvallers ? draaiAfvallers : draaiMetis)(oud.meetbaar, provider);
    opname = { ...oud, [alleenAfvallers ? 'metisAfvallersToegevoegd' : 'metisToegevoegd']: new Date().toISOString(), meetbaar, spoor: { ...(oud.spoor ?? {}), ...metisSporen } };
  } else {
    const uit = await maakMeetbaar(casus, { selectie, corpus, bronnen, provider, inkoperDocumenten, spoor: true });
    const { spoor, ...zonderMetis } = uit;
    const { meetbaar, spoor: metisSporen } = await draaiMetis(zonderMetis, provider);
    opname = {
      versie: 'proeflab-meetbaar-1',
      gemaakt: new Date().toISOString(),
      mock: values.mock,
      ...(values.mock ? { mockFouten: MOCK_FOUTEN } : {}),
      casusId,
      meetbaar,
      spoor: { ...spoor, ...metisSporen },
    };
  }
  const { meetbaar } = opname;
  fs.mkdirSync(path.dirname(doel), { recursive: true });
  fs.writeFileSync(doel, `${JSON.stringify(opname)}\n`);

  const t = meetbaar.telling;
  const v = meetbaar.voorstellen;
  const tel = (s) => v.filter((x) => x.status === s).length;
  console.log(`Meetbaar: ${casusId}${values.mock ? ' [MOCK]' : ''} · model ${meetbaar.ai.model ?? 'onbekend'}`);
  console.log(`Clausules ${t.clausules} · open plekken ${t.openPlekken} (${Object.entries(t.perSoort).map(([s, n]) => `${s} ${n}`).join(', ')})`);
  console.log(`Grootheden ${t.grootheden} · voorgesteld ${tel('voorgesteld')} · waarde niet in citaat ${tel('waarde-niet-in-citaat')} · afgewezen ${tel('afgewezen')} · geen waarde ${tel('geen-waarde')} · fout ${tel('fout')}`);
  console.log(`Plekken: ingevuld ${t.ingevuld} · voorgesteld ${t.voorgesteld} · open ${t.open} · vage termen ${meetbaar.vaag.length} · plichten niet gedekt ${meetbaar.dekking.filter((d) => d.status === 'niet gedekt').length}`);
  console.log(`Aanroepen ${meetbaar.ai.aanroepen} · tokens ${meetbaar.ai.invoerTokens}/${meetbaar.ai.uitvoerTokens} · ${meetbaar.ai.energieWh.toFixed(3)} Wh · ${(meetbaar.duurMs / 1000).toFixed(1)} s`);
  const m = meetbaar.metis;
  if (m) console.log(`Metis ${m.model ?? '-'} · aanroepen ${m.aanroepen} (fouten ${m.fouten}) · tokens ${m.invoerTokens} · ${m.energieWh.toFixed(3)} Wh · ${m.gesignaleerd} voorstellen met kans, ${m.gevlagd} gevlagd${m.beschikbaar ? '' : ` · niet gedraaid: ${m.reden}`}`);
  const kans = (k) => (typeof k.metis?.kans === 'number' ? `Metis ${k.metis.kans.toFixed(2)}${k.metis.spreiding != null ? ` ±${k.metis.spreiding.toFixed(2)}` : ''}` : '');
  const regel = (naam, status, k) => console.log(`  ${naam.padEnd(32)} ${status.padEnd(22)} ${String(k.waarde ?? '-').padEnd(14)} ${String(k.zekerheid).padStart(3)}%  ${kans(k).padEnd(18)} ${k.bron?.bronId ?? ''}`);
  for (const x of v) {
    regel(x.grootheid, x.status, x);
    for (const vl of x.signalen?.vlaggen ?? []) console.log(`  ${''.padEnd(32)} vlag ${vl.code}: ${vl.uitleg}`);
    for (const [i, a] of x.alternatieven.entries()) regel('', `alternatief ${i}`, a);
    for (const a of x.afgewezenKandidaten) console.log(`  ${''.padEnd(32)} ${'afgevallen'.padEnd(22)} ${String(a.waarde ?? '-').padEnd(14)}       ${a.reden}`);
  }
  const mc = meetbaar.metisClausules;
  if (mc) {
    console.log(`Metis per clausule · aanroepen ${mc.aanroepen} (fouten ${mc.fouten}) · tokens ${mc.invoerTokens} · ${mc.energieWh.toFixed(3)} Wh · ${mc.gesignaleerd} clausules met kansen, ${mc.gevlagd} gevlagd${mc.beschikbaar ? '' : ` · niet gedraaid: ${mc.reden}`}`);
    console.log(`Per vlag: ${Object.entries(mc.perVlag).map(([code, n]) => `${code} ${n}`).join(', ')}`);
    for (const c of meetbaar.clausules) {
      if (!c.signalen?.vlaggen.length) continue;
      console.log(`  ${c.id.padEnd(34)} ${c.signalen.vlaggen.map((x) => `${x.code} ${x.kans.toFixed(2)}`).join(', ')}`);
    }
  }
  const ma = meetbaar.metisAfvallers;
  console.log(`Metis per afvaller · aanroepen ${ma.aanroepen} (fouten ${ma.fouten}) · tokens ${ma.invoerTokens} · ${ma.energieWh.toFixed(3)} Wh · ${ma.gesignaleerd} afvallers met kans, ${ma.gevlagd} gevlagd, ${ma.overgeslagen} overgeslagen${ma.beschikbaar ? '' : ` · niet gedraaid: ${ma.reden}`}`);
  for (const a of meetbaar.selectie.afvallers) {
    for (const v of a.signalen?.vlaggen ?? []) console.log(`  ${a.id.padEnd(34)} ${v.code} ${v.kans.toFixed(2)} (${a.regel})`);
  }
  console.log(`Opname: ${doel} (${Math.round(fs.statSync(doel).size / 1024)} kB)`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    await main();
  } catch (fout) {
    console.error(fout.message);
    process.exitCode = 1;
  }
}
