// kantoor.js: insturen, besluiten, de bibliotheeklaag, terug in het dossier, en 'terug met een vraag'.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Kern, BUNDEL, T, ambtenaar, jurist, gekozen, eisVan, code, begin, gewoneEis, wijzig, stuur, besluit, zaak, keurEisenGoed, NIEUWE_EIS } from './hulp-dossier.js';

const signaal = (eisIds, id = 'ww-1') => ({ id, titel: 'Wijziging van een wet', vindplaats: 'Stb. 2026, 999', datum: '2026-12-09', eisIds, samenvatting: 'De termijn is gewijzigd.' });
const TEKST = { titel: 'Nieuwe titel', tekst: ['Nieuwe tekst met [INVULLEN: aantal] dagen.'], bron: 'Stb. 2026, 999' };

test('insturen is idempotent: dezelfde objecten terug, ook met een oud dossier', () => {
  const d = wijzig(begin(), 'toevoegen', { eis: NIEUWE_EIS });
  const een = stuur(null, d);
  const twee = stuur(een.kantoor, een.dossier, 11);
  assert.equal(twee.kantoor, een.kantoor);
  assert.equal(twee.dossier, een.dossier);
  const oud = stuur(een.kantoor, d, 12);   // het teruggegeven dossier is kwijtgeraakt
  assert.equal(oud.kantoor.zaken.length, een.kantoor.zaken.length);
  assert.equal(oud.dossier.wijzigingen[0].zaakId, 'z1');
});

test('een tweede dossier sluit aan bij de open rechtmatigheidszaak, of wacht op een bestaand oordeel', () => {
  const een = stuur(null, begin());
  const twee = stuur(een.kantoor, begin('zaaksysteem', { id: 'ander' }), 11);
  assert.equal(twee.kantoor.zaken.length, 1);
  assert.ok(gekozen(twee.dossier).every((e) => e.rechtmatigheid.zaakId === 'z1'));
  const k = besluit(een.kantoor, 'z1', 'goedgekeurd');
  const derde = stuur(k, begin('zaaksysteem', { id: 'derde' }), 12);
  assert.equal(derde.kantoor.zaken.length, 1, 'wat al beoordeeld is, wordt niet opnieuw voorgelegd');
  assert.equal(Kern.verwerkBesluiten(derde.dossier, derde.kantoor, T(13)).poort.mag, true);
});

test('verwerkBesluiten geeft hetzelfde object als er niets nieuws is, ook na opslaan en laden', () => {
  const v = keurEisenGoed(null, begin());
  assert.equal(Kern.verwerkBesluiten(v.dossier, v.kantoor, T(31)), v.dossier);
  const geladen = Kern.laad(Kern.bewaar(v.dossier));
  assert.equal(Kern.verwerkBesluiten(geladen, v.kantoor, T(31)), geladen);
});

test('fout-in-systeem weghalen en afgewezen: de eis komt terug, met uitleg, en kan als tenderspecifiek weg', () => {
  const start = begin(), e = gewoneEis(start);
  const v = stuur(null, wijzig(start, 'weghalen', { eisId: e.id, redenSoort: 'fout-in-systeem' }));
  const k = besluit(v.kantoor, zaak(v.kantoor, 'eis-weghalen').id, 'afgewezen');
  const d = Kern.verwerkBesluiten(v.dossier, k, T(30));
  assert.equal(eisVan(d, e.id).status, 'gekozen');
  assert.match(eisVan(d, e.id).reden, /wees het weghalen af.*tenderspecifiek/);
  assert.equal(d.wijzigingen[0].status, 'afgewezen');
  assert.equal(Kern.verwerkBesluiten(d, k, T(31)), d);
  assert.equal(eisVan(wijzig(d, 'weghalen', { eisId: e.id }, 32), e.id).status, 'afgevallen');
});

test('een verzamelbesluit overschrijft geen tekst die intussen apart is vastgesteld', () => {
  const v = stuur(null, begin()), e = gewoneEis(begin());
  let k = Kern.stuurNaarKantoor(v.kantoor, { signalen: [signaal([e.id])], wanneer: T(11) }).kantoor;
  k = besluit(k, zaak(k, 'eis-wijzigen').id, 'aangepast', { eis: TEKST }, 12);
  k = besluit(k, zaak(k, 'rechtmatigheid').id, 'goedgekeurd', {}, 13);
  assert.deepEqual(k.bibliotheek[e.id].eis.tekst, TEKST.tekst);
  assert.deepEqual(eisVan(Kern.verwerkBesluiten(v.dossier, k, T(14)), e.id).tekst, TEKST.tekst);
});

test('een nieuwe tekst van het Kantoor wist het oordeel over de oude open plek', async () => {
  const start = wijzig(begin(), 'toevoegen', { eis: NIEUWE_EIS });
  const beoordeeld = Kern.beoordeelPlek(start, 'eigen-1#1', { oordeel: 'eigen-waarde', waarde: '6', reden: 'Afgesproken met het archief.', door: ambtenaar(2) });
  const v = stuur(null, beoordeeld);
  const zelfde = Kern.verwerkBesluiten(v.dossier, besluit(v.kantoor, 'z1', 'goedgekeurd'), T(30));
  assert.equal(eisVan(zelfde, 'eigen-1').plekken[0].waarde, '6');
  const anders = Kern.verwerkBesluiten(v.dossier, besluit(v.kantoor, 'z1', 'aangepast', { eis: { ...NIEUWE_EIS, tekst: ['Leverancier betaalt na [INVULLEN: aantal] maanden een boete.'] } }), T(30));
  assert.equal(eisVan(anders, 'eigen-1').plekken[0].status, 'open');
});

test('Wetwacht: een zaak per eis, niets dubbel, onbekende eis geweigerd, zonder eis een nieuwe eis', () => {
  const ids = gekozen(begin()).slice(0, 2).map((e) => e.id);
  const een = Kern.stuurNaarKantoor(null, { signalen: [signaal(ids)], wanneer: T(1) });
  assert.deepEqual(een.kantoor.zaken.map((z) => z.voorstel.eisIds), ids.map((id) => [id]));
  assert.equal(Kern.stuurNaarKantoor(een.kantoor, { signalen: [signaal(ids)], wanneer: T(2) }).kantoor, een.kantoor);
  assert.throws(() => Kern.stuurNaarKantoor(null, { signalen: [signaal(['bestaat-niet'])], wanneer: T(1) }), code('eis-onbekend'));
  let k = Kern.stuurNaarKantoor(null, { signalen: [signaal([])], wanneer: T(1) }).kantoor;
  k = besluit(k, 'z1', 'aangepast', { eis: TEKST });
  assert.ok(gekozen(begin('zaaksysteem', { bibliotheekstand: k.bibliotheek })).some((e) => e.id === 'kantoor-z1'));
});

test('een besluit dat niets zou doen, wordt geweigerd', () => {
  const k = Kern.stuurNaarKantoor(null, { signalen: [signaal([gewoneEis(begin()).id])], wanneer: T(1) }).kantoor;
  assert.throws(() => besluit(k, 'z1', 'goedgekeurd'), code('tekst-verplicht'));
  assert.throws(() => besluit(k, 'z1', 'aangepast'), code('tekst-verplicht'));
  assert.throws(() => besluit(k, 'z1', 'terug-met-vraag'), code('besluit-ongeldig'));
  const v = stuur(null, begin());
  assert.throws(() => besluit(v.kantoor, 'z1', 'terug-met-vraag'), code('besluit-ongeldig'), 'een rechtmatigheidszaak delen meerdere dossiers');
  assert.throws(() => besluit(v.kantoor, 'z1', 'aangepast', { eis: TEKST }), code('besluit-ongeldig'));
  assert.throws(() => besluit(v.kantoor, 'z9', 'goedgekeurd'), code('zaak-onbekend'));
  assert.throws(() => Kern.besluitKantoor(v.kantoor, 'z1', { uitkomst: 'goedgekeurd', reden: 'Namens de ambtenaar.', door: ambtenaar(1) }), code('rol-ongeldig'));
  assert.throws(() => Kern.besluitKantoor(v.kantoor, 'z1', { uitkomst: 'goedgekeurd', reden: 'kort', door: jurist(1) }), code('reden-verplicht'));
});

test('terug met een vraag: zaak blijft open, poort dicht tot er antwoord is', () => {
  // Het enige geval waarin de poort zonder de vraag open zou zijn: weghalen als 'fout in het systeem'.
  const start = begin(), e = gewoneEis(start);
  const goed = keurEisenGoed(null, start);
  const v = stuur(goed.kantoor, wijzig(goed.dossier, 'weghalen', { eisId: e.id, redenSoort: 'fout-in-systeem' }, 31), 32);
  const z = zaak(v.kantoor, 'eis-weghalen').id;
  assert.equal(v.dossier.poort.mag, true);

  const k = besluit(v.kantoor, z, 'terug-met-vraag', {}, 33);
  const gevraagd = zaak(k, 'eis-weghalen');
  assert.equal(gevraagd.status, 'open');
  assert.equal(gevraagd.besluit, null);
  assert.equal(gevraagd.gevolg, null);
  assert.deepEqual(k.bibliotheek, v.kantoor.bibliotheek);
  assert.throws(() => besluit(k, z, 'terug-met-vraag', {}, 34), code('vraag-staat-open'));

  let d = Kern.verwerkBesluiten(v.dossier, k, T(34));
  assert.equal(d.poort.mag, false);
  assert.deepEqual(d.poort.redenen.filter((r) => r.blokkeert).map((r) => [r.code, r.eisIds]), [['vraag-van-kantoor', [e.id]]]);
  assert.equal(d.logboek.at(-1).actie, 'vraag-van-kantoor');
  assert.equal(Kern.verwerkBesluiten(d, k, T(35)), d);
  assert.deepEqual(Kern.laad(Kern.bewaar(d)), d);
  assert.throws(() => Kern.maakDefinitief(d, ambtenaar(35)), code('poort-dicht'));

  const antwoord = (door, tekst, zaakId = z) => Kern.stuurNaarKantoor(k, { dossier: d, door, antwoorden: [{ zaakId, antwoord: tekst }] });
  assert.throws(() => antwoord(jurist(36), 'Ik antwoord mezelf maar even.'), code('rol-ongeldig'));
  assert.throws(() => antwoord(ambtenaar(36), 'ja'), code('reden-verplicht'));
  assert.throws(() => antwoord(ambtenaar(36), 'Een antwoord dat lang genoeg is.', 'z9'), code('zaak-onbekend'));
  const terug = antwoord(ambtenaar(36), 'De dienst wordt door een andere partij geleverd.');
  assert.equal(terug.dossier.poort.mag, true);
  assert.equal(terug.dossier.kantoorvragen, undefined);
  assert.equal(zaak(terug.kantoor, 'eis-weghalen').status, 'open');
  assert.equal(zaak(terug.kantoor, 'eis-weghalen').vragen[0].antwoord.tekst, 'De dienst wordt door een andere partij geleverd.');
  assert.equal(Kern.verwerkBesluiten(terug.dossier, terug.kantoor, T(37)), terug.dossier);
  assert.throws(() => Kern.stuurNaarKantoor(terug.kantoor, { dossier: terug.dossier, door: ambtenaar(37), antwoorden: [{ zaakId: z, antwoord: 'Nog een antwoord erbij.' }] }), code('geen-open-vraag'));

  d = Kern.verwerkBesluiten(terug.dossier, besluit(terug.kantoor, z, 'goedgekeurd', {}, 38), T(39));
  assert.equal(d.poort.mag, true);
  assert.equal(eisVan(d, e.id).status, 'afgevallen');
});

test('terug met een vraag: intrekken of toch besluiten maakt de vraag overbodig', () => {
  const v = stuur(null, wijzig(begin(), 'toevoegen', { eis: NIEUWE_EIS }));
  const k = besluit(v.kantoor, 'z1', 'terug-met-vraag');
  const d = Kern.verwerkBesluiten(v.dossier, k, T(30));
  assert.equal(d.kantoorvragen.length, 1);
  const weg = wijzig(d, 'intrekken', { wijzigingId: 'w1' }, 31);
  assert.equal(weg.kantoorvragen, undefined);
  assert.equal(Kern.verwerkBesluiten(weg, k, T(32)).kantoorvragen, undefined);
  const toch = Kern.verwerkBesluiten(d, besluit(k, 'z1', 'goedgekeurd', {}, 31), T(32));
  assert.equal(toch.kantoorvragen, undefined);
  assert.ok(!toch.poort.redenen.some((r) => r.code === 'vraag-van-kantoor'));
});

test('A02: een eis die alleen voor deze tender is weggehaald, gaat ter kennisname naar het Kantoor en houdt de poort niet dicht', () => {
  const voor = begin(), e = gewoneEis(voor);
  const klaar = keurEisenGoed(null, wijzig(voor, 'weghalen', { eisId: e.id }));
  const tk = zaak(klaar.kantoor, 'ter-kennisname');
  assert.deepEqual([tk.status, tk.voorstel.eisIds, tk.voorstel.redenSoort], ['open', [e.id], 'tenderspecifiek']);
  assert.equal(eisVan(klaar.dossier, e.id).status, 'afgevallen');
  assert.equal(klaar.dossier.poort.mag, true, 'de zaak ter kennisname is nog open, definitief kan toch');
  // Het Kantoor kan er alleen kennis van nemen; afwijzen, aanpassen of een vraag stellen kan niet.
  for (const uitkomst of ['afgewezen', 'aangepast', 'terug-met-vraag']) assert.throws(() => besluit(klaar.kantoor, tk.id, uitkomst, { eis: TEKST }), code('besluit-ongeldig'), uitkomst);
  const gezien = besluit(klaar.kantoor, tk.id, 'goedgekeurd');
  assert.equal(gezien.bibliotheek[e.id], undefined, 'kennisnemen verandert de bibliotheek niet');
  const d = Kern.verwerkBesluiten(klaar.dossier, gezien, T(31));
  assert.equal(eisVan(d, e.id).status, 'afgevallen');
  assert.ok(d.logboek.at(-1).tekst.includes('kennisgenomen'));
  assert.equal(Kern.verwerkBesluiten(d, gezien, T(32)), d, 'geen tweede logregel bij dezelfde stand');
  // Met bereik 'bibliotheek' maakt het Kantoor er zelf een wijziging voor iedereen van.
  const voorIedereen = besluit(klaar.kantoor, tk.id, 'goedgekeurd', { bereik: 'bibliotheek' });
  assert.equal(voorIedereen.bibliotheek[e.id].status, 'vervallen');
  assert.ok(!gekozen(begin('zaaksysteem', { id: 'ander', bibliotheekstand: voorIedereen.bibliotheek })).some((x) => x.id === e.id));
});

test('intrekken sluit de zaak bij het Kantoor bij de volgende zending', () => {
  const v = stuur(null, wijzig(begin(), 'toevoegen', { eis: NIEUWE_EIS }));
  const z = zaak(v.kantoor, 'eis-toevoegen');
  const ingetrokken = wijzig(v.dossier, 'intrekken', { wijzigingId: 'w1' }, 11);
  const na = stuur(v.kantoor, ingetrokken, 12);
  assert.equal(na.kantoor.zaken.find((x) => x.id === z.id).status, 'ingetrokken');
  assert.ok(na.dossier.logboek.at(-1).tekst.includes('ingetrokken'));
  assert.throws(() => besluit(na.kantoor, z.id, 'goedgekeurd'), code('zaak-ingetrokken'));
  const weer = stuur(na.kantoor, na.dossier, 13);
  assert.equal(weer.kantoor, na.kantoor, 'een tweede zending verandert niets meer');
  assert.equal(weer.dossier, na.dossier);
});

test('het voorbeeld-Kantoor: een zichtbaar voorbeeldbesluit, geen ingebakken status', () => {
  const k = Kern.voorbeeldKantoor(T(0));
  assert.equal(k.voorbeeld, true);
  assert.deepEqual([k.zaken.length, k.zaken[0].soort, k.zaken[0].status, k.zaken[0].herkomst.van], [1, 'rechtmatigheid', 'besloten', 'voorbeeld']);
  assert.match(k.zaken[0].besluit.door.wie, /voorbeeld/i);
  assert.match(k.zaken[0].besluit.reden, /geen echt besluit/);
  assert.equal(Object.keys(k.bibliotheek).length, BUNDEL.eisen.length);
  // Zonder het voorbeeld is niets beoordeeld; met het voorbeeld is de poort open, via beide wegen.
  assert.equal(begin().poort.mag, false);
  const viaStand = begin('zaaksysteem', { bibliotheekstand: k.bibliotheek });
  const viaBesluiten = Kern.verwerkBesluiten(begin(), k, T(1));
  assert.equal(viaStand.poort.mag, true);
  assert.equal(viaBesluiten.poort.mag, true);
  assert.deepEqual(viaBesluiten.eisen, viaStand.eisen);
  // Een echte zaak van een dossier komt er gewoon bij.
  const v = stuur(k, wijzig(viaStand, 'toevoegen', { eis: NIEUWE_EIS }));
  assert.deepEqual(v.kantoor.zaken.map((x) => [x.id, x.soort]), [['z1', 'rechtmatigheid'], ['z2', 'eis-toevoegen']]);
  assert.throws(() => Kern.voorbeeldKantoor(''), code('door-ongeldig'));
});
