// Het SEAL-niveau volgt automatisch uit de tender: de tendersoort geeft K (hoe lang zonder) en D (gegevens) via de matrix
// K x D v2 (CS.matrix, matrix-regels.js). Formule v3 (CS.sealformule) is alleen nog terugval als CS.matrix ontbreekt.
// De aangeleverde gegevens (hoogste klasse uit de indeling, inclusief kruisbesmetting) mogen de factor gegevens alleen verhogen.
// Geen taalmodel, geen vragen aan de ambtenaar. Het resultaat is een voorstel; de ambtenaar bevestigt het of kiest zelf een niveau.
// Concept, indicatief; niet getoetst door inkoopdeskundige of jurist; geen juridisch advies.
(function (root) {
  var CS = root.CS = root.CS || {};

  function lijst(x) { return Array.isArray(x) ? x : []; }
  function eigen(o, k) { return !!o && Object.prototype.hasOwnProperty.call(o, k); }

  // Groep uit de organisatielijst van de site naar de exacte waarde van de kolom 'soort organisatie' in de yaml.
  // Uitvoeringsorganisaties en agentschappen horen bij het Rijk (bestuurslaag rijk in de organisatielijst).
  var SOORT_ORGANISATIE = {
    ministerie: 'Rijk', uitvoering: 'Rijk', hogecolleges: 'Rijk',
    gemeente: 'Gemeente', openbaarlichaam: 'Gemeente', provincie: 'Provincie', waterschap: 'Waterschap',
    samenwerking: 'Gemeenschappelijke regeling / uitvoeringsorganisatie'
  };

  function kalibratie() { return (CS.sealformuleRegels || {}).kalibratie || null; }
  function soortOrganisatie(groep) { return eigen(SOORT_ORGANISATIE, groep) ? SOORT_ORGANISATIE[groep] : ''; }

  // Invoer voor bereken() uit de kalibratietabel, zoals seal-formule/kalibreer.py die samenstelt (zonder signaalwoorden).
  // gegevensMin: de hoogste gegevensklasse uit de aangeleverde gegevens (verhoogt alleen). null als de tendersoort niet in de tabel staat.
  function kalibratieInvoer(tender, groep, gegevensMin) {
    var k = kalibratie();
    if (!k || !tender || !eigen(k.per_tendersoort, tender)) return null;
    var w = k.per_tendersoort[tender];
    var uit = k.bereik_uit_soort_organisatie, soort = soortOrganisatie(groep);
    var bereik = eigen(uit.exact, soort) ? uit.exact[soort] : uit.standaard;
    var taak = w.taak, tijd = w.tijd;
    if (taak === 4) { bereik = Math.max(bereik, k.taak4_minimum.bereik); tijd = Math.max(tijd, k.taak4_minimum.tijd); }
    var gegevens = typeof gegevensMin === 'number' ? Math.max(w.gegevens, gegevensMin) : w.gegevens;
    return { taak: taak, bereik: bereik, tijd: tijd, vervangtijd: w.vervangtijd, gegevens: gegevens,
      ondergrens: lijst(k.ondergrens_per_tendersoort).indexOf(tender) >= 0 ? 3 : 0, wettelijk_minimum: 0, scope: w.scope };
  }

  function nr(id) { var m = /^seal([0-4])$/.exec(String(id || '')); return m ? Number(m[1]) : null; }

  // Gegevensklasse (0 t/m 4 uit seal-formule.yaml, factoren.gegevens) per soort gegevens van de indeling.
  var KLASSE_PER_SOORT = { openbaar: 0, wettelijk: 1, persoonsgegevens: 2, bijzonder: 3, staatsgeheim: 4 };

  // Hoogste gegevensklasse van de aangeleverde gegevens, met de namen en redenen van de kolommen die dat bepalen.
  // Koppelsleutels (kruisbesmetting, CS.indeling.kruisPlan) tellen mee: ze brengen de kolom op klasse 3 of lager,
  // nooit op 4; klasse 4 komt alleen uit de soort staatsgeheim.
  function gegevensHoogste(state) {
    var uit = { klasse: null, namen: [], redenen: [] };
    function tel(k, klasse, reden) {
      if (klasse == null) return;
      if (uit.klasse == null || klasse > uit.klasse) { uit.klasse = klasse; uit.namen = []; uit.redenen = []; }
      if (klasse !== uit.klasse) return;
      if (k && k.naam && uit.namen.indexOf(k.naam) < 0) uit.namen.push(k.naam);
      if (reden && uit.redenen.indexOf(reden) < 0) uit.redenen.push(reden);
    }
    var kols = lijst(state && state.kolommen).filter(Boolean);
    kols.forEach(function (k) { tel(k, eigen(KLASSE_PER_SOORT, k.soort) ? KLASSE_PER_SOORT[k.soort] : null, ''); });
    var kruis = {};
    try { kruis = CS.indeling.kruisPlan(state) || {}; } catch (e) { kruis = {}; }
    kols.forEach(function (k) {
      var p = kruis[k.id];
      if (p && nr(p.niveau) != null) tel(k, Math.min(3, nr(p.niveau)), lijst(p.redenen)[0] || '');
    });
    return uit;
  }

  // Zonder kalibratie voor de tendersoort: het hoogste niveau dat de indeling aan de gegevens geeft, met de kolommen en redenen daarvan.
  function indelingHoogste(state) {
    var uit = { klasse: null, namen: [], redenen: [] }, comps = [];
    try { comps = lijst(CS.indeling.compartimenten(state)); } catch (e) { comps = []; }
    comps.forEach(function (c) {
      var n = nr(c.niveau);
      if (n == null) return;
      if (uit.klasse == null || n > uit.klasse) { uit.klasse = n; uit.namen = []; uit.redenen = []; }
      if (n !== uit.klasse) return;
      lijst(c.kolommen).forEach(function (e) {
        if (e.kolom && e.kolom.naam) uit.namen.push(e.kolom.naam);
        lijst(e.redenen).forEach(function (t) { if (t && uit.redenen.indexOf(t) < 0) uit.redenen.push(t); });
      });
    });
    return uit;
  }

  function opsomming(namen) {
    return namen.slice(0, 6).join(', ') + (namen.length > 6 ? ' en ' + (namen.length - 6) + ' andere' : '');
  }

  // Soorten gegevens van de kolommen voor de matrix. Koppelsleutels (kruisbesmetting) die de kolom op klasse 3 brengen
  // zonder dat een soort dat al doet, tellen als identificatienummer (D3).
  function matrixDatasoorten(state, g) {
    var uit = [];
    lijst(state && state.kolommen).filter(Boolean).forEach(function (k) {
      if (k.soort && CS.matrix.dVan(k.soort) != null && uit.indexOf(k.soort) < 0) uit.push(k.soort);
    });
    var hoogste = uit.reduce(function (m, x) { return Math.max(m, CS.matrix.dVan(x)); }, 0);
    if (g && g.klasse != null && g.klasse >= 3 && hoogste < 3) uit.push('identificatienummer');
    return uit;
  }

  // { niveau: 0..4 of null, bron: 'matrix' | 'formule' | 'gegevens' | 'geen', redenen: [..], uitkomst, invoer, gegevens }
  // Bij bron 'matrix': niveau is de eis; verder streef, uitleg (gewone taal), twijfel, K, D, bepalend en matrix (het volledige resultaat).
  function voorstel(state) {
    var a = (state && state.aankoop) || {};
    var g = gegevensHoogste(state || {});
    var heeftGegevens = lijst(state && state.kolommen).filter(Boolean).length > 0;
    if (CS.matrix && CS.matrixRegels && (a.tender || heeftGegevens)) {
      var m = CS.matrix.voorstel({ tender: a.tender, datasoorten: matrixDatasoorten(state, g), organisatieGroep: a.organisatieGroep });
      return { niveau: m.eis, streef: m.streef, uitleg: m.uitleg, twijfel: m.twijfel, K: m.K, D: m.D, bepalend: m.bepalend, bron: 'matrix',
        redenen: m.redenen, matrix: m, uitkomst: null, invoer: null, gegevens: g };
    }
    var inv = kalibratieInvoer(a.tender, a.organisatieGroep, g.klasse);
    if (inv && CS.sealformule) {
      var u = null;
      try { u = CS.sealformule.bereken(inv); } catch (e) { u = null; }
      if (u && u.streefniveau != null) {
        var tabel = kalibratieInvoer(a.tender, a.organisatieGroep, null);
        var redenen = [];
        if (u.bepalend.length) redenen.push('Bepaald door: ' + u.bepalend.join(', ') + '.');
        var gezien = {};
        CS.sealformule.DOELEN.forEach(function (d) {
          var n = u.per_doel[d];
          if (n === u.streefniveau && u.redenen[d] && !gezien[u.redenen[d]]) { gezien[u.redenen[d]] = true; redenen.push(d + ': ' + u.redenen[d] + '.'); }
        });
        if (g.klasse != null && g.klasse > tabel.gegevens) {
          redenen.push('Uw gegevens verhogen de factor gegevens van ' + tabel.gegevens + ' naar ' + g.klasse + (g.namen.length ? ', bepaald door ' + opsomming(g.namen) : '') + '.');
          g.redenen.slice(0, 4).forEach(function (t) { redenen.push(t); });
        }
        u.waarschuwingen.forEach(function (t) { redenen.push(t); });
        return { niveau: u.streefniveau, bron: 'formule', redenen: redenen, uitkomst: u, invoer: inv, gegevens: g };
      }
    }
    // Geen kalibratie voor deze tendersoort: het hoogste niveau van de gegevens, zoals de indeling dat bepaalt.
    var h = indelingHoogste(state || {});
    if (h.klasse != null) {
      return { niveau: h.klasse, bron: 'gegevens', uitkomst: null, invoer: null, gegevens: h,
        redenen: h.redenen.slice(0, 8) };
    }
    return { niveau: null, bron: 'geen', redenen: [], uitkomst: null, invoer: null, gegevens: g };
  }

  function zelfVan(state) {
    if (!state.zelf || typeof state.zelf !== 'object') state.zelf = {};
    var z = state.zelf;
    ['niveau', 'voorstel', 'onderbouwing', 'scope', 'omvang', 'tender2'].forEach(function (k) { if (typeof z[k] !== 'string') z[k] = ''; });
    if (!Array.isArray(z.scopes)) z.scopes = z.scope ? [z.scope] : [];
    if (!Array.isArray(z.tenders)) z.tenders = [];
    z.bevestigd = z.bevestigd === true;
    if (!z.afwijking || typeof z.afwijking !== 'object') z.afwijking = null;
    return z;
  }

  // Berekent het voorstel en zet het in state.zelf. Een nieuw voorstel (andere tender of gegevens) vervangt een eerdere bevestiging.
  function zorg(state) {
    var z = zelfVan(state), v = voorstel(state);
    var s = v.niveau == null ? '' : 'seal' + v.niveau;
    if (z.voorstel !== s) { z.voorstel = s; z.niveau = s; z.bevestigd = false; z.afwijking = null; }
    return v;
  }
  // Eén knop: het voorstel bevestigen.
  function bevestig(state) {
    var z = zelfVan(state);
    if (!z.voorstel) return false;
    z.niveau = z.voorstel; z.bevestigd = true;
    return true;
  }
  // Zelf een ander niveau kiezen. Nooit onder seal2; lager dan het voorstel kan alleen met een reden via verlaag().
  // Hoger dan het voorstel mag zonder reden.
  function kies(state, niveauId) {
    var z = zelfVan(state), n = nr(niveauId);
    if (n == null || n < 2) return false;
    var v = nr(z.voorstel);
    if (v != null && n < v) return false;
    z.niveau = niveauId; z.bevestigd = true;
    if (v == null || n >= v) z.afwijking = null;
    return true;
  }
  // Lager dan het voorstel, met reden. soort: 'tender' (past alleen bij deze tender) of 'systeem' (fout in het systeem).
  // De afwijking gaat naar het Kantoor; tot die beslist blijft de status 'bij Kantoor'.
  function verlaag(state, niveauId, reden, soort) {
    var z = zelfVan(state), n = nr(niveauId), v = nr(z.voorstel);
    if (n == null || n < 2 || v == null || n >= v) return false;
    if (typeof reden !== 'string' || !reden.trim()) return false;
    if (soort !== 'tender' && soort !== 'systeem') return false;
    z.afwijking = { van: z.voorstel, naar: niveauId, reden: reden.trim(), soort: soort, status: 'bij Kantoor' };
    z.niveau = niveauId; z.bevestigd = true;
    return true;
  }

  // ---------- invoer voor CS.selectie.selecteer ----------
  function kolommen(state) {
    var uit = [], comps = [];
    try { comps = lijst(CS.sjabloon && CS.sjabloon.compartimenten ? CS.sjabloon.compartimenten(state) : CS.indeling.compartimenten(state)); } catch (e) { comps = []; }
    comps.forEach(function (c) { lijst(c.kolommen).forEach(function (e) { if (e && e.kolom) uit.push(e.kolom); }); });
    return uit;
  }
  function datasoorten(state) {
    var bekend = (CS.selectieregels && CS.selectieregels.selectie.datasoorten) || [], uit = {};
    kolommen(state).forEach(function (k) { if (bekend.indexOf(k.soort) >= 0) uit[k.soort] = true; });
    return Object.keys(uit);
  }
  // Scope en omvang volgen uit wat al bekend is (voorbeeldcasus of de antwoorden bij het aanleveren); is dat er niet, dan
  // wordt niets weggestreept: de eisen blijven staan.
  function selectieInvoer(state, niveauNummer) {
    var z = zelfVan(state), a = (state && state.aankoop) || {}, w = ((state && state.invoer) || {}).waarden || {};
    var tender = z.tenders.length ? z.tenders.slice() : (a.tender && a.tender !== 'anders' ? [a.tender] : []);
    var scope = z.scopes.length ? z.scopes.slice() : [];
    if (!scope.length && typeof w.omvang === 'string' && w.omvang && CS.selectie && eigen(CS.selectie.scopes(), w.omvang)) scope = [w.omvang];
    var omvang = z.omvang || (typeof w.applicaties === 'number' && w.applicaties > 0 ? w.applicaties : undefined);
    return { niveau: niveauNummer, tender: tender.length ? tender : null, scope: scope.length ? scope : undefined, omvang: omvang, datasoorten: datasoorten(state) };
  }
  function selecteer(state) {
    var z = zelfVan(state), n = CS.selectie.niveauVan(z.niveau);
    var r = CS.selectie.selecteer(selectieInvoer(state, n));
    r.niveau = n;
    return r;
  }

  CS.niveau = { SOORT_ORGANISATIE: SOORT_ORGANISATIE, soortOrganisatie: soortOrganisatie, kalibratieInvoer: kalibratieInvoer, gegevensHoogste: gegevensHoogste,
    voorstel: voorstel, zorg: zorg, bevestig: bevestig, kies: kies, verlaag: verlaag, selectieInvoer: selectieInvoer, selecteer: selecteer, kolommen: kolommen, zelfVan: zelfVan };
  if (typeof module !== 'undefined' && module.exports) module.exports = CS.niveau;
})(typeof globalThis !== 'undefined' ? globalThis : this);
