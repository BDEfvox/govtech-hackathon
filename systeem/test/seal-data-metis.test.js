// Het Metis-signaal en de optionele velden op het tabblad "SEAL-eisen": de pure helpers uit ui/proef/seal-data.js,
// op namaakgegevens en op de echte Metis-opnames.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as SE from '../ui/proef/seal-data.js';
import { controleerSealMetis, metisVoorEis } from '../ui/proef/seal-metis.js';
import { CASUSSEN } from '../ui/proef/casussen.js';
import { sealEisenVoor } from '../src/seal-meetbaar.js';
import { SEAL_VLAG_REGELS } from '../src/seal-eisen-metis.js';
import { metMatrixProfiel } from '../ui/proef/proef-data.js';
import * as kern from '../src/meetbaar.js';

const lees = (naam) => JSON.parse(fs.readFileSync(new URL(`../ui/proef/${naam}.json`, import.meta.url), 'utf8'));

const record = (extra = {}) => ({
  vlaggen: [{ code: 'maas', kans: 0.7, uitleg: 'u1' }, { code: 'koppeling-twijfel', niveau: 4, kans: 0.2, uitleg: 'u2' }],
  eis: { kansen: { toetsbaar: 0.9, maas: 0.7, uitsluiting: 0.1, relevant: 0.8 } },
  koppeling: { sealNiveau: 3, gekozen: 4, kandidaten: [{ niveau: 3, naam: 'c', kans: 0.4, kansen: [0.3, 0.5], spreiding: 0.2 }, { niveau: 4, naam: 'd', kans: 0.2, kansen: [0.2], spreiding: null }] },
  ...extra,
});
const ok = (metis) => ({ status: 'ok', metis });

test('elke vlagcode van Metis heeft een Nederlands label', () => {
  assert.deepEqual(Object.keys(SE.SEAL_VLAG_LABEL).sort(), Object.keys(SEAL_VLAG_REGELS).sort());
});

test('samenvatting: labels, gemarkeerde kansen en het gekozen niveau', () => {
  const m = SE.metisSamenvatting(record());
  assert.deepEqual(m.vlaggen.map((v) => v.label), ['mogelijke maas', 'twijfel over het niveau']);
  assert.deepEqual(m.kansen.map((k) => [k.id, k.kans, k.vlag]), [['toetsbaar', 0.9, false], ['maas', 0.7, true], ['uitsluiting', 0.1, false], ['relevant', 0.8, false]]);
  assert.deepEqual(m.koppeling.kandidaten.map((k) => k.gekozen), [false, true]);
  assert.equal(m.kansenReden, null);
  assert.equal(m.koppelingReden, null);
});

test('samenvatting: een mislukte ronde geeft de reden in plaats van kansen', () => {
  const m = SE.metisSamenvatting(record({ vlaggen: [], eis: { bron: 'niet-gedraaid', reden: 'time-out eis' }, koppeling: { bron: 'niet-gedraaid', reden: 'time-out koppeling' } }));
  assert.deepEqual([m.kansen, m.kansenReden, m.koppeling, m.koppelingReden], [null, 'time-out eis', null, 'time-out koppeling']);
  assert.equal(SE.metisSamenvatting({ vlaggen: [], reden: 'niets gedraaid' }).kansenReden, 'niets gedraaid');
});

test('telling en filter: alleen bruikbare vlaggen tellen, de volgorde blijft', () => {
  const perEis = new Map([
    ['a', ok(record())],
    ['b', ok(record({ vlaggen: [] }))],
    ['c', { status: 'verouderd', metis: null }],
    ['d', { status: 'ontbreekt', metis: null }],
    ['e', ok(record())],
    ['f', ok({ vlaggen: [], reden: 'mislukt' })],
  ]);
  assert.deepEqual(SE.metisTelling([...perEis.values()]), { eisen: 6, beoordeeld: 3, metVlag: 2, verouderd: 1, nietBeoordeeld: 2 });
  const groepen = [{ sov: 'SOV-1', eisIds: ['e', 'b', 'a'], eisen: ['e', 'b', 'a'].map((id) => ({ id })) }, { sov: 'SOV-2', eisIds: ['c'], eisen: [{ id: 'c' }] }];
  const gefilterd = SE.filterMetVlag(groepen, perEis, 'vlag');
  assert.deepEqual(gefilterd.map((g) => g.eisen.map((e) => e.id)), [['e', 'a'], []]);
  assert.deepEqual(gefilterd[0].eisIds, ['e', 'b', 'a']);
  assert.equal(SE.filterMetVlag(groepen, perEis, 'alle'), groepen);
});

test('optionele velden van de motor: afwezig geeft niets extra', () => {
  const s = SE.schaalWeergave([{ niveau: 1, naam: 'a', status: 's' }]);
  assert.deepEqual([s.metPunten, s.metBewijs, s.rijen[0].citaten, s.rijen[0].bewijs, s.rijen[0].punten], [false, false, [], null, null]);
  assert.deepEqual(SE.doelExtra({ csfCel: [] }), { weging: null, onvolledig: [], zonderCsfTekst: true });
});

test('optionele velden van de motor: citaten, bewijs, punten, weging en onvolledige tekst uit een namaak-uitkomst', () => {
  const bewijs = { tekst: 'verklaring', sterkte: 2, sterkteNaam: 'eigen verklaring' };
  const s = SE.schaalWeergave([
    { niveau: 1, naam: 'a', status: 's', citaten: [], bewijs: null, punten: null },
    { niveau: 2, naam: 'b', status: 's', citaten: ['letterlijk'], bewijs, punten: 0 },
  ]);
  assert.deepEqual([s.metPunten, s.metBewijs], [true, true]);
  assert.deepEqual([s.rijen[1].citaten, s.rijen[1].bewijs, s.rijen[1].punten, s.rijen[0].punten], [['letterlijk'], bewijs, 0, null]);
  const weging = { waarde: 15, citaat: 'c', bronId: 'eu-csf-2025' };
  const onvolledig = [{ tekst: 't', bronId: 'eu-csf-guidance', label: 'uit de opmaak' }];
  assert.deepEqual(SE.doelExtra({ csfCel: [], weging, csfCelOnvolledig: onvolledig }), { weging, onvolledig, zonderCsfTekst: false });
  assert.equal(SE.procentTekst(12.5), '12,5');
  assert.equal(SE.procentTekst('15%'), '15');
});

// Geen vaste aantallen: de opnames worden na een wijziging van de regeltabel opnieuw gemaakt.
test('echte opnames: elk eis-id bestaat in de huidige uitkomst, of de opname is netjes verouderd', () => {
  for (const { id, kd } of CASUSSEN) {
    const opname = lees(`seal-metis-${id}`);
    // Hetzelfde profiel als de pagina: opnieuw uitgerekend uit de matrix K×D (metMatrixProfiel).
    const { uitkomst } = sealEisenVoor(metMatrixProfiel(lees(`meetbaar-${id}`), kd, kern).meetbaar);
    const { regelsVersie } = uitkomst;
    const stand = controleerSealMetis(opname, { regelsVersie }).status;
    assert.ok(['ok', 'verouderd'].includes(stand), `${id}: ${stand}`);
    if (stand === 'verouderd') continue;
    const opId = new Map(uitkomst.eisen.map((e) => [e.id, e]));
    for (const eisId of Object.keys(opname.eisen)) assert.ok(opId.has(eisId), `${id}: ${eisId} bestaat niet meer`);
    for (const eis of uitkomst.eisen) {
      const u = metisVoorEis(opname, eis.id, { regelsVersie, eis });
      assert.equal(u.status, 'ok', `${id}: ${eis.id} ${u.status} (draai Metis opnieuw na een tabel- of profielwijziging)`);
      if (u.status === 'ok') assert.equal(SE.metisSamenvatting(u.metis).vlaggen.length, u.metis.vlaggen.length);
    }
  }
});
