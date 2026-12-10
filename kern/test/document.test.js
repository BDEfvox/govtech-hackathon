import test from 'node:test';
import assert from 'node:assert/strict';
import { maakDocument } from '../document.js';
import { KernFout } from '../fout.js';
import { dossiers, Kern } from './document-hulp.js';

const DOSSIERS = await dossiers();
const blokken = (doc, soort) => doc.delen.find((d) => d.soort === soort).blokken;
const eisen = (doc) => blokken(doc, 'eisen').filter((b) => b.soort === 'eis').map((b) => b.eis);
const zonderUtc = (x) => JSON.parse(JSON.stringify(x).replaceAll(' UTC', ''));
const bevries = (x) => { if (x && typeof x === 'object') Object.values(x).forEach(bevries); return Object.freeze(x); };

for (const [naam, dossier] of Object.entries(DOSSIERS)) {
  test('document: ' + naam + ' telt en zegt hetzelfde als de voorlopige kern', () => {
    const doc = maakDocument(null, bevries(structuredClone(dossier))), oud = Kern.maakDocument(dossier);
    for (const veld of ['titel', 'kenmerk', 'status', 'stempel', 'datum', 'tellingen', 'voetnoot']) assert.deepEqual(doc[veld], oud[veld], veld);
    assert.deepEqual(doc.delen.map((d) => [d.soort, d.titel]), oud.delen.map((d) => [d.soort, d.titel]));
    // Dezelfde eisen met dezelfde inhoud; alleen de bijlagen staan nu achteraan (en krijgen dus een ander nummer).
    const zonderNummer = (lijst) => zonderUtc(lijst.map(({ nummer, ...e }) => e)).sort((a, b) => a.id.localeCompare(b.id));
    assert.deepEqual(zonderNummer(eisen(doc)), zonderNummer(eisen(oud)));
    const isBijlage = (e) => dossier.eisen.find((x) => x.id === e.id).soort === 'bijlage';
    const nieuweVolgorde = eisen(doc).map((e) => e.id);
    assert.deepEqual(nieuweVolgorde.slice(-eisen(doc).filter(isBijlage).length), eisen(doc).filter(isBijlage).map((e) => e.id));
    for (const soort of ['afgevallen', 'wijzigingen', 'logboek']) {
      const rijen = (d) => zonderUtc(blokken(d, soort).find((b) => b.soort === 'tabel')?.rijen || []);
      assert.deepEqual(rijen(doc), rijen(oud), soort);
    }
    assert.equal(doc.tellingen.gekozen, eisen(doc).length);
    assert.equal(doc.tellingen.gekozen + doc.tellingen.afgevallen, dossier.eisen.length);
    doc.delen.forEach((d) => d.blokken.filter((b) => b.soort === 'tabel')
      .forEach((b) => b.rijen.forEach((r) => assert.equal(r.length, b.kolommen.length))));
  });
}

test('document: een voorstel zonder oordeel staat niet in de leden (Y6), na akkoord wel', () => {
  const lid = (naam) => eisen(maakDocument(null, DOSSIERS[naam])).find((e) => e.id === 'eigen-2');
  assert.match(lid('zaak, voorstel').leden[0], /\[INVULLEN: aantal\]/);
  assert.match(lid('zaak, voorstel').voetnoten[0], /nog niet beoordeeld: 6 maanden/);
  assert.match(lid('zaak, concept').leden[0], /binnen 6 maanden/);
  assert.match(lid('zaak, concept').voetnoten[0], /akkoord van A\. Ambtenaar/);
});

test('document: een waarde komt op de plek met hetzelfde label, niet op de eerste de beste', () => {
  const d = structuredClone(DOSSIERS['zaak, concept']);
  const eis = d.eisen.find((e) => e.id === 'eigen-2');
  eis.tekst = ['Namen: [INVULLEN: gegevens]. Termijn: [INVULLEN: aantal].'];
  assert.equal(eisen(maakDocument(null, d)).find((e) => e.id === 'eigen-2').leden[0], 'Namen: [INVULLEN: gegevens]. Termijn: 6 maanden.');
});

test('document: delen weglaten verandert de tellingen niet; een onbekend deel is een fout', () => {
  const dossier = DOSSIERS['zaak, concept'];
  const kort = maakDocument(null, dossier, { delen: ['logboek', 'eisen'] });
  assert.deepEqual(kort.delen.map((d) => d.soort), ['eisen', 'logboek']);
  assert.deepEqual(kort.tellingen, maakDocument(null, dossier).tellingen);
  assert.throws(() => maakDocument(null, dossier, { delen: ['eissen'] }), (e) => e instanceof KernFout && e.code === 'deel-onbekend');
});

test('document: weggehaalde eis, signaal, onderdeel van de aanbesteding en aftekening zijn zichtbaar', () => {
  const concept = maakDocument(null, DOSSIERS['zaak, concept']);
  assert.equal(concept.tellingen.weggehaald, 1);
  assert.equal(concept.tellingen.toegevoegd, 1);
  assert.ok(blokken(concept, 'open-punten')[0].punten.some((p) => p.startsWith('Signaal bij "Koppeling met het archief" (taalmodel, beslist niets)')));
  assert.ok(blokken(concept, 'verantwoording')[0].rijen.some((r) => r[2] === 'programma van eisen'));
  const definitief = maakDocument(null, DOSSIERS['bag, definitief']);
  assert.ok(blokken(definitief, 'samenvatting').some((b) => b.tekst === 'Definitief gemaakt door A. Ambtenaar (inkoopadviseur) op 10-12-2026 09:14 UTC.'));
});
