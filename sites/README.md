# Sites: welke variant is wat

**Actieve werkvariant: `sites/demo/`.** Hier wordt aan gewerkt, en de pitch en de inzending gebruiken deze variant.
Open `sites/demo/dist/index.html` (één bestand, geen server nodig). De andere varianten zijn niet actief; ze blijven staan
omdat er iets van afhangt (zie onderaan). Besloten op 10 december 2026.

## De varianten

| Variant | Status | Wat het is | Openen |
|---|---|---|---|
| `sites/demo/` | **actief** | De demo-site van de pitch: organisatie kiezen, uitbesteding, SEAL-niveau, eisen en een printbaar rapport en Word in de huisstijl van de organisatie | `sites/demo/dist/index.html` |
| `sites/wizard/` | niet actief | De oorspronkelijke site, met twee pagina's: `index.html` is de volledige wizard in vijf stappen, `ambtenaar.html` de eenvoudige site in vier stappen | `sites/wizard/dist/index.html`, `sites/wizard/dist/ambtenaar.html` |
| `sites/schermen/` | niet actief | Het nieuwe systeem: een ingang per rol en vijf schermen (gesprek, vrij, document, stap voor stap, werkbank) op de rekenkern in `kern/` | `sites/schermen/index.html` |
| `systeem/ui/` | niet actief | De eigen schermen van de backend: routekaart met proef (`index.html`), Proeflab (`prototype/`) en API-testpagina (`test/`). Staat in `systeem/` omdat de Worker hem serveert op `/systeem/` | `cd systeem && npm start`, dan `/systeem/` |

Geen site, wel HTML: `kern/voorbeeld.html` (kleinste voorbeeld van de kern, voor ontwikkelaars), `pitch/deck/slides/` (dia's)
en `docs/workflow/workflow-schema.html` (schema van de werkwijze). In `sites/schermen/niet-gekozen/` staan alleen
schermfoto's van twee afgevallen schermen.

## Waar ze van afstammen

```
sites/wizard/index.html        de wizard, het begin (9 dec, 33b4051)
├─ sites/wizard/ambtenaar.html   eenvoudige site op dezelfde scripts (9 dec, 4df76d4)
├─ sites/demo/                   kopie van de site van 9 december (7cf157d), daarna los doorontwikkeld   ← ACTIEF
└─ sites/schermen/stap-voor-stap/  de vormgeving van de wizard, opnieuw gebouwd op kern/

kern/  →  sites/schermen/        ingang per rol en vijf schermen, alleen op de kern (10 dec)
systeem/ui/                      eigen lijn: de schermen van de backend (9 dec)
```

## Let op: demo en wizard zijn gescheiden kopieën

`sites/demo/js/` en `sites/wizard/js/` hebben 27 bestandsnamen gemeen; 22 daarvan verschillen inmiddels. Alleen
`eisendatabase.js`, `bijlagen-data.js` en de drie `catalogus-*.js` zijn gelijk. Gevolgen:

- Een verbetering in `sites/wizard/` komt niet vanzelf in `sites/demo/`, en andersom. Wat voor de actieve site bedoeld is, hoort in `sites/demo/`.
- `python3 bouw.py` schrijft de gegenereerde sitegegevens alleen in `sites/wizard/js/`. Na een wijziging in de eisen:
  kopieer `sites/wizard/js/eisendatabase.js` naar `sites/demo/js/` en draai `python3 sites/demo/bouw.py`. De demotest
  `test_eisenrapport.js` controleert dat beide gelijk zijn.
- Enkele scripts in `database/` schrijven rechtstreeks in de demo: `logos.js`, `recente-tenders.js` en `tenderdocumenten.js`.

## Waarom de niet-actieve varianten blijven staan

- `sites/wizard/`: `bouw.py` maakt hier de gegenereerde sitegegevens, de tests van `kern/` vergelijken de kern met de
  rekenregels van deze site, en de lokale server van `systeem/` toont hem op `/`.
- `sites/schermen/`: het enige werk dat alleen op `kern/` draait; `./toets.sh --schermen` doorloopt alle schermen.
- `systeem/ui/`: draait live mee met de API.

## Oude paden

Tot 10 december stonden de varianten elders. Oude links en commando's werken met deze vertaling:

| Was | Nu |
|---|---|
| `demo/` | `sites/demo/` |
| `site/` | `sites/wizard/` |
| `schermen/` | `sites/schermen/` |

`wetwacht/demo/` is een andere map (voorbeelduitvoer van Wetwacht) en is niet verplaatst.
