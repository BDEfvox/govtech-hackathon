# Koppeling site, database en Kantoor

> **Historisch.** Stand 10 december 2026. Paden en aantallen kunnen verouderd zijn: `sites/wizard/` en `sites/schermen/` zijn op 10 december 2026 verwijderd (zie [sites/README.md](../../sites/README.md)). Het Kantoor blijft een concept. De werkbank in `sites/schermen/werkbank/` (verwijderd) was een prototype.

Stand: 10 december 2026. Dit was de werkbrief voor een koppeling tussen [de workflow](README.md), de site en het Kantoor.

## Uitgangspunten

- Geen taalmodel beslist iets. Alle toetsen hieronder zijn vaste regels.
- Geen eis krijgt de status goedgekeurd zonder een besluit van een jurist met naam, rol en reden. De meegeleverde stand is eerlijk: alle 141 eisen staan op `concept`.
- Demogegevens dragen overal zichtbaar het woord "demo" (`demo: true` in het bestand, "Demo" op het scherm en in het rapport).
- De site blijft werken zonder server. Bestanden zijn de standaardroute; de server (`systeem/`) is een optionele koppeling.
- `contracten/regels/eisen.yaml` en de SVB-bibliotheek worden niet met de hand gewijzigd.
- `motor`-paren en verwachte tellingen alleen bewust bijwerken; bestaande tests blijven groen.

## De database met eisen

Bron: `contracten/regels/goedkeuring.yaml` (status per eis) en `contracten/regels/eisen-kantoor.yaml` (eisen die het Kantoor voor iedereen heeft toegevoegd; begint leeg). `sites/wizard/tools/maak_eisenstatus.py` maakt daaruit `sites/wizard/js/eisen-status.js`:

```js
CS.eisenStatus = {
  versie: 1,              // versie van de eisenset; elk verwerkt besluitenbestand hoogt op
  datum: '2026-12-10',
  demo: false,
  eisen: {
    '<eis-id>': {
      status: 'concept',  // concept | goedgekeurd | afgekeurd | in_herziening
      versie: 1,
      goedkeurder: null,  // { naam, rol }
      datum: null,        // datum van het besluit
      geldig_vanaf: null,
      smart: { norm: true, termijn: false, bewijs: true, open_plekken: 2 },
      wetwacht: []        // ids van open Wetwacht-voorstellen die deze eis raken
    }
  },
  extra: []               // eisen uit eisen-kantoor.yaml, zelfde vorm als CS.selectieregels.eisen
};
```

De SMART-velden komen uit een vaste toets op de eistekst (`contracten/regels/smart.py`, met dezelfde regels in `sites/wizard/js/smart.js`):

- `norm`: de tekst bevat een meetbare norm (getal met eenheid, percentage, termijn, of een verwijzing naar een norm zoals ISO, NEN, BIO of een wetsartikel);
- `termijn`: de tekst noemt een termijn of moment;
- `bewijs`: de tekst noemt een bewijsmiddel (verklaring, certificaat, rapport, audit, overzicht, logboek, test);
- `open_plekken`: aantal `[INVULLEN: ...]`.

Een eis is "rechtmatig" als `status == goedgekeurd`. Een eis is "SMART" als norm en bewijs waar zijn en er geen open plekken zijn.

## Aanvraag van de ambtenaar (site naar Kantoor)

Bestand `kantoor-aanvraag-<naam>.json`:

```json
{ "soort": "kantoor-aanvraag", "versie": 2, "id": "<organisatie>|<tijdstip>", "tijdstip": "...",
  "organisatie": "...", "inkoop": "...", "tendersoort": "...", "gegevens": [],
  "eisenset_versie": 1,
  "voorstel": { "eis": 3, "streef": 4, "K": "K3", "D": "D3" },
  "aanvrager": { "naam": "...", "functie": "..." },
  "punten": [
    { "id": "p1", "type": "weghalen", "eisId": "...", "titel": "...", "reden": "...", "bereik": "tender" },
    { "id": "p2", "type": "toevoegen", "nieuweEis": { "titel": "...", "tekst": "..." }, "smart": { "norm": true, "termijn": false, "bewijs": false, "open_plekken": 0 }, "lijktOp": ["<eis-id>"], "reden": "...", "bereik": "iedereen" },
    { "id": "p3", "type": "niveau", "van": 3, "naar": 2, "reden": "...", "bereik": "tender" }
  ] }
```

`bereik` is `tender` (alleen voor deze tender) of `iedereen` (fout in het systeem: het moet overal anders).

## Besluiten van het Kantoor (Kantoor naar site en database)

Bestand `kantoor-besluiten-v<versie>.json`:

```json
{ "soort": "kantoor-besluiten", "versie": 2, "datum": "...", "demo": false,
  "besluiten": [
    { "id": "b1", "tijdstip": "...", "jurist": { "naam": "...", "rol": "jurist" },
      "type": "eis-status | weghalen | toevoegen | niveau | wetwacht",
      "aanvraagId": "<organisatie>|<tijdstip>", "puntId": "p1",
      "eisId": "...", "besluit": "goedgekeurd | afgekeurd", "reden": "...",
      "bereik": "tender | iedereen",
      "nieuweEis": { "id": "kantoor-001", "titel": "...", "tekst": ["..."], "hoofdstuk": "...", "niveaus": [2,3,4], "tendersoorten": [], "bron": "..." },
      "wetwachtId": "...",
      "vorige_hash": "...", "hash": "..." } ] }
```

Regels:

- naam, rol en reden zijn verplicht; rol moet `jurist` zijn; een naam die op een AI lijkt wordt geweigerd (zelfde regel als `wetwacht/besluiten.py`);
- `hash` = SHA-256 over de JSON van het besluit zonder `hash`, met `vorige_hash` erin (keten);
- een besluit met bereik `tender` verandert de database niet; het geldt alleen voor de aanvraag;
- een besluit met bereik `iedereen` verandert de database: status van de eis, of een nieuwe eis in `eisen-kantoor.yaml`. De versie gaat één omhoog;
- `python3 -m wetwacht verwerk-besluiten <bestand>` past het bestand toe op `goedkeuring.yaml` en `eisen-kantoor.yaml` en bouwt `eisen-status.js` opnieuw.

De site van de ambtenaar leest hetzelfde bestand in ("Besluit van het Kantoor inlezen"). Zij legt de statussen over de ingebakken stand, sluit eigen punten af via `aanvraagId` + `puntId`, toont bij een afkeuring de reden van de jurist, en meldt het als de eisenset nieuwer is dan waarmee de tender is gemaakt.

## Wetwacht in het Kantoor-scherm

`python3 -m wetwacht exporteer-site` schrijft `sites/wizard/js/wetwacht-voorstellen.js`:

```js
CS.wetwacht = { datum: '...', demo: true, voorstellen: [
  { id: '...', bron: '...', titel: '...', link: '...', datum: '...', eisen: ['<eis-id>'], status: 'open' } ] };
```

## Optionele server

`systeem/` krijgt routes: `POST /kantoor/aanvragen`, `GET /kantoor/aanvragen`, `POST /kantoor/besluiten`, `GET /kantoor/besluiten`, `GET` en `PUT /register/<organisatie>`. Schrijven van besluiten en lezen van aanvragen vraagt het geheim `KANTOOR_TOKEN` (Bearer). De site gebruikt de server alleen als `?kantoor=<url>` is meegegeven; anders bestanden. Een token is geen persoonlijke inlog: wie besloot, blijft een ingevulde naam.

## Rapport en printen

- "Definitief" kan alleen als elke eis in het contract rechtmatig is (status goedgekeurd of voor deze tender goedgekeurd), niets bij het Kantoor ligt en niets onbekend is.
- Anders is het rapport een concept. Het noemt hoeveel eisen nog niet door het Kantoor zijn getoetst. Een concept mag geprint worden en draagt het woord Concept.

## Werkpakketten

**A. Database en Kantoor-backend.** `goedkeuring.yaml`, `eisen-kantoor.yaml`, `smart.py`, `maak_eisenstatus.py`, `wetwacht verwerk-besluiten` en `exporteer-site`, Europese bronnen in `wetwacht/bewaking.yaml` en `koppeltabel.yaml` (AVG, NIS2, Data Act, AI Act, Hof van Justitie), wettelijk minimum per tendersoort als veld met verplichte vindplaats (leeg waar geen wet een niveau voorschrijft), D-klasse per catalogus-item, serverroutes. `selecteer.py` neemt `eisen-kantoor.yaml` mee. Met tests.

**B. Site van de ambtenaar.** `sites/wizard/js/eenvoudig.js`, `eenvoudig.css`, `ambtenaar.html`, nieuw `sites/wizard/js/smart.js`, `sites/wizard/js/docx.js`. Status per eis op scherm en in rapport; besluitenbestand inlezen; versie van de eisenset; open vragen als ja/nee/weet niet op het eisenscherm; "niet in uw contract en waarom" (elke weglating met reden); eisen die uit een herkende richtlijn volgen; reden en nieuwe eis getoetst (reden minstens 20 tekens en 3 woorden; nieuwe eis SMART-toets, vergelijking met bestaande eisen, en geweigerd als hij tegen een beschermingseis ingaat); aanvraag volgens versie 2; echte `.docx` met kleur en naam van de organisatie; definitief maken volgens de regels hierboven. Met tests.

**C. Kantoor-scherm.** Dit pakket beschrijft het geplande scherm. De genoemde wizardpagina en het bijbehorende script bestaan niet. Aanvragen inlezen, Wetwacht-voorstellen zien, per eis of punt goedkeuren of afkeuren met naam, rol en reden, bereik kiezen, besluitenbestand met hashketen downloaden. Met tests en een demo-besluitenbestand (`demo: true`).
