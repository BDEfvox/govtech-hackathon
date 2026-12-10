// Welke open plek welke grootheid is, en hoe een waarde in een zin wordt herkend. Overgenomen uit
// systeem/src/meetregels.js en getallen.js. Alles hier is een regel van ons, geen bron.
// Herkenning gebeurt op het label en de tekst rond de plek, nooit op het eis-id: de bibliotheek wordt
// opnieuw gegenereerd en ids kunnen veranderen.
// Zuiver: geen bestanden, netwerk of klok. Concept, opgesteld met hulp van AI; geen juridisch advies.

import { normaliseer } from './bronnen.js';

// ------------------------------------------------------------------------------------- getallen en eenheden

const GETALWOORDEN = {
  nul: 0, één: 1, eén: 1, twee: 2, drie: 3, vier: 4, vijf: 5, zes: 6, zeven: 7, acht: 8, negen: 9, tien: 10,
  elf: 11, twaalf: 12, dertien: 13, veertien: 14, vijftien: 15, zestien: 16, zeventien: 17, achttien: 18, negentien: 19,
  twintig: 20, dertig: 30, veertig: 40, vijftig: 50, zestig: 60, zeventig: 70, tachtig: 80, negentig: 90, honderd: 100,
};
const SAMENGESTELD = /^(een|twee|drie|vier|vijf|zes|zeven|acht|negen)(?:en|ën)(twintig|dertig|veertig|vijftig|zestig|zeventig|tachtig|negentig)$/;
const EENHEID_VORMEN = [
  [/^(uur|uren)$/, 'uur'], [/^(minuut|minuten)$/, 'minuut'], [/^(werkdag|werkdagen)$/, 'werkdag'],
  [/^(dag|dagen|kalenderdag|kalenderdagen)$/, 'dag'], [/^(week|weken)$/, 'week'], [/^(maand|maanden)$/, 'maand'],
  [/^(jaar|jaren)$/, 'jaar'], [/^(keer|maal)$/, 'keer'],
];
const DUUR_EENHEDEN = ['uur', 'minuut', 'werkdag', 'dag', 'week', 'maand', 'jaar'];
const FREQUENTIES = [
  [/\b(dagelijks|elke dag|iedere dag)\b/g, 'per dag'], [/\b(wekelijks|elke week|iedere week)\b/g, 'per week'],
  [/\b(maandelijks|elke maand|iedere maand)\b/g, 'per maand'],
  [/\b(driemaandelijks|elk kwartaal|ieder kwartaal)\b/g, 'per kwartaal'], [/\b(jaarlijks|elk jaar|ieder jaar)\b/g, 'per jaar'],
];

function woordNaarGetal(woord) {
  if (Object.hasOwn(GETALWOORDEN, woord)) return GETALWOORDEN[woord];
  const m = SAMENGESTELD.exec(woord);
  return m ? GETALWOORDEN[m[2]] + (m[1] === 'een' ? 1 : GETALWOORDEN[m[1]]) : null;
}

/** Vaste vorm: getalwoorden als cijfers, "procent" als %, eenheden enkelvoud, tijden als 08:00, "vier (4)" als "4". */
export function normaliseerWaarde(tekst) {
  let t = normaliseer(tekst).replace(/\p{L}+/gu, (w) => woordNaarGetal(w) ?? w);
  // "een" is alleen een getal vlak voor een eenheid ("binnen een werkdag")
  t = t.replace(/(^|[^\p{L}\p{N}])een (?=(uur|minuut|dag|werkdag|week|maand|jaar|keer)(?![\p{L}]))/gu, '$11 ');
  const tijd = (_, h, m) => `${h.padStart(2, '0')}:${m}`;
  // het begin van een reeks als "09.00 tot 17.00 uur" of "09.00-17.00 uur" (het streepje is al een spatie)
  t = t.replace(/(?<![\d.:,])(\d{1,2})[.:](\d{2})(?=(?: uur)?(?: tot| en)? \d{1,2}[.:]\d{2} ?uur)/g, tijd);
  t = t.replace(/(?<![\d.:,])(\d{1,2})[.:](\d{2}) ?uur(?![\p{L}])/gu, tijd);
  t = t.replace(/(?<![\d.:,])(\d{1,2}):(\d{2})(?!\d)/g, tijd);
  t = t.replace(/(\d),(\d)/g, '$1.$2');
  t = t.replace(/(\d+(?:\.\d+)?) ?\( ?(\d+(?:\.\d+)?) ?\)/g, (heel, a, b) => (Number(a) === Number(b) ? a : heel));
  t = t.replace(/(\d) ?(%|procent|percent)(?![\p{L}])/gu, '$1%');
  for (const [re, vorm] of FREQUENTIES) t = t.replace(re, vorm);
  t = t.replace(/(\d) (\p{L}+)/gu, (heel, d, w) => {
    const v = EENHEID_VORMEN.find(([re]) => re.test(w));
    return v ? `${d} ${v[1]}` : heel;
  });
  return t.replace(/\s+/g, ' ').trim();
}

const HOEVEELHEID = /(?<![\d.:])(\d{2}:\d{2})(?!\d)|(?<![\d.:])(\d+(?:\.\d+)?)(?:(%)|\s(uur|minuut|werkdag|dag|week|maand|jaar|keer)(?![\p{L}]))?(?!\d|\.\d|:\d)/gu;

/** De hoeveelheden in een al genormaliseerde tekst: {getal, eenheid, op} of {tijd, op}. */
function hoeveelhedenIn(t) {
  return [...t.matchAll(HOEVEELHEID)].map((m) => (m[1]
    ? { tijd: m[1], op: m.index }
    : { getal: Number(m[2]), eenheid: m[3] || m[4] || null, op: m.index }));
}

/** Staat elke hoeveelheid uit de waarde ook in de tekst? "4 uur" telt niet in "24 uur". Een waarde zonder
 *  getal moet als heel woord of woordgroep in de tekst staan. */
export function waardeInTekst(waarde, tekst) {
  const w = hoeveelhedenIn(normaliseerWaarde(waarde));
  const t = normaliseerWaarde(tekst);
  if (!w.length) return ` ${t.replace(/[^\p{L}\p{N}%]+/gu, ' ')} `.includes(` ${normaliseerWaarde(waarde)} `);
  const inTekst = hoeveelhedenIn(t);
  return w.every((x) => inTekst.some((y) => (x.tijd || y.tijd ? x.tijd === y.tijd
    : x.getal === y.getal && (x.eenheid === null || x.eenheid === y.eenheid))));
}

const EENHEID_WOORD = { uur: ['uur', 'uur'], minuut: ['minuut', 'minuten'], werkdag: ['werkdag', 'werkdagen'], dag: ['dag', 'dagen'], week: ['week', 'weken'], maand: ['maand', 'maanden'], jaar: ['jaar', 'jaar'], keer: ['keer', 'keer'] };
const nlGetal = (n) => String(n).replace('.', ',');
function hoeveelheidTekst({ getal, eenheid }) {
  if (eenheid === '%') return `${nlGetal(getal)}%`;
  const w = EENHEID_WOORD[eenheid];
  return w ? `${nlGetal(getal)} ${w[getal === 1 ? 0 : 1]}` : nlGetal(getal);
}

// ------------------------------------------------------------------------------------- de plek

const MARKER = /\[INVULLEN:\s*([^\]]*)\]/g;
const schoon = (s) => s.replace(MARKER, '[…]').replace(/\s+/g, ' ').toLowerCase();

// De context van één marker in een lid. `label` is het label zonder standaardwaarde (", voorstel 6"):
// die standaardwaarde is geen bron en wordt nooit een voorstel.
function contextVan(lid, marker) {
  const voor = schoon(lid.slice(0, marker.index));
  const na = schoon(lid.slice(marker.index + marker[0].length));
  return { label: marker[1].trim().toLowerCase().replace(/,\s*voorstel\b.*$/, ''), voor, na, direktVoor: voor.slice(-60), direktNa: na.slice(0, 60) };
}

// ------------------------------------------------------------------------------------- regels

// Plekken die nooit uit bronnen komen: een feit van de aanbesteding, een keuze van de inkoper, het niveau
// van het dossier of iets dat de inschrijver invult. Deze regels gaan voor op de meetregels.
const NIET_UIT_BRONNEN = [
  (p) => /\b(door|van) leverancier\b|\binschrijver\b/.test(p.label),
  (p) => /\b(gibit|arbit|arvodi)\b|algemene voorwaarden/.test(p.label),
  (p) => /verwerkersovereenkomst/.test(p.label) || (/\bvng\b|rijksmodel/.test(p.label) && /verwerkersovereenkomst[^.]*\bmodel\s*$/.test(p.voor)),
  (p) => /ingangsdatum/.test(p.label) || (/^datum$/.test(p.label) && /\bgaat in op\s*$/.test(p.direktVoor)),
  (p) => /aantal jaren|looptijd/.test(p.label) && /\bduurt\b/.test(p.direktVoor),
  (p) => /^aantal$/.test(p.label) && /^\s*keer verleng/.test(p.direktNa),
  (p) => /maanden/.test(p.label) && /verlengen met\s*$/.test(p.direktVoor),
  (p) => /arrondissement/.test(p.label) || /rechtbank\s*$/.test(p.direktVoor),
  (p) => /moment en wijze|facturer/.test(p.label) || /factureert\s*$/.test(p.direktVoor),
  (p) => /afwijking/.test(p.label) && /aansprakelijk/.test(p.voor),
  (p) => /niveau/.test(p.label),
  (p) => /percentage/.test(p.label) && /gewicht|punten/.test(`${p.direktVoor} ${p.direktNa}`),
  (p) => /^aantal$/.test(p.label) && /^\s*aanbieders/.test(p.direktNa),
  (p) => /bedrag/.test(p.label) && /boete/.test(p.voor),
  (p) => /percentage|procent/.test(p.label) && /\bboete\b[^.]*$/.test(p.voor),
  (p) => /omvang/.test(p.label) && /proefmigratie/.test(p.voor),
];

const VNG = 'vng-handreiking-cloud-2026';

// Per grootheid: herkenning van de plek, de eenheid, de bronnen waarin wordt gezocht (`bronIds`; documenten
// van de inkoper en eerdere aanbestedingen mogen altijd mee), de kernwoorden die een zin moet bevatten, en
// wat een zin, waarde of bron ongeschikt maakt: `vereist` moet ook in de zin staan, `niet` juist niet,
// `anders` zijn woorden van een andere grootheid (staat de waarde daar dichter bij, dan is ze daarvan), en
// `uitgesloten` bronnen worden niet gelezen.
// `eenheid`: '%' | 'uur' | 'duur' | 'tijd' | 'frequentie' | 'tekst' | 'jaar' | 'maand' | 'dag'
export const MEETREGELS = [
  { id: 'beschikbaarheid', naam: 'Beschikbaarheid per maand', eenheid: '%', bereik: [90, 100],
    herken: (p) => /percentage/.test(p.label) && /beschikbaarheid(?: van)?(?: ten minste)?:?\s*$/.test(p.direktVoor),
    bronIds: [VNG, 'bio2-2026', 'gibit-2025', 'eu-csf-guidance'], kernwoorden: /beschikbaar|uptime/g },
  { id: 'hersteltijd', naam: 'Hersteltijd na een verstoring', eenheid: 'uur',
    herken: (p) => /\b(uur|uren)\b/.test(p.label) && (/hersteltijd(?: van)?:?\s*$/.test(p.direktVoor) || /^\s*hervatten/.test(p.direktNa)),
    bronIds: [VNG, 'bio2-2026', 'gibit-2025'], kernwoorden: /hersteltijd|herstel|gecontinueerd|hervat|uitwijk/g,
    anders: /dataverlies|gegevensverlies|verlies van gegevens|herstelpunt|\brpo\b/g },
  { id: 'herstelpunt', naam: 'Herstelpunt: maximaal gegevensverlies', eenheid: 'duur',
    herken: (p) => /(herstelpunt(?: van)?|gegevensverlies(?: van)?(?: ten hoogste)?):?\s*$/.test(p.direktVoor),
    bronIds: [VNG, 'bio2-2026', 'gibit-2025'], kernwoorden: /verlies van gegevens|gegevensverlies|dataverlies|herstelpunt|\brpo\b/g,
    anders: /hersteltijd|\brto\b/g },
  { id: 'meldtermijn-incident', naam: 'Meldtermijn beveiligingsincident door de leverancier', eenheid: 'uur',
    herken: (p) => (/^\s*uur (?:na ontdekking|nadat)/.test(p.direktNa) && /incident/.test(p.voor))
      || (/^\s*uur\b/.test(p.direktNa) && /\bmeldt\b[^.]*incident[^.]*\bbinnen\s*$/.test(p.voor)),
    bronIds: [VNG, 'bio2-2026', 'gibit-2025'], kernwoorden: /incident|inbreuk/g,
    // docs/controles/werking-systeem.md, bevinding 6: 72 uur is de termijn van de gemeente zelf, niet van haar leverancier.
    niet: /toezichthoudende autoriteit|toezichthouder|autoriteit persoonsgegevens|verwerkingsverantwoordelijke meldt/,
    uitgesloten: { avg: 'AVG art. 33 is de termijn van de verwerkingsverantwoordelijke richting de toezichthouder, niet de meldtermijn van de leverancier.' } },
  { id: 'helpdesktijden', naam: 'Bereikbaarheid helpdesk', eenheid: 'tijd',
    herken: (p) => /tijden/.test(p.label) && /helpdesk/.test(p.voor),
    bronIds: [VNG, 'gibit-2025'], kernwoorden: /helpdesk|servicedesk/g },
  // Een tekstwaarde kan niet zonder taalmodel uit een zin worden gehaald: de plek blijft open.
  { id: 'storingsdienst', naam: 'Bereikbaarheid storingsdienst', eenheid: 'tekst',
    herken: (p) => /storingsdienst:?\s*$/.test(p.direktVoor),
    bronIds: [VNG, 'gibit-2025'], kernwoorden: /storingsdienst|noodnummer/g },
  { id: 'rapportagefrequentie', naam: 'Frequentie van de servicerapportage', eenheid: 'frequentie',
    herken: (p) => /frequentie/.test(p.label) || /rapportage:?\s*$/.test(p.direktVoor),
    bronIds: [VNG, 'gibit-2025', 'bio2-2026'], kernwoorden: /rapportage|rapporteert|rapport\b/g,
    // Alleen rapportage door de leverancier, niet de interne verantwoording van de organisatie zelf.
    vereist: /leverancier|service level/ },
  { id: 'geheimhoudingsduur', naam: 'Duur van de geheimhouding na het einde', eenheid: 'jaar',
    herken: (p) => /^\s*jaar na (het )?einde/.test(p.direktNa) && /geheim/.test(p.voor),
    bronIds: ['gibit-2025', 'arvodi-2025', VNG], kernwoorden: /geheim/g,
    // "blijft ook na twee jaar gelden" zegt juist dat de plicht dan niet eindigt: geen duur.
    niet: /\book na\b/ },
  { id: 'meldtermijn-zeggenschap', naam: 'Meldtermijn wijziging van zeggenschap', eenheid: 'maand',
    herken: (p) => /^\s*maanden (?:vooraf|voor de wijziging)/.test(p.direktNa) && /zeggenschap/.test(p.voor),
    bronIds: [VNG, 'gibit-2025', 'rijk-cloudbeleid-2026'], kernwoorden: /zeggenschap|overname/g },
  { id: 'overdrachtstermijn', naam: 'Termijn voor overdracht van gegevens na het einde', eenheid: 'duur',
    herken: (p) => /termijn/.test(p.label) && /draagt\b.*\bgegevens\b.*\bbinnen\s*$/.test(p.voor),
    bronIds: ['data-act', 'gibit-2025', VNG], kernwoorden: /overdracht|overdragen|overstappen|verplichte overgangsperiode|retourneert|teruggeleverd/g,
    vereist: /data|gegevens/, niet: /technisch niet haalbaar/ },
  { id: 'vernietigingstermijn', naam: 'Termijn voor vernietiging van gegevens', eenheid: 'duur',
    herken: (p) => /termijn/.test(p.label) && /vernietig/.test(p.voor),
    bronIds: ['avg', 'gibit-2025', VNG, 'bio2-2026'], kernwoorden: /vernietig|verwijder|wissen|gewist/g,
    // De wachttijd tussen twee waarschuwingen is geen termijn voor de vernietiging zelf.
    niet: /tussenpozen/ },
  { id: 'exporttermijn', naam: 'Termijn voor levering van gegevens op verzoek', eenheid: 'duur',
    herken: (p) => /termijn/.test(p.label) && /^\s*na verzoek/.test(p.direktNa),
    bronIds: ['gibit-2025', VNG], kernwoorden: /export|overstappen|overstapproces|overdragen|opvragen/g,
    vereist: /data|gegevens/,
    // Zelfde bevinding: de dertig dagen van de Data Act gaan over overstappen, niet over een export op verzoek.
    uitgesloten: { 'data-act': 'De termijnen uit de Dataverordening gaan over overstappen naar een andere aanbieder, niet over een export op verzoek.' } },
  { id: 'hersteltermijn-toegankelijkheid', naam: 'Hersteltermijn toegankelijkheidsgebreken', eenheid: 'dag',
    herken: (p) => /^\s*dagen/.test(p.direktNa) && /toegankelijk|gebreken/.test(p.voor),
    bronIds: [VNG, 'gibit-2025'], kernwoorden: /toegankelijkheid/g },
  { id: 'overgangsperiode-sanctie', naam: 'Overgangsperiode bij sancties of blokkades', eenheid: 'maand',
    herken: (p) => (/^\s*maanden/.test(p.direktNa) && /overgangsperiode/.test(p.voor))
      || (/^\s*maanden werken\b/.test(p.direktNa) && /\bblijft de dienst\b[^.]*$/.test(p.voor) && /sanctie|blokkade/.test(`${p.voor} ${p.na}`)),
    bronIds: [VNG, 'rijk-cloudbeleid-2026'], kernwoorden: /overgangsperiode|overgangstermijn/g,
    vereist: /sanctie|blokkade|beëindig|dienstverlening/,
    // Zelfde bevinding: de zeven maanden van de Data Act zijn een maximum voor een gewone overstap.
    uitgesloten: { 'data-act': 'De overstapperiode uit de Dataverordening is een maximum bij een gewone overstap, niet het minimum bij sancties.' } },
];

const meetregel = (id) => MEETREGELS.find((m) => m.id === id);

const regelBij = (ctx) => (NIET_UIT_BRONNEN.some((t) => t(ctx)) ? undefined : MEETREGELS.find((m) => m.herken(ctx)));

// Alle markers van een lid, en welke daarvan bij deze plek kunnen horen. Met een plek-id ('<eisId>#<n>',
// genummerd in tekstvolgorde) is dat er precies één, mits het label klopt (anders geen: de nummering is dan
// niet de onze); zonder id alle markers met hetzelfde label.
function markersVan(eis, plek) {
  const lid = String(eis.tekst[plek.lid] ?? '');
  const alle = [...lid.matchAll(MARKER)];
  const nr = Number(/#(\d+)$/.exec(plek.id ?? '')?.[1]);
  const eerder = eis.tekst.slice(0, plek.lid).reduce((n, t) => n + [...String(t).matchAll(MARKER)].length, 0);
  const een = alle[nr - eerder - 1];
  const zelfde = (m) => m[1].trim() === plek.label;
  return { lid, markers: Number.isInteger(nr) ? [een].filter((m) => m && zelfde(m)) : alle.filter(zelfde) };
}

/**
 * Het id van de meetregel die bij een open plek hoort, of null als geen meetregel de plek kent.
 * @param {{tekst: string[]}} eis  De eis (uit het dossier of de bibliotheek).
 * @param {{id?: string, lid: number, label: string}} plek  Zonder id geeft de functie alleen een grootheid
 *   als alle plekken met dit label in het lid dezelfde zijn.
 * @returns {string|null}
 */
export function grootheidVan(eis, plek) {
  const { lid, markers } = markersVan(eis, plek);
  const gevonden = new Set(markers.map((m) => regelBij(contextVan(lid, m))?.id ?? null));
  return gevonden.size === 1 ? [...gevonden][0] : null;
}

// ------------------------------------------------------------------------------------- wat past in de plek

const EENHEID_NA_PLEK = [
  [/^\s*(uur|uren)\b/, 'uur'], [/^\s*(minuut|minuten)\b/, 'minuut'], [/^\s*(werkdag|werkdagen)\b/, 'werkdag'],
  [/^\s*(dag|dagen)\b/, 'dag'], [/^\s*(week|weken)\b/, 'week'], [/^\s*(maand|maanden)\b/, 'maand'], [/^\s*(jaar|jaren)\b/, 'jaar'],
];
const EENHEID_IN_LABEL = [
  [/\bpercentage\b/, '%'], [/\b(uur|uren)\b/, 'uur'], [/\bminuten\b/, 'minuut'], [/\btijden\b/, 'tijd'],
  [/\bdagen\b/, 'dag'], [/\bmaanden\b/, 'maand'], [/\bjaren\b/, 'jaar'], [/\bfrequentie\b/, 'frequentie'],
];

/**
 * Welke vorm de waarde in deze plek krijgt. `alleenGetal`: de eenheid staat al achter de plek
 * ("[INVULLEN: aantal] uur"), dus komt alleen het getal in de tekst. `eenheden`: wat mag.
 */
export function plekVorm(eis, plek) {
  const { lid, markers } = markersVan(eis, plek);
  const ctx = contextVan(lid, markers[0]);
  const na = EENHEID_NA_PLEK.find(([re]) => re.test(ctx.direktNa));
  if (na) return { alleenGetal: true, eenheden: [na[1]] };
  const inLabel = EENHEID_IN_LABEL.find(([re]) => re.test(ctx.label));
  const eenheid = inLabel ? inLabel[1] : meetregel(plek.grootheid).eenheid;
  return { alleenGetal: false, eenheden: eenheid === 'duur' ? DUUR_EENHEDEN : [eenheid] };
}

/**
 * De waarden die een zin voor een grootheid noemt, in de vorm die in de plek past. De zin moet een
 * kernwoord bevatten en de waarde moet er dichtbij staan; omrekenen doet het systeem niet.
 * @returns {{waarde: string, afstand: number}[]}  Dichtstbijzijnde bij een kernwoord eerst.
 */
export function waardenIn(grootheid, vorm, zin) {
  const regel = meetregel(grootheid);
  const t = normaliseerWaarde(zin);
  const woorden = [...t.matchAll(regel.kernwoorden)].map((m) => m.index);
  if (!woorden.length || regel.vereist?.test(t) === false || regel.niet?.test(t) || vorm.eenheden.includes('tekst')) return [];
  const anders = regel.anders ? [...t.matchAll(regel.anders)].map((m) => m.index) : [];
  const dichtst = (plaatsen, op) => Math.min(...plaatsen.map((w) => Math.abs(w - op)));
  const afstand = (op) => (dichtst(anders, op) < dichtst(woorden, op) ? Infinity : dichtst(woorden, op));
  const alle = hoeveelhedenIn(t);
  let uit = [];
  if (vorm.eenheden.includes('tijd')) {
    const [van, tot] = alle.filter((h) => h.tijd);
    if (tot) uit = [{ waarde: `${van.tijd} tot ${tot.tijd}`, afstand: afstand(van.op) }];
  } else if (vorm.eenheden.includes('frequentie')) {
    uit = [...t.matchAll(/\bper (dag|week|maand|kwartaal|jaar)\b/g)].map((m) => ({ waarde: m[0], afstand: afstand(m.index) }));
  } else {
    const [laag, hoog] = regel.bereik ?? [0, Infinity];
    uit = alle.filter((h) => vorm.eenheden.includes(h.eenheid) && h.getal > laag && h.getal <= hoog)
      .map((h) => ({ waarde: vorm.alleenGetal ? nlGetal(h.getal) : hoeveelheidTekst(h), afstand: afstand(h.op) }));
  }
  return uit.filter((x) => x.afstand <= 120).sort((a, b) => a.afstand - b.afstand);
}
