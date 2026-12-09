// Resolves a catalogue's free-text source reference ("AVG art. 28 lid 3; GIBIT 2025 art. 31; ESB eis 52")
// to passages in the corpus, so the AI verification looks first in the sources the catalogue itself cites.
// Used at build time (catalogue passages) and at request time (a rerun that names sources). Unrecognised parts are returned in `onbekend` (and reported by the build script).

import { zoek } from './bronnen.js';

// 'art. 31' matches 'art. 31', 'art. 31 lid 2' and 'art. 31.1', but not 'art. 311'.
const artikelPlaats = (nr) => new RegExp(`^art\\. ${nr.replace(/\./g, '\\.')}(?!\\d)`);

// By location label first; when the corpus labelled the passage by a neighbouring article (it happens in
// GIBIT, where article 31 sits inside the 'art. 30' passage), fall back to the article heading in the text.
function opPlaats(corpus, bronId, nrs) {
  const uit = [];
  for (const nr of nrs) {
    const re = artikelPlaats(nr);
    let ids = corpus.passages.filter((p) => p.bronId === bronId && re.test(p.plaats)).map((p) => p.id);
    if (!ids.length) {
      const kop = new RegExp(`(^|\\n)\\s*Artikel ${nr.split('.')[0]}\\b`);
      ids = corpus.passages.filter((p) => p.bronId === bronId && kop.test(p.tekst)).map((p) => p.id).slice(0, 2);
    }
    uit.push(...ids);
  }
  return uit;
}

function opTekst(corpus, bronId, re) {
  return corpus.passages.filter((p) => p.bronId === bronId && re.test(p.tekst)).map((p) => p.id);
}

function bereik(a, b) {
  const uit = [];
  for (let i = Number(a); i <= Number(b) && uit.length < 10; i++) uit.push(String(i));
  return uit;
}

function artikelen(deel) {
  const m = deel.match(/art(?:ikel|\.)?\s*([\d.]+[a-z]?)(?:\s*(?:t\/m|-|–)\s*([\d.]+))?/i);
  if (!m) return [];
  return m[2] ? bereik(m[1], m[2]) : [m[1]];
}

/** @returns {{ passageIds: string[], herkend: string[], onbekend: string[] }} */
export function passagesUitVerwijzing(corpus, verwijzing, zoektekst) {
  const passageIds = [];
  const herkend = [];
  const onbekend = [];
  const voegToe = (ids, label) => {
    if (ids.length) { herkend.push(label); for (const id of ids) if (!passageIds.includes(id)) passageIds.push(id); }
    return ids.length > 0;
  };
  for (const ruw of String(verwijzing || '').split(';')) {
    const deel = ruw.trim();
    if (!deel) continue;
    let ok = false;
    if (/^AVG\b/i.test(deel)) ok = voegToe(opPlaats(corpus, 'avg', artikelen(deel)), deel);
    else if (/^GIBIT/i.test(deel)) ok = voegToe(opPlaats(corpus, 'gibit-2025', artikelen(deel)), deel);
    else if (/^ARVODI/i.test(deel)) ok = voegToe(opPlaats(corpus, 'arvodi-2025', artikelen(deel)), deel);
    else if (/^(Aanbestedingswet|Aw\b)/i.test(deel)) ok = voegToe(opPlaats(corpus, 'aanbestedingswet-2012', artikelen(deel)), deel);
    else if (/^(Data Act|Dataverordening)/i.test(deel)) ok = voegToe(opPlaats(corpus, 'data-act', artikelen(deel)), deel);
    else if (/^ESB\b/i.test(deel)) {
      const eisen = [...deel.matchAll(/eis(?:en)?\s+(\d+)(?:\s*(?:en|,)\s*(\d+))?/gi)].flatMap((m) => [m[1], m[2]]).filter(Boolean);
      const pars = [...deel.matchAll(/par\.\s*([\d.]+\d)/gi)].map((m) => m[1]);
      const ids = [
        ...eisen.flatMap((n) => opTekst(corpus, 'hilversum-esb-leidraad', new RegExp(`\\bEis ${n}\\b`))),
        ...pars.flatMap((n) => opTekst(corpus, 'hilversum-esb-leidraad', new RegExp(`(^|\\s)${n.replace(/\./g, '\\.')}\\s`))),
      ];
      ok = voegToe(ids.slice(0, 3), deel);
    } else if (/^Den Haag/i.test(deel)) {
      const bronId = /e-depot/i.test(deel) ? 'dh-edepot' : /biblio/i.test(deel) ? 'dh-bieb' : 'dh-leidraad';
      const nrs = artikelen(deel);
      ok = voegToe(nrs.flatMap((n) => opTekst(corpus, bronId, new RegExp(`Artikel ${n.split('.')[0]}\\b`))).slice(0, 2), deel);
    } else if (/Cloud Sovereignty Framework|SEAL|SOV-/i.test(deel)) {
      ok = voegToe(zoek(corpus, `${deel} ${zoektekst}`, { k: 2, bronIds: ['eu-csf-2025', 'eu-csf-guidance'] }).map((h) => h.passageId), deel);
    } else if (/\bBIO/i.test(deel)) {
      ok = voegToe(zoek(corpus, `${deel} ${zoektekst}`, { k: 2, bronIds: ['bio2-2026'] }).map((h) => h.passageId), deel);
    } else if (/cloudbeleid/i.test(deel)) {
      ok = voegToe(zoek(corpus, `${deel} ${zoektekst}`, { k: 2, bronIds: ['rijk-cloudbeleid-2026'] }).map((h) => h.passageId), deel);
    }
    if (!ok) onbekend.push(deel);
  }
  return { passageIds, herkend, onbekend };
}

// Source names an ambtenaar may type in a rerun reason ("zoek een bron in GIBIT", "kijk in de AVG").
const BRONNAMEN = [
  [/\bGIBIT\b/i, ['gibit-2025']],
  [/\bAVG\b|\bverordening \(EU\) 2016\/679\b/i, ['avg']],
  [/\bARVODI\b/i, ['arvodi-2025']],
  [/\bARBIT\b/i, ['arbit-2022']],
  [/\bAanbestedingswet\b|\bAw\b/i, ['aanbestedingswet-2012']],
  [/\bGids Proportionaliteit\b|\bproportionaliteit\b/i, ['gids-proportionaliteit']],
  [/\bData ?Act\b|\bDataverordening\b/i, ['data-act']],
  [/\bBIO2?\b/i, ['bio2-2026']],
  [/\bcloudbeleid\b/i, ['rijk-cloudbeleid-2026']],
  [/\bVNG\b|\bhandreiking\b/i, ['vng-handreiking-cloud-2026']],
  [/Cloud Sovereignty Framework|\bSEAL\b|\bSOV-\d/i, ['eu-csf-2025', 'eu-csf-guidance']],
  [/\bHilversum\b|\bESB\b/i, ['hilversum-esb-leidraad']],
];

/**
 * Passages for re-verifying one suggestion after the ambtenaar marked it incorrect.
 * Order: sources the reason names (with explicit articles first), then the candidate's own precomputed
 * passages, then a fresh search on title + text + reason. The rejected passage is never offered again.
 * @returns {{ passageIds: string[], genoemd: string[] }}
 */
export function passagesVoorHeranalyse(corpus, { titel, tekst, voorberekend = [], afgewezen = null }, toelichting, max = 6) {
  const zoektekst = `${titel || ''} ${tekst || ''} ${toelichting || ''}`;
  const uit = [];
  const voeg = (ids) => { for (const id of ids) if (id && id !== afgewezen && !uit.includes(id)) uit.push(id); };
  const genoemd = [];
  for (const [re, bronIds] of BRONNAMEN) if (re.test(toelichting || '')) genoemd.push(...bronIds);
  const artikelRefs = (toelichting || '').match(/(GIBIT|AVG|ARVODI|Aanbestedingswet|Aw|Data Act|Dataverordening)[^.;,]{0,20}?art(?:ikel|\.)?\s*[\d.]+[a-z]?/gi) || [];
  for (const ref of artikelRefs) voeg(passagesUitVerwijzing(corpus, ref, zoektekst).passageIds);
  if (genoemd.length) voeg(zoek(corpus, zoektekst, { k: 4, bronIds: genoemd }).map((h) => h.passageId));
  voeg(voorberekend);
  voeg(zoek(corpus, zoektekst, { k: max + 2 }).map((h) => h.passageId));
  return { passageIds: uit.slice(0, max), genoemd: [...new Set(genoemd)] };
}
