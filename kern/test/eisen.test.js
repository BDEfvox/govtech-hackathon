import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { kiesEisen, selecteer, plekkenVan } from '../eisen.js';
import { bepaalNiveau } from '../niveau.js';
import { BUNDEL, Voorlopig, gegevens } from './proefbundel.js';

const SCOPE = { leveringsmodel: ['saas'], applicaties: 1, toegangLeverancier: 'ja', toegangOnderbouwing: '' };
const INVOER = { tendersoort: 'ict-zaak', organisatie: 'Gemeente Voorbeeld', gegevens: gegevens({ persoonsgegevens: 'ja' }), scope: SCOPE };
const gekozen = (eisen) => eisen.filter((e) => e.status === 'gekozen');
const REGELS = fileURLToPath(new URL('../../contracten/regels', import.meta.url));
const PYTHON = process.env.PYTHON || 'python3';

function heeftPython() {
  try { execFileSync(PYTHON, ['-c', 'import yaml'], { stdio: 'ignore' }); return true; } catch { return false; }
}
const zonderPython = heeftPython() ? false : 'python3 met pyyaml ontbreekt (zet PYTHON)';

// Draait selecteer.py op een lijst vragen [niveau, tendersoort, scope] en geeft per vraag de uitkomst per eis.
function inPython(vragen) {
  const code = `
import json, sys
sys.path.insert(0, sys.argv[1])
import selecteer as S
uit = []
for niveau, tender, scope in json.load(sys.stdin):
    g, a = S.selecteer(niveau, tender, scope)
    r = {x['id']: ['gekozen', x['vorm'], x['open_vraag']] for x in g}
    r.update({x['id']: ['afgevallen', x['regel'], x['reden']] for x in a})
    uit.append(r)
json.dump(uit, sys.stdout)`;
  return JSON.parse(execFileSync(PYTHON, ['-B', '-c', code, REGELS], { input: JSON.stringify(vragen), maxBuffer: 1 << 28 }));
}
const alsPython = (keuzes) => Object.fromEntries(keuzes.map((k) => [k.eis.id,
  k.status === 'gekozen' ? ['gekozen', k.vorm, k.openVraag] : ['afgevallen', k.regel, k.reden]]));

// Dezelfde vraag in de vorm van selecteer.py en in de vorm van de kern.
function vertaal([niveau, tender, s]) {
  const ds = [...(s.datasoorten || []), ...(s.veldgroepen || []).map((v) => BUNDEL.selectie.veldgroepen[v])];
  return {
    niveau, tendersoorten: [tender].flat().filter(Boolean), scopes: s.omvang || [],
    applicaties: s.schaal?.applicaties || null, datasoorten: ds,
    voorwaarden: Object.fromEntries(Object.entries(s.voorwaarden || {}).map(([id, ja]) =>
      [id, { antwoord: ja ? 'ja' : 'nee', onderbouwing: s.voorwaarden_motivering?.[id] || '' }])),
    geenToegang: s.toegang_leverancier === 'geen' && !!s.toegang_bevestiging,
  };
}

test('de vier casussen: dezelfde eisen als contracten/regels/selecteer.py', { skip: zonderPython }, () => {
  const casussen = JSON.parse(execFileSync(PYTHON, ['-c',
    'import json,sys,yaml; json.dump(yaml.safe_load(open(sys.argv[1], encoding="utf-8")), sys.stdout)', REGELS + '/casussen.yaml']));
  const namen = Object.keys(casussen);
  assert.equal(namen.length, 4);
  const vragen = namen.map((n) => [casussen[n].niveau, casussen[n].tendersoort, casussen[n].scope]);
  inPython(vragen).forEach((verwacht, i) => assert.deepEqual(alsPython(selecteer(BUNDEL, vertaal(vragen[i]))), verwacht, namen[i]));
});

test('combinaties van niveau, soort, scope, omvang, gegevens en voorwaarden: gelijk aan selecteer.py', { skip: zonderPython }, () => {
  const tenders = ['ict-saas', 'soc-ggd', 'ict-datacenter', null];
  const scopes = [[], ['saas'], ['beheer'], ['advies'], ['standaardsoftware', 'advies']];
  const apps = [null, 1, 5, 126];
  const soorten = [['openbaar'], ['identificatienummer'], ['bijzonder']];
  const vragen = [];
  for (const niveau of [2, 3, 4]) for (const t of tenders) for (const omvang of scopes) for (const n of apps) for (const datasoorten of soorten) {
    const i = vragen.length;
    vragen.push([niveau, t, {
      omvang, datasoorten, schaal: n ? { applicaties: n } : {},
      voorwaarden: i % 3 ? { nis2: i % 3 === 1, 'hoog-risico-ai': false } : {},
      voorwaarden_motivering: i % 2 ? { nis2: 'Niet aangewezen.', 'hoog-risico-ai': 'Geen AI.' } : {},
      ...(i % 5 === 0 ? { toegang_leverancier: 'geen', toegang_bevestiging: 'Bijlage E.' } : {}),
    }]);
  }
  inPython(vragen).forEach((verwacht, i) => assert.deepEqual(alsPython(selecteer(BUNDEL, vertaal(vragen[i]))), verwacht, JSON.stringify(vragen[i])));
});

test('elke eis van de bibliotheek komt terug met status, regel en reden', () => {
  for (const niveau of [2, 3, 4]) {
    const eisen = kiesEisen(BUNDEL, INVOER, niveau);
    assert.deepEqual(eisen.map((e) => e.id), BUNDEL.eisen.map((e) => e.id));
    assert.ok(eisen.every((e) => e.regel && e.reden && e.rechtmatigheid.status === 'niet-beoordeeld'));
    assert.ok(gekozen(eisen).every((e) => e.bron));
    assert.ok(eisen.every((e) => !e.tekst.join(' ').includes('{{')), 'variabelen zijn ingevuld');
    assert.ok(eisen.every((e) => !('svb' in e)));
  }
  assert.ok(kiesEisen(BUNDEL, INVOER, 2).some((e) => e.tekst.join(' ').includes('Gemeente Voorbeeld')));
});

test('wettelijke minimumeisen vallen nooit af op scope', () => {
  const eisen = kiesEisen(BUNDEL, { ...INVOER, scope: { leveringsmodel: ['advies'], applicaties: 1, toegangLeverancier: 'nee', toegangOnderbouwing: 'Geen koppeling, geen accounts.' } }, 2);
  assert.ok(eisen.some((e) => e.regel === 'R-SCOPE'), 'er valt wel iets af op scope');
  assert.deepEqual(eisen.filter((e) => e.wettelijk && !['R-NIVEAU', 'R-TENDER', 'R-WETTELIJK', 'R-KERN'].includes(e.regel)).map((e) => e.id), []);
});

test('weet-ik-niet over gegevens of voorwaarde laat geen eis afvallen', () => {
  const nee = gekozen(kiesEisen(BUNDEL, INVOER, 3)).map((e) => e.id);
  const twijfel = new Set(gekozen(kiesEisen(BUNDEL, { ...INVOER, gegevens: gegevens({ bijzonder: 'weet-ik-niet' }), voorwaarden: { nis2: { antwoord: 'weet-ik-niet', onderbouwing: '' } } }, 3)).map((e) => e.id));
  assert.deepEqual(nee.filter((id) => !twijfel.has(id)), []);
});

test('open plekken: herkend met lid en label, grootheid uit de bundel', () => {
  const eis = kiesEisen(BUNDEL, INVOER, 4).find((e) => e.plekken.length > 0);
  assert.equal(eis.plekken[0].id, eis.id + '#1');
  assert.equal(eis.plekken[0].status, 'open');
  assert.ok(eis.tekst[eis.plekken[0].lid].includes('[INVULLEN:'));
  assert.deepEqual(plekkenVan('x', ['[INVULLEN: aantal] dagen'], [{ lid: 0, label: 'aantal', grootheid: 'termijn' }]).map((p) => p.grootheid), ['termijn']);
});

test('de laag van het Kantoor: rechtmatigheid, vervallen, nieuwe tekst en toegevoegde eis', () => {
  const vrij = gekozen(kiesEisen(BUNDEL, INVOER, 3)).filter((e) => !e.wettelijk);
  const wet = kiesEisen(BUNDEL, INVOER, 3).find((e) => e.wettelijk && e.status === 'gekozen');
  const zaak = (status, eis = null) => ({ status, zaakId: 'z1', sinds: '2026-12-10T00:00:00.000Z', eis });
  const stand = {
    [vrij[0].id]: zaak('rechtmatig'), [vrij[1].id]: zaak('vervallen'), [wet.id]: zaak('vervallen'),
    [vrij[2].id]: zaak('rechtmatig', { titel: 'Nieuwe titel', tekst: ['{{opdrachtgever}} beslist binnen [INVULLEN: aantal] dagen.'], hoofdstuk: 'Algemeen', bron: 'Proefbron' }),
    'kantoor-z2': zaak('rechtmatig', { titel: 'Extra eis', tekst: ['Lid een.'], hoofdstuk: 'Algemeen', bron: 'Proefbron' }),
  };
  const eisen = kiesEisen(BUNDEL, INVOER, 3, stand), op = (id) => eisen.find((e) => e.id === id);
  assert.equal(op(vrij[0].id).rechtmatigheid.status, 'rechtmatig');
  assert.deepEqual([op(vrij[1].id).status, op(vrij[1].id).regel], ['afgevallen', 'R-KANTOOR']);
  assert.equal(op(wet.id).status, 'gekozen', 'een wettelijke eis vervalt niet');
  assert.deepEqual([op(vrij[2].id).titel, op(vrij[2].id).tekst[0], op(vrij[2].id).plekken.length], ['Nieuwe titel', 'Gemeente Voorbeeld beslist binnen [INVULLEN: aantal] dagen.', 1]);
  assert.deepEqual([eisen.at(-1).id, eisen.at(-1).status, eisen.at(-1).regel, eisen.length], ['kantoor-z2', 'gekozen', 'R-KANTOOR', BUNDEL.eisen.length + 1]);
});

test('ongeldige vraag wordt geweigerd', () => {
  assert.throws(() => kiesEisen(BUNDEL, INVOER, 1), (e) => e.code === 'niveau-ongeldig');
  assert.throws(() => kiesEisen(BUNDEL, { ...INVOER, scope: { leveringsmodel: ['onzin'] } }, 2), (e) => e.code === 'invoer-ongeldig');
  assert.throws(() => kiesEisen(BUNDEL, { ...INVOER, tendersoort: 'onzin' }, 2), (e) => e.code === 'invoer-ongeldig');
});

test('gelijk aan de voorlopige kern: alle tendersoorten × 64 combinaties van de zes gegevenssoorten', () => {
  const ZES = Voorlopig.naslag().gegevenssoorten.map((g) => g.id);
  const kern = (eisen) => JSON.stringify(eisen.map((e) => [e.id, e.status, e.regel, e.openVragen, e.tekst, e.plekken.length, e.bron, e.wettelijk]));
  const afwijkend = new Set();
  for (const { id: tendersoort } of Voorlopig.naslag().tendersoorten) {
    for (let bits = 0; bits < 64; bits++) {
      const zes = Object.fromEntries(ZES.map((id, i) => [id, bits & (1 << i) ? 'ja' : 'nee']));
      const invoer = { ...INVOER, tendersoort, gegevens: gegevens(zes) };
      const niveau = bepaalNiveau(BUNDEL, invoer).eis;
      if (kern(kiesEisen(BUNDEL, invoer, niveau)) !== kern(Voorlopig.kiesEisen({ ...invoer, gegevens: zes }, niveau))) afwijkend.add(tendersoort);
    }
  }
  // {{gegevens}} somt de gegevenssoorten van de bundel op: dat mag alleen schelen als de bundel andere namen of soorten kent.
  assert.deepEqual([...afwijkend], []);
});
