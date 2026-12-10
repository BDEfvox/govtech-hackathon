// SEAL-niveau voor de hele tender, met de eigen matrix K x D van main (js/matrix.js, js/matrix-regels.js).
// K staat vast per soort tender, D per soort gegevens; de hoogste telt en niveau 2 is de ondergrens.
// Vaste regels, geen taalmodel. Concept, opgesteld met behulp van AI; niet getoetst door een jurist.
(function (root) {
  var CS = root.CS = root.CS || {};
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  var BETEKENIS = {
    2: 'De gegevens en het beheer vallen onder Europees recht. Een partij van buiten Europa kan de dienst niet volledig beheersen.',
    3: 'Gegevens, sleutels en beheer zijn in Europese handen. Een buitenlandse overheid kan de leverancier niet dwingen om erbij te komen of de dienst uit te zetten.',
    4: 'De hele dienst, van techniek tot beheer, is in Europese handen en blijft werken als de verbinding met landen buiten Europa wegvalt.'
  };

  // Soorten gegevens die in deze tender voorkomen (uit de indeling).
  function soorten(state) {
    var g = (state && state.groepen) || {};
    var uit = Object.keys(g).filter(function (k) { return k !== 'onbekend'; });
    // BSN telt in de matrix apart (identificatienummer, D3 bij bulk); de oude indeling rekent het tot persoonsgegevens.
    var bsn = ((state && state.kolommen) || []).some(function (k) {
      return /(^|[^a-z])(bsn|burgerservicenummer|sofinummer)([^a-z]|$)/i.test(String((k && k.naam) || ''));
    });
    if (bsn && uit.indexOf('identificatienummer') < 0) uit.push('identificatienummer');
    return uit;
  }

  // Inkoop zonder ICT-dienst (bouw, schoonmaak, catering, inhuur): de leverancier bewaart en beheert geen gegevens.
  // Regel van de demo: soort tender in fysiek domein, facilitair of inhuur, met SEAL-0/1 in de tenderlijst, en geen BSN of bijzondere gegevens.
  function geenIct(state) {
    var a = (state && state.aankoop) || {};
    var t = ((CS.tendersoorten || []).filter(function (x) { return x.id === a.tender; }))[0];
    if (!t || !/^(fys|fac|inh)-/.test(t.id) || t.id === 'inh-ict' || ['seal0', 'seal1'].indexOf(t.seal) < 0) return false;
    var s = soorten(state);
    return s.indexOf('identificatienummer') < 0 && s.indexOf('bijzonder') < 0 && s.indexOf('levensgevaar') < 0 && s.indexOf('staatsgeheim') < 0;
  }

  function voorstel(state) {
    var a = (state && state.aankoop) || {};
    if (!CS.matrix) return null;
    try {
      return CS.matrix.voorstel({ tender: a.tender, datasoorten: soorten(state), organisatieGroep: a.organisatieGroep, kMin: a.kVerhoging });
    } catch (e) { return null; }
  }

  // Na een andere soort tender: een verhoging die niet boven de K van de tabel uitkomt, vervalt.
  // Ook bij inkoop zonder ICT-dienst: daar staat de vraag niet op het scherm.
  function zorgKVerhoging(state) {
    var a = state && state.aankoop;
    if (!a) return;
    var v = voorstel(state);
    if (!v || geenIct(state) || !(a.kVerhoging > v.kTabel)) a.kVerhoging = null;
  }

  // Afwijken van het voorgestelde niveau voor deze casus: alleen met onderbouwing (min. 20 tekens) en naam.
  // Wettelijk-altijd-eisen blijven op elk niveau; dat regelt de eisenselectie.
  var MIN_ONDERBOUWING = 20;
  function keuze(state) {
    var k = state && state.niveauKeuze;
    return k && typeof k.niveau === 'number' ? k : null;
  }
  // Voorgesteld niveau, gekozen niveau en wat de selectie gebruikt.
  function effectief(state) {
    var v = voorstel(state);
    if (!v) return null;
    var k = keuze(state);
    if (k && k.niveau !== v.eis && !geenIct(state)) {
      return { voorgesteld: v.eis, gekozen: k.niveau, niveau: k.niveau, afwijkt: true, reden: k.reden, wie: k.wie };
    }
    return { voorgesteld: v.eis, gekozen: v.eis, niveau: v.eis, afwijkt: false, reden: '', wie: '' };
  }
  function kies(state, niveau, reden, wie) {
    var v = voorstel(state), n = Number(niveau);
    reden = String(reden == null ? '' : reden).trim(); wie = String(wie == null ? '' : wie).trim();
    if (!v || !(n >= 0 && n <= 4) || n !== Math.floor(n)) return { ok: false, fout: 'Kies een niveau van 0 tot en met 4.' };
    if (n === v.eis) return { ok: false, fout: 'Dit is al het voorgestelde niveau.' };
    if (reden.length < MIN_ONDERBOUWING) return { ok: false, fout: 'Geef een onderbouwing van minstens ' + MIN_ONDERBOUWING + ' tekens.' };
    if (!wie) return { ok: false, fout: 'Vul in wie dit niveau kiest.' };
    state.niveauKeuze = { niveau: n, reden: reden, wie: wie, datum: new Date().toISOString().slice(0, 10) };
    return { ok: true };
  }
  function wisKeuze(state) { if (state) delete state.niveauKeuze; }
  // Tekst voor CSV en JSON.
  function keuzeTekst(state) {
    var e = effectief(state);
    if (!e || !e.afwijkt) return '';
    return 'Voorgesteld niveau: SEAL-' + e.voorgesteld + '. Gekozen niveau: SEAL-' + e.gekozen + '. Onderbouwing: ' + e.reden + ' Gekozen door: ' + e.wie + '.';
  }
  function keuzeHtml(state, v) {
    var e = effectief(state);
    var vorm = '<details class="uitklap tn-details print-verberg tn-keuze"' + '' + '><summary>Ander niveau kiezen</summary><div class="uitklap__inhoud">' +
      '<p class="tn-klein tn-fout" role="alert" hidden></p>' +
      // Zelfde velden als de rest van de site (.veld, .keuze, .invoer).
      '<div class="veld"><label class="veld__label" for="tn-niveau">Niveau</label><select class="keuze invoer--kort" id="tn-niveau">' + [0, 1, 2, 3, 4].map(function (n) {
        return '<option value="' + n + '"' + (n === (e.afwijkt ? e.gekozen : v.eis) ? ' selected' : '') + '>SEAL-' + n + '</option>';
      }).join('') + '</select></div>' +
      '<div class="veld"><label class="veld__label" for="tn-reden">Onderbouwing</label><textarea class="invoer" id="tn-reden" rows="3">' + esc(e.afwijkt ? e.reden : '') + '</textarea></div>' +
      '<div class="veld"><label class="veld__label" for="tn-wie">Wie kiest dit niveau? (naam en functie)</label><input class="invoer" id="tn-wie" type="text" value="' + esc(e.afwijkt ? e.wie : '') + '"></div>' +
      '<p><button type="button" class="knop knop--secundair" data-actie="tn-kies">Opslaan</button>' +
      (e.afwijkt ? ' <button type="button" class="knop knop--secundair" data-actie="tn-terug">Terug naar het voorgestelde niveau</button>' : '') + '</p></div></details>';
    return vorm;
  }
  // Knoppen van het blok; app.herteken tekent het scherm opnieuw.
  function koppel(el, state, app) {
    if (!el || !el.addEventListener || el.__tnGekoppeld) return;
    el.__tnGekoppeld = true;
    el.addEventListener('click', function (ev) {
      var b = ev.target && ev.target.closest ? ev.target.closest('[data-actie="tn-kies"],[data-actie="tn-terug"]') : null;
      if (!b) return;
      ev.preventDefault();
      var blok = b.closest('.tn-keuze');
      if (b.getAttribute('data-actie') === 'tn-terug') { wisKeuze(state); }
      else {
        var r = kies(state, (blok.querySelector('#tn-niveau') || {}).value, (blok.querySelector('#tn-reden') || {}).value, (blok.querySelector('#tn-wie') || {}).value);
        if (!r.ok) { var m = blok.querySelector('.tn-fout'); if (m) { m.textContent = r.fout; m.hidden = false; } return; }
      }
      if (app && app.bewaar) app.bewaar();
      if (app && app.herteken) app.herteken();
    });
  }

  function matrixTabel(v) {
    var t = CS.matrix.tabel();
    return '<table class="tn-matrix"><caption>Rij: hoe lang kan uw organisatie zonder deze dienst. Kolom: wat kan iemand met de gegevens.</caption>' +
      '<tr><th></th>' + t.kolommen.map(function (k) { return '<th scope="col"><strong>D' + k.d + '</strong><br>' + esc(k.label) + '</th>'; }).join('') + '</tr>' +
      // K1 bovenaan, K4 onderaan; D1 links, D4 rechts (wens Octavian 10 dec).
      t.rijen.slice().sort(function (a, b) { return a.k - b.k; }).map(function (r) {
        return '<tr><th scope="row"><strong>K' + r.k + '</strong><br>' + esc(r.label) + '</th>' + r.cellen.map(function (c) {
          var hier = v && r.k === v.K && c.d === v.D;
          return '<td' + (hier ? ' class="hier" aria-label="Uw tender"' : '') + '>SEAL ' + c.eis + (c.streef > c.eis ? ' (' + c.streef + ')' : '') + '</td>';
        }).join('') + '</tr>';
      }).join('') + '</table>' +
      '<p class="tn-klein">Tussen haakjes: het niveau dat extra meeweegt bij de gunning.</p>';
  }

  // Uitleg onder de matrix in gewone taal, zonder interne regelcodes (wens Octavian 10 dec).
  function gewoneRedenen(v) {
    var t = CS.matrix.tabel(), rij = {}, kol = {};
    t.rijen.forEach(function (r) { rij[r.k] = r.label; }); t.kolommen.forEach(function (k) { kol[k.d] = k.label; });
    var uit = ['K' + v.K + ': ' + (rij[v.K] || '') + '.', 'D' + v.D + ': ' + (kol[v.D] || '') + '.', 'Cel K' + v.K + ' en D' + v.D + ' geeft SEAL-' + v.eis + '.'];
    if (v.streef > v.eis) {
      var vervang = (v.redenen || []).some(function (r) { return /vervangtijd|moeilijk vervangbaar/i.test(r); });
      uit.push(vervang ? 'De dienst is moeilijk te vervangen (langer dan 3 maanden) en bevat zware gegevens. Daarom telt SEAL-' + v.streef + ' extra mee bij de gunning; de eis blijft SEAL-' + v.eis + '.'
        : 'SEAL-' + v.streef + ' telt extra mee bij de gunning; de eis blijft SEAL-' + v.eis + '.');
    }
    return uit;
  }

  // Blok bovenaan Indeling en Resultaat.
  function html(state, opties) {
    var v = voorstel(state);
    if (!v) return '';
    var o = opties || {};
    var uitleg = (v.uitleg || []).filter(function (u) { return !/^Wij vragen niveau/.test(u); });
    var onbekend = soorten(state).length === 0 || ((state.groepen || {}).onbekend);
    if (geenIct(state)) {
      return '<section class="tn-blok" aria-labelledby="tn-kop"><div class="tn-getal" aria-hidden="true"><small>SEAL</small>&ndash;</div>' +
        '<div class="tn-tekst"><h2 id="tn-kop" class="tn-kop">Geen SEAL-niveau nodig voor deze tender</h2>' +
        '<p>U koopt geen ICT-dienst in. De leverancier bewaart of beheert geen gegevens voor u. Daarom gelden alleen de algemene eisen en de eisen voor persoonsgegevens.</p>' +
        '<p class="tn-klein">Krijgt de leverancier toch toegang tot uw systemen of bewaart hij gegevens voor u? Kies dan bij stap 1 een soort ICT-inkoop.</p></div></section>';
    }
    var ef = effectief(state), nu = ef.niveau;
    return '<section class="tn-blok" aria-labelledby="tn-kop">' +
      '<div class="tn-getal" aria-hidden="true"><small>SEAL</small>' + nu + '</div>' +
      '<div class="tn-tekst"><h2 id="tn-kop" class="tn-kop">SEAL-niveau voor deze tender: ' + nu + '</h2>' +
      (ef.afwijkt ? '<p><strong>Voorgesteld niveau: SEAL-' + ef.voorgesteld + '. Gekozen niveau: SEAL-' + ef.gekozen + '.</strong></p><p>Onderbouwing: ' + esc(ef.reden) + ' Gekozen door: ' + esc(ef.wie) + '.</p>' : '') +
      (v.streef > nu ? '<p><strong>Wie SEAL-' + v.streef + ' haalt, krijgt extra punten bij de gunning.</strong></p>' : '') +
      '<p>' + esc(BETEKENIS[nu] || '') + '</p>' +
      '</div>' +
      '</section>' + keuzeHtml(state, v) +
      (v.twijfel ? '<div class="melding melding--waarschuwing"><p>De soort tender is niet bekend. Wij rekenen voorlopig met het strengste niveau.</p></div>' : '') +
      (onbekend ? '<p class="tn-klein">Gegevens die nog onbekend zijn, tellen nog niet mee. Het niveau kan omhoog als ze bekend zijn.</p>' : '') +
      (o.kort ? '' : '<h3 class="tn-sub">Waarom dit niveau</h3><ul class="lijst">' + uitleg.map(function (u) { return '<li>' + esc(u) + '</li>'; }).join('') + '</ul>') +
      '<details class="uitklap tn-details"><summary>Hoe is dit berekend?</summary><div class="uitklap__inhoud">' +
      '<p>Twee vaste vragen bepalen het niveau: hoe lang kan uw organisatie zonder deze dienst (K), en wat kan iemand met de gegevens als ze op straat liggen (D). K volgt uit de soort tender (u kunt K alleen verhogen), D uit de soort gegevens. De hoogste telt; SEAL-2 is altijd de ondergrens.</p>' +
      '<p class="tn-assen">Uw tender: kritikaliteit K' + v.K + (v.kVerhoogd ? ' (door u verhoogd; de soort tender geeft K' + v.kTabel + ')' : '') + ' en gegevens D' + v.D + '.</p>' +
      matrixTabel(v) +
      '<ul class="tn-klein">' + gewoneRedenen(v).map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') + '</ul>' +
      '</div></details>';
  }

  CS.tenderNiveau = { voorstel: voorstel, html: html, soorten: soorten, zorgKVerhoging: zorgKVerhoging, geenIct: geenIct, effectief: effectief, kies: kies, wisKeuze: wisKeuze, keuzeTekst: keuzeTekst, koppel: koppel, MIN_ONDERBOUWING: MIN_ONDERBOUWING };
  if (typeof module !== 'undefined' && module.exports) module.exports = CS.tenderNiveau;
})(typeof globalThis !== 'undefined' ? globalThis : this);
