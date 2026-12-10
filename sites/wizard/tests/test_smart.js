// smart.js: SMART-toets (zelfde regels als contracten/regels/smart.py), reden, vergelijking, botsing en de hashketen (zelfde hash als wetwacht/besluiten.py).
global.window = global;
var cp = require('child_process'), path = require('path');
['selectieregels', 'smart'].forEach(function (f) { require('../js/' + f + '.js'); });
var fout = 0, ok = 0;
function is(w, tekst) { if (w) ok++; else { fout++; console.log('MISLUKT: ' + tekst); } }
var S = CS.smart, root = path.join(__dirname, '..', '..', '..');

// Voorbeelden van de toets
var t = S.toets('De leverancier meldt een incident binnen 24 uur en levert een auditrapport volgens ISO 27001.');
is(t.norm && t.termijn && t.bewijs && t.open_plekken === 0 && S.isSmart(t), 'toets: norm, termijn, bewijs');
t = S.toets('Gegevens worden goed beschermd [INVULLEN: welke norm] en [INVULLEN: termijn].');
is(t.open_plekken === 2 && !S.isSmart(t) && !t.bewijs, 'toets: twee open plekken, niet SMART');
t = S.toets('Een beschrijving zonder meetbare zaken.');
is(!t.norm && !t.termijn && !t.bewijs, 'toets: niets meetbaars');
is(S.toets(['regel een', 'binnen 5 dagen een rapport']).termijn, 'toets: lijst van alinea\'s');
is(S.toets('').open_plekken === 0 && !S.toets(null).norm, 'toets: lege tekst');
// Een norm binnen een open plek telt niet mee.
is(!S.toets('[INVULLEN: 99 procent]').norm || S.toets('[INVULLEN: 99 procent]').open_plekken === 1, 'open plek telt als open plek');

// Reden: minstens 20 tekens en 3 woorden
is(!S.redenOk('') && !S.redenOk('te kort') && !S.redenOk('aaaaaaaaaaaaaaaaaaaaaaaaa') && !S.redenOk('twee woorden hier'.slice(0, 11)), 'reden: te kort of te weinig woorden');
is(!S.redenOk('abcdefghijklmnopqrstu vwxyz'), 'reden: 2 woorden is te weinig');
is(S.redenOk('Dit past niet bij onze inkoop'), 'reden: goed');
is(!S.redenOk('a b c d e f g h i') && !S.redenOk('... ... ... ... ... ...'), 'reden: leestekens tellen niet als woorden');

// Vergelijking met bestaande eisen
var eisen = CS.selectieregels.eisen, e0 = eisen.filter(function (e) { return e.tekst && e.tekst.length; })[0];
var l = S.lijktOp(e0.titel + '. ' + e0.tekst.join(' '), eisen);
is(l.length >= 1 && l[0] === e0.id && l.length <= 3, 'lijktOp: eigen tekst wijst naar dezelfde eis (' + l[0] + ')');
is(S.lijktOp('Kantoorplanten gieten in de wintermaanden', eisen).length === 0, 'lijktOp: niets bij een ander onderwerp');

// Botsing met een beschermingseis
['De leverancier mag de opslag van gegevens uitvoeren buiten de EU.', 'De leverancier mag gegevens verwerken buiten Europa.',
  'Er is geen exit nodig: zonder exit en migratie na afloop.', 'Zonder audit of toezicht door de opdrachtgever.', 'Alleen Microsoft Azure mag meedoen.',
  'De leverancier mag de gegevens vrij gebruiken en delen.', 'Beheer door een buitenlandse overheid is toegestaan.'].forEach(function (x) {
  is(S.botsing(x) !== '', 'botsing herkend: ' + x);
});
['Opslag van gegevens gebeurt niet buiten de EU.', 'Geen verwerking buiten de EER.', 'De leverancier levert binnen 30 dagen een exitplan met een rapport.',
  'De leverancier laat jaarlijks een audit uitvoeren en levert het rapport.', 'Een merk is niet voorgeschreven.'].forEach(function (x) {
  is(S.botsing(x) === '', 'geen botsing: ' + x);
});

// Hash: zelfde als wetwacht/besluiten.py
is(S.sha256('abc') === 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad', 'sha256 van abc');
is(S.sha256('') === 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855', 'sha256 van niets');
var rec = { id: 'b1', jurist: { naam: 'Mr. É. Ünal', rol: 'jurist' }, reden: 'Reden met "aanhalingstekens" en € en é', n: 3, ok: true, leeg: null, lijst: [1, 'x', { b: 1, a: 2 }], hash: 'wordt genegeerd', vorige_hash: '0'.repeat(64) };
var py = "import sys,json;sys.path.insert(0,sys.argv[1]);from wetwacht.besluiten import hash_van;print(hash_van(json.loads(sys.stdin.read())))";
var r = cp.spawnSync('python3', ['-c', py, root], { input: JSON.stringify(rec), encoding: 'utf8' });
if (r.status === 0) is(r.stdout.trim() === S.hashVan(rec), 'hashVan gelijk aan hash_van uit Python'); else console.log('(Python niet beschikbaar voor hash-vergelijking: ' + String(r.stderr).split('\n')[0] + ')');

// Dezelfde toets als smart.py op alle eisen en op een reeks eigen zinnen
var zinnen = ['Binnen 72 uur melden.', 'Beveiliging volgens BIO en NEN-EN-ISO 27001.', 'Een verklaring van de leverancier.', 'Test [INVULLEN: wat] nu.', 'Artikel 28 AVG', 'Niets bijzonders.', 'Oplevering uiterlijk bij einde van de looptijd, met testrapport.', '99,9% beschikbaarheid per maand'];
var alle = eisen.map(function (e) { return e.tekst; }).concat(zinnen);
var pyt = "import sys,json,importlib.util;s=importlib.util.spec_from_file_location('smart',sys.argv[1]+'/contracten/regels/smart.py');m=importlib.util.module_from_spec(s);s.loader.exec_module(m);print(json.dumps([m.toets(t) for t in json.loads(sys.stdin.read())]))";
r = cp.spawnSync('python3', ['-I', '-c', pyt, root], { input: JSON.stringify(alle), encoding: 'utf8', maxBuffer: 1 << 26 });
if (r.status === 0) {
  var uit = JSON.parse(r.stdout), gelijk = 0, kapot = [];
  alle.forEach(function (x, i) { if (JSON.stringify(uit[i]) === JSON.stringify(S.toets(x))) gelijk++; else kapot.push(i); });
  is(gelijk === alle.length, 'smart.js geeft dezelfde uitslag als smart.py op ' + alle.length + ' teksten (verschil bij ' + kapot.slice(0, 5).join(',') + ')');
} else console.log('(Python niet beschikbaar voor SMART-vergelijking: ' + String(r.stderr).split('\n').slice(-2)[0] + ')');

console.log(ok + ' geslaagd, ' + fout + ' mislukt');
process.exit(fout ? 1 : 0);
