// Het SEAL-niveau volgt automatisch uit de tender: de tendersoort geeft K (hoe lang zonder) en D (gegevens) via de matrix
// K x D v2 (CS.matrix, matrix-regels.js). De aangeleverde gegevens (soorten van de kolommen en koppelsleutels uit de
// kruisbesmetting) kunnen D alleen verhogen.
// Geen taalmodel, geen vragen aan de ambtenaar. Het resultaat is een voorstel; de ambtenaar bevestigt het of kiest zelf een niveau.
// Concept, indicatief; niet getoetst door inkoopdeskundige of jurist; geen juridisch advies.
(function (root) {
  var CS = root.CS = root.CS || {};

  var lijst = CS.hulp.lijst, eigen = CS.hulp.eigen;

  function nr(id) { var m = /^seal([0-4])$/.exec(String(id || '')); return m ? Number(m[1]) : null; }

  // Gegevensklasse (0 t/m 4) per soort gegevens van de indeling.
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

  // { niveau: 0..4 of null, bron: 'matrix' | 'geen', redenen: [..], gegevens }
  // Bij bron 'matrix': niveau is de eis; verder streef, uitleg (gewone taal), twijfel, K, D, bepalend en matrix (het volledige resultaat).
  // Zonder tendersoort en zonder gegevens is er geen voorstel (bron 'geen').
  function voorstel(state) {
    var a = (state && state.aankoop) || {};
    var g = gegevensHoogste(state || {});
    var heeftGegevens = lijst(state && state.kolommen).filter(Boolean).length > 0;
    if (!a.tender && !heeftGegevens) return { niveau: null, bron: 'geen', redenen: [], gegevens: g };
    var m = CS.matrix.voorstel({ tender: a.tender, datasoorten: matrixDatasoorten(state, g), organisatieGroep: a.organisatieGroep });
    return { niveau: m.eis, streef: m.streef, uitleg: m.uitleg, twijfel: m.twijfel, K: m.K, D: m.D, bepalend: m.bepalend, bron: 'matrix',
      redenen: m.redenen, matrix: m, gegevens: g };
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

  CS.niveau = { gegevensHoogste: gegevensHoogste, voorstel: voorstel, zorg: zorg, bevestig: bevestig, kies: kies, verlaag: verlaag, selectieInvoer: selectieInvoer, selecteer: selecteer, kolommen: kolommen, zelfVan: zelfVan };
  if (typeof module !== 'undefined' && module.exports) module.exports = CS.niveau;
})(typeof globalThis !== 'undefined' ? globalThis : this);
