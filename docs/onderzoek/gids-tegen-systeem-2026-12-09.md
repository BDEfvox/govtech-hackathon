# Review: visuele gids tegenover Proeflab en systeemcode (9 dec 2026, avond)

> **Historisch.** Stand 9 december 2026. Paden en aantallen kunnen verouderd zijn: `sites/wizard/` is op 10 december 2026 verwijderd (zie [sites/README.md](../../sites/README.md)).

Gemaakt door een reviewer (alleen-lezen) op commit `75f4691` (= main). Regelnummers zonder pad verwijzen naar `docs/overview/index.html`.

**Vooraf: er zijn twee systemen.**
- **A, de live pijplijn:** `systeem/src/api.js:140` → `analyse.js:168` → `vngStroom` (de 59 VNG-eisen) + `sjabloonStroom` (de site-sjablonen), dan AI-verificatie, AI-extra, Metis, beoordeling, boom en PvE. De testpagina, `sites/wizard/js/ons-systeem.js` en de worker gebruiken deze route. A werkt **catalogus-eerst**.
- **B, de bronnen-eerst-bouwer:** `systeem/src/opbouw.js:303` `bouwUitBronnen` (14 `BRONREGELS`, BM25, chatmodel, citaatcontrole). Alleen scripts en tests roepen hem aan; **geen API-route**. Het Proeflab toont B.

Sinds 9 dec avond komt er een derde stroom bij: **meetbaar maken** (`systeem/ONTWERP-MEETBAAR.md`), bovenop Octavians selectie.

## 1. Samenvatting

1. De gids sluit slecht aan. Hij toont vooral A (catalogus-eerst, VNG-59) en een WET-pijplijn voor bouwtijd (b1–b7) die niet bestaat. Het Proeflab toont B. Geen van beide schermen noemt het andere.
2. Redeneerboom, Eisentrechter, het vak "Suggesties" en c4 "Catalogus × SEAL × FUNC" zijn catalogus-eerst. Dat had het team op 9 dec afgewezen.
3. "De inkoper levert één SEAL-niveau" staat op minstens 10 plekken in de gids. Dat staat ook in de code (`invoer.js:49`, `opbouw.js:80-84`) en in het Proeflab (`lab.js:339`). Een niveau per SOV-doel, bepaald met vaste regels, is op main nergens gebouwd.
4. In B kiest het model de soort van elke eis (knock-out, wens) en het aantal eisen. "Deterministische selectie" (807) en "regels kiezen knock-out/wens" (1396, 1811) kloppen voor B dus niet. Het Proeflab laat dat zelf zien: bij SEAL-2 zijn er 5 knock-outs, bij SEAL-4 maar 2.
5. "Weggelaten met reden" is de kern van boom, trechter en `FID` (808). Maar B laat geen eisen weg met een reden (`opbouw.js:460` `weggelaten: []`).
6. Veel "niet gebouwd" in de gids is achterhaald:
   - wel gebouwd: corpus, ophalen met sha256, ontleden, BM25, citaatcontrole, woordlijsten, boom, beoordeling en PvE-export;
   - omgekeerd zijn deze vakken zonder "later" niet gebouwd: regelkaarten, goedkeuren, ondergrenzen als eis, blokkeren, en de FUNC-velden publiek/Cbw/domein.
7. Aantallen en namen kloppen niet:
   - de gids noemt 5 bronnen; het corpus had er 17 (nu 18);
   - over `BRONREGELS` (14) zegt de gids niets;
   - de gids noemt glm-5.3 en glm-5.3-flash, maar de opname gebruikte deepseek-v4.1-flash-1017;
   - tokens en verbruik staan niet in de gids.
8. Eerdere aanbesteding als bron: de gids toont Hilversum niet als bron. A gebruikt de Hilversum-leidraad wél als bron (`bronverwijzing.js:64-65, 97`). Het Proeflab neemt SEAL-4 over uit Hilversum Eis 3, als invoer.

## 2. Tabel per vak

Afkortingen: KD = klopt deels, KN = klopt niet, NG = niet gebouwd maar niet als "later" gemarkeerd, GNG = gebouwd maar ontbreekt in de gids (of de gids zegt "niet gebouwd"), TEGEN = gids en Proeflab spreken elkaar tegen, CAT = catalogus-eerst, SEAL-1 = "inkoper levert één SEAL".

### Ons systeem (swimlane)

| vak/label | regel | bewering | wat de code doet | Proeflab | oordeel |
|---|---|---|---|---|---|
| `SEAL` | 1237–1239 | De inkoper levert het SEAL-niveau, één voor de hele oplossing; een LLM mag het niet bepalen | A en B nemen één niveau als invoer (`invoer.js:49`, `analyse.js:207`). B past het als minimum toe op alle 8 SOV's (`opbouw.js:80-84`). `sites/wizard/js/regels.js:157-200` bepaalt één niveau met een matrix van voorbeeldwaarden. Geen LLM | `#invoer` (Hilversum Eis 3); `lab.js:339` | Klopt met de code, maar **SEAL-1, achterhaald** |
| `FUNC` | 1240–1242 | Vaste velden plus publieksgericht, Cbw-scope en functioneel domein | `invoer.js` heeft geen veld voor publiek, Cbw of domein | `#invoer`: 14 velden | KD; die drie velden zijn NG (ook c1 1371, demolijst 1441) |
| `WET` | 1243–1246 | Gebouwd door de WET-pijplijn; een mens keurt elke regelkaart goed | `wet.js:79`: 13 handgeschreven regels. Geen kaarten, geen goedkeuring | `#invoer` | KD |
| `Wettelijke ondergrenzen` | 1259 | Worden toegevoegd zodra hun voorwaarde is vervuld | Alleen drempel, GIBIT en AVG 28, als informatie; worden geen eis. Toegankelijkheid ontbreekt | `#ontbreekt`: AVG 28 en 33 niet geciteerd | **KN** |
| `Proportionaliteit` | 1247 | Blokkeert, waarschuwt, stelt een motivering op | Alleen een vlag (`wet.js:268-290`); geen blokkade, geen motivering | – | KD |
| `Specificaties & gelijke behandeling` | 1253 | Woordlijsten, Metis, herformulering | Woordlijsten gebouwd (`wet.js:222-303`); Metis alleen in A; herformulering niet gebouwd | `#eis` stap 6 | KD |
| `AI: analyse …, verificatie door opsporing bronnen` | 1265–1269 | Vast corpus; zonder letterlijk citaat komt niets bij de ambtenaar; extra kandidaten buiten de catalogus | B: klopt. A: VNG-eisen zonder bron gaan door als `geen-bron-gevonden` | `#bronnen`, `#eis` | KD (CAT) |
| `Suggesties voor eisen …` | 1270–1274 | Twee stromen: catalogus + AI-extra | Dat is A. B heeft geen catalogus | `#idee` | **CAT, TEGEN** |
| `Redeneerboom` | 1275–1278 | Eerste niveau toont elke gecatalogiseerde eis | `boom.js:55` werkt op A. B heeft geen boom | `#eis` | KD |
| `Ambtenaar checkt …` | 1279–1282 | Gelogd; Metis sorteert | `beoordeling.js:123`, `api.js:166` (A) | geen beoordelingen in de opname | Klopt (A) |
| `Ambtenaar past het direct aan` | 1283–1285 | Aanpassen of opnieuw analyseren | `beoordeling.js`, `analyse.js:374` (A) | – | Klopt (A) |
| `PvE` | 1231–1236 | Export naar Word/Excel + JSON | `pve.js`: json, md, csv, doc (alleen A) | – | KD |
| b1 `Bronnen vinden` | 1292 | Niet gebouwd | `scripts/bouw-bronnen.mjs` heeft een vaste lijst | – | KN (achterhaald) |
| b2 `Bronregister` | 1302 | Aw, Bdto, Cbw, 2014/24/EU, AVG, Forum (SPARQL), Gids, cloudbeleid, GPA | Bdto, Cbb, 2014/24/EU en GPA ontbreken. Extra: CSF ×2, VNG, GIBIT, ARVODI, Data Act, DICTU, 4 aanbestedingen. Forum is een webpagina, geen SPARQL | `#bronnen` | KD |
| b3 `Ophalen (SHA-256)` | 1314 | Niet gebouwd | `bouw-bronnen.mjs:448` | – | **GNG** |
| b4 `Ontleden` | 1324 | Ongeveer 30 fragmenten met de hand geknipt | `pdftotext` → ±2.900 passages | – | **GNG** |
| b5 `Citaatcontrole` | 1338 | Exact na normalisatie (NFC) | `bronnen.js:224` (NFKC) | `#eis` stap 6 | Klopt |
| b5 `Zoekindex BM25 + embedding` | 1339 | Later | BM25 gebouwd; embedding niet | `#idee` stap 3 | **GNG** |
| b6 `Regelkaarten` | 1345–1349 | Ongeveer 15 handgeschreven kaarten | Niet gebouwd; het dichtst erbij komt `BRONREGELS` | `#bronnen` | **NG** |
| b7 `Goedkeuren` | 1356 | Regelset vN bevroren | Niet gebouwd | – | **NG** |
| c1 `SEAL-niveau + herkomst` | 1369 | Eén niveau | `sealHerkomst` | `#invoer` | **SEAL-1** |
| c2 `Drempel & regime` | 1377 | €140k/€216k; GIBIT of ARBIT/ARVODI | `wet.js:7-8`; ARBIT zelf niet in het corpus | `#invoer` | KD |
| c3 `Toevoegen` | 1386 | Verplichte eisen toegevoegd | Geen regel voegt een eis toe | `#ontbreekt` | **NG, TEGEN** |
| c4 `Catalogus × SEAL × FUNC` | 1396 | Deterministisch op VNG-59 | `regels-vng.js:89` (A) | – | **CAT, TEGEN** |
| c4 `AI-extra's uit zoekindex` | 1397 | Later | `ai/extra.js` (A); in B de hoofdroute | `#idee` stap 4 | **GNG** |
| c5 `Harde grens: blokkeren` | 1405 | Omzeteis > 3× wordt geblokkeerd | Alleen prompttekst | – | **NG** |
| c5 `Gids-voorschrift: motivering` | 1406 | LLM stelt motivering op | Niet gebouwd | – | **NG** |
| c6 `Woordlijsten` | 1414 | "Niet gebouwd" | Merk, of-gelijkwaardig, nationaliteit, kennis gebouwd | `#eis` stap 6 | **GNG** (deels) |
| c6 `Metis` | 1415 | Tweede signaal | Alleen in A | "nog niet in deze run" | Klopt (A), **TEGEN** |
| c7 `Suggesties met WET-labels` | 1422 | Kaarten, motivering, citaten | `eis.controles`; geen kaarten | `#eis` stap 6 | KD |
| Rollentabel: chatmodel | 1436 | glm-5.3 / glm-5.3-flash | Opname: deepseek-v4.1-flash-1017. In B kiest het model soort en aantal | Hero | KN |
| Rollentabel: Inkoper levert SEAL | 1438 | – | – | – | **SEAL-1** |
| `SYSCAP` | 1459 | Inkoper levert SEAL en FUNC; systeem levert WET | – | – | **SEAL-1** |
| Kop van de weergave | 1784 | Alles zonder "later" zien we op do 10 dec | Zie de NG-rijen | – | KN |

### Redeneerboom (regels 1808–1852)

- Wortel "Aanvraag: SaaS-zaaksysteem, BBN2", met chip "Inkoper levert" (1841): **CAT, SEAL-1**. Het is een mock op VNG-59.
- "Bronnen (5): 1 gecatalogiseerd" (1842): **KN, TEGEN**. Het corpus heeft 13 doorzoekbare normbronnen (nu 14 met DICTU).
- Stappen 1–2 "Bronnen / Kandidaten: alle eisen uit gecatalogiseerde bronnen": **CAT, TEGEN**. In B schrijft het model eisen uit passages.
- Stap 4 "Regels … elke weggelaten eis krijgt een reden": KN voor B (`weggelaten: []`).
- Stap 5 "De chat-LLM schrijft de uitleg; geen van beide beslist": **KN, TEGEN**. In B schrijft het model de eis en kiest het de soort.
- Somregel "5 bronnen → 59 kandidaten → …" (1852): **TEGEN**. In B is het 14 regels → 13 bronnen → 68 passages → 46/49 eisen.

### Eisentrechter, SEAL, Regels en Naslag

- **Eisentrechter (1039, 1042):** "Catalogus → binnen scope → geldt op niveau → knock-out" met de noot "de tool doet hetzelfde": **CAT, TEGEN**.
- **SEAL:**
  - "SEAL is input voor onze tool: stap 2 valt buiten de scope" (1142, 1148): **SEAL-1, achterhaald**.
  - "Meetbare criteria … met toets, bewijs en de sterkte daarvan" (1125): KD. Precies dit gat vult het meetbaar maken nu.
- **Regels:**
  - "Automatisch 'of gelijkwaardig' toevoegen" (721): KD; het is alleen een vlag.
  - "Genereer de motiveringen" (716): NG.
- **Naslag:**
  - Stap 02 "Alleen input" (626, 941): achterhaald.
  - De teambesluiten "per hele oplossing" (1191, 499): **SEAL-1**.
  - `FID` "deterministische selectie" en "uitgelegde uitsluitingen" (807–808): KN voor B.
  - `FLOW` "Catalogus", "Engine" (816–818): CAT.

### Aantallen en namen

| wat | gids | code | Proeflab |
|---|---|---|---|
| Bronregels | niet genoemd; "~15 regelkaarten" | `BRONREGELS` = 14 | 14 |
| Bronnen | 5 of "~10 WET-bronnen" | corpus 18 = 14 normbronnen + 4 aanbestedingen (sinds 9 dec avond, met DICTU) | 13 + 4 uitgesloten (opname van vóór DICTU) |
| WET-regels | 3 groepen | 13 (`wet.js`) | 13 |
| Model | glm-5.3, glm-5.3-flash | standaard glm-5.3, overschrijfbaar | deepseek-v4.1-flash-1017 |
| Verbruik | niets | per aanroep gemeten | SEAL-4: 14 aanroepen, 45.629 in / 14.710 uit, 4,96 Wh. SEAL-2: 14 aanroepen, 45.245 / 16.673, 5,62 Wh |

## 3. Gebouwd maar niet in de gids

- **De bronnen-eerst-bouwer:** 14 `BRONREGELS`, het label "regel van ons, geen bron", hoogstens 4 eisen per regel, `geenEis` met reden.
- **Uitsluiting van eerdere aanbestedingen als bron,** met een lekcontrole op prompts en citaten (`lab-data.js:130-167`).
- **WET als aanleiding om een bron te lezen:** AVG, Data Act en open standaarden.
- **Corpus en bouwscript:** pdftotext, sha256, BM25.
- **Verbruiksmeting en sporen** (prompt + ruw antwoord).
- **Opname en afspeelpagina.**
- **API met beoordeling, aanpassen, heranalyse en PvE-export.**
- **Echte redeneerboom** (`boom.js`).
- **Metis-signalen en AI-extra.**
- **WET-woordlijsten.**
- **SEAL-indeling met regels op de site** (`sites/wizard/js/regels.js`, `indeling.js`).
- **De gehoste worker.**

## 4. Gids en Proeflab spreken elkaar tegen

1. Catalogus tegenover bouwen uit bronnen.
2. Wie de soort (knock-out of wens) kiest: in de gids de regels, in het Proeflab het model.
3. Het aantal bronnen.
4. Het model.
5. Metis: in de gids zonder "later", in het Proeflab "nog niet in deze run".
6. Ondergrenzen: in de gids "toegevoegd", in het Proeflab "gezocht, niet vastgezet".
7. Weggelaten met reden: in de gids de kern, in het Proeflab afwezig.
8. Wat WET is: in de gids regelkaarten met goedkeuring, in het Proeflab vaste prompttekst.
9. Functionele eisen: het Proeflab zegt "nog niet gebouwd".
10. De stappenindeling verschilt; de stap "regels kiezen bronnen" ontbreekt in de gids.
11. Ze zijn het eens, maar allebei achterhaald: de inkoper vult één SEAL-niveau in.

## 5. Advies voor de samengevoegde pagina (van de reviewer)

- **Behouden en herbouwen op de echte run:**
  - de swimlane, met de vakken gelijk aan wat echt draait en een link per vak naar de afgespeelde stap;
  - de redeneerboom, als regels → bronnen → passages → voorstel → citaat → controles, met per stap wie besliste;
  - de SEAL-weergave: het kernprobleem en de tabel per SOV behouden, "SEAL is input" schrappen.
- **Behouden als context:** Aanbestedingsproces, Regels & vergrendelpunten en Naslag, bijgewerkt.
- **Weg, of naar de Naslag:** de Eisentrechter op VNG-59 ("zo doet de VNG het") en b1–b7 als ontwerpvoorstel.
- **Uit het Proeflab overnemen:** invoer met lekcontrole, verbruik, "wat ontbreekt" en de woordenlijst.
