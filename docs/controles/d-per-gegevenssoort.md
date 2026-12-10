# Controle D-waarden: per gegevenssoort, per tendersoort en de weg in de site

> **Historisch.** Stand 10 december 2026. Paden en aantallen kunnen verouderd zijn: `sites/wizard/` is op 10 december 2026 verwijderd (zie [sites/README.md](../../sites/README.md)).

**Stand 10 december 2026.** De kern verhoogt D voor onder meer `ict-zaak`, `ict-m365`, `ict-burgerzaken`, `ict-iam`, `vei-crisis` en `ws-scada`. Zie [de correcties in de kern](../../kern/gegevens/correcties.yaml). De brontabellen en de matrixregels van de demo en wizard bevatten deze correcties nog niet.

Stand: `origin/main` op commit `bfd68d4` (opgehaald 10 dec 2026, 01:30). Alleen gelezen: niets in de repo gewijzigd, niets gecommit. Opgesteld met hulp van AI; geen juridisch advies.
Bijlagen staan in de map `controle-d-waarden-bijlagen/` naast dit bestand (patches, tabel, scripts, uitvoer).

Leeswijzer bij het SEAL-gevolg: in de eigen matrix geven D1 en D2 altijd hetzelfde niveau. D2 naar D3 verandert de eis alleen bij K1 en K2 (van 2 naar 3). Bij K3 en K4 blijft de eis 3 en verandert hooguit het streefniveau (naar 4 als de vervangtijd langer is dan 3 maanden). D4 geeft altijd eis 4.

## 0. Aantallen

| Deel | OK | FOUT | TWIJFEL |
|---|---|---|---|
| D per tendersoort (107) | 70 | 23, waarvan 13 met gevolg voor eis of streef en 10 zonder gevolg | 14 |
| D per gegevenssoort (7 waarden in `d_per_gegevenssoort`) | 5 | 0 | 2 (`wettelijk`, `identificatienummer`) |
| Ontbrekende gegevenssoorten | - | 1: zes van de 14 D-regels zijn in de site niet te bereiken (2.3) | 1 (kinderen, locatie) |
| De weg in de site (hoofdstuk 7) | 4 | 4 | 3 |
| Combinaties (hoofdstuk 8) | - | - | 1 |

De vijf punten die het niveau het meest raken:

1. **ict-zaak staat op `d: 2`; de eigen familie-tabel en de eigen regel D-BSN zeggen D3.** De site geeft een zaaksysteem nu eis 2; met D3 wordt dat eis 3, streef 4.
2. **ict-burgerzaken staat op `d: 2`** ("gewone persoonsgegevens") terwijl de BRP erin zit. De eigen familie-tabel zegt zelfs D4.
3. **Uitvinken verlaagt het niveau zonder reden en zonder Kantoor.** Zaaksysteem met BSN: eis 3. Vinkje BSN weg: eis 2. Geen afwijking, niets bij het Kantoor.
4. **"Weet ik niet" bestaat niet voor gegevens.** De eenvoudige site heeft de keuze niet; de oude wizard slaat een kolom "nog onbekend" over. De eigen regel D-TWIJFEL zegt: voorlopig D4.
5. **De oude wizard geeft een openbaar adres (BAG) D3, eis 3.** De eenvoudige site geeft voor dezelfde BAG eis 2.

Twee tabellen in dezelfde map spreken elkaar tegen: `applicatiefamilies.yaml` (door `test_matrix.py` vastgezet) en `kd-per-soort.yaml` (door de site gebruikt). Dat is de bron van de meeste fouten hieronder.

## 1. Volledige tabel (107 tendersoorten)

Kolommen. "Datasoorten": de datasoorten uit `contracten/generator/tenders.py` (gelijk aan `sites/wizard/js/tendersoorten.js`), elk met de D die uit de eigen regels volgt op basis van de catalogus `onderzoek/beschermingsniveau-per-datasoort.xlsx` (type gegeven, kolomkoppen, rubricering). Twee getallen (D2/D3) betekent: hard D2, en D3 als een drempel of uitleg geldt (BSN van meer dan 1.000 personen, financieel of inlog, Dep.V). "(h)" achter de soort: met de hand ingevuld; zonder: mechanisch afgeleid uit formule v3. "SEAL nu": eis/streef uit `matrix.py` met de K van die soort.
"xlsx rij" in dit rapport is de regel in het werkblad "Catalogus datasoorten" (Nr + 1).
De afleiding per datasoort is een hulpmiddel (script `tabel.py`); het oordeel is met de hand gegeven, per soort. Bij generieke soorten (SaaS, hosting, maatwerk, beheer) is de vaste `d` een ondergrens en mag hij lager zijn dan het zwaarste dat erin kan staan.

| Tendersoort | Datasoorten (tenders.py; D volgens eigen regels, hard/zacht) | D uit regels | d main | d PR 39 | K | SEAL nu (eis/streef) | Oordeel | Voorstel d | SEAL bij voorstel |
|---|---|---|---|---|---|---|---|---|---|
| ict-saas | E-mail en documentbeheer D2; Klantcontact/KCC D2; Financiele administratie D2/D3 | D2 tot D3 | 2 | 2 | K2 | 2/2 | OK: generieke soort; D stijgt via de gegevens | - | - |
| ict-iaas | E-mail en documentbeheer D2; IAM en logbestanden D2/D3; Financiele administratie D2/D3 | D2 tot D3 | 2 | 2 | K3 | 3/3 | TWIJFEL: hosting erft de zwaarste gegevens (eigen voorbeeld: hosting 126 applicaties = gegevens 3) | d: 3 | 3/4 |
| ict-m365 | E-mail en documentbeheer D2; Personeelsdossier D3; IAM en logbestanden D2/D3 | D3 | 2 | 2 | K3 | 3/3 | FOUT: familie m365-kantoor = D3; rijk-rijksmail staat op 3 | d: 3 | 3/4 |
| ict-zaak | Klachten en bezwaarschriften D2; Omgevingsvergunningen D2; Woo-dossiers D2 | D2 | 2 | 2 | K2 | 2/2 | FOUT: BSN in bulk; applicatiefamilies.yaml zaaksysteem = D3 | d: 3 | 3/4 |
| ict-dms | Archief en e-depot D2; E-mail en documentbeheer D2; Woo-dossiers D2 | D2 | 2 | 2 | K1 | 2/2 | TWIJFEL: archief bevat alle dossiers, ook bijzondere | d: 3 | 3/3 |
| ict-burgerzaken | BRP-persoonslijst D3; Reisdocumenten- en rijbewijsaanvra D3; Burgerlijke stand D2/D3; Verstrekkingsbeperking / geheim ad D4 | D4 | 2 | 2 | K3 | 3/3 | FOUT: BRP, reisdocumenten (biometrie), geheim adres; familie burgerzaken-brp = D4 | d: 3 | 3/4 |
| ict-bi | Personeelsdossier D3; Financiele administratie D2/D3; Open data D1 | D3 | 2 | 2 | K1 | 2/2 | OK: generieke soort | - | - |
| ict-iam | IAM en logbestanden D2/D3; DigiD authenticatiegegevens D3; eHerkenning / Mijn Overheid Berich D3 | D3 | 2 | 2 | K3 | 3/3 | FOUT: inloggegevens (D-FIN); familie iam = D3 | d: 3 | 3/4 |
| ict-soc | IAM en logbestanden D2/D3; E-mail en documentbeheer D2 | D2 tot D3 | 2 | 2 | K3 | 3/3 | FOUT (geen gevolg): familie soc-logging = D3 (logs bevatten inloggegevens) | d: 3 | 3/3 |
| ict-pentest | IAM en logbestanden D2/D3 | D2 tot D3 | 2 | 2 | K1 | 2/2 | TWIJFEL: bevindingen maken een dienst onveilig (V4) | d: 3 | 3/3 |
| ict-integratie | Klantcontact/KCC D2; Suwinet-gegevens D3; BRP-persoonslijst D3 | D3 | 2 | 2 | K3 | 3/3 | FOUT: eigen datasoorten Suwinet en BRP: BSN-verkeer in bulk | d: 3 | 3/4 |
| ict-ai | Klantcontact/KCC D2; Woo-dossiers D2; E-mail en documentbeheer D2 | D2 | 2 | 2 | K1 | 2/2 | OK: generieke soort | - | - |
| ict-werkplek | IAM en logbestanden D2/D3; E-mail en documentbeheer D2 | D2 tot D3 | 2 | 2 | K2 | 2/2 | OK | - | - |
| ict-contact | Klantcontact/KCC D2; Klachten en bezwaarschriften D2 | D2 | 2 | 2 | K3 | 3/3 | OK | - | - |
| ict-web | Open data D1; Klantcontact/KCC D2 | D2 | 2 | 2 | K1 | 2/2 | OK: familie website zegt D1; geen gevolg | - | - |
| ict-maatwerk | Financiele administratie D2/D3; Personeelsdossier D3 | D3 | 2 | 2 | K1 | 2/2 | OK: generieke soort | - | - |
| ict-beheer | Financiele administratie D2/D3; Personeelsdossier D3; Klantcontact/KCC D2 | D3 | 2 | 2 | K2 | 2/2 | OK: generieke soort | - | - |
| ict-datacenter | IAM en logbestanden D2/D3; E-mail en documentbeheer D2 | D2 tot D3 | 2 | 2 | K3 | 3/3 | TWIJFEL: als ict-iaas | d: 3 | 3/4 |
| ict-netwerk | IAM en logbestanden D2/D3 | D2 tot D3 | 2 | 2 | K3 | 3/3 | OK | - | - |
| ict-gis | BAG D1; BGT / BRT / BRK-kadaster D1; Kadaster / BRK D2; Open data D1 | D2 | 1 | 1 | K1 | 2/2 | OK: Kadaster noemt eigenaren; familie gis zegt D1; geen gevolg | - | - |
| ict-iot | Wifi-/sensor-tracking openbare rui D2; Cameratoezicht D2; Meldingen openbare ruimte D2 | D2 | 2 | 2 | K1 | 2/2 | OK | - | - |
| ict-tenderplatform | Aanbestedingsdossiers D2; Inkoop- en aanbestedingsdossiers D2; Financiele administratie D2/D3 | D2 tot D3 | 2 | 2 | K1 | 2/2 | OK | - | - |
| soc-wmo (h) | Wmo-dossier D3; Wijkteam-/sociaal-teamdossier D3 | D3 | 3 | 3 | K2 | 3/4 | OK | - | - |
| soc-jeugd (h) | Jeugdhulpdossier D3; Wijkteam-/sociaal-teamdossier D3 | D3 | 3 | 3 | K2 | 3/4 | OK | - | - |
| soc-beschermd (h) | Beschermd wonen / maatschappelijke D3; Wmo-dossier D3 | D3 | 3 | 3 | K2 | 3/3 | TWIJFEL: verblijfplaats in de opvang (ook vrouwenopvang): levensgevaar | d: 4 | 4/4 |
| soc-schuld (h) | Schuldhulpverleningsdossier D2/D3; Invordering en kwijtschelding D2/D3 | D2 tot D3 | 3 | 3 | K2 | 3/3 | OK: D-FIN | - | - |
| soc-reintegratie (h) | Bijstandsdossier D3; Inburgering en participatiedossier D2/D3 | D3 | 3 | 3 | K2 | 3/3 | OK | - | - |
| soc-inburgering (h) | Inburgering en participatiedossier D2/D3; Naturalisatie- en nationaliteitsdo D3 | D3 | 2 | 2 | K1 | 2/2 | TWIJFEL: naturalisatiedossier is art. 9/10 in de catalogus | d: 3 | 3/3 |
| soc-leerlingenvervoer (h) | Leerlingenvervoer D3; Jeugdhulpdossier D3 | D3 | 2 | 2 | K2 | 2/2 | FOUT: catalogus: art. 9 AVG (handicap) | d: 3 | 3/3 |
| soc-wmo-vervoer (h) | Wmo-dossier D3; Leerlingenvervoer D3 | D3 | 2 | 2 | K2 | 2/2 | FOUT: Wmo-dossier is art. 9 AVG | d: 3 | 3/3 |
| soc-veilig-thuis (h) | Veilig Thuis-meldingen D4; Persoonsgerichte aanpak / zorg- en D3 | D4 | 4 | 4 | K3 | 4/4 | OK | - | - |
| soc-jgz (h) | JGZ-dossier D3; Infectieziektemeldingen en vaccina D3 | D3 | 3 | 3 | K2 | 3/4 | OK | - | - |
| soc-ggd (h) | Infectieziektemeldingen en vaccina D3; RIVM vaccinatiegegevens D3; Patientendossier D3 | D3 | 3 | 3 | K3 | 3/4 | OK | - | - |
| soc-hulpmiddelen (h) | Wmo-dossier D3 | D3 | 3 | 3 | K1 | 3/3 | OK: art. 9 | - | - |
| soc-fraude (h) | Fraude- en handhavingsonderzoek so D3; Suwinet-gegevens D3; Bijstandsdossier D3 | D3 | 3 | 3 | K2 | 3/3 | OK | - | - |
| soc-clientondersteuning (h) | Wmo-dossier D3; Wijkteam-/sociaal-teamdossier D3 | D3 | 3 | 3 | K1 | 3/3 | OK | - | - |
| soc-kinderopvang (h) | Kinderopvang D2; BSN-voorziening D3 | D3 | 2 | 2 | K1 | 2/2 | TWIJFEL: tenders.py noemt de BSN-voorziening | d: 3 | 3/3 |
| fys-bouw (h) | Bouwtekeningen van vitale/gevoelig D2/D3; Financiele administratie D2/D3 | D2 tot D3 | 2 | 2 | K1 | 2/2 | OK: D3 alleen bij gevoelige gebouwen | - | - |
| fys-gww (h) | BGT / BRT / BRK-kadaster D1; Basisregistratie Ondergrond D1; Bodeminformatie / milieuvergunning D1 | D1 | 1 | 1 | K1 | 2/2 | OK | - | - |
| fys-onderhoud-openbare-ruimte (h) | Meldingen openbare ruimte D2; BGT / BRT / BRK-kadaster D1 | D2 | 1 | 1 | K1 | 2/2 | FOUT (geen gevolg): meldingen bevatten gegevens van de melder (V5) | d: 2 | 2/2 |
| fys-afval (h) | Gemeentelijke belastingen D2/D3; Meldingen openbare ruimte D2 | D2 tot D3 | 2 | 2 | K2 | 2/2 | OK: inzamelaar krijgt adressen, niet de aanslagen | - | - |
| fys-riolering (h) | Basisregistratie Ondergrond D1; BGT / BRT / BRK-kadaster D1 | D1 | 1 | 1 | K2 | 2/2 | OK | - | - |
| fys-energie (h) | BAG D1; Financiele administratie D2/D3 | D2 tot D3 | 1 | 1 | K1 | 2/2 | OK: geen gevolg | - | - |
| fys-vastgoed (h) | Bouwtekeningen van vitale/gevoelig D2/D3; Financiele administratie D2/D3 | D2 tot D3 | 2 | 2 | K1 | 2/2 | OK | - | - |
| fys-ontwerp (h) | Bouwtekeningen van vitale/gevoelig D2/D3; BGT / BRT / BRK-kadaster D1 | D2 tot D3 | 2 | 2 | K1 | 2/2 | OK | - | - |
| fys-verlichting (h) | BGT / BRT / BRK-kadaster D1; Meldingen openbare ruimte D2 | D2 | 1 | 1 | K2 | 2/2 | FOUT (geen gevolg): meldingen bevatten gegevens van de melder (V5) | d: 2 | 2/2 |
| fys-groen (h) | BGT / BRT / BRK-kadaster D1; Meldingen openbare ruimte D2 | D2 | 1 | 1 | K1 | 2/2 | FOUT (geen gevolg): meldingen bevatten gegevens van de melder (V5) | d: 2 | 2/2 |
| fys-bodemsanering (h) | Bodeminformatie / milieuvergunning D1; Basisregistratie Ondergrond D1 | D1 | 1 | 1 | K1 | 2/2 | OK | - | - |
| fys-verkeer (h) | Wifi-/sensor-tracking openbare rui D2; Cameratoezicht D2; Parkeervergunningen en kentekens D2/D3 | D2 tot D3 | 2 | 2 | K3 | 3/3 | OK | - | - |
| fys-vergunningen (h) | Omgevingsvergunningen D2; Bodeminformatie / milieuvergunning D1; APV-handhaving en vergunningen D2 | D2 | 2 | 2 | K2 | 2/2 | OK | - | - |
| fys-parkeren (h) | Parkeervergunningen en kentekens D2/D3; Cameratoezicht D2 | D2 tot D3 | 2 | 2 | K1 | 2/2 | TWIJFEL: catalogus: BSN bij parkeervergunningen | d: 3 | 3/3 |
| fys-woz (h) | WOZ-waarde en objectgegevens D2/D3; Gemeentelijke belastingen D2/D3; BAG D1 | D2 tot D3 | 2 | 2 | K2 | 2/2 | FOUT: BSN + IBAN + aanslag van alle huishoudens; familie belastingen-woz = D3 | d: 3 | 3/3 |
| fac-schoonmaak (h) | Financiele administratie D2/D3 | D2 tot D3 | 1 | 1 | K1 | 2/2 | FOUT (geen gevolg): familie facilitair = D2; D-REST | d: 2 | 2/2 |
| fac-catering (h) | Financiele administratie D2/D3 | D2 tot D3 | 1 | 1 | K1 | 2/2 | FOUT (geen gevolg): familie facilitair = D2; D-REST | d: 2 | 2/2 |
| fac-beveiliging (h) | Cameratoezicht D2; IAM en logbestanden D2/D3 | D2 tot D3 | 2 | 2 | K2 | 2/2 | OK | - | - |
| fac-inrichting (h) | Financiele administratie D2/D3 | D2 tot D3 | 1 | 1 | K1 | 2/2 | FOUT (geen gevolg): familie facilitair = D2; D-REST | d: 2 | 2/2 |
| fac-print | E-mail en documentbeheer D2; Archief en e-depot D2 | D2 | 2 | 2 | K1 | 2/2 | OK | - | - |
| fac-wagenpark (h) | Financiele administratie D2/D3; RDW kentekenregister D2 | D2 tot D3 | 2 | 2 | K1 | 2/2 | OK | - | - |
| fac-drukwerk (h) | Open data D1 | D1 | 1 | 1 | K1 | 2/2 | OK | - | - |
| fac-opleiding (h) | Personeelsdossier D3 | D3 | 2 | 2 | K1 | 2/2 | OK: leverancier krijgt alleen namen | - | - |
| fac-reizen (h) | Personeelsdossier D3; Financiele administratie D2/D3 | D3 | 2 | 2 | K1 | 2/2 | OK | - | - |
| inh-interim (h) | Personeelsdossier D3 | D3 | 2 | 2 | K1 | 2/2 | OK | - | - |
| inh-detachering (h) | Personeelsdossier D3 | D3 | 2 | 2 | K1 | 2/2 | OK | - | - |
| inh-ict | IAM en logbestanden D2/D3; E-mail en documentbeheer D2 | D2 tot D3 | 2 | 2 | K1 | 2/2 | OK | - | - |
| inh-advies (h) | Financiele administratie D2/D3; Personeelsdossier D3 | D3 | 2 | 2 | K1 | 2/2 | OK | - | - |
| inh-juridisch (h) | Klachten en bezwaarschriften D2; Woo-dossiers D2 | D2 | 3 | 3 | K1 | 3/3 | TWIJFEL: d: 3 is hoger dan de datasoorten; steunt op V1 | d: 2 | 2/2 |
| inh-accountant (h) | Financiele administratie D2/D3; Personeelsdossier D3 | D3 | 2 | 2 | K1 | 2/2 | TWIJFEL: financiele gegevens (D-FIN naar de letter) | d: 3 | 3/3 |
| inh-onderzoek (h) | Burgerpeilingen / panels D2; Open data D1 | D2 | 2 | 2 | K1 | 2/2 | OK | - | - |
| inh-salaris (h) | Personeelsdossier D3; Fiscale gegevens burgers D3 | D3 | 3 | 3 | K3 | 3/4 | OK | - | - |
| inh-projectbureau (h) | Financiele administratie D2/D3 | D2 tot D3 | 1 | 1 | K1 | 2/2 | FOUT (geen gevolg): eigen onderbouwing zegt intern; intern is D2 | d: 2 | 2/2 |
| vei-camera | Cameratoezicht D2 | D2 | 3 | 3 | K2 | 3/3 | OK: D2 of D3 geeft hetzelfde niveau (verzwaring) | - | - |
| vei-boa (h) | BOA-registraties en handhavingsbon D3; APV-handhaving en vergunningen D2 | D3 | 3 | 3 | K2 | 3/3 | OK | - | - |
| vei-crisis | Crisisbeheersing en rampenbestrijd D2/D3; NCC / crisisdata D4 | D4 | 2 | 2 | K3 | 3/3 | FOUT: meldkamer: gezondheids- en politiegegevens; familie meldkamer = D4 | d: 3 | 3/4 |
| vei-bibob (h) | Bibob-onderzoeken D3; Landelijk Bibob-bureau adviezen D3; KvK Handelsregister D1 | D3 | 3 | 3 | K1 | 3/3 | OK | - | - |
| vei-persoonsgericht (h) | Persoonsgerichte aanpak / zorg- en D3; Radicalisering/religieuze informat D3 | D3 | 3 | 3 | K2 | 3/3 | OK | - | - |
| vei-anpr | Parkeervergunningen en kentekens D2/D3; Cameratoezicht D2; RDW kentekenregister D2 | D2 tot D3 | 3 | 3 | K1 | 3/3 | OK: D2 of D3 geeft hetzelfde niveau (verzwaring) | - | - |
| vei-brandweer (h) | Crisisbeheersing en rampenbestrijd D2/D3 | D2 tot D3 | 2 | 2 | K3 | 3/3 | OK | - | - |
| vei-evenementen (h) | APV-handhaving en vergunningen D2 | D2 | 2 | 2 | K1 | 2/2 | OK | - | - |
| rijk-pdirekt | P-Direkt personeelsdossier Rijksov D3; Personeelsdossier D3 | D3 | 3 | 3 | K2 | 3/4 | OK | - | - |
| rijk-reisdocumenten | Reisdocumenten- en rijbewijsaanvra D3; Consulaire gegevens en paspoorten  D3 | D3 | 3 | 3 | K3 | 3/4 | OK | - | - |
| rijk-defensie | Defensie operationele informatie D4; Defensie personeelsdossier D3; Gerubriceerde Rijksinformatie D4 | D4 | 4 | 4 | K4 | 4/4 | OK | - | - |
| rijk-gerubriceerd | Gerubriceerde Rijksinformatie D4; Ministerraadstukken en geheimhoudi D2/D3 | D4 | 4 | 4 | K3 | 4/4 | OK | - | - |
| rijk-justitie | OM-zaaksysteem en strafdossiers D3; Gevangeniswezen D3; Reclasseringsdossier D3; Slachtoffergegevens D3; Justitiele en strafvorderlijke geg D3 | D3 | 3 | 3 | K3 | 3/4 | TWIJFEL: getuigen en slachtoffers: D4-voorbeeld in MATRIX-K-D.md | d: 4 | 4/4 |
| rijk-belasting | Fiscale gegevens burgers D3; Toeslagendossier D3; Fraude Signalering Voorziening D3; FIOD-opsporingsdossiers D3 | D3 | 3 | 3 | K3 | 3/4 | OK | - | - |
| rijk-uitkeringen | UWV uitkeringen D3; SVB D3; Suwinet-gegevens D3 | D3 | 3 | 3 | K3 | 3/4 | OK | - | - |
| rijk-logius | DigiD authenticatiegegevens D3; eHerkenning / Mijn Overheid Berich D3; BSN-voorziening D3 | D3 | 2 | 2 | K4 | 3/4 | FOUT (geen gevolg): DigiD: BSN en inlog; familie digid-koppeling = D3 | d: 3 | 3/4 |
| rijk-douane | Douane-aangiften en goederenstrome D2; EZK exportcontrole en dual-use D2/D3 | D2 tot D3 | 2 | 2 | K3 | 3/3 | TWIJFEL: exportcontrole is Dep.V | d: 3 | 3/4 |
| rijk-vreemdelingen | Vreemdelingendossier D3; COA-bewonersregistratie asielzoeke D3; Naturalisatie- en nationaliteitsdo D3 | D3 | 3 | 3 | K2 | 3/4 | TWIJFEL: asielmotieven: gevaar bij uitlekken | d: 4 | 4/4 |
| rijk-statistiek | CBS microdata D2/D3; WODC onderzoeksdata D2 | D2 tot D3 | 2 | 2 | K1 | 2/2 | FOUT: CBS-microdata: gezondheid en inkomen; WODC: recidive | d: 3 | 3/3 |
| rijk-subsidies | Subsidies RVO en landbouwgegevens D2/D3; Subsidies en subsidieaanvragen D2/D3 | D2 tot D3 | 2 | 2 | K1 | 2/2 | OK | - | - |
| rijk-diplomatie | BZ diplomatieke berichten D4; Consulaire gegevens en paspoorten  D3 | D4 | 4 | 4 | K3 | 4/4 | OK | - | - |
| rijk-inlichtingen | AIVD/MIVD inlichtingenproduct D4; NCTV-dreigingsinformatie en terror D4 | D4 | 4 | 4 | K4 | 4/4 | OK | - | - |
| rijk-rws-ot | Vitale infrastructuur Rijkswaterst D2/D3 | D2 tot D3 | 2 | 2 | K4 | 3/4 | FOUT (geen gevolg): zelfde datasoort als ws-zuivering (d: 3); D-V4 | d: 3 | 3/4 |
| rijk-kamerstukken | Kamerstukken D1; Ministerraadstukken en geheimhoudi D2/D3 | D2 tot D3 | 3 | 3 | K2 | 3/3 | OK: ministerraad: Dep.V | - | - |
| rijk-rijksmail | Rijks-e-mail en Microsoft 365 D2/D3; E-mail en documentbeheer D2 | D2 tot D3 | 3 | 3 | K3 | 3/4 | OK: Dep.V soms | - | - |
| rijk-onderwijs | DUO studiefinanciering en diploma' D3; BSN-voorziening D3 | D3 | 2 | 2 | K2 | 2/2 | FOUT: DUO: BSN-registratie en studieschuld | d: 3 | 3/4 |
| prov-ov (h) | Open data D1; Financiele administratie D2/D3 | D2 tot D3 | 1 | 1 | K1 | 2/2 | OK: geen gevolg | - | - |
| prov-wegen (h) | BGT / BRT / BRK-kadaster D1; Basisregistratie Ondergrond D1 | D1 | 1 | 1 | K1 | 2/2 | OK | - | - |
| prov-natuur (h) | Subsidies RVO en landbouwgegevens D2/D3; Bodeminformatie / milieuvergunning D1 | D2 tot D3 | 2 | 2 | K1 | 2/2 | OK | - | - |
| prov-subsidies (h) | Subsidies en subsidieaanvragen D2/D3; Subsidies RVO en landbouwgegevens D2/D3 | D2 tot D3 | 2 | 2 | K1 | 2/2 | OK | - | - |
| prov-omgeving (h) | Omgevingsvergunningen D2; Bodeminformatie / milieuvergunning D1 | D2 | 2 | 2 | K2 | 2/2 | OK | - | - |
| prov-gis | BGT / BRT / BRK-kadaster D1; Basisregistratie Ondergrond D1; Kadaster / BRK D2 | D2 | 1 | 1 | K1 | 2/2 | OK: als ict-gis | - | - |
| ws-keringen (h) | Vitale infrastructuur Rijkswaterst D2/D3; Basisregistratie Ondergrond D1 | D2 tot D3 | 3 | 3 | K2 | 3/4 | OK: D-V4 | - | - |
| ws-zuivering (h) | Vitale infrastructuur Rijkswaterst D2/D3 | D2 tot D3 | 3 | 3 | K3 | 3/4 | OK: D-V4 | - | - |
| ws-scada | Vitale infrastructuur Rijkswaterst D2/D3 | D2 tot D3 | 2 | 2 | K3 | 3/3 | FOUT: zelfde datasoort als ws-zuivering (d: 3); D-V4 | d: 3 | 3/4 |
| ws-belasting (h) | Gemeentelijke belastingen D2/D3; WOZ-waarde en objectgegevens D2/D3; Kadaster / BRK D2; Invordering en kwijtschelding D2/D3 | D2 tot D3 | 2 | 2 | K2 | 2/2 | FOUT: BSN, inkomen, vermogen, schulden; familie belastingen-woz = D3 | d: 3 | 3/3 |
| ws-peilbeheer (h) | Basisregistratie Ondergrond D1; Wifi-/sensor-tracking openbare rui D2 | D2 | 2 | 2 | K3 | 3/3 | TWIJFEL: besturing gemalen (V4), als ws-zuivering | d: 3 | 3/4 |


## 2. D per gegevenssoort

`kd-per-soort.yaml:13`: `{openbaar: 1, wettelijk: 2, persoonsgegevens: 2, identificatienummer: 3, bijzonder: 3, levensgevaar: 4, staatsgeheim: 4}`

### 2.1 Per waarde

| Soort | D | Eigen regel | Bron | Oordeel |
|---|---|---|---|---|
| openbaar | 1 | D-OPENBAAR (V8 ja, V1-V7 nee) | toets.yaml: niveau openbaar | OK |
| wettelijk | 2 | D-V6 (concrete wet of afspraak) | toets.yaml V6 geeft Vertrouwelijk | TWIJFEL, zie 2.2 |
| persoonsgegevens | 2 | D-V5 | toets.yaml: "Persoonsgegevens worden in beginsel minimaal als vertrouwelijk behandeld" | OK |
| identificatienummer | 3 | D-BSN, maar die kent een drempel | AVG art. 87 (`avg.txt:3181`) | TWIJFEL, zie 2.2 |
| bijzonder | 3 | D-BIJZONDER (art. 9 en 10) | AVG art. 9 en 10 (`avg.txt:789`, `:841`); Rijkscloudbeleid 2026: "Verwerking van bijzondere persoonsgegevens vindt bij voorkeur niet in de publieke cloud plaats" (`rijk-cloudbeleid-2026.txt:401`) | OK |
| levensgevaar | 4 | D-V3 | toets.yaml V3 geeft Geheim | OK |
| staatsgeheim | 4 | D-STAATSGEHEIM | Rijkscloudbeleid 2026 par. 5.2: publieke cloud "niet toegestaan voor staatsgeheim gerubriceerde informatie" (`:433`) | OK |

Wat de bronnen wel en niet zeggen. De AVG kent geen niveaus; art. 9 en 10 verbieden of beperken de verwerking, art. 87 laat de lidstaat "specifieke voorwaarden" voor het nationale identificatienummer stellen. Dat BSN, bijzondere en strafrechtelijke gegevens boven gewone persoonsgegevens staan, volgt daaruit; dat het precies D3 is, is een eigen keuze. BIO2 heeft de drie basisbeveiligingsniveaus (BBN) afgeschaft (`bio2-2026.txt:15`) en noemt alleen vier typen om af te wegen: open data, (bijzondere) persoonsgegevens, gevoelige of interne informatie, gerubriceerde informatie (`:524-536`). Die vier typen passen op D1 tot D4. De catalogus (xlsx) en de VNG-handreiking werken nog met BBN; uit BIO2 volgt dus geen D per soort.

### 2.2 De twee twijfels

**identificatienummer: 3 tegenover D-BSN "meer dan 1.000 personen".** Ja, dit is een tegenspraak.
- Bewijs: `matrix-k-d.yaml:45` en `:52` (`bsn_grens: 1000`); `matrix.py` rekent met `bsn_aantal > bsn_grens`. In de site wordt het aantal nergens gevraagd: `matrix.js:140-143` (`dVan`) geeft voor `identificatienummer` altijd 3. `bsn_grens` staat wel in `matrix-regels.js`, maar geen sitecode leest hem.
- Gevolg: de site is strenger dan de regel. Inhuur met het BSN van drie mensen (K1) krijgt D3, eis 3, in plaats van eis 2. MATRIX-K-D.md hoofdstuk 3 zegt juist: "Beoordeel de hele gegevensset, niet een record" en noemt "BSN in bulk".
- Kant 1 (zo laten): eenvoudig, veilig, en art. 87 AVG en art. 46 UAVG kennen ook geen aantal.
- Kant 2 (regel volgen): een vraag "van meer dan 1.000 personen?" bij het vinkje BSN; onder de grens D2.
- Voorstel als u niets bouwt: maak de tekst gelijk aan het gedrag. Exacte regel in `matrix-k-d.yaml`:
  `- {id: D-BSN,      d: 3, waarom: "BSN of ander nationaal persoonsnummer (AVG art. 87): D3. De site vraagt het aantal personen niet; per tendersoort geldt D3 als de soort BSN in bulk bevat."}`

**wettelijk: 2.** De waarde volgt D-V6, maar de voorbeelden van deze soort in `sites/wizard/js/regels.js:29` zijn "fiscale gegevens, offertes en tarieven in een aanbesteding, beveiligingsinformatie, wachtwoorden". Fiscale gegevens en wachtwoorden zijn volgens D-FIN D3; beveiligingsinformatie volgens D-V4 ook. Nagerekend: kolom "wachtwoord" (wettelijk) geeft D2. In de catalogus staan "Wachtwoord of wachtwoordhash", "Tokens en API-sleutels" en "Sleutels en certificaten (ICT)" onder `wettelijk`. Voorstel: zie 2.3.

### 2.3 Ontbrekende soorten: zes D-regels zijn in de site niet te bereiken (FOUT)

De site bepaalt D alleen uit de vaste `d` van de soort en uit `d_per_gegevenssoort`. De V-vragen worden niet gesteld (`dUitToets` wordt door `voorstel()` niet aangeroepen). Daardoor bestaan deze regels uit `matrix-k-d.yaml` wel op papier, maar kan geen ambtenaar ze raken:

| Regel | D | Wat ontbreekt | Nagerekend |
|---|---|---|---|
| D-FIN (financieel of inlog) | 3 | geen soort, geen vinkje, geen trefwoord | "Salarisadministratie met bankrekeningnummers en loonstroken" bij ict-saas: gegevens = [], D2, eis 2. "Een kluis voor wachtwoorden en inloggegevens": D2, eis 2. Wizard: kolom "inkomen" D2, kolom "wachtwoord" D2. |
| D-V1, D-V2, D-V7 (bestuurlijk geheim) | 3 | geen soort | "Dossiers over een geheime grondaankoop waarop de raad geheimhouding heeft gelegd": D2, eis 2. MATRIX-K-D.md noemt juist dit voorbeeld als D3. |
| D-V4 (dienst verstoren of onveilig maken) | 3 | geen soort | pentestrapport, configuratie, bouwtekening van een gevoelig gebouw: D2 |
| D-TWIJFEL (weet ik niet) | 4 | geen keuze "weet ik niet"; soort `onbekend` niet in de tabel | zie 7.2 |

- Financieel: MATRIX-K-D.md hoofdstuk 3 zet "schulden" en "inloggegevens" bij D3. Schulden vangt de eenvoudige site af via het vinkje "Gevoelige gegevens over mensen" (trefwoord `schuld`); bankrekening, inkomen, salaris en inlog niet.
- D-FIN is ook te ruim geformuleerd. "Financiele gegevens" omvat naar de letter elke factuur; dan zou schoonmaak (datasoort Financiele administratie) D3 zijn. Voorstel voor de tekst: "Financiele gegevens van personen (inkomen, vermogen, schulden, bankrekening) of inloggegevens".
- Strafrechtelijke gegevens ontbreken niet: ze vallen onder `bijzonder` (`regels.js:44-45`, vinkje "strafrecht" in de eenvoudige site).
- Bedrijfsvertrouwelijk: in de wizard onder `wettelijk` (D2). In de eenvoudige site ontbreekt het vinkje; zonder gevolg, want D2 is al de ondergrens van bijna elke soort.
- Gegevens van kinderen en locatiegegevens (TWIJFEL): geen eigen soort, dus D2. De AVG noemt kinderen niet in art. 9. De eigen `combinatieregels.js` geeft de veldgroepen `kinderen` en `locatie` wel "seal3"; dat telt niet mee in D. Beide kanten: D2 volgt de eigen D-regels; D3 volgt de eigen veldgroepen.

Voorstel, exacte regel voor `kd-per-soort.yaml:13` (op een kopie getest: `ict-saas` met `financieel` geeft D3; na opnieuw genereren slagen alle sitetests behalve de ene bewering over ict-zaak uit hoofdstuk 3):

```yaml
d_per_gegevenssoort: {openbaar: 1, wettelijk: 2, persoonsgegevens: 2, identificatienummer: 3, financieel: 3, inloggegevens: 3, bestuurlijk_geheim: 3, beveiligingsinformatie: 3, bijzonder: 3, levensgevaar: 4, staatsgeheim: 4, onbekend: 4}
```

Let op: alleen de yaml aanpassen is niet genoeg. De eenvoudige site heeft dan nog geen vinkjes voor de nieuwe soorten (`eenvoudig.js:68-81`). En `onbekend: 4` werkt in de wizard direct door: een kolom met soort "nog onbekend" geeft dan D4, eis 4, zonder de melding twijfel (getest op de kopie). Dat is wat D-TWIJFEL voorschrijft, maar het verandert de demo; beslis dat bewust.

## 3. FOUT per tendersoort, met gevolg voor het niveau (13)

Patch: `controle-d-waarden-bijlagen/voorstel-d-fout-met-gevolg.patch` (past op `origin/main`, `git apply --check` slaagt).

| Soort | K | d nu | d voorstel | SEAL nu (eis/streef) | SEAL daarna |
|---|---|---|---|---|---|
| ict-zaak | K2 | 2 | 3 | 2/2 | 3/4 |
| ict-burgerzaken | K3 | 2 | 3 | 3/3 | 3/4 |
| ict-m365 | K3 | 2 | 3 | 3/3 | 3/4 |
| ict-iam | K3 | 2 | 3 | 3/3 | 3/4 |
| ict-integratie | K3 | 2 | 3 | 3/3 | 3/4 |
| soc-leerlingenvervoer | K2 | 2 | 3 | 2/2 | 3/3 |
| soc-wmo-vervoer | K2 | 2 | 3 | 2/2 | 3/3 |
| fys-woz | K2 | 2 | 3 | 2/2 | 3/3 |
| ws-belasting | K2 | 2 | 3 | 2/2 | 3/3 |
| vei-crisis | K3 | 2 | 3 | 3/3 | 3/4 |
| rijk-onderwijs | K2 | 2 | 3 | 2/2 | 3/4 |
| rijk-statistiek | K1 | 2 | 3 | 2/2 | 3/3 |
| ws-scada | K3 | 2 | 3 | 3/3 | 3/4 |

Na het toepassen: `python3 sites/wizard/tools/maak_matrix.py`, `python3 sites/wizard/tests/maak_matrix_verwachtingen.py` en `python3 sites/wizard/bouw.py` draaien (`sites/wizard/dist/*.html` bevat de tabel ingebakken; `bouw.py` roept `maak_matrix.py` niet aan). Op een kopie getest: daarna slagen 29 van de 30 sitetests en alle 165 tests van seal-formule. De ene die faalt is `sites/wizard/tests/test_matrix.js:52-53`: die zet vast dat `ict-zaak` met persoonsgegevens `[K, D, eis] = [2, 2, 2]` geeft; dat wordt `[2, 3, 3]`.

#### ict-zaak

Nu `d: 2`, voorstel `d: 3`. K2. SEAL eis/streef: nu 2/2, daarna 3/4.

- Eigen tabel `seal-formule/applicatiefamilies.yaml:6-14`: familie `zaaksysteem` heeft `bsn_aantal: 100000` en "Bevat BSN in bulk." `matrix.familie('zaaksysteem')` geeft K2 D3, eis 3, streef 4 (ook in `APPLICATIEFAMILIES.md:7`). `kd-per-soort.yaml:19` geeft voor dezelfde soort `d: 2`. De site gebruikt alleen kd-per-soort.
- Eigen regel D-BSN (`matrix-k-d.yaml:45`): "BSN van meer dan 1.000 personen: D3." De voorbeeldtekst van de eigen site zegt: "dossiers van inwoners met naam, adres en BSN, en koppelt met de BRP" (`sites/wizard/js/eenvoudig.js`, VOORBEELD).
- Nagerekend: tekst zonder het woord BSN geeft K2 D2, eis 2. Met het woord BSN: K2 D3, eis 3, streef 4 (uitvoer-narekenen2.txt, B2).
- Andere kant: formule v3 koos bewust "BSN alleen is gegevens 2" (`seal-formule.yaml:210`) en de ijkset zet "Zaaksysteem gemeente" op gegevens 2 (`:258`). Matrix v2 is nieuwer en zegt D3. Wil de eigenaar het zaaksysteem op 2 houden, dan moeten D-BSN, `identificatienummer: 3` en de familie omlaag, niet deze regel.
- De datasoortenlijst in `tenders.py:126` noemt voor het zaaksysteem geen datasoort met BSN (klachten, omgevingsvergunningen, Woo-dossiers). Daarom staat in de tabel van hoofdstuk 1 "D2" in de kolom "D uit regels". Het oordeel steunt op de familie-tabel, de regel D-BSN en de voorbeeldtekst; die lijst is zelf onvolledig.

```yaml
# seal-formule/kd-per-soort.yaml, regel 19
ict-zaak: {stap0: kern, formeel: false, b: 3, vervangtijd_band: 3, d: 3, atlas: null, verzwaring: false, onderbouwing: "Afgeleid uit de kalibratie: de dienst kan hooguit een week zonder, is in maximaal een jaar te vervangen, bevat zware gegevens zoals BSN in bulk of bijzondere persoonsgegevens."}
```

#### ict-burgerzaken

Nu `d: 2`, voorstel `d: 3`. K3. SEAL eis/streef: nu 3/3, daarna 3/4.

- `tenders.py:128`: de soort bevat BRP-persoonslijst, reisdocumenten (pasfoto), burgerlijke stand en "Verstrekkingsbeperking / geheim adres BRP". De eigen contractclausules voor deze soort heten `basisregistratie-bsn`, `brp-verstrekkingsbeperking` en `reisdocument-biometrie` (`sites/wizard/js/tendersoorten.js`, ict-burgerzaken).
- Eigen tabel `d_per_gegevenssoort`: `identificatienummer: 3`. Catalogus xlsx rij 44 en 47: type "Wettelijk identificatienummer (BSN, art. 46 UAVG)". Elke gemeente heeft meer dan 1.000 ingeschrevenen (D-BSN).
- Eigen tabel `applicatiefamilies.yaml:15-25`: familie `burgerzaken-brp` heeft `v_ja: [V3, V4, V5]` en "Bevat afgeschermde adressen (D4)". `matrix.familie` geeft K3 D4, eis 4, en `test_matrix.py:264` zet dat vast: `familie("burgerzaken-brp")["D"] == 4`.
- De onderbouwing in kd-per-soort ("bevat gewone persoonsgegevens of interne gegevens") is voor de BRP feitelijk onjuist.
- Met `d: 4` (zoals de eigen familie-tabel): eis 4, streef 4. Dat is TWIJFEL, zie hoofdstuk 5.

```yaml
# seal-formule/kd-per-soort.yaml, regel 21
ict-burgerzaken: {stap0: kern, formeel: false, b: 4, vervangtijd_band: 3, d: 3, atlas: null, verzwaring: true, onderbouwing: "Afgeleid uit de kalibratie: de dienst kan hooguit een dag zonder, is in maximaal een jaar te vervangen, bevat zware gegevens zoals BSN in bulk of bijzondere persoonsgegevens en valt onder de ondergrens voor gevoelige systemen."}
```

#### ict-m365

Nu `d: 2`, voorstel `d: 3`. K3. SEAL eis/streef: nu 3/3, daarna 3/4.

- `applicatiefamilies.yaml:36-44`: familie `m365-kantoor` heeft `bijzonder: true`, "Bevat verspreid bijzondere persoonsgegevens, dus D3."
- `kd-per-soort.yaml`: `rijk-rijksmail` (zelfde dienst bij het Rijk) staat op `d: 3`, `ict-m365` op `d: 2`.
- `tenders.py:125`: datasoort Personeelsdossier; xlsx rij 9: "Bijzonder persoonsgegeven (art. 9 AVG)", kolomkop ziekteverzuim. Formule v3: "Neem de hoogste klasse die in de dienst kan staan, ook als maar bij een deel van de dossiers" (`seal-formule.yaml:96`).

```yaml
# seal-formule/kd-per-soort.yaml, regel 18
ict-m365: {stap0: kern, formeel: false, b: 4, vervangtijd_band: 3, d: 3, atlas: null, verzwaring: false, onderbouwing: "Afgeleid uit de kalibratie: de dienst kan hooguit een dag zonder, is in maximaal een jaar te vervangen, bevat zware gegevens zoals BSN in bulk of bijzondere persoonsgegevens."}
```

#### ict-iam

Nu `d: 2`, voorstel `d: 3`. K3. SEAL eis/streef: nu 3/3, daarna 3/4.

- Regel D-FIN (`matrix-k-d.yaml:46`): "Financiele of inloggegevens: ... D3." Een IAM-dienst bestaat uit inloggegevens.
- `applicatiefamilies.yaml:99-107`: familie `iam` heeft `financieel_of_inlog: true`, "Bevat inloggegevens en sleutels"; uitkomst D3.
- `tenders.py:130`: datasoorten DigiD authenticatiegegevens en eHerkenning; xlsx rij 76: "bsn, gebruikersnaam, wachtwoord-hash".

```yaml
# seal-formule/kd-per-soort.yaml, regel 23
ict-iam: {stap0: kern, formeel: false, b: 4, vervangtijd_band: 3, d: 3, atlas: null, verzwaring: false, onderbouwing: "Afgeleid uit de kalibratie: de dienst kan hooguit een dag zonder, is in maximaal een jaar te vervangen, bevat zware gegevens zoals BSN in bulk of bijzondere persoonsgegevens."}
```

#### ict-integratie

Nu `d: 2`, voorstel `d: 3`. K3. SEAL eis/streef: nu 3/3, daarna 3/4.

- `tenders.py:133`: datasoorten Suwinet-gegevens en BRP-persoonslijst; xlsx rij 58 en 44: type "Wettelijk identificatienummer (BSN, art. 46 UAVG)", kolomkoppen loon, uitkering, inkomen.
- `d_per_gegevenssoort`: `identificatienummer: 3`; D-BSN en D-FIN. Een koppelplatform voert het BSN-verkeer van de hele gemeente.

```yaml
# seal-formule/kd-per-soort.yaml, regel 26
ict-integratie: {stap0: kern, formeel: false, b: 4, vervangtijd_band: 3, d: 3, atlas: null, verzwaring: false, onderbouwing: "Afgeleid uit de kalibratie: de dienst kan hooguit een dag zonder, is in maximaal een jaar te vervangen, bevat zware gegevens zoals BSN in bulk of bijzondere persoonsgegevens."}
```

#### soc-leerlingenvervoer

Nu `d: 2`, voorstel `d: 3`. K2. SEAL eis/streef: nu 2/2, daarna 3/3.

- Catalogus xlsx rij 19 "Leerlingenvervoer": type "Bijzonder persoonsgegeven (art. 9 AVG)", kolomkoppen "leerling, handicap, adres", V = Hoog.
- Regel D-BIJZONDER (`matrix-k-d.yaml:44`): art. 9 AVG is D3, zonder drempel. AVG art. 9 lid 1 noemt "gegevens over gezondheid" (`avg.txt:793`).
- De onderbouwing zegt "namen en adressen van kinderen" en laat de beperking weg; die is juist de reden voor het vervoer.

```yaml
# seal-formule/kd-per-soort.yaml, regel 44
soc-leerlingenvervoer: {stap0: ondersteunend, formeel: false, b: 3, vervangtijd_band: 1, d: 3, atlas: null, verzwaring: false, onderbouwing: "Een week zonder is lastig maar op te vangen; een andere vervoerder is binnen weken te vinden; namen en adressen van kinderen met een beperking; dat zijn gezondheidsgegevens."}
```

#### soc-wmo-vervoer

Nu `d: 2`, voorstel `d: 3`. K2. SEAL eis/streef: nu 2/2, daarna 3/3.

- `tenders.py:154`: datasoorten Wmo-dossier en Leerlingenvervoer; xlsx rij 32 en 19: beide "Bijzonder persoonsgegeven (art. 9 AVG)" (zorgbehoefte, diagnose, indicatie).
- Regel D-BIJZONDER: D3. Wie met Wmo-vervoer reist heeft een indicatie; dat is een gegeven over gezondheid.

```yaml
# seal-formule/kd-per-soort.yaml, regel 45
soc-wmo-vervoer: {stap0: ondersteunend, formeel: false, b: 3, vervangtijd_band: 1, d: 3, atlas: null, verzwaring: false, onderbouwing: "Een week zonder is lastig maar op te vangen; een andere vervoerder is binnen weken te vinden; namen en adressen van reizigers met een Wmo-indicatie; dat zijn gezondheidsgegevens."}
```

#### fys-woz

Nu `d: 2`, voorstel `d: 3`. K2. SEAL eis/streef: nu 2/2, daarna 3/3.

- Catalogus xlsx rij 12 (gemeentelijke belastingen): "bsn, naam, adres, aanslag, iban, betaalstatus", V = Hoog; rij 14 (WOZ): "bsn eigenaar".
- D-BSN (alle huishoudens van een gemeente) en D-FIN (bankrekening). `applicatiefamilies.yaml:69-78`: familie `belastingen-woz` heeft `bsn_aantal: 100000`, `financieel_of_inlog: true`; uitkomst D3.

```yaml
# seal-formule/kd-per-soort.yaml, regel 67
fys-woz: {stap0: kern, formeel: false, b: 3, vervangtijd_band: 2, d: 3, atlas: null, verzwaring: false, onderbouwing: "Aanslagen kunnen een week wachten; vervangen in maanden; BSN, bankrekening en aanslagen van alle eigenaren en bewoners."}
```

#### ws-belasting

Nu `d: 2`, voorstel `d: 3`. K2. SEAL eis/streef: nu 2/2, daarna 3/3.

- `tenders.py:242`: datasoorten gemeentelijke belastingen, WOZ, Kadaster, Invordering en kwijtschelding; xlsx rij 13: "bsn, inkomen, vermogen, schulden, beslagvrije voet", V = Hoog.
- D-BSN en D-FIN; familie `belastingen-woz` = D3. MATRIX-K-D.md hoofdstuk 3 noemt "schulden" als voorbeeld van D3.

```yaml
# seal-formule/kd-per-soort.yaml, regel 121
ws-belasting: {stap0: kern, formeel: false, b: 3, vervangtijd_band: 2, d: 3, atlas: null, verzwaring: false, onderbouwing: "Aanslagen kunnen een week wachten; vervangen in maanden; BSN, inkomen, schulden en aanslagen van alle huishoudens."}
```

#### vei-crisis

Nu `d: 2`, voorstel `d: 3`. K3. SEAL eis/streef: nu 3/3, daarna 3/4.

- Soort: "Crisisbeheersing en meldkamersystemen". `applicatiefamilies.yaml:127-136`: familie `meldkamer` heeft `v_ja: [V3, V4, V5]`, "Gegevens kunnen levensgevaar opleveren (V3)"; uitkomst D4, eis 4 (`test_matrix.py:263`).
- Een 112-melding bevat gezondheidsgegevens (ambulance) en politiegegevens: art. 9 en 10 AVG, dus minstens D3 (D-BIJZONDER).
- Catalogus xlsx rij 60 en 102: BBN3, rubricering Dep.V (crisisplannen, kwetsbare objecten, schakelcommando).
- Met `d: 4` (zoals de eigen familie-tabel): eis 4, streef 4. Dat is TWIJFEL, zie hoofdstuk 5.

```yaml
# seal-formule/kd-per-soort.yaml, regel 88
vei-crisis: {stap0: kern, formeel: false, b: 5, vervangtijd_band: 3, d: 3, atlas: null, verzwaring: true, onderbouwing: "Afgeleid uit de kalibratie: de dienst kan hooguit een paar uur zonder, is in maximaal een jaar te vervangen, bevat zware gegevens zoals BSN in bulk of bijzondere persoonsgegevens en valt onder de ondergrens voor gevoelige systemen."}
```

#### rijk-onderwijs

Nu `d: 2`, voorstel `d: 3`. K2. SEAL eis/streef: nu 2/2, daarna 3/4.

- `tenders.py:230`: datasoorten DUO en BSN-voorziening; xlsx rij 94 en 82: type "Wettelijk identificatienummer (BSN, art. 46 UAVG)", kolomkoppen "bsn, onderwijsnummer, ... schuld, diploma".
- `d_per_gegevenssoort`: `identificatienummer: 3`; D-BSN (miljoenen studenten) en D-FIN (studieschuld).

```yaml
# seal-formule/kd-per-soort.yaml, regel 111
rijk-onderwijs: {stap0: kern, formeel: false, b: 3, vervangtijd_band: 3, d: 3, atlas: null, verzwaring: false, onderbouwing: "Afgeleid uit de kalibratie: de dienst kan hooguit een week zonder, is in maximaal een jaar te vervangen, bevat zware gegevens zoals BSN in bulk of bijzondere persoonsgegevens."}
```

#### rijk-statistiek

Nu `d: 2`, voorstel `d: 3`. K1. SEAL eis/streef: nu 2/2, daarna 3/3.

- Catalogus xlsx rij 99 (CBS microdata): "bsn(gepseudonimiseerd), huishouden, inkomen, gezondheid, onderwijs, werk", V = Hoog, BBN2/BBN3; rij 95 (WODC): "recidive".
- Gezondheid is art. 9 AVG, recidive is art. 10 AVG: D-BIJZONDER geeft D3. Pseudonimiseren maakt het geen ander soort gegeven (AVG overweging 26; niet in de lokale tekst nagelezen).

```yaml
# seal-formule/kd-per-soort.yaml, regel 104
rijk-statistiek: {stap0: ondersteunend, formeel: false, b: 2, vervangtijd_band: 1, d: 3, atlas: null, verzwaring: false, onderbouwing: "Afgeleid uit de kalibratie: de dienst kan een week tot een maand zonder, is binnen 2 weken te vervangen, bevat zware gegevens zoals BSN in bulk of bijzondere persoonsgegevens."}
```

#### ws-scada

Nu `d: 2`, voorstel `d: 3`. K3. SEAL eis/streef: nu 3/3, daarna 3/4.

- `tenders.py:240-241`: `ws-zuivering` en `ws-scada` hebben dezelfde datasoort (`vital`). `ws-zuivering` staat met de hand op `d: 3` ("de besturing kan misbruikt worden"), `ws-scada` mechanisch op `d: 2`.
- Regel D-V4 (`matrix-k-d.yaml:43`): informatie waarmee iemand een belangrijke dienst kan verstoren of onveilig maken is D3. Catalogus xlsx rij 105: BBN3, Dep.V, "schakelcommando".

```yaml
# seal-formule/kd-per-soort.yaml, regel 120
ws-scada: {stap0: kern, formeel: false, b: 5, vervangtijd_band: 4, d: 3, atlas: null, verzwaring: false, onderbouwing: "Afgeleid uit de kalibratie: de dienst kan hooguit een paar uur zonder, is pas na meer dan een jaar te vervangen, bevat gegevens waarmee iemand de dienst kan verstoren of onveilig kan maken."}
```


## 4. FOUT per tendersoort, zonder gevolg voor het niveau (10)

De waarde is in strijd met een eigen regel of eigen tabel, maar eis en streef blijven gelijk (D1 en D2 geven hetzelfde niveau; bij ict-soc, rijk-logius en rijk-rws-ot bepaalt K het niveau). Wel verandert de uitlegzin op het scherm (bij D1 staat er "De gegevens zijn openbaar").
Patch: `controle-d-waarden-bijlagen/voorstel-d-fout-zonder-gevolg.patch` (toepassen na de eerste patch).

| Soort | K | d nu | d voorstel | SEAL nu en daarna |
|---|---|---|---|---|
| ict-soc | K3 | 2 | 3 | 3/3 |
| rijk-logius | K4 | 2 | 3 | 3/4 |
| rijk-rws-ot | K4 | 2 | 3 | 3/4 |
| fys-onderhoud-openbare-ruimte | K1 | 1 | 2 | 2/2 |
| fys-verlichting | K2 | 1 | 2 | 2/2 |
| fys-groen | K1 | 1 | 2 | 2/2 |
| fac-schoonmaak | K1 | 1 | 2 | 2/2 |
| fac-catering | K1 | 1 | 2 | 2/2 |
| fac-inrichting | K1 | 1 | 2 | 2/2 |
| inh-projectbureau | K1 | 1 | 2 | 2/2 |

#### ict-soc

Nu `d: 2`, voorstel `d: 3`. K3. SEAL eis/streef: nu 3/3, daarna 3/3 (geen verschil).

- `applicatiefamilies.yaml:108-116`: familie `soc-logging` heeft `financieel_of_inlog: true`, "Logs bevatten inloggegevens en IP-adressen"; uitkomst D3.

```yaml
# seal-formule/kd-per-soort.yaml, regel 24
ict-soc: {stap0: kern, formeel: false, b: 4, vervangtijd_band: 2, d: 3, atlas: null, verzwaring: false, onderbouwing: "Afgeleid uit de kalibratie: de dienst kan hooguit een dag zonder, is binnen 3 maanden te vervangen, bevat zware gegevens zoals BSN in bulk of bijzondere persoonsgegevens."}
```

#### rijk-logius

Nu `d: 2`, voorstel `d: 3`. K4. SEAL eis/streef: nu 3/4, daarna 3/4 (geen verschil).

- `applicatiefamilies.yaml:26-35`: familie `digid-koppeling` heeft `financieel_of_inlog: true`; uitkomst D3. xlsx rij 76 (DigiD): "bsn, gebruikersnaam, wachtwoord-hash", BBN3.
- De onderbouwing "bevat gewone persoonsgegevens of interne gegevens" klopt niet voor DigiD.
- Met `d: 4`: eis 4. TWIJFEL, zie hoofdstuk 5.

```yaml
# seal-formule/kd-per-soort.yaml, regel 101
rijk-logius: {stap0: kritiek, formeel: true, b: 5, vervangtijd_band: 3, d: 3, atlas: null, verzwaring: false, onderbouwing: "Afgeleid uit de kalibratie: de dienst kan hooguit een paar uur zonder, is in maximaal een jaar te vervangen, bevat zware gegevens zoals BSN in bulk of bijzondere persoonsgegevens."}
```

#### rijk-rws-ot

Nu `d: 2`, voorstel `d: 3`. K4. SEAL eis/streef: nu 3/4, daarna 3/4 (geen verschil).

- Zelfde datasoort (`vital`) als `ws-zuivering` (`d: 3`). Regel D-V4.

```yaml
# seal-formule/kd-per-soort.yaml, regel 108
rijk-rws-ot: {stap0: kritiek, formeel: true, b: 5, vervangtijd_band: 4, d: 3, atlas: null, verzwaring: false, onderbouwing: "Afgeleid uit de kalibratie: de dienst kan hooguit een paar uur zonder, is pas na meer dan een jaar te vervangen, bevat gegevens waarmee iemand de dienst kan verstoren of onveilig kan maken."}
```

#### fys-onderhoud-openbare-ruimte

Nu `d: 1`, voorstel `d: 2`. K1. SEAL eis/streef: nu 2/2, daarna 2/2 (geen verschil).

- Catalogus xlsx rij 23 (meldingen openbare ruimte): "melder, locatie, foto", type Persoonsgegeven. D-OPENBAAR vraagt V5 = nee; hier is V5 = ja, dus D2.

```yaml
# seal-formule/kd-per-soort.yaml, regel 55
fys-onderhoud-openbare-ruimte: {stap0: ondersteunend, formeel: false, b: 2, vervangtijd_band: 1, d: 2, atlas: null, verzwaring: false, onderbouwing: "Onderhoud kan een tijd wachten; een andere partij is snel gevonden; meldingen bevatten gegevens van de melder."}
```

#### fys-verlichting

Nu `d: 1`, voorstel `d: 2`. K2. SEAL eis/streef: nu 2/2, daarna 2/2 (geen verschil).

- Als fys-onderhoud-openbare-ruimte (meldingen).

```yaml
# seal-formule/kd-per-soort.yaml, regel 61
fys-verlichting: {stap0: ondersteunend, formeel: false, b: 3, vervangtijd_band: 2, d: 2, atlas: null, verzwaring: false, onderbouwing: "Defecte lampen mogen hooguit een week blijven staan; vervangen in maanden; meldingen bevatten gegevens van de melder."}
```

#### fys-groen

Nu `d: 1`, voorstel `d: 2`. K1. SEAL eis/streef: nu 2/2, daarna 2/2 (geen verschil).

- Als fys-onderhoud-openbare-ruimte (meldingen).

```yaml
# seal-formule/kd-per-soort.yaml, regel 62
fys-groen: {stap0: ondersteunend, formeel: false, b: 1, vervangtijd_band: 0, d: 2, atlas: null, verzwaring: false, onderbouwing: "Groenonderhoud kan weken wachten; een andere hovenier is direct te vinden; meldingen bevatten gegevens van de melder."}
```

#### fac-schoonmaak

Nu `d: 1`, voorstel `d: 2`. K1. SEAL eis/streef: nu 2/2, daarna 2/2 (geen verschil).

- `applicatiefamilies.yaml:137-145`: familie `facilitair` heeft `v_ja: [V5]`, "Namen en kenmerken (D2)". De site zegt bij D1: "De gegevens zijn openbaar" (`matrix.js`, D_ZIN); een contract en facturen zijn niet openbaar.

```yaml
# seal-formule/kd-per-soort.yaml, regel 68
fac-schoonmaak: {stap0: ondersteunend, formeel: false, b: 1, vervangtijd_band: 0, d: 2, atlas: null, verzwaring: false, onderbouwing: "Een week zonder schoonmaak is vervelend maar geen ramp; een andere schoonmaker is binnen dagen te vinden; alleen namen en contractgegevens."}
```

#### fac-catering

Nu `d: 1`, voorstel `d: 2`. K1. SEAL eis/streef: nu 2/2, daarna 2/2 (geen verschil).

- Als fac-schoonmaak.

```yaml
# seal-formule/kd-per-soort.yaml, regel 69
fac-catering: {stap0: ondersteunend, formeel: false, b: 1, vervangtijd_band: 0, d: 2, atlas: null, verzwaring: false, onderbouwing: "Een bedrijfsrestaurant kan weken dicht; een andere cateraar is snel te vinden; alleen namen en contractgegevens."}
```

#### fac-inrichting

Nu `d: 1`, voorstel `d: 2`. K1. SEAL eis/streef: nu 2/2, daarna 2/2 (geen verschil).

- Als fac-schoonmaak.

```yaml
# seal-formule/kd-per-soort.yaml, regel 71
fac-inrichting: {stap0: ondersteunend, formeel: false, b: 1, vervangtijd_band: 0, d: 2, atlas: null, verzwaring: false, onderbouwing: "Meubilair kan wachten; een andere leverancier is direct te vinden; alleen namen en contractgegevens."}
```

#### inh-projectbureau

Nu `d: 1`, voorstel `d: 2`. K1. SEAL eis/streef: nu 2/2, daarna 2/2 (geen verschil).

- De eigen onderbouwing zegt "vooral interne planning". Intern is D2 (`d_per_gegevenssoort`: wettelijk/intern = 2; D-REST).

```yaml
# seal-formule/kd-per-soort.yaml, regel 85
inh-projectbureau: {stap0: ondersteunend, formeel: false, b: 1, vervangtijd_band: 0, d: 2, atlas: null, verzwaring: false, onderbouwing: "Projectmanagement kan wachten; een ander bureau is snel gevonden; interne planning en namen."}
```


## 5. TWIJFEL per tendersoort (14) en de D4-vragen

| Soort | K | d nu | d mogelijk | SEAL nu | SEAL bij wijziging |
|---|---|---|---|---|---|
| ict-iaas | K3 | 2 | 3 | 3/3 | 3/4 |
| ict-datacenter | K3 | 2 | 3 | 3/3 | 3/4 |
| ict-dms | K1 | 2 | 3 | 2/2 | 3/3 |
| ict-pentest | K1 | 2 | 3 | 2/2 | 3/3 |
| soc-beschermd | K2 | 3 | 4 | 3/3 | 4/4 |
| soc-inburgering | K1 | 2 | 3 | 2/2 | 3/3 |
| soc-kinderopvang | K1 | 2 | 3 | 2/2 | 3/3 |
| fys-parkeren | K1 | 2 | 3 | 2/2 | 3/3 |
| inh-juridisch | K1 | 3 | 2 | 3/3 | 2/2 |
| inh-accountant | K1 | 2 | 3 | 2/2 | 3/3 |
| rijk-douane | K3 | 2 | 3 | 3/3 | 3/4 |
| rijk-justitie | K3 | 3 | 4 | 3/4 | 4/4 |
| rijk-vreemdelingen | K2 | 3 | 4 | 3/4 | 4/4 |
| ws-peilbeheer | K3 | 2 | 3 | 3/3 | 3/4 |

#### ict-iaas

Nu `d: 2`, mogelijk `d: 3`. K3. SEAL eis/streef: nu 3/3, bij `d: 3` 3/4.

- Voor wijzigen: Hosting bevat alles wat erop draait. Eigen voorbeelden: "Hosting 126 applicaties" met gegevens 3 (`seal-formule.yaml:395`) en "Back-updienst gemeente" met gegevens 3 (`:264`); familie `back-up-herstel` zegt zelfs D4 "erfregel".
- Voor laten staan: De soort is generiek; D stijgt al als de ambtenaar BSN of gevoelige gegevens aanvinkt. Een vaste D3 treft ook een cloud met alleen een website.
- Yaml als u wijzigt: in de regel `ict-iaas:` van `kd-per-soort.yaml` vervangt u `d: 2` door `d: 3`.

#### ict-datacenter

Nu `d: 2`, mogelijk `d: 3`. K3. SEAL eis/streef: nu 3/3, bij `d: 3` 3/4.

- Voor wijzigen: Als ict-iaas.
- Voor laten staan: Bij colocatie heeft de leverancier alleen fysieke toegang; met eigen versleuteling is D2 verdedigbaar.
- Yaml als u wijzigt: in de regel `ict-datacenter:` van `kd-per-soort.yaml` vervangt u `d: 2` door `d: 3`.

#### ict-dms

Nu `d: 2`, mogelijk `d: 3`. K1. SEAL eis/streef: nu 2/2, bij `d: 3` 3/3.

- Voor wijzigen: Een archief en e-depot bevat de dossiers van alle domeinen, ook sociaal domein en BSN. Zelfde redenering als m365-kantoor ("verspreid bijzondere persoonsgegevens").
- Voor laten staan: tenders.py noemt alleen archief, e-mail en Woo-dossiers (alle D2). Het sociaal domein heeft vaak een eigen dossiersysteem.
- Yaml als u wijzigt: in de regel `ict-dms:` van `kd-per-soort.yaml` vervangt u `d: 2` door `d: 3`.

#### ict-pentest

Nu `d: 2`, mogelijk `d: 3`. K1. SEAL eis/streef: nu 2/2, bij `d: 3` 3/3.

- Voor wijzigen: V4: bevindingen van een pentest zijn informatie waarmee iemand een dienst onveilig kan maken; D-V4 geeft D3.
- Voor laten staan: De opdracht duurt kort en de leverancier bewaart weinig. Formule v3 gaf klasse 2. Met D3 krijgt elke pentest eis 3.
- Yaml als u wijzigt: in de regel `ict-pentest:` van `kd-per-soort.yaml` vervangt u `d: 2` door `d: 3`.

#### soc-beschermd

Nu `d: 3`, mogelijk `d: 4`. K2. SEAL eis/streef: nu 3/3, bij `d: 4` 4/4.

- Voor wijzigen: xlsx rij 25: V = Zeer hoog, BBN3, kolomkop "verblijfplaats". Maatschappelijke opvang omvat ook vrouwenopvang; een verblijfplaats daarvan is een afgeschermd adres (D4-voorbeeld in MATRIX-K-D.md hoofdstuk 3).
- Voor laten staan: Niet elke opvang is vrouwenopvang. D4 geeft eis 4, en volgens het eigen K4-besluit haalt geen aanbieder dat aantoonbaar.
- Yaml als u wijzigt: in de regel `soc-beschermd:` van `kd-per-soort.yaml` vervangt u `d: 3` door `d: 4`.

#### soc-inburgering

Nu `d: 2`, mogelijk `d: 3`. K1. SEAL eis/streef: nu 2/2, bij `d: 3` 3/3.

- Voor wijzigen: tenders.py noemt het naturalisatiedossier; xlsx rij 46: art. 9 AVG, "strafrechtelijke antecedenten". Bij statushouders kan het asielverhaal meelopen.
- Voor laten staan: Een taalschool krijgt naam, BSN, nationaliteit en taalniveau; nationaliteit alleen is geen art. 9-gegeven. Het zijn zelden meer dan 1.000 personen.
- Yaml als u wijzigt: in de regel `soc-inburgering:` van `kd-per-soort.yaml` vervangt u `d: 2` door `d: 3`.

#### soc-kinderopvang

Nu `d: 2`, mogelijk `d: 3`. K1. SEAL eis/streef: nu 2/2, bij `d: 3` 3/3.

- Voor wijzigen: tenders.py noemt de BSN-voorziening (`identificatienummer: 3`). Het personenregister kinderopvang werkt met BSN en doorlopende screening op strafbare feiten.
- Voor laten staan: Het LRK gaat over kindercentra en houders; of een gemeentelijke toezichtapplicatie meer dan 1.000 BSN's bevat is niet zeker.
- Yaml als u wijzigt: in de regel `soc-kinderopvang:` van `kd-per-soort.yaml` vervangt u `d: 2` door `d: 3`.

#### fys-parkeren

Nu `d: 2`, mogelijk `d: 3`. K1. SEAL eis/streef: nu 2/2, bij `d: 3` 3/3.

- Voor wijzigen: xlsx rij 17 (parkeervergunningen): "kenteken, bsn, adres, vergunning"; in een stad meer dan 1.000 vergunninghouders (D-BSN).
- Voor laten staan: Formule v3 noemt "kentekens bij parkeren" uitdrukkelijk als voorbeeld van klasse 2. Niet elke parkeerdienst krijgt het BSN.
- Yaml als u wijzigt: in de regel `fys-parkeren:` van `kd-per-soort.yaml` vervangt u `d: 2` door `d: 3`.

#### inh-juridisch

Nu `d: 3`, mogelijk `d: 2`. K1. SEAL eis/streef: nu 3/3, bij `d: 2` 2/2.

- Voor wijzigen: De datasoorten in tenders.py (klachten en bezwaar, Woo-dossiers) zijn D2. `inh-advies` ("interne en bestuurlijke stukken") staat op 2; een advocaat op 3 is daarmee niet consistent.
- Voor laten staan: De onderbouwing beroept zich op bestuurlijk geheim (D-V1) en bijzondere gegevens in procesdossiers; dat is verdedigbaar.
- Yaml als u wijzigt: in de regel `inh-juridisch:` van `kd-per-soort.yaml` vervangt u `d: 3` door `d: 2`.

#### inh-accountant

Nu `d: 2`, mogelijk `d: 3`. K1. SEAL eis/streef: nu 2/2, bij `d: 3` 3/3.

- Voor wijzigen: De onderbouwing zegt zelf "financiele en personeelsgegevens"; D-FIN geeft naar de letter D3. De accountant ziet de salarisadministratie (BSN en salaris van alle medewerkers); `inh-salaris` staat op 3.
- Voor laten staan: De accountant kijkt in, hij beheert de gegevens niet. D-FIN is te ruim geformuleerd (zie 2.3); met een smallere regel blijft dit D2.
- Yaml als u wijzigt: in de regel `inh-accountant:` van `kd-per-soort.yaml` vervangt u `d: 2` door `d: 3`.

#### rijk-douane

Nu `d: 2`, mogelijk `d: 3`. K3. SEAL eis/streef: nu 3/3, bij `d: 3` 3/4.

- Voor wijzigen: tenders.py noemt exportcontrole en dual-use; xlsx rij 79: Dep.V, BBN3. Formule v3 zet Departementaal Vertrouwelijk op klasse 3.
- Voor laten staan: Douane-aangiften zelf zijn bedrijfsvertrouwelijk (D-V6, D2). De kalibratie van v3 gaf klasse 2.
- Yaml als u wijzigt: in de regel `rijk-douane:` van `kd-per-soort.yaml` vervangt u `d: 2` door `d: 3`.

#### rijk-justitie

Nu `d: 3`, mogelijk `d: 4`. K3. SEAL eis/streef: nu 3/4, bij `d: 4` 4/4.

- Voor wijzigen: MATRIX-K-D.md hoofdstuk 3 noemt "getuigen" als voorbeeld van D4. De soort bevat OM-strafdossiers en slachtoffergegevens.
- Voor laten staan: D4 geeft een harde eis 4 voor de hele justitieketen. De eigen kalibratie en de verzwaring geven nu eis 3, streef 4.
- Yaml als u wijzigt: in de regel `rijk-justitie:` van `kd-per-soort.yaml` vervangt u `d: 3` door `d: 4`.

#### rijk-vreemdelingen

Nu `d: 3`, mogelijk `d: 4`. K2. SEAL eis/streef: nu 3/4, bij `d: 4` 4/4.

- Voor wijzigen: xlsx rij 91 (vreemdelingendossier): V = Zeer hoog, BBN3, asielmotief. Uitlekken naar het land van herkomst kan iemand in levensgevaar brengen (V3).
- Voor laten staan: Dat geldt voor een deel van de dossiers. D3 met streef 4 is de huidige, verdedigbare keuze.
- Yaml als u wijzigt: in de regel `rijk-vreemdelingen:` van `kd-per-soort.yaml` vervangt u `d: 3` door `d: 4`.

#### ws-peilbeheer

Nu `d: 2`, mogelijk `d: 3`. K3. SEAL eis/streef: nu 3/3, bij `d: 3` 3/4.

- Voor wijzigen: Peilbeheer stuurt gemalen aan; `ws-zuivering` staat om die reden op 3 ("de besturing kan misbruikt worden", D-V4).
- Voor laten staan: De onderbouwing noemt alleen "sensorgegevens en locaties"; meetgegevens zijn vaak openbaar.
- Yaml als u wijzigt: in de regel `ws-peilbeheer:` van `kd-per-soort.yaml` vervangt u `d: 2` door `d: 3`.


### D4 voor burgerzaken, meldkamer en DigiD (TWIJFEL, hoort bij drie FOUT-regels)

- **ict-burgerzaken, D4.** Voor: MATRIX-K-D.md hoofdstuk 3 noemt "afgeschermde adressen" als voorbeeld van D4, `tenders.py` zet "Verstrekkingsbeperking / geheim adres BRP" in deze soort, en de familie `burgerzaken-brp` rekent zelf met D4. Tegen: dan krijgt elke burgerzakenapplicatie van elke gemeente een harde eis 4 (4/4), en MATRIX-K-D.md hoofdstuk 4 zegt zelf: "Geen aanbieder haalt SEAL 4 nu aantoonbaar; een harde 4 geeft ... nul inschrijvingen." De catalogus (xlsx rij 16) geeft het geheime adres BBN3 en SEAL 3. Keuze voor de eigenaar: D4 aanvaarden, of het voorbeeld in hoofdstuk 3 versmallen tot "een apart register van bedreigde personen" en de familie op D3 zetten. Exacte regel bij D4: in `ict-burgerzaken:` `d: 4`.
- **vei-crisis, D4.** Voor: familie `meldkamer` (V3). Tegen: als hierboven; eis wordt 4/4. Exacte regel bij D4: in `vei-crisis:` `d: 4`.
- **rijk-logius en ict-iam, D4.** Voor: hoofdstuk 3 noemt "sleutels van vitale systemen" als D4. Tegen: de familie `digid-koppeling` en `iam` rekenen zelf met D3; bij D4 wordt de eis 4/4 in plaats van 3 met streef 4.

## 6. De mechanische afleiding voor de 47 soorten

De regel (`kd-per-soort.yaml:5`): gegevens 0 wordt D1, 1 wordt D2, 2 wordt D2, 3 wordt D3, 4 wordt D4. Verdeling van de 47: klasse 0: 2, klasse 1: 6, klasse 2: 25, klasse 3: 10, klasse 4: 4.

Wat klasse 2 in formule v3 betekent (`seal-formule.yaml:99`): "schade voor personen; persoonsgegevens van inwoners, klanten of derden, **ook BSN**; of bedrijfsvertrouwelijk". Daarbij (`:102`): "Het aantal personen telt niet mee in het niveau." En (`:210`): "BSN alleen is gegevens 2." De ijkset zet DigiD op gegevens 2 ("BSN is 2", `:256`).
Klasse 1 (`:98`): "intern: geen persoonsgegevens, of alleen naam, e-mail en **inloggegevens** van eigen medewerkers".

Matrix v2 trekt de grens anders: BSN in bulk is D3 (D-BSN) en financiele of inloggegevens zijn D3 (D-FIN). De vertaling "2 wordt 2" en "1 wordt 2" verliest dus precies die informatie. Klasse 0, 3 en 4 gaan goed over (klasse 3 omvat ook Departementaal Vertrouwelijk; D3 past).

Welke van de 31 soorten met klasse 1 of 2 daardoor te laag staan:
- FOUT (hoofdstuk 3 en 4): ict-zaak, ict-burgerzaken, ict-m365, ict-iam, ict-integratie, ict-soc, vei-crisis, rijk-logius, rijk-onderwijs, rijk-statistiek (klasse 2); ws-scada, rijk-rws-ot (klasse 1).
- TWIJFEL (hoofdstuk 5): ict-iaas, ict-dms, ict-pentest, ict-datacenter, rijk-douane.
- De overige 14 staan goed op D2.

De 60 soorten die met de hand zijn ingevuld hebben dit probleem minder: daar staan BSN en bankgegevens al op 3 (inh-salaris: "BSN en bankgegevens van alle medewerkers"). De uitzonderingen zijn fys-woz en ws-belasting.

## 7. De weg in de site

Nagerekend door de modules in Node te laden zoals `sites/wizard/tests/test_matrix.js` dat doet (scripts `narekenen.js` en `narekenen2.js`; volledige uitvoer in `uitvoer-narekenen.txt` en `uitvoer-narekenen2.txt`).

### 7.1 Hoe D tot stand komt

- `sites/wizard/js/matrix.js:169`: D begint op de vaste `d` van de tendersoort. `:185`: is de hoogste D van de opgegeven gegevenssoorten hoger, dan wint die. D gaat nooit omlaag.
- Eenvoudige site (`ambtenaar.html`, `eenvoudig.js:68-90`): zes vinkjes, vooraf gezet door trefwoorden in de tekst. Geen kolomkoppen.
- Oude wizard (`index.html`, `niveau.js:89-97`): de soort van elke kolom, plus een koppelsleutel (BSN, naam + geboortedatum, adres, kenteken, IBAN) die als `identificatienummer` (D3) meetelt.

| Geval | Eenvoudige site | Oude wizard |
|---|---|---|
| BAG, openbare adresgegevens | tekst: soort herkend als fac-beveiliging, gegevens = [persoonsgegevens]: K2 D2, eis 2. Met soort ict-gis: K1 D2, eis 2 | ict-gis met kolom "adres" (openbaar): **K1 D3, eis 3**. Met kolommen "bag_id", "gebruiksdoel": K1 D1, eis 2 |
| Zaaksysteem met BSN | K2 D3, eis 3, streef 4. Zonder het woord BSN in de tekst: K2 D2, eis 2 | kolommen naam, bsn, zaaknummer: K2 D3, eis 3, streef 4 |
| Jeugdhulp (bijzonder) | K2 D3, eis 3, streef 4 | K2 D3, eis 3, streef 4; ook met alleen een openbare kolom |
| Website, alleen openbare informatie | ict-web, gegevens = [openbaar]: K1 D2, eis 2 | K1 D2, eis 2 |
| Systeem met staatsgeheim | ict-dms met vinkje staatsgeheim: K1 D4, eis 4 | ict-saas met kolom staatsgeheim: K2 D4, eis 4 |

Bij het BAG-geval herkent de eenvoudige site de soort verkeerd (fac-beveiliging) en ziet "adressen" als persoonsgegevens. Voor het niveau maakt dat hier niets uit. Bij mijn zin over staatsgeheime documenten werd geen soort herkend. De herkenning is het deel van een andere controleur.

### 7.2 Bevindingen

**OK**
1. De hoogste D telt, de aangevinkte soort wint alleen als hij hoger is dan de vaste `d`, en andersom. Dat is wat MATRIX-K-D.md:12 vraagt. `soc-jeugd` met alleen "openbaar": D blijft 3.
2. Staatsgeheim geeft altijd D4 en eis 4, bij elke soort (`fac-catering` + staatsgeheim: eis 4).
3. Jeugdhulp, GGD en de andere sociaal-domeinsoorten staan vast op 3 en zijn niet omlaag te vinken.
4. `matrix.js` en `matrix.py` geven dezelfde uitkomsten (bestaande test, 642 gevallen).

**FOUT**
5. **Uitvinken verlaagt het niveau zonder reden en zonder Kantoor.** Tekst "Wij zoeken een zaaksysteem. Het bevat dossiers van inwoners met naam, adres en BSN.": K2 D3, eis 3, 72 eisen. Na het uitvinken van "BSN of een ander persoonsnummer" (`eenvoudig.js:503-505`): K2 D2, eis 2, 64 eisen, `afwijking = null`, 0 punten bij het Kantoor. Het rapport meldt alleen de gekozen gegevens. In strijd met MATRIX-K-D.md:16 ("kan niemand laag scoren om kosten te besparen") en met de eigen schermtekst "Een lager niveau dan ons voorstel gaat naar het Kantoor" (`eenvoudig.js:258`). Niets aanvinken geeft hetzelfde: de ambtenaar krijgt dan de vaste `d`, en die is bij de soorten uit hoofdstuk 3 te laag. De patch uit hoofdstuk 3 sluit dit gat voor die 13 soorten. Voor generieke soorten (ict-saas) blijft het open. Voorstel: een herkend vinkje dat de ambtenaar weghaalt en dat het niveau verlaagt, behandelen als afwijking (reden verplicht, naar het Kantoor, tot dan het hogere niveau).
6. **"Weet ik niet" geeft niet de hoogste waarde.** De eenvoudige site heeft de keuze niet. In de wizard bestaat de soort "Nog onbekend" (`regels.js:57`), maar `dVan('onbekend')` is `null` en `niveau.js:92` slaat de kolom over: `ict-zaak` met alleen een onbekende kolom geeft K2 D2, eis 2, zonder melding; `ict-gis` zelfs D1. In strijd met D-TWIJFEL (`matrix-k-d.yaml:51`: "voorlopig D4 en melding 'twijfel'") en MATRIX-K-D.md:30. Voorstel: zie 2.3 (`onbekend: 4`) en in `matrix.js` de melding twijfel zetten als die soort voorkomt.
7. **De wizard geeft een openbaar adres D3.** `ict-gis` met kolom "adres" of "postcode" van de soort openbaar: K1 D3, eis 3. Oorzaak: de koppelsleutel "adres" heeft "seal3" (`combinatieregels.js:649-651`), `niveau.js:58-61` telt elke koppelsleutel mee ongeacht de soort van de kolom, en `niveau.js:95` maakt er `identificatienummer` van. De reden op het scherm luidt dan "aangevinkte gegevens (identificatienummer) geven D3", wat niet klopt. In strijd met D1 in MATRIX-K-D.md hoofdstuk 3 ("open data ... kaarten") en met `regels.js:21` (voorbeeld van openbaar: "adressen uit de BAG"). De twee sites geven voor dezelfde BAG een ander niveau (2 en 3). Hetzelfde gebeurt bij "kenteken" en bij "naam" + "geboortedatum". Voorstel: in `matrixDatasoorten` een koppelsleutel alleen laten meetellen als de kolom niet de soort openbaar heeft, en de reden bij zijn naam noemen.
8. **De wizard kan D4 voor levensgevaar niet bereiken.** De catalogus kent de soort `levensgevaar` niet; "Verstrekkingsbeperking en geheimhouding persoonsgegevens" en "Getuigenverklaringen en bedreigde getuigen" staan onder `bijzonder`. Kolom "geheim adres" (bijzonder): D3. `niveau.js:44-45` zegt ook: "klasse 4 komt alleen uit de soort staatsgeheim". MATRIX-K-D.md hoofdstuk 3 noemt beide als D4. In de eenvoudige site bestaat het vinkje wel.

**TWIJFEL**
9. **"Staatsgeheim of gerubriceerd" is een vinkje.** De tekst "rubricering Departementaal Vertrouwelijk" zet het vinkje staatsgeheim (`eenvoudig.js:79-80`, trefwoorden `gerubriceerd`, `rubricering`): D4, eis 4. Formule v3 zet Departementaal Vertrouwelijk op klasse 3, en `rijk-kamerstukken` staat daarom op `d: 3`. Kant 1: te hoog is de veilige kant. Kant 2: een dienst voor Dep.V-stukken krijgt een harde eis 4 die volgens het eigen K4-besluit niemand haalt.
10. **Onbekende soort inkoop: D begint op 2** (`matrix.js:172`), niet op 4. K wordt wel K4 met de melding twijfel, dus eis 3, streef 4. D-TWIJFEL zou D4 en eis 4 geven. Kant 1: de keuze is bewust en staat in de reden. Kant 2: het is niet wat de regel zegt.
11. **`bsn_grens` wordt door de site niet gebruikt** (zie 2.2).

**Verder gezien, niet beoordeeld**
- Geen test merkt het als `matrix-regels.js` achterloopt op de yaml: na de patch slagen alle tests ook zonder opnieuw te genereren.
- De uitlegzin bij D3 luidt altijd "zoals BSN in bulk", ook als D3 uit gezondheidsgegevens komt.

## 8. Combinaties (V5, kruisbesmetting)

- De eigen D-regel is duidelijk: D-V5 geeft **D2**, "ook door combinatie van velden". Een combinatie die iemand herkenbaar maakt telt dus mee, maar maakt er geen D3 van.
- De 15 combinatieregels in `combinatieregels.js` (bijvoorbeeld gezondheid + naam: "seal4") tellen **niet** mee in D. Ze werken alleen in de indeling van de oude wizard (`indeling.js`, `combiPlan`). `niveau.js` gebruikt uitsluitend `kruisPlan`.
- De 7 koppelsleutels van de kruisbesmetting tellen **wel** mee, met een maximum van D3 (zie 7.2 punt 7).
- De eenvoudige site kent geen kolommen en dus geen combinaties.

TWIJFEL: de wizard laat twee antwoorden zien. Nagerekend bij `ict-zaak`: kolommen "naam" en "diagnose" (beide ingedeeld als persoonsgegevens) komen in de indeling in het vak "seal4" (regel gezondheid-naam), terwijl het voorstel K2 D2, eis 2 is. Hetzelfde bij naam + strafblad (indeling seal4, voorstel eis 2) en e-mail + wachtwoord (indeling seal4, voorstel eis 2).
- Kant 1: het voorstel volgt de vastgestelde D-regels; de combinatieregels zijn "afgeleid" en gebruiken de oude schaal 0 tot 4.
- Kant 2: de ambtenaar ziet "seal4" naast "niveau 2" en MATRIX-K-D.md hoofdstuk 3 zegt "Beoordeel de hele gegevensset". Een kolom "diagnose" die als gewoon persoonsgegeven is ingedeeld, hoort volgens D-BIJZONDER op D3.
- Voorstel: laat een combinatieregel waarin een veldgroep van art. 9 of 10 zit (gezondheid, strafrecht, biometrie, bijzonder) als `bijzonder` meetellen in `matrixDatasoorten`, net als de koppelsleutels nu.

## 9. PR 39 (`origin/claude/project-thread-c4x8p2`) tegenover main

- **`d` per tendersoort: identiek aan main, voor alle 107.** Het verschil in `kd-per-soort.yaml` is alleen het nieuwe veld `wettelijk_minimum: null` op elke regel. `d_per_gegevenssoort` is gelijk. Alle fouten uit hoofdstuk 3 en 4 staan dus ook in PR 39.
- **Nieuw: `sites/wizard/js/catalogus-d.js`** met een D per catalogus-item (2.370 items: 345 keer D1, 1.456 keer D2, 512 keer D3, 57 keer D4), gemaakt door `sites/wizard/tools/maak_catalogus_d.py`, met een test die stopt bij een onbekende soort en nagaat of het bestand actueel is. Regel: de soort van het item, en een label met "BSN" wordt D3.
- **Het bestand wordt nergens gebruikt.** Het staat niet in `ambtenaar.html` of `index.html`, niet in `sites/wizard/dist`, en geen code leest `CS.catalogusD` (gezocht met `git grep` op de branch). `matrix.js`, `niveau.js`, `matrix.py` en `matrix-k-d.yaml` zijn ongewijzigd. De wijzigingen in `eenvoudig.js` gaan over het Kantoor, Word en vragen over de organisatie, niet over D. "Weet niet" bestaat daar alleen bij die vragen, niet bij gegevens.
- **De tabel heeft dezelfde gaten.** Alleen 5 items worden D3 via het BSN-label. "Wachtwoord of wachtwoordhash" en "Tokens en API-sleutels": D2. "Bankrekeningnummer (IBAN)" en "Inkomen en vermogen": D2. "Verstrekkingsbeperking en geheimhouding persoonsgegevens" en "Getuigenverklaringen en bedreigde getuigen": D3, niet D4. "Departementaal Vertrouwelijk (Dep.V.) gerubriceerde stukken": D2.

Oordeel: voor de D-waarden is PR 39 niet beter en niet slechter dan main; op de site verandert er niets aan D. De aanpak (D per catalogus-item uit een vaste tabel, met test) is wel de goede richting voor de wizard, omdat het BSN dan niet meer via de omweg van de kruisbesmetting D3 wordt. Hij is pas iets waard als `niveau.js` hem gebruikt en de gaten uit 2.3 dicht zijn. Let op bij samenvoegen: PR 39 wijzigt elke regel van `kd-per-soort.yaml`, dus de patches uit hoofdstuk 3 en 4 botsen ermee; pas de `d`-waarden toe op de stand die als laatste binnenkomt.

## 10. Wat ik niet kon controleren

- **Of een soort in de praktijk de genoemde gegevens bevat.** Ik ben uitgegaan van de eigen lijsten (`tenders.py`, de xlsx-catalogus, `applicatiefamilies.yaml`). De catalogus noemt zichzelf "inventarisatie" en "AFGELEID (eigen inschatting)". Dat een zaaksysteem het BSN van meer dan 1.000 personen bevat, staat in de eigen familie-tabel en de eigen voorbeeldtekst; een openbare bron daarvoor heb ik niet opgezocht.
- **De K-waarden.** De SEAL-gevolgen zijn gerekend met de K uit `kd-per-soort.yaml` op main. Verandert een andere controleur de K, dan verschuiven de gevolgen (bij K3 en K4 doet D2 of D3 er voor de eis niet toe).
- **De juridische houdbaarheid.** Geen jurist heeft meegekeken. Dat BSN, financiele gegevens en inloggegevens samen met bijzondere gegevens als gevoelig gelden, ken ik uit het beleid van de Autoriteit Persoonsgegevens over datalekken; dat stuk zit niet in `systeem/bronnen/teksten/` en heb ik niet nagelezen.
- **De 2.370 catalogus-items een voor een.** Alleen steekproeven op trefwoord (BSN, inlog, financieel, geheim adres, strafrecht, rubricering).
- **De browser.** De eenvoudige site is in Node nagerekend via `CS.eenvoudig._test`, niet in een browser geklikt. Het uitvinken is nagebootst zoals `opWijzig` het doet.
- **De herkenning van tendersoort en gegevens uit tekst**: alleen gezien waar het de D raakt.
- **Niet-openbaar materiaal** (DACC-matrix, DACC-eisenbibliotheek, Kadernota) is niet gebruikt. Het enige webverzoek was het ophalen van `data/toets.yaml` uit de openbare starter-repo, zonder namen of projectgegevens.
- De teksten in `eu-csf-*.txt` zijn niet gebruikt: het framework koppelt geen gegevenssoort aan een SEAL-niveau (dat staat ook in `seal-formule.yaml` onder `onderbouwing`).

## Bijlagen (map `controle-d-waarden-bijlagen/`)

- `voorstel-d-fout-met-gevolg.patch`: 13 regels in `kd-per-soort.yaml` (hoofdstuk 3).
- `voorstel-d-fout-zonder-gevolg.patch`: 10 regels (hoofdstuk 4), toe te passen na de eerste.
- `tabel-107.md`, `tabel.json`, `oordelen.json`: de tabel en de gegevens erachter.
- `tabel.py`, `eindtabel.py`: afleiding van D per datasoort en per soort.
- `narekenen.js`, `narekenen2.js`, `uitvoer-narekenen.txt`, `uitvoer-narekenen2.txt`: de site in Node nagerekend.
- `toets.yaml`: de V-vragen uit de openbare starter-repo.
