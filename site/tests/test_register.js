'use strict';
// Verantwoordingsregister (bonus C6): js/register.js.
var assert = require('assert');
var path = require('path');
['hulp', 'selectieregels', 'selectie', 'kantoor', 'register'].forEach(function (f) { require(path.join(__dirname, '..', 'js', f + '.js')); });
var CS = globalThis.CS, R = CS.register, K = CS.kantoor, S = CS.selectie;
var n = 0;
function test(naam, f) { f(); n++; console.log('ok: ' + naam); }
var NU = '2026-12-10T09:00:00Z';

function casus(org, tender, niveau, voorstel, kantoor) {
  var r = S.selecteer({ niveau: niveau, tender: [tender] });
  r.niveau = niveau;
  return R.maak({ context: { organisatie: org, tendersoort: tender, sealNiveau: niveau }, profiel: { niveau: niveau, voorstel: voorstel, onderbouwing: voorstel > niveau ? 'Alleen openbare gegevens.' : '' },
    eisen: S.exportRijen(r, { kantoor: kantoor }), kantoor: kantoor, kantoorStatus: { eisen: {}, terugkoppelingen: {} }, nu: NU });
}

var r1 = S.selecteer({ niveau: 3, tender: ['ict-saas'] });
var eerste = r1.gekozen.filter(function (e) { return !e.wettelijk_altijd; })[0];
var w = K.weghalen([], { eisId: eerste.id, titel: eerste.titel, keuze: 'tender', toelichting: 'Leverancier levert geen broncode; exit via export.', context: {} }, { nu: NU }).wachtrij;
var a = casus('Gemeente Test', 'ict-saas', 3, 3, w);
var b = casus('Gemeente Test', 'fac-catering', 0, 1, []);

test('elk register heeft precies één profielbesluit', function () {
  [a, b].forEach(function (reg) {
    assert.strictEqual(reg.tenders[0].records.filter(function (x) { return x.soort === 'profielbesluit'; }).length, 1);
  });
});
test('elke gekozen eis staat als maatregel met bron in het register', function () {
  var m = a.tenders[0].records.filter(function (x) { return x.soort === 'maatregel'; });
  assert.ok(m.length > 10);
  assert.ok(m.every(function (x) { return x.eisId && 'bron' in x; }));
  assert.ok(!m.some(function (x) { return x.eisId === eerste.id; }), 'weggehaalde eis is geen maatregel meer');
});
test('weggehaalde eis geeft een uitzondering en een voorgesteld restrisico', function () {
  var rec = a.tenders[0].records;
  var u = rec.filter(function (x) { return x.soort === 'uitzondering'; });
  var rr = rec.filter(function (x) { return x.soort === 'restrisico'; });
  assert.strictEqual(u.length, 1); assert.strictEqual(u[0].wijziging, '-'); assert.ok(/Alleen voor deze tender/.test(u[0].reden));
  assert.strictEqual(rr.length, 1); assert.strictEqual(rr[0].status, 'voorgesteld');
});
test('restrisico wordt geaccepteerd zodra het Kantoor goedkeurt', function () {
  var x = w[0], st = { eisen: {}, terugkoppelingen: {} };
  st.terugkoppelingen[K.terugkoppelingId(x)] = { status: 'goedgekeurd' };
  var reg = R.maak({ context: { organisatie: 'G', tendersoort: 't' }, profiel: { niveau: 3 }, eisen: [], kantoor: w, kantoorStatus: st, nu: NU });
  var rr = reg.tenders[0].records.filter(function (y) { return y.soort === 'restrisico'; })[0];
  assert.strictEqual(rr.status, 'geaccepteerd');
  assert.strictEqual(R.rapportages(reg).bestuur.geaccepteerdeRestrisicos.length, 1);
});
test('lager niveau dan voorstel is een restrisico met onderbouwing', function () {
  var rr = b.tenders[0].records.filter(function (x) { return x.id === 'restrisico-niveau'; })[0];
  assert.ok(rr); assert.strictEqual(rr.status, 'geaccepteerd'); assert.ok(/openbare/.test(rr.reden));
});
test('samenvoegen: twee tenders in één register, dezelfde tender wordt vervangen', function () {
  var reg = R.samenvoegen(R.samenvoegen(null, a), b);
  assert.strictEqual(reg.tenders.length, 2);
  reg = R.samenvoegen(reg, casus('Gemeente Test', 'ict-saas', 3, 3, []));
  assert.strictEqual(reg.tenders.length, 2);
  assert.ok(!reg.tenders.some(function (t) { return t.records.some(function (x) { return x.soort === 'uitzondering'; }); }));
});
test('één register voedt alle vijf overzichten zonder dubbele invoer', function () {
  var reg = R.samenvoegen(a, b), rap = R.rapportages(reg);
  ['bestuur', 'cbw-nis2', 'wwke', 'rijkscloud', 'avg'].forEach(function (k) { assert.ok(rap[k], k); });
  assert.strictEqual(rap.bestuur.tenders, 2);
  assert.strictEqual(rap.bestuur.aantallen.profielbesluiten, 2);
  assert.ok(rap.avg.aantallen.maatregelen > 0, 'AVG krijgt maatregelen');
  assert.ok(rap.rijkscloud.aantallen.maatregelen > 0, 'Rijkscloud krijgt maatregelen');
  assert.strictEqual(rap.bestuur.openBijKantoor.length, 2, 'uitzondering en restrisico liggen open');
  // Elke verwijzing wijst naar een bestaand record.
  var ids = {};
  reg.tenders.forEach(function (t) { t.records.forEach(function (x) { ids[t.sleutel + '#' + x.id] = true; }); });
  Object.keys(rap).forEach(function (k) { (rap[k].records || []).forEach(function (v) { assert.ok(ids[v.tender + '#' + v.record]); }); });
});
test('kaders volgen vaste trefwoorden in de bron', function () {
  assert.deepStrictEqual(R.kadersVan('AVG art. 28 lid 3', ''), ['avg']);
  assert.ok(R.kadersVan('EU Cloud Sovereignty Framework, SEAL-3', '').indexOf('rijkscloud') >= 0);
  assert.deepStrictEqual(R.kadersVan('', 'Catering op locatie'), []);
});
test('export is geldige JSON met rapportages en de waarschuwing', function () {
  var j = JSON.parse(R.exportJson(R.samenvoegen(a, b)));
  assert.strictEqual(j.soort, 'verantwoordingsregister');
  assert.ok(j.rapportages.bestuur && /geen juridisch advies/.test(j.let_op));
});
console.log(n + ' tests geslaagd');
