# Wetwacht: dagelijkse koppeling wetgeving en rechtspraak naar eisen

Status: in aanbouw (9 dec 2026, branch `claude/project-thread-0c9l7y`). Werkt in Python 3 standaardbibliotheek + PyYAML (zelfde als `contracten/regels/selecteer.py`).

## Doel

De eisenset (`contracten/regels/eisen.yaml`) is geen statisch bestand. Elke dag haalt Wetwacht nieuwe wetgeving (wetten, AMvB's, regelingen, Staatsblad) en nieuwe rechtspraak op. Als iets raakt aan een wet of artikel waar een eis op steunt, maakt Wetwacht een **wijzigingsvoorstel**. Een **jurist** keurt dat goed of af. Pas na goedkeuring komt de wijziging in een nieuwe, genummerde versie van de regelset. Daarna kiest de **ambtenaar** per lopende tender of hij de nieuwe versie overneemt.

## Verantwoordelijkheid (harde regel)

- Geen taalmodel in deze keten. Ophalen, koppelen en markeren is gewone, deterministische code met een vastgelegde reden ("artikel 2.32 Aw staat in de samenvatting en in de grondslag van eis X").
- Wetwacht verandert zelf **nooit** een eistekst. Het maakt alleen een voorstel met status `open`.
- Alleen een jurist (naam + rol + datum + reden verplicht) zet een voorstel op `goedgekeurd` of `afgekeurd`. Een goedkeuring bevat de actie: `wijzig` (met nieuwe tekst die de jurist zelf aanlevert), `nieuw`, `vervalt` of `geen-gevolg`.
- Alleen een ambtenaar (naam + organisatie + datum) neemt een goedgekeurde versie over in een lopende tender.
- Elk besluit gaat naar een append-only logboek met hashketen (`data/besluiten.jsonl`): achteraf is te zien wie wat wanneer besloot, en geknoei breekt de keten.

## Bronnen (allemaal openbaar, getest op 9 dec 2026 via de browser)

| Bron | Wat | Endpoint |
|---|---|---|
| BWB (wetten.overheid.nl) | nieuwe toestand van een wet/AMvB/regeling | `zoekservice.overheid.nl/sru/Search?x-connection=BWB&query=dcterms.identifier==<BWBR>` |
| Officiële bekendmakingen | Staatsblad (wetten, AMvB's, inwerkingtreding), Staatscourant | `repository.overheid.nl/sru?query=(c.product-area==officielepublicaties AND dt.modified>=<datum> AND w.publicatienaam==Staatsblad)` |
| Rechtspraak open data | nieuwe en gewijzigde uitspraken per rechtsgebied | `data.rechtspraak.nl/uitspraken/zoeken?subject=<rechtsgebied>&modified=<datum>` + `content?id=<ECLI>&return=META` |
| Later | EUR-Lex (AVG, NIS2, Data Act, AI Act), HvJ EU, AP/EDPB-besluiten | zie `contracten/bronnen-bewaking.json` |

Echte voorbeelden die de demo gebruikt (fixtures in `fixtures/`):
- Aanbestedingswet 2012 (BWBR0032203) heeft een nieuwe toestand vanaf 2026-11-06.
- Aanbestedingsbesluit (BWBR0032919, AMvB) heeft een nieuwe toestand vanaf 2026-11-06.
- 13 uitspraken aanbestedingsrecht gewijzigd/gepubliceerd 15 nov t/m 4 dec 2026, waaronder ECLI:NL:RBMNE:2026:4009 over art. 2.32 Aw.

De cloudcontainer kan deze bronnen niet bereiken (proxy); een GitHub Actions-runner wel. Als een bron niet bereikbaar is, schrijft Wetwacht `niet-gedraaid` met de reden in het dagrapport, nooit stilletjes niets.

## Keten

1. `ophalen` per bron sinds de vorige run → **Signaal** `{id, soort: wet|amvb|regeling|staatsblad|uitspraak, bron, kenmerk (BWBR/stb/ECLI), titel, datum, url, tekst (samenvatting), opgehaald, sha256}`.
2. `koppelen`: koppeltabel (`koppeltabel.yaml`, gebouwd uit `bron` en `motivering.grondslag` van elke eis) zegt per wet (BWB-id + namen/afkortingen) en per artikel welke eisen erop steunen. Signaal → geraakte eisen, met sterkte `artikel` (artikelnummer matcht) of `wet` (alleen dezelfde wet). Uitspraken zonder herkenbare wet maar in een bewaakt rechtsgebied worden `ter-kennisname`.
3. `voorstellen`: één **Wijzigingsvoorstel** per signaal met geraakte eisen, tendersoorten en SEAL-niveaus die die eisen dragen, status `open`.
4. `beoordeel` (jurist) → besluit in logboek.
5. `regelset`: goedgekeurde wijzigingen als overlay (`data/regelset-wijzigingen.yaml`) → regelset-versie `JJJJ-MM-DD.n`. `eisen.yaml` zelf blijft ongemoeid (die is gegenereerd).
6. `meldingen` / `overneem` (ambtenaar): welke tenders/tendersoorten een nieuwe versie raakt; ambtenaar neemt over of niet, met reden.

## Dagelijks

`.github/workflows/wetwacht.yml` draait elke dag 06:00 NL-tijd `python3 -m wetwacht dagelijks` en zet nieuwe signalen en voorstellen als commit op branch `wetwacht/dagelijks`. Werkt pas als het workflowbestand op `main` staat.
