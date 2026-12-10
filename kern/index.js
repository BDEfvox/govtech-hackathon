// Het publieke oppervlak van de kern: de enige functies die een scherm of de API aanroept.
// Achttien functies. Alles is zuiver: dezelfde invoer geeft dezelfde uitvoer, een dossier wordt nooit
// ter plekke gewijzigd (dossier erin, nieuw dossier eruit) en de kern leest geen klok, schijf of netwerk.
// Alleen `maakMeetbaar` is asynchroon, omdat de ingespoten signaalgever (het taalmodel) dat is.
//
// Laden:
//   Node, Worker, tests:   import * as Kern from '<pad>/kern/index.js'
//   Scherm (ook file://):  <script src="<pad>/kern/dist/kern.js"></script>  → globalThis.Kern
// Zolang een functie hier 'nog niet gebouwd' gooit, bestaat dezelfde functie werkend in voorlopig.js.
//
// Fouten: elke geweigerde aanroep gooit een KernFout met een vaste `code` en een Nederlandse melding.
// De vormen staan in typen.js; de ontwerpregels in ONTWERP.md.
// Concept, opgesteld met hulp van AI; geen juridisch advies.

/** @typedef {import('./typen.js').Antwoord} Antwoord */
/** @typedef {import('./typen.js').Door} Door */
/** @typedef {import('./typen.js').Invoer} Invoer */
/** @typedef {import('./typen.js').Niveau} Niveau */
/** @typedef {import('./typen.js').Eis} Eis */
/** @typedef {import('./typen.js').Oordeel} Oordeel */
/** @typedef {import('./typen.js').Signaal} Signaal */
/** @typedef {import('./typen.js').Wijziging} Wijziging */
/** @typedef {import('./typen.js').Dossier} Dossier */
/** @typedef {import('./typen.js').Poort} Poort */
/** @typedef {import('./typen.js').Kantoor} Kantoor */
/** @typedef {import('./typen.js').Kantoorbesluit} Kantoorbesluit */
/** @typedef {import('./typen.js').Bibliotheekstand} Bibliotheekstand */
/** @typedef {import('./typen.js').Wetwachtsignaal} Wetwachtsignaal */
/** @typedef {import('./typen.js').Document} Document */
/** @typedef {import('./typen.js').Naslag} Naslag */
/** @typedef {import('./typen.js').Voorstel} Voorstel */
/** @typedef {import('./typen.js').Bron} Bron */
/** @typedef {import('./typen.js').Bestand} Bestand */

export { KernFout } from './fout.js';

// ------------------------------------------------------------------------------ 1. naslag en voorstel

/**
 * Alles wat een scherm nodig heeft om keuzes te tonen: tendersoorten, gegevenssoorten, scopes,
 * open vragen, de matrix, gewone-taalnamen en voorbeeldcasussen. Komt uit de gegevensbundel.
 * @returns {Naslag}
 */
export function naslag() {
  throw new Error('nog niet gebouwd: naslag');
}

/**
 * Leest uit een vrije omschrijving welke tendersoorten en gegevenssoorten passen, met vaste trefwoorden
 * (geen taalmodel). Geeft ook een melding als de tekst botst met een eis ("hosting buiten de EU").
 * Een voorstel verandert niets: het scherm biedt het aan en de ambtenaar neemt het over via `wijzigInvoer`.
 * @param {string} omschrijving  Vrije tekst van de ambtenaar; mag leeg zijn.
 * @returns {Voorstel}
 */
export function stelVoor(omschrijving) {
  throw new Error('nog niet gebouwd: stelVoor');
}

// ------------------------------------------------------------------------------ 2. dossier en invoer

/**
 * Begint een dossier. Rekent meteen niveau, eisen en poort uit, ook bij lege invoer: ontbrekende
 * antwoorden tellen als 'weet-ik-niet' (hoogste waarde, met melding).
 * @param {Partial<Invoer>} invoer  Wat al bekend is; ontbrekende velden krijgen de lege waarde.
 * @param {Door} door               Wie begint en wanneer.
 * @param {{id?: string, bibliotheekstand?: Object<string, Bibliotheekstand>}} [opties]  `id`: kenmerk van het dossier
 *   (standaard afgeleid van `door.wanneer`); `bibliotheekstand`: de laag van het Kantoor (`Kantoor.bibliotheek`).
 * @returns {Dossier}
 * @throws {KernFout} 'invoer-ongeldig' bij een onbekende tendersoort, gegevenssoort of scope; 'door-ongeldig'.
 */
export function beginDossier(invoer, door, opties) {
  throw new Error('nog niet gebouwd: beginDossier');
}

/**
 * Wijzigt de invoer en rekent niveau, eisen en poort opnieuw uit. Wijzigingen en oordelen over open
 * plekken blijven behouden voor eisen die blijven gelden.
 * Een verlaging vraagt een reden: gaat een gegevenssoort van 'ja' naar 'nee', of wordt een bekende
 * tendersoort vervangen, en daalt `eis` of `streef` daardoor, dan is `reden` verplicht (komt in het logboek).
 * Een 'weet-ik-niet' beantwoorden is geen verlaging.
 * @param {Dossier} dossier
 * @param {Partial<Invoer>} deel  De velden die veranderen; `gegevens`, `scope` en `voorwaarden` worden per sleutel samengevoegd.
 * @param {Door} door
 * @param {string} [reden]       Verplicht bij een verlaging; minstens tien tekens.
 * @returns {Dossier}
 * @throws {KernFout} 'reden-verplicht', 'invoer-ongeldig', 'dossier-definitief'.
 */
export function wijzigInvoer(dossier, deel, door, reden) {
  throw new Error('nog niet gebouwd: wijzigInvoer');
}

// ------------------------------------------------------------------------------ 3. niveau en eisen

/**
 * Bepaalt het SEAL-niveau uit de invoer met de matrix K × D. K en D komen uit één tabel per
 * tendersoort; opgegeven gegevens verhogen D alleen. 'weet-ik-niet' rekent met de hoogste waarde en
 * geeft een melding met ernst 'blokkeert'. Elke toegepaste regel staat in `stappen` met reden en bron.
 * Kent geen wijzigingen: `geldend` is hier gelijk aan `eis`. Voor het niveau van een dossier: lees `dossier.niveau`.
 * @param {Invoer} invoer
 * @returns {Niveau}
 */
export function bepaalNiveau(invoer) {
  throw new Error('nog niet gebouwd: bepaalNiveau');
}

/**
 * Kiest de eisen bij een niveau en een invoer met de vaste selectieregels. Geeft de hele bibliotheek
 * terug (plus wat het Kantoor toevoegde), elke eis met status 'gekozen' of 'afgevallen', de regel en
 * een reden. Wettelijke minimumeisen vallen nooit af op scope. Zonder wijzigingen en zonder ingevulde plekken.
 * @param {Invoer} invoer
 * @param {2|3|4} niveau  Het niveau waarmee wordt gekozen (meestal `Niveau.geldend`).
 * @param {Object<string, Bibliotheekstand>} [bibliotheekstand]  De laag van het Kantoor; bepaalt `rechtmatigheid` en wat is toegevoegd of vervallen.
 * @returns {Eis[]}  In de volgorde van de bibliotheek.
 */
export function kiesEisen(invoer, niveau, bibliotheekstand) {
  throw new Error('nog niet gebouwd: kiesEisen');
}

// ------------------------------------------------------------------------------ 4. meetbaar maken

/**
 * Vult de open plekken van de gekozen eisen met waarden uit de aangeleverde bronnen. Elke waarde heeft
 * een letterlijk citaat dat in de bron staat (door code gecontroleerd) en een zekerheid uit een vaste
 * regel per soort bron. Een gevonden waarde krijgt status 'voorgesteld'; pas `beoordeelPlek` maakt haar geldend.
 * Plekken die al zijn beoordeeld blijven ongemoeid.
 * De signaalgever (het taalmodel) is optioneel en beslist niets: zijn signalen komen in `Eis.signalen`.
 * Faalt of ontbreekt hij, dan staat 'niet-gedraaid' met de reden in het logboek en verandert er verder niets.
 * @param {Dossier} dossier
 * @param {Object} middelen
 * @param {Bron[]} middelen.bronnen     De bronnen om in te zoeken; een lege lijst laat alle plekken 'open'.
 * @param {string} middelen.wanneer     ISO-tijdstip voor het logboek.
 * @param {(vraag: {eis: Eis, plekId: string, waarde: string|null, citaat: string|null}) => Promise<Signaal[]>} [middelen.signalen]
 *   Ingespoten signaalgever; de kern roept hem per gevulde plek aan.
 * @param {string[]} [middelen.eisIds]  Alleen deze eisen; standaard alle gekozen eisen.
 * @returns {Promise<Dossier>}
 * @throws {KernFout} 'dossier-definitief'.
 */
export async function maakMeetbaar(dossier, middelen) {
  throw new Error('nog niet gebouwd: maakMeetbaar');
}

/**
 * Legt het oordeel van de ambtenaar over één open plek vast: akkoord met het voorstel, een eigen
 * waarde, of afwijzen (de plek blijft dan '[INVULLEN: …]').
 * @param {Dossier} dossier
 * @param {string} plekId        `OpenPlek.id`.
 * @param {Oordeel & {waarde?: string}} oordeel  `waarde` is verplicht bij 'eigen-waarde'; `reden` bij 'eigen-waarde' en 'afgewezen'.
 * @returns {Dossier}
 * @throws {KernFout} 'plek-onbekend', 'reden-verplicht', 'waarde-verplicht', 'geen-voorstel' (akkoord zonder voorstel), 'dossier-definitief'.
 */
export function beoordeelPlek(dossier, plekId, oordeel) {
  throw new Error('nog niet gebouwd: beoordeelPlek');
}

// ------------------------------------------------------------------------------ 5. wijzigen met reden

/**
 * Past een wijziging met reden toe: een eis toevoegen, een eis weghalen, een ander niveau dan het
 * voorstel, of een eerdere wijziging intrekken. De kern kent `id`, `status` en `zaakId` toe en rekent
 * eisen en poort opnieuw uit. Wat direct geldt en wat op het Kantoor wacht:
 * - toevoegen: de eis staat er meteen bij, gemarkeerd; hij is pas rechtmatig na akkoord van het Kantoor.
 * - weghalen: geldt meteen; een kern-eis (regel 'R-KERN') blijft staan tot het Kantoor akkoord geeft;
 *   een wettelijke eis kan niet weg.
 * - niveau hoger: geldt meteen. Niveau lager: wacht op het Kantoor; tot dan gelden de eisen van het niveau volgens de regels.
 * - intrekken: geldt meteen, zolang het Kantoor nog niet heeft besloten.
 * @param {Dossier} dossier
 * @param {Pick<Wijziging, 'soort'|'redenSoort'|'reden'|'door'> & Partial<Wijziging>} wijziging
 * @returns {Dossier}
 * @throws {KernFout} 'reden-verplicht', 'eis-onbekend', 'eis-wettelijk', 'niveau-ongeldig' (onder 2 of gelijk aan het voorstel),
 *   'wijziging-onbekend', 'al-besloten', 'dossier-definitief'.
 */
export function pasWijzigingToe(dossier, wijziging) {
  throw new Error('nog niet gebouwd: pasWijzigingToe');
}

// ------------------------------------------------------------------------------ 6. het Kantoor

/**
 * Zet zaken in de wachtrij van het Kantoor. Twee soorten zending:
 * - `{dossier, door}`: elke wijziging die nog geen zaak heeft wordt een zaak, plus één zaak 'rechtmatigheid'
 *   voor de gekozen eisen die het Kantoor nog niet beoordeelde. Het dossier krijgt de zaak-id's terug.
 * - `{signalen, wanneer}`: elk Wetwacht-signaal wordt een zaak 'eis-wijzigen' met herkomst 'wetwacht'.
 * Niets wordt dubbel ingestuurd: dezelfde wijziging of hetzelfde signaal geeft geen tweede zaak.
 * @param {Kantoor|null} kantoor  De stand tot nu toe; null is een leeg Kantoor.
 * @param {{dossier: Dossier, door: Door} | {signalen: Wetwachtsignaal[], wanneer: string}} zending
 * @returns {{kantoor: Kantoor, dossier: Dossier|null}}  `dossier` is null bij een zending van signalen.
 */
export function stuurNaarKantoor(kantoor, zending) {
  throw new Error('nog niet gebouwd: stuurNaarKantoor');
}

/**
 * Legt het besluit van een jurist over één zaak vast en werkt de bibliotheeklaag bij. Alleen een mens
 * met rol 'kantoor' kan besluiten. Het besluit bereikt een dossier pas via `verwerkBesluiten`.
 * @param {Kantoor} kantoor
 * @param {string} zaakId
 * @param {Kantoorbesluit} besluit
 * @returns {Kantoor}
 * @throws {KernFout} 'zaak-onbekend', 'al-besloten', 'rol-ongeldig', 'reden-verplicht', 'tekst-verplicht' (bij 'aangepast').
 */
export function besluitKantoor(kantoor, zaakId, besluit) {
  throw new Error('nog niet gebouwd: besluitKantoor');
}

/**
 * Haalt de besluiten van het Kantoor het dossier in: neemt de bibliotheeklaag over, zet de status van
 * wijzigingen op 'goedgekeurd' of 'afgewezen', en rekent eisen, rechtmatigheid en poort opnieuw uit.
 * Een afgewezen toevoeging valt af; een goedgekeurde verlaging gaat gelden; een eis die het Kantoor
 * voor iedereen toevoegde of liet vervallen verschijnt of verdwijnt. Zonder nieuwe besluiten verandert er niets.
 * @param {Dossier} dossier
 * @param {Kantoor|null} kantoor
 * @param {string} wanneer  ISO-tijdstip voor het logboek.
 * @returns {Dossier}
 */
export function verwerkBesluiten(dossier, kantoor, wanneer) {
  throw new Error('nog niet gebouwd: verwerkBesluiten');
}

// ------------------------------------------------------------------------------ 7. de poort en het document

/**
 * De poort "mag definitief". Definitief kan alleen als elke gekozen eis rechtmatig is, geen wijziging
 * op het Kantoor wacht en geen 'weet-ik-niet' de uitkomst draagt. Open plekken en open vragen
 * blokkeren niet (het is een sjabloon) maar staan er als waarschuwing bij. Gelijk aan `dossier.poort`.
 * @param {Dossier} dossier
 * @returns {Poort}
 */
export function magDefinitief(dossier) {
  throw new Error('nog niet gebouwd: magDefinitief');
}

/**
 * Maakt het dossier definitief. Kan alleen als de poort open is; daarna weigert elke wijzigende functie.
 * @param {Dossier} dossier
 * @param {Door} door  Wie aftekent.
 * @returns {Dossier}  Met status 'definitief'.
 * @throws {KernFout} 'poort-dicht' (met de redenen in `fout.details`), 'dossier-definitief'.
 */
export function maakDefinitief(dossier, door) {
  throw new Error('nog niet gebouwd: maakDefinitief');
}

/**
 * Maakt het document van een dossier: de ene structuur waaruit scherm, Word, Markdown en CSV komen.
 * De aantallen staan in `tellingen`; geen weergave telt zelf. Een concept draagt de stempel 'CONCEPT'.
 * @param {Dossier} dossier
 * @param {{delen?: string[]}} [opties]  `delen`: welke soorten delen erin komen (standaard alle); weglaten verandert de tellingen niet.
 * @returns {Document}
 */
export function maakDocument(dossier, opties) {
  throw new Error('nog niet gebouwd: maakDocument');
}

/**
 * Zet een document om naar een bestand. Elke vorm bevat dezelfde eisen in dezelfde volgorde.
 * @param {Document} document
 * @param {'markdown'|'csv'|'html'|'docx'|'json'} vorm
 * @returns {Bestand}  `inhoud` is tekst, behalve bij 'docx' (bytes).
 * @throws {KernFout} 'vorm-onbekend'.
 */
export function exporteer(document, vorm) {
  throw new Error('nog niet gebouwd: exporteer');
}

// ------------------------------------------------------------------------------ 8. opslaan en laden

/**
 * Maakt van een dossier de tekst om op te slaan (JSON, vaste sleutelvolgorde). Waar de tekst blijft
 * (bestand, localStorage, D1) bepaalt de aanroeper.
 * @param {Dossier} dossier
 * @returns {string}
 */
export function bewaar(dossier) {
  throw new Error('nog niet gebouwd: bewaar');
}

/**
 * Leest een opgeslagen dossier, controleert de vorm en zet een oudere vorm om naar de huidige.
 * Rekent niets opnieuw uit: wat is opgeslagen komt terug (`bewaar(laad(t))` is gelijk aan `t`).
 * @param {string} tekst
 * @returns {Dossier}
 * @throws {KernFout} 'dossier-onleesbaar', 'vorm-onbekend'.
 */
export function laad(tekst) {
  throw new Error('nog niet gebouwd: laad');
}
