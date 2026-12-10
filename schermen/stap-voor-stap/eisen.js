// De eisen: alles op één pagina, de pagina per eis, en wijzigen met een reden.
(function () {
  'use strict';
  var Kern = window.Kern, S = window.Stap, P = S.paginas, N = S.naslag, esc = S.esc, vind = S.vind;

  // Het hoofdstuk Eisen zoals het in het document staat: zelfde nummers, teksten en bronnen als in Word.
  function eisenDeel(d) { return Kern.maakDocument(d, { delen: ['eisen'] }); }
  function documentEis(d, id) {
    var blok = eisenDeel(d).delen[0].blokken.filter(function (b) { return b.soort === 'eis' && b.eis.id === id; })[0];
    return blok ? blok.eis : null;
  }

  function openWijziging(d, eisId) {
    return d.wijzigingen.filter(function (w) { return w.soort === 'weghalen' && w.eisId === eisId && w.status === 'wacht-op-kantoor'; })[0];
  }
  function label(t) { return '<span class="label">' + esc(t) + '</span>'; }
  function labels(d, e, markering) {
    var l = '';
    if (e.wettelijk) l += label('Wettelijk');
    if (e.regel === 'wijziging' && e.status === 'afgevallen') l += label('Weggehaald');
    if (openWijziging(d, e.id)) l += label('Weghalen wacht op het Kantoor');
    if (markering) l += label(markering);
    return l;
  }
  var leden = function (tekst) { return '<ol>' + tekst.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ol>'; };
  function rij(zoek, id, inhoud) {
    return '<li data-eis="' + esc(id) + '" data-zoek="' + esc(zoek.join(' ').toLowerCase()) + '">' + inhoud + '</li>';
  }
  function onderwerp(naam, rijen) {
    return '<details class="onderwerp" data-hoofdstuk="' + esc(naam) + '" id="o-' + esc(naam.replace(/\W+/g, '-')) + '"><summary>' + esc(naam) + '</summary><ul class="eisen">' + rijen.join('') + '</ul></details>';
  }

  // Alle geldende eisen op één pagina, per onderwerp.
  function overzicht(d) {
    var groepen = [];
    eisenDeel(d).delen[0].blokken.forEach(function (b) {
      if (b.soort === 'kop') { groepen.push({ naam: b.tekst, rijen: [] }); return; }
      if (b.soort !== 'eis') return;
      var x = b.eis, e = vind(d.eisen, x.id);
      groepen[groepen.length - 1].rijen.push(rij([x.nummer, x.titel, x.leden.join(' '), x.reden, x.bron], x.id,
        '<a href="#/eis/' + encodeURIComponent(x.id) + '">' + esc(x.nummer + ' ' + x.titel) + '</a>' + labels(d, e, x.markering) +
        '<details class="tekst"><summary>Tekst en bron<span class="verborgen"> van ' + esc(x.titel) + '</span></summary>' + leden(x.leden) + '<p class="zacht">Bron: ' + esc(x.bron) + '</p></details>'));
    });
    return groepen.map(function (g) { return onderwerp(g.naam, g.rijen); }).join('');
  }
  function nietGeldend(d) {
    var eisen = d.eisen.filter(function (e) { return e.status === 'afgevallen'; }), namen = [];
    eisen.forEach(function (e) { if (namen.indexOf(e.hoofdstuk) < 0) namen.push(e.hoofdstuk); });
    return namen.map(function (h) {
      return onderwerp(h, eisen.filter(function (e) { return e.hoofdstuk === h; }).map(function (e) {
        return rij([e.titel, e.reden, e.bron], e.id, '<a href="#/eis/' + encodeURIComponent(e.id) + '">' + esc(e.titel) + '</a>' + labels(d, e) + '<span class="hint">' + esc(e.reden) + '</span>');
      }));
    }).join('');
  }

  var ZOEK = '<div class="veld"><label for="zoek">Zoek in de eisen</label><input class="invoer" type="search" id="zoek" autocomplete="off"></div>' +
    '<p><button type="button" class="knop knop--klein" id="alles" aria-pressed="false">Alle onderwerpen openklappen</button></p>' +
    '<p class="verborgen" role="status" id="zoekstatus"></p><p id="niets" hidden>Geen eis gevonden. Probeer een ander woord.</p>';
  var zoekterm = '';
  function zoekbaar(f) {
    var veld = f.querySelector('#zoek'), knop = f.querySelector('#alles');
    function filter() {
      var t = veld.value.trim().toLowerCase(), iets = false;
      zoekterm = veld.value;
      f.querySelectorAll('details.onderwerp').forEach(function (det) {
        var raak = false;
        det.querySelectorAll('li[data-zoek]').forEach(function (li) {
          var past = !t || li.dataset.zoek.indexOf(t) >= 0;
          li.hidden = !past;
          raak = raak || past;
        });
        det.hidden = !raak;
        det.open = !!t && raak;
        iets = iets || raak;
      });
      f.querySelector('#niets').hidden = iets;
      f.querySelector('#zoekstatus').textContent = t ? (iets ? 'Lijst bijgewerkt' : 'Geen eis gevonden') : '';
    }
    veld.addEventListener('keydown', function (e) { if (e.key === 'Enter') e.preventDefault(); });
    veld.addEventListener('input', filter);
    knop.addEventListener('click', function () {
      var open = knop.getAttribute('aria-pressed') !== 'true';
      f.querySelectorAll('details.onderwerp').forEach(function (det) { det.open = open; });
      knop.setAttribute('aria-pressed', open ? 'true' : 'false');
      knop.textContent = open ? 'Alle onderwerpen dichtklappen' : 'Alle onderwerpen openklappen';
    });
  }

  var STATUS = { geldt: 'Geldt', 'wacht-op-kantoor': 'Wacht op het Kantoor', goedgekeurd: 'Goedgekeurd', afgewezen: 'Afgewezen', ingetrokken: 'Ingetrokken' };
  S.watWijziging = function (d, w) {
    var e = w.eisId && vind(d.eisen, w.eisId);
    if (w.soort === 'toevoegen') return 'Toegevoegd: ' + w.eis.titel;
    if (w.soort === 'weghalen') return 'Weghalen: ' + (e ? e.titel : w.eisId);
    return 'Ander niveau: ' + w.naar;
  };
  var magIntrekken = function (w) { return w.status === 'geldt' || w.status === 'wacht-op-kantoor'; };
  S.lopend = function (d) { return d.wijzigingen.filter(function (w) { return w.soort !== 'intrekken' && w.status !== 'ingetrokken'; }); };
  function wijzigingenLijst(d) {
    var w = S.lopend(d);
    if (!w.length) return '';
    return '<h2>Uw wijzigingen</h2><dl class="overzicht" id="wijzigingen">' + w.map(function (x) {
      return '<div class="rij"><dt>' + esc(S.watWijziging(d, x)) + '</dt><dd>' + esc(x.reden) + '<br><span class="zacht">Status: ' + esc(STATUS[x.status]) + '</span></dd>' +
        '<dd>' + (!S.vast() && magIntrekken(x) ? '<a href="#/intrekken/' + x.id + '">Trek in<span class="verborgen">: ' + esc(S.watWijziging(d, x)) + '</span></a>' : '') + '</dd></div>';
    }).join('') + '</dl>';
  }

  P.eisen = function () {
    var eerst = S.eerst();
    if (eerst) return eerst;
    var d = S.dossier(), t = Kern.maakDocument(d, { delen: [] }).tellingen;
    return {
      titel: 'Alle eisen voor uw inkoop', stap: 3, terug: 'niveau',
      html: S.telling(t) + S.begrippen(['eisenset', 'open-plek', 'rechtmatig'], 'Wat betekenen deze woorden?') +
        '<p>' + (S.vast() ? '' : '<a class="linkactie" href="#/toevoegen">Voeg een eis toe</a><br>') + '<a class="linkactie" href="#/niet">Bekijk de eisen die niet gelden</a></p>' +
        wijzigingenLijst(d) + '<h2>Per onderwerp</h2>' + ZOEK + overzicht(d) + S.knoppen('Verder naar het Kantoor'),
      na: zoekbaar,
      verder: function () { S.ga('kantoor'); }
    };
  };

  P.niet = function () {
    var eerst = S.eerst();
    if (eerst) return eerst;
    return {
      titel: 'Eisen die niet gelden', stap: 3, terug: 'eisen',
      html: '<p>Deze eisen staan niet in uw sjabloon. Bij elke eis staat waarom.</p>' + ZOEK + nietGeldend(S.dossier()) + S.knoppen('', '<a class="knop" href="#/eisen">Terug naar uw eisen</a>'),
      na: zoekbaar
    };
  };

  P.eis = function (r) {
    var d = S.dossier(), e = d && vind(d.eisen, r.arg);
    if (!e) return { naar: d ? 'eisen' : 'start' };
    var geldt = e.status === 'gekozen', wacht = openWijziging(d, e.id), actie = '';
    var w = e.wijzigingId && vind(d.wijzigingen, e.wijzigingId);
    var x = geldt ? documentEis(d, e.id) : null;
    if (S.vast()) actie = '';
    else if (wacht) actie = '<div class="melding"><p>U vroeg om deze eis weg te halen. Hij blijft staan tot het Kantoor beslist.</p><p><a href="#/intrekken/' + wacht.id + '">Trek dat verzoek in</a></p></div>';
    else if (geldt && e.herkomst === 'toegevoegd') actie = w && magIntrekken(w) ? '<a class="knop" href="#/intrekken/' + w.id + '">Trek de toevoeging in</a>' : '';
    else if (geldt && e.wettelijk) actie = '<div class="melding"><p>Dit is een wettelijke eis. Die kunt u niet weghalen.</p></div>';
    else if (geldt) actie = '<a class="knop" href="#/weghalen/' + encodeURIComponent(e.id) + '">Haal deze eis weg</a>';
    else if (e.regel === 'wijziging' && w && magIntrekken(w)) actie = '<a class="knop" href="#/intrekken/' + w.id + '">Zet deze eis terug</a>';
    var open = e.openVragen.map(function (id) { var v = vind(N.voorwaarden, id); return v ? v.vraag : id; });
    var deel = function (kop, tekst) { return '<div class="rij rij--twee"><dt>' + kop + '</dt><dd>' + esc(tekst) + '</dd></div>'; };
    return {
      titel: e.titel, stap: 3, terug: geldt ? 'eisen' : 'niet',
      html: (x && x.markering ? '<p>' + label(x.markering) + '</p>' : '') + '<dl class="overzicht">' +
        deel(geldt ? 'Waarom hij geldt' : 'Waarom hij niet geldt', e.reden) + deel('Bron', e.bron) + (geldt ? deel('Het Kantoor', e.rechtmatigheid.toelichting) : '') +
        '</dl>' +
        (open.length ? '<div class="melding"><p><strong>Nog niet uitgezocht.</strong> ' + esc(open.join(' ')) + ' Daarom blijft de eis staan.</p></div>' : '') +
        '<details id="eistekst"><summary>Lees de tekst van de eis</summary>' + leden(x ? x.leden : e.tekst) + '</details>' +
        '<div class="knoppenrij">' + actie + '<a class="linkactie" href="#/' + (geldt ? 'eisen' : 'niet') + '">Terug naar alle eisen</a></div>'
    };
  };

  // ================================================================= wijzigen met reden
  var REDENSOORT = function (vraag) {
    return S.groep('redensoort', vraag, '',
      S.keuze('redenSoort', 'tenderspecifiek', 'Alleen bij deze inkoop', false) +
      S.keuze('redenSoort', 'fout-in-systeem', 'Overal: het systeem heeft dit fout', false));
  };
  // Voert de wijziging uit; fouten van de kern komen bij het veld. Geeft bij succes wat er veranderde, in de woorden van de kern.
  function wijzig(wijziging, extraFouten) {
    var fouten = extraFouten || [];
    if (!wijziging.reden) fouten.push({ veld: 'reden', tekst: 'Schrijf op waarom u dit doet' });
    if (fouten.length) { S.toonFouten(fouten); return null; }
    try {
      var voor = S.dossier();
      S.zet(Kern.pasWijzigingToe(voor, Object.assign({ door: S.door() }, wijziging)));
      var v = Kern.verschil(voor, S.dossier());
      return [v.zin].concat(v.poort.erbij.filter(function (x) { return x.code === 'wacht-op-kantoor'; }).map(function (x) { return x.tekst; })).join(' ');
    } catch (e) {
      S.toonFouten([{ veld: e.code === 'reden-verplicht' ? 'reden' : 'scherm', tekst: e.message }]);
      return null;
    }
  }

  P.weghalen = function (r) {
    var d = S.dossier(), e = d && vind(d.eisen, r.arg);
    if (!e || S.vast() || e.status !== 'gekozen' || e.wettelijk || e.herkomst === 'toegevoegd' || openWijziging(d, e.id)) return { naar: d ? 'eisen' : 'start' };
    return {
      titel: 'Waarom haalt u deze eis weg?', stap: 3, terug: 'eis/' + encodeURIComponent(e.id),
      html: '<p>Eis: <strong>' + esc(e.titel) + '</strong></p>' + REDENSOORT('Waar speelt dit?') +
        S.veld('reden', 'Uw reden', '', { regels: 3, hint: 'In gewone woorden. Uw reden komt in het logboek.' }) + S.knoppen('Haal de eis weg', '<a class="linkactie" href="#/eis/' + encodeURIComponent(e.id) + '">Laat de eis staan</a>'),
      verder: function (f) {
        var soort = S.waarde(f, 'redenSoort');
        var zin = wijzig({ soort: 'weghalen', eisId: e.id, redenSoort: soort, reden: S.waarde(f, 'reden') }, soort ? [] : [{ veld: 'redensoort', tekst: 'Kies waar dit speelt' }]);
        if (zin !== null) S.ga('eisen', zin);
      }
    };
  };

  P.toevoegen = function () {
    var eerst = S.eerst();
    if (eerst) return eerst;
    if (S.vast()) return { naar: 'eisen' };
    return {
      titel: 'Een eis toevoegen', stap: 3, terug: 'eisen',
      html: S.veld('eistitel', 'Korte naam van de eis', '') +
        S.veld('eistekstveld', 'Wat moet de leverancier doen?', '', { regels: 4, hint: 'Elke nieuwe regel wordt een apart lid.' }) +
        S.veld('bron', 'Waar komt de eis vandaan? (niet verplicht)', '', { hint: 'Een wet, norm of besluit. Het Kantoor kijkt hiernaar.' }) +
        REDENSOORT('Waar speelt dit?') + S.veld('reden', 'Uw reden', '', { regels: 3, hint: 'Waarom is deze eis nodig?' }) + S.knoppen('Voeg de eis toe'),
      verder: function (f) {
        var titel = S.waarde(f, 'eistitel'), tekst = S.waarde(f, 'eistekstveld').split(/\n+/).map(function (x) { return x.trim(); }).filter(Boolean), soort = S.waarde(f, 'redenSoort'), fouten = [];
        if (!titel) fouten.push({ veld: 'eistitel', tekst: 'Geef de eis een korte naam' });
        if (!tekst.length) fouten.push({ veld: 'eistekstveld', tekst: 'Schrijf op wat de leverancier moet doen' });
        if (!soort) fouten.push({ veld: 'redensoort', tekst: 'Kies waar dit speelt' });
        var zin = wijzig({ soort: 'toevoegen', eis: { titel: titel, tekst: tekst, bron: S.waarde(f, 'bron') }, redenSoort: soort, reden: S.waarde(f, 'reden') }, fouten);
        if (zin !== null) S.ga('eisen', zin);
      }
    };
  };

  P.intrekken = function (r) {
    var d = S.dossier(), w = d && vind(d.wijzigingen, r.arg);
    if (!w || S.vast() || !magIntrekken(w)) return { naar: d ? 'eisen' : 'start' };
    return {
      titel: 'Waarom trekt u dit in?', stap: 3, terug: 'eisen',
      html: '<p>Wijziging: <strong>' + esc(S.watWijziging(d, w)) + '</strong></p>' + S.veld('reden', 'Uw reden', '', { regels: 3, hint: 'Uw reden komt in het logboek.' }) + S.knoppen('Trek de wijziging in'),
      verder: function (f) {
        var zin = wijzig({ soort: 'intrekken', wijzigingId: w.id, reden: S.waarde(f, 'reden') });
        if (zin !== null) S.ga('eisen', 'De wijziging is ingetrokken. ' + zin);
      }
    };
  };
})();
