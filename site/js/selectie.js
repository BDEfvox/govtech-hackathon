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

  // ---------- export (puur: geen DOM, geen netwerk) ----------
  var KOLOMMEN = ['id', 'eis', 'bron', 'regel', 'reden', 'vorm', 'letop'];

  // Rijen van de eisenset: eerst de gekozen eisen (regel 'gekozen'), dan alle afvallers met hun regel en reden.
  // Een ingevulde onderbouwing (waarom lager dan het voorstel) komt als laatste rij mee.
  function exportRijen(r, opties) {
    opties = opties || {};
    var bron = {};
    var vorm = {}, letop = {};
    (CS.selectieregels && CS.selectieregels.eisen || []).forEach(function (e) { bron[e.id] = e.bron || ''; vorm[e.id] = e.vorm || ''; letop[e.id] = e.letop || ''; });
    var rijen = [];
    ((r && r.gekozen) || []).forEach(function (e) {
      rijen.push({ id: e.id, eis: e.titel, bron: e.bron || bron[e.id] || '', regel: 'gekozen', reden: e.reden || '', vorm: vorm[e.id] || '', letop: letop[e.id] || '' });
    });
    ((r && r.afvallers) || []).forEach(function (a) {
      rijen.push({ id: a.id, eis: a.titel, bron: bron[a.id] || '', regel: a.regel, reden: a.reden || '', vorm: vorm[a.id] || '', letop: letop[a.id] || '' });
    });
    var ond = String(opties.onderbouwing == null ? '' : opties.onderbouwing).trim();
    if (ond) rijen.push({ id: 'ONDERBOUWING', eis: 'Onderbouwing gekozen niveau', bron: '', regel: 'onderbouwing', reden: ond, vorm: '', letop: '' });
    return rijen;
  }

  function csvVeld(x) {
    var t = x == null ? '' : String(x);
    return /[";,\r\n]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t;
  }
  function exportCsv(r, opties) {
    var regels = [KOLOMMEN.join(',')];
    exportRijen(r, opties).forEach(function (x) { regels.push(KOLOMMEN.map(function (k) { return csvVeld(x[k]); }).join(',')); });
    return regels.join('\r\n') + '\r\n';
  }
  function exportJson(r, opties) {
    opties = opties || {};
    var rijen = exportRijen(r, opties).filter(function (x) { return x.id !== 'ONDERBOUWING'; });
    var ond = String(opties.onderbouwing == null ? '' : opties.onderbouwing).trim();
    var uit = {
      niveau: r && r.niveau != null ? r.niveau : null,
      voorstel: opties.voorstel == null ? null : opties.voorstel,
      onderbouwing: ond,
      aantallen: { gekozen: ((r && r.gekozen) || []).length, afvallers: ((r && r.afvallers) || []).length },
      eisen: rijen
    };
    if (opties.formule) uit.formule = opties.formule;
    return JSON.stringify(uit, null, 2);
  }

  // SVB-maatregelen op een niveau (cumulatief: 28 op SEAL-2, 72 op SEAL-3, 113 op SEAL-4), uitgesplitst per bestemming.
  function svbPerBestemming(maatregelen, niveau) {
    var uit = { totaal: 0, perBestemming: {} };
    (maatregelen || []).forEach(function (m) {
      var ns = lijst(m.niveaus).map(function (n) { return Number(String(n).replace('seal', '')); });
      if (!ns.length || Math.min.apply(null, ns) > niveau) return;
      var b = m.bestemming || 'onbekend';
      uit.perBestemming[b] = (uit.perBestemming[b] || 0) + 1; uit.totaal++;
    });
    return uit;
  }

  CS.selectie = { exportRijen: exportRijen, exportCsv: exportCsv, exportJson: exportJson, svbPerBestemming: svbPerBestemming, selecteer: selecteer, niveauVan: niveauVan, svbIds: svbIds, svbAantal: svbAantal, PROFIEL: PROFIEL,
    scopes: function () { return regels().selectie.scopes; }, omvangKlassen: function () { return regels().selectie.omvang_klassen; } };
})(typeof globalThis !== 'undefined' ? globalThis : this);
