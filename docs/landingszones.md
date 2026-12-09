# Landingszones per SVB-profiel (bonus C5)

Gegenereerd met `node systeem/scripts/landingszones-overzicht.mjs`; niet met de hand bewerken.

Landing zone: de set van gestandaardiseerde inrichting en controls binnen een landingsplaats (identity & access, netwerksegmentatie, logging, monitoring, policies, baselinebeveiliging). Bron: ATLAS v0.7, begrippenlijst.

Per landingszone toetst het systeem drie pijlers, met regels die elk naar een criterium in de openbare SVB-checklists (concept v0.4) wijzen:

- **Toestaan**: mag de data daar staan (locatie, rechtsmacht, zeggenschap).
- **Landen**: kan de landing zone de workload technisch dragen (sleutels, control plane).
- **Leveren**: kan de leverancier het bewijs en de exit leveren (export, audit).

Deze indeling in drie pijlers is onze werkindeling en moet nog met de SVB worden afgestemd. Profielen stapelen: B bevat A, C bevat A en B. Indicatief geldt A ~ SEAL-2, B ~ SEAL-3, C ~ SEAL-4 (SVB). Geen LLM, geen weging: de uitkomst volgt uit de regels hieronder.

## Overzicht

| Zone | Soort | Hoogste profiel | A (SEAL-2) T/L/L | B (SEAL-3) T/L/L | C (SEAL-4) T/L/L |
|---|---|---|---|---|---|
| LZ-01 | Eigen datacenter, eigen beheer | **C** | ja / ja / ja | ja / ja / ja | ja / ja / ja |
| LZ-02 | Gedeeld overheidsdatacenter of samenwerkingsverband van overheden | **C** | ja / ja / ja | ja / ja / ja | ja / ja / ja |
| LZ-03 | Europese cloudaanbieder met erkende kwalificatie tegen rechtsmacht buiten de EU (zoals SecNumCloud 3.2) | **C** | ja / ja / ja | ja / ja / ja | ja / ja / ja |
| LZ-04 | Europese cloudaanbieder zonder zo'n kwalificatie | **B** | ja / ja / ja | ja / ja / ja | uitz. / nee / ja |
| LZ-05 | Niet-Europese hyperscaler, aparte Europese entiteit met EU-beheer en EU-control plane | **B** | ja / ja / ja | ja / ja / ja | nee / nee / ja |
| LZ-06 | Niet-Europese hyperscaler, standaard EU-regio | **A** | ja / ja / ja | nee / nee / ja | nee / nee / ja |
| LZ-07 | SaaS met opslag of verwerking buiten de EER | **geen** | nee / nee / nee | nee / nee / nee | nee / nee / nee |

T/L/L = Toestaan / Landen / Leveren. "uitz." = alleen met bestuurlijk uitzonderingsbesluit en geaccepteerd restrisico.

## Waarom een zone een profiel niet haalt

- **LZ-04** haalt profiel C niet: toestaan: immuniteit voor rechtsmacht buiten de EU is niet geverifieerd; profiel C alleen met uitzonderingsbesluit (C J.1); landen: sleutels staan niet buiten het platform van de leverancier (C D2.1).
- **LZ-05** haalt profiel C niet: toestaan: moedermaatschappij buiten de EU: knock-out voor profiel C (C J.2 (knock-out)); toestaan: immuniteit voor rechtsmacht buiten de EU is niet geverifieerd; profiel C alleen met uitzonderingsbesluit (C J.1); landen: sleutels staan niet buiten het platform van de leverancier (C D2.1).
- **LZ-06** haalt profiel B niet: toestaan: beheer of support op afstand van buiten de EER (B D1.3); toestaan: een overheid buiten de EU kan toegang afdwingen; maatregelen alleen volstaan niet (mitigatieplafond) (B J.2 (voorvraag)); landen: opdrachtgever heeft geen primaire zeggenschap over de sleutels (B D2.1); landen: control plane staat onder regie buiten de EU (B O1.3).
- **LZ-07** haalt profiel A niet: toestaan: data staan of worden verwerkt buiten de EER (A D1.1); landen: alleen de leverancier beheert de sleutels (A D2.3); leveren: volledige export is niet contractueel geborgd (A D5.1); leveren: geen auditrecht (A O3.3).

## Regels

| Profiel | Pijler | Criterium (SVB-checklist) | Eis |
|---|---|---|---|
| A | toestaan | A D1.1 | Opslag en verwerking, ook back-ups, binnen de EU/EER |
| A | landen | A D2.3 | Klantbeheerde sleutels zijn beschikbaar |
| A | leveren | A D5.1 | Contractueel recht op export van alle data en metadata bij beëindiging |
| A | leveren | A O3.3 | Recht op eigen onderzoek en externe audit |
| B | toestaan | B D1.3 | Beheer en onderhoud binnen de EER |
| B | toestaan | B J.2 (voorvraag) | Geen mitigatieplafond door rechtsmacht buiten de EU/EER |
| B | landen | B D2.1 | Primaire zeggenschap over sleutels bij de opdrachtgever, geen override van de leverancier |
| B | landen | B O1.3 | Security operations en control plane onder regie van opdrachtgever of EU |
| C | toestaan | C J.2 (knock-out) | Leverancier en uiteindelijke moeder gevestigd in EU/EER/EFTA, geen beslissende controle van buiten Europa |
| C | toestaan | C J.1 | Geen kritieke afhankelijkheid onder rechtsmacht buiten de EU |
| C | landen | C D2.1 | Exclusieve sleutelzeggenschap, sleutels buiten het platform van de leverancier |

## Let op

- De eigenschappen per soort zijn typische aannames, geen oordeel over een bepaald product. Voor een concreet aanbod vult de ambtenaar de eigenschappen in op basis van bewijs en toetst met `node systeem/scripts/landingszones-overzicht.mjs eigen-zone.json`.
- Het alternatieve landingspad (T4) en de exitstrategie (T1) hangen af van de opdracht, niet van de zone; die toetst de eisenset per opdracht.
- Bronnen: SVB-checklists profiel A/B/C en ATLAS v0.7 (begrippenlijst), openbaar in govtechnl/onegov3-inkooptafel, `resources/svb/`. Concept, geen vastgesteld beleid. Geen juridisch advies.
