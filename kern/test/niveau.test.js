import test from 'node:test';
import assert from 'node:assert/strict';
import { bepaalNiveau } from '../niveau.js';
import { BUNDEL, CS, gegevens, gecorrigeerd } from './niveau-hulp.js';

const SCOPE = { leveringsmodel: ['saas'], applicaties: 1, toegangLeverancier: 'ja', toegangOnderbouwing: '' };
const kopie = (x) => JSON.parse(JSON.stringify(x));
// Een proefbundel met één extra tendersoort 'proef' met de opgegeven tabelregel.
const metSoort = (soort) => ({ ...BUNDEL, soorten: { proef: { naam: 'Proef', groep: 'Proef', stap0: 'kritiek', formeel: false, b: 3, vervangtijd_band: 2, d: 2, verzwaring: false, onderbouwing: 'Proefregel.', ...soort } } });
const vraag = (bundel, antwoorden, soort = 'proef') => bepaalNiveau(bundel, { tendersoort: soort, gegevens: gegevens(antwoorden), scope: SCOPE });

test('de zestien cellen, letterlijk (M5)', () => {
  const CELLEN = [[2, 2, 3, 4], [2, 2, 3, 4], [3, 3, 3, 4], [3, 3, 3, 4]];
  const B_VOOR_K = [2, 3, 4, 5];
  CELLEN.forEach((rij, k) => rij.forEach((eis, d) => {
    const n = vraag(metSoort({ b: B_VOOR_K[k], vervangtijd_band: 2 + (k === 3 ? 1 : 0), d: d + 1 }), {});
    assert.deepEqual([n.K, n.D, n.eis], [k + 1, d + 1, eis], `K${k + 1} x D${d + 1}`);
    assert.equal(n.streef, k === 3 ? 4 : d === 2 && k === 2 ? 3 : eis, `streef bij K${k + 1} x D${d + 1}`);
  }));
});

test('een andere celwaarde in de bundel verandert de uitkomst (M6h)', () => {
  const bundel = metSoort({ b: 4, d: 1 });
  assert.equal(vraag(bundel, {}).eis, 3);
  const anders = kopie(bundel);
  anders.matrix.matrix[3][1] = 2;
  assert.equal(vraag(anders, {}).eis, 2);
});

test('formeel kritiek blijft minstens K3, ook bij een korte vervangtijd (M4)', () => {
  const n = vraag(metSoort({ stap0: 'kritiek', formeel: true, b: 1, vervangtijd_band: 0 }), {});
  assert.equal(n.K, 3);
  assert.equal(n.stappen.filter((s) => s.stap === 'K').at(-1).uitkomst, 'K3');
  assert.equal(vraag(metSoort({ formeel: false, b: 1, vervangtijd_band: 0 }), {}).K, 1);
});

test('lege invoer: hoogste waarden, blokkerende meldingen, niets stil lager', () => {
  const n = bepaalNiveau(BUNDEL, {});
  assert.deepEqual([n.K, n.D, n.eis, n.geldend, n.bepalend], [4, 4, 4, 4, 'onbekend']);
  // Elke onbeantwoorde vraag geeft een melding; alleen wie het niveau nog kan veranderen houdt definitief tegen
  // (bij een onbekende soort is dat hier alleen levensgevaar en staatsgeheim: K4 met D1 tot D3 is al niveau 3).
  const onbekend = n.meldingen.filter((m) => m.code === 'gegevens-onbekend');
  assert.equal(onbekend.length, BUNDEL.gegevenssoorten.length);
  assert.deepEqual(onbekend.filter((m) => m.ernst === 'blokkeert').map((m) => m.veld), ['gegevens.levensgevaar', 'gegevens.staatsgeheim']);
  assert.ok(onbekend.every((m) => m.kanVeranderen.niveau === (m.ernst === 'blokkeert')));
  assert.equal(n.voorlopig, true);
  assert.ok(n.meldingen.some((m) => m.code === 'tendersoort-onbekend' && m.ernst === 'blokkeert'));
});

test('onbekende tendersoort met alle gegevens beantwoord: K4, D uit D-REST', () => {
  const n = bepaalNiveau(BUNDEL, { tendersoort: 'weet-ik-niet', gegevens: gegevens(), scope: SCOPE });
  assert.deepEqual([n.K, n.D, n.eis, n.streef, n.bepalend], [4, 2, 3, 4, 'onbekend']);
});

test('één antwoord onbekend: de eis stijgt; beantwoorden haalt de blokkade weg', () => {
  const bundel = metSoort({});
  const twijfel = vraag(bundel, { identificatienummer: 'weet-ik-niet' });
  assert.deepEqual([twijfel.D, twijfel.eis, twijfel.bepalend], [3, 3, 'onbekend']);
  assert.deepEqual(twijfel.meldingen.map((m) => [m.code, m.ernst, m.veld]), [['gegevens-onbekend', 'blokkeert', 'gegevens.identificatienummer']]);
  assert.equal(twijfel.voorlopig, true);
  assert.deepEqual(twijfel.bepaaldDoor, [{ veld: 'gegevens.identificatienummer', antwoord: 'weet-ik-niet', label: 'BSN of een ander persoonsnummer', as: 'D' }]);
  // Eerlijke tekst: niet doen alsof de gegevens erin zitten, maar zeggen dat het niet bekend is en daarom zwaar telt.
  assert.ok(twijfel.uitleg.some((z) => z.startsWith('Niet bekend: "BSN of een ander persoonsnummer"')));
  assert.ok(!twijfel.uitleg.includes(BUNDEL.teksten.zinnen.d[3]));
  const beantwoord = vraag(bundel, {});
  assert.deepEqual([beantwoord.eis, beantwoord.meldingen.length], [2, 0]);
});

test("matrix.onbekend 'altijd-hoogste' rekent bij elk onbekend antwoord met D-TWIJFEL", () => {
  const bundel = metSoort({});
  assert.equal(vraag(bundel, { openbaar: 'weet-ik-niet' }).D, 2);
  const streng = { ...bundel, matrix: { ...bundel.matrix, onbekend: 'altijd-hoogste' } };
  assert.equal(vraag(streng, { openbaar: 'weet-ik-niet' }).D, 4);
  assert.throws(() => vraag({ ...bundel, matrix: { ...bundel.matrix, onbekend: 'soms' } }, {}), (e) => e.code === 'bundel-ongeldig');
});

test('verzwaring en ondergrens', () => {
  const zwaar = vraag(metSoort({ verzwaring: true }), {});
  assert.deepEqual([zwaar.eis, zwaar.bepalend], [3, 'verzwaring']);
  assert.equal(vraag(metSoort({ b: 1, d: 1 }), {}).bepalend, 'vloer');
  for (const id of Object.keys(BUNDEL.soorten)) {
    const n = vraag(BUNDEL, {}, id);
    assert.ok(n.eis >= 2 && n.streef >= n.eis, id);
    assert.ok(n.stappen.some((s) => s.stap === 'vloer'), id);
    assert.ok(n.stappen.every((s) => s.regel && s.uitkomst && s.reden && s.bron), id);
    assert.ok(n.uitleg.length >= 2 && n.uitleg.length <= 4, id);
    assert.ok(n.uitleg.every((z) => z && !/\b(K-|D-|CEL-|\{)/.test(z)), id + ': ' + n.uitleg.join(' '));
  }
});

test('een ontbrekend B-antwoord telt als de hoogste', () => {
  assert.equal(vraag(metSoort({ stap0: 'kern', b: null, vervangtijd_band: 3 }), {}).K, 3);
});

test('wettelijk minimum: alleen met vindplaats, en dan de ondergrens', () => {
  const n = vraag(metSoort({ b: 1, d: 1, wettelijk_minimum: 3, wettelijk_bron: 'Proefwet art. 1' }), {});
  assert.deepEqual([n.eis, n.streef, n.bepalend], [3, 3, 'wettelijk-minimum']);
  assert.equal(n.stappen.find((s) => s.stap === 'wettelijk-minimum').bron, 'Proefwet art. 1');
  assert.throws(() => vraag(metSoort({ wettelijk_minimum: 3 }), {}), (e) => e.code === 'bundel-ongeldig');
});

test('de omschrijving stuurt het niveau niet, maar meldt een botsende richtlijn', () => {
  const basis = { tendersoort: 'ict-zaak', gegevens: gegevens(), scope: SCOPE };
  const zonder = bepaalNiveau(BUNDEL, basis);
  const met = bepaalNiveau(BUNDEL, { ...basis, omschrijving: 'Hosting in de Verenigde Staten.' });
  assert.deepEqual({ ...met, meldingen: [] }, { ...zonder, meldingen: [] });
  assert.ok(met.meldingen.some((m) => m.code === 'richtlijn-botst'));
});

test('onbekende waarden worden geweigerd', () => {
  for (const invoer of [{ tendersoort: 'bestaat-niet' }, { gegevens: { onzin: 'ja' } }, { gegevens: { openbaar: 'misschien' } }]) {
    assert.throws(() => bepaalNiveau(BUNDEL, invoer), (e) => e.code === 'invoer-ongeldig');
  }
});

test('gelijk aan de matrix van de oude site: alle tendersoorten × 64 combinaties van de zes gegevenssoorten van toen', () => {
  const ZES = ['openbaar', 'persoonsgegevens', 'identificatienummer', 'bijzonder', 'levensgevaar', 'staatsgeheim'];
  const verschillen = new Set();
  const soorten = CS.tendersoorten.map((t) => t.id);
  assert.equal(soorten.length, 107);
  for (const tendersoort of soorten) {
    for (let bits = 0; bits < 64; bits++) {
      const ja = ZES.filter((id, i) => bits & (1 << i));
      const m = CS.matrix.voorstel({ tender: tendersoort, datasoorten: ja });
      const oud = { ...m, bepalend: m.bepalend === 'atlas' ? 'verzwaring' : m.bepalend };
      const nieuw = bepaalNiveau(BUNDEL, { tendersoort, gegevens: gegevens(Object.fromEntries(ja.map((id) => [id, 'ja']))), scope: SCOPE });
      const kort = (n) => [n.K, n.D, n.eis, n.streef, n.bepalend].join(' ');
      if (kort(oud) !== kort(nieuw)) verschillen.add(tendersoort);
    }
  }
  // Verschillen mogen alleen bij een tendersoort die in correcties.yaml staat.
  const onverklaard = [...verschillen].filter((id) => !gecorrigeerd(id));
  assert.deepEqual(onverklaard, []);
});
