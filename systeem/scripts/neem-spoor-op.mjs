// Neemt één volledige analyse op met elke AI-aanroep erin (de catalogus-pijplijn).
// Let op: het prototype bronnen-eerst (ui/prototype/) speelt nu de bronnen-eerst-opname af en gebruikt scripts/neem-bronnen-op.mjs.
// Dit script schrijft daarom naar data/proef/ en niet naar ui/prototype/.
//   node scripts/neem-spoor-op.mjs [casussen/hilversum-esb.json] [--mock] [--uit data/proef/spoor-hilversum.json]
// Zonder --mock gebruikt dit GreenPT (sleutel uit systeem/.env) en kost het één echte run (~100 aanroepen).
import fs from 'node:fs';
import path from 'node:path';
import { maakAnalyse, voerAiStapUit } from '../src/analyse.js';
import { metSpoor } from '../src/ai/spoor.js';
import { VLAG_DREMPEL } from '../src/ai/signalen.js';
import { maakNodeDeps, SYSTEEM } from '../src/node/deps.js';

const args = process.argv.slice(2);
const mock = args.includes('--mock');
const uitIdx = args.indexOf('--uit');
const casusPad = args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--uit') || 'casussen/hilversum-esb.json';
const uitPad = path.resolve(SYSTEEM, uitIdx >= 0 ? args[uitIdx + 1] : `data/proef/spoor-${path.basename(casusPad, '.json').split('-')[0]}${mock ? '-mock' : ''}.json`);

const deps = maakNodeDeps({ mock });
if (!deps.provider?.beschikbaar) {
  console.error(`AI niet beschikbaar: ${deps.provider?.reden || 'geen provider'}. Zet GREENPT_API_KEY in systeem/.env of gebruik --mock.`);
  process.exit(2);
}
const { provider, spoor } = metSpoor(deps.provider);
deps.provider = provider;

const invoer = JSON.parse(fs.readFileSync(path.resolve(SYSTEEM, casusPad), 'utf8'));
const t0 = Date.now();
let analyse = maakAnalyse(invoer, deps);
const stukken = [{ nr: 0, fase: 'regels', ms: Date.now() - t0, status: analyse.status, voortgang: analyse.voortgang }];

for (let nr = 1; nr <= 30 && analyse.status !== 'klaar' && analyse.status !== 'klaar-zonder-ai'; nr++) {
  spoor.stuk = nr;
  spoor.fase = analyse.voortgang.stap;
  const begin = Date.now();
  analyse = await voerAiStapUit(analyse, deps);
  stukken.push({ nr, fase: spoor.fase, ms: Date.now() - begin, status: analyse.status, voortgang: analyse.voortgang });
  console.log(`stuk ${nr} (${spoor.fase}): ${Date.now() - begin} ms → ${analyse.status} ${JSON.stringify(analyse.voortgang)}`);
}

// Koppel elke aanroep aan de eisen waar hij over ging.
const sleutel = (titel, tekst) => `${titel}\u0000${tekst}`;
const perTekst = new Map(analyse.suggesties.map((s) => [sleutel(s.titel, s.tekst), s.id]));
for (const a of spoor.aanroepen) {
  if (a.soort === 'chat') a.kandidaten = [...(a.gebruiker || '').matchAll(/^### EIS (\S+)/gm)].map((m) => m[1]);
  else a.kandidaten = [perTekst.get(sleutel(a.state?.eis?.titel, a.state?.eis?.tekst))].filter(Boolean);
}

const totalen = {};
for (const a of spoor.aanroepen) {
  const t = (totalen[a.fase] ??= { aanroepen: 0, mislukt: 0, invoerTokens: 0, uitvoerTokens: 0, energieWh: 0, co2Gram: 0, ms: 0 });
  t.aanroepen++;
  if (a.fout) t.mislukt++;
  t.invoerTokens += a.impact?.invoerTokens ?? 0;
  t.uitvoerTokens += a.impact?.uitvoerTokens ?? 0;
  t.energieWh += a.impact?.energieWh ?? 0;
  t.co2Gram += a.impact?.co2Gram ?? 0;
  t.ms += a.ms ?? 0;
}

const opname = {
  versie: 1,
  gemaakt: new Date().toISOString(),
  casus: path.basename(casusPad, '.json'),
  provider: mock ? 'mock' : 'greenpt',
  uitleg: mock
    ? 'Opname met de offline mock: geen echte modeluitslagen, alleen om het lab te testen.'
    : 'Opname van één echte analyse met GreenPT (chat-model en Metis). Het lab speelt deze opname af; er worden geen nieuwe aanroepen gedaan.',
  modellen: { chat: deps.provider.chatModel ?? null, signaal: deps.provider.signaalModel ?? null },
  drempels: { vlag: VLAG_DREMPEL },
  stukken,
  totalen,
  aanroepen: spoor.aanroepen,
  analyse,
};

const json = JSON.stringify(opname);
// Geen sleutel in het bestand, en niets uit de vertrouwelijke maatregelenbibliotheek.
const sleutelWaarde = process.env.GREENPT_API_KEY;
if (sleutelWaarde && json.includes(sleutelWaarde)) { console.error('STOP: de API-sleutel staat in de opname.'); process.exit(1); }
if (/"[^"]*(svb|atlas)[^"]*":/i.test(json) || /SVB-maatregel|ATLAS/i.test(json)) { console.error('STOP: SVB/ATLAS-materiaal in de opname.'); process.exit(1); }

fs.mkdirSync(path.dirname(uitPad), { recursive: true });
fs.writeFileSync(uitPad, json);
console.log(`\nTotaal ${Math.round((Date.now() - t0) / 1000)} s, ${spoor.aanroepen.length} aanroepen, ${(json.length / 1024).toFixed(0)} KB → ${uitPad}`);
for (const [fase, t] of Object.entries(totalen)) {
  console.log(`  ${fase.padEnd(12)} ${String(t.aanroepen).padStart(3)} aanroepen (${t.mislukt} mislukt), tokens in ${t.invoerTokens}, uit ${t.uitvoerTokens}, ${t.energieWh.toFixed(2)} Wh, ${(t.ms / 1000).toFixed(1)} s modeltijd`);
}
