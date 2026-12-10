// Het oppervlak van de kern (index.js): de lijst functies, en voor twee casussen het hele pad van lege invoer
// tot definitief document.
// Draaien: node --test kern/test/
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as Kern from '../index.js';

const HIER = path.dirname(fileURLToPath(import.meta.url));
const T = (min) => '2026-12-10T09:' + String(min).padStart(2, '0') + ':00.000Z';
const ambtenaar = (min) => ({ wie: 'A. Ambtenaar', rol: 'ambtenaar', wanneer: T(min), functie: 'inkoopadviseur' });
const jurist = (min) => ({ wie: 'J. Jurist', rol: 'kantoor', wanneer: T(min) });
const gekozen = (d) => d.eisen.filter((e) => e.status === 'gekozen');
const NEE = Object.fromEntries(Kern.naslag().gegevenssoorten.map((g) => [g.id, 'nee']));

// Een kleine bron met één zin die bij een open plek past; het citaat moet letterlijk terugkomen.
const BRONNEN = [{ id: 'proefbron', titel: 'Proefbron voor de test', soort: 'norm', passages: [
  { plaats: 'par. 1', tekst: 'Dit is een inleiding zonder getallen die nergens bij hoort en alleen de passage vult.' },
] }];

// Wat niet in deze lijst staat, bestaat niet (ONTWERP §4, S-C). Een functie erbij of eraf is een bewuste wijziging.
const OPPERVLAK = ['KernFout', 'beginDossier', 'beoordeelPlek', 'bepaalNiveau', 'besluitKantoor', 'bewaar', 'bronnenUitCorpus', 'exporteer',
  'kiesEisen', 'laad', 'maakDefinitief', 'maakDocument', 'maakMeetbaar', 'magDefinitief', 'naslag', 'pasWijzigingToe', 'stelVoor',
  'stuurNaarKantoor', 'verschil', 'verwerkBesluiten', 'voorbeeldKantoor', 'wijzigInvoer'];

test('het oppervlak is precies de afgesproken lijst en alles is gebouwd', () => {
  assert.deepEqual(Object.keys(Kern).sort(), OPPERVLAK);
  assert.equal(Kern.naslag().tendersoorten.length, 107);
});

test('de kern leest geen klok, schijf, netwerk of node:-module (ONTWERP §8)', () => {
  const map = path.join(HIER, '..');
  const bestanden = [...fs.readdirSync(map), ...fs.readdirSync(path.join(map, 'export')).map((n) => 'export/' + n)]
    .filter((n) => n.endsWith('.js') && n !== 'typen.js');
  for (const naam of bestanden) {
    const code = fs.readFileSync(path.join(map, naam), 'utf8').replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
    assert.doesNotMatch(code, /\bnew Date\b|\bDate\.now\b|Math\.random|\bfetch\(|localStorage|\bprocess\.|from 'node:|require\(/, naam);
  }
});

test('de bundel voor de browser is bij', () => {
  execFileSync(process.execPath, [path.join(HIER, '..', 'bundel.mjs'), '--controleer']);
});

test('lege invoer: weet-ik-niet rekent met de hoogste waarde, geeft meldingen en houdt de poort dicht', () => {
  const d = Kern.beginDossier({}, ambtenaar(0));
  assert.equal(d.niveau.K, 4);
  assert.equal(d.niveau.D, 4);
  assert.equal(d.niveau.eis, 4);
  assert.equal(d.niveau.bepalend, 'onbekend');
  assert.ok(d.niveau.meldingen.some((m) => m.code === 'tendersoort-onbekend' && m.ernst === 'blokkeert'));
  assert.equal(d.niveau.meldingen.filter((m) => m.code === 'gegevens-onbekend').length, Kern.naslag().gegevenssoorten.length);
  assert.equal(d.poort.mag, false);
  assert.ok(d.poort.redenen.some((r) => r.code === 'weet-ik-niet' && r.blokkeert));
});

test('casus zaaksysteem: het hele pad van invoer tot definitief', async () => {
  const voorbeeld = Kern.naslag().voorbeelden.find((v) => v.id === 'zaaksysteem');
  let d = Kern.beginDossier({ naam: 'Zaaksysteem', organisatie: 'Gemeente Voorbeeld', organisatieSoort: 'gemeente' }, ambtenaar(1), { id: 'zaak-1' });

  // De ambtenaar neemt het voorstel uit de omschrijving over en beantwoordt de gegevens.
  const voorstel = Kern.stelVoor(voorbeeld.invoer.omschrijving);
  assert.equal(voorstel.tendersoorten[0].id, 'ict-zaak');
  assert.ok(voorstel.gegevens.identificatienummer);
  d = Kern.wijzigInvoer(d, { tendersoort: 'ict-zaak', omschrijving: voorbeeld.invoer.omschrijving, gegevens: voorbeeld.invoer.gegevens, scope: voorbeeld.invoer.scope }, ambtenaar(2));
  assert.equal(d.niveau.K, 2);
  assert.equal(d.niveau.D, 3);
  assert.equal(d.niveau.eis, 3);
  assert.equal(d.niveau.streef, 4);
  assert.equal(d.niveau.meldingen.filter((m) => m.ernst === 'blokkeert').length, 0);
  assert.ok(d.niveau.stappen.every((s) => s.reden && s.bron), 'elke stap heeft een reden en een bron');
  assert.equal(d.eisen.length, 147);
  assert.ok(d.eisen.every((e) => e.reden && e.regel), 'elke eis heeft een regel en een reden');
  assert.ok(gekozen(d).every((e) => e.bron), 'elke gekozen eis heeft een bron');
  assert.deepEqual(d.niveau, { ...Kern.bepaalNiveau(d.invoer) }, 'het niveau in het dossier is gelijk aan bepaalNiveau');
  assert.equal(Kern.kiesEisen(d.invoer, 3).filter((e) => e.status === 'gekozen').length, gekozen(d).length);
  const aantal = gekozen(d).length;

  // Een verlaging vraagt een reden. (BSN op 'nee' zetten verlaagt hier niets: een zaaksysteem is in de tabel zelf al D3.)
  assert.equal(Kern.wijzigInvoer(d, { gegevens: { identificatienummer: 'nee' } }, ambtenaar(3)).niveau.eis, 3);
  const zwaarder = Kern.wijzigInvoer(d, { gegevens: { levensgevaar: 'ja' } }, ambtenaar(3));
  assert.equal(zwaarder.niveau.eis, 4);
  assert.throws(() => Kern.wijzigInvoer(zwaarder, { gegevens: { levensgevaar: 'nee' } }, ambtenaar(3)), (e) => e.code === 'reden-verplicht');
  const lager = Kern.wijzigInvoer(zwaarder, { gegevens: { levensgevaar: 'nee' } }, ambtenaar(3), 'Afgeschermde adressen staan niet in deze applicatie.');
  assert.equal(lager.niveau.eis, 3);
  assert.ok(lager.logboek.some((r) => r.actie === 'invoer-gewijzigd' && r.reden === 'Afgeschermde adressen staan niet in deze applicatie.'));

  // Wijzigingen met reden: een eis erbij, een eis eraf, een lager niveau.
  assert.throws(() => Kern.pasWijzigingToe(d, { soort: 'weghalen', eisId: gekozen(d)[0].id, redenSoort: 'tenderspecifiek', reden: 'kort', door: ambtenaar(4) }), (e) => e.code === 'reden-verplicht');
  const wettelijk = gekozen(d).find((e) => e.wettelijk);
  assert.throws(() => Kern.pasWijzigingToe(d, { soort: 'weghalen', eisId: wettelijk.id, redenSoort: 'tenderspecifiek', reden: 'Deze eis past niet bij onze tender.', door: ambtenaar(4) }), (e) => e.code === 'eis-wettelijk');
  const gewoon = gekozen(d).find((e) => !e.wettelijk && e.regel !== 'R-KERN');
  d = Kern.pasWijzigingToe(d, { soort: 'weghalen', eisId: gewoon.id, redenSoort: 'tenderspecifiek', reden: 'Deze dienst wordt in onze opdracht niet afgenomen.', door: ambtenaar(4) });
  assert.equal(gekozen(d).length, aantal - 1);
  assert.equal(d.eisen.find((e) => e.id === gewoon.id).regel, 'wijziging');
  d = Kern.pasWijzigingToe(d, { soort: 'toevoegen', redenSoort: 'fout-in-systeem', reden: 'Deze eis ontbreekt voor elk zaaksysteem.', door: ambtenaar(5),
    eis: { titel: 'Hersteltijd van de koppeling met het archief', tekst: ['Na een verstoring van de koppeling met het e-depot geldt een hersteltijd van [INVULLEN: aantal uren].'], hoofdstuk: 'Dienstverlening', bron: '' } });
  assert.equal(gekozen(d).length, aantal);
  assert.ok(gekozen(d).some((e) => e.id === 'eigen-2' && e.herkomst === 'toegevoegd'));
  d = Kern.pasWijzigingToe(d, { soort: 'niveau', naar: 2, redenSoort: 'tenderspecifiek', reden: 'De applicatie bevat alleen een proefomgeving.', door: ambtenaar(6) });
  assert.equal(d.niveau.geldend, 3, 'een lager niveau geldt pas na akkoord van het Kantoor');
  assert.equal(d.wijzigingen.at(-1).status, 'wacht-op-kantoor');

  // Open plekken vullen uit bronnen; de signaalgever beslist niets.
  // Een bron-id en een zin die de meetregel 'hersteltijd' kent (meetregels.js); het citaat is de hele zin.
  const bronnen = [{ id: 'gibit-2025', titel: 'GIBIT 2025 (proeftekst voor de test)', soort: 'voorwaarden', passages: [
    { plaats: 'art. 9.1', tekst: 'Algemene bepaling over de dienst. De hersteltijd na een verstoring bedraagt ten hoogste 8 uur, gerekend vanaf de melding.' }] }];
  const voor = Kern.bewaar(d);
  d = await Kern.maakMeetbaar(d, { bronnen, wanneer: T(7), signalen: async () => [{ van: 'taalmodel', soort: 'past-niet-bij-eis', tekst: 'De termijn gaat over oplevering, niet over onderhoud.', sterkte: 0.4 }] });
  assert.equal(voor, Kern.bewaar(Kern.laad(voor)), 'het dossier van vóór de stap is niet gewijzigd');
  const plek = d.eisen.find((e) => e.id === 'eigen-2').plekken[0];
  assert.equal(plek.status, 'voorgesteld');
  assert.equal(plek.grootheid, 'hersteltijd');
  assert.equal(plek.waarde, '8 uur');
  assert.ok(bronnen[0].passages[0].tekst.includes(plek.citaat), 'het citaat staat letterlijk in de bron');
  assert.equal(plek.zekerheid.procent, 85);
  assert.equal(d.eisen.find((e) => e.id === 'eigen-2').signalen.length, 1);
  assert.throws(() => Kern.beoordeelPlek(d, plek.id, { oordeel: 'eigen-waarde', waarde: '3 maanden', reden: '', door: ambtenaar(8) }), (e) => e.code === 'reden-verplicht');
  d = Kern.beoordeelPlek(d, plek.id, { oordeel: 'akkoord', reden: '', door: ambtenaar(8) });

  // Het document: scherm en export tellen per constructie hetzelfde.
  let doc = Kern.maakDocument(d);
  assert.equal(doc.stempel, 'CONCEPT');
  assert.equal(doc.tellingen.gekozen, gekozen(d).length);
  assert.equal(doc.tellingen.gekozen + doc.tellingen.afgevallen, d.eisen.length);
  const eisBlokken = doc.delen.find((x) => x.soort === 'eisen').blokken.filter((b) => b.soort === 'eis');
  assert.equal(eisBlokken.length, doc.tellingen.gekozen);
  assert.ok(eisBlokken.find((b) => b.eis.id === 'eigen-2').eis.leden[0].includes('hersteltijd van 8 uur'));
  const csv = Kern.exporteer(doc, 'csv').inhoud.trim().split('\r\n');
  assert.equal(csv.filter((r) => /,gekozen,/.test(r)).length, doc.tellingen.gekozen);
  assert.equal(csv.length - 1, d.eisen.length);
  assert.equal((Kern.exporteer(doc, 'markdown').inhoud.match(/^#### /gm) || []).length, doc.tellingen.gekozen);
  assert.equal((Kern.exporteer(doc, 'html').inhoud.match(/<article data-eis=/g) || []).length, doc.tellingen.gekozen);
  const word = Kern.exporteer(doc, 'docx');
  assert.ok(word.inhoud instanceof Uint8Array && word.inhoud[0] === 0x50 && word.inhoud[1] === 0x4b, 'Word is een zip-bestand');
  assert.throws(() => Kern.exporteer(doc, 'pdf'), (e) => e.code === 'vorm-onbekend');

  // Definitief kan niet zolang niet elke eis rechtmatig is.
  assert.equal(d.poort.mag, false);
  assert.throws(() => Kern.maakDefinitief(d, ambtenaar(9)), (e) => e.code === 'poort-dicht' && e.details.length > 0);

  // Naar het Kantoor: een echte wachtrij; het besluit komt terug in de eisenset.
  let kantoor = null;
  ({ kantoor, dossier: d } = Kern.stuurNaarKantoor(kantoor, { dossier: d, door: ambtenaar(10) }));
  // De eis die alleen voor deze tender is weggehaald, gaat ter kennisname mee en houdt de poort niet dicht.
  assert.deepEqual(kantoor.zaken.map((z) => z.soort), ['ter-kennisname', 'eis-toevoegen', 'niveau-verlagen', 'rechtmatigheid']);
  assert.ok(kantoor.zaken.every((z) => z.status === 'open'));
  assert.equal(Kern.stuurNaarKantoor(kantoor, { dossier: d, door: ambtenaar(11) }).kantoor.zaken.length, 4, 'niets wordt dubbel ingestuurd');
  assert.throws(() => Kern.besluitKantoor(kantoor, 'z2', { uitkomst: 'goedgekeurd', reden: 'Akkoord met deze toevoeging.', door: ambtenaar(12), bereik: 'bibliotheek' }), (e) => e.code === 'rol-ongeldig');
  kantoor = Kern.besluitKantoor(kantoor, 'z2', { uitkomst: 'goedgekeurd', reden: 'Rechtmatig en nuttig voor elk zaaksysteem.', door: jurist(12), bereik: 'bibliotheek' });
  kantoor = Kern.besluitKantoor(kantoor, 'z3', { uitkomst: 'afgewezen', reden: 'Een proefomgeving bevat dezelfde gegevens.', door: jurist(13) });
  const halverwege = Kern.verwerkBesluiten(d, kantoor, T(14));
  assert.equal(halverwege.poort.mag, false, 'de eisen uit de bibliotheek zijn nog niet beoordeeld');
  assert.ok(gekozen(halverwege).some((e) => e.id === 'kantoor-z2'), 'de goedgekeurde eis komt terug uit de bibliotheek');
  assert.ok(!halverwege.eisen.some((e) => e.id === 'eigen-2'));
  assert.equal(halverwege.eisen.find((e) => e.id === 'kantoor-z2').plekken[0].status, 'open', 'een nieuwe tekst uit de bibliotheek begint met een open plek');
  assert.equal(halverwege.wijzigingen.find((w) => w.soort === 'niveau').status, 'afgewezen');
  assert.equal(halverwege.niveau.geldend, 3);
  kantoor = Kern.besluitKantoor(kantoor, 'z4', { uitkomst: 'goedgekeurd', reden: 'De eisen zijn getoetst en rechtmatig.', door: jurist(15) });
  d = Kern.verwerkBesluiten(d, kantoor, T(16));
  assert.equal(Kern.verwerkBesluiten(d, kantoor, T(17)), d, 'zonder nieuwe besluiten verandert er niets');
  assert.deepEqual(d.poort.redenen.filter((r) => r.blokkeert), []);
  assert.equal(d.poort.mag, true);
  assert.equal(kantoor.zaken[0].status, 'open', 'de zaak ter kennisname is nog niet gezien en houdt definitief niet tegen');

  // Een tweede dossier begint met de stand van het Kantoor: de nieuwe eis en de oordelen gelden voor iedereen.
  const tweede = Kern.beginDossier(voorbeeld.invoer, ambtenaar(18), { id: 'zaak-2', bibliotheekstand: kantoor.bibliotheek });
  assert.ok(gekozen(tweede).some((e) => e.id === 'kantoor-z2'));
  assert.deepEqual(gekozen(tweede).filter((e) => e.rechtmatigheid.status !== 'rechtmatig').map((e) => e.id), [gewoon.id],
    'alleen de eis die in het eerste dossier was weggehaald, is nog niet beoordeeld');

  d = Kern.maakDefinitief(d, ambtenaar(19));
  assert.equal(d.status, 'definitief');
  assert.throws(() => Kern.wijzigInvoer(d, { naam: 'Anders' }, ambtenaar(20)), (e) => e.code === 'dossier-definitief');
  doc = Kern.maakDocument(d);
  assert.equal(doc.stempel, 'DEFINITIEF');
  assert.ok(!/concept/i.test(doc.voetnoot) && /met hulp van AI; geen juridisch advies/.test(doc.voetnoot), 'een definitief document noemt zich onderaan geen concept');
  assert.equal(doc.tellingen.nietRechtmatig, 0);
  assert.ok(d.logboek.some((r) => r.wie === 'taalmodel') === false || d.logboek.every((r) => r.wie !== 'taalmodel' || r.actie === 'niet-gedraaid'), 'het taalmodel besliste niets');
  assert.deepEqual(Kern.laad(Kern.bewaar(d)), d);
});

test('casus BAG: openbare gegevens, weet-ik-niet halverwege, Wetwacht voedt het Kantoor', async () => {
  const voorbeeld = Kern.naslag().voorbeelden.find((v) => v.id === 'bag');
  let d = Kern.beginDossier({ ...voorbeeld.invoer, gegevens: { ...NEE, openbaar: 'ja', persoonsgegevens: 'ja', levensgevaar: 'weet-ik-niet' } }, ambtenaar(1), { id: 'bag-1' });
  assert.equal(d.niveau.eis, 4, 'weet-ik-niet bij levensgevaar rekent met D4');
  assert.equal(d.niveau.bepalend, 'onbekend');
  assert.equal(d.poort.redenen.filter((r) => r.code === 'weet-ik-niet').length, 1);

  // Het antwoord uitzoeken is geen verlaging: geen reden nodig.
  d = Kern.wijzigInvoer(d, { gegevens: { levensgevaar: 'nee' } }, ambtenaar(2));
  assert.equal(d.niveau.K, 2);
  assert.equal(d.niveau.D, 2);
  assert.equal(d.niveau.eis, 2);
  assert.equal(d.niveau.bepalend, 'vloer');
  const aantal2 = gekozen(d).length;
  assert.ok(aantal2 > 50 && aantal2 < 147);

  // Hoger kiezen mag direct, met reden; de eisenset volgt.
  d = Kern.pasWijzigingToe(d, { soort: 'niveau', naar: 3, redenSoort: 'tenderspecifiek', reden: 'De raad vroeg om een hoger niveau voor basisregistraties.', door: ambtenaar(3) });
  assert.equal(d.niveau.eis, 2);
  assert.equal(d.niveau.geldend, 3);
  assert.notEqual(gekozen(d).length, aantal2);
  d = Kern.pasWijzigingToe(d, { soort: 'intrekken', wijzigingId: 'w1', reden: 'Na overleg blijft het niveau volgens de regels.', door: ambtenaar(4) });
  assert.equal(d.niveau.geldend, 2);
  assert.equal(gekozen(d).length, aantal2);

  // Een kern-eis weghalen: blijft staan tot het Kantoor akkoord geeft.
  const kernEis = gekozen(d).find((e) => e.regel === 'R-KERN' && !e.wettelijk);
  d = Kern.pasWijzigingToe(d, { soort: 'weghalen', eisId: kernEis.id, redenSoort: 'tenderspecifiek', reden: 'Deze eis is voor deze kleine module te zwaar.', door: ambtenaar(5) });
  assert.equal(d.eisen.find((e) => e.id === kernEis.id).status, 'gekozen');
  assert.ok(d.poort.redenen.some((r) => r.code === 'wacht-op-kantoor' && r.blokkeert));

  // Zonder bronnen blijven alle plekken open en staat in het logboek dat signalen niet draaiden.
  d = await Kern.maakMeetbaar(d, { bronnen: BRONNEN, wanneer: T(6) });
  assert.ok(gekozen(d).every((e) => e.plekken.every((p) => p.status === 'open')));
  assert.equal(d.logboek.at(-1).actie, 'niet-gedraaid');

  // Wetwacht zet een signaal in de wachtrij; een jurist stelt een nieuwe tekst vast; die komt in het dossier.
  let kantoor;
  ({ kantoor, dossier: d } = Kern.stuurNaarKantoor(null, { dossier: d, door: ambtenaar(7) }));
  const doel = gekozen(d).find((e) => e.regel !== 'R-KERN' && !e.wettelijk);
  ({ kantoor } = Kern.stuurNaarKantoor(kantoor, { wanneer: T(8), signalen: [{ id: 'ww-1', titel: 'Wijziging van een wet', vindplaats: 'Stb. 2026, 999', datum: '2026-12-09', eisIds: [doel.id], samenvatting: 'De termijn in deze eis is gewijzigd.' }] }));
  ({ kantoor } = Kern.stuurNaarKantoor(kantoor, { wanneer: T(8), signalen: [{ id: 'ww-1', titel: 'Wijziging van een wet', vindplaats: 'Stb. 2026, 999', datum: '2026-12-09', eisIds: [doel.id], samenvatting: 'Dubbel.' }] }));
  assert.deepEqual(kantoor.zaken.map((z) => z.soort + '/' + z.herkomst.van), ['eis-weghalen/dossier', 'rechtmatigheid/dossier', 'eis-wijzigen/wetwacht']);
  kantoor = Kern.besluitKantoor(kantoor, 'z1', { uitkomst: 'goedgekeurd', reden: 'Voor deze module is de eis niet proportioneel.', door: jurist(9), bereik: 'alleen-deze-tender' });
  kantoor = Kern.besluitKantoor(kantoor, 'z2', { uitkomst: 'goedgekeurd', reden: 'De eisen zijn getoetst en rechtmatig.', door: jurist(10) });
  kantoor = Kern.besluitKantoor(kantoor, 'z3', { uitkomst: 'aangepast', reden: 'De wet noemt nu een andere termijn.', door: jurist(11),
    eis: { titel: doel.titel, tekst: ['Nieuwe tekst van het Kantoor na de wetswijziging.'], hoofdstuk: doel.hoofdstuk, bron: 'Stb. 2026, 999' } });
  assert.throws(() => Kern.besluitKantoor(kantoor, 'z3', { uitkomst: 'afgewezen', reden: 'Nog een keer besluiten.', door: jurist(12) }), (e) => e.code === 'al-besloten');
  d = Kern.verwerkBesluiten(d, kantoor, T(13));
  assert.equal(d.eisen.find((e) => e.id === kernEis.id).status, 'afgevallen');
  assert.deepEqual(d.eisen.find((e) => e.id === doel.id).tekst, ['Nieuwe tekst van het Kantoor na de wetswijziging.']);
  assert.equal(d.eisen.find((e) => e.id === doel.id).bron, 'Stb. 2026, 999');
  assert.equal(d.poort.mag, true);
  assert.equal(gekozen(d).length, aantal2 - 1);

  d = Kern.maakDefinitief(d, ambtenaar(14));
  const doc = Kern.maakDocument(d);
  assert.equal(doc.tellingen.gekozen, aantal2 - 1);
  assert.equal(doc.tellingen.weggehaald, 1);
  assert.equal(doc.delen.find((x) => x.soort === 'eisen').blokken.filter((b) => b.soort === 'eis').length, aantal2 - 1);
  assert.equal(doc.status, 'definitief');
});
