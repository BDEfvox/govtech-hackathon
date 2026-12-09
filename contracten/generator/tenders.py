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
  ['Bij beëindiging van de overeenkomst blijft Leverancier de zorg of hulp voor lopende cliënten voortzetten tot een nieuwe aanbieder die heeft overgenomen, met een maximum van [INVULLEN: aantal] maanden.',
   'Leverancier draagt het cliëntdossier op verzoek van {{opdrachtgever}} of de nieuwe aanbieder over in een gangbaar formaat, voor zover de cliënt hiermee heeft ingestemd of een wettelijke grondslag bestaat.'],
  'Een cliënt mag niet zonder hulp vallen omdat een contract eindigt. De gemeente heeft een zorgplicht, dus de overdracht moet in het contract staan.',
  'Wmo 2015 art. 2.3.1 en 2.3.2 (zorgplicht gemeente); Jeugdwet art. 2.3 (voorzieningen jeugdhulp)', 'afgeleid', SOC[:5] + ['soc-wmo-vervoer'])
X('soc-bewaartermijn-dossier', 'Bewaartermijn en vernietiging cliëntdossier', [1, 2, 3, 4],
  ['Leverancier bewaart het dossier ten minste 20 jaar na de laatste wijziging, tenzij een andere wettelijke termijn geldt, en vernietigt het daarna aantoonbaar.',
   'Leverancier bewaart het dossier in een omgeving die voldoet aan het niveau uit artikel "Voorwerp".'],
  'Hulpverleners moeten het dossier bewaren, ook als de overeenkomst eindigt. Dit bepaalt hoe lang de opslag en de exitregeling moeten werken.',
  'Burgerlijk Wetboek art. 7:454 lid 3 (WGBO, bewaartermijn 20 jaar); AVG art. 5 lid 1 onder e', 'gevonden', ['soc-wmo', 'soc-jeugd', 'soc-beschermd', 'soc-jgz', 'soc-ggd', 'soc-veilig-thuis'])
X('soc-beroepsgeheim', 'Beroepsgeheim en geheimhoudingsverklaring medewerkers', [1, 2, 3, 4],
  ['Leverancier legt al zijn medewerkers en onderaannemers die met cliëntgegevens werken een geheimhoudingsplicht op die minstens zo ver gaat als het beroepsgeheim.',
   'Leverancier laat dit op verzoek zien met getekende verklaringen.'],
  'Hulpverleners hebben een wettelijk beroepsgeheim. Dat moet doorwerken naar de ICT-leverancier en andere ondersteuners.',
  'Burgerlijk Wetboek art. 7:457; Wetboek van Strafrecht art. 272', 'gevonden', ['soc-wmo', 'soc-jeugd', 'soc-beschermd', 'soc-jgz', 'soc-ggd', 'soc-veilig-thuis', 'soc-schuld', 'soc-clientondersteuning'])
X('soc-istandaarden', 'Berichtenverkeer volgens iStandaarden', [1, 2, 3, 4],
  ['Leverancier gebruikt voor het berichtenverkeer met {{opdrachtgever}} de geldende iStandaarden (iWmo, iJw) in de door {{opdrachtgever}} aangegeven versie.',
   'Leverancier past binnen [INVULLEN: aantal] maanden een nieuwe versie van de standaard toe.'],
  'Gemeenten en aanbieders wisselen declaraties en toewijzingen uit via vaste berichtstandaarden. Zonder standaard is controle op rechtmatigheid niet mogelijk.',
  'iStandaarden Wmo en Jeugd (Informatieberaad Zorg); Wmo 2015 hoofdstuk 5', 'afgeleid', ['soc-wmo', 'soc-jeugd', 'soc-beschermd', 'soc-hulpmiddelen', 'soc-wmo-vervoer'])
X('soc-rechtmatigheid', 'Controle op rechtmatigheid en materiële controle', [1, 2, 3, 4],
  ['{{opdrachtgever}} mag achteraf controleren of de geleverde zorg of hulp past bij de toewijzing, ook met inzage in dossiers door een gerechtigde controleur.',
   'Bij onrechtmatige declaraties betaalt Leverancier het bedrag terug en vergoedt de controlekosten, naar de maatstaf van [INVULLEN: percentage].'],
  'Gemeenten moeten kunnen aantonen dat uitgaven rechtmatig zijn. Dat vraagt om recht op controle in het contract.',
  'Wmo 2015 art. 6.1 (toezicht); Gemeentewet art. 213 (controle)', 'afgeleid', ['soc-wmo', 'soc-jeugd', 'soc-beschermd', 'soc-hulpmiddelen', 'soc-reintegratie'])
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
  ['Leverancier werkt mee aan overstap naar een andere aanbieder of eigen beheer en voert die uit binnen de wettelijke maximale termijn.',
   'Leverancier rekent voor het overstappen geen kosten die hoger zijn dan de werkelijke kosten, en vanaf 12 januari 2027 geen overstapkosten.',
   'Leverancier levert gegevens en digitale activa in een gangbaar, machineleesbaar formaat.'],
  'Lock-in is het grootste risico bij clouddiensten. Het Europese recht geeft klanten een recht om over te stappen. Het contract moet dit uitwerken.',
  'Data Act, Verordening (EU) 2023/2854 art. 23 t/m 25 en 29', 'gevonden', ['ict-saas', 'ict-iaas', 'ict-m365', 'ict-datacenter', 'ict-bi', 'ict-zaak', 'ict-dms', 'ict-ai'])
X('ict-subverwerkers', 'Subverwerkers en wijzigingen', [1, 2, 3, 4],
  ['Leverancier meldt elke nieuwe subverwerker vooraf, ten minste [INVULLEN: aantal] dagen voor ingang.',
   '{{opdrachtgever}} kan bezwaar maken en de overeenkomst opzeggen als het bezwaar niet wordt weggenomen.',
   'Leverancier legt subverwerkers dezelfde verplichtingen op als in de verwerkersovereenkomst.'],
  'Clouddiensten werken met ketens van onderaannemers. De AVG vraagt toestemming voor elke wijziging in die keten.',
  'AVG art. 28 lid 2 en 4', 'gevonden', ['ict-saas', 'ict-iaas', 'ict-m365', 'ict-contact', 'ict-bi', 'ict-ai', 'ict-soc', 'inh-salaris'])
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
  ['Leverancier gebruikt prompts, uitvoer en gegevens van {{opdrachtgever}} niet om eigen of andermans modellen te trainen, te verbeteren of te evalueren.',
   'Leverancier bewaart prompts en uitvoer niet langer dan [INVULLEN: aantal] dagen en verwijdert ze daarna aantoonbaar.'],
  'Zonder deze afspraak mag een leverancier gegevens soms hergebruiken. Voor overheidsgegevens is dat onacceptabel.',
  'AVG art. 5 lid 1 onder b en 28 lid 3 onder a', 'afgeleid', ['ict-ai', 'ict-saas', 'ict-m365'])
X('ict-escrow', 'Broncode-escrow en continuïteit', [2, 3, 4],
  ['Leverancier stort de broncode en documentatie bij een onafhankelijke escrow-agent en houdt die actueel bij elke nieuwe versie.',
   'Bij faillissement, beëindiging van de dienst of niet-nakoming mag {{opdrachtgever}} de broncode gebruiken om de dienst voort te zetten.'],
  'Als de leverancier wegvalt, moet de dienst door kunnen. Den Haag stelt hiervoor continuïteitsmaatregelen verplicht.',
  'Den Haag conceptovereenkomst e-depot art. 16 (continuïteitsmaatregelen); Burgerlijk Wetboek art. 6:248', 'gevonden', ['ict-maatwerk', 'ict-beheer', 'ict-burgerzaken', 'ict-dms', 'ict-zaak', 'ict-integratie'])
X('ict-open-standaarden', 'Open standaarden', ALLE,
  ['Leverancier ondersteunt de open standaarden van de pas-toe-of-leg-uit-lijst die voor deze dienst gelden en legt af te wijken uit.',
   'Koppelvlakken zijn gedocumenteerd en zonder extra licentiekosten te gebruiken.'],
  'Open standaarden voorkomen dat gegevens vastzitten in één product. Voor Nederlandse overheden geldt een pas-toe-of-leg-uit-regel.',
  'Forum Standaardisatie, pas-toe-of-leg-uit-lijst; Aanbestedingswet 2012 art. 2.76 (technische specificaties)', 'afgeleid', ['ict-saas', 'ict-zaak', 'ict-dms', 'ict-integratie', 'ict-web', 'ict-gis', 'ict-bi'])
X('ict-toegankelijkheid', 'Digitale toegankelijkheid', ALLE,
  ['De dienst voldoet aan EN 301 549 (WCAG 2.1 niveau AA of hoger) voor zover de dienst voor burgers of medewerkers bestemd is.',
   'Leverancier levert een toegankelijkheidsverklaring en herstelt gebreken binnen [INVULLEN: aantal] dagen.'],
  'Overheidswebsites en -apps moeten toegankelijk zijn voor mensen met een beperking. Dit is een wettelijke plicht voor de opdrachtgever.',
  'Besluit digitale toegankelijkheid overheid art. 2; Richtlijn (EU) 2016/2102', 'gevonden', ['ict-web', 'ict-saas', 'ict-zaak', 'ict-contact', 'ict-burgerzaken'])
X('ict-pentest-kader', 'Spelregels voor penetratietests', [1, 2, 3, 4],
  ['Leverancier voert alleen tests uit binnen een schriftelijk afgesproken scope en periode en met toestemming van {{opdrachtgever}}.',
   'Leverancier meldt gevonden kwetsbaarheden direct en deelt ze niet met anderen. Alle verzamelde gegevens worden na afronding vernietigd.',
   'Medewerkers hebben een geheimhoudingsverklaring en waar nodig een VOG.'],
  'Een pentest geeft toegang tot gevoelige systemen. Duidelijke grenzen beschermen tegen schade en strafbaar handelen.',
  'Wetboek van Strafrecht art. 138ab (computervredebreuk); NIS2-richtlijn art. 21 lid 2 onder f', 'afgeleid', ['ict-pentest', 'ict-soc'])
X('ict-soc-meldplicht', 'Melden van incidenten en datalekken', [1, 2, 3, 4],
  ['Leverancier meldt een beveiligingsincident met gevolgen voor de dienst of de gegevens binnen 24 uur na ontdekking aan {{opdrachtgever}}.',
   'Leverancier levert alle gegevens die nodig zijn voor de melding aan de toezichthouder binnen 72 uur.'],
  'De opdrachtgever heeft zelf een meldplicht en kan alleen melden als de leverancier tijdig informatie geeft.',
  'AVG art. 33 lid 2; NIS2-richtlijn art. 23', 'gevonden', ['ict-soc', 'ict-saas', 'ict-iaas', 'ict-m365', 'ict-datacenter', 'ict-werkplek', 'ict-iam', 'ws-scada', 'rijk-rws-ot'])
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
  ['Leverancier levert beveiligingsupdates gedurende de hele levensduur van de dienst en meldt kwetsbaarheden met een ernstige score binnen [INVULLEN: aantal] dagen met een oplossing.',
   'Leverancier laat op verzoek een lijst van gebruikte componenten (SBOM) zien.'],
  'Een kwetsbaar onderdeel in de keten treft alle klanten. Een lijst van componenten maakt snelle beoordeling mogelijk.',
  'NIS2-richtlijn art. 21 lid 2 onder d en e (toeleveringsketen, kwetsbaarheden)', 'afgeleid', ['ict-maatwerk', 'ict-beheer', 'ict-werkplek', 'ict-iot', 'ict-saas'])

# Archief, Woo, publiek
X('arch-bewaren-vernietigen', 'Bewaren, vernietigen en overbrengen van archiefbescheiden', ALLE,
  ['Leverancier bewaart archiefbescheiden volgens de selectielijst van {{opdrachtgever}} en vernietigt ze alleen op schriftelijke opdracht.',
   'Leverancier kan bescheiden op verzoek in een duurzaam formaat overbrengen naar de archiefbewaarplaats.'],
  'Een overheid moet haar archief goed, geordend en toegankelijk bewaren, ook als het in de cloud staat.',
  'Archiefwet 1995 art. 3 en 12', 'gevonden', ['ict-dms', 'ict-zaak', 'ict-saas', 'fac-print', 'ict-m365', 'rijk-kamerstukken'])
X('woo-publicatie', 'Ondersteuning van actieve en passieve openbaarmaking', ALLE,
  ['Leverancier ondersteunt zoeken, selecteren en exporteren van documenten voor Woo-verzoeken en voor actieve openbaarmaking.',
   'Het systeem legt metadata vast zodat documenten met de wettelijke uitzonderingen te lakken zijn.'],
  'Overheden moeten besluiten en documenten openbaar maken. Het systeem moet dat in redelijke tijd mogelijk maken.',
  'Wet open overheid art. 2.1, 3.1 en 5.1', 'gevonden', ['ict-dms', 'ict-zaak', 'ict-m365', 'inh-juridisch', 'ict-ai'])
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
  ['Leverancier gebruikt het BSN alleen voor taken waarvoor een wettelijke grondslag bestaat en slaat het niet op in logbestanden of foutmeldingen.',
   'Leverancier voorkomt dat het BSN buiten de EER wordt verwerkt.'],
  'Het BSN is een sleutel tot veel dossiers. Misbruik of lekken heeft grote gevolgen voor mensen.',
  'Wet algemene bepalingen burgerservicenummer art. 10; UAVG art. 46', 'gevonden', ['ict-burgerzaken', 'ict-iam', 'soc-reintegratie', 'rijk-logius', 'rijk-onderwijs', 'inh-salaris', 'soc-kinderopvang'])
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
  ['Leverancier bewaart beelden niet langer dan de termijn in het besluit van de gemeenteraad en vernietigt ze daarna aantoonbaar.',
   'Leverancier geeft alleen toegang aan personen die {{opdrachtgever}} heeft aangewezen en logt elke raadpleging.',
   'Bij verzoek om inzage door een betrokkene werkt Leverancier mee binnen de wettelijke termijn.'],
  'Een gemeente mag alleen camera\'s inzetten met een raadsbesluit. Het contract moet de grenzen daarvan overnemen.',
  'Gemeentewet art. 151c; AVG art. 15 en 17', 'gevonden', ['vei-camera', 'fac-beveiliging', 'fys-parkeren', 'vei-anpr'])
X('boa-bevoegdheden', 'Bevoegdheden en verantwoording BOA-uitrusting', [3, 4],
  ['Leverancier levert alleen apparatuur en software voor opsporingsambtenaren die zijn aangewezen of beëdigd.',
   'Opnamen van bodycams worden versleuteld opgeslagen en alleen op last van {{opdrachtgever}} bekeken.'],
  'Een BOA mag alleen binnen zijn aanwijzing optreden. Bodycams leveren zeer gevoelige beelden op.',
  'Wetboek van Strafvordering art. 142; AVG art. 9 en 10', 'afgeleid', ['vei-boa', 'fys-parkeren'])
X('politiegegevens-verwerker', 'Verwerking van politiegegevens', [3, 4],
  ['Leverancier verwerkt politiegegevens alleen voor het doel waarvoor ze zijn verstrekt en alleen op schriftelijke instructie.',
   'Medewerkers met toegang hebben een screening of VOG die past bij de gevoeligheid.'],
  'Politiegegevens vallen niet onder de AVG maar onder een eigen, strengere wet.',
  'Wet politiegegevens art. 3 en 14', 'afgeleid', ['vei-persoonsgericht', 'rijk-justitie', 'vei-crisis', 'vei-boa'])
X('bibob-geheimhouding', 'Vertrouwelijk omgaan met Bibob-adviezen', [3, 4],
  ['Leverancier gebruikt gegevens uit Bibob-onderzoeken alleen voor de taak waarvoor ze zijn verstrekt.',
   'Leverancier verstrekt ze niet aan derden en bewaart ze apart van andere dossiers.'],
  'Bibob-adviezen bevatten gegevens over mensen en bedrijven die niet openbaar mogen worden.',
  'Wet Bibob art. 3 en 8', 'afgeleid', ['vei-bibob', 'fys-vergunningen', 'vei-evenementen'])
X('crisis-24-7', 'Bereikbaarheid en beschikbaarheid in crisis', [2, 3, 4],
  ['Leverancier is 24 uur per dag en 7 dagen per week bereikbaar en reageert op een storing binnen [INVULLEN: minuten].',
   'Leverancier houdt een noodplan en oefent dat jaarlijks samen met {{opdrachtgever}}.'],
  'In een crisis moeten systemen werken en mensen te bereiken zijn. Veiligheidsregio\'s zijn hiervoor verantwoordelijk.',
  'Wet veiligheidsregio\'s hoofdstuk 3 (rampenbestrijding en crisisbeheersing); Cyberbeveiligingswet (in werking 15 augustus 2026, vervangt de Wbni)', 'afgeleid', ['vei-crisis', 'vei-brandweer', 'soc-ggd', 'ws-scada', 'ws-keringen'])

# Rijk
X('rijk-vir-bi', 'Gerubriceerde informatie en screening', [4],
  ['Leverancier verwerkt gerubriceerde informatie alleen volgens het VIR-BI en alleen op systemen die daarvoor zijn goedgekeurd.',
   'Medewerkers die toegang hebben, hebben een verklaring van geen bezwaar en een geldige machtiging.',
   'Leverancier meldt elk vermoeden van schending direct aan de beveiligingsautoriteit van {{opdrachtgever}}.'],
  'Staatsgeheimen vragen om eigen regels. Geen enkele commerciële clouddienst voldoet zomaar.',
  'Voorschrift Informatiebeveiliging Rijksdienst Bijzondere Informatie 2013; Wet veiligheidsonderzoeken art. 3', 'afgeleid', ['rijk-gerubriceerd', 'rijk-defensie', 'rijk-inlichtingen', 'rijk-diplomatie', 'rijk-kamerstukken'])
X('rijk-wiv', 'Geheimhouding rond inlichtingen- en veiligheidsdiensten', [4],
  ['Leverancier heeft geen toegang tot operationele gegevens van de diensten behalve voor zover een bevoegde functionaris dat schriftelijk toestaat.',
   'Leverancier verricht beheer vanuit Nederland met medewerkers met Nederlandse of EU-nationaliteit.'],
  'De wet geeft diensten strenge eisen aan het verwerken van gegevens. Buitenlandse zeggenschap over de keten is onaanvaardbaar.',
  'Wet op de inlichtingen- en veiligheidsdiensten 2017 art. 23 en 24; Wet veiligheidsonderzoeken art. 3', 'afgeleid', ['rijk-inlichtingen', 'rijk-defensie'])
X('diplomatiek-onschendbaar', 'Onschendbaarheid van diplomatieke berichten', [4],
  ['Leverancier behandelt diplomatieke berichten als onschendbaar en opent, kopieert of analyseert ze niet.',
   'De versleutelingssleutels voor dit berichtenverkeer staan uitsluitend onder beheer van {{opdrachtgever}}.'],
  'Het internationaal recht beschermt officiële diplomatieke correspondentie. Een leverancier mag ze niet inzien.',
  'Verdrag van Wenen inzake diplomatiek verkeer (1961) art. 27 lid 2', 'gevonden', ['rijk-diplomatie'])
X('rijk-exportcontrole', 'Exportcontrole en sancties', [2, 3, 4],
  ['Leverancier controleert dat gegevens en technologie niet in strijd met exportcontrole of sancties worden doorgegeven of toegankelijk gemaakt.',
   'Leverancier meldt een mogelijke overtreding direct aan {{opdrachtgever}}.'],
  'Gegevens over strategische goederen vallen onder het exportregime. Een leverancier met niet-EU-toegang kan die regels doorbreken.',
  'Verordening (EU) 2021/821 art. 3 en 4; Sanctiewet 1977 art. 2', 'afgeleid', ['rijk-douane', 'rijk-defensie'])
X('rijk-geheimhouding-belasting', 'Geheimhouding belastinggegevens', [3, 4],
  ['Leverancier houdt alle gegevens van belastingplichtigen geheim, ook na afloop van de overeenkomst.',
   'Leverancier legt toegang vast per persoon en laat {{opdrachtgever}} de logging inzien.'],
  'Wie bij de uitvoering van belastingwetten gegevens ontvangt, is wettelijk tot geheimhouding verplicht.',
  'Algemene wet inzake rijksbelastingen art. 67', 'gevonden', ['rijk-belasting', 'inh-salaris', 'ws-belasting'])
X('suwinet-toegang', 'Toegang tot Suwinet en gegevens van uitvoeringsorganisaties', [3, 4],
  ['Leverancier gebruikt Suwinet alleen binnen de machtiging van {{opdrachtgever}}.',
   'Leverancier controleert periodiek of toegangsrechten nog nodig zijn en meldt misbruik direct.'],
  'Suwinet geeft toegang tot grote hoeveelheden uitkeringsgegevens. Misbruik door medewerkers is een bekend risico.',
  'Wet structuur uitvoeringsorganisatie werk en inkomen art. 62', 'afgeleid', ['rijk-uitkeringen', 'soc-reintegratie', 'soc-fraude', 'ict-integratie'])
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
  ['Leverancier gebruikt kentekens alleen voor het vaststellen van parkeerrecht en bewaart niet-geverifieerde passages niet langer dan [INVULLEN: uren].',
   'Leverancier deelt kentekengegevens niet voor andere doelen.'],
  'Kentekens zijn persoonsgegevens. Dataminimalisatie is verplicht.',
  'Gemeentewet art. 225; AVG art. 5 lid 1 onder c en e', 'afgeleid', ['fys-parkeren', 'vei-anpr', 'fys-verkeer'])
X('beveiliging-vog', 'Verklaring omtrent het gedrag voor beveiligings- en schoonmaakpersoneel', [1, 2, 3],
  ['Medewerkers die zelfstandig in gebouwen werken, hebben een geldige VOG voor de functie, niet ouder dan [INVULLEN: aantal] maanden.',
   'Leverancier vervangt een medewerker zonder VOG binnen 2 werkdagen.'],
  'Personeel met toegang tot panden en sleutels vormt een risico. De VOG is het standaardmiddel.',
  'Wet justitiële en strafvorderlijke gegevens art. 28; Wet particuliere beveiligingsorganisaties en recherchebureaus art. 3', 'afgeleid', ['fac-beveiliging', 'fac-schoonmaak', 'inh-ict', 'soc-kinderopvang'])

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
  ['Leverancier geeft de accountant van {{opdrachtgever}} inzage in administratie, processen en logbestanden voor zover relevant voor de jaarrekening.',
   'Leverancier overlegt een assurancerapport (type II) als dat is afgesproken.'],
  'Gemeenten en provincies moeten een accountantsverklaring bij de jaarrekening hebben. Uitbesteding mag dit niet bemoeilijken.',
  'Gemeentewet art. 213 en 213a; Provinciewet art. 217', 'afgeleid', ['inh-accountant', 'inh-salaris', 'ict-saas', 'ws-belasting'])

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
  ['Besturingssystemen van kunstwerken en zuiveringen staan gescheiden van kantoorautomatisering en zijn alleen op afstand te benaderen via goedgekeurde, versleutelde verbindingen.',
   'Leverancier laat elke wijziging in de besturing testen en goedkeuren voordat zij live gaat.',
   'Leverancier beheert de systemen alleen vanuit de EU met medewerkers die zijn gescreend.'],
  'Een aanval op sluizen, gemalen of zuiveringen kan fysieke schade en overstromingen veroorzaken. Waterbeheerders zijn vitale aanbieders.',
  'Cyberbeveiligingswet (in werking 15 augustus 2026, vervangt de Wbni; artikelnummer niet gecontroleerd); NIS2-richtlijn art. 21', 'gevonden', ['ws-scada', 'ws-zuivering', 'ws-keringen', 'rijk-rws-ot', 'ws-peilbeheer'])
X('ws-waterkering-gegevens', 'Gegevens over primaire waterkeringen', [3, 4],
  ['Leverancier verwerkt ontwerp-, toets- en meetgegevens van waterkeringen alleen binnen de EU en deelt ze niet met derden zonder toestemming.',
   'Leverancier bewaart de gegevens zolang de kering bestaat en levert ze bij einde in een open formaat.'],
  'Gegevens over zwakke plekken in de waterkering zijn gevoelig voor de nationale veiligheid.',
  'Waterwet hoofdstuk 2 en 5; Waterschapswet art. 1', 'afgeleid', ['ws-keringen', 'rijk-rws-ot', 'prov-wegen'])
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

# koppel extra-ids terug aan de soorten
_S = {t['id']: t for t in TENDERSOORTEN}
assert len(_S) == len(TENDERSOORTEN), 'dubbele tendersoort-id'
assert len({x['id'] for x in EXTRA}) == len(EXTRA), 'dubbele extra-id'
for _x in EXTRA:
    for _t in _x['alsTender']:
        _S[_t]['extra'].append(_x['id'])
