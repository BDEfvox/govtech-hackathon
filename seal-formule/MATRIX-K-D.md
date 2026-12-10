# Eigen matrix: kritikaliteit K1-K4 × gegevens D1-D4 → SEAL-niveau

**Status.** De demo gebruikt versie 2 van onze eigen matrix. Het team stelde de rekenregels op met hulp van AI. Een jurist of inkoopdeskundige heeft ze nog niet getoetst.

## 0. Startwaarden per tendersoort en gegevensgroep

De demo berekent K uit de vaste invoer per tendersoort en begint bij de D-klasse van die soort. [kd-per-soort.yaml](kd-per-soort.yaml) bevat de startwaarden voor 107 soorten en de D-klassen voor zeven gegevensgroepen.

- Antwoorden over kritikaliteit en uitval kunnen K verhogen. De vaste waarde per soort blijft de ondergrens.
- Uit de herkende gegevensgroepen en de startwaarde neemt de demo de hoogste D. Een kolomkop als `BSN` telt als identificatienummer (D3). De demo gebruikt daarvoor geen telling van personen.
- Bij een onbekende tendersoort rekent de demo met K4, geeft ze de melding ‘twijfel’ en begint D op 2. De gegevensgroepen kunnen D verhogen.
- De startwaarden zijn een teamvoorstel. Vaststelling door het Kantoor hoort bij het concept voor die instantie.

## 1. Waar de matrix in de workflow zit

1. De ambtenaar kiest een tendersoort, beantwoordt vragen over uitval en vervangbaarheid en kan gegevens toevoegen.
2. De demo berekent een voorstel met de matrix en de verhogingen hieronder. Voor bepaalde fysieke, facilitaire of inhuurtenders zonder ICT-dienst toont ze alleen de algemene eisen en de eisen voor persoonsgegevens.
3. De ambtenaar kan in de demo een ander SEAL-niveau tussen 0 en 4 kiezen met een naam en een onderbouwing van minstens 20 tekens. Eisenselectie behoudt de eisen die op elk niveau wettelijk gelden.
4. De demo selecteert vaste SMART-eisen op basis van onder meer het niveau en de tendersoort. Daarnaast kan een taalmodel tenderspecifieke eisen voorstellen via `POST /api/tenderspecifiek`.

De niveauberekening gebruikt vaste regels in [matrix.py](matrix.py) en [matrix.js](../sites/demo/js/matrix.js). [tenderniveau.js](../sites/demo/js/tenderniveau.js) verbindt het voorstel met de demo.

## 2. K: hoe lang kunnen we zonder?

Bij de omzetting van de classificatietoets telt de hoogste ingevulde score van B3 (dienstverlening), B4 (wettelijke plicht) en B7 (herstel). De vragen leveren scores van 1 tot 5.

| Klasse | We kunnen er zonder | Hoogste B-score |
|---|---|---|
| **K4** | geen minuut tot hooguit 4 uur | 5 |
| **K3** | hooguit een dag | 4 |
| **K2** | hooguit een week | 3 |
| **K1** | een week tot een maand of langer | 1 of 2 |

**Proceskritikaliteit (stap 0).** Kritiek laat K4 toe. Formeel aangewezen kritieke processen krijgen in deze stap minstens K3. Voor kernprocessen geldt hooguit K3 en voor ondersteunende processen hooguit K2. Bij ‘onbekend’ geeft de toetsomzetting direct K4 en ‘twijfel’.

**Vervangbaarheid.** De vervangtijd begrenst de K-score na stap 0. Vervanging binnen 3 dagen geeft hooguit K1, binnen 2 weken hooguit K2 en binnen 3 maanden hooguit K3. Tot een jaar geldt geen extra begrenzing. Bij langer dan een jaar of onbekende vervangtijd verhoogt de rekenregel K vóór stap 0 met één klasse tot hooguit K3. Een K4 uit de B-score blijft bij die verhoging K4.

## 3. D: wat kan iemand ermee als het op straat ligt?

De toetsomzetting beoordeelt de gegevensset. De hoogste toepasselijke klasse telt.

| Klasse | Mogelijk gevolg | Regel bij toetsomzetting |
|---|---|---|
| **D1** | gegevens zijn openbaar | V8 ja en V1–V7 nee |
| **D2** | hinder of herstelbare schade | V5 of V6 ja, of openbaarheid is niet vastgesteld en er is geen hogere treffer |
| **D3** | zware schade, zoals identiteitsfraude, afpersing of discriminatie | V1, V2, V4 of V7 ja, bijzondere of strafrechtelijke persoonsgegevens, BSN van meer dan 1.000 personen, of financiële of inloggegevens |
| **D4** | levensgevaar of gevaar voor de staat | V3 ja of staatsgeheim |

Ontbreekt een V-antwoord of is het ‘weet-ik-niet’, dan geeft de toetsomzetting voorlopig D4 met ‘twijfel’ als D4 nog niet vaststond. De demo gebruikt voor haar tendervoorstel de startwaarde en de gegevensgroepen uit hoofdstuk 0.

## 4. De matrix (cel = minimumeis)

| | **D1** openbaar | **D2** hinder | **D3** zware schade | **D4** levensgevaar / staat |
|---|---|---|---|---|
| **K1** week of langer zonder | 2 | 2 | 3 | 4 |
| **K2** hooguit een week zonder | 2 | 2 | 3 | 4 |
| **K3** hooguit een dag zonder | 3 | 3 | 3 | 4 |
| **K4** hooguit enkele uren zonder | 3, streef 4 | 3, streef 4 | 3, streef 4 | 4 |

De matrix geeft een eis van minstens SEAL-2. D4 geeft altijd eis 4. Bij K4 en D1–D3 komt SEAL-4 als streefniveau boven op eis 3.

## 5. Wat na de cel nog bovenop komt

- **ATLAS.** Profiel A geeft minstens eis 2 en streef 2, B minstens eis 3 en streef 3, C minstens eis 3 en streef 4.
- **Integriteit.** Een meegegeven integriteitsscore van 5 geeft minstens eis 3. Bij een standaardvoorstel per tendersoort geeft de demo geen integriteitsscore mee.
- **Verzwaring.** Als de invoer verzwaring aangeeft, stijgt de eis met één niveau tot hooguit 3. Een bestaande eis van 4 blijft staan. De bronregels noemen openbare orde, veiligheid, justitie, opsporing, defensie en brongegevens van een basisregistratie.
- **Gevoelig en moeilijk vervangbaar.** Bij D3, minstens K2 en een vervangtijd van meer dan 3 maanden wordt het streefniveau 4.
- **Wettelijk minimum.** De rekenfuncties kunnen een opgegeven wettelijk minimum toepassen. Daar hoort een vindplaats bij. Het tendervoorstel in de demo geeft dit minimum niet aan de matrix door. Wettelijke eisen die altijd gelden, blijven onderdeel van de eisenselectie.
- Het streefniveau is altijd minstens zo hoog als de eis.

## 6. Vervangbaarheid in het tendervoorstel

De demo gebruikt daarnaast een vervangbaarheidsklasse V1–V4. Deze klasse staat los van de V-vragen voor dataclassificatie in hoofdstuk 3.

| Klasse | Antwoord in de demo | Ondergrens |
|---|---|---|
| V1 | binnen een maand | eis 2 |
| V2 | een tot zes maanden | eis 2 |
| V3 | een half jaar tot twee jaar | eis 3 |
| V4 | langer dan twee jaar, of bijna niet | eis 3 met streef 4 |

De startklasse komt uit de vervangtijdband van de tendersoort. Band 0–1 geeft V1, band 2–3 geeft V2 en band 4 geeft V3. Het antwoord van de ambtenaar kan de startklasse verhogen.

## 7. Wat nog moet

De teamvoorstellen voor K, D en vervangbaarheid moeten inhoudelijk worden getoetst. De [methode voor onafhankelijk classificeren](../onderzoek/methode-onafhankelijk-classificeren.md) beschrijft hoe beoordelaars de onderbouwing en hun overeenstemming kunnen vastleggen.

## 8. Wat ATLAS van de SVB toevoegt

De teammatrix gebruikt SEAL-2 als vloer en kan een ATLAS-profiel als extra ondergrens verwerken. De drie profielen zijn vertaald naar de combinaties in hoofdstuk 5. Deze vertaling is een keuze van het team. De SVB-maatregelen staan in [svb-maatregelen.yaml](../contracten/generator/bron/svb-maatregelen.yaml).
