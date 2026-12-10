// De bronnen waarin maakMeetbaar zoekt: het corpus omzetten naar Bron[], tekst in zinnen knippen en
// controleren of een citaat letterlijk in een bron staat. Overgenomen uit systeem/src/bronnen.js.
// Zuiver: geen bestanden, netwerk of klok. Concept, opgesteld met hulp van AI; geen juridisch advies.

/** @typedef {import('./typen.js').Bron} Bron */

/** Korter dan dit (na normalisatie) is een citaat geen bewijs. */
export const MIN_CITAAT_TEKENS = 25;

const AFBREKING = /(\p{L})[-‐][ \t\r]*\n\s*(?=\p{Ll})/gu;   // "verwer-\nking" aan het regeleinde

/** Vorm om te vergelijken: NFKC, aanhalingstekens recht, afbreking samengevoegd, streepjes en witruimte
 *  als één spatie (pdftotext laat soms streepjes vallen), kleine letters. */
export function normaliseer(tekst) {
  return String(tekst ?? '').normalize('NFKC')
    .replace(/[­​-‍⁠﻿]/g, '')
    .replace(/[‘’‚‛′´`]/g, "'")
    .replace(/[“”„‟″«»]/g, '"')
    .replace(AFBREKING, '$1')
    .replace(/[\s‐-―−﹘﹣－--]+/g, ' ')
    .toLowerCase()
    .trim();
}

/** De zinnen van een passage, leesbaar gemaakt (witruimte samengevouwen) maar verder letterlijk. */
export function zinnen(tekst) {
  return String(tekst ?? '').replace(/­/g, '').replace(AFBREKING, '$1')
    .split(/(?<=[.!?])\s+(?=[\p{Lu}(•▪])|\n\s*\n/u)
    .map((z) => z.replace(/\s+/g, ' ').trim())
    .filter(Boolean);
}

/**
 * Zet het opgeslagen corpus (systeem/data/corpus.json) om naar Bron[].
 * @param {{bronnen: {id: string, titel: string, soort: string}[], passages: {bronId: string, plaats: string, tekst: string}[]}} corpus
 * @returns {Bron[]}
 */
export function bronnenUitCorpus(corpus) {
  const perBron = new Map(corpus.bronnen.map((b) => [b.id, { id: b.id, titel: b.titel, soort: b.soort, passages: [] }]));
  for (const p of corpus.passages) perBron.get(p.bronId)?.passages.push({ plaats: p.plaats ?? '', tekst: p.tekst });
  return [...perBron.values()];
}

/**
 * Staat het citaat letterlijk in één passage van de bron (na normalisatie)?
 * @param {Bron} bron
 * @param {string} citaat
 * @returns {{plaats: string, tekst: string}|null}  De passage, of null; ook null bij een te kort citaat.
 */
export function vindCitaat(bron, citaat) {
  const gezocht = normaliseer(citaat);
  if (gezocht.length < MIN_CITAAT_TEKENS) return null;
  return bron.passages.find((p) => normaliseer(p.tekst).includes(gezocht)) ?? null;
}
