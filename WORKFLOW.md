# Workflow: van productvraag naar contractsjabloon

Uitleg van de workflow zoals Octavian die op 9 december 2026 schetste. Dit document beschrijft het proces; de definities van kritikaliteit (K1–K4), gegevens (D1–D4) en de matrix die daaruit een SEAL-niveau maakt, staan in een apart document (wordt in een eigen thread uitgewerkt).

**Grondprincipe:** niets gebeurt op verantwoordelijkheid van de AI. Elke eis, elke wijziging en elke goedkeuring ligt bij een ambtenaar of een jurist.

## Schema

![Workflow-schema](docs/workflow/workflow-schema.png)

Volledig schema met matrix, voorrang en parallelle stappen: `docs/workflow/workflow-schema.png` (bron: `workflow-schema.html`).

```mermaid
flowchart TD
    A[Ambtenaar wil een product] --> B[Site: waarvoor is de tender?<br/>categorie + tenderspecifieke richtlijnen]
    B --> C1[Richtlijnen<br/>tenderspecifiek]
    B --> C2[Gegevens die een rol spelen<br/>D1–D4]
    B --> C3[Hoe belangrijk is dit?<br/>kritikaliteit K1–K4]
    C2 --> M[Eigen matrix K × D]
    C3 --> M
    M --> S[SEAL-niveau 0–4]
    C1 --> DB[(Database met goedgekeurde<br/>SMART-eisen per richtlijn)]
    S --> E[SMART-eisen voor soevereiniteit<br/>bij tegenspraak wint SEAL-eis van functionele eis]
    DB --> E
    E --> T[Sjabloon met eisen]
    T --> P{Ambtenaar en jurist<br/>van de organisatie:<br/>eisen + of −, met reden}
    P -->|reden: tenderspecifiek<br/>of fout in het systeem| K[Kantoor<br/>centrale juristeninstantie]
    K -->|goedgekeurde of nieuwe SMART-eisen| DB
    W[Elke ochtend: nieuwe wetten,<br/>AMvB's, jurisprudentie] --> K
    P --> V[Printen / definitief:<br/>altijd zodra elke eis rechtmatig is]
```

## Stappen

1. **Productvraag.** Een ambtenaar wil iets inkopen en opent de site.
2. **Tender beschrijven.** De ambtenaar geeft aan waarvoor de tender is: de categorie (een van de tendersoorten) en de tenderspecifieke richtlijnen.
3. **Drie invoerstromen.** Uit de tender volgen:
   - de **richtlijnen** die voor deze tender gelden;
   - de **gegevens** die een rol spelen, ingedeeld in D1–D4;
   - de **kritikaliteit**: hoe belangrijk is deze dienst, ingedeeld in K1–K4. Hierin tellen o.a. vervangbaarheid, de infrastructuur van bondgenoten en verdragen over kennisdeling in een crisis mee.
4. **Matrix → SEAL.** Onze eigen matrix combineert K en D tot een SEAL-niveau (0–4). De matrix is afgeleid van het classificatiemodel; definities en matrix staan in het aparte matrixdocument.
5. **SMART-eisen.** De site haalt uit de database de goedgekeurde SMART-eisen die bij de richtlijnen en het SEAL-niveau horen. Brede richtlijnen worden zo concrete, toetsbare eisen. **Spreken een SEAL-eis en een functionele eis elkaar tegen (lijnrecht tegenover elkaar), dan wint altijd de SEAL-eis.**
6. **Sjabloon.** De eisen komen in een contractsjabloon.
7. **Aanpassen met reden.** Ambtenaren en juristen kunnen een eis toevoegen (+) of weghalen (−), altijd met een reden: **tenderspecifiek** of **fout in het systeem** (dan moet het overal anders).
8. **Naar het Kantoor (volgende stap, niet gebouwd).** Het Kantoor beoordeelt eisen op rechtmatigheid en beslist of een wijziging in de database voor iedereen komt.
9. **Printen / definitief maken.** Kan altijd zodra elke eis rechtmatig is. Dit hoeft niet elke keer langs het Kantoor.

## Wat is echt gebouwd (stand 10 dec 2026)

| Stap | Waar | Motivering die de gebruiker ziet |
|---|---|---|
| 1–2 Tender beschrijven | `demo/` (site zonder server), keuzelijst met 81 tendersoorten met gegevens of ICT (`demo/js/alleen-ict.js`) | Voorbeelden met herkomst (TenderNed-nummer) |
| 3 Gegevens D1–D4 en kritikaliteit K1–K4 | `demo/js/indeling.js` (alleen kolomkoppen), `seal-formule/kd-per-soort.yaml` | Per gegevenssoort en per K-vraag de reden |
| 4 Matrix → SEAL | `demo/js/tenderniveau.js`, `seal-formule/MATRIX-K-D.md` | "Waarom dit niveau" in rapport; afwijken kan met verplichte onderbouwing (brief: afwijken mag met onderbouwing) |
| 5 SMART-eisen uit database | `database/eisen.sqlite` + `database/csv/` (141 eisen, elk met bron-URL en reden; PR 51), regels `contracten/regels/selectie.yaml` | Bron per eis; elke eis die afvalt heeft een reden |
| 5 SEAL-eis wint | `demo/js/eisenrapport.js`: een SEAL-eis kan niet weg met "alleen voor deze tender" | Tekst bij de knop |
| 6 Sjabloon | Word in huisstijl per organisatie (`demo/js/docx.js`, `database/huisstijlen.json`) | Rapport + bijlagen |
| 7 Aanpassen met reden | `demo/js/eisenrapport.js` (weghalen/toevoegen, reden verplicht) | Hoofdstuk "Aanpassingen met reden" in rapport, Word en CSV |
| 8 Kantoor | Niet gebouwd (idee) | "Voorstel voor het Kantoor" in het rapport |
| 9 Printen | Print, Word, CSV, JSON in de demo | Volledig rapport met bronnen |

Status van de eisen: 18 gevonden in een openbare bron, 123 afgeleid door het projectteam en nog niet getoetst door een jurist. Een mens (ambtenaar of jurist) blijft verantwoordelijk; geen taalmodel beslist.

## Het Kantoor (volgende stap, niet gebouwd)

- Dit is een idee voor na de hackathon. In de demo staat een aanpassing met reden "fout in het systeem" in het rapport als *voorstel voor het Kantoor*; er is geen Kantoor-functie gebouwd.

- Kantoor: centrale juristeninstantie, beoordeelt eisen op rechtmatigheid.
- Kijkt elke ochtend naar nieuwe wetten, AMvB's, wetswijzigingen en jurisprudentie. Technische basis: *Wetwacht* (draft PR 14); Wetwacht stelt alleen voor, een jurist beslist.

## Printen / definitief maken

- Kan altijd zodra elke eis rechtmatig is; hoeft niet elke keer langs het Kantoor.

## Doel in een crisis: bondgenoten

Crisisscenario: een conflict van de wereld tegen de EU (bijv. afsluiting van Amerikaanse clouddiensten).

- Nog niet alles kan meteen op SEAL 4; het liefst wel.
- Daarom: **elke bondgenoot heeft minstens één functie op SEAL 4**. Zo heeft altijd een bondgenoot de infrastructuur die met ons gedeeld kan worden.
- Met verdragen met bondgenoten bouwen we zo meer veiligheid en zekerheid op, en kunnen we beter prioriteren welke diensten en nieuwe tenders als eerste een hoger SEAL-niveau nodig hebben.
- Hoe bondgenoot-infrastructuur meetelt in de kritikaliteit, volgt uit de matrixdefinities.

## Nog open

- Definities K1–K4 en D1–D4 en de matrix: in het aparte matrixdocument.
