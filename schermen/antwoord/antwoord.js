// De antwoordpagina: één vraag ("Wat wil je inkopen?") en daarna één antwoord met bronnen, verfijning en
// vervolgvragen. Alles over niveau, eisen, poort, Kantoor en document komt uit de kern (globalThis.Kern);
// dit bestand tekent alleen en onthoudt wat er open staat. Concept, opgesteld met hulp van AI.
'use strict';
(function () {
  var Kern = window.Kern, app = document.getElementById('app'), live = document.getElementById('live');
  var N = Kern.naslag();
  var SLEUTEL = 'schermen.antwoord';
  var JNW = [['ja', 'Ja'], ['nee', 'Nee'], ['weet-ik-niet', 'Weet ik niet']];

  // ---------------------------------------------------------------- toestand
  var S = { dossier: null, kantoor: null, vraag: '', persoon: '', klaar: {}, kaart: null, open: {}, draden: [], teller: 0 };
  var tijdelijk = { fout: null, wachtReden: null, veranderd: '', invoer: {}, vers: null };

  function bewaarStand() {
    try {
      localStorage.setItem(SLEUTEL, JSON.stringify({ dossier: S.dossier && Kern.bewaar(S.dossier), kantoor: S.kantoor, vraag: S.vraag,
        persoon: S.persoon, klaar: S.klaar, kaart: S.kaart, teller: S.teller }));
    } catch (e) { /* zonder opslag werkt de pagina ook */ }
  }
  function haalStand() {
    try {
      var x = JSON.parse(localStorage.getItem(SLEUTEL) || 'null');
      if (!x) return;
      S.kantoor = x.kantoor || null; S.vraag = x.vraag || ''; S.persoon = x.persoon || ''; S.klaar = x.klaar || {}; S.kaart = x.kaart || null; S.teller = x.teller || 0;
      S.dossier = x.dossier ? Kern.laad(x.dossier) : null;
    } catch (e) { S.dossier = null; }
  }
  function door() { return { wie: S.persoon.trim() || 'Ambtenaar', rol: 'ambtenaar', wanneer: new Date().toISOString() }; }
  function tellingen(d) { return Kern.maakDocument(d, { delen: [] }).tellingen; }
  function zeg(t) { live.textContent = ''; setTimeout(function () { live.textContent = t; }, 30); }

  // ---------------------------------------------------------------- hulp voor het tekenen
  function h(naam, attrs) {
    var e = document.createElement(naam), i, k, v;
    for (k in attrs || {}) {
      v = attrs[k];
      if (v == null || v === false) continue;
      if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v);
      else if (k === 'value') e.value = v;
      else if (k === 'checked') e.checked = !!v;
      else e.setAttribute(k, v === true ? '' : v);
    }
    for (i = 2; i < arguments.length; i++) voeg(e, arguments[i]);
    return e;
  }
  function voeg(e, kind) {
    if (kind == null || kind === false || kind === '') return;
    if (Array.isArray(kind)) kind.forEach(function (x) { voeg(e, x); });
    else e.appendChild(typeof kind === 'object' ? kind : document.createTextNode(String(kind)));
  }
  function knop(tekst, doe, f, klasse, extra) {
    var a = { type: 'button', class: klasse || 'btn', onclick: doe, 'data-f': f };
    for (var k in extra || {}) a[k] = extra[k];
    return h('button', a, tekst);
  }
  // Een uitklapper waarvan de inhoud pas wordt getekend als hij open is; de stand blijft bij opnieuw tekenen.
  function uitklap(sleutel, kop, inhoud, klasse, attrs) {
    var a = { class: klasse || 'rij' };
    for (var k in attrs || {}) a[k] = attrs[k];
    var d = h('details', a, h('summary', { 'data-f': 'u:' + sleutel }, kop));
    var gevuld = false;
    function vul() { if (!gevuld) { gevuld = true; d.appendChild(inhoud()); } }
    if (S.open[sleutel]) { d.open = true; vul(); }
    d.addEventListener('toggle', function () { S.open[sleutel] = d.open; if (d.open) vul(); });
    return d;
  }
  function invoerveld(sleutel, attrs, soort) {
    var a = { class: 'veld', 'data-f': 'v:' + sleutel, value: tijdelijk.invoer[sleutel] != null ? tijdelijk.invoer[sleutel] : (attrs.begin || ''),
      oninput: function (ev) { tijdelijk.invoer[sleutel] = ev.target.value; } };
    for (var k in attrs) if (k !== 'begin') a[k] = attrs[k];
    return h(soort || 'input', a);
  }
  function waarde(sleutel, anders) { return tijdelijk.invoer[sleutel] != null ? tijdelijk.invoer[sleutel] : (anders || ''); }
  function foutblok(plek) { return tijdelijk.fout && tijdelijk.fout.plek === plek ? h('p', { class: 'melding fout', role: 'alert' }, tijdelijk.fout.tekst) : null; }

  // Opnieuw tekenen met behoud van focus en van de plek op het scherm.
  function teken(naarKop) {
    var a = document.activeElement, f = a && a.getAttribute && a.getAttribute('data-f'), top = f ? a.getBoundingClientRect().top : null;
    app.replaceChildren(location.hash === '#antwoord' && S.dossier ? antwoordpagina() : startpagina());
    if (tijdelijk.wachtReden && !tijdelijk.wachtReden.getoond && app.querySelector('#verlaging')) { tijdelijk.wachtReden.getoond = true; naarKop = '#verlaging'; }
    var doel = naarKop ? app.querySelector(naarKop) : (f ? app.querySelector('[data-f="' + CSS.escape(f) + '"]') : null);
    if (!doel) return;
    doel.focus({ preventScroll: true });
    if (naarKop) doel.scrollIntoView({ block: naarKop === '#verlaging' ? 'center' : 'start' });
    else if (top != null) window.scrollBy(0, doel.getBoundingClientRect().top - top);
  }

  // Elke handeling die de kern kan weigeren loopt hierlangs: een geweigerde aanroep toont de melding van de kern.
  function probeer(plek, doe) {
    tijdelijk.fout = null;
    try { doe(); return true; } catch (e) {
      tijdelijk.fout = { plek: plek, tekst: e.message || String(e) };
      return false;
    }
  }
  function neemOver(nieuw) {
    var oud = S.dossier, a = tellingen(oud), b = tellingen(nieuw), delen = [];
    if (oud.niveau.geldend !== nieuw.niveau.geldend) delen.push('niveau ' + oud.niveau.geldend + ' → ' + nieuw.niveau.geldend);
    if (a.gekozen !== b.gekozen) delen.push(a.gekozen + ' → ' + b.gekozen + ' eisen');
    S.dossier = nieuw;
    tijdelijk.veranderd = delen.length ? 'Net veranderd: ' + delen.join(', ') + '.' : '';
    zeg(tijdelijk.veranderd || 'Niveau ' + nieuw.niveau.geldend + ' en ' + b.gekozen + ' eisen blijven.');
  }
  // Invoer wijzigen. Vraagt de kern om een reden (bij een verlaging), dan komt het reden-vak op die plek.
  function wijzig(deel, plek, reden) {
    tijdelijk.fout = null;
    try {
      neemOver(Kern.wijzigInvoer(S.dossier, deel, door(), reden));
      tijdelijk.wachtReden = null; delete tijdelijk.invoer['verlaging'];
      return true;
    } catch (e) {
      if (e.code === 'reden-verplicht') {
        tijdelijk.wachtReden = { deel: deel, plek: plek };
        if (reden != null) tijdelijk.fout = { plek: plek, tekst: e.message };
      } else tijdelijk.fout = { plek: plek, tekst: e.message };
      return false;
    }
  }
  function verlaagvak(plek, daarna) {
    var w = tijdelijk.wachtReden;
    if (!w || w.plek !== plek) return null;
    return h('form', { class: 'paneel', onsubmit: function (ev) {
      ev.preventDefault();
      if (wijzig(w.deel, plek, waarde('verlaging')) && daarna) daarna();
      bewaarStand(); teken();
    } },
      h('label', { class: 'etiket' }, 'Dit verlaagt het niveau. Waarom klopt dat?', invoerveld('verlaging', { rows: 2, id: 'verlaging' }, 'textarea')),
      foutblok(plek),
      h('div', { class: 'rij-knoppen' }, h('button', { type: 'submit', class: 'btn prim', 'data-f': 'verlaging-ok' }, 'Bevestig'),
        knop('Toch niet', function () { tijdelijk.wachtReden = null; tijdelijk.fout = null; teken(); }, 'verlaging-nee', 'btn kaal')));
  }

  // ---------------------------------------------------------------- start
  function begin(invoer, vraag) {
    var stand = S.kantoor ? S.kantoor.bibliotheek : undefined;
    S.teller += 1;
    S.dossier = Kern.beginDossier(invoer, door(), { id: 'antwoord-' + S.teller, bibliotheekstand: stand });
    S.vraag = vraag; S.open = {}; S.draden = [];
    tijdelijk = { fout: null, wachtReden: null, veranderd: '', invoer: {}, vers: null };
  }
  function naarAntwoord() {
    bewaarStand();
    if (location.hash === '#antwoord') teken('h1'); else location.hash = 'antwoord';
  }
  function stel(vraag) {
    var tekst = vraag.trim();
    if (!tekst) return;
    var v = Kern.stelVoor(tekst), naam = tekst.charAt(0).toUpperCase() + tekst.slice(1);
    begin({ naam: naam.slice(0, 80), omschrijving: tekst, tendersoort: v.tendersoorten.length ? v.tendersoorten[0].id : null }, naam);
    S.klaar = { soort: v.tendersoorten.length > 0 };
    S.kaart = v.tendersoorten.length ? 'gegevens' : 'soort';
    naarAntwoord();
  }
  function startpagina() {
    var veld = h('input', { id: 'vraag', 'data-f': 'vraag', type: 'text', autocomplete: 'off', 'aria-labelledby': 'startkop',
      placeholder: 'Bijvoorbeeld: zaaksysteem voor een gemeente' });
    return h('div', { class: 'start' },
      h('h1', { id: 'startkop', tabindex: '-1' }, 'Wat wil je inkopen?'),
      h('form', { class: 'bak', onsubmit: function (ev) { ev.preventDefault(); stel(veld.value); } },
        h('div', { class: 'blok vraagveld' }, veld, h('button', { type: 'submit', class: 'btn prim', 'data-f': 'stel' }, 'Antwoord'))),
      h('div', { class: 'stapel' },
        h('p', { class: 'stil', style: 'text-align:center' }, 'Of bekijk een uitgewerkt voorbeeld:'),
        h('div', { class: 'suggesties' }, N.voorbeelden.map(function (v) {
          return knop(v.titel, function () { begin(v.invoer, v.titel); S.klaar = { soort: 1, gegevens: 1, levering: 1, organisatie: 1 }; S.kaart = null; naarAntwoord(); }, 'vb:' + v.id, 'sug');
        })),
        S.dossier ? h('p', { style: 'text-align:center' }, h('a', { href: '#antwoord' }, 'Terug naar het laatste antwoord: ' + S.vraag)) : null));
  }

  // ---------------------------------------------------------------- de antwoordpagina
  function antwoordpagina() {
    var d = S.dossier;
    if (S.kantoor && d.status !== 'definitief') d = S.dossier = Kern.verwerkBesluiten(d, S.kantoor, new Date().toISOString());
    var doc = Kern.maakDocument(d);
    var gekozenIds = [];
    doc.delen.forEach(function (x) { if (x.soort === 'eisen') x.blokken.forEach(function (b) { if (b.soort === 'eis') gekozenIds.push(b.eis.id); }); });
    return h('div', { 'data-dossier': d.id, 'data-niveau': d.niveau.geldend, 'data-gekozen': doc.tellingen.gekozen, 'data-afgevallen': doc.tellingen.afgevallen, 'data-ids': gekozenIds.join(' ') },
      h('div', { class: 'boven' }, knop('Nieuwe vraag', function () { history.pushState('', document.title, location.pathname + location.search); teken('h1'); }, 'nieuw', 'btn kaal')),
      h('h1', { tabindex: '-1' }, S.vraag),
      weetregel(d),
      antwoordblok(d),
      d.status === 'definitief' ? null : verfijning(d),
      eisensectie(d, doc),
      vervolg(d, doc),
      h('footer', {}, doc.voetnoot));
  }

  function soortNaam(id) {
    if (!id || id === 'weet-ik-niet') return 'Soort inkoop onbekend';
    return N.tendersoorten.filter(function (t) { return t.id === id; })[0].naam;
  }
  function naamVan(g) { return N.gegevenssoorten.filter(function (x) { return x.id === g; })[0].naam; }

  // Wat de pagina van de ambtenaar weet; elk onderdeel opent de vraag weer.
  function weetregel(d) {
    var inv = d.invoer, delen = [['soort', 'Gelezen als: ' + soortNaam(inv.tendersoort)]];
    var ja = N.gegevenssoorten.filter(function (g) { return inv.gegevens[g.id] === 'ja'; }).map(function (g) { return g.naam; });
    if (S.klaar.gegevens || ja.length) delen.push(['gegevens', ja.length ? 'Met: ' + ja.join(' · ') : 'Gegevens: niets op “ja”']);
    if (inv.scope.leveringsmodel.length) delen.push(['levering', N.scopes.filter(function (x) { return inv.scope.leveringsmodel.indexOf(x.id) >= 0; }).map(function (x) { return x.naam.split(';')[0]; }).join(' · ')]);
    if (inv.organisatie) delen.push(['organisatie', inv.organisatie]);
    return h('div', { class: 'weet', role: 'group', 'aria-label': 'Wat u opgaf, kies om te wijzigen' }, delen.map(function (x) {
      return knop(x[1], function () { S.kaart = x[0]; bewaarStand(); teken('#kaartkop'); }, 'weet:' + x[0], 'btn', { title: 'Wijzig', disabled: d.status === 'definitief' });
    }));
  }

  // ---- het antwoord met genummerde bronnen
  var BRONGROEPEN = [
    { id: 'K', naam: 'Hoe lang kunt u zonder? (K)', stappen: ['K'], bepaalt: ['K', 'beide'] },
    { id: 'D', naam: 'Hoe gevoelig zijn de gegevens? (D)', stappen: ['D', 'onbekend'], bepaalt: ['D', 'beide'] },
    { id: 'M', naam: 'De tabel K × D', stappen: ['cel', 'vloer', 'verzwaring', 'wettelijk-minimum', 'wijziging'], bepaalt: ['vloer', 'verzwaring', 'wettelijk-minimum'] },
    { id: 'S', naam: 'Streefniveau', stappen: ['streef'], bepaalt: [] },
  ];
  function antwoordblok(d) {
    var n = d.niveau;
    var onzeker = n.meldingen.filter(function (m) { return m.ernst === 'blokkeert'; });
    var groepen = BRONGROEPEN.map(function (g) {
      return { g: g, stappen: n.stappen.filter(function (s) { return g.stappen.indexOf(s.stap) >= 0; }) };
    }).filter(function (x) { return x.stappen.length; });
    // Draagt een 'weet-ik-niet' de uitkomst, dan zegt het antwoord dat, en niet de zinnen die doen alsof de gegevens er zijn.
    // Twee zinnen waarom; bepaalt een ondergrens of verzwaring het niveau, dan hoort de derde zin erbij.
    var zinnen = ['vloer', 'verzwaring', 'wettelijk-minimum'].indexOf(n.bepalend) >= 0 ? 3 : 2;
    var tekst = n.uitleg.slice(0, zinnen).join(' ');
    if (n.bepalend === 'onbekend') {
      var stap = n.stappen.filter(function (s) { return s.stap === 'onbekend'; })[0];
      var soort = onzeker.filter(function (m) { return m.code === 'tendersoort-onbekend'; })[0];
      tekst = soort ? soort.tekst : (stap ? stap.reden : tekst);
    }
    function wissel(id) { S.open.bron = S.open.bron === id ? null : id; teken(); }
    var openGroep = groepen.filter(function (x) { return x.g.id === S.open.bron; })[0];
    var botst = n.meldingen.filter(function (m) { return m.code === 'richtlijn-botst' || m.code === 'gegevens-tegenstrijdig' || m.code === 'verlaging-wacht-op-kantoor'; });
    return h('section', { class: 'antwoord' + (onzeker.length ? ' voorlopig' : ''), 'aria-label': 'Antwoord' },
      h('div', { class: 'niveau' }, h('h2', { id: 'antwoordkop', tabindex: '-1' }, (onzeker.length ? 'Voorlopig ' : '') + 'SEAL-niveau ' + n.geldend),
        onzeker.length ? h('span', { class: 'chip warn' }, 'nog niet alles bekend') : null),
      h('p', { class: 'lees' }, tekst, groepen.map(function (x, i) {
        return h('button', { type: 'button', class: 'cijfer', 'data-f': 'c:' + x.g.id, 'aria-label': 'Bron ' + (i + 1) + ': ' + x.g.naam,
          'aria-expanded': S.open.bron === x.g.id ? 'true' : 'false', onclick: function () { wissel(x.g.id); } }, i + 1);
      })),
      tijdelijk.veranderd ? h('p', { class: 'veranderd' }, tijdelijk.veranderd) : null,
      botst.map(function (m) { return h('p', { class: 'melding' }, m.tekst); }),
      h('div', { class: 'bronnen' }, groepen.map(function (x, i) {
        var bepaalt = x.g.bepaalt.indexOf(n.bepalend) >= 0;
        var uit = x.g.id === 'K' ? N.namen.k[n.K] : x.g.id === 'D' ? N.namen.d[n.D] : x.g.id === 'S' ? 'Niveau ' + n.streef + ' telt mee bij de gunning' : 'Geeft niveau ' + n.geldend;
        if (x.g.id === 'S' && n.streef <= n.geldend) uit = 'Niveau ' + n.streef;
        return h('button', { type: 'button', class: 'bronkaart', 'data-f': 'bk:' + x.g.id, 'aria-expanded': S.open.bron === x.g.id ? 'true' : 'false', onclick: function () { wissel(x.g.id); } },
          h('span', { class: 'stil klein' }, (i + 1) + ' · ' + x.g.naam), h('b', {}, uit), bepaalt ? h('span', { class: 'bepaalt' }, '▲ bepaalt het niveau') : null);
      })),
      openGroep ? h('div', { class: 'paneel' }, openGroep.stappen.map(function (s) {
        return h('div', {}, h('p', {}, s.reden.charAt(0).toUpperCase() + s.reden.slice(1)), h('p', { class: 'stil klein' }, 'Regel ' + s.regel + ' · ' + s.bron));
      })) : null,
      uitklap('betekent', 'Wat betekent SEAL-niveau ' + n.geldend + '?', function () {
        return h('div', { class: 'uitleg-in' }, h('p', {}, 'SEAL zegt hoeveel zeggenschap Europa over de dienst en de gegevens moet hebben, van 2 (laagste dat hier geldt) tot 4.'),
          h('p', {}, N.namen.niveau[n.geldend]), (n.bepalend === 'onbekend' ? n.uitleg : n.uitleg.slice(zinnen)).map(function (u) { return h('p', {}, u); }));
      }, 'uitleg'));
  }

  // ---- verfijnen: één vraag tegelijk, onder het antwoord
  var KAARTEN = ['soort', 'gegevens', 'levering', 'organisatie'];
  function verder(kaart) {
    S.klaar[kaart] = 1; tijdelijk.fout = null; tijdelijk.wachtReden = null;
    S.kaart = KAARTEN.filter(function (k) { return !S.klaar[k]; })[0] || null;
    bewaarStand();
    teken(S.kaart ? '#kaartkop' : '#antwoordkop');
  }
  function kaart(titel, id, inhoud) {
    var open = KAARTEN.filter(function (k) { return !S.klaar[k] && k !== id; }).length;
    return h('section', { class: 'bak', 'data-kaart': id }, h('div', { class: 'blok stapel' },
      h('div', { class: 'kaartkop' }, h('h2', { id: 'kaartkop', tabindex: '-1' }, titel),
        h('span', { class: 'stil klein' }, open ? 'daarna nog ' + open : 'laatste vraag')),
      inhoud),
      h('div', { class: 'kin' }, 'Nu niveau ' + S.dossier.niveau.geldend + ', ' + tellingen(S.dossier).gekozen + ' eisen'));
  }
  function seg(naam, huidig, kies, f) {
    return h('div', { class: 'seg', role: 'group', 'aria-label': naam }, JNW.map(function (o) {
      return h('button', { type: 'button', 'data-f': f + ':' + o[0], 'aria-pressed': huidig === o[0] ? 'true' : 'false', onclick: function () { kies(o[0]); } }, o[1]);
    }));
  }
  function verfijning(d) {
    var inv = d.invoer;
    if (!S.kaart) return null;
    if (S.kaart === 'soort') {
      var groepen = {};
      N.tendersoorten.forEach(function (t) { (groepen[t.groep] = groepen[t.groep] || []).push(t); });
      var keuze = h('select', { class: 'veld', id: 'soort', 'data-f': 'soort', 'aria-label': 'Soort inkoop' },
        h('option', { value: 'weet-ik-niet' }, 'Weet ik niet'),
        Object.keys(groepen).map(function (g) { return h('optgroup', { label: g }, groepen[g].map(function (t) { return h('option', { value: t.id }, t.naam); })); }));
      keuze.value = inv.tendersoort || 'weet-ik-niet';
      return kaart('Wat voor soort inkoop is dit?', 'soort', [keuze, foutblok('soort'), verlaagvak('soort', function () { verder('soort'); }),
        h('div', { class: 'rij-knoppen' }, knop('Verder', function () { if (wijzig({ tendersoort: keuze.value }, 'soort')) verder('soort'); else teken(); }, 'soort-ok', 'btn prim'))]);
    }
    if (S.kaart === 'gegevens') {
      var gelezen = Kern.stelVoor(inv.omschrijving).gegevens;
      var rest = {};
      N.gegevenssoorten.forEach(function (g) { if (!inv.gegevens[g.id]) rest[g.id] = 'nee'; });
      return kaart('Welke gegevens spelen een rol?', 'gegevens', [
        h('p', { class: 'stil' }, 'Niet ingevuld telt als “weet ik niet”: dan rekenen we met het strengste.'),
        h('div', {}, N.gegevenssoorten.map(function (g) {
          return h('div', { class: 'gegeven' }, h('div', {}, h('b', {}, g.naam), h('span', { class: 'stil klein' }, g.voorbeeld + (gelezen[g.id] ? ' · staat in uw vraag' : ''))),
            seg(g.naam, inv.gegevens[g.id], function (a) { var deel = {}; deel[g.id] = a; wijzig({ gegevens: deel }, 'gegevens'); bewaarStand(); teken(); }, 'g:' + g.id));
        })),
        foutblok('gegevens'), verlaagvak('gegevens'),
        h('div', { class: 'rij-knoppen' },
          Object.keys(rest).length ? knop('De rest: nee', function () { wijzig({ gegevens: rest }, 'gegevens'); bewaarStand(); teken(); }, 'rest-nee') : null,
          knop('Verder', function () { verder('gegevens'); }, 'gegevens-ok', 'btn prim'))]);
    }
    if (S.kaart === 'levering') {
      var modellen = tijdelijk.invoer.modellen || inv.scope.leveringsmodel.slice();
      var toegang = tijdelijk.invoer.toegang || inv.scope.toegangLeverancier;
      return kaart('Wat doet de leverancier?', 'levering', [
        h('fieldset', {}, h('legend', { class: 'sr' }, 'Wat doet de leverancier?'), N.scopes.map(function (s) {
          return h('label', { class: 'vink' }, h('input', { type: 'checkbox', 'data-f': 's:' + s.id, checked: modellen.indexOf(s.id) >= 0, onchange: function (ev) {
            var i = modellen.indexOf(s.id);
            if (ev.target.checked && i < 0) modellen.push(s.id); else if (!ev.target.checked && i >= 0) modellen.splice(i, 1);
            tijdelijk.invoer.modellen = modellen;
          } }), h('span', {}, s.naam));
        })),
        h('label', { class: 'etiket' }, 'Aantal applicaties (leeg = weet ik niet)', invoerveld('aantal', { type: 'number', min: '1', inputmode: 'numeric', begin: inv.scope.applicaties || '' })),
        h('div', { class: 'gegeven' }, h('div', {}, h('b', {}, 'Kan de leverancier bij uw gegevens?')),
          seg('Toegang van de leverancier', toegang, function (a) { tijdelijk.invoer.toegang = a; teken(); }, 'toegang')),
        toegang === 'nee' ? h('label', { class: 'etiket' }, 'Waaruit blijkt dat?', invoerveld('onderbouwing', { begin: inv.scope.toegangOnderbouwing })) : null,
        foutblok('levering'), verlaagvak('levering', function () { verder('levering'); }),
        h('div', { class: 'rij-knoppen' }, knop('Verder', function () {
          var aantal = String(waarde('aantal', inv.scope.applicaties || '')).trim();
          var ok = wijzig({ scope: { leveringsmodel: modellen, applicaties: aantal ? Number(aantal) : null, toegangLeverancier: toegang,
            toegangOnderbouwing: waarde('onderbouwing', inv.scope.toegangOnderbouwing) } }, 'levering');
          if (ok) { delete tijdelijk.invoer.modellen; delete tijdelijk.invoer.toegang; verder('levering'); } else teken();
        }, 'levering-ok', 'btn prim'))]);
    }
    return kaart('Voor wie is het contract?', 'organisatie', h('form', { class: 'stapel', onsubmit: function (ev) {
      ev.preventDefault();
      S.persoon = waarde('persoon', S.persoon);
      if (wijzig({ organisatie: waarde('organisatie', inv.organisatie).trim() }, 'organisatie')) verder('organisatie'); else teken();
    } },
      h('label', { class: 'etiket' }, 'Organisatie', invoerveld('organisatie', { begin: inv.organisatie, autocomplete: 'organization' })),
      h('label', { class: 'etiket' }, 'Uw naam (komt in het logboek, mag leeg)', invoerveld('persoon', { begin: S.persoon, autocomplete: 'name' })),
      foutblok('organisatie'),
      h('div', { class: 'rij-knoppen' }, h('button', { type: 'submit', class: 'btn prim', 'data-f': 'organisatie-ok' }, 'Klaar'))));
  }

  // ---- de eisen: het antwoord zelf
  function eisensectie(d, doc) {
    var opId = {};
    d.eisen.forEach(function (e) { opId[e.id] = e; });
    var groepen = [];
    doc.delen.forEach(function (x) {
      if (x.soort !== 'eisen') return;
      x.blokken.forEach(function (b) {
        if (b.soort === 'kop') groepen.push({ titel: b.tekst.replace(/^\d+\.\s*/, ''), eisen: [] });
        if (b.soort === 'eis') groepen[groepen.length - 1].eisen.push(b.eis);
      });
    });
    return h('section', { 'aria-labelledby': 'eisenkop' },
      h('div', { class: 'sectiekop' }, h('h2', { id: 'eisenkop' }, 'Deze ' + doc.tellingen.gekozen + ' eisen gelden'), h('span', { class: 'stil klein' }, 'elk met reden en bron')),
      h('div', { class: 'rijen' }, groepen.map(function (g) {
        var eerste = g.eisen[0].nummer, laatste = g.eisen[g.eisen.length - 1].nummer;
        return uitklap('h:' + g.titel, [h('span', { class: 'rij-t' }, g.titel), h('span', { class: 'rij-m' }, 'art. ' + eerste + (laatste !== eerste ? ' t/m ' + laatste : ''))], function () {
          return h('div', { class: 'groep-in' }, g.eisen.map(function (e) { return eisrij(d, opId[e.id], e); }));
        }, 'rij', { 'data-groep': g.titel });
      }),
      uitklap('afgevallen', [h('span', { class: 'rij-t' }, 'Niet van toepassing: ' + doc.tellingen.afgevallen + ' eisen'), h('span', { class: 'rij-m' }, 'met reden')], function () {
        return h('div', { class: 'groep-in' }, d.eisen.filter(function (e) { return e.status === 'afgevallen'; }).map(function (e) { return eisrij(d, e, null); }));
      }, 'rij', { 'data-groep': 'afgevallen' })),
      d.status === 'definitief' ? null : toevoegen(d));
  }

  function openWijziging(d, eisId) {
    return d.wijzigingen.filter(function (w) { return w.eisId === eisId && (w.status === 'wacht-op-kantoor' || w.status === 'geldt'); })[0];
  }
  function leesbaar(code) { return String(code).replace(/-/g, ' '); }

  function eisrij(d, eis, inDoc) {
    var w = openWijziging(d, eis.id);
    var chips = [];
    if (eis.herkomst === 'toegevoegd') chips.push('toegevoegd');
    if (w && eis.status === 'gekozen') chips.push('weghalen: ' + leesbaar(w.status));
    if (eis.regel === 'wijziging' && eis.status === 'afgevallen') chips.push('weggehaald');
    var f = 'e:' + eis.id;
    return uitklap(f, [h('span', { class: 'rij-t' }, (inDoc ? inDoc.nummer + ' ' : '') + eis.titel), chips.map(function (c) { return h('span', { class: 'chip warn' }, c); })], function () {
      var leden = inDoc ? inDoc.leden : eis.tekst;
      var vragen = eis.openVragen.map(function (v) { var x = N.voorwaarden.filter(function (y) { return y.id === v; })[0]; return x ? x.vraag : v; });
      return h('div', { class: 'eis-in' },
        h('p', { class: 'waarom' }, h('strong', {}, eis.status === 'gekozen' ? 'Waarom deze eis: ' : 'Waarom niet: '), eis.reden),
        h('p', { class: 'bronregel' }, h('strong', {}, 'Bron: '), eis.bron || 'geen bron opgegeven'),
        vragen.map(function (v) { return h('p', { class: 'melding' }, 'Open vraag, de eis blijft voorlopig staan. ' + v); }),
        eis.status === 'gekozen' ? h('p', { class: 'stil klein' }, eis.rechtmatigheid.toelichting) : null,
        uitklap('t:' + eis.id, 'Lees de eis', function () {
          return h('div', { class: 'uitleg-in' }, h('ol', {}, leden.map(function (l) { return h('li', {}, l); })),
            (inDoc ? inDoc.voetnoten : []).map(function (v) { return h('p', { class: 'stil klein' }, v); }));
        }, 'uitleg'),
        eisacties(d, eis, w));
    }, 'rij', { 'data-eisrij': eis.id, 'data-status': eis.status });
  }

  // Het vak voor een reden: bij weghalen, toevoegen en terugdraaien.
  function redenvelden(sleutel, metSoort) {
    var soort = waarde('rs:' + sleutel, 'tenderspecifiek');
    return [
      metSoort ? h('fieldset', {}, h('legend', {}, 'Waar geldt dit?'), [['tenderspecifiek', 'Alleen voor deze inkoop'], ['fout-in-systeem', 'Fout in het systeem: moet overal anders']].map(function (o) {
        return h('label', { class: 'vink' }, h('input', { type: 'radio', name: 'rs-' + sleutel, 'data-f': 'rs:' + sleutel + ':' + o[0], checked: soort === o[0], onchange: function () { tijdelijk.invoer['rs:' + sleutel] = o[0]; } }), h('span', {}, o[1]));
      })) : null,
      h('label', { class: 'etiket' }, 'Reden (minstens tien tekens)', invoerveld('r:' + sleutel, { rows: 2 }, 'textarea')),
      foutblok(sleutel),
    ];
  }
  function wijzigingForm(sleutel, bouw, knoptekst, velden) {
    return h('form', { class: 'paneel', onsubmit: function (ev) {
      ev.preventDefault();
      var ok = probeer(sleutel, function () {
        var w = bouw();
        w.reden = waarde('r:' + sleutel); w.redenSoort = waarde('rs:' + sleutel, 'tenderspecifiek'); w.door = door();
        neemOver(Kern.pasWijzigingToe(S.dossier, w));
      });
      if (ok) {
        Object.keys(tijdelijk.invoer).forEach(function (k) { if (k.indexOf(sleutel) >= 0) delete tijdelijk.invoer[k]; });
        S.open['f:' + sleutel] = false;
      }
      bewaarStand(); teken(ok ? '#eisenkop' : null);
    } }, velden || null, redenvelden(sleutel, true), h('div', { class: 'rij-knoppen' }, h('button', { type: 'submit', class: 'btn prim', 'data-f': 'ok:' + sleutel }, knoptekst)));
  }
  function eisacties(d, eis, w) {
    if (d.status === 'definitief') return null;
    var intrek = w ? w.id : (eis.herkomst === 'toegevoegd' || (eis.status === 'afgevallen' && eis.regel === 'wijziging') ? eis.wijzigingId : null);
    if (intrek) {
      var gedaan = d.wijzigingen.filter(function (x) { return x.id === intrek; })[0];
      if (!gedaan || (gedaan.status !== 'geldt' && gedaan.status !== 'wacht-op-kantoor')) return null;
      return uitklap('f:i:' + eis.id, 'Wijziging terugdraaien', function () {
        return wijzigingForm('i:' + eis.id, function () { return { soort: 'intrekken', wijzigingId: intrek }; }, 'Draai terug');
      }, 'uitleg');
    }
    if (eis.status !== 'gekozen') return null;
    if (eis.wettelijk) return h('p', { class: 'stil klein' }, 'Wettelijke eis: kan niet weg.');
    return uitklap('f:w:' + eis.id, 'Deze eis weghalen', function () {
      return wijzigingForm('w:' + eis.id, function () { return { soort: 'weghalen', eisId: eis.id }; }, 'Haal weg');
    }, 'uitleg');
  }
  function toevoegen(d) {
    var hoofdstukken = [];
    d.eisen.forEach(function (e) { if (hoofdstukken.indexOf(e.hoofdstuk) < 0) hoofdstukken.push(e.hoofdstuk); });
    return uitklap('f:nieuw', 'Zelf een eis toevoegen', function () {
      var kies = h('select', { class: 'veld', 'data-f': 'nieuw-hoofdstuk', onchange: function (ev) { tijdelijk.invoer['nieuw-hoofdstuk'] = ev.target.value; } },
        hoofdstukken.map(function (x) { return h('option', { value: x }, x); }));
      kies.value = waarde('nieuw-hoofdstuk', hoofdstukken[0]);
      return wijzigingForm('nieuw', function () {
        return { soort: 'toevoegen', eis: { titel: waarde('nieuw-titel'), tekst: waarde('nieuw-tekst').split('\n').map(function (x) { return x.trim(); }).filter(Boolean),
          hoofdstuk: kies.value, bron: waarde('nieuw-bron') } };
      }, 'Voeg toe', [
        h('label', { class: 'etiket' }, 'Korte naam', invoerveld('nieuw-titel', {})),
        h('label', { class: 'etiket' }, 'Tekst van de eis (elke regel een lid)', invoerveld('nieuw-tekst', { rows: 3 }, 'textarea')),
        h('label', { class: 'etiket' }, 'Hoofdstuk', kies),
        h('label', { class: 'etiket' }, 'Bron (mag leeg)', invoerveld('nieuw-bron', {})),
      ]);
    }, 'uitleg');
  }

  // ---------------------------------------------------------------- vervolgvragen
  function metKleineLetter(t) { return /^[A-Z]{2}/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1); }
  function watAlsVragen(d) {
    return N.gegevenssoorten.filter(function (g) { return d.invoer.gegevens[g.id] === 'ja' && g.id !== 'openbaar'; })
      .sort(function (a, b) { return b.D - a.D; }).slice(0, 2)
      .map(function (g) { return { id: 'als:' + g.id, tekst: 'Wat als er geen ' + metKleineLetter(g.naam) + ' in zit?' }; });
  }
  function vragenLijst(d) {
    var lijst = d.status === 'definitief' ? [] : watAlsVragen(d);
    return lijst.concat([
      { id: 'waarom', tekst: 'Waarom valt een eis af?' },
      { id: 'berekening', tekst: 'Hoe is het niveau berekend?' },
      { id: 'kantoor', tekst: 'Wat gaat naar het Kantoor?' },
      { id: 'contract', tekst: 'Maak het contract' },
    ]);
  }
  function vervolg(d, doc) {
    var vragen = vragenLijst(d);
    return h('section', { 'aria-labelledby': 'vervolgkop' },
      h('h2', { id: 'vervolgkop' }, 'Verder vragen'),
      h('div', { class: 'vervolg' }, vragen.map(function (v) {
        var open = S.draden.some(function (x) { return x.id === v.id; });
        return knop(v.tekst, function () {
          if (!open) S.draden.push({ id: v.id, tekst: v.tekst });
          teken('[data-draad="' + v.id + '"] h2');
        }, 'q:' + v.id, v.id === 'contract' ? 'btn prim' : 'sug', { 'aria-expanded': open ? 'true' : 'false' });
      })),
      S.draden.filter(function (x) { return d.status !== 'definitief' || x.id.indexOf('als:') !== 0; }).map(function (x) {
        var inhoud = x.id.indexOf('als:') === 0 ? watAls(d, doc, x.id.slice(4)) : ({ waarom: waaromAf, berekening: berekening, kantoor: kantoorDraad, contract: contract })[x.id](d, doc);
        return h('div', { class: 'draad', 'data-draad': x.id },
          h('div', { class: 'sectiekop' }, h('h2', { tabindex: '-1' }, x.tekst),
            knop('Sluit', function () { S.draden = S.draden.filter(function (y) { return y.id !== x.id; }); teken('#vervolgkop'); }, 'sluit:' + x.id, 'btn kaal', { 'aria-label': 'Sluit: ' + x.tekst })),
          inhoud);
      }));
  }

  function watAls(d, doc, gid) {
    if (d.invoer.gegevens[gid] !== 'ja') return h('p', {}, '“' + naamVan(gid) + '” speelt in dit antwoord niet (meer) als “ja” mee.');
    var deel = { gegevens: {} }; deel.gegevens[gid] = 'nee';
    // Een weggegooide proefberekening door de kern; het dossier zelf verandert niet.
    var proef = Kern.wijzigInvoer(d, deel, door(), 'Proefberekening, wordt niet bewaard.');
    var t = tellingen(proef), nu = doc.tellingen;
    var voor = {}, na = {};
    d.eisen.forEach(function (e) { if (e.status === 'gekozen') voor[e.id] = e.titel; });
    proef.eisen.forEach(function (e) { if (e.status === 'gekozen') na[e.id] = e.titel; });
    var eraf = Object.keys(voor).filter(function (id) { return !(id in na); }).map(function (id) { return voor[id]; });
    var erbij = Object.keys(na).filter(function (id) { return !(id in voor); }).map(function (id) { return na[id]; });
    var plek = 'als:' + gid;
    return h('div', { class: 'stapel' },
      h('p', { class: 'lees' }, proef.niveau.geldend === d.niveau.geldend ? 'Dan blijft het niveau ' + d.niveau.geldend + '.' : 'Dan wordt het niveau ' + proef.niveau.geldend + ' in plaats van ' + d.niveau.geldend + '.',
        ' ' + (t.gekozen === nu.gekozen ? 'Het blijven ' + t.gekozen + ' eisen.' : 'Er gelden dan ' + t.gekozen + ' eisen in plaats van ' + nu.gekozen + '.')),
      proef.niveau.uitleg.map(function (u) { return h('p', { class: 'stil' }, u); }),
      [['Vervallen of vervangen', eraf], ['Erbij of in plaats daarvan', erbij]].map(function (x, i) {
        if (!x[1].length) return null;
        return uitklap(plek + ':' + i, x[0], function () { return h('div', { class: 'uitleg-in' }, h('ul', {}, x[1].map(function (n) { return h('li', {}, n); }))); }, 'uitleg');
      }),
      foutblok(plek), verlaagvak(plek),
      tijdelijk.wachtReden && tijdelijk.wachtReden.plek === plek ? null : h('div', { class: 'rij-knoppen' }, knop('Neem dit over', function () {
        var ok = wijzig(deel, plek);
        if (ok) S.draden = S.draden.filter(function (y) { return y.id !== plek; });
        bewaarStand(); teken(ok ? '#antwoordkop' : null);
      }, 'overnemen:' + gid)));
  }

  function waaromAf(d) {
    var uitkomst = h('div', { class: 'rijen', 'aria-live': 'polite' });
    function zoek() {
      var q = waarde('zoekeis').trim().toLowerCase();
      var raak = d.eisen.filter(function (e) { return q ? e.titel.toLowerCase().indexOf(q) >= 0 : e.status === 'afgevallen'; });
      uitkomst.replaceChildren.apply(uitkomst, raak.slice(0, 8).map(function (e) {
        return h('div', { class: 'eis-in' }, h('p', {}, h('strong', {}, e.titel), ' · ' + (e.status === 'gekozen' ? 'geldt wel' : 'geldt niet')), h('p', {}, e.reden), h('p', { class: 'stil klein' }, 'Regel ' + e.regel + ' · ' + (e.bron || 'geen bron')));
      }).concat(raak.length > 8 ? [h('p', { class: 'stil eis-in' }, 'Typ een deel van de naam om verder te zoeken. De hele lijst staat bij “Niet van toepassing”.')] : [])
        .concat(raak.length ? [] : [h('p', { class: 'eis-in' }, 'Geen eis met die naam.')]));
    }
    var veld = invoerveld('zoekeis', { type: 'search', placeholder: 'Naam van de eis, bijvoorbeeld: locatie' });
    veld.addEventListener('input', zoek);
    zoek();
    return h('div', { class: 'stapel' }, h('label', { class: 'etiket' }, 'Welke eis?', veld), uitkomst);
  }

  function berekening(d) {
    var n = d.niveau;
    return h('div', { class: 'stapel' },
      h('p', {}, 'Twee dingen tellen: K, hoe lang de organisatie zonder de dienst kan, en D, hoe gevoelig de gegevens zijn. Samen wijzen ze één vak aan.'),
      h('div', { class: 'tabel', tabindex: '0', role: 'region', 'aria-label': 'Tabel K maal D' }, h('table', {},
        h('thead', {}, h('tr', {}, h('th', {}, 'K \\ D'), N.matrix[0].cellen.map(function (c) { return h('th', {}, 'D' + c.d + ' · ' + N.namen.d[c.d]); }))),
        h('tbody', {}, N.matrix.map(function (r) {
          return h('tr', {}, h('th', {}, 'K' + r.k + ' · ' + r.naam), r.cellen.map(function (c) {
            var hier = r.k === n.K && c.d === n.D;
            return h('td', { class: hier ? 'hier' : null }, c.eis + (c.streef > c.eis ? ' (streef ' + c.streef + ')' : '') + (hier ? ' ← hier' : ''));
          }));
        })))),
      h('p', { class: 'stil' }, 'Elke toegepaste regel met bron staat bij de genummerde bronnen onder het antwoord.'));
  }

  // Wat er nu verstuurd zou worden, laat de kern zelf zien met een zending die niet wordt bewaard.
  function zending(d) {
    if (d.status === 'definitief') return [];
    var al = S.kantoor ? S.kantoor.zaken.length : 0;
    return Kern.stuurNaarKantoor(S.kantoor, { dossier: d, door: door() }).kantoor.zaken.slice(al);
  }
  function zaakregel(z) {
    return h('li', {}, h('strong', {}, leesbaar(z.soort)), ': ' + z.voorstel.reden + (z.voorstel.eis ? ' (“' + z.voorstel.eis.titel + '”)' : ''));
  }
  function kantoorDraad(d) {
    var nieuw = zending(d);
    var ids = {};
    d.eisen.forEach(function (e) { if (e.rechtmatigheid.zaakId) ids[e.rechtmatigheid.zaakId] = 1; });
    d.wijzigingen.forEach(function (w) { if (w.zaakId) ids[w.zaakId] = 1; });
    var verstuurd = (S.kantoor ? S.kantoor.zaken : []).filter(function (z) { return ids[z.id]; });
    return h('div', { class: 'stapel' },
      h('p', { class: 'stil' }, 'Het Kantoor is de centrale groep juristen. Alleen zij verklaren een eis rechtmatig.'),
      nieuw.length ? [h('h3', {}, 'Nog te versturen'), h('ul', { 'data-zending': nieuw.length }, nieuw.map(zaakregel)),
        h('div', { class: 'rij-knoppen' }, knop('Stuur naar het Kantoor', function () {
          probeer('kantoor', function () { var u = Kern.stuurNaarKantoor(S.kantoor, { dossier: S.dossier, door: door() }); S.kantoor = u.kantoor; S.dossier = u.dossier; zeg('Verstuurd naar het Kantoor.'); });
          bewaarStand(); teken('[data-draad="kantoor"] h2');
        }, 'verstuur', 'btn prim'))] : null,
      foutblok('kantoor'),
      verstuurd.length ? [h('h3', {}, 'Bij het Kantoor'), h('ul', {}, verstuurd.map(function (z) {
        return h('li', { 'data-zaak': z.id, 'data-zaakstatus': z.status }, h('strong', {}, leesbaar(z.soort)), ' · zaak ' + z.id + ' · ',
          h('span', { class: z.status === 'open' && z.soort !== 'ter-kennisname' ? 'chip warn' : 'chip' }, z.status === 'ingetrokken' ? 'ingetrokken' : z.status !== 'open' ? z.besluit.uitkomst : z.soort === 'ter-kennisname' ? 'geldt al' : 'wacht op besluit'),
          h('div', { class: 'stil klein' }, z.besluit ? z.besluit.reden : z.voorstel.reden));
      }))] : null,
      !nieuw.length && !verstuurd.length ? h('p', {}, 'Er is niets om te versturen.') : null);
  }

  function download(doc, vorm) {
    var b = Kern.exporteer(doc, vorm), url = URL.createObjectURL(new Blob([b.inhoud], { type: b.mime }));
    var a = h('a', { href: url, download: b.naam });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }
  var VORMEN = [['docx', 'Word'], ['html', 'webpagina'], ['markdown', 'Markdown']].filter(function (v) {
    // Alleen aanbieden wat de kern echt kan maken.
    try { Kern.exporteer(Kern.maakDocument(Kern.beginDossier({}, { wie: 'x', rol: 'ambtenaar', wanneer: '2026-01-01T00:00:00Z' }), { delen: [] }), v[0]); return true; } catch (e) { return false; }
  });
  function contract(d, doc) {
    var blok = d.poort.redenen.filter(function (r) { return r.blokkeert; });
    var onbekend = blok.filter(function (r) { return r.code === 'weet-ik-niet'; });
    var andere = blok.filter(function (r) { return r.code !== 'weet-ik-niet'; });
    var let_op = d.poort.redenen.filter(function (r) { return !r.blokkeert; });
    return h('div', { class: 'stapel', 'data-contract': d.status, 'data-blokkades': blok.length },
      h('p', {}, h('span', { class: 'stempel' }, doc.stempel), ' · ' + doc.titel),
      d.status === 'definitief' ? h('p', {}, 'Dit dossier is definitief en kan niet meer worden gewijzigd.')
        : d.poort.mag ? h('p', {}, 'Niets houdt definitief nog tegen.')
          : [h('h3', {}, 'Waarom het nog niet definitief mag'),
            h('ul', {}, andere.map(function (r) { return h('li', {}, r.tekst); }),
              onbekend.length ? h('li', { class: 'kaal' }, uitklap('onbekend', onbekend.length === 1 ? 'Een antwoord is nog onbekend' : 'Sommige antwoorden zijn nog onbekend', function () {
                return h('div', { class: 'uitleg-in' }, onbekend.map(function (r) { return h('p', {}, r.tekst); }),
                  h('div', { class: 'rij-knoppen' }, knop('Beantwoord nu', function () { S.kaart = 'gegevens'; teken('#kaartkop'); }, 'beantwoord')));
              }, 'uitleg')) : null)],
      let_op.length ? uitklap('letop', 'Nog in te vullen of na te kijken', function () {
        return h('div', { class: 'uitleg-in' }, let_op.map(function (r) { return h('p', {}, r.tekst); }));
      }, 'uitleg') : null,
      h('div', { class: 'rij-knoppen' },
        d.poort.mag && d.status !== 'definitief' ? knop('Maak definitief', function () {
          probeer('contract', function () { S.dossier = Kern.maakDefinitief(S.dossier, door()); zeg('Het dossier is definitief.'); });
          bewaarStand(); teken('[data-draad="contract"] h2');
        }, 'definitief', 'btn prim') : null,
        VORMEN.map(function (v) { return knop('Download als ' + v[1], function () { download(Kern.maakDocument(S.dossier), v[0]); }, 'dl:' + v[0], v[0] === VORMEN[0][0] ? 'btn prim' : 'btn'); }),
        knop(S.open.voorbeeld ? 'Verberg het sjabloon' : 'Lees of print het sjabloon', function () { S.open.voorbeeld = !S.open.voorbeeld; teken(); }, 'bekijk', 'btn', { 'aria-expanded': S.open.voorbeeld ? 'true' : 'false' })),
      foutblok('contract'),
      S.open.voorbeeld ? sjabloon(doc) : null);
  }
  function sjabloon(doc) {
    var raam = h('iframe', { title: 'Contractsjabloon', 'data-sjabloon': true });
    raam.srcdoc = Kern.exporteer(doc, 'html').inhoud;
    return h('div', { class: 'stapel' }, raam, h('div', { class: 'rij-knoppen' }, knop('Print', function () { raam.contentWindow.focus(); raam.contentWindow.print(); }, 'print')));
  }

  window.addEventListener('hashchange', function () { teken('h1'); });
  window.addEventListener('popstate', function () { teken('h1'); });
  haalStand();
  teken();
  if (location.hash !== '#antwoord' || !S.dossier) { var v = document.getElementById('vraag'); if (v) v.focus(); }
  // Voor het doorloopscript: het dossier zoals de pagina het nu heeft.
  window.__antwoord = { dossier: function () { return S.dossier; }, kantoor: function () { return S.kantoor; } };
})();
