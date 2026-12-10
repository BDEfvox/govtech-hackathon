import { test } from 'node:test';
import { deepEqual, equal, ok, match, doesNotMatch } from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { wetRegels, controleer, WET_CITATEN, drempelVoor } from '../src/wet.js';
import * as bronnen from '../src/bronnen.js';
import { SYSTEEM, laadTestCorpus } from './hulp.js';

const corpus = fs.existsSync(path.join(SYSTEEM, 'data', 'corpus.json')) ? laadTestCorpus() : null;

const inv = (func = {}) => ({ naam: 'X', seal: 'seal3', func: { leveringsmodel: 'saas', persoonsgegevens: true, bestuurslaag: 'gemeente', onderdeel: 'kernsysteem', waarde: 790000, ...func } });
const ids = (r) => r.map((w) => w.id);
const codes = (c) => c.map((x) => x.code);
const sug = (o) => ({ titel: 'T', tekst: '', soort: 'knock-out eis', bewijs: null, ...o });

test('WET: drie groepen, elke regel met bron, citaat en uitkomst', () => {
  const r = wetRegels(inv());
  deepEqual([...new Set(r.map((w) => w.groep))].sort(), ['ondergrens', 'proportionaliteit', 'specificaties']);
  for (const w of r) {
    ok(w.id && w.titel && w.regel && w.uitkomst, w.id);
    ok(w.bron.bronId && w.bron.plaats && w.bron.citaat.length >= 25, w.id);
  }
});

test('WET: uitkomst boven en onder de Europese drempel', () => {
  const boven = wetRegels(inv({ waarde: 790000 })).find((w) => w.id === 'aw-1.10-1').uitkomst;
  match(boven, /€ 790\.000 ligt boven de Europese drempel voor decentrale overheden \(€ 216\.000\)/);
  const onder = wetRegels(inv({ waarde: 60000 })).find((w) => w.id === 'aw-1.10-1').uitkomst;
  match(onder, /ligt onder de Europese drempel/);
  const rijk = wetRegels(inv({ bestuurslaag: 'rijk', waarde: 150000 })).find((w) => w.id === 'aw-1.10-1').uitkomst;
  match(rijk, /boven de Europese drempel voor centrale overheidsinstanties \(Rijk\) \(€ 140\.000\)/);
  equal(drempelVoor('rijk'), 140000);
  equal(drempelVoor('gemeente'), 216000);
  match(wetRegels(inv({ waarde: undefined })).find((w) => w.id === 'aw-1.10-1').uitkomst, /onbekend/);
  match(wetRegels(inv({ waarde: 100 })).find((w) => w.id === 'aw-2.90-5').uitkomst, /maximaal € 300 zijn/);
});

test('WET: algemene voorwaarden en cloudbeleid per bestuurslaag', () => {
  for (const laag of ['gemeente', 'provincie', 'waterschap']) {
    const r = ids(wetRegels(inv({ bestuurslaag: laag })));
    ok(r.includes('gibit'), laag);
    ok(!r.includes('arbit') && !r.includes('arvodi') && !r.includes('cloudbeleid'), laag);
  }
  const rijk = ids(wetRegels(inv({ bestuurslaag: 'rijk' })));
  ok(rijk.includes('arbit') && rijk.includes('arvodi') && rijk.includes('cloudbeleid'));
  ok(!rijk.includes('gibit'));
  match(wetRegels(inv({ bestuurslaag: 'rijk', leveringsmodel: 'on-premise' })).find((w) => w.id === 'cloudbeleid').uitkomst, /geen clouddienst/);
});

test('WET: AVG art. 28 alleen bij persoonsgegevens', () => {
  ok(ids(wetRegels(inv({ persoonsgegevens: true }))).includes('avg-28-1'));
  ok(!ids(wetRegels(inv({ persoonsgegevens: false }))).includes('avg-28-1'));
});

test('WET: module krijgt een eigen uitkomst bij de eis op verhouding tot de waarde', () => {
  match(wetRegels(inv({ onderdeel: 'module', waarde: 60000 })).find((w) => w.id === 'aw-2.75-2').uitkomst, /module/);
});

test('WET: elk citaat staat letterlijk in de opgeslagen bron', { skip: !corpus && 'data/corpus.json ontbreekt' }, () => {
  const alle = wetRegels(inv({ bestuurslaag: 'rijk' }), { corpus, bronnen });
  const gemeente = wetRegels(inv(), { corpus, bronnen });
  for (const w of [...alle, ...gemeente]) {
    const r = bronnen.vindCitaat(corpus, w.bron.citaat, { bronId: w.bron.bronId });
    equal(r.gevonden, true, `${w.id}: ${w.bron.citaat}`);
    equal(w.bron.letterlijkInBron, true);
    ok(w.bron.url && w.bron.titel && w.bron.gecontroleerdOp, w.id);
  }
  for (const [sleutel, c] of Object.entries(WET_CITATEN)) equal(bronnen.vindCitaat(corpus, c.citaat, { bronId: c.bronId }).gevonden, true, sleutel);
});

// ---------- controleer ----------

test('controle merk: noemt Microsoft of GovConext', () => {
  const c = controleer(sug({ tekst: 'Inloggen via MS Entra ID of GovConext.' }), inv());
  deepEqual(codes(c), ['merk']);
  match(c[0].tekst, /Entra, GovConext/);
  match(c[0].wet, /2\.76/);
  deepEqual(codes(controleer(sug({ tekst: 'Single sign-on via SAML of OAuth.' }), inv())), []);
  deepEqual(codes(controleer(sug({ tekst: 'Een passagier of SAPpige tekst.' }), inv())), [], 'alleen hele woorden');
});

test('controle of-gelijkwaardig: norm of certificaat zonder "of gelijkwaardig"', () => {
  deepEqual(codes(controleer(sug({ tekst: 'Leverancier heeft een ISO 27001-certificaat.' }), inv())), ['of-gelijkwaardig']);
  deepEqual(codes(controleer(sug({ tekst: 'Voldoet aan NEN 7510 en EN 301 549.' }), inv())), ['of-gelijkwaardig']);
  deepEqual(codes(controleer(sug({ tekst: 'Leverancier heeft een ISO 27001-certificaat of gelijkwaardig.' }), inv())), []);
  deepEqual(codes(controleer(sug({ tekst: 'Een ISO 27001-certificaat of vergelijkbaar bewijs.' }), inv())), []);
  deepEqual(codes(controleer(sug({ tekst: 'Leverancier meldt incidenten binnen 24 uur.' }), inv())), []);
  match(controleer(sug({ tekst: 'Een gecertificeerde dienst.' }), inv())[0].wet, /2\.78a/);
});

test('controle nationaliteit: sluit leveranciers uit op herkomst, eigendom of vestiging', () => {
  for (const t of [
    'Niet-EU leveranciers zijn niet toegestaan.',
    'Leverancier is een Nederlandse vennootschap.',
    'Het hoofdkantoor van de leverancier is gevestigd in Nederland.',
    'Alleen Europese leveranciers komen in aanmerking.',
    'De leverancier is statutair gevestigd in de EU.',
    'Leveranciers met zeggenschap buiten de EU worden uitgesloten.',
  ]) ok(codes(controleer(sug({ tekst: t }), inv())).includes('nationaliteit'), t);
  for (const t of [
    'Data en dienstverlening vallen onder Europese wetgeving of gelijkwaardige bescherming.',
    'Leverancier geeft aan welke partijen buiten de Europese Unie zeggenschap hebben en meldt wijzigingen.',
    'Gegevens worden opgeslagen in de EU.',
  ]) ok(!codes(controleer(sug({ tekst: t }), inv())).includes('nationaliteit'), t);
  match(controleer(sug({ tekst: 'Alleen Europese leveranciers.' }), inv())[0].wet, /Richtlijn 2014\/24\/EU art\. 18 en 25; GPA art\. IV/);
});

test('controle proportionaliteit: zwaar bewijs of soevereiniteits-knock-out bij kleine waarde of module', () => {
  const zwaar = sug({ tekst: 'Jaarlijkse audit.', soort: 'wens', bewijs: { wat: 'Auditrapport', sterkte: 5, moment: 'bij inschrijving' } });
  deepEqual(codes(controleer(zwaar, inv({ waarde: 60000 }))), ['proportionaliteit']);
  deepEqual(codes(controleer(zwaar, inv({ onderdeel: 'module', waarde: 5000000 }))), ['proportionaliteit']);
  deepEqual(codes(controleer(zwaar, inv({ waarde: 790000 }))), [], 'boven de drempel en geen module: geen waarschuwing');
  const so = sug({ tekst: 'Leverancier valt onder Europese jurisdictie en bewijst dit.', bewijs: { wat: 'Contract', sterkte: 2, moment: 'bij inschrijving' } });
  deepEqual(codes(controleer(so, inv({ waarde: 60000 }))), ['proportionaliteit']);
  deepEqual(codes(controleer({ ...so, soort: 'wens' }, inv({ waarde: 60000 }))), [], 'een wens is niet knock-out');
  const rijk = controleer(zwaar, inv({ bestuurslaag: 'rijk', waarde: 150000 }));
  deepEqual(codes(rijk), [], '€ 150.000 is boven de rijksdrempel van € 140.000');
  match(controleer(zwaar, inv({ waarde: 60000 }))[0].wet, /1\.10 lid 1/);
});

test('controle kennis-ipv-prestatie', () => {
  const c = controleer(sug({ tekst: 'Medewerkers hebben kennis van GEMMA en zijn bekend met Common Ground.' }), inv());
  ok(codes(c).includes('kennis-ipv-prestatie'));
  equal(c.find((x) => x.code === 'kennis-ipv-prestatie').ernst, 'let-op');
  deepEqual(codes(controleer(sug({ tekst: 'Leverancier levert binnen 5 werkdagen.' }), inv())), []);
});

test('controles zijn deterministisch en geven elk een wettelijke grondslag', () => {
  const s = sug({ titel: 'Microsoft Azure', tekst: 'ISO 27001 en alleen Nederlandse leveranciers; kennis van AVG.', soort: 'knock-out eis', bewijs: { wat: 'Certificaat', sterkte: 5, moment: 'bij inschrijving' } });
  const a = controleer(s, inv({ waarde: 1000 }));
  deepEqual(a, controleer(s, inv({ waarde: 1000 })));
  deepEqual(codes(a).sort(), ['kennis-ipv-prestatie', 'merk', 'nationaliteit', 'of-gelijkwaardig', 'proportionaliteit']);
  for (const x of a) ok(x.wet && x.tekst && x.ernst);
});

// ---------- eerlijkheid van de regeltekst ----------

test('controle proportionaliteit: ook een contractbepaling uit het sjabloon, bij kleine waarde of module', () => {
  const bep = (tekst) => ({ titel: 'Bepaling', tekst, soort: 'contractbepaling', bewijs: null });
  const audit = bep('De leverancier laat jaarlijks een onafhankelijke audit uitvoeren en overlegt het certificaat.');
  const so = bep('De leverancier valt uitsluitend onder Europese jurisdictie en geeft geen zeggenschap aan derde landen.');
  const gewoon = bep('De leverancier levert de dienst binnen vijf werkdagen na bestelling.');
  const klein = inv({ waarde: 60000 });
  const c = controleer(audit, klein).filter((x) => x.code === 'proportionaliteit');
  equal(c.length, 1);
  match(c[0].tekst, /contractbepaling noemt een audit of certificaat/);
  match(c[0].tekst, /staat niet in de opgeslagen bronnen/, 'drempelbedrag is niet uit de bronnen');
  match(controleer(so, klein).find((x) => x.code === 'proportionaliteit').tekst, /soevereiniteit, jurisdictie, zeggenschap of herkomst/);
  ok(codes(controleer(audit, inv({ onderdeel: 'module', waarde: 5000000 }))).includes('proportionaliteit'));
  ok(!codes(controleer(audit, inv({ waarde: 790000 }))).includes('proportionaliteit'), 'boven de drempel en geen module');
  deepEqual(codes(controleer(gewoon, klein)), [], 'zonder audit of soevereiniteit geen waarschuwing');
});

test('WET: de regeltekst belooft geen controles die niet bestaan', () => {
  const r = wetRegels(inv());
  const tekst = r.map((w) => w.uitkomst).join('\n');
  doesNotMatch(tekst, /Het systeem markeert zulke eisen/);
  doesNotMatch(tekst, /het systeem controleert elke eis hierop/);
  match(r.find((w) => w.id === 'aw-1.10-4').uitkomst, /toetst de eisen niet aan de Gids zelf/);
  match(r.find((w) => w.id === 'aw-2.90-8').uitkomst, /beoordeelt de inkoper/);
  match(r.find((w) => w.id === 'aw-2.76-3').uitkomst, /vaste lijst/);
});

test('WET: elke tekst met een drempelbedrag zegt dat het bedrag niet in de opgeslagen bronnen staat', () => {
  for (const waarde of [undefined, 60000, 790000]) {
    for (const laag of ['gemeente', 'rijk']) {
      for (const w of wetRegels(inv({ waarde, bestuurslaag: laag }))) {
        const noemtDrempel = /Europese drempel/.test(w.uitkomst) && /€ (216|140)\.000/.test(w.uitkomst);
        if (noemtDrempel) match(w.uitkomst, /staat niet in de opgeslagen bronnen/, `${w.id} waarde=${waarde} laag=${laag}`);
      }
    }
  }
  const s = sug({ tekst: 'Jaarlijkse audit.', soort: 'wens', bewijs: { wat: 'Auditrapport', sterkte: 5, moment: 'bij inschrijving' } });
  match(controleer(s, inv({ waarde: 60000 }))[0].tekst, /staat niet in de opgeslagen bronnen/);
});

test('controles: Richtlijn 2014/24/EU en GPA worden als niet-opgeslagen bron gelabeld', () => {
  const merk = controleer(sug({ tekst: 'Alleen via Microsoft Azure.' }), inv()).find((c) => c.code === 'merk');
  match(merk.wet, /Richtlijn 2014\/24\/EU: niet in de opgeslagen bronnen/);
  const nat = controleer(sug({ tekst: 'Alleen Europese leveranciers.' }), inv())[0];
  match(nat.wet, /Richtlijn 2014\/24\/EU en GPA: niet in de opgeslagen bronnen/);
  const kennis = controleer(sug({ tekst: 'Kennis van GEMMA.' }), inv())[0];
  doesNotMatch(kennis.wet, /niet in de opgeslagen bronnen/, 'alleen Aw-verwijzingen: geen label nodig');
});

test('WET: de ARBIT-regel zegt alleen dat het besluit is vastgesteld, niet wat de artikelen zeggen', () => {
  const a = wetRegels(inv({ bestuurslaag: 'rijk' })).find((w) => w.id === 'arbit');
  match(a.regel, /zijn bij besluit .* vastgesteld/);
  match(a.uitkomst, /Alleen dat besluit is opgeslagen/);
  doesNotMatch(`${a.regel} ${a.uitkomst}`, /geldt voor deze ICT-overeenkomst|GIBIT/);
  match(a.bron.plaats, /besluit/);
});
