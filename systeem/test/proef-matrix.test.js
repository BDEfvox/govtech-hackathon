// De Proef en de matrix K×D: opnames van vóór de matrix krijgen in de browser het profiel uit de matrix
// (ui/proef/proef-data.js, metMatrixProfiel), met het kd-blok uit het register (ui/proef/casussen.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as P from '../ui/proef/proef-data.js';
import { CASUSSEN } from '../ui/proef/casussen.js';
import * as kern from '../src/meetbaar.js';
import { sealEisenVoor } from '../src/seal-meetbaar.js';
import { meetbaarVoorCasus } from '../scripts/seal-metis-proef.mjs';

const hier = path.dirname(fileURLToPath(import.meta.url));
const lees = (rel) => JSON.parse(fs.readFileSync(path.join(hier, '..', rel), 'utf8'));
const opname = (id) => lees(`ui/proef/meetbaar-${id}.json`);
const kdVan = (id) => CASUSSEN.find((c) => c.id === id).kd;

test('het kd-blok in het register is gelijk aan dat in casussen/<id>.json', () => {
  for (const c of CASUSSEN) assert.deepEqual(c.kd, lees(`casussen/${c.id}.json`).kd, c.id);
});

test('de opnames zijn van vóór de matrix: hun profiel heeft geen bepaling', () => {
  for (const c of CASUSSEN) assert.ok(Object.values(opname(c.id).meetbaar.profiel).every((p) => !p.bepaling), c.id);
});

test('zaaksysteem: K3 × D3 = SEAL-3 met streef 4, gelijk aan de aanname van de opname', () => {
  const o = opname('zaaksysteem-saas');
  const uit = P.metMatrixProfiel(o, kdVan('zaaksysteem-saas'), kern);
  const p = uit.meetbaar.profiel['SOV-1'];
  assert.equal(p.niveau, 3);
  assert.equal(p.streef, 4);
  assert.equal(`${p.bepaling.K} × ${p.bepaling.D}`, 'K3 × D3');
  assert.match(p.herkomst, /matrix K×D/);
  assert.deepEqual(p.bepaling.meldingen, []);
  assert.deepEqual(uit.meetbaar.profielHerberekend, { aanname: 3, gelijk: true, doelen: Object.keys(o.meetbaar.profiel) });
  assert.deepEqual(uit.meetbaar.profielOpname, o.meetbaar.profiel, 'het profiel uit de opname blijft bewaard');
  assert.equal(o.meetbaar.profiel['SOV-1'].bepaling, undefined, 'de opname zelf verandert niet');
  assert.equal(uit.meetbaar.selectie, o.meetbaar.selectie);
  assert.equal(uit.meetbaar.voorstellen, o.meetbaar.voorstellen);
});

test('BAG: K2 × D2 plus verzwaring = eis SEAL-3 (zelfde eis als de site); de opname nam SEAL-2 aan', () => {
  const uit = P.metMatrixProfiel(opname('bag-purmerend'), kdVan('bag-purmerend'), kern);
  const p = uit.meetbaar.profiel['SOV-1'];
  assert.deepEqual([p.niveau, p.streef], [3, 3]);
  assert.equal(`${p.bepaling.K} × ${p.bepaling.D}`, 'K2 × D2');
  assert.deepEqual(uit.meetbaar.profielHerberekend, { aanname: 2, gelijk: false, doelen: Object.keys(uit.meetbaar.profielOpname) });
});

test('de matrix herberekent alleen ongewijzigde casusaannames en bewaart wettelijke ondergrenzen', () => {
  const o = opname('bag-purmerend');
  const { profiel } = o.meetbaar;
  const ondergrensHerkomst = 'vastgelegd in de opname';
  Object.assign(profiel['SOV-1'], { ondergrens: 3, ondergrensHerkomst });
  o.meetbaar = kern.wijzigProfiel(o.meetbaar, 'SOV-1', 4, 'Hogere eisen aan zeggenschap', 'Ambtenaar');
  o.meetbaar.profiel['SOV-2'].geschiedenis = [{ van: 1, naar: 2 }];
  o.meetbaar.profiel['SOV-3'].herkomst = 'vastgesteld beleid';
  Object.assign(o.meetbaar.profiel['SOV-4'], { ondergrens: 2, ondergrensHerkomst });

  const { meetbaar } = P.metMatrixProfiel(o, kdVan('bag-purmerend'), kern);
  for (const doel of ['SOV-1', 'SOV-2', 'SOV-3']) {
    assert.deepEqual(meetbaar.profiel[doel], o.meetbaar.profiel[doel], doel);
  }
  assert.equal(meetbaar.profiel['SOV-4'].bepaling.eis, 3);
  assert.equal(meetbaar.profiel['SOV-4'].ondergrens, 2);
  assert.equal(meetbaar.profiel['SOV-4'].ondergrensHerkomst, ondergrensHerkomst);
  assert.deepEqual(meetbaar.profielHerberekend, { aanname: 2, gelijk: false, doelen: ['SOV-4', 'SOV-5', 'SOV-6', 'SOV-7', 'SOV-8'] });
});

test('de SEAL-eisen volgen het profiel uit de matrix: er komen eisen bij, er vallen er geen weg', () => {
  const verwacht = {
    'zaaksysteem-saas': { aantal: [21, 22], bij: ['seal-1-dictu-5.1.1'] },
    'bag-purmerend': { aantal: [17, 21], bij: ['seal-1-csf-roadmap', 'seal-2-dictu-5.1.3', 'seal-6-dictu-5.3.2', 'seal-6-dictu-5.3.3'] },
  };
  for (const c of CASUSSEN) {
    const o = opname(c.id);
    const voor = sealEisenVoor(o.meetbaar).uitkomst.eisen.map((e) => e.id);
    const na = sealEisenVoor(P.metMatrixProfiel(o, c.kd, kern).meetbaar).uitkomst.eisen.map((e) => e.id);
    assert.deepEqual([voor.length, na.length], verwacht[c.id].aantal, c.id);
    assert.deepEqual(na.filter((id) => !voor.includes(id)), verwacht[c.id].bij, c.id);
    assert.deepEqual(voor.filter((id) => !na.includes(id)), [], c.id);
  }
});

test('de Metis-proef (scripts/seal-metis-proef.mjs) gebruikt hetzelfde profiel als de Proef', () => {
  for (const c of CASUSSEN) {
    assert.deepEqual(meetbaarVoorCasus(c.id), P.metMatrixProfiel(opname(c.id), c.kd, kern).meetbaar, c.id);
  }
});

test('geen kd, al een bepaling of een kern zonder maakNiveauprofiel: de opname ongewijzigd', () => {
  const o = opname('zaaksysteem-saas');
  assert.equal(P.metMatrixProfiel(o, undefined, kern), o);
  assert.equal(P.metMatrixProfiel(o, kdVan('zaaksysteem-saas'), {}), o);
  const een = P.metMatrixProfiel(o, kdVan('zaaksysteem-saas'), kern);
  assert.equal(P.metMatrixProfiel(een, kdVan('zaaksysteem-saas'), kern), een);
  assert.equal(P.metMatrixProfiel(o, { stap0: 'onzin', urenZonder: -1, d: 9 }, kern), o, 'een kd die de kern weigert');
});

test('een gevraagde verhoging werkt op het herberekende profiel en houdt de bepaling', () => {
  const o = P.metMatrixProfiel(opname('zaaksysteem-saas'), kdVan('zaaksysteem-saas'), kern);
  const actie = { type: 'profiel', doel: 'SOV-3', niveau: 4, reden: 'BIA noemt dit een kernproces', door: 'ambtenaar (test)', op: '2026-12-10T09:00:00.000Z' };
  const r = P.pasActiesToe(o, [actie], kern);
  assert.deepEqual(r.overgeslagen, []);
  assert.equal(r.meetbaar.profiel['SOV-3'].niveau, 4);
  assert.equal(r.meetbaar.profiel['SOV-1'].bepaling.K, 'K3');
  assert.ok(r.meetbaar.profielHerberekend);
});

test('BAG: SEAL-eisen volgen de verhoging van SOV-1 naar SEAL-4, met en zonder matrix', () => {
  const o = opname('bag-purmerend');
  for (const kd of [kdVan('bag-purmerend'), undefined]) {
    const { meetbaar } = P.metMatrixProfiel(o, kd, kern);
    const verhoogd = kern.wijzigProfiel(meetbaar, 'SOV-1', 4, 'Hogere eisen aan zeggenschap', 'Ambtenaar');
    const { uitkomst, reden } = sealEisenVoor(verhoogd);
    assert.ok(uitkomst, reden);
    const eisen = uitkomst.eisen.filter((e) => e.sov === 'SOV-1');
    assert.ok(eisen.length);
    assert.ok(eisen.every((e) => e.sealNiveau === 4));
    assert.equal(verhoogd.profiel['SOV-1'].streef, 4);
    assert.deepEqual(verhoogd.profiel['SOV-1'].bepaling, meetbaar.profiel['SOV-1'].bepaling);

    const verlaagd = kern.wijzigProfiel(verhoogd, 'SOV-1', 3, 'Herziening van de eisen', 'Ambtenaar');
    assert.equal(verlaagd.profiel['SOV-1'].streef, 4);
  }
});
