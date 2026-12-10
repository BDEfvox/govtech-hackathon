# Workflow: van productvraag naar contractsjabloon

Uitleg van de workflow zoals Octavian die op 9 december 2026 schetste. Dit document beschrijft het proces; de matrix K1–K4 × D1–D4 die er een SEAL-niveau van maakt staat hieronder kort en volledig in [`seal-formule/MATRIX-K-D.md`](../../seal-formule/MATRIX-K-D.md) (regels: `seal-formule/matrix-k-d.yaml`). Bijgewerkt 10 december 2026 naar matrix v2, toetsvragen in stap 1 en de derde laag V.

**Grondprincipe:** een taalmodel stelt alleen voor. Vaste regels bepalen het voorgestelde SEAL-niveau, de classificatie en de vaste selectie. Een ambtenaar of jurist beslist.

## Schema

![Workflow-schema](workflow-schema.png)

Volledig schema met matrix, voorrang en parallelle stappen: [workflow-schema.png](workflow-schema.png) (bron: [workflow-schema.html](workflow-schema.html)). Het schema noemt nog een Metis-kans bij de ambtenaar en printen "zodra elke eis rechtmatig is". Waar schema en tekst verschillen, geldt de tekst.

```mermaid
flowchart TD
    A[Ambtenaar wil een product] --> B[Stap 1: tendersoort + context<br/>toetsvragen niet verplicht]
    B --> C2[D1–D4 uit tendersoort<br/>en herkende gegevens]
    B --> C3[K1–K4: vaste K per tendersoort<br/>B3, B4, B7 en kritiek/kern/ondersteunend<br/>kunnen alleen verhogen]
    B --> C4[V1–V4 vervangbaarheid: uit tendersoort<br/>antwoord kan alleen verhogen]
    C2 --> M[Matrix K × D plus laag V<br/>hoogste van K, D en V telt<br/>minimaal SEAL 2]
    C3 --> M
    C4 --> M
    M --> S[SEAL-eis 2–4 + streefniveau]
    S --> AF{Ambtenaar: akkoord<br/>of afwijken met onderbouwing}
    AF --> E[Vaste selectie op SEAL-niveau<br/>en tendersoort]
    DB[(Conceptdatabase met<br/>vaste SMART-eisen)]
    DB --> E
    E --> T[Sjabloon met eisen]
    T --> P{Ambtenaar en jurist<br/>van de organisatie:<br/>eisen + of −, met reden}
    P --> J[Jurist tekent elke eis af]
    B --> CT[Context]
    CT --> Z["Zoeken (regel)"]
    Z --> AI["deepseek (voorstel)"]
    AI --> CC["Citaatcontrole (regel)"]
    CC -->|aanleiding of citaat klopt niet| R[Zichtbaar afgevallen met reden]
    CC --> MT["Metis (vlag)"]
    MT --> AB[Ambtenaar beslist]
    AB -->|aangenomen| J
    J --> V[Printen en downloaden:<br/>zodra elke eis is afgetekend]
```

## Zo werkt de demo-site nu echt (stand 10 dec 2026)

- **Eisen:** 147 concepteisen in `contracten/regels/eisen.yaml`. 18 komen uit een openbare bron, 123 leidde het team af en 6 zijn conceptteksten in eigen woorden uit tenderdocumenten. De vergelijking met 42 gelezen TenderNed-tenders ("N van 42 regelen dit") voegt zelf geen eisen toe. Het Kantoor bestaat niet.
- **K:** per tendersoort een vaste teamschatting (`seal-formule/kd-per-soort.yaml`) als ondergrens. In stap 1 kan de ambtenaar de toetsvragen B3, B4 en B7 beantwoorden en kritiek, kern of ondersteunend kiezen. De antwoorden kunnen K alleen verhogen.
- **D:** uit de soort gegevens, herkend in de kolomkoppen, plus een vaste D per tendersoort; de hoogste telt.
- **V (vervangbaarheid):** de ondergrens volgt uit de vervangtijd van de tendersoort; het antwoord in stap 1 kan alleen verhogen.
- **Context en richtlijnen** komen in de motivering. Ze veranderen de vaste selectie niet; vanaf 20 tekens gebruikt de AI-tak ze voor tenderspecifieke voorstellen.

Het [schema van de demo-site](workflow-site-nu.png) (bron: [workflow-site-nu.html](workflow-site-nu.html)) is een momentopname van 10 dec 11:20 (commit 108e9ce): met de toetsvragen en laag V, maar nog zonder de AI-tak. De tekst hierboven is nieuwer; waar schema en tekst verschillen (zoals de herkomst en aantallen van de eisen en de rol van context en richtlijnen), geldt de tekst.

## Stappen

1. **Productvraag.** Een ambtenaar wil iets inkopen en opent de site.
2. **Tender beschrijven (stap 1 in de demo).** De ambtenaar geeft de tendersoort en beschrijft de context van de inkoop. In hetzelfde scherm staan, niet verplicht, de toetsvragen B3, B4 en B7, de keuze kritiek, kern of ondersteunend en de vraag hoe lang overstappen naar een andere aanbieder duurt. Zodra er context is, start de tak voor tenderspecifieke eisen tegelijk met de bepaling van K, D en V en de vaste selectie.
3. **K, D en V bepalen.** De vaste K van de tendersoort (tabel `seal-formule/kd-per-soort.yaml`) is de ondergrens; de antwoorden uit stap 1 kunnen K alleen verhogen. D volgt uit de tendersoort en de herkende gegevens. V (vervangbaarheid) volgt uit de vervangtijd van de tendersoort; het antwoord van de ambtenaar kan V alleen verhogen.
4. **Matrix → SEAL.** De matrix combineert K en D tot een SEAL-eis en een streefniveau; laag V kan die verhogen (zie *Matrix* hieronder). De vloer is SEAL-2. De site stelt het niveau voor. Een lager SEAL-niveau vraagt om onderbouwing. Die komt in het rapport.
5. **SMART-eisen.** Octavians vaste database met SMART-eisen per SEAL-niveau en tendersoort vormt de basis. Vaste regels selecteren uit deze conceptdatabase. **Spreken een SEAL-eis en een functionele eis elkaar tegen (lijnrecht tegenover elkaar), dan wint altijd de SEAL-eis.**
   - **Tenderspecifieke eisen.** Code zoekt passages in 14 openbare normbronnen. Eerdere aanbestedingen zijn nooit een bron. Deepseek stelt via GreenPT hoogstens vijf eisen voor. Per eis staan de aanleiding (een letterlijke zin uit de context), een vaste eis als voorbeeld van vorm, een letterlijk citaat uit een normbron, een meetbare waarde, het bewijs en het moment van controle. Code controleert aanleiding en citaat letterlijk. Klopt een van beide niet, dan valt de eis zichtbaar af, met een reden.
   - **Beoordeling door Metis.** Het beslismodel stelt zes vragen per eis. Volgt de eis uit de context? Ondersteunt de bron hem? Is hij toetsbaar? Zit er een maas in? Sluit hij partijen uit? Is hij al gedekt door de vaste eisen? Metis stelt elke vraag in twee volgordes en middelt de kansen per vraag. De laagste gemiddelde kans is de kans van de eis. Onder 50% krijgt de eis een vlag. De demo toont alleen de vlaggen, geen percentages. Metis bepaalt alleen de beoordelingsvolgorde en verandert de eis niet.
   - **Open plekken uit bronnen.** In 68 vaste eisen staan samen 119 open plekken, zoals `[INVULLEN: percentage]`. De demo vult ze met standaardwaarden per niveau, zonder bron. Op verzoek stelt het taalmodel via `/api/meetbaar` per open plek een waarde met een letterlijk citaat voor. Metis controleert elke waarde; de demo toont vlaggen, geen percentage. De ambtenaar kiest akkoord, een andere waarde of afwijzen.
6. **Sjabloon.** De eisen komen in een contractsjabloon.
7. **Aanpassen en beoordelen.** Ambtenaren en juristen kunnen bij de vaste selectie eisen toevoegen of weghalen met als reden **tenderspecifiek** of **fout in het systeem**. Het resultaatscherm toont onder ‘Tenderspecifieke eisen’ de vlaggen en ‘Hoe opgesteld’. De ambtenaar kan elke voorgestelde eis aannemen, wijzigen of verwijderen.
8. **Het Kantoor (concept, niet gebouwd).** In het concept stelt een centrale juristeninstantie de database vast en beoordeelt ze welke wijzigingen voor iedereen gelden.
9. **Aftekenen en exporteren.** Alleen aangenomen tenderspecifieke eisen komen in het rapport en Word. De jurist tekent elke eis af voordat downloaden kan.

## Matrix K × D → SEAL (v2, 10 dec 2026)

Cel = SEAL-eis. Minimaal SEAL 2; SEAL 0 en 1 vervallen.

| | D1 openbaar | D2 persoonsgegevens | D3 zeer gevoelig | D4 levensgevaar / staatsgeheim |
|---|---|---|---|---|
| **K1** maand of langer | 2 | 2 | 3 | 4 |
| **K2** tot een week | 2 | 2 | 3 | 4 |
| **K3** tot een dag | 3 | 3 | 3 | 4 |
| **K4** hooguit 4 uur | 3, streef 4 | 3, streef 4 | 3, streef 4 | 4 |

- **K** (hoe lang kunnen we zonder?) heeft per tendersoort een vaste ondergrens. De antwoorden op B3, B4 en B7 en de keuze kritiek, kern of ondersteunend in stap 1 kunnen K alleen verhogen.
- **D** (hoe gevoelig zijn de gegevens?) volgt uit de tendersoort en de herkende gegevens.
- **V** (vervangbaarheid: hoe lang duurt overstappen?) is een derde laag naast de matrix. V1 (binnen een maand) en V2 (een tot zes maanden) voegen niets toe boven de vloer. V3 (een half jaar tot twee jaar) vraagt minstens SEAL-3. V4 (langer dan twee jaar, of bijna niet) vraagt SEAL-3 met SEAL-4 als streef.
- **Maximum-regel:** het hoogste van K, D en V bepaalt; daarna verhogingen, nooit verlagingen: ATLAS-profiel B minstens 3, profiel C eis 3 streef 4, integriteit 5 minstens 3.
- **Streefniveau:** bij K4 (en zeer gevoelige gegevens met lange vervangtijd) is de eis 3 en levert SEAL 4 extra punten bij de gunning op. Zo blijft de markt meedoen en wordt hoger niveau beloond.
- **Een lager niveau** vraagt om onderbouwing door de ambtenaar. Die staat in het rapport.
- **Jurist tekent af** per eis; pas daarna kan het sjabloon worden gedownload. Niets op verantwoordelijkheid van de AI.
- Bondgenoot-verlaging is geparkeerd (besluit 9 dec).

## Wat is echt gebouwd (stand 10 dec 2026)

De tabel beschrijft de demo voor de inzending, inclusief de uitbreidingen van 10 december.

| Stap | Waar | Motivering die de gebruiker ziet |
|---|---|---|
| 1–2 Tender beschrijven (stap 1) | `sites/demo/` (site zonder server), keuzelijst met 81 tendersoorten met gegevens of ICT (`sites/demo/js/alleen-ict.js`); de 23 met veel TenderNed-data staan bovenaan (`sites/demo/js/veel-data.js`) | Voorbeelden met herkomst (TenderNed-nummer) |
| 3 Gegevens D1–D4 | `sites/demo/js/indeling.js` (alleen kolomkoppen), `seal-formule/kd-per-soort.yaml` | Herkende gegevens in rapport |
| 3 Kritikaliteit K1–K4 | Toetsvragen in stap 1 (`sites/demo/js/schermen-a.js`), regels in `sites/demo/js/matrix.js` | Of de antwoorden K verhogen of dat de vaste waarde blijft |
| 3 Vervangbaarheid V1–V4 | Vraag in stap 1 (`schermen-a.js`), regel in `matrix.js` | Welke V geldt en welk niveau die vraagt |
| 4 Matrix → SEAL | `sites/demo/js/matrix.js`, `sites/demo/js/tenderniveau.js`, `seal-formule/MATRIX-K-D.md` (zonder laag V) | "Waarom dit niveau" in rapport; afwijken kan met verplichte onderbouwing (brief: afwijken mag met onderbouwing) |
| 5 SMART-eisen uit database | `database/eisen.sqlite` + `database/csv/` (147 concepteisen), regels `contracten/regels/selectie.yaml` | Bronverwijzing per eis en reden per afvaller |
| 5 Tenderspecifieke eisen | De demo gebruikt `POST /api/tenderspecifiek` op `https://ons-systeem.goals-app.workers.dev`. De backend heeft een limiet tegen misbruik. | Vlaggen, ‘Hoe opgesteld’ en uitvalredenen. Zonder internet toont de demo een duidelijk gelabelde opname van een eerdere live run. |
| 5 Open plekken uit bronnen | Op verzoek via de bestaande route `/api/meetbaar` | Voorgestelde waarde, letterlijk broncitaat en vlaggen van Metis. De ambtenaar kiest akkoord, een andere waarde of afwijzen. |
| 5 SEAL-eis wint | `sites/demo/js/eisenrapport.js`: een SEAL-eis kan niet weg met "alleen voor deze tender" | Tekst bij de knop |
| 6 Sjabloon | Word in huisstijl per organisatie (`sites/demo/js/docx.js`, `database/huisstijlen.json`) | Rapport + bijlagen |
| 7 Aanpassen en beoordelen | Vaste eisen aanpassen via `sites/demo/js/eisenrapport.js`. Tenderspecifieke eisen aannemen, wijzigen of verwijderen op het resultaatscherm. | ‘Aanpassingen met reden’ in rapport, Word en CSV. Alleen aangenomen tenderspecifieke eisen komen in rapport en Word. |
| 8 Kantoor | Concept, niet gebouwd | "Voorstel voor het Kantoor" in het rapport |
| 9 Aftekenen en exporteren | `sites/demo/js/aftekenen.js`; Word, print, CSV en JSON | Tender, print, CSV en JSON pas na aftekenen van elke eis; het log en de invulpunten eerder |

De database is een concept. Van de 147 eisen komen er 18 uit een openbare bron. Het team leidde er 123 af; 6 zijn conceptteksten in eigen woorden uit tenderdocumenten. Geen van de 147 eisen is door een jurist getoetst.

## Het Kantoor (concept)

- In de demo krijgt een aanpassing met reden "fout in het systeem" het label *Voorstel voor het Kantoor*. Het rapport zet die aanpassingen onder "Voorstel voor het Kantoor (volgende stap, nog niet gebouwd)". Er is geen status en geen beoordeling.
- `kern/kantoor.js` en `systeem/src/kantoor.js` zijn niet-actieve prototypes van het concept.
- In het concept beoordeelt een jurist de eisen en beslist over voorstellen van Wetwacht. Het Kantoor kijkt elke ochtend naar nieuwe wetten, AMvB's, wetswijzigingen en jurisprudentie; *Wetwacht* stelt alleen voor, een jurist beslist.

## Printen / definitief maken

- In de demo kan dit zodra een jurist elke eis heeft afgetekend. Het hoeft niet langs het Kantoor.

## Doel in een crisis: bondgenoten

Crisisscenario: een conflict van de wereld tegen de EU (bijv. afsluiting van Amerikaanse clouddiensten).

- Nog niet alles kan meteen op SEAL 4; het liefst wel.
- Daarom: **elke bondgenoot heeft minstens één functie op SEAL 4**. Zo heeft altijd een bondgenoot de infrastructuur die met ons gedeeld kan worden.
- Met verdragen met bondgenoten bouwen we zo meer veiligheid en zekerheid op, en kunnen we beter prioriteren welke diensten en nieuwe tenders als eerste een hoger SEAL-niveau nodig hebben.
- Hoe bondgenoot-infrastructuur meetelt: geparkeerd (besluit 9 dec), telt nu niet mee in K.

## Nog open

- Open definities en aanbevelingen: `seal-formule/MATRIX-K-D.md` hoofdstuk 7 en 7b. De tabellen K en D per soort zijn een teamvoorstel tot het Kantoor ze vaststelt.
