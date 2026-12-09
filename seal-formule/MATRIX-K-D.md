# Eigen matrix: kritikaliteit K1-K4 × gegevens D1-D4 → SEAL-niveau

Concept, opgesteld met hulp van AI. **De definities zijn voorlopig en wachten op bevestiging van Octavian.** Niet getoetst door een inkoopdeskundige of jurist. Dit is onze eigen matrix. Er is niets overgenomen uit de niet-openbare DACC-matrix.

De matrix is de korte vorm van formule versie 3 (`bereken.py`). Een test rekent ruim 5.000 combinaties na: de cel van de matrix is altijd gelijk aan de minimumeis van de formule.

## De matrix (cel = minimumeis)

| | **D1** openbaar of intern | **D2** persoonsgegevens | **D3** zeer gevoelig | **D4** staatsgeheim |
|---|---|---|---|---|
| **K1** ondersteunend of snel vervangbaar | 1 (0 als uitval niets uitmaakt en alles openbaar is) | 2 | 3 | 4 |
| **K2** belangrijk | 2 | 2 | 3 | 4 |
| **K3** kern | 3 | 3 | 3 | 4 |
| **K4** vitaal | 3, streefniveau 4 | 3, streefniveau 4 | 3, streefniveau 4 | 4 |

Het hoogste van de twee assen bepaalt de cel. Bij K4 is het streefniveau 4, maar de harde eis is 3, omdat geen aanbieder SEAL-4 aantoonbaar haalt. Alleen staatsgeheim (D4) of een wettelijk minimum geeft een harde eis op 4.

## Voorlopige definities kritikaliteit

Kritikaliteit is geen enkele vraag. Ze volgt uit vier scores: taak, bereik, tijd en vervangtijd, plus de bondgenoot-regel.

| Klasse | Wat het betekent | Wanneer |
|---|---|---|
| **K1** | Uitval hindert alleen ondersteunend werk, of de dienst is binnen twee weken te vervangen of opnieuw te bouwen. | Uitvalimpact 0 of 1. |
| **K2** | Dienstverlening aan inwoners of bedrijven is merkbaar verstoord. Vervangen kan binnen drie maanden. | Uitvalimpact 2. |
| **K3** | Een wettelijke taak ligt stil, het raakt de hele organisatie of meer, en vervangen duurt langer dan drie maanden. Ook K3: een K2-dienst die niet binnen een jaar te vervangen is. | Uitvalimpact 3, of 2 met vervangtijd langer dan een jaar. |
| **K4** | Vitaal proces (bijvoorbeeld 112 of DigiD), of andere overheden kunnen hun wettelijke taak niet uitvoeren zonder deze dienst. Landelijk of regionaal, binnen een dag voelbaar, en niet snel te vervangen. | Uitvalimpact 4. |

**Vervangbaarheid** begrenst de klasse: wat binnen drie dagen te vervangen is, komt hooguit op K1, binnen twee weken hooguit op K2, binnen drie maanden hooguit op K3. Is uitval binnen een dag al een probleem, dan schuift die grens één klasse op.

**Bondgenoot.** Draait een bondgenoot in de EU een gelijkwaardige dienst en is er een getekend, wederkerig en jaarlijks geoefend verdrag, dan zakt de kritikaliteit één klasse. Dat geldt niet voor K4 en nooit voor de gegevens-as.

## Voorlopige definities gegevens

De vraag is: wat kan een tegenstander met deze gegevens?

| Klasse | Wat het betekent |
|---|---|
| **D1** | Niets van belang. Openbare gegevens of interne gegevens zonder personen. |
| **D2** | Schade voor personen of bedrijven. Gewone persoonsgegevens, ook het BSN, of bedrijfsvertrouwelijk. |
| **D3** | Ernstige schade of chantage. Bijzondere of strafrechtelijke persoonsgegevens, of gemerkt Departementaal Vertrouwelijk. |
| **D4** | Gevaar voor de staatsveiligheid. Staatsgeheim. |

## Wat na de matrix nog bovenop de cel komt
- **Wettelijk minimum.** Schrijft een wet of beleid een niveau voor, dan is dat de ondergrens. De vindplaats is verplicht.
- **Verzwaring.** Systemen voor openbare orde, veiligheid, justitie, opsporing of defensie, en brongegevens van een basisregistratie: één niveau hoger, hooguit 3.
- **Zeer gevoelig en moeilijk vervangbaar.** D3 met een vervangtijd van meer dan drie maanden en minstens K2 krijgt streefniveau 4. De harde eis blijft 3.
- **Het profiel per doel.** De cel is het hoogste niveau. Per soevereiniteitsdoel (SOV-1 tot en met SOV-8) kan de eis lager zijn. Dat rekent `bereken.py` uit.

## Crisisdoel met bondgenoten (beleid, geen rekenregel)
Uitgangspunt is een crisis waarin de EU op zichzelf staat. Niet alles kan meteen op SEAL-4. Het doel is daarom dat elke bondgenoot minstens één functie op SEAL-4 heeft die hij kan delen, en liefst alle. Met een verdrag over die deling kan Nederland prioriteiten stellen: wat een bondgenoot al op 4 heeft en met ons deelt, hoeft hier niet als eerste naar 4. De formule kent hiervoor de bondgenoot-regel. Welke bondgenoot welke functie op 4 heeft, is nog nergens vastgelegd.

## Voorrangsregel
Een SEAL-eis wint altijd van een functionele eis. Botsen ze, dan vervalt of wijzigt de functionele eis, niet de SEAL-eis.

## Aanbeveling definities K en D (9 dec 21:50, voorlopig, wacht op Octavian)

Vraag van Octavian: K volgt uit "hoe lang kunnen we zonder", D uit "wat kan iemand met de gegevens als ze op straat liggen".
Dit is een eigen voorstel. Geen openbare bron legt deze grenzen vast. Niet getoetst door een jurist.

### K: hoe lang kunnen we zonder deze functie?

| Klasse | We kunnen er zonder | Voorbeeld | Invoer `tijd` in de formule |
|---|---|---|---|
| K4 | geen minuut tot hooguit 4 uur | DigiD, meldkamer 112, betalingen | 4 |
| K3 | hooguit 1 dag | uitkeringen betalen, burgerzaken aan de balie | 3 |
| K2 | hooguit 3 dagen | vergunningen, zaaksysteem achterkant | 2 |
| K1 | een week, een maand of langer | archief, enquete, intranet | 0 of 1 |

Twee correcties, beide bestaan al in formule v3:
1. Tijd alleen is niet genoeg. De kassa van de kantine kan ook geen uur uit, maar is geen DigiD. Daarom telt mee hoe zwaar de taak is en hoeveel mensen het raakt. K is nooit hoger dan de taak.
2. Vervangbaarheid. Kunnen wij het zelf in 3 dagen opnieuw bouwen, dan zakt K. Duurt herbouw langer dan een jaar, dan stijgt K met 1 (tot K3).
Een bondgenoot met getekend en geoefend verdrag verlaagt K met 1, nooit K4, nooit D.

### D: wat kan iemand met de gegevens als ze op straat liggen?

| Klasse | Wat kan een ander ermee | Voorbeeld | Invoer `gegevens` |
|---|---|---|---|
| D1 | niets | open data, al openbare stukken | 0 of 1 |
| D2 | hinder: spam, phishing, gezichtsverlies | naam, adres, e-mail, interne notities | 2 |
| D3 | zware schade voor mensen: fraude, afpersing, discriminatie | BSN in bulk, gezondheid, strafrecht, schulden, inloggegevens | 3 |
| D4 | gevaar voor levens of voor de staat | afgeschermde adressen, getuigen, defensie, staatsgeheim, sleutels van vitale systemen | 4 |

D1 geeft het laagste niveau voor het gegevensdeel. Het SEAL-niveau is dan alleen nog zo hoog als K vraagt.

### Matrix (ongewijzigd)

SEAL = de hoogste van K en D. K4 geeft eis 3 en streef 4. D4 geeft eis 4. K1 met D1 geeft 1, of 0 als er echt niets te beschermen valt.

### Alternatief van de coordinator

Grenzen op 1 uur, 1 dag, 1 week. Dat is makkelijker te onthouden, maar vraagt een andere tijdschaal in bereken.py en een nieuwe kalibratie.

## Voorlopig gebouwd 9 dec 21:49 (K en D nog niet af, wacht op Octavian; bondgenoot-regel laten zitten)

De definities uit de tabel "Aansluiting op proceskritikaliteit" zijn voorlopig ingebouwd, met deze grenzen. Octavian werkt K en D nog verder uit (9 dec 22:22). Regels: `matrix-k-d.yaml`, code: `matrix.py`, tests: `test_matrix.py`.

- **K uit de tijd:** tot 4 uur K4, tot 72 uur K3, tot 2 weken K2, langer K1.
- **Stap 0 begrenst K:** Kritiek geeft K3 of K4, Kern K1 of K2, Ondersteunend K1. Botsen tijd en stap 0, dan meldt de site dat en kijkt de proceseigenaar het na. Onbekend geeft geen niveau.
- **D:** zoals in de tabel hierboven: D1 niets, D2 hinder, D3 zware schade, D4 gevaar voor levens of de staat.
- **Matrix:** de cellen zijn gelijk aan `MATRIX` in `bereken.py`, behalve K1 x D1. Dat is hier 0.
- **K4:** eis 3, streefniveau 4. Of K4 een harde eis op 4 wordt, beslist Octavian nog. De schakelaar is `k4_harde_eis_4`.
- **Bondgenoot:** ongewijzigd en alleen in `bereken.py`. De directe matrix gebruikt de bondgenoot-regel niet.
## Aansluiting op proceskritikaliteit, stap 0 van het classificatiemodel (9 dec 21:55, voorlopig)

Octavian gaf stap 0: Kritiek, Kern, Ondersteunend, Onbekend. Voorstel: stap 0 kiest de groep, de tijd kiest de klasse.

| Klasse | Stap 0 | We kunnen er zonder | Voorbeeld |
|---|---|---|---|
| K4 | Kritiek | geen minuut tot hooguit 4 uur | DigiD, meldkamer 112 |
| K3 | Kritiek | hooguit 3 dagen (de 72 uur uit stap 0), geen betrouwbare terugval | uitkeringen betalen, burgerzaken |
| K2 | Kern | dagen tot weken, tijdelijk op te vangen | vergunningen, zaaksysteem |
| K1 | Ondersteunend | een maand of langer | planning, rapportage, intranet |
| geen | Onbekend | nog niet bekend | proceseigenaar laat het uitzoeken, de site geeft nog geen niveau |

Deze tabel vervangt de K-tabel hierboven als Octavian ja zegt.
Verschil met bereken.py v3: een Kritiek proces dat 1 tot 3 dagen gemist kan worden komt nu op K2, tenzij het veel mensen raakt. In dit voorstel wordt dat K3. Dat is nog niet gebouwd.
In de formule is stap 0 de invoer `taak` (Ondersteunend 1, Kern 2, Kritiek 3 of 4). Vervangbaarheid en bondgenoot blijven zoals ze zijn.
