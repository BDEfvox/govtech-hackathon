# Ons systeem — API contract (v0.1, 9 Dec 2026)

A real (trimmed) response for the Hilversum case is in `voorbeelden/hilversum-analyse.json`.
Live demo (API + test page): https://ons-systeem.goals-app.workers.dev

This is the backend for the blue boxes in the system design ("Ons systeem"):
AI analysis + verification by finding sources → suggested requirements with sources →
redeneerboom → ambtenaar checks correct / incorrect → edit or rerun → individuele eisen → PvE.

The front end (`site/`) talks to it over JSON. Field names are Dutch, like the rest of the site.
Everything here is stable unless marked *(may change)*.

## Principles the API enforces

- **Selection is rule-based.** Which catalogue requirements apply is decided by the site's own
  rules (`CS.sjabloon`, by SEAL level, tender type and data types) and by VNG's published
  level table. No language model selects or drops anything.
- **Every suggestion carries its source.** A quote only counts as a source if its exact text
  (after whitespace/hyphen/quote normalisation) is found in the stored source document.
  AI candidates whose quote is not found never reach the ambtenaar; they appear in the tree as
  "verworpen".
- **Metis is a signal only.** Its probabilities set the review order and raise flags. They never
  approve, drop or change a suggestion.
- **Every step is logged** with who decided: `Regel`, `Chat-LLM`, `Metis`, `Ambtenaar`, `Inkoper`.
  The redeneerboom is built from that log, not from the model's own story.

## Endpoints

| Method | Path | What it does |
|---|---|---|
| GET | `/api/status` | Version, whether GreenPT is configured, models, counts of sources and catalogue items |
| GET | `/api/opties` | Enumerations for the input form (SEAL levels, delivery models, tender types, data types, …) |
| GET | `/api/casussen` | Ready-made demo inputs (Hilversum ESB, Amsterdam HenT, zaaksysteem SaaS, small module) |
| GET | `/api/bronnen` | Source corpus metadata (no full text) |
| GET | `/api/bronnen/:bronId/context?citaat=…` | The quote with surrounding text from the stored source, for the side-by-side check |
| POST | `/api/analyses` | Body: `Invoer`. Runs the rule streams + WET synchronously. Returns `Analyse` with `status: "regels-klaar"` |
| POST | `/api/analyses/:id/ai` | Runs the **next chunk** of AI work and returns the updated `Analyse`. Call repeatedly until `status` is `"klaar"` or `"klaar-zonder-ai"`. Optional body `{ "alles": true }` runs everything in one call (local server only) |
| GET | `/api/analyses/:id` | The current `Analyse` |
| POST | `/api/analyses/:id/suggesties/:sid/beoordeling` | Body `{ "oordeel": "correct" \| "incorrect", "door": "naam", "toelichting"?: "…" }` |
| POST | `/api/analyses/:id/suggesties/:sid/aanpassing` | Body `{ "tekst": "…", "door": "naam", "toelichting"?: "…" }`. Saves the edit, re-runs the source-support check, puts it in Individuele eisen |
| POST | `/api/analyses/:id/suggesties/:sid/opnieuw` | Body `{ "toelichting": "why it was wrong", "door": "naam" }`. Re-analyses **only this suggestion** with the ambtenaar's reason as feedback. Other judgements are kept |
| GET | `/api/analyses/:id/eisen` | Individuele eisen: every suggestion judged `correct` or `aangepast`, numbered E-01… |
| GET | `/api/analyses/:id/pve?formaat=json\|md\|csv\|doc` | PvE export. `csv` = per-requirement conformiteitenlijst; `doc` = HTML Word can open |

Errors: HTTP 4xx/5xx with `{ "fout": "message in Dutch", "code": "machine_code" }`.
IDs in paths are URL-encoded (suggestion IDs contain `:`).

## Types

### Invoer (what the inkoper supplies: SEAL + FUNC)

```json
{
  "naam": "Enterprise Service Bus",
  "organisatie": "Gemeente Hilversum",
  "seal": "seal4",
  "sealHerkomst": "Eigen risicoafweging (Eis 3 in de leidraad)",
  "func": {
    "omschrijving": "Gehost integratieplatform dat koppelingen routeert, transformeert en logt; leverancier bouwt en beheert de koppelingen.",
    "tendersoort": "ict-integratie",
    "leveringsmodel": "saas",
    "onderdeel": "kernsysteem",
    "persoonsgegevens": true,
    "gegevenssoorten": ["persoonsgegevens", "wettelijk"],
    "koppelingen": 25,
    "waarde": 790000,
    "looptijdMaanden": 41,
    "bestuurslaag": "gemeente",
    "kritikaliteit": "kern",
    "bbn": "BBN2"
  }
}
```

| Field | Values | Required |
|---|---|---|
| `seal` | `seal0` … `seal4` | yes. Never decided by the system |
| `sealHerkomst` | free text: DACC-matrix, ATLAS-profiel, eigen risicoafweging, … | no, but shown in the tree |
| `func.omschrijving` | text describing the procurement | no |
| `func.tendersoort` | an `id` from `CS.tendersoorten` (`/api/opties`) | no |
| `func.leveringsmodel` | `saas`, `paas`, `iaas`, `on-premise`, `hosting`, `maatwerk` | yes |
| `func.onderdeel` | `kernsysteem`, `module` | no (default `kernsysteem`) |
| `func.persoonsgegevens` | boolean | yes |
| `func.gegevenssoorten` | ids from `CS.regels.gegevenssoorten`: `openbaar`, `wettelijk`, `persoonsgegevens`, `bijzonder`, `staatsgeheim`. The two personal data types require `func.persoonsgegevens: true` | no |
| `func.waarde` | euro excl. btw, whole contract term. Accepts a JSON number or a string such as `790000`, `790000,50` or `790.000,50` | no (needed for proportionality warnings) |
| `func.bestuurslaag` | `gemeente`, `provincie`, `waterschap`, `rijk` | yes (GIBIT vs ARBIT/ARVODI, Rijk cloud policy) |
| `func.kritikaliteit` | `kritiek`, `kern`, `ondersteunend` | no |
| `func.bbn` | `BBN1`, `BBN2`, `BBN3` (security level from the BIV classification) | no. Without it the VNG stream marks its items "BBN onbekend: ambtenaar beslist" |

### Analyse

```json
{
  "id": "an_7f3c9a",
  "aangemaakt": "2026-12-09T16:02:11.000Z",
  "bijgewerkt": "2026-12-09T16:03:40.000Z",
  "invoer": { "…": "Invoer as sent" },
  "status": "regels-klaar | ai-bezig | klaar | klaar-zonder-ai",
  "voortgang": { "stap": "verificatie | extra | signalen | klaar", "gedaan": 12, "totaal": 40 },
  "ai": {
    "beschikbaar": false,
    "reden": "Geen GREENPT_API_KEY ingesteld; AI-stappen niet gedraaid.",
    "chatModel": "glm-5.3",
    "signaalModel": "metis",
    "impact": { "energieWh": 0.0, "co2Gram": 0.0, "aanroepen": 0, "invoerTokens": 0, "uitvoerTokens": 0 },
    "fouten": { "verificatie": 0, "extra": 0, "signalen": 0 }
  },
  "wet": [ "WetRegel" ],
  "suggesties": [ "Suggestie" ],
  "weggelaten": [ "Weggelaten" ],
  "boom": "Knoop",
  "log": [ "Stap" ],
  "samenvatting": {
    "kandidaten": 172, "voorgesteld": 64, "weggelaten": 108,
    "letterlijkInBron": 40, "onderbouwdMetCitaat": 15, "geenBron": 9,
    "aiVoorstellen": 3, "aiVerworpen": 1,
    "open": 64, "correct": 0, "incorrect": 0, "aangepast": 0
  }
}
```

`ai.impact` sums what GreenPT reports per call: energy (Wh), CO₂ (gram) and tokens (`invoerTokens`/`uitvoerTokens`, absent until the first live call and in mock mode). `aanroepen` is the number of real model calls; one verification call covers up to 8 suggestions, so each of its log steps carries `impact.aandeel` (1/n) of that call. A full Hilversum run is about 100 calls, 150k input tokens, 12k output tokens and 13.5 Wh.

`ai.fouten` accumulates per `/ai` chunk. `verificatie` counts batches with at least one failed or missing result, `extra` is 1 if the extra proposal step failed, and `signalen` counts suggestions whose signal check failed or returned no result. Older analyses may lack these counters. The UI should show a warning when any count is above 0, including at status `klaar`.

### Suggestie

```json
{
  "id": "vng:G11",
  "stroom": "regel",
  "catalogus": "vng-cloud",
  "titel": "EU/EER-jurisdictie of gelijkwaardig beschermingsniveau",
  "tekst": "Data en dienstverlening vallen onder Europese wetgeving of gelijkwaardige bescherming.",
  "soort": "wens",
  "bewijs": { "wat": "Contract", "sterkte": 2, "moment": "bij inschrijving" },
  "aanleiding": ["FUNC"],
  "reden": "Gewenst bij BBN2 (VNG §4.3) en geldt voor SaaS (toepassingsgebied Algemeen).",
  "bron": {
    "bronId": "vng-handreiking-cloud-2026",
    "titel": "VNG Handreiking Eisen aan gemeentelijke Cloudvoorzieningen",
    "versie": "juli 2026 (concept na marktconsultatie)",
    "url": "https://vng.nl/sites/default/files/2026-07/handreiking-cloud-voor-gemeenten.pdf",
    "opgehaald": "2026-12-09",
    "plaats": "Bijlage PvE, G11",
    "citaat": "Data en dienstverlening vallen onder Europese wetgeving of gelijkwaardige bescherming.",
    "verificatie": "letterlijk-in-bron",
    "gevondenDoor": "catalogus"
  },
  "uitleg": null,
  "signalen": {
    "bron": "niet-gedraaid",
    "relevantie": null,
    "bronSteunt": null,
    "vlaggen": []
  },
  "controles": [
    { "code": "of-gelijkwaardig", "ernst": "waarschuwing", "tekst": "Verwijst naar een norm zonder 'of gelijkwaardig'.", "wet": "Aw 2012 art. 2.76 lid 2–4" }
  ],
  "beoordeling": { "status": "open", "door": null, "op": null, "toelichting": null, "geschiedenis": [] },
  "volgorde": 7
}
```

| Field | Values |
|---|---|
| `id` | Stable across reruns: `vng:<ID>`, `sjabloon:<artikel-id>`, `ai:<hash of quote>` |
| `stroom` | `regel` (catalogue + rules) or `ai` (extra candidate found by the chat model; label it "AI-voorstel") |
| `catalogus` | `vng-cloud`, `sjabloon` (the site's own contract texts), `ai` |
| `soort` | `knock-out eis`, `wens`, `geschiktheidseis`, `uitvoeringsvoorwaarde`, `contractbepaling` |
| `bewijs.sterkte` | 1 zelfverklaring · 2 contractuele toezegging · 3 document · 4 test/demonstratie · 5 onafhankelijke audit/certificaat |
| `bewijs.moment` | `bij inschrijving`, `na voorlopige gunning`, `tijdens contract` |
| `aanleiding` | which inputs triggered it: `SEAL`, `FUNC`, `WET` |
| `bron.verificatie` | `letterlijk-in-bron` (the requirement text itself is in the source; for a sjabloon article, every lid must match and the displayed quote is from the first lid) · `onderbouwd-met-citaat` (a verbatim supporting passage was found; the requirement text is derived) · `geen-bron-gevonden` · `niet-gecontroleerd` (the check is pending or failed; a failure carries `bron.reden`) |
| `bron.gevondenDoor` | `catalogus`, `regel` (deterministic exact-text search), `chat-llm` |
| `signalen.bron` | `metis`, `mock` (offline demo mode only) or `niet-gedraaid` (with `reden`); `signalen.model` names the model that answered |
| `signalen.relevantie`, `signalen.bronSteunt` | 0–1 probability from Metis, or `null` |
| `signalen.vlaggen[]` | `{ "code": "merk" \| "niet-toetsbaar" \| "kennis-ipv-prestatie" \| "nationaliteit", "vraag": "…", "kans": 0.83 }` |
| `controles[]` | Deterministic WET checks: `merk`, `of-gelijkwaardig`, `nationaliteit`, `proportionaliteit`, `kennis-ipv-prestatie`. `ernst`: `waarschuwing`, or `let-op` (a sjabloon clause that names an audit, certificate or sovereignty at small value or for a module: the system only reads the clause text) |
| `beoordeling.status` | `open`, `correct`, `incorrect`, `aangepast`, `opnieuw-geanalyseerd` (back to the ambtenaar after a rerun) |
| `volgorde` | Review order. Flagged and least certain first when Metis or mock signals are available, otherwise catalogue order |

If verification fails during `/opnieuw`, the status stays `incorrect` so the UI can offer a retry. The rejected source and explanation are cleared from the current suggestion. The new `beoordeling.geschiedenis` entry keeps the old source and explanation and records `heranalyseFout: { reden, afgewezenPassageId }` (`afgewezenPassageId` may be null). If verification succeeds and the signal check fails, the new source stays in place and `signalen` is `niet-gedraaid` with a reason.

### Weggelaten (left out, always with a reason)

```json
{ "kandidaatId": "sjabloon:soc-continuiteit-zorg", "titel": "Continuïteit van zorg", "catalogus": "sjabloon",
  "reden": "Deze eis geldt niet bij deze tendersoort.", "wie": "Regel" }
```

### WetRegel (WET, supplied by the system)

```json
{ "id": "aw-1.10", "groep": "proportionaliteit | specificaties | ondergrens",
  "titel": "Proportionaliteit", "regel": "Eisen staan in redelijke verhouding tot het voorwerp van de opdracht.",
  "bron": { "bronId": "aanbestedingswet-2012", "plaats": "art. 1.10 lid 1", "citaat": "…", "url": "…", "gecontroleerdOp": "2026-12-09" },
  "uitkomst": "Opdrachtwaarde € 790.000 ligt boven de Europese drempel voor decentrale overheden (€ 216.000)." }
```

### Knoop (redeneerboom)

```json
{ "id": "k1", "label": "Aanvraag: Enterprise Service Bus, SEAL-4", "soort": "aanvraag", "wie": "Inkoper",
  "status": null, "detail": "…", "ref": null, "kinderen": [ "Knoop" ] }
```

`soort`: `aanvraag`, `bronnen`, `bron`, `kandidaten`, `kandidaat`, `stap`, `uitkomst`, `groep`.
`wie`: `Regel`, `Chat-LLM`, `Metis`, `Ambtenaar`, `Inkoper`, or `null` for grouping nodes.
`ref`: a suggestion id, so the UI can jump from the tree to the suggestion.
The first level always lists **every** catalogue candidate (proposed and left out), so nothing disappears unseen.

`label` "geen geverifieerde bron" = approved by the ambtenaar although the system found no verified quote.
Suggestions may also carry `eisLabel` and `eisNotitie` (set by an edit) and `bronHint` (the catalogue's free-text source).

### Stap (log entry)

```json
{ "nr": 17, "tijd": "2026-12-09T16:02:12.004Z", "wie": "Chat-LLM", "actie": "verificatie",
  "kandidaatId": "sjabloon:exit-plan", "uitkomst": "Citaat gevonden in GIBIT 2025 art. 29.1",
  "model": "glm-5.3", "impact": { "energieWh": 0.22, "co2Gram": 0.017, "invoerTokens": 1260, "uitvoerTokens": 227, "aandeel": 0.125 } }
```

| `actie` | What it records |
|---|---|
| `invoer` | SEAL and FUNC choices supplied by the inkoper |
| `selectie` | Why a catalogue candidate was proposed or left out |
| `wet` | The applied legal rules |
| `controle` | Deterministic checks that raised warnings or points of attention |
| `bronnencontrole` | The literal sources check when the corpus is unavailable |
| `passages-zoeken` | Source passage retrieval for AI work |
| `verificatie` | AI verification and its outcome |
| `citaatcontrole` | An exact-text check of a proposed quote |
| `extra-voorstellen` | The outcome of searching for extra AI proposals |
| `extra-verworpen` | An extra proposal whose quote was not found. Carries `titel` and `citaat` |
| `extra` | A skipped extra phase or a failure without an `extra-voorstellen` log entry |
| `signalen` | The Metis or mock signal check and its outcome |
| `beoordeling` | The ambtenaar's verdict |
| `aanpassing` | The ambtenaar's edit to a suggestion |
| `opnieuw` | The ambtenaar's request to re-analyse one suggestion |

A step that could not run has an `uitkomst` starting with "niet gedraaid" or "niet-gedraaid" plus the reason.

### Individuele eis (`/eisen`)

```json
{ "nr": "E-01", "suggestieId": "vng:G11", "titel": "…", "tekst": "…", "soort": "knock-out eis",
  "bewijs": { "wat": "Contract", "sterkte": 2, "moment": "bij inschrijving" },
  "bron": { "…": "as in Suggestie" },
  "label": "bron geverifieerd | aangepast door ambtenaar | eigen tekst, geen bron | geen geverifieerde bron",
  "goedgekeurdDoor": "naam", "goedgekeurdOp": "2026-12-09T16:10:00.000Z" }
```

## Runtime

- Local: `cd systeem && npm start` → http://localhost:8787 serves `site/` and `/api/*`.
- Trial runs without the server: `npm run proef -- casussen/hilversum-esb.json`.
- GreenPT: set `GREENPT_API_KEY` in `systeem/.env` (never committed). Without it the rule streams,
  exact-quote checks, WET checks, tree, review and export all work; AI steps are marked "niet gedraaid".
- Hosted *(may change)*: one Cloudflare Worker serving `site/` + `/api/*`, review state in D1,
  the key as a Worker secret.

## Meetbaar (v1, 10 dec 2026): gekozen clausules meetbaar maken

Ontwerp: `ONTWERP-MEETBAAR.md` (leidend). Kern: `src/meetbaar.js` (`maakMeetbaar`), regeltabellen: `src/meetregels.js`,
getallen en eenheden: `src/getallen.js`, PvE: `src/meetbaar-pve.js`. Alles is portable en draait ook in de browser op een
opname. Er zijn **geen nieuwe API-eindpunten**: de beoordeling en het PvE werken op het object hieronder.

Proef en opname: `node scripts/meetbaar-proef.mjs --casus zaaksysteem-saas [--mock] [--uit <pad>]`. De opname is
`{ versie: 'proeflab-meetbaar-1', gemaakt, mock, mockFouten?, casusId, meetbaar: Meetbaar, spoor: { systeem, aanroepen: [{ voorstelId, gebruiker, antwoord, afgekapt?, fout? }], passages: { <passageId>: { id, bronId, titel, plaats, tekst } } } }`.

### Invoer

- `casus`: zoals `casussen/zaaksysteem-saas.json`, met `func`, `selectie` (`niveau` 0–4, `niveauHerkomst`, `tendersoort`,
  `scope`), `uitsluitenBronnen` (leave-one-out: eigen aanbesteding nooit als bron) en optioneel `voorbeeld: true` (een
  verzonnen casus: ingevulde feiten krijgen herkomst "voorbeeldwaarde casus" in plaats van "invoer inkoper").
- `selectie`: uitvoer van Octavians `selecteer.py` (`data/selectie-<casus>.json`): `gekozen[]` met `clausule.tekst[]` en
  `clausule.openPlekken[]` (`{ lid, label, start, eind, voor, na }`), plus `afvallers[]` met reden. Alleen gelezen.
- `inkoperDocumenten` (optioneel): `[{ titel, tekst }]` → sessiebron `inkoper:<n>` (soort `inkoper`), eigen BM25-index.

### Meetbaar

```json
{
  "versie": "meetbaar-2026-12-09.1",
  "casus": { "naam": "Zaaksysteem als SaaS", "organisatie": "Gemeente Voorbeeldstad", "niveau": 3, "niveauHerkomst": "…",
             "tendersoort": "ict-zaak", "voorbeeld": true, "uitsluitenBronnen": [], "inkoperDocumenten": [] },
  "profiel": { "SOV-1": { "niveau": 3, "vorm": "minimumeis", "herkomst": "aanname casus", "toelichting": "…",
                          "ondergrens": 0, "ondergrensHerkomst": "…", "geschiedenis": [] }, "…": "SOV-2 t/m SOV-8" },
  "selectie": { "bron": "…selecteer.py…", "bibliotheek": { "…": "…" }, "telling": { "gekozen": 46, "afgevallen": 73, "metOpenPlekken": 22, "openPlekken": 36 },
                "afvallers": [ { "id": "…", "titel": "…", "regel": "R-NIVEAU", "groep": "…", "reden": "…" } ] },
  "clausules": [ "Clausule" ],
  "voorstellen": [ "Voorstel" ],
  "vaag": [ { "clausuleId": "dataoverdracht", "lid": 0, "term": "gangbaar", "context": "…", "melding": "…" } ],
  "dekking": [ "Dekking" ],
  "telling": { "clausules": 46, "openPlekken": 36, "perSoort": { "aanbestedingsfeit": 9, "meetwaarde": 21, "beleidskeuze": 4, "inschrijver": 2 },
               "grootheden": 14, "ingevuld": 3, "voorgesteld": 18, "open": 15 },
  "log": [ { "nr": 1, "tijd": "…", "wie": "regel | taalmodel | code | ambtenaar", "actie": "…", "onderwerp": "…", "uitkomst": "…", "model": "…", "impact": { "…": "…" } } ],
  "ai": { "model": "deepseek-v4.1-flash-1017", "beschikbaar": true, "reden": "alleen als niet beschikbaar", "aanroepen": 14,
          "invoerTokens": 0, "uitvoerTokens": 0, "energieWh": 0, "co2Gram": 0, "fouten": 0,
          "perAanroep": [ { "voorstelId": "voorstel:beschikbaarheid", "ms": 0, "tokens": { "invoer": 0, "uitvoer": 0 }, "energieWh": null, "co2Gram": null } ] },
  "duurMs": 0
}
```

`ai` telt zoals de bestaande pijplijn: wat GreenPT per aanroep meldt (tokens, energie, CO₂). In mock-modus zijn tokens en
energie 0. Eén aanroep per **grootheid**, nooit per clausule; maximaal 4 tegelijk.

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
  "waarde": "in te vullen tekst of null", "herkomst": "voorbeeldwaarde casus | invoer inkoper | aanname casus | voorstel taalmodel met citaat | null",
  "status": "ingevuld | open | voorgesteld | eenheid-past-niet | geen-voorstel", "gemarkeerd": true,
  "wie": "systeem | inkoper | inschrijver | ambtenaar", "reden": "waarom nog open, of waarom gemarkeerd" }
```

| `soort` | Wat gebeurt er |
|---|---|
| `aanbestedingsfeit` | Gewone code uit de casus (bestuurslaag → "GIBIT 2025" / "VNG Standaard Verwerkersovereenkomst Gemeenten"; `looptijdMaanden` → jaren als dat exact kan). Ontbreekt het feit: `status: open`, `wie: inkoper`. **Gaat nooit naar het taalmodel.** |
| `profielkeuze` | Huidig of minimumniveau uit het niveauprofiel (`SEAL-n`). Een doel-, eind- of groeiniveau volgt niet uit het profiel en blijft open (`wie: inkoper`). |
| `inschrijver` | Blijft open: in te vullen door inschrijver. |
| `beleidskeuze` | Blijft open: in te vullen door inkoper. Het systeem stelt geen waarde voor (log: "niet-gedraaid"). |
| `meetwaarde` | Per grootheid één voorstel (zie Voorstel). |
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
  "beoordeling": { "status": "open | akkoord | andere-waarde | afgewezen", "waarde": null, "reden": null, "door": null, "op": null,
                   "label": "voorstel goedgekeurd | aangepast door ambtenaar | null", "geschiedenis": [] } }
```

Controles (code, geen model): (a) `citaatInBron`: het citaat staat letterlijk (na normalisatie, minimaal 25 tekens) in een
van de **aangeboden** passages; die komen nooit uit `uitsluitenBronnen`. Faalt (a), dan `status: afgewezen`, `waarde: null`,
zekerheid 0. (b) `waardeInCitaat`: elke hoeveelheid uit de waarde staat als hoeveelheid in het citaat ("vier uur" = "4 uur",
"99,5 procent" = "99.5%", "vier (4) jaar" = "4 jaar"; "4 uur" telt niet in "24 uur"). Faalt (b), dan
`status: waarde-niet-in-citaat`, zekerheid max. 30, en de plekken krijgen `gemarkeerd: true`.

Zekerheid (vaste regel, "zekerheid volgens regel", geen gekalibreerde kans), op de `soort` van de geciteerde bron:

| Basis | Zekerheid |
|---|---|
| `wet` | 95 |
| `norm`, `handreiking`, `beleid`, `voorwaarden` | 85 |
| `inkoper` (document van de inkoper) | 80 |
| `aanbesteding`, en dezelfde genormaliseerde waarde staat ook in een passage over hetzelfde onderwerp (een van de `kernwoorden` van de grootheid) van een **andere** aanbesteding | 70 |
| `aanbesteding`, alleen deze | 55 |
| (b) niet gehaald | max. 30 |
| geen bron, geen waarde, afgewezen, fout of niet gedraaid | 0 |

Aanbestedingen worden per aanbesteding geteld, niet per document: documenten met hetzelfde kenmerk in de titel (Den Haag
`dh-leidraad` en `dh-edepot`, kenmerk 210162) zijn één aanbesteding. Een uitgesloten bron telt nooit mee.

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

### Beoordeling en PvE (portable, geen eindpunten)

- `beoordeelVoorstel(meetbaar, voorstelId, { oordeel, waarde?, reden?, door }, nu?)` → nieuw Meetbaar. `oordeel`:
  `akkoord` (alleen bij een gecontroleerde waarde), `andere-waarde` (waarde en reden verplicht; label "aangepast door
  ambtenaar"; werkt ook op een voorstel zonder waarde, zo vult de ambtenaar in) of `afgewezen` (reden verplicht). Het
  oordeel geldt voor alle plekken in `gebruiktIn`. Logstap `wie: 'ambtenaar'`, `actie: 'beoordeling'`.
- `wijzigProfiel(meetbaar, doel, niveau, reden, door, nu?)` (en het pure `pasProfielAan(profiel, …)`): alleen met reden,
  niveau 0–4, nooit onder `ondergrens`. Logt ook "niet-gedraaid: Octavians selectie is niet opnieuw gedraaid".
- `maakMeetbaarPve(meetbaar)` → `{ meta, clausules: [{ nr: 'C-01', id, titel, hoofdstuk, soortRegel, sov, vorm, bewijs, moment, tekst: [definitieve leden], plekken: [{ nr, lid, label, soort, voorstelId, tekst, ingevuld, wie, label, herkomst, bron, zekerheid }], bronnen: [{ bronId, titel, plaats, citaat, voorstelId }], bronClausule }], dekking, vaag, disclaimer }`.
  In de tekst: een goedgekeurde of aangepaste waarde; "[voorstel: X, nog niet beoordeeld]"; anders "[in te vullen door
  inkoper | inschrijver | ambtenaar: label]" of "[beleidskeuze, in te vullen door inkoper: label]". Variabelen
  (`{{opdrachtgever}}`, `{{aankoop}}`, `{{niveau}}`, `{{niveaunaam}}`) komen uit de casus; een onbekende blijft zichtbaar als
  "[naam: in te vullen door inkoper]".
- `meetbaarPve(meetbaar, 'json' | 'md' | 'csv')` → `{ inhoud, mime, bestandsnaam }`. De CSV heeft per clausule één rij met
  kolommen Nr, Clausule, Hoofdstuk, Soort regel, SOV-doel, Vorm, Tekst, Nog in te vullen (wie), Bewijs, Moment van bewijs,
  Bronnen, Voldoet (ja/nee), Toelichting inschrijver.

Het veld `svb` (en elk ander SVB- of ATLAS-veld) komt nergens in een Meetbaar of PvE voor.
