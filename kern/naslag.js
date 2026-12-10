// Keuzelijsten voor de schermen en voorstellen uit vrije tekst met vaste trefwoorden (geen taalmodel).
// Alles komt uit de gegevensbundel. Trefwoorden staan in kleine letters zonder accenten. Bij gegevenssoorten en
// botsingen telt het hele woord of de hele woordgroep; een * aan het eind betekent "en elk vervolg". Tendersoorten
// worden herkend op woordstam, zoals de herkenning van de oude site (js/herkenning.js).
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
  bundel.eisen.forEach(({ id: eisId, wettelijk }) => {
    const id = wettelijk.voorwaarde;
    if (!id || id in afgeleid) return;
    if (!vragen.has(id)) vragen.set(id, { tekst: bundel.teksten.voorwaarden[id] || wettelijk.voorwaardetekst, eisen: [] });
    vragen.get(id).eisen.push(eisId);
  });
  // De tekst is een vraag (ja, nee of weet ik niet) met de toelichting apart: de zin met het vraagteken is de vraag.
  return [...vragen].map(([id, { tekst, eisen }]) => {
    const zinnen = String(tekst).match(/[^.?!]+[.?!]+(\s|$)/g)?.map((z) => z.trim()) || [String(tekst)];
    const vraag = zinnen.find((z) => z.endsWith('?')) || zinnen[0];
    return { id, vraag, toelichting: zinnen.filter((z) => z !== vraag).join(' '), eisen };
  });
}

// De korte naam van een tendersoort: de naam zonder de toelichting tussen haakjes aan het eind.
const kort = (naam) => naam.replace(/\s*\([^()]*\)\s*$/, '');

/**
 * @param {Object} bundel
 * @returns {Naslag}
 */
export function naslag(bundel) {
  const { matrix, teksten: { namen } } = bundel;
  return {
    bundel: bundel.versie,
    tendersoorten: Object.entries(bundel.soorten).map(([id, s]) => ({ id, naam: s.naam, kort: kort(s.naam), groep: s.groep, K: kVan(matrix, s).K, D: s.d })),
    gegevenssoorten: bundel.gegevenssoorten.map((g) => ({ id: g.id, naam: g.naam, voorbeeld: g.voorbeeld, D: g.d })),
    scopes: Object.entries(bundel.selectie.scopes).map(([id, s]) => ({ id, naam: s.omschrijving, kort: bundel.teksten.kort.scopes[id] || s.omschrijving })),
    voorwaarden: voorwaarden(bundel),
    matrix: ASSEN.map((k) => ({
      k, naam: namen.k[k],
      cellen: ASSEN.map((d) => { const { eis, streef } = celVan(matrix, k, d); return { d, eis, streef }; }),
    })),
    namen: { k: { ...namen.k }, d: { ...namen.d }, niveau: { ...namen.niveau }, seal: { ...namen.seal } },
    begrippen: bundel.teksten.begrippen.map((b) => ({ ...b })),
    // De bibliotheek zoals zij is: de ruwe tekst ({{…}} en [INVULLEN: …] nog niet ingevuld) en waar de eis voor geldt.
    eisen: bundel.eisen.map((e) => ({ id: e.id, titel: e.titel, hoofdstuk: e.hoofdstuk, tekst: [...e.tekst], niveaus: [...e.niveaus],
      tendersoorten: e.tendersoorten ? [...e.tendersoorten] : null, vorm: e.vorm, bron: e.bron || bundel.teksten.bron.eigen_afleiding, bronOpenbaar: !!e.bron })),
    voorbeelden: JSON.parse(JSON.stringify(bundel.voorbeelden)),
  };
}

const plat = (s) => String(s ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

// Staat vlak voor het woord een ontkenning ("geen BSN", "zonder bijzondere persoonsgegevens")? Dan sluit de tekst het uit.
// Alleen 'geen' en 'zonder': 'niet' staat te vaak in een zin die juist insluit ("niet alleen BSN maar ook …").
const ONTKENNING = /\b(geen|zonder)(\s+[a-z0-9-]+){0,2}\s+$/;

// De woorden in de (platte) tekst die op een van de trefwoorden passen, elk één keer. `ja`: genoemd; `nee`:
// genoemd met een ontkenning ervoor (de ontkenning staat erbij).
function treffers(trefwoorden, tekst) {
  const ja = new Set(), nee = new Set();
  trefwoorden.forEach((t) => {
    const patroon = t.replace(/\*$/, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + (t.endsWith('*') ? '\\w*' : '');
    for (const m of tekst.matchAll(new RegExp('\\b' + patroon + '\\b', 'g'))) {
      const ervoor = ONTKENNING.exec(tekst.slice(Math.max(0, m.index - 40), m.index));
      if (ervoor) nee.add((ervoor[0] + m[0]).replace(/\s+/g, ' ').trim()); else ja.add(m[0]);
    }
  });
  return { ja: [...ja], nee: [...nee] };
}

// De woordstam zoals kern/bouw_bundel.py en de herkenning van de oude site (js/herkenning.js) die bepalen.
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
  const tekst = plat(omschrijving), uit = { tendersoorten: [], gegevens: {}, uitgesloten: {}, antwoorden: {}, meldingen: [] };
  if (!tekst.trim()) return uit;
  uit.tendersoorten = tendersoorten(bundel, tekst);
  bundel.gegevenssoorten.forEach((g) => {
    const { ja, nee } = treffers(g.trefwoorden, tekst);
    // Genoemd is een voorstel 'ja'. Alleen als de tekst de soort uitsluitend met een ontkenning noemt, is het voorstel 'nee'.
    if (ja.length) { uit.gegevens[g.id] = ja; uit.antwoorden[g.id] = 'ja'; }
    else if (nee.length) { uit.uitgesloten[g.id] = nee; uit.antwoorden[g.id] = 'nee'; }
  });
  bundel.herkenning.botsingen.forEach((b) => {
    const woorden = treffers(b.trefwoorden, tekst).ja;
    if (!woorden.length) return;
    uit.meldingen.push({ code: 'richtlijn-botst', ernst: 'let-op', veld: 'omschrijving',
      tekst: 'Uw omschrijving noemt "' + woorden.join('", "') + '". ' + b.tekst });
  });
  return uit;
}
