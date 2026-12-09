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
