// Het geraamte: bewaren, routes, tekenen en fouten tonen. De schermen zelf staan in paginas.js.
// Alles over niveau, eisen, wijzigingen, Kantoor en document komt van de kern (globalThis.Kern).
(function () {
  'use strict';
  var Kern = window.Kern;
  var SLEUTEL = 'stap-voor-stap';
  var $ = function (id) { return document.getElementById(id); };

  var S = window.Stap = { paginas: {}, naslag: Kern.naslag() };

  // ---------------------------------------------------------------- tekst
  S.esc = function (s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  };

  // ---------------------------------------------------------------- bewaren
  function leeg() { return { wie: '', antwoorden: { gegevens: {}, scope: {} }, dossier: null, kantoor: null }; }
  var staat = leeg();
  try {
    var oud = JSON.parse(window.localStorage.getItem(SLEUTEL) || 'null');
    if (oud) {
      staat = { laatste: oud.laatste || '', wie: oud.wie || '', antwoorden: oud.antwoorden || leeg().antwoorden, kantoor: oud.kantoor || null,
        dossier: oud.dossier ? Kern.laad(oud.dossier) : null };
    }
  } catch (e) { staat = leeg(); }

  S.staat = function () { return staat; };
  S.bewaar = function () {
    try {
      window.localStorage.setItem(SLEUTEL, JSON.stringify({ laatste: staat.laatste, wie: staat.wie, antwoorden: staat.antwoorden, kantoor: staat.kantoor,
        dossier: staat.dossier ? Kern.bewaar(staat.dossier) : null }));
    } catch (e) { $('opslag').textContent = 'Deze browser bewaart niets. Sluit u de pagina, dan bent u uw antwoorden kwijt.'; }
  };
  S.wis = function () {
    staat = leeg();
    try { window.localStorage.removeItem(SLEUTEL); } catch (e) { /* niets te wissen */ }
  };
  S.door = function () { return { wie: staat.wie, rol: 'ambtenaar', wanneer: new Date().toISOString() }; };

  // De antwoorden: vóór het dossier een concept, daarna wat in het dossier staat.
  S.invoer = function () { return staat.dossier ? staat.dossier.invoer : staat.antwoorden; };
  // Neemt een antwoord over. Gooit de fout van de kern (bijvoorbeeld 'reden-verplicht') door.
  S.antwoord = function (deel, reden) {
    if (staat.dossier) {
      staat.dossier = Kern.wijzigInvoer(staat.dossier, deel, S.door(), reden);
    } else {
      var a = staat.antwoorden;
      Object.keys(deel).forEach(function (k) {
        a[k] = (k === 'gegevens' || k === 'scope') ? Object.assign({}, a[k], deel[k]) : deel[k];
      });
    }
    S.bewaar();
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
    $('kruimels').innerHTML = '<ol>' + STAPPEN.map(function (s, i) {
      var li = i > nu ? '<li class="na' : '<li class="';
      if (i === nu) return '<li><span aria-current="step">' + s.naam + '</span></li>';
      if (i === 0 || staat.dossier) return li + '"><a href="#/' + s.pad + '">' + s.naam + '</a></li>';
      return li + ' later">' + s.naam + '</li>';
    }).join('') + '</ol>';
  }

  var pagina = null, eerste = true;
  function teken() {
    var r = route(), maker = S.paginas[r.naam] || S.paginas.start;
    var p = maker(r);
    if (p.naar) { location.replace('#/' + p.naar); return; }
    pagina = p;
    if (r.naam !== 'start' && r.naam !== 'wissen' && (staat.wie || staat.dossier)) { staat.laatste = location.hash.replace(/^#\/?/, ''); S.bewaar(); }
    $('titel').textContent = p.titel;
    document.title = p.titel + ' – Eisen voor uw inkoop';
    kruimels(p.stap || 0);
    $('boven').innerHTML = (p.terug ? '<a class="terug" href="#/' + p.terug + '">Terug</a>' : '') +
      (p.teller ? '<p class="teller">' + S.esc(p.teller) + '</p>' : '') +
      (melding ? '<div class="melding melding--gelukt" role="status"><p>' + S.esc(melding) + '</p></div>' : '');
    melding = null;
    $('fouten').innerHTML = '';
    $('scherm').innerHTML = p.html;
    if (p.na) p.na($('scherm'));
    window.scrollTo(0, 0);
    if (!eerste) $('titel').focus({ preventScroll: true });
    eerste = false;
    document.body.setAttribute('data-scherm', r.naam + (r.arg ? '/' + r.arg : ''));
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
      fouten.map(function (f) { return '<li><a href="#' + S.esc(f.veld) + '" data-veld="' + S.esc(f.veld) + '">' + S.esc(f.tekst) + '</a></li>'; }).join('') + '</ul></div>';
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
    return '<div class="knoppenrij">' + (primair ? '<button type="submit" class="knop knop--primair">' + S.esc(primair) + '</button>' : '') + (extra || '') + '</div>';
  };
  S.keuze = function (naam, waarde, tekst, gekozen, hint, soort) {
    var id = naam + '-' + waarde;
    return '<label class="keuze" for="' + S.esc(id) + '"><input type="' + (soort || 'radio') + '" name="' + S.esc(naam) + '" id="' + S.esc(id) + '" value="' + S.esc(waarde) + '"' +
      (gekozen ? ' checked' : '') + '><span>' + S.esc(tekst) + (hint ? '<span class="hint">' + S.esc(hint) + '</span>' : '') + '</span></label>';
  };
  S.groep = function (id, legenda, hint, keuzes, verborgen) {
    return '<fieldset class="veld" id="' + id + '"' + (hint ? ' aria-describedby="' + id + '-hint"' : '') + '><legend' + (verborgen ? ' class="verborgen"' : '') + '>' + S.esc(legenda) + '</legend>' +
      (hint ? '<span class="hint" id="' + id + '-hint">' + S.esc(hint) + '</span>' : '') + keuzes + '</fieldset>';
  };
  S.veld = function (id, label, waarde, o) {
    o = o || {};
    var beschrijving = o.hint ? ' aria-describedby="' + id + '-hint"' : '';
    return '<div class="veld"><label for="' + id + '">' + S.esc(label) + '</label>' + (o.hint ? '<span class="hint" id="' + id + '-hint">' + S.esc(o.hint) + '</span>' : '') +
      (o.regels ? '<textarea class="invoer" id="' + id + '" name="' + id + '" rows="' + o.regels + '"' + beschrijving + '>' + S.esc(waarde) + '</textarea>'
        : '<input class="invoer' + (o.kort ? ' invoer--kort' : '') + '" type="text" id="' + id + '" name="' + id + '" value="' + S.esc(waarde) + '"' + (o.cijfers ? ' inputmode="numeric"' : '') + (o.auto ? ' autocomplete="' + o.auto + '"' : '') + beschrijving + '>') +
      '</div>';
  };
  S.waarde = function (form, naam) {
    var el = form.elements[naam];
    return el ? String(el.value || '').trim() : '';
  };

  S.start = function () {
    window.addEventListener('hashchange', teken);
    teken();
  };
})();
