// Het publieke oppervlak van de kern: de enige functies die een scherm of de API aanroept.
// Twintig functies en één hulpfunctie voor bronnen (`bronnenUitCorpus`). Alles is zuiver: dezelfde invoer geeft dezelfde uitvoer, een dossier wordt nooit
// ter plekke gewijzigd (dossier erin, nieuw dossier eruit) en de kern leest geen klok, schijf of netwerk.
// Alleen `maakMeetbaar` is asynchroon, omdat de ingespoten signaalgever (het taalmodel) dat is.
//
// Laden:
//   Node, Worker, tests:   import * as Kern from '<pad>/kern/index.js'
//   Scherm (ook file://):  <script src="<pad>/kern/dist/kern.js"></script>  → globalThis.Kern
// Dit bestand bevat geen regels: elk lichaam roept de module aan met de standaardbundel (`BUNDEL`) en,
// waar de module opnieuw moet rekenen, met `REKEN` (de twee rekenfuncties, al aan de bundel gebonden).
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

import { BUNDEL } from './gegevens/bundel.js';
import * as Naslag from './naslag.js';
import * as Niveau from './niveau.js';
import * as Eisen from './eisen.js';
import * as Dossier from './dossier.js';
import * as Poort from './poort.js';
import * as Kantoor from './kantoor.js';
import * as Meetbaar from './meetbaar.js';
import * as Document from './document.js';
import * as Export from './export/index.js';
import * as Bronnen from './bronnen.js';
import * as Verschil from './verschil.js';

export { KernFout } from './fout.js';

// De twee rekenstappen waar het dossier op rust, aan de standaardbundel gebonden.
const REKEN = {
  bepaalNiveau: (invoer) => Niveau.bepaalNiveau(BUNDEL, invoer),
  kiesEisen: (invoer, niveau, bibliotheekstand) => Eisen.kiesEisen(BUNDEL, invoer, niveau, bibliotheekstand),
};

// ------------------------------------------------------------------------------ 1. naslag en voorstel

/**
 * Alles wat een scherm nodig heeft om keuzes te tonen: tendersoorten en leveringsmodellen (met een korte
 * naam), gegevenssoorten, de vragen over wettelijke voorwaarden (een echte vraag met de toelichting apart),
 * de matrix, gewone-taalnamen, uitleg van de vaktermen (`begrippen`: SEAL, K en D in twee zinnen, de rest
 * in één, elk met een vindplaats) en voorbeeldcasussen. Komt uit de gegevensbundel.
 * @returns {Naslag}
 */
export function naslag() {
  return Naslag.naslag(BUNDEL);
}

/**
 * Leest uit een vrije omschrijving welke tendersoorten en gegevenssoorten passen, met vaste trefwoorden
 * (geen taalmodel), en geeft bij elk voorstel de woorden waarop het is herkend. Sluit de tekst een
 * gegevenssoort uit ("geen BSN", "zonder gezondheidsgegevens"), dan is het voorstel 'nee' (`uitgesloten`,
 * `antwoorden`). Geeft ook een melding als de tekst botst met een eis ("hosting buiten de EU").
 * Een voorstel verandert niets: het scherm biedt het aan en de ambtenaar neemt het over via `wijzigInvoer`.
 * @param {string} omschrijving  Vrije tekst van de ambtenaar; mag leeg zijn.
 * @returns {Voorstel}
 */
export function stelVoor(omschrijving) {
  return Naslag.stelVoor(BUNDEL, omschrijving);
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
  return Dossier.beginDossier(BUNDEL, REKEN, invoer, door, opties);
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
  return Dossier.wijzigInvoer(BUNDEL, REKEN, dossier, deel, door, reden);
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
  return Niveau.bepaalNiveau(BUNDEL, invoer);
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
  return Eisen.kiesEisen(BUNDEL, invoer, niveau, bibliotheekstand);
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
 * @param {Bron[]} [middelen.bronnen]   De bronnen om in te zoeken; een lege lijst laat alle plekken 'open'.
 * @param {() => Promise<Bron[]|Object>} [middelen.haalBronnen]  Zonder `bronnen`: een functie die ze ophaalt (bestand of API-adres) en de
 *   bronnen of het corpus teruggeeft. De kern leest zelf geen netwerk. Ontbreken beide, mislukt het ophalen of is de lijst leeg, dan 'geen-bronnen'.
 * @param {string} middelen.wanneer     ISO-tijdstip voor het logboek.
 * @param {(vraag: {eis: Eis, plekId: string, waarde: string|null, citaat: string|null}) => Promise<Signaal[]>} [middelen.signalen]
 *   Ingespoten signaalgever; de kern roept hem per gevulde plek aan.
 * @param {string[]} [middelen.eisIds]  Alleen deze eisen; standaard alle gekozen eisen.
 * @returns {Promise<Dossier>}
 * @throws {KernFout} 'dossier-definitief', 'geen-bronnen'.
 */
export async function maakMeetbaar(dossier, middelen) {
  return Meetbaar.maakMeetbaar(BUNDEL, dossier, middelen);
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
  return Meetbaar.beoordeelPlek(BUNDEL, dossier, plekId, oordeel);
}

/**
 * Zet het opgeslagen bronnencorpus (de vorm van `systeem/data/corpus.json`) om naar de bronnen voor
 * `maakMeetbaar`. De aanroeper haalt het corpus zelf op (bestand, API); de kern leest geen schijf of netwerk.
 * @param {{bronnen: {id: string, titel: string, soort: string}[], passages: {bronId: string, plaats: string, tekst: string}[]}} corpus
 * @returns {Bron[]}
 */
export function bronnenUitCorpus(corpus) {
  return Bronnen.bronnenUitCorpus(corpus);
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
  return Dossier.pasWijzigingToe(BUNDEL, REKEN, dossier, wijziging);
}

/**
 * Het verschil tussen twee standen van een dossier, bijvoorbeeld voor en na een antwoord: het niveau van en
 * naar, de eisen die erbij kwamen en eraf gingen (id en titel), de redenen van de poort die erbij kwamen en
 * verdwenen, en één zin om te tonen ("12 eisen erbij."). Vergelijkt alleen; rekent niets opnieuw uit.
 * @param {Dossier} voor
 * @param {Dossier} na
 * @returns {Verschil}
 */
export function verschil(voor, na) {
  return Verschil.verschil(voor, na);
}

// ------------------------------------------------------------------------------ 6. het Kantoor

/**
 * Zet zaken in de wachtrij van het Kantoor. Twee soorten zending:
 * - `{dossier, door, antwoorden?}`: elke wijziging die naar het Kantoor moet en nog geen zaak heeft wordt een
 *   zaak, plus één zaak 'rechtmatigheid' voor de gekozen eisen die het Kantoor nog niet beoordeelde. Een eis
 *   die alleen voor deze tender is weggehaald, gaat als zaak 'ter-kennisname' mee: die houdt de poort niet
 *   dicht. Een zaak over een ingetrokken wijziging sluit (status 'ingetrokken'). `antwoorden`
 *   (`[{zaakId, antwoord}]`) beantwoordt een vraag van het Kantoor. Het dossier krijgt de zaak-id's terug.
 * - `{signalen, wanneer}`: elk Wetwacht-signaal wordt een zaak 'eis-wijzigen' met herkomst 'wetwacht'.
 * Niets wordt dubbel ingestuurd: dezelfde wijziging of hetzelfde signaal geeft geen tweede zaak.
 * @param {Kantoor|null} kantoor  De stand tot nu toe; null is een leeg Kantoor.
 * @param {{dossier: Dossier, door: Door, antwoorden?: {zaakId: string, antwoord: string}[]} | {signalen: Wetwachtsignaal[], wanneer: string}} zending
 * @returns {{kantoor: Kantoor, dossier: Dossier|null}}  `dossier` is null bij een zending van signalen.
 * @throws {KernFout} 'zending-ongeldig', 'door-ongeldig', 'dossier-definitief', 'eis-onbekend' (signaal),
 *   'zaak-onbekend', 'geen-open-vraag', 'rol-ongeldig', 'reden-verplicht' (antwoord op een vraag).
 */
export function stuurNaarKantoor(kantoor, zending) {
  return Kantoor.stuurNaarKantoor(BUNDEL, REKEN, kantoor, zending);
}

/**
 * Legt het besluit van een jurist over één zaak vast en werkt de bibliotheeklaag bij. Alleen een mens
 * met rol 'kantoor' kan besluiten. Het besluit bereikt een dossier pas via `verwerkBesluiten`.
 * Met uitkomst 'terug-met-vraag' blijft de zaak open: de vraag (in `besluit.reden`) komt in `zaak.vragen`
 * en via `verwerkBesluiten` in `dossier.kantoorvragen`; de indiener antwoordt met `stuurNaarKantoor`.
 * Een zaak 'ter-kennisname' kent alleen 'goedgekeurd' (kennisgenomen; met bereik 'bibliotheek' vervalt de
 * eis voor iedereen).
 * @param {Kantoor} kantoor
 * @param {string} zaakId
 * @param {Kantoorbesluit | {uitkomst: 'terug-met-vraag', reden: string, door: Door}} besluit
 * @returns {Kantoor}
 * @throws {KernFout} 'zaak-onbekend', 'al-besloten', 'zaak-ingetrokken', 'door-ongeldig', 'rol-ongeldig',
 *   'besluit-ongeldig', 'vraag-staat-open', 'reden-verplicht', 'tekst-verplicht' (bij 'aangepast', en bij
 *   goedkeuren van een Wetwacht-zaak zonder nieuwe tekst).
 */
export function besluitKantoor(kantoor, zaakId, besluit) {
  return Kantoor.besluitKantoor(kantoor, zaakId, besluit);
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
  return Kantoor.verwerkBesluiten(BUNDEL, REKEN, dossier, kantoor, wanneer);
}

/**
 * Een Kantoor om een demo of een proef mee te beginnen: één besloten zaak waarin een als voorbeeld
 * gemerkte jurist de hele bibliotheek rechtmatig verklaart (`kantoor.voorbeeld === true`, de naam van
 * de jurist en de reden zeggen dat het geen echt besluit is). Zonder dit voorbeeld is elke eis
 * 'niet-beoordeeld' en wordt niets definitief. Gebruik: `verwerkBesluiten(dossier, voorbeeldKantoor(nu), nu)`,
 * of geef `voorbeeldKantoor(nu).bibliotheek` mee als `opties.bibliotheekstand` aan `beginDossier`.
 * @param {string} wanneer  ISO-tijdstip van het voorbeeldbesluit.
 * @returns {Kantoor}
 */
export function voorbeeldKantoor(wanneer) {
  return Kantoor.voorbeeldKantoor(BUNDEL, wanneer);
}

// ------------------------------------------------------------------------------ 7. de poort en het document

/**
 * De poort "mag definitief". Definitief kan alleen als elke gekozen eis rechtmatig is, geen wijziging
 * op het Kantoor wacht, geen vraag van het Kantoor openstaat en geen 'weet-ik-niet' de uitkomst draagt.
 * Open plekken en open vragen blokkeren niet (het is een sjabloon) maar staan er als waarschuwing bij.
 * Elke reden is een zin in gewone taal, met wie er iets aan moet doen en de technische velden apart;
 * `aanZet` zegt wie nu aan de beurt is (ambtenaar, kantoor of niemand). Gelijk aan `dossier.poort`.
 * @param {Dossier} dossier
 * @returns {Poort}
 */
export function magDefinitief(dossier) {
  return Poort.magDefinitief(dossier);
}

/**
 * Maakt het dossier definitief. Kan alleen als de poort open is; daarna weigert elke wijzigende functie.
 * @param {Dossier} dossier
 * @param {Door} door  Wie aftekent.
 * @returns {Dossier}  Met status 'definitief'.
 * @throws {KernFout} 'poort-dicht' (met de redenen in `fout.details`), 'dossier-definitief'.
 */
export function maakDefinitief(dossier, door) {
  return Poort.maakDefinitief(dossier, door);
}

/**
 * Maakt het document van een dossier: de ene structuur waaruit scherm, Word, Markdown en CSV komen.
 * De aantallen staan in `tellingen`, met één zin (`tellingen.zin`) en uitleg in zinnen die een scherm
 * letterlijk toont; geen weergave telt zelf. Het document is een volledig contract: aanhef en overwegingen,
 * de eisen (met de openbare bron en ingevulde waarden) en een ondertekenblok, ook in een concept. Een
 * concept draagt de stempel 'CONCEPT'; `voorlopig` en `aanZet` nemen het niveau en de poort over.
 * @param {Dossier} dossier
 * @param {{delen?: string[]}} [opties]  `delen`: welke soorten delen erin komen (standaard alle); weglaten verandert de tellingen niet.
 * @returns {Document}
 * @throws {KernFout} 'deel-onbekend'.
 */
export function maakDocument(dossier, opties) {
  return Document.maakDocument(BUNDEL, dossier, opties);
}

/**
 * Zet een document om naar een bestand. Elke vorm bevat dezelfde eisen in dezelfde volgorde.
 * @param {Document} document
 * @param {'markdown'|'csv'|'html'|'docx'|'json'} vorm
 * @returns {Bestand}  `inhoud` is tekst, behalve bij 'docx' (bytes).
 * @throws {KernFout} 'vorm-onbekend'.
 */
export function exporteer(document, vorm) {
  return Export.exporteer(document, vorm);
}

// ------------------------------------------------------------------------------ 8. opslaan en laden

/**
 * Maakt van een dossier de tekst om op te slaan (JSON, vaste sleutelvolgorde). Waar de tekst blijft
 * (bestand, localStorage, D1) bepaalt de aanroeper.
 * @param {Dossier} dossier
 * @returns {string}
 */
export function bewaar(dossier) {
  return Dossier.bewaar(dossier);
}

/**
 * Leest een opgeslagen dossier, controleert de vorm en zet een oudere vorm om naar de huidige.
 * Rekent niets opnieuw uit: wat is opgeslagen komt terug (`bewaar(laad(t))` is gelijk aan `t`).
 * @param {string} tekst
 * @returns {Dossier}
 * @throws {KernFout} 'dossier-onleesbaar', 'vorm-onbekend'.
 */
export function laad(tekst) {
  return Dossier.laad(tekst);
}
