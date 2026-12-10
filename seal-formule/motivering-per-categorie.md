# Motivering per categorie: wat het SEAL-niveau in een crisisscenario vraagt

Concept, opgesteld met hulp van AI. Een inkoopdeskundige of jurist heeft het nog niet getoetst. De [voorbeelden per tendersoort](lijst-functies-seal.md) rekenen met de vaste startwaarden van de demo.

**Scenario.** Een buitenlandse overheid dwingt leveranciers om Europese overheidsdiensten stil te leggen of toegang tot gegevens te geven. Ondersteuning, updates en de levering van onderdelen kunnen wegvallen. Het scenario laat zien waarom soevereiniteitseisen verschillen per dienst.

## Alleen algemene en persoonsgegevensvereisten bij bepaalde inkoop zonder ICT-dienst

Bij bijvoorbeeld schoonmaak, catering of inhuur zonder ICT-dienst heeft de leverancier geen ICT-dienst te herstellen. Voor die inkoop zijn alleen de algemene eisen en de eisen voor persoonsgegevens bedoeld. De demo laat deze soorten niet kiezen: [alleen-ict.js](../sites/demo/js/alleen-ict.js) haalt ze uit de keuzelijst, zodat er 81 van de 107 tendersoorten overblijven. ICT-inhuur blijft wel kiesbaar.

## SEAL-2: website, kaartviewer en zaaksysteem met de standaardgegevens

Een uitgevallen website of kaartviewer kan de informatievoorziening hinderen. Een uitgevallen zaaksysteem vertraagt de afhandeling van zaken. Voor deze voorbeelden geeft de demo met de standaardgegevens eis 2. Het doel is zeggenschap over gegevens en beheer. Kan een zaaksysteem BSN verwerken, dan kan de demo op basis van een herkende BSN-kolom D3 en eis 3 voorstellen.

## SEAL-3: cloudhosting, netwerk, toegangsbeheer en crisisbeheersing

Uitval van hosting, netwerken of toegangsbeheer kan meerdere diensten tegelijk treffen. Als crisisbeheersing uitvalt, komt ook het werk van hulpdiensten in het gedrang. Voor deze voorbeelden stelt de demo eis 3 voor. Het doel is Europese zeggenschap over gegevens, sleutels en beheer, zodat een buitenlandse overheid een leverancier minder makkelijk kan dwingen gegevens af te geven of de dienst stil te leggen.

## SEAL-4 als streefniveau, harde eis op 3: DigiD en bediening van waterwerken

Uitval van DigiD raakt alle diensten die ervan afhangen. Uitval van de besturing van sluizen en kunstwerken van Rijkswaterstaat (`rijk-rws-ot`) kan de waterveiligheid raken. Bij deze voorbeelden leidt K4 met de standaardgegevens tot eis 3 en streef 4. Extra punten bij de gunning kunnen volledige Europese zeggenschap over techniek en beheer meewegen.

## SEAL-4 als harde eis: defensie, inlichtingen en diplomatiek verkeer

De startwaarden van deze tendersoorten rekenen met D4. Toegang tot zulke gegevens kan levens of de veiligheid van de staat in gevaar brengen. De matrix geeft dan eis 4, ook als de invulling van K lager uitkomt.

## Grenzen van de bescherming

- **Hardware en onderhoud.** Europese zeggenschap over een dienst geeft geen garantie dat onderdelen, updates of ondersteuning beschikbaar blijven.
- **Continuïteit.** Het niveau geeft een voorstel voor eisen. Daadwerkelijke continuïteit hangt ook af van uitwijk, back-ups en herstelproeven.
- **Invoer.** De startwaarden zijn aannames per tendersoort. Antwoorden over uitval en vervangbaarheid en de gegevens van de tender kunnen het voorstel verhogen.
