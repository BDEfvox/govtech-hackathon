import { test } from 'node:test';
import assert from 'node:assert/strict';
import { maakAnalyse, voerAiStapUit } from '../src/analyse.js';
import * as bronnen from '../src/bronnen.js';
import { sjabloonStroom } from '../src/regels-sjabloon.js';

const eerste = 'De leverancier levert een actueel exitplan.';
const tweede = 'De opdrachtgever kan alle gegevens exporteren.';
const eis = { id: 'exit', titel: 'Exit', tekst: `${eerste}\n${tweede}` };
const site = {
  sjabloon: { eisen: () => [eis], afgevallen: () => [] },
  artikelen: [{ id: eis.id, niveaus: ['seal2'] }],
  tendersoorten: [],
  regels: { niveaus: [{ id: 'seal2' }], gegevenssoorten: [] },
};
const invoer = {
  naam: 'Proefaankoop', seal: 'seal2',
  func: { leveringsmodel: 'saas', persoonsgegevens: false, bestuurslaag: 'gemeente' },
};
const a = { id: 'bron-a#1', bronId: 'bron-a', plaats: 'art. 1', tekst: eerste.toUpperCase().replace('ACTUEEL ', 'ACTUEEL\n') };
const b = { id: 'bron-b#1', bronId: 'bron-b', plaats: 'art. 2', tekst: tweede };
const corpus = bronnen.laadCorpus({
  bronnen: [{ id: 'bron-a', titel: 'Bron A' }, { id: 'bron-b', titel: 'Bron B' }],
  passages: [a, b],
});
const treffer = (passage) => ({ bronId: passage.bronId, passageId: passage.id, plaats: 'oude plaats' });
const letterlijkeTabel = {
  [bronnen.normaliseer(eerste)]: treffer(a),
  [bronnen.normaliseer(tweede)]: treffer(b),
};
const stroom = (letterlijk) => sjabloonStroom(invoer, site, { corpus, bronnen, letterlijk });

test('een artikel is letterlijk als alle leden in opgeslagen bronnen staan', () => {
  for (const tabel of [letterlijkeTabel, null]) {
    const { kandidaten: [suggestie], stappen } = stroom(tabel);
    assert.equal(suggestie.bron.verificatie, 'letterlijk-in-bron');
    assert.equal(suggestie.bron.citaat, eerste);
    assert.equal(suggestie.bron.plaats, a.plaats);
    assert.match(stappen[0].uitkomst, /Alle leden staan letterlijk/);
  }
});

test('een gedeeltelijke treffer blijft niet-gecontroleerd en gaat naar AI-verificatie', async () => {
  const deps = {
    site, corpus, catalogusVng: { eisen: [] }, provider: { beschikbaar: true },
    sjabloonLetterlijk: { [bronnen.normaliseer(eerste)]: treffer(a) },
    ai: {
      async verifieer(kandidaten) {
        assert.deepEqual(kandidaten.map((k) => k.id), ['sjabloon:exit']);
        return [{ kandidaatId: 'sjabloon:exit', bron: null, steunt: 'nee' }];
      },
    },
  };
  const voor = maakAnalyse(invoer, deps);
  assert.equal(voor.suggesties[0].bron.verificatie, 'niet-gecontroleerd');
  assert.equal(voor.suggesties[0].bron.citaat, null);
  const na = await voerAiStapUit(voor, deps);
  assert.equal(na.suggesties[0].bron.verificatie, 'geen-bron-gevonden');
});

test('een verouderde tabeltreffer telt niet bij een ontbrekende passage, andere bron of andere tekst', () => {
  for (const verouderd of [
    { ...treffer(a), passageId: 'ontbreekt' },
    { ...treffer(a), bronId: b.bronId },
    treffer(b),
  ]) {
    const { kandidaten: [suggestie], stappen } = stroom({ ...letterlijkeTabel, [bronnen.normaliseer(eerste)]: verouderd });
    assert.equal(suggestie.bron.verificatie, 'niet-gecontroleerd');
    assert.equal(suggestie.bron.passageId, null);
    assert.doesNotMatch(stappen[0].uitkomst, /staat letterlijk|staan letterlijk/);
  }
});
