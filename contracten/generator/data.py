# -*- coding: utf-8 -*-
"""Eén bron voor alle sjablonen: bronnen, eisen (artikelen) en bijlagen."""
DISCLAIMER = 'Concept, opgesteld met behulp van AI. Nog niet getoetst door een jurist. Geen juridisch advies.'
NAMEN = {0: 'No Sovereignty', 1: 'Jurisdictional Sovereignty', 2: 'Data Sovereignty',
         3: 'Technological Sovereignty', 4: 'Full Digital Sovereignty'}
DUIDING = {
    0: 'Alleen voor openbare gegevens. Geen persoonsgegevens.',
    1: 'Voor gegevens met lage impact, met versleuteling en een exitregeling.',
    2: 'Voor gewone persoonsgegevens en vertrouwelijke bedrijfsvoering: EU-recht en gegevens in de EER.',
    3: 'Voor bijzondere of strafrechtelijke gegevens en kritieke processen: beheer en sleutels in EU-handen.',
    4: 'Voor zeer kritieke gegevens: hele keten onder EU-zeggenschap. Duur en beperkt verkrijgbaar.',
}

# gelezen = in deze sessie zelf gelezen (9 dec 2026); naam = alleen op naam aangehaald, niet op artikel gecontroleerd
BRONNEN = [
 dict(id='esb', label='Aanbestedingsleidraad ESB versie 1.3, gemeente Hilversum (integratieplatform, GIBIT 2025 van toepassing)', soort='Aanbestedingsstuk', url='', gelezen='gelezen (bestand van Octavian)', gebruikt='Opbouw leidraad; eisen 12, 13, 52 t/m 56, 66 t/m 69; par. 1.4, 2.7.7, 2.7.8, 3.6'),
 dict(id='dh-leidraad', label='Aanbestedingsleidraad E-Depot Den Haag, kenmerk 210162 (20 december 2021)', soort='Aanbestedingsstuk', url='https://www.tenderned.nl/papi/tenderned-rs-tns/v2/publicaties/247525/documenten/7413962/content', gelezen='samenvatting gelezen', gebruikt='Voorblad, hoofdstukindeling en bijlagenlijst van een Haagse IT-aanbesteding'),
 dict(id='dh-edepot', label='Concept Overeenkomst e-depot Den Haag (aanbesteding 210162)', soort='Conceptovereenkomst', url='https://www.tenderned.nl/papi/tenderned-rs-tns/v2/publicaties/247525/documenten/7560759/content', gelezen='samenvatting gelezen', gebruikt='Voorblad, partijomschrijving, artikelindeling (22 artikelen), rangorde, ondertekening'),
 dict(id='dh-bieb', label='Overeenkomst Nieuw Haags Bibliotheeksysteem, kenmerk 210078', soort='Conceptovereenkomst', url='https://www.tenderned.nl/papi/tenderned-rs-tns/v2/publicaties/233644/documenten/6921901/content', gelezen='samenvatting gelezen', gebruikt='Tweede Haags voorbeeld: zelfde voorblad, aanhef en ondertekening'),
 dict(id='dh-voorwaarden', label='Gemeente Den Haag, Algemene inkoopvoorwaarden (GIBIT 2023 voor alle ICT-opdrachten)', soort='Beleid', url='https://www.denhaag.nl/nl/ondernemen/zaken-doen-met-de-gemeente/algemene-inkoopvoorwaarden/', gelezen='samenvatting gelezen', gebruikt='Welke voorwaarden Den Haag nu hanteert'),
 dict(id='gibit', label='GIBIT 2025, Gemeentelijke Inkoopvoorwaarden bij IT (VNG)', soort='Algemene voorwaarden', url='https://vng.nl/projecten/gibit', gelezen='samenvatting gelezen via kopie gemeente Amersfoort (art. 1 t/m 28); art. 29 t/m 32 alleen titel', gebruikt='Art. 17, 18, 19, 22, 25, 27, 28, 29, 31, 32'),
 dict(id='arbit', label='ARBIT-2022, Algemene Rijksvoorwaarden bij IT-overeenkomsten', soort='Algemene voorwaarden', url='https://zoek.officielebekendmakingen.nl/stcrt-2022-22806-n1.pdf', gelezen='alleen op naam', gebruikt='Tegenhanger van GIBIT voor het Rijk; artikelnummers niet gecontroleerd'),
 dict(id='vng-vwo', label='VNG Standaard Verwerkersovereenkomst Gemeenten', soort='Modelovereenkomst', url='https://vng.nl', gelezen='alleen op naam (genoemd in ESB eis 52)', gebruikt='Basis voor bijlage B; tekst niet overgenomen'),
 dict(id='avg', label='Algemene verordening gegevensbescherming, Verordening (EU) 2016/679', soort='Wet', url='https://eur-lex.europa.eu/eli/reg/2016/679/oj', gelezen='bekend; niet opnieuw geraadpleegd', gebruikt='Art. 28, 32, 33, 44 t/m 46, 48'),
 dict(id='ecsf', label='EU Cloud Sovereignty Framework (Europese Commissie), SEAL-niveaus 0 t/m 4 en doelen SOV-1 t/m SOV-8', soort='Kader', url='https://commission.europa.eu/document/download/2ad80a48-166f-4c77-a513-80c53ca2a128_en', gelezen='gelezen via tabblad SEAL in beschermingsniveau-per-datasoort.xlsx', gebruikt='Definitie van elk niveau; SOV-doelen als reden per soevereiniteitseis'),
 dict(id='cloudbeleid', label='Rijksoverheid, Strengere regels voor het gebruik van clouddiensten (3 juli 2026)', soort='Beleid', url='https://www.rijksoverheid.nl/actueel/nieuws/2026/07/03/strengere-regels-voor-het-gebruik-van-clouddiensten-door-de-rijksoverheid', gelezen='samenvatting gelezen', gebruikt='Verplicht exitplan; afraden niet-EU-aanbieders voor kritieke organisaties'),
 dict(id='data-act', label='Data Act, Verordening (EU) 2023/2854, hoofdstuk VI (overstappen)', soort='Wet', url='https://eur-lex.europa.eu/eli/reg/2023/2854/oj', gelezen='alleen op naam', gebruikt='Medewerking bij overstap; artikelnummers niet gecontroleerd'),
 dict(id='bio', label='Baseline Informatiebeveiliging Overheid (BIO)', soort='Norm', url='https://www.bio-overheid.nl', gelezen='alleen op naam (genoemd in ESB eis 56)', gebruikt='Jaarlijkse toets'),
 dict(id='aw', label='Aanbestedingswet 2012, art. 1.10 (proportionaliteit), 2.86 en 2.87 (uitsluitingsgronden)', soort='Wet', url='https://wetten.overheid.nl/BWBR0032203', gelezen='bekend; niet opnieuw geraadpleegd (2.86/2.87 genoemd in ESB)', gebruikt='Waarom eisen per niveau verschillen: een eis moet in verhouding staan tot de opdracht'),
]

OPBOUW = [  # hoe bestaande stukken zijn opgezet
 ('Aanbestedingsleidraad ESB (Hilversum)', 'esb', '1 Inleiding en opdracht; 2 Procedure (o.a. 2.7.7 conceptovereenkomst en GIBIT, 2.7.8 verwerkersovereenkomst); 3 Uitsluitingsgronden en geschiktheidseisen; 4 Eisen (4.2.1 algemeen, 4.2.2 functioneel, 4.2.3 technisch, 4.2.4 standaarden, 4.2.5 privacy en informatiebeveiliging, 4.2.6 communicatie, 4.2.7 managementinformatie, 4.2.8 financieel, 4.2.9 servicemanagement) en 4.3 gunningscriteria; 5 Beoordeling; bijlagen'),
 ('Aanbestedingsleidraad E-Depot (Den Haag)', 'dh-leidraad', 'Voorblad (datum, auteur, titel, opdracht, kenmerk, looptijd, procedure); Begrippenlijst; 1 Inleiding; 2 Inhoud van de Opdracht; 3 Aanbestedingsprocedure; 4 Voorwaarden; 5 Beoordelingsproces; 6 Uitsluitingsgronden; 7 Minimum Geschiktheidseisen; 8 Minimum (gunnings)eisen; 9 Gunningscriteria; bijlagen 1 t/m 10 (UEA, referenties, GIBIT, conceptovereenkomst, prijzenblad, checklist, volmacht, verwerkersovereenkomst, wachtkamerovereenkomst, programma van eisen)'),
 ('Concept Overeenkomst e-depot (Den Haag)', 'dh-edepot', 'Voorblad; ONDERGETEKENDEN; 1 Begripsomschrijvingen; 2 Voorwerp; 3 Duur; 4 Tarieven; 5 Facturering; 6 Meerwerk; 7 Planning, vertraging en termijnen; 8 Optionele ICT Prestaties; 9 Privacy, geheimhouding en integriteit; 10 Algemene verplichtingen Leverancier; 11 Implementatie; 12 Acceptatie; 13 Gebruiksrechten en IE; 14 Personeel; 15 Aansprakelijkheid en verzekering; 16 Continuiteitsmaatregelen; 17 Retransitie; 18 Onderaanneming; 19 DAP; 20 Opzegging, ontbinding en beeindiging; 21 Toepasselijke voorwaarden; 22 Overige bepalingen; ondertekening in tweevoud; paraaf per pagina'),
 ('Overeenkomst Nieuw Haags Bibliotheeksysteem (Den Haag)', 'dh-bieb', 'Voorblad; ONDERGETEKENDEN; 1 Begripsomschrijvingen; 2 Voorwerp; 3 Duur; 4 Geheimhouding en integriteit; 5 Garanties; 6 Prijzen en Tarieven; 7 Facturering; 8 Levering en Implementatie; 9 Acceptatie; 10 Vertegenwoordiging, overleg en rapportages; 11 Overdracht; 12 Aansprakelijkheid; 13 Ontbinding en beeindiging; 14 Toepasselijke voorwaarden; 15 Boetebepaling; 16 Overige bepalingen'),
 ('Gemeenschappelijk patroon', '', 'Korte overeenkomst (10 tot 25 artikelen) die verwijst naar algemene voorwaarden (GIBIT of ARBIT) en naar bijlagen: verwerkersovereenkomst, service levels, DAP, programma van eisen, inschrijving. Vaste rangorde tussen die stukken. Beveiliging en privacy staan als eisen in de leidraad en komen via de rangorde in het contract.'),
]

A = [0, 1, 2, 3, 4]
P = ['persoonsgegevens', 'bijzonder']
ARTIKELEN = []
def E(id, hoofdstuk, titel, niveaus, leden, reden, bron, status, soort=None):
    ARTIKELEN.append(dict(id=id, hoofdstuk=hoofdstuk, titel=titel, niveaus=niveaus, leden=leden,
                          reden=reden, bron=bron, status=status, alsSoort=soort))

H = 'Algemeen'
E('voorwerp', H, 'Voorwerp van de overeenkomst', A,
  ['Leverancier levert aan {{opdrachtgever}} de dienst {{aankoop}}, zoals beschreven in het Programma van Eisen en de Inschrijving.',
   'Deze overeenkomst geldt voor de gegevens die in bijlage A staan. Die gegevens zijn ingedeeld op niveau {{niveau}} ({{niveaunaam}}).'],
  'Elk contract begint met wat er geleverd wordt. Het tweede lid koppelt het contract aan één datacompartiment, zodat duurdere eisen alleen gelden waar ze nodig zijn.',
  'Den Haag conceptovereenkomst e-depot art. 2; Aanbestedingswet 2012 art. 1.10', 'gevonden (lid 1); afgeleid (lid 2)')
E('rangorde', H, 'Rangorde van documenten', A,
  ['Bij tegenstrijdigheid geldt deze volgorde: (1) deze overeenkomst met bijlagen, (2) de Nota(s) van Inlichtingen, (3) de Aanbestedingsleidraad met het Programma van Eisen, (4) de verwerkersovereenkomst, (5) de algemene voorwaarden uit artikel "Toepasselijke voorwaarden", (6) de Inschrijving.',
   'In afwijking van lid 1 gaat de verwerkersovereenkomst voor waar het de verwerking van persoonsgegevens betreft.'],
  'Zonder rangorde is onduidelijk welke tekst wint. Haagse en Hilversumse stukken gebruiken deze opzet.',
  'Den Haag conceptovereenkomst e-depot art. 2.5; ESB eis 52 (voorrang verwerkersovereenkomst)', 'gevonden')
E('duur', H, 'Duur', A,
  ['De overeenkomst gaat in op [INVULLEN: ingangsdatum] en duurt [INVULLEN: aantal jaren].',
   '{{opdrachtgever}} kan de overeenkomst [INVULLEN: aantal] keer verlengen met [INVULLEN: aantal maanden] maanden.'],
  'Een vaste looptijd met verlengopties is gebruikelijk; ESB noemt 3 jaar en 5 maanden met maximaal 5 keer 24 maanden.',
  'ESB par. 1.4; Den Haag conceptovereenkomst e-depot art. 3', 'gevonden')
E('voorwaarden', H, 'Toepasselijke voorwaarden', A,
  ['Op deze overeenkomst zijn van toepassing: [INVULLEN: GIBIT (gemeenten, versie noemen) of ARBIT-2022 (Rijk)].',
   'Algemene voorwaarden van Leverancier zijn niet van toepassing.',
   'Op deze overeenkomst is Nederlands recht van toepassing. Geschillen worden voorgelegd aan de rechtbank [INVULLEN: arrondissement].'],
  'Gemeenten verwijzen naar GIBIT, het Rijk naar ARBIT. De overeenkomst zelf blijft daardoor kort.',
  'ESB par. 2.7.7; Den Haag conceptovereenkomst e-depot art. 21; ARBIT-2022 (alleen op naam)', 'gevonden')

H = 'Gegevens'
E('geen-persoonsgegevens', H, 'Geen persoonsgegevens', [0],
  ['Leverancier verwerkt onder deze overeenkomst alleen openbare gegevens en geen persoonsgegevens.',
   'Blijkt dat toch persoonsgegevens of vertrouwelijke gegevens worden verwerkt, dan meldt Leverancier dit direct en treden Partijen in overleg over een hoger niveau.'],
  'SEAL-0 betekent volledige controle door niet-EU-partijen. Dat is alleen te verantwoorden voor gegevens die toch al openbaar zijn.',
  'EU Cloud Sovereignty Framework, definitie SEAL-0', 'afgeleid')
E('verwerkersrelatie', H, 'Verwerkersrelatie', [1, 2, 3, 4],
  ['Leverancier is verwerker in de zin van de AVG. Partijen sluiten de verwerkersovereenkomst in bijlage B.',
   'De verwerkersovereenkomst wordt tegelijk met deze overeenkomst ondertekend.'],
  'Artikel 28 AVG verplicht een schriftelijke overeenkomst met elke verwerker.',
  'AVG art. 28 lid 3; ESB eis 52 en par. 2.7.8; GIBIT 2025 art. 31', 'gevonden', P)
E('doelbinding', H, 'Gebruik van gegevens', [1, 2, 3, 4],
  ['Leverancier gebruikt de gegevens alleen voor de uitvoering van deze overeenkomst en volgens de schriftelijke instructies van {{opdrachtgever}}.',
   'Leverancier gebruikt de gegevens niet voor eigen doelen, waaronder het trainen van AI-modellen of productverbetering.'],
  'Lid 1 volgt de AVG en de Hilversumse eis. Lid 2 maakt dat concreet voor huidige clouddiensten.',
  'AVG art. 28 lid 3 onder a; ESB eis 53', 'gevonden (lid 1); afgeleid (lid 2)')
E('geheimhouding', H, 'Geheimhouding', A,
  ['Partijen houden vertrouwelijke informatie geheim, tot [INVULLEN: aantal] jaar na het einde van de overeenkomst.',
   'Bij schending is Leverancier een boete verschuldigd van [INVULLEN: bedrag] per overtreding.'],
  'GIBIT 2025 kent twee jaar nawerking en een boete van 10.000 euro per overtreding. Bij hogere niveaus kan een langere termijn passen.',
  'GIBIT 2025 art. 19', 'gevonden')
E('locatie-1', H, 'Plaats van verwerking', [1],
  ['Leverancier verwerkt de gegevens binnen de Europese Economische Ruimte (EER).',
   'Doorgifte buiten de EER mag alleen met vooraf gegeven schriftelijke toestemming van {{opdrachtgever}} en met de waarborgen van hoofdstuk V van de AVG.'],
  'De Hilversumse leidraad eist verwerking binnen de EER. Op niveau 1 blijft doorgifte met waarborgen mogelijk.',
  'ESB eis 53; AVG art. 44 t/m 46', 'gevonden')
E('locatie-2', H, 'Plaats van verwerking', [2, 3],
  ['Leverancier slaat de gegevens uitsluitend op en verwerkt ze uitsluitend binnen de EER. Dit geldt ook voor back-ups en beheer op afstand.',
   'Doorgifte buiten de EER is niet toegestaan.',
   'Leverancier vermeldt de fysieke locaties in bijlage D en meldt wijzigingen vooraf.'],
  'Vanaf niveau 2 gelden EU-rechtsgebieden voor de gegevens. Dat lukt alleen als ook back-ups en beheer binnen de EER blijven.',
  'EU Cloud Sovereignty Framework, SEAL-2 en SOV-3; AVG art. 44 t/m 46; GIBIT 2025 kent geen artikel over de locatie van data (art. 25 betreft de Software Bill of Materials)', 'afgeleid')
E('locatie-4', H, 'Plaats van verwerking', [4],
  ['Leverancier slaat alle gegevens, waaronder metagegevens, logbestanden, back-ups en ondersteuningsgegevens, uitsluitend op en verwerkt ze uitsluitend binnen de Europese Unie.',
   'Doorgifte of toegang van buiten de Europese Unie is niet toegestaan, ook niet tijdelijk of voor ondersteuning.',
   'Leverancier vermeldt de fysieke locaties in bijlage D. Een wijziging vereist vooraf schriftelijke toestemming.'],
  'SEAL-4 vraagt volledige EU-controle. Ook afgeleide gegevens zoals logs mogen dan de EU niet verlaten.',
  'EU Cloud Sovereignty Framework, SEAL-4 en SOV-3', 'afgeleid')

H = 'Beveiliging en continuiteit'
E('beveiliging-0', H, 'Informatiebeveiliging', [0],
  ['Leverancier treft passende maatregelen om de beschikbaarheid en juistheid van de gegevens te beschermen.'],
  'Openbare gegevens hoeven niet geheim te blijven, maar moeten wel kloppen en bereikbaar zijn.',
  'GIBIT 2025 art. 32 (alleen titel gelezen)', 'afgeleid')
E('beveiliging-1', H, 'Informatiebeveiliging', [1, 2, 3, 4],
  ['Leverancier beschikt over een geldig ISO 27001-certificaat of vergelijkbaar bewijs, waarvan de reikwijdte de dienst omvat.',
   'Leverancier werkt jaarlijks kosteloos mee aan de toets op de Baseline Informatiebeveiliging Overheid en levert daarvoor bewijs aan.',
   'Leverancier zorgt dat personeel en ingeschakelde derden volgens dezelfde beveiligingseisen werken.'],
  'Een certificaat en een jaarlijkse BIO-toets zijn in de Hilversumse leidraad harde eisen. Ze maken beveiliging controleerbaar.',
  'ESB document 15 (ISO 27001), eis 54 en eis 56; AVG art. 32', 'gevonden')
E('incidenten', H, 'Beveiligingsincidenten', [1, 2, 3, 4],
  ['Leverancier meldt een beveiligingsincident direct, en uiterlijk binnen [INVULLEN: aantal] uur na ontdekking, aan de contactpersoon van {{opdrachtgever}}.',
   'De melding bevat de aard van het incident, de getroffen gegevens en de genomen maatregelen.'],
  'De verwerker moet een inbreuk zonder onredelijke vertraging melden, zodat de opdrachtgever zijn eigen meldplicht van 72 uur haalt.',
  'ESB eis 55; AVG art. 33 lid 2', 'gevonden')
E('versleuteling-1', H, 'Versleuteling', [1],
  ['Leverancier versleutelt de gegevens tijdens transport en opslag volgens de stand van de techniek.'],
  'Versleuteling is in de AVG als voorbeeld van een passende maatregel genoemd. Op niveau 1 is het de belangrijkste bescherming tegen toegang van buiten de EU.',
  'AVG art. 32 lid 1 onder a', 'gevonden')
E('versleuteling-2', H, 'Versleuteling en sleutelbeheer', [2],
  ['Leverancier versleutelt de gegevens tijdens transport en opslag volgens de stand van de techniek.',
   'De sleutels worden beheerd door {{opdrachtgever}} of door een in de EER gevestigde partij die {{opdrachtgever}} aanwijst.'],
  'Op niveau 2 blijven afhankelijkheden van niet-EU-partijen bestaan. Eigen sleutelbeheer beperkt wat die partijen kunnen inzien.',
  'AVG art. 32 lid 1 onder a; EU Cloud Sovereignty Framework, SOV-3', 'afgeleid')
E('versleuteling-3', H, 'Versleuteling en sleutelbeheer', [3, 4],
  ['Leverancier versleutelt de gegevens tijdens transport, opslag en waar mogelijk tijdens verwerking.',
   'De sleutels zijn uitsluitend in beheer bij {{opdrachtgever}}, in een voorziening binnen de Europese Unie.',
   'Leverancier heeft geen toegang tot leesbare gegevens, behalve na toestemming van {{opdrachtgever}} per geval. Elke toegang wordt vastgelegd.'],
  'Bij bijzondere gegevens en kritieke processen mag de leverancier technisch niet zelfstandig bij de inhoud kunnen.',
  'EU Cloud Sovereignty Framework, SEAL-3 en SOV-3, SOV-4', 'afgeleid')
E('backup', H, 'Back-up en herstel', A,
  ['Leverancier kan de dienst na een verstoring binnen [INVULLEN: aantal uur] hervatten, met een gegevensverlies van ten hoogste [INVULLEN: periode].',
   'Leverancier test het herstel jaarlijks en stuurt {{opdrachtgever}} het verslag.'],
  'Hilversum eist herstel binnen 4 uur, ten hoogste 1 werkdag gegevensverlies en een jaarlijkse test.',
  'AVG art. 32 lid 1 onder c (herstelvermogen, wettelijk); de concrete waarden (4 uur, 1 werkdag, jaarlijkse test) komen uit ESB eis 67 en zijn geen wet', 'gevonden')
E('personeel', H, 'Personeel en beheer', [3, 4],
  ['Beheer van de dienst gebeurt uitsluitend vanuit de Europese Unie, door personeel dat in dienst is van een in de Europese Unie gevestigde onderneming.',
   'Medewerkers met toegang tot de gegevens hebben een Verklaring Omtrent het Gedrag of vergelijkbare screening en een getekende geheimhoudingsverklaring.'],
  'Niveau 3 staat alleen marginale controle van niet-EU-partijen toe. Beheer vanuit de EU is daarvoor nodig.',
  'EU Cloud Sovereignty Framework, SEAL-3 en SOV-4', 'afgeleid')
E('audit-1', H, 'Controle', [1],
  ['Leverancier stuurt {{opdrachtgever}} jaarlijks een verklaring van een onafhankelijke deskundige over de beveiliging van de dienst.'],
  'De AVG eist dat de verwerker aantoont dat hij zijn verplichtingen nakomt. Op niveau 1 volstaat een verklaring van een derde.',
  'AVG art. 28 lid 3 onder h', 'gevonden')
E('audit-2', H, 'Controle en audits', [2, 3],
  ['{{opdrachtgever}} mag de naleving van deze overeenkomst laten controleren door een onafhankelijke deskundige, na vooraankondiging.',
   'Leverancier werkt mee en geeft toegang tot de informatie en locaties die daarvoor nodig zijn.',
   'Leverancier stuurt daarnaast jaarlijks een verklaring van een onafhankelijke deskundige over de beveiliging van de dienst.'],
  'GIBIT 2025 geeft een controlerecht bij gerede twijfel. Vanaf niveau 2 is controle ook nodig om de soevereiniteitsverklaring te kunnen toetsen.',
  'GIBIT 2025 art. 28; AVG art. 28 lid 3 onder h; EU Cloud Sovereignty Framework, SOV-7', 'gevonden')
E('audit-4', H, 'Controle en audits', [4],
  ['{{opdrachtgever}} mag de naleving van deze overeenkomst [INVULLEN: aantal] keer per jaar laten controleren, ook zonder aanleiding en zonder vooraankondiging.',
   'Leverancier werkt mee en geeft toegang tot alle informatie, systemen en locaties, ook bij onderaannemers.',
   'Het beveiligingstoezicht (security operations) op de dienst vindt plaats binnen de Europese Unie.'],
  'Bij volledige soevereiniteit moet de opdrachtgever zelf kunnen vaststellen dat er geen afhankelijkheden buiten de EU zijn.',
  'EU Cloud Sovereignty Framework, SEAL-4 en SOV-7; GIBIT 2025 art. 28', 'afgeleid')

H = 'Dienstverlening'
E('beschikbaarheid', H, 'Beschikbaarheid', A,
  ['Leverancier garandeert een beschikbaarheid van ten minste [INVULLEN: percentage] per maand. De service levels staan in bijlage C.'],
  'Hilversum eist 99,5 procent per maand.',
  'ESB eis 69', 'gevonden')
E('helpdesk', H, 'Ondersteuning en afspraken', A,
  ['Leverancier heeft een Nederlandstalige helpdesk, bereikbaar op werkdagen van [INVULLEN: tijden], en een storingsdienst daarbuiten.',
   'Partijen leggen werkafspraken vast in een Dossier Afspraken en Procedures (DAP).'],
  'Helpdesk en DAP staan in zowel de Hilversumse leidraad als de Haagse conceptovereenkomst.',
  'ESB eis 66 en 68; Den Haag conceptovereenkomst e-depot art. 19', 'gevonden')

H = 'Soevereiniteit'
E('verzoeken', H, 'Verzoeken van buitenlandse autoriteiten', [1, 2, 3, 4],
  ['Krijgt Leverancier of een groepsmaatschappij een verzoek van een autoriteit buiten de EER om gegevens te verstrekken, dan meldt Leverancier dit vooraf aan {{opdrachtgever}}, voor zover de wet dat toelaat.',
   'Leverancier vecht het verzoek aan waar dat mogelijk is en verstrekt niet meer dan strikt verplicht.'],
  'De AVG erkent een bevel van een derde land alleen via een internationale overeenkomst. Deze eis maakt zichtbaar wanneer dat risico zich voordoet.',
  'AVG art. 48; EU Cloud Sovereignty Framework, SOV-2', 'afgeleid')
E('jurisdictie-2', H, 'Blootstelling aan niet-EU-recht', [2],
  ['Leverancier verklaart in bijlage E aan welke wetgeving van buiten de EER hij, zijn groep of zijn onderaannemers zijn onderworpen, en welke maatregelen hij daartegen heeft genomen.',
   'Leverancier vernieuwt de verklaring jaarlijks en bij elke wijziging.'],
  'Op niveau 2 mogen afhankelijkheden bestaan, maar ze moeten bekend en beheerst zijn.',
  'EU Cloud Sovereignty Framework, SEAL-2 en SOV-2', 'afgeleid')
E('jurisdictie-3', H, 'Zeggenschap en rechtsmacht', [3, 4],
  ['Leverancier is gevestigd in de Europese Unie. De uiteindelijke zeggenschap over Leverancier ligt bij personen of ondernemingen in de Europese Unie.',
   'Leverancier is niet onderworpen aan wetgeving van buiten de Europese Unie op grond waarvan toegang tot de gegevens kan worden afgedwongen.',
   'Leverancier bevestigt dit in bijlage E en vernieuwt die verklaring jaarlijks en bij elke wijziging.'],
  'Vanaf niveau 3 moeten EU-partijen de wezenlijke invloed hebben. Dat begint bij eigendom en rechtsmacht.',
  'EU Cloud Sovereignty Framework, SEAL-3, SOV-1 en SOV-2', 'afgeleid')
E('zeggenschap', H, 'Wijziging van zeggenschap', [3, 4],
  ['Leverancier meldt een voorgenomen wijziging van zeggenschap ten minste [INVULLEN: aantal] maanden vooraf.',
   'Komt de zeggenschap bij een partij buiten de Europese Unie te liggen, dan mag {{opdrachtgever}} de overeenkomst kosteloos ontbinden. Het exitplan in bijlage F is dan van toepassing.'],
  'Een overname kan het niveau van de dienst in één keer verlagen. De opdrachtgever moet dan weg kunnen.',
  'EU Cloud Sovereignty Framework, SOV-1; ESB eis 13 (overname)', 'afgeleid')
E('subverwerkers-1', H, 'Subverwerkers en onderaannemers', [1],
  ['Leverancier schakelt alleen de subverwerkers in die in bijlage D staan.',
   'Leverancier meldt een wijziging ten minste [INVULLEN: aantal] dagen vooraf. {{opdrachtgever}} kan bezwaar maken.',
   'Leverancier legt subverwerkers dezelfde verplichtingen op en blijft volledig verantwoordelijk.'],
  'De AVG staat algemene toestemming met bezwaarrecht toe. Dat past bij lage impact.',
  'AVG art. 28 lid 2 en 4; ESB par. 2.7.6.3', 'gevonden')
E('subverwerkers-2', H, 'Subverwerkers en onderaannemers', [2, 3, 4],
  ['Leverancier schakelt alleen de subverwerkers en onderaannemers in die in bijlage D staan.',
   'Een nieuwe of andere subverwerker vereist vooraf schriftelijke toestemming van {{opdrachtgever}} per geval.',
   'Leverancier legt subverwerkers dezelfde verplichtingen op, waaronder de eisen aan plaats van verwerking en rechtsmacht, en blijft volledig verantwoordelijk.'],
  'De keten bepaalt het werkelijke niveau. Toestemming per geval voorkomt dat een nieuwe schakel het niveau ongemerkt verlaagt.',
  'AVG art. 28 lid 2 en 4; EU Cloud Sovereignty Framework, SOV-5', 'afgeleid')
E('keten-3', H, 'Inzicht in de keten', [3],
  ['Leverancier levert een overzicht van de softwareonderdelen en diensten van derden waarvan de dienst afhankelijk is, met per onderdeel de herkomst en de locatie van de gegevens.',
   'Leverancier werkt het overzicht bij elke wezenlijke wijziging bij.'],
  'GIBIT 2025 kent een software bill of materials die ook de locatie van data beschrijft. Hier is die nodig om afhankelijkheden buiten de EU te zien.',
  'GIBIT 2025 art. 25; EU Cloud Sovereignty Framework, SOV-5', 'gevonden (overzicht); afgeleid (niveau)')
E('keten-4', H, 'Keten zonder kritieke afhankelijkheden buiten de EU', [4],
  ['Leverancier levert een overzicht van alle hardware, software en diensten van derden waarvan de dienst afhankelijk is, met per onderdeel de herkomst.',
   'De dienst heeft geen kritieke afhankelijkheden van partijen buiten de Europese Unie. Leverancier verklaart dit in bijlage E.',
   'De broncode van de dienst is open source, of is in bewaring gegeven (escrow) zodat {{opdrachtgever}} de dienst zelfstandig kan voortzetten.'],
  'Dit is de definitie van SEAL-4. De Europese Commissie noemt dit niveau nu moeilijk haalbaar; vraag het alleen als het echt nodig is.',
  'EU Cloud Sovereignty Framework, SEAL-4, SOV-5 en SOV-6', 'afgeleid')

H = 'Exit'
E('dataoverdracht', H, 'Overdracht van gegevens', A,
  ['Leverancier geeft {{opdrachtgever}} op elk moment kosteloos toegang tot de gegevens en levert op verzoek een kopie in een gangbaar, open bestandsformaat.',
   'Na het einde van de overeenkomst draagt Leverancier alle gegevens binnen [INVULLEN: termijn] kosteloos over.'],
  'Zonder eigen gegevens kan de opdrachtgever niet overstappen. Hilversum en GIBIT regelen dit kosteloos.',
  'ESB eis 12; GIBIT 2025 art. 22', 'gevonden')
E('exitplan-1', H, 'Exitplan', [1, 2],
  ['Leverancier heeft een exitplan (bijlage F) dat beschrijft hoe de dienstverlening doorgaat bij faillissement, overname of ontbinding van Leverancier of van een kritieke ketenpartner.',
   'Leverancier werkt bij het einde van de overeenkomst mee aan de overstap naar een andere leverancier of naar eigen beheer.'],
  'Hilversum eist een uitgewerkte exitstrategie. Het Rijk verplicht sinds juli 2026 een exitplan voor belangrijke clouddiensten.',
  'ESB eis 13; GIBIT 2025 art. 29; Rijksoverheid cloudbeleid 3 juli 2026; Data Act hoofdstuk VI (alleen op naam)', 'gevonden')
E('exitplan-3', H, 'Exitplan', [3, 4],
  ['Leverancier heeft een exitplan (bijlage F) dat beschrijft hoe de dienstverlening doorgaat bij faillissement, overname of ontbinding van Leverancier of van een kritieke ketenpartner.',
   'Partijen testen het exitplan jaarlijks. Leverancier herstelt gebreken binnen [INVULLEN: termijn].',
   'Het exitplan maakt het mogelijk dat {{opdrachtgever}} de dienst binnen [INVULLEN: termijn] zelf of bij een andere leverancier in de Europese Unie voortzet.'],
  'Bij kritieke processen is een plan op papier niet genoeg. Een jaarlijkse test laat zien of overstappen werkelijk kan.',
  'ESB eis 13; GIBIT 2025 art. 29; Rijksoverheid cloudbeleid 3 juli 2026; EU Cloud Sovereignty Framework, SOV-4', 'gevonden (plan); afgeleid (test)')
E('vernietiging', H, 'Vernietiging van gegevens', [1, 2, 3, 4],
  ['Na de overdracht vernietigt Leverancier alle gegevens, ook in back-ups, binnen [INVULLEN: termijn] en bevestigt dit schriftelijk.'],
  'De AVG laat de opdrachtgever kiezen tussen teruggave en wissen. Een schriftelijke bevestiging maakt het controleerbaar.',
  'AVG art. 28 lid 3 onder g; GIBIT 2025 art. 22', 'gevonden')

H = 'Financieel en juridisch'
E('prijs', H, 'Prijs en facturering', A,
  ['De prijzen staan in het prijzenblad van de Inschrijving. Leverancier factureert [INVULLEN: moment en wijze].'],
  'Vast onderdeel van elke overeenkomst.',
  'Den Haag conceptovereenkomst e-depot art. 4 en 5', 'gevonden')
E('aansprakelijkheid', H, 'Aansprakelijkheid en verzekering', A,
  ['Voor aansprakelijkheid gelden de algemene voorwaarden uit artikel "Toepasselijke voorwaarden", tenzij hier anders is bepaald: [INVULLEN: afwijking of "geen"].',
   'Leverancier is en blijft passend verzekerd en toont dit op verzoek aan.'],
  'GIBIT 2025 beperkt overige schade tot tweemaal de jaarvergoeding per gebeurtenis. Bij gevoelige gegevens kan een hoger bedrag passen; dat is een keuze voor de jurist.',
  'GIBIT 2025 art. 17 en 18; ESB par. 3.6.1', 'gevonden')
E('beeindiging-0', H, 'Opzegging en ontbinding', [0, 1],
  ['Voor opzegging en ontbinding gelden de algemene voorwaarden uit artikel "Toepasselijke voorwaarden".'],
  'Voor lage niveaus volstaan de standaardregels.',
  'GIBIT 2025 art. 27', 'gevonden')
E('beeindiging-2', H, 'Opzegging en ontbinding', [2, 3, 4],
  ['Voor opzegging en ontbinding gelden de algemene voorwaarden uit artikel "Toepasselijke voorwaarden".',
   '{{opdrachtgever}} mag de overeenkomst daarnaast ontbinden als Leverancier een artikel uit het hoofdstuk Soevereiniteit of het artikel "Plaats van verwerking" niet nakomt, of als de verklaring in bijlage E onjuist blijkt.'],
  'De soevereiniteitseisen zijn de reden voor dit niveau. Schending moet daarom einde contract kunnen betekenen.',
  'GIBIT 2025 art. 27; EU Cloud Sovereignty Framework (niveau als kern van de opdracht)', 'afgeleid')

BIJLAGEN = [
 dict(id='bijlage-a', titel='Bijlage A: Gegevens in dit contract', niveaus=A, alsSoort=None,
      inhoud=['Deze overeenkomst geldt voor de volgende gegevens: {{gegevens}}.', 'Indeling: {{niveau}} ({{niveaunaam}}).'],
      toelichting='Alleen namen van kolommen en gegevenssoorten, nooit de gegevens zelf.', bron='Eigen opzet'),
 dict(id='bijlage-b', titel='Bijlage B: Verwerkersovereenkomst (kern)', niveaus=[1, 2, 3, 4], alsSoort=P,
      inhoud=['Gebruik de standaard verwerkersovereenkomst van uw organisatie: [INVULLEN: VNG Standaard Verwerkersovereenkomst Gemeenten of het rijksmodel].',
              'Ten minste opnemen: onderwerp en duur van de verwerking; soort persoonsgegevens en betrokkenen; verwerking alleen op instructie; geheimhouding; beveiligingsmaatregelen; regels voor subverwerkers; hulp bij verzoeken van betrokkenen en bij meldingen van inbreuken; teruggave of wissen na afloop; medewerking aan audits.'],
      toelichting='De opsomming volgt artikel 28 lid 3 AVG. De modeltekst zelf is hier bewust niet overgenomen.', bron='AVG art. 28 lid 3; ESB eis 52'),
 dict(id='bijlage-c', titel='Bijlage C: Service levels', niveaus=A, alsSoort=None,
      inhoud=['Beschikbaarheid: [INVULLEN: percentage per maand].', 'Hersteltijd: [INVULLEN: uren]. Maximaal gegevensverlies: [INVULLEN: periode].',
              'Helpdesk: [INVULLEN: dagen en tijden]. Storingsdienst: [INVULLEN].', 'Rapportage: [INVULLEN: frequentie].'],
      toelichting='Ter vergelijking: Hilversum vraagt 99,5 procent, herstel binnen 4 uur en ten hoogste 1 werkdag verlies.', bron='ESB eis 66 t/m 69'),
 dict(id='bijlage-d', titel='Bijlage D: Subverwerkers en locaties', niveaus=[1, 2, 3, 4], alsSoort=None,
      inhoud=['Per subverwerker of onderaannemer: naam, vestigingsland, land van uiteindelijke zeggenschap, taak, locatie van verwerking.', '[INVULLEN: tabel door Leverancier]'],
      toelichting='Zonder deze lijst is het niveau van de keten niet te beoordelen.', bron='AVG art. 28 lid 2; GIBIT 2025 art. 25'),
 dict(id='bijlage-e', titel='Bijlage E: Soevereiniteitsverklaring', niveaus=[2, 3, 4], alsSoort=None,
      inhoud=['Leverancier verklaart: (1) waar hij is gevestigd en wie de uiteindelijke zeggenschap heeft; (2) aan welke wetgeving van buiten de EU hij, zijn groep en zijn onderaannemers zijn onderworpen; (3) waar gegevens, back-ups en sleutels zich bevinden; (4) van waaruit beheer en beveiligingstoezicht plaatsvinden; (5) van welke partijen buiten de EU de dienst afhankelijk is.',
              'Leverancier vernieuwt deze verklaring jaarlijks en bij elke wijziging. Een onjuiste verklaring is een tekortkoming.'],
      toelichting='De vijf punten volgen de doelen SOV-1 tot en met SOV-5 van het Europese kader.', bron='EU Cloud Sovereignty Framework, SOV-1 t/m SOV-5'),
 dict(id='bijlage-f', titel='Bijlage F: Exitplan', niveaus=[1, 2, 3, 4], alsSoort=None,
      inhoud=['Het exitplan beschrijft ten minste: aanleidingen (einde contract, faillissement, overname, ontbinding); stappen en termijnen; formaat en wijze van overdracht van gegevens; ondersteuning door Leverancier en de kosten; voortzetting van de dienst tijdens de overstap; vernietiging van gegevens na afloop.',
              '[INVULLEN: exitplan van Leverancier]'],
      toelichting='Op niveau 3 en 4 wordt het plan jaarlijks getest.', bron='ESB eis 13; GIBIT 2025 art. 29'),
]

OVEREENKOMST = dict(
  titel='Overeenkomst {{aankoop}}',
  aanhef=['ONDERGETEKENDEN:',
          '1. {{opdrachtgever}}, gevestigd te [INVULLEN: adres], rechtsgeldig vertegenwoordigd door [INVULLEN: functie, naam], hierna: Opdrachtgever;',
          '2. [INVULLEN: statutaire naam Leverancier], gevestigd te [INVULLEN: plaats], ingeschreven bij de Kamer van Koophandel onder nummer [INVULLEN: KvK-nummer], rechtsgeldig vertegenwoordigd door [INVULLEN: functie, naam], hierna: Leverancier;'],
  overwegingen=['Opdrachtgever heeft een aanbesteding gehouden voor {{aankoop}} en de opdracht aan Leverancier gegund.',
                'De gegevens in bijlage A zijn ingedeeld op niveau {{niveau}} ({{niveaunaam}}) van het EU Cloud Sovereignty Framework.',
                'Partijen leggen in deze overeenkomst vast onder welke voorwaarden Leverancier de dienst levert.'],
  slot=['Aldus op de laatste van de twee hierna genoemde data overeengekomen en in tweevoud ondertekend,',
        '[INVULLEN: plaats, datum]    [INVULLEN: plaats, datum]',
        'Opdrachtgever: [INVULLEN: naam en functie]    Leverancier: [INVULLEN: naam en functie]'])

DENHAAG = dict(
  organisatie='Gemeente Den Haag',
  voorblad=['Concept Overeenkomst {{aankoop}}', '[INVULLEN: dienst, bijvoorbeeld DPZ]', '[INVULLEN: looptijd, bijvoorbeeld 2027-2031]', 'Gemeente Den Haag', '-', '[Leverancier]'],
  kop=['OVEREENKOMST', '{{aankoop}}', 'Kenmerk [INVULLEN: aanbestedingsnummer]'],
  partij='De gemeente Den Haag, zetelende te 2511 BT Den Haag aan het Spui 70, te dezen rechtsgeldig vertegenwoordigd door [INVULLEN: functie, naam], daartoe aangewezen door de burgemeester op grond van artikel 171 Gemeentewet en artikel 10:3 Algemene wet bestuursrecht, hierna te noemen: "Opdrachtgever";',
  leverancier='[INVULLEN: volledige statutaire naam Leverancier], statutair gevestigd te [INVULLEN: plaats], ingeschreven bij de Kamer van Koophandel onder nummer [INVULLEN: KvK-nummer], te dezen rechtsgeldig vertegenwoordigd door [INVULLEN: functie, naam], hierna te noemen: "Leverancier";',
  slot=['Aldus op de laatste van de twee hierna genoemde data overeengekomen en in tweevoud ondertekend,',
        'Den Haag, [datum]\t[Plaats], [datum]', '[functienaam ondertekenaar]\t[naam Leverancier]', '[naam ondertekenaar]\t[functie en naam ondertekenaar]'],
  voettekst='Paraaf Opdrachtgever:            Paraaf Leverancier:',
  voorwaarden='GIBIT 2023 (volgens denhaag.nl de voorwaarden voor alle ICT-opdrachten; controleer of inmiddels GIBIT 2025 geldt)',
  bronnen=['dh-edepot', 'dh-bieb', 'dh-leidraad', 'dh-voorwaarden'],
  let_op='Demo-opmaak, nagebouwd naar openbare Haagse aanbestedingsstukken op TenderNed. Geen officieel document van de gemeente Den Haag en zonder huisstijl of logo.')
