(function (root) {
  var CS = root.CS = root.CS || {};
  CS.schermen = CS.schermen || [];
  var esc = CS.esc || function (s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  };
  var ui = { org: null, bevestig: '' };

  // tenderId moet een sessie-herstel overleven.
  if (typeof CS.nieuweState === 'function' && !CS.nieuweState().hasOwnProperty('tenderId')) {
    var basisState = CS.nieuweState;
    CS.nieuweState = function () { var s = basisState(); s.tenderId = ''; return s; };
  }

  function orgVan(state) {
    if (ui.org === null) ui.org = ((state.aankoop || {}).organisatie || '').trim();
    return ui.org;
  }
  function namenLijst() {
    var uit = [];
    ((CS.organisaties && CS.organisaties.groepen) || []).forEach(function (g) {
      (g.namen || []).forEach(function (n) { uit.push(n); });
    });
    return uit;
  }
  function datumTekst(d) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d || '');
    return m ? m[3] + '-' + m[2] + '-' + m[1] : (d || '');
  }

  function tabelHtml(org) {
    if (!org.trim()) return '<p>Kies een organisatie om het archief te zien.</p>';
    var l = CS.geheugen && CS.geheugen.tenders ? CS.geheugen.tenders(org) : [];
    if (!l.length) return '<p>Er zijn nog geen tenders bewaard voor deze organisatie.</p>';
    var rijen = l.map(function (t) {
      var knoppen;
      if (ui.bevestig === t.id) {
        knoppen = '<span>Weet u het zeker?</span> ' +
          '<button type="button" class="knop knop--secundair knop--klein" data-archief-ja="' + esc(t.id) + '">Ja, verwijder</button> ' +
          '<button type="button" class="knop knop--link knop--klein" data-archief-nee="1">Nee</button>';
      } else {
        knoppen = '<button type="button" class="knop knop--secundair knop--klein" data-archief-open="' + esc(t.id) + '">Open</button> ' +
          '<button type="button" class="knop knop--link knop--klein" data-archief-verwijder="' + esc(t.id) + '">Verwijder</button>';
      }
      return '<tr data-tender="' + esc(t.id) + '"><th scope="row">' + esc(t.titel) + '</th><td>' + esc(datumTekst(t.datum)) + '</td><td>' +
        esc(t.aantal) + '</td><td>' + esc((t.niveaus || []).join(', ')) + '</td><td>' + knoppen + '</td></tr>';
    }).join('');
    return '<div class="tabelwrap"><table class="tabel tabel--compact"><thead><tr><th scope="col">Tender</th><th scope="col">Datum</th>' +
      '<th scope="col">Gegevens</th><th scope="col">Niveaus</th><th scope="col">Acties</th></tr></thead><tbody>' + rijen + '</tbody></table></div>';
  }

  var archief = {
    id: 'archief', volgorde: 0.5, titel: 'Archief', kort: 'Archief', inVoortgang: false, geenVolgende: true, inhoudBreed: true,
    render: function (state) {
      var org = orgVan(state);
      var opties = namenLijst().map(function (n) { return '<option value="' + esc(n) + '"></option>'; }).join('');
      return '<div class="veld"><label class="veld__label" for="archief-organisatie">Organisatie</label>' +
        '<input class="invoer" type="text" id="archief-organisatie" list="archief-organisaties" autocomplete="off" value="' + esc(org) + '">' +
        '<datalist id="archief-organisaties">' + opties + '</datalist></div>' +
        '<div id="archief-tabel" aria-live="polite">' + tabelHtml(org) + '</div>';
    },
    koppel: function (el, state, app) {
      function ververs() { var t = el.querySelector('#archief-tabel'); if (t) t.innerHTML = tabelHtml(ui.org || ''); }
      el.addEventListener('input', function (e) {
        if (e.target && e.target.id === 'archief-organisatie') { ui.org = e.target.value; ui.bevestig = ''; ververs(); }
      });
      el.addEventListener('click', function (e) {
        var b = e.target && e.target.closest ? e.target.closest('button') : null;
        if (!b) return;
        var id;
        if ((id = b.getAttribute('data-archief-open'))) {
          var s = CS.geheugen.laadTender(ui.org, id);
          if (!s) return;
          s.tenderId = id;
          s.verst = 'resultaat';
          s.stap = 'resultaat';
          app.state = s;
          app.gaNaar('resultaat');
        } else if ((id = b.getAttribute('data-archief-verwijder'))) {
          ui.bevestig = id; ververs();
          var ja = el.querySelector('[data-archief-ja]'); if (ja) ja.focus();
        } else if (b.getAttribute('data-archief-nee')) {
          ui.bevestig = ''; ververs();
        } else if ((id = b.getAttribute('data-archief-ja'))) {
          CS.geheugen.verwijderTender(ui.org, id);
          if (state.tenderId === id) state.tenderId = '';
          ui.bevestig = ''; ververs();
        }
      });
    },
    valideer: function () { return []; }
  };
  CS.schermen.push(archief);

  // Het archief hoort niet in de gewone stappenreeks: sla het over bij Volgende en Vorige.
  // Bewaar de tender bij het verlaten van gegevens en indeling.
  var app = CS.app;
  if (app && typeof app.volgende === 'function') {
    var volgende0 = app.volgende, vorige0 = app.vorige;
    app.volgende = function () {
      var voor = app.state.stap;
      if (voor === 'start') { app.gaNaar('aankoop'); return; }
      volgende0.apply(app, arguments);
      if ((voor === 'gegevens' || voor === 'indeling') && app.state.stap !== voor && CS.geheugen && CS.geheugen.bewaarTender) {
        CS.geheugen.bewaarTender(app.state);
        app.bewaar();
      }
    };
    app.vorige = function () {
      if (app.state.stap === 'aankoop') { app.gaNaar('start'); return; }
      vorige0.apply(app, arguments);
    };
  }

  // Link "Archief" in de voettekst.
  if (typeof document !== 'undefined') {
    document.addEventListener('click', function (e) {
      var a = e.target && e.target.closest ? e.target.closest('#archief-link') : null;
      if (!a) return;
      e.preventDefault();
      ui.org = null; ui.bevestig = '';
      if (CS.app) CS.app.gaNaar('archief');
    });
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
