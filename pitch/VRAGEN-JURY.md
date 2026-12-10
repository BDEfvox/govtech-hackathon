# Verwachte juryvragen en antwoorden (max 20 seconden per antwoord)

**1. "De brief zegt dat het SEAL-niveau uit de DACC-matrix komt. Waarom een eigen matrix?"**
Heb je een niveau uit de DACC-matrix, dan kies je dat met onderbouwing en de eisenselectie volgt direct. De DACC-matrix is niet openbaar. Onze eigen matrix helpt wie nog geen niveau heeft. De brief staat afwijken met onderbouwing toe. Volgens de opdrachtgever is juist het bepalen van het niveau het knelpunt.

**2. "Hoe weet je dat de matrix klopt?"**
Er is geen openbare bron die uitval aan SEAL koppelt. De matrix volgt de opzet van ATLAS van de SVB. Het zwaarste telt en de ondergrens is SEAL-2. We hebben de regels vastgelegd in tests en de matrix doorgerekend op 7.815 tenders. Toetsing door inkoopdeskundigen staat open.

**3. "Wordt niet alles hoog risico?" (autonomy washing)**
Nee: op 7.815 tenders vraagt de matrix bij driekwart SEAL-2, en nooit minder. SEAL-4 is alleen een harde eis bij levensgevaar of staatsgeheim (6 tenders); verder hooguit extra punten bij de gunning. Een kaartviewer met open data komt op de ondergrens, SEAL-2.

**4. "Is dit strijdig met het aanbestedingsrecht?"**
Minimumeisen alleen op een paar doelen en hooguit niveau 3; hoger alleen bij staatsgeheim of een wettelijke eis. Al het andere gaat via gunning, dus niemand wordt zonder onderbouwing uitgesloten. Geen juridisch advies; jurist toetst.

**5. "Beslist de AI?"**
Vaste regels bepalen niveau, classificatie en selectie. Deepseek stelt eisen voor en Metis geeft kansen. De ambtenaar kan een voorstel aannemen, wijzigen of verwijderen en beslist over open plekken. De jurist tekent elke tenderspecifieke eis af.

**6. "Waarom krijgen BAG en GGD Hollands Noorden andere eisen bij hetzelfde niveau?"** (demo: 74 en 68 van de 147 eisen; gegenereerde casussen in de README: 66 en 62)
Andere scope: de BAG wordt gehost door de leverancier, de GGD-software draait bij de GGD zelf. Kern-eisen vallen alleen af op niveau (regel R-KERN). Elke afvaller heeft een reden in de export.

**7. "Hoe zit het met dekking ten opzichte van de DACC-bibliotheek?"**
Wij werken vanuit 113 openbare SVB-maatregelen plus GIBIT, VNG en EU-framework. Iedere maatregel krijgt een bestemming (contract, programma van eisen, gunning, eigen organisatie of niet van toepassing); de som sluit op 28/72/113.

**8. "Wat als de wet verandert?"**
In het ontwerp voor het Kantoor beoordeelt een jurist voorgestelde wijzigingen voordat ze in de vaste database komen. Het Kantoor is de volgende stap.

**9. "Kan een gemeente dit morgen gebruiken?"**
De demo werkt live. Zonder internet toont hij een gelabelde opname van een eerdere live run. De vaste database is concept. Voor echte aanbestedingen vragen we eerst om toetsing.

**10. "Wat gebeurt er na de hackathon?"**
Alles staat open source (code MIT/EUPL, teksten CC BY 4.0). We willen met DACC en VNG drie lopende aanbestedingen naast de matrix leggen.

**11. "Bestaat het Kantoor al?"**
Het Kantoor is de volgende stap en is nog niet gebouwd.

**12. "Wat als het taalmodel iets verzint?"**
Code controleert of de aanleiding en de bronpassage letterlijk zijn geciteerd. Metis vraagt ook of de bron de eis inhoudelijk steunt. De ambtenaar kan ieder voorstel wijzigen of verwijderen.

**13. "Waarom de zwakste schakel?"**
Een toetsbare eis kan alsnog een zwakke bron hebben. Het laagste percentage bepaalt de kans van de eis, zodat hoge scores dat probleem niet verbergen. Onder 50% krijgt de eis een vlag.

**14. "Wat kost een run?"**
Gemeten voor tenderspecifieke eisen: ongeveer 9 seconden en ongeveer 1 Wh per run, met één aanroep van het taalmodel en tien aanroepen van Metis.

**15. "Wie toetst de database?"**
De vaste database is concept en nog niet getoetst door een jurist. Het Kantoor, de beoogde centrale juristeninstantie, moet de database straks vaststellen.

Houd het bij de cijfers in het deck en deze antwoorden. Laat leveranciersnamen weg en benoem dat de matrix nog moet worden getoetst.
