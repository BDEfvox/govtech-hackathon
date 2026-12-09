// Kleine tekst-hulpfuncties voor de AI-laag. Portable: geen node:-imports.

/**
 * Haalt het buitenste JSON-object of de buitenste JSON-array uit modeltekst.
 * Slaat afgesloten <think>-blokken over en zoekt de eerste parsebare buitenste { … } of [ … ],
 * ook als die in een codeblok staat.
 * Gooit een Error bij een niet afgesloten <think>-blok, een ongesloten buitenste JSON-structuur
 * of als er geen geldig JSON-object of geldige JSON-array te vinden is.
 */
export function haalJson(tekst) {
  if (typeof tekst !== 'string' || !tekst.trim()) {
    throw new Error('Het model gaf een leeg antwoord; er is geen JSON om te lezen.');
  }
  let t = '';
  let begin = 0;
  let denkDiepte = 0;
  for (const tag of tekst.matchAll(/<\/?think>/gi)) {
    if (denkDiepte === 0) t += tekst.slice(begin, tag.index) + ' ';
    if (tag[0][1] === '/') denkDiepte = Math.max(0, denkDiepte - 1);
    else denkDiepte++;
    begin = tag.index + tag[0].length;
  }
  if (denkDiepte) throw new Error('Het antwoord bevat een niet afgesloten <think>-blok.');
  t += tekst.slice(begin);
  let laatsteFout = null;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (c !== '{' && c !== '[') continue;
    const eind = vindEinde(t, i);
    if (eind < 0) throw new Error('Het modelantwoord bevat geen geldige JSON: de buitenste JSON-structuur is niet correct afgesloten.');
    try {
      return JSON.parse(t.slice(i, eind + 1));
    } catch (e) {
      laatsteFout = e;
      i = eind;
    }
  }
  const voorbeeld = tekst.trim().slice(0, 120).replace(/\s+/g, ' ');
  throw new Error(
    'Het modelantwoord bevat geen geldige JSON' +
      (laatsteFout ? ` (${laatsteFout.message})` : '') +
      `. Begin van het antwoord: "${voorbeeld}"`
  );
}

// Zoekt de index van het haakje dat de haak op `start` sluit, rekening houdend met strings.
function vindEinde(s, start) {
  const diepte = [];
  let inString = false;
  for (let i = start; i < s.length; i++) {
    const c = s[i];
    if (inString) {
      if (c === '\\') i++;
      else if (c === '"') inString = false;
      continue;
    }
    if (c === '"') inString = true;
    else if (c === '{' || c === '[') diepte.push(c === '{' ? '}' : ']');
    else if (c === '}' || c === ']') {
      if (diepte.pop() !== c) return -1;
      if (diepte.length === 0) return i;
    }
  }
  return -1;
}

/** Korte deterministische hash (cyrb53, 10 hex-tekens). Geen cryptografie; alleen voor stabiele ids en de mock. */
export function korteHash(tekst) {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < tekst.length; i++) {
    const c = tekst.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 2654435761);
    h2 = Math.imul(h2 ^ c, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  const n = 4294967296 * (2097151 & h2) + (h1 >>> 0);
  return n.toString(16).padStart(14, '0').slice(-10);
}

/** Verkort tekst op een woordgrens; voegt '…' toe als er iets is weggelaten. */
export function kortAf(tekst, max) {
  if (tekst.length <= max) return tekst;
  const stuk = tekst.slice(0, max);
  const spatie = stuk.lastIndexOf(' ');
  return (spatie > max * 0.6 ? stuk.slice(0, spatie) : stuk) + ' …';
}

/** impact zoals in het logboek: energie, CO2, tokens (zoals GreenPT ze meldt) en het aandeel in één echte aanroep. */
export function impactKort(impact) {
  if (!impact) return null;
  const uit = { energieWh: impact.energieWh ?? null, co2Gram: impact.co2Gram ?? null };
  if (impact.invoerTokens != null) uit.invoerTokens = impact.invoerTokens;
  if (impact.uitvoerTokens != null) uit.uitvoerTokens = impact.uitvoerTokens;
  if (impact.aandeel != null) uit.aandeel = impact.aandeel;
  return uit;
}

/** Deelt een batch-impact gelijk over n stappen, zodat de som in het logboek klopt (ook het aantal aanroepen). */
export function deelImpact(impact, n) {
  if (!impact || !n) return null;
  const d = (x) => (typeof x === 'number' ? x / n : null);
  const uit = { energieWh: d(impact.energieWh), co2Gram: d(impact.co2Gram), aandeel: 1 / n };
  if (impact.invoerTokens != null) uit.invoerTokens = d(impact.invoerTokens);
  if (impact.uitvoerTokens != null) uit.uitvoerTokens = d(impact.uitvoerTokens);
  return uit;
}
