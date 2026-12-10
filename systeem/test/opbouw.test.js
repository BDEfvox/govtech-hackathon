import test from 'node:test';
import { deepEqual, equal, ok, match, throws, doesNotThrow } from 'node:assert/strict';
import * as bronnen from '../src/bronnen.js';
import { BRONREGELS, NORM_BRONNEN, AANBESTEDING_BRONNEN, bouwUitBronnen, controleerRegeltabel } from '../src/opbouw.js';
import { lees, laadTestCorpus, velden } from './hulp.js';

const corpus = laadTestCorpus();
const casus = () => structuredClone(lees('casussen/hilversum-esb.json'));

// Nepprovider: leest de passageblokken uit de prompt en citeert er letterlijk uit.
function maakFake({ falen = [], citaat } = {}) {
  const prompts = [];
  return {
    prompts,
    chatModel: 'fake',
    async chat({ gebruiker }) {
      prompts.push(gebruiker);
      const regelId = /^id: (\S+)/m.exec(gebruiker)[1];
      if (falen.includes(regelId)) throw new Error('netwerk weg');
      const blokken = [...gebruiker.matchAll(/### PASSAGE (\S+) \| [^\n]*\n([\s\S]*?)\n### EINDE PASSAGE/g)].map((m) => ({ id: m[1], tekst: m[2] }));
      const p = blokken.find((b) => b.tekst.replace(/\s+/g, ' ').length > 100) ?? blokken[0];
      const echt = p.tekst.replace(/\s+/g, ' ').trim().slice(0, 90).replace(/\s+\S*$/, '');
      const c = citaat ? citaat(regelId, blokken) : { passageId: p.id, citaat: echt };
      const eis = { titel: 'Titel', tekst: 'De inschrijver toont aan dat de dienst voldoet.', soort: 'wens', bewijs: 'Beschrijving', moment: 'bij inschrijving', citaten: [c], waarom: 'Volgt uit het citaat.' };
      return { tekst: JSON.stringify({ eisen: [eis], geenEis: null }), model: 'fake', impact: { invoerTokens: 10, uitvoerTokens: 5, energieWh: 0.001, co2Gram: 0.01 } };
    },
  };
}
const draai = (invoer, provider) => bouwUitBronnen(invoer, { corpus, bronnen, provider });
const geldend = (uit) => uit.regels.filter((r) => r.geldt).map((r) => r.id);

test('NORM_BRONNEN sluit de vier aanbestedingen uit en bevat het CSF', () => {
  for (const id of AANBESTEDING_BRONNEN) ok(!NORM_BRONNEN.includes(id), id);
  ok(NORM_BRONNEN.includes('eu-csf-2025'));
  const vanCorpus = corpus.bronnen.filter((b) => b.soort !== 'aanbesteding').map((b) => b.id);
  deepEqual([...NORM_BRONNEN].sort(), vanCorpus.sort());
  deepEqual(corpus.bronnen.filter((b) => b.soort === 'aanbesteding').map((b) => b.id).sort(), [...AANBESTEDING_BRONNEN].sort());
});

test('elke bronId in BRONREGELS bestaat in het corpus', () => {
  const ids = new Set(corpus.bronnen.map((b) => b.id));
  for (const r of BRONREGELS) for (const b of r.bronIds) ok(ids.has(b), `${r.id}: ${b} ontbreekt in het corpus`);
  doesNotThrow(() => controleerRegeltabel(corpus));
  throws(() => controleerRegeltabel(corpus, [{ id: 'x', bronIds: ['bestaat-niet'] }]), /bestaat-niet/);
  for (const r of BRONREGELS) for (const b of r.bronIds) ok(!AANBESTEDING_BRONNEN.includes(b), `${r.id} noemt een aanbesteding`);
});

test('regelkeuze voor hilversum-esb op seal4, seal0 en zonder persoonsgegevens', () => {
  const sov = ['seal-sov1', 'seal-sov2', 'seal-sov3', 'seal-sov4', 'seal-sov5', 'seal-sov6', 'seal-sov7', 'seal-sov8'];
  const i4 = casus();
  const toepasselijk = BRONREGELS.filter((r) => r.geldt(i4)).map((r) => r.id);
  deepEqual(toepasselijk, [...sov, 'func-cloud-vng', 'func-bio2', 'func-voorwaarden', 'wet-avg', 'wet-data-act', 'wet-open-standaarden']);

  const i0 = { ...casus(), seal: 'seal0' };
  deepEqual(BRONREGELS.filter((r) => r.aanleiding === 'SEAL' && r.geldt(i0)), []);
  ok(BRONREGELS.find((r) => r.id === 'wet-avg').geldt(i0));

  const zonder = casus();
  zonder.func.persoonsgegevens = false;
  ok(!BRONREGELS.find((r) => r.id === 'wet-avg').geldt(zonder));
});

test('de prompts bevatten niets uit de casus zelf (toelichting, sealHerkomst, Hilversum)', async () => {
  const invoer = casus();
  const fake = maakFake();
  await draai(invoer, fake);
  ok(fake.prompts.length >= 14);
  const brokken = [invoer.toelichting, invoer.sealHerkomst, invoer.organisatie, 'TenderNed', '1893008'];
  for (const prompt of fake.prompts) {
    ok(!/hilversum/i.test(prompt), 'Hilversum in prompt');
    for (const b of brokken) ok(!prompt.includes(b), `casustekst in prompt: ${b.slice(0, 40)}`);
    ok(!prompt.includes('Eis 3 in de aanbestedingsleidraad'));
  }
});

test('een letterlijk citaat uit een opgehaalde passage wordt aanvaard', async () => {
  const uit = await draai(casus(), maakFake());
  ok(uit.eisen.length >= 14);
  equal(uit.verworpen.length, 0);
  const norm = new Set(NORM_BRONNEN);
  for (const e of uit.eisen) {
    equal(e.stroom, 'bronnen');
    ok(norm.has(e.bron.bronId), e.id);
    equal(e.bron.verificatie, 'onderbouwd-met-citaat');
    ok(e.citaten.length >= 1 && Array.isArray(e.controles));
    const regel = uit.regels.find((r) => r.id === e.regel);
    ok(regel.passageIds.includes(e.bron.passageId), 'citaat valt buiten de opgehaalde passages');
    ok(regel.passageIds.length <= 8);
  }
  equal(uit.suggesties, uit.eisen);
  deepEqual(uit.weggelaten, []);
  equal(uit.impact.aanroepen, uit.regels.filter((r) => r.geldt).length);
  equal(uit.impact.invoerTokens, 10 * uit.impact.aanroepen);
});

test('een verzonnen citaat wordt verworpen', async () => {
  const uit = await draai(casus(), maakFake({ citaat: (_, b) => ({ passageId: b[0].id, citaat: 'De leverancier levert uitsluitend op dinsdag aan een heel verzonnen adres.' }) }));
  equal(uit.eisen.length, 0);
  ok(uit.verworpen.length >= 14);
  match(uit.verworpen[0].reden, /letterlijk|passages/);
  for (const r of uit.regels.filter((x) => x.geldt)) {
    equal(r.status, 'geen-eis');
    ok(r.geenEisReden);
  }
});

test('een citaat uit de Hilversum-leidraad wordt verworpen, ook als het echt in het corpus staat', async () => {
  const lp = corpus.passages.find((p) => p.bronId === 'hilversum-esb-leidraad' && p.tekst.replace(/\s+/g, ' ').length > 200);
  const stuk = lp.tekst.replace(/\s+/g, ' ').trim().slice(0, 100).replace(/\s+\S*$/, '');
  ok(bronnen.vindCitaat(corpus, stuk, { passageId: lp.id }).gevonden, 'testopzet: citaat staat echt in de leidraad');
  const uit = await draai(casus(), maakFake({ citaat: () => ({ passageId: lp.id, citaat: stuk }) }));
  equal(uit.eisen.length, 0);
  ok(uit.verworpen.length >= 14);
  for (const r of uit.regels) ok(!r.passageIds.includes(lp.id), 'leidraad-passage opgehaald');
  for (const r of uit.regels) for (const id of r.passageIds) ok(NORM_BRONNEN.includes(bronnen.passage(corpus, id).bronId));
});

test('elke toepasselijke regel staat in regels met een status; een fout bij één regel stopt de rest niet', async () => {
  const uit = await draai(casus(), maakFake({ falen: ['wet-avg'] }));
  equal(uit.regels.length, BRONREGELS.length);
  const statussen = new Set(['eisen', 'geen-eis', 'fout', 'niet-van-toepassing']);
  for (const r of uit.regels) ok(statussen.has(r.status), `${r.id}: ${r.status}`);
  const avg = uit.regels.find((r) => r.id === 'wet-avg');
  equal(avg.status, 'fout');
  match(avg.fout, /netwerk weg/);
  equal(uit.eisen.filter((e) => e.regel === 'wet-avg').length, 0);
  ok(uit.regels.filter((r) => r.status === 'eisen').length >= 13);

  const i0 = { ...casus(), seal: 'seal0' };
  const nul = await draai(i0, maakFake());
  const sov = nul.regels.find((r) => r.id === 'seal-sov3');
  velden(sov, { geldt: false, status: 'niet-van-toepassing' });
  ok(sov.reden);
});

test('een onleesbaar of leeg antwoord geeft status fout, niet een stil ingevulde eis', async () => {
  const prov = maakFake();
  const orig = prov.chat;
  prov.chat = async (a) => {
    const r = await orig(a);
    return /^id: func-bio2/m.test(a.gebruiker) ? { ...r, tekst: 'geen json hier' } : /^id: wet-avg/m.test(a.gebruiker) ? { ...r, tekst: '{"eisen":[]}' } : r;
  };
  const uit = await draai(casus(), prov);
  equal(uit.regels.find((r) => r.id === 'func-bio2').status, 'fout');
  equal(uit.regels.find((r) => r.id === 'wet-avg').status, 'fout');
});
