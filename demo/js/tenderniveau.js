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
      return CS.matrix.voorstel({ tender: a.tender, datasoorten: soorten(state), organisatieGroep: a.organisatieGroep });
    } catch (e) { return null; }
  }

  function matrixTabel(v) {
    var t = CS.matrix.tabel();
    return '<table class="tn-matrix"><caption>Rij: hoe lang kan uw organisatie zonder deze dienst. Kolom: wat kan iemand met de gegevens.</caption>' +
      '<tr><th></th>' + t.kolommen.map(function (k) { return '<th scope="col">' + esc(k.label) + '</th>'; }).join('') + '</tr>' +
      t.rijen.slice().reverse().map(function (r) {
        return '<tr><th scope="row">' + esc(r.label) + '</th>' + r.cellen.map(function (c) {
          var hier = v && r.k === v.K && c.d === v.D;
          return '<td' + (hier ? ' class="hier" aria-label="Uw tender"' : '') + '>SEAL ' + c.eis + (c.streef > c.eis ? ' (' + c.streef + ')' : '') + '</td>';
        }).join('') + '</tr>';
      }).join('') + '</table>' +
      '<p class="tn-klein">Tussen haakjes: het niveau dat extra meeweegt bij de gunning.</p>';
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
    return '<section class="tn-blok" aria-labelledby="tn-kop">' +
      '<div class="tn-getal" aria-hidden="true"><small>SEAL</small>' + v.eis + '</div>' +
      '<div class="tn-tekst"><h2 id="tn-kop" class="tn-kop">SEAL-niveau voor deze tender: ' + v.eis + '</h2>' +
      (v.streef > v.eis ? '<p><strong>Wie SEAL-' + v.streef + ' haalt, krijgt extra punten bij de gunning.</strong></p>' : '') +
      '<p>' + esc(BETEKENIS[v.eis] || '') + '</p>' +
      '</div>' +
      '</section>' +
      (v.twijfel ? '<div class="melding melding--waarschuwing"><p>De soort tender is niet bekend. Wij rekenen voorlopig met het strengste niveau.</p></div>' : '') +
      (onbekend ? '<p class="tn-klein">Gegevens die nog onbekend zijn, tellen nog niet mee. Het niveau kan omhoog als ze bekend zijn.</p>' : '') +
      (o.kort ? '' : '<h3 class="tn-sub">Waarom dit niveau</h3><ul class="lijst">' + uitleg.map(function (u) { return '<li>' + esc(u) + '</li>'; }).join('') + '</ul>') +
      '<details class="uitklap tn-details"><summary>Hoe is dit berekend?</summary><div class="uitklap__inhoud">' +
      '<p>Twee vaste vragen bepalen het niveau: hoe lang kan uw organisatie zonder deze dienst (K), en wat kan iemand met de gegevens als ze op straat liggen (D). K staat vast per soort tender, D per soort gegevens. De hoogste telt; SEAL-2 is altijd de ondergrens.</p>' +
      '<p class="tn-assen">Uw tender: kritikaliteit K' + v.K + ' en gegevens D' + v.D + '.</p>' +
      matrixTabel(v) +
      '<ul class="tn-klein">' + (v.redenen || []).map(function (r) { return '<li>' + esc(String(r).replace(/^[A-Z][A-Za-z0-9-]*:\s*/, '')) + '</li>'; }).join('') + '</ul>' +
      '</div></details>';
  }

  CS.tenderNiveau = { voorstel: voorstel, html: html, soorten: soorten, geenIct: geenIct };
  if (typeof module !== 'undefined' && module.exports) module.exports = CS.tenderNiveau;
})(typeof globalThis !== 'undefined' ? globalThis : this);
