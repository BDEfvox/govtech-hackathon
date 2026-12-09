(function (root) {
  var CS = root.CS = root.CS || {};

  // Selectie van eisen op niveau, tendersoort en scope. Deterministisch; geen taalmodel.
  // Zelfde regels en zelfde volgorde als contracten/regels/selecteer.py, op de regels uit js/selectieregels.js.
  //
  // CS.selectie.selecteer({ niveau: 0..4, tender: 'ict-saas' of ['..'], scope: 'saas' of ['saas'],
  //   omvang: aantal applicaties of 'klein' | 'middel' | 'groot', datasoorten: ['openbaar'],
  //   veldgroepen: [...], voorwaarden: { nis2: false } })
  // geeft { gekozen, afvallers, klasse, applicaties } met per weggevallen eis de regel en de reden.

  // Profiel A, B en C uit ATLAS geven exact SEAL-2, SEAL-3 en SEAL-4.
  var PROFIEL = { A: 2, B: 3, C: 4 };

  function regels() {
    var r = CS.selectieregels;
    if (!r) throw new Error('De selectieregels zijn niet geladen.');
    return r;
  }
  function lijst(x) { return x == null ? [] : (Array.isArray(x) ? x : [x]); }
  function verzameling(a) { var s = {}; lijst(a).forEach(function (x) { s[x] = true; }); return s; }
  function raakt(set, a) { return lijst(a).some(function (x) { return set[x]; }); }
  function gesorteerd(set) { return Object.keys(set).sort(); }
  function vul(tekst, w) { return String(tekst).replace(/\{(\w+)\}/g, function (m, k) { return k in w ? w[k] : m; }); }

  function datasoortenVan(inv, r) {
    var d = verzameling(inv.datasoorten);
    lijst(inv.veldgroepen).forEach(function (v) { if (r.selectie.veldgroepen[v]) d[r.selectie.veldgroepen[v]] = true; });
    Object.keys(d).forEach(function (x) { lijst((r.selectie.datasoorten_impliceert || {})[x]).forEach(function (y) { d[y] = true; }); });
    if (!Object.keys(d).length) d.openbaar = true;
    return d;
  }

  // Aantal applicaties uit een getal of een omvangklasse; null als onbekend.
  function applicatiesVan(omvang, r) {
    if (typeof omvang === 'string' && r.selectie.omvang_klassen[omvang]) return r.selectie.omvang_klassen[omvang].vanaf_applicaties;
    var n = Number(omvang);
    return n > 0 ? n : null;
  }
  function omvangklasse(n, r) {
    if (!n) return null;
    var k = r.selectie.omvang_klassen, beste = null;
    Object.keys(k).forEach(function (x) { if (n >= k[x].vanaf_applicaties && (!beste || k[x].vanaf_applicaties > k[beste].vanaf_applicaties)) beste = x; });
    return beste;
  }

  function selecteer(inv) {
    inv = inv || {};
    var r = regels(), eisen = r.eisen, sel = r.selectie;
    var niveau = Number(inv.niveau);
    var tenders = verzameling(inv.tender);
    var omvang = verzameling(inv.scope);
    Object.keys(omvang).forEach(function (s) { if (!sel.scopes[s]) throw new Error('onbekende scope: ' + s); });
    var ds = datasoortenVan(inv, r);
    var stel = inv.voorwaarden || {};
    var groepVan = {}, omvangVan = {};
    sel.scope_groepen.forEach(function (g) { g.eisen.forEach(function (i) { groepVan[i] = g; }); });
    sel.omvang_groepen.forEach(function (g) { g.eisen.forEach(function (i) { omvangVan[i] = g; }); });
    var nApp = applicatiesVan(inv.omvang, r), klasse = omvangklasse(nApp, r);
    var rang = {};
    Object.keys(sel.omvang_klassen).forEach(function (k) { rang[k] = sel.omvang_klassen[k].vanaf_applicaties; });
    var gekozen = [], afvallers = [];

    function af(e, regel, groep, reden, zichtbaar) {
      afvallers.push({ id: e.id, titel: e.titel, regel: regel, groep: groep, reden: reden, zichtbaar: zichtbaar !== false });
    }

    eisen.forEach(function (e) {
      var lo = Math.min.apply(null, e.niveaus), hi = Math.max.apply(null, e.niveaus);
      if (e.niveaus.indexOf(niveau) < 0) {
        if (niveau < lo) af(e, 'R-NIVEAU', 'hoger-niveau', 'Geldt pas vanaf SEAL-' + lo + ': ' + e.afvalreden_niveau);
        else if (niveau > hi) af(e, 'R-NIVEAU', 'vervangen', 'Op SEAL-' + niveau + ' vervangen door een strengere variant van deze eis (geldt t/m SEAL-' + hi + ').');
        else af(e, 'R-NIVEAU', 'hoger-niveau', e.afvalreden_niveau);
        return;
      }
      if (e.tendersoorten && e.tendersoorten.length && !raakt(tenders, e.tendersoorten)) {
        af(e, 'R-TENDER', 'andere-tendersoort', e.afvalreden_tender, false);
        return;
      }
      var w = e.wettelijk, openVraag = null;
      if (!w.altijd) {
        var g = groepVan[e.id];
        if (g && !raakt(omvang, g.geldtVoor)) {
          af(e, 'R-SCOPE', 'scope', vul(g.reden, { scope: gesorteerd(omvang).join(', ') || 'niet opgegeven' }));
          return;
        }
        var og = omvangVan[e.id];
        if (og && klasse && rang[klasse] < rang[og.minimaal]) {
          af(e, 'R-OMVANG', 'omvang', vul(og.reden, { applicaties: nApp, klasse: klasse }));
          return;
        }
        if (e.datasoorten && e.datasoorten.length && !raakt(ds, e.datasoorten)) {
          af(e, 'R-DATASOORT', 'datasoort', 'Vervalt: de scope bevat geen ' + e.datasoorten.join(' of ') + ' (datasoort van deze scope: ' + gesorteerd(ds).join(', ') + ').');
          return;
        }
        var c = w.voorwaarde;
        if (c) {
          if (sel.voorwaarden_afgeleid[c]) {
            if (!raakt(ds, sel.voorwaarden_afgeleid[c])) {
              af(e, 'R-VOORWAARDE', 'voorwaarde', 'Vervalt: voorwaarde "' + c + '" geldt niet. ' + w.voorwaardetekst);
              return;
            }
          } else if (Object.prototype.hasOwnProperty.call(stel, c)) {
            if (!stel[c]) {
              af(e, 'R-VOORWAARDE', 'voorwaarde', 'Vervalt: voorwaarde "' + c + '" is beantwoord met nee. ' + w.voorwaardetekst);
              return;
            }
          } else {
            openVraag = c;
          }
        }
      }
      gekozen.push({ id: e.id, titel: e.titel, soort: e.soort, wettelijk_altijd: w.altijd, voorwaarde: w.voorwaarde,
        open_vraag: openVraag, reden: e.reden, bron: e.bron });
    });
    return { gekozen: gekozen, afvallers: afvallers, klasse: klasse, applicaties: nApp };
  }

  // 'seal3' of 3 of profiel 'A'/'B'/'C' (ook 'profielB') naar een niveau 0 t/m 4; null als onbekend.
  function niveauVan(keuze) {
    var k = String(keuze == null ? '' : keuze).trim();
    var p = /^(?:profiel)?\s*([ABC])$/i.exec(k);
    if (p) return PROFIEL[p[1].toUpperCase()];
    var m = /^(?:seal)?-?([0-4])$/i.exec(k);
    return m ? Number(m[1]) : null;
  }

  // Unieke SVB-maatregelen (Security Verification Baseline) waar de gekozen eisen naar verwijzen.
  function svbIds(gekozen) {
    var per = {}, uit = {};
    (CS.selectieregels.eisen || []).forEach(function (e) { per[e.id] = e.svb || []; });
    (gekozen || []).forEach(function (e) { (per[e.id] || []).forEach(function (m) { uit[m] = true; }); });
    return Object.keys(uit).sort();
  }
  function svbAantal(gekozen) { return svbIds(gekozen).length; }

  CS.selectie = { selecteer: selecteer, niveauVan: niveauVan, svbIds: svbIds, svbAantal: svbAantal, PROFIEL: PROFIEL,
    scopes: function () { return regels().selectie.scopes; }, omvangKlassen: function () { return regels().selectie.omvang_klassen; } };
})(typeof globalThis !== 'undefined' ? globalThis : this);
