# SEAL-formule versie 2.1: rapport voor de jury

> **Historisch.** Stand 9 december 2026. Dit rapport beschrijft formule v2.1. De huidige demo gebruikt de [matrix K × D](MATRIX-K-D.md).

**Concept, opgesteld met hulp van AI. Niet getoetst door een inkoopdeskundige of jurist. Geen juridisch advies.** De formule is indicatief. Ze vervangt de officiële classificatietoets niet. Wettelijke minimumeisen blijven de ondergrens.

Labels: **[bron]** staat in een openbare bron. **[gemeten]** is door ons geteld of berekend. **[aanname]** is onze eigen keuze. Uit de niet-openbare DACC-matrix is niets gebruikt.

## 1. De formule in vijf stappen

**Stap 0, scope.** Het SEAL-framework gaat over clouddiensten **[bron]**. Eerst vraag je dus: host of beheert de leverancier de dienst? Cloud heeft acht doelen, beheer vijf, software die je zelf draait zes. Bij advies, inhuur, losse hardware en drukwerk geeft de formule geen SEAL-niveau **[aanname]**.

**Stap 1, uitvalimpact U.** Wat gebeurt er als de leverancier stopt, bijvoorbeeld door een buitenlandse sanctie of wet? U is zo zwaar als de taak, maar alleen als het ook breed of snel voelbaar is. In formule: U = min(taak, max(bereik, tijd)). Een geoefende uitwijk (laatste 12 maanden) telt één tijdband af **[aanname]**.

**Stap 2, gegevens G.** Van 0 (openbaar) tot 4 (staatsgeheim). G telt alleen mee als de leverancier erbij kan, dus bij cloud en beheer **[aanname]**.

**Stap 3, afhankelijkheid van één leverancier K.** K is 1 als het contract vastzit (vervangen kost meer dan 12 maanden en er is geen exitregeling of een lange looptijd). K is ook 1 als drie of meer functies bij één leverancier draaien. K tilt het niveau hooguit tot 3 **[aanname]**.

**Stap 4, profiel per doel.** Elk van de acht doelen (SOV-1 tot en met SOV-8) krijgt een eigen niveau uit U, G en K. Daarna volgt de vorm. Op SOV-2, 3, 4 en 7 kan een minimumeis gelden (knock-out), vanaf niveau 2 en hooguit 3. De rest is streefwaarde in de gunning **[aanname]**. Een aanbieder voldoet als hij op elk doel met een eis het niveau van dat doel haalt. Dat sluit aan op het framework: per doel een minimum, plus een Sovereignty Score als gunningscriterium **[bron]**.

**Waarom geen taalmodel?** De regels zijn vaste rekensommen op scores die een mens invult, dus dezelfde invoer geeft altijd dezelfde uitkomst.

## 2. Voorbeelden, nagerekend

Alle 14 voorbeelden uit de YAML, berekend met `bereken.py` **[gemeten]**. Het hoofdniveau is het hoogste streefniveau. Het eisniveau is de hoogste minimumeis. Doelen zonder eis staan in de gunning.

| Voorbeeld | U | G | Hoofd (streef) | Eis | Eis geldt op |
|---|---|---|---|---|---|
| DigiD valt uit | 4 | 2 | 4 | 3 | SOV-2, 3, 4, 7 op 3; gunning naar 4 |
| Zaaksysteem gemeente | 2 | 2 | 2 | 2 | SOV-2, 3, 4, 7 |
| Zaaksysteem, vastzittend contract | 2 | 2 | 3 | 3 | SOV-4 op 3; SOV-2, 3, 7 op 2 |
| Burgerzaken gemeente (BRP) | 3 | 2 | 3 | 3 | SOV-2, 3, 4, 7 |
| Kaartviewer open data | 1 | 0 | 1 | 0 | geen eis, alleen gunning |
| Uitval maakt niet uit | 0 | 0 | 0 | 0 | niets |
| Rijksbrede lunch-app, altijd aan | 1 | 1 | 1 | 0 | geen eis, alleen gunning |
| Lage impact, medische gegevens | 1 | 3 | 3 | 3 | SOV-2, 3, 7 |
| Meldkamer met beproefde uitwijk | 3 | 2 | 3 | 3 | SOV-2, 4, 7 op 3; SOV-3 op 2 |
| Open kaart politie | 1 | 0 | 2 | 2 | SOV-2, 3, 4, 7 (door de verzwaring voor veiligheid) |
| Hosting 126 applicaties | 2 | 3 | 3 | 3 | SOV-2, 3, 4, 7 |
| Inhuur programmeurs | 1 | 0 | geen SEAL | geen | scope "geen" |
| Applicatiebeheer zonder hosting | 2 | 2 | 2 | 2 | SOV-2, 3, 4, 7 |
| Wettelijk minimum 3 | 1 | 1 | 3 | 3 | SOV-2, 3, 4, 7 |

Alle hoofdniveaus kloppen met de verwachting in de YAML. Bij DigiD is het hoofdniveau 4 maar de eis 3 (punt 4).

## 3. Tabel uitvalimpact bij gegevens

Berekend met scope cloud en alle overige invoer op 0. Taak, bereik en tijd zijn gelijk aan U **[gemeten]**. Cel: hoofdniveau (eisniveau).

| Gegevens \ U | 0 | 1 | 2 | 3 | 4 |
|---|---|---|---|---|---|
| 0 openbaar | 0 (0) | 1 (0) | 2 (2) | 3 (3) | 4 (3) |
| 1 intern | 1 (0) | 1 (0) | 2 (2) | 3 (3) | 4 (3) |
| 2 persoonsgegevens | 2 (2) | 2 (2) | 2 (2) | 3 (3) | 4 (3) |
| 3 bijzonder | 3 (3) | 3 (3) | 3 (3) | 3 (3) | 4 (3) |
| 4 staatsgeheim | 4 (4) | 4 (4) | 4 (4) | 4 (4) | 4 (4) |

Eerlijk gezegd: het hoofdniveau is het hoogste van U en G. Contract en concentratie tillen het soms tot 3. De meerwaarde zit niet in dat getal, maar in het profiel per doel en in de vorm (eis of gunning): daarmee weet je wat je waar mag eisen **[aanname]**. Let op: bij gewone persoonsgegevens (G = 2) is de eis altijd minstens 2. Dat werkt als een vloer SEAL-2, ook al nemen we de EC-vloer niet letterlijk over.

## 4. Bronnen, metingen en aannames

**Uit bronnen [bron].**
- Het framework zelf: SEAL-0 tot 4, acht doelen, per doel een minimum, daarnaast een Sovereignty Score. Het totaal van een aanbieder is het laagste niveau over de doelen. Bron: [EC Implementation Guidance](https://commission.europa.eu/document/download/2ad80a48-166f-4c77-a513-80c53ca2a128_en).
- **EC Cloud III** (tot 180 mln euro): minimum SEAL-2 voor alles. Gegund in 2026 aan vier contracten: de groep van Post Telecom, STACKIT en Scaleway op SEAL-3 en de groep van Proximus op SEAL-2. Niemand haalde SEAL-4. Bronnen: [Commissie](https://commission.europa.eu/news-and-media/news/commission-advances-cloud-sovereignty-through-strategic-procurement-2026-04-17_en), [Publicatiebureau](https://op.europa.eu/en/web/public-procurement/procurement-details/-/procurement/6c8a78ba-14f1-47c2-ac1c-42d4431cab7e).
- **Rijk, NDS Cloud-rapport** (Gartner, 30 apr. 2026): ambitie minimaal SEAL-4 voor IaaS en PaaS tot en met Departementaal Vertrouwelijk. SOV-5 en SOV-6 genuanceerd, SOV-8 buiten SEAL. Bronnen: [Gartner-rapport](https://zoek.officielebekendmakingen.nl/blg-1263101.pdf), [Tweede Kamer 2026D34381](https://www.tweedekamer.nl/downloads/document?id=2026D34381).
- **CADA-voorstel** (Cloud and AI Development Act, 3 juni 2026, nog geen wet): vier eigen niveaus. Voor openbare orde, defensie, justitie en rechtshandhaving zijn alleen niveau 2 tot 4 toegestaan. Dat zijn geen SEAL-niveaus. Bronnen: [activeMind](https://www.activemind.legal/guides/cada/), [Pinsent Masons](https://www.pinsentmasons.com/out-law/analysis/expect-sovereignty-bigger-factor-eu-cloud-procurements).
- Rijkscloudbeleid 3 juli 2026: brongegevens van BRP en BRK niet in een publieke cloud ([Rijksoverheid](https://www.rijksoverheid.nl/actueel/nieuws/2026/07/03/strengere-regels-voor-het-gebruik-van-clouddiensten-door-de-rijksoverheid)).
- NCTV: vitale processen (112, digitale overheidsprocessen) en duurbanden. Bron: [Kamerstukbijlage](https://zoek.officielebekendmakingen.nl/blg-1050809.pdf). BIO2 kent geen vaste gegevensklassen meer: [Staatscourant](https://zoek.officielebekendmakingen.nl/stcrt-2026-7416.pdf).
- Geen enkele openbare bron koppelt uitvalimpact of dataklasse rechtstreeks aan een SEAL-niveau. Daarom is dit een eigen voorstel.

**Gemeten.** De voorbeelden, de 44 tests en de TenderNed-kalibratie (punt 6).

**Eigen aanname.** Alle schalen (taak, bereik, tijd, gegevens), de formule voor U, K, welke factor welk doel stuurt, welke doelen een eis zijn, de grens van 12 maanden bij contract, de verzwaring voor veiligheid en basisregistraties, en alle standaardwaarden per tendersoort.

**Waarom de eis op 3 is begrensd en niveau 4 een streefwaarde is.** Het Rijk wil SEAL-4 **[bron]**. Maar de EC stelde maar SEAL-2 als minimum, drie winnaars zaten op SEAL-3 en niemand haalde SEAL-4 **[bron]**. Een knock-out op een niveau dat niemand aantoonbaar haalt sluit alle aanbieders uit en is moeilijk proportioneel te noemen **[aanname]**. Daarom is een eis hooguit 3, tenzij de gegevens staatsgeheim zijn of een wet niveau 4 voorschrijft. Bij streefniveau 4 wordt het: eis op 3, gunning naar 4. Zo blijft de ambitie zichtbaar en kunnen SEAL-3-aanbieders meedingen.

## 5. Hoe de formule is aangevallen

Er waren twee kritiekrondes met drie critici: een jurist en jurylid, een CISO met rekenwerk en een reviewer van versie 2.

- Versie 1 scoorde **23 van 25** op een lijst van 25 overheidssystemen. Versie 2 scoorde **24 van 25**. De lijst is door een criticus zelf opgesteld en is dus geen onafhankelijke toets. Het systeem dat mist is politie opsporing: verwacht 4, formule 3.
- Wijzigingen in versie 2: profiel per doel in plaats van één getal; stap 0 scope; U nooit hoger dan de taak; contract en concentratie tellen bij elk niveau; wettelijk minimum als aparte invoer; BSN alleen is gegevens 2; motivering en marktverkenning vanaf niveau 3.
- Wijzigingen in versie 2.1: minimumeis alleen op SOV-2, 3, 4 en 7, vanaf niveau 2 en hooguit 3; U eenvoudiger geschreven met dezelfde uitkomst; verzwaring voor veiligheid is één niveau, hooguit 3; scope beheer en software scherper.
- **44 tests groen** **[gemeten]**.
- **Geen sprongen van twee niveaus meer.** De reviewer vond er bij versie 2 nog 2.578, allemaal via de ondergrens. Versie 2.1 maakt de ondergrens één niveau. Een nieuwe doorrekening over alle combinaties is niet gedaan **[aanname]**.
- **De uitkomst daalt nooit als een factor stijgt.** Reviewer: 0 uitzonderingen bij versie 2. Alleen uitwijk verlaagt, en dat is bedoeld **[gemeten]**.

## 6. Kalibratie op TenderNed

**0 van 75.758 aankondigingen noemt een SEAL-niveau** (2016 tot en met okt. 2026). Twee noemen het woord soeverein **[gemeten]**. We kunnen de formule dus niet toetsen aan wat inkopers werkelijk eisen.

Wat we wel deden: de formule toepassen op **7.815** tenders **[gemeten]**.

| Scope | Aantal | Deel |
|---|---|---|
| cloud | 2.810 | 36,0% |
| beheer | 1.146 | 14,7% |
| software | 185 | 2,4% |
| geen SEAL-uitkomst | 3.674 | 47,0% |

Van de 4.141 tenders met een uitkomst: SEAL-1 491 (11,9%), SEAL-2 2.402 (58,0%), SEAL-3 1.198 (28,9%), SEAL-4 50 (1,2%). Met alle contracten vastzittend gaat 82,0% naar SEAL-3 **[gemeten]**.

**Waarom dit geen bewijs is.** Taak, tijd en gegevens komen uit een standaardwaarde per tendersoort die wij zelf hebben gekozen, en bereik komt uit het soort organisatie. De verdeling volgt dus grotendeels uit onze eigen aannames **[aanname]**.
De CISO telde dat 96,8% van de rijen geen signaalwoord had en dus alleen van soort en organisatie afhangt. De kalibratie laat alleen zien dat de formule niet alles hoog inschaalt.

## 7. Wat nog niet is opgelost

1. **Niet getoetst door een inkoopdeskundige of jurist.** Niemand buiten ons team heeft de schalen of drempels beoordeeld.
2. **Geen openbare bron koppelt uitval aan SEAL.** De hele brug van uitvalimpact naar niveau is een eigen voorstel **[bron]**.
3. **Schalen blijven een oordeel van de invuller.** Twee inkopers kunnen een zaaksysteem als taak 2 of 3 scoren. Daarom scoren meerdere mensen onafhankelijk, met een zin uitleg per score, en volgt consensus.
4. **Dep.V staat op gegevens 3, terwijl het Rijk SEAL-4 ambieert.** We nemen dat niet over omdat niemand SEAL-4 aantoonbaar levert. Dit blijft een spanning.
5. **Proportionaliteit en non-discriminatie.** Een SEAL-3-eis komt in de praktijk neer op alleen EU-aanbieders. Elke aanbesteding heeft daarvoor een eigen motivering en marktverkenning nodig. De formule geeft die niet. Derde landen (GPA, artikel 25, Kolin-arrest, IPI) zijn niet behandeld.
6. **Webbronnen zijn via samenvattingen gelezen.** Alleen de pdf van het framework hebben we zelf nagelezen. Controleer getallen in het origineel.
7. **Verhouding tot de officiële classificatietoets.** Deze formule is indicatief en vervangt die toets niet.
8. **Gunning heeft geen rekenregel.** De gewichten van de Sovereignty Score worden doorgegeven maar niet gebruikt. Er is geen vragenlijst of bewijslijst om een niveau aan te tonen.
9. **Uitwijk is één vinkje** dat niemand onafhankelijk toetst en dat het niveau verlaagt.
10. **Ontbrekende factoren:** integriteit, bevoorrechte toegang, aggregatie, AI en mitigaties zoals klantsleutels. Concentratie telt alleen binnen één contract.
11. **Taak en bereik overlappen**, en de vijf tijdbanden zijn minder dan de zeven van de NCTV.
12. **Kalibratie.** Geen blinde validatie. Contract staat overal op 0. Scope geldt per tendersoort, niet per tender.
13. **Bronnen spreken elkaar tegen.** De EC-gunning is 17 april 2026 (persbericht, vier contracten) of 17 juni 2026 (Publicatiebureau, vijf contractanten).

## Slot

Sterk is de structuur: laagste-telt per doel, een profiel in plaats van één getal. De getallen zijn eigen keuzes. Zeg dat voordat de jury het vraagt.
