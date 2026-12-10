// De tweede ronde van de integratie: uitleg van vaktermen, korte namen, echte vragen, uitsluitingen in een
// omschrijving, het verschil tussen twee standen, wat een vraag nog kan veranderen, eerlijk zonder bronnen,
// context bij een zaak, de afbakening van een eis van het Kantoor en twee valkuilen in de meetregels.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Kern, T, ambtenaar, gekozen, begin, gewoneEis, kernEis, wijzig, stuur, besluit, zaak, code, eisVan } from './hulp-dossier.js';

const N = Kern.naslag();
const signaal = (eisIds) => ({ id: 'ww-1', titel: 'Wijziging van een wet', vindplaats: 'Stb. 2026, 999', datum: '2026-12-09', eisIds, samenvatting: 'De termijn is gewijzigd.' });
const corpus = () => JSON.parse(fs.readFileSync(new URL('../../systeem/data/corpus.json', import.meta.url), 'utf8'));
const plek = (d, id) => d.eisen.flatMap((e) => e.plekken).find((p) => p.id === id);

test('naslag legt de vaktermen uit: SEAL, K en D in twee zinnen, de rest in één, elk met een vindplaats', () => {
  const zinnen = (s) => s.split(/(?<=[.!?])\s+(?=[A-Z])/).length;
  const per = Object.fromEntries(N.begrippen.map((b) => [b.id, b]));
  for (const id of ['seal', 'k', 'd']) assert.equal(zinnen(per[id].uitleg), 2, id);
  for (const id of ['gunning', 'streefniveau', 'eisenset', 'bibliotheek', 'open-plek', 'bsn', 'brp', 'digid', 'nis2', 'saas']) assert.equal(zinnen(per[id].uitleg), 1, id);
  assert.ok(N.begrippen.every((b) => b.naam && b.uitleg && b.bron));
  assert.ok(!JSON.stringify(N.begrippen).toLowerCase().includes('alkemio'));
});

test('naslag geeft korte namen en echte vragen', () => {
  assert.equal(N.tendersoorten.find((t) => t.id === 'ict-saas').kort, 'Software als dienst');
  assert.ok(N.tendersoorten.every((t) => t.kort && !/\)$/.test(t.kort)));
  assert.deepEqual(N.scopes.map((s) => s.kort), ['Applicatie als dienst', 'Hosting en opslag', 'Technisch beheer', 'Advies', 'Eigen software']);
  for (const v of N.voorwaarden) {
    assert.ok(v.vraag.endsWith('?'), v.id + ': ' + v.vraag);
    assert.ok(!v.toelichting.includes('?'), v.id);
    assert.ok(v.eisen.length > 0);
  }
  // De ruwe tekst van de bibliotheek: variabelen en open plekken zijn nog niet ingevuld.
  const e = N.eisen.find((x) => x.id === 'beschikbaarheid');
  assert.ok(e.tekst.join(' ').includes('{{opdrachtgever}}') && e.tekst.join(' ').includes('[INVULLEN:'));
  assert.deepEqual(e.niveaus, [0, 1, 2, 3, 4]);
});

test('stelVoor geeft de woorden en zegt nee als de tekst iets uitsluit', () => {
  const v = Kern.stelVoor('Zaaksysteem met BSN, zonder medische gegevens en geen strafrechtelijke gegevens.');
  assert.deepEqual(v.gegevens.identificatienummer, ['bsn']);
  assert.equal(v.antwoorden.identificatienummer, 'ja');
  assert.equal(v.antwoorden.bijzonder, 'nee');
  assert.deepEqual(v.uitgesloten.bijzonder.sort(), ['geen strafrechtelijke', 'zonder medische']);
  assert.ok(!('bijzonder' in v.gegevens));
  assert.deepEqual(v.tendersoorten[0].woorden, ['zaaksysteem']);
  // Eén keer genoemd en één keer uitgesloten: genoemd wint.
  assert.equal(Kern.stelVoor('Geen BSN in de test, wel BSN in productie.').antwoorden.identificatienummer, 'ja');
});

test('verschil: niveau van en naar, eisen erbij en eraf, redenen van de poort, één zin', () => {
  const voor = begin('bag'), id = N.gegevenssoorten.find((g) => g.D === 4).id;
  const na = Kern.wijzigInvoer(voor, { gegevens: { [id]: 'ja' } }, ambtenaar(1));
  const v = Kern.verschil(voor, na);
  assert.equal(v.gewijzigd, true);
  assert.deepEqual([v.niveau.van.geldend, v.niveau.naar.geldend], [voor.niveau.geldend, na.niveau.geldend]);
  assert.equal(v.niveau.gewijzigd, voor.niveau.geldend !== na.niveau.geldend);
  const ids = (d) => new Set(gekozen(d).map((e) => e.id));
  assert.deepEqual(v.eisen.erbij.map((e) => e.id), [...ids(na)].filter((x) => !ids(voor).has(x)));
  assert.deepEqual(v.eisen.eraf.map((e) => e.id), [...ids(voor)].filter((x) => !ids(na).has(x)));
  assert.ok(v.eisen.erbij.every((e) => e.titel));
  assert.match(v.zin, /^Het niveau ging van \d naar \d/);
  const gelijk = Kern.verschil(voor, voor);
  assert.deepEqual([gelijk.gewijzigd, gelijk.zin, gelijk.eisen.erbij, gelijk.poort.erbij], [false, 'Niveau en eisen bleven gelijk.', [], []]);
  // Een eis weghalen: één eraf.
  const e = gewoneEis(voor), weg = Kern.verschil(voor, wijzig(voor, 'weghalen', { eisId: e.id }));
  assert.deepEqual(weg.eisen.eraf, [{ id: e.id, titel: e.titel }]);
  assert.equal(weg.zin, '1 eis eraf.');
});

test('een onbeantwoorde vraag zegt of zij het niveau of de eisen nog kan veranderen', () => {
  const invoer = { ...N.voorbeelden.find((v) => v.id === 'zaaksysteem').invoer };
  invoer.gegevens = Object.fromEntries(N.gegevenssoorten.map((g) => [g.id, 'weet-ik-niet']));
  const d = Kern.beginDossier(invoer, ambtenaar(0));
  const open = d.niveau.meldingen.filter((m) => m.code === 'gegevens-onbekend');
  assert.equal(open.length, N.gegevenssoorten.length);
  assert.ok(open.every((m) => typeof m.kanVeranderen.eisen === 'boolean'), 'eisen is ingevuld, niet null');
  for (const m of open) {
    const id = m.veld.slice('gegevens.'.length), lijst = (x) => gekozen(x).map((e) => e.id).join(' ');
    const anders = ['ja', 'nee'].some((a) => lijst(Kern.wijzigInvoer(d, { gegevens: { [id]: a } }, ambtenaar(1))) !== lijst(d));
    assert.equal(m.kanVeranderen.eisen, anders, id);
    if (!m.kanVeranderen.niveau && !m.kanVeranderen.eisen) assert.match(m.tekst, /verandert het niveau en de eisen niet/);
  }
  assert.deepEqual(Kern.laad(Kern.bewaar(d)), d);
});

test('maakMeetbaar zegt eerlijk dat er geen bronnen zijn, en haalt ze op als dat kan', async () => {
  const d = begin();
  await assert.rejects(() => Kern.maakMeetbaar(d, { wanneer: T(5) }), code('geen-bronnen'));
  await assert.rejects(() => Kern.maakMeetbaar(d, { wanneer: T(5), haalBronnen: async () => { throw new Error('geen verbinding'); } }),
    (e) => e.code === 'geen-bronnen' && /geen verbinding/.test(e.message));
  await assert.rejects(() => Kern.maakMeetbaar(d, { wanneer: T(5), haalBronnen: async () => [] }), code('geen-bronnen'));
  // De aanroeper haalt het corpus op (bestand of API-adres); de kern zet het zelf om.
  const met = await Kern.maakMeetbaar(d, { wanneer: T(5), haalBronnen: async () => corpus() });
  assert.ok(met.eisen.flatMap((e) => e.plekken).some((p) => p.status === 'voorgesteld'));
  assert.deepEqual(met, await Kern.maakMeetbaar(d, { wanneer: T(5), bronnen: Kern.bronnenUitCorpus(corpus()) }));
});

test('valkuilen in de meetregels: geen duur uit "ook na twee jaar", en dagen en tijden is half zonder dagen', async () => {
  const d = await Kern.maakMeetbaar(begin(), { wanneer: T(5), bronnen: Kern.bronnenUitCorpus(corpus()) });
  const geheim = plek(d, 'geheimhouding#1');
  assert.ok(!/ook na/.test(geheim.citaat || ''), 'de GIBIT-zin over "ook na twee jaar" is geen voorstel');
  const half = d.eisen.flatMap((e) => e.plekken).find((p) => p.label === 'dagen en tijden');
  assert.equal(half.status, 'voorgesteld');
  assert.match(half.onvolledig, /Vul zelf de dagen aan/);
  assert.equal(plek(d, 'helpdesk#1').onvolledig, undefined);
  assert.deepEqual(Kern.laad(Kern.bewaar(d)), d);
});

test('een zaak draagt de tender, het niveau en de tekst waar het over gaat; een signaal zijn losse velden', () => {
  const d = begin(), e = kernEis(d);
  const v = stuur(null, wijzig(d, 'weghalen', { eisId: e.id, redenSoort: 'fout-in-systeem' }));
  const z = zaak(v.kantoor, 'eis-weghalen');
  assert.deepEqual([z.context.tendersoort, z.context.organisatie, z.context.niveau, z.context.tekstversie],
    [d.invoer.tendersoort, d.invoer.organisatie, d.niveau.geldend, d.bundel]);
  assert.ok(z.context.tendersoortNaam);
  assert.deepEqual(z.context.eisen, [{ id: e.id, titel: e.titel, tekst: e.tekst }]);
  assert.equal(z.voorstel.reden, 'Een reden die lang genoeg is.');
  assert.deepEqual(zaak(v.kantoor, 'rechtmatigheid').context.eisen, []);
  const w = Kern.stuurNaarKantoor(null, { signalen: [signaal([e.id])], wanneer: T(1) }).kantoor.zaken[0];
  assert.deepEqual(w.herkomst.signaal, { id: 'ww-1', titel: 'Wijziging van een wet', vindplaats: 'Stb. 2026, 999', datum: '2026-12-09', samenvatting: 'De termijn is gewijzigd.' });
  assert.equal(w.context.eisen[0].id, e.id);
  assert.ok(w.context.eisen[0].tekst.join(' ').includes('{{') || w.context.eisen[0].tekst.length > 0);
});

test('de reden van een weggehaalde eis staat bij de wijziging, bij de eis en in het logboek', () => {
  const d = begin(), e = gewoneEis(d);
  const na = wijzig(d, 'weghalen', { eisId: e.id, reden: 'Deze koppeling bestaat bij ons niet.' });
  assert.equal(na.wijzigingen.at(-1).reden, 'Deze koppeling bestaat bij ons niet.');
  assert.match(eisVan(na, e.id).reden, /Deze koppeling bestaat bij ons niet\./);
  assert.equal(na.logboek.findLast((r) => r.actie === 'wijziging').reden, 'Deze koppeling bestaat bij ons niet.');
});

test('het Kantoor bakent een nieuwe eis af op tendersoort en niveau', () => {
  const d = begin();
  const eis = { titel: 'Alleen voor zaaksystemen', tekst: ['Leverancier doet iets.'], hoofdstuk: 'Dienstverlening', bron: 'Stb. 2026, 999' };
  let k = Kern.stuurNaarKantoor(null, { signalen: [signaal([])], wanneer: T(1) }).kantoor;
  k = besluit(k, 'z1', 'aangepast', { eis: { ...eis, tendersoorten: [d.invoer.tendersoort], niveaus: [3, 4] } });
  assert.deepEqual(k.bibliotheek['kantoor-z1'].eis.niveaus, [3, 4]);
  const status = (invoer, niveau) => Kern.kiesEisen(invoer, niveau, k.bibliotheek).find((e) => e.id === 'kantoor-z1').status;
  assert.equal(status(d.invoer, 3), 'gekozen');
  assert.equal(status(d.invoer, 2), 'afgevallen');
  assert.equal(status({ ...d.invoer, tendersoort: 'ict-saas' }, 3), 'afgevallen');
  assert.throws(() => besluit(Kern.stuurNaarKantoor(null, { signalen: [signaal([])], wanneer: T(1) }).kantoor, 'z1', 'aangepast', { eis: { ...eis, niveaus: [7] } }), (e) => e instanceof Kern.KernFout);
});

test('bijlagen houden in het document hun eigen letter, na alle artikelen', () => {
  const blokken = Kern.maakDocument(begin()).delen.find((x) => x.soort === 'eisen').blokken;
  const kop = blokken.findIndex((b) => b.soort === 'kop' && b.tekst === 'Bijlagen');
  assert.ok(kop > 0, 'de kop heet Bijlagen, zonder hoofdstuknummer');
  const bijlagen = blokken.slice(kop + 1);
  assert.ok(bijlagen.length > 0 && bijlagen.every((b) => b.soort === 'eis' && /^[A-Z]$/.test(b.eis.nummer) && !/^Bijlage/.test(b.eis.titel)));
  assert.equal(bijlagen[0].eis.nummer + ' ' + bijlagen[0].eis.titel, 'A Gegevens in dit contract');
  assert.ok(blokken.slice(0, kop).filter((b) => b.soort === 'eis').every((b) => /^\d+\.\d+$/.test(b.eis.nummer)));
});
