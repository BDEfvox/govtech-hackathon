(function (root) {
  var CS = root.CS = root.CS || {};
  CS.schermen = CS.schermen || [];
  var esc = CS.esc || function (s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  };
  var ui = { org: null, bevestig: '', zoek: '', bericht: '' };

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
    var alle = CS.geheugen && CS.geheugen.tenders ? CS.geheugen.tenders(org) : [];
    if (!alle.length) return '<p>Er zijn nog geen tenders bewaard voor deze organisatie.</p>';
    var l = CS.geheugen.tenders(org, ui.zoek);
    if (!l.length) return '<p>Geen tenders gevonden bij deze zoekterm.</p>';
    var rijen = l.map(function (t) {
      var knoppen;
      if (ui.bevestig === t.id) {
        knoppen = '<span>Weet u het zeker?</span> ' +
          '<button type="button" class="knop knop--secundair knop--klein" data-archief-ja="' + esc(t.id) + '">Ja, verwijder</button> ' +
          '<button type="button" class="knop knop--link knop--klein" data-archief-nee="1">Nee</button>';
      } else {
        knoppen = '<button type="button" class="knop knop--secundair knop--klein" data-archief-open="' + esc(t.id) + '">Open</button> ' +
          '<button type="button" class="knop knop--link knop--klein" data-archief-kopie="' + esc(t.id) + '">Maak kopie</button> ' +
          '<button type="button" class="knop knop--link knop--klein" data-archief-verwijder="' + esc(t.id) + '">Verwijder</button>';
      }
      // data-l: de kolomnaam, die op de telefoon voor de waarde staat (stijl-paneel.css, archief).
      return '<tr data-tender="' + esc(t.id) + '"><th scope="row">' + esc(t.titel) + '</th><td data-l="Datum">' + esc(datumTekst(t.datum)) + '</td><td data-l="Gegevens">' +
        esc(t.aantal) + '</td><td data-l="Niveaus">' + esc((t.niveaus || []).join(', ')) + '</td><td>' + knoppen + '</td></tr>';
    }).join('');
    return '<div class="tabelwrap"><table class="tabel tabel--compact"><thead><tr><th scope="col">Tender</th><th scope="col">Datum</th>' +
      '<th scope="col">Gegevens</th><th scope="col">Niveaus</th><th scope="col">Acties</th></tr></thead><tbody>' + rijen + '</tbody></table></div>';
  }

  function download(naam, tekst) {
    try {
      var blob = new Blob([tekst], { type: 'application/json' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = naam;
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    } catch (e) { /* geen download mogelijk */ }
  }
  function bestandsnaam(s) { return String(s || 'organisatie').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'organisatie'; }

  var archief = {
    id: 'archief', volgorde: 0.5, titel: 'Archief', kort: 'Archief', inVoortgang: false, geenVolgende: true, inhoudBreed: true,
    render: function (state) {
      var org = orgVan(state);
      var opties = namenLijst().map(function (n) { return '<option value="' + esc(n) + '"></option>'; }).join('');
      return '<div class="veld"><label class="veld__label" for="archief-organisatie">Organisatie</label>' +
        '<input class="invoer" type="text" id="archief-organisatie" list="archief-organisaties" autocomplete="off" value="' + esc(org) + '">' +
        '<datalist id="archief-organisaties">' + opties + '</datalist></div>' +
        '<div class="veld"><label class="veld__label" for="archief-zoek">Zoeken in het archief</label>' +
        '<input class="invoer" type="search" id="archief-zoek" autocomplete="off" value="' + esc(ui.zoek) + '"></div>' +
        '<div id="archief-tabel" aria-live="polite">' + tabelHtml(org) + '</div>' +
        '<div class="knoppenrij"><button type="button" class="knop knop--secundair" data-archief-export="1">Exporteer als bestand</button> ' +
        '<label class="knop knop--secundair" for="archief-import">Importeer een bestand</label>' +
        '<input class="verborgen" type="file" id="archief-import" accept=".json,application/json"></div>' +
        '<div id="archief-bericht" role="status" aria-live="polite">' + (ui.bericht ? '<p>' + esc(ui.bericht) + '</p>' : '') + '</div>';
    },
    koppel: function (el, state, app) {
      function ververs() { var t = el.querySelector('#archief-tabel'); if (t) t.innerHTML = tabelHtml(ui.org || ''); }
      function melding(t) { ui.bericht = t; var m = el.querySelector('#archief-bericht'); if (m) m.innerHTML = t ? '<p>' + esc(t) + '</p>' : ''; }
      el.addEventListener('input', function (e) {
        if (!e.target) return;
        if (e.target.id === 'archief-organisatie') { ui.org = e.target.value; ui.bevestig = ''; melding(''); ververs(); }
        else if (e.target.id === 'archief-zoek') { ui.zoek = e.target.value; ui.bevestig = ''; ververs(); }
      });
      el.addEventListener('change', function (e) {
        var t = e.target;
        if (!t || t.id !== 'archief-import') return;
        var f = t.files && t.files[0];
        if (!f) return;
        var lees = f.text ? f.text() : new Promise(function (ok, nee) { var fr = new FileReader(); fr.onload = function () { ok(fr.result); }; fr.onerror = nee; fr.readAsText(f); });
        lees.then(function (tekst) {
          var r = CS.geheugen.importeerTenders(tekst);
          if (!r.ok) { melding('Dit bestand is geen geldig archief.'); return; }
          ui.org = r.organisatie; ui.zoek = ''; ui.bevestig = '';
          var inp = el.querySelector('#archief-organisatie'); if (inp) inp.value = r.organisatie;
          var zk = el.querySelector('#archief-zoek'); if (zk) zk.value = '';
          melding(r.aantal + (r.aantal === 1 ? ' tender' : ' tenders') + ' geïmporteerd.');
          ververs();
        }, function () { melding('Dit bestand is niet te lezen.'); });
        t.value = '';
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
          app.bewaar();
          app.gaNaar('resultaat');
        } else if ((id = b.getAttribute('data-archief-kopie'))) {
          var nieuw = CS.geheugen.kopieerTender(ui.org, id);
          melding(nieuw ? 'Kopie gemaakt.' : 'Kopie maken is niet gelukt.');
          ververs();
          if (nieuw) { var o = el.querySelector('[data-archief-open="' + nieuw + '"]'); if (o) o.focus(); }
        } else if ((id = b.getAttribute('data-archief-verwijder'))) {
          ui.bevestig = id; ververs();
          var ja = el.querySelector('[data-archief-ja]'); if (ja) ja.focus();
        } else if (b.getAttribute('data-archief-nee')) {
          ui.bevestig = ''; ververs();
        } else if ((id = b.getAttribute('data-archief-ja'))) {
          CS.geheugen.verwijderTender(ui.org, id);
          if (state.tenderId === id) state.tenderId = '';
          ui.bevestig = ''; melding('Tender verwijderd.'); ververs();
        } else if (b.getAttribute('data-archief-export')) {
          if (!(ui.org || '').trim()) { melding('Kies eerst een organisatie.'); return; }
          download('archief-' + bestandsnaam(ui.org) + '.json', CS.geheugen.exporteerTenders(ui.org));
        }
      });
    },
    valideer: function () { return []; }
  };
  CS.schermen.push(archief);

  // Het archief hoort niet in de gewone stappenreeks: sla het over bij Volgende en Vorige.
  // Een tender komt in het archief zodra het resultaatscherm is bereikt, en wordt daar bijgewerkt.
  var app = CS.app;
  function bewaarResultaat() {
    if (app && app.state && app.state.stap === 'resultaat' && CS.geheugen && CS.geheugen.bewaarTender) {
      CS.geheugen.bewaarTender(app.state);
      app.bewaar();
    }
  }
  if (app && typeof app.volgende === 'function') {
    var volgende0 = app.volgende, vorige0 = app.vorige, gaNaar0 = app.gaNaar;
    app.volgende = function () {
      if (app.state.stap === 'start') { app.gaNaar('aankoop'); return; }
      volgende0.apply(app, arguments);
      bewaarResultaat();
    };
    app.gaNaar = function () { gaNaar0.apply(app, arguments); bewaarResultaat(); };
    app.vorige = function () {
      if (app.state.stap === 'aankoop') { app.gaNaar('start'); return; }
      vorige0.apply(app, arguments);
    };
  }
  if (typeof document !== 'undefined') {
    ['change', 'click', 'input'].forEach(function (ev) {
      document.addEventListener(ev, function () { setTimeout(bewaarResultaat, 0); }, true);
    });
  }

  // Link "Archief" in de voettekst.
  if (typeof document !== 'undefined') {
    document.addEventListener('click', function (e) {
      var a = e.target && e.target.closest ? e.target.closest('#archief-link') : null;
      if (!a) return;
      e.preventDefault();
      ui.org = null; ui.bevestig = ''; ui.zoek = ''; ui.bericht = '';
      if (CS.app) CS.app.gaNaar('archief');
    });
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
