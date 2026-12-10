// De gegevensvormen van de kern. Alleen JSDoc: dit bestand bevat geen code.
// Alles hier is gewone JSON (geen Date, geen Map, geen functies), zodat een dossier ongewijzigd
// in een bestand, in localStorage, in D1 en over de API past.
//
// Vaste afspraken voor alle vormen:
// - Tijd is een ISO-tekst ('2026-12-10T09:30:00.000Z'). De kern leest nooit zelf de klok: wie een
//   functie aanroept geeft `wanneer` mee in `Door`.
// - 'weet-ik-niet' is een geldig antwoord. Het geeft nooit stil een lagere uitkomst: de kern rekent
//   met de hoogste waarde die het antwoord nog kan opleveren en zet een melding in `Niveau.meldingen`.
// - Niveaus zijn getallen: K en D 1 t/m 4, SEAL 2 t/m 4 (ondergrens 2).
// - Geen SVB- of ATLAS-velden (`svb`, `svbMaatregelen`): die komen de kern niet in.
// Concept, opgesteld met hulp van AI; geen juridisch advies.

/**
 * Antwoord op een ja/nee-vraag. Een ontbrekend antwoord telt als 'weet-ik-niet'.
 * @typedef {'ja'|'nee'|'weet-ik-niet'} Antwoord
 */

/**
 * Wie iets doet en wanneer. Hoort bij elk besluit; een taalmodel kan nooit `Door` zijn.
 * @typedef {Object} Door
 * @property {string} wie       Naam van de persoon.
 * @property {'ambtenaar'|'jurist'|'kantoor'} rol  Rol waarin de persoon handelt; 'kantoor' is een jurist van het Kantoor.
 * @property {string} wanneer   ISO-tijdstip, meegegeven door de aanroeper.
 * @property {string} [functie] Functie of afdeling, voor de aftekening in het document.
 */

// ---------------------------------------------------------------------------------------- invoer

/**
 * Wat de ambtenaar opgeeft. Alle velden mogen bij het begin leeg zijn; `Niveau.meldingen` zegt wat nog ontbreekt.
 * @typedef {Object} Invoer
 * @property {string} naam              Korte naam van de tender, komt in de kop van het document.
 * @property {string} organisatie       Naam van de aanbestedende organisatie, vrije tekst.
 * @property {'gemeente'|'provincie'|'waterschap'|'rijk'|'samenwerking'|'onbekend'} organisatieSoort  Bestuurslaag; stuurt alleen teksten (GIBIT of ARBIT), niet het niveau.
 * @property {string|null} tendersoort  Id uit `Naslag.tendersoorten`; 'weet-ik-niet' als de ambtenaar het niet weet; null zolang niets is gekozen (telt als 'weet-ik-niet').
 * @property {string} omschrijving      Vrije omschrijving en richtlijnen van de tender. Stuurt niets zelf; `stelVoor` leest hieruit voorstellen.
 * @property {Object<string, Antwoord>} gegevens  Per gegevenssoort (id uit `Naslag.gegevenssoorten`) of die een rol speelt. Een ontbrekende soort telt als 'weet-ik-niet'.
 * @property {Scope} scope              Wat de leverancier doet en hoe groot de opdracht is.
 * @property {Object<string, Voorwaarde>} voorwaarden  Antwoorden op de open vragen bij wettelijke voorwaarden (sleutel: id uit `Naslag.voorwaarden`, bijvoorbeeld 'nis2').
 */

/**
 * De scope van de opdracht. Bepaalt samen met niveau en tendersoort welke eisen gelden.
 * @typedef {Object} Scope
 * @property {string[]} leveringsmodel  Ids uit `Naslag.scopes` ('saas', 'hosting', 'beheer', 'advies', 'standaardsoftware'); leeg is onbekend, dan valt niets af op scope.
 * @property {number|null} applicaties  Aantal applicaties in de opdracht; null is onbekend, dan valt niets af op omvang.
 * @property {Antwoord} toegangLeverancier  Heeft de leverancier toegang tot gegevens van de opdrachtgever? Alleen 'nee' met `toegangOnderbouwing` laat eisen afvallen.
 * @property {string} toegangOnderbouwing  Waaruit blijkt dat de leverancier geen toegang heeft; leeg is niet onderbouwd.
 */

/**
 * Antwoord op een wettelijke voorwaarde ("valt uw organisatie onder NIS2?").
 * @typedef {Object} Voorwaarde
 * @property {Antwoord} antwoord    'weet-ik-niet' houdt de eis erin en geeft een open vraag.
 * @property {string} onderbouwing  Verplicht bij 'nee'; zonder onderbouwing blijft de eis staan.
 */

// ---------------------------------------------------------------------------------------- niveau

/**
 * De uitkomst van de matrix K × D met de hele afleiding.
 * @typedef {Object} Niveau
 * @property {1|2|3|4} K           Kritikaliteit uit de tabel per tendersoort (hoe lang kan de organisatie zonder).
 * @property {1|2|3|4} D           Gegevensklasse: het hoogste van de tabel per tendersoort en de opgegeven gegevens.
 * @property {2|3|4} eis           Het niveau dat de regels geven (harde eis, nooit onder 2).
 * @property {2|3|4} streef        Streefniveau; nooit lager dan `eis`. Hoger dan `eis` betekent: weegt mee bij de gunning.
 * @property {2|3|4} geldend       Het niveau waarmee de eisen worden gekozen: `eis`, tenzij een wijziging van het niveau geldt (hoger direct; lager pas na akkoord van het Kantoor).
 * @property {Niveaustap[]} stappen  Elke toegepaste regel in volgorde, met reden en bron. Samen de volledige afleiding.
 * @property {Melding[]} meldingen   Wat de ambtenaar moet weten of nog moet doen (onbekende antwoorden, tegenspraak, richtlijn botst met een eis).
 * @property {string[]} uitleg      Hooguit vier zinnen in gewone taal voor het scherm; zelfde inhoud als `stappen`, zonder regel-id's.
 * @property {'K'|'D'|'beide'|'vloer'|'verzwaring'|'wettelijk-minimum'|'onbekend'} bepalend  Wat de eis bepaalt; 'onbekend' als een 'weet-ik-niet' de uitkomst draagt.
 */

/**
 * Eén toegepaste regel in de afleiding van het niveau.
 * @typedef {Object} Niveaustap
 * @property {'K'|'D'|'cel'|'vloer'|'verzwaring'|'wettelijk-minimum'|'streef'|'onbekend'|'wijziging'} stap  Het onderdeel van de berekening.
 * @property {string} regel    Id van de regel in de gegevensbundel (bijvoorbeeld 'K-B', 'D-GEGEVENS', 'CEL-K2-D3').
 * @property {string} uitkomst Wat de regel oplevert, kort ('K2', 'D3', 'eis 3').
 * @property {string} reden    Waarom de regel van toepassing is, in gewone taal.
 * @property {string} bron     Vindplaats van de regel (document en plaats); nooit leeg.
 */

/**
 * Een melding aan de ambtenaar.
 * @typedef {Object} Melding
 * @property {string} code      Vaste code, bijvoorbeeld 'tendersoort-onbekend', 'gegevens-onbekend', 'richtlijn-botst', 'verlaging-wacht-op-kantoor'.
 * @property {'info'|'let-op'|'blokkeert'} ernst  'blokkeert' houdt de poort "mag definitief" dicht.
 * @property {string} tekst     De melding in gewone taal.
 * @property {string} [veld]    Het invoerveld waar de melding bij hoort ('tendersoort', 'gegevens.bijzonder', 'scope.applicaties').
 */

// ---------------------------------------------------------------------------------------- eisen

/**
 * Een eis in een dossier: een eis uit de bibliotheek of een toegevoegde eis, met zijn stand in deze tender.
 * Het dossier bevat alle eisen van de bibliotheek, elk met status 'gekozen' of 'afgevallen'.
 * @typedef {Object} Eis
 * @property {string} id          Id uit de bibliotheek, of 'eigen-<n>' voor een toegevoegde eis.
 * @property {string} titel       Korte naam van de eis.
 * @property {string[]} tekst     De leden van de eis, in volgorde. Open plekken staan erin als '[INVULLEN: …]' tot ze zijn ingevuld.
 * @property {string} hoofdstuk   Hoofdstuk in het contract ('Algemeen', 'Gegevens', …); bepaalt de plaats in het document.
 * @property {'artikel'|'bijlage'} soort  Een artikel in het contract of een bijlage erbij.
 * @property {'contract'|'pve'|'geschiktheid'|'gunning'} vorm  Waar de eis in de aanbesteding terechtkomt: contractbepaling, programma van eisen, geschiktheidseis of gunningscriterium.
 * @property {string} bron        Openbare vindplaats waar de eis op steunt; nooit leeg bij een eis uit de bibliotheek.
 * @property {boolean} wettelijk  Wettelijke minimumeis: valt nooit af op scope en kan niet worden weggehaald.
 * @property {'bibliotheek'|'toegevoegd'} herkomst  Uit de bibliotheek, of door ambtenaar of jurist toegevoegd.
 * @property {'gekozen'|'afgevallen'} status  Geldt de eis voor deze tender?
 * @property {string} regel       De regel die de status bepaalt ('R-NIVEAU', 'R-KERN', 'R-SCOPE', …) of 'wijziging' als een mens dat deed.
 * @property {string} reden       Waarom de eis is gekozen of waarom hij is afgevallen; nooit leeg.
 * @property {string|null} wijzigingId  De wijziging die de status bepaalt, anders null.
 * @property {string[]} openVragen  Ids van voorwaarden die nog 'weet-ik-niet' zijn en waardoor de eis voorlopig blijft staan.
 * @property {OpenPlek[]} plekken   De open plekken in de tekst; leeg als de eis er geen heeft.
 * @property {Signaal[]} signalen   Signalen bij deze eis (taalmodel, Wetwacht, botsing met een richtlijn). Een signaal verandert nooit iets.
 * @property {Rechtmatigheid} rechtmatigheid  Het oordeel van het Kantoor over deze eis.
 */

/**
 * Een open plek in een eis en wat ervoor is gevonden.
 * @typedef {Object} OpenPlek
 * @property {string} id          Uniek binnen het dossier: '<eisId>#<n>'.
 * @property {number} lid         Index van het lid in `Eis.tekst` waar de plek staat.
 * @property {string} label       Wat er moet komen, zoals het in de eis staat ('aantal', 'percentage, voorstel 10').
 * @property {string|null} grootheid  Id van de meetregel die bij de plek hoort, of null als geen regel de plek kent.
 * @property {'open'|'voorgesteld'|'akkoord'|'eigen-waarde'|'afgewezen'} status  'voorgesteld': het systeem vond een waarde; de andere drie zijn het oordeel van de ambtenaar.
 * @property {string|null} waarde   De waarde die nu geldt (voorstel of eigen waarde); null als er geen is.
 * @property {string|null} citaat   Het letterlijke citaat waar de waarde in staat; null bij een eigen waarde of geen vondst.
 * @property {Bronverwijzing|null} bron  Waar het citaat vandaan komt.
 * @property {Zekerheid|null} zekerheid  Volgt uit een vaste regel per soort bron, nooit uit een taalmodel.
 * @property {Kandidaat[]} alternatieven  Andere gevonden waarden, in de vaste volgorde van bronsoorten.
 * @property {Oordeel|null} oordeel  Wie de plek beoordeelde; null zolang niemand dat deed.
 */

/**
 * Een andere gevonden waarde voor een open plek.
 * @typedef {Object} Kandidaat
 * @property {string} waarde          De gevonden waarde.
 * @property {string} citaat          Letterlijk citaat uit de bron.
 * @property {Bronverwijzing} bron    Herkomst van het citaat.
 * @property {Zekerheid} zekerheid    Zekerheid volgens de vaste regel.
 */

/**
 * Verwijzing naar een plaats in een bron.
 * @typedef {Object} Bronverwijzing
 * @property {string} id       Id van de bron in het bronnencorpus.
 * @property {string} titel    Titel van de bron.
 * @property {'inkoper'|'wet'|'norm'|'handreiking'|'beleid'|'voorwaarden'|'aanbesteding'} soort  Soort bron; bepaalt volgorde en zekerheid.
 * @property {string} plaats   Vindplaats in de bron ('art. 33 lid 1', 'p. 23').
 */

/**
 * Zekerheid van een gevonden waarde.
 * @typedef {Object} Zekerheid
 * @property {number} procent  0 t/m 100.
 * @property {string} regel    Id van de regel die het percentage geeft ('Z-WET', 'Z-NORM', 'Z-WAARDE-NIET-IN-CITAAT', …).
 * @property {string} uitleg   De regel in één zin.
 */

/**
 * Het oordeel van de ambtenaar over een open plek.
 * @typedef {Object} Oordeel
 * @property {'akkoord'|'eigen-waarde'|'afgewezen'} oordeel  Wat de ambtenaar besloot.
 * @property {string} reden   Verplicht bij 'eigen-waarde' en 'afgewezen'.
 * @property {Door} door      Wie en wanneer.
 */

/**
 * Een signaal: een aanwijzing die een mens helpt kijken. Een signaal beslist niets en verandert geen status.
 * @typedef {Object} Signaal
 * @property {'taalmodel'|'wetwacht'|'regel'} van  Wie het signaal geeft.
 * @property {string} soort   Vaste soort ('past-niet-bij-eis', 'richtlijn-botst', 'wet-gewijzigd', 'niet-gedraaid').
 * @property {string} tekst   Het signaal in gewone taal.
 * @property {number} [sterkte]  0 t/m 1, alleen als de gever een getal levert.
 * @property {string} [plekId]   De open plek waar het signaal over gaat.
 */

/**
 * Het oordeel van het Kantoor over de rechtmatigheid van een eis.
 * @typedef {Object} Rechtmatigheid
 * @property {'rechtmatig'|'niet-beoordeeld'|'bij-kantoor'|'afgewezen'} status  Alleen 'rechtmatig' laat de poort open.
 * @property {string|null} zaakId   De Kantoorzaak waar het oordeel uit volgt of waarin het wacht.
 * @property {string|null} sinds    ISO-tijdstip van het oordeel.
 * @property {string} toelichting   Eén zin: waarom deze status.
 */

// ---------------------------------------------------------------------------------------- wijzigingen

/**
 * Een besluit van ambtenaar of jurist dat de eisenset of het niveau verandert. Altijd met reden.
 * @typedef {Object} Wijziging
 * @property {string} id            Volgnummer binnen het dossier ('w1', 'w2', …); de kern kent het toe.
 * @property {'toevoegen'|'weghalen'|'niveau'|'intrekken'} soort  Eis erbij, eis eraf, ander niveau dan het voorstel, of een eerdere wijziging intrekken.
 * @property {'tenderspecifiek'|'fout-in-systeem'} redenSoort  Geldt het alleen voor deze tender, of moet het overal anders?
 * @property {string} reden         De reden in eigen woorden; minstens tien tekens.
 * @property {Door} door            Wie en wanneer.
 * @property {string} [eisId]       Bij 'weghalen': de eis die weg moet.
 * @property {NieuweEis} [eis]      Bij 'toevoegen': de nieuwe eis.
 * @property {2|3|4} [naar]         Bij 'niveau': het gewenste niveau.
 * @property {string} [wijzigingId] Bij 'intrekken': de wijziging die vervalt.
 * @property {'geldt'|'wacht-op-kantoor'|'goedgekeurd'|'afgewezen'|'ingetrokken'} status  De kern zet dit; zie ONTWERP.md voor welke wijziging direct geldt.
 * @property {string|null} zaakId   De Kantoorzaak van deze wijziging, zodra ze is verstuurd.
 */

/**
 * Een eis die iemand toevoegt.
 * @typedef {Object} NieuweEis
 * @property {string} titel       Korte naam.
 * @property {string[]} tekst     De leden.
 * @property {string} hoofdstuk   Hoofdstuk waarin de eis komt.
 * @property {string} bron        Vindplaats waar de eis op steunt; mag leeg zijn, het Kantoor beoordeelt dat.
 * @property {'contract'|'pve'|'geschiktheid'|'gunning'} [vorm]  Waar de eis terechtkomt; standaard 'contract'.
 */

// ---------------------------------------------------------------------------------------- dossier

/**
 * Eén tender van de eerste vraag tot het printbare contract. De enige vorm die wordt opgeslagen.
 * Het dossier is altijd in zichzelf kloppend: `niveau` en `eisen` zijn uitgerekend uit `invoer` en `wijzigingen`.
 * @typedef {Object} Dossier
 * @property {1} vorm             Versie van deze JSON-vorm; `laad` zet oudere vormen om.
 * @property {string} id          Kenmerk van het dossier; de aanroeper geeft het mee.
 * @property {string} bundel      Versie van de gegevensbundel waarmee is gerekend.
 * @property {'concept'|'definitief'} status  'definitief' kan alleen via `maakDefinitief`; daarna is het dossier bevroren.
 * @property {Invoer} invoer      Wat de ambtenaar opgaf.
 * @property {Niveau} niveau      De uitkomst van de matrix.
 * @property {Eis[]} eisen        Alle eisen van de bibliotheek plus toegevoegde eisen, elk gekozen of afgevallen.
 * @property {Wijziging[]} wijzigingen  Alle wijzigingen in volgorde, ook ingetrokken en afgewezen.
 * @property {Object<string, Bibliotheekstand>} bibliotheekstand  De laag van het Kantoor over de bibliotheek zoals dit dossier die het laatst zag (via `verwerkBesluiten`); leeg bij het begin.
 * @property {Logregel[]} logboek  Alles wat er gebeurde, in volgorde; wordt alleen aangevuld.
 * @property {Poort} poort        De uitkomst van "mag definitief", bijgewerkt bij elke stap.
 */

/**
 * Eén regel in het logboek.
 * @typedef {Object} Logregel
 * @property {string} wanneer   ISO-tijdstip.
 * @property {'regel'|'ambtenaar'|'jurist'|'kantoor'|'taalmodel'} wie  Een vaste regel, een mens, of het taalmodel (dat alleen signalen of voorstellen kan loggen).
 * @property {string} naam      Naam van de persoon; leeg bij 'regel' en 'taalmodel'.
 * @property {string} actie     Vaste code ('begonnen', 'invoer-gewijzigd', 'niveau-bepaald', 'eisen-gekozen', 'plek-gevuld', 'plek-beoordeeld', 'wijziging', 'naar-kantoor', 'besluit-verwerkt', 'definitief', 'niet-gedraaid').
 * @property {string} tekst     Wat er gebeurde, in één zin.
 * @property {string} [reden]   De opgegeven reden, als de actie er een vraagt.
 */

/**
 * De poort "mag definitief".
 * @typedef {Object} Poort
 * @property {boolean} mag            Waar als geen reden blokkeert.
 * @property {Poortreden[]} redenen   Waarom niet, of wat nog aandacht vraagt.
 */

/**
 * Eén reden bij de poort.
 * @typedef {Object} Poortreden
 * @property {'eis-niet-rechtmatig'|'wacht-op-kantoor'|'weet-ik-niet'|'invoer-onvolledig'|'open-plek'|'open-vraag'} code  Soort reden.
 * @property {boolean} blokkeert  Waar: definitief kan niet. Onwaar: alleen een waarschuwing.
 * @property {string} tekst       De reden in gewone taal.
 * @property {string[]} eisIds    De eisen waar het om gaat; leeg als de reden niet over eisen gaat.
 */

// ---------------------------------------------------------------------------------------- Kantoor

/**
 * De stand van het Kantoor: de wachtrij en wat het Kantoor aan de bibliotheek veranderde.
 * Eén Kantoor voor alle dossiers. De aanroeper bewaart deze vorm; de kern rekent er alleen mee.
 * @typedef {Object} Kantoor
 * @property {1} vorm                    Versie van deze JSON-vorm.
 * @property {Kantoorzaak[]} zaken       Alle zaken, open en besloten, in volgorde van binnenkomst.
 * @property {Object<string, Bibliotheekstand>} bibliotheek  Per eis-id wat het Kantoor besliste; ligt als laag over de bibliotheek uit de bundel.
 * @property {boolean} [voorbeeld]       Waar bij het voorbeeld-Kantoor van `voorbeeldKantoor`: de eerste zaak is een voorbeeldbesluit, geen echt oordeel.
 */

/**
 * Eén zaak bij het Kantoor.
 * @typedef {Object} Kantoorzaak
 * @property {string} id               Volgnummer ('z1', 'z2', …); de kern kent het toe.
 * @property {'eis-toevoegen'|'eis-weghalen'|'eis-wijzigen'|'niveau-verlagen'|'rechtmatigheid'|'ter-kennisname'} soort  Waar de zaak over gaat. 'ter-kennisname': een eis die alleen voor één tender is weggehaald; houdt de poort niet dicht.
 * @property {Zaakherkomst} herkomst   Waar de zaak vandaan komt.
 * @property {Zaakvoorstel} voorstel   Wat er wordt voorgesteld.
 * @property {'open'|'besloten'|'ingetrokken'} status  Open zaken staan in de wachtrij. 'ingetrokken': de indiener trok de wijziging in; er valt niets meer te besluiten.
 * @property {Kantoorbesluit|null} besluit  Het besluit van de jurist; null zolang de zaak open is. 'terug-met-vraag' komt hier nooit in.
 * @property {Zaakgevolg|null} gevolg  Wat het besluit verandert; null zolang de zaak open is.
 * @property {Zaakvraag[]} [vragen]    Vragen waarmee het Kantoor de zaak terugstuurde, met het antwoord van de indiener zodra dat er is.
 */

/**
 * Herkomst van een zaak.
 * @typedef {Object} Zaakherkomst
 * @property {'dossier'|'wetwacht'|'voorbeeld'} van  Een wijziging in een dossier, een signaal van Wetwacht, of het voorbeeldbesluit van `voorbeeldKantoor`.
 * @property {string|null} dossierId     Het dossier, bij herkomst 'dossier'.
 * @property {string|null} wijzigingId   De wijziging in dat dossier.
 * @property {string|null} signaalId     Het Wetwacht-signaal, bij herkomst 'wetwacht'.
 * @property {string} wie                Wie instuurde (naam, of 'Wetwacht').
 * @property {string} wanneer            ISO-tijdstip van insturen.
 */

/**
 * Een vraag waarmee het Kantoor een zaak terugstuurt naar de indiener.
 * @typedef {Object} Zaakvraag
 * @property {string} vraag     De vraag van de jurist.
 * @property {Door} door        De jurist die haar stelde.
 * @property {{tekst: string, door: Door}|null} antwoord  Het antwoord van de indiener; null zolang de vraag openstaat.
 */

/**
 * Het voorstel in een zaak.
 * @typedef {Object} Zaakvoorstel
 * @property {string[]} eisIds        De eisen waar het over gaat (meerdere bij 'rechtmatigheid'; leeg bij een nieuwe eis).
 * @property {NieuweEis|null} eis     De nieuwe of gewijzigde eis, bij 'eis-toevoegen' en 'eis-wijzigen'.
 * @property {2|3|4|null} van         Bij 'niveau-verlagen': het niveau volgens de regels.
 * @property {2|3|4|null} naar        Bij 'niveau-verlagen': het gevraagde niveau.
 * @property {'tenderspecifiek'|'fout-in-systeem'|'nieuwe-wet'} redenSoort  Soort reden.
 * @property {string} reden           De reden van de indiener, of de samenvatting van het Wetwacht-signaal met vindplaats.
 */

/**
 * Het besluit van een jurist van het Kantoor.
 * @typedef {Object} Kantoorbesluit
 * @property {'goedgekeurd'|'afgewezen'|'aangepast'} uitkomst  'aangepast': goedgekeurd met de tekst uit `eis`.
 * @property {string} reden           Motivering van het besluit; verplicht.
 * @property {Door} door              De jurist; rol moet 'kantoor' zijn.
 * @property {NieuweEis|null} eis     De vastgestelde tekst, bij 'aangepast'.
 * @property {'alleen-deze-tender'|'bibliotheek'} bereik  Geldt het besluit voor dit ene dossier, of voor iedereen?
 */

/**
 * Wat een besluit verandert.
 * @typedef {Object} Zaakgevolg
 * @property {string|null} dossierId    Het dossier waarin het besluit terugkomt; null als het alleen de bibliotheek raakt.
 * @property {Bibliotheekactie[]} bibliotheek  Wat er in de bibliotheek verandert; leeg bij 'alleen-deze-tender' of een afwijzing.
 */

/**
 * Eén verandering in de bibliotheek door een besluit.
 * @typedef {Object} Bibliotheekactie
 * @property {string} eisId   De eis; bij een nieuwe eis het nieuwe id ('kantoor-<zaakId>').
 * @property {'toevoegen'|'vervallen'|'tekst-wijzigen'|'rechtmatig'|'onrechtmatig'} actie  Wat er met de eis gebeurt.
 */

/**
 * De stand van één eis volgens het Kantoor.
 * @typedef {Object} Bibliotheekstand
 * @property {'rechtmatig'|'afgewezen'|'vervallen'} status  Het geldende oordeel.
 * @property {string} zaakId        De zaak waar dit uit volgt.
 * @property {string} sinds         ISO-tijdstip van het besluit.
 * @property {NieuweEis|null} eis   De vastgestelde tekst als het Kantoor een eis toevoegde of wijzigde; anders null.
 */

/**
 * Een signaal van Wetwacht: een nieuwe wet of uitspraak die eisen kan raken. Wetwacht stelt voor, een jurist beslist.
 * @typedef {Object} Wetwachtsignaal
 * @property {string} id           Id van het signaal bij Wetwacht.
 * @property {string} titel        Titel van de wet, wijziging of uitspraak.
 * @property {string} vindplaats   Officiële vindplaats (Staatsblad, ECLI, wetten.overheid.nl).
 * @property {string} datum        ISO-datum van publicatie.
 * @property {string[]} eisIds     De eisen die het signaal volgens de koppeltabel raakt.
 * @property {string} samenvatting Wat er verandert, in één of twee zinnen.
 */

// ---------------------------------------------------------------------------------------- document

/**
 * De structuur waaruit scherm, Word, Markdown en CSV worden gemaakt. Wordt alleen door `maakDocument` gemaakt,
 * zodat elke weergave dezelfde eisen en dezelfde aantallen toont.
 * @typedef {Object} Document
 * @property {string} titel         Titel van het document.
 * @property {string} kenmerk       Het id van het dossier.
 * @property {'concept'|'definitief'} status  Gelijk aan `Dossier.status`.
 * @property {string} stempel       Wat groot op het document staat ('CONCEPT' of 'DEFINITIEF').
 * @property {string} datum         ISO-tijdstip van de laatste regel in het logboek.
 * @property {Tellingen} tellingen  De aantallen; elke weergave toont deze getallen en telt niet zelf.
 * @property {Deel[]} delen         De hoofdstukken in volgorde.
 * @property {string} voetnoot      Vaste regel onderaan (concept, geen juridisch advies, versie van de bundel).
 */

/**
 * De aantallen van een document.
 * @typedef {Object} Tellingen
 * @property {number} gekozen       Eisen met status 'gekozen', toegevoegde meegeteld.
 * @property {number} afgevallen    Eisen met status 'afgevallen', weggehaalde meegeteld.
 * @property {number} toegevoegd    Gekozen eisen met herkomst 'toegevoegd'.
 * @property {number} weggehaald    Eisen die door een wijziging zijn afgevallen.
 * @property {number} openPlekken   Open plekken in gekozen eisen zonder geldende waarde.
 * @property {number} nietRechtmatig  Gekozen eisen waarvan de rechtmatigheid niet 'rechtmatig' is.
 */

/**
 * Een hoofdstuk van het document.
 * @typedef {Object} Deel
 * @property {'samenvatting'|'niveau'|'eisen'|'afgevallen'|'wijzigingen'|'open-punten'|'verantwoording'|'logboek'} soort  Vaste soort; een weergave mag delen weglaten maar niet zelf samenstellen.
 * @property {string} titel     Kop van het deel.
 * @property {Blok[]} blokken   De inhoud in volgorde.
 */

/**
 * Een blok inhoud. Welke velden gevuld zijn hangt af van `soort`.
 * @typedef {Object} Blok
 * @property {'kop'|'alinea'|'lijst'|'tabel'|'eis'|'melding'} soort  Soort blok.
 * @property {string} [tekst]        Bij 'kop', 'alinea' en 'melding'.
 * @property {string[]} [punten]     Bij 'lijst'.
 * @property {string[]} [kolommen]   Bij 'tabel': de kolomkoppen.
 * @property {string[][]} [rijen]    Bij 'tabel': de rijen, elke rij even lang als `kolommen`.
 * @property {DocumentEis} [eis]     Bij 'eis'.
 * @property {'info'|'let-op'|'blokkeert'} [ernst]  Bij 'melding'.
 */

/**
 * Een eis zoals hij in het document staat: de tekst met de geldende waarden ingevuld.
 * @typedef {Object} DocumentEis
 * @property {string} id            Id van de eis.
 * @property {string} nummer        Artikelnummer in dit document ('3.2').
 * @property {string} titel         Titel.
 * @property {string[]} leden       De leden met ingevulde waarden; een plek zonder waarde blijft '[INVULLEN: …]'.
 * @property {string} bron          Vindplaats van de eis.
 * @property {string} reden         Waarom de eis geldt.
 * @property {string[]} voetnoten   Per ingevulde waarde: citaat, bron en zekerheid.
 * @property {string} markering     Leeg, of 'toegevoegd, wacht op het Kantoor', 'nog niet beoordeeld door het Kantoor', …
 */

// ---------------------------------------------------------------------------------------- naslag

/**
 * Alles wat een scherm nodig heeft om keuzes te tonen. Komt uit de gegevensbundel.
 * @typedef {Object} Naslag
 * @property {string} bundel   Versie van de gegevensbundel.
 * @property {{id: string, naam: string, groep: string, K: number, D: number}[]} tendersoorten  De tendersoorten met hun vaste K en D.
 * @property {{id: string, naam: string, voorbeeld: string, D: number}[]} gegevenssoorten  De gegevenssoorten met hun D, in oplopende volgorde.
 * @property {{id: string, naam: string}[]} scopes   De leveringsmodellen.
 * @property {{id: string, vraag: string}[]} voorwaarden  De open vragen bij wettelijke voorwaarden.
 * @property {{k: number, naam: string, cellen: {d: number, eis: number, streef: number}[]}[]} matrix  De zestien cellen, voor "hoe is dit berekend".
 * @property {{k: Object<string, string>, d: Object<string, string>, niveau: Object<string, string>}} namen  Gewone-taalnamen van K1–K4, D1–D4 en SEAL 2–4.
 * @property {{id: string, titel: string, hoofdstuk: string}[]} eisen  De bibliotheek in het kort (voor zoeken en tellen).
 * @property {{id: string, titel: string, invoer: Invoer}[]} voorbeelden  Uitgewerkte casussen om mee te beginnen.
 */

/**
 * Wat `stelVoor` uit een vrije omschrijving leest. Een voorstel is nooit een keuze: de ambtenaar neemt het over of niet.
 * @typedef {Object} Voorstel
 * @property {{id: string, naam: string, woorden: string[]}[]} tendersoorten  Passende tendersoorten, beste eerst, met de woorden waarop ze zijn herkend.
 * @property {Object<string, string[]>} gegevens   Per herkende gegevenssoort de woorden waarop ze is herkend.
 * @property {Melding[]} meldingen  Richtlijnen in de tekst die botsen met een eis ("hosting buiten de EU").
 */

/**
 * Een bron waarin `maakMeetbaar` naar waarden zoekt. De aanroeper levert de bronnen aan.
 * @typedef {Object} Bron
 * @property {string} id        Id van de bron.
 * @property {string} titel     Titel.
 * @property {'inkoper'|'wet'|'norm'|'handreiking'|'beleid'|'voorwaarden'|'aanbesteding'} soort  Soort bron.
 * @property {{plaats: string, tekst: string}[]} passages  De tekst in stukken, elk met een vindplaats.
 */

/**
 * Een bestand dat `exporteer` teruggeeft.
 * @typedef {Object} Bestand
 * @property {string} naam      Bestandsnaam met extensie.
 * @property {string} mime      MIME-type.
 * @property {string|Uint8Array} inhoud  Tekst (Markdown, CSV, HTML, JSON) of bytes (Word).
 */

export {};
