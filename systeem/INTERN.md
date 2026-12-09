# Interne module-interfaces (voor de mensen en agents die aan `systeem/` bouwen)

Lees eerst `CONTRACT.md`: daar staan de JSON-vormen (`Meetbaar`, en voor de oude stroom `Invoer`, `Analyse`,
`Suggestie`, `Bron`, `Knoop`, `Stap`). Dit bestand legt vast hoe de modules in `systeem/src/` elkaar aanroepen.

## Harde regels

1. **Portable core.** Alles in `src/` behalve `src/node/` en `src/worker/` moet ongewijzigd draaien in Node 20+, een
   Cloudflare Worker en een browser: gewone ES-modules, **geen `node:`-imports, geen `fs`, geen `process.env`,
   geen `eval`/`new Function`**. Data en afhankelijkheden komen binnen als argument (`deps`).
2. **Nul npm-afhankelijkheden.** Gebruik alleen het platform (`fetch`, `crypto.subtle`, `TextEncoder`).
3. **Lage CPU per verzoek.** Wat bij het bouwen kan worden berekend, berekent een script in `scripts/` en schrijft het
   naar `data/*.json`. Tijdens een verzoek: opzoeken, tekst vergelijken binnen één bron, kleine lussen.
4. **Geen materiaal dat alleen via Alkemio is gedeeld.** Lees, kopieer of verstuur nooit `svb`, `svbMaatregelen` of enig
   SVB- of ATLAS-veld uit de data van de site. Haal die velden weg bij het inladen.
5. **Eerlijkheid in de code.** Geen nepimplementatie die als klaar wordt gepresenteerd, geen `// TODO: echte versie`,
   geen stille terugval die een mislukte stap verbergt. Kan een stap niet draaien, leg dat dan vast in het log en in de
   uitvoer (`"niet-gedraaid"`, met de reden).
6. Tests: bestanden voor `node --test` in `test/`, genaamd `<module>.test.js`. Gebruik `node:test` en
   `node:assert/strict` (tests mogen `node:` importeren; de kern niet).

## Databestanden (gegenereerd, gecommit)

| Bestand | Gebouwd door | Vorm |
|---|---|---|
| `data/corpus.json` | `scripts/bouw-bronnen.mjs` | `{ versie, gebouwd, bronnen: BronMeta[], passages: Passage[], index: Bm25Index }` |
| `data/clausules.json` | `scripts/bouw_selectie.py` | `{ bron, peildatum, disclaimer, aantal, voorwaardenAfgeleid, clausules: [clausule uit eisen.yaml zonder svb, met openPlekken] }` |
| `data/selectie-<casus>.json` | `scripts/bouw_selectie.py` | Uitvoer van `selecteer.py` per casus met een blok `selectie` |
| `data/catalogus-vng.json` | `scripts/bouw-catalogus.mjs` | De 59 eisen van de VNG met toepassingsgebied, BBN-tabel en verificatieresultaat (oude stroom) |
| `data/kandidaat-passages.json` | `scripts/bouw-catalogus.mjs` | `{ "<kandidaatId>": ["<passageId>", …top 5] }`, vooraf berekende BM25-treffers per cataloguskandidaat (oude stroom) |

Verandert `contracten/regels/eisen.yaml`, draai dan `python3 systeem/scripts/bouw_selectie.py` (Python 3 met pyyaml) en
commit de uitvoer. `test/api-meetbaar.test.js` faalt als `clausules.json` en de bibliotheek van de site uit elkaar lopen.

```js
/** BronMeta */ { id, titel, uitgever, versie, datum, url, opgehaald, sha256, soort, taal, licentie, tekens }
// soort: 'wet' | 'beleid' | 'norm' | 'voorwaarden' | 'handreiking' | 'aanbesteding'
/** Passage */  { id: '<bronId>#<n>', bronId, plaats: 'p. 23' | 'art. 29' | 'Bijlage PvE, G11', tekst }
```

## `src/bronnen.js` (eigenaar: corpusbouwer)

```js
export function normaliseer(tekst)                 // NFKC, zachte koppeltekens weg, krulaanhalingstekens → recht,
                                                   // streepjes → '-', afbreking aan het regeleinde samengevoegd,
                                                   // witruimte samengevouwen, kleine letters
export function laadCorpus(json)                   // → Corpus (voegt opzoektabellen toe; goedkoop)
export function bron(corpus, bronId)               // → BronMeta | null
export function passage(corpus, passageId)         // → Passage | null
export function zoek(corpus, query, { k = 5, bronIds } = {})   // BM25 → [{ passageId, bronId, score }]
export function vindCitaat(corpus, citaat, { bronId, passageId } = {})
// → { gevonden: true, bronId, passageId, plaats, context } | { gevonden: false, reden }
// Exacte overeenkomst van normaliseer(citaat) binnen normaliseer(brontekst). Zoekt in de gegeven passage, anders de
// gegeven bron, anders alle bronnen. Citaten korter dan 25 genormaliseerde tekens tellen nooit als gevonden.
export function context(corpus, bronId, citaat, tekens = 400)  // tekst eromheen, voor de weergave naast elkaar
```

## `src/ai/` (eigenaar: AI-bouwer)

```js
// src/ai/provider.js
export function maakGreenPT({ apiKey, basisUrl = 'https://api.greenpt.ai', chatModel = 'deepseek-v4.1-flash-1017',
                              signaalModel = 'metis', fetch = globalThis.fetch, timeoutMs = 60000 })
export function maakMockProvider(opties)           // deterministisch, offline; zelfde interface
// Interface van een provider:
// { naam, beschikbaar: boolean, reden?: string,
//   chat({ systeem, gebruiker, json: true, maxTokens, temperatuur }) → { tekst, model, impact }
//   beslis({ state, vragen: [{ id, type: 'noul'|'choice'|'score', vraag, opties? }] })
//        → { antwoorden: [{ id, antwoord, kans }], model, impact } }
// impact: { energieWh, co2Gram } | null  (uit het object `impact` in het antwoord van GreenPT, als het er is)

// src/ai/verificatie.js
export async function verifieer(kandidaten, { provider, corpus, bronnen, log, feedback })
// kandidaten: [{ id, titel, tekst, bronHint, passageIds }]   (bronHint = de bron in vrije tekst uit de catalogus)
// → [{ kandidaatId, bron: Bron | null, uitleg, steunt: 'ja'|'deels'|'nee', verworpen?: reden }]
// Eén chataanroep dekt een batch (hoogstens 8 kandidaten). Elk teruggegeven citaat gaat door bronnen.vindCitaat;
// een citaat dat niet gevonden wordt, geeft bron = null en verworpen = 'citaat niet letterlijk gevonden'.

// src/ai/extra.js
export async function zoekExtra(invoer, bestaand, { provider, corpus, bronnen, log, max = 8 })
// → { voorstellen: Suggestie[] (stroom 'ai', alleen citaten die de controle haalden), verworpen: [{ titel, citaat, reden }] }

// src/ai/signalen.js
export async function signaleer(suggesties, invoer, { provider, log })
// → Map<suggestieId, Signalen>. Eén Metis-aanroep per suggestie (≤ 32 vragen per aanroep). Schrapt nooit iets.

// src/ai/json.js
export function haalJson(tekst)                     // JSON robuust uit modeluitvoer halen; gooit een duidelijke fout
```

`log` is `(stap) => void`, waarbij `stap` een `Stap` is zonder `nr`/`tijd` (die zet de aanroeper erbij).

## Kern van `src/`: meetbaar maken

```js
// src/meetbaar.js   export async function maakMeetbaar(casus, { selectie, corpus, bronnen, provider, nu, inkoperDocumenten, spoor }) → Meetbaar
//                   export function selectieUitIds(clausules, { niveau, tendersoort, scope, gekozen, afvallers }) → selectie
//                   beoordeelVoorstel / wijzigProfiel / pasProfielAan / maakNiveauprofiel (puur); zie CONTRACT.md, "Meetbaar"
// src/meetbaar-metis.js   voegMetisToe(meetbaar, { provider, nu?, spoor? }) → { meetbaar, spoor }
//                        puur: kansen per kandidaat, signalen, beoordelingsvolgorde, verbruik en log erbij
//                        één ronde per grootheid; met alternatieven ook omgekeerd; maximaal 4 tegelijk
//                        verandert geen waarde, kandidaatvolgorde, zekerheid of selectie; fouten krijgen een reden
//                        ook geëxporteerd uit meetbaar.js; API en proefscript roepen dit na maakMeetbaar aan
//                        voegClausuleMetisToe(meetbaar, { provider, nu?, max?, spoor?, opnieuw? }) → { meetbaar, spoor, voortgang }
//                        puur: vier kansen en vlaggen per clausule, in stukken van `max`; eigen velden, tellers en logstappen
//                        API: eigen eindpunt …/metis-clausules (hoogstens 40 per verzoek); proefscript: alles in één keer
//                        voegAfvallerMetisToe(meetbaar, { provider, bibliotheek, nu?, max?, spoor?, opnieuw? }) → idem
//                        puur: vraag `relevant` per afgevallen clausule (niet bij R-NIVEAU); de selectie blijft gelijk
//                        API: hetzelfde eindpunt, na de clausules en uit hetzelfde budget; zet `metisVoortgang`
// src/meetbaar-invoer.js  valideerAanvraag / valideerOordeel / valideerProfiel / valideerMetisClausules (strenge controle voor de API), LIMIETEN
// src/meetbaar-pve.js     maakMeetbaarPve(meetbaar); meetbaarPve(meetbaar, 'json'|'md'|'csv')
// src/meetregels.js       SOORT_REGELS, MEETREGELS, BEWIJSREGELS, VAGE_TERMEN (regels van ons, alleen data + kleine hulp)
// src/getallen.js         normaliseerWaarde / waardeInTekst / hoeveelheden (Nederlandse getallen en eenheden)
// src/api.js              export function maakApi(deps) → handel({ method, pad, query, body }) → { status, headers, body }
// deps voor de API = { corpus, clausules, provider, opslag, nu, id, … plus die van de oude stroom }
// opslag = { lees(id) → object|null, schrijf(object), lijst() → [{ id, naam, status, bijgewerkt }] }
```

## Scripts voor meetbaar maken

| Opdracht (vanuit `systeem/`) | Wat |
|---|---|
| `node scripts/meetbaar-proef.mjs --casus zaaksysteem-saas [--mock] [--uit <pad>]` | Draait chat, daarna Metis (per waarde, per clausule en per afvaller) en schrijft Meetbaar plus spoor weg. Standaard `ui/proef/meetbaar-<casus>.json`, met `--mock` eindigt de naam op `-mock.json`. |
| Dezelfde opdracht met `--alleen-metis` | Leest de bestaande opname op het uitvoerpad en schrijft die terug met de drie Metis-rondes. Geen nieuwe chataanroepen. Voegt `metisToegevoegd`, `spoor.metis`, `spoor.metisClausules` en `spoor.metisAfvallers` toe. Zonder bestaande opname volgt een fout. |
| Dezelfde opdracht met `--alleen-metis-afvallers` | Alleen de ronde per afvaller op een bestaande opname; de andere rondes en hun spoor blijven staan (de energiemeting van GreenPT verschilt per keer). Voegt `metisAfvallersToegevoegd` en `spoor.metisAfvallers` toe. |

`--mock` werkt zonder netwerk. Zonder die vlag gebruikt het script GreenPT met de sleutel uit `systeem/.env`.
`spoor.metis` bevat per ronde `voorstelId`, `volgorde`, `state`, `vragen`, `antwoorden` en bij een fout `fout`.
`spoor.metisClausules` bevat per clausule `clausuleId`, `state`, `vragen`, `antwoorden` en bij een fout `fout`.
`spoor.metisAfvallers` heeft dezelfde vorm met `afvallerId`.
Opnieuw draaien met `--alleen-metis` vervangt de vorige Metis-rondes: oude kansen, signalen en Metis-stappen in de log
gaan eerst weg. De rest van de log en alle chatuitkomsten blijven gelijk.

## Doorkliktest van de site (`scripts/doorklik-site.mjs`)

Klikt de site door in Chrome headless, via het Chrome DevTools Protocol. Er zijn geen npm-afhankelijkheden.
Het script start zelf `src/node/server.js --mock` op een vrije poort (nooit 8787, 8788 of 8795) en Chrome met een tijdelijk
profiel. Na afloop stopt het beide, ook bij een fout of Ctrl-C. Het wist ook de sessiebestanden van de analyses die het zelf
aanmaakte (`data/sessies/<id>.json`). Het praat nooit met GreenPT: draait de server niet in mockmodus, dan stopt het.
Verzoeken naar een andere host blokkeert het en telt het als FAIL.

| Opdracht (vanuit `systeem/`) | Wat |
|---|---|
| `npm run doorklik:site` | BAG Purmerend en het zaaksysteem, beide routes ("Probeer een voorbeeld" en "Ik weet het niveau al"), op 390 en 1280 px. |
| `… -- --casus bag --route zelf --breedte 390` | Een deel daarvan. |
| `… -- --uit <map>` | Screenshots en `rapport.json` in deze map. Standaard is dat een nieuwe tijdelijke map buiten de repo. |
| `… -- --root <pad>` | Start de server van een andere checkout, bijvoorbeeld de worktree van wie het paneel bouwt. Daar wordt niets in gewijzigd. |
| `… -- --url http://127.0.0.1:<poort>` | Test een server die al draait, in mockmodus. |
| `… -- --zonder-paneel`, `--zichtbaar`, `--hulp` | Alleen de routes testen, Chrome met venster, of alle opties tonen. |

Per run (casus × route × breedte) loopt het script tot het resultaatscherm, zoekt het paneel "Eisen meetbaar maken", vult de
verplichte keuzes in en start het paneel. Daarna wacht het op de uitkomst en klikt het in het eerste voorstel. Het meet:
- consolefouten en uitzonderingen;
- mislukte verzoeken en HTTP-fouten;
- alle `/api/*`-verzoeken, met methode, pad en status;
- horizontaal scrollen op elk scherm;
- bij elke klik in het paneel: of het aangeklikte onderdeel meer dan 80 px in beeld verschuift, en of de focus in het paneel blijft;
- of een klik echt aankomt op het bedoelde element;
- of het paneel dezelfde eisen naar `POST /api/meetbaar` stuurt als het resultaatscherm toont (zelfde niveau, zelfde aantal).

Het eindigt met PASS/FAIL per controle en per breedte. INFO is een opmerking over de site (bijvoorbeeld: het paneel stond
ingeklapt, of een ingang is verborgen) en telt niet mee. Exitcode 0 is alles goed, 1 is minstens één FAIL, 2 betekent dat de test
zelf niet kon draaien. `rapport.json` bevat per run ook de paneeltekst en de startaanvraag (niveau, gekozen ids, casus).

**Uitbreiden.** Alles wat aan de site of het paneel hangt, staat in het configblok bovenaan het script:
- `ROUTES`: de stappen per scherm, met `klik`, `typ`, `kies` en `vink` op labeltekst, zichtbare tekst of data-attribuut. Extra
  velden: `gaatVerder` (de klik brengt zelf naar het volgende scherm, dus geen klik op Volgende), `anders` (stappen voor als het
  element ontbreekt of uitstaat), `optioneel` en `alleenAlsLeeg`. `vlag` bij een route zet een site-vlag vóór het laden, voor een
  ingang die de site verbergt (nu `CS.toonIngangen` voor "Ik weet het niveau al");
- `SITE`: Volgende en het resultaatscherm;
- `PANEEL`: kop, startknop (`data-os="start"` en "Maak de eisen meetbaar"), uitkomstteksten, voorstel (`data-os-vid`), MOCK, de
  klikken, de verwachte en verboden API-paden en hoe de startaanvraag te lezen is. Met `openIngeklapt` klapt het script een
  dichte `<details>` rond het paneel open (het paneel staat nu onder "Meer");
- `CASUS_AANNAMES`: waarden die `site/js/casussen.js` niet geeft. Het niveau van het zaaksysteem voor "Ik weet het niveau al"
  is een aanname van de test.

Verandert een knoptekst of data-attribuut, pas dan alleen dat blok aan. Een nieuwe controle op het paneel komt in `testPaneel`.

## Kern van `src/`: oude stroom (wordt uitgefaseerd; de site roept die nu nog aan)

```js
// src/invoer.js     export function valideer(invoer) → { ok: true, invoer } | { ok: false, fouten: [...] }
// src/sitedata.js   export function laadSiteData(CS)  // CS = het globale object van de site na het laden van haar scripts;
//                   // geeft { sjabloon: CS.sjabloon, artikelen (zonder svb), tendersoorten, regels }
// src/regels-sjabloon.js  export function sjabloonStroom(invoer, site) → { kandidaten, weggelaten }
//                   // roept CS.sjabloon.eisen / afgevallen van de site zelf aan; bouwt de selectie NIET na
// src/regels-vng.js export function vngStroom(invoer, catalogusVng) → { kandidaten, weggelaten }
// src/wet.js        export function wetRegels(invoer) → WetRegel[];  export function controleer(suggestie, invoer) → controles[]
//                   // wetRegels dient ook de dekking bij meetbaar maken
// src/boom.js       export function bouwBoom(analyse) → Knoop
// src/beoordeling.js  beoordeel / pasAan / markeerOpnieuw (puur: analyse erin, nieuwe analyse eruit)
// src/pve.js        export function individueleEisen(analyse); export function pve(analyse, formaat)
// src/analyse.js    export function maakAnalyse(invoer, deps) → Analyse (status 'regels-klaar')
//                   export async function voerAiStapUit(analyse, deps, { alles = false }) → Analyse
//                   export async function heranalyseer(analyse, suggestieId, toelichting, deps) → Analyse
// deps = { site, catalogusVng, corpus, kandidaatPassages, provider, nu: () => Date, id: () => string }
```

`src/node/` (Node-server, CLI, opslag in bestanden) en `src/worker/` (Cloudflare Worker, opslag in D1) zijn dunne
adapters die data laden, `deps` bouwen en de kern aanroepen.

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
- Een voorstel heeft een lijst `alternatieven` (zelfde velden als een voorstel; leeg in oude opnames). Kiezen gaat via
  `beoordeelVoorstel(…, { oordeel: 'andere-waarde', alternatief: <index> })`: waarde en bron van het alternatief gaan mee
  naar het PvE.
