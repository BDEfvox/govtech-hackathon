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
// - nooitKnockOut / nationaal: zie REGELS in seal-eisen.js;
// - bewijs (sterkte 1-5, brief §8.5), moment en vervolg.
// Elk citaat wordt in test/seal-eisen.test.js met vindCitaat in data/corpus.json gecontroleerd.
// Een anker met `kort: true` is korter dan de 25 tekens van vindCitaat en wordt als letterlijke tekst gecontroleerd.
//
// STAND: concept van het team (9-10 dec 2026), opgesteld met hulp van AI. Niet getoetst door een jurist of
// inkoopdeskundige. Geen openbare bron legt SEAL-niveaus naast DICTU-niveaus: elke cel is onze koppeling.

export const REGELS_VERSIE = 'seal-criteria-2026-12-10.1';

const DICTU = 'dictu-toetsingsinstrument-2026';
const GIDS = 'eu-csf-guidance';
const CSF = 'eu-csf-2025';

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
    4: ['EU-certified components origin.', 'No dependence on non-EU suppliers.', 'Complete auditability of suppliers and subcontractors.'],
  },
  'SOV-6': {
    2: ['The services are partially interoperable.'],
    3: ['European and public standards for core services.', 'Auditability of the architecture.'],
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

/** Cellen (of delen) die niet aaneengesloten in de tekstversie staan; tekst volgens de opmaak van de PDF. */
export const CSF_CELLEN_ONVOLLEDIG = [
  { sov: 'SOV-1', seal: 3, tekst: 'Access to the roadmap.', reden: 'korter dan 25 tekens' },
  { sov: 'SOV-2', seal: 3, tekst: 'Complete insulation guaranteeing the inapplicability of non-EU legislation. No exposure of Member States to export control measures.', reden: 'kolommen lopen door elkaar in de tekstversie' },
  { sov: 'SOV-2', seal: 4, tekst: 'Operations are designed and carried out exclusively in the EU.', reden: 'kolommen lopen door elkaar in de tekstversie' },
  { sov: 'SOV-4', seal: 4, tekst: 'Complete European autonomy, including security clearances and the integration of key skills of subcontractors.', reden: 'kolommen lopen door elkaar in de tekstversie' },
  { sov: 'SOV-5', seal: 2, tekst: 'Deployments are carried out locally, according to procedures that can be external. Critical suppliers and subcontractors can be audited.', reden: 'kolommen lopen door elkaar in de tekstversie' },
  { sov: 'SOV-5', seal: 3, tekst: 'They are deployed and orchestrated locally. No subcontractors involved in critical services.', reden: 'kolommen lopen door elkaar in de tekstversie' },
  { sov: 'SOV-6', seal: 3, tekst: 'Open-source majority and predominance of European contributors.', reden: 'afgebroken over regels in de tekstversie' },
  { sov: 'SOV-7', seal: 3, tekst: 'ELA 3.', reden: 'korter dan 25 tekens; zo staat het in de bron (bedoeld is vermoedelijk EAL 3)' },
];

export const SEAL_CRITERIA = [
  // ------------------------------------------------------------------------------------------- SOV-2
  {
    id: 'csf-eu-recht', bronId: CSF, sov: 'SOV-2', titel: 'Toepasselijk en afdwingbaar EU-recht',
    waarom: 'De SEAL-definities zelf beginnen bij het recht dat geldt: SEAL-1 "EU law formally applies", vanaf SEAL-2 "applicable and enforceable".',
    factoren: [],
    niveaus: {
      1: { naam: 'EU-recht formeel van toepassing', citaten: [CSF_SEAL[1]] },
      2: { naam: 'EU-recht van toepassing en afdwingbaar', citaten: [CSF_SEAL[2]] },
    },
    minimum: { 1: 1, 2: 2, 3: 2, 4: 2 },
    anker: {
      1: [{ bronId: CSF, citaat: CSF_SEAL[1] }],
      2: [{ bronId: CSF, citaat: CSF_SEAL[2] }],
      3: [{ bronId: CSF, citaat: CSF_SEAL[3] }],
      4: [{ bronId: CSF, citaat: CSF_SEAL[4] }],
    },
    keuze: { 1: 'Het CSF geeft voor SEAL-1 alleen deze definitie; daarom op SEAL-1 alleen deze eis.' },
    eisTekst: (vorm, k) => (k === 1
      ? 'Op de overeenkomst is het recht van een lidstaat van de Europese Unie van toepassing.'
      : 'Op de overeenkomst en de dienst is Nederlands recht van toepassing en geschillen worden voorgelegd aan de bevoegde Nederlandse rechter. De inschrijver aanvaardt dat zonder voorbehoud, zodat het EU-recht afdwingbaar is.'),
    bewijs: { tekst: 'Aanvaarding van de conceptovereenkomst zonder voorbehoud bij de inschrijving', sterkte: 2 },
    moment: 'inschrijving',
    vervolg: null,
  },

  // ------------------------------------------------------------------------------------------- SOV-3
  {
    id: 'dictu-5.2.1', bronId: DICTU, nummer: '5.2.1', sov: 'SOV-3', titel: 'Data residency',
    waarom: 'Toetst de factor "strict confinement of storage and processing" van SOV-3 met concrete niveaus voor data, back-ups, metadata en logs.',
    factoren: ['Strict confinement of storage and processing to European jurisdictions, with no fallback to third countries.'],
    leidendeVraag: 'Worden alle klantdata (incl. back-ups), uitsluitend opgeslagen en verwerkt binnen het Europese grondgebied (EU, EER, EFTA)?',
    niveaus: {
      1: { naam: 'Geen garantie EU-opslag', citaten: ['Geen enkele garantie dat data, back-ups, metadata of logs binnen de EU worden opgeslagen of verwerkt.'] },
      2: { naam: 'Gedeeltelijke EU-opslag', citaten: ['Hoofddata wordt in de EU opgeslagen, maar back-ups, metadata of logs kunnen buiten de EU staan of verwerkt worden. Overdracht van data is mogelijk buiten de EU.'] },
      3: { naam: 'EU-opslag met uitzonderingen', citaten: ['Hoofddata en back-ups worden binnen de EU opgeslagen, maar systeemgegenereerde data (zoals metadata en logs) kan buiten de EU worden opgeslagen of verwerkt. Overdracht van data voor analytics/training is mogelijk buiten de EU voor deze systeemdata.'] },
      4: { naam: 'EU-opslag en verwerking', citaten: ['Alle data, inclusief back-ups, metadata en logs, wordt fysiek en logisch binnen de EU opgeslagen en verwerkt. Geen enkele vorm van data transfer buiten de EU, ook niet voor analytics of training.'] },
      5: { naam: 'Lokaal/EU-opslag en verwerking', citaten: ['Geen enkele vorm van data transfer buiten de EU, ook niet voor analytics of training. Ook zijn er opties om data naar keuze lokaal (bv. landelijk of on-premise) op te slaan.'] },
    },
    nationaal: [5],
    minimum: { 1: null, 2: 3, 3: 4, 4: 5 },
    anker: {
      2: [{ bronId: GIDS, citaat: 'Full control of the data, including encryption control, data localization and deletion guarantee. Logs available.' }],
      3: [{ bronId: GIDS, citaat: 'EU design AI. Logs recorded in real time in the EU.' }],
    },
    keuze: {
      2: 'SEAL-2 vraagt "data localization", maar over logs alleen "Logs available": niveau 3 (hoofddata en back-ups in de EU; logs mogen er nog buiten).',
      3: 'SEAL-3 vraagt "Logs recorded in real time in the EU": niveau 4 (ook metadata en logs in de EU).',
      4: 'De regel geeft niveau 5, maar dat vraagt opslag "landelijk": het minimum blijft niveau 4, niveau 5 telt in de gunning.',
    },
    bewijs: { tekst: 'Een opgave van alle opslag- en verwerkingslocaties, ook van back-ups, metadata en logs, per datacenter en land (bijlage D)', sterkte: 3 },
    moment: 'inschrijving',
    vervolg: 'Jaarlijks tijdens de uitvoering: een auditrapport (bijvoorbeeld ISAE 3402 of gelijkwaardig) dat de locaties bevestigt.',
  },
  {
    id: 'dictu-5.2.2', bronId: DICTU, nummer: '5.2.2', sov: 'SOV-3', titel: 'Technische toegangsbeveiliging',
    waarom: 'Toetst de factor van SOV-3 dat alleen de klant, niet de aanbieder, cryptografische toegang tot de gegevens heeft.',
    factoren: ['Ensuring that only the customer, not the provider, has effective control over cryptographic access to their data.'],
    leidendeVraag: 'Zijn er aantoonbare technische maatregelen die ervoor zorgen dat ongecodeerde klantdata voor niemand toegankelijk is, inclusief de aanbieder zelf?',
    niveaus: {
      1: { naam: 'Geen technische bescherming', citaten: ['Clouddienstverlener heeft volledige toegang tot data; geen encryptie of sleutelbeheer door klant.'] },
      2: { naam: 'Basisversleuteling (Platform Managed Keys)', citaten: ['Data is versleuteld, maar clouddienstverlener beheert alle sleutels en kan toegang verkrijgen.'] },
      3: { naam: 'Gedeeld sleutelbeheer (BYOK/CMK)', citaten: ['Klant levert of beheert sleutels (Bring Your Own Key/Customer Managed Key), maar clouddienstverlener kan rechten aanpassen of toegang verkrijgen via het cloudplatform.'] },
      4: { naam: 'Klantdominantie sleutelbeheer (External Key Management/Managed HSM)', citaten: ['Sleutelbeheer volledig onder controle van klant via externe HSM of Cloud HSM; clouddienstverlener heeft geen of zeer beperkte toegang tot sleutelbeheer.'] },
      5: { naam: 'Volledige cryptografische isolatie (HYOK + Confidential Computing)', citaten: ['Klant houdt eigen sleutels (Hold Your Own Key) en data blijft cryptografisch geïsoleerd, zelfs tijdens verwerking; clouddienstverlener heeft op geen enkel moment toegang tot ongecodeerde data.'] },
    },
    minimum: { 1: null, 2: 3, 3: 4, 4: 5 },
    anker: {
      2: [{ bronId: GIDS, citaat: 'Full control of the data, including encryption control, data localization and deletion guarantee. Logs available.' }],
    },
    keuze: {
      2: 'SEAL-2 noemt "encryption control" bij "full control of the data". Regel n+1: niveau 3 (klant levert of beheert de sleutels). Niveau 4 is ook verdedigbaar; de ambtenaar kan met een reden ophogen.',
    },
    bewijs: { tekst: 'Een beschrijving van versleuteling en sleutelbeheer: wie sleutels maakt, bewaart en kan gebruiken, met een architectuurschema', sterkte: 3 },
    bewijsPerNiveau: {
      4: { tekst: 'Een demonstratie vóór definitieve gunning dat de leverancier zonder sleutel van de klant niet bij de gegevens kan, plus de beschrijving van het sleutelbeheer', sterkte: 4 },
      5: { tekst: 'Een demonstratie vóór definitieve gunning dat de gegevens ook tijdens verwerking versleuteld blijven en de leverancier geen toegang heeft, plus de beschrijving van het sleutelbeheer', sterkte: 4 },
    },
    moment: 'verificatie vóór definitieve gunning',
    vervolg: 'Jaarlijks tijdens de uitvoering: controle van het sleutelbeheer bij de audit.',
  },

  // ------------------------------------------------------------------------------------------- SOV-7
  {
    id: 'csf-eal', bronId: GIDS, sov: 'SOV-7', titel: 'Common Criteria-evaluatieniveau (EAL)',
    waarom: 'De CSF-tabel noemt bij SOV-7 per niveau een Common Criteria-evaluatieniveau; het DICTU-instrument heeft daar geen criterium voor.',
    factoren: ['Attainment of EU and internationally recognized certifications (e.g., ISO, ENISA schemes)'],
    niveaus: {
      2: { naam: 'Common Criteria EAL2 of gelijkwaardig', citaten: ['EAL2 level security. Local operations, transparent and immediate feedback of information, audits allowed.'] },
      3: { naam: 'Common Criteria EAL3 of gelijkwaardig (in de bron staat “ELA 3”)', citaten: [] },
      4: { naam: 'Common Criteria EAL4 of hoger, of gelijkwaardig', citaten: ['EAL 4-5, ENISA integration, immutable logs'] },
    },
    minimum: { 1: null, 2: 2, 3: 3, 4: 4 },
    anker: {
      2: [{ bronId: GIDS, citaat: 'EAL2 level security. Local operations, transparent and immediate feedback of information, audits allowed.' }],
      3: [{ bronId: GIDS, citaat: 'ELA 3.', kort: true }],
      4: [{ bronId: GIDS, citaat: 'EAL 4-5, ENISA integration, immutable logs' }],
    },
    keuze: { 3: 'De bron zegt "ELA 3"; wij lezen dat als EAL3. Dat is een lezing, geen citaat.' },
    eisTekst: (vorm, k, n) => (vorm === 'minimumeis'
      ? `De inschrijver toont aan dat de onderdelen van de dienst die de gegevens verwerken en beveiligen, gecertificeerd zijn volgens Common Criteria (ISO/IEC 15408) op minimaal ${n.naam.replace(/ of gelijkwaardig.*$/, '').replace('Common Criteria ', '')}, of met gelijkwaardig bewijs. Een inschrijving die dit niet aantoont, wordt uitgesloten.`
      : `De inschrijver geeft aan op welk Common Criteria-niveau (ISO/IEC 15408) de onderdelen van de dienst gecertificeerd zijn, met certificaat of gelijkwaardig bewijs. Vanaf ${n.naam} krijgt de inschrijving punten.`),
    letOp: 'Common Criteria certificeert producten, geen hele dienst. Kijk vóór publicatie of de markt dit kan bieden (proportionaliteit, Aanbestedingswet 1.10) en aanvaard gelijkwaardig bewijs (art. 2.78a).',
    bewijs: { tekst: 'Een geldig Common Criteria-certificaat (ISO/IEC 15408) op het gevraagde niveau, of gelijkwaardig bewijs, met een reikwijdte die de dienst dekt', sterkte: 5 },
    moment: 'verificatie vóór definitieve gunning',
    vervolg: 'Jaarlijks tijdens de uitvoering: het certificaat is nog geldig.',
  },
];
