# Koppeling site → meetbaar maken (voor Octavian)

Jouw selectie kiest de clausules, ons systeem maakt ze meetbaar. De volledige vormen staan in `CONTRACT.md`, "Meetbaar".
De eindpunten zijn nog **niet gedeployd**. Lokaal proberen zonder sleutel: `cd systeem && npm start -- --mock`
(alles heet dan zichtbaar MOCK en de waarden zijn onzin).

## 1. Aanroepen na je selectie

```js
// Hetzelfde als zelfSelectie in schermen-b.js, met de gegevens erbij als je die hebt.
var r = CS.selectie.selecteer({
  niveau: niveau,            // 0..4
  tender: tender,            // 'ict-zaak' of null
  scope: scopeId,            // z.scope: 'saas', 'hosting', …; onbekend = null (een lege tekst geeft een fout)
  omvang: omvangKlasse,      // z.omvang: 'klein' | 'middel' | 'groot' of een aantal applicaties
  veldgroepen: veldgroepen,  // ['bsn', 'naam', 'adres'] (mag leeg)
  datasoorten: datasoorten   // 'openbaar' | 'persoonsgegevens' | 'identificatienummer' | 'bijzonder' (mag leeg)
});

// naam, organisatie, sealHerkomst en func komen uit je bestaande vertaler.
var inv = CS.onsSysteem.invoerVoor(state, { niveau: 'seal' + niveau, soorten: soorten }, keuzes);

var body = {
  casus: {
    naam: inv.naam,
    organisatie: inv.organisatie,
    bestuurslaag: inv.func.bestuurslaag,
    func: inv.func,
    selectie: {
      niveau: niveau,
      niveauHerkomst: inv.sealHerkomst,   // pas aan als de gebruiker het niveau zelf koos
      tendersoort: inv.func.tendersoort || null,
      scope: {                            // vorm van selecteer.py: let op de namen
        omvang: scopeId ? [scopeId] : [], // dit is jouw `scope`
        schaal: r.applicaties ? { applicaties: r.applicaties } : {},  // dit is jouw `omvang`
        veldgroepen: veldgroepen,
        datasoorten: datasoorten,
        voorwaarden: {}
      }
    }
  },
  gekozen: r.gekozen.map(function (e) { return e.id; }),
  afvallers: r.afvallers                  // zo doorgeven: { id, titel, regel, groep, reden, zichtbaar }
};

fetch(basis + '/api/meetbaar', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
```

Voorbeeld van wat er dan verstuurd wordt (`gekozen` en `afvallers` ingekort; bij het zaaksysteem zijn het er 46 en 73):

```json
{
  "casus": {
    "naam": "Zaaksysteem als SaaS",
    "organisatie": "Gemeente Voorbeeldstad",
    "bestuurslaag": "gemeente",
    "func": { "tendersoort": "ict-zaak", "leveringsmodel": "saas", "bestuurslaag": "gemeente", "persoonsgegevens": true,
              "gegevenssoorten": ["persoonsgegevens"], "kritikaliteit": "kern", "looptijdMaanden": 48 },
    "selectie": { "niveau": 3, "niveauHerkomst": "Eigen risicoafweging", "tendersoort": "ict-zaak",
                  "scope": { "omvang": ["saas"], "schaal": { "applicaties": 1 }, "veldgroepen": ["bsn", "naam", "adres"],
                             "datasoorten": ["persoonsgegevens"], "voorwaarden": {} } }
  },
  "gekozen": ["voorwerp", "rangorde", "duur", "voorwaarden"],
  "afvallers": [ { "id": "geen-persoonsgegevens", "titel": "Geen persoonsgegevens", "regel": "R-NIVEAU", "groep": "vervangen",
                   "reden": "Op SEAL-3 vervangen door een strengere variant van deze eis (geldt t/m SEAL-0).", "zichtbaar": true } ]
}
```

Let op:

- `soorten` en `datasoorten` zijn twee verschillende woordenlijsten; zet niet `soorten = datasoorten`. `soorten` (naar
  `invoerVoor`, wordt `func.gegevenssoorten`) kent `openbaar`, `wettelijk`, `persoonsgegevens`, `bijzonder`,
  `staatsgeheim`. `datasoorten` (naar `selecteer`) kent ook `identificatienummer`, en dat geeft in `func` een 400.
- `func.persoonsgegevens`, `func.leveringsmodel` en de bestuurslaag zijn verplicht. Bij de ingang "Ik weet het niveau al"
  kent de site de gegevenssoorten niet: `invoerVoor` maakt dan `persoonsgegevens: false` van een lege lijst. **Vraag het
  de gebruiker** en zet het antwoord erin, anders valt de AVG-plicht uit de dekking. `CS.onsSysteem.ontbreekt` vertelt of
  leveringsmodel of bestuurslaag nog ontbreekt.
- Kent de site looptijd, ingangsdatum, verlengingen, arrondissement of facturering, zet ze in `func`: dan zijn die open
  plekken meteen ingevuld.
- Onbekende velden worden geweigerd. Fouten komen als `{ fout, code }`; `fout` is een Nederlandse zin die je kunt tonen.
- De aanroep wacht op ongeveer 14 modelaanroepen (4 tegelijk). Onze opgenomen live run duurde 4,6 seconden; toon een
  wachtstand en reken op langer.
- Zonder sleutel: 503 `geen_provider`. Bij `ai.fouten > 0`: toon een waarschuwing.
- Documenten van de inkoper (`inkoperDocumenten`) gaan in passages naar het taalmodel: zeg dat vóór het uploaden.
- Bewaar het `id` (`mb_…`). Er is geen aanmelding: wie het id kent, kan lezen en beoordelen.

## 2. Voorstellen tonen

`uit.voorstellen` heeft één voorstel per grootheid (niet per clausule). Toon per voorstel:

| Wat | Veld |
|---|---|
| Naam en waarde | `naam`, `waarde` (`null` = de ambtenaar vult in) |
| Citaat | `citaat` (letterlijk uit de bron, door code gecontroleerd) |
| Bron | `bron.titel`, `bron.plaats`, `bron.url`; meer tekst eromheen: `GET /api/bronnen/:bronId/context?citaat=…` (niet voor `inkoper:…`) |
| Zekerheid en de regel erachter | `zekerheid` (%) **altijd met** `zekerheidRegel`; noem het "zekerheid volgens regel", niet een kans. Plus `label` ("alleen precedent", "document van de inkoper") |
| Waarom geen of een gemarkeerde waarde | `status`, `toelichting`, `afgewezen.reden`; `controles.waardeInCitaat === false` = markeren |
| Waar het gebruikt wordt | `gebruiktIn[]`: `{ clausuleId, plekNr }` |
| Bewijs en moment | bij de **clausule**: `uit.clausules.find(c => c.id === clausuleId)` → `bewijs`, `moment`, `soortRegel`, `sov`, `vorm` |

Wat niet door het model gaat, staat in `clausules[].openPlekken[]`: `soort`, `waarde` of `reden`, en `wie` (inkoper,
inschrijver of ambtenaar). Toon ook `uit.dekking` (wettelijke plichten "niet gedekt") en `uit.vaag` (vage termen).

## 3. Oordeel terugsturen

```js
// Voorstel-id's bevatten ':' → coderen.
fetch(basis + '/api/meetbaar/' + uit.id + '/voorstellen/' + encodeURIComponent(v.id) + '/oordeel', {
  method: 'POST', headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ oordeel: 'andere-waarde', waarde: '99,9%', reden: 'Eigen BIA', door: naam })
});
```

- `akkoord`: alleen als er een gecontroleerde waarde is. Geen `waarde` meesturen.
- `andere-waarde`: `waarde` en `reden` verplicht. Zo vult de ambtenaar ook een lege grootheid in. Gebruik de eenheid van
  de open plek: het systeem rekent niet om en laat de plek anders open in het PvE.
- `afgewezen`: `reden` verplicht.
- Een alternatief kiezen: `{ oordeel: 'andere-waarde', alternatief: <index in v.alternatieven>, door }`. Waarde en bron
  van het alternatief gaan mee. Zonder eigen `reden` wordt die "alternatief uit <titel van de bron>".

Toon bij elk voorstel ook `v.alternatieven` (dezelfde velden: waarde, citaat, bron, controles, zekerheid,
zekerheidRegel, toelichting) en de vaste regel voor de volgorde (`v.volgordeRegel`). Toon ook `v.afgewezenKandidaten`
(kandidaten met een citaat dat niet letterlijk in de bron staat). Zo ziet de ambtenaar wat er afviel en waarom.

Het antwoord is het hele bijgewerkte resultaat. Niveau per soevereiniteitsdoel aanpassen:
`POST /api/meetbaar/:id/profiel` met `{ doel: 'SOV-3', niveau: 4, reden, door }`. Je selectie wordt dan niet opnieuw
gedraaid; wil de gebruiker andere clausules, selecteer opnieuw en doe een nieuwe `POST /api/meetbaar`.

## 4. PvE downloaden

```html
<a href="{basis}/api/meetbaar/{id}/pve?formaat=md">PvE (Markdown)</a>
<a href="{basis}/api/meetbaar/{id}/pve?formaat=csv">Conformiteitenlijst (CSV)</a>
<a href="{basis}/api/meetbaar/{id}/pve?formaat=json">JSON</a>
```

Niet-beoordeelde voorstellen staan er als "[voorstel: …, nog niet beoordeeld]" in; open plekken blijven zichtbaar.

## 5. Afspraak: de open plek is de interface

`[INVULLEN: label]` in `eisen.yaml` is de koppeling tussen jouw bibliotheek en ons systeem.

- Houd die schrijfwijze aan.
- Het label zegt welke grootheid er hoort, liefst met de eenheid erachter: `[INVULLEN: aantal] uur`.
- Nieuwe labels zijn welkom. Wat onze tabel niet kent, toont het systeem als "onbekende open plek, in te vullen door
  inkoper", nooit stil.
- Na een wijziging in `eisen.yaml`: `python3 systeem/scripts/bouw_selectie.py` draaien en `systeem/data/clausules.json`
  mee committen. Anders kent de API je nieuwe id's niet (400 `onbekende_clausule`) of gebruikt ze oude teksten.
