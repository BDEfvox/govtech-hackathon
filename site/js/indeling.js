(function (root) {
  var CS = root.CS = root.CS || {};

  // Pure functies. Geen DOM. Alle beslissingen komen uit CS.regels (data) en CS.catalogus (data).

  function regels() { return CS.regels || {}; }
  function lijst(x) { return Array.isArray(x) ? x : []; }

  // ---------- opzoeken ----------
  function soort(id) {
    var l = lijst(regels().gegevenssoorten);
    for (var n = 0; n < l.length; n++) if (l[n].id === id) return l[n];
    return null;
  }
  function niveau(id) {
    var l = lijst(regels().niveaus);
    for (var n = 0; n < l.length; n++) if (l[n].id === id) return l[n];
    return null;
  }
  function kritInfo(id) {
    var l = lijst(regels().kritikaliteit);
    for (var n = 0; n < l.length; n++) if (l[n].id === id) return l[n];
    return null;
  }
  function niveauLabel(id) { var x = niveau(id); return x ? x.label : String(id); }
  function rang(id) { var x = niveau(id); return x ? x.rang : -1; }
  function soortId(kolom) {
    var id = kolom && kolom.soort;
    return id && soort(id) ? id : 'onbekend';
  }

  // ---------- normaliseren en herkennen ----------
  function normaliseer(tekst, zonderCamel) {
    var s = String(tekst === null || tekst === undefined ? '' : tekst);
    if (s.normalize) s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    if (!zonderCamel) s = s.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2');
    s = s.toLowerCase();
    s = s.replace(/([a-z])([0-9])/g, '$1 $2').replace(/([0-9])([a-z])/g, '$1 $2');
    s = s.replace(/[^a-z0-9]+/g, ' ');
    return s.replace(/\s+/g, ' ').replace(/^ | $/g, '');
  }

  function strengIndex(id) {
    var l = lijst(regels().strengheid);
    var n = l.indexOf(id);
    return n < 0 ? l.length : n;
  }

  var index = null;

  function voegToe(entries, kw, soortId2, id, bron, meta) {
    var norm = normaliseer(kw);
    if (!norm) return;
    var compact = norm.replace(/ /g, '');
    entries.push({
      kw: norm, compact: compact, len: compact.length, origineel: String(kw),
      soort: soortId2, id: id, bron: bron, meta: meta, streng: strengIndex(soortId2)
    });
  }

  function bouwIndex() {
    var cat = CS.catalogus;
    var items = cat && Array.isArray(cat.items) ? cat.items : [];
    var domeinen = {};
    lijst(cat && cat.domeinen).forEach(function (d) { if (d && d.id) domeinen[d.id] = d.label || ''; });
    var catalogus = [];
    items.forEach(function (it) {
      if (!it || !it.soort) return;
      lijst(it.trefwoorden).forEach(function (t) {
        voegToe(catalogus, t, it.soort, it.id, 'catalogus', { label: it.label || '', domein: domeinen[it.domein] || '', laag: String(it.id || '').charAt(0), reden: it.reden || '' });
      });
    });
    var vangnet = [];
    lijst(regels().herkenning).forEach(function (r) {
      lijst(r.patronen).forEach(function (t) {
        voegToe(vangnet, t, r.soort, r.id, 'vangnet', { reden: r.reden || '' });
      });
    });
    index = { n: items.length, catalogus: catalogus, vangnet: vangnet };
    return index;
  }

  function haalIndex() {
    var cat = CS.catalogus;
    var n = cat && Array.isArray(cat.items) ? cat.items.length : 0;
    if (!index || index.n !== n) bouwIndex();
    return index;
  }

  // Twee lezingen: met en zonder camelCase-splitsing ("KvK" blijft dan "kvk").
  function kolomInfo(naam) {
    var norm = normaliseer(naam);
    var plat = normaliseer(naam, true);
    var ranges = [];
    [norm, plat].forEach(function (n, x) {
      if (x === 1 && n === norm) return;
      var tokens = n ? n.split(' ') : [];
      for (var i = 0; i < tokens.length; i++) {
        var c = '';
        for (var j = i; j < tokens.length && j < i + 6; j++) {
          c += tokens[j];
          ranges.push(c);
        }
      }
    });
    return { norm: norm, plat: plat, padded: ' ' + norm + ' ' + (plat !== norm ? '| ' + plat + ' ' : ''), ranges: ranges };
  }

  // 2 = hele woord of woordgroep, 1 = aaneengeschreven, 0 = geen treffer
  function raakt(info, e) {
    if (info.padded.indexOf(' ' + e.kw + ' ') >= 0) return 2;
    if (e.len < 4) return 0;
    for (var n = 0; n < info.ranges.length; n++) {
      var r = info.ranges[n];
      if (r === e.compact) return 1;
      if (e.len >= 5 && r.length > e.len) {
        if (r.indexOf(e.compact) === 0) return 1;
        if (r.lastIndexOf(e.compact) === r.length - e.len) return 1;
      }
    }
    return 0;
  }

  function beste(entries, info) {
    var best = null, bestType = 0;
    for (var n = 0; n < entries.length; n++) {
      var e = entries[n];
      if (best && e.len < best.len) continue;
      var t = raakt(info, e);
      if (!t) continue;
      if (!best || e.len > best.len ||
          (e.len === best.len && (e.streng < best.streng || (e.streng === best.streng && t > bestType)))) {
        best = e; bestType = t;
      }
    }
    return best;
  }

  var GEEN_TREFFER = 'Geen regel herkent deze kolomnaam. Kies zelf het soort gegevens.';

  // Eerst zoeken in de algemene catalogus en die van de eigen bestuurslaag, pas daarna in de rest.
  function eigenLaag(laag) {
    if (!laag) { try { laag = CS.app && CS.app.state && CS.app.state.aankoop && CS.app.state.aankoop.bestuurslaag; } catch (x) { laag = ''; } }
    return laag === 'gemeente' ? 'g' : (laag === 'rijk' ? 'r' : '');
  }
  function besteInLagen(entries, info, laag) {
    var eigen = eigenLaag(laag);
    if (!eigen) return beste(entries, info);
    var eerst = [], rest = [];
    for (var n = 0; n < entries.length; n++) {
      var l = entries[n].meta && entries[n].meta.laag;
      if (l === 'a' || (eigen && l === eigen) || (l !== 'g' && l !== 'r')) eerst.push(entries[n]); else rest.push(entries[n]);
    }
    return beste(eerst, info) || beste(rest, info);
  }

  // Uitzonderingen en samenstellingen uit regels.js. Geeft een herkenresultaat of null.
  function uitzondering(info) {
    var r = regels(), woorden = info.norm.split(' ');
    var lijstU = lijst(r.herkenningUitzonderingen);
    for (var n = 0; n < lijstU.length; n++) {
      var u = lijstU[n], hit = false;
      lijst(u.namen).forEach(function (x) { var k = normaliseer(x); if (k === info.norm || k === info.plat) hit = true; });
      lijst(u.woorden).forEach(function (x) { var k = normaliseer(x); if (woorden.indexOf(k) >= 0 || info.plat === k) hit = true; });
      if (hit && soort(u.soort)) return { soort: u.soort, itemId: null, regelId: u.id, reden: u.reden || '' };
    }
    var kw = lijst(r.naamKwalificeerders), heeftKw = false, alleen = woorden.length > 1;
    woorden.forEach(function (w) {
      if (kw.indexOf(w) >= 0) heeftKw = true; else if (w !== 'naam' && w !== 'name') alleen = false;
    });
    if (alleen && heeftKw && woorden.indexOf('naam') + woorden.indexOf('name') > -2 && soort('openbaar')) {
      return { soort: 'openbaar', itemId: null, regelId: 'u-naam-samenstelling', reden: 'Dit is de naam van een product, dienst of afdeling, niet van een persoon.' };
    }
    return null;
  }

  function herkenKolom(naam, laag) {
    var info = kolomInfo(naam);
    if (info.norm) {
      var uit = uitzondering(info);
      // Een uitzondering die milder indeelt (openbaar) vervangt alleen een treffer; zonder treffer blijft het onbekend.
      if (uit && uit.soort !== 'openbaar') return uit;
      var idx = haalIndex();
      var e = besteInLagen(idx.catalogus, info, laag);
      if (e && uit) return uit;
      if (e) {
        var extra = [e.meta.label, e.meta.domein].filter(Boolean).join(', ');
        return {
          soort: e.soort, itemId: e.id, regelId: e.id,
          reden: 'De kolomnaam bevat "' + e.origineel + '"' + (extra ? ' (' + extra + ')' : '') + '.' + (e.meta.reden ? ' ' + e.meta.reden : '')
        };
      }
      e = beste(idx.vangnet, info);
      if (e && uit) return uit;
      if (e) {
        return {
          soort: e.soort, itemId: null, regelId: e.id,
          reden: 'De kolomnaam bevat "' + e.origineel + '". ' + (e.meta.reden || '')
        };
      }
    }
    return { soort: 'onbekend', itemId: null, regelId: null, reden: GEEN_TREFFER };
  }

  function herbouwIndex() { index = null; return bouwIndex(); }

  // ---------- kolommen maken ----------
  function kolommenUitBestand(bestand) {
    var uit = [], teller = 0;
    lijst(bestand && bestand.bladen).forEach(function (blad) {
      lijst(blad && blad.kolommen).forEach(function (naam) {
        if (naam === null || naam === undefined) return;
        var s = String(naam).trim();
        if (!s) return;
        teller++;
        var h = herkenKolom(s);
        uit.push({
          id: 'k' + teller, blad: (blad && blad.naam) || '', naam: s,
          soort: h.soort, voorstelSoort: h.soort, regelId: h.regelId, itemId: h.itemId,
          reden: h.reden, handmatig: false
        });
      });
    });
    return uit;
  }

  function kolommenUitKeuze(itemIds) {
    var items = (CS.catalogus && Array.isArray(CS.catalogus.items)) ? CS.catalogus.items : [];
    var perId = {};
    items.forEach(function (it) { if (it && it.id && !perId[it.id]) perId[it.id] = it; });
    var gezien = {}, uit = [];
    lijst(itemIds).forEach(function (id) {
      var it = perId[id];
      if (!it || gezien[id]) return;
      gezien[id] = true;
      uit.push({
        id: 'z-' + id, blad: 'Zelf gekozen', naam: it.label || id, itemId: id,
        soort: it.soort, voorstelSoort: it.soort, regelId: id,
        reden: 'U koos dit zelf uit de lijst.', handmatig: false
      });
    });
    return uit;
  }

  // ---------- groepen ----------
  // Vastgestelde indeling van een organisatie (CS.consensus), of null.
  function vastgesteldVoor(org) {
    try { return CS.consensus && org ? CS.consensus.vastgesteld(org) : null; } catch (e) { return null; }
  }
  function huidigeOrg() {
    var a = CS.app && CS.app.state && CS.app.state.aankoop;
    return a && a.organisatie ? a.organisatie : '';
  }
  // B, I en V per soort gegevens. Met een vastgestelde indeling van de organisatie vervangt die de standaardwaarden.
  function bivVoorstel(id, org) {
    var o = org === undefined ? huidigeOrg() : org, v = vastgesteldVoor(o), s = v && v.soorten ? v.soorten[id] : null;
    if (s && s.b != null && s.i != null && s.v) {
      return { b: s.b, i: s.i, v: s.v, vastgesteld: true, reden: CS.consensus.motivering(v) };
    }
    return voorstelBiv(id);
  }
  // Standaard-kritikaliteit: de gekozen waarde, behalve als die nog de standaardwaarde 'kern' is
  // en de organisatie voor deze tendergroep een indeling heeft vastgesteld.
  function kritVoor(state) {
    var a = (state && state.aankoop) || {}, k = a.kritikaliteit;
    if (k && k !== 'onbekend' && (k !== 'kern' || a.kritAangepast)) return k;
    var v = vastgesteldVoor(a.organisatie);
    if (v && v.kritikaliteit && a.tender) {
      var ts = Array.isArray(CS.tendersoorten) ? CS.tendersoorten : [];
      for (var n = 0; n < ts.length; n++) {
        if (ts[n].id === a.tender) { if (v.kritikaliteit[ts[n].groep]) return v.kritikaliteit[ts[n].groep]; break; }
      }
    }
    return k;
  }
  function voorstelBiv(id) {
    var s = soort(id);
    var b = s && s.biv ? s.biv : { b: null, i: null, v: 'onbekend' };
    return { b: b.b, i: b.i, v: b.v };
  }

  function zorgVoorGroepen(state) {
    if (!state) return {};
    if (!state.groepen || typeof state.groepen !== 'object') state.groepen = {};
    var gebruikt = {};
    lijst(state.kolommen).forEach(function (k) { gebruikt[soortId(k)] = true; });
    Object.keys(state.groepen).forEach(function (id) { if (!gebruikt[id]) delete state.groepen[id]; });
    Object.keys(gebruikt).forEach(function (id) {
      var g = state.groepen[id];
      if (g && g.aangepast) return;
      var v = bivVoorstel(id, state.aankoop && state.aankoop.organisatie);
      state.groepen[id] = { b: v.b, i: v.i, v: v.v, aangepast: false };
      if (v.vastgesteld) state.groepen[id].vastgesteld = true;
    });
    return state.groepen;
  }

  // ---------- niveaus ----------
  function vul(tekst, w) {
    return String(tekst || '').replace(/\{(\w+)\}/g, function (m, k) { return w[k] !== undefined ? w[k] : m; });
  }
  function isScore(x) { return typeof x === 'number' && x >= 1 && x <= 5; }

  function niveauVoorGroep(kritikaliteit, biv, soortId2) {
    var r = regels(), b = biv || {};
    var s = soort(soortId2);
    var krit = kritInfo(kritikaliteit);
    var matrix = r.matrix || {};
    var rij = soortId2 && matrix[soortId2] ? matrix[soortId2] : null;
    var kritOk = !!(krit && kritikaliteit !== 'onbekend' && (!rij || rij[kritikaliteit]));
    var vOk = ['openbaar', 'vertrouwelijk', 'geheim'].indexOf(b.v) >= 0;
    var ontbreekt = {
      soort: !rij,
      v: !vOk,
      b: !isScore(b.b),
      i: !isScore(b.i),
      kritikaliteit: !kritOk
    };
    var w = {
      soort: s ? (s.kort || s.label) : 'Gegevens',
      proces: krit ? krit.proces : 'een proces',
      waarde: ''
    };
    var redenen = [], ids = [];
    var lijstRegels = lijst(r.niveauRegels);

    // Regel 1 gaat vóór alles.
    var missend = Object.keys(ontbreekt).some(function (k) { return ontbreekt[k]; });
    if (missend) {
      lijstRegels.forEach(function (rg) {
        if (rg.type !== 'ontbreekt') return;
        ids.push(rg.id);
        ['soort', 'kritikaliteit', 'v', 'b', 'i'].forEach(function (k) {
          if (ontbreekt[k] && rg.teksten && rg.teksten[k]) redenen.push(rg.teksten[k]);
        });
      });
      lijstRegels.forEach(function (rg) {
        if (rg.type === 'melding' && rg.als && rg.als.soort === soortId2) {
          ids.push(rg.id); redenen.push(vul(rg.reden, w));
        }
      });
      if (!redenen.length) redenen.push('Er ontbreekt informatie. Zoek dit eerst uit.');
      return { niveau: 'uitzoeken', redenen: redenen, regelIds: ids };
    }

    var hoogste = null;
    function neem(n) { if (!hoogste || rang(n) > rang(hoogste)) hoogste = n; }

    lijstRegels.forEach(function (rg) {
      var n = null, raak = false;
      if (rg.type === 'matrix') {
        n = rij[kritikaliteit]; raak = !!n;
      } else if (rg.type === 'als') {
        n = rg.niveau;
        raak = Object.keys(rg.als || {}).length > 0 && Object.keys(rg.als).every(function (k) {
          return k === 'soort' ? soortId2 === rg.als[k] : b[k] === rg.als[k];
        });
      } else if (rg.type === 'drempel') {
        n = rg.niveau;
        var m = Math.max(b.b, b.i);
        raak = m >= rg.drempelHoog;
        w.waarde = m; w.drempel = rg.drempelHoog;
      } else if (rg.type === 'melding') {
        if (rg.als && rg.als.soort === soortId2) { ids.push(rg.id); redenen.push(vul(rg.reden, w)); }
        return;
      }
      if (!raak || !niveau(n)) return;
      w.niveau = niveauLabel(n);
      neem(n);
      ids.push(rg.id);
      redenen.push(vul(rg.reden, w));
    });

    if (!hoogste) {
      return { niveau: 'uitzoeken', redenen: ['Geen enkele regel is van toepassing. Zoek dit eerst uit.'], regelIds: ids };
    }
    return { niveau: hoogste, redenen: redenen, regelIds: ids };
  }

  function basisNiveau(state, kolom) {
    state = state || {};
    var sid = soortId(kolom);
    var groep = (state.groepen && state.groepen[sid]) || bivVoorstel(sid, state.aankoop && state.aankoop.organisatie);
    var krit = kritVoor(state);
    var u = niveauVoorGroep(krit, groep, sid);
    var vp = state.verplaatsingen && kolom ? state.verplaatsingen[kolom.id] : null;
    if (vp && niveau(vp.niveau)) {
      var tekst = String(vp.reden || '').trim();
      var eerste = 'U verplaatste dit gegeven handmatig naar ' + niveauLabel(vp.niveau) + '. ' +
        (tekst ? 'Uw reden: ' + tekst : 'U gaf geen reden op.');
      return {
        niveau: vp.niveau, berekend: u.niveau, handmatig: true,
        redenen: [eerste, 'Volgens de regels was dit ' + niveauLabel(u.niveau) + '.'].concat(u.redenen),
        regelIds: u.regelIds
      };
    }
    return { niveau: u.niveau, berekend: u.niveau, handmatig: false, redenen: u.redenen, regelIds: u.regelIds };
  }

  // ---------- combinaties (V8, bron: CS.veldgroepen en CS.combinatieregels) ----------
  function kopDelen(naam) {
    var t = String(naam == null ? '' : naam).replace(/([a-z0-9])([A-Z])/g, '$1 $2').toLowerCase();
    return t.split(/[^a-z0-9]+/).filter(Boolean);
  }

  // Trefwoord telt alleen als het als heel woorddeel (of aaneengesloten reeks hele woorddelen) in de kolomkop staat.
  function trefwoordInKop(delen, tw) {
    var doel = String(tw).toLowerCase().replace(/[^a-z0-9]+/g, '');
    if (!doel) return false;
    for (var i = 0; i < delen.length; i++) {
      var acc = '';
      for (var j = i; j < delen.length && j < i + 4; j++) {
        acc += delen[j];
        if (acc === doel) return true;
        if (acc.length >= doel.length) break;
      }
    }
    return false;
  }

  function kolomGroepen(kolom) {
    var delen = kopDelen(kolom && kolom.naam), uit = [];
    lijst(CS.veldgroepen).forEach(function (g) {
      if (lijst(g.trefwoorden).some(function (tw) { return trefwoordInKop(delen, tw); })) uit.push(g.id);
    });
    return uit;
  }

  // Per aanwezige combinatie: {regel, kolommen}. Aanwezig = alle groepen van de regel komen voor in de kolommen.
  function combinaties(state) {
    var uit = [], kols = lijst(state && state.kolommen).filter(Boolean);
    var gr = kols.map(function (k) { return { k: k, g: kolomGroepen(k) }; });
    lijst(CS.combinatieregels).forEach(function (rg) {
      var groepen = lijst(rg.groepen), leden = [], dek = 0;
      groepen.forEach(function (id) {
        var hit = gr.filter(function (x) { return x.g.indexOf(id) >= 0; });
        if (hit.length) { dek++; hit.forEach(function (x) { if (leden.indexOf(x.k) < 0) leden.push(x.k); }); }
      });
      if (groepen.length && dek === groepen.length) {
        var regel = {};
        Object.keys(rg).forEach(function (n) { regel[n] = rg[n]; });
        regel.minNiveau = rg.minSeal;
        uit.push({ regel: regel, kolommen: leden, dekking: dek, min: groepen.length });
      }
    });
    return uit;
  }

  function combiReden(rg) {
    var m = rg.motivering || {};
    var tekst = 'combinatie: ' + rg.naam + '. ' + [m.feiten, m.afweging, m.conclusie].filter(Boolean).join(' ');
    if (rg.ontwerpregel) tekst += ' Ontwerpregel: ' + rg.ontwerpregel;
    if (rg.status) tekst += ' (status: ' + rg.status + ').';
    return tekst;
  }

  // Bepaalt per kolom het niveau na opschaling per combinatie en welke kolommen losgekoppeld lager blijven.
  function combiPlan(state) {
    var basis = {}, plan = {};
    lijst(state && state.kolommen).forEach(function (k) { basis[k.id] = basisNiveau(state, k); });
    combinaties(state).forEach(function (c) {
      var nv = c.regel.minNiveau, rg = c.regel;
      // Handmatig lager geplaatste leden mogen lager blijven, maar nooit samen een volledige combinatie vormen.
      var laag = c.kolommen.filter(function (k) { var b = basis[k.id]; return b.handmatig && rang(b.niveau) < rang(nv); });
      var groepen = lijst(rg.groepen);
      function laagDekking() {
        return groepen.filter(function (id) { return laag.some(function (k) { return kolomGroepen(k).indexOf(id) >= 0; }); }).length;
      }
      while (laag.length && laagDekking() >= c.min) {
        var k0 = laag.shift();
        var p0 = plan[k0.id] = plan[k0.id] || { niveau: null, redenen: [] };
        if (!p0.niveau || rang(nv) > rang(p0.niveau)) p0.niveau = nv;
        if (p0.redenen.indexOf(combiReden(rg)) < 0) p0.redenen.push(combiReden(rg));
      }
      c.kolommen.forEach(function (k) {
        var p = plan[k.id] = plan[k.id] || { niveau: null, redenen: [] };
        if (laag.indexOf(k) >= 0) { p.losgekoppeld = true; return; }
        if (!p.niveau || rang(nv) > rang(p.niveau)) p.niveau = nv;
        if (p.redenen.indexOf(combiReden(rg)) < 0) p.redenen.push(combiReden(rg));
      });
    });
    return plan;
  }

  // ---------- kruisbesmetting (CS.kruisbesmetting): koppelsleutels die bestanden van twee organisaties verbinden ----------
  function sleutelIdsVoorKop(naam, aanwezigeGroepen) {
    var delen = kopDelen(naam), uit = [];
    var gr = kolomGroepen({ naam: naam });
    if (gr.indexOf('bsn') >= 0) uit.push('bsn');
    if ((gr.indexOf('naam') >= 0 || gr.indexOf('geboortedatum') >= 0) && aanwezigeGroepen.naam && aanwezigeGroepen.geboortedatum) uit.push('naam+geboortedatum');
    if (gr.indexOf('adres') >= 0) uit.push('adres');
    if (trefwoordInKop(delen, 'kenteken')) uit.push('kenteken');
    if (gr.indexOf('email') >= 0) uit.push('email');
    if (gr.indexOf('telefoon') >= 0) uit.push('telefoon');
    if (gr.indexOf('iban') >= 0) uit.push('iban');
    return uit;
  }

  // Per kolom: hoogste vereiste uit de koppelsleutels, met een reden per sleutel. Alleen verhogen, nooit verlagen.
  function kruisPlan(state) {
    var kb = CS.kruisbesmetting, plan = {};
    var sleutels = lijst(kb && kb.sleutels);
    if (!sleutels.length) return plan;
    var kols = lijst(state && state.kolommen).filter(Boolean), aanwezig = {};
    kols.forEach(function (k) { kolomGroepen(k).forEach(function (g) { aanwezig[g] = true; }); });
    kols.forEach(function (k) {
      sleutelIdsVoorKop(k.naam, aanwezig).forEach(function (id) {
        var sl = sleutels.filter(function (x) { return x.id === id; })[0];
        if (!sl || !niveau(sl.minSeal)) return;
        var p = plan[k.id] = plan[k.id] || { niveau: null, redenen: [] };
        if (!p.niveau || rang(sl.minSeal) > rang(p.niveau)) p.niveau = sl.minSeal;
        var tekst = 'kruisbesmetting: ' + sl.naam + ' verbindt bestanden van twee organisaties. ' + (sl.gebruikRisico || '') +
          (sl.ontwerpregel ? ' Ontwerpregel: ' + sl.ontwerpregel : '') + (sl.status ? ' (status: ' + sl.status + ').' : '');
        p.redenen.push(tekst);
      });
    });
    return plan;
  }

  function metKruis(state, kolom, uit) {
    var kp = kruisPlan(state || {})[kolom.id];
    if (!kp || !kp.niveau || uit.niveau === 'uitzoeken' || uit.handmatig) return uit;
    if (rang(kp.niveau) <= rang(uit.niveau)) return uit;
    var r = {};
    Object.keys(uit).forEach(function (n) { r[n] = uit[n]; });
    r.niveau = kp.niveau;
    r.redenen = kp.redenen.concat(uit.redenen);
    return r;
  }

  function niveauVoorKolom(state, kolom, plan) {
    if (!kolom) return basisNiveau(state, kolom);
    return metKruis(state, kolom, niveauVoorKolomZonderKruis(state, kolom, plan));
  }

  function niveauVoorKolomZonderKruis(state, kolom, plan) {
    var u = basisNiveau(state, kolom);
    if (!kolom) return u;
    plan = plan || combiPlan(state || {});
    var p = plan[kolom.id];
    if (!p) return u;
    var uit = { niveau: u.niveau, berekend: u.berekend, handmatig: u.handmatig, redenen: u.redenen, regelIds: u.regelIds };
    if (p.niveau && rang(p.niveau) > rang(u.niveau)) {
      uit.niveau = p.niveau;
      uit.redenen = p.redenen.concat(u.redenen);
    } else if (p.niveau) {
      uit.redenen = p.redenen.concat(u.redenen);
    }
    if (p.losgekoppeld) {
      uit.losgekoppeld = true;
    }
    return uit;
  }

  function compartimenten(state) {
    if (!state) return [];
    zorgVoorGroepen(state);
    var perNiveau = {};
    var plan = combiPlan(state);
    var losNiv = {};
    lijst(state.kolommen).forEach(function (k) {
      var u = niveauVoorKolom(state, k, plan);
      var e = { kolom: k, berekend: u.berekend, handmatig: u.handmatig, redenen: u.redenen };
      if (u.losgekoppeld) { e.losgekoppeld = true; losNiv[u.niveau] = true; }
      (perNiveau[u.niveau] = perNiveau[u.niveau] || []).push(e);
    });
    var uit = [];
    lijst(regels().niveaus).forEach(function (n) {
      var l = perNiveau[n.id];
      if (!l || !l.length) return;
      var soorten = [];
      l.forEach(function (x) { var s = soortId(x.kolom); if (soorten.indexOf(s) < 0) soorten.push(s); });
      soorten.sort(function (a, b) { return strengIndex(a) - strengIndex(b); });
      var comp = { niveau: n.id, info: n, kolommen: l, soorten: soorten };
      if (losNiv[n.id]) comp.losgekoppeld = true;
      uit.push(comp);
    });
    return uit;
  }

  function samenvatting(state) {
    var comps = compartimenten(state);
    var perNiveau = {};
    lijst(regels().niveaus).forEach(function (n) { perNiveau[n.id] = 0; });
    var totaal = 0;
    comps.forEach(function (c) { perNiveau[c.niveau] = c.kolommen.length; totaal += c.kolommen.length; });
    var hoogste = null;
    comps.forEach(function (c) { if (c.niveau !== 'uitzoeken' && !hoogste) hoogste = c.niveau; });
    var uitzoeken = perNiveau.uitzoeken || 0;
    var info = hoogste ? niveau(hoogste) : null;
    var maatregelenHoogste = info && info.maatregelen ? info.maatregelen : 0;
    var maatregelenPerNiveau = comps.filter(function (c) { return c.niveau !== 'uitzoeken'; }).map(function (c) {
      return { niveau: c.niveau, aantalGegevens: c.kolommen.length, maatregelen: c.info.maatregelen || 0 };
    });
    return {
      totaal: totaal,
      perNiveau: perNiveau,
      hoogste: hoogste,
      nietOpHoogste: hoogste ? totaal - perNiveau[hoogste] - uitzoeken : 0,
      contracten: comps.filter(function (c) { return c.niveau !== 'uitzoeken'; }).length,
      maatregelenHoogste: maatregelenHoogste,
      uitzoeken: uitzoeken,
      maatregelenPerNiveau: maatregelenPerNiveau,
      zonderSplitsing: hoogste ? { niveau: hoogste, maatregelen: maatregelenHoogste, aantal: totaal } : null
    };
  }

  // ---------- profiel (classificatietoets) ----------
  function toetsRegels() { return regels().toets || {}; }
  function ja(antw, ids) { return ids.some(function (v) { return antw.ja.indexOf(v) >= 0; }); }

  // Past de beslisregels van de toets toe op de antwoorden op V1 tot en met V8.
  function vUitAntwoorden(antw) {
    var rl = lijst(toetsRegels().beslisregels);
    for (var n = 0; n < rl.length; n++) {
      var r = rl[n];
      if (r.alsEenJa && ja(antw, r.alsEenJa)) return { v: r.niveau, regel: r };
      if (r.alsAlleNee && r.alsAlleNee.every(function (v) { return antw.nee.indexOf(v) >= 0; }) && (!r.enJa || r.enJa.every(function (v) { return antw.ja.indexOf(v) >= 0; }))) {
        return { v: r.niveau, regel: r };
      }
      if (r.anders) return { v: r.niveau, regel: r };
    }
    return { v: 'onbekend', regel: null };
  }

  function vVoorSoort(id) {
    var a = (toetsRegels().vAntwoorden || {})[id];
    if (!a) return { v: 'onbekend', regel: null, ja: [] };
    var u = vUitAntwoorden({ ja: lijst(a.ja), nee: lijst(a.nee) });
    u.ja = lijst(a.ja);
    return u;
  }

  var V_RANG = { onbekend: 0, openbaar: 1, vertrouwelijk: 2, geheim: 3 };

  // Uitkomst van stap 01: kritikaliteit van het proces, B, I en V en het SVB-profiel (A, B of C).
  function profiel(state) {
    state = state || {};
    var t = toetsRegels();
    var kritLabels = t.kritLabels || {}, vLabels = t.vLabels || {};
    var krit = kritVoor(state) || 'onbekend';
    if (!kritInfo(krit)) krit = 'onbekend';
    var groepen = zorgVoorGroepen(state);
    var kols = lijst(state.kolommen);
    var gebruikt = [];
    kols.forEach(function (k) { var id = soortId(k); if (gebruikt.indexOf(id) < 0) gebruikt.push(id); });

    var b = null, i = null, bBron = '', iBron = '';
    var v = null, vBron = '', vOnbekend = false, vRegel = '';
    gebruikt.forEach(function (id) {
      var g = groepen[id] || bivVoorstel(id, state.aankoop && state.aankoop.organisatie), s = soort(id), naam = s ? (s.kort || s.label) : id;
      // Hoogste score telt; nooit optellen of middelen.
      if (isScore(g.b) && (b === null || g.b > b)) { b = g.b; bBron = naam; }
      if (isScore(g.i) && (i === null || g.i > i)) { i = g.i; iBron = naam; }
      var gv, regel = '';
      if ((g.aangepast || g.vastgesteld) && V_RANG[g.v] !== undefined) { gv = g.v; regel = g.vastgesteld && !g.aangepast ? 'De vastgestelde indeling van uw organisatie geldt.' : 'U paste dit zelf aan.'; }
      else {
        var u = vVoorSoort(id);
        gv = u.v;
        regel = u.regel ? u.regel.tekst + (u.ja.length ? ' (bij ' + naam + ': ' + u.ja.join(', ') + ' ja)' : '') : '';
      }
      if (gv === 'onbekend') { vOnbekend = true; return; }
      if (v === null || V_RANG[gv] > V_RANG[v]) { v = gv; vBron = naam; vRegel = regel; }
    });
    if (v !== 'geheim' && vOnbekend) { v = 'onbekend'; vBron = ''; vRegel = 'Van minstens een soort gegevens is V nog niet bekend. Zoek dit eerst uit.'; }
    if (v === null) v = 'onbekend';

    var hoogste = null;
    try { hoogste = samenvatting(state).hoogste; } catch (e) { hoogste = null; }
    var svb = hoogste && (t.svbProfiel || {})[hoogste] ? t.svbProfiel[hoogste] : null;

    var redenen = [];
    var vg = vastgesteldVoor(state.aankoop && state.aankoop.organisatie);
    if (vg) redenen.push(CS.consensus.motivering(vg));
    redenen.push('Proceskritikaliteit ' + (kritLabels[krit] || krit) + ': uw keuze bij het scherm Uitbesteding.');
    redenen.push(b === null ? 'B is nog niet te bepalen.' : 'B' + b + ': de hoogste score telt. Die komt van ' + bBron + '.');
    redenen.push(i === null ? 'I is nog niet te bepalen.' : 'I' + i + ': de hoogste score telt. Die komt van ' + iBron + '.');
    redenen.push('V ' + (vLabels[v] || v) + (vBron ? ' door ' + vBron : '') + (vRegel ? '. ' + vRegel : '') + '.');
    redenen.push(svb ? 'SVB-profiel ' + svb + ': indicatief ' + niveauLabel(hoogste) + ' (ATLAS, concept).' : 'Het SVB-profiel is nog niet te bepalen.');
    return { proceskritikaliteit: krit, b: b, i: i, v: v, svbProfiel: svb, niveau: hoogste, redenen: redenen };
  }

  function profielRegel(p) {
    var t = toetsRegels(), k = (t.kritLabels || {})[p.proceskritikaliteit] || p.proceskritikaliteit;
    var v = (t.vLabels || {})[p.v] || p.v;
    return 'Profiel: ' + k + ', ' + (p.b === null ? 'B onbekend' : 'B' + p.b) + ', ' + (p.i === null ? 'I onbekend' : 'I' + p.i) + ', V ' + v +
      (p.svbProfiel ? ', SVB-profiel ' + p.svbProfiel : '');
  }

  // Welke gegevens uit de catalogus worden in een lopende tekst genoemd? Dezelfde trefwoorden als bij kolomnamen,
  // alleen hele woorden en aaneengeschreven woordgroepen. Geeft [{ itemId, naam, soort, reden }], langste treffer eerst.
  var tekstCache = { tekst: null, max: 0, uit: [] };
  function herkenTekst(tekst, max) {
    var t = String(tekst === null || tekst === undefined ? '' : tekst).slice(0, 8000);
    max = max || 12;
    if (tekstCache.tekst === t && tekstCache.max === max) return tekstCache.uit.slice();
    var uit = [];
    if (t.replace(/\s/g, '').length >= 3) {
      var info = kolomInfo(t), set = {};
      info.ranges.forEach(function (r) { set[r] = true; });
      var gezien = {}, treffers = [];
      haalIndex().catalogus.forEach(function (e, i) {
        if (!e.meta || !e.meta.label || gezien[e.id]) return;
        if (info.padded.indexOf(' ' + e.kw + ' ') >= 0 || (e.len >= 4 && set[e.compact] === true)) {
          gezien[e.id] = true;
          treffers.push({ e: e, i: i });
        }
      });
      function laagRang(e) { var l = e.meta && e.meta.laag; return l === 'a' ? 0 : (l === eigenLaag() ? 1 : 2); }
      treffers.sort(function (a, b) { return b.e.len - a.e.len || laagRang(a.e) - laagRang(b.e) || a.i - b.i; });
      // Eén gegeven per woord uit de tekst en per naam: "BSN" levert niet vier varianten op.
      var labels = {}, woorden = {};
      treffers = treffers.filter(function (x) {
        var k = normaliseer(x.e.meta.label);
        if (labels[k] || woorden[x.e.kw]) return false;
        labels[k] = true; woorden[x.e.kw] = true; return true;
      });
      uit = treffers.slice(0, max).map(function (x) {
        return { itemId: x.e.id, naam: x.e.meta.label, soort: x.e.soort, reden: 'Genoemd in uw richtlijnen: "' + x.e.origineel + '".' };
      });
    }
    tekstCache = { tekst: t, max: max, uit: uit };
    return uit.slice();
  }

  CS.indeling = {
    normaliseer: normaliseer,
    herkenTekst: herkenTekst,
    herkenKolom: herkenKolom,
    herbouwIndex: herbouwIndex,
    kolommenUitBestand: kolommenUitBestand,
    kolommenUitKeuze: kolommenUitKeuze,
    soort: soort,
    bivVoorstel: bivVoorstel,
    kritikaliteitVoor: kritVoor,
    standaardKritikaliteit: function (state) { return kritVoor({ aankoop: { organisatie: ((state || {}).aankoop || {}).organisatie, tender: ((state || {}).aankoop || {}).tender, kritikaliteit: 'kern' } }); },
    niveau: niveau,
    zorgVoorGroepen: zorgVoorGroepen,
    niveauVoorGroep: niveauVoorGroep,
    niveauVoorKolom: niveauVoorKolom,
    combinaties: combinaties,
    kruisPlan: kruisPlan,
    kolomGroepen: kolomGroepen,
    compartimenten: compartimenten,
    samenvatting: samenvatting,
    profiel: profiel,
    profielRegel: profielRegel
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
