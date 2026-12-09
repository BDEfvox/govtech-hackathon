// A rerun after "incorrect" must follow the ambtenaar's reason: other passages, named sources first,
// never the rejected passage again.
import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { maakNodeDeps } from '../src/node/deps.js';
import { maakAnalyse, voerAiStapUit, heranalyseer } from '../src/analyse.js';
import { passagesVoorHeranalyse } from '../src/bronverwijzing.js';

const deps = maakNodeDeps({ mock: true, opslagMap: fs.mkdtempSync(path.join(os.tmpdir(), 'heranalyse-')) });
const invoer = JSON.parse(fs.readFileSync(new URL('../casussen/hilversum-esb.json', import.meta.url), 'utf8'));
delete invoer.toelichting;

test('passagesVoorHeranalyse: genoemde bron eerst, afgewezen passage nooit', () => {
  const afgewezen = deps.kandidaatPassages['sjabloon:exitplan-3'][0];
  const r = passagesVoorHeranalyse(deps.corpus, { titel: 'Exitplan', tekst: 'Leverancier stelt een exitplan op.', voorberekend: deps.kandidaatPassages['sjabloon:exitplan-3'], afgewezen }, 'Zoek de bron in GIBIT, het exit-artikel.');
  assert.ok(!r.passageIds.includes(afgewezen));
  assert.deepEqual(r.genoemd, ['gibit-2025']);
  assert.ok(r.passageIds[0].startsWith('gibit-2025#'), `eerste passage komt uit GIBIT: ${r.passageIds[0]}`);
});

test('heranalyseer biedt de afgewezen passage niet opnieuw aan en logt de genoemde bron', async () => {
  let a = maakAnalyse(invoer, deps);
  a = await voerAiStapUit(a, deps, { alles: true });
  const s = a.suggesties.find((x) => x.catalogus === 'sjabloon' && x.bron && x.bron.passageId);
  assert.ok(s, 'een sjabloon-suggestie met een gevonden passage');
  const oud = s.bron.passageId;
  const na = await heranalyseer(a, s.id, 'Verkeerde bron; zoek in GIBIT.', deps);
  const nieuw = na.suggesties.find((x) => x.id === s.id);
  assert.equal(nieuw.beoordeling.status, 'opnieuw-geanalyseerd');
  assert.notEqual(nieuw.bron && nieuw.bron.passageId, oud, 'niet dezelfde passage terug');
  const stap = na.log.filter((x) => x.kandidaatId === s.id && x.actie === 'passages-zoeken').at(-1);
  assert.match(stap.uitkomst, /gibit-2025/);
  assert.match(stap.uitkomst, new RegExp(oud.replace(/[#.]/g, '\\$&')));
});
