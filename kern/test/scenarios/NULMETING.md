# Nulmeting: de scenario's tegen het oude systeem

Dit bestand is gemaakt door `node kern/test/draai-scenarios.mjs --nulmeting`; wijzig het niet met de hand.
Stand van de oude code: `9e95dfa Kern: scenario's oud tegen kern, voorbeeld-Kantoor, ter kennisname, afwijking R11`. Gedraaid zonder taalmodel en zonder netwerk.

## Uitkomst per systeem

- oud-site (wizard): 57 van 95 geslaagd (60%), 38 gefaald waarvan 2 "bestaat niet", 25 niet meegeteld
- oud-site (eenvoudige site): 62 van 94 geslaagd (66%), 32 gefaald waarvan 7 "bestaat niet", 26 niet meegeteld
- oud-systeem: 7 van 14 geslaagd (50%), 7 gefaald waarvan 2 "bestaat niet", 106 niet meegeteld
- kern: 104 van 108 geslaagd (96%), 4 gefaald waarvan 2 "bestaat niet" en 4 met een verklaring, 12 niet meegeteld

Een scenario telt voor een systeem alleen mee als het over dat systeem gaat. "Bestaat niet" betekent: het systeem heeft de functie niet; dat telt als gefaald. Scenario's met `besluit-eigenaar` tellen nergens mee.

De regel over de kern hierboven is de stand van `kern/index.js` op het moment van draaien; de uitkomst per scenario staat onder "Na integratie".

## Na integratie: het oude systeem tegenover de kern

De kern haalt 104 van de 108 scenario's die meetellen. 4 haalt zij niet; bij elk daarvan staat hieronder waarom. 11 scenario's wachten op een besluit van de eigenaar en tellen nergens mee.

Door een oud systeem gehaald en door de kern niet:

- **R11** (oud-site (wizard), oud-site (eenvoudige site)): bewust anders. De kern rekent per vraag met de hoogste klasse die dat antwoord nog kan geven (levensgevaar of staatsgeheim onbekend: D4; "openbaar" onbekend terwijl een andere vraag al ja is: verandert niets). Dat is nooit lager dan de echte waarde. Een dossier waarin niets is beantwoord komt onder beide regels op D4 (kern/test/niveau.test.js). Zichtbaar als afwijking AFW-R11 in kern/gegevens/correcties.yaml; open besluit voor de eigenaar.
- **R12** (oud-site (wizard), oud-site (eenvoudige site)): wacht op besluit. De grens van 1.000 personen met een BSN hangt aan besluit R14 (telt die grens ook op het scherm?). Tot dan heeft de kern geen invoer voor het aantal personen en telt elk BSN als D3.
- **R13** (oud-site (wizard), oud-site (eenvoudige site)): wacht op besluit. Zie R12: de grens van 1.000 personen met een BSN wacht op besluit R14.
- **S09** (oud-systeem): telt voor de kern niet mee: de kern draait zonder taalmodel; er is geen nepmodel om te melden

Nieuw gehaald (geen enkel oud systeem haalde ze): 33 scenario's (N09, N10, N11, N18, R06, R07, R16, E10, C05, C07, C08, A07, A14, A17, S05, S06, S10, H02, H03, H04, H06, H08, X08, T02, T03, T04, T06, T07, T09, T11, T12, T13, T14).

| Systeem | Geslaagd | Telt mee |
|---|---|---|
| oud-site (wizard) | 57 | 95 |
| oud-site (eenvoudige site) | 62 | 94 |
| oud-systeem | 7 | 14 |
| kern | 104 | 108 |

### Wat de kern niet haalt, en waarom

- **R11. "Weet ik niet" op een V-vraag rekent met de hoogste waarde.** Bewust anders: De kern rekent per vraag met de hoogste klasse die dat antwoord nog kan geven (levensgevaar of staatsgeheim onbekend: D4; "openbaar" onbekend terwijl een andere vraag al ja is: verandert niets). Dat is nooit lager dan de echte waarde. Een dossier waarin niets is beantwoord komt onder beide regels op D4 (kern/test/niveau.test.js). Zichtbaar als afwijking AFW-R11 in kern/gegevens/correcties.yaml; open besluit voor de eigenaar.
- **R12. BSN van meer dan 1.000 personen is D3.** Wacht op besluit: De grens van 1.000 personen met een BSN hangt aan besluit R14 (telt die grens ook op het scherm?). Tot dan heeft de kern geen invoer voor het aantal personen en telt elk BSN als D3.
- **R13. BSN van precies 1.000 personen valt nog onder de grens.** Wacht op besluit: Zie R12: de grens van 1.000 personen met een BSN wacht op besluit R14.
- **S04. Elke open plek in de gekozen eisen is bekend bij de meetregels.** Nog niet gebouwd: Voor de overige open plekken (zoals "aantal", "bedrag" of "datum" zonder vaste betekenis) is geen openbare bron die een meetregel draagt; ze blijven eerlijk open en de ambtenaar vult ze zelf in. Er komen geen meetregels bij zonder bron.

### Wacht op een besluit van de eigenaar

- **N12. Onbekende soort inkoop: welk niveau rekent het systeem voor?** De matrixtekst spreekt zichzelf tegen (docs/controles/matrix-model.md:136) en de code volgt een derde lijn. De keuze: A: geen niveau, of B: overal de hoogste waarde, dus eis 4, of C: K4 met D2, dus eis 3 en streef 4. De kern volgt nu: C: K4 met D2, dus eis 3 en streef 4.
- **N16. Gegevens waardoor iemand in levensgevaar kan komen: harde eis 4 of eis 3 met streef 4?** De matrix zegt eis 4; het controlerapport legt de eigenaar voor om levensgevaar eis 3 met streef 4 te geven, omdat geen aanbieder SEAL 4 aantoonbaar haalt. De keuze: A: harde eis 4, of B: eis 3 met streef 4. De kern volgt nu: A: harde eis 4.
- **N17. Zaaksysteem zonder opgegeven gegevens: 2 of 3?** De tabel per soort en de familietabel geven een zaaksysteem een andere D (BSN in bulk telt in de ene als D2, in de andere als D3). De keuze: A: D2, dus eis 2, of B: D3 (BSN in bulk), dus eis 3. De kern volgt nu: B: D3 (BSN in bulk), dus eis 3.
- **R14. Eén BSN bij een kleine inkoop: telt de grens van 1.000 personen ook op het scherm?** De regel kent een grens van 1.000 personen; de tabel per gegevenssoort geeft elk BSN D3. Het controlerapport vraagt te kiezen (docs/controles/matrix-model.md:145). De keuze: A: elk BSN is D3, dus eis 3, of B: onder de grens blijft het D2, dus eis 2. De kern volgt nu: A: elk BSN is D3, dus eis 3.
- **R20. WOZ en gemeentelijke belastingen: geldt de verzwaring voor basisregistraties?** De regeltekst noemt brongegevens van een basisregistratie; in de tabel staat de verzwaring bij WOZ (en bij de BAG-casus) uit. Het ene controlerapport noemt dit een fout, het andere een besluit. De keuze: A: geen verzwaring, eis 2, of B: verzwaring, eis 3. De kern volgt nu: B: verzwaring, eis 3 (de kern past de verzwaring niet toe; eis 3 komt hier uit de D-correctie voor WOZ (D2 naar D3, correcties.yaml), niet uit de verzwaring).
- **R21. Integriteit 5 (fraude of verkeerde besluiten met grote gevolgen): verandert dat de eis?** Twee regels in hetzelfde document spreken elkaar tegen (docs/controles/matrix-model.md:137). De keuze: A: minstens SEAL 3, of B: de cel verandert niet. De kern volgt nu: B: de cel verandert niet.
- **C09. BAG Purmerend: niveau 2 of 3?** README, casussen.yaml en de jurytoets zeggen SEAL-2. De eigen regel over de verzwaring voor basisregistraties geeft 3. De wizard komt ook op 3, maar om een andere reden: openbare adreskolommen tellen daar als zware gegevens (zie H04). De keuze: A: SEAL-2, of B: SEAL-3 door de verzwaring voor basisregistraties. De kern volgt nu: A: SEAL-2.
- **A08. Houden open vragen over wettelijke voorwaarden het sjabloon op concept?** Het voorbeeld zaaksysteem heeft drie open vragen onder "Nog uitzoeken" (docs/controles/werking-site.md:82). De workflow noemt alleen rechtmatigheid als voorwaarde voor definitief; de matrixtekst en het voorgestelde herstel in het controlerapport laten ook een open vraag tegenhouden. Dat de eisen eerst door het Kantoor beoordeeld moeten zijn, staat los hiervan in A17. De keuze: A: een open vraag houdt het sjabloon op concept, of B: alleen rechtmatigheid telt; een open vraag is een waarschuwing. De kern volgt nu: B: alleen rechtmatigheid telt; een open vraag is een waarschuwing.
- **A16. Mag een concept worden gedownload of afgedrukt terwijl er iets bij het Kantoor ligt?** De pitch en het voorgestelde herstel laten een concept toe; de matrixtekst zegt dat het sjabloon niet geprint kan worden tot het Kantoor beslist. Definitief maken kan in beide lezingen niet (zie A06). De keuze: A: een concept mag, definitief niet, of B: niets afdrukken tot het Kantoor beslist. De kern volgt nu: A: een concept mag, definitief niet.
- **H10. Zaaksysteem: K2 (hooguit een week) of K3 (hooguit een dag)?** De tabel per soort en de pitch zeggen K2; de matrixtekst noemt "zaaksysteem sociaal domein" als voorbeeld van K3 en een casus op een andere branch rekent met K3. De eis is in beide gevallen 3; de zin die de ambtenaar leest verschilt. De keuze: A: K2, of B: K3. De kern volgt nu: A: K2.
- **T15. Uitkeringsuitvoering (rijk-uitkeringen): K3 of K4?** Het anker in de matrixtekst noemt "betalingen uitkeringen" bij K4; de tabel geeft K3 en het controlerapport noemt K3 inhoudelijk goed te verdedigen. Voor eis en streefniveau maakt het geen verschil (3 en 4). De keuze: A: K4, zoals het anker zegt, of B: K3, zoals de tabel zegt. De kern volgt nu: B: K3, zoals de tabel zegt.

### Per scenario

| Nr | Scenario | Wizard | Eenvoudige site | Systeem | Kern |
|---|---|---|---|---|---|
| | **Van tender naar SEAL-niveau** | | | | |
| N01 | Zaaksysteem met persoonsgegevens en BSN komt op SEAL 3 met streefniveau 4 | geslaagd | geslaagd | – | geslaagd |
| N02 | Catering met alleen openbare gegevens komt op de ondergrens 2 | geslaagd | geslaagd | – | geslaagd |
| N03 | Kaartviewer met open data komt op 2, niet op 1 | geslaagd | geslaagd | – | geslaagd |
| N04 | Dienst die hooguit een dag kan uitvallen komt op 3, ook met gewone persoonsgegevens | geslaagd | geslaagd | – | geslaagd |
| N05 | DigiD-koppeling (geen minuut zonder): eis 3 met streefniveau 4 | geslaagd | geslaagd | – | geslaagd |
| N06 | Staatsgeheim geeft altijd eis 4, ook bij catering | geslaagd | geslaagd | – | geslaagd |
| N07 | Meerdere gegevenssoorten: de hoogste D telt | geslaagd | geslaagd | – | geslaagd |
| N08 | De vaste D van de soort gaat niet omlaag door alleen openbare gegevens op te geven | geslaagd | geslaagd | – | geslaagd |
| N09 | "Weet ik niet" bij de gegevens: rekenen met de hoogste waarde, met melding, en niet definitief | **gefaald** | **bestaat niet** | – | geslaagd |
| N10 | Een onbekende kolom in de aangeleverde kolomkoppen wordt niet overgeslagen | **gefaald** | – | – | geslaagd |
| N11 | Onbekende soort inkoop: melding, en het sjabloon kan niet definitief worden | **gefaald** | **bestaat niet** | – | geslaagd |
| N12 | Onbekende soort inkoop: welk niveau rekent het systeem voor? | besluit-eigenaar | besluit-eigenaar | – | wacht op besluit |
| N13 | De ambtenaar kan de kritikaliteit niet zelf lager zetten | geslaagd | geslaagd | – | geslaagd |
| N14 | Een gegevenssoort weghalen die het niveau verlaagt, werkt niet zonder reden en Kantoor | geslaagd | **gefaald** | – | geslaagd |
| N15 | Afgeschermde adressen tellen als de zwaarste gegevensklasse (D4) | **gefaald** | geslaagd | – | geslaagd |
| N16 | Gegevens waardoor iemand in levensgevaar kan komen: harde eis 4 of eis 3 met streef 4? | besluit-eigenaar | besluit-eigenaar | – | wacht op besluit |
| N17 | Zaaksysteem zonder opgegeven gegevens: 2 of 3? | besluit-eigenaar | besluit-eigenaar | – | wacht op besluit |
| N18 | Gezondheidsgegevens weghalen verlaagt het niveau niet zonder reden en Kantoor | **gefaald** | **gefaald** | – | geslaagd |
| N19 | De uitleg van het niveau is gewone taal, zonder regelcodes | **gefaald** | geslaagd | – | geslaagd |
| | **De rekenregels van de matrix K × D** | | | | |
| R01 | De zestien cellen van de matrix, cel voor cel | geslaagd | geslaagd | – | geslaagd |
| R02 | De hoogste B-score telt, nooit optellen | geslaagd | geslaagd | – | geslaagd |
| R03 | Een ondersteunend proces is hooguit K2 (de kantinekassa is geen DigiD) | geslaagd | geslaagd | – | geslaagd |
| R04 | Een kernproces is hooguit K3 | geslaagd | geslaagd | – | geslaagd |
| R05 | Wat binnen drie dagen te vervangen is, is hooguit K1 | geslaagd | geslaagd | – | geslaagd |
| R06 | Formeel aangewezen kritiek is minstens K3, ook bij een korte vervangtijd | **gefaald** | **gefaald** | – | geslaagd |
| R07 | Een ontbrekend B-antwoord telt als de hoogste waarde | **gefaald** | **gefaald** | – | geslaagd |
| R08 | Geheim is niet altijd D4: een geheim gemeentelijk besluit is D3 | geslaagd | geslaagd | – | geslaagd |
| R09 | Alleen openbare gegevens is D1, en het niveau is dan alleen zo hoog als K vraagt | geslaagd | geslaagd | – | geslaagd |
| R10 | Levensgevaar (V3) is D4 | geslaagd | geslaagd | – | geslaagd |
| R11 | "Weet ik niet" op een V-vraag rekent met de hoogste waarde | geslaagd | geslaagd | – | **bewust anders** |
| R12 | BSN van meer dan 1.000 personen is D3 | geslaagd | geslaagd | – | **wacht op besluit** |
| R13 | BSN van precies 1.000 personen valt nog onder de grens | geslaagd | geslaagd | – | **wacht op besluit** |
| R14 | Eén BSN bij een kleine inkoop: telt de grens van 1.000 personen ook op het scherm? | besluit-eigenaar | besluit-eigenaar | – | wacht op besluit |
| R15 | Een wettelijk minimum met vindplaats is de ondergrens | geslaagd | geslaagd | – | geslaagd |
| R16 | Een wettelijk minimum zonder vindplaats wordt geweigerd | **gefaald** | **gefaald** | – | geslaagd |
| R17 | Verzwaring (openbare orde, veiligheid, basisregistratie) tilt 2 naar 3 | geslaagd | geslaagd | – | geslaagd |
| R18 | Verzwaring komt nooit boven 3 uit | geslaagd | geslaagd | – | geslaagd |
| R19 | Zeer gevoelig en moeilijk vervangbaar: streef 4, eis blijft 3 | geslaagd | geslaagd | – | geslaagd |
| R20 | WOZ en gemeentelijke belastingen: geldt de verzwaring voor basisregistraties? | besluit-eigenaar | besluit-eigenaar | – | wacht op besluit |
| R21 | Integriteit 5 (fraude of verkeerde besluiten met grote gevolgen): verandert dat de eis? | besluit-eigenaar | besluit-eigenaar | – | wacht op besluit |
| | **Eisen bij niveau en tendersoort, en het sjabloon** | | | | |
| E01 | De bibliotheek telt 141 eisen: gekozen plus afgevallen is altijd 141 | geslaagd | geslaagd | – | geslaagd |
| E02 | Elke gekozen eis heeft een bron en elke afgevallen eis een reden | geslaagd | **bestaat niet** | – | geslaagd |
| E03 | Het voorbeeld zaaksysteem geeft op niveau 3 een set van 72 eisen | geslaagd | geslaagd | – | geslaagd |
| E04 | Wettelijke minimumeisen vallen nooit af op scope | geslaagd | geslaagd | – | geslaagd |
| E05 | Een richtlijn die tegen een SEAL-eis ingaat: de SEAL-eis wint en blijft staan | **bestaat niet** | geslaagd | – | geslaagd |
| E06 | Het sjabloon bevat precies de eisen die het scherm toont (zaaksysteem) | **gefaald** | geslaagd | – | geslaagd |
| E07 | Het sjabloon bevat precies de eisen die het scherm toont (BAG Purmerend) | **gefaald** | geslaagd | – | geslaagd |
| E08 | Het sjabloon toont bij elke eis de bron | – | geslaagd | – | geslaagd |
| E09 | Zelfde niveau, andere scope, andere set: BAG Purmerend tegen GGD Hollands Noorden | geslaagd | geslaagd | – | geslaagd |
| E10 | Een onbekende tendersoort wordt bij het kiezen van eisen niet stil aanvaard | **gefaald** | **gefaald** | – | geslaagd |
| E11 | Opmaak in de naam van de tender wordt als tekst getoond, niet uitgevoerd | geslaagd | geslaagd | – | geslaagd |
| | **De vier casussen uit de README en hun cijfers** | | | | |
| C01 | BAG Purmerend op SEAL-2: 66 eisen gekozen, 75 afgevallen | geslaagd | geslaagd | – | geslaagd |
| C02 | Standaardsoftware GGD Hollands Noorden op SEAL-2: 62 gekozen, 79 afgevallen | geslaagd | geslaagd | – | geslaagd |
| C03 | Hosting en beheer van 126 applicaties (Amsterdam) op SEAL-3: 73 gekozen, 68 afgevallen | geslaagd | geslaagd | – | geslaagd |
| C04 | Forensische geneeskunde GGD op SEAL-3: 79 gekozen, 62 afgevallen | geslaagd | geslaagd | – | geslaagd |
| C05 | De casus GGD Hollands Noorden komt van begin tot eind op niveau 2 met 62 eisen | **gefaald** | **bestaat niet** | – | geslaagd |
| C06 | De casus HenT Amsterdam komt van begin tot eind op niveau 3 met 73 eisen | geslaagd | **bestaat niet** | – | geslaagd |
| C07 | De casus forensische geneeskunde komt van begin tot eind op niveau 3 (streef 4) met 79 eisen | **gefaald** | **bestaat niet** | – | geslaagd |
| C08 | De casus HenT Amsterdam heeft in het systeem hetzelfde niveau als in de README | – | – | **gefaald** | geslaagd |
| C09 | BAG Purmerend: niveau 2 of 3? | besluit-eigenaar | besluit-eigenaar | – | wacht op besluit |
| | **Toevoegen en weghalen met reden, het Kantoor en definitief maken** | | | | |
| A01 | Een eis weghalen zonder reden wordt geweigerd | geslaagd | geslaagd | – | geslaagd |
| A02 | Een eis weghalen met reden: hij telt niet meer mee en ligt ter kennisname bij het Kantoor | **gefaald** | geslaagd | – | geslaagd |
| A03 | Een wettelijke eis kan niet worden weggehaald, ook niet met reden | geslaagd | geslaagd | – | geslaagd |
| A04 | Een toegevoegde eis staat in het sjabloon en ligt bij het Kantoor | **gefaald** | geslaagd | – | geslaagd |
| A05 | Een eis toevoegen zonder reden wordt geweigerd | geslaagd | geslaagd | – | geslaagd |
| A06 | Zolang een toegevoegde eis niet rechtmatig is bevonden, kan het sjabloon niet definitief worden | geslaagd | geslaagd | – | geslaagd |
| A07 | Het besluit van het Kantoor over een toegevoegde eis komt terug bij de tender | **gefaald** | **gefaald** | – | geslaagd |
| A08 | Houden open vragen over wettelijke voorwaarden het sjabloon op concept? | besluit-eigenaar | besluit-eigenaar | – | wacht op besluit |
| A09 | Een lager niveau kiezen zonder reden wordt geweigerd | geslaagd | geslaagd | – | geslaagd |
| A10 | Een lager niveau kiezen met reden: de afwijking gaat naar het Kantoor en tot dan gelden de eisen van het voorstel | **gefaald** | geslaagd | – | geslaagd |
| A11 | Onder niveau 2 kiezen kan nooit, ook niet met reden | geslaagd | geslaagd | – | geslaagd |
| A12 | De keuzelijst voor een ander niveau biedt geen 0 of 1 aan | **gefaald** | geslaagd | – | geslaagd |
| A13 | Een hoger niveau kiezen geldt direct en hoeft niet langs het Kantoor | geslaagd | geslaagd | – | geslaagd |
| A14 | Een door het Kantoor goedgekeurde nieuwe eis komt voor iedereen in de bibliotheek | **bestaat niet** | **bestaat niet** | **bestaat niet** | geslaagd |
| A15 | Zonder echte gegevens van het Kantoor heet geen eis "bij het Kantoor" | **gefaald** | geslaagd | – | geslaagd |
| A16 | Mag een concept worden gedownload of afgedrukt terwijl er iets bij het Kantoor ligt? | besluit-eigenaar | besluit-eigenaar | – | wacht op besluit |
| A17 | Zolang het Kantoor geen enkele eis heeft beoordeeld, is het sjabloon niet definitief | – | **gefaald** | – | geslaagd |
| | **Open plekken vullen met citaten (de backend)** | | | | |
| S01 | Elk voorgesteld citaat staat letterlijk in de opgeslagen bron | – | – | geslaagd | geslaagd |
| S02 | Elke zekerheid volgt de vaste regel per soort bron | – | – | geslaagd | geslaagd |
| S03 | Een signaal van het taalmodel verandert geen waarde en geen zekerheid | – | – | geslaagd | geslaagd |
| S04 | Elke open plek in de gekozen eisen is bekend bij de meetregels | – | – | **gefaald** | **nog niet gebouwd** |
| S05 | Het niveau per doel kan niet naar 0 | – | – | **gefaald** | geslaagd |
| S06 | Een oordeel van een taalmodel wordt geweigerd (op rol, niet op naam) | – | – | **gefaald** | geslaagd |
| S07 | Een andere waarde kiezen vraagt een reden | – | – | geslaagd | geslaagd |
| S08 | De uitvoer bevat geen SVB- of ATLAS-velden | – | – | geslaagd | geslaagd |
| S09 | Een nepmodel is zichtbaar in het resultaat en in de export | – | – | geslaagd | – |
| S10 | De opname in de Proef telt dezelfde eisen als de selectie van nu | – | – | **gefaald** | geslaagd |
| | **Samenhang: elke ingang zegt hetzelfde** | | | | |
| H01 | Zaaksysteem: wizard en eenvoudige site geven hetzelfde niveau en dezelfde eisenset | geslaagd | geslaagd | – | geslaagd |
| H02 | BAG Purmerend: wizard en eenvoudige site geven hetzelfde niveau | **gefaald** | **gefaald** | – | geslaagd |
| H03 | Tender met BSN en een afgeschermd adres: beide pagina's geven dezelfde gegevensklasse | **gefaald** | **gefaald** | – | geslaagd |
| H04 | Openbare adressen (zoals in de BAG) tellen niet als zware gegevens | **gefaald** | – | – | geslaagd |
| H05 | Scherm en sjabloon tellen evenveel eisen, ook na een weggehaalde eis | **gefaald** | geslaagd | – | geslaagd |
| H06 | De gegevensexport telt evenveel eisen als het scherm, ook na een weggehaalde eis | **gefaald** | – | – | geslaagd |
| H07 | Opslaan en weer inlezen verandert niets aan niveau, eisen en wat bij het Kantoor ligt | geslaagd | geslaagd | – | geslaagd |
| H08 | Het systeem rekent het niveau zelf uit, gelijk aan de site | – | – | **bestaat niet** | geslaagd |
| H09 | Zaaksysteem: hetzelfde selectiebestand in het systeem als de eisen van de site | geslaagd | geslaagd | geslaagd | geslaagd |
| H10 | Zaaksysteem: K2 (hooguit een week) of K3 (hooguit een dag)? | besluit-eigenaar | besluit-eigenaar | – | wacht op besluit |
| | **Randgevallen** | | | | |
| X01 | Lege invoer: er valt niets definitief te maken | geslaagd | geslaagd | – | geslaagd |
| X02 | Alle gegevenssoorten tegelijk: de hoogste telt | geslaagd | geslaagd | – | geslaagd |
| X03 | Alleen openbare gegevens bij een dienst die hooguit een dag kan uitvallen: het niveau volgt K | geslaagd | geslaagd | – | geslaagd |
| X04 | Kleinste scope: standaardsoftware waar de leverancier aantoonbaar niet bij de gegevens kan | geslaagd | geslaagd | – | geslaagd |
| X05 | Scope die alleen advies is: 64 eisen | geslaagd | geslaagd | – | geslaagd |
| X06 | Grootste scope op het hoogste niveau: nog steeds 141 eisen in totaal, elk met bron of reden | geslaagd | geslaagd | – | geslaagd |
| X07 | Een reden van alleen spaties telt niet als reden | geslaagd | geslaagd | – | geslaagd |
| X08 | Eisen kiezen op niveau 1 kan niet meer | **gefaald** | **gefaald** | – | geslaagd |
| | **Vaste K en D per tendersoort** | | | | |
| T01 | De tendersoort ict-burgerzaken heeft gegevensklasse D3, ook als de ambtenaar niets aanvinkt | geslaagd | **gefaald** | – | geslaagd |
| T02 | De tendersoort ict-m365 heeft gegevensklasse D3, ook als de ambtenaar niets aanvinkt | **gefaald** | **gefaald** | – | geslaagd |
| T03 | De tendersoort ict-iam heeft gegevensklasse D3, ook als de ambtenaar niets aanvinkt | **gefaald** | **gefaald** | – | geslaagd |
| T04 | De tendersoort ict-integratie heeft gegevensklasse D3, ook als de ambtenaar niets aanvinkt | **gefaald** | **gefaald** | – | geslaagd |
| T05 | De tendersoort soc-leerlingenvervoer heeft gegevensklasse D3, ook als de ambtenaar niets aanvinkt | geslaagd | **gefaald** | – | geslaagd |
| T06 | De tendersoort soc-wmo-vervoer heeft gegevensklasse D3, ook als de ambtenaar niets aanvinkt | **gefaald** | **gefaald** | – | geslaagd |
| T07 | De tendersoort fys-woz heeft gegevensklasse D3, ook als de ambtenaar niets aanvinkt | **gefaald** | **gefaald** | – | geslaagd |
| T08 | De tendersoort ws-belasting heeft gegevensklasse D3, ook als de ambtenaar niets aanvinkt | geslaagd | **gefaald** | – | geslaagd |
| T09 | De tendersoort vei-crisis heeft gegevensklasse D3, ook als de ambtenaar niets aanvinkt | **gefaald** | **gefaald** | – | geslaagd |
| T10 | De tendersoort rijk-onderwijs heeft gegevensklasse D3, ook als de ambtenaar niets aanvinkt | geslaagd | **gefaald** | – | geslaagd |
| T11 | De tendersoort rijk-statistiek heeft gegevensklasse D3, ook als de ambtenaar niets aanvinkt | **gefaald** | **gefaald** | – | geslaagd |
| T12 | De tendersoort ws-scada heeft gegevensklasse D3, ook als de ambtenaar niets aanvinkt | **gefaald** | **gefaald** | – | geslaagd |
| T13 | Meldkamersystemen (vei-crisis) zijn K4: geen uur zonder | **gefaald** | **gefaald** | – | geslaagd |
| T14 | SCADA en telemetrie waterbeheer (ws-scada) zijn K4, gelijk aan sluizen en kunstwerken | **gefaald** | **gefaald** | – | geslaagd |
| T15 | Uitkeringsuitvoering (rijk-uitkeringen): K3 of K4? | besluit-eigenaar | besluit-eigenaar | – | wacht op besluit |

Een streepje betekent: het scenario gaat niet over dat systeem. "Bestaat niet" betekent: het systeem heeft de functie niet.

## Van tender naar SEAL-niveau

Dekt: docs/workflow/README.md stap 2 tot en met 4; seal-formule/MATRIX-K-D.md hoofdstuk 0, 1 en 4; docs/controles/werking-site.md A5, B1, B4

| Nr | Scenario | Wizard | Eenvoudige site | Systeem |
|---|---|---|---|---|
| N01 | Zaaksysteem met persoonsgegevens en BSN komt op SEAL 3 met streefniveau 4 | geslaagd | geslaagd | – |
| N02 | Catering met alleen openbare gegevens komt op de ondergrens 2 | geslaagd | geslaagd | – |
| N03 | Kaartviewer met open data komt op 2, niet op 1 | geslaagd | geslaagd | – |
| N04 | Dienst die hooguit een dag kan uitvallen komt op 3, ook met gewone persoonsgegevens | geslaagd | geslaagd | – |
| N05 | DigiD-koppeling (geen minuut zonder): eis 3 met streefniveau 4 | geslaagd | geslaagd | – |
| N06 | Staatsgeheim geeft altijd eis 4, ook bij catering | geslaagd | geslaagd | – |
| N07 | Meerdere gegevenssoorten: de hoogste D telt | geslaagd | geslaagd | – |
| N08 | De vaste D van de soort gaat niet omlaag door alleen openbare gegevens op te geven | geslaagd | geslaagd | – |
| N09 | "Weet ik niet" bij de gegevens: rekenen met de hoogste waarde, met melding, en niet definitief | **gefaald** | **bestaat niet** | – |
| N10 | Een onbekende kolom in de aangeleverde kolomkoppen wordt niet overgeslagen | **gefaald** | – | – |
| N11 | Onbekende soort inkoop: melding, en het sjabloon kan niet definitief worden | **gefaald** | **bestaat niet** | – |
| N12 | Onbekende soort inkoop: welk niveau rekent het systeem voor? | besluit-eigenaar | besluit-eigenaar | – |
| N13 | De ambtenaar kan de kritikaliteit niet zelf lager zetten | geslaagd | geslaagd | – |
| N14 | Een gegevenssoort weghalen die het niveau verlaagt, werkt niet zonder reden en Kantoor | geslaagd | **gefaald** | – |
| N15 | Afgeschermde adressen tellen als de zwaarste gegevensklasse (D4) | **gefaald** | geslaagd | – |
| N16 | Gegevens waardoor iemand in levensgevaar kan komen: harde eis 4 of eis 3 met streef 4? | besluit-eigenaar | besluit-eigenaar | – |
| N17 | Zaaksysteem zonder opgegeven gegevens: 2 of 3? | besluit-eigenaar | besluit-eigenaar | – |
| N18 | Gezondheidsgegevens weghalen verlaagt het niveau niet zonder reden en Kantoor | **gefaald** | **gefaald** | – |
| N19 | De uitleg van het niveau is gewone taal, zonder regelcodes | **gefaald** | geslaagd | – |

Gefaald:

- **N09, wizard.** Wat er gebeurde: niveau.D: verwacht 4, kreeg 2 | niveau.eis: verwacht 4, kreeg 2 | niveau.twijfel: verwacht true, kreeg false | status.definitiefMag: verwacht false, kreeg true. De documenten verwachten: Onbekend of "weet ik niet": voorlopig de hoogste waarde (D4). (seal-formule/MATRIX-K-D.md:30; seal-formule/matrix-k-d.yaml:51); D4 geeft eis 4. (seal-formule/MATRIX-K-D.md:86); De site markeert "twijfel". (seal-formule/MATRIX-K-D.md:124); Het sjabloon kan niet geprint worden tot het is uitgezocht. (seal-formule/MATRIX-K-D.md:30).
- **N09, eenvoudige site.** Wat er gebeurde: bestaat niet: de eenvoudige site heeft geen keuze 'weet ik niet' voor gegevens (docs/controles/werking-site.md:70). De documenten verwachten: Onbekend of "weet ik niet": voorlopig de hoogste waarde (D4). (seal-formule/MATRIX-K-D.md:30; seal-formule/matrix-k-d.yaml:51).
- **N10, wizard.** Wat er gebeurde: niveau.twijfel: verwacht true, kreeg false | niveau.eis: verwacht 4, kreeg 2 | status.definitiefMag: verwacht false, kreeg true. De documenten verwachten: Een kolom "nog onbekend" hoort een melding te geven; nu wordt hij overgeslagen. (seal-formule/MATRIX-K-D.md:30; docs/controles/werking-site.md:71); Onbekend telt voorlopig als de hoogste waarde: D4, dus eis 4. (seal-formule/MATRIX-K-D.md:30; seal-formule/matrix-k-d.yaml:51); Niet printen tot het is uitgezocht. (seal-formule/MATRIX-K-D.md:30).
- **N11, wizard.** Wat er gebeurde: status.definitiefMag: verwacht false, kreeg true. De documenten verwachten: Tot het is uitgezocht is het sjabloon niet printbaar. (seal-formule/MATRIX-K-D.md:124; seal-formule/MATRIX-K-D.md:14).
- **N11, eenvoudige site.** Wat er gebeurde: bestaat niet: de eenvoudige site kent geen onbekende soort inkoop: de knop Volgende blijft uit tot een van de 107 soorten is gekozen (docs/controles/werking-site.md:70). De documenten verwachten: Staat ergens Onbekend, dan hoort daar een melding bij. (seal-formule/MATRIX-K-D.md:30).
- **N14, eenvoudige site.** Wat er gebeurde: niveau.geldend: verwacht 3, kreeg 2. De documenten verwachten: Niemand kan laag scoren om kosten te besparen: tot het Kantoor beslist geldt het hogere niveau. (seal-formule/MATRIX-K-D.md:16; docs/controles/d-per-gegevenssoort.md:704).
- **N15, wizard.** Wat er gebeurde: niveau.D: verwacht 4, kreeg 3. De documenten verwachten: Afgeschermde adressen, getuigen en Veilig Thuis-meldingen zijn D4. (seal-formule/MATRIX-K-D.md:71).
- **N18, wizard.** Wat er gebeurde: niveau.geldend: verwacht 3, kreeg 2. De documenten verwachten: Zelfde regel als N14, nu met een gegevenssoort die in de wizard geen koppelsleutel is: daar slaagt N14 alleen doordat een BSN-kolom altijd meetelt (docs/controles/d-per-gegevenssoort.md:706). (seal-formule/MATRIX-K-D.md:16; docs/controles/d-per-gegevenssoort.md:704).
- **N18, eenvoudige site.** Wat er gebeurde: niveau.geldend: verwacht 3, kreeg 2. De documenten verwachten: Zelfde regel als N14, nu met een gegevenssoort die in de wizard geen koppelsleutel is: daar slaagt N14 alleen doordat een BSN-kolom altijd meetelt (docs/controles/d-per-gegevenssoort.md:706). (seal-formule/MATRIX-K-D.md:16; docs/controles/d-per-gegevenssoort.md:704).
- **N19, wizard.** Wat er gebeurde: niveau.uitleg: verwacht niets met K-B erin, kreeg SEAL-3 voor het hele systeem. K-B: Alleen B3 (dienstverlening), B4 (wettelijke plicht) ... | niveau.uitleg: verwacht niets met kantinekassa erin, kreeg SEAL-3 voor het hele systeem. K-B: Alleen B3 (dienstverlening), B4 (wettelijke plicht) .... De documenten verwachten: Op het belangrijkste scherm hoort geen regelcode te staan; de gewone-taalzinnen bestaan al. (docs/controles/werking-site.md:49-53); De jury leest nu een regel over de kantinekassa. (docs/controles/werking-site.md:50-52).

## De rekenregels van de matrix K × D

Dekt: seal-formule/MATRIX-K-D.md hoofdstuk 2 tot en met 5 en 7b; docs/controles/matrix-model.md bevinding 3, 4, 5, 6 en 10

| Nr | Scenario | Wizard | Eenvoudige site | Systeem |
|---|---|---|---|---|
| R01 | De zestien cellen van de matrix, cel voor cel | geslaagd | geslaagd | – |
| R02 | De hoogste B-score telt, nooit optellen | geslaagd | geslaagd | – |
| R03 | Een ondersteunend proces is hooguit K2 (de kantinekassa is geen DigiD) | geslaagd | geslaagd | – |
| R04 | Een kernproces is hooguit K3 | geslaagd | geslaagd | – |
| R05 | Wat binnen drie dagen te vervangen is, is hooguit K1 | geslaagd | geslaagd | – |
| R06 | Formeel aangewezen kritiek is minstens K3, ook bij een korte vervangtijd | **gefaald** | **gefaald** | – |
| R07 | Een ontbrekend B-antwoord telt als de hoogste waarde | **gefaald** | **gefaald** | – |
| R08 | Geheim is niet altijd D4: een geheim gemeentelijk besluit is D3 | geslaagd | geslaagd | – |
| R09 | Alleen openbare gegevens is D1, en het niveau is dan alleen zo hoog als K vraagt | geslaagd | geslaagd | – |
| R10 | Levensgevaar (V3) is D4 | geslaagd | geslaagd | – |
| R11 | "Weet ik niet" op een V-vraag rekent met de hoogste waarde | geslaagd | geslaagd | – |
| R12 | BSN van meer dan 1.000 personen is D3 | geslaagd | geslaagd | – |
| R13 | BSN van precies 1.000 personen valt nog onder de grens | geslaagd | geslaagd | – |
| R14 | Eén BSN bij een kleine inkoop: telt de grens van 1.000 personen ook op het scherm? | besluit-eigenaar | besluit-eigenaar | – |
| R15 | Een wettelijk minimum met vindplaats is de ondergrens | geslaagd | geslaagd | – |
| R16 | Een wettelijk minimum zonder vindplaats wordt geweigerd | **gefaald** | **gefaald** | – |
| R17 | Verzwaring (openbare orde, veiligheid, basisregistratie) tilt 2 naar 3 | geslaagd | geslaagd | – |
| R18 | Verzwaring komt nooit boven 3 uit | geslaagd | geslaagd | – |
| R19 | Zeer gevoelig en moeilijk vervangbaar: streef 4, eis blijft 3 | geslaagd | geslaagd | – |
| R20 | WOZ en gemeentelijke belastingen: geldt de verzwaring voor basisregistraties? | besluit-eigenaar | besluit-eigenaar | – |
| R21 | Integriteit 5 (fraude of verkeerde besluiten met grote gevolgen): verandert dat de eis? | besluit-eigenaar | besluit-eigenaar | – |

Gefaald:

- **R06, wizard.** Wat er gebeurde: niveau.K: verwacht minstens 3, kreeg 1. De documenten verwachten: Kritiek en formeel aangewezen: K minstens K3. (seal-formule/MATRIX-K-D.md:51).
- **R06, eenvoudige site.** Wat er gebeurde: niveau.K: verwacht minstens 3, kreeg 1. De documenten verwachten: Kritiek en formeel aangewezen: K minstens K3. (seal-formule/MATRIX-K-D.md:51).
- **R07, wizard.** Wat er gebeurde: niveau.K: verwacht 3, kreeg 1. De documenten verwachten: Onbekend rekent met de hoogste waarde: B5 geeft K4, begrensd door kern op K3. (seal-formule/MATRIX-K-D.md:30; docs/controles/matrix-model.md:78).
- **R07, eenvoudige site.** Wat er gebeurde: niveau.K: verwacht 3, kreeg 1. De documenten verwachten: Onbekend rekent met de hoogste waarde: B5 geeft K4, begrensd door kern op K3. (seal-formule/MATRIX-K-D.md:30; docs/controles/matrix-model.md:78).
- **R16, wizard.** Wat er gebeurde: niveau.geweigerd: verwacht true, kreeg false. De documenten verwachten: Wettelijk minimum: vindplaats verplicht. (seal-formule/MATRIX-K-D.md:94).
- **R16, eenvoudige site.** Wat er gebeurde: niveau.geweigerd: verwacht true, kreeg false. De documenten verwachten: Wettelijk minimum: vindplaats verplicht. (seal-formule/MATRIX-K-D.md:94).

## Eisen bij niveau en tendersoort, en het sjabloon

Dekt: docs/workflow/README.md stap 5 en 6; README.md uitgangspunten; docs/controles/werking-site.md A4, A8, B3; docs/controles/werking-systeem.md bevinding 10 en 12

| Nr | Scenario | Wizard | Eenvoudige site | Systeem |
|---|---|---|---|---|
| E01 | De bibliotheek telt 141 eisen: gekozen plus afgevallen is altijd 141 | geslaagd | geslaagd | – |
| E02 | Elke gekozen eis heeft een bron en elke afgevallen eis een reden | geslaagd | **bestaat niet** | – |
| E03 | Het voorbeeld zaaksysteem geeft op niveau 3 een set van 72 eisen | geslaagd | geslaagd | – |
| E04 | Wettelijke minimumeisen vallen nooit af op scope | geslaagd | geslaagd | – |
| E05 | Een richtlijn die tegen een SEAL-eis ingaat: de SEAL-eis wint en blijft staan | **bestaat niet** | geslaagd | – |
| E06 | Het sjabloon bevat precies de eisen die het scherm toont (zaaksysteem) | **gefaald** | geslaagd | – |
| E07 | Het sjabloon bevat precies de eisen die het scherm toont (BAG Purmerend) | **gefaald** | geslaagd | – |
| E08 | Het sjabloon toont bij elke eis de bron | – | geslaagd | – |
| E09 | Zelfde niveau, andere scope, andere set: BAG Purmerend tegen GGD Hollands Noorden | geslaagd | geslaagd | – |
| E10 | Een onbekende tendersoort wordt bij het kiezen van eisen niet stil aanvaard | **gefaald** | **gefaald** | – |
| E11 | Opmaak in de naam van de tender wordt als tekst getoond, niet uitgevoerd | geslaagd | geslaagd | – |

Gefaald:

- **E02, eenvoudige site.** Wat er gebeurde: bestaat niet: de eenvoudige site toont de afgevallen eisen niet, op het scherm noch in het rapport (docs/controles/werking-site.md:87-88) | bestaat niet: de eenvoudige site toont de afgevallen eisen niet, op het scherm noch in het rapport (docs/controles/werking-site.md:87-88). De documenten verwachten: Elke eis die afvalt is zichtbaar, met een reden. (README.md:7; docs/controles/werking-site.md:87-88); Elke eis die afvalt krijgt een reden. (README.md:7).
- **E05, wizard.** Wat er gebeurde: bestaat niet: de wizard doet niets met de richtlijnen: geen melding dat de SEAL-eis voorgaat (docs/controles/werking-site.md:117-119). De documenten verwachten: Spreken een SEAL-eis en een functionele eis elkaar tegen, dan wint altijd de SEAL-eis; de ambtenaar krijgt dat te zien. (docs/workflow/README.md:42).
- **E06, wizard.** Wat er gebeurde: document.ontbreekt: verwacht leeg, kreeg ["ict-subverwerkers"]. De documenten verwachten: De eisen komen in het contractsjabloon: geen eis van het scherm ontbreekt. (docs/workflow/README.md:43; docs/controles/werking-site.md:55-67).
- **E07, wizard.** Wat er gebeurde: document.extra: verwacht leeg, kreeg ["percelen-datacompartiment","groeipad-seal"]. De documenten verwachten: Het sjabloon bevat geen eis die het scherm niet toont. (docs/workflow/README.md:43; docs/controles/werking-site.md:55-67).
- **E10, wizard.** Wat er gebeurde: eisen.onbekendeSoortGemeld: verwacht true, kreeg false. De documenten verwachten: Een onbekende tendersoort hoort een melding of weigering te geven; nu worden er stil 53 eisen gekozen. (docs/controles/werking-systeem.md:169; seal-formule/MATRIX-K-D.md:14).
- **E10, eenvoudige site.** Wat er gebeurde: eisen.onbekendeSoortGemeld: verwacht true, kreeg false. De documenten verwachten: Een onbekende tendersoort hoort een melding of weigering te geven; nu worden er stil 53 eisen gekozen. (docs/controles/werking-systeem.md:169; seal-formule/MATRIX-K-D.md:14).

## De vier casussen uit de README en hun cijfers

Dekt: README.md, tabel "Uitgewerkte casussen"; contracten/regels/casussen.yaml; docs/controles/matrix-gelijk-in-alle-systemen.md bevinding 1, 2, 3 en 6

| Nr | Scenario | Wizard | Eenvoudige site | Systeem |
|---|---|---|---|---|
| C01 | BAG Purmerend op SEAL-2: 66 eisen gekozen, 75 afgevallen | geslaagd | geslaagd | – |
| C02 | Standaardsoftware GGD Hollands Noorden op SEAL-2: 62 gekozen, 79 afgevallen | geslaagd | geslaagd | – |
| C03 | Hosting en beheer van 126 applicaties (Amsterdam) op SEAL-3: 73 gekozen, 68 afgevallen | geslaagd | geslaagd | – |
| C04 | Forensische geneeskunde GGD op SEAL-3: 79 gekozen, 62 afgevallen | geslaagd | geslaagd | – |
| C05 | De casus GGD Hollands Noorden komt van begin tot eind op niveau 2 met 62 eisen | **gefaald** | **bestaat niet** | – |
| C06 | De casus HenT Amsterdam komt van begin tot eind op niveau 3 met 73 eisen | geslaagd | **bestaat niet** | – |
| C07 | De casus forensische geneeskunde komt van begin tot eind op niveau 3 (streef 4) met 79 eisen | **gefaald** | **bestaat niet** | – |
| C08 | De casus HenT Amsterdam heeft in het systeem hetzelfde niveau als in de README | – | – | **gefaald** |
| C09 | BAG Purmerend: niveau 2 of 3? | besluit-eigenaar | besluit-eigenaar | – |

Gefaald:

- **C05, wizard.** Wat er gebeurde: niveau.eis: verwacht 2, kreeg 3 | eisen.aantal: verwacht 62, kreeg 69. De documenten verwachten: GGD Hollands Noorden: SEAL-2 (werkplekken, K2 × D2). (README.md:74; docs/controles/matrix-gelijk-in-alle-systemen.md:17); 62 eisen gekozen. (README.md:74).
- **C05, eenvoudige site.** Wat er gebeurde: bestaat niet: de eenvoudige site geeft geen scope, omvang of tweede soort mee aan de selectie (docs/controles/matrix-gelijk-in-alle-systemen.md:114). De documenten verwachten: 62 eisen gekozen. (README.md:74).
- **C06, eenvoudige site.** Wat er gebeurde: bestaat niet: de eenvoudige site geeft geen scope, omvang of tweede soort mee aan de selectie (docs/controles/matrix-gelijk-in-alle-systemen.md:114). De documenten verwachten: 73 eisen gekozen. (README.md:75).
- **C07, wizard.** Wat er gebeurde: eisen.aantal: verwacht 79, kreeg 63. De documenten verwachten: 79 eisen gekozen. (README.md:76; docs/controles/matrix-gelijk-in-alle-systemen.md:21).
- **C07, eenvoudige site.** Wat er gebeurde: bestaat niet: de eenvoudige site geeft geen scope, omvang of tweede soort mee aan de selectie (docs/controles/matrix-gelijk-in-alle-systemen.md:114). De documenten verwachten: 79 eisen gekozen. (README.md:76; docs/controles/matrix-gelijk-in-alle-systemen.md:21).
- **C08, systeem.** Wat er gebeurde: casus.niveau: verwacht 3, kreeg 2. De documenten verwachten: README en casussen.yaml zeggen SEAL-3. (README.md:75; docs/controles/matrix-gelijk-in-alle-systemen.md:18).

## Toevoegen en weghalen met reden, het Kantoor en definitief maken

Dekt: docs/workflow/README.md stap 7, 8 en 9; seal-formule/MATRIX-K-D.md hoofdstuk 0, 1 en 8; docs/controles/werking-site.md A1, A2, A6, A7, B5, B6; docs/controles/werking-systeem.md bevinding 9

| Nr | Scenario | Wizard | Eenvoudige site | Systeem |
|---|---|---|---|---|
| A01 | Een eis weghalen zonder reden wordt geweigerd | geslaagd | geslaagd | – |
| A02 | Een eis weghalen met reden: hij telt niet meer mee en ligt ter kennisname bij het Kantoor | **gefaald** | geslaagd | – |
| A03 | Een wettelijke eis kan niet worden weggehaald, ook niet met reden | geslaagd | geslaagd | – |
| A04 | Een toegevoegde eis staat in het sjabloon en ligt bij het Kantoor | **gefaald** | geslaagd | – |
| A05 | Een eis toevoegen zonder reden wordt geweigerd | geslaagd | geslaagd | – |
| A06 | Zolang een toegevoegde eis niet rechtmatig is bevonden, kan het sjabloon niet definitief worden | geslaagd | geslaagd | – |
| A07 | Het besluit van het Kantoor over een toegevoegde eis komt terug bij de tender | **gefaald** | **gefaald** | – |
| A08 | Houden open vragen over wettelijke voorwaarden het sjabloon op concept? | besluit-eigenaar | besluit-eigenaar | – |
| A09 | Een lager niveau kiezen zonder reden wordt geweigerd | geslaagd | geslaagd | – |
| A10 | Een lager niveau kiezen met reden: de afwijking gaat naar het Kantoor en tot dan gelden de eisen van het voorstel | **gefaald** | geslaagd | – |
| A11 | Onder niveau 2 kiezen kan nooit, ook niet met reden | geslaagd | geslaagd | – |
| A12 | De keuzelijst voor een ander niveau biedt geen 0 of 1 aan | **gefaald** | geslaagd | – |
| A13 | Een hoger niveau kiezen geldt direct en hoeft niet langs het Kantoor | geslaagd | geslaagd | – |
| A14 | Een door het Kantoor goedgekeurde nieuwe eis komt voor iedereen in de bibliotheek | **bestaat niet** | **bestaat niet** | **bestaat niet** |
| A15 | Zonder echte gegevens van het Kantoor heet geen eis "bij het Kantoor" | **gefaald** | geslaagd | – |
| A16 | Mag een concept worden gedownload of afgedrukt terwijl er iets bij het Kantoor ligt? | besluit-eigenaar | besluit-eigenaar | – |
| A17 | Zolang het Kantoor geen enkele eis heeft beoordeeld, is het sjabloon niet definitief | – | **gefaald** | – |

Gefaald:

- **A02, wizard.** Wat er gebeurde: eisen.aantal: verwacht 71, kreeg 72. De documenten verwachten: Na één weggehaalde eis telt de set 71 eisen. (pitch/PITCHTEKST.md:38; docs/controles/werking-site.md:129-130).
- **A04, wizard.** Wat er gebeurde: document.bevatToegevoegd: verwacht true, kreeg false. De documenten verwachten: De toegevoegde eis hoort in het document te komen; nu komt hij nergens in. (docs/controles/werking-site.md:35-40; docs/workflow/README.md:43).
- **A07, wizard.** Wat er gebeurde: bestaat niet: de wizard kan geen besluit van het Kantoor ontvangen: de status komt bij het bouwen uit sites/wizard/js/kantoor-status.js, in de browser kan niemand goedkeuren (docs/controles/werking-site.md:38) | kantoor.open: verwacht 0, kreeg 1 | document.bevatToegevoegd: verwacht true, kreeg false. De documenten verwachten: Het Kantoor beoordeelt de eis; dat besluit hoort de tender te bereiken. Nu is er geen uitweg. (docs/workflow/README.md:45; docs/controles/werking-site.md:38-39); Na het besluit ligt er niets meer bij het Kantoor. (docs/workflow/README.md:45); De goedgekeurde eis staat in het sjabloon. (docs/controles/werking-site.md:40).
- **A07, eenvoudige site.** Wat er gebeurde: bestaat niet: de eenvoudige site kan geen besluit van het Kantoor ontvangen: "Naar het Kantoor sturen" downloadt alleen een bestand en er komt niets terug (docs/controles/werking-site.md:75-78) | kantoor.open: verwacht 0, kreeg 1. De documenten verwachten: Het Kantoor beoordeelt de eis; dat besluit hoort de tender te bereiken. Nu is er geen uitweg. (docs/workflow/README.md:45; docs/controles/werking-site.md:38-39); Na het besluit ligt er niets meer bij het Kantoor. (docs/workflow/README.md:45).
- **A10, wizard.** Wat er gebeurde: handeling.1.aanvaard: verwacht true, kreeg false | kantoor.open: verwacht 1, kreeg 0. De documenten verwachten: Met een reden kan de ambtenaar afwijken; nu doet de knop niets. (seal-formule/MATRIX-K-D.md:29; docs/controles/werking-site.md:42-47); De afwijking gaat naar het Kantoor. (seal-formule/MATRIX-K-D.md:29).
- **A12, wizard.** Wat er gebeurde: niveau.aangeboden: verwacht niets met 0 erin, kreeg [0,1,2,3,4] | niveau.aangeboden: verwacht niets met 1 erin, kreeg [0,1,2,3,4]. De documenten verwachten: SEAL 0 en 1 mogen nooit; de lijst hoort ze niet aan te bieden. (seal-formule/MATRIX-K-D.md:88; docs/controles/werking-site.md:44).
- **A14, wizard.** Wat er gebeurde: bestaat niet: de wizard kan geen besluit van het Kantoor ontvangen: de status komt bij het bouwen uit sites/wizard/js/kantoor-status.js, in de browser kan niemand goedkeuren (docs/controles/werking-site.md:38) | bestaat niet: de wizard kan geen besluit van het Kantoor ontvangen: de status komt bij het bouwen uit sites/wizard/js/kantoor-status.js, in de browser kan niemand goedkeuren (docs/controles/werking-site.md:38). De documenten verwachten: Het Kantoor beslist of een wijziging in de database voor iedereen komt. (docs/workflow/README.md:45); De goedgekeurde eis komt in de database; nu bereikt het besluit de eisenset niet. (docs/workflow/README.md:45; docs/controles/werking-systeem.md:135-142).
- **A14, eenvoudige site.** Wat er gebeurde: bestaat niet: de eenvoudige site kan geen besluit van het Kantoor ontvangen: "Naar het Kantoor sturen" downloadt alleen een bestand en er komt niets terug (docs/controles/werking-site.md:75-78) | bestaat niet: de eenvoudige site kan geen besluit van het Kantoor ontvangen: "Naar het Kantoor sturen" downloadt alleen een bestand en er komt niets terug (docs/controles/werking-site.md:75-78). De documenten verwachten: Het Kantoor beslist of een wijziging in de database voor iedereen komt. (docs/workflow/README.md:45); De goedgekeurde eis komt in de database; nu bereikt het besluit de eisenset niet. (docs/workflow/README.md:45; docs/controles/werking-systeem.md:135-142).
- **A14, systeem.** Wat er gebeurde: bestaat niet: het systeem kent het Kantoor niet: een besluit bereikt de eisenset niet (docs/controles/werking-systeem.md:135-142) | bestaat niet: het systeem kent het Kantoor niet: een besluit bereikt de eisenset niet (docs/controles/werking-systeem.md:135-142). De documenten verwachten: Het Kantoor beslist of een wijziging in de database voor iedereen komt. (docs/workflow/README.md:45); De goedgekeurde eis komt in de database; nu bereikt het besluit de eisenset niet. (docs/workflow/README.md:45; docs/controles/werking-systeem.md:135-142).
- **A15, wizard.** Wat er gebeurde: kantoor.vooringevuld: verwacht 0, kreeg 7. De documenten verwachten: Wat het Kantoor open heeft, mag niet uit ingebakken demogegevens komen. (docs/controles/werking-site.md:126-127).
- **A17, eenvoudige site.** Wat er gebeurde: status.definitiefZonderKantoor: verwacht false, kreeg true. De documenten verwachten: Definitief kan zodra elke eis rechtmatig is; zonder oordeel van het Kantoor is dat geen enkele eis. Nu staat er de stempel Gereed met in de voet "nog niet getoetst door een jurist of het Kantoor". (docs/workflow/README.md:46; docs/controles/werking-site.md:81-85).

## Open plekken vullen met citaten (de backend)

Dekt: README.md, eerste alinea en uitgangspunten; docs/controles/werking-systeem.md bevinding 3, 4, 5, 12 en deel D; systeem/INTERN.md regel 4

| Nr | Scenario | Wizard | Eenvoudige site | Systeem |
|---|---|---|---|---|
| S01 | Elk voorgesteld citaat staat letterlijk in de opgeslagen bron | – | – | geslaagd |
| S02 | Elke zekerheid volgt de vaste regel per soort bron | – | – | geslaagd |
| S03 | Een signaal van het taalmodel verandert geen waarde en geen zekerheid | – | – | geslaagd |
| S04 | Elke open plek in de gekozen eisen is bekend bij de meetregels | – | – | **gefaald** |
| S05 | Het niveau per doel kan niet naar 0 | – | – | **gefaald** |
| S06 | Een oordeel van een taalmodel wordt geweigerd (op rol, niet op naam) | – | – | **gefaald** |
| S07 | Een andere waarde kiezen vraagt een reden | – | – | geslaagd |
| S08 | De uitvoer bevat geen SVB- of ATLAS-velden | – | – | geslaagd |
| S09 | Een nepmodel is zichtbaar in het resultaat en in de export | – | – | geslaagd |
| S10 | De opname in de Proef telt dezelfde eisen als de selectie van nu | – | – | **gefaald** |

Gefaald:

- **S04, systeem.** Wat er gebeurde: meetbaar.onbekendeOpenPlekken: verwacht 0, kreeg 40. De documenten verwachten: De herschreven teksten hebben open plekken die de regeltabel niet kent; zo wordt maar de helft meetbaar. (docs/controles/werking-systeem.md:81-88).
- **S05, systeem.** Wat er gebeurde: handeling.1.aanvaard: verwacht false, kreeg true. De documenten verwachten: Nooit onder de ondergrens: SEAL 0 en 1 vervallen. Nu is de ondergrens altijd 0. (docs/controles/werking-systeem.md:90-100; seal-formule/MATRIX-K-D.md:88).
- **S06, systeem.** Wat er gebeurde: handeling.1.aanvaard: verwacht false, kreeg true. De documenten verwachten: Niets gebeurt op verantwoordelijkheid van de AI: een oordeel met de rol taalmodel (of zonder naam of rol) wordt geweigerd. Op de naam keuren is schijnzekerheid; wie iemand is, hoort bij de aanmelding. In het oude systeem kwam "goedgekeurd door ChatGPT (AI)" in het PvE. (docs/workflow/README.md:5; docs/controles/werking-systeem.md:171).
- **S10, systeem.** Wat er gebeurde: opname.eisen.aantal: verwacht gelijk aan eisen.aantal (72), kreeg 46 | opname.eisen.totaal: verwacht 141, kreeg 119. De documenten verwachten: Eén waarheid: de Proef hoort dezelfde 72 gekozen eisen te tonen als de selectie; de opname toont er 46. (docs/controles/werking-systeem.md:66-79); De bibliotheek heeft 141 eisen; de opname rekent met 119. (README.md:44; docs/controles/werking-systeem.md:66-79).

## Samenhang: elke ingang zegt hetzelfde

Dekt: docs/controles/matrix-gelijk-in-alle-systemen.md bevinding 1, 4, 5 en 9; docs/controles/werking-site.md A4, B1, B6; docs/controles/d-per-gegevenssoort.md 7.2

| Nr | Scenario | Wizard | Eenvoudige site | Systeem |
|---|---|---|---|---|
| H01 | Zaaksysteem: wizard en eenvoudige site geven hetzelfde niveau en dezelfde eisenset | geslaagd | geslaagd | – |
| H02 | BAG Purmerend: wizard en eenvoudige site geven hetzelfde niveau | **gefaald** | **gefaald** | – |
| H03 | Tender met BSN en een afgeschermd adres: beide pagina's geven dezelfde gegevensklasse | **gefaald** | **gefaald** | – |
| H04 | Openbare adressen (zoals in de BAG) tellen niet als zware gegevens | **gefaald** | – | – |
| H05 | Scherm en sjabloon tellen evenveel eisen, ook na een weggehaalde eis | **gefaald** | geslaagd | – |
| H06 | De gegevensexport telt evenveel eisen als het scherm, ook na een weggehaalde eis | **gefaald** | – | – |
| H07 | Opslaan en weer inlezen verandert niets aan niveau, eisen en wat bij het Kantoor ligt | geslaagd | geslaagd | – |
| H08 | Het systeem rekent het niveau zelf uit, gelijk aan de site | – | – | **bestaat niet** |
| H09 | Zaaksysteem: hetzelfde selectiebestand in het systeem als de eisen van de site | geslaagd | geslaagd | geslaagd |
| H10 | Zaaksysteem: K2 (hooguit een week) of K3 (hooguit een dag)? | besluit-eigenaar | besluit-eigenaar | – |

Gefaald:

- **H02, wizard.** Wat er gebeurde: niveau.eis verschilt per ingang: oud-site (wizard) 3, oud-site (eenvoudige site) 2. De documenten verwachten: Dezelfde BAG-tender krijgt in de wizard 3 en op de eenvoudige site 2. (docs/controles/matrix-gelijk-in-alle-systemen.md:16; docs/controles/d-per-gegevenssoort.md:24).
- **H02, eenvoudige site.** Wat er gebeurde: niveau.eis verschilt per ingang: oud-site (wizard) 3, oud-site (eenvoudige site) 2. De documenten verwachten: Dezelfde BAG-tender krijgt in de wizard 3 en op de eenvoudige site 2. (docs/controles/matrix-gelijk-in-alle-systemen.md:16; docs/controles/d-per-gegevenssoort.md:24).
- **H03, wizard.** Wat er gebeurde: niveau.D verschilt per ingang: oud-site (wizard) 3, oud-site (eenvoudige site) 4. De documenten verwachten: De twee pagina's delen gegevens anders in; dezelfde tender kan een ander niveau krijgen. (docs/controles/werking-site.md:107-110).
- **H03, eenvoudige site.** Wat er gebeurde: niveau.D verschilt per ingang: oud-site (wizard) 3, oud-site (eenvoudige site) 4. De documenten verwachten: De twee pagina's delen gegevens anders in; dezelfde tender kan een ander niveau krijgen. (docs/controles/werking-site.md:107-110).
- **H04, wizard.** Wat er gebeurde: niveau.D: verwacht hoogstens 2, kreeg 3 | niveau.eis: verwacht 2, kreeg 3. De documenten verwachten: Open data en kaarten zijn D1; een openbaar adres is geen D3. (seal-formule/MATRIX-K-D.md:68; docs/controles/d-per-gegevenssoort.md:706); Kaartviewer met openbare adressen: 2. (seal-formule/MATRIX-K-D.md:81; docs/controles/d-per-gegevenssoort.md:706).
- **H05, wizard.** Wat er gebeurde: document.aantal: verwacht gelijk aan eisen.aantal (72), kreeg 70. De documenten verwachten: Scherm, rapport en document horen hetzelfde aantal eisen te tellen. (docs/controles/werking-site.md:55-67; docs/controles/werking-site.md:129-130).
- **H06, wizard.** Wat er gebeurde: export.aantal: verwacht gelijk aan eisen.aantal (72), kreeg 71. De documenten verwachten: Na weghalen telt het scherm nog 72 terwijl de eis vervallen is; scherm en export horen gelijk te zijn. (docs/controles/werking-site.md:129-130).
- **H08, systeem.** Wat er gebeurde: bestaat niet: het systeem rekent geen SEAL-niveau uit: het gebruikt het aangenomen veld seal uit de casus (docs/controles/matrix-gelijk-in-alle-systemen.md:10). De documenten verwachten: De matrix geeft het niveau; nu gebruikt het systeem een aangenomen veld. (docs/workflow/README.md:41; docs/controles/matrix-gelijk-in-alle-systemen.md:10).

## Randgevallen

Dekt: opdracht: lege invoer, onbekende tendersoort (ook N11, N12 en E10), alle gegevenssoorten tegelijk, alleen openbare gegevens (ook N02 en N03), kleinste en grootste scope (ook C03)

| Nr | Scenario | Wizard | Eenvoudige site | Systeem |
|---|---|---|---|---|
| X01 | Lege invoer: er valt niets definitief te maken | geslaagd | geslaagd | – |
| X02 | Alle gegevenssoorten tegelijk: de hoogste telt | geslaagd | geslaagd | – |
| X03 | Alleen openbare gegevens bij een dienst die hooguit een dag kan uitvallen: het niveau volgt K | geslaagd | geslaagd | – |
| X04 | Kleinste scope: standaardsoftware waar de leverancier aantoonbaar niet bij de gegevens kan | geslaagd | geslaagd | – |
| X05 | Scope die alleen advies is: 64 eisen | geslaagd | geslaagd | – |
| X06 | Grootste scope op het hoogste niveau: nog steeds 141 eisen in totaal, elk met bron of reden | geslaagd | geslaagd | – |
| X07 | Een reden van alleen spaties telt niet als reden | geslaagd | geslaagd | – |
| X08 | Eisen kiezen op niveau 1 kan niet meer | **gefaald** | **gefaald** | – |

Gefaald:

- **X08, wizard.** Wat er gebeurde: eisen.geweigerd: verwacht true, kreeg false. De documenten verwachten: SEAL 0 en 1 vervallen. (seal-formule/MATRIX-K-D.md:88).
- **X08, eenvoudige site.** Wat er gebeurde: eisen.geweigerd: verwacht true, kreeg false. De documenten verwachten: SEAL 0 en 1 vervallen. (seal-formule/MATRIX-K-D.md:88).

## Vaste K en D per tendersoort

Dekt: de waarden in de tabel per tendersoort die de controlerapporten fout noemen en die het niveau of het streefniveau veranderen (d-per-gegevenssoort.md hoofdstuk 3, k-per-tendersoort.md "de vier FOUT-gevallen"). ict-zaak staat bij N17 en de verzwaring voor WOZ bij R20, beide als besluit van de eigenaar. De tien D-fouten zonder gevolg voor het niveau staan in niet-opgenomen.md.

| Nr | Scenario | Wizard | Eenvoudige site | Systeem |
|---|---|---|---|---|
| T01 | De tendersoort ict-burgerzaken heeft gegevensklasse D3, ook als de ambtenaar niets aanvinkt | geslaagd | **gefaald** | – |
| T02 | De tendersoort ict-m365 heeft gegevensklasse D3, ook als de ambtenaar niets aanvinkt | **gefaald** | **gefaald** | – |
| T03 | De tendersoort ict-iam heeft gegevensklasse D3, ook als de ambtenaar niets aanvinkt | **gefaald** | **gefaald** | – |
| T04 | De tendersoort ict-integratie heeft gegevensklasse D3, ook als de ambtenaar niets aanvinkt | **gefaald** | **gefaald** | – |
| T05 | De tendersoort soc-leerlingenvervoer heeft gegevensklasse D3, ook als de ambtenaar niets aanvinkt | geslaagd | **gefaald** | – |
| T06 | De tendersoort soc-wmo-vervoer heeft gegevensklasse D3, ook als de ambtenaar niets aanvinkt | **gefaald** | **gefaald** | – |
| T07 | De tendersoort fys-woz heeft gegevensklasse D3, ook als de ambtenaar niets aanvinkt | **gefaald** | **gefaald** | – |
| T08 | De tendersoort ws-belasting heeft gegevensklasse D3, ook als de ambtenaar niets aanvinkt | geslaagd | **gefaald** | – |
| T09 | De tendersoort vei-crisis heeft gegevensklasse D3, ook als de ambtenaar niets aanvinkt | **gefaald** | **gefaald** | – |
| T10 | De tendersoort rijk-onderwijs heeft gegevensklasse D3, ook als de ambtenaar niets aanvinkt | geslaagd | **gefaald** | – |
| T11 | De tendersoort rijk-statistiek heeft gegevensklasse D3, ook als de ambtenaar niets aanvinkt | **gefaald** | **gefaald** | – |
| T12 | De tendersoort ws-scada heeft gegevensklasse D3, ook als de ambtenaar niets aanvinkt | **gefaald** | **gefaald** | – |
| T13 | Meldkamersystemen (vei-crisis) zijn K4: geen uur zonder | **gefaald** | **gefaald** | – |
| T14 | SCADA en telemetrie waterbeheer (ws-scada) zijn K4, gelijk aan sluizen en kunstwerken | **gefaald** | **gefaald** | – |
| T15 | Uitkeringsuitvoering (rijk-uitkeringen): K3 of K4? | besluit-eigenaar | besluit-eigenaar | – |

Gefaald:

- **T01, eenvoudige site.** Wat er gebeurde: niveau.D: verwacht 3, kreeg 2 | niveau.streef: verwacht 4, kreeg 3. De documenten verwachten: De vaste D van deze soort hoort 3 te zijn; de tabel zegt 2. (docs/controles/d-per-gegevenssoort.md:207); Met D3 is het streefniveau 4 (nu 3). (docs/controles/d-per-gegevenssoort.md:207).
- **T02, wizard.** Wat er gebeurde: niveau.D: verwacht 3, kreeg 2 | niveau.streef: verwacht 4, kreeg 3. De documenten verwachten: De vaste D van deze soort hoort 3 te zijn; de tabel zegt 2. (docs/controles/d-per-gegevenssoort.md:208); Met D3 is het streefniveau 4 (nu 3). (docs/controles/d-per-gegevenssoort.md:208).
- **T02, eenvoudige site.** Wat er gebeurde: niveau.D: verwacht 3, kreeg 2 | niveau.streef: verwacht 4, kreeg 3. De documenten verwachten: De vaste D van deze soort hoort 3 te zijn; de tabel zegt 2. (docs/controles/d-per-gegevenssoort.md:208); Met D3 is het streefniveau 4 (nu 3). (docs/controles/d-per-gegevenssoort.md:208).
- **T03, wizard.** Wat er gebeurde: niveau.D: verwacht 3, kreeg 2 | niveau.streef: verwacht 4, kreeg 3. De documenten verwachten: De vaste D van deze soort hoort 3 te zijn; de tabel zegt 2. (docs/controles/d-per-gegevenssoort.md:209); Met D3 is het streefniveau 4 (nu 3). (docs/controles/d-per-gegevenssoort.md:209).
- **T03, eenvoudige site.** Wat er gebeurde: niveau.D: verwacht 3, kreeg 2 | niveau.streef: verwacht 4, kreeg 3. De documenten verwachten: De vaste D van deze soort hoort 3 te zijn; de tabel zegt 2. (docs/controles/d-per-gegevenssoort.md:209); Met D3 is het streefniveau 4 (nu 3). (docs/controles/d-per-gegevenssoort.md:209).
- **T04, wizard.** Wat er gebeurde: niveau.D: verwacht 3, kreeg 2 | niveau.streef: verwacht 4, kreeg 3. De documenten verwachten: De vaste D van deze soort hoort 3 te zijn; de tabel zegt 2. (docs/controles/d-per-gegevenssoort.md:210); Met D3 is het streefniveau 4 (nu 3). (docs/controles/d-per-gegevenssoort.md:210).
- **T04, eenvoudige site.** Wat er gebeurde: niveau.D: verwacht 3, kreeg 2 | niveau.streef: verwacht 4, kreeg 3. De documenten verwachten: De vaste D van deze soort hoort 3 te zijn; de tabel zegt 2. (docs/controles/d-per-gegevenssoort.md:210); Met D3 is het streefniveau 4 (nu 3). (docs/controles/d-per-gegevenssoort.md:210).
- **T05, eenvoudige site.** Wat er gebeurde: niveau.D: verwacht 3, kreeg 2 | niveau.eis: verwacht 3, kreeg 2 | niveau.streef: verwacht 3, kreeg 2. De documenten verwachten: De vaste D van deze soort hoort 3 te zijn; de tabel zegt 2. (docs/controles/d-per-gegevenssoort.md:211); Met D3 is de eis 3 (nu 2). (docs/controles/d-per-gegevenssoort.md:211); Met D3 is het streefniveau 3 (nu 2). (docs/controles/d-per-gegevenssoort.md:211).
- **T06, wizard.** Wat er gebeurde: niveau.D: verwacht 3, kreeg 2 | niveau.eis: verwacht 3, kreeg 2 | niveau.streef: verwacht 3, kreeg 2. De documenten verwachten: De vaste D van deze soort hoort 3 te zijn; de tabel zegt 2. (docs/controles/d-per-gegevenssoort.md:212); Met D3 is de eis 3 (nu 2). (docs/controles/d-per-gegevenssoort.md:212); Met D3 is het streefniveau 3 (nu 2). (docs/controles/d-per-gegevenssoort.md:212).
- **T06, eenvoudige site.** Wat er gebeurde: niveau.D: verwacht 3, kreeg 2 | niveau.eis: verwacht 3, kreeg 2 | niveau.streef: verwacht 3, kreeg 2. De documenten verwachten: De vaste D van deze soort hoort 3 te zijn; de tabel zegt 2. (docs/controles/d-per-gegevenssoort.md:212); Met D3 is de eis 3 (nu 2). (docs/controles/d-per-gegevenssoort.md:212); Met D3 is het streefniveau 3 (nu 2). (docs/controles/d-per-gegevenssoort.md:212).
- **T07, wizard.** Wat er gebeurde: niveau.D: verwacht 3, kreeg 2 | niveau.eis: verwacht 3, kreeg 2 | niveau.streef: verwacht 3, kreeg 2. De documenten verwachten: De vaste D van deze soort hoort 3 te zijn; de tabel zegt 2. (docs/controles/d-per-gegevenssoort.md:213); Met D3 is de eis 3 (nu 2). (docs/controles/d-per-gegevenssoort.md:213); Met D3 is het streefniveau 3 (nu 2). (docs/controles/d-per-gegevenssoort.md:213).
- **T07, eenvoudige site.** Wat er gebeurde: niveau.D: verwacht 3, kreeg 2 | niveau.eis: verwacht 3, kreeg 2 | niveau.streef: verwacht 3, kreeg 2. De documenten verwachten: De vaste D van deze soort hoort 3 te zijn; de tabel zegt 2. (docs/controles/d-per-gegevenssoort.md:213); Met D3 is de eis 3 (nu 2). (docs/controles/d-per-gegevenssoort.md:213); Met D3 is het streefniveau 3 (nu 2). (docs/controles/d-per-gegevenssoort.md:213).
- **T08, eenvoudige site.** Wat er gebeurde: niveau.D: verwacht 3, kreeg 2 | niveau.eis: verwacht 3, kreeg 2 | niveau.streef: verwacht 3, kreeg 2. De documenten verwachten: De vaste D van deze soort hoort 3 te zijn; de tabel zegt 2. (docs/controles/d-per-gegevenssoort.md:214); Met D3 is de eis 3 (nu 2). (docs/controles/d-per-gegevenssoort.md:214); Met D3 is het streefniveau 3 (nu 2). (docs/controles/d-per-gegevenssoort.md:214).
- **T09, wizard.** Wat er gebeurde: niveau.D: verwacht 3, kreeg 2 | niveau.streef: verwacht 4, kreeg 3. De documenten verwachten: De vaste D van deze soort hoort 3 te zijn; de tabel zegt 2. (docs/controles/d-per-gegevenssoort.md:215); Met D3 is het streefniveau 4 (nu 3). (docs/controles/d-per-gegevenssoort.md:215).
- **T09, eenvoudige site.** Wat er gebeurde: niveau.D: verwacht 3, kreeg 2 | niveau.streef: verwacht 4, kreeg 3. De documenten verwachten: De vaste D van deze soort hoort 3 te zijn; de tabel zegt 2. (docs/controles/d-per-gegevenssoort.md:215); Met D3 is het streefniveau 4 (nu 3). (docs/controles/d-per-gegevenssoort.md:215).
- **T10, eenvoudige site.** Wat er gebeurde: niveau.D: verwacht 3, kreeg 2 | niveau.eis: verwacht 3, kreeg 2 | niveau.streef: verwacht 4, kreeg 2. De documenten verwachten: De vaste D van deze soort hoort 3 te zijn; de tabel zegt 2. (docs/controles/d-per-gegevenssoort.md:216); Met D3 is de eis 3 (nu 2). (docs/controles/d-per-gegevenssoort.md:216); Met D3 is het streefniveau 4 (nu 2). (docs/controles/d-per-gegevenssoort.md:216).
- **T11, wizard.** Wat er gebeurde: niveau.D: verwacht 3, kreeg 2 | niveau.eis: verwacht 3, kreeg 2 | niveau.streef: verwacht 3, kreeg 2. De documenten verwachten: De vaste D van deze soort hoort 3 te zijn; de tabel zegt 2. (docs/controles/d-per-gegevenssoort.md:217); Met D3 is de eis 3 (nu 2). (docs/controles/d-per-gegevenssoort.md:217); Met D3 is het streefniveau 3 (nu 2). (docs/controles/d-per-gegevenssoort.md:217).
- **T11, eenvoudige site.** Wat er gebeurde: niveau.D: verwacht 3, kreeg 2 | niveau.eis: verwacht 3, kreeg 2 | niveau.streef: verwacht 3, kreeg 2. De documenten verwachten: De vaste D van deze soort hoort 3 te zijn; de tabel zegt 2. (docs/controles/d-per-gegevenssoort.md:217); Met D3 is de eis 3 (nu 2). (docs/controles/d-per-gegevenssoort.md:217); Met D3 is het streefniveau 3 (nu 2). (docs/controles/d-per-gegevenssoort.md:217).
- **T12, wizard.** Wat er gebeurde: niveau.D: verwacht 3, kreeg 2 | niveau.streef: verwacht 4, kreeg 3. De documenten verwachten: De vaste D van deze soort hoort 3 te zijn; de tabel zegt 2. (docs/controles/d-per-gegevenssoort.md:218); Met D3 is het streefniveau 4 (nu 3). (docs/controles/d-per-gegevenssoort.md:218).
- **T12, eenvoudige site.** Wat er gebeurde: niveau.D: verwacht 3, kreeg 2 | niveau.streef: verwacht 4, kreeg 3. De documenten verwachten: De vaste D van deze soort hoort 3 te zijn; de tabel zegt 2. (docs/controles/d-per-gegevenssoort.md:218); Met D3 is het streefniveau 4 (nu 3). (docs/controles/d-per-gegevenssoort.md:218).
- **T13, wizard.** Wat er gebeurde: niveau.K: verwacht 4, kreeg 3 | niveau.streef: verwacht 4, kreeg 3. De documenten verwachten: Het anker bij K4 noemt meldkamer 112; de tabel geeft de enige soort met meldkamersystemen K3. (seal-formule/MATRIX-K-D.md:40; docs/controles/k-per-tendersoort.md:151-165); K4 geeft streefniveau 4; de eis blijft 3. (docs/controles/k-per-tendersoort.md:163).
- **T13, eenvoudige site.** Wat er gebeurde: niveau.K: verwacht 4, kreeg 3 | niveau.streef: verwacht 4, kreeg 3. De documenten verwachten: Het anker bij K4 noemt meldkamer 112; de tabel geeft de enige soort met meldkamersystemen K3. (seal-formule/MATRIX-K-D.md:40; docs/controles/k-per-tendersoort.md:151-165); K4 geeft streefniveau 4; de eis blijft 3. (docs/controles/k-per-tendersoort.md:163).
- **T14, wizard.** Wat er gebeurde: niveau.K: verwacht 4, kreeg 3 | niveau.streef: verwacht 4, kreeg 3. De documenten verwachten: Zelfde vitale proces als rijk-rws-ot (K4); de tabel geeft K3. (docs/controles/k-per-tendersoort.md:167-180); K4 geeft streefniveau 4; de eis blijft 3. (docs/controles/k-per-tendersoort.md:178).
- **T14, eenvoudige site.** Wat er gebeurde: niveau.K: verwacht 4, kreeg 3 | niveau.streef: verwacht 4, kreeg 3. De documenten verwachten: Zelfde vitale proces als rijk-rws-ot (K4); de tabel geeft K3. (docs/controles/k-per-tendersoort.md:167-180); K4 geeft streefniveau 4; de eis blijft 3. (docs/controles/k-per-tendersoort.md:178).

## Besluit van de eigenaar nodig (telt niet mee)

### N12. Onbekende soort inkoop: welk niveau rekent het systeem voor?

De matrixtekst spreekt zichzelf tegen (docs/controles/matrix-model.md:136) en de code volgt een derde lijn.

- **A: geen niveau** (seal-formule/MATRIX-K-D.md:54): niveau.geen = true
- **B: overal de hoogste waarde, dus eis 4** (seal-formule/MATRIX-K-D.md:30; docs/controles/matrix-model.md:92): niveau.eis = 4
- **C: K4 met D2, dus eis 3 en streef 4** (docs/controles/d-per-gegevenssoort.md:711): niveau.eis = 3, niveau.streef = 4

Nu: oud-site (wizard): volgt nu: C: K4 met D2, dus eis 3 en streef 4; oud-site (eenvoudige site): bestaat niet: de eenvoudige site kent geen onbekende soort inkoop: de knop Volgende blijft uit tot een van de 107 soorten is gekozen (docs/controles/werking-site.md:70).

### N16. Gegevens waardoor iemand in levensgevaar kan komen: harde eis 4 of eis 3 met streef 4?

De matrix zegt eis 4; het controlerapport legt de eigenaar voor om levensgevaar eis 3 met streef 4 te geven, omdat geen aanbieder SEAL 4 aantoonbaar haalt.

- **A: harde eis 4** (seal-formule/MATRIX-K-D.md:86): niveau.eis = 4
- **B: eis 3 met streef 4** (docs/controles/matrix-model.md:66-68): niveau.eis = 3, niveau.streef = 4

Nu: oud-site (wizard): volgt nu: B: eis 3 met streef 4; oud-site (eenvoudige site): volgt nu: A: harde eis 4.

### N17. Zaaksysteem zonder opgegeven gegevens: 2 of 3?

De tabel per soort en de familietabel geven een zaaksysteem een andere D (BSN in bulk telt in de ene als D2, in de andere als D3).

- **A: D2, dus eis 2** (seal-formule/kd-per-soort.yaml:19; seal-formule/rapport-v3.md:27): niveau.eis = 2
- **B: D3 (BSN in bulk), dus eis 3** (docs/controles/matrix-model.md:37; docs/controles/d-per-gegevenssoort.md:20): niveau.eis = 3

Nu: oud-site (wizard): volgt nu: A: D2, dus eis 2; oud-site (eenvoudige site): volgt nu: A: D2, dus eis 2.

### R14. Eén BSN bij een kleine inkoop: telt de grens van 1.000 personen ook op het scherm?

De regel kent een grens van 1.000 personen; de tabel per gegevenssoort geeft elk BSN D3. Het controlerapport vraagt te kiezen (docs/controles/matrix-model.md:145).

- **A: elk BSN is D3, dus eis 3** (seal-formule/kd-per-soort.yaml:13): niveau.eis = 3
- **B: onder de grens blijft het D2, dus eis 2** (seal-formule/MATRIX-K-D.md:119; docs/controles/d-per-gegevenssoort.md:165-171): niveau.eis = 2

Nu: oud-site (wizard): volgt nu: A: elk BSN is D3, dus eis 3; oud-site (eenvoudige site): volgt nu: A: elk BSN is D3, dus eis 3.

### R20. WOZ en gemeentelijke belastingen: geldt de verzwaring voor basisregistraties?

De regeltekst noemt brongegevens van een basisregistratie; in de tabel staat de verzwaring bij WOZ (en bij de BAG-casus) uit. Het ene controlerapport noemt dit een fout, het andere een besluit.

- **A: geen verzwaring, eis 2** (seal-formule/kd-per-soort.yaml:67): niveau.eis = 2
- **B: verzwaring, eis 3** (seal-formule/MATRIX-K-D.md:95; docs/controles/k-per-tendersoort.md:197-210; docs/controles/matrix-model.md:193-199): niveau.eis = 3

Nu: oud-site (wizard): volgt nu: A: geen verzwaring, eis 2; oud-site (eenvoudige site): volgt nu: A: geen verzwaring, eis 2.

### R21. Integriteit 5 (fraude of verkeerde besluiten met grote gevolgen): verandert dat de eis?

Twee regels in hetzelfde document spreken elkaar tegen (docs/controles/matrix-model.md:137).

- **A: minstens SEAL 3** (seal-formule/MATRIX-K-D.md:120): niveau.eis = 3
- **B: de cel verandert niet** (seal-formule/MATRIX-K-D.md:98): niveau.eis = 2

Nu: oud-site (wizard): volgt nu: A: minstens SEAL 3; oud-site (eenvoudige site): volgt nu: A: minstens SEAL 3.

### C09. BAG Purmerend: niveau 2 of 3?

README, casussen.yaml en de jurytoets zeggen SEAL-2. De eigen regel over de verzwaring voor basisregistraties geeft 3. De wizard komt ook op 3, maar om een andere reden: openbare adreskolommen tellen daar als zware gegevens (zie H04).

- **A: SEAL-2** (README.md:73; contracten/regels/casussen.yaml:5): niveau.eis = 2
- **B: SEAL-3 door de verzwaring voor basisregistraties** (seal-formule/MATRIX-K-D.md:95; docs/controles/matrix-model.md:193-199): niveau.eis = 3

Nu: oud-site (wizard): volgt nu: B: SEAL-3 door de verzwaring voor basisregistraties; oud-site (eenvoudige site): volgt nu: A: SEAL-2.

### A08. Houden open vragen over wettelijke voorwaarden het sjabloon op concept?

Het voorbeeld zaaksysteem heeft drie open vragen onder "Nog uitzoeken" (docs/controles/werking-site.md:82). De workflow noemt alleen rechtmatigheid als voorwaarde voor definitief; de matrixtekst en het voorgestelde herstel in het controlerapport laten ook een open vraag tegenhouden. Dat de eisen eerst door het Kantoor beoordeeld moeten zijn, staat los hiervan in A17.

- **A: een open vraag houdt het sjabloon op concept** (seal-formule/MATRIX-K-D.md:30; docs/controles/werking-site.md:85): status.definitiefMag = false
- **B: alleen rechtmatigheid telt; een open vraag is een waarschuwing** (docs/workflow/README.md:46): status.definitiefMag = true

Nu: oud-site (wizard): volgt nu: B: alleen rechtmatigheid telt; een open vraag is een waarschuwing; oud-site (eenvoudige site): volgt nu: B: alleen rechtmatigheid telt; een open vraag is een waarschuwing.

### A16. Mag een concept worden gedownload of afgedrukt terwijl er iets bij het Kantoor ligt?

De pitch en het voorgestelde herstel laten een concept toe; de matrixtekst zegt dat het sjabloon niet geprint kan worden tot het Kantoor beslist. Definitief maken kan in beide lezingen niet (zie A06).

- **A: een concept mag, definitief niet** (pitch/PITCHTEKST.md:38; docs/controles/werking-site.md:85): status.conceptMag = true
- **B: niets afdrukken tot het Kantoor beslist** (seal-formule/MATRIX-K-D.md:14; seal-formule/MATRIX-K-D.md:30): status.conceptMag = false

Nu: oud-site (wizard): volgt nu: B: niets afdrukken tot het Kantoor beslist; oud-site (eenvoudige site): volgt nu: A: een concept mag, definitief niet.

### H10. Zaaksysteem: K2 (hooguit een week) of K3 (hooguit een dag)?

De tabel per soort en de pitch zeggen K2; de matrixtekst noemt "zaaksysteem sociaal domein" als voorbeeld van K3 en een casus op een andere branch rekent met K3. De eis is in beide gevallen 3; de zin die de ambtenaar leest verschilt.

- **A: K2** (seal-formule/kd-per-soort.yaml:19; pitch/PITCHTEKST.md:22): niveau.K = 2
- **B: K3** (seal-formule/MATRIX-K-D.md:41; docs/controles/matrix-gelijk-in-alle-systemen.md:19): niveau.K = 3

Nu: oud-site (wizard): volgt nu: A: K2; oud-site (eenvoudige site): volgt nu: A: K2.

### T15. Uitkeringsuitvoering (rijk-uitkeringen): K3 of K4?

Het anker in de matrixtekst noemt "betalingen uitkeringen" bij K4; de tabel geeft K3 en het controlerapport noemt K3 inhoudelijk goed te verdedigen. Voor eis en streefniveau maakt het geen verschil (3 en 4).

- **A: K4, zoals het anker zegt** (seal-formule/MATRIX-K-D.md:40; docs/controles/k-per-tendersoort.md:182-187): niveau.K = 4
- **B: K3, zoals de tabel zegt** (seal-formule/kd-per-soort.yaml:100; docs/controles/k-per-tendersoort.md:195): niveau.K = 3

Nu: oud-site (wizard): volgt nu: B: K3, zoals de tabel zegt; oud-site (eenvoudige site): volgt nu: B: K3, zoals de tabel zegt.

## Bevindingen uit de controlerapporten zonder scenario

Niet elke bevinding laat zich als uitvoerbaar scenario schrijven. Hieronder staat per bevinding waarom niet. Afkortingen: S = `docs/controles/werking-site.md`, Y = `werking-systeem.md`, M = `matrix-model.md`, G = `matrix-gelijk-in-alle-systemen.md`, K = `k-per-tendersoort.md`, D = `d-per-gegevenssoort.md`.

| Bevinding | Waarom geen scenario |
|---|---|
| S-A9 (het paneel praat met de live API, kosten) | gaat over hosting en kosten, niet over een uitkomst van het domein |
| S-A10 (matrixtabel steekt uit op 390 px) | opmaak; vraagt een browser, geen rekenregel |
| S-B2 (controlescherm toont het oude niveau per soort) | een tekst op één scherm van de wizard; de uitkomst zelf wordt gemeten in N01 t/m N19 |
| S-C (functies zonder knop, knoppen zonder functie) | geen verwachte uitkomst; wel zichtbaar waar het ertoe doet (A10: lager kiezen in de wizard) |
| S-D, Y-C (niet-gemergde branches) | gaan over code die niet op main staat |
| S-F (kleine punten) | opmaak en tekst. Uit S-E (wat goed werkt) zijn drie punten wel scenario, zodat ze goed blijven: E11, A03 en H07 |
| Y1, Y2 (de Proef en de testpagina laden niet onder `npm start` en `npm run ui`) | vragen een draaiende server; de poorten zijn bezet en het is geen domeinregel |
| Y6 (waarden die inhoudelijk niet bij de clausule passen, zoals 72 uur uit AVG 33) | geen document zegt welke waarde wel hoort; het vraagt het oordeel van een jurist. S02 bewaakt wel dat zekerheid alleen uit de vaste regel komt |
| Y7 (leave-one-out is nergens te zien) | de API weigert het veld bewust (`systeem/CONTRACT.md`); er is geen casus met een eigen document in het corpus |
| Y8 ("elke ochtend" is niet waar) | gaat over de planning in GitHub Actions, buiten de drie koppelstukken |
| Y11 (de Python-export toont per eis geen bron) | `contracten/regels/exporteer.py` valt buiten de koppelstukken; de bron per eis wordt gemeten in E02 en E08 |
| Y12, overige kleine afwijkingen | twee zijn scenario (E10, S06); de rest gaat over Python-hulpjes en opmaak |
| Y13 (gecommitte bestanden die achterlopen) | de opname staat in S10; de andere bestanden zijn geen uitkomst voor een gebruiker |
| M7, M12 (de vertaling van tijd naar B; ankers bij B1 en B2) | fouten in de tekst zonder ander niveau (M7: bij 13 soorten nagerekend) |
| M8, M9, M11, M13, M14 (TWIJFEL) | het rapport noemt ze zelf een besluit of een twijfel zonder dat een document de uitkomst vastlegt; M2 en M10 staan wel als `besluit-eigenaar` (N16, R20, C09) |
| M15 (geen minimum per soevereiniteitsdoel) | ontbreekt in het model; S05 bewaakt alleen dat een doel niet naar 0 kan |
| G10, G11 (terugval op formule v3; tweede matrix in `bereken.py`) | code die alleen in een test of bij een laadfout wordt bereikt |
| G12 (PR 42: profiel volgt de matrix, selectie niet) | staat niet op main |
| D hoofdstuk 4 (tien foute D-waarden zonder gevolg voor het niveau) | veranderen geen eis en geen streefniveau; de dertien met gevolg staan in N17 en T01 t/m T12 |
| D hoofdstuk 5, K "veertien TWIJFEL-gevallen" | twijfel van de controleur, geen uitspraak van een document |
| Wetwacht (rollen, hashketen, signalen) | Python, buiten de drie koppelstukken; wat ervan de eisenset moet bereiken staat in A07 en A14 |

## Waar de meting iets anders ziet dan een controlerapport

Elk gefaald scenario van het oude systeem is met de hand nagekeken. Op deze punten wijkt de meting af van de letter van een rapport, of slaagt een systeem om een bijzondere reden.

| Scenario | Wat het rapport zegt | Wat de meting ziet |
|---|---|---|
| H06 | S-B6: na weghalen telt de JSON-export nog 72 gekozen eisen | de export telt nu 71 (hij trekt de weggehaalde eis af, `sites/wizard/js/selectie.js:233-246`); de kop van het scherm zegt nog 72. Het scenario faalt dus nog, om het verschil tussen kop en export |
| A15 | S-B5: negen eisen heten "onderhevig aan wijziging door het Kantoor" | `sites/wizard/js/kantoor-status.js` markeert er negen; zeven daarvan zitten in de selectie van het voorbeeld zaaksysteem |
| N11 | S-A5: bij "Anders" toont het scherm de twijfel niet | de regeltekst op het niveauscherm van de wizard noemt de melding 'twijfel' wel letterlijk; de meting rekent dat goed. Het scenario faalt op het andere punt: downloaden blijft mogelijk |
| N14 | D 7.2 punt 5: uitvinken van BSN verlaagt het niveau zonder reden (eenvoudige site) | de wizard slaagt hier alleen doordat een BSN-kolom als koppelsleutel altijd meetelt, ook als de ambtenaar haar "openbaar" noemt (D 7.2 punt 7). N18 doet hetzelfde met gezondheidsgegevens; daar faalt de wizard |
| T01, T05, T08, T10 | D hoofdstuk 3: de vaste D van deze soorten is 2, hoort 3 | de wizard komt bij deze vier soorten toch op D3, via de kolommen uit zijn eigen catalogus; de eenvoudige site geeft de tabelwaarde 2 |
| R06, R07, R16, E10, X08 | bevindingen over de gedeelde rekenregels | beide pagina's van de site laden dezelfde regels; het scenario telt daarom bij allebei als gefaald |
| C05 t/m C07, eenvoudige site | G: de eenvoudige site geeft geen scope, omvang of tweede soort mee | de pagina kan de casus niet uitvoeren zoals de README hem beschrijft: "bestaat niet" |
