# Waarin wij verschillen

Stand 10 december 2026, commit 70b3ab0. Dit document zet onze inzending naast de bestaande hulpmiddelen die de challenge noemt en naast wat andere teams waarschijnlijk bouwen. Het gebruikt alleen openbare informatie: de opdrachtpagina, de openbare starter-repository (ATLAS v0.7 en de SVB-maatregelen onder CC BY 4.0) en de openbare bèta van de classificatietoets. Materiaal dat alleen via Alkemio is gedeeld (de DACC-eisenbibliotheek, de demotool en de Kadernota) is niet gebruikt en wordt hier niet beschreven.

Wat **gemeten** is, staat als gemeten. Wat een **aanname** of verwachting is, staat zo.

## In één zin

De bestaande hulpmiddelen geven een profiel of een volledige lijst per niveau. Wij leveren per aanbesteding een niveau met onderbouwing, een gerichte eisenset waarin elke eis een bron heeft en elke weggelaten eis een reden, en een printbaar document in de huisstijl van de eigen organisatie. Er beslist geen taalmodel. Een taalmodel stelt alleen tenderspecifieke eisen en waarden voor open plekken voor; de ambtenaar beslist.

## Naast de bestaande hulpmiddelen

| | Wat het nu doet (openbaar) | Wat wij toevoegen | Bewijs in de repo |
|---|---|---|---|
| **Classificatietoets** (Amsterdam/DACC, bèta) | Geeft een profiel: kritikaliteit van het proces en BIV-scores. Zegt zelf: "Het SEAL-niveau volgt niet automatisch uit de BIV-score; de toets gaat over de concrete dienst die wordt ingekocht." | Wij nemen die dienst wél mee. Het niveau volgt uit kritikaliteit (K1-K4), gegevens (D1-D4) én de tendersoort. Eigen vertaling van de toets naar K en D, met vaste tabel per soort. | `seal-formule/MATRIX-K-D.md`, `seal-formule/kd-per-soort.yaml`, `docs/classificatietoets-en-onze-opdracht.md` |
| **DACC-inkoopeisentool** | Volgens de opdrachtpagina: toont *alle* eisen voor een niveau; de inkoper streept zelf door wat buiten de opdracht valt. | Selectie met vaste regels op niveau, tendersoort, scope, omvang en datasoort. Elke weggelaten eis krijgt een reden. Zelfde niveau, andere scope, andere set. | `contracten/regels/selectie.yaml`, `selecteer.py`; in de demo: Den Haag zaaksysteem en kantoorautomatisering voor een ministerie, allebei SEAL-3 en 78 eisen, maar met andere artikelen **[gemeten]** |
| **ATLAS / SVB-maatregelen** (113 maatregelen) | Selecteert op profiel A/B/C, indicatief SEAL-2/3/4. | Per maatregel een bestemming: contract, programma van eisen, gunning, geschiktheid, eigen organisatie of niet van toepassing door scope. Landingsplaatsen per profiel (bonus C5). | `contracten/generator/` (bestemming), `docs/landingszones.md` |
| **Gewone sjablonen** (GIBIT, VNG-bestek cloud) | Algemene voorwaarden en bestekteksten, niet per niveau of scope. | Contractsjabloon per SEAL-niveau en per tendersoort, met verwijzing naar die kaders per eis, in de huisstijl van de gemeente (voorbeeld Den Haag). | `contracten/sjablonen/algemeen/` (`sjabloon-seal0.docx` tot en met `sjabloon-seal4.docx`), `contracten/sjablonen/per-tendersoort/`, `contracten/sjablonen/den-haag/` |

## Wat niemand anders heeft (verwachting)

1. **Het niveau zelf bepalen, toetsbaar.** De meeste inkopers weten hun SEAL-niveau niet: 0 van 75.758 TenderNed-aankondigingen (2016 tot en met oktober 2026) noemt er een **[gemeten]**. Onze matrix K × D rekent het niveau uit met vaste regels, met SEAL-2 als vloer. Op 7.815 IT-tenders is de eis 75,6% SEAL-2, 24,3% SEAL-3 en 0,1% SEAL-4; als streefniveau is SEAL-4 0,8% ([verdeling](../seal-formule/verdeling-matrix.md)) **[gemeten; K en D per tendersoort zijn een aanname]**. Dat is het tegenovergestelde van "autonomy washing".
2. **Regelt wat tenders nu laten liggen.** In 74 documenten van 42 recente TenderNed-tenders (één per soort inkoop) regelen er maar 3 digitale soevereiniteit en 2 lock-in **[gemeten met vaste zoekpatronen; de demo toont per contract in hoeveel van de 42 tenders elk onderwerp staat]**. Onze eisen dekken die onderwerpen per niveau.
3. **Ingang op de tendersoort, niet op een lange vragenlijst.** De demo biedt 81 soorten inkoop met gegevens of ICT; de 23 met veel TenderNed-data staan bovenaan. Daarbij horen niet-verplichte vragen over hoe kritiek de dienst is en hoe lang overstappen duurt (die kunnen het niveau alleen verhogen). De ambtenaar kiest organisatie en wat er wordt uitbesteed; de rest wordt voorgesteld en kan worden bevestigd. Doel: binnen vijf minuten klaar.
4. **Kern-eisen en wettelijke ondergrens als harde regels.** Een kern-eis valt alleen af op niveau (R-KERN); een wettelijke eis valt nooit af op scope. Beide staan in tests.
5. **Proportionaliteit ingebouwd.** Een geschiktheidseis die de markt beperkt mag op SEAL-3 en -4 nooit een knock-out zijn zonder motivering (test). Waar de Europese markt nog niet klaar is, sturen we op combinaties en consortia in plaats van uitsluiting.
6. **Aangevallen voor inlevering.** Een redteam vond ruim 400 gaten en mazen in formule, eisen en contractteksten; de status per gat staat in de repo en `contracten/regels/test_mazen.py` toetst automatisch.
7. **Een jurist tekent af.** Pas als elke eis is afgetekend, kan de tender worden gedownload; elke wijziging staat in een log met naam en reden.
8. **Eindproduct dat een ambtenaar kan gebruiken.** Geen scherm vol vinkjes, maar een rapport en Word-sjabloon in eigen huisstijl, met bron per eis en een hoofdstuk met eisen die niet gelden en waarom.
9. **Alle zes bonussen geraakt**, deels als teamvoorstel, zie [JURYTOETS.md](JURYTOETS.md).

## Wat andere teams waarschijnlijk bouwen (aanname)

| Waarschijnlijke aanpak | Risico volgens de jurycriteria | Ons antwoord |
|---|---|---|
| Een chat die met een taalmodel eisen genereert of kiest | Valt onder "taalmodel bepaalt de selectie" | Selectie en niveau zijn deterministisch; `test_zonder_taalmodel_deterministisch` |
| Een filter of checklist per niveau | "Alle eisen van een niveau tonen: dat doen de tools nu al" | 42 tot 54% van de bibliotheek valt per casus af, met reden **[gemeten]** |
| SEAL-niveau als invoer laten intikken | Inkoper weet het niveau niet | Niveau wordt voorgesteld en onderbouwd; wie het al weet kan het invullen |
| Alles op SEAL-3 of -4 "voor de zekerheid" | Autonomy washing, strijd met aanbestedingsrecht | Kalibratie op TenderNed; markttest op knock-outs |
| Alleen de aangeleverde casussen | Werkt niet voor andere soorten inkoop | Vier casussen plus sjablonen voor alle tendersoorten |

## Eerlijke grenzen

- Niveaus per casus, de K/D-definities en de invoer per tendersoort zijn aannames van het team.
- Teksten en matrix zijn niet getoetst door een inkoopdeskundige of jurist. Geen juridisch advies.
- Dekking naast de DACC-bibliotheek kunnen we zelf niet meten; dat doet de jury.
