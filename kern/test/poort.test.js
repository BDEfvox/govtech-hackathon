// poort.js: wanneer mag een dossier definitief, en wat daarna niet meer kan.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Kern, T, ambtenaar, gekozen, code, begin, gewoneEis, wijzig, keurEisenGoed, NIEUWE_EIS } from './hulp-dossier.js';

const blokkades = (d) => d.poort.redenen.filter((r) => r.blokkeert).map((r) => r.code);

test('een nieuw dossier is dicht omdat niets beoordeeld is; de open plekken waarschuwen alleen', () => {
  const d = begin();
  assert.deepEqual(blokkades(d), ['eis-niet-rechtmatig']);
  assert.equal(d.poort.redenen.find((r) => r.code === 'eis-niet-rechtmatig').eisIds.length, gekozen(d).length);
  assert.ok(d.poort.redenen.some((r) => r.code === 'open-plek' && !r.blokkeert));
  assert.deepEqual(Kern.magDefinitief(d), d.poort);
});

test('weet-ik-niet en een lege organisatie houden de poort dicht', () => {
  const d = keurEisenGoed(null, begin()).dossier;
  assert.equal(d.poort.mag, true);
  assert.deepEqual(blokkades(Kern.wijzigInvoer(d, { organisatie: '' }, ambtenaar(40))), ['invoer-onvolledig']);
  // Alleen een 'weet ik niet' die de uitkomst draagt, houdt definitief tegen (ONTWERP §4, S-A7).
  const openbaar = Kern.wijzigInvoer(d, { gegevens: { openbaar: 'weet-ik-niet' } }, ambtenaar(40));
  assert.deepEqual(blokkades(openbaar), [], 'of er ook openbare gegevens in zitten, verandert niets aan het niveau');
  assert.ok(openbaar.niveau.meldingen.some((m) => m.code === 'gegevens-onbekend' && m.ernst === 'let-op' && m.kanVeranderen.niveau === false));
  assert.equal(openbaar.niveau.voorlopig, false);
  const gevaar = Kern.wijzigInvoer(d, { gegevens: { levensgevaar: 'weet-ik-niet' } }, ambtenaar(40));
  assert.ok(blokkades(gevaar).includes('weet-ik-niet'));
  assert.equal(gevaar.niveau.voorlopig, true);
});

test('definitief: alleen met een open poort, daarna bevroren', () => {
  const start = begin();
  assert.throws(() => Kern.maakDefinitief(start, ambtenaar(1)), (e) => e.code === 'poort-dicht' && e.details.every((r) => r.blokkeert));
  const { dossier, kantoor } = keurEisenGoed(null, start);
  const d = Kern.maakDefinitief(dossier, ambtenaar(40));
  assert.equal(d.status, 'definitief');
  assert.equal(d.logboek.at(-1).actie, 'definitief');
  for (const stap of [
    () => Kern.wijzigInvoer(d, { naam: 'Anders' }, ambtenaar(41)),
    () => wijzig(d, 'weghalen', { eisId: gewoneEis(d).id }),
    () => wijzig(d, 'toevoegen', { eis: NIEUWE_EIS }),
    () => Kern.stuurNaarKantoor(kantoor, { dossier: d, door: ambtenaar(41) }),
    () => Kern.verwerkBesluiten(d, kantoor, T(41)),
    () => Kern.maakDefinitief(d, ambtenaar(41)),
  ]) assert.throws(stap, code('dossier-definitief'));
});
