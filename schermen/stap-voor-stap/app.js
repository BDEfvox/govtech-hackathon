// Het geraamte: opslag, routes, tekenen en fouten tonen. De schermen staan in vragen.js, eisen.js en afronden.js.
// Niveau, eisen, aantallen en redenen komen van de kern; dossier en Kantoor staan alleen in de gedeelde opslag.
(function () {
  'use strict';
  var Kern = window.Kern, Opslag = window.Opslag;
  var SLEUTEL = 'stap-voor-stap-scherm';   // alleen schermtoestand: uw naam en welke vragen u beantwoordde
  var $ = function (id) { return document.getElementById(id); };

  var S = window.Stap = { paginas: {}, naslag: Kern.naslag() };
  var N = S.naslag;

  // ---------------------------------------------------------------- tekst
  S.esc = function (s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  };
  var esc = S.esc;
  S.vind = function (lijst, id) { return lijst.filter(function (x) { return x.id === id; })[0]; };
  S.datum = function (iso) { var d = new Date(iso); return isNaN(d) ? '' : d.toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' }); };

  // ---------------------------------------------------------------- schermtoestand
  var ui = { wie: '', concept: null, beantwoord: {}, laatste: {} };
  try {
    var oud = JSON.parse(window.localStorage.getItem(SLEUTEL) || 'null');
    if (oud) ui = { wie: oud.wie || '', concept: oud.concept || null, beantwoord: oud.beantwoord || {}, laatste: oud.laatste || {} };
  } catch (e) { /* zonder opslag blijft de toestand in dit tabblad */ }
  S.ui = ui;
  S.bewaarUi = function () { try { window.localStorage.setItem(SLEUTEL, JSON.stringify(ui)); } catch (e) { /* idem */ } };

  // ---------------------------------------------------------------- het dossier
  var dossier = null;
  function lees(id) { try { return id ? Opslag.leesDossier(id) : null; } catch (e) { return null; } }
  S.dossier = function () { return dossier; };
  S.vast = function () { return !!dossier && dossier.status === 'definitief'; };
  S.zet = function (nieuw) { dossier = nieuw; Opslag.schrijfDossier(nieuw); };
  S.nu = function () { return new Date().toISOString(); };
  S.wie = function () {
    if (ui.wie) return ui.wie;
    var regel = dossier && dossier.logboek.filter(function (r) { return r.wie === 'ambtenaar' && r.naam; })[0];
    return regel ? regel.naam : '';
  };
  S.door = function () { return { wie: S.wie(), rol: 'ambtenaar', wanneer: S.nu() }; };

  // Haalt besluiten van het Kantoor het dossier in. Schrijft alleen als er echt iets veranderde.
  S.verwerk = function () {
    if (!dossier || dossier.status === 'definitief') return;
    try {
      var na = Kern.verwerkBesluiten(dossier, Opslag.leesKantoor(), S.nu());
      if (na !== dossier) S.zet(na);
    } catch (e) { /* een dossier dat niet bij te werken is, blijft zoals het was */ }
  };

  S.begin = function (invoer) {
    var door = S.door(), d = Kern.beginDossier(invoer, door), n = 2;
    while (lees(d.id)) d = Kern.beginDossier(invoer, door, { id: d.id.replace(/-\d$/, '') + '-' + n++ });
    S.zet(d);
    ui.concept = null;
    ui.beantwoord[d.id] = {};   // een eigen dossier: alleen wat u hier beantwoordt telt als beantwoord
    S.verwerk();
  };
  S.open = function (id) { dossier = lees(id); if (dossier) Opslag.zetHuidig(id); S.verwerk(); };
  S.nieuw = function () { dossier = null; ui.concept = null; Opslag.zetHuidig(null); S.bewaarUi(); };

  // ---------------------------------------------------------------- welke vragen zijn beantwoord
  S.VRAGEN = ['over', 'soort', 'gegevens', 'opdracht', 'toegang'];
  // Heeft dit scherm de vraag zelf gesteld en een antwoord gekregen?
  S.uitdrukkelijk = function (vraag) { return !!(dossier && ui.beantwoord[dossier.id] && ui.beantwoord[dossier.id][vraag]); };
  S.beantwoord = function (vraag) {
    if (!dossier) return false;
    if (ui.beantwoord[dossier.id]) return !!ui.beantwoord[dossier.id][vraag];
    // Een dossier uit een ander scherm: lees aan de invoer af wat al is ingevuld.
    var i = dossier.invoer;
    if (vraag === 'over') return !!(i.organisatie && i.naam && S.wie());
    if (vraag === 'soort') return i.tendersoort !== null;
    if (vraag === 'gegevens') return Object.keys(i.gegevens).length > 0;
    return true;
  };
  S.markeer = function (vragen) {
    var m = ui.beantwoord[dossier.id];
    if (!m) { m = {}; S.VRAGEN.forEach(function (v) { if (S.beantwoord(v)) m[v] = true; }); ui.beantwoord[dossier.id] = m; }
    vragen.forEach(function (v) { m[v] = true; });
    S.bewaarUi();
  };
  S.eersteOpen = function () { return S.VRAGEN.filter(function (v) { return !S.beantwoord(v); })[0]; };
  // Voor schermen na de vragen: eerst de vragen afmaken.
  S.eerst = function () {
    if (!dossier) return { naar: 'vraag/over' };
    var open = S.vast() ? null : S.eersteOpen();
    return open ? { naar: 'vraag/' + open + '?terug=controleer' } : null;
  };

  // ---------------------------------------------------------------- routes
  var melding = null;   // eenmalige bevestiging op het volgende scherm
  S.ga = function (pad, bericht) {
    melding = bericht || null;
    if (location.hash === '#/' + pad) teken(); else location.hash = '#/' + pad;
  };
  function route() {
    var h = location.hash.replace(/^#\/?/, ''), delen = h.split('?'), stukken = delen[0].split('/');
    return { naam: stukken[0] || 'start', arg: stukken[1] ? decodeURIComponent(stukken[1]) : '', terug: (/terug=([a-z]+)/.exec(delen[1] || '') || [])[1] || '' };
  }

  var STAPPEN = [
    { naam: 'Start', pad: 'start' }, { naam: 'Uw inkoop', pad: 'controleer' }, { naam: 'Niveau', pad: 'niveau' },
    { naam: 'Eisen', pad: 'eisen' }, { naam: 'Kantoor', pad: 'kantoor' }, { naam: 'Sjabloon', pad: 'sjabloon' }
  ];
  function kruimels(nu) {
    var klaar = !!dossier && (S.vast() || !S.eersteOpen());
    $('kruimels').innerHTML = '<ol>' + STAPPEN.map(function (s, i) {
      if (i === nu) return '<li><span aria-current="step">' + s.naam + '</span></li>';
      var li = i > nu ? '<li class="na' : '<li class="';
      if (i === 0 || klaar) return li + '"><a href="#/' + s.pad + '">' + s.naam + '</a></li>';
      return li + ' later">' + s.naam + '</li>';
    }).join('') + '</ol>';
  }

  var pagina = null, eerste = true, getekend = '';
  function stand() {
    return JSON.stringify([dossier && Kern.bewaar(dossier), Opslag.leesKantoor(), Opslag.dossiers()]);
  }
  function teken(zelfdePlek) {
    var r = route(), maker = S.paginas[r.naam] || S.paginas.start;
    var p = maker(r);
    if (p.naar) { location.replace('#/' + p.naar); return; }
    pagina = p;
    if (dossier && ['start'].indexOf(r.naam) < 0) { ui.laatste[dossier.id] = location.hash.replace(/^#\/?/, ''); S.bewaarUi(); }
    $('titel').textContent = p.titel;
    document.title = p.titel + ' – Eisen voor uw inkoop';
    kruimels(p.stap || 0);
    $('boven').innerHTML = (p.terug ? '<a class="terug" href="#/' + p.terug + '">Terug</a>' : '') +
      (p.teller ? '<p class="teller">' + esc(p.teller) + '</p>' : '') +
      (melding ? '<div class="melding melding--gelukt" role="status"><p>' + esc(melding) + '</p></div>' : '');
    melding = null;
    $('fouten').innerHTML = '';
    $('scherm').innerHTML = p.html;
    if (p.na) p.na($('scherm'));
    $('opslag').textContent = Opslag.werkt ? 'Uw dossiers blijven in deze browser. Er wordt niets verstuurd.' : 'Deze browser staat geen opslag toe: uw werk blijft alleen in dit tabblad.';
    if (zelfdePlek !== true) {
      window.scrollTo(0, 0);
      if (!eerste) $('titel').focus({ preventScroll: true });
    }
    eerste = false;
    getekend = stand();
    document.body.setAttribute('data-scherm', r.naam + (r.arg ? '/' + r.arg : ''));
  }

  // Een ander tabblad (bijvoorbeeld de werkbank) bewaarde iets: lees opnieuw en teken zonder getypte tekst te verliezen.
  function vanElders() {
    if (dossier) dossier = lees(dossier.id);
    S.verwerk();
    if (stand() === getekend) return;
    var form = $('scherm'), actief = document.activeElement && document.activeElement.id, y = window.scrollY;
    var waarden = Array.prototype.map.call(form.querySelectorAll('input, textarea, select'), function (e) { return { id: e.id, v: e.value, c: e.checked }; });
    var open = Array.prototype.map.call(form.querySelectorAll('details[open][id]'), function (e) { return e.id; });
    teken(true);
    waarden.forEach(function (w) { var e = w.id && $(w.id); if (e) { e.value = w.v; e.checked = w.c; } });
    open.forEach(function (id) { if ($(id)) $(id).open = true; });
    if ($('zoek') && $('zoek').value) $('zoek').dispatchEvent(new Event('input'));
    if (actief && $(actief)) $(actief).focus({ preventScroll: true });
    window.scrollTo(0, y);
  }

  // ---------------------------------------------------------------- fouten
  // fouten: [{veld: id van het invoerveld of van de groep, tekst}]. Wat is ingevuld blijft staan.
  S.toonFouten = function (fouten) {
    document.querySelectorAll('.veld__fout').forEach(function (e) { e.remove(); });
    document.querySelectorAll('.veld--fout').forEach(function (e) { e.classList.remove('veld--fout'); });
    document.querySelectorAll('[aria-invalid]').forEach(function (e) {
      e.removeAttribute('aria-invalid');
      if (e.dataset.beschrijving) e.setAttribute('aria-describedby', e.dataset.beschrijving); else e.removeAttribute('aria-describedby');
    });
    $('fouten').innerHTML = '<div class="foutsamenvatting" tabindex="-1" role="alert"><h2>Er is een probleem</h2><ul>' +
      fouten.map(function (f) { return '<li><a href="#' + esc(f.veld) + '" data-veld="' + esc(f.veld) + '">' + esc(f.tekst) + '</a></li>'; }).join('') + '</ul></div>';
    fouten.forEach(function (f) {
      var el = $(f.veld);
      if (!el || el.id === 'scherm') return;
      var doos = el.closest('.veld') || el.parentNode;
      doos.classList.add('veld--fout');
      var p = document.createElement('span');
      p.className = 'veld__fout';
      p.id = 'fout-' + f.veld;
      p.textContent = f.tekst;
      var doel = el.matches('input, textarea, select') ? el : el.querySelector('input, textarea, select');
      if (doel) {
        var na = doos.querySelector(':scope > legend, :scope > label');
        if (na) na.after(p); else doos.prepend(p);
        if (doel.getAttribute('aria-describedby')) doel.dataset.beschrijving = doel.getAttribute('aria-describedby');
        doel.setAttribute('aria-invalid', 'true');
        doel.setAttribute('aria-describedby', p.id);
      } else doos.prepend(p);
    });
    document.title = 'Fout: ' + pagina.titel + ' – Eisen voor uw inkoop';
    var s = $('fouten').firstChild;
    s.focus();
    s.scrollIntoView();
  };

  // Een link in de foutsamenvatting gaat naar het veld, niet naar een route.
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[data-veld], #skip');
    if (!a) return;
    e.preventDefault();
    var el = a.id === 'skip' ? $('inhoud') : $(a.dataset.veld);
    if (!el) return;
    var doel = el.matches('input, textarea, select, main') ? el : (el.querySelector('input, textarea, select') || el);
    (doel.closest('.veld') || doel).scrollIntoView();
    doel.focus({ preventScroll: true });
  });

  $('scherm').addEventListener('submit', function (e) {
    e.preventDefault();
    if (pagina.verder) pagina.verder(e.target, e.submitter);
  });

  // ---------------------------------------------------------------- bouwstenen
  S.knoppen = function (primair, extra) {
    return '<div class="knoppenrij">' + (primair ? '<button type="submit" class="knop knop--primair">' + esc(primair) + '</button>' : '') + (extra || '') + '</div>';
  };
  S.keuze = function (naam, waarde, tekst, gekozen, hint, soort) {
    var id = naam + '-' + waarde;
    return '<label class="keuze" for="' + esc(id) + '"><input type="' + (soort || 'radio') + '" name="' + esc(naam) + '" id="' + esc(id) + '" value="' + esc(waarde) + '"' +
      (gekozen ? ' checked' : '') + '><span>' + esc(tekst) + (hint ? '<span class="hint">' + esc(hint) + '</span>' : '') + '</span></label>';
  };
  S.groep = function (id, legenda, hint, keuzes, verborgen) {
    return '<fieldset class="veld" id="' + id + '"' + (hint ? ' aria-describedby="' + id + '-hint"' : '') + '><legend' + (verborgen ? ' class="verborgen"' : '') + '>' + esc(legenda) + '</legend>' +
      (hint ? '<span class="hint" id="' + id + '-hint">' + esc(hint) + '</span>' : '') + keuzes + '</fieldset>';
  };
  S.veld = function (id, label, waarde, o) {
    o = o || {};
    var beschrijving = o.hint ? ' aria-describedby="' + id + '-hint"' : '';
    return '<div class="veld"><label for="' + id + '">' + esc(label) + '</label>' + (o.hint ? '<span class="hint" id="' + id + '-hint">' + esc(o.hint) + '</span>' : '') +
      (o.regels ? '<textarea class="invoer" id="' + id + '" name="' + id + '" rows="' + o.regels + '"' + beschrijving + '>' + esc(waarde) + '</textarea>'
        : '<input class="invoer' + (o.kort ? ' invoer--kort' : '') + '" type="text" id="' + id + '" name="' + id + '" value="' + esc(waarde) + '"' + (o.cijfers ? ' inputmode="numeric"' : '') + (o.auto ? ' autocomplete="' + o.auto + '"' : '') + beschrijving + '>') +
      '</div>';
  };
  S.waarde = function (form, naam) {
    var el = form.elements[naam];
    return el ? String(el.value || '').trim() : '';
  };
  // Begrippen van de kern, één klik diep.
  S.begrippen = function (ids, kop) {
    var lijst = ids.map(function (id) { return S.vind(N.begrippen, id); }).filter(Boolean);
    return '<details class="begrip" id="begrip-' + ids.join('-') + '"><summary>' + esc(kop || 'Uitleg: ' + lijst.map(function (b) { return b.naam; }).join(', ')) + '</summary><dl>' +
      lijst.map(function (b) { return '<div data-begrip="' + b.id + '"><dt>' + esc(b.naam) + '</dt><dd>' + esc(b.uitleg) + ' <span class="zacht">Bron: ' + esc(b.bron) + '</span></dd></div>'; }).join('') + '</dl></details>';
  };
  // De telling van de kern: één zin, de rest één klik diep.
  S.telling = function (t) {
    return '<p class="inleiding" id="telling">' + esc(t.zin) + '</p><details class="begrip" id="tellinguitleg"><summary>Meer over deze telling</summary><ul>' +
      t.uitleg.map(function (u) { return '<li>' + esc(u) + '</li>'; }).join('') + '</ul></details>';
  };

  S.start = function () {
    var id = Opslag.huidig();
    dossier = lees(id);
    S.verwerk();
    Opslag.bijWijziging(vanElders);
    window.addEventListener('hashchange', teken);
    teken();
  };
})();
