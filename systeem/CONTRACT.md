# Ons systeem: API-contract (v0.1, 9 dec 2026)

De backend van "Ons systeem". De wizard (`sites/wizard/`) praat ermee via JSON. De wizard is een [niet-actieve sitevariant](../sites/README.md).
Veldnamen zijn Nederlands. Alles hier is stabiel, tenzij er *(kan veranderen)* bij staat.

De site kiest de clausules met vaste regels; ons systeem maakt ze **meetbaar**, met een bron bij elke waarde (ontwerp:
`ONTWERP-MEETBAAR.md`, eindpunten `/api/meetbaar…`, sectie "Meetbaar"). Hoe de site dit aanroept, staat in
`KOPPELING-SITE.md`.

De live Worker op https://ons-systeem.goals-app.workers.dev draait sinds 10 december 2026, rond 11:05, `main` op
`543a5ae` (versie `03a47b2f`, uitgerold met `npm run deploy`: alleen API en eigen schermen, niet de site). Daarvoor
draaide versie `8eacba66` (10 december, 01:19). Rooktest na de uitrol: `/api/status` geeft GreenPT beschikbaar,
18 bronnen, 2.907 passages en 141 clausules. De `/kantoor/*`-routes zitten niet in de Worker (het Kantoor is een
concept). Dit contract beschrijft de code in de repository.

## Eindpunten

Fouten: HTTP 4xx/5xx met `{ "fout": "bericht in het Nederlands", "code": "machine_code" }`.
Id's in paden zijn URL-gecodeerd (id's van voorstellen bevatten `:`).
Een verzoek is hoogstens 1.000.000 bytes (413 `te_groot`).

### Algemeen

| Methode | Pad | Wat het doet |
|---|---|---|
| GET | `/api/status` | Versie, of GreenPT is ingesteld, modellen, aantallen bronnen en clausules |
| GET | `/api/bronnen` | Metadata van het bronnencorpus (geen volledige tekst) |
| GET | `/api/bronnen/:bronId/context?citaat=…` | Het citaat met de tekst eromheen uit de opgeslagen bron, om naast elkaar te controleren |

### Meetbaar

| Methode | Pad | Wat het doet |
|---|---|---|
| POST | `/api/meetbaar` | Maakt de gekozen clausules meetbaar, bewaart het resultaat en geeft het terug (201) met een `id` (`mb_…`). Body: zie "Aanvraag" |
| GET | `/api/meetbaar/:id` | Het huidige resultaat |
| POST | `/api/meetbaar/:id/voorstellen/:voorstelId/oordeel` | Body `{ "oordeel": "akkoord" \| "andere-waarde" \| "afgewezen", "waarde"?: "…", "alternatief"?: 0, "reden"?: "…", "door": "naam" }`. `alternatief` is de index in `voorstel.alternatieven`; alleen bij `andere-waarde`, in plaats van `waarde`. Geeft het bijgewerkte resultaat |
| POST | `/api/meetbaar/:id/metis-clausules` | Metis-controle van de gekozen clausules en daarna van de afvallers, samen hoogstens 40 aanroepen per verzoek. Body (mag ontbreken) `{ "opnieuw"?: boolean }`. Geeft het bijgewerkte resultaat; herhaal tot `metisVoortgang.klaar` |
| POST | `/api/meetbaar/:id/profiel` | Body `{ "doel": "SOV-3", "niveau": 4, "reden": "…", "door": "naam" }`. Geeft het bijgewerkte resultaat. De selectie wordt niet opnieuw gedraaid |
| GET | `/api/meetbaar/:id/pve?formaat=json\|csv\|md` | PvE als download (standaard `json`) |
| GET | `/api/meetbaar/:id/seal-eisen` | De SEAL-eisen per soevereiniteitsdoel, berekend uit het opgeslagen profiel. Zie "SEAL-eisen bij een Meetbaar" |

### Tenderspecifiek

| Methode | Pad | Wat het doet |
|---|---|---|
| POST | `/api/tenderspecifiek` | Stelt tenderspecifieke SMART-eisen voor naast de gekozen clausules. Staatloos: er wordt niets bewaard. Zie "Tenderspecifieke eisen" |

| Status en `code` | Wanneer |
|---|---|
| 400 `ongeldige_invoer`, `ontbrekend_veld`, `onbekend_veld` | De body klopt niet. Onbekende velden worden geweigerd, zodat een tikfout niet stil blijft |
| 400 `onbekende_clausule`, `dubbele_clausule`, `tegenstrijdige_selectie` | `gekozen` bevat een id dat niet in `data/clausules.json` staat, een id staat er dubbel in, of een id is ook een afvaller |
| 400 `ongeldig_oordeel`, `geen_waarde`, `ongeldig_alternatief`, `onbekend_doel`, `onder_ondergrens`, `onbekend_formaat` | Oordeel, profielwijziging of exportformaat kan niet |
| 404 `onbekend_meetbaar`, `onbekend_voorstel` | Het id bestaat niet (meer) |
| 413 `te_groot` | Een tekst of lijst is te lang (zie de grenzen bij "Aanvraag") |
| 502 `ai_fout` | Alle modelaanroepen zijn mislukt; er is niets bewaard |
| 503 `geen_provider` | Geen `GREENPT_API_KEY`: er is niets gedraaid en niets bewaard. Er is **geen** stille terugval op de mock |

De mock-provider draait alleen lokaal met `--mock` en in tests, nooit in de Worker. Een mockresultaat draagt `mock: true`
en `mockUitleg`; het PvE zegt het in de tekst (`meta.mock`, een regel in Markdown en CSV) en in de bestandsnaam (`…-mock`).

Er is geen aanmelding: wie het `id` kent, kan het resultaat lezen en beoordelen. `door` is een opgegeven naam, geen
geverifieerde identiteit.

## Limiet

De Worker staat open zonder aanmelding, dus de eindpunten die een betaald taalmodel aanroepen hebben een limiet
(`src/limiet.js`): `POST /api/tenderspecifiek`, `POST /api/meetbaar` en `POST /api/meetbaar/:id/metis-clausules`.
Oordelen, profielwijzigingen en alle andere paden tellen niet.

- Per IP-adres hoogstens 20 verzoeken per 10 minuten, samen voor deze eindpunten.
- Voor iedereen samen hoogstens 400 verzoeken per dag (UTC). Per IP geweigerde verzoeken tellen daar niet in mee.
- Vaste vensters: rond een grens kunnen kort na elkaar tweemaal zoveel verzoeken doorgaan.

Daarboven: HTTP 429 met `{ "fout": "… Probeer het over … opnieuw.", "code": "te_veel_verzoeken" }` en de header
`Retry-After` (seconden). Kan de teller niet worden gelezen of geschreven, dan gaat het verzoek bewust door, met de
header `X-Limiet: niet-gecontroleerd` en de fout in het log. In D1 staat een hash van het IP-adres (een pseudoniem).
Lokaal telt de server in het geheugen; `--zonder-limiet` zet de limiet uit.

## Draaien

- Lokaal: `cd systeem && npm start` → http://localhost:8787 levert `sites/wizard/` en `/api/*`. Met `-- --mock` zonder sleutel en netwerk.
- Proefrun zonder server: `npm run proef:meetbaar -- --casus zaaksysteem-saas --mock`.
- GreenPT: zet `GREENPT_API_KEY` in `systeem/.env` (nooit committen). Zonder sleutel geeft `POST /api/meetbaar` 503.
  Het model komt uit `GREENPT_CHAT_MODEL`, anders `deepseek-v4.1-flash-1017` (het model van de live opnames).
- Gehost *(kan veranderen)*: één Cloudflare Worker die `sites/wizard/` en `/api/*` levert, beoordelingen in D1 (de tabel heet
  `analyses` om historische redenen; resultaten krijgen het voorvoegsel `mb_`), de sleutel als Worker-geheim.

## Meetbaar (v1, 10 dec 2026): gekozen clausules meetbaar maken

Ontwerp: `ONTWERP-MEETBAAR.md`. De code is de bron van de waarheid. Kern: `src/meetbaar.js` (`maakMeetbaar`), regeltabellen: `src/meetregels.js`,
Metis-kansen: `src/meetbaar-metis.js`, getallen en eenheden: `src/getallen.js`, PvE: `src/meetbaar-pve.js`. Alles is portable en draait ook in de browser op een
opname. De API-eindpunten (zie "Eindpunten") draaien dezelfde functies en bewaren het object hieronder.

Proef en opname: `node scripts/meetbaar-proef.mjs --casus zaaksysteem-saas [--mock] [--uit <pad>] [--alleen-metis | --alleen-metis-afvallers]`.
Een volledige proef draait chat en daarna Metis, per waarde, per clausule en per afvaller. `--alleen-metis` leest de bestaande opname
op het uitvoerpad en schrijft die terug met de drie Metis-rondes; de chataanroepen worden niet herhaald.
`--alleen-metis-afvallers` draait alleen de ronde per afvaller en laat de andere twee staan. De opname is
`{ versie: 'proeflab-meetbaar-1', gemaakt, mock, mockFouten?, casusId, meetbaar: Meetbaar, spoor: { systeem, aanroepen: [{ voorstelId, gebruiker, antwoord, afgekapt?, fout? }], passages: { <passageId>: { id, bronId, titel, plaats, tekst } }, metis: [{ voorstelId, volgorde, state, vragen, antwoorden, fout? }], metisClausules: [{ clausuleId, state, vragen, antwoorden, fout? }], metisAfvallers: [{ afvallerId, state, vragen, antwoorden, fout? }] } }`.
`volgorde` is `regelvolgorde` of `omgekeerd`; `antwoorden` bevat `{ id, kans }` of is `null` bij een fout.
Bij `--alleen-metis` komt ook `metisToegevoegd` (tijdstip) op de opname, bij `--alleen-metis-afvallers`
`metisAfvallersToegevoegd`. Dit spoor wordt niet door de API opgeslagen.

### Aanvraag (`POST /api/meetbaar`)

```json
{
  "casus": {
    "naam": "Zaaksysteem als SaaS",
    "organisatie": "Gemeente Voorbeeldstad",
    "bestuurslaag": "gemeente",
    "func": { "leveringsmodel": "saas", "persoonsgegevens": true, "tendersoort": "ict-zaak", "looptijdMaanden": 48 },
    "selectie": {
      "niveau": 3,
      "niveauHerkomst": "Eigen risicoafweging",
      "tendersoort": "ict-zaak",
      "scope": { "omvang": ["saas"], "schaal": { "applicaties": 1 }, "veldgroepen": ["bsn"], "datasoorten": ["persoonsgegevens"], "voorwaarden": {} }
    },
    "toets": { "beschikbaarheid": { "B3": "16-werkuren", "B7": "8-tot-24-uur" }, "herkomst": "inkoper" }
  },
  "gekozen": ["voorwerp", "rangorde", "duur"],
  "afvallers": [ { "id": "geen-persoonsgegevens", "titel": "…", "regel": "R-NIVEAU", "groep": "vervangen", "reden": "…", "zichtbaar": true } ],
  "inkoperDocumenten": [ { "titel": "BIA", "tekst": "…" } ]
}
```

| Veld | Waarden | Verplicht |
|---|---|---|
| `casus.naam` | hoogstens 200 tekens | ja |
| `casus.organisatie` | hoogstens 200 tekens | nee |
| `casus.bestuurslaag` | `gemeente`, `provincie`, `waterschap`, `rijk`. Mag ook in `func.bestuurslaag`; staan ze er allebei, dan moeten ze gelijk zijn | ja |
| `casus.func` | `leveringsmodel` (`saas`, `paas`, `iaas`, `on-premise`, `hosting`, `maatwerk`, verplicht) en `persoonsgegevens` (boolean, verplicht) voor de wettelijke plichten; optioneel `omschrijving` (hoogstens 4000 tekens), `tendersoort`, `onderdeel` (`kernsysteem`, `module`), `gegevenssoorten` (`openbaar`, `wettelijk`, `persoonsgegevens`, `bijzonder`, `staatsgeheim`), `koppelingen`, `waarde` (euro excl. btw), `looptijdMaanden`, `bestuurslaag`, `kritikaliteit` (`kritiek`, `kern`, `ondersteunend`), `bbn` (`BBN1`, `BBN2`, `BBN3`) | ja |
| `casus.func` (feiten) | `ingangsdatum`, `verlengingen: { aantal, maanden }`, `arrondissement`, `facturering`, `aansprakelijkheidAfwijking`: komen in de open plekken van de aanbestedingsfeiten | nee |
| `casus.selectie.niveau` | geheel getal 0–4 | ja |
| `casus.selectie.niveauHerkomst` | waar het niveau vandaan komt, hoogstens 1000 tekens | ja |
| `casus.selectie.tendersoort` | id van de tendersoort, of `null` | nee |
| `casus.selectie.scope` | `{ omvang, schaal: { applicaties, organisaties }, veldgroepen, datasoorten, voorwaarden }`, de vorm van `selecteer.py` | nee |
| `casus.toets` | antwoorden van de inkoper op toetsvraag B3 en/of B7: `{ beschikbaarheid: { B3?, B7? }, herkomst }`. Zie "Toetsantwoorden" | nee |
| `casus.kd` | invoer van de voorlopige matrix K×D versie 2: `{ stap0, vervangtijd, b, v, herkomst, … }`; zie "Invoer van de matrix (`casus.kd`)". Het niveauprofiel komt dan uit de matrix (`src/matrix-kd.js`); `selectie.niveau` blijft verplicht en stuurt de selectie | nee |
| `gekozen` | 1 tot 141 clausule-id's uit `data/clausules.json`, elk één keer | ja |
| `afvallers` | hoogstens 141, elk met `id` en `reden` (hoogstens 1000 tekens); `titel`, `regel`, `groep`, `zichtbaar` optioneel. De uitvoer van `CS.selectie` past zo | nee |
| `inkoperDocumenten` | hoogstens 5, elk hoogstens 60.000 tekens, samen hoogstens 120.000. De tekst wordt niet bewaard (wel de geciteerde zinnen), maar passages gaan naar het taalmodel | nee |

`voorbeeld` en `uitsluitenBronnen` kan de aanroeper niet meegeven: via de API is er dus geen leave-one-out.

### Invoer van de matrix (`casus.kd`)

De vorm van versie 1 (`urenZonder`, `d`) wordt geweigerd met `onbekend_veld`. De regels staan in
`seal-formule/MATRIX-K-D.md`; weggelaten optionele velden krijgen de standaard van `matrix.py`.

| Veld | Waarde | Verplicht |
|---|---|---|
| `stap0` | `kritiek`, `kern`, `ondersteunend`, `onbekend` | ja |
| `formeelKritiek` | `true` als het proces formeel als kritiek is aangewezen | nee |
| `vervangtijd` | band 0–4: tot 3 dagen, tot 2 weken, tot 3 maanden, tot een jaar, langer of onbekend | ja |
| `b` | scores 1–5 op `B3`, `B4`, `B7` van de toets; minstens één | ja, behalve bij `stap0: "onbekend"` |
| `v` | per `V1`…`V8`: `ja`, `nee` of `weet-ik-niet`. Een weggelaten vraag telt als `weet-ik-niet` (D4, melding "twijfel") | ja |
| `bijzonder`, `financieelOfInlog`, `staatsgeheim` | `true` of `false` | nee |
| `bsnAantal` | aantal personen met BSN in de gegevens; boven 1.000 is D3 | nee |
| `atlas` | `A`, `B`, `C` of `null` | nee |
| `integriteit` | 1–5; alleen 5 verhoogt | nee |
| `wettelijkMinimum` | 0–4 of `null` | nee |
| `verzwaring` | `true` bij openbare orde, veiligheid, justitie, opsporing, defensie of brongegevens van een basisregistratie | nee |
| `herkomst` | wie de antwoorden invulde, hoogstens 300 tekens | ja |
| `toelichting` | hoogstens 1000 tekens | nee |

Er is altijd een niveau: onbekend rekent met de hoogste waarde en zet `"twijfel"` in `bepaling.meldingen` (twee keer als
K en D allebei onzeker zijn, zoals `matrix.py`).

### Opgeslagen resultaat

Het antwoord is een `Meetbaar` (hieronder) met erbij: `id` (`mb_…`), `soort: "meetbaar"`, `status: "meetbaar"`,
`aangemaakt`, `bijgewerkt`, `invoer` (de gecontroleerde `casus`) en bij de mock `mock: true` met `mockUitleg`.
Modelaanroepen die mislukken terwijl andere slagen, staan als `status: "fout"` bij het voorstel en tellen in `ai.fouten`:
toon dan een waarschuwing. Dit gaat over de chataanroepen. Daarna draait de API `voegMetisToe` en bewaart ook bij
Metis-fouten het resultaat. Die fouten staan in `metis.fouten` en per voorstel in `signalen.reden`; ze veranderen de
bestaande `status` van het voorstel niet. De 502 hierboven gaat over mislukte chataanroepen vóór de Metis-ronde.

### Invoer van de kern (`maakMeetbaar`)

- `casus`: zoals `casussen/zaaksysteem-saas.json`, met `func`, `selectie` (`niveau` 0–4, `niveauHerkomst`, `tendersoort`,
  `scope`), `uitsluitenBronnen` (leave-one-out: eigen aanbesteding nooit als bron) en optioneel `voorbeeld: true` (een
  verzonnen casus: ingevulde feiten krijgen herkomst "voorbeeldwaarde casus" in plaats van "invoer inkoper").
- `selectie`: uitvoer van Octavians `selecteer.py` (`data/selectie-<casus>.json`): `gekozen[]` met `clausule.tekst[]` en
  `clausule.openPlekken[]` (`{ lid, label, start, eind, voor, na }`), plus `afvallers[]` met reden. Alleen gelezen.
  De API maakt dezelfde vorm met `selectieUitIds(clausules, { niveau, tendersoort, scope, gekozen, afvallers })` uit
  `data/clausules.json`: precies de gekozen id's, nooit meer, in de volgorde van de bibliotheek. De server rekent de
  selectie niet na; `selectie.bron` zegt dat.
- `casus.toets` (optioneel): zie "Toetsantwoorden". Ongeldig: `MeetbaarFout`.
- `casus.kd` (optioneel): zie "Invoer van de matrix (`casus.kd`)". Ongeldig: `MeetbaarFout`. Geef je zelf een `profiel`
  mee, dan wordt `kd` niet gebruikt.
- `inkoperDocumenten` (optioneel): `[{ titel, tekst }]` → sessiebron `inkoper:<n>` (soort `inkoper`), eigen BM25-index.
  Passages zijn hoogstens 1200 tekens; een lange alinea wordt op een zins- of regeleinde geknipt.

### Meetbaar

```json
{
  "versie": "meetbaar-2026-12-09.2",
  "casus": { "naam": "Zaaksysteem als SaaS", "organisatie": "Gemeente Voorbeeldstad", "niveau": 3, "niveauHerkomst": "…",
             "tendersoort": "ict-zaak", "voorbeeld": true, "uitsluitenBronnen": [], "inkoperDocumenten": [] },
  "profiel": { "SOV-1": { "niveau": 3, "streef": 4, "vorm": "minimumeis", "herkomst": "matrix K×D (voorlopig)", "toelichting": "…",
                          "ondergrens": 0, "ondergrensHerkomst": "…", "geschiedenis": [],
                          "bepaling": { "K": "K3", "D": "D3", "eis": 3, "streef": 4, "meldingen": [],
                                        "regels": [ { "id": "K-B4", "waarom": "…" } ],
                                        "invoer": { "stap0": "kern", "vervangtijd": 3, "b": { "B7": 4 }, "v": { "V4": "nee", "V5": "ja", "…": "…" }, "bsnAantal": 10000 },
                                        "bron": "seal-formule/matrix-k-d.yaml @ b097ad5 (versie 2, voorlopig, niet juridisch getoetst)" } }, "…": "SOV-2 t/m SOV-8" },
  "selectie": { "bron": "…selecteer.py…", "bibliotheek": { "…": "…" }, "telling": { "gekozen": 72, "afgevallen": 69, "metOpenPlekken": 43, "openPlekken": 87 },
                "afvallers": [ { "id": "…", "titel": "…", "regel": "R-NIVEAU", "groep": "…", "reden": "…" } ] },
  "clausules": [ "Clausule" ],
  "voorstellen": [ "Voorstel" ],
  "toetsantwoorden": [ { "vraag": "B7", "onderwerp": "…", "vraagtekst": "…", "antwoord": "8-tot-24-uur", "label": "8-tot-24-uur",
                         "waarde": "24 uur", "grootheden": ["hersteltijd", "herstelpunt"], "herkomst": "inkoper" } ],
  "vaag": [ { "clausuleId": "incidenten", "lid": 1, "term": "onverwijld", "context": "…", "melding": "…" } ],
  "dekking": [ "Dekking" ],
  "telling": { "clausules": 72, "openPlekken": 87, "perSoort": { "aanbestedingsfeit": 12, "meetwaarde": 21, "beleidskeuze": 7, "profielkeuze": 2, "inschrijver": 2, "onbekend": 43 },
               "grootheden": 14, "ingevuld": 3, "voorgesteld": 18, "open": 66 },
  "log": [ { "nr": 1, "tijd": "…", "wie": "regel | taalmodel | code | metis | ambtenaar", "actie": "…", "onderwerp": "…", "uitkomst": "…", "model": "…", "impact": { "…": "…" } } ],
  "ai": { "model": "deepseek-v4.1-flash-1017", "beschikbaar": true, "reden": "alleen als niet beschikbaar", "aanroepen": 14,
          "invoerTokens": 0, "uitvoerTokens": 0, "energieWh": 0, "co2Gram": 0, "fouten": 0,
          "perAanroep": [ { "voorstelId": "voorstel:beschikbaarheid", "ms": 0, "tokens": { "invoer": 0, "uitvoer": 0 }, "energieWh": null, "co2Gram": null } ] },
  "metis": { "versie": "metis-meetbaar-2026-12-09.1", "model": "metis", "beschikbaar": true,
             "regel": "…", "criteria": { "true": "…", "false": "…" },
             "drempels": { "past": 0.5, "margeAlternatief": 0.25, "spreiding": 0.3 }, "vlagRegels": { "…": "…" },
             "aanroepen": 0, "invoerTokens": 0, "energieWh": 0, "co2Gram": 0, "fouten": 0,
             "gesignaleerd": 0, "gevlagd": 0, "perAanroep": [] },
  "beoordelingsvolgorde": { "regel": "…", "ids": ["voorstel:helpdesktijden", "…"] },
  "duurMs": 0
}
```

`ai` telt zoals de bestaande pijplijn: wat GreenPT per aanroep meldt (tokens, energie, CO₂). In mock-modus zijn tokens en
energie 0. `ai` telt alleen chat: één aanroep per **grootheid**, nooit per clausule; maximaal 4 tegelijk.
`maakMeetbaar` zelf doet geen Metis-ronde. De API en het proefscript roepen daarna `voegMetisToe` aan.
De ronde per clausule is een aparte stap; zie "Metis per clausule".
De huidige 14 grootheden geven hoogstens 14 chat- en 28 Metis-aanroepen (42 subrequests, binnen de 50 van het gratis
Workers-plan zonder herhaalpogingen). De provider herhaalt HTTP 429 en 5xx eenmaal; extra HTTP-verzoeken tellen niet
apart in `aanroepen`. De grens van 50 is dus niet hard bewaakt. Bij de 12 gecontroleerde voorstellen van opname 3 is
de Metis-bovengrens 24; werkelijk waren het er 19.

Profiel per doel: `niveau` is de eis, `streef` het streefniveau (zonder `casus.kd` gelijk aan `niveau`). `herkomst` is
"matrix K×D (voorlopig)", "aanname casus" of na een wijziging "aangepast door ambtenaar". `bepaling` staat er alleen met
`casus.kd`, `afwijkingAanname: { aanname, matrix }` alleen als de matrix afwijkt van het aangenomen casusniveau. Een
profielwijziging verandert `niveau`, niet `streef` of `bepaling`: die blijven de uitkomst bij het maken.

### Clausule

```json
{ "id": "ict-beschikbaarheid", "titel": "…", "hoofdstuk": "Specifiek voor deze tendersoort",
  "soortRegel": "uitvoeringsvoorwaarde", "sov": ["SOV-4"], "vorm": "minimumeis",
  "bewijs": "Servicerapportage volgens bijlage C …", "moment": "jaarlijks tijdens uitvoering", "bewijsRegel": "service-levels",
  "bronClausule": "Octavians bronveld (bron van de clausule, niet van de waarde)",
  "tekst": ["ruwe lidtekst met [INVULLEN: …] en {{variabelen}}"],
  "openPlekken": [ "OpenPlek" ] }
```

| Veld | Waarden |
|---|---|
| `soortRegel` | `contractbepaling`, `knock-out-eis`, `gunningscriterium`, `uitvoeringsvoorwaarde`, `voorbereiding` (uit `BEWIJSREGELS`, herkend aan titel en tekst, hoofdstuk als terugval) |
| `moment` | `inschrijving`, `verificatie vóór definitieve gunning`, `jaarlijks tijdens uitvoering`, `exit`, `vóór publicatie` (alleen bij `voorbereiding`) |
| `sov` | alle `SOV-n` uit Octavians bronveld, reeksen uitgeschreven ("SOV-1 t/m SOV-5"); leeg = geen doel |
| `vorm` | uit het profiel (`minimumeis` of `gunningscriterium`), `null` zonder SOV-doel |

### OpenPlek

```json
{ "nr": 2, "lid": 1, "label": "minuten", "start": 93, "eind": 112,
  "soort": "meetwaarde", "regel": "meet-herstelpunt", "toelichting": "…",
  "grootheid": "herstelpunt", "eenheid": { "vorm": "volledig", "eenheden": ["minuut"] }, "voorstelId": "voorstel:herstelpunt",
  "feit": "alleen bij aanbestedingsfeit", "afleiding": "alleen bij een ingevuld feit",
  "waarde": "in te vullen tekst of null", "herkomst": "voorbeeldwaarde casus | invoer inkoper | aanname casus | matrix K×D (voorlopig) | aangepast door ambtenaar | voorstel taalmodel met citaat | toetsantwoord, omgezet door een vaste regel | null",
  "status": "ingevuld | open | voorgesteld | eenheid-past-niet | geen-voorstel", "gemarkeerd": true,
  "wie": "systeem | inkoper | inschrijver | ambtenaar", "reden": "waarom nog open, of waarom gemarkeerd" }
```

| `soort` | Wat gebeurt er |
|---|---|
| `aanbestedingsfeit` | Gewone code uit de casus (bestuurslaag → "GIBIT 2025" / "VNG Standaard Verwerkersovereenkomst Gemeenten"; `looptijdMaanden` → jaren als dat exact kan). Ontbreekt het feit: `status: open`, `wie: inkoper`. **Gaat nooit naar het taalmodel.** |
| `profielkeuze` | Huidig of minimumniveau uit het niveauprofiel (`SEAL-n`). Een doel-, eind- of groeiniveau volgt niet uit het profiel en blijft open (`wie: inkoper`). |
| `inschrijver` | Blijft open: in te vullen door inschrijver. |
| `beleidskeuze` | Blijft open: in te vullen door inkoper. Het systeem stelt geen waarde voor (log: "niet-gedraaid"). |
| `meetwaarde` | Per grootheid één voorstel, met zo nodig alternatieven uit andere bronnen (zie Voorstel). |
| `onbekend` | Geen regel kent het label: "onbekende open plek, in te vullen door inkoper". Nooit stil. |

De indeling gebruikt het label en de tekst rond de plek, nooit het clausule-id. `eenheid.vorm: 'getal'` betekent dat
de eenheid al achter de plek staat ("[INVULLEN: aantal] uur na ontdekking"): dan komt alleen het getal in de tekst.
Een voorstel in een andere eenheid wordt niet omgerekend: `status: eenheid-past-niet`. Heeft de waarde precies één
hoeveelheid, dan wordt de ingevulde tekst uit getal en eenheid opgebouwd ("99,5% per maand" → "99,5%"), zodat woorden die al
rond de plek staan niet dubbel in de clausule komen.

### Voorstel

```json
{ "id": "voorstel:helpdesktijden", "grootheid": "helpdesktijden", "naam": "Bereikbaarheid helpdesk", "eenheid": "tijd",
  "waarde": "08:00-17:00", "citaat": "De helpdesk is telefonisch bereikbaar op werkdagen tussen 08:00 en 17:00",
  "bron": { "bronId": "hilversum-esb-leidraad", "titel": "…", "plaats": "p. 60", "passageId": "hilversum-esb-leidraad#152", "soort": "aanbesteding", "versie": null, "url": "…" },
  "controles": { "citaatInBron": true, "waardeInCitaat": true },
  "zekerheid": 55, "zekerheidRegel": "Precedent in 1 andere aanbesteding (55%)", "label": "alleen precedent",
  "precedenten": [ { "aanbesteding": "kenmerk-210162", "bronId": "dh-edepot", "passageId": "…", "titel": "…" } ],
  "toelichting": "uitleg van het taalmodel (of de reden van geen waarde / fout)",
  "gebruiktIn": [ { "clausuleId": "helpdesk", "plekNr": 1 }, { "clausuleId": "bijlage-c", "plekNr": 4 } ],
  "bronnen": { "regel": "meet-helpdesktijden", "label": "regel van ons, geen bron", "toegestaan": ["…"], "uitgesloten": [] },
  "passageIds": ["…"],
  "status": "voorgesteld | waarde-niet-in-citaat | afgewezen | geen-waarde | geen-passages | niet-gedraaid | fout",
  "afgewezen": { "waarde": "…", "citaat": "…", "passageId": "…", "reden": "citaat niet letterlijk gevonden …" },
  "alternatieven": [ { "waarde": "…", "eenheid": "tijd", "citaat": "…",
                       "bron": { "bronId": "…", "titel": "…", "plaats": "…", "passageId": "…", "soort": "…", "versie": null, "url": null },
                       "controles": { "citaatInBron": true, "waardeInCitaat": true }, "zekerheid": 55, "zekerheidRegel": "…",
                       "label": "alleen precedent", "toelichting": "…", "precedenten": [] } ],
  "afgewezenKandidaten": [ { "waarde": "…", "citaat": "…", "passageId": "…", "reden": "…" } ],
  "volgordeRegel": "Bovenaan staat wat de inkoper zelf vastlegde, dan de wet, dan normen en voorwaarden, dan eerdere aanbestedingen (vaste regel). De ambtenaar kiest.",
  "beoordeling": { "status": "open | akkoord | andere-waarde | afgewezen", "waarde": null, "reden": null, "door": null, "op": null,
                   "label": "voorstel goedgekeurd | aangepast door ambtenaar | alternatief gekozen door ambtenaar | null",
                   "alternatief": "alleen na een gekozen alternatief: de index, met ook bron, citaat en zekerheid", "geschiedenis": [] } }
```

`label` van een voorstel of alternatief: `alleen precedent`, `document van de inkoper`, `toetsantwoord van de inkoper`,
`voorbeeld-toetsantwoord, niet van de inkoper` of `null`. `controles.waardeUitTabel` staat alleen bij een kandidaat uit
de toets.

**Kandidaten.** Het taalmodel geeft per grootheid hoogstens 3 kandidaten, elk uit een andere bron:
`{ "kandidaten": [ { "waarde", "passageId", "citaat", "toelichting" } ] }`, of `{ "geenWaarde": true, "reden" }`. Eén los
object (de oude vorm) telt als een lijst met één kandidaat. Elke kandidaat gaat apart door de controles en de
zekerheidsregel hieronder. De volgorde komt van een vaste regel, niet van het model (`BRONVOLGORDE`: `inkoper`, `wet`,
`norm`, `handreiking`, `beleid`, `voorwaarden`, `aanbesteding`; binnen een soort eerst de hoogste zekerheid, daarna de
volgorde van het model). De soort gaat dus vóór de zekerheid: een document van de inkoper met een waarde buiten het citaat
(30%) staat boven een gecontroleerde waarde uit de wet (95%).

- De eerste kandidaat met een gevonden citaat vult de velden van het voorstel zelf (`waarde`, `citaat`, `bron`, …,
  `precedenten`); `status` volgt hem. De andere staan in `alternatieven` (hoogstens 2), in dezelfde volgorde.
- `afgewezenKandidaten` bevat wat afviel, met reden: citaat niet gevonden, geen waarde met citaat, een tweede kandidaat
  uit dezelfde bron, of meer dan 3. Het log noemt ze ook.
- Valt elke kandidaat af op het citaat, dan `status: afgewezen`, en `afgewezen` herhaalt de eerste.
- `alternatieven` en `afgewezenKandidaten` zijn altijd lijsten (ook leeg). In een opname van vóór versie
  `meetbaar-2026-12-09.2` ontbreken ze.

Controles (code, geen model), per kandidaat: (a) `citaatInBron`: het citaat staat letterlijk (na normalisatie, minimaal 25 tekens) in een
van de **aangeboden** passages; die komen nooit uit `uitsluitenBronnen`. Faalt (a), dan valt de kandidaat af; blijft er geen
over, dan `status: afgewezen`, `waarde: null`, zekerheid 0. (b) `waardeInCitaat`: elke hoeveelheid uit de waarde staat als hoeveelheid in het citaat ("vier uur" = "4 uur",
"99,5 procent" = "99.5%", "vier (4) jaar" = "4 jaar"; "4 uur" telt niet in "24 uur"). Faalt (b), dan
`status: waarde-niet-in-citaat`, zekerheid max. 30, en de plekken krijgen `gemarkeerd: true`.

#### Toetsantwoorden (vaste regel, geen model)

Code: `src/toets-b.js`. De vraagteksten en antwoord-id's van B3 en B7 staan er letterlijk uit `data/toets.yaml` van
GovTechNL / Gemeente Amsterdam (CC BY 4.0). De waarde is de grens van de gekozen band: de langste duur die de inkoper
nog accepteert.

| Vraag | Antwoord-id → waarde | Grootheid |
|---|---|---|
| B3 | `max-4-werkuren` → "4 werkuren", `8-werkuren` → "8 werkuren", `16-werkuren` → "16 werkuren", `40-werkuren` → "40 werkuren", `meer-dan-40-werkuren` → geen | `hersteltijd` |
| B7 | `minder-dan-4-uur` → "4 uur", `tot-8-uur` → "8 uur", `8-tot-24-uur` → "24 uur", `meer-dan-24-uur` → geen, `meer-dan-een-week` → geen | `hersteltijd`, `herstelpunt` |

- Een open band geeft geen waarde; het log zegt dat de inkoper zelf een grens moet noemen.
- Per grootheid komt er hoogstens één kandidaat uit de toets, naast die van het model. B7 gaat voor B3; het andere
  antwoord staat in `afgewezenKandidaten`.
- De kandidaat: `bron.bronId` `toets:B3` of `toets:B7`, `bron.soort` `inkoper`, zekerheid 80, `label` "toetsantwoord van
  de inkoper", citaat = vraagtekst plus `Antwoord: <id>`. Begint `herkomst` met "voorbeeld", dan is het label
  "voorbeeld-toetsantwoord, niet van de inkoper". De titel van de bron noemt de herkomst.
- Controle: het citaat is letterlijk de opgeslagen vraag met een bestaand antwoord, en de waarde is die van de tabel
  (`controles.waardeUitTabel: true`; `waardeInCitaat` is dan ook `true`).
- Bij gelijke soort en zekerheid staat de toets boven een document van de inkoper.
- Het systeem rekent werkuren niet om: een waarde uit B3 vult geen open plek in uren (`eenheid-past-niet`).
- De kandidaat hangt niet van het model af. Het chatmodel krijgt de toets niet te zien. Metis beoordeelt daarna, zoals
  bij elke kandidaat, alleen of de waarde bij de open plek past.
- `GET /api/bronnen/:bronId/context` werkt niet voor `toets:…`.

Zekerheid (vaste regel, "zekerheid volgens regel", geen gekalibreerde kans), op de `soort` van de geciteerde bron:

| Basis | Zekerheid |
|---|---|
| `wet` | 95 |
| `norm`, `handreiking`, `beleid`, `voorwaarden` | 85 |
| `inkoper` (document of toetsantwoord van de inkoper) | 80 |
| `aanbesteding`, en dezelfde genormaliseerde waarde staat ook in een passage over hetzelfde onderwerp (een van de `kernwoorden` van de grootheid) van een **andere** aanbesteding | 70 |
| `aanbesteding`, alleen deze | 55 |
| (b) niet gehaald | max. 30 |
| geen bron, geen waarde, afgewezen, fout of niet gedraaid | 0 |

Aanbestedingen worden per aanbesteding geteld, niet per document: documenten met hetzelfde kenmerk in de titel (Den Haag
`dh-leidraad` en `dh-edepot`, kenmerk 210162) zijn één aanbesteding. Een uitgesloten bron telt nooit mee.

### Metis-kansen en signalen bij een Meetbaar

Metis (GreenPT `/v1/systemone`) beoordeelt per grootheid alle gecontroleerde kandidaten samen. De vraag per kandidaat
is `Past kandidaat n ("waarde") bij de open plek?`, met criteria `true` (zelfde onderwerp, waarde daarvoor bedoeld)
en `false` (ander onderwerp, andere partij of ander doel, of waarde niet daarvoor bedoeld).

| Veld | Vorm en betekenis |
|---|---|
| `metis` op het Meetbaar | Versie, model, `beschikbaar`, bij onbeschikbaarheid `reden`, de vaste `regel`, `criteria`, `drempels` en `vlagRegels`. Tellers: `aanroepen`, `invoerTokens`, `energieWh`, `co2Gram`, `fouten`, `gesignaleerd` (voorstellen met kans) en `gevlagd` (voorstellen met minstens één vlag). |
| `metis.perAanroep[]` | `{ voorstelId, volgorde, ms, tokens, energieWh, co2Gram }`; bij een fout `{ voorstelId, volgorde, ms, fout }`. `volgorde`: `regelvolgorde` of `omgekeerd`. |
| `voorstellen[].metis` | `{ kans, kansen, spreiding }` van de bovenste waarde. Kansen tussen 0 en 1. |
| `voorstellen[].alternatieven[].metis` | Dezelfde vorm voor elk alternatief. |
| `voorstellen[].signalen` | Bij succes `{ bron: 'metis' \| 'mock', model, aanroepen, vlaggen }`; anders `{ bron: 'niet-gedraaid', vlaggen: [], reden }`. |
| `voorstellen[].signalen.vlaggen[]` | `{ code, uitleg, kans?, spreiding?, alternatief? }`. `alternatief` is de index vanaf 0 in `alternatieven`. |
| `beoordelingsvolgorde` | `{ regel, ids }`. Eerst gevlagd, dan laagste kans van de bovenste waarde, bij gelijke kans de regeltabel. Daarna voorstellen zonder kans, in de regeltabelvolgorde. `voorstellen` en `alternatieven` blijven in hun bestaande volgorde staan. |

Met meer kandidaten zijn er twee rondes (regelvolgorde en omgekeerd). `kansen` bevat de rondekansen, afgerond op drie
decimalen. `kans` is hun gemiddelde, `spreiding` hun absolute verschil, beide ook op drie decimalen afgerond.
Met één kandidaat is er één aanroep en `spreiding: null`. Zonder gecontroleerde waarde, geschikte provider of bij een
mislukte ronde krijgt het voorstel `niet-gedraaid` met reden, zonder gedeeltelijke kansen. Andere voorstellen gaan
door. Een nieuwe ronde op een bestaand Meetbaar wist eerst alle oude kansen, signalen en Metis-stappen van deze ronde
(`actie: 'kans'`), niet die van de ronde per clausule.

| Vlagcode | Vaste regel |
|---|---|
| `past-twijfel` | Kans van de bovenste waarde onder 0,5. |
| `alternatief-past-beter` | Kans van een alternatief minstens 0,25 hoger dan die van de bovenste waarde. |
| `wisselvallig` | Spreiding van de bovenste waarde minstens 0,3. |

Naar Metis gaan grootheid en eenheid, maximaal drie contexten met `[OPEN PLEK]` (clausuletitel en maximaal 300 tekens
voor en na de plek), en kandidaten met nummer, waarde, citaat en brontitel. Nooit SVB- of ATLAS-velden.
Een gecontroleerd citaat is voldoende; ook een kandidaat met `waardeInCitaat: false` kan een kans krijgen.

Toon "zekerheid volgens regel" (bronsterkte) en "kans volgens Metis" (passen bij de open plek) afzonderlijk.
De kansen zijn niet gekalibreerd en bij meerdere kandidaten relatief ten opzichte van elkaar. Metis verandert geen
waarde, kandidaatvolgorde, zekerheid of selectie. De kans is nooit een beslissing.

Het log krijgt per beoordeeld voorstel een stap met `wie: 'metis'`, `actie: 'kans'`, `onderwerp: voorstelId`, `model`
en een `uitkomst` met kansen en vlaggen, of `niet-gedraaid` met reden. Zonder geschikte provider krijgt een voorstel
met gecontroleerde waarde ook zo'n stap. Zonder gecontroleerde waarde staat de reden alleen in `signalen`.
Een afsluitende stap met `wie: 'regel'`, `actie: 'volgorde-beoordelen'` legt de vaste beoordelingsvolgorde vast.
Alle stappen krijgen `nr` en `tijd`; Metis-stappen en `perAanroep` staan in de regeltabelvolgorde.

### Metis per clausule

Een tweede, losse ronde: `voegClausuleMetisToe(meetbaar, { provider, nu?, max?, spoor?, opnieuw? })` →
`{ meetbaar, spoor, voortgang: { gedaan, totaal, klaar } }`. `maakMeetbaar` en `POST /api/meetbaar` draaien haar niet.
Eén Metis-aanroep per gekozen clausule met vier `noul`-vragen (`toetsbaar`, `maas`, `uitsluiting`, `relevant`), hoogstens
4 tegelijk. De state is precies `{ opdracht: { naam, tendersoort, sealNiveau }, clausule: { titel, soortRegel, bewijs,
moment, tekst: ["1. …"] } }`; `sealNiveau` is het getal 0–4. Op elke open plek staat `plek.waarde`, anders
`[nog in te vullen: <label>]`. De variabelen zijn die van het PvE (`{{opdrachtgever}}`, `{{aankoop}}`, `{{niveau}}`,
`{{niveaunaam}}`); een onbekende wordt `[nog in te vullen: <naam>]`.

| Veld | Vorm en betekenis |
|---|---|
| `clausules[].metis` | `{ toetsbaar, maas, uitsluiting, relevant }`: kansen op ja, 0–1, drie decimalen. Ontbreekt zonder uitkomst. |
| `clausules[].signalen` | `{ bron: 'metis' \| 'mock' \| 'niet-gedraaid', model, vlaggen: [{ code, kans, uitleg }], reden? }`. `kans` is de kans op ja van de bijbehorende vraag. Ontbreekt zolang de clausule niet aan de beurt is geweest. |
| `metisClausules` | `{ versie, model, beschikbaar, reden?, vragen: [{ id, vraag, criteria }], drempels, vlagRegels, aanroepen, invoerTokens, energieWh, co2Gram, fouten, gesignaleerd, gevlagd, perVlag: { <code>: aantal }, voortgang, perAanroep }`. `gesignaleerd` en `gevlagd` tellen clausules. Telt nooit op bij `ai` of `metis`. |
| `metisClausules.perAanroep[]` | `{ clausuleId, ms, tokens, energieWh, co2Gram }`; bij een fout `{ clausuleId, ms, fout }`. |

| Vlagcode | Vaste regel |
|---|---|
| `niet-toetsbaar` | `toetsbaar` onder 0,5. |
| `maas` | `maas` 0,5 of hoger. |
| `uitsluiting` | `uitsluiting` 0,5 of hoger. |
| `mogelijk-niet-relevant` | `relevant` onder 0,5. |

Het log krijgt per verwerkte clausule een stap `{ wie: 'metis', actie: 'clausule', onderwerp: clausuleId, uitkomst,
model }`, in de volgorde van `clausules`. Een clausule met een uitkomst, ook `niet-gedraaid`, wordt niet opnieuw
gevraagd; `opnieuw: true` wist eerst alle uitkomsten, tellers en logstappen van deze ronde (niet die per waarde). Zonder
geschikte provider is `metisClausules.beschikbaar: false` met `reden`, en verandert er verder niets.

### Metis per afvaller

Een derde, losse ronde: `voegAfvallerMetisToe(meetbaar, { provider, bibliotheek, nu?, max?, spoor?, opnieuw? })` →
`{ meetbaar, spoor, voortgang }`. `bibliotheek` is `data/clausules.json` (`{ clausules }`); zonder gooit de functie.
Voor elke clausule in `selectie.afvallers` die door `R-TENDER`, `R-OMVANG`, `R-SCOPE`, `R-DATASOORT` of `R-VOORWAARDE`
afviel, stelt Metis alleen de vraag `relevant` (zelfde tekst en criteria als hierboven), hoogstens 4 tegelijk. De state
is precies `{ opdracht: { naam, tendersoort, sealNiveau }, clausule: { titel, tekst: ["1. …"] } }`, met titel en tekst
uit de bibliotheek.

Overgeslagen, zonder aanroep en met `signalen.bron: 'niet-gedraaid'` en een reden: `R-NIVEAU` ("Afgevallen op niveau
(R-NIVEAU): relevantie zegt hier niets."), een andere of ontbrekende regel, en een id dat niet in de bibliotheek staat.

| Veld | Vorm en betekenis |
|---|---|
| `selectie.afvallers[].metis` | `{ relevant }`: kans op ja, 0–1, drie decimalen. Ontbreekt zonder uitkomst. |
| `selectie.afvallers[].signalen` | `{ bron: 'metis' \| 'mock' \| 'niet-gedraaid', model, vlaggen: [{ code, kans, uitleg }], reden? }`. Ontbreekt zolang de afvaller niet aan de beurt is geweest. |
| `metisAfvallers` | `{ versie, model, beschikbaar, reden?, vraag, criteria, drempel, regelsMetMetis, aanroepen, invoerTokens, energieWh, co2Gram, fouten, gesignaleerd, gevlagd, overgeslagen, voortgang, perAanroep }`. `voortgang.totaal` telt alleen de afvallers die een aanroep krijgen. Telt nooit op bij `ai`, `metis` of `metisClausules`. |
| `metisAfvallers.perAanroep[]` | `{ afvallerId, ms, tokens, energieWh, co2Gram }`; bij een fout `{ afvallerId, ms, fout }`. |

Eén vlag: `mogelijk-gemist` bij `relevant` 0,6 of hoger (`DREMPEL_GEMIST`). De selectie verandert niet. Het log krijgt
alleen per afvaller met een kans een stap `{ wie: 'metis', actie: 'afvaller', onderwerp: <id>, uitkomst, model }`; een
mislukte aanroep staat in `signalen` en `perAanroep`. Ze telt wel als gedaan. `opnieuw: true` wist alleen de velden en
logstappen van deze ronde. Zonder geschikte provider is `metisAfvallers.beschikbaar: false` met `reden`.

### Eindpunt voor de Metis-controle

`POST /api/meetbaar/:id/metis-clausules` doet eerst de gekozen clausules en daarna de afvallers, samen hoogstens 40
aanroepen per verzoek, en bewaart het resultaat. Het zet `metisVoortgang: { gedaan, totaal, klaar }`, de som van
`metisClausules.voortgang` en `metisAfvallers.voortgang` (in de demo 110: 72 en 38, drie aanroepen). Is alles klaar, dan
doet een volgende aanroep niets (ook `bijgewerkt` blijft gelijk). Stuur `opnieuw: true` alleen in de eerste aanroep van
een nieuwe controle; dat wist de uitkomsten van beide rondes. Fouten: 404 `onbekend_meetbaar`, 400 bij een ongeldige
body, 503 `geen_provider` zonder geschikte provider. Mislukte Metis-aanroepen geven wel 200: kijk naar
`metisClausules.fouten` en `metisAfvallers.fouten`. De provider herhaalt HTTP 429 en 5xx eenmaal; die extra
HTTP-verzoeken tellen niet in `aanroepen`, dus 40 aanroepen bewaken de grens van 50 subrequests niet hard.

Gelijktijdige wijzigingen: binnen één proces lopen wijzigingen op hetzelfde id na elkaar. Een oordeel of
profielwijziging tijdens een Metis-stap wacht dan tot die stap klaar is (live gemeten: 1,9 s). In de Worker kan een
verzoek ook in een andere instantie draaien. Daarom leest de Metis-stap het resultaat vlak voor het bewaren opnieuw.
Is het intussen gewijzigd, dan zet zij alleen haar eigen velden op die nieuwe versie (`voegMetisRondesSamen` in
`src/meetbaar-metis.js`) en blijft het oordeel staan. Deze wijziging staat in de code van na `632b87a` en draait live sinds 10 december.

Live gemeten op 9 dec (casus BAG Purmerend, 46 gekozen clausules en 73 afvallers, met toetsantwoorden):

- `POST /api/meetbaar`: 4,8 s, met 13 chataanroepen (39.306 invoer- en 1.883 uitvoertokens) en 14 Metis-aanroepen.
- De Metis-controle: twee stappen van 2,9 s en 1,9 s, met 46 + 30 aanroepen. 43 afvallers op niveau zijn overgeslagen.
- Oordeel, profiel, ophalen en PvE: elk onder 0,15 s.
- Geen fouten, geen 1102. De CPU-tijd van het aanmaken was 194 ms; het gratis plan liet dat toe.

### Dekking

```json
{ "wetRegel": "avg-28-1", "titel": "Verwerkersovereenkomst (AVG art. 28)", "regel": "…",
  "bron": { "bronId": "avg", "titel": "…", "plaats": "art. 28 lid 1", "citaat": "…", "url": "…" },
  "status": "gedekt | niet gedekt",
  "gedektDoor": [ { "clausuleId": "verwerkersrelatie", "via": "bronveld" }, { "clausuleId": "voorwaarden", "plekNr": 1, "via": "aanbestedingsfeit" } ],
  "toelichting": "alleen bij niet gedekt" }
```

Alleen de wettelijke plichten van `wet.js` (groep `ondergrens`): de grenzen voor het schrijven van eisen (groepen
`proportionaliteit` en `specificaties`) zijn geen plicht om met een clausule te dekken. Een clausule dekt een plicht als één
deel van haar bronveld (gesplitst op `;`) dezelfde wet en hetzelfde artikelnummer noemt (het lid telt niet mee), of als een
ingevuld aanbestedingsfeit de wet bij naam noemt (bijvoorbeeld "GIBIT 2025"). Een plicht zonder artikelnummer (de Europese
drempel) is daarom "niet gedekt", met toelichting.

### Beoordeling en PvE (portable; de eindpunten gebruiken deze functies)

- `beoordeelVoorstel(meetbaar, voorstelId, { oordeel, waarde?, alternatief?, reden?, door }, nu?)` → nieuw Meetbaar. `oordeel`:
  `akkoord` (alleen bij een gecontroleerde waarde), `andere-waarde` (waarde en reden verplicht; label "aangepast door
  ambtenaar"; werkt ook op een voorstel zonder waarde, zo vult de ambtenaar in) of `afgewezen` (reden verplicht). Het
  oordeel geldt voor alle plekken in `gebruiktIn`. Logstap `wie: 'ambtenaar'`, `actie: 'beoordeling'`. Past de eenheid
  van een andere waarde niet bij een plek, dan wordt het oordeel wel bewaard, maar blijft die plek in het PvE open met de reden.
  Met `alternatief` (index in `alternatieven`, bij `andere-waarde`, niet samen met `waarde`) komen waarde, bron, citaat en
  zekerheid van dat alternatief in de beoordeling. De reden is dan optioneel (standaard "alternatief uit <titel van de
  bron>"), het label is "alternatief gekozen door ambtenaar" en het PvE noemt de bron van het alternatief. Een index
  buiten bereik geeft `ongeldig_alternatief`. Na akkoord of een gekozen alternatief bevat `beoordeling.metisKans` de
  kans van die waarde, of `null` als die ontbreekt. Bij een eigen waarde of afwijzing ontbreekt `metisKans`.
- `wijzigProfiel(meetbaar, doel, niveau, reden, door, nu?)` (en het pure `pasProfielAan(profiel, …)`): alleen met reden,
  niveau 0–4, nooit onder `ondergrens`. Logt ook "niet-gedraaid: Octavians selectie is niet opnieuw gedraaid".
- `maakMeetbaarPve(meetbaar)` → `{ meta, clausules: [{ nr: 'C-01', id, titel, hoofdstuk, soortRegel, sov, vorm, bewijs, moment, tekst: [definitieve leden], plekken: [{ nr, lid, label, soort, voorstelId, tekst, ingevuld, wie, label, herkomst, bron, zekerheid, metisKans? }], bronnen: [{ bronId, titel, plaats, citaat, voorstelId }], bronClausule, metis?, metisVlaggen? }], afvallers: [{ id, titel, regel, groep, reden, metis?, vlaggen? }], sealEisen, sealEisenReden?, dekking, vaag, disclaimer }` (`sealEisen`: zie "SEAL-eisen bij een Meetbaar").
  In de tekst: een goedgekeurde of aangepaste waarde; "[voorstel: X, nog niet beoordeeld]"; anders "[in te vullen door
  inkoper | inschrijver | ambtenaar: label]" of "[beleidskeuze, in te vullen door inkoper: label]". Variabelen
  (`{{opdrachtgever}}`, `{{aankoop}}`, `{{niveau}}`, `{{niveaunaam}}`) komen uit de casus; een onbekende blijft zichtbaar als
  "[naam: in te vullen door inkoper]".
  `clausules[].plekken[].metisKans` staat bij een passende waarde na akkoord of een gekozen alternatief, en bij een
  nog niet beoordeeld voorstel (`null` zonder kans). Bij een eigen waarde, afwijzing of een plek die open blijft omdat
  de eenheid niet past, ontbreekt het veld. `clausules[].metis` en `clausules[].metisVlaggen` staan er alleen als de
  ronde per clausule voor die clausule kansen gaf; `afvallers[].metis` en `afvallers[].vlaggen` alleen als de ronde per
  afvaller een kans gaf. Markdown en CSV bevatten geen afvallers, Metis-kansen of -vlaggen; die zijn voor inschrijvers.
- `meetbaarPve(meetbaar, 'json' | 'md' | 'csv')` → `{ inhoud, mime, bestandsnaam }`. De CSV heeft per clausule één rij met
  kolommen Nr, Clausule, Hoofdstuk, Soort regel, SOV-doel, Vorm, Tekst, Nog in te vullen (wie), Bewijs, Moment van bewijs,
  Bronnen, Voldoet (ja/nee), Toelichting inschrijver.

Het veld `svb` (en elk ander SVB- of ATLAS-veld) komt nergens in een Meetbaar of PvE voor.

### SEAL-eisen bij een Meetbaar

Ontwerp en vorm van de uitvoer: `ONTWERP-SEAL-EISEN.md` (§5). Vaste regels, geen taalmodel; de koppeltabel is een
concept dat nog goedgekeurd moet worden (`label: "regel van ons, geen bron"`).

- `sealEisenVoor(meetbaar)` (`src/seal-meetbaar.js`, portable) → `{ uitkomst, reden }`. `uitkomst` is die van
  `maakSealEisen(meetbaar.profiel, …)`; de verwante clausules komen uit `meetbaar.clausules` (`bronClausule`), want
  `meetbaar.selectie` bewaart alleen de afvallers. Zonder geldig niveau voor alle acht doelen: `uitkomst: null` met reden.
- Er wordt niets opgeslagen: elke aanroep rekent opnieuw, dus een aangepast profiel telt meteen mee.
- `GET /api/meetbaar/:id/seal-eisen` → 200 met de volledige uitkomst (met `log`). 404 `onbekend_meetbaar`; 409
  `geen_profiel` als het opgeslagen resultaat geen geldig profiel heeft.
- PvE JSON: veld `sealEisen` (de uitkomst zonder `log`), of `sealEisen: null` met `sealEisenReden`.
- PvE Markdown: hoofdstuk "SEAL-eisen per soevereiniteitsdoel", bedoeld voor de inkoper. Bovenaan het conceptlabel,
  de vaste regels en de zekerheid volgens regel; de inkoper haalt die interne tekst vóór publicatie weg (gebeurt niet
  automatisch). Per doel `###`; daaronder `####` Minimumeisen (knock-out), Gunningscriteria en Niet gevraagd; per eis
  `#####` met tekst, toets, bewijs (+ sterkte), moment, open plekken, waarschuwingen, zekerheid en de bronnen met citaat.
  Elk gunningscriterium en elke minimumeis met punten boven het minimum toont alle schaalniveaus met punten, bewijs,
  citaten en open plekken per niveau (kolommen en lijsten alleen als de velden er zijn). Weging en `csfCelOnvolledig`
  alleen als aanwezig. Koppeling en Metis staan er niet in.
- Exports van `src/meetbaar-pve.js` hiervoor: `exporteerPve(model, formaat)` en `heeftScorendeNiveaus(eis)`. Zonder
  `punten` valt die laatste terug op de statustekst "telt in de gunning"; verandert die tekst in de motor, dan moet
  dit mee.
- PvE CSV: ongewijzigd (één rij per clausule); de SEAL-eisen staan er niet in.

Velden voor de pagina (sinds regeltabel `seal-criteria-2026-12-10.2`; `schaal[].openPlekken`, het tellen van gepubliceerde
niveaus en de vaste vorm van de gunningstekst pas sinds `10.3`; bestaande velden ongewijzigd):

- `eis.schaal[]`: `{ niveau, naam, status, citaten, bewijs, punten, openPlekken }`. `citaten`: de letterlijke citaten
  van dat niveau (array, mag leeg zijn). `bewijs`: `{ tekst, sterkte, sterkteNaam }` voor elk niveau vanaf het minimum
  (of elk niveau bij een gunningscriterium), `null` onder het minimum. `punten`: getal volgens `regels.punten`: 1 punt
  per gepubliceerd niveau van de schaal boven het minimum (het minimum zelf 0) of vanaf de drempel (daaronder 0); een
  ontbrekend niveau is geen stap (keten-audit 2 → 4 is één punt); `null` onder het minimum. Een Nederland-niveau telt
  niet als stap (0 extra punten). `openPlekken`: `[{ label, soort, grootheid, toelichting }]` bij elk niveau dat telt
  (minimum of punten), lege array als er geen zijn; bijvoorbeeld `seal-5-dictu-5.4.3` niveau 5 met grootheid
  `overgangsperiode-sanctie`. `eis.openPlekken` blijft die van het eisniveau. De `status` van een niveau dat nooit minimum mag zijn, bevat
  "nooit minimum" (Nederland-niveau of herkomstniveau; `seal-eisen-metis.js` leest dat). Ligt zo een niveau ónder het
  minimum, dan is de status alleen "telt niet: herkomstniveau (vraagt Europese herkomst, daarom nooit minimum); het
  minimum ligt hoger" (of "telt niet: Nederland-niveau (vraagt iets in Nederland, …); …"), zonder "uitsluiting", met `punten: null`
  (sinds motor `seal-eisen-2026-12-10.4`; bijvoorbeeld `seal-5-dictu-5.4.3` op SEAL-4, niveau 4).
- `eis.maxPunten` (sinds motor `10.4`): het hoogste getal in `schaal[].punten`, of `null` als de schaal geen punten
  geeft (alle punten 0 of `null`, bijvoorbeeld een minimum op het hoogste niveau). Een eis met `maxPunten: null` telt
  niet mee in de score.
- `berekenScore(uitkomst, gekozen, { weging }?)` (`src/seal-eisen.js`, portable, puur; sinds motor `10.4`). `gekozen`:
  `{ [eisId]: niveau }`; `weging` optioneel `{ [sov]: getal }` in plaats van de CSF-weging. → `{ regel, weging:
  'csf'|'aangepast'|'gelijk', wegingUitleg, uitgesloten, uitgeslotenOp: [eisId], totaal, doelen: [{ sov, telt, score,
  eisen, wegingCsf, weging, gewicht }], eisen: [{ eisId, sov, vorm, gekozen, niveau, punten, maxPunten, score,
  uitgesloten }] }`. Volgens `regels.score`: score per eis = punten / maxPunten (0–1, `null` zonder maxPunten); per
  doel het gemiddelde van de eisen met punten (`telt: false`, `score: null` zonder zulke eisen); `totaal` = som van
  `gewicht` × doelscore, waarbij `gewicht` de weging is, herschaald over de doelen die tellen (totaal 0–1; `null` als
  geen doel telt). Ontbreekt
  de weging bij een doel dat telt: gelijke weging (`weging: 'gelijk'`). Geen keuze voor een eis: 0 punten,
  `gekozen: false`, geen uitsluiting. Een niveau onder het minimum (`punten: null`): `uitgesloten: true` en
  `totaal: null`. Een onbekend eisId of een niveau buiten de schaal geeft een fout.
- `doel.weging`: `{ waarde, citaat, bronId }` of `null`. `waarde` in procent, letterlijk uit het CSF (`eu-csf-2025`,
  "weighted as below"); een aanpasbare waarde.
- `doel.csfCelOnvolledig`: `[{ tekst, bronId, label }]`, leeg als niets. Cellen uit de CSF-tabel die niet aaneengesloten
  in de tekstversie staan; `label` is "tekst uit de opmaak, niet automatisch gecontroleerd".
- `uitkomst.regels` heeft er drie regels bij: `stapZonderAnker`, `herkomst`, `geenKnockOut`, plus `punten` en `weging`,
  en sinds motor `10.4` `score` (de normalisatie hierboven).
- Een gunningscriterium begint altijd met "Punten in de gunning (volgens de schaal bij deze eis) als de inschrijver met
  bewijs …" en eindigt met "Zonder bewijs: 0 punten, geen uitsluiting." De toets van een gunningscriterium noemt per
  scorend niveau de voorwaarde, de punten en het bewijs; de toets van een minimumeis noemt daarna de hogere niveaus.
  Sinds motor `10.4`: de toets van elke minimumeis eindigt met "Een hoger niveau van de schaal voldoet ook; een
  beperking in de niveautekst (bijvoorbeeld ‘maar …’) is geen voorwaarde." Ligt een herkomstniveau onder het hoogste
  niveau dat telt, dan volgt "Een herkomstniveau (bijvoorbeeld ‘erkende Europese partij’) is geen voorwaarde voor een
  hoger niveau; daar volstaat een onafhankelijke auditor, …". Heeft de schaal boven het eisniveau een Nederland-niveau,
  dan zegt de gunningstekst "Elk hoger niveau van de schaal geeft een punt meer, behalve een niveau dat iets in
  Nederland vraagt (zie de schaal)." (alleen de standaardtekst van de motor; eigen eisteksten in de regeltabel niet).
- `eis.koppeling.keuze` kan eindigen met "Lezing: …" (hoe wij een woord uit de bron lezen; geen citaat).
- `eis.bronnen[].rol` kent naast "niveau k", "leidende vraag", "bijdragende factor …" en de CSF-ankers ook
  "toets niveau k" (de zin die de toets citeert), "beschrijving van het criterium" en een definitie of contractbepaling.

## Tenderspecifieke eisen

`POST /api/tenderspecifiek` stelt eisen voor die volgen uit de eigen context van de ambtenaar, naast de vaste eisen uit
de bibliotheek. Code: `src/tenderspecifiek.js`. Staatloos. De uitkomst is een voorstel: de ambtenaar beoordeelt het.

Werkwijze: (1) gewone code zoekt per zin van de context (minstens 4 woorden, hoogstens 120 zinnen) met BM25 in de
normbronnen, nooit in eerdere aanbestedingen: hoogstens 12 passages, 3 per bron; (2) het chatmodel schrijft eisen uit
die passages, met titels van alle gekozen eisen en hoogstens 4 volledige teksten als voorbeeld van vorm; (3) gewone
code controleert dat de aanleiding letterlijk in de context staat (minstens 15 tekens na normalisatie) en het citaat
letterlijk in de genoemde passage of die bron (minstens 25 tekens); (4) Metis stelt per overgebleven eis zes ja/nee-
vragen, twee keer (gewone en omgekeerde volgorde), hoogstens 4 aanroepen tegelijk. Metis verandert geen tekst en geen
selectie. De organisatienaam gaat niet naar de modellen.

De controles gaan over de herkomst van de citaten, niet over de juistheid van de eis. De regels "geen SEAL-niveau,
knock-out of gunningskeuze" en "niet uitsluiten op herkomst" staan in de opdracht aan het model; gewone code
controleert ze niet (Metis geeft alleen bij uitsluiting een signaal).

### Verzoek

```jsonc
{ "context": "tekst van de ambtenaar",        // 20–20000 tekens
  "tendersoort": "ict-zaak",                  // 1–80 tekens
  "tendersoortLabel": "Zaaksysteem",          // optioneel, ≤ 200
  "organisatie": "Gemeente Utrecht",          // optioneel, ≤ 200
  "niveau": { "eis": 3, "streef": 4 },        // gehele getallen 0–4, streef ≥ eis
  "gekozen": ["begrippen", "…"],              // verplicht, 0–300 ids uit data/clausules.json (dubbele tellen één keer)
  "max": 5 }                                  // optioneel 1–8, standaard 5
```

Voorbeeld: `casussen/tenderspecifiek/zaaksysteem-saas.json`.

### Antwoord (200)

```jsonc
{ "versie": "tenderspecifiek-1", "gemaakt": "<ISO>", "mock": false,
  "model": { "chat": "<chatmodel>", "signaal": "<signaalmodel>" },
  "drempel": 0.5,
  "invoer": { "tendersoort": "…", "niveau": { "eis": 3, "streef": 4 }, "aantalGekozen": 72, "contextTekens": 603 },
  "eisen": [ {
    "id": "ts-1", "titel": "…", "tekst": "…", "meetwaarde": "…",   // meetwaarde mag null zijn
    "bewijs": "…", "moment": "…",
    "stappen": [
      { "id": "aanleiding", "label": "Aanleiding in uw context", "citaat": "…", "gecontroleerd": true },
      { "id": "sjabloon", "label": "Vaste eis als voorbeeld", "eisId": "…", "titel": "…" },        // of beide null
      { "id": "bron", "label": "Bron", "bronId": "…", "titel": "…", "plaats": "…", "url": "…", "citaat": "…", "gecontroleerd": true },  // url mag null zijn
      { "id": "redenering", "label": "Redenering van het taalmodel", "tekst": "…" } ],
    "metis": { "kans": 0.32, "vlag": true, "vlaggen": ["maas"],      // kans null bij een fout
      "vragen": [ { "id": "maas", "vraag": "…", "kans": 0.68, "goed": 0.32, "spreiding": 0.04, "vlag": true } ],
      "fout": null } } ],
  "afgevallen": [ { "titel": "…", "reden": "…" } ],
  "verbruik": { "chatAanroepen": 1, "metisAanroepen": 10, "energieWh": 0.8, "co2Gram": 0.1 },   // null als onbekend
  "log": [ { "stap": "zoeken", "wie": "regel", "wat": "…" } ] }     // wie: "regel" | "chat-llm" | "metis"
```

- Alles wat een controle niet haalt (ook voorstellen boven `max`) staat in `afgevallen` met een reden.
- Dubbele eisen: heeft een eis dezelfde aanleiding als een eerdere, of is de woordoverlap (Jaccard op de inhoudswoorden
  van titel en tekst) 0,4 of hoger, dan valt de latere af, vóór Metis. Dubbelingen in heel andere woorden en met een
  andere aanleiding vangt deze controle niet.
- Metis-vragen, in deze volgorde: `aanleiding`, `bron`, `toetsbaar`, `maas`, `uitsluiting`, `nieuw`. `kans` is het
  gemiddelde van beide volgordes, `spreiding` het verschil. `goed` is `kans`, behalve bij de negatieve vragen `maas`,
  `uitsluiting` en `nieuw` ("ja" is daar slecht): dan `1 − kans`. `vraag.vlag`: `goed` < 0,5.
- `metis.kans` is de laagste `goed` (de zwakste schakel). `metis.vlaggen`: de ids van de vragen met een vlag, plus
  `wisselvallig` als een spreiding 0,3 of meer is. `metis.vlag`: de kans is lager dan de drempel of `vlaggen` is niet leeg.
- Mislukt een Metis-aanroep voor een eis: `kans: null`, `vlaggen: ["metis-fout"]`, `vragen: []`, reden in `fout`.
- `verbruik.energieWh` en `co2Gram` tellen alleen de aanroepen waarvan GreenPT een meting gaf.
- Geen passage gevonden: het chatmodel wordt niet aangeroepen, `eisen` is leeg en de log zegt waarom.

| Status en `code` | Wanneer |
|---|---|
| 400 `ongeldige_invoer` | Een veld ontbreekt, heeft het verkeerde type of valt buiten de grenzen |
| 400 `onbekend_veld`, `onbekende_clausule` | Onbekend veld, of een id in `gekozen` dat niet in `data/clausules.json` staat |
| 413 `te_groot` | Het hele verzoek is groter dan 1.000.000 bytes |
| 502 `ai_fout` | De chataanroep is mislukt of het antwoord is onbruikbaar |
| 503 `geen_provider` | Geen `GREENPT_API_KEY`. Geen terugval op de mock |

Een mockresultaat (alleen lokaal met `--mock` en in tests) draagt `mock: true`; titels en teksten beginnen met `[mock]`.

Proef zonder server (vanuit `systeem/`):
`node scripts/tenderspecifiek-proef.mjs --invoer casussen/tenderspecifiek/zaaksysteem-saas.json [--mock] --uit <pad.json>
[--demo-opname <casusId> --demo-bestand <pad.js>]`. Zonder `--mock` met de sleutel uit `systeem/.env`. Het
demobestand krijgt één regel per casus (`CS.tsOpnames["<casusId>"] = { opgenomen, invoer, uitkomst }`); dezelfde casus
opnieuw opnemen vervangt alleen die regel.
