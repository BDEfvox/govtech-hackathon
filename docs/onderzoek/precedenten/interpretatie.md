# Precedenten: wat ze betekenen voor onze bouw en pitch

*Geschreven op 9 december 2026 voor het team Inkooptafel. Interpreteert de vier feitelijke samenvattingen in deze map plus `docs/challenge-brief.md`. Deadline: donderdag 10 december, 14:00, via Alkemio.*

## Kern

1. Geen enkel precedent doet precies ons werk (eisen selecteren op soevereiniteitsniveau en reikwijdte, met een reden voor elke uitsluiting). De dichtstbijzijnde matchen op maar één dimensie, en de zoekopdrachten hadden vermelde dekkingsbeperkingen.
2. De dichtstbijzijnde match is Faiber's "Explainer-as-Code", winnaar van OneGov #1: een regelengine beslist en een gegenereerde uitleg volgt. Dat is onze architectuur. Het is één geval, gerapporteerd door de winnaar zelf.
3. Geen enkele OneGov-editie heeft juryeisen of juryleden gepubliceerd. "Wat wint" is inferentie uit de genoemde thema's: open source, publieke waarden, uitlegbaarheid, hergebruik binnen de overheid.
4. Onze eerste poort zijn de challenge-eigenaren (VNG Realisatie, DACC / AMS Institute), die per challenge het beste team kiezen. Bouw voor hun checklist: dekking ten opzichte van hun bibliotheek, een reden per uitsluiting, een bron per eis.
5. Bouwvolgorde: gesourcete catalogus → regeltabel en engine → één scherm met opgenomen / uitgesloten met reden / jouw beslissing → export → drie cases. GreenPT komt als laatste.
6. Laat het verschil zien in getallen: hetzelfde SEAL-niveau, andere reikwijdte, minder eisen, elk weggelaten met de reden. Draai het daarna tweemaal en laat het identieke resultaat zien.
7. Gebruik GreenPT alleen buiten de beslissing: om kandidaat-eisen te vinden in publieke bronnen tijdens het bouwen (door een mens goedgekeurd, met bronvermelding), en om in gewoon Nederlands een beslissing uit te leggen die de regels al namen. Toon een schakelaar "AI uit" die de selectie ongewijzigd laat.
8. Neem drie patronen over: catalogus → profiel → opgelost geheel (OSCAL), een regelgebaseerde controle van eisteksten op bekende fouten (Strimco), en eerlijk benoemen van je beperkingen (de winnaar van Gaia-X 2026 deed dat).
9. Positioneer de tool als het ontbrekende reikwijdtefilter na de eigen tools van de eigenaren, die DACC's eigen bibliotheek kan laden, open source is, en op tijd komt voor de VNG-ALV-stemming op 11 december.
10. Vraag de eigenaren vandaag: hoe ze de uitkomst vergelijken met de DACC-bibliotheek, of gunningscriteria verwacht worden (de publieke evenementtekst zegt dat), en of de AI-uitlegladder acceptabel is.

**Gebruikte labels.** **[zoekfragment]** = steunt op een zoekfragment dat de lezers niet hebben geopend. **[niet geverifieerd]** = in een samenvatting of de brief als niet geverifieerd gemarkeerd. **[inferentie]** = mijn lezing, niet vermeld in een bron. **[vandaag gecontroleerd]** = ik heb de pagina zelf geopend op 9 december 2026 (alleen twee pagina's, vermeld in §6).

---

## 1. Gelijkenis met onze challenge (gerangschikt)

| # | Precedent | Gelijkenis | Gelijk op | Niet gelijk op | Resultaat |
|---|---|---|---|---|---|
| 1 | **Faiber, "Explainer-as-Code"** (OneGov #1, februari 2026, PGGM-challenge) | **Hoog** | Mechanisme (een rules-as-code-engine beslist; de uitleg wordt gegenereerd uit het berekende resultaat). Reeks en organisatoren, inclusief VNG Realisatie | Probleem (pensioenkeuze), gebruikers (burgers) | Winnaar, volgens het eigen artikel van Faiber [vandaag gecontroleerd] |
| 2 | **Strimco** (Ukraine–Estonia AI/GovTech Hackathon, juni 2026, Prozorro-challenge) | **Hoog** op probleem, **middelmatig** op mechanisme | Probleem (kwaliteit van aanbestedingsdocumenten vóór publicatie), gebruikers (inkoopmedewerkers), challenge-eigenaar in de jury | Mechanisme: het controleert bestaande documenten op fouten, dubbelzinnige eisen en risicovolle bepalingen; het selecteert niet. Technologie niet vermeld | 1e plaats, €7.500 |
| 3 | **"Regulator"** (Microsoft & CCI-challenge, september 2026, SCuBA/OSCAL-spoor) | **Hoog** alleen op mechanisme | Een profielstap selecteert een deelverzameling van een controlebaseline ("the full baseline, or only BOD 25-01 mandatory policies") en levert machineleesbaar bewijs op | Domein, gebruikers, jury | Geen prijsresultaat vermeld. De $10.000 ging naar een zoeker naar hulpbronnen voor herstel na rampen |
| 4 | **Hankelooja** (Estland) en **GovTech4All**-aanbestedingsopstelling (IJsland) | **Middelmatig** | Gebruikers en documenttype (technische beschrijvingen, beoordelingscriteria voor aanbestedingen) | Mechanisme is het tegenovergestelde: generatieve AI getraind op eerdere aanbestedingen. Geen hackathonresultaten | In ontwikkeling. "Up to 70%" bespaarde opstelltijd is het eigen cijfer van de ontwikkelaar |
| 5 | **Gaia-X-hackathons**: #7 1e (SHACL controleert een ISO 27001-credential), #8 2e (RDF- en SHACL-gestuurde certificering), #9 1e (LLM-agents plus kennisgraafredenering) | **Middelmatig** | Thema (soevereiniteit, compliance), mechanisme (declaratieve regels controleren bewijs; LLM gescheiden van de symbolische controle) | Gebruikers (cloudaanbieders en ontwikkelaars, geen kopers). Aanbodzijde, niet vraagzijde | Winnaars in 2024, 2025, 2026 |
| 6 | **Zuid-Holland AI-hackathon** (februari 2025, AI.Co.NL) | **Middelmatig** op het ecosysteem van de organisator | Gastheer Provincie Zuid-Holland, het GROEI-programma van VNG Realisatie, thema niet afhankelijk zijn van één hyperscaler (Haven), een appstore die toont aan welke voorwaarden elke app voldoet. Een Alkemio-initiatiefnemer wordt genoemd [zoekfragment] | Mechanisme, probleem | Geen winnaar vermeld. Een demo leidde tot het EuropAI-projectvoorstel |
| 7 | **Open Inkoopdata App Challenge** (BZK + Open State, 2023–24) | **Middelmatig** op domein | Nederlandse openbare aanbesteding, overheidsjury, gepubliceerde criteria (open-sourcelicentie vereist, hergebruik van open data, haalbaar plan) | Mechanisme (data-app), format (maanden, budget van €25.000) | Winnaar "AI Tenderportaal" [zoekfragment]; oplevering niet bevestigd |
| 8 | **OneGov #2-winnaars** (juni 2026, vier teams) | Organisator **hoog**, rest **onbekend** | Dezelfde reeks; "open-source AI-oplossingen die zij in 48 uur bouwden"; één winnaar per challenge | Problemen verschillen (administratie bij overlijden, synthetische populatie, drinkwater, skillbibliotheek). Teamnamen en technologie niet gevonden. "Team Navaro" is [zoekfragment] | Vier winnaars presenteerden zich op GovTech Day, 11 juni 2026 |
| 9 | **DINUM HackDays 2025** (Parijs) | **Laag tot middelmatig** | Soevereiniteitsthema, eerste pitchronde van 3 minuten, een Nederlandse overheids-open-sourcelead in de jury | De winnaars waren integraties in een bestaande open-sourcesuite; geen enkele selecteert of controleert eisen | Winnaars gepubliceerd |
| 10 | **GovTech Singapore {build}-aanbestedingsprojecten** (AuditMate, EvalAI, Procurement Buddy) | **Laag tot middelmatig** | Gebruikers (inkoop- en juridisch personeel) | Interne zesweekse opzet | Projectlijst is [zoekfragment] |
| 11 | KNAB Letland 2025, EU Datathon 2022, Taiwan 2020, ProZorro 2018 | **Laag** | Aanbesteding als vakgebied | Ze analyseren aanbestedingsdata op fraude, transparantie of aantal inschrijvers | n.v.t. |
| 12 | Hackathon Open Overheid 2025 | **Laag** | Nederlandse overheidsjury met gewogen criteria | Onderwerp (Woo) | Winnaar niet gevonden |

**Lezing van de tabel [inferentie].** Niemand heeft op een hackathon die de lezers konden vinden, een selector op niveau-en-reikwijdte voor soevereiniteitseisen laten zien. Dat is goed voor de nieuwheid en slecht voor het bewijs: er is geen bewezen winnend recept om te kopiëren. De dichtstbijzijnde tools die geen hackathon zijn (ICO Wizard, PIANOo MVI-criteriatool, de tabel uit de VNG Handreiking) staan al in §9 van de challengebrief en liggen dichter bij ons product dan welk hackathonresultaat ook.

---

## 2. Wat wint in de OneGov-reeks

### Bewijs

| Feit | Status van de bron |
|---|---|
| Organisatoren over de edities heen: GovTech NL, Digicampus, VNG (Realisatie), Provincie Zuid-Holland, Gemeente Den Haag, Platform AI & Overheid, The Hague Tech | Opgehaalde pagina's |
| Thema editie 1: open source AI "voor een transparante en slagvaardige overheid"; focus "niet alleen op de techniek, maar juist op publieke waarden, ethische kaders en schaalbaarheid binnen de overheid" | Opgehaald |
| Editie 1: winnaar Faiber bouwde drie onderdelen, in deze volgorde: "Rules-engine voor scenariovergelijking", "Geautomatiseerde uitleg", "Toegankelijke output" (script en video). Eigen conclusie van Faiber: "uitvoerbaarheid en uitlegbaarheid hand in hand" | [vandaag gecontroleerd] |
| Editie 2: één winnend team per challenge, beschreven als open-sourceoplossingen gebouwd in 48 uur, daarna een podium op GovTech Day | Opgehaald |
| Thema van editie 3 vraagt "Welke rol speelt open source daarin?" en hoe afhankelijkheid van "één partij of platform" te vermijden | Opgehaald |
| Proces editie 3: de technische jury geeft feedback via Alkemio in de eerste ronde; "De challenge owners kiezen per challenge het beste team"; daarna finales en "Juryberaad" | Opgehaald (Alkemio-programma) |
| Editie 3, dag 2: Hack Safari voor gasten om 11:00, vóór de deadline van 14:00 | Opgehaald (Alkemio-programma) |
| Beoordelingscriteria, juryleden, prijsbedragen: voor geen enkele editie gepubliceerd | Niet gevonden |

### Inferentie (mijn lezing, met vertrouwen)

| Inferentie | Vertrouwen | Waarom |
|---|---|---|
| De challenge-eigenaren zijn eerst de juryleden die ertoe doen. Hun op de challengepagina genoemde behoeften vormen het echte beoordelingsformulier | Hoog | Het programma zegt dat zij per challenge het beste team kiezen; er bestaan geen andere criteria |
| Een deterministische regelkern met een gegenereerde uitleg erbovenop is een vorm die deze reeks heeft beloond | Laag tot middelmatig | Eén winnaar, zelf gerapporteerd; we weten niet wie de andere finalisten waren of waarom de jury koos zoals ze deed |
| Open source wordt verwacht, geen bonus | Middelmatig tot hoog | Genoemd in het thema van alle drie de edities en in de beschrijving van de winnaar van editie 2 |
| Een werkende, klikbare demo telt zwaarder dan slides | Middelmatig | Formulering "48 uur gebouwd"; het motto van het naburige Zuid-Holland-evenement "schrijf geen memo, maak een demo" komt uit dezelfde kring van organisatoren; dat is associatie, geen bewijs |
| Output die een niet-technisch persoon kan gebruiken, doet ertoe | Middelmatig | Het derde onderdeel van Faiber was toegankelijke output; onze persona zegt "Ik wil weten wat ik mag eisen" |
| Een geloofwaardig pad naar adoptie helpt | Middelmatig | Winnaars van editie 2 kregen een conferentiepodium; de Zuid-Holland-demo uit 2025 werd een gefinancierd voorstel. DACC wordt omschreven als nog in de opstartfase [zoekfragment], dus een tool die het zou kunnen overnemen, is aannemelijk |

**Wat we niet kunnen zeggen.** We kunnen niet beweren dat rules-as-code "consistent wint": de technologie van de winnaars van editie 2 is onbekend.

---

## 3. Patronen in vergelijkbare oplossingen, en wat ze suggereren

| Patroon | Gezien in | Mechanisme | Wat het voor ons suggereert |
|---|---|---|---|
| **Controleer het document voordat het wordt gepubliceerd** | Strimco (gewonnen). Ook AuditMate [zoekfragment], Brazilië's "Alice", Hansel-pilots (geen hackathons) | AI leest de aanbestedingstekst en markeert fouten, dubbelzinnige eisen en risicovolle bepalingen | Voeg een kleine **regelgebaseerde** controle toe op het resultaat en op geplakte eisenteksten: een kale "SEAL-4" zonder methode of bewijs, een merknaam, een norm zonder "of gelijkwaardig", een norm buiten de reikwijdte. Deze controles zijn deterministisch, dus blijven ze binnen de challengeregel |
| **Concepten genereren uit eerdere aanbestedingen** | Hankelooja, GovTech4All, KaizenIQ (VS) | Generatief model over eerdere aanbestedingen | Dit is de geautomatiseerde vorm van wat onze persona met de hand doet ("copies parts of earlier tenders"). De eigen gemelde lessen zijn "decision support rather than automation" en "trust, safety and legal compliance". Ons contrast: wij selecteren op regel uit gezaghebbende bronnen; wij imiteren geen eerdere aanbestedingen. Zeg dat zonder die tools aan te vallen |
| **Compliance as code: catalogus → profiel → opgelost geheel** | OSCAL; "Regulator" selecteerde een baseline-deelverzameling in zijn profielstap | Een vaste catalogus van controls met ID's; een profiel legt vast wat wordt opgenomen, uitgesloten of aangepast; een opgelost baseline is de uitkomst | Dit is ons ontwerp in standaardtaal. Gebruik de drie woorden op een slide. Implementeer OSCAL nu niet; exporteer JSON met catalogusversie, regelversie en invoer. Let op: de structuur van opnemen / uitsluiten / aanpassen van OSCAL-profielen is mijn achtergrondkennis, niet uit de samenvattingen |
| **Declaratieve regels controleren bewijs; LLM buiten de controle gehouden** | Winnaars Gaia-X #7, #8, #9 | SHACL-shapes valideren certificaten en servicebeschrijvingen; in 2026 verwerkten LLM-agents de taal, terwijl kennisgraafredenering de controle deed | Ondersteunt onze splitsing: taalmodel voor tekst, regels voor beslissingen. Ondersteunt ook een bewijskolom per eis (certificaat, verklaring, audit) als gestructureerde data, zodat inschrijvingen later per eis kunnen worden gecontroleerd |
| **Benoem beperkingen openlijk** | De winnaar van Gaia-X #9 noemde "TRL 4" en "Only PaaS and SaaS are demonstrated" | n.v.t. | Eén eerlijke slide "wat dit nog niet doet" is veilig en past bij een verhaal dat op betrouwbaarheid draait (fidelity-first) [inferentie] |
| **Zichtbare voorwaarden per onderdeel** | Zuid-Holland appstore-prototype ("Is er … een DPIA uitgevoerd?") | Elk onderdeel toont welke voorwaarden het vervult | Zelfde idee als per eis tonen: bron, type en bewijs |
| **Een menselijk probleem wint van loodgieterswerk** | De OSCAL-inzending won de enige Microsoft/CCI-prijs niet; een zoeker naar hulp bij rampen wel | n.v.t. | Begin bij de inkoper, niet bij de engine [inferentie uit één evenement] |

### Ontwerpconsequenties voor "selectie met volledige traceerbaarheid, geen LLM in de beslissing"

1. **Regels als data.** Elke catalogusrij draagt zijn eigen voorwaarde (minimaal SEAL-niveau, reikwijdte-tags, type aankoper). Eén kleine pure functie evalueert die. Geen enkele regel staat in een prompt.
2. **Drie uitkomsten.** Opgenomen, uitgesloten met reden, vraagt jouw beslissing. De derde categorie is waar oordeelsvorming eerlijk is in plaats van verborgen.
3. **Gesloten lijst van redencodes** voor uitsluitingen, bijvoorbeeld: onder het gekozen SEAL-niveau; niet van toepassing op dit leveringsmodel; niet relevant voor dit type systeem; al gedekt door de algemene voorwaarden (noem het GIBIT-artikel); dubbel van een strengere eis. Elke uitsluiting toont de code, het regel-ID en de invoerwaarde die de regel activeerde.
4. **Aantoonbaar deterministisch.** Neem in de export een hash op van invoer + catalogusversie + regelversie + resultaat. Draai het tweemaal in de demo.
5. **Letterlijke tekst.** Eistekst wordt uit de bron overgenomen en nooit door een model herschreven. Elke rij heeft document, versie, ID of pagina, URL.
6. **De LLM heeft maar twee plekken**, zie §4.4.

---

## 4. Gevolgen voor de komende 26 uur

### 4.1 Bouwvolgorde

| Volgorde | Wat | Waarom eerst | Klaar als |
|---|---|---|---|
| 1 | **Catalogus** van gesourcete eisen met type, reikwijdte-tags, minimaal SEAL, bewijs en moment van bewijs. Begin met de tabel uit de VNG Handreiking (die al eis/wens, reikwijdte en bewijs heeft), daarna de EU-kaderfactoren per doelstelling, BIO2 5.19–5.23, GIBIT-clausules, Forum-standaarden per reikwijdte | De jury vergelijkt de uitkomst met de DACC-bibliotheek. Dekking en juiste bronnen zijn het product; de rest is presentatie | Genoeg rijen dat de drie cases duidelijk verschillende sets opleveren. Kwaliteit boven aantal |
| 2 | **Regeltabel en engine** met redencodes en de drie uitkomsten | Klein, en het is de claim die we doen | Zelfde invoer geeft zelfde hash |
| 3 | **Één scherm**: invoer links (SEAL-niveau, herkomst, reikwijdte), drie tabbladen rechts, een bronkaart per eis | De challengepagina vraagt om een tool die een inkoper kan gebruiken; de publieke tekst spreekt van "eenvoudige beslishulp" | Een vreemde kan een case zonder hulp doorlopen |
| 4 | **Export**: PvE, conformiteitslijst per eis met bewijs, uitsluitingsrapport. Eerst Excel, Word als er tijd is | De challenge vraagt om exporteerbare output | Bestand opent en is goed leesbaar |
| 5 | **Drie cases als vaste invoer** (zaaksysteem als SaaS, kleine module op hoog niveau, ESB of hosting) met een zichtbaar verschil tussen hen | De challenge vraagt om meerdere cases | Wisselen van case verandert de aantallen |
| 6 | **Dekkingscijfer** ten opzichte van de publieke VNG-catalogus en de voorbeeldaanbestedingen | Een getal dat de eigenaren kunnen relateren aan hun eigen controle | Eén eerlijk percentage plus wat ontbreekt |
| 7 | **GreenPT-uitlegladder** en de **regelgebaseerde tekstcontrole** | Voegt de bonusprijsroute toe en een sterk "voor / na"-moment, maar geen van beide is nodig om de challenge te halen | Werkt met "AI uit", dat dezelfde selectie geeft |
| 8 | **Publieke repo**: licentie (EUPL-1.2 past bij de Nederlandse overheidspraktijk en GIBIT-hoofdstuk IV), README, catalogus als open data | De reeks hecht waarde aan open source | Link op de laatste slide |

**Timing.** Zorg dat er om **11:00 op dag 2** iets klikbaars is: dan lopen gasten rond op de Hack Safari, en de challenge-eigenaren kunnen daar tussen zitten [inferentie]. Bevries features om 12:00. Gebruik 12:00–13:30 voor slides en een opgenomen back-up van de demo. Lever in vóór 13:30, niet om 14:00.

### 4.2 Wat je demonstreert (ongeveer 90 seconden)

1. De case van de persona: zaaksysteem, SaaS, middelgrote gemeente, SEAL-niveau gegeven door stap 2. Toon "waar het niveau vandaan kwam" als vastgelegd veld.
2. Eén getal: "de volledige lijst voor dit niveau is N eisen; voor deze aankoop is het M; K zijn weggelaten, elk met een reden".
3. Klik op één uitgesloten eis: redencode, regel, de invoer die het veroorzaakte.
4. Klik op één opgenomen eis: letterlijke tekst, bron en versie, type (eis of gunningscriterium), bewijs en wanneer.
5. Schakel naar de case kleine module op hetzelfde niveau: de aantallen dalen opnieuw.
6. Exporteer. Draai opnieuw. Zelfde hash.
7. Zet "AI uit": de selectie verandert niet, alleen de uitleg in gewone taal verdwijnt.

Optioneel, sterk als het werkt: plak één eis van één regel "SEAL-4" en één norm buiten de reikwijdte, en laat de regelgebaseerde controle beide markeren. De brief beschrijft een echte aanbesteding waarbij dit inschrijversvragen veroorzaakte. Die documenten zijn openbaar, maar presenteer het als een veelvoorkomend patroon, niet als de fout van één gemeente.

### 4.3 De drie minuten

| Tijd | Zeg |
|---|---|
| 0:00–0:25 | De zin van de persona: "Ik wil niet weten wat autonomie is. Ik wil weten wat ik mag eisen." Nu krijgt zij elke eis voor een niveau en streept met de hand door, of ze kopieert een oude aanbesteding. |
| 0:25–0:40 | Eén zin: wij maken van een SEAL-niveau plus wat je werkelijk inkoopt een eisenset die je kunt plakken, waarin elke eis een bron heeft en elke weglating een reden. |
| 0:40–2:10 | De demo hierboven. |
| 2:10–2:35 | Waarom je het kunt vertrouwen: regels beslissen, geen model; zelfde invoer, zelfde uitvoer; tekst is letterlijk uit publieke bronnen; onze dekking ten opzichte van de publieke VNG-catalogus is X%. |
| 2:35–3:00 | Wat er daarna gebeurt: de regels en catalogus zijn open source; DACC kan zijn eigen bibliotheek in hetzelfde formaat laden; het past bij de classificatiebenadering waarover de VNG-ALV morgen stemt. Noem eerlijk één beperking. |

Gebruik 5 of 6 slides, niet 10. De live tool is het middelpunt van de pitch.

### 4.4 GreenPT zonder de regel te breken

**Wat GreenPT is [vandaag gecontroleerd, greenpt.com/nl]:** in Europa gehost op groene stroom, geen training op invoer, een OpenAI-compatibele API, modellen met open gewichten, energie en CO₂ per prompt zichtbaar in de chat. De vermelde modellen komen van laboratoria buiten de EU (GLM, Kimi, DeepSeek, Qwen, Gemma). De hosting is dus Europees, maar de herkomst van het model niet: noem het niet "soevereine AI" en koppel er geen SEAL-niveau aan.

De challengepagina staat een LLM toe om "te helpen bij het vinden en ordenen van eisen in bronnen, zolang elke eis zijn bron behoudt en elke beslissing toetsbaar blijft".

| Gebruik | Toegestaan? | Hoe het veilig blijft |
|---|---|---|
| **Bouwtijd: kandidaat-eisen vinden in openbare pdf's** | Ja, dit is het toegestane gebruik | Elke kandidaat houdt een paginaverwijzing; een teamlid keurt hem goed; de rij legt vast "found with AI, checked by a person" |
| **Looptijd: uitleg in gewoon Nederlands van een opname of uitsluiting** | Ja [inferentie; bevestigen bij de eigenaren] | Gegenereerd uit de redencode en de brontekst, nadat de regels zijn gedraaid; gelabeld "AI-toelichting"; de schakelaar "AI uit" bewijst dat hij de set niet beïnvloedt. Dit spiegelt de winnende structuur van Faiber |
| **Zoeken in de catalogus** ("hebben we iets over exit?") | Ja, het is vinden en ordenen | Geeft catalogusrijen met hun bronnen terug, niets nieuws |
| Reikwijdte-tags voorstellen op basis van een vrije tekstbeschrijving | **Vermijden**, tenzij de eigenaren akkoord gaan | Reikwijdte stuurt de selectie, dus dit is één stap van "het model selecteert" |
| Kiezen van het SEAL-niveau, de classificatie, welke eisen gelden, of eis versus wens | **Nee** | Uitgesproken grens |
| Eistekst herschrijven | **Nee** | Doorbreekt de letterlijke herkomst, en dat is onze claim van betrouwbaarheid |

Voor de bonusprijs [inferentie, criteria onbekend]: maak het GreenPT-gebruik zichtbaar en zinvol, leg uit waarom een in Europa gehost model met open gewichten past bij een tool over autonomie, en toon, als de API het teruggeeft, de energie die per uitleg is gebruikt (het verwijst naar SOV-8). Controleer docs.greenpt.ai of de API dat blootstelt. Houd, volgens de regel van de repo, materiaal dat alleen voor Alkemio is bedoeld buiten elke prompt.

### 4.5 Positionering ten opzichte van de waarschijnlijke waarden

- **Uitbreiden, niet vervangen.** De eigenaren hebben al tools voor stap 1 en 2. Wij nemen hun uitkomst als invoer en voegen het reikwijdtefilter toe waarvan hun eigen challengetekst zegt dat het ontbreekt.
- **Bibliotheek-agnostisch.** We hebben de DACC-bibliotheek nooit gezien. Maak er een kenmerk van: de engine werkt op elke catalogus in ons formaat, dus zij kunnen de hunne laden.
- **Landonafhankelijk en functioneel.** Eisen gaan over afdwingbaar EU-recht, sleutelbeheer, exit en beheer, niet over de nationaliteit van een leverancier. Dit sluit aan bij het kabinetsbeleid en voorkomt dat het eruitziet als een tool die "leverancier X uitsluit".
- **Reken op "hoe verschilt dit van…".** Per tool één zin, uit de brief: de DACC-tool toont alle eisen voor een niveau; ATLAS selecteert alleen op profiel; de Soeverein-app is een zelfbeoordeling; de ICO Wizard dekt alleen beveiliging. Die van ons filtert op reikwijdte en legt uit wat het weglaat.
- **Claim nooit dekking van de DACC-bibliotheek.** We kunnen alleen meten tegen publieke bronnen.

---

## 5. Risico's, lacunes en punten om te verifiëren

### Dun, tegenstrijdig of alleen uit zoekfragmenten onderbouwd bewijs

| Onderdeel | Probleem | Effect op onze conclusies |
|---|---|---|
| Beoordelingscriteria OneGov #1, #2, #3 | Niet gepubliceerd | Alle "inferentie" in §2 kan verkeerd zijn |
| Faiber als "de" winnaar | Zelf gerapporteerd; andere finalisten onbekend; onduidelijk of het de algehele winnaar was of de beste van zijn challenge. Dat zijn challenge die "Rules as Code" was, is waarschijnlijk (het artikel is getagd Rules as Code), maar wordt niet vermeld | Het architectuurprecedent is één datapunt |
| Winnaars OneGov #2 | Teamnamen, technologie en challenge-eigenaren niet gevonden; "Team Navaro" [zoekfragment] | Niet te generaliseren wat er won |
| Aantal deelnemers editie 2 | 150 tegenover 200 in verschillende bronnen | Geen |
| Strimco | Technologie en jurycriteria niet vermeld | We weten wat het deed, niet hoe of waarom het won |
| "Regulator" niet winnend | Afgeleid uit zijn afwezigheid in het bericht van Microsoft; de repo vermeldt geen resultaat | Zwakke onderbouwing van "een menselijk verhaal wint van loodgieterswerk" |
| Hankelooja's 70% | Door de ontwikkelaar gerapporteerd | Citeer het niet als feit |
| AI Tenderportaal als winnaar; Singapore-projectlijst; DACC "start-up phase"; Alkemio-initiatiefnemer bij de hackathon van 2025 | [zoekfragment] | Alleen kleur; zet het niet op slides |
| Gaia-X-criteria | Geschreven voor een developergemeenschap | Overdraagbaarheid naar onze jury is beperkt |
| Geen soevereiniteitseisen-hackathon gevonden | Zoekopdrachten hadden vermelde beperkingen (weinig evenementpagina's teruggekomen, LinkedIn alleen als fragment) | "Geen precedent" betekent "niets gevonden" |
| **Namen van SEAL-niveaus verschillen tussen onze eigen documenten** | De brief geeft SEAL-3 als "Digital Resilience" (kader v1.2.1); de samenvatting van soevereiniteit citeert "Technological Sovereignty" uit het Commissiedocument dat is opgehaald; de formulering van SEAL-2 verschilt ook licht | **Controleer de pdf voordat een SEAL-naam op een slide of in de tool komt** |
| "48 criteria in acht categorieën" | In de toelichting van de Commissie volgens de samenvatting; niet in de brief | Bruikbaar als dekkingsmaatstaf als het wordt bevestigd |
| Evenementtijden | Bronnen verschillen over eindtijden | Volg het Alkemio-programma |
| **Publieke evenementtekst versus challengepagina** | Publieke tekst: "praktische eisen, gunningscriteria en een eenvoudige beslishulp". Challengepagina (volgens de brief): een gerichte eisenset met uitgelegde uitsluitingen. Het team heeft gekozen voor een volledig PvE plus bewijs | Risico om te veel te bouwen en gunningscriteria te missen. Neem minstens een paar gunningscriteria / wensen op en houd het scherm eenvoudig |
| GreenPT-bonusprijs | Bedrag en criteria niet gevonden | Vraag GreenPT rechtstreeks |

### Verifiëren bij de challenge-eigenaren (in deze volgorde)

1. **Hoe gaan jullie onze uitkomst vergelijken met de DACC-bibliotheek**: dekking, precisie, of de kwaliteit van de uitsluitingsredenen? Op welke cases?
2. **Alleen eisen, of ook gunningscriteria?** Hoe eenvoudig moet de "beslishulp" zijn?
3. **Is een door AI geschreven uitleg acceptabel** als die komt na een deterministische selectie en uit kan worden gezet? En AI-ondersteunde extractie naar de catalogus met menselijke goedkeuring?
4. **Welke reikwijdtedimensies beslissen het meest** (leveringsmodel, type systeem, data, contractwaarde)?
5. **Betekent "SEAL-n" een minimum op elke doelstelling** of één totaallabel?
6. **Delen jullie de kolomindeling van jullie bibliotheek** (niet de inhoud), zodat ons catalogusformaat die kan laden?
7. Aan GreenPT: waarop wordt de bonusprijs beoordeeld.

De langere lijst in §13 van de brief blijft staan; deze zeven veranderen wat we vanavond bouwen.

---

## 6. Wat ik zelf heb gecontroleerd

Twee pagina's, beide geopend op 9 december 2026, omdat de belangrijkste conclusies erop rusten:

- https://faiber.nl/nieuws/faiber-wint-eerste-onegov-ai-hackathon/ : bevestigt de driedelige structuur (rules-engine, geautomatiseerde uitleg, toegankelijke output) achter conclusie 2.
- https://greenpt.com/nl (doorverwijzing vanaf greenpt.ai) : bevestigt Europese hosting, modellen met open gewichten, OpenAI-compatibele API en energieweergave per prompt achter conclusie 7.

Al het overige komt uit de vier samenvattingen en de challengebrief.
