import test from 'node:test';
import assert from 'node:assert/strict';
import { maakDocument } from '../document.js';
import { BUNDEL } from '../gegevens/bundel.js';
import { KernFout } from '../fout.js';
import { dossiers, Kern } from './document-hulp.js';

const DOSSIERS = await dossiers();
const blokken = (doc, soort) => doc.delen.find((d) => d.soort === soort).blokken;
const eisen = (doc) => blokken(doc, 'eisen').filter((b) => b.soort === 'eis').map((b) => b.eis);
const bevries = (x) => { if (x && typeof x === 'object') Object.values(x).forEach(bevries); return Object.freeze(x); };

for (const [naam, dossier] of Object.entries(DOSSIERS)) {
  test('document: ' + naam + ' telt wat in het dossier staat en wijzigt het dossier niet', () => {
    const doc = maakDocument(BUNDEL, bevries(structuredClone(dossier)));
    assert.deepEqual(doc, Kern.maakDocument(dossier), 'het oppervlak geeft hetzelfde document');
    assert.equal(doc.kenmerk, dossier.id);
    assert.equal(doc.stempel, dossier.status === 'definitief' ? 'DEFINITIEF' : 'CONCEPT');
    // Elke gekozen eis precies één keer; de bijlagen staan achteraan.
    assert.deepEqual(eisen(doc).map((e) => e.id).sort(), dossier.eisen.filter((e) => e.status === 'gekozen').map((e) => e.id).sort());
    const isBijlage = (e) => dossier.eisen.find((x) => x.id === e.id).soort === 'bijlage';
    const volgorde = eisen(doc).map((e) => e.id);
    assert.deepEqual(volgorde.slice(-eisen(doc).filter(isBijlage).length), eisen(doc).filter(isBijlage).map((e) => e.id));
    assert.equal(blokken(doc, 'afgevallen').find((b) => b.soort === 'tabel')?.rijen.length || 0, doc.tellingen.afgevallen);
    assert.equal(blokken(doc, 'logboek').find((b) => b.soort === 'tabel').rijen.length, dossier.logboek.length);
    assert.equal(doc.tellingen.gekozen, eisen(doc).length);
    assert.equal(doc.tellingen.gekozen + doc.tellingen.afgevallen, dossier.eisen.length);
    doc.delen.forEach((d) => d.blokken.filter((b) => b.soort === 'tabel')
      .forEach((b) => b.rijen.forEach((r) => assert.equal(r.length, b.kolommen.length))));
  });
}

test('document: een voorstel zonder oordeel staat niet in de leden (Y6), na akkoord wel', () => {
  const lid = (naam) => eisen(maakDocument(BUNDEL, DOSSIERS[naam])).find((e) => e.id === 'eigen-2');
  assert.match(lid('zaak, voorstel').leden[0], /\[INVULLEN: aantal uren\]/);
  assert.match(lid('zaak, voorstel').voetnoten[0], /nog niet beoordeeld: 8 uur/);
  assert.match(lid('zaak, concept').leden[0], /hersteltijd van 8 uur/);
  assert.match(lid('zaak, concept').voetnoten[0], /akkoord van A\. Ambtenaar/);
});

test('document: een waarde komt op de plek met hetzelfde label, niet op de eerste de beste', () => {
  const d = structuredClone(DOSSIERS['zaak, concept']);
  const eis = d.eisen.find((e) => e.id === 'eigen-2');
  eis.tekst = ['Namen: [INVULLEN: gegevens]. Hersteltijd: [INVULLEN: aantal uren].'];
  assert.equal(eisen(maakDocument(BUNDEL, d)).find((e) => e.id === 'eigen-2').leden[0], 'Namen: [INVULLEN: gegevens]. Hersteltijd: 8 uur.');
});

test('document: delen weglaten verandert de tellingen niet; een onbekend deel is een fout', () => {
  const dossier = DOSSIERS['zaak, concept'];
  const kort = maakDocument(BUNDEL, dossier, { delen: ['logboek', 'eisen'] });
  assert.deepEqual(kort.delen.map((d) => d.soort), ['eisen', 'logboek']);
  assert.deepEqual(kort.tellingen, maakDocument(BUNDEL, dossier).tellingen);
  assert.throws(() => maakDocument(BUNDEL, dossier, { delen: ['eissen'] }), (e) => e instanceof KernFout && e.code === 'deel-onbekend');
});

test('document: weggehaalde eis, signaal, onderdeel van de aanbesteding en aftekening zijn zichtbaar', () => {
  const concept = maakDocument(BUNDEL, DOSSIERS['zaak, concept']);
  assert.equal(concept.tellingen.weggehaald, 1);
  assert.equal(concept.tellingen.toegevoegd, 1);
  assert.ok(blokken(concept, 'open-punten')[0].punten.some((p) => p.startsWith('Signaal bij "Hersteltijd van de koppeling met het archief" (taalmodel, beslist niets)')));
  assert.ok(blokken(concept, 'verantwoording')[0].rijen.some((r) => r[2] === 'programma van eisen'));
  const definitief = maakDocument(BUNDEL, DOSSIERS['bag, definitief']);
  assert.ok(blokken(definitief, 'samenvatting').some((b) => b.tekst === 'Definitief gemaakt door A. Ambtenaar (inkoopadviseur) op 10-12-2026 09:14 UTC.'));
});
