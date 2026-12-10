# Workflow: van productvraag naar contractsjabloon

Uitleg van de workflow zoals Octavian die op 9 december 2026 schetste. Dit document beschrijft het proces; de matrix K1–K4 × D1–D4 die er een SEAL-niveau van maakt staat hieronder kort en volledig in [`seal-formule/MATRIX-K-D.md`](../../seal-formule/MATRIX-K-D.md) (regels: `seal-formule/matrix-k-d.yaml`). Bijgewerkt 10 december 2026 naar matrix v2.

**Grondprincipe:** een taalmodel stelt alleen voor. Vaste regels bepalen het voorgestelde SEAL-niveau, de classificatie en de vaste selectie. Een ambtenaar of jurist beslist.

## Schema

![Workflow-schema](workflow-schema.png)

Volledig schema met matrix, voorrang en parallelle stappen: `workflow-schema.png` (bron: `workflow-schema.html`).

```mermaid
flowchart TD
    A[Ambtenaar wil een product] --> B[Site: waarvoor is de tender?<br/>tendersoort + context]
    B --> C2[D1–D4 uit tendersoort<br/>en herkende gegevens]
    B --> C3[K1–K4 uit tendersoort<br/>ambtenaar kan K verhogen]
    C2 --> M[Eigen matrix K × D<br/>hoogste telt, minimaal SEAL 2]
    C3 --> M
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
    CC --> MT["Metis (kans, vlag)"]
    MT --> AB[Ambtenaar beslist]
    AB -->|aangenomen| J
    J --> V[Printen / definitief:<br/>altijd zodra elke eis rechtmatig is]
```

## Zo werkt de demo-site nu echt (stand 10 dec 2026)

![Workflow van de demo-site zoals die nu echt werkt](workflow-site-nu.png)

Nagelopen in de code van `demo/` op branch `claude/project-thread-njo9rl` (bron: `workflow-site-nu.html`). Bij elke stap staat welk bestand het doet en waar de gegevens vandaan komen. Kort:

- **Eisen:** 141 eigen eisen in `contracten/regels/eisen.yaml` uit openbare bronnen (SVB-maatregelen, AVG, EU Cloud Sovereignty Framework, GIBIT, NIS2, Data Act). 23 eisen citeren twee oude tenders (Hilversum ESB, e-depot Den Haag). De 42 gelezen TenderNed-tenders (PR 66 en 75) zijn alleen vergelijking ("N van 42 regelen dit") en voegen geen eisen toe. Het Kantoor bestaat niet.
- **K:** regels van de classificatietoets (B3/B4/B7, stap 0, vervangtijd), maar de score is een vaste teamschatting per tendersoort (`seal-formule/kd-per-soort.yaml`). De ambtenaar beantwoordt geen toetsvraag.
- **D:** uit de soort gegevens, herkend in de kolomkoppen, plus een vaste D per tendersoort; de hoogste telt.
- **Richtlijnen en kenmerken** komen in de motivering, maar kiezen nog geen eisen.

## Stappen

1. **Productvraag.** Een ambtenaar wil iets inkopen en opent de site.
2. **Tender beschrijven.** De ambtenaar geeft de tendersoort en beschrijft de context van de inkoop. Zodra die context er is, start de tak voor tenderspecifieke eisen tegelijk met de bepaling van K en D en de vaste selectie.
3. **K en D bepalen.** De kritikaliteit K komt uit de tendersoort (tabel `seal-formule/kd-per-soort.yaml`). D volgt uit de tendersoort en de herkende gegevens. Onder ‘Uitgangspunten aanpassen’ kan de ambtenaar K alleen verhogen.
4. **Matrix → SEAL.** De matrix combineert K en D tot een SEAL-eis en een streefniveau (zie *Matrix* hieronder). De vloer is SEAL-2. De site stelt het niveau voor. Een lager SEAL-niveau vraagt om onderbouwing. Die komt in het rapport.
5. **SMART-eisen.** Octavians vaste database met SMART-eisen per SEAL-niveau en tendersoort vormt de basis. Vaste regels selecteren uit deze conceptdatabase. **Spreken een SEAL-eis en een functionele eis elkaar tegen (lijnrecht tegenover elkaar), dan wint altijd de SEAL-eis.**
   - **Tenderspecifieke eisen.** Code zoekt passages in 14 openbare normbronnen. Eerdere aanbestedingen zijn nooit een bron. Deepseek stelt via GreenPT hoogstens vijf eisen voor. Per eis staan de aanleiding (een letterlijke zin uit de context), een vaste eis als voorbeeld van vorm, een letterlijk citaat uit een normbron, een meetbare waarde, het bewijs en het moment van controle. Code controleert aanleiding en citaat letterlijk. Klopt een van beide niet, dan valt de eis zichtbaar af, met een reden.
   - **Beoordeling door Metis.** Het beslismodel stelt zes vragen per eis. Volgt de eis uit de context? Ondersteunt de bron hem? Is hij toetsbaar? Zit er een maas in? Sluit hij partijen uit? Is hij al gedekt door de vaste eisen? Metis stelt elke vraag in twee volgordes en middelt de kansen per vraag. De laagste gemiddelde kans is de kans van de eis. Onder 50% krijgt de eis een vlag. Metis bepaalt alleen de beoordelingsvolgorde en verandert de eis niet.
   - **Open plekken uit bronnen.** In 66 vaste eisen staan samen 115 open plekken, zoals `[INVULLEN: percentage]`. De demo vult ze met standaardwaarden per niveau, zonder bron. Op verzoek stelt het taalmodel via `/api/meetbaar` per open plek een waarde met een letterlijk citaat voor. Metis geeft per waarde een kans. De ambtenaar kiest akkoord, een andere waarde of afwijzen.
6. **Sjabloon.** De eisen komen in een contractsjabloon.
7. **Aanpassen en beoordelen.** Ambtenaren en juristen kunnen bij de vaste selectie eisen toevoegen of weghalen met als reden **tenderspecifiek** of **fout in het systeem**. Het resultaatscherm toont onder ‘Tenderspecifieke eisen’ de kans, vlaggen en ‘Hoe opgesteld’. De ambtenaar kan elke voorgestelde eis aannemen, wijzigen of verwijderen.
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

- **K** (hoe lang kunnen we zonder?) volgt uit de tendersoort. Onder ‘Uitgangspunten aanpassen’ kan de ambtenaar K verhogen.
- **D** (hoe gevoelig zijn de gegevens?) volgt uit de tendersoort en de herkende gegevens.
- **Maximum-regel:** het hoogste van K en D bepaalt; daarna verhogingen, nooit verlagingen: ATLAS-profiel B minstens 3, profiel C eis 3 streef 4, integriteit 5 minstens 3.
- **Streefniveau:** bij K4 (en zeer gevoelige gegevens met lange vervangtijd) is de eis 3 en levert SEAL 4 extra punten bij de gunning op. Zo blijft de markt meedoen en wordt hoger niveau beloond.
- **Een lager niveau** vraagt om onderbouwing door de ambtenaar. Die staat in het rapport.
- **Jurist tekent af** per eis; pas daarna kan het sjabloon worden gedownload. Niets op verantwoordelijkheid van de AI.
- Bondgenoot-verlaging is geparkeerd (besluit 9 dec).

## Wat is echt gebouwd (stand 10 dec 2026)

De tabel beschrijft de demo voor de inzending, inclusief de uitbreidingen van 10 december.

| Stap | Waar | Motivering die de gebruiker ziet |
|---|---|---|
| 1–2 Tender beschrijven | `sites/demo/` (site zonder server), keuzelijst met 81 tendersoorten met gegevens of ICT (`sites/demo/js/alleen-ict.js`) | Voorbeelden met herkomst (TenderNed-nummer) |
| 3 Gegevens D1–D4 en kritikaliteit K1–K4 | `sites/demo/js/indeling.js` (alleen kolomkoppen), `seal-formule/kd-per-soort.yaml` | ‘Uitgangspunten aanpassen’ laat de ambtenaar K alleen verhogen. |
| 4 Matrix → SEAL | `sites/demo/js/tenderniveau.js`, `seal-formule/MATRIX-K-D.md` | "Waarom dit niveau" in rapport; afwijken kan met verplichte onderbouwing (brief: afwijken mag met onderbouwing) |
| 5 SMART-eisen uit database | `database/eisen.sqlite` + `database/csv/` (141 concepteisen), regels `contracten/regels/selectie.yaml` | Bronverwijzing per eis en reden per afvaller |
| 5 Tenderspecifieke eisen | De demo gebruikt `POST /api/tenderspecifiek` op `https://ons-systeem.goals-app.workers.dev`. De backend heeft een limiet tegen misbruik. | Kans, vlaggen, ‘Hoe opgesteld’ en uitvalredenen. Zonder internet toont de demo een duidelijk gelabelde opname van een eerdere live run. |
| 5 Open plekken uit bronnen | Op verzoek via de bestaande route `/api/meetbaar` | Voorgestelde waarde, letterlijk broncitaat en Metis-kans. De ambtenaar kiest akkoord, een andere waarde of afwijzen. |
| 5 SEAL-eis wint | `sites/demo/js/eisenrapport.js`: een SEAL-eis kan niet weg met "alleen voor deze tender" | Tekst bij de knop |
| 6 Sjabloon | Word in huisstijl per organisatie (`sites/demo/js/docx.js`, `database/huisstijlen.json`) | Rapport + bijlagen |
| 7 Aanpassen en beoordelen | Vaste eisen aanpassen via `sites/demo/js/eisenrapport.js`. Tenderspecifieke eisen aannemen, wijzigen of verwijderen op het resultaatscherm. | ‘Aanpassingen met reden’ in rapport, Word en CSV. Alleen aangenomen tenderspecifieke eisen komen in rapport en Word. |
| 8 Kantoor | Concept, niet gebouwd | "Voorstel voor het Kantoor" in het rapport |
| 9 Printen | Print, Word, CSV, JSON in de demo | Volledig rapport met bronnen |

De database is een concept. Van de 141 eisen komen er 18 uit een openbare bron. Het team leidde er 123 af. Geen van de 141 eisen is door een jurist getoetst.

## Het Kantoor (concept)

- In de demo staat bij een aanpassing met reden "fout in het systeem" het label *Voorstel voor het Kantoor*. De demo toont daarbij een status en drie eerdere besluiten als voorbeelddata (`sites/demo/js/kantoor-voorbeeld.js`), gelabeld als voorbeeld; het is geen echte beoordeling.
- De [werkbank](../../sites/schermen/werkbank/) is een niet-actief prototype.
- In het concept beoordeelt een jurist de eisen en beslist over voorstellen van Wetwacht. Het Kantoor kijkt elke ochtend naar nieuwe wetten, AMvB's, wetswijzigingen en jurisprudentie; *Wetwacht* stelt alleen voor, een jurist beslist.

## Printen / definitief maken

- Kan altijd zodra elke eis rechtmatig is; hoeft niet elke keer langs het Kantoor.

## Doel in een crisis: bondgenoten

Crisisscenario: een conflict van de wereld tegen de EU (bijv. afsluiting van Amerikaanse clouddiensten).

- Nog niet alles kan meteen op SEAL 4; het liefst wel.
- Daarom: **elke bondgenoot heeft minstens één functie op SEAL 4**. Zo heeft altijd een bondgenoot de infrastructuur die met ons gedeeld kan worden.
- Met verdragen met bondgenoten bouwen we zo meer veiligheid en zekerheid op, en kunnen we beter prioriteren welke diensten en nieuwe tenders als eerste een hoger SEAL-niveau nodig hebben.
- Hoe bondgenoot-infrastructuur meetelt: geparkeerd (besluit 9 dec), telt nu niet mee in K.

## Nog open

- Open definities en aanbevelingen: `seal-formule/MATRIX-K-D.md` hoofdstuk 7 en 7b. De tabellen K en D per soort zijn een teamvoorstel tot het Kantoor ze vaststelt.
