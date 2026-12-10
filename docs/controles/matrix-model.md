# Controle van het matrixmodel: definities, vertaalregels en de 16 cellen

> **Historisch.** Stand 10 december 2026. Paden en aantallen kunnen verouderd zijn: `sites/wizard/` is op 10 december 2026 verwijderd (zie [sites/README.md](../../sites/README.md)).

**Stand 10 december 2026.** De kern voegt vier gegevenssoorten met D3 toe (bevinding 6l) en rekent bij twijfel per vraag (bevinding 3). D4 voor burgerzaken en meldkamer blijft open. Zie [de correcties in de kern](../../kern/gegevens/correcties.yaml). De brontabellen en de matrixregels van de demo en wizard bevatten deze correcties nog niet.

Stand: `origin/main` op `bfd68d4` (10 dec 2026). Alleen gelezen; `git status` is leeg gebleven.
Gebruikt: de modelbestanden in `seal-formule/`, `WORKFLOW.md`, `docs/classificatietoets-en-onze-opdracht.md`, `sites/wizard/js/matrix.js`, de bronteksten in `systeem/bronnen/teksten/`, en de openbare starter-repo `govtechnl/onegov3-inkooptafel` (`data/toets.yaml`, `tooling/inkooptafel/toets.py`, `docs/`, `cases/`, `resources/svb/README.md` en de Handreiking Soevereiniteitsprofielen). Niets uit Alkemio.
Rekenwerk: scripts in `(tijdelijke werkmap, niet in de repository)/werk/` (`k_raster.py`, `d_raster.py`, `seal_raster.py`, `soorten2.py`, `mutaties.py`). `test_matrix.py`: 71 groen.

## De belangrijkste bevindingen, de ergste eerst

| Nr | Klasse | Bevinding | Gevolg voor het niveau |
|---|---|---|---|
| 1 | FOUT | De soortentabel en de familietabel geven dezelfde applicatie een ander niveau; oorzaak is D (BSN in bulk telt in de ene als D2, in de andere als D3 of D4) | zaaksysteem 2 of 3, burgerzaken 3 of 4, WOZ 2 of 3, crisis/meldkamer 3 of 4 |
| 2 | TWIJFEL (besluit) | D4 is een harde eis 4, terwijl de eigen tekst zegt dat geen aanbieder SEAL 4 aantoonbaar haalt | 5 soorten, 3 families, elke tender met vinkje levensgevaar, en elk "weet ik niet" bij D |
| 3 | FOUT | "Weet ik niet geeft de hoogste waarde plus melding" geldt op zes plekken niet, en op een zevende plek juist te vaak | stil te laag (ontbrekend B-antwoord, onbekende soort D2) of onnodig eis 4 |
| 4 | FOUT | Formeel kritiek ("minstens K3") wordt door een korte vervangtijd toch K1 of K2 | nu geen soort; elke latere soort met formeel en vervangtijd tot 2 weken krijgt 2 in plaats van 3 |
| 5 | ONTBREEKT | De cellen K3×D1 en K3×D2 zijn door geen test vastgezet; beide naar 2 zetten laat alle 71 tests groen | 17 soorten zouden ongemerkt van 3 naar 2 gaan |
| 6 | FOUT | Twaalf plekken waar tekst, yaml, code en workflow elkaar tegenspreken (stap 0 onbekend, integriteit, SEAL 0–4, bondgenoten, vindplaats, BSN-grens) | meestal geen; de BSN-grens wel: op de site geeft één BSN al D3 |
| 7 | FOUT | De vertaling van tijd naar B schuift één band op: "tot een week" wordt K1 in plaats van K2 | geen ander niveau (bij 13 soorten nagerekend), wel een verkeerde K en een verkeerde uitlegzin |
| 8 | TWIJFEL (besluit) | De 16 cellen geven maar drie uitkomsten; D1 en D2 verschillen nergens, K1 en K2 alleen in het streefniveau | alleen de grenzen K2/K3, D2/D3 en D3/D4 bepalen de eis |
| 9 | TWIJFEL (besluit) | Vloer 2 geldt ook voor schoonmaak, catering en een reseller van licenties | 58 soorten op 2, waaronder soorten zonder digitale dienst |
| 10 | TWIJFEL (besluit) | De verzwaring voor basisregistraties wordt niet toegepast op BAG en WOZ; in de hele tabel verandert de verzwaring nu niets | BAG Purmerend: de tabel geeft 2, de eigen regeltekst 3 |
| 11 | TWIJFEL | "Financiële of inloggegevens" is zo ruim dat elke applicatie met accounts D3 wordt | eis 3 voor bijna alles, als de regel letterlijk wordt toegepast |
| 12 | FOUT (tekst) | De ankers bij B1 en B2 ("maand") staan niet in de toets; de korte namen "dag" en "week" passen niet op B7 | herstel binnen 24 uur (B7) heet "week zonder" en geeft K2 |
| 13 | TWIJFEL | Stap 0 "kritiek" kan K1 worden; kern en kritiek geven altijd dezelfde eis | nu geen soort |
| 14 | TWIJFEL | V7 ("hoogste bescherming" volgens de gemeente) geeft D3, niet D4 | eis 3 in plaats van 4 |
| 15 | ONTBREEKT | De matrix geeft één getal, geen minimum per soevereiniteitsdoel | sluit niet aan op hoe het EU-raamwerk een aanbesteding inricht |

Goed bevonden staat onder "Wat klopt" aan het eind.

---

## 1. FOUT: twee tabellen, twee niveaus voor dezelfde applicatie

**Bewijs.** `kd-per-soort.yaml` (de tabel die de site gebruikt, `sites/wizard/js/matrix.js:168-169`) tegenover `applicatiefamilies.yaml` (via `matrix.familie()`), uitvoer van `soorten2.py`:

| Applicatie | Soort (`kd-per-soort.yaml`) | Familie (`applicatiefamilies.yaml`) |
|---|---|---|
| zaaksysteem | `ict-zaak` r. 19: K2 D2, eis 2 | K2 D3, eis 3, streef 4 |
| burgerzaken | `ict-burgerzaken` r. 21: K3 D2, eis 3 | K3 D4, eis 4 |
| WOZ | `fys-woz` r. 67: K2 D2, eis 2 | K3 D3, eis 3, streef 4 |
| crisis / meldkamer | `vei-crisis` r. 88: K3 D2, eis 3 | K4 D4, eis 4 |
| M365, IAM, SOC | K3 D2, eis 3, streef 3 | D3, eis 3, streef 4 |

Oorzaak: `kd-per-soort.yaml:5` vertaalt formule v3 "gegevens 2" naar D2. In v3 is gegevens 2 "persoonsgegevens van inwoners, klanten of derden, **ook BSN**" (`seal-formule.yaml:99`). De eigen D-regel zegt het tegenovergestelde: `matrix-k-d.yaml:45` "BSN van meer dan 1.000 personen: D3", en `MATRIX-K-D.md:70` noemt "BSN in bulk" als voorbeeld van D3. De familie burgerzaken telt daarnaast afgeschermde adressen als D4 (V3).

**Gevolg.** Voor het zaaksysteem, burgerzaken en WOZ hangt het niveau af van welke tabel je raadpleegt. Op de site geldt de soortentabel; het niveau gaat alleen omhoog als de ambtenaar zelf "identificatienummer" of "levensgevaar" aanvinkt. Dat is in strijd met `MATRIX-K-D.md:9`: "De ambtenaar scoort K en D niet zelf".

**Voorstel.**
- `kd-per-soort.yaml`: `d: 3` bij `ict-zaak` (r. 19), `ict-burgerzaken` (r. 21) en `fys-woz` (r. 67), met de onderbouwing "BSN in bulk". De soorten van hetzelfde type nalopen: `ws-belasting`, `fys-vergunningen`, `ict-dms`, `ict-saas`.
- `kd-per-soort.yaml:5`: de regel "gegevens 2>2" aanvullen met "tenzij BSN in bulk: 3".
- Een test die voor elk paar familie/soort dezelfde eis afdwingt, of één van de twee tabellen schrappen.
- Of burgerzaken D4 wordt, hangt af van bevinding 2.

## 2. TWIJFEL (besluit eigenaar): D4 als harde eis 4

**Bewijs.** `MATRIX-K-D.md:86` "D4 geeft altijd een harde eis 4" en `matrix-k-d.yaml:56-59` (kolom 4 is overal 4). Daartegenover in hetzelfde document, `MATRIX-K-D.md:90`: "Geen aanbieder haalt SEAL 4 nu aantoonbaar; een harde 4 geeft bij K4-tenders nul inschrijvingen." Voor ATLAS-profiel C kiest de eigen yaml wel eis 3 met streef 4 (`matrix-k-d.yaml:66`).

Openbare bronnen:
- EU-raamwerk, toelichting (`eu-csf-guidance.txt:613-617`): "The level SEAL-4 [...] is not today relevant in the context of EU Sovereignty considering existing dependence to specific supply chains (chips, hardware)."
- SVB, Handreiking Soevereiniteitsprofielen par. 5.5: "Profiel C mag niet te breed worden toegepast. Een generieke eis op dit niveau is bestuurlijk niet geloofwaardig en operationeel niet uitvoerbaar." Par. 2.4.1: profiel C sluit "selectief bij richting SEAL-4" aan.
- Rijksbreed cloudbeleid 5.2 (`rijk-cloudbeleid-2026.txt:433-434`): "Het gebruik van publieke clouddiensten is niet toegestaan voor staatsgeheim gerubriceerde informatie".

**Beide kanten.** Voor: bij levensgevaar of staatsgeheim is elke resterende afhankelijkheid van buiten de EU te veel, en de VNG-handreiking vraagt voor het hoogste niveau "hardware, software en beheer binnen EU / nationale controle" (`vng-handreiking-cloud-2026.txt`, bijlage, S1). Tegen: dezelfde redenering waarmee K4 op eis 3 is gezet geldt ook hier, en de regel "beoordeel de hele gegevensset" maakt D4 breed: elke dienst met BRP-gegevens bevat afgeschermde adressen.

**Gevolg.** Eis 4 voor `soc-veilig-thuis`, `rijk-defensie`, `rijk-gerubriceerd`, `rijk-diplomatie`, `rijk-inlichtingen`; voor de families burgerzaken, back-up en meldkamer; voor de casus HenT Amsterdam zodra één van de 126 applicaties levensgevaarlijke gegevens bevat (`seal_raster.py`: K3 D4, eis 4, bij een opdracht van 153 miljoen euro); en voor elke tender waar bij D "weet ik niet" staat (bevinding 3).

**Voorstel, kies één.**
- A. Houden, en in `MATRIX-K-D.md` hoofdstuk 4 erbij zetten wat eis 4 praktisch betekent: niet in de markt te koop, dus eigen beheer of een overheidsdatacenter. Voor staatsgeheim verwijzen naar cloudbeleid 5.2.
- B. Splitsen: staatsgeheim blijft eis 4; levensgevaar (V3) wordt eis 3 met streef 4 en profiel C op het onderdeel dat de gegevens bevat. In `matrix-k-d.yaml` regel `D-V3` dan een eigen uitkomst geven, bijvoorbeeld `d4_levensgevaar: {eis: 3, streef: 4}`.

## 3. FOUT: "weet ik niet" geeft niet overal de hoogste waarde plus melding

`MATRIX-K-D.md:30` belooft: "Staat ergens Onbekend of 'weet ik niet', dan rekent de site voorlopig met de hoogste waarde."

**Waar het niet gebeurt** (uitvoer `k_raster.py`, `d_raster.py`):

| Plek | Wat er gebeurt | Bewijs |
|---|---|---|
| Ontbrekend B-antwoord | Stil genegeerd: alleen `B3: 1` ingevuld geeft K1 zonder melding | `matrix.py:34-36` |
| `bijzonder`, `bsn_aantal`, `financieel_of_inlog`, `staatsgeheim` | Geen "weet ik niet" mogelijk; de standaard is nee of 0 | `matrix.py:66-67` |
| Vervangtijd onbekend | Band 4: één klasse hoger, hooguit K3, geen melding en geen K4 | `matrix-k-d.yaml:29, 34`; `MATRIX-K-D.md:121` |
| ATLAS-profiel leeg, integriteit niet opgegeven | Stil de laagste waarde | `matrix.py:119` |
| Onbekende soort op de site | K4 met twijfel, maar D begint op 2 | `sites/wizard/js/matrix.js:171-172` |
| Alle V-vragen nee, ook V8 | D2 zonder melding; de toets zelf zegt hier "onbekend" | `matrix.py:101`; `toets.py`, laatste regel van `vertrouwelijkheid()` |

**Waar het te vaak gebeurt.** `matrix.py:104-108` maakt van elk "weet ik niet" op welke V-vraag ook D4. De toets doet dat alleen als het antwoord de uitkomst kan veranderen (`data/toets.yaml`: "Any 'weet ik niet' that could change the outcome means find out first"). Over alle 6.561 combinaties geeft de matrix in 3.009 gevallen D4 met twijfel terwijl de toets een vaste uitkomst heeft. Voorbeeld: V5 = ja, V8 = weet ik niet: toets "vertrouwelijk", matrix D4, dus eis 4.

**Tegenspraak met een eigen document.** `docs/classificatietoets-en-onze-opdracht.md:189` noemt onder "wat niet mag": "'Weet ik niet' omzetten in een getal", en r. 107: "'Onbekend' geeft nooit stil een getal". De matrix geeft wel een getal, maar niet stil: er komt een melding. Dat verschil moet in de pitch benoemd worden.

**Voorstel.**
- `matrix.py:34-36`: eis dat B3, B4 en B7 alle drie zijn ingevuld; ontbreekt er één, reken dan met 5 voor die vraag en geef de melding "twijfel".
- `matrix.py:104-108`: verhoog alleen tot wat de onbekende vraag nog kan opleveren: V3 onbekend geeft D4; V1, V2, V7 of V4 onbekend geeft minstens D3; V5, V6 of V8 onbekend geeft minstens D2; telkens met "twijfel". Dit wijkt af van de letterlijke tekst "hoogste waarde" en vraagt dus een ja van de eigenaar.
- `sites/wizard/js/matrix.js:172`: `D = 2` bij een onbekende soort is in strijd met de tekst. Volgens de tekst wordt het D4 (dan eis 4), of de tekst krijgt de uitzondering erbij.
- `MATRIX-K-D.md:121` en `matrix-k-d.yaml:34`: bij onbekende vervangtijd ook de melding "twijfel".

## 4. FOUT: formeel kritiek wordt toch K1 of K2

**Bewijs.** `MATRIX-K-D.md:51`: bij Kritiek "K minstens K3 als formeel aangewezen"; `matrix-k-d.yaml:25`: `min: 3`. In `matrix.py:51-56` komt de grens van de vervangtijd ná de ondergrens van stap 0. Uitvoer `k_raster.py`:

```
kritiek formeel=1, b=1..4: band 0 → K1, band 1 → K2, band 2-4 → K3
kritiek formeel=1, b=5:    band 0 → K1, band 1 → K2, band 2 → K3, band 3-4 → K4
```

Tien combinaties geven dus minder dan K3. Geen test dekt dit: `test_formeel_kritiek_minstens_k3` gebruikt alleen band 3.

**Gevolg.** Nu geen: de vier formele soorten (`rijk-defensie`, `rijk-logius`, `rijk-inlichtingen`, `rijk-rws-ot`) hebben band 3 of 4. Een formeel aangewezen dienst die binnen twee weken vervangbaar heet, krijgt eis 2 in plaats van 3.

**Voorstel.** In `matrix.py` na regel 56 toevoegen: `k = max(s0["min"], k)`, en hetzelfde in `sites/wizard/js/matrix.js` na regel 43. Test erbij: `k_uit_toets("kritiek", b(1,1,1), 0, formeel_kritiek=True) == 3`. Als de vervangtijd wel moet winnen, pas dan `MATRIX-K-D.md:51` aan.

## 5. ONTBREEKT: de belangrijkste cellen zijn niet vastgezet in de tests

**Bewijs.** `test_matrix_cellen` (`test_matrix.py:152-155`) vergelijkt `seal()` met `REGELS["matrix"]`, dus de yaml met zichzelf. Mutatietest op een kopie buiten de repo (`mutaties.py`), 30 mutaties:

```
cel K3xD1 3->2                 NIET GEVANGEN (alle tests groen)
cel K3xD1 en K3xD2 3->2        NIET GEVANGEN (alle tests groen)
D-OPENBAAR d 2 (yaml)          NIET GEVANGEN
D-REST d 1 (yaml)              NIET GEVANGEN
D-TWIJFEL d 2 (yaml)           NIET GEVANGEN
vloer 1                        NIET GEVANGEN (geen cel ligt onder 2)
```

De andere 24 mutaties worden gevangen (B naar K, stap 0, vervangtijd, de D-regels met een ja-antwoord, BSN-grens, ATLAS, integriteit, verzwaring, K4-streef).

**Gevolg.** De rij K3 naar 2 zetten verlaagt 17 soorten van 3 naar 2 (de soorten die hun 3 alleen aan K danken, waaronder `ict-burgerzaken`, `ict-iam`, `ict-m365`, `vei-crisis`, `ws-scada`), zonder dat een Python-test het meldt. De site-tests heb ik niet gedraaid; `sites/wizard/tests/matrix-verwachtingen.json` wordt uit de Python-code gegenereerd en erft dus dezelfde blinde vlek tot iemand het bestand bekijkt.

De drie D-waarden die niet gevangen worden, zijn dode waarden: `matrix.py:99`, `101` en `106` hebben 1, 2 en 4 vast in de code staan en lezen de yaml niet.

**Voorstel.** In `test_matrix.py` de matrix letterlijk uitschrijven:
`VERWACHT = {1: [2,2,3,4], 2: [2,2,3,4], 3: [3,3,3,4], 4: [3,3,3,4]}` en per cel `seal(k, d)["eis"]` daarmee vergelijken. In `matrix.py:99, 101, 106` de waarde uit `regel[...]["d"]` lezen. Verder ontbreken tests voor bevinding 3 (ontbrekend B-antwoord), 4 (formeel met korte vervangtijd) en 1 (familie en soort gelijk).

## 6. FOUT: tegenspraken tussen tekst, yaml, code en workflow

| | Plek A | Plek B | Wat de bedoeling lijkt |
|---|---|---|---|
| a | `MATRIX-K-D.md:54`: stap 0 onbekend "geen K, site geeft geen niveau" | `MATRIX-K-D.md:30` en `:124`, `matrix-k-d.yaml:28`, `matrix.py:31-33`, `test_matrix.py:64-66`: K4 met twijfel | B: later besloten (22:45), gebouwd en getest. Regel 54 aanpassen |
| b | `MATRIX-K-D.md:98`: integriteit "verandert de cel niet", telt per doel, "nog niet gebouwd"; I5 en I4 zijn daar vraagnummers | `MATRIX-K-D.md:120`, `matrix-k-d.yaml:67`, `matrix.py:152-154`: score 5 geeft eis minstens 3, gebouwd | B. Regel 98 herschrijven. Let op: de soortentabel heeft geen veld voor integriteit, dus op de site telt de regel nooit mee |
| c | `WORKFLOW.md:21` en `:41`: "SEAL-niveau 0–4" | `MATRIX-K-D.md:5`, `matrix-k-d.yaml:9`: minimaal 2 | B. In WORKFLOW "2–4" |
| d | `WORKFLOW.md:40`: in K tellen "de infrastructuur van bondgenoten en verdragen" mee | `MATRIX-K-D.md:102`: bondgenoot-regel telt niet mee | B (besluit 22:24) |
| e | `MATRIX-K-D.md:86`: "de hoogste van de twee assen telt" | K4×D1 = 3, niet 4 | Tekst: "K telt tot en met 3 mee in de eis; K4 geeft streef 4" |
| f | `MATRIX-K-D.md:94`: wettelijk minimum, "Vindplaats verplicht" | `matrix.py:160-161`: `seal()` vraagt geen vindplaats; `bereken.py` deed dat wel | A. Parameter `wettelijk_bron` toevoegen en een lege bron weigeren. PR 39 controleert alleen de tabel, niet `seal()` |
| g | `MATRIX-K-D.md:108`: "In code: ondergrens 2 en ATLAS-profiel" staat onder "wat nog moet" | al gebouwd in `matrix.py:139-151` | Regel schrappen |
| h | `matrix.py:3`: "Alle regels [...] staan in matrix-k-d.yaml" | Vast in de code: drie D-waarden (bevinding 5), de voorwaarden van "zeer gevoelig" (`matrix.py:158`; de yaml heeft alleen een `waarom`), de voorwaarde voor K4-streef (`:136`) | Voorwaarden naar de yaml, anders verandert een databestand de uitkomst niet (jurycriterium S5) |
| i | `MATRIX-K-D.md:11`: D-tabel "op basis van de catalogus van 108 datasoorten" | Op main: zeven klassen (`kd-per-soort.yaml:13`); de catalogus staat alleen op de niet-gemergde PR 39 | Tekst aanpassen of PR 39 mergen |
| j | `matrix-k-d.yaml:45, 52`, `MATRIX-K-D.md:119`: BSN pas D3 boven 1.000 personen | `kd-per-soort.yaml:13`: `identificatienummer: 3` zonder grens; PR 39 `test_catalogus_d.py`: BSN is 3 | Kiezen. Nu geeft op de site één BSN al D3 en dus eis 3; `bsn_grens` werkt alleen in `d_uit_toets` |
| k | `MATRIX-K-D.md:71`: "sleutels van vitale systemen" als voorbeeld van D4 | Geen regel leidt daarheen: V4 en `D-FIN` geven D3 | Voorbeeld naar D3, of een regel toevoegen |
| l | `MATRIX-K-D.md:70`: bestuurlijk geheim (V1, V2, V7) en financiële of inloggegevens zijn D3 | `kd-per-soort.yaml:13` heeft daar geen klasse voor; aanvinken kan niet, dus het blijft D2 | Klassen `bestuurlijk-geheim: 3` en `financieel-of-inlog: 3` toevoegen (zie eerst bevinding 11) |

## 7. FOUT: de vertaling van tijd naar B schuift één band op

**Bewijs.** `kd-per-soort.yaml:4`: "b = tijd + 1". Formule v3, `seal-formule.yaml:67-69`: tijd 0 "langer dan een week", tijd 1 "tot een week", tijd 2 "tot drie dagen". In de toets is "week" score 3 (`data/toets.yaml`, `duration_choices`), en volgens `MATRIX-K-D.md:42` is "hooguit een week" K2. Tijd 1 hoort dus bij B3 en K2, maar wordt b = 2 en K1, met de onderbouwing "kan een week tot een maand zonder". `MATRIX-K-D.md:109` heeft dezelfde verschuiving ("3→2, 2→1"). `docs/classificatietoets-en-onze-opdracht.md:96` had het goed: "week (3) → tijd 1".

Het raakt 13 soorten: `ict-dms`, `ict-bi`, `ict-ai`, `ict-web`, `ict-maatwerk`, `ict-gis`, `ict-iot`, `ict-tenderplatform`, `fac-print`, `vei-anpr`, `prov-gis`, `rijk-statistiek`, `rijk-subsidies`.

**Gevolg.** Geen ander niveau: met b = 3 worden alle 13 K2 en blijven eis en streef gelijk (`soorten2.py`). Wel een verkeerde K-waarde en op de site de zin "kan een week of langer zonder" waar "hooguit een week" hoort.

**Voorstel.** `kd-per-soort.yaml:4`: "tijd 4→5, 3→4, 2→3, 1→3, 0→2"; bij de 13 soorten `b: 3` en de onderbouwing "hooguit een week zonder". `MATRIX-K-D.md:109` gelijk trekken.

## 8. TWIJFEL (besluit): zestien cellen, drie uitkomsten

**Bewijs.** `seal_raster.py`, 13.824 aanroepen over alle opties:

```
K1: 2/2 2/2 3/3 4/4      (eis/streef)
K2: 2/2 2/2 3/3 4/4
K3: 3/3 3/3 3/3 4/4
K4: 3/4 3/4 3/4 4/4
D1 en D2 geven ooit iets anders (eis of streef): 0
K1 en K2 geven ooit iets anders: alleen het streefniveau, bij D3 en vervangtijd band 3 of 4
K3 en K4 geven ooit een andere EIS: 0
```

De eis is dus: 4 bij D4; anders 3 bij D3 of K3 en hoger; anders 2.

**De vragen uit de opdracht.**
- K1×D1 gelijk aan K2×D2: bedoeld. Beide vallen op de vloer van 2 (`MATRIX-K-D.md:88`, besluit 22:31). Onderbouwd, zie bevinding 9.
- K3×D1 gelijk aan K4×D3: in de eis ja (3), in het streefniveau niet (3 tegen 4). Bedoeld: K4 is eis 3 met streef 4 (`MATRIX-K-D.md:90`). Onderbouwd.
- Kan K zonder D4 eis 4 geven: nee, alleen D4 of een wettelijk minimum van 4 (0 gevallen in 13.824). Moet dat: de VNG-handreiking zet openbare orde, crisismanagement en besturing van kritieke infrastructuur op haar hoogste niveau; de EU-toelichting en de SVB steunen juist "eis 3, streef 4". Verdedigbaar, mits bevinding 2 dezelfde lijn volgt.

**Gevoeligheid in de 107 soorten** (`soorten2.py`): zonder verzwaring verandert 0 soorten; zonder de "+1" van vervangtijd band 4 verandert 0; D2 naar D1 verandert 0; K1 naar K2 verandert 0; zonder de grens van stap 0 verandert alleen het streefniveau van `ict-datacenter`, `vei-crisis` en `ws-scada`.

**Voorstel.** In `MATRIX-K-D.md` hoofdstuk 4 één zin: de eis hangt aan drie grenzen (K2/K3, D2/D3, D3/D4); de overige klassen sturen de uitleg en het streefniveau. Dat is ook het eerlijke antwoord op "zijn K en D juist": alleen fouten op die drie grenzen veranderen een niveau.

## 9. TWIJFEL (besluit): de vloer van 2 geldt voor alles

**Bewijs.** `matrix-k-d.yaml:9`. `fac-schoonmaak` (K1×D1, "vrijwel geen gegevens") krijgt eis 2, net als catering, groenonderhoud en de reseller-casus (`seal_raster.py`). Formule v3 kende een scope "geen" waarbij geen niveau volgde; de matrix kent geen scope.

**Voor.** SVB par. 2.1 en 2.4.1: profiel A is het minimum en sluit aan bij SEAL-2. De Commissie zette in haar eigen aanbesteding het minimum op SEAL-2 (`eu-csf-guidance.txt:459`).
**Tegen.** Het SVB-profiel gaat over "een workload of digitale voorziening", niet over schoonmaak. SEAL-2 sluit diensten uit die "under exclusive control of non-EU third parties" staan (`eu-csf-2025.txt`, SEAL-1). De VNG-handreiking laat voor "niet-kritieke applicaties, publieke informatie, standaard SaaS" de marktcloud toe (bijlage, S4). De jury noemt uitsluiten zonder proportionele motivering (X2) en alles hoog labelen (X4) als valkuil. `MATRIX-K-D.md:149` "Ook EU-aanbestedingen vragen minimaal SEAL-2" is te algemeen: dat gold voor één aanbesteding van de Commissie.

**Voorstel.** Vloer houden voor digitale diensten; een scoperegel toevoegen "geen digitale dienst en geen gegevens bij de leverancier: geen SEAL-eis". `MATRIX-K-D.md:149` herschrijven tot "de Commissie hanteerde in haar eigen cloudaanbesteding SEAL-2 als minimum".

## 10. TWIJFEL (besluit): verzwaring voor basisregistraties

**Bewijs.** `MATRIX-K-D.md:95` en `matrix-k-d.yaml:68`: "brongegevens van een basisregistratie: één niveau hoger, hooguit 3". De verzwaring is een vast veld per soort; een tender kan haar niet aanzetten (`sites/wizard/js/matrix.js:169`). BAG Purmerend loopt als `ict-saas` zonder verzwaring: K2×D2, eis 2 (`systeem/casussen/bag-purmerend.json:4, 9`). `fys-woz` heeft `verzwaring: false`. Volgens de regeltekst zijn beide 3. Het Rijksbrede cloudbeleid 5.4 ("De brondata worden niet in een publieke cloud beheerd") geldt alleen voor de Rijksdienst.

**Gevolg.** In de demo staat BAG op 2, de eigen regel zegt 3. De casus zelf stuurt op laag ("a small procurement for one module with mostly public data").

**Voorstel, kies één.** De tekst beperken tot basisregistraties met persoonsgegevens (BRP, reisdocumenten), dan klopt 2 voor BAG. Of een vinkje "bronhouder van een basisregistratie" toevoegen dat de verzwaring aanzet, dan wordt BAG 3.

## 11. TWIJFEL: "financiële of inloggegevens" is te ruim

**Bewijs.** `matrix-k-d.yaml:46`. Bijna elke applicatie heeft gebruikersaccounts. Formule v3 zette "naam, e-mail en inloggegevens van eigen medewerkers" op gegevens 1 (`seal-formule.yaml:98`). De BAG-casus noemt zelf gebruikersaccounts; letterlijk gelezen is die dan D3.

**Gevolg.** Nu beperkt: de regel werkt alleen in de families (DigiD, WOZ, uitkeringen, IAM, SOC, back-up). Komt hij als aanvinkbare klasse op de site (bevinding 6l), dan wordt bijna alles eis 3.

**Voorstel.** Tekst in `matrix-k-d.yaml:46`: "Bankgegevens, schulden of inkomen van personen; of een verzameling inloggegevens, sleutels of certificaten die toegang geeft tot andere systemen".

## 12. FOUT (tekst): de ankers bij B kloppen niet met de toets

**Bewijs.** `matrix-k-d.yaml:21-22`: "B2: een week tot een maand", "B1: een maand of langer". De toets (`data/toets.yaml`) kent geen maand: score 2 is "meer-dan-een-week", "40-werkuren" (B3) of "meer-dan-24-uur" (B7); score 1 is "meer-dan-twee-weken", "meer-dan-40-werkuren" of "meer-dan-een-week" (B7). De drie schalen in de toets lopen onderling uiteen: score 3 is "week" bij B4, "16-werkuren" bij B3 en "8-tot-24-uur" bij B7.

**Gevolg.** Een dienst die binnen 24 uur hersteld moet zijn (B7 = 3) wordt K2 "hooguit een week zonder" en krijgt bij D1 of D2 eis 2; volgens de korte naam van K3 ("hooguit een dag") zou hij 3 krijgen. De scores zelf volgen de toets correct (`MATRIX-K-D.md:40-42` somt de opties goed op). Dat is verdedigbaar, want de toets pas je niet stil aan; het verschil hoort in de pitch.

**Voorstel.** `matrix-k-d.yaml:21`: "B2: meer dan een week zonder (40 werkuren, herstel meer dan 24 uur) is K1"; `:22`: "B1: meer dan twee weken zonder is K1". `MATRIX-K-D.md:43`: "meer dan een week".

## 13. TWIJFEL: randgevallen in de K-regels

- **Kritiek wordt K1.** Stap 0 "kritiek" betekent in de toets "ernstige gevolgen bij uitval (van 72 uur) en geen betrouwbare noodoplossing". Met B 1 of 2 geeft de code K1 ("een week tot een maand zonder"), zonder melding (`k_raster.py`, vier combinaties). Voorstel: `matrix-k-d.yaml:24` `min: 2`, of een melding "tegenstrijdig".
- **Kern en kritiek zijn voor de eis gelijk.** Ze verschillen alleen bij B = 5 met vervangtijd band 3 of 4 (K3 tegen K4), dus alleen in het streefniveau. De enige grens van stap 0 die de eis raakt, is ondersteunend tegenover kern, en juist die is volgens de toets een oordeel van de proceseigenaar.
- **Vervangtijd band 4 verhoogt.** De kop zegt "Vervangbaarheid begrenst K" (`MATRIX-K-D.md:56`), maar band 4 telt een klasse op: kern met B = 3 wordt K3 en dus eis 3. De SVB heeft exit als eigen stelknop, dus dit is verdedigbaar; de kop moet "begrenst of verzwaart" zijn. Nu 0 soorten geraakt.
- **"Alleen B3, B4 en B7"** (`matrix-k-d.yaml:15-16`): verdedigbaar en consequent in de code (`matrix.py:34`, getest). De reden noemt B2, B5 en B6 maar niet B1 (managementbeslissingen); aanvullen. Op de site wordt per soort één getal `b` voor alle drie gebruikt (`sites/wizard/js/matrix.js:168`), dus het onderscheid tussen de drie vragen speelt daar niet.

## 14. TWIJFEL: V7 en V4

- **V7** ("een vastgestelde gemeentelijke afspraak dat dit type informatie de hoogste bescherming krijgt") geeft D3 (`matrix-k-d.yaml:42`). Voor: "Geheim is niet altijd D4" (`MATRIX-K-D.md:73`), en D4 is voorbehouden aan levensgevaar en staatsgeheim. Tegen: de organisatie heeft zelf de hoogste klasse gekozen en de matrix verlaagt die. Voorstel: houden, met in de uitleg "uw eigen hoogste klasse is bij ons D3; bij levensgevaar kiest u V3".
- **V4** geeft altijd D3 (`matrix-k-d.yaml:43`), terwijl de toets Vertrouwelijk zegt en de ernst door informatiebeveiliging laat wegen. Voorzichtig en consistent met `MATRIX-K-D.md:70`; geen wijziging nodig.

## 15. ONTBREEKT: geen minimum per soevereiniteitsdoel

Het EU-raamwerk vraagt "the minimum Sovereignty Effective Assurance Level of each Sovereignty Objective" (`eu-csf-2025.txt`, hoofdstuk 4), en de starter-repo adviseert "Per objective, not only overall". `MATRIX-K-D.md:97` verwijst hiervoor naar `bereken.py`, maar dat rekent met de invoer van formule v3 (taak, bereik, tijd), niet met K en D. Of de site het ene getal elders naar doelen vertaalt, valt buiten mijn deel.

---

## Wat klopt (nagerekend)

- **Monotoon.** In K en in D, voor eis en streef, over 13.824 combinaties van opties: 0 schendingen. De eis ligt altijd tussen 2 en 4 en het streefniveau nooit onder de eis.
- **K-raster.** Monotoon in B, in stap 0 en in vervangtijd over alle 100 combinaties; de enige afwijkingen van de tekst zijn bevinding 4 en 13.
- **D-regels.** De hoogste treffer wint, niet de eerste (`matrix.py:95`). Over 6.561 combinaties verlaagt een extra ja of "weet ik niet" nooit de D. De indeling past op de toets: toets Geheim geeft minstens D3, Vertrouwelijk minstens D2, Openbaar D1. V3 naar D4 volgt de omschrijving van Geheim in de toets ("onomkeerbare schade of levensgevaar"). Tegenstrijdige antwoorden (V8 ja met V5 ja) geven de strengste uitkomst, wel zonder melding.
- **AVG art. 9 en 10 naar D3.** Past bij het cloudbeleid ("Verwerking van bijzondere persoonsgegevens vindt bij voorkeur niet in de publieke cloud plaats", `rijk-cloudbeleid-2026.txt:401`) en bij VNG-niveau S2 (sociaal domein, burgerzaken).
- **BIO2.** Het model gebruikt geen BBN-niveaus. Terecht: BIO2 "vervangt de indeling in 3 Basisbeveiligingsniveaus" (`bio2-2026.txt:15`).
- **K-as tegenover de SVB.** Stand 1 en 2 naar profiel A, 3 naar B, 4 naar C: gelijk aan K1 en K2 naar 2, K3 naar 3, K4 naar 3 met streef 4. SVB par. 2.2 zegt "geen optelsom van punten en geen gemiddelde score", en par. 2.4 dat profiel C in de rede ligt "wanneer ten minste één kritieke stelknop niveau 4 vraagt": dat is onze regel dat de hoogste telt.
- **K4 als eis 3 met streef 4.** Gesteund door de EU-toelichting (`eu-csf-guidance.txt:613-617`) en SVB par. 5.5.
- **Afleiding van de 47 mechanische soorten.** Volgt de regel in de kop exact (0 afwijkingen voor b, stap 0 en d). De regel zelf is op twee punten fout (bevinding 1 en 7).
- **PR 39.** De K- en D-waarden zijn gelijk aan main; alleen het veld `wettelijk_minimum: null` is toegevoegd (0 van 107 soorten anders). `MATRIX-K-D.md`, `matrix-k-d.yaml`, `matrix.py` en `test_matrix.py` zijn op beide branches gelijk aan main.
- **`sites/wizard/js/matrix.js`.** Regel voor regel gelijk aan `matrix.py` voor K, D en `seal` (gelezen, niet gedraaid).

## De voorbeeldcasussen

De toets geeft zelf geen niveau ("The SEAL level does NOT follow automatically from the BIV score") en het SVB-materiaal geeft geen uitkomst per casus. Dichtstbijzijnde openbare ijkpunten: de workloadfamilies van de SVB en de vier niveaus van de VNG-handreiking.

| Casus | Onze uitkomst (`seal_raster.py`) | IJkpunt |
|---|---|---|
| BAG Purmerend (`ict-saas`, openbaar, wettelijk, persoonsgegevens) | K2 D2, eis 2 | Past bij de casustekst. Met vinkje identificatienummer eis 3; volgens de verzwaringsregel ook 3 (bevinding 10) |
| GGD forensische geneeskunde (`soc-ggd`, bijzonder) | K3 D3, eis 3, streef 4 | SVB: zeer hoge gegevensgevoeligheid geeft B of C; VNG S2. Past |
| HenT Amsterdam (`ict-datacenter`, bijzonder) | K3 D3, eis 3, streef 4 | SVB: beheerde diensten voor bedrijfskritieke functies B of C. Past; wordt eis 4 bij één vinkje levensgevaar (bevinding 2) |
| Standaardsoftware via reseller (`ict-saas`) | K2 D2, eis 2 | De matrix kent geen scope "alleen licenties" (bevinding 9) |

## Wat ik niet kon controleren

- De DACC-matrix en de DACC-eisenbibliotheek: niet openbaar, bewust niet gebruikt. Of onze cellen daarmee overeenkomen, weet ik niet.
- De afzonderlijke K- en D-waarden per soort, behalve waar ze uit een vertaalregel volgen; dat is het deel van andere controleurs.
- De site-tests (`sites/wizard/tests/test_matrix.js`) en de port op PR 42 (`systeem/src/matrix-kd.js`): gelezen, niet gedraaid.
- ATLAS zelf (`ATLAS_v0.7.html`) is niet uitgevoerd; ik heb alleen de handreiking gelezen. De SVB noemt het materiaal concept, en de SEAL-ankers in de checklists zijn volgens de eigen README nog niet tegen de bron gecontroleerd.
- Wetteksten (Cyberbeveiligingswet, art. 87 Gemeentewet, AVG) zijn niet in de primaire bron nagelezen; ik ben uitgegaan van de aanhalingen in de toets en in de repo.
- De Handreiking Maatregelen en bewijsvoering en de drie checklists van de SVB zijn niet gelezen.
