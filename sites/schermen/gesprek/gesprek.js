// Inkoopgesprek: de formele beslissing als een gesprek van korte vragen, één tegelijk.
// Alle uitkomsten komen uit de kern (globalThis.Kern). Dit bestand stelt vragen, toont wat de kern zegt
// en bewaart het dossier in de browser. Gewoon script, geen modules: zo werkt het ook via file://.
(function () {
  'use strict';
  var Kern = window.Kern;
  var hoofd = document.getElementById('inhoud');
  var voet = document.getElementById('voet');
  var kop = document.getElementById('uitkomst');
  var balk = document.getElementById('voortgang');
  var druk = document.getElementById('drukwerk');
  var meld = document.getElementById('meld');
  function zeg(tekst) { if (meld.textContent !== tekst) meld.textContent = tekst; }
  if (!Kern) { hoofd.textContent = 'De kern is niet geladen (kern/dist/kern.js ontbreekt).'; return; }
  var Opslag = window.Opslag;
  if (!Opslag) { hoofd.textContent = 'De gedeelde opslag is niet geladen (sites/schermen/gedeeld/opslag.js ontbreekt).'; return; }
  var N = Kern.naslag();
  // Alleen schermtoestand: de naam van de gebruiker en per dossier welke vragen al zijn gesteld.
  // Dossier en Kantoor staan uitsluitend in de gedeelde opslag.
  var SLEUTEL = 'inkoopgesprek-scherm-v1';
  var T = { wie: '', per: {} };
  try { var bewaard = JSON.parse(localStorage.getItem(SLEUTEL) || 'null'); if (bewaard) T = Object.assign(T, bewaard); } catch (e) { /* alleen gemak */ }

  // ---------------------------------------------------------------------------------------- stand
  function leeg() { return { wie: T.wie || '', organisatie: '', dossier: null, gedaan: {}, extra: {}, voorbeeld: '' }; }
  var S = leeg();
  var geschreven = null; // de tekst van het dossier zoals die in de gedeelde opslag staat
  function nu() { return new Date().toISOString(); }
  function door() { return { wie: S.wie || 'Ambtenaar', rol: 'ambtenaar', wanneer: nu() }; }
  function vast() { return !!S.dossier && S.dossier.status === 'definitief'; }
  function bewaar() {
    if (S.dossier) {
      var tekst = Kern.bewaar(S.dossier);
      if (tekst !== geschreven) { Opslag.schrijfDossier(S.dossier); geschreven = tekst; }
      T.per[S.dossier.id] = { gedaan: S.gedaan, extra: S.extra, voorbeeld: S.voorbeeld };
    }
    if (S.wie && S.wie !== 'Voorbeeld') T.wie = S.wie;
    try { localStorage.setItem(SLEUTEL, JSON.stringify(T)); } catch (e) { /* alleen gemak */ }
  }
  // Besluiten van het Kantoor het dossier in halen. De kern geeft hetzelfde dossier terug als er niets nieuws is.
  function verwerk() {
    if (!S.dossier || vast()) return false;
    var na = Kern.verwerkBesluiten(S.dossier, Opslag.leesKantoor(), nu());
    if (na === S.dossier) return false;
    S.dossier = na; bewaar();
    return true;
  }
  // Een dossier dat elders is gemaakt: wat een soort heeft, tonen we in het overzicht; de rest vragen we nog.
  function afgeleid(d) {
    var uit = {}, inv = d.invoer;
    if (inv.organisatie) uit.wie = true;
    if (inv.tendersoort === null) return uit;
    uit.wat = true; uit.model = true; uit.omvang = true; uit.toegang = true;
    Object.keys(inv.gegevens || {}).forEach(function (g) { if (inv.gegevens[g] !== 'weet-ik-niet') uit['g-' + g] = true; });
    return uit;
  }
  function openDossier(id) {
    var d = null;
    try { d = Opslag.leesDossier(id); } catch (e) { d = null; }
    if (!d) return false;
    var per = T.per[id] || {};
    S = leeg();
    S.dossier = d; geschreven = Kern.bewaar(d);
    S.organisatie = d.invoer.organisatie;
    S.gedaan = per.gedaan || afgeleid(d); S.extra = per.extra || {}; S.voorbeeld = per.voorbeeld || '';
    Opslag.zetHuidig(id);
    verwerk();
    return true;
  }
  function nieuwId() { return 'gesprek-' + Date.now().toString(36); }
  function zorgVoorDossier() {
    if (!S.dossier) { S.dossier = Kern.beginDossier(S.organisatie ? { organisatie: S.organisatie } : {}, door(), { id: nieuwId() }); geschreven = null; verwerk(); }
    return S.dossier;
  }
  function tellingen(d) { return Kern.maakDocument(d, { delen: [] }).tellingen; }
  if (Opslag.huidig()) openDossier(Opslag.huidig());

  // ---------------------------------------------------------------------------------------- DOM
  function h(naam, attrs) {
    var e = document.createElement(naam);
    Object.keys(attrs || {}).forEach(function (k) {
      var v = attrs[k];
      if (v == null || v === false) return;
      if (k === 'class') e.className = v;
      else if (k.indexOf('on') === 0) e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? '' : v);
    });
    for (var i = 2; i < arguments.length; i++) voeg(e, arguments[i]);
    return e;
  }
  function voeg(e, kind) {
    if (kind == null || kind === false) return;
    if (Array.isArray(kind)) { kind.forEach(function (k) { voeg(e, k); }); return; }
    e.appendChild(typeof kind === 'object' ? kind : document.createTextNode(String(kind)));
  }
  function zet(e) { e.textContent = ''; for (var i = 1; i < arguments.length; i++) voeg(e, arguments[i]); }
  function uitklap(klasse, titel) { var d = h('details', { class: klasse }, h('summary', {}, titel)); for (var i = 2; i < arguments.length; i++) voeg(d, arguments[i]); return d; }

  // De uitleg van vaktermen komt uit de kern, één klik diep.
  function begrip(id) {
    var b = N.begrippen.filter(function (x) { return x.id === id; })[0];
    return b ? uitklap('waarom begrip', 'Wat betekent ' + b.naam.replace(/^Het /, 'het ') + '?', h('p', {}, b.uitleg), h('p', {}, 'Bron: ' + b.bron)) : null;
  }
  // Elke afkorting in de tekst van een vraag waarvoor de kern een uitleg heeft.
  function afkortingen(tekst) {
    return N.begrippen.filter(function (b) { return /^[A-Z0-9]{2,}$/.test(b.naam) && new RegExp('\\b' + b.naam + '\\b').test(tekst); })
      .map(function (b) { return begrip(b.id); });
  }

  // ---------------------------------------------------------------------------------------- de vragen
  var BLOKKEN = ['Wat u koopt', 'Gegevens', 'De opdracht', 'Controleren', 'Eisen', 'Contract'];
  var GEGEVENSVRAAG = {
    staatsgeheim: 'Komen er staatsgeheimen in?',
    levensgevaar: 'Kan iemand in gevaar komen als gegevens uitlekken?',
    bijzonder: 'Komen er gevoelige gegevens over mensen in?',
    identificatienummer: 'Komt het BSN of een ander persoonsnummer erin?',
    persoonsgegevens: 'Komen er gegevens over mensen in?',
    openbaar: 'Gaat het alléén om openbare gegevens?',
  };
  // De zwaarste eerst (dan ziet u vroeg wat een antwoord doet), 'alleen openbaar' als laatste.
  var GEGEVENS = N.gegevenssoorten.slice().sort(function (a, b) { return b.D - a.D; });
  function gegevenssoort(id) { return N.gegevenssoorten.filter(function (g) { return g.id === id; })[0]; }
  function soort(id) { return N.tendersoorten.filter(function (t) { return t.id === id; })[0]; }
  var JNW = [{ w: 'ja', toets: 'J', t: 'Ja' }, { w: 'nee', toets: 'N', t: 'Nee' }, { w: 'weet-ik-niet', toets: 'W', t: 'Weet ik niet' }];
  function modelNaam(id) { var s = N.scopes.filter(function (x) { return x.id === id; })[0]; return s ? s.kort : id; }

  // Verandert een vraag over de opdracht voor deze tender iets? Anders stellen we haar niet.
  function doetErToe(deel) {
    var d = zorgVoorDossier();
    return deel.some(function (x) {
      var p = proef(d, x);
      if (!p) return false;
      var v = Kern.verschil(d, p);
      return v.niveau.gewijzigd || v.eisen.erbij.length > 0 || v.eisen.eraf.length > 0;
    });
  }
  function opdrachtvragen() {
    if (!S.dossier) return ['model', 'omvang', 'toegang'];
    var uit = [];
    function mee(q, proeven) { if (S.gedaan[q] || S.extra[q] || (!vast() && doetErToe(proeven()))) uit.push(q); }
    mee('model', function () { return N.scopes.map(function (s) { return { scope: { leveringsmodel: [s.id] } }; }); });
    mee('omvang', function () { return [{ scope: { applicaties: 1 } }, { scope: { applicaties: 500 } }]; });
    mee('toegang', function () { return [{ scope: { toegangLeverancier: 'nee', toegangOnderbouwing: 'alleen om te kijken of de vraag iets verandert' } }]; });
    return uit;
  }
  // De kern zegt bij elke onbekende gegevenssoort of het antwoord niveau of eisen nog kan veranderen.
  function kanVeranderen(gid) {
    return !!S.dossier && S.dossier.niveau.meldingen.some(function (m) {
      return m.veld === 'gegevens.' + gid && m.kanVeranderen && (m.kanVeranderen.niveau || m.kanVeranderen.eisen);
    });
  }
  function draagtNog(veld) { return S.dossier.niveau.meldingen.some(function (m) { return m.veld === veld && m.ernst === 'blokkeert'; }); }
  function gegevensvragen() {
    var alle = !S.dossier || S.dossier.invoer.tendersoort === null;
    return GEGEVENS.filter(function (g) { var q = 'g-' + g.id; return alle || S.gedaan[q] || S.extra[q] || kanVeranderen(g.id); })
      .map(function (g) { return 'g-' + g.id; });
  }
  function vragenlijst() { return ['wie', 'wat'].concat(gegevensvragen(), opdrachtvragen()); }
  function overgeslagen() {
    return GEGEVENS.map(function (g) { return 'g-' + g.id; }).concat(['model', 'omvang', 'toegang']).filter(function (q) { return !S.gedaan[q]; });
  }
  var OPDRACHTNAAM = { model: 'Wat de leverancier doet', omvang: 'Aantal applicaties', toegang: 'Leverancier kan bij de gegevens' };
  function vraagnaam(q) { return q.indexOf('g-') === 0 ? gegevenssoort(q.slice(2)).naam : OPDRACHTNAAM[q]; }
  function blokVan(id) { return id === 'wie' || id === 'wat' ? 0 : id.indexOf('g-') === 0 ? 1 : 2; }

  // Een proefberekening: wat zou het dossier worden? Wordt nooit bewaard.
  function proef(d, deel) {
    try { return Kern.wijzigInvoer(d, deel, door(), 'proefberekening voor het scherm'); } catch (e) { return null; }
  }

  // ---------------------------------------------------------------------------------------- de uitkomst
  function antwoordTekst(a) { return a === 'ja' ? 'ja' : a === 'nee' ? 'nee' : 'weet ik niet'; }
  // Welke antwoorden dragen het niveau? Rechtstreeks uit de kern.
  function bepaaldDoor(d) {
    var n = d.niveau;
    if (!n.bepaaldDoor.length) return n.uitleg[n.uitleg.length - 1] || '';
    return n.bepaaldDoor.map(function (x) { return x.veld === 'tendersoort' ? x.label : x.label + ': ' + antwoordTekst(x.antwoord); }).join('; ');
  }
  function standKop(d) {
    var tekst = (d.niveau.voorlopig ? 'Voorlopig SEAL-niveau ' : 'SEAL-niveau ') + d.niveau.geldend;
    return [tekst, d.niveau.voorlopig ? null : [' ', h('small', { class: 'dossierstatus' }, d.status)]];
  }
  function standUitleg(d) {
    if (d.niveau.voorlopig) return 'Voorlopig: het niveau rust nog op een "weet ik niet".';
    return d.status === 'definitief' ? 'Dit dossier is definitief.' : 'Dit dossier is nog een concept.';
  }

  function tekenUitkomst(zichtbaar) {
    kop.hidden = !zichtbaar;
    if (!zichtbaar) return;
    var d = S.dossier;
    var open = kop.querySelector('details') && kop.querySelector('details').open;
    if (!d || d.invoer.tendersoort === null) {
      zet(kop, h('div', { class: 'uitkomst-vlak' }, h('div', { class: 'stand' }, 'SEAL-niveau: nog niet te bepalen'),
        h('div', { class: 'door', style: 'font-size:15px' }, 'Eerst willen we weten wat u koopt.')));
      return;
    }
    var n = d.niveau, t = tellingen(d);
    var details = h('details', { open: open || false },
      h('summary', {},
        h('span', { class: 'stand' }, standKop(d)),
        h('span', { class: 'meer' }, 'waarom?'),
        h('span', { class: 'door telling' }, t.zin),
        h('span', { class: 'door' }, 'Bepaald door: ', h('b', {}, bepaaldDoor(d)))),
      h('div', { class: 'uitkomst-uitleg' }, niveauUitleg(d)));
    zet(kop, h('div', { class: 'uitkomst-vlak' + (n.voorlopig ? ' voorlopig' : ''), 'data-niveau': n.geldend, 'data-eisen': t.gekozen, 'data-status': d.status }, details));
  }
  function niveauUitleg(d) {
    var n = d.niveau, gezien = {};
    var stappen = n.stappen.filter(function (s) { var z = s.uitleg || s.reden; if (gezien[z]) return false; gezien[z] = true; return true; });
    return [
      h('p', {}, standUitleg(d)),
      h('p', {}, N.namen.niveau[n.geldend]),
      n.uitleg.map(function (u) { return h('p', {}, u); }),
      uitklap('stil-detail', 'Hoe is dit berekend?', h('ul', {}, stappen.map(function (s) { return h('li', {}, (s.uitleg || s.reden) + ' (' + s.bron + ')'); }))),
      begrip('seal'), begrip('k'), begrip('d'),
    ];
  }

  function tekenBalk(blok, deel) {
    zet(balk, BLOKKEN.map(function (_, i) {
      return h('i', {}, h('b', { style: 'width:' + (i < blok ? 100 : i === blok ? Math.round((deel || 0) * 100) : 0) + '%' }));
    }));
  }
  function tekenVoet(links, rechts, hint) {
    zet(voet, h('div', { class: 'voet-in' }, links, h('span', { class: 'ruimte' }), hint ? h('span', { class: 'enter' }, hint) : null, rechts));
  }
  function knop(tekst, doe, klasse, attrs) { return h('button', Object.assign({ type: 'button', class: 'knop ' + (klasse || ''), onclick: doe }, attrs || {}), tekst); }
  function verderKnop(tekst, doe, attrs) { return knop(tekst, doe, 'hoofd', Object.assign({ 'data-verder': true }, attrs || {})); }

  function keuzeKnop(o) {
    return h('button', { type: 'button', class: 'keuze', 'aria-pressed': o.gekozen ? 'true' : 'false', 'data-keuze': o.waarde, 'data-toets': o.toets, 'aria-keyshortcuts': o.toets || null, onclick: o.doe },
      o.toets ? h('span', { class: 'toets', 'aria-hidden': 'true' }, o.toets) : h('span', { class: 'leeg-toets' }),
      h('span', { class: 'tekst' }, o.tekst, o.sub ? h('small', {}, o.sub) : null),
      o.vooraf ? h('span', { class: 'vooraf' }, o.vooraf) : null,
      h('span', { class: 'vink', 'aria-hidden': 'true' }, o.gekozen ? '✓' : ''));
  }

  // ---------------------------------------------------------------------------------------- route
  var vorigeRoute = null;
  var terugNaarOverzicht = false;
  function ga(route) { if (location.hash === '#' + route) teken(); else location.hash = route; }
  function route() { var r = location.hash.slice(1); try { return decodeURIComponent(r); } catch (e) { return r; } }

  function teken() {
    var r = route() || 'start', delen = r.split('='), naam = delen[0], arg = delen.slice(1).join('=');
    var nieuw = r !== vorigeRoute;
    vorigeRoute = r;
    if (nieuw) zeg('');
    hoofd.className = nieuw ? '' : 'stil';
    druk.className = 'drukwerk';
    zet(druk);
    if (naam !== 'start' && naam !== 'vraag' && !S.dossier) { ga('start'); return; }
    if (vast() && (naam === 'vraag' || naam === 'weghalen' || naam === 'toevoegen' || naam === 'intrekken')) { ga('contract'); return; }
    if (naam === 'vraag') schermVraag(arg);
    else if (naam === 'overzicht') schermOverzicht();
    else if (naam === 'eisen') schermEisen(arg === 'niet');
    else if (naam === 'weghalen' || naam === 'toevoegen' || naam === 'intrekken') schermWijziging(naam, arg, nieuw);
    else if (naam === 'kantoor') schermKantoor();
    else if (naam === 'contract') schermContract();
    else schermStart();
    document.body.setAttribute('data-scherm', r);
    if (nieuw) {
      window.scrollTo(0, 0);
      var focus = hoofd.querySelector('[data-focus]') || hoofd.querySelector('h1');
      if (focus) focus.focus({ preventScroll: true });
    }
  }
  function titel(tekst) { return h('h1', { tabindex: '-1' }, tekst); }

  // ---------------------------------------------------------------------------------------- start
  function schermStart() {
    tekenUitkomst(false);
    tekenBalk(0, 0);
    var bezig = !!S.dossier;
    var dossiers = Opslag.dossiers();
    zet(hoofd,
      h('p', { class: 'teller' }, 'Inkoopgesprek'),
      titel('Wat moet er in uw contract staan?'),
      h('p', { class: 'toelichting' }, 'Een paar korte vragen. We vragen alleen wat de uitkomst nog kan veranderen. "Weet ik niet" mag altijd.'),
      uitklap('waarom', 'Wat krijgt u aan het eind?', h('p', {}, 'Een beschermingsniveau, de eisen die daarbij horen met hun bron, en een contractsjabloon. Vaste regels rekenen; geen taalmodel beslist iets. Alles blijft in deze browser.')),
      begrip('seal'),
      Opslag.werkt ? null : h('p', { class: 'noot' }, 'Deze browser staat opslaan niet toe: uw werk blijft alleen in dit tabblad.'),
      uitklap('stil-detail voorbeelden', 'Begin met een uitgewerkt voorbeeld',
        h('div', { class: 'keuzes' }, N.voorbeelden.map(function (v) {
          return h('button', { type: 'button', class: 'keuze', 'data-voorbeeld': v.id, onclick: function () { beginMetVoorbeeld(v); } }, h('span', { class: 'tekst' }, v.titel));
        }))),
      dossiers.length ? [h('h2', {}, 'Uw dossiers'), h('ul', { class: 'antwoorden dossiers' }, dossiers.map(function (r) {
        var huidig = bezig && r.id === S.dossier.id, d = null;
        try { d = Opslag.leesDossier(r.id); } catch (e) { return h('li', { 'data-dossier': r.id }, h('span', { class: 'a' }, r.naam), h('span', { class: 'v' }, 'Niet meer te lezen')); }
        return h('li', { 'data-dossier': r.id },
          h('span', { class: 'a' }, (r.naam === r.id ? 'Nog zonder naam' : r.naam) + (d.invoer.organisatie ? ', ' + d.invoer.organisatie : '')),
          h('span', { class: 'v' }, (r.status === 'definitief' ? 'Definitief' : 'Concept') + ' · ' + (d.invoer.tendersoort === null ? 'niveau nog niet te bepalen'
            : (r.status === 'definitief' ? '' : 'voorlopig ') + 'SEAL-niveau ' + r.niveau)
            + ' · ' + new Date(r.bijgewerkt).toLocaleString('nl-NL', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) + (huidig ? ' · hier was u' : '')),
          h('button', { type: 'button', class: 'link', 'data-hervat': r.id, 'aria-label': 'Hervat: ' + r.naam, onclick: function () { hervat(r.id); } }, 'Hervat'));
      }))] : null);
    tekenVoet(bezig ? knop('Nieuw dossier', nieuwDossier, '', { 'data-actie': 'nieuw' }) : null,
      verderKnop(bezig ? 'Ga verder' : 'Begin', function () { if (bezig) verderMetDossier(); else ga('vraag=wie'); }), 'of druk op Enter');
  }
  function verderMetDossier() {
    var open = vast() ? null : vragenlijst().filter(function (v) { return !S.gedaan[v]; })[0];
    terugNaarOverzicht = false;
    ga(vast() ? 'contract' : open ? 'vraag=' + open : 'overzicht');
  }
  function hervat(id) {
    V = null; W = null; zoek = '';
    if (openDossier(id)) verderMetDossier(); else zeg('Dit dossier is niet meer te lezen.');
  }
  function nieuwDossier() {
    var org = S.organisatie;
    S = leeg(); S.organisatie = org; V = null; W = null; zoek = ''; geschreven = null; terugNaarOverzicht = false;
    Opslag.zetHuidig(null);
    ga('vraag=wie');
  }
  function beginMetVoorbeeld(v) {
    S = leeg(); V = null; W = null; zoek = ''; geschreven = null;
    S.wie = S.wie || 'Voorbeeld';
    S.organisatie = v.invoer.organisatie;
    S.dossier = Kern.beginDossier(v.invoer, door(), { id: nieuwId() });
    verwerk();
    S.voorbeeld = v.titel;
    allesGesteld();
    bewaar();
    ga('overzicht');
  }
  function allesGesteld() {
    S.gedaan = { wie: true, wat: true, model: true, omvang: true, toegang: true };
    GEGEVENS.forEach(function (g) { if (S.dossier.invoer.gegevens[g.id]) S.gedaan['g-' + g.id] = true; });
  }
  // Neem bij een gekozen soort de antwoorden van een uitgewerkt voorbeeld over; organisatie en naam blijven van u.
  function neemOver(v) {
    var inv = v.invoer;
    try {
      S.dossier = Kern.wijzigInvoer(S.dossier, { gegevens: inv.gegevens, scope: inv.scope, voorwaarden: inv.voorwaarden, extraTendersoorten: inv.extraTendersoorten || [] },
        door(), 'Antwoorden overgenomen uit het voorbeeld ' + v.titel);
    } catch (e) { V.fout = e.message; herteken(); return; }
    V = null;
    S.voorbeeld = v.titel;
    allesGesteld();
    bewaar();
    ga('overzicht');
  }

  // ---------------------------------------------------------------------------------------- een vraag
  var V = null; // de stand van het vraagscherm: {id, basis, keuze, deel, reden, nodig}

  function schermVraag(id) {
    var lijst = vragenlijst();
    if (lijst.indexOf(id) < 0) { ga(S.dossier ? 'overzicht' : 'start'); return; }
    if (id !== 'wie' && !S.organisatie) { ga('vraag=wie'); return; }
    if (id !== 'wie' && !S.gedaan.wie) S.gedaan.wie = true;
    if (!V || V.id !== id) V = { id: id, basis: id === 'wie' ? null : zorgVoorDossier(), keuze: huidige(id), reden: '', nodig: false, fout: '', groep: null, alle: false };
    var blok = blokVan(id), inBlok = lijst.filter(function (x) { return blokVan(x) === blok; });
    tekenBalk(blok, inBlok.indexOf(id) / inBlok.length);
    tekenUitkomst(true);
    var teller = h('p', { class: 'teller' }, BLOKKEN[blok] + ', ' + (inBlok.indexOf(id) + 1) + ' van ' + inBlok.length
      + (S.gedaan[id] ? '' : S.extra[id] ? ' · deze had u overgeslagen' : terugNaarOverzicht ? ' · deze vraag komt erbij door uw nieuwe antwoord' : ''));
    if (inBlok[0] === id && blok === 1 && !terugNaarOverzicht) {
      teller.appendChild(h('span', { 'data-aankondiging': true }, ' · we vragen alleen wat de uitkomst nog kan veranderen'));
    }
    if (id === 'wie') vraagWie(teller);
    else if (id === 'wat') vraagWat(teller);
    else if (id.indexOf('g-') === 0) vraagGegevens(teller, id.slice(2));
    else if (id === 'model') vraagModel(teller);
    else if (id === 'omvang') vraagOmvang(teller);
    else vraagToegang(teller);
  }
  function huidige(id) {
    if (!S.dossier || !S.gedaan[id]) return null;
    var inv = S.dossier.invoer;
    if (id === 'wat') return inv.tendersoort;
    if (id.indexOf('g-') === 0) return inv.gegevens[id.slice(2)] || null;
    if (id === 'model') return inv.scope.leveringsmodel[0] || 'weet-ik-niet';
    if (id === 'omvang') return inv.scope.applicaties == null ? 'weet-ik-niet' : String(inv.scope.applicaties);
    if (id === 'toegang') return inv.scope.toegangLeverancier;
    return null;
  }

  // Een antwoord kiezen: meteen doorrekenen en bewaren, maar niet doorschuiven.
  function kies(waarde, deel) {
    V.keuze = waarde; V.deel = deel; V.fout = ''; V.nodig = false;
    pasToe();
    bewaar();
    herteken(waarde);
  }
  function pasToe() {
    try {
      S.dossier = Kern.wijzigInvoer(V.basis, V.deel, door(), V.reden);
      V.nodig = V.nodig && V.reden.trim().length >= 10;
      S.gedaan[V.id] = true;
    } catch (e) {
      if (e.code !== 'reden-verplicht') { V.fout = e.message; return; }
      S.dossier = V.basis; V.nodig = true;
    }
  }
  function herteken(focusOp) {
    teken();
    var k = focusOp != null && hoofd.querySelector('[data-keuze="' + focusOp + '"]');
    if (k) k.focus({ preventScroll: true });
    var g = hoofd.querySelector('.gevolg');
    if (g && g.getBoundingClientRect().bottom > window.innerHeight - voet.offsetHeight) g.scrollIntoView({ block: 'nearest' });
  }

  function volgende() {
    if (V.nodig && (V.reden.trim().length < 10)) { V.fout = 'Dit verlaagt het niveau. Schrijf eerst in een zin waarom.'; herteken(); var r = document.getElementById('reden'); if (r) r.focus(); return; }
    if (V.keuze == null) { V.fout = 'Kies eerst een antwoord. "Weet ik niet" mag ook.'; herteken(); return; }
    // De reden is getypt maar het veld is nog niet verlaten: neem haar nu mee, anders gaat de verlaging niet in.
    if (V.nodig) { V.fout = ''; pasToe(); bewaar(); tekenUitkomst(true); if (V.fout) { herteken(); return; } }
    var id = V.id, lijst = vragenlijst(), i = lijst.indexOf(id);
    V = null;
    if (terugNaarOverzicht) {
      var open = lijst.filter(function (q) { return !S.gedaan[q]; })[0];
      if (!open) { ga('overzicht'); return; }
      ga('vraag=' + open); return;
    }
    ga(lijst[i + 1] ? 'vraag=' + lijst[i + 1] : 'overzicht');
  }
  function vorige() {
    var lijst = vragenlijst(), i = lijst.indexOf(V.id);
    V = null;
    ga(terugNaarOverzicht ? 'overzicht' : i > 0 ? 'vraag=' + lijst[i - 1] : 'start');
  }
  function vraagVoet(doe) {
    var klaar = terugNaarOverzicht && !vragenlijst().some(function (q) { return q !== V.id && !S.gedaan[q]; });
    tekenVoet(knop(terugNaarOverzicht ? 'Terug' : 'Vorige', vorige),
      verderKnop(klaar ? 'Naar het overzicht' : 'Verder', doe || volgende, V.keuze == null && V.id !== 'wie' ? { 'aria-disabled': 'true' } : {}), 'Enter');
  }

  // Wat deed het antwoord? De kern vergelijkt het dossier van voor de vraag met het dossier nu.
  function gevolg(veld0, alsNee) {
    var fout = V.fout ? h('p', { class: 'fout', role: 'alert' }, V.fout) : null;
    if (V.keuze == null) return h('div', {}, fout);
    if (V.nodig) {
      var p = proef(V.basis, V.deel);
      var veld = h('textarea', { id: 'reden', rows: '2', oninput: function () { V.reden = this.value; }, onchange: function () { if (!V) return; pasToe(); bewaar(); tekenUitkomst(true); } }, V.reden);
      zeg('Dit verlaagt de uitkomst. Geef een reden.');
      return h('div', { class: 'gevolg twijfel' },
        h('p', { class: 'kop' }, 'Dit verlaagt de uitkomst.' + (p ? ' Met een reden wordt het SEAL-niveau ' + p.niveau.geldend + (p.niveau.geldend === V.basis.niveau.geldend ? ' (streefniveau ' + p.niveau.streef + ')' : '') + '.' : '')),
        h('label', { class: 'veld', for: 'reden' }, 'Waarom is het eerdere antwoord niet juist?', veld), fout);
    }
    var voor = V.basis, na = S.dossier, v = Kern.verschil(voor, na);
    var eerste = voor.invoer.tendersoort === null;
    var erbij = v.eisen.erbij, eraf = v.eisen.eraf;
    // Alleen meldingen over deze vraag, plus tegenspraak of een omschrijving die met een eis botst.
    var meldingen = na.niveau.meldingen.filter(function (m) {
      return m.veld === veld0 || (m.code === 'gegevens-tegenstrijdig' && V.id.indexOf('g-') === 0) || (m.code === 'richtlijn-botst' && V.id === 'wat');
    });
    var twijfel = V.keuze === 'weet-ik-niet' && meldingen.some(function (m) { return m.ernst === 'blokkeert'; });
    var regel = eerste ? 'SEAL-niveau ' + na.niveau.geldend + '. ' + tellingen(na).zin : v.zin;
    var nee = null;
    if (twijfel && alsNee) {
      var q = proef(na, alsNee);
      var anders = q && Kern.verschil(na, q);
      if (anders && (anders.niveau.gewijzigd || anders.eisen.erbij.length || anders.eisen.eraf.length)) nee = 'Blijkt het "nee", dan: SEAL-niveau ' + q.niveau.geldend + '. ' + tellingen(q).zin;
    }
    zeg(regel);
    return h('div', { class: 'gevolg' + (twijfel ? ' twijfel' : '') },
      h('p', { class: 'kop' }, regel),
      V.id === 'wat' && na.niveau.voorlopig && !twijfel ? h('p', { class: 'kost' }, 'Nog het strengste: we weten nog niets over de gegevens. Die vragen komen nu.') : null,
      meldingen.map(function (m) { return h('p', { class: 'kost' }, m.tekst); }),
      twijfel ? h('p', { class: 'kost' }, h('b', {}, 'Prijs van "weet ik niet": '), 'het contract kan niet definitief worden zolang dit open staat. ' + (nee || '')) : null,
      !eerste && (erbij.length || eraf.length) ? uitklap('stil-detail', 'Welke eisen?',
        erbij.length ? h('p', {}, 'Erbij:') : null, erbij.length ? h('ul', {}, erbij.map(function (e) { return h('li', {}, e.titel); })) : null,
        eraf.length ? h('p', {}, 'Eraf:') : null, eraf.length ? h('ul', {}, eraf.map(function (e) { return h('li', {}, e.titel); })) : null) : null,
      fout);
  }
  // Vooraf bij een keuze: alleen melden als zij het niveau verandert.
  function vooraf(deel) {
    if (!V.basis || V.basis.invoer.tendersoort === null) return '';
    var p = proef(V.basis, deel);
    return p && p.niveau.geldend !== V.basis.niveau.geldend ? 'maakt niveau ' + p.niveau.geldend : '';
  }

  function vraagWie(teller) {
    var naam = h('input', { id: 'wie-naam', type: 'text', autocomplete: 'name', value: S.wie === 'Voorbeeld' ? '' : S.wie, 'data-focus': true });
    var org = h('input', { id: 'wie-org', type: 'text', autocomplete: 'organization', value: S.organisatie });
    var fout = h('p', { class: 'fout', role: 'alert' });
    zet(hoofd, teller, titel('Wie bent u, en voor wie koopt u in?'),
      uitklap('waarom', 'Waarom vragen we dit?', h('p', {}, 'Bij elk besluit staat wie het nam. De naam van de organisatie komt in het contract; zonder die naam kan het niet definitief worden.')),
      h('label', { class: 'veld', for: 'wie-naam' }, 'Uw naam', naam),
      h('label', { class: 'veld', for: 'wie-org' }, 'Uw organisatie', h('small', {}, 'Bijvoorbeeld: Gemeente Voorbeeld'), org), fout);
    vraagVoet(function () {
      if (!naam.value.trim() || !org.value.trim()) { fout.textContent = 'Vul allebei in.'; (naam.value.trim() ? org : naam).focus(); return; }
      S.wie = naam.value.trim(); S.organisatie = org.value.trim();
      if (S.dossier) S.dossier = Kern.wijzigInvoer(S.dossier, { organisatie: S.organisatie }, door());
      else zorgVoorDossier();
      S.gedaan.wie = true; V.keuze = 'ja'; bewaar(); volgende();
    });
  }

  function vraagWat(teller) {
    if (V.tekst == null) V.tekst = S.dossier ? S.dossier.invoer.omschrijving || '' : '';
    var invoer = h('input', { id: 'wat-tekst', type: 'text', value: V.tekst, 'data-focus': true, autocomplete: 'off',
      oninput: function () { V.tekst = this.value; V.groep = null; V.alle = false; lijst(); } });
    var plek = h('div', {}), onder = h('div', {});
    // De naam van de aankoop volgt de omschrijving alleen als de gebruiker die nu verandert.
    function deelVoor(id) {
      var t = V.tekst.trim(), s = soort(id), oud = V.basis.invoer, deel = { tendersoort: id };
      if (t !== oud.omschrijving) { deel.omschrijving = t; deel.naam = t || (s ? s.naam : ''); }
      else if (!oud.naam && s) deel.naam = s.naam;
      return deel;
    }
    function kiesSoort(id) { return function () { kies(id, deelVoor(id)); }; }
    function lijst() {
      var t = V.tekst.trim().toLowerCase();
      var gevonden = Kern.stelVoor(V.tekst).tendersoorten.map(function (x) { return x.id; });
      if (t.length >= 3) N.tendersoorten.forEach(function (s) { if (s.naam.toLowerCase().indexOf(t) >= 0 && gevonden.indexOf(s.id) < 0) gevonden.push(s.id); });
      gevonden = gevonden.slice(0, 5);
      if (V.keuze && soort(V.keuze) && gevonden.indexOf(V.keuze) < 0) gevonden.unshift(V.keuze);
      var inhoud = [];
      if (V.alle) {
        var groepen = N.tendersoorten.map(function (s) { return s.groep; }).filter(function (g, i, a) { return a.indexOf(g) === i; });
        if (!V.groep) {
          inhoud = [h('p', { class: 'toelichting' }, 'In welke hoek zit het?'), h('div', { class: 'keuzes' }, groepen.map(function (g, i) {
            return keuzeKnop({ waarde: g, toets: String(i + 1), tekst: g, doe: function () { V.groep = g; lijst(); var k = plek.querySelector('.keuze'); if (k) k.focus(); } });
          }))];
        } else {
          inhoud = [h('p', { class: 'toelichting' }, V.groep), h('div', { class: 'keuzes' }, N.tendersoorten.filter(function (s) { return s.groep === V.groep; }).map(function (s, i) {
            return keuzeKnop({ waarde: s.id, toets: i < 9 ? String(i + 1) : '', tekst: s.naam, gekozen: V.keuze === s.id, doe: function () { V.alle = false; V.groep = null; kiesSoort(s.id)(); } });
          }))];
        }
        inhoud.push(h('button', { type: 'button', class: 'link', onclick: function () { V.alle = false; V.groep = null; lijst(); } }, 'Terug'));
      } else {
        if (!gevonden.length && t) inhoud.push(h('p', { class: 'toelichting' }, 'Deze woorden herkennen we niet. Kies uit de lijst, of "weet ik niet".'));
        inhoud.push(h('div', { class: 'keuzes' },
          gevonden.map(function (id, i) { return keuzeKnop({ waarde: id, toets: String(i + 1), tekst: soort(id).naam, gekozen: V.keuze === id, doe: kiesSoort(id) }); }),
          keuzeKnop({ waarde: 'andere', toets: 'A', tekst: gevonden.length ? 'Iets anders: kies uit de lijst' : 'Kies uit de lijst', doe: function () { V.alle = true; lijst(); var k = plek.querySelector('.keuze'); if (k) k.focus(); } }),
          keuzeKnop({ waarde: 'weet-ik-niet', toets: 'W', tekst: 'Weet ik niet', gekozen: V.keuze === 'weet-ik-niet', doe: kiesSoort('weet-ik-niet') })));
      }
      zet(plek, inhoud);
    }
    zet(hoofd, teller, titel('Wat wilt u inkopen?'),
      uitklap('waarom', 'Waarom vragen we dit?', h('p', {}, 'Elke soort inkoop heeft een vaste inschatting van hoe lang een organisatie zonder kan en hoe gevoelig de gegevens meestal zijn. Daar begint het niveau.')),
      h('label', { class: 'veld', for: 'wat-tekst' }, 'In een paar woorden', h('small', {}, 'Bijvoorbeeld: zaaksysteem'), invoer), plek, onder);
    lijst();
    var passend = V.keuze && !V.nodig ? N.voorbeelden.filter(function (v) { return v.invoer.tendersoort === V.keuze; }) : [];
    zet(onder, gevolg('tendersoort', null),
      passend.length ? uitklap('stil-detail snel', 'Sneller: neem een uitgewerkt voorbeeld',
        h('p', { class: 'toelichting' }, 'De antwoorden over gegevens en opdracht komen dan uit het voorbeeld. Controleer ze daarna.'),
        h('div', { class: 'keuzes' }, passend.map(function (v) {
          return h('button', { type: 'button', class: 'keuze', 'data-neem': v.id, onclick: function () { neemOver(v); } }, h('span', { class: 'tekst' }, v.titel));
        }))) : null);
    vraagVoet();
    invoer.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter') return;
      e.preventDefault(); e.stopPropagation();
      var eerste = plek.querySelector('.keuze[data-keuze]:not([data-keuze="andere"]):not([data-keuze="weet-ik-niet"])');
      if (eerste && !plek.querySelector('.keuze[aria-pressed="true"]')) eerste.click();
      else volgende();
    });
  }

  function vraagGegevens(teller, gid) {
    var g = gegevenssoort(gid);
    function deel(w) { var o = {}; o[gid] = w; return { gegevens: o }; }
    var genoemd = Kern.stelVoor(V.basis.invoer.omschrijving).gegevens[gid];
    var vraag = GEGEVENSVRAAG[gid] || 'Speelt dit een rol: ' + g.naam + '?';
    zet(hoofd, teller, titel(vraag),
      h('p', { class: 'toelichting' }, 'Denk aan: ' + g.voorbeeld + '.'),
      afkortingen(vraag + ' ' + g.voorbeeld),
      genoemd ? h('p', { class: 'toelichting' }, 'U noemde zelf: "' + genoemd.join('", "') + '".') : null,
      uitklap('waarom', 'Waarom vragen we dit?', h('p', {}, 'Het gevoeligste gegeven telt mee voor het niveau. Dit gegeven hoort bij: ' + N.namen.d[g.D].toLowerCase() + ' (D' + g.D + ').'), begrip('d')),
      h('div', { class: 'keuzes' }, JNW.map(function (o) {
        return keuzeKnop({ waarde: o.w, toets: o.toets, tekst: o.t, gekozen: V.keuze === o.w, vooraf: V.keuze === o.w ? '' : vooraf(deel(o.w)), doe: function () { kies(o.w, deel(o.w)); } });
      })),
      gevolg('gegevens.' + gid, V.keuze === 'weet-ik-niet' ? deel('nee') : null));
    vraagVoet();
  }

  function vraagModel(teller) {
    function deel(w) { return { scope: { leveringsmodel: w === 'weet-ik-niet' ? [] : [w] } }; }
    var opties = N.scopes.map(function (s, i) { return { w: s.id, toets: String(i + 1), t: s.kort, sub: s.naam === s.kort ? '' : s.naam }; })
      .concat([{ w: 'weet-ik-niet', toets: 'W', t: 'Weet ik niet' }]);
    zet(hoofd, teller, titel('Wat doet de leverancier voor u?'),
      uitklap('waarom', 'Waarom vragen we dit?', h('p', {}, 'Sommige eisen gelden alleen als de leverancier uw gegevens bewaart of beheert. Weet u het niet, dan valt er niets af.')),
      h('div', { class: 'keuzes' }, opties.map(function (o) {
        return keuzeKnop({ waarde: o.w, toets: o.toets, tekst: o.t, sub: o.sub, gekozen: V.keuze === o.w, doe: function () { kies(o.w, deel(o.w)); } });
      })),
      gevolg('scope.leveringsmodel', null));
    vraagVoet();
  }

  function vraagOmvang(teller) {
    var opties = [{ w: '1', toets: '1', t: 'Eén applicatie' }, { w: '3', toets: '2', t: 'Een paar (2 tot 5)' }, { w: '20', toets: '3', t: 'Meer dan 5' }, { w: 'weet-ik-niet', toets: 'W', t: 'Weet ik niet' }];
    zet(hoofd, teller, titel('Om hoeveel applicaties gaat het?'),
      uitklap('waarom', 'Waarom vragen we dit?', h('p', {}, 'Een paar eisen zijn alleen zinvol bij grotere opdrachten.')),
      h('div', { class: 'keuzes' }, opties.map(function (o) {
        return keuzeKnop({ waarde: o.w, toets: o.toets, tekst: o.t, gekozen: V.keuze === o.w, doe: function () { kies(o.w, { scope: { applicaties: o.w === 'weet-ik-niet' ? null : Number(o.w) } }); } });
      })),
      gevolg('scope.applicaties', null));
    vraagVoet();
  }

  function vraagToegang(teller) {
    if (V.onderbouwing == null) V.onderbouwing = V.basis.invoer.scope.toegangOnderbouwing || '';
    function deel(w) { return { scope: { toegangLeverancier: w, toegangOnderbouwing: w === 'nee' ? V.onderbouwing : '' } }; }
    zet(hoofd, teller, titel('Kan de leverancier bij uw gegevens?'),
      uitklap('waarom', 'Waarom vragen we dit?', h('p', {}, 'Kan de leverancier er aantoonbaar niet bij, dan kunnen eisen vervallen. Zonder onderbouwing blijft alles staan.')),
      h('div', { class: 'keuzes' }, JNW.map(function (o) {
        return keuzeKnop({ waarde: o.w, toets: o.toets, tekst: o.t, gekozen: V.keuze === o.w, doe: function () { kies(o.w, deel(o.w)); } });
      })),
      V.keuze === 'nee' ? h('label', { class: 'veld', for: 'onderbouwing', style: 'margin-top:20px' }, 'Waaruit blijkt dat?',
        h('textarea', { id: 'onderbouwing', rows: '2', oninput: function () { V.onderbouwing = this.value; }, onchange: function () { V.deel = deel('nee'); pasToe(); bewaar(); herteken(); } }, V.onderbouwing)) : null,
      gevolg('scope.toegangLeverancier', null));
    vraagVoet();
  }

  // ---------------------------------------------------------------------------------------- overzicht
  function schermOverzicht() {
    var lijst = vragenlijst(), open = lijst.filter(function (q) { return !S.gedaan[q] && !S.extra[q]; })[0];
    if (open && !vast()) { ga('vraag=' + open); return; }
    V = null;
    // Terug in het overzicht: een overgeslagen vraag die u niet beantwoordde, blijft overgeslagen.
    Object.keys(S.extra).forEach(function (q) { if (!S.gedaan[q]) delete S.extra[q]; });
    bewaar();
    terugNaarOverzicht = true;
    var d = S.dossier, inv = d.invoer, n = d.niveau;
    tekenUitkomst(false);
    tekenBalk(3, 1);
    var rijen = lijst.filter(function (q) { return S.gedaan[q]; }).map(function (q) {
      var vraag = q === 'wie' ? 'Wie en voor wie' : q === 'wat' ? 'Wat u koopt' : vraagnaam(q), a, onzeker = false, rust = false;
      if (q === 'wie') a = [S.wie, inv.organisatie].filter(Boolean).join(', ');
      else if (q === 'wat') { var s = soort(inv.tendersoort); a = s ? s.naam : 'Weet ik niet'; onzeker = !s; }
      else if (q.indexOf('g-') === 0) {
        var w = inv.gegevens[q.slice(2)];
        a = w === 'ja' ? 'Ja' : w === 'nee' ? 'Nee' : 'Weet ik niet';
        if (w !== 'ja' && w !== 'nee') { onzeker = draagtNog('gegevens.' + q.slice(2)); rust = !onzeker; }
      }
      else if (q === 'model') { var m = inv.scope.leveringsmodel[0]; a = m ? modelNaam(m) : 'Weet ik niet'; }
      else if (q === 'omvang') { var o = inv.scope.applicaties; a = o == null ? 'Weet ik niet' : o === 1 ? 'Eén' : o <= 5 ? '2 tot 5' : 'Meer dan 5'; }
      else { var t = inv.scope.toegangLeverancier; a = t === 'ja' ? 'Ja' : t === 'nee' ? 'Nee' : 'Weet ik niet'; }
      return { q: q, vraag: vraag, a: a, onzeker: onzeker, rust: rust };
    });
    rijen.sort(function (a, b) { return (b.onzeker ? 1 : 0) - (a.onzeker ? 1 : 0); });
    var t = tellingen(d), over = vast() ? [] : overgeslagen();
    var vragen = [];
    d.eisen.forEach(function (e) { if (e.status === 'gekozen') e.openVragen.forEach(function (v) { if (vragen.indexOf(v) < 0) vragen.push(v); }); });
    function beantwoord(qs) { return function () { qs.forEach(function (q) { S.extra[q] = true; }); bewaar(); V = null; ga('vraag=' + qs[0]); }; }
    zet(hoofd,
      h('p', { class: 'teller' }, 'Controleren'),
      titel(vast() ? 'Dit is vastgelegd' : 'Klopt dit?'),
      h('div', { class: 'slot uitkomst-vlak' + (n.voorlopig ? ' voorlopig' : ''), 'data-niveau': n.geldend, 'data-eisen': t.gekozen, 'data-status': d.status, style: 'max-width:none' },
        h('p', { class: 'groot' }, standKop(d)),
        h('p', { 'data-telling': true }, t.zin),
        h('p', { class: 'toelichting', style: 'margin:0' }, 'Bepaald door: ', h('b', { 'data-bepaald': true }, bepaaldDoor(d))),
        uitklap('stil-detail', 'Waarom dit niveau?', niveauUitleg(d)),
        uitklap('stil-detail', 'Wat telt er mee?', t.uitleg.map(function (z) { return h('p', {}, z); }))),
      S.voorbeeld ? h('p', { class: 'noot' }, 'Antwoorden overgenomen uit het voorbeeld "' + S.voorbeeld + '". Controleer ze.') : null,
      rijen.some(function (r) { return r.onzeker; }) ? h('p', { class: 'noot' }, 'Wat u nog moet uitzoeken staat bovenaan. Tot dan rekenen we met het strengste.') : null,
      over.length ? h('div', { class: 'overgeslagen' },
        uitklap('stil-detail', 'Overgeslagen vragen: ze veranderen nu niets',
          h('ul', { class: 'antwoorden' }, over.map(function (q) {
            return h('li', { 'data-overgeslagen': q }, h('span', { class: 'a licht' }, vraagnaam(q)),
              h('button', { type: 'button', class: 'link', 'aria-label': 'Beantwoord: ' + vraagnaam(q), onclick: beantwoord([q]) }, 'Beantwoord'));
          })),
          h('div', { class: 'rij-knoppen' }, knop('Beantwoord ze allemaal', beantwoord(over), 'klein', { 'data-actie': 'alles' })))) : null,
      h('ul', { class: 'antwoorden', 'data-antwoorden': true }, rijen.map(function (r) {
        return h('li', { class: r.onzeker ? 'open' : '' },
          h('span', { class: 'v' }, r.vraag), h('span', { class: 'a' }, (r.onzeker ? '? ' : '') + r.a + (r.onzeker ? ' (uitzoeken)' : r.rust ? ' (verandert nu niets)' : '')),
          vast() ? null : h('button', { type: 'button', class: 'link', 'data-wijzig': r.q, 'aria-label': 'Wijzig: ' + r.vraag, onclick: function () { V = null; ga('vraag=' + r.q); } }, 'Wijzig'));
      })),
      vragen.length ? uitklap('stil-detail', 'Nog na te gaan door uw jurist',
        h('p', { class: 'toelichting' }, 'Sommige wettelijke eisen gelden alleen onder een voorwaarde. Ze blijven staan tot die is nagegaan.'),
        h('ul', { class: 'redenen' }, vragen.map(function (v) {
          var x = N.voorwaarden.filter(function (y) { return y.id === v; })[0];
          return h('li', {}, x ? x.vraag : v);
        }))) : null,
      h('div', { class: 'rij-knoppen' }, knop('Direct naar het contractsjabloon', function () { ga('contract'); }, 'klein', { 'data-actie': 'direct' })));
    tekenVoet(knop('Dossiers', function () { ga('start'); }, '', { 'data-actie': 'dossiers' }),
      verderKnop('Bekijk de eisen', function () { ga('eisen'); }), 'Enter');
  }

  // ---------------------------------------------------------------------------------------- eisen
  var zoek = '';
  function wijzigingVan(id) { return S.dossier.wijzigingen.filter(function (w) { return w.id === id; })[0]; }
  function wachtOpWeghalen(eisId) {
    return S.dossier.wijzigingen.filter(function (w) { return w.soort === 'weghalen' && w.eisId === eisId && w.status === 'wacht-op-kantoor'; })[0];
  }
  function eisRij(e) {
    var wacht = wachtOpWeghalen(e.id), w = e.wijzigingId ? wijzigingVan(e.wijzigingId) : null;
    var kanTerug = function (x) { return x && x.status !== 'goedgekeurd' && x.status !== 'afgewezen' && x.status !== 'ingetrokken'; };
    var actie = null;
    if (vast()) actie = null;
    else if (wacht) actie = knop('Verzoek intrekken', function () { ga('intrekken=' + wacht.id); }, 'klein');
    else if (kanTerug(w)) actie = knop(w.soort === 'toevoegen' ? 'Toevoeging intrekken' : 'Toch weer opnemen', function () { ga('intrekken=' + w.id); }, 'klein');
    else if (e.status === 'gekozen' && e.wettelijk) actie = h('p', {}, 'Wettelijk verplicht: deze eis kan niet weg.');
    else if (e.status === 'gekozen') actie = knop('Deze eis weghalen', function () { ga('weghalen=' + e.id); }, 'klein');
    return h('details', { class: 'eis', 'data-eisrij': e.id, 'data-status': e.status },
      h('summary', {},
        h('span', { class: 'titel' }, e.titel),
        e.wettelijk ? h('span', { class: 'merk' }, 'wettelijk') : null,
        e.herkomst === 'toegevoegd' ? h('span', { class: 'merk' }, 'toegevoegd') : null,
        wacht ? h('span', { class: 'merk wacht' }, 'weghalen wacht op Kantoor') : null,
        e.rechtmatigheid.status === 'bij-kantoor' && !wacht ? h('span', { class: 'merk wacht' }, 'bij Kantoor') : null,
        e.regel === 'wijziging' && e.status === 'afgevallen' ? h('span', { class: 'merk' }, 'weggehaald') : null),
      h('div', { class: 'eis-in' },
        h('dl', {},
          h('dt', {}, e.status === 'gekozen' ? 'Waarom deze eis geldt' : 'Waarom deze eis niet geldt'), h('dd', {}, e.reden),
          h('dt', {}, 'Bron'), h('dd', {}, e.bron || 'Geen bron opgegeven'),
          h('dt', {}, 'Oordeel van het Kantoor'), h('dd', {}, e.rechtmatigheid.toelichting + (Opslag.leesKantoor().voorbeeld && e.rechtmatigheid.status === 'rechtmatig' ? ' (voorbeeld, geen echt oordeel)' : ''))),
        uitklap('stil-detail', 'De tekst van de eis', h('ol', {}, e.tekst.map(function (l) { return h('li', {}, l); }))),
        actie));
  }
  function schermEisen(nietGeldend) {
    terugNaarOverzicht = true;
    var d = S.dossier, t = tellingen(d);
    tekenUitkomst(true);
    tekenBalk(4, 0.5);
    var lijst = h('div', {});
    var status = nietGeldend ? 'afgevallen' : 'gekozen';
    function vul() {
      var z = zoek.trim().toLowerCase();
      var eisen = d.eisen.filter(function (e) { return e.status === status && (!z || (e.titel + ' ' + e.hoofdstuk).toLowerCase().indexOf(z) >= 0); });
      eisen.sort(function (a, b) { return (b.wijzigingId ? 1 : 0) - (a.wijzigingId ? 1 : 0); });
      var hoofdstukken = eisen.map(function (e) { return e.hoofdstuk; }).filter(function (x, i, a) { return a.indexOf(x) === i; });
      zet(lijst, hoofdstukken.map(function (hk) { return [h('h3', {}, hk), eisen.filter(function (e) { return e.hoofdstuk === hk; }).map(eisRij)]; }),
        eisen.length ? null : h('p', { class: 'toelichting' }, 'Geen eis met dit woord in de titel.'));
    }
    zet(hoofd,
      h('p', { class: 'teller' }, 'Eisen'),
      titel(nietGeldend ? 'Deze eisen gelden niet voor u' : 'Dit komt in uw contract'),
      h('p', { class: 'toelichting' }, 'Tik een eis aan voor de reden en de bron.'),
      h('div', { class: 'tabs' },
        knop('Gelden (' + t.gekozen + ')', function () { ga('eisen'); }, 'klein', { 'aria-pressed': nietGeldend ? 'false' : 'true', 'data-tab': 'wel' }),
        knop('Gelden niet (' + t.afgevallen + ')', function () { ga('eisen=niet'); }, 'klein', { 'aria-pressed': nietGeldend ? 'true' : 'false', 'data-tab': 'niet' }),
        vast() ? null : knop('+ Eis toevoegen', function () { ga('toevoegen'); }, 'klein', { 'data-actie': 'toevoegen' })),
      h('label', { class: 'veld', for: 'zoek' }, 'Zoek in de titels', h('input', { id: 'zoek', type: 'search', value: zoek, oninput: function () { zoek = this.value; vul(); } })),
      lijst);
    vul();
    tekenVoet(knop('Antwoorden', function () { ga('overzicht'); }),
      vast() ? verderKnop('Naar het contractsjabloon', function () { ga('contract'); }) : verderKnop('Naar het Kantoor', function () { ga('kantoor'); }), 'Enter');
  }

  // ---------------------------------------------------------------------------------------- wijzigen met reden
  var W = null;
  function schermWijziging(soortW, arg, nieuw) {
    if (nieuw || !W) W = { soort: soortW, arg: arg, stap: soortW === 'toevoegen' ? 'eis' : 'waarom', titel: '', tekst: '', bron: '', redenSoort: null, reden: '', fout: '', klaar: null };
    var d = S.dossier;
    tekenUitkomst(true);
    tekenBalk(4, 0.7);
    var fout = h('p', { class: 'fout', role: 'alert' }, W.fout);
    var eis = soortW === 'weghalen' ? d.eisen.filter(function (e) { return e.id === arg; })[0] : null;
    if (soortW === 'weghalen' && !eis) { ga('eisen'); return; }

    if (W.klaar) {
      var k = W.klaar;
      zet(hoofd, h('p', { class: 'teller' }, 'Eisen'), titel(k.kop),
        h('div', { class: 'gevolg' + (k.wacht ? ' twijfel' : '') },
          h('p', { class: 'kop' }, k.zin),
          h('p', {}, k.uitleg)));
      tekenVoet(null, verderKnop('Terug naar de eisen', function () { W = null; ga('eisen'); }), 'Enter');
      return;
    }

    if (W.stap === 'eis') {
      var t = h('input', { id: 'eis-titel', type: 'text', value: W.titel, 'data-focus': true, oninput: function () { W.titel = this.value; } });
      var tx = h('textarea', { id: 'eis-tekst', rows: '4', oninput: function () { W.tekst = this.value; } }, W.tekst);
      var br = h('input', { id: 'eis-bron', type: 'text', value: W.bron, oninput: function () { W.bron = this.value; } });
      zet(hoofd, h('p', { class: 'teller' }, 'Eis toevoegen, 1 van 2'), titel('Wat moet de leverancier doen?'),
        h('label', { class: 'veld', for: 'eis-titel' }, 'Korte naam', t),
        h('label', { class: 'veld', for: 'eis-tekst' }, 'De eis', h('small', {}, 'In gewone zinnen. Elke regel wordt een lid.'), tx),
        h('label', { class: 'veld', for: 'eis-bron' }, 'Waar steunt dit op? (mag leeg)', br), fout);
      tekenVoet(knop('Annuleer', function () { W = null; ga('eisen'); }), verderKnop('Verder', function () {
        if (!W.titel.trim() || !W.tekst.trim()) { W.fout = 'Geef een korte naam en de eis zelf.'; teken(); return; }
        W.stap = 'waarom'; W.fout = ''; teken(); hoofd.querySelector('h1').focus();
      }), 'Enter');
      return;
    }

    var intrek = soortW === 'intrekken';
    var kopTekst = soortW === 'weghalen' ? 'Waarom moet "' + eis.titel + '" weg?' : intrek ? 'Waarom trekt u dit in?' : 'Waarom hoort "' + W.titel + '" erbij?';
    function kiesSoort(w) { return function () { W.redenSoort = w; W.fout = ''; teken(); var r = document.getElementById('wreden'); r.focus(); }; }
    zet(hoofd, h('p', { class: 'teller' }, soortW === 'toevoegen' ? 'Eis toevoegen, 2 van 2' : 'Eisen'), titel(kopTekst),
      uitklap('waarom', 'Waarom vragen we dit?', h('p', {}, 'Niets verandert zonder reden. Het Kantoor (de centrale juristen) leest die reden terug, en zij staat in het dossier.')),
      intrek ? null : h('div', { class: 'keuzes' },
        keuzeKnop({ waarde: 'tenderspecifiek', toets: '1', tekst: 'Alleen voor deze aankoop', gekozen: W.redenSoort === 'tenderspecifiek', doe: kiesSoort('tenderspecifiek') }),
        keuzeKnop({ waarde: 'fout-in-systeem', toets: '2', tekst: 'Fout in het systeem: dit moet overal anders', gekozen: W.redenSoort === 'fout-in-systeem', doe: kiesSoort('fout-in-systeem') })),
      h('label', { class: 'veld', for: 'wreden', style: 'margin-top:20px' }, 'In een zin', h('small', {}, 'Minstens tien tekens.'),
        h('textarea', { id: 'wreden', rows: '2', 'data-enter': true, 'data-focus': intrek, oninput: function () { W.reden = this.value; } }, W.reden)),
      fout);
    tekenVoet(knop('Annuleer', function () { W = null; ga('eisen'); }), verderKnop(soortW === 'weghalen' ? 'Haal weg' : intrek ? 'Trek in' : 'Voeg toe', voerDoor), 'Enter');
  }
  function voerDoor() {
    var d = S.dossier;
    if (W.soort !== 'intrekken' && !W.redenSoort) { W.fout = 'Kies eerst 1 of 2.'; teken(); return; }
    var w = { soort: W.soort, redenSoort: W.redenSoort || 'tenderspecifiek', reden: W.reden, door: door() };
    if (W.soort === 'weghalen') w.eisId = W.arg;
    if (W.soort === 'intrekken') w.wijzigingId = W.arg;
    if (W.soort === 'toevoegen') w.eis = { titel: W.titel, tekst: W.tekst.split('\n').map(function (x) { return x.trim(); }).filter(Boolean), hoofdstuk: '', bron: W.bron };
    var na;
    try { na = Kern.pasWijzigingToe(d, w); } catch (e) { W.fout = e.message; teken(); document.getElementById('wreden').focus(); return; }
    var laatste = na.wijzigingen[na.wijzigingen.length - 1], wacht = laatste.status === 'wacht-op-kantoor';
    S.dossier = na; bewaar();
    zeg('');
    W.klaar = {
      zin: tellingen(na).zin, wacht: wacht,
      kop: W.soort === 'toevoegen' ? 'De eis staat erbij' : W.soort === 'intrekken' ? 'Ingetrokken' : wacht ? 'Gevraagd, nog niet weg' : 'De eis is eruit',
      uitleg: W.soort === 'intrekken' ? 'De eerdere wijziging telt niet meer.'
        : W.soort === 'toevoegen' ? 'Hij is gemarkeerd. Het Kantoor moet hem nog goedkeuren voordat het contract definitief kan worden.'
        : wacht ? 'Dit is een kern-eis. Hij blijft in het contract tot het Kantoor akkoord geeft.'
        : w.redenSoort === 'fout-in-systeem' ? 'Uw melding gaat ook naar het Kantoor, zodat het overal kan worden aangepast.' : 'Alleen voor deze aankoop. Uw reden staat in het dossier.',
    };
    teken();
    hoofd.querySelector('h1').focus();
  }

  // ---------------------------------------------------------------------------------------- Kantoor
  var ZAAKNAAM = { 'eis-toevoegen': 'Nieuwe eis beoordelen', 'eis-weghalen': 'Eis weghalen', 'eis-wijzigen': 'Eis wijzigen', 'niveau-verlagen': 'Lager niveau', rechtmatigheid: 'Mogen deze eisen zo?', 'ter-kennisname': 'Ter kennisname: eis weggehaald' };
  var UITKOMST = { goedgekeurd: 'goedgekeurd', afgewezen: 'afgewezen', aangepast: 'goedgekeurd met een andere tekst' };
  var antwoorden = {}; // getypte, nog niet verstuurde antwoorden per zaak
  function datum(iso) { return new Date(iso).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' }); }
  function openVraag(z) { return z.status === 'open' ? (z.vragen || []).filter(function (v) { return !v.antwoord; })[0] : null; }
  // Wat zou er nu naar het Kantoor gaan? Een proefzending; er wordt niets bewaard.
  function proefZending(kantoor) {
    if (vast()) return null;
    var z = Kern.stuurNaarKantoor(kantoor, { dossier: S.dossier, door: door() });
    return { teSturen: z.dossier !== S.dossier, nieuw: z.kantoor.zaken.slice(kantoor.zaken.length), dossier: z.dossier };
  }
  function zaakKaart(z, status, neutraal, extra) {
    var d = S.dossier;
    var titels = z.voorstel.eis ? [z.voorstel.eis.titel] : z.voorstel.eisIds.map(function (id) { return d.eisen.filter(function (x) { return x.id === id; })[0]; })
      .filter(function (e) { return e && (z.soort !== 'rechtmatigheid' || e.status === 'gekozen'); }).map(function (e) { return e.titel; });
    return h('div', { class: 'zaak', 'data-zaak': z.soort, 'data-zaakid': z.id },
      h('p', { class: 'status' + (neutraal ? ' neutraal' : '') }, status),
      h('p', {}, h('b', {}, ZAAKNAAM[z.soort] || z.soort), titels.length === 1 ? ': ' + titels[0] : '',
        z.herkomst.van === 'voorbeeld' ? [' ', h('span', { class: 'merk' }, 'voorbeeld')] : null),
      h('p', { class: 'toelichting', style: 'margin:0;font-size:15px' }, z.voorstel.reden),
      titels.length > 1 ? uitklap('stil-detail', 'Welke eisen van uw dossier?', h('ul', {}, titels.map(function (x) { return h('li', {}, x); }))) : null,
      extra || null);
  }
  function antwoordBlok(z) {
    var vraag = openVraag(z), fout = h('p', { class: 'fout', role: 'alert' });
    var veld = h('textarea', { id: 'antwoord-' + z.id, rows: '3', oninput: function () { antwoorden[z.id] = this.value; fout.textContent = ''; } }, antwoorden[z.id] || '');
    return h('div', { class: 'vraagblok' },
      h('p', {}, h('b', {}, 'Vraag van het Kantoor: '), vraag.vraag),
      h('p', { class: 'toelichting', style: 'font-size:15px' }, 'Gesteld door ' + vraag.door.wie + ' op ' + datum(vraag.door.wanneer) + '.'),
      h('label', { class: 'veld', for: 'antwoord-' + z.id }, 'Uw antwoord', h('small', {}, 'Minstens tien tekens.'), veld),
      fout,
      knop('Verstuur uw antwoord', function () {
        try {
          var uit = Kern.stuurNaarKantoor(Opslag.leesKantoor(), { dossier: S.dossier, door: door(), antwoorden: [{ zaakId: z.id, antwoord: veld.value }] });
          Opslag.schrijfKantoor(uit.kantoor); S.dossier = uit.dossier;
        } catch (e) { fout.textContent = e.message; veld.focus(); return; }
        delete antwoorden[z.id];
        verwerk(); bewaar(); teken();
        zeg('Uw antwoord is verstuurd.');
        hoofd.querySelector('h1').focus();
      }, 'hoofd', { 'data-actie': 'antwoord' }));
  }
  function werkbankLink() { return h('p', {}, h('a', { href: '../werkbank/index.html', 'data-actie': 'werkbank' }, 'Open de werkbank van het Kantoor')); }
  function schermKantoor() {
    terugNaarOverzicht = true;
    verwerk();
    var d = S.dossier;
    tekenUitkomst(true);
    tekenBalk(5, 0.4);
    var k = Opslag.leesKantoor();
    var kantoorLeeg = !k.zaken.length && !Object.keys(k.bibliotheek).length;
    var zending = proefZending(k), teSturen = !!zending && zending.teSturen;
    var bestaand = k.zaken.filter(function (z) {
      return z.herkomst.dossierId === d.id || d.eisen.some(function (e) { return e.status === 'gekozen' && e.rechtmatigheid.zaakId === z.id; });
    });
    var nieuw = zending ? zending.nieuw : [];
    var metVraag = bestaand.filter(openVraag);
    var t = tellingen(d);
    // Wat na versturen nog geen zaak heeft, blijft bij de ambtenaar: dat zegt de kern, niet het scherm.
    var lokaal = (zending ? zending.dossier : d).wijzigingen.filter(function (w) { return w.soort !== 'intrekken' && w.status === 'geldt' && !w.zaakId; });
    function ingetrokken(z) { var w = z.herkomst.dossierId === d.id && z.herkomst.wijzigingId && wijzigingVan(z.herkomst.wijzigingId); return w && w.status === 'ingetrokken'; }
    function kaart(z) {
      if (openVraag(z) && !ingetrokken(z)) return zaakKaart(z, 'Terug met een vraag: nu u', false, vast() ? null : antwoordBlok(z));
      var verstuurd = 'Verstuurd op ' + datum(z.herkomst.wanneer);
      var status = z.status === 'ingetrokken' ? 'Ingetrokken; het Kantoor hoeft er niet meer naar te kijken'
        : ingetrokken(z) && z.status === 'open' ? 'U trok dit in; bij het Kantoor staat de zaak nog open'
        : z.status !== 'open' ? 'Besloten: ' + (UITKOMST[z.besluit.uitkomst] || z.besluit.uitkomst)
        : z.soort === 'ter-kennisname' ? verstuurd + ', ter kennisname; de eis is al weg' : verstuurd + ', wacht op een besluit';
      var extra = [
        z.besluit ? h('p', { style: 'margin:6px 0 0;font-size:15px' }, z.besluit.door.wie + ': ' + z.besluit.reden) : null,
        (z.vragen || []).filter(function (v) { return v.antwoord; }).map(function (v) {
          return h('p', { style: 'margin:6px 0 0;font-size:15px' }, 'Vraag: ' + v.vraag + ' Uw antwoord: ' + v.antwoord.tekst);
        })];
      return zaakKaart(z, status, z.status !== 'open' || z.soort === 'ter-kennisname' || ingetrokken(z), extra);
    }
    var kop2 = metVraag.length ? 'Het Kantoor heeft een vraag' : teSturen ? 'Dit moet naar het Kantoor'
      : bestaand.some(function (z) { return z.status === 'open'; }) ? 'Dit ligt bij het Kantoor' : 'Zo staat het bij het Kantoor';
    zet(hoofd,
      h('p', { class: 'teller' }, 'Kantoor'),
      titel(kop2),
      begrip('kantoor'),
      k.voorbeeld ? h('p', { class: 'noot', 'data-voorbeeldkantoor': true }, 'Voorbeeld-Kantoor: de beoordeling van de bibliotheek is geen echt oordeel van een jurist.') : null,
      t.nogNietBeoordeeld === t.gekozen ? h('p', { class: 'wacht-op', 'data-wachtstand': true }, 'Het Kantoor heeft deze eisen nog niet beoordeeld.') : null,
      nieuw.map(function (z) { return zaakKaart(z, 'Nog niet verstuurd'); }),
      bestaand.map(kaart),
      lokaal.length ? [h('h2', {}, 'Blijft bij u'), lokaal.map(function (w) {
        var e = d.eisen.filter(function (x) { return x.id === w.eisId; })[0];
        return h('div', { class: 'zaak' }, h('p', { class: 'status neutraal' }, 'Gaat niet naar het Kantoor'), h('p', {}, h('b', {}, w.soort === 'weghalen' ? 'Weggehaald' : w.soort === 'niveau' ? 'Ander niveau' : 'Wijziging'), e ? ': ' + e.titel : ''), h('p', { class: 'toelichting', style: 'margin:0;font-size:15px' }, w.reden));
      })] : null,
      teSturen ? h('div', { class: 'rij-knoppen' }, knop('Eerst het contractsjabloon bekijken', function () { ga('contract'); }, 'klein', { 'data-actie': 'contract' })) : null,
      werkbankLink(),
      h('p', { class: 'toelichting', style: 'font-size:15px' }, 'Demo: versturen bewaart de zaak alleen in deze browser.'),
      kantoorLeeg && !vast() ? h('div', { class: 'demo' }, h('span', { class: 'merk' }, 'demo'),
        knop('Gebruik het voorbeeld-Kantoor', function () {
          var vers = Opslag.leesKantoor();
          if (!vers.zaken.length && !Object.keys(vers.bibliotheek).length) Opslag.zetVoorbeeldKantoor(nu());
          verwerk(); teken(); hoofd.querySelector('h1').focus();
        }, 'klein', { 'data-actie': 'voorbeeldkantoor' }),
        h('p', {}, 'Een voorbeeldjurist keurt dan de bibliotheek goed. Geen echt besluit.')) : null);
    var terug = knop('Eisen', function () { ga('eisen'); });
    if (teSturen) {
      tekenVoet(terug, verderKnop('Verstuur naar het Kantoor', function () {
        var z = Kern.stuurNaarKantoor(Opslag.leesKantoor(), { dossier: S.dossier, door: door() });
        Opslag.schrijfKantoor(z.kantoor); S.dossier = z.dossier; verwerk(); bewaar(); teken();
        zeg('Verstuurd naar het Kantoor.');
        hoofd.querySelector('h1').focus();
      }), 'Enter');
    } else {
      tekenVoet(terug, verderKnop('Naar het contractsjabloon', function () { ga('contract'); }), 'Enter');
    }
  }

  // ---------------------------------------------------------------------------------------- contract
  function blok(b) {
    if (b.soort === 'kop') return h('h3', {}, b.tekst);
    if (b.soort === 'alinea' || b.soort === 'melding') return h('p', {}, b.tekst);
    if (b.soort === 'lijst') return h('ul', {}, b.punten.map(function (p) { return h('li', {}, p); }));
    if (b.soort === 'tabel') return h('div', { class: 'tabelrol', tabindex: '0', role: 'region', 'aria-label': 'Tabel' }, h('table', {},
      h('thead', {}, h('tr', {}, b.kolommen.map(function (k) { return h('th', {}, k); }))),
      h('tbody', {}, b.rijen.map(function (r) { return h('tr', {}, r.map(function (c) { return h('td', {}, c); })); }))));
    var e = b.eis;
    return h('article', { 'data-eis': e.id },
      h('h4', {}, e.nummer + ' ' + e.titel + (e.markering ? ' (' + e.markering + ')' : '')),
      h('ol', {}, e.leden.map(function (l) { return h('li', {}, l); })),
      h('p', {}, 'Bron: ' + (e.bron || 'geen bron opgegeven')),
      e.voetnoten.length ? h('ul', {}, e.voetnoten.map(function (v) { return h('li', {}, v); })) : null);
  }
  function download(vorm) {
    var f = Kern.exporteer(Kern.maakDocument(S.dossier), vorm);
    var url = URL.createObjectURL(new Blob([f.inhoud], { type: typeof f.inhoud === 'string' ? f.mime + ';charset=utf-8' : f.mime }));
    var a = h('a', { href: url, download: f.naam });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    var m = document.getElementById('gedaan');
    if (m) m.textContent = 'Gedownload: ' + f.naam;
  }
  var AAN_ZET = { ambtenaar: 'Nu bent u aan zet.', kantoor: 'Nu is het Kantoor aan zet.' };
  var BIJ_KANTOOR = ['eis-niet-rechtmatig', 'wacht-op-kantoor', 'vraag-van-kantoor'];
  function schermContract() {
    terugNaarOverzicht = true;
    verwerk();
    var d = S.dossier, doc = Kern.maakDocument(d), t = doc.tellingen, klaar = vast();
    var afgetekend = klaar && d.logboek.find(function (r) { return r.actie === 'definitief'; });
    var redenen = klaar ? [] : d.poort.redenen.filter(function (r) { return r.blokkeert; });
    var letop = klaar ? [] : d.poort.redenen.filter(function (r) { return !r.blokkeert; });
    var zending = proefZending(Opslag.leesKantoor());
    var kantoorTaak = !klaar && !d.poort.mag && (zending.teSturen || redenen.some(function (r) { return BIJ_KANTOOR.indexOf(r.code) >= 0; }));
    tekenUitkomst(true);
    tekenBalk(5, 1);
    var bekijk = knop('Bekijk het contractsjabloon', function () {
      var aan = druk.className.indexOf('zichtbaar') < 0;
      druk.className = 'drukwerk' + (aan ? ' zichtbaar' : '');
      this.textContent = aan ? 'Verberg het contractsjabloon' : 'Bekijk het contractsjabloon';
      this.setAttribute('aria-expanded', aan ? 'true' : 'false');
      if (aan) druk.scrollIntoView({ block: 'start' });
    }, '', { 'aria-expanded': 'false', 'data-actie': 'lees' });
    var word = knop(klaar ? 'Download het contract (Word)' : 'Download het concept (Word)', function () { download('docx'); }, '', { 'data-actie': 'download-docx' });
    var tekent = !S.wie || S.wie === 'Voorbeeld' ? h('input', { id: 'tekent', type: 'text', autocomplete: 'name' }) : null;
    var bevestigfout = h('p', { class: 'fout', role: 'alert' });
    var bevestig = h('div', { class: 'bevestig', hidden: true },
      h('p', {}, 'Daarna kan in dit dossier niets meer worden gewijzigd.'),
      tekent ? h('label', { class: 'veld', for: 'tekent' }, 'Uw naam', h('small', {}, 'Komt bij het besluit in het dossier.'), tekent) : null,
      bevestigfout,
      knop('Ja, maak definitief', function () {
        if (tekent) {
          if (!tekent.value.trim()) { bevestigfout.textContent = 'Vul uw naam in.'; tekent.focus(); return; }
          S.wie = tekent.value.trim();
        }
        try { S.dossier = Kern.maakDefinitief(S.dossier, door()); } catch (e) { zeg(e.message); verwerk(); teken(); return; }
        bewaar(); teken(); hoofd.querySelector('h1').focus();
      }, 'hoofd', { 'data-actie': 'bevestig' }));
    zet(hoofd,
      h('p', { class: 'teller' }, 'Contract'),
      titel(klaar ? 'Uw contract is definitief' : d.poort.mag ? 'Uw contract kan definitief' : 'Uw contract is nog een concept'),
      h('div', { class: 'slot', 'data-stempel': doc.stempel, 'data-tellingen': JSON.stringify(t), 'data-niveau': d.niveau.geldend, 'data-eisen': t.gekozen, 'data-mag': String(d.poort.mag), 'data-aanzet': d.poort.aanZet },
        h('p', { class: 'groot' }, doc.stempel),
        h('p', { class: 'contractniveau' }, standKop(d)),
        afgetekend ? h('p', { class: 'toelichting', 'data-afgetekend': true }, 'Definitief gemaakt door ' + afgetekend.naam + ' op ' + datum(afgetekend.wanneer) + '.') : null,
        h('p', { 'data-telling': true }, t.zin),
        uitklap('stil-detail', 'Wat telt er mee?', t.uitleg.map(function (z) { return h('p', {}, z); }))),
      Opslag.leesKantoor().voorbeeld ? h('p', { class: 'noot' }, 'Beoordeeld door het voorbeeld-Kantoor: geen echt oordeel van een jurist.') : null,
      !klaar && t.nogNietBeoordeeld === t.gekozen ? h('p', { class: 'wacht-op', 'data-wachtstand': true }, 'Het Kantoor heeft deze eisen nog niet beoordeeld.') : null,
      AAN_ZET[d.poort.aanZet] && !klaar ? h('p', { 'data-aan-zet': true }, h('b', {}, AAN_ZET[d.poort.aanZet])) : null,
      redenen.length ? [h('h2', {}, 'Waarom nog niet definitief'), h('ul', { class: 'redenen' }, redenen.map(function (r) { return h('li', {}, r.tekst); }))] : null,
      letop.length ? uitklap('stil-detail', 'Nog iets om op te letten', h('ul', { class: 'redenen' }, letop.map(function (r) { return h('li', {}, r.tekst); }))) : null,
      bevestig,
      h('div', { class: 'rij-knoppen' }, klaar ? null : word, bekijk),
      h('p', { id: 'gedaan', role: 'status', class: 'toelichting' }),
      uitklap('stil-detail', 'Andere bestandsvormen en printen', h('div', { class: 'rij-knoppen' },
        knop('Webpagina', function () { download('html'); }, 'klein', { 'data-actie': 'download-html' }),
        knop('Tekst', function () { download('markdown'); }, 'klein', { 'data-actie': 'download-md' }),
        knop('Eisenlijst (CSV)', function () { download('csv'); }, 'klein', { 'data-actie': 'download-csv' }),
        knop('Print of bewaar als pdf', function () { window.print(); }, 'klein', { 'data-actie': 'print' }))),
      h('p', { class: 'toelichting', style: 'font-size:15px' }, doc.voetnoot));
    zet(druk, h('h1', {}, doc.titel), h('p', {}, h('span', { class: 'stempel' }, doc.stempel), ' · kenmerk ' + doc.kenmerk),
      doc.delen.map(function (deel) { return h('section', { 'data-deel': deel.soort }, h('h2', {}, deel.titel), deel.blokken.map(blok)); }),
      h('p', {}, doc.voetnoot));
    var hoofdknop;
    if (klaar) hoofdknop = verderKnop('Download het contract (Word)', function () { download('docx'); });
    // Definitief maken is onomkeerbaar: nooit met een losse Enter, en pas na een tweede keer drukken.
    else if (d.poort.mag) hoofdknop = knop('Maak definitief', function () { bevestig.hidden = false; (tekent || bevestig.querySelector('button')).focus(); bevestig.scrollIntoView({ block: 'center' }); }, 'hoofd', { 'data-actie': 'definitief' });
    else if (kantoorTaak) hoofdknop = verderKnop('Naar het Kantoor', function () { ga('kantoor'); }, { 'data-actie': 'naar-kantoor' });
    else hoofdknop = verderKnop('Naar wat openstaat', function () { ga('overzicht'); });
    tekenVoet(knop('Eisen', function () { ga('eisen'); }), hoofdknop, d.poort.mag && !klaar ? null : 'Enter');
  }

  // ---------------------------------------------------------------------------------------- toetsen
  function verder() { var k = voet.querySelector('[data-verder]'); if (k) k.click(); }
  document.addEventListener('keydown', function (e) {
    var doel = e.target, tag = doel.tagName;
    var veld = tag === 'TEXTAREA' || tag === 'INPUT' || tag === 'SELECT';
    if (e.key === 'Enter') {
      if (e.repeat) { e.preventDefault(); return; }
      if (veld) {
        // In een tekstvak is Enter een nieuwe regel, behalve bij een reden (daar: verder; Shift+Enter voor een regel).
        if (tag === 'TEXTAREA' && !(e.metaKey || e.ctrlKey) && (e.shiftKey || !(doel.hasAttribute('data-enter') || doel.id === 'reden' || doel.id === 'onderbouwing'))) return;
        if (doel.id === 'zoek') return;
        e.preventDefault();
        if (doel.id === 'wie-naam' && !document.getElementById('wie-org').value.trim()) { document.getElementById('wie-org').focus(); return; }
        if (doel.id === 'reden') { V.reden = doel.value; pasToe(); bewaar(); }
        if (doel.id === 'onderbouwing') { V.onderbouwing = doel.value; V.deel = { scope: { toegangLeverancier: 'nee', toegangOnderbouwing: V.onderbouwing } }; pasToe(); bewaar(); }
        verder();
        return;
      }
      // Op een al gekozen antwoord is Enter "verder"; andere knoppen en uitklappers doen hun eigen ding.
      if (doel.classList && doel.classList.contains('keuze') && doel.getAttribute('aria-pressed') !== 'true') return;
      if ((tag === 'BUTTON' || tag === 'A' || tag === 'SUMMARY') && !(doel.classList.contains('keuze'))) return;
      e.preventDefault();
      verder();
      return;
    }
    if (veld || e.metaKey || e.ctrlKey || e.altKey || e.key.length !== 1) return;
    var k = hoofd.querySelector('.keuze[data-toets="' + e.key.toUpperCase().replace(/[^A-Z0-9]/g, '') + '"]');
    if (k) { e.preventDefault(); k.focus({ preventScroll: true }); k.click(); }
  });
  document.querySelector('[data-actie="naar-inhoud"]').addEventListener('click', function (e) {
    e.preventDefault(); var t = hoofd.querySelector('h1'); if (t) t.focus();
  });
  window.addEventListener('hashchange', function () {
    if (route().indexOf('vraag=') !== 0) V = null;
    else if (V && 'vraag=' + V.id !== route()) V = null;
    teken();
  });
  // Iets bewaard in een ander tabblad (bijvoorbeeld een besluit op de werkbank): meteen in beeld.
  Opslag.bijWijziging(function () {
    var anders = false;
    if (S.dossier && geschreven) {
      var vers = null;
      try { vers = Opslag.leesDossier(S.dossier.id); } catch (e) { return; }
      if (!vers) { S = leeg(); V = null; W = null; geschreven = null; ga('start'); return; }
      var tekst = Kern.bewaar(vers);
      if (tekst !== geschreven) { S.dossier = vers; geschreven = tekst; anders = true; }
      if (verwerk()) anders = true;
      if (anders) V = null;
    }
    // Op een invulscherm tekenen we alleen opnieuw als uw eigen dossier veranderde: anders raakt u uw tekst kwijt.
    if (W || (!anders && route().indexOf('vraag=') === 0)) return;
    var actief = document.activeElement && document.activeElement.id;
    teken();
    var terug = actief && document.getElementById(actief);
    if (terug) terug.focus({ preventScroll: true });
  });
  if (route() === '' || route() === 'start') terugNaarOverzicht = false;
  teken();
})();
