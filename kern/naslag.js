// Keuzelijsten voor de schermen en voorstellen uit vrije tekst met vaste trefwoorden (geen taalmodel).
// Alles komt uit de gegevensbundel. Trefwoorden staan in kleine letters zonder accenten. Bij gegevenssoorten en
// botsingen telt het hele woord of de hele woordgroep; een * aan het eind betekent "en elk vervolg". Tendersoorten
// worden herkend op woordstam, zoals site/js/herkenning.js.
// Concept, opgesteld met hulp van AI; geen juridisch advies.

import { kVan, celVan } from './rekenregels.js';

/** @typedef {import('./typen.js').Naslag} Naslag */
/** @typedef {import('./typen.js').Voorstel} Voorstel */

const AANTAL_VOORSTELLEN = 5;
const MINSTE_GEWICHT = 5;   // zoals de site: één alledaags woord is nog geen voorstel
const ASSEN = [1, 2, 3, 4];

// De open vragen bij wettelijke voorwaarden: de voorwaarden die de selectie niet zelf uit de gegevens afleidt.
function voorwaarden(bundel) {
  const afgeleid = bundel.selectie.voorwaarden_afgeleid, vragen = new Map();
  bundel.eisen.forEach(({ wettelijk }) => {
    const id = wettelijk.voorwaarde;
    if (id && !(id in afgeleid) && !vragen.has(id)) vragen.set(id, bundel.teksten.voorwaarden[id] || wettelijk.voorwaardetekst);
  });
  return [...vragen].map(([id, vraag]) => ({ id, vraag }));
}

/**
 * @param {Object} bundel
 * @returns {Naslag}
 */
export function naslag(bundel) {
  const { matrix, teksten: { namen } } = bundel;
  return {
    bundel: bundel.versie,
    tendersoorten: Object.entries(bundel.soorten).map(([id, s]) => ({ id, naam: s.naam, groep: s.groep, K: kVan(matrix, s).K, D: s.d })),
    gegevenssoorten: bundel.gegevenssoorten.map((g) => ({ id: g.id, naam: g.naam, voorbeeld: g.voorbeeld, D: g.d })),
    scopes: Object.entries(bundel.selectie.scopes).map(([id, s]) => ({ id, naam: s.omschrijving })),
    voorwaarden: voorwaarden(bundel),
    matrix: ASSEN.map((k) => ({
      k, naam: namen.k[k],
      cellen: ASSEN.map((d) => { const { eis, streef } = celVan(matrix, k, d); return { d, eis, streef }; }),
    })),
    namen: { k: { ...namen.k }, d: { ...namen.d }, niveau: { ...namen.niveau } },
    eisen: bundel.eisen.map(({ id, titel, hoofdstuk }) => ({ id, titel, hoofdstuk })),
    voorbeelden: JSON.parse(JSON.stringify(bundel.voorbeelden)),
  };
}

const plat = (s) => String(s ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

// De woorden in de (platte) tekst die op een van de trefwoorden passen, elk één keer.
function treffers(trefwoorden, tekst) {
  const uit = new Set();
  trefwoorden.forEach((t) => {
    const patroon = t.replace(/\*$/, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + (t.endsWith('*') ? '\\w*' : '');
    for (const m of tekst.matchAll(new RegExp('\\b' + patroon + '\\b', 'g'))) uit.add(m[0]);
  });
  return [...uit];
}

// De woordstam zoals kern/bouw_bundel.py en site/js/herkenning.js die bepalen.
function stam(w) {
  if (w.length > 6 && /(en|er)$/.test(w)) return w.slice(0, -2);
  if (w.length > 5 && /(s|e)$/.test(w)) return w.slice(0, -1);
  return w;
}

// Tendersoorten bij de tekst, beste eerst. Een woord uit de naam telt drie keer zo zwaar als een woord uit de
// gegevens van de soort, en zwaarder naarmate minder soorten het gebruiken.
function tendersoorten(bundel, tekst) {
  const vraag = new Map(tekst.split(/[^a-z0-9]+/).filter((w) => w.length >= 4).map((w) => [stam(w), w]));
  const { soorten, naamwoorden } = bundel.herkenning;
  const rijen = Object.entries(soorten).map(([id, woorden]) => {
    const naam = new Set(naamwoorden[id].map(stam));
    return { id, gewichten: new Map(woorden.map((w) => [stam(w), naam.has(stam(w)) ? 3 : 1])) };
  });
  const aantal = new Map();
  rijen.forEach((r) => r.gewichten.forEach((_, s) => aantal.set(s, (aantal.get(s) || 0) + 1)));
  return rijen
    .map(({ id, gewichten }) => {
      const raak = [...vraag.keys()].filter((s) => gewichten.has(s));
      const gewicht = raak.reduce((som, s) => som + gewichten.get(s) * Math.log(1 + rijen.length / aantal.get(s)), 0);
      return { id, woorden: raak.map((s) => vraag.get(s)), gewicht };
    })
    .filter((s) => s.gewicht >= MINSTE_GEWICHT)
    .sort((a, b) => b.gewicht - a.gewicht)
    .slice(0, AANTAL_VOORSTELLEN)
    .map(({ id, woorden }) => ({ id, naam: bundel.soorten[id].naam, woorden }));
}

/**
 * Een voorstel verandert niets: het scherm biedt het aan en de ambtenaar neemt het over of niet.
 * @param {Object} bundel
 * @param {string} omschrijving
 * @returns {Voorstel}
 */
export function stelVoor(bundel, omschrijving) {
  const tekst = plat(omschrijving), uit = { tendersoorten: [], gegevens: {}, meldingen: [] };
  if (!tekst.trim()) return uit;
  uit.tendersoorten = tendersoorten(bundel, tekst);
  bundel.gegevenssoorten.forEach((g) => {
    const woorden = treffers(g.trefwoorden, tekst);
    if (woorden.length) uit.gegevens[g.id] = woorden;
  });
  bundel.herkenning.botsingen.forEach((b) => {
    const woorden = treffers(b.trefwoorden, tekst);
    if (!woorden.length) return;
    uit.meldingen.push({ code: 'richtlijn-botst', ernst: 'let-op', veld: 'omschrijving',
      tekst: 'Uw omschrijving noemt "' + woorden.join('", "') + '". ' + b.tekst });
  });
  return uit;
}
