import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { individueleEisen, pve, PveFout, csvCel, eisLabel } from '../src/pve.js';
import { beoordeel, pasAan } from '../src/beoordeling.js';

const analyse = JSON.parse(readFileSync(new URL('./fixtures/analyse-voorbeeld.json', import.meta.url), 'utf8'));
const nu = () => new Date('2026-12-09T17:00:00.000Z');

test('individueleEisen: alleen correct/aangepast, op volgorde, genummerd E-01…', () => {
  const eisen = individueleEisen(analyse);
  assert.deepEqual(eisen.map((e) => [e.nr, e.suggestieId]), [
    ['E-01', 'vng:G04'], // volgorde 3
    ['E-02', 'sjabloon:exit-plan'], // 4
    ['E-03', 'sjabloon:subverwerkers'], // 5
  ]);
  assert.equal(eisen[0].label, 'bron geverifieerd');
  assert.equal(eisen[1].label, 'aangepast door ambtenaar');
  assert.equal(eisen[2].label, 'bron geverifieerd');
  assert.equal(eisen[0].goedgekeurdDoor, 'M. de Vries');
  assert.equal(eisen[0].goedgekeurdOp, '2026-12-09T16:06:00.000Z');
  assert.match(eisen[1].tekst, /drie maanden/);
});

test('individueleEisen: gelijke volgorde valt terug op id; nieuwe goedkeuringen schuiven mee', () => {
  const a = structuredClone(analyse);
  for (const s of a.suggesties) s.volgorde = 1;
  const na = beoordeel(a, 'vng:G11', { oordeel: 'correct', door: 'X' }, nu);
  assert.deepEqual(individueleEisen(na).map((e) => e.suggestieId), ['sjabloon:exit-plan', 'sjabloon:subverwerkers', 'vng:G04', 'vng:G11']);
});

test('label voor correcte eis zonder geverifieerde bron is eerlijk', () => {
  const na = beoordeel(analyse, 'vng:G27', { oordeel: 'correct', door: 'X' }, nu);
  const e = individueleEisen(na).find((x) => x.suggestieId === 'vng:G27');
  assert.equal(e.label, 'geen geverifieerde bron');
});

test('eisLabel van een aanpassing komt terug in de eis', () => {
  const na = pasAan(analyse, 'vng:G27', { tekst: 'Eigen tekst voor exit.', door: 'X' }, { vindCitaat: () => ({ gevonden: false }) }, nu);
  const e = individueleEisen(na).find((x) => x.suggestieId === 'vng:G27');
  assert.equal(e.label, 'eigen tekst, geen bron');
});

test('md bevat letterlijk citaat in blockquote, weggelaten redenen en wetregels', () => {
  const r = pve(analyse, 'md');
  assert.equal(r.bestandsnaam, 'programma-van-eisen-enterprise-service-bus.md');
  assert.match(r.mime, /markdown/);
  assert.ok(r.inhoud.includes('> Data wordt versleuteld opgeslagen en versleuteld verzonden volgens actuele standaarden.'));
  assert.match(r.inhoud, /### E-01 Versleuteling van data in rust en transport/);
  assert.match(r.inhoud, /sterkte 3: document/);
  assert.match(r.inhoud, /## Weggelaten eisen en waarom/);
  assert.ok(r.inhoud.includes('Alleen van toepassing op PaaS/IaaS; deze aanvraag is SaaS.'));
  assert.ok(r.inhoud.includes('Deze eis geldt niet bij deze tendersoort.'));
  assert.ok(r.inhoud.includes('Beoordeeld als incorrect: Bron zegt alleen'));
  assert.match(r.inhoud, /## Toetsing aan wet- en regelgeving/);
  assert.match(r.inhoud, /Proportionaliteit/);
  assert.match(r.inhoud, /Concept\. Niet juridisch getoetst\./);
  assert.match(r.inhoud, /SEAL-4 \(herkomst: Eigen risicoafweging/);
  assert.match(r.inhoud, /5 suggestie\(s\) zijn nog niet beoordeeld/);
});

test('md toont geen onverifieerd citaat als bron', () => {
  const na = pasAan(analyse, 'vng:G27', { tekst: 'Eigen tekst voor exit.', door: 'X' }, { vindCitaat: () => ({ gevonden: false }) }, nu);
  const r = pve(na, 'md');
  assert.match(r.inhoud, /Eigen tekst voor exit\./);
  assert.match(r.inhoud, /\*\*Bron:\*\* geen geverifieerde bron/);
  assert.match(r.inhoud, /\*\*Label:\*\* eigen tekst, geen bron/);
});

test('md neemt waarschuwingen (controles) van opgenomen eisen mee', () => {
  const na = beoordeel(analyse, 'vng:G11', { oordeel: 'correct', door: 'X' }, nu);
  const r = pve(na, 'md');
  assert.match(r.inhoud, /Waarschuwingen per eis/);
  assert.match(r.inhoud, /E-0\d .*waarschuwing, Verwijst naar een norm zonder 'of gelijkwaardig'\. \(Aw 2012 art\. 2\.76/);
});

test('json heeft meta, eisen, weggelaten, wet en disclaimer', () => {
  const r = pve(analyse, 'json');
  const o = JSON.parse(r.inhoud);
  assert.equal(r.mime.split(';')[0], 'application/json');
  assert.equal(o.meta.naam, 'Enterprise Service Bus');
  assert.equal(o.meta.organisatie, 'Gemeente Hilversum');
  assert.equal(o.meta.seal, 'seal4');
  assert.equal(o.meta.sealHerkomst, 'Eigen risicoafweging (Eis 3 in de leidraad)');
  assert.equal(o.meta.gemaakt, analyse.bijgewerkt);
  assert.equal(o.meta.aantalEisen, 3);
  assert.equal(o.eisen.length, 3);
  assert.equal(o.weggelaten.length, 4); // 3 door regel, 1 door ambtenaar
  assert.ok(o.weggelaten.every((w) => w.reden));
  assert.equal(o.wet.length, 3);
  assert.equal(o.disclaimer, 'Concept. Niet juridisch getoetst.');
});

test('csv: BOM, kolommen, puntkomma, quotes en nieuwe regels correct', () => {
  const a = structuredClone(analyse);
  const s = a.suggesties.find((x) => x.id === 'vng:G04');
  s.titel = 'Titel met "quotes"; en puntkomma';
  s.tekst = 'Regel één\nregel twee';
  const r = pve(a, 'csv');
  assert.equal(r.bestandsnaam, 'programma-van-eisen-enterprise-service-bus.csv');
  assert.equal(r.inhoud.charCodeAt(0), 0xfeff);
  const [kop, ...rest] = r.inhoud.slice(1).split('\r\n');
  assert.equal(kop, 'Nr;Eis;Soort;Bewijs;Moment van bewijs;Bron;Label;Notitie;Voldoet (ja/nee);Toelichting inschrijver');
  assert.ok(r.inhoud.includes('"Titel met ""quotes""; en puntkomma: Regel één\nregel twee"'));
  assert.ok(r.inhoud.includes(';wens;Document (sterkte 3: document);na voorlopige gunning;'));
  assert.ok(r.inhoud.endsWith('\r\n'));
  assert.equal(rest.filter((x) => x.startsWith('E-')).length, 3); // de meerregelige cel valt over twee fysieke regels
});

test('csv: cellen die met = + - @ beginnen worden niet als formule uitgevoerd', () => {
  const na = pasAan(analyse, 'vng:G27', { tekst: '=HYPERLINK("http://x")', door: 'X' }, { vindCitaat: () => ({ gevonden: false }) }, nu);
  const r = pve(na, 'csv');
  assert.ok(!/;=HYPERLINK/.test(r.inhoud));
  assert.ok(r.inhoud.includes('Exit-ondersteuning met open exportformaten: =HYPERLINK')); // begint niet met =, titel eerst
  const a = structuredClone(analyse);
  a.suggesties[1].titel = '=SOM(A1)';
  assert.ok(pve(a, 'csv').inhoud.includes("'=SOM(A1): "));
});

test('doc: HTML voor Word, alle gebruikerstekst geëscaped', () => {
  const a = structuredClone(analyse);
  a.invoer.naam = 'ESB <script>alert(1)</script>';
  a.suggesties.find((s) => s.id === 'vng:G04').tekst = '<script>alert("x")</script> & meer';
  a.suggesties.find((s) => s.id === 'vng:G04').bron.citaat = '<img src=x onerror=alert(1)>';
  a.weggelaten[0].reden = '<b>vet</b>';
  const r = pve(a, 'doc');
  assert.equal(r.mime, 'application/msword');
  assert.equal(r.bestandsnaam, 'programma-van-eisen-esb-script-alert-1-script.doc');
  assert.ok(!r.inhoud.includes('<script>'));
  assert.ok(!r.inhoud.includes('<img'));
  assert.ok(!r.inhoud.includes('<b>vet</b>'));
  assert.ok(r.inhoud.includes('&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt; &amp; meer'));
  assert.match(r.inhoud, /^<!DOCTYPE html>/);
  assert.match(r.inhoud, /charset="utf-8"/);
  assert.match(r.inhoud, /Concept\. Niet juridisch getoetst\./);
});

test('onbekend formaat geeft een getypte fout', () => {
  assert.throws(() => pve(analyse, 'pdf'), (e) => e instanceof PveFout && e.code === 'onbekend_formaat');
});

test('pve zonder goedgekeurde eisen is geldig en zegt dat eerlijk', () => {
  const a = structuredClone(analyse);
  for (const s of a.suggesties) s.beoordeling.status = 'open';
  const r = pve(a, 'md');
  assert.match(r.inhoud, /Er zijn nog geen goedgekeurde eisen/);
  assert.equal(JSON.parse(pve(a, 'json').inhoud).eisen.length, 0);
});

const VALS_CITAAT = 'Dit citaat kwam nooit in de opgeslagen bron voor.';
function onverifieerd() {
  const a = structuredClone(analyse);
  const s = a.suggesties.find((x) => x.id === 'vng:G27');
  s.bron.citaat = VALS_CITAAT;
  s.bron.verificatie = 'geen-bron-gevonden';
  s.eisLabel = 'bron geverifieerd'; // verouderd label
  s.beoordeling.status = 'correct';
  s.beoordeling.door = 'X';
  return a;
}

test('verouderd label "bron geverifieerd" met onverifieerd citaat verschijnt nergens als geverifieerd', () => {
  const a = onverifieerd();
  const s = a.suggesties.find((x) => x.id === 'vng:G27');
  assert.equal(eisLabel(s), 'geen geverifieerde bron');
  const e = individueleEisen(a).find((x) => x.suggestieId === 'vng:G27');
  assert.equal(e.label, 'geen geverifieerde bron');
  assert.equal(e.bronGeverifieerd, false);
  assert.equal(e.bron.citaat, null);
  for (const formaat of ['md', 'csv', 'doc', 'json']) {
    const inhoud = pve(a, formaat).inhoud;
    assert.ok(!inhoud.includes(VALS_CITAAT), `${formaat}: citaat getoond`);
  }
  const md = pve(a, 'md').inhoud;
  const blok = md.split(/^### /m).find((x) => x.includes('Exit-ondersteuning'));
  assert.match(blok, /\*\*Bron:\*\* geen geverifieerde bron/);
  assert.ok(!blok.includes('bron geverifieerd'));
  assert.ok(!pve(a, 'csv').inhoud.split('\r\n').find((r) => r.includes('Exit-ondersteuning')).includes('bron geverifieerd'));
  const doc = pve(a, 'doc').inhoud;
  const docBlok = doc.split('<h3>').find((x) => x.includes('Exit-ondersteuning'));
  assert.match(docBlok, /geen geverifieerde bron/);
  assert.ok(!docBlok.includes('bron geverifieerd'));
  const js = JSON.parse(pve(a, 'json').inhoud).eisen.find((x) => x.suggestieId === 'vng:G27');
  assert.equal(js.label, 'geen geverifieerde bron');
  assert.equal(js.bron.citaat, null);
});

test('een bron zonder bronId telt niet als geverifieerd, ook niet met een oud label', () => {
  const a = structuredClone(analyse);
  const s = a.suggesties.find((x) => x.id === 'vng:G04');
  s.bron.bronId = '';
  s.eisLabel = 'bron geverifieerd';
  const e = individueleEisen(a).find((x) => x.suggestieId === 'vng:G04');
  assert.equal(e.label, 'geen geverifieerde bron');
  assert.ok(!pve(a, 'md').inhoud.includes('> Data wordt versleuteld opgeslagen'));
});

test('notitie van een aanpassing staat in eisen en in elk PvE-formaat', () => {
  const e = individueleEisen(analyse).find((x) => x.suggestieId === 'sjabloon:exit-plan');
  const notitie = 'Tekst aangepast na de bronnencheck; of het citaat de nieuwe tekst nog dekt, is niet opnieuw gecontroleerd.';
  assert.equal(e.notitie, notitie);
  assert.equal(individueleEisen(analyse).find((x) => x.suggestieId === 'vng:G04').notitie, null);
  assert.ok(pve(analyse, 'md').inhoud.includes(`- **Notitie:** ${notitie}`));
  assert.ok(pve(analyse, 'doc').inhoud.includes(`<b>Notitie:</b> ${notitie}`));
  assert.equal(JSON.parse(pve(analyse, 'json').inhoud).eisen.find((x) => x.nr === 'E-02').notitie, notitie);
  const rij = pve(analyse, 'csv').inhoud.split('\r\n').find((r) => r.startsWith('E-02;'));
  assert.ok(rij.includes(`;aangepast door ambtenaar;${csvCel(notitie)};`));
});

test('csvCel neutraliseert formules, ook na witruimte of nieuwe regel', () => {
  for (const trigger of ['=1+1', '+1', '-1', '@SOM(A1)', '\t=x', '\r=x', '\n=x', ' =x', '  \t+x']) {
    const cel = csvCel(trigger);
    const kaal = cel.startsWith('"') ? cel.slice(1, -1).replace(/""/g, '"') : cel;
    assert.ok(kaal.startsWith("'"), `niet geneutraliseerd: ${JSON.stringify(trigger)} → ${JSON.stringify(cel)}`);
    assert.equal(kaal, `'${trigger}`);
  }
  assert.equal(csvCel('=A;B"C'), '"\'=A;B""C"');
  assert.equal(csvCel('gewoon'), 'gewoon');
  assert.equal(csvCel('a=b'), 'a=b');
  assert.equal(csvCel(null), '');
  assert.equal(csvCel('x;y'), '"x;y"');
});
