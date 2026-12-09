# Workflow: van productvraag naar contractsjabloon

Uitleg van de workflow zoals Octavian die op 9 december 2026 schetste. Dit document beschrijft het proces; de definities van kritikaliteit (K1–K4), gegevens (D1–D4) en de matrix die daaruit een SEAL-niveau maakt, staan in een apart document (wordt in een eigen thread uitgewerkt).

**Grondprincipe:** niets gebeurt op verantwoordelijkheid van de AI. Elke eis, elke wijziging en elke goedkeuring ligt bij een ambtenaar of een jurist.

## Schema

![Workflow-schema](docs/workflow/workflow-schema.png)

Volledig schema met matrix, voorrang en parallelle stappen: `docs/workflow/workflow-schema.png` (bron: `workflow-schema.html`).

```mermaid
flowchart TD
    A[Ambtenaar wil een product] --> B[Site: waarvoor is de tender?<br/>categorie + tenderspecifieke context]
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
    P --> V[Bewerken mag altijd;<br/>printen pas na akkoord Kantoor]
```

## Stappen

1. **Productvraag.** Een ambtenaar wil iets inkopen en opent de site.
2. **Tender beschrijven.** De ambtenaar geeft aan waarvoor de tender is: de categorie (een van de tendersoorten) en de tenderspecifieke context.
3. **Drie invoerstromen.** Uit de tender volgen:
   - de **richtlijnen** die voor deze tender gelden;
   - de **gegevens** die een rol spelen, ingedeeld in D1–D4;
   - de **kritikaliteit**: hoe belangrijk is deze dienst, ingedeeld in K1–K4. Hierin tellen o.a. vervangbaarheid, de infrastructuur van bondgenoten en verdragen over kennisdeling in een crisis mee.
4. **Matrix → SEAL.** Onze eigen matrix combineert K en D tot een SEAL-niveau (0–4). De matrix is afgeleid van het classificatiemodel; definities en matrix staan in het aparte matrixdocument.
5. **SMART-eisen.** De site haalt uit de database de goedgekeurde SMART-eisen die bij de richtlijnen en het SEAL-niveau horen. Brede richtlijnen worden zo concrete, toetsbare eisen. **Spreken een SEAL-eis en een functionele eis elkaar tegen (lijnrecht tegenover elkaar), dan wint altijd de SEAL-eis.**
6. **Sjabloon.** De eisen komen in een contractsjabloon.
7. **Aanpassen met reden.** De ambtenaar (samen met de jurist van de eigen organisatie) mag eisen toevoegen (+) of weghalen (−). Bij elke wijziging geeft hij aan of die **tenderspecifiek** is, of een **fout in het systeem** (dan moet het overal anders).
8. **Naar het Kantoor.** Elke + en − gaat met reden naar het Kantoor ter goedkeuring. Het Kantoor beslist of de wijziging alleen voor deze tender geldt of in de database voor iedereen komt.

## Het Kantoor

- Een **nieuwe, centrale instantie** van juristen.
- Kijkt **elke ochtend** naar nieuwe wetten, AMvB's, wetswijzigingen en jurisprudentie.
- Vervangt verouderde of onrechtmatige eisen door rechtmatige, nieuwe SMART-eisen die de richtlijnen weer waarmaken. Die gaan via de database terug naar de site.
- Beoordeelt elke + en − van ambtenaren.
- Is de **bottleneck**: daarom moet de ambtenaar intussen door kunnen werken (zie hieronder).
- Technische basis voor de dagelijkse bronnencheck: *Wetwacht* (draft PR 14). Wetwacht stelt wijzigingen alleen voor; een jurist keurt elke wijziging goed of af.

## Regel tijdens wachten op het Kantoor

- De ambtenaar **mag alles doen**: eisen toevoegen, weghalen en bewerken.
- De ambtenaar **mag het sjabloon nog niet printen of definitief maken** zolang het Kantoor niet akkoord is.
- Op de site staat bij elke betreffende eis zichtbaar: *"Deze eis is nog onderhevig aan wijziging door het Kantoor."*
- Ook eisen die het Kantoor nog niet heeft bijgewerkt na nieuwe wetgeving krijgen deze melding (rechtmatigheid).

## Doel in een crisis: bondgenoten

Crisisscenario: een conflict van de wereld tegen de EU (bijv. afsluiting van Amerikaanse clouddiensten).

- Nog niet alles kan meteen op SEAL 4; het liefst wel.
- Daarom: **elke bondgenoot heeft minstens één functie op SEAL 4**. Zo heeft altijd een bondgenoot de infrastructuur die met ons gedeeld kan worden.
- Met verdragen met bondgenoten bouwen we zo meer veiligheid en zekerheid op, en kunnen we beter prioriteren welke diensten en nieuwe tenders als eerste een hoger SEAL-niveau nodig hebben.
- Hoe bondgenoot-infrastructuur meetelt in de kritikaliteit, volgt uit de matrixdefinities.

## Nog open

- Definities K1–K4 en D1–D4 en de matrix: in het aparte matrixdocument.
