# Controle: rekent elk systeem hetzelfde SEAL-niveau uit, en kloppen de casussen met de documenten?

> **Historisch.** Stand 10 december 2026. Paden en aantallen kunnen verouderd zijn: `sites/wizard/` is op 10 december 2026 verwijderd (zie [sites/README.md](../../sites/README.md)). De [verdeling per tender](../../seal-formule/verdeling-matrix.md) is berekend.

Stand: `origin/main` = `bfd68d4` (10 dec 2026, 01:19). PR 42: `origin/t3/seal-level-requirements` = `2e5fea0` (6 commits achter main, 59 voor). Alleen gelezen; `git status` is na afloop leeg. Scripts staan in de bijlage.

## Kort

- **De rekenregels zijn overal gelijk.** `matrix.py`, `sites/wizard/js/matrix.js` en `systeem/src/matrix-kd.js` (PR 42) geven op 1.640.655 gevallen exact dezelfde K, D, eis, streefniveau, meldingen en redenteksten.
- **De invoer is niet gelijk.** Elk systeem heeft een andere ingang, en de voorbeeldcasussen zijn per systeem anders ingevuld. Daardoor krijgt dezelfde tender op verschillende plekken een ander niveau.
- **Drie casussen weken bij de controle af.** BAG en GGD Hollands Noorden kwamen in de wizard op SEAL-3 in plaats van 2. HenT stond in de casus van het systeem op SEAL-2 in plaats van 3. De actieve demo geeft BAG SEAL-2 met 68 eisen, GGD Hollands Noorden (`ict-werkplek`) SEAL-2 met 62 eisen en HenT SEAL-3 met 71 eisen. Zie [de demotest](../../sites/demo/tests/test_voorbeelden.js).
- **De systeemcode staat op main.** PR 42 is samengevoegd. [`matrix-kd.js`](../../systeem/src/matrix-kd.js) rekent het profiel uit voor casussen met een `kd`-blok.

## De ergste bevindingen

| # | Klasse | Wat | Wie heeft er last van | Kleinste herstel |
|---|---|---|---|---|
| 1 | TEGENSPRAAK | BAG Purmerend: README, `casussen.yaml`, `bag-purmerend.md` en JURYTOETS zeggen SEAL-2 met 66 eisen. De wizard stelt bij "Probeer een voorbeeld" SEAL-3 voor (streef 4), 74 eisen. | Demo van de wizard; README-tabel; JURYTOETS X4 ("BAG en GGD HN blijven op SEAL-2") | Adreskolommen niet als koppelsleutel van klasse 3 tellen voor de matrix, of in README en JURYTOETS zeggen dat de matrix 3 voorstelt |
| 2 | GECORRIGEERD IN DEMO | GGD Hollands Noorden gebruikt in de demo `ict-werkplek` en krijgt SEAL-2 met 62 eisen. Bij de controle gebruikte de wizard `ict-m365` en gaf hij SEAL-3 met 69 eisen. | De wizard is niet actief. | De correctie voor de wizard staat los van die voor de demo. |
| 3 | TEGENSPRAAK BIJ CONTROLE | De systeemcasus voor HenT Amsterdam had `seal2`. De casusdocumenten noemden SEAL-3. | De demo geeft SEAL-3 met 71 eisen. | De correctie in de systeemcasus staat los van de demo. |
| 4 | VERSCHIL | Zaaksysteem heeft vier invullingen: K2 × D2 (tabel per soort), K2 × D3 (wizard, eenvoudige site, familie), K3 × D3 (casus PR 42, B7 = 4). Eis is 2 of 3; K is 2 of 3. | Pitch ("hooguit een week" = K2), PR 42 (toont K3), WERKSTAND ("zaaksysteem gemeente: 2") | Eén K kiezen. Past bij de pitch: K2, dus in PR 42 `b: {B7: 3}` (eis blijft 3, streef 4) |
| 5 | VERSCHIL | Drie ingangen: `matrix.py` kent geen tendersoorten; de site kent geen V-vragen, integriteit, wettelijk minimum of ATLAS-invoer; het systeem kent geen tendersoorten en geen tabel per gegevenssoort. | Iedereen die dezelfde tender in twee systemen wil narekenen | Na de deadline: één functie `voorstel(tendersoort, gegevenssoorten)` in `matrix.py`, de rest volgt die |
| 6 | TEGENSPRAAK | Forensische geneeskunde: niveau klopt (3, streef 4), maar de wizard geeft 63 eisen en README 79. De casus heeft geen `selectie`-blok. | Demo van de wizard; README; JURYTOETS regel 41 | Selectieblok uit `casussen.yaml` toevoegen in `casussen.js`; geeft 79 |
| 7 | VEROUDERD | `pitch/VRAGEN-JURY.md:10`: "Een kaartviewer met open data komt op SEAL-1". Code: ondergrens 2, ook in formule v3. Ook WERKSTAND:19 (SEAL-1 6,1%) en de tabel in rapport v3 (niveaus 0 en 1). | Antwoord aan de jury | "komt op de ondergrens, SEAL-2" |
| 8 | VEROUDERD | `seal-formule.yaml:403`: cel K1 × D1 = 1 en "uitzondering: K1 x D1 is 0"; `matrix-k-d.yaml` zegt 2. De toelichting noemt een test die deze cellen niet toetst. | Lezer van de yaml | Cel op 2, uitzondering schrappen |
| 9 | VERSCHIL | Wizard en eenvoudige site rekenen gelijk bij gelijke invoer, maar lezen de gegevens anders (kolommen tegen trefwoorden). Met de casustekst herkent de eenvoudige site andere soorten: BAG wordt burgerzaken, forensisch en standaardsoftware worden `ict-ai`, hosting wordt beheer (2 in plaats van 3). | Wie een casus in beide sites probeert | Buiten mijn deel (herkenning); in de demo de soort met de hand kiezen |
| 10 | VEROUDERD | Terugval op formule v3 in `niveau.js`: bereikbaar alleen als `matrix.js` niet laadt. Geeft dan het streefniveau als niveau en kan onder 2 uitkomen. | Niemand zolang beide scripts laden (gecontroleerd, ook in `dist`) | Laten staan; kopcommentaar in `test_vijfstappen.js` bijwerken |
| 11 | VEROUDERD | `bereken.py`: `MATRIX` is gelijk aan `matrix-k-d.yaml`, maar wordt alleen in `test_bereken.py` gebruikt. `matrix_klasse` leidt K anders af (uit de formule). | Niemand in productie | Regel commentaar: "alleen voor de test" |
| 12 | VERSCHIL | PR 42: het niveauprofiel volgt de matrix, de selectie van eisen volgt nog `selectie.niveau` (BAG: profiel 3, eisen van 2). Bekend en getest in PR 42. | PR 42 na merge | Laten staan, wel noemen bij de merge |
| 13 | OK | `matrix-regels.js` en `matrix-verwachtingen.json` zijn byte-gelijk aan een verse generatie; `sites/wizard/dist` bevat de huidige scripts. | | |
| 14 | OK | DigiD (eis 3, streef 4) en hosting 126 applicaties (eis 3, streef 4) uit WERKSTAND kloppen met de matrix. | | |

## 1. Uitputtende vergelijking: OK

Script: `gevallen.py` maakt de invoer en rekent met `matrix.py`; `reken.mjs` rekent dezelfde invoer met de site en met PR 42. Vergeleken worden K, D, eis, streef, meldingen en een hash van alle redenteksten.

| Onderdeel | Gevallen | Wat |
|---|---|---|
| K | 8.640 | stap0 (4) × formeel (2) × band 0-4 × B3, B4, B7 elk leeg of 1-5 |
| seal | 23.040 | K × D × ATLAS (geen, A, B, C) × integriteit 1-5 × wettelijk minimum (geen, 0-4) × verzwaring × band (geen, 0-4) |
| D | 1.572.864 | alle 4^8 antwoorden op V1-V8 (ja, nee, weet-ik-niet, ontbreekt) × bijzonder × BSN (0, 1000, 1001) × financieel × staatsgeheim |
| Keten | 22.400 | stap0 × formeel × b × band × verzwaring × ATLAS × 7 sets V-antwoorden × integriteit 1 of 5 |
| Tendersoorten | 13.696 | 107 soorten × alle 128 combinaties van de 7 gegevenssoorten |
| Families | 15 | alle applicatiefamilies |

```
$ python gevallen.py <repo> <werk> && node reken.mjs <repo> <werk> && shasum uit-*.txt
{'K': 8640, 'S': 23040, 'D': 1572864, 'C': 22400, 'T': 13696, 'F': 15}
regels 1640655 1640655
8083019e1028d6ac5197370e0c95faf65203cae7  uit-python.txt
8083019e1028d6ac5197370e0c95faf65203cae7  uit-site.txt
8083019e1028d6ac5197370e0c95faf65203cae7  uit-systeem.txt
```

De 30 foutgevallen (geen van B3, B4, B7 ingevuld) weigeren alle drie.

**Wat een implementatie niet kent (VERSCHIL, bevinding 5):**

| Invoer | `matrix.py` | Site | Systeem (PR 42) |
|---|---|---|---|
| Tendersoort (107) uit `kd-per-soort.yaml` | nee. Alleen `sites/wizard/tools/maak_matrix.py` en `sites/wizard/tests/maak_matrix_verwachtingen.py` lezen dit bestand; de samenstelling staat in de testgenerator (regel 29-35), niet in de referentie | ja, `voorstel()` | nee |
| Gegevenssoort naar D (`d_per_gegevenssoort`) | nee | ja | nee; D alleen uit V1-V8 en kenmerken |
| V-vragen, BSN-aantal, bijzonder, financieel | ja | functie bestaat, geen scherm roept haar aan | ja, via `casus.kd` |
| Integriteit, wettelijk minimum | ja | functie bestaat, `voorstel()` geeft ze niet door | ja |
| ATLAS-profiel | ja | alleen uit de tabel; bij alle 107 soorten leeg | ja |
| Applicatiefamilies | ja, `familie()` | nee | nee |

In de vergelijking van de tendersoorten heb ik het systeem daarom gevoed met de toetsinvoer van de soort en D rechtstreeks. Het systeem kan dat zelf niet uit een tendersoort afleiden.

**Randgevallen (ongeldige invoer), `rand.py` en `rand.mjs`:** twee kleine verschillen, zonder gevolg voor de schermen. `vervangtijd_band=True` rekent Python als band 1, beide JS-versies weigeren. Band als tekst `'2'` neemt de site aan, Python en PR 42 weigeren. Een band buiten 0-4 in `seal()` (bijvoorbeeld 9) nemen alle drie aan.

**Regel tegenover gedrag, in alle drie gelijk:** `K-S0-formeel` zegt "minstens K3", maar de begrenzing op vervangtijd komt daarna. Formeel kritiek met band 0 geeft K1, band 1 geeft K2. Geen van de vier formeel kritieke soorten (defensie, inlichtingen, logius, rws-ot) raakt dit: alle vier K4. Voor de anderen die de K-waarden beoordelen.

## 2. De tweede matrix in `bereken.py`: gelijk, alleen in de test gebruikt

```
== 1. bereken.MATRIX gelijk aan matrix-k-d.yaml: True
   seal-formule.yaml matrix.cellen gelijk aan matrix-k-d.yaml: False [(1, 1, 1, 2)]
```

- `seal-formule/bereken.py:306` `MATRIX`: alle 16 cellen gelijk aan `matrix-k-d.yaml`.
- Gebruik: alleen `matrix_klasse` (`bereken.py:314`), en die wordt alleen aangeroepen in `seal-formule/test_bereken.py:475-492`. Geen scherm, geen script, geen site-bestand gebruikt haar.
- `matrix_klasse` bepaalt K uit de uitvalimpact van formule v3, niet uit stap 0 en de B-vragen. Het is een tweede definitie van K, maar zonder gebruiker.
- Er is een derde matrix: `seal-formule/seal-formule.yaml:399-407`. Cel K1 × D1 is daar 1, met "uitzondering: K1 x D1 is 0". De toelichting zegt dat `test_bereken.py` toetst dat cel en formule gelijk zijn; die test gebruikt `bereken.MATRIX`, niet deze cellen. Het blok komt niet in `sites/wizard/js/sealformule-regels.js`.

## 3. `sites/wizard/js/matrix-regels.js` is bij

```
$ (kopie) python sites/wizard/tools/maak_matrix.py && cmp kopie/site/js/matrix-regels.js sites/wizard/js/matrix-regels.js
matrix-regels.js IS BIJ (byte-gelijk)
$ (kopie) python sites/wizard/tests/maak_matrix_verwachtingen.py && cmp ...
{'seal': 768, 'k': 200, 'd': 51, 'voorstel': 642}
matrix-verwachtingen.json IS BIJ
```

`sites/wizard/dist/index.html` en `sites/wizard/dist/ambtenaar.html` bevatten de huidige `matrix-regels.js`, `matrix.js`, `niveau.js`, `eenvoudig.js`, `casussen.js` en `indeling.js` letterlijk.

Wel een gat: geen test bewaakt dit. Wie `kd-per-soort.yaml` of `matrix-k-d.yaml` wijzigt en de twee generatoren niet draait, houdt groene sitetests met verouderde regels. PR 42 doet dit beter (sha256 van de bronnen in de fixture).

## 4. Welke weg neemt de site echt

**Wizard (`sites/wizard/index.html`, `niveau.js:116-125`).**
1. De gebruiker kiest de soort tender (`aankoop.tender`) en levert kolommen aan. De organisatiegroep gaat mee maar de matrix gebruikt haar niet.
2. Elke kolom krijgt een soort uit de indeling (`openbaar`, `wettelijk`, `persoonsgegevens`, `bijzonder`, `staatsgeheim`).
3. `matrixDatasoorten` (`niveau.js:104-112`) geeft die soorten door. Brengt een koppelsleutel (kruisbesmetting) een kolom op klasse 3 zonder dat een soort dat doet, dan telt dat als `identificatienummer` (D3).
4. `CS.matrix.voorstel({tender, datasoorten})`: K uit de tabel per soort, D is het hoogste van tabel en gegevens. Het niveau is de **eis**.
5. D4 kan in de wizard alleen via de soort `staatsgeheim`. `levensgevaar` bestaat daar niet.
6. Soort `anders` of leeg met kolommen: K4 met melding twijfel, eis 3, streef 4.

**Eenvoudige site (`sites/wizard/ambtenaar.html`, `eenvoudig.js:92-96`).**
1. De gebruiker typt of plakt tekst. `CS.herkenning.tender` kiest de soort; trefwoorden kiezen de gegevenssoorten (zes, waaronder `identificatienummer` en `levensgevaar`; geen `wettelijk`). Beide zijn met de hand te verbeteren.
2. Dezelfde `CS.matrix.voorstel`. Zonder soort is er geen voorstel.

**Terugval op formule v3.** Alleen als `CS.matrix` of `CS.matrixRegels` ontbreekt. Beide pagina's laden ze; de eenvoudige site heeft geen terugval. Als de terugval toch zou lopen: 60 van de 107 soorten hebben geen kalibratie en vallen dan door naar het niveau van de gegevens (kan 0 of 1 zijn). Voor de 47 andere, over zes organisatiegroepen (282 gevallen, zonder gegevens): 208 gelijk, 62 hoger, 12 lager dan de matrix. De terugval geeft het streefniveau als niveau, de matrix de eis.

**Geven beide sites hetzelfde niveau?** Bij dezelfde soort en dezelfde gegevenssoorten: ja, voor alle zeven casussen (kolom "eenv-hand" hieronder). Het aantal eisen verschilt dan soms nog (BAG 74 tegen 76, standaardsoftware 69 tegen 72, hosting 73 tegen 71), omdat de eenvoudige site geen scope, omvang of tweede soort meegeeft. Met de casustekst als vrije invoer: nee, zie de tabel.

```
$ node casussen-site.cjs <repo>
denhaag-edepot-openbaar       wizard K1 D2 eis 2 streef 2, 63 eisen | terugval 2 | eenv-hand 2 (63) | eenv-tekst ict-dms, eis 2
denhaag-edepot-burgerdossiers wizard K1 D3 eis 3 streef 3, 71 eisen | terugval 4 | eenv-hand 3 (71) | eenv-tekst ict-dms, D2, eis 2
zaaksysteem                   wizard K2 D3 eis 3 streef 4, 72 eisen | terugval 4 | eenv-hand 3/4 (72) | eenv-tekst ict-zaak, D2, eis 2
bag                           wizard K2 D3 eis 3 streef 4, 74 eisen | terugval 4 | eenv-hand 3/4 (76) | eenv-tekst ict-burgerzaken, K3 D2, eis 3
forensisch                    wizard K3 D3 eis 3 streef 4, 63 eisen | terugval 4 (uit gegevens) | eenv-hand 3/4 (63) | eenv-tekst ict-ai, K1 D3, eis 3
standaardsoftware             wizard K3 D2 eis 3 streef 3, 69 eisen | terugval 2 | eenv-hand 3 (72) | eenv-tekst ict-ai, K1 D2, eis 2
hosting-amsterdam             wizard K3 D3 eis 3 streef 4, 73 eisen | terugval 4 | eenv-hand 3/4 (71) | eenv-tekst ict-beheer, K2 D2, eis 2
eenvoudig VOORBEELD (Nieuw zaaksysteem): ict-zaak, persoonsgegevens + identificatienummer, K2 D3 eis 3 streef 4, 72 eisen
```

"eenv-tekst" gebruikt alleen titel en korte omschrijving van de casus; een echte gebruiker plakt meer tekst. Het laat zien dat de uitkomst van de herkenning afhangt, niet dat de eenvoudige site fout rekent.

## 5. Casussen tegen de documenten

De tabel toont de metingen op `bfd68d4` en de toenmalige versie van PR 42.

In de actieve demo krijgt het zaaksysteem (`ict-zaak`, K2 × D3) eis SEAL-3 en streefniveau 4. Van de 141 eisen zijn er 72 gekozen en 69 afgevallen. Inlogbeheer bij een ministerie krijgt SEAL-3 met 70 eisen en forensische geneeskunde SEAL-3 met 63 eisen. Zie [de demotest](../../sites/demo/tests/test_voorbeelden.js) en [de rapporttest](../../sites/demo/tests/test_eisenrapport.js).

Kolommen: beweerd niveau; `matrix.py` met de tendersoort en gegevens uit `casussen.yaml`; wizard via "Probeer een voorbeeld"; eenvoudige site met dezelfde soort en gegevens als de wizard; `matrix-kd.js` van PR 42 met het `kd`-blok van de casus. Notatie: eis/streef.

| Casus | Bron van de bewering | Beweerd | `matrix.py` | Wizard | Eenvoudige site | PR 42 | Eisenset bij het niveau? |
|---|---|---|---|---|---|---|---|
| BAG Purmerend | README:38, `casussen.yaml`, `bag-purmerend.md:8`, JURYTOETS M1 en X4, `casussen.js:63`, `bag-purmerend.json` (`seal2`) | 2 | 2/2 (ict-saas, openbaar: K2 × D2) | **3/4** (K2 × D3) | **3/4** | **3/3** (K2 × D2 + verzwaring); veld `seal2` | 66 eisen hoort bij 2. Bij 3 zijn het er 74; dat toont de wizard |
| GGD Hollands Noorden | README:39, `casussen.yaml`, `ggd-hn.md:8`, `casussen.js:93` | 2 | 2/2 (ict-werkplek: K2 × D2) | **3/3** (ict-m365: K3 × D2) | **3/3** | geen casus | 62 hoort bij 2. Bij 3 zijn het er 69; dat toont de wizard |
| HenT Amsterdam | README:40, `casussen.yaml`, `hent-amsterdam.md:8`, `casussen.js:109`, WERKSTAND:20 (streef 4, eis 3) | 3 | 3/3 zonder gegevens; 3/4 met BSN en gezondheid (ict-datacenter: K3) | 3/4 | 3/4 | geen `kd`; veld **`seal2`** | 73 hoort bij 3; wizard geeft 73 |
| Forensische geneeskunde GGD | README:41, `casussen.yaml`, `ggd-forensisch.md:8`, JURYTOETS:41 | 3 | 3/4 (soc-ggd: K3 × D3) | 3/4 | 3/4 | geen casus | 79 hoort bij 3. Wizard geeft **63** (geen selectieblok) |
| Zaaksysteem gemeente | WERKSTAND:20, rapport v3 tabel | 2 | 2/2 (ict-zaak zonder BSN); 3/4 met BSN; familie `zaaksysteem` 3/4 | 3/4 (K2 × D3) | 3/4 (VOORBEELD) | 3/4 maar **K3** × D3; veld `seal3` | geen uitgewerkte set |
| Zaaksysteem in de pitch (Sanne) | PITCHTEKST:22 en :38 (SEAL-3, extra punten voor 4, "hooguit een week", 71 eisen) | 3, streef 4 | 3/4 | 3/4 | 3/4, K2, 72 eisen (71 na één weggehaalde eis) | K3 ("hooguit een dag") | klopt met de eenvoudige site |
| DigiD | WERKSTAND:20, rapport v3 | eis 3, streef 4 | familie `digid-koppeling`: K4 × D3, 3/4 | geen casus | geen casus | geen casus | n.v.t. |
| Hosting 126 applicaties | WERKSTAND:20 | eis 3, streef 4 | 3/4 | 3/4 | 3/4 | zie HenT | zie HenT |
| Kaartviewer open data | VRAGEN-JURY:10, rapport v3 tabel | **1** | 2/2 (ict-gis: K1 × D1, vloer); formule v3 nu ook 2 | n.v.t. | n.v.t. | n.v.t. | n.v.t. |
| Hilversum ESB, kleine module | alleen `systeem/casussen/*.json` (`seal4`, `seal3`) | 4 en 3 | niet na te rekenen: geen `kd`, geen tendersoort | | | geen `kd` | n.v.t. |

**Wat is waar over de twee eerdere notities.**

- *"De BAG-casus komt met matrix v2 op SEAL-3 door verzwaring basisregistratie."* Dat geldt alleen voor PR 42: het `kd`-blok van `bag-purmerend.json` heeft `verzwaring: true` en geeft K2 × D2, eis 3, streef 3. PR 42 legt het verschil zelf vast (`afwijkingAanname {aanname: 2, matrix: 3}`, `systeem/test/meetbaar.test.js`). Op de site heeft `ict-saas` geen verzwaring. Daar komt de 3 uit iets anders: de adreskolommen `huisnummer`, `postcode`, `woonplaats` krijgen via kruisbesmetting klasse 3 ("Woonadres verbindt bestanden van twee organisaties"), en `niveau.js:110` telt dat als `identificatienummer`, dus D3. Samen met band 3 volgt streef 4. Zonder die kolommen, of alleen met de soort, geeft de site 2 en 66 eisen:

```
$ node casussen-detail.cjs <repo>
bag gegevensklasse 3 door huisnummer, postcode, woonplaats | kruisbesmetting: Woonadres verbindt bestanden van twee organisaties...
   alleen tendersoort ict-saas -> K2 D2 eis 2 streef 2
$ node proef-herstel.cjs <repo>
bag zonder adreskolommen -> K2 D2 eis 2 streef 2 eisen 66
```

  Dus drie verhalen over één casus: documenten 2; site 3 met streef 4 door openbare adressen; PR 42 3 zonder streef door verzwaring. De adressen in de BAG zijn openbaar; dat ze als zware gegevens tellen is waarschijnlijk niet de bedoeling, maar dat oordeel is aan wie D beoordeelt.

- *"Het zaaksysteem krijgt in het ene systeem K2 en in het andere K3."* Klopt. Site (`kd-per-soort.yaml`, `ict-zaak`: kern, b = 3, band 3) en `applicatiefamilies.yaml` (`zaaksysteem`: B3 = B4 = B7 = 3) geven K2. De casus van PR 42 (`zaaksysteem-saas.json`: `b: {B7: 4}`, hersteltijd 8 uur uit de voorbeeld-BIA) geeft K3, en de test daar zet K3 vast (`K-B4`). `MATRIX-K-D.md:41` noemt "zaaksysteem sociaal domein" als voorbeeld van K3, regel 42 "vergunningen" als K2. De eis is in beide gevallen 3 met streef 4 zodra er BSN in zit; het verschil zit in K en in de zin die de ambtenaar leest.

**Herstel in het geheugen nagerekend (geen bestand gewijzigd):**

```
$ node proef-herstel.cjs <repo>
standaardsoftware met tender ict-werkplek -> K2 D2 eis 2 streef 2 eisen 62
forensisch met selectie-blok uit casussen.yaml -> K3 D3 eis 3 streef 4 eisen 79
bag zonder adreskolommen -> K2 D2 eis 2 streef 2 eisen 66
```

**Het streefniveau staat niet in de README.** De tabel noemt één niveau per casus. De matrix geeft voor HenT en forensisch eis 3 met streef 4. Geen tegenspraak, wel onvolledig; WERKSTAND noemt het voor hosting wel.

**De verdeling per tender is nu berekend.** De [matrix K × D versie 2](../../seal-formule/MATRIX-K-D.md) heeft een vloer van SEAL-2 en vervangt formule v3. Met dezelfde rekenregels als de demo krijgt 75,6% van de 7.815 tenders eis SEAL-2, 24,3% SEAL-3 en 0,1% SEAL-4 (6 tenders voor defensie en inlichtingen). Bij 61 tenders (0,8%) is SEAL-4 het streefniveau. Zonder kolomkoppen is dit een ondergrens. Per soort (107, ongewogen) is de eis SEAL-2 bij 58 soorten, SEAL-3 bij 44 en SEAL-4 bij 5. `kalibratie.csv` bevat de soort per tender. De berekening gebruikt geen `raw.json`. Zie [de verdeling met de matrix](../../seal-formule/verdeling-matrix.md).

## 6. Tests

```
seal-formule: pytest test_matrix.py test_bereken.py  -> 165 passed
sites/wizard/tests: test_matrix 11 ok | test_sealformule 1 ok | test_vijfstappen 13 ok | test_eenvoudig 16 geslaagd, 0 mislukt
            (ook gedraaid) test_gegevensroute 13 | test_indeling 60 | test_selectie 8 | test_demo 2
PR 42 (git archive naar een tijdelijke map): node --test test/matrix-kd.test.js -> 10 pass; ook met seal-formule van main eronder 10 pass
```

`seal-formule/matrix.py`, `matrix-k-d.yaml` en `applicatiefamilies.yaml` zijn op main, op PR 42 en op `b097ad5` gelijk.

**Wat geen enkele test vangt:**

| Bevinding | Waarom niet gevangen |
|---|---|
| 1, 2: wizard stelt voor BAG en GGD HN 3 voor, documenten zeggen 2 | De tests omzeilen het: `test_vijfstappen.js:190` kiest of verlaagt naar het casusniveau ("de matrix kan hoger uitkomen dan het casusniveau") en telt dan pas de eisen. `test_selectie.js` en `test_export.js` rekenen met `selectie.niveau` van de casus (2, 2, 3), niet met het voorstel. Geen test zet het voorstel van de wizard per casus vast |
| 3: HenT `seal2` in het systeem tegen 3 in de documenten | Geen test vergelijkt casussen van systeem, site en `casussen.yaml` |
| 4: zaaksysteem K2 tegen K3 | Elk systeem test alleen zijn eigen invoer |
| 5: `matrix.py` kent geen tendersoorten | De verwachting voor `voorstel()` komt uit de testgenerator zelf, niet uit de referentie; en `test_matrix.js` dekt 6 combinaties van gegevenssoorten (ik heb alle 128 gedaan: gelijk) |
| 6: forensisch 63 tegen 79 eisen | De casustests lopen over drie casussen; forensisch zit er niet in |
| 7, 8: SEAL-1 in pitch en rapport, cel 1 in `seal-formule.yaml` | Geen test leest die teksten of die cellen |
| 3 (versheid): verouderde `matrix-regels.js` na een wijziging in de yaml | `test_matrix.js` vergelijkt met een opgeslagen json, die zelf ook opnieuw gemaakt moet worden |
| Randgevallen: band `True` of `'2'` | Niet in de verwachtingen |

Wel gevangen: elk verschil in de rekenregels zelf tussen `matrix.py` en de twee overzettingen (`test_matrix.js`, `matrix-kd.test.js`), binnen het raster dat ze dekken.

## Wat ik niet kon draaien of nakijken

- De verdeling per tender was bij deze controle niet nagerekend. Zie hierboven voor de huidige berekening.
- De volledige testmap van PR 42; alleen `matrix-kd.test.js`. De overige beweringen over PR 42 (profiel volgt de matrix, selectie volgt `selectie.niveau`) komen uit het lezen van `meetbaar.test.js`, niet uit een run.
- De schermen in een browser. Alles is in Node gedraaid, met de modules geladen zoals de tests doen.
- `seal-formule/SEAL-formule rapport v3.md` alleen op de voorbeeldtabel; de rest van het rapport niet regel voor regel.
- Of de K- en D-waarden inhoudelijk juist zijn: niet mijn deel.

## Bijlage: de scripts

Werkmap `<werk>` buiten de repo. `<werk>/pr42/src/matrix-kd.mjs` en `<werk>/pr42/casussen/*.json` komen uit `git show origin/t3/seal-level-requirements:systeem/...`. Python: de venv uit de opdracht, met `PYTHONDONTWRITEBYTECODE=1`.

### `gevallen.py`

```python
# Maakt de invoer (gevallen.json) en rekent hem door met seal-formule/matrix.py -> uit-python.txt
# Gebruik: python gevallen.py <repo> <uitmap>
import hashlib, itertools, json, sys
from pathlib import Path
import yaml
REPO, UIT = Path(sys.argv[1]), Path(sys.argv[2])
sys.path.insert(0, str(REPO / "seal-formule"))
import matrix

def h(regels): return hashlib.md5("|".join(regels).encode()).hexdigest()[:10]
def probeer(f):
    try: return f()
    except Exception as e: return "FOUT"

regels_out = []
# ---- K: stap0 x formeel x (B3,B4,B7 elk leeg of 1-5) x band 0-4
SC = (None, 1, 2, 3, 4, 5)
k_gevallen = [[s0, f, vt, b3, b4, b7] for s0 in ("kritiek", "kern", "ondersteunend", "onbekend") for f in (False, True)
              for vt in range(5) for b3 in SC for b4 in SC for b7 in SC]
for s0, f, vt, b3, b4, b7 in k_gevallen:
    b = {n: x for n, x in (("B3", b3), ("B4", b4), ("B7", b7)) if x is not None}
    r = probeer(lambda: matrix.k_uit_toets_uitleg(s0, b, vt, f))
    regels_out.append("K FOUT" if r == "FOUT" else f"K {r[0]} {','.join(r[2])} {h(r[1])}")
# ---- seal: K x D x atlas x integriteit x wettelijk x verzwaring x band
s_gevallen = [list(x) for x in itertools.product((1, 2, 3, 4), (1, 2, 3, 4), (None, "A", "B", "C"), (1, 2, 3, 4, 5),
                                                  (None, 0, 1, 2, 3, 4), (False, True), (None, 0, 1, 2, 3, 4))]
for K, D, atlas, integ, wet, verz, vt in s_gevallen:
    s = matrix.seal(K, D, atlas, integ, wet, verz, vt)
    regels_out.append(f"S {s['eis']} {s['streef']} {h(s['redenen'])}")
# ---- D: alle 4^8 antwoorden (0 ja, 1 nee, 2 weet-ik-niet, 3 ontbreekt) x 24 kenmerken; volgorde per index
ANTW = ("ja", "nee", "weet-ik-niet", None)
KENM = [(bz, bsn, fin, st) for bz in (False, True) for bsn in (0, 1000, 1001) for fin in (False, True) for st in (False, True)]
for i in range(4 ** 8):
    v, x = {}, i
    for q in range(1, 9):
        a = ANTW[x % 4]; x //= 4
        if a is not None: v[f"V{q}"] = a
    for bz, bsn, fin, st in KENM:
        d, rg, m = matrix.d_uit_toets_uitleg(v, bz, bsn, fin, st)
        regels_out.append(f"D {d} {','.join(m)} {h(rg)}")
# ---- keten: stap0 x formeel x b x band x verzwaring x atlas x V-set x integriteit (zoals familie())
NEE = {f"V{i}": "nee" for i in range(1, 9)}
VSETS = [dict(NEE, V8="ja"), dict(NEE), dict(NEE, V5="ja"), dict(NEE, V4="ja"), dict(NEE, V3="ja"), dict(NEE, V2="weet-ik-niet"), {}]
c_gevallen = [[s0, f, b, vt, verz, atlas, vi, integ] for s0 in ("kritiek", "kern", "ondersteunend", "onbekend") for f in (False, True)
              for b in (1, 2, 3, 4, 5) for vt in range(5) for verz in (False, True) for atlas in (None, "A", "B", "C")
              for vi in range(len(VSETS)) for integ in (1, 5)]
for s0, f, b, vt, verz, atlas, vi, integ in c_gevallen:
    k, kr, km = matrix.k_uit_toets_uitleg(s0, {"B3": b, "B4": b, "B7": b}, vt, f)
    d, dr, dm = matrix.d_uit_toets_uitleg(VSETS[vi])
    s = matrix.seal(k, d, atlas, integ, None, verz, vt)
    regels_out.append(f"C K{k} D{d} {s['eis']} {s['streef']} {','.join(km + dm)} {h(kr + dr + s['redenen'])}")
# ---- tendersoorten: 107 x alle 128 deelverzamelingen van de gegevenssoorten (matrix.py kent kd-per-soort.yaml zelf NIET:
#      deze samenstelling is die van sites/wizard/tests/maak_matrix_verwachtingen.py)
ks = yaml.safe_load((REPO / "seal-formule" / "kd-per-soort.yaml").read_text(encoding="utf-8"))
dgs = ks["d_per_gegevenssoort"]; namen = list(dgs)
t_gevallen = []
for tender, w in ks["soorten"].items():
    for mask in range(2 ** len(namen)):
        extra = [n for j, n in enumerate(namen) if mask >> j & 1]
        t_gevallen.append([tender, extra])
        k, _, _ = matrix.k_uit_toets_uitleg(w["stap0"], {"B3": w["b"], "B4": w["b"], "B7": w["b"]}, w["vervangtijd_band"], w["formeel"])
        d = max([w["d"]] + [dgs[x] for x in extra])
        s = matrix.seal(k, d, w["atlas"], 1, None, w["verzwaring"], w["vervangtijd_band"])
        regels_out.append(f"T K{k} D{d} {s['eis']} {s['streef']}")
# ---- applicatiefamilies
fam = []
for naam, f in matrix.FAMILIES["families"].items():
    r = matrix.familie(naam)
    fam.append([naam, f])
    regels_out.append(f"F K{r['K']} D{r['D']} {r['eis']} {r['streef']} {','.join(r['meldingen'])} {h(r['redenen'])}")
(UIT / "gevallen.json").write_text(json.dumps({"k": k_gevallen, "s": s_gevallen, "kenm": KENM, "vsets": VSETS, "c": c_gevallen,
    "t": t_gevallen, "soorten": ks["soorten"], "fam": fam}, ensure_ascii=False))
(UIT / "uit-python.txt").write_text("\n".join(regels_out) + "\n")
print({"K": len(k_gevallen), "S": len(s_gevallen), "D": 4 ** 8 * len(KENM), "C": len(c_gevallen), "T": len(t_gevallen), "F": len(fam)})
```

### `reken.mjs`

```js
// Rekent gevallen.json door met de site (sites/wizard/js/matrix.js) en met het systeem (PR 42, matrix-kd.mjs).
// Gebruik: node reken.mjs <repo> <werkmap>
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
const [repo, werk] = process.argv.slice(2);
const require = createRequire(import.meta.url);
['tendersoorten', 'matrix-regels', 'matrix'].forEach((f) => require(path.join(repo, 'sites/wizard/js', f + '.js')));
const M = globalThis.CS.matrix;
const P = await import(path.join(werk, 'pr42/src/matrix-kd.mjs'));
const G = JSON.parse(fs.readFileSync(path.join(werk, 'gevallen.json'), 'utf8'));
const h = (r) => createHash('md5').update(r.join('|')).digest('hex').slice(0, 10);
const pt = (rs) => rs.map(P.regelTekst);
const probeer = (f) => { try { return f(); } catch (e) { return 'FOUT'; } };
const site = [], sys = [];
// K
for (const [s0, f, vt, b3, b4, b7] of G.k) {
  const b = {}; if (b3 != null) b.B3 = b3; if (b4 != null) b.B4 = b4; if (b7 != null) b.B7 = b7;
  let r = probeer(() => M.kUitToetsUitleg(s0, b, vt, f));
  site.push(r === 'FOUT' ? 'K FOUT' : `K ${r.K} ${r.meldingen.join(',')} ${h(r.regels)}`);
  r = probeer(() => P.kKlasse(s0, b, vt, f));
  sys.push(r === 'FOUT' ? 'K FOUT' : `K ${r.klasse} ${r.meldingen.join(',')} ${h(pt(r.regels))}`);
}
// seal
for (const [K, D, atlas, integ, wet, verz, vt] of G.s) {
  let s = M.seal(K, D, { atlas_profiel: atlas, integriteit_max: integ, wettelijk_minimum: wet, verzwaring: verz, vervangtijd_band: vt });
  site.push(`S ${s.eis} ${s.streef} ${h(s.redenen)}`);
  s = P.sealVanKD(K, D, { atlas, integriteit: integ, wettelijkMinimum: wet, verzwaring: verz, vervangtijd: vt });
  sys.push(`S ${s.eis} ${s.streef} ${h(pt(s.regels))}`);
}
// D
const ANTW = ['ja', 'nee', 'weet-ik-niet', null];
for (let i = 0; i < 4 ** 8; i++) {
  const v = {}; let x = i;
  for (let q = 1; q <= 8; q++) { const a = ANTW[x % 4]; x = Math.floor(x / 4); if (a !== null) v['V' + q] = a; }
  for (const [bz, bsn, fin, st] of G.kenm) {
    let r = M.dUitToetsUitleg(v, { bijzonder: bz, bsn_aantal: bsn, financieel_of_inlog: fin, staatsgeheim: st });
    site.push(`D ${r.D} ${r.meldingen.join(',')} ${h(r.regels)}`);
    r = P.dKlasse(v, { bijzonder: bz, bsnAantal: bsn, financieelOfInlog: fin, staatsgeheim: st });
    sys.push(`D ${r.klasse} ${r.meldingen.join(',')} ${h(pt(r.regels))}`);
  }
}
// keten
for (const [s0, f, b, vt, verz, atlas, vi, integ] of G.c) {
  const k = M.kUitToetsUitleg(s0, { B3: b, B4: b, B7: b }, vt, f), d = M.dUitToetsUitleg(G.vsets[vi], {});
  const s = M.seal(k.K, d.D, { atlas_profiel: atlas, integriteit_max: integ, verzwaring: verz, vervangtijd_band: vt });
  site.push(`C K${k.K} D${d.D} ${s.eis} ${s.streef} ${k.meldingen.concat(d.meldingen).join(',')} ${h(k.regels.concat(d.regels, s.redenen))}`);
  const kd = { stap0: s0, formeelKritiek: f, b: { B3: b, B4: b, B7: b }, vervangtijd: vt, v: G.vsets[vi], verzwaring: verz, atlas, integriteit: integ, herkomst: 'controle' };
  const l = P.leesKd(kd);
  if (l.fout) { sys.push('C LEESFOUT ' + l.fout.bericht); continue; }
  const u = P.sealUitMatrix(l.kd);
  sys.push(`C ${u.K} ${u.D} ${u.eis} ${u.streef} ${u.meldingen.join(',')} ${h(pt(u.regels))}`);
}
// tendersoorten: de site via voorstel(); het systeem kent geen tendersoorten, dus daar K uit de toetsinvoer van de soort en D rechtstreeks
const dgs = globalThis.CS.matrixRegels.d_per_gegevenssoort;
for (const [tender, extra] of G.t) {
  const v = M.voorstel({ tender, datasoorten: extra, organisatieGroep: 'gemeente' });
  site.push(`T K${v.K} D${v.D} ${v.eis} ${v.streef}`);
  const w = G.soorten[tender];
  const k = P.kKlasse(w.stap0, { B3: w.b, B4: w.b, B7: w.b }, w.vervangtijd_band, w.formeel).klasse;
  const d = Math.max(w.d, ...extra.map((x) => dgs[x]));
  const s = P.sealVanKD(k, d, { atlas: w.atlas, verzwaring: w.verzwaring, vervangtijd: w.vervangtijd_band });
  sys.push(`T K${k} D${d} ${s.eis} ${s.streef}`);
}
// families: de site heeft geen familie(); samengesteld uit de losse functies
for (const [naam, f] of G.fam) {
  const v = {}; for (let i = 1; i <= 8; i++) v['V' + i] = 'nee';
  (f.v_ja || []).forEach((x) => { v[x] = 'ja'; }); (f.v_weet_niet || []).forEach((x) => { v[x] = 'weet-ik-niet'; });
  const k = M.kUitToetsUitleg(f.stap0, f.b_scores, f.vervangtijd_band, f.formeel_kritiek || false);
  const d = M.dUitToetsUitleg(v, { bijzonder: f.bijzonder, bsn_aantal: f.bsn_aantal, financieel_of_inlog: f.financieel_of_inlog, staatsgeheim: f.staatsgeheim });
  const s = M.seal(k.K, d.D, { atlas_profiel: f.atlas_profiel, integriteit_max: f.integriteit_max, wettelijk_minimum: f.wettelijk_minimum, verzwaring: f.verzwaring, vervangtijd_band: f.vervangtijd_band });
  site.push(`F K${k.K} D${d.D} ${s.eis} ${s.streef} ${k.meldingen.concat(d.meldingen).join(',')} ${h(k.regels.concat(d.regels, s.redenen))}`);
  const kd = { stap0: f.stap0, b: f.b_scores, vervangtijd: f.vervangtijd_band, v, herkomst: 'controle' };
  for (const [van, naar] of [['formeel_kritiek', 'formeelKritiek'], ['bijzonder', 'bijzonder'], ['bsn_aantal', 'bsnAantal'], ['financieel_of_inlog', 'financieelOfInlog'], ['staatsgeheim', 'staatsgeheim'], ['atlas_profiel', 'atlas'], ['integriteit_max', 'integriteit'], ['wettelijk_minimum', 'wettelijkMinimum'], ['verzwaring', 'verzwaring']]) if (f[van] !== undefined) kd[naar] = f[van];
  const l = P.leesKd(kd);
  if (l.fout) { sys.push(`F LEESFOUT ${naam}: ${l.fout.bericht}`); continue; }
  const u = P.sealUitMatrix(l.kd);
  sys.push(`F ${u.K} ${u.D} ${u.eis} ${u.streef} ${u.meldingen.join(',')} ${h(pt(u.regels))}`);
}
fs.writeFileSync(path.join(werk, 'uit-site.txt'), site.join('\n') + '\n');
fs.writeFileSync(path.join(werk, 'uit-systeem.txt'), sys.join('\n') + '\n');
console.log('regels', site.length, sys.length);
```

### `casussen-site.cjs`

```js
// Rekent de voorbeeldcasussen van de site door: wizard (niveau.js, met en zonder CS.matrix) en eenvoudige site (eenvoudig.js).
// Gebruik: node casussen-site.cjs <repo>
const path = require('path');
const repo = process.argv[2];
global.window = global;
['organisaties', 'catalogus-algemeen', 'catalogus-gemeente', 'catalogus-rijk', 'regels', 'combinatieregels', 'indeling', 'tendersoorten', 'tenderinvoer', 'vertaler',
  'sjabloon-teksten', 'sjabloon', 'selectieregels', 'selectie', 'sealformule-regels', 'sealformule', 'herkenning', 'matrix-regels', 'matrix', 'niveau', 'ons-systeem', 'casussen', 'app', 'geheugen', 'schermen-a', 'schermen-b',
  'register', 'bijlagen-data', 'eenvoudig'].forEach((f) => require(path.join(repo, 'sites/wizard/js', f + '.js')));
const CS = globalThis.CS, N = CS.niveau, T = CS.eenvoudig._test;
function eenvoudig(x) {
  const s = { stap: 1, org: '', naam: '', richtlijnen: '', bestand: '', tender: '', tenderHand: false, gegevens: {}, gegevensHand: false, niveauOk: false, afwijking: null, weg: {}, toe: [], aftekenaar: 'A', functie: '' };
  Object.assign(s, x); T.S = s;
  const v = T.voorstel();
  return v ? { tender: T.tender(), gegevens: T.gegevensIds(), K: v.K, D: v.D, eis: v.eis, streef: v.streef, eisen: T.eisenlijst().eisen.length } : { tender: T.tender(), gegevens: T.gegevensIds(), geen: true };
}
const uit = [];
for (const c of CS.casussen) {
  const st = CS.nieuweState(); CS.laadCasus(st, c);
  const soorten = {}; st.kolommen.filter(Boolean).forEach((k) => { soorten[k.soort] = (soorten[k.soort] || 0) + 1; });
  const v = N.zorg(st); N.bevestig(st);
  let aantal = null; try { aantal = N.selecteer(st).gekozen.length; } catch (e) { aantal = 'fout: ' + e.message; }
  const M = CS.matrix; CS.matrix = undefined;
  const st2 = CS.nieuweState(); CS.laadCasus(st2, c); const t = N.voorstel(st2); CS.matrix = M;
  // eenvoudige site: (a) zelfde tender en dezelfde gegevenssoorten met de hand; (b) vrije tekst = titel + kort van de casus
  const ds = (v.matrix && v.matrix.redenen.join(' ').match(/aangevinkte gegevens \(([^)]*)\)/) || [, ''])[1].split(', ').filter(Boolean);
  const kolsoorten = Object.keys(soorten).filter((x) => CS.matrix.dVan(x) != null);
  const g = {}; kolsoorten.forEach((x) => { g[x] = true; }); if (v.gegevens.klasse >= 3 && !kolsoorten.some((x) => CS.matrix.dVan(x) >= 3)) g.identificatienummer = true;
  const ea = eenvoudig({ org: c.organisatie, tender: c.tender, tenderHand: true, gegevens: g, gegevensHand: true });
  const eb = eenvoudig({ org: c.organisatie, naam: c.titel, richtlijnen: c.kort });
  uit.push({ casus: c.id, tender: c.tender, beweerd_selectie: c.selectie ? c.selectie.niveau : null, kolomsoorten: soorten, gegevensklasse: v.gegevens.klasse,
    wizard: { bron: v.bron, K: v.K, D: v.D, eis: v.niveau, streef: v.streef, bepalend: v.bepalend, eisen: aantal, tenders: st.zelf.tenders, scopes: st.zelf.scopes },
    terugval_v3: { bron: t.bron, niveau: t.niveau, eis: t.uitkomst ? t.uitkomst.eisniveau : null },
    eenvoudig_hand: ea, eenvoudig_tekst: eb });
}
console.log(JSON.stringify(uit, null, 1));
```

### `casussen-detail.cjs`

```js
// Waarom krijgt een casus in de wizard D3? En: matrix tegenover terugval v3 voor alle tendersoorten. node casussen-detail.cjs <repo>
const path = require('path'); const repo = process.argv[2]; global.window = global;
['organisaties', 'catalogus-algemeen', 'catalogus-gemeente', 'catalogus-rijk', 'regels', 'combinatieregels', 'indeling', 'tendersoorten', 'tenderinvoer', 'vertaler',
  'sjabloon-teksten', 'sjabloon', 'selectieregels', 'selectie', 'sealformule-regels', 'sealformule', 'herkenning', 'matrix-regels', 'matrix', 'niveau', 'ons-systeem', 'casussen', 'app', 'geheugen', 'schermen-a', 'schermen-b',
  'register', 'bijlagen-data', 'eenvoudig'].forEach((f) => require(path.join(repo, 'sites/wizard/js', f + '.js')));
const CS = globalThis.CS, N = CS.niveau, T = CS.eenvoudig._test;
for (const id of ['bag', 'zaaksysteem', 'standaardsoftware']) {
  const c = CS.casussen.find((x) => x.id === id), st = CS.nieuweState(); CS.laadCasus(st, c);
  const g = N.gegevensHoogste(st), v = N.voorstel(st);
  console.log(id, 'gegevensklasse', g.klasse, 'door', g.namen.join(', '), '|', g.redenen.slice(0, 2).join(' / ').slice(0, 300));
  console.log('   redenen D:', v.redenen.filter((r) => /^D-|Zeer|Verzw|Matrix/.test(r)).map((r) => r.slice(0, 150)).join(' || '));
  const kaal = CS.matrix.voorstel({ tender: c.tender, datasoorten: [] });
  console.log('   alleen tendersoort', c.tender, '-> K' + kaal.K, 'D' + kaal.D, 'eis', kaal.eis, 'streef', kaal.streef);
}
// het voorbeeld van de eenvoudige site
const s = { stap: 1, org: T.VOORBEELD.org, naam: T.VOORBEELD.naam, richtlijnen: T.VOORBEELD.richtlijnen, bestand: '', tender: '', tenderHand: false, gegevens: {}, gegevensHand: false, niveauOk: false, afwijking: null, weg: {}, toe: [], aftekenaar: 'A', functie: '' };
T.S = s; const ev = T.voorstel();
console.log('eenvoudig VOORBEELD:', T.VOORBEELD.naam, '|', T.tender(), T.gegevensIds().join(','), 'K' + ev.K, 'D' + ev.D, 'eis', ev.eis, 'streef', ev.streef, 'eisen', T.eisenlijst().eisen.length);
// tendersoorten los
for (const t of ['ict-saas', 'ict-zaak', 'ict-werkplek', 'ict-m365', 'ict-datacenter', 'ict-beheer', 'soc-ggd', 'ict-burgerzaken', 'ict-iam', 'ict-dms']) {
  const w = CS.matrixRegels.soorten[t], v = CS.matrix.voorstel({ tender: t, datasoorten: [] });
  console.log(t, JSON.stringify({ stap0: w.stap0, formeel: w.formeel, b: w.b, vt: w.vervangtijd_band, d: w.d, verzw: w.verzwaring, atlas: w.atlas }), '-> K' + v.K, 'D' + v.D, 'eis', v.eis, 'streef', v.streef);
}
// matrix tegenover terugval v3: alle tendersoorten x groepen, zonder gegevens
const groepen = ['gemeente', 'ministerie', 'provincie', 'waterschap', 'samenwerking', ''];
let n = 0, gelijk = 0, hoger = 0, lager = 0, geen = 0; const vb = [];
for (const t of CS.tendersoorten) for (const g of groepen) {
  const st = CS.nieuweState(); st.aankoop.tender = t.id; st.aankoop.organisatieGroep = g;
  const m = N.voorstel(st); const M = CS.matrix; CS.matrix = undefined; const f = N.voorstel(st); CS.matrix = M;
  n++; if (f.niveau == null) { geen++; continue; }
  if (f.niveau === m.niveau) gelijk++; else { if (f.niveau > m.niveau) hoger++; else lager++; if (vb.length < 12 && g === 'gemeente') vb.push(`${t.id}: matrix eis ${m.niveau}/streef ${m.streef}, terugval ${f.niveau} (eis v3 ${f.uitkomst.eisniveau})`); }
}
console.log({ gevallen: n, terugval_zonder_voorstel: geen, gelijk, terugval_hoger: hoger, terugval_lager: lager }); console.log(vb.join('\n'));
console.log('aantal soorten in kalibratie v3:', Object.keys(CS.sealformuleRegels.kalibratie.per_tendersoort).length, 'in matrix:', Object.keys(CS.matrixRegels.soorten).length, 'tendersoorten.js:', CS.tendersoorten.length);
```

### `casussen-python.py`

```python
# Casussen en documentvoorbeelden volgens matrix.py en bereken.py. python casussen-python.py <repo>
import sys, yaml
from pathlib import Path
REPO = Path(sys.argv[1]); sys.path.insert(0, str(REPO / "seal-formule"))
import matrix, bereken
ks = yaml.safe_load((REPO / "seal-formule/kd-per-soort.yaml").read_text(encoding="utf-8"))
dgs = ks["d_per_gegevenssoort"]
def soort(t, extra=()):
    w = ks["soorten"][t]
    k = matrix.k_uit_toets(w["stap0"], {"B3": w["b"], "B4": w["b"], "B7": w["b"]}, w["vervangtijd_band"], w["formeel"])
    d = max([w["d"]] + [dgs[x] for x in extra])
    s = matrix.seal(k, d, w["atlas"], 1, None, w["verzwaring"], w["vervangtijd_band"])
    return f"K{k} D{d} eis {s['eis']} streef {s['streef']}"
print("== 1. bereken.MATRIX gelijk aan matrix-k-d.yaml:", bereken.MATRIX == matrix.REGELS["matrix"])
y = yaml.safe_load((REPO / "seal-formule/seal-formule.yaml").read_text(encoding="utf-8"))
cel = {int(k[1]): {int(d[1]): v for d, v in r.items()} for k, r in y["matrix"]["cellen"].items()}
print("   seal-formule.yaml matrix.cellen gelijk aan matrix-k-d.yaml:", cel == matrix.REGELS["matrix"],
      [(k, d, cel[k][d], matrix.REGELS["matrix"][k][d]) for k in cel for d in cel[k] if cel[k][d] != matrix.REGELS["matrix"][k][d]])
print("== 2. casussen (contracten/regels/casussen.yaml) met de tendersoort en datasoorten van de casus")
cas = yaml.safe_load((REPO / "contracten/regels/casussen.yaml").read_text(encoding="utf-8"))
VELD = {"bsn": "identificatienummer", "gezondheid": "bijzonder", "strafrecht": "bijzonder"}
for naam, c in cas.items():
    ts = c["tendersoort"] if isinstance(c["tendersoort"], list) else [c["tendersoort"]]
    ds = list(c["scope"].get("datasoorten") or [])
    velden = [VELD[v] for v in c["scope"].get("veldgroepen") or [] if v in VELD]
    for t in ts:
        print(f"   {naam}: beweerd {c['niveau']} | {t} + datasoorten {ds}: {soort(t, ds)} | + veldgroepen {velden}: {soort(t, ds + velden)}")
print("== 3. applicatiefamilies (matrix.familie)")
for n in matrix.FAMILIES["families"]:
    r = matrix.familie(n); print(f"   {n}: K{r['K']} D{r['D']} atlas {r['atlas']} eis {r['eis']} streef {r['streef']} {r['meldingen']}")
print("== 4. voorbeelden in seal-formule.yaml (formule v3) nu, naast de tabel in het rapport v3")
for v in y["voorbeelden"] if "voorbeelden" in y else []:
    pass
import re
vb = [x for k in y for x in (y[k] if isinstance(y[k], list) else []) if isinstance(x, dict) and "verwacht_streef" in x]
for x in vb:
    arg = {k: x[k] for k in ("taak", "bereik", "tijd", "vervangtijd", "gegevens", "ondergrens", "wettelijk_minimum", "scope", "bondgenoot", "bondgenoot_verdrag", "wettelijk_bron") if k in x}
    try:
        u = bereken.bereken(**arg); m = bereken.matrix_klasse(u)
        print(f"   {x['naam']}: verwacht streef {x['verwacht_streef']} eis {x['verwacht_eis']} | bereken: streef {u['streefniveau']} eis {u['eisniveau']} | matrix_klasse {m['K']} {m['D']} eis {m['eis_volgens_matrix']}")
    except Exception as e:
        print(f"   {x['naam']}: FOUT {e}")
print("== 5. losse soorten:", {t: soort(t) for t in ("ict-zaak", "ict-saas", "ict-gis", "ict-web", "fac-catering", "ict-datacenter", "ict-beheer", "ict-werkplek", "ict-m365", "soc-ggd")})
print("   ict-zaak + persoonsgegevens:", soort("ict-zaak", ["persoonsgegevens"]), "| + identificatienummer:", soort("ict-zaak", ["identificatienummer"]))
print("   verdeling eis over 107 soorten (zonder extra gegevens):", {e: sum(1 for t in ks['soorten'] if soort(t).split()[3] == str(e)) for e in (2, 3, 4)},
      "K:", {k: sum(1 for t in ks['soorten'] if soort(t).startswith(f'K{k}')) for k in (1, 2, 3, 4)})
```

### `casussen-pr42.mjs`

```js
// De casussen van PR 42 met een kd-blok, door matrix-kd.js van PR 42. node casussen-pr42.mjs <werkmap>
import fs from 'node:fs'; import path from 'node:path';
const werk = process.argv[2]; const P = await import(path.join(werk, 'pr42/src/matrix-kd.mjs'));
for (const f of fs.readdirSync(path.join(werk, 'pr42/casussen'))) {
  const c = JSON.parse(fs.readFileSync(path.join(werk, 'pr42/casussen', f), 'utf8'));
  if (!c.kd) { console.log(f, '| veld seal:', c.seal, '| geen kd'); continue; }
  const l = P.leesKd(c.kd); const { herkomst, toelichting, ...inv } = l.kd; const u = P.sealUitMatrix(inv);
  console.log(f, '| veld seal:', c.seal, '| matrix:', u.K, u.D, 'eis', u.eis, 'streef', u.streef, u.meldingen.join(','), '| regels:', u.regels.map((r) => r.id).join(' '));
}
```

### `proef-herstel.cjs`

```js
// Proef in het geheugen (wijzigt geen bestand): wat geeft de wizard als de casus anders is ingevuld? node proef-herstel.cjs <repo>
const path = require('path'); const repo = process.argv[2]; global.window = global;
['organisaties', 'catalogus-algemeen', 'catalogus-gemeente', 'catalogus-rijk', 'regels', 'combinatieregels', 'indeling', 'tendersoorten', 'tenderinvoer', 'vertaler',
  'sjabloon-teksten', 'sjabloon', 'selectieregels', 'selectie', 'sealformule-regels', 'sealformule', 'herkenning', 'matrix-regels', 'matrix', 'niveau', 'ons-systeem', 'casussen', 'app', 'geheugen', 'schermen-a', 'schermen-b'].forEach((f) => require(path.join(repo, 'sites/wizard/js', f + '.js')));
const CS = globalThis.CS, N = CS.niveau;
function draai(naam, c) { const st = CS.nieuweState(); CS.laadCasus(st, c); const v = N.zorg(st); N.bevestig(st); console.log(naam, '-> K' + v.K, 'D' + v.D, 'eis', v.niveau, 'streef', v.streef, 'eisen', N.selecteer(st).gekozen.length); }
const kopie = (id) => JSON.parse(JSON.stringify(CS.casussen.find((x) => x.id === id)));
let c = kopie('standaardsoftware'); c.tender = 'ict-werkplek'; draai('standaardsoftware met tender ict-werkplek', c);
c = kopie('forensisch'); c.selectie = { niveau: 3, tender: ['soc-ggd', 'ict-saas'], scope: ['saas'], applicaties: 1, organisaties: 5, veldgroepen: ['gezondheid', 'strafrecht', 'bsn', 'naam', 'geboortedatum'], datasoorten: ['bijzonder'] }; draai('forensisch met selectie-blok uit casussen.yaml', c);
c = kopie('bag'); c.kolommen = c.kolommen.filter((k) => !['huisnummer', 'postcode', 'woonplaats', 'straatnaam', 'nummeraanduiding'].includes(k)); draai('bag zonder adreskolommen', c);
c = kopie('bag'); c.kolommen = []; draai('bag zonder kolommen', c);
const f = Object.entries(CS.matrixRegels.soorten).filter(([, w]) => w.formeel); console.log('formeel kritiek:', f.map(([t, w]) => `${t} b${w.b} vt${w.vervangtijd_band} -> K${CS.matrix.kUitToets(w.stap0, { B3: w.b }, w.vervangtijd_band, true)}`).join('; '));
console.log('formeel kritiek, b=1: vt0..4 ->', [0, 1, 2, 3, 4].map((vt) => 'K' + CS.matrix.kUitToets('kritiek', { B3: 1 }, vt, true)).join(' '));
console.log('atlas ingevuld bij soorten:', Object.values(CS.matrixRegels.soorten).filter((w) => w.atlas).length, '| verzwaring:', Object.entries(CS.matrixRegels.soorten).filter(([, w]) => w.verzwaring).map(([t]) => t).join(', '));
```

### `rand.py`

```python
# Randgevallen (ongeldige of vreemde invoer) volgens matrix.py. python rand.py <repo>
import sys; from pathlib import Path
sys.path.insert(0, str(Path(sys.argv[1]) / "seal-formule")); import matrix
N = {f"V{i}": "nee" for i in range(1, 9)}
def p(naam, f):
    try: print(naam, "->", f())
    except Exception as e: print(naam, "-> FOUT")
p("K vt=True", lambda: matrix.k_uit_toets("kern", {"B3": 3}, True))
p("K vt='2'", lambda: matrix.k_uit_toets("kern", {"B3": 3}, "2"))
p("K vt=2.0", lambda: matrix.k_uit_toets("kern", {"B3": 3}, 2.0))
p("K b='3'", lambda: matrix.k_uit_toets("kern", {"B3": "3"}, 2))
p("K b=3.0", lambda: matrix.k_uit_toets("kern", {"B3": 3.0}, 2))
p("K stap0=' Kern '", lambda: matrix.k_uit_toets(" Kern ", {"B3": 3}, 2))
p("K alleen B2", lambda: matrix.k_uit_toets("kern", {"B2": 5}, 2))
p("D bsn=-1", lambda: matrix.d_uit_toets(N, bsn_aantal=-1))
p("D V9=ja", lambda: matrix.d_uit_toets(dict(N, V9="ja")))
p("D V1='Ja'", lambda: matrix.d_uit_toets(dict(N, V1="Ja")))
p("S wet=5", lambda: matrix.seal(2, 2, wettelijk_minimum=5)["eis"])
p("S wet=0", lambda: matrix.seal(2, 2, wettelijk_minimum=0)["eis"])
p("S K='2'", lambda: matrix.seal("2", 2)["eis"])
p("S atlas='b'", lambda: matrix.seal(2, 2, "b")["eis"])
p("S integriteit=0", lambda: matrix.seal(2, 2, integriteit_max=0)["eis"])
p("S vt=9", lambda: matrix.seal(2, 3, vervangtijd_band=9)["streef"])
```

### `rand.mjs`

```js
// Dezelfde randgevallen voor de site en PR 42. node rand.mjs <repo> <werkmap>
import { createRequire } from 'node:module'; import path from 'node:path';
const [repo, werk] = process.argv.slice(2); const require = createRequire(import.meta.url);
['matrix-regels', 'matrix'].forEach((f) => require(path.join(repo, 'sites/wizard/js', f + '.js')));
const M = globalThis.CS.matrix, P = await import(path.join(werk, 'pr42/src/matrix-kd.mjs'));
const N = {}; for (let i = 1; i <= 8; i++) N['V' + i] = 'nee';
const p = (naam, f, g) => { const r = (h) => { try { return String(h()); } catch (e) { return 'FOUT'; } }; console.log(naam, '-> site', r(f), '| pr42', r(g)); };
p('K vt=True', () => M.kUitToets('kern', { B3: 3 }, true), () => P.kKlasse('kern', { B3: 3 }, true).klasse);
p("K vt='2'", () => M.kUitToets('kern', { B3: 3 }, '2'), () => P.kKlasse('kern', { B3: 3 }, '2').klasse);
p('K vt=2.0', () => M.kUitToets('kern', { B3: 3 }, 2.0), () => P.kKlasse('kern', { B3: 3 }, 2.0).klasse);
p("K b='3'", () => M.kUitToets('kern', { B3: '3' }, 2), () => P.kKlasse('kern', { B3: '3' }, 2).klasse);
p('K b=3.0', () => M.kUitToets('kern', { B3: 3.0 }, 2), () => P.kKlasse('kern', { B3: 3.0 }, 2).klasse);
p("K stap0=' Kern '", () => M.kUitToets(' Kern ', { B3: 3 }, 2), () => P.kKlasse(' Kern ', { B3: 3 }, 2).klasse);
p('K alleen B2', () => M.kUitToets('kern', { B2: 5 }, 2), () => P.kKlasse('kern', { B2: 5 }, 2).klasse);
p('D bsn=-1', () => M.dUitToets(N, { bsn_aantal: -1 }), () => P.dKlasse(N, { bsnAantal: -1 }).klasse);
p('D V9=ja', () => M.dUitToets({ ...N, V9: 'ja' }), () => P.dKlasse({ ...N, V9: 'ja' }).klasse);
p("D V1='Ja'", () => M.dUitToets({ ...N, V1: 'Ja' }), () => P.dKlasse({ ...N, V1: 'Ja' }).klasse);
p('S wet=5', () => M.seal(2, 2, { wettelijk_minimum: 5 }).eis, () => P.sealVanKD(2, 2, { wettelijkMinimum: 5 }).eis);
p('S wet=0', () => M.seal(2, 2, { wettelijk_minimum: 0 }).eis, () => P.sealVanKD(2, 2, { wettelijkMinimum: 0 }).eis);
p("S K='2'", () => M.seal('2', 2).eis, () => P.sealVanKD('2', 2).eis);
p("S atlas='b'", () => M.seal(2, 2, { atlas_profiel: 'b' }).eis, () => P.sealVanKD(2, 2, { atlas: 'b' }).eis);
p('S integriteit=0', () => M.seal(2, 2, { integriteit_max: 0 }).eis, () => P.sealVanKD(2, 2, { integriteit: 0 }).eis);
p('S vt=9', () => M.seal(2, 3, { vervangtijd_band: 9 }).streef, () => P.sealVanKD(2, 3, { vervangtijd: 9 }).streef);
```

