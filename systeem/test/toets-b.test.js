// Toetsvragen B3 en B7 als bron: de tabel, de validatie en de kandidaat in maakMeetbaar.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as bronnen from '../src/bronnen.js';
import { maakMockProvider } from '../src/ai/provider.js';
import { maakMeetbaar, voegMetisToe, beoordeelVoorstel, maakMeetbaarPve, ZEKERHEID, MeetbaarFout } from '../src/meetbaar.js';
import { valideerAanvraag } from '../src/meetbaar-invoer.js';
import { TOETS_VRAGEN, LABEL_TOETS, LABEL_TOETS_VOORBEELD, leesToets, toetsCitaat, controleerToets } from '../src/toets-b.js';

const SYSTEEM = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const lees = (rel) => JSON.parse(fs.readFileSync(path.join(SYSTEEM, rel), 'utf8'));
const corpus = bronnen.laadCorpus(lees('data/corpus.json'));
const selectie = lees('data/selectie-zaaksysteem-saas.json');
const casus = (beschikbaarheid, herkomst = 'inkoper') => ({ ...lees('casussen/zaaksysteem-saas.json'), ...(beschikbaarheid ? { toets: { beschikbaarheid, herkomst } } : {}) });
const klok = () => new Date('2026-12-10T09:00:00.000Z');
const draai = (c, extra = {}) => maakMeetbaar(c, { selectie, corpus, bronnen, provider: maakMockProvider(), nu: klok, ...extra });
const voorstel = (m, g) => m.voorstellen.find((v) => v.grootheid === g);
const plekken = (m, g) => m.clausules.flatMap((c) => c.openPlekken.filter((p) => p.grootheid === g).map((p) => ({ id: c.id, ...p })));

test('toets: de vaste tabel van B3 en B7 (antwoord-id uit toets.yaml → grens van de band)', () => {
  assert.deepEqual(TOETS_VRAGEN.B3.antwoorden, {
    'max-4-werkuren': '4 werkuren', '8-werkuren': '8 werkuren', '16-werkuren': '16 werkuren', '40-werkuren': '40 werkuren', 'meer-dan-40-werkuren': null,
  });
  assert.deepEqual(TOETS_VRAGEN.B7.antwoorden, {
    'minder-dan-4-uur': '4 uur', 'tot-8-uur': '8 uur', '8-tot-24-uur': '24 uur', 'meer-dan-24-uur': null, 'meer-dan-een-week': null,
  });
  assert.deepEqual(TOETS_VRAGEN.B3.grootheden, ['hersteltijd']);
  assert.deepEqual(TOETS_VRAGEN.B7.grootheden, ['hersteltijd', 'herstelpunt']);
});

test('toets: de mechanische controle keurt alleen het letterlijke citaat en de waarde uit de tabel goed', () => {
  const goed = { vraag: 'B7', antwoord: 'tot-8-uur', waarde: '8 uur', citaat: toetsCitaat('B7', 'tot-8-uur') };
  assert.deepEqual(controleerToets(goed), { citaatInBron: true, waardeUitTabel: true });
  assert.equal(controleerToets({ ...goed, waarde: '4 uur' }).waardeUitTabel, false);
  assert.equal(controleerToets({ ...goed, citaat: 'Iets anders\nAntwoord: tot-8-uur' }).citaatInBron, false);
});

test('toets: validatie van casus.toets, ook via de API-invoer', () => {
  assert.deepEqual(leesToets(undefined), { toets: null });
  const body = (toets) => ({
    casus: { naam: 'X', bestuurslaag: 'gemeente', func: { leveringsmodel: 'saas', persoonsgegevens: true }, selectie: { niveau: 2, niveauHerkomst: 'test' }, toets },
    gekozen: ['voorwerp'],
  });
  const lees1 = (toets) => valideerAanvraag(body(toets), { aantalClausules: lees('data/clausules.json').aantal }).casus.toets;
  assert.deepEqual(lees1({ beschikbaarheid: { B7: 'tot-8-uur' }, herkomst: ' inkoper ' }), { beschikbaarheid: { B7: 'tot-8-uur' }, herkomst: 'inkoper' });
  assert.equal(lees1(undefined), undefined);
  for (const [toets, code] of [
    ['ja', 'ongeldige_invoer'],
    [{ beschikbaarheid: { B7: 'tot-8-uur' }, herkomst: 'inkoper', extra: 1 }, 'onbekend_veld'],
    [{ beschikbaarheid: { B4: 'week' }, herkomst: 'inkoper' }, 'onbekend_veld'],
    [{ beschikbaarheid: { B7: '16-werkuren' }, herkomst: 'inkoper' }, 'ongeldige_invoer'],
    [{ beschikbaarheid: { B3: 3 }, herkomst: 'inkoper' }, 'ongeldige_invoer'],
    [{ beschikbaarheid: {}, herkomst: 'inkoper' }, 'ongeldige_invoer'],
    [{ herkomst: 'inkoper' }, 'ongeldige_invoer'],
    [{ beschikbaarheid: { B7: 'tot-8-uur' } }, 'ontbrekend_veld'],
    [{ beschikbaarheid: { B7: 'tot-8-uur' }, herkomst: 'x'.repeat(201) }, 'ongeldige_invoer'],
  ]) assert.throws(() => lees1(toets), (e) => e instanceof MeetbaarFout && e.code === code, JSON.stringify(toets));
});

test('toets: zonder casus.toets geen toetsantwoorden en geen toetskandidaat', async () => {
  const m = await draai(casus());
  assert.deepEqual(m.toetsantwoorden, []);
  assert.ok(!m.voorstellen.some((v) => [v, ...v.alternatieven].some((k) => k.bron?.bronId.startsWith('toets:'))));
  assert.ok(!m.log.some((s) => s.actie === 'toets'));
});

test('toets: kandidaat uit de regel met 80%, voorgesteld, bovenaan; B7 gaat voor B3', async () => {
  const biaTekst = fs.readFileSync(path.join(SYSTEEM, 'casussen', 'documenten/voorbeeldstad-bia-zaaksysteem.md'), 'utf8');
  const prompts = [];
  const mock = maakMockProvider();
  const provider = { ...mock, chat: (x) => { prompts.push(x.gebruiker); return mock.chat(x); } };
  const m = await draai(casus({ B3: '16-werkuren', B7: '8-tot-24-uur' }), { provider, inkoperDocumenten: [{ titel: 'BIA', tekst: biaTekst }] });

  const v = voorstel(m, 'hersteltijd');
  assert.equal(v.status, 'voorgesteld');
  assert.equal(v.waarde, '24 uur');
  assert.equal(v.zekerheid, ZEKERHEID.inkoper);
  assert.equal(v.label, LABEL_TOETS);
  assert.equal(v.bron.bronId, 'toets:B7');
  assert.equal(v.bron.soort, 'inkoper');
  assert.equal(v.bron.titel, 'Classificatietoets, vraag B7 (antwoord van de inkoper)');
  assert.equal(v.citaat, `${TOETS_VRAGEN.B7.tekst}\nAntwoord: 8-tot-24-uur`);
  assert.deepEqual(v.controles, { citaatInBron: true, waardeInCitaat: true, waardeUitTabel: true });
  assert.match(v.toelichting, /Vaste regel/);
  // de andere bronnen blijven als alternatief staan, onder de toets
  assert.ok(v.alternatieven.length >= 1);
  assert.ok(v.alternatieven.every((a) => !a.bron.bronId.startsWith('toets:')));
  // B3 is niet stil weg
  assert.ok(v.afgewezenKandidaten.some((a) => a.passageId === 'toets:B3#16-werkuren' && a.waarde === '16 werkuren'));
  assert.ok(m.log.some((s) => s.wie === 'regel' && s.actie === 'toets' && s.onderwerp === v.id));
  for (const p of plekken(m, 'hersteltijd')) {
    assert.equal(p.status, 'voorgesteld', p.id);
    assert.equal(p.waarde, '24 uur');
    assert.match(p.herkomst, /vaste regel/);
  }
  const punt = voorstel(m, 'herstelpunt');
  assert.equal(punt.waarde, '24 uur');
  assert.equal(punt.bron.bronId, 'toets:B7');
  assert.deepEqual(m.toetsantwoorden.map((a) => [a.vraag, a.antwoord, a.waarde, a.herkomst]), [
    ['B3', '16-werkuren', '16 werkuren', 'inkoper'], ['B7', '8-tot-24-uur', '24 uur', 'inkoper'],
  ]);
  // X1: het taalmodel krijgt de toets niet te zien
  assert.ok(prompts.length && prompts.every((t) => !t.includes('toets:') && !t.includes(TOETS_VRAGEN.B7.tekst) && !t.includes('8-tot-24-uur')));

  // Metis, beoordeling en PvE werken gewoon op deze kandidaat
  const { meetbaar } = await voegMetisToe(m, { provider: mock, nu: klok });
  assert.equal(typeof voorstel(meetbaar, 'hersteltijd').metis.kans, 'number');
  const goed = beoordeelVoorstel(meetbaar, v.id, { oordeel: 'akkoord', door: 'test' }, klok);
  const pve = maakMeetbaarPve(goed);
  assert.ok(pve.clausules.some((c) => c.plekken.some((p) => p.tekst === '24 uur' && p.bron?.bronId === 'toets:B7')));
});

test('toets: de kandidaat staat er ook zonder taalmodel of zonder waarde van het model', async () => {
  for (const provider of [
    { beschikbaar: false, reden: 'geen sleutel' },
    { beschikbaar: true, chatModel: 'leeg', chat: async () => ({ tekst: '{"geenWaarde":true,"reden":"niets"}' }) },
    { beschikbaar: true, chatModel: 'stuk', chat: async () => { throw new Error('kapot'); } },
    { beschikbaar: true, chatModel: 'onzin', chat: async () => ({ tekst: '{"waarde":"1 uur","citaat":"Dit staat in geen enkele bron van dit systeem.","passageId":"x#1"}' }) },
  ]) {
    const m = await draai(casus({ B7: 'tot-8-uur' }), { provider });
    for (const g of ['hersteltijd', 'herstelpunt']) {
      const v = voorstel(m, g);
      assert.equal(v.status, 'voorgesteld', `${provider.chatModel} ${g}`);
      assert.equal(v.waarde, '8 uur');
      assert.equal(v.zekerheid, 80);
      assert.equal(v.afgewezen, null);
    }
  }
});

test('toets: een open band geeft geen kandidaat en staat in het log; een voorbeeldantwoord heet zo', async () => {
  const open = await draai(casus({ B3: 'meer-dan-40-werkuren', B7: 'meer-dan-een-week' }));
  const zonder = await draai(casus());
  for (const g of ['hersteltijd', 'herstelpunt']) {
    assert.deepEqual(voorstel(open, g).waarde, voorstel(zonder, g).waarde, g);
    assert.ok(open.log.some((s) => s.onderwerp === `voorstel:${g}` && /open band, de inkoper moet zelf een grens noemen/.test(s.uitkomst)), g);
  }
  assert.deepEqual(open.toetsantwoorden.map((a) => a.waarde), [null, null]);

  const voorbeeld = await draai(casus({ B7: 'tot-8-uur' }, 'voorbeeldantwoord van het team'));
  const v = voorstel(voorbeeld, 'herstelpunt');
  assert.equal(v.label, LABEL_TOETS_VOORBEELD);
  assert.equal(v.bron.titel, 'Classificatietoets, vraag B7 (voorbeeldantwoord van het team)');
});

test('toets: alleen B3 geeft werkuren; het systeem rekent niet om, dus de open plek in uren blijft voor de ambtenaar', async () => {
  const m = await draai(casus({ B3: '8-werkuren' }));
  const v = voorstel(m, 'hersteltijd');
  assert.equal(v.status, 'voorgesteld');
  assert.equal(v.waarde, '8 werkuren');
  assert.equal(v.bron.bronId, 'toets:B3');
  for (const p of plekken(m, 'hersteltijd')) assert.equal(p.status, 'eenheid-past-niet', p.id);
  // B7 open, B3 gesloten: dan levert B3 de kandidaat
  const terugval = await draai(casus({ B3: '8-werkuren', B7: 'meer-dan-24-uur' }));
  assert.equal(voorstel(terugval, 'hersteltijd').bron.bronId, 'toets:B3');
});
