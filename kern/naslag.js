// Keuzelijsten voor de schermen en voorstellen uit vrije tekst met vaste trefwoorden (geen taalmodel).
// Alles komt uit de gegevensbundel. Een trefwoord is een stukje reguliere expressie dat als heel woord
// moet voorkomen ('zaaksysteem', 'buiten de eu', 'medisch\w*'), in kleine letters.
// Concept, opgesteld met hulp van AI; geen juridisch advies.

import { kVan, celVan } from './rekenregels.js';

/** @typedef {import('./typen.js').Naslag} Naslag */
/** @typedef {import('./typen.js').Voorstel} Voorstel */

const AANTAL_VOORSTELLEN = 5;
const ASSEN = [1, 2, 3, 4];

// De open vragen bij wettelijke voorwaarden: de voorwaarden die de selectie niet zelf uit de gegevens afleidt.
function voorwaarden(bundel) {
  const afgeleid = bundel.selectie.voorwaarden_afgeleid, vragen = new Map();
  bundel.eisen.forEach(({ wettelijk }) => {
    const id = wettelijk.voorwaarde;
    if (id && !(id in afgeleid) && !vragen.has(id)) vragen.set(id, bundel.teksten.voorwaarden?.[id] || wettelijk.voorwaardetekst);
  });
  return [...vragen].map(([id, vraag]) => ({ id, vraag }));
}

/**
 * @param {Object} bundel
 * @returns {Naslag}
 */
export function naslag(bundel) {
  const { matrix, teksten } = bundel;
  return {
    bundel: bundel.versie,
    tendersoorten: Object.entries(bundel.soorten).map(([id, s]) => ({ id, naam: s.naam, groep: s.groep, K: kVan(matrix, s).K, D: s.d })),
    gegevenssoorten: bundel.gegevenssoorten.map((g) => ({ id: g.id, naam: g.naam, voorbeeld: g.voorbeeld, D: g.d })),
    scopes: Object.entries(bundel.selectie.scopes).map(([id, s]) => ({ id, naam: s.omschrijving })),
    voorwaarden: voorwaarden(bundel),
    matrix: ASSEN.map((k) => ({
      k, naam: teksten.k[k],
      cellen: ASSEN.map((d) => { const { eis, streef } = celVan(matrix, k, d); return { d, eis, streef }; }),
    })),
    namen: { k: { ...teksten.k }, d: { ...teksten.d }, niveau: { ...teksten.niveau } },
    eisen: bundel.eisen.map(({ id, titel, hoofdstuk }) => ({ id, titel, hoofdstuk })),
    voorbeelden: JSON.parse(JSON.stringify(bundel.voorbeelden)),
  };
}

const plat = (s) => String(s ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

// De woorden in de (platte) tekst die op een van de trefwoorden passen, elk één keer.
function treffers(trefwoorden, tekst) {
  const uit = new Set();
  trefwoorden.forEach((t) => { for (const m of tekst.matchAll(new RegExp('\\b(?:' + plat(t) + ')\\b', 'g'))) uit.add(m[0]); });
  return [...uit];
}

/**
 * Een voorstel verandert niets: het scherm biedt het aan en de ambtenaar neemt het over of niet.
 * Tendersoorten: elk gevonden trefwoord telt, zwaarder naarmate minder soorten het gebruiken.
 * @param {Object} bundel
 * @param {string} omschrijving
 * @returns {Voorstel}
 */
export function stelVoor(bundel, omschrijving) {
  const tekst = plat(omschrijving), uit = { tendersoorten: [], gegevens: {}, meldingen: [] };
  if (!tekst.trim()) return uit;
  const soorten = Object.entries(bundel.herkenning.soorten), aantal = new Map();
  soorten.forEach(([, woorden]) => woorden.forEach((w) => aantal.set(w, (aantal.get(w) || 0) + 1)));
  uit.tendersoorten = soorten
    .map(([id, woorden]) => {
      const raak = woorden.filter((w) => treffers([w], tekst).length);
      return { id, woorden: treffers(raak, tekst), gewicht: raak.reduce((som, w) => som + 1 / aantal.get(w), 0) };
    })
    .filter((s) => s.gewicht > 0)
    .sort((a, b) => b.gewicht - a.gewicht)
    .slice(0, AANTAL_VOORSTELLEN)
    .map(({ id, woorden }) => ({ id, naam: bundel.soorten[id].naam, woorden }));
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
