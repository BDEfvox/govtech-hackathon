# Ontwerp: van SEAL-niveau naar SEAL-eisen

Stand: 10 dec 2026, nacht. Concept van het team, opgesteld met hulp van AI. Niet getoetst door een jurist of inkoopdeskundige.

## 1. Waar dit in de keten zit

1. **Niveau bepalen.** Octavians matrix K×D (PR 20, voorlopig) geeft het SEAL-niveau en een streefniveau. Het niveauprofiel (`maakNiveauprofiel`) zet dat op alle acht soevereiniteitsdoelen SOV-1..8. Een lager niveau per doel is formule v3 (PR 16), nog niet op main.
2. **Van niveau naar eisen (dit ontwerp).** Per doel en niveau maken vaste regels meetbare eisen uit openbare bronnen.
3. **Clausules meetbaar maken** (`ONTWERP-MEETBAAR.md`). Octavians clausules (contractartikelen) blijven apart; per doel tonen we welke gekozen clausules hetzelfde doel noemen.

## 2. Zelfde werkwijze als de andere eisen

| Stap in de meetbaar-stroom | Hier |
|---|---|
| Regeltabel kiest de bronnen per open plek (`MEETREGELS`) | Regeltabel `SEAL_CRITERIA` (`src/seal-criteria.js`) kiest per doel de criteria en per SEAL-niveau het criteriumniveau |
| Waarde uit een letterlijk citaat, gecontroleerd door code | Eistekst = letterlijk citaat van het criteriumniveau; elk citaat gecontroleerd met `vindCitaat` (test) |
| Zekerheid volgens vaste regel | Zekerheid volgens vaste regel: 60% of 45% (§4) |
| Bewijs en bewijsmoment (`BEWIJSREGELS`) | Per criterium eigen bewijs met sterkte 1-5 (brief §8.5), moment en vervolg |
| SOV-doel en vorm uit het profiel | Vorm: minimumeis tot het eisniveau, gunningscriterium daarboven |
| Wettelijke plichten zonder clausule: "niet gedekt" | Doel zonder eis: "geen meetbare eis in de bronnen", met reden; criterium niet gevraagd: met reden |
| Metis: signaal | Metis per SEAL-eis (toetsbaar, maas, uitsluiting, relevant, en de keuze van het criteriumniveau), alleen signaal (§8) |
| Ambtenaar beoordeelt | Ambtenaar beoordeelt elke eis (akkoord, ander niveau met reden, afwijzen) |

Geen taalmodel beslist het niveau, de criteria of het criteriumniveau.

## 3. Bronnen

- **EU Cloud Sovereignty Framework** (`eu-csf-2025`): de acht doelen, hun bijdragende factoren, de SEAL-definities, en "The tender specification defines the minimum Sovereignty Effective Assurance Level of each Sovereignty Objective required in the scope of the tender."
- **CSF-implementatiegids** (`eu-csf-guidance`, p. 10): de tabel "main requirements met by each level from SEAL-2" per doel. In de tekstversie lopen de kolommen door elkaar; de celindeling komt uit de opmaak van de PDF (`CSF_CELLEN`, met `CSF_CELLEN_ONVOLLEDIG` voor wat niet aaneengesloten te citeren is).
- **DICTU Toetsingsinstrument Soevereiniteit Clouddiensten** v1.0.1 (`dictu-toetsingsinstrument-2026`): 15 criteria met elk vijf concrete niveaus. Dit zijn de meetbare toetsen.
- Geen bron legt SEAL-niveaus naast DICTU-niveaus. DICTU zegt zelf dat de SEALs van de Commissie pas verschenen nadat het instrument klaar was. Elke koppeling is dus een regel van ons.

## 4. Vaste regels

- **Minimum alleen met anker.** Een minimumeis (knock-out) alleen waar de CSF-tabel het onderwerp op dit of een lager SEAL-niveau noemt. Het criteriumniveau volgt SEAL-n → niveau n+1, tenzij de CSF-tekst een ander niveau aanwijst (`keuze` bij de eis).
- **Stapelen.** Wat SEAL-2 vraagt, geldt ook op SEAL-3 en SEAL-4. Een minimum daalt nooit bij een hoger niveau (test).
- **Vorm.** Tot het eisniveau minimumeis. Hogere niveaus tellen in de gunning: "Sovereignty score is used to compare the offers that have reached the minimum required SEAL." Het streefniveau (K4 in de matrix) voegt gunningscriteria toe, nooit een hoger minimum.
- **Nooit knock-out** op vestiging, eigendom of nationaliteit van personeel (Aw 2.90 lid 8, richtlijn 2014/24 art. 18 en 25, GPA art. IV; brief §7). Hooguit een gunningscriterium.
- **Geen Nederland-voorkeur.** Een niveau dat iets in Nederland vraagt, is nooit een minimum.
- **SEAL-0:** geen eisen. **SEAL-1:** het CSF geeft per doel niets; alleen de eis over EU-recht uit de definitie.
- **Zekerheid volgens regel** (hoe sterk de CSF-tekst de keuze van dít criteriumniveau steunt; nooit hoger dan 60%, omdat de koppeling van ons is):

| Basis | Zekerheid |
|---|---|
| CSF-tabel noemt het onderwerp bij dit SEAL-niveau | 60% |
| CSF-tabel noemt het onderwerp bij een lager SEAL-niveau en hier geldt hetzelfde criteriumniveau (stapelen) | 60% |
| CSF-tabel noemt het onderwerp bij een lager SEAL-niveau; de stap omhoog volgt de regel n+1 | 45% |

## 5. Uitvoer (`maakSealEisen(profiel, { selectie })`)

```
{ versie, regelsVersie, label: 'regel van ons, geen bron', regels, csf,
  doelen: [{ sov, naam, nl, niveau, streef, herkomst, csfCel: [{bronId, citaat}],
             eisIds, nietGevraagd: [{criterium, titel, reden}], geenEisReden, verwanteClausules: [{id, titel}] }],
  eisen:  [{ id: 'seal-3-dictu-5.2.1', sov, sovNaam, criterium: {id, nummer, titel, bronId},
             sealNiveau, streef, vorm: 'minimumeis'|'gunningscriterium', soortRegel,
             niveau, niveauNaam, minimumNiveau, drempel, streefNiveau,
             tekst, toets, schaal: [{niveau, naam, status}],
             bewijs: {tekst, sterkte, sterkteNaam}, moment, vervolg,
             bronnen: [{bronId, rol, citaat}], anker: {status, seal}, zekerheid: {waarde, regel},
             koppeling: {regel, waarom, keuze}, waarschuwingen: [..], openPlekken: [..], beslisser: 'regel' }],
  telling: { eisen, minimumeisen, gunningscriteria, nietGevraagd, doelenZonderEis },
  log: [{ wie: 'regel', actie, sov, eisId?, uitkomst }] }
```

`alleCitaten()` geeft elk citaat uit de tabel voor de controle.

## 6. De regeltabel (stand 10 dec)

24 criteria: de 15 van het DICTU-toetsingsinstrument en negen onderwerpen die alleen de CSF-tabel noemt (EU-recht, logs, verwijdering, AI, roadmap, auditbaarheid van de keten, Common Criteria-niveau, duurzaamheid). `csf-ai` wordt nooit vanzelf gevraagd: de invoer weet nog niet of de dienst AI gebruikt. 196 citaten, alle gecontroleerd.

| Doel | Criteria |
|---|---|
| SOV-1 | 5.1.1 Vestiging (nooit knock-out), 5.1.2 Zeggenschap (nooit knock-out), 5.3.4 Operationele omkeerbaarheid, roadmap |
| SOV-2 | EU-recht (ook SEAL-1), 5.1.3 Toepasselijk recht (vanaf SEAL-3), 5.2.3 Juridische toegangsbeveiliging |
| SOV-3 | 5.2.1 Data residency, 5.2.2 Technische toegangsbeveiliging, logs, verwijdering, AI (alleen op verzoek) |
| SOV-4 | 5.4.1 EU-infrastructuur en control plane, 5.4.2 Europees personeel (nooit knock-out), 5.5.2 Capaciteit |
| SOV-5 | 5.4.3 Supply chain resilience, auditbaarheid van de keten |
| SOV-6 | 5.3.1 Interoperabiliteit, 5.3.2 Open source (vanaf SEAL-3), 5.3.3 Software transparantie (vanaf SEAL-3) |
| SOV-7 | Common Criteria-niveau, 5.5.1 Screening en training |
| SOV-8 | Duurzaamheid |

Uitkomst voor de twee casussen (vastgezet in `test/seal-eisen.test.js`):

| Casus | Niveau | Eisen | Minimumeisen | Gunningscriteria | Alleen hier |
|---|---|---|---|---|---|
| BAG Purmerend | SEAL-2 | 17 | 15 | 2 | |
| Zaaksysteem | SEAL-3 | 21 | 19 | 2 | 5.1.3, 5.3.2, 5.3.3, roadmap |

Deze tabel gaat over het **aangenomen** casusniveau. De Proef rekent het profiel met de matrix K×D versie 2 (`casus.kd`):
BAG wordt SEAL-3 (21 eisen: 19 minimum, 2 gunningscriteria) en het zaaksysteem SEAL-3 met streefniveau 4 (22 eisen: 19
minimum, 3 gunningscriteria, 5.1.1 erbij). Vastgezet in `test/proef-matrix.test.js`.

## 7. Verhouding tot Octavians clausulebibliotheek

Per criterium staan de verwante clausules (`clausules`, met of ze in de selectie zitten) en een gevonden `spanning`. Belangrijkste spanningen:
- `jurisdictie-3` en `europese-jurisdictie-uitsluiting` maken EU-vestiging tot (toelatings)eis; onze regel maakt vestiging nooit knock-out.
- `locatie-2` (SEAL-2 en 3) noemt metadata en logs niet; onze eis vraagt die op SEAL-3 in de EU. Bij tegenspraak wint de SEAL-eis.
- Geen clausule over 5.5.2 Capaciteit, HSM/HYOK, Common Criteria of duurzaamheid voor ICT. Open source alleen in `keten-4` (SEAL-4).
- In de selectie voor het zaaksysteem vallen `exitplan-3`, `keten-3` en `ketenafhankelijkheid-laag` af op R-OMVANG.

## 8. Metis per SEAL-eis (signaal)

`voegSealMetisToe` (`src/seal-eisen-metis.js`) geeft elke eis een `metis`-blok. Metis verandert nooit het niveau, de vorm, de tekst, de zekerheid of welke eisen er zijn. Per eis twee losse rondes:

- **Eis-ronde** (1 aanroep): de vier vragen van de ronde per clausule (`CLAUSULE_VRAGEN`), met de SEAL-eis (tekst, toets, bewijs, moment, vorm) op de plaats van de clausule, en van de opdracht naam, tendersoort en SEAL-niveau. Nooit SVB- of ATLAS-velden.
- **Koppeling-ronde** (2 aanroepen): "Is kandidaat n (niveau k, “naam”) het minimum dat bij SEAL-s voor dit doel past?" Kandidaten zijn alle niveaus van de schaal; context is de CSF-definitie van SEAL-s en de CSF-tekst bij dit doel. Beide volgordes; kans is het gemiddelde, spreiding het verschil. De status uit de schaal en ons gekozen niveau gaan niet mee.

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

**Opnames** (`ui/proef/seal-metis-<casus>.json`, gelezen met `ui/proef/seal-metis.js`). De lezer geeft geen kansen bij een andere `regelsVersie`. Elke eis in de opname heeft ook een vingerafdruk van haar inhoud: geef `metisVoorEis` de eis mee, dan herkent hij ook een eis die zonder versieverhoging is gewijzigd (of een gewijzigd profiel). Na een wijziging van de regeltabel: verhoog `REGELS_VERSIE` en draai Metis opnieuw, per casus:

```
npm run proef:seal-metis -- --casus zaaksysteem-saas --env <map met .env>
npm run proef:seal-metis -- --casus bag-purmerend --env <map met .env>
```

**Live-run** (9 dec 2026, regeltabel `seal-criteria-2026-12-10.1` met 24 criteria, 0 fouten). Deze run is gedaan op het
aangenomen casusniveau. Sinds de matrix versie 2 hebben 20 van de 22 eisen van het zaaksysteem en geen van de 21 eisen van
BAG nog een geldig signaal; draai Metis opnieuw met de opdrachten hierboven:

| | zaaksysteem-saas (21 eisen) | bag-purmerend (17 eisen) |
|---|---|---|
| Aanroepen | 62 | 50 |
| Invoertokens | 58.240 | 47.728 |
| Energie (ongeveer) | 0,69 Wh | 0,55 Wh |
| Eisen gevlagd | 13 | 14 |
| `niet-toetsbaar` | 0 | 0 |
| `maas` | 1: 5.4.2 (0,51) | 0 |
| `uitsluiting` | 1: 5.1.2 (0,59) | 1: 5.1.2 (0,51) |
| `mogelijk-niet-relevant` | 4: 5.1.2, 5.4.2, 5.3.3, EAL | 7: 5.1.2, 5.4.1, 5.4.2, 5.4.3, ketenaudit, EAL, duurzaamheid |
| `koppeling-twijfel` | 11 | 8 |
| `ander-niveau-past-beter` | 4: 5.4.1 niveau 3 (0,81), 5.3.2 niveau 4 (0,73), 5.3.4 niveau 5 (0,71), 5.2.1 niveau 5 (0,61) | 1: 5.2.1 niveau 5 (0,62) |
| `wisselvallig` | 5 | 4 |

Hoe lezen:

- De kansen zijn niet gekalibreerd en gelden voor deze vraagstelling.
- `koppeling-twijfel` valt vaak (19 van 38): bij vijf niveaus verdeelt Metis zijn kansen. Het sterkste signaal is `ander-niveau-past-beter`.
- Niveau 5 van 5.2.1 vraagt een optie voor opslag in Nederland en is volgens onze regel nooit een minimum. Metis weet dat niet; de vlag zegt het erbij (`nooitMinimum`).
- 5.1.2 Zeggenschap is een gunningscriterium: de vlag `uitsluiting` betekent daar niet dat iemand wordt uitgesloten.
- **Grens: de koppeling-ronde is niet eerlijk verdeeld.** Alleen het gekozen niveau heeft een citaat in `eis.bronnen`; de andere kandidaten krijgen nummer en naam. Een losse proef met citaten bij alle niveaus (niet opgenomen) gaf bij 11 van de 38 eisen andere koppelingsvlaggen, met verschillen in kans tot 0,38. Lees de koppelingsvlaggen daarom als aanleiding om te kijken, niet als uitkomst.

## 9. Open punten

- De koppeltabel is een concept: Octavian of een inkoopdeskundige moet hem goedkeuren.
- SEAL-niveau per doel (formule v3) staat niet op main: nu krijgt elk doel het matrixniveau.
- De pagina toont de Metis-kansen nog niet, en de beoordeling door de ambtenaar volgt in een volgende stap.
- Het uitvoercontract geeft alleen het citaat van het gekozen niveau. Met citaten bij elk niveau van de schaal wordt de koppeling-ronde eerlijk; daarna Metis opnieuw draaien (§8).
- Overlap met Octavians clausules (bijvoorbeeld locatie, exit) tonen we per doel; een tegenstrijdig niveau melden we nog niet automatisch.
