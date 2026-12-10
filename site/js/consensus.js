(function (root) {
  var CS = root.CS = root.CS || {};
  // Pure logica en opslag voor onafhankelijke beoordelaars. Geen taalmodel: vaste regels, zie CS.consensus.regels.
  var VOORVOEGSEL = 'cs-consensus-v1:';
  var reserve = {};
  var V_VOLGORDE = ['openbaar', 'vertrouwelijk', 'geheim'];
  var K_VOLGORDE = ['ondersteunend', 'kern', 'kritiek'];
  var V_LABEL = { openbaar: 'Openbaar', vertrouwelijk: 'Vertrouwelijk', geheim: 'Geheim' };
  var K_LABEL = { ondersteunend: 'Ondersteunend', kern: 'Kern', kritiek: 'Kritiek' };

  function norm(s) {
    var t = String(s == null ? '' : s).toLowerCase();
    try { t = t.normalize('NFD').replace(/[̀-ͯ]/g, ''); } catch (e) { /* oud */ }
    return t.replace(/[^a-z0-9]+/g, ' ').trim();
  }
  function sleutel(org) { return VOORVOEGSEL + norm(org); }
  function lees(org) {
    var k = sleutel(org), ruw = null, d = null;
    try { ruw = root.localStorage.getItem(k); } catch (e) { ruw = null; }
    if (ruw == null && reserve[k]) ruw = reserve[k];
    try { d = ruw ? JSON.parse(ruw) : null; } catch (e2) { d = null; }
    if (!d || typeof d !== 'object') d = {};
    if (!Array.isArray(d.beoordelingen)) d.beoordelingen = [];
    d.ronde = d.ronde === 2 ? 2 : 1;
    if (!d.vastgesteld || typeof d.vastgesteld !== 'object') d.vastgesteld = null;
    return d;
  }
  function schrijf(org, d) {
    var k = sleutel(org), t = JSON.stringify(d);
    reserve[k] = t;
    try { root.localStorage.setItem(k, t); } catch (e) { /* alleen in dit tabblad */ }
  }
  function vandaag() { return new Date().toISOString().slice(0, 10); }
  function datumTekst(d) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d || '');
    return m ? m[3] + '-' + m[2] + '-' + m[1] : (d || '');
  }

  var MAANDEN = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
  function datumLang(d) {
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(d || '');
    return m ? parseInt(m[3], 10) + ' ' + MAANDEN[parseInt(m[2], 10) - 1] + ' ' + m[1] : String(d || '');
  }

  // ---------- items ----------
  function soorten() {
    var l = (CS.regels && CS.regels.gegevenssoorten) || [];
    return l.filter(function (s) { return s.id !== 'onbekend'; });
  }
  function groepen() {
    var uit = [];
    (Array.isArray(CS.tendersoorten) ? CS.tendersoorten : []).forEach(function (t) {
      if (t.groep && uit.indexOf(t.groep) < 0) uit.push(t.groep);
    });
    return uit;
  }
  // Elk item: { id, type: 'B'|'I'|'V'|'K', ref, label }
  function items() {
    var uit = [];
    soorten().forEach(function (s) {
      ['B', 'I', 'V'].forEach(function (t) {
        uit.push({ id: t + ':' + s.id, type: t, ref: s.id, label: (s.kort || s.label) + ': ' + t });
      });
    });
    groepen().forEach(function (g) { uit.push({ id: 'K:' + g, type: 'K', ref: g, label: g + ': kritikaliteit' }); });
    return uit;
  }

  // ---------- regels ----------
  function sorteerGetal(a, b) { return a - b; }
  function mediaanOmhoog(w) {
    var s = w.slice().sort(sorteerGetal), n = s.length;
    if (n % 2) return s[(n - 1) / 2];
    return Math.ceil((s[n / 2 - 1] + s[n / 2]) / 2);
  }
  function strengste(w, volgorde) {
    var hoogste = -1;
    w.forEach(function (x) { var p = volgorde.indexOf(x); if (p > hoogste) hoogste = p; });
    return hoogste < 0 ? null : volgorde[hoogste];
  }
  function verdeling(waarden) {
    var v = {};
    waarden.forEach(function (w) { v[w] = (v[w] || 0) + 1; });
    return v;
  }
  function beslis(item, waarden, tweedeRonde) {
    var r = regels, n = waarden.length;
    var uit = { id: item.id, type: item.type, ref: item.ref, label: item.label, waarden: waarden.slice(), n: n, verdeling: verdeling(waarden) };
    if (n < r.minBeoordelaars) {
      uit.status = 'te-weinig'; uit.uitkomst = null;
      uit.reden = 'Er zijn ' + n + ' van minstens ' + r.minBeoordelaars + ' beoordelingen.';
      return uit;
    }
    if (item.type === 'B' || item.type === 'I') {
      var min = Math.min.apply(null, waarden), max = Math.max.apply(null, waarden);
      if (max - min <= r.maxSpreiding) {
        uit.status = 'eens'; uit.uitkomst = mediaanOmhoog(waarden);
        uit.reden = 'Het verschil is ' + (max - min) + ' of minder. De mediaan geldt.';
      } else {
        uit.status = 'bespreken'; uit.uitkomst = max;
        uit.reden = 'Het verschil is ' + (max - min) + '. Voorlopig geldt de hoogste score.';
      }
    } else {
      var volgorde = item.type === 'V' ? V_VOLGORDE : K_VOLGORDE;
      var meest = null, aantal = 0;
      Object.keys(uit.verdeling).forEach(function (k) { if (uit.verdeling[k] > aantal) { aantal = uit.verdeling[k]; meest = k; } });
      if (aantal * 2 > n) {
        uit.status = 'eens'; uit.uitkomst = meest;
        uit.reden = 'Meer dan de helft koos dezelfde waarde.';
      } else {
        uit.status = 'bespreken'; uit.uitkomst = strengste(waarden, volgorde);
        uit.reden = 'Niemand heeft een meerderheid. Voorlopig geldt de strengste waarde.';
      }
    }
    if (uit.status === 'bespreken' && tweedeRonde) {
      uit.eindregel = true;
      uit.reden = 'Geen overeenstemming na twee rondes. De strengste waarde geldt.';
      uit.uitkomst = item.type === 'B' || item.type === 'I' ? Math.max.apply(null, waarden) : strengste(waarden, item.type === 'V' ? V_VOLGORDE : K_VOLGORDE);
    }
    return uit;
  }

  function geldig(item, w) {
    if (item.type === 'B' || item.type === 'I') return typeof w === 'number' && w >= 1 && w <= 5 && Math.floor(w) === w;
    if (item.type === 'V') return V_VOLGORDE.indexOf(w) >= 0;
    return K_VOLGORDE.indexOf(w) >= 0;
  }
  function waardenVoor(d, item, ronde) {
    var uit = [];
    d.beoordelingen.forEach(function (b) {
      if (b.ronde !== ronde) return;
      var w = b.antwoorden ? b.antwoorden[item.id] : undefined;
      if (geldig(item, w)) uit.push(w);
    });
    return uit;
  }
  function aantalBeoordelaars(d, ronde) {
    var namen = {};
    d.beoordelingen.forEach(function (b) { if (b.ronde === ronde) namen[norm(b.naam)] = true; });
    return Object.keys(namen).length;
  }

  var regels = { status: 'voorbeeld', minBeoordelaars: 3, maxSpreiding: 1 };

  var consensus = {
    regels: regels,
    items: items,
    schalen: { V: V_VOLGORDE, K: K_VOLGORDE, vLabel: V_LABEL, kLabel: K_LABEL },
    datumTekst: datumTekst,

    start: function (org) {
      var d = lees(org); schrijf(org, d); return d.ronde;
    },
    ronde: function (org) { return lees(org).ronde; },

    leverIn: function (org, b) {
      var d = lees(org);
      var naam = String((b && b.naam) || '').trim();
      if (!naam) return false;
      var ronde = (b.ronde === 2 ? 2 : 1);
      var nieuw = { naam: naam, rol: String(b.rol || ''), ronde: ronde, antwoorden: b.antwoorden || {}, datum: vandaag() };
      d.beoordelingen = d.beoordelingen.filter(function (x) { return !(norm(x.naam) === norm(naam) && x.ronde === ronde); });
      d.beoordelingen.push(nieuw);
      schrijf(org, d);
      return true;
    },
    beoordelingen: function (org, ronde) {
      return lees(org).beoordelingen.filter(function (b) { return ronde == null || b.ronde === ronde; });
    },

    exporteer: function (org, opties) {
      var d = lees(org), naam = opties && opties.naam ? norm(opties.naam) : null, ronde = opties && opties.ronde;
      var l = d.beoordelingen.filter(function (b) { return (!naam || norm(b.naam) === naam) && (!ronde || b.ronde === ronde); });
      return JSON.stringify({ soort: 'cs-beoordelingen', versie: 1, organisatie: org, ronde: d.ronde, vastgesteld: d.vastgesteld, beoordelingen: l }, null, 2);
    },
    importeer: function (tekst) {
      var p;
      try { p = JSON.parse(tekst); } catch (e) { return { ok: false, fout: 'Dit bestand is geen geldige beoordeling.' }; }
      if (!p || p.soort !== 'cs-beoordelingen' || !p.organisatie || !Array.isArray(p.beoordelingen)) return { ok: false, fout: 'Dit bestand is geen geldige beoordeling.' };
      var d = lees(p.organisatie), nieuw = 0;
      p.beoordelingen.forEach(function (b) {
        if (!b || !String(b.naam || '').trim() || !b.antwoorden || typeof b.antwoorden !== 'object') return;
        var ronde = b.ronde === 2 ? 2 : 1, naam = String(b.naam).trim();
        var bestaat = d.beoordelingen.some(function (x) { return norm(x.naam) === norm(naam) && x.ronde === ronde; });
        if (bestaat) return;
        d.beoordelingen.push({ naam: naam, rol: String(b.rol || ''), ronde: ronde, antwoorden: b.antwoorden, datum: b.datum || '' });
        nieuw++;
      });
      if (p.ronde === 2 && d.ronde < 2) d.ronde = 2;
      if (!d.vastgesteld && p.vastgesteld && typeof p.vastgesteld === 'object' && p.vastgesteld.soorten) d.vastgesteld = p.vastgesteld;
      schrijf(p.organisatie, d);
      return { ok: true, organisatie: p.organisatie, toegevoegd: nieuw };
    },

    stand: function (org) {
      var d = lees(org), lijst = items(), uit = [];
      var n1 = aantalBeoordelaars(d, 1), n2 = aantalBeoordelaars(d, 2);
      lijst.forEach(function (item) {
        var s1 = beslis(item, waardenVoor(d, item, 1), false);
        if (d.ronde === 2 && s1.status === 'bespreken') {
          var w2 = waardenVoor(d, item, 2);
          var s2 = beslis(item, w2, true);
          s2.ronde1 = s1;
          s2.inRonde2 = true;
          uit.push(s2);
        } else {
          s1.inRonde2 = false;
          uit.push(s1);
        }
      });
      var eens = uit.filter(function (x) { return x.status === 'eens'; }).length;
      return {
        organisatie: org, ronde: d.ronde, n: d.ronde === 2 ? Math.max(n1, n2) : n1, nRonde1: n1, nRonde2: n2, items: uit,
        overeenstemming: uit.length ? eens / uit.length : 0,
        teBespreken: uit.filter(function (x) { return x.status === 'bespreken' && !x.eindregel; }).length,
        teWeinig: uit.filter(function (x) { return x.status === 'te-weinig'; }).length
      };
    },
    // Items die in ronde 2 opnieuw worden ingevuld, met de anonieme verdeling uit ronde 1.
    volgendeRonde: function (org) {
      var d = lees(org);
      if (d.ronde === 2) return d.ronde;
      var s = consensus.stand(org);
      if (!s.items.some(function (x) { return x.status === 'bespreken'; })) return 1;
      d.ronde = 2; schrijf(org, d);
      return 2;
    },
    itemsRonde2: function (org) {
      var s = consensus.stand(org);
      return s.items.filter(function (x) { return x.inRonde2; });
    },

    stelVast: function (org, door, team) {
      var d = lees(org), s = consensus.stand(org);
      if (s.teWeinig || !s.items.length) return null;
      var soortenUit = {}, krit = {}, redenen = {};
      s.items.forEach(function (x) {
        if (x.type === 'K') { krit[x.ref] = x.uitkomst; }
        else {
          soortenUit[x.ref] = soortenUit[x.ref] || {};
          soortenUit[x.ref][x.type.toLowerCase()] = x.uitkomst;
        }
        if (x.eindregel) redenen[x.id] = x.reden;
      });
      var namen = [], gezien = {};
      d.beoordelingen.forEach(function (b) {
        var nm = String(b.naam || '').trim();
        if (nm && !gezien[norm(nm)]) { gezien[norm(nm)] = true; namen.push(nm); }
      });
      d.vastgesteld = {
        organisatie: org, datum: vandaag(), door: String(door || '').trim(), namen: namen, team: String(team || '').trim(), aantal: s.n, overeenstemming: s.overeenstemming,
        soorten: soortenUit, kritikaliteit: krit, redenen: redenen
      };
      schrijf(org, d);
      return d.vastgesteld;
    },
    vastgesteld: function (org) {
      if (!String(org || '').trim()) return null;
      return lees(org).vastgesteld;
    },
    datumLang: datumLang,
    // Wie heeft vastgesteld: de teamnaam, anders de namen van de beoordelaars gescheiden door komma's.
    vastgesteldDoor: function (v) {
      if (!v) return '';
      if (v.team) return v.team;
      return (Array.isArray(v.namen) && v.namen.length ? v.namen : (v.door ? [v.door] : [])).join(', ');
    },
    exporteerVastgesteld: function (org) {
      var v = consensus.vastgesteld(org);
      return JSON.stringify({ soort: 'cs-vastgestelde-indeling', versie: 1, indeling: v, regels: regels }, null, 2);
    },
    motivering: function (v) {
      return 'Vastgesteld door ' + v.aantal + ' beoordelaars van ' + v.organisatie + ' op ' + datumTekst(v.datum) + '.';
    }
  };
  CS.consensus = consensus;
  if (typeof module !== 'undefined' && module.exports) module.exports = consensus;
})(typeof globalThis !== 'undefined' ? globalThis : this);
