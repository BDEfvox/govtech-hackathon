// Meetbaar maken (pakket 4): bronnen, meetregels, maakMeetbaar en beoordeelPlek.
// Het dossier komt uit de voorlopige kern tot pakket 2 er is; de poort is die van pakket 3.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as Voorlopig from '../voorlopig-node.js';
// Een tweede, onafhankelijke controle: de citaat- en waardecontrole van het oude systeem.
import { laadCorpus, vindCitaat as oudCitaat } from '../../systeem/src/bronnen.js';
import { waardeInTekst as oudeWaarde } from '../../systeem/src/getallen.js';
import { bronnenUitCorpus, normaliseer, vindCitaat } from '../bronnen.js';
import { MEETREGELS, grootheidVan, normaliseerWaarde, waardeInTekst } from '../meetregels.js';
import { maakMeetbaar, beoordeelPlek } from '../meetbaar.js';
import { bewaar, laad } from '../dossier.js';

const T = '2026-12-10T10:00:00.000Z';
const ambtenaar = { wie: 'A. Ambtenaar', rol: 'ambtenaar', wanneer: T };
const RUW = JSON.parse(fs.readFileSync(new URL('../../systeem/data/corpus.json', import.meta.url), 'utf8'));
const CORPUS = bronnenUitCorpus(RUW);
const dossierVan = (id) => Voorlopig.beginDossier(Voorlopig.naslag().voorbeelden.find((v) => v.id === id).invoer, ambtenaar);
const meet = (dossier, middelen) => maakMeetbaar({}, dossier, { wanneer: T, bronnen: CORPUS, ...middelen });
const oordeel = (dossier, plekId, o) => beoordeelPlek({}, dossier, plekId, { door: ambtenaar, ...o });
const plekken = (d) => d.eisen.filter((e) => e.status === 'gekozen').flatMap((e) => e.plekken);
const plek = (d, id) => plekken(d).find((p) => p.id === id);
const bron = (id, soort, tekst) => ({ id, titel: `Proefbron ${id}`, soort, passages: [{ plaats: 'art. 1', tekst }] });

function bevries(x) {
  if (x && typeof x === 'object') { Object.values(x).forEach(bevries); Object.freeze(x); }
  return x;
}

test('elk citaat staat letterlijk in zijn bron, met de waarde erin en de zekerheid van de soort bron', async () => {
  const d = await meet(dossierVan('zaaksysteem'));
  const verwacht = { inkoper: 'Z-INKOPER', wet: 'Z-WET', norm: 'Z-NORM', handreiking: 'Z-NORM', beleid: 'Z-NORM', voorwaarden: 'Z-NORM' };
  const alle = plekken(d).filter((p) => p.status === 'voorgesteld').flatMap((p) => [p, ...p.alternatieven]);
  assert.ok(alle.length >= 5, 'het corpus geeft voorstellen');
  for (const k of alle) {
    const b = CORPUS.find((x) => x.id === k.bron.id);
    assert.ok(vindCitaat(b, k.citaat), `${k.bron.id}: ${k.citaat}`);
    assert.ok(b.passages.some((p) => p.plaats === k.bron.plaats && normaliseer(p.tekst).includes(normaliseer(k.citaat))), 'de plaats klopt');
    assert.ok(waardeInTekst(k.waarde, k.citaat), `${k.waarde} in ${k.citaat}`);
    if (verwacht[k.bron.soort]) assert.equal(k.zekerheid.regel, verwacht[k.bron.soort]);
  }
});

test('de controles van het oude systeem keuren dezelfde citaten en waarden goed', async () => {
  const oud = laadCorpus(RUW);
  for (const casus of ['zaaksysteem', 'bag']) {
    const d = await meet(dossierVan(casus));
    for (const k of plekken(d).filter((p) => p.status === 'voorgesteld').flatMap((p) => [p, ...p.alternatieven])) {
      assert.equal(oudCitaat(oud, k.citaat, { bronId: k.bron.id }).gevonden, true, `${k.bron.id}: ${k.citaat}`);
      assert.ok(oudeWaarde(k.waarde, k.citaat), `${k.waarde} in ${k.citaat}`);
    }
    assert.doesNotMatch(JSON.stringify(d), /"(svb|atlas)/i);
  }
});

test('dezelfde invoer geeft dezelfde uitvoer, het dossier erin blijft ongemoeid', async () => {
  const d = bevries(dossierVan('bag'));
  assert.deepEqual(await meet(d), await meet(d));
  assert.deepEqual(await meet(d, { bronnen: [...CORPUS].reverse() }), await meet(d), 'de volgorde van de bronnen doet er niet toe');
});

test('bevinding 6: de meldtermijn van de leverancier komt nooit uit AVG art. 33', async () => {
  const d = await meet(dossierVan('zaaksysteem'));
  assert.equal(plek(d, 'incidenten#1').grootheid, 'meldtermijn-incident');
  assert.equal(plek(d, 'incidenten#1').status, 'open');
  assert.ok(d.logboek.some((r) => /avg is niet gebruikt/i.test(r.tekst) && /toezichthouder/.test(r.reden)));
  const zin = 'Een inbreuk in verband met persoonsgegevens wordt binnen 72 uur gemeld';
  const proef = await meet(dossierVan('zaaksysteem'), { bronnen: [
    bron('avg', 'wet', `${zin}.`),
    bron('bio2-2026', 'norm', `${zin} bij de toezichthoudende autoriteit.`),
  ] });
  assert.equal(plek(proef, 'incidenten#1').status, 'open');
});

test('een document van de inkoper gaat voor; staat de eenheid al in de eis, dan komt alleen het getal erin', async () => {
  const d = await meet(dossierVan('zaaksysteem'), { bronnen: [
    bron('gibit-2025', 'voorwaarden', 'Leverancier meldt ieder beveiligingsincident binnen vierentwintig (24) uur aan de opdrachtgever.'),
    bron('bia', 'inkoper', 'Een incident bij onze leverancier moet binnen 4 uur bij ons gemeld zijn.'),
    bron('onbekende-norm', 'norm', 'Een incident wordt binnen 1 uur gemeld, zegt een bron buiten de meetregel.'),
  ] });
  const p = plek(d, 'incidenten#1');
  assert.equal(p.waarde, '4');
  assert.equal(p.zekerheid.regel, 'Z-INKOPER');
  assert.deepEqual(p.alternatieven.map((a) => [a.waarde, a.zekerheid.procent]), [['24', 85]]);
});

test('precedent: 55% bij één aanbesteding, 70% bij twee; stukken met hetzelfde kenmerk tellen als één', async () => {
  const zin = 'De helpdesk is op werkdagen bereikbaar van 08.00 tot 18.00 uur.';
  const aanbesteding = (id, kenmerk) => ({ ...bron(id, 'aanbesteding', zin), titel: `Leidraad ${id} (kenmerk ${kenmerk})` });
  const zekerheid = async (bronnen) => plek(await meet(dossierVan('zaaksysteem'), { bronnen }), 'helpdesk#1').zekerheid;
  assert.equal((await zekerheid([aanbesteding('a', 1)])).procent, 55);
  assert.equal((await zekerheid([aanbesteding('a', 1), aanbesteding('b', 1)])).procent, 55);
  assert.equal((await zekerheid([aanbesteding('a', 1), aanbesteding('b', 2)])).regel, 'Z-PRECEDENT-TWEE');
});

test('hersteltijd en dataverlies in één zin worden niet verwisseld; een tekstwaarde blijft open', async () => {
  const d = await meet(dossierVan('zaaksysteem'), { bronnen: [bron('gibit-2025', 'voorwaarden',
    'Het maximale dataverlies (RPO) is 28 uur en de maximale hersteltijd (RTO) is 16 uur. De storingsdienst is dag en nacht bereikbaar.')] });
  assert.equal(plek(d, 'backup#1').waarde, '16 uur');
  assert.equal(plek(d, 'backup#2').waarde, '28 uur');
  assert.equal(plek(d, 'helpdesk#1').status, 'open');
});

test('zonder bronnen of zonder meetregel blijft een plek open; zonder signaalgever staat dat in het logboek', async () => {
  const d = await meet(dossierVan('zaaksysteem'), { bronnen: [] });
  assert.ok(plekken(d).every((p) => p.status === 'open' && p.waarde === null && p.citaat === null));
  assert.equal(plek(d, 'duur#1').grootheid, null);
  assert.equal(d.logboek.at(-1).actie, 'niet-gedraaid');
});

test('eisIds beperkt het werk en een volgende run zonder bron haalt een voorstel weer weg', async () => {
  const een = await meet(dossierVan('zaaksysteem'), { eisIds: ['beschikbaarheid'] });
  assert.deepEqual(plekken(een).filter((p) => p.status === 'voorgesteld').map((p) => p.id), ['beschikbaarheid#1']);
  assert.equal(plek(await meet(een, { bronnen: [] }), 'beschikbaarheid#1').status, 'open');
});

test('de signaalgever beslist niets: opgeschoonde signalen, hooguit één aanroep per gevulde plek', async () => {
  const begin = dossierVan('zaaksysteem');
  const zonder = await meet(begin);
  const aangeroepen = [];
  const met = await meet(begin, { signalen: async (vraag) => {
    aangeroepen.push(vraag.plekId);
    vraag.eis.tekst[0] = 'gewijzigd';
    return [{ van: 'kantoor', soort: 'past-niet-bij-eis', tekst: ' Twijfel. ', sterkte: 7, waarde: '1%' }, { tekst: '' }];
  } });
  assert.deepEqual(aangeroepen, plekken(met).filter((p) => p.status === 'voorgesteld').map((p) => p.id));
  assert.deepEqual(plekken(met), plekken(zonder));
  const eis = met.eisen.find((e) => e.id === 'beschikbaarheid');
  assert.deepEqual(eis.signalen, [{ van: 'taalmodel', soort: 'past-niet-bij-eis', tekst: 'Twijfel.', plekId: 'beschikbaarheid#1', sterkte: 1 }]);
  assert.equal(eis.tekst[0], zonder.eisen.find((e) => e.id === 'beschikbaarheid').tekst[0]);
  // Een nieuw voorstel (of geen) neemt de signalen over het oude mee weg.
  assert.deepEqual((await meet(met, { bronnen: [] })).eisen.flatMap((e) => e.signalen), []);

  for (const kapot of [async () => { throw new Error('geen sleutel'); }, async () => 'ja']) {
    let n = 0;
    const d = await meet(begin, { signalen: (v) => { n++; return kapot(v); } });
    assert.equal(n, 1);
    assert.deepEqual(plekken(d), plekken(zonder));
    assert.equal(d.logboek.at(-1).actie, 'niet-gedraaid');
    assert.ok(d.logboek.at(-1).reden);
  }
});

test('beoordeelPlek: pas na een oordeel geldt een waarde, en een volgende run laat het staan', async () => {
  const d = bevries(await meet(dossierVan('zaaksysteem')));
  const akkoord = oordeel(d, 'beschikbaarheid#1', { oordeel: 'akkoord', reden: '' });
  assert.equal(plek(akkoord, 'beschikbaarheid#1').status, 'akkoord');
  assert.equal(akkoord.logboek.at(-1).actie, 'plek-beoordeeld');
  assert.deepEqual(plek(await meet(akkoord, { bronnen: [] }), 'beschikbaarheid#1'), plek(akkoord, 'beschikbaarheid#1'));

  const eigen = oordeel(d, 'beschikbaarheid#1', { oordeel: 'eigen-waarde', waarde: ' 99,9% ', reden: 'Onze dienstverlening vraagt meer.' });
  assert.deepEqual([plek(eigen, 'beschikbaarheid#1').waarde, plek(eigen, 'beschikbaarheid#1').citaat, plek(eigen, 'beschikbaarheid#1').zekerheid], ['99,9%', null, null]);
  const af = oordeel(d, 'beschikbaarheid#1', { oordeel: 'afgewezen', reden: 'Past niet bij deze dienst.' });
  assert.equal(plek(af, 'beschikbaarheid#1').status, 'afgewezen');
  assert.equal(af.logboek.at(-1).reden, 'Past niet bij deze dienst.');

  const code = (c) => (e) => e.code === c;
  assert.throws(() => oordeel(d, 'bestaat#1', { oordeel: 'akkoord' }), code('plek-onbekend'));
  assert.throws(() => oordeel(d, 'beschikbaarheid#1', { oordeel: 'misschien' }), code('oordeel-ongeldig'));
  assert.throws(() => oordeel(d, 'duur#1', { oordeel: 'akkoord' }), code('geen-voorstel'));
  assert.throws(() => oordeel(eigen, 'beschikbaarheid#1', { oordeel: 'akkoord' }), code('geen-voorstel'));
  assert.throws(() => oordeel(d, 'duur#1', { oordeel: 'eigen-waarde', waarde: '1', reden: 'kort' }), code('reden-verplicht'));
  assert.throws(() => oordeel(d, 'duur#1', { oordeel: 'eigen-waarde', reden: 'Een reden die lang genoeg is.' }), code('waarde-verplicht'));
  assert.throws(() => oordeel(d, 'duur#1', { oordeel: 'akkoord', door: { wie: 'X', rol: 'taalmodel', wanneer: T } }), code('door-ongeldig'));
  const dicht = { ...d, status: 'definitief' };
  assert.throws(() => oordeel(dicht, 'beschikbaarheid#1', { oordeel: 'akkoord' }), code('dossier-definitief'));
  await assert.rejects(meet(dicht), code('dossier-definitief'));
  await assert.rejects(meet(d, { wanneer: '' }), code('door-ongeldig'));
});

test('de gevulde en beoordeelde dossiers gaan onveranderd door bewaar en laad', async () => {
  const gevuld = await meet(dossierVan('zaaksysteem'), { signalen: async () => [{ soort: 'past-niet-bij-eis', tekst: 'Twijfel.', sterkte: 0.5 }] });
  for (const d of [gevuld, oordeel(gevuld, 'beschikbaarheid#1', { oordeel: 'akkoord', reden: '' })]) {
    const tekst = bewaar({}, null, d);
    assert.equal(bewaar({}, null, laad({}, null, tekst)), tekst);
  }
});

test('grootheidVan werkt ook zonder plek-id, en raadt niet bij twee verschillende plekken met hetzelfde label', () => {
  const eis = { tekst: ['Leverancier garandeert een beschikbaarheid van ten minste [INVULLEN: percentage] per maand, anders een boete van [INVULLEN: percentage].'] };
  assert.equal(grootheidVan(eis, { id: 'x#1', lid: 0, label: 'percentage' }), 'beschikbaarheid');
  assert.equal(grootheidVan(eis, { id: 'x#2', lid: 0, label: 'percentage' }), null);
  assert.equal(grootheidVan(eis, { lid: 0, label: 'percentage' }), null);
  // Telde de nummering een marker mee die wij niet kennen, dan wijst #2 niet naar een andere plek maar nergens heen.
  const verschoven = { tekst: ['Storingsdienst: [INVULLEN]. De helpdesk is bereikbaar van [INVULLEN: tijden] en rapporteert met [INVULLEN: frequentie].'] };
  assert.equal(grootheidVan(verschoven, { id: 'x#2', lid: 0, label: 'tijden' }), null);
  assert.equal(grootheidVan({ tekst: ['Helpdesk op werkdagen van [INVULLEN: tijden].'] }, { lid: 0, label: 'tijden' }), 'helpdesktijden');
  assert.equal(new Set(MEETREGELS.map((m) => m.id)).size, MEETREGELS.length);
});

test('getallen en tijden worden in één vorm vergeleken', () => {
  assert.equal(normaliseerWaarde('vier (4) jaar'), '4 jaar');
  assert.equal(normaliseerWaarde('99,5 procent'), '99.5%');
  assert.equal(normaliseerWaarde('op werkdagen tussen 09.00-17.00 uur'), 'op werkdagen tussen 09:00 17:00');
  assert.ok(!waardeInTekst('4 uur', 'binnen 24 uur'));
});
