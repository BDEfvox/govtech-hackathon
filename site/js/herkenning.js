// Herkenning van de tendersoort uit een vrije tekst: woordovereenkomst met de naam en de gegevens van elke tendersoort,
// zwaarder voor zeldzame woorden. Vaste regels, geen taalmodel; de ambtenaar beslist met één klik.
// Pure module: geen scherm, geen state. CS.herkenning.tender(tekst) geeft het tendersoort-object of null.
(function (root) {
  var CS = root.CS = root.CS || {};
  function zonder(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  var TS_STOP = {};
  ('voor met bij als dat dit deze die wij zijn wordt worden door ook naar niet aan uit over onder tot dan maar nog meer alle andere kan moet moeten willen heeft hebben ons onze hun haar zich wat wie hoe waar wanneer omdat zodat tussen binnen eventueel inclusief gemeente organisatie diensten dienst nieuwe nieuw gaan graag eisen eis richtlijnen tender').split(' ').forEach(function (w) { TS_STOP[w] = 1; });
  function tsStam(w) {
    if (w.length > 6 && /(en|er)$/.test(w)) return w.slice(0, -2);
    if (w.length > 5 && /(s|e)$/.test(w)) return w.slice(0, -1);
    return w;
  }
  function tsStammen(t) {
    var uit = [], gezien = {};
    zonder(t).split(/[^a-z0-9]+/).forEach(function (w) {
      if (w.length < 4 || TS_STOP[w] || /^\d+$/.test(w)) return;
      var x = tsStam(w);
      if (!gezien[x]) { gezien[x] = 1; uit.push(x); }
    });
    return uit;
  }
  var tsIndex = null;
  function tsBouw() {
    var lijst = Array.isArray(CS.tendersoorten) ? CS.tendersoorten : [];
    if (tsIndex && tsIndex.lijst === lijst) return tsIndex;
    var df = {}, rijen = lijst.map(function (t) {
      var naam = tsStammen(t.label || t.naam || ''), geg = tsStammen((t.datasoorten || []).join(' '));
      var w = {};
      geg.forEach(function (x) { w[x] = 1; });
      naam.forEach(function (x) { w[x] = 3; });
      Object.keys(w).forEach(function (x) { df[x] = (df[x] || 0) + 1; });
      return { t: t, w: w };
    });
    tsIndex = { lijst: lijst, rijen: rijen, df: df, n: lijst.length };
    return tsIndex;
  }
  function tenderVoorstel(tekst) {
    var q = tsStammen(tekst);
    if (!q.length) return null;
    var I = tsBouw(), beste = null, tweede = 0;
    I.rijen.forEach(function (r, i) {
      var som = 0;
      q.forEach(function (x) {
        var gewicht = r.w[x], sleutel = x;
        if (!gewicht) {
          // samenstellingen: "schoonmaakwerk" past bij "schoonmaak"; telt minder dan een gelijk woord
          Object.keys(r.w).forEach(function (y) {
            if (y.length >= 5 && x.length >= 5 && (x.indexOf(y) === 0 || y.indexOf(x) === 0) && r.w[y] * 0.75 > gewicht) { gewicht = r.w[y] * 0.75; sleutel = y; }
          });
        }
        if (gewicht) som += gewicht * Math.log(1 + I.n / (I.df[sleutel] || 1));
      });
      if (som > 0 && (!beste || som > beste.som)) { if (beste) tweede = beste.som; beste = { t: r.t, som: som, i: i }; }
      else if (som > tweede) tweede = som;
    });
    if (!beste || beste.som < 5 || beste.som - tweede < 1) return null;
    return beste.t;
  }
  CS.herkenning = { tender: tenderVoorstel, stammen: tsStammen };
  CS.tenderVoorstel = tenderVoorstel;
  if (typeof module !== 'undefined' && module.exports) module.exports = CS.herkenning;
})(typeof globalThis !== 'undefined' ? globalThis : this);
