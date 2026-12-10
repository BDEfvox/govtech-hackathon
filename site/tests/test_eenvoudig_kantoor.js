// Werkpakket B: status per eis, besluiten van het Kantoor inlezen, versie, open vragen, weglatingen, aanvraag v2, definitief maken, docx uit het rapport.
global.window = global;
['organisaties', 'tendersoorten', 'herkenning', 'matrix-regels', 'matrix', 'selectieregels', 'selectie', 'register', 'bijlagen-data', 'smart', 'docx', 'eenvoudig']
  .forEach(function (f) { require('../js/' + f + '.js'); });
var T = CS.eenvoudig._test, fout = 0, ok = 0, cp = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
function is(w, tekst) { if (w) ok++; else { fout++; console.log('MISLUKT: ' + tekst); } }
function nieuweStaat(x) {
  var s = { stap: 4, org: T.VOORBEELD.org, naam: T.VOORBEELD.naam, richtlijnen: T.VOORBEELD.richtlijnen, bestand: '', tender: '', tenderHand: false, gegevens: {}, gegevensHand: false, niveauOk: false,
    afwijking: null, weg: {}, toe: [], aftekenaar: 'A. Jansen', functie: 'inkoper', antwoorden: {}, besluiten: [], besluitVersie: 0, besluitDemo: false, eisensetVersie: null, aanvraagId: '', puntIds: {}, puntTeller: 0, uidTeller: 0, kleur: '', definitief: false };
  Object.keys(x || {}).forEach(function (k) { s[k] = x[k]; }); T.S = s; return s;
}
// Een besluitenbestand met een geldige hashketen, zoals het Kantoor het maakt.
function bestand(besluiten, o) {
  o = o || {}; var vorige = '0'.repeat(64);
  var lijst = besluiten.map(function (b, i) {
    var r = Object.assign({ id: 'b' + (i + 1), tijdstip: '2026-12-1' + i + 'T10:00:00Z', jurist: { naam: 'Mr. J. de Vries', rol: 'jurist' }, bereik: 'iedereen', besluit: 'goedgekeurd', reden: 'Getoetst aan de wet.' }, b);
    r.vorige_hash = vorige; r.hash = CS.smart.hashVan(r); vorige = r.hash; return r;
  });
  return { soort: 'kantoor-besluiten', versie: o.versie || 2, datum: '2026-12-12', demo: !!o.demo, besluiten: lijst };
}
var kopie = function (x) { return JSON.parse(JSON.stringify(x)); };

// ---- 1. Zonder besluit is elke eis een concept (en zonder CS.eisenStatus ook)
delete CS.eisenStatus; nieuweStaat();
var l = T.eisenlijst(), n0 = l.eisen.length;
is(l.eisen.every(function (e) { return e.status.status === 'concept'; }), 'zonder database: elke eis is concept');
var tl = T.telling(l);
is(tl.ongetoetst === n0 && tl.goedgekeurd === 0, 'telling: alles ongetoetst');
var html = T.rapportHtml(false);
is((html.match(/\[Concept\]/g) || []).length === n0, 'rapport: status [Concept] bij elke eis (' + n0 + ')');
is(/nog niet door het Kantoor getoetst/.test(html) && html.indexOf(n0 + ' van de ' + n0 + ' eisen') > 0, 'rapport noemt hoeveel eisen niet getoetst zijn');
is(T.rapportStatus() === 'Concept' && />Concept<\/span>/.test(html) && !/>Definitief</.test(html), 'rapport draagt het woord Concept');
is(!/>Demo</.test(html), 'geen demogegevens, geen Demo-stempel');   // de regel onderaan (nagebouwd sjabloon) staat er altijd

// ---- 2. Database: goedgekeurd telt alleen met naam en rol van de goedkeurder
var id1 = l.eisen[0].id, id2 = l.eisen[1].id, id3 = l.eisen[2].id;
CS.eisenStatus = { versie: 3, datum: '2026-12-10', demo: false, eisen: {}, extra: [] };
CS.eisenStatus.eisen[id1] = { status: 'goedgekeurd', goedkeurder: { naam: 'Mr. A', rol: 'jurist' }, datum: '2026-12-11' };
CS.eisenStatus.eisen[id2] = { status: 'goedgekeurd', goedkeurder: null, datum: null };       // zonder besluit: geen goedgekeurd
CS.eisenStatus.eisen[id3] = { status: 'in_herziening', goedkeurder: null };
is(T.eisStatus(id1).status === 'goedgekeurd' && /Goedgekeurd door het Kantoor/.test(T.statusTekst(T.eisStatus(id1))), 'database: goedgekeurd met goedkeurder');
is(T.eisStatus(id2).status === 'concept', 'database: goedgekeurd zonder naam en rol is concept');
is(T.eisStatus(id3).status === 'in_herziening' && T.eisStatus('bestaat-niet').status === 'concept', 'database: in herziening en onbekende eis');
CS.eisenStatus.eisen[id1].status = 'verzonnen';
is(T.eisStatus(id1).status === 'concept', 'database: onbekende status is concept');
CS.eisenStatus.eisen[id1].status = 'goedgekeurd';
CS.eisenStatus.demo = true;
is(T.isDemo() && /\(demo\)/.test(T.statusTekst(T.eisStatus(id1))) && />Demo</.test(T.rapportHtml(false)), 'demo: "demo" in status en rapport');
CS.eisenStatus.demo = false;
is(T.eisensetNieuwer() === false, 'versie: nog niet nieuwer');
T.S.eisensetVersie = 1;
is(T.eisensetNieuwer() && T.huidigeVersie() === 3 && T.blokkades().some(function (b) { return /nieuwer/.test(b); }), 'versie: eisenset nieuwer dan waarmee de tender is gemaakt, blokkeert definitief');
T.S.eisensetVersie = 3;

// ---- 3. Besluiten inlezen
nieuweStaat({ eisensetVersie: 1 }); delete CS.eisenStatus;
var goed = bestand([{ type: 'eis-status', eisId: id1, bereik: 'iedereen' }, { type: 'eis-status', eisId: id2, bereik: 'iedereen', besluit: 'afgekeurd', reden: 'Past niet meer bij de wet.' }], { versie: 5, demo: true });
var u = T.neemBesluitenOp(kopie(goed));
is(u.gelezen === 2 && !u.fout && T.S.besluitVersie === 5 && T.S.besluitDemo, 'besluiten: 2 gelezen, versie 5, demo onthouden');
is(T.eisStatus(id1).status === 'goedgekeurd' && T.eisStatus(id1).goedkeurder.naam === 'Mr. J. de Vries' && T.eisStatus(id1).demo, 'besluit legt status over de ingebakken stand');
is(T.eisStatus(id2).status === 'afgekeurd' && T.eisStatus(id2).reden === 'Past niet meer bij de wet.', 'afkeuring: reden van de jurist is bij de eis te zien');
is(T.rapportHtml(false).indexOf('Reden van het Kantoor: Past niet meer bij de wet.') > 0, 'rapport toont de reden van een afgekeurde eis');
is(T.eisensetNieuwer() && T.huidigeVersie() === 5, 'ingelezen besluiten maken de eisenset nieuwer');
is(T.neemBesluitenOp(kopie(goed)).gelezen === 0, 'zelfde bestand nog eens: geen dubbele besluiten');
is(T.S.besluiten.length === 2, 'geen dubbelen opgeslagen');

// Geweigerd
function weiger(wijzig, verwacht) {
  var b = bestand([{ type: 'eis-status', eisId: id1 }]); wijzig(b.besluiten[0]);
  var r = b.besluiten[0]; r.hash = CS.smart.hashVan(r);      // hash opnieuw, zodat alleen de inhoud fout is
  nieuweStaat(); var uit = T.neemBesluitenOp(b);
  is(uit.gelezen === 0 && uit.geweigerd.length === 1 && T.S.besluiten.length === 0, 'geweigerd: ' + verwacht + ' (' + JSON.stringify(uit.geweigerd) + ')');
}
weiger(function (r) { r.jurist.rol = 'inkoper'; }, 'rol geen jurist');
weiger(function (r) { r.jurist.naam = 'Claude AI'; }, 'naam lijkt op een AI');
weiger(function (r) { r.jurist.naam = ' '; }, 'naam leeg');
weiger(function (r) { r.reden = ''; }, 'reden leeg');
weiger(function (r) { r.besluit = 'misschien'; }, 'onbekend besluit');
weiger(function (r) { r.bereik = 'wereld'; }, 'onbekend bereik');
weiger(function (r) { r.type = 'weghalen'; }, 'punt zonder aanvraag');
nieuweStaat();
var kapot = bestand([{ type: 'eis-status', eisId: id1 }, { type: 'eis-status', eisId: id2 }]); kapot.besluiten[0].reden = 'Achteraf aangepast';
is(T.neemBesluitenOp(kapot).fout && T.S.besluiten.length === 0, 'geknoeid besluit: hele bestand geweigerd (hash)');
var keten = bestand([{ type: 'eis-status', eisId: id1 }, { type: 'eis-status', eisId: id2 }]); keten.besluiten[1].vorige_hash = '1'.repeat(64); keten.besluiten[1].hash = CS.smart.hashVan(keten.besluiten[1]);
is(T.neemBesluitenOp(keten).fout && T.S.besluiten.length === 0, 'verbroken keten: hele bestand geweigerd');
var zonderHash = bestand([{ type: 'eis-status', eisId: id1 }]); delete zonderHash.besluiten[0].hash;
is(T.neemBesluitenOp(zonderHash).fout, 'besluit zonder hash geweigerd');
is(T.neemBesluitenOp({ soort: 'iets-anders' }).fout && T.neemBesluitenOp(null).fout && T.neemBesluitenOp({ soort: 'kantoor-besluiten' }).fout, 'geen besluitenbestand');

// Bereik tender geldt alleen voor de eigen aanvraag
nieuweStaat({ aanvraagId: 'Org|2026-12-01T10:00:00Z' });
T.neemBesluitenOp(bestand([{ type: 'eis-status', eisId: id1, bereik: 'tender', aanvraagId: 'Org|2026-12-01T10:00:00Z' }, { type: 'eis-status', eisId: id2, bereik: 'tender', aanvraagId: 'Anders|2026-01-01' }]));
is(T.eisStatus(id1).status === 'goedgekeurd' && T.eisStatus(id1).tender && /voor deze tender/.test(T.statusTekst(T.eisStatus(id1))), 'bereik tender: eigen aanvraag telt, "goedgekeurd voor deze tender"');
is(T.eisStatus(id2).status === 'concept', 'bereik tender van een andere aanvraag telt niet');

// ---- 4. Aanvraag versie 2
nieuweStaat({ eisensetVersie: 4 });
var l4 = T.eisenlijst(), weg = l4.eisen.filter(function (e) { return !e.wettelijk && !e.kern; })[0];
T.S.weg[weg.id] = { reden: 'Past niet bij deze inkoop van ons zaaksysteem.', soort: 'tender' };
T.S.toe.push({ titel: 'Eigen eis', tekst: 'Binnen 5 dagen een rapport.', reden: 'Nodig voor onze eigen processen.', soort: 'systeem', smart: { norm: true, termijn: true, bewijs: true, open_plekken: 0 }, lijktOp: ['x'] });
var v = T.voorstel(); T.S.afwijking = { naar: 2, reden: 'Gegevens zijn minder gevoelig dan gedacht.', soort: 'tender' };
var a = T.aanvraag('2026-12-12T09:00:00.000Z');
is(a.soort === 'kantoor-aanvraag' && a.versie === 2 && a.id === T.S.org + '|2026-12-12T09:00:00.000Z' && a.eisenset_versie === 4, 'aanvraag: soort, versie 2, id <organisatie>|<tijdstip>, eisenset_versie');
is(a.organisatie && a.inkoop && a.tendersoort === 'ict-zaak' && Array.isArray(a.gegevens) && a.voorstel.eis === v.eis && 'K' in a.voorstel && 'D' in a.voorstel && 'streef' in a.voorstel, 'aanvraag: velden van het formaat');
is(a.aanvrager.naam === 'A. Jansen' && a.aanvrager.functie === 'inkoper', 'aanvraag: aanvrager');
var p = a.punten;
is(p.length === 3 && p.map(function (x) { return x.type; }).join() === 'niveau,weghalen,toevoegen', 'aanvraag: drie punten (' + p.map(function (x) { return x.type; }).join() + ')');
is(p.every(function (x) { return /^p\d+$/.test(x.id) && x.reden && (x.bereik === 'tender' || x.bereik === 'iedereen'); }), 'aanvraag: punten met id, reden en bereik');
var pw = p.filter(function (x) { return x.type === 'weghalen'; })[0], pt = p.filter(function (x) { return x.type === 'toevoegen'; })[0], pn = p.filter(function (x) { return x.type === 'niveau'; })[0];
is(pw.eisId === weg.id && pw.titel === weg.titel && pw.bereik === 'tender', 'aanvraag: weghalen met eisId, titel en bereik tender');
is(pt.nieuweEis.titel === 'Eigen eis' && pt.nieuweEis.tekst && pt.smart.norm === true && pt.lijktOp[0] === 'x' && pt.bereik === 'iedereen', 'aanvraag: toevoegen met nieuweEis, smart, lijktOp en bereik iedereen (fout in het systeem)');
is(pn.van === v.eis && pn.naar === 2 && pn.bereik === 'tender', 'aanvraag: niveau van en naar');
var ids = p.map(function (x) { return x.id; }).join();
var a2 = T.aanvraag('2026-12-13T09:00:00.000Z');
is(a2.id === a.id && a2.punten.map(function (x) { return x.id; }).join() === ids, 'aanvraag: id en puntnummers blijven gelijk bij opnieuw maken');
is(JSON.parse(JSON.stringify(a)).soort === 'kantoor-aanvraag', 'aanvraag is JSON');

// ---- 5. Besluiten op eigen punten
var pid = function (type) { return a.punten.filter(function (x) { return x.type === type; })[0].id; };
var b5 = function (list) { T.neemBesluitenOp(bestand(list.map(function (x) { return Object.assign({ aanvraagId: a.id }, x); }))); };
b5([{ type: 'weghalen', puntId: pid('weghalen'), eisId: weg.id, besluit: 'afgekeurd', reden: 'Deze eis is nodig voor de wet.' },
    { type: 'toevoegen', puntId: pid('toevoegen'), besluit: 'afgekeurd', reden: 'Dubbel met een bestaande eis.', bereik: 'iedereen' },
    { type: 'niveau', puntId: pid('niveau'), besluit: 'afgekeurd', reden: 'Er zijn wel gevoelige gegevens.' }]);
var l5 = T.eisenlijst();
is(l5.eisen.some(function (e) { return e.id === weg.id && !e.afwijking && e.afgekeurdWeg; }) && l5.eisen.length === n0 - 0, 'afgekeurd weghalen: eis blijft in het contract');
is(l5.afgewezen.length === 1 && l5.toe.length === 0, 'afgekeurd toevoegen: eis valt uit de lijst en staat bij afgewezen');
is(T.niveau().eis === v.eis, 'afgekeurd verlagen: niveau blijft het voorstel');
is(T.bijKantoor().length === 0 && T.besloten().length === 3, 'afgesloten punten liggen niet meer bij het Kantoor, wel bij besloten');
var h5 = T.rapportHtml(false);
is(h5.indexOf('Afgekeurd door Mr. J. de Vries, jurist. Reden: Deze eis is nodig voor de wet.') > 0 && h5.indexOf('Er zijn wel gevoelige gegevens.') > 0, 'rapport toont de afkeurreden van de jurist');
// Goedgekeurd
nieuweStaat({ aanvraagId: a.id, puntIds: { ['weg:' + weg.id]: 'p1', niveau: 'p2' }, weg: {}, afwijking: { naar: 2, reden: 'Gegevens zijn minder gevoelig dan gedacht.', soort: 'tender' } });
T.S.weg[weg.id] = { reden: 'Past niet bij deze inkoop van ons zaaksysteem.', soort: 'tender' };
T.S.puntTeller = 2;
var voor = T.eisenlijst().eisen.length;
b5([{ type: 'weghalen', puntId: 'p1', eisId: weg.id, besluit: 'goedgekeurd', reden: 'Past inderdaad niet.' }, { type: 'niveau', puntId: 'p2', besluit: 'goedgekeurd', reden: 'Onderbouwd en akkoord.' }]);
is(T.niveau().eis === 2, 'goedgekeurd verlagen: niveau 2 geldt (minimaal 2)');
is(T.eisenlijst().weg.some(function (e) { return e.id === weg.id; }) && T.bijKantoor().length === 0, 'goedgekeurd weghalen: eis weg en niets meer bij het Kantoor');
// Toevoegen goedgekeurd
nieuweStaat({ aanvraagId: 'A|1', puntIds: { 'toe:e1': 'p1' }, uidTeller: 1, toe: [{ uid: 'e1', titel: 'Eigen eis', tekst: 'x', reden: 'reden genoeg hier', soort: 'tender' }] });
T.neemBesluitenOp(bestand([{ type: 'toevoegen', puntId: 'p1', aanvraagId: 'A|1', bereik: 'tender', besluit: 'goedgekeurd', reden: 'Akkoord voor deze tender.' }]));
var tt = T.eisenlijst().toe[0];
is(tt && tt.status.status === 'goedgekeurd' && tt.status.tender && T.bijKantoor().length === 0, 'goedgekeurd toevoegen: voor deze tender goedgekeurd');
// Besluit "iedereen" met een nieuwe eis van iemand anders komt in de lijst
nieuweStaat();
var voorX = T.eisenlijst().eisen.length;
T.neemBesluitenOp(bestand([{ type: 'toevoegen', puntId: 'p9', aanvraagId: 'Ander|2026', bereik: 'iedereen', nieuweEis: { id: 'kantoor-001', titel: 'Nieuwe kantooreis', tekst: ['Doe dit binnen 5 dagen.'], hoofdstuk: 'Algemeen', niveaus: [2, 3, 4], tendersoorten: [], bron: 'test' } }]));
var lx = T.eisenlijst();
is(lx.eisen.length === voorX + 1 && lx.eisen.filter(function (e) { return e.id === 'kantoor-001'; })[0].status.status === 'goedgekeurd', 'nieuwe eis van het Kantoor voor iedereen komt in het contract als goedgekeurd');

// ---- 6. Open vragen: ja, nee, weet niet
nieuweStaat();
var l6 = T.eisenlijst(), q = l6.vragen;
is(q.length >= 2 && q.every(function (x) { return x.vraag && x.titels.length && !x.antwoord; }), 'open vragen komen uit de selectie (' + q.map(function (x) { return x.id; }).join() + ')');
is(T.blokkades().some(function (b) { return /onbekend|onbeantwoord/.test(b); }), 'onbeantwoord blokkeert definitief');
var vid = q[0].id, n6 = l6.eisen.length;
T.S.antwoorden[vid] = 'ja';
var l6a = T.eisenlijst();
is(l6a.eisen.length === n6 && l6a.vragen.filter(function (x) { return x.id === vid; })[0].antwoord === 'ja' && l6a.eisen.every(function (e) { return e.openVraag !== vid; }), 'antwoord ja: eis blijft, vraag blijft zichtbaar met antwoord');
T.S.antwoorden[vid] = 'nee';
var l6b = T.eisenlijst();
is(l6b.eisen.length < n6 && l6b.afval.some(function (x) { return x.groep === 'voorwaarde' && /beantwoord met nee/.test(x.reden); }), 'antwoord nee: eis valt weg, met reden bij de weglatingen');
is(T.weggelaten(l6b).some(function (g) { return g.id === 'voorwaarde'; }), 'weglatingen kent de groep wettelijke voorwaarde');
T.S.antwoorden[vid] = 'onbekend';
is(T.eisenlijst().eisen.length === n6 && T.eisenlijst().vragen[0].antwoord === 'onbekend', 'antwoord weet niet: eis blijft staan');
is(/Antwoord: Weet niet/.test(T.rapportHtml(false)) && /Vragen over uw organisatie/.test(T.rapportHtml(false)), 'rapport toont de vragen met antwoord');

// ---- 7. Niet in uw contract en waarom
nieuweStaat();
var l7 = T.eisenlijst(), alleId = {};
l7.eisen.forEach(function (e) { alleId[e.id] = 1; }); l7.afval.forEach(function (x) { alleId[x.titel] = 1; });
is(l7.eisen.length + l7.afval.length === CS.selectieregels.eisen.length, 'elke eis is in het contract of weggelaten: ' + l7.eisen.length + ' + ' + l7.afval.length + ' = ' + CS.selectieregels.eisen.length);
is(l7.afval.every(function (x) { return x.reden && x.titel; }), 'elke weglating heeft een reden');
var wl = T.weggelaten(l7);
is(wl.length >= 2 && wl.reduce(function (s, g) { return s + g.items.length; }, 0) === l7.afval.length, 'weglatingen gegroepeerd: ' + wl.map(function (g) { return g.id + ':' + g.items.length; }).join(' '));
var h7 = T.rapportHtml(false);
is(/<details class="r-weglaat"><summary>Niet in uw contract en waarom \(\d+\)/.test(h7) && h7.indexOf('<details class="r-weglaat" open') < 0, 'rapport: weglatingen ingeklapt');
T.S.weg[weg.id] = { reden: 'Past niet bij deze inkoop van ons zaaksysteem.', soort: 'tender' };
is(T.weggelaten(T.eisenlijst()).some(function (g) { return g.id === 'weggehaald' && g.items[0].reden === 'Past niet bij deze inkoop van ons zaaksysteem.'; }), 'door u weggehaalde eis staat bij de weglatingen met uw reden');

// ---- 8. Wettelijke ondergrens en kern-eis blijven werken
nieuweStaat();
var l8 = T.eisenlijst(), wet = l8.eisen.filter(function (e) { return e.wettelijk; })[0], kern = l8.eisen.filter(function (e) { return e.kern && !e.wettelijk; })[0];
T.S.weg[wet.id] = { reden: 'Wij willen dit niet meer doen.', soort: 'tender' };
is(T.eisenlijst().eisen.length === l8.eisen.length && T.bijKantoor().length === 0, 'wettelijke eis kan niet weg');
T.S.weg[kern.id] = { reden: 'Wij willen dit niet meer doen.', soort: 'tender' };
var l8b = T.eisenlijst();
is(l8b.eisen.some(function (e) { return e.id === kern.id && e.wachtKantoor; }) && l8b.eisen.length === l8.eisen.length && T.bijKantoor().length === 1, 'kern-eis blijft tot het Kantoor akkoord is');
T.S.aanvraagId = 'X|1'; T.S.puntIds['weg:' + kern.id] = 'p1';
T.neemBesluitenOp(bestand([{ type: 'weghalen', puntId: 'p1', aanvraagId: 'X|1', eisId: kern.id, bereik: 'tender', besluit: 'goedgekeurd', reden: 'Akkoord.' }]));
is(T.eisenlijst().eisen.length === l8.eisen.length - 1, 'kern-eis gaat weg na akkoord van het Kantoor');
// Wettelijk altijd, ook als het Kantoor weghalen zou goedkeuren
T.S.puntIds['weg:' + wet.id] = 'p2';
T.neemBesluitenOp(bestand([{ type: 'weghalen', puntId: 'p2', aanvraagId: 'X|1', eisId: wet.id, bereik: 'tender', besluit: 'goedgekeurd', reden: 'Akkoord.' }]));
is(T.eisenlijst().eisen.some(function (e) { return e.id === wet.id; }), 'wettelijke eis blijft ook na een goedkeuring van weghalen');

// ---- 9. Definitief maken
nieuweStaat(); delete CS.eisenStatus;
var l9 = T.eisenlijst();
CS.eisenStatus = { versie: 1, demo: false, eisen: {}, extra: [] };
l9.eisen.forEach(function (e) { CS.eisenStatus.eisen[e.id] = { status: 'goedgekeurd', goedkeurder: { naam: 'Mr. A', rol: 'jurist' }, datum: '2026-12-11' }; });
T.S.eisensetVersie = 1;
l9.vragen.forEach(function (x) { T.S.antwoorden[x.id] = 'ja'; });
is(T.voorstel().twijfel ? true : T.blokkades().length === 0, 'alles goedgekeurd, niets bij het Kantoor, niets onbekend: definitief kan (' + T.blokkades().join(' ') + ')');
T.S.definitief = true;
is(T.rapportStatus() === 'Definitief' && />Definitief</.test(T.rapportHtml(false)) && !/\[Concept\]/.test(T.rapportHtml(false)), 'rapport is definitief');
delete CS.eisenStatus.eisen[l9.eisen[0].id];
is(T.rapportStatus() === 'Concept' && T.blokkades().length === 1, 'een enkele niet goedgekeurde eis maakt het weer concept');
CS.eisenStatus.eisen[l9.eisen[0].id] = { status: 'goedgekeurd', goedkeurder: { naam: 'Mr. A', rol: 'jurist' } };
T.S.weg[l9.eisen.filter(function (e) { return !e.wettelijk && !e.kern; })[0].id] = { reden: 'Wij willen dit niet meer doen.', soort: 'tender' };
is(T.rapportStatus() === 'Concept' && T.blokkades().some(function (b) { return /bij het Kantoor/.test(b); }), 'een punt bij het Kantoor houdt het rapport concept');
T.S.weg = {}; T.S.antwoorden[l9.vragen[0].id] = 'onbekend';
is(T.rapportStatus() === 'Concept', 'iets onbekend houdt het rapport concept');
T.S.antwoorden[l9.vragen[0].id] = 'ja'; CS.eisenStatus.eisen[l9.eisen[1].id].status = 'afgekeurd';
is(T.rapportStatus() === 'Concept' && T.telling(T.eisenlijst()).afgekeurd === 1, 'een afgekeurde eis houdt het rapport concept');
CS.eisenStatus.eisen[l9.eisen[1].id].status = 'goedgekeurd';
T.S.weg = {}; T.S.toe = [{ uid: 'e1', titel: 'Eigen', tekst: 'x', reden: 'reden genoeg hier' }];
is(T.rapportStatus() === 'Concept', 'een eigen toegevoegde eis die nog niet is goedgekeurd houdt het concept');
delete CS.eisenStatus;

// ---- 10. Nieuwe eis getoetst
nieuweStaat();
var t1 = T.toetsNieuweEis('Meldplicht', 'De leverancier meldt een datalek binnen 24 uur en levert een rapport volgens ISO 27001.');
is(!t1.fout && t1.smart.norm && t1.smart.bewijs && Array.isArray(t1.lijktOp), 'nieuwe eis in orde');
is(/meetbaar/.test(T.toetsNieuweEis('Mooi', 'De leverancier doet zijn best.').fout || ''), 'nieuwe eis zonder meetbare norm of bewijsmiddel geweigerd');
is(/Vul eerst/.test(T.toetsNieuweEis('Open', 'Binnen [INVULLEN: termijn] een rapport leveren.').fout || ''), 'nieuwe eis met open plek geweigerd');
is(/kan niet worden toegevoegd/.test(T.toetsNieuweEis('Opslag', 'De leverancier mag de opslag van gegevens uitvoeren buiten de EU, met een rapport.').fout || ''), 'nieuwe eis die tegen een beschermingseis ingaat geweigerd');
var eis0 = CS.selectieregels.eisen.filter(function (e) { return e.tekst && e.tekst.length; })[0];
is(T.toetsNieuweEis(eis0.titel, eis0.tekst.join(' ')).lijktOp.indexOf(eis0.id) >= 0, 'nieuwe eis die op een bestaande lijkt: die staat bij lijktOp');

// ---- 11. Rapport en Word tonen hetzelfde, als echte .docx
nieuweStaat({ kleur: '#b01c2e' });
var bytes = T.docxBytes();
is(bytes[0] === 0x50 && bytes[1] === 0x4b && T.accentKleur() === 'B01C2E', 'docx: echt zip-bestand, eigen kleur');
var f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'rap-')), 'rapport.docx'); fs.writeFileSync(f, bytes);
var pyd = ['import sys,zipfile,re', 'z=zipfile.ZipFile(sys.argv[1])', 'assert z.testzip() is None', 'd=z.read("word/document.xml").decode()', 'h=z.read("word/header1.xml").decode()',
  'print(len(re.findall(r"\\[Concept\\]",d)))', 'print("Gemeente Den Haag" in h, "Concept" in h)', 'print("Niet in uw contract en waarom" in d)', 'print("Den Haag" in d and "Beschermingsniveau en eisen" in d)'].join('\n');
var rr = cp.spawnSync('python3', ['-I', '-c', pyd, f], { encoding: 'utf8' }).stdout.split('\n');
var nEis = T.eisenlijst().eisen.length;
is(Number(rr[0]) === nEis, 'docx bevat dezelfde ' + nEis + ' eisen met status als het rapport (' + rr[0] + ')');
is(rr[1] === 'True True', 'docx: naam van de organisatie en Concept in de kop');
is(rr[2] === 'True' && rr[3] === 'True', 'docx: weglatingen en titel');
nieuweStaat({ definitief: false }); CS.eisenStatus = { versie: 1, demo: true, eisen: {}, extra: [] };
var f2 = f.replace('rapport.docx', 'demo.docx'); fs.writeFileSync(f2, T.docxBytes());
is(cp.spawnSync('python3', ['-I', '-c', 'import sys,zipfile;print("Demo" in zipfile.ZipFile(sys.argv[1]).read("word/header1.xml").decode())', f2], { encoding: 'utf8' }).stdout.trim() === 'True', 'docx: Demo in de kop bij demogegevens');
delete CS.eisenStatus;
fs.rmSync(path.dirname(f), { recursive: true, force: true });

console.log(ok + ' geslaagd, ' + fout + ' mislukt');
process.exit(fout ? 1 : 0);
