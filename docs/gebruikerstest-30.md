# Gebruikerstest met 30 gesimuleerde gebruikers (ronde 1, 10 december 2026)

> **Historisch.** Stand 10 december 2026, commit `3f12d7f` (laatste testronde). Paden en aantallen kunnen verouderd zijn: de bouwopdracht `cd demo` is nu `python3 sites/demo/bouw.py` (zie [sites/README.md](../sites/README.md)), en de demo biedt nu 81 van de 107 tendersoorten aan. De branch en eisenaantallen hieronder zijn van toen.

Getest: de demo-site in `sites/demo/` op branch `claude/project-thread-njo9rl` (commit 64a7a8c), gebouwd met `cd demo && python3 bouw.py`.
Scripts: `tools/gebruikerstest/` (Playwright, Chromium). `node sim30.js` draait alle 30; `node alle.js` loopt de snelle route door voor alle 107 tendersoorten.

## Hoe gemeten

- Elke gebruiker heeft een echte taak: organisatie kiezen (zoals hij die zelf zou typen), soort uitbesteding kiezen, gegevens aanleveren (catalogus, plakken, Excel-bestand, of de knop "Direct naar uw eisen en rapport"), dan het contract in Word downloaden en het rapport printen.
- "Gehaald" = resultaatscherm bereikt, Word-bestand gedownload (.docx) en printknop werkt.
- Tijd is een **schatting**, geen meting met mensen: 12 s lezen per scherm, 3 s per klik, 6 s per keuzelijst, 20 s zoeken in een lijst van meer dan 40 opties, 0,3 s per getypt teken, 15 s per foutmelding, 30 s op het resultaat. Echte gebruikers lezen langer.
- Persona's 1 en 2 zijn Sanne en Ahmed uit de challenge. De rest: inkopers van gemeenten, ministeries, uitvoeringsorganisaties, provincies, waterschappen, een veiligheidsregio en Bonaire; van weinig ICT-kennis tot CISO; telefoon (375 px), alleen toetsenbord, haastig, typfouten, tender die niet in de lijst staat.

## Uitkomst

- **29 van 30 gehaald.** Niet gehaald: nr. 19 (gegevens staan op papier, zie K4).
- Geschatte tijd: mediaan 2,9 min, langste 3,2 min. Niemand boven 5 min. Met de knop "Direct naar uw eisen en rapport": 2,2 min.
- 0 console-fouten in alle 30 runs. Word-download werkt in 29 van 29. Telefoon en alleen toetsenbord werken.

## Knelpunten op volgorde van ernst

| # | Ernst | Scherm | Wat de gebruiker deed | Wat misging | Voorstel |
|---|---|---|---|---|---|
| K1 | Hoog | Resultaat + Word | Facilitair inkoper koopt schoonmaak (nr. 18), catering, drukwerk, bouw | Elk van de 107 soorten krijgt 53 tot 73 eisen. Schoonmaak (K1, D2) krijgt 55 eisen, waaronder CLOUD Act, versleuteling en sleutelbeheer, overstappen naar een andere aanbieder (Data Act), percelen per datacompartiment en een groeipad naar hoger SEAL. Alle 33 niet-ICT-soorten (fac-, fys-, inh-) bevatten de CLOUD Act-eis. Een jury die de Moet-eis "passend bij wat wordt ingekocht" toetst, ziet dit direct. | Bij inkoop zonder ICT-dienst (geen hosting of verwerking door de leverancier): SEAL "niet van toepassing" tonen en alleen algemene eisen en AVG-eisen (verwerkersovereenkomst als er persoonsgegevens zijn). Cloud-, sleutel- en exiteisen alleen bij ICT-soorten. |
| K2 | Hoog | Resultaat, print en Word | Iedereen | In de bronvermelding staan interne werkbestanden: "redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md)". 52 keer op het scherm en 47 keer in het Word-contract (87 keer ".md"). Een ambtenaar of jurist kan dit niet naslaan; het oogt onaf. | In de uitvoer vervangen door "Eigen afleiding projectteam, december 2026" en alleen openbare bronnen tonen (AVG art. 48, ESB, GIBIT, Data Act). Bestandsnamen alleen in de repo laten. |
| K3 | Hoog | Stap 1 snelle route, Resultaat | Sanne (Den Haag, zaaksysteem) klikt "Direct naar uw eisen en rapport" | Uitkomst SEAL 2 (K2, D2, "gewone persoonsgegevens"). Met BSN aangevinkt, of via het voorbeeld "Nieuw zaaksysteem", is het SEAL 3. Dezelfde inkoop krijgt dus twee niveaus. Bij SEAL 2 staat "Niet-Europese hyperscaler, standaard EU-regio" als passende oplossing, terwijl de pitch draait om afhankelijkheid van Amerikaanse cloud. | Standaardgegevens per soort laten aansluiten op de praktijk: zaaksysteem, DMS, burgerzaken, sociaal domein bevatten BSN (identificatienummer, D3). Op het resultaat tonen welke gegevens zijn aangenomen, met een link "Aanpassen". |
| K4 | Midden | Stap 2 Gegevens | Cateringinkoper kiest "Papier" (nr. 19) | Melding "Plak minstens één kolomnaam." Er zijn geen kolommen op papier: doodlopend. Geldt waarschijnlijk ook voor Microfiche en Back-uptapes. | Bij niet-digitale bronnen direct de catalogus openen of naar de snelle route sturen. |
| K5 | Midden | Stap 1 Organisatie | Typt "BZK" (nr. 8), "Provincie Noord-Holland" (nr. 13), "Den haag gemeente" (nr. 25) | Geen treffer. Zonder keuze uit de lijst geen huisstijl en geen organisatiesoort; het rapport heet dan "Den haag gemeente" zonder Den Haag-opmaak. | Voorvoegsels negeren bij zoeken (gemeente, provincie, ministerie van, waterschap) en afkortingen toevoegen (BZK, IenW, OCW, VWS, EZK, LNV, JenV, SZW, BZ, Fin, Def, AZ, VRO, KGG, UWV, SVB, DUO, RVO, CBS, IND, RWS). |
| K6 | Midden | Resultaat, printen | Gemeentesecretaris drukt af (nr. 30) | Afdruk van Sanne is 16 A4-pagina's. Pagina 1 bevat de websitekop, de proefversiebalk, het SEAL-blok twee keer en "Hoe is dit berekend?"; de laatste pagina de voettekst. In het rapport staat letterlijk "[logo]". | In @media print alleen het rapport tonen. "[logo]" weglaten of vervangen door de naam in huisstijl. |
| K7 | Laag | Stap 1 Tender | Iedereen | Keuzelijst met 107 soorten zonder zoeken. Een gemeente ziet 29 soorten voor Rijk, provincie of waterschap; een waterschap 39. | Soorten voor de gekozen organisatiesoort bovenaan, de rest onder "Overige", groepen per categorie (optgroup). Geen nieuw veld nodig. |
| K8 | Laag | Stap 3 en 4 | Inkoper met weinig ICT-kennis | Stap 3 toont "Profiel: Kern, B3, I3, V Vertrouwelijk, SVB-profiel B", stap 4 direct daarna "Kritikaliteit K2 en gegevens D3". Twee codestelsels achter elkaar. | In stap 3 alleen gewone taal; codes in "Hoe is dit berekend?". |
| K9 | Laag | Stap 1 "Wat hoort erbij?" | CISO wil een vinkje zetten (nr. 6) | "Meer" staat bij sommige soorten al open. Wie op "Meer" klikt, klapt de lijst juist dicht. | Altijd dicht beginnen, of de kop "Meer" vervangen door "Kenmerken van deze inkoop (al ingevuld)". |

## Wat goed ging

- Voorbeelden (nr. 20, 21) leiden in 1,4 min tot rapport en Word.
- De snelle route doet wat Octavian vroeg: organisatie en uitbesteding kiezen, en je hebt direct niveau, eisen en een printbaar rapport.
- Foutmeldingen zijn duidelijk (nr. 24: "Kies waar uw gegevens staan.").
- Een tender buiten de lijst (drones, nr. 29) loopt via "Anders" gewoon door.

## Alle 30

| Nr | Gebruiker | Tender | Gehaald | SEAL | Eisen | Min (schatting) | Opmerking |
|---|---|---|---|---|---|---|---|
| 1 | Sanne, inkoopadviseur ICT, middelgrote gemeente (challenge-persona) | ict-zaak | Ja | 3 | 72 | 3 |  |
| 2 | Ahmed, applicatiebeheerder ~200 applicaties (challenge-persona) | ict-beheer | Ja | 3 | 69 | 3.1 |  |
| 3 | Inkoper kleine gemeente, weinig ICT-kennis | ict-saas | Ja | 2 | 68 | 2.2 |  |
| 4 | Beleidsmedewerker Jeugd, gemeente Amsterdam | soc-jeugd | Ja | 3 | 65 | 3 |  |
| 5 | Contractmanager Wmo, gemeente Purmerend | soc-wmo | Ja | 3 | 66 | 3 |  |
| 6 | CISO grote gemeente (kritisch, leest alles) | ict-soc | Ja | 3 | 69 | 3.1 |  |
| 7 | Inkoper ministerie BZK, Microsoft 365 | ict-m365 | Ja | 3 | 72 | 3.1 |  |
| 8 | Inkoper typt afkorting "BZK" | rijk-rijksmail | Ja | 3 | 60 | 2.7 | organisatie "BZK" niet gevonden in de lijst |
| 9 | Inkoper Defensie, operationele systemen | rijk-defensie | Ja | 4 | 63 | 2.9 |  |
| 10 | Inkoper Rijkswaterstaat, sluizen | rijk-rws-ot | Ja | 3 | 63 | 2.8 |  |
| 11 | Inkoper Belastingdienst | rijk-belasting | Ja | 3 | 63 | 3 |  |
| 12 | Inkoper UWV, uitkeringen | rijk-uitkeringen | Ja | 3 | 62 | 2.7 |  |
| 13 | Provincie Noord-Holland, OV-concessie | prov-ov | Ja | 2 | 53 | 2.8 | organisatie "Provincie Noord-Holland" niet gevonden in de lijst |
| 14 | Provincie Gelderland, subsidies | prov-subsidies | Ja | 2 | 54 | 3 |  |
| 15 | Waterschap, SCADA-beheerder | ws-scada | Ja | 3 | 63 | 2.8 |  |
| 16 | Hoogheemraadschap, belastingen | ws-belasting | Ja | 2 | 56 | 2.9 |  |
| 17 | Veiligheidsregio, meldkamer | vei-crisis | Ja | 3 | 62 | 3.1 |  |
| 18 | Facilitair inkoper, schoonmaak (geen gegevens) | fac-schoonmaak | Ja | 2 | 55 | 2.2 |  |
| 19 | Inkoper catering, kiest "Papier" | fac-catering | Nee | - | - | 3.2 | stap 2 niet door: Plak minstens één kolomnaam. |
| 20 | GGD-inkoper, forensische geneeskunde (voorbeeld) | voorbeeld | Ja | 3 | 63 | 1.4 |  |
| 21 | Jurist die eerst het voorbeeld bekijkt | voorbeeld | Ja | 3 | 72 | 1.4 |  |
| 22 | Inkoper op telefoon in de trein | ict-werkplek | Ja | 2 | 63 | 2.8 |  |
| 23 | Slechtziende gebruiker, alleen toetsenbord | ict-web | Ja | 2 | 56 | 2.8 |  |
| 24 | Haastige gebruiker klikt meteen Volgende | fys-afval | Ja | 2 | 54 | 3 | eerst Volgende zonder keuze: duidelijke foutmelding |
| 25 | Typt org verkeerd ("Den haag gemeente") en kiest geen suggestie | ict-dms | Ja | 2 | 63 | 2.8 | typt "Den haag gemeente", kiest geen suggestie: geen huisstijl Den Haag |
| 26 | Inkoper AI-chatbot gemeente | ict-ai | Ja | 2 | 61 | 3.1 |  |
| 27 | Openbaar lichaam Bonaire | ict-iaas | Ja | 3 | 69 | 2.8 |  |
| 28 | Inkoper zoekt "camera" voor cameratoezicht | vei-camera | Ja | 3 | 63 | 3 |  |
| 29 | Inkoper met tender die niet in de lijst staat (drones) | anders | Ja | 3 | 60 | 2.9 | tender met "drone" niet te vinden; kiest Anders |
| 30 | Gemeentesecretaris wil alleen niveau + print | ict-burgerzaken | Ja | 3 | 73 | 2.1 |  |

## Snelle route voor alle 107 soorten (organisatie Utrecht)

SEAL 2: 50 soorten, SEAL 3: 52, SEAL 4: 5. Aantal eisen: 53 tot 73. Zie K1.

## Ronde 2 (commit cc1325c, zelfde 30 taken)

- **30 van 30 gehaald.** Word 30/30, printen 30/30, 0 console-fouten. Geschatte tijd: mediaan 2,9 min, langste 3,1 min.
- Snelle route voor alle 107 soorten: SEAL 4: 5, SEAL 3: 58, SEAL 2: 24, geen SEAL nodig: 20. Aantal eisen: 19 tot 73.

| # | Stand na ronde 2 | Hoe gecontroleerd |
|---|---|---|
| K1 | Opgelost. Schoonmaak, catering, drukwerk, afval e.d.: "Geen SEAL-niveau nodig", 20 of 21 eisen. CLOUD Act en sleuteleisen staan alleen nog in de lijst met afgevallen eisen. Parkeren, WOZ, bewaking en salaris houden SEAL 3 (zij verwerken kentekens, WOZ-gegevens, camerabeelden of BSN). | nr. 18, 19, 24 + alle.js |
| K2 | Opgelost. 0 keer "redteam" op scherm (30 runs); Word van Sanne: 0 keer "redteam", ".md" of "contracten-A". | sim30.js + Word-bestand |
| K3 | Opgelost. Den Haag zaaksysteem via snelle route = SEAL 3, gelijk aan de gegevensroute en het voorbeeld. | Word + PDF van Sanne |
| K4 | Deels. "Papier" geeft nog steeds eerst een foutmelding na Volgende, maar die wijst nu naar "Kies zelf uit een lijst". Gebruiker komt er zo wel doorheen. | nr. 19 |
| K5 | Opgelost. "BZK" en "Den haag gemeente" worden herkend (rapport in huisstijl Den Haag). Nieuw, laag: bij "Hoogheemraadschap van Rijnland" staat "De Stichtse Rijnlanden" bovenaan; wie de eerste kiest, kiest fout. Voorstel: exacte treffer bovenaan (K10). | nr. 8, 16, 25 |
| K6 | Opgelost. Afdruk van Sanne: 12 A4, begint met de rapportkop, geen websitekop en geen "[logo]". | PDF van Sanne |
| K7 | Open (niet gedaan). | |
| K8 | Opgelost volgens de demo-thread; niet apart nagelopen. | |
| K9 | Wel te reproduceren: Rotterdam + "Security Operations Center" zet "Meer" open (details open=true). Een klik op "Meer" klapt de lijst dan dicht. | los script |

### Ronde 2 per gebruiker

| Nr | Gehaald | SEAL | Eisen | Min (schatting) |
|---|---|---|---|---|
| 1 | Ja | 3 | 72 | 3 |
| 2 | Ja | 3 | 69 | 3.1 |
| 3 | Ja | 2 | 68 | 2.2 |
| 4 | Ja | 3 | 65 | 3 |
| 5 | Ja | 3 | 66 | 3 |
| 6 | Ja | 3 | 69 | 3.1 |
| 7 | Ja | 3 | 72 | 3.1 |
| 8 | Ja | 3 | 60 | 2.7 |
| 9 | Ja | 4 | 63 | 2.9 |
| 10 | Ja | 3 | 63 | 2.8 |
| 11 | Ja | 3 | 63 | 3 |
| 12 | Ja | 3 | 62 | 2.7 |
| 13 | Ja | 2 | 53 | 2.9 |
| 14 | Ja | 2 | 54 | 3 |
| 15 | Ja | 3 | 63 | 2.8 |
| 16 | Ja | 2 | 56 | 2.9 |
| 17 | Ja | 3 | 62 | 3.1 |
| 18 | Ja | geen | 21 | 2.2 |
| 19 | Ja | geen | 20 | 3.1 |
| 20 | Ja | 3 | 63 | 1.4 |
| 21 | Ja | 3 | 72 | 1.4 |
| 22 | Ja | 2 | 63 | 2.8 |
| 23 | Ja | 2 | 56 | 2.8 |
| 24 | Ja | geen | 20 | 3 |
| 25 | Ja | 2 | 63 | 2.8 |
| 26 | Ja | 2 | 61 | 3.1 |
| 27 | Ja | 3 | 69 | 2.8 |
| 28 | Ja | 3 | 63 | 3 |
| 29 | Ja | 3 | 60 | 2.9 |
| 30 | Ja | 3 | 73 | 2.1 |

## Ronde 3 (commit 3f12d7f, controle K4, K7, K9, K10)

- **30 van 30 gehaald**, Word 30/30, 0 console-fouten, langste geschatte tijd 3,1 min.
- K4 opgelost: "Papier" opent meteen de lijst met gegevenssoorten; de cateringinkoper (nr. 19) komt zonder foutmelding door.
- K7 opgelost: de tenderlijst heeft groepen (ICT, Sociaal domein, ...); soorten voor andere overheden staan onderaan onder "Voor andere overheden".
- K9 opgelost: bij Rotterdam + Security Operations Center staat "Meer" niet meer vanzelf open.
- K10 opgelost: "Hoogheemraadschap van Rijnland" komt bovenaan en wordt goed gekozen (nr. 16).

Alle knelpunten K1 t/m K10 zijn hiermee verwerkt (K8 niet apart nagelopen).
