# Dossier-API

De [kern](../kern/index.js) over HTTP, in Node en in de Worker. De routes controleren de vorm van verzoeken,
roepen de kern aan en bewaren de resultaten. Een browser kan dezelfde kernfuncties aanroepen met dezelfde invoer, bronnen, tijd en signaalgever. Zie [kern/typen.js](../kern/typen.js) voor de gegevensvormen en
[src/dossier-api.js](src/dossier-api.js) voor de routes. De kern komt binnen via
[src/kern-ingang.js](src/kern-ingang.js). Voor de aparte route `/api/meetbaar` zie [het API-contract](CONTRACT.md).
De routes over het Kantoor horen bij het prototype van dat concept.
Concept, opgesteld met hulp van AI; geen juridisch advies.

**Er is geen aanmelding.** Naam en rol komen uit het verzoek. Iedereen die de API kan bereiken kan een dossier lezen en wijzigen met het id en besluiten nemen met rol `kantoor`.
Gebruik haar alleen voor demonstraties, zonder echte persoons- of bedrijfsgegevens.

## Routes

`door` is `{ "wie": "naam", "rol": "ambtenaar" | "jurist" | "kantoor", "functie"?: "…" }`. De server vervangt een meegestuurde `wanneer` door zijn eigen tijdstip. Elke POST verwacht een JSON-object en behandelt een lege body als
`{}`. De routes geven 200 bij succes, behalve waar anders vermeld. In de tabel staat `…` voor `/api/dossiers`.

| Methode en pad | Verzoek | Kern | Antwoord |
|---|---|---|---|
| GET `/api/naslag` | | `naslag` | `Naslag` |
| POST `/api/voorstel` | `{ omschrijving }` | `stelVoor` | `Voorstel` |
| POST `/api/dossiers` | `{ invoer?, door, id? }` | `beginDossier`, met de bibliotheekstand van het prototype, als die bestaat | 201 `Dossier` |
| GET `/api/dossiers/:id` | | `laad` | `Dossier` |
| POST `…/:id/invoer` | `{ deel, door, reden? }` | `wijzigInvoer` | `Dossier` |
| POST `…/:id/wijzigingen` | `{ soort, redenSoort?, reden?, door, eisId?, eis?, naar?, wijzigingId? }` | `pasWijzigingToe` | `Dossier` |
| POST `…/:id/meetbaar` | `{ bronnen?, eisIds? }` | `maakMeetbaar` | `Dossier` |
| POST `…/:id/plekken/:plekId` | `{ oordeel, reden?, waarde?, door }` | `beoordeelPlek` | `Dossier` |
| POST `…/:id/naar-kantoor` | `{ door, antwoorden? }` | `stuurNaarKantoor` | `{ kantoor, dossier }` |
| POST `…/:id/verwerk-besluiten` | `{}` | `verwerkBesluiten` | `Dossier` |
| POST `…/:id/definitief` | `{ door }` | `maakDefinitief` | `Dossier` |
| GET `…/:id/document` | | `maakDocument`, `exporteer` | zonder `vorm` een `Document`; met `vorm` (`markdown`, `csv`, `html`, `docx`, `json`) het bestand als bijlage |
| GET `/api/kantoor` | | leest de stand of maakt via `stuurNaarKantoor` een lege stand | `Kantoor` |
| POST `/api/kantoor/zaken/:id/besluit` | `{ uitkomst, reden, door, eis?, bereik? }` | `besluitKantoor` | `Kantoor` |
| POST `/api/kantoor/signalen` | `{ signalen: Wetwachtsignaal[] }` | `stuurNaarKantoor` | `Kantoor` |

- Codeer padparameters als URL-componenten, bijvoorbeeld `:plekId` (`meldplicht%231` voor `meldplicht#1`).
- Bij `document` is `delen` optioneel en kommagescheiden, bijvoorbeeld `?delen=eisen,niveau`. De geldige
  namen zijn `samenvatting`, `niveau`, `aanhef`, `eisen`, `ondertekening`, `afgevallen`, `wijzigingen`,
  `open-punten`, `verantwoording` en `logboek`. Een onbekende naam geeft 400 `deel-onbekend`. Zonder `delen`
  geeft de kern alle delen terug.
- Een id heeft 4 tot 61 tekens uit `a-z`, `0-9`, `-` of `_`. Zonder `id` leidt de kern er een af uit het
  UTC-tijdstip, inclusief milliseconden (`dossier-JJJJMMDDuummssmmm`). Zo’n id is te raden. Bij een bestaand
  id geeft de API 409 `dossier-bestaat`.
- Bij `wijzigingen` bepaalt `soort` welk veld nodig is. Gebruik `eis` bij `toevoegen`, `eisId` bij `weghalen`,
  `naar` (2, 3 of 4) bij `niveau` of `wijzigingId` bij `intrekken`. `reden` is verplicht behalve bij
  verhoging boven het geldende niveau. `redenSoort` is `tenderspecifiek` of `fout-in-systeem` en mag
  weg bij zo’n verhoging of bij `intrekken`.
- `meetbaar` zoekt in het bronnencorpus uit [data/corpus.json](data/corpus.json). Met `bronnen` komen er documenten van de inkoper
  bij: `[{ id, titel, soort: "inkoper", passages: [{ plaats?, tekst }] }]`. Een andere soort wordt geweigerd, omdat de soort
  de zekerheid bepaalt. `plaats` is optioneel. De API bewaart de meegestuurde documenten en passages niet; alleen het dossier dat eruit volgt (`kern.bewaar`), met een gevonden citaat erin.
  Met `eisIds` beperkt de aanroeper de stap tot gekozen eisen met die id’s.
- `plekken/:plekId` accepteert `akkoord`, `eigen-waarde` of `afgewezen`. Voor een eigen waarde
  zijn `waarde` en `reden` vereist. Bij afwijzing is `reden` vereist. Akkoord kan alleen bij een voorstel met citaat.
- Elk Wetwacht-signaal heeft tekstvelden `id`, `titel`, `vindplaats`, `datum` en `samenvatting`, plus
  de lijst `eisIds`.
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
| 404 | `onbekend-pad` (ook bij een niet-ondersteunde methode), `dossier-onbekend` |
| 409 | De stand laat het niet toe: `dossier-definitief`, `poort-dicht` (redenen in `details`), `al-besloten`, `geen-voorstel`, `dossier-onleesbaar`, `dossier-bestaat`, `al-aangevraagd`, `vraag-staat-open`, `geen-open-vraag`, `zaak-ingetrokken` |
| 500 | `interne-fout` |

De server vangt ongeldige JSON (400 `ongeldige_json`) en een body boven 1.000.000 bytes (413
`te_groot`) vóór de dossier-API af. `POST /api/dossiers/:id/meetbaar` valt ook onder de gedeelde
limiet, met 429 `te_veel_verzoeken` en de kop `Retry-After` bij overschrijding. Die antwoorden
hebben de vorm uit [het API-contract](CONTRACT.md), `{ "fout": "…", "code": "…" }`.

## Taalmodel

Is de provider beschikbaar, dan vraagt `meetbaar` per gevonden voorstel aan Metis hoe waarschijnlijk de waarde bij de eis
past. Naar het model gaan alleen de titel van de eis, het label van de plek, de waarde en het citaat. Het antwoord is een
signaal bij de eis en verandert niets. Zonder sleutel, of als een aanroep mislukt, staat `niet-gedraaid` in het logboek. Na een mislukte aanroep slaat de kern de overige signalen voor dat verzoek over.
Met `--mock` begint elk signaal met "MOCK".

## Opslag

Dezelfde opslag als de meetbaar-stroom. Node schrijft bestanden in `systeem/data/sessies/`. De Worker gebruikt
de D1-tabel `analyses`. Een dossier is één record `ds_<id>` met de tekst van `bewaar`. De stand van
het Kantoor-prototype is één record `kantoor_stand`.

## Grenzen

- Wijzigingen op hetzelfde dossier of op het Kantoor lopen na elkaar **binnen één proces**. In de Worker kunnen twee
  instanties tegelijk schrijven; dan wint de laatste en gaat de andere wijziging verloren.
- `naar-kantoor` bewaart eerst de stand van het prototype en daarna het dossier. Bij een gedeeltelijke
  schrijffout kan de stand dus al zaken bevatten die het opgeslagen dossier nog niet toont.
- De dossierroute `meetbaar` doorzoekt het corpus en kan per voorstel een Metis-aanroep doen. De route heeft
  geen eigen bovengrens voor die aanroepen. Gebruik `eisIds` om het werk per verzoek te beperken.
- `meetbaar` over het hele corpus kost in Node ongeveer 0,3 seconde rekentijd. Dat is ver boven de CPU-grens van het
  gratis Workers-plan (10 ms): daar moet u rekenen op een afgebroken verzoek. Lokaal (`wrangler dev`) draait het wel,
  maar die grens geldt daar niet.
- Het gratis Workers-plan staat 50 externe aanroepen per verzoek toe. Zijn er meer gevulde plekken, dan mislukken de
  signalen daarna en staat dat in het logboek; vraag ze dan per groep met `eisIds`.
- De kern gebruikt haar [gegevensbundel](../kern/gegevens/bundel.js). Zie [INTERN.md](INTERN.md) voor de
  afspraak over SVB en ATLAS.
