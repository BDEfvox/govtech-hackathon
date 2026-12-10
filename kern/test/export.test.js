import test from 'node:test';
import assert from 'node:assert/strict';
import { maakDocument } from '../document.js';
import { BUNDEL } from '../gegevens/bundel.js';
import { exporteer } from '../export/index.js';
import { crc32 } from '../export/zip.js';
import { dossiers } from './document-hulp.js';

const DOSSIERS = await dossiers();
const bevries = (x) => { if (x && typeof x === 'object') Object.values(x).forEach(bevries); return Object.freeze(x); };
const uit = (xml) => xml.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');

// Leest een zip zonder compressie terug en controleert elke CRC.
function uitpakken(bytes) {
  const zicht = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength), tekst = new TextDecoder(), delen = {};
  let p = 0;
  while (zicht.getUint32(p, true) === 0x04034b50) {
    const grootte = zicht.getUint32(p + 18, true), naam = zicht.getUint16(p + 26, true);
    const begin = p + 30 + naam;
    const inhoud = bytes.subarray(begin, begin + grootte);
    assert.equal(crc32(inhoud), zicht.getUint32(p + 14, true));
    delen[tekst.decode(bytes.subarray(p + 30, begin))] = tekst.decode(inhoud);
    p = begin + grootte;
  }
  assert.equal(zicht.getUint32(p, true), 0x02014b50);
  return delen;
}

function csvRegels(tekst) {
  return tekst.replace(/^﻿/, '').split('\r\n').filter(Boolean).map((regel) =>
    [...(',' + regel).matchAll(/,("(?:[^"]|"")*"|[^,]*)/g)].map(([, v]) => (v.startsWith('"') ? v.slice(1, -1).replace(/""/g, '"') : v)));
}

const woordparagrafen = (xml, stijl) => [...xml.matchAll(/<w:p><w:pPr><w:pStyle w:val="(\w+)"\/>(?:(?!<\/w:p>).)*<\/w:p>/gs)]
  .filter((m) => m[1] === stijl).map((m) => uit([...m[0].matchAll(/<w:t [^>]*>([^<]*)<\/w:t>/g)].map((t) => t[1]).join('')));

test('crc32 volgens de vaste proefwaarde', () => {
  assert.equal(crc32(new TextEncoder().encode('123456789')), 0xcbf43926);
});

for (const [naam, dossier] of Object.entries(DOSSIERS)) {
  test('export: ' + naam + ' heeft in elke vorm dezelfde eisen in dezelfde volgorde', () => {
    const doc = bevries(maakDocument(BUNDEL, dossier));
    const eisen = doc.delen.find((d) => d.soort === 'eisen').blokken.filter((b) => b.soort === 'eis').map((b) => b.eis);
    const koppen = eisen.map((e) => e.nummer + ' ' + e.titel);
    const afgevallen = dossier.eisen.filter((e) => e.status === 'afgevallen');
    assert.equal(koppen.length, doc.tellingen.gekozen);

    const md = exporteer(doc, 'markdown').inhoud;
    assert.deepEqual(md.split('\n').filter((r) => r.startsWith('#### ')).map((r) => r.slice(5).replace(/ _\(.*\)_$/, '')), koppen);

    const html = exporteer(doc, 'html').inhoud;
    assert.deepEqual([...html.matchAll(/<article data-eis="[^"]*"><h4>(.*?)(?: <small>.*?<\/small>)?<\/h4>/g)].map((m) => uit(m[1])), koppen);
    assert.doesNotMatch(html, /src=|href=|<link|@import|url\(/);

    const csv = csvRegels(exporteer(doc, 'csv').inhoud);
    assert.equal(csv.length, dossier.eisen.length + 1);
    assert.ok(csv.every((r) => r.length === 8));
    assert.deepEqual(csv.filter((r) => r[3] === 'gekozen').map((r) => r[1] + ' ' + r[2]), koppen);
    assert.deepEqual(csv.filter((r) => r[3] === 'afgevallen').map((r) => [r[0], r[5]]), afgevallen.map((e) => [e.id, e.reden]));

    const delen = uitpakken(exporteer(doc, 'docx').inhoud), word = delen['word/document.xml'];
    assert.deepEqual(woordparagrafen(word, 'Artikel').map((k) => k.replace(/ \((?:toegevoegd|nog niet|ligt|afgewezen)[^()]*\)$/, '')), koppen);
    assert.match(delen['word/header1.xml'], new RegExp('>' + doc.stempel + '<'));
    assert.deepEqual(woordparagrafen(word, 'Klein').filter((k) => k.startsWith('Bron: ')), eisen.map((e) => 'Bron: ' + (e.bron || 'geen bron opgegeven')));
    for (const e of afgevallen) {
      for (const [vorm, tekst] of [['markdown', md.replace(/\\\|/g, '|').replace(/&lt;/g, '<')], ['html', uit(html)], ['word', uit(word)]]) {
        assert.ok(tekst.includes(e.id) && tekst.includes(e.reden), vorm + ' mist ' + e.id);
      }
    }
    assert.deepEqual(JSON.parse(exporteer(doc, 'json').inhoud), JSON.parse(JSON.stringify(doc)));
  });
}

// Een document met de hand, zonder dossier of bundel, met elk soort blok en lastige tekens.
const LASTIG = 'a & b < c > "d"; e | f, ë €\u0001';
const PROEF = {
  titel: 'Proef ' + LASTIG, kenmerk: 'p-1', status: 'concept', stempel: 'CONCEPT', datum: '', voetnoot: 'Voetnoot.',
  tellingen: { gekozen: 1, afgevallen: 1, toegevoegd: 1, weggehaald: 0, openPlekken: 1, nietRechtmatig: 1 },
  delen: [
    { soort: 'eisen', titel: 'Eisen (1)', blokken: [
      { soort: 'kop', tekst: '1. Kop' }, { soort: 'alinea', tekst: '#### geen eis' },
      { soort: 'melding', ernst: 'let-op', tekst: LASTIG }, { soort: 'lijst', punten: [LASTIG] },
      { soort: 'eis', eis: { id: 'eigen-1', nummer: '1.1', titel: '=2+3\n#### nep <img src=x>', bron: '', reden: 'Reden.', markering: '', voetnoten: [],
        leden: ['Binnen [INVULLEN: x] dagen.\n#### ook nep'] } },
    ] },
    { soort: 'afgevallen', titel: 'Niet', blokken: [{ soort: 'tabel', kolommen: ['Id', 'Eis', 'Regel', 'Reden', 'Bron'], rijen: [['a', '-begin', 'R', 'r1\r\nr2', '']] }] },
  ],
};

test('export: tekst uit het dossier verandert de opbouw niet en wordt geen code', () => {
  const md = exporteer(PROEF, 'markdown').inhoud;
  assert.equal(md.split('\n').filter((r) => r.startsWith('#### ')).length, 1);
  assert.doesNotMatch(md, /<img/);
  const html = exporteer(PROEF, 'html').inhoud;
  assert.doesNotMatch(html, /<img/);
  assert.match(html, /<mark>\[INVULLEN: x\]<\/mark>/);
  const csv = csvRegels(exporteer(PROEF, 'csv').inhoud);
  assert.equal(csv.length, 3);
  assert.equal(csv[1][2], "'=2+3 #### nep <img src=x>");
  assert.equal(csv[2][2], "'-begin");
  assert.equal(csv[2][5], 'r1 r2');
  const delen = uitpakken(exporteer(PROEF, 'docx').inhoud);
  assert.doesNotMatch(delen['word/document.xml'], /\u0001/);
  assert.match(delen['word/document.xml'], /<w:highlight w:val="yellow"\/><\/w:rPr><w:t xml:space="preserve">\[INVULLEN: x\]/);
});

test('export: bestandsnaam, MIME-type, vaste bytes en onbekende vorm', () => {
  const doc = maakDocument(BUNDEL, DOSSIERS['bag, definitief']);
  assert.match(exporteer(doc, 'docx').naam, /^eisenset-[a-z0-9-]+\.docx$/);
  assert.doesNotMatch(exporteer(doc, 'docx').naam, /concept/);
  assert.match(exporteer(PROEF, 'csv').naam, /-concept\.csv$/);
  assert.deepEqual(exporteer(doc, 'docx').inhoud, exporteer(doc, 'docx').inhoud);
  for (const vorm of ['pdf', 'toString']) assert.throws(() => exporteer(doc, vorm), (e) => e.code === 'vorm-onbekend');
});

// De scenario's over document en export (kern/test/scenarios van de testbouwer), hier nagebootst op
// de eigen dossiers: zijn koppelstuk kent het oppervlak van de kern nog niet.
const alleVormen = (doc) => ({
  markdown: exporteer(doc, 'markdown').inhoud,
  html: uit(exporteer(doc, 'html').inhoud),
  word: uit(uitpakken(exporteer(doc, 'docx').inhoud)['word/document.xml']),
});
const eisenVan = (doc) => doc.delen.find((d) => d.soort === 'eisen').blokken.filter((b) => b.soort === 'eis').map((b) => b.eis);

test('scenario E06, E07, H05, H06: het document bevat precies de gekozen eisen, ook na weghalen', () => {
  for (const naam of ['zaak, concept', 'bag, concept', 'bag, definitief']) {
    const gekozen = DOSSIERS[naam].eisen.filter((e) => e.status === 'gekozen').map((e) => e.id);
    assert.deepEqual(eisenVan(maakDocument(BUNDEL, DOSSIERS[naam])).map((e) => e.id).sort(), gekozen.sort(), naam);
  }
});

test('scenario E08: bij elke eis staat de bron in het sjabloon', () => {
  const doc = maakDocument(BUNDEL, DOSSIERS['zaak, concept']);
  for (const [vorm, tekst] of Object.entries(alleVormen(doc))) {
    for (const e of eisenVan(doc)) assert.ok(tekst.includes(e.bron.slice(0, 40)), vorm + ' mist de bron van ' + e.id);
  }
});

test('scenario E11: opmaak in de naam van de tender wordt tekst, geen code', () => {
  const d = structuredClone(DOSSIERS['zaak, concept']);
  d.invoer.naam = d.invoer.organisatie = '<script>alert(1)</script>';
  const doc = maakDocument(BUNDEL, d);
  for (const vorm of ['markdown', 'html']) assert.ok(!exporteer(doc, vorm).inhoud.includes('<script>'), vorm);
  assert.ok(!uitpakken(exporteer(doc, 'docx').inhoud)['word/document.xml'].includes('<script>'));
});

test('scenario A04, A07: een toegevoegde eis staat in het sjabloon, ook na het besluit van het Kantoor', () => {
  for (const [naam, id] of [['zaak, concept', 'eigen-2'], ['zaak, definitief', 'kantoor-z2']]) {
    const doc = maakDocument(BUNDEL, DOSSIERS[naam]);
    assert.ok(eisenVan(doc).some((e) => e.id === id && e.titel === 'Hersteltijd van de koppeling met het archief'), naam);
    for (const tekst of Object.values(alleVormen(doc))) assert.ok(tekst.includes('Hersteltijd van de koppeling met het archief'), naam);
  }
});
