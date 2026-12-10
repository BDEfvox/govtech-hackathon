// De schermen. Elk scherm is een functie die {titel, html, verder, ...} teruggeeft.
// Eén vraag of besluit per scherm; niveau, eisen, aantallen en redenen komen van de kern.
(function () {
  'use strict';
  var Kern = window.Kern, S = window.Stap, P = S.paginas, N = S.naslag, esc = S.esc;

  function vind(lijst, id) { return lijst.filter(function (x) { return x.id === id; })[0]; }
  function soortNaam(id) { var s = vind(N.tendersoorten, id); return s ? s.naam : 'Weet ik niet'; }
  var ANTWOORD = { ja: 'Ja', nee: 'Nee', 'weet-ik-niet': 'Weet ik niet' };
  function voorstel() { var i = S.invoer(); return Kern.stelVoor([i.naam, i.omschrijving].filter(Boolean).join('. ')); }
  function dossier() { return S.staat().dossier; }

  // ================================================================= de vragen
  // lees(form) geeft {deel} (voor de kern) of {fouten}. tekst(invoer) is null zolang niet beantwoord.
  var VRAGEN = [];

  VRAGEN.push({
    id: 'wie', titel: 'Wie koopt in?', kort: 'Wie',
    html: function (i) {
      return S.veld('wie', 'Uw naam', S.staat().wie, { hint: 'Uw naam staat bij elke reden die u geeft.', auto: 'name' }) +
        S.veld('organisatie', 'Uw organisatie', i.organisatie || '', { hint: 'Bijvoorbeeld: Gemeente Voorbeeld. De naam komt in het contract.', auto: 'organization' });
    },
    lees: function (f) {
      var wie = S.waarde(f, 'wie'), org = S.waarde(f, 'organisatie'), fouten = [];
      if (!wie) fouten.push({ veld: 'wie', tekst: 'Vul uw naam in' });
      if (!org) fouten.push({ veld: 'organisatie', tekst: 'Vul de naam van uw organisatie in' });
      if (fouten.length) return { fouten: fouten };
      S.staat().wie = wie;
      return { deel: { organisatie: org } };
    },
    tekst: function (i) { return S.staat().wie && i.organisatie ? S.staat().wie + ', ' + i.organisatie : null; }
  });

  VRAGEN.push({
    id: 'inkoop', titel: 'Wat koopt u in?', kort: 'Inkoop',
    html: function (i) {
      return S.veld('naam', 'Korte naam', i.naam || '', { hint: 'Bijvoorbeeld: Zaaksysteem.' }) +
        S.veld('omschrijving', 'Omschrijving (niet verplicht)', i.omschrijving || '', { regels: 3, hint: 'In uw eigen woorden. Wij doen hiermee een voorstel; u kiest zelf.' });
    },
    lees: function (f) {
      var naam = S.waarde(f, 'naam');
      if (!naam) return { fouten: [{ veld: 'naam', tekst: 'Vul in wat u inkoopt' }] };
      return { deel: { naam: naam, omschrijving: S.waarde(f, 'omschrijving') } };
    },
    tekst: function (i) { return i.naam ? i.naam : null; }
  });

  VRAGEN.push({
    id: 'soort', titel: 'Welk soort inkoop is het?', kort: 'Soort inkoop',
    html: function (i) {
      var v = voorstel(), nu = i.tendersoort, voorgesteld = v.tendersoorten.map(function (t) { return t.id; });
      var inLijst = !!(nu && nu !== 'weet-ik-niet' && voorgesteld.indexOf(nu) < 0);
      var groepen = [];
      N.tendersoorten.forEach(function (t) { if (groepen.indexOf(t.groep) < 0) groepen.push(t.groep); });
      var lijst = '<div class="vervolg"><div class="veld" id="lijstveld"><label for="soortlijst">Soort uit de lijst</label><select class="invoer" id="soortlijst" name="soortlijst"><option value="">Kies een soort</option>' +
        groepen.map(function (g) {
          return '<optgroup label="' + esc(g) + '">' + N.tendersoorten.filter(function (t) { return t.groep === g; }).map(function (t) {
            return '<option value="' + esc(t.id) + '"' + (inLijst && t.id === nu ? ' selected' : '') + '>' + esc(t.naam) + '</option>';
          }).join('') + '</optgroup>';
        }).join('') + '</select></div></div>';
      var keuzes = v.tendersoorten.map(function (t) { return S.keuze('soort', t.id, t.naam, nu === t.id, 'Voorstel uit uw omschrijving'); }).join('') +
        S.keuze('soort', 'lijst', v.tendersoorten.length ? 'Iets anders' : 'Ik kies uit de lijst', inLijst) + lijst +
        S.keuze('soort', 'weet-ik-niet', 'Weet ik niet', nu === 'weet-ik-niet', 'Wij rekenen dan voorlopig met het strengste.');
      return v.meldingen.map(function (m) { return '<div class="melding melding--let-op"><p>' + esc(m.tekst) + '</p></div>'; }).join('') +
        S.groep('soortkeuze', 'Soort inkoop', 'Dit bepaalt hoe lang uw organisatie zonder kan.', keuzes, true);
    },
    lees: function (f) {
      var k = S.waarde(f, 'soort');
      if (!k) return { fouten: [{ veld: 'soortkeuze', tekst: 'Kies een soort inkoop of ‘Weet ik niet’' }] };
      if (k === 'lijst') {
        k = S.waarde(f, 'soortlijst');
        if (!k) return { fouten: [{ veld: 'soortlijst', tekst: 'Kies een soort uit de lijst' }] };
      }
      return { deel: { tendersoort: k } };
    },
    tekst: function (i) { return i.tendersoort ? soortNaam(i.tendersoort) : null; }
  });

  N.gegevenssoorten.forEach(function (g) {
    VRAGEN.push({
      id: 'gegevens-' + g.id, titel: g.naam, kort: g.naam,
      html: function (i) {
        var nu = (i.gegevens || {})[g.id], gevonden = voorstel().gegevens[g.id];
        return '<p>Bijvoorbeeld: ' + esc(g.voorbeeld) + '.</p>' +
          (gevonden ? '<p class="zacht">In uw omschrijving staat: ' + esc(gevonden.join(', ')) + '.</p>' : '') +
          S.groep('antwoord', 'Speelt dit een rol bij uw inkoop?', 'Dit bepaalt hoe zwaar de gegevens wegen.',
            S.keuze('antwoord', 'ja', 'Ja', nu === 'ja') + S.keuze('antwoord', 'nee', 'Nee', nu === 'nee') +
            S.keuze('antwoord', 'weet-ik-niet', 'Weet ik niet', nu === 'weet-ik-niet', 'Wij rekenen dan voorlopig alsof het zo is.'));
      },
      lees: function (f) {
        var a = S.waarde(f, 'antwoord');
        if (!a) return { fouten: [{ veld: 'antwoord', tekst: 'Kies Ja, Nee of Weet ik niet' }] };
        var deel = { gegevens: {} };
        deel.gegevens[g.id] = a;
        return { deel: deel };
      },
      tekst: function (i) { return ANTWOORD[(i.gegevens || {})[g.id]] || null; }
    });
  });

  VRAGEN.push({
    id: 'levering', titel: 'Wat doet de leverancier?', kort: 'Leverancier doet',
    html: function (i) {
      var nu = (i.scope || {}).leveringsmodel;
      return S.groep('model', 'Meer antwoorden mogen', 'Dit bepaalt welke eisen afvallen.',
        N.scopes.map(function (s) { return S.keuze('model', s.id, s.naam, !!nu && nu.indexOf(s.id) >= 0, '', 'checkbox'); }).join('') +
        S.keuze('model', 'onbekend', 'Weet ik niet', !!nu && !nu.length, 'Er vallen dan geen eisen af.', 'checkbox'));
    },
    lees: function (f) {
      var aan = Array.prototype.slice.call(f.querySelectorAll('[name="model"]:checked')).map(function (e) { return e.value; });
      if (!aan.length) return { fouten: [{ veld: 'model', tekst: 'Kies wat de leverancier doet of ‘Weet ik niet’' }] };
      if (aan.indexOf('onbekend') >= 0 && aan.length > 1) return { fouten: [{ veld: 'model', tekst: 'Kies óf wat de leverancier doet, óf alleen ‘Weet ik niet’' }] };
      return { deel: { scope: { leveringsmodel: aan.filter(function (x) { return x !== 'onbekend'; }) } } };
    },
    tekst: function (i) {
      var nu = (i.scope || {}).leveringsmodel;
      if (!nu) return null;
      return nu.length ? nu.map(function (id) { var s = vind(N.scopes, id); return s ? s.naam : id; }).join('; ') : 'Weet ik niet';
    }
  });

  VRAGEN.push({
    id: 'aantal', titel: 'Hoeveel applicaties koopt u in?', kort: 'Aantal applicaties',
    html: function (i) {
      var s = i.scope || {};
      return S.veld('applicaties', 'Aantal applicaties', s.applicaties || '', { kort: true, cijfers: true, hint: 'Een geheel getal, bijvoorbeeld 1.' }) +
        S.groep('onbekend-groep', 'Of', '', S.keuze('onbekend', 'ja', 'Weet ik niet', 'applicaties' in s && s.applicaties === null, 'Er vallen dan geen eisen af op omvang.', 'checkbox'), true);
    },
    lees: function (f) {
      var t = S.waarde(f, 'applicaties'), weet = f.querySelector('[name="onbekend"]').checked;
      if (weet) return { deel: { scope: { applicaties: null } } };
      if (!/^[1-9]\d{0,4}$/.test(t)) return { fouten: [{ veld: 'applicaties', tekst: t ? 'Vul een geheel getal van 1 of hoger in' : 'Vul het aantal applicaties in of kies ‘Weet ik niet’' }] };
      return { deel: { scope: { applicaties: Number(t) } } };
    },
    tekst: function (i) {
      var s = i.scope || {};
      return 'applicaties' in s ? (s.applicaties === null ? 'Weet ik niet' : String(s.applicaties)) : null;
    }
  });

  VRAGEN.push({
    id: 'toegang', titel: 'Kan de leverancier bij uw gegevens?', kort: 'Toegang leverancier',
    html: function (i) {
      var s = i.scope || {}, nu = s.toegangLeverancier;
      return S.groep('toegangkeuze', 'Toegang van de leverancier', 'Ook meekijken bij beheer of hulp telt.',
        S.keuze('toegang', 'ja', 'Ja', nu === 'ja') + S.keuze('toegang', 'nee', 'Nee', nu === 'nee') +
        '<div class="vervolg">' + S.veld('onderbouwing', 'Waaruit blijkt dat? (niet verplicht)', s.toegangOnderbouwing || '', { regels: 2, hint: 'Zonder onderbouwing vallen er geen eisen af.' }) + '</div>' +
        S.keuze('toegang', 'weet-ik-niet', 'Weet ik niet', nu === 'weet-ik-niet'), true);
    },
    lees: function (f) {
      var a = S.waarde(f, 'toegang');
      if (!a) return { fouten: [{ veld: 'toegangkeuze', tekst: 'Kies Ja, Nee of Weet ik niet' }] };
      return { deel: { scope: { toegangLeverancier: a, toegangOnderbouwing: a === 'nee' ? S.waarde(f, 'onderbouwing') : '' } } };
    },
    tekst: function (i) { return ANTWOORD[(i.scope || {}).toegangLeverancier] || null; }
  });

  function eersteOpen() { var i = S.invoer(); return VRAGEN.filter(function (v) { return v.tekst(i) === null; })[0]; }

  P.vraag = function (r) {
    var nr = VRAGEN.map(function (v) { return v.id; }).indexOf(r.arg);
    if (nr < 0) return { naar: 'start' };
    var v = VRAGEN[nr];
    return {
      titel: v.titel, stap: 1,
      terug: r.terug || (nr ? 'vraag/' + VRAGEN[nr - 1].id : 'start'),
      teller: 'Vraag ' + (nr + 1) + ' van ' + VRAGEN.length,
      html: v.html(S.invoer()) + '<div id="waarom"></div>' + S.knoppen('Verder'),
      verder: function (f) {
        var uit = v.lees(f);
        if (uit.fouten) { S.toonFouten(uit.fouten); return; }
        var reden = f.elements.reden ? S.waarde(f, 'reden') : undefined;
        try {
          S.antwoord(uit.deel, reden);
        } catch (e) {
          if (e.code !== 'reden-verplicht') { S.toonFouten([{ veld: 'waarom', tekst: e.message }]); return; }
          // De kern vraagt een reden als het niveau door dit antwoord omlaag gaat.
          if (!f.elements.reden) {
            document.getElementById('waarom').innerHTML = S.veld('reden', 'Waarom verandert dit antwoord?', '', { regels: 3, hint: 'Door dit antwoord gaat het niveau omlaag. Uw reden komt in het logboek.' });
          }
          S.toonFouten([{ veld: 'reden', tekst: e.message }]);
          return;
        }
        var volgende = VRAGEN[nr + 1];
        S.ga(r.terug || (volgende ? 'vraag/' + volgende.id : 'controleer'));
      }
    };
  };

  // ================================================================= start, controleren, wissen
  P.start = function () {
    var staat = S.staat(), bezig = !!(staat.dossier || staat.wie);
    var vervolg = staat.laatste || (staat.dossier ? 'niveau' : 'controleer');
    return {
      titel: 'Eisen voor uw inkoop', stap: 0,
      html: '<div class="compact"><p class="inleiding">U beantwoordt ' + VRAGEN.length + ' korte vragen. U krijgt een SEAL-niveau (hoeveel Europese zeggenschap u eist), de eisen die erbij horen en een contractsjabloon.</p>' +
        '<h2>Dit heeft u nodig</h2><ul><li>wat u koopt</li><li>welke gegevens erin komen</li><li>wat de leverancier gaat doen</li></ul>' +
        '<p>Weet u iets niet? Dan mag u dat antwoorden.</p>' +
        '<div class="melding melding--let-op"><h2>Lees dit voordat u begint</h2><p>U krijgt een <strong>concept</strong>. Definitief kan pas als het Kantoor (centrale juristen) elke eis rechtmatig vindt. In deze proefversie kan het Kantoor nog niet antwoorden.</p></div>' +
        (bezig
          ? '<div class="knoppenrij"><a class="knop knop--primair" href="#/' + vervolg + '">Ga verder waar u was</a><a class="linkactie" href="#/wissen">Opnieuw beginnen</a></div>'
          : S.knoppen('Beginnen', '<button type="button" class="knop" id="voorbeeld">Vul het voorbeeld in: zaaksysteem</button>')) + '</div>',
      na: function (f) {
        var knop = f.querySelector('#voorbeeld');
        if (knop) knop.addEventListener('click', function () {
          var v = vind(N.voorbeelden, 'zaaksysteem') || N.voorbeelden[0];
          staat.antwoorden = JSON.parse(JSON.stringify(v.invoer));
          S.bewaar();
          S.ga('vraag/wie?terug=controleer');
        });
      },
      verder: function () { S.ga('vraag/' + VRAGEN[0].id); }
    };
  };

  P.wissen = function () {
    return {
      titel: 'Alles wissen?', terug: 'start',
      html: '<p>Uw antwoorden, wijzigingen en zaken bij het Kantoor verdwijnen uit deze browser. Dit kunt u niet terugdraaien.</p>' + S.knoppen('Ja, wis alles', '<a class="linkactie" href="#/start">Nee, ga terug</a>'),
      verder: function () { S.wis(); S.ga('start', 'Alles is gewist.'); }
    };
  };

  P.controleer = function () {
    var open = eersteOpen();
    if (open) return { naar: 'vraag/' + open.id + '?terug=controleer' };
    var i = S.invoer();
    return {
      titel: 'Controleer uw antwoorden', stap: 1, terug: 'vraag/' + VRAGEN[VRAGEN.length - 1].id,
      html: '<dl class="overzicht">' + VRAGEN.map(function (v) {
        return '<div class="rij"><dt>' + esc(v.kort) + '</dt><dd>' + esc(v.tekst(i)) + '</dd><dd><a href="#/vraag/' + v.id + '?terug=controleer">Wijzig<span class="verborgen">: ' + esc(v.kort) + '</span></a></dd></div>';
      }).join('') + '</dl>' + S.knoppen(dossier() ? 'Bekijk het niveau' : 'Bepaal het niveau'),
      verder: function () {
        var staat = S.staat();
        if (!staat.dossier) {
          try { staat.dossier = Kern.beginDossier(staat.antwoorden, S.door()); } catch (e) { S.toonFouten([{ veld: 'scherm', tekst: e.message }]); return; }
          S.bewaar();
        }
        S.ga('niveau');
      }
    };
  };

  // ================================================================= het niveau
  function vraagVan(veld) {
    if (!veld) return null;
    var vast = { tendersoort: 'soort', omschrijving: 'inkoop', 'scope.applicaties': 'aantal', 'scope.leveringsmodel': 'levering' };
    return vast[veld] || (/^gegevens\./.test(veld) ? 'gegevens-' + veld.slice(9) : null);
  }

  // Wat de uitkomst draagt, zoals de kern het zegt. K komt uit de soort inkoop; bij D tonen we de laatste regel van de kern.
  function bepalend(d) {
    var n = d.niveau;
    var zin = {
      D: 'De gegevens bepalen dit niveau.', K: 'Hoe lang u zonder kunt, bepaalt dit niveau.', beide: 'De gegevens en hoe lang u zonder kunt, bepalen dit niveau samen.',
      vloer: 'Dit is de ondergrens: lager dan 2 kan niet.', verzwaring: 'Een verzwarende regel bepaalt dit niveau.',
      'wettelijk-minimum': 'Een wettelijk minimum bepaalt dit niveau.', onbekend: 'Een antwoord dat u nog niet weet, bepaalt dit niveau.'
    }[n.bepalend];
    var regels = [];
    if (n.bepalend === 'D' || n.bepalend === 'beide') {
      var stap = n.stappen.filter(function (s) { return s.stap === 'D'; }).pop();
      if (stap) regels.push('<div class="rij rij--twee"><dt>Gegevens</dt><dd>' + esc(stap.reden) + '</dd></div>');
    }
    if (n.bepalend === 'K' || n.bepalend === 'beide') {
      regels.push('<div class="rij rij--twee"><dt>Soort inkoop</dt><dd>' + esc(soortNaam(d.invoer.tendersoort)) + ': ' + esc(N.namen.k[n.K].toLowerCase()) + '</dd></div>');
    }
    return '<h2>Wat dit bepaalt</h2><p>' + esc(zin) + '</p>' + (regels.length ? '<dl class="overzicht">' + regels.join('') + '</dl>' : '') +
      '<p><a class="linkactie" href="#/controleer">Wijzig uw antwoorden</a></p>';
  }

  function berekening(n) {
    var matrix = '<div class="tabelwrap"><table><caption class="verborgen">Niveau per combinatie van K en D</caption><thead><tr><th scope="col">K / D</th>' +
      [1, 2, 3, 4].map(function (d) { return '<th scope="col">D' + d + '</th>'; }).join('') + '</tr></thead><tbody>' +
      N.matrix.map(function (rij) {
        return '<tr><th scope="row">K' + rij.k + '</th>' + rij.cellen.map(function (c) {
          var uit = rij.k === n.K && c.d === n.D;
          return '<td' + (uit ? ' class="cel--uit"' : '') + '>' + c.eis + (uit ? ' (u)' : '') + '</td>';
        }).join('') + '</tr>';
      }).join('') + '</tbody></table></div>';
    return '<details><summary>Hoe is dit berekend?</summary>' +
      '<p><strong>K' + n.K + '</strong> is hoe lang u zonder kunt: ' + esc(N.namen.k[n.K].toLowerCase()) + '.<br><strong>D' + n.D + '</strong> is hoe zwaar de gegevens wegen: ' + esc(N.namen.d[n.D]) + '.</p>' +
      matrix + '<h3>Toegepaste regels</h3><ol>' + n.stappen.map(function (s) {
        return '<li>' + esc(s.reden) + ' <span class="zacht">(' + esc(s.bron) + ')</span></li>';
      }).join('') + '</ol></details>';
  }

  P.niveau = function () {
    var d = dossier();
    if (!d) return { naar: 'controleer' };
    var n = d.niveau;
    var meldingen = n.meldingen.filter(function (m) { return m.ernst !== 'info'; }).map(function (m) {
      var v = vraagVan(m.veld);
      return '<div class="melding melding--let-op"><p><strong>Let op.</strong> ' + esc(m.tekst) + '</p>' + (v ? '<p><a href="#/vraag/' + v + '?terug=niveau">Pas uw antwoord aan</a></p>' : '') + '</div>';
    }).join('');
    return {
      titel: 'Uw niveau is SEAL-' + n.geldend, stap: 2, terug: 'controleer',
      html: '<div class="niveaukaart" data-niveau="' + n.geldend + '"><span class="niveaukaart__getal">SEAL-' + n.geldend + '</span><p>' + esc(N.namen.niveau[n.geldend]) + '</p></div>' +
        '<p class="zacht">SEAL is de maat voor soevereiniteit: hoeveel Europese zeggenschap u eist. In de regels staat <strong>K</strong> voor hoe lang u zonder kunt en <strong>D</strong> voor hoe zwaar de gegevens wegen.</p>' + bepalend(d) + meldingen +
        '<h2>Waarom</h2><ul>' + n.uitleg.map(function (u) { return '<li>' + esc(u) + '</li>'; }).join('') + '</ul>' +
        berekening(n) + S.knoppen('Bekijk de eisen'),
      verder: function () { S.ga('eisen'); }
    };
  };

  // ================================================================= de eisen
  function openWijziging(d, eisId) {
    return d.wijzigingen.filter(function (w) { return w.soort === 'weghalen' && w.eisId === eisId && w.status === 'wacht-op-kantoor'; })[0];
  }
  function labels(d, e) {
    var l = [];
    if (e.wettelijk) l.push('Wettelijk');
    if (e.herkomst === 'toegevoegd') l.push('Toegevoegd');
    if (e.regel === 'wijziging' && e.status === 'afgevallen') l.push('Door u weggehaald');
    if (openWijziging(d, e.id)) l.push('Weghalen wacht op Kantoor');
    return l.map(function (t) { return '<span class="label">' + t + '</span>'; }).join('');
  }
  function hoofdstukken(d, status) {
    var eisen = d.eisen.filter(function (e) { return e.status === status; }), namen = [];
    eisen.forEach(function (e) { if (namen.indexOf(e.hoofdstuk) < 0) namen.push(e.hoofdstuk); });
    return namen.map(function (h) {
      return '<details data-hoofdstuk="' + esc(h) + '"><summary>' + esc(h) + '</summary><ul class="eisen">' + eisen.filter(function (e) { return e.hoofdstuk === h; }).map(function (e) {
        return '<li data-zoek="' + esc((e.titel + ' ' + e.reden + ' ' + e.bron).toLowerCase()) + '"><a href="#/eis/' + encodeURIComponent(e.id) + '">' + esc(e.titel) + '</a>' + labels(d, e) +
          (status === 'afgevallen' ? '<br><span class="zacht">' + esc(e.reden) + '</span>' : '') + '</li>';
      }).join('') + '</ul></details>';
    }).join('');
  }
  var ZOEK = '<div class="veld"><label for="zoek">Zoek een eis</label><input class="invoer" type="search" id="zoek" autocomplete="off"></div><p class="verborgen" role="status" id="zoekstatus"></p><p id="niets" hidden>Geen eis gevonden. Probeer een ander woord.</p>';
  function zoekbaar(f) {
    var veld = f.querySelector('#zoek');
    veld.addEventListener('keydown', function (e) { if (e.key === 'Enter') e.preventDefault(); });
    veld.addEventListener('input', function () {
      var t = veld.value.trim().toLowerCase(), iets = false;
      f.querySelectorAll('details[data-hoofdstuk]').forEach(function (det) {
        var raak = false;
        det.querySelectorAll('li').forEach(function (li) {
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
    });
  }

  var STATUS = { geldt: 'Geldt', 'wacht-op-kantoor': 'Wacht op het Kantoor', goedgekeurd: 'Goedgekeurd', afgewezen: 'Afgewezen', ingetrokken: 'Ingetrokken' };
  function watWijziging(d, w) {
    var e = w.eisId && vind(d.eisen, w.eisId);
    if (w.soort === 'toevoegen') return 'Toegevoegd: ' + w.eis.titel;
    if (w.soort === 'weghalen') return 'Weghalen: ' + (e ? e.titel : w.eisId);
    return 'Niveau ' + w.naar;
  }
  function lopend(d) { return d.wijzigingen.filter(function (w) { return w.soort !== 'intrekken' && w.status !== 'ingetrokken'; }); }
  function wijzigingenLijst(d, metIntrekken) {
    var w = lopend(d);
    if (!w.length) return '';
    return '<h2>Uw wijzigingen</h2><dl class="overzicht">' + w.map(function (x) {
      var kan = metIntrekken && (x.status === 'geldt' || x.status === 'wacht-op-kantoor');
      return '<div class="rij"><dt>' + esc(watWijziging(d, x)) + '</dt><dd>' + esc(x.reden) + '<br><span class="zacht">Status: ' + esc(STATUS[x.status]) + '</span></dd>' +
        '<dd>' + (kan ? '<a href="#/intrekken/' + x.id + '">Trek in<span class="verborgen">: ' + esc(watWijziging(d, x)) + '</span></a>' : '') + '</dd></div>';
    }).join('') + '</dl>';
  }

  P.eisen = function () {
    var d = dossier();
    if (!d) return { naar: 'controleer' };
    var t = Kern.maakDocument(d, { delen: [] }).tellingen;
    return {
      titel: 'De eisen voor uw inkoop', stap: 3, terug: 'niveau',
      html: '<p class="inleiding" id="telling"><strong>' + t.gekozen + '</strong> eisen gelden. <strong>' + t.afgevallen + '</strong> gelden niet.</p>' +
        '<p>U hoeft niet alles te lezen. Open een eis om te zien waarom hij geldt en waar hij vandaan komt.</p>' +
        '<p><a class="linkactie" href="#/toevoegen">Voeg een eis toe</a><br><a class="linkactie" href="#/niet">Bekijk de eisen die niet gelden</a></p>' +
        wijzigingenLijst(d, true) + '<h2>Per onderwerp</h2>' + ZOEK + hoofdstukken(d, 'gekozen') + S.knoppen('Verder naar het Kantoor'),
      na: zoekbaar,
      verder: function () { S.ga('kantoor'); }
    };
  };

  P.niet = function () {
    var d = dossier();
    if (!d) return { naar: 'controleer' };
    return {
      titel: 'Eisen die niet gelden', stap: 3, terug: 'eisen',
      html: '<p>Deze eisen staan niet in uw sjabloon. Bij elke eis staat waarom.</p>' + ZOEK + hoofdstukken(d, 'afgevallen') + S.knoppen('', '<a class="knop" href="#/eisen">Terug naar uw eisen</a>'),
      na: zoekbaar
    };
  };

  P.eis = function (r) {
    var d = dossier(), e = d && vind(d.eisen, r.arg);
    if (!e) return { naar: d ? 'eisen' : 'controleer' };
    var geldt = e.status === 'gekozen', wacht = openWijziging(d, e.id), actie = '';
    var w = e.wijzigingId && vind(d.wijzigingen, e.wijzigingId);
    if (wacht) actie = '<div class="melding melding--let-op"><p>U vroeg om deze eis weg te halen. Hij blijft staan tot het Kantoor beslist.</p><p><a href="#/intrekken/' + wacht.id + '">Trek dat verzoek in</a></p></div>';
    else if (geldt && e.herkomst === 'toegevoegd') actie = w ? '<a class="knop" href="#/intrekken/' + w.id + '">Trek de toevoeging in</a>' : '';
    else if (geldt && e.wettelijk) actie = '<div class="melding"><p>Dit is een wettelijke eis. Die kunt u niet weghalen.</p></div>';
    else if (geldt) actie = '<a class="knop" href="#/weghalen/' + encodeURIComponent(e.id) + '">Haal deze eis weg</a>';
    else if (e.regel === 'wijziging' && w) actie = '<a class="knop" href="#/intrekken/' + w.id + '">Zet deze eis terug</a>';
    var open = e.openVragen.map(function (id) { var v = vind(N.voorwaarden, id); return v ? v.vraag : id; });
    return {
      titel: e.titel, stap: 3, terug: geldt ? 'eisen' : 'niet',
      html: '<dl class="overzicht">' +
        '<div class="rij rij--twee"><dt>' + (geldt ? 'Waarom hij geldt' : 'Waarom hij niet geldt') + '</dt><dd>' + esc(e.reden) + '</dd></div>' +
        '<div class="rij rij--twee"><dt>Bron</dt><dd>' + esc(e.bron || 'Geen bron opgegeven') + '</dd></div>' +
        (geldt ? '<div class="rij rij--twee"><dt>Het Kantoor</dt><dd>' + esc(e.rechtmatigheid.toelichting) + '</dd></div>' : '') +
        '</dl>' +
        (open.length ? '<div class="melding melding--let-op"><p><strong>Nog niet uitgezocht.</strong> ' + esc(open.join(' ')) + ' Daarom blijft de eis staan.</p></div>' : '') +
        '<details><summary>Lees de tekst van de eis</summary><ol>' + e.tekst.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ol></details>' +
        '<div class="knoppenrij">' + actie + '</div>'
    };
  };

  // ================================================================= wijzigen met reden
  var REDENSOORT = function (vraag) {
    return S.groep('redensoort', vraag, '',
      S.keuze('redenSoort', 'tenderspecifiek', 'Alleen bij deze inkoop', false) +
      S.keuze('redenSoort', 'fout-in-systeem', 'Overal: het systeem heeft dit fout', false));
  };
  // Voert de wijziging uit; fouten van de kern komen bij het veld te staan. Geeft waar bij succes.
  function wijzig(wijziging, extraFouten) {
    var fouten = extraFouten || [];
    if (!wijziging.reden) fouten.push({ veld: 'reden', tekst: 'Schrijf op waarom u dit doet' });
    if (fouten.length) { S.toonFouten(fouten); return false; }
    try {
      var staat = S.staat();
      staat.dossier = Kern.pasWijzigingToe(staat.dossier, Object.assign({ door: S.door() }, wijziging));
      S.bewaar();
      return true;
    } catch (e) {
      S.toonFouten([{ veld: e.code === 'reden-verplicht' ? 'reden' : 'scherm', tekst: e.message }]);
      return false;
    }
  }
  function laatsteRegel() {
    var l = dossier().logboek.filter(function (x) { return x.actie === 'wijziging'; });
    return l.length ? l[l.length - 1].tekst : '';
  }

  P.weghalen = function (r) {
    var d = dossier(), e = d && vind(d.eisen, r.arg);
    if (!e || e.status !== 'gekozen' || e.wettelijk || e.herkomst === 'toegevoegd' || openWijziging(d, e.id)) return { naar: d ? 'eisen' : 'controleer' };
    return {
      titel: 'Waarom haalt u deze eis weg?', stap: 3, terug: 'eis/' + encodeURIComponent(e.id),
      html: '<p>Eis: <strong>' + esc(e.titel) + '</strong></p>' + REDENSOORT('Waar speelt dit?') +
        S.veld('reden', 'Uw reden', '', { regels: 3, hint: 'In gewone woorden. Uw reden komt in het logboek.' }) + S.knoppen('Haal de eis weg', '<a class="linkactie" href="#/eis/' + encodeURIComponent(e.id) + '">Laat de eis staan</a>'),
      verder: function (f) {
        var soort = S.waarde(f, 'redenSoort');
        if (wijzig({ soort: 'weghalen', eisId: e.id, redenSoort: soort, reden: S.waarde(f, 'reden') }, soort ? [] : [{ veld: 'redensoort', tekst: 'Kies waar dit speelt' }])) S.ga('eisen', laatsteRegel());
      }
    };
  };

  P.toevoegen = function () {
    if (!dossier()) return { naar: 'controleer' };
    return {
      titel: 'Een eis toevoegen', stap: 3, terug: 'eisen',
      html: S.veld('eistitel', 'Korte naam van de eis', '') +
        S.veld('eistekst', 'Wat moet de leverancier doen?', '', { regels: 4, hint: 'Elke nieuwe regel wordt een apart lid.' }) +
        S.veld('bron', 'Waar komt de eis vandaan? (niet verplicht)', '', { hint: 'Een wet, norm of besluit. Het Kantoor kijkt hiernaar.' }) +
        REDENSOORT('Waar speelt dit?') + S.veld('reden', 'Uw reden', '', { regels: 3, hint: 'Waarom is deze eis nodig?' }) + S.knoppen('Voeg de eis toe'),
      verder: function (f) {
        var titel = S.waarde(f, 'eistitel'), tekst = S.waarde(f, 'eistekst').split(/\n+/).map(function (x) { return x.trim(); }).filter(Boolean), soort = S.waarde(f, 'redenSoort'), fouten = [];
        if (!titel) fouten.push({ veld: 'eistitel', tekst: 'Geef de eis een korte naam' });
        if (!tekst.length) fouten.push({ veld: 'eistekst', tekst: 'Schrijf op wat de leverancier moet doen' });
        if (!soort) fouten.push({ veld: 'redensoort', tekst: 'Kies waar dit speelt' });
        if (wijzig({ soort: 'toevoegen', eis: { titel: titel, tekst: tekst, bron: S.waarde(f, 'bron') }, redenSoort: soort, reden: S.waarde(f, 'reden') }, fouten)) S.ga('eisen', laatsteRegel() + ' Hij wacht op het Kantoor.');
      }
    };
  };

  P.intrekken = function (r) {
    var d = dossier(), w = d && vind(d.wijzigingen, r.arg);
    if (!w || (w.status !== 'geldt' && w.status !== 'wacht-op-kantoor')) return { naar: d ? 'eisen' : 'controleer' };
    return {
      titel: 'Waarom trekt u dit in?', stap: 3, terug: 'eisen',
      html: '<p>Wijziging: <strong>' + esc(watWijziging(d, w)) + '</strong></p>' + S.veld('reden', 'Uw reden', '', { regels: 3, hint: 'Uw reden komt in het logboek.' }) + S.knoppen('Trek de wijziging in'),
      verder: function (f) {
        if (wijzig({ soort: 'intrekken', wijzigingId: w.id, reden: S.waarde(f, 'reden') })) S.ga('eisen', 'De wijziging is ingetrokken.');
      }
    };
  };

  // ================================================================= het Kantoor
  var ZAAK = { 'eis-toevoegen': 'Nieuwe eis beoordelen', 'eis-weghalen': 'Eis weghalen', 'eis-wijzigen': 'Eis wijzigen', 'niveau-verlagen': 'Lager niveau', rechtmatigheid: 'Zijn de eisen rechtmatig?', 'ter-kennisname': 'Ter kennisname: eis weggehaald' };
  var PROEF = '<p class="zacht">Proefversie: de zaken staan alleen in deze browser. Er wordt niets echt verzonden.</p>';

  function zaakOver(d, z) {
    if (z.voorstel.eis) return z.voorstel.eis.titel;
    return z.voorstel.eisIds.map(function (id) { var e = vind(d.eisen, id); return e ? e.titel : id; });
  }
  function zaakRij(d, z, metStatus) {
    var over = zaakOver(d, z), inhoud = Array.isArray(over)
      ? (over.length > 3 ? '<details><summary>Welke eisen?</summary><ul>' + over.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></details>' : '<p>' + esc(over.join(', ')) + '</p>')
      : '<p>' + esc(over) + '</p>';
    var status = z.status === 'ingetrokken' ? 'Ingetrokken' : z.status !== 'open' ? 'Besloten: ' + z.besluit.uitkomst + '. ' + z.besluit.reden
      : z.soort === 'ter-kennisname' ? 'Ter kennisname; de eis is al weg' : 'Wacht op een besluit';
    return '<li data-zaak="' + esc(z.soort) + '"><h3>' + esc(ZAAK[z.soort] || z.soort) + (metStatus ? '<span class="label">' + esc(status) + '</span>' : '') + '</h3>' + (z.soort === 'rechtmatigheid' ? '<p>' + esc(z.voorstel.reden) + '</p>' + inhoud : inhoud + '<p class="zacht">Reden: ' + esc(z.voorstel.reden) + '</p>') + '</li>';
  }

  function nieuweZaken() {
    var staat = S.staat(), uit = Kern.stuurNaarKantoor(staat.kantoor, { dossier: staat.dossier, door: S.door() });
    return { uit: uit, zaken: uit.kantoor.zaken.slice(staat.kantoor ? staat.kantoor.zaken.length : 0) };
  }
  function eigenZaken(d) {
    var kantoor = S.staat().kantoor;
    return kantoor ? kantoor.zaken.filter(function (z) { return z.herkomst.dossierId === d.id; }) : [];
  }

  P.kantoor = function () {
    var d = dossier();
    if (!d) return { naar: 'controleer' };
    var nieuw = nieuweZaken();
    if (!nieuw.zaken.length) return { naar: 'ingestuurd' };
    var blijft = lopend(nieuw.uit.dossier).filter(function (w) { return !w.zaakId; });
    return {
      titel: 'Dit gaat naar het Kantoor', stap: 4, terug: 'eisen',
      html: '<p>Het Kantoor zijn centrale juristen. Zij beslissen of eisen rechtmatig zijn en of uw wijzigingen mogen.</p>' +
        '<ul class="eisen">' + nieuw.zaken.map(function (z) { return zaakRij(d, z, false); }).join('') + '</ul>' +
        (blijft.length ? '<h2>Dit gaat niet mee</h2><p>Dit geldt alleen bij uw inkoop en werkt meteen.</p><ul>' + blijft.map(function (w) { return '<li>' + esc(watWijziging(d, w)) + '</li>'; }).join('') + '</ul>' : '') +
        PROEF + S.knoppen('Zet in de wachtrij van het Kantoor', '<a class="linkactie" href="#/sjabloon">Eerst het sjabloon bekijken</a>'),
      verder: function () {
        var staat = S.staat();
        try {
          var vers = nieuweZaken().uit;
          staat.kantoor = vers.kantoor;
          staat.dossier = vers.dossier;
        } catch (e) { S.toonFouten([{ veld: 'scherm', tekst: e.message }]); return; }
        S.bewaar();
        S.ga('ingestuurd');
      }
    };
  };

  P.ingestuurd = function () {
    var d = dossier();
    if (!d) return { naar: 'controleer' };
    var zaken = eigenZaken(d);
    return {
      titel: zaken.length ? 'Uw zaken staan in de wachtrij' : 'Niets voor het Kantoor', stap: 4, terug: 'eisen',
      html: (zaken.length
        ? '<div class="melding"><p>Uw kenmerk: <strong>' + esc(d.id) + '</strong></p></div><h2>Wat er nu gebeurt</h2><p>Een jurist van het Kantoor beoordeelt elke zaak. Tot dan blijft uw sjabloon een concept.</p>' +
          '<ul class="eisen" id="zaken">' + zaken.map(function (z) { return zaakRij(d, z, true); }).join('') + '</ul>'
        : '<p>Er is nu niets dat het Kantoor moet beoordelen.</p>') + PROEF + S.knoppen('Bekijk het contractsjabloon'),
      verder: function () { S.ga('sjabloon'); }
    };
  };

  // ================================================================= het sjabloon
  function doen(d, reden) {
    if (reden.code === 'weet-ik-niet') {
      var m = d.niveau.meldingen.filter(function (x) { return x.tekst === reden.tekst; })[0], v = m && vraagVan(m.veld);
      return v ? ' <a href="#/vraag/' + v + '?terug=sjabloon">Pas uw antwoord aan</a>' : '';
    }
    if (reden.code === 'invoer-onvolledig') return ' <a href="#/vraag/wie?terug=sjabloon">Vul het in</a>';
    if (reden.code === 'wacht-op-kantoor' || reden.code === 'eis-niet-rechtmatig') return ' <a href="#/kantoor">Naar het Kantoor</a>';
    return '';
  }

  function download(vorm) {
    var bestand = Kern.exporteer(Kern.maakDocument(dossier()), vorm);
    var url = URL.createObjectURL(new Blob([bestand.inhoud], { type: bestand.mime + ';charset=utf-8' }));
    var a = document.createElement('a');
    a.href = url;
    a.download = bestand.naam;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  P.sjabloon = function () {
    var d = dossier();
    if (!d) return { naar: 'controleer' };
    var doc = Kern.maakDocument(d, { delen: [] }), t = doc.tellingen;
    var blokkeert = d.poort.redenen.filter(function (x) { return x.blokkeert; }), letOp = d.poort.redenen.filter(function (x) { return !x.blokkeert; });
    var definitief = doc.status === 'definitief';
    return {
      titel: definitief ? 'Uw contractsjabloon is definitief' : 'Uw contractsjabloon is een concept', stap: 5, terug: 'ingestuurd',
      html: '<p><span class="stempel">' + esc(doc.stempel) + '</span></p><p class="inleiding" id="samenvatting">' + esc(doc.titel) + ': ' + t.gekozen + ' eisen.</p>' +
        (blokkeert.length ? '<h2>Waarom nog niet definitief</h2><ol id="blokkades">' + blokkeert.map(function (x) { return '<li data-code="' + x.code + '">' + esc(x.tekst) + doen(d, x) + '</li>'; }).join('') + '</ol>' : '') +
        (letOp.length ? '<details><summary>Ook nog doen (houdt niet tegen)</summary><ul>' + letOp.map(function (x) { return '<li>' + esc(x.tekst) + '</li>'; }).join('') + '</ul></details>' : '') +
        '<h2>Neem het mee</h2><p><a class="knop knop--primair" href="#/document">Lees en print het sjabloon</a></p>' +
        '<p><button type="button" class="knop" data-vorm="html">Download webpagina</button> <button type="button" class="knop" data-vorm="markdown">Download tekst (Markdown)</button> <button type="button" class="knop" data-vorm="csv">Download eisenlijst (CSV)</button></p>' +
        '<p class="zacht">Word kan nog niet in deze proefversie.</p>' +
        '<h2>Hierna</h2><p>Bewaar uw kenmerk: <strong>' + esc(doc.kenmerk) + '</strong>. Uw dossier staat in deze browser; u kunt het later openen.</p>',
      na: function (f) {
        f.querySelectorAll('[data-vorm]').forEach(function (k) { k.addEventListener('click', function () { download(k.dataset.vorm); }); });
      }
    };
  };

  function blok(b) {
    if (b.soort === 'kop') return '<h3>' + esc(b.tekst) + '</h3>';
    if (b.soort === 'alinea') return '<p>' + esc(b.tekst) + '</p>';
    if (b.soort === 'melding') return '<div class="melding melding--let-op"><p><strong>' + (b.ernst === 'blokkeert' ? 'Houdt definitief tegen:' : 'Let op:') + '</strong> ' + esc(b.tekst) + '</p></div>';
    if (b.soort === 'lijst') return b.punten.length ? '<ul>' + b.punten.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul>' : '';
    if (b.soort === 'tabel') {
      if (!b.rijen.length) return '<p>Geen.</p>';
      return '<div class="tabelwrap" tabindex="0" role="region" aria-label="Tabel"><table><thead><tr>' + b.kolommen.map(function (k) { return '<th scope="col">' + esc(k) + '</th>'; }).join('') + '</tr></thead><tbody>' +
        b.rijen.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
    }
    var e = b.eis;
    return '<article data-eis="' + esc(e.id) + '"><h3>' + esc(e.nummer + ' ' + e.titel) + (e.markering ? '<span class="label">' + esc(e.markering) + '</span>' : '') + '</h3><ol>' +
      e.leden.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ol><p class="zacht">Bron: ' + esc(e.bron || 'geen bron opgegeven') + '</p>' +
      (e.voetnoten.length ? '<ul class="zacht">' + e.voetnoten.map(function (v) { return '<li>' + esc(v) + '</li>'; }).join('') + '</ul>' : '') + '</article>';
  }

  P.document = function () {
    var d = dossier();
    if (!d) return { naar: 'controleer' };
    var doc = Kern.maakDocument(d);
    return {
      titel: doc.titel, stap: 5, terug: 'sjabloon',
      html: '<p><span class="stempel">' + esc(doc.stempel) + '</span> Kenmerk ' + esc(doc.kenmerk) + '</p><p class="niet-printen"><button type="button" class="knop" id="print">Print of bewaar als PDF</button></p>' +
        '<div class="document">' + doc.delen.map(function (deel) { return '<section data-deel="' + deel.soort + '"><h2>' + esc(deel.titel) + '</h2>' + deel.blokken.map(blok).join('') + '</section>'; }).join('') +
        '<p class="zacht">' + esc(doc.voetnoot) + '</p></div>',
      na: function (f) { f.querySelector('#print').addEventListener('click', function () { window.print(); }); }
    };
  };

  S.start();
})();
