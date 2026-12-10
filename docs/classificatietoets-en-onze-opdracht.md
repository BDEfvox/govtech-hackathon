# De classificatietoets en wat die voor onze opdracht betekent

> **Historisch.** Stand 9 december 2026. Paden en aantallen kunnen verouderd zijn: `sites/wizard/` en `sites/schermen/` zijn op 10 december 2026 verwijderd (zie [sites/README.md](../sites/README.md)). De [matrix K × D versie 2](../seal-formule/matrix-k-d.yaml) met vloer SEAL-2 vervangt formule v3 en de bibliotheek telt nu 147 eisen.

*Stand 9 december 2026, avond. Gelezen in de openbare starter-repo van GovTechNL, [`govtechnl/onegov3-inkooptafel`](https://github.com/govtechnl/onegov3-inkooptafel):*

- *[`docs/classification-model.md`](https://github.com/govtechnl/onegov3-inkooptafel/blob/main/docs/classification-model.md)*
- *`data/toets.yaml`*
- *`tooling/inkooptafel/toets.py`*
- *`tooling/inkooptafel/advies.py`*
- *`docs/sovereignty-levels.md`*
- *`docs/judging-criteria.md`*
- *`tooling/examples/`*

*De data en documentatie daar staan onder CC BY 4.0.*

## In het kort

- **De toets bepaalt geen SEAL-niveau.** De classificatietoets (beta, Gemeente Amsterdam) zegt per proces en per kritiek gegeven *hoe kritiek* en *hoe gevoelig* het is: proceskritikaliteit, en de scores B, I en V. Een SEAL-niveau volgt daar niet uit: "The SEAL level does not follow automatically from the BIV score".
- **De challenge vraagt de stappen erna.** Van toetsprofiel plus kennis van de dienst naar een SEAL-minimum per doel, met de wet als ondergrens. Daarna naar eisen en gunningscriteria in het PvE.
- **Stap 01 stond in de wizard.** `sites/wizard/js/indeling.js` met het blok `toets` in `regels.js` rekent een toetsprofiel uit: proceskritikaliteit, B, I en V volgens de rekenregels van de toets, plus het SVB-profiel. Het niveau komt daar uit een eigen voorbeeldmatrix van het team.
- **Formule v3 gebruikte dat profiel niet.** Het toenmalige voorstel in PR 16 bepaalde het niveau per doel met eigen schalen: taak, bereik, tijd, vervangtijd en gegevens. Het verving de officiële toets niet. De **vertaling van toetsprofiel naar formule-invoer** hieronder was een voorstel voor v3.
- **Het Meetbaar nam het niveau over uit de casus.** De [huidige versie](../systeem/src/meetbaar.js) kan het niveau ook uit K en D afleiden.
- **Voor ons deel zijn de B-antwoorden een directe bron.** B3 (hersteltijd in werkuren) en B7 (hersteltijd en dataverlies) zijn precies de meetwaarden die wij invullen: hersteltijd en herstelpunt. Ze horen als **document van de inkoper** in de bronnen, met de hoogste rang.
- **Het eindadvies van de toets valt samen met onze grootheden.** Voor "afhankelijkheid van een leverancier of platform" noemt de toets opslaglocatie, toegang, export, overdracht, herstel en exit. Dat zijn onze grootheden en Octavians exitclausules.
- **De jury toetst ook dingen buiten de toets.** Een demo op minstens twee casussen met verschillende scope (M1), bij voorkeur de aangeleverde casussen (S1). Regels die zonder de UI te lezen zijn (M4). Geen taalmodel dat classificeert of selecteert (X1).

## 1. Wat de toets is

De toets loopt in vijf stappen van breed naar gericht:

| Stap | Naam | Uitkomst |
|---|---|---|
| 0 | Proces en dienst | Afgebakend proces, proceseigenaar, **proceskritikaliteit**, voorlopige **BIV** van het proces |
| 1 | Activiteiten | Activiteiten A1, A2, … in de volgorde van het werk |
| 2 | Kritieke data | Kritieke gegevenssets D1, D2, … en kritieke data-elementen D1.1, … |
| 3 | Bron en taken | Per kritieke set: officiële bron, systemen, verantwoordelijke teams |
| 4 | BIV en afspraken | Per kritiek data-element B, I en V, en afspraken over beheer, kwaliteit en **leveranciers** |

Alleen kritieke data gaat door naar stap 4. Zo richten de leverancierseisen zich op de gegevens met het hoogste risico.

### Bouwstenen

- **Proceskritikaliteit** heeft vier waarden:
  - **kritiek**: formeel aangewezen, of ernstige gevolgen na 72 uur uitval zonder betrouwbare noodoplossing;
  - **kern**: een belangrijke taak waarvan uitval tijdelijk op te vangen is;
  - **ondersteunend**;
  - **onbekend**: laten uitzoeken.

  Of iets kern of ondersteunend is, beslist de proceseigenaar; daar is geen regel voor.
- **B (beschikbaarheid)**: zeven vragen, B1 tot en met B7, elk met een score van 1 tot 5. Hoe korter de toegestane uitval, hoe hoger de score.
- **I (integriteit)**: zeven vragen, I1 tot en met I7, elk met een score van 1 tot 5.
- **V (vertrouwelijkheid)**: acht ja/nee-vragen, V1 tot en met V8, met beslisregels die **openbaar**, **vertrouwelijk** of **geheim** opleveren.
- **Leveranciersafhankelijk**: ja of nee, uit het voorbeeld en het assessment-schema.

### Rekenregels die in code moeten kloppen

- Voor B en I geldt de **hoogste** score. Nooit optellen en nooit middelen.
- B, I en V blijven **aparte** classificaties.
- Persoonsgegevens zijn in beginsel minstens vertrouwelijk, maar niet automatisch het hoogste niveau.
- "Weet ik niet" betekent uitzoeken, niet gokken.
- De uitkomst van stap 0 is context voor stap 4; je neemt hem niet zomaar over.
- `toets.yaml` pas je niet stil aan. Bij kritiek open je een issue of zeg je het in de pitch.

De referentiecode `toets.py` doet dit al in Python. `advies.py` laat zien hoe regels van de vorm "*als* profiel X, *dan* SEAL-minimum per doel en eisen met bron" worden toegepast; het hoogste niveau per doel wint.

## 2. Waar de toets in onze keten zit

| Stap van de challenge | Wie bij ons | Stand op 9 december |
|---|---|---|
| 01 Classificeren (toets) | Octavian, site | **In de wizard.** `CS.indeling.profiel` geeft proceskritikaliteit, B, I, V en het SVB-profiel. Het hoogste B en I telt, V volgt de beslisregels van de toets, en "onbekend" betekent uitzoeken. B en I komen uit voorstellen per soort gegevens, niet uit de vragen B1 tot en met B7. De V-antwoorden per soort gegevens zijn een eigen vertaling van het team. Het Meetbaar neemt het niveau nog over uit de casus, als "aanname casus". |
| 02 SEAL per doel | Octavian, formule v3 | Toen een voorstel in PR 16, met eigen schalen. Inmiddels vervangen door de eigen matrix K × D. |
| 03 Gerichte eisenset | Octavian, `selecteer.py` | In de toenmalige Proef-selectie vielen 46 van de 119 clausules in de set. De afvallers kregen een regel en reden. |
| Meetbaar maken | wij, `meetbaar.js` met Metis | Op main: waarden met citaat, zekerheid volgens regel en een Metis-kans per waarde. Metis per clausule is in aanbouw. |
| PvE | wij, `meetbaar-pve.js` | Op main: JSON, CSV en Markdown. |

## 3. Wat er moet gebeuren

### A. Het toetsprofiel van de site meesturen naar het Meetbaar (Octavian en wij)

- De site rekent het profiel al uit (`CS.indeling.profiel`). We bouwen dat niet opnieuw.
- **Wat de site meestuurt.** De site stuurt het profiel mee in `POST /api/meetbaar`: proceskritikaliteit, b, i, v, svbProfiel, niveau en redenen, plus `leveranciersafhankelijk`.
- **Wat het Meetbaar ermee doet.** Het Meetbaar bewaart dat als **herkomst van het niveau** en toont het in de redeneerboom. Zo ziet de ambtenaar waar SEAL-n vandaan komt.
- **Een casus zonder site.** Zo'n casus, zoals de demo, krijgt een blok `toets` in de vorm van het assessment-schema van GovTechNL (`tooling/examples/assessment-example.yaml`). Het profiel volgt dan dezelfde rekenregels.
- **Een test zet de uitkomst vast.** Die test controleert dat site en kern op hetzelfde voorbeeld hetzelfde profiel geven.
- **Geen taalmodel vult de toets in of leidt het profiel af** (X1). Metis ook niet.

### B. Oud voorstel voor vertaling van toetsprofiel naar formule v3 (Octavian, met ons)

Voor formule v3 stelden we de vertaling hieronder voor. Die was nog niet afgestemd met Octavian. De actieve demo gebruikt de eigen matrix K × D versie 2.

| Toets | Formule v3 | Voorstel | Open punt |
|---|---|---|---|
| Proceskritikaliteit kritiek | taak | taak 3; taak 4 alleen bij een vitaal proces (NCTV), zoals de formule al eist | Formeel kritiek is iets anders dan vitaal |
| Proceskritikaliteit kern | taak | taak 2, of taak 3 bij een wettelijke termijn | De formule vraagt naar wettelijke termijnen; de toets niet |
| Proceskritikaliteit ondersteunend | taak | taak 1 | Geen |
| Proceskritikaliteit onbekend of "beoordeling-nodig" | taak | De formule rekent niet door en vraagt om uitzoeken | "Niet gokken" uit de toets |
| B-score (1 tot 5) | tijd (0 tot 4) | uren (B=5) → tijd 4; dagdeel (4) → tijd 3; week (3) → tijd 1; meer dan een week (2) of meer dan twee weken (1) → tijd 0 | De toets kent geen band "tot drie dagen" (formule tijd 2). Kies expliciet. |
| V openbaar | gegevens | gegevens 0, of 1 bij interne gegevens zonder persoonsgegevens | Openbaar zegt niets over intern |
| V vertrouwelijk | gegevens | gegevens 2; gegevens 3 bij bijzondere of strafrechtelijke gegevens (art. 9 of 10 AVG) | Daarvoor is een extra vraag nodig; de toets onderscheidt dat niet |
| V geheim | gegevens | gegevens 3; gegevens 4 alleen bij staatsgeheim met een rubriceringsbesluit | Geheim op grond van art. 87 Gemeentewet is geen staatsgeheim |
| I-score | (geen factor) | I telt niet mee in formule v3. Leg dat uit, of laat I meewegen op SOV-7. | Een keuze die we moeten benoemen |
| Leveranciersafhankelijk | scope en vervangtijd | De toets geeft alleen ja of nee. De scopevragen van de formule (host, toegang, licentie) en de vervangtijd blijven extra vragen over de dienst. | Dit is "beyond BIV" uit de toets |

**Tests om vast te zetten**, zoals `docs/sovereignty-levels.md` voorstelt:
- Een hogere V geeft nooit een lager niveau op SOV-3.
- Een hogere B geeft nooit een lager niveau op SOV-4.
- B en I worden nooit gemiddeld.
- "Onbekend" geeft nooit stil een getal.

**Bonus C4 van de jury** is een vertaling van de toets naar de DACC-matrix (K1–K4 × D1–D4). De DACC-matrix is niet openbaar. De demo gebruikt onze [eigen openbare matrix K × D](../seal-formule/matrix-k-d.yaml).

### C. B-antwoorden als bron voor onze meetwaarden (wij)

De B-vragen geven de inkoper zelf een norm:

| Toetsvraag | Antwoordbanden | Onze grootheid |
|---|---|---|
| B3 Dienstverlening / hersteltijd | max-4-werkuren, 8-werkuren, 16-werkuren, 40-werkuren, meer-dan-40-werkuren | `hersteltijd` |
| B7 Herstel / dataverlies (RTO/RPO) | minder-dan-4-uur, tot-8-uur, 8-tot-24-uur, meer-dan-24-uur, meer-dan-een-week | `hersteltijd` en `herstelpunt` |

- **Gebouwd (9 dec):** `systeem/src/toets-b.js`, het veld `casus.toets`, en de uitvoer `toetsantwoorden`. De site vraagt B3 en B7 nog niet (`systeem/KOPPELING-SITE.md`).
- **Vaste regel:** de waarde is de grens van de gekozen band, namelijk de langste duur die de inkoper nog accepteert. Bijvoorbeeld "tot-8-uur" wordt "8 uur", "16-werkuren" wordt "16 werkuren" en "8-tot-24-uur" wordt "24 uur". Een open band zonder bovengrens geeft geen waarde: de inkoper moet zelf een grens noemen.
- **Per grootheid hoogstens één kandidaat uit de toets:** B7 gaat voor B3. Werkuren rekent het systeem niet om in uren.
- **Rang en zekerheid:** de bron heet "toetsantwoord van de inkoper". Ze krijgt soort `inkoper` (rang 1 in de bronvolgorde, zekerheid 80) met als citaat de vraag plus het gekozen antwoord.
- **Metis** beoordeelt daarna gewoon of de waarde bij de open plek past.
- De GIBIT-waarde "16 werkuren" die we nu als alternatief tonen, is precies een B3-band.
- Beschikbaarheid in procenten volgt **niet** uit de toets. Daar blijven het BIA-document en de normen de bron.
- In een echte aanbesteding is dit iets wat de opdrachtgever zelf aanreikt, in plaats van een document dat wij opstellen. In de demo houdt het zaaksysteem zijn BIA-document; bij BAG Purmerend zijn de antwoorden voorbeelden van het team.
- **Daarvoor moet de site B3 en B7 vragen.** De site leidt B nu af uit voorstellen per soort gegevens en stelt de vragen B1 tot en met B7 niet. Dat is een verzoek aan Octavian: vraag minstens B3 en B7 letterlijk, en stuur de antwoorden mee. Voor de demo kan de casus de antwoorden zelf bevatten.

### D. "Afhankelijk van een leverancier" koppelen aan grootheden en clausules (wij)

Het advies uit de toets bij leveranciersafhankelijkheid koppelen we zo:

| Uit de toets | Bij ons |
|---|---|
| Opslaglocatie | Octavians `locatie-2`, `bijlage-d` |
| Toegang | `personeel`, `buitenlandse-bevelen`, `verzoeken` |
| Export | grootheid `exporttermijn`, `exit-portabiliteit` |
| Overdracht | grootheid `overdrachtstermijn`, `dataoverdracht`, `ict-exit-data-act` |
| Herstel | grootheden `hersteltijd`, `herstelpunt`, `backup` |
| Exit | `bijlage-f` (exitplan), `beeindiging-2`, grootheid `vernietigingstermijn` |

Met `leveranciersafhankelijk: ja` moeten deze clausules in de selectie zitten. Ontbreekt er een, dan meldt de dekking dat met een reden, net als bij wettelijke plichten. Dit is een regel voor Octavians selectie of voor onze dekkingscontrole; dat stemmen we af.

### E. Regels leesbaar zonder de UI (Octavian en wij; M4 en S5)

- **Formaat van GovTechNL:** `data/schemas/rules.schema.json`, met per regel `when`, `sovereignty`, `rationale` en `requirements`, elk met een `source`. Teams leggen hun regels onder `submissions/<teamnaam>/`.
- **Onze regels staan al in data en code:** `selecteer.py` met R-NIVEAU tot en met R-VOORWAARDE, `MEETREGELS`, `BEWIJSREGELS`, de zekerheidstabel en de Metis-drempels.
- **Het eenvoudigste:** een export in hun formaat, plus een README die naar onze regelbestanden wijst. Zo kan de jury zonder UI lezen wat beslist.

### F. Demo op de aangeleverde casussen (iedereen; M1 en S1)

- **M1** vraagt een werkend hulpmiddel op minstens **twee casussen met verschillende scope**, waarbij de sets verschillen waar de scope verschilt.
- **S1** vraagt de aangeleverde casussen in `cases/`: BAG Purmerend, HENT Amsterdam, standaardprogrammatuur GGD Hollands Noorden en GGD forensische geneeskunde.
- **De eerste opname van het Meetbaar** gebruikte een verzonnen casus (zaaksysteem, Voorbeeldstad).
- **Stand 9 dec:** casus en selectie van BAG Purmerend stonden klaar (`systeem/casussen/bag-purmerend.json`, `systeem/data/selectie-bag-purmerend.json`): SEAL-2, 46 clausules en 73 afvallers uit de toenmalige bibliotheek van 119, met voorbeeld-toetsantwoorden van het team op B3 en B7. Er zit geen eigen aanbestedingsdocument in het corpus. De live-opname staat erbij (opname 4, `systeem/ui/proef/meetbaar-bag-purmerend.json`): andere clausules (8 alleen hier, 8 alleen bij het zaaksysteem, elk met de regel waardoor ze in de andere casus afviel), andere waarden (hersteltijd en herstelpunt "24 uur" uit B7) en 11 "mogelijk gemist" bij de afvallers, waaronder terugmelden bij een basisregistratie.
- **Toenmalig advies:** neem een aangeleverde casus op met een andere scope. BAG Purmerend staat in opname 4. Een casus in het corpus mag geen bron voor zichzelf zijn. De [actieve demo](../sites/demo/tests/test_voorbeelden.js) kiest voor BAG 74 eisen op SEAL-2.

### G. Metis per clausule (wij, gebouwd)

Per gekozen clausule geeft Metis een kans op vier vragen:
- **toetsbaar**: past bij het "meetbaar maken" uit de challenge.
- **maas**: past bij "zonder mazen".
- **uitsluiting op herkomst**: past bij **X2**, eisen die leveranciers zonder proportionele motivering uitsluiten.
- **relevant voor deze opdracht**: een tweede blik op de vaste selectie.

Metis classificeert niet en selecteert niet. Het zet alleen vlaggen voor de ambtenaar. Omdat Metis-aanroepen bijna niets kosten, krijgen ook de **afgevallen** clausules een relevantiekans. Acht Metis een afgevallen clausule wél relevant, dan is dat een signaal om de regel te bespreken. De regel blijft beslissen.

In de opname van het zaaksysteem (9 dec):
- **Per gekozen clausule:** 46 aanroepen, 18 clausules gevlagd (4 niet toetsbaar, 10 maas, 5 uitsluiting, 3 mogelijk niet relevant).
- **Per afgevallen clausule:** 42 aanroepen (R-TENDER en R-OMVANG; de 31 R-NIVEAU-varianten slaan we over). Zes daarvan zijn "mogelijk gemist" bij een drempel van 0,6, zoals `ict-leverancier-supply` en `ketenafhankelijkheid-laag`.
- Alles staat op de pagina "Proef: zaaksysteem", tab "Clausules volgens Metis" en bij de selectie in het Overzicht.

## 4. Ontwerpkeuzes die we expliciet moeten maken

Dit zijn de vier keuzes die het document van GovTechNL noemt, met ons voorstel.

| Keuze | Voorstel |
|---|---|
| **Proces of data-element?** Wat stuurt de leverancierseisen? | Het **hoogste** over de kritieke data-elementen die de dienst verwerkt, met het proces als context. Dat volgt de max-regel van de toets. Leg vast welk element de doorslag gaf. |
| **Kern of ondersteunend** | Het oordeel van de proceseigenaar, als invoer met naam. Onze code beslist dit nooit. |
| **Wat is "hoog"?** | Een expliciete drempel in het regelbestand, zoals B ≥ 4 voor "hoge beschikbaarheid", met een test. Nooit stil in code. |
| **Meer dan BIV** | Vragen over de dienst: host, toegang, licentie, vervangtijd, jurisdictie en exit. De formule heeft die al deels. Deze komen er bovenop, niet in plaats van de toets. |

## 5. Wat niet mag

- Een taalmodel dat de toets invult, het profiel afleidt, het SEAL-niveau bepaalt of selecteert (X1). Metis geeft alleen signalen op teksten en waarden.
- B of I optellen of middelen.
- "Weet ik niet" omzetten in een getal.
- `toets.yaml` aanpassen. Kritiek gaat via een issue of de pitch.
- Alles hoog labelen ("autonomy washing", X4).
- Bij elk niveau alle eisen tonen (X3).

## 6. Correctie: het SVB-materiaal is openbaar

In de briefing en de audit stond dat het ATLAS-materiaal van de SVB alleen via Alkemio is gedeeld en niet in onze repo hoort. Dat klopt niet.

- De openbare starter-repo van GovTechNL bevat `resources/svb/`, met ATLAS v0.7, de handreikingen en de checklists, en `data/svb-maatregelen.yaml` met 113 maatregelen.
- Dat materiaal is "contributed by the SVB for OneGov #3" en staat onder CC BY 4.0.
- Alleen de **Kadernota bestuurlijke bandbreedtes** is uitsluitend op Alkemio gedeeld.
- Octavians kopie in `contracten/generator/bron/` mag dus blijven, met bronvermelding. `BRON.md` doet dat al.
- Ook de casussen in `cases/` en de classificatietoets zelf zijn openbaar.

## Bronnen

- GovTechNL, `onegov3-inkooptafel`:
  - `docs/classification-model.md`
  - `data/toets.yaml`
  - `tooling/inkooptafel/toets.py` en `advies.py`
  - `tooling/examples/assessment-example.yaml` en `example-rules.yaml`
  - `docs/sovereignty-levels.md`
  - `docs/judging-criteria.md`
  - `resources/svb/README.md`
  - `LICENSE-DATA` (CC BY 4.0)
- Octavian, PR 16 (`claude/project-thread-a6s3xh`): `seal-formule/seal-formule.yaml` en `rapport-v3.md`.
- Ons systeem: `systeem/ONTWERP-MEETBAAR.md` en `systeem/src/meetbaar-metis.js`.
