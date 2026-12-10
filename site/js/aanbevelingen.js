// Concept. Aanbevelingen uit eerdere tenders via woordoverlap; geen taalmodel, niets verlaat de browser.
(function (root) {
  const CS = root.CS = root.CS || {};
  const STOPWOORDEN = 'de het een van voor met bij als dat dit deze die wij zijn wordt worden door ook naar niet aan uit over onder tot dan ' +
    'maar nog meer alle andere kan moet moeten willen heeft hebben ons onze hun haar zich wat wie hoe waar bij tijdens ' +
    'binnen tussen per via en of te in op om is er we u je ze';
  // Gewone objecten, geen Set: zo vallen ook namen als 'constructor' af, die verderop in de woordtabellen zouden botsen.
  const STOP = Object.fromEntries(STOPWOORDEN.split(' ').map((w) => [w, 1]));

  const stam = (w) => {
    if (w.length > 6 && /(en|er)$/.test(w)) return w.slice(0, -2);
    if (w.length > 5 && /(s|e)$/.test(w)) return w.slice(0, -1);
    return w;
  };
  function stammen(tekst) {
    const uit = [], gezien = {};
    CS.hulp.zonderDiakrieten(tekst).split(/[^a-z0-9]+/).forEach((w) => {
      if (w.length < 4 || STOP[w] || /^\d+$/.test(w)) return;
      const s = stam(w);
      if (!gezien[s]) { gezien[s] = 1; uit.push(s); }
    });
    return uit;
  }

  let cache = null;
  // Zet de compacte gegevens uit vergelijkbare-tenders.js om naar rijen en telt per woordstam in hoeveel rijen die voorkomt.
  function bereid(D) {
    if (cache?.D === D) return cache;
    const rijen = Object.entries(D.t).flatMap(([sid, tenders]) => tenders.map(([titel, org, jaar, cpv, pad]) => {
      const r = { sid, titel, organisatie: D.o[org], jaar, cpv: D.c[cpv], url: D.p + pad };
      r.st = stammen(r.titel + ' ' + r.cpv);
      return r;
    }));
    const df = {};
    rijen.forEach((r) => r.st.forEach((s) => { df[s] = (df[s] || 0) + 1; }));
    cache = { D, rijen, df };
    return cache;
  }

  // Rijen met minstens één gedeelde woordstam, beste eerst; zeldzame woorden wegen zwaarder.
  function scoor(rijen, vraag, { df, rijen: alle }) {
    return rijen.flatMap((r) => {
      const gedeeld = r.st.filter((s) => vraag.has(s));
      if (!gedeeld.length) return [];
      const som = gedeeld.reduce((t, s) => t + Math.log(1 + alle.length / df[s]), 0);
      return [{ r, score: som / Math.sqrt(r.st.length + 2) }];
    }).sort((a, b) => b.score - a.score || b.r.jaar - a.r.jaar || (a.r.titel < b.r.titel ? -1 : 1));
  }

  // De soorten dienst (cpv) onder de beste treffers die nog niet in de tekst staan.
  function onderwerpenUit(treffers, tekst, vraag) {
    const plat = String(tekst || '').toLowerCase(), tel = {};
    treffers.slice(0, 20).forEach(({ r: { cpv } }) => {
      if (!cpv || plat.includes(cpv.toLowerCase())) return;
      const woorden = stammen(cpv);
      if (woorden.length && woorden.every((w) => vraag.has(w))) return;
      tel[cpv] = (tel[cpv] || 0) + 1;
    });
    return Object.keys(tel)
      .sort((a, b) => tel[b] - tel[a] || (a < b ? -1 : 1))
      .map((k) => ({ tekst: k, aantal: tel[k] }));
  }

  // geef(tekst, { tendersoort, max, maxOnderwerpen, data }) -> { tenders: [...], onderwerpen: [{ tekst, aantal }] }
  function geef(tekst, opt) {
    opt = opt || {};
    const D = opt.data || CS.vergelijkbareTenders;
    const vraag = new Set(D?.t ? stammen(tekst) : []);
    if (!vraag.size) return { tenders: [], onderwerpen: [] };
    const C = bereid(D);
    // Eerst binnen de gekozen tendersoort; zonder treffers daar alsnog over alles.
    let treffers = opt.tendersoort && D.t[opt.tendersoort]
      ? scoor(C.rijen.filter((r) => r.sid === opt.tendersoort), vraag, C)
      : [];
    if (!treffers.length) treffers = scoor(C.rijen, vraag, C);
    const tenders = treffers.slice(0, opt.max || 5).map(({ r: { titel, organisatie, jaar, cpv, url }, score }) =>
      ({ titel, organisatie, jaar, cpv, url, score: Math.round(score * 100) / 100 }));
    return { tenders, onderwerpen: onderwerpenUit(treffers, tekst, vraag).slice(0, opt.maxOnderwerpen || 6) };
  }

  CS.aanbevelingen = { geef };
})(typeof window !== 'undefined' ? window : globalThis);
