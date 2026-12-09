# -*- coding: utf-8 -*-
"""Eisen over afhankelijkheid van niet-EU-partijen en marktrijpheid. Zelfde velden als tenders.EXTRA.
Bronnen: het onderzoek naar afhankelijkheid en markt (afhankelijkheid.json en markt.json, niet in deze map). Alles is concept en AI-afleiding,
tenzij de bronregel 'gevonden' zegt. Eigen afleidingen zijn als zodanig benoemd."""
MARKT_EXTRA = []
MOTIVERING = {}
KOPPELING = {}
H = 'Afhankelijkheid en markt'
GEEN = ''

def M(id, titel, niveaus, leden, reden, bron, status, grondslag, feiten, afweging, conclusie,
      svb=(), wettelijk=False, ondergrens='', afval_niveau='', afval_tender=GEEN, alsTender=None):
    MARKT_EXTRA.append(dict(id=id, hoofdstuk=H, titel=titel, niveaus=niveaus, leden=leden, reden=reden,
                            bron=bron, status=status, alsTender=alsTender))
    MOTIVERING[id] = dict(grondslag=grondslag, feiten=feiten, afweging=afweging, conclusie=conclusie)
    KOPPELING[id] = dict(svb=list(svb), wettelijk=wettelijk, ondergrens=ondergrens,
                         afvalreden_niveau=afval_niveau, afvalreden_tender=afval_tender)

BUITEN = 'Dit is een eigen afleiding en geen voorgeschreven tekst.'

M('sanctiebestendigheid', 'Bestendigheid tegen sancties en blokkades', [2, 3, 4],
  ['Leverancier meldt {{opdrachtgever}} onmiddellijk als een sanctie, blokkade of ander besluit van een overheid buiten de Europese Unie de dienstverlening aan {{opdrachtgever}} of aan een van haar gebruikers of beheerders kan raken.',
   'Leverancier zet de dienst in dat geval voort onder dezelfde voorwaarden. Kan dat niet, dan blijft de dienst bovendien ten minste [INVULLEN: aantal] maanden werken, zodat {{opdrachtgever}} de Gegevens en de dienst volgens het exitplan kan overdragen. Een sanctie, blokkade of besluit van een overheid buiten de Europese Unie is geen overmacht. Leverancier stopt of beperkt de dienst niet zonder voorafgaande schriftelijke toestemming van {{opdrachtgever}}.',
   'Leverancier legt schriftelijk vast welke sanctieregimes en buitenlandse verzoeken hij volgt en wat dat voor de dienst betekent. Dit staat in het exitplan (bijlage F).',
   'Bewijs: Leverancier overlegt bij de Inschrijving en daarna jaarlijks de schriftelijke vastlegging van de sanctieregimes die hij volgt, met een verklaring van zijn bestuurder.'],
  'Een leverancier met banden met de VS kan door Amerikaanse sancties gedwongen worden een dienst te stoppen, ook als de klant niets misdaan heeft. Dat is een continuïteitsrisico dat in het contract hoort.',
  'Executive Order 14203 (Federal Register, 90 FR 9369, 12 februari 2025); VNG position paper digitale autonomie (oktober 2025); Rijksoverheid, Visie Digitale autonomie (12 december 2025)', 'afgeleid',
  'Executive Order 14203 (IEEPA-sancties tegen het ICC) verbiedt het verstrekken van diensten aan geblokkeerde personen. De bron beschrijft niet dat een leverancier een dienst stopt. De eis zelf is een eigen afleiding.',
  'De sanctie tegen het ICC is een bevestigd feit. Of Microsoft in het geval van de ICC-aanklager de toegang heeft ingetrokken is betwist: Microsoft zei in februari 2026 in het Britse parlement dat het ICC zelf besloot, en corrigeerde dat later. De eis steunt dus op het risico, niet op een vaststaand voorval.',
  'De eis legt niets op wat de leverancier niet kan voldoen als hij onder Europees recht valt. Hij vraagt melding, een overgangsperiode en een vastgelegd beleid. Dat is proportioneel vanaf niveau 2, waar een stopgezette dienst een kritiek proces raakt. Onder niveau 2 volstaat het exitplan.',
  'Opnemen vanaf niveau 2. Het sanctierisico is concreet, maar het voorval met Microsoft is betwist en wordt niet als feit gebruikt.',
  svb=['SVB-B-TS-02', 'SVB-A-TS-04'],
  afval_niveau='Onder niveau 2 verwerkt de dienst geen gegevens waarvan een stopzetting het proces kritiek raakt; het eenvoudige exitplan volstaat.')

M('buitenlandse-bevelen', 'Buitenlandse bevelen en de CLOUD Act', [2, 3, 4],
  ['Leverancier legt schriftelijk vast welke wetgeving buiten de Europese Unie hem kan dwingen gegevens van {{opdrachtgever}} te verstrekken, waaronder de Amerikaanse CLOUD Act en FISA Section 702, en of hij of een groepsmaatschappij daaronder valt.',
   'Krijgt Leverancier of een groepsmaatschappij een bevel om gegevens te verstrekken, dan geldt het artikel "Verzoeken van buitenlandse autoriteiten" en het artikel "Meldplichten". Leverancier meldt dit vooraf aan {{opdrachtgever}}, vecht het bevel aan met alle rechtsmiddelen en verstrekt niets zolang een rechtsmiddel openstaat.',
   'Leverancier rapporteert jaarlijks hoeveel bevelen hij heeft ontvangen en hoe hij daarop heeft gereageerd. Mag hij dit niet melden, dan volgt hij het mechanisme van het artikel "Meldplichten".',
   'Geen Sleutel staat bij Leverancier, een Groepsmaatschappij of een Onderaannemer, zodat geen Buitenlands Bevel ze kan afdwingen. Dit geldt op elk niveau waarop dit artikel geldt, volgens het artikel "Versleuteling en sleutelbeheer".'],
  'Een Amerikaanse leverancier kan op grond van de CLOUD Act worden gedwongen gegevens te geven, ook als ze in de EU staan. Een bevel kan niet altijd worden aangevochten. Het contract moet dit risico zichtbaar en beperkt maken.',
  'AVG art. 48; Amerikaanse CLOUD Act (2018); FISA Section 702; EU Cloud Sovereignty Framework, SOV-2', 'afgeleid',
  'AVG art. 48 (een bevel uit een derde land geldt alleen via een internationale overeenkomst); CMS, White Paper over de CLOUD Act (reikwijdte en conflictprocedure); Brookings over FISA 702. De eis zelf is een eigen afleiding.',
  'De CLOUD Act reikt ook tot gegevens buiten de VS. Een leverancier kan het bevel laten intrekken of wijzigen via een conflictprocedure, onder drie voorwaarden. Zonder EU-VS-overeenkomst is er geen bestuurlijk verweer. De wettelijke grondslag van FISA 702 is tijdelijk en politiek omstreden; de status in april 2026 is niet door ons vastgesteld.',
  'De bestaande eis "Verzoeken van buitenlandse autoriteiten" vraagt alleen melding en aanvechten. Deze eis voegt vastlegging van de wetgeving, rapportage en sleutelbeheer toe. Sleutelbeheer is zwaar en past alleen bij de meest gevoelige gegevens. Daarom is lid 4 beperkt tot SEAL-3 en hoger.',
  'Opnemen vanaf niveau 2; lid 4 alleen vanaf SEAL-3. Controleer lid 1 bij elke herijking, omdat de juridische situatie snel verschuift.',
  svb=['SVB-A-OS-05'], wettelijk=True, ondergrens='AVG art. 48',
  afval_niveau='Onder niveau 2 is de bestaande eis "Verzoeken van buitenlandse autoriteiten" genoeg.')
KOPPELING['buitenlandse-bevelen']['svb'] = ['SVB-A-OS-05']
MARKT_EXTRA[-1]['bron'] = MARKT_EXTRA[-1]['bron'].replace('', '')

M('combinatievorming', 'Combinaties en onderaanneming toestaan', [1, 2, 3, 4],
  ['Inschrijvers mogen zich met anderen verenigen in een combinatie. Een combinatie wijst één hoofdaannemer aan die voor het geheel aanspreekbaar is.',
   'Een inschrijver mag een beroep doen op de capaciteiten van een onderaannemer voor een deel van de opdracht. De inschrijver blijft volledig verantwoordelijk.',
   'De inschrijver noemt in de inschrijving elke onderaannemer met rol en SEAL-niveau. Voor onderaannemers die gegevens verwerken gelden dezelfde eisen aan plaats van verwerking en rechtsmacht als voor de inschrijver.'],
  'Op SEAL-3 kan nog geen enkele Europese aanbieder alles alleen leveren. Zonder combinaties valt de markt weg. Met zichtbare onderaannemers blijft de keten controleerbaar.',
  'Gids Proportionaliteit (2016), combinatievorming en percelen; Aanbestedingswet 2012 (onderaanneming, niet op artikel gecontroleerd); EU Cloud Sovereignty Framework, SOV-5', 'afgeleid',
  'Gids Proportionaliteit 2016, p. 24-25: combinatievorming vraagt veel van het MKB. De exacte bepalingen over onderaanneming in de Aanbestedingswet 2012 zijn niet gecontroleerd. Lees paragraaf 3.5.4 van de Gids voor gebruik.',
  'In de gunning van de Europese Commissie (april 2026) kregen Post/OVHcloud/CleverCloud, STACKIT en Scaleway SEAL-3 en Proximus/S3NS SEAL-2. Dat zijn deels samenwerkingen. Het aandeel Amerikaanse technologie in een consortium met een grote Amerikaanse partij (bijvoorbeeld Bleu) is niet door ons vastgesteld.',
  'Toestaan voorkomt uitsluiting van kleine Europese aanbieders. De eis aan de hoofdaannemer en de openheid over onderaannemers beperken het risico op een zwakke schakel. De eis past bij elk niveau waar de aanbesteding de markt kan beperken.',
  'Opnemen. De eis is een aanbestedingsvoorwaarde en hoort in het bestek, niet in de overeenkomst.',
  svb=['SVB-B-OS-05'],
  afval_niveau='Valt niet af op niveau: bij elke aanbesteding boven de drempel mag de markt niet onnodig worden beperkt.')

M('percelen-datacompartiment', 'Percelen per datacompartiment', [2, 3, 4],
  ['De opdracht is verdeeld in percelen per dienstonderdeel of datacompartiment, zoals hosting, platform en applicatie, of per SEAL-niveau van de gegevens.',
   'Een inschrijver mag op [INVULLEN: aantal] percelen winnen. {{opdrachtgever}} wijst percelen toe volgens de regels in het bestek.',
   'Voegt {{opdrachtgever}} percelen samen, dan staat de motivering in het aanbestedingsdossier.'],
  'Niet alle gegevens in één systeem hebben hetzelfde niveau nodig. Met percelen kan de gevoelige laag bij een Europese aanbieder en de rest bij een andere partij. Dat houdt de eisen in verhouding.',
  'Gids Proportionaliteit (2016), percelen; Aanbestedingswet 2012 art. 1.10 en 1.10a (niet op artikel gecontroleerd voor 1.10a)', 'afgeleid',
  'Gids Proportionaliteit 2016: een geclusterde opdracht wordt in beginsel in percelen verdeeld; samenvoeging moet gemotiveerd worden. Een maximum aantal percelen per inschrijver kan proportioneel zijn. De indeling "per datacompartiment" is onze afleiding.',
  'Het marktaandeel van Europese aanbieders is volgens de bron laag. Een enkel groot perceel sluit hen uit. De cijfers zijn van juli 2025 en dienen als indicatie.',
  'Splitsen maakt zware eisen alleen waar nodig mogelijk. Het kost meer regie en meer overdrachten tussen leveranciers. Daarom pas vanaf niveau 2, waar de eisen zwaar genoeg zijn om de moeite te rechtvaardigen.',
  'Opnemen vanaf niveau 2, in het bestek. Motiveer elke samenvoeging.',
  svb=[],
  afval_niveau='Onder niveau 2 zijn de eisen licht genoeg om in één perceel te blijven.')

M('marktconsultatie', 'Marktconsultatie bij zware eisen', [3, 4],
  ['{{opdrachtgever}} voert vóór publicatie een marktconsultatie uit over de eisen vanaf SEAL-3 en publiceert het verslag bij de aanbestedingsstukken.',
   'Uit de consultatie blijkt of ten minste [INVULLEN: aantal] aanbieders de eisen kunnen leveren. Zo niet, dan past {{opdrachtgever}} de eisen aan, of kiest voor een groeipad volgens artikel "Groeipad naar een hoger SEAL-niveau".',
   'De consultatie leidt niet tot een verkapte selectie: alle deelnemers krijgen dezelfde informatie.'],
  'De Europese markt is nog niet voor alle onderdelen klaar voor SEAL-3 en SEAL-4. Een eis die niemand kan leveren, levert niets op. Een consultatie laat dat vooraf zien.',
  'Gids Proportionaliteit (2016), marktconsultatie; Commissie, Commission advances cloud sovereignty through strategic procurement (17 april 2026); Aanbestedingswet 2012', 'afgeleid',
  'Gids Proportionaliteit 2016: marktconsultatie is nodig om doel en inkoopstrategie af te stemmen op de markt; ze moet transparant zijn en mag geen verkapte selectie zijn. De keuze voor SEAL-3 als drempel is onze afleiding.',
  'In de gunning van de Commissie haalden vier aanbieders SEAL-3 en een SEAL-2. Voor SEAL-4 is in de bronnen geen aanbieder gevonden. De SEAL-status van afzonderlijke aanbieders is niet door ons gecontroleerd.',
  'Een consultatie kost tijd en is bij lichte eisen niet nodig. Vanaf SEAL-3 is de leveranciersmarkt klein genoeg om haar nodig te maken.',
  'Opnemen vanaf niveau 3, in het bestek.',
  afval_niveau='Onder niveau 3 is de leveranciersmarkt groot genoeg en is een aparte consultatie niet in verhouding.')

M('groeipad-seal', 'Groeipad naar een hoger SEAL-niveau binnen de looptijd', [2, 3, 4],
  ['De dienst voldoet bij de start aan SEAL-[INVULLEN: startniveau] en uiterlijk op [INVULLEN: datum] aan SEAL-[INVULLEN: doelniveau].',
   'Leverancier legt bij inschrijving een plan voor, met tussenstappen en de datum waarop elke stap klaar is.',
   'Haalt Leverancier het doelniveau niet op de vastgestelde datum, dan mag {{opdrachtgever}} de overeenkomst beëindigen volgens artikel "Opzegging en ontbinding", of een boete opleggen van [INVULLEN: bedrag].'],
  'De markt is nog niet klaar voor het hoogste niveau. Met een groeipad kan een inkoper nu kiezen voor een haalbaar niveau en de leverancier vastleggen op een datum waarop het hoger moet zijn.',
  'Toezichthouders ACM, AFM, AP, DNB en RDI, De route naar digitale autonomie (10 juli 2026); EU Cloud Sovereignty Framework', 'afgeleid',
  'De toezichthouders accepteren volgens de bron tijdelijke concessies op kwaliteit of kosten in een transitieperiode. De vorm met vaste datum en ontbindingsrecht is onze afleiding.',
  'Het niveau van de dienst is bij de Commissie getoetst per doelstelling. Een hoger niveau halen binnen de looptijd kost de leverancier investeringen. Of dat haalbaar is, is niet vastgesteld.',
  'Een groeipad is eerlijker dan een eis die niemand haalt of die niemand toetst. Het risico is dat de leverancier de datum niet haalt; daarom staat er een gevolg bij.',
  'Opnemen vanaf niveau 2 als de markt het doelniveau nog niet kan leveren.',
  svb=['SVB-A-TS-05'],
  afval_niveau='Valt af als het doelniveau bij de start al wordt geleverd of onder niveau 2 ligt.')

M('gunning-soevereiniteit', 'Gunningscriterium soevereiniteit boven het minimum', [2, 3, 4],
  ['Naast het minimumniveau uit dit contract weegt {{opdrachtgever}} de mate van soevereiniteit mee in de gunning, met een gewicht van [INVULLEN: percentage] van de punten.',
   'Een inschrijver krijgt punten per doelstelling SOV-1 tot en met SOV-8 voor het niveau boven het minimum, met vaste scoreregels in het bestek en onderbouwing per punt.',
   'Een inschrijver die het minimumniveau niet haalt, wordt niet beoordeeld op dit criterium maar uitgesloten.'],
  'Een minimumeis verhindert niet dat de goedkoopste aanbieder wint met het laagste niveau. Een gunningscriterium beloont wie meer biedt en laat zien wat autonomie waard is.',
  'Toezichthouders, De route naar digitale autonomie (10 juli 2026); HSF Kramer over de conceptverordening Europese aanbestedingen (september 2026); VNG position paper (oktober 2025); EU Cloud Sovereignty Framework', 'afgeleid',
  'De toezichthouders roepen op autonomie mee te wegen als kwaliteitscriterium. Het conceptvoorstel van de Commissie eist dat kwaliteitscriteria in totaal minimaal 30 procent van de punten bepalen. Dat geldt voor kwaliteit als geheel, niet voor autonomie alleen. Het percentage voor autonomie is onze keuze.',
  'Het VNG-position paper stelt dat een gemeente nu zonder wettelijke grondslag autonomie als gunningscriterium kan opnemen, mits er verband is met de opdracht. Het conceptvoorstel is nog geen recht.',
  'Het gewicht is een bestuurlijke keuze die we niet vastleggen. Een te hoog gewicht kan de markt beperken. Daarom blijft het percentage open.',
  'Opnemen vanaf niveau 2 in het bestek. Het gewicht en de scoreregels vult de inkoper in en motiveert.',
  svb=[], afval_niveau='Onder niveau 2 is het minimum genoeg en weegt autonomie niet mee in de gunning.')

M('exit-portabiliteit', 'Exit en portabiliteit met open standaarden', [2, 3, 4],
  ['Leverancier levert alle gegevens, instellingen en koppelingen in een open, gedocumenteerd formaat dat ook zonder Leverancier bruikbaar is, uiterlijk [INVULLEN: termijn] na verzoek en kosteloos.',
   'Leverancier gebruikt open standaarden en open interfaces, zodat {{opdrachtgever}} de dienst kan vervangen of een deel ervan door een ander kan laten uitvoeren.',
   'Voor werkplek, identiteits- en toegangsbeheer en platformhosting geeft Leverancier in de inschrijving een Europees alternatief aan en een uitgewerkt exitpad dat in bijlage F staat.',
   'Leverancier werkt mee aan een proefmigratie van [INVULLEN: omvang] voordat de overeenkomst is gegund of in het eerste jaar.',
   'Bewijs: Leverancier overlegt het testrapport van de proefmigratie, de documentatie van het exportformaat en een overzicht van de gebruikte open standaarden.'],
  'Autonomie betekent kunnen kiezen en kunnen vertrekken. Zonder open formaten en een geteste uitweg is een leverancier in de praktijk niet vervangbaar.',
  'VNG position paper (oktober 2025); toezichthouders, De route naar digitale autonomie (10 juli 2026); Data Act hoofdstuk VI; GIBIT 2025 art. 22; EU Cloud Sovereignty Framework, SOV-4', 'afgeleid',
  'VNG: eigendom van data en exitvoorwaarden contractueel vastleggen; open formaat binnen een vaste termijn; voor werkplek, IAM/SSO en platformhosting een Europees alternatief of een gedocumenteerd exitplan. Toezichthouders: open standaarden, interoperabiliteit en portabiliteit, geen volledige technologische onafhankelijkheid. De Data Act-verwijzing is niet op artikel gecontroleerd.',
  'Het kabinet wil volgens de Visie dat de overheid kan overstappen als een leverancier uitvalt of niet voldoet. De Visie geeft geen toetsbare criteria.',
  'Dit gaat verder dan de bestaande eis "Overdracht van gegevens", omdat het ook koppelingen en open interfaces omvat. Lid 4 kost de leverancier moeite en is daarom beperkt tot vanaf niveau 2 en moet in verhouding staan tot de omvang van de opdracht.',
  'Opnemen vanaf niveau 2. Lid 3 alleen bij de drie genoemde categorieën.',
  svb=['SVB-B-TS-09'], afval_niveau='Onder niveau 2 volstaat de bestaande eis "Overdracht van gegevens".')

M('dpf-onafhankelijk', 'Geen afhankelijkheid van het Data Privacy Framework', [2, 3, 4],
  ['Leverancier verwerkt de Gegevens binnen de Europese Unie. Doorgifte naar en Toegang vanuit een land buiten de Europese Unie zijn niet toegestaan, ook niet op grond van het EU-VS Data Privacy Framework of standaardcontractbepalingen. Goedgekeurde Toegang volgens het artikel "Toegang tot de gegevens" is de enige uitzondering.',
   'Valt het Data Privacy Framework weg, dan blijft de dienst werken zonder wijziging van de plaats van verwerking en zonder extra kosten voor {{opdrachtgever}}.',
   'Bewijs: Leverancier overlegt bij de Inschrijving een verklaring van zijn bestuurder en een overzicht van de Locaties van verwerking, waaruit blijkt dat de dienst zonder het Data Privacy Framework blijft werken.'],
  'Het Data Privacy Framework kan door de rechter worden ingetrokken. Een contract dat daarop leunt, zou dan van de ene dag op de andere niet meer mogen.',
  'Europees Gerecht, Latombe tegen Commissie (uitspraak 2025); AVG art. 44 tot 46; EU Cloud Sovereignty Framework, SOV-3', 'afgeleid',
  'IAPP over het arrest van het Gerecht: de klacht tegen het Data Privacy Framework is afgewezen. Of hoger beroep is ingesteld staat niet in de bron. Max Schrems (noyb) bekijkt nieuwe stappen, wat niet hetzelfde is als hoger beroep.',
  'Het DPF is nu een geldige grondslag. Het is een juridische basis die kan wegvallen. De eis anticipeert daarop zonder het DPF nu te verbieden.',
  'De eis is licht: opslag in de EU en geen enkele grondslag. Hij kost een leverancier die al in de EU verwerkt niets. Vanaf niveau 2 past hij bij persoonsgegevens met een hogere gevoeligheid.',
  'Opnemen vanaf niveau 2.',
  svb=['SVB-A-DS-03'], wettelijk=True, ondergrens='AVG art. 44 tot 46',
  afval_niveau='Onder niveau 2 is de eis aan plaats van verwerking uit artikel "Plaats van verwerking" genoeg.')

M('ketenafhankelijkheid-laag', 'Afhankelijkheden per laag en niet-EU-aandeel', [3, 4],
  ['Leverancier of de combinatie geeft per laag (datacenter, platform, software) aan welke partijen betrokken zijn, waar die gevestigd zijn en wie de zeggenschap heeft.',
   'Is een partij buiten de Europese Unie betrokken bij een laag, dan geeft Leverancier het aandeel van de technologie en de zeggenschap van die partij aan en legt hij vast welke gevolgen dat heeft voor de rechtsmacht over de gegevens.',
   'Leverancier meldt een wijziging van deze gegevens binnen [INVULLEN: aantal] dagen.',
   'Bewijs: Leverancier overlegt het overzicht per laag met het register van de eigenaren, een uittreksel uit het handelsregister en een verklaring van zijn bestuurder dat het overzicht volledig en juist is.'],
  'Een Europese naam zegt niet wie de technologie levert. Alleen per laag zie je waar de afhankelijkheid zit.',
  'Commissiekader Sovereign Cloud (SEAL), de acht doelstellingen; Commission advances cloud sovereignty through strategic procurement (17 april 2026); SAP News over Bleu (maart 2026)', 'afgeleid',
  'De Commissie vroeg in haar aanbesteding de leveranciersketen en afhankelijkheden per laag. Het kader noemt de acht doelstellingen. De SAP-bron beschrijft de eigendomsstructuur van Bleu niet; de vraag naar het Amerikaanse aandeel is onze afleiding.',
  'De bestaande eis "Inzicht in de keten" vraagt een overzicht van softwareonderdelen. Deze eis voegt toe: de zeggenschap per laag en het niet-EU-aandeel. Een consortium met een grote Amerikaanse partij kan onder SEAL-2 vallen terwijl het zich Europees noemt.',
  'De eis is zwaar voor aanbieders die geen overzicht hebben. Ze past daarom vanaf niveau 3, waar het bestaande overzicht al geldt.',
  'Opnemen vanaf niveau 3.',
  svb=['SVB-C-OS-03'],
  afval_niveau='Onder niveau 3 volstaat het overzicht van onderaannemers uit artikel "Subverwerkers en onderaannemers".')

M('bewijs-actueel', 'Actueel bewijs en jaarlijkse herijking', [2, 3, 4],
  ['Leverancier toont zijn SEAL-niveau en certificaten aan met bewijs dat geldig is op de datum van inschrijving, en verwijst naar de officiële lijst of de uitgever van het certificaat.',
   'Heeft Leverancier een kwalificatie die nog loopt, dan geeft hij de verwachte datum van afronding en een bewijs van de aanvraag. {{opdrachtgever}} behandelt dit als voorwaardelijk. Voorwaardelijk bewijs geldt tot uiterlijk [INVULLEN: datum]; daarna geldt het artikel "Bewijs en toetsing".',
   'Leverancier vernieuwt het bewijs jaarlijks en bij elke wijziging van de dienst. {{opdrachtgever}} herijkt de risicoanalyse jaarlijks, omdat de juridische situatie rond buitenlandse toegang verandert.'],
  'Marktclaims over soevereiniteit veranderen snel en lopen uiteen. Een bewijs van vorig jaar zegt niets over nu.',
  'ANSSI, lijst gekwalificeerde SecNumCloud-diensten; Commissiekader Sovereign Cloud (SEAL); Brookings over FISA 702', 'afgeleid',
  'Uit de bronnen over SecNumCloud blijkt dat de status van een aanbieder (bijvoorbeeld S3NS) verschilt per bron. Verifieer altijd via de officiële lijst. De jaarlijkse herijking is onze afleiding.',
  'De SEAL-status van afzonderlijke aanbieders is niet door ons gecontroleerd. De status van FISA 702 in april 2026 is niet door ons vastgesteld.',
  'De eis kost weinig en voorkomt dat een verouderde claim de gunning bepaalt. De herijking is een taak van de opdrachtgever zelf.',
  'Opnemen vanaf niveau 2.',
  svb=['SVB-A-OS-01'], afval_niveau='Onder niveau 2 volstaat het certificaat uit artikel "Controle".')

M('europese-jurisdictie-uitsluiting', 'Europese jurisdictie als toelatingseis bij vitale diensten', [3, 4],
  ['Voor deze opdracht vallen de inschrijver en de hoofdverwerker uitsluitend onder het recht van een lidstaat van de Europese Unie of de EER. Een inschrijver die dat niet kan aantonen, wordt uitgesloten van de gunning.',
   'De inschrijver toont dit aan met de verklaring uit bijlage E.'],
  'Voor vitale diensten is Europese rechtsmacht een randvoorwaarde. Een uitsluiting moet daarom vooraf in het bestek staan en onderbouwd zijn.',
  'Toezichthouders, De route naar digitale autonomie (10 juli 2026); Aanbestedingswet 2012 art. 1.10 (proportionaliteit); Rijksoverheid cloudbeleid (3 juli 2026)', 'afgeleid',
  'De toezichthouders noemen autonomie een randvoorwaarde voor vitale infrastructuur en diensten. Het kan volgens de bron als uitsluitingscriterium voor vitale diensten en als wegingsfactor voor overige diensten. Of een uitsluiting in uw geval proportioneel is, hangt af van de opdracht en is niet door ons getoetst.',
  'Het conceptvoorstel van de Commissie staat beperking tot EU-operators toe, maar is nog geen recht. Het Rijk raadt het gebruik van niet-EU-aanbieders af voor kritieke organisaties.',
  'Uitsluiting is de zwaarste maatregel en moet in verhouding staan tot de opdracht. Ze past alleen bij SEAL-3 en hoger en bij vitale diensten. Bij andere diensten is weging via het gunningscriterium de lichtere keuze.',
  'Opnemen vanaf niveau 3 en alleen bij een vitale dienst. Motiveer de proportionaliteit in het dossier.',
  svb=['SVB-C-OS-10'],
  afval_niveau='Onder niveau 3 of bij een niet-vitale dienst volstaat weging via het gunningscriterium.')

assert len({x['id'] for x in MARKT_EXTRA}) == len(MARKT_EXTRA)
assert set(MOTIVERING) == set(KOPPELING) == {x['id'] for x in MARKT_EXTRA}
