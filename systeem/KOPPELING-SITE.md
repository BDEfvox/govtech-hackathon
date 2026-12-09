# Koppeling site → meetbaar maken (voor Octavian)

Jouw selectie kiest de clausules, ons systeem maakt ze meetbaar. De volledige vormen staan in `CONTRACT.md`, "Meetbaar".
De eindpunten draaien live op https://ons-systeem.goals-app.workers.dev (op 9 dec getest). Lokaal proberen zonder
sleutel: `cd systeem && npm start -- --mock` (alles heet dan zichtbaar MOCK en de waarden zijn onzin).

## 1. Aanroepen na je selectie

De site doet dit nu in `site/js/ons-systeem.js` (`CS.onsSysteem.aanvraagVoor`, getest in `test/site-koppeling.test.js`).
Het paneel staat op het resultaatscherm van de gegevensroute en van "Ik weet het niveau al" en neemt de selectie van dat
scherm ongewijzigd over; de lichte route heeft geen selectie en geen paneel. Het paneel vraagt alleen wat de site niet
weet. Let op: bij "Ik weet het niveau al" selecteert de site zonder gegevenssoorten, dus zonder clausules zoals de
verwerkersrelatie, ook als er persoonsgegevens zijn. Het paneel meldt dat.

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
  de gebruiker** en zet het antwoord erin, anders valt de AVG-plicht uit de dekking. `CS.onsSysteem.nogTeKiezen` vertelt wat
  de gebruiker nog moet kiezen (bestuurslaag, leveringsmodel, persoonsgegevens).
- Kent de site looptijd, ingangsdatum, verlengingen, arrondissement of facturering, zet ze in `func`: dan zijn die open
  plekken meteen ingevuld.
- Onbekende velden worden geweigerd. Fouten komen als `{ fout, code }`; `fout` is een Nederlandse zin die je kunt tonen.
- De aanroep wacht eerst op hoogstens 14 chataanroepen, daarna op Metis (hoogstens twee per grootheid, dus 28).
  Per fase draaien hoogstens 4 aanroepen tegelijk. De eerdere 4,6 seconden betroffen alleen chat; toon een wachtstand
  voor beide fasen. Opname 3 voegde 19 Metis-aanroepen toe zonder chat opnieuw te draaien. Live (BAG, 9 dec): 4,8 s.
- Komt er geen JSON terug (netwerkfout, of een foutpagina van Cloudflare zonder CORS-header), herhaal `POST /api/meetbaar`
  dan niet vanzelf: elke poging is een volledige run op het GreenPT-tegoed. `metis-clausules` mag je wel herhalen.
- Zonder sleutel: 503 `geen_provider`. Bij `ai.fouten > 0` of `metis.fouten > 0`: toon een waarschuwing.
  Metis-fouten verhinderen het bewaren van het Meetbaar niet.
- Documenten van de inkoper (`inkoperDocumenten`) gaan in passages naar het taalmodel: zeg dat vóór het uploaden.
- Bewaar het `id` (`mb_…`). Er is geen aanmelding: wie het id kent, kan lezen en beoordelen.

### Toetsvragen B3 en B7 vragen en meesturen

Stel de inkoper deze twee vragen **letterlijk** (bron: `data/toets.yaml` van GovTechNL / Gemeente Amsterdam, CC BY 4.0;
noem die bron op het scherm) en toon de antwoord-id's als keuzes. toets.yaml heeft geen aparte labels.

| Vraag | Tekst | Keuzes (antwoord-id) |
|---|---|---|
| B3 | Hoe lang kan informatie ontbreken voordat dienstverlening aan inwoners, bedrijven of ketenpartners hapert? Hoe snel moet herstel plaatsvinden? | `max-4-werkuren`, `8-werkuren`, `16-werkuren`, `40-werkuren`, `meer-dan-40-werkuren` |
| B7 | Hoeveel tijd mag herstel kosten voordat dienstverlening hapert of herstelkosten hoog worden? Hoeveel dataverlies is aanvaardbaar? | `minder-dan-4-uur`, `tot-8-uur`, `8-tot-24-uur`, `meer-dan-24-uur`, `meer-dan-een-week` |

```js
body.casus.toets = {
  beschikbaarheid: { B3: '16-werkuren', B7: '8-tot-24-uur' },  // één van beide mag ontbreken
  herkomst: 'inkoper'                                          // of 'voorbeeldantwoord van het team'
};
```

- Is niets beantwoord (ook "weet ik niet"), laat `toets` dan weg. Vul niets voor de gebruiker in, en laat geen model dat
  doen.
- Een onbekend veld of antwoord-id geeft 400.
- Ons systeem zet het antwoord met een vaste regel om in een waarde voor hersteltijd en herstelpunt (`CONTRACT.md`,
  "Toetsantwoorden"). Toon `uit.toetsantwoorden`: vraag, antwoord, `waarde` (`null` = open band: de inkoper moet zelf een
  grens noemen) en `herkomst`.
- Een kandidaat uit de toets heeft `bron.bronId` `toets:B3` of `toets:B7`. Voor die id's is er geen
  `/api/bronnen/…/context`; toon `citaat` zelf.
- B3 antwoordt in werkuren. Open plekken in uren blijven dan open voor de ambtenaar; B7 vult ze wel.

## 2. Voorstellen tonen

`uit.voorstellen` heeft één voorstel per grootheid (niet per clausule). Toon per voorstel:

| Wat | Veld |
|---|---|
| Naam en waarde | `naam`, `waarde` (`null` = de ambtenaar vult in) |
| Citaat | `citaat` (letterlijk uit de bron, door code gecontroleerd) |
| Bron | `bron.titel`, `bron.plaats`, `bron.url`; meer tekst eromheen: `GET /api/bronnen/:bronId/context?citaat=…` (niet voor `inkoper:…` of `toets:…`) |
| Zekerheid en de regel erachter | `zekerheid` (%) **altijd met** `zekerheidRegel`; noem het "zekerheid volgens regel", niet een kans. Plus `label` ("alleen precedent", "document van de inkoper", "toetsantwoord van de inkoper", "voorbeeld-toetsantwoord, niet van de inkoper") |
| Kans volgens Metis | `metis.kans` (0–1), naast de zekerheid volgens regel. Toon ook `metis.kansen` en `metis.spreiding` als toelichting; `null` bij spreiding betekent één ronde. |
| Metis-vlaggen | `signalen.vlaggen[]`: toon `code` en `uitleg`. Bij `alternatief-past-beter` verwijst `alternatief` naar de index in `v.alternatieven`. |
| Waarom geen of een gemarkeerde waarde | `status`, `toelichting`, `afgewezen.reden`; `controles.waardeInCitaat === false` = markeren |
| Waar het gebruikt wordt | `gebruiktIn[]`: `{ clausuleId, plekNr }` |
| Bewijs en moment | bij de **clausule**: `uit.clausules.find(c => c.id === clausuleId)` → `bewijs`, `moment`, `soortRegel`, `sov`, `vorm` |

Wat niet door het model gaat, staat in `clausules[].openPlekken[]`: `soort`, `waarde` of `reden`, en `wie` (inkoper,
inschrijver of ambtenaar). Toon ook `uit.dekking` (wettelijke plichten "niet gedekt") en `uit.vaag` (vage termen).

Gebruik `uit.beoordelingsvolgorde.ids` voor de lijst die de ambtenaar doorloopt. Zoek de voorstellen op id op;
sorteer de kandidaten binnen een voorstel niet opnieuw. Toon `uit.beoordelingsvolgorde.regel`: eerst gevlagd, dan de
laagste kans van de bovenste waarde, bij gelijke kans de regeltabel. Voorstellen zonder kans komen achteraan.
Bij een oudere opname zonder dit veld blijft de volgorde van `uit.voorstellen` gelden.

De twee maten beantwoorden verschillende vragen:

| Maat | Betekenis |
|---|---|
| Zekerheid volgens regel | Hoe sterk is de bron? Toon `zekerheid` met `zekerheidRegel`. |
| Kans volgens Metis | Past deze waarde bij deze open plek? Toon `metis.kans`, ook bij alternatieven. Niet gekalibreerd; bij meerdere kandidaten relatief ten opzichte van elkaar. |

Metis beoordeelt de kandidaten samen, in de regelvolgorde en omgekeerd. De kans is het gemiddelde; de spreiding is het
absolute verschil. Eén kandidaat krijgt één ronde. Een hoge kans mag nooit automatisch akkoord geven, een alternatief
kiezen, een waarde vervangen of een voorstel verbergen. Ook de zekerheid en selectie blijven gelijk. De ambtenaar
beslist via de bestaande oordelen.

| Vlag | Toon waarom |
|---|---|
| `past-twijfel` | De bovenste waarde krijgt minder dan 0,5. |
| `alternatief-past-beter` | Een alternatief krijgt minstens 0,25 meer. Toon de waarde en bron van dat alternatief. |
| `wisselvallig` | De spreiding van de bovenste waarde is minstens 0,3. Toon beide rondekansen. |

Bij `v.signalen.bron === 'niet-gedraaid'`: toon "Metis niet gedraaid" met `v.signalen.reden`. Toon geen 0% of groene
status voor een ontbrekende kans. Het voorstel blijft beoordeelbaar. Dit kan komen door een mislukte ronde, een
ontbrekende geschikte provider of het ontbreken van een gecontroleerde waarde. `uit.metis.beschikbaar` zegt alleen
of de provider geschikt is; het bewijst niet dat alle aanroepen slaagden. Bij `bron: 'mock'` moet zichtbaar MOCK staan.
Een oudere opname zonder Metis-velden toont "geen Metis-kans beschikbaar".

### Daarna: de clausules door Metis, gekozen en afgevallen

Het aanmaken doet dit niet (grens van 50 subrequests). Roep de stap zelf aan en herhaal tot `klaar`; je kunt de
voorstellen intussen al tonen.

```js
async function controleerClausules(id, toon) {
  var gedaan = -1;
  for (;;) {
    var res = await fetch(basis + '/api/meetbaar/' + id + '/metis-clausules', { method: 'POST' });
    var uit = await res.json();
    if (!res.ok) throw new Error(uit.fout);
    toon(uit);                                  // altijd het hele bijgewerkte resultaat
    var v = uit.metisVoortgang;                 // { gedaan, totaal, klaar }: clausules en afvallers samen
    if (v.klaar || v.gedaan <= gedaan) return uit;
    gedaan = v.gedaan;
  }
}
```

- Eerst komen de gekozen clausules, daarna de afvallers, hoogstens 40 per keer. In de demo (46 en 42) zijn dat drie
  aanroepen. Is alles klaar, dan doet nog een aanroep niets. Wacht niet alleen op `metisClausules.voortgang.klaar`: dan
  mis je de afvallers.
- Opnieuw draaien: body `{ "opnieuw": true }`, **alleen in de eerste aanroep**; herhaal daarna zonder body.
- Live (BAG, 9 dec) duurde een stap 2 tot 3 s. Een oordeel tijdens een stap wacht tot die klaar is (gemeten 1,9 s).
- Bij `metisClausules.fouten > 0` of `metisAfvallers.fouten > 0`: toon een waarschuwing. Een mislukte clausule komt
  alleen met `opnieuw` terug.
- Toon bij elke clausule `signalen.vlaggen[]` (`code` en `uitleg`) en eventueel de vier kansen uit `metis`. Bij
  `signalen.bron === 'niet-gedraaid'`: "Metis niet gedraaid" met `reden`. Zonder `signalen`: nog niet gecontroleerd.
  Geen van beide is groen of "geen problemen". Bij `bron: 'mock'` moet zichtbaar MOCK staan.
- Een vlag verandert niets: geen clausule verbergen, verwijderen of herschrijven. De ambtenaar beslist. De kansen zijn
  niet gekalibreerd en gaan over de tekst met de waarde van het voorstel, niet over een latere aanpassing.

| Vlag | Betekenis voor de ambtenaar |
|---|---|
| `niet-toetsbaar` | Norm of bewijs lijkt te vaag om te beoordelen. |
| `maas` | Een leverancier kan de eis mogelijk ontwijken. |
| `uitsluiting` | Mogelijk uitsluiting op herkomst: controleer het benoemde risico en de proportionaliteit. |
| `mogelijk-niet-relevant` | Metis twijfelt of de clausule bij deze opdracht hoort. De selectieregel beslist; bespreek het. |

**Afvallers** staan in `uit.selectie.afvallers[]`. Na de controle heeft elk `signalen`, en met een kans ook
`metis.relevant`. Toon bij de reden van het afvallen de vlag `mogelijk-gemist` (kans 0,6 of hoger) met `uitleg`: "de
regel liet haar weg, Metis acht haar wel passend". Voeg de clausule niet zelf toe. Afvallers op niveau (`R-NIVEAU`)
worden niet gevraagd (`signalen.bron === 'niet-gedraaid'`, met reden); dat is geen goed- of afkeuring.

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
zekerheidRegel, toelichting, metis) en de vaste regel voor de volgorde (`v.volgordeRegel`). Toon ook `v.afgewezenKandidaten`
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
Na akkoord of een gekozen alternatief bewaart `beoordeling.metisKans` de kans van de gekozen waarde (`null` zonder
kans). Een eigen waarde van de ambtenaar heeft geen kans. In de JSON staat `clausules[].plekken[].metisKans` bij een
passende gekozen waarde en ook bij een nog niet beoordeeld voorstel. Na de ronde per clausule staan in de JSON ook
`clausules[].metis` en `clausules[].metisVlaggen`, en in `afvallers[]` per afvaller met een kans `metis` en `vlaggen`.
Markdown en CSV bevatten geen Metis-kansen of -vlaggen: dat zijn de documenten voor inschrijvers.

Besluit (9 dec): de JSON blijft het volledige dossier voor de ambtenaar, met de Metis-signalen erin. Hij is niet
bedoeld voor inschrijvers en hoeft dus niet schoon te zijn. Publiceer Markdown of CSV; zet de JSON-knop alleen
binnen de eigen omgeving van de inkoper.

## 5. Afspraak: de open plek is de interface

`[INVULLEN: label]` in `eisen.yaml` is de koppeling tussen jouw bibliotheek en ons systeem.

- Houd die schrijfwijze aan.
- Het label zegt welke grootheid er hoort, liefst met de eenheid erachter: `[INVULLEN: aantal] uur`.
- Nieuwe labels zijn welkom. Wat onze tabel niet kent, toont het systeem als "onbekende open plek, in te vullen door
  inkoper", nooit stil.
- Na een wijziging in `eisen.yaml`: `python3 systeem/scripts/bouw_selectie.py` draaien en `systeem/data/clausules.json`
  mee committen. Anders kent de API je nieuwe id's niet (400 `onbekende_clausule`) of gebruikt ze oude teksten.
