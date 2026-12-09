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

function afgewezenSuggestie(signaalBron = 'metis') {
  const a = maakAnalyse(invoer, deps);
  const s = a.suggesties.find((x) => x.id === 'sjabloon:exitplan-3');
  const passageId = deps.kandidaatPassages[s.id][0];
  const passage = deps.corpus.passages.find((p) => p.id === passageId);
  const bron = deps.corpus.bronnen.find((b) => b.id === passage.bronId);
  s.bron = {
    ...s.bron, bronId: bron.id, url: bron.url, passageId, plaats: passage.plaats, citaat: passage.tekst,
    verificatie: 'onderbouwd-met-citaat', gevondenDoor: 'chat-llm',
  };
  s.uitleg = 'Afgewezen uitleg.';
  s.signalen = { bron: signaalBron, relevantie: 0.9, bronSteunt: 0.8, vlaggen: [] };
  s.beoordeling = { status: 'incorrect', door: 'Sanne', op: a.aangemaakt, toelichting: 'Verkeerde bron.', geschiedenis: [] };
  return { a, s };
}

for (const [vorm, verifieer] of [
  ['retourneert een fout', async ([k]) => [{ kandidaatId: k.id, fout: 'time-out' }]],
  ['gooit een fout', async () => { throw new Error('time-out'); }],
]) {
  test(`heranalyse die ${vorm} wist de afgewezen onderbouwing en houdt het oordeel`, async () => {
    const { a, s } = afgewezenSuggestie();
    const na = await heranalyseer(a, s.id, 'Zoek een andere bron.', { ...deps, ai: { verifieer } });
    const nieuw = na.suggesties.find((x) => x.id === s.id);
    for (const veld of ['bronId', 'citaat', 'plaats', 'url', 'passageId', 'gevondenDoor']) {
      assert.equal(nieuw.bron[veld], null, veld);
    }
    assert.equal(nieuw.uitleg, null);
    assert.equal(nieuw.bron.verificatie, 'niet-gecontroleerd');
    assert.equal(nieuw.bron.reden, 'AI-controle mislukt: time-out');
    assert.equal(nieuw.signalen.bron, 'niet-gedraaid');
    assert.equal(nieuw.signalen.bronSteunt, null);
    const { geschiedenis, ...oordeel } = nieuw.beoordeling;
    assert.deepEqual(oordeel, { status: 'incorrect', door: 'Sanne', op: a.aangemaakt, toelichting: 'Verkeerde bron.' });
    assert.equal(geschiedenis.length, 1);
    assert.deepEqual(geschiedenis[0].heranalyseFout, { reden: nieuw.bron.reden, afgewezenPassageId: s.bron.passageId });
    assert.deepEqual(geschiedenis[0].bron, s.bron);
    assert.ok(na.log.some((stap) => stap.actie === 'verificatie' && /time-out/.test(stap.uitkomst)));

    const opnieuw = await heranalyseer(na, s.id, 'Probeer het opnieuw.', {
      ...deps,
      ai: {
        async verifieer([k]) {
          assert.ok(!k.passageIds.includes(s.bron.passageId));
          return [{ kandidaatId: k.id, bron: null, steunt: 'nee' }];
        },
        async signaleer() {
          return { [s.id]: { bron: 'mock', relevantie: 0.5, bronSteunt: null, vlaggen: [] } };
        },
      },
    });
    const hersteld = opnieuw.suggesties.find((x) => x.id === s.id);
    assert.equal(hersteld.beoordeling.status, 'opnieuw-geanalyseerd');
    assert.equal(hersteld.signalen.bron, 'mock');
  });
}

for (const [vorm, signaalBron, signaleer, reden] of [
  ['aanroep gooit', 'metis', async () => { throw new Error('time-out'); }, 'Metis-aanroep mislukt: time-out'],
  ['Map zonder resultaat', 'metis', async () => new Map(), 'Metis gaf geen uitslag voor deze eis.'],
  ['object zonder resultaat', 'mock', async () => ({}), 'Metis gaf geen uitslag voor deze eis.'],
]) {
  test(`geslaagde heranalyse wist oude scores als Metis faalt (${vorm})`, async () => {
    const { a, s } = afgewezenSuggestie(signaalBron);
    const passage = deps.corpus.passages.find((p) => p.bronId === s.bron.bronId && p.id !== s.bron.passageId);
    assert.ok(passage);
    const bron = { ...s.bron, passageId: passage.id, plaats: passage.plaats, citaat: passage.tekst };
    const ai = {
      verifieer: async ([k]) => [{ kandidaatId: k.id, bron, steunt: 'ja', uitleg: 'Nieuwe uitleg.' }],
      signaleer,
    };
    const na = await heranalyseer(a, s.id, 'Zoek een andere passage.', { ...deps, ai });
    const nieuw = na.suggesties.find((x) => x.id === s.id);
    assert.equal(nieuw.beoordeling.status, 'opnieuw-geanalyseerd');
    assert.equal(nieuw.bron.passageId, passage.id);
    assert.equal(nieuw.uitleg, 'Nieuwe uitleg.');
    assert.deepEqual(nieuw.signalen, { bron: 'niet-gedraaid', relevantie: null, bronSteunt: null, vlaggen: [], reden });
  });
}
