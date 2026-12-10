import { test } from 'node:test';
import { deepEqual, equal, ok, match } from 'node:assert/strict';
import { velden } from './hulp.js';
import { valideer } from '../src/meetbaar-invoer.js';

const basis = () => ({
  naam: 'Zaaksysteem',
  organisatie: 'Gemeente X',
  seal: 'seal3',
  func: { leveringsmodel: 'saas', persoonsgegevens: true, bestuurslaag: 'gemeente' },
});
const foutVelden = (r) => r.fouten.map((f) => f.veld);

test('geldige minimale invoer krijgt standaardwaarden', () => {
  const r = valideer(basis());
  velden(r, { ok: true, 'invoer.func.onderdeel': 'kernsysteem', 'invoer.func.gegevenssoorten': [] });
  equal(r.invoer.func.bbn, undefined);
});

test('volledige invoer blijft behouden en getallen worden getallen', () => {
  const r = valideer({
    ...basis(), sealHerkomst: 'Eigen risicoafweging',
    func: { ...basis().func, tendersoort: 'ict-zaak', onderdeel: 'module', gegevenssoorten: ['persoonsgegevens', 'wettelijk', 'persoonsgegevens'], koppelingen: '25', waarde: '790000', looptijdMaanden: 41, kritikaliteit: 'kern', bbn: 'BBN2' },
  });
  velden(r, {
    ok: true, 'invoer.func.waarde': 790000, 'invoer.func.koppelingen': 25,
    'invoer.func.gegevenssoorten': ['persoonsgegevens', 'wettelijk'], 'invoer.func.bbn': 'BBN2',
  });
});

test('Nederlandse punten groeperen duizendtallen en een komma scheidt decimalen', () => {
  for (const [waarde, verwacht] of [
    ['790.000', 790000],
    ['1.790.000,50', 1790000.5],
    ['790000', 790000],
    ['790000,50', 790000.5],
    [790.25, 790.25],
  ]) {
    const r = valideer({ ...basis(), func: { ...basis().func, waarde } });
    equal(r.ok, true, String(waarde));
    equal(r.invoer.func.waarde, verwacht);
  }
});

test('punten buiten Nederlandse duizendtalgroepen geven een duidelijke fout', () => {
  for (const waarde of ['790.00', '7900.000', '790.000,500', '790,000.50', '1.2.3']) {
    const r = valideer({ ...basis(), func: { ...basis().func, waarde } });
    equal(r.ok, false, waarde);
    deepEqual(foutVelden(r), ['func.waarde']);
    match(r.fouten[0].bericht, /gewoon getal zonder punten/);
  }
});

test('zonder persoonsgegevens zijn gewone en bijzondere persoonsgegevens geen geldige gegevenssoort', () => {
  const func = { ...basis().func, persoonsgegevens: false };
  for (const soort of ['persoonsgegevens', 'bijzonder']) {
    const r = valideer({ ...basis(), func: { ...func, gegevenssoorten: ['wettelijk', soort] } });
    equal(r.ok, false);
    deepEqual(foutVelden(r), ['func.gegevenssoorten']);
    match(r.fouten[0].bericht, /geen persoonsgegevens worden verwerkt/);
  }
  equal(valideer({ ...basis(), func: { ...func, gegevenssoorten: ['wettelijk'] } }).ok, true);
});

test('een omschrijving mag ontbreken of leeg zijn en moet anders tekst zijn', () => {
  for (const omschrijving of [null, 123, false, {}]) {
    const r = valideer({ ...basis(), func: { ...basis().func, omschrijving } });
    equal(r.ok, false);
    deepEqual(foutVelden(r), ['func.omschrijving']);
    match(r.fouten[0].bericht, /omschrijving moet tekst zijn/);
  }
  for (const omschrijving of [undefined, '', '  Een zaaksysteem  ']) {
    const r = valideer({ ...basis(), func: { ...basis().func, omschrijving } });
    equal(r.ok, true);
    equal(r.invoer.func.omschrijving, omschrijving?.trim() ?? '');
  }
});

test('ontbrekende verplichte velden geven Nederlandse foutmeldingen', () => {
  const r = valideer({ func: {} });
  equal(r.ok, false);
  for (const v of ['naam', 'seal', 'func.leveringsmodel', 'func.persoonsgegevens', 'func.bestuurslaag']) ok(foutVelden(r).includes(v), v);
  match(r.fouten.find((f) => f.veld === 'seal').bericht, /SEAL-niveau is verplicht/);
});

test('het systeem kiest het SEAL-niveau nooit zelf', () => {
  const r = valideer({ ...basis(), seal: undefined });
  equal(r.ok, false);
  match(r.fouten[0].bericht, /niet zelf/);
});

test('ongeldige waarden worden per veld gemeld', () => {
  const r = valideer({ ...basis(), seal: 'seal9', func: { leveringsmodel: 'cloudje', persoonsgegevens: 'ja', bestuurslaag: 'land', bbn: 'BBN9', kritikaliteit: 'x', onderdeel: 'y', waarde: -5, looptijdMaanden: 1.5, gegevenssoorten: ['geheim'] } });
  equal(r.ok, false);
  for (const v of ['seal', 'func.leveringsmodel', 'func.persoonsgegevens', 'func.bestuurslaag', 'func.bbn', 'func.kritikaliteit', 'func.onderdeel', 'func.waarde', 'func.looptijdMaanden', 'func.gegevenssoorten']) ok(foutVelden(r).includes(v), v);
});

test('onbekende velden, ook svb-velden, worden niet doorgegeven', () => {
  const r = valideer({ ...basis(), svb: ['x'], svbMaatregelen: [1], extra: 1, func: { ...basis().func, svb: true } });
  equal(r.ok, true);
  equal(JSON.stringify(r.invoer).includes('svb'), false);
  equal('extra' in r.invoer, false);
});

test('geen object als invoer', () => {
  equal(valideer(null).ok, false);
  equal(valideer('x').ok, false);
  equal(valideer([]).ok, false);
});
