# Workflow: van productvraag naar contractsjabloon

Uitleg van de workflow zoals Octavian die op 9 december 2026 schetste. Dit document beschrijft het proces; de matrix K1–K4 × D1–D4 die er een SEAL-niveau van maakt staat hieronder kort en volledig in [`seal-formule/MATRIX-K-D.md`](../../seal-formule/MATRIX-K-D.md) (regels: `seal-formule/matrix-k-d.yaml`). Bijgewerkt 10 december 2026 naar matrix v2.

**Grondprincipe:** niets gebeurt op verantwoordelijkheid van de AI. Elke eis, elke wijziging en elke goedkeuring ligt bij een ambtenaar of een jurist.

## Schema

![Workflow-schema](workflow-schema.png)

Volledig schema met matrix, voorrang en parallelle stappen: `workflow-schema.png` (bron: `workflow-schema.html`).

```mermaid
flowchart TD
    A[Ambtenaar wil een product] --> B[Site: waarvoor is de tender?<br/>categorie + tenderspecifieke richtlijnen]
    B --> C1[Richtlijnen<br/>tenderspecifiek]
    B --> C2[Gegevens die een rol spelen<br/>D1–D4, uit de gegevenssoort]
    B --> C3[Hoe lang kunnen we zonder?<br/>K1–K4, uit de classificatietoets]
    C2 --> M[Eigen matrix K × D<br/>hoogste telt, minimaal SEAL 2]
    C3 --> M
    M --> S[SEAL-eis 2–4 + streefniveau]
    S --> AF{Ambtenaar: akkoord<br/>of afwijken met onderbouwing}
    AF --> E
    C1 --> DB[(Database met goedgekeurde<br/>SMART-eisen per richtlijn)]
    E[SMART-eisen voor soevereiniteit<br/>bij tegenspraak wint SEAL-eis van functionele eis]
    DB --> E
    E --> T[Sjabloon met eisen]
    T --> P{Ambtenaar en jurist<br/>van de organisatie:<br/>eisen + of −, met reden}
    P -->|reden: tenderspecifiek<br/>of fout in het systeem| K[Kantoor<br/>centrale juristeninstantie]
    K -->|goedgekeurde of nieuwe SMART-eisen| DB
    W[Elke ochtend: nieuwe wetten,<br/>AMvB's, jurisprudentie] --> K
    P --> J[Jurist tekent elke eis af]
    J --> V[Printen / definitief:<br/>altijd zodra elke eis rechtmatig is]
```

## Zo werkt de demo-site nu echt (stand 10 dec 2026, 11:20)

![Workflow van de demo-site zoals die nu echt werkt](workflow-site-nu.png)

Nagelopen in de code van `demo/` op branch `claude/project-thread-njo9rl`, commit 108e9ce (bron: `workflow-site-nu.html`). Bij elke stap staat welk bestand het doet en waar de gegevens vandaan komen. Kort:

- **Eisen:** 147 eisen in `contracten/regels/eisen.yaml`. 141 eigen eisen uit openbare bronnen (SVB-maatregelen, AVG, EU Cloud Sovereignty Framework, GIBIT, NIS2, Data Act) en 6 concept-eisen uit de 42 gelezen TenderNed-tenders (PR 82: servicelevels, verzekering, kennisoverdracht, DPIA, BIO, regie op maatwerk), in eigen woorden en met status "jurist toetst". De 74 tenderdocumenten staan in `database/tenders/tenderdocumenten/documenten/`. Het Kantoor bestaat niet.
- **K:** vaste waarde per tendersoort (`seal-formule/kd-per-soort.yaml`) is de ondergrens; in stap 1 kunnen kritiek/kern/ondersteunend en de toetsvragen B3, B4, B7 K alleen verhogen.
- **D:** uit de soort gegevens, herkend in de kolomkoppen, plus een vaste D per tendersoort; de hoogste telt.
- **V (nieuw):** vervangbaarheid; vervangtijd van de soort is de ondergrens, de vraag over overstappen kan verhogen. Het hoogste van K, D en V telt.
- **Richtlijnen en kenmerken** komen in de motivering, maar kiezen nog geen eisen.

## Stappen

1. **Productvraag.** Een ambtenaar wil iets inkopen en opent de site.
2. **Tender beschrijven.** De ambtenaar geeft aan waarvoor de tender is: de categorie (een van de tendersoorten) en de tenderspecifieke richtlijnen.
3. **Drie invoerstromen.** Uit de tender volgen:
   - de **richtlijnen** die voor deze tender gelden;
   - de **gegevens** die een rol spelen, ingedeeld in D1–D4. D volgt uit de gegevenssoort (vast per soort gegevens, vastgesteld door mensen, niet door een taalmodel);
   - de **kritikaliteit** K1–K4: hoe lang kunnen we zonder? K volgt uit de classificatietoets (vragen B3, B4, B7, de hoogste telt; hooguit 4 uur zonder = K4), begrensd door stap 0 (kritiek, kern, ondersteunend) en door de vervangtijd. K staat vast per soort applicatie.
4. **Matrix → SEAL.** De matrix combineert K en D tot een SEAL-eis en een streefniveau (zie *Matrix* hieronder). Het hoogste van de twee bepaalt; minimaal SEAL 2 (ATLAS/SVB als ondergrens, als wet). De site doet een voorstel; de ambtenaar bevestigt het of wijkt af **met verplichte onderbouwing**, die in het rapport komt.
5. **SMART-eisen.** De site haalt uit de database de goedgekeurde SMART-eisen die bij de richtlijnen en het SEAL-niveau horen. Brede richtlijnen worden zo concrete, toetsbare eisen. **Spreken een SEAL-eis en een functionele eis elkaar tegen (lijnrecht tegenover elkaar), dan wint altijd de SEAL-eis.**
6. **Sjabloon.** De eisen komen in een contractsjabloon.
7. **Aanpassen met reden.** Ambtenaren en juristen kunnen een eis toevoegen (+) of weghalen (−), altijd met een reden: **tenderspecifiek** of **fout in het systeem** (dan moet het overal anders).
8. **Naar het Kantoor (volgende stap, niet gebouwd).** Het Kantoor beoordeelt eisen op rechtmatigheid en beslist of een wijziging in de database voor iedereen komt.
9. **Printen / definitief maken.** Kan altijd zodra elke eis rechtmatig is. Dit hoeft niet elke keer langs het Kantoor. In de demo tekent een jurist **elke eis af** voordat downloaden kan.

## Matrix K × D → SEAL (v2, 10 dec 2026)

Cel = SEAL-eis. Minimaal SEAL 2; SEAL 0 en 1 vervallen.

| | D1 openbaar | D2 persoonsgegevens | D3 zeer gevoelig | D4 levensgevaar / staatsgeheim |
|---|---|---|---|---|
| **K1** maand of langer | 2 | 2 | 3 | 4 |
| **K2** tot een week | 2 | 2 | 3 | 4 |
| **K3** tot een dag | 3 | 3 | 3 | 4 |
| **K4** hooguit 4 uur | 3, streef 4 | 3, streef 4 | 3, streef 4 | 4 |

- **K** (hoe lang kunnen we zonder?): uit de classificatietoets, vragen B3 (dienstverlening), B4 (wettelijke plicht) en B7 (herstel); de hoogste score telt, nooit optellen. Score 5 (hooguit 4 uur) = K4, 4 (een dag) = K3, 3 (een week) = K2, 2 of 1 = K1. Stap 0 begrenst: ondersteunend hooguit K2, kern hooguit K3, alleen kritiek kan K4; formeel aangewezen kritiek minstens K3. Onbekend = voorlopig K4 en eerst uitzoeken.
- **D** (wat kan iemand ermee als ze op straat liggen?): uit de gegevenssoort. Levensgevaar of staatsgeheim = D4; bijzondere of strafrechtelijke persoonsgegevens, BSN van meer dan 1.000 personen, financiële of inloggegevens, bestuurlijk geheim = D3; herleidbare persoonsgegevens of bedrijfsvertrouwelijk = D2; openbaar = D1. Twijfel = voorlopig D4.
- **Maximum-regel:** het hoogste van K en D bepaalt; daarna verhogingen, nooit verlagingen: ATLAS-profiel B minstens 3, profiel C eis 3 streef 4, integriteit 5 minstens 3.
- **Streefniveau:** bij K4 (en zeer gevoelige gegevens met lange vervangtijd) is de eis 3 en levert SEAL 4 extra punten bij de gunning op. Zo blijft de markt meedoen en wordt hoger niveau beloond.
- **K en D staan vast** per soort applicatie en per soort gegevens. Mensen stellen die tabellen vast (straks het Kantoor), geen taalmodel.
- **Afwijken** van het voorgestelde niveau mag, altijd met onderbouwing door de ambtenaar; die staat in het rapport.
- **Jurist tekent af** per eis; pas daarna kan het sjabloon worden gedownload. Niets op verantwoordelijkheid van de AI.
- Bondgenoot-verlaging is geparkeerd (besluit 9 dec).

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
- Hoe bondgenoot-infrastructuur meetelt: geparkeerd (besluit 9 dec), telt nu niet mee in K.

## Nog open

- Open definities en aanbevelingen: `seal-formule/MATRIX-K-D.md` hoofdstuk 7 en 7b. De tabellen K en D per soort zijn een teamvoorstel tot het Kantoor ze vaststelt.
