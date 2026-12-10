// Alles in één scherm: links kiezen, rechts het eindproduct. Geen stappen, geen knop "Volgende".
// Het scherm rekent niets zelf uit. Niveau, eisen, redenen, poort en document komen uit de kern
// (window.Kern); het scherm bewaart alleen het dossier, de stand van het Kantoor en wat openstaat.
// Gewoon script (geen modules), zodat de pagina ook door dubbelklikken werkt.
(function () {
  'use strict';

  var Kern = window.Kern;
  var inhoud = document.getElementById('inhoud');
  if (!Kern) {
    inhoud.textContent = 'De kern is niet geladen (kern/dist/kern.js ontbreekt).';
    return;
  }
  var NASLAG = Kern.naslag();
  var OPSLAG = 'een-scherm-v1';

  // Alleen woorden voor de codes van de kern; de uitkomsten zelf komen uit de kern.
  var ANTWOORDEN = [['ja', 'Ja'], ['nee', 'Nee'], ['weet-ik-niet', 'Weet niet']];
  var REDENSOORTEN = [['tenderspecifiek', 'Alleen voor deze aankoop'], ['fout-in-systeem', 'Het systeem zit fout: dit moet overal anders']];
  var ZAAKSOORT = { 'eis-toevoegen': 'Eis toevoegen', 'eis-weghalen': 'Eis weghalen', 'eis-wijzigen': 'Eis wijzigen', 'niveau-verlagen': 'Niveau verlagen', 'rechtmatigheid': 'Eisen beoordelen' };
  var STATUS = { 'geldt': 'geldt', 'wacht-op-kantoor': 'wacht op het Kantoor', 'goedgekeurd': 'goedgekeurd', 'afgewezen': 'afgewezen', 'ingetrokken': 'ingetrokken' };
  var WIJZIGSOORT = { 'toevoegen': 'Toegevoegd', 'weghalen': 'Weggehaald', 'niveau': 'Ander niveau', 'intrekken': 'Ingetrokken' };

  var staat = {
    dossier: null,
    kantoor: null,
    naam: '',            // naam van de ambtenaar, voor het logboek
    tab: 'eisen',
    openEis: null,
    open: {},            // welke uitklapvakken openstaan
    zoek: '',
    wijziging: null,     // {niveauVan, niveauNaar, erbij: [], eraf: []}
    formulier: null,     // {plaats, ...}: het ene redenformulier dat openstaat
  };

  // ------------------------------------------------------------------------------------- hulp

  function el(tag, attrs) {
    var e = document.createElement(tag), a = attrs || {};
    Object.keys(a).forEach(function (k) {
      var v = a[k];
      if (v == null || v === false) return;
      if (k === 'class') e.className = v;
      else if (k === 'text') e.textContent = v;
      else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v);
      else if (k === 'value') e.value = v;
      else if (k === 'checked' || k === 'open') e[k] = !!v;
      else e.setAttribute(k, v === true ? '' : v);
    });
    for (var i = 2; i < arguments.length; i++) voegToe(e, arguments[i]);
    return e;
  }
  function voegToe(ouder, kind) {
    if (kind == null || kind === false) return;
    if (Array.isArray(kind)) kind.forEach(function (k) { voegToe(ouder, k); });
    else ouder.appendChild(typeof kind === 'string' || typeof kind === 'number' ? document.createTextNode(String(kind)) : kind);
  }
  function door() {
    return { wie: staat.naam.trim() || 'Ambtenaar (naam niet opgegeven)', rol: 'ambtenaar', wanneer: new Date().toISOString() };
  }
  function meervoud(n, een, meer) { return n + ' ' + (n === 1 ? een : meer); }
  function documentVan(delen) { return Kern.maakDocument(staat.dossier, delen ? { delen: delen } : undefined); }
  function eisBij(id) { return staat.dossier.eisen.filter(function (e) { return e.id === id; })[0]; }
  function gekozenIds(dossier) { return dossier.eisen.filter(function (e) { return e.status === 'gekozen'; }).map(function (e) { return e.id; }); }
  function wijzigingBij(id) { return staat.dossier.wijzigingen.filter(function (w) { return w.id === id; })[0]; }

  function uitklap(sleutel, kop, kinderen, klasse) {
    var d = el('details', { class: klasse || 'uitklap', open: !!staat.open[sleutel] },
      el('summary', { 'data-fk': 'uitklap:' + sleutel, text: kop }), kinderen);
    d.addEventListener('toggle', function () { staat.open[sleutel] = d.open; });
    return d;
  }

  function bewaarStaat() {
    try {
      localStorage.setItem(OPSLAG, JSON.stringify({ dossier: Kern.bewaar(staat.dossier), kantoor: staat.kantoor, naam: staat.naam }));
    } catch (e) { /* geen opslag (privévenster): dan begint een nieuwe keer leeg */ }
  }
  function leesStaat() {
    try {
      var o = JSON.parse(localStorage.getItem(OPSLAG));
      if (!o) return false;
      staat.dossier = Kern.laad(o.dossier);
      staat.kantoor = o.kantoor || null;
      staat.naam = o.naam || '';
      return true;
    } catch (e) { return false; }
  }
  function nieuwDossier(invoer) {
    staat.dossier = Kern.beginDossier(invoer || {}, door(), { id: 'dossier-' + Date.now().toString(36) });
    staat.kantoor = null; staat.wijziging = null; staat.formulier = null; staat.openEis = null; staat.open = {}; staat.zoek = '';
  }

  // ------------------------------------------------------------------------------------- één weg voor elke wijziging

  // Neemt het nieuwe dossier over, zegt wat er veranderde en tekent alles bij.
  function zet(nieuw) {
    var oud = staat.dossier, oudeIds = gekozenIds(oud), nieuweIds = gekozenIds(nieuw);
    staat.dossier = nieuw;
    staat.wijziging = {
      niveauVan: oud.niveau.geldend, niveauNaar: nieuw.niveau.geldend,
      erbij: nieuweIds.filter(function (id) { return oudeIds.indexOf(id) < 0; }),
      eraf: oudeIds.filter(function (id) { return nieuweIds.indexOf(id) < 0; }),
      vers: true,
    };
    staat.open.verschil = false;
    staat.formulier = null;
    bewaarStaat();
    teken();
    meld(wijzigzin() + ' ' + titels(staat.wijziging.erbij, 'Erbij') + ' ' + titels(staat.wijziging.eraf, 'Eraf'));
  }
  function meld(tekst) { document.getElementById('melder').textContent = tekst.replace(/\s+/g, ' ').trim(); }
  function wijzigzin() {
    var w = staat.wijziging, delen = [];
    if (w.niveauVan !== w.niveauNaar) delen.push('Niveau ' + w.niveauVan + ' werd ' + w.niveauNaar + '.');
    if (w.erbij.length && w.eraf.length) delen.push(meervoud(w.erbij.length, 'eis', 'eisen') + ' erbij, ' + w.eraf.length + ' eraf.');
    else if (w.erbij.length) delen.push(meervoud(w.erbij.length, 'eis', 'eisen') + ' erbij.');
    else if (w.eraf.length) delen.push(meervoud(w.eraf.length, 'eis', 'eisen') + ' eraf.');
    return delen.join(' ') || 'Niveau en eisen bleven gelijk.';
  }
  function titels(ids, voor) {
    if (!ids.length) return '';
    var namen = ids.slice(0, 3).map(function (id) { var e = eisBij(id); return e ? e.titel : 'ingetrokken eis'; });
    return voor + ': ' + namen.join('; ') + (ids.length > 3 ? ' en ' + (ids.length - 3) + ' meer' : '') + '.';
  }

  // ------------------------------------------------------------------------------------- redenformulier

  // Eén formulier tegelijk, op de plek van wat het verandert. `velden` zijn extra invoervelden.
  function openFormulier(f) {
    staat.formulier = f; f.waarden = f.waarden || {}; teken();
    var vorm = document.querySelector('[data-formulier="' + f.plaats + '"]');
    if (!vorm) return;
    // Bij een keuze links blijft de focus op de keuze (pijltjestoetsen lopen door); het formulier staat er direct onder.
    if (f.geenFocus) vorm.scrollIntoView({ block: 'nearest' });
    else vorm.querySelector('input, select, textarea').focus();
  }
  function sluitFormulier() {
    var f = staat.formulier; staat.formulier = null; teken();
    if (f && typeof f.terug === 'function') f.terug();
    else if (f && f.terug) { var t = document.querySelector('[data-fk="' + f.terug + '"]'); if (t) t.focus(); }
  }
  function formulier(plaats) {
    var f = staat.formulier;
    if (!f || f.plaats !== plaats) return null;
    var fout = el('p', { class: 'fout', role: 'alert', text: f.fout || '' });
    function bewaarWaarde(sleutel) { return function (ev) { f.waarden[sleutel] = ev.target.value; }; }
    var velden = (f.velden || []).map(function (v) {
      var invoer;
      if (v.soort === 'tekstvak') invoer = el('textarea', { rows: 3, name: v.naam, oninput: bewaarWaarde(v.naam) });
      else if (v.soort === 'keuze') invoer = el('select', { name: v.naam, onchange: bewaarWaarde(v.naam) }, v.opties.map(function (o) { return el('option', { value: o, text: o }); }));
      else invoer = el('input', { type: 'text', name: v.naam, oninput: bewaarWaarde(v.naam) });
      if (v.soort === 'keuze' && f.waarden[v.naam] == null) f.waarden[v.naam] = v.opties[0];
      invoer.value = f.waarden[v.naam] || '';
      return el('label', { class: 'veld' }, el('span', { text: v.label }), invoer);
    });
    if (f.metRedenSoort) {
      if (!f.waarden.redenSoort) f.waarden.redenSoort = 'tenderspecifiek';
      velden.push(el('fieldset', { class: 'veld' }, el('legend', { text: 'Waarom?' }), REDENSOORTEN.map(function (r) {
        return el('label', { class: 'vink' }, el('input', { type: 'radio', name: 'redensoort', value: r[0], checked: f.waarden.redenSoort === r[0], onchange: bewaarWaarde('redenSoort') }), r[1]);
      })));
    }
    var reden = el('textarea', { rows: 2, name: 'reden', oninput: bewaarWaarde('reden') });
    reden.value = f.waarden.reden || '';
    velden.push(el('label', { class: 'veld' }, el('span', { text: f.redenLabel || 'Uw reden (minstens tien tekens)' }), reden));
    if (!staat.naam.trim()) {
      var naam = el('input', { type: 'text', name: 'naam', autocomplete: 'name', oninput: bewaarWaarde('naam') });
      naam.value = f.waarden.naam || '';
      velden.push(el('label', { class: 'veld' }, el('span', { text: 'Uw naam (komt in het logboek)' }), naam));
    }
    var form = el('form', { class: 'reden', 'data-formulier': plaats, 'aria-label': f.titel },
      el('h4', { text: f.titel }), f.uitleg ? el('p', { class: 'klein', text: f.uitleg }) : null, velden, fout,
      el('div', { class: 'knoppen' },
        el('button', { type: 'submit', class: 'knop hoofd', text: f.knop }),
        el('button', { type: 'button', class: 'knop', text: 'Annuleren', onclick: sluitFormulier })));
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (!staat.naam.trim()) {
        if (!(f.waarden.naam || '').trim()) { f.fout = 'Vul uw naam in.'; fout.textContent = f.fout; return; }
      }
      var vorigeNaam = staat.naam;
      if (!staat.naam.trim()) staat.naam = f.waarden.naam.trim();
      try { f.doe(f.waarden); var k = document.getElementById('wijziging'); if (k && f.naarKop !== false) k.focus(); }
      catch (e) {
        staat.naam = vorigeNaam;
        if (e.name !== 'KernFout' && !e.code) throw e;
        f.fout = e.message; fout.textContent = e.message;
      }
    });
    form.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') { ev.stopPropagation(); sluitFormulier(); } });
    return form;
  }

  // ------------------------------------------------------------------------------------- invoer

  // Probeert de keuze. Vraagt de kern een reden (verlaging), dan verschijnt het formulier bij die keuze.
  function kiesInvoer(deel, plaats, watVraag) {
    try { zet(Kern.wijzigInvoer(staat.dossier, deel, door())); }
    catch (e) {
      if (e.code !== 'reden-verplicht') { meld(e.message); tekenKeuzes(); return; }
      var terugNaarKeuze = function () {
        var t = document.querySelector('#keuzes input[name="' + plaats + '"]:checked') || document.querySelector('#keuzes [data-fk="' + plaats + '"]');
        if (t) t.focus();
      };
      openFormulier({
        terug: terugNaarKeuze, plaats: plaats, titel: 'Dit verlaagt het niveau. Waarom klopt "' + watVraag + '"?', uitleg: 'De keuze gaat pas in met uw reden.', knop: 'Verlaag', naarKop: false, geenFocus: true,
        doe: function (w) { zet(Kern.wijzigInvoer(staat.dossier, deel, door(), w.reden)); terugNaarKeuze(); },
      });
      meld('Dit verlaagt het niveau. Geef eerst een reden.');
    }
  }

  function strook(naam, huidige, bij) {
    return el('div', { class: 'strook' }, ANTWOORDEN.map(function (a) {
      return el('label', null,
        el('input', { type: 'radio', name: naam, value: a[0], checked: huidige === a[0], 'data-fk': naam + ':' + a[0], onchange: function () { bij(a[0], a[1]); } }),
        el('span', { text: a[1] }));
    }));
  }

  // Welke keuze bepaalt het niveau? De kern zegt alleen K, D, beide, vloer, … (`bepalend`). Bij D zoekt het
  // scherm de keuze op door de kern te vragen welke D zij geeft zonder gegevens en met alleen die ene.
  // Noodoplossing: de kern zou de bepalende invoer zelf moeten noemen.
  function bepalendeKeuzes() {
    var n = staat.dossier.niveau, inv = staat.dossier.invoer;
    var uit = { gegevens: {}, soort: n.bepalend === 'K' || n.bepalend === 'beide' };
    if (n.bepalend !== 'D' && n.bepalend !== 'beide') return uit;
    function dMet(alleen) {
      var g = {};
      NASLAG.gegevenssoorten.forEach(function (s) { g[s.id] = s.id === alleen ? 'ja' : 'nee'; });
      return Kern.bepaalNiveau(Object.assign({}, inv, { gegevens: g })).D;
    }
    if (dMet(null) === n.D) uit.soort = true;
    else NASLAG.gegevenssoorten.forEach(function (s) { if (inv.gegevens[s.id] === 'ja' && dMet(s.id) === n.D) uit.gegevens[s.id] = true; });
    return uit;
  }

  // Het paneel wordt één keer gebouwd; de delen die meeveranderen worden bijgewerkt, zodat de focus blijft staan.
  var velden = {};
  function bouwKeuzes() {
    var paneel = document.getElementById('keuzes');
    paneel.textContent = '';
    velden = { gegevens: {}, scopes: {} };

    function tekstveld(sleutel, label, auto) {
      var i = el('input', { type: 'text', name: sleutel, autocomplete: auto || 'off', 'data-fk': sleutel, onchange: function () { var d = {}; d[sleutel] = i.value.trim(); kiesInvoer(d, sleutel, label); } });
      velden[sleutel] = i;
      return el('label', { class: 'veld' }, el('span', { text: label }), i);
    }

    var groepen = [];
    NASLAG.tendersoorten.forEach(function (t) { if (groepen.indexOf(t.groep) < 0) groepen.push(t.groep); });
    velden.soort = el('select', { 'data-fk': 'tendersoort', onchange: function () {
      var v = velden.soort.value;
      kiesInvoer({ tendersoort: v || null }, 'tendersoort', velden.soort.options[velden.soort.selectedIndex].text);
    } },
      el('option', { value: '', text: 'Kies een soort…' }),
      el('option', { value: 'weet-ik-niet', text: 'Weet ik niet' }),
      groepen.map(function (g) {
        return el('optgroup', { label: g }, NASLAG.tendersoorten.filter(function (t) { return t.groep === g; }).map(function (t) { return el('option', { value: t.id, text: t.naam }); }));
      }));
    velden.soortTags = el('div');
    velden.soortForm = el('div');
    velden.omschrijving = el('textarea', { rows: 3, 'data-fk': 'omschrijving', onchange: function () { kiesInvoer({ omschrijving: velden.omschrijving.value.trim() }, 'omschrijving', 'omschrijving'); } });
    velden.voorstellen = el('div');

    var voorbeelden = el('select', { 'data-fk': 'voorbeeld', onchange: function () {
      var v = NASLAG.voorbeelden.filter(function (x) { return x.id === voorbeelden.value; })[0];
      if (!v) return;
      nieuwDossier(v.invoer); bewaarStaat(); teken(); meld('Voorbeeld geladen: ' + v.titel);
      voorbeelden.value = '';
    } }, el('option', { value: '', text: 'Kies een voorbeeld…' }), NASLAG.voorbeelden.map(function (v) { return el('option', { value: v.id, text: v.titel }); }));

    voegToe(paneel, [
      el('div', { class: 'paneelkop' },
        el('h1', { id: 'paneeltitel', tabindex: '-1', text: 'Wat koopt u in?' }),
        el('button', { type: 'button', class: 'knop hoofd sluit', 'data-fk': 'sluit', text: 'Klaar', onclick: function () { lade(false); } })),
      el('label', { class: 'veld' }, el('span', { text: 'Soort aankoop' }), velden.soort),
      velden.soortTags, velden.soortForm,
      el('details', { class: 'hulp' },
        el('summary', { 'data-fk': 'hulp-soort', text: 'Welke soort is het? Beschrijf het in uw woorden' }),
        el('label', { class: 'veld' }, el('span', { text: 'Omschrijving' }), velden.omschrijving),
        velden.voorstellen),
      tekstveld('organisatie', 'Uw organisatie', 'organization'),
      tekstveld('naam', 'Naam van de aankoop'),
    ]);

    var gegevens = el('section', { class: 'groep' }, el('h2', { text: 'Welke gegevens spelen mee?' }),
      el('details', { class: 'hulp' },
        el('summary', { text: 'Twijfelt u? Zo werkt “weet niet”' }),
        el('p', { class: 'klein', text: '“Weet niet” is een gewoon antwoord. Het systeem rekent dan voorlopig met het strengste, en het contract kan pas definitief als u het weet.' })));
    NASLAG.gegevenssoorten.forEach(function (g) {
      var s = strook('g-' + g.id, 'weet-ik-niet', function (waarde, woord) { var d = {}; d[g.id] = waarde; kiesInvoer({ gegevens: d }, 'g-' + g.id, g.naam + ': ' + woord); });
      var tags = el('div'), form = el('div');
      velden.gegevens[g.id] = { strook: s, tags: tags, form: form };
      voegToe(gegevens, el('fieldset', { class: 'vraag' },
        el('legend', { text: g.naam }), el('p', { class: 'klein', text: g.voorbeeld }), s, tags, form));
    });
    voegToe(paneel, gegevens);

    var scope = el('section', { class: 'groep' }, el('h2', { text: 'Wat doet de leverancier?' }));
    var modellen = el('fieldset', { class: 'vraag' }, el('legend', { class: 'alleen-lezer', text: 'Soort levering' }));
    NASLAG.scopes.forEach(function (s) {
      var c = el('input', { type: 'checkbox', value: s.id, 'data-fk': 'scope-' + s.id, onchange: function () {
        var lijst = NASLAG.scopes.map(function (x) { return x.id; }).filter(function (id) { return velden.scopes[id].checked; });
        kiesInvoer({ scope: { leveringsmodel: lijst } }, 'scope', 'levering');
      } });
      velden.scopes[s.id] = c;
      voegToe(modellen, el('label', { class: 'vink' }, c, s.naam));
    });
    velden.scopeForm = el('div');
    velden.applicaties = el('input', { type: 'number', min: 1, step: 1, inputmode: 'numeric', 'data-fk': 'applicaties', onchange: function () {
      var t = velden.applicaties.value;
      kiesInvoer({ scope: { applicaties: t === '' ? null : Number(t) } }, 'scope', 'aantal applicaties');
    } });
    velden.toegang = strook('toegang', 'weet-ik-niet', function (v, woord) { kiesInvoer({ scope: { toegangLeverancier: v } }, 'scope', 'toegang: ' + woord); });
    velden.onderbouwing = el('textarea', { rows: 2, 'data-fk': 'onderbouwing', onchange: function () { kiesInvoer({ scope: { toegangOnderbouwing: velden.onderbouwing.value.trim() } }, 'scope', 'onderbouwing'); } });
    velden.onderbouwingVak = el('label', { class: 'veld' }, el('span', { text: 'Waaruit blijkt dat?' }), velden.onderbouwing);
    voegToe(scope, [modellen,
      el('label', { class: 'veld' }, el('span', { text: 'Aantal applicaties' }), velden.applicaties),
      el('fieldset', { class: 'vraag' }, el('legend', { text: 'Kan de leverancier bij uw gegevens?' }), velden.toegang),
      velden.onderbouwingVak, velden.scopeForm]);
    voegToe(paneel, scope);

    velden.vragen = el('div');
    voegToe(paneel, velden.vragen);

    var naamveld = el('input', { type: 'text', autocomplete: 'name', 'data-fk': 'uwnaam', onchange: function () { staat.naam = naamveld.value.trim(); bewaarStaat(); teken(); } });
    velden.uwnaam = naamveld;
    voegToe(paneel, el('section', { class: 'groep' },
      el('label', { class: 'veld' }, el('span', { text: 'Uw naam (voor het logboek)' }), naamveld),
      el('label', { class: 'veld' }, el('span', { text: 'Of begin met een voorbeeld' }), voorbeelden),
      el('button', { type: 'button', class: 'link', 'data-fk': 'opnieuw', text: 'Alles wissen en opnieuw beginnen', onclick: function () {
        if (!window.confirm('Alle keuzes en wijzigingen wissen?')) return;
        nieuwDossier(); staat.naam = ''; bewaarStaat(); teken(); meld('Opnieuw begonnen.');
      } })));
  }

  function tekenKeuzes() {
    var inv = staat.dossier.invoer, n = staat.dossier.niveau, bepaalt = bepalendeKeuzes();
    function vul(veld, waarde) { if (document.activeElement !== veld) veld.value = waarde; }
    vul(velden.organisatie, inv.organisatie);
    vul(velden.naam, inv.naam);
    vul(velden.omschrijving, inv.omschrijving);
    velden.soort.value = inv.tendersoort || '';
    velden.uwnaam.value = staat.naam;

    velden.soortTags.textContent = '';
    if (bepaalt.soort) voegToe(velden.soortTags, el('span', { class: 'tag bepaalt', text: '▲ bepaalt het niveau' }));
    if (n.meldingen.some(function (m) { return m.code === 'tendersoort-onbekend'; })) voegToe(velden.soortTags, el('span', { class: 'tag letop', text: 'onbekend: telt voorlopig het strengst' }));

    NASLAG.gegevenssoorten.forEach(function (g) {
      var v = velden.gegevens[g.id], a = inv.gegevens[g.id] || 'weet-ik-niet';
      v.strook.querySelector('input[value="' + a + '"]').checked = true;
      v.tags.textContent = '';
      if (bepaalt.gegevens[g.id]) voegToe(v.tags, el('span', { class: 'tag bepaalt', text: '▲ bepaalt het niveau' }));
      if (a === 'weet-ik-niet') voegToe(v.tags, el('span', { class: 'tag letop', text: 'telt voorlopig mee' }));
    });

    NASLAG.scopes.forEach(function (s) { velden.scopes[s.id].checked = inv.scope.leveringsmodel.indexOf(s.id) >= 0; });
    vul(velden.applicaties, inv.scope.applicaties == null ? '' : inv.scope.applicaties);
    velden.toegang.querySelector('input[value="' + inv.scope.toegangLeverancier + '"]').checked = true;
    velden.onderbouwingVak.hidden = inv.scope.toegangLeverancier !== 'nee';
    vul(velden.onderbouwing, inv.scope.toegangOnderbouwing);

    // Formulieren bij een keuze die een reden vraagt.
    function plaats(vak, naam) { vak.textContent = ''; voegToe(vak, formulier(naam)); }
    plaats(velden.soortForm, 'tendersoort');
    plaats(velden.scopeForm, 'scope');
    NASLAG.gegevenssoorten.forEach(function (g) { plaats(velden.gegevens[g.id].form, 'g-' + g.id); });

    tekenVoorstellen();
    tekenVragen();
  }

  function tekenVoorstellen() {
    var inv = staat.dossier.invoer, v = Kern.stelVoor(inv.omschrijving), vak = velden.voorstellen;
    vak.textContent = '';
    v.tendersoorten.forEach(function (t) {
      if (t.id === inv.tendersoort) return;
      voegToe(vak, el('div', { class: 'voorstel' }, 'Past dit? ', el('strong', { text: t.naam }), el('br'),
        el('button', { type: 'button', class: 'knop', 'data-fk': 'neem-soort', text: 'Neem over', onclick: function () { kiesInvoer({ tendersoort: t.id }, 'tendersoort', t.naam); velden.soort.focus(); } })));
    });
    var noemt = Object.keys(v.gegevens).filter(function (id) { return inv.gegevens[id] !== 'ja'; });
    if (noemt.length) {
      var namen = NASLAG.gegevenssoorten.filter(function (g) { return noemt.indexOf(g.id) >= 0; });
      voegToe(vak, el('div', { class: 'voorstel' }, 'Uw tekst noemt: ', el('strong', { text: namen.map(function (g) { return g.naam; }).join(', ') }), el('br'),
        el('button', { type: 'button', class: 'knop', 'data-fk': 'neem-gegevens', text: 'Zet op “ja”', onclick: function () {
          var d = {}; noemt.forEach(function (id) { d[id] = 'ja'; }); kiesInvoer({ gegevens: d }, 'tendersoort', 'ja'); velden.soort.focus();
        } })));
    }
    v.meldingen.forEach(function (m) { voegToe(vak, el('p', { class: 'melding', text: m.tekst })); });
    if (inv.omschrijving && !v.tendersoorten.length && !noemt.length && !v.meldingen.length) voegToe(vak, el('p', { class: 'klein', text: 'Geen voorstel bij deze tekst. Kies zelf een soort of “weet ik niet”.' }));
  }

  // Open vragen bij wettelijke voorwaarden: alleen de vragen die nu een eis raken of al beantwoord zijn.
  function tekenVragen() {
    var inv = staat.dossier.invoer, vak = velden.vragen, ids = Object.keys(inv.voorwaarden);
    staat.dossier.eisen.forEach(function (e) { if (e.status === 'gekozen') e.openVragen.forEach(function (v) { if (ids.indexOf(v) < 0) ids.push(v); }); });
    var vragen = NASLAG.voorwaarden.filter(function (v) { return ids.indexOf(v.id) >= 0; });
    var focus = document.activeElement && vak.contains(document.activeElement) ? document.activeElement.getAttribute('data-fk') : null;
    vak.textContent = '';
    if (!vragen.length) return;
    var s = el('section', { class: 'groep' }, el('h2', { text: 'Geldt dit voor u?' }));
    vragen.forEach(function (v) {
      var huidig = inv.voorwaarden[v.id] || { antwoord: 'weet-ik-niet', onderbouwing: '' };
      function pas(antwoord, onderbouwing) { var d = {}; d[v.id] = { antwoord: antwoord, onderbouwing: onderbouwing }; kiesInvoer({ voorwaarden: d }, 'scope', 'voorwaarde ' + v.id); }
      var ob = el('textarea', { rows: 2, 'data-fk': 'vw-' + v.id + '-ob', onchange: function () { pas(huidig.antwoord, ob.value.trim()); } });
      ob.value = huidig.onderbouwing;
      voegToe(s, el('fieldset', { class: 'vraag' }, el('legend', { class: 'voorwaarde', text: v.vraag }),
        strook('vw-' + v.id, huidig.antwoord, function (a) { pas(a, huidig.onderbouwing); }),
        huidig.antwoord === 'nee' ? el('label', { class: 'veld' }, el('span', { text: 'Waaruit blijkt dat? (zonder dit blijft de eis staan)' }), ob) : null));
    });
    voegToe(vak, s);
    if (focus) { var t = vak.querySelector('[data-fk="' + focus + '"]'); if (t) t.focus(); }
  }

  // ------------------------------------------------------------------------------------- kop

  function tekenKop(doc) {
    var kop = document.getElementById('kop'), n = staat.dossier.niveau, w = staat.wijziging;
    kop.textContent = '';
    var regel = el('div', { class: 'wijziging', id: 'wijziging', tabindex: '-1' });
    if (w) {
      voegToe(regel, el('strong', { id: 'wijzigzin', text: wijzigzin() }));
      if (w.erbij.length || w.eraf.length) {
        voegToe(regel, el('button', { type: 'button', class: 'link', 'data-fk': 'toon', text: 'Toon welke', onclick: toonWijziging }));
        voegToe(regel, el('span', { class: 'welke', text: [titels(w.erbij, 'Erbij'), titels(w.eraf, 'Eraf')].filter(Boolean).join(' ') }));
      }
    } else {
      voegToe(regel, el('span', { class: 'klein', text: n.bepalend === 'onbekend' ? 'Voorlopig het strengste. Elke keuze verandert dit meteen.' : 'Elke keuze verandert dit meteen.' }));
    }
    var tabs = [['eisen', 'Eisen'], ['kantoor', 'Kantoor'], ['contract', 'Contract']];
    voegToe(kop, [
      el('div', { class: 'titelrij' },
        el('h2', { id: 'stand', 'data-niveau': n.geldend, 'data-aantal': doc.tellingen.gekozen, text: 'SEAL-' + n.geldend + ' · ' + doc.tellingen.gekozen + ' eisen' }),
        n.bepalend === 'onbekend' ? el('span', { class: 'tag letop', text: 'voorlopig' }) : null,
        el('span', { class: 'klein uitlegseal', text: 'SEAL = beschermingsniveau, van 2 tot 4' + (n.streef > n.geldend ? ' · ' + n.streef + ' telt mee bij de gunning' : '') })),
      regel,
      el('div', { class: 'tabs', role: 'tablist', 'aria-label': 'Wat u rechts ziet', onkeydown: tabToets }, tabs.map(function (t) {
        var aan = staat.tab === t[0];
        return el('button', { type: 'button', role: 'tab', id: 'tab-' + t[0], 'data-fk': 'tab-' + t[0], 'aria-selected': String(aan), 'aria-controls': 'inhoud', tabindex: aan ? '0' : '-1', text: t[1], onclick: function () { naarTab(t[0]); } });
      })),
    ]);
  }
  function naarTab(t) {
    staat.tab = t; teken();
    var knop = document.getElementById('tab-' + t);
    if (knop) knop.focus({ preventScroll: true });
    if (window.scrollY > 0) window.scrollTo(0, 0);
  }
  function tabToets(ev) {
    var volgorde = ['eisen', 'kantoor', 'contract'], i = volgorde.indexOf(staat.tab);
    if (ev.key === 'ArrowRight') i = (i + 1) % 3; else if (ev.key === 'ArrowLeft') i = (i + 2) % 3; else return;
    ev.preventDefault(); naarTab(volgorde[i]);
  }
  function toonWijziging() {
    staat.tab = 'eisen'; staat.zoek = ''; staat.open.verschil = true; teken();
    var v = document.getElementById('verschil');
    if (v) { v.scrollIntoView({ block: 'start' }); v.querySelector('summary').focus({ preventScroll: true }); }
  }

  // ------------------------------------------------------------------------------------- tab Eisen

  function tekenNiveau() {
    var n = staat.dossier.niveau, namen = NASLAG.namen;
    var kBepaalt = n.bepalend === 'K' || n.bepalend === 'beide', dBepaalt = n.bepalend === 'D' || n.bepalend === 'beide';
    function as(vraag, letter, waarde, naam, bepaalt) {
      return el('div', { class: 'as' + (bepaalt ? ' bepaalt' : '') }, el('span', { class: 'klein', text: vraag + ' (' + letter + waarde + ')' }), el('b', { text: naam }),
        bepaalt ? el('span', { class: 'tag bepaalt', text: '▲ bepaalt het niveau' }) : null);
    }
    var actief = staat.dossier.wijzigingen.filter(function (w) { return w.soort === 'niveau' && (w.status === 'geldt' || w.status === 'wacht-op-kantoor'); })[0];
    var anders = [2, 3, 4].filter(function (x) { return x !== n.eis; });
    var geenAs = !kBepaalt && !dBepaalt;
    function waarom() { return el('ul', { class: 'waarom' }, n.uitleg.map(function (u) { return el('li', { text: u }); })); }
    return el('section', { class: 'niveau', 'aria-label': 'Waarom dit niveau' },
      el('p', { class: 'wat', text: namen.niveau[n.geldend] }),
      geenAs ? waarom() : null,
      el('div', { class: 'assen' },
        as('Hoe lang kunt u zonder?', 'K', n.K, namen.k[n.K], kBepaalt),
        as('Hoe gevoelig zijn de gegevens?', 'D', n.D, namen.d[n.D], dBepaalt)),
      n.meldingen.filter(function (m) { return m.ernst === 'let-op'; }).map(function (m) { return el('p', { class: 'melding', text: m.tekst }); }),
      uitklap('berekend', 'Waarom SEAL-' + n.geldend + '?', [
        geenAs ? null : waarom(),
        el('p', { class: 'klein', text: 'K is hoe lang uw organisatie zonder kan, D hoe gevoelig de gegevens zijn. Een vaste tabel K × D geeft het niveau.' }),
        el('ol', { class: 'stappen' }, n.stappen.map(function (s) {
          return el('li', null, s.uitkomst ? el('strong', { text: s.uitkomst + ': ' }) : null, s.reden, el('br'), el('span', { class: 'klein', text: s.bron }));
        })),
        el('p', { class: 'klein', text: 'Een ander niveau nodig? Hoger geldt meteen, lager pas na akkoord van het Kantoor.' }),
        actief
          ? el('p', null, 'U vroeg niveau ' + actief.naar + ' (' + STATUS[actief.status] + '). ', el('button', { type: 'button', class: 'link', 'data-fk': 'niveau-intrek', text: 'Intrekken', onclick: function () { trekIn(actief.id, 'niveau-intrek'); } }))
          : anders.map(function (x) {
            return el('button', { type: 'button', class: 'link', 'data-fk': 'niveau-' + x, style: 'margin-right:16px', text: 'Vraag niveau ' + x, onclick: function () {
              openFormulier({ plaats: 'niveau', terug: 'niveau-' + x, titel: 'Niveau ' + x + ' in plaats van ' + n.eis, metRedenSoort: true, knop: 'Vraag niveau ' + x,
                doe: function (w) { zet(Kern.pasWijzigingToe(staat.dossier, { soort: 'niveau', naar: x, reden: w.reden, redenSoort: w.redenSoort, door: door() })); } });
            } });
          }),
        formulier('niveau'),
      ]));
  }

  function poortregel() {
    var p = staat.dossier.poort;
    return el('div', { class: 'poortregel' },
      el('span', null, el('strong', { text: p.mag ? 'Mag definitief worden.' : 'Nog niet definitief.' })),
      el('button', { type: 'button', class: 'link', 'data-fk': 'waarom-niet', text: p.mag ? 'Naar het contract' : 'Waarom niet?', onclick: function () { naarTab('contract'); } }));
  }

  function verschilblok() {
    var w = staat.wijziging;
    if (!w || !staat.open.verschil || (!w.erbij.length && !w.eraf.length)) return null;
    function lijst(ids, woord, klasse) {
      return ids.map(function (id) {
        var e = eisBij(id);
        return el('li', null, el('span', { class: 'tag ' + klasse, text: woord }), ' ', e ? e.titel : 'ingetrokken eis', e ? el('span', { class: 'klein', text: ' · ' + e.reden }) : null);
      });
    }
    var d = uitklap('verschil', 'Bij uw laatste keuze: ' + wijzigzin(), el('ul', { class: 'stappen', style: 'list-style:none;padding-left:0' }, lijst(w.erbij, 'erbij', 'erbij'), lijst(w.eraf, 'eraf', 'eraf')));
    d.id = 'verschil';
    return d;
  }

  function tags(e) {
    var uit = [], w = staat.wijziging;
    if (w && w.erbij.indexOf(e.id) >= 0) uit.push(el('span', { class: 'tag erbij', text: 'nieuw' }));
    if (e.herkomst === 'toegevoegd') uit.push(el('span', { class: 'tag', text: 'zelf toegevoegd' }));
    if (e.rechtmatigheid.status === 'bij-kantoor') uit.push(el('span', { class: 'tag letop', text: 'ligt bij het Kantoor' }));
    if (e.rechtmatigheid.status === 'afgewezen') uit.push(el('span', { class: 'tag eraf', text: 'afgewezen door het Kantoor' }));
    if (wachtOpWeghalen(e.id)) uit.push(el('span', { class: 'tag letop', text: 'weghalen wacht op het Kantoor' }));
    if (e.wettelijk) uit.push(el('span', { class: 'tag', text: 'wettelijk' }));
    if (e.status === 'gekozen' && e.plekken.some(function (p) { return p.status !== 'akkoord' && p.status !== 'eigen-waarde'; })) uit.push(el('span', { class: 'tag', text: 'open plek' }));
    if (e.status === 'afgevallen' && e.regel === 'wijziging') uit.push(el('span', { class: 'tag eraf', text: 'door u weggehaald' }));
    else if (w && w.eraf.indexOf(e.id) >= 0) uit.push(el('span', { class: 'tag eraf', text: 'net eraf' }));
    return uit;
  }
  function wachtOpWeghalen(eisId) { return staat.dossier.wijzigingen.filter(function (w) { return w.soort === 'weghalen' && w.eisId === eisId && w.status === 'wacht-op-kantoor'; })[0]; }

  function trekIn(wijzigingId, terug) {
    openFormulier({ plaats: terug === 'niveau-intrek' ? 'niveau' : 'eis', terug: terug, titel: 'Waarom trekt u dit in?', knop: 'Trek in',
      doe: function (w) { zet(Kern.pasWijzigingToe(staat.dossier, { soort: 'intrekken', wijzigingId: wijzigingId, reden: w.reden, door: door() })); } });
  }

  function metPlekken(tekst) {
    return tekst.split(/(\[INVULLEN:[^\]]*\])/).map(function (s, i) { return i % 2 ? el('span', { class: 'plek', text: s }) : s; });
  }

  function detail(e, blok) {
    var leden = blok ? blok.leden : e.tekst;
    var d = el('div', { class: 'detail', id: 'detail-' + e.id });
    voegToe(d, [
      el('h4', { text: e.status === 'gekozen' ? 'Waarom deze eis geldt' : 'Waarom deze eis niet geldt' }), el('p', { text: e.reden }),
      el('h4', { text: 'De eis' }), el('ol', null, leden.map(function (l) { return el('li', null, metPlekken(l)); })),
      el('h4', { text: 'Bron' }), el('p', { text: e.bron || 'Geen bron opgegeven.' }),
    ]);
    if (e.status === 'gekozen' && e.plekken.length) {
      voegToe(d, el('h4', { text: 'Open plekken' }));
      e.plekken.forEach(function (p) {
        var rij = el('div', { class: 'plekrij' });
        if (p.status === 'eigen-waarde') voegToe(rij, [el('strong', { text: p.label + ': ' + p.waarde }), el('br'), el('span', { class: 'klein', text: 'Eigen waarde van ' + p.oordeel.door.wie + ': ' + p.oordeel.reden })]);
        else if (p.status === 'akkoord') voegToe(rij, [el('strong', { text: p.label + ': ' + p.waarde }), el('br'), el('span', { class: 'klein', text: '“' + p.citaat + '” (' + p.bron.titel + ')' })]);
        else voegToe(rij, [el('strong', { text: p.label }), ': nog geen citaat. ',
          el('button', { type: 'button', class: 'link', 'data-fk': 'plek-' + p.id, text: 'Zelf invullen', onclick: function () {
            openFormulier({ plaats: 'plek-' + p.id, terug: 'plek-' + p.id, titel: 'Vul in: ' + p.label, knop: 'Vul in', naarKop: false,
              velden: [{ naam: 'waarde', label: 'Waarde' }],
              doe: function (w) { zet(Kern.beoordeelPlek(staat.dossier, p.id, { oordeel: 'eigen-waarde', waarde: w.waarde, reden: w.reden, door: door() })); var k = document.querySelector('[data-fk="eis-' + e.id + '"]'); if (k) k.focus(); } });
          } })]);
        voegToe(rij, formulier('plek-' + p.id));
        voegToe(d, rij);
      });
    }
    NASLAG.voorwaarden.forEach(function (v) {
      if (e.openVragen.indexOf(v.id) >= 0) voegToe(d, el('p', { class: 'melding', text: 'Blijft staan zolang u bij “Geldt dit voor u?” niet hebt geantwoord op: ' + v.vraag }));
    });
    voegToe(d, [el('h4', { text: 'Het Kantoor (de centrale juristen)' }), el('p', { class: 'klein', text: e.rechtmatigheid.toelichting })]);

    var pending = wachtOpWeghalen(e.id), knop = null, fk = 'weg-' + e.id;
    if (e.herkomst === 'toegevoegd' && e.wijzigingId) {
      var w = wijzigingBij(e.wijzigingId);
      if (w.status === 'wacht-op-kantoor') knop = el('button', { type: 'button', class: 'knop', 'data-fk': fk, text: 'Toevoeging intrekken', onclick: function () { trekIn(w.id, fk); } });
    } else if (pending) {
      knop = el('button', { type: 'button', class: 'knop', 'data-fk': fk, text: 'Verzoek tot weghalen intrekken', onclick: function () { trekIn(pending.id, fk); } });
    } else if (e.status === 'gekozen' && e.wettelijk) {
      knop = el('p', { class: 'klein', text: 'Wettelijke minimumeis: kan niet worden weggehaald.' });
    } else if (e.status === 'gekozen') {
      knop = el('button', { type: 'button', class: 'knop', 'data-fk': fk, text: 'Haal deze eis weg', onclick: function () {
        openFormulier({ plaats: 'eis', terug: fk, titel: 'Eis weghalen: ' + e.titel, metRedenSoort: true, knop: 'Haal weg',
          uitleg: e.regel === 'R-KERN' ? 'Dit is een kern-eis: hij blijft staan tot het Kantoor akkoord geeft.' : null,
          doe: function (v) { zet(Kern.pasWijzigingToe(staat.dossier, { soort: 'weghalen', eisId: e.id, reden: v.reden, redenSoort: v.redenSoort, door: door() })); } });
      } });
    } else if (e.regel === 'wijziging' && e.wijzigingId && wijzigingBij(e.wijzigingId).status === 'geldt') {
      knop = el('button', { type: 'button', class: 'knop', 'data-fk': fk, text: 'Eis terugzetten', onclick: function () { trekIn(e.wijzigingId, fk); } });
    }
    voegToe(d, [knop, formulier('eis')]);
    return d;
  }

  function eisrij(e, blok) {
    var open = staat.openEis === e.id, w = staat.wijziging, nieuw = w && w.erbij.indexOf(e.id) >= 0;
    return el('div', { class: 'eis' + (nieuw ? ' nieuw' : '') + (nieuw && w.vers ? ' flits' : ''), 'data-eis': e.id, 'data-status': e.status },
      el('button', { type: 'button', 'data-fk': 'eis-' + e.id, 'aria-expanded': String(open), 'aria-controls': open ? 'detail-' + e.id : null, onclick: function () {
        staat.openEis = open ? null : e.id; staat.formulier = null; teken();
      } },
        el('span', { class: 'nr', text: blok ? blok.nummer : '–' }),
        el('span', { class: 'titel', text: e.titel }),
        el('span', { class: 'pijl', 'aria-hidden': 'true', text: open ? '▾' : '▸' }),
        el('span', { class: 'tags' }, tags(e))),
      open ? detail(e, blok) : null);
  }

  function past(e) {
    var z = staat.zoek.trim().toLowerCase();
    return !z || (e.titel + ' ' + e.tekst.join(' ') + ' ' + e.bron + ' ' + e.hoofdstuk).toLowerCase().indexOf(z) >= 0;
  }

  // De lijst komt uit het document van de kern: zelfde nummers, volgorde en teksten als in het contract.
  function tekenLijst(doc, vak) {
    vak.textContent = '';
    var hoofdstuk = null, aantal = 0, kop = null;
    doc.delen[0].blokken.forEach(function (b) {
      if (b.soort === 'kop') { kop = b.tekst; hoofdstuk = null; return; }
      if (b.soort !== 'eis') return;
      var e = eisBij(b.eis.id);
      if (!past(e)) return;
      if (!hoofdstuk) { hoofdstuk = el('section', { class: 'hoofdstuk' }, el('h3', { text: kop })); vak.appendChild(hoofdstuk); }
      hoofdstuk.appendChild(eisrij(e, b.eis)); aantal++;
    });
    var af = staat.dossier.eisen.filter(function (e) { return e.status === 'afgevallen' && past(e); });
    if (!aantal) voegToe(vak, el('p', { class: 'leeg', text: 'Geen geldende eis met “' + staat.zoek + '”.' }));
    if (af.length) {
      var u = uitklap('afgevallen', 'Eisen die niet gelden (' + (staat.zoek ? af.length : doc.tellingen.afgevallen) + ')', null, 'uitklap hoofdstuk');
      if (staat.zoek) u.open = true;
      var vul = function () { if (u.open && u.children.length === 1) af.forEach(function (e) { u.appendChild(eisrij(e, null)); }); };
      u.addEventListener('toggle', vul); vul();
      vak.appendChild(u);
    }
  }

  function tekenEisen() {
    var doc = documentVan(['eisen']);
    var lijst = el('div', { id: 'lijst' });
    var zoek = el('input', { type: 'text', 'data-fk': 'zoek', 'aria-label': 'Zoek in de eisen', placeholder: 'Zoek in de eisen', value: staat.zoek, oninput: function () { staat.zoek = zoek.value; tekenLijst(doc, lijst); } });
    var hoofdstukken = [];
    NASLAG.eisen.forEach(function (e) { if (hoofdstukken.indexOf(e.hoofdstuk) < 0) hoofdstukken.push(e.hoofdstuk); });
    var toevoegen = el('button', { type: 'button', class: 'knop', 'data-fk': 'toevoegen', text: 'Eis toevoegen', onclick: function () {
      openFormulier({ plaats: 'nieuw', terug: 'toevoegen', titel: 'Eigen eis toevoegen', metRedenSoort: true, knop: 'Voeg toe',
        uitleg: 'De eis staat er meteen bij. Rechtmatig is hij pas na akkoord van het Kantoor.',
        velden: [{ naam: 'titel', label: 'Korte naam' }, { naam: 'tekst', label: 'Wat moet de leverancier doen? (elke regel een lid)', soort: 'tekstvak' },
          { naam: 'hoofdstuk', label: 'Hoofdstuk', soort: 'keuze', opties: hoofdstukken }, { naam: 'bron', label: 'Bron (mag leeg)' }],
        doe: function (w) {
          var leden = (w.tekst || '').split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
          zet(Kern.pasWijzigingToe(staat.dossier, { soort: 'toevoegen', reden: w.reden, redenSoort: w.redenSoort, door: door(),
            eis: { titel: w.titel || '', tekst: leden, hoofdstuk: w.hoofdstuk, bron: w.bron || '' } }));
        } });
    } });
    voegToe(inhoud, [tekenNiveau(), poortregel(), verschilblok(), el('div', { class: 'gereedschap' }, zoek, toevoegen), formulier('nieuw'), lijst]);
    tekenLijst(doc, lijst);
  }

  // ------------------------------------------------------------------------------------- tab Kantoor

  // Wat er bij versturen zou gaan: de kern rekent het uit, er wordt nog niets bewaard.
  function voorvertoning() {
    var proef = Kern.stuurNaarKantoor(staat.kantoor, { dossier: staat.dossier, door: door() });
    var al = staat.kantoor ? staat.kantoor.zaken.length : 0;
    return proef.kantoor.zaken.slice(al);
  }
  function zaakkaart(z, status) {
    var v = z.voorstel;
    var wat = v.eis ? v.eis.titel : v.naar ? 'van ' + v.van + ' naar ' + v.naar : v.eisIds.length === 1 && eisBij(v.eisIds[0]) ? eisBij(v.eisIds[0]).titel : meervoud(v.eisIds.length, 'eis', 'eisen');
    return el('div', { class: 'zaak', 'data-zaak': z.soort },
      el('p', null, el('strong', { text: ZAAKSOORT[z.soort] + ': ' + wat }), ' ', el('span', { class: 'tag letop', text: status })),
      el('p', { class: 'klein', text: v.reden }),
      v.eisIds.length > 1 ? uitklap('zaak-' + z.id + status, 'Welke eisen?', el('ul', { class: 'stappen' }, v.eisIds.map(function (id) { var e = eisBij(id); return el('li', { text: e ? e.titel : id }); }))) : null);
  }

  function tekenKantoor() {
    var nieuw = voorvertoning(), zaken = staat.kantoor ? staat.kantoor.zaken : [], wijzigingen = staat.dossier.wijzigingen;
    voegToe(inhoud, el('p', { class: 'blok', text: 'Het Kantoor zijn de centrale juristen. Zij verklaren eisen rechtmatig en beslissen over uw wijzigingen.' }));
    if (nieuw.length) {
      voegToe(inhoud, el('section', { class: 'blok' }, el('h2', { text: 'Nog te versturen' }),
        nieuw.map(function (z) { return zaakkaart(z, 'nog niet verstuurd'); }),
        el('div', { class: 'knoppenrij' }, el('button', { type: 'button', class: 'knop hoofd groot', 'data-fk': 'verstuur', text: 'Stuur naar het Kantoor', onclick: verstuur })),
        formulierVersturen()));
    }
    voegToe(inhoud, el('section', { class: 'blok', id: 'verstuurd' }, el('h2', { text: 'Bij het Kantoor' }),
      zaken.length ? zaken.map(function (z) { return zaakkaart(z, z.status === 'open' ? 'wacht op een besluit' : 'besloten: ' + z.besluit.uitkomst); })
        : el('p', { class: 'leeg', text: 'Nog niets verstuurd.' }),
      zaken.length ? el('p', { class: 'klein', style: 'margin-top:8px', text: 'Deze proefversie heeft geen verbinding met een Kantoor: de zaken blijven in deze browser staan.' }) : null));
    if (wijzigingen.length) {
      voegToe(inhoud, el('section', { class: 'blok' }, el('h2', { text: 'Uw wijzigingen' }), wijzigingen.map(function (w) {
        var wat = w.eis ? w.eis.titel : w.eisId && eisBij(w.eisId) ? eisBij(w.eisId).titel : w.naar ? 'niveau ' + w.naar : w.wijzigingId ? 'wijziging ' + w.wijzigingId : '';
        return el('div', { class: 'zaak' }, el('p', null, el('strong', { text: WIJZIGSOORT[w.soort] + ': ' + wat }), ' ', el('span', { class: 'tag', text: STATUS[w.status] })),
          el('p', { class: 'klein', text: w.reden + ' (' + w.door.wie + ')' }));
      })));
    }
  }
  function doeVersturen() {
    var r = Kern.stuurNaarKantoor(staat.kantoor, { dossier: staat.dossier, door: door() });
    staat.kantoor = r.kantoor;
    var aantal = r.kantoor.zaken.length;
    zet(r.dossier);
    meld('Verstuurd. ' + meervoud(aantal, 'zaak ligt', 'zaken liggen') + ' bij het Kantoor.');
    var v = document.getElementById('verstuurd');
    if (v) { v.setAttribute('tabindex', '-1'); v.focus({ preventScroll: true }); v.scrollIntoView({ block: 'start' }); }
  }
  // Versturen kan niet ongedaan worden gemaakt en komt op naam in het logboek: vraag de naam als die ontbreekt.
  function verstuur() {
    if (staat.naam.trim()) { doeVersturen(); return; }
    staat.formulier = { plaats: 'verstuur', waarden: {} };
    teken();
    var v = document.querySelector('[data-formulier="verstuur"] input'); if (v) v.focus();
  }
  function formulierVersturen() {
    var f = staat.formulier;
    if (!f || f.plaats !== 'verstuur') return null;
    var naam = el('input', { type: 'text', autocomplete: 'name', name: 'naam' });
    return el('form', { class: 'reden', 'data-formulier': 'verstuur', onsubmit: function (ev) {
      ev.preventDefault();
      if (!naam.value.trim()) { naam.focus(); return; }
      staat.naam = naam.value.trim(); doeVersturen();
    } },
      el('label', { class: 'veld' }, el('span', { text: 'Uw naam (komt in het logboek)' }), naam),
      el('div', { class: 'knoppen' }, el('button', { type: 'submit', class: 'knop hoofd', text: 'Verstuur' }), el('button', { type: 'button', class: 'knop', text: 'Annuleren', onclick: sluitFormulier })));
  }

  // ------------------------------------------------------------------------------------- tab Contract

  function documentblok(b) {
    if (b.soort === 'kop') return el('h3', { text: b.tekst });
    if (b.soort === 'alinea') return el('p', { text: b.tekst });
    if (b.soort === 'melding') return el('p', { class: 'melding ' + (b.ernst || ''), text: b.tekst });
    if (b.soort === 'lijst') return b.punten.length ? el('ul', null, b.punten.map(function (p) { return el('li', { text: p }); })) : null;
    if (b.soort === 'tabel') {
      return el('div', { class: 'tabelvak', tabindex: '0', role: 'region', 'aria-label': 'Tabel' }, el('table', null,
        el('thead', null, el('tr', null, b.kolommen.map(function (k) { return el('th', { scope: 'col', text: k }); }))),
        el('tbody', null, b.rijen.map(function (r) { return el('tr', null, r.map(function (c) { return el('td', { text: c }); })); }))));
    }
    var e = b.eis;
    return el('article', { 'data-documenteis': e.id },
      el('h4', null, e.nummer + ' ' + e.titel, e.markering ? el('span', { class: 'klein', text: ' (' + e.markering + ')' }) : null),
      el('ol', null, e.leden.map(function (l) { return el('li', null, metPlekken(l)); })),
      el('p', { class: 'klein', text: 'Bron: ' + (e.bron || 'geen bron opgegeven') }),
      e.voetnoten.length ? el('ul', { class: 'klein' }, e.voetnoten.map(function (v) { return el('li', { text: v }); })) : null);
  }
  // Het hele document. Op het scherm zijn de bijlagen ingeklapt; op papier en in het bestand staan ze open.
  function documentweergave(doc, voorPapier) {
    var bijlagen = ['niveau', 'afgevallen', 'wijzigingen', 'verantwoording', 'logboek'];
    var d = el('div', { class: 'document' },
      el('p', null, el('span', { class: 'stempel', text: doc.stempel }), el('span', { class: 'klein', text: ' kenmerk ' + doc.kenmerk })),
      el('h2', { style: 'margin-top:10px', text: doc.titel }));
    doc.delen.forEach(function (deel) {
      var blokken = deel.blokken.map(documentblok);
      if (!voorPapier && bijlagen.indexOf(deel.soort) >= 0) voegToe(d, uitklap('deel-' + deel.soort, deel.titel, blokken, 'bijlage'));
      else voegToe(d, el('section', { 'data-deel': deel.soort }, el('h2', { text: deel.titel }), blokken));
    });
    voegToe(d, el('p', { class: 'klein', style: 'margin-top:24px', text: doc.voetnoot }));
    return d;
  }

  function download(vorm) {
    var b = Kern.exporteer(documentVan(), vorm);
    var url = URL.createObjectURL(new Blob([vorm === 'csv' ? '﻿' + b.inhoud : b.inhoud], { type: b.mime + ';charset=utf-8' }));
    var a = el('a', { href: url, download: b.naam });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    meld('Bestand ' + b.naam + ' gedownload.');
  }

  function tekenContract() {
    var doc = documentVan(), p = staat.dossier.poort;
    var blokkeert = p.redenen.filter(function (r) { return r.blokkeert; }), letop = p.redenen.filter(function (r) { return !r.blokkeert; });
    // Elk 'weet ik niet' is een eigen reden; die staan samen achter één klik.
    var onbekend = blokkeert.filter(function (r) { return r.code === 'weet-ik-niet'; }), rest = blokkeert.filter(function (r) { return r.code !== 'weet-ik-niet'; });
    var waarom = el('section', { class: 'blok', id: 'poort', 'data-mag': String(p.mag) },
      el('h2', { text: p.mag ? 'Mag definitief worden' : 'Waarom nog niet definitief?' }),
      rest.map(function (r) { return el('p', { class: 'melding blokkeert', 'data-reden': r.code, text: r.tekst }); }),
      onbekend.length ? el('div', { class: 'melding blokkeert', 'data-reden': 'weet-ik-niet' },
        el('p', { text: onbekend.length === 1 ? onbekend[0].tekst : onbekend.length + ' vragen staan nog op “weet niet”. Die uitkomst is voorlopig.' }),
        onbekend.length > 1 ? uitklap('onbekend', 'Welke vragen?', el('ul', null, onbekend.map(function (r) { return el('li', { text: r.tekst }); }))) : null) : null,
      letop.length ? uitklap('letop', 'Houdt niet tegen, wel nakijken', letop.map(function (r) { return el('p', { class: 'melding', text: r.tekst }); })) : null,
      rest.some(function (r) { return r.code === 'eis-niet-rechtmatig' || r.code === 'wacht-op-kantoor'; })
        ? el('p', { style: 'margin-top:8px' }, el('button', { type: 'button', class: 'link', 'data-fk': 'naar-kantoor', text: 'Bekijk wat naar het Kantoor gaat', onclick: function () { naarTab('kantoor'); } })) : null);
    voegToe(inhoud, [waarom,
      el('div', { class: 'knoppenrij' },
        el('button', { type: 'button', class: 'knop hoofd groot', 'data-fk': 'afdrukken', text: p.mag ? 'Afdrukken' : 'Concept afdrukken', onclick: function () { window.print(); } }),
        el('button', { type: 'button', class: 'knop groot', 'data-fk': 'download-html', text: 'Download (HTML)', onclick: function () { download('html'); } }),
        el('button', { type: 'button', class: 'knop groot', 'data-fk': 'download-csv', text: 'Eisen als CSV', onclick: function () { download('csv'); } })),
      el('div', { class: 'vel' }, documentweergave(doc, false))]);
  }

  // ------------------------------------------------------------------------------------- tekenen

  function teken() {
    var actief = document.activeElement, fk = actief && actief.getAttribute ? actief.getAttribute('data-fk') : null;
    var inPaneel = actief && document.getElementById('keuzes').contains(actief);
    var scroll = window.scrollY;
    tekenKeuzes();
    tekenKop(documentVan(['eisen']));
    // Eerst de hoogte vasthouden, anders springt de pagina omhoog terwijl de lijst opnieuw wordt opgebouwd.
    inhoud.style.minHeight = inhoud.offsetHeight + 'px';
    inhoud.textContent = '';
    inhoud.setAttribute('role', 'tabpanel');
    inhoud.setAttribute('aria-labelledby', 'tab-' + staat.tab);
    if (staat.tab === 'eisen') tekenEisen(); else if (staat.tab === 'kantoor') tekenKantoor(); else tekenContract();
    window.scrollTo(0, scroll);
    inhoud.style.minHeight = '';
    if (fk && !inPaneel) { var t = document.querySelector('[data-fk="' + fk.replace(/"/g, '') + '"]'); if (t) t.focus({ preventScroll: true }); }
    if (staat.wijziging) staat.wijziging.vers = false;
  }

  // ------------------------------------------------------------------------------------- lade op de telefoon

  var smal = window.matchMedia('(max-width: 859px)');
  function lade(open) {
    var paneel = document.getElementById('keuzes'), knop = document.getElementById('open-keuzes'), hoofd = document.getElementById('resultaat');
    paneel.classList.toggle('open', open);
    knop.setAttribute('aria-expanded', String(open));
    hoofd.inert = open;
    document.querySelector('.onderbalk').inert = open;
    if (open) { paneel.setAttribute('role', 'dialog'); paneel.setAttribute('aria-modal', 'false'); document.getElementById('paneeltitel').focus({ preventScroll: true }); }
    else { paneel.removeAttribute('role'); paneel.removeAttribute('aria-modal'); if (smal.matches) knop.focus({ preventScroll: true }); }
  }
  document.getElementById('open-keuzes').addEventListener('click', function () { lade(true); });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && document.getElementById('keuzes').classList.contains('open')) lade(false); });
  smal.addEventListener('change', function () { if (!smal.matches) lade(false); });

  window.addEventListener('beforeprint', function () {
    var vak = document.getElementById('afdruk');
    vak.textContent = '';
    vak.appendChild(documentweergave(documentVan(), true));
  });

  // ------------------------------------------------------------------------------------- start

  if (!leesStaat()) nieuwDossier();
  bouwKeuzes();
  teken();
  // Voor de doorloop: het dossier zoals het scherm het nu heeft.
  window.eenScherm = { dossier: function () { return Kern.bewaar(staat.dossier); } };
  document.body.setAttribute('data-klaar', 'ja');
})();
