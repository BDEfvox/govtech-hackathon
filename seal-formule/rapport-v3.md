# SEAL-formule versie 3.0: rapport voor de jury

> **Historisch.** Stand 9 december 2026. Formule v3 is vervangen door de [matrix K × D](MATRIX-K-D.md). De cijfers horen bij de toenmalige kalibratie.

**Concept, opgesteld met hulp van AI. Niet getoetst door een inkoopdeskundige of jurist. Geen juridisch advies.** De formule is indicatief. Ze vervangt de officiële classificatietoets niet. Wettelijke minimumeisen blijven de ondergrens. Uit de niet-openbare DACC-matrix is niets gebruikt.

Labels: **[bron]** staat in een openbare bron. **[gemeten]** is door ons geteld of berekend. **[aanname]** is onze eigen keuze.

## 1. De formule in stappen

**Stap 0, scope.** Drie ja/nee-vragen: host de leverancier de dienst (cloud), heeft hij toegang tot systemen of gegevens (beheer), draait de software bij ons met zijn licentie (software). Bij software of geen telt toegang zodra de gegevens 1 of hoger zijn, tenzij bewezen is dat er geen toegang is **[aanname]**.

**Stap 1, uitvalimpact U.** Wat valt stil als de leverancier moet stoppen, bijvoorbeeld door een buitenlandse wet? De impact is min(taak, max(bereik, tijd)). Taak 4 (vitaal proces) vraagt bereik en tijd van minstens 3, anders weigert de formule de invoer. Daarna begrenst de vervangtijd de impact: wat snel te vervangen is, kan niet hoog uitkomen **[aanname]**.

**Stap 2, gegevens G.** Van 0 (openbaar) tot 4 (staatsgeheim). G telt mee zodra de leverancier erbij kan. **Stap 3, afhankelijkheid K.** K is 1 bij vervangtijd 4 (langer dan een jaar of niet).

**Stap 4, profiel per doel.** Elk van de acht doelen (SOV-1 tot en met SOV-8) krijgt een niveau uit U, G en K. Een minimumeis (knock-out) geldt op SOV-2, 3, 4 en 7 vanaf niveau 1, en op SOV-1 vanaf niveau 3. De eis is hooguit 3, tenzij de gegevens staatsgeheim zijn of een wet 4 voorschrijft. De rest is gunning **[aanname]**. Het totaal van een aanbieder is het laagste niveau over de doelen **[bron]**.

**Twee bijzondere regels.** Bij staatsgeheim zijn SOV-1 en SOV-4 minstens 3. De combinatieregel is een wens van de opdrachtgever: bij gegevens 3 of hoger, vervangtijd 3 of hoger en U 2 of hoger is het streefniveau op SOV-2, 3 en 7 gelijk aan 4. Daardoor kan het streefniveau met meer dan een stap springen, een bewuste uitzondering. De minimumeis springt niet.

Geen taalmodel: dezelfde invoer geeft dezelfde uitkomst.

## 2. Voorbeelden, nagerekend

Alle 18 voorbeelden uit de YAML, berekend met `bereken.py` **[gemeten]**. Streef is het hoogste streefniveau, eis de hoogste minimumeis.

| Voorbeeld | U | G | Streef | Eis |
|---|---|---|---|---|
| DigiD valt uit | 4 | 2 | 4 | 3 |
| Zaaksysteem gemeente | 2 | 2 | 2 | 2 |
| Zaaksysteem, niet te vervangen | 2 | 2 | 3 | 3 |
| Burgerzaken gemeente (BRP) | 3 | 2 | 3 | 3 |
| Website gemeente | 1 | 1 | 1 | 1 |
| Parkeer-app | 2 | 2 | 2 | 2 |
| GGD-dossier | 3 | 3 | 4 | 3 |
| Meldkamer, in drie dagen vervangbaar | 2 | 2 | 2 | 2 |
| Defensie | 4 | 4 | 4 | 4 |
| Staatsgeheim, software, toegang niet uitgesloten | 2 | 4 | 4 | 4 |
| Inhuur, toegang uitgesloten | 1 | 0 | geen SEAL | geen |
| Hosting 126 applicaties | 2 | 3 | 4 | 3 |
| Kaartviewer open data | 1 | 0 | 1 | 1 |
| Uitval maakt niet uit | 0 | 0 | 0 | 0 |
| Wettelijk minimum 3 | 1 | 1 | 3 | 3 |
| Applicatiebeheer zonder hosting | 2 | 2 | 2 | 2 |
| Lage impact, medische gegevens | 1 | 3 | 3 | 3 |
| Wettelijk minimum 3, scope geen | 1 | 0 | 3 | 3 |

Uitvalimpact tegen gegevens, vervangtijd 2, streefniveau met eisniveau tussen haakjes **[gemeten]**:

| G \ U | 0 | 1 | 2 | 3 | 4 |
|---|---|---|---|---|---|
| 0 | 0 (0) | 1 (1) | 2 (2) | 3 (3) | 4 (3) |
| 1 | 1 (1) | 1 (1) | 2 (2) | 3 (3) | 4 (3) |
| 2 | 2 (2) | 2 (2) | 2 (2) | 3 (3) | 4 (3) |
| 3 | 3 (3) | 3 (3) | 3 (3) | 3 (3) | 4 (3) |
| 4 | 4 (4) | 4 (4) | 4 (4) | 4 (4) | 4 (4) |

Eerlijk gezegd is het streefniveau grotendeels het hoogste van U en G. De meerwaarde zit in het profiel per doel en in de vorm (eis of gunning). Gewone persoonsgegevens (G = 2) geven altijd een eis van minstens 2, een vloer die we bewust accepteren.

## 3. Bronnen, metingen en aannames

**Uit bronnen [bron].**
- Framework: SEAL-0 tot 4, acht doelen, per doel een minimum, plus een Sovereignty Score. [EC Implementation Guidance](https://commission.europa.eu/document/download/2ad80a48-166f-4c77-a513-80c53ca2a128_en).
- EC Cloud III (tot 180 mln euro): gegund in 2026 met groepen op SEAL-3 en SEAL-2, niemand op SEAL-4. [Commissie](https://commission.europa.eu/news-and-media/news/commission-advances-cloud-sovereignty-through-strategic-procurement-2026-04-17_en), [Publicatiebureau](https://op.europa.eu/en/web/public-procurement/procurement-details/-/procurement/6c8a78ba-14f1-47c2-ac1c-42d4431cab7e). Tweedehands gelezen; de bronnen noemen vier of vijf contracten.
- NDS Cloud-rapport (Gartner, 30 apr. 2026): ambitie SEAL-4 tot Departementaal Vertrouwelijk. [Gartner-rapport](https://zoek.officielebekendmakingen.nl/blg-1263101.pdf), [Tweede Kamer](https://www.tweedekamer.nl/downloads/document?id=2026D34381).
- CADA-voorstel (3 juni 2026, nog geen wet): [activeMind](https://www.activemind.legal/guides/cada/).
- Rijkscloudbeleid 3 juli 2026: [Rijksoverheid](https://www.rijksoverheid.nl/actueel/nieuws/2026/07/03/strengere-regels-voor-het-gebruik-van-clouddiensten-door-de-rijksoverheid). NCTV-duurbanden: [Kamerstukbijlage](https://zoek.officielebekendmakingen.nl/blg-1050809.pdf). BIO2: [Staatscourant](https://zoek.officielebekendmakingen.nl/stcrt-2026-7416.pdf).

**Ankers voor tijd en vervangtijd** (onderzoek 9 dec 2026). Geen plan noemt een harde hersteltijd per IT-functie; de koppeling aan banden is deels afleiding **[aanname]**.
- Gelezen **[bron]**: [Denk vooruit, 72 uur](https://www.rijksoverheid.nl/actueel/nieuws/2025/11/03/overheid-start-campagne-denk-vooruit-voorbereiden-op-noodsituatie-steeds-belangrijker); [Viasat KA-SAT, herstel binnen uren](https://www.viasat.com/perspectives/corporate/2022/ka-sat-network-cyber-attack-overview/); [Zweedse planning, twee weken en drie maanden](https://www.fi.se/globalassets/media/dokument/diverse/2025/planeringsinriktning-finansiella-foretag.pdf); [Oekraïne, Snowball-kopie](https://www.theregister.com/2022/11/30/ukraine_cloud_migration/); [Estland, data-ambassade](https://www.nbcnews.com/news/world/data-security-meets-diplomacy-why-estonia-storing-its-data-luxembourg-n1018171); [Hof van Twente, 7 tot 8 weken tot twee jaar](https://www.binnenlandsbestuur.nl/digitaal/hof-van-twente-opbouw-ict-infrastructuur-duurt-twee-jaar); [Schleswig-Holstein, zes maanden](https://itsfoss.com/news/schleswig-holstein-email-system-migration/); [METR, taken met AI 19% langer](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/).
- Alleen samenvatting gelezen **[bron]**: [EU, 72 uur](https://irishtimes.com/world/europe/2025/03/26/stockpile-72-hours-of-supplies-in-case-of-disaster-or-attack-eu-tells-citizens); [Zweedse burgers, een week](https://www.mcf.se/en/advice-for-individuals/home-preparedness--prepping-for-at-least-a-week/basics-of-home-emergency-preparedness/).
- Eigen kennis, niet nagezocht **[aanname]**: NIS2 en meldtermijn van 24 uur; de Data Act met overstappen binnen 30 dagen; de Britse bibliotheek 2023.
- Voorstel, niet doorgevoerd: een band van twee weken bij tijd en van zes maanden bij vervangtijd.

**Eigen aanname.** Alle schalen, de formule voor U en de vervangtijd-grens, K, welke doelen een eis zijn, de combinatieregel, de verzwaring en alle standaardwaarden. Geen openbare bron koppelt uitval of dataklasse aan een SEAL-niveau.

**Waarom de eis op 3 is begrensd.** Het Rijk wil SEAL-4 **[bron]**, maar niemand haalde het bij de EC **[bron]**. Een knock-out daarop is moeilijk proportioneel **[aanname]**. Het plafond geldt tot 30 juni 2027.

## 4. Hoe de formule is aangevallen

Vier aanvalsteams (rekenkundig, inhoudelijk, opdrachtgever en leverancier) en zes critici (jurist en jury, CISO, reviewer van versie 2, opdrachtgever VNG, methodoloog en leverancier) hebben samen 117 gaten gemeld. We voegden dubbele samen tot 67 regels, waarvan twee gaten die we zelf vonden. Alles staat in `redteam/STATUS-gaten-formule.md` **[gemeten]**.

| Status | Regels | Bron-gaten |
|---|---|---|
| opgelost | 23 | 40 |
| deels | 27 | 52 |
| bewust niet | 10 | 11 |
| open | 7 | 14 |

Wat in versie 3 veranderde: vervangtijd als as en grens (uitwijk, contract en concentratie zijn vervallen); taak 4 vraagt bereik en tijd van minstens 3; toegang telt vanaf gegevens 1; SOV-1 is een eis vanaf 3; een eis begint bij niveau 1; zelfverklaring telt niet vanaf een eis van 2; een rekenregel voor de gunning.

- **91 tests groen** **[gemeten]**. De tests lopen over het hele rooster (wettelijk minimum 0, 1, 3 en 4; alle scopes).
- Het eisniveau springt hooguit een stap; het streefniveau alleen door de combinatieregel (eigen test) **[gemeten]**.
- De uitkomst daalt niet als een factor stijgt **[gemeten]**.
- Eén fout in de code gevonden en hersteld: `gevoeligheid()` gaf een ValueError bij buurinvoer die taak 4 met bereik onder 3 gaf.

## 5. Kalibratie op TenderNed

0 van 75.758 aankondigingen noemt een SEAL-niveau (2016 tot en met okt. 2026) **[gemeten]**. We kunnen de formule dus niet toetsen aan wat inkopers eisen. Wel pasten we haar toe op **7.815** tenders **[gemeten]**.

Alle 7.815 krijgen een uitkomst, omdat toegang vanaf gegevens 1 telt (was 30% zonder uitkomst). Streefniveau: SEAL-1 477 (6,1%), SEAL-2 6.067 (77,6%), SEAL-3 1.186 (15,2%), SEAL-4 85 (1,1%). Eisniveau 3 of hoger: 1.271 (16,3%). Als alles niet te vervangen is (vervangtijd 4): SEAL-2 25,7%, SEAL-3 72,0%, SEAL-4 2,3%.

**Waarom dit geen bewijs is.** De scores komen uit onze eigen standaardwaarde per tendersoort. 98,8% van de tenders raakt geen signaalwoord. De cijfers van versie 2 zijn niet vergelijkbaar, want contract is vervangen door vervangtijd **[aanname]**.

## 6. Wat nog open is

1. **Niet getoetst** door een inkoopdeskundige of jurist. Het validatieplan staat in de YAML (vijf weerleggingscriteria, vooraf vastgelegd) maar is niet uitgevoerd.
2. **Derde landen** (GPA, artikel 25, Kolin, IPI) zijn niet behandeld. Een SEAL-3-eis komt in de praktijk neer op alleen EU-aanbieders.
3. **SOV-1 als eis** is een eis aan de ondernemer, juridisch niet getoetst.
4. **Eisteksten en bewijslijsten per doel** horen bij het contractenwerk, niet bij de formule.
5. **Blootstelling, integriteit, AI en klantsleutels** ontbreken als factor. De formule meet vooral kritikaliteit.
6. **De schalen blijven een oordeel van de invuller.** Er zijn nu ankers, acht vragen in gewone taal en een ijkset van 12 voorbeelden, maar de betrouwbaarheid is niet opnieuw gemeten.
7. **Negen voorstellen voor bereken.py** (zie het statusbestand) wachten op een keuze.
8. **Bronnen** zijn deels via samenvattingen gelezen.
9. **Dep.V staat op gegevens 3**, terwijl het Rijk SEAL-4 ambieert.
10. **Beheer.** De formule heeft nog geen eigenaar met naam.

## Slot

Sterk is de structuur: laagste-telt per doel, een profiel in plaats van een getal. De getallen zijn eigen keuzes. Zeg dat voordat de jury het vraagt.

## Aanvulling 9 dec 19:35: de bondgenoot-verlaging

**Idee van de opdrachtgever [aanname].** Draait een bondgenoot in de EU een gelijkwaardige dienst en neemt hij die bij uitval over, dan mag de uitvalimpact één niveau lager. Dat bespaart geld en stimuleert landen om samen te werken.

**De regel.** `bondgenoot = 1` verlaagt U met één, hooguit één. Hij werkt alleen als er een verdrag wordt genoemd. Hij werkt niet voor een vitaal proces zoals DigiD (taak 4). Hij raakt alleen de uitval, nooit de gegevens: zeer gevoelige gegevens houden hun eigen niveau, want een bondgenoot helpt niet als een tegenstander de gegevens al kan lezen.

**Voorwaarden in het dossier.** Het verdrag is getekend en wederkerig, reserveert capaciteit voor ons, en de overname is in de laatste twaalf maanden geoefend. Denkbare partners: de Scandinavische landen, Duitsland, België, Luxemburg, Frankrijk en Oostenrijk.

**Eerlijk.** Zo'n verdrag bestaat nu niet. De regel kan vandaag dus nergens worden toegepast. Het is de route naar betaalbare soevereiniteit. Risico's: een bondgenoot kiest in een crisis eerst voor zichzelf, een buitenlands systeem kent onze wetten en koppelingen niet, en als veel landen op één dienst leunen ontstaat een nieuw doelwit. Een lange vervangtijd (meer dan een jaar) houdt het beheerdoel SOV-4 op 3, ook met bondgenoot.

**Ook vastgelegd met een test:** zeer gevoelige gegevens geven op zichzelf al minimumeis 3, en staatsgeheim 4, ook als uitval niets uitmaakt en de dienst snel te vervangen is.
