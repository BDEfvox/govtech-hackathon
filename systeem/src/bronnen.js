// Brondocumenten: letterlijke citaatcontrole en BM25-zoeken over het opgeslagen corpus.
// Portable core: geen node:-imports, geen fs. Het corpus wordt als argument meegegeven (zie laadCorpus).
// Het corpus (data/corpus.json) wordt gebouwd door scripts/bouw-bronnen.mjs; dit bestand bevat de
// normalisatie en tokenisering die bouwscript en runtime delen, zodat index en query hetzelfde tokeniseren.

export const MIN_CITAAT_TEKENS = 25;

const CURLY_ENKEL = /[‘’‚‛′´`]/;
const CURLY_DUBBEL = /[“”„‟″«»]/;
const STREEPJES = /[‐-―−﹘﹣－]/;
const ONZICHTBAAR = /[­​‌‍⁠﻿]/;
const PRIVATE_USE = /[-]/;
const LETTER = /\p{L}/u;
const KLEINE_LETTER = /\p{Ll}/u;

// Kern van de normalisatie. Met `metKaart` geeft hij ook voor elk uitvoerteken de index in de
// NFKC-vorm van de invoer terug, zodat context() de originele tekst kan tonen.
function normaliseerKern(tekst, metKaart) {
  const t = String(tekst ?? '').normalize('NFKC');
  const uit = [];
  const kaart = metKaart ? [] : null;
  const n = t.length;
  let i = 0;
  while (i < n) {
    let c = t[i];
    if (ONZICHTBAAR.test(c)) { i++; continue; }
    if (CURLY_ENKEL.test(c)) c = "'";
    else if (CURLY_DUBBEL.test(c)) c = '"';
    else if (STREEPJES.test(c)) c = '-';

    if (c === '-' && uit.length && LETTER.test(uit[uit.length - 1])) {
      // afbreekstreepje aan het regeleinde: "verwer-\nking" -> "verwerking"
      let j = i + 1;
      while (j < n && (t[j] === ' ' || t[j] === '\t' || t[j] === '\r')) j++;
      if (t[j] === '\n') {
        while (j < n && /\s/.test(t[j])) j++;
        if (j < n && KLEINE_LETTER.test(t[j])) { i = j; continue; }
      }
    }
    // A remaining hyphen counts as a space: pdftotext drops some hyphen glyphs (VNG writes "Niet‑EU" with a
    // non-breaking hyphen U+2011, which comes out as "Niet EU"). Treating '-' and ' ' alike keeps
    // "niet-EU" and "niet EU" equal without letting any word differ.
    if (/\s/.test(c) || c === '-' || PRIVATE_USE.test(c)) {
      if (uit.length && uit[uit.length - 1] !== ' ') {
        uit.push(' ');
        if (kaart) kaart.push(i);
      }
      i++;
      continue;
    }
    const klein = c.toLowerCase();
    for (let k = 0; k < klein.length; k++) {
      uit.push(klein[k]);
      if (kaart) kaart.push(i);
    }
    i++;
  }
  if (uit.length && uit[uit.length - 1] === ' ') { uit.pop(); if (kaart) kaart.pop(); }
  return { tekst: uit.join(''), kaart, nfkc: t };
}

/** NFKC, zachte streepjes weg, gekrulde aanhalingstekens recht, afbreking aan regeleinde samengevoegd,
 *  overige streepjes als spatie, whitespace samengevouwen, kleine letters. Tekens uit het Private Use Area
 *  (pdftotext-restanten van symbolen) worden spaties; « en » worden gewone aanhalingstekens ("). */
export function normaliseer(tekst) {
  return normaliseerKern(tekst, false).tekst;
}

// ---------------------------------------------------------------------------------------------
// Tokenisering voor BM25 (gedeeld met het bouwscript)

const STOPWOORDEN_NL = `de het een en van in op te dat die dit deze is zijn was waren wordt worden werd werden
 voor met aan door bij als om of ook niet geen wel maar dan nog nu naar uit over onder tot tussen tegen
 binnen buiten zonder tijdens na per ter ten der des den er hier daar waar waarbij waarvan waarop waarmee
 hierbij hiervan hierop hiermee daarbij daarvan daarop daarmee dient dienen kan kunnen moet moeten zal zullen
 zou zouden heeft hebben had hadden hun hen zij ze hij haar zijn wij we u uw ons onze mijn jij je ik men
 welke welk wat wie hoe waarom indien tenzij mits omdat zodat zodra terwijl aldus dus echter hetzij evenals
 zoals slechts alleen alle alles elke elk iedere ieder andere ander meer meest minder reeds eens al
 sinds ten opzichte lid leden onderdeel sub`.split(/\s+/).filter(Boolean);

const STOPWOORDEN_EN = `the a an and or of in on at to for with by from as is are was were be been being this that
 these those it its they them their there here which who whom what when where why how not no nor but if then than
 so such into onto over under about between within without during after before against also can could shall should
 will would may might must has have had do does did done any all each every other another more most less
 per via upon whether while`.split(/\s+/).filter(Boolean);

export const STOPWOORDEN = new Set([...STOPWOORDEN_NL, ...STOPWOORDEN_EN]);

/** Kleine letters, diakritica weg, splits op niet-alfanumeriek, stopwoorden eruit,
 *  meervoud op '-en' (vanaf 6 tekens) eraf. Zelfde functie bij bouwen en zoeken. */
export function tokeniseer(tekst) {
  const schoon = String(tekst ?? '').normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const uit = [];
  for (const woord of schoon.split(/[^a-z0-9]+/)) {
    if (woord.length < 2 || STOPWOORDEN.has(woord)) continue;
    let w = woord;
    if (w.length >= 6 && w.endsWith('en')) w = w.slice(0, -2);
    uit.push(w);
  }
  return uit;
}

/** Termfrequenties voor de BM25-index: { termen: Map term → [i, n, …], dl: tokens per passage, totaal, N }.
 *  Passages waarvoor `telt` onwaar is, doen niet mee (dl 0). */
export function telTermen(passages, telt = () => true) {
  const termen = new Map();
  const dl = new Array(passages.length).fill(0);
  let totaal = 0;
  let N = 0;
  passages.forEach((p, i) => {
    if (!telt(p)) return;
    const tf = new Map();
    const tokens = tokeniseer(p.tekst);
    for (const t of tokens) tf.set(t, (tf.get(t) ?? 0) + 1);
    dl[i] = tokens.length;
    totaal += tokens.length;
    N++;
    for (const [t, n] of tf) {
      if (!termen.has(t)) termen.set(t, []);
      termen.get(t).push(i, n);
    }
  });
  return { termen, dl, totaal, N };
}

// ---------------------------------------------------------------------------------------------
// Corpus

/** json = inhoud van data/corpus.json. Voegt alleen opzoektabellen toe; geen indexbouw, geen normalisatie. */
export function laadCorpus(json) {
  if (!json || !Array.isArray(json.bronnen) || !Array.isArray(json.passages)) {
    throw new Error('Ongeldig corpus: verwacht { bronnen: [], passages: [], index }.');
  }
  const bronMap = new Map(json.bronnen.map((b) => [b.id, b]));
  const passageMap = new Map();
  const perBron = new Map();
  json.passages.forEach((p, i) => {
    passageMap.set(p.id, i);
    if (!perBron.has(p.bronId)) perBron.set(p.bronId, []);
    perBron.get(p.bronId).push(i);
  });
  return { ...json, _bronMap: bronMap, _passageMap: passageMap, _perBron: perBron, _norm: new Map(), _normPassage: new Map() };
}

export function bron(corpus, bronId) {
  return corpus._bronMap.get(bronId) ?? null;
}

export function passage(corpus, passageId) {
  const i = corpus._passageMap.get(passageId);
  return i === undefined ? null : corpus.passages[i];
}

// Genormaliseerde tekst per bron, lui en één keer per proces berekend: passages worden los genormaliseerd
// en met één spatie aan elkaar gezet. `start[j]` is de beginpositie van passage j (in `idx`).
function normBron(corpus, bronId) {
  let n = corpus._norm.get(bronId);
  if (n) return n;
  const idx = corpus._perBron.get(bronId) ?? [];
  const delen = [];
  const start = [];
  let pos = 0;
  for (const i of idx) {
    const t = normaliseer(corpus.passages[i].tekst);
    start.push(pos);
    delen.push(t);
    pos += t.length + 1;
  }
  n = { tekst: delen.join(' '), start, idx };
  corpus._norm.set(bronId, n);
  return n;
}

function normPassage(corpus, i) {
  let t = corpus._normPassage.get(i);
  if (t === undefined) {
    t = normaliseer(corpus.passages[i].tekst);
    corpus._normPassage.set(i, t);
  }
  return t;
}

function passageBijPositie(n, pos) {
  let lo = 0;
  let hi = n.start.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (n.start[mid] <= pos) lo = mid; else hi = mid - 1;
  }
  return lo; // index in n.idx
}

/** BM25 over de voorberekende index. Geeft [{ passageId, bronId, score }], hoogste eerst. */
export function zoek(corpus, query, { k = 5, bronIds } = {}) {
  const ix = corpus.index;
  if (!ix || !ix.termen) return [];
  const toegestaan = bronIds && bronIds.length ? new Set(bronIds) : null;
  const N = ix.N;
  const scores = new Map();
  const gezien = new Set();
  for (const term of tokeniseer(query)) {
    if (gezien.has(term)) continue;
    gezien.add(term);
    const post = ix.termen[term];
    if (!post) continue;
    const df = post.length / 2;
    const idf = Math.log(1 + (N - df + 0.5) / (df + 0.5));
    for (let j = 0; j < post.length; j += 2) {
      const p = post[j];
      const tf = post[j + 1];
      const norm = 1 - ix.b + (ix.b * ix.dl[p]) / ix.avgdl;
      const s = (idf * tf * (ix.k1 + 1)) / (tf + ix.k1 * norm);
      scores.set(p, (scores.get(p) ?? 0) + s);
    }
  }
  const uit = [];
  for (const [p, score] of scores) {
    const ps = corpus.passages[p];
    if (toegestaan && !toegestaan.has(ps.bronId)) continue;
    uit.push({ passageId: ps.id, bronId: ps.bronId, score: Math.round(score * 1e4) / 1e4 });
  }
  uit.sort((a, b) => b.score - a.score || (a.passageId < b.passageId ? -1 : 1));
  return uit.slice(0, k);
}

function zoekPositie(corpus, q, { bronId, passageId }) {
  if (passageId) {
    const i = corpus._passageMap.get(passageId);
    if (i === undefined) return { reden: `passage ${passageId} bestaat niet` };
    const pos = normPassage(corpus, i).indexOf(q);
    return pos < 0 ? { reden: 'citaat niet letterlijk gevonden in de opgegeven passage' }
      : { bron: corpus.passages[i].bronId, passageIdx: i, pos, binnenPassage: true };
  }
  const bronnen = bronId ? [bronId] : corpus.bronnen.map((b) => b.id);
  if (bronId && !corpus._bronMap.has(bronId)) return { reden: `bron ${bronId} bestaat niet` };
  for (const id of bronnen) {
    const n = normBron(corpus, id);
    const pos = n.tekst.indexOf(q);
    if (pos >= 0) return { bron: id, passageIdx: n.idx[passageBijPositie(n, pos)], pos, n };
  }
  return { reden: bronId ? `citaat niet letterlijk gevonden in ${bronId}` : 'citaat niet letterlijk gevonden in een van de bronnen' };
}

/** Exacte controle: normaliseer(citaat) moet als deelstring in de genormaliseerde brontekst staan.
 *  Zoekt in de opgegeven passage, anders in de opgegeven bron, anders in alle bronnen.
 *  Citaten korter dan 25 genormaliseerde tekens tellen nooit als gevonden. */
export function vindCitaat(corpus, citaat, { bronId, passageId } = {}) {
  const q = normaliseer(citaat);
  if (q.length < MIN_CITAAT_TEKENS) {
    return { gevonden: false, reden: `citaat te kort (${q.length} tekens; minimaal ${MIN_CITAAT_TEKENS} na normalisatie)` };
  }
  const r = zoekPositie(corpus, q, { bronId, passageId });
  if (r.reden) return { gevonden: false, reden: r.reden };
  const ps = corpus.passages[r.passageIdx];
  const c = maakContext(corpus, r, q, 150);
  return { gevonden: true, bronId: ps.bronId, passageId: ps.id, plaats: ps.plaats, context: c.tekst };
}

// Werkt de gevonden positie om naar de originele brontekst met omringende tekst.
function maakContext(corpus, r, q, tekens) {
  const bronId = corpus.passages[r.passageIdx].bronId;
  let n = r.n;
  let eersteIdx;
  let eindIdx;
  let lokaalStart;
  let lokaalEind;
  if (r.binnenPassage) {
    eersteIdx = r.passageIdx;
    eindIdx = r.passageIdx;
    lokaalStart = r.pos;
    lokaalEind = r.pos + q.length;
  } else {
    if (!n) n = normBron(corpus, bronId);
    const a = passageBijPositie(n, r.pos);
    const b = passageBijPositie(n, r.pos + q.length - 1);
    eersteIdx = n.idx[a];
    eindIdx = n.idx[b];
    lokaalStart = r.pos - n.start[a];
    lokaalEind = r.pos + q.length - n.start[b];
  }
  const eerste = corpus.passages[eersteIdx];
  const kernA = normaliseerKern(eerste.tekst, true);
  const origStart = kernA.kaart[lokaalStart];
  let origEindTekst;
  let origEind;
  if (eindIdx === eersteIdx) {
    origEindTekst = kernA.nfkc;
    origEind = kernA.kaart[Math.min(lokaalEind, kernA.kaart.length) - 1] + 1;
  } else {
    const kernB = normaliseerKern(corpus.passages[eindIdx].tekst, true);
    origEindTekst = kernB.nfkc;
    origEind = kernB.kaart[Math.min(lokaalEind, kernB.kaart.length) - 1] + 1;
  }
  const opschonen = (s) => s.replace(/­/g, '').replace(/(\p{L})-[ \t\r]*\n\s*(?=\p{Ll})/gu, '$1').replace(/\s+/g, ' ');
  // citaat zoals de bron het geeft (over passages heen aaneengesloten)
  let kern;
  if (eindIdx === eersteIdx) kern = kernA.nfkc.slice(origStart, origEind);
  else {
    const stukken = [kernA.nfkc.slice(origStart)];
    const idxLijst = r.n ? r.n.idx : normBron(corpus, bronId).idx;
    const p0 = idxLijst.indexOf(eersteIdx);
    const p1 = idxLijst.indexOf(eindIdx);
    for (let j = p0 + 1; j < p1; j++) stukken.push(corpus.passages[idxLijst[j]].tekst.normalize('NFKC'));
    stukken.push(origEindTekst.slice(0, origEind));
    kern = stukken.join('\n');
  }
  // voor- en natekst, ook uit buurpassages als de passage zelf te kort is
  const idxLijst = r.n ? r.n.idx : normBron(corpus, bronId).idx;
  let voor = kernA.nfkc.slice(0, origStart);
  for (let j = idxLijst.indexOf(eersteIdx) - 1; j >= 0 && opschonen(voor).length < tekens; j--) {
    voor = corpus.passages[idxLijst[j]].tekst.normalize('NFKC') + '\n' + voor;
  }
  let na = origEindTekst.slice(origEind);
  for (let j = idxLijst.indexOf(eindIdx) + 1; j < idxLijst.length && opschonen(na).length < tekens; j++) {
    na = na + '\n' + corpus.passages[idxLijst[j]].tekst.normalize('NFKC');
  }
  voor = opschonen(voor).trimStart();
  na = opschonen(na).trimEnd();
  const knip = (s, van) => {
    if (s.length <= tekens) return s;
    return van === 'links' ? '…' + s.slice(s.length - tekens).replace(/^\S*\s/, '') : s.slice(0, tekens).replace(/\s\S*$/, '') + '…';
  };
  const v = knip(voor, 'links');
  const nn = knip(na, 'rechts');
  const k = opschonen(kern).trim();
  return { voor: v, citaat: k, na: nn, tekst: `${v} ${k} ${nn}`.replace(/\s+/g, ' ').trim(), passage: eerste };
}

/** Het citaat zoals het in de bron staat, met omringende tekst (`tekens` aan elke kant), voor de
 *  zij-aan-zij controle. → { bronId, passageId, plaats, voor, citaat, na, tekst } of null als het citaat
 *  niet letterlijk in de bron staat (of korter is dan 25 genormaliseerde tekens). */
export function context(corpus, bronId, citaat, tekens = 400) {
  const q = normaliseer(citaat);
  if (q.length < MIN_CITAAT_TEKENS) return null;
  const r = zoekPositie(corpus, q, { bronId });
  if (r.reden) return null;
  const c = maakContext(corpus, r, q, tekens);
  return {
    bronId: c.passage.bronId,
    passageId: c.passage.id,
    plaats: c.passage.plaats,
    voor: c.voor,
    citaat: c.citaat,
    na: c.na,
    tekst: c.tekst,
  };
}
