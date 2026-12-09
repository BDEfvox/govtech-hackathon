# Kalibratie SEAL-formule versie 2.1 op TenderNed

De verdeling volgt grotendeels uit onze eigen standaardwaarden per tendersoort en is dus geen bewijs dat de formule klopt; ze laat alleen zien dat hij niet alles hoog inschaalt.

Concept, indicatief; regels uit seal-formule.yaml, contract=0 en concentratie=0 tenzij anders vermeld. De eerdere inschatting (bestandsnamen contracten/per-tendersoort) is een eigen schatting, geen waarheid.

Totaal aantal tenders in de tendersoorten van de YAML: 7815. Zonder beschrijving in raw.json (alleen titel gebruikt): 0.

## Aantal tenders per scope

| scope | aantal | % |
|---|---|---|
| cloud | 2810 | 36.0% |
| beheer | 1146 | 14.7% |
| software | 185 | 2.4% |
| geen | 3674 | 47.0% |

Zonder SEAL-uitkomst (scope geen): 3674 van 7815 (47.0%). Hieronder alleen de overige 4141.

## Verdeling hoofdniveau (contract=0)

| SEAL | aantal | % |
|---|---|---|
| 0 | 0 | 0.0% |
| 1 | 491 | 11.9% |
| 2 | 2402 | 58.0% |
| 3 | 1198 | 28.9% |
| 4 | 50 | 1.2% |

## Verdeling hoofdniveau in scenario contract=1 (alles vastzittend)

| SEAL | aantal | % |
|---|---|---|
| 0 | 0 | 0.0% |
| 1 | 0 | 0.0% |
| 2 | 697 | 16.8% |
| 3 | 3394 | 82.0% |
| 4 | 50 | 1.2% |

## Per tendersoort: verdeling naast eerdere inschatting

| soort | scope | n | 0 | 1 | 2 | 3 | 4 | eerder |
|---|---|---|---|---|---|---|---|---|
| fac-print | geen | 909 | geen SEAL-uitkomst | | | | | 2 |
| ict-ai | cloud | 9 | 0 | 0 | 9 | 0 | 0 | 2 |
| ict-beheer | beheer | 506 | 0 | 0 | 506 | 0 | 0 | 2 |
| ict-bi | cloud | 124 | 0 | 0 | 124 | 0 | 0 | 2 |
| ict-burgerzaken | cloud | 80 | 0 | 0 | 0 | 80 | 0 | 3 |
| ict-contact | cloud | 499 | 0 | 0 | 499 | 0 | 0 | 2 |
| ict-datacenter | cloud | 47 | 0 | 0 | 0 | 47 | 0 | 3 |
| ict-dms | cloud | 116 | 0 | 0 | 116 | 0 | 0 | 2 |
| ict-gis | cloud | 222 | 0 | 219 | 0 | 3 | 0 | 1 |
| ict-iaas | cloud | 140 | 0 | 0 | 0 | 140 | 0 | 2 |
| ict-iam | cloud | 29 | 0 | 0 | 0 | 29 | 0 | 3 |
| ict-integratie | cloud | 43 | 0 | 0 | 0 | 43 | 0 | 2 |
| ict-iot | cloud | 30 | 0 | 30 | 0 | 0 | 0 | 2 |
| ict-m365 | cloud | 211 | 0 | 0 | 211 | 0 | 0 | 2 |
| ict-maatwerk | software | 164 | 0 | 0 | 164 | 0 | 0 | 2 |
| ict-netwerk | beheer | 535 | 0 | 0 | 0 | 534 | 1 | 2 |
| ict-pentest | geen | 34 | geen SEAL-uitkomst | | | | | 2 |
| ict-saas | cloud | 590 | 0 | 0 | 586 | 4 | 0 | 2 |
| ict-soc | beheer | 105 | 0 | 0 | 0 | 105 | 0 | 3 |
| ict-tenderplatform | cloud | 68 | 0 | 0 | 68 | 0 | 0 | 2 |
| ict-web | cloud | 238 | 0 | 238 | 0 | 0 | 0 | 1 |
| ict-werkplek | geen | 2347 | geen SEAL-uitkomst | | | | | 2 |
| ict-zaak | cloud | 156 | 0 | 0 | 114 | 42 | 0 | 2 |
| inh-ict | geen | 384 | geen SEAL-uitkomst | | | | | 2 |
| prov-gis | cloud | 4 | 0 | 4 | 0 | 0 | 0 | 1 |
| rijk-belasting | cloud | 10 | 0 | 0 | 0 | 10 | 0 | 3 |
| rijk-defensie | cloud | 5 | 0 | 0 | 0 | 0 | 5 | 4 |
| rijk-douane | cloud | 6 | 0 | 0 | 0 | 6 | 0 | 3 |
| rijk-inlichtingen | cloud | 1 | 0 | 0 | 0 | 0 | 1 | 4 |
| rijk-justitie | cloud | 2 | 0 | 0 | 0 | 2 | 0 | 3 |
| rijk-kamerstukken | cloud | 2 | 0 | 0 | 0 | 2 | 0 | 3 |
| rijk-logius | cloud | 5 | 0 | 0 | 0 | 0 | 5 | 3 |
| rijk-pdirekt | cloud | 5 | 0 | 0 | 0 | 5 | 0 | 3 |
| rijk-reisdocumenten | cloud | 4 | 0 | 0 | 0 | 4 | 0 | 3 |
| rijk-rijksmail | cloud | 4 | 0 | 0 | 0 | 4 | 0 | 3 |
| rijk-rws-ot | software | 17 | 0 | 0 | 0 | 0 | 17 | 3 |
| rijk-statistiek | cloud | 5 | 0 | 0 | 5 | 0 | 0 | 2 |
| rijk-subsidies | cloud | 1 | 0 | 0 | 0 | 1 | 0 | 2 |
| rijk-vreemdelingen | cloud | 8 | 0 | 0 | 0 | 8 | 0 | 3 |
| vei-anpr | cloud | 18 | 0 | 0 | 0 | 18 | 0 | 3 |
| vei-camera | cloud | 72 | 0 | 0 | 0 | 72 | 0 | 3 |
| vei-crisis | cloud | 56 | 0 | 0 | 0 | 35 | 21 | 3 |
| ws-scada | software | 4 | 0 | 0 | 0 | 4 | 0 | 3 |

## Vergelijking met eerdere inschatting (alleen tenders met SEAL-uitkomst)

Vergelijkbare tenders: 4141 van 4141.

- gelijk: 3300 (79.7%)
- hoger: 811 (19.6%)
- lager: 30 (0.7%)

## Aantal tenders per signaalwoord-regel (alle tenders)

| regel (regex) | waar | aantal |
|---|---|---|
| `\bdigid\b\|\beherkenning\b\|\bmijnoverheid\b\|\bdigipoort\b` | titel | 1 |
| `\bmeldkamer\w*\|\bc2000\b` | titel | 22 |
| `\bscada\b\|\bprocesautomatisering\b\|\bgemalen\b\|\bgemaal\b\|\bsluizen\b\|\bstormvloedkering\b` | titel | 10 |
| `24/7\|\bhoge beschikbaarheid\b\|\bbedrijfskritisch\w*\|\bmissiekritisch\w*` | beide | 25 |
| `\bbasisregistratie\w*\|\bbrp\b` | titel | 9 |
| `\bstaatsgeheim\w*\|\bgerubriceerd\w*` | beide | 0 |
| `\bmedisch\w*\|\bpati[eë]nt\w*\|\bcli[eë]ntdossier\w*\|\bjeugdhulp\b\|\bstrafrecht\w*` | titel | 4 |
| geen enkele regel geraakt | | 7744 |

## Hoofdniveau 4 (50 in totaal, waarvan 29 met minstens een signaalwoord; maximaal 60 getoond)

| titel | organisatie | soort | factoren | bepalend | signaalwoord | uitkomst |
|---|---|---|---|---|---|---|
| 31121592 : het  reviseren dokdeur noord en lieren van de Maeslantkering | Rijkswaterstaat Programma's, Projecten en Onderhoud | rijk-rws-ot | taak=4 bereik=4 tijd=4 uitwijk=0 gegevens=1 ondergrens=0 contract=0 concentratie=0 | uitvalimpact | - | SEAL 4 |
| Projectleider Geografisch informatiesysteem (GIS) Meldkamer Noord-Holland | Veiligheidsregio Kennemerland | vei-crisis | taak=4 bereik=3 tijd=4 uitwijk=0 gegevens=2 ondergrens=3 contract=0 concentratie=0 | uitvalimpact | \bmeldkamer\w*\|\bc2000\b | SEAL 4 |
| C2000 randapparatuur en aanverwante dienstverlening | Ministerie van Defensie, Commando Materieel en IT, Afdeling Inkoop IT | vei-crisis | taak=4 bereik=4 tijd=4 uitwijk=0 gegevens=2 ondergrens=3 contract=0 concentratie=0 | uitvalimpact | \bmeldkamer\w*\|\bc2000\b | SEAL 4 |
| Integrale meldkamer Security Operations Center | NS Groep N.V. | vei-crisis | taak=4 bereik=2 tijd=4 uitwijk=0 gegevens=2 ondergrens=3 contract=0 concentratie=0 | uitvalimpact | \bmeldkamer\w*\|\bc2000\b | SEAL 4 |
| EA Telefoniesysteem Gemeenschappelijke Meldkamer Utrecht | Ministerie van Justitie en Veiligheid/Dienstencentrum/Inkoopuitvoeringscentrum JenV Europees aanbesteden | ict-netwerk | taak=4 bereik=4 tijd=4 uitwijk=0 gegevens=1 ondergrens=0 contract=0 concentratie=0 | uitvalimpact | \bmeldkamer\w*\|\bc2000\b | SEAL 4 |
| DCMR Meldkamerapplicatie | DCMR Milieudienst Rijnmond | vei-crisis | taak=4 bereik=2 tijd=4 uitwijk=0 gegevens=2 ondergrens=3 contract=0 concentratie=0 | uitvalimpact | \bmeldkamer\w*\|\bc2000\b | SEAL 4 |
| Marktscan Generieke inrichting Digikoppeling adapter - King en Logius | Ministerie van Binnenlandse Zaken en Koninkrijksrelaties | rijk-logius | taak=4 bereik=4 tijd=4 uitwijk=0 gegevens=2 ondergrens=0 contract=0 concentratie=0 | uitvalimpact | - | SEAL 4 |
| Aanbesteding randapparatuur C2000 | Politie | vei-crisis | taak=4 bereik=4 tijd=4 uitwijk=0 gegevens=2 ondergrens=3 contract=0 concentratie=0 | uitvalimpact | \bmeldkamer\w*\|\bc2000\b | SEAL 4 |
| 31104541: Variabel Onderhoud Sluizencomplex Terneuzen | Rijkswaterstaat Grote Projecten en Onderhoud | rijk-rws-ot | taak=4 bereik=4 tijd=4 uitwijk=0 gegevens=1 ondergrens=0 contract=0 concentratie=0 | uitvalimpact | - | SEAL 4 |
| 31115857: het meerjarig onderhouden van de stormvloedkeringen Maeslantkering en de Hartelk | Rijkswaterstaat Grote Projecten en Onderhoud | rijk-rws-ot | taak=4 bereik=4 tijd=4 uitwijk=0 gegevens=1 ondergrens=0 contract=0 concentratie=0 | uitvalimpact | - | SEAL 4 |
| 31120209: het verrichten van werkzaamheden op het gebied van raakvlak- en onderhoudsmanage | Rijkswaterstaat Grote Projecten en Onderhoud | rijk-rws-ot | taak=4 bereik=4 tijd=4 uitwijk=0 gegevens=1 ondergrens=0 contract=0 concentratie=0 | uitvalimpact | - | SEAL 4 |
| GMS Beheer Meldkamer | Veiligheidsregio Kennemerland | vei-crisis | taak=4 bereik=3 tijd=4 uitwijk=0 gegevens=2 ondergrens=3 contract=0 concentratie=0 | uitvalimpact | \bmeldkamer\w*\|\bc2000\b | SEAL 4 |
| 31115263: het opstellen van een faalkansanalyse van de Stormvloedkering Ramspol | Rijkswaterstaat Grote Projecten en Onderhoud | rijk-rws-ot | taak=4 bereik=4 tijd=4 uitwijk=0 gegevens=1 ondergrens=0 contract=0 concentratie=0 | uitvalimpact | \bscada\b\|\bprocesautomatisering\b\|\bgemalen\b\|\bgemaal\b\|\bsluizen\b\|\bstormvloedkering\b | SEAL 4 |
| Facilitaire dienstverlening en adviesdiensten ten behoeve van FMH, Algemene Inlichtingen-  | Ministerie van Binnenlandse Zaken en Koninkrijksrelaties | rijk-inlichtingen | taak=4 bereik=4 tijd=4 uitwijk=0 gegevens=4 ondergrens=3 contract=0 concentratie=0 | uitvalimpact; gegevens | - | SEAL 4 |
| Meldkamersysteem Gebouw Atlas | Technische Universiteit Eindhoven | vei-crisis | taak=4 bereik=2 tijd=4 uitwijk=0 gegevens=2 ondergrens=3 contract=0 concentratie=0 | uitvalimpact | \bmeldkamer\w*\|\bc2000\b | SEAL 4 |
| Integratie meldkamerprocessen t.b.v. realisatie nieuwe meldkamer | Radboud universitair medisch centrum | vei-crisis | taak=4 bereik=2 tijd=4 uitwijk=0 gegevens=2 ondergrens=3 contract=0 concentratie=0 | uitvalimpact | \bmeldkamer\w*\|\bc2000\b | SEAL 4 |
| Tetra C2000 TMO/DMO Portofoons | Nederlands Instituut Publieke Veiligheid | vei-crisis | taak=4 bereik=4 tijd=4 uitwijk=0 gegevens=2 ondergrens=3 contract=0 concentratie=0 | uitvalimpact | \bmeldkamer\w*\|\bc2000\b | SEAL 4 |
| Raamovereenkomst Dienstverlening Industriële Automatisering: Diensten in de IA-keten, Dien | Rijkswaterstaat Centrale Informatievoorziening | rijk-rws-ot | taak=4 bereik=4 tijd=4 uitwijk=0 gegevens=1 ondergrens=0 contract=0 concentratie=0 | uitvalimpact | - | SEAL 4 |
| Actualisatie marktscan ‘Generieke inrichting Digikoppeling adapter’ | Ministerie van Binnenlandse Zaken en Koninkrijksrelaties | rijk-logius | taak=4 bereik=4 tijd=4 uitwijk=0 gegevens=2 ondergrens=0 contract=0 concentratie=0 | uitvalimpact | - | SEAL 4 |
| 31145299: Functiereconstructie Besturingssystemen SVKO | Rijkswaterstaat Programma's, Projecten en Onderhoud | rijk-rws-ot | taak=4 bereik=4 tijd=4 uitwijk=0 gegevens=1 ondergrens=0 contract=0 concentratie=0 | uitvalimpact | - | SEAL 4 |
| 31145697: Vervangend beslis- en besturingssysteem voor de Stormvloedkering Ramspol | Rijkswaterstaat Programma's, Projecten en Onderhoud | rijk-rws-ot | taak=4 bereik=4 tijd=4 uitwijk=0 gegevens=1 ondergrens=0 contract=0 concentratie=0 | uitvalimpact | \bscada\b\|\bprocesautomatisering\b\|\bgemalen\b\|\bgemaal\b\|\bsluizen\b\|\bstormvloedkering\b | SEAL 4 |
| Raamovereenkomst diverse munitieartikelen (871.19.7936.01) | Commando Materieel en iT (COMMIT) | rijk-defensie | taak=4 bereik=4 tijd=4 uitwijk=0 gegevens=4 ondergrens=3 contract=0 concentratie=0 | uitvalimpact; gegevens | - | SEAL 4 |
| Het leveren van PKIoverheid-certificaten | Ministerie van Binnenlandse Zaken en Koninkrijksrelaties | rijk-logius | taak=4 bereik=4 tijd=4 uitwijk=0 gegevens=2 ondergrens=0 contract=0 concentratie=0 | uitvalimpact | - | SEAL 4 |
| Raamovereenkomst 76mm en 26,5mm munitie (871.19.7936.02) | Commando Materieel en iT (COMMIT) | rijk-defensie | taak=4 bereik=4 tijd=4 uitwijk=0 gegevens=4 ondergrens=3 contract=0 concentratie=0 | uitvalimpact; gegevens | - | SEAL 4 |
| Meldkamer RID | Technische Universiteit Delft | vei-crisis | taak=4 bereik=2 tijd=4 uitwijk=0 gegevens=2 ondergrens=3 contract=0 concentratie=0 | uitvalimpact | \bmeldkamer\w*\|\bc2000\b | SEAL 4 |
| 31144563: Meerjarig Onderhoud Stormvloedkering Ramspol | Rijkswaterstaat Programma's, Projecten en Onderhoud | rijk-rws-ot | taak=4 bereik=4 tijd=4 uitwijk=0 gegevens=1 ondergrens=0 contract=0 concentratie=0 | uitvalimpact | \bscada\b\|\bprocesautomatisering\b\|\bgemalen\b\|\bgemaal\b\|\bsluizen\b\|\bstormvloedkering\b | SEAL 4 |
| 31144563: Meerjarig Onderhoud Stormvloedkering Ramspol* | Rijkswaterstaat Programma's, Projecten en Onderhoud | rijk-rws-ot | taak=4 bereik=4 tijd=4 uitwijk=0 gegevens=1 ondergrens=0 contract=0 concentratie=0 | uitvalimpact | \bscada\b\|\bprocesautomatisering\b\|\bgemalen\b\|\bgemaal\b\|\bsluizen\b\|\bstormvloedkering\b | SEAL 4 |
| Europese aanbesteding meldkamer- en alarmdiensten. | Stichting ZAAM, Interconfessioneel Voortgezet Onderwijs | vei-crisis | taak=4 bereik=2 tijd=4 uitwijk=0 gegevens=2 ondergrens=3 contract=0 concentratie=0 | uitvalimpact | \bmeldkamer\w*\|\bc2000\b | SEAL 4 |
| Telecommunicatie voorziening meldkamers | Politie | vei-crisis | taak=4 bereik=4 tijd=4 uitwijk=0 gegevens=2 ondergrens=3 contract=0 concentratie=0 | uitvalimpact | \bmeldkamer\w*\|\bc2000\b | SEAL 4 |
| 31156813: Vervangen SCADA-bovenlaag Hollandsche IJsselkering (HIJK) | Rijkswaterstaat Programma's, Projecten en Onderhoud | rijk-rws-ot | taak=4 bereik=4 tijd=4 uitwijk=0 gegevens=1 ondergrens=0 contract=0 concentratie=0 | uitvalimpact | \bscada\b\|\bprocesautomatisering\b\|\bgemalen\b\|\bgemaal\b\|\bsluizen\b\|\bstormvloedkering\b | SEAL 4 |
| Raamovereenkomst 76mm munitie (871.19.7936.03) | Commando Materieel en iT (COMMIT) | rijk-defensie | taak=4 bereik=4 tijd=4 uitwijk=0 gegevens=4 ondergrens=3 contract=0 concentratie=0 | uitvalimpact; gegevens | - | SEAL 4 |
| 31151613: Raamovereenkomst leveren ballenlijnen stormvloedkeringen | Rijkswaterstaat Programma's, Projecten en Onderhoud | rijk-rws-ot | taak=4 bereik=4 tijd=4 uitwijk=0 gegevens=1 ondergrens=0 contract=0 concentratie=0 | uitvalimpact | - | SEAL 4 |
| Raamovereenkomst Klein Kaliber Wapensystemen en Niet-wapengebonden Optronica | Commando Materieel en iT (COMMIT) | rijk-defensie | taak=4 bereik=4 tijd=4 uitwijk=0 gegevens=4 ondergrens=3 contract=0 concentratie=0 | uitvalimpact; gegevens | - | SEAL 4 |
| C2000 SCL | Schiphol Nederland BV | vei-crisis | taak=4 bereik=2 tijd=4 uitwijk=0 gegevens=2 ondergrens=3 contract=0 concentratie=0 | uitvalimpact | \bmeldkamer\w*\|\bc2000\b | SEAL 4 |
| 31152631: realiseren vervanging besturingssysteem Hartelkering en lokomobiel  Maeslantkeri | Rijkswaterstaat Programma's, Projecten en Onderhoud | rijk-rws-ot | taak=4 bereik=4 tijd=4 uitwijk=0 gegevens=1 ondergrens=0 contract=0 concentratie=0 | uitvalimpact | - | SEAL 4 |
| Raamovereenkomst Dienstverlening Industriële Automatisering: Diensten in de IA-keten, Dien | Rijkswaterstaat Centrale Informatievoorziening | rijk-rws-ot | taak=4 bereik=4 tijd=4 uitwijk=0 gegevens=1 ondergrens=0 contract=0 concentratie=0 | uitvalimpact | - | SEAL 4 |
| MINBZK - EA Toetsingsprocedures Bureau Forum Standaardisatie | Ministerie van Binnenlandse Zaken en Koninkrijksrelaties | rijk-logius | taak=4 bereik=4 tijd=4 uitwijk=0 gegevens=2 ondergrens=0 contract=0 concentratie=0 | uitvalimpact | - | SEAL 4 |
| MINBZK - EA Peppol-Digipoort | Ministerie van Binnenlandse Zaken en Koninkrijksrelaties | rijk-logius | taak=4 bereik=4 tijd=4 uitwijk=0 gegevens=2 ondergrens=0 contract=0 concentratie=0 | uitvalimpact | \bdigid\b\|\beherkenning\b\|\bmijnoverheid\b\|\bdigipoort\b | SEAL 4 |
| WSE Reserveonderdelen Wapensysteem gebonden Support & Test Equipment | Ministerie van Defensie, Commando Lucht- en Ruimtestrijdkrachten, Air Support Command | rijk-defensie | taak=4 bereik=4 tijd=4 uitwijk=0 gegevens=4 ondergrens=3 contract=0 concentratie=0 | uitvalimpact; gegevens | - | SEAL 4 |
| 31152626: Onderhoud van Dokdeuren Noord en Zuid Maeslantkering | Rijkswaterstaat Programma's, Projecten en Onderhoud | rijk-rws-ot | taak=4 bereik=4 tijd=4 uitwijk=0 gegevens=1 ondergrens=0 contract=0 concentratie=0 | uitvalimpact | - | SEAL 4 |
| Portofoons C2000 Veiligheidsregio Haaglanden | Veiligheidsregio Haaglanden | vei-crisis | taak=4 bereik=3 tijd=4 uitwijk=0 gegevens=2 ondergrens=3 contract=0 concentratie=0 | uitvalimpact | \bmeldkamer\w*\|\bc2000\b | SEAL 4 |
| 31177807: Basisonderhoudscontract (BOC) Maeslantkering en Hartelkering | Rijkswaterstaat Programma's, Projecten en Onderhoud | rijk-rws-ot | taak=4 bereik=4 tijd=4 uitwijk=0 gegevens=1 ondergrens=0 contract=0 concentratie=0 | uitvalimpact | - | SEAL 4 |
| Radiodekking C2000 UMC Utrecht | Universitair Medisch Centrum Utrecht | vei-crisis | taak=4 bereik=2 tijd=4 uitwijk=0 gegevens=2 ondergrens=3 contract=0 concentratie=0 | uitvalimpact | \bmeldkamer\w*\|\bc2000\b | SEAL 4 |
| C2000 portofoons en C2000 mobilofoons t.b.v. VRR en VRZHZ | Veiligheidsregio Zuid-Holland Zuid | vei-crisis | taak=4 bereik=3 tijd=4 uitwijk=0 gegevens=2 ondergrens=3 contract=0 concentratie=0 | uitvalimpact | \bmeldkamer\w*\|\bc2000\b | SEAL 4 |
| Meldkamerdiensten Maatschappelijke Gezondheidszorg | Gemeente Amsterdam | vei-crisis | taak=4 bereik=2 tijd=4 uitwijk=0 gegevens=2 ondergrens=3 contract=0 concentratie=0 | uitvalimpact | \bmeldkamer\w*\|\bc2000\b | SEAL 4 |
| Communicatiemiddelen (C2000 en object) | Veiligheidsregio Brabant-Zuidoost | vei-crisis | taak=4 bereik=3 tijd=4 uitwijk=0 gegevens=2 ondergrens=3 contract=0 concentratie=0 | uitvalimpact | \bmeldkamer\w*\|\bc2000\b | SEAL 4 |
| 31209876 ROK variabel onderhoud beweegbare bruggen en sluizen Noord Nederland | Rijkswaterstaat Programma's, Projecten en Onderhoud | rijk-rws-ot | taak=4 bereik=4 tijd=4 uitwijk=0 gegevens=1 ondergrens=0 contract=0 concentratie=0 | uitvalimpact | \bscada\b\|\bprocesautomatisering\b\|\bgemalen\b\|\bgemaal\b\|\bsluizen\b\|\bstormvloedkering\b | SEAL 4 |
| Communicatiesysteem beveiliging inclusief portofoons en meldkamerapplicatie | Gemeente Den Haag | vei-crisis | taak=4 bereik=2 tijd=4 uitwijk=0 gegevens=2 ondergrens=3 contract=0 concentratie=0 | uitvalimpact | \bmeldkamer\w*\|\bc2000\b | SEAL 4 |
| C2000- en Objectportofoons | Veiligheidsregio Brabant-Noord | vei-crisis | taak=4 bereik=3 tijd=4 uitwijk=0 gegevens=2 ondergrens=3 contract=0 concentratie=0 | uitvalimpact | \bmeldkamer\w*\|\bc2000\b | SEAL 4 |
| AI in de meldkamer | Veiligheidsregio Gelderland-Zuid | vei-crisis | taak=4 bereik=3 tijd=4 uitwijk=0 gegevens=2 ondergrens=3 contract=0 concentratie=0 | uitvalimpact | \bmeldkamer\w*\|\bc2000\b | SEAL 4 |

## 20 willekeurige rijen (random.seed(1), uit alle tenders)

| titel | organisatie | soort | factoren | bepalend | signaalwoord | uitkomst |
|---|---|---|---|---|---|---|
| Transitie, applicatiebeheer en applicatieontwikkeling Document Management Portfolio | IUC-Noord | ict-beheer | taak=2 bereik=4 tijd=2 uitwijk=0 gegevens=2 ondergrens=0 contract=0 concentratie=0 | uitvalimpact; gegevens | - | SEAL 2 |
| Moderniseren, leveren, onderhouden en beheren van cameratoezichtsystemen | Gemeente Emmen | vei-camera | taak=2 bereik=2 tijd=2 uitwijk=0 gegevens=3 ondergrens=3 contract=0 concentratie=0 | gegevens | - | SEAL 3 |
| 1-D-0019561-25 Het vervaardigen en leveren van 360⁰ panoramafoto’s en LiDaR data | Gemeente Rotterdam | ict-gis | taak=1 bereik=2 tijd=1 uitwijk=0 gegevens=0 ondergrens=0 contract=0 concentratie=0 | uitvalimpact | - | SEAL 1 |
| Software voor Veilig online Digitaal Onderzoek (VODO) | Gemeente Rotterdam | ict-iam | taak=3 bereik=2 tijd=3 uitwijk=0 gegevens=2 ondergrens=0 contract=0 concentratie=0 | uitvalimpact | - | SEAL 3 |
| Bestuurlijke besluitvormings- en raadsinformatiesysteem | Gemeente Purmerend | ict-saas | taak=2 bereik=2 tijd=2 uitwijk=0 gegevens=2 ondergrens=0 contract=0 concentratie=0 | uitvalimpact; gegevens | - | SEAL 2 |
| Post en Pakketdiensten ten behoeve van Avans Hogeschool | Avans Hogeschool te Tilburg | fac-print | taak=1 bereik=2 tijd=1 uitwijk=0 gegevens=2 ondergrens=0 contract=0 concentratie=0 |  | - | SEAL None |
| MFP's en losse printers | Vitens N.V. | fac-print | taak=1 bereik=2 tijd=1 uitwijk=0 gegevens=2 ondergrens=0 contract=0 concentratie=0 |  | - | SEAL None |
| WAN en Internet | N.V. PWN Waterleidingbedrijf Noord-Holland | ict-netwerk | taak=3 bereik=2 tijd=3 uitwijk=0 gegevens=1 ondergrens=0 contract=0 concentratie=0 | uitvalimpact | - | SEAL 3 |
| CNS Ede - EA - ICT Hardware | Stichting voor Christelijk Nationaal Schoolonderwijs Ede e.o. | ict-werkplek | taak=2 bereik=4 tijd=2 uitwijk=0 gegevens=1 ondergrens=0 contract=0 concentratie=0 |  | - | SEAL None |
| Software Engineering Services in C# | Nederlandse Organisatie voor toegepast-natuurwetenschappelijk onderzoek TNO | inh-ict | taak=1 bereik=4 tijd=0 uitwijk=0 gegevens=2 ondergrens=0 contract=0 concentratie=0 |  | - | SEAL None |
| DAS ICT Hardware - Tablets | LOGOS, Stichting voor Protestants Christelijk Onderwijs | ict-werkplek | taak=2 bereik=2 tijd=2 uitwijk=0 gegevens=1 ondergrens=0 contract=0 concentratie=0 |  | - | SEAL None |
| DAS ICT Hardware - Touchscreens | Stichting Cambium | ict-werkplek | taak=2 bereik=2 tijd=2 uitwijk=0 gegevens=1 ondergrens=0 contract=0 concentratie=0 |  | - | SEAL None |
| Vernieuwing datacentrum en uitwijklocatie (IaaS) | Gemeente Terneuzen | ict-datacenter | taak=3 bereik=2 tijd=4 uitwijk=0 gegevens=2 ondergrens=0 contract=0 concentratie=0 | uitvalimpact | - | SEAL 3 |
| Hardware redundante Onderwijs Community Cloud Kennisnet | Stichting Kennisnet | ict-werkplek | taak=2 bereik=2 tijd=2 uitwijk=0 gegevens=1 ondergrens=0 contract=0 concentratie=0 |  | - | SEAL None |
| DAS Chromebooks | Vereniging voor Primair Christelijk Onderwijs Hoogeveen (PricoH) | ict-werkplek | taak=2 bereik=2 tijd=2 uitwijk=0 gegevens=1 ondergrens=0 contract=0 concentratie=0 |  | - | SEAL None |
| Openbare aanbesteding reprodienstverlening | Regionale Scholengemeenschap Het Rhedens voor Lyceum Havo Mavo Vbo | fac-print | taak=1 bereik=3 tijd=1 uitwijk=0 gegevens=2 ondergrens=0 contract=0 concentratie=0 |  | - | SEAL None |
| Aanbesteding ICT netwerkbeheeer en werkplekomgeving | Delta, stichting voor Katholiek en Protestants-Christelijk primair onderwijs | ict-netwerk | taak=3 bereik=2 tijd=3 uitwijk=0 gegevens=1 ondergrens=0 contract=0 concentratie=0 | uitvalimpact | - | SEAL 3 |
| Luchtfoto's 2022 e.v. Oost-Brabant | Bizob | ict-gis | taak=1 bereik=2 tijd=1 uitwijk=0 gegevens=0 ondergrens=0 contract=0 concentratie=0 | uitvalimpact | - | SEAL 1 |
| EA_Contact Center Oplossing_2017_GR GBLT | GBLT | ict-contact | taak=2 bereik=2 tijd=3 uitwijk=0 gegevens=2 ondergrens=0 contract=0 concentratie=0 | uitvalimpact; gegevens | - | SEAL 2 |
| Europese aanbesteding Hardware en Serverruimte | Zorginstituut Nederland | ict-werkplek | taak=2 bereik=2 tijd=2 uitwijk=0 gegevens=1 ondergrens=0 contract=0 concentratie=0 |  | - | SEAL None |
