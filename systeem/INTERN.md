# Internal module interfaces (for the people and agents building `systeem/`)

Read `CONTRACT.md` first: it defines the JSON shapes (`Invoer`, `Analyse`, `Suggestie`, `Bron`, `Knoop`, `Stap`).
This file defines how the modules inside `systeem/src/` call each other.

## Hard rules

1. **Portable core.** Everything in `src/` except `src/node/` and `src/worker/` must run unchanged in Node 20+,
   a Cloudflare Worker and a browser: plain ES modules, **no `node:` imports, no `fs`, no `process.env`,
   no `eval`/`new Function`**. Data and dependencies are passed in as arguments (`deps`).
2. **Zero npm dependencies.** Use only the platform (`fetch`, `crypto.subtle`, `TextEncoder`).
3. **Low request-time CPU.** Anything that can be computed at build time is computed by a script in `scripts/`
   and written to `data/*.json`. At request time: lookups, string matching inside one source, small loops.
4. **No Alkemio-only material.** Never read, copy or send `svb`, `svbMaatregelen` or any SVB/ATLAS field
   from the site's data. Strip those fields when you load site data.
5. **Honesty in code.** No placeholder logic presented as done, no `// TODO: real implementation`,
   no silent fallbacks that hide a failed step. If a step cannot run, record that in the log and the output
   (`"niet-gedraaid"`, with the reason).
6. Tests: `node --test` files in `test/`, named `<module>.test.js`. Use `node:test` + `node:assert/strict`
   (tests may use `node:` imports; the core may not).

## Data files (generated, committed)

| File | Built by | Shape |
|---|---|---|
| `data/corpus.json` | `scripts/bouw-bronnen.mjs` | `{ versie, gebouwd, bronnen: BronMeta[], passages: Passage[], index: Bm25Index }` |
| `data/catalogus-vng.json` | `scripts/bouw-catalogus.mjs` | VNG's 59 requirements with scope, BBN table and verification result |
| `data/kandidaat-passages.json` | `scripts/bouw-catalogus.mjs` | `{ "<kandidaatId>": ["<passageId>", …top 5] }` precomputed BM25 hits for every catalogue candidate |

```js
/** BronMeta */ { id, titel, uitgever, versie, datum, url, opgehaald, sha256, soort, taal, licentie, tekens }
// soort: 'wet' | 'beleid' | 'norm' | 'voorwaarden' | 'handreiking' | 'aanbesteding'
/** Passage */  { id: '<bronId>#<n>', bronId, plaats: 'p. 23' | 'art. 29' | 'Bijlage PvE, G11', tekst }
```

## `src/bronnen.js` (owner: corpus worker)

```js
export function normaliseer(tekst)                 // NFKC, soft hyphens out, curly quotes → straight, dashes → '-',
                                                   // line-break hyphenation joined, whitespace collapsed, lower-case
export function laadCorpus(json)                   // → Corpus (adds lookup maps; cheap)
export function bron(corpus, bronId)               // → BronMeta | null
export function passage(corpus, passageId)         // → Passage | null
export function zoek(corpus, query, { k = 5, bronIds } = {})   // BM25 → [{ passageId, bronId, score }]
export function vindCitaat(corpus, citaat, { bronId, passageId } = {})
// → { gevonden: true, bronId, passageId, plaats, context } | { gevonden: false, reden }
// Exact match of normaliseer(citaat) inside normaliseer(source text). Searches the given passage, else the
// given source, else all sources. Quotes shorter than 25 normalised characters never count as found.
export function context(corpus, bronId, citaat, tekens = 400)  // surrounding text for the side-by-side view
```

## `src/ai/` (owner: AI worker)

```js
// src/ai/provider.js
export function maakGreenPT({ apiKey, basisUrl = 'https://api.greenpt.ai', chatModel = 'glm-5.3',
                              signaalModel = 'metis', fetch = globalThis.fetch, timeoutMs = 60000 })
export function maakMockProvider(opties)           // deterministic, offline; same interface
// Provider interface:
// { naam, beschikbaar: boolean, reden?: string,
//   chat({ systeem, gebruiker, json: true, maxTokens, temperatuur }) → { tekst, model, impact }
//   beslis({ state, vragen: [{ id, type: 'noul'|'choice'|'score', vraag, opties? }] })
//        → { antwoorden: [{ id, antwoord, kans }], model, impact } }
// impact: { energieWh, co2Gram } | null  (from GreenPT's response `impact` object when present)

// src/ai/verificatie.js
export async function verifieer(kandidaten, { provider, corpus, bronnen, log, feedback })
// kandidaten: [{ id, titel, tekst, bronHint, passageIds }]   (bronHint = the catalogue's free-text source)
// → [{ kandidaatId, bron: Bron | null, uitleg, steunt: 'ja'|'deels'|'nee', verworpen?: reden }]
// One chat call covers a batch (max 8 candidates). Every returned quote goes through bronnen.vindCitaat;
// a quote that is not found gives bron = null and verworpen = 'citaat niet letterlijk gevonden'.

// src/ai/extra.js
export async function zoekExtra(invoer, bestaand, { provider, corpus, bronnen, log, max = 8 })
// → { voorstellen: Suggestie[] (stroom 'ai', only quotes that passed), verworpen: [{ titel, citaat, reden }] }

// src/ai/signalen.js
export async function signaleer(suggesties, invoer, { provider, log })
// → Map<suggestieId, Signalen>. One Metis call per suggestion (≤ 32 questions per call). Never drops anything.

// src/ai/json.js
export function haalJson(tekst)                     // robust JSON extraction from model output; throws a clear error
```

`log` is `(stap) => void` where `stap` is a `Stap` without `nr`/`tijd` (the caller adds them).

## `src/` core (owner: core worker)

```js
// src/invoer.js     export function valideer(invoer) → { ok: true, invoer } | { ok: false, fouten: [...] }
// src/sitedata.js   export function laadSiteData(CS)  // CS = the site's global after loading its scripts;
//                   // returns { sjabloon: CS.sjabloon, artikelen (svb stripped), tendersoorten, regels }
// src/regels-sjabloon.js  export function sjabloonStroom(invoer, site) → { kandidaten, weggelaten }
//                   // calls the site's own CS.sjabloon.eisen / afgevallen; does NOT re-implement selection
// src/regels-vng.js export function vngStroom(invoer, catalogusVng) → { kandidaten, weggelaten }
// src/wet.js        export function wetRegels(invoer) → WetRegel[];  export function controleer(suggestie, invoer) → controles[]
// src/boom.js       export function bouwBoom(analyse) → Knoop
// src/beoordeling.js  beoordeel / pasAan / markeerOpnieuw (pure: analyse in, new analyse out)
// src/pve.js        export function individueleEisen(analyse); export function pve(analyse, formaat)
// src/meetbaar.js   export async function maakMeetbaar(casus, { selectie, corpus, bronnen, provider, nu, inkoperDocumenten, spoor }) → Meetbaar
//                   beoordeelVoorstel / wijzigProfiel / pasProfielAan / maakNiveauprofiel (puur); zie CONTRACT.md, "Meetbaar"
// src/meetregels.js SOORT_REGELS, MEETREGELS, BEWIJSREGELS, VAGE_TERMEN (regels van ons, alleen data + kleine hulp)
// src/getallen.js   normaliseerWaarde / waardeInTekst / hoeveelheden (Nederlandse getallen en eenheden)
// src/meetbaar-pve.js maakMeetbaarPve(meetbaar); meetbaarPve(meetbaar, 'json'|'md'|'csv')
// src/analyse.js    export function maakAnalyse(invoer, deps) → Analyse (status 'regels-klaar')
//                   export async function voerAiStapUit(analyse, deps, { alles = false }) → Analyse
//                   export async function heranalyseer(analyse, suggestieId, toelichting, deps) → Analyse
// deps = { site, catalogusVng, corpus, kandidaatPassages, provider, nu: () => Date, id: () => string }
```

`src/node/` (Node server, CLI, file storage) and `src/worker/` (Cloudflare Worker, D1 storage) are thin
adapters that load data, build `deps` and call the core.

## De pagina (`ui/`) en de kern in de browser

De routekaart `ui/index.html` laat in "Proef: zaaksysteem" een opname van de meetbaar-stroom afspelen
(`ui/proef/meetbaar-zaaksysteem-saas.json`). Beoordelen (`beoordeelVoorstel`), niveau aanpassen (`wijzigProfiel`) en het
PvE (`maakMeetbaarPve`, `meetbaarPve`) draaien in de browser met **dezelfde** portable core als de server. Er staat geen
tweede kopie van die logica in de repo:

- `ui/proef/proef.js` importeert `../kern/meetbaar.js`. De map `kern/` bestaat alleen naast een geserveerde `ui/`:
  - **Worker:** `scripts/bouw-worker.mjs` kopieert `src/` zonder `node/` en `worker/` naar `dist-site/systeem/kern/`
    (en met `--zonder-site` ook naar `dist-site/kern/`, omdat `ui/` dan op `/` staat). Zie `scripts/kern.mjs`.
  - **Lokaal:** `cd systeem && npm run ui` (of `node scripts/serveer-ui.mjs --poort 8790`) serveert `ui/` op `/` en
    `src/` (zonder `node/` en `worker/`) op `/kern/`. Niets anders uit `systeem/` (daar staat `.env`).
  - Als bestand geopend (`file://`) laadt de Proef niet; de pagina zegt dan welke opdracht wel werkt.
- `ui/proef/proef-data.js` bevat de datalogica (aantallen, trechter, redeneerboom, open plekken, alternatieven, het
  afspelen van acties). Het importeert niets: de kernfuncties worden meegegeven. `test/proef-data.test.js` test het op de
  echte opname met de functies uit `src/meetbaar.js`.
- De staat per kijker is een lijst acties in `localStorage` (sleutel `inkooptafel-proef:<casus>:<gemaakt>`), bij het laden
  opnieuw afgespeeld met de kernfuncties. Een actie die de kern weigert, valt weg met een melding. Zonder `localStorage`
  werkt alles tot de pagina sluit.
- Een voorstel mag een veld `alternatieven` hebben (zelfde velden als een voorstel). Kiezen telt als oordeel
  `andere-waarde` met reden "alternatief uit <bron>". De huidige opname heeft dat veld nog niet; de test gebruikt een
  nagemaakte mini-opname.
