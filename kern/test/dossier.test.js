// dossier.js: elke regel uit ONTWERP §5, wijzigInvoer, herbereken, bewaren en laden.
import test from 'node:test';
import assert from 'node:assert/strict';
import { herbereken, canoniek } from '../dossier.js';
import { Kern, BUNDEL, REKEN, bevries, T, ambtenaar, gekozen, eisVan, code, begin, gewoneEis, kernEis, wijzig, stuur, besluit, zaak, NIEUWE_EIS } from './hulp-dossier.js';

const zaken = (d) => stuur(null, d).kantoor.zaken.filter((z) => z.soort !== 'rechtmatigheid').map((z) => z.soort);

test('§5 eis toevoegen: staat er meteen, niet rechtmatig, wacht op het Kantoor', () => {
  const voor = begin(), d = wijzig(voor, 'toevoegen', { eis: NIEUWE_EIS });
  assert.equal(gekozen(d).length, gekozen(voor).length + 1);
  const e = eisVan(d, 'eigen-1');
  assert.equal(e.herkomst, 'toegevoegd');
  assert.equal(e.rechtmatigheid.status, 'niet-beoordeeld');
  assert.equal(e.plekken[0].id, 'eigen-1#1');
  assert.equal(d.wijzigingen[0].status, 'wacht-op-kantoor');
  assert.deepEqual(zaken(d), ['eis-toevoegen']);
  assert.throws(() => wijzig(voor, 'toevoegen', { eis: { titel: 'Zonder tekst', tekst: [] } }), code('eis-ongeldig'));
  assert.throws(() => wijzig(d, 'weghalen', { eisId: 'eigen-1' }), code('eis-onbekend'));
});

test('§5 gewone eis weghalen: geldt meteen; tenderspecifiek ter kennisname, fout-in-systeem als verzoek naar het Kantoor', () => {
  const voor = begin(), e = gewoneEis(voor);
  const d = wijzig(voor, 'weghalen', { eisId: e.id });
  assert.equal(eisVan(d, e.id).status, 'afgevallen');
  assert.equal(eisVan(d, e.id).regel, 'wijziging');
  assert.equal(d.wijzigingen[0].status, 'geldt');
  assert.deepEqual(zaken(d), ['ter-kennisname']);
  assert.ok(!d.poort.redenen.some((r) => r.code === 'wacht-op-kantoor'), 'ter kennisname houdt de poort niet dicht');
  assert.deepEqual(zaken(wijzig(voor, 'weghalen', { eisId: e.id, redenSoort: 'fout-in-systeem' })), ['eis-weghalen']);
  assert.throws(() => wijzig(d, 'weghalen', { eisId: e.id }), code('eis-onbekend'));
});

test('§5 kern-eis weghalen: blijft staan tot akkoord, en niet twee keer aan te vragen', () => {
  const voor = begin(), e = kernEis(voor);
  const d = wijzig(voor, 'weghalen', { eisId: e.id });
  assert.equal(eisVan(d, e.id).status, 'gekozen');
  assert.equal(d.wijzigingen[0].status, 'wacht-op-kantoor');
  assert.deepEqual(zaken(d), ['eis-weghalen']);
  assert.throws(() => wijzig(d, 'weghalen', { eisId: e.id }), code('al-aangevraagd'));
});

test('§5 wettelijke eis weghalen: geweigerd', () => {
  const d = begin();
  assert.throws(() => wijzig(d, 'weghalen', { eisId: gekozen(d).find((e) => e.wettelijk).id }), code('eis-wettelijk'));
});

test('§5 niveau hoger: geldt meteen, niet naar het Kantoor', () => {
  const voor = begin('bag'), d = wijzig(voor, 'niveau', { naar: 3 });
  assert.equal(d.niveau.eis, 2);
  assert.equal(d.niveau.geldend, 3);
  assert.equal(d.wijzigingen[0].status, 'geldt');
  assert.notEqual(gekozen(d).length, gekozen(voor).length);
  assert.deepEqual(zaken(d), []);
  assert.throws(() => wijzig(voor, 'niveau', { naar: 2 }), code('niveau-ongeldig'));
  assert.throws(() => wijzig(voor, 'niveau', { naar: 1 }), code('niveau-ongeldig'));
});

test('§5 niveau lager: de eisen van de regels blijven gelden tot akkoord', () => {
  const voor = begin(), d = wijzig(voor, 'niveau', { naar: 2 });
  assert.equal(d.niveau.geldend, 3);
  assert.deepEqual(gekozen(d).map((e) => e.id), gekozen(voor).map((e) => e.id));
  assert.equal(d.wijzigingen[0].status, 'wacht-op-kantoor');
  assert.ok(d.niveau.meldingen.some((m) => m.code === 'verlaging-wacht-op-kantoor'));
  assert.deepEqual(zaken(d), ['niveau-verlagen']);
});

test('§5 intrekken: alsof de wijziging er niet was; niet meer na een besluit', () => {
  const voor = begin(), e = gewoneEis(voor);
  let d = wijzig(voor, 'weghalen', { eisId: e.id });
  d = wijzig(d, 'intrekken', { wijzigingId: 'w1' });
  assert.equal(eisVan(d, e.id).status, 'gekozen');
  assert.deepEqual(d.wijzigingen.map((w) => w.status), ['ingetrokken', 'geldt']);
  assert.throws(() => wijzig(d, 'intrekken', { wijzigingId: 'w1' }), code('wijziging-onbekend'));
  assert.throws(() => wijzig(d, 'intrekken', { wijzigingId: 'w2' }), code('wijziging-onbekend'));
  const v = stuur(null, wijzig(voor, 'toevoegen', { eis: NIEUWE_EIS }));
  const k = besluit(v.kantoor, zaak(v.kantoor, 'eis-toevoegen').id, 'goedgekeurd');
  assert.throws(() => wijzig(Kern.verwerkBesluiten(v.dossier, k, T(30)), 'intrekken', { wijzigingId: 'w1' }), code('al-besloten'));
});

test('akkoord op een lager niveau vervalt als de regels daarna strenger worden', () => {
  const v = stuur(null, wijzig(begin(), 'niveau', { naar: 2 }));
  const k = besluit(v.kantoor, zaak(v.kantoor, 'niveau-verlagen').id, 'goedgekeurd');
  let d = Kern.verwerkBesluiten(v.dossier, k, T(30));
  assert.equal(d.niveau.geldend, 2);
  d = Kern.wijzigInvoer(d, { gegevens: { levensgevaar: 'ja' } }, ambtenaar(31));
  assert.equal(d.niveau.eis, 4);
  assert.equal(d.niveau.geldend, 4, 'het akkoord gold voor niveau 3 naar 2, niet voor 4 naar 2');
  assert.ok(d.niveau.meldingen.some((m) => m.code === 'verlaging-vervallen'));
});

test('een eerder gekozen hoger niveau doet niets als de regels nog hoger worden, en blokkeert niet', () => {
  let d = wijzig(begin('bag'), 'niveau', { naar: 3 });
  d = Kern.wijzigInvoer(d, { gegevens: { levensgevaar: 'ja' } }, ambtenaar(2));
  assert.equal(d.niveau.geldend, d.niveau.eis);
  assert.ok(d.niveau.meldingen.some((m) => m.code === 'niveauwijziging-zonder-effect'));
  assert.ok(!d.poort.redenen.some((r) => r.code === 'wacht-op-kantoor'));
});

test('wijzigInvoer: een verlaging vraagt een reden; weet-ik-niet beantwoorden niet', () => {
  // Een zaaksysteem is in de tabel zelf al D3: pas een antwoord dat het niveau echt draagt, vraagt een reden.
  const d = Kern.wijzigInvoer(begin(), { gegevens: { levensgevaar: 'ja' } }, ambtenaar(1));
  assert.equal(Kern.wijzigInvoer(d, { gegevens: { identificatienummer: 'nee' } }, ambtenaar(1)).niveau.eis, 4, 'geen daling: geen reden nodig');
  assert.throws(() => Kern.wijzigInvoer(d, { gegevens: { levensgevaar: 'nee' } }, ambtenaar(1)), code('reden-verplicht'));
  assert.throws(() => Kern.wijzigInvoer(d, { tendersoort: 'ict-saas', gegevens: { levensgevaar: 'nee' } }, ambtenaar(1), 'kort'), code('reden-verplicht'));
  const met = Kern.wijzigInvoer(d, { gegevens: { levensgevaar: 'nee' } }, ambtenaar(1), 'Afgeschermde adressen staan hier niet in.');
  assert.ok(met.logboek.some((r) => r.actie === 'invoer-gewijzigd' && r.reden === 'Afgeschermde adressen staan hier niet in.'));
  const onbekend = Kern.beginDossier({ gegevens: { levensgevaar: 'weet-ik-niet' } }, ambtenaar(1));
  Kern.wijzigInvoer(onbekend, { tendersoort: 'ict-zaak', gegevens: { levensgevaar: 'nee' } }, ambtenaar(2));
});

test('wijzigInvoer: een hoger gekozen niveau telt niet mee bij de vraag of iets daalt', () => {
  const d = wijzig(begin('bag'), 'niveau', { naar: 4 });
  Kern.wijzigInvoer(d, { gegevens: { openbaar: 'nee' } }, ambtenaar(2));   // geen reden nodig: de matrix geeft hetzelfde
});

test('invoer: onbekende waarden en onbekende velden worden geweigerd', () => {
  const d = begin();
  for (const deel of [{ tendersoort: 'bestaat-niet' }, { gegevens: { onzin: 'ja' } }, { gegevens: { openbaar: 'misschien' } },
    { scope: { leveringsmodel: ['x'] } }, { scope: { applicaties: 0 } }, { tenderSoort: 'ict-zaak' }, { scope: { aantal: 1 } }]) {
    assert.throws(() => Kern.wijzigInvoer(d, deel, ambtenaar(1)), code('invoer-ongeldig'), JSON.stringify(deel));
  }
  assert.throws(() => Kern.beginDossier({}, { wie: '', rol: 'ambtenaar', wanneer: T(0) }), code('door-ongeldig'));
});

test('het logboek wordt alleen aangevuld en geen functie wijzigt haar argument', () => {
  // Elke aanroep via Kern krijgt bevroren argumenten (hulp-dossier.js); hier ook herbereken zelf.
  let d = begin();
  const stappen = [
    (x) => wijzig(x, 'weghalen', { eisId: gewoneEis(x).id }),
    (x) => wijzig(x, 'niveau', { naar: 2 }),
    (x) => wijzig(x, 'toevoegen', { eis: NIEUWE_EIS }),
    (x) => Kern.wijzigInvoer(x, { naam: 'Nieuwe naam' }, ambtenaar(4)),
    (x) => stuur(null, x).dossier,
  ];
  for (const stap of stappen) {
    const na = stap(d);
    assert.deepEqual(na.logboek.slice(0, d.logboek.length), d.logboek);
    assert.ok(na.logboek.length > d.logboek.length);
    d = na;
  }
  const opnieuw = herbereken(BUNDEL, REKEN, bevries(d));
  assert.equal(canoniek(opnieuw), canoniek(d), 'herberekenen van een kloppend dossier verandert niets');
});

test('herbereken met een andere bundel zet de versie en meldt het in het logboek', () => {
  const d = begin();
  const na = herbereken({ ...BUNDEL, versie: 'later' }, REKEN, bevries(d));
  assert.equal(na.bundel, 'later');
  assert.match(na.logboek.at(-1).tekst, /gegevensbundel later/);
});

test('bewaren en laden: dezelfde tekst, vaste sleutelvolgorde, en een fout noemt het veld', () => {
  const d = wijzig(wijzig(begin(), 'toevoegen', { eis: NIEUWE_EIS }), 'niveau', { naar: 2 });
  const t = Kern.bewaar(d);
  assert.equal(Kern.bewaar(Kern.laad(t)), t);
  assert.deepEqual(Kern.laad(t), d);
  assert.equal(Kern.bewaar(Object.fromEntries(Object.entries(d).reverse())), t);
  const kapot = (wijzigen) => { const x = JSON.parse(t); wijzigen(x); return JSON.stringify(x); };
  const veld = (tekst, pad) => assert.throws(() => Kern.laad(tekst), (e) => e.code === 'dossier-onleesbaar' && e.message.includes(pad), pad);
  veld(kapot((x) => { x.eisen[3].rechtmatigheid.status = 'ja'; }), 'eisen[3].rechtmatigheid.status');
  veld(kapot((x) => { delete x.invoer.scope; }), 'invoer.scope');
  veld(kapot((x) => { x.wijzigingen[0].eis.tekst = 'los'; }), 'wijzigingen[0].eis.tekst');
  veld(kapot((x) => { x.poort.mag = 'nee'; }), 'poort.mag');
  veld('[]', 'het hele dossier');
  veld('geen json', 'JSON');
  assert.throws(() => Kern.laad(kapot((x) => { x.vorm = 2; })), code('vorm-onbekend'));
});

test('na een nieuwe bundel: een weggehaalde eis die kern-eis of wettelijk werd, geldt weer', () => {
  const start = begin(), e = gewoneEis(start), d = wijzig(start, 'weghalen', { eisId: e.id });
  const met = (verander) => herbereken(BUNDEL, { ...REKEN, kiesEisen: (...a) => REKEN.kiesEisen(...a).map((x) => (x.id === e.id ? { ...x, ...verander } : x)) }, bevries(d));
  const kern = met({ regel: 'R-KERN' });
  assert.equal(eisVan(kern, e.id).status, 'gekozen');
  assert.equal(kern.wijzigingen[0].status, 'wacht-op-kantoor');
  const wet = met({ wettelijk: true });
  assert.equal(eisVan(wet, e.id).status, 'gekozen');
  assert.match(eisVan(wet, e.id).reden, /wettelijke minimumeis/);
});

test('strenger kiezen mag zonder reden; alles wat het geldende niveau niet verhoogt vraagt er een', () => {
  const d = wijzig(begin('bag'), 'niveau', { naar: 4, reden: '' });
  assert.equal(d.niveau.geldend, 4);
  assert.equal(d.wijzigingen[0].reden, '');
  assert.ok(d.niveau.stappen.at(-1).reden);
  assert.deepEqual(Kern.laad(Kern.bewaar(d)), d);
  assert.equal(wijzig(begin('bag'), 'niveau', { naar: 3, reden: '', redenSoort: undefined }).niveau.geldend, 3);
  assert.throws(() => wijzig(d, 'niveau', { naar: 3, reden: '' }), code('reden-verplicht'), 'van 4 naar 3 is lager, ook al is het boven de regels');
  assert.throws(() => wijzig(d, 'intrekken', { wijzigingId: 'w1', reden: '' }), code('reden-verplicht'));
});
