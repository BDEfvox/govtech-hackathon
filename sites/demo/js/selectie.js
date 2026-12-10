(function (root) {
  var CS = root.CS = root.CS || {};

  // Selectie van eisen op niveau, tendersoort en scope. Deterministisch; geen taalmodel.
  // Zelfde regels en zelfde volgorde als contracten/regels/selecteer.py, op de regels uit js/selectieregels.js.
  //
  // CS.selectie.selecteer({ niveau: 0..4, tender: 'ict-saas' of ['..'], scope: 'saas' of ['saas'],
  //   omvang: aantal applicaties of 'klein' | 'middel' | 'groot', datasoorten: ['openbaar'],
  //   veldgroepen: [...], voorwaarden: { nis2: false }, voorwaarden_motivering: {}, gebruikers_natuurlijke_personen: true,
  //   geen_persoonsgegevens_motivering: '', toegang_leverancier: 'geen'|'onbekend', toegang_bevestiging: '', applicaties_totaal_inkoop: n })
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
    // R-DATASOORT-STANDAARD: gebruik door personen, logs en telemetrie zijn persoonsgegevens, ook als "openbaar" is gekozen.
    if (inv.gebruikers_natuurlijke_personen !== false || !inv.geen_persoonsgegevens_motivering) d.persoonsgegevens = true;
    if (!Object.keys(d).length) d.openbaar = true;
    return d;
  }

  // R-KERN: { eis-id: reden } voor alle kern-eisen (lijst, hoofdstuk of trefwoord in id, min uitzonderingen).
  function kernEisen(r) {
    var k = r.selectie.kern, uit = k.uitzonderingen || {}, res = {};
    r.eisen.forEach(function (e) {
      var i = e.id, w;
      if (Object.prototype.hasOwnProperty.call(k.eisen, i)) { res[i] = k.eisen[i]; return; }
      if (Object.prototype.hasOwnProperty.call(uit, i)) return;
      if (Object.prototype.hasOwnProperty.call(k.hoofdstukken || {}, e.hoofdstuk)) { res[i] = k.hoofdstukken[e.hoofdstuk]; return; }
      var tw = k.id_trefwoorden || {};
      for (w in tw) { if (Object.prototype.hasOwnProperty.call(tw, w) && i.indexOf(w) >= 0) { res[i] = tw[w]; return; } }
    });
    return res;
  }

  // R-SCOPE-FEITELIJK: alleen een expliciete, onderbouwde verklaring dat de leverancier geen toegang heeft.
  function toegangBevestigd(inv) {
    return inv.toegang_leverancier === 'geen' && !!String(inv.toegang_bevestiging || '').trim();
  }

  // Vorm in de aanbesteding. Een geschiktheidseis die de markt kan beperken is op SEAL-3/4 alleen een knock-out met motivering.
  function vormvelden(e, niveau) {
    var vorm = e.vorm, opm = '';
    if (vorm === 'geschiktheid' && e.letop === 'kan-markt-beperken' && niveau >= 3 && !e.motivering_knockout) {
      vorm = 'pve'; opm = 'Geen knock-out: geschiktheidseis die de markt kan beperken heeft op SEAL-3/4 een motiveringszin nodig; opgenomen als programma-van-eisen-eis.';
    }
    return { vorm: vorm, verband: e.verband, letop: e.letop, opmerking: opm || e.motivering_knockout || '' };
  }
  function samen(a, b) { Object.keys(b).forEach(function (k) { a[k] = b[k]; }); return a; }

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
    // Splitsing telt als een inkoop: het grootste van applicaties en applicaties_totaal_inkoop bepaalt de klasse.
    var nApp = Math.max(applicatiesVan(inv.omvang, r) || 0, Number(inv.applicaties_totaal_inkoop) || 0) || null, klasse = omvangklasse(nApp, r);
    var rang = {};
    Object.keys(sel.omvang_klassen).forEach(function (k) { rang[k] = sel.omvang_klassen[k].vanaf_applicaties; });
    var kern = kernEisen(r), bevestigd = toegangBevestigd(inv);
    var gevoelig = raakt(ds, sel.omvang_nooit_bij_datasoorten);
    var motivering = inv.voorwaarden_motivering || {};
    var gekozen = [], afvallers = [];

    function af(e, regel, groep, reden, zichtbaar) {
      afvallers.push({ id: e.id, titel: e.titel, regel: regel, groep: groep, reden: reden, zichtbaar: zichtbaar !== false,
        kern: Object.prototype.hasOwnProperty.call(kern, e.id) });
    }

    eisen.forEach(function (e) {
      var lo = Math.min.apply(null, e.niveaus), hi = Math.max.apply(null, e.niveaus);
      if (e.niveaus.indexOf(niveau) < 0) {
        if (niveau < lo) af(e, 'R-NIVEAU', 'hoger-niveau', 'Geldt pas vanaf SEAL-' + lo + ': ' + e.afvalreden_niveau);
        else if (niveau > hi) af(e, 'R-NIVEAU', 'vervangen', 'Op SEAL-' + niveau + ' vervangen door een strengere variant van deze eis (geldt t/m SEAL-' + hi + ').');
        else af(e, 'R-NIVEAU', 'hoger-niveau', e.afvalreden_niveau);
        return;
      }
      if (Object.prototype.hasOwnProperty.call(kern, e.id)) {
        gekozen.push(samen({ id: e.id, titel: e.titel, soort: e.soort, wettelijk_altijd: e.wettelijk.altijd, voorwaarde: e.wettelijk.voorwaarde,
          open_vraag: null, reden: e.reden, bron: e.bron, kern: true, kern_reden: kern[e.id] }, vormvelden(e, niveau)));
        return;
      }
      if (e.tendersoorten && e.tendersoorten.length && !raakt(tenders, e.tendersoorten)) {
        af(e, 'R-TENDER', 'andere-tendersoort', e.afvalreden_tender, false);
        return;
      }
      var w = e.wettelijk, openVraag = null;
      if (!w.altijd) {
        var g = groepVan[e.id];
        if (g && Object.keys(omvang).length && !raakt(omvang, g.geldtVoor)) {
          if (g.vereist_toegang_bevestiging && !bevestigd) {
            openVraag = 'scope-toegang';   // R-SCOPE-FEITELIJK: eis blijft staan tot toegang aantoonbaar nee is
          } else {
            af(e, 'R-SCOPE', 'scope', vul(g.reden, { scope: gesorteerd(omvang).join(', ') }));
            return;
          }
        }
        var og = omvangVan[e.id];
        if (og && klasse && !gevoelig && rang[klasse] < rang[og.minimaal]) {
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
            if (!stel[c] && !String(motivering[c] || '').trim()) {
              openVraag = openVraag || c;   // "nee" zonder motivering: eis blijft staan
            } else if (!stel[c]) {
              af(e, 'R-VOORWAARDE', 'voorwaarde', 'Vervalt: voorwaarde "' + c + '" is beantwoord met nee. ' + w.voorwaardetekst);
              return;
            }
          } else {
            openVraag = openVraag || c;
          }
        }
      }
      gekozen.push(samen({ id: e.id, titel: e.titel, soort: e.soort, wettelijk_altijd: w.altijd, voorwaarde: w.voorwaarde,
        open_vraag: openVraag, reden: e.reden, bron: e.bron, kern: false, kern_reden: null }, vormvelden(e, niveau)));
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
  var KOLOMMEN = ['id', 'eis', 'bron', 'regel', 'reden', 'vorm', 'letop', 'kern', 'opmerking'];

  // Rijen van de eisenset: eerst de gekozen eisen (regel 'gekozen'), dan alle afvallers met hun regel en reden.
  // Een ingevulde onderbouwing (waarom lager dan het voorstel) komt als laatste rij mee.
  // Een eis die de ambtenaar via het Kantoor heeft weggehaald (opties.kantoor = de wachtrij) geldt niet meer: hij gaat van gekozen naar
  // afvallers, met regel 'weggehaald' en de keuze plus toelichting als reden. De wettelijke ondergrens blijft staan.
  function metKantoor(r, opties) {
    var weg = {};
    (Array.isArray(opties && opties.kantoor) ? opties.kantoor : []).forEach(function (x) {
      if (x && x.soort === 'weghalen' && x.eisId) weg[x.eisId] = x;
    });
    var gekozen = [], afvallers = ((r && r.afvallers) || []).slice();
    ((r && r.gekozen) || []).forEach(function (e) {
      var x = weg[e.id];
      if (!x || e.wettelijk_altijd) { gekozen.push(e); return; }
      afvallers.push({ id: e.id, titel: e.titel, regel: 'weggehaald', groep: '', zichtbaar: true, kern: !!e.kern,
        reden: [x.keuzeTekst, x.toelichting].filter(Boolean).join(': ') });
    });
    return { gekozen: gekozen, afvallers: afvallers };
  }
  function exportRijen(r, opties) {
    opties = opties || {};
    r = r ? Object.assign({}, r, metKantoor(r, opties)) : r;
    var bron = {};
    var vorm = {}, letop = {};
    (CS.selectieregels && CS.selectieregels.eisen || []).forEach(function (e) { bron[e.id] = e.bron || ''; vorm[e.id] = e.vorm || ''; letop[e.id] = e.letop || ''; });
    var rijen = [];
    ((r && r.gekozen) || []).forEach(function (e) {
      rijen.push({ id: e.id, eis: e.titel, bron: e.bron || bron[e.id] || '', regel: 'gekozen', reden: e.reden || '', vorm: e.vorm || vorm[e.id] || '', letop: e.letop || letop[e.id] || '', kern: !!e.kern, opmerking: e.opmerking || '' });
    });
    ((r && r.afvallers) || []).forEach(function (a) {
      rijen.push({ id: a.id, eis: a.titel, bron: bron[a.id] || '', regel: a.regel, reden: a.reden || '', vorm: vorm[a.id] || '', letop: letop[a.id] || '', kern: !!a.kern, opmerking: '' });
    });
    var ond = String(opties.onderbouwing == null ? '' : opties.onderbouwing).trim();
    if (ond) rijen.push({ id: 'ONDERBOUWING', eis: 'Onderbouwing gekozen niveau', bron: '', regel: 'onderbouwing', reden: ond, vorm: '', letop: '', kern: '', opmerking: '' });
    return rijen;
  }

  function csvVeld(x) {
    var t = x == null ? '' : String(x);
    // Een cel die met = + - @ tab of CR begint, leest een rekenblad als formule; de apostrof voorkomt dat.
    if (/^[=+\-@\t\r]/.test(t)) t = "'" + t;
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
    var kr = metKantoor(r, opties);
    var uit = {
      niveau: r && r.niveau != null ? r.niveau : null,
      voorstel: opties.voorstel == null ? null : opties.voorstel,
      onderbouwing: ond,
      richtlijnen: String(opties.richtlijnen == null ? '' : opties.richtlijnen).trim(),
      aantallen: { gekozen: kr.gekozen.length, afvallers: kr.afvallers.length },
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
