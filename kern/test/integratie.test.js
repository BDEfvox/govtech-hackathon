// Wat bij de integratie in de kern is gekomen omdat elk scherm het miste: één telling met een zin, gewone
// woorden, de openbare bron, het ondertekenblok, "voorlopig", wie aan zet is, en geen velden van SVB of ATLAS.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Kern, BUNDEL, T, ambtenaar, gekozen, begin, gewoneEis, wijzig, stuur, besluit, zaak, keurEisenGoed, NIEUWE_EIS } from './hulp-dossier.js';

const deel = (doc, soort) => doc.delen.find((d) => d.soort === soort);
const tekstVan = (doc) => Kern.exporteer(doc, 'markdown').inhoud;

test('één telling in gewone woorden: de zin en de uitleg kloppen met de eisen in het dossier', () => {
  const kaal = Kern.maakDocument(begin());
  assert.equal(kaal.tellingen.zin, '72 eisen gelden, alle uit de bibliotheek.');
  let d = wijzig(begin(), 'weghalen', { eisId: gewoneEis(begin()).id });
  d = wijzig(d, 'toevoegen', { eis: NIEUWE_EIS });
  const t = Kern.maakDocument(d).tellingen;
  assert.equal(t.zin, '72 eisen gelden: 71 uit de bibliotheek en 1 die u toevoegde.');
  assert.deepEqual([t.gekozen, t.uitBibliotheek, t.toegevoegd, t.weggehaald, t.nietVanToepassing], [72, 71, 1, 1, 69]);
  assert.equal(t.uitBibliotheek + t.toegevoegd, t.gekozen);
  assert.equal(t.weggehaald + t.nietVanToepassing, t.afgevallen);
  assert.equal(t.gekozen + t.afgevallen, d.eisen.length);
  assert.ok(t.uitleg.includes('1 eis is weggehaald met een reden.'));
  assert.ok(t.uitleg.includes('69 eisen uit de bibliotheek zijn op deze tender niet van toepassing.'));
  assert.ok(t.uitleg.includes('72 van de 72 eisen zijn nog niet door het Kantoor beoordeeld.'));
  // Na het oordeel van het Kantoor zegt de telling dat ook.
  const klaar = keurEisenGoed(null, begin());
  assert.ok(Kern.maakDocument(klaar.dossier).tellingen.uitleg.includes('Het Kantoor heeft alle eisen beoordeeld en rechtmatig verklaard.'));
  assert.ok(tekstVan(Kern.maakDocument(d)).includes(t.zin), 'de zin staat in het document zelf');
});

test('woordkeus: nergens "niet rechtmatig verklaard"; het is "nog niet door het Kantoor beoordeeld"', () => {
  const d = stuur(null, wijzig(begin(), 'toevoegen', { eis: NIEUWE_EIS })).dossier;
  for (const dossier of [begin(), d]) {
    const alles = tekstVan(Kern.maakDocument(dossier)) + JSON.stringify(dossier.poort);
    assert.ok(!/niet rechtmatig verklaard|onrechtmatig/i.test(alles));
    assert.ok(alles.includes('nog niet door het Kantoor beoordeeld'));
  }
});

test('de poort: een zin in gewone taal, wie er iets aan moet doen, en de technische velden apart', () => {
  let d = wijzig(begin(), 'toevoegen', { eis: NIEUWE_EIS });
  const voor = d.poort.redenen.find((r) => r.code === 'wacht-op-kantoor');
  assert.equal(voor.tekst, 'De eis die u toevoegde ("' + NIEUWE_EIS.titel + '") moet nog naar het Kantoor worden gestuurd.');
  assert.deepEqual([voor.wie, voor.details], ['ambtenaar', { wijzigingId: 'w1', soort: 'toevoegen', zaakId: null }]);
  assert.ok(d.poort.redenen.every((r) => !/\bw\d+\b|\bz\d+\b/.test(r.tekst)), 'geen wijzigings- of zaaknummers in de zin');
  assert.equal(d.poort.aanZet, 'ambtenaar');
  // Ingestuurd: nu is het Kantoor aan zet.
  const v = stuur(null, d);
  assert.equal(v.dossier.poort.aanZet, 'kantoor');
  assert.ok(v.dossier.poort.redenen.filter((r) => r.blokkeert).every((r) => r.wie === 'kantoor'));
  assert.equal(v.dossier.poort.redenen.find((r) => r.code === 'wacht-op-kantoor').details.zaakId, 'z1');
  // Alles besloten: niemand hoeft nog iets te doen.
  let k = besluit(v.kantoor, 'z1', 'goedgekeurd');
  k = besluit(k, zaak(k, 'rechtmatigheid').id, 'goedgekeurd');
  const klaar = Kern.verwerkBesluiten(v.dossier, k, T(30));
  assert.deepEqual([klaar.poort.mag, klaar.poort.aanZet], [true, 'niemand']);
  assert.equal(Kern.maakDocument(klaar).aanZet, 'niemand');
  assert.deepEqual(Kern.laad(Kern.bewaar(v.dossier)), v.dossier, 'de nieuwe velden overleven opslaan en laden');
});

test('de openbare bron staat bij elke eis; een eis met alleen interne herkomst zegt dat eerlijk', () => {
  const d = begin(), doc = Kern.maakDocument(d);
  const eisen = deel(doc, 'eisen').blokken.filter((b) => b.soort === 'eis').map((b) => b.eis);
  assert.ok(eisen.every((e) => e.bron && !/redteam|contracten-[AB]|eisen\.md|loopholes/i.test(e.bron)));
  const zonder = eisen.filter((e) => !e.bronOpenbaar);
  assert.equal(zonder.length, doc.tellingen.zonderOpenbareBron);
  assert.ok(zonder.length > 0 && zonder.every((e) => e.bron === BUNDEL.teksten.bron.eigen_afleiding));
  assert.ok(doc.tellingen.uitleg.some((z) => z.includes('nog geen openbare bron')));
  assert.ok(!/redteam|contracten-A|contracten-B|loopholes/i.test(Kern.bewaar(d) + tekstVan(doc)), 'geen werknaam in het dossier of het document');
});

test('het document is een volledig contract: aanhef, overwegingen en een ondertekenblok, ook in een concept', () => {
  const concept = Kern.maakDocument(begin());
  assert.deepEqual(concept.delen.map((d) => d.soort), ['samenvatting', 'niveau', 'aanhef', 'eisen', 'ondertekening', 'afgevallen', 'wijzigingen', 'open-punten', 'verantwoording', 'logboek']);
  const md = tekstVan(concept);
  assert.ok(md.includes('ONDERGETEKENDEN:') && md.includes('Gemeente Voorbeeld, gevestigd te [INVULLEN: adres]'));
  assert.ok(md.includes('niveau 3 (Technological Sovereignty) van het EU Cloud Sovereignty Framework'));
  assert.ok(!/SEAL-\d \(SEAL-\d\)|\{\{/.test(md), 'geen dubbele niveaunaam en geen oningevulde plek van het sjabloon');
  const slot = deel(concept, 'ondertekening').blokken;
  assert.deepEqual(slot[0], { soort: 'melding', ernst: 'let-op', tekst: 'Concept, nog niet te ondertekenen. Tekenen kan pas als het document definitief is.' });
  assert.deepEqual(slot.at(-1).rijen.map((r) => r[0]), ['Naam', 'Functie', 'Datum', 'Handtekening']);
  // Definitief: wie het vaststelde, en geen conceptmelding meer.
  const klaar = Kern.maakDefinitief(keurEisenGoed(null, begin()).dossier, ambtenaar(40));
  const def = deel(Kern.maakDocument(klaar), 'ondertekening').blokken;
  assert.ok(def[0].soort === 'alinea' && def[0].tekst.startsWith('Definitief gemaakt door A. Ambtenaar'));
  assert.ok(Kern.exporteer(Kern.maakDocument(klaar), 'docx').inhoud.length > 1000);
});

test('"voorlopig" staat bij het niveau en bij het document zolang een antwoord dat de uitkomst draagt onbekend is', () => {
  const invoer = { ...Kern.naslag().voorbeelden.find((v) => v.id === 'bag').invoer };
  const zeker = Kern.beginDossier(invoer, ambtenaar(0), { id: 'zeker' });
  const twijfel = Kern.beginDossier({ ...invoer, gegevens: { ...invoer.gegevens, levensgevaar: 'weet-ik-niet' } }, ambtenaar(0), { id: 'twijfel' });
  assert.deepEqual([zeker.niveau.voorlopig, Kern.maakDocument(zeker).voorlopig], [false, false]);
  assert.deepEqual([twijfel.niveau.voorlopig, Kern.maakDocument(twijfel).voorlopig], [true, true]);
  assert.ok(tekstVan(Kern.maakDocument(twijfel)).includes('Dit niveau is voorlopig'));
  assert.ok(!tekstVan(Kern.maakDocument(zeker)).includes('Dit niveau is voorlopig'));
});

test('een ingevulde waarde herhaalt de eenheid niet die al achter de open plek staat', () => {
  let d = wijzig(begin(), 'toevoegen', { eis: NIEUWE_EIS });   // "... binnen [INVULLEN: aantal] maanden een koppeling."
  const lid = (dossier) => Kern.maakDocument(dossier).delen.find((x) => x.soort === 'eisen').blokken.find((b) => b.soort === 'eis' && b.eis.id === 'eigen-1').eis.leden[0];
  const vul = (waarde) => lid(Kern.beoordeelPlek(d, 'eigen-1#1', { oordeel: 'eigen-waarde', waarde, reden: 'Zo staat het in ons inkoopbeleid.', door: ambtenaar(3) }));
  assert.equal(vul('6 maanden'), 'Leverancier levert binnen 6 maanden een koppeling.');
  assert.equal(vul('6'), 'Leverancier levert binnen 6 maanden een koppeling.');
  assert.equal(vul('zes Maanden'), 'Leverancier levert binnen zes maanden een koppeling.');
  assert.equal(vul('12 weken'), 'Leverancier levert binnen 12 weken maanden een koppeling.', 'een andere eenheid blijft staan: dat ziet de ambtenaar zelf');
});

test('geen veld van SVB of ATLAS in de bundel, in een opgeslagen dossier, of in een export (INTERN.md regel 4)', async () => {
  const sleutels = (x) => { const s = new Set(); JSON.stringify(x, (k, v) => { s.add(k); return v; }); return [...s]; };
  const VERBODEN = /^svb|^atlas/i;
  assert.deepEqual(sleutels(BUNDEL).filter((k) => VERBODEN.test(k)), []);
  let d = wijzig(begin(), 'toevoegen', { eis: NIEUWE_EIS });
  d = await Kern.maakMeetbaar(d, { bronnen: [], wanneer: T(5) }).catch(() => d);
  const v = stuur(null, d), doc = Kern.maakDocument(v.dossier);
  assert.deepEqual(sleutels(JSON.parse(Kern.bewaar(v.dossier))).filter((k) => VERBODEN.test(k)), []);
  assert.deepEqual(sleutels(v.kantoor).filter((k) => VERBODEN.test(k)), []);
  for (const vorm of ['json', 'markdown', 'csv', 'html']) {
    const inhoud = Kern.exporteer(doc, vorm).inhoud;
    assert.ok(!/"svb\w*"|"atlas\w*"|svbMaatregelen|atlas_vloer|atlas_profiel/i.test(inhoud), vorm);
  }
  assert.ok(gekozen(v.dossier).length > 0);
});
