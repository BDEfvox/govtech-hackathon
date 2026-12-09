(function (root) {
  var CS = root.CS = root.CS || {};
  // Concept. Aanbevelingen uit eerdere tenders via woordoverlap; geen taalmodel, niets verlaat de browser.
  var STOP = {};
  ('de het een van voor met bij als dat dit deze die wij zijn wordt worden door ook naar niet aan uit over onder tot dan maar nog meer alle andere kan moet moeten willen heeft hebben ons onze hun haar zich wat wie hoe waar bij tijdens binnen tussen per via en of te in op om is er we u je ze'
  ).split(' ').forEach(function (w) { STOP[w] = 1; });

  function stam(w) {
    if (w.length > 6 && /(en|er)$/.test(w)) return w.slice(0, -2);
    if (w.length > 5 && /(s|e)$/.test(w)) return w.slice(0, -1);
    return w;
  }
  function stammen(t) {
    var uit = [], gezien = {};
    String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/[^a-z0-9]+/).forEach(function (w) {
      if (w.length < 4 || STOP[w] || /^\d+$/.test(w)) return;
      var s = stam(w);
      if (!gezien[s]) { gezien[s] = 1; uit.push(s); }
    });
    return uit;
  }

  var cache = null;
  function bereid(D) {
    if (cache && cache.D === D) return cache;
    var rijen = [], df = {};
    Object.keys(D.t).forEach(function (sid) {
      D.t[sid].forEach(function (x) {
        var r = { sid: sid, titel: x[0], organisatie: D.o[x[1]], jaar: x[2], cpv: D.c[x[3]], url: D.p + x[4] };
        r.st = stammen(r.titel + ' ' + r.cpv);
        r.st.forEach(function (s) { df[s] = (df[s] || 0) + 1; });
        rijen.push(r);
      });
    });
    cache = { D: D, rijen: rijen, df: df, n: rijen.length };
    return cache;
  }

  // geef(tekst, { tendersoort, max, maxOnderwerpen, data }) -> { tenders: [...], onderwerpen: [{ tekst, aantal }] }
  function geef(tekst, opt) {
    opt = opt || {};
    var D = opt.data || CS.vergelijkbareTenders, leeg = { tenders: [], onderwerpen: [] };
    if (!D || !D.t) return leeg;
    var q = stammen(tekst);
    if (!q.length) return leeg;
    var C = bereid(D), qs = {};
    q.forEach(function (s) { qs[s] = 1; });
    var maxT = opt.max || 5, maxO = opt.maxOnderwerpen || 6;
    function scoor(rijen) {
      var uit = [];
      rijen.forEach(function (r) {
        var som = 0, delen = 0;
        r.st.forEach(function (s) { if (qs[s]) { som += Math.log(1 + C.n / C.df[s]); delen++; } });
        if (!delen) return;
        uit.push({ r: r, score: som / Math.sqrt(r.st.length + 2), delen: delen });
      });
      uit.sort(function (a, b) { return b.score - a.score || b.r.jaar - a.r.jaar || (a.r.titel < b.r.titel ? -1 : 1); });
      return uit;
    }
    var pool = C.rijen;
    if (opt.tendersoort && D.t[opt.tendersoort]) {
      pool = C.rijen.filter(function (r) { return r.sid === opt.tendersoort; });
    }
    var s = scoor(pool);
    if (!s.length && pool !== C.rijen) s = scoor(C.rijen);
    var top = s.slice(0, maxT);
    var tenders = top.map(function (x) {
      return { titel: x.r.titel, organisatie: x.r.organisatie, jaar: x.r.jaar, cpv: x.r.cpv, url: x.r.url, score: Math.round(x.score * 100) / 100 };
    });
    var plat = String(tekst || '').toLowerCase(), tel = {};
    s.slice(0, 20).forEach(function (x) {
      var c = x.r.cpv;
      if (!c || plat.indexOf(c.toLowerCase()) >= 0) return;
      var cs = stammen(c);
      if (cs.length && cs.every(function (w) { return qs[w]; })) return;
      tel[c] = (tel[c] || 0) + 1;
    });
    var onderwerpen = Object.keys(tel).sort(function (a, b) { return tel[b] - tel[a] || (a < b ? -1 : 1); })
      .slice(0, maxO).map(function (k) { return { tekst: k, aantal: tel[k] }; });
    return { tenders: tenders, onderwerpen: onderwerpen };
  }

  CS.aanbevelingen = { geef: geef, stammen: stammen };
  if (typeof module !== 'undefined' && module.exports) module.exports = CS.aanbevelingen;
})(typeof window !== 'undefined' ? window : globalThis);
