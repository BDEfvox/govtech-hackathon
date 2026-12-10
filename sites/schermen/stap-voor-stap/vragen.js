// Start, de vier vraagpagina's, de controlepagina en het niveau.
(function () {
  'use strict';
  var Kern = window.Kern, Opslag = window.Opslag, S = window.Stap, P = S.paginas, N = S.naslag, esc = S.esc, vind = S.vind;

  var ANTWOORD = { ja: 'Ja', nee: 'Nee', 'weet-ik-niet': 'Weet ik niet' };
  function soortNaam(id) { var s = vind(N.tendersoorten, id); return s ? s.naam : 'Weet ik niet'; }
  function invoer() { return S.dossier() ? S.dossier().invoer : (S.ui.concept || { gegevens: {}, scope: {} }); }
  function voorstel() { var i = invoer(); return Kern.stelVoor([i.naam, i.omschrijving].filter(Boolean).join('. ')); }
  function meldingen(veld) { var d = S.dossier(); return d ? d.niveau.meldingen.filter(function (m) { return m.veld === veld; }) : []; }
  // Wat de kern zegt zolang niets is gekozen, met één zin erbij dat zij dan met het strengste rekent.
  function onbeantwoord(zinnen) {
    return '<div class="melding" id="onbeantwoord"><p>U hebt nog niets gekozen. Zolang dat zo is, rekent het systeem met het strengste.</p>' + uitlegOnbeantwoord(zinnen) + '</div>';
  }
  function uitlegOnbeantwoord(zinnen) {
    return zinnen.length ? '<details class="begrip"><summary>Wat betekent dat nu?</summary>' + zinnen.map(function (z) { return '<p>' + esc(z) + '</p>'; }).join('') + '</details>' : '';
  }

  // ================================================================= de vragen
  // lees(form) geeft {deel} (voor de kern) of {fouten}.
  var VRAGEN = {};

  VRAGEN.over = {
    titel: 'Uw inkoop',
    html: function (i) {
      return S.veld('wie', 'Uw naam', S.wie(), { hint: 'Uw naam staat bij elke reden die u geeft.', auto: 'name' }) +
        S.veld('organisatie', 'Uw organisatie', i.organisatie || '', { hint: 'Bijvoorbeeld: Gemeente Voorbeeld.', auto: 'organization' }) +
        S.veld('naam', 'Wat koopt u in?', i.naam || '', { hint: 'Een korte naam, bijvoorbeeld: Zaaksysteem.' }) +
        S.veld('omschrijving', 'Omschrijving (niet verplicht)', i.omschrijving || '', { regels: 3, hint: 'Wij doen hiermee een voorstel; u kiest zelf.' });
    },
    lees: function (f) {
      var wie = S.waarde(f, 'wie'), org = S.waarde(f, 'organisatie'), naam = S.waarde(f, 'naam'), fouten = [];
      if (!wie) fouten.push({ veld: 'wie', tekst: 'Vul uw naam in' });
      if (!org) fouten.push({ veld: 'organisatie', tekst: 'Vul de naam van uw organisatie in' });
      if (!naam) fouten.push({ veld: 'naam', tekst: 'Vul in wat u inkoopt' });
      if (fouten.length) return { fouten: fouten };
      S.ui.wie = wie;
      S.bewaarUi();
      return { deel: { organisatie: org, naam: naam, omschrijving: S.waarde(f, 'omschrijving') } };
    }
  };

  VRAGEN.soort = {
    titel: 'Welk soort inkoop is het?',
    html: function (i) {
      var v = voorstel(), nu = i.tendersoort, voorgesteld = v.tendersoorten.map(function (t) { return t.id; });
      var inLijst = !!(nu && nu !== 'weet-ik-niet' && voorgesteld.indexOf(nu) < 0);
      var groepen = [];
      N.tendersoorten.forEach(function (t) { if (groepen.indexOf(t.groep) < 0) groepen.push(t.groep); });
      var gevolg = function (t) { return 'K' + t.K + ': ' + N.namen.k[t.K].toLowerCase() + '. D' + t.D + ': ' + N.namen.d[t.D].toLowerCase() + '.'; };
      var lijst = '<div class="vervolg"><div class="veld" id="lijstveld"><label for="soortlijst">Soort uit de lijst</label><select class="invoer" id="soortlijst" name="soortlijst"><option value="">Kies een soort</option>' +
        groepen.map(function (g) {
          return '<optgroup label="' + esc(g) + '">' + N.tendersoorten.filter(function (t) { return t.groep === g; }).map(function (t) {
            return '<option value="' + esc(t.id) + '"' + (inLijst && t.id === nu ? ' selected' : '') + '>' + esc(t.naam) + '</option>';
          }).join('') + '</optgroup>';
        }).join('') + '</select><span class="hint" id="soortgevolg" aria-live="polite">' + (inLijst ? esc(gevolg(vind(N.tendersoorten, nu))) : '') + '</span></div></div>';
      var keuzes = v.tendersoorten.map(function (t) { var s = vind(N.tendersoorten, t.id); return S.keuze('soort', t.id, t.naam, nu === t.id, 'Voorstel uit uw omschrijving. ' + gevolg(s)); }).join('') +
        S.keuze('soort', 'lijst', v.tendersoorten.length ? 'Iets anders' : 'Ik kies uit de lijst', inLijst) + lijst +
        S.keuze('soort', 'weet-ik-niet', 'Weet ik niet', nu === 'weet-ik-niet');
      return v.meldingen.map(function (m) { return '<div class="melding melding--let-op"><p>' + esc(m.tekst) + '</p></div>'; }).join('') +
        (nu ? meldingen('tendersoort').map(function (m) { return '<div class="melding"><p>' + esc(m.tekst) + '</p></div>'; }).join('')
          : onbeantwoord(meldingen('tendersoort').map(function (m) { return m.tekst; }))) +
        S.groep('soortkeuze', 'Soort inkoop', 'Uw keuze legt K vast en waar D begint, en dus mede uw niveau.', keuzes, true) +
        S.begrippen(['k', 'd']);
    },
    na: function (f) {
      var lijst = f.querySelector('#soortlijst');
      lijst.addEventListener('change', function () {
        var t = vind(N.tendersoorten, lijst.value);
        f.querySelector('#soortgevolg').textContent = t ? 'K' + t.K + ': ' + N.namen.k[t.K].toLowerCase() + '. D' + t.D + ': ' + N.namen.d[t.D].toLowerCase() + '.' : '';
      });
    },
    lees: function (f) {
      var k = S.waarde(f, 'soort');
      if (!k) return { fouten: [{ veld: 'soortkeuze', tekst: 'Kies een soort inkoop of ‘Weet ik niet’' }] };
      if (k === 'lijst') {
        k = S.waarde(f, 'soortlijst');
        if (!k) return { fouten: [{ veld: 'soortlijst', tekst: 'Kies een soort uit de lijst' }] };
      }
      return { deel: { tendersoort: k } };
    }
  };

  VRAGEN.gegevens = {
    titel: 'Welke gegevens komen erin?',
    html: function (i) {
      var nu = i.gegevens || {}, v = voorstel(), ids = N.gegevenssoorten.map(function (g) { return g.id; });
      var allemaal = function (w) { return ids.every(function (id) { return nu[id] === w; }); };
      var geen = allemaal('nee'), niets = allemaal('weet-ik-niet');
      var rijen = N.gegevenssoorten.map(function (g) {
        var woorden = v.antwoorden[g.id] && (v.antwoorden[g.id] === 'ja' ? v.gegevens[g.id] : v.uitgesloten[g.id]);
        return '<div class="gegeven" data-soort="' + g.id + '">' +
          '<label class="keuze" for="g-' + g.id + '"><input type="checkbox" id="g-' + g.id + '" name="g-' + g.id + '" value="ja"' + (nu[g.id] === 'ja' ? ' checked' : '') + '><span>' + esc(g.naam) +
          '<span class="hint">' + esc(g.voorbeeld) + '. Speelt dit mee, dan is D minstens ' + g.D + '.</span>' +
          (woorden ? '<span class="hint voorstel">In uw omschrijving staat ‘' + esc(woorden.join(', ')) + '’: voorstel ' + v.antwoorden[g.id] + '.</span>' : '') + '</span></label>' +
          '<label class="keuze gegeven__weet" for="w-' + g.id + '"><input type="checkbox" id="w-' + g.id + '" name="w-' + g.id + '" value="weet-ik-niet"' + (nu[g.id] === 'weet-ik-niet' && !niets ? ' checked' : '') + '><span>Weet ik niet<span class="verborgen">: ' + esc(g.naam) + '</span></span></label></div>';
      }).join('');
      var blok = meldingenGegevens();
      return (Object.keys(nu).length ? blok : uitlegOnbeantwoord((S.dossier() ? S.dossier().niveau.stappen : []).filter(function (s) { return s.stap === 'onbekend'; }).map(function (s) { return s.uitleg; }))) +
        S.groep('gegevenskeuze', 'Soorten gegevens', 'Zolang u niets aankruist, rekenen we met het strengste. Zodra u iets aankruist, telt wat u leeg laat als nee.',
          rijen + '<div class="gegeven gegeven--alle">' + S.keuze('alle', 'nee', 'Geen van deze speelt mee', geen, '', 'checkbox') + S.keuze('alle', 'weet-ik-niet', 'Ik weet het van geen enkele soort', niets, '', 'checkbox') + '</div>', true) +
        S.begrippen(['d', 'bsn']);
    },
    lees: function (f) {
      var aan = function (naam) { var el = f.querySelector('#' + naam); return el.checked; };
      var geen = aan('alle-nee'), niets = aan('alle-weet-ik-niet'), gekozen = 0, dubbel = null, deel = {};
      N.gegevenssoorten.forEach(function (g) {
        var ja = aan('g-' + g.id), weet = aan('w-' + g.id);
        if (ja && weet) dubbel = dubbel || g;
        if (ja || weet) gekozen++;
        deel[g.id] = niets ? 'weet-ik-niet' : ja ? 'ja' : weet ? 'weet-ik-niet' : 'nee';
      });
      if (dubbel) return { fouten: [{ veld: 'w-' + dubbel.id, tekst: 'Kies bij ‘' + dubbel.naam + '’ óf aanvinken, óf ‘Weet ik niet’' }] };
      if ((geen && niets) || ((geen || niets) && gekozen)) return { fouten: [{ veld: 'gegevenskeuze', tekst: 'Kies óf losse soorten, óf één van de twee keuzes onderaan' }] };
      if (!geen && !niets && !gekozen) return { fouten: [{ veld: 'gegevenskeuze', tekst: 'Vink aan wat meespeelt, of kies onderaan ‘Geen van deze’ of ‘Ik weet het van geen enkele soort’' }] };
      return { deel: { gegevens: deel } };
    }
  };
  // De zinnen van de kern over antwoorden die nog 'weet ik niet' zijn en het niveau dragen.
  function meldingenGegevens() {
    var d = S.dossier();
    var m = d ? d.niveau.meldingen.filter(function (x) { return x.code === 'gegevens-onbekend' && x.ernst === 'blokkeert'; }) : [];
    return m.length ? '<div class="melding melding--let-op">' + m.map(function (x) { return '<p>' + esc(x.tekst) + '</p>'; }).join('') + '</div>' : '';
  }

  VRAGEN.opdracht = {
    titel: 'Wat koopt u van de leverancier?',
    html: function (i) {
      var s = i.scope || {}, eigen = S.uitdrukkelijk('opdracht'), model = s.leveringsmodel || [];
      var meld = meldingen('scope.leveringsmodel').concat(meldingen('scope.applicaties')).map(function (m) { return m.tekst; });
      return (!eigen && !model.length && s.applicaties == null ? onbeantwoord(meld) : '') +
        S.groep('model', 'Wat levert de leverancier?', 'Meer antwoorden mogen.',
          N.scopes.map(function (x) { return S.keuze('model', x.id, x.naam, model.indexOf(x.id) >= 0, '', 'checkbox'); }).join('') +
          S.keuze('model', 'onbekend', 'Weet ik niet', eigen && !model.length, '', 'checkbox')) +
        S.veld('applicaties', 'Hoeveel applicaties koopt u in?', s.applicaties || '', { kort: true, cijfers: true, hint: 'Een geheel getal, bijvoorbeeld 1.' }) +
        S.groep('onbekend-groep', 'Of', '', S.keuze('onbekend', 'ja', 'Weet ik niet hoeveel', eigen && s.applicaties === null, '', 'checkbox'), true);
    },
    lees: function (f) {
      var model = Array.prototype.slice.call(f.querySelectorAll('[name="model"]:checked')).map(function (e) { return e.value; });
      var t = S.waarde(f, 'applicaties'), weet = f.querySelector('[name="onbekend"]').checked, fouten = [];
      if (!model.length) fouten.push({ veld: 'model', tekst: 'Kies wat de leverancier levert of ‘Weet ik niet’' });
      else if (model.indexOf('onbekend') >= 0 && model.length > 1) fouten.push({ veld: 'model', tekst: 'Kies óf wat de leverancier levert, óf alleen ‘Weet ik niet’' });
      if (!weet && !/^[1-9]\d{0,4}$/.test(t)) fouten.push({ veld: 'applicaties', tekst: t ? 'Vul een geheel getal van 1 of hoger in' : 'Vul het aantal applicaties in of kies ‘Weet ik niet’' });
      if (fouten.length) return { fouten: fouten };
      return { deel: { scope: { leveringsmodel: model.filter(function (x) { return x !== 'onbekend'; }), applicaties: weet ? null : Number(t) } } };
    }
  };

  VRAGEN.toegang = {
    titel: 'Kan de leverancier bij uw gegevens?',
    html: function (i) {
      var s = i.scope || {}, eigen = S.uitdrukkelijk('toegang'), nu = s.toegangLeverancier;
      var aan = function (w) { return nu === w && (w !== 'weet-ik-niet' || eigen); };
      return (!eigen && (!nu || nu === 'weet-ik-niet') ? onbeantwoord([]) : '') +
        S.groep('toegangkeuze', 'Toegang van de leverancier', 'Ook meekijken bij beheer of hulp telt.',
          S.keuze('toegang', 'ja', 'Ja', aan('ja')) + S.keuze('toegang', 'nee', 'Nee', aan('nee')) +
          '<div class="vervolg">' + S.veld('onderbouwing', 'Waaruit blijkt dat? (niet verplicht)', s.toegangOnderbouwing || '', { regels: 2, hint: 'Zonder onderbouwing telt ‘Nee’ niet mee.' }) + '</div>' +
          S.keuze('toegang', 'weet-ik-niet', 'Weet ik niet', aan('weet-ik-niet')), true);
    },
    lees: function (f) {
      var a = S.waarde(f, 'toegang');
      if (!a) return { fouten: [{ veld: 'toegangkeuze', tekst: 'Kies Ja, Nee of Weet ik niet' }] };
      return { deel: { scope: { toegangLeverancier: a, toegangOnderbouwing: a === 'nee' ? S.waarde(f, 'onderbouwing') : '' } } };
    }
  };

  P.vraag = function (r) {
    var nr = S.VRAGEN.indexOf(r.arg), d = S.dossier();
    if (nr < 0) return { naar: 'start' };
    if (!d && r.arg !== 'over') return { naar: 'vraag/over' };
    if (S.vast()) return { naar: 'controleer' };
    var v = VRAGEN[r.arg];
    return {
      titel: v.titel, stap: 1,
      terug: r.terug || (nr ? 'vraag/' + S.VRAGEN[nr - 1] : 'start'),
      teller: 'Vraag ' + (nr + 1) + ' van ' + S.VRAGEN.length,
      html: v.html(invoer()) + '<div id="waarom"></div>' + S.knoppen('Verder'),
      na: v.na,
      verder: function (f) {
        var uit = v.lees(f);
        if (uit.fouten) { S.toonFouten(uit.fouten); return; }
        var reden = f.elements.reden ? S.waarde(f, 'reden') : undefined, bericht = null;
        try {
          if (!S.dossier()) {
            var voorbeeld = S.ui.concept;
            S.begin(Object.assign({}, voorbeeld || {}, uit.deel));
            S.markeer(voorbeeld ? S.VRAGEN : ['over']);
          } else {
            var voor = S.dossier(), klaar = !S.eersteOpen();
            S.zet(Kern.wijzigInvoer(voor, uit.deel, S.door(), reden));
            S.markeer([r.arg]);
            if (klaar) bericht = Kern.verschil(voor, S.dossier()).zin;
          }
        } catch (e) {
          if (e.code !== 'reden-verplicht') { S.toonFouten([{ veld: 'scherm', tekst: e.message }]); return; }
          // De kern vraagt een reden als het niveau door dit antwoord omlaag gaat.
          if (!f.elements.reden) {
            document.getElementById('waarom').innerHTML = S.veld('reden', 'Waarom verandert dit antwoord?', '', { regels: 3, hint: 'Door dit antwoord gaat het niveau omlaag. Uw reden komt in het logboek.' });
          }
          S.toonFouten([{ veld: 'reden', tekst: e.message }]);
          return;
        }
        var open = S.eersteOpen();
        var volgende = S.VRAGEN[nr + 1];
        S.ga(r.terug && !open ? r.terug : open && volgende && !S.beantwoord(volgende) ? 'vraag/' + volgende : 'controleer', bericht);
      }
    };
  };

  // ================================================================= start
  function dossierlijst() {
    var lijst = Opslag.dossiers();
    if (!lijst.length) return '';
    var huidig = S.dossier() && S.dossier().id;
    return '<h2>Mijn dossiers</h2><ul class="eisen" id="dossiers">' + lijst.map(function (x) {
      var eigen = S.ui.beantwoord[x.id], af = !eigen || S.VRAGEN.every(function (v) { return eigen[v]; });
      var staat = x.status === 'definitief' ? 'Definitief' : 'Concept';
      return '<li data-dossier="' + esc(x.id) + '"><button type="button" class="linkknop" data-open="' + esc(x.id) + '">' + esc(x.naam) + '</button>' +
        (x.id === huidig ? '<span class="label">Hier was u mee bezig</span>' : '') +
        '<span class="hint">' + staat + (af ? ', SEAL-' + x.niveau : ', vragen nog niet af') + '. Bijgewerkt op ' + esc(S.datum(x.bijgewerkt)) + '.</span></li>';
    }).join('') + '</ul>';
  }
  function vervolg(d) {
    var open = S.vast() ? null : S.eersteOpen();
    return S.ui.laatste[d.id] || (open ? 'vraag/' + open : 'niveau');
  }

  P.start = function () {
    var d = S.dossier();
    var acties = d
      ? '<div class="knoppenrij"><a class="knop knop--primair" href="#/' + vervolg(d) + '">Ga verder met ' + esc(d.invoer.naam || 'uw dossier') + '</a><button type="button" class="knop" id="nieuw">Nieuw dossier</button></div>'
      : S.knoppen('Beginnen', '<button type="button" class="knop" id="voorbeeld">Vul het voorbeeld in: zaaksysteem</button>');
    return {
      titel: 'Eisen voor uw inkoop', stap: 0,
      html: '<div class="compact"><p class="inleiding">U beantwoordt ' + S.VRAGEN.length + ' pagina’s met vragen. U krijgt een SEAL-niveau, de eisen die erbij horen en een contractsjabloon.</p>' +
        S.begrippen(['seal', 'kantoor', 'definitief'], 'Wat zijn SEAL, het Kantoor en een concept?') +
        (d ? '' : '<p>Weet u iets niet? Dan mag u dat antwoorden.</p>') + acties + dossierlijst() + '</div>',
      na: function (f) {
        var voorbeeld = f.querySelector('#voorbeeld'), nieuw = f.querySelector('#nieuw');
        if (voorbeeld) voorbeeld.addEventListener('click', function () {
          var v = vind(N.voorbeelden, 'zaaksysteem') || N.voorbeelden[0];
          S.ui.concept = JSON.parse(JSON.stringify(v.invoer));
          S.bewaarUi();
          S.ga('vraag/over');
        });
        if (nieuw) nieuw.addEventListener('click', function () { S.nieuw(); S.ga('start'); });
        f.querySelectorAll('[data-open]').forEach(function (k) {
          k.addEventListener('click', function () { S.open(k.dataset.open); if (S.dossier()) S.ga(vervolg(S.dossier())); });
        });
      },
      verder: function () { S.nieuw(); S.ga('vraag/over'); }
    };
  };

  // ================================================================= controleren
  function antwoorden(i) {
    var g = i.gegevens || {}, s = i.scope;
    var met = function (w) { return N.gegevenssoorten.filter(function (x) { return (g[x.id] || 'weet-ik-niet') === w; }).map(function (x) { return x.naam; }); };
    var ja = met('ja'), weet = met('weet-ik-niet');
    var gegevens = [ja.length ? ja.join('; ') : (weet.length ? '' : 'Geen van de soorten')];
    if (weet.length) gegevens.push(weet.length === N.gegevenssoorten.length ? 'Weet ik van geen enkele soort' : 'Weet ik niet: ' + weet.join('; '));
    return [
      ['over', 'Wie', [S.wie(), i.organisatie].filter(Boolean).join(', ')],
      ['over', 'Wat u koopt', i.naam],
      ['soort', 'Soort inkoop', soortNaam(i.tendersoort)],
      ['gegevens', 'Gegevens', gegevens.filter(Boolean).join('. ')],
      ['opdracht', 'Leverancier levert', s.leveringsmodel.length ? s.leveringsmodel.map(function (id) { var x = vind(N.scopes, id); return x ? x.kort : id; }).join('; ') : 'Weet ik niet'],
      ['opdracht', 'Aantal applicaties', s.applicaties === null ? 'Weet ik niet' : String(s.applicaties)],
      ['toegang', 'Toegang tot uw gegevens', ANTWOORD[s.toegangLeverancier]]
    ];
  }

  P.controleer = function () {
    var eerst = S.eerst();
    if (eerst) return eerst;
    var vast = S.vast();
    return {
      titel: 'Controleer uw antwoorden', stap: 1, terug: vast ? 'start' : 'vraag/toegang',
      html: (vast ? '<p>Dit dossier is definitief; u kunt de antwoorden niet meer wijzigen.</p>' : '') + '<dl class="overzicht">' + antwoorden(S.dossier().invoer).map(function (a) {
        return '<div class="rij"><dt>' + esc(a[1]) + '</dt><dd>' + esc(a[2]) + '</dd><dd>' + (vast ? '' : '<a href="#/vraag/' + a[0] + '?terug=controleer">Wijzig<span class="verborgen">: ' + esc(a[1]) + '</span></a>') + '</dd></div>';
      }).join('') + '</dl>' + S.knoppen('Bekijk het niveau'),
      verder: function () { S.ga('niveau'); }
    };
  };

  // ================================================================= het niveau
  S.vraagVan = function (veld) {
    if (!veld) return null;
    if (veld === 'tendersoort' || veld === 'extraTendersoorten') return 'soort';
    if (/^gegevens\./.test(veld)) return 'gegevens';
    if (/^scope\.toegang/.test(veld)) return 'toegang';
    if (/^scope\./.test(veld)) return 'opdracht';
    return 'over';
  };

  function berekening(n) {
    var matrix = '<div class="tabelwrap" tabindex="0" role="region" aria-label="Niveau per K en D"><table><caption class="verborgen">Niveau per combinatie van K en D</caption><thead><tr><th scope="col">K / D</th>' +
      [1, 2, 3, 4].map(function (d) { return '<th scope="col">D' + d + '</th>'; }).join('') + '</tr></thead><tbody>' +
      N.matrix.map(function (rij) {
        return '<tr><th scope="row">K' + rij.k + '</th>' + rij.cellen.map(function (c) {
          var uit = rij.k === n.K && c.d === n.D;
          return '<td' + (uit ? ' class="cel--uit"' : '') + '>' + c.eis + (uit ? ' (u)' : '') + '</td>';
        }).join('') + '</tr>';
      }).join('') + '</tbody></table></div>';
    var gezien = [];
    var stappen = n.stappen.filter(function (s) { if (gezien.indexOf(s.uitleg) >= 0) return false; gezien.push(s.uitleg); return true; });
    return '<details id="berekening"><summary>Hoe is dit berekend?</summary><ol>' + stappen.map(function (s) {
      return '<li>' + esc(s.uitleg || s.reden) + ' <span class="zacht">(' + esc(s.bron) + ')</span></li>';
    }).join('') + '</ol>' + matrix + '</details>';
  }

  P.niveau = function () {
    var eerst = S.eerst();
    if (eerst) return eerst;
    var d = S.dossier(), n = d.niveau, vast = S.vast();
    var dragers = n.bepaaldDoor.map(function (b) {
      var soort = b.veld === 'tendersoort' || b.veld === 'extraTendersoorten';
      var vraag = S.vraagVan(b.veld);
      return '<div class="rij" data-veld="' + esc(b.veld) + '"><dt>' + esc(soort ? 'Soort inkoop' : b.label) + '</dt><dd>' + esc(soort ? b.label : ANTWOORD[b.antwoord] || b.antwoord) +
        (b.as === 'K' || b.as === 'D' ? ' <span class="zacht">(bepaalt ' + b.as + ')</span>' : '') + '</dd><dd>' +
        (vast ? '' : '<a href="#/vraag/' + vraag + '?terug=niveau">Wijzig<span class="verborgen">: ' + esc(soort ? 'soort inkoop' : b.label) + '</span></a>') + '</dd></div>';
    }).join('');
    var blokkeert = n.meldingen.filter(function (m) { return m.ernst === 'blokkeert'; });
    var letOp = n.meldingen.filter(function (m) { return m.ernst === 'let-op'; });
    var t = Kern.maakDocument(d, { delen: [] }).tellingen;
    return {
      titel: (n.voorlopig ? 'Uw niveau is voorlopig SEAL-' : 'Uw niveau is SEAL-') + n.geldend, stap: 2, terug: 'controleer',
      html: '<div class="niveaukaart" data-niveau="' + n.geldend + '"' + (n.voorlopig ? ' data-voorlopig' : '') + '><span class="niveaukaart__getal">SEAL-' + n.geldend + '</span><p>' + esc(N.namen.niveau[n.geldend]) + '</p></div>' +
        S.begrippen(n.streef > n.geldend ? ['seal', 'k', 'd', 'streefniveau'] : ['seal', 'k', 'd']) +
        (blokkeert.length ? '<div class="melding melding--let-op">' + blokkeert.map(function (m) { return '<p>' + esc(m.tekst) + (vast ? '' : ' <a href="#/vraag/' + S.vraagVan(m.veld) + '?terug=niveau">Pas uw antwoord aan</a>') + '</p>'; }).join('') + '</div>' : '') +
        '<h2>Waarom dit niveau</h2><ul id="uitleg">' + n.uitleg.map(function (u) { return '<li>' + esc(u) + '</li>'; }).join('') + '</ul>' +
        (dragers ? '<h3>Deze antwoorden bepalen het</h3><dl class="overzicht" id="bepaalddoor">' + dragers + '</dl>' : '') +
        (letOp.length ? '<details id="letop"><summary>Ook nog opgevallen</summary><ul>' + letOp.map(function (m) { return '<li>' + esc(m.tekst) + '</li>'; }).join('') + '</ul></details>' : '') +
        berekening(n) + '<h2>De eisen die erbij horen</h2>' + S.telling(t) + S.knoppen('Bekijk de eisen'),
      verder: function () { S.ga('eisen'); }
    };
  };
})();
