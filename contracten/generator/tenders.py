# -*- coding: utf-8 -*-
"""Tendersoorten en extra contractclausules per soort. Aanvulling op data.py."""
D = {
 'aivd': 'AIVD/MIVD inlichtingenproduct',
 'apv': 'APV-handhaving en vergunningen (evenementen, horeca)',
 'aanb': 'Aanbestedingsdossiers',
 'arch': 'Archief en e-depot',
 'bag': 'BAG (Basisregistratie Adressen en Gebouwen)',
 'bgt': 'BGT / BRT / BRK-kadaster',
 'big': 'BIG-register (openbaar deel)',
 'boa': 'BOA-registraties en handhavingsbonnen',
 'brpl': 'BRP landelijk (RvIG)',
 'brp': 'BRP-persoonslijst (Basisregistratie Personen)',
 'bsn': 'BSN-voorziening',
 'bz': 'BZ diplomatieke berichten',
 'bri': 'Basisregistratie Inkomen (BRI)',
 'bro': 'Basisregistratie Ondergrond (BRO)',
 'beschw': 'Beschermd wonen / maatschappelijke opvang',
 'bibob': 'Bibob-onderzoeken',
 'bijst': 'Bijstandsdossier (Participatiewet)',
 'bodem': 'Bodeminformatie / milieuvergunningen',
 'bouwt': 'Bouwtekeningen van vitale/gevoelige objecten',
 'burg': 'Burgerlijke stand (akten geboorte, huwelijk, overlijden)',
 'peil': 'Burgerpeilingen / panels',
 'cbr': 'CBR medische keuringen en rijbewijsgegevens',
 'cbs': 'CBS microdata (CBS Microdata Services)',
 'cjib': 'CJIB boetes en inning',
 'coa': 'COA-bewonersregistratie asielzoekerscentra',
 'cam': 'Cameratoezicht (openbare ruimte)',
 'consul': 'Consulaire gegevens en paspoorten buitenland',
 'crisis': 'Crisisbeheersing en rampenbestrijding',
 'duo': "DUO studiefinanciering en diploma's",
 'def': 'Defensie operationele informatie',
 'defp': 'Defensie personeelsdossier (militair en burger)',
 'digid': 'DigiD authenticatiegegevens (Logius)',
 'douane': 'Douane-aangiften en goederenstromen',
 'email': 'E-mail en documentbeheer',
 'ezk': 'EZK exportcontrole en dual-use',
 'fiod': 'FIOD-opsporingsdossiers',
 'fin': 'Financiele administratie',
 'fisc': 'Fiscale gegevens burgers (aangifte IB, vermogen)',
 'fsv': 'Fraude Signalering Voorziening (FSV) Belastingdienst',
 'fraude': 'Fraude- en handhavingsonderzoek sociaal domein',
 'gerub': 'Gerubriceerde Rijksinformatie (algemeen VIR-BI)',
 'gevang': 'Gevangeniswezen (DJI) gedetineerdendossier',
 'huis': 'Huisvestingswet woningzoekenden',
 'iam': 'IAM en logbestanden',
 'inb': 'Inburgering en participatiedossier',
 'infect': 'Infectieziektemeldingen en vaccinatieregistratie (GGD)',
 'inkoop': 'Inkoop- en aanbestedingsdossiers',
 'invord': 'Invordering en kwijtschelding',
 'jgz': 'JGZ-dossier (jeugdgezondheidszorg)',
 'jeugd': 'Jeugdhulpdossier (Jeugdwet)',
 'just': 'Justitiele en strafvorderlijke gegevens (Justitiele documentatie)',
 'kad': 'Kadaster / BRK (Basisregistratie Kadaster)',
 'kamer': 'Kamerstukken',
 'kiez': 'Kiezersregister en stempassen',
 'kind': 'Kinderopvang (LRK) en toezicht',
 'klacht': 'Klachten en bezwaarschriften',
 'klant': 'Klantcontact/KCC',
 'kvk': 'KvK Handelsregister',
 'lbb': 'Landelijk Bibob-bureau adviezen',
 'leerv': 'Leerlingenvervoer',
 'leerpl': 'Leerplicht en RMC (voortijdig schoolverlaters)',
 'mr': 'Ministerraadstukken en geheimhouding',
 'ncc': 'NCC / crisisdata',
 'nctv': 'NCTV-dreigingsinformatie en terrorismelijst',
 'natarch': 'Nationaal Archief / overgedragen archieven',
 'natur': 'Naturalisatie- en nationaliteitsdossier',
 'om': 'OM-zaaksysteem en strafdossiers',
 'omg': 'Omgevingsvergunningen (Omgevingswet / DSO)',
 'open': 'Open data (afvalkalender, dienstregeling, begroting)',
 'pdir': 'P-Direkt personeelsdossier Rijksoverheid',
 'park': 'Parkeervergunningen en kentekens',
 'pat': 'Patientendossier (WGBO)',
 'pers': 'Personeelsdossier (HRM/salaris, verzuim)',
 'pga': 'Persoonsgerichte aanpak / zorg- en veiligheidshuis',
 'pol': 'Politiegegevens (operationeel)',
 'rdw': 'RDW kentekenregister',
 'rivm': 'RIVM vaccinatiegegevens (Praeventis, COVID)',
 'raad': 'Raadsstukken (openbaar en geheim)',
 'radic': 'Radicalisering/religieuze informatie (rapportages gemeenten)',
 'recl': 'Reclasseringsdossier',
 'reis': 'Reisdocumenten- en rijbewijsaanvragen (incl. pasfoto)',
 'rijksmail': 'Rijks-e-mail en Microsoft 365 (SLM Rijk)',
 'svb': 'SVB (AOW, Kinderbijslag)',
 'schuld': 'Schuldhulpverleningsdossier',
 'slacht': 'Slachtoffergegevens (OM/Slachtofferloket)',
 'sport': 'Sportpassen en minimaregelingen',
 'rvo': 'Subsidies RVO en landbouwgegevens',
 'subs': 'Subsidies en subsidieaanvragen',
 'suwi': 'Suwinet-gegevens (UWV, SVB, Belastingdienst via Suwinet-Inkijk)',
 'toesl': 'Toeslagendossier (Awir: zorg-, huur-, kinderopvangtoeslag)',
 'ubo': 'UBO-register (KvK)',
 'uwv': 'UWV uitkeringen (WW, WIA, Ziektewet)',
 'vog': 'VOG-aanvragen (Justis)',
 'vt': 'Veilig Thuis-meldingen (huiselijk geweld/kindermishandeling)',
 'verstr': 'Verstrekkingsbeperking / geheim adres BRP',
 'vital': 'Vitale infrastructuur Rijkswaterstaat (sluizen, waterkeringen, SCADA)',
 'vreem': 'Vreemdelingendossier (IND)',
 'wodc': 'WODC onderzoeksdata',
 'woz': 'WOZ-waarde en objectgegevens',
 'wifi': 'Wifi-/sensor-tracking openbare ruimte',
 'wijk': 'Wijkteam-/sociaal-teamdossier',
 'wmo': 'Wmo-dossier (maatwerkvoorzieningen)',
 'woodos': 'Woo-dossiers (verzoeken en besluiten)',
 'wooverz': 'Woo-verzoeken',
 'zin': 'Zorginstituut / Zorgverzekeringswet declaratiedata',
 'eherk': 'eHerkenning / Mijn Overheid Berichtenbox',
 'gemb': 'Gemeentelijke belastingen (OZB, afval, rioolheffing) aanslagen',
 'meld': 'Meldingen openbare ruimte',
 'ncc2': 'NCC / crisisdata',
}

TENDERSOORTEN = []
def T(id, label, groep, ds, seal, extra=None):
    TENDERSOORTEN.append(dict(id=id, label=label, groep=groep, datasoorten=[D[k] for k in ds], seal=seal, extra=extra or []))

G1, G2, G3, G4, G5, G6, G7, G8 = ('ICT', 'Sociaal domein en zorg', 'Fysiek domein en bouw', 'Facilitair',
    'Inhuur en advies', 'Veiligheid en handhaving', 'Rijk-specifiek', 'Provincie en waterschap')

# ICT
T('ict-saas', 'Software als dienst (SaaS)', G1, ['email', 'klant', 'fin'], 2)
T('ict-iaas', 'Cloudhosting (IaaS en PaaS)', G1, ['email', 'iam', 'fin'], 2)
T('ict-m365', 'Kantoorautomatisering en samenwerking (Microsoft 365 of gelijkwaardig)', G1, ['email', 'pers', 'iam'], 2)
T('ict-zaak', 'Zaaksysteem en workflow', G1, ['klacht', 'omg', 'woodos'], 2)
T('ict-dms', 'Documentbeheer en e-depot', G1, ['arch', 'email', 'woodos'], 2)
T('ict-burgerzaken', 'Applicatie burgerzaken (BRP, reisdocumenten, burgerlijke stand)', G1, ['brp', 'reis', 'burg', 'verstr'], 3)
T('ict-bi', 'Data-, analyse- en BI-platform', G1, ['pers', 'fin', 'open'], 2)
T('ict-iam', 'Identiteits- en toegangsbeheer', G1, ['iam', 'digid', 'eherk'], 3)
T('ict-soc', 'Security Operations Center en logmonitoring', G1, ['iam', 'email'], 3)
T('ict-pentest', 'Penetratietests en beveiligingsaudits', G1, ['iam'], 2)
T('ict-integratie', 'Integratieplatform en koppelingen (ESB, API-gateway)', G1, ['klant', 'suwi', 'brp'], 2)
T('ict-ai', 'AI-toepassingen en taalmodellen', G1, ['klant', 'woodos', 'email'], 2)
T('ict-werkplek', 'Werkplekken en eindgebruikersapparatuur (inclusief beheer)', G1, ['iam', 'email'], 2)
T('ict-contact', 'Telefonie en contactcentrumplatform', G1, ['klant', 'klacht'], 2)
T('ict-web', 'Website, intranet en contentbeheer', G1, ['open', 'klant'], 1)
T('ict-maatwerk', 'Softwareontwikkeling op maat', G1, ['fin', 'pers'], 2)
T('ict-beheer', 'Applicatiebeheer en onderhoud', G1, ['fin', 'pers', 'klant'], 2)
T('ict-datacenter', 'Datacenter en colocatie', G1, ['iam', 'email'], 3)
T('ict-netwerk', 'Netwerk, WAN en connectiviteit', G1, ['iam'], 2)
T('ict-gis', 'Geo-informatiesysteem en kaartviewers', G1, ['bag', 'bgt', 'kad', 'open'], 1)
T('ict-iot', 'Sensornetwerken en smart city (IoT)', G1, ['wifi', 'cam', 'meld'], 2)
T('ict-tenderplatform', 'Aanbestedingsplatform en contractmanagement', G1, ['aanb', 'inkoop', 'fin'], 2)

# Sociaal domein en zorg
T('soc-wmo', 'Maatwerkvoorzieningen Wmo (huishoudelijke hulp, begeleiding)', G2, ['wmo', 'wijk'], 3)
T('soc-jeugd', 'Jeugdhulp (ambulant, pleegzorg, residentieel)', G2, ['jeugd', 'wijk'], 3)
T('soc-beschermd', 'Beschermd wonen en maatschappelijke opvang', G2, ['beschw', 'wmo'], 3)
T('soc-schuld', 'Schuldhulpverlening', G2, ['schuld', 'invord'], 3)
T('soc-reintegratie', 'Re-integratie en arbeidsparticipatie (Participatiewet)', G2, ['bijst', 'inb'], 3)
T('soc-inburgering', 'Inburgeringsonderwijs en maatschappelijke begeleiding', G2, ['inb', 'natur'], 2)
T('soc-leerlingenvervoer', 'Leerlingenvervoer', G2, ['leerv', 'jeugd'], 2)
T('soc-wmo-vervoer', 'Collectief vraagafhankelijk vervoer (Wmo-vervoer)', G2, ['wmo', 'leerv'], 2)
T('soc-veilig-thuis', 'Advies- en meldpunt huiselijk geweld en kindermishandeling', G2, ['vt', 'pga'], 3)
T('soc-jgz', 'Jeugdgezondheidszorg', G2, ['jgz', 'infect'], 3)
T('soc-ggd', 'GGD-taken en infectieziektebestrijding', G2, ['infect', 'rivm', 'pat'], 3)
T('soc-hulpmiddelen', 'Hulpmiddelen en woningaanpassingen', G2, ['wmo'], 2)
T('soc-fraude', 'Handhaving en fraudeonderzoek sociaal domein (data-analyse)', G2, ['fraude', 'suwi', 'bijst'], 3)
T('soc-clientondersteuning', 'Onafhankelijke cliëntondersteuning', G2, ['wmo', 'wijk'], 2)
T('soc-kinderopvang', 'Toezicht en registratie kinderopvang', G2, ['kind', 'bsn'], 2)

# Fysiek domein en bouw
T('fys-bouw', 'Utiliteitsbouw en renovatie (UAV 2012)', G3, ['bouwt', 'fin'], 1)
T('fys-gww', 'Grond-, weg- en waterbouw (UAV-GC)', G3, ['bgt', 'bro', 'bodem'], 1)
T('fys-onderhoud-openbare-ruimte', 'Beheer en onderhoud openbare ruimte', G3, ['meld', 'bgt'], 1)
T('fys-afval', 'Afvalinzameling en -verwerking', G3, ['gemb', 'meld'], 1)
T('fys-riolering', 'Riolering en watersystemen', G3, ['bro', 'bgt'], 1)
T('fys-energie', 'Energietransitie en warmtenetten', G3, ['bag', 'fin'], 1)
T('fys-vastgoed', 'Vastgoedonderhoud en facility services gebouwen', G3, ['bouwt', 'fin'], 1)
T('fys-ontwerp', 'Architect, ontwerp en ingenieursdiensten', G3, ['bouwt', 'bgt'], 1)
T('fys-verlichting', 'Openbare verlichting', G3, ['bgt', 'meld'], 1)
T('fys-groen', 'Groenbeheer en bomen', G3, ['bgt', 'meld'], 0)
T('fys-bodemsanering', 'Bodemonderzoek en -sanering', G3, ['bodem', 'bro'], 1)
T('fys-verkeer', 'Verkeersmanagement en verkeersregelinstallaties', G3, ['wifi', 'cam', 'park'], 2)
T('fys-vergunningen', 'Uitbesteding vergunningverlening en toezicht (omgevingsdienst)', G3, ['omg', 'bodem', 'apv'], 2)
T('fys-parkeren', 'Parkeerbeheer en parkeerhandhaving', G3, ['park', 'cam'], 2)
T('fys-woz', 'Taxatie WOZ en gemeentelijke belastingen', G3, ['woz', 'gemb', 'bag'], 2)

# Facilitair
T('fac-schoonmaak', 'Schoonmaak', G4, ['fin'], 0)
T('fac-catering', 'Catering en bedrijfsrestaurant', G4, ['fin'], 0)
T('fac-beveiliging', 'Bewaking, receptie en toegangscontrole gebouwen', G4, ['cam', 'iam'], 2)
T('fac-inrichting', 'Kantoormeubilair en inrichting', G4, ['fin'], 0)
T('fac-print', 'Printen, scannen en postverwerking', G4, ['email', 'arch'], 2)
T('fac-wagenpark', 'Wagenpark en mobiliteit', G4, ['fin', 'rdw'], 1)
T('fac-drukwerk', 'Communicatie, drukwerk en campagnes', G4, ['open'], 0)
T('fac-opleiding', 'Opleidingen en trainingen', G4, ['pers'], 1)
T('fac-reizen', 'Dienstreizen en evenementen', G4, ['pers', 'fin'], 1)

# Inhuur en advies
T('inh-interim', 'Interim-professionals en zzp (raamovereenkomst)', G5, ['pers'], 1)
T('inh-detachering', 'Detachering en uitzendkrachten', G5, ['pers'], 1)
T('inh-ict', 'ICT-inhuur (programmeurs, architecten, testers)', G5, ['iam', 'email'], 2)
T('inh-advies', 'Organisatie- en managementadvies', G5, ['fin', 'pers'], 1)
T('inh-juridisch', 'Juridisch advies en procesvertegenwoordiging', G5, ['klacht', 'woodos'], 2)
T('inh-accountant', 'Accountantscontrole en financiele audit', G5, ['fin', 'pers'], 2)
T('inh-onderzoek', 'Onderzoek, evaluatie en beleidsadvies', G5, ['peil', 'open'], 1)
T('inh-salaris', 'Salaris- en personeelsadministratie', G5, ['pers', 'fisc'], 3)
T('inh-projectbureau', 'Projectbureau en programmamanagement', G5, ['fin'], 1)

# Veiligheid en handhaving
T('vei-camera', 'Cameratoezicht openbare ruimte', G6, ['cam'], 3)
T('vei-boa', 'Handhavingssysteem en BOA-uitrusting (bodycams, bonnen)', G6, ['boa', 'apv'], 3)
T('vei-crisis', 'Crisisbeheersing en meldkamersystemen', G6, ['crisis', 'ncc'], 3)
T('vei-bibob', 'Bibob-screening en integriteitsonderzoek', G6, ['bibob', 'lbb', 'kvk'], 3)
T('vei-persoonsgericht', 'Persoonsgerichte aanpak en zorg- en veiligheidshuis (casusregie)', G6, ['pga', 'radic'], 3)
T('vei-anpr', 'Kentekenherkenning (ANPR)', G6, ['park', 'cam', 'rdw'], 3)
T('vei-brandweer', 'Brandweermaterieel en -systemen', G6, ['crisis'], 2)
T('vei-evenementen', 'Evenementen- en horecavergunningen met toezicht', G6, ['apv'], 2)

# Rijk-specifiek
T('rijk-pdirekt', 'HR- en salarisdienstverlening Rijk', G7, ['pdir', 'pers'], 3)
T('rijk-reisdocumenten', 'Productie en uitgifte van reisdocumenten', G7, ['reis', 'consul'], 3)
T('rijk-defensie', 'Defensie-ICT en operationele systemen', G7, ['def', 'defp', 'gerub'], 4)
T('rijk-gerubriceerd', 'Gerubriceerde informatieverwerking (VIR-BI)', G7, ['gerub', 'mr'], 4)
T('rijk-justitie', 'Justitieketen-ICT (OM, DJI, reclassering)', G7, ['om', 'gevang', 'recl', 'slacht', 'just'], 3)
T('rijk-belasting', 'Belastingdienst, toeslagen en fraudesignalering', G7, ['fisc', 'toesl', 'fsv', 'fiod'], 3)
T('rijk-uitkeringen', 'Uitkeringsuitvoering (UWV, SVB)', G7, ['uwv', 'svb', 'suwi'], 3)
T('rijk-logius', 'Digitale identiteit en overheidsvoorzieningen (DigiD, eHerkenning)', G7, ['digid', 'eherk', 'bsn'], 3)
T('rijk-douane', 'Douane en goederenstromen', G7, ['douane', 'ezk'], 3)
T('rijk-vreemdelingen', 'Vreemdelingen- en asielketen (IND, COA)', G7, ['vreem', 'coa', 'natur'], 3)
T('rijk-statistiek', 'Statistiek en onderzoeksdata (CBS, WODC)', G7, ['cbs', 'wodc'], 2)
T('rijk-subsidies', 'Subsidie-uitvoering Rijk (RVO)', G7, ['rvo', 'subs'], 2)
T('rijk-diplomatie', 'Diplomatiek berichtenverkeer', G7, ['bz', 'consul'], 4)
T('rijk-inlichtingen', 'Inlichtingen- en veiligheidsdiensten', G7, ['aivd', 'nctv'], 4)
T('rijk-rws-ot', 'Operationele technologie waterstaat (sluizen, kunstwerken)', G7, ['vital'], 3)
T('rijk-kamerstukken', 'Informatievoorziening Kamerstukken en Ministerraad', G7, ['kamer', 'mr'], 3)
T('rijk-rijksmail', 'Rijksbrede e-mail en kantoorautomatisering', G7, ['rijksmail', 'email'], 3)
T('rijk-onderwijs', 'Studiefinanciering en onderwijsregistratie (DUO)', G7, ['duo', 'bsn'], 3)

# Provincie en waterschap
T('prov-ov', 'Concessie openbaar vervoer', G8, ['open', 'fin'], 1)
T('prov-wegen', 'Provinciale wegen en kunstwerken', G8, ['bgt', 'bro'], 1)
T('prov-natuur', 'Natuurbeheer en stikstofmaatregelen', G8, ['rvo', 'bodem'], 1)
T('prov-subsidies', 'Subsidieverlening en -beheer', G8, ['subs', 'rvo'], 2)
T('prov-omgeving', 'Omgevingsdienst en vergunningverlening', G8, ['omg', 'bodem'], 2)
T('prov-gis', 'Geo-informatie en ruimtelijke data provincie', G8, ['bgt', 'bro', 'kad'], 1)
T('ws-keringen', 'Waterkeringen en dijkversterking', G8, ['vital', 'bro'], 3)
T('ws-zuivering', 'Afvalwaterzuivering (RWZI) en procesautomatisering', G8, ['vital'], 3)
T('ws-scada', 'SCADA en telemetrie waterbeheer', G8, ['vital'], 3)
T('ws-belasting', 'Waterschapsbelastingen en heffing', G8, ['gemb', 'woz', 'kad', 'invord'], 2)
T('ws-peilbeheer', 'Peilbeheer en sensoren', G8, ['bro', 'wifi'], 2)

EXTRA = []
def X(id, titel, niveaus, leden, reden, bron, status, alsTender):
    EXTRA.append(dict(id=id, hoofdstuk='Specifiek voor deze tendersoort', titel=titel, niveaus=niveaus,
                      leden=leden, reden=reden, bron=bron, status=status, alsTender=alsTender))

ALLE = [0, 1, 2, 3, 4]
HOOG = [2, 3, 4]
SOC = ['soc-wmo', 'soc-jeugd', 'soc-beschermd', 'soc-schuld', 'soc-reintegratie', 'soc-veilig-thuis', 'soc-jgz', 'soc-ggd', 'soc-clientondersteuning', 'soc-hulpmiddelen', 'soc-fraude']

# Sociaal domein
X('soc-continuiteit-zorg', 'Continuïteit van zorg bij einde of overdracht', [1, 2, 3, 4],
  ['In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.',
   'Leverancier zet de zorg of hulp en de dossierfunctie voor lopende cliënten voort tot een nieuwe aanbieder die heeft overgenomen en de overdracht is geslaagd. Een maximumtermijn geldt niet. Besluit of handelen van een groepsmaatschappij, zoals een sanctie of het stopzetten van een product, ontslaat Leverancier hier niet van.',
   'Leverancier draagt het cliëntdossier op verzoek van {{opdrachtgever}} of de nieuwe aanbieder over, in een open, gedocumenteerd formaat met alle metagegevens en zonder kosten. Is er geen toestemming van de cliënt of geen wettelijke grondslag, dan beslist {{opdrachtgever}}. Leverancier beslist hierover niet.',
   'Na beëindiging bewaart een Europese leverancier het dossier voor de resterende wettelijke termijn, op kosten van Leverancier, uitsluitend binnen de EU en onder alle eisen van het niveau van deze overeenkomst.',
   'Bewijs: Leverancier overlegt bij inschrijving het overdrachtsplan en voert het jaarlijks als test uit. Een onafhankelijke auditor in de EU controleert de uitkomst.',
   'Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling.'],
  'Een cliënt mag niet zonder hulp vallen omdat een contract eindigt. De gemeente heeft een zorgplicht, dus de overdracht moet in het contract staan.',
  'Wmo 2015 art. 2.3.1 en 2.3.2 (zorgplicht gemeente); Jeugdwet art. 2.3 (voorzieningen jeugdhulp)', 'afgeleid; redteam 9 dec 2026; niet getoetst door jurist', ['soc-wmo', 'soc-jeugd', 'soc-beschermd', 'soc-schuld', 'soc-reintegratie', 'soc-wmo-vervoer'])
X('soc-bewaartermijn-dossier', 'Bewaartermijn en vernietiging cliëntdossier', [1, 2, 3, 4],
  ['In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.',
   'Leverancier bewaart het dossier ten minste 20 jaar na de laatste wijziging, tenzij een andere wettelijke termijn geldt. Leverancier bewaart het uitsluitend binnen de EU, ook metagegevens, logbestanden en back-ups, onder alle eisen die voor het hoogste niveau van deze overeenkomst gelden.',
   'Beëindiging van de overeenkomst, of van het product door een groepsmaatschappij, verkort de bewaartermijn niet. Bij beëindiging draagt Leverancier het dossier over aan een door {{opdrachtgever}} aangewezen Europese leverancier. De kosten zijn voor Leverancier.',
   'Leverancier vernietigt het dossier na de termijn alleen op schriftelijke opdracht van {{opdrachtgever}}, inclusief alle kopieën, back-ups en afgeleiden, ook bij onderaannemers. Een andere bepaling over vernietiging, ook in het artikel Vernietiging, gaat hier niet boven.',
   'Alleen personen die {{opdrachtgever}} heeft aangewezen hebben toegang. Geen andere partij, daaronder begrepen Leverancier, groepsmaatschappijen en onderaannemers, heeft toegang.',
   'Bewijs: Leverancier overlegt bij inschrijving de bewaarlocaties. Een onafhankelijke auditor in de EU controleert bewaring en vernietiging jaarlijks.',
   'Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling.'],
  'Hulpverleners moeten het dossier bewaren, ook als de overeenkomst eindigt. Dit bepaalt hoe lang de opslag en de exitregeling moeten werken.',
  'Burgerlijk Wetboek art. 7:454 lid 3 (WGBO, bewaartermijn 20 jaar); AVG art. 5 lid 1 onder e', 'afgeleid; redteam 9 dec 2026; niet getoetst door jurist', ['soc-wmo', 'soc-jeugd', 'soc-beschermd', 'soc-jgz', 'soc-ggd', 'soc-veilig-thuis'])
X('soc-beroepsgeheim', 'Beroepsgeheim en geheimhoudingsverklaring medewerkers', [1, 2, 3, 4],
  ['In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.',
   'Leverancier legt een geheimhoudingsplicht op aan iedereen die toegang heeft of toegang kan krijgen tot cliëntgegevens, ook als die persoon er normaal niet mee werkt, zoals support en beheer. Dit geldt ook voor personeel van groepsmaatschappijen en onderaannemers. De plicht gaat minstens zo ver als het beroepsgeheim.',
   'Leverancier overlegt binnen 5 werkdagen na verzoek de getekende verklaringen aan {{opdrachtgever}}, zonder redactie, en vernieuwt ze elk jaar.',
   'Leverancier is hoofdelijk aansprakelijk voor schending door al deze personen. Per schending betaalt Leverancier een boete van € [INVULLEN: bedrag].',
   'Een medewerker buiten de EU, of een medewerker die onder instructie van een partij buiten de EU staat, krijgt geen toegang tot cliëntgegevens.',
   'Bewijs: {{opdrachtgever}} controleert steekproefsgewijs de personeelsdossiers. Een onafhankelijke auditor in de EU controleert de toegangslijsten jaarlijks.',
   'Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling.'],
  'Hulpverleners hebben een wettelijk beroepsgeheim. Dat moet doorwerken naar de ICT-leverancier en andere ondersteuners.',
  'Burgerlijk Wetboek art. 7:457; Wetboek van Strafrecht art. 272', 'afgeleid; redteam 9 dec 2026; niet getoetst door jurist', ['soc-wmo', 'soc-jeugd', 'soc-beschermd', 'soc-jgz', 'soc-ggd', 'soc-veilig-thuis', 'soc-schuld', 'soc-clientondersteuning'])
X('soc-istandaarden', 'Berichtenverkeer volgens iStandaarden', [1, 2, 3, 4],
  ['Leverancier gebruikt voor het berichtenverkeer met {{opdrachtgever}} de geldende iStandaarden (iWmo, iJw) in de door {{opdrachtgever}} aangegeven versie.',
   'Leverancier past binnen [INVULLEN: aantal] maanden een nieuwe versie van de standaard toe.'],
  'Gemeenten en aanbieders wisselen declaraties en toewijzingen uit via vaste berichtstandaarden. Zonder standaard is controle op rechtmatigheid niet mogelijk.',
  'iStandaarden Wmo en Jeugd (Informatieberaad Zorg); Wmo 2015 hoofdstuk 5', 'afgeleid', ['soc-wmo', 'soc-jeugd', 'soc-beschermd', 'soc-hulpmiddelen', 'soc-wmo-vervoer'])
X('soc-rechtmatigheid', 'Controle op rechtmatigheid en materiële controle', [1, 2, 3, 4],
  ['In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.',
   '{{opdrachtgever}} en haar controleur mogen achteraf elke declaratie en elk dossier controleren, zonder beperking tot wat Leverancier relevant noemt. Dit geldt ook voor systemen en logbestanden van groepsmaatschappijen en onderaannemers.',
   'Leverancier legt elke toegang tot dossiers vast, ook toegang door personeel van Leverancier, groepsmaatschappijen, beheerders en systemen. De logging staat in een omgeving die {{opdrachtgever}} beheert.',
   'Bij onrechtmatige declaraties betaalt Leverancier het bedrag terug en vergoedt de controlekosten, naar de maatstaf van [INVULLEN: percentage].',
   'Bewijs: Leverancier levert binnen [INVULLEN: aantal] dagen alle gevraagde stukken. {{opdrachtgever}} laat dit controleren door een onafhankelijke auditor in de EU.',
   'Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling.'],
  'Gemeenten moeten kunnen aantonen dat uitgaven rechtmatig zijn. Dat vraagt om recht op controle in het contract.',
  'Wmo 2015 art. 6.1 (toezicht); Gemeentewet art. 213 (controle)', 'afgeleid; redteam 9 dec 2026; niet getoetst door jurist', ['soc-wmo', 'soc-jeugd', 'soc-beschermd', 'soc-hulpmiddelen', 'soc-reintegratie'])
X('soc-geautomatiseerd-besluit', 'Geen volledig geautomatiseerde besluiten over burgers', [2, 3, 4],
  ['Leverancier levert geen toepassing die zonder menselijke tussenkomst beslist over uitkeringen, hulp of handhaving.',
   'Bij risicomodellen en profilering legt Leverancier de werking uit, zodat {{opdrachtgever}} een besluit kan motiveren.',
   'Voor zulke toepassingen voert {{opdrachtgever}} vooraf een DPIA uit en Leverancier werkt daaraan mee.'],
  'De Toeslagenaffaire en SyRI laten zien wat er mis gaat met niet uit te leggen risicoscores. De AVG en de AI-verordening vragen menselijke tussenkomst en uitlegbaarheid.',
  'AVG art. 22 en 35; Verordening (EU) 2024/1689 (AI-verordening) art. 14 en 27; Awb art. 3:46', 'gevonden', ['soc-fraude', 'rijk-belasting', 'soc-reintegratie', 'ict-ai', 'rijk-uitkeringen'])
X('soc-schuld-gegevens', 'Gegevensuitwisseling met schuldeisers', [2, 3, 4],
  ['Leverancier deelt gegevens met schuldeisers alleen voor zover de cliënt heeft ingestemd of een wettelijke grondslag bestaat.',
   'Leverancier registreert elke verstrekking in een logboek dat {{opdrachtgever}} kan inzien.'],
  'Bij schuldhulp gaat het om financiele gegevens van mensen in nood. Verstrekking aan derden moet beperkt en controleerbaar blijven.',
  'Wet gemeentelijke schuldhulpverlening art. 4 (inhoud schuldhulpverlening); AVG art. 6 en 7', 'afgeleid', ['soc-schuld'])
X('soc-vervoer-chauffeur', 'Eisen aan chauffeurs en begeleiders in zorgvervoer', [1, 2, 3, 4],
  ['Elke chauffeur en begeleider heeft een geldige Verklaring omtrent het gedrag (VOG) die niet ouder is dan [INVULLEN: aantal] maanden.',
   'Leverancier meldt een incident met een cliënt binnen 24 uur aan {{opdrachtgever}}.'],
  'Kwetsbare reizigers zijn afhankelijk van de chauffeur. De VOG is het standaard hulpmiddel om dit te toetsen.',
  'Wet justitiële en strafvorderlijke gegevens art. 28 (VOG); Wet personenvervoer 2000', 'gevonden', ['soc-leerlingenvervoer', 'soc-wmo-vervoer', 'soc-beschermd'])

# ICT
X('ict-exit-data-act', 'Overstappen naar een andere aanbieder', ALLE,
  ['In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.',
   'Leverancier werkt mee aan een overstap naar een andere aanbieder of naar eigen beheer. Gelden er meerdere termijnen, bijvoorbeeld uit de wet, uit het artikel Exit en uit het exitplan, dan geldt de termijn die het gunstigst is voor {{opdrachtgever}}. Een wettelijke maximumtermijn is nooit een recht van Leverancier om langer te nemen.',
   'Alle kosten van de overstap zijn voor Leverancier. Daaronder vallen kosten voor gegevensoverdracht, uitgaand dataverkeer (egress), ondersteuning en parallel draaien. Leverancier brengt hiervoor ook voor 12 januari 2027 niets in rekening.',
   'Leverancier levert alle gegevens, metagegevens, configuraties, koppelingen, workflows, rechtenstructuren, auditlogs en digitale activa (zoals applicaties, VM-images en scripts) in een open, gedocumenteerd formaat. {{opdrachtgever}} of een derde kan dit zonder hulp, licentie of software van Leverancier uitvoeren en lezen.',
   'De dienst en de toegang tot de gegevens lopen tijdens de overstap door onder dezelfde voorwaarden. Leverancier schort niets op, ook niet bij een geschil over betaling.',
   'Bewijs: Leverancier voert op verzoek van {{opdrachtgever}} een proefmigratie uit. Een onafhankelijke, door {{opdrachtgever}} goedgekeurde auditor in de EU controleert het resultaat. Een verklaring van Leverancier alleen geldt niet als bewijs.',
   'Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling.'],
  'Lock-in is het grootste risico bij clouddiensten. Het Europese recht geeft klanten een recht om over te stappen. Het contract moet dit uitwerken.',
  'Data Act, Verordening (EU) 2023/2854 art. 23 t/m 25 en 29', 'afgeleid; redteam 9 dec 2026; niet getoetst door jurist', ['ict-saas', 'ict-iaas', 'ict-m365', 'ict-datacenter', 'ict-bi', 'ict-zaak', 'ict-dms', 'ict-ai'])
X('ict-subverwerkers', 'Subverwerkers en wijzigingen', [1, 2, 3, 4],
  ['In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.',
   'Leverancier schakelt uitsluitend onderaannemers in die in de bijlage Subverwerkers en locaties staan. Dit geldt ook voor groepsmaatschappijen, ook voor onderaannemers van onderaannemers en ook voor een partij die geen persoonsgegevens verwerkt maar wel toegang heeft of waar de dienst van afhangt.',
   'Een nieuwe of andere onderaannemer, of een wijziging in de zeggenschap over een onderaannemer, vereist vooraf schriftelijke toestemming van {{opdrachtgever}} per geval. Leverancier meldt dit ten minste [INVULLEN: aantal] dagen vooraf. Zwijgen van {{opdrachtgever}} geldt als weigering.',
   'Leverancier legt elke onderaannemer dezelfde verplichtingen op als in deze overeenkomst, in het bijzonder over plaats van verwerking, toegang, buitenlandse verzoeken, audit en exit. {{opdrachtgever}} kan die verplichtingen rechtstreeks tegen de onderaannemer inroepen (derdenbeding).',
   'Een onderaannemer die onder het recht of het gezag van een staat buiten de EU valt, wordt niet ingeschakeld.',
   'Zonder toestemming mag de wijziging niet worden doorgevoerd. Voert Leverancier haar toch door, dan mag {{opdrachtgever}} de overeenkomst direct en kosteloos ontbinden. Leverancier zet de dienst dan voort tijdens de overgangsperiode. Leverancier betaalt ook een boete volgens het artikel Sancties.',
   'Leverancier is volledig aansprakelijk voor elke onderaannemer.',
   'Bewijs: de bijlage is een levend register. Leverancier overlegt bij inschrijving de volledige keten met gelieerdheid en vestigingsland. {{opdrachtgever}} vergelijkt dit met het handelsregister en het UBO-register en met netwerk- en toegangsgegevens. Een onafhankelijke auditor in de EU controleert dit jaarlijks.',
   'Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling.'],
  'Clouddiensten werken met ketens van onderaannemers. De AVG vraagt toestemming voor elke wijziging in die keten.',
  'AVG art. 28 lid 2 en 4', 'afgeleid; redteam 9 dec 2026; niet getoetst door jurist', ['ict-saas', 'ict-iaas', 'ict-m365', 'ict-contact', 'ict-bi', 'ict-ai', 'ict-soc', 'inh-salaris'])
X('ict-beschikbaarheid', 'Beschikbaarheid, herstel en servicecredits', [1, 2, 3, 4],
  ['Leverancier garandeert een beschikbaarheid van ten minste [INVULLEN: percentage] per maand, gemeten volgens bijlage "Service levels".',
   'Bij herstel na een storing geldt een hersteltijd van [INVULLEN: uren] en een herstelpunt van [INVULLEN: minuten].',
   'Bij onderschrijding betaalt Leverancier servicecredits volgens het schema in de bijlage.'],
  'Een dienst die uitvalt, legt het werk van de organisatie stil. Meetbare service levels maken afspraken afdwingbaar.',
  'GIBIT 2025 (service levels); NIS2-richtlijn (EU) 2022/2555 art. 21 lid 2 onder c (bedrijfscontinuïteit)', 'afgeleid', ['ict-saas', 'ict-iaas', 'ict-zaak', 'ict-dms', 'ict-contact', 'ict-web', 'ict-netwerk', 'ict-datacenter', 'ict-integratie'])
X('ict-ai-toezicht', 'Menselijk toezicht en transparantie bij AI', [1, 2, 3, 4],
  ['Leverancier levert met elke AI-toepassing een gebruiksaanwijzing die beschrijft hoe menselijk toezicht wordt uitgeoefend, wat de beperkingen zijn en welke gegevens zijn gebruikt.',
   'Leverancier meldt een ernstig incident of een wezenlijke wijziging van het model binnen [INVULLEN: aantal] dagen.',
   'Voor hoog-risico toepassingen werkt Leverancier mee aan een beoordeling van de gevolgen voor grondrechten.'],
  'Overheden die AI inzetten hebben eigen verplichtingen, die alleen te vervullen zijn met medewerking van de leverancier.',
  'Verordening (EU) 2024/1689 (AI-verordening) art. 13, 14, 26 en 27', 'gevonden', ['ict-ai', 'soc-fraude', 'rijk-belasting', 'vei-camera'])
X('ict-ai-geen-training', 'Geen gebruik van onze gegevens om modellen te trainen', [1, 2, 3, 4],
  ['In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.',
   'Alleen {{opdrachtgever}} bepaalt het gebruik van prompts, uitvoer, embeddings, feedback, metagegevens en afgeleide gegevens. Geen andere partij, daaronder begrepen Leverancier, de modelaanbieder en hun groepsmaatschappijen, gebruikt, deelt of beoordeelt ze, behalve om de dienst aan {{opdrachtgever}} te leveren.',
   'Niemand gebruikt deze gegevens om modellen te trainen, te verbeteren, af te stemmen of te evalueren. Dit geldt ook voor veiligheidsclassificatie, filters, regelgebaseerde controles en misbruikdetectie.',
   'Geen menselijke beoordeling van prompts of uitvoer door personeel van Leverancier of een andere partij, behalve met toestemming van {{opdrachtgever}} per geval.',
   'Opslag van prompts en uitvoer is uitgesloten (nul dagen), tenzij {{opdrachtgever}} schriftelijk een termijn van [INVULLEN: aantal] dagen vastlegt. Daarna verwijdert Leverancier alles, ook bij onderaannemers en in back-ups, en bevestigt dit met een verklaring.',
   'Alle verwerking, ook inferentie, vindt uitsluitend binnen de EU plaats (zie ook het artikel Modelhosting binnen de EU).',
   'Bewijs: Leverancier legt bij inschrijving de architectuur en de afspraken met de modelaanbieder over, met een bevestiging van nul bewaring. Een onafhankelijke auditor in de EU controleert dit technisch.',
   'Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling.'],
  'Zonder deze afspraak mag een leverancier gegevens soms hergebruiken. Voor overheidsgegevens is dat onacceptabel.',
  'AVG art. 5 lid 1 onder b en 28 lid 3 onder a', 'afgeleid; redteam 9 dec 2026; niet getoetst door jurist', ['ict-ai', 'ict-saas', 'ict-m365', 'ict-werkplek', 'ict-beheer', 'ict-datacenter'])
X('ict-escrow', 'Broncode-escrow en continuïteit', [2, 3, 4],
  ['In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.',
   'Leverancier deponeert bij een escrow-agent de volledige broncode, de bouw- en uitrolomgeving, buildscripts, afhankelijkheden, infrastructuur als code, ondertekeningssleutels van de uitgifte, documentatie en licenties. Bij een SaaS-dienst hoort daar ook een werkende kopie van de productie-inrichting bij. Dit gebeurt bij elke nieuwe versie.',
   'De escrow-agent is gevestigd in de EU, valt niet onder zeggenschap van een partij buiten de EU, is geen groepsmaatschappij van Leverancier en is goedgekeurd door {{opdrachtgever}}.',
   'Leverancier laat elk half jaar op eigen kosten met een bouwtest door een onafhankelijke partij vaststellen dat het depot volledig is en dat de dienst ermee kan worden gebouwd en gedraaid.',
   'Het depot wordt vrijgegeven bij: faillissement of surseance van Leverancier of van een groepsmaatschappij; beëindiging, intrekking of beperking van de dienst, het product of een licentie; een wijziging van zeggenschap naar een partij buiten de EU; een sanctie of overheidsmaatregel die de dienst raakt; een onderbreking van de dienst door een partij in de keten; ontbinding op grond van deze overeenkomst; of niet-nakoming.',
   'Leverancier en elke groepsmaatschappij die rechthebbende is, verlenen {{opdrachtgever}} rechtstreeks een onherroepelijke, overdraagbare, wereldwijde licentie zonder tijdslimiet. {{opdrachtgever}} en een door haar aangewezen derde mogen de code gebruiken, aanpassen, onderhouden en uitvoeren zolang de behoefte bestaat.',
   'Bewijs: Leverancier overlegt het escrowcontract, de eigendomsketen van de rechten, de licentieverklaringen van de groepsmaatschappijen en elk verificatierapport. {{opdrachtgever}} controleert die stukken.',
   'Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling.'],
  'Als de leverancier wegvalt, moet de dienst door kunnen. Den Haag stelt hiervoor continuïteitsmaatregelen verplicht.',
  'Den Haag conceptovereenkomst e-depot art. 16 (continuïteitsmaatregelen); Burgerlijk Wetboek art. 6:248', 'afgeleid; redteam 9 dec 2026; niet getoetst door jurist', ['ict-maatwerk', 'ict-beheer', 'ict-burgerzaken', 'ict-dms', 'ict-zaak', 'ict-integratie'])
X('ict-open-standaarden', 'Open standaarden', ALLE,
  ['In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.',
   'Leverancier ondersteunt de open standaarden van de pas-toe-of-leg-uit-lijst die voor deze dienst gelden. Afwijken kan alleen met vooraf schriftelijke toestemming van {{opdrachtgever}}.',
   'Koppelvlakken zijn gedocumenteerd en te gebruiken zonder extra kosten.',
   'Geen licentie, gebruiksvoorwaarde, limiet op aantal aanroepen of andere voorwaarde van Leverancier of een groepsmaatschappij beperkt het gebruik van de koppelvlakken door {{opdrachtgever}} of een opvolger.',
   'Bewijs: Leverancier overlegt bij inschrijving de documentatie van de koppelvlakken en de licentieteksten voor het gebruik ervan. {{opdrachtgever}} toetst dit met een proefkoppeling.',
   'Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling.'],
  'Open standaarden voorkomen dat gegevens vastzitten in één product. Voor Nederlandse overheden geldt een pas-toe-of-leg-uit-regel.',
  'Forum Standaardisatie, pas-toe-of-leg-uit-lijst; Aanbestedingswet 2012 art. 2.76 (technische specificaties)', 'afgeleid; redteam 9 dec 2026; niet getoetst door jurist', ['ict-saas', 'ict-zaak', 'ict-dms', 'ict-integratie', 'ict-web', 'ict-gis', 'ict-bi'])
X('ict-toegankelijkheid', 'Digitale toegankelijkheid', ALLE,
  ['De dienst voldoet aan EN 301 549 (WCAG 2.1 niveau AA of hoger) voor zover de dienst voor burgers of medewerkers bestemd is.',
   'Leverancier levert een toegankelijkheidsverklaring en herstelt gebreken binnen [INVULLEN: aantal] dagen.'],
  'Overheidswebsites en -apps moeten toegankelijk zijn voor mensen met een beperking. Dit is een wettelijke plicht voor de opdrachtgever.',
  'Besluit digitale toegankelijkheid overheid art. 2; Richtlijn (EU) 2016/2102', 'gevonden', ['ict-web', 'ict-saas', 'ict-zaak', 'ict-contact', 'ict-burgerzaken'])
X('ict-pentest-kader', 'Spelregels voor penetratietests', [1, 2, 3, 4],
  ['In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.',
   'Leverancier voert alleen tests uit binnen een schriftelijk afgesproken scope en periode en met toestemming van {{opdrachtgever}}.',
   "Alleen {{opdrachtgever}} ontvangt kwetsbaarheden en testresultaten. Geen andere partij, daaronder begrepen groepsmaatschappijen, overheden, kwetsbaarheidsprogramma's en processen waarin overheden kwetsbaarheden afwegen, ontvangt ze.",
   'Alle verzamelde gegevens worden na afronding vernietigd en Leverancier bevestigt dit schriftelijk. Leverancier bewaart geen bevindingen, ook niet in samengevatte vorm.',
   'Het testteam werkt uitsluitend vanuit de EU, valt onder zeggenschap van een partij in de EU en bestaat uit personen die {{opdrachtgever}} naamsgewijs heeft goedgekeurd, met geheimhouding en een VOG.',
   'Bewijs: Leverancier overlegt de teamlijst met vestigingsplaats en dienstverband en de testrapporten. {{opdrachtgever}} controleert de toegangsregisters.',
   'Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling.'],
  'Een pentest geeft toegang tot gevoelige systemen. Duidelijke grenzen beschermen tegen schade en strafbaar handelen.',
  'Wetboek van Strafrecht art. 138ab (computervredebreuk); NIS2-richtlijn art. 21 lid 2 onder f', 'afgeleid; redteam 9 dec 2026; niet getoetst door jurist', ['ict-pentest', 'ict-soc'])
X('ict-soc-meldplicht', 'Melden van incidenten en datalekken', [1, 2, 3, 4],
  ['In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.',
   'Een incident is elke gebeurtenis die de dienst, de gegevens, de sleutels, de beheerlaag of de bouw- en leveringsketen raakt. Daaronder vallen aanvallen op de bouwomgeving, het updatekanaal of een platform, en elke toegang tot gegevens of sleutels die {{opdrachtgever}} niet heeft opgedragen, ook door een overheid of een groepsmaatschappij.',
   'Leverancier meldt een incident direct en uiterlijk binnen 24 uur nadat Leverancier of een onderaannemer het kon weten. Heeft een ander artikel een andere termijn, dan geldt de kortste.',
   'Leverancier levert binnen 72 uur alle gegevens die {{opdrachtgever}} nodig heeft voor haar melding aan de toezichthouder. {{opdrachtgever}} bepaalt wat nodig is. Leverancier weigert niets om reden van vertrouwelijkheid of beleid.',
   'Leverancier voegt de logbestanden bij en laat een onafhankelijke onderzoeker van {{opdrachtgever}} onderzoek doen.',
   'Bewijs: Leverancier overlegt bij inschrijving het meldproces en oefent het jaarlijks met {{opdrachtgever}}. Een onafhankelijke auditor in de EU controleert dit.',
   'Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling.'],
  'De opdrachtgever heeft zelf een meldplicht en kan alleen melden als de leverancier tijdig informatie geeft.',
  'AVG art. 33 lid 2; NIS2-richtlijn art. 23', 'afgeleid; redteam 9 dec 2026; niet getoetst door jurist', ['ict-soc', 'ict-saas', 'ict-iaas', 'ict-m365', 'ict-datacenter', 'ict-werkplek', 'ict-iam', 'ws-scada', 'rijk-rws-ot'])
X('ict-iot-wifi', 'Sensoren en tracking in de openbare ruimte', [2, 3, 4],
  ['Leverancier verzamelt geen gegevens die tot personen te herleiden zijn, tenzij {{opdrachtgever}} dat schriftelijk heeft vastgelegd en een DPIA is uitgevoerd.',
   'Leverancier anonimiseert gegevens bij de bron of zo snel mogelijk daarna en maakt de werking op verzoek inzichtelijk.',
   'Bewaartermijn van niet-geanonimiseerde gegevens is maximaal [INVULLEN: aantal] dagen.'],
  'Wifi- en sensortracking kan mensen volgen zonder dat zij het weten. De toezichthouder stelt strenge voorwaarden.',
  'Telecommunicatiewet art. 11.7a; AVG art. 5 lid 1 onder c en 35', 'gevonden', ['ict-iot', 'fys-verkeer', 'ws-peilbeheer', 'vei-camera', 'vei-anpr'])
X('ict-datakwaliteit-terugmelden', 'Gegevens uit basisregistraties gebruiken en terugmelden', [1, 2],
  ['Leverancier gebruikt gegevens uit basisregistraties uit de authentieke bron en maakt geen eigen kopie die kan afwijken.',
   'Leverancier ondersteunt het terugmelden van afwijkingen aan de bronhouder.'],
  'Overheden moeten uitgaan van de officiële gegevens en fouten terugmelden. Een eigen afwijkende kopie leidt tot discussie.',
  'Wet hergebruik van overheidsinformatie art. 3; Stelselcatalogus basisregistraties', 'afgeleid', ['ict-gis', 'ict-burgerzaken', 'ict-integratie', 'fys-woz', 'ws-belasting'])
X('ict-leverancier-supply', 'Productzekerheid en kwetsbaarhedenbeheer', [1, 2, 3, 4],
  ['In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.',
   'Updates, patches en configuratiewijzigingen worden uitsluitend gebouwd, ondertekend en uitgerold door personeel in de EU, via infrastructuur in de EU, onder zeggenschap van een partij in de EU.',
   'Leverancier kondigt elke update ten minste [INVULLEN: aantal] dagen vooraf aan. {{opdrachtgever}} test elke update en mag haar uitstellen. Alleen een kwetsbaarheid die {{opdrachtgever}} zelf als acuut erkent, mag direct worden uitgerold.',
   'Updates bevatten geen mogelijkheid tot toegang of gegevensuitvoer. Automatische, niet-aangekondigde en op afstand uit te voeren updates door een partij buiten de EU zijn verboden.',
   'Leverancier levert bij elke release een actuele SBOM in machineleesbaar vorm, een lijst van alle uitgaande verbindingen van het product en, waar mogelijk, een reproduceerbare build.',
   'Leverancier lost elke kwetsbaarheid die {{opdrachtgever}} als ernstig beoordeelt op binnen [INVULLEN: aantal] dagen en meldt een bekende kwetsbaarheid binnen 24 uur.',
   'Leverancier levert beveiligingsupdates tot [INVULLEN: aantal] jaar na het einde van de overeenkomst.',
   'Bewijs: Leverancier overlegt de beschrijving van het bouw- en ondertekeningsproces en de plaats van de ondertekeningssleutels. Een onafhankelijke auditor in de EU controleert het updatekanaal en het uitgaande verkeer.',
   'Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling.'],
  'Een kwetsbaar onderdeel in de keten treft alle klanten. Een lijst van componenten maakt snelle beoordeling mogelijk.',
  'NIS2-richtlijn art. 21 lid 2 onder d en e (toeleveringsketen, kwetsbaarheden)', 'afgeleid; redteam 9 dec 2026; niet getoetst door jurist', ['ict-maatwerk', 'ict-beheer', 'ict-werkplek', 'ict-iot', 'ict-saas'])
# Archief, Woo, publiek
X('arch-bewaren-vernietigen', 'Bewaren, vernietigen en overbrengen van archiefbescheiden', ALLE,
  ['In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.',
   'Leverancier bewaart archiefbescheiden volgens de selectielijst van {{opdrachtgever}} uitsluitend binnen de EU, ook metagegevens, logbestanden en back-ups.',
   'Leverancier vernietigt alleen op schriftelijke opdracht van {{opdrachtgever}}. Geen ander artikel gaat daarvoor. Leverancier vernietigt dan ook alle kopieën, back-ups, indexen en afgeleiden, ook bij onderaannemers, en bevestigt dit met een verklaring.',
   'Leverancier brengt bescheiden binnen [INVULLEN: aantal] dagen na verzoek over naar de archiefbewaarplaats, in een openbaar, gedocumenteerd archiefformaat met alle metagegevens, controlesommen en herkomstgegevens. Dit is een plicht van Leverancier. De kosten zijn voor Leverancier.',
   'Alleen personen die {{opdrachtgever}} heeft aangewezen, hebben toegang tot de bescheiden. Geen andere partij, daaronder begrepen Leverancier, groepsmaatschappijen en onderaannemers, heeft toegang, ook niet voor ondersteuning of beheer.',
   'Bewijs: Leverancier overlegt bij inschrijving het formaat en een proefoverdracht. {{opdrachtgever}} laat de volledigheid en de vernietiging controleren door een onafhankelijke auditor in de EU.',
   'Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling.'],
  'Een overheid moet haar archief goed, geordend en toegankelijk bewaren, ook als het in de cloud staat.',
  'Archiefwet 1995 art. 3 en 12', 'afgeleid; redteam 9 dec 2026; niet getoetst door jurist', ['ict-dms', 'ict-zaak', 'ict-saas', 'fac-print', 'ict-m365', 'rijk-kamerstukken'])
X('woo-publicatie', 'Ondersteuning van actieve en passieve openbaarmaking', ALLE,
  ['In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.',
   'Leverancier zorgt dat de dienst zoeken, selecteren, lakken en exporteren van documenten voor Woo-verzoeken en voor actieve openbaarmaking mogelijk maakt. Dit is een plicht van Leverancier.',
   'Het systeem legt metagegevens vast voor elke wettelijke uitzonderingsgrond. De export gebeurt in een open, gedocumenteerd formaat zonder extra kosten. Het metagegevensmodel is niet gebonden aan één leverancier.',
   'Zoekopdrachten, bezoekersgegevens en IP-adressen van bezoekers van het openbare portaal blijven uitsluitend binnen de EU. Geen andere partij dan {{opdrachtgever}}, daaronder begrepen Leverancier en groepsmaatschappijen, gebruikt of deelt ze, ook niet voor analyse.',
   'Ondersteuning en toegang tot de dossiers geschieden uitsluitend vanuit de EU door personeel dat {{opdrachtgever}} heeft aangewezen.',
   'Bewijs: Leverancier overlegt bij inschrijving een proefexport en een beschrijving van de gegevensstromen. {{opdrachtgever}} controleert het netwerkverkeer van het portaal.',
   'Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling.'],
  'Overheden moeten besluiten en documenten openbaar maken. Het systeem moet dat in redelijke tijd mogelijk maken.',
  'Wet open overheid art. 2.1, 3.1 en 5.1', 'afgeleid; redteam 9 dec 2026; niet getoetst door jurist', ['ict-dms', 'ict-zaak', 'ict-m365', 'inh-juridisch', 'ict-ai'])
X('open-data-hergebruik', 'Hergebruik en open data', [0, 1],
  ['Gegevens die niet persoonlijk of vertrouwelijk zijn, publiceert Leverancier of {{opdrachtgever}} als open data in een machineleesbaar formaat.',
   'Leverancier legt geen beperkingen op die hergebruik door derden verhinderen.'],
  'Open data verhoogt de transparantie. De wet verplicht overheden hergebruik mogelijk te maken.',
  'Wet hergebruik van overheidsinformatie art. 3; Richtlijn (EU) 2019/1024 art. 5', 'gevonden', ['ict-web', 'ict-gis', 'ict-bi', 'inh-onderzoek', 'prov-ov', 'fac-drukwerk'])
X('klacht-bezwaar-doorgeven', 'Medewerking bij klachten en bezwaren', [1, 2, 3],
  ['Leverancier levert binnen [INVULLEN: aantal] werkdagen alle gegevens die {{opdrachtgever}} nodig heeft om een klacht of bezwaar af te handelen.',
   'Leverancier geeft klachten van burgers door aan {{opdrachtgever}} binnen 2 werkdagen.'],
  'Burgers hebben recht op een klachtprocedure. Als een leverancier een publieke taak uitvoert, moet hij meewerken.',
  'Algemene wet bestuursrecht art. 7:1 en 9:1', 'gevonden', ['ict-contact', 'soc-wmo', 'fys-parkeren', 'fys-vergunningen', 'fys-onderhoud-openbare-ruimte'])
X('basisregistratie-bsn', 'Gebruik van het burgerservicenummer', [2, 3, 4],
  ['In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.',
   'Uitsluitend {{opdrachtgever}} bepaalt het gebruik van het BSN. Leverancier gebruikt het alleen voor taken waarvoor {{opdrachtgever}} een wettelijke grondslag heeft aangewezen.',
   'Leverancier garandeert als resultaat, niet als inspanning, dat het BSN uitsluitend binnen de EU voorkomt, uitsluitend versleuteld onder sleutels van alleen {{opdrachtgever}}, en nergens in logbestanden, foutmeldingen, telemetrie, crashdumps, supporttickets, bijlagen, back-ups of afgeleide gegevens.',
   'Geen partij buiten de EU, en geen groepsmaatschappij of onderaannemer die het BSN niet nodig heeft, heeft toegang.',
   'Elke overtreding is een tekortkoming en een datalek en wordt direct gemeld.',
   'Bewijs: Leverancier laat elke maand een scan (DLP) uitvoeren op BSN-patronen in logs, tickets en dumps en overlegt de uitkomst. Een onafhankelijke auditor in de EU controleert de scan.',
   'Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling.'],
  'Het BSN is een sleutel tot veel dossiers. Misbruik of lekken heeft grote gevolgen voor mensen.',
  'Wet algemene bepalingen burgerservicenummer art. 10; UAVG art. 46', 'afgeleid; redteam 9 dec 2026; niet getoetst door jurist', ['ict-burgerzaken', 'ict-iam', 'soc-reintegratie', 'rijk-logius', 'rijk-onderwijs', 'inh-salaris', 'soc-kinderopvang'])
X('brp-verstrekkingsbeperking', 'Geheim adres en verstrekkingsbeperking', [3, 4],
  ['Leverancier past een verstrekkingsbeperking op persoonsgegevens toe zodat een beschermd adres niet zichtbaar is voor onbevoegden.',
   'Leverancier test dit bij elke wijziging en legt elke raadpleging van zulke gegevens vast.'],
  'Een lek van een geheim adres kan levensgevaarlijk zijn, bijvoorbeeld voor slachtoffers van huiselijk geweld.',
  'Wet basisregistratie personen art. 2.41', 'afgeleid', ['ict-burgerzaken', 'soc-veilig-thuis', 'vei-persoonsgericht', 'rijk-reisdocumenten'])
X('reisdocument-biometrie', 'Biometrische gegevens bij reisdocumenten', [3, 4],
  ['Leverancier bewaart vingerafdrukken en gezichtsopnamen uit aanvragen niet langer dan voor de uitgifte nodig is en gebruikt ze nergens anders voor.',
   'Leverancier voert de verwerking uit zoals de wet voorschrijft en laat dit op verzoek zien.'],
  'De wet verbiedt het aanleggen van centrale bestanden met vingerafdrukken. Dit werkt door in elk contract rond reisdocumenten.',
  'Paspoortwet art. 4b', 'gevonden', ['ict-burgerzaken', 'rijk-reisdocumenten'])

# Veiligheid
X('cam-gemeentewet', 'Grondslag, bewaartermijn en inzage cameratoezicht', [3, 4],
  ['In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.',
   'Leverancier bewaart beelden niet langer dan de termijn in het raadsbesluit. Daarna vernietigt Leverancier ze, ook kopieën, back-ups en afgeleiden, en bevestigt dit met een verklaring.',
   'Alleen personen die {{opdrachtgever}} naamsgewijs heeft aangewezen, hebben toegang tot de beelden. Geen andere partij, daaronder begrepen Leverancier, groepsmaatschappijen, onderaannemers, beheerders en systemen die beelden analyseren, heeft toegang, ook niet voor beheer.',
   'Elke raadpleging, ook door personeel van Leverancier en door beheerders, wordt vastgelegd in een logsysteem dat {{opdrachtgever}} beheert. Leverancier kan die logs niet wijzigen of verwijderen.',
   'Beelden, metagegevens en logbestanden blijven uitsluitend binnen de EU.',
   'Bij een verzoek om inzage door een betrokkene werkt Leverancier mee binnen de wettelijke termijn.',
   'Bewijs: Leverancier overlegt het toegangsregister. Een onafhankelijke auditor in de EU controleert jaarlijks de logs en de vernietiging.',
   'Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling.'],
  "Een gemeente mag alleen camera's inzetten met een raadsbesluit. Het contract moet de grenzen daarvan overnemen.",
  'Gemeentewet art. 151c; AVG art. 15 en 17', 'afgeleid; redteam 9 dec 2026; niet getoetst door jurist', ['vei-camera', 'fac-beveiliging', 'fys-parkeren', 'vei-anpr'])
X('boa-bevoegdheden', 'Bevoegdheden en verantwoording BOA-uitrusting', [3, 4],
  ['Leverancier levert alleen apparatuur en software voor opsporingsambtenaren die zijn aangewezen of beëdigd.',
   'Opnamen van bodycams worden versleuteld opgeslagen en alleen op last van {{opdrachtgever}} bekeken.'],
  'Een BOA mag alleen binnen zijn aanwijzing optreden. Bodycams leveren zeer gevoelige beelden op.',
  'Wetboek van Strafvordering art. 142; AVG art. 9 en 10', 'afgeleid', ['vei-boa', 'fys-parkeren'])
X('politiegegevens-verwerker', 'Verwerking van politiegegevens', [3, 4],
  ['In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.',
   'Leverancier verwerkt politiegegevens alleen voor het doel waarvoor ze zijn verstrekt en alleen op schriftelijke instructie van {{opdrachtgever}}.',
   'Alleen personen die {{opdrachtgever}} naamsgewijs heeft aangewezen, hebben toegang. Elk van hen heeft een screening of VOG die past bij de gevoeligheid en heeft een geheimhouding getekend. Dit geldt ook voor personeel van groepsmaatschappijen en onderaannemers.',
   'Toegang vanuit of door een partij buiten de EU is uitgesloten. De verwerking vindt uitsluitend binnen de EU plaats, ook voor metagegevens, logbestanden en back-ups.',
   'Bewijs: Leverancier overlegt het toegangsregister met de naam, de vestigingsplaats en het dienstverband van elke persoon. Een onafhankelijke auditor in de EU controleert dit jaarlijks.',
   'Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling.'],
  'Politiegegevens vallen niet onder de AVG maar onder een eigen, strengere wet.',
  'Wet politiegegevens art. 3 en 14', 'afgeleid; redteam 9 dec 2026; niet getoetst door jurist', ['vei-persoonsgericht', 'rijk-justitie', 'vei-crisis', 'vei-boa'])
X('bibob-geheimhouding', 'Vertrouwelijk omgaan met Bibob-adviezen', [3, 4],
  ['Leverancier gebruikt gegevens uit Bibob-onderzoeken alleen voor de taak waarvoor ze zijn verstrekt.',
   'Leverancier verstrekt ze niet aan derden en bewaart ze apart van andere dossiers.'],
  'Bibob-adviezen bevatten gegevens over mensen en bedrijven die niet openbaar mogen worden.',
  'Wet Bibob art. 3 en 8', 'afgeleid', ['vei-bibob', 'fys-vergunningen', 'vei-evenementen'])
X('crisis-24-7', 'Bereikbaarheid en beschikbaarheid in crisis', [2, 3, 4],
  ['In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.',
   'Leverancier is 24 uur per dag en 7 dagen per week bereikbaar en lost een storing op binnen [INVULLEN: uren]. Alleen reageren is niet genoeg.',
   'Bereikbaarheid en oplossen gebeuren uitsluitend vanuit de EU door personeel in de EU. Ondersteuning vanuit een locatie buiten de EU (follow-the-sun) is uitgesloten.',
   'Noodtoegang (break-glass) is alleen toegestaan met vooraf schriftelijke toestemming van {{opdrachtgever}} per geval. Leverancier kan die toestemming niet zelf geven. Elke noodtoegang wordt gelogd en achteraf onafhankelijk getoetst. Een uitzondering voor noodgevallen bestaat niet.',
   'Leverancier houdt een noodplan en oefent het elk jaar met {{opdrachtgever}} in een echte oefening, niet alleen op papier.',
   'Bewijs: Leverancier overlegt het rooster met de plaats van elke persoon, het oefenverslag en de logs van noodtoegang. Een onafhankelijke auditor in de EU controleert dit.',
   'Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling.'],
  "In een crisis moeten systemen werken en mensen te bereiken zijn. Veiligheidsregio's zijn hiervoor verantwoordelijk.",
  "Wet veiligheidsregio's hoofdstuk 3 (rampenbestrijding en crisisbeheersing); Cyberbeveiligingswet (in werking 15 augustus 2026, vervangt de Wbni)", 'afgeleid; redteam 9 dec 2026; niet getoetst door jurist', ['vei-crisis', 'vei-brandweer', 'soc-ggd', 'ws-scada', 'ws-keringen'])
# Rijk
X('rijk-vir-bi', 'Gerubriceerde informatie en screening', [4],
  ['In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.',
   'Leverancier verwerkt gerubriceerde informatie alleen volgens het VIR-BI en alleen op systemen die de beveiligingsautoriteit van {{opdrachtgever}} heeft goedgekeurd. Leverancier keurt zelf niets goed.',
   'Alleen personen met een verklaring van geen bezwaar en een geldige machtiging hebben toegang. Alleen de AIVD of de MIVD geeft die verklaring af.',
   'Geen personeel van een groepsmaatschappij, onderaannemer of andere partij buiten de EU heeft toegang tot gerubriceerde informatie of tot de systemen waarop die staat, ook niet voor onderhoud of ondersteuning.',
   'Leverancier meldt elk vermoeden van schending direct aan de beveiligingsautoriteit. Direct betekent zonder afweging door Leverancier en uiterlijk binnen [INVULLEN: uren]. Wat een vermoeden is, bepaalt de beveiligingsautoriteit.',
   'Bewijs: Leverancier overlegt de toegangslijst en de accreditatieverklaring van de beveiligingsautoriteit. De beveiligingsautoriteit controleert dit.',
   'Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling.'],
  'Staatsgeheimen vragen om eigen regels. Geen enkele commerciële clouddienst voldoet zomaar.',
  'Voorschrift Informatiebeveiliging Rijksdienst Bijzondere Informatie 2013; Wet veiligheidsonderzoeken art. 3', 'afgeleid; redteam 9 dec 2026; niet getoetst door jurist', ['rijk-gerubriceerd', 'rijk-defensie', 'rijk-inlichtingen', 'rijk-diplomatie', 'rijk-kamerstukken'])
X('rijk-wiv', 'Geheimhouding rond inlichtingen- en veiligheidsdiensten', [4],
  ['In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.',
   'Geen partij, daaronder begrepen Leverancier, groepsmaatschappijen, onderaannemers en hun personeel, heeft toegang tot operationele gegevens van de diensten. Dit geldt ook voor technische mogelijkheden tot toegang. Operationele gegevens zijn alle gegevens die het werk van de diensten raken, ook metagegevens en logbestanden.',
   'De enige uitzondering is een schriftelijke, gedateerde en gemotiveerde toestemming van [INVULLEN: functionaris] voor één geval en voor ten hoogste [INVULLEN: 24] uur, per sessie. Een algemene of doorlopende toestemming is nietig.',
   'Beheer van alle onderdelen van de dienst, ook platform, firmware, hypervisor en netwerk, gebeurt uitsluitend vanuit Nederland door personeel met de Nederlandse nationaliteit en een positieve verklaring van geen bezwaar. Dit personeel staat uitsluitend onder het gezag van een Europese leverancier en ontvangt en volgt geen instructie en geeft geen rapportage aan een partij buiten de EU.',
   'Een overtreding leidt tot onmiddellijke ontbinding en boete en Leverancier vrijwaart {{opdrachtgever}}.',
   'Bewijs: Leverancier overlegt de lijst van personen met nationaliteit en verklaring. Een audit door of namens de beveiligingsautoriteit controleert dit, onder geheimhouding.',
   'Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling.'],
  'De wet geeft diensten strenge eisen aan het verwerken van gegevens. Buitenlandse zeggenschap over de keten is onaanvaardbaar.',
  'Wet op de inlichtingen- en veiligheidsdiensten 2017 art. 23 en 24; Wet veiligheidsonderzoeken art. 3', 'afgeleid; redteam 9 dec 2026; niet getoetst door jurist', ['rijk-inlichtingen', 'rijk-defensie'])
X('diplomatiek-onschendbaar', 'Onschendbaarheid van diplomatieke berichten', [4],
  ['In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.',
   'Leverancier behandelt diplomatieke berichten als onschendbaar. Geen enkele partij, daaronder begrepen Leverancier, groepsmaatschappijen en onderaannemers, opent, kopieert, scant, classificeert of analyseert ze, ook niet geautomatiseerd of door software.',
   'Er is geen inspectie van inhoud, metagegevens of verkeerspatronen, ook niet voor malware, spam, DLP of filters.',
   'Alle sleutels, de HSM-apparatuur, de firmware en de beheerlaag voor dit berichtenverkeer staan uitsluitend onder het beheer van {{opdrachtgever}} en onder geen enkele andere partij, ook niet gedeeld of in escrow.',
   'Alle verwerking vindt uitsluitend binnen de EU plaats.',
   'Bewijs: Leverancier overlegt de architectuur. Een onafhankelijke auditor in de EU controleert de technische inspectiefuncties en het netwerkverkeer.',
   'Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling.'],
  'Het internationaal recht beschermt officiële diplomatieke correspondentie. Een leverancier mag ze niet inzien.',
  'Verdrag van Wenen inzake diplomatiek verkeer (1961) art. 27 lid 2', 'afgeleid; redteam 9 dec 2026; niet getoetst door jurist', ['rijk-diplomatie'])
X('rijk-exportcontrole', 'Exportcontrole en sancties', [2, 3, 4],
  ['In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.',
   'Onder exportcontrole en sancties wordt in dit artikel uitsluitend het recht van de EU en van Nederland verstaan.',
   'Leverancier controleert dat gegevens en technologie niet in strijd met dat recht worden doorgegeven of toegankelijk gemaakt.',
   'Leverancier past geen exportcontrole- of sanctieregime van een staat buiten de EU toe op {{opdrachtgever}}, haar gebruikers, beheerders, personeel of gegevens. Leverancier beperkt de dienst, de toegang of de levering niet op grond van nationaliteit of herkomst van personen.',
   'Elk verzoek of elke verplichting van een staat buiten de EU hierover meldt Leverancier direct aan {{opdrachtgever}}. Dat geldt ook voor het toepassen ervan door een groepsmaatschappij.',
   'Leverancier meldt een mogelijke overtreding van het recht van de EU of van Nederland direct aan {{opdrachtgever}}.',
   'Bewijs: Leverancier overlegt bij inschrijving haar beleid en een verklaring van de moedermaatschappij. {{opdrachtgever}} laat dit juridisch toetsen.',
   'Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling.'],
  'Gegevens over strategische goederen vallen onder het exportregime. Een leverancier met niet-EU-toegang kan die regels doorbreken.',
  'Verordening (EU) 2021/821 art. 3 en 4; Sanctiewet 1977 art. 2', 'afgeleid; redteam 9 dec 2026; niet getoetst door jurist', ['rijk-douane', 'rijk-defensie'])
X('rijk-geheimhouding-belasting', 'Geheimhouding belastinggegevens', [3, 4],
  ['In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.',
   'Leverancier houdt alle gegevens van belastingplichtigen geheim, ook na afloop van de overeenkomst.',
   'Onder toegang en raadpleging vallen ook toegang en raadpleging door personeel van Leverancier, groepsmaatschappijen en onderaannemers, door beheerders en door systemen.',
   'Leverancier legt elke toegang per persoon vast in een logsysteem dat {{opdrachtgever}} beheert en kan inzien. Leverancier kan die logs niet wijzigen of verwijderen.',
   'Een derde is iedere partij die {{opdrachtgever}} niet naamsgewijs heeft aangewezen, ook een groepsmaatschappij van Leverancier.',
   'Alle verwerking vindt uitsluitend binnen de EU plaats.',
   'Bewijs: een onafhankelijke auditor in de EU controleert de logs en het toegangsregister jaarlijks.',
   'Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling.'],
  'Wie bij de uitvoering van belastingwetten gegevens ontvangt, is wettelijk tot geheimhouding verplicht.',
  'Algemene wet inzake rijksbelastingen art. 67', 'afgeleid; redteam 9 dec 2026; niet getoetst door jurist', ['rijk-belasting', 'inh-salaris', 'ws-belasting'])
X('suwinet-toegang', 'Toegang tot Suwinet en gegevens van uitvoeringsorganisaties', [3, 4],
  ['In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.',
   'Leverancier gebruikt Suwinet alleen binnen de machtiging van {{opdrachtgever}}. Alleen personen die {{opdrachtgever}} naamsgewijs heeft aangewezen, hebben toegang. Een algemene aanwijzing is niet genoeg.',
   'Elke persoon met toegang, ook van groepsmaatschappijen en onderaannemers, heeft een VOG en een geheimhouding getekend. Toegang vanuit of door een partij buiten de EU is uitgesloten.',
   'Leverancier controleert elk kwartaal of toegangsrechten nog nodig zijn, trekt overbodige rechten direct in en meldt misbruik direct aan {{opdrachtgever}}.',
   'Leverancier legt elke toegang vast in een logsysteem dat {{opdrachtgever}} beheert.',
   'Bewijs: Leverancier overlegt het toegangsregister met naam, vestigingsplaats en dienstverband. Een onafhankelijke auditor in de EU controleert dit.',
   'Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling.'],
  'Suwinet geeft toegang tot grote hoeveelheden uitkeringsgegevens. Misbruik door medewerkers is een bekend risico.',
  'Wet structuur uitvoeringsorganisatie werk en inkomen art. 62', 'afgeleid; redteam 9 dec 2026; niet getoetst door jurist', ['rijk-uitkeringen', 'soc-reintegratie', 'soc-fraude', 'ict-integratie'])
X('rijk-digid-betrouwbaarheid', 'Betrouwbaarheid van digitale identiteitsmiddelen', [3, 4],
  ['Leverancier voldoet aan het betrouwbaarheidsniveau dat voor de toepassing geldt en laat dit auditeren.',
   'Leverancier slaat geen authenticatiegegevens op buiten de afgesproken omgeving.'],
  'Burgers moeten kunnen vertrouwen op inloggen bij de overheid. Hiervoor gelden eisen aan de betrouwbaarheid.',
  'Wet digitale overheid hoofdstuk 2; Verordening (EU) 910/2014 (eIDAS) art. 8', 'afgeleid', ['rijk-logius', 'ict-iam'])
X('rijk-pdirekt-personeel', 'Personeelsgegevens van ambtenaren', [3, 4],
  ['Leverancier verwerkt personeelsgegevens uitsluitend voor salaris, verzuim en personeelsadministratie.',
   'Gegevens over gezondheid worden apart opgeslagen en alleen toegankelijk voor aangewezen functionarissen.'],
  'Gegevens over gezondheid en verzuim zijn bijzondere persoonsgegevens met een eigen verbod en uitzonderingen.',
  'AVG art. 9; UAVG art. 30', 'gevonden', ['rijk-pdirekt', 'inh-salaris'])
X('rijk-statistiek-microdata', 'Toegang tot microdata onder voorwaarden', [2, 3],
  ['Onderzoekers krijgen toegang tot microdata alleen in een beveiligde omgeving en na toets van de uitvoerende instantie.',
   'Leverancier controleert uitkomsten op herleidbaarheid voordat ze de omgeving verlaten.'],
  'Statistische geheimhouding beschermt de personen achter de cijfers.',
  'Wet op het Centraal bureau voor de statistiek art. 37 en 38', 'afgeleid', ['rijk-statistiek', 'inh-onderzoek'])

# Fysiek en facilitair
X('bouw-uav-2012', 'Toepassing van UAV 2012 en uitvoeringsvoorwaarden', [0, 1],
  ['Op de uitvoering van het werk zijn de UAV 2012 van toepassing, met de wijzigingen in dit artikel.',
   'Aannemer is verantwoordelijk voor veiligheid op de bouwplaats en voor het aanwijzen van een bevoegd coördinator.'],
  'De UAV 2012 zijn de standaard voor bouwcontracten in Nederland. Eigen aanpassingen horen op een vaste plek.',
  'Uniforme Administratieve Voorwaarden voor de uitvoering van werken en van technische installatiewerken 2012; Arbeidsomstandighedenwet art. 3 en 5', 'gevonden', ['fys-bouw', 'fys-gww', 'fys-vastgoed', 'fys-riolering', 'fys-verlichting'])
X('bouw-ketenaansprakelijkheid', 'Ketenaansprakelijkheid loonheffingen', [0, 1, 2],
  ['Leverancier betaalt loonbelasting en premies voor zijn medewerkers en die van onderaannemers en toont dit op verzoek met een G-rekening of verklaring.',
   '{{opdrachtgever}} mag betalingen opschorten of verrekenen als Leverancier hieraan niet voldoet.'],
  'Een opdrachtgever kan aansprakelijk worden voor onbetaalde loonheffingen van de keten. Het contract moet dit risico beperken.',
  'Invorderingswet 1990 art. 34 en 35', 'gevonden', ['fys-bouw', 'fys-gww', 'fac-schoonmaak', 'fac-beveiliging', 'fys-groen', 'inh-detachering', 'fys-onderhoud-openbare-ruimte'])
X('mvi-duurzaamheid', 'Duurzaamheidseisen en levenscycluskosten', [0, 1, 2],
  ['Leverancier voldoet aan de MVI-criteria die voor deze opdracht gelden en laat dit zien met een label of bewijs.',
   'Leverancier rapporteert jaarlijks de CO2-uitstoot van de uitvoering.'],
  'Overheden willen met inkoop bijdragen aan klimaat en circulariteit. De aanbestedingsrichtlijn staat dit toe, mits het te controleren is.',
  'Richtlijn 2014/24/EU art. 43 en 68; PIANOo MVI-criteria', 'gevonden', ['fys-bouw', 'fys-gww', 'fys-energie', 'fys-vastgoed', 'fys-afval', 'fac-wagenpark', 'fac-catering', 'fac-inrichting'])
X('social-return', 'Social return', [0, 1],
  ['Leverancier besteedt [INVULLEN: percentage] van de opdrachtwaarde aan werk voor mensen met een afstand tot de arbeidsmarkt.',
   'Leverancier legt een plan van aanpak voor en rapporteert jaarlijks de voortgang.'],
  'Gemeenten en andere overheden gebruiken inkoop om participatie te bevorderen. Het bijzondere uitvoeringsvoorwaarden-regime staat dat toe.',
  'Richtlijn 2014/24/EU art. 70; Aanbestedingswet 2012 art. 1.10', 'gevonden', ['fys-bouw', 'fys-gww', 'fac-schoonmaak', 'fac-catering', 'fys-groen', 'fys-onderhoud-openbare-ruimte', 'fys-afval'])
X('cao-naleving', 'Naleving cao en arbeidsvoorwaarden', [0, 1],
  ['Leverancier past de algemeen verbindend verklaarde cao toe en betaalt ten minste het cao-loon.',
   'Leverancier laat dit op verzoek zien met loonstroken en arbeidscontracten.'],
  'In sectoren met veel onderaanneming bestaat het risico van onderbetaling. De opdrachtgever wil dit voorkomen.',
  'Wet op het algemeen verbindend en onverbindend verklaren van bepalingen van collectieve arbeidsovereenkomsten art. 2; Wet aanpak schijnconstructies', 'gevonden', ['fac-schoonmaak', 'fac-beveiliging', 'fac-catering', 'fys-groen', 'fys-afval'])
X('wagen-zero-emissie', 'Schone voertuigen', [0, 1],
  ['Bij vervanging of nieuwe inzet gebruikt Leverancier voertuigen met nul uitstoot, tenzij dat aantoonbaar niet mogelijk is.',
   'Leverancier rapporteert het aandeel schone voertuigen per jaar.'],
  'De Europese richtlijn schone voertuigen stelt minimumdoelen voor overheidsinkoop. Het contract moet dat zichtbaar maken.',
  'Richtlijn (EU) 2019/1161 art. 5', 'gevonden', ['fac-wagenpark', 'fys-afval', 'soc-leerlingenvervoer', 'soc-wmo-vervoer', 'prov-ov'])
X('parkeren-kenteken', 'Kentekengegevens bij parkeren', [2, 3],
  ['In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.',
   'Leverancier gebruikt kentekens alleen voor het vaststellen van parkeerrecht en bewaart niet-geverifieerde passages niet langer dan [INVULLEN: uren]. Daarna vernietigt Leverancier ze, ook kopieën en back-ups.',
   'Leverancier deelt kentekengegevens niet voor andere doelen en niet met een andere partij, daaronder begrepen groepsmaatschappijen en onderaannemers, tenzij {{opdrachtgever}} dit per geval schriftelijk heeft vastgelegd.',
   'Alle verwerking vindt uitsluitend binnen de EU plaats. Toegang door personeel van Leverancier en beheerders wordt gelogd in een omgeving die {{opdrachtgever}} beheert.',
   'Bewijs: Leverancier overlegt de bewaarinstellingen en het toegangsregister. Een onafhankelijke auditor in de EU controleert dit.',
   'Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling.'],
  'Kentekens zijn persoonsgegevens. Dataminimalisatie is verplicht.',
  'Gemeentewet art. 225; AVG art. 5 lid 1 onder c en e', 'afgeleid; redteam 9 dec 2026; niet getoetst door jurist', ['fys-parkeren', 'vei-anpr', 'fys-verkeer'])
X('beveiliging-vog', 'Verklaring omtrent het gedrag voor beveiligings- en schoonmaakpersoneel', [1, 2, 3],
  ['In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.',
   'Medewerkers die zelfstandig in gebouwen werken, hebben een geldige VOG voor de functie, niet ouder dan [INVULLEN: aantal] maanden.',
   'Personeel dat fysieke toegang heeft tot datacenters, apparatuur of sleutelmateriaal waarop gegevens van {{opdrachtgever}} staan, valt onder dezelfde screeningseisen als voor het artikel Personeel gelden. Dat geldt ook voor personeel van groepsmaatschappijen en onderaannemers.',
   'Leverancier vervangt een medewerker zonder VOG binnen 2 werkdagen en geeft hem in de tussentijd geen toegang.',
   'Bewijs: Leverancier overlegt de lijst van personen met VOG-datum en het toegangsregister van de locaties. Een onafhankelijke auditor in de EU controleert dit.',
   'Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling.'],
  'Personeel met toegang tot panden en sleutels vormt een risico. De VOG is het standaardmiddel.',
  'Wet justitiële en strafvorderlijke gegevens art. 28; Wet particuliere beveiligingsorganisaties en recherchebureaus art. 3', 'afgeleid; redteam 9 dec 2026; niet getoetst door jurist', ['fac-beveiliging', 'fac-schoonmaak', 'inh-ict', 'soc-kinderopvang'])
# Inhuur en advies
X('inhuur-dba', 'Arbeidsrelatie, zzp en schijnzelfstandigheid', [0, 1, 2],
  ['{{opdrachtgever}} en Leverancier leggen vast dat de werkzaamheden niet onder gezag van {{opdrachtgever}} worden uitgevoerd en dat de relatie geen arbeidsovereenkomst is.',
   'Leverancier vrijwaart {{opdrachtgever}} voor naheffingen en boetes als de relatie anders wordt beoordeeld.'],
  'De Belastingdienst handhaaft sinds 2025 strenger op schijnzelfstandigheid. Opdrachtgevers lopen risico op naheffing.',
  'Burgerlijk Wetboek art. 7:610a; Wet deregulering beoordeling arbeidsrelaties (Wet DBA)', 'gevonden', ['inh-interim', 'inh-ict', 'inh-advies', 'inh-detachering', 'inh-juridisch'])
X('inhuur-waadi', 'Uitzendkrachten en registratie', [0, 1],
  ['Leverancier heeft een inschrijving in het handelsregister en een Waadi-registratie en toont die op verzoek.',
   'Leverancier betaalt de uitzendkrachten het loon uit de toepasselijke cao.'],
  'Uitzendbureaus moeten aan wettelijke voorwaarden voldoen. Een opdrachtgever wil niet met een onregelmatig bureau werken.',
  'Wet allocatie arbeidskrachten door intermediairs (Waadi) hoofdstuk 2', 'afgeleid', ['inh-detachering', 'inh-interim'])
X('inhuur-tarieven', 'Maximumtarieven en rapportage', [0, 1],
  ['Leverancier hanteert maximaal het tarief uit de tariefstelling van de raamovereenkomst en rapporteert elk kwartaal over ingezette uren en tarieven.',
   'Een tariefverhoging vraagt om schriftelijke instemming van {{opdrachtgever}}.'],
  'Zonder tariefgrens lopen kosten op. Rapportage maakt toezicht mogelijk.',
  'Aanbestedingswet 2012 art. 1.10; Raamovereenkomsten Rijk (Categorie Inhuur)', 'afgeleid', ['inh-interim', 'inh-detachering', 'inh-ict', 'inh-advies'])
X('inhuur-onafhankelijk', 'Onafhankelijkheid en tegenstrijdige belangen', [1, 2, 3],
  ['Leverancier meldt een belangenconflict direct en onthoudt zich van werk waarin zijn onafhankelijkheid in het geding kan komen.',
   'Leverancier gebruikt kennis uit deze opdracht niet voor andere opdrachtgevers zonder toestemming.'],
  'Adviseurs en controleurs moeten onafhankelijk zijn. Voor accountants is dit wettelijk bepaald.',
  'Wet toezicht accountantsorganisaties art. 21; Verordening (EU) 537/2014 art. 5', 'afgeleid', ['inh-accountant', 'inh-advies', 'inh-juridisch', 'inh-onderzoek'])
X('accountant-controle', 'Medewerking aan accountantscontrole', [1, 2],
  ['In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.',
   'Leverancier geeft de accountant en de toezichthouders van {{opdrachtgever}} inzage in administratie, processen en logbestanden. Dit geldt voor de jaarrekening en ook voor de naleving van de eisen over soevereiniteit en toegang. De inzage omvat de administratie en systemen van groepsmaatschappijen en onderaannemers. Leverancier bepaalt niet wat relevant is.',
   'Leverancier overlegt elk jaar een assurancerapport (type II) van een onafhankelijke auditor in de EU. Het rapport omvat ook de naleving van de eisen over locatie, sleutels en toegang.',
   'Leverancier geeft de inzage zonder redactie en binnen [INVULLEN: aantal] werkdagen.',
   'Bewijs: de accountant van {{opdrachtgever}} bepaalt de omvang van de controle. Leverancier weigert inzage niet om reden van vertrouwelijkheid.',
   'Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling.'],
  'Gemeenten en provincies moeten een accountantsverklaring bij de jaarrekening hebben. Uitbesteding mag dit niet bemoeilijken.',
  'Gemeentewet art. 213 en 213a; Provinciewet art. 217', 'afgeleid; redteam 9 dec 2026; niet getoetst door jurist', ['inh-accountant', 'inh-salaris', 'ict-saas', 'ws-belasting'])
# Provincie en waterschap
X('ov-concessie', 'Concessie, reisinformatie en vervoerderverplichtingen', [0, 1],
  ['Leverancier voert het openbaar vervoer uit volgens de concessie en de dienstregeling en levert reisinformatie als open data aan.',
   'Bij beëindiging draagt Leverancier materieel, personeel en gegevens over volgens de wettelijke regels.'],
  'Een concessie is een openbare dienstverplichting met eigen EU-regels. De provincie moet de continuïteit borgen.',
  'Wet personenvervoer 2000 art. 20; Verordening (EG) 1370/2007 art. 4 en 5', 'gevonden', ['prov-ov'])
X('subsidie-awb', 'Voorwaarden en terugvordering van subsidies', [1, 2],
  ['Leverancier verleent en betaalt subsidies alleen na een besluit van {{opdrachtgever}} en volgens de subsidieregeling.',
   'Bij ten onrechte uitbetaalde subsidie maakt Leverancier de gegevens voor terugvordering beschikbaar.'],
  'Subsidieverlening is een besluit in de zin van de Awb. Uitvoering door een derde mag dat niet doorkruisen.',
  'Algemene wet bestuursrecht art. 4:21, 4:23 en 4:46', 'gevonden', ['prov-subsidies', 'rijk-subsidies', 'prov-natuur'])
X('ws-ot-beveiliging', 'Beveiliging van operationele technologie', [3, 4],
  ['In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.',
   'Besturingssystemen van kunstwerken en zuiveringen staan gescheiden van kantoorautomatisering. Zij zijn alleen op afstand te benaderen via een toegangsoplossing die {{opdrachtgever}} beheert en goedkeurt.',
   'Beheer en toegang geschieden uitsluitend door personeel van een Europese leverancier, vanuit de EU. Een groepsmaatschappij geldt als derde en heeft geen toegang. Toegang op afstand door een partij buiten de EU is verboden.',
   'Beheer omvat elke handeling die de configuratie, werking, beveiliging of beschikbaarheid raakt, ook platform, firmware, hypervisor en netwerk.',
   'Personeel met toegang is naamsgewijs door {{opdrachtgever}} aangewezen en gescreend volgens een screening die {{opdrachtgever}} vaststelt.',
   'Leverancier laat elke wijziging in de besturing testen en goedkeuren door {{opdrachtgever}} voordat zij live gaat.',
   "Bewijs: Leverancier overlegt de toegangslijsten en de netwerkschema's. Een onafhankelijke auditor in de EU controleert het netwerkverkeer en de toegang.",
   'Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling.'],
  'Een aanval op sluizen, gemalen of zuiveringen kan fysieke schade en overstromingen veroorzaken. Waterbeheerders zijn vitale aanbieders.',
  'Cyberbeveiligingswet (in werking 15 augustus 2026, vervangt de Wbni; artikelnummer niet gecontroleerd); NIS2-richtlijn art. 21', 'afgeleid; redteam 9 dec 2026; niet getoetst door jurist', ['ws-scada', 'ws-zuivering', 'ws-keringen', 'rijk-rws-ot', 'ws-peilbeheer'])
X('ws-waterkering-gegevens', 'Gegevens over primaire waterkeringen', [3, 4],
  ['In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.',
   'Leverancier verwerkt ontwerp-, toets- en meetgegevens van waterkeringen uitsluitend binnen de EU, ook metagegevens, logbestanden en back-ups.',
   'Alleen personeel van een Europese leverancier dat {{opdrachtgever}} naamsgewijs heeft aangewezen, heeft toegang. Een groepsmaatschappij geldt als derde. Leverancier deelt de gegevens niet met een derde zonder toestemming van {{opdrachtgever}} per geval. Toegang door een partij buiten de EU is uitgesloten.',
   'Leverancier bewaart de gegevens zolang de kering bestaat en levert ze bij einde in een open formaat.',
   'Bewijs: Leverancier overlegt het toegangsregister en de lijst van opslaglocaties. Een onafhankelijke auditor in de EU controleert dit.',
   'Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling.'],
  'Gegevens over zwakke plekken in de waterkering zijn gevoelig voor de nationale veiligheid.',
  'Waterwet hoofdstuk 2 en 5; Waterschapswet art. 1', 'afgeleid; redteam 9 dec 2026; niet getoetst door jurist', ['ws-keringen', 'rijk-rws-ot', 'prov-wegen'])
X('ws-heffing-gegevens', 'Gegevens voor waterschapsbelastingen', [2, 3],
  ['Leverancier gebruikt gegevens uit WOZ en kadaster alleen voor het opleggen en innen van waterschapsheffingen.',
   'Leverancier legt elke wijziging van een aanslag vast en kan dit per aanslag tonen.'],
  'Heffing raakt direct het vermogen van burgers. Fouten zijn te herleiden als alles is vastgelegd.',
  'Waterschapswet art. 115 (heffingen); Invorderingswet 1990 art. 2', 'afgeleid', ['ws-belasting', 'fys-woz'])
X('ws-dijk-aanbesteding', 'Prestatiecontract en risicoverdeling bij dijkversterking', [0, 1],
  ['De risicoverdeling volgt UAV-GC 2005 met de aanvullingen in dit artikel.',
   'Leverancier meldt geotechnische onzekerheden direct en stelt voor hoe die worden aangepakt.'],
  'Dijkversterking kent grote onzekerheid in de ondergrond. Duidelijke risicoverdeling voorkomt discussie achteraf.',
  'UAV-GC 2005 art. 4 en 26', 'afgeleid', ['ws-keringen', 'fys-gww', 'prov-wegen'])

# Aanvullingen uit redteam 9 december 2026 (gaten in tendersoort-specifieke eisen)
X('ict-telemetrie-uitgaand', 'Telemetrie, diagnostiek en servicegegevens', [2, 3, 4],
  ['In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.',
   'Telemetrie, diagnostiek, crashrapporten, gebruiksgegevens, licentiecontroles en factureringsgegevens zijn gegevens van {{opdrachtgever}}. Ze zijn nooit eigen servicegegevens van Leverancier.',
   'Uitsluitend {{opdrachtgever}} bepaalt welke van deze gegevens de dienst verlaten. Geen andere partij, daaronder begrepen Leverancier en groepsmaatschappijen, ontvangt ze buiten de EU of voor eigen doelen, ook niet in samengevatte of geanonimiseerde vorm.',
   'Leverancier mag alleen een technische lijst op veldniveau versturen die {{opdrachtgever}} vooraf heeft goedgekeurd, die is gepubliceerd en die niet naar personen of gebruikers te herleiden is.',
   '{{opdrachtgever}} kan elke telemetrie uitzetten zonder verlies van functionaliteit of ondersteuning.',
   'Bewijs: Leverancier legt bij inschrijving een gegevensstroomschema voor. Een onafhankelijke auditor in de EU meet het netwerkverkeer bij oplevering en elk jaar.',
   'Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling.'],
  'Telemetrie, crashrapporten en licentiecontroles zijn een route waarlangs gegevens de EU verlaten, ook als de dienst zelf in de EU draait.',
  'Eigen afleiding uit het redteam-onderzoek van 9 december 2026; geen wetsartikel gecontroleerd', 'afgeleid; redteam 9 dec 2026; niet getoetst door jurist', ['ict-saas', 'ict-iaas', 'ict-m365', 'ict-werkplek', 'ict-ai', 'ict-bi', 'ict-zaak', 'ict-dms', 'ict-contact', 'ict-iam', 'ict-soc', 'ict-beheer', 'ict-maatwerk', 'ict-integratie', 'ict-burgerzaken', 'ict-datacenter'])
X('ict-geen-uitschakeling', 'Geen uitschakeling op afstand en een licentie die niet kan vervallen', [2, 3, 4],
  ['In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.',
   'Geen partij behalve {{opdrachtgever}} kan de dienst, een functie, een licentie of de toegang van {{opdrachtgever}} op afstand uitschakelen, beperken, intrekken, verslechteren of wijzigen. Voor zulke mogelijkheden is technisch geen plaats, of zij staan uitsluitend onder het beheer van een partij in de EU.',
   'Leverancier staat in voor een licentie voor alle software en rechten die voor de dienst nodig zijn. Die licentie is overdraagbaar, onherroepelijk, wordt niet door een partij buiten de EU opgezegd en blijft gelden bij wijziging van zeggenschap, faillissement en sanctie, ten behoeve van {{opdrachtgever}} en haar opvolger.',
   'Licentiecontrole op afstand is uitgeschakeld of gebeurt binnen de omgeving van {{opdrachtgever}}.',
   'Bewijs: Leverancier overlegt de licentieketen tot de rechthebbende en de lijst van technische mogelijkheden tot uitschakeling. Een onafhankelijke auditor in de EU controleert dit met een test.',
   'Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling.'],
  'Een leverancier of zijn moedermaatschappij kan een dienst stilleggen door een licentie in te trekken of een functie uit te zetten. Dat moet contractueel en technisch zijn uitgesloten.',
  'Eigen afleiding uit het redteam-onderzoek van 9 december 2026; geen wetsartikel gecontroleerd', 'afgeleid; redteam 9 dec 2026; niet getoetst door jurist', ['ict-saas', 'ict-iaas', 'ict-m365', 'ict-werkplek', 'ict-ai', 'ict-bi', 'ict-zaak', 'ict-dms', 'ict-contact', 'ict-iam', 'ict-soc', 'ict-beheer', 'ict-maatwerk', 'ict-integratie', 'ict-burgerzaken', 'ict-datacenter'])
X('ict-noodtoegang-support', 'Ondersteuning en noodtoegang', [2, 3, 4],
  ['In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.',
   'Toegang tot systemen of gegevens voor ondersteuning of herstel is verboden zonder vooraf schriftelijke toestemming van {{opdrachtgever}} per geval, voor een vastgelegd doel en een beperkte duur. Leverancier kan die toestemming niet zelf geven en geen goedkeuring is automatisch.',
   'Ondersteuning gebeurt uitsluitend vanuit de EU door personeel in de EU, via een kanaal dat {{opdrachtgever}} kan bewaken. De sessie wordt opgenomen en gelogd. Leverancier overlegt de opname en de logs aan {{opdrachtgever}} zonder kosten.',
   'Noodtoegang (break-glass) bestaat niet, behalve met toestemming volgens lid 2 per geval. Een uitzondering voor noodgevallen bestaat niet.',
   'Ondersteuning door personeel buiten de EU (follow-the-sun) geeft geen toegang tot gegevens, ook niet via schermdeling of een derde.',
   'Bewijs: Leverancier overlegt bij inschrijving het ondersteuningsproces en de locaties. Een onafhankelijke auditor in de EU controleert elk jaar de logs.',
   'Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling.'],
  'Een ondersteuningssessie is de gewone route waarlangs personeel van buiten de EU bij gegevens kan komen.',
  'Eigen afleiding uit het redteam-onderzoek van 9 december 2026; geen wetsartikel gecontroleerd', 'afgeleid; redteam 9 dec 2026; niet getoetst door jurist', ['ict-saas', 'ict-iaas', 'ict-m365', 'ict-werkplek', 'ict-beheer', 'ict-datacenter', 'ict-soc', 'ict-contact', 'ict-burgerzaken', 'ict-iam', 'ict-zaak', 'ict-dms'])
X('ict-toegangslogging', 'Vastlegging van alle toegang door Leverancier', [2, 3, 4],
  ['In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.',
   'Elke toegang tot gegevens of tot de beheerlaag door personeel, systemen of processen van Leverancier wordt direct vastgelegd: wie, wat, wanneer, vanaf waar, waarom en met welke goedkeuring.',
   'De vastlegging staat in een logsysteem in de EU dat {{opdrachtgever}} beheert. Het is onveranderbaar (alleen toevoegen, cryptografisch beschermd). Geen andere partij, daaronder begrepen Leverancier, kan logs wijzigen, vertragen, filteren of verwijderen.',
   '{{opdrachtgever}} ontvangt de logs in realtime en kan alarmen instellen. Leverancier bewaart de logs ten minste [INVULLEN: aantal] jaar.',
   'Ontbrekende, gewijzigde of vertraagde logs zijn een tekortkoming.',
   'Bewijs: een onafhankelijke partij in de EU controleert de integriteit van de logs en vergelijkt ze met de toegangsgegevens van het platform.',
   'Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling.'],
  'Zonder eigen, onveranderbare logging kan een opdrachtgever niet zien wie bij haar gegevens is geweest.',
  'Eigen afleiding uit het redteam-onderzoek van 9 december 2026; geen wetsartikel gecontroleerd', 'afgeleid; redteam 9 dec 2026; niet getoetst door jurist', ['ict-saas', 'ict-iaas', 'ict-m365', 'ict-werkplek', 'ict-ai', 'ict-bi', 'ict-zaak', 'ict-dms', 'ict-contact', 'ict-iam', 'ict-soc', 'ict-beheer', 'ict-maatwerk', 'ict-integratie', 'ict-burgerzaken', 'ict-datacenter'])
X('ict-sleutels-hsm', 'Sleutels, HSM en sleutelketen', [3, 4],
  ['In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.',
   'Uitsluitend {{opdrachtgever}} heeft de sleutels en geen andere partij, daaronder begrepen Leverancier, groepsmaatschappijen, onderaannemers en hun personeel, heeft op enig moment een sleutel, een kopie, een noodsleutel, een herstelkopie of een middel om er een te verkrijgen.',
   'De HSM, de root of trust en de firmware staan uitsluitend onder het beheer van {{opdrachtgever}} of van een Europese leverancier die {{opdrachtgever}} heeft goedgekeurd. Escrow bij een groepsmaatschappij is verboden.',
   'Sleutelbeheer gebeurt met dubbele controle en elk jaar met een sleutelceremonie met {{opdrachtgever}}.',
   'Een bevel, instructie of verzoek om een sleutel te gebruiken of af te geven, wordt geweigerd en direct gemeld.',
   'Bewijs: Leverancier overlegt een HSM-attestatie en het ontwerp van de sleutelhiërarchie. Een onafhankelijke auditor in de EU controleert dit elk jaar.',
   'Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling.'],
  'Wie de sleutels heeft, bepaalt wie de gegevens kan lezen. De sleutelketen bestaat uit meer dan de sleutel zelf.',
  'Eigen afleiding uit het redteam-onderzoek van 9 december 2026; geen wetsartikel gecontroleerd', 'afgeleid; redteam 9 dec 2026; niet getoetst door jurist', ['ict-saas', 'ict-iaas', 'ict-m365', 'ict-datacenter', 'ict-iam', 'ict-dms', 'ict-burgerzaken', 'ict-zaak'])
X('ict-modelhosting-eu', 'Hosting en zeggenschap van AI-modellen binnen de EU', [2, 3, 4],
  ['In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.',
   'Het AI-model draait uitsluitend binnen de EU, op infrastructuur in de EU, onder uiteindelijke zeggenschap van een Europese leverancier.',
   'Prompts, uitvoer, embeddings en afgeleide gegevens blijven uitsluitend binnen de EU. Geen andere partij dan {{opdrachtgever}}, daaronder begrepen groepsmaatschappijen en partijen buiten de EU, gebruikt, deelt of beoordeelt ze, ook niet voor misbruikdetectie, tenzij {{opdrachtgever}} dit per geval toestaat.',
   'Een aanroep naar een model of dienst buiten de EU is uitgeschakeld. Een wijziging van het model of de hosting vereist vooraf schriftelijke toestemming van {{opdrachtgever}}.',
   'Bewijs: Leverancier overlegt de architectuur en de contracten met de modelaanbieder. Een onafhankelijke auditor in de EU controleert het netwerkverkeer.',
   'Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling.'],
  'Een model in de EU dat via een API van de moedermaatschappij in de VS wordt aangeroepen, haalt het doel van de eis onderuit.',
  'Eigen afleiding uit het redteam-onderzoek van 9 december 2026; geen wetsartikel gecontroleerd', 'afgeleid; redteam 9 dec 2026; niet getoetst door jurist', ['ict-ai', 'ict-m365', 'ict-contact', 'ict-saas', 'ict-bi', 'ict-werkplek', 'ict-beheer', 'ict-datacenter'])
X('ict-step-in', 'Overname van de dienst, het beheer en de sleutels', [3, 4],
  ['In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.',
   'Bij een dreigende of werkelijke exitaanleiding mag {{opdrachtgever}} de dienst, het beheer en de sleutels zelf of door een aangewezen derde overnemen. Exitaanleidingen zijn onder meer: faillissement, sanctie, een bevel dat de dienst raakt, wijziging van zeggenschap, een ernstige tekortkoming en het stopzetten van het product.',
   'Leverancier werkt hieraan mee, geeft toegang, documentatie en sleutelmateriaal en houdt niets achter. Leverancier schort niets op, ook niet bij een geschil.',
   'Leverancier draagt het sleutelmateriaal uitsluitend over aan {{opdrachtgever}} of de aangewezen derde. Leverancier, groepsmaatschappijen en onderaannemers houden geen kopie en gebruiken geen sleutel meer.',
   'Alle kosten zijn voor Leverancier.',
   'Bewijs: Leverancier overlegt een stap-voor-stap procedure en oefent de overname elk jaar met {{opdrachtgever}}. Een onafhankelijke auditor in de EU controleert dit.',
   'Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling.'],
  'Alleen een recht op nakoming helpt niet als de dienst al weg is. Een opdrachtgever moet de dienst kunnen overnemen.',
  'Eigen afleiding uit het redteam-onderzoek van 9 december 2026; geen wetsartikel gecontroleerd', 'afgeleid; redteam 9 dec 2026; niet getoetst door jurist', ['ict-saas', 'ict-iaas', 'ict-datacenter', 'ict-burgerzaken', 'ict-iam', 'ict-soc', 'ict-beheer', 'ict-zaak', 'ict-dms'])
X('ict-product-einde-ondersteuning', 'Einde van een product en einde van ondersteuning', [2, 3, 4],
  ['In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.',
   'Leverancier kondigt het einde van een product, een versie of de ondersteuning ten minste [INVULLEN: aantal] maanden vooraf aan. Dit geldt ook als een groepsmaatschappij het besluit neemt.',
   'Leverancier blijft de dienst en beveiligingsupdates leveren tot ten minste [INVULLEN: aantal] jaar na de aankondiging en tegen de bestaande prijs. Een prijsverhoging boven [INVULLEN: percentage] per jaar is niet toegestaan.',
   'Bij beëindiging of overname van het product door een partij buiten de EU levert Leverancier de bron als open source of onder een licentie voor voortzetting door {{opdrachtgever}} of een derde.',
   'Bewijs: Leverancier overlegt bij inschrijving het productbeleid en de roadmap. {{opdrachtgever}} toetst dit bij elke verlenging.',
   'Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling.'],
  'Een moedermaatschappij kan een product stopzetten of duurder maken. Zonder afspraak zit de opdrachtgever dan vast.',
  'Eigen afleiding uit het redteam-onderzoek van 9 december 2026; geen wetsartikel gecontroleerd', 'afgeleid; redteam 9 dec 2026; niet getoetst door jurist', ['ict-saas', 'ict-m365', 'ict-werkplek', 'ict-zaak', 'ict-dms', 'ict-burgerzaken', 'ict-bi', 'ict-integratie', 'ict-maatwerk'])
X('ict-technische-zelfstandigheid', 'Zelfstandige dienst zonder afhankelijkheid van de groep buiten de EU', [3, 4],
  ['In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.',
   'De dienst is technisch en juridisch zelfstandig. Geen operationele, technische, financiële of juridische afhankelijkheid van een partij buiten de EU maakt toegang, besluitvorming of beëindiging mogelijk. Technische afhankelijkheid omvat updates, sleutels, control plane, identiteitsbeheer en licenties.',
   'Een naam, een label of een keurmerk zoals "soeverein" of "EU" zegt niets. Alleen de feitelijke scheiding telt.',
   'Leverancier legt elke licentie-, beheer- of dienstverleningsafspraak met een groepsmaatschappij, ook afspraken over instructies, rapportage en gegevensdeling, vooraf aan {{opdrachtgever}} voor. Die afspraken maken deel uit van de audit.',
   'Leverancier, haar bestuurders en haar personeel ontvangen en volgen geen instructie van een partij buiten de EU over gegevens, toegang, sleutels, het beleid voor de dienst of het niet naleven van deze overeenkomst, en melden elke poging.',
   'Bewijs: Leverancier overlegt de groepsstructuur met zeggenschap, de afspraken met de groep en een architectuurbeschrijving. Een onafhankelijke auditor in de EU controleert dit jaarlijks.',
   'Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling.'],
  'Een dienst met een Europees label kan feitelijk door de moeder buiten de EU worden bestuurd.',
  'Eigen afleiding uit het redteam-onderzoek van 9 december 2026; geen wetsartikel gecontroleerd', 'afgeleid; redteam 9 dec 2026; niet getoetst door jurist', ['ict-saas', 'ict-iaas', 'ict-m365', 'ict-datacenter', 'ict-iam', 'ict-burgerzaken', 'ict-soc'])
X('ict-geen-achterdeur', 'Geen achterdeur en geen medewerking aan onderschepping', [2, 3, 4],
  ['In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.',
   'De dienst bevat geen achterdeur, geen verborgen toegang en geen functie voor onderschepping. Leverancier bouwt die ook niet in op verzoek van een overheid.',
   'Leverancier verleent geen technische bijstand, geen real-time onderschepping en geen medewerking aan het leesbaar maken van gegevens aan een partij buiten de EU.',
   'Leverancier toont aan dat zij ook onder dwang geen leesbare gegevens van {{opdrachtgever}} kan afgeven (technische onmogelijkheid) en overlegt daarvoor het ontwerp.',
   'Bewijs: een onafhankelijke auditor in de EU toetst het ontwerp en de code op achterdeuren, bij oplevering en elk jaar.',
   'Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling.'],
  'Een bevel kan ook gaan over technische bijstand of onderschepping, niet alleen over het afgeven van gegevens.',
  'Eigen afleiding uit het redteam-onderzoek van 9 december 2026; geen wetsartikel gecontroleerd', 'afgeleid; redteam 9 dec 2026; niet getoetst door jurist', ['ict-saas', 'ict-iaas', 'ict-m365', 'ict-datacenter', 'ict-iam', 'ict-soc', 'ict-werkplek', 'ict-burgerzaken', 'ict-contact'])

# koppel extra-ids terug aan de soorten
_S = {t['id']: t for t in TENDERSOORTEN}
assert len(_S) == len(TENDERSOORTEN), 'dubbele tendersoort-id'
assert len({x['id'] for x in EXTRA}) == len(EXTRA), 'dubbele extra-id'
for _x in EXTRA:
    for _t in _x['alsTender']:
        _S[_t]['extra'].append(_x['id'])
