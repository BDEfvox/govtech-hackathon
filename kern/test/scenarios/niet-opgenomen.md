## Bevindingen uit de controlerapporten zonder scenario

> **Historisch.** Stand 10 december 2026. Paden en aantallen kunnen verouderd zijn: `sites/wizard/` is op 10 december 2026 verwijderd (zie [sites/README.md](../../../sites/README.md)).

Niet elke bevinding laat zich als uitvoerbaar scenario schrijven. Hieronder staat per bevinding waarom niet. Afkortingen: S = `docs/controles/werking-site.md`, Y = `werking-systeem.md`, M = `matrix-model.md`, G = `matrix-gelijk-in-alle-systemen.md`, K = `k-per-tendersoort.md`, D = `d-per-gegevenssoort.md`.

| Bevinding | Waarom geen scenario |
|---|---|
| S-A9 (het paneel praat met de live API, kosten) | gaat over hosting en kosten, niet over een uitkomst van het domein |
| S-A10 (matrixtabel steekt uit op 390 px) | opmaak; vraagt een browser, geen rekenregel |
| S-B2 (controlescherm toont het oude niveau per soort) | een tekst op één scherm van de wizard; de uitkomst zelf wordt gemeten in N01 t/m N19 |
| S-C (functies zonder knop, knoppen zonder functie) | geen verwachte uitkomst; wel zichtbaar waar het ertoe doet (A10: lager kiezen in de wizard) |
| S-D, Y-C (niet-gemergde branches) | gaan over code die niet op main staat |
| S-F (kleine punten) | opmaak en tekst. Uit S-E (wat goed werkt) zijn drie punten wel scenario, zodat ze goed blijven: E11, A03 en H07 |
| Y1, Y2 (de Proef en de testpagina laden niet onder `npm start` en `npm run ui`) | vragen een draaiende server; de poorten zijn bezet en het is geen domeinregel |
| Y6 (waarden die inhoudelijk niet bij de clausule passen, zoals 72 uur uit AVG 33) | geen document zegt welke waarde wel hoort; het vraagt het oordeel van een jurist. S02 bewaakt wel dat zekerheid alleen uit de vaste regel komt |
| Y7 (leave-one-out is nergens te zien) | de API weigert het veld bewust (`systeem/CONTRACT.md`); er is geen casus met een eigen document in het corpus |
| Y8 ("elke ochtend" is niet waar) | gaat over de planning in GitHub Actions, buiten de drie koppelstukken |
| Y11 (de Python-export toont per eis geen bron) | `contracten/regels/exporteer.py` valt buiten de koppelstukken; de bron per eis wordt gemeten in E02 en E08 |
| Y12, overige kleine afwijkingen | twee zijn scenario (E10, S06); de rest gaat over Python-hulpjes en opmaak |
| Y13 (gecommitte bestanden die achterlopen) | de opname staat in S10; de andere bestanden zijn geen uitkomst voor een gebruiker |
| M7, M12 (de vertaling van tijd naar B; ankers bij B1 en B2) | fouten in de tekst zonder ander niveau (M7: bij 13 soorten nagerekend) |
| M8, M9, M11, M13, M14 (TWIJFEL) | het rapport noemt ze zelf een besluit of een twijfel zonder dat een document de uitkomst vastlegt; M2 en M10 staan wel als `besluit-eigenaar` (N16, R20, C09) |
| M15 (geen minimum per soevereiniteitsdoel) | ontbreekt in het model; S05 bewaakt alleen dat een doel niet naar 0 kan |
| G10, G11 (terugval op formule v3; tweede matrix in `bereken.py`) | code die alleen in een test of bij een laadfout wordt bereikt |
| G12 (PR 42: profiel volgt de matrix, selectie niet) | staat niet op main |
| D hoofdstuk 4 (tien foute D-waarden zonder gevolg voor het niveau) | veranderen geen eis en geen streefniveau; de dertien met gevolg staan in N17 en T01 t/m T12 |
| D hoofdstuk 5, K "veertien TWIJFEL-gevallen" | twijfel van de controleur, geen uitspraak van een document |
| Wetwacht (rollen, hashketen, signalen) | Python, buiten de drie koppelstukken; wat ervan de eisenset moet bereiken staat in A07 en A14 |

## Waar de meting iets anders ziet dan een controlerapport

Elk gefaald scenario van het oude systeem is met de hand nagekeken. Op deze punten wijkt de meting af van de letter van een rapport, of slaagt een systeem om een bijzondere reden.

| Scenario | Wat het rapport zegt | Wat de meting ziet |
|---|---|---|
| H06 | S-B6: na weghalen telt de JSON-export nog 72 gekozen eisen | de export telt nu 71 (hij trekt de weggehaalde eis af, `sites/wizard/js/selectie.js:233-246`); de kop van het scherm zegt nog 72. Het scenario faalt dus nog, om het verschil tussen kop en export |
| A15 | S-B5: negen eisen heten "onderhevig aan wijziging door het Kantoor" | `sites/wizard/js/kantoor-status.js` markeert er negen; zeven daarvan zitten in de selectie van het voorbeeld zaaksysteem |
| N11 | S-A5: bij "Anders" toont het scherm de twijfel niet | de regeltekst op het niveauscherm van de wizard noemt de melding 'twijfel' wel letterlijk; de meting rekent dat goed. Het scenario faalt op het andere punt: downloaden blijft mogelijk |
| N14 | D 7.2 punt 5: uitvinken van BSN verlaagt het niveau zonder reden (eenvoudige site) | de wizard slaagt hier alleen doordat een BSN-kolom als koppelsleutel altijd meetelt, ook als de ambtenaar haar "openbaar" noemt (D 7.2 punt 7). N18 doet hetzelfde met gezondheidsgegevens; daar faalt de wizard |
| T01, T05, T08, T10 | D hoofdstuk 3: de vaste D van deze soorten is 2, hoort 3 | de wizard komt bij deze vier soorten toch op D3, via de kolommen uit zijn eigen catalogus; de eenvoudige site geeft de tabelwaarde 2 |
| R06, R07, R16, E10, X08 | bevindingen over de gedeelde rekenregels | beide pagina's van de site laden dezelfde regels; het scenario telt daarom bij allebei als gefaald |
| C05 t/m C07, eenvoudige site | G: de eenvoudige site geeft geen scope, omvang of tweede soort mee | de pagina kan de casus niet uitvoeren zoals de README hem beschrijft: "bestaat niet" |
