# Ontwerp: van SEAL-niveau naar SEAL-eisen

Stand: 10 dec 2026, na twee reviews (Opus inhoud, GPT code). Concept van het team, opgesteld met hulp van AI. Niet getoetst door een jurist of inkoopdeskundige.

## 1. Waar dit in de keten zit

1. **Niveau bepalen.** Onze [matrix K × D v2](../seal-formule/matrix-k-d.yaml) geeft het SEAL-niveau en een streefniveau, met SEAL-2 als vloer. Deze matrix vervangt formule v3. Het voorgestelde profiel geeft alle acht soevereiniteitsdoelen die niveaus.
2. **Van niveau naar eisen (dit ontwerp).** Per doel en niveau maken vaste regels meetbare eisen uit openbare bronnen.
3. **Clausules meetbaar maken.** Per doel toont de Proef welke gekozen clausules in hun bronvermelding hetzelfde doel noemen. De demo selecteert vaste eisen uit de eisendatabase en vraagt via `POST /api/tenderspecifiek` om voorstellen met een letterlijk broncitaat en Metis-signalen. Zie [de demo](../sites/demo/README.md) en [het API-contract](CONTRACT.md).

## 2. Zelfde werkwijze als de andere eisen

| Stap in de meetbaar-stroom | Hier |
|---|---|
| Regeltabel kiest de bronnen per open plek (`MEETREGELS`) | Regeltabel `SEAL_CRITERIA` (`src/seal-criteria.js`) kiest per doel de criteria en per SEAL-niveau het criteriumniveau |
| Waarde uit een letterlijk citaat, gecontroleerd door code | De standaard eistekst verwerkt het citaat van het criteriumniveau als dat beschikbaar is. De toets gebruikt de toepasselijke zinnen. Sommige criteria hebben een eigen eistekst of toets. De tests controleren de broncitaten. |
| Zekerheid volgens vaste regel | Zekerheid volgens vaste regel: 60% of 45% (§4); een minimumeis altijd 60% |
| Bewijs en bewijsmoment (`BEWIJSREGELS`) | Per criterium eigen bewijs met sterkte 1-5 (brief §8.5), moment en vervolg |
| SOV-doel en vorm uit het profiel | Vorm: minimumeis tot het eisniveau, gunningscriterium daarboven; punten per niveau en weging per doel (§4) |
| Wettelijke plichten zonder clausule: "niet gedekt" | Doel zonder eis: "geen meetbare eis in de bronnen", met reden; criterium niet gevraagd: met reden |
| Metis: signaal | Metis per SEAL-eis (toetsbaar, maas, uitsluiting, relevant, en de keuze van het criteriumniveau), alleen signaal (§8) |
| Ambtenaar beoordeelt voorstellen per open plek | De ambtenaar kan het profiel op het Overzicht aanpassen. De Proef berekent de SEAL-eisen daarna opnieuw. Beoordeling per SEAL-eis staat nog open. |

Geen taalmodel beslist het niveau, de criteria of het criteriumniveau.

## 3. Bronnen

- **EU Cloud Sovereignty Framework** (`eu-csf-2025`): de acht doelen, hun bijdragende factoren, de SEAL-definities, de weging per doel in de score (§5, "weighted as below": 15/10/10/15/20/15/10/5%), en "The tender specification defines the minimum Sovereignty Effective Assurance Level of each Sovereignty Objective required in the scope of the tender."
- **CSF-implementatiegids** (`eu-csf-guidance`, p. 10): de tabel "main requirements met by each level from SEAL-2" per doel. In de tekstversie lopen de kolommen door elkaar; de celindeling komt uit de opmaak van de PDF (`CSF_CELLEN`, met `CSF_CELLEN_ONVOLLEDIG` voor wat niet aaneengesloten te citeren is; die tekst staat per doel in `csfCelOnvolledig`, met het label "niet automatisch gecontroleerd"). Een cel die in stukken in de tekstversie staat (bijvoorbeeld SOV-4 bij SEAL-4, SOV-5 bij SEAL-2) staat als anker in letterlijke stukken. De cellen SOV-6 bij SEAL-2 ("HPC is hosted onpremises") en SOV-5 bij SEAL-4 ("EU design, build and compliance check") ontbraken en staan er nu bij.
- **DICTU Toetsingsinstrument Soevereiniteit Clouddiensten** v1.0.1 (`dictu-toetsingsinstrument-2026`): 15 criteria met elk vijf concrete niveaus. Dit zijn de meetbare toetsen.
- Geen bron legt SEAL-niveaus naast DICTU-niveaus. DICTU zegt zelf dat de SEALs van de Commissie pas verschenen nadat het instrument klaar was. Elke koppeling is dus een regel van ons.

## 4. Vaste regels

- **Minimum alleen met anker.** Een minimumeis (knock-out) alleen waar de CSF-tabel het onderwerp op dit of een lager SEAL-niveau noemt. Het criteriumniveau volgt SEAL-n → niveau n+1, tenzij de CSF-tekst een ander niveau aanwijst (`keuze` bij de eis).
- **Stapelen.** Wat SEAL-2 vraagt, geldt ook op SEAL-3 en SEAL-4. Een minimum daalt nooit bij een hoger niveau (test).
- **Vorm.** Tot het eisniveau minimumeis. Hogere niveaus tellen in de gunning: "Sovereignty score is used to compare the offers that have reached the minimum required SEAL." Het streefniveau (K4 in de matrix) voegt gunningscriteria toe, nooit een hoger minimum.
- **Stap omhoog zonder anker (nieuw, 10 dec; beleidskeuze, wacht op goedkeuring, §9).** Noemt de CSF-tabel het onderwerp niet opnieuw op dit SEAL-niveau, dan wordt de stap omhoog volgens n+1 geen minimumeis: het minimum blijft het niveau bij het hoogste anker, het hogere niveau telt in de gunning. Voorbeeld: 5.2.2 op SEAL-3 heeft minimum 3 (anker SEAL-2), niveau 4 (HSM) telt in de gunning. Op SEAL-4 geldt dit ook voor 5.3.4, 5.2.3 en 5.2.2.
- **Nooit knock-out** op vestiging, eigendom, nationaliteit of werkplek van personeel (ook waar de beheercapaciteit zit, 5.5.2) (Aw 2.90 lid 8, richtlijn 2014/24 art. 18 en 25, GPA art. IV; brief §7). Hooguit een gunningscriterium.
- **Geen Nederland-voorkeur.** Een niveau dat iets in Nederland vraagt (5.1.1 niveau 5, 5.2.1 niveau 5, 5.5.2 niveau 5), is nooit een minimum en geeft geen extra punten: art. 18 VWEU geldt ook voor gunningscriteria. Wie zo een niveau haalt, krijgt de punten van het niveau eronder.
- **Geen herkomst als minimum (nieuw).** Een niveau dat een "erkende Europese partij", "erkende EU-partner", "European teams" of voorrang voor Europese klanten vraagt, is nooit een minimum: het minimum zakt naar het hoogste niveau zonder herkomsteis, het herkomstniveau telt alleen in de gunning (Aw 2.76 lid 2-4). Nu: 5.4.1 niveau 5, 5.4.2 niveau 5, 5.4.3 niveau 4, 5.5.1 niveau 4 en 5, logs niveau 5, roadmap niveau 4. Een knock-out met een audit vraagt een onafhankelijke auditor, geaccrediteerd door een nationale accreditatie-instantie (of gelijkwaardig). 5.3.3 ("voor de klant of erkende Europese partij") is géén herkomstniveau: inzage door de klant volstaat.
- **Herkomst niet via de stapelregel (nieuw, motor `10.4`).** "Een hoger niveau telt alleen als ook de voorwaarden van de lagere niveaus gelden" maakt een herkomstniveau niet verplicht: ligt een herkomstniveau onder het hoogste niveau dat telt, dan zegt de toets "Een herkomstniveau (bijvoorbeeld ‘erkende Europese partij’) is geen voorwaarde voor een hoger niveau; daar volstaat een onafhankelijke auditor, geaccrediteerd door een nationale accreditatie-instantie (of gelijkwaardig)." Een herkomst- of Nederland-niveau onder het minimum heeft één status: "telt niet: herkomstniveau (vraagt Europese herkomst, daarom nooit minimum); het minimum ligt hoger" (5.4.3 op SEAL-4, niveau 4), niet ook nog "onder het minimum: uitsluiting".
- **Geen knock-out op Common Criteria (nieuw).** Het EAL-niveau (SOV-7) is op elk SEAL-niveau een gunningscriterium met drempel: CC certificeert producten, geen SaaS-dienst (proportionaliteit, Aw 1.10).
- **Toets citeert de eis, niet de cel.** De toets citeert alleen de zin die bij de eistekst hoort (bijvoorbeeld "Logs recorded in real time in the EU.", niet "EU design AI. Logs recorded …"). De hele cel staat als anker bij de bronnen. Een gunningscriterium leest nooit als verplichting ("Punten in de gunning als de inschrijver … aantoont").
- **Het niveau is een ondergrens (nieuw, motor `10.4`).** De toets van elke minimumeis (ook een eigen toetstekst uit de tabel) eindigt met "Een hoger niveau van de schaal voldoet ook; een beperking in de niveautekst (bijvoorbeeld ‘maar …’) is geen voorwaarde." Zo maakt een citaat als "maar de control plane wordt (deels) extern beheerd" (5.4.1 niveau 3) geen voorwaarde. Heeft een niveau het veld `toets`, dan citeert de toets alleen die zinnen (het positieve deel), niet de volledige niveautekst.
- **Vage termen** in het citaat, de toets en de eistekst worden gemeld (de algemene lijst plus "grotendeels", "hoogover", "op termijn", "veelvuldig", "majority", "real time", "periodiek", "regelmatig"). Waar de bron een getal open laat, staat een open plek: termijn van verwijdering, bewaartermijn en maximale vertraging van logs, termijn van continuïteit bij 5.4.3 niveau 5.
- **Punten per niveau (regel van ons).** 1 punt per gepubliceerd niveau van de schaal: bij een minimumeis 0 punten op het minimum en 1 per niveau erboven, bij een gunningscriterium 0 onder de drempel en 1 vanaf de drempel. Een ontbrekend niveau is geen stap (keten-audit kent alleen 2 en 4: één punt). Een Nederland-niveau telt niet als stap. Onder het minimum: geen punten (uitsluiting). Zonder bewijs: 0 punten, geen uitsluiting. Een gunningscriterium begint met de voorwaarde voor punten; de toets noemt per scorend niveau wat het vraagt, de punten en het bewijs (een hoger niveau omvat de lagere). Heeft de schaal een Nederland-niveau boven het eisniveau, dan zegt de gunningstekst "Elk hoger niveau van de schaal geeft een punt meer, behalve een niveau dat iets in Nederland vraagt (zie de schaal)." De score per doel weegt met de weging uit het CSF (`doel.weging`, aanpasbaar).
- **Score genormaliseerd (nieuw, motor `10.4`, `regels.score`).** "Score per criterium = punten / maxPunten (0–1); score per doel = gemiddelde van de criteria met punten; totaalscore = som van weging × doelscore (weging uit de CSF, aanpasbaar)." Zo domineert een criterium met veel niveaus (5.4.2 personeel, 5.1.2 eigendom) zijn doel niet. Een criterium zonder punten (`maxPunten: null`) en een doel zonder zulke criteria tellen niet mee; de weging wordt herschaald over de doelen die tellen, zodat het totaal 0–1 is. Ontbreekt een weging: gelijke weging, en dat staat in de uitkomst. Een niveau onder het minimum: uitsluiting, geen totaal. Telt geen enkel doel mee: geen totaal (`null`).
- **SEAL-0 en SEAL-1 zonder hoger streefniveau.** SEAL-0 vraagt niets. SEAL-1 vraagt alleen EU-recht uit de definitie.
- **Zekerheid volgens regel** (hoe sterk de CSF-tekst de keuze van dít criteriumniveau steunt; nooit hoger dan 60%, omdat de koppeling van ons is):

| Basis | Zekerheid |
|---|---|
| CSF-tabel noemt het onderwerp bij dit SEAL-niveau | 60% |
| CSF-tabel noemt het onderwerp bij een lager SEAL-niveau en hier geldt hetzelfde criteriumniveau (stapelen) | 60% |
| CSF-tabel noemt het onderwerp bij een lager SEAL-niveau; de stap omhoog volgt de regel n+1 (alleen nog bij een gunningscriterium, bijvoorbeeld 5.1.2 op SEAL-3) | 45% |

Het "lager SEAL-niveau" vergelijkt het effectieve niveau (na de Nederland- en de herkomstregel) met het effectieve niveau bij het hoogste anker. Zo is 5.2.1 op SEAL-4 (minimum 4, want niveau 5 vraagt opslag in Nederland) 60% gestapeld.

## 5. Uitvoer (`maakSealEisen(profiel, { selectie })`)

```
{ versie, regelsVersie, label: 'regel van ons, geen bron', regels, csf,
  doelen: [{ sov, naam, nl, niveau, streef, herkomst, csfCel: [{bronId, citaat}],
             csfCelOnvolledig: [{tekst, bronId, label}], weging: {waarde, citaat, bronId} | null,
             eisIds, nietGevraagd: [{criterium, titel, reden}], geenEisReden, verwanteClausules: [{id, titel}] }],
  eisen:  [{ id: 'seal-3-dictu-5.2.1', sov, sovNaam, criterium: {id, nummer, titel, bronId},
             sealNiveau, streef, vorm: 'minimumeis'|'gunningscriterium', soortRegel,
             niveau, niveauNaam, minimumNiveau, drempel, streefNiveau,
             tekst, toets, schaal: [{niveau, naam, status, citaten: [..], bewijs: {tekst, sterkte, sterkteNaam} | null, punten: n | null,
                                    openPlekken: [{label, soort, grootheid, toelichting}]}], maxPunten: n | null,
             bewijs: {tekst, sterkte, sterkteNaam}, moment, vervolg,
             bronnen: [{bronId, rol, citaat}], anker: {status, seal, hoogsteAnker}, zekerheid: {waarde, regel},
             koppeling: {regel, waarom, keuze}, clausules: [{id, titel, inSelectie, afvalregel}], spanning: string | null,
             waarschuwingen: [..], openPlekken: [..], beslisser: 'regel' }],
  telling: { eisen, minimumeisen, gunningscriteria, nietGevraagd, doelenZonderEis },
  log: [{ wie: 'regel', actie, sov, eisId?, uitkomst }] }
```

Voor alle acht SOV-doelen is een geheel `niveau` van 0 tot en met 4 vereist. `streef` is een optioneel geheel getal van `niveau` tot en met 4. Zonder `streef` geldt `niveau`. Een ongeldig profiel levert een fout op in `maakSealEisen`. De adapter `sealEisenVoor` in `src/seal-meetbaar.js` geeft bij een onbruikbaar profiel `{ uitkomst: null, reden }` terug. De API en PvE-export gebruiken deze adapter. Als een eis pas door het streefprofiel ontstaat, is `streefNiveau` gelijk aan de drempel.

`schaal[].openPlekken` staat bij elk niveau dat telt (minimum of punten), lege array als er geen zijn: zo vraagt een hoger, scorend niveau ook zijn waarde (bijvoorbeeld 5.4.3 niveau 5: de termijn van continuïteit, grootheid `overgangsperiode-sanctie`). `eis.openPlekken` blijft die van het eisniveau.

`regels` bevat ook `stapZonderAnker`, `herkomst`, `geenKnockOut`, `punten`, `weging` en `score`.

`maxPunten`: het hoogste getal in `schaal[].punten`, of `null` als de schaal geen punten geeft (dan telt de eis niet in de score).

`berekenScore(uitkomst, gekozen, { weging }?)` → `{ regel, weging: 'csf'|'aangepast'|'gelijk', wegingUitleg, uitgesloten, uitgeslotenOp, totaal, doelen: [{sov, telt, score, eisen, wegingCsf, weging, gewicht}], eisen: [{eisId, sov, vorm, gekozen, niveau, punten, maxPunten, score, uitgesloten}] }`. Puur; `gekozen` is `{ [eisId]: niveau }`. Geen keuze: 0 punten, geen uitsluiting. Onder het minimum: `uitgesloten`, `totaal: null`. Onbekend eisId of niveau buiten de schaal: fout. Details in `CONTRACT.md` (SEAL-eisen). `koppeling.keuze` kan eindigen op "Lezing: …" (hoe wij een woord uit de bron lezen). `csfCelOnvolledig` heeft het label "tekst uit de opmaak, niet automatisch gecontroleerd".

`alleCitaten()` geeft elk citaat uit de tabel voor de controle (`kort: true` voor citaten korter dan 25 tekens; die worden als letterlijke tekst gecontroleerd).

## 6. De regeltabel (stand 10 dec, `seal-criteria-2026-12-10.4`)

De tabel bevat 23 criteria. Daarvan komen er 15 uit het DICTU-toetsingsinstrument en acht uit het CSF (EU-recht, logs, verwijdering, AI, roadmap, auditbaarheid van de keten, Common Criteria-niveau en duurzaamheid). Voor `csf-ai` staat geen niveau ingesteld, dus `maakSealEisen` levert die eis nog niet op. De tests controleren 328 citaatplaatsen met 185 verschillende citaten. Daarvan gebruiken 23 citaatplaatsen een letterlijke controle voor tekst korter dan 25 tekens.

**Positief deel in de toets (review 3).** Bevat een minimumniveau een beperking ("maar …", "niet alle", "nodig"), dan citeert de toets alleen het positieve deel van de zin (veld `toets` per niveau, letterlijk en gecontroleerd); de beperking is geen voorwaarde. Nu bij 5.2.1 niveau 3, 5.2.2 niveau 3, 5.2.3 niveau 3, 5.3.1 niveau 3 en 4, 5.3.2 niveau 3, 5.3.3 niveau 2, 5.4.1 niveau 3 en 5.5.2 niveau 2 en 3 (5.5.2 is een gunningscriterium: daar staat de zin alleen bij de bronnen).

| Doel | Criteria |
|---|---|
| SOV-1 | 5.1.1 Vestiging (nooit knock-out), 5.1.2 Zeggenschap (nooit knock-out), 5.3.4 Operationele omkeerbaarheid, roadmap (voorrang voor Europese klanten alleen gunning) |
| SOV-2 | EU-recht (ook SEAL-1; recht van een lidstaat, afdwingbaar in de EU), 5.1.3 Toepasselijk recht (vanaf SEAL-3; route (a) concern of (b) gelijkwaardige afscherming naar keuze van de inschrijver, ook voor onderaannemers in bijlage D; exportrestricties als maatregelen met maatstaf, zie 5.4.3), 5.2.3 Juridische toegangsbeveiliging (reikwijdte: niet-Europese verzoeken tot datatoegang; "melden tenzij de wet het verbiedt" voldoet als de melding volgt zodra het verbod vervalt) |
| SOV-3 | 5.2.1 Data residency (niveau 5 "landelijk of on-premise" blijft een Nederland-niveau; bij toegang op afstand van buiten de EU gaat 5.2.1 voor op 5.4.2), 5.2.2 Technische toegangsbeveiliging (marktconsultatie bij niveau 3), logs (niveau 5 "European teams" alleen gunning; vanaf niveau 3 bewijs met loglocaties en maximale vertraging), verwijdering (toezegging bij inschrijving, rapport bij exit), AI (alleen op verzoek) |
| SOV-4 | 5.4.1 EU-infrastructuur en control plane (marktconsultatie bij niveau 3), 5.4.2 Europees personeel (nooit knock-out; opgave per team, geaggregeerd), 5.5.2 Capaciteit (nooit knock-out sinds review 3: waar de capaciteit zit, net als 5.4.2) |
| SOV-5 | 5.4.3 Supply chain resilience (SEAL-2 en 3: niveau 2, "Majority of the supply chains are documented"), auditbaarheid van de keten |
| SOV-6 | 5.3.1 Interoperabiliteit, 5.3.2 Open source (vanaf SEAL-3; marktconsultatie alleen bij niveau 4), 5.3.3 Software transparantie (vanaf SEAL-3; op SEAL-3 niveau 2 met architectuurbeschrijving uit het CSF-anker en toelichting op de broncode, broncode-inzage in de gunning; inzage door de klant volstaat) |
| SOV-7 | Common Criteria-niveau (nooit knock-out), 5.5.1 Screening en training |
| SOV-8 | Duurzaamheid (onderwerpen uit de CSF-omschrijving van SOV-8; niveau 4 nooit knock-out: geen maatstaf in de bronnen, telt op SEAL-4 in de gunning) |

Uitkomst voor de twee casussen (vastgezet in `test/seal-eisen.test.js`):

| Casus | Niveau | Eisen | Minimumeisen | Gunningscriteria | Alleen hier |
|---|---|---|---|---|---|
| BAG Purmerend | SEAL-2 | 17 | 13 | 4 | |
| Zaaksysteem | SEAL-3 | 21 | 17 | 4 | 5.1.3, 5.3.2, 5.3.3, roadmap |

Deze tabel gaat over het **aangenomen** casusniveau. De Proef rekent het profiel met de matrix K×D versie 2 (`casus.kd`):
BAG wordt SEAL-3 (21 eisen: 17 minimum, 4 gunningscriteria) en het zaaksysteem SEAL-3 met streefniveau 4 (22 eisen: 17
minimum, 5 gunningscriteria, 5.1.1 erbij). Het aantal eisen is vastgezet in `test/proef-matrix.test.js`. (De vorige stand
noemde hier 19 minimum; dat was al verouderd: onder `.3` waren het er 18.)

Verschil met `.3` (review 3): alleen 5.5.2 wordt een gunningscriterium (op SEAL-2, 3 en 4 één minimumeis minder en één
gunningscriterium meer). Duurzaamheid blijft een minimumeis, maar op SEAL-4 met minimum niveau 2 in plaats van 4; niveau 4
telt in de gunning. Het aantal eisen en "niet gevraagd" veranderen niet.

| Doel | Eisen | Minimum | Gunning | Gewijzigd |
|---|---|---|---|---|
| SEAL-2 | 17 | 13 (was 14) | 4 (was 3) | 5.5.2: minimum 2 → gunning, drempel 2 |
| SEAL-3, streef 3 | 21 | 17 (was 18) | 4 (was 3) | 5.5.2: minimum 3 → gunning, drempel 3 |
| SEAL-3, streef 4 | 22 | 17 (was 18) | 5 (was 4) | 5.5.2: minimum 3 → gunning, drempel 3, streef 4; duurzaamheid: streefniveau 4 vervalt (minimum op SEAL-4 is nu 2), niveau 4 blijft 1 punt |
| SEAL-4 | 22 | 17 (was 18) | 5 (was 4) | 5.5.2: minimum 4 → gunning, drempel 4; duurzaamheid: minimum 4 → 2, niveau 4 in de gunning |

## 7. Verhouding tot Octavians clausulebibliotheek

Per criterium geeft `clausules` de handmatig gekoppelde ids en hun status in de meegegeven selectie. Het veld `spanning` komt letterlijk uit de regeltabel. De motor vergelijkt de clausuleteksten niet en neemt geen voorrangsbesluit.

- `jurisdictie-3` vereist EU-vestiging. `europese-jurisdictie-uitsluiting` vereist dat de inschrijver en hoofdverwerker uitsluitend onder het recht van een EU- of EER-lidstaat vallen. De regel voor criterium 5.1.1 behandelt vestiging als gunningscriterium.
- `locatie-2` noemt ook metagegevens en logbestanden. Op SEAL-2 geldt de EER. Op SEAL-3 geldt de EU, net als bij criterium 5.2.1.
- De bibliotheek bevat `ict-sleutels-hsm`. Criterium 5.2.2 telt HSM op SEAL-3 mee in de gunning. `keten-4` schrijft broncode-escrow voor.
- De [actuele zaaksysteemselectie](data/selectie-zaaksysteem-saas.json) bevat 78 gekozen eisen en 69 afvallers. `exitplan-3`, `keten-3` en `ketenafhankelijkheid-laag` staan daar bij de gekozen eisen; in de BAG-selectie vallen ze af op niveau (`R-NIVEAU`). De Proef gebruikt de oudere selectie uit de opname.

## 8. Metis per SEAL-eis (signaal)

`voegSealMetisToe` (`src/seal-eisen-metis.js`) geeft elke eis een `metis`-blok. Metis verandert nooit het niveau, de vorm, de tekst, de zekerheid of welke eisen er zijn. Per eis twee losse rondes:

- **Eis-ronde** (1 aanroep): de vier vragen van de ronde per clausule (`CLAUSULE_VRAGEN`), met de SEAL-eis (tekst, toets, bewijs, moment, vorm) op de plaats van de clausule, en van de opdracht naam, tendersoort en SEAL-niveau. Nooit SVB- of ATLAS-velden.
- **Koppelingsronde.** Metis beoordeelt de niveaus van de schaal in beide volgordes. Bij één niveau volstaat één aanroep. Het verzoek gebruikt de CSF-definitie, de toepasselijke CSF-teksten en de beschrijving van het criterium als die beschikbaar is. Voor een eis die alleen door het streefprofiel ontstaat, gebruikt het verzoek het streefniveau. Bij twee aanroepen is de kans het gemiddelde en de spreiding het absolute verschil. De status uit de schaal en het gekozen criteriumniveau gaan niet mee.

| Vlag | Vaste drempel |
|---|---|
| `niet-toetsbaar` | toetsbaar onder 0,5 |
| `maas` | maas 0,5 of hoger |
| `uitsluiting` | uitsluiting 0,5 of hoger |
| `mogelijk-niet-relevant` | relevant onder 0,5 |
| `koppeling-twijfel` | gekozen niveau onder 0,5 |
| `ander-niveau-past-beter` | een ander niveau minstens 0,25 hoger (de vlag noemt welk) |
| `wisselvallig` | spreiding van het gekozen niveau 0,3 of meer |

Mislukt een aanroep, dan is die ronde `niet-gedraaid` met reden, zonder gedeeltelijke kansen. De beoordelingsvolgorde is: eerst gevlagd, dan de laagste kans van het gekozen niveau.

**Opnames** (`ui/proef/seal-metis-<casus>.json`, gelezen met `ui/proef/seal-metis.js`). De lezer geeft geen kansen bij een andere `regelsVersie`. Elke eis in de opname heeft ook een vingerafdruk van haar inhoud: geef `metisVoorEis` de eis mee, dan herkent hij ook een eis die zonder versieverhoging is gewijzigd (of een gewijzigd profiel). Verhoog na een wijziging van de regeltabel `REGELS_VERSIE` en draai Metis per casus opnieuw vanuit `systeem/`.

```
npm run proef:seal-metis -- --casus zaaksysteem-saas --env <map met .env>
npm run proef:seal-metis -- --casus bag-purmerend --env <map met .env>
```

**Live-run** (10 dec 2026, regeltabel `seal-criteria-2026-12-10.4`, motor `seal-eisen-2026-12-10.4`, profiel uit matrix
K × D v2 via `metMatrixProfiel`, 0 fouten). In deze opnames staan beide casussen op SEAL-3. Het zaaksysteem heeft streef 4.
Op de pagina hebben alle 43 eisen status `ok`. In de actieve demo komt het BAG-voorbeeld uit op SEAL-2, zoals
de [voorbeeldtest](../sites/demo/tests/test_voorbeelden.js) controleert.

| | zaaksysteem-saas (22 eisen) | bag-purmerend (21 eisen) |
|---|---|---|
| Aanroepen | 65 | 62 |
| Invoertokens | 71.291 | 67.848 |
| Energie (ongeveer) | 2,20 Wh | 2,20 Wh |
| Eisen gevlagd | 18 | 16 |
| `niet-toetsbaar` / `maas` | 0 / 0 | 0 / 0 |
| `uitsluiting` | 1: 5.1.1 (0,51, gunningscriterium) | 0 |
| `mogelijk-niet-relevant` | 5: 5.1.1, 5.1.2, 5.4.2, ketenaudit, duurzaamheid | 3: 5.1.2, 5.4.2, duurzaamheid |
| `koppeling-twijfel` | 13 | 13 (zelfde eisen en kansen) |
| `ander-niveau-past-beter` | 4 eisen met samen 6 vlaggen. 5.3.4 niveau 5 (0,697), 5.4.3 niveaus 3 en 4 (0,62 en 0,42), 5.3.2 niveau 4 (0,685), 5.3.3 niveaus 4 en 5 (0,38 en 0,551) | idem |
| `wisselvallig` | 5 | 5 |

De koppelingsronde gebruikt geen opdrachtgegevens. De gedeelde eisen kregen in deze twee opnames dezelfde kansen.
Metis vindt minimum niveau 2 voor 5.4.3 en 5.3.3 op SEAL-3 te laag (de herziene tabel
verlaagde die bewust, zie §6). Dat is een signaal voor de goedkeuring, geen wijziging: de regel beslist.

Hoe lezen:

- De kansen zijn niet gekalibreerd en gelden voor deze vraagstelling.
- `koppeling-twijfel` valt vaak (26 van 43): bij vijf niveaus verdeelt Metis zijn kansen. Het sterkste signaal is `ander-niveau-past-beter`.
- Niveau 5 van 5.2.1 vraagt een optie voor opslag in Nederland en is volgens onze regel nooit een minimum. Metis weet dat niet; de vlag zegt het erbij (`nooitMinimum`).
- 5.1.2 Zeggenschap is een gunningscriterium: de vlag `uitsluiting` betekent daar niet dat iemand wordt uitgesloten.
- **De koppeling-ronde is eerlijk verdeeld (sinds `seal-criteria-2026-12-10.2`).** Elke kandidaat krijgt het citaat van zijn niveau mee (`eis.schaal[].citaten`); een niveau zonder citaat in de bron (5.1.3 kent alleen namen) krijgt nummer en naam. Vóór deze versie had alleen het gekozen niveau een citaat; een losse proef met citaten bij alle niveaus gaf toen bij 11 van de 38 eisen andere koppelingsvlaggen.

## 9. Open punten

Ter goedkeuring (beleidskeuzes, goedkeuring Samuel en Octavian):

1. **Stap omhoog zonder anker wordt geen minimum** (§4, `REGELS.stapZonderAnker`). Gevolg: op SEAL-3 blijft 5.2.2 op niveau 3 (HSM telt in de gunning); op SEAL-4 blijven 5.3.4, 5.2.3 en 5.2.2 een niveau lager dan de regel n+1, met het hogere niveau als gunningscriterium.
2. **Herkomst van auditor of team nooit minimum** (§4, `REGELS.herkomst`), ook waar DICTU "erkende Europese partij" schrijft.
3. **Common Criteria nooit knock-out** (§4, `REGELS.geenKnockOut`).
4. **Punten per niveau** (§4, `REGELS.punten`): 1 punt per niveau; een Nederland-niveau geeft geen extra punten (geen 0 als straf: wie het Nederland-niveau haalt, haalt ook het niveau eronder).
5. **5.5.2 Capaciteit nooit knock-out** (review 3, `nooitKnockOut`): het gaat over waar personeel en capaciteit zitten, net als 5.4.2. Gunningscriterium met drempel.
6. **Duurzaamheid op SEAL-4 geen knock-out op niveau 4** (review 3): de bronnen noemen geen EU-schema voor de levenscyclus van clouddiensten. Uitgevoerd als minimum niveau 2 op SEAL-4 (zie `keuze`); de motor kent geen vlag per niveau voor "geen maatstaf".
7. **5.2.1 niveau 5 blijft een Nederland-niveau** (review 3, punt 12): "landelijk" is in een Nederlands instrument opslag in Nederland; on-premise is functioneel, maar de bron zet beide onder één niveau. Alternatief: niveau 5 als functioneel niveau met een punt; dan beloont dat punt ook opslag in Nederland.
8. **Toegang op afstand van buiten de EU** (review 3): 5.2.1 (geen doorgifte) gaat voor; 5.4.2 geeft alleen punten. De EDPB-lezing (toegang op afstand is doorgifte) staat niet in onze bronnen.

Vragen voor de jurist:

- **5.2.3 en een zwijgplicht.** Wij laten "melden, tenzij de wet het verbiedt" voldoen aan de meldplicht (niveau 3 en hoger), als de melding volgt zodra het verbod vervalt en de verzoeken geaggregeerd in een transparantierapport staan. DICTU zegt er niets over. Klopt dat?
- **5.4.2 "ingezetene".** DICTU definieert ingezetene als "een natuurlijke persoon die duurzaam in Nederland verblijft en is ingeschreven in de Basisregistratie Personen (BRP)", maar de niveaus zeggen "ingezetenen (en burger) van de EU". Wij lezen EU-ingezetene; anders zijn niveau 3 tot en met 5 Nederland-niveaus. 5.4.2 is al nooit knock-out.
- **"Enforceable"** (EU-recht) maken wij concreet als: geschillen bij een rechter of arbiter in een lidstaat. Klopt dat als minimum, met Nederlands recht en de Nederlandse rechter als losse contractbepaling (ARBIT/GIBIT)?
- **GPA art. IV.2(a)** ("less favourable treatment … on the basis of the degree of foreign affiliation or ownership") beperkt zich niet tot knock-outs. Mogen eigendom, zeggenschap en burgerschap (5.1.1, 5.1.2, 5.4.2) en herkomstniveaus dan wel in de gunning tellen? (review Opus, punt 2)
- **EU of EER** (5.2.1): de leidende vraag noemt EU, EER en EFTA, de niveaus "binnen de EU"; Octavians locatie-2 vindt de EER genoeg tot SEAL-3. (review Opus, punt 12)

Niet gebouwd, wel genoteerd (Tier 3, uit de reviews van 10 dec):

- **Nieuwe criteria** die de CSF-tabel noemt maar die nog geen eis hebben (review Opus, "Dekking"):
  - meldplicht bij SOV-7 op SEAL-2 ("transparent and immediate feedback of information", factor over breaches): het grootste gat bij BAG;
  - geen onderaannemers in kritieke diensten bij SOV-5 op SEAL-3 ("No subcontractors involved in critical services", nu alleen in `csfCelOnvolledig`);
  - auditrecht ("audits allowed", SOV-7 SEAL-2) als eigen eis; het is nu alleen het anker van 5.5.1;
  - open en gedocumenteerde alternatieven bij SOV-4 op SEAL-2 ("Open and documented alternatives exist");
  - 5.3.4 past ook bij SOV-4 (punt 18).
- **`factoren` vullen** waar een CSF-factor bestaat (5.3.1, 5.3.2, 5.3.3, EU-recht, duurzaamheid; punt 16). Waar een factor de toets draagt (logs, verwijdering, keten-audit) staat hij er al.
- **"Niet gevraagd" voor herkomstfactoren** van SOV-1, SOV-2 en SOV-5: terecht geen eis, maar wel tonen met de reden (review Opus, "Dekking").
- **Zekerheidsklasse "anker op ander onderwerp"**: 60% betekent nu "er staat een anker op dit niveau", niet "het anker steunt dit criteriumniveau". Zwak bij 5.5.1 op SEAL-2 ("audits allowed" gaat over de dienst, niet over screening) en 5.2.3 op SEAL-2 (anker over exportcontrole). Voorstel: een derde klasse onder 60% (review Opus, "Zekerheid" en punt 11).
- **Inhoud van csf-duurzaamheid**: opgelost in review 3. "Energiegebruik, afhankelijkheden en schaarste van grondstoffen" staat letterlijk in de CSF-omschrijving van SOV-8 (nu als bron bij de eis); "openbaar" is weg. De SOV-8-factoren (PUE, circulaire economie) staan nog niet in `factoren`.

Verder:

- **Eigen toets bij 5.1.3 en EU-recht.** De motor gebruikt de eigen `toetsTekst` als basistekst en voegt bij een minimumeis ook de zin over hogere niveaus toe. Een eigen `eisTekst` vervangt de standaard eistekst, inclusief de standaardzin over punten.
- De koppeltabel is een concept: Octavian of een inkoopdeskundige moet hem goedkeuren.
- Het tabblad SEAL-eisen in de Proef toont de Metis-vlaggen en uitklapbare kansen per eis. De opnames zijn opnieuw gemaakt op regeltabel `.4` (zie §8).
- De PvE-export neemt de SEAL-eisen op in JSON en Markdown. De CSV bevat de clausules. Zie [het API-contract](CONTRACT.md#seal-eisen-bij-een-meetbaar) en `src/meetbaar-pve.js`.
- Overlap met Octavians clausules (bijvoorbeeld locatie, exit) tonen we per doel; een tegenstrijdig niveau melden we nog niet automatisch.
