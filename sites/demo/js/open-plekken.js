// Open plekken invullen uit bronnen: paneel op het resultaatscherm, gekoppeld aan Ons systeem (systeem/CONTRACT.md, "Meetbaar").
// Het taalmodel stelt per open plek een waarde voor met een letterlijk citaat; Metis geeft een kans en vlaggen.
// De ambtenaar beslist. Alleen een goedgekeurde waarde vervangt de standaardwaarde in de contracttekst.
// Geen sleutel in de browser: die staat alleen op de server. Geport uit sites/wizard/js/ons-systeem.js.
(function (root) {
  var CS = root.CS = root.CS || {};
  var API_STANDAARD = 'https://ons-systeem.goals-app.workers.dev';
  var LEVERING = { saas: 'Software als dienst (SaaS)', paas: 'Platform als dienst (PaaS)', iaas: 'Infrastructuur als dienst (IaaS)',
    hosting: 'Hosting van eigen software', 'on-premise': 'Op eigen servers (on-premise)', maatwerk: 'Maatwerk' };
  var LEVERING_UIT_TENDER = { 'ict-saas': 'saas', 'ict-maatwerk': 'maatwerk', 'ict-datacenter': 'hosting' };
  var LAGEN = { gemeente: 'Gemeente', provincie: 'Provincie', waterschap: 'Waterschap', rijk: 'Rijk' };
  var VLAGGEN = {
    'past-twijfel': 'Twijfel of de waarde past', 'alternatief-past-beter': 'Een alternatief past mogelijk beter', 'wisselvallig': 'Metis is wisselvallig',
    'niet-toetsbaar': 'Mogelijk niet toetsbaar', 'maas': 'Mogelijke maas', 'uitsluiting': 'Sluit mogelijk partijen uit', 'mogelijk-niet-relevant': 'Mogelijk niet relevant'
  };
  var CLAUSULE_KANSEN = [['toetsbaar', 'toetsbaar'], ['maas', 'maas'], ['uitsluiting', 'sluit partijen uit'], ['relevant', 'relevant']];
  var STANDAARD_LABEL = 'standaardwaarde zonder bron';
  var PLEK = /\[(?:INVULLEN|CONTROLEREN)(?::\s*[^\]]*)?\]/g;

  function lijst(x) { return Array.isArray(x) ? x : []; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }
  function er() { return CS.eisenRapport; }
  function aankoop(state) { return (state && state.aankoop) || {}; }
  function opslag(state) {
    var o = state.openPlekken;
    if (!o || typeof o !== 'object') o = state.openPlekken = {};
    if (!o.oordelen) o.oordelen = {};
    if (!o.keuzes) o.keuzes = {};
    return o;
  }
  // Waarbij een run hoort. Verandert dit, dan gaan de waarden niet meer in de tekst.
  function afdruk(state, niveau) {
    var a = aankoop(state), k = keuzesUit(state, (state.openPlekken && state.openPlekken.keuzes) || {});
    return [a.organisatie || '', a.naam || '', a.tender || '', 'SEAL-' + niveau,
      k.bestuurslaag, k.leveringsmodel, k.persoonsgegevens, soorten(state).slice().sort().join(',')].join('|');
  }
  function huidigNiveau(state) {
    var e = CS.tenderNiveau && CS.tenderNiveau.effectief(state);
    return e ? e.niveau : null;
  }
  function runGeldig(state) {
    var o = state && state.openPlekken;
    return !!(o && o.run && o.run.afdruk === afdruk(state, huidigNiveau(state)));
  }

  /* ---------------- de aanvraag voor POST /api/meetbaar ---------------- */
  function soorten(state) { return CS.tenderNiveau ? lijst(CS.tenderNiveau.soorten(state)) : []; }
  function persoonsgegevensUitData(state) { return soorten(state).some(function (s) { return s === 'persoonsgegevens' || s === 'bijzonder'; }); }
  function bestuurslaag(state) {
    var a = aankoop(state), b = a.bestuurslaag || { ministerie: 'rijk', gemeente: 'gemeente', provincie: 'provincie', waterschap: 'waterschap' }[a.organisatieGroep];
    return LAGEN[b] ? b : '';
  }
  function keuzesVan(state) { return keuzesUit(state, opslag(state).keuzes); }
  function keuzesUit(state, k) {
    return {
      bestuurslaag: k.bestuurslaag || bestuurslaag(state),
      leveringsmodel: k.leveringsmodel || LEVERING_UIT_TENDER[aankoop(state).tender] || '',
      persoonsgegevens: persoonsgegevensUitData(state) ? 'ja' : (k.persoonsgegevens || '')
    };
  }
  function ontbreekt(state) {
    var k = keuzesVan(state), namen = { bestuurslaag: 'de bestuurslaag', leveringsmodel: 'het leveringsmodel', persoonsgegevens: 'of er persoonsgegevens zijn' };
    return Object.keys(namen).filter(function (n) { return !k[n]; }).map(function (n) { return namen[n]; });
  }
  function aanvraag(state) {
    var s = er().selectie(state), a = aankoop(state), k = keuzesVan(state);
    var bekend = {}; lijst((CS.selectieregels || {}).eisen).forEach(function (e) { bekend[e.id] = true; });
    var gekozen = s.eisen.map(function (e) { return e.id; }).filter(function (id) { return bekend[id]; }); // eigen eisen kent de server niet
    var datasoorten = soorten(state).filter(function (d) { return ['openbaar', 'wettelijk', 'persoonsgegevens', 'bijzonder', 'staatsgeheim'].indexOf(d) >= 0; });
    if (k.persoonsgegevens === 'ja' && !persoonsgegevensUitData(state)) datasoorten.push('persoonsgegevens');
    var tender = a.tender && a.tender !== 'anders' ? a.tender : '';
    var naam = String(a.naam || tender || 'Uitbesteding').replace(/^Voorbeeld:\s*/, '').slice(0, 200);
    var func = { leveringsmodel: k.leveringsmodel, persoonsgegevens: k.persoonsgegevens === 'ja', gegevenssoorten: datasoorten };
    if (tender) func.tendersoort = tender;
    if (['kritiek', 'kern', 'ondersteunend'].indexOf(a.kritikaliteit) >= 0) func.kritikaliteit = a.kritikaliteit;
    var herkomst = s.niveau.afwijkt ? 'Door de ambtenaar gekozen (' + s.niveau.wie + '), voorstel was SEAL-' + s.niveau.voorgesteld + '. ' + s.niveau.reden
      : 'Voorstel uit de vaste regels van de demo (matrix K×D versie 2).';
    return {
      casus: {
        naam: naam, organisatie: String(a.organisatie || '').slice(0, 200), bestuurslaag: k.bestuurslaag, func: func,
        selectie: { niveau: s.niveau.eis, niveauHerkomst: herkomst.slice(0, 1000), tendersoort: tender || null,
          scope: { omvang: a.scope ? [a.scope] : [], schaal: {}, veldgroepen: [], datasoorten: datasoorten, voorwaarden: {} } }
      },
      gekozen: gekozen
    };
  }

  // Alleen bewaren wat het paneel en de tekst nodig hebben (de state gaat in de opslag van de browser).
  function kandidaat(k) {
    var b = k.bron || null;
    return { waarde: k.waarde, citaat: k.citaat || '', toelichting: k.toelichting || '', label: k.label || '',
      bron: b ? { titel: b.titel || b.bronId, plaats: b.plaats || '', url: b.url || '' } : null,
      citaatInBron: !!(k.controles && k.controles.citaatInBron), waardeInCitaat: !(k.controles && k.controles.waardeInCitaat === false),
      kans: k.metis && typeof k.metis.kans === 'number' ? k.metis.kans : null };
  }
  function getal(x) { return Number(x) || 0; }
  function slank(uit) {
    return {
      id: uit.id, mock: !!uit.mock,
      voorstellen: lijst(uit.voorstellen).map(function (v) {
        var s = v.signalen || {}, x = kandidaat(v);
        x.id = v.id; x.naam = v.naam; x.status = v.status; x.geenMetis = s.bron === 'niet-gedraaid' ? (s.reden || 'geen reden opgegeven') : '';
        x.vlaggen = lijst(s.vlaggen).map(function (f) { return { code: f.code, uitleg: f.uitleg || '' }; });
        x.alternatieven = lijst(v.alternatieven).map(kandidaat);
        x.gebruiktIn = lijst(v.gebruiktIn).map(function (g) { return { clausuleId: g.clausuleId, plekNr: g.plekNr }; });
        return x;
      }),
      clausules: lijst(uit.clausules).map(function (c) {
        var s = c.signalen || {};
        return { id: c.id, titel: c.titel, tekst: lijst(c.openPlekken).length ? c.tekst : [],
          openPlekken: lijst(c.openPlekken).map(function (p) { return { nr: p.nr, lid: p.lid, start: p.start, label: p.label, status: p.status, waarde: p.waarde, eenheid: p.eenheid || null, voorstelId: p.voorstelId || null }; }),
          gecontroleerd: s.bron === 'metis', vlaggen: lijst(s.vlaggen).map(function (f) { return { code: f.code, kans: f.kans, uitleg: f.uitleg || '' }; }), kansen: c.metis || null };
      }),
      voortgang: uit.metisVoortgang ? { gedaan: getal(uit.metisVoortgang.gedaan), totaal: getal(uit.metisVoortgang.totaal), klaar: !!uit.metisVoortgang.klaar } : null,
      fouten: { chat: getal(uit.ai && uit.ai.fouten), metis: getal(uit.metis && uit.metis.fouten) + getal(uit.metisClausules && uit.metisClausules.fouten) }
    };
  }

  /* ---------------- van oordeel naar tekst ---------------- */
  var EENHEID = { '%': '%', procent: '%', uur: 'uur', uren: 'uur', minuut: 'minuut', minuten: 'minuut', werkdag: 'werkdag', werkdagen: 'werkdag', dag: 'dag', dagen: 'dag', week: 'week', weken: 'week', maand: 'maand', maanden: 'maand', jaar: 'jaar', keer: 'keer' };
  var MEERVOUD = { uur: 'uur', minuut: 'minuten', werkdag: 'werkdagen', dag: 'dagen', week: 'weken', maand: 'maanden', jaar: 'jaar', keer: 'keer' };
  // Een zelf gekozen waarde in de vorm van de open plek; null als de eenheid niet past (zoals invulling() in systeem/src/meetregels.js).
  function invullen(waarde, eenheid) {
    var w = String(waarde == null ? '' : waarde).trim();
    if (!w) return null;
    var toe = eenheid && eenheid.eenheden;
    var m = /^(\d+(?:[.,]\d+)?)\s*(%|[a-z]+)?$/i.exec(w), e = m && m[2] ? EENHEID[m[2].toLowerCase()] : '';
    if (eenheid && eenheid.vorm === 'getal') return m && (!m[2] || (toe && toe.indexOf(e) >= 0)) ? m[1] : null;
    if (!m || !toe) return w;
    if (m[2]) return !e || toe.indexOf(e) >= 0 || !toe.some(function (t) { return MEERVOUD[t] || t === '%'; }) ? w : null;
    if (toe.length !== 1) return w;
    return toe[0] === '%' ? m[1] + '%' : MEERVOUD[toe[0]] ? m[1] + ' ' + MEERVOUD[toe[0]] : w;
  }
  function tekstVoorPlek(oordeel, plek) {
    if (oordeel.status === 'akkoord') return plek.status === 'voorgesteld' && plek.waarde ? String(plek.waarde) : null;
    if (oordeel.status === 'andere-waarde') return invullen(oordeel.waarde, plek.eenheid);
    return null;
  }
  // Bij welke plaats in de demotekst hoort deze open plek? -1 als dat niet zeker is.
  function plaatsIn(demoLid, clausule, plek) {
    var server = lijst(clausule.tekst)[plek.lid];
    var norm = function (t) { return String(t).replace(PLEK, '[§]'); };
    if (typeof demoLid !== 'string' || typeof server !== 'string' || norm(demoLid) !== norm(server)) return -1;
    var nr = (server.slice(0, plek.start).match(PLEK) || []).length, re = new RegExp(PLEK.source, 'g'), m, i = 0;
    while ((m = re.exec(demoLid))) { if (i++ === nr) return m.index; }
    return -1;
  }
  // Alle goedgekeurde waarden per open plek van de gekozen eisen: { eisId, lid, positie, waarde, oordeel, ... }.
  function waarden(state, eisen) {
    if (!runGeldig(state)) return [];
    var o = state.openPlekken, run = o.run, perId = {};
    eisen = eisen || (er().selectie(state) || {}).eisen;
    lijst(eisen).forEach(function (e) { perId[e.id] = e; });
    var voorstel = {}; run.voorstellen.forEach(function (v) { voorstel[v.id] = v; });
    var uit = [];
    run.clausules.forEach(function (c) {
      var e = perId[c.id];
      if (!e) return;
      c.openPlekken.forEach(function (p) {
        var oo = p.voorstelId && o.oordelen[p.voorstelId];
        if (!oo || oo.status === 'afgewezen') return;
        var tekst = tekstVoorPlek(oo, p);
        var positie = tekst == null ? -1 : plaatsIn(lijst(e.tekst)[p.lid], c, p);
        var v = voorstel[p.voorstelId] || {};
        uit.push({ eisId: c.id, titel: e.titel || c.titel, lid: p.lid, positie: positie, waarde: tekst == null ? oo.waarde : tekst, naam: v.naam || p.label,
          bron: oo.bron || null, door: oo.door, reden: oo.reden || '', status: oo.status,
          waarom: tekst == null ? 'de eenheid past niet bij deze open plek' : positie < 0 ? 'de tekst van het artikel is anders dan op de server' : '' });
      });
    });
    return uit;
  }
  // Zet markeringen om de gekozen plekken, laat de demo gewoon invullen en haal de uitkomst er weer uit.
  function gemarkeerd(ruw, posities, state, v, vulIn) {
    var t = String(ruw), re = new RegExp(PLEK.source, 'y');
    posities.map(function (p, n) { return { p: p, n: n }; }).sort(function (a, b) { return b.p - a.p; }).forEach(function (x) {
      re.lastIndex = x.p;
      var m = re.exec(t);
      if (!m) return;
      var start = t.slice(0, x.p).slice(-5) === 'SEAL-' ? x.p - 5 : x.p, eind = x.p + m[0].length;
      t = t.slice(0, start) + '\u0001' + x.n + '\u0001' + t.slice(start, eind) + '\u0002' + t.slice(eind);
    });
    return vulIn(t, state, v);
  }
  var MERK = /\u0001(\d+)\u0001([\s\S]*?)\u0002/g;
  // Haak in de tekstvervanging van eisenrapport.js: één lid van een eis.
  function vul(e, lid, ruw, state, v, vulIn) {
    var hier = runGeldig(state) ? waarden(state, [e]).filter(function (w) { return w.lid === lid && w.positie >= 0; }) : [];
    if (!hier.length) return vulIn(ruw, state, v);
    return gemarkeerd(ruw, hier.map(function (w) { return w.positie; }), state, v, vulIn).replace(MERK, function (m, n, standaard) {
      var w = String(hier[Number(n)].waarde);
      if (standaard.indexOf('SEAL-') !== 0) return w;
      return w.indexOf('SEAL-') === 0 ? w : 'SEAL-' + w;
    });
  }

  function bronLink(b) {
    if (!b) return '';
    var t = esc(b.titel) + (b.plaats ? ', ' + esc(b.plaats) : '');
    return /^https?:\/\//i.test(b.url || '') ? '<a href="' + esc(b.url) + '" target="_blank" rel="noopener">' + t + '</a>' : t;
  }
  function herkomstHtml(w) {
    if (w.bron) return 'bron: ' + bronLink(w.bron) + '; ' + (w.status === 'akkoord' ? 'goedgekeurd' : 'alternatief gekozen') + ' door ' + esc(w.door);
    return 'eigen waarde van ' + esc(w.door) + ', zonder bron' + (w.reden ? ' (reden: ' + esc(w.reden) + ')' : '');
  }
  // Korte bronvermelding onder een artikel (scherm, print en Word).
  function bronHtml(state, e) {
    var hier = waarden(state, [e]).filter(function (w) { return w.positie >= 0; });
    if (!hier.length) return '';
    var gezien = {}, regels = hier.map(function (w) { return '„' + esc(w.waarde) + '” (' + herkomstHtml(w) + ')'; })
      .filter(function (r) { if (gezien[r]) return false; gezien[r] = true; return true; });
    return '<p class="r-klein op-bron">Waarde uit bronnen: ' + regels.join('; ') + '. Andere vooraf ingevulde waarden in dit artikel zijn een ' + STANDAARD_LABEL + '.</p>';
  }
  // Bijlage voor goedgekeurde waarden die niet betrouwbaar in de tekst te zetten zijn.
  function bijlageHtml(state, eisen) {
    var los = waarden(state, eisen).filter(function (w) { return w.positie < 0; });
    if (!los.length) return '';
    return '<h3>Bijlage: waarden uit bronnen</h3><p class="r-klein">Goedgekeurd, maar niet automatisch in de artikeltekst gezet. Neem ze zelf over.</p>' +
      '<table class="r-tabel r-rijen"><tr><th>Artikel</th><th>Open plek</th><th>Waarde</th><th>Herkomst</th></tr>' +
      los.map(function (w) {
        return '<tr><td>' + esc(w.titel) + '</td><td>' + esc(w.naam) + '</td><td>' + esc(w.waarde) + '</td><td>' + herkomstHtml(w) + ' (' + esc(w.waarom) + ')</td></tr>';
      }).join('') + '</table>';
  }

  /* ---------------- verbinding ---------------- */
  function apiBasis() {
    var m = /[?&]api=([^&#]+)/.exec((root.location && root.location.search) || ''), u = '';
    try { u = m ? decodeURIComponent(m[1]) : ''; } catch (e) { u = ''; }
    return (/^https?:\/\//i.test(u) ? u : API_STANDAARD).replace(/\/+$/, '');
  }
  function fout(tekst, onbereikbaar) { var e = new Error(tekst); e.onbereikbaar = !!onbereikbaar; return e; }
  var TIMEOUT_MS = 180000; // een live run mag lang duren; CS.openPlekken.timeoutMs gaat voor (tests)
  function vraag(basis, pad, body) {
    if (typeof root.fetch !== 'function') return Promise.reject(fout('deze browser kan geen verbinding maken', true));
    var opties = { method: 'POST', headers: {} };
    if (body !== undefined) { opties.headers['content-type'] = 'application/json'; opties.body = JSON.stringify(body); }
    var stop = typeof AbortController === 'function' ? new AbortController() : null, grens = (CS.openPlekken && CS.openPlekken.timeoutMs) || TIMEOUT_MS;
    var klok = stop ? setTimeout(function () { stop.abort(); }, grens) : null;
    if (stop) opties.signal = stop.signal;
    return Promise.resolve().then(function () { return root.fetch(basis + pad, opties); }).then(function (r) {
      return r.text().then(function (t) {
        var d = null;
        try { d = t ? JSON.parse(t) : null; } catch (e) { /* geen JSON */ }
        if (r.ok && d) return d;
        // 401/403/404: de dienst draait zonder dit onderdeel (bv. net een andere versie); dan wel de opname aanbieden.
        var zonderOnderdeel = r.status === 401 || r.status === 403 || r.status === 404;
        var reden = r.status === 404 ? 'de online dienst kent dit onderdeel nu niet' : r.status === 401 || r.status === 403 ? 'de online dienst vraagt nu om aanmelding' : (d && d.fout) || 'de server gaf status ' + r.status;
        var f = fout(reden + (d && d.fout || zonderOnderdeel ? ' (status ' + r.status + ')' : ''), r.ok || r.status >= 500 || zonderOnderdeel);
        f.code = r.status === 429 ? 'te_veel_verzoeken' : d && d.code;
        throw f;
      });
    }, function (e) { throw fout('geen verbinding met ' + basis + (e && e.message ? ' (' + e.message + ')' : ''), true); })
      .then(function (d) { clearTimeout(klok); return d; }, function (e) {
        clearTimeout(klok);
        if (stop && stop.signal.aborted) throw fout('geen antwoord van ' + basis + ' binnen ' + Math.ceil(grens / 1000) + ' seconden', true);
        throw e;
      });
  }
  function foutTekst(e) {
    if (e && e.code === 'te_veel_verzoeken') return 'Niet gelukt: te veel verzoeken, de server neemt nu geen nieuwe aan. Probeer het later opnieuw: ' + e.message;
    return (e && e.onbereikbaar ? 'Live AI niet bereikbaar: ' : 'Niet gelukt: ') + ((e && e.message) || 'onbekende fout');
  }

  /* ---------------- verzoeken ---------------- */
  // De live server kan een oudere eisenbibliotheek hebben. Hij weigert dan vóór elke AI-aanroep (400 onbekende_clausule):
  // die eisen weglaten, opnieuw vragen en ze in het paneel noemen. Andere fouten worden nooit herhaald.
  function stuur(basis, body, weg) {
    return vraag(basis, '/api/meetbaar', body).catch(function (e) {
      var m = e && e.code === 'onbekende_clausule' && /^Onbekende clausule: (.+?)(?: \(en nog \d+\))?\. /.exec(e.message);
      var ids = m ? m[1].split(', ') : [];
      var over = body.gekozen.filter(function (id) { return ids.indexOf(id) < 0; });
      if (!over.length || over.length === body.gekozen.length) throw e;
      ids.forEach(function (id) { weg.push(id); });
      body.gekozen = over;
      return stuur(basis, body, weg);
    });
  }
  var BEZIG = new Map(); // state → { fase: 'run' | 'metis', start }
  var MELDING = new Map(); // state → { run, metis, item: { voorstelId: tekst } }
  var FORM = null, OPNAME = false, HAAK = {}; // HAAK = { el, app }
  function melding(state) { if (!MELDING.has(state)) MELDING.set(state, { run: '', metis: '', item: {} }); return MELDING.get(state); }

  function start(state) {
    if (BEZIG.has(state) || ontbreekt(state).length) return Promise.resolve();
    var m = melding(state), o = opslag(state), basis = apiBasis(), niveau = huidigNiveau(state), body;
    try { body = aanvraag(state); } catch (e) { m.run = foutTekst(e); ververs(state); return Promise.resolve(); }
    var merk = afdruk(state, niveau);
    m.run = ''; m.runCode = ''; m.metis = ''; m.item = {}; OPNAME = false; FORM = null;
    BEZIG.set(state, { fase: 'run', start: Date.now() });
    ververs(state);
    var onbekend = [];
    return stuur(basis, body, onbekend).then(function (uit) {
      o.run = slank(uit);
      o.run.onbekend = onbekend;
      o.run.api = basis; o.run.afdruk = merk; o.run.niveau = niveau; o.run.gemaakt = new Date().toISOString();
      o.oordelen = {};
      BEZIG.delete(state);
      ververs(state);
      return metisRonde(state);
    }).catch(function (e) {
      BEZIG.delete(state);
      m.run = foutTekst(e);
      m.runCode = (e && e.code) || '';
      ververs(state);
    });
  }
  // POST …/metis-clausules herhalen tot klaar (KOPPELING-SITE.md §2). Stopt als er geen voortgang meer is.
  function metisRonde(state) {
    var o = opslag(state), run = o.run, m = melding(state);
    if (!run || BEZIG.has(state)) return Promise.resolve();
    var id = run.id, gedaan = -1;
    m.metis = '';
    BEZIG.set(state, { fase: 'metis', start: Date.now() });
    ververs(state);
    function stap() {
      return vraag(run.api, '/api/meetbaar/' + encodeURIComponent(id) + '/metis-clausules').then(function (uit) {
        if (!o.run || o.run.id !== id) return;
        var nieuw = slank(uit);
        ['voorstellen', 'clausules', 'voortgang', 'fouten'].forEach(function (k) { o.run[k] = nieuw[k]; });
        var v = nieuw.voortgang || {};
        if (v.klaar || !(v.gedaan > gedaan)) return;
        gedaan = v.gedaan;
        ververs(state);
        return stap();
      });
    }
    return stap().catch(function (e) { m.metis = foutTekst(e); }).then(function () { BEZIG.delete(state); ververs(state); });
  }
  // Het oordeel van de ambtenaar: eerst naar de server, pas daarna in de tekst.
  function oordeel(state, voorstelId, keuze) {
    var o = opslag(state), run = o.run, m = melding(state);
    if (!run) return Promise.resolve();
    var v = run.voorstellen.filter(function (x) { return x.id === voorstelId; })[0];
    if (!v) return Promise.resolve();
    var door = String(o.naam || '').trim() || 'ambtenaar';
    var body = { oordeel: keuze.oordeel, door: door };
    if (keuze.alternatief != null) body.alternatief = keuze.alternatief;
    if (keuze.waarde != null) body.waarde = keuze.waarde;
    if (keuze.reden) body.reden = keuze.reden;
    m.item[voorstelId] = 'bezig';
    ververs(state);
    return vraag(run.api, '/api/meetbaar/' + encodeURIComponent(run.id) + '/voorstellen/' + encodeURIComponent(voorstelId) + '/oordeel', body).then(function () {
      var alt = keuze.alternatief != null ? v.alternatieven[keuze.alternatief] : null;
      var met = keuze.oordeel === 'akkoord' ? v : alt;
      o.oordelen[voorstelId] = {
        status: keuze.oordeel, waarde: keuze.oordeel === 'afgewezen' ? null : met ? met.waarde : keuze.waarde,
        bron: met ? met.bron : null, door: door, reden: keuze.reden || '', op: new Date().toISOString()
      };
      delete m.item[voorstelId];
      if (FORM && FORM.id === voorstelId) FORM = null;
      ververs(state, vervalAftekeningen(state, v));
    }, function (e) {
      m.item[voorstelId] = foutTekst(e) + '. Uw oordeel is niet opgeslagen en de tekst is niet veranderd.';
      ververs(state);
    });
  }
  // Een andere waarde in de tekst: een aftekening van de jurist op dat artikel vervalt.
  function vervalAftekeningen(state, v) {
    if (!er() || !er().aanpassingen) return;
    var a = er().aanpassingen(state), gewijzigd = false;
    v.gebruiktIn.forEach(function (g) {
      if (!a.afgetekend[g.clausuleId]) return;
      delete a.afgetekend[g.clausuleId];
      var c = state.openPlekken.run.clausules.filter(function (x) { return x.id === g.clausuleId; })[0];
      er().apLog(state, 'aftekening vervallen', g.clausuleId, c ? c.titel : g.clausuleId, 'Waarde van een open plek gewijzigd: ' + v.naam);
      gewijzigd = true;
    });
    if (gewijzigd) er().apBewaar(state);
    return gewijzigd;
  }

  /* ---------------- het paneel ---------------- */
  function pct(k) { return Math.round(Number(k) * 100) + '%'; }
  function knop(actie, tekst, soort, extra) {
    return '<button type="button" class="knop knop--' + (soort || 'secundair') + ' knop--klein" data-op="' + actie + '"' + (extra || '') + '>' + tekst + '</button>';
  }
  function meld(soort, html) { return '<div class="melding melding--' + soort + '"' + (soort === 'fout' ? ' role="alert"' : '') + '><p>' + html + '</p></div>'; }
  function veld(naam, label, opties, waarde) {
    return '<label class="veld__label" for="op-' + naam + '">' + label + '</label><select class="keuze" id="op-' + naam + '" data-op-keuze="' + naam + '"><option value="">Kies</option>' +
      Object.keys(opties).map(function (k) { return '<option value="' + k + '"' + (k === waarde ? ' selected' : '') + '>' + esc(opties[k]) + '</option>'; }).join('') + '</select>';
  }
  function startHtml(state, opnieuw) {
    var k = keuzesVan(state), mist = ontbreekt(state), h = '';
    if (!bestuurslaag(state)) h += veld('bestuurslaag', 'Bestuurslaag', LAGEN, k.bestuurslaag);
    h += veld('leveringsmodel', 'Leveringsmodel' + (LEVERING_UIT_TENDER[aankoop(state).tender] && !opslag(state).keuzes.leveringsmodel ? ' (aanname uit uw soort inkoop)' : ''), LEVERING, k.leveringsmodel);
    if (!persoonsgegevensUitData(state)) h += veld('persoonsgegevens', 'Verwerkt de leverancier persoonsgegevens?', { ja: 'Ja', nee: 'Nee' }, k.persoonsgegevens);
    h += '<p>' + knop('start', opnieuw ? 'Opnieuw zoeken (uw oordelen vervallen)' : 'Zoek waarden in de bronnen', opnieuw ? 'secundair' : 'primair', mist.length ? ' disabled' : '') + '</p>';
    if (mist.length) h += '<p class="r-klein">Kies eerst ' + esc(mist.join(', ')) + '.</p>';
    return h + '<p class="r-klein">Dit start live AI en kost tokens. Het kan een minuut of langer duren. De server: ' + esc(apiBasis().replace(/^https?:\/\//, '')) + '.</p>';
  }
  function kandidaatHtml(k, geenMetis) {
    var h = '<p class="os-waarde op-waarde"><strong>' + (k.waarde != null ? esc(k.waarde) : 'Geen waarde gevonden: vul zelf in') + '</strong> ' +
      '<span class="label label--neutraal">' + (k.kans != null ? 'Metis: ' + pct(k.kans) : 'geen Metis-kans' + (geenMetis ? ': ' + esc(geenMetis) : '')) + '</span></p>';
    if (k.citaat) h += '<blockquote class="os-citaat op-citaat"><p>„' + esc(k.citaat) + '”</p><footer class="r-klein">' + bronLink(k.bron) + (k.label ? ' (' + esc(k.label) + ')' : '') + '</footer></blockquote>';
    if (k.citaat && !k.waardeInCitaat) h += '<p class="r-klein"><strong>Let op:</strong> de waarde staat niet letterlijk in het citaat.</p>';
    return h;
  }
  // Wat er nu in de tekst staat op de plekken van dit voorstel (de standaardwaarde van de demo).
  function standaarden(state, v, run, sel) {
    var perId = {}; sel.eisen.forEach(function (e) { perId[e.id] = e; });
    var uit = [], vulIn = er().vulIn;
    v.gebruiktIn.forEach(function (g) {
      var e = perId[g.clausuleId], c = run.clausules.filter(function (x) { return x.id === g.clausuleId; })[0];
      var p = c && c.openPlekken.filter(function (x) { return x.nr === g.plekNr; })[0];
      if (!e || !p || !vulIn) return;
      var pos = plaatsIn(lijst(e.tekst)[p.lid], c, p);
      if (pos < 0) return;
      gemarkeerd(e.tekst[p.lid], [pos], state, sel.niveau, vulIn).replace(MERK, function (m, n, s) { if (uit.indexOf(s) < 0) uit.push(s); return m; });
    });
    return uit;
  }
  function voorstelHtml(state, v, sel, opname) {
    var o = opslag(state), run = opname ? opname.run : o.run, oo = !opname && o.oordelen[v.id], bericht = !opname && melding(state).item[v.id];
    var titels = {}; run.clausules.forEach(function (c) { titels[c.id] = c.titel; });
    var waar = v.gebruiktIn.map(function (g) { return titels[g.clausuleId] || g.clausuleId; }).filter(function (t, i, a) { return a.indexOf(t) === i; });
    var stand = oo ? (oo.status === 'afgewezen' ? 'afgewezen' : (oo.status === 'akkoord' ? 'akkoord: ' : 'andere waarde: ') + oo.waarde) : v.waarde != null ? 'voorstel: ' + v.waarde : 'geen waarde';
    var h = kandidaatHtml(v, v.geenMetis);
    if (v.vlaggen.length) h += '<ul class="os-vlaggen op-vlaggen">' + v.vlaggen.map(function (f) { return '<li><span class="label label--uitzoeken">' + esc(VLAGGEN[f.code] || f.code) + '</span> <span class="r-klein">' + esc(f.uitleg) + '</span></li>'; }).join('') + '</ul>';
    if (v.toelichting) h += '<p class="r-klein">' + esc(v.toelichting) + '</p>';
    h += '<p class="r-klein">Hoort bij: ' + esc(waar.join(', ') || 'geen artikel') + '.</p>';
    if (!opname) {
      var std = standaarden(state, v, run, sel);
      if (std.length) h += '<p class="r-klein">' + (oo && oo.status !== 'afgewezen' ? 'Standaardwaarde van de demo: ' : 'In de tekst staat nu: ') + '<strong>' + esc(std.join(' / ')) + '</strong> (' + STANDAARD_LABEL + ').</p>';
      var los = waarden(state, sel.eisen).filter(function (w) { return w.positie < 0 && oo && w.naam === v.naam; });
      if (los.length) h += meld('waarschuwing', 'Niet overal in de tekst gezet (' + esc(los[0].waarom) + '); zie de bijlage "Waarden uit bronnen" in het rapport.');
      if (BEZIG.has(state)) h += '<p class="r-klein">Beoordelen kan zodra Metis klaar is.</p>';
      else if (bericht === 'bezig') h += '<p role="status">Oordeel opslaan…</p>';
      else {
        if (bericht) h += meld('fout', esc(bericht));
        if (FORM && FORM.id === v.id) {
          h += '<div data-enter-blijf>' + (FORM.soort === 'andere-waarde' ? '<label class="veld__label" for="op-waarde">Uw waarde</label><input type="text" class="invoer" id="op-waarde" maxlength="200" data-op-form="waarde" value="' + esc(FORM.waarde || '') + '">' : '') +
            '<label class="veld__label" for="op-reden">' + (FORM.soort === 'andere-waarde' ? 'Waarom deze waarde?' : 'Waarom wijst u dit af?') + '</label><textarea class="invoer" id="op-reden" rows="2" maxlength="2000" data-op-form="reden">' + esc(FORM.reden || '') + '</textarea>' +
            (FORM.fout ? meld('fout', esc(FORM.fout)) : '') + '<p>' + knop('opslaan', 'Opslaan', 'primair') + ' ' + knop('annuleer', 'Annuleren') + '</p></div>';
        } else {
          h += '<p>' + knop('akkoord', 'Akkoord', oo && oo.status === 'akkoord' ? 'primair' : 'secundair', v.waarde != null && v.citaatInBron ? '' : ' disabled') + ' ' +
            knop('andere-waarde', 'Andere waarde') + ' ' + knop('afwijzen', 'Afwijzen') + '</p>';
        }
      }
    }
    if (v.alternatieven.length) {
      h += '<details class="uitklap"><summary>Alternatieven (' + v.alternatieven.length + ')</summary><div class="uitklap__inhoud">' + v.alternatieven.map(function (a, n) {
        return '<div class="os-alt op-alt">' + kandidaatHtml(a) + (opname || BEZIG.has(state) ? '' : '<p>' + knop('alternatief', 'Kies dit alternatief', 'secundair', ' data-op-alt="' + n + '"') + '</p>') + '</div>';
      }).join('') + '</div></details>';
    }
    return '<details class="uitklap op-voorstel" data-op-id="' + esc(v.id) + '"><summary>' + esc(v.naam) + ' · ' + esc(stand) + (v.vlaggen.length && !oo ? ' · Metis vraagt aandacht' : '') + '</summary><div class="uitklap__inhoud">' + h + '</div></details>';
  }
  function eisenHtml(run, sel) {
    var gekozen = {}; sel.eisen.forEach(function (e) { gekozen[e.id] = true; });
    var gecontroleerd = run.clausules.filter(function (c) { return c.gecontroleerd && (!sel || gekozen[c.id]); });
    var gevlagd = gecontroleerd.filter(function (c) { return c.vlaggen.length; });
    if (!gecontroleerd.length) return '';
    return '<details class="uitklap"><summary>Metis over de eisen: ' + gevlagd.length + ' van ' + gecontroleerd.length + ' met een vlag</summary><div class="uitklap__inhoud">' +
      '<p class="r-klein">Metis signaleert alleen. Geen vlag is geen goedkeuring.</p>' + gecontroleerd.slice().sort(function (a, b) { return b.vlaggen.length - a.vlaggen.length; }).map(function (c) {
        var kansen = c.kansen ? CLAUSULE_KANSEN.filter(function (k) { return typeof c.kansen[k[0]] === 'number'; }).map(function (k) { return k[1] + ' ' + pct(c.kansen[k[0]]); }).join(' · ') : '';
        return '<p><strong>' + esc(c.titel) + '</strong> ' + c.vlaggen.map(function (f) { return '<span class="label label--uitzoeken" title="' + esc(f.uitleg) + '">' + esc(VLAGGEN[f.code] || f.code) + '</span>'; }).join(' ') +
          '<br><span class="r-klein">Metis-kans: ' + esc(kansen || 'onbekend') + '</span></p>';
      }).join('') + '</div></details>';
  }
  function resultaatHtml(state, sel, opname) {
    var run = opname ? opname.run : opslag(state).run, h = '';
    if (run.mock) h += meld('waarschuwing', '<strong>MOCK:</strong> er draait geen echt model. De waarden en kansen zijn verzonnen.');
    var chat = getal(run.fouten.chat), metis = getal(run.fouten.metis); // ook hier: een eerder bewaarde run ging niet door getal()
    if (chat || metis) h += meld('waarschuwing', 'Een deel van de AI-aanroepen is mislukt (' + chat + ' taalmodel, ' + metis + ' Metis). Het resultaat is niet volledig.');
    if (lijst(run.onbekend).length) {
      var namen = {}; sel.eisen.forEach(function (e) { namen[e.id] = e.titel; });
      h += meld('info', 'De live server kent ' + run.onbekend.length + ' eisen nog niet. Hun open plekken zijn niet doorzocht: ' + esc(run.onbekend.map(function (id) { return namen[id] || id; }).join(', ')) + '.');
    }
    var open = 0;
    run.clausules.forEach(function (c) { c.openPlekken.forEach(function (p) { if (!p.voorstelId) open++; }); });
    var klaar = opname ? 0 : Object.keys(opslag(state).oordelen).length;
    h += '<p><strong>' + run.voorstellen.length + ' voorstellen</strong>' + (opname ? '' : ', ' + klaar + ' beoordeeld') + '. ' + open + ' open plekken zonder voorstel houden de ' + STANDAARD_LABEL + ' of blijven open. AI stelt voor, u beslist.</p>';
    return h + run.voorstellen.map(function (v) { return voorstelHtml(state, v, sel, opname); }).join('') + eisenHtml(run, sel);
  }
  function opnameVoor(state) {
    var o = CS.openPlekkenOpname;
    if (!o) return null;
    return aankoop(state).tender === 'ict-saas' && o.bag ? o.bag : o.zaaksysteem || null;
  }
  function inhoud(state) {
    var sel = er().selectie(state), o = opslag(state), m = melding(state), bezig = BEZIG.get(state), h = '';
    if (bezig && bezig.fase === 'run') {
      return '<div role="status"><p><strong>Stap 1 van 2:</strong> het taalmodel zoekt waarden met een citaat, Metis schat de kans. <span id="op-tijd"></span></p><p><progress aria-label="Bezig"></progress></p></div>';
    }
    if (m.run) {
      h += meld('fout', esc(m.run));
      var opn = opnameVoor(state);
      if (opn && (m.run.indexOf('Live AI niet bereikbaar') === 0 || m.runCode === 'te_veel_verzoeken') && !OPNAME) h += '<p>' + knop('opname', 'Toon opname') + '</p>';
      if (opn && OPNAME) {
        h += '<div class="melding melding--waarschuwing op-opname"><p><strong>Opname van een eerdere live run (' + esc(opn.datum) + ', oudere eisenbibliotheek); geen live run.</strong> ' +
          'Casus: ' + esc(opn.casus) + '. Alleen om te bekijken: niets hieruit komt in uw contract.</p></div>' + resultaatHtml(state, { eisen: opn.run.clausules }, opn);
      }
    }
    if (!o.run) return h + startHtml(state);
    if (!runGeldig(state)) return h + meld('waarschuwing', 'Uw tender, SEAL-niveau, keuzes of gegevens zijn veranderd sinds de vorige zoekactie. Die waarden staan niet meer in de tekst.') + startHtml(state);
    var v = o.run.voortgang;
    if (bezig) h += '<div role="status"><p><strong>Stap 2 van 2:</strong> Metis controleert de eisen' + (v ? ': ' + getal(v.gedaan) + ' van ' + getal(v.totaal) : '') + '.</p><p><progress aria-label="Voortgang van Metis"' + (v ? ' max="' + getal(v.totaal) + '" value="' + getal(v.gedaan) + '"' : '') + '></progress></p></div>';
    else if (m.metis || !(v && v.klaar)) h += (m.metis ? meld('fout', esc(m.metis)) : '') + '<p>' + knop('metis', 'Ga verder met de Metis-controle van de eisen') + '</p>';
    h += '<div data-enter-blijf><label class="veld__label" for="op-naam">Uw naam (niet verplicht, anders ambtenaar)</label><input type="text" class="invoer" id="op-naam" maxlength="100" data-op-naam value="' + esc(o.naam || '') + '"></div>';
    h += resultaatHtml(state, sel);
    return h + (bezig ? '' : '<details class="uitklap"><summary>Opnieuw zoeken</summary><div class="uitklap__inhoud">' + startHtml(state, true) + '</div></details>');
  }
  function html(state) {
    var sel = er() && er().selectie(state);
    if (!sel) return '';
    var aantal = waarden(state, sel.eisen).length;
    var open = BEZIG.has(state) || melding(state).run || (state.openPlekken && state.openPlekken.run);
    return '<details class="uitklap op-paneel print-verberg" id="op-paneel"' + (open ? ' open' : '') + '><summary>Open plekken invullen uit bronnen' + (aantal ? ' (' + aantal + ' ingevuld)' : '') + '</summary>' +
      '<div class="uitklap__inhoud" id="op-in">' + inhoud(state) + '</div></details>';
  }

  // Paneel en rapport opnieuw tekenen en de state bewaren. Verandert de tekst of vervalt een aftekening, dan ook
  // het aftekenpaneel en de downloads.
  function ververs(state, aftekeningVervallen) {
    var app = HAAK.app, el = HAAK.el;
    if (app && app.state !== state) return;
    if (app && typeof app.bewaar === 'function') app.bewaar();
    if (!el || !el.querySelector) return;
    var y = root.pageYOffset || 0;
    var vak = el.querySelector('.op-vak');
    var terug = vak ? onthoud(vak) : null; // vóór het hertekenen onthouden wat open stond
    var rapport = el.querySelector('.er-rapportvak');
    var merk = rapport ? JSON.stringify(waarden(state)) : '';
    // alleen als de tekst verandert, zodat een open bewerkveld blijft staan
    if (aftekeningVervallen || (rapport && merk !== HAAK.merk)) {
      HAAK.merk = merk;
      if (!(CS.aftekenen && CS.aftekenen.herteken(state)) && rapport) {
        var zet = CS.onthoudOpen ? CS.onthoudOpen(rapport) : function () {};
        rapport.innerHTML = er().html(state, false, { knoppen: true });
        zet(rapport);
      }
    }
    if (vak) {
      vak.innerHTML = html(state);
      terug(vak);
    }
    try { root.scrollTo(root.pageXOffset || 0, y); } catch (e) { /* geen venster */ }
  }
  // Welke voorstellen stonden open?
  function onthoud(vak) {
    var open = [];
    Array.prototype.forEach.call(vak.querySelectorAll('details[open][data-op-id]'), function (d) { open.push(d.getAttribute('data-op-id')); });
    var paneelOpen = typeof vak.querySelector === 'function' && !!vak.querySelector('#op-paneel[open]'); // een keuze maken mag het paneel niet dichtklappen
    return function (nieuw) {
      var p = paneelOpen && typeof nieuw.querySelector === 'function' && nieuw.querySelector('#op-paneel');
      if (p) p.open = true;
      Array.prototype.forEach.call(nieuw.querySelectorAll('details[data-op-id]'), function (d) { if (open.indexOf(d.getAttribute('data-op-id')) >= 0) d.open = true; });
    };
  }

  function koppel(el, state, app) {
    HAAK = { el: el, app: app, merk: er() && er().selectie(state) ? JSON.stringify(waarden(state)) : '[]' };
    if (!el || !el.addEventListener) return;
    el.addEventListener('click', function (e) {
      var k = e.target && e.target.closest ? e.target.closest('[data-op]') : null;
      if (!k) return;
      e.preventDefault();
      if (k.disabled) return;
      var actie = k.getAttribute('data-op'), kaart = k.closest('[data-op-id]'), id = kaart ? kaart.getAttribute('data-op-id') : '';
      if (actie === 'start') start(state);
      else if (actie === 'metis') metisRonde(state);
      else if (actie === 'opname') { OPNAME = true; ververs(state); }
      else if (actie === 'akkoord') oordeel(state, id, { oordeel: 'akkoord' });
      else if (actie === 'alternatief') oordeel(state, id, { oordeel: 'andere-waarde', alternatief: Number(k.getAttribute('data-op-alt')) });
      else if (actie === 'andere-waarde' || actie === 'afwijzen') { FORM = { id: id, soort: actie === 'afwijzen' ? 'afgewezen' : actie }; ververs(state); }
      else if (actie === 'annuleer') { FORM = null; ververs(state); }
      else if (actie === 'opslaan' && FORM) {
        var waarde = String(FORM.waarde || '').trim(), reden = String(FORM.reden || '').trim();
        FORM.fout = FORM.soort === 'andere-waarde' && !waarde ? 'Vul uw waarde in.' : !reden ? 'Schrijf kort op waarom.' : '';
        if (FORM.fout) { ververs(state); return; }
        oordeel(state, id, FORM.soort === 'andere-waarde' ? { oordeel: FORM.soort, waarde: waarde, reden: reden } : { oordeel: FORM.soort, reden: reden });
      }
    });
    el.addEventListener('input', function (e) {
      var t = e.target;
      if (!t || !t.getAttribute) return;
      if (t.getAttribute('data-op-naam') != null) { opslag(state).naam = t.value; if (app && app.bewaar) app.bewaar(); }
      var f = t.getAttribute('data-op-form');
      if (f && FORM) FORM[f] = t.value;
    });
    el.addEventListener('change', function (e) {
      var n = e.target && e.target.getAttribute ? e.target.getAttribute('data-op-keuze') : null;
      if (n) { opslag(state).keuzes[n] = e.target.value; ververs(state); }
    });
    if (root.setInterval && root.document) {
      var tik = root.setInterval(function () {
        if (el.isConnected === false) { root.clearInterval(tik); return; }
        var b = BEZIG.get(state), s = el.querySelector('#op-tijd');
        if (b && s) s.textContent = Math.round((Date.now() - b.start) / 1000) + ' seconden bezig.';
      }, 1000);
    }
  }

  CS.openPlekken = { html: html, koppel: koppel, ververs: ververs, vul: vul, bronHtml: bronHtml, bijlageHtml: bijlageHtml, waarden: waarden,
    aanvraag: aanvraag, start: start, metisRonde: metisRonde, oordeel: oordeel, invullen: invullen, apiBasis: apiBasis, VLAGGEN: VLAGGEN };
  if (typeof module !== 'undefined' && module.exports) module.exports = CS.openPlekken;
})(typeof globalThis !== 'undefined' ? globalThis : this);
