# Kalibratie SEAL-formule versie 3 op TenderNed

> **Historisch.** Stand 9 december 2026. Formule v3 is vervangen door de [matrix K × D](MATRIX-K-D.md); de actuele verdeling staat in [verdeling-matrix.md](verdeling-matrix.md). De cijfers komen van een run om 18:12, vóór de ondergrens ATLAS/SVB (SEAL-2) in `bereken.py` (22:18); de huidige code geeft daardoor geen streefniveau 1 meer en reproduceert deze tabel niet. Een nieuwe run van `kalibreer.py` overschrijft dit bestand en `kalibratie.csv`.

De verdeling volgt grotendeels uit onze eigen standaardwaarden per tendersoort en is dus geen bewijs dat de formule klopt; ze laat alleen zien dat hij niet alles hoog inschaalt.

Concept, indicatief; regels uit seal-formule.yaml, vervangtijd per tendersoort uit de YAML tenzij anders vermeld. De eerdere inschatting (bestandsnamen in contracten/sjablonen/per-tendersoort) is een eigen schatting, geen waarheid.

Totaal aantal tenders in de tendersoorten van de YAML: 7815. Zonder beschrijving in raw.json (alleen titel gebruikt): 0. Het kalibratiescript is `kalibreer.py`; de ruwe invoer (`onderzoek/tenders-indeler/raw.json`, de beschrijvingen van de tenders) staat gecomprimeerd in `database/tenders/tenderned-2016-2026/raw.json.gz`; pak die uit naar dat pad om het script te draaien.

## Aantal tenders per scope

| scope | aantal | % |
|---|---|---|
| cloud | 2810 | 36.0% |
| beheer | 1146 | 14.7% |
| software | 185 | 2.4% |
| geen | 3674 | 47.0% |

Zonder SEAL-uitkomst (scope geen): 0 van 7815 (0.0%). Hieronder alleen de overige 7815.

## Verdeling streefniveau

| SEAL | aantal | % |
|---|---|---|
| 0 | 0 | 0.0% |
| 1 | 477 | 6.1% |
| 2 | 6067 | 77.6% |
| 3 | 1186 | 15.2% |
| 4 | 85 | 1.1% |

## Verdeling eisniveau (minimumeis)

| SEAL | aantal | % |
|---|---|---|
| 0 | 0 | 0.0% |
| 1 | 477 | 6.1% |
| 2 | 6067 | 77.6% |
| 3 | 1265 | 16.2% |
| 4 | 6 | 0.1% |

## Scenario alles moeilijk vervangbaar (vervangtijd 4): streefniveau

| SEAL | aantal | % |
|---|---|---|
| 0 | 0 | 0.0% |
| 1 | 0 | 0.0% |
| 2 | 2007 | 25.7% |
| 3 | 5628 | 72.0% |
| 4 | 180 | 2.3% |

## Scenario alles moeilijk vervangbaar (vervangtijd 4): eisniveau

| SEAL | aantal | % |
|---|---|---|
| 0 | 0 | 0.0% |
| 1 | 0 | 0.0% |
| 2 | 2007 | 25.7% |
| 3 | 5802 | 74.2% |
| 4 | 6 | 0.1% |

## Per tendersoort: streefniveau naast eerdere inschatting

| soort | scope | n | 0 | 1 | 2 | 3 | 4 | eerder |
|---|---|---|---|---|---|---|---|---|
| fac-print | geen | 909 | geen SEAL-uitkomst | | | | | 2 |
| ict-ai | cloud | 9 | 0 | 0 | 9 | 0 | 0 | 2 |
| ict-beheer | beheer | 506 | 0 | 0 | 505 | 1 | 0 | 2 |
| ict-bi | cloud | 124 | 0 | 0 | 123 | 1 | 0 | 2 |
| ict-burgerzaken | cloud | 80 | 0 | 0 | 0 | 80 | 0 | 3 |
| ict-contact | cloud | 499 | 0 | 0 | 499 | 0 | 0 | 2 |
| ict-datacenter | cloud | 47 | 0 | 0 | 0 | 47 | 0 | 3 |
| ict-dms | cloud | 116 | 0 | 0 | 116 | 0 | 0 | 2 |
| ict-gis | cloud | 222 | 0 | 205 | 0 | 17 | 0 | 1 |
| ict-iaas | cloud | 140 | 0 | 0 | 0 | 140 | 0 | 2 |
| ict-iam | cloud | 29 | 0 | 0 | 0 | 29 | 0 | 3 |
| ict-integratie | cloud | 43 | 0 | 0 | 0 | 42 | 1 | 2 |
| ict-iot | cloud | 30 | 0 | 30 | 0 | 0 | 0 | 2 |
| ict-m365 | cloud | 211 | 0 | 0 | 211 | 0 | 0 | 2 |
| ict-maatwerk | software | 164 | 0 | 0 | 163 | 1 | 0 | 2 |
| ict-netwerk | beheer | 535 | 0 | 0 | 0 | 534 | 1 | 2 |
| ict-pentest | geen | 34 | geen SEAL-uitkomst | | | | | 2 |
| ict-saas | cloud | 590 | 0 | 0 | 581 | 8 | 1 | 2 |
| ict-soc | beheer | 105 | 0 | 0 | 0 | 105 | 0 | 3 |
| ict-tenderplatform | cloud | 68 | 0 | 0 | 68 | 0 | 0 | 2 |
| ict-web | cloud | 238 | 0 | 238 | 0 | 0 | 0 | 1 |
| ict-werkplek | geen | 2347 | geen SEAL-uitkomst | | | | | 2 |
| ict-zaak | cloud | 156 | 0 | 0 | 114 | 42 | 0 | 2 |
| inh-ict | geen | 384 | geen SEAL-uitkomst | | | | | 2 |
| prov-gis | cloud | 4 | 0 | 4 | 0 | 0 | 0 | 1 |
| rijk-belasting | cloud | 10 | 0 | 0 | 0 | 0 | 10 | 3 |
| rijk-defensie | cloud | 5 | 0 | 0 | 0 | 0 | 5 | 4 |
| rijk-douane | cloud | 6 | 0 | 0 | 0 | 6 | 0 | 3 |
| rijk-inlichtingen | cloud | 1 | 0 | 0 | 0 | 0 | 1 | 4 |
| rijk-justitie | cloud | 2 | 0 | 0 | 0 | 0 | 2 | 3 |
| rijk-kamerstukken | cloud | 2 | 0 | 0 | 0 | 2 | 0 | 3 |
| rijk-logius | cloud | 5 | 0 | 0 | 0 | 0 | 5 | 3 |
| rijk-pdirekt | cloud | 5 | 0 | 0 | 0 | 0 | 5 | 3 |
| rijk-reisdocumenten | cloud | 4 | 0 | 0 | 0 | 0 | 4 | 3 |
| rijk-rijksmail | cloud | 4 | 0 | 0 | 0 | 0 | 4 | 3 |
| rijk-rws-ot | software | 17 | 0 | 0 | 0 | 0 | 17 | 3 |
| rijk-statistiek | cloud | 5 | 0 | 0 | 5 | 0 | 0 | 2 |
| rijk-subsidies | cloud | 1 | 0 | 0 | 0 | 1 | 0 | 2 |
| rijk-vreemdelingen | cloud | 8 | 0 | 0 | 0 | 0 | 8 | 3 |
| vei-anpr | cloud | 18 | 0 | 0 | 0 | 18 | 0 | 3 |
| vei-camera | cloud | 72 | 0 | 0 | 0 | 72 | 0 | 3 |
| vei-crisis | cloud | 56 | 0 | 0 | 0 | 35 | 21 | 3 |
| ws-scada | software | 4 | 0 | 0 | 0 | 4 | 0 | 3 |

## Vergelijking met eerdere inschatting (alleen tenders met SEAL-uitkomst)

Vergelijkbare tenders: 7815 van 7815.

- gelijk: 6918 (88.5%)
- hoger: 867 (11.1%)
- lager: 30 (0.4%)

## Aantal tenders per signaalwoord-regel (alle tenders)

| regel (regex) | waar | aantal |
|---|---|---|
| `\bdigi-?d\b\|\be-?herkenning\b\|\bmijnoverheid\b\|\bdigipoort\b` | titel | 1 |
| `\bmeld-? ?kamer\w*\|\bc2000\b\|\bp2000\b` | titel | 22 |
| `\bscada\b\|\bprocesautomatisering\b\|\bgemalen\b\|\bgemaal\b\|\bsluizen\b\|\bstormvloedkering\b\|\bwaterkering\w*` | titel | 10 |
| `24/7\|\bhoge beschikbaarheid\b\|\bbedrijfskritisch\w*\|\bmissiekritisch\w*` | beide | 25 |
| `\bbasisregistratie\w*\|\bbrp\b\|\bbrk\b\|\bbag\b\|\bbgt\b` | titel | 31 |
| `\bstaatsgeheim\w*\|\bgerubriceerd\w*` | beide | 0 |
| `\bmedisch\w*\|\bpati[eë]nt\w*\|\bcli[eë]ntdossier\w*\|\bjeugdhulp\b\|\bstrafrecht\w*\|\bepd\b\|\bzorgdossier\w*\|\bwmo-?administratie\b` | titel | 5 |
| geen enkele regel geraakt | | 7721 |

## Streefniveau 4 (85 in totaal, waarvan 31 met minstens een signaalwoord; maximaal 60 getoond)

| titel | organisatie | soort | factoren | bepalend | signaalwoord | uitkomst |
|---|---|---|---|---|---|---|
| Kantoorautomatisering diensten ten behoeve van het Openbaar Ministerie | Openbaar Ministerie | rijk-rijksmail | taak=2 bereik=4 tijd=3 vervangtijd=3 gegevens=3 ondergrens=0 | zeer gevoelige gegevens met lange vervangtijd | - | SEAL 4 |
| eHRM en online salarisverwerking | Stichting het Rijksmuseum | rijk-pdirekt | taak=2 bereik=4 tijd=2 vervangtijd=3 gegevens=3 ondergrens=0 | zeer gevoelige gegevens met lange vervangtijd | - | SEAL 4 |
| 31121592 : het  reviseren dokdeur noord en lieren van de Maeslantkering | Rijkswaterstaat Programma's, Projecten en Onderhoud | rijk-rws-ot | taak=4 bereik=4 tijd=4 vervangtijd=4 gegevens=1 ondergrens=0 | uitvalimpact | - | SEAL 4 |
| Projectleider Geografisch informatiesysteem (GIS) Meldkamer Noord-Holland | Veiligheidsregio Kennemerland | vei-crisis | taak=4 bereik=3 tijd=4 vervangtijd=3 gegevens=2 ondergrens=3 | uitvalimpact | \bmeld-? ?kamer\w*\|\bc2000\b\|\bp2000\b | SEAL 4 |
| C2000 randapparatuur en aanverwante dienstverlening | Ministerie van Defensie, Commando Materieel en IT, Afdeling Inkoop IT | vei-crisis | taak=4 bereik=4 tijd=4 vervangtijd=3 gegevens=2 ondergrens=3 | uitvalimpact | \bmeld-? ?kamer\w*\|\bc2000\b\|\bp2000\b | SEAL 4 |
| Integrale meldkamer Security Operations Center | NS Groep N.V. | vei-crisis | taak=4 bereik=3 tijd=4 vervangtijd=3 gegevens=2 ondergrens=3 | uitvalimpact | \bmeld-? ?kamer\w*\|\bc2000\b\|\bp2000\b | SEAL 4 |
| EA Telefoniesysteem Gemeenschappelijke Meldkamer Utrecht | Ministerie van Justitie en Veiligheid/Dienstencentrum/Inkoopuitvoeringscentrum JenV Europees aanbesteden | ict-netwerk | taak=4 bereik=4 tijd=4 vervangtijd=3 gegevens=1 ondergrens=0 | uitvalimpact | \bmeld-? ?kamer\w*\|\bc2000\b\|\bp2000\b | SEAL 4 |
| Apparatuur en programmatuur t.b.v. aanvraagproces Reisdocumenten | Ministerie van Binnenlandse Zaken en Koninkrijksrelaties | rijk-reisdocumenten | taak=3 bereik=4 tijd=2 vervangtijd=4 gegevens=3 ondergrens=3 | zeer gevoelige gegevens met lange vervangtijd | - | SEAL 4 |
| DCMR Meldkamerapplicatie | DCMR Milieudienst Rijnmond | vei-crisis | taak=4 bereik=3 tijd=4 vervangtijd=3 gegevens=2 ondergrens=3 | uitvalimpact | \bmeld-? ?kamer\w*\|\bc2000\b\|\bp2000\b | SEAL 4 |
| Marktscan Generieke inrichting Digikoppeling adapter - King en Logius | Ministerie van Binnenlandse Zaken en Koninkrijksrelaties | rijk-logius | taak=4 bereik=4 tijd=4 vervangtijd=3 gegevens=2 ondergrens=0 | uitvalimpact | - | SEAL 4 |
| Aanbesteding randapparatuur C2000 | Politie | vei-crisis | taak=4 bereik=4 tijd=4 vervangtijd=3 gegevens=2 ondergrens=3 | uitvalimpact | \bmeld-? ?kamer\w*\|\bc2000\b\|\bp2000\b | SEAL 4 |
| 31104541: Variabel Onderhoud Sluizencomplex Terneuzen | Rijkswaterstaat Grote Projecten en Onderhoud | rijk-rws-ot | taak=4 bereik=4 tijd=4 vervangtijd=4 gegevens=1 ondergrens=0 | uitvalimpact | - | SEAL 4 |
| 31115857: het meerjarig onderhouden van de stormvloedkeringen Maeslantkering en de Hartelk | Rijkswaterstaat Grote Projecten en Onderhoud | rijk-rws-ot | taak=4 bereik=4 tijd=4 vervangtijd=4 gegevens=1 ondergrens=0 | uitvalimpact | - | SEAL 4 |
| EA Raamovereenkomst tijdelijke ICT-medewerkers t.b.v. P-Direkt (ministerie van BZK) | Ministerie van Economische Zaken, Rijksdienst voor Ondernemend Nederland (RVO) | rijk-pdirekt | taak=2 bereik=4 tijd=2 vervangtijd=3 gegevens=3 ondergrens=0 | zeer gevoelige gegevens met lange vervangtijd | - | SEAL 4 |
| Beheer Kantoorautomatisering en Technische Infrastructuur | Ministerie van Binnenlandse Zaken en Koninkrijksrelaties | rijk-rijksmail | taak=2 bereik=4 tijd=3 vervangtijd=3 gegevens=3 ondergrens=0 | zeer gevoelige gegevens met lange vervangtijd | - | SEAL 4 |
| 31120209: het verrichten van werkzaamheden op het gebied van raakvlak- en onderhoudsmanage | Rijkswaterstaat Grote Projecten en Onderhoud | rijk-rws-ot | taak=4 bereik=4 tijd=4 vervangtijd=4 gegevens=1 ondergrens=0 | uitvalimpact | - | SEAL 4 |
| GMS Beheer Meldkamer | Veiligheidsregio Kennemerland | vei-crisis | taak=4 bereik=3 tijd=4 vervangtijd=3 gegevens=2 ondergrens=3 | uitvalimpact | \bmeld-? ?kamer\w*\|\bc2000\b\|\bp2000\b | SEAL 4 |
| 31115263: het opstellen van een faalkansanalyse van de Stormvloedkering Ramspol | Rijkswaterstaat Grote Projecten en Onderhoud | rijk-rws-ot | taak=4 bereik=4 tijd=4 vervangtijd=4 gegevens=1 ondergrens=0 | uitvalimpact | \bscada\b\|\bprocesautomatisering\b\|\bgemalen\b\|\bgemaal\b\|\bsluizen\b\|\bstormvloedkering\b\|\bwaterkering\w* | SEAL 4 |
| Facilitaire dienstverlening en adviesdiensten ten behoeve van FMH, Algemene Inlichtingen-  | Ministerie van Binnenlandse Zaken en Koninkrijksrelaties | rijk-inlichtingen | taak=4 bereik=4 tijd=4 vervangtijd=4 gegevens=4 ondergrens=3 | uitvalimpact; gegevens | - | SEAL 4 |
| Meldkamersysteem Gebouw Atlas | Technische Universiteit Eindhoven | vei-crisis | taak=4 bereik=3 tijd=4 vervangtijd=3 gegevens=2 ondergrens=3 | uitvalimpact | \bmeld-? ?kamer\w*\|\bc2000\b\|\bp2000\b | SEAL 4 |
| Integratie meldkamerprocessen t.b.v. realisatie nieuwe meldkamer | Radboud universitair medisch centrum | vei-crisis | taak=4 bereik=3 tijd=4 vervangtijd=3 gegevens=2 ondergrens=3 | uitvalimpact | \bmeld-? ?kamer\w*\|\bc2000\b\|\bp2000\b | SEAL 4 |
| EA Raamovereenkomst ICT-Inhuur t.b.v. Immigratie en Naturalisatiedienst, Dienst Terugkeer  | Ministerie van Economische Zaken, Rijksdienst voor Ondernemend Nederland (RVO) | rijk-vreemdelingen | taak=3 bereik=4 tijd=2 vervangtijd=3 gegevens=3 ondergrens=0 | zeer gevoelige gegevens met lange vervangtijd | - | SEAL 4 |
| Invordering Inhuur Personeel | Regionale Belasting Groep | rijk-belasting | taak=3 bereik=3 tijd=3 vervangtijd=4 gegevens=3 ondergrens=0 | zeer gevoelige gegevens met lange vervangtijd | - | SEAL 4 |
| Tetra C2000 TMO/DMO Portofoons | Nederlands Instituut Publieke Veiligheid | vei-crisis | taak=4 bereik=4 tijd=4 vervangtijd=3 gegevens=2 ondergrens=3 | uitvalimpact | \bmeld-? ?kamer\w*\|\bc2000\b\|\bp2000\b | SEAL 4 |
| Raamovereenkomst Dienstverlening Industriële Automatisering: Diensten in de IA-keten, Dien | Rijkswaterstaat Centrale Informatievoorziening | rijk-rws-ot | taak=4 bereik=4 tijd=4 vervangtijd=4 gegevens=1 ondergrens=0 | uitvalimpact | - | SEAL 4 |
| Actualisatie marktscan ‘Generieke inrichting Digikoppeling adapter’ | Ministerie van Binnenlandse Zaken en Koninkrijksrelaties | rijk-logius | taak=4 bereik=4 tijd=4 vervangtijd=3 gegevens=2 ondergrens=0 | uitvalimpact | - | SEAL 4 |
| inkoop van publiekrechtelijke invorderingsdiensten Belastingsamenwerking gemeenten en hoog | Gemeenschappelijke Regeling Belastingsamenwerking gemeenten en hoogheemraadschap Utrecht (BghU) | rijk-belasting | taak=3 bereik=3 tijd=3 vervangtijd=4 gegevens=3 ondergrens=0 | zeer gevoelige gegevens met lange vervangtijd | - | SEAL 4 |
| Salarisverwerking | Rijksuniversiteit Groningen | rijk-pdirekt | taak=2 bereik=4 tijd=2 vervangtijd=3 gegevens=3 ondergrens=0 | zeer gevoelige gegevens met lange vervangtijd | - | SEAL 4 |
| 31145299: Functiereconstructie Besturingssystemen SVKO | Rijkswaterstaat Programma's, Projecten en Onderhoud | rijk-rws-ot | taak=4 bereik=4 tijd=4 vervangtijd=4 gegevens=1 ondergrens=0 | uitvalimpact | - | SEAL 4 |
| Outsourcing Kantoorautomatisering Invest-NL | Ministerie van Financien | rijk-rijksmail | taak=2 bereik=4 tijd=3 vervangtijd=3 gegevens=3 ondergrens=0 | zeer gevoelige gegevens met lange vervangtijd | - | SEAL 4 |
| 31145697: Vervangend beslis- en besturingssysteem voor de Stormvloedkering Ramspol | Rijkswaterstaat Programma's, Projecten en Onderhoud | rijk-rws-ot | taak=4 bereik=4 tijd=4 vervangtijd=4 gegevens=1 ondergrens=0 | uitvalimpact | \bscada\b\|\bprocesautomatisering\b\|\bgemalen\b\|\bgemaal\b\|\bsluizen\b\|\bstormvloedkering\b\|\bwaterkering\w* | SEAL 4 |
| Raamovereenkomst diverse munitieartikelen (871.19.7936.01) | Commando Materieel en iT (COMMIT) | rijk-defensie | taak=4 bereik=4 tijd=4 vervangtijd=4 gegevens=4 ondergrens=3 | uitvalimpact; gegevens | - | SEAL 4 |
| Het leveren van PKIoverheid-certificaten | Ministerie van Binnenlandse Zaken en Koninkrijksrelaties | rijk-logius | taak=4 bereik=4 tijd=4 vervangtijd=3 gegevens=2 ondergrens=0 | uitvalimpact | - | SEAL 4 |
| Raamovereenkomst 76mm en 26,5mm munitie (871.19.7936.02) | Commando Materieel en iT (COMMIT) | rijk-defensie | taak=4 bereik=4 tijd=4 vervangtijd=4 gegevens=4 ondergrens=3 | uitvalimpact; gegevens | - | SEAL 4 |
| Meldkamer RID | Technische Universiteit Delft | vei-crisis | taak=4 bereik=3 tijd=4 vervangtijd=3 gegevens=2 ondergrens=3 | uitvalimpact | \bmeld-? ?kamer\w*\|\bc2000\b\|\bp2000\b | SEAL 4 |
| Patient Interactie en Entertainment-oplossing (PIE-oplossing) | Radboud universitair medisch centrum | ict-saas | taak=2 bereik=2 tijd=2 vervangtijd=3 gegevens=3 ondergrens=0 | zeer gevoelige gegevens met lange vervangtijd | \bmedisch\w*\|\bpati[eë]nt\w*\|\bcli[eë]ntdossier\w*\|\bjeugdhulp\b\|\bstrafrecht\w*\|\bepd\b\|\bzorgdossier\w*\|\bwmo-?administratie\b | SEAL 4 |
| 31144563: Meerjarig Onderhoud Stormvloedkering Ramspol | Rijkswaterstaat Programma's, Projecten en Onderhoud | rijk-rws-ot | taak=4 bereik=4 tijd=4 vervangtijd=4 gegevens=1 ondergrens=0 | uitvalimpact | \bscada\b\|\bprocesautomatisering\b\|\bgemalen\b\|\bgemaal\b\|\bsluizen\b\|\bstormvloedkering\b\|\bwaterkering\w* | SEAL 4 |
| Raamovereenkomst Inhuur ICT-professionals t.b.v. Logius, SSC-ICT en P-Direkt | Ministerie van Economische Zaken, Rijksdienst voor Ondernemend Nederland (RVO) | rijk-pdirekt | taak=2 bereik=4 tijd=2 vervangtijd=3 gegevens=3 ondergrens=0 | zeer gevoelige gegevens met lange vervangtijd | - | SEAL 4 |
| Europese aanbesteding Specifieke Biometrische Componenten (SBC’s) voor vingerafdrukken t.b | Ministerie van Justitie en Veiligheid/Dienstencentrum/Inkoopuitvoeringscentrum JenV Europees aanbesteden | rijk-reisdocumenten | taak=3 bereik=4 tijd=2 vervangtijd=4 gegevens=3 ondergrens=3 | zeer gevoelige gegevens met lange vervangtijd | - | SEAL 4 |
| 31144563: Meerjarig Onderhoud Stormvloedkering Ramspol* | Rijkswaterstaat Programma's, Projecten en Onderhoud | rijk-rws-ot | taak=4 bereik=4 tijd=4 vervangtijd=4 gegevens=1 ondergrens=0 | uitvalimpact | \bscada\b\|\bprocesautomatisering\b\|\bgemalen\b\|\bgemaal\b\|\bsluizen\b\|\bstormvloedkering\b\|\bwaterkering\w* | SEAL 4 |
| Europese aanbesteding meldkamer- en alarmdiensten. | Stichting ZAAM, Interconfessioneel Voortgezet Onderwijs | vei-crisis | taak=4 bereik=3 tijd=4 vervangtijd=3 gegevens=2 ondergrens=3 | uitvalimpact | \bmeld-? ?kamer\w*\|\bc2000\b\|\bp2000\b | SEAL 4 |
| Telecommunicatie voorziening meldkamers | Politie | vei-crisis | taak=4 bereik=4 tijd=4 vervangtijd=3 gegevens=2 ondergrens=3 | uitvalimpact | \bmeld-? ?kamer\w*\|\bc2000\b\|\bp2000\b | SEAL 4 |
| 31156813: Vervangen SCADA-bovenlaag Hollandsche IJsselkering (HIJK) | Rijkswaterstaat Programma's, Projecten en Onderhoud | rijk-rws-ot | taak=4 bereik=4 tijd=4 vervangtijd=4 gegevens=1 ondergrens=0 | uitvalimpact | \bscada\b\|\bprocesautomatisering\b\|\bgemalen\b\|\bgemaal\b\|\bsluizen\b\|\bstormvloedkering\b\|\bwaterkering\w* | SEAL 4 |
| Raamovereenkomst 76mm munitie (871.19.7936.03) | Commando Materieel en iT (COMMIT) | rijk-defensie | taak=4 bereik=4 tijd=4 vervangtijd=4 gegevens=4 ondergrens=3 | uitvalimpact; gegevens | - | SEAL 4 |
| 31151613: Raamovereenkomst leveren ballenlijnen stormvloedkeringen | Rijkswaterstaat Programma's, Projecten en Onderhoud | rijk-rws-ot | taak=4 bereik=4 tijd=4 vervangtijd=4 gegevens=1 ondergrens=0 | uitvalimpact | - | SEAL 4 |
| Raamovereenkomst Klein Kaliber Wapensystemen en Niet-wapengebonden Optronica | Commando Materieel en iT (COMMIT) | rijk-defensie | taak=4 bereik=4 tijd=4 vervangtijd=4 gegevens=4 ondergrens=3 | uitvalimpact; gegevens | - | SEAL 4 |
| Diverse Tolkdiensten voor Centraal Orgaan opvang asielzoekers en Dienst Terugkeer en Vertr | Ministerie van Justitie en Veiligheid/Dienstencentrum/Inkoopuitvoeringscentrum JenV Europees aanbesteden | rijk-vreemdelingen | taak=3 bereik=4 tijd=2 vervangtijd=3 gegevens=3 ondergrens=0 | zeer gevoelige gegevens met lange vervangtijd | - | SEAL 4 |
| EA Tolkdiensten live en op afstand ten behoeve van de Immigratie- en Naturalisatiedienst | Ministerie van Justitie en Veiligheid/Dienstencentrum/Inkoopuitvoeringscentrum JenV Europees aanbesteden | rijk-vreemdelingen | taak=3 bereik=4 tijd=2 vervangtijd=3 gegevens=3 ondergrens=0 | zeer gevoelige gegevens met lange vervangtijd | - | SEAL 4 |
| EA Belastingsysteem | Regionale Belasting Groep | rijk-belasting | taak=3 bereik=3 tijd=3 vervangtijd=4 gegevens=3 ondergrens=0 | zeer gevoelige gegevens met lange vervangtijd | - | SEAL 4 |
| Rekening Courant Justitiabelen | Inkoop Uitvoeringscentrum Dienst Justitiële Inrichtingen (IUC DJI) | rijk-justitie | taak=3 bereik=4 tijd=3 vervangtijd=3 gegevens=3 ondergrens=3 | zeer gevoelige gegevens met lange vervangtijd | - | SEAL 4 |
| C2000 SCL | Schiphol Nederland BV | vei-crisis | taak=4 bereik=3 tijd=4 vervangtijd=3 gegevens=2 ondergrens=3 | uitvalimpact | \bmeld-? ?kamer\w*\|\bc2000\b\|\bp2000\b | SEAL 4 |
| BZ EA Internationaal HR-systeem en verbetering HR landschap | Ministerie van Buitenlandse Zaken | rijk-pdirekt | taak=2 bereik=4 tijd=2 vervangtijd=3 gegevens=3 ondergrens=0 | zeer gevoelige gegevens met lange vervangtijd | - | SEAL 4 |
| Advies Keuzetraject Omzetbelasting | Belastingdienst, IUC Belastingdienst | rijk-belasting | taak=3 bereik=4 tijd=3 vervangtijd=4 gegevens=3 ondergrens=0 | zeer gevoelige gegevens met lange vervangtijd | - | SEAL 4 |
| Belastingapplicatie(s) | Belastingsamenwerking voor Gemeenten en Waterschappen (BsGW) | rijk-belasting | taak=3 bereik=3 tijd=3 vervangtijd=4 gegevens=3 ondergrens=0 | zeer gevoelige gegevens met lange vervangtijd | - | SEAL 4 |
| EA Tolkdienstverlening ten behoeve van de Immigratie- en Naturalisatiedienst | Ministerie van Justitie en Veiligheid | rijk-vreemdelingen | taak=3 bereik=4 tijd=2 vervangtijd=3 gegevens=3 ondergrens=0 | zeer gevoelige gegevens met lange vervangtijd | - | SEAL 4 |
| 31152631: realiseren vervanging besturingssysteem Hartelkering en lokomobiel  Maeslantkeri | Rijkswaterstaat Programma's, Projecten en Onderhoud | rijk-rws-ot | taak=4 bereik=4 tijd=4 vervangtijd=4 gegevens=1 ondergrens=0 | uitvalimpact | - | SEAL 4 |
| Raamovereenkomst Dienstverlening Industriële Automatisering: Diensten in de IA-keten, Dien | Rijkswaterstaat Centrale Informatievoorziening | rijk-rws-ot | taak=4 bereik=4 tijd=4 vervangtijd=4 gegevens=1 ondergrens=0 | uitvalimpact | - | SEAL 4 |
| Niet-Openbare EA Halffabricaat Kentekencard en Rijbewijskaart Dienst Wegverkeer (RDW) / Re | RDW | rijk-reisdocumenten | taak=3 bereik=4 tijd=2 vervangtijd=4 gegevens=3 ondergrens=3 | zeer gevoelige gegevens met lange vervangtijd | - | SEAL 4 |
| EA Tolkdienstverlening Regulier verblijf en Nederlanderschap en Dienstverlenen ten behoeve | Ministerie van Justitie en Veiligheid | rijk-vreemdelingen | taak=3 bereik=4 tijd=2 vervangtijd=3 gegevens=3 ondergrens=0 | zeer gevoelige gegevens met lange vervangtijd | - | SEAL 4 |
| MINBZK - EA Toetsingsprocedures Bureau Forum Standaardisatie | Ministerie van Binnenlandse Zaken en Koninkrijksrelaties | rijk-logius | taak=4 bereik=4 tijd=4 vervangtijd=3 gegevens=2 ondergrens=0 | uitvalimpact | - | SEAL 4 |

## 20 willekeurige rijen (random.seed(1), uit alle tenders)

| titel | organisatie | soort | factoren | bepalend | signaalwoord | uitkomst |
|---|---|---|---|---|---|---|
| Transitie, applicatiebeheer en applicatieontwikkeling Document Management Portfolio | IUC-Noord | ict-beheer | taak=2 bereik=4 tijd=2 vervangtijd=2 gegevens=2 ondergrens=0 | uitvalimpact; gegevens | - | SEAL 2 |
| Moderniseren, leveren, onderhouden en beheren van cameratoezichtsystemen | Gemeente Emmen | vei-camera | taak=2 bereik=2 tijd=2 vervangtijd=2 gegevens=3 ondergrens=3 | gegevens | - | SEAL 3 |
| 1-D-0019561-25 Het vervaardigen en leveren van 360⁰ panoramafoto’s en LiDaR data | Gemeente Rotterdam | ict-gis | taak=1 bereik=2 tijd=1 vervangtijd=1 gegevens=0 ondergrens=0 | uitvalimpact | - | SEAL 1 |
| Software voor Veilig online Digitaal Onderzoek (VODO) | Gemeente Rotterdam | ict-iam | taak=3 bereik=2 tijd=3 vervangtijd=3 gegevens=2 ondergrens=0 | uitvalimpact | - | SEAL 3 |
| Bestuurlijke besluitvormings- en raadsinformatiesysteem | Gemeente Purmerend | ict-saas | taak=2 bereik=2 tijd=2 vervangtijd=3 gegevens=2 ondergrens=0 | uitvalimpact; gegevens | - | SEAL 2 |
| Post en Pakketdiensten ten behoeve van Avans Hogeschool | Avans Hogeschool te Tilburg | fac-print | taak=1 bereik=2 tijd=1 vervangtijd=1 gegevens=2 ondergrens=0 | gegevens | - | SEAL 2 |
| MFP's en losse printers | Vitens N.V. | fac-print | taak=1 bereik=2 tijd=1 vervangtijd=1 gegevens=2 ondergrens=0 | gegevens | - | SEAL 2 |
| WAN en Internet | N.V. PWN Waterleidingbedrijf Noord-Holland | ict-netwerk | taak=3 bereik=2 tijd=3 vervangtijd=3 gegevens=1 ondergrens=0 | uitvalimpact | - | SEAL 3 |
| CNS Ede - EA - ICT Hardware | Stichting voor Christelijk Nationaal Schoolonderwijs Ede e.o. | ict-werkplek | taak=2 bereik=4 tijd=2 vervangtijd=2 gegevens=1 ondergrens=0 | uitvalimpact | - | SEAL 2 |
| Software Engineering Services in C# | Nederlandse Organisatie voor toegepast-natuurwetenschappelijk onderzoek TNO | inh-ict | taak=1 bereik=4 tijd=0 vervangtijd=0 gegevens=2 ondergrens=0 | gegevens | - | SEAL 2 |
| DAS ICT Hardware - Tablets | LOGOS, Stichting voor Protestants Christelijk Onderwijs | ict-werkplek | taak=2 bereik=2 tijd=2 vervangtijd=2 gegevens=1 ondergrens=0 | uitvalimpact | - | SEAL 2 |
| DAS ICT Hardware - Touchscreens | Stichting Cambium | ict-werkplek | taak=2 bereik=2 tijd=2 vervangtijd=2 gegevens=1 ondergrens=0 | uitvalimpact | - | SEAL 2 |
| Vernieuwing datacentrum en uitwijklocatie (IaaS) | Gemeente Terneuzen | ict-datacenter | taak=3 bereik=2 tijd=4 vervangtijd=4 gegevens=2 ondergrens=0 | uitvalimpact | - | SEAL 3 |
| Hardware redundante Onderwijs Community Cloud Kennisnet | Stichting Kennisnet | ict-werkplek | taak=2 bereik=2 tijd=2 vervangtijd=2 gegevens=1 ondergrens=0 | uitvalimpact | - | SEAL 2 |
| DAS Chromebooks | Vereniging voor Primair Christelijk Onderwijs Hoogeveen (PricoH) | ict-werkplek | taak=2 bereik=2 tijd=2 vervangtijd=2 gegevens=1 ondergrens=0 | uitvalimpact | - | SEAL 2 |
| Openbare aanbesteding reprodienstverlening | Regionale Scholengemeenschap Het Rhedens voor Lyceum Havo Mavo Vbo | fac-print | taak=1 bereik=3 tijd=1 vervangtijd=1 gegevens=2 ondergrens=0 | gegevens | - | SEAL 2 |
| Aanbesteding ICT netwerkbeheeer en werkplekomgeving | Delta, stichting voor Katholiek en Protestants-Christelijk primair onderwijs | ict-netwerk | taak=3 bereik=2 tijd=3 vervangtijd=3 gegevens=1 ondergrens=0 | uitvalimpact | - | SEAL 3 |
| Luchtfoto's 2022 e.v. Oost-Brabant | Bizob | ict-gis | taak=1 bereik=2 tijd=1 vervangtijd=1 gegevens=0 ondergrens=0 | uitvalimpact | - | SEAL 1 |
| EA_Contact Center Oplossing_2017_GR GBLT | GBLT | ict-contact | taak=2 bereik=2 tijd=3 vervangtijd=2 gegevens=2 ondergrens=0 | uitvalimpact; gegevens | - | SEAL 2 |
| Europese aanbesteding Hardware en Serverruimte | Zorginstituut Nederland | ict-werkplek | taak=2 bereik=2 tijd=2 vervangtijd=2 gegevens=1 ondergrens=0 | uitvalimpact | - | SEAL 2 |
