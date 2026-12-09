// Matrix K×D versie 2 (src/matrix-kd.js): pariteit met seal-formule/matrix.py, en de validatie van casus.kd.
//
// De maatstaf is test/fixtures/matrix-kd-v2-raster.json: wat matrix.py op een raster van invoer antwoordt, gemaakt
// met `python3 scripts/matrix-kd-pariteit.py`. De fixture bewaart ook de sha256 van de bronbestanden; staan die in
// de repo en zijn ze veranderd, dan faalt de test tot het raster opnieuw is gemaakt.
import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MATRIX_KD, MATRIX_HERKOMST, KD_LIMIETEN, V_VRAGEN, kKlasse, dKlasse, sealVanKD, sealUitMatrix, leesKd, regelTekst } from '../src/matrix-kd.js';
import { valideerAanvraag } from '../src/meetbaar-invoer.js';
import { MeetbaarFout } from '../src/meetbaar.js';

const SYSTEEM = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REPO = path.resolve(SYSTEEM, '..');
const raster = JSON.parse(fs.readFileSync(path.join(SYSTEEM, 'test/fixtures/matrix-kd-v2-raster.json'), 'utf8'));
const teksten = (nummers) => nummers.map((n) => raster.teksten[n]);
const OPNIEUW = 'neem de wijziging over in src/matrix-kd.js en draai "python3 scripts/matrix-kd-pariteit.py"';

/** Eén keer vergelijken per rij is te traag met assert; verzamel de verschillen en meld de eerste. */
function gelijk(rijen, port, verwacht) {
  const fout = [];
  for (const r of rijen) {
    const a = JSON.stringify(port(r));
    const b = JSON.stringify(verwacht(r));
    if (a !== b) fout.push({ rij: r, port: a, python: b });
  }
  assert.ok(rijen.length > 0);
  assert.equal(fout.length, 0, `${fout.length} van ${rijen.length} rijen wijken af; eerste: ${JSON.stringify(fout[0])}`);
}

test('matrix: de bron is niet veranderd sinds het raster is gemaakt', () => {
  assert.equal(raster.versie, MATRIX_KD.versie);
  for (const [pad, hash] of Object.entries(raster.sha256)) {
    const vol = path.join(REPO, pad);
    // Zonder seal-formule/ (alleen systeem/ uitgecheckt) blijft het raster de maatstaf.
    if (!fs.existsSync(vol)) continue;
    assert.equal(crypto.createHash('sha256').update(fs.readFileSync(vol)).digest('hex'), hash, `${pad} is veranderd: ${OPNIEUW}`);
  }
});

test('matrix: MATRIX_KD is gelijk aan de regels in matrix-k-d.yaml', () => {
  const { bron, ...spiegel } = MATRIX_KD;
  assert.deepEqual(JSON.parse(JSON.stringify(spiegel)), raster.regels);
  assert.deepEqual([bron.pad, bron.commit], ['seal-formule/matrix-k-d.yaml', 'b097ad5']);
});

test(`matrix: K uit de toets is gelijk aan matrix.py (${raster.k.length} rijen)`, () => {
  gelijk(raster.k, ([stap0, formeel, vt, b3, b4, b7]) => {
    const b = Object.fromEntries([['B3', b3], ['B4', b4], ['B7', b7]].filter(([, x]) => x !== null));
    const r = kKlasse(stap0, b, vt, formeel);
    return [r.klasse, r.regels.map(regelTekst), r.meldingen];
  }, (r) => [r[6], teksten(r[7]), r[8]]);
});

test(`matrix: D uit de toets is gelijk aan matrix.py (${raster.d.length} rijen)`, () => {
  const antwoord = { j: 'ja', n: 'nee', w: 'weet-ik-niet' };
  gelijk(raster.d, ([code, bijzonder, bsnAantal, financieelOfInlog, staatsgeheim]) => {
    const v = Object.fromEntries(V_VRAGEN.flatMap((vraag, i) => (code[i] === '-' ? [] : [[vraag, antwoord[code[i]]]])));
    const r = dKlasse(v, { bijzonder, bsnAantal, financieelOfInlog, staatsgeheim });
    return [r.klasse, r.regels.map(regelTekst), r.meldingen];
  }, (r) => [r[5], teksten(r[6]), r[7]]);
});

test(`matrix: eis en streefniveau zijn gelijk aan seal() uit matrix.py (${raster.seal.length} rijen)`, () => {
  gelijk(raster.seal, ([K, D, atlas, integriteit, wettelijkMinimum, verzwaring, vervangtijd]) => {
    const r = sealVanKD(K, D, { atlas, integriteit, wettelijkMinimum, verzwaring, vervangtijd });
    return [r.eis, r.streef, r.regels.map(regelTekst)];
  }, (r) => [r[7], r[8], teksten(r[9])]);
});

const ketenUit = ({ invoer }) => {
  const r = sealUitMatrix(invoer);
  return [r.K, r.D, r.eis, r.streef, r.regels.map(regelTekst), r.meldingen];
};
const ketenPython = (r) => [`K${r.K}`, `D${r.D}`, r.eis, r.streef, teksten(r.regels), r.meldingen];

test('matrix: de hele keten is gelijk aan matrix.py, ook voor de applicatiefamilies', () => {
  assert.equal(raster.families.length, 15);
  gelijk(raster.families, ketenUit, ketenPython);
  gelijk(raster.keten, ketenUit, ketenPython);
});

test('matrix: onze casussen geven wat matrix.py geeft, en het raster hoort bij de huidige blokken kd', () => {
  const metKd = fs.readdirSync(path.join(SYSTEEM, 'casussen')).filter((f) => f.endsWith('.json')).sort()
    .map((f) => [f.slice(0, -5), JSON.parse(fs.readFileSync(path.join(SYSTEEM, 'casussen', f), 'utf8')).kd])
    .filter(([, kd]) => kd);
  assert.deepEqual(
    raster.casussen.map((c) => [c.naam, c.invoer]),
    metKd.map(([naam, { herkomst, toelichting, ...invoer }]) => [naam, invoer]),
    'een blok kd is veranderd: draai "python3 scripts/matrix-kd-pariteit.py"',
  );
  gelijk(raster.casussen, ketenUit, ketenPython);
});

test('matrix: wat matrix.py weigert, weigert de port ook', () => {
  for (const invoer of raster.fouten) assert.throws(() => sealUitMatrix(invoer), RangeError, JSON.stringify(invoer));
  assert.throws(() => sealVanKD(5, 1), RangeError);
  // Strenger dan matrix.py: tekst of NaN als aantal.
  assert.throws(() => dKlasse({}, { bsnAantal: '5000' }), RangeError);
  assert.throws(() => dKlasse({}, { bsnAantal: Number.NaN }), RangeError);
});

test('matrix: de vorm van de uitkomst', () => {
  const nee = Object.fromEntries(V_VRAGEN.map((v) => [v, 'nee']));
  const r = sealUitMatrix({ stap0: 'kern', b: { B3: 3 }, vervangtijd: 3, v: { ...nee, V5: 'ja' }, verzwaring: true });
  assert.deepEqual([r.K, r.D, r.eis, r.streef, r.meldingen, r.herkomst], ['K2', 'D2', 3, 3, [], MATRIX_HERKOMST]);
  assert.deepEqual(r.regels.map((x) => x.id), ['K-B', 'K-B3', 'K-S0-kern', 'K-V-3', 'D-V5', 'S-CEL', 'S-VERZWARING']);
  // Onbekend is geen "geen niveau" meer (versie 1), maar de hoogste waarde met melding.
  const onbekend = sealUitMatrix({ stap0: 'onbekend', vervangtijd: 4, v: {} });
  assert.deepEqual([onbekend.K, onbekend.D, onbekend.eis, onbekend.streef, onbekend.meldingen], ['K4', 'D4', 4, 4, ['twijfel', 'twijfel']]);
});

test('casus.kd: validatie, ook via de API-invoer', () => {
  const v = Object.fromEntries(V_VRAGEN.map((x) => [x, 'nee']));
  const goed = { stap0: 'kern', vervangtijd: 3, b: { B7: 4 }, v, herkomst: ' aanname van het team ' };
  const body = (kd) => ({
    casus: { naam: 'X', bestuurslaag: 'gemeente', func: { leveringsmodel: 'saas', persoonsgegevens: true }, selectie: { niveau: 2, niveauHerkomst: 'test' }, kd },
    gekozen: ['voorwerp'],
  });
  const lees1 = (kd) => valideerAanvraag(body(kd), { aantalClausules: 119 }).casus.kd;
  assert.deepEqual(leesKd(undefined), { kd: null });
  assert.equal(lees1(undefined), undefined);
  assert.deepEqual(lees1(goed), { ...goed, herkomst: 'aanname van het team' });
  const alles = {
    ...goed, herkomst: 'x', toelichting: ' t ', formeelKritiek: true, bijzonder: false, bsnAantal: 1001, financieelOfInlog: true,
    staatsgeheim: false, atlas: null, integriteit: 5, wettelijkMinimum: 3, verzwaring: true,
  };
  assert.deepEqual(lees1(alles), { ...alles, toelichting: 't' });
  assert.deepEqual(lees1({ stap0: 'onbekend', vervangtijd: 4, v: {}, herkomst: 'x' }), { stap0: 'onbekend', vervangtijd: 4, v: {}, herkomst: 'x' });
  const zonder = (veld) => Object.fromEntries(Object.entries(goed).filter(([k]) => k !== veld));
  for (const [kd, code, veld] of [
    ['kern', 'ongeldige_invoer', /casus\.kd/],
    [{ ...goed, urenZonder: 72 }, 'onbekend_veld', /urenZonder/],
    [{ ...goed, d: 3 }, 'onbekend_veld', /casus\.kd/],
    [{ ...goed, stap0: 'vitaal' }, 'ongeldige_invoer', /stap0/],
    [zonder('vervangtijd'), 'ontbrekend_veld', /vervangtijd/],
    [{ ...goed, vervangtijd: 5 }, 'ongeldige_invoer', /vervangtijd/],
    [zonder('b'), 'ontbrekend_veld', /casus\.kd\.b/],
    [{ ...goed, b: {} }, 'ontbrekend_veld', /casus\.kd\.b/],
    [{ ...goed, b: { B2: 5 } }, 'onbekend_veld', /B2/],
    [{ ...goed, b: { B3: '3' } }, 'ongeldige_invoer', /b\.B3/],
    [zonder('v'), 'ontbrekend_veld', /casus\.kd\.v/],
    [{ ...goed, v: { V9: 'ja' } }, 'onbekend_veld', /V9/],
    [{ ...goed, v: { V1: 'misschien' } }, 'ongeldige_invoer', /v\.V1/],
    [{ ...goed, verzwaring: 'ja' }, 'ongeldige_invoer', /verzwaring/],
    [{ ...goed, bsnAantal: -1 }, 'ongeldige_invoer', /bsnAantal/],
    [{ ...goed, bsnAantal: 1.5 }, 'ongeldige_invoer', /bsnAantal/],
    [{ ...goed, atlas: 'D' }, 'ongeldige_invoer', /atlas/],
    [{ ...goed, integriteit: 0 }, 'ongeldige_invoer', /integriteit/],
    [{ ...goed, wettelijkMinimum: 5 }, 'ongeldige_invoer', /wettelijkMinimum/],
    [zonder('herkomst'), 'ontbrekend_veld', /herkomst/],
    [{ ...goed, herkomst: 'x'.repeat(KD_LIMIETEN.herkomst + 1) }, 'ongeldige_invoer', /te lang/],
    [{ ...goed, toelichting: 5 }, 'ongeldige_invoer', /toelichting/],
  ]) assert.throws(() => lees1(kd), (e) => e instanceof MeetbaarFout && e.code === code && veld.test(e.message), JSON.stringify(kd));
});
