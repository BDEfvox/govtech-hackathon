(function (root) {
  var CS = root.CS = root.CS || {};

  var SLEUTEL = 'cs-wizard';
  var VERSIE = 2;
  var TITEL = 'Contractsjablonen op maat';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  CS.esc = esc;

  CS.nieuweState = function () {
    return {
      stap: 'start',
      verst: 'start',
      aankoop: { naam: '', organisatie: '', organisatieGroep: '', bestuurslaag: '', kritikaliteit: 'kern', tender: '', kenmerken: [], scope: '', richtlijnen: '' },
      aanlevering: '',
      gekozenItems: [],
      bestand: null,
      kolommen: [],
      gegevensBevestigd: false,
      groepen: {},
      verplaatsingen: {},
      aanpassingen: {},
      casus: '',
      tenderspecifiek: null,
      openPlekken: {}
    };
  };

  // ---------- hulpfuncties ----------
  function el(id) { return typeof document !== 'undefined' ? document.getElementById(id) : null; }

  function schermen() {
    var lijst = (CS.schermen || []).filter(function (s) { return s && s.id; });
    return lijst.slice().sort(function (a, b) { return (a.volgorde || 0) - (b.volgorde || 0); });
  }
  function index(lijst, id) {
    for (var i = 0; i < lijst.length; i++) if (lijst[i].id === id) return i;
    return -1;
  }
  function inVoortgang(s) { return s.inVoortgang !== false; }

  function isObject(x) { return !!x && typeof x === 'object' && !Array.isArray(x); }
  function geheel(x, min, max) { return typeof x === 'number' && x % 1 === 0 && x >= min && x <= max; }

  var GEEN_TEKST = ['kenmerken', 'bScores', 'vAntwoord', 'kritikaliteitGekozen'];
  // Antwoorden in stap 1 bepalen K, en dus mee het SEAL-niveau: ze moeten na herladen exact terugkomen.
  function herstelAankoop(b, r) {
    if (!isObject(r)) return;
    Object.keys(r).forEach(function (k) { if (typeof r[k] === 'string' && GEEN_TEKST.indexOf(k) < 0) b[k] = r[k]; });
    if (Array.isArray(r.kenmerken)) b.kenmerken = r.kenmerken.filter(function (x) { return typeof x === 'string'; });
    if (isObject(r.bScores)) {
      var scores = {};
      Object.keys(r.bScores).forEach(function (k) { if (/^B\d+$/.test(k) && geheel(r.bScores[k], 1, 5)) scores[k] = r.bScores[k]; });
      b.bScores = scores;
    }
    if (geheel(r.vAntwoord, 0, 4)) b.vAntwoord = r.vAntwoord;
    if (typeof r.kritikaliteitGekozen === 'boolean') b.kritikaliteitGekozen = r.kritikaliteitGekozen;
  }

  // Velden die pas tijdens het gebruik ontstaan en daarom niet in nieuweState staan. Ongeldig = weglaten.
  // eisAanpassingen hoort hier niet bij: js/eisenrapport.js leest die zelf uit localStorage.
  var EXTRA = {
    bron: function (r) { return typeof r === 'string'; },
    plakTekst: function (r) { return typeof r === 'string'; },
    tenderId: function (r) { return typeof r === 'string'; },
    snelRoute: function (r) { return typeof r === 'boolean'; },
    niveauKeuze: function (r) { return isObject(r) && geheel(r.niveau, 0, 4) && typeof r.reden === 'string' && typeof r.wie === 'string'; },
    jurist: function (r) { return isObject(r) && typeof r.naam === 'string' && !!r.naam && typeof r.functie === 'string'; },
    splitsKeuze: function (r) { return ['buiten', 'perceel', 'hoogste', 'meerdere'].indexOf(r) >= 0; },
    splitsLog: function (r) { return isObject(r) && isObject(r.verpl) && Array.isArray(r.buiten); },
    buiten: isObject
  };

  function herstelState(ruw) {
    var basis = CS.nieuweState();
    if (!isObject(ruw)) return basis;
    Object.keys(basis).forEach(function (k) {
      if (!(k in ruw) || ruw[k] === undefined) return;
      var b = basis[k], r = ruw[k];
      if (k === 'aankoop') {
        herstelAankoop(b, r);
      } else if (k === 'tenderspecifiek') {
        if (isObject(r) && isObject(r.uitkomst) && Array.isArray(r.uitkomst.eisen)) {
          if (!isObject(r.besluiten)) r.besluiten = {};
          basis[k] = r;
        }
      } else if (k === 'openPlekken') {
        if (!isObject(r)) return;
        if (!isObject(r.oordelen)) delete r.oordelen;
        if (!isObject(r.keuzes)) delete r.keuzes;
        if (!(isObject(r.run) && Array.isArray(r.run.clausules) && Array.isArray(r.run.voorstellen))) delete r.run;
        basis[k] = r;
      } else if (Array.isArray(b)) {
        if (Array.isArray(r)) basis[k] = r;
      } else if (b !== null && typeof b === 'object') {
        if (isObject(r)) basis[k] = r;
      } else if (typeof b === 'string') {
        if (typeof r === 'string') basis[k] = r;
      } else if (typeof b === 'boolean') {
        if (typeof r === 'boolean') basis[k] = r;
      } else if (b === null) {
        if (isObject(r)) basis[k] = r;
      }
    });
    Object.keys(EXTRA).forEach(function (k) { if (EXTRA[k](ruw[k])) basis[k] = ruw[k]; });
    return basis;
  }
  CS.herstelState = herstelState;

  function laadOpgeslagen() {
    try {
      var ruw = root.sessionStorage && root.sessionStorage.getItem(SLEUTEL);
      if (!ruw) return null;
      var p = JSON.parse(ruw);
      if (!p || p.versie !== VERSIE) return null;
      return herstelState(p.state);
    } catch (e) { return null; }
  }

  function hashStap() {
    try {
      var m = /[#&]stap=([A-Za-z0-9_-]+)/.exec(root.location.hash || '');
      return m ? m[1] : null;
    } catch (e) { return null; }
  }

  var TEKSTTYPES = ['text', 'search', 'email', 'tel', 'url', 'number', 'password', ''];

  // ---------- de app ----------
  var app = CS.app = {
    state: CS.nieuweState(),
    huidig: null,
    renderMislukt: false,

    start: function () {
      // Zonder #stap= in de link (bijv. via de openbare demo) altijd op het startscherm beginnen; bij herladen midden in de stappen wel herstellen.
      var opgeslagen = hashStap() ? laadOpgeslagen() : null;
      if (opgeslagen) app.state = opgeslagen;
      var lijst = schermen();
      var vIdx = Math.max(0, index(lijst, app.state.verst));
      var gewenst = hashStap();
      var id = app.state.stap;
      var vb = /[#&]voorbeeld=([A-Za-z0-9_-]+)/.exec((root.location && root.location.hash) || '');
      if (vb && CS.laadVoorbeeld) {
        var st = CS.nieuweState();
        if (CS.laadVoorbeeld(st, vb[1])) { app.state = st; bindVast(); toon('resultaat', { historie: 'vervang', focus: false }); app.bewaar(); return; }
      }
      if (gewenst && index(lijst, gewenst) >= 0 && index(lijst, gewenst) <= vIdx) id = gewenst;
      var f = el('regelstatus');
      if (f) f.textContent = '';
      bindVast();
      toon(id, { historie: 'vervang', focus: false });
    },

    gaNaar: function (id, opties) {
      opties = opties || {};
      toon(id, { historie: opties.vanafHistorie ? 'geen' : 'duw', focus: true });
    },

    volgende: function () {
      var lijst = schermen();
      var i = index(lijst, app.state.stap);
      if (i < 0 || i >= lijst.length - 1) return;
      var s = lijst[i];
      var fouten = [];
      if (!app.renderMislukt && typeof s.valideer === 'function') {
        try { fouten = s.valideer(app.state) || []; }
        catch (e) {
          toonFouten([{ tekst: 'Controleren van dit scherm mislukte: ' + (e && e.message ? e.message : e) }]);
          return;
        }
      }
      if (fouten.length) { toonFouten(fouten); return; }
      wisFouten();
      app.bewaar();
      toon(lijst[i + 1].id, { historie: 'duw', focus: true });
    },

    vorige: function () {
      var lijst = schermen();
      var i = index(lijst, app.state.stap);
      if (i <= 0) return;
      toon(lijst[i - 1].id, { historie: 'duw', focus: true });
    },

    herteken: function () {
      var s = app.huidig;
      if (!s) return;
      var actief = document.activeElement;
      // Het element waarop geklikt werd houdt na opnieuw tekenen dezelfde plek op het scherm.
      var zoek = null;
      if (actief && actief !== document.body && actief.closest && actief.closest('#scherm')) {
        if (actief.id) zoek = '#' + cssEsc(actief.id);
        else if (actief.name) zoek = actief.tagName.toLowerCase() + '[name="' + cssEsc(actief.name) + '"]' + (actief.type === 'radio' || actief.type === 'checkbox' ? '[value="' + cssEsc(actief.value) + '"]' : '');
        else if (actief.getAttribute('data-actie')) zoek = '[data-actie="' + cssEsc(actief.getAttribute('data-actie')) + '"]' + (actief.getAttribute('data-kolom') ? '[data-kolom="' + cssEsc(actief.getAttribute('data-kolom')) + '"]' : '');
      }
      var topVoor = zoek && actief.getBoundingClientRect ? actief.getBoundingClientRect().top : null;
      var selStart = null, selEind = null;
      try { if (actief && actief.selectionStart != null) { selStart = actief.selectionStart; selEind = actief.selectionEnd; } } catch (e) {}
      var x = root.pageXOffset || 0, y = root.pageYOffset || 0;
      var zetTerug = onthoudOpen(el('scherm'));
      wisFouten();
      vulScherm(s);
      zetTerug(el('scherm'));
      root.scrollTo(x, y);
      var nieuw = null;
      try { nieuw = zoek ? el('scherm').querySelector(zoek) : null; } catch (e) { nieuw = null; }
      if (nieuw && nieuw.focus) {
        // Ligt het element in een dichte uitklapper, klap die open.
        for (var d = nieuw.parentNode; d && d !== document; d = d.parentNode) { if (d.tagName === 'DETAILS') d.open = true; }
        try { nieuw.focus({ preventScroll: true }); } catch (e) { nieuw.focus(); }
        try { if (selStart != null && nieuw.setSelectionRange) nieuw.setSelectionRange(selStart, selEind); } catch (e) {}
        if (topVoor != null && nieuw.getBoundingClientRect) {
          var verschil = nieuw.getBoundingClientRect().top - topVoor;
          if (Math.abs(verschil) > 1) root.scrollTo(x, (root.pageYOffset || 0) + verschil);
        }
      }
    },

    bewaar: function () {
      try {
        if (root.sessionStorage) root.sessionStorage.setItem(SLEUTEL, JSON.stringify({ versie: VERSIE, state: app.state }));
      } catch (e) { /* sessionStorage kan geblokkeerd zijn */ }
    },

    opnieuw: function (bevestigd) {
      if (bevestigd === true) { doeOpnieuw(); return; }
      vraagOpnieuw();
    },

    esc: esc
  };


  // Open uitklappers (<details>) onthouden en na opnieuw tekenen terugzetten,
  // zodat een klik op een keuzelijst of knop niets dichtklapt (wens Octavian 10 dec).
  function sleutelDetails(d, tel) {
    var s = d.querySelector('summary');
    var k = (d.id || '') + '|' + (s ? s.textContent.replace(/(^|[^\w-])\d+/g, '$1#').replace(/\s+/g, ' ').trim() : '');
    tel[k] = (tel[k] || 0) + 1;
    return k + '#' + tel[k];
  }
  function onthoudOpen(bak) {
    var st = {}, tel = {};
    if (!bak || !bak.querySelectorAll) return function () {};
    Array.prototype.forEach.call(bak.querySelectorAll('details'), function (d) { st[sleutelDetails(d, tel)] = d.open; });
    return function (nieuweBak) {
      var tel2 = {};
      var b = nieuweBak || bak;
      if (!b || !b.querySelectorAll) return;
      Array.prototype.forEach.call(b.querySelectorAll('details'), function (d) {
        var k = sleutelDetails(d, tel2);
        if (Object.prototype.hasOwnProperty.call(st, k)) d.open = st[k];
      });
    };
  }
  CS.onthoudOpen = onthoudOpen;
  function cssEsc(t) { return String(t).replace(/["\\]/g, '\\$&'); }

  // ---------- schermwissel ----------
  function toon(id, o) {
    var lijst = schermen();
    var s = null;
    var fout = null;
    if (!lijst.length) {
      app.huidig = null;
      zetTitel(TITEL, 'Er zijn geen schermen geladen');
      voortgang(lijst, null);
      var f = el('scherm');
      if (f) f.innerHTML = foutmelding('De schermen konden niet worden geladen', 'Laad de pagina opnieuw. Blijft dit gebeuren, controleer dan of alle bestanden bij elkaar staan.');
      var k = el('knoppen'); if (k) k.innerHTML = '';
      return;
    }
    var i = index(lijst, id);
    if (i < 0) { i = 0; fout = 'Het gevraagde scherm bestaat niet. U bent naar het begin gebracht.'; }
    s = lijst[i];
    var vorige = app.huidig && app.huidig.id;
    app.state.stap = s.id;
    var vIdx = index(lijst, app.state.verst);
    if (vIdx < 0 || i > vIdx) app.state.verst = s.id;
    app.huidig = s;

    // terugknop/hash: nooit verder dan de verst bereikte stap
    wisFouten();
    wisBevestiging();
    var hoofd = el('inhoud');
    if (hoofd) hoofd.className = 'inhoud' + (s.inhoudBreed === true ? ' inhoud--breed' : '');

    var pos = voortgang(lijst, s);
    var titelTekst = s.titel || s.kort || s.id;
    zetTitel(titelTekst, pos);
    var h = el('titel'); if (h) h.textContent = titelTekst;

    vulScherm(s, fout);
    knoppen(lijst, i, s);
    app.bewaar();
    // Op de achtergrond: dit blokkeert de site niet.
    if (CS.tenderspecifiek) { try { CS.tenderspecifiek.naScherm(vorige, s.id, app.state); } catch (e) { /* nooit de site blokkeren */ } }

    if (o.historie === 'duw' || o.historie === 'vervang') {
      try {
        var url = '#stap=' + s.id;
        if (o.historie === 'duw' && hashStap() !== s.id) root.history.pushState({ stap: s.id }, '', url);
        else root.history.replaceState({ stap: s.id }, '', url);
      } catch (e) { /* file:// of iframe */ }
    }
    if (o.focus !== false && h) {
      try { h.focus({ preventScroll: true }); } catch (e) { h.focus(); }
    }
    if (o.focus !== false) root.scrollTo(0, 0);
  }

  function zetTitel(titel, pos) {
    var t = typeof pos === 'string' && pos ? pos + ': ' : '';
    document.title = t + titel + ' - ' + TITEL;
  }

  function vulScherm(s, extraMelding) {
    var oud = el('scherm');
    var form = document.createElement('form');
    form.id = 'scherm';
    form.setAttribute('novalidate', '');
    form.addEventListener('submit', function (e) { e.preventDefault(); });
    form.addEventListener('keydown', enterIsVolgende);
    oud.parentNode.replaceChild(form, oud);
    var html = '';
    app.renderMislukt = false;
    try {
      if (typeof s.render !== 'function') throw new Error('Dit scherm heeft geen inhoud.');
      var r = s.render(app.state);
      html = r == null ? '' : String(r);
    } catch (e) {
      app.renderMislukt = true;
      html = foutmelding('Dit scherm kon niet worden getoond', (e && e.message ? e.message : String(e)) + ' U kunt terug naar de vorige stap of opnieuw beginnen.');
    }
    if (extraMelding) html = '<div class="melding melding--waarschuwing" role="status"><p>' + esc(extraMelding) + '</p></div>' + html;
    form.innerHTML = html;
    if (!app.renderMislukt && typeof s.koppel === 'function') {
      try { s.koppel(form, app.state, app); }
      catch (e) {
        form.insertAdjacentHTML('afterbegin', foutmelding('Een onderdeel van dit scherm werkt niet', e && e.message ? e.message : String(e)));
      }
    }
  }

  function foutmelding(titel, tekst) {
    return '<div class="melding melding--fout" role="alert"><p class="melding__titel">' + esc(titel) + '</p><p>' + esc(tekst) + '</p></div>';
  }

  function enterIsVolgende(e) {
    if (e.key !== 'Enter' || e.defaultPrevented || e.isComposing) return;
    var t = e.target;
    if (!t || t.tagName !== 'INPUT') return;
    var type = (t.getAttribute('type') || '').toLowerCase();
    if (TEKSTTYPES.indexOf(type) < 0) return;
    if (t.getAttribute('role') === 'combobox' && t.getAttribute('aria-expanded') === 'true') return;
    // Velden in een open paneel (verplaatsen, eisen aanpassen, ander niveau) gaan nooit naar de volgende stap.
    if (t.closest && t.closest('.verplaats, .er-aanpas, .tn-keuze, [data-enter-blijf]')) { e.preventDefault(); return; }
    e.preventDefault();
    app.volgende();
  }

  // ---------- voortgang en knoppen ----------
  function voortgang(lijst, huidig) {
    var c = el('voortgang');
    if (!c) return '';
    var vs = lijst.filter(inVoortgang);
    if (!huidig || !inVoortgang(huidig) || !vs.length) { c.innerHTML = ''; return ''; }
    var nu = vs.indexOf(huidig);
    var vIdxAlles = index(lijst, app.state.verst);
    var pos = 'Stap ' + (nu + 1) + ' van ' + vs.length;
    var h = '<p class="stapteller">' + esc(pos) + '</p><ol class="voortgang" aria-label="Voortgang">';
    vs.forEach(function (s, j) {
      var naam = esc(s.kort || s.titel || s.id);
      var bereikt = index(lijst, s.id) <= vIdxAlles;
      if (j === nu) {
        h += '<li class="voortgang__stap voortgang__stap--actief" aria-current="step">' + naam + '</li>';
      } else if (j < nu) {
        h += '<li class="voortgang__stap voortgang__stap--klaar"><a href="#stap=' + esc(s.id) + '" data-stap="' + esc(s.id) + '">' + naam + '<span class="verborgen"> (afgerond)</span></a></li>';
      } else if (bereikt) {
        h += '<li class="voortgang__stap"><a href="#stap=' + esc(s.id) + '" data-stap="' + esc(s.id) + '">' + naam + '</a></li>';
      } else {
        h += '<li class="voortgang__stap">' + naam + '</li>';
      }
    });
    c.innerHTML = h + '</ol>';
    return pos;
  }

  function knoppen(lijst, i, s) {
    var c = el('knoppen');
    if (!c) return;
    var h = '';
    var laatste = i >= lijst.length - 1;
    if (s.geenVolgende !== true && !laatste) {
      h += '<button type="button" class="knop knop--primair" id="knop-volgende">' + esc(s.volgendeTekst || 'Volgende') + '</button>';
    }
    if (i > 0) h += '<button type="button" class="knop knop--link" id="knop-vorige">Vorige</button>';
    c.innerHTML = h;
  }

  // ---------- foutafhandeling bij validatie ----------
  function wisFouten() {
    var f = el('fouten');
    if (f) f.innerHTML = '';
    var form = el('scherm');
    if (!form) return;
    var oud = form.querySelectorAll('.veld--fout[data-app-fout], [data-app-fout]');
    Array.prototype.forEach.call(oud, function (n) {
      if (n.classList.contains('veld__fout')) { n.parentNode.removeChild(n); return; }
      n.classList.remove('veld--fout');
      n.removeAttribute('data-app-fout');
    });
  }

  function focusVeld(id) {
    var n = document.getElementById(id);
    if (!n) return;
    var doel = n;
    if (!/^(INPUT|SELECT|TEXTAREA|BUTTON|A)$/.test(n.tagName)) {
      doel = n.querySelector('input:not([type=hidden]),select,textarea,button') || n;
      if (doel === n) n.setAttribute('tabindex', '-1');
    }
    doel.focus();
    if (doel.scrollIntoView) { try { doel.scrollIntoView({ block: 'center' }); } catch (e) {} }
  }

  function toonFouten(fouten) {
    wisFouten();
    var h = '<div class="foutsamenvatting" role="alert" tabindex="-1" id="foutsamenvatting"><h2 class="tussenkop">Er is iets niet goed ingevuld</h2><ul class="lijst">';
    fouten.forEach(function (f) {
      if (f.veldId) h += '<li><a href="#' + esc(f.veldId) + '" data-veld="' + esc(f.veldId) + '">' + esc(f.tekst) + '</a></li>';
      else h += '<li>' + esc(f.tekst) + '</li>';
    });
    h += '</ul></div>';
    var c = el('fouten');
    c.innerHTML = h;
    // markeer velden die het scherm niet zelf markeerde
    fouten.forEach(function (f, j) {
      if (!f.veldId) return;
      var veld = document.getElementById(f.veldId);
      if (!veld) return;
      var doos = veld.closest ? (veld.closest('.veld') || veld.closest('fieldset')) : null;
      if (!doos) return;
      if (doos.querySelector('.veld__fout')) { doos.classList.add('veld--fout'); return; }
      if (!doos.classList.contains('veld--fout')) { doos.classList.add('veld--fout'); doos.setAttribute('data-app-fout', '1'); }
      var p = document.createElement('p');
      var pid = 'fout-' + f.veldId + '-' + j;
      p.className = 'veld__fout';
      p.id = pid;
      p.setAttribute('data-app-fout', '1');
      p.textContent = f.tekst;
      doos.appendChild(p);
      if (/^(INPUT|SELECT|TEXTAREA)$/.test(veld.tagName)) {
        veld.setAttribute('aria-invalid', 'true');
        var d = veld.getAttribute('aria-describedby');
        veld.setAttribute('aria-describedby', (d ? d + ' ' : '') + pid);
      }
    });
    var sam = el('foutsamenvatting');
    if (sam) { sam.focus(); if (sam.scrollIntoView) { try { sam.scrollIntoView({ block: 'start' }); } catch (e) {} } }
  }

  // ---------- opnieuw beginnen ----------
  function wisBevestiging() { var b = el('bevestiging'); if (b) b.innerHTML = ''; }

  function vraagOpnieuw() {
    var b = el('bevestiging');
    if (!b) { doeOpnieuw(); return; }
    b.innerHTML = '<div class="melding melding--waarschuwing" role="group" aria-labelledby="opnieuw-titel" id="opnieuw-melding">' +
      '<p class="melding__titel" id="opnieuw-titel">Weet u zeker dat u opnieuw wilt beginnen?</p>' +
      '<p>Alles wat u hebt ingevuld wordt gewist.</p>' +
      '<div class="rij"><button type="button" class="knop knop--primair knop--klein" id="opnieuw-ja">Ja, opnieuw beginnen</button>' +
      '<button type="button" class="knop knop--secundair knop--klein" id="opnieuw-nee">Nee, terug</button></div></div>';
    var nee = el('opnieuw-nee');
    if (nee) nee.focus();
    if (b.scrollIntoView) { try { b.scrollIntoView({ block: 'start' }); } catch (e) {} }
  }

  function doeOpnieuw() {
    app.state = CS.nieuweState();
    try { if (root.sessionStorage) root.sessionStorage.removeItem(SLEUTEL); } catch (e) {}
    var lijst = schermen();
    toon(lijst.length ? lijst[0].id : 'start', { historie: 'duw', focus: true });
  }

  // ---------- vaste listeners (één keer) ----------
  var gebonden = false;
  function bindVast() {
    if (gebonden) return;
    gebonden = true;
    document.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var a;
      if ((a = t.closest('#knop-volgende'))) { e.preventDefault(); app.volgende(); return; }
      if ((a = t.closest('#knop-vorige'))) { e.preventDefault(); app.vorige(); return; }
      if ((a = t.closest('#opnieuw-ja'))) { e.preventDefault(); doeOpnieuw(); return; }
      if ((a = t.closest('#opnieuw-nee'))) {
        e.preventDefault(); wisBevestiging();
        var h = el('titel'); if (h) h.focus();
        return;
      }
      if ((a = t.closest('#opnieuw-link'))) { e.preventDefault(); vraagOpnieuw(); return; }
      if ((a = t.closest('#voortgang a[data-stap]'))) {
        e.preventDefault();
        var lijst = schermen();
        var ti = index(lijst, a.getAttribute('data-stap'));
        if (ti >= 0 && ti <= index(lijst, app.state.verst)) toon(lijst[ti].id, { historie: 'duw', focus: true });
        return;
      }
      if ((a = t.closest('#fouten a[data-veld]'))) { e.preventDefault(); focusVeld(a.getAttribute('data-veld')); return; }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && el('opnieuw-melding') && (el('bevestiging') || {}).contains(document.activeElement)) {
        wisBevestiging();
        var h = el('titel'); if (h) h.focus();
      }
    });
    root.addEventListener('popstate', function () {
      var lijst = schermen();
      var id = hashStap();
      var i = index(lijst, id);
      var v = Math.max(0, index(lijst, app.state.verst));
      if (i < 0) i = 0;
      if (i > v) i = v;
      toon(lijst[i] ? lijst[i].id : 'start', { historie: 'vervang', focus: true });
    });
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
