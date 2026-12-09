// Nederlandse getallen en eenheden normaliseren, zodat code kan nagaan of een waarde letterlijk in een citaat staat.
// "vier uur" = "4 uur", "99,5 procent" = "99,5%" = "99.5%", "dertig dagen" = "30 dagen", "één werkdag" = "1 werkdag",
// "vier (4) jaar" = "4 jaar", "vierentwintig (24) maanden" = "24 maanden", "08:00 en 17:00 uur" = tijden 08:00 en 17:00.
//
// Portable core: geen node:-imports. Gebruikt dezelfde basisnormalisatie als de citaatcontrole (bronnen.normaliseer).
import { normaliseer } from './bronnen.js';

const GETALWOORDEN = {
  nul: 0, één: 1, eén: 1, twee: 2, drie: 3, vier: 4, vijf: 5, zes: 6, zeven: 7, acht: 8, negen: 9, tien: 10,
  elf: 11, twaalf: 12, dertien: 13, veertien: 14, vijftien: 15, zestien: 16, zeventien: 17, achttien: 18, negentien: 19,
  twintig: 20, dertig: 30, veertig: 40, vijftig: 50, zestig: 60, zeventig: 70, tachtig: 80, negentig: 90, honderd: 100,
};
const TIENTALLEN = { twintig: 20, dertig: 30, veertig: 40, vijftig: 50, zestig: 60, zeventig: 70, tachtig: 80, negentig: 90 };
const EENHEID_NAAR_GETAL = { een: 1, twee: 2, drie: 3, vier: 4, vijf: 5, zes: 6, zeven: 7, acht: 8, negen: 9 };

// Eenheden: elke schrijfwijze → één vaste vorm.
const EENHEID_VORMEN = [
  [/^(uur|uren|u)$/, 'uur'],
  [/^(minuut|minuten|min)$/, 'minuut'],
  [/^(werkdag|werkdagen)$/, 'werkdag'],
  [/^(dag|dagen|kalenderdag|kalenderdagen)$/, 'dag'],
  [/^(week|weken)$/, 'week'],
  [/^(maand|maanden)$/, 'maand'],
  [/^(jaar|jaren)$/, 'jaar'],
  [/^(keer|maal)$/, 'keer'],
];
export const EENHEDEN = ['uur', 'minuut', 'werkdag', 'dag', 'week', 'maand', 'jaar', 'keer', '%'];
/** Eenheden van een tijdsduur (voor open plekken als "termijn" of "periode"). */
export const DUUR_EENHEDEN = ['uur', 'minuut', 'werkdag', 'dag', 'week', 'maand', 'jaar'];

const FREQUENTIES = [
  [/\b(dagelijks|elke dag|iedere dag)\b/g, 'per dag'],
  [/\b(wekelijks|elke week|iedere week)\b/g, 'per week'],
  [/\b(maandelijks|elke maand|iedere maand)\b/g, 'per maand'],
  [/\b(driemaandelijks|elk kwartaal|ieder kwartaal|per kwartaal)\b/g, 'per kwartaal'],
  [/\b(jaarlijks|elk jaar|ieder jaar)\b/g, 'per jaar'],
];

/** Eén woord naar een getal, of null. Kent ook samenstellingen als "vierentwintig" en "tweeënzeventig". */
export function woordNaarGetal(woord) {
  const w = String(woord).toLowerCase();
  if (Object.hasOwn(GETALWOORDEN, w)) return GETALWOORDEN[w];
  const m = /^(een|twee|drie|vier|vijf|zes|zeven|acht|negen)(?:en|ën)(twintig|dertig|veertig|vijftig|zestig|zeventig|tachtig|negentig)$/.exec(w);
  if (m) return EENHEID_NAAR_GETAL[m[1]] + TIENTALLEN[m[2]];
  return null;
}

function eenheidVorm(woord) {
  for (const [re, vorm] of EENHEID_VORMEN) if (re.test(woord)) return vorm;
  return null;
}

/**
 * Vaste vorm van een tekst met getallen: kleine letters, getalwoorden als cijfers, decimale komma als punt,
 * "procent" als %, eenheden enkelvoud, tijden als 08:00, "vier (4)" als "4", frequenties als "per maand".
 */
export function normaliseerWaarde(tekst) {
  let t = normaliseer(tekst);
  // getalwoorden (heel woord); "een" alleen vlak voor een eenheid ("binnen een werkdag")
  t = t.replace(/\p{L}+/gu, (w) => {
    const g = woordNaarGetal(w);
    return g === null ? w : String(g);
  });
  t = t.replace(/(^|[^\p{L}\p{N}])een (?=(uur|uren|minuut|dag|dagen|werkdag|werkdagen|kalenderdag|week|maand|jaar|keer)(?![\p{L}]))/gu, '$11 ');
  // tijden: 8.00 uur, 08:00 uur, 8:00 → 08:00
  t = t.replace(/(?<![\d.:,])(\d{1,2})[:.](\d{2})(?:\s*uur)(?![\p{L}])/gu, (_, h, m) => `${h.padStart(2, '0')}:${m}`);
  t = t.replace(/(?<![\d.:,])(\d{1,2}):(\d{2})(?![\d])/g, (_, h, m) => `${h.padStart(2, '0')}:${m}`);
  // decimale komma
  t = t.replace(/(\d),(\d)/g, '$1.$2');
  // "4 (4)" → "4" (de juridische schrijfwijze "vier (4) jaar")
  t = t.replace(/(\d+(?:\.\d+)?)\s*\(\s*(\d+(?:\.\d+)?)\s*\)/g, (heel, a, b) => (Number(a) === Number(b) ? a : heel));
  // procent
  t = t.replace(/(\d)\s*(%|procent|percent)(?![\p{L}])/gu, '$1%');
  // frequenties
  for (const [re, vorm] of FREQUENTIES) t = t.replace(re, vorm);
  // eenheden in vaste vorm, alleen direct na een getal
  t = t.replace(/(\d)\s+(\p{L}+)/gu, (heel, d, w) => {
    const v = eenheidVorm(w);
    return v ? `${d} ${v}` : heel;
  });
  return t.replace(/\s+/g, ' ').trim();
}

const TOKEN_RE = /(?<![\d.:])(\d{2}:\d{2})(?![\d])|(?<![\d.:])(\d+(?:\.\d+)?)(?:(%)|\s(uur|minuut|werkdag|dag|week|maand|jaar|keer)(?![\p{L}]))?(?![\d]|\.\d|:\d)/gu;

/** De hoeveelheden in een tekst: [{ getal, eenheid|null }] en tijden [{ tijd: '08:00' }]. */
export function hoeveelheden(tekst) {
  const t = normaliseerWaarde(tekst);
  const uit = [];
  for (const m of t.matchAll(TOKEN_RE)) {
    if (m[1]) uit.push({ tijd: m[1] });
    else uit.push({ getal: Number(m[2]), eenheid: m[3] || m[4] || null });
  }
  return uit;
}

function zelfdeToken(a, b) {
  if (a.tijd || b.tijd) return a.tijd === b.tijd;
  if (a.getal !== b.getal) return false;
  return a.eenheid === null || a.eenheid === b.eenheid;
}

/**
 * Staat de waarde in de tekst? Elke hoeveelheid uit de waarde (getal met eenheid, of tijd) moet als hoeveelheid in
 * de tekst staan; "4 uur" telt dus niet in "24 uur" of "12:00 uur". Een waarde zonder getal moet na normalisatie
 * als heel woord of woordgroep in de tekst staan.
 */
export function waardeInTekst(waarde, tekst) {
  const w = hoeveelheden(waarde);
  if (w.length) {
    const t = hoeveelheden(tekst);
    return w.every((x) => t.some((y) => zelfdeToken(x, y)));
  }
  const nw = normaliseerWaarde(waarde);
  if (!nw) return false;
  const nt = ` ${normaliseerWaarde(tekst)} `;
  return nt.includes(` ${nw} `) || new RegExp(`(^|[^\\p{L}\\p{N}])${nw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^\\p{L}\\p{N}])`, 'u').test(nt);
}

/** Zijn twee waarden na normalisatie gelijk? */
export function zelfdeWaarde(a, b) {
  return normaliseerWaarde(a) === normaliseerWaarde(b);
}

/** Een getal in Nederlandse schrijfwijze (decimale komma). */
export function nlGetal(n) {
  return String(n).replace('.', ',');
}
