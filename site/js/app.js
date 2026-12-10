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
      aankoop: { naam: '', organisatie: '', organisatieGroep: '', bestuurslaag: '', kritikaliteit: 'kern', tender: '', kenmerken: [] },
      ingang: 'gegevens',
      zelf: { niveau: '', scope: '', omvang: 'klein' },
      aanlevering: '',
      gekozenItems: [],
      gegevensUit: [],
      invoer: { wijze: '', tekst: '', waarden: {}, omgezet: false, bron: '' },
      bestand: null,
      kolommen: [],
      gegevensBevestigd: false,
      groepen: {},
      verplaatsingen: {},
      aanpassingen: {},
      aftekenaar: { naam: '', functie: '' },
      aftekeningen: {}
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
  function inVoortgang(s) { return s.inVoortgang !== false && !overgeslagen(s); }
  // Een scherm kan zich laten overslaan (bijvoorbeeld bij de ingang "Ik weet het niveau al").
  function overgeslagen(s) {
    try { return typeof s.overslaan === 'function' && s.overslaan(app.state) === true; } catch (e) { return false; }
  }
  // Een scherm dat zichzelf overslaat als er niets te kiezen valt (bijvoorbeeld Controle zonder onbekende gegevens).
  // Anders dan overslaan blijft het in de stappenbalk staan.
  function vanzelfOvergeslagen(s) {
    try { return typeof s.vanzelfOverslaan === 'function' && s.vanzelfOverslaan(app.state) === true; } catch (e) { return false; }
  }
  function buur(lijst, i, richting) {
    var j = i + richting;
    while (j >= 0 && j < lijst.length && (overgeslagen(lijst[j]) || vanzelfOvergeslagen(lijst[j]))) j += richting;
    return j;
  }

  function herstelState(ruw) {
    var basis = CS.nieuweState();
    if (!ruw || typeof ruw !== 'object') return basis;
    Object.keys(basis).forEach(function (k) {
      if (!(k in ruw) || ruw[k] === undefined) return;
      var b = basis[k], r = ruw[k];
      if (k === 'aankoop') {
        if (r && typeof r === 'object') Object.keys(b).forEach(function (kk) {
          if (typeof r[kk] === 'string') b[kk] = r[kk];
          else if (kk === 'kenmerken' && Array.isArray(r[kk])) b[kk] = r[kk].filter(function (x) { return typeof x === 'string'; });
        });
        ['richtlijnen', 'tenderAnders'].forEach(function (kk) { if (r && typeof r[kk] === 'string') b[kk] = r[kk]; });
      } else if (Array.isArray(b)) {
        if (Array.isArray(r)) basis[k] = r;
      } else if (b !== null && typeof b === 'object') {
        if (r && typeof r === 'object' && !Array.isArray(r)) basis[k] = r;
      } else if (typeof b === 'string') {
        if (typeof r === 'string') basis[k] = r;
      } else if (typeof b === 'boolean') {
        if (typeof r === 'boolean') basis[k] = r;
      } else if (b === null) {
        if (r === null || typeof r === 'object') basis[k] = r;
      }
    });
    if (typeof CS.migreerState === 'function') CS.migreerState(basis);   // oude state: tekst uit de oude wijzen komt in de richtlijnen
    return basis;
  }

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
      var opgeslagen = laadOpgeslagen();
      if (opgeslagen) app.state = opgeslagen;
      var lijst = schermen();
      var vIdx = Math.max(0, index(lijst, app.state.verst));
      var gewenst = hashStap();
      var id = app.state.stap;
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
      if (buur(lijst, i, 1) >= lijst.length) return;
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
      var j = buur(lijst, i, 1);   // na het valideren: dat kan bepalen of een volgend scherm vanzelf wordt overgeslagen
      if (j >= lijst.length) return;
      toon(lijst[j].id, { historie: 'duw', focus: true });
    },

    vorige: function () {
      var lijst = schermen();
      var i = index(lijst, app.state.stap);
      if (i <= 0) return;
      var j = buur(lijst, i, -1);
      if (j < 0) return;
      toon(lijst[j].id, { historie: 'duw', focus: true });
    },

    herteken: function () {
      var s = app.huidig;
      if (!s) return;
      var actief = document.activeElement;
      var id = actief && actief.id ? actief.id : null;
      var selStart = null, selEind = null;
      try { if (actief && actief.selectionStart != null) { selStart = actief.selectionStart; selEind = actief.selectionEnd; } } catch (e) {}
      var x = root.pageXOffset || 0, y = root.pageYOffset || 0;
      wisFouten();
      voortgang(schermen(), s);
      vulScherm(s);
      if (id) {
        var nieuw = document.getElementById(id);
        if (nieuw && nieuw.focus) {
          try { nieuw.focus({ preventScroll: true }); } catch (e) { nieuw.focus(); }
          try { if (selStart != null && nieuw.setSelectionRange) nieuw.setSelectionRange(selStart, selEind); } catch (e) {}
        }
      }
      root.scrollTo(x, y);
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
    e.preventDefault();
    app.volgende();
  }

  // ---------- voortgang en knoppen ----------
  // De voortgang staat als kruimelpad in de blauwe balk: Start, daarna alle stappen. Afgeronde en al bereikte stappen
  // zijn links, de huidige stap is vet, latere stappen zijn lichter. Onder de balk staat de regel "Stap 2 van 5 | Gegevens".
  function voortgang(lijst, huidig) {
    var c = el('voortgang');
    var info = el('stapinfo');
    if (info) info.innerHTML = '';
    if (!c) return '';
    var vs = lijst.filter(inVoortgang);
    var begin = lijst.length ? lijst[0] : null;
    var thuis = (huidig && begin && huidig !== begin)
      ? '<li class="kruimels__thuis"><a href="#stap=' + esc(begin.id) + '" data-stap="' + esc(begin.id) + '"><span class="kruimels__thuistekst">' + esc(begin.kort || begin.titel || 'Start') + '</span></a></li>'
      : '';
    if (!huidig || !inVoortgang(huidig) || !vs.length) {
      c.innerHTML = thuis ? '<ol class="kruimels__lijst">' + thuis + '</ol>' : '';
      c.hidden = !thuis;
      return '';
    }
    var nu = vs.indexOf(huidig);
    var vIdxAlles = index(lijst, app.state.verst);
    var pos = 'Stap ' + (nu + 1) + ' van ' + vs.length;
    var h = '<ol class="kruimels__lijst voortgang">' + thuis;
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
        h += '<li class="voortgang__stap voortgang__stap--later">' + naam + '</li>';
      }
    });
    c.innerHTML = h + '</ol>';
    c.hidden = false;
    if (info) info.innerHTML = '<p class="stapteller"><span>' + esc(pos) + '</span><span>' + esc(huidig.kort || huidig.titel || huidig.id) + '</span></p>';
    return pos;
  }

  function knoppen(lijst, i, s) {
    var c = el('knoppen');
    if (!c) return;
    var h = '';
    var laatste = i >= lijst.length - 1;
    var geen = typeof s.geenVolgende === 'function' ? s.geenVolgende(app.state) === true : s.geenVolgende === true;
    if (!geen && !laatste) {
      h += '<button type="button" class="knop knop--primair" id="knop-volgende">' + esc(s.volgendeTekst || 'Volgende') + '</button>';
    }
    if (i > 0) h += '<button type="button" class="knop knop--link" id="knop-vorige">Vorige</button>';
    if (s.id === 'start') h += '<p class="knoppenrij__extra"><a href="#stap=onboarding" class="onboarding-link">Onboarding</a></p>';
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
    // Onthoud bij welke regels het veld zelf ook een foutmarkering heeft: alleen die regels verdwijnen vanzelf (werkSamenvattingBij).
    Array.prototype.forEach.call(c.querySelectorAll('a[data-veld]'), function (a) {
      if (veldHeeftFout(a.getAttribute('data-veld'))) a.setAttribute('data-gemarkeerd', '1');
    });
    var sam = el('foutsamenvatting');
    if (sam) { sam.focus(); if (sam.scrollIntoView) { try { sam.scrollIntoView({ block: 'start' }); } catch (e) {} } }
  }

  function veldHeeftFout(id) {
    var veld = document.getElementById(id);
    var doos = veld && veld.closest ? (veld.closest('.veld') || veld.closest('fieldset')) : null;
    return !!(doos && (doos.classList.contains('veld--fout') || doos.querySelector('.veld__fout')));
  }

  // Een regel in de foutsamenvatting verdwijnt zodra de fout bij dat veld is opgelost; de lege samenvatting verdwijnt helemaal.
  function werkSamenvattingBij() {
    var sam = el('foutsamenvatting');
    if (!sam) return;
    Array.prototype.forEach.call(sam.querySelectorAll('a[data-veld][data-gemarkeerd]'), function (a) {
      if (!veldHeeftFout(a.getAttribute('data-veld')) && a.parentNode && a.parentNode.parentNode) a.parentNode.parentNode.removeChild(a.parentNode);
    });
    if (!sam.querySelector('li')) { var c = el('fouten'); if (c) c.innerHTML = ''; }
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
      // De skiplink zet de focus op de titel van het scherm; zonder dit zou de sprong naar #inhoud als een stapwissel gelden.
      if ((a = t.closest('.skiplink'))) {
        e.preventDefault();
        var naar = el('titel') || el('inhoud');
        if (naar) naar.focus();
        return;
      }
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
      if ((a = t.closest('#merk-link'))) {
        e.preventDefault();
        var eerste = schermen()[0];
        if (eerste) toon(eerste.id, { historie: 'duw', focus: true });
        return;
      }
      if ((a = t.closest('#naar-boven'))) {
        e.preventDefault();
        root.scrollTo(0, 0);
        var kop = el('titel');
        if (kop) { try { kop.focus({ preventScroll: true }); } catch (err) { kop.focus(); } }
        return;
      }
    });
    // Een foutmelding die de app zelf bij een veld zette, verdwijnt zodra de gebruiker dat veld aanpast.
    function wisVeldFout(e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var doos = t.closest('[data-app-fout].veld--fout');
      if (!doos) return;
      doos.classList.remove('veld--fout');
      doos.removeAttribute('data-app-fout');
      Array.prototype.forEach.call(doos.querySelectorAll('.veld__fout[data-app-fout]'), function (n) {
        Array.prototype.forEach.call(doos.querySelectorAll('[aria-describedby]'), function (v) {
          var rest = (v.getAttribute('aria-describedby') || '').split(/\s+/).filter(function (x) { return x && x !== n.id; });
          if (rest.length) v.setAttribute('aria-describedby', rest.join(' ')); else v.removeAttribute('aria-describedby');
        });
        n.parentNode.removeChild(n);
      });
      Array.prototype.forEach.call(doos.querySelectorAll('[aria-invalid="true"]'), function (v) { v.removeAttribute('aria-invalid'); });
    }
    document.addEventListener('input', wisVeldFout);
    document.addEventListener('change', wisVeldFout);
    // Na elke wijziging (en nadat het scherm zichzelf heeft bijgewerkt) de samenvatting gelijk trekken met de velden.
    function naWijziging() { setTimeout(werkSamenvattingBij, 0); }
    document.addEventListener('input', naWijziging);
    document.addEventListener('change', naWijziging);
    document.addEventListener('click', naWijziging);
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
