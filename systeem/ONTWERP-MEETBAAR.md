# Ontwerp: van SEAL-richtlijn naar meetbare eisen per aanbesteding

Stand: 9 dec 2026, avond. Vervangt de eerdere aanname dat de inkoper één SEAL-niveau invoert.

**Spanning, eerlijk benoemd.** Octavians selectie kiest met vaste regels uit een vaste bibliotheek van clausules (9 dec: 119, sinds 10 dec: 141; zie §7a). Dat is catalogus-eerst: precies wat het team voor ons eigen deel had afgewezen. Wat wij bouwen, gaat bronnen-eerst *per waarde*: elke ingevulde waarde komt uit een letterlijk citaat. Een clausule kiezen is dus Octavians regel; wat erin staat, moet uit de bron komen.

## 1. De echte challenge

Uit het gesprek met de opdrachtgever (9 dec, 18:24; zie `WERKSTAND.md` op de branch van PR 16):
1. **Per aanbesteding het SEAL-niveau bepalen.** SEAL bestaat nu alleen als brede richtlijn (EU Cloud Sovereignty Framework, DICTU-toetsingsinstrument). Of een oplossing eraan voldoet, kan nu pas achteraf worden gecontroleerd.
2. **De eisen per niveau zonder mazen en meetbaar maken** (ongeveer SMART). Zo staat soevereiniteit vóór publicatie toetsbaar in het bestek.

## 2. Taakverdeling met Octavian (afgeleid uit zijn documentatie)

Bronnen: `WERKSTAND.md` en `seal-formule/` (PR 16), `pitch/PITCHTEKST.md` (PR 15), `contracten/README.md`, `contracten/regels/`.

| Onderdeel | Wie | Waar | Stand op main |
|---|---|---|---|
| Niveau bepalen: profiel per soevereiniteitsdoel SOV-1..8, met per doel de vorm (minimumeis of gunningscriterium) | Octavian | `seal-formule/` (PR 16) | Het profiel per doel is niet overgenomen: de selectie volgt een **aanname per casus** (`contracten/regels/casussen.yaml`). Ons systeem haalt het niveau van het profiel uit de voorlopige matrix K×D, versie 2 (`seal-formule/matrix.py` @ b097ad5), dezelfde matrix als de site van het team; zie §3 stap 2. |
| Clausulebibliotheek: 141 artikelen en bijlagen (9 dec: 119), met bron en motivering | Octavian | `contracten/generator/` → `contracten/regels/eisen.yaml` | Op main; de API leest hem uit `data/clausules.json` (§7a) |
| Selectie met vaste regels: R-NIVEAU, R-TENDER, R-SCOPE, R-OMVANG, R-DATASOORT, R-VOORWAARDE (+ R-KERN in PR 16) | Octavian | `contracten/regels/selecteer.py` | Op main |
| Wet- en rechtspraakwacht | Octavian | `wetwacht/` (PR 14) | Niet op main |
| **Elke gekozen clausule meetbaar maken voor déze aanbesteding** | **wij** | `systeem/` | Nieuw (dit ontwerp) |

Waarom dit het gat is:
- 42 van de 119 clausules van 9 dec bevatten open plekken als `[INVULLEN: termijn]`, `[INVULLEN: percentage]` of `[INVULLEN: uren]` (60 plekken). In de bibliotheek van 141 zijn dat 66 clausules met 115 plekken.
- Een paar teksten gebruiken vage termen ("stand van de techniek", "passend", "gangbaar").
- Bijna geen clausule zegt hoe en wanneer de inkoper controleert (bewijs en bewijsmoment).

Octavian kiest dus *welke* clausules gelden en maakt ze waterdicht. Wij maken ze *meetbaar* voor één aanbesteding, met een bron bij elke waarde. Zijn bestanden gebruiken we zoals ze zijn (alleen lezen).

## 3. Stroom

1. **Invoer (inkoper):** tendersoort en scope (Octavians velden: `omvang`, `schaal`, `veldgroepen`, `datasoorten`, `voorwaarden`), een FUNC-omschrijving en, als de inkoper die heeft, eigen documenten als tekst (bijvoorbeeld een BIA of het informatiebeveiligingsbeleid).
2. **Niveauprofiel:** `profiel = { 'SOV-1': { niveau, streef, vorm, herkomst }, … 'SOV-8': … }`.
   - Met `casus.kd` komt het niveau uit Octavians matrix K×D versie 2, overgezet in `src/matrix-kd.js` (bron
     `seal-formule/matrix-k-d.yaml` en `matrix.py` @ b097ad5; `matrix.py` is leidend, uitleg in `MATRIX-K-D.md`). De
     matrix is **voorlopig** en niet juridisch getoetst.
     - K uit de toets: de hoogste van B3, B4 en B7, begrensd door stap 0 en de vervangtijdband 0–4.
     - D uit de V-vragen V1–V8 en de kenmerken (bijzondere gegevens, BSN van meer dan 1.000 personen, financiële of
       inloggegevens, staatsgeheim).
     - De cel heeft vloer SEAL-2. Daarna kunnen verhogen: ATLAS-profiel, integriteit 5, verzwaring (onder meer
       brongegevens van een basisregistratie, hooguit 3), zeer gevoelig (streef 4) en een wettelijk minimum.
     - De herkomst is "matrix K×D (voorlopig)"; `bepaling` bewaart invoer, K, D, de toegepaste regels en meldingen.
       `niveau` is de eis, `streef` het streefniveau. De `kd` van de twee casussen zijn aannames van het team.
   - Onbekend (stap 0, of een V-vraag zonder antwoord) geeft wel een niveau: de matrix rekent met de hoogste waarde en
     meldt "twijfel". Het sjabloon dan niet printen (MATRIX-K-D.md) bewaakt ons systeem nog niet.
   - De JS-port is gelijk aan `matrix.py`: `scripts/matrix-kd-pariteit.py` legt een raster van uitkomsten vast in
     `test/fixtures/matrix-kd-v2-raster.json`, en `test/matrix-kd.test.js` faalt als de port of de bron daarvan afwijkt.
   - Zonder `casus.kd` krijgt elk doel het aangenomen casusniveau (`streef` = `niveau`), herkomst "aanname casus".
   - Alle acht doelen krijgen hetzelfde niveau. Een verschil per doel is formule v3 (PR 16, niet op main).
   - De selectie volgt nog `selectie.niveau`. Wijkt de matrix daarvan af, dan staat bij elk doel `afwijkingAanname`.
   - De inkoper mag afwijken, maar alleen met een reden en nooit onder de wettelijke ondergrens. Elke afwijking wordt gelogd.
3. **Selectie:** Octavians `selecteer.py`, gedraaid bij het bouwen. Uitvoer: `systeem/data/selectie-<casus>.json` met de gekozen clausules en de afvallers met reden.
4. **Meetbaar maken** (`src/meetbaar.js`), per gekozen clausule:
   1. **Open plekken vinden en indelen:** `[INVULLEN: x]` (ook zonder label) en termen uit de lijst `VAGE_TERMEN`. Elke open plek krijgt eerst een **soort** (vaste regel, geen model):
      - `aanbestedingsfeit`: komt uit de invoer van de inkoper, met gewone code. Voorbeelden: ingangsdatum, looptijd en verlengingen, arrondissement, prijs en facturering, afwijking van de aansprakelijkheid. GIBIT of ARBIT en VNG- of rijksmodel volgen uit `bestuurslaag`. Ontbreekt het feit, dan blijft de plek open met "in te vullen door inkoper".
      - `profielkeuze`: komt uit het niveauprofiel, bijvoorbeeld start- en doelniveau in `groeipad-seal`.
      - `inschrijver`: blijft open met "in te vullen door inschrijver", bijvoorbeeld de tabel in bijlage D of het exitplan in bijlage F.
      - `beleidskeuze`: een keuze van de inkoper waar bronnen hooguit een voorbeeld geven, zoals het gunningsgewicht of het aantal aanbieders bij een marktconsultatie. Het systeem toont het voorbeeld met citaat, maar stelt geen waarde voor.
      - `meetwaarde`: een termijn, percentage, aantal uren of andere grootheid die een norm of eerdere aanbesteding noemt. **Alleen deze gaan door stap 2–5 en de Metis-ronde.**
   2. **Bronnen kiezen:** de regeltabel `MEETREGELS` (een regel van ons, geen bron) koppelt elke meetwaarde aan een **grootheid** (beschikbaarheid, hersteltijd, herstelpunt, meldtermijn incident, exittermijn, vernietigingstermijn, geheimhoudingsduur, …). De koppeling gebruikt het label en de tekst rond de open plek (bijvoorbeeld "[INVULLEN: aantal] uur na ontdekking"), **nooit het clausule-id**: Octavian hergenereert `eisen.yaml` (PR 16 heeft al 63 open plekken). Dezelfde grootheid in twee clausules (bijvoorbeeld beschikbaarheid in `beschikbaarheid`, `ict-beschikbaarheid` en `bijlage-c`) krijgt één voorstel. Per grootheid staan in de tabel de toegestane bronnen en de zoekvraag. BM25 haalt dan passages op, alleen uit die bronnen.
   3. **Waarde voorstellen:** het taalmodel stelt een waarde voor, **uitsluitend uit die passages**, met een letterlijk citaat. Staat er geen waarde in de passages, dan antwoordt het "geen waarde in de bronnen". Noemen meer bronnen een waarde, dan geeft het hoogstens drie kandidaten, elk uit een andere bron; elke kandidaat wordt apart gecontroleerd, een vaste regel (niet het model) zet ze op volgorde en de ambtenaar kiest.
   4. **Code controleert twee dingen:** (a) het citaat staat letterlijk in de bron (`vindCitaat`); (b) de waarde staat in het citaat. Voor (b) worden Nederlandse getallen en eenheden genormaliseerd: "vier uur" = "4 uur", "99,5 procent" = "99,5%" = "99.5%", "dertig dagen" = "30 dagen", "één werkdag" = "1 werkdag". Faalt (b), dan wordt het voorstel gemarkeerd en is de zekerheid laag.
   5. **Zekerheid:** een percentage volgens een vaste regel (§5), niet volgens een model.
   6. **Bewijs en bewijsmoment:** de regeltabel `BEWIJSREGELS` geeft per onderwerp het bewijsmiddel (conformiteitsverklaring, certificaat "of gelijkwaardig", auditrapport, exittest, bijlage D) en het moment (inschrijving, verificatie vóór definitieve gunning, jaarlijks tijdens de uitvoering, exit). Waar de VNG-handreiking een "Bewijs" of "Aan te leveren bij aanbesteding" noemt, komt dat citaat erbij.
   7. **SOV-koppeling:** het doel komt uit Octavians bronveld (bijvoorbeeld "SOV-3"), de vorm (minimumeis of gunningscriterium) uit het profiel.
   8. **Soort regel in het bestek** (brief §6.2), per clausule: `contractbepaling`, `knock-out-eis`, `gunningscriterium`, `uitvoeringsvoorwaarde` of `voorbereiding` (bijvoorbeeld de marktconsultatie, die niet in het bestek staat). De meeste van Octavians teksten zijn contractartikelen (113 artikelen, 6 bijlagen). Het bewijsmoment hangt van deze soort af.
5. **Dekking:** wettelijke plichten uit `wet.js` die geen gekozen clausule dekt, worden gemeld als "niet gedekt", met bron. Ze worden nooit stil weggelaten.
6. **Metis-kansen:** na de chataanroepen beoordeelt Metis of de gecontroleerde kandidaten bij de open plek passen. In een aparte stap beoordeelt het ook elke gekozen clausule (toetsbaar, maas, uitsluiting, relevant) en vraagt het bij afgevallen clausules of ze toch bij de opdracht horen. Alleen een signaal; zie hieronder.
7. **Beoordeling:** de ambtenaar beoordeelt elke open plek: akkoord, andere waarde (met reden) of afwijzen. Een aangepaste waarde krijgt het label "aangepast door ambtenaar".
8. **PvE:** per clausule de tekst met de ingevulde waarden, plus meetmethode, bewijs, moment, SOV-doel, vorm en bronnen. Export als JSON, CSV en Markdown.

## 4. Bronnen

- **Wet en norm:** het bestaande corpus: CSF en de implementatiegids, VNG-handreiking, GIBIT, BIO2, ARVODI, ARBIT, Aanbestedingswet, Gids Proportionaliteit, AVG, Data Act, Rijkscloudbeleid en Forum Standaardisatie. **Nieuw:** het *DICTU Toetsingsinstrument Soevereiniteit Clouddiensten* v1.0.1 (openbare PDF). Dat heeft vijf dimensies met niveaus 1–5 en deels meetbare criteria. Een openbare "Soeverein-app" met criteria is niet gevonden.
- **Precedenten (eerdere aanbestedingen):**
  - Welke: Hilversum ESB, de Den Haag-stukken en de HenT-aankondigingen.
  - Leave-one-out: een aanbesteding is nooit bron voor zichzelf (`casus.uitsluitenBronnen`).
  - Een precedent alleen is nooit genoeg: de zekerheid krijgt een plafond en het label wordt "alleen precedent".
- **Documenten van de inkoper:** per sessie, met het label "document van de inkoper".
- **Nooit een bron:**
  - Octavians clausuletekst zelf (die is het onderwerp);
  - de site-sjablonen;
  - velden over SVB of ATLAS (alleen via Alkemio gedeeld).

### Toetsantwoorden B3 en B7 als bron (vaste regel)

Vraagt de inkoper zich af hoe snel herstel moet (B7, B3), dan is dat antwoord zijn eigen norm. `src/toets-b.js` zet het
met een tabel om in een waarde: de grens van de gekozen band, de langste duur die hij nog accepteert. Een open band geeft
geen waarde. Per grootheid (`hersteltijd`, `herstelpunt`) komt er hoogstens één kandidaat bij, soort `inkoper`, 80%,
met B7 vóór B3. Daarna gelden de gewone ordening en Metis per waarde. Geen taalmodel vult de toets in of leidt er een
waarde uit af; de redeneerboom toont de stap met `wie: regel`. Het systeem rekent werkuren niet om in uren. Details:
`CONTRACT.md`, "Toetsantwoorden".

Grens: B7 stelt twee vragen (hersteltijd en dataverlies) en kent maar één antwoord. Dezelfde bovengrens gaat dus naar
beide grootheden. De ambtenaar kan elk apart aanpassen.

## 5. Zekerheid (vaste regel)

| Basis van de waarde | Zekerheid |
|---|---|
| Wettekst noemt de waarde | 95% |
| Norm of handreiking noemt de waarde | 85% |
| Document of toetsantwoord (B3, B7) van de inkoper | 80% |
| Precedent in ≥ 2 andere aanbestedingen | 70% |
| Precedent in 1 andere aanbesteding | 55% |
| Citaat klopt, maar de waarde staat er niet letterlijk in | max. 30%, gemarkeerd |
| Geen bron | 0%: de ambtenaar vult in |

De pagina noemt dit "zekerheid volgens regel", niet een gekalibreerde kans.

### Metis-kansen (signaal)

Metis is het beslismodel van GreenPT (`/v1/systemone`). Het geeft kansen op ja/nee-vragen. Per grootheid
(één open meetwaarde, soms gebruikt in meer clausules) beoordeelt het elke gecontroleerde kandidaat:
`Past kandidaat n ("waarde") bij de open plek?` De criteria zijn:

| Criterium | Betekenis |
|---|---|
| `true` | Het citaat gaat over hetzelfde als wat de clausule op de open plek regelt, en de waarde is daarvoor bedoeld. |
| `false` | Het citaat gaat over iets anders (ander onderwerp, andere partij of ander doel), of de waarde is daar niet voor bedoeld. |

Een gecontroleerde kandidaat heeft hier een gevonden citaat. Ook een waarde die niet letterlijk in dat citaat staat,
kan dus een Metis-kans krijgen. De bestaande markering en zekerheid blijven staan.

Metis beoordeelt alle kandidaten samen. Bij meer kandidaten zijn er twee rondes: de regelvolgorde en omgekeerd.
`metis.kans` is het gemiddelde; `metis.kansen` bevat de twee kansen. `metis.spreiding` is het absolute verschil.
De code rondt de rondekansen en daarna het gemiddelde en verschil af op drie decimalen. Bij één kandidaat is er één
aanroep, één kans en `spreiding: null`.

Waarom twee rondes: een proef op 9 dec 2026 liet zien dat de bovenste kandidaat een duwtje krijgt. AVG 72 uur kreeg
0,17 als tweede kandidaat en 0,59 als eerste. Dezelfde vraag twee keer gaf exact dezelfde kansen. Metis was in die
proef deterministisch; de code garandeert dat niet voor de externe dienst. Omkeren maakt de invloed van de volgorde
zichtbaar. Bij drie kandidaten blijft de middelste in beide rondes in het midden.

Naar Metis gaan alleen de naam van de grootheid, de eenheid, maximaal drie contexten rond de open plek met
`[OPEN PLEK]` (clausuletitel en maximaal 300 tekens aan elke kant), en de kandidaten (nummer, waarde, citaat en titel
van de bron). Nooit SVB- of ATLAS-velden. Er gaan geen zekerheden of beoordelingen mee.

Metis verandert nooit de waarde, de volgorde van de kandidaten, de zekerheid of de selectie. Vaste regels zetten
wel vlaggen op het voorstel, op basis van de bovenste waarde:

| Vlag | Vaste drempel |
|---|---|
| `past-twijfel` | Kans onder 0,5. |
| `alternatief-past-beter` | Een alternatief scoort minstens 0,25 hoger. |
| `wisselvallig` | Spreiding van 0,3 of meer. |

`beoordelingsvolgorde.ids` geeft de volgorde voor de ambtenaar: eerst gevlagd, binnen die groep de laagste kans van de
bovenste waarde, dan de overige voorstellen met kans op dezelfde manier. Bij gelijke kans beslist de regeltabel.
Voorstellen zonder kans komen achteraan, in de volgorde van de regeltabel. De kandidatenlijst blijft gelijk.

Toon twee maten naast elkaar: **zekerheid volgens regel** zegt hoe sterk de bron is; **kans volgens Metis** zegt of
de waarde bij deze open plek past. De Metis-kansen zijn niet gekalibreerd. Bij meerdere kandidaten zijn ze relatief
ten opzichte van elkaar. Een kans is nooit een beslissing; de ambtenaar beoordeelt elke waarde.

Mislukt een ronde, dan krijgt het voorstel `signalen.bron: 'niet-gedraaid'`, lege `vlaggen` en een `reden`, en
geen gedeeltelijke kansen. Andere voorstellen gaan door.
Ook zonder geschikte provider of gecontroleerde waarde staat er een reden. De API bewaart het Meetbaar ondanks een
Metis-fout. `meetbaar.metis` telt verbruik en fouten; logstappen met `wie: 'metis'` leggen de uitkomst vast.
Een nieuwe ronde vervangt de vorige: de module wist eerst alle oude kansen, signalen en Metis-stappen van deze ronde
(`actie: 'kans'`). Er blijft dus nooit een oude kans staan naast `signalen.bron: 'niet-gedraaid'`. De ronde per
clausule hieronder blijft staan.

De API doet eerst de chataanroepen, daarna Metis (maximaal vier tegelijk per fase). De huidige regeltabel heeft
14 grootheden: hoogstens 14 chataanroepen en 28 Metis-aanroepen (twee per grootheid). Dat zijn samen 42 subrequests,
zonder herhaalpogingen binnen de grens van 50 van het gratis Workers-plan. De provider probeert bij HTTP 429 of
5xx eenmaal opnieuw; die extra HTTP-verzoeken tellen niet apart in `aanroepen` en kunnen de grens overschrijden.
De 12 voorstellen met een gecontroleerde waarde in opname 3 vragen hoogstens 24 Metis-aanroepen; het zijn er 19
doordat vijf voorstellen maar één kandidaat hebben.

Na akkoord of een gekozen alternatief bewaart `beoordeling.metisKans` de kans van die waarde (`null` zonder kans).
Een eigen waarde heeft dit veld niet. De PvE-JSON draagt `clausules[].plekken[].metisKans` bij een passende ingevulde
waarde uit een voorstel of alternatief, en ook bij een nog niet beoordeeld voorstel. Bij een eigen waarde ontbreekt
het veld. Markdown en CSV bevatten geen Metis-kansen: dat zijn de documenten voor inschrijvers. De JSON blijft
bewust het volledige dossier voor de ambtenaar, met alle Metis-signalen (besluit 9 dec); hij gaat niet naar
inschrijvers.

#### Tweede ronde: per gekozen clausule

Los van de ronde per waarde krijgt elke gekozen clausule (72 in de demo) één Metis-aanroep met vier ja/nee-vragen.
De letterlijke vragen en criteria staan in `CLAUSULE_VRAGEN` (`src/meetbaar-metis.js`); ze zijn zo op 9 dec 2026 live
beproefd.

| Vraag | Wat | Vlag (vaste drempel) |
|---|---|---|
| `toetsbaar` | Kan een beoordelaar met het genoemde bewijs vaststellen of de leverancier voldoet? | `niet-toetsbaar`: onder 0,5 |
| `maas` | Kan een leverancier de eis ontwijken? | `maas`: 0,5 of hoger |
| `uitsluiting` | Sluit de clausule uit op nationaliteit, vestigingsplaats of eigendom in plaats van op wat de dienst moet doen? | `uitsluiting`: 0,5 of hoger |
| `relevant` | Hoort de clausule bij deze opdracht? | `mogelijk-niet-relevant`: onder 0,5 |

Naar Metis gaan alleen de naam, tendersoort en het SEAL-niveau van de opdracht, en van de clausule de titel, de soort
regel, het bewijs, het moment en de leden. Op een open plek staat de waarde die er nu in zit (voorstel of ingevuld
feit), anders `[nog in te vullen: …]`; de variabelen zijn die van het PvE. Nooit SVB- of ATLAS-velden.

Grenzen: een latere beoordeling door de ambtenaar verandert `plek.waarde` niet en de ronde draait niet vanzelf opnieuw;
de kansen gaan dus over het voorstel. Een onbekende variabele (`{{gegevens}}`) wordt `[nog in te vullen: …]`. De kansen
zijn niet gekalibreerd.

Ook hier is Metis alleen een signaal: selectie, tekst, soort regel, waarden en zekerheid blijven gelijk. Een vlag
`mogelijk-niet-relevant` haalt niets uit Octavians selectie; de regel beslist en de ambtenaar bespreekt het. Een
mislukte aanroep geeft die clausule `niet-gedraaid` met reden, zonder kansen; de rest gaat door.

Deze ronde is een aparte stap (`POST /api/meetbaar/:id/metis-clausules`), omdat het aanmaken al tot 42 subrequests
gebruikt van de 50 van het gratis Workers-plan. Hetzelfde eindpunt doet daarna de afvallers; per verzoek samen
hoogstens 40 aanroepen, en de aanroeper herhaalt tot klaar.
In de live-proef kostte een aanroep ongeveer 800 tokens en 0,2 tot 0,4 seconde.

#### Derde ronde: afgevallen clausules

Mist de vaste selectie iets? Voor afvallers door `R-TENDER`, `R-OMVANG`, `R-SCOPE`, `R-DATASOORT` en `R-VOORWAARDE`
stelt Metis alleen de vraag `relevant`, met de clausuletekst uit de bibliotheek. Bij 0,6 of hoger komt de vlag
`mogelijk-gemist`; de selectie verandert niet. `R-NIVEAU` slaan we over: dat zijn varianten van een ander niveau, waar
"past bij de opdracht" niets over zegt.

Waarom 0,6 en niet 0,5: in een live-proef van 9 dec gaven gekozen clausules meestal 0,64 tot 0,81. Van de 42 afvallers
door `R-TENDER` en `R-OMVANG` scoorden in die proef er 6 op 0,6 of hoger, onder meer `soc-beroepsgeheim` (0,75),
`ketenafhankelijkheid-laag` (0,75), `ict-leverancier-supply` (0,73) en `ict-ai-geen-training` (0,68). De drempel is niet
gekalibreerd.

In opname 3 staat deze ronde live (`--alleen-metis-afvallers`, 9 dec): 42 aanroepen, 11.761 invoertokens, ongeveer
0,15 Wh en 0 fouten. 31 afvallers door `R-NIVEAU` zijn overgeslagen. Zes afvallers kregen `mogelijk-gemist`; de
kansen zijn dezelfde als in de proef, op één na (0,72 tegen 0,73; waarschijnlijk doordat de tekst nu met ingevulde
variabelen gaat):

| Afvaller | Regel | Kans relevant |
|---|---|---|
| `soc-beroepsgeheim` | R-TENDER | 0,75 |
| `ketenafhankelijkheid-laag` | R-OMVANG | 0,75 |
| `ict-leverancier-supply` | R-TENDER | 0,72 |
| `ict-ai-geen-training` | R-TENDER | 0,68 |
| `keten-3` | R-OMVANG | 0,68 |
| `rijk-geheimhouding-belasting` | R-TENDER | 0,61 |

Of de regel terecht wegliet, hangt van de opdracht af. Een gemeentelijk zaaksysteem kan zaken uit het sociaal domein
bevatten, en dan is beroepsgeheim wel aan de orde; belastinggegevens van het Rijk horen er niet in. Daarom zegt de vlag
"bespreek het" en verandert ze niets aan de selectie.

**Opname 3** (`ui/proef/meetbaar-zaaksysteem-saas.json`): alleen de Metis-rondes zijn toegevoegd; de chataanroepen zijn
niet opnieuw gedaan. Per ronde apart: per waarde 19 aanroepen (0,13 Wh), per gekozen clausule 46 (36.618 tokens,
0,40 Wh, 18 gevlagd), per afvaller 42 (0,15 Wh, 6 mogelijk gemist). Hieronder de ronde per waarde (`--alleen-metis`). De opname telt 19 Metis-aanroepen, 10.555 invoertokens,
ongeveer 0,13 Wh en 0 fouten. Er zijn 12 voorstellen met kans en 3 gevlagde voorstellen:

| Grootheid | Bovenste waarde | Zekerheid volgens regel | Kans volgens Metis | Spreiding | Vlaggen |
|---|---|---|---|---|---|
| Storingsdienst | GIBIT: werkdagen tussen 09.00-17.00 uur | 85% | 0,206 | 0,004 | `past-twijfel`, `alternatief-past-beter` |
| Overgangsperiode bij sancties | Data Act: zeven maanden | 95% | 0,341 | geen (één ronde) | `past-twijfel` |
| Exporttermijn | 30 dagen | 80% | 0,407 | 0,541 | `past-twijfel`, `wisselvallig` |

Bij storingsdienst gaat het GIBIT-citaat over de bereikbaarheid van onderhoudspersoneel. De open plek gaat juist over
een storingsdienst buiten helpdesktijden. Het Hilversum-alternatief "buiten de openingstijden van de helpdesk" krijgt
0,870: die tekst gaat wel over het goede onderwerp, maar noemt geen uren of reactietijd. Metis vond dus dat de
GIBIT-waarde over iets anders gaat; een meetbare waarde (een tijdvenster) moet de ambtenaar nog kiezen. Bij exporttermijn waren de rondekansen 0,677 en 0,136. De Data Act-waarde laat zien waarom bronsterkte en
passen bij de open plek afzonderlijk worden getoond.

## 6. Wie beslist

- **Vaste regel:**
  - het niveau (formule of aanname);
  - de selectie (Octavian);
  - welke bronnen per open plek (`MEETREGELS`);
  - het bewijsmoment (`BEWIJSREGELS`);
  - de zekerheid;
  - de Metis-vlaggen en de volgorde van beoordelen.
- **Taalmodel (GreenPT):** stelt een waarde voor uit gegeven passages, met citaat. Het beslist niets.
- **Metis (GreenPT):** geeft kansen op passen bij de open plek, per clausule op toetsbaar, maas, uitsluiting en
  relevant, en per afvaller op relevant. Het beslist niets en geeft alleen een signaal.
- **Code:** de citaat- en de waardecontrole.
- **Ambtenaar:** keurt elke waarde goed, past haar aan of wijst haar af.

## 7. Afspraak met Octavian: de open plek is een interface

`[INVULLEN: label]` in `eisen.yaml` is nu de koppeling tussen zijn bibliotheek en ons systeem. Afspraken:
- Hij houdt die schrijfwijze aan.
- Een label zegt welke grootheid er hoort (liefst met de eenheid erachter, bijvoorbeeld "[INVULLEN: aantal] uur").
- Nieuwe labels zijn welkom: wat onze tabel niet kent, toont het systeem als "onbekende open plek, in te vullen door inkoper", nooit stil.
- Een standaardwaarde in het label (`[INVULLEN: aantal, voorstel 6]`) telt niet mee voor de herkenning en wordt nooit een voorstel: een voorstel heeft altijd een citaat uit een bron.

## 7a. Bibliotheek van 141 (10 dec)

- **De API kent 141 clausules** (`data/clausules.json`, gebouwd met `scripts/bouw_selectie.py` uit `eisen.yaml` na Octavians PR 11). Alle 119 ids van 9 dec bestaan nog, dus de site mag 119 of 141 ids sturen.
- **De opnames blijven op de bibliotheek van 9 dec (119); de selectiebestanden niet.** `ui/proef/meetbaar-zaaksysteem-saas.json` en `ui/proef/meetbaar-bag-purmerend.json` zijn live-runs op 119 eisen en zijn niet opnieuw opgenomen. `data/selectie-*.json` staan sinds Octavians PR 11 op 141 (BAG 66 gekozen, zaaksysteem 72). Daarom vergelijken `test/proef-*.test.js` de opnames met de vastgezette casussen van 119 eisen (`casussen/*-119-eisen.md`). Een nieuwe opname op 141 vraagt een live-run en het bewust omzetten van de pinnen.
- **Herkenning.** Octavian herschreef veel teksten. Drie grootheden vielen daardoor weg en zijn hersteld; oude en nieuwe zin worden allebei herkend (`test/meetregels-141.test.js`):
  - `meldtermijn-incident`: "meldt elk incident … uiterlijk binnen [] uur nadat" en, op niveau 0, "meldt een incident binnen [] uur aan";
  - `meldtermijn-zeggenschap`: "ten minste [] maanden voor de wijziging";
  - `overgangsperiode-sanctie`: "blijft de dienst bovendien ten minste [] maanden werken", in een lid over sancties of blokkades.
- **Eén valse herkenning voorkomen.** Een kaal label `datum` is alleen de ingangsdatum na "gaat in op". "Voorwaardelijk bewijs geldt tot uiterlijk [datum]" (`bewijs`, `bewijs-actueel`) en "uiterlijk op [datum] aan SEAL-…" (`groeipad-seal`) zijn nu onbekend in plaats van de ingangsdatum van het contract.
- **Onder een bestaande regel gebracht:** "volgens het model [VNG of rijksmodel]" is het aanbestedingsfeit verwerkersovereenkomst. Een boete als percentage van de vergoeding, in dezelfde zin als "boete", is een beleidskeuze (`beleid-boetepercentage`).
- **Vergelijking per casus** (mock, de 46 ids van de opname op 119, oude tegen nieuwe teksten):

  | | zaaksysteem 9 dec | zaaksysteem 141 | BAG 9 dec | BAG 141 |
  |---|---|---|---|---|
  | open plekken | 36 | 60 | 37 | 64 |
  | meetwaarde | 21 | 21 | 20 | 20 |
  | aanbestedingsfeit | 9 | 10 | 9 | 10 |
  | beleidskeuze | 4 | 8 | 3 | 7 |
  | inschrijver | 2 | 2 | 2 | 2 |
  | onbekend | 0 | 19 | 3 | 25 |
  | grootheden (met voorstel) | 14 (13) | 14 (13) | 13 (12) | 13 (12) |
  | dekking (gedekt van totaal) | 2 van 3 | 2 van 3 | 2 van 3 | 2 van 3 |
  | vage termen | 4 | 7 | 4 | 7 |

  Dezelfde grootheden krijgen een voorstel (alleen storingsdienst niet, zoals op 9 dec). De extra onbekende plekken zijn nieuwe plekken in herschreven teksten, geen verloren herkenning.
- **De 22 nieuwe clausules** hebben samen 15 open plekken. Alleen de drie boetes in `sancties` worden herkend (beleidskeuze: twee boetebedragen en één boetepercentage); de andere 12 zijn onbekend, in te vullen door de inkoper. Geen ervan valt onder een bestaande grootheid. 14 nieuwe clausules hebben geen open plek.
- **Kandidaten voor een nieuwe grootheid** (niet gebouwd; elke grootheid kost een chataanroep en vraagt bronnen): de duur van de medewerking aan de overstap (`dataoverdracht`, `exitplan-1`, `exitplan-3`, `sancties`, `zeggenschap`), de bewaartermijn van logs (`logboek`, `ict-toegangslogging`), de termijn om bevindingen of gebreken te herstellen (`backup`, `audit-1`, `audit-2`, `exitplan-1`, `exitplan-3`) en de grenzen van de aansprakelijkheid.

## 8. Inperking voor donderdag 11:00

- Metis zit in de API en in opname 3 (zaaksysteem) en opname 4 (BAG Purmerend). De demo speelt de opnames af. De beoordeling en het PvE draaien in de browser, met de portable core (`meetbaar.js`, `meetbaar-pve.js`).
- Bijgewerkt (9 dec, 21:00): de API bestaat toch al, maar is niet gedeployd. Eindpunten: `POST /api/meetbaar`, `GET /api/meetbaar/:id`, het oordeel per voorstel, het profiel en de PvE-export. Zie `CONTRACT.md` en, voor Octavian, `KOPPELING-SITE.md`. De site roept nog de oude stroom aan.
- Later, niet voor donderdag:
  - de site zelf laten aanroepen (Octavians PR 11);
  - het uitfaseren van `analyse.js`;
- De kansen en vlaggen zijn beschikbaar in de opname. De site-koppeling moet de twee maten en de beoordelingsvolgorde tonen zoals in `KOPPELING-SITE.md`.
- De dekking is een vaste lijst uit `wet.js`.

## 9. Demo-casus (donderdag, afgespeelde opname)

- **Hoofdcasus: zaaksysteem als SaaS.**
  - Dit is de persona van de challenge. De waarden zijn zelf gekozen en zo gelabeld.
  - Aanname SEAL-3, tendersoort `ict-zaak`.
  - Octavians selectie geeft 72 clausules (`data/selectie-zaaksysteem-saas.json`, gemaakt met `scripts/bouw_selectie.py`). 43 daarvan hebben samen 87 open plekken, en 15 verwijzen naar een SOV-doel.
- **Contrast: BAG Purmerend, SEAL-2** (`casussen/bag-purmerend.json`, `data/selectie-bag-purmerend.json`). Dit is Octavians casus, een echte TenderNed-aanbesteding (TN-569372).
  - 66 clausules en 75 afvallers, gelijk aan `contracten/casussen/bag-purmerend.md` (bibliotheek van 141 eisen). De opname hieronder is nog van de vorige bibliotheek van 119 eisen (46 clausules en 73 afvallers, vastgezet in `casussen/bag-purmerend-119-eisen.md`): daarin zaten 8 clausules alleen in de ene casus en 8 alleen in de andere.
  - De toetsantwoorden B3 en B7 zijn voorbeeldantwoorden van het team, niet van de gemeente.
  - **Opname 4** (`ui/proef/meetbaar-bag-purmerend.json`, live op 9 dec, deepseek-v4.1-flash-1017):
    - 37 open plekken en 13 grootheden. 10 krijgen een voorstel, 3 geen waarde. 13 chataanroepen, 0,77 Wh.
    - Hersteltijd en herstelpunt krijgen "24 uur" uit het voorbeeld-toetsantwoord B7 (80%). B3 ("16 werkuren")
      valt bij hersteltijd af volgens de vaste voorkeur; GIBIT's "16 werkuren" blijft het alternatief.
    - Metis per waarde: 15 aanroepen, 2 gevlagd (storingsdienst, overgangsperiode-sanctie).
    - Metis per clausule: 46 aanroepen, 18 gevlagd (3 niet toetsbaar, 13 maas, 1 uitsluiting, 2 mogelijk niet relevant).
    - Metis per afvaller: 30 aanroepen, 43 op niveau overgeslagen, 11 "mogelijk gemist". Daaronder
      `ict-datakwaliteit-terugmelden` en `basisregistratie-bsn`: bij een basisregistratie als de BAG een signaal om
      R-TENDER te bespreken.
    - `test/proef-bag.test.js` zet deze cijfers vast.

## 10. Modules

| Bestand | Wat |
|---|---|
| `src/meetbaar.js` | Kern: open plekken, passages, voorstel, controles, zekerheid, bewijs, dekking |
| `src/meetbaar-metis.js` | Metis-kansen per waarde, per clausule en per afvaller, vaste vlaggen en volgorde van beoordelen; verandert geen kandidaat, clausuletekst of selectie |
| `src/toets-b.js` | Toetsvragen B3 en B7 (letterlijk, CC BY 4.0), de vaste tabel antwoord → waarde, validatie van `casus.toets` |
| `src/matrix-kd.js` | Port van de voorlopige matrix K×D versie 2: toets → K en D → SEAL-eis en streefniveau, met de toegepaste regels; validatie van `casus.kd` |
| `src/meetregels.js` | `MEETREGELS` (grootheden), `SOORT_REGELS` (open plek → soort), `BEWIJSREGELS`, `VAGE_TERMEN` (alleen data + kleine helpers) |
| `scripts/bouw_selectie.py` | Draait `selecteer.py` per casus met een blok `selectie` → `data/selectie-<casus>.json` (zonder `svb`) |
| `scripts/bouw-bronnen.mjs` | DICTU-toetsingsinstrument erbij, precedenten gemarkeerd, leave-one-out |
| `src/api.js` | Eindpunten voor meetbaar maken, beoordelen per open plek en PvE |
| `scripts/meetbaar-proef.mjs` | Chat en Metis → opname; `--alleen-metis` voegt alleen de drie Metis-rondes toe, `--alleen-metis-afvallers` alleen die per afvaller |
| `ui/` | Eén pagina: gids en Proeflab samen |

Uitfaseren zodra de site-koppeling over is: de catalogus-eerst-stroom (`analyse.js` met `regels-vng.js`, `regels-sjabloon.js`, `kandidaat-passages.json`, `catalogus-vng.json`).
