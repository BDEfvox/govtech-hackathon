# Controle van 107 tendersoorten

> **Historisch.** Stand 10 december 2026. Paden en aantallen kunnen verouderd zijn: `sites/wizard/` is op 10 december 2026 verwijderd (zie [sites/README.md](../../sites/README.md)).

**Stand 10 december 2026.** De kern verhoogt D voor onder meer `ict-zaak`, `ict-m365`, `ict-burgerzaken`, `ict-iam`, `vei-crisis` en `ws-scada`. Zie [de correcties in de kern](../../kern/gegevens/correcties.yaml). De brontabellen en de matrixregels van de demo en wizard bevatten deze correcties nog niet.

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
