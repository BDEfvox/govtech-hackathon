#!/usr/bin/env python3
"""Genereert regels.json (alle 107 tendersoorten). Draai: python3 bouw_regels.py

Trefwoord-notatie (in 'tw' en 'uit', komma-gescheiden):
  stam        woordbegin-match ('schoonmaak' vindt 'schoonmaakdiensten')
  stam$       exacte woordeinde ('ai$' vindt alleen het woord 'ai')
  ~stam       overal in het woord ('~schoonmaak' vindt ook 'glasschoonmaak')
  stam?       zwak trefwoord (halve weging; voor algemene woorden)
Tekst wordt vooraf kleingemaakt, zonder accenten, leestekens -> spatie.
"""
import json, os

WS = ("waterschap|hoogheemraadschap|wetterskip|waterboard|water board|waternet|unie van waterschappen|"
      "aa en maas|rijn en ijssel|brabantse delta|zuiderzeeland|scheldestromen|hunze en aa|vechtstromen|"
      "schieland|delfland|rijnland|amstel gooi|drents overijsselse delta|noorderzijlvest|rivierenland|"
      "vallei en veluwe|hollandse delta|stichtse rijnlanden|de dommel|vallei en eem|limburg water|waterschappen")
PROV = "provincie|provinciaal|provinciale"
MIN = "ministerie|rijksdienst|rijksoverheid|rijks"

R = {}
def r(id, prio, cpv, tw, a="", uit=None, org=None):
    gated = id.startswith(("rijk-", "prov-", "ws-"))
    if gated and org is None:
        org, a = a, ""
    if uit is None:
        uit = a
    org = org or ""
    sp = lambda s: [x.strip() for x in s.split(",") if x.strip()]
    R[id] = dict(cpv_prefixen=sp(cpv), trefwoorden=sp(tw),
                 organisatie_patronen=[org] if org else [],
                 uitsluit_trefwoorden=sp(uit), prioriteit=prio,
                 organisatie_vereist=gated)

# ---------------- ICT ----------------
r("ict-saas", 3, "48,7226,72261,72262,72267,72268",
  "saas$,software as a service,software-as-a-service,softwarelicent,licentie,cloudapplicatie,cloudoplossing,applicatie als dienst,software?,applicatie?,webapplicatie")
r("ict-iaas", 4, "7241,72415,72416,7231,72317,72514",
  "iaas$,paas$,cloud,cloudhosting,hosting,azure,aws$,amazon web,google cloud,virtuele server,cloudplatform,cloudinfrastructuur,cloudopslag,kubernetes,hybride cloud,private cloud,sovereign cloud")
r("ict-m365", 4, "4831",
  "microsoft 365,microsoft365,office 365,office365,m365,o365,sharepoint,exchange online,microsoft teams,ms teams,google workspace,kantoorautomatisering,samenwerkingsplatform,microsoft licent,microsoft,enterprise agreement,mailomgeving,digitale werkplek")
r("ict-zaak", 4, "",
  "zaaksysteem,zaakgericht,zaakafhandel,workflow,case management,casemanagement,vergunningensysteem,bpmn,low-code,low code,lowcode,e-formulieren,digitale formulieren,klantportaal,procesautomatisering?")
r("ict-dms", 4, "4831,79995,79999",
  "e-depot,edepot,digitaal archief,documentmanagement,document management,documentbeheer,dms$,archivering,archiefbeheer,informatiebeheer,digitale archivering,archiefsysteem,archiefstukken,e-archief,informatiehuishouding,digitalisering archie,scanning archie")
r("ict-burgerzaken", 5, "",
  "burgerzaken,brp$,basisregistratie personen,burgerlijke stand,gba$,burgerzakensysteem,bevolkingsregister,persoonsregistratie,verkiezingssoftware,verkiezingen?")
r("ict-bi", 4, "4861,72316,72320,72322,72314",
  "business intelligence,bi$,bi-platform,data-analyse,data analyse,dataanalyse,dataplatform,datawarehouse,data warehouse,data lake,datalake,dashboard,dashboards,datagedreven,analytics,power bi,powerbi,tableau,datamanagement,data management,datastrategie,datavisualisatie,stuurinformatie,managementinformatie,datagovernance,data governance,datacatalogus")
r("ict-iam", 4, "48730,48732,48731",
  "iam$,identiteitsbeheer,identiteits- en toegangsbeheer,identity,toegangsbeheer,single sign-on,sso$,authenticatie,mfa$,multi-factor,multifactor,2fa$,wachtwoordbeheer,privileged access,pam$,active directory,entra,keycloak,autorisatiebeheer,gebruikersbeheer,accountbeheer",
  "gebouw,fysieke,parkeer")
r("ict-soc", 4, "7221273",
  "soc$,security operations,logmonitoring,log monitoring,siem$,security monitoring,cyberbewaking,incident response,managed detection,mdr$,xdr$,edr$,cybersecurity,cyber security,cyberveiligheid,informatiebeveiliging,informatieveiligheid,csirt,firewall,endpoint security,antivirus,zero trust,ddos,vulnerability management,security as a service,threat intelligence")
r("ict-pentest", 5, "72810,72820",
  "pentest,penetratietest,penetration test,security audit,beveiligingsaudit,beveiligingstest,kwetsbaarhei,vulnerability scan,red team,redteam,ethical hack,security assessment,phishingtest,phishingsimulatie,bug bounty,ict-audit,ict audit,it-audit,it audit,iso 27001,nen 7510,bio-toets,digid assessment,digid-assessment")
r("ict-integratie", 4, "",
  "esb$,api-gateway,api gateway,api-management,integratieplatform,koppelvlak,koppelvlakken,koppeling,koppelingen,middleware,gegevensuitwisseling,datauitwisseling,ipaas,service bus,servicebus,integratielaag,uitwisselingsplatform,api$,apis$,webservices,mulesoft,message broker,kafka,digikoppeling,common ground,systeemintegratie,applicatie-integratie")
r("ict-ai", 5, "",
  "ai$,ai-,kunstmatige intelligentie,artificial intelligence,generatieve,taalmodel,llm$,machine learning,chatbot,chatbots,copilot,gpt$,chatgpt,spraakherkenning,ai-toepassing,algoritme,algoritmes,transcriptie,virtuele assistent,voicebot,beeldherkenning,computer vision,deep learning,genai")
r("ict-werkplek", 4, "302,3225,5032",
  "werkplek,werkplekken,werkplekbeheer,laptop,laptops,eindgebruikers,chromebook,tablet,tablets,smartphone,smartphones,thin client,desktops,beeldscherm,beeldschermen,mobiele apparatuur,mobiele telefoon,mobiele telefoons,device as a service,daas$,hardware,ict-hardware,computerapparatuur,notebooks,dockingstation,headset,headsets,intune,mobile device management,mdm$,ipad,ipads,iphone,refurbished",
  "kantoormeubil,inrichting,meubil")
r("ict-contact", 4, "79511,79512,6421,32552",
  "telefonie,contactcentrum,callcenter,call center,call-center,klantcontact,voip$,telefooncentrale,telefoniecentrale,ivr$,omnichannel,contact center,cloudtelefonie,mobiele telefonie,vaste telefonie,klantcontactcentrum,kcc$,webchat,unified communications,ucaas,ccaas,sms-dienst,sms-diensten,telecom,telecommunicatie,mobiel abonnement,mobiele abonnementen,simkaart,sim-kaarten")
r("ict-web", 4, "72413,72414,72415",
  "website,websites,intranet,cms$,contentbeheer,content management,webdesign,webontwikkeling,websitebouw,webportaal,websiteontwikkeling,webbeheer,gemeentewebsite,webplatform,drupal,wordpress,typo3,sitecore,umbraco,digitoegankelijk,webshop,microsite,dxp$,headless cms")
r("ict-maatwerk", 4, "7221,72212,72211",
  "maatwerksoftware,maatwerk software,softwareontwikkeling,software-ontwikkeling,applicatieontwikkeling,software ontwikkel,agile ontwikkel,app-ontwikkeling,appontwikkeling,mobiele app,apps$,maatwerk applicat,custom software,scrum,ontwikkelteam,softwarebouw,applicatiebouw,software development,developer,developers,devops,ontwikkelen van software,ontwikkeling van software,ontwikkeling van een applicat,applicatielandschap,proof of concept,prototype")
r("ict-beheer", 3, "72267,7225,72253,72254,7251,50312",
  "applicatiebeheer,applicatieonderhoud,softwareonderhoud,softwarebeheer,functioneel beheer,technisch beheer,onderhoud applicat,beheer applicat,ict-beheer,ict beheer,servicedesk,service desk,helpdesk,ict-dienstverlening,ict dienstverlening,managed services,managed service,softwaresupport,software support,support en onderhoud,onderhoud en support,ict-ondersteuning,ict-support,systeembeheer,infrastructuurbeheer,serverbeheer,databasebeheer,itil,itsm,ict-diensten,ict-infrastructuur,hosting en beheer,onderhoud en beheer software")
r("ict-datacenter", 5, "",
  "datacenter,data center,datacentrum,datacenters,colocatie,co-locatie,colocation,rekencentrum,serverruimte,serverhousing,datacenterdiensten,uitwijklocatie,uitwijkvoorziening")
r("ict-netwerk", 4, "727,324,6421,45314",
  "netwerk,netwerken,wan$,connectiviteit,glasvezel,wifi,wi-fi,sd-wan,sdwan,internetverbinding,internetverbindingen,datacommunicatie,switches,routers,netwerkbeheer,netwerkdiensten,netwerkinfrastructuur,netwerkapparatuur,draadloos netwerk,vpn$,huurlijnen,backbone,load balancer,dns$,netwerkmonitoring,bekabeling,datakabel,breedband,internettoegang,5g$,lorawan?")
r("ict-gis", 4, "71354,71355,71351,38221",
  "gis$,geo-informatie,geoinformatie,kaartviewer,geografisch informatiesysteem,geografische informatiesystemen,geodata,kaartlagen,bag$,bgt$,brk$,luchtfoto,luchtfotos,3d-model,geoportaal,geoplatform,arcgis,esri,qgis,geoserver,kaartapplicatie,landmeetkundig,landmeten,inmeten,laserscan,lidar,puntenwolk,dronebeelden,remote sensing,satellietdata,satellietbeelden,ahn$,pdok",
  "rioolinspectie,riolering")
r("ict-iot", 4, "35125",
  "iot$,internet of things,sensor,sensoren,smart city,smartcity,sensornetwerk,slimme sensoren,slimme stad,iot-platform,iot-netwerk,living lab,crowd monitoring,crowdmanagement,bezoekersstromen,passantentelling,wifi-tracking,wifi tracking,slimme afvalcontainers,vulgraadmeting,gebouwbeheersysteem,gebouwautomatisering,gbs$")
r("ict-tenderplatform", 5, "",
  "tenderplatform,aanbestedingsplatform,contractmanagement,contractbeheer,inkoopsysteem,e-procurement,eprocurement,aanbestedingssoftware,e-tendering,contractregister,leveranciersmanagement,inkoopplatform,aanbestedingssysteem,inkoopapplicatie,contractmanagementsysteem,leveranciersbeheer,spendanalyse,clm$,e-sourcing,inkoopportaal,tendermanagement,contract lifecycle")

# ---------------- Sociaal domein en zorg ----------------
r("soc-wmo", 5, "98513,85312,8532",
  "wmo,wmo-,huishoudelijke hulp,huishoudelijke ondersteuning,huishoudelijke zorg,hulp bij het huishouden,hulp bij huishouden,hbh$,begeleiding,dagbesteding,maatwerkvoorziening,maatwerkvoorzieningen,ondersteuning thuis,persoonlijke verzorging,maatschappelijke ondersteuning,individuele begeleiding,groepsbegeleiding,respijtzorg,logeeropvang,beschermd thuis,ambulante ondersteuning,thuisbegeleiding,woonbegeleiding,sociaal domein,zorgaanbieders,zorginkoop,pgb-beheer,trekkingsrechten,maatschappelijk werk,welzijnswerk,sociaal werk,ouderenzorg,zorg in natura",
  "vervoer,hulpmiddel,software,ict")
r("soc-jeugd", 5, "853113,85312120",
  "jeugdhulp,jeugdzorg,pleegzorg,jeugd-ggz,jeugd ggz,jeugdbescherming,jeugdreclassering,residentiele jeugd,gezinshuis,gezinshuizen,jeugdigen,ambulante jeugd,jeugdwet,jeugd-,specialistische jeugdhulp,gezinsbegeleiding,gezinshulp,opvoedhulp,opvoedondersteuning,gesloten jeugdhulp,pleegouders,jeugdteam,jeugdteams,jeugdbeschermer,hulp aan jeugdigen,jeugd en gezin,jeugd- en gezins",
  "vervoer,jgz,gezondheidszorg,software,ict")
r("soc-beschermd", 5, "85311",
  "beschermd wonen,maatschappelijke opvang,vrouwenopvang,daklozen,dakloze,thuisloze,thuislozen,begeleid wonen,housing first,24-uurs opvang,nachtopvang,dak- en thuisloos,daklozenopvang,thuislozenopvang,inloopvoorziening,straathoekwerk,zwerfjongeren,mo/bw,beschermde woonvorm,beschermde woonvormen,woonvoorziening ggz,verslavingszorg,ambulante ggz,maatschappelijk opvang,opvang slachtoffers huiselijk",
  "asielzoekers,vluchtelingen,ontheemden,oekraine,kinderopvang,buitenschoolse,gastouder")
r("soc-schuld", 5, "853123,66171",
  "schuldhulp,schuldhulpverlening,schuldsanering,budgetbeheer,financiele hulpverlening,minnelijk,beschermingsbewind,armoedebestrijding,schuldenproblematiek,vroegsignalering,financiele zelfredzaamheid,budgetcoach,budgetcoaching,inkomensbeheer,bewindvoering,bewindvoerders,wsnp$,kredietbank,sociale kredietverlening,schuldregeling,schuldenaanpak,schuldhulpmaatje,schuldhulpmaatjes,minimabeleid,armoedebeleid")
r("soc-reintegratie", 5, "7961,79610,79611,80531",
  "re-integratie,reintegratie,participatiewet,arbeidsparticipatie,werkgeversdienstverlening,jobcoach,jobcoaching,werkfit,trajecten werk,arbeidsfit,werkzoekenden,uitkeringsgerechtigden,loonwaarde,sw-bedrijf,sociale werkvoorziening,naar werk,loonkostensubsidie,werkgeversservicepunt,werkbedrijf,arbeidsbemiddeling,sollicitatietraining,werkervaringsplaats,leerwerktraject,beschut werk,arbeidsmatige dagbesteding,garantiebanen,banenafspraak,doelgroepregister,wsw$,wajong,arbeidsbeperking,afstand tot de arbeidsmarkt,sociale activering,participatiebedrijf,werkcoach,arbeidscoach,loopbaanadvies,omscholing,jobhunter,matching,werk en inkomen,werk- en inkomen")
r("soc-inburgering", 5, "8058,80570",
  "inburgering,inburgeringsonderwijs,taalonderwijs,nt2$,nt2-,maatschappelijke begeleiding,taalcursus,participatieverklaring,statushouders,b1-,taallessen,z-route,onderwijsroute,brugfunctionaris,inburgeraars,inburgeringsplichtigen,taalaanbieder,taalaanbieders,taaltraject,taaltrajecten,taalcoach,taalmaatjes,taalhuis,laaggeletterdheid,nederlands als tweede taal,nederlandse taal,taalschool,taalopleiding,knm$,ona$,inburgeringsexamen,inburgeringstraject,gezinsmigranten,nieuwkomers,nieuwkomersonderwijs",
  "software,ict,huisvesting,noodopvang,opvang")
r("soc-leerlingenvervoer", 6, "6013,6012,6014,6017,60112",
  "leerlingenvervoer,schoolvervoer,taxivervoer leerlingen,vervoer van leerlingen,vervoer leerlingen,vervoer naar school,aangepast vervoer leerlingen,so-vervoer,vso-vervoer,schooltaxi,schoolbus,schoolbussen,onderwijsvervoer,leerlingenvervoerder,leerlingenvervoerders,kindervervoer")
r("soc-wmo-vervoer", 6, "6013,6012,6014,6017,60112",
  "wmo-vervoer,wmo vervoer,collectief vraagafhankelijk,vraagafhankelijk vervoer,regiotaxi,taxibus,valys,doelgroepenvervoer,sociaal vervoer,collectief vervoer,wmo-taxi,wmo taxi,taxivervoer,taxidiensten,personenvervoer,zittend ziekenvervoer,rolstoelvervoer,rolstoeltaxi,buurtbus,belbus,deeltaxi,vervoersvoorziening,vervoersvoorzieningen,mobiliteitscentrale,vervoerscentrale",
  "leerlingen,school,scholieren")
r("soc-veilig-thuis", 6, "",
  "veilig thuis,huiselijk geweld,kindermishandeling,advies- en meldpunt,amhk$,ahk$,meldpunt huiselijk,meldcode,seksueel geweld,eergerelateerd geweld,ouderenmishandeling,partnergeweld,geweld in afhankelijkheidsrelaties,advies en meldpunt")
r("soc-jgz", 6, "8514,851",
  "jeugdgezondheidszorg,jgz$,jgz-,consultatiebureau,consultatiebureaus,0-4 jaar,0 tot 4 jaar,vaccinatie jeugd,preventieve gezondheidszorg jeugd,rijksvaccinatieprogramma,rvp$,jeugdarts,jeugdartsen,jeugdverpleegkundige,jeugdverpleegkundigen,jeugdgezondheid,schoolarts,schoolartsen,schoolverpleegkundige,schoolgezondheidszorg,hielprik,gehoorscreening,logopedische screening,kraamzorg,verloskunde,prenatale zorg",
  "vervoer,kinderopvang,software,ict")
r("soc-ggd", 6, "8514,8510,85147",
  "ggd,ggd-,infectieziekte,infectieziekten,infectieziektebestrijding,publieke gezondheid,tuberculose,gezondheidsdienst,seksuele gezondheid,gezondheidsbevordering,covid,corona,bco$,medische milieukunde,lijkschouw,lijkschouwing,forensische geneeskunde,vaccinatiecampagne,vaccinatiestraat,vaccinatielocatie,gezondheidsmonitor,gezondheidsonderzoek,prikacties,hygienezorg,volksgezondheid,gezondheidsbeleid",
  "jeugdgezondheid,jgz,software,ict", org="ggd|gezondheidsdienst|veiligheids- en gezondheidsregio")
r("soc-hulpmiddelen", 5, "33193,33196,42416,45313",
  "hulpmiddel,hulpmiddelen,woningaanpassing,woningaanpassingen,woonvoorzieningen,woonvoorziening,rolstoel,rolstoelen,scootmobiel,scootmobielen,traplift,trapliften,woonruimteaanpassing,hulpmiddelenzorg,aanpassing woning,woonaanpassing,woonaanpassingen,badkameraanpassing,tillift,tilliften,plafondlift,rollator,rollators,loophulpmiddelen,aangepaste fiets,aangepaste fietsen,driewielfiets,verpleegbed,verpleegbedden,zorgbed,antidecubitusmatras,wmo-hulpmiddelen,wmo-voorzieningen,wmo-woningaanpassingen,hulpmiddelenverstrekking,hulpmiddelendienst",
  "software,ict")
r("soc-fraude", 6, "7972",
  "fraudeonderzoek,handhaving sociaal domein,datagestuurd,fraude,rechtmatigheidsonderzoek,controle uitkering,sociale recherche,sociaal recherche,bijstandsfraude,fraudebestrijding,risicosignalering,huisbezoeken,rechtmatigheidscontrole,fraudepreventie,fraudeteam,fraudeaanpak,fraude-aanpak,fraudesignalering,fraudedetectie,bijstandsonderzoek,uitkeringsfraude,zorgfraude,pgb-fraude,rechtmatigheid?,handhaving?",
  "software,ict,brandweer")
r("soc-clientondersteuning", 6, "853123",
  "clientondersteuning,onafhankelijke ondersteuning,mantelzorg,mantelzorgondersteuning,ondersteuning client,clientenraad,onafhankelijke clientondersteuning,clientondersteuner,clientondersteuners,cliëntondersteuning,informatie en advies,clientenparticipatie,belangenbehartiging clienten,wmo-adviesraad,adviesraad sociaal domein,adviesraad sociaal")
r("soc-kinderopvang", 6, "8531211,8011",
  "kinderopvang,toezicht kinderopvang,gastouder,gastouderopvang,peuteropvang,landelijk register kinderopvang,lrk$,buitenschoolse opvang,bso$,kinderdagverblijf,kinderdagverblijven,peuterspeelzaal,peuterspeelzalen,kindercentrum,kindercentra,kinderopvangtoeslag,inspectie kinderopvang,gastouderbureau,gastouderbureaus,toezichthouder kinderopvang,toezichthouders kinderopvang",
  org="ggd|gezondheidsdienst")

# ---------------- Fysiek domein en bouw ----------------
r("fys-bouw", 2, "4521,4540,4531,4532,4533,4534,4543,4544,4545,4526,4541,4542,45262,45261",
  "nieuwbouw,verbouw,verbouwing,renovatie,bouwkundig,bouwkundige,utiliteitsbouw,schoolgebouw,schoolgebouwen,gymzaal,sporthal,zwembad,uav 2012,uav$,aannemer,dakrenovatie,dakbedekking,kozijnen,sloop,kantoorverbouwing,bouwproject,bouwwerkzaamheden,woningbouw,schoolbouw,onderwijshuisvesting,integraal kindcentrum,ikc$,sportaccommodatie,gemeentehuis,stadhuis,brandweerkazerne,dorpshuis,buurthuis,restauratie,schilderwerk,tijdelijke huisvesting,modulaire bouw,asbestsanering?",
  "schoonmaak,beveiliging,catering,software,glasbewassing,riool,riolering")
r("fys-gww", 4, "4523,45233,45221,4522,45247,4511,45111,45246",
  "grondwerk,grondwerken,wegenbouw,asfalt,herinrichting,reconstructie,wegreconstructie,bruggen,viaduct,tunnel,fietspad,fietspaden,fietsbrug,rotonde,kademuur,kademuren,bestrating,herstraten,gww$,uav-gc,uav gc,civieltechnisch,civiele,baggeren,baggerwerk,damwand,wegwerkzaamheden,wegverbreding,woonrijp maken,bouwrijp maken,duiker,oeverbescherming,beschoeiing,kunstwerken?,infrastructuur?",
  "ict,software,schoonmaak")
r("fys-onderhoud-openbare-ruimte", 4, "9061,9062,906,3492,50230,4523314",
  "beheer en onderhoud openbare ruimte,onderhoud openbare ruimte,beheer openbare ruimte,openbare ruimte,buitenruimte,straatreiniging,straatvegen,zwerfafval,wegonderhoud,wegbeheer,kleinschalig onderhoud,gladheidbestrijding,gladheidsbestrijding,strooidiensten,speeltoestellen,speelplekken,straatmeubilair,onkruidbeheer,wijkbeheer,bermbeheer,veegwerkzaamheden,sneeuwruiming,beheer wegen,klein onderhoud",
  "ict,software,schoonmaak,gebouw")
r("fys-afval", 5, "905,9051,90511,90512,90513,90514,9052,9053,3492848,3414451",
  "afval,afvalinzameling,afvalverwerking,huisvuil,ondergrondse containers,gft$,gft-,restafval,oud papier,glasbak,gescheiden inzamelen,afvalscheiding,bedrijfsafval,afvalstoffen,afvaldienst,afvalbeheer,afvalcontainers,milieustraat,milieustraten,brengstation,minicontainers,kliko,textielinzameling,inzamelmiddelen,inzamelvoertuigen,diftar,afvalbrengstation,nascheiding,vergistingsinstallatie,kringloop?,recycling?",
  "ict,software,afvalwater,rioolwater")
r("fys-riolering", 5, "9040,9041,9047,452324,45232,45231300",
  "riolering,rioolbeheer,riool,rioolrelining,rioolgemaal,rioolgemalen,waterhuishouding,hemelwater,klimaatadaptatie,afvalwaterketen,drainage,stedelijk water,relining,rioolinspectie,afkoppelen,waterberging,wateroverlast,rioolvervanging,persleiding,persleidingen,vgrp$,gemeentelijk rioleringsplan,rioolcamera,rioolreiniging,rioolonderhoud,rioolrenovatie,kolkenreiniging,kolken,wadi,infiltratievoorziening,regenwater",
  "ict,software")
r("fys-energie", 5, "093,0933,09323,0931,0932,653,654,71314,713142,713143,4526121",
  "energietransitie,warmtenet,warmtenetten,warmtepomp,warmtepompen,zonnepanelen,zonne-energie,zonnepark,windenergie,windpark,laadpalen,laadpaal,laadinfrastructuur,isolatie,verduurzaming,energiebesparing,aardgasvrij,duurzame energie,energiecoach,warmtevisie,energieloket,energielabel,pv-installatie,energieopslag,laadinfra,restwarmte,geothermie,aardwarmte,biomassa,waterstof,energiecooperatie,energieadvies,energiemonitoring,energiecontract,energie-inkoop,stroomlevering,gaslevering,groene stroom,energieleverancier,energie?,duurzaam?",
  "ict,software")
r("fys-vastgoed", 3, "507,5071,5072,5075,79993,7033,50700,70330",
  "vastgoed,gebouwonderhoud,technisch beheer gebouwen,facility management,facilitair management,vastgoedbeheer,planmatig onderhoud,onderhoud gebouwen,installatieonderhoud,klimaatinstallatie,klimaatinstallaties,liften,liftonderhoud,brandmeldinstallatie,brandmeldinstallaties,legionella,meerjarenonderhoud,mjop$,gebouwbeheer,bouwkundig onderhoud,schilderwerk onderhoud,hvac$,e-installaties,werktuigbouwkundig,elektrotechnisch,installatietechniek,nen 2767,nen 3140,vastgoedportefeuille,facility services,huisvesting?,onderhoud?",
  "software,ict,wegen,openbare ruimte")
r("fys-ontwerp", 3, "71,712,7122,7124,7131,7132,71321,7133,714,715,7152,7153,7154,716,71541",
  "architect,architecten,architectenselectie,ontwerp,ontwerpteam,ingenieursdiensten,ingenieursbureau,ingenieursbureaus,stedenbouw,stedenbouwkundig,landschapsarchitect,directievoering,bouwmanagement,constructeur,haalbaarheidsstudie,bouwkundig advies,technisch adviseur,omgevingsmanagement,engineering,toezicht bouw,bouwtoezicht?,projectmanagement bouw,raamovereenkomst ingenieurs,civieltechnisch ontwerp,wegontwerp,verkeerskundig ontwerp,adviesdiensten bouw,bouwadvies",
  "software,ict,grafisch,communicatie,website")
r("fys-verlichting", 6, "349285,3152,31527,453161,50232100,31520",
  "openbare verlichting,straatverlichting,led-verlichting,lichtmasten,lichtmast,verlichtingsarmaturen,armaturen,lichtplan,verlichtingsbeheer,led-armatuur,ov-verlichting,lichtpunt,lichtpunten,verlichting,sfeerverlichting,lantaarnpaal,lantaarnpalen,led-ombouw,ledombouw",
  "ict,software")
r("fys-groen", 6, "773,7731,77311,77312,77313,77314,77315,7734,77341,77342,03451,451127,7723,772",
  "groenbeheer,groenonderhoud,groenvoorziening,bomen,boomonderhoud,snoeien,bosbeheer,maaien,bomenonderzoek,plantsoen,plantsoenen,beplanting,hovenier,hoveniers,boomverzorging,groenaanleg,onkruidbeheer?,gazon,sportvelden,sportveldenonderhoud,kunstgras?,boomkwekerij,bomenbeheer,bomeninventarisatie,boomveiligheid,vellen van bomen,rooien,groenrenovatie,groeninrichting,hovenierswerk,beplantingsplan,parken,parkonderhoud,begraafplaatsonderhoud,begraafplaats?",
  "software,ict")
r("fys-bodemsanering", 6, "9073,90732,90722,9065,4526266,71351,90740,90720",
  "bodemonderzoek,bodemsanering,grondwatersanering,verontreiniging,asbestsanering,asbestinventarisatie,asbest,saneren,sanering,nazorg bodem,verontreinigde grond,bodemverontreiniging,milieukundig,pfas,bodembeheer,grondbank,tanksanering,bodemkwaliteit,grondwaterverontreiniging,milieukundig bodemonderzoek,historisch bodemonderzoek,verkennend bodemonderzoek,nader bodemonderzoek,asbestonderzoek,asbestverwijdering,grondreiniging,grondverzet?,bodem?",
  "software,ict")
r("fys-verkeer", 5, "34996,3492,34923,3499,453162,502322,713112,71311200,71311210",
  "verkeersmanagement,verkeersregelinstallatie,verkeersregelinstallaties,verkeerslichten,vri$,vri's,verkeersregel,dynamisch verkeersmanagement,verkeersmaatregelen,verkeersborden,bebording,verkeerssignalering,verkeersonderzoek,verkeerskundig,matrixborden,verkeerstellingen,verkeersveiligheid,wegmarkering,bewegwijzering,verkeerscentrale,slimme verkeerslichten,verkeersmodel,verkeerssimulatie,verkeerstelling,verkeerscirculatieplan,verkeersplan,verkeersbesluiten,verkeersbesluit,verkeersregelsysteem,verkeersregelsystemen,verkeerstechnisch,verkeerstechniek,verkeerssystemen",
  "software,ict")
r("fys-vergunningen", 4, "71631,71632,75112",
  "omgevingsdienst,vergunningverlening,toezicht en handhaving,omgevingsvergunning,omgevingsvergunningen,bouwtoezicht,vth$,vth-,handhaving omgevingsrecht,bouw- en woningtoezicht,milieutoezicht,omgevingswet,plantoetsing,welstand,bouwplantoetsing,externe capaciteit vergunning,uitbesteding vergunning,vergunningverlener,vergunningverleners,toezichthouder,toezichthouders,omgevingsrecht,wabo$,bouwvergunning,bouwvergunningen,kapvergunning,sloopvergunning,milieuvergunning,omgevingsloket?,vergunningen?,toezicht?,handhaving?",
  "software,ict,sociaal,kinderopvang,evenementen,horeca,parkeer", org="omgevingsdienst|regionale uitvoeringsdienst|\\brud\\b|vth")
r("fys-parkeren", 6, "98351,98351100",
  "parkeren,parkeerbeheer,parkeerhandhaving,parkeervergunning,parkeervergunningen,parkeerautomaat,parkeerautomaten,parkeergarage,parkeergarages,scanauto,scanvoertuig,scanvoertuigen,parkeerbelasting,betaald parkeren,parkeerapp,fietsenstalling,fietsenstallingen,fietsparkeren,parkeerexploitatie,parkeerbeleid,parkeerbeheersysteem,parkeersysteem,parkeersystemen,parkeerverwijssysteem,parkeertarieven,parkeerzones,parkeerdruk,parkeeronderzoek,parkeerplaatsen,parkeerterrein,parkeerterreinen,parkeervoorziening,parkeervoorzieningen,mobiliteit parkeren,parkeermeters",
  "software?")
r("fys-woz", 6, "",
  "woz,woz-,woz$,taxatie,taxaties,waarderingskamer,onroerende zaakbelasting,gemeentelijke belastingen,belastingaanslagen,heffing en invordering,taxateur,taxateurs,ozb$,vastgoedtaxatie,belastingsamenwerking,waardering onroerende zaken,objectafbakening,belastingen?",
  "", org="belasting|sabewa|cocensus|gbltn|bghu|svhw")

# ---------------- Facilitair ----------------
r("fac-schoonmaak", 6, "9091,90911,909112,909113,90919,909,9092,3983",
  "~schoonmaak,glazenwassen,glasbewassing,gebouwreiniging,reinigingsdiensten gebouw,kantoorreiniging,schoonmaakdiensten,sanitair,desinfectie,schoonhouden,vloeronderhoud,tapijtreiniging,raamreiniging,hygiene,schoonmaakmiddelen,sanitaire,afvalbakken legen",
  "straat,riool,riolering,kolken,wegen")
r("fac-catering", 6, "555,5552,5551,553,158,1586",
  "~catering,bedrijfsrestaurant,lunch,maaltijden,bedrijfsrestauratie,broodjes,koffie,koffieautomaten,vending,maaltijdvoorziening,voedingsmiddelen,restauratieve,horeca?,koffiemachine,cateraar,maaltijdservice,dranken,bedrijfsrestauratie,personeelsrestaurant,kantine,kantinebeheer,automatenservice,versproducten,levensmiddelen,warme maaltijden",
  "vergunning,toezicht,handhaving,evenementenvergunning")
r("fac-beveiliging", 6, "7971,79711,79713,79714,79715,3512,35120",
  "bewaking,beveiliging,receptie,toegangscontrole,beveiligingsdiensten,objectbeveiliging,portier,receptiediensten,alarmopvolging,alarmcentrale,beveiligingsbeambte,beveiligingsmedewerker,gebouwbeveiliging,toegangssysteem,inbraakbeveiliging,bewakingsdiensten,mobiele surveillance,surveillance,beveiligingsbedrijf,beveiligingsorganisatie,gastheer,gastvrouw,gastheerschap,receptiebalie,beveiligingssystemen,inbraakdetectie,brandmeld,camerabeveiliging,toegangspoortjes,toegangspassen",
  "ict,informatie,cyber,netwerk,software,data,privacy")
r("fac-inrichting", 6, "391,3911,3912,3913,3915,3916,3919,3019,30192",
  "meubilair,kantoormeubilair,inrichting,bureaustoelen,bureaustoel,bureaus,werkplekinrichting,kantoorinrichting,vergadertafel,vergadertafels,kasten,interieur,interieurinrichting,vloerbedekking,gordijnen,zonwering,stoffering,kantoorartikelen,kantoorbenodigdheden,schoolmeubilair,stoelen,tafels,zit-sta,zit-/sta,sta-bureaus,verhuizing,verhuisdiensten,archiefkasten,lockers",
  "ict,laptop,software,hardware")
r("fac-print", 5, "3012,302321,7952,799991,641,6411,6412,5031,30121",
  "printen,printers,multifunctionals,multifunctional,scannen,scandiensten,postverwerking,kopieermachines,kopieerapparatuur,printdiensten,managed print,mps$,documentverwerking,postkamer,poststukken,postbezorging,frankeermachine,frankeren,postdiensten,koeriersdiensten,pakketdiensten,post- en koerier,postvervoer,printoplossing,printoplossingen,printomgeving,printbeheer,digitaliseren documenten,scanbureau,digitaliseringsdiensten,postbodes,postale,post$,postproces,hybride post,printstraat",
  "boek,brochure")
r("fac-wagenpark", 5, "3411,34110,34114,3413,34136,34144,341449,3435,501,5011,66114,0913",
  "wagenpark,leasing,lease-auto,autoleasing,voertuigen,personenauto,personenauto's,elektrische voertuigen,bedrijfswagens,dienstauto,dienstauto's,vlootbeheer,brandstofpassen,tankpas,tankpassen,mobiliteitsdiensten,deelauto,deelauto's,fietsleasing,bedrijfsfiets,bestelauto,bestelwagens,autobanden,banden,onderhoud voertuigen,voertuigonderhoud,schadeherstel,zero-emissie voertuigen,elektrische auto's,elektrische bestelwagens,leaseauto,leaseauto's,auto's,voertuig,mobiliteitsbudget,mobiliteitsplan,autoverhuur,autohuur,huurauto,huurauto's,vervoermiddelen,voertuigaanschaf,aanschaf voertuigen,autovoorraad,carsharing,mobiliteitsvoorziening",
  "leerlingen,taxi,wmo,brandweer,vuilnis,renovatie")
r("fac-drukwerk", 5, "798,7981,7982,79821,79822,7934,79341,79342,793414,79416,794162,79961,7997,92111,22,224",
  "drukwerk,communicatie,campagne,communicatieadvies,persvoorlichting,communicatiebureau,mediabureau,mediaplanning,reclame,campagnes,voorlichtingscampagne,videoproductie,fotografie,grafisch ontwerp,vormgeving,publicaties,brochures,huisstijl,social media,communicatiediensten,filmproductie,animatie,tekstschrijver,nieuwsbrief,magazine,huis-aan-huisblad,gemeentepagina,gemeentepagina's,communicatiemiddelen,promotiemateriaal,relatiegeschenken,bedrijfskleding,give-aways,marketing,promotie,communicatieondersteuning,woordvoering,persbureau,perswerk,advertentie,advertenties,advertising,mediacampagne,mediacampagnes,audiovisueel,videoproducties,video's,drone-opnames,persfotografie",
  "software,ict,website,cms")
r("fac-opleiding", 5, "805,8051,8052,8053,8055,8056,8057,80533,80511,80521,80522",
  "opleiding,opleidingen,training,trainingen,cursus,cursussen,leergang,masterclass,e-learning,elearning,leeromgeving,lms$,coaching,workshop,workshops,scholing,vakbekwaamheid,bhv$,bedrijfshulpverlening,leiderschapsprogramma,opleidingsaanbod,opleidingsinstituut,persoonlijke ontwikkeling,ontwikkelprogramma,incompany,in-company,teambuilding,opleidingsbudget,studiebudget,leerplatform,leerportaal,opleidingsportaal,leermanagementsysteem,opleidingsmanagement,vakopleiding,vakopleidingen,trainingsbureau,trainingsbureaus,opleidingsbureau,opleidingsbureaus,opleidingsmarkt,opleidingsmarkten",
  "inburgering,taal,jeugd,rijopleiding?,ict,software")
r("fac-reizen", 4, "635,6351,63512,63513,6352,7995,79952,79951,5511,5512,6041",
  "dienstreizen,evenementen,reisbureau,reisbureaudiensten,vliegtickets,hotelovernachtingen,congres,congressen,evenement,conferentie,conferenties,symposium,reisarrangement,beurs,events,zakelijke reizen,reisbemiddeling,verblijfskosten,vergaderlocatie,vergaderlocaties,vergaderfaciliteiten,personeelsuitje,evenementenorganisatie,evenementenbureau,hotel,hotels,locatiehuur,reizen,reisdiensten,reisorganisatie,reisadvies,reiskosten,reisbeleid,reisbeheer,reisadministratie,reisadministratiesysteem,reisportaal,reisboeking,reisboekingen,boekingssysteem,boekingssystemen,ticketing,ticketverkoop,festival,festivals,festivalorganisatie",
  "vergunning,toezicht,handhaving,software,ict")

# ---------------- Inhuur en advies ----------------
r("inh-interim", 4, "7962,79621,79600,79611,79635,79414",
  "interim,zzp,zzp'er,zzp-ers,zelfstandigen,interimmanagers,interim-professional,interim professional,freelance,raamovereenkomst inhuur,externe inhuur,flexibele schil,flexpool,professionals,dynamisch aankoopsysteem inhuur,tijdelijke inhuur,opdrachtbemiddeling,interimmanagement,interimopdrachten,interimdiensten,interimbureau,interimbureaus,interim-opdrachten,interimprofessionals,interim-professionals,zzp-professionals,zzp-opdrachten,zzp-inhuur,inhuur zzp,inhuur derden,inhuur van derden,inhuur externen,inhuur externe,externe medewerkers,externe professionals,externe expertise,extern personeel,externe capaciteit,capaciteitsinhuur,capaciteit,inhuurdesk,inhuurplatform,inhuurportaal,inhuurorganisatie,inhuurorganisaties",
  "ict,software")
r("inh-detachering", 4, "7962,79621,79622,79623,79624,79625,79635,79600",
  "detachering,detacheren,uitzend,uitzendkrachten,uitzendbureau,uitzendbureaus,payroll,payrolling,personeel uitlenen,uitzendwerk,tijdelijke medewerkers,flexibele arbeid,flexibele medewerkers,inlenen,werving en selectie,arbeidsbemiddeling,recruitment,wervingsbureau,werving,wervingsdiensten,wervingscampagne,wervingscampagnes,vacatures,vacaturebank,vacaturebanken,vacaturesite,vacaturesites,vacatureplaatsing,personeelsadvertenties,personeelsadvertentie,arbeidsmarktcommunicatie,arbeidsmarktcampagne,arbeidsmarktcampagnes,employer branding,werkgeversmerk,werkgeversmerkimago,werkgeversimago,uitzendbranche,uitzendkracht,uitzenden,uitzending,uitzendingen,uitzendorganisatie,uitzendorganisaties,uitzendondernemingen,uitzendonderneming,uitzendovereenkomst,uitzendovereenkomsten,uitzendkantoor,uitzendkantoren,uitzendpool,uitzendpools",
  "ict,software,communicatie")
r("inh-ict", 3, "72600,7261,72611,72200,7222,72221,72222,72223,72224,72227,72228,7259,72591",
  "ict-inhuur,inhuur ict,ict-professionals,programmeurs,ontwikkelaars,testers,architecten ict,ict-specialisten,it-professionals,it-specialisten,ict-detachering,ict detachering,ict-expertise,scrum master,devops engineer,software engineer,data engineers,data scientist,business analist,informatieanalist,informatiearchitect,ict-capaciteit,it-inhuur,ict-diensten raamovereenkomst,applicatiebouwer,testmanager,ict-consultants,it-consultants,ict-consultancy,it-consultancy,ict-adviseurs,ict-adviseur,ict-advies,it-advies,informatiseringsadvies,informatiemanagement,informatiemanager,ict-projectleider,ict-projectleiders,ict-projectmanagement,ict-programmamanagement,ict-architectuur,enterprise architect,enterprise architectuur,solution architect,security architect,security specialist,security specialisten,security consultants,security consultancy,ict-security,ict-beveiligingsspecialist,ict-beveiligingsspecialisten,ict-beveiligingsadviseur,ict-beveiligingsadviseurs,ciso-diensten,ciso as a service,ciso-ondersteuning,ciso-inhuur,ict-inhuurdesk,ict-inhuurplatform,ict-inhuurportaal,ict-inhuurorganisatie,ict-inhuurorganisaties,ict-expertisecentrum,ict-expertisecentra,ict-kenniscentrum,ict-kenniscentra,ict-kennisplatform,ict-kennisplatforms",
  "")
r("inh-advies", 1, "794,7941,79411,79412,79413,79415,79418,7942,732,7322",
  "organisatieadvies,managementadvies,adviesdiensten,consultancy,advies?,strategie?,organisatieontwikkeling,adviseur?,bedrijfsvoering,procesadvies,verandermanagement,organisatiekundig,bestuurlijk advies,adviesbureau,raamovereenkomst advies,coaching bestuur,implementatieadvies,beleidsadvies,transitieadvies,organisatieonderzoek,strategisch advies,advieswerkzaamheden,adviesopdracht,adviesopdrachten,adviestraject,adviestrajecten,adviesdienst,adviesdiensten,adviesraamovereenkomst,ondersteuning?",
  "")
r("inh-juridisch", 5, "791,7911,79111,79112,7912,7913,7914",
  "juridisch,juridische,advocaat,advocaten,advocatenkantoor,advocatenkantoren,rechtsbijstand,procesvertegenwoordiging,juridische dienstverlening,juridisch advies,aanbestedingsrecht,bestuursrecht,jurist,juristen,notaris,notariele,arbitrage,bezwaarschriftenadvisering,bezwaarschriftencommissie,onafhankelijk voorzitter,juridische bijstand,procesbijstand,rechtsbescherming,rechtsgeleerd,mediation,mediator,mediators,geschillenbeslechting,geschillen,geschillenregeling,klachtenregeling,juridisch advies bestuur,juridische expertise,juridische ondersteuning,juridische capaciteit,jurist inhuur,inhuur juristen",
  "software,ict")
r("inh-accountant", 5, "792,7921,79211,79212,792121,792123,7922,66171",
  "accountant,accountants,accountantscontrole,accountantsdiensten,accountantsdienstverlening,jaarrekening,controleverklaring,financiele audit,auditdienst,audit,audits,rechtmatigheidscontrole,controle jaarrekening,assurance,interne audit,auditor,auditors,financieel advies,fiscaal advies,belastingadvies,btw-advies,controlerend accountant,accountantskantoor,accountantskantoren,accountantsprotocol,accountantsverklaring,jaarrekeningcontrole,jaarrekeningcontroles,jaarverslag,jaarverslagen,financiele controle,financiele controles,financiele verantwoording,financiele verantwoordingen,financieel beheer,financieel beheer ondersteuning,financiele administratie,financiele administraties,financiele dienstverlening,financiele diensten,financieel management,financieel beleid",
  "ict-audit,it-audit,security,beveiliging,software")
r("inh-onderzoek", 4, "73,731,7311,73111,7321,7322,793,7931,79311,79315,7932",
  "onderzoek,onderzoeken,evaluatie,evaluaties,beleidsonderzoek,monitor,effectonderzoek,evaluatieonderzoek,tevredenheidsonderzoek,enquete,enquetes,onderzoeksbureau,beleidsadvies,literatuuronderzoek,representatief onderzoek,gebruikersonderzoek,marktonderzoek,burgerpeiling,burgerpanel,peiling,onderzoeksinstituut,wetenschappelijk,kwalitatief onderzoek,kwantitatief onderzoek,bevolkingsonderzoek,beleidsevaluatie,haalbaarheidsonderzoek,rekenkamer,quickscan,kennisinstelling,verkenning,onderzoeksopdracht,onderzoeksprogramma,onderzoeksprogramma's,onderzoeksvoorstel,onderzoeksvoorstellen,onderzoeksvraag,onderzoeksvragen,onderzoeksplan,onderzoeksplannen,onderzoeksrapport,onderzoeksrapporten,onderzoeksresultaten,onderzoeksresultaat,onderzoeksbureaus,onderzoekers,onderzoeker,onderzoekspanel,onderzoekspanels,onderzoeksinstituten,onderzoeksinstelling,onderzoeksinstellingen,onderzoeksgroep,onderzoeksgroepen,onderzoekscentrum,onderzoekscentra,onderzoekspartner,onderzoekspartners,onderzoekspartijen,onderzoekspartij",
  "bodem,asbest,verkeers,software,ict,sanering,riool,inspectie,keuring")
r("inh-salaris", 5, "79631,7963,85147",
  "salarisadministratie,personeelsadministratie,salarisverwerking,hrm-systeem,hr-systeem,hr-dienstverlening,hrm$,loonadministratie,verzuimbegeleiding,verzuim,arbodienst,arbodienstverlening,bedrijfsarts,loonverwerking,pensioenadministratie,p&o,hr-software,hr-diensten,hr-services,hr-shared service,hr-pakket,hr-applicatie,salarispakket,salarissoftware,payrollsoftware,personeelssysteem,personeelsinformatiesysteem,arbeidsvoorwaarden,pensioen,pensioenfonds,pensioenuitvoerder,pensioenuitvoering,pensioenregeling,pensioenregelingen,pensioenbeheer,pensioenadvies,pensioenadviseur,pensioenadviseurs,pensioenadvieswerkzaamheden,pensioenadviesopdracht,pensioenadviesopdrachten,pensioenadviestraject,pensioenadviestrajecten,pensioenadvies diensten",
  "software?")
r("inh-projectbureau", 4, "79421,7942,71541,72224",
  "projectbureau,programmamanagement,projectmanagement,programmabureau,pmo$,projectleider,projectleiding,programmaleider,projectbegeleiding,programmasturing,projectondersteuning,projectmanagers,programmamanager,projectsecretaris,gatekeeper,prince2,bureau projecten,ondersteuning programma,programmaorganisatie,projectcontrol,projectcontroller,projectcontrollers,projectadministratie,projectadministrateur,projectadministrateurs,projectcoordinator,projectcoordinatoren,projectcoördinator,projectcoördinatoren,programmacoordinator,programmacoordinatoren,programmasecretaris,programmasecretarissen,programmaondersteuning,programmasturing,programmabeheersing,programmabeheer,programmaregie,projectregie,regisseur,regisseurs,projectdirecteur,projectdirecteuren,programmadirecteur,programmadirecteuren,projectsturing,projectbeheersing,projectbeheer,projectorganisatie,projectorganisaties,projectmatig,projectmatige,projectmatig werken,projectmatig werken ondersteuning",
  "bouw,software,ict")

# ---------------- Veiligheid en handhaving ----------------
r("vei-camera", 5, "3223,32234,32235,351253,35125,3512",
  "camera,cameratoezicht,cctv$,camerasysteem,camerasystemen,bewakingscamera,bewakingscamera's,camera's,videobewaking,beeldbewaking,cameranetwerk,cameranetwerken,videotoezicht,slimme camera,slimme camera's,cameratoezichtsysteem,cameratoezichtsystemen,cameratoezichtnetwerk,cameratoezicht openbare ruimte,cameratoezicht in de openbare ruimte,camerabewaking,camerabewakingssysteem,camerabewakingssystemen,cameraobservatie,cameraobservatiesysteem,cameraobservatiesystemen,cameraobservatiecentrum,cameraobservatiecentra,cameraobservatiecentrale,cameraobservatiecentrales,cameracentrale,cameracentrales,cameraruimte,cameraruimtes,cameraruimten,camerabeelden,camerabeeld,camerabeeldanalyse,camerabeeldanalyses,beeldanalyse,beeldanalyses,beeldverwerking,beeldverwerkingen,beeldverwerkingssysteem,beeldverwerkingssystemen,beeldverwerkingssoftware,beeldverwerkingsapplicatie,beeldverwerkingsapplicaties",
  "bodycam,anpr,kenteken,software?")
r("vei-boa", 5, "358,35810,18222,18110,1813,18143",
  "boa$,boa's,buitengewoon opsporingsambtenaar,buitengewone opsporingsambtenaren,bodycam,bodycams,bonnenboekje,handhavingssysteem,handhavingssoftware,handhaversuitrusting,uitrusting handhavers,dienstkleding handhavers,handboeien,pepperspray,boa-uitrusting,handheld handhaving,handhaving?",
  "parkeer")
r("vei-crisis", 5, "7525,75251,75252",
  "crisisbeheersing,meldkamer,meldkamersysteem,meldkamersystemen,c2000,gms$,crisiscommunicatie,rampenbestrijding,veiligheidsregio,noodcommunicatie,alarmering,sirenes,nl-alert,incidentmanagement,calamiteiten,crisisoefening,crisismanagement,crisisorganisatie,portofoon,portofoons,mcc$,openbare orde en veiligheid",
  "", org="veiligheidsregio|meldkamer")
r("vei-bibob", 6, "7972,79721",
  "bibob,bibob-,integriteitsonderzoek,integriteitsscreening,wet bibob,antecedentenonderzoek,vog$,verklaring omtrent het gedrag,ondermijning,ondermijnende criminaliteit,integriteitstoets,bibob-onderzoek,bibob-advies,bibob-screening,bibob-toetsing,screening?")
r("vei-persoonsgericht", 6, "8531,8532",
  "persoonsgerichte aanpak,zorg- en veiligheidshuis,zorg en veiligheidshuis,veiligheidshuis,casusregie,casusoverleg,personen met verward gedrag,verward gedrag,e33,casusregisseur,multiproblem,multiprobleemgezinnen,meervoudige problematiek,zorg en veiligheid,zorg- en veiligheids,veiligheidshuizen")
r("vei-anpr", 6, "",
  "anpr,kentekenherkenning,kentekencamera,kentekencamera's,kentekenregistratie,anpr-camera,number plate,kentekenplaat,kentekenscan,lpr$,kentekenplaatherkenning,milieuzone handhaving,kenteken,kentekens")
r("vei-brandweer", 6, "351,3511,35111,351112,351113,351115,35112,35113,3414421,341442,504132,75251",
  "brandweer,brandweerauto,brandweervoertuig,tankautospuit,brandweerkleding,brandweerkazerne,blusmiddelen,ademlucht,brandweermaterieel,hulpverleningsvoertuig,autoladder,redvoertuig,brandblus,blusapparaat,brandblusser,brandblussers,persluchtmaskers,ademluchtmaskers,uitrukkleding,hoogwerker,blusschuim,brandweerhelm,hulpverleningsdienst,brandbeveiliging,brandmeldinstallatie?",
  "", org="brandweer|veiligheidsregio")
r("vei-evenementen", 6, "",
  "evenementenvergunning,evenementenvergunningen,horecavergunning,drank- en horecavergunning,horecavergunningen,apv$,exploitatievergunning,alcoholwet,alcoholvergunning,evenementenloket,evenementenveiligheid,horecatoezicht,toezicht horeca,controle horeca,paracommerciele,evenementenregistratie,evenementenkalender")

# ---------------- Rijk-specifiek (alleen bij passende organisatie) ----------------
r("rijk-pdirekt", 7, "79631,7963",
  "p-direkt,pdirekt,hr-dienstverlening,salarisadministratie,salarisverwerking,personeelsadministratie,hr-systeem,hr-dienst,rijkspersoneel,personeel en organisatie,payroll?,hrm$,hr-services,loonadministratie,verzuimregistratie,verlofadministratie",
  "p-direkt|ministerie|rijks|belastingdienst|defensie|rijksoverheid")
r("rijk-reisdocumenten", 7, "",
  "reisdocument,reisdocumenten,paspoort,paspoorten,identiteitskaart,identiteitskaarten,rijbewijs,rijbewijzen,vreemdelingendocument,vreemdelingendocumenten,pasfoto,verblijfsdocument,verblijfsdocumenten,chipkaart,biometrisch,biometrie,documentproductie,persoonalisatie,personalisatie,persoonlijke identificatiemiddelen,id-documenten,identiteitsdocumenten,rijbewijsproductie,paspoortproductie",
  "rijksdienst voor identiteitsgegevens|rvig|rdw|binnenlandse zaken|ministerie|rijksoverheid|buitenlandse zaken|justitie|nederlandse? ")
r("rijk-defensie", 7, "353,354,355,356,357,7522,75221,75222",
  "defensie,krijgsmacht,militair,militaire,commandosysteem,wapensysteem,wapensystemen,c4i,tactisch,landmacht,luchtmacht,marine,munitie,missie,radar,satelliet,gevechts,operationele systemen,defensie-ict,veldtelefoon,commandovoering,cyberoperaties,bewapening,pantser,voertuigen defensie,commando,commandant",
  "defensie|krijgsmacht|dmo|commando|landmacht|luchtmacht|marine|\\bdmo\\b|dienst gebouwen")
r("rijk-gerubriceerd", 7, "",
  "gerubriceerd,gerubriceerde,vir-bi,vir bi,staatsgeheim,nationale veiligheid,crypto,cryptografie,beveiligde communicatie,geheim,tempest,rubricering,nbv$,nato,eu-restricted,gerubriceerde informatie,gerubriceerde systemen,vertrouwelijke communicatie,beveiligd netwerk,beveiligde netwerken,beveiligde werkplek,beveiligde werkplekken,departementaal vertrouwelijk,stg. geheim,stg. confidentieel,stg. zeer geheim,dep. vertrouwelijk,dep.vertrouwelijk",
  "defensie|aivd|mivd|ministerie|nctv|verbindingsbeveiliging|nlncsa|rijks|politie|justitie")
r("rijk-justitie", 7, "7523,75231,752312,7524,75241,75242",
  "justitie,gevangenis,gevangenissen,penitentiair,strafrecht,detentie,gedetineerden,reclassering,strafzaken,cjib,gerechtsdeurwaarder,politie,opsporing,elektronisch toezicht,enkelband,slachtoffer,strafvordering,executie,justitiabelen,tbs$,jeugdinrichting,arrestanten,rechtspraak,rechtbank,rechtbanken,openbaar ministerie,penitentiaire inrichting,justitiele inrichting,forensisch,forensische,sociale recherche?,gevangenisbewaking,celapparatuur,cellen,celcomplex,bajesklant,penitentiair programma,detentiecomplex,detentiecentrum,detentiecentra",
  "openbaar ministerie|\\bom\\b|dji|dienst justiti|justiti|reclassering|rechtspraak|ministerie van justitie|politie|nfi|cjib|justid|kinderbescherming|coa|gerechtshof|rechtbank")
r("rijk-belasting", 7, "7922,79221,79222,79223",
  "belastingdienst,toeslagen,toeslag,fraudesignalering,fiod,aangifte,fiscaal,fiscale,inkomstenbelasting,btw$,omzetbelasting,fsv$,belastingplicht,fiscus,kinderopvangtoeslag,huurtoeslag,zorgtoeslag,navordering,invordering,heffing,belastingaangifte,belastingopbrengst,belastingsysteem,belastingapplicatie,heffingsapplicatie,toeslagensysteem,toeslagenapplicatie,toeslagenportaal,toeslagenloket",
  "belastingdienst|toeslagen|fiod|douane|ministerie van financi|belasting")
r("rijk-uitkeringen", 7, "753,7531,75311,75313,75314,7533,7534",
  "uitkering,uitkeringen,ww-,wia,ziektewet,aow,kinderbijslag,werknemersverzekeringen,uwv,svb,suwinet,wajong,ziekmelding,arbeidsongeschikt,sociale zekerheid,sociale verzekering,nabestaanden,anw$,uitkeringsuitvoering,uitkeringssysteem,uitkeringsapplicatie,uitkeringsloket,uitkeringsportaal,werkmap,mijn uwv,werkbedrijf?,claim?",
  "uwv|svb|sociale verzekeringsbank|uitvoeringsinstituut werknemersverzekeringen|sociale zaken|szw|inspectie szw")
r("rijk-logius", 7, "",
  "digid,eherkenning,mijn overheid,mijnoverheid,berichtenbox,bsn$,burgerservicenummer,machtigen,machtigingen,digitale identiteit,logius,digikoppeling,pkioverheid,pkio,overheid.nl,digitaal stelsel,oidc,idin,irma,yivi,nlx,generieke digitale infrastructuur,gdi$,verwijsindex,digipoort,peppol,e-factureren,forum standaardisatie,standaarden?",
  "logius|ictu|binnenlandse zaken|kamer van koophandel|kvk|rijksdienst|ministerie|rijksoverheid|geonovum")
r("rijk-douane", 7, "",
  "douane,douaneaangifte,goederenstromen,containerscan,scanners,exportcontrole,dual-use,grenscontrole,accijns,tariefindeling,inklaring,transit,vracht,smokkel,douaneloket,douaneapplicatie,douanesysteem,invoeraangifte,uitvoeraangifte,invoer,uitvoer,zendingen,cargo",
  "douane|belastingdienst|ministerie van financi")
r("rijk-vreemdelingen", 7, "",
  "asiel,asielzoeker,asielzoekers,vreemdelingen,opvang asielzoekers,azc$,azc's,noodopvang,vluchteling,vluchtelingen,ind$,coa$,naturalisatie,nationaliteit,verblijfsvergunning,migratie,migranten,statushouders,terugkeer,vreemdelingenbewaring,opvanglocatie,opvanglocaties,ontheemden,oekraine,asielketen,gezinshereniging,immigratie,immigratie- en naturalisatiedienst,opvangcapaciteit,opvangvoorziening asiel,asielopvang",
  "\\bind\\b|immigratie|\\bcoa\\b|centraal orgaan opvang|vreemdelingen|dienst terugkeer|ministerie van justitie|asiel|rijks")
r("rijk-statistiek", 7, "7933,79311,79315,793",
  "microdata,statistiek,statistisch,statistische,onderzoeksdata,cbs$,wodc$,enquetes,dataverzameling,dataverwerking,panelonderzoek,dataset,datasets,survey,steekproef,tellingen,registerdata,databeheer,onderzoeksgegevens,statistiekproductie,statistiekverwerking,veldwerk,veldwerkorganisatie,enqueteurs,enquêteurs",
  "\\bcbs\\b|centraal bureau voor de statistiek|wodc|wetenschappelijk onderzoek|cpb|planbureau|\\bscp\\b|\\bpbl\\b|knmi|rivm|ministerie|rijks")
r("rijk-subsidies", 7, "",
  "subsidie,subsidies,subsidieregeling,subsidieaanvraag,subsidiesysteem,subsidiebeheer,rvo$,glb$,gemeenschappelijk landbouwbeleid,landbouwgegevens,subsidieverlening,subsidievaststelling,subsidieportaal,subsidieloket,tegemoetkoming,stimuleringsregeling,subsidie-uitvoering,subsidieuitvoering,uitvoering regeling,regelingen,regeling?",
  "\\brvo\\b|rijksdienst voor ondernemend|ministerie|dienst uitvoering onderwijs|nwo|zonmw|agentschap|rijksdienst|economische zaken|landbouw")
r("rijk-diplomatie", 7, "7521,75211,752111",
  "diplomatiek,diplomatieke,ambassade,ambassades,consulair,consulaire,postennetwerk,buitenlandse posten,buitenlandse zaken,berichtenverkeer,visum,visa$,visumverlening,vertegenwoordiging buitenland,consulaat,consulaten,diplomaten,diplomaat,expats,bz-,nederlandse vertegenwoordigingen,vertegenwoordigingen,missies,missie,embassy,embassies",
  "buitenlandse zaken|\\bbz\\b|ambassade|consulaat|nederlandse vertegenwoordiging|minbuza|diplomat")
r("rijk-inlichtingen", 7, "",
  "inlichtingen,veiligheidsdienst,aivd,mivd,nctv,dreigings,terrorisme,contraterrorisme,extremisme,veiligheidsonderzoek,inlichtingendienst,observatie,dreigingsinformatie,terrorismelijst,sigint,interceptie,wiv$,wet op de inlichtingen,veiligheidsonderzoeken,screening veiligheid,veiligheidsscreening",
  "aivd|mivd|algemene inlichtingen|militaire inlichtingen|nctv|nationaal co|binnenlandse zaken|defensie")
r("rijk-rws-ot", 6, "",
  "scada,objectbesturing,bedieningsinstallatie,besturingssysteem,besturingssystemen,procesautomatisering,industriele automatisering,operationele technologie,ot-beveiliging,ot-systemen,tunnelbesturing,brugbediening,sluisbediening,bediening en besturing,plc$,plc-,stormvloedkering,maeslant,sluizen,sluisbesturing,tunneltechnische installaties,tti$,bruginstallaties,industrial control,ics$",
  "rijkswaterstaat|\\brws\\b|infrastructuur en waterstaat|ienw|waterstaat|deltaprogramma|inspectie leefomgeving|\\bilt\\b")
r("rijk-kamerstukken", 7, "7511,75111",
  "kamerstukken,kamervragen,ministerraad,kamerbrieven,parlementair,parlement,officiele publicaties,bekendmakingen,staatscourant,koninklijk besluit,wetsvoorstel,informatievoorziening kamer,kabinet,beleidsstukken,tweede kamer,stenografie,notulen,wetgeving,regelgeving,wetgevingsproces,wetgevingsdossier,staten-generaal,eerste kamer",
  "tweede kamer|eerste kamer|staten-generaal|algemene zaken|rijksoverheid|ministerie|kabinet|raad van state|rijks")
r("rijk-rijksmail", 7, "4831",
  "rijksmail,rijks-e-mail,slm rijk,slm$,rijkswerkplek,rijksbreed,rijksbrede,rijksoverheid,microsoft 365,office 365,kantoorautomatisering,rijkscloud,werkplek rijk,rijksdienstverlening,rijks-ict,rijks ict,rijksoverheid-ict,rijksoverheid ict",
  "ministerie|rijksdienst|rijksoverheid|rijks|ictu|belastingdienst|rijkswaterstaat|defensie|politie")
r("rijk-onderwijs", 7, "",
  "studiefinanciering,diploma,diplomas,diploma's,diplomaregister,onderwijsregistratie,bron$,basisregister onderwijs,duo$,studieschuld,studentenreisproduct,ov-studentenkaart,studenten,examens,eindexamen,onderwijsdata,leerlingenregistratie,onderwijsnummer,diplomaverificatie,collegegeld,tegemoetkoming schoolkosten,dienst uitvoering onderwijs,leerplicht,studentenfinanciering,studieresultaten,onderwijsdienst",
  "\\bduo\\b|dienst uitvoering onderwijs|onderwijs, cultuur en wetenschap|\\bocw\\b|inspectie van het onderwijs|nuffic|cito|ministerie van onderwijs|ministerie van ocw")

# ---------------- Provincie en waterschap ----------------
r("prov-ov", 7, "60112,6021,34121,60200,6022,341211",
  "openbaar vervoer,ov-concessie,concessie,busconcessie,busvervoer,treinconcessie,ov-,regionaal vervoer,streekvervoer,spoorconcessie,waterstofbus,zero-emissiebus,zero emissie bus,ov-chipkaart,reisinformatie,dienstregeling,ov-bureau,trein,vervoerconcessie,bussen,elektrische bussen,regiotram,tram,metro,openbaar-vervoer,ov-concessies",
  PROV)
r("prov-wegen", 7, "4523,45221,45233,4522,50230,71311",
  "provinciale weg,provinciale wegen,provinciaal wegennet,wegonderhoud,wegbeheer,brug,bruggen,viaduct,viaducten,fietspad,fietsroute,fietssnelweg,rotonde,asfalt,kunstwerken,beweegbare brug,brugonderhoud,vaarweg,vaarwegen,herinrichting,reconstructie,verbreding,wegen,weg$,n-weg,tunnel,kruising,kruispunt,verkeersveiligheid",
  PROV)
r("prov-natuur", 7, "7723,771,77231,772,77211",
  "natuurbeheer,stikstof,stikstofmaatregelen,natura 2000,natura2000,natuurherstel,natuurnetwerk,nnn$,bosbeheer,landbouw,landbouwtransitie,extensivering,landinrichting,landschapsbeheer,weidevogel,weidevogelbescherming,faunabeheer,wildbeheer,natuurmonitoring,soortenbescherming,stikstofreductie,piekbelasters,veehouderij,uitkoop,uitkoopregeling,ecologisch,ecoloog,ecologisch onderzoek,natuurinclusief,natuurcompensatie,natuur,biodiversiteit,flora,fauna,vogel,wolf",
  PROV)
r("prov-subsidies", 7, "",
  "subsidieregeling,subsidieverlening,subsidiebeheer,subsidieportaal,subsidiesysteem,subsidieloket,subsidie-uitvoering,subsidieaanvraag,subsidies,subsidie,uitvoering subsidie,beoordeling subsidie,subsidieadministratie,beoordeling aanvragen,fonds,regeling?",
  PROV)
r("prov-omgeving", 7, "71631,90700,907",
  "omgevingsdienst,omgevingsvergunning,vergunningverlening,vergunning,omgevingswet,milieu,toezicht,handhaving,bodem,bodeminformatie,milieuvergunning,milieu-inspectie,omgevingsrecht,vth$,vth-taken,omgevingsverordening,omgevingsvisie,omgevingsprogramma,grondwateronttrekking,lozingen,ontgrondingen,ontgrondingenwet,wabo$,wet natuurbescherming,wnb$,natuurvergunning,omgevingsplan",
  PROV + "|omgevingsdienst|\\brud\\b|odzob|regionale uitvoeringsdienst")
r("prov-gis", 7, "71354,71355,71351,7135",
  "gis$,geo-informatie,geoinformatie,geodata,geografische,ruimtelijke data,kaartmateriaal,kaartviewer,luchtfoto,luchtfotos,bgt$,bag$,brk$,bro$,ahn$,brt$,pdok,topografie,topografische,ruimtelijke,3d-model,geodesie,drone,dronebeelden,remote sensing,satellietdata,satellietbeelden,kadaster,kadastrale,landmeetkundig,landmeten,inmeten,opmeten,gebiedsdata",
  PROV)
r("ws-keringen", 7, "45247,4524,45246,45240",
  "waterkering,waterkeringen,dijk,dijken,dijkversterking,dijkverbetering,dijkverzwaring,kering,keringen,primaire kering,hoogwaterbescherming,hwbp$,hoogwaterbeschermingsprogramma,kustversterking,damwand,dijkreconstructie,kadeverbetering,kadeversterking,zeedijk,rivierdijk,regionale kering,zandsuppletie,waterbouw,oeververdediging,steenbekleding,steenzetting,grondverbetering,kwelscherm,waterveiligheid",
  WS)
r("ws-zuivering", 7, "45252,9042,90421,90422",
  "rwzi,afvalwaterzuivering,zuivering,zuiveringsinstallatie,slibverwerking,slib$,slibontwatering,afvalwater,rioolwaterzuivering,effluent,biogas,nereda,procesautomatisering,slibgisting,gistingsinstallatie,zuiveringstechnisch,zuiveringsslib,afvalwaterketen,fosfaatrecycling,grondstoffenfabriek,energiefabriek,zuiveringsbeheer,waterzuiveringsinstallatie,zuiveringsinrichting,zuiveren",
  WS)
r("ws-scada", 7, "384",
  "scada,telemetrie,telemetriesysteem,procesbesturing,besturingssysteem,plc$,plc-besturing,gemaal,gemalen,gemaalbesturing,meet- en regelsystemen,meet- en regeltechniek,mrt$,waterbeheersysteem,operationele technologie,ot-systemen,afstandsbediening,industriele automatisering,dcs$,hmi$,bediening,sturing,bewaking op afstand,meetnet,meetnetten,besturing",
  WS)
r("ws-belasting", 7, "7922",
  "waterschapsbelasting,waterschapsbelastingen,heffing,heffingen,belastingen,belastingaanslagen,aanslagen,aanslag,kohier,invordering,kwijtschelding,watersysteemheffing,verontreinigingsheffing,zuiveringsheffing,wegenheffing,belastingdeurwaarder,deurwaarder,gerechtsdeurwaarders,waterschapsheffing,woz$,woz-,taxatie,belastingsamenwerking,inning,belastingopbrengst,belastingsysteem,belastingapplicatie,heffingsapplicatie,belasting- en heffings,belasting",
  WS)
r("ws-peilbeheer", 7, "384",
  "peilbeheer,peilbesluit,peilmetingen,peilopname,peilbuis,peilbuizen,grondwaterstand,grondwatermeetnet,sensoren,sensornetwerk,meetnet,slimme sensoren,regenmeters,neerslag,waterstand,waterstanden,debietmeting,debietmeter,meetinstrumenten,meetinstrument,hydrologisch,hydrologie,waterpeil,waterpeilen,peil$,stuwbeheer,slimme stuwen,watermeetnet,waterkwaliteitsmetingen,waterkwaliteit,monitoring waterkwaliteit,oppervlaktewater,grondwatermonitoring,radarmeting",
  WS)

# ======================================================================== nauwkeurigheidslaag
# 1. cpv_domein: toegestane CPV-divisies (2 cijfers) per tendersoort. Een treffer op alleen trefwoorden
#    telt alleen als de hoofd-CPV-divisie in dit domein valt (of de CPV leeg is). De divisies van de eigen
#    cpv_prefixen worden er automatisch bij gevoegd.
DOMEIN = {
 "ict-saas": "48 72 79 50", "ict-iaas": "72 48 64 79 50", "ict-m365": "48 72 79 50 30", "ict-zaak": "48 72 79",
 "ict-dms": "48 72 79 92 50", "ict-burgerzaken": "48 72 79 22", "ict-bi": "48 72 79 73", "ict-iam": "48 72 79",
 "ict-soc": "48 72 79 35", "ict-pentest": "72 79 71 73", "ict-integratie": "48 72 79", "ict-ai": "48 72 79 73",
 "ict-werkplek": "30 32 48 50 72 79 31", "ict-contact": "32 48 64 72 79 50", "ict-web": "48 72 79 22",
 "ict-maatwerk": "48 72 79", "ict-beheer": "48 50 72 79", "ict-datacenter": "30 31 32 45 50 51 72 79",
 "ict-netwerk": "32 45 50 51 64 72 79", "ict-gis": "38 48 71 72 73 79", "ict-iot": "31 32 35 38 48 50 51 71 72 79",
 "ict-tenderplatform": "48 72 79",
 "soc-wmo": "85 98 75 79", "soc-jeugd": "85 98 75 79 55 80", "soc-beschermd": "85 98 55 70 75 79",
 "soc-schuld": "66 85 75 79", "soc-reintegratie": "79 80 85 75", "soc-inburgering": "80 85 79 75",
 "soc-leerlingenvervoer": "60 63 85 75", "soc-wmo-vervoer": "60 63 85 75", "soc-veilig-thuis": "85 75 79 98",
 "soc-jgz": "85 75 79 33", "soc-ggd": "85 75 33 79 73", "soc-hulpmiddelen": "33 42 44 45 85 39 34 98",
 "soc-fraude": "79 75 72 85 73", "soc-clientondersteuning": "85 75 79 98", "soc-kinderopvang": "85 75 79 80",
 "fys-bouw": "31 39 42 43 44 45 50 51 71", "fys-gww": "14 34 43 44 45 50 71 77 90",
 "fys-onderhoud-openbare-ruimte": "03 34 43 44 45 50 77 79 90 98", "fys-afval": "34 42 44 45 50 79 90 98",
 "fys-riolering": "41 42 44 45 50 65 71 90", "fys-energie": "09 31 39 42 44 45 50 51 65 71 73 79",
 "fys-vastgoed": "31 39 42 44 45 50 51 70 71 79 90 98", "fys-ontwerp": "45 70 71 72 73 79 90",
 "fys-verlichting": "31 34 45 50 51 71", "fys-groen": "03 16 34 44 45 50 77 90 98",
 "fys-bodemsanering": "45 71 73 76 77 79 90", "fys-verkeer": "31 34 35 45 50 51 63 71 72 79",
 "fys-vergunningen": "70 71 73 75 79 90", "fys-parkeren": "30 32 34 35 45 48 50 63 72 75 79 98",
 "fys-woz": "48 66 70 71 72 75 79",
 "fac-schoonmaak": "39 50 70 79 90 98", "fac-catering": "15 39 55 79 98", "fac-beveiliging": "32 35 45 50 51 75 79 98",
 "fac-inrichting": "30 31 39 44 45 50 79 98", "fac-print": "22 30 48 50 64 72 79",
 "fac-wagenpark": "09 34 50 60 63 66 79 98", "fac-drukwerk": "18 22 39 64 72 73 79 92 98",
 "fac-opleiding": "73 79 80 85 92 98", "fac-reizen": "55 60 63 79 92 98",
 "inh-interim": "71 72 73 79 85 98", "inh-detachering": "50 71 72 79 80 85 98", "inh-ict": "71 72 79",
 "inh-advies": "70 71 72 73 75 79 80 85 98", "inh-juridisch": "66 75 79 98", "inh-accountant": "66 75 79",
 "inh-onderzoek": "71 72 73 75 79 80 85 92 98", "inh-salaris": "48 66 72 79 85",
 "inh-projectbureau": "45 71 72 73 75 79 98",
 "vei-camera": "31 32 35 45 48 50 51 72 79", "vei-boa": "18 32 34 35 39 48 72 79",
 "vei-crisis": "32 35 48 64 72 75 79 85", "vei-bibob": "72 73 75 79 98", "vei-persoonsgericht": "75 79 85 98",
 "vei-anpr": "32 34 35 45 48 72 79", "vei-brandweer": "18 34 35 42 45 50 51 75 79 98",
 "vei-evenementen": "48 72 75 79 92",
 "rijk-pdirekt": "48 72 75 79 85", "rijk-reisdocumenten": "18 22 30 35 48 72 75 79 98",
 "rijk-defensie": "18 30 31 32 34 35 38 42 43 48 50 72 75 79", "rijk-gerubriceerd": "30 32 35 48 64 72 75 79",
 "rijk-justitie": "30 32 35 48 72 75 79 85 98", "rijk-belasting": "48 66 72 75 79",
 "rijk-uitkeringen": "48 72 75 79 85", "rijk-logius": "30 32 48 64 72 75 79", "rijk-douane": "30 32 34 35 38 48 72 75 79",
 "rijk-vreemdelingen": "35 45 48 55 70 72 75 79 85 98", "rijk-statistiek": "48 72 73 75 79",
 "rijk-subsidies": "48 66 72 73 75 79", "rijk-diplomatie": "32 48 64 72 75 79", "rijk-inlichtingen": "30 32 35 48 72 75 79",
 "rijk-rws-ot": "31 32 34 38 42 45 48 50 51 71 72 79", "rijk-kamerstukken": "22 48 72 75 79 92",
 "rijk-rijksmail": "30 32 48 50 72 79", "rijk-onderwijs": "48 72 75 79 80",
 "prov-ov": "34 35 48 60 63 71 72 79", "prov-wegen": "31 34 45 50 71 77 79 90", "prov-natuur": "03 45 71 73 77 79 90 92 98",
 "prov-subsidies": "48 66 72 73 75 79 85", "prov-omgeving": "70 71 73 75 79 90 98", "prov-gis": "38 48 71 72 73 79",
 "ws-keringen": "34 43 44 45 50 71 73 77 79", "ws-zuivering": "31 38 41 42 44 45 48 50 51 65 71 72 79 90",
 "ws-scada": "31 32 38 42 45 48 50 51 71 72 79", "ws-belasting": "48 66 70 71 72 75 79",
 "ws-peilbeheer": "31 32 38 41 45 48 50 51 65 71 72 73 79",
}

# 2. Trefwoorden korter dan 5 tekens vervallen; alleen deze ondubbelzinnige afkortingen blijven, als exact woord.
ACRONIEM_OK = {"saas", "iaas", "paas", "siem", "rwzi", "anpr", "pfas", "itil", "itsm"}
# algemene woorden die zonder specifiekere context te veel valse treffers geven
SCHRAP = {
 "inrichting", "verhuizing", "isolatie", "verbreding", "hrm", "software", "applicatie", "licentie", "microsoft",
 "cloud", "hosting", "workflow", "dashboard", "dashboards", "analytics", "koppeling", "koppelingen", "koppelvlak",
 "koppelvlakken", "middleware", "bediening", "sturing", "besturing", "besturingssysteem", "belasting", "belastingen",
 "heffing", "heffingen", "inning", "sensoren", "neerslag", "oppervlaktewater", "waterstand", "waterstanden",
 "zuivering", "zuiveren", "hydrologie", "hydrologisch", "meetnet", "meetnetten", "archivering", "algoritme",
 "algoritmes", "identity", "authenticatie", "monitoring waterkwaliteit", "waterkwaliteit", "taxatie", "aanslag",
 "aanslagen", "monitoring", "advies", "onderzoek", "beheer", "project", "training", "onderhoud",
}
# specifieke samenstellingen als vervanging
VERVANG = {
 "ict-ai": "ai toepassing,ai oplossing,ai model,ai platform,ai systeem,generatieve ai,ai assistent,large language model,llm toepassing,ai strategie",
 "fac-inrichting": "kantoorinrichting,inrichting kantoor,kantoormeubilair,verhuisdiensten,verhuisbedrijf,kantoorverhuizing,verhuizing kantoor,verhuisdienst",
 "fys-energie": "dakisolatie,gevelisolatie,woningisolatie,spouwmuurisolatie,vloerisolatie,isolatiemaatregelen,isolatiewerkzaamheden",
 "prov-wegen": "wegverbreding,verbreding provinciale weg",
 "inh-salaris": "hr management,hrm systeem,hr systeem,hr administratie,hr dienstverlening,personeelsadministratie,personeel en organisatie",
 "rijk-pdirekt": "hr dienstverlening,hrm systeem,hr systeem",
 "fys-woz": "woz waarde,wozwaarde,woz taxatie,woz beschikking,wozbeschikking,woz objecten,woz waardering,woz taxaties",
 "ws-belasting": "woz waarde,wozwaarde,woz taxatie,woz beschikking,wozbeschikking,waterschapsbelasting,waterschapsheffing,belastingaanslag,heffingsaanslag,aanslagbiljet",
 "ict-bi": "bi platform,bi oplossing,bi tooling,dashboard software,analytics platform",
 "ict-dms": "documentmanagementsysteem,digitale archivering,archiveringssysteem,digitaal archiveren",
 "ict-iam": "identity management,identity access management,authenticatiedienst,authenticatie oplossing",
 "ict-integratie": "api koppeling,koppelingen applicaties,middleware platform,koppelvlak applicaties",
 "ict-saas": "softwarelicentie,saas oplossing,applicatie hosting,saas applicatie",
 "ict-m365": "microsoft licenties,microsoft licentie,microsoft dienstverlening",
 "ws-zuivering": "zuiveringstechnisch,afvalwaterzuivering,rioolwaterzuivering",
 "ws-peilbeheer": "sensornetwerk,waterstandmeting,waterstanden meting,peilmeting,waterkwaliteitsmeting,hydrologisch onderzoek",
 "ws-scada": "besturingssysteem gemaal,besturing gemaal,procesbesturing gemaal,sturing gemalen",
 "inh-advies": "organisatieadvies,managementadvies,bestuurlijk advies,beleidsadvies",
 "inh-onderzoek": "evaluatieonderzoek,beleidsonderzoek,onderzoeksbureau,marktonderzoek,effectonderzoek",
 "fys-bodemsanering": "pfas onderzoek",
 "rijk-diplomatie": "diplomatieke post,consulaire dienstverlening,diplomatieke vertegenwoordiging,ambassade?,consulaat?",
 "inh-detachering": "inhuur?,inhuur medewerker,inhuur personeel",
 "fys-groen": "soortenmanagementplan,soortenmanagement",
 "fys-bouw": "bouwteam,bouwteampartner",
}
SCHRAP |= {"monitor", "ondersteuning", "toezicht", "jeugd", "sociaal domein", "handhaving", "bedrijfskleding", "infrastructuur",
           "calamiteiten", "veiligheidsregio", "huisvesting", "vastgoed", "duurzaam", "begeleiding", "adviseur", "adviesdienst",
           "adviesdiensten", "generatieve", "belastingsamenwerking", "taxateur", "taxateurs", "taxaties", "vastgoedtaxatie"}
# extra schrapping alleen voor rijk-/prov-/ws-soorten: woorden die ook buiten die organisaties gewoon voorkomen
GATED_SCHRAP = {
 "wegen", "kruising", "kruispunt", "vogel", "natuur", "landbouw", "milieu", "vergunning", "ruimtelijke", "drone", "trein",
 "metro", "bussen", "concessie", "missie", "missies", "geheim", "cellen", "politie", "opsporing", "vracht", "transit", "invoer",
 "uitvoer", "scanners", "kabinet", "wetgeving", "regelgeving", "diploma", "diplomas", "studenten", "examens", "fonds",
 "subsidie", "subsidies", "tegemoetkoming", "inmeten", "opmeten", "toeslag", "fiscaal", "fiscale", "aangifte", "statistiek",
 "statistisch", "statistische", "survey", "dataset", "datasets", "tellingen", "biogas", "afvalwater", "kadaster", "kadastrale",
 "ecologisch", "radar", "satelliet", "commando", "commandant", "tactisch", "militair", "militaire", "marine", "defensie",
 "douane", "logius", "belastingdienst", "rechtspraak", "justitie", "oekraine", "ontheemden", "regelingen", "regeling",
 "claim", "werkbedrijf", "standaarden", "waterbouw", "grondverbetering", "tunnel", "kunstwerken", "verkeersveiligheid",
 "herinrichting", "reconstructie", "flora", "fauna", "gemaal", "gemalen", "meetinstrumenten", "meetinstrument", "bodem",
 "toezicht", "handhaving", "milieu", "bussen", "parlement", "bruggen", "uitkering", "uitkeringen", "enquetes", "veldwerk",
 "dataverwerking", "databeheer", "fraudesignalering", "slachtoffer", "executie", "arrestanten", "forensisch", "forensische",
 "gevechts", "immigratie- en naturalisatiedienst", "justitiele inrichting", "penitentiaire inrichting", "openbaar ministerie", "rechtbank", "rechtbanken",
 "reclassering", "gevangenis", "gevangenissen", "jeugdinrichting", "detentiecomplex", "detentiecentrum", "detentiecentra",
 "celcomplex", "gerechtsdeurwaarder", "gerechtsdeurwaarders", "strafzaken", "gedetineerden", "detentie", "strafrecht",
 "immigratie en naturalisatiedienst", "immigratie", "vluchteling", "vluchtelingen", "steekproef", "rijksbrede", "rijksbreed",
 "belastingsamenwerking", "personalisatie", "persoonalisatie", "embassy", "embassies", "visum", "ambassade", "ambassades", "taxateur", "taxateurs", "taxaties", "vastgoedtaxatie", "consulaat", "consulaten", "chipkaart", "pasfoto", "terugkeer", "migratie", "nationaliteit",
}
# CPV-prefixen die te generiek zijn voor de soort (veel andere tenders gebruiken ze)
CPV_WEG = {
 "soc-reintegratie": {"7961", "79610"}, "inh-salaris": {"85147"},
 "soc-clientondersteuning": {"853123"}, "soc-schuld": {"853123"}, "soc-fraude": {"7972"}, "vei-bibob": {"7972"},
 "fys-verkeer": {"3492"}, "fys-vergunningen": {"71631", "71632"}, "prov-omgeving": {"71631"},
 "soc-wmo-vervoer": {"6013"}, "soc-leerlingenvervoer": {"6012", "6017", "60112"},
 "soc-wmo": {"85312", "8532"}, "soc-hulpmiddelen": {"42416", "45313"}, "soc-ggd": {"8510", "85147", "8514"}, "soc-jgz": {"851", "8514"}, "vei-persoonsgericht": {"8531", "8532"}, "vei-boa": {"18222", "18110", "1813", "18143"},
}
VERVANG.update({
 "soc-wmo": "individuele begeleiding,wmo begeleiding,begeleiding wmo,sociaal domein dienstverlening",
 "fys-vastgoed": "vastgoedonderhoud,vastgoedbeheer,vastgoedexploitatie",
 "fys-energie": VERVANG["fys-energie"] + ",verduurzaming gebouwen,verduurzaming woningen,duurzaam bouwen",
})

# 3. Buiten de 107 soorten: CPV-prefix -> reden (alleen voor tenders die niet in een soort vallen; een
#    soort-CPV-prefix die langer is dan de buiten-prefix, laat de tender 'niet ingedeeld').
BUITEN = {
 "03": "landbouw-, visserij- en bosbouwproducten", "09": "aardolie, brandstoffen en energieleverantie",
 "14": "mijnbouwproducten en basismetalen", "15": "voedingsmiddelen en dranken", "16": "landbouwmachines",
 "18": "kleding, schoeisel en bagage", "1853": "geschenken en prijzen", "19": "leer en textiel",
 "24": "chemische producten", "31": "elektrische machines en toebehoren (leveringen)",
 "33": "medische apparatuur en farmaceutische producten", "37": "muziek-, sport- en spelartikelen",
 "38": "laboratorium-, optische en precisieapparatuur", "41": "gezuiverd water (levering)",
 "42": "industriemachines (leveringen)", "43": "mijnbouw- en bouwmachines", "44": "bouwmaterialen (leveringen)",
 "221": "boeken, kranten en tijdschriften (o.a. schoolboeken)", "2211": "schoolboeken en leermiddelen",
 "665": "verzekeringsdiensten", "66": "financiele diensten en bankdiensten", "76": "diensten voor olie- en gaswinning",
 "92": "recreatie-, cultuur- en sportdiensten", "65": "nutsvoorzieningen (levering water, gas, elektriciteit)",
 "35": "veiligheids- en defensiemateriaal (leveringen)", "34": "vervoermiddelen en -apparatuur (leveringen)",
 "98": "overige gemeenschaps- en persoonlijke diensten", "63": "ondersteunende vervoersdiensten en reisbureaus (overig)",
 "55": "horeca en verblijfsdiensten (overig)", "32": "radio-, tv- en telecomapparatuur (leveringen)",
 "30": "kantoor- en computerapparatuur (overig)",
}
# 4. CPV-divisie-terugval (zekerheid laag): alleen waar de divisie eenduidig bij een soort hoort
TERUGVAL = {"71": "fys-ontwerp", "77": "fys-groen", "73": "inh-onderzoek", "22": "fac-drukwerk"}

def _kern(k):
    return k.strip().strip("~$-?").replace(" ", "")

def poets(sid, v, eigen=False):
    out, seen = [], set()
    gated = sid.startswith(("rijk-", "prov-", "ws-"))
    basis = [k for k in v["trefwoorden"] if k.strip()]
    for k in basis:
        k = k.strip()
        if not k:
            continue
        c = k.strip("~$-?")
        if not eigen and (c in SCHRAP or (gated and c in GATED_SCHRAP)):
            continue
        if k.startswith("~"):
            if len(_kern(k)) < 7:
                continue
        elif len(_kern(k)) < 5:
            if c in ACRONIEM_OK:
                k = c + "$"
            else:
                continue
        if k not in seen:
            seen.add(k); out.append(k)
    return out

MAXKW = 30   # de eerste (specifiekste) trefwoorden van de basislijst gelden; vervangers komen daarbovenop
for sid, v in R.items():
    basis = poets(sid, dict(v, trefwoorden=v["trefwoorden"]))
    extra = poets(sid, dict(v, trefwoorden=[x for x in VERVANG.get(sid, "").split(",") if x.strip()]), eigen=True)
    ex_set = set(extra)
    v["trefwoorden"] = [k for k in basis if k not in ex_set][:MAXKW] + extra
    dom = set(DOMEIN[sid].split())
    for p in v["cpv_prefixen"]:
        dom.add(p[:2])
    v["cpv_prefixen"] = [p for p in v["cpv_prefixen"] if p not in CPV_WEG.get(sid, ())]
    v["cpv_domein"] = sorted(dom | {p[:2] for p in v["cpv_prefixen"]})

META = {"buiten": BUITEN, "terugval": TERUGVAL}

if __name__ == "__main__":
    ids = [x[0] for x in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "soorten.json")))]
    miss = [i for i in ids if i not in R]; extra = [i for i in R if i not in ids]
    assert not miss and not extra, (miss, extra)
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "regels.json")
    json.dump(dict(R, _meta=META), open(out, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(len(R), "soorten ->", out)
