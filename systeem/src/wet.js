// WET: de wettelijke ondergrens die het systeem zelf aanlevert, en de deterministische controles per eis.
// Alle regels hier zijn gewone code en gewone tekst; geen taalmodel. Elke WetRegel heeft een letterlijk citaat uit een
// opgeslagen bron (te controleren met bronnen.vindCitaat).

// Europese drempelbedragen voor diensten en leveringen (Europese Commissie, 2026-2027), in euro excl. btw.
// De bedragen staan in de Europese richtlijnen, niet in het bronnenkorpus; de Gids Proportionaliteit verwijst ernaar.
export const DREMPEL_DECENTRAAL = 216000;
export const DREMPEL_RIJK = 140000;

// Het bedrag komt uit de Europese richtlijnen en staat niet in het bronnenkorpus; elke tekst die het noemt zegt dat.
const DREMPEL_NOOT = ' (Het bedrag volgt uit de Europese richtlijnen en staat niet in de opgeslagen bronnen.)';

// Richtlijn 2014/24/EU en het GPA zijn niet opgeslagen; een verwijzing ernaar zegt dat zelf.
function wetVerwijzing(tekst) {
  const mist = [/Richtlijn 2014\/24\/EU/.test(tekst) && 'Richtlijn 2014/24/EU', /\bGPA\b/.test(tekst) && 'GPA'].filter(Boolean);
  return mist.length ? `${tekst} (${mist.join(' en ')}: niet in de opgeslagen bronnen)` : tekst;
}

const euro = (n) => `€ ${Math.round(n).toLocaleString('nl-NL')}`;

export function drempelVoor(bestuurslaag) {
  return bestuurslaag === 'rijk' ? DREMPEL_RIJK : DREMPEL_DECENTRAAL;
}
function drempelNaam(bestuurslaag) {
  return bestuurslaag === 'rijk' ? 'centrale overheidsinstanties (Rijk)' : 'decentrale overheden';
}

const AW = 'aanbestedingswet-2012';
const GIDS = 'gids-proportionaliteit';
const GIBIT = 'gibit-2025';
const ARBIT = 'arbit-2022';
const ARVODI = 'arvodi-2025';
const AVG = 'avg';
const CLOUDBELEID = 'rijk-cloudbeleid-2026';

// Letterlijke citaten (volgens de opgeslagen bronnen; de tests controleren elk citaat met vindCitaat).
const CITATEN = {
  'aw-1.10-1': { bronId: AW, plaats: 'art. 1.10 lid 1', citaat: 'uitsluitend eisen, voorwaarden en criteria aan de inschrijvers en de inschrijvingen die in een redelijke verhouding staan tot het voorwerp van de opdracht' },
  'aw-1.10-4': { bronId: AW, plaats: 'art. 1.10 lid 4', citaat: 'past de in het derde lid bedoelde voorschriften toe of motiveert een afwijking van een of meer van die voorschriften in de aanbestedingsstukken' },
  'aw-2.75-2': { bronId: AW, plaats: 'art. 2.75 lid 2', citaat: 'De in het eerste lid bedoelde kenmerken houden verband met het voorwerp van de overheidsopdracht en zijn in verhouding tot de waarde en de doelstellingen van die opdracht.' },
  'aw-2.90-5': { bronId: AW, plaats: 'art. 2.90 lid 5', citaat: 'is die eis niet hoger dan: a. driemaal de geraamde waarde van de opdracht' },
  'aw-2.90-8': { bronId: AW, plaats: 'art. 2.90 lid 8', citaat: 'uitsluitend eisen aan de inschrijver en de inschrijving die verband houden met en die in een redelijke verhouding staan tot het voorwerp van de opdracht' },
  'aw-2.75-6': { bronId: AW, plaats: 'art. 2.75 lid 6', citaat: 'De technische specificaties bieden de inschrijvers gelijke toegang en leiden niet tot ongerechtvaardigde belemmeringen in de openstelling van overheidsopdrachten voor mededinging.' },
  'aw-2.76-2': { bronId: AW, plaats: 'art. 2.76 lid 2', citaat: 'vergezeld gaan van de woorden «of gelijkwaardig»' },
  'aw-2.76-3': { bronId: AW, plaats: 'art. 2.76 lid 3', citaat: 'verwijst in de technische specificaties niet naar een bepaald fabrikaat, een bepaalde herkomst of een bijzondere werkwijze die kenmerkend is voor de producten of diensten van een bepaalde ondernemer' },
  'aw-2.78a-3': { bronId: AW, plaats: 'art. 2.78a lid 3', citaat: 'Een aanbestedende dienst die een specifiek keurmerk eist, aanvaardt alle keurmerken die bevestigen dat het werk, de levering of de dienst aan gelijkwaardige keurmerkeisen voldoet.' },
  'aw-2.78b-2': { bronId: AW, plaats: 'art. 2.78b lid 2', citaat: 'Indien een aanbestedende dienst een certificaat van een specifieke conformiteitsbeoordelingsinstantie eist, aanvaardt hij ook een certificaat van een gelijkwaardige conformiteitsbeoordelingsinstantie.' },
  drempel: { bronId: GIDS, plaats: 'p. 30', citaat: 'Aanbestedende diensten zijn verplicht om opdrachten met een waarde boven de Europese drempelbedragen' },
  gibit: { bronId: GIBIT, plaats: 'art. 2.1', citaat: 'De Inkoopvoorwaarden zijn van toepassing op en maken deel uit van alle aanvragen, offertes, aanbiedingen, opdrachtbevestigingen, bestellingen, overeenkomsten' },
  // alleen het besluit (één pagina) is opgeslagen, niet de voorwaarden zelf: de regel mag dus alleen de vaststelling melden
  arbit: { bronId: ARBIT, plaats: 'art. 1 van het besluit', citaat: 'Vastgesteld worden de bij dit besluit gevoegde Algemene Rijksvoorwaarden bij IT-overeenkomsten 2022 (ARBIT-2022).' },
  arvodi: { bronId: ARVODI, plaats: 'art. 1.4', citaat: 'Opdrachtgever: de Staat der Nederlanden of elke andere opdrachtgever die van deze algemene voorwaarden gebruik maakt.' },
  cloudbeleid: { bronId: CLOUDBELEID, plaats: 'hoofdstuk 1 Inleiding', citaat: 'Dit Cloudbeleid is leidend voor alle onderdelen van de Rijksoverheid, exclusief de Hoge Colleges van Staat.' },
  'avg-28-1': { bronId: AVG, plaats: 'art. 28 lid 1', citaat: 'doet de verwerkingsverantwoordelijke uitsluitend een beroep op verwerkers die afdoende garanties met betrekking tot het toepassen van passende technische en organisatorische maatregelen bieden' },
};

export const WET_CITATEN = CITATEN;

function bronVan(sleutel, { corpus, bronnen } = {}) {
  const c = CITATEN[sleutel];
  const meta = corpus && bronnen ? bronnen.bron(corpus, c.bronId) : null;
  const gecontroleerd = corpus && bronnen ? bronnen.vindCitaat(corpus, c.citaat, { bronId: c.bronId }) : null;
  return {
    bronId: c.bronId,
    titel: meta?.titel ?? null,
    plaats: c.plaats,
    citaat: c.citaat,
    url: meta?.url ?? null,
    gecontroleerdOp: gecontroleerd && gecontroleerd.gevonden ? (meta?.opgehaald ?? null) : null,
    letterlijkInBron: gecontroleerd ? gecontroleerd.gevonden === true : null,
  };
}

/**
 * @param {object} invoer gevalideerde invoer
 * @param {{ corpus?: object, bronnen?: object }} [bron] voor url, titel en de letterlijke controle van het citaat
 * @returns {object[]} WetRegel[]
 */
export function wetRegels(invoer, bron = {}) {
  const f = invoer.func || {};
  const laag = f.bestuurslaag;
  const rijk = laag === 'rijk';
  const drempel = drempelVoor(laag);
  const waarde = typeof f.waarde === 'number' ? f.waarde : null;
  const cloud = ['saas', 'paas', 'iaas', 'hosting'].includes(f.leveringsmodel);
  const regels = [];
  const voeg = (id, groep, titel, regel, uitkomst, sleutel) =>
    regels.push({ id, groep, titel, regel, bron: bronVan(sleutel || id, bron), uitkomst });

  const waardeZin = waarde == null
    ? `Opdrachtwaarde onbekend: of de Europese drempel (${euro(drempel)} voor ${drempelNaam(laag)}) wordt gehaald is niet te toetsen.${DREMPEL_NOOT}`
    : waarde >= drempel
      ? `Opdrachtwaarde ${euro(waarde)} ligt boven de Europese drempel voor ${drempelNaam(laag)} (${euro(drempel)}). Zware eisen hebben hier meer ruimte, maar blijven proportioneel aan het voorwerp.${DREMPEL_NOOT}`
      : `Opdrachtwaarde ${euro(waarde)} ligt onder de Europese drempel voor ${drempelNaam(laag)} (${euro(drempel)}). Zware eisen (bijvoorbeeld bewijs door onafhankelijke audit of een knock-out op soevereiniteit) vragen hier extra onderbouwing.${DREMPEL_NOOT}`;

  // --- proportionaliteit ---
  voeg('aw-1.10-1', 'proportionaliteit', 'Proportionaliteit',
    'Eisen staan in redelijke verhouding tot het voorwerp van de opdracht.', waardeZin);
  voeg('aw-1.10-4', 'proportionaliteit', 'Gids Proportionaliteit: pas toe of leg uit',
    'Afwijken van de voorschriften in de Gids Proportionaliteit mag alleen met een motivering in de aanbestedingsstukken.',
    'Elke eis die zwaarder is dan de Gids toelaat, krijgt een motivering in de aanbestedingsstukken. Het systeem toetst de eisen niet aan de Gids zelf: het waarschuwt alleen bij zwaar bewijs (onafhankelijke audit of certificaat) of een knock-out op soevereiniteit, en alleen bij een opdrachtwaarde onder de Europese drempel of een module (controle "proportionaliteit"). Of een andere eis zwaarder is dan de Gids toelaat, beoordeelt de inkoper; de motivering schrijft de inkoper ook.');
  voeg('aw-2.75-2', 'proportionaliteit', 'Kenmerken in verhouding tot de waarde',
    'De kenmerken die u voorschrijft hebben verband met het voorwerp en staan in verhouding tot de waarde en de doelstellingen.',
    f.onderdeel === 'module'
      ? `Het gaat om een module${waarde != null ? ` van ${euro(waarde)}` : ''}: de eisenset hoort kleiner te zijn dan voor een kernsysteem.`
      : `Het gaat om een kernsysteem${waarde != null ? ` van ${euro(waarde)}` : ''}.`);
  voeg('aw-2.90-5', 'proportionaliteit', 'Omzeteis: maximaal driemaal de waarde',
    'Een omzeteis aan de inschrijver is niet hoger dan driemaal de geraamde waarde van de opdracht.',
    waarde != null ? `Bij een opdrachtwaarde van ${euro(waarde)} mag een omzeteis maximaal ${euro(waarde * 3)} zijn.` : 'Opdrachtwaarde onbekend: het maximum voor een omzeteis is niet te berekenen.');
  voeg('aw-2.90-8', 'proportionaliteit', 'Eisen aan de inschrijver horen bij de opdracht',
    'Eisen aan de inschrijver en de inschrijving houden verband met en staan in redelijke verhouding tot het voorwerp van de opdracht.',
    'Eisen aan de leverancier zelf (zoals zeggenschap, eigendom of vestigingsplaats) zijn alleen toelaatbaar als ze aantoonbaar bij deze opdracht horen. Het systeem waarschuwt alleen als een eis in de tekst nationaliteit, herkomst, vestigingsplaats of eigendom van de leverancier noemt (controle "nationaliteit", op vaste tekstpatronen). Of een andere eis aan de inschrijver bij de opdracht hoort, beoordeelt de inkoper.');

  // --- specificaties ---
  voeg('aw-2.75-6', 'specificaties', 'Gelijke toegang',
    'Technische specificaties bieden inschrijvers gelijke toegang en maken de aanbesteding niet onnodig moeilijk om aan mee te doen.',
    'Het systeem controleert elke eis op een merk- of productnaam (vaste lijst), op herkomst of eigendom van de leverancier (vaste tekstpatronen) en op zwaar bewijs bij een kleine waarde of een module. Andere belemmeringen voor mededinging herkent het niet; die beoordeelt de inkoper.');
  voeg('aw-2.76-2', 'specificaties', 'Verwijzing naar een norm: "of gelijkwaardig"',
    'Een verwijzing naar een norm of specificatie gaat vergezeld van de woorden "of gelijkwaardig".',
    'Het systeem herkent een vaste lijst normen (ISO, NEN, EN, ISAE, SOC, TISAX, WCAG, BIO, NIST, Common Criteria, EAL, CSA STAR) en certificaat- of keurmerkwoorden, en meldt als "of gelijkwaardig" ontbreekt. Andere normen herkent het niet.');
  voeg('aw-2.76-3', 'specificaties', 'Geen merk of herkomst',
    'U verwijst niet naar een bepaald merk, fabrikaat of een bepaalde herkomst, tenzij het voorwerp van de opdracht dat rechtvaardigt.',
    'Het systeem controleert elke eis op een vaste lijst van bekende merk- en leveranciersnamen (bijvoorbeeld Microsoft, Azure, AWS, GovConext). Namen die niet op die lijst staan, herkent het niet.');
  voeg('aw-2.78a-3', 'specificaties', 'Gelijkwaardige keurmerken',
    'Eist u een specifiek keurmerk, dan aanvaardt u ook gelijkwaardige keurmerken.',
    'Het systeem meldt een eis om een keurmerk of certificaat waarin geen "gelijkwaardig" (of equivalent, vergelijkbaar) staat.');
  voeg('aw-2.78b-2', 'specificaties', 'Gelijkwaardige certificaten',
    'Eist u een certificaat van een specifieke instantie, dan aanvaardt u ook een certificaat van een gelijkwaardige instantie.',
    'Eist u bijvoorbeeld een ISO 27001-certificaat, dan accepteert u ook een gelijkwaardig certificaat van een andere erkende instantie.');

  // --- ondergrens ---
  voeg('drempel', 'ondergrens', 'Europese drempel',
    'Boven de Europese drempelbedragen moet Europees worden aanbesteed.',
    waarde == null
      ? `De drempel voor ${drempelNaam(laag)} is ${euro(drempel)} (excl. btw); opdrachtwaarde onbekend.${DREMPEL_NOOT}`
      : `${waarde >= drempel ? 'Europees aanbesteden is verplicht' : 'Geen Europese aanbestedingsplicht'}: opdrachtwaarde ${euro(waarde)} tegenover drempel ${euro(drempel)} voor ${drempelNaam(laag)}.${DREMPEL_NOOT}`);

  if (rijk) {
    voeg('arbit', 'ondergrens', 'Algemene voorwaarden: ARBIT-2022 (alleen het besluit)',
      'De Algemene Rijksvoorwaarden bij IT-overeenkomsten 2022 (ARBIT-2022) zijn bij besluit van de Minister-President vastgesteld.',
      'Bestuurslaag Rijk: ARBIT-2022 is vastgesteld (besluit van 22 augustus 2022, Staatscourant 2022, 22806). Alleen dat besluit is opgeslagen; wat de artikelen van de voorwaarden zeggen en of ze op deze overeenkomst van toepassing worden verklaard, staat niet in de opgeslagen bronnen en beoordeelt de inkoper.');
    voeg('arvodi', 'ondergrens', 'Algemene voorwaarden: ARVODI-2025',
      'Voor diensten zonder ICT-levering gelden de Algemene Rijksvoorwaarden voor het verstrekken van opdrachten tot het uitvoeren van diensten 2025 (ARVODI-2025).',
      'Bestuurslaag Rijk: ARVODI-2025 geldt voor het deel van de opdracht dat uit diensten bestaat en niet onder ARBIT-2022 valt.');
    voeg('cloudbeleid', 'ondergrens', 'Rijksbreed cloudbeleid 2026',
      'Het rijksbrede cloudbeleid stelt kaders aan het gebruik van cloud door de Rijksoverheid.',
      cloud ? `Leveringsmodel ${f.leveringsmodel}: het rijksbrede cloudbeleid 2026 (3 juli 2026) is van toepassing.` : `Leveringsmodel ${f.leveringsmodel}: geen clouddienst, het cloudbeleid is dan niet direct van toepassing.`);
  } else {
    voeg('gibit', 'ondergrens', 'Algemene voorwaarden: GIBIT 2025',
      'Voor ICT-overeenkomsten van gemeenten, provincies en waterschappen gelden de Gemeentelijke inkoopvoorwaarden bij IT-overeenkomsten (GIBIT 2025).',
      `Bestuurslaag ${laag}: GIBIT 2025 is de standaard voor deze ICT-overeenkomst. Het rijksbrede cloudbeleid geldt hier niet.`);
  }
  if (f.persoonsgegevens === true) {
    voeg('avg-28-1', 'ondergrens', 'Verwerkersovereenkomst (AVG art. 28)',
      'Bij verwerking van persoonsgegevens door een leverancier gebruikt u alleen een verwerker met afdoende garanties, vastgelegd in een verwerkersovereenkomst.',
      'Er worden persoonsgegevens verwerkt: een verwerkersovereenkomst is verplicht, ongeacht SEAL-niveau of waarde.');
  }
  return regels;
}

// ---------- controles per eis ----------

const MERKEN = [
  'Microsoft', 'Azure', 'Entra', 'Office 365', 'Microsoft 365', 'M365', 'SharePoint', 'Amazon', 'AWS', 'Google', 'Oracle',
  'SAP', 'Salesforce', 'GovConext', 'IBM', 'VMware', 'Citrix', 'Cisco', 'Adobe', 'ServiceNow', 'Atlassian', 'Okta', 'Splunk',
  'Red Hat', 'OpenShift', 'Dynatrace', 'Workday', 'Zoom', 'Slack', 'Alibaba', 'Huawei', 'Palantir',
];
const MERK_RE = new RegExp(`(?<![\\p{L}\\p{N}])(${MERKEN.map((m) => m.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})(?![\\p{L}\\p{N}])`, 'giu');

const NORM_PATRONEN = [
  /\bISO(?:\s*\/\s*IEC)?[\s-]*\d{3,5}(?:[-:]\d+)*/gi,
  /\bNEN(?:[\s-]*(?:EN|ISO))?[\s-]*\d{3,5}/gi,
  /\bEN\s?\d{3}\s?\d{3}/g,
  /\bISAE\s?\d{4}/gi,
  /\bSOC\s?[12]\b/g,
  /\bCommon Criteria\b/gi,
  /\bEAL\s?\d\b/g,
  /\bTISAX\b/g,
  /\bCSA STAR\b/gi,
  /\bWCAG\s?\d(?:\.\d)?/gi,
  /\bBIO\s?2?\b/g,
  /\bNIST\b/g,
];
const CERT_RE = /\b(certificaat|certificaten|gecertificeerd\w*|certificeer\w*|certificering\w*|keurmerk\w*)/i;
const GELIJKWAARDIG_RE = /\b(gelijkwaardig\w*|equivalent\w*|vergelijkbaar\w*)\b/i;

// Eigendom of zeggenschap buiten de EU noemen is alleen een uitsluiting als de tekst ook iets verbiedt of beperkt (anders is het een meldplicht).
const UITSLUIT_CUE = /\b(uitsluit\w*|uitgesloten|niet toegestaan|niet toegelaten|mag geen|mogen geen|geen enkele|verboden|geweigerd|niet in aanmerking|alleen|uitsluitend|vrij van)\b/i;

const NATIONALITEIT = [
  { re: /\bniet[-\s]?(?:europese|eu|eer)\b[^.\n]{0,40}\bleveranciers?\b/i, wat: 'sluit niet-Europese leveranciers uit' },
  { re: /\b(?:alleen|uitsluitend)\s+(?:europese|nederlandse|eu|eer)[-\s]?\w*\s*(?:leveranciers?|ondernemingen?|bedrijven|partijen|aanbieders?)/i, wat: 'laat alleen leveranciers van een bepaalde herkomst toe' },
  { re: /\bnederlandse\s+(?:vennootschap|rechtspersoon|onderneming|leverancier|b\.?v\.?)/i, wat: 'eist een Nederlandse vennootschap of onderneming' },
  { re: /\b(?:vennootschap|rechtspersoon|onderneming)\s+naar\s+nederlands\s+recht\b/i, wat: 'eist een rechtspersoon naar Nederlands recht' },
  { re: /\bhoofdkantoor\b[^.\n]{0,60}\b(?:in|binnen)\s+(?:nederland|de\s+eu|de\s+eer|europa)/i, wat: 'eist een hoofdkantoor op een bepaalde plaats' },
  { re: /\b(?:statutair\s+)?gevestigd\s+in\s+(?:nederland|de\s+eu|de\s+eer|europa)\b/i, wat: 'eist vestiging van de leverancier in een bepaald gebied' },
  { re: /\b(?:eigendom|zeggenschap|aandeelhouders?|moedermaatschappij|eigenaar)\b[^.\n]{0,80}\b(?:buiten\s+(?:de\s+)?(?:eu|eer|europa)|niet[-\s]?(?:eu|europese)|buitenlandse?)\b/i, wat: 'sluit leveranciers uit op eigendom of zeggenschap', cue: UITSLUIT_CUE },
  { re: /\b(?:buiten\s+(?:de\s+)?(?:eu|eer|europa)|niet[-\s]?(?:eu|europese)|buitenlandse?)\b[^.\n]{0,60}\b(?:eigendom|zeggenschap|aandeelhouders?|moedermaatschappij|eigenaar)\b/i, wat: 'sluit leveranciers uit op eigendom of zeggenschap', cue: UITSLUIT_CUE },
  { re: /\bnationaliteit\b/i, wat: 'noemt nationaliteit' },
];

const SOEVEREINITEIT_RE = /soevereini|jurisdictie|extraterritoria|buitenlandse|niet[-\s]?europese|europese\s+(?:bodem|wetgeving|leverancier)|eu\/eer|\bzeggenschap\b|autonomie|\bSEAL[-\s]?\d/i;
// Een contractbepaling die een audit of certificaat noemt.
const AUDIT_RE = /\b(audit\w*|certificaat|certificaten|gecertificeerd\w*|certificeer\w*|certificering\w*|assurance\w*|ISAE\s?\d{4}|SOC\s?[12])\b/i;
const KENNIS_RE = /\b(kennis van|kennis hebben van|kennis over|bekend met|bekendheid met|vertrouwd met|ervaring met|ervaring hebben met)\b/i;

function uniek(lijst) {
  const gezien = new Set();
  const uit = [];
  for (const x of lijst) {
    const k = x.toLowerCase().replace(/\s+/g, ' ');
    if (!gezien.has(k)) { gezien.add(k); uit.push(x.replace(/\s+/g, ' ').trim()); }
  }
  return uit;
}

/**
 * @param {object} suggestie
 * @param {object} invoer gevalideerde invoer
 * @returns {{ code: string, ernst: string, tekst: string, wet: string }[]}
 */
export function controleer(suggestie, invoer) {
  const f = invoer.func || {};
  const tekst = `${suggestie.titel || ''}\n${suggestie.tekst || ''}`;
  const controles = [];

  // merk
  const merken = uniek([...tekst.matchAll(MERK_RE)].map((m) => m[1]));
  if (merken.length) {
    controles.push({
      code: 'merk', ernst: 'waarschuwing',
      tekst: `Noemt een merk of product: ${merken.join(', ')}. Verwijzen naar een merk mag alleen als het voorwerp van de opdracht dat rechtvaardigt, en dan met "of gelijkwaardig". Formuleer liever functioneel.`,
      wet: wetVerwijzing('Aw 2012 art. 2.76 lid 3 en 4; Richtlijn 2014/24/EU art. 42 lid 4'),
    });
  }

  // of gelijkwaardig
  const normen = uniek(NORM_PATRONEN.flatMap((re) => [...tekst.matchAll(new RegExp(re.source, re.flags))].map((m) => m[0])));
  const certificaat = CERT_RE.test(tekst);
  if ((normen.length || certificaat) && !GELIJKWAARDIG_RE.test(tekst)) {
    const wat = normen.length ? `een norm of standaard (${normen.join(', ')})` : 'een certificaat of keurmerk';
    controles.push({
      code: 'of-gelijkwaardig', ernst: 'waarschuwing',
      tekst: `Verwijst naar ${wat} zonder "of gelijkwaardig". Voeg "of gelijkwaardig" toe en accepteer gelijkwaardige certificaten en bewijsmiddelen.`,
      wet: wetVerwijzing('Aw 2012 art. 2.76 lid 2–4; art. 2.78a–b; Richtlijn 2014/24/EU art. 43 en 44'),
    });
  }

  // nationaliteit, herkomst, eigendom
  const nat = NATIONALITEIT.filter((n) => n.re.test(tekst) && (!n.cue || n.cue.test(tekst)));
  if (nat.length) {
    controles.push({
      code: 'nationaliteit', ernst: 'waarschuwing',
      tekst: `Mogelijk een eis op herkomst, nationaliteit of eigendom van de leverancier (${uniek(nat.map((n) => n.wat)).join('; ')}). Dat kan in strijd zijn met gelijke behandeling. Formuleer functioneel: toepasselijk recht, locatie van gegevens, sleutelbeheer, exit.`,
      wet: wetVerwijzing('Richtlijn 2014/24/EU art. 18 en 25; GPA art. IV; Aw 2012 art. 1.10 lid 1 en art. 2.90 lid 8'),
    });
  }

  // proportionaliteit
  const drempel = drempelVoor(f.bestuurslaag);
  const onderDrempel = typeof f.waarde === 'number' && f.waarde < drempel;
  const module = f.onderdeel === 'module';
  if (onderDrempel || module) {
    const context = [];
    if (onderDrempel) context.push(`de opdrachtwaarde ${euro(f.waarde)} onder de Europese drempel (${euro(drempel)}) ligt${DREMPEL_NOOT.trimEnd()}`);
    if (module) context.push('het om een module gaat');
    const zwaarBewijs = suggestie.bewijs && suggestie.bewijs.sterkte === 5;
    const soevereinKnockOut = suggestie.soort === 'knock-out eis' && SOEVEREINITEIT_RE.test(tekst);
    if (zwaarBewijs || soevereinKnockOut) {
      const waarom = [];
      if (zwaarBewijs) waarom.push(`vraagt zwaar bewijs (${suggestie.bewijs.wat}, onafhankelijke audit of certificaat)`);
      if (soevereinKnockOut) waarom.push('is een knock-out eis op soevereiniteit');
      controles.push({
        code: 'proportionaliteit', ernst: 'waarschuwing',
        tekst: `Deze eis ${waarom.join(' en ')}, terwijl ${context.join(' en ')}. Motiveer waarom dit in verhouding staat tot het voorwerp van de opdracht, of ${suggestie.soort === 'knock-out eis' ? 'maak er een wens van' : 'laat de eis weg'}.`,
        wet: 'Aw 2012 art. 1.10 lid 1; art. 2.75 lid 2; Gids Proportionaliteit',
      });
    } else if (suggestie.soort === 'contractbepaling') {
      // sjabloonbepalingen hebben geen soort of bewijs; hier telt alleen wat de bepaling zelf noemt
      const waarom = [];
      if (SOEVEREINITEIT_RE.test(tekst)) waarom.push('noemt soevereiniteit, jurisdictie, zeggenschap of herkomst van de leverancier');
      if (AUDIT_RE.test(tekst)) waarom.push('noemt een audit of certificaat');
      if (waarom.length) {
        controles.push({
          code: 'proportionaliteit', ernst: 'let-op',
          tekst: `Deze contractbepaling ${waarom.join(' en ')}, terwijl ${context.join(' en ')}. Dat kan zwaar zijn voor dit voorwerp; motiveer waarom het in verhouding staat, of neem de bepaling lichter op of laat haar weg. Het systeem leest alleen de tekst van de bepaling; of ze de leverancier echt zo belast, beoordeelt de inkoper.`,
          wet: 'Aw 2012 art. 1.10 lid 1; art. 2.75 lid 2; Gids Proportionaliteit',
        });
      }
    }
  }

  // kennis in plaats van prestatie
  const kennis = tekst.match(KENNIS_RE);
  if (kennis) {
    controles.push({
      code: 'kennis-ipv-prestatie', ernst: 'let-op',
      tekst: `Vraagt kennis of ervaring ("${kennis[1]}") in plaats van een toetsbare prestatie. Formuleer de eis als meetbare prestatie, of als geschiktheidseis met referenties.`,
      wet: 'Aw 2012 art. 2.76 lid 1 onder b; art. 2.90 lid 4 en 8',
    });
  }
  return controles;
}
