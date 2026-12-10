# Gezamenlijke inkoop: Sociaal domein regio Haaglanden, met Veilig Thuis (voorbeeld)

**Status: teamvoorstel, Kantoor stelt vast.** Gemaakt door `gezamenlijk/bundel.py`; deterministisch, geen taalmodel. Niet getoetst door een jurist of inkoopdeskundige.

- Applicatiefamilie: `sociaal-domein` (gedeelde classificatie, `seal-formule/applicatiefamilies.yaml`)
- Tendersoort: `soc-wmo`
- Penvoerder: Gemeente Den Haag

## 1. Niveau per deelnemer

| Deelnemer | K | D | SEAL-eis | Streef | Afwijking van de gedeelde classificatie |
|---|---|---|---|---|---|
| Gemeente Den Haag | K3 | D3 | 3 | 4 | geen |
| Gemeente Delft | K3 | D3 | 3 | 4 | geen |
| Gemeente Zoetermeer | K3 | D3 | 3 | 4 | geen |
| Veilig Thuis Haaglanden | K3 | D4 | 4 | 4 | v_ja: Meldingen over huiselijk geweld bevatten afgeschermde adressen; uitlekken kan levensgevaar opleveren (V3). (vastgesteld door Privacy officer Veilig Thuis (rol)) |

Regels: G-GEDEELD. Elke deelnemer begint bij dezelfde gedeelde classificatie van de applicatiefamilie. Zo hoeft niet elke organisatie het wiel opnieuw uit te vinden (VNG-positionpaper oktober 2025: gezamenlijke criteria). G-AFWIJKING. Een deelnemer mag afwijken van de gedeelde classificatie, maar alleen met een reden en een naam of rol die het vaststelt. Een afwijking naar beneden wordt apart gemeld, zodat het Kantoor kan nagaan of de gedeelde classificatie klopt.

## 2. Percelen

De deelnemers hebben verschillende niveaus (SEAL 3, SEAL 4). Voorstel: een perceel per niveau, zodat niemand betaalt voor een niveau dat hij niet nodig heeft.

G-ZWAKSTE-SCHAKEL. Een gedeelde omgeving (zelfde tenant, zelfde beheer, zelfde leverancier) is zo sterk als de zwakste schakel. Daarom geldt per perceel het hoogste SEAL-niveau van de deelnemers in dat perceel. Niemand gaat omlaag.

G-PERCELEN. Aanbestedingswet 2012 art. 1.5 lid 3: een opdracht wordt in percelen verdeeld, tenzij de aanbestedende dienst dat niet passend acht en dat motiveert. Hebben deelnemers verschillende niveaus, dan stelt de tool een perceel per niveau voor, zodat niemand betaalt voor een niveau dat hij niet nodig heeft. Kiest de penvoerder toch één perceel, dan is een motivering verplicht.

- **Perceel 1**, SEAL 3: Gemeente Den Haag, Gemeente Delft, Gemeente Zoetermeer (71 eisen uit de bibliotheek, plus 5 voor gezamenlijke inkoop)
- **Perceel 2**, SEAL 4: Veilig Thuis Haaglanden (70 eisen uit de bibliotheek, plus 0 voor gezamenlijke inkoop)
  - G-AANSLUITEN. Aanbestedingswet 2012 art. 2.140 lid 1: alleen aanbestedende diensten die uitdrukkelijk in de aankondiging staan, kunnen later afnemen. Een perceel met maar één deelnemer is daarom een kans: andere organisaties met dezelfde classificatie kunnen in de aankondiging worden opgenomen.

Alternatief: één perceel op het hoogste niveau. Dan krijgen deze deelnemers zwaardere eisen dan ze op eigen niveau nodig hebben:

- Gemeente Den Haag: 3 zwaardere eisen (`audit-4`, `keten-4`, `locatie-4`)
- Gemeente Delft: 3 zwaardere eisen (`audit-4`, `keten-4`, `locatie-4`)
- Gemeente Zoetermeer: 3 zwaardere eisen (`audit-4`, `keten-4`, `locatie-4`)

## 3. Eisen voor de aanbesteding als geheel

| Eis | Vorm | Tekst | Bron |
|---|---|---|---|
| `g-samenwerkingsovereenkomst` Overeenkomst tussen de deelnemers | intern | De deelnemers leggen vóór publicatie vast wie de procedure beheert (penvoerder), hoe de verantwoordelijkheid is verdeeld en wie welke overeenkomst sluit. | [Aanbestedingswet 2012 art. 2.11a](https://wetten.overheid.nl/jci1.3:c:BWBR0032203&artikel=2.11a) |
| `g-deelnemers-in-aankondiging` Alle deelnemers en mogelijke toetreders in de aankondiging | aankondiging | De aankondiging noemt uitdrukkelijk alle deelnemers en de organisaties die later mogen aansluiten. Wie er niet in staat, kan niet afnemen. | [Aanbestedingswet 2012 art. 2.140 lid 1](https://wetten.overheid.nl/jci1.3:c:BWBR0032203&artikel=2.140) |
| `g-percelen-motivering` Motivering van de perceelindeling | aanbestedingsstukken | De aanbestedingsstukken motiveren waarom de opdracht wel of niet in percelen per beveiligingsniveau is verdeeld. | [Aanbestedingswet 2012 art. 1.5 lid 3](https://wetten.overheid.nl/jci1.3:c:BWBR0032203&artikel=1.5) |

## 4. Perceel 1 (SEAL 3): eisen voor gezamenlijke inkoop

| Eis | Vorm | Tekst | Bron |
|---|---|---|---|
| `g-gegevens-gescheiden` Gegevens per deelnemer gescheiden | pve | Leverancier houdt de gegevens van elke deelnemer logisch gescheiden, toont dat aan bij oplevering en jaarlijks, en geeft een deelnemer nooit toegang tot gegevens van een andere deelnemer zonder schriftelijke opdracht van die andere deelnemer. | [AVG art. 32 lid 1 (passende technische maatregelen) en art. 28 lid 3 sub c](https://eur-lex.europa.eu/legal-content/NL/TXT/?uri=CELEX:32016R0679) |
| `g-verwerker-per-deelnemer` Verwerkersafspraken per deelnemer | contract | Leverancier sluit met elke deelnemer een eigen verwerkersovereenkomst, of met de gemeenschappelijke regeling als die verwerkingsverantwoordelijke is. Bij gezamenlijke verantwoordelijkheid leggen de deelnemers hun rollen vast. | [AVG art. 28 lid 3 en art. 26](https://eur-lex.europa.eu/legal-content/NL/TXT/?uri=CELEX:32016R0679) |
| `g-melding-per-deelnemer` Incidenten aan elke getroffen deelnemer melden | contract | Leverancier meldt een inbreuk of incident zonder onredelijke vertraging aan elke deelnemer van wie gegevens of diensten zijn getroffen, niet alleen aan de penvoerder. | [AVG art. 33 lid 2](https://eur-lex.europa.eu/legal-content/NL/TXT/?uri=CELEX:32016R0679) |
| `g-exit-per-deelnemer` Elke deelnemer kan los uittreden | contract | Elke deelnemer kan los overstappen en krijgt dan zijn eigen gegevens in een open, gangbaar formaat terug, zonder dat de andere deelnemers mee moeten en zonder overstapkosten buiten wat de Data Act toestaat. | [Data Act (Verordening (EU) 2023/2854) hoofdstuk VI, art. 23, 25 en 29](https://eur-lex.europa.eu/legal-content/NL/TXT/?uri=CELEX:32023R2854) |
| `g-sleutels-per-deelnemer` Eigen sleutels per deelnemer | pve | Elke deelnemer beheert zijn eigen versleutelingssleutels. Intrekken van de sleutels door één deelnemer maakt alleen diens gegevens onleesbaar. | [EU Cloud Sovereignty Framework, SEAL-3 (zie eis versleuteling-3 in contracten/regels/eisen.yaml); AVG art. 32 lid 1 sub a](https://eur-lex.europa.eu/legal-content/NL/TXT/?uri=CELEX:32016R0679) |

Eisen uit de bibliotheek: 71 gekozen (waarvan 36 kern-eisen), 76 afgevallen met reden. Volledige lijst: `contracten/regels/selecteer.py` met niveau 3, tendersoort `soc-wmo` en 3 organisaties.

| Eis | Titel | Bron |
|---|---|---|
| `begrippen` | Begrippen | redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md); contracten-A M1; contracten-B D0; eisen.md N-3 en definitieblok; formule-leverancier-loopholes A.1; AVG art. 48 (Buitenlands Bevel) |
| `antiomzeiling` | Geen omzeiling | redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md); formule-leverancier-loopholes AB-1; contracten-A M10 (bewijslast); eisen.md N-15 |
| `voorwerp` | Voorwerp van de overeenkomst | Den Haag conceptovereenkomst e-depot art. 2; Aanbestedingswet 2012 art. 1.10; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M19 en M36, contracten-B 1) |
| `rangorde` | Rangorde van documenten | Den Haag conceptovereenkomst e-depot art. 2.5; ESB eis 52; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M9, contracten-B 12) |
| `duur` | Duur | ESB par. 1.4; Den Haag conceptovereenkomst e-depot art. 3; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M31) |
| `voorwaarden` | Toepasselijke voorwaarden | ESB par. 2.7.7; Den Haag conceptovereenkomst e-depot art. 21; ARBIT-2022 (alleen op naam); redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M22, contracten-B 11, eisen.md N-6 en N-11) |
| `verwerkersrelatie` | Verwerkersrelatie | AVG art. 28 lid 3; ESB eis 52 en par. 2.7.8; GIBIT 2025 art. 31; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M28, contracten-B 15) |
| `doelbinding` | Gebruik van gegevens | AVG art. 28 lid 3 onder a; ESB eis 53; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M18, contracten-B 19, eisen.md N-10 en N-13) |
| `telemetrie` | Telemetrie en servicegegevens | redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (eisen.md N-2; contracten-A M18; formule-leverancier-loopholes D-10, B-4) |
| `geheimhouding` | Geheimhouding | GIBIT 2025 art. 19; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M26) |
| `locatie-2` | Plaats van verwerking | EU Cloud Sovereignty Framework, SEAL-2 en SOV-3; AVG art. 44 t/m 46; GIBIT 2025 kent geen artikel over de locatie van data (art. 25 betreft de Software Bill of Materials); redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M6, contracten-B 16) |
| `beveiliging-1` | Informatiebeveiliging | ESB document 15 (ISO 27001), eis 54 en eis 56; AVG art. 32; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M29) |
| `incidenten` | Beveiligingsincidenten | ESB eis 55; AVG art. 33 lid 2; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M17) |
| `versleuteling-3` | Versleuteling en sleutelbeheer | EU Cloud Sovereignty Framework, SEAL-3 en SOV-3, SOV-4; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M2, contracten-B 2 en 4) |
| `backup` | Back-up en herstel | AVG art. 32 lid 1 onder c (herstelvermogen, wettelijk); de concrete waarden (4 uur, 1 werkdag, jaarlijkse test) komen uit ESB eis 67 en zijn geen wet; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M30) |
| `personeel` | Personeel en beheer | EU Cloud Sovereignty Framework, SEAL-3 en SOV-4; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M13, contracten-B 18, eisen.md N-17) |
| `audit-2` | Controle en audits | GIBIT 2025 art. 28; AVG art. 28 lid 3 onder h; EU Cloud Sovereignty Framework, SOV-7; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M11, contracten-B 27) |
| `bewijs` | Bewijs en toetsing | redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (formule-leverancier-loopholes AB-4 en B-1 t/m B-6; eisen.md N-16; contracten-B 26) |
| `beschikbaarheid` | Beschikbaarheid | ESB eis 69; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M30) |
| `helpdesk` | Ondersteuning en afspraken | ESB eis 66 en 68; Den Haag conceptovereenkomst e-depot art. 19; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M35, contracten-B 20, eisen.md N-4) |
| `logboek` | Logboek van toegang | redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (eisen.md N-1; contracten-A M2 lid 5) |
| `toegang` | Toegang tot de gegevens | redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (formule-leverancier-loopholes D-8, D-25; contracten-A M1 en M2) |
| `verzoeken` | Verzoeken van buitenlandse autoriteiten | AVG art. 48; EU Cloud Sovereignty Framework, SOV-2; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M4, contracten-B 3 en 5) |
| `conflict-van-recht` | Buitenlands recht en overmacht | redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (eisen.md N-6 en N-11; formule-leverancier-loopholes AB-6; contracten-A M22 lid 4; contracten-B 6) |
| `meldplichten` | Meldplichten | redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (formule-leverancier-loopholes AB-3; eisen.md N-7; contracten-A M4; contracten-B 3) |
| `opschortingsmiddel` | Geen uitschakeling op afstand | redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (eisen.md N-5; contracten-B 11 en 17; formule-leverancier-loopholes D-14, D-15) |
| `jurisdictie-3` | Zeggenschap en rechtsmacht | EU Cloud Sovereignty Framework, SEAL-3, SOV-1 en SOV-2; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M3, contracten-B 13, eisen.md N-15) |
| `zeggenschap` | Wijziging van zeggenschap | EU Cloud Sovereignty Framework, SOV-1; ESB eis 13 (overname); redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M5, contracten-B 14, eisen.md N-12) |
| `kettingbeding` | Doorleggen aan onderaannemers | redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (formule-leverancier-loopholes AB-2; contracten-A M7; contracten-B 15) |
| `subverwerkers-2` | Subverwerkers en onderaannemers | AVG art. 28 lid 2 en 4; EU Cloud Sovereignty Framework, SOV-5; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M7, contracten-B 15) |
| `keten-3` | Inzicht in de keten | GIBIT 2025 art. 25; EU Cloud Sovereignty Framework, SOV-5; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M21) |
| `dataoverdracht` | Overdracht van gegevens | ESB eis 12; GIBIT 2025 art. 22; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M15, contracten-B 29) |
| `exitplan-3` | Exitplan | ESB eis 13; GIBIT 2025 art. 29; Rijksoverheid cloudbeleid 3 juli 2026; EU Cloud Sovereignty Framework, SOV-4; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M16, contracten-B 7 en 22) |
| `vernietiging` | Vernietiging van gegevens | AVG art. 28 lid 3 onder g; GIBIT 2025 art. 22; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M15) |
| `prijs` | Prijs en facturering | Den Haag conceptovereenkomst e-depot art. 4 en 5; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M32) |
| `aansprakelijkheid` | Aansprakelijkheid en verzekering | GIBIT 2025 art. 17 en 18; ESB par. 3.6.1; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M10, contracten-B 21, eisen.md N-9) |
| `sancties` | Sancties | redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M10; eisen.md N-8; formule-leverancier-loopholes AB-5 S-1 t/m S-6) |
| `overdracht` | Overdracht van de overeenkomst | redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (eisen.md N-12; contracten-B 14; formule-leverancier-loopholes AB-3 lid 3) |
| `beeindiging-2` | Opzegging en ontbinding | GIBIT 2025 art. 27; EU Cloud Sovereignty Framework (niveau als kern van de opdracht); redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M8, contracten-B 6) |
| `soc-continuiteit-zorg` | Continuïteit van zorg bij einde of overdracht | Wmo 2015 art. 2.3.1 en 2.3.2 (zorgplicht gemeente); Jeugdwet art. 2.3 (voorzieningen jeugdhulp) |
| `soc-bewaartermijn-dossier` | Bewaartermijn en vernietiging cliëntdossier | Burgerlijk Wetboek art. 7:454 lid 3 (WGBO, bewaartermijn 20 jaar); AVG art. 5 lid 1 onder e |
| `soc-beroepsgeheim` | Beroepsgeheim en geheimhoudingsverklaring medewerkers | Burgerlijk Wetboek art. 7:457; Wetboek van Strafrecht art. 272 |
| `soc-istandaarden` | Berichtenverkeer volgens iStandaarden | iStandaarden Wmo en Jeugd (Informatieberaad Zorg); Wmo 2015 hoofdstuk 5 |
| `soc-rechtmatigheid` | Controle op rechtmatigheid en materiële controle | Wmo 2015 art. 6.1 (toezicht); Gemeentewet art. 213 (controle) |
| `ict-exit-data-act` | Overstappen naar een andere aanbieder | Data Act, Verordening (EU) 2023/2854 art. 23 t/m 25 en 29 |
| `ict-subverwerkers` | Subverwerkers en wijzigingen | AVG art. 28 lid 2 en 4 |
| `klacht-bezwaar-doorgeven` | Medewerking bij klachten en bezwaren | Algemene wet bestuursrecht art. 7:1 en 9:1 |
| `ict-sleutels-hsm` | Sleutels, HSM en sleutelketen | Eigen afleiding uit het redteam-onderzoek van 9 december 2026; geen wetsartikel gecontroleerd |
| `sanctiebestendigheid` | Bestendigheid tegen sancties en blokkades | Executive Order 14203 (Federal Register, 90 FR 9369, 12 februari 2025); VNG position paper digitale autonomie (oktober 2025); Rijksoverheid, Visie Digitale autonomie (12 december 2025) |
| `buitenlandse-bevelen` | Buitenlandse bevelen en de CLOUD Act | AVG art. 48; Amerikaanse CLOUD Act (2018); FISA Section 702; EU Cloud Sovereignty Framework, SOV-2 |
| `combinatievorming` | Combinaties en onderaanneming toestaan | Gids Proportionaliteit (2016), combinatievorming en percelen; Aanbestedingswet 2012 (onderaanneming, niet op artikel gecontroleerd); EU Cloud Sovereignty Framework, SOV-5 |
| `percelen-datacompartiment` | Percelen per datacompartiment | Gids Proportionaliteit (2016), percelen; Aanbestedingswet 2012 art. 1.10 en 1.10a (niet op artikel gecontroleerd voor 1.10a) |
| `marktconsultatie` | Marktconsultatie bij zware eisen | Gids Proportionaliteit (2016), marktconsultatie; Commissie, Commission advances cloud sovereignty through strategic procurement (17 april 2026); Aanbestedingswet 2012 |
| `groeipad-seal` | Groeipad naar een hoger SEAL-niveau binnen de looptijd | Toezichthouders ACM, AFM, AP, DNB en RDI, De route naar digitale autonomie (10 juli 2026); EU Cloud Sovereignty Framework |
| `gunning-soevereiniteit` | Gunningscriterium soevereiniteit boven het minimum | Toezichthouders, De route naar digitale autonomie (10 juli 2026); HSF Kramer over de conceptverordening Europese aanbestedingen (september 2026); VNG position paper (oktober 2025); EU Cloud Sovereignty Framework |
| `exit-portabiliteit` | Exit en portabiliteit met open standaarden | VNG position paper (oktober 2025); toezichthouders, De route naar digitale autonomie (10 juli 2026); Data Act hoofdstuk VI; GIBIT 2025 art. 22; EU Cloud Sovereignty Framework, SOV-4 |
| `dpf-onafhankelijk` | Geen afhankelijkheid van het Data Privacy Framework | Europees Gerecht, Latombe tegen Commissie (uitspraak 2025); AVG art. 44 tot 46; EU Cloud Sovereignty Framework, SOV-3 |
| `ketenafhankelijkheid-laag` | Afhankelijkheden per laag en niet-EU-aandeel | Commissiekader Sovereign Cloud (SEAL), de acht doelstellingen; Commission advances cloud sovereignty through strategic procurement (17 april 2026); SAP News over Bleu (maart 2026) |
| `bewijs-actueel` | Actueel bewijs en jaarlijkse herijking | ANSSI, lijst gekwalificeerde SecNumCloud-diensten; Commissiekader Sovereign Cloud (SEAL); Brookings over FISA 702 |
| `europese-jurisdictie-uitsluiting` | Europese jurisdictie als toelatingseis bij vitale diensten | Toezichthouders, De route naar digitale autonomie (10 juli 2026); Aanbestedingswet 2012 art. 1.10 (proportionaliteit); Rijksoverheid cloudbeleid (3 juli 2026) |
| `tender-bio` | Informatiebeveiliging volgens de BIO | BIO2; TenderNed 409746 (Omgevingsdienst Flevoland en Gooi en Vechtstreek, verwerkersovereenkomst); TenderNed 374545 (Gemeente Ede, WOZ-applicatie, verwerkersovereenkomst); TenderNed 417534 (Gemeente Edam-Volendam, verwerkersovereenkomst) |
| `tender-dpia` | Medewerking aan een DPIA | AVG art. 28 lid 3 onder f en art. 35; TenderNed 374545 (Gemeente Ede, verwerkersovereenkomst art. 4.7); TenderNed 409746 (Omgevingsdienst Flevoland en Gooi en Vechtstreek, verwerkersovereenkomst art. 4.7); TenderNed 337426 (Gemeenschappelijke Regeling Belastingsamenwerking, verwerkersovereenkomst) |
| `tender-verzekering` | Aansprakelijkheidsverzekering | TenderNed 362386 (Provincie Utrecht, aanbestedingsleidraad, minimumeis beroeps- en bedrijfsaansprakelijkheidsverzekering); TenderNed 315420 (Belastingdienst, selectieleidraad, bedrijfsaansprakelijkheidsverzekering); TenderNed 337426 (Gemeenschappelijke Regeling Belastingsamenwerking, vrijwaring en verzekering) |
| `tender-regie-maatwerk` | Regie over gegevens, inrichting en maatwerk | TenderNed 439893 (Werkzaak Rivierenland, programma van eisen, eis over regie over data en het voorkomen van leveranciersafhankelijkheid); TenderNed 436081 (Gemeente Rucphen, aanbestedingsleidraad zaaksysteem, Common Ground, open standaarden en digitale soevereiniteit); TenderNed 441450 (Gemeente Heemstede, programma van eisen, paragraaf data-soevereiniteit) |
| `tender-servicelevels` | Reactie- en oplostijden per prioriteit | TenderNed 439893 (Werkzaak Rivierenland, programma van eisen, servicelevels per prioriteit); TenderNed 441747 (Hoogheemraadschap De Stichtse Rijnlanden, programma van eisen eis 11, oplostijd en time on site); TenderNed 441494 (mobiele telefonie, conceptovereenkomst art. 7, reactie- en hersteltijden) |
| `bijlage-a` | Bijlage A: Gegevens in dit contract | Eigen opzet; redteam 9 dec 2026 (contracten-A M19, contracten-B 1) |
| `bijlage-b` | Bijlage B: Verwerkersovereenkomst (kern) | AVG art. 28 lid 3; ESB eis 52; redteam 9 dec 2026 (contracten-A M28, contracten-B 12 en 15) |
| `bijlage-c` | Bijlage C: Service levels | ESB eis 66 t/m 69; redteam 9 dec 2026 (contracten-A M29 en M30) |
| `bijlage-d` | Bijlage D: Subverwerkers en locaties | AVG art. 28 lid 2; GIBIT 2025 art. 25; redteam 9 dec 2026 (contracten-A M33) |
| `bijlage-e` | Bijlage E: Soevereiniteitsverklaring | EU Cloud Sovereignty Framework, SOV-1 t/m SOV-5; redteam 9 dec 2026 (contracten-A M12, eisen.md N-7) |
| `bijlage-f` | Bijlage F: Exitplan | ESB eis 13; GIBIT 2025 art. 29; redteam 9 dec 2026 (contracten-A M16 en M34, contracten-B 22) |

## 4. Perceel 2 (SEAL 4): eisen voor gezamenlijke inkoop

| Eis | Vorm | Tekst | Bron |
|---|---|---|---|

Niet van toepassing:

- `g-gegevens-gescheiden` Gegevens per deelnemer gescheiden: Geldt pas bij 2 of meer deelnemers in het perceel.
- `g-verwerker-per-deelnemer` Verwerkersafspraken per deelnemer: Geldt pas bij 2 of meer deelnemers in het perceel.
- `g-melding-per-deelnemer` Incidenten aan elke getroffen deelnemer melden: Geldt pas bij 2 of meer deelnemers in het perceel.
- `g-exit-per-deelnemer` Elke deelnemer kan los uittreden: Geldt pas bij 2 of meer deelnemers in het perceel.
- `g-sleutels-per-deelnemer` Eigen sleutels per deelnemer: Geldt pas bij 2 of meer deelnemers in het perceel.

Eisen uit de bibliotheek: 70 gekozen (waarvan 36 kern-eisen), 77 afgevallen met reden. Volledige lijst: `contracten/regels/selecteer.py` met niveau 4, tendersoort `soc-wmo` en 1 organisaties.

| Eis | Titel | Bron |
|---|---|---|
| `begrippen` | Begrippen | redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md); contracten-A M1; contracten-B D0; eisen.md N-3 en definitieblok; formule-leverancier-loopholes A.1; AVG art. 48 (Buitenlands Bevel) |
| `antiomzeiling` | Geen omzeiling | redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md); formule-leverancier-loopholes AB-1; contracten-A M10 (bewijslast); eisen.md N-15 |
| `voorwerp` | Voorwerp van de overeenkomst | Den Haag conceptovereenkomst e-depot art. 2; Aanbestedingswet 2012 art. 1.10; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M19 en M36, contracten-B 1) |
| `rangorde` | Rangorde van documenten | Den Haag conceptovereenkomst e-depot art. 2.5; ESB eis 52; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M9, contracten-B 12) |
| `duur` | Duur | ESB par. 1.4; Den Haag conceptovereenkomst e-depot art. 3; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M31) |
| `voorwaarden` | Toepasselijke voorwaarden | ESB par. 2.7.7; Den Haag conceptovereenkomst e-depot art. 21; ARBIT-2022 (alleen op naam); redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M22, contracten-B 11, eisen.md N-6 en N-11) |
| `verwerkersrelatie` | Verwerkersrelatie | AVG art. 28 lid 3; ESB eis 52 en par. 2.7.8; GIBIT 2025 art. 31; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M28, contracten-B 15) |
| `doelbinding` | Gebruik van gegevens | AVG art. 28 lid 3 onder a; ESB eis 53; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M18, contracten-B 19, eisen.md N-10 en N-13) |
| `telemetrie` | Telemetrie en servicegegevens | redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (eisen.md N-2; contracten-A M18; formule-leverancier-loopholes D-10, B-4) |
| `geheimhouding` | Geheimhouding | GIBIT 2025 art. 19; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M26) |
| `locatie-4` | Plaats van verwerking | EU Cloud Sovereignty Framework, SEAL-4 en SOV-3; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M6) |
| `beveiliging-1` | Informatiebeveiliging | ESB document 15 (ISO 27001), eis 54 en eis 56; AVG art. 32; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M29) |
| `incidenten` | Beveiligingsincidenten | ESB eis 55; AVG art. 33 lid 2; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M17) |
| `versleuteling-3` | Versleuteling en sleutelbeheer | EU Cloud Sovereignty Framework, SEAL-3 en SOV-3, SOV-4; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M2, contracten-B 2 en 4) |
| `backup` | Back-up en herstel | AVG art. 32 lid 1 onder c (herstelvermogen, wettelijk); de concrete waarden (4 uur, 1 werkdag, jaarlijkse test) komen uit ESB eis 67 en zijn geen wet; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M30) |
| `personeel` | Personeel en beheer | EU Cloud Sovereignty Framework, SEAL-3 en SOV-4; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M13, contracten-B 18, eisen.md N-17) |
| `audit-4` | Controle en audits | EU Cloud Sovereignty Framework, SEAL-4 en SOV-7; GIBIT 2025 art. 28; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M11) |
| `bewijs` | Bewijs en toetsing | redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (formule-leverancier-loopholes AB-4 en B-1 t/m B-6; eisen.md N-16; contracten-B 26) |
| `beschikbaarheid` | Beschikbaarheid | ESB eis 69; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M30) |
| `helpdesk` | Ondersteuning en afspraken | ESB eis 66 en 68; Den Haag conceptovereenkomst e-depot art. 19; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M35, contracten-B 20, eisen.md N-4) |
| `logboek` | Logboek van toegang | redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (eisen.md N-1; contracten-A M2 lid 5) |
| `toegang` | Toegang tot de gegevens | redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (formule-leverancier-loopholes D-8, D-25; contracten-A M1 en M2) |
| `verzoeken` | Verzoeken van buitenlandse autoriteiten | AVG art. 48; EU Cloud Sovereignty Framework, SOV-2; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M4, contracten-B 3 en 5) |
| `conflict-van-recht` | Buitenlands recht en overmacht | redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (eisen.md N-6 en N-11; formule-leverancier-loopholes AB-6; contracten-A M22 lid 4; contracten-B 6) |
| `meldplichten` | Meldplichten | redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (formule-leverancier-loopholes AB-3; eisen.md N-7; contracten-A M4; contracten-B 3) |
| `opschortingsmiddel` | Geen uitschakeling op afstand | redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (eisen.md N-5; contracten-B 11 en 17; formule-leverancier-loopholes D-14, D-15) |
| `jurisdictie-3` | Zeggenschap en rechtsmacht | EU Cloud Sovereignty Framework, SEAL-3, SOV-1 en SOV-2; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M3, contracten-B 13, eisen.md N-15) |
| `zeggenschap` | Wijziging van zeggenschap | EU Cloud Sovereignty Framework, SOV-1; ESB eis 13 (overname); redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M5, contracten-B 14, eisen.md N-12) |
| `kettingbeding` | Doorleggen aan onderaannemers | redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (formule-leverancier-loopholes AB-2; contracten-A M7; contracten-B 15) |
| `subverwerkers-2` | Subverwerkers en onderaannemers | AVG art. 28 lid 2 en 4; EU Cloud Sovereignty Framework, SOV-5; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M7, contracten-B 15) |
| `keten-4` | Keten zonder kritieke afhankelijkheden buiten de EU | EU Cloud Sovereignty Framework, SEAL-4, SOV-5 en SOV-6; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M14, contracten-B 23 en 25) |
| `dataoverdracht` | Overdracht van gegevens | ESB eis 12; GIBIT 2025 art. 22; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M15, contracten-B 29) |
| `exitplan-3` | Exitplan | ESB eis 13; GIBIT 2025 art. 29; Rijksoverheid cloudbeleid 3 juli 2026; EU Cloud Sovereignty Framework, SOV-4; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M16, contracten-B 7 en 22) |
| `vernietiging` | Vernietiging van gegevens | AVG art. 28 lid 3 onder g; GIBIT 2025 art. 22; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M15) |
| `prijs` | Prijs en facturering | Den Haag conceptovereenkomst e-depot art. 4 en 5; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M32) |
| `aansprakelijkheid` | Aansprakelijkheid en verzekering | GIBIT 2025 art. 17 en 18; ESB par. 3.6.1; redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M10, contracten-B 21, eisen.md N-9) |
| `sancties` | Sancties | redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M10; eisen.md N-8; formule-leverancier-loopholes AB-5 S-1 t/m S-6) |
| `overdracht` | Overdracht van de overeenkomst | redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (eisen.md N-12; contracten-B 14; formule-leverancier-loopholes AB-3 lid 3) |
| `beeindiging-2` | Opzegging en ontbinding | GIBIT 2025 art. 27; EU Cloud Sovereignty Framework (niveau als kern van de opdracht); redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M8, contracten-B 6) |
| `soc-continuiteit-zorg` | Continuïteit van zorg bij einde of overdracht | Wmo 2015 art. 2.3.1 en 2.3.2 (zorgplicht gemeente); Jeugdwet art. 2.3 (voorzieningen jeugdhulp) |
| `soc-bewaartermijn-dossier` | Bewaartermijn en vernietiging cliëntdossier | Burgerlijk Wetboek art. 7:454 lid 3 (WGBO, bewaartermijn 20 jaar); AVG art. 5 lid 1 onder e |
| `soc-beroepsgeheim` | Beroepsgeheim en geheimhoudingsverklaring medewerkers | Burgerlijk Wetboek art. 7:457; Wetboek van Strafrecht art. 272 |
| `soc-istandaarden` | Berichtenverkeer volgens iStandaarden | iStandaarden Wmo en Jeugd (Informatieberaad Zorg); Wmo 2015 hoofdstuk 5 |
| `soc-rechtmatigheid` | Controle op rechtmatigheid en materiële controle | Wmo 2015 art. 6.1 (toezicht); Gemeentewet art. 213 (controle) |
| `ict-exit-data-act` | Overstappen naar een andere aanbieder | Data Act, Verordening (EU) 2023/2854 art. 23 t/m 25 en 29 |
| `ict-subverwerkers` | Subverwerkers en wijzigingen | AVG art. 28 lid 2 en 4 |
| `ict-sleutels-hsm` | Sleutels, HSM en sleutelketen | Eigen afleiding uit het redteam-onderzoek van 9 december 2026; geen wetsartikel gecontroleerd |
| `sanctiebestendigheid` | Bestendigheid tegen sancties en blokkades | Executive Order 14203 (Federal Register, 90 FR 9369, 12 februari 2025); VNG position paper digitale autonomie (oktober 2025); Rijksoverheid, Visie Digitale autonomie (12 december 2025) |
| `buitenlandse-bevelen` | Buitenlandse bevelen en de CLOUD Act | AVG art. 48; Amerikaanse CLOUD Act (2018); FISA Section 702; EU Cloud Sovereignty Framework, SOV-2 |
| `combinatievorming` | Combinaties en onderaanneming toestaan | Gids Proportionaliteit (2016), combinatievorming en percelen; Aanbestedingswet 2012 (onderaanneming, niet op artikel gecontroleerd); EU Cloud Sovereignty Framework, SOV-5 |
| `percelen-datacompartiment` | Percelen per datacompartiment | Gids Proportionaliteit (2016), percelen; Aanbestedingswet 2012 art. 1.10 en 1.10a (niet op artikel gecontroleerd voor 1.10a) |
| `marktconsultatie` | Marktconsultatie bij zware eisen | Gids Proportionaliteit (2016), marktconsultatie; Commissie, Commission advances cloud sovereignty through strategic procurement (17 april 2026); Aanbestedingswet 2012 |
| `groeipad-seal` | Groeipad naar een hoger SEAL-niveau binnen de looptijd | Toezichthouders ACM, AFM, AP, DNB en RDI, De route naar digitale autonomie (10 juli 2026); EU Cloud Sovereignty Framework |
| `gunning-soevereiniteit` | Gunningscriterium soevereiniteit boven het minimum | Toezichthouders, De route naar digitale autonomie (10 juli 2026); HSF Kramer over de conceptverordening Europese aanbestedingen (september 2026); VNG position paper (oktober 2025); EU Cloud Sovereignty Framework |
| `exit-portabiliteit` | Exit en portabiliteit met open standaarden | VNG position paper (oktober 2025); toezichthouders, De route naar digitale autonomie (10 juli 2026); Data Act hoofdstuk VI; GIBIT 2025 art. 22; EU Cloud Sovereignty Framework, SOV-4 |
| `dpf-onafhankelijk` | Geen afhankelijkheid van het Data Privacy Framework | Europees Gerecht, Latombe tegen Commissie (uitspraak 2025); AVG art. 44 tot 46; EU Cloud Sovereignty Framework, SOV-3 |
| `ketenafhankelijkheid-laag` | Afhankelijkheden per laag en niet-EU-aandeel | Commissiekader Sovereign Cloud (SEAL), de acht doelstellingen; Commission advances cloud sovereignty through strategic procurement (17 april 2026); SAP News over Bleu (maart 2026) |
| `bewijs-actueel` | Actueel bewijs en jaarlijkse herijking | ANSSI, lijst gekwalificeerde SecNumCloud-diensten; Commissiekader Sovereign Cloud (SEAL); Brookings over FISA 702 |
| `europese-jurisdictie-uitsluiting` | Europese jurisdictie als toelatingseis bij vitale diensten | Toezichthouders, De route naar digitale autonomie (10 juli 2026); Aanbestedingswet 2012 art. 1.10 (proportionaliteit); Rijksoverheid cloudbeleid (3 juli 2026) |
| `tender-bio` | Informatiebeveiliging volgens de BIO | BIO2; TenderNed 409746 (Omgevingsdienst Flevoland en Gooi en Vechtstreek, verwerkersovereenkomst); TenderNed 374545 (Gemeente Ede, WOZ-applicatie, verwerkersovereenkomst); TenderNed 417534 (Gemeente Edam-Volendam, verwerkersovereenkomst) |
| `tender-dpia` | Medewerking aan een DPIA | AVG art. 28 lid 3 onder f en art. 35; TenderNed 374545 (Gemeente Ede, verwerkersovereenkomst art. 4.7); TenderNed 409746 (Omgevingsdienst Flevoland en Gooi en Vechtstreek, verwerkersovereenkomst art. 4.7); TenderNed 337426 (Gemeenschappelijke Regeling Belastingsamenwerking, verwerkersovereenkomst) |
| `tender-verzekering` | Aansprakelijkheidsverzekering | TenderNed 362386 (Provincie Utrecht, aanbestedingsleidraad, minimumeis beroeps- en bedrijfsaansprakelijkheidsverzekering); TenderNed 315420 (Belastingdienst, selectieleidraad, bedrijfsaansprakelijkheidsverzekering); TenderNed 337426 (Gemeenschappelijke Regeling Belastingsamenwerking, vrijwaring en verzekering) |
| `tender-regie-maatwerk` | Regie over gegevens, inrichting en maatwerk | TenderNed 439893 (Werkzaak Rivierenland, programma van eisen, eis over regie over data en het voorkomen van leveranciersafhankelijkheid); TenderNed 436081 (Gemeente Rucphen, aanbestedingsleidraad zaaksysteem, Common Ground, open standaarden en digitale soevereiniteit); TenderNed 441450 (Gemeente Heemstede, programma van eisen, paragraaf data-soevereiniteit) |
| `tender-servicelevels` | Reactie- en oplostijden per prioriteit | TenderNed 439893 (Werkzaak Rivierenland, programma van eisen, servicelevels per prioriteit); TenderNed 441747 (Hoogheemraadschap De Stichtse Rijnlanden, programma van eisen eis 11, oplostijd en time on site); TenderNed 441494 (mobiele telefonie, conceptovereenkomst art. 7, reactie- en hersteltijden) |
| `bijlage-a` | Bijlage A: Gegevens in dit contract | Eigen opzet; redteam 9 dec 2026 (contracten-A M19, contracten-B 1) |
| `bijlage-b` | Bijlage B: Verwerkersovereenkomst (kern) | AVG art. 28 lid 3; ESB eis 52; redteam 9 dec 2026 (contracten-A M28, contracten-B 12 en 15) |
| `bijlage-c` | Bijlage C: Service levels | ESB eis 66 t/m 69; redteam 9 dec 2026 (contracten-A M29 en M30) |
| `bijlage-d` | Bijlage D: Subverwerkers en locaties | AVG art. 28 lid 2; GIBIT 2025 art. 25; redteam 9 dec 2026 (contracten-A M33) |
| `bijlage-e` | Bijlage E: Soevereiniteitsverklaring | EU Cloud Sovereignty Framework, SOV-1 t/m SOV-5; redteam 9 dec 2026 (contracten-A M12, eisen.md N-7) |
| `bijlage-f` | Bijlage F: Exitplan | ESB eis 13; GIBIT 2025 art. 29; redteam 9 dec 2026 (contracten-A M16 en M34, contracten-B 22) |
