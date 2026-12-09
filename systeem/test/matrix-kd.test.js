// Matrix K×D (src/matrix-kd.js): dezelfde eigenschappen als seal-formule/test_matrix.py (PR 20 @ d02ab44), de
// validatie van casus.kd, en een pariteitstest met de YAML zodra die in de repo staat.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MATRIX_KD, KD_LIMIETEN, kKlasse, sealUitMatrix, leesKd } from '../src/matrix-kd.js';
import { valideerAanvraag } from '../src/meetbaar-invoer.js';
import { MeetbaarFout } from '../src/meetbaar.js';

const STAP0 = ['kritiek', 'kern', 'ondersteunend'];
const UREN = [0, 0.02, 1, 4, 5, 24, 72, 73, 168, 336, 337, 720, 10_000];
const D = [1, 2, 3, 4];
const seal = (stap0, urenZonder, d, regels) => sealUitMatrix({ stap0, urenZonder, d }, regels);
const klasse = (stap0, uren) => kKlasse(stap0, uren).klasse;

test('matrix: 4 is overal het hoogste en de eis ligt nooit boven het streefniveau', () => {
  for (const s of STAP0) for (const u of UREN) for (const d of D) {
    const r = seal(s, u, d);
    assert.ok(0 <= r.eis && r.eis <= r.streef && r.streef <= 4, `${s} ${u} D${d}`);
  }
});

test('matrix: grenzen van K uit de tijd', () => {
  assert.deepEqual(
    [['kritiek', 0], ['kritiek', 4], ['kritiek', 5], ['kritiek', 72], ['kern', 73], ['kern', 336], ['kern', 720], ['ondersteunend', 720]].map(([s, u]) => klasse(s, u)),
    [4, 4, 3, 3, 2, 2, 1, 1],
  );
});

test('matrix: stap 0 begrenst K en meldt de botsing', () => {
  for (const [stap0, uren, k] of [['kern', 1, 2], ['ondersteunend', 1, 1], ['kritiek', 720, 3]]) {
    const r = kKlasse(stap0, uren);
    assert.equal(r.klasse, k);
    assert.equal(r.meldingen.length, 1);
  }
  assert.deepEqual(kKlasse(' Kern ', 72).meldingen, ["Uitvalduur wijst op K3, stap 0 'kern' geeft K2. De proceseigenaar kijkt stap 0 of de uitvalduur opnieuw na."]);
  assert.deepEqual(kKlasse('kritiek', 24).meldingen, []);
});

test('matrix: onbekend geeft nooit stil een getal', () => {
  for (const d of D) {
    for (const r of [seal('onbekend', 1, d), seal('kritiek', null, d), seal('kern', undefined, d)]) {
      assert.deepEqual([r.K, r.D, r.eis, r.streef], [null, `D${d}`, null, null]);
      assert.match(r.meldingen[0], /Geen niveau/);
    }
  }
  // Zoals matrix.py: "onbekend" wordt vóór de controle op negatieve uren afgehandeld.
  assert.equal(klasse('onbekend', -1), null);
});

test('matrix: de cellen, en de matrix stijgt nooit omlaag', () => {
  assert.deepEqual([1, 2, 3, 4].map((k) => D.map((d) => MATRIX_KD.matrix[k][d])), [[0, 2, 3, 4], [2, 2, 3, 4], [3, 3, 3, 4], [3, 3, 3, 4]]);
  const m = MATRIX_KD.matrix;
  for (const k of [1, 2, 3, 4]) for (const d of [1, 2, 3]) assert.ok(m[k][d] <= m[k][d + 1]);
  for (const k of [1, 2, 3]) for (const d of D) assert.ok(m[k][d] <= m[k + 1][d]);
});

test('matrix: langer zonder kunnen of een lagere D geeft nooit een hogere eis', () => {
  for (const s of STAP0) for (const d of D) {
    const eisen = UREN.map((u) => seal(s, u, d).eis);
    assert.deepEqual(eisen, [...eisen].sort((a, b) => b - a), `${s} D${d}`);
  }
  for (const s of STAP0) for (const u of UREN) {
    const eisen = D.map((d) => seal(s, u, d).eis);
    assert.deepEqual(eisen, [...eisen].sort((a, b) => a - b), `${s} ${u}`);
  }
});

test('matrix: de hoeken, D4 geeft altijd 4 en K4 streeft naar 4', () => {
  assert.equal(seal('ondersteunend', 720, 1).eis, 0);
  assert.deepEqual(seal('kritiek', 0, 4), { K: 'K4', D: 'D4', eis: 4, streef: 4, meldingen: [], herkomst: 'matrix K×D (voorlopig, PR 20 @ d02ab44)' });
  const r = seal('kritiek', 1, 2);
  assert.deepEqual([r.K, r.eis, r.streef], ['K4', 3, 4]);
  for (const s of STAP0) for (const u of UREN) {
    assert.equal(seal(s, u, 4).eis, 4);
    assert.ok(seal(s, u, 3).eis >= 3);
  }
  const hard = seal('kritiek', 1, 2, { ...MATRIX_KD, k4_harde_eis_4: true });
  assert.deepEqual([hard.eis, hard.streef], [4, 4]);
});

test('matrix: ongeldige invoer is een fout', () => {
  assert.throws(() => seal('vitaal', 1, 2), /stap 0/);
  assert.throws(() => seal('kern', 1, 5), /D moet/);
  assert.throws(() => seal('kern', 1, '3'), /D moet/);
  assert.throws(() => seal('kern', -1, 2), /negatief/);
  assert.throws(() => seal('kern', Number.NaN, 2), /getal/);
  assert.throws(() => seal('kern', '72', 2), /getal/);
  assert.throws(() => seal(undefined, 1, 2), /stap 0/);
});

test('casus.kd: validatie, ook via de API-invoer', () => {
  const goed = { stap0: 'kern', urenZonder: 72, d: 3, herkomst: ' aanname van het team ' };
  const body = (kd) => ({
    casus: { naam: 'X', bestuurslaag: 'gemeente', func: { leveringsmodel: 'saas', persoonsgegevens: true }, selectie: { niveau: 2, niveauHerkomst: 'test' }, kd },
    gekozen: ['voorwerp'],
  });
  const lees1 = (kd) => valideerAanvraag(body(kd), { aantalClausules: 119 }).casus.kd;
  assert.deepEqual(leesKd(undefined), { kd: null });
  assert.equal(lees1(undefined), undefined);
  assert.deepEqual(lees1(goed), { ...goed, herkomst: 'aanname van het team' });
  assert.deepEqual(lees1({ ...goed, urenZonder: null, toelichting: ' t ' }), { stap0: 'kern', urenZonder: null, d: 3, herkomst: 'aanname van het team', toelichting: 't' });
  const { urenZonder, ...zonderUren } = goed;
  const { herkomst, ...zonderHerkomst } = goed;
  for (const [kd, code, veld] of [
    ['kern', 'ongeldige_invoer', /casus\.kd/],
    [{ ...goed, uren: 1 }, 'onbekend_veld', /uren/],
    [{ ...goed, stap0: 'vitaal' }, 'ongeldige_invoer', /stap0/],
    [{ ...goed, urenZonder: -1 }, 'ongeldige_invoer', /urenZonder/],
    [{ ...goed, urenZonder: '72' }, 'ongeldige_invoer', /urenZonder/],
    [zonderUren, 'ontbrekend_veld', /urenZonder/],
    [{ ...goed, d: 0 }, 'ongeldige_invoer', /casus\.kd\.d/],
    [{ ...goed, d: 2.5 }, 'ongeldige_invoer', /casus\.kd\.d/],
    [zonderHerkomst, 'ontbrekend_veld', /herkomst/],
    [{ ...goed, herkomst: 'x'.repeat(KD_LIMIETEN.herkomst + 1) }, 'ongeldige_invoer', /te lang/],
    [{ ...goed, toelichting: 5 }, 'ongeldige_invoer', /toelichting/],
  ]) assert.throws(() => lees1(kd), (e) => e instanceof MeetbaarFout && e.code === code && veld.test(e.message), JSON.stringify(kd));
});

// ---------------------------------------------------------------------------------------------
// Pariteit met de bron. MATRIX_KD spiegelt versie 1 (d02ab44); die staat vastgezet in test/fixtures/, omdat
// seal-formule/matrix-k-d.yaml op main sindsdien versie 2 is (andere opbouw, nog niet overgenomen). Met
// MATRIX_KD_YAML=<pad> kan de test tegen een andere versie 1 draaien.

const HIER = path.dirname(fileURLToPath(import.meta.url));
const YAML_PAD = process.env.MATRIX_KD_YAML || path.resolve(HIER, 'fixtures/matrix-k-d-v1.yaml');
const REPO_YAML = path.resolve(HIER, '../../seal-formule/matrix-k-d.yaml');
const repoVersie = fs.existsSync(REPO_YAML) ? Number(/^versie:\s*(\d+)/m.exec(fs.readFileSync(REPO_YAML, 'utf8'))?.[1]) : null;

/** Kleine parser voor precies dit bestand: ingesprongen sleutels, lijsten, en {…}/[…] op één regel. Geen npm-pakket. */
function leesYaml(tekst) {
  const buitenTekst = (s, patroon, fn) => s.replace(new RegExp(`"(?:[^"\\\\]|\\\\.)*"|${patroon}`, 'g'), (m, ...g) => (m.startsWith('"') ? m : fn(m, ...g)));
  const waarde = (s) => {
    if (/^[[{]/.test(s)) return JSON.parse(buitenTekst(s, '([{,]\\s*)(\\w+):', (m, voor, sleutel) => `${voor}"${sleutel}":`));
    if (/^(".*"|null|true|false|-?\d+(\.\d+)?)$/.test(s)) return JSON.parse(s);
    return s;
  };
  const regels = tekst.split('\n')
    .map((r) => buitenTekst(r, '#.*$', () => '').trimEnd())
    .filter(Boolean)
    .map((r) => ({ inspring: r.length - r.trimStart().length, inhoud: r.trim() }));
  let i = 0;
  const blok = (inspring) => {
    const lijst = regels[i].inhoud.startsWith('- ');
    const uit = lijst ? [] : {};
    while (i < regels.length && regels[i].inspring === inspring) {
      const { inhoud } = regels[i++];
      if (lijst) {
        uit.push(waarde(inhoud.slice(2)));
        continue;
      }
      const m = /^(\w+):(?:\s+(.*))?$/.exec(inhoud);
      assert.ok(m, `onleesbare regel in de YAML: ${inhoud}`);
      uit[m[1]] = m[2] !== undefined ? waarde(m[2]) : blok(regels[i].inspring);
    }
    return uit;
  };
  const uit = blok(0);
  assert.equal(i, regels.length, 'niet de hele YAML gelezen');
  return uit;
}

function vergelijkMetYaml(pad) {
  const { bron, ...spiegel } = MATRIX_KD;
  assert.deepEqual(leesYaml(fs.readFileSync(pad, 'utf8')), spiegel);
}

test('matrix: MATRIX_KD is gelijk aan de vastgezette bron (versie 1, d02ab44)', () => vergelijkMetYaml(YAML_PAD));

test('matrix: MATRIX_KD is gelijk aan seal-formule/matrix-k-d.yaml', {
  skip: repoVersie === MATRIX_KD.versie ? false
    : `seal-formule/matrix-k-d.yaml is versie ${repoVersie}, de spiegel is versie ${MATRIX_KD.versie}; nog niet overgenomen`,
}, () => vergelijkMetYaml(REPO_YAML));
