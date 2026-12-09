# -*- coding: utf-8 -*-
"""Per eis: vorm in de aanbesteding, verband met de opdracht (welk risico) en let-op.
Bronbestand voor eisen.yaml en sjabloon-teksten.js. Concept, niet getoetst door een jurist; art. 1.10 Aw 2012
en de Gids Proportionaliteit zijn nog niet op artikel gecontroleerd door Zakelijk."""
VORMEN = ('contract', 'pve', 'gunning', 'geschiktheid')
LETOP = ('kan-markt-beperken', 'alleen-verwerker', 'alleen-nis2', 'geen')

PVE = {'beveiliging-0', 'beveiliging-1', 'versleuteling-1', 'versleuteling-2', 'versleuteling-3', 'locatie-1', 'locatie-2', 'locatie-4',
       'backup', 'beschikbaarheid', 'helpdesk', 'audit-1', 'audit-2', 'audit-4', 'ict-beschikbaarheid', 'ict-open-standaarden', 'ict-toegankelijkheid',
       'ict-iot-wifi', 'ict-escrow', 'ict-soc-meldplicht', 'ws-ot-beveiliging', 'crisis-24-7', 'marktconsultatie', 'percelen-datacompartiment',
       'ketenafhankelijkheid-laag', 'keten-3', 'keten-4', 'europese-jurisdictie-uitsluiting', 'jurisdictie-2', 'jurisdictie-3', 'zeggenschap',
       'sanctiebestendigheid', 'exit-portabiliteit', 'exitplan-1', 'exitplan-3', 'dpf-onafhankelijk', 'mvi-duurzaamheid', 'wagen-zero-emissie'}
GUNNING = {'gunning-soevereiniteit', 'groeipad-seal', 'combinatievorming', 'social-return', 'mvi-duurzaamheid'}
GESCHIKTHEID = {'bewijs-actueel', 'beveiliging-vog', 'rijk-vir-bi', 'inhuur-onafhankelijk', 'accountant-controle', 'personeel'}
PVE |= {'telemetrie', 'logboek', 'ict-telemetrie-uitgaand', 'ict-geen-uitschakeling', 'ict-noodtoegang-support', 'ict-toegangslogging', 'ict-sleutels-hsm', 'ict-modelhosting-eu', 'ict-step-in', 'ict-technische-zelfstandigheid', 'ict-geen-achterdeur'}
KAN_BEPERKEN_NIEUW = {'ict-modelhosting-eu', 'ict-technische-zelfstandigheid'}
PVE -= GUNNING
KAN_BEPERKEN = {'locatie-4', 'jurisdictie-2', 'jurisdictie-3', 'zeggenschap', 'keten-3', 'keten-4', 'personeel', 'audit-4', 'exitplan-3',
                'europese-jurisdictie-uitsluiting', 'sanctiebestendigheid', 'ketenafhankelijkheid-laag', 'dpf-onafhankelijk', 'buitenlandse-bevelen',
                'rijk-vir-bi', 'rijk-wiv', 'diplomatiek-onschendbaar', 'ict-escrow', 'bewijs-actueel', 'beveiliging-vog'}
KAN_BEPERKEN |= KAN_BEPERKEN_NIEUW
# alleen voor geschiktheidseisen met letop kan-markt-beperken op SEAL-3/4: waarom de knock-out toch proportioneel is
MOTIVERING_KNOCKOUT = {
    'rijk-vir-bi': 'Alleen leveranciers met een screening op Rijksniveau mogen gerubriceerde gegevens verwerken; zonder die screening is de opdracht wettelijk niet uitvoerbaar (VIR-BI).',
    'personeel': 'Toegang tot gegevens op dit niveau zonder screening van personeel laat een kwaadwillende medewerker ongezien bij gevoelige gegevens; de eis geldt alleen voor wie werkelijk toegang heeft.',
    'bewijs-actueel': 'Zonder actueel bewijs van de gestelde niveaus is niet te toetsen of de overige eisen worden gehaald; het bewijs is een geldig document, geen extra bijzondere eis.',
    'beveiliging-vog': 'Een VOG voor personeel met toegang is een gangbare, goedkope en wettelijk geregelde toets; zonder VOG ontbreekt zicht op de betrouwbaarheid van wie bij de gegevens kan.',
}
VERBAND = {
 'begrippen': 'Dekt het risico dat een eis wordt omzeild via een smalle lezing van Leverancier, Gegevens, Toegang of Zeggenschap.',
 'antiomzeiling': 'Dekt het risico dat een constructie letterlijk aan een eis voldoet en het doel van de eis toch ontwijkt.',
 'sancties': 'Dekt het risico dat een overtreding zonder gevolg blijft en de eisen daardoor niet afdwingbaar zijn.',
 'overdracht': 'Dekt het risico dat het contract of de zeggenschap over de leverancier na gunning in andere handen komt.',
 'telemetrie': 'Dekt het risico dat gegevens over het gebruik ongemerkt naar de leverancier of naar buiten de EU stromen.',
 'conflict-van-recht': 'Dekt het risico dat buitenlands recht de leverancier dwingt tot afgifte of staken, tegen het contract in.',
 'meldplichten': 'Dekt het risico dat de opdrachtgever een bevel, incident of wijziging van zeggenschap te laat of niet hoort.',
 'kettingbeding': 'Dekt het risico dat een onderaannemer of groepsmaatschappij niet aan dezelfde eisen gebonden is.',
 'bewijs': 'Dekt het risico dat een eis alleen op een eigen verklaring van de leverancier rust en niet te controleren is.',
 'logboek': 'Dekt het risico dat toegang tot gegevens of systemen achteraf niet is vast te stellen.',
 'toegang': 'Dekt het risico dat iemand anders dan de opdrachtgever bij de gegevens of de sleutels kan.',
 'opschortingsmiddel': 'Dekt het risico dat de leverancier de dienst als drukmiddel stillegt of beperkt.',
 'ict-telemetrie-uitgaand': 'Dekt het risico dat software ongemerkt gegevens naar de leverancier of derden stuurt.',
 'ict-geen-uitschakeling': 'Dekt het risico dat de leverancier de dienst op afstand kan uitschakelen of beperken.',
 'ict-noodtoegang-support': 'Dekt het risico dat supportmedewerkers of noodprocedures een verborgen toegang tot gegevens geven.',
 'ict-toegangslogging': 'Dekt het risico dat toegang door de leverancier niet zichtbaar is voor de opdrachtgever.',
 'ict-sleutels-hsm': 'Dekt het risico dat de leverancier naast de opdrachtgever een sleutel, kopie of noodsleutel houdt.',
 'ict-modelhosting-eu': 'Dekt het risico dat gegevens via een AI-model buiten de EU worden verwerkt of voor training worden gebruikt.',
 'ict-step-in': 'Dekt het risico dat de opdrachtgever de dienst niet kan overnemen als de leverancier wegvalt of weigert.',
 'ict-product-einde-ondersteuning': 'Dekt het risico dat een product zonder updates en ondersteuning komt te zitten terwijl het nog in gebruik is.',
 'ict-technische-zelfstandigheid': 'Dekt het risico dat de dienst niet kan draaien zonder een partij van buiten de EU.',
 'ict-geen-achterdeur': 'Dekt het risico van een verborgen toegang of zwakke plek die de leverancier of een overheid kan gebruiken.',

 'voorwerp': 'Dekt het risico dat onduidelijk is wat er geleverd wordt en voor welke gegevens strengere eisen gelden.',
 'rangorde': 'Dekt het risico van tegenstrijdige documenten, waardoor algemene voorwaarden van de leverancier de eisen terzijde schuiven.',
 'duur': 'Dekt het risico van een onbepaalde looptijd of stilzwijgende verlenging zonder hernieuwde keuze.',
 'voorwaarden': 'Dekt het risico dat leveranciersvoorwaarden de gestelde eisen in stilte overrulen.',
 'geen-persoonsgegevens': 'Dekt het risico dat er toch persoonsgegevens in een opdracht belanden die daarvoor niet is ingericht.',
 'verwerkersrelatie': 'Dekt het risico dat de leverancier persoonsgegevens voor eigen doelen of zonder AVG-afspraken verwerkt.',
 'doelbinding': 'Dekt het risico dat gegevens voor andere doelen dan de opdracht worden gebruikt.',
 'geheimhouding': 'Dekt het risico dat medewerkers van de leverancier gegevens delen of lekken.',
 'locatie-1': 'Dekt het risico dat persoonsgegevens zonder passende waarborgen buiten de EER worden opgeslagen.',
 'locatie-2': 'Dekt het risico dat gegevens buiten de EER staan en daar onder een vreemd recht vallen.',
 'locatie-4': 'Dekt het risico dat gegevens op een locatie buiten Nederland staan, buiten het bereik van Nederlands toezicht.',
 'beveiliging-0': 'Dekt het risico van basale beveiligingslekken bij gegevens met weinig gevoeligheid.',
 'beveiliging-1': 'Dekt het risico van datalekken door onvoldoende technische en organisatorische beveiliging.',
 'incidenten': 'Dekt het risico dat een datalek te laat of niet bij de opdrachtgever komt, waardoor de meldtermijn van de AVG wordt gemist.',
 'versleuteling-1': 'Dekt het risico dat onderschepte of gestolen gegevens direct leesbaar zijn.',
 'versleuteling-2': 'Dekt het risico dat de leverancier of een derde de gegevens kan lezen, doordat de sleutel bij de leverancier ligt.',
 'versleuteling-3': 'Dekt het risico dat een buitenlandse overheid of leverancier gegevens kan lezen: de sleutel blijft bij de opdrachtgever of in Nederland.',
 'backup': 'Dekt het risico van dataverlies door storing, ransomware of fout van de leverancier.',
 'personeel': 'Dekt het risico dat personeel met toegang tot gevoelige gegevens misbruik maakt of onder druk wordt gezet.',
 'audit-1': 'Dekt het risico dat de opdrachtgever niet kan controleren of de verwerker de afspraken naleeft.',
 'audit-2': 'Dekt het risico dat controle alleen op papier plaatsvindt, terwijl de werkelijke naleving niet wordt getoetst.',
 'audit-4': 'Dekt het risico dat een onafhankelijke toezichthouder of auditor geen toegang heeft tot de locatie en systemen.',
 'beschikbaarheid': 'Dekt het risico dat de dienst uitvalt en de opdrachtgever zijn taak niet kan uitvoeren.',
 'helpdesk': 'Dekt het risico dat storingen of vragen niet binnen redelijke tijd worden opgepakt.',
 'verzoeken': 'Dekt het risico dat inzage- of verwijderverzoeken van betrokkenen niet binnen de AVG-termijn kunnen worden afgehandeld.',
 'jurisdictie-2': 'Dekt het risico dat een niet-Europese overheid via haar eigen recht gegevens kan opeisen bij de leverancier.',
 'jurisdictie-3': 'Dekt het risico dat een vreemde overheid via het recht van de leverancier, ook buiten de EER, toegang tot gegevens afdwingt.',
 'zeggenschap': 'Dekt het risico dat een niet-Europese eigenaar of moeder zeggenschap uitoefent over de dienst of de gegevens.',
 'subverwerkers-1': 'Dekt het risico dat een onbekende onderaannemer ongemerkt met persoonsgegevens werkt.',
 'subverwerkers-2': 'Dekt het risico dat onderaannemers dezelfde eisen niet naleven of buiten de EER gegevens verwerken.',
 'keten-3': 'Dekt het risico dat de dienst steunt op een onderdeel waarvan de leverancier buiten Europees bereik valt.',
 'keten-4': 'Dekt het risico dat de volledige keten, tot en met onderleveranciers, onder niet-Europees recht valt.',
 'dataoverdracht': 'Dekt het risico dat de opdrachtgever bij einde van de overeenkomst zijn gegevens niet of onbruikbaar terugkrijgt.',
 'exitplan-1': 'Dekt het risico van afhankelijkheid van een leverancier zonder uitstapweg.',
 'exitplan-3': 'Dekt het risico dat overstappen onmogelijk is door vendor lock-in of een leverancier die onder buitenlandse druk stopt.',
 'vernietiging': 'Dekt het risico dat gegevens na afloop bij de leverancier achterblijven.',
 'prijs': 'Dekt het risico van onvoorziene kosten en prijsstijgingen tijdens de looptijd.',
 'aansprakelijkheid': 'Dekt het risico dat schade door een datalek of storing niet op de veroorzaker kan worden verhaald.',
 'beeindiging-0': 'Dekt het risico dat een overeenkomst niet beeindigd kan worden bij wanprestatie.',
 'beeindiging-2': 'Dekt het risico dat de opdrachtgever niet kan stoppen bij een datalek, sanctie of wijziging van zeggenschap.',
 'soc-continuiteit-zorg': 'Dekt het risico dat zorg of hulp aan inwoners stokt als de leverancier uitvalt.',
 'soc-bewaartermijn-dossier': 'Dekt het risico dat dossiers te vroeg worden vernietigd of onnodig lang bewaard worden.',
 'soc-beroepsgeheim': 'Dekt het risico dat medewerkers van de leverancier het beroepsgeheim schenden.',
 'soc-istandaarden': 'Dekt het risico dat gegevens niet uitwisselbaar zijn met ketenpartners.',
 'soc-rechtmatigheid': 'Dekt het risico dat uitgaven niet controleerbaar zijn en rechtmatigheid wordt afgekeurd.',
 'soc-geautomatiseerd-besluit': 'Dekt het risico dat een systeem zonder menselijke toets een besluit over een inwoner neemt.',
 'soc-schuld-gegevens': 'Dekt het risico dat schuldgegevens van inwoners onbevoegd worden gedeeld of misbruikt.',
 'soc-vervoer-chauffeur': 'Dekt het risico dat kwetsbare reizigers worden vervoerd door ongeschikte chauffeurs.',
 'ict-exit-data-act': 'Dekt het risico dat de opdrachtgever bij het overstappen naar een andere clouddienst wordt gehinderd (Data Act).',
 'ict-subverwerkers': 'Dekt het risico dat een clouddienst ongemerkt onderaannemers gebruikt die persoonsgegevens zien.',
 'ict-beschikbaarheid': 'Dekt het risico dat een essentiele ICT-dienst uitvalt waar de NIS2-plicht op rust.',
 'ict-ai-toezicht': 'Dekt het risico dat een hoog-risico-AI-systeem zonder menselijk toezicht besluiten beinvloedt.',
 'ict-ai-geen-training': 'Dekt het risico dat gegevens van de opdrachtgever worden gebruikt om modellen van de leverancier te trainen.',
 'ict-escrow': 'Dekt het risico dat maatwerksoftware onbruikbaar wordt als de leverancier stopt.',
 'ict-open-standaarden': 'Dekt het risico dat gegevens vastzitten in een gesloten formaat.',
 'ict-toegankelijkheid': 'Dekt het risico dat inwoners met een beperking de dienst niet kunnen gebruiken.',
 'ict-pentest-kader': 'Dekt het risico dat een pentest buiten afspraken om schade of datalekken veroorzaakt.',
 'ict-soc-meldplicht': 'Dekt het risico dat een aanval op de leverancier pas laat bij de opdrachtgever bekend wordt.',
 'ict-iot-wifi': 'Dekt het risico dat sensoren of wifi-tracking personen volgen zonder passende beveiliging.',
 'ict-datakwaliteit-terugmelden': 'Dekt het risico dat fouten in basisgegevens niet worden teruggemeld aan de bron.',
 'ict-leverancier-supply': 'Dekt het risico dat een aanval via de leveranciersketen de opdrachtgever bereikt.',
 'arch-bewaren-vernietigen': 'Dekt het risico dat archiefstukken in strijd met de Archiefwet worden bewaard of vernietigd.',
 'woo-publicatie': 'Dekt het risico dat informatie niet kan worden gepubliceerd of verstrekt op grond van de Woo.',
 'open-data-hergebruik': 'Dekt het risico dat openbare data niet voor hergebruik beschikbaar komt.',
 'klacht-bezwaar-doorgeven': 'Dekt het risico dat klachten of bezwaren van inwoners niet bij de opdrachtgever aankomen.',
 'basisregistratie-bsn': 'Dekt het risico dat BSN buiten wettelijk toegestane doelen wordt gebruikt, wat identiteitsfraude mogelijk maakt.',
 'brp-verstrekkingsbeperking': 'Dekt het risico dat een inwoner met een verstrekkingsbeperking wordt gelokaliseerd, met gevaar voor leven.',
 'reisdocument-biometrie': 'Dekt het risico dat biometrische gegevens uit reisdocumenten worden misbruikt voor identiteitsfraude.',
 'cam-gemeentewet': 'Dekt het risico dat cameratoezicht buiten de wettelijke grondslag wordt ingezet.',
 'boa-bevoegdheden': 'Dekt het risico dat een BOA buiten zijn bevoegdheid gegevens verwerkt.',
 'politiegegevens-verwerker': 'Dekt het risico dat politiegegevens buiten de Wet politiegegevens worden gebruikt.',
 'bibob-geheimhouding': 'Dekt het risico dat Bibob-adviezen uitlekken naar de betrokken ondernemer.',
 'crisis-24-7': 'Dekt het risico dat een crisisdienst buiten kantooruren niet bereikbaar is.',
 'rijk-vir-bi': 'Dekt het risico dat gerubriceerde gegevens worden verwerkt door een partij zonder Rijksscreening.',
 'rijk-wiv': 'Dekt het risico dat gegevens van inlichtingendiensten worden gedeeld buiten de Wiv.',
 'diplomatiek-onschendbaar': 'Dekt het risico dat diplomatieke archieven in strijd met verdragen toegankelijk worden voor derden.',
 'rijk-exportcontrole': 'Dekt het risico dat exportgecontroleerde technologie of gegevens naar een niet-toegestane bestemming gaan.',
 'rijk-geheimhouding-belasting': 'Dekt het risico dat fiscale geheimhouding wordt geschonden.',
 'suwinet-toegang': 'Dekt het risico dat Suwinet-gegevens door onbevoegden worden geraadpleegd.',
 'rijk-digid-betrouwbaarheid': 'Dekt het risico dat een DigiD-koppeling het betrouwbaarheidsniveau niet haalt, waardoor accounts kunnen worden overgenomen.',
 'rijk-pdirekt-personeel': 'Dekt het risico dat personeelsgegevens van Rijksambtenaren onbevoegd worden gebruikt.',
 'rijk-statistiek-microdata': 'Dekt het risico dat CBS-microdata herleidbaar wordt tot personen.',
 'bouw-uav-2012': 'Dekt het risico dat bij bouwwerken de rolverdeling en aansprakelijkheid onduidelijk zijn.',
 'bouw-ketenaansprakelijkheid': 'Dekt het risico dat de opdrachtgever aansprakelijk is voor onbetaalde loonheffing van onderaannemers.',
 'mvi-duurzaamheid': 'Dekt het risico dat de opdracht niet bijdraagt aan de duurzaamheidsdoelen van de opdrachtgever.',
 'social-return': 'Dekt het risico dat de opdracht niet bijdraagt aan werk voor mensen met een afstand tot de arbeidsmarkt.',
 'cao-naleving': 'Dekt het risico dat werknemers onder de CAO worden betaald.',
 'wagen-zero-emissie': 'Dekt het risico dat het wagenpark niet voldoet aan de zero-emissie-afspraken.',
 'parkeren-kenteken': 'Dekt het risico dat kentekens en locaties van personen onbeveiligd of te lang worden bewaard.',
 'beveiliging-vog': 'Dekt het risico dat personeel zonder betrouwbaarheidsscreening bij panden of gegevens komt.',
 'inhuur-dba': 'Dekt het risico dat een inhuurkracht als werknemer wordt gezien (schijnzelfstandigheid) met naheffing.',
 'inhuur-waadi': 'Dekt het risico dat uitzendkrachten via een niet-geregistreerd bureau worden ingehuurd.',
 'inhuur-tarieven': 'Dekt het risico van tarieven boven het rijksmaximum.',
 'inhuur-onafhankelijk': 'Dekt het risico dat een adviseur belang heeft bij het resultaat, waardoor het advies niet onafhankelijk is.',
 'accountant-controle': 'Dekt het risico dat de jaarrekening niet controleerbaar is door ontbrekende gegevens of toegang.',
 'ov-concessie': 'Dekt het risico dat reizigers geen continuiteit van openbaar vervoer krijgen.',
 'subsidie-awb': 'Dekt het risico dat een subsidiebesluit niet aan de Awb voldoet.',
 'ws-ot-beveiliging': 'Dekt het risico dat een aanval op besturingssystemen van gemalen, sluizen of zuivering fysieke schade veroorzaakt.',
 'ws-waterkering-gegevens': 'Dekt het risico dat gegevens over zwakke plekken in waterkeringen bij kwaadwillenden terechtkomen.',
 'ws-heffing-gegevens': 'Dekt het risico dat belastinggegevens van inwoners onbevoegd worden gebruikt.',
 'ws-dijk-aanbesteding': 'Dekt het risico dat dijkwerken zonder passende bouwvoorwaarden en kennis worden uitgevoerd.',
 'sanctiebestendigheid': 'Dekt het risico dat de dienst stopt doordat een buitenlandse overheid sancties of handelsbeperkingen oplegt aan de leverancier.',
 'buitenlandse-bevelen': 'Dekt het risico dat een buitenlandse bevel persoonsgegevens bij de leverancier opeist zonder dat de opdrachtgever het weet.',
 'combinatievorming': 'Dekt het risico dat te weinig Europese aanbieders alleen kunnen inschrijven, en stimuleert samenwerking in een combinatie.',
 'percelen-datacompartiment': 'Dekt het risico dat een hoog niveau voor de hele opdracht wordt geeist terwijl het voor een klein deel nodig is.',
 'marktconsultatie': 'Dekt het risico dat een niveau wordt geeist dat de markt niet kan leveren, waardoor de aanbesteding mislukt.',
 'groeipad-seal': 'Dekt het risico dat een hoog niveau nu niet haalbaar is, door een groeipad naar een hoger niveau mogelijk te maken.',
 'gunning-soevereiniteit': 'Dekt het risico dat inschrijvers boven het minimumniveau niet worden beloond, waardoor de markt niet gestimuleerd wordt.',
 'exit-portabiliteit': 'Dekt het risico dat gegevens bij de uitstap niet in een bruikbaar formaat worden overgedragen.',
 'dpf-onafhankelijk': 'Dekt het risico dat doorgifte naar de VS blijft steunen op een besluit dat kan worden ingetrokken.',
 'ketenafhankelijkheid-laag': 'Dekt het risico dat een lager gelegen onderdeel (hosting, software) onder niet-Europees recht valt, terwijl de bovenste laag Europees lijkt.',
 'bewijs-actueel': 'Dekt het risico dat een inschrijver een niveau claimt met een verouderd of ontbrekend certificaat.',
 'europese-jurisdictie-uitsluiting': 'Dekt het risico dat een niet-Europese aanbieder met een Europese tussenlaag toch onder vreemd recht blijft vallen.',
 'bijlage-a': 'Dekt het risico dat onduidelijk is voor welke gegevens en op welk niveau het contract geldt.',
 'bijlage-b': 'Dekt het risico dat verwerkingen en doelen niet vastliggen, wat de verwerkersovereenkomst onbruikbaar maakt.',
 'bijlage-c': 'Dekt het risico dat dienstniveaus niet meetbaar zijn, waardoor ze niet af te dwingen zijn.',
 'bijlage-d': 'Dekt het risico dat de lijst van onderaannemers niet bekend is of niet wordt bijgehouden.',
 'bijlage-e': 'Dekt het risico dat bewijsstukken van het niveau niet als vaste bijlage bij het contract zijn gevoegd.',
 'bijlage-f': 'Dekt het risico dat het beveiligingsniveau, de maatregelen en meldprocedure niet vastliggen.',
}

def vorm_van(e):
    i = e['id']
    if i in GUNNING: return 'gunning'
    if i in GESCHIKTHEID: return 'geschiktheid'
    return 'pve' if i in PVE else 'contract'

def letop_van(e):
    i = e['id']; c = (e.get('wettelijk') or {}).get('voorwaarde')
    if i in KAN_BEPERKEN: return 'kan-markt-beperken'
    if c == 'nis2': return 'alleen-nis2'
    if c == 'verwerker': return 'alleen-verwerker'
    return 'geen'

def vorm_velden(e):
    """e is een eis uit data.py (id, ...) met optioneel 'wettelijk' (voorwaarde). Geeft dict vorm/verband/letop."""
    d = dict(vorm=vorm_van(e), verband=VERBAND[e['id']], letop=letop_van(e))
    if e['id'] in MOTIVERING_KNOCKOUT: d['motivering_knockout'] = MOTIVERING_KNOCKOUT[e['id']]
    assert d['vorm'] in VORMEN and d['letop'] in LETOP
    return d
