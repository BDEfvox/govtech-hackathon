import { test } from 'node:test';
import assert from 'node:assert/strict';
import { valideer } from '../src/invoer.js';

const basis = () => ({
  naam: 'Zaaksysteem',
  organisatie: 'Gemeente X',
  seal: 'seal3',
  func: { leveringsmodel: 'saas', persoonsgegevens: true, bestuurslaag: 'gemeente' },
});
const velden = (r) => r.fouten.map((f) => f.veld);

test('geldige minimale invoer krijgt standaardwaarden', () => {
  const r = valideer(basis());
  assert.equal(r.ok, true);
  assert.equal(r.invoer.func.onderdeel, 'kernsysteem');
  assert.deepEqual(r.invoer.func.gegevenssoorten, []);
  assert.equal(r.invoer.func.bbn, undefined);
});

test('volledige invoer blijft behouden en getallen worden getallen', () => {
  const r = valideer({
    ...basis(), sealHerkomst: 'Eigen risicoafweging',
    func: { ...basis().func, tendersoort: 'ict-zaak', onderdeel: 'module', gegevenssoorten: ['persoonsgegevens', 'wettelijk', 'persoonsgegevens'], koppelingen: '25', waarde: '790000', looptijdMaanden: 41, kritikaliteit: 'kern', bbn: 'BBN2' },
  });
  assert.equal(r.ok, true);
  assert.equal(r.invoer.func.waarde, 790000);
  assert.equal(r.invoer.func.koppelingen, 25);
  assert.deepEqual(r.invoer.func.gegevenssoorten, ['persoonsgegevens', 'wettelijk']);
  assert.equal(r.invoer.func.bbn, 'BBN2');
});

test('ontbrekende verplichte velden geven Nederlandse foutmeldingen', () => {
  const r = valideer({ func: {} });
  assert.equal(r.ok, false);
  for (const v of ['naam', 'seal', 'func.leveringsmodel', 'func.persoonsgegevens', 'func.bestuurslaag']) assert.ok(velden(r).includes(v), v);
  assert.match(r.fouten.find((f) => f.veld === 'seal').bericht, /SEAL-niveau is verplicht/);
});

test('het systeem kiest het SEAL-niveau nooit zelf', () => {
  const r = valideer({ ...basis(), seal: undefined });
  assert.equal(r.ok, false);
  assert.match(r.fouten[0].bericht, /niet zelf/);
});

test('ongeldige waarden worden per veld gemeld', () => {
  const r = valideer({ ...basis(), seal: 'seal9', func: { leveringsmodel: 'cloudje', persoonsgegevens: 'ja', bestuurslaag: 'land', bbn: 'BBN9', kritikaliteit: 'x', onderdeel: 'y', waarde: -5, looptijdMaanden: 1.5, gegevenssoorten: ['geheim'] } });
  assert.equal(r.ok, false);
  for (const v of ['seal', 'func.leveringsmodel', 'func.persoonsgegevens', 'func.bestuurslaag', 'func.bbn', 'func.kritikaliteit', 'func.onderdeel', 'func.waarde', 'func.looptijdMaanden', 'func.gegevenssoorten']) assert.ok(velden(r).includes(v), v);
});

test('tendersoort en gegevenssoort worden tegen de site-data gecontroleerd als die wordt meegegeven', () => {
  const inv = { ...basis(), func: { ...basis().func, tendersoort: 'bestaat-niet' } };
  assert.equal(valideer(inv).ok, true);
  const r = valideer(inv, { tendersoorten: ['ict-zaak'] });
  assert.equal(r.ok, false);
  assert.deepEqual(velden(r), ['func.tendersoort']);
});

test('onbekende velden, ook svb-velden, worden niet doorgegeven', () => {
  const r = valideer({ ...basis(), svb: ['x'], svbMaatregelen: [1], extra: 1, func: { ...basis().func, svb: true } });
  assert.equal(r.ok, true);
  assert.equal(JSON.stringify(r.invoer).includes('svb'), false);
  assert.equal('extra' in r.invoer, false);
});

test('geen object als invoer', () => {
  assert.equal(valideer(null).ok, false);
  assert.equal(valideer('x').ok, false);
  assert.equal(valideer([]).ok, false);
});
