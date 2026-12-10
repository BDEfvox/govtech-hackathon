# Dossier-API

De kern (`kern/`) over HTTP. De API voegt geen regels toe en telt niets: een dossier, document of export uit de API is
byte-gelijk aan wat een scherm met `Kern` in de browser uitrekent bij dezelfde invoer, bronnen en `wanneer`.
Vormen: `kern/typen.js`. Functies en foutcodes: `kern/index.js`. Code: `src/dossier-api.js`; de kern komt alleen binnen
via `src/kern-ingang.js` (`kern/index.js`). Deze API staat los van `/api/meetbaar` uit `CONTRACT.md`.
Concept, opgesteld met hulp van AI; geen juridisch advies.

**Er is geen aanmelding.** Naam en rol komen uit het verzoek en worden niet gecontroleerd: iedereen die de API kan
bereiken kan elk dossier lezen en wijzigen waarvan hij het id kent of raadt, en met rol `kantoor` besluiten nemen.
Gebruik haar alleen voor demonstraties, zonder echte persoons- of bedrijfsgegevens.

## Routes

`door` is `{ "wie": "naam", "rol": "ambtenaar" | "jurist" | "kantoor", "functie"?: "…" }`. Het tijdstip zet de server;
een meegestuurde `wanneer` wordt genegeerd. Elke POST stuurt een JSON-object.

| Methode en pad | Verzoek | Kern | Antwoord |
|---|---|---|---|
| GET `/api/naslag` | | `naslag` | `Naslag` |
| POST `/api/voorstel` | `{ omschrijving }` | `stelVoor` | `Voorstel` |
| POST `/api/dossiers` | `{ invoer?, door, id? }` | `beginDossier`, met de bibliotheekstand van het Kantoor | 201 `Dossier` |
| GET `/api/dossiers/:id` | | `laad` | `Dossier` |
| POST `…/:id/invoer` | `{ deel, door, reden? }` | `wijzigInvoer` | `Dossier` |
| POST `…/:id/wijzigingen` | `{ soort, redenSoort, reden, door, eisId?, eis?, naar?, wijzigingId? }` | `pasWijzigingToe` | `Dossier` |
| POST `…/:id/meetbaar` | `{ bronnen?, eisIds? }` | `maakMeetbaar` | `Dossier` |
| POST `…/:id/plekken/:plekId` | `{ oordeel, reden, waarde?, door }` | `beoordeelPlek` | `Dossier` |
| POST `…/:id/naar-kantoor` | `{ door }` | `stuurNaarKantoor` | `{ kantoor, dossier }` |
| POST `…/:id/verwerk-besluiten` | `{}` | `verwerkBesluiten` | `Dossier` |
| POST `…/:id/definitief` | `{ door }` | `maakDefinitief` | `Dossier` |
| GET `…/:id/document?vorm=&delen=` | | `maakDocument`, `exporteer` | zonder `vorm` een `Document`; met `vorm` (`markdown`, `csv`, `html`, `docx`, `json`) het bestand als bijlage |
| GET `/api/kantoor` | | | `Kantoor` |
| POST `/api/kantoor/zaken/:id/besluit` | `{ uitkomst, reden, door, eis?, bereik? }` | `besluitKantoor` | `Kantoor` |
| POST `/api/kantoor/signalen` | `{ signalen: Wetwachtsignaal[] }` | `stuurNaarKantoor` | `Kantoor` |

- `:plekId` is URL-gecodeerd (`meldplicht%231` voor `meldplicht#1`).
- `delen` is een lijst met komma's, bijvoorbeeld `eisen,niveau`.
- Een id heeft 4 tot 61 tekens: kleine letters, cijfers, `-` en `_`. Zonder `id` leidt de kern er een af uit het tijdstip
  (`dossier-JJJJMMDDuummss`). Bestaat dat al, dan volgt 409; geef zelf een id mee als dat kan gebeuren. Zo'n afgeleid id
  is te raden.
- `meetbaar` zoekt in het bronnencorpus van `systeem/data/corpus.json`. Met `bronnen` komen er documenten van de inkoper
  bij: `[{ id, titel, soort: "inkoper", passages: [{ plaats, tekst }] }]`. Een andere soort wordt geweigerd, omdat de soort
  de zekerheid bepaalt. De documenten zelf worden niet bewaard; een gevonden citaat staat wel in het dossier.
- `vorm=docx` geeft een Word-bestand (bytes); de andere vormen zijn tekst.
- `naar-kantoor` neemt naast `door` ook `antwoorden` aan (`[{ zaakId, antwoord }]`): het antwoord van de indiener op een
  vraag die het Kantoor terugstuurde (`uitkomst: "terug-met-vraag"` bij een besluit).
- Een eis die alleen voor deze tender is weggehaald, gaat bij `naar-kantoor` mee als zaak `ter-kennisname`. Die zaak houdt
  `definitief` niet tegen; het Kantoor kan er alleen kennis van nemen (`goedgekeurd`, met `bereik: "bibliotheek"` vervalt
  de eis voor iedereen). Een zaak over een ingetrokken wijziging krijgt bij de volgende `naar-kantoor` de status
  `ingetrokken`; een besluit daarover geeft 409 `zaak-ingetrokken`.

## Fouten

`{ "fout": { "code": "…", "melding": "…", "details": … } }`. Een `KernFout` houdt haar code, melding en details.

| Status | Wanneer |
|---|---|
| 400 | Het verzoek klopt niet: elke `KernFout` die niet hieronder staat, plus `verzoek-ongeldig`, `id-ongeldig`, `bronnen-ongeldig`, `signalen-ongeldig`, `ongeldig-pad` |
| 404 | `onbekend-pad`, `dossier-onbekend` |
| 409 | De stand laat het niet toe: `dossier-definitief`, `poort-dicht` (redenen in `details`), `al-besloten`, `geen-voorstel`, `dossier-onleesbaar`, `dossier-bestaat`, `al-aangevraagd`, `vraag-staat-open`, `geen-open-vraag` |
| 500 | `interne-fout` |

Ongeldige JSON (400) en een te groot verzoek (413) vangt de server af vóór de API; die houden de vorm uit `CONTRACT.md`
(`{ "fout": "…", "code": "…" }`).

## Taalmodel

Is er een provider (`src/ai/`), dan vraagt `meetbaar` per gevulde plek aan Metis hoe waarschijnlijk de waarde bij de eis
past. Naar het model gaan alleen de titel van de eis, het label van de plek, de waarde en het citaat. Het antwoord is een
signaal bij de eis en verandert niets. Zonder sleutel, of als een aanroep mislukt, staat `niet-gedraaid` in het logboek.
Met `--mock` begint elk signaal met "MOCK".

## Opslag

Dezelfde opslag als de meetbaar-stroom (bestanden in `data/sessies/`, in de Worker de D1-tabel `analyses`). Een dossier is
één record `ds_<id>` met de tekst van `bewaar` (rond 270 kB); het Kantoor is één record `kantoor_stand`.

## Grenzen

- Wijzigingen op hetzelfde dossier of op het Kantoor lopen na elkaar **binnen één proces**. In de Worker kunnen twee
  instanties tegelijk schrijven; dan wint de laatste en gaat de andere wijziging verloren.
- `naar-kantoor` bewaart eerst het Kantoor en dan het dossier. Mislukt het tweede, dan staan bij opnieuw sturen de zaken
  van de wijzigingen dubbel in de wachtrij.
- `meetbaar` over het hele corpus kost in Node ongeveer 0,3 seconde rekentijd. Dat is ver boven de CPU-grens van het
  gratis Workers-plan (10 ms): daar moet u rekenen op een afgebroken verzoek. Lokaal (`wrangler dev`) draait het wel,
  maar die grens geldt daar niet.
- Het gratis Workers-plan staat 50 externe aanroepen per verzoek toe. Zijn er meer gevulde plekken, dan mislukken de
  signalen daarna en staat dat in het logboek; vraag ze dan per groep met `eisIds`.
- De kern laadt alleen haar eigen gegevensbundel (`kern/gegevens/bundel.js`), zonder SVB- en ATLAS-velden (`INTERN.md`
  regel 4); een test in `kern/test/` bewaakt dat.
