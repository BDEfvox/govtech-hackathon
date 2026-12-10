# Status van de mazen uit de redteam-bronbestanden

> **Historisch.** Stand 9 december 2026. Paden en aantallen kunnen verouderd zijn: `generator/data.py` en `markt.py` bestaan niet meer. De mazentest staat nu in [contracten/regels/test_mazen.py](../contracten/regels/test_mazen.py).

Concept, niet door een jurist getoetst. Gemaakt na de herschrijving van de contractteksten (generator/data.py, tenders.py, markt.py) en de selectieregels (regels/selectie.yaml).

Statussen: **gedicht** (artikel-id, regel of toets noemt de oplossing), **deels** (gedekt, maar met een benoemde rest), **bewust niet** (reden erbij), **open** (nog te doen, met voorstel).

Eenheid per bronbestand: eisen.md per kop (eis-id, SEL-, N-, Gat-nummer), contracten-A.md per M-nummer, contracten-B.md per nummer uit de tabel, casussen.md per casus en rij. Statussen zijn beoordeeld op de tekst in contracten/regels/eisen.yaml (grep op ids en op de nieuwe teksten). Wat de formule betreft (seal-formule/) is niets beoordeeld.

## eisen.md

| maas | status | waar of waarom |
|---|---|---|
| Top 1 selectie: scope en omvang laten kern vervallen | gedicht | `R-KERN`, `R-SCOPE-FEITELIJK`, `R-OMVANG-GEVOELIG` (regels/selectie.yaml); kern-eisen vallen alleen op niveau af |
| Top 2 Leverancier is alleen de EU-BV | gedicht | `begrippen` (Leverancier = groep, moeder, Onderaannemer), `antiomzeiling` |
| Top 3 sleutels in HSM van leverancier of moeder | gedicht | `versleuteling-2`, `versleuteling-3`, `ict-sleutels-hsm`, `toegang` |
| Top 4 bevelen: voor zover de wet toelaat | gedicht | `verzoeken`, `meldplichten`, `conflict-van-recht`, `buitenlandse-bevelen` |
| Top 5 ongedefinieerde begrippen en telemetrie/updates | gedicht | `begrippen`, `telemetrie`, `ict-telemetrie-uitgaand`, `opschortingsmiddel` |
| SEL-1 scope laat soevereiniteitskern vervallen | gedicht | `R-KERN`, `R-SCOPE-FEITELIJK` (geen toegang alleen met bevestiging) |
| SEL-2 datasoort openbaar of geen persoonsgegevens | gedicht | `R-DATASOORT-STANDAARD`; `begrippen` (Gegevens omvat telemetrie, logs, metagegevens) |
| SEL-3 omvang: opknippen onder 20 applicaties | gedicht | `R-OMVANG-GEVOELIG`; `antiomzeiling` lid splitsing telt samen |
| SEL-4 laagste classificatie kiezen | deels | `voorwerp` lid hoger niveau, `rangorde` (hoogste niveau geldt); niveaubepaling zelf valt onder de formule (seal-formule/, buiten deze opdracht) |
| SEL-5 tendersoort, wettelijk-altijd, voorwaarden | deels | `R-KERN`, `R-VOORWAARDE` (schriftelijke motivering); beslislog in aanbestedingsdossier is geen regel in selectie.yaml |
| locatie-1 | gedicht | `locatie-1`, `begrippen` (Verwerking, Toegang, Locatie), `antiomzeiling` |
| locatie-2 | gedicht | `locatie-2`, `toegang`, `logboek`, `ict-noodtoegang-support` |
| locatie-4 | gedicht | `locatie-4`, `ict-telemetrie-uitgaand`, `ict-technische-zelfstandigheid` (control plane) |
| versleuteling-1 | gedicht | `versleuteling-1` |
| versleuteling-2 | gedicht | `versleuteling-2` |
| versleuteling-3 | gedicht | `versleuteling-3`, `ict-sleutels-hsm` |
| buitenlandse-bevelen lid 4 sleutels | gedicht | `buitenlandse-bevelen` (lid 4 nu op elk niveau, herschreven in markt.py), `versleuteling-2` |
| verzoeken | gedicht | `verzoeken`, `meldplichten` |
| jurisdictie-2 | gedicht | `jurisdictie-2` |
| jurisdictie-3 | gedicht | `jurisdictie-3`, `begrippen` |
| zeggenschap | gedicht | `zeggenschap`, `overdracht`, `begrippen` (Zeggenschap) |
| europese-jurisdictie-uitsluiting | open | tekst ongewijzigd (markt.py); uitsluiting is aanbestedingsrechtelijk kwetsbaar. Voorstel: bewijs via `bewijs`, motivering met proportionaliteit door jurist toetsen |
| sanctiebestendigheid | gedicht | `sanctiebestendigheid` (nu voortzetten EN overgangsperiode, geen overmacht), `ict-geen-uitschakeling`, `opschortingsmiddel`, `sancties` |
| beeindiging-2 | gedicht | `beeindiging-2`, `sancties` |
| personeel | gedicht | `personeel`, `ict-noodtoegang-support` |
| rijk-wiv | deels | `rijk-wiv` herschreven (groep, sancties, bewijs); nationaliteitseis blijft aanbestedingsrechtelijk risico: jurist |
| rijk-vir-bi | gedicht | `rijk-vir-bi` |
| beveiliging-vog | gedicht | `beveiliging-vog` |
| soc-beroepsgeheim | gedicht | `soc-beroepsgeheim` |
| subverwerkers-1 | gedicht | `subverwerkers-1`, `kettingbeding` |
| subverwerkers-2 | gedicht | `subverwerkers-2`, `kettingbeding` |
| ict-subverwerkers | gedicht | `ict-subverwerkers`, `kettingbeding` |
| keten-3 | gedicht | `keten-3`, `begrippen` (Kritieke Afhankelijkheid) |
| keten-4 | gedicht | `keten-4` |
| ketenafhankelijkheid-laag | deels | bewijsregel toegevoegd; artikel noemt nog drie lagen (markt.py). Voorstel: verwijs naar `keten-3`/`begrippen` voor alle afhankelijkheden |
| combinatievorming | deels | `kettingbeding`, `antiomzeiling` dekken onderaannemers en constructies; artikel zelf ongewijzigd |
| percelen-datacompartiment | deels | `antiomzeiling` (percelen tellen samen); artikel zelf ongewijzigd |
| audit-1 | gedicht | `audit-1` |
| audit-2 | gedicht | `audit-2`, `bewijs`, `logboek` |
| audit-4 | gedicht | `audit-4` |
| beveiliging-1 | gedicht | `beveiliging-1` (certificaat bewijst alleen de reikwijdte, `bewijs`) |
| G-1 logging | gedicht | `logboek`, `ict-toegangslogging` |
| incidenten | gedicht | `incidenten`, `meldplichten`, `toegang` (niet-goedgekeurde toegang is incident) |
| ict-soc-meldplicht | gedicht | `ict-soc-meldplicht`, `meldplichten` |
| soc-vervoer-chauffeur (meldplicht) | gedicht | `soc-vervoer-chauffeur` |
| dataoverdracht | gedicht | `dataoverdracht`, `ict-exit-data-act` |
| ict-exit-data-act | gedicht | `ict-exit-data-act` |
| exitplan-1 / exitplan-3 / bijlage-f | gedicht | `exitplan-1`, `exitplan-3`, `bijlage-f`, `ict-step-in` |
| exit-portabiliteit | gedicht | `exit-portabiliteit` (nu Europees alternatief EN uitgewerkt exitpad) |
| vernietiging | gedicht | `vernietiging` |
| backup | gedicht | `backup` |
| ict-escrow | gedicht | `ict-escrow` |
| soc-continuiteit-zorg, soc-bewaartermijn-dossier | gedicht | `soc-continuiteit-zorg`, `soc-bewaartermijn-dossier` |
| doelbinding | gedicht | `doelbinding`, `telemetrie`, `begrippen` |
| ict-ai-geen-training | gedicht | `ict-ai-geen-training`, `ict-modelhosting-eu` |
| ict-leverancier-supply | gedicht | `ict-leverancier-supply`, `ict-geen-uitschakeling`, `ict-product-einde-ondersteuning` |
| ict-pentest-kader | gedicht | `ict-pentest-kader` |
| voorwaarden en rangorde | gedicht | `rangorde` (lid 3 en 4: productvoorwaarden nooit van toepassing), `voorwaarden` |
| geheimhouding | gedicht | `geheimhouding`, `sancties` |
| verwerkersrelatie en bijlage-b | gedicht | `verwerkersrelatie`, `rangorde` lid 2, `bijlage-b` |
| beveiliging-0, helpdesk, beschikbaarheid | gedicht | `helpdesk` (locatie, noodtoegang), `beschikbaarheid` |
| crisis-24-7 | gedicht | `crisis-24-7` |
| basisregistratie-bsn | gedicht | `basisregistratie-bsn` |
| diplomatiek-onschendbaar | gedicht | `diplomatiek-onschendbaar` |
| rijk-exportcontrole | gedicht | `rijk-exportcontrole` |
| overige sector-eisen (rijk-geheimhouding-belasting, cam-gemeentewet, suwinet-toegang, ws-waterkering-gegevens, ws-ot-beveiliging, parkeren-kenteken, politiegegevens-verwerker, soc-rechtmatigheid, accountant-controle) | gedicht | alle herschreven met groep, sancties en bewijs |
| marktconsultatie | bewust niet | procedurele eis vooraf aan de aanbesteding; werking na gunning niet nodig (contracten-A M34: laag). Ongewijzigd |
| groeipad-seal | deels | boete en ontbinding staan er; startniveau is niet genormeerd en artikel is niet herschreven. Voorstel: laat hoger niveau gelden vanaf start voor kern-eisen |
| gunning-soevereiniteit | deels | `rangorde` lid 5 (gescoorde toezeggingen bindend); SOV-1..8 versus bijlage E SOV-1..5 niet gelijkgetrokken |
| bewijs-actueel | gedicht | `bewijs-actueel` (voorwaardelijk bewijs met einddatum), `bewijs` |
| dpf-onafhankelijk | gedicht | `dpf-onafhankelijk` (nu doorgifte en Toegang buiten de EU verboden, ook op DPF of SCC) |
| N-1 logging van Toegang | gedicht | `logboek`, `ict-toegangslogging` |
| N-2 telemetrie en servicegegevens | gedicht | `telemetrie`, `ict-telemetrie-uitgaand` |
| N-3 definities | gedicht | `begrippen` |
| N-4 noodtoegang en support | gedicht | `ict-noodtoegang-support`, `helpdesk` |
| N-5 updates en kill switch | gedicht | `opschortingsmiddel`, `ict-geen-uitschakeling` |
| N-6 redelijke inspanning, voor zover de wet toelaat | gedicht | `conflict-van-recht`, toets (b) in `contracten/regels/test_mazen.py` |
| N-7 bestuurdersverklaring en warrant canary | gedicht | `meldplichten` lid 2 (periodieke verklaring, uitblijven telt als melding), `bewijs` |
| N-8 boete- en sanctiestelsel | gedicht | `sancties` |
| N-9 vrijwaring en verzekering | gedicht | `verzoeken`, `sancties` (vrijwaring), `aansprakelijkheid` (verzekering) |
| N-10 hergebruik en afgeleide gegevens | gedicht | `begrippen`, `doelbinding` |
| N-11 overmacht en niet-EU-overheidsmaatregelen | gedicht | `conflict-van-recht`, `sancties`, `kettingbeding` |
| N-12 rechtsopvolging en cessie | gedicht | `overdracht`, `zeggenschap` |
| N-13 kennis en ML van derden | deels | `doelbinding` (geen kennisdeling buiten EU), `ict-modelhosting-eu`; geen aparte eis voor ML-kennis bij supportpersoneel |
| N-14 medewerking aan EU/NL-overheid bij calamiteit | open | geen artikel. Voorstel: lid in `crisis-24-7` of `meldplichten`: Leverancier werkt mee aan bevel van een Nederlandse of Europese autoriteit binnen [x] uur |
| N-15 verbod EU-label zonder werkelijke scheiding | deels | `antiomzeiling` (inhoud boven vorm); geen verbod op reclame of naamgeving |
| N-16 bewijs via technische attestatie | gedicht | `bewijs` (technisch bewijs, attestatie) |
| N-17 klokkenluiders en weigering illegale instructies | gedicht | `personeel` laatste lid, `meldplichten` lid 4 |
| B DEFINITIES | gedicht | `begrippen` |
| B S1 scopekeuze | gedicht | `R-KERN`, `R-SCOPE-FEITELIJK` |
| B S2 gemengde scope en opdrachtsplitsing | gedicht | `R-OMVANG-GEVOELIG`, `antiomzeiling` |
| B S3 omvang | gedicht | `R-OMVANG-GEVOELIG` |
| B S4 datasoort | gedicht | `R-DATASOORT-STANDAARD` |
| B S5 niveauverschillen | bewust niet | verschillen per niveau zijn bedoeld (proportionaliteit Aw 1.10); kern-eisen vallen alleen op niveau af |
| B S6 wettelijk-altijd en tendersoort | bewust niet | wettelijke grondslag is aan tendersoort en niveau gebonden; kern-eisen blijven via `R-KERN` |
| B S7 voorwaardecodes | gedicht | `R-VOORWAARDE` (nee telt alleen met schriftelijke motivering) |
| B voorwerp | gedicht | zie Deel A en N-regels; de herschreven artikelen in eisen.yaml dekken dit (generator/data.py, tenders.py, markt.py) |
| B rangorde | gedicht | zie Deel A en N-regels; de herschreven artikelen in eisen.yaml dekken dit (generator/data.py, tenders.py, markt.py) |
| B voorwaarden (Toepasselijke voorwaarden) | gedicht | zie Deel A en N-regels; de herschreven artikelen in eisen.yaml dekken dit (generator/data.py, tenders.py, markt.py) |
| B geen-persoonsgegevens | gedicht | zie Deel A en N-regels; de herschreven artikelen in eisen.yaml dekken dit (generator/data.py, tenders.py, markt.py) |
| B verwerkersrelatie | gedicht | zie Deel A en N-regels; de herschreven artikelen in eisen.yaml dekken dit (generator/data.py, tenders.py, markt.py) |
| B doelbinding | gedicht | zie Deel A en N-regels; de herschreven artikelen in eisen.yaml dekken dit (generator/data.py, tenders.py, markt.py) |
| B geheimhouding | gedicht | zie Deel A en N-regels; de herschreven artikelen in eisen.yaml dekken dit (generator/data.py, tenders.py, markt.py) |
| B beveiliging-1 | gedicht | zie Deel A en N-regels; de herschreven artikelen in eisen.yaml dekken dit (generator/data.py, tenders.py, markt.py) |
| B incidenten + ict-soc-meldplicht | gedicht | zie Deel A en N-regels; de herschreven artikelen in eisen.yaml dekken dit (generator/data.py, tenders.py, markt.py) |
| B backup + ict-beschikbaarheid + beschikbaarheid + crisis-24-7 | gedicht | zie Deel A en N-regels; de herschreven artikelen in eisen.yaml dekken dit (generator/data.py, tenders.py, markt.py) |
| B dataoverdracht | gedicht | zie Deel A en N-regels; de herschreven artikelen in eisen.yaml dekken dit (generator/data.py, tenders.py, markt.py) |
| B vernietiging | gedicht | zie Deel A en N-regels; de herschreven artikelen in eisen.yaml dekken dit (generator/data.py, tenders.py, markt.py) |
| B aansprakelijkheid | gedicht | zie Deel A en N-regels; de herschreven artikelen in eisen.yaml dekken dit (generator/data.py, tenders.py, markt.py) |
| B ict-exit-data-act | gedicht | zie Deel A en N-regels; de herschreven artikelen in eisen.yaml dekken dit (generator/data.py, tenders.py, markt.py) |
| B ict-escrow | gedicht | zie Deel A en N-regels; de herschreven artikelen in eisen.yaml dekken dit (generator/data.py, tenders.py, markt.py) |
| B ict-ai-geen-training | gedicht | zie Deel A en N-regels; de herschreven artikelen in eisen.yaml dekken dit (generator/data.py, tenders.py, markt.py) |
| B ict-leverancier-supply | gedicht | zie Deel A en N-regels; de herschreven artikelen in eisen.yaml dekken dit (generator/data.py, tenders.py, markt.py) |
| B sanctiebestendigheid | gedicht | zie Deel A en N-regels; de herschreven artikelen in eisen.yaml dekken dit (generator/data.py, tenders.py, markt.py) |
| B buitenlandse-bevelen | gedicht | zie Deel A en N-regels; de herschreven artikelen in eisen.yaml dekken dit (generator/data.py, tenders.py, markt.py) |
| B exit-portabiliteit | gedicht | zie Deel A en N-regels; de herschreven artikelen in eisen.yaml dekken dit (generator/data.py, tenders.py, markt.py) |
| B dpf-onafhankelijk | gedicht | zie Deel A en N-regels; de herschreven artikelen in eisen.yaml dekken dit (generator/data.py, tenders.py, markt.py) |
| B bewijs-actueel | gedicht | zie Deel A en N-regels; de herschreven artikelen in eisen.yaml dekken dit (generator/data.py, tenders.py, markt.py) |
| B bijlage-b | gedicht | zie Deel A en N-regels; de herschreven artikelen in eisen.yaml dekken dit (generator/data.py, tenders.py, markt.py) |
| B bijlage-d | gedicht | zie Deel A en N-regels; de herschreven artikelen in eisen.yaml dekken dit (generator/data.py, tenders.py, markt.py) |
| B bijlage-e | gedicht | zie Deel A en N-regels; de herschreven artikelen in eisen.yaml dekken dit (generator/data.py, tenders.py, markt.py) |
| B soc-continuiteit-zorg, soc-bewaartermijn-dossier | gedicht | zie Deel A en N-regels; de herschreven artikelen in eisen.yaml dekken dit (generator/data.py, tenders.py, markt.py) |
| B ict-pentest-kader | gedicht | zie Deel A en N-regels; de herschreven artikelen in eisen.yaml dekken dit (generator/data.py, tenders.py, markt.py) |
| B accountant-controle | gedicht | zie Deel A en N-regels; de herschreven artikelen in eisen.yaml dekken dit (generator/data.py, tenders.py, markt.py) |
| B locatie-1 | gedicht | zie Deel A (zelfde artikel-id, herschreven) |
| B locatie-2 | gedicht | zie Deel A (zelfde artikel-id, herschreven) |
| B locatie-4 | gedicht | zie Deel A (zelfde artikel-id, herschreven) |
| B versleuteling-1 | gedicht | zie Deel A (zelfde artikel-id, herschreven) |
| B versleuteling-2 | gedicht | zie Deel A (zelfde artikel-id, herschreven) |
| B versleuteling-3 | gedicht | zie Deel A (zelfde artikel-id, herschreven) |
| B personeel | gedicht | zie Deel A (zelfde artikel-id, herschreven) |
| B audit-1, audit-2, audit-4 | gedicht | zie Deel A (zelfde artikel-id, herschreven) |
| B verzoeken | gedicht | zie Deel A (zelfde artikel-id, herschreven) |
| B jurisdictie-2 | gedicht | zie Deel A (zelfde artikel-id, herschreven) |
| B jurisdictie-3 | gedicht | zie Deel A (zelfde artikel-id, herschreven) |
| B zeggenschap | gedicht | zie Deel A (zelfde artikel-id, herschreven) |
| B subverwerkers-1 / subverwerkers-2 / ict-subverwerkers | gedicht | zie Deel A (zelfde artikel-id, herschreven) |
| B keten-3 | gedicht | zie Deel A (zelfde artikel-id, herschreven) |
| B keten-4 | gedicht | zie Deel A (zelfde artikel-id, herschreven) |
| B exitplan-1 / exitplan-3 + bijlage-f | gedicht | zie Deel A (zelfde artikel-id, herschreven) |
| B beeindiging-2 | gedicht | zie Deel A (zelfde artikel-id, herschreven) |
| B ketenafhankelijkheid-laag | deels | zie Deel A |
| B combinatievorming | deels | zie Deel A |
| B percelen-datacompartiment | deels | zie Deel A |
| B marktconsultatie | bewust niet | zie Deel A |
| B groeipad-seal | deels | zie Deel A |
| B gunning-soevereiniteit | deels | zie Deel A |
| B europese-jurisdictie-uitsluiting | open | zie Deel A |
| B rijk-wiv | deels | zie Deel A |
| B rijk-vir-bi | gedicht | artikel herschreven met groep, sancties en bewijs |
| B diplomatiek-onschendbaar | gedicht | artikel herschreven met groep, sancties en bewijs |
| B rijk-exportcontrole (niveau 2, 3, 4) | gedicht | artikel herschreven met groep, sancties en bewijs |
| B basisregistratie-bsn (niveau 2-4) | gedicht | artikel herschreven met groep, sancties en bewijs |
| B ws-ot-beveiliging, ws-waterkering-gegevens | gedicht | artikel herschreven met groep, sancties en bewijs |
| B politiegegevens-verwerker, soc-beroepsgeheim, cam-gemeentewet, suwinet-toegang | gedicht | artikel herschreven met groep, sancties en bewijs |
| Gat 1 definities | gedicht | `begrippen` |
| Gat 2 verbod op instructies van de moeder | gedicht | `toegang` lid 3, `personeel` lid 2, `ict-technische-zelfstandigheid` |
| Gat 3 licentie en software van de moeder | gedicht | `opschortingsmiddel` (eeuwigdurende licentie), `ict-product-einde-ondersteuning` |
| Gat 4 HSM-keten | gedicht | `ict-sleutels-hsm` |
| Gat 5 intragroepsovereenkomsten | deels | `bewijs` vraagt intragroeps- en licentieovereenkomsten, `antiomzeiling`; geen uitdrukkelijk verbod op afwijkende intragroepsafspraken |
| Gat 6 telemetrie en metagegevens | gedicht | `telemetrie`, `ict-telemetrie-uitgaand` |
| Gat 7 financiele ontkoppeling, moedergarantie | open | geen artikel. Voorstel: lid in `aansprakelijkheid`: garantie van de uiteindelijke moedermaatschappij onder Nederlands recht en faillissement van de moeder is exit-aanleiding (`ict-step-in`) |
| Gat 8 step-in | gedicht | `ict-step-in` |
| Gat 9 onvermogen tot voldoen en verbod achterdeur | gedicht | `ict-geen-achterdeur`, `conflict-van-recht`, `toegang` |
| Gat 10 sanctieladder, boete, bankgarantie | deels | `sancties` (boete, ontbinding zonder ingebrekestelling); bankgarantie ontbreekt. Voorstel: lid met bankgarantie van [bedrag] in `sancties` |
| Gat 11 whistleblowing personeel | gedicht | `personeel`, `meldplichten` |
| Gat 12 Gelieerde Partij, FSR, ESPD | bewust niet | uitsluiting en verklaring van inschrijver horen bij selectie en leidraad, niet in het contract (SVB-C-OS-15 heeft bestemming geschiktheid). Contractueel dekt `sancties` de onjuiste verklaring |
| Gat 13 productbeleid en einde ondersteuning | gedicht | `ict-product-einde-ondersteuning` |
| Gat 14 realtime inzage in logs | gedicht | `logboek`, `ict-toegangslogging` |
| Gat 15 alle afhankelijkheden incl. AI-hosting en CI/CD | deels | `begrippen` (elke afhankelijkheid telt), `keten-4`, `ict-modelhosting-eu`; CI/CD-keten niet apart genoemd |
| Gat 16 meldplicht wijzigingen groepsbeleid | deels | `meldplichten` (elke gebeurtenis die een eis raakt); groepsbeleid niet met name genoemd |
| Gat 17 hoofdstuk Soevereiniteit ontbreekt als begrip | gedicht | `beeindiging-2` en `sancties` noemen de verplichtingen per onderwerp |
| Gat 18 overmacht-uitsluiting | gedicht | `sancties`, `kettingbeding`, `sanctiebestendigheid` |
| Gat 19 inschrijving bindend | gedicht | `rangorde` lid 5 |

## contracten-A.md

| maas | status | waar of waarom |
|---|---|---|
| M1 | gedicht | `begrippen` |
| M2 | gedicht | `versleuteling-1`, `versleuteling-2`, `versleuteling-3` |
| M3 | gedicht | `jurisdictie-2`, `jurisdictie-3` |
| M4 | gedicht | `verzoeken`, `meldplichten` |
| M5 | gedicht | `zeggenschap`, `overdracht` |
| M6 | gedicht | `locatie-2`, `locatie-4`, `toegang` |
| M7 | gedicht | `subverwerkers-1`, `subverwerkers-2`, `kettingbeding` |
| M8 | gedicht | `beeindiging-2`, `beeindiging-0` |
| M9 | gedicht | `rangorde` |
| M10 | gedicht | `aansprakelijkheid`, `sancties` |
| M11 | gedicht | `audit-1`, `audit-2`, `audit-4`, `bewijs` |
| M12 | gedicht | `bijlage-e` |
| M13 | gedicht | `personeel` |
| M14 | gedicht | `keten-4` |
| M15 | gedicht | `dataoverdracht`, `vernietiging` |
| M16 | gedicht | `exitplan-1`, `exitplan-3`, `bijlage-f` |
| M17 | gedicht | `incidenten` |
| M18 | gedicht | `doelbinding`, `telemetrie` |
| M19 | gedicht | `voorwerp`, `begrippen`, `bijlage-a` |
| M20 | gedicht | `locatie-1` |
| M21 | gedicht | `keten-3` |
| M22 | gedicht | `voorwaarden`, `rangorde` |
| M23 | open | herkomstdiscriminatie bij `jurisdictie-3` en `subverwerkers-2` is een juridische toets; motivering in eisen.yaml noemt proportionaliteit. Voorstel: jurist toetst Aw 1.10 en 2.86 |
| M24 | open | proportionaliteit `keten-4` op SEAL-4: juridische toets. Voorstel: marktconsultatie (`marktconsultatie`) vooraf |
| M25 | deels | `helpdesk` en `personeel` herschreven; VOG-gelijkwaardigheid en taaleis blijven aanbestedingsrechtelijk (jurist) |
| M26 | gedicht | `geheimhouding`, `sancties` |
| M27 | gedicht | `geen-persoonsgegevens`, `R-DATASOORT-STANDAARD` |
| M28 | gedicht | `verwerkersrelatie`, `bijlage-b` |
| M29 | gedicht | `beveiliging-1`, `beveiliging-0`, `bewijs` |
| M30 | gedicht | `backup`, `beschikbaarheid` |
| M31 | gedicht | `duur` (lid wijziging van recht), `locatie-1` |
| M32 | gedicht | `prijs` |
| M33 | gedicht | `bijlage-d` |
| M34 | gedicht | `bijlage-f` |
| M35 | gedicht | `helpdesk` |
| M36 | gedicht | `voorwerp` (laatste lid wijzigingen en aanbestedingsrecht) |

## contracten-B.md

| maas | status | waar of waarom |
|---|---|---|
| D0 definities | gedicht | `begrippen` |
| 1 | gedicht | `voorwerp`, `bijlage-a`, `begrippen` (Gegevens) |
| 2 | gedicht | `versleuteling-2`, `versleuteling-3`, `ict-sleutels-hsm` |
| 3 | gedicht | `verzoeken`, `meldplichten`, `buitenlandse-bevelen` |
| 4 | gedicht | `buitenlandse-bevelen` lid 4 nu zonder SEAL-3-drempel |
| 5 | gedicht | `verzoeken` (alle verstrekking, ook groep) |
| 6 | gedicht | `beeindiging-2`, `sancties` |
| 7 | gedicht | `R-KERN`, `R-OMVANG-GEVOELIG` (exit en keten vallen niet af op omvang bij gevoelige data); `exitplan-3` is kern |
| 8 | gedicht | `R-SCOPE-FEITELIJK`, `R-KERN` |
| 9 | gedicht | `R-DATASOORT-STANDAARD` |
| 10 | gedicht | `R-SCOPE-FEITELIJK`, `ict-telemetrie-uitgaand` |
| 11 | gedicht | `opschortingsmiddel`, `ict-geen-uitschakeling`, `rangorde` lid 3 (EULA) |
| 12 | gedicht | `rangorde` |
| 13 | gedicht | `jurisdictie-3`, `begrippen` |
| 14 | gedicht | `zeggenschap`, `overdracht` |
| 15 | gedicht | `subverwerkers-2`, `ict-subverwerkers` |
| 16 | gedicht | `locatie-2`, `toegang`, `ict-telemetrie-uitgaand` |
| 17 | gedicht | `sanctiebestendigheid`, `ict-geen-uitschakeling`, `ict-technische-zelfstandigheid` |
| 18 | gedicht | `personeel` |
| 19 | gedicht | `doelbinding`, `ict-ai-geen-training`, `telemetrie` |
| 20 | gedicht | `helpdesk`, `ict-noodtoegang-support` |
| 21 | gedicht | `aansprakelijkheid` |
| 22 | gedicht | `exitplan-1`, `exitplan-3`, `bijlage-f`, `ict-step-in` |
| 23 | gedicht | `ict-escrow` |
| 24 | open | `europese-jurisdictie-uitsluiting` ongewijzigd; zelfde als eisen.md Deel A. Voorstel: jurist |
| 25 | deels | `keten-4`, `begrippen` (Kritieke Afhankelijkheid); `ketenafhankelijkheid-laag`, `combinatievorming` niet herschreven |
| 26 | gedicht | `bewijs-actueel`, `bewijs` |
| 27 | gedicht | `audit-2`, `audit-4`, `logboek` |
| 28 | gedicht | `dpf-onafhankelijk` |
| 29 | gedicht | `exit-portabiliteit`, `dataoverdracht` |
| 30 | gedicht | `jurisdictie-2` |
| 31 | gedicht | `incidenten`, `ict-soc-meldplicht`, `toegang` |
| 32 | deels | `rangorde` lid 5; SOV-1..8 versus bijlage E SOV-1..5 blijft ongelijk (`gunning-soevereiniteit`) |
| 33 | deels | `groeipad-seal` ongewijzigd; startniveau niet genormeerd. Voorstel: kern-eisen gelden vanaf start |
| 34 | bewust niet | procedurele eisen (`marktconsultatie`, `percelen-datacompartiment`, `combinatievorming`) horen bij de aanbesteding; laag risico |
| 35 | gedicht | `R-KERN` (kern-eisen vallen niet af op tendersoort), BAG en HenT krijgen nu 66 en 73 eisen |
| 36 | deels | `ict-werkplek` kreeg `ict-modelhosting-eu`, `ict-product-einde-ondersteuning`; GGD-specifieke beroepsgeheim-eisen blijven sector-specifiek |
| 37 | gedicht | `R-OMVANG-GEVOELIG`; bij onbekende schaal past selectie.yaml R-OMVANG niet toe (eis blijft staan) |
| 38 | gedicht | `locatie-1` (EER, AVG hoofdstuk V), `locatie-2`, `locatie-4` (EU) en `dpf-onafhankelijk`; bewust verschil per niveau |
| 39 | deels | `rijk-wiv`, `helpdesk` herschreven; nationaliteits- en taaleis blijven juridisch risico |
| 40 | gedicht | Toets (b) in `contracten/regels/test_mazen.py`: geen hedge-woorden zonder melding of ontbinding. [INVULLEN]-velden blijven bewust leeg tot de opdrachtgever ze vult |

## casussen.md

| maas | status | waar of waarom |
|---|---|---|
| BAG Purmerend 1 | gedicht | `versleuteling-2`, `ict-sleutels-hsm`, `toegang` |
| BAG Purmerend 2 | gedicht | `begrippen`, `jurisdictie-2`, `conflict-van-recht` |
| BAG Purmerend 3 | gedicht | `verzoeken`, `meldplichten` |
| BAG Purmerend 4 | gedicht | `sanctiebestendigheid`, `ict-geen-uitschakeling` |
| BAG Purmerend 5 | gedicht | `locatie-2`, `toegang`, `ict-noodtoegang-support` |
| BAG Purmerend 6 | gedicht | `telemetrie`, `doelbinding`, `begrippen` |
| BAG Purmerend 7 | gedicht | `begrippen` (Onderaannemer), `subverwerkers-2`, `kettingbeding` |
| BAG Purmerend 8 | gedicht | `dpf-onafhankelijk` |
| BAG Purmerend 9 | deels | `rangorde` lid 5; SOV-punten en bijlage E nog niet gelijk |
| BAG Purmerend 10 | gedicht | `zeggenschap` (Zeggenschap incl. opties, stappen) |
| BAG Purmerend 11 | gedicht | `exit-portabiliteit`, `bijlage-f`, `ict-step-in` |
| BAG Purmerend 12 | gedicht | `R-KERN`: exit- en keteneisen blijven staan |
| HenT Amsterdam 1 | gedicht | `toegang`, `ict-noodtoegang-support`, `logboek` |
| HenT Amsterdam 2 | gedicht | `personeel` |
| HenT Amsterdam 3 | gedicht | `begrippen` |
| HenT Amsterdam 4 | gedicht | `verzoeken`, `meldplichten` |
| HenT Amsterdam 5 | gedicht | `sanctiebestendigheid`, `sancties` |
| HenT Amsterdam 6 | gedicht | `begrippen` (Gegevens incl. logs), `locatie-2`, `ict-telemetrie-uitgaand` |
| HenT Amsterdam 7 | gedicht | `dpf-onafhankelijk` |
| HenT Amsterdam 8 | gedicht | `keten-3`, `begrippen` (Kritieke Afhankelijkheid) |
| HenT Amsterdam 9 | gedicht | `bijlage-f`, `exitplan-3`, `ict-step-in`, `ict-escrow` |
| HenT Amsterdam 10 | deels | `groeipad-seal` ongewijzigd; voorstel: kern-eisen vanaf start |
| HenT Amsterdam 11 | deels | `antiomzeiling` en `begrippen` (Leverancier incl. zusterondernemingen); `percelen-datacompartiment` zelf ongewijzigd |
| HenT Amsterdam 12 | gedicht | `ict-modelhosting-eu` en `ict-ai-geen-training` gelden nu ook voor beheer en datacenter |
| GGD Hollands Noorden 1 | gedicht | `beeindiging-2` |
| GGD Hollands Noorden 2 | deels | `helpdesk` en `ict-noodtoegang-support` dekken support uit de EU; SOV-4 op niveau 3 hangt aan de formule |
| GGD Hollands Noorden 3 | gedicht | `begrippen` (Onderaannemer incl. software- en licentieleveranciers), `kettingbeding` |
| GGD Hollands Noorden 4 | gedicht | `ict-telemetrie-uitgaand`, `R-SCOPE-FEITELIJK` (geen toegang alleen met bevestiging) |
| GGD Hollands Noorden 5 | gedicht | `opschortingsmiddel`, `ict-geen-uitschakeling` |
| GGD Hollands Noorden 6 | gedicht | `R-KERN`: exit blijft staan (62 eisen) |
| GGD Hollands Noorden 7 | gedicht | `rangorde` lid 3: licentie- en productvoorwaarden nooit van toepassing |
| GGD Hollands Noorden 8 | gedicht | `ict-modelhosting-eu`, `ict-ai-geen-training` nu ook voor `ict-werkplek` |
| GGD Hollands Noorden 9 | gedicht | `opschortingsmiddel` (updates uit EU, vertraagd), `ict-leverancier-supply` |
| GGD Hollands Noorden 10 | gedicht | `meldplichten` (elke gebeurtenis, ook van fabrikant via Onderaannemer), `incidenten` |
| GGD Hollands Noorden 11 | deels | `bewijs` vervangt zelfverklaring; SOV-2 en SOV-7 in `gunning-soevereiniteit` niet herschreven |
| GGD Hollands Noorden 12 | gedicht | `audit-2` (ook bij Groepsmaatschappijen), `logboek`, `toegang` |
| GGD forensisch 1 | gedicht | `rangorde` |
| GGD forensisch 2 | gedicht | `versleuteling-2`, `ict-sleutels-hsm` |
| GGD forensisch 3 | gedicht | `beeindiging-2`, `sancties` |
| GGD forensisch 4 | gedicht | `verzoeken`, `meldplichten` |
| GGD forensisch 5 | gedicht | `begrippen`, `jurisdictie-3` |
| GGD forensisch 6 | gedicht | `personeel` |
| GGD forensisch 7 | gedicht | `locatie-2`, `begrippen` |
| GGD forensisch 8 | gedicht | `dpf-onafhankelijk` |
| GGD forensisch 9 | gedicht | `ict-subverwerkers`, `subverwerkers-2` |
| GGD forensisch 10 | gedicht | `sanctiebestendigheid` |
| GGD forensisch 11 | gedicht | `doelbinding`, `telemetrie` |
| GGD forensisch 12 | gedicht | `exit-portabiliteit`, `bijlage-f` |
| Den Haag e-depot openbaar 1 | gedicht | `bijlage-d`, `subverwerkers-2`, `R-KERN` |
| Den Haag e-depot openbaar 2 | gedicht | `R-DATASOORT-STANDAARD` |
| Den Haag e-depot openbaar 3 | gedicht | `versleuteling-2` |
| Den Haag e-depot openbaar 4 | gedicht | `locatie-2`, `begrippen` |
| Den Haag e-depot openbaar 5 | gedicht | `jurisdictie-2` (minimummaatregelen, geen transparantie alleen) |
| Den Haag e-depot openbaar 6 | gedicht | `sanctiebestendigheid`, `ict-geen-uitschakeling` |
| Den Haag e-depot openbaar 7 | gedicht | `beeindiging-2` |
| Den Haag e-depot openbaar 8 | gedicht | `ict-escrow` |
| Den Haag e-depot openbaar 9 | open | Archiefwet: duurzaam overbrengen met termijn en verplichting. `arch-bewaren-vernietigen` is herschreven maar de overbrenging naar het archief is niet getoetst. Voorstel: controleer lid op termijn |
| Den Haag e-depot openbaar 10 | gedicht | `exit-portabiliteit`, `bijlage-f` |
| Den Haag e-depot openbaar 11 | gedicht | `doelbinding` |
| Den Haag e-depot openbaar 12 | gedicht | `helpdesk`, `ict-noodtoegang-support` |
| Den Haag e-depot inwonersdossiers 1 | gedicht | `rangorde` |
| Den Haag e-depot inwonersdossiers 2 | gedicht | `versleuteling-2`, `ict-sleutels-hsm` |
| Den Haag e-depot inwonersdossiers 3 | gedicht | `beeindiging-2` |
| Den Haag e-depot inwonersdossiers 4 | gedicht | `verzoeken`, `meldplichten` |
| Den Haag e-depot inwonersdossiers 5 | gedicht | `begrippen`, `jurisdictie-3` |
| Den Haag e-depot inwonersdossiers 6 | gedicht | `personeel` |
| Den Haag e-depot inwonersdossiers 7 | gedicht | `locatie-2`, `begrippen` |
| Den Haag e-depot inwonersdossiers 8 | gedicht | `dpf-onafhankelijk` |
| Den Haag e-depot inwonersdossiers 9 | gedicht | `ict-subverwerkers`, `subverwerkers-2` |
| Den Haag e-depot inwonersdossiers 10 | gedicht | `doelbinding`, `telemetrie`, `ict-ai-geen-training` |
| Den Haag e-depot inwonersdossiers 11 | gedicht | `sanctiebestendigheid`, `beeindiging-2` |
| Den Haag e-depot inwonersdossiers 12 | open | tendersoort e-depot is geen soc-soort, dus `soc-bewaartermijn-dossier` en `soc-beroepsgeheim` vallen af. Voorstel: voeg het e-depot toe aan alsTender van die twee, of laat de casus soc kiezen |
| Terugkerend 1 Leverancier incl. moeder en fabrikant | gedicht | `begrippen` |
| Terugkerend 2 sleutel uitsluitend bij opdrachtgever | gedicht | `versleuteling-2`, `ict-sleutels-hsm` |
| Terugkerend 3 bevelen en sancties weigeren, melden | gedicht | `verzoeken`, `meldplichten`, `sanctiebestendigheid` |
| Terugkerend 4 rangorde | gedicht | `rangorde` |
| Terugkerend 5 ontbinding en boete alle soevereiniteitseisen | gedicht | `beeindiging-2`, `sancties` |
| Terugkerend 6 DPF | gedicht | `dpf-onafhankelijk` |
| Terugkerend 7 afgevallen maar nodig (beroepsgeheim, bijlage D e-depot) | deels | zie e-depot inwonersdossiers 12; bijlage D bij e-depot gedekt via `R-KERN` |
| Structuurgat: bijlage E is zelfverklaring | gedicht | `bijlage-e`, `bewijs` |
| Structuurgat: ontbindingsrecht dekt niet alles | gedicht | `beeindiging-2`, `sancties` |
| Structuurgat: rangorde VO gaat voor | gedicht | `rangorde` |

## Tellingen per status

| bronbestand | gedicht | deels | bewust niet | open | totaal |
|---|---|---|---|---|---|
| eisen.md | 145 | 20 | 5 | 4 | 174 |
| contracten-A.md | 33 | 1 | 0 | 2 | 36 |
| contracten-B.md | 34 | 5 | 1 | 1 | 41 |
| casussen.md | 74 | 6 | 0 | 2 | 82 |
| **totaal** | **286** | **32** | **6** | **9** | **333** |

Deel B van eisen.md en de herhaalde per-eis-koppen zijn voor een deel dubbel met Deel A; de tellingen tellen elke kop apart.

## Open, met voorstel

- eisen.md, europese-jurisdictie-uitsluiting: tekst ongewijzigd (markt.py); uitsluiting is aanbestedingsrechtelijk kwetsbaar. Voorstel: bewijs via `bewijs`, motivering met proportionaliteit door jurist toetsen
- eisen.md, N-14 medewerking aan EU/NL-overheid bij calamiteit: geen artikel. Voorstel: lid in `crisis-24-7` of `meldplichten`: Leverancier werkt mee aan bevel van een Nederlandse of Europese autoriteit binnen [x] uur
- eisen.md, B europese-jurisdictie-uitsluiting: zie Deel A
- eisen.md, Gat 7 financiele ontkoppeling, moedergarantie: geen artikel. Voorstel: lid in `aansprakelijkheid`: garantie van de uiteindelijke moedermaatschappij onder Nederlands recht en faillissement van de moeder is exit-aanleiding (`ict-step-in`)
- contracten-A.md, M23: herkomstdiscriminatie bij `jurisdictie-3` en `subverwerkers-2` is een juridische toets; motivering in eisen.yaml noemt proportionaliteit. Voorstel: jurist toetst Aw 1.10 en 2.86
- contracten-A.md, M24: proportionaliteit `keten-4` op SEAL-4: juridische toets. Voorstel: marktconsultatie (`marktconsultatie`) vooraf
- contracten-B.md, 24: `europese-jurisdictie-uitsluiting` ongewijzigd; zelfde als eisen.md Deel A. Voorstel: jurist
- casussen.md, Den Haag e-depot openbaar 9: Archiefwet: duurzaam overbrengen met termijn en verplichting. `arch-bewaren-vernietigen` is herschreven maar de overbrenging naar het archief is niet getoetst. Voorstel: controleer lid op termijn
- casussen.md, Den Haag e-depot inwonersdossiers 12: tendersoort e-depot is geen soc-soort, dus `soc-bewaartermijn-dossier` en `soc-beroepsgeheim` vallen af. Voorstel: voeg het e-depot toe aan alsTender van die twee, of laat de casus soc kiezen

## Deels, met benoemde rest

- eisen.md, SEL-4 laagste classificatie kiezen: `voorwerp` lid hoger niveau, `rangorde` (hoogste niveau geldt); niveaubepaling zelf valt onder de formule (seal-formule/, buiten deze opdracht)
- eisen.md, SEL-5 tendersoort, wettelijk-altijd, voorwaarden: `R-KERN`, `R-VOORWAARDE` (schriftelijke motivering); beslislog in aanbestedingsdossier is geen regel in selectie.yaml
- eisen.md, rijk-wiv: `rijk-wiv` herschreven (groep, sancties, bewijs); nationaliteitseis blijft aanbestedingsrechtelijk risico: jurist
- eisen.md, ketenafhankelijkheid-laag: bewijsregel toegevoegd; artikel noemt nog drie lagen (markt.py). Voorstel: verwijs naar `keten-3`/`begrippen` voor alle afhankelijkheden
- eisen.md, combinatievorming: `kettingbeding`, `antiomzeiling` dekken onderaannemers en constructies; artikel zelf ongewijzigd
- eisen.md, percelen-datacompartiment: `antiomzeiling` (percelen tellen samen); artikel zelf ongewijzigd
- eisen.md, groeipad-seal: boete en ontbinding staan er; startniveau is niet genormeerd en artikel is niet herschreven. Voorstel: laat hoger niveau gelden vanaf start voor kern-eisen
- eisen.md, gunning-soevereiniteit: `rangorde` lid 5 (gescoorde toezeggingen bindend); SOV-1..8 versus bijlage E SOV-1..5 niet gelijkgetrokken
- eisen.md, N-13 kennis en ML van derden: `doelbinding` (geen kennisdeling buiten EU), `ict-modelhosting-eu`; geen aparte eis voor ML-kennis bij supportpersoneel
- eisen.md, N-15 verbod EU-label zonder werkelijke scheiding: `antiomzeiling` (inhoud boven vorm); geen verbod op reclame of naamgeving
- eisen.md, B ketenafhankelijkheid-laag: zie Deel A
- eisen.md, B combinatievorming: zie Deel A
- eisen.md, B percelen-datacompartiment: zie Deel A
- eisen.md, B groeipad-seal: zie Deel A
- eisen.md, B gunning-soevereiniteit: zie Deel A
- eisen.md, B rijk-wiv: zie Deel A
- eisen.md, Gat 5 intragroepsovereenkomsten: `bewijs` vraagt intragroeps- en licentieovereenkomsten, `antiomzeiling`; geen uitdrukkelijk verbod op afwijkende intragroepsafspraken
- eisen.md, Gat 10 sanctieladder, boete, bankgarantie: `sancties` (boete, ontbinding zonder ingebrekestelling); bankgarantie ontbreekt. Voorstel: lid met bankgarantie van [bedrag] in `sancties`
- eisen.md, Gat 15 alle afhankelijkheden incl. AI-hosting en CI/CD: `begrippen` (elke afhankelijkheid telt), `keten-4`, `ict-modelhosting-eu`; CI/CD-keten niet apart genoemd
- eisen.md, Gat 16 meldplicht wijzigingen groepsbeleid: `meldplichten` (elke gebeurtenis die een eis raakt); groepsbeleid niet met name genoemd
- contracten-A.md, M25: `helpdesk` en `personeel` herschreven; VOG-gelijkwaardigheid en taaleis blijven aanbestedingsrechtelijk (jurist)
- contracten-B.md, 25: `keten-4`, `begrippen` (Kritieke Afhankelijkheid); `ketenafhankelijkheid-laag`, `combinatievorming` niet herschreven
- contracten-B.md, 32: `rangorde` lid 5; SOV-1..8 versus bijlage E SOV-1..5 blijft ongelijk (`gunning-soevereiniteit`)
- contracten-B.md, 33: `groeipad-seal` ongewijzigd; startniveau niet genormeerd. Voorstel: kern-eisen gelden vanaf start
- contracten-B.md, 36: `ict-werkplek` kreeg `ict-modelhosting-eu`, `ict-product-einde-ondersteuning`; GGD-specifieke beroepsgeheim-eisen blijven sector-specifiek
- contracten-B.md, 39: `rijk-wiv`, `helpdesk` herschreven; nationaliteits- en taaleis blijven juridisch risico
- casussen.md, BAG Purmerend 9: `rangorde` lid 5; SOV-punten en bijlage E nog niet gelijk
- casussen.md, HenT Amsterdam 10: `groeipad-seal` ongewijzigd; voorstel: kern-eisen vanaf start
- casussen.md, HenT Amsterdam 11: `antiomzeiling` en `begrippen` (Leverancier incl. zusterondernemingen); `percelen-datacompartiment` zelf ongewijzigd
- casussen.md, GGD Hollands Noorden 2: `helpdesk` en `ict-noodtoegang-support` dekken support uit de EU; SOV-4 op niveau 3 hangt aan de formule
- casussen.md, GGD Hollands Noorden 11: `bewijs` vervangt zelfverklaring; SOV-2 en SOV-7 in `gunning-soevereiniteit` niet herschreven
- casussen.md, Terugkerend 7 afgevallen maar nodig (beroepsgeheim, bijlage D e-depot): zie e-depot inwonersdossiers 12; bijlage D bij e-depot gedekt via `R-KERN`
