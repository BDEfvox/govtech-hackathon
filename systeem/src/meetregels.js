// Regeltabellen voor het meetbaar maken van gekozen clausules. Alleen data en kleine hulpfuncties.
// Alles hier is een REGEL VAN ONS, geen bron: welke soort een open plek is, welke grootheid erbij hoort, welke bronnen
// voor die grootheid gelezen worden en welk bewijs en bewijsmoment bij een clausule passen.
//
// Herkenning gebeurt op het label en de tekst rond de open plek, NOOIT op het clausule-id: Octavian hergenereert de
// bibliotheek en de ids kunnen veranderen. `[INVULLEN: label]` is de afgesproken koppeling (ONTWERP-MEETBAAR.md §7).
//
// Portable core: geen node:-imports.
import { DUUR_EENHEDEN, hoeveelheden, nlGetal } from './getallen.js';

export const REGEL_LABEL = 'regel van ons, geen bron';

export const SOORTEN = ['aanbestedingsfeit', 'profielkeuze', 'inschrijver', 'beleidskeuze', 'meetwaarde', 'onbekend'];
export const SOORTEN_REGEL = ['contractbepaling', 'knock-out-eis', 'gunningscriterium', 'uitvoeringsvoorwaarde', 'voorbereiding'];
export const MOMENTEN = ['inschrijving', 'verificatie vóór definitieve gunning', 'jaarlijks tijdens uitvoering', 'exit', 'vóór publicatie'];

// ---------------------------------------------------------------------------------------------
// Context van een open plek

const MARKER = /\[INVULLEN[^\]]*\]/g;
const schoon = (s) => s.replace(MARKER, '[…]').replace(/\s+/g, ' ');

/**
 * De context van één open plek, opgebouwd uit de volledige lidtekst (niet uit de afgekapte voor- en natekst van de
 * selectie). Andere open plekken in dezelfde zin worden "[…]"; alles in kleine letters.
 * `label` is het label zonder Octavians standaardwaarde (", voorstel 6" in "aantal, voorstel 6", bibliotheek van 141):
 * die standaardwaarde is geen bron en wordt nooit een voorstel. `labelVolledig` is het label zoals het in de tekst staat.
 * → { label, labelVolledig, voor, na, voorOrigineel, naOrigineel, direktVoor, direktNa, marker } of null als start/eind
 *   niet op een [INVULLEN…] wijzen.
 */
export function plekContext(clausule, plek) {
  const lid = clausule?.tekst?.[plek.lid];
  if (typeof lid !== 'string') return null;
  const marker = lid.slice(plek.start, plek.eind);
  if (!/^\[INVULLEN/.test(marker)) return null;
  const voorOrigineel = schoon(lid.slice(0, plek.start));
  const naOrigineel = schoon(lid.slice(plek.eind));
  const voor = voorOrigineel.toLowerCase();
  const na = naOrigineel.toLowerCase();
  const labelVolledig = String(plek.label ?? '').trim().toLowerCase();
  return {
    label: labelVolledig.replace(/,\s*voorstel\b.*$/, '').trim(),
    labelVolledig,
    voor,
    na,
    voorOrigineel,
    naOrigineel,
    direktVoor: voor.slice(-60),
    direktNa: na.slice(0, 60),
    marker,
  };
}

// ---------------------------------------------------------------------------------------------
// SOORT_REGELS: open plek → soort (eerste regel die past, wint). Meetwaarden worden daarna door MEETREGELS herkend.

const feit = (id, feitId, test, toelichting) => ({ id, soort: 'aanbestedingsfeit', feit: feitId, test, toelichting });
const beleid = (id, test, toelichting) => ({ id, soort: 'beleidskeuze', test, toelichting });

export const SOORT_REGELS = [
  { id: 'inschrijver-vult-in', soort: 'inschrijver', test: (p) => /\b(door|van) leverancier\b|\binschrijver\b/.test(p.label),
    toelichting: 'Het label zegt dat de leverancier dit invult (bijvoorbeeld een tabel of het exitplan).' },
  feit('feit-algemene-voorwaarden', 'algemene-voorwaarden', (p) => /\b(gibit|arbit|arvodi)\b|algemene voorwaarden/.test(p.label),
    'Welke algemene voorwaarden gelden, volgt uit de bestuurslaag.'),
  // Bibliotheek van 141: "De verwerkersovereenkomst in bijlage B wordt … gesloten, volgens het model [INVULLEN: VNG of rijksmodel]."
  feit('feit-verwerkersovereenkomst', 'verwerkersovereenkomst', (p) => /verwerkersovereenkomst/.test(p.label)
    || (/\bvng\b|rijksmodel/.test(p.label) && /verwerkersovereenkomst[^.]*\bmodel\s*$/.test(p.voor)),
    'Welk model verwerkersovereenkomst geldt, volgt uit de bestuurslaag.'),
  // Een kaal label "datum" is alleen de ingangsdatum als de zin dat zegt ("De overeenkomst gaat in op [INVULLEN: datum]").
  // Niet: "Voorwaardelijk bewijs geldt tot uiterlijk [INVULLEN: datum]" of "uiterlijk op [INVULLEN: datum] aan SEAL-…".
  feit('feit-ingangsdatum', 'ingangsdatum', (p) => /ingangsdatum/.test(p.label) || (/^datum$/.test(p.label) && /\bgaat in op\s*$/.test(p.direktVoor)),
    'De ingangsdatum komt uit de planning van de inkoper.'),
  feit('feit-looptijd', 'looptijd', (p) => /aantal jaren|looptijd/.test(p.label) && /\bduurt\b/.test(p.direktVoor),
    'De looptijd komt uit de invoer van de inkoper (looptijdMaanden).'),
  feit('feit-verlengingen-aantal', 'verlengingen-aantal', (p) => /^aantal$/.test(p.label) && /^\s*keer verleng/.test(p.direktNa),
    'Het aantal verlengingen is een keuze in de aanbestedingsstukken.'),
  feit('feit-verlengingsduur', 'verlengingsduur', (p) => /maanden/.test(p.label) && /verlengen met\s*$/.test(p.direktVoor),
    'De duur van een verlenging is een keuze in de aanbestedingsstukken.'),
  feit('feit-arrondissement', 'arrondissement', (p) => /arrondissement/.test(p.label) || /rechtbank\s*$/.test(p.direktVoor),
    'De bevoegde rechtbank hoort bij de vestiging van de opdrachtgever.'),
  feit('feit-facturering', 'facturering', (p) => /moment en wijze|facturer/.test(p.label) || /factureert\s*$/.test(p.direktVoor),
    'Prijs en facturering komen uit de aanbestedingsstukken.'),
  feit('feit-aansprakelijkheid', 'aansprakelijkheid', (p) => /afwijking/.test(p.label) && /aansprakelijk/.test(p.voor),
    'Een afwijking van de aansprakelijkheid in de algemene voorwaarden is een keuze van de inkoper.'),
  { id: 'profiel-niveau', soort: 'profielkeuze', test: (p) => /niveau/.test(p.label),
    toelichting: 'Het niveau komt uit het niveauprofiel.' },
  beleid('beleid-gunningsgewicht', (p) => /percentage/.test(p.label) && /gewicht|punten/.test(`${p.direktVoor} ${p.direktNa}`),
    'Het gewicht van een gunningscriterium is een keuze van de inkoper; bronnen geven hooguit een voorbeeld.'),
  beleid('beleid-aantal-aanbieders', (p) => /^aantal$/.test(p.label) && /^\s*aanbieders/.test(p.direktNa),
    'Hoeveel aanbieders genoeg is na een marktconsultatie, is een keuze van de inkoper.'),
  beleid('beleid-boetebedrag', (p) => /bedrag/.test(p.label) && /boete/.test(p.voor),
    'De hoogte van een boete is een keuze van de inkoper (in verhouding tot de opdracht).'),
  // Bibliotheek van 141: boetes als deel van een vergoeding, in dezelfde zin als het woord boete ("een boete van
  // [INVULLEN: percentage] van de maandvergoeding per [INVULLEN: tiende procent] onderschrijding, tot een maximum van …").
  beleid('beleid-boetepercentage', (p) => /percentage|procent/.test(p.label) && /\bboete\b[^.]*$/.test(p.voor),
    'De hoogte van een boete als deel van de vergoeding is een keuze van de inkoper (in verhouding tot de opdracht).'),
  beleid('beleid-omvang-proefmigratie', (p) => /omvang/.test(p.label) && /proefmigratie/.test(p.voor),
    'De omvang van een proefmigratie is een keuze van de inkoper.'),
];

// ---------------------------------------------------------------------------------------------
// MEETREGELS: per grootheid de herkenning, de eenheid, de toegestane bronnen en de zoekvraag.
// `eenheid`: '%' | 'uur' | 'duur' (elke tijdsduur) | 'tijd' (kloktijden) | 'frequentie' | 'tekst' | 'jaar' | 'maand' | 'dag'
// `kernwoorden`: woorden die een precedentpassage moet bevatten om als bevestiging van dezelfde waarde te tellen.

const VNG = 'vng-handreiking-cloud-2026';
const AANBESTEDING = ['aanbesteding'];

export const MEETREGELS = [
  { id: 'beschikbaarheid', naam: 'Beschikbaarheid per maand', eenheid: '%',
    herken: (p) => /percentage/.test(p.label) && /beschikbaarheid(?: van)?(?: ten minste)?:?\s*$/.test(p.direktVoor),
    bronIds: [VNG, 'bio2-2026', 'gibit-2025', 'eu-csf-guidance'], bronsoorten: AANBESTEDING,
    zoekvraag: 'beschikbaarheid procent per maand gegarandeerd service level', kernwoorden: ['beschikbaar'] },
  { id: 'hersteltijd', naam: 'Hersteltijd na een verstoring', eenheid: 'uur',
    herken: (p) => /\b(uur|uren)\b/.test(p.label) && (/hersteltijd(?: van)?:?\s*$/.test(p.direktVoor) || /^\s*hervatten/.test(p.direktNa)),
    bronIds: [VNG, 'bio2-2026', 'gibit-2025'], bronsoorten: AANBESTEDING,
    zoekvraag: 'hersteltijd herstel dienstverlening binnen uur gecontinueerd verstoring calamiteit uitwijk', kernwoorden: ['herstel', 'gecontinueerd', 'hervat', 'restore', 'uitwijk'] },
  { id: 'herstelpunt', naam: 'Herstelpunt: maximaal gegevensverlies', eenheid: 'duur',
    herken: (p) => /(herstelpunt(?: van)?|gegevensverlies(?: van)?(?: ten hoogste)?):?\s*$/.test(p.direktVoor),
    bronIds: [VNG, 'bio2-2026', 'gibit-2025'], bronsoorten: AANBESTEDING,
    zoekvraag: 'verlies van gegevens maximaal herstelpunt back-up restore', kernwoorden: ['verlies van gegevens', 'gegevensverlies', 'herstelpunt', 'backup', 'back-up'] },
  { id: 'meldtermijn-incident', naam: 'Meldtermijn beveiligingsincident', eenheid: 'uur',
    // 9 dec: "… uiterlijk binnen [INVULLEN: aantal] uur na ontdekking". 141: "Leverancier meldt elk incident onverwijld, en
    // uiterlijk binnen [INVULLEN: aantal] uur nadat hij …" en "Leverancier meldt een incident binnen [INVULLEN: aantal] uur aan …".
    herken: (p) => (/^\s*uur (?:na ontdekking|nadat)/.test(p.direktNa) && /incident/.test(p.voor))
      || (/^\s*uur\b/.test(p.direktNa) && /\bmeldt\b[^.]*incident[^.]*\bbinnen\s*$/.test(p.voor)),
    bronIds: ['avg', VNG, 'bio2-2026', 'gibit-2025'], bronsoorten: AANBESTEDING,
    zoekvraag: 'beveiligingsincident inbreuk persoonsgegevens melden binnen uur na ontdekking', kernwoorden: ['incident', 'inbreuk'] },
  { id: 'helpdesktijden', naam: 'Bereikbaarheid helpdesk', eenheid: 'tijd',
    herken: (p) => /tijden/.test(p.label) && /helpdesk/.test(p.voor),
    bronIds: [VNG, 'gibit-2025'], bronsoorten: AANBESTEDING,
    zoekvraag: 'helpdesk bereikbaar werkdagen tussen uur openingstijden', kernwoorden: ['helpdesk'] },
  { id: 'storingsdienst', naam: 'Bereikbaarheid storingsdienst', eenheid: 'tekst',
    herken: (p) => /storingsdienst:?\s*$/i.test(p.direktVoor),
    bronIds: [VNG, 'gibit-2025'], bronsoorten: AANBESTEDING,
    zoekvraag: 'storingsdienst buiten openingstijden noodnummer bereikbaar incidenten', kernwoorden: ['storingsdienst', 'noodnummer'] },
  { id: 'rapportagefrequentie', naam: 'Frequentie van de servicerapportage', eenheid: 'frequentie',
    herken: (p) => /frequentie/.test(p.label) || /rapportage:?\s*$/i.test(p.direktVoor),
    bronIds: [VNG, 'gibit-2025', 'bio2-2026'], bronsoorten: AANBESTEDING,
    zoekvraag: 'rapportage service levels frequentie per maand rapporteert', kernwoorden: ['rapportage', 'rapporteert'] },
  { id: 'geheimhoudingsduur', naam: 'Duur van de geheimhouding na het einde', eenheid: 'jaar',
    herken: (p) => /^\s*jaar na (het )?einde/.test(p.direktNa) && /geheim/.test(p.voor),
    bronIds: ['gibit-2025', 'arvodi-2025', VNG], bronsoorten: AANBESTEDING,
    zoekvraag: 'geheimhouding vertrouwelijke informatie jaar na einde overeenkomst', kernwoorden: ['geheim'] },
  { id: 'meldtermijn-zeggenschap', naam: 'Meldtermijn wijziging van zeggenschap', eenheid: 'maand',
    // 9 dec: "… ten minste [INVULLEN: aantal] maanden vooraf". 141: "… ten minste [INVULLEN: aantal] maanden voor de wijziging".
    herken: (p) => /^\s*maanden (?:vooraf|voor de wijziging)/.test(p.direktNa) && /zeggenschap/.test(p.voor),
    bronIds: [VNG, 'gibit-2025', 'rijk-cloudbeleid-2026'], bronsoorten: AANBESTEDING,
    zoekvraag: 'wijziging zeggenschap overname leverancier melden maanden vooraf', kernwoorden: ['zeggenschap', 'overname'] },
  { id: 'overdrachtstermijn', naam: 'Termijn voor overdracht van gegevens na het einde', eenheid: 'duur',
    herken: (p) => /termijn/.test(p.label) && /draagt\b.*\bgegevens\b.*\bbinnen\s*$/.test(p.voor),
    bronIds: ['data-act', 'gibit-2025', VNG], bronsoorten: AANBESTEDING,
    zoekvraag: 'overdracht gegevens einde overeenkomst overgangsperiode termijn dagen', kernwoorden: ['overdracht', 'overdragen', 'overgangsperiode', 'retourneert', 'teruggeleverd'] },
  { id: 'vernietigingstermijn', naam: 'Termijn voor vernietiging van gegevens', eenheid: 'duur',
    herken: (p) => /termijn/.test(p.label) && /vernietig/.test(p.voor),
    bronIds: ['avg', 'gibit-2025', VNG, 'bio2-2026'], bronsoorten: AANBESTEDING,
    zoekvraag: 'vernietigen verwijderen gegevens back-ups na einde overeenkomst termijn', kernwoorden: ['vernietig', 'verwijder', 'wissen'] },
  { id: 'exporttermijn', naam: 'Termijn voor levering van gegevens op verzoek', eenheid: 'duur',
    herken: (p) => /termijn/.test(p.label) && /^\s*na verzoek/.test(p.direktNa),
    bronIds: ['data-act', 'gibit-2025', VNG], bronsoorten: AANBESTEDING,
    zoekvraag: 'gegevens exporteren overstappen op verzoek termijn dagen overgangsperiode', kernwoorden: ['export', 'overstap', 'overgangsperiode', 'overdragen'] },
  { id: 'hersteltermijn-toegankelijkheid', naam: 'Hersteltermijn toegankelijkheidsgebreken', eenheid: 'dag',
    herken: (p) => /^\s*dagen/.test(p.direktNa) && /toegankelijk|gebreken/.test(p.voor),
    bronIds: [VNG, 'gibit-2025'], bronsoorten: AANBESTEDING,
    zoekvraag: 'toegankelijkheid gebreken herstellen dagen toegankelijkheidsverklaring', kernwoorden: ['toegankelijk'] },
  { id: 'overgangsperiode-sanctie', naam: 'Overgangsperiode bij sancties of blokkades', eenheid: 'maand',
    // 9 dec: "… een overgangsperiode van ten minste [INVULLEN: aantal] maanden". 141: "Kan dat niet, dan blijft de dienst
    // bovendien ten minste [INVULLEN: aantal] maanden werken, zodat …", in een lid dat over sancties en blokkades gaat.
    herken: (p) => (/^\s*maanden/.test(p.direktNa) && /overgangsperiode/.test(p.voor))
      || (/^\s*maanden werken\b/.test(p.direktNa) && /blijft de dienst bovendien ten minste\s*$/.test(p.direktVoor))
      || (/^\s*maanden werken\b/.test(p.direktNa) && /\bblijft de dienst\b[^.]*$/.test(p.voor) && /sanctie|blokkade/.test(`${p.voor} ${p.na}`)),
    bronIds: ['data-act', VNG, 'rijk-cloudbeleid-2026'], bronsoorten: AANBESTEDING,
    zoekvraag: 'overgangsperiode maanden overdragen gegevens beëindiging dienst', kernwoorden: ['overgangsperiode', 'overgangstermijn'] },
];

export function meetregel(id) {
  return MEETREGELS.find((m) => m.id === id) ?? null;
}

/**
 * Deel één open plek in. → { soort, regel, grootheid?, feit?, toelichting }.
 * Wat geen regel kent, is 'onbekend': "onbekende open plek, in te vullen door inkoper" (nooit stil).
 */
export function deelIn(ctx) {
  if (!ctx) return { soort: 'onbekend', regel: null, toelichting: 'De positie van de open plek wijst niet naar een [INVULLEN…] in de tekst; in te vullen door inkoper.' };
  for (const r of SOORT_REGELS) {
    if (r.test(ctx)) return { soort: r.soort, regel: r.id, ...(r.feit ? { feit: r.feit } : {}), toelichting: r.toelichting };
  }
  for (const m of MEETREGELS) {
    if (m.herken(ctx)) return { soort: 'meetwaarde', regel: `meet-${m.id}`, grootheid: m.id, toelichting: `Grootheid "${m.naam}" herkend aan het label en de tekst rond de open plek.` };
  }
  return { soort: 'onbekend', regel: null, toelichting: 'Onbekende open plek: geen regel herkent dit label; in te vullen door inkoper.' };
}

const EENHEID_IN_TEKST = [
  [/^\s*(uur|uren)\b/, 'uur'], [/^\s*(minuut|minuten)\b/, 'minuut'], [/^\s*(werkdag|werkdagen)\b/, 'werkdag'],
  [/^\s*(dag|dagen)\b/, 'dag'], [/^\s*(week|weken)\b/, 'week'], [/^\s*(maand|maanden)\b/, 'maand'], [/^\s*(jaar|jaren)\b/, 'jaar'],
  [/^\s*keer\b/, 'keer'],
];
const EENHEID_IN_LABEL = [
  [/\bpercentage\b/, '%'], [/\b(uur|uren)\b/, 'uur'], [/\bminuten\b/, 'minuut'], [/\bdagen en tijden\b|\btijden\b/, 'tijd'],
  [/\bdagen\b/, 'dag'], [/\bmaanden\b/, 'maand'], [/\bjaren\b/, 'jaar'], [/\bfrequentie\b/, 'frequentie'],
];

/**
 * Welke vorm de ingevulde waarde in de tekst krijgt.
 * - { vorm: 'getal', eenheid } als de eenheid al achter de open plek staat ("[INVULLEN: aantal] uur na ontdekking"):
 *   dan komt alleen het getal in de tekst, en alleen als de voorgestelde eenheid gelijk is.
 * - { vorm: 'volledig', eenheden } anders: de waarde met eenheid. `eenheden` = toegestane eenheden, of null (vrij).
 */
export function plekEenheid(ctx, grootheid) {
  for (const [re, e] of EENHEID_IN_TEKST) if (re.test(ctx.direktNa)) return { vorm: 'getal', eenheden: [e] };
  for (const [re, e] of EENHEID_IN_LABEL) if (re.test(ctx.label)) return { vorm: 'volledig', eenheden: [e] };
  const g = meetregel(grootheid);
  if (!g) return { vorm: 'volledig', eenheden: null };
  if (g.eenheid === 'duur') return { vorm: 'volledig', eenheden: DUUR_EENHEDEN };
  if (['tekst', 'tijd', 'frequentie'].includes(g.eenheid)) return { vorm: 'volledig', eenheden: [g.eenheid] };
  return { vorm: 'volledig', eenheden: [g.eenheid] };
}

const isTekst = (x) => typeof x === 'string' && x.trim().length > 0;

/** Past de waarde (eenheid) bij deze open plek? → { past: true, tekst } of { past: false, reden }. */
export function invulling(waarde, eenheid) {
  if (!isTekst(waarde)) return { past: false, reden: 'Er is geen waarde.' };
  const toks = hoeveelheden(waarde);
  const toegestaan = eenheid?.eenheden ?? null;
  if (eenheid?.vorm === 'getal') {
    const e = toegestaan[0];
    const t = toks.find((x) => x.getal !== undefined && (x.eenheid === e || x.eenheid === null));
    if (!t || toks.length !== 1) return { past: false, reden: `Hier komt alleen een getal in ${e}; de waarde "${waarde}" heeft een andere eenheid.` };
    return { past: true, tekst: nlGetal(t.getal) };
  }
  if (!toegestaan || toegestaan.some((e) => ['tekst', 'frequentie'].includes(e))) return { past: true, tekst: waarde.trim() };
  if (toegestaan.includes('tijd')) {
    return toks.some((x) => x.tijd) ? { past: true, tekst: waarde.trim() } : { past: false, reden: `Hier horen kloktijden; "${waarde}" noemt er geen.` };
  }
  const metEenheid = toks.filter((x) => x.getal !== undefined && x.eenheid);
  if (!metEenheid.length) return { past: false, reden: `De waarde "${waarde}" heeft geen herkenbare eenheid (verwacht: ${toegestaan.join(', ')}).` };
  const fout = metEenheid.find((x) => !toegestaan.includes(x.eenheid));
  if (fout) return { past: false, reden: `De eenheid "${fout.eenheid}" past niet bij deze open plek (verwacht: ${toegestaan.join(', ')}); omrekenen doet het systeem niet.` };
  // Eén hoeveelheid: de tekst opbouwen uit getal en eenheid, zodat woorden die al rond de open plek staan
  // ("… per maand", "… na verzoek") niet dubbel in de clausule komen.
  if (metEenheid.length === 1 && toks.length === 1) return { past: true, tekst: hoeveelheidTekst(metEenheid[0]) };
  return { past: true, tekst: waarde.trim() };
}

const EENHEID_WOORD = { uur: ['uur', 'uur'], minuut: ['minuut', 'minuten'], werkdag: ['werkdag', 'werkdagen'], dag: ['dag', 'dagen'], week: ['week', 'weken'], maand: ['maand', 'maanden'], jaar: ['jaar', 'jaar'], keer: ['keer', 'keer'] };

/** Eén hoeveelheid als Nederlandse tekst: { getal: 99.5, eenheid: '%' } → "99,5%", { getal: 30, eenheid: 'dag' } → "30 dagen". */
export function hoeveelheidTekst(t) {
  if (t.eenheid === '%') return `${nlGetal(t.getal)}%`;
  const w = EENHEID_WOORD[t.eenheid];
  return w ? `${nlGetal(t.getal)} ${w[t.getal === 1 ? 0 : 1]}` : nlGetal(t.getal);
}

// ---------------------------------------------------------------------------------------------
// BEWIJSREGELS: per onderwerp het bewijsmiddel, het bewijsmoment en de soort regel in het bestek.
// Herkend aan titel en tekst van de clausule (hoofdstuk als terugval), nooit aan het id. Eerste regel die past, wint.

const tekstVan = (c) => `${c.titel ?? ''}\n${(c.tekst ?? []).join('\n')}`;

export const BEWIJSREGELS = [
  { id: 'gunningscriterium', onderwerp: 'gunning op soevereiniteit',
    test: (c) => /mee in de gunning|gunningscriterium/i.test(tekstVan(c)),
    soortRegel: 'gunningscriterium', moment: 'inschrijving',
    bewijs: 'Onderbouwing per soevereiniteitsdoel in de inschrijving, beoordeeld met de vaste scoreregels uit het bestek.' },
  { id: 'toelatingseis', onderwerp: 'uitsluiting bij de gunning',
    test: (c) => /uitgesloten van de gunning|toelatingseis/i.test(tekstVan(c)),
    soortRegel: 'knock-out-eis', moment: 'inschrijving',
    bewijs: 'Eigen verklaring in de inschrijving (bijlage E); onderliggend bewijs op verzoek vóór definitieve gunning.' },
  { id: 'marktconsultatie', onderwerp: 'marktconsultatie',
    test: (c) => /marktconsultatie/i.test(c.titel ?? ''),
    soortRegel: 'voorbereiding', moment: 'vóór publicatie',
    bewijs: 'Gepubliceerd verslag van de marktconsultatie bij de aanbestedingsstukken.' },
  { id: 'combinaties', onderwerp: 'combinaties en onderaanneming',
    test: (c) => /combinatie|onderaanneming/i.test(c.titel ?? ''),
    soortRegel: 'contractbepaling', moment: 'inschrijving',
    bewijs: 'Opgave van combinatiepartners en onderaannemers, met rol en SEAL-niveau, in de inschrijving.' },
  { id: 'bijlage-leverancier', onderwerp: 'bijlage die de leverancier invult',
    test: (c) => /^bijlage$/i.test(c.hoofdstuk ?? '') && /leverancier verklaart|door leverancier|van leverancier|per subverwerker/i.test(tekstVan(c)),
    soortRegel: 'contractbepaling', moment: 'inschrijving',
    bewijs: 'Door de inschrijver ingevulde bijlage bij de inschrijving.' },
  { id: 'verwerkersovereenkomst', onderwerp: 'verwerkersovereenkomst',
    test: (c) => /verwerkersovereenkomst|verwerkersrelatie/i.test(c.titel ?? ''),
    soortRegel: 'contractbepaling', moment: 'verificatie vóór definitieve gunning',
    bewijs: 'Getekende verwerkersovereenkomst (bijlage B).' },
  { id: 'geheimhouding', onderwerp: 'geheimhouding',
    test: (c) => /geheimhouding/i.test(c.titel ?? ''),
    soortRegel: 'contractbepaling', moment: 'jaarlijks tijdens uitvoering',
    bewijs: 'Getekende geheimhoudingsverklaringen van medewerkers, op verzoek; nakoming tijdens de uitvoering.' },
  { id: 'certificaat', onderwerp: 'certificaat',
    test: (c) => /certificaat/i.test(tekstVan(c)),
    soortRegel: 'contractbepaling', moment: 'verificatie vóór definitieve gunning',
    bewijs: 'Geldig certificaat (bijvoorbeeld ISO 27001) of gelijkwaardig bewijs, met een reikwijdte die de dienst omvat.' },
  { id: 'audit', onderwerp: 'controle en audit',
    test: (c) => /\baudit|onafhankelijke deskundige/i.test(tekstVan(c)),
    soortRegel: 'contractbepaling', moment: 'jaarlijks tijdens uitvoering',
    bewijs: 'Auditrapport of verklaring van een onafhankelijke deskundige (bijvoorbeeld ISAE 3402 of gelijkwaardig).' },
  { id: 'escrow', onderwerp: 'escrow',
    test: (c) => /escrow/i.test(tekstVan(c)),
    soortRegel: 'contractbepaling', moment: 'verificatie vóór definitieve gunning',
    bewijs: 'Escrowovereenkomst met een onafhankelijke agent en bewijs van de laatste storting.' },
  { id: 'exit', onderwerp: 'exit, overdracht en vernietiging',
    test: (c) => /^exit$/i.test(c.hoofdstuk ?? '') || /overdracht|vernietiging van gegevens|overstap|exit|portabiliteit/i.test(c.titel ?? ''),
    soortRegel: 'uitvoeringsvoorwaarde', moment: 'exit',
    bewijs: 'Exittest of proefmigratie, en schriftelijke bevestiging van overdracht en vernietiging.' },
  { id: 'service-levels', onderwerp: 'service levels en continuïteit',
    test: (c) => /beschikbaarheid|back-up|herstel|service levels/i.test(c.titel ?? '') || /\bhelpdesk\b/i.test(tekstVan(c)),
    soortRegel: 'uitvoeringsvoorwaarde', moment: 'jaarlijks tijdens uitvoering',
    bewijs: 'Servicerapportage volgens bijlage C en het verslag van de jaarlijkse hersteltest.' },
  { id: 'toegankelijkheid', onderwerp: 'digitale toegankelijkheid',
    test: (c) => /toegankelijk/i.test(c.titel ?? ''),
    soortRegel: 'contractbepaling', moment: 'verificatie vóór definitieve gunning',
    bewijs: 'Toegankelijkheidsverklaring en toetsrapport (EN 301 549 of gelijkwaardig).' },
  { id: 'soevereiniteit', onderwerp: 'zeggenschap, rechtsmacht en buitenlandse toegang',
    test: (c) => /^soevereiniteit$/i.test(c.hoofdstuk ?? '') || /bijlage e|rechtsmacht|zeggenschap|jurisdictie|buitenlands|sanctie|data privacy framework|cloud act/i.test(tekstVan(c)),
    soortRegel: 'contractbepaling', moment: 'verificatie vóór definitieve gunning',
    bewijs: 'Soevereiniteitsverklaring (bijlage E), jaarlijks en bij elke wijziging vernieuwd.' },
  { id: 'locatie-versleuteling', onderwerp: 'plaats van verwerking en versleuteling',
    test: (c) => /\beer\b|europese unie|versleutel|locatie/i.test(tekstVan(c)),
    soortRegel: 'contractbepaling', moment: 'verificatie vóór definitieve gunning',
    bewijs: 'Opgave van de locaties (bijlage D) en een beschrijving van versleuteling en sleutelbeheer.' },
  { id: 'meldplicht', onderwerp: 'meldingen en incidenten',
    test: (c) => /\bmeldt\b|incident/i.test(tekstVan(c)),
    soortRegel: 'contractbepaling', moment: 'jaarlijks tijdens uitvoering',
    bewijs: 'Incidentregistratie en meldingen; steekproef bij de jaarlijkse controle.' },
  { id: 'verwerker', onderwerp: 'verwerking van persoonsgegevens',
    test: (c) => /^gegevens$/i.test(c.hoofdstuk ?? '') || /verwerk/i.test(c.titel ?? ''),
    soortRegel: 'contractbepaling', moment: 'verificatie vóór definitieve gunning',
    bewijs: 'Getekende verwerkersovereenkomst (bijlage B).' },
  { id: 'contract', onderwerp: 'overige contractbepaling',
    test: () => true,
    soortRegel: 'contractbepaling', moment: 'inschrijving',
    bewijs: 'Aanvaarding van de conceptovereenkomst bij de inschrijving; nakoming tijdens de uitvoering.' },
];

export function bewijsVoor(clausule) {
  const r = BEWIJSREGELS.find((b) => b.test(clausule));
  return { regel: r.id, onderwerp: r.onderwerp, soortRegel: r.soortRegel, moment: r.moment, bewijs: r.bewijs };
}

// ---------------------------------------------------------------------------------------------
// Vage termen: alleen een melding, nooit door een model ingevuld.

export const VAGE_TERMEN = [
  'stand van de techniek', 'passend', 'passende', 'gangbaar', 'gangbare', 'redelijk', 'redelijke', 'zo snel mogelijk',
  'met bekwame spoed', 'onverwijld', 'waar mogelijk', 'voor zover mogelijk', 'adequaat', 'adequate', 'voldoende',
  'tijdig', 'in overleg', 'zo veel mogelijk', 'zoveel mogelijk',
];

/** Vage termen in één tekst: [{ term, index }]. Heel woord of woordgroep, hoofdletterongevoelig. */
export function vindVageTermen(tekst) {
  const uit = [];
  const t = String(tekst ?? '');
  for (const term of VAGE_TERMEN) {
    const re = new RegExp(`(?<![\\p{L}\\p{N}])${term.replace(/ /g, '\\s+')}(?![\\p{L}\\p{N}])`, 'giu');
    for (const m of t.matchAll(re)) uit.push({ term, index: m.index });
  }
  return uit.sort((a, b) => a.index - b.index);
}

// ---------------------------------------------------------------------------------------------
// Overige kleine hulpfuncties

/** SOV-doelen uit Octavians bronveld: "SOV-3", "SOV-3, SOV-4", "SOV-1 t/m SOV-5" en "SOV-1 tot en met SOV-8". */
export function sovDoelen(bron) {
  const uit = new Set();
  const re = /SOV-(\d)(?:\s*(?:t\/m|tot en met|–|-)\s*SOV-(\d))?/g;
  for (const m of String(bron ?? '').matchAll(re)) {
    const a = Number(m[1]);
    const b = m[2] ? Number(m[2]) : a;
    for (let n = Math.min(a, b); n <= Math.max(a, b); n++) if (n >= 1 && n <= 8) uit.add(`SOV-${n}`);
  }
  return [...uit].sort();
}

/** Bij welke aanbesteding hoort een bron? Documenten met hetzelfde kenmerk in de titel zijn één aanbesteding. */
export function aanbestedingGroep(bronMeta) {
  const k = /kenmerk\s+(\d+)/i.exec(bronMeta?.titel ?? '');
  return k ? `kenmerk-${k[1]}` : bronMeta?.id ?? null;
}
