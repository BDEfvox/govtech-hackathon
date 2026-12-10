# Nederlands en Europees aanbestedingsrecht: wanneer de eisen van een aanbesteding vastliggen, wat nog kan veranderen en wat de gevolgen zijn (stand van 9 december 2026)

> **Historisch.** Stand 9 december 2026.

> Onderzoeksnotitie, op 9 december 2026 opgesteld door een AI-onderzoeksagent voor de uitdaging van de Inkooptafel. Geen juridisch advies. Wat als niet geverifieerd is gemarkeerd, is niet gecontroleerd aan de hand van de officiële geconsolideerde tekst (wetten.overheid.nl blokkeerde geautomatiseerde toegang).

Het uitgangspunt "eisen zijn onveranderlijk zodra de aanbesteding is gepubliceerd" klopt niet. De wet kent vier momenten waarop iets vast komt te liggen:

- **Uiterste termijn voor inschrijving (openbare en niet-openbare procedure):** eisen, gunningscriteria en wegingen kunnen daarvóór nog veranderen, binnen grenzen. Daarna liggen ze vast.
- **Start van een mededingingsprocedure met onderhandeling, concurrentiegerichte dialoog of innovatiepartnerschap:** minimumeisen en gunningscriteria liggen vanaf het begin vast, maar andere specificaties mogen zich ontwikkelen.
- **Ondertekening van de overeenkomst:** de contractvoorwaarden liggen vast, behoudens de wijzigingsroutes van art. 2.163a-g Aw.
- **Intrekking van de aanbesteding:** gedurende de hele procedure mogelijk, mits gemotiveerd. Een rechter kan de intrekking toetsen en terugdraaien.

De details en bronnen volgen hieronder.

## 0. Eerst de voorbehouden die u moet kennen

- **wetten.overheid.nl is geblokkeerd.** De site gaf een pagina met een botcontrole ("Even geduld, wij controleren uw browser"); ik heb het niet opnieuw geprobeerd. Alle citaten uit de Aanbestedingswet (Aw) komen daarom uit de officiële Staatsbladteksten:
  - Stb. 2012, 542 (de oorspronkelijke wet): https://zoek.officielebekendmakingen.nl/stb-2012-542.html
  - Stb. 2016, 241 (de wijzigingswet van 2016): https://zoek.officielebekendmakingen.nl/stb-2016-241.html
  - Elk citaat is gemarkeerd met [volgens Stb. …; geconsolideerde tekst niet geverifieerd]. Eén uitzondering: de huidige tekst van art. 1.10 lid 1 staat afgedrukt in de Gids Proportionaliteit (januari 2022).
- **uitspraken.rechtspraak.nl weigerde elk verzoek** ("Request Rejected"). Nederlandse uitspraken zijn gelezen via omgevingsweb.nl en semantius.nl, die de volledige tekst van de uitspraak weergeven. Uitspraken die ik alleen in zoekfragmenten zag, zijn gemarkeerd als "niet geverifieerd".
- **commissievanaanbestedingsexperts.nl gaf een TLS-fout** in het script. De samenvattingen van de CvAE hieronder zijn via WebFetch verkregen, dat parafraseert. Alleen de korte Nederlandse tekstfragmenten zijn letterlijk, en van de CvAE is niets opgeslagen.
- **Drie uitgangspunten in de opdracht moeten worden gecorrigeerd:**
  1. **Art. 2.74b Aw verlengt geen termijnen.** Het *verkort* de termijn met 5 dagen bij elektronische inschrijving. De verlengingsplicht staat in **art. 2.73 lid 1(d) en lid 2 Aw**, dat art. 47(3)(b) van de Richtlijn weerspiegelt.
  2. **Kyndryl heeft Solvinity niet overgenomen.** De overname werd in november 2025 aangekondigd en op 27 mei 2026 verboden door de staatssecretaris van EZ, op advies van het Bureau Toetsing Investeringen, op grond van de WOZT (Telecommunicatiewet hoofdstuk 14a). Solvinity is daartegen opgekomen. Logius had het DigiD-contract met Solvinity al met twee jaar verlengd. Bron: https://www.accountant.nl/nieuws/2026/5/staatssecretaris-verbiedt-overname-bedrijf-achter-digid/. Het was sectorale toetsingswetgeving die de zeggenschapswijziging tegenhield, niet het aanbestedingsrecht (zie V4).
  3. **"Wettelijk onveranderlijk" is als algemene regel onjuist**, zoals uiteengezet in de tijdlijn in V7.
- **Opmerking over het proces:** vroeg in de sessie heb ik een paar alleen-lezen `grep`-/`cd`-opdrachten uitgevoerd op opgeslagen bestanden. Dat gaat verder dan de Bash-regel "webread only"; ik ben ermee gestopt zodra de adviseur erop wees.

---

## V1. Vóór de uiterste termijn voor inschrijving

### 1.1 Is de Nota van Inlichtingen (NvI) bindend en onderdeel van de aanbestedingsstukken?

Ja.

- **Richtlijn 2014/24 art. 2(1)(13):** "'procurement document' means any document produced or referred to by the contracting authority to describe or determine elements of the procurement or the procedure, including the contract notice … the technical specifications … proposed conditions of contract … **and any additional documents**" (https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:02014L0024-20240101).
- **Aw art. 1.1:** "aanbestedingsstukken: alle stukken die door de aanbestedende dienst of het speciale-sectorbedrijf worden opgesteld of vermeld ter omschrijving of bepaling van onderdelen van de aanbesteding of de procedure" [volgens Stb. 2016, 241].
- **Aw art. 2.53 lid 2:** "De aanbestedende dienst beantwoordt de gestelde vragen in een nota van inlichtingen, die hij aan alle gegadigden of inschrijvers verzendt." [volgens Stb. 2012, 542]
- **Termijn voor de antwoorden, Aw art. 2.54 lid 1:** nadere inlichtingen moeten uiterlijk een vastgesteld aantal dagen vóór de uiterste termijn voor inschrijving worden verstrekt. Stb. 2016, 241 verving "zes dagen" door "**tien dagen**". Dit is een Nederlandse nationale kop: het minimum van de Richtlijn is 6 dagen [geconsolideerde tekst niet geverifieerd].
- **In de praktijk worden nota's van inlichtingen tot integraal onderdeel van de stukken verklaard en na de vragenronde definitief.** Een voorbeeld is de clausule van Heusden, geciteerd in ECLI:NL:RBOBR:2025:5624: "Deze nota van inlichtingen … is een integraal onderdeel van de aanbestedingsdocumenten … Na deze informatieronde staan de aanbestedingsdocumenten definitief vast" (https://semantius.nl/uitspraken/ECLI:NL:RBOBR:2025:5624).
- **Een latere nota van inlichtingen kan in rang boven een eerdere gaan.** In ECLI:NL:RBMNE:2025:776 was bepaald dat de derde NvI "in rangorde voorgaat op de tweede" (https://omgevingsweb.nl/jurisprudentie/eclinlrbmne2025776-rechtbank-midden-nederland-24-02-2025-c-16-584624-kg-za-24-589/).
- **Antwoorden in de nota van inlichtingen moeten aan dezelfde transparantienorm voldoen als de oorspronkelijke stukken.** Gerechtshof Arnhem-Leeuwarden 16 oktober 2018, ECLI:NL:GHARL:2018:9094 (Hoffman/Groningen), geciteerd door PIANOo, paste Borta toe en oordeelde dat "het summiere antwoord op de vragen 12 NvI 1 en 1 NvI 2 niet aan deze strenge eisen voor het stellen van nadere eisen voldoet" (https://www.pianoo.nl/nl/regelgeving/jurisprudentie/jurisprudentieoverzicht/inhoud-van-bestek-contract/nota-van-inlichtingen).

### 1.2 Mogen eisen, gunningscriteria of wegingen vóór de termijn worden gewijzigd? Ja, in drie niveaus

**Uitgangspunt (HvJ EU):**

- **Borta, C-298/15, punt 70:** "the contracting authority cannot, in principle, during an award procedure, amend the scope of the essential conditions of the contract, which include the technical specifications and the award criteria, and on which the economic operators concerned have legitimately relied in order to take the decision to prepare the submission of a tender, or to the contrary to decide not to participate".
- **Punt 71:** "it does not follow that any amendment to the tender specifications after the publication of the tender notice would, as a matter of principle and in all circumstances, be prohibited."

Bron: https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:62015CJ0298

**Niveau 1: verduidelijking of kennelijke fout, via de nota van inlichtingen.**

- **Borta punt 72:** "the contracting authority has the possibility, on an exceptional basis, to correct or amplify the information in the tender specifications which require mere clarification, or to correct obvious material errors, provided that all the tenderers are informed".
- **De grens van wat een nota van inlichtingen kan, Commissie/Nederland (Max Havelaar), C-368/10, punt 55:** nadere inlichtingen "may clarify certain points or supply certain information, [but] **cannot change, even by means of corrections, the meaning of the essential contractual conditions**, to which category the technical specifications and the award criteria belong" (https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:62010CJ0368).
- **Rechtsregel 1 van PIANOo:** "Een wijziging van de belangrijkste voorwaarden van de opdracht - zoals technische specificaties of gunningscriteria - mag niet plaatsvinden via de nota van inlichtingen. Een nieuwe aanbesteding of een rectificatie met opnieuw inachtneming van de termijnen is dan vereist." (PIANOo-URL hierboven)
- **CvAE Advies 625 (21 juni 2021):** het verduidelijken van eisen die in een tweede nota van inlichtingen slechts op ondergeschikte punten waren gewijzigd, "verplicht aanbesteder niet tot heraanbesteding of tot verlenging van de inschrijvingstermijn" (letterlijk fragment; de rest is een parafrase van WebFetch), https://www.commissievanaanbestedingsexperts.nl/documenten/2021/06/21/advies-625. Een zoekfragment uit hetzelfde advies luidt over ingrijpende wijzigingen van gunningscriteria: "Dit is niet toegestaan zonder heraanbesteding, althans de wijziging vergt een aanzienlijke verlenging van de inschrijvingstermijn" (**niet geverifieerd**, pdf niet leesbaar).

**Niveau 2: een aanzienlijke wijziging, via een formele rectificatie met een evenredige verlenging.**

- **Richtlijn art. 47(3):** "Contracting authorities shall extend the time limits for the receipt of tenders … (b) where significant changes are made to the procurement documents. The length of the extension shall be proportionate to the importance of the information or change."
- **Aw art. 2.73 lid 1:** "Een aanbestedende dienst verlengt de termijnen voor het indienen van de inschrijvingen … indien: … c. de tijdig aangevraagde aanvullende informatie … niet uiterlijk tien dagen … voor de … termijn is verstrekt, of d. **de aanbestedingsstukken aanzienlijk gewijzigd zijn**." [volgens Stb. 2016, 241]
- **Aw art. 2.73 lid 2:** "In de gevallen, bedoeld in het eerste lid, onderdelen c en d, dient de duur van de verlenging in redelijke verhouding te staan tot het belang van de informatie of wijziging." [volgens Stb. 2016, 241]
- **Borta punten 75-76:** wijzigingen moeten "adequately publicised, so as to enable all those potential tenderers which are reasonably informed and exercising ordinary care to become acquainted with it under the same conditions and at the same time" zijn. Zij moeten worden aangebracht "before the tenderers submit their bids", en "the time limit … is extended where those changes are substantial, the length of the extension depending on the extent of those changes".
- Ter vergelijking: **art. 2.74b Aw** luidt: "Een aanbestedende dienst kan de termijn … met vijf dagen verkorten, indien hij erin toestemt dat inschrijvingen langs elektronische weg worden ingediend." [volgens Stb. 2016, 241]. Dit is een verkortingsregel.

**Niveau 3: een wezenlijke wijziging die de kring van potentiële inschrijvers verandert, wat intrekken en opnieuw aanbesteden (of opnieuw starten) betekent.**

- **Borta punt 74:** wijzigingen, "although they may be substantial, must not be so substantial that they have attracted potential tenderers which, in the absence of such changes, would not be in a position to submit a tender. That might be the case, in particular, where the changes make the contract noticeably different in nature from the way it was initially described."
- **PIANOo (Nederlandse praktijk):** "Een wijziging is in ieder geval wezenlijk als daardoor de kring van potentiële gegadigden of potentiële inschrijvers verandert … Zaken als geschiktheidseisen, selectiecriteria en gunningscriteria mag de aanbestedende dienst niet meer aanpassen zonder een nieuwe termijn te bieden dan wel de procedure af te breken en een gewijzigde opdracht aan te besteden … Na de uiterste termijn van indiening leidt een wezenlijke wijziging in beginsel tot een nieuwe aanbesteding. Rectificeren is niet meer mogelijk" (https://www.pianoo.nl/nl/inkoopproces/fase-2-doorlopen-aanbestedingsprocedure/aankondigen/niet-wezenlijke-wijziging).

**De bronnen met elkaar in overeenstemming brengen:**

- Max Havelaar punt 55 begrenst wat een nota van inlichtingen als nadere inlichting kan doen.
- Art. 47(3)(b) en Aw 2.73(1)(d) staan formele wijzigingen van de stukken toe, mits ze worden bekendgemaakt en de termijn wordt verlengd, zolang de wijziging niet wezenlijk is.
- **Borta is formeel een uitspraak op grond van de Verdragsbeginselen** over een opdracht buiten Richtlijn 2004/17 (punt 77). Nederlandse rechters (GHARL:2018:9094) en PIANOo passen haar niettemin algemeen toe.
- **Succhi di Frutta C-496/99 P, punt 125** ("may not, at any stage of the procedure, amend the conditions of the invitation to tender, unless the notice … contains an express provision") kan tegenwoordig het best worden gelezen als de regel die na de gunning geldt. Vóór de uiterste termijn is zij ingehaald door art. 47(3)(b) en Borta. https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:61999CJ0496
- **Omstreden punt:** de route van PIANOo voor een wezenlijke wijziging, een "nieuwe termijn via rectificatie", herstelt het probleem eigenlijk alleen in een openbare procedure, waar nieuwe belangstellenden nog kunnen inschrijven. In een niet-openbare procedure kunnen na de selectie geen nieuwe gegadigden meer toetreden, zodat opnieuw beginnen het praktische antwoord is.

**Wegingen:**

- **Commissie/Ierland, C-226/09, punt 60:** gunningscriteria "must not be amended in any way during the tender procedure".
- **Punt 62:** het wijzigen van de weging na een eerste beoordeling van de inschrijvingen "is not consistent with the principle of equal treatment".
- **Punt 63:** daadwerkelijke discriminatie hoeft niet te worden aangetoond: "It is sufficient … that it cannot be ruled out that … it might have had such an effect."
- In de context van die zaak knelt dit het sterkst zodra de inschrijvingen bekend zijn.
- Bron: https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:62009CJ0226

**Het voorbeeld van de ESB van Hilversum (TN-588272)** past in dit kader: drie rectificaties en twee nota's van inlichtingen vóór de uiterste termijn zijn de rechtmatige routes van niveau 1 en niveau 2.

---

## V2. Na de uiterste termijn voor inschrijving

### 2.1 De bevriezing van eisen en inschrijvingen

- **Manova, C-336/12, punt 31:** gelijke behandeling en transparantie "preclude any negotiation between the contracting authority and a tenderer … a tender cannot be amended after it has been submitted, whether at the request of the contracting authority or at the request of the tenderer" (https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:62012CJ0336).
- **Manova punt 40:** "It falls to the contracting authority to comply strictly with the criteria which it has itself laid down."
- **Pizzo, C-27/15, punt 42:** hetzelfde geldt "a fortiori where an exclusion from the procedure is concerned" (https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:62015CJ0027).
- **Succhi punt 116:** de aanbestedende dienst "may not alter the general scheme of the invitation to tender by subsequently proceeding unilaterally to amend one of the essential conditions for the award".
- **Richtlijn art. 56(1)(a):** een inschrijving moet voldoen aan "the requirements, conditions and criteria set out in the contract notice … and in the procurement documents".

### 2.2 Inschrijvingen verduidelijken en herstellen

**Richtlijn art. 56(3):** aanbestedende diensten "may … request the economic operators concerned to submit, supplement, clarify or complete the relevant information or documentation … provided that such requests are made in full compliance with the principles of equal treatment and transparency."

**Aw art. 2.55** (tekst van 2012; niet gewijzigd in 2016, toen is alleen art. 2.55a ingevoegd): "Een aanbestedende dienst kan een ondernemer vragen om zijn inschrijving of verzoek om deelneming nader toe te lichten of aan te vullen, met inachtneming van de artikelen 2.84, 2.85 en 2.102." [volgens Stb. 2012, 542; geconsolideerde tekst niet geverifieerd]

**SAG ELV, C-599/10** (https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:62010CJ0599):

- **Punt 37:** een inschrijver vragen een niet-conforme inschrijving te verduidelijken brengt het risico mee van "making the contracting authority appear to have negotiated with the tenderer on a confidential basis".
- **Punt 40:** "correction or amplification of details of a tender where appropriate, on an exceptional basis, particularly when it is clear that they require mere clarification, or to correct obvious material errors, provided that such amendment does not in reality lead to the submission of a new tender."
- **Punten 42-44:** een verzoek mag pas worden gedaan nadat de aanbestedende dienst alle inschrijvingen heeft bekeken, moet aan alle inschrijvers in dezelfde situatie worden gericht en moet alle onduidelijke onderdelen omvatten.

**Manova punten 39-40:** ontbrekende documenten mogen worden opgevraagd als zij "can be objectively shown to pre-date the deadline", maar niet "if the contract documents required provision of the missing particulars or information, on pain of exclusion".

**Pizzo punt 51:** een ondernemer mag niet worden uitgesloten wegens schending van een verplichting die "does not expressly arise from the documents … but from an interpretation of that law and those documents". In dat geval is herstel "within a period of time set by the contracting authority" toegestaan.

### 2.3 Een eis die na ontvangst van de inschrijvingen onduidelijk, onmogelijk of onevenredig blijkt

**(a) De aanbestedende dienst kan dit niet stilzwijgend repareren.**

- **ECLI:NL:RBMNE:2026:1293 (20 maart 2026), Gemeente Hilversum, een andere aanbesteding ("Locatiebeheer Oekraïne Opvang", niet de ESB):** na de uiterste termijn corrigeerde de gemeente een kennelijk onjuiste prijsformule. De rechter oordeelde dat dit een fundamenteel gebrek was en beval een heraanbesteding (https://omgevingsweb.nl/jurisprudentie/eclinlrbmne20261293-rechtbank-midden-nederland-20-03-2026-c-16-604070-kg-za-25-616/).
  - r.o. 3.6: "niet kan worden uitgesloten dat potentiële gegadigden zich niet hebben ingeschreven vanwege de in de aanbestedingsleidraad geformuleerde formule … Deze handelwijze van de gemeente is in strijd met het transparantiebeginsel."
  - r.o. 3.8: "Het is namelijk aan de aanbestedende dienst om ervoor te zorgen dat de aanbestedingsstukken geen fouten bevatten."
  - De wijzigingen die dezelfde gemeente vóór de termijn in de ESB-aanbesteding aanbracht, waren rechtmatig; deze reparatie na de termijn niet. Dat is het contrast dat hier te trekken valt.

**(b) Intrekking is de legitieme uitweg, maar zij moet gemotiveerd zijn en is toetsbaar.**

- **Croce Amica One, C-440/13** (https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:62013CJ0440):
  - Punt 35: de gronden mogen betrekking hebben op "whether it is expedient, from the point of view of the public interest, to carry an award procedure to its conclusion, having regard … to any change … in the economic context or factual circumstances, or indeed the needs of the contracting authority".
  - Punt 36: "provided the principles of transparency and equal treatment are complied with, a contracting authority cannot be required to carry to its conclusion an award procedure".
  - Punt 34, onder verwijzing naar HI, C-92/00: tegen het besluit moet beroep openstaan en het moet kunnen worden vernietigd. Arrest HI: https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:62000CJ0092
- **ECLI:NL:RBMNE:2025:776 (24 februari 2025):** de aanbestedende dienst trok na de voorlopige gunning in, met een beroep op onduidelijke nota's van inlichtingen. De rechter toetste die reden aan de objectieve CAO-norm (r.o. 4.8: "Beslissend is of de aanbestedingsstukken … naar objectieve maatstaven gemeten ruimte laten voor verschillende interpretaties"), vond de stukken duidelijk en **beval dat de intrekking werd teruggedraaid en de procedure werd hervat**.
- **Nederlandse regel over het opnieuw aanbesteden van een ongewijzigde opdracht (Dirkzwager 2015, secundaire bron):** een heraanbesteding vereist in beginsel een wezenlijk gewijzigde opdracht, tenzij er procedurele gebreken waren of er geen of slechts één geldige inschrijving was. Wijzigingen moeten de specificaties betreffen en niet de beoordelingsmethode, om manipulatie te beperken (Rb. Den Haag 24-04-2015; CvAE Advies 153). Bron: https://www.dirkzwager.nl/kennis/artikelen/intrekken-en-heraanbesteden-waar-moet-je-op-letten. Onzorgvuldig aanbesteden kan tot aansprakelijkheid voor inschrijfkosten leiden (zelfde bron).
- **Als geen geschikte inschrijvingen zijn ontvangen**, staat Richtlijn art. 32(2)(a) een onderhandelingsprocedure zonder voorafgaande bekendmaking toe, "provided that the initial conditions of the contract are not substantially altered". Deze route kunt u niet gebruiken om de problematische eis te laten vallen.

---

## V3. Mededingingsprocedure met onderhandeling, concurrentiegerichte dialoog en innovatiepartnerschap

| Procedure | Wat vanaf het begin vastligt | Wat zich mag ontwikkelen | Tekst |
|---|---|---|---|
| Mededingingsprocedure met onderhandeling (art. 29 Richtlijn; 2.126-2.126a Aw) | Minimumeisen en gunningscriteria | Inschrijvingen, plus technische specificaties en andere stukken die geen minimumeisen zijn, met kennisgeving en tijd om opnieuw in te dienen | Richtlijn 29(3): "**The minimum requirements and the award criteria shall not be subject to negotiations.**" Richtlijn 29(5): aanbestedende diensten "shall inform all tenderers … in writing of any changes to the technical specifications or other procurement documents, other than those setting out the minimum requirements … [and] provide sufficient time for tenderers to modify and re-submit". Aw 2.126a lid 3: "De aanbestedende dienst onderhandelt niet met de inschrijvers over de in artikel 2.126, eerste lid, bedoelde gunningscriteria en de in artikel 2.126, tweede lid, bedoelde minimumeisen." Aw 2.126a lid 5 (verwijst naar "artikel 126" [sic]): wijzigingen van "technische specificaties of aanbestedingsstukken dan die waarbij de minimumeisen worden vastgesteld" moeten worden meegedeeld, met "voldoende tijd" [volgens Stb. 2016, 241] |
| Concurrentiegerichte dialoog (art. 30 Richtlijn; 2.110-2.112 Aw) | Behoeften en voorschriften in de aankondiging of het beschrijvend document; gunningscriteria | De oplossing zelf ("all aspects of the procurement" mogen worden besproken, Richtlijn 30(3)) | Richtlijn 30(6): definitieve inschrijvingen mogen worden verduidelijkt of geoptimaliseerd, maar niet zo dat "the essential aspects of the tender or of the public procurement, including the needs and requirements set out in the contract notice or in the descriptive document, where variations … are likely to distort competition or have a discriminatory effect" worden gewijzigd. Aw 2.110 lid 3 (ingevoegd in 2016): gunningscriteria in de aankondiging of het beschrijvend document. Aw 2.112 lid 2 (2016): onderhandelen na de keuze alleen "mits dit de wezenlijke aspecten van de inschrijving of van de in de aankondiging of het beschrijvend document vermelde behoeften en voorschriften onverlet laat en niet tot vervalsing van de mededinging of discriminatie kan leiden" [volgens Stb. 2016, 241] |
| Innovatiepartnerschap (art. 31 Richtlijn; 2.126b-d Aw) | Minimumeisen en gunningscriteria; afspraken over intellectuele eigendom; beëindigingsmogelijkheden per fase | Inschrijvingen; andere stukken dan de minimumeisen | Richtlijn 31(3): zelfde bewoordingen als 29(3). Aw 2.126c lid 2: "De aanbestedende dienst onderhandelt niet met de inschrijvers over de gunningscriteria en de in artikel 2.126b, derde lid, bedoelde minimumeisen." Aw 2.126d lid 6: beëindiging na fasen alleen als dat in de stukken is vermeld [volgens Stb. 2016, 241] |

Verwante rechtspraak:

- **Nordecon, C-561/12, punten 37-39:** ook bij onderhandelingen is de aanbestedende dienst "is still bound to see to it that those requirements of the contract that it has made mandatory are complied with". Zij mag niet onderhandelen over inschrijvingen die niet aan dwingende eisen voldoen (https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:62012CJ0561).
- **STX/TenneT, ECLI:NL:GHARL:2017:665 (via PIANOo):** in een onderhandelingsprocedure in de speciale sectoren onder de Aw van vóór juli 2016 was het versoepelen van een eis in de BAFO-fase "in beginsel mogelijk", met inachtneming van gelijke behandeling en transparantie.

**Wat dit voor het hulpmiddel betekent:** in deze procedures moet elke eis worden gelabeld als ofwel *minimumeis* (ligt vast bij publicatie), ofwel *onderhandelbare specificatie* (mag zich ontwikkelen, met kennisgeving en tijd).

---

## V4. Na de gunning: wijziging van de overeenkomst (art. 2.163a-g Aw / art. 72 Richtlijn)

**Gesloten lijst.** Aw 2.163a: "Een wijziging van een overheidsopdracht tijdens de looptijd ervan kan uitsluitend zonder nieuwe aanbestedingsprocedure … plaatsvinden in de in dit hoofdstuk bedoelde gevallen." [volgens Stb. 2016, 241, zoals voor heel 2.163a-g; geconsolideerde tekst niet geverifieerd]

| Route | Tekst Aw [Stb. 2016, 241] | Richtlijn |
|---|---|---|
| De minimis | 2.163b lid 1: waarde "lager is dan: 1°. het toepasselijke bedrag, bedoeld in de artikelen 2.1 tot en met 2.6a, en 2°. 10% van de waarde van de oorspronkelijke overheidsopdracht voor leveringen en diensten of 15% … voor werken, en b. de wijziging de algemene aard van de overheidsopdracht niet wijzigt". Lid 3: opeenvolgende wijzigingen worden beoordeeld op de "netto cumulatieve waarde" | 72(2) |
| Herzieningsclausules en opties | 2.163c lid 1: "ongeacht de geldelijke waarde ervan, in de oorspronkelijke aanbestedingsstukken is opgenomen in duidelijke, nauwkeurige en ondubbelzinnige herzieningsclausules, waaronder prijsherzieningsclausules of opties". Lid 2: zij moeten "a. omschrijven de omvang en de aard van mogelijke wijzigingen of opties, b. omschrijven de voorwaarden waaronder deze kunnen worden gebruikt, en c. voorzien niet in wijzigingen of opties die de algemene aard van de opdracht kunnen veranderen" | 72(1)(a) |
| Aanvullende opdrachten | 2.163d: noodzakelijk; wisseling van opdrachtnemer "niet mogelijk is om economische of technische redenen" en zou leiden tot "aanzienlijk ongemak of aanzienlijke kostenstijgingen"; prijsverhoging ≤50% per wijziging; moet op TenderNed worden bekendgemaakt (lid 5) | 72(1)(b) |
| Onvoorziene omstandigheden | 2.163e: "omstandigheden die een zorgvuldige aanbestedende dienst niet kon voorzien"; geen wijziging van de "algemene aard"; ≤50%; bekendgemaakt | 72(1)(c) |
| Nieuwe opdrachtnemer | 2.163f: door "a. een ondubbelzinnige herzieningsclausule", of "b. rechtsopvolging … ten gevolge van herstructurering van de onderneming, waaronder door overname, fusie, acquisitie of insolventie, door een andere ondernemer die voldoet aan de oorspronkelijk vastgestelde geschiktheidseisen", zonder andere wezenlijke wijzigingen en zonder omzeiling | 72(1)(d) |
| Niet wezenlijk | 2.163g lid 2: wezenlijk "indien de overheidsopdracht hierdoor materieel verschilt". Lid 3 noemt vier gevallen die dit "in ieder geval" zijn: (a) de wijziging zou andere gegadigden hebben toegelaten, een andere inschrijving hebben doen winnen, of "bijkomende deelnemers … zouden hebben aangetrokken"; (b) zij verschuift het economisch evenwicht op onvoorziene wijze ten gunste van de opdrachtnemer; (c) "aanzienlijke verruiming van het toepassingsgebied"; (d) een nieuwe opdrachtnemer buiten 2.163f | 72(1)(e), 72(4) |

**Pressetext, C-454/06** (https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:62006CJ0454):

- **Punt 35:** een wijziging is wezenlijk "when it introduces conditions which, had they been part of the initial award procedure, would have allowed for the admission of tenderers other than those initially admitted or would have allowed for the acceptance of a tender other than the one initially accepted".
- **Punt 36:** een wijziging die "extends the scope of the contract considerably".
- **Punt 37:** een wijziging die "changes the economic balance of the contract in favour of the contractor in a manner which was not provided for".
- **Punt 40:** het vervangen van de contractpartij door een nieuwe is in de regel een wijziging van een essentiële voorwaarde.

**Finn Frogne, C-549/14** (een IT-contract) (https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:62014CJ0549):

- **Punt 32:** een wezenlijke wijziging is niet gerechtvaardigd, ook niet als schikking bij "objective difficulties" of omdat de uitvoering "objectively unpredictable" is.
- **Punt 36:** bij onvoorspelbare opdrachten geldt: "the contracting authority may retain the possibility of making amendments, even material ones, … on condition that this is provided for in the documents which governed the award procedure."
- **Punt 29:** ook het *beperken* van de omvang kan wezenlijk zijn, omdat dit de opdracht voor meer ondernemers toegankelijk kan maken.

**Overweging 111** van Richtlijn 2014/24: herzienings- of optieclausules "should not give them unlimited discretion", maar zij mogen "ensure that, for example, communications equipment … continues to be suitable, also in the case of changing communications protocols or other technological changes", en mogen voorzien in aanpassingen "rendered necessary by technical difficulties which have appeared during operation or maintenance" (https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32014L0024).

**Een recent voorbeeld dat eisen na de gunning niet letterlijk onveranderlijk zijn, ECLI:NL:RBROT:2026:5177 (1 mei 2026):** Rotterdam wijzigde na de gunning Eis 184 van het PvE. De rechter oordeelde dat dit een wijziging was, maar geen wezenlijke in de zin van art. 2.163g, mede omdat het verwachte volume binnen de gepubliceerde "(indicatieve) bandbreedte" bleef en de winnaar toch zou hebben gewonnen (r.o. 3.10, 3.16, 3.22) (https://omgevingsweb.nl/jurisprudentie/eclinlrbrot20265177-rechtbank-rotterdam-01-05-2026-c-10-713204-kg-za-26-31/).

### 4.1 Zeggenschapswijziging (het Solvinity-scenario)

- Bij een aandelenovername blijft dezelfde rechtspersoon opdrachtnemer, zodat dit in het algemeen **helemaal geen wisseling van opdrachtnemer** is.
  - **Pressetext punt 51:** bij een beursgenoteerde vennootschap geldt: "the composition of its shareholders is liable to change at any time. As a rule, such a situation does not affect the validity of the award".
  - **Punt 52:** hetzelfde geldt voor coöperaties.
  - **Punt 47:** het overdragen van de aandelen van de *contracterende dochtermaatschappij* aan een derde, na een interne afsplitsing, is "an actual change of contractual partner".
- **Gevolg:** art. 2.163f (en Richtlijn 72(1)(d)) wordt nooit geactiveerd door een overname op het niveau van de moedermaatschappij, zodat het aanbestedingsrecht een soevereiniteitseis daar niet tegen beschermt.
- In de werkelijke zaak-Solvinity was het blokkerende instrument de investerings- en sectortoetsing op grond van de WOZT (bron in paragraaf 0).

### 4.2 "De leverancier blijft gedurende de hele looptijd op SEAL-X" in de overeenkomst vastleggen

1. **Bijzondere uitvoeringsvoorwaarde.** Richtlijn art. 70: voorwaarden die "linked to the subject-matter of the contract … and indicated in the call for competition or in the procurement documents" zijn, en die "may include economic, innovation-related … considerations". Aw art. 2.80 is in 2016 gewijzigd: voorwaarden moeten "verband houden met het voorwerp van de opdracht", en "economische, innovatiegerelateerde, arbeidsgerelateerde" overwegingen zijn toegevoegd [volgens Stb. 2016, 241, wijziging CL; geconsolideerde tekst niet geverifieerd].
2. **Clausule over zeggenschapswijziging en behoud van het zekerheidsniveau.** Eis een meldplicht, een herbeoordeling volgens de gepubliceerde SEAL-methode, hersteltermijnen en sancties. Dit is gewoon contractenrecht, vanaf het begin opgenomen in de aanbestedingsstukken (Succhi 118; Finn Frogne 37).
3. **Beëindiging en exit.**
   - Richtlijn art. 73 verplicht de lidstaten om ten minste in beëindiging te voorzien wanneer "(a) the contract has been subject to a substantial modification, which would have required a new procurement procedure".
   - **Ik kon niet verifiëren hoe Nederland art. 73 heeft omgezet.** Neem een uitdrukkelijk contractueel beëindigingsrecht op voor verlies van het vereiste zekerheidsniveau, plus exit- en transitiebijstand en dataportabiliteit.
4. **Vooraf overeengekomen vervanging van de opdrachtnemer** via een "ondubbelzinnige herzieningsclausule" (2.163f(a)), bijvoorbeeld een EU-exploitant die onder vastgelegde voorwaarden kan intreden.
5. **Let op:** een SEAL-verplichting later *versoepelen* kan zelf een wezenlijke wijziging zijn. De criteria van 2.163g lid 3(a) en (b) zijn van toepassing (een lagere lat had andere inschrijvers kunnen aantrekken, en de versoepeling verschuift het economisch evenwicht ten gunste van de opdrachtnemer). Ook verlagingen moeten daarom door een herzieningsclausule worden geregeld.

---

## V5. De Grossmann-plicht en het risico van de aanbestedende dienst na de uiterste termijn

**Grossmann, C-230/02** (https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:62002CJ0230):

- **Punt 37:** het gunningsbesluit afwachten en daarna de specificaties als discriminerend aanvechten "is not in keeping with the objectives of speed and effectiveness".
- **Punt 40:** iemand mag worden beschouwd "as having lost his right of access to the review procedures … if he did not participate … because there were allegedly discriminatory specifications … but he did not seek review of those specifications before the contract was awarded."

**De Nederlandse lijn is proactiviteit op straffe van rechtsverwerking:**

- **Hof Leeuwarden 5 juni 2012, ECLI:NL:GHLEE:2012:BW7551 (via PIANOo):** "van inschrijver een proactieve houding wordt verwacht die verder gaat dan het uitsluitend stellen van vragen … dat hij ook zonodig actie in rechte onderneemt … vóórdat het tot een (voorlopige) gunningsbeslissing is gekomen."
- **Voorbeeld uit 2025, ECLI:NL:RBOBR:2025:5624 (11 juli 2025, Heusden):** inschrijvers die hun bezwaar tegen een solvabiliteitseis van 30% niet vóór de uiterste termijn hadden geëscaleerd, verloren het recht die eis aan te vechten.
  - r.o. 4.3: "dat hij zijn bezwaren kenbaar maakt zo spoedig mogelijk nadat hij kennis had of had behoren te hebben van de gestelde gebreken".
  - r.o. 4.10: "hebben zij hun rechten verwerkt … en staan de aanbestedingsdocumenten definitief vast".
- **De Nederlandse trend is sinds 2019 milder geworden** (Keus & Groenwold, TA 2022/44; https://duetadvocaten.nl/site/assets/files/1404/ta_2022_44_keus_en_groenwold_-_grip_op_rechtsverwerking_bij_aanbesteden_is_er_weer_een_bestendige_lijn.pdf):
  - Wie voldoende kritische vragen heeft gesteld, verwerkt zijn recht niet door zonder voorbehoud in te schrijven.
  - Rechtsverwerking geldt niet voor gebreken die vóór de inschrijving niet kenbaar waren.
  - Fundamentele gebreken gaan vóór rechtsverwerking (Hof Arnhem-Leeuwarden 15 februari 2022, ECLI:NL:GHARL:2022:1150, r.o. 3.28).
  - Kortgedingclausules zijn niet altijd toelaatbaar (Hof Den Haag 25 mei 2021, ECLI:NL:GHDHA:2021:890).

**Resterend risico voor de aanbestedende dienst na de uiterste termijn, dat Grossmann niet wegneemt:**

1. **Fundamentele gebreken.** RBMNE:2026:1293 r.o. 3.10 verwierp het Grossmann-verweer omdat "bij een fundamenteel gebrek in de aanbestedingsstukken de aanbestedende dienst zich er niet tegen kan verzetten dat een inschrijver dit gebrek … aan de orde stelt, ook al heeft deze vóór de inschrijving daarover geen bezwaren geuit."
2. **Voorwaarden die niet te begrijpen waren.** eVigilo, C-538/13, punt 58: beroep moet open blijven staan voor "reasonably well-informed and normally diligent tenderers who could understand the tender conditions only when the contracting authority, after evaluating the tenders, provided exhaustive information relating to the reasons for its decision" (punt 56: of de inschrijver om verduidelijking heeft gevraagd, telt mee) (https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:62013CJ0538).
3. **De eigen wijzigingen van de aanbestedende dienst na de termijn** (V2).
4. **Intrekkingsbesluiten** (Croce Amica; RBMNE:2025:776).

**Aanhangige wetgeving, niet in werking:** Wetsvoorstel 36 874, "versterking van de rechtsbescherming bij aanbesteden" (https://zoek.officielebekendmakingen.nl/kst-36874-2.pdf). Het zou invoeren:

- Een verplicht klachtenloket (art. 4.26a), voor klachten over "de door de aanbestedende dienst … gestelde eisen, voorwaarden, criteria" (lid 3(a)).
- Een klachttermijn die "ten minste zeven dagen" vóór de uiterste termijn voor inschrijving overlaat (art. 4.26e lid 1).
- Klachten bij de CvAE die de procedure **opschorten** (art. 4.27e).

Status: "in behandeling bij de Tweede Kamer", met een verslag van 4 november 2026 (https://www.eerstekamer.nl/wetsvoorstel/36874_wijzigingswet_versterking). Het klachtenmeldpunt van Hilversum dat de opensourceklacht afwees, is daarom op dit moment een vrijwillig mechanisme.

---

## V6. Proportionaliteit, motiveringsplicht en soevereiniteitseisen

### 6.1 De motiveringsplicht

**Art. 1.10 lid 1 Aw** (huidige tekst, afgedrukt in de Gids, januari 2022): "uitsluitend eisen, voorwaarden en criteria aan de inschrijvers en de inschrijvingen die in een redelijke verhouding staan tot het voorwerp van de opdracht."

- **Lid 2** somt de in aanmerking te nemen factoren op, waaronder "c. de inhoud van de geschiktheidseisen; … f. de gunningscriteria; … h. de voorwaarden van de overeenkomst".
- **Lid 4:** "De aanbestedende dienst past de in het derde lid bedoelde voorschriften toe **of motiveert een afwijking** van een of meer van die voorschriften in de aanbestedingsstukken." [lid 2-4 volgens Stb. 2012, 542]
- Art. 1.13 is de tegenhanger voor de nationale procedure.
- **Correctie op de opdracht: de 'pas toe of leg uit'-plicht staat in lid 4, niet in lid 2.**
- **Er is geen algemene wettelijke plicht om elke eis in de stukken te rechtvaardigen.** Motivering is verplicht:
  - bij afwijking van de Gids;
  - bij samenvoeging van opdrachten (1.5 lid 2: "gemotiveerd in de aanbestedingsstukken");
  - bij het niet verdelen in percelen (1.5 lid 3; Richtlijn 46(1));
  - bij gunning op laagste prijs;
  - op verzoek, voor de keuze van de procedure (1.4 lid 3) [volgens Stb. 2012, 542].

**De Gids:**

- Het is een "verplicht richtsnoer"; voor afwijken geldt "Pas toe of leg uit, gemotiveerd in de aanbestedingsstukken" (https://www.pianoo.nl/nl/inkopen-het-kort/welke-wet-en-regelgeving-er-over-aanbesteden/wat-moet-ik-weten-over-de-gids).
- De huidige versie is de 3e herziening van 1 januari 2022 (https://www.pianoo.nl/nl/regelgeving/document/12664/gids-proportionaliteit).
- Gids p. 10: "Elke aanbestedende dienst moet zijn keuze tot afwijking van deze voorschriften kunnen motiveren, bijvoorbeeld wanneer zwaardere eisen gekozen worden … niet … een algemene afwijkingsgrond."

### 6.2 Rechtspraak over strenge IT-eisen

- **CvAE Advies 476 (2018):** on-premise eisen en SaaS uitsluiten was toegestaan. "Uitgangspunt is dat een aanbestedende dienst in beginsel vrij is te bepalen wat hij wil inkopen"; "Het is aan de aanbestedende dienst om zelf het tempo te bepalen waarin hij die mogelijke migratie uitvoert" (https://www.commissievanaanbestedingsexperts.nl/documenten/2018/07/27/advies-476).
- **CvAE Advies 830 (16 april 2026):** een klacht tegen de eis dat standaardsoftware bij inschrijving volledig aan een uitgebreid PvE moet voldoen, werd ongegrond verklaard omdat de leverancier haar "onvoldoende concreet heeft onderbouwd" (https://www.commissievanaanbestedingsexperts.nl/documenten/2026/04/16/advies-830).
- **CvAE Advies 832 (5 oktober 2026):** samenvoeging van acht kernapplicaties in één alles-in-één-systeem; **de klacht werd gegrond verklaard** omdat de motivering op grond van art. 1.5 lid 3 de toegang van het mkb niet had meegewogen (parafrase) (https://www.commissievanaanbestedingsexperts.nl/documenten/2026/10/05/advies-832).
- **Gelijkwaardigheidsregels die gelden voor normen en certificaten (bijvoorbeeld ISO 27001):**
  - Richtlijn 42(3)(b): verwijzingen naar normen moeten vergezeld gaan van "'or equivalent'".
  - Richtlijn 42(4): geen verwijzing naar "a specific make or source … or a specific origin" "unless justified by the subject-matter".
  - Richtlijn 62(1): aanbestedende diensten "shall recognise equivalent certificates … [and] accept other evidence of equivalent quality assurance measures where the economic operator … had no possibility of obtaining such certificates within the relevant time limits".
  - Richtlijn 42(2): technische specificaties "shall not have the effect of creating unjustified obstacles".
- **Ik heb geen Nederlandse uitspraak of CvAE-advies uit 2025-2026 gevonden die rechtstreeks oordeelt over SEAL-, alleen-EU- of alleen-opensource-eisen.** De zaak KPMG tegen de Staat over juridische clouddiensten (ECLI:NL:RBDHA:2026:25412) kwam alleen in zoekresultaten voor en gaat over de procedure, niet over een soevereiniteitseis (**niet geverifieerd**).

### 6.3 "Buy European", de GPA en het EU-verbod op discriminatie

- **Ondernemers uit GPA-landen:** Richtlijn 25: aanbestedende diensten "shall accord to the works, supplies, services and economic operators of the signatories [to the GPA and other agreements] treatment no less favourable" bij gedekte opdrachten. Een alleen-EU-knock-out op grond van nationaliteit of eigendom is daarom bij opdrachten onder de GPA in strijd met art. 25, tenzij een uitzondering geldt. **Ik heb de veiligheidsuitzonderingen niet onderzocht** (art. III GPA; Richtlijn 15; art. 346 VWEU).
- **Derde landen buiten de GPA, Kolin C-652/22:**
  - Ondernemers uit landen zonder overeenkomst kunnen zich niet op de richtlijn beroepen (punt 45).
  - Alleen de EU mag wetgeving over hun toegang vaststellen (punt 61).
  - Zolang EU-handelingen ontbreken, "it is for the contracting entity to assess whether economic operators of a third country … should be admitted" en of de vergelijking van de inschrijvingen moet worden aangepast (punten 63-64).
  - Bron: https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:62022CJ0652
- **Functionele eisen zijn de route met minder risico.** Eisen zoals afdwingbaar EU-recht, afscherming tegen extraterritoriale wetgeving, sleutels in handen van de klant en uitvoering vanuit de EU hangen niet af van herkomst. Zij moeten wel verband houden met het voorwerp van de opdracht en evenredig zijn.
- **Twee aanhangige EU-voorstellen, geen van beide geldend recht:**
  - **CADA, COM(2026) 502** (3 juni 2026; procedure 2026/0138/COD).
    - Art. 30(2): overheidsinstanties buiten activiteiten van openbare orde "shall use cloud computing services that have been recognised … as having a Union assurance level 1".
    - Art. 30(3): activiteiten van openbare orde in NIS2-sectoren "shall only procure … Union assurance level 2, 3 or 4".
    - Art. 30(4): afwijkingen "on an exceptional basis and where duly justified" (geen erkende dienst; een eerdere aanbesteding mislukt; onevenredige kosten).
    - Art. 32(2)(d): gunningscriteria voor "Union added value" moeten "ancillary and not decisive" zijn.
    - Bron: https://data.consilium.europa.eu/doc/document/ST-10104-2026-INIT/en/pdf
    - Het IViR (UvA) leest art. 30 zo: "Een gemeente of ministerie mag geen strengere eisen stellen" (https://ibestuur.nl/markt-en-overheid/digitale-infrastructuur/cloud-and-ai-development-act-kritiek-op-soevereiniteit). **Dat is een interpretatie, geen uitdrukkelijke tekst.**
    - De niveaus 1-4 van CADA zijn **niet** SEAL-0 tot en met SEAL-4.
  - **Public Procurement Act, COM(2026) 590** (9 september 2026): een verordening die de richtlijnen zou vervangen en "introduce a European preference". De streefdatum voor afronding van de onderhandelingen is het vierde kwartaal van 2027 (https://www.europarl.europa.eu/legislative-train/theme-a-new-plan-for-europe-s-sustainable-prosperity-and-competitiveness/file-public-procurement-act).

### 6.4 Wat het SEAL-kader werkelijk zegt (primaire bron)

Bron: https://commission.europa.eu/document/download/09579818-64a6-4dd5-9577-446ab6219113_en

- **Hoe het wordt gebruikt:** "The SEAL level is used as a Minimum Assurance Level. The tender specifications indicate a minimum SEAL level … **for each Sovereignty Objective**. Tenders that do not offer the required (minimum) levels of assurance consistently across all objectives will be rejected." Daarnaast geldt: "The Sovereignty Score contributes to the quality score of the tender, as an Award Criterion".
- **Tijdens de uitvoering:** de resultaten "may also be used … during the performance of the contract(s)".
- **SEAL-3 heet in v1.2.1 "Digital Resilience".** SEAL-4 is "Technology and operations under complete EU control, subject only to EU law, with no critical non-EU dependencies."
- **Wegingen van de score:** SOV-1 15%, SOV-2 10%, SOV-3 10%, SOV-4 15%, SOV-5 20%, SOV-6 15%, SOV-7 10%, SOV-8 5%.
- **De eigen aanbesteding van de Commissie** liep onder het Cloud III DPS en het Financieel Reglement, en is in april 2026 voor EUR 180 miljoen aan vier aanbieders gegund (https://commission.europa.eu/news-and-media/news/sovereign-cloud-framework-explained-2026-06-01_en). Het is een ontwerpsjabloon, geen precedent onder de Aw.

---

## V7. Praktische synthese

### 7.1 Tijdlijn

| Fase | Ligt vast | Kan nog veranderen | Instrument | Juridisch risico |
|---|---|---|---|---|
| Voorbereiding (vóór de aankondiging) | Niets | Alles | Marktconsultatie (Richtlijn 40: advies mag worden gebruikt "provided that such advice does not have the effect of distorting competition") | Laag; ongelijke informatie als Richtlijn 41 wordt genegeerd |
| Publicatie → uiterste termijn (openbaar/niet-openbaar) | Voorwerp en in beginsel de essentiële voorwaarden (Borta 69-70) | Verduidelijkingen en kennelijke fouten; aanzienlijke wijzigingen; wegingen alleen bij uitzondering, en nooit meer zodra de inschrijvingen bekend zijn | Nota van inlichtingen (niveau 1); rectificatie op TenderNed plus evenredige verlenging (2.73(1)(d)/(2) Aw; Richtlijn 47(3)(b)); intrekken en opnieuw starten (niveau 3) | Wijziging te groot voor een nota van inlichtingen (Max Havelaar 55); onvoldoende verlenging (Borta 76); wijziging trekt nieuwe potentiële inschrijvers aan (Borta 74) |
| Vanaf publicatie (onderhandeling, dialoog, innovatiepartnerschap) | Minimumeisen en gunningscriteria vanaf het begin (Richtlijn 29(3), 31(3); 2.126a lid 3, 2.126c lid 2 Aw); behoeften en voorschriften bij de dialoog (Richtlijn 30(6)) | Andere specificaties en stukken, met schriftelijke kennisgeving en tijd (Richtlijn 29(5); 2.126a lid 5 Aw); de oplossing (dialoog) | Onderhandelingsronden; schriftelijke kennisgeving; BAFO | Onderhandelen over niet-conforme inschrijvingen (Nordecon); minimumeisen verschuiven |
| Na de uiterste termijn → gunning | Eisen, gunningscriteria, weging, inschrijvingen | Alleen verduidelijking van inschrijvingen (Richtlijn 56(3); 2.55 Aw; SAG ELV; Manova) | Verzoek om verduidelijking aan alle inschrijvers in dezelfde situatie | Verkapte onderhandeling; reparaties na de termijn zijn fundamentele gebreken (RBMNE:2026:1293) |
| Op elk moment vóór de overeenkomst | n.v.t. | De procedure als geheel | Gemotiveerde intrekking (Croce Amica 35-36) | Rechterlijke terugdraaiing als de redenen niet standhouden (RBMNE:2025:776); aansprakelijkheid voor inschrijfkosten |
| Uitvoering van de overeenkomst | Contractvoorwaarden | Alleen via 2.163b-g (de minimis; herzieningsclausule/optie; aanvullende opdrachten; onvoorziene omstandigheden; rechtsopvolging; niet wezenlijk) | Vooraf opgestelde clausules; bekendmaking op TenderNed (2.163d/e) | Een onrechtmatige wijziging betekent heraanbesteding, mogelijk vernietiging; beëindiging volgens Richtlijn 73 |

### 7.2 Flexibiliteitsmechanismen om vanaf het begin in te bouwen

1. **Gescoorde gunningscriteria in plaats van knock-outeisen.**
   - Gunningscriteria mogen "quality, including technical merit … innovative characteristics" omvatten (Richtlijn 67(2)).
   - De "degree to which those tenders are consistent with the requirements" kan zelf een criterium zijn (eVigilo punt 65).
   - **Een minimumscore als drempel binnen de technische beoordeling is rechtmatig** (Montte C-546/16, dictum 1: inschrijvingen "which do not reach a predetermined minimum score threshold … are excluded"; https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:62016CJ0546).
   - Dit is het model van de Commissie: een SEAL-ondergrens per doel plus de Sovereignty Score als gunningscriterium.
2. **Herzieningsclausules en opties (2.163c Aw; Richtlijn 72(1)(a); overweging 111):** een optie om naar een hoger SEAL-niveau te gaan, clausules voor technologiewijziging, migratie- en exitopties. Zij moeten "duidelijke, nauwkeurige en ondubbelzinnige" zijn en mogen de "algemene aard" niet veranderen. Opties tellen mee voor de geraamde waarde (Richtlijn 5(1)).
3. **Gefaseerd SEAL-groeipad als uitvoeringsvoorwaarde (Richtlijn 70; 2.80 Aw):** bijvoorbeeld SEAL-2 bij ingebruikname en SEAL-3 uiterlijk in maand X, met sancties. Later ontheffing verlenen is riskant (2.163g lid 3(a)/(b)).
4. **Percelen:** verdelen is de standaard (1.5 lid 3 Aw; Richtlijn 46(1)). Een apart perceel voor soevereine hosting beperkt de reikwijdte van een strenge eis. CvAE 832 (2026) laat zien dat ongemotiveerd samenvoegen van IT-functies geen stand houdt.
5. **Raamovereenkomst met minicompetitie:**
   - Nadere opdrachten mogen gebruikmaken van "the same terms … and, where necessary, more precisely formulated terms" (Richtlijn 33(5); 2.143 lid 3 Aw).
   - Nadere opdrachten mogen "under no circumstances entail substantial modifications" (Richtlijn 33(2); 2.140 lid 2 Aw, gewijzigd in "wezenlijke wijzigingen").
   - De aankondiging moet de geraamde en de maximale hoeveelheid of waarde vermelden (Simonsen & Weel, C-23/20, punt 80; https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:62020CJ0023).
   - Een SEAL-niveau per nadere opdracht vaststellen kan alleen als de stukken van de raamovereenkomst daarin voorzien.
6. **Dynamisch aankoopsysteem, DPS (Richtlijn 34):** open "throughout the period of validity … to any economic operator that satisfies the selection criteria". Dit was het instrument van de Commissie voor de SEAL-aanbesteding.
7. **Varianten (Richtlijn 45):** sta alternatieve oplossingen toe die aan gestelde minimumeisen voldoen; varianten moeten in de aankondiging worden vermeld.
8. **Onderhandelingsprocedure of dialoog** waar eisen zich werkelijk moeten kunnen ontwikkelen (V3). Het hulpmiddel moet minimumeisen als zodanig markeren.
9. **Voorbehoud van intrekking, plus een duidelijk venster voor vragen en klachten in de stukken.** RBOBR:2025:5624 laat zien dat een klachtclausule van 10 dagen vóór de termijn wordt gehandhaafd.

---

## Oordeel: wanneer zijn de eisen van een aanbesteding onveranderlijk, en wat betekent dat voor een hulpmiddel dat eisen genereert?

**In één alinea:** De eisen van een aanbesteding zijn niet onveranderlijk vanaf publicatie. In openbare en niet-openbare procedures kunnen zij nog worden verduidelijkt via de nota van inlichtingen, aanzienlijk worden gewijzigd via een rectificatie met een evenredige verlenging van de termijn (art. 2.73 lid 1(d)/lid 2 Aw; art. 47(3)(b) Richtlijn; Borta 72-76) of, wanneer een wijziging de kring van potentiële inschrijvers zou veranderen, worden vervangen door de aanbesteding in te trekken en opnieuw aan te besteden (Borta 74; PIANOo). Zij komen vast te liggen op de **uiterste termijn voor inschrijving**. Daarna mogen eisen, criteria, wegingen noch inschrijvingen veranderen: zelfs het corrigeren van een kennelijke fout is een fundamenteel gebrek (Manova 31; Commissie/Ierland 60-63; RBMNE:2026:1293). In de mededingingsprocedure met onderhandeling, de concurrentiegerichte dialoog en het innovatiepartnerschap liggen de **minimumeisen en gunningscriteria vanaf de start vast** (art. 29(3), 30(6), 31(3) Richtlijn; 2.126a lid 3, 2.126c lid 2 Aw), terwijl andere specificaties zich met kennisgeving mogen ontwikkelen. Na de gunning liggen de **contractvoorwaarden vast**, behoudens de gesloten lijst van art. 2.163b-g Aw: de minimis, vooraf opgestelde herzienings- of optieclausules, aanvullende opdrachten, onvoorziene omstandigheden, rechtsopvolging en niet-wezenlijke wijzigingen. De uitweg is gedurende het hele traject een **gemotiveerde intrekking**, die een rechter kan toetsen en terugdraaien (Croce Amica 35-36; RBMNE:2025:776). Grossmann verlegt het risico van onduidelijke of onevenredige eisen naar inschrijvers die zwijgen (RBOBR:2025:5624). Het beschermt de aanbestedende dienst niet tegen fundamentele gebreken (GHARL:2022:1150; RBMNE:2026:1293) of tegen voorwaarden die een zorgvuldige inschrijver pas kon begrijpen nadat de redenen voor de gunning waren gegeven (eVigilo 58).

**Voor het hulpmiddel betekent "in één keer goed":**

- **(a)** Schrijf eisen die duidelijk, nauwkeurig en ondubbelzinnig zijn (Succhi 111; Borta 69). Voor SEAL betekent dat: de beoordelingsmethode en de bijdragende factoren publiceren en een **minimumvector per doel** vermelden. Een kaal "SEAL-3" loopt het risico niet aan de transparantienorm te voldoen. SEAL volgt uit de eigen vragenlijst van de aanbestedende dienst, niet uit een certificaat.
- **(b)** Deel elke regel in als knock-out-minimumeis, gescoord gunningscriterium (eventueel met een Montte-drempel), uitvoeringsvoorwaarde, of optie-/herzieningsclausule.
- **(c)** Genereer de motiveringen die de wet werkelijk verlangt: afwijkingen van de Gids, samenvoeging en percelen op grond van 1.5, en waarom een soevereiniteitsniveau verband houdt met de opdracht en evenredig is. Voeg "or equivalent" ("of gelijkwaardig") toe overal waar normen of certificaten worden aangehaald.
- **(d)** Stel de wijzigingsroutes van de overeenkomst vooraf op (2.163c-clausules voor een hoger SEAL-niveau, technologiewijziging en exit; clausules over zeggenschapswijziging en beëindiging), omdat het aanbestedingsrecht een overname op het niveau van de moedermaatschappij niet opvangt.
- **(e)** Toon een wijzigingenlogboek: wat vóór de uiterste termijn nog via nota van inlichtingen of rectificatie kan worden hersteld, en wat daarna niet meer kan veranderen.

Merk op dat het SEAL-kader voor clouddiensten is geschreven. Het toepassen op een aanbesteding van een ESB of integratieplatform is een analogie die het hulpmiddel moet signaleren.

---

## Onzekere of omstreden punten

- **Geconsolideerde teksten van de Aw:** 1.1, 1.5, 1.10 lid 2-4, 2.54, 2.55, 2.73, 2.80, 2.126-2.126d, 2.163a-g en art. 2 Aanbestedingsbesluit zijn niet geverifieerd aan de hand van wetten.overheid.nl.
- **Wezenlijke wijziging vóór de uiterste termijn:** de "nieuwe termijn via rectificatie" van PIANOo tegenover het "mag geen nieuwe potentiële inschrijvers aantrekken" van Borta. In de praktijk hangt dit af van het type procedure.
- **Dekking onder de GPA van Nederlandse gemeentelijke IT-diensten voor leveranciers uit de VS:** EU Appendix I, Annex 2 en General Notes, plus drempelbedragen; e-gpa.wto.org was geblokkeerd.
- **Veiligheidsuitzonderingen** (art. III GPA, Richtlijn 15, art. 346 VWEU): niet onderzocht.
- **Nederlandse omzetting van art. 73 Richtlijn (beëindiging):** niet geverifieerd.
- **Het voorschrift uit de Gids over certificaten** is niet gevonden. Ik heb in plaats daarvan Richtlijn 62(1) aangehaald.
- **Niet opgehaald:** Lavorgna C-309/18, Archus C-131/16, MA.T.I. SUD C-523/16.
- **Alleen uit zoekfragmenten, beschouw als niet geverifieerd:** RBLIM:2026:5449, RBROT:2026:8937, RBDHA:2025:241, GHDHA:2018:2612, GHDHA:2015:2944 (geciteerd via TA 2022), RBDHA:2026:25412 en CvAE 482/613/765/790/791/520.
- **CADA:** de lezing van het IViR dat er "geen strengere niveaus" mogen worden gesteld; een gemeld compromis van het Ierse voorzitterschap (één enkele secundaire bron).
- **Ouderdom van bronnen:** de intrekkingsregels van Dirkzwager dateren uit 2015.

---
