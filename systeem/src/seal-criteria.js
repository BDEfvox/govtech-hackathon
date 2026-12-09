// Regeltabel voor de SEAL-eisen (regel van ons, geen bron). Alleen data; de motor staat in seal-eisen.js.
//
// Per criterium:
// - sov:      het soevereiniteitsdoel van het EU Cloud Sovereignty Framework (CSF) waar het op toetst (onze koppeling);
// - factoren: de bijdragende factor(en) van dat doel, letterlijk uit het CSF (eu-csf-2025);
// - niveaus:  de niveaus van het criterium, letterlijk uit de bron (meestal het DICTU-toetsingsinstrument, 1-5);
// - minimum:  per SEAL-niveau (1-4) het criteriumniveau dat minimaal moet, of null (niet gevraagd);
//             standaardregel SEAL-n → niveau n+1, alleen waar de CSF-tabel het onderwerp op dat of een lager
//             SEAL-niveau noemt (anker). Een afwijking staat in `keuze`;
// - anker:    per SEAL-niveau de CSF-tekst die het onderwerp op dat niveau noemt (letterlijk);
// - nooitKnockOut / nationaal / herkomst / geenKnockOut: zie REGELS in seal-eisen.js;
// - toets:    per niveau optioneel de zin(nen) die de toets citeert (anders de citaten van het niveau). Alleen de zin
//             die bij de eistekst hoort, nooit een hele CSF-cel; de cel zelf staat als anker bij de bronnen;
// - lezing:   hoe wij een woord uit de bron lezen (geen citaat); komt bij de keuze van elke eis;
// - bewijs (sterkte 1-5, brief §8.5), moment en vervolg.
// Elk citaat wordt in test/seal-eisen.test.js met vindCitaat in data/corpus.json gecontroleerd.
// Een citaat korter dan de 25 tekens van vindCitaat staat in KORTE_CITATEN (of is een anker met `kort: true`) en
// wordt als letterlijke tekst in de bron gecontroleerd.
//
// STAND: concept van het team (9-10 dec 2026), opgesteld met hulp van AI. Niet getoetst door een jurist of
// inkoopdeskundige. Geen openbare bron legt SEAL-niveaus naast DICTU-niveaus: elke cel is onze koppeling.

export const REGELS_VERSIE = 'seal-criteria-2026-12-10.4';

const DICTU = 'dictu-toetsingsinstrument-2026';
const GIDS = 'eu-csf-guidance';
const CSF = 'eu-csf-2025';
const GIBIT = 'gibit-2025';

/** Bewijs bij een niveau met een audit: geen eis aan de herkomst van de auditor (Aanbestedingswet 2.76 lid 2-4). */
const AUDITOR = 'een onafhankelijke auditor, geaccrediteerd door een nationale accreditatie-instantie (of gelijkwaardig)';

/**
 * Letterlijke citaten korter dan de 25 tekens van vindCitaat. De test controleert ze als letterlijke tekst in de bron.
 * Alleen waar geen langere zin uit de bron bij de eis past.
 */
export const KORTE_CITATEN = new Set([
  'Access to the roadmap.',
  'EU law formally applies',
  'deletion guarantee',
  'Logs available.',
  'Immutability of logs',
  'EAL2 level security.',
  'ELA 3.',
  'EAL 4-5',
  'EU legislation.',
  'audited.',
]);

export const CSF_DOELEN = {
  'SOV-1': { naam: 'Strategic Sovereignty', nl: 'strategische soevereiniteit' },
  'SOV-2': { naam: 'Legal & Jurisdictional Sovereignty', nl: 'juridische soevereiniteit en rechtsmacht' },
  'SOV-3': { naam: 'Data & AI Sovereignty', nl: 'data- en AI-soevereiniteit' },
  'SOV-4': { naam: 'Operational Sovereignty', nl: 'operationele soevereiniteit' },
  'SOV-5': { naam: 'Supply Chain Sovereignty', nl: 'soevereiniteit in de leveranciersketen' },
  'SOV-6': { naam: 'Technology Sovereignty', nl: 'technologische soevereiniteit' },
  'SOV-7': { naam: 'Security & Compliance Sovereignty', nl: 'beveiliging en naleving' },
  'SOV-8': { naam: 'Environmental Sustainability', nl: 'milieuduurzaamheid' },
};

/** De SEAL-definities, letterlijk uit het CSF (eu-csf-2025, §3). */
export const CSF_SEAL = {
  0: 'Service, technology or operations under exclusive control of non-EU third parties, governed entirely in non-EU jurisdictions.',
  1: 'EU law formally applies with limited practical enforceability; service, technology or operations under exclusive control of non-EU third parties.',
  2: 'EU law applicable and enforceable, with material non-EU dependencies remaining; service, technology or operations under indirect control of non-EU third parties.',
  3: 'EU law applicable and enforceable, EU actors exercising meaningful but not full influence; service, technology or operations under marginal control of non-EU third parties.',
  4: 'Technology and operations under complete EU control, subject only to EU law, with no critical non-EU dependencies.',
};

/** Uitgangspunten uit het CSF zelf, letterlijk. */
export const CSF_OVERIG = {
  minimumPerDoel: { bronId: CSF, citaat: 'The tender specification defines the minimum Sovereignty Effective Assurance Level of each Sovereignty Objective required in the scope of the tender.' },
  scoreNaMinimum: { bronId: GIDS, citaat: 'Sovereignty score is used to compare the offers that have reached the minimum required SEAL.' },
  laagsteNiveau: { bronId: GIDS, citaat: 'The overall SEAL level is the lowest SEAL level achieved in any of the objectives.' },
  weging: { bronId: CSF, citaat: 'The computation of the Sovereignty Score uses the points allocated to the question proposed in the tender, weighted as below:' },
};

/**
 * De tabel "main requirements met by each level from SEAL-2" (eu-csf-guidance, p. 10), per doel en niveau.
 * Celindeling volgens de opmaak van de PDF: in de tekstversie lopen de kolommen door elkaar. Alleen stukken die
 * aaneengesloten in de tekstversie staan; wat ontbreekt staat in CSF_CELLEN_ONVOLLEDIG. SEAL-0 en SEAL-1 staan niet
 * in de tabel. SOV-8 heeft geen SEAL-3-cel.
 */
export const CSF_CELLEN = {
  'SOV-1': {
    2: ['An autonomous entity in its organization, but not in its technical choices.', 'The service continues but no longer has access to updates and security patches in the event of a break in access to the underlying technology.'],
    3: ['Complete guarantee of operations continuity.'],
    4: ['Decision-making centres exclusively in the EU.', 'Priority European customers in roadmap arbitrations.'],
  },
  'SOV-2': {
    2: ['Isolation by creating separate entities. Limited exposure to export control-type measures.'],
    3: [],
    4: ['Protection of international institutions against export control measures.'],
  },
  'SOV-3': {
    2: ['Full control of the data, including encryption control, data localization and deletion guarantee. Logs available.'],
    3: ['EU design AI. Logs recorded in real time in the EU.'],
    4: ['Immutability of logs, audits carried out by European teams.'],
  },
  'SOV-4': {
    2: ['Operations carried out and documented locally. Expertise from outside the EU may be necessary. Open and documented alternatives exist.'],
    3: ['Availability of expertise in Europe, including subcontractors.', 'Processes are designed and documented locally.'],
    4: [],
  },
  'SOV-5': {
    2: ['Majority of the supply chains are documented.'],
    3: ['The majority of services are designed in the EU.'],
    4: ['EU-certified components origin. EU design, build and compliance check.', 'No dependence on non-EU suppliers.', 'Complete auditability of suppliers and subcontractors.'],
  },
  'SOV-6': {
    // "onpremises" zo in de tekstversie (in de PDF afgebroken als "on-premises").
    2: ['The services are partially interoperable. HPC is hosted onpremises.'],
    // "Opensource" zo in de tekstversie (in de PDF afgebroken als "Open-source").
    3: ['European and public standards for core services.', 'Opensource majority and predominance of European contributors.', 'Auditability of the architecture.'],
    4: ['Full compliance: EU Open AI, public standard, open source.'],
  },
  'SOV-7': {
    2: ['EAL2 level security. Local operations, transparent and immediate feedback of information, audits allowed.'],
    3: [],
    4: ['EAL 4-5, ENISA integration, immutable logs'],
  },
  'SOV-8': {
    2: ['Documented and transparent approach.'],
    4: ['EU-certified lifecycle, EU-audited reporting.'],
  },
};

/**
 * Cellen (of delen) die niet aaneengesloten in de tekstversie staan; tekst volgens de opmaak van de PDF. Niet
 * automatisch gecontroleerd; de uitvoer zet ze per doel in `csfCelOnvolledig` met dat label.
 */
export const CSF_CELLEN_ONVOLLEDIG = [
  { sov: 'SOV-1', seal: 3, tekst: 'Access to the roadmap.', reden: 'korter dan 25 tekens' },
  { sov: 'SOV-2', seal: 3, tekst: 'Complete insulation guaranteeing the inapplicability of non-EU legislation. No exposure of Member States to export control measures.', reden: 'kolommen lopen door elkaar in de tekstversie' },
  { sov: 'SOV-2', seal: 4, tekst: 'Operations are designed and carried out exclusively in the EU.', reden: 'kolommen lopen door elkaar in de tekstversie' },
  { sov: 'SOV-4', seal: 4, tekst: 'Complete European autonomy, including security clearances and the integration of key skills of subcontractors.', reden: 'kolommen lopen door elkaar in de tekstversie' },
  { sov: 'SOV-5', seal: 2, tekst: 'Deployments are carried out locally, according to procedures that can be external. Critical suppliers and subcontractors can be audited.', reden: 'kolommen lopen door elkaar in de tekstversie' },
  { sov: 'SOV-5', seal: 3, tekst: 'They are deployed and orchestrated locally. No subcontractors involved in critical services.', reden: 'kolommen lopen door elkaar in de tekstversie' },
  { sov: 'SOV-7', seal: 3, tekst: 'ELA 3.', reden: 'korter dan 25 tekens; zo staat het in de bron (bedoeld is vermoedelijk EAL 3)' },
];

/**
 * Weging per doel in de soevereiniteitsscore, letterlijk uit het CSF (eu-csf-2025, §5: "weighted as below"). Een
 * aanpasbare waarde: de opdrachtgever mag de weging veranderen (CSF-gids: "a score, that can be adapted").
 */
export const CSF_WEGING = {
  'SOV-1': { waarde: 15, citaat: 'SOV-1 Strategic Sovereignty 15%' },
  'SOV-2': { waarde: 10, citaat: 'SOV-2 Legal & Jurisdictional Sovereignty 10%' },
  'SOV-3': { waarde: 10, citaat: 'SOV-3 Data & AI Sovereignty 10%' },
  'SOV-4': { waarde: 15, citaat: 'SOV-4 Operational Sovereignty 15%' },
  'SOV-5': { waarde: 20, citaat: 'SOV-5 Supply Chain Sovereignty 20%' },
  'SOV-6': { waarde: 15, citaat: 'SOV-6 Technology Sovereignty 15%' },
  'SOV-7': { waarde: 10, citaat: 'SOV-7 Security & Compliance Sovereignty 10%' },
  'SOV-8': { waarde: 5, citaat: 'SOV-8 Environmental Sustainability 5%' },
};

const CEL = {
  sov1_2a: 'An autonomous entity in its organization, but not in its technical choices.',
  sov1_2b: 'The service continues but no longer has access to updates and security patches in the event of a break in access to the underlying technology.',
  sov1_3: 'Access to the roadmap. Complete guarantee of operations continuity.',
  sov1_3b: 'Complete guarantee of operations continuity.',
  sov1_4a: 'Decision-making centres exclusively in the EU.',
  sov1_4b: 'Priority European customers in roadmap arbitrations.',
  sov2_2: 'Isolation by creating separate entities. Limited exposure to export control-type measures.',
  sov2_3: 'Complete insulation guaranteeing the inapplicability of non-',
  sov2_4: 'Protection of international institutions against export control measures.',
  sov3_2: 'Full control of the data, including encryption control, data localization and deletion guarantee. Logs available.',
  sov3_3: 'EU design AI. Logs recorded in real time in the EU.',
  sov3_4: 'Immutability of logs, audits carried out by European teams.',
  sov4_2: 'Operations carried out and documented locally. Expertise from outside the EU may be necessary. Open and documented alternatives exist.',
  sov4_3a: 'Availability of expertise in Europe, including subcontractors.',
  sov4_3b: 'Processes are designed and documented locally.',
  sov4_4: 'Complete European autonomy, including security',
  sov5_2a: 'Majority of the supply chains are documented.',
  sov5_2b: 'Critical suppliers and subcontractors can be',
  sov5_4a: 'No dependence on non-EU suppliers.',
  sov5_4b: 'Complete auditability of suppliers and subcontractors.',
  sov6_2: 'The services are partially interoperable.',
  sov6_3a: 'European and public standards for core services.',
  sov6_3b: 'Auditability of the architecture.',
  sov6_3c: 'Opensource majority and predominance of European contributors.',
  sov6_4: 'Full compliance: EU Open AI, public standard, open source.',
  sov7_2: 'EAL2 level security. Local operations, transparent and immediate feedback of information, audits allowed.',
  sov7_4: 'EAL 4-5, ENISA integration, immutable logs',
  sov8_2: 'Documented and transparent approach.',
  sov8_4: 'EU-certified lifecycle, EU-audited reporting.',
};
const gids = (citaat, extra = {}) => ({ bronId: GIDS, citaat, ...extra });
// Cellen die in de tekstversie in stukken staan (kolommen door elkaar): elk stuk letterlijk, als fragment.
const SOV2_3 = [gids(CEL.sov2_3, { fragment: true }), gids('EU legislation.', { fragment: true, kort: true })];
const SOV4_4 = [gids(CEL.sov4_4, { fragment: true }), gids('clearances and the integration of key skills of', { fragment: true }), gids('subcontractors.', { fragment: true, kort: true })];
const SOV5_2B = [gids(CEL.sov5_2b, { fragment: true }), gids('audited.', { fragment: true, kort: true })];

/**
 * Eistekst naar vorm. Een minimumeis sluit uit; een gunningscriterium leest nooit als verplichting, maar zegt waarvoor
 * de inschrijving punten krijgt.
 */
export function naarVorm(vorm, tekst, uitsluiting = 'Een inschrijving die dit niet aantoont, wordt uitgesloten.') {
  if (vorm === 'minimumeis') return `${tekst} ${uitsluiting}`;
  return `Punten in de gunning (volgens de schaal bij deze eis) als de inschrijver met bewijs het volgende aantoont of toezegt: ${tekst.replace(/^./, (x) => x.toLowerCase())} Zonder bewijs: 0 punten, geen uitsluiting.`;
}

/** Bewijs bij logs vanaf niveau 3: waar de logs staan en hoe snel ze worden vastgelegd (open plek "maximale vertraging"). */
const LOGPLAATS = 'Een opgave van de plaatsen waar de logbestanden worden vastgelegd en opgeslagen (bijlage D) en van de maximale vertraging tussen gebeurtenis en vastlegging (de open plek bij deze eis)';
const FACTOR_SOV3_ZICHT = 'Visibility into when, where, and by whom data is accessed, including auditability of AI model usage, mechanisms guaranteeing irreversible removal of data, with verifiable evidence.';
/** Wat de eis over EU-recht per niveau vraagt; eistekst, toets en schaal gebruiken dezelfde woorden. */
const EU_RECHT = {
  1: 'op de overeenkomst het recht van een lidstaat van de Europese Unie van toepassing is',
  2: 'op de overeenkomst en de dienst het recht van een lidstaat van de Europese Unie van toepassing is en dat recht afdwingbaar is in de EU: geschillen gaan naar een rechter of arbiter in een lidstaat',
};
const EU_RECHT_ZIN = {
  1: 'Op de overeenkomst is het recht van een lidstaat van de Europese Unie van toepassing.',
  2: 'Op de overeenkomst en de dienst is het recht van een lidstaat van de Europese Unie van toepassing, en dat recht is afdwingbaar in de EU: geschillen gaan naar een rechter of arbiter in een lidstaat.',
};
/** Welke eis voorgaat bij toegang op afstand van buiten de EU (5.2.1 en 5.4.2). */
const TOEGANG_OP_AFSTAND = 'Toegang op afstand van buiten de EU tot de gegevens geldt volgens de EDPB als doorgifte (niet in onze bronnen): 5.2.1 niveau 4 (geen data transfer buiten de EU) is dan de knock-out en gaat voor; 5.4.2 (personeel) geeft alleen punten, en een uitzondering voor niet-EU-personeel bij 5.4.2 moet binnen 5.2.1 passen.';
const AFSCHERMING_513 = 'de dienst juridisch en structureel is afgeschermd van niet-EU-wetgeving met extraterritoriale werking (zoals de CLOUD Act of FISA 702), ook bij de onderaannemers die de gegevens hosten of erbij kunnen (bijlage D), via de structuur van het concern of via gelijkwaardige juridische en technische maatregelen naar keuze van de inschrijver; en dat de inschrijver de exportrestricties van niet-EU-landen benoemt die de dienst kunnen raken en met maatregelen de continuïteit daartegen borgt';
const BESCHRIJVING_513 = 'De aanbieder moet juridisch en structureel geïsoleerd zijn van extraterritoriale wetgeving en exportrestricties van niet-EU landen.';
const DOEL_513 = 'Dit voorkomt dat buitenlandse wetgeving toegang kan afdwingen tot Europese data of technologie, wat cruciaal is voor autonomie en vertrouwelijkheid.';
/** Beschrijving en doel van 5.1.3 staan in de bron direct na elkaar: één citaat, zonder weglating. */
const MAATSTAF_513 = `${BESCHRIJVING_513} ${DOEL_513}`;
const DICTU_ALLEEN_NAAM = 'DICTU geeft bij dit niveau alleen de naam, geen beschrijving';

export const SEAL_CRITERIA = [
  // =========================================================================================== SOV-1
  {
    id: 'dictu-5.1.1', bronId: DICTU, nummer: '5.1.1', sov: 'SOV-1', titel: 'Vestiging',
    waarom: 'Toetst de factor van SOV-1 dat de partijen met beslissende zeggenschap over de dienst onder EU-rechtsmacht vallen.',
    factoren: ['Ensuring that bodies having decisive authority over your services are located within EU jurisdiction,'],
    leidendeVraag: 'Is de uiteindelijke moedermaatschappij van de aanbieder juridisch gevestigd en heeft zij haar hoofdkantoor binnen de EU, EER of EFTA?',
    niveaus: {
      1: { naam: 'Geen EU-vestiging', citaten: ['Geen juridische vestiging of hoofdkantoor binnen de EU.'] },
      2: { naam: 'EU-filiaalvestiging', citaten: ['Alleen een filiaal of dochteronderneming in de EU, moederbedrijf en hoofdkantoor buiten de EU.'] },
      3: { naam: 'EU-moederbedrijf vestiging', citaten: ['Moederbedrijf juridisch gevestigd in de EU, hoofdkantoor buiten de EU.'] },
      4: { naam: 'Volledig EU gevestigd', citaten: ['Moederbedrijf juridisch gevestigd in EU, hoofdkantoor binnen de EU.'] },
      5: { naam: 'Volledig EU gevestigd en lokaal (NL)', citaten: ['Moederbedrijf juridisch gevestigd in EU, en hoofdkantoor binnen de EU. Ook een filiaal of dochteronderneming in NL'] },
    },
    nooitKnockOut: 'dit criterium gaat over de vestiging van moederbedrijf en hoofdkantoor.',
    nationaal: [5],
    minimum: { 1: null, 2: null, 3: null, 4: 4 },
    anker: { 4: [gids(CEL.sov1_4a)] },
    keuze: { 4: 'SEAL-4 vraagt "Decision-making centres exclusively in the EU": niveau 4 (moederbedrijf en hoofdkantoor in de EU), als gunningscriterium. Niveau 5 vraagt ook een vestiging in Nederland.' },
    bewijs: { tekst: 'Een uittreksel uit het handelsregister van de inschrijver en van de uiteindelijke moedermaatschappij, met de plaats van het hoofdkantoor en het concernschema', sterkte: 3 },
    moment: 'inschrijving',
    vervolg: 'Bij een wijziging van zeggenschap: melding vooraf (Octavians clausule zeggenschap).',
    clausules: ['jurisdictie-3', 'europese-jurisdictie-uitsluiting', 'bijlage-e'],
    spanning: 'Octavians jurisdictie-3 en europese-jurisdictie-uitsluiting (SEAL-3 en hoger) maken EU-vestiging tot eis of toelatingseis. Onze regel maakt vestiging nooit knock-out. Bespreken met Octavian.',
  },
  {
    id: 'dictu-5.1.2', bronId: DICTU, nummer: '5.1.2', sov: 'SOV-1', titel: 'Zeggen- en eigenaarschap',
    waarom: 'Toetst de factor van SOV-1 over waarborgen tegen een wijziging van zeggenschap.',
    factoren: ['Evaluating the assurances against change of control.'],
    leidendeVraag: 'Is de aanbieder volledig vrij van directe of indirecte controle door nietEuropese entiteiten, zowel formeel (stemrechten) als feitelijk (invloed via belangen of mechanismen)?',
    niveaus: {
      1: { naam: 'Volledige non-EU zeggenschap', citaten: ['Niet-EU entiteit heeft doorslaggevende controle.'] },
      2: { naam: 'Blokkerende non-EU invloed', citaten: ['Niet-EU partij bezit blokkerend minderheidsbelang of vergelijkbare rechten.'] },
      3: { naam: 'Gedeelde zeggenschap EU/non-EU', citaten: ['Controle gedeeld tussen EU en niet-EU entiteiten.'] },
      4: { naam: 'Overwegend EU-zeggenschap', citaten: ['Meerderheid stemrechten in EU-handen, beperkte externe invloed.'] },
      5: { naam: 'Volledige EU-zeggenschap', citaten: ['Alle stemrechten en feitelijke invloed exclusief Europees.'] },
    },
    nooitKnockOut: 'dit criterium gaat over eigendom en stemrechten.',
    minimum: { 1: null, 2: 3, 3: 4, 4: 5 },
    anker: { 2: [gids(CEL.sov1_2a)], 4: [gids(CEL.sov1_4a)] },
    keuze: {
      2: 'SEAL-2: "An autonomous entity in its organization, but not in its technical choices". Regel n+1: niveau 3 (zeggenschap gedeeld tussen EU en niet-EU), als gunningscriterium.',
      4: 'SEAL-4: "Decision-making centres exclusively in the EU": niveau 5 (alle stemrechten en feitelijke invloed Europees), als gunningscriterium.',
    },
    bewijs: { tekst: 'Een concernschema met stemrechten, belangen en uiteindelijk belanghebbenden (UBO), met een verklaring van de inschrijver', sterkte: 3 },
    moment: 'inschrijving',
    vervolg: 'Bij een wijziging van zeggenschap: melding vooraf en herbeoordeling.',
    clausules: ['jurisdictie-3', 'zeggenschap', 'ketenafhankelijkheid-laag', 'bijlage-e'],
  },
  {
    id: 'dictu-5.3.4', bronId: DICTU, nummer: '5.3.4', sov: 'SOV-1', titel: 'Operationele omkeerbaarheid',
    waarom: 'Toetst de factor van SOV-1 dat de dienst veilig doorgaat als de leverancier stopt of zijn ondersteuning wegvalt: een derde kan hem overnemen.',
    factoren: ['Ability to sustain secure operations against requests to cease or suspend the service, or if vendor support is withdrawn or disrupted.'],
    leidendeVraag: 'Kan een derde partij de dienst overnemen bij uitval van de aanbieder of beëindiging van het contract, op basis van de beschikbare documentatie en ontwerp?',
    niveaus: {
      1: { naam: 'Geen omkeerbaarheid', citaten: ['De dienst is niet overdraagbaar; continuïteit bij uitval van de aanbieder is niet gegarandeerd.'] },
      2: { naam: 'Beperkte omkeerbaarheid', citaten: ['Documentatie is beperkt aanwezig, maar overdracht aan een derde partij is complex en niet volledig mogelijk.'] },
      3: { naam: 'Contractuele omkeerbaarheid', citaten: ['De dienst is grotendeels overdraagbaar; documentatie en ontwerp zijn hoogover beschikbaar, om een derde partij in staat te stellen de dienst op termijn zelfstandig te exploiteren.'] },
      4: { naam: 'Actieve omkeerbaarheid', citaten: ['De dienst is volledig overdraagbaar; documentatie en ontwerp zijn voldoende gedetailleerd om een derde partij in staat te stellen de dienst zelfstandig te exploiteren.'] },
      5: { naam: 'Volledige operationele omkeerbaarheid', citaten: ['De dienst is volledig overdraagbaar; documentatie en ontwerp zijn voldoende gedetailleerd en getest om een derde partij in staat te stellen de dienst zelfstandig te exploiteren.'] },
    },
    minimum: { 1: null, 2: 3, 3: 4, 4: 5 },
    anker: { 2: [gids(CEL.sov1_2b)], 3: [gids(CEL.sov1_3b)] },
    keuze: {
      2: 'SEAL-2: de dienst gaat door, ook zonder updates van de technologieleverancier. Regel n+1: niveau 3 (grotendeels overdraagbaar).',
      3: 'SEAL-3: "Complete guarantee of operations continuity": niveau 4 (volledig overdraagbaar).',
    },
    bewijs: { tekst: 'Een exitplan met de documentatie en het ontwerp die een derde nodig heeft om de dienst over te nemen (bijlage F)', sterkte: 3 },
    bewijsPerNiveau: { 5: { tekst: 'Het verslag van een geteste overname of proefmigratie door een derde partij, plus het exitplan (bijlage F)', sterkte: 4 } },
    moment: 'verificatie vóór definitieve gunning',
    vervolg: 'Jaarlijks tijdens de uitvoering: exitplan bijgewerkt; op niveau 5 ook opnieuw getest.',
    clausules: ['exitplan-1', 'exitplan-3', 'bijlage-f', 'exit-portabiliteit', 'ict-escrow', 'sanctiebestendigheid'],
    spanning: 'In de selectie voor het zaaksysteem valt exitplan-3 af op R-OMVANG; alleen het sjabloon bijlage-f blijft, terwijl zeggenschap en sanctiebestendigheid naar het exitplan verwijzen.',
  },
  {
    id: 'csf-roadmap', bronId: GIDS, sov: 'SOV-1', titel: 'Inzage in de roadmap',
    waarom: 'De CSF-tabel noemt bij SOV-1 op SEAL-3 toegang tot de roadmap en op SEAL-4 voorrang voor Europese klanten; het DICTU-instrument heeft daar geen criterium voor.',
    factoren: [],
    niveaus: {
      3: { naam: 'Toegang tot de roadmap', citaten: ['Access to the roadmap.'] },
      4: { naam: 'Voorrang voor Europese klanten bij keuzes in de roadmap', citaten: [CEL.sov1_4b] },
    },
    herkomst: [4],
    minimum: { 1: null, 2: null, 3: 3, 4: 4 },
    anker: { 3: [gids(CEL.sov1_3)], 4: [gids(CEL.sov1_4b)] },
    keuze: { 4: 'SEAL-4 vraagt "Priority European customers in roadmap arbitrations": voorrang op grond van Europese herkomst (van klanten) en nauwelijks toetsbaar. Daarom nooit minimum: het minimum blijft niveau 3 (toegang tot de roadmap), niveau 4 telt alleen in de gunning.' },
    eisTekst: (vorm, k) => {
      const basis = 'De leverancier geeft de opdrachtgever inzage in de roadmap van de dienst (geplande wijzigingen en het einde van ondersteuning van onderdelen) en houdt die bij';
      const tekst = k >= 4 ? `${basis}, en geeft Europese klanten, onder wie de opdrachtgever, voorrang bij keuzes in die roadmap.` : `${basis}.`;
      return naarVorm(vorm, tekst, 'Een inschrijving die dit niet toezegt, wordt uitgesloten.');
    },
    letOp: 'Voorrang voor Europese klanten bij keuzes in de roadmap (niveau 4) is moeilijk toetsbaar en een voorkeur op herkomst; het telt alleen in de gunning.',
    bewijs: { tekst: 'Het roadmapdocument bij de inschrijving en de toezegging in de overeenkomst dat de opdrachtgever inzage houdt', sterkte: 3 },
    bewijsPerNiveau: { 4: { tekst: 'Het roadmapdocument en de toezegging van inzage (niveau 3), plus een beschreven procedure waarmee Europese klanten, onder wie de opdrachtgever, voorrang krijgen bij keuzes in de roadmap, met voorbeelden van zulke keuzes', sterkte: 3 } },
    moment: 'inschrijving',
    vervolg: 'Jaarlijks tijdens de uitvoering: roadmapsessie.',
    clausules: [],
  },

  // =========================================================================================== SOV-2
  {
    id: 'csf-eu-recht', bronId: CSF, sov: 'SOV-2', titel: 'Toepasselijk en afdwingbaar EU-recht',
    waarom: 'De SEAL-definities zelf beginnen bij het recht dat geldt: SEAL-1 "EU law formally applies", vanaf SEAL-2 "applicable and enforceable".',
    factoren: [],
    niveaus: {
      1: { naam: 'EU-recht formeel van toepassing', citaten: ['EU law formally applies'], voorwaarde: EU_RECHT[1] },
      2: { naam: 'EU-recht van toepassing en afdwingbaar', citaten: ['EU law applicable and enforceable'], voorwaarde: EU_RECHT[2] },
    },
    minimum: { 1: 1, 2: 2, 3: 2, 4: 2 },
    anker: {
      1: [{ bronId: CSF, citaat: CSF_SEAL[1] }],
      2: [{ bronId: CSF, citaat: CSF_SEAL[2] }],
      3: [{ bronId: CSF, citaat: CSF_SEAL[3] }],
      4: [{ bronId: CSF, citaat: CSF_SEAL[4] }],
    },
    keuze: { 1: 'Het CSF geeft voor SEAL-1 alleen deze definitie; daarom op SEAL-1 alleen deze eis.' },
    lezing: '"Enforceable" maken wij concreet als: geschillen gaan naar een rechter of arbiter in een lidstaat. Welk recht en welke rechter (bijvoorbeeld Nederlands recht en de Nederlandse rechter, zoals in ARBIT en GIBIT) is een losse contractbepaling, geen SEAL-eis: een Nederland-niveau is nooit minimum.',
    letOp: 'Nederlands recht en de Nederlandse rechter zijn geen SEAL-eis meer: dat regelt de contractbepaling over toepasselijk recht en geschillen (ARBIT/GIBIT). De SEAL-eis vraagt alleen het recht van een lidstaat, afdwingbaar in de EU.',
    eisTekst: (vorm, k) => (vorm === 'minimumeis'
      ? `${EU_RECHT_ZIN[k]} Een inschrijving die dat niet aanvaardt, wordt uitgesloten.`
      : `Punten in de gunning (volgens de schaal bij deze eis) als de inschrijver met bewijs aantoont dat ${EU_RECHT[k]}. Elk hoger niveau van de schaal geeft een punt meer. Zonder bewijs: 0 punten, geen uitsluiting.`),
    // De toets toetst precies wat de eis vraagt: op niveau 1 alleen het recht, op niveau 2 ook het forum.
    toetsTekst: (vorm, k) => (vorm === 'minimumeis'
      ? (k >= 2
        ? 'Voldoet als de inschrijver zonder voorbehoud aanvaardt dat het recht van een lidstaat van de EU van toepassing is en dat geschillen naar een rechter of arbiter in een lidstaat gaan (“EU law applicable and enforceable”). Voldoet niet als de inschrijver het recht van een land buiten de EU wil, of een rechter of arbiter buiten de EU.'
        : 'Voldoet als de inschrijver zonder voorbehoud aanvaardt dat het recht van een lidstaat van de EU van toepassing is (“EU law formally applies”). Voldoet niet als de inschrijver het recht van een land buiten de EU wil. Waar geschillen worden beslecht, toetst deze eis op dit niveau niet.')
      : null),
    bewijs: { tekst: 'Aanvaarding van de conceptovereenkomst zonder voorbehoud bij de inschrijving', sterkte: 2 },
    moment: 'inschrijving',
    vervolg: null,
    clausules: ['voorwaarden'],
  },
  {
    id: 'dictu-5.1.3', bronId: DICTU, nummer: '5.1.3', sov: 'SOV-2', titel: 'Toepasselijk recht (extraterritoriale wetgeving)',
    waarom: 'Toetst de factor van SOV-2 over blootstelling aan niet-EU-wetten met werking over de grens.',
    factoren: ['Degree of exposure to non-EU laws with cross-border reach (e.g., US CLOUD Act, Chinese Cybersecurity Law).'],
    leidendeVraag: 'Is de aanbieder juridisch en structureel beschermd tegen de extraterritoriale werking van niet-Europese wetgeving, zoals de Amerikaanse CLOUD Act of FISA 702?',
    niveaus: {
      // DICTU geeft bij niveau 1 en 5 alleen de naam (geen citaat, dus citaten leeg); de naam zegt dat erbij.
      1: { naam: `Non-EU rechtsmacht (${DICTU_ALLEEN_NAAM})`, citaten: [] },
      // De toets citeert de beschrijving van het criterium.
      5: { naam: `EU rechtsmacht (${DICTU_ALLEEN_NAAM})`, citaten: [], toets: [MAATSTAF_513], voorwaarde: AFSCHERMING_513 },
    },
    beschrijving: [MAATSTAF_513],
    minimum: { 1: null, 2: null, 3: 5, 4: 5 },
    anker: { 3: SOV2_3, 4: [gids(CEL.sov2_4)] },
    keuze: {
      3: 'SEAL-3 vraagt "Complete insulation guaranteeing the inapplicability of non-EU legislation". Het criterium kent alleen niveau 1 en 5: niveau 5.',
      4: 'SEAL-4 vraagt "Protection of international institutions against export control measures" en stapelt op SEAL-3 (volledige afscherming van niet-EU-wetgeving). Het criterium kent alleen niveau 1 en 5: niveau 5, zoals op SEAL-3.',
    },
    nietGevraagdReden: { 2: 'Criterium 5.1.3 kent alleen niveau 1 (niet-EU-rechtsmacht) en 5 (EU-rechtsmacht). SEAL-2 vraagt alleen "Limited exposure to export control-type measures", geen volledige afscherming. Op SEAL-2 dekken 5.2.3 en de eis over EU-recht dit.' },
    letOp: 'In de praktijk hangt dit af van de concernstructuur. Motiveer de proportionaliteit (Aanbestedingswet 1.10) en sta gelijkwaardige juridische en technische afscherming toe: het criterium vraagt bescherming, geen nationaliteit.',
    lezing: '"Geïsoleerd van … exportrestricties van niet-EU landen" maken wij in de toets concreet als maatregelen met een maatstaf: de analyse noemt welke exportrestricties van niet-EU-landen de dienst kunnen raken en met welke maatregelen de inschrijver de continuïteit dan borgt (zoals de strategie bij 5.4.3). Geen absolute eis dat exportrestricties de dienst nooit kunnen raken: dat kan geen inschrijver aantonen. Gelijkwaardige afscherming telt mee: een concern met een niet-EU-moeder kan voldoen met juridische en technische maatregelen die hetzelfde bereiken; welke maatregelen, kiest de inschrijver. Beide routes gelden ook voor de onderaannemers die de gegevens hosten of erbij kunnen (bijlage D). Zo is het geen eigendomstoets.',
    eisTekst: (vorm) => (vorm === 'minimumeis'
      ? `De inschrijver toont aan dat ${AFSCHERMING_513} (DICTU 5.1.3, niveau 5 “EU rechtsmacht”). Een inschrijving die dit niet aantoont, wordt uitgesloten.`
      : `Punten in de gunning (volgens de schaal bij deze eis) als de inschrijver met bewijs aantoont dat ${AFSCHERMING_513} (DICTU 5.1.3, niveau 5). Zonder bewijs: 0 punten, geen uitsluiting.`),
    toetsTekst: (vorm) => (vorm === 'minimumeis'
      ? `Voldoet als de juridische analyse en de soevereiniteitsverklaring samen twee dingen laten zien. (1) Toegang afdwingen: voor deze dienst kan geen niet-EU-wetgeving met extraterritoriale werking toegang tot de gegevens afdwingen. Twee routes volstaan: (a) het concern valt niet onder zulke wetgeving, of (b) een gelijkwaardige juridische en technische afscherming bereikt hetzelfde voor de dienst. Welke maatregelen de inschrijver voor route (b) kiest, is zijn keuze; voorbeelden die samen kunnen volstaan: sleutels alleen bij de klant (5.2.2 niveau 4 of 5), infrastructuur en control plane volledig in de EU (5.4.1 niveau 4), verzoeken melden en er niet aan voldoen (5.2.3 niveau 4), beheer door een aparte EU-entiteit zonder zeggenschap van het concern over de gegevens. De analyse beschrijft per maatregel wat die afschermt. Route (a) of (b) geldt ook voor elke onderaannemer die de gegevens host of erbij kan (bijlage D). (2) Exportrestricties: de analyse noemt welke exportrestricties van niet-EU-landen de dienst kunnen raken (bijvoorbeeld op hardware, software, updates of ondersteuning) en met welke maatregelen de inschrijver de continuïteit dan borgt (zoals de strategie bij 5.4.3). Maatstaf uit DICTU: “${MAATSTAF_513}” Een hoger niveau bestaat niet: het criterium kent alleen niveau 1 en 5. Voldoet niet als de analyse ontbreekt, als (1) of (2) open blijft, of als een onderaannemer uit bijlage D buiten beide routes valt.`
      : null),
    bewijs: { tekst: 'Een juridische analyse van een onafhankelijke advocaat over niet-EU-wetgeving met extraterritoriale werking en exportrestricties van niet-EU-landen: of het concern en de onderaannemers die de gegevens hosten of erbij kunnen (bijlage D) eronder vallen, en zo ja, welke juridische en technische maatregelen de dienst afschermen; welke exportrestricties de dienst kunnen raken en welke maatregelen de continuïteit borgen; plus de soevereiniteitsverklaring (bijlage E)', sterkte: 3 },
    moment: 'verificatie vóór definitieve gunning',
    vervolg: 'Jaarlijks en bij elke wijziging van zeggenschap: soevereiniteitsverklaring vernieuwd.',
    clausules: ['buitenlandse-bevelen', 'jurisdictie-2', 'jurisdictie-3', 'europese-jurisdictie-uitsluiting', 'dpf-onafhankelijk', 'bijlage-e'],
  },
  {
    id: 'dictu-5.2.3', bronId: DICTU, nummer: '5.2.3', sov: 'SOV-2', titel: 'Juridische toegangsbeveiliging',
    waarom: 'Toetst de factor van SOV-2 over juridische en contractuele kanalen waarlangs niet-EU-autoriteiten toegang tot gegevens kunnen afdwingen.',
    factoren: ['Existence of legal, contractual, or technical channels through which non-EU authorities could compel access to data or systems.'],
    leidendeVraag: 'Is de aanbieder contractueel verplicht om niet-Europese verzoeken tot datatoegang juridisch aan te vechten en de klant hierover te informeren?',
    niveaus: {
      1: { naam: 'Geen verplichting', citaten: ['Clouddienstverlener voldoet aan buitenlandse verzoeken zonder verzet.'] },
      2: { naam: 'Vrijwillige melding', citaten: ['Clouddienstverlener informeert klant vrijwillig en/of op aanvraag, maar vecht verzoeken niet aan.'] },
      // Toets alleen het positieve deel: "maar vecht verzoeken niet aan" is een beperking, geen voorwaarde.
      3: { naam: 'Contractuele melding', citaten: ['Clouddienstverlener meldt verplicht verzoeken, maar vecht verzoeken niet aan.'], toets: ['Clouddienstverlener meldt verplicht verzoeken'] },
      4: { naam: 'Actief juridisch verzet', citaten: ['Clouddienstverlener is verplicht verzoeken te melden en voldoet niet aan verzoek; probeert altijd door te verwijzen naar de klant.'] },
      5: { naam: 'Volledige juridische bescherming', citaten: ['Clouddienstverlener verplicht verzoeken te melden, voldoet niet aan verzoek en verwijst de zaak naar internationale juridische mechanismen zoals het MLAT (overeenkomst wederzijdse juridische bijstand).'] },
    },
    // Reikwijdte van de meldplicht, letterlijk uit de leidende vraag.
    definities: [{ bronId: DICTU, rol: 'reikwijdte (uit de leidende vraag)', citaat: 'niet-Europese verzoeken tot datatoegang' }],
    minimum: { 1: null, 2: 3, 3: 4, 4: 5 },
    anker: { 2: [gids(CEL.sov2_2)], 3: SOV2_3 },
    keuze: {
      2: 'SEAL-2 noemt "Isolation by creating separate entities. Limited exposure to export control-type measures." Het tweede deel gaat over exportcontrole; het eerste (afscherming via aparte entiteiten) past bij juridische toegang tot gegevens. Regel n+1: niveau 3 (verzoeken verplicht melden).',
      3: 'SEAL-3 vraagt volledige afscherming van niet-EU-wetgeving: niveau 4 (melden en niet voldoen, doorverwijzen naar de klant).',
    },
    lezing: 'De meldplicht geldt voor "niet-Europese verzoeken tot datatoegang" (leidende vraag): verzoeken van autoriteiten van buiten de EU om toegang tot de gegevens van de opdrachtgever. Een meldplicht met de uitzondering "melden, tenzij de wet het verbiedt" (een zwijgplicht of gag order) voldoet aan niveau 3 en hoger, als de leverancier toezegt te melden zodra het verbod vervalt en zulke verzoeken geaggregeerd in een transparantierapport opneemt: een contract kan buitenlands recht niet opzijzetten, en DICTU zegt hier niets over. Of niet-EU-wetgeving zo een verbod kan opleggen, toetst 5.1.3 (vanaf SEAL-3). Dit is onze lezing.',
    eisTekst: (vorm, k, n) => naarVorm(vorm, `De leverancier voldoet voor alle verzoeken van autoriteiten van buiten de EU om toegang tot de gegevens van de opdrachtgever (“niet-Europese verzoeken tot datatoegang”, leidende vraag DICTU) minimaal aan niveau ${k} (“${n.naam}”) van criterium 5.2.3 van het DICTU-toetsingsinstrument: “${n.citaten.join(' … ')}”`),
    bewijs: { tekst: 'De verplichting in de conceptovereenkomst voor alle “niet-Europese verzoeken tot datatoegang”, een beschreven procedure voor zulke verzoeken en het laatste transparantierapport als de inschrijver dat publiceert (een meldplicht met de uitzondering ‘tenzij de wet het verbiedt’ voldoet, als de melding volgt zodra dat verbod vervalt)', sterkte: 2 },
    moment: 'inschrijving',
    vervolg: 'Jaarlijks tijdens de uitvoering: transparantierapport met het aantal verzoeken en wat ermee gebeurde.',
    clausules: ['verzoeken', 'buitenlandse-bevelen'],
  },

  // =========================================================================================== SOV-3
  {
    id: 'dictu-5.2.1', bronId: DICTU, nummer: '5.2.1', sov: 'SOV-3', titel: 'Data residency',
    waarom: 'Toetst de factor "strict confinement of storage and processing" van SOV-3 met concrete niveaus voor data, back-ups, metadata en logs.',
    factoren: ['Strict confinement of storage and processing to European jurisdictions, with no fallback to third countries.'],
    leidendeVraag: 'Worden alle klantdata (incl. back-ups), uitsluitend opgeslagen en verwerkt binnen het Europese grondgebied (EU, EER, EFTA)?',
    niveaus: {
      1: { naam: 'Geen garantie EU-opslag', citaten: ['Geen enkele garantie dat data, back-ups, metadata of logs binnen de EU worden opgeslagen of verwerkt.'] },
      2: { naam: 'Gedeeltelijke EU-opslag', citaten: ['Hoofddata wordt in de EU opgeslagen, maar back-ups, metadata of logs kunnen buiten de EU staan of verwerkt worden. Overdracht van data is mogelijk buiten de EU.'] },
      3: { naam: 'EU-opslag met uitzonderingen', citaten: ['Hoofddata en back-ups worden binnen de EU opgeslagen, maar systeemgegenereerde data (zoals metadata en logs) kan buiten de EU worden opgeslagen of verwerkt. Overdracht van data voor analytics/training is mogelijk buiten de EU voor deze systeemdata.'], toets: ['Hoofddata en back-ups worden binnen de EU opgeslagen'] },
      4: { naam: 'EU-opslag en verwerking', citaten: ['Alle data, inclusief back-ups, metadata en logs, wordt fysiek en logisch binnen de EU opgeslagen en verwerkt. Geen enkele vorm van data transfer buiten de EU, ook niet voor analytics of training.'] },
      5: { naam: 'Lokaal/EU-opslag en verwerking', citaten: ['Alle data, inclusief back-ups, metadata en logs, wordt fysiek en logisch binnen de EU opgeslagen en verwerkt. Geen enkele vorm van data transfer buiten de EU, ook niet voor analytics of training. Ook zijn er opties om data naar keuze lokaal (bv. landelijk of on-premise) op te slaan.'] },
    },
    nationaal: [5],
    minimum: { 1: null, 2: 3, 3: 4, 4: 5 },
    anker: { 2: [gids(CEL.sov3_2)], 3: [gids(CEL.sov3_3)] },
    keuze: {
      2: 'SEAL-2 vraagt "data localization", maar over logs alleen "Logs available": niveau 3 (hoofddata en back-ups in de EU; logs mogen er nog buiten).',
      3: `SEAL-3 vraagt "Logs recorded in real time in the EU": niveau 4 (ook metadata en logs in de EU). ${TOEGANG_OP_AFSTAND}`,
      4: `De regel geeft niveau 5. Niveau 5 vraagt bovenop niveau 4 alleen "opties om data naar keuze lokaal (bv. landelijk of on-premise) op te slaan". In een Nederlands instrument betekent "landelijk" opslag in Nederland; on-premise is een functionele route, maar de bron geeft beide als voorbeeld van één niveau, zodat punten voor niveau 5 ook opslag in Nederland belonen. Daarom blijft niveau 5 een Nederland-niveau: het minimum blijft niveau 4, en niveau 5 geeft geen extra punt. ${TOEGANG_OP_AFSTAND}`,
    },
    lezing: 'De leidende vraag noemt "het Europese grondgebied (EU, EER, EFTA)", de niveaus zeggen "binnen de EU". Wij volgen de niveautekst (EU). Octavians locatie-2 vindt de EER genoeg tot en met SEAL-3; dat verschil ligt bij Octavian en de jurist (§9). Niveau 5 ("landelijk of on-premise") lezen wij als Nederland-niveau: nooit minimum en geen extra punt.',
    bewijs: { tekst: 'Een opgave van alle opslag- en verwerkingslocaties, ook van back-ups, metadata en logs, per datacenter en land (bijlage D)', sterkte: 3 },
    moment: 'inschrijving',
    vervolg: 'Jaarlijks tijdens de uitvoering: een auditrapport (bijvoorbeeld ISAE 3402 of gelijkwaardig) dat de locaties bevestigt.',
    clausules: ['locatie-1', 'locatie-2', 'locatie-4', 'dpf-onafhankelijk', 'bijlage-d'],
    spanning: 'Octavians locatie-2 (SEAL-2 en SEAL-3) noemt metadata en logs niet; onze eis vraagt op SEAL-3 (niveau 4) ook metadata en logs in de EU. Bij tegenspraak wint de SEAL-eis (voorrangsregel); voorstel aan Octavian: locatie-2 aanvullen.',
  },
  {
    id: 'dictu-5.2.2', bronId: DICTU, nummer: '5.2.2', sov: 'SOV-3', titel: 'Technische toegangsbeveiliging',
    waarom: 'Toetst de factor van SOV-3 dat alleen de klant, niet de aanbieder, cryptografische toegang tot de gegevens heeft.',
    factoren: ['Ensuring that only the customer, not the provider, has effective control over cryptographic access to their data.'],
    leidendeVraag: 'Zijn er aantoonbare technische maatregelen die ervoor zorgen dat ongecodeerde klantdata voor niemand toegankelijk is, inclusief de aanbieder zelf?',
    niveaus: {
      1: { naam: 'Geen technische bescherming', citaten: ['Clouddienstverlener heeft volledige toegang tot data; geen encryptie of sleutelbeheer door klant.'] },
      2: { naam: 'Basisversleuteling (Platform Managed Keys)', citaten: ['Data is versleuteld, maar clouddienstverlener beheert alle sleutels en kan toegang verkrijgen.'] },
      3: { naam: 'Gedeeld sleutelbeheer (BYOK/CMK)', citaten: ['Klant levert of beheert sleutels (Bring Your Own Key/Customer Managed Key), maar clouddienstverlener kan rechten aanpassen of toegang verkrijgen via het cloudplatform.'], toets: ['Klant levert of beheert sleutels (Bring Your Own Key/Customer Managed Key)'] },
      4: { naam: 'Klantdominantie sleutelbeheer (External Key Management/Managed HSM)', citaten: ['Sleutelbeheer volledig onder controle van klant via externe HSM of Cloud HSM; clouddienstverlener heeft geen of zeer beperkte toegang tot sleutelbeheer.'] },
      5: { naam: 'Volledige cryptografische isolatie (HYOK + Confidential Computing)', citaten: ['Klant houdt eigen sleutels (Hold Your Own Key) en data blijft cryptografisch geïsoleerd, zelfs tijdens verwerking; clouddienstverlener heeft op geen enkel moment toegang tot ongecodeerde data.'] },
    },
    minimum: { 1: null, 2: 3, 3: 4, 4: 5 },
    anker: { 2: [gids(CEL.sov3_2)] },
    keuze: {
      2: 'SEAL-2 noemt "encryption control" bij "full control of the data". Regel n+1: niveau 3 (klant levert of beheert de sleutels). Spanning: "full control" past slecht bij niveau 3, waar de clouddienstverlener nog rechten kan aanpassen of toegang kan verkrijgen; niveau 4 (externe HSM) past beter, maar is voor SaaS vaak niet haalbaar. De ambtenaar kan met een reden ophogen.',
    },
    letOp: 'Het minimum (niveau 3, klant levert of beheert de sleutels, vanaf SEAL-2) sluit mogelijk veel SaaS-leveranciers uit: toets vóór publicatie met een marktconsultatie of dit proportioneel is (Aanbestedingswet 1.10).',
    bewijs: { tekst: 'Een beschrijving van versleuteling en sleutelbeheer: wie sleutels maakt, bewaart en kan gebruiken, met een architectuurschema', sterkte: 3 },
    bewijsPerNiveau: {
      4: { tekst: 'Een demonstratie vóór definitieve gunning dat de leverancier zonder sleutel van de klant niet bij de gegevens kan, plus de beschrijving van het sleutelbeheer', sterkte: 4 },
      5: { tekst: 'Een demonstratie vóór definitieve gunning dat de gegevens ook tijdens verwerking versleuteld blijven en de leverancier geen toegang heeft, plus de beschrijving van het sleutelbeheer', sterkte: 4 },
    },
    moment: 'verificatie vóór definitieve gunning',
    vervolg: 'Jaarlijks tijdens de uitvoering: controle van het sleutelbeheer bij de audit.',
    clausules: ['versleuteling-1', 'versleuteling-2', 'versleuteling-3', 'buitenlandse-bevelen'],
    spanning: 'De bibliotheek kent geen eis op HSM of HYOK (niveau 4 en 5); onze eis vraagt die vanaf SEAL-3.',
  },
  {
    id: 'csf-logs', bronId: GIDS, sov: 'SOV-3', titel: 'Logbestanden',
    waarom: 'De CSF-tabel noemt bij SOV-3 op elk niveau iets over logs (beschikbaar, realtime in de EU, onveranderlijk); het DICTU-instrument heeft daar geen apart criterium voor.',
    factoren: [FACTOR_SOV3_ZICHT],
    niveaus: {
      2: { naam: 'Logs beschikbaar voor de opdrachtgever', citaten: ['Logs available.'], toets: [{ bronId: CSF, citaat: 'Visibility into when, where, and by whom data is accessed' }] },
      3: { naam: 'Logs in realtime vastgelegd in de EU', citaten: ['Logs recorded in real time in the EU.'], toets: [{ bronId: CSF, citaat: 'Visibility into when, where, and by whom data is accessed' }, 'Logs recorded in real time in the EU.'] },
      4: { naam: 'Onveranderlijke logs', citaten: ['Immutability of logs'], toets: [{ bronId: CSF, citaat: 'Visibility into when, where, and by whom data is accessed' }, 'Logs recorded in real time in the EU.', 'Immutability of logs'] },
      5: { naam: 'Audits op de logs door Europese teams', citaten: ['audits carried out by European teams'] },
    },
    herkomst: [5],
    minimum: { 1: null, 2: 2, 3: 3, 4: 4 },
    anker: { 2: [gids(CEL.sov3_2)], 3: [gids(CEL.sov3_3)], 4: [gids(CEL.sov3_4)] },
    keuze: { 4: 'De cel bij SEAL-4 noemt twee dingen: "Immutability of logs" (niveau 4, minimum) en "audits carried out by European teams". Dat laatste is een eis aan de herkomst van het auditteam; wij zetten het als niveau 5, dat alleen in de gunning telt.' },
    lezing: '"European teams" lezen wij als: audits vanuit de EU. Dat gaat over de herkomst van het auditteam en is daarom nooit minimum (niveau 5).',
    eisTekst: (vorm, k) => {
      const delen = ['De opdrachtgever kan de logbestanden van de dienst inzien: wie wanneer en vanaf waar toegang had tot de gegevens'];
      if (k >= 3) delen.push('de logbestanden worden in realtime vastgelegd en opgeslagen in de EU');
      if (k >= 4) delen.push('ze zijn onveranderlijk (niet achteraf te wijzigen of te wissen)');
      if (k >= 5) delen.push('audits op de logs worden uitgevoerd vanuit de EU');
      return naarVorm(vorm, `${delen.join('; ')}.`);
    },
    bewijs: { tekst: 'Een demonstratie van de logtoegang voor de opdrachtgever en een beschrijving van wat wordt gelogd en waar', sterkte: 4 },
    bewijsPerNiveau: {
      3: { tekst: `${LOGPLAATS}, plus een demonstratie van de logtoegang`, sterkte: 4 },
      4: { tekst: `Een auditrapport van ${AUDITOR} dat de onveranderlijkheid van de logs bevestigt, plus ${LOGPLAATS.replace(/^E/, 'e')} en een demonstratie van de logtoegang`, sterkte: 5 },
      5: { tekst: `Een auditrapport van ${AUDITOR} dat de onveranderlijkheid van de logs bevestigt (niveau 4) en de plaats vermeldt van waaruit het auditteam werkte, plus ${LOGPLAATS.replace(/^E/, 'e')} en een demonstratie van de logtoegang`, sterkte: 5 },
    },
    openPlekken: Object.fromEntries([2, 3, 4, 5].map((k) => [k, [
      { label: 'bewaartermijn van de logbestanden', soort: 'meetwaarde', grootheid: null, toelichting: 'Het CSF noemt geen bewaartermijn. De meetregels hebben er nog geen grootheid voor; de inkoper vult de termijn in.' },
      ...(k >= 3 ? [{ label: 'maximale vertraging tussen gebeurtenis en vastlegging ("real time")', soort: 'meetwaarde', grootheid: null, toelichting: 'Het CSF zegt "in real time" zonder getal. De inkoper vult de maximale vertraging in (bijvoorbeeld in seconden).' }] : []),
    ]])),
    moment: 'verificatie vóór definitieve gunning',
    vervolg: 'Jaarlijks tijdens de uitvoering: steekproef op de logbestanden.',
    clausules: ['locatie-4', 'audit-4'],
  },
  {
    id: 'csf-verwijdering', bronId: GIDS, sov: 'SOV-3', titel: 'Gegarandeerde verwijdering',
    waarom: 'De CSF-tabel noemt bij SOV-3 op SEAL-2 een "deletion guarantee"; de factor vraagt onomkeerbare verwijdering met verifieerbaar bewijs.',
    factoren: [FACTOR_SOV3_ZICHT],
    niveaus: { 2: { naam: 'Garantie op verwijdering van gegevens', citaten: ['deletion guarantee'], toets: [{ bronId: CSF, citaat: 'mechanisms guaranteeing irreversible removal of data, with verifiable evidence.' }] } },
    minimum: { 1: null, 2: 2, 3: 2, 4: 2 },
    anker: { 2: [gids(CEL.sov3_2)] },
    lezing: 'Bij de inschrijving een toezegging met een beschreven methode; het vernietigingsrapport bestaat pas bij exit en is daarom een uitvoeringsvoorwaarde (Aanbestedingswet 2.80), geen bewijs bij de inschrijving. "Tussentijds op verzoek" en "ook uit back-ups" staan niet in het CSF en zijn uit de eis gehaald; vernietiging op eerste verzoek regelt GIBIT artikel 22.8 als contractbepaling.',
    definities: [{ bronId: GIBIT, rol: 'contractbepaling (GIBIT 22.8)', citaat: 'Leverancier zal op eerste verzoek van Opdrachtgever overgaan tot vernietiging van de Data (tegen afgifte van een verklaring van vernietiging)' }],
    eisTekst: (vorm) => naarVorm(vorm,
      'De inschrijver zegt toe dat de leverancier bij het einde van de overeenkomst alle gegevens van de opdrachtgever onomkeerbaar verwijdert binnen de termijn die de opdrachtgever vaststelt, met verifieerbaar bewijs, en beschrijft in de inschrijving de methode van verwijderen en van dat bewijs.',
      'Een inschrijving zonder die toezegging en beschrijving wordt uitgesloten.'),
    toetsTekst: (vorm) => (vorm === 'minimumeis'
      ? 'Voldoet als de inschrijving de toezegging bevat en de methode van verwijderen en van het bewijs beschrijft, passend bij “mechanisms guaranteeing irreversible removal of data, with verifiable evidence.” Voldoet niet als de toezegging of de beschrijving ontbreekt. Het vernietigingsrapport zelf volgt bij exit (uitvoeringsvoorwaarde).'
      : null),
    bewijs: { tekst: 'De toezegging in de conceptovereenkomst plus een beschrijving van de methode van verwijderen en van het bewijs daarvan', sterkte: 2 },
    moment: 'inschrijving',
    vervolg: 'Bij exit, als uitvoeringsvoorwaarde (Aanbestedingswet 2.80): een vernietigingsrapport met methode, datum en reikwijdte, binnen de afgesproken termijn.',
    openPlekken: { 2: [{ label: 'termijn voor verwijdering na het einde van de overeenkomst', soort: 'meetwaarde', grootheid: 'vernietigingstermijn', toelichting: 'Het CSF noemt geen termijn. De waarde komt via de meetbaar-stroom (grootheid vernietigingstermijn) of van de inkoper.' }] },
    clausules: ['vernietiging'],
  },
  {
    id: 'csf-ai', bronId: GIDS, sov: 'SOV-3', titel: 'AI ontworpen in de EU',
    waarom: 'De CSF-tabel noemt bij SOV-3 op SEAL-3 "EU design AI".',
    factoren: [],
    niveaus: { 3: { naam: 'AI ontworpen in de EU', citaten: [CEL.sov3_3] } },
    minimum: { 1: null, 2: null, 3: null, 4: null },
    anker: {},
    nietGevraagdReden: Object.fromEntries([1, 2, 3, 4].map((s) => [s, 'Dit geldt alleen als de dienst AI gebruikt. De invoer vraagt dat nog niet; de ambtenaar voegt de eis toe als de dienst AI bevat (CSF-tabel, SOV-3 bij SEAL-3: "EU design AI").'])),
    bewijs: { tekst: 'Een beschrijving van de AI-onderdelen: wie ze ontwierp en trainde, en waar', sterkte: 3 },
    moment: 'inschrijving',
    clausules: ['ict-ai-geen-training'],
  },

  // =========================================================================================== SOV-4
  {
    id: 'dictu-5.4.1', bronId: DICTU, nummer: '5.4.1', sov: 'SOV-4', titel: 'EU-infrastructuur en control plane',
    waarom: 'Toetst de factor van SOV-4 dat de operationele ondersteuning vanuit de EU komt en alleen onder EU-recht valt.',
    factoren: ['Assurance that operational support is delivered from within the EU and subject exclusively to EU legal frameworks'],
    leidendeVraag: 'Bevindt de volledige technische infrastructuur (datacenters, netwerk) en operatie ervan (control plane) zich fysiek binnen de EU/EER/EFTA?',
    niveaus: {
      1: { naam: 'Volledige non-EU operatie', citaten: ['De fysieke infrastructuur (datacenters, netwerk) en control plane bevinden zich volledig buiten de EU en worden volledig beheerd door nietEuropese partijen.'] },
      2: { naam: 'EU-infra en non-EU control plane', citaten: ['De fysieke infrastructuur (datacenters, netwerk) zijn in de EU, maar de control plane wordt extern beheerd en bevindt zich buiten de EU.'] },
      3: { naam: 'EU-infra en control plane', citaten: ['De fysieke infrastructuur (datacenters, netwerk) en control plane zijn in de EU, maar de control plane wordt (deels) extern beheerd.'], toets: ['De fysieke infrastructuur (datacenters, netwerk) en control plane zijn in de EU'] },
      4: { naam: 'Volledige EU-operatie', citaten: ['De fysieke infrastructuur (datacenters, netwerk) en de control plane zijn gegarandeerd volledig in de EU.'] },
      5: { naam: 'Volledige EU-operatie gegarandeerd', citaten: ['De fysieke infrastructuur (datacenters, netwerk) en de control plane zijn gegarandeerd volledig in de EU.', 'Wordt periodiek geaudit door een erkende EU-partner.'] },
    },
    herkomst: [5],
    minimum: { 1: null, 2: 3, 3: 4, 4: 5 },
    anker: { 2: [gids(CEL.sov4_2)], 3: [gids(CEL.sov4_3b)], 4: [...SOV4_4] },
    keuze: {
      2: 'SEAL-2: "Operations carried out and documented locally". Regel n+1: niveau 3 (infrastructuur en control plane in de EU; beheer mag deels extern).',
      3: 'SEAL-3: "Processes are designed and documented locally": niveau 4 (gegarandeerd volledig in de EU).',
      4: 'SEAL-4: "Complete European autonomy" geeft niveau 5 (ook periodiek geaudit), maar niveau 5 vraagt een "erkende EU-partner" als auditor: een eis aan de herkomst van de auditor. Minimum niveau 4; niveau 5 telt in de gunning.',
    },
    letOp: 'Een minimum vanaf niveau 3 (infrastructuur en control plane in de EU; niveau 3 op SEAL-2, niveau 4 op SEAL-3 en 4) sluit mogelijk veel SaaS-leveranciers uit: toets vóór publicatie met een marktconsultatie of dit proportioneel is (Aanbestedingswet 1.10).',
    bewijs: { tekst: 'Een opgave van datacenters en netwerk, en van de locatie en beheerder van de control plane (bijlage D)', sterkte: 3 },
    bewijsPerNiveau: { 5: { tekst: `Een auditrapport van ${AUDITOR} dat infrastructuur en control plane volledig in de EU bevestigt, plus de opgave (bijlage D)`, sterkte: 5 } },
    moment: 'inschrijving',
    vervolg: 'Jaarlijks tijdens de uitvoering: audit of verklaring die de locaties bevestigt.',
    clausules: ['locatie-2', 'locatie-4', 'personeel', 'audit-4', 'bijlage-e'],
  },
  {
    id: 'dictu-5.4.2', bronId: DICTU, nummer: '5.4.2', sov: 'SOV-4', titel: 'Exclusief Europees personeel',
    waarom: 'Toetst de factor van SOV-4 dat EU-operators de dienst kunnen beheren zonder betrokkenheid van niet-EU-leveranciers.',
    factoren: ['Capacity for EU operators to manage, maintain, and support the technology without requiring non-EU vendor involvement'],
    leidendeVraag: 'Worden alle beheerwerkzaamheden met privileged access uitgevoerd door personeel dat burger en ingezetene is van de EU/EER/EFTA, in dienst is bij een Europese entiteit en zijn werkzaamheden fysiek vanuit Europa verricht?',
    niveaus: {
      1: { naam: 'Geen controle personeel', citaten: ['Beheerwerkzaamheden met privileged access worden volledig uitgevoerd door non-EU personeel, buiten Europa uitgevoerd, en zijn in dienst van een non-EU organisatie.'] },
      2: { naam: 'Beperkte controle personeel', citaten: ['Beheerwerkzaamheden met privileged access worden deels uitgevoerd door non-EU personeel, buiten Europa uitgevoerd, maar zijn in dienst van een EU entiteit.'] },
      3: { naam: 'Controle personeel soevereine diensten', citaten: ['Voor soevereine diensten is 100% van het personeel met privileged acces tot service-infrastructuur en klantdata, ingezetenen en burger van de EU en fysiek werkzaam in Europa onder Europees entiteit.', 'Voor hoge uitzondering zoals kritieke specialistische ondersteuning kan een non-EU persoon worden ingeschakeld.'] },
      4: { naam: 'Volledige personele soevereiniteit beheer', citaten: ['100% van het personeel met privileged acces tot service-infrastructuur en klantdata zijn ingezetenen en burger van de EU en fysiek werkzaam in Europa, onder Europees entiteit.', 'Voor hoge uitzondering zoals kritieke specialistische ondersteuning kan een non-EU persoon worden ingeschakeld.'] },
      5: { naam: 'Volledige personele soevereiniteit beheer gegarandeerd', citaten: ['100% van het personeel met privileged acces tot service-infrastructuur en klantdata zijn ingezetenen van de EU en fysiek werkzaam in Europa, onder Europees entiteit. Wordt periodiek geaudit door erkende EU-partner, daarmee gegarandeerd.'] },
    },
    nooitKnockOut: 'dit criterium vraagt burgerschap en ingezetenschap van personeel.',
    herkomst: [5],
    eisTekst: (vorm, k, n) => `Punten in de gunning (volgens de schaal bij deze eis) als de inschrijver met bewijs aantoont dat de dienst minimaal voldoet aan niveau ${k} (“${n.naam}”) van criterium 5.4.2 van het DICTU-toetsingsinstrument: “${n.citaten.join(' … ')}” De beoordelaar kijkt per team met privileged access naar geaggregeerde aantallen medewerkers (geen gegevens per medewerker, AVG) per kenmerk: ingezetene van een lidstaat van de EU (wij lezen "ingezetene" als EU-ingezetene, niet alleen ingeschreven in de Nederlandse BRP), burger van een lidstaat, fysiek werkzaam in Europa, en in dienst van een Europese entiteit${k >= 5 ? '; op niveau 5 ook een periodieke audit' : ''}. Elk hoger niveau van de schaal geeft een punt meer. Zonder bewijs: 0 punten, geen uitsluiting.`,
    definities: [{ bronId: DICTU, rol: 'definitie in de bron (5.4.2)', citaat: 'Ingezetene betekent een natuurlijke persoon die duurzaam in Nederland verblijft en is ingeschreven in de Basisregistratie Personen (BRP), ongeacht nationaliteit.' }],
    lezing: 'DICTU definieert "ingezetene" als iemand die in Nederland woont en in de BRP staat, maar de niveautekst zegt "ingezetenen en burger van de EU". Die twee spreken elkaar tegen. Wij lezen het als EU-ingezetene; anders worden niveau 3 tot en met 5 een Nederland-niveau. Vraag voor de jurist (ONTWERP-SEAL-EISEN.md §9).',
    letOp: 'Tegenspraak in de bron: DICTU definieert "ingezetene" als ingeschreven in de Nederlandse BRP, de niveaus zeggen "ingezetenen van de EU". Wij lezen EU-ingezetene; de jurist beslist. Toegang op afstand van buiten de EU tot de gegevens geldt volgens de EDPB als doorgifte (niet in onze bronnen): waar 5.2.1 niveau 4 het minimum is (SEAL-3 en 4), is dat de knock-out en gaat die voor; 5.4.2 (personeel) geeft alleen punten, en een uitzondering voor niet-EU-personeel bij 5.4.2 moet binnen 5.2.1 passen.',
    minimum: { 1: null, 2: 2, 3: 3, 4: 5 },
    anker: { 2: [gids(CEL.sov4_2)], 3: [gids(CEL.sov4_3a)], 4: [...SOV4_4] },
    keuze: {
      2: 'SEAL-2 zegt "Expertise from outside the EU may be necessary": niveau 2 (deels niet-EU-personeel), lager dan de regel n+1.',
      3: 'SEAL-3 vraagt "Availability of expertise in Europe": niveau 3, lager dan de regel n+1.',
      4: 'SEAL-4 vraagt "Complete European autonomy, including security clearances": niveau 5.',
    },
    bewijs: { tekst: 'Een opgave per team met privileged access van de aantallen medewerkers naar woonplaats (in of buiten de EU), burgerschap (EU of niet), standplaats en werkgever, met de procedure voor uitzonderingen', sterkte: 3 },
    bewijsPerNiveau: { 5: { tekst: `Een auditrapport van ${AUDITOR} over de teams met privileged access, plus de opgave`, sterkte: 5 } },
    moment: 'inschrijving',
    vervolg: 'Jaarlijks tijdens de uitvoering: steekproef op de toegangsregistratie.',
    clausules: ['personeel', 'ws-ot-beveiliging', 'rijk-wiv'],
    spanning: 'Octavians clausule personeel (SEAL-3 en 4) vraagt beheer "uitsluitend vanuit de Europese Unie, door personeel dat in dienst is van een in de Europese Unie gevestigde onderneming". Het eerste deel gaat over de plaats van het werk; het tweede is een eis aan de vestiging van de werkgever en botst als knock-out met de regel dat vestiging nooit knock-out is. Bespreken met Octavian: de plaats kan blijven, de vestiging van de werkgever hooguit als gunningscriterium.',
  },
  {
    id: 'dictu-5.5.2', bronId: DICTU, nummer: '5.5.2', sov: 'SOV-4', titel: 'Capaciteit en vaardigheden',
    waarom: 'Toetst de factor van SOV-4 dat er in de EU mensen zijn met de kennis om de dienst te draaien en te onderhouden.',
    factoren: ['Existence of an EU-based talent pool with the expertise to operate and sustain the service.'],
    leidendeVraag: 'Beschikt de clouddienstverlener over voldoende capaciteit en de juiste vaardigheden om autonoom een soevereine cloudomgeving te bouwen, te beheren en door te ontwikkelen?',
    niveaus: {
      // In de tekstversie staat "nonEU" aan het eind van een regel: twee letterlijke stukken.
      1: { naam: 'Volledig afhankelijk non-EU', citaten: ['De clouddienstverlener beschikt enkel over interne nonEU capaciteit', 'of is compleet afhankelijk van externe non-EU capaciteit voor het bouwen, beheren en door ontwikkelen van een (soevereine) cloudomgeving.'] },
      // Toets alleen het positieve deel: "non-EU ondersteuning is nodig" is een beperking, geen voorwaarde.
      2: { naam: 'Beperkt EU-capaciteit, sterk afhankelijk non-EU', citaten: ['De clouddienstverlener beschikt beperkt over interne EU-capaciteit voor kritieke beheer. Structurele (externe) non-EU ondersteuning is nodig voor bouw en doorontwikkeling.'], toets: ['De clouddienstverlener beschikt beperkt over interne EU-capaciteit voor kritieke beheer.'] },
      3: { naam: 'Basis EU-capaciteit, deels afhankelijk non-EU', citaten: ['De clouddienstverlener beschikt over voldoende interne EU-capaciteit voor bouw en beheer. Structurele (externe) non-EU ondersteuning is nodig voor doorontwikkeling.'], toets: ['De clouddienstverlener beschikt over voldoende interne EU-capaciteit voor bouw en beheer.'] },
      4: { naam: 'Volwaardig EU cloudteam', citaten: ['De clouddienstverlener beschikt over voldoende interne EU-capaciteit voor bouw, beheer en doorontwikkeling.'] },
      5: { naam: 'Soevereine Cloud innovator EU met lokale (NL) ondersteuning', citaten: ['De clouddienstverlener beschikt over vooroplopende interne EU-capaciteit voor bouw, beheer en doorontwikkeling, met lokale (NL) capaciteit voor de bouw en het beheer.'] },
    },
    nooitKnockOut: 'dit criterium gaat over waar het personeel en de capaciteit van de leverancier zitten (in of buiten de EU), net als 5.4.2; het telt als gunningscriterium met drempel.',
    nationaal: [5],
    minimum: { 1: null, 2: 2, 3: 3, 4: 4 },
    anker: { 2: [gids(CEL.sov4_2)], 3: [gids(CEL.sov4_3a)], 4: [...SOV4_4] },
    keuze: {
      2: 'SEAL-2 zegt "Expertise from outside the EU may be necessary": drempel niveau 2, lager dan de regel n+1. Gunningscriterium: het gaat over waar de capaciteit zit, net als 5.4.2.',
      3: 'SEAL-3 vraagt "Availability of expertise in Europe": drempel niveau 3 (bouw en beheer in de EU; voor doorontwikkeling mag niet-EU-hulp). Gunningscriterium, net als 5.4.2.',
      4: 'SEAL-4 vraagt "Complete European autonomy": drempel niveau 4. Gunningscriterium, net als 5.4.2. Niveau 5 vraagt capaciteit in Nederland en geeft geen extra punt.',
    },
    bewijs: { tekst: 'Een opgave van de eigen teams in de EU voor bouw, beheer en doorontwikkeling (aantal fte en rollen) en van de niet-EU-ondersteuning', sterkte: 3 },
    moment: 'inschrijving',
    vervolg: null,
    clausules: [],
    spanning: 'De bibliotheek heeft geen clausule over capaciteit en vaardigheden.',
  },

  // =========================================================================================== SOV-5
  {
    id: 'dictu-5.4.3', bronId: DICTU, nummer: '5.4.3', sov: 'SOV-5', titel: 'Supply chain resilience',
    waarom: 'Toetst de factor van SOV-5 over de mate van afhankelijkheid van niet-EU-leveranciers, faciliteiten en technologie.',
    factoren: ['Degree of reliance on non-EU vendors, facilities, or proprietary technologies'],
    leidendeVraag: 'Heeft de aanbieder een aantoonbare strategie om afhankelijkheid van nietEuropese hardware en software te minimaliseren?',
    niveaus: {
      1: { naam: 'Afwezig', citaten: ['Geen strategie beschreven hoe om te gaan met supply chain disruptie.'] },
      2: { naam: 'Ad-hoc', citaten: ['De clouddienstverlener beschikt over een initiële of gedeeltelijke strategie (datacenters/infrastructuur of diensten) om de afhankelijkheid van non-EU hardware en kritieke software te beperken en zo continuïteit van de dienstverlening te waarborgen in het geval van geopolitieke sancties of verstoringen in de supply chain.'] },
      // De zin loopt in de bron door na een paginagrens: twee letterlijke stukken.
      3: { naam: 'Herhaalbaar gedocumenteerd', citaten: ['De clouddienstverlener moet over een complete (datacenters, infrastructuur en diensten) gedocumenteerde strategie beschikken die herhaalbaar en auditeerbaar is om de afhankelijkheid van non-EU hardware en kritieke', 'software te beperken en zo de continuïteit van de dienstverlening te waarborgen in het geval van geopolitieke sancties of verstoringen in de supply chain.'] },
      4: { naam: 'Systematisch', citaten: ['De clouddienstverlener moet over een complete (datacenters, infrastructuur en diensten) gedocumenteerde strategie beschikken die regelmatig geaudit wordt door erkende Europese partij om de afhankelijkheid van non-EU hardware en kritieke software te beperken'] },
      5: { naam: 'Leidend', citaten: ['De clouddienstverlener moet over een complete (datacenters, infra en diensten) gedocumenteerde strategie beschikken die geaudit is om de afhankelijkheid van non-EU hardware en kritieke software te beperken en zo de continuïteit van de dienstverlening aantoonbaar te waarborgen voor een minimaal afgesproken termijn in het geval van geopolitieke sancties of verstoringen in de supply chain.'] },
    },
    herkomst: [4],
    minimum: { 1: null, 2: 2, 3: 4, 4: 5 },
    anker: { 2: [gids(CEL.sov5_2a)], 4: [gids(CEL.sov5_4a)] },
    keuze: {
      2: 'SEAL-2: "Majority of the supply chains are documented": een meerderheid, niet alles. Dat past bij niveau 2 (een gedeeltelijke strategie), lager dan de regel n+1; niveau 3 vraagt een complete gedocumenteerde strategie en telt in de gunning.',
      4: 'SEAL-4: "No dependence on non-EU suppliers": niveau 5 (geaudit, continuïteit voor een afgesproken termijn). Niveau 5 noemt geen herkomst van de auditor; niveau 4 wel ("erkende Europese partij") en telt daarom alleen in de gunning.',
    },
    openPlekken: { 5: [{ label: 'minimaal afgesproken termijn van continuïteit bij sancties of verstoringen', soort: 'meetwaarde', grootheid: 'overgangsperiode-sanctie', toelichting: 'De bron noemt "een minimaal afgesproken termijn" zonder getal. De waarde komt via de meetbaar-stroom (grootheid overgangsperiode bij sancties) of van de inkoper.' }] },
    bewijs: { tekst: 'De gedocumenteerde strategie (datacenters, infrastructuur en diensten) tegen afhankelijkheid van niet-EU-hardware en kritieke software', sterkte: 3 },
    bewijsPerNiveau: {
      4: { tekst: `De gedocumenteerde strategie plus een auditrapport van ${AUDITOR}`, sterkte: 5 },
      5: { tekst: `De gedocumenteerde strategie plus een auditrapport van ${AUDITOR}, met de afgesproken termijn van continuïteit`, sterkte: 5 },
    },
    moment: 'verificatie vóór definitieve gunning',
    vervolg: 'Jaarlijks tijdens de uitvoering: strategie bijgewerkt (en op niveau 4 en 5 geaudit).',
    clausules: ['sanctiebestendigheid', 'keten-3', 'keten-4', 'ketenafhankelijkheid-laag', 'subverwerkers-2'],
    spanning: 'In de selectie voor het zaaksysteem vallen keten-3 en ketenafhankelijkheid-laag af op R-OMVANG.',
  },
  {
    id: 'csf-keten-audit', bronId: GIDS, sov: 'SOV-5', titel: 'Auditbaarheid van leveranciers en onderaannemers',
    waarom: 'De CSF-tabel noemt bij SOV-5 op SEAL-2 dat kritieke leveranciers en onderaannemers te auditen zijn, en op SEAL-4 volledige auditbaarheid; de factor vraagt zicht op de hele keten met auditrechten.',
    factoren: ['Visibility into the entire supplier and sub-supplier chain, including audit rights.'],
    niveaus: {
      // In de tekstversie staat "audited." twee regels verder (kolommen lopen door elkaar): twee letterlijke stukken.
      2: { naam: 'Kritieke leveranciers en onderaannemers zijn te auditen', citaten: [CEL.sov5_2b, 'audited.'] },
      4: { naam: 'Alle leveranciers en onderaannemers zijn te auditen', citaten: [CEL.sov5_4b] },
    },
    minimum: { 1: null, 2: 2, 3: 2, 4: 4 },
    anker: { 2: SOV5_2B, 4: [gids(CEL.sov5_4b)] },
    eisTekst: (vorm, k) => {
      const wie = k >= 4 ? 'alle leveranciers en onderaannemers in de keten' : 'zijn kritieke leveranciers en onderaannemers';
      const tekst = `De inschrijver noemt ${wie} (bijlage D) en zorgt dat de opdrachtgever, of een auditor die zij aanwijst, hen kan auditen.`;
      return naarVorm(vorm, tekst, 'Een inschrijving die dit niet toezegt, wordt uitgesloten.');
    },
    bewijs: { tekst: 'De lijst van kritieke leveranciers en onderaannemers (bijlage D) en het auditrecht op hen in de overeenkomst, doorgezet naar die onderaannemers', sterkte: 2 },
    bewijsPerNiveau: { 4: { tekst: 'De lijst van alle leveranciers en onderaannemers in de keten (bijlage D) en het auditrecht op hen allemaal in de overeenkomst, doorgezet in de hele keten', sterkte: 2 } },
    moment: 'inschrijving',
    vervolg: 'Tijdens de uitvoering: audit op verzoek van de opdrachtgever.',
    clausules: ['subverwerkers-2', 'bijlage-d', 'combinatievorming', 'audit-2', 'audit-4'],
  },

  // =========================================================================================== SOV-6
  {
    id: 'dictu-5.3.1', bronId: DICTU, nummer: '5.3.1', sov: 'SOV-6', titel: 'Interoperabiliteit en portabiliteit',
    waarom: 'Toetst de factor van SOV-6 over gedocumenteerde, niet-propriëtaire koppelvlakken en breed gedragen standaarden.',
    factoren: [],
    leidendeVraag: 'Is de dienst gebouwd op open standaarden zodat het mogelijk is om van aanbieders te wisselen en/of gebruik te maken van meerdere aanbieders tegelijkertijd?',
    niveaus: {
      1: { naam: 'Volledige lock-in', citaten: ['Diensten zijn volledig proprietary; migratie van data en workloads is niet mogelijk zonder aanzienlijke inspanning of kosten. Geen portabiliteit en interoperabiliteit.'] },
      2: { naam: 'Gedeeltelijke openheid', citaten: ['Open standaarden worden toegepast, maar kerncomponenten zijn proprietary; migratie is beperkt mogelijk en vereist vaak extra inspanning; portabiliteit en interoperabiliteit zijn laag.'] },
      // Toets alleen het positieve deel: "maar niet alle …" en "maar niet volledig …" zijn beperkingen, geen voorwaarden.
      3: { naam: 'Open standaarden met beperkingen', citaten: ['Open standaarden worden veelvuldig gebruikt, maar niet alle componenten voldoen eraan of maken gebruik van weinig gangbare standaarden; portabiliteit en interoperabiliteit zijn deels beperkt.'], toets: ['Open standaarden worden veelvuldig gebruikt'] },
      4: { naam: 'Alle diensten gebaseerd op open standaarden', citaten: ['Alle componenten gebruiken open standaarden, maar niet altijd de meest gangbare varianten. Portabiliteit en interoperabiliteit zijn hoog, maar niet volledig geoptimaliseerd.'], toets: ['Alle componenten gebruiken open standaarden', 'Portabiliteit en interoperabiliteit zijn hoog'] },
      5: { naam: 'Alle diensten gebaseerd op meest gebruikte open standaarden', citaten: ['Alle componenten gebruiken de meest gangbare en breed geaccepteerde open standaarden. Portabiliteit en interoperabiliteit zijn gemaximaliseerd; migratie en integratie zijn eenvoudig en kostenefficiënt.'] },
    },
    minimum: { 1: null, 2: 3, 3: 4, 4: 5 },
    anker: { 2: [gids(CEL.sov6_2)], 3: [gids(CEL.sov6_3a)], 4: [gids(CEL.sov6_4)] },
    keuze: {
      2: 'SEAL-2: "The services are partially interoperable": niveau 3 (open standaarden veel gebruikt, interoperabiliteit deels beperkt).',
      3: 'SEAL-3: "European and public standards for core services": niveau 4 (alle componenten op open standaarden).',
      4: 'SEAL-4: "Full compliance: … public standard": niveau 5.',
    },
    letOp: 'Maak "open standaarden" en "gangbaar" meetbaar met de lijst "pas toe of leg uit" van het Forum Standaardisatie: noem per koppelvlak de standaard.',
    bewijs: { tekst: 'Een lijst van koppelvlakken en dataformaten met per koppelvlak de open standaard, getoetst aan de lijst "pas toe of leg uit" van het Forum Standaardisatie', sterkte: 3 },
    moment: 'inschrijving',
    vervolg: 'Bij exit: proefmigratie of exporttest.',
    clausules: ['ict-open-standaarden', 'exit-portabiliteit', 'dataoverdracht', 'ict-exit-data-act'],
  },
  {
    id: 'dictu-5.3.2', bronId: DICTU, nummer: '5.3.2', sov: 'SOV-6', titel: 'Open source',
    waarom: 'Toetst de factor van SOV-6 dat software onder open licenties beschikbaar is, met rechten om te auditen, aan te passen en te verspreiden.',
    factoren: [],
    leidendeVraag: 'Maakt de dienst gebruik van opensource software voor de kerncomponenten?',
    niveaus: {
      1: { naam: 'Proprietary', citaten: ['Onduidelijk of en waar opensource gebruikt wordt; migratie van workloads is niet mogelijk zonder aanzienlijke inspanning of Kosten.'] },
      2: { naam: 'Proprietary met opensource componenten', citaten: ['De dienst is hoofdzakelijk proprietary, maar bevat enkele opensource componenten; migratie van workloads blijft complex door afhankelijkheid proprietary kern componenten.'] },
      3: { naam: 'Opensource met beperkingen', citaten: ['Kerncomponenten van de dienst zijn deels gebouwd op opensource software, maar hebben unieke aanpassingen, enige in soort en/of gelinkt aan proprietary integraties.'], toets: ['Kerncomponenten van de dienst zijn deels gebouwd op opensource software'] },
      4: { naam: 'Volledig opensource', citaten: ['De dienst is volledig open source; workloads zijn eenvoudig te migreren. De gekozen opensource software heeft grote en actieve support communities.'] },
      5: { naam: 'Opensource evangelist', citaten: ['Clouddienstverlener is tevens grote bijdrager aan de ontwikkeling van (eigen in gebruik genomen) opensource software.'] },
    },
    minimum: { 1: null, 2: null, 3: 3, 4: 4 },
    anker: { 3: [gids(CEL.sov6_3c)], 4: [gids(CEL.sov6_4)] },
    keuze: {
      3: 'SEAL-3 vraagt "Open-source majority": niveau 3 (kerncomponenten deels open source), lager dan de regel n+1. "Predominance of European contributors" nemen we niet op: dat gaat over herkomst van mensen.',
      4: 'SEAL-4 vraagt "open source" bij "Full compliance": niveau 4. Niveau 5 (de leverancier draagt zelf bij) noemt het CSF niet.',
    },
    letOp: 'Niveau 3 (kerncomponenten deels open source, minimum op SEAL-3) haalt vrijwel elke SaaS-dienst. Niveau 4 (volledig open source, minimum op SEAL-4) sluit veel bestaande SaaS-aanbieders uit: toets dan vóór publicatie met een marktconsultatie of dit proportioneel is (Aanbestedingswet 1.10).',
    bewijs: { tekst: 'Een lijst van de kerncomponenten met de licentie per component (bijvoorbeeld een SBOM)', sterkte: 3 },
    bewijsPerNiveau: { 5: { tekst: 'De lijst van kerncomponenten met licenties (niveau 4), plus aantoonbare bijdragen van de leverancier aan die open-source-projecten (bijvoorbeeld bijdragen in de projectgeschiedenis of maintainerschap)', sterkte: 3 } },
    moment: 'inschrijving',
    vervolg: 'Jaarlijks tijdens de uitvoering: bijgewerkte lijst.',
    clausules: ['keten-4', 'ict-escrow'],
    spanning: 'In de bibliotheek vraagt alleen keten-4 (SEAL-4) open source.',
  },
  {
    id: 'dictu-5.3.3', bronId: DICTU, nummer: '5.3.3', sov: 'SOV-6', titel: 'Software transparantie',
    waarom: 'Toetst de factor van SOV-6 over inzicht in ontwerp en werking van de dienst (architectuur, datastromen, afhankelijkheden).',
    factoren: [],
    leidendeVraag: 'Is de broncode van alle kerntechnologie beschikbaar voor inspectie, bijvoorbeeld publiek of via een erkende derde partij (escrow)?',
    niveaus: {
      1: { naam: 'Geen transparantie', citaten: ['Kerntechnologie is volledig gesloten; geen inzage in design of broncode, werking en veiligheid zijn een "black box".'] },
      // Toets alleen het positieve deel: "Verifieerbaarheid is beperkt." is een beperking, geen voorwaarde.
      2: { naam: 'Beperkte transparantie', citaten: ['Kerntechnologie is deels inzichtelijk via beperkte documentatie. Enige toelichting broncode op werking en beveiliging. Verifieerbaarheid is beperkt.'], toets: ['Kerntechnologie is deels inzichtelijk via beperkte documentatie.', 'Enige toelichting broncode op werking en beveiliging.'] },
      3: { naam: 'Contractuele transparantie', citaten: ['Broncode is beschikbaar voor de klant of erkende Europese partij ter inspectie. Broncode verifieerbaar, maar software supply chain is beperkt verifieerbaar en traceerbaar.'] },
      4: { naam: 'Volledig transparant', citaten: ['Broncode is beschikbaar voor de klant of erkende Europese partij ter inspectie. Broncode en gehele software supply chain (zoals AI/algoritmen) is traceerbaar en verifieerbaar.'] },
      5: { naam: 'Volledig transparant en geaudit', citaten: ['Broncode is beschikbaar voor de klant of erkende Europese partij ter inspectie. Gehele software supply chain (zoals AI/algoritmen) is traceerbaar en verifieerbaar; alle software is reproduceerbaar en periodiek geaudit door onafhankelijke partijen.'] },
    },
    minimum: { 1: null, 2: null, 3: 2, 4: 4 },
    anker: { 3: [gids(CEL.sov6_3b)], 4: [gids(CEL.sov6_4)] },
    keuze: {
      3: 'SEAL-3 vraagt "Auditability of the architecture": dat is inzicht in de architectuur, geen inzage in de broncode. Minimum niveau 2 (kerntechnologie deels inzichtelijk via documentatie), met een architectuurbeschrijving als bewijs; niveau 3 (broncode ter inspectie) telt in de gunning.',
      4: 'SEAL-4 vraagt volledige openheid ("open source"): niveau 4. Niveau 5 (reproduceerbaar en periodiek geaudit) noemt het CSF niet.',
    },
    lezing: 'Niveau 3 tot en met 5 zeggen "beschikbaar voor de klant of erkende Europese partij ter inspectie". Inzage door de klant zelf volstaat, dus dit is geen eis aan de herkomst van een partij; de niveaus zijn daarom niet als herkomstniveau gemarkeerd.',
    bewijs: { tekst: 'Inspectierecht op de broncode voor de opdrachtgever zelf (inzage door de klant volstaat; een erkende Europese partij is niet nodig) of een escrowovereenkomst, met een beschrijving van architectuur en datastromen', sterkte: 3 },
    bewijsPerNiveau: {
      2: { tekst: 'Een beschrijving van de architectuur, de datastromen en de afhankelijkheden van de kerntechnologie, gedetailleerd genoeg om de architectuur te auditen (die eis komt uit het CSF-anker: “Auditability of the architecture.”), plus een toelichting op hoe de broncode werkt en beveiligd is', sterkte: 3 },
      4: { tekst: 'Inspectierecht op de broncode voor de opdrachtgever zelf (inzage door de klant volstaat) plus een overzicht van de hele software supply chain (bijvoorbeeld een SBOM met herkomst)', sterkte: 3 },
      5: { tekst: 'Inspectierecht op de broncode voor de opdrachtgever zelf (inzage door de klant volstaat) en het overzicht van de hele software supply chain (niveau 4), plus een auditrapport van een onafhankelijke partij dat de software reproduceerbaar is', sterkte: 5 },
    },
    moment: 'verificatie vóór definitieve gunning',
    vervolg: 'Jaarlijks tijdens de uitvoering: escrow-storting of inspectie bijgewerkt.',
    clausules: ['ict-escrow', 'keten-4'],
    spanning: 'Octavians ict-escrow geldt niet voor tendersoort ict-saas. Deze eis vraagt broncode-inzage pas op SEAL-4 als minimum; op SEAL-3 telt broncode-inzage (niveau 3) alleen in de gunning.',
  },

  // =========================================================================================== SOV-7
  {
    id: 'csf-eal', bronId: GIDS, sov: 'SOV-7', titel: 'Common Criteria-evaluatieniveau (EAL)',
    waarom: 'De CSF-tabel noemt bij SOV-7 per niveau een Common Criteria-evaluatieniveau; het DICTU-instrument heeft daar geen criterium voor.',
    factoren: ['Attainment of EU and internationally recognized certifications (e.g., ISO, ENISA schemes)'],
    niveaus: {
      2: { naam: 'Common Criteria EAL2 of gelijkwaardig', citaten: ['EAL2 level security.'] },
      3: { naam: 'Common Criteria EAL3 of gelijkwaardig (in de bron staat "ELA 3")', citaten: ['ELA 3.'] },
      4: { naam: 'Common Criteria EAL4 of hoger, of gelijkwaardig', citaten: ['EAL 4-5'] },
    },
    geenKnockOut: 'Common Criteria certificeert producten (een "target of evaluation"), geen SaaS-dienst als geheel. Een knock-out op een EAL-niveau is daarom op geen enkel SEAL-niveau proportioneel (Aanbestedingswet 1.10); het telt als gunningscriterium met een drempel.',
    minimum: { 1: null, 2: 2, 3: 3, 4: 4 },
    anker: { 2: [gids(CEL.sov7_2)], 3: [gids('ELA 3.', { kort: true })], 4: [gids(CEL.sov7_4)] },
    keuze: { 3: 'De bron zegt "ELA 3"; wij lezen dat als EAL3. Dat is een lezing, geen citaat.' },
    eisTekst: (vorm, k, n) => {
      const eal = { 2: 'EAL2', 3: 'EAL3', 4: 'EAL4' }[k];
      return vorm === 'minimumeis'
        ? `De inschrijver toont aan dat de onderdelen van de dienst die de gegevens verwerken en beveiligen, gecertificeerd zijn volgens Common Criteria (ISO/IEC 15408) op minimaal ${eal}, of met gelijkwaardig bewijs. Een inschrijving die dit niet aantoont, wordt uitgesloten.`
        : `Punten in de gunning (volgens de schaal bij deze eis) als de inschrijver met certificaat of gelijkwaardig bewijs aantoont dat de onderdelen van de dienst die de gegevens verwerken en beveiligen, gecertificeerd zijn volgens Common Criteria (ISO/IEC 15408) op minimaal ${eal}, of gelijkwaardig. Elk hoger niveau van de schaal geeft een punt meer. Zonder bewijs: 0 punten, geen uitsluiting.`;
    },
    letOp: 'Common Criteria certificeert producten, geen hele dienst. Kijk vóór publicatie of de markt dit kan bieden (marktconsultatie) en aanvaard gelijkwaardig bewijs (art. 2.78a).',
    bewijs: { tekst: 'Per onderdeel dat de gegevens verwerkt of beveiligt een geldig Common Criteria-certificaat (ISO/IEC 15408) met het niveau en de reikwijdte (target of evaluation), of gelijkwaardig bewijs, plus een overzicht welke onderdelen van de dienst het dekt', sterkte: 5 },
    moment: 'verificatie vóór definitieve gunning',
    vervolg: 'Jaarlijks tijdens de uitvoering: het certificaat is nog geldig.',
    clausules: ['beveiliging-1', 'bewijs-actueel'],
    spanning: 'De bibliotheek kent geen eis op Common Criteria of EAL; audit-2 en audit-4 noemen SOV-7 voor controle en audits.',
  },
  {
    id: 'dictu-5.5.1', bronId: DICTU, nummer: '5.5.1', sov: 'SOV-7', titel: 'Training, certificering en screening',
    waarom: 'Toetst bij SOV-7 dat personeel met toegang tot kritieke systemen aantoonbaar betrouwbaar en gekwalificeerd is, en dat dit te auditen is.',
    factoren: [],
    leidendeVraag: 'Is personeel met toegang tot kritieke systemen aantoonbaar gescreend, gecertificeerd en getraind?',
    niveaus: {
      1: { naam: 'Geen screening en training', citaten: ['Onbekend opleidingsniveau; geen screening.'] },
      2: { naam: 'Beperkte screening en training', citaten: ['Medewerkers zijn gescreend en getraind op eigen initiatief clouddienstverlener, maar niet gedocumenteerd of gepubliceerd.'] },
      3: { naam: 'Gedocumenteerde screening en training', citaten: ['Medewerkers zijn gescreend en getraind op eigen initiatief clouddienstverlener, gedocumenteerd en eventueel gepubliceerd.'] },
      4: { naam: 'Controleerbare screening en training', citaten: ['Medewerkers zijn gescreend en getraind op eigen initiatief clouddienstverlener, gedocumenteerd, gepubliceerd, en auditeerbaar door erkende Europese partij.'] },
      5: { naam: 'Gecontroleerde screening en training', citaten: ['Medewerkers zijn gescreend en getraind op eigen initiatief clouddienstverlener, gedocumenteerd, gepubliceerd, en wordt periodiek geaudit door erkende Europese partij.'] },
    },
    herkomst: [4, 5],
    minimum: { 1: null, 2: 3, 3: 4, 4: 5 },
    anker: { 2: [gids(CEL.sov7_2)] },
    keuze: { 2: 'SEAL-2 vraagt bij SOV-7 "audits allowed". Regel n+1: niveau 3 (screening en training gedocumenteerd).' },
    bewijs: { tekst: 'Een beschrijving van screening (bijvoorbeeld een VOG of gelijkwaardig) en training van medewerkers met toegang tot kritieke systemen, met de registratie', sterkte: 3 },
    bewijsPerNiveau: {
      4: { tekst: `De beschrijving en registratie, plus een toezegging dat ${AUDITOR} ze mag auditen`, sterkte: 2 },
      5: { tekst: `Een auditrapport van ${AUDITOR} over screening en training, plus de beschrijving en registratie`, sterkte: 5 },
    },
    moment: 'verificatie vóór definitieve gunning',
    vervolg: 'Jaarlijks tijdens de uitvoering: steekproef op de registratie.',
    clausules: ['personeel', 'beveiliging-1', 'bewijs-actueel', 'audit-2'],
  },

  // =========================================================================================== SOV-8
  {
    id: 'csf-duurzaamheid', bronId: GIDS, sov: 'SOV-8', titel: 'Duurzaamheid op lange termijn',
    waarom: 'De CSF-tabel noemt bij SOV-8 op SEAL-2 een gedocumenteerde, transparante aanpak en op SEAL-4 een EU-gecertificeerde levenscyclus met EU-geauditeerde rapportage; het DICTU-instrument heeft geen criterium voor SOV-8.',
    factoren: [],
    definities: [{ bronId: CSF, rol: 'omschrijving van SOV-8 in het CSF', citaat: 'Environmental sustainability assesses autonomy and resilience of cloud services over the long term in relation to energy usage, dependency and raw material scarcity.' }],
    niveaus: {
      2: { naam: 'Gedocumenteerde en transparante aanpak', citaten: [CEL.sov8_2] },
      4: { naam: 'EU-gecertificeerde levenscyclus en EU-geauditeerde rapportage', citaten: [CEL.sov8_4] },
    },
    // SEAL-4 niveau 4 is geen knock-out: geen maatstaf in de bronnen (zie keuze); het telt in de gunning.
    minimum: { 1: null, 2: 2, 3: 2, 4: 2 },
    anker: { 2: [gids(CEL.sov8_2)], 4: [gids(CEL.sov8_4)] },
    keuze: { 4: 'SEAL-4 noemt "EU-certified lifecycle, EU-audited reporting", maar de bronnen noemen geen EU-certificeringsschema voor de levenscyclus van clouddiensten: geen maatstaf in de bronnen. Daarom geen knock-out: het minimum blijft niveau 2, niveau 4 telt in de gunning.' },
    eisTekst: (vorm, k) => {
      let tekst = 'De inschrijver legt zijn aanpak voor de duurzaamheid van de dienst op lange termijn vast in een document en stelt dat document beschikbaar aan de opdrachtgever. De aanpak gaat over de onderwerpen die het CSF bij SOV-8 noemt: energiegebruik, afhankelijkheden en schaarste van grondstoffen.';
      if (k >= 4) tekst += ` Daarnaast is de levenscyclus van de dienst gecertificeerd volgens een EU-schema of gelijkwaardig, en wordt de duurzaamheidsrapportage volgens een EU-kader gecontroleerd door ${AUDITOR}.`;
      return naarVorm(vorm, tekst);
    },
    lezing: '"EU-audited reporting" lezen wij als: gecontroleerd volgens een EU-kader, niet: door een auditor uit de EU. Een eis aan de herkomst van de auditor mag geen knock-out zijn (Aanbestedingswet 2.76 lid 2-4).',
    letOp: 'Een EU-certificeringsschema voor de levenscyclus van clouddiensten noemen de bronnen niet: geen maatstaf in de bronnen. Daarom is niveau 4 nooit een knock-out, ook niet op SEAL-4; het telt in de gunning. De ambtenaar kiest het schema of laat "gelijkwaardig" toe.',
    bewijs: { tekst: 'Een document met de aanpak (energiegebruik, afhankelijkheden en schaarste van grondstoffen), beschikbaar voor de opdrachtgever', sterkte: 3 },
    bewijsPerNiveau: { 4: { tekst: 'Een certificaat voor de levenscyclus en een auditverklaring bij de duurzaamheidsrapportage', sterkte: 5 } },
    moment: 'inschrijving',
    vervolg: 'Jaarlijks tijdens de uitvoering: duurzaamheidsrapportage.',
    clausules: ['mvi-duurzaamheid'],
    spanning: 'Octavians mvi-duurzaamheid geldt alleen voor fys- en fac-tendersoorten en tot SEAL-2; voor ICT heeft de bibliotheek geen duurzaamheidseis.',
  },
];
