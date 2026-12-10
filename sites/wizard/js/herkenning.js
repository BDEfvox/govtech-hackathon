// Herkenning van de tendersoort uit een vrije tekst: woordovereenkomst met de naam en de gegevens van elke tendersoort,
// zwaarder voor zeldzame woorden. Vaste regels, geen taalmodel; de ambtenaar beslist met één klik.
// Pure module: geen scherm, geen state. CS.herkenning.tender(tekst) geeft het tendersoort-object of null.
(function (root) {
  const CS = root.CS = root.CS || {};
  // Geen CS.hulp: herkenning.js draait ook op de eenvoudige site (ambtenaar.html).
  const STOPWOORDEN = 'voor met bij als dat dit deze die wij zijn wordt worden door ook naar niet aan uit over onder tot dan maar nog meer ' +
    'alle andere kan moet moeten willen heeft hebben ons onze hun haar zich wat wie hoe waar wanneer omdat zodat tussen ' +
    'binnen eventueel inclusief gemeente organisatie diensten dienst nieuwe nieuw gaan graag eisen eis richtlijnen tender';
  // Gewone objecten, geen Set: zo vallen ook namen als 'constructor' af, die verderop in de woordtabellen zouden botsen.
  const STOP = Object.fromEntries(STOPWOORDEN.split(' ').map((w) => [w, 1]));

  const stam = (w) => {
    if (w.length > 6 && /(en|er)$/.test(w)) return w.slice(0, -2);
    if (w.length > 5 && /(s|e)$/.test(w)) return w.slice(0, -1);
    return w;
  };
  function stammen(tekst) {
    const uit = [], gezien = {};
    String(tekst || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/[^a-z0-9]+/).forEach((w) => {
      if (w.length < 4 || STOP[w] || /^\d+$/.test(w)) return;
      const s = stam(w);
      if (!gezien[s]) { gezien[s] = 1; uit.push(s); }
    });
    return uit;
  }

  // Per tendersoort het gewicht van elke woordstam (naam 3, gegevens 1) en in hoeveel soorten die voorkomt.
  let index = null;
  function bouwIndex() {
    const lijst = Array.isArray(CS.tendersoorten) ? CS.tendersoorten : [];
    if (index?.lijst === lijst) return index;
    const df = {};
    const rijen = lijst.map((t) => {
      const w = {};
      stammen((t.datasoorten || []).join(' ')).forEach((x) => { w[x] = 1; });
      stammen(t.label || t.naam || '').forEach((x) => { w[x] = 3; });
      Object.keys(w).forEach((x) => { df[x] = (df[x] || 0) + 1; });
      return { t, w };
    });
    index = { lijst, rijen, df };
    return index;
  }

  function tender(tekst) {
    const vraag = stammen(tekst);
    if (!vraag.length) return null;
    const { lijst, rijen, df } = bouwIndex();
    const idf = (x) => Math.log(1 + lijst.length / df[x]);
    const scores = rijen.map(({ t, w }) => ({ t, som: vraag.reduce((som, x) => (w[x] ? som + w[x] * idf(x) : som), 0) }));
    // Alleen voorstellen als de beste soort duidelijk wint; bij gelijke stand telt de eerste uit de lijst.
    scores.sort((a, b) => b.som - a.som);
    const [beste, tweede] = scores;
    if (!beste || beste.som < 5 || beste.som - (tweede?.som || 0) < 1) return null;
    return beste.t;
  }

  CS.herkenning = { tender };
  CS.tenderVoorstel = tender;
  if (typeof module !== 'undefined' && module.exports) module.exports = CS.herkenning;
})(typeof globalThis !== 'undefined' ? globalThis : this);
