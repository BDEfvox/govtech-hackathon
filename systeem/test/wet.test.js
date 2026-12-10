import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { wetRegels, controleer, WET_CITATEN, drempelVoor } from '../src/wet.js';
import { laadCorpus } from '../src/bronnen.js';
import * as bronnen from '../src/bronnen.js';

const SYSTEEM = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const corpusPad = path.join(SYSTEEM, 'data', 'corpus.json');
const corpus = fs.existsSync(corpusPad) ? laadCorpus(JSON.parse(fs.readFileSync(corpusPad, 'utf8'))) : null;

const inv = (func = {}) => ({ naam: 'X', seal: 'seal3', func: { leveringsmodel: 'saas', persoonsgegevens: true, bestuurslaag: 'gemeente', onderdeel: 'kernsysteem', waarde: 790000, ...func } });
const ids = (r) => r.map((w) => w.id);
const codes = (c) => c.map((x) => x.code);
const sug = (o) => ({ titel: 'T', tekst: '', soort: 'knock-out eis', bewijs: null, ...o });

test('WET: drie groepen, elke regel met bron, citaat en uitkomst', () => {
  const r = wetRegels(inv());
  assert.deepEqual([...new Set(r.map((w) => w.groep))].sort(), ['ondergrens', 'proportionaliteit', 'specificaties']);
  for (const w of r) {
    assert.ok(w.id && w.titel && w.regel && w.uitkomst, w.id);
    assert.ok(w.bron.bronId && w.bron.plaats && w.bron.citaat.length >= 25, w.id);
  }
});

test('WET: uitkomst boven en onder de Europese drempel', () => {
  const boven = wetRegels(inv({ waarde: 790000 })).find((w) => w.id === 'aw-1.10-1').uitkomst;
  assert.match(boven, /€ 790\.000 ligt boven de Europese drempel voor decentrale overheden \(€ 216\.000\)/);
  const onder = wetRegels(inv({ waarde: 60000 })).find((w) => w.id === 'aw-1.10-1').uitkomst;
  assert.match(onder, /ligt onder de Europese drempel/);
  const rijk = wetRegels(inv({ bestuurslaag: 'rijk', waarde: 150000 })).find((w) => w.id === 'aw-1.10-1').uitkomst;
  assert.match(rijk, /boven de Europese drempel voor centrale overheidsinstanties \(Rijk\) \(€ 140\.000\)/);
  assert.equal(drempelVoor('rijk'), 140000);
  assert.equal(drempelVoor('gemeente'), 216000);
  assert.match(wetRegels(inv({ waarde: undefined })).find((w) => w.id === 'aw-1.10-1').uitkomst, /onbekend/);
  assert.match(wetRegels(inv({ waarde: 100 })).find((w) => w.id === 'aw-2.90-5').uitkomst, /maximaal € 300 zijn/);
});

test('WET: algemene voorwaarden en cloudbeleid per bestuurslaag', () => {
  for (const laag of ['gemeente', 'provincie', 'waterschap']) {
    const r = ids(wetRegels(inv({ bestuurslaag: laag })));
    assert.ok(r.includes('gibit'), laag);
    assert.ok(!r.includes('arbit') && !r.includes('arvodi') && !r.includes('cloudbeleid'), laag);
  }
  const rijk = ids(wetRegels(inv({ bestuurslaag: 'rijk' })));
  assert.ok(rijk.includes('arbit') && rijk.includes('arvodi') && rijk.includes('cloudbeleid'));
  assert.ok(!rijk.includes('gibit'));
  assert.match(wetRegels(inv({ bestuurslaag: 'rijk', leveringsmodel: 'on-premise' })).find((w) => w.id === 'cloudbeleid').uitkomst, /geen clouddienst/);
});

test('WET: AVG art. 28 alleen bij persoonsgegevens', () => {
  assert.ok(ids(wetRegels(inv({ persoonsgegevens: true }))).includes('avg-28-1'));
  assert.ok(!ids(wetRegels(inv({ persoonsgegevens: false }))).includes('avg-28-1'));
});

test('WET: module krijgt een eigen uitkomst bij de eis op verhouding tot de waarde', () => {
  assert.match(wetRegels(inv({ onderdeel: 'module', waarde: 60000 })).find((w) => w.id === 'aw-2.75-2').uitkomst, /module/);
});

test('WET: elk citaat staat letterlijk in de opgeslagen bron', { skip: !corpus && 'data/corpus.json ontbreekt' }, () => {
  const alle = wetRegels(inv({ bestuurslaag: 'rijk' }), { corpus, bronnen });
  const gemeente = wetRegels(inv(), { corpus, bronnen });
  for (const w of [...alle, ...gemeente]) {
    const r = bronnen.vindCitaat(corpus, w.bron.citaat, { bronId: w.bron.bronId });
    assert.equal(r.gevonden, true, `${w.id}: ${w.bron.citaat}`);
    assert.equal(w.bron.letterlijkInBron, true);
    assert.ok(w.bron.url && w.bron.titel && w.bron.gecontroleerdOp, w.id);
  }
  for (const [sleutel, c] of Object.entries(WET_CITATEN)) assert.equal(bronnen.vindCitaat(corpus, c.citaat, { bronId: c.bronId }).gevonden, true, sleutel);
});

// ---------- controleer ----------

test('controle merk: noemt Microsoft of GovConext', () => {
  const c = controleer(sug({ tekst: 'Inloggen via MS Entra ID of GovConext.' }), inv());
  assert.deepEqual(codes(c), ['merk']);
  assert.match(c[0].tekst, /Entra, GovConext/);
  assert.match(c[0].wet, /2\.76/);
  assert.deepEqual(codes(controleer(sug({ tekst: 'Single sign-on via SAML of OAuth.' }), inv())), []);
  assert.deepEqual(codes(controleer(sug({ tekst: 'Een passagier of SAPpige tekst.' }), inv())), [], 'alleen hele woorden');
});

test('controle of-gelijkwaardig: norm of certificaat zonder "of gelijkwaardig"', () => {
  assert.deepEqual(codes(controleer(sug({ tekst: 'Leverancier heeft een ISO 27001-certificaat.' }), inv())), ['of-gelijkwaardig']);
  assert.deepEqual(codes(controleer(sug({ tekst: 'Voldoet aan NEN 7510 en EN 301 549.' }), inv())), ['of-gelijkwaardig']);
  assert.deepEqual(codes(controleer(sug({ tekst: 'Leverancier heeft een ISO 27001-certificaat of gelijkwaardig.' }), inv())), []);
  assert.deepEqual(codes(controleer(sug({ tekst: 'Een ISO 27001-certificaat of vergelijkbaar bewijs.' }), inv())), []);
  assert.deepEqual(codes(controleer(sug({ tekst: 'Leverancier meldt incidenten binnen 24 uur.' }), inv())), []);
  assert.match(controleer(sug({ tekst: 'Een gecertificeerde dienst.' }), inv())[0].wet, /2\.78a/);
});

test('controle nationaliteit: sluit leveranciers uit op herkomst, eigendom of vestiging', () => {
  for (const t of [
    'Niet-EU leveranciers zijn niet toegestaan.',
    'Leverancier is een Nederlandse vennootschap.',
    'Het hoofdkantoor van de leverancier is gevestigd in Nederland.',
    'Alleen Europese leveranciers komen in aanmerking.',
    'De leverancier is statutair gevestigd in de EU.',
    'Leveranciers met zeggenschap buiten de EU worden uitgesloten.',
  ]) assert.ok(codes(controleer(sug({ tekst: t }), inv())).includes('nationaliteit'), t);
  for (const t of [
    'Data en dienstverlening vallen onder Europese wetgeving of gelijkwaardige bescherming.',
    'Leverancier geeft aan welke partijen buiten de Europese Unie zeggenschap hebben en meldt wijzigingen.',
    'Gegevens worden opgeslagen in de EU.',
  ]) assert.ok(!codes(controleer(sug({ tekst: t }), inv())).includes('nationaliteit'), t);
  assert.match(controleer(sug({ tekst: 'Alleen Europese leveranciers.' }), inv())[0].wet, /Richtlijn 2014\/24\/EU art\. 18 en 25; GPA art\. IV/);
});

test('controle proportionaliteit: zwaar bewijs of soevereiniteits-knock-out bij kleine waarde of module', () => {
  const zwaar = sug({ tekst: 'Jaarlijkse audit.', soort: 'wens', bewijs: { wat: 'Auditrapport', sterkte: 5, moment: 'bij inschrijving' } });
  assert.deepEqual(codes(controleer(zwaar, inv({ waarde: 60000 }))), ['proportionaliteit']);
  assert.deepEqual(codes(controleer(zwaar, inv({ onderdeel: 'module', waarde: 5000000 }))), ['proportionaliteit']);
  assert.deepEqual(codes(controleer(zwaar, inv({ waarde: 790000 }))), [], 'boven de drempel en geen module: geen waarschuwing');
  const so = sug({ tekst: 'Leverancier valt onder Europese jurisdictie en bewijst dit.', bewijs: { wat: 'Contract', sterkte: 2, moment: 'bij inschrijving' } });
  assert.deepEqual(codes(controleer(so, inv({ waarde: 60000 }))), ['proportionaliteit']);
  assert.deepEqual(codes(controleer({ ...so, soort: 'wens' }, inv({ waarde: 60000 }))), [], 'een wens is niet knock-out');
  const rijk = controleer(zwaar, inv({ bestuurslaag: 'rijk', waarde: 150000 }));
  assert.deepEqual(codes(rijk), [], '€ 150.000 is boven de rijksdrempel van € 140.000');
  assert.match(controleer(zwaar, inv({ waarde: 60000 }))[0].wet, /1\.10 lid 1/);
});

test('controle kennis-ipv-prestatie', () => {
  const c = controleer(sug({ tekst: 'Medewerkers hebben kennis van GEMMA en zijn bekend met Common Ground.' }), inv());
  assert.ok(codes(c).includes('kennis-ipv-prestatie'));
  assert.equal(c.find((x) => x.code === 'kennis-ipv-prestatie').ernst, 'let-op');
  assert.deepEqual(codes(controleer(sug({ tekst: 'Leverancier levert binnen 5 werkdagen.' }), inv())), []);
});

test('controles zijn deterministisch en geven elk een wettelijke grondslag', () => {
  const s = sug({ titel: 'Microsoft Azure', tekst: 'ISO 27001 en alleen Nederlandse leveranciers; kennis van AVG.', soort: 'knock-out eis', bewijs: { wat: 'Certificaat', sterkte: 5, moment: 'bij inschrijving' } });
  const a = controleer(s, inv({ waarde: 1000 }));
  assert.deepEqual(a, controleer(s, inv({ waarde: 1000 })));
  assert.deepEqual(codes(a).sort(), ['kennis-ipv-prestatie', 'merk', 'nationaliteit', 'of-gelijkwaardig', 'proportionaliteit']);
  for (const x of a) assert.ok(x.wet && x.tekst && x.ernst);
});

// ---------- eerlijkheid van de regeltekst ----------

test('controle proportionaliteit: ook een contractbepaling uit het sjabloon, bij kleine waarde of module', () => {
  const bep = (tekst) => ({ titel: 'Bepaling', tekst, soort: 'contractbepaling', bewijs: null });
  const audit = bep('De leverancier laat jaarlijks een onafhankelijke audit uitvoeren en overlegt het certificaat.');
  const so = bep('De leverancier valt uitsluitend onder Europese jurisdictie en geeft geen zeggenschap aan derde landen.');
  const gewoon = bep('De leverancier levert de dienst binnen vijf werkdagen na bestelling.');
  const klein = inv({ waarde: 60000 });
  const c = controleer(audit, klein).filter((x) => x.code === 'proportionaliteit');
  assert.equal(c.length, 1);
  assert.match(c[0].tekst, /contractbepaling noemt een audit of certificaat/);
  assert.match(c[0].tekst, /staat niet in de opgeslagen bronnen/, 'drempelbedrag is niet uit de bronnen');
  assert.match(controleer(so, klein).find((x) => x.code === 'proportionaliteit').tekst, /soevereiniteit, jurisdictie, zeggenschap of herkomst/);
  assert.ok(codes(controleer(audit, inv({ onderdeel: 'module', waarde: 5000000 }))).includes('proportionaliteit'));
  assert.ok(!codes(controleer(audit, inv({ waarde: 790000 }))).includes('proportionaliteit'), 'boven de drempel en geen module');
  assert.deepEqual(codes(controleer(gewoon, klein)), [], 'zonder audit of soevereiniteit geen waarschuwing');
});

test('WET: de regeltekst belooft geen controles die niet bestaan', () => {
  const r = wetRegels(inv());
  const tekst = r.map((w) => w.uitkomst).join('\n');
  assert.doesNotMatch(tekst, /Het systeem markeert zulke eisen/);
  assert.doesNotMatch(tekst, /het systeem controleert elke eis hierop/);
  assert.match(r.find((w) => w.id === 'aw-1.10-4').uitkomst, /toetst de eisen niet aan de Gids zelf/);
  assert.match(r.find((w) => w.id === 'aw-2.90-8').uitkomst, /beoordeelt de inkoper/);
  assert.match(r.find((w) => w.id === 'aw-2.76-3').uitkomst, /vaste lijst/);
});

test('WET: elke tekst met een drempelbedrag zegt dat het bedrag niet in de opgeslagen bronnen staat', () => {
  for (const waarde of [undefined, 60000, 790000]) {
    for (const laag of ['gemeente', 'rijk']) {
      for (const w of wetRegels(inv({ waarde, bestuurslaag: laag }))) {
        const noemtDrempel = /Europese drempel/.test(w.uitkomst) && /€ (216|140)\.000/.test(w.uitkomst);
        if (noemtDrempel) assert.match(w.uitkomst, /staat niet in de opgeslagen bronnen/, `${w.id} waarde=${waarde} laag=${laag}`);
      }
    }
  }
  const s = sug({ tekst: 'Jaarlijkse audit.', soort: 'wens', bewijs: { wat: 'Auditrapport', sterkte: 5, moment: 'bij inschrijving' } });
  assert.match(controleer(s, inv({ waarde: 60000 }))[0].tekst, /staat niet in de opgeslagen bronnen/);
});

test('controles: Richtlijn 2014/24/EU en GPA worden als niet-opgeslagen bron gelabeld', () => {
  const merk = controleer(sug({ tekst: 'Alleen via Microsoft Azure.' }), inv()).find((c) => c.code === 'merk');
  assert.match(merk.wet, /Richtlijn 2014\/24\/EU: niet in de opgeslagen bronnen/);
  const nat = controleer(sug({ tekst: 'Alleen Europese leveranciers.' }), inv())[0];
  assert.match(nat.wet, /Richtlijn 2014\/24\/EU en GPA: niet in de opgeslagen bronnen/);
  const kennis = controleer(sug({ tekst: 'Kennis van GEMMA.' }), inv())[0];
  assert.doesNotMatch(kennis.wet, /niet in de opgeslagen bronnen/, 'alleen Aw-verwijzingen: geen label nodig');
});

test('WET: de ARBIT-regel zegt alleen dat het besluit is vastgesteld, niet wat de artikelen zeggen', () => {
  const a = wetRegels(inv({ bestuurslaag: 'rijk' })).find((w) => w.id === 'arbit');
  assert.match(a.regel, /zijn bij besluit .* vastgesteld/);
  assert.match(a.uitkomst, /Alleen dat besluit is opgeslagen/);
  assert.doesNotMatch(`${a.regel} ${a.uitkomst}`, /geldt voor deze ICT-overeenkomst|GIBIT/);
  assert.match(a.bron.plaats, /besluit/);
});
