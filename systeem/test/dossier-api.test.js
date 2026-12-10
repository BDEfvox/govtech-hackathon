// De dossier-API (src/dossier-api.js): de twee paden uit kern/test/oppervlak.test.js via `behandel`, stap voor stap
// vergeleken met dezelfde aanroep rechtstreeks op de kern, en de fouten, grenzen en aansluiting.
import test from 'node:test';
import { deepEqual, equal, fail, match, ok } from 'node:assert/strict';
import * as kern from '../src/kern-ingang.js';
import { behandel, maakSignalen, metDossierApi } from '../src/dossier-api.js';
import { maakMockProvider } from '../src/ai/provider.js';
import { geheugenOpslag, laadTestCorpus } from './hulp.js';

const T = (min) => `2026-12-10T09:${String(min).padStart(2, '0')}:00.000Z`;
const AMBTENAAR = { wie: 'A. Ambtenaar', rol: 'ambtenaar', functie: 'inkoopadviseur' };
const JURIST = { wie: 'J. Jurist', rol: 'kantoor' };
const door = (persoon, min) => ({ ...persoon, wanneer: T(min) });
const gekozen = (d) => d.eisen.filter((e) => e.status === 'gekozen');
const NEE = Object.fromEntries(kern.naslag().gegevenssoorten.map((g) => [g.id, 'nee']));
const HERSTELTIJD = { titel: 'Hersteltijd van de koppeling met het archief', tekst: ['Na een verstoring van de koppeling met het e-depot geldt een hersteltijd van [INVULLEN: aantal uren].'], hoofdstuk: 'Dienstverlening', bron: '' };

/** Een server met opslag in het geheugen en een klok die per verzoek wordt gezet. */
function maakServer(anders = {}) {
  let tijd = T(0);
  const deps = { kern, opslag: geheugenOpslag(), nu: () => new Date(tijd), bronnen: [], logFout: (e) => fail(e.stack), ...anders };
  async function vraag(min, method, pad, body) {
    tijd = T(min);
    const [kaal, zoek = ''] = pad.split('?');
    // via JSON, zoals over het netwerk: een veld met `undefined` komt niet aan
    const verzonden = body === undefined ? null : JSON.parse(JSON.stringify(body));
    const r = await behandel({ method, pad: kaal, query: new URLSearchParams(zoek), body: verzonden }, deps);
    const isJson = r.headers['content-type'].startsWith('application/json') && !r.headers['content-disposition'];
    return { ...r, data: isJson ? JSON.parse(r.body) : null };
  }
  /** Een stap die moet slagen en precies het verwachte (rechtstreeks uitgerekende) resultaat geeft. */
  async function gelijk(verwacht, min, method, pad, body, status = 200) {
    const r = await vraag(min, method, pad, body);
    equal(r.status, status, `${method} ${pad}: ${r.body}`);
    // Een dossier (tekst van `bewaar`) is byte-gelijk; een ander antwoord is gelijk van inhoud: de API leest het
    // dossier terug in de vaste sleutelvolgorde van `bewaar`, de kern bouwt het op in de volgorde van de code.
    if (typeof verwacht === 'string') equal(r.body, verwacht, `${method} ${pad}`);
    else deepEqual(JSON.parse(r.body), JSON.parse(JSON.stringify(verwacht)), `${method} ${pad}`);
    return r;
  }
  async function weigert(status, code, min, method, pad, body) {
    const r = await vraag(min, method, pad, body);
    deepEqual([r.status, r.data?.fout?.code], [status, code], `${method} ${pad}: ${r.body}`);
    ok(r.data.fout.melding, 'een fout heeft een melding');
    return r.data.fout;
  }
  return { deps, vraag, gelijk, weigert };
}

test('zaaksysteem: het hele pad via de API is byte-gelijk aan het pad op de kern', async () => {
  // Een bron-id en een zin die de meetregel 'hersteltijd' van de kern kent.
  const bronnen = [{ id: 'gibit-2025', titel: 'GIBIT 2025 (proeftekst voor de test)', soort: 'voorwaarden', passages: [
    { plaats: 'art. 9.1', tekst: 'Algemene bepaling over de dienst. De hersteltijd na een verstoring bedraagt ten hoogste 8 uur, gerekend vanaf de melding.' }] }];
  const signalen = async () => [{ van: 'taalmodel', soort: 'past-niet-bij-eis', tekst: 'De termijn gaat over oplevering.', sterkte: 0.4 }];
  const { gelijk, weigert, vraag } = maakServer({ bronnen, signalen });
  const pad = '/api/dossiers/zaak-1';

  const naslag = (await gelijk(kern.naslag(), 0, 'GET', '/api/naslag')).data;
  const voorbeeld = naslag.voorbeelden.find((v) => v.id === 'zaaksysteem');
  await gelijk(kern.stelVoor(voorbeeld.invoer.omschrijving), 0, 'POST', '/api/voorstel', { omschrijving: voorbeeld.invoer.omschrijving });

  const begin = { naam: 'Zaaksysteem', organisatie: 'Gemeente Voorbeeld', organisatieSoort: 'gemeente' };
  let d = kern.beginDossier(begin, door(AMBTENAAR, 1), { id: 'zaak-1' });
  await gelijk(kern.bewaar(d), 1, 'POST', '/api/dossiers', { invoer: begin, door: AMBTENAAR, id: 'zaak-1' }, 201);

  const invoer = { tendersoort: 'ict-zaak', omschrijving: voorbeeld.invoer.omschrijving, gegevens: voorbeeld.invoer.gegevens, scope: voorbeeld.invoer.scope };
  d = kern.wijzigInvoer(d, invoer, door(AMBTENAAR, 2));
  await gelijk(kern.bewaar(d), 2, 'POST', `${pad}/invoer`, { deel: invoer, door: AMBTENAAR });
  equal(d.niveau.eis, 3);

  // Een verlaging vraagt een reden (een zaaksysteem is in de tabel al D3; pas levensgevaar tilt het niveau op).
  const gevaar = (antwoord) => ({ gegevens: { levensgevaar: antwoord } });
  d = kern.wijzigInvoer(d, gevaar('ja'), door(AMBTENAAR, 3));
  await gelijk(kern.bewaar(d), 3, 'POST', `${pad}/invoer`, { deel: gevaar('ja'), door: AMBTENAAR });
  equal(d.niveau.eis, 4);
  await weigert(400, 'reden-verplicht', 3, 'POST', `${pad}/invoer`, { deel: gevaar('nee'), door: AMBTENAAR });
  const waarom = 'Afgeschermde adressen staan niet in deze applicatie.';
  d = kern.wijzigInvoer(d, gevaar('nee'), door(AMBTENAAR, 3), waarom);
  await gelijk(kern.bewaar(d), 3, 'POST', `${pad}/invoer`, { deel: gevaar('nee'), door: AMBTENAAR, reden: waarom });
  equal(d.niveau.eis, 3);

  const wettelijk = gekozen(d).find((e) => e.wettelijk);
  const gewoon = gekozen(d).find((e) => !e.wettelijk && e.regel !== 'R-KERN');
  const redenSoort = 'tenderspecifiek';
  await weigert(400, 'eis-wettelijk', 4, 'POST', `${pad}/wijzigingen`,
    { soort: 'weghalen', eisId: wettelijk.id, redenSoort, reden: 'Deze eis past niet bij onze tender.', door: AMBTENAAR });

  const wijzigingen = [
    { soort: 'weghalen', eisId: gewoon.id, redenSoort, reden: 'Deze dienst wordt in onze opdracht niet afgenomen.' },
    { soort: 'toevoegen', redenSoort: 'fout-in-systeem', reden: 'Deze eis ontbreekt voor elk zaaksysteem.',
      eis: HERSTELTIJD },
    { soort: 'niveau', naar: 2, redenSoort, reden: 'De applicatie bevat alleen een proefomgeving.' },
  ];
  for (const [i, w] of wijzigingen.entries()) {
    d = kern.pasWijzigingToe(d, { ...w, door: door(AMBTENAAR, 4 + i) });
    await gelijk(kern.bewaar(d), 4 + i, 'POST', `${pad}/wijzigingen`, { ...w, door: AMBTENAAR });
  }

  d = await kern.maakMeetbaar(d, { bronnen, wanneer: T(7), signalen });
  await gelijk(kern.bewaar(d), 7, 'POST', `${pad}/meetbaar`, {});
  const plek = d.eisen.find((e) => e.id === 'eigen-2').plekken[0];
  equal(plek.waarde, '8 uur');

  const plekPad = `${pad}/plekken/${encodeURIComponent(plek.id)}`;
  await weigert(400, 'reden-verplicht', 8, 'POST', plekPad, { oordeel: 'eigen-waarde', waarde: '3 maanden', reden: '', door: AMBTENAAR });
  d = kern.beoordeelPlek(d, plek.id, { oordeel: 'akkoord', reden: '', door: door(AMBTENAAR, 8) });
  await gelijk(kern.bewaar(d), 8, 'POST', plekPad, { oordeel: 'akkoord', reden: '', door: AMBTENAAR });

  // Document en export: dezelfde bytes als de kern in de browser zou maken.
  const document = kern.maakDocument(d);
  await gelijk(document, 8, 'GET', `${pad}/document`);
  for (const vorm of ['markdown', 'csv', 'html', 'json']) {
    const bestand = kern.exporteer(document, vorm);
    const r = await gelijk(bestand.inhoud, 8, 'GET', `${pad}/document?vorm=${vorm}`);
    equal(r.headers['content-type'], `${bestand.mime}; charset=utf-8`);
    equal(r.headers['content-disposition'], `attachment; filename="${bestand.naam}"`);
  }
  await gelijk(kern.maakDocument(d, { delen: ['eisen', 'niveau'] }), 8, 'GET', `${pad}/document?delen=eisen,niveau`);
  const word = await vraag(8, 'GET', `${pad}/document?vorm=docx`);
  equal(word.status, 200);
  equal(word.headers['content-type'], 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
  deepEqual(word.body, kern.exporteer(document, 'docx').inhoud, 'Word: dezelfde bytes als de kern');

  const poort = await weigert(409, 'poort-dicht', 9, 'POST', `${pad}/definitief`, { door: AMBTENAAR });
  ok(poort.details.length > 0, 'de redenen van de poort komen mee');

  // Het Kantoor.
  let uit = kern.stuurNaarKantoor(null, { dossier: d, door: door(AMBTENAAR, 10) });
  let kantoor = uit.kantoor;
  d = uit.dossier;
  await gelijk(uit, 10, 'POST', `${pad}/naar-kantoor`, { door: AMBTENAAR });
  await gelijk(kantoor, 10, 'GET', '/api/kantoor');

  await weigert(400, 'rol-ongeldig', 12, 'POST', '/api/kantoor/zaken/z1/besluit',
    { uitkomst: 'goedgekeurd', reden: 'Akkoord met deze toevoeging.', door: AMBTENAAR, bereik: 'bibliotheek' });
  const besluit = async (min, zaakId, b) => {
    kantoor = kern.besluitKantoor(kantoor, zaakId, { ...b, door: door(JURIST, min) });
    await gelijk(kantoor, min, 'POST', `/api/kantoor/zaken/${zaakId}/besluit`, { ...b, door: JURIST });
  };
  const verwerk = async (min) => {
    d = kern.verwerkBesluiten(d, kantoor, T(min));
    await gelijk(kern.bewaar(d), min, 'POST', `${pad}/verwerk-besluiten`, {});
  };
  // z1 is de zaak ter kennisname over de eis die alleen voor deze tender is weggehaald; zij houdt de poort niet dicht.
  await besluit(12, 'z2', { uitkomst: 'goedgekeurd', reden: 'Rechtmatig en nuttig voor elk zaaksysteem.', bereik: 'bibliotheek' });
  await besluit(13, 'z3', { uitkomst: 'afgewezen', reden: 'Een proefomgeving bevat dezelfde gegevens.' });
  await verwerk(14);
  await besluit(15, 'z4', { uitkomst: 'goedgekeurd', reden: 'De eisen zijn getoetst en rechtmatig.' });
  await verwerk(16);
  await verwerk(17);
  equal(d.poort.mag, true);

  // Een tweede dossier begint met de stand van het Kantoor.
  const tweede = kern.beginDossier(voorbeeld.invoer, door(AMBTENAAR, 18), { id: 'zaak-2', bibliotheekstand: kantoor.bibliotheek });
  await gelijk(kern.bewaar(tweede), 18, 'POST', '/api/dossiers', { invoer: voorbeeld.invoer, door: AMBTENAAR, id: 'zaak-2' }, 201);

  d = kern.maakDefinitief(d, door(AMBTENAAR, 19));
  await gelijk(kern.bewaar(d), 19, 'POST', `${pad}/definitief`, { door: AMBTENAAR });
  await weigert(409, 'dossier-definitief', 20, 'POST', `${pad}/invoer`, { deel: { naam: 'Anders' }, door: AMBTENAAR });
  await gelijk(kern.bewaar(d), 20, 'GET', pad);
  equal((await vraag(20, 'GET', `${pad}/document`)).data.stempel, 'DEFINITIEF');

  // Geen SVB-velden in wat de API teruggeeft (INTERN.md regel 4).
  ok(!/"svb/i.test(JSON.stringify([naslag, d, kantoor])));
});

test('BAG: weet-ik-niet, kern-eis, niet-gedraaid en Wetwacht via de API', async () => {
  const bronnen = [{ id: 'proefbron', titel: 'Proefbron voor de test', soort: 'norm', passages: [
    { plaats: 'par. 1', tekst: 'Dit is een inleiding zonder getallen die nergens bij hoort en alleen de passage vult.' }] }];
  const { gelijk, weigert } = maakServer({ bronnen });
  const pad = '/api/dossiers/bag-1';
  const voorbeeld = kern.naslag().voorbeelden.find((v) => v.id === 'bag');
  const invoer = { ...voorbeeld.invoer, gegevens: { ...NEE, openbaar: 'ja', persoonsgegevens: 'ja', levensgevaar: 'weet-ik-niet' } };

  let d = kern.beginDossier(invoer, door(AMBTENAAR, 1), { id: 'bag-1' });
  await gelijk(kern.bewaar(d), 1, 'POST', '/api/dossiers', { invoer, door: AMBTENAAR, id: 'bag-1' }, 201);
  d = kern.wijzigInvoer(d, { gegevens: { levensgevaar: 'nee' } }, door(AMBTENAAR, 2));
  await gelijk(kern.bewaar(d), 2, 'POST', `${pad}/invoer`, { deel: { gegevens: { levensgevaar: 'nee' } }, door: AMBTENAAR });

  const wijzig = async (min, w) => {
    d = kern.pasWijzigingToe(d, { ...w, door: door(AMBTENAAR, min) });
    await gelijk(kern.bewaar(d), min, 'POST', `${pad}/wijzigingen`, { ...w, door: AMBTENAAR });
  };
  await wijzig(3, { soort: 'niveau', naar: 3, redenSoort: 'tenderspecifiek', reden: 'De raad vroeg om een hoger niveau voor basisregistraties.' });
  await wijzig(4, { soort: 'intrekken', wijzigingId: 'w1', reden: 'Na overleg blijft het niveau volgens de regels.' });
  const kernEis = gekozen(d).find((e) => e.regel === 'R-KERN' && !e.wettelijk);
  await wijzig(5, { soort: 'weghalen', eisId: kernEis.id, redenSoort: 'tenderspecifiek', reden: 'Deze eis is voor deze kleine module te zwaar.' });

  d = await kern.maakMeetbaar(d, { bronnen, wanneer: T(6) });
  await gelijk(kern.bewaar(d), 6, 'POST', `${pad}/meetbaar`, {});
  equal(d.logboek.at(-1).actie, 'niet-gedraaid');

  const uit = kern.stuurNaarKantoor(null, { dossier: d, door: door(AMBTENAAR, 7) });
  let kantoor = uit.kantoor;
  d = uit.dossier;
  await gelijk(uit, 7, 'POST', `${pad}/naar-kantoor`, { door: AMBTENAAR });

  const doel = gekozen(d).find((e) => e.regel !== 'R-KERN' && !e.wettelijk);
  const signaal = { id: 'ww-1', titel: 'Wijziging van een wet', vindplaats: 'Stb. 2026, 999', datum: '2026-12-09', eisIds: [doel.id], samenvatting: 'De termijn in deze eis is gewijzigd.' };
  for (const keer of [1, 2]) {
    kantoor = kern.stuurNaarKantoor(kantoor, { wanneer: T(8), signalen: [signaal] }).kantoor;
    await gelijk(kantoor, 8, 'POST', '/api/kantoor/signalen', { signalen: [signaal] });
    equal(kantoor.zaken.length, 3, `keer ${keer}: een signaal komt maar één keer binnen`);
  }

  const besluit = async (min, zaakId, b) => {
    kantoor = kern.besluitKantoor(kantoor, zaakId, { ...b, door: door(JURIST, min) });
    await gelijk(kantoor, min, 'POST', `/api/kantoor/zaken/${zaakId}/besluit`, { ...b, door: JURIST });
  };
  await besluit(9, 'z1', { uitkomst: 'goedgekeurd', reden: 'Voor deze module is de eis niet proportioneel.', bereik: 'alleen-deze-tender' });
  await besluit(10, 'z2', { uitkomst: 'goedgekeurd', reden: 'De eisen zijn getoetst en rechtmatig.' });
  await besluit(11, 'z3', { uitkomst: 'aangepast', reden: 'De wet noemt nu een andere termijn.',
    eis: { titel: doel.titel, tekst: ['Nieuwe tekst van het Kantoor na de wetswijziging.'], hoofdstuk: doel.hoofdstuk, bron: 'Stb. 2026, 999' } });
  await weigert(409, 'al-besloten', 12, 'POST', '/api/kantoor/zaken/z3/besluit', { uitkomst: 'afgewezen', reden: 'Nog een keer besluiten.', door: JURIST });

  d = kern.verwerkBesluiten(d, kantoor, T(13));
  await gelijk(kern.bewaar(d), 13, 'POST', `${pad}/verwerk-besluiten`, {});
  d = kern.maakDefinitief(d, door(AMBTENAAR, 14));
  await gelijk(kern.bewaar(d), 14, 'POST', `${pad}/definitief`, { door: AMBTENAAR });
  await gelijk(kern.maakDocument(d), 14, 'GET', `${pad}/document`);
});

test('elke KernFout wordt 400 of 409 met dezelfde code', async () => {
  const { vraag, weigert } = maakServer();
  const pad = '/api/dossiers/fouten';
  await weigert(400, 'zaak-onbekend', 0, 'POST', '/api/kantoor/zaken/z1/besluit', { door: JURIST });
  await weigert(400, 'invoer-ongeldig', 0, 'POST', '/api/dossiers', { invoer: { tendersoort: 'bestaat-niet' }, door: AMBTENAAR });
  await weigert(400, 'door-ongeldig', 0, 'POST', '/api/dossiers', { invoer: {} });
  const d = (await vraag(1, 'POST', '/api/dossiers', { id: 'fouten', invoer: { tendersoort: 'ict-zaak' }, door: AMBTENAAR })).data;
  const eerste = gekozen(d).find((e) => e.plekken.length);
  const reden = 'Een reden die lang genoeg is.';
  const basis = { redenSoort: 'tenderspecifiek', reden, door: AMBTENAAR };
  for (const [code, w] of [
    ['reden-verplicht', { soort: 'weghalen', door: AMBTENAAR }],
    ['eis-onbekend', { ...basis, soort: 'weghalen', eisId: 'nee' }],
    ['eis-ongeldig', { ...basis, soort: 'toevoegen', eis: {} }],
    ['niveau-ongeldig', { ...basis, soort: 'niveau', naar: 1 }],
    ['wijziging-onbekend', { ...basis, soort: 'intrekken', wijzigingId: 'w9' }],
  ]) await weigert(400, code, 2, 'POST', `${pad}/wijzigingen`, w);

  const plek = `${pad}/plekken/${encodeURIComponent(eerste.plekken[0].id)}`;
  await weigert(400, 'plek-onbekend', 2, 'POST', `${pad}/plekken/geen`, { oordeel: 'akkoord', door: AMBTENAAR });
  await weigert(400, 'oordeel-ongeldig', 2, 'POST', plek, { oordeel: 'misschien', door: AMBTENAAR });
  await weigert(409, 'geen-voorstel', 2, 'POST', plek, { oordeel: 'akkoord', door: AMBTENAAR });
  await weigert(400, 'waarde-verplicht', 2, 'POST', plek, { oordeel: 'eigen-waarde', reden, door: AMBTENAAR });
  await weigert(400, 'vorm-onbekend', 2, 'GET', `${pad}/document?vorm=pdf`);

  // De toegevoegde eis wordt zaak z1: daar hoort bij 'aangepast' een tekst.
  await vraag(3, 'POST', `${pad}/wijzigingen`, { ...basis, soort: 'toevoegen', eis: HERSTELTIJD });
  await vraag(3, 'POST', `${pad}/naar-kantoor`, { door: AMBTENAAR });
  await weigert(400, 'besluit-ongeldig', 3, 'POST', '/api/kantoor/zaken/z1/besluit', { uitkomst: 'wellicht', reden, door: JURIST });
  await weigert(400, 'tekst-verplicht', 3, 'POST', '/api/kantoor/zaken/z1/besluit', { uitkomst: 'aangepast', reden, door: JURIST });
  // Fouten over de stand van het dossier of het Kantoor zijn een 409.
  await weigert(409, 'geen-open-vraag', 3, 'POST', `${pad}/naar-kantoor`, { door: AMBTENAAR, antwoorden: [{ zaakId: 'z1', antwoord: 'Een antwoord dat lang genoeg is.' }] });
  equal((await vraag(4, 'POST', '/api/kantoor/zaken/z1/besluit', { uitkomst: 'terug-met-vraag', reden: 'Voor welke koppelingen geldt dit?', door: JURIST })).status, 200);
  await weigert(409, 'vraag-staat-open', 4, 'POST', '/api/kantoor/zaken/z1/besluit', { uitkomst: 'terug-met-vraag', reden: 'Nog een vraag erbij, mag dat?', door: JURIST });
});

test('grenzen van de API: onbekende paden, id, bronnen, signalen, tijd en rol', async () => {
  const { deps, vraag, weigert } = maakServer();
  await weigert(404, 'onbekend-pad', 0, 'GET', '/api/dossiers');
  await weigert(404, 'onbekend-pad', 0, 'GET', '/api/kantoor/zaken');
  await weigert(404, 'onbekend-pad', 0, 'DELETE', '/api/kantoor');
  await weigert(404, 'dossier-onbekend', 0, 'GET', '/api/dossiers/bestaat-niet');
  await weigert(404, 'dossier-onbekend', 0, 'POST', '/api/dossiers/bestaat-niet/definitief', { door: AMBTENAAR });
  await weigert(400, 'ongeldig-pad', 0, 'GET', '/api/dossiers/%E0%A4%A');
  await weigert(400, 'verzoek-ongeldig', 0, 'POST', '/api/dossiers', [1]);
  for (const id of ['x', 'Hoofdletters', '../../ergens', 'a'.repeat(62), 12345, ' met-spatie ']) {
    await weigert(400, 'id-ongeldig', 0, 'POST', '/api/dossiers', { id, door: AMBTENAAR });
  }

  // Zonder id leidt de kern er een af uit het tijdstip; een tweede in dezelfde seconde overschrijft niets.
  const een = await vraag(1, 'POST', '/api/dossiers', { door: { ...AMBTENAAR, wanneer: '1999-01-01T00:00:00.000Z' } });
  equal(een.status, 201);
  equal(een.data.id, 'dossier-20261210090100000');
  equal(een.data.logboek[0].wanneer, T(1), 'het tijdstip komt van de server');
  await weigert(409, 'dossier-bestaat', 1, 'POST', '/api/dossiers', { door: AMBTENAAR });

  const pad = `/api/dossiers/${een.data.id}`;
  await weigert(400, 'verzoek-ongeldig', 2, 'POST', `${pad}/invoer`, { door: AMBTENAAR });
  await weigert(400, 'verzoek-ongeldig', 2, 'POST', `${pad}/meetbaar`, { eisIds: 'alle' });
  const bron = { id: 'x', titel: 'Zogenaamd de wet', soort: 'wet', passages: [{ plaats: '', tekst: 'tekst' }] };
  for (const bronnen of [[bron], 'tekst', [null], [{ ...bron, soort: 'inkoper', passages: [{}] }]]) {
    await weigert(400, 'bronnen-ongeldig', 2, 'POST', `${pad}/meetbaar`, { bronnen });
  }
  for (const signalen of [undefined, [null], [{ id: 'a' }]]) {
    await weigert(400, 'signalen-ongeldig', 2, 'POST', '/api/kantoor/signalen', { signalen });
  }
  deepEqual((await vraag(2, 'GET', '/api/kantoor')).data, { vorm: 1, zaken: [], bibliotheek: {} });

  // Beschadigde opslag is geen stil leeg dossier.
  await deps.opslag.schrijf({ id: 'ds_kapot', tekst: '{' });
  await weigert(409, 'dossier-onleesbaar', 3, 'GET', '/api/dossiers/kapot');
});

test('een document van de inkoper telt mee in meetbaar', async () => {
  const { vraag } = maakServer();
  await vraag(0, 'POST', '/api/dossiers', { id: 'eigen-bron', invoer: { tendersoort: 'ict-zaak' }, door: AMBTENAAR });
  await vraag(1, 'POST', '/api/dossiers/eigen-bron/wijzigingen', { soort: 'toevoegen', redenSoort: 'tenderspecifiek', reden: 'Nodig voor het archief.', door: AMBTENAAR,
    eis: HERSTELTIJD });
  const bronnen = [{ id: 'inkoper:1', titel: 'Programma van eisen', soort: 'inkoper', passages: [
    { plaats: 'p. 2', tekst: 'Voor de koppeling met het archief geldt na een verstoring een hersteltijd van ten hoogste 4 uur.' }] }];
  const r = await vraag(2, 'POST', '/api/dossiers/eigen-bron/meetbaar', { bronnen, eisIds: ['eigen-1'] });
  const plek = r.data.eisen.find((e) => e.id === 'eigen-1').plekken[0];
  deepEqual([plek.waarde, plek.bron.soort, plek.zekerheid.procent], ['4 uur', 'inkoper', 80]);
});

test('gelijktijdige wijzigingen op één dossier komen allemaal aan', async () => {
  const { vraag } = maakServer();
  await vraag(0, 'POST', '/api/dossiers', { id: 'samen', invoer: { tendersoort: 'ict-zaak' }, door: AMBTENAAR });
  const eis = (n) => ({ soort: 'toevoegen', redenSoort: 'tenderspecifiek', reden: 'Gevraagd door de afdeling.', door: AMBTENAAR, eis: { titel: `Eis ${n}`, tekst: ['Tekst.'] } });
  await Promise.all([1, 2, 3].map((n) => vraag(1, 'POST', '/api/dossiers/samen/wijzigingen', eis(n))));
  equal((await vraag(2, 'GET', '/api/dossiers/samen')).data.wijzigingen.length, 3);
});

test('signaalgever: alleen vier velden naar het model, mock herkenbaar, zonder model niets', async () => {
  equal(maakSignalen(undefined), undefined);
  equal(maakSignalen({ beschikbaar: false, reden: 'geen sleutel' }), undefined);
  const eis = { titel: 'Meldtermijn', tekst: ['Gemeente Geheim ontvangt …'], plekken: [{ id: 'm#1', label: 'aantal' }] };
  const vraag = { eis, plekId: 'm#1', waarde: '72 uur', citaat: 'binnen 72 uur' };

  let verzonden;
  const provider = { naam: 'proef', beschikbaar: true, async beslis(v) { verzonden = v; return { antwoorden: [{ id: 'past', kans: 0.25 }] }; } };
  const [signaal] = await maakSignalen(provider)(vraag);
  deepEqual(verzonden.state, { eis: 'Meldtermijn', plek: 'aantal', waarde: '72 uur', citaat: 'binnen 72 uur' });
  deepEqual([signaal.van, signaal.sterkte], ['taalmodel', 0.25]);
  match(signaal.tekst, /^Kans volgens het taalmodel .*25%/);

  match((await maakSignalen(maakMockProvider())(vraag))[0].tekst, /^MOCK/);
  await maakSignalen({ ...provider, beslis: async () => ({ antwoorden: [] }) })(vraag).then(() => fail('had moeten gooien'), (e) => match(e.message, /geen kans/));
});

test('aansluiting: dossierpaden gaan naar de kern, de rest naar de bestaande API', async () => {
  const gezien = [];
  const handel = metDossierApi(async (v) => { gezien.push(v.pad); return { status: 299 }; },
    { opslag: geheugenOpslag(), nu: () => new Date(T(0)), provider: maakMockProvider(), corpus: laadTestCorpus() });
  const vraag = (method, pad, body = null) => handel({ method, pad, query: new URLSearchParams(), body });
  for (const pad of ['/api/status', '/api/meetbaar', '/api/meetbaar/mb_x', '/api/bronnen', '/api/analyses', '/api/dossiersx']) {
    equal((await vraag('GET', pad)).status, 299, pad);
  }
  equal(gezien.length, 6);
  equal((await vraag('GET', '/api/naslag')).status, 200);

  // Met het echte corpus van de server en de mockprovider.
  await vraag('POST', '/api/dossiers', { id: 'corpus', invoer: kern.naslag().voorbeelden[0].invoer, door: AMBTENAAR });
  const d = JSON.parse((await vraag('POST', '/api/dossiers/corpus/meetbaar', {})).body);
  const bronnen = kern.bronnenUitCorpus(laadTestCorpus());
  equal(bronnen.reduce((n, b) => n + b.passages.length, 0), laadTestCorpus().passages.length, 'geen passage raakt kwijt');
  const gevuld = d.eisen.flatMap((e) => e.plekken).filter((p) => p.status === 'voorgesteld');
  ok(gevuld.length > 0);
  // Het citaat is een zin uit de bron, leesbaar gemaakt (witruimte en afbreking aan het regeleinde); verder letterlijk.
  const plat = (s) => s.replace(/\u00ad/g, '').replace(/(\p{L})[-\u2010][ \t\r]*\n\s*(?=\p{Ll})/gu, '$1').replace(/\s+/g, ' ');
  for (const p of gevuld) ok(bronnen.find((b) => b.id === p.bron.id).passages.some((q) => plat(q.tekst).includes(p.citaat)), p.id);
  ok(d.eisen.some((e) => e.signalen.some((s) => s.tekst.startsWith('MOCK'))));
});
