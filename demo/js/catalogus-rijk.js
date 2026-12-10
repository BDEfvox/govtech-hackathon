(function (root) {
  var CS = root.CS = root.CS || {};
  CS.catalogus = CS.catalogus || { domeinen: [], items: [] };
  var SOORT = { o: 'openbaar', w: 'wettelijk', p: 'persoonsgegevens', b: 'bijzonder', s: 'staatsgeheim' };
  var huidig = null;
  // d(id, label, uitleg): nieuw domein (bestuurslaag rijk)
  function d(id, label, uitleg) {
    huidig = id;
    CS.catalogus.domeinen.push({ id: id, label: label, bestuurslaag: 'rijk', uitleg: uitleg });
  }
  // i(slug, label, soort, trefwoorden, grondslag): een gegeven in het huidige domein
  function i(slug, label, soort, tw, grondslag) {
    var it = { id: huidig + '-' + slug, domein: huidig, label: label, soort: SOORT[soort] || soort, trefwoorden: tw };
    if (grondslag) it.grondslag = grondslag;
    CS.catalogus.items.push(it);
  }
  // r(regels): regels 'slug|Label|soort|kw;kw;kw|grondslag'
  function r(tekst) {
    tekst.split('\n').forEach(function (regel) {
      regel = regel.trim();
      if (!regel) return;
      var p = regel.split('|');
      i(p[0], p[1], p[2], p[3].split(';').map(function (x) { return x.trim(); }), p[4] ? p[4].trim() : undefined);
    });
  }

  d('r-azkabinet', 'Algemene Zaken en kabinet', 'Kabinet, Rijksvoorlichtingsdienst, ministerraad, Kabinet der Koning');
  r(`ministerraad-agenda|Agenda en stukken ministerraad|w|ministerraad;mr agenda;rondvraag;notulen mr;besluitenlijst
ministerraad-notulen|Notulen en besluiten ministerraad|w|notulen ministerraad;besluitenlijst mr;mr besluit
kabinetsformatie|Stukken kabinetsformatie|w|formatie;informateur;formateur;coalitieakkoord concept
rvd-persberichten|Persberichten en voorlichting RVD|o|persbericht;rvd;rijksvoorlichtingsdienst;woordvoerder
rvd-persaccreditatie|Persaccreditaties en journalistengegevens|p|accreditatie pers;perskaart;journalist;persvoorlichting contact
premier-agenda|Agenda minister-president|w|agenda mp;premier agenda;werkbezoek mp;afspraak minister-president
beveiliging-bewindspersonen|Beveiliging bewindspersonen en gebouwen|w|beveiliging bewindspersoon;persoonsbeveiliging;beveiligde locatie;bewaken en beveiligen
wetenschappelijke-raad|Adviezen Wetenschappelijke Raad voor het Regeringsbeleid|o|wrr;wetenschappelijke raad;wrr advies;wrr rapport
kabinet-koning-koninklijke-besluiten|Koninklijke besluiten en benoemingen|o|koninklijk besluit;kb nummer;benoeming kb;staatscourant kb
onderscheidingen|Koninklijke onderscheidingen en decoraties|p|koninklijke onderscheiding;lintje;decoratie;ridder oranje-nassau;lintjesregen
onderscheidingen-voordracht|Voordrachten onderscheidingen met motivering|p|voordracht onderscheiding;motivering onderscheiding;aanvrager onderscheiding
lintjes-bijzonder|Kanselarij der Nederlandse Orden|o|kanselarij;nederlandse orden;orde nederlandse leeuw
brieven-aan-premier|Burgerbrieven en correspondentie aan de minister-president|p|burgerbrief;brief aan premier;correspondentie mp;verzoekschrift kabinet
bewindspersonen-declaraties|Declaraties en reiskosten bewindspersonen|o|declaraties bewindspersonen;reiskosten bewindspersoon;ministeriele reis;dienstreis minister
bewindspersonen-nevenfuncties|Nevenfuncties en financiele belangen bewindspersonen|o|nevenfunctie bewindspersoon;financieel belang bewindspersoon;integriteit bewindspersoon
kabinetsstandpunten|Kabinetsstandpunten en kabinetsreacties|o|kabinetsstandpunt;kabinetsreactie;kabinetsappreciatie
rijksbrede-crisiscommunicatie|Rijksbrede crisiscommunicatie en perslijnen|w|crisiscommunicatie;perslijn;woordvoeringslijn;communicatieadvies
mediamonitoring|Mediamonitoring en publieksonderzoek|w|mediamonitor;publieksonderzoek;nieuwsanalyse;sentimentanalyse
rijksoverheid-website|Webcontent en redactie rijksoverheid.nl|o|rijksoverheid.nl;webredactie;contentbeheer;webpagina rijksoverheid
sociale-media-rijk|Beheer sociale-mediaaccounts van de rijksoverheid|w|socialmedia account;twitter beheer;volgers rijksoverheid;social media redactie
vragen-burgers-info|Vragen van burgers aan Postbus 51|p|postbus 51;publieksvraag;vraag burger;informatielijn rijk
raad-van-state-adviezen|Adviezen Raad van State|o|raad van state advies;rvs advies;voorlichting raad van state
nationale-ombudsman-rapporten|Rapporten Nationale ombudsman|o|nationale ombudsman;ombudsman rapport;ombudsman klacht
onderzoek-commissie-parlement|Stukken parlementaire enquete en onderzoekscommissies|w|enquetecommissie;parlementaire enquete;onderzoekscommissie;getuigenverhoor`);

  d('r-bzk-identiteit', 'Persoonsregistratie, identiteit en digitale overheid (BZK)', 'BRP-stelsel, RvIG, DigiD, MijnOverheid, Logius, eIDAS');
  r(`brp-persoonslijst|Persoonslijst in de Basisregistratie Personen (BRP)|p|persoonslijst;brp;basisregistratie personen;inschrijving brp|Wet basisregistratie personen
brp-bsn|Burgerservicenummer (BSN) en A-nummer|p|bsn;burgerservicenummer;a-nummer;anummer;sofinummer|Wet algemene bepalingen burgerservicenummer
brp-geheimhouding|Verstrekkingsbeperking en geheimhouding persoonsgegevens|b|verstrekkingsbeperking;geheimhouding brp;vb brp;shielding brp|Wet basisregistratie personen
brp-verblijfplaats|Verblijfplaats en briefadres|p|verblijfplaats;briefadres;woonadres;adres ingezetene;gba adres|Wet basisregistratie personen
brp-burgerlijke-staat|Burgerlijke staat, huwelijk en partnerschap|p|burgerlijke staat;huwelijk;partnerregistratie;echtscheiding;geregistreerd partnerschap|Wet basisregistratie personen
brp-afstamming|Ouders, kinderen en afstamming|p|ouders;kinderen;afstamming;ouder 1;ouder 2;gezagsverhouding
brp-nationaliteit|Nationaliteit en verblijfstitel in BRP|p|nationaliteit;staatsburgerschap;nationality;verblijfstitel brp
brp-overlijden|Overlijden en overlijdensakte|p|overlijdensdatum;overlijden;overlijdensakte;date of death
brp-mutaties|Mutatieberichten en afnemersgegevens BRP|p|brp mutatie;mutatiebericht;afnemersindicatie;spontane verstrekking;gba-v
brp-bevraging-logging|Logging van BRP-bevragingen|p|brp bevraging;raadpleging brp;logging brp;bevragingslog
rni-niet-ingezetenen|Registratie Niet-Ingezetenen (RNI)|p|rni;niet-ingezetene;niet ingezetene;registratie niet-ingezetenen|Wet basisregistratie personen
reisdocumenten-register|Reisdocumentenregister en paspoortaanvragen|p|reisdocumentenregister;paspoortnummer;paspoort;identiteitskaart;reisdocument;passport number|Paspoortwet
reisdocumenten-biometrie|Gezichtsopname en vingerafdrukken op reisdocument|b|gezichtsopname;vingerafdruk paspoort;biometrie reisdocument;pasfoto aanvraag|Paspoortwet
reisdocumenten-ongeldig|Gestolen, vermiste en ingetrokken reisdocumenten|p|vermist document;gestolen paspoort;ingetrokken paspoort;signalering reisdocument;blokkade document
rvig-bijhouding|Registers burgerlijke stand (centraal)|p|burgerlijke stand;akte;geboorteakte;huwelijksakte;bs akte;aktenummer|Burgerlijk Wetboek
rvig-naamgeving|Naamswijziging en geslachtswijziging|b|naamswijziging;geslachtswijziging;geslachtsvermelding;gewijzigde geslachtsnaam
rvig-verkiezing-kiesgerechtigd|Kiesgerechtigdheid en kiezersregister|p|kiesgerechtigd;kiezersregister;kiesrecht;uitsluiting kiesrecht;stempas
rvig-identiteitsfraude|Meldingen identiteitsfraude en misbruik|p|identiteitsfraude;misbruik identiteit;fraudemelding id;gestolen identiteit
rvig-vwijzing-apostille|Verificatie en legalisatie van aktes|w|legalisatie akte;apostille;verificatie akte
digid-account|DigiD-accounts en inloggegevens|p|digid;digid account;gebruikersnaam digid;digid inlog|Wet digitale overheid
digid-app-activatie|DigiD-app, activatiecodes en identiteitscontrole|b|digid app;activatiecode;identiteitsbewijs digid;nfc paspoort;gezichtsherkenning digid
digid-logging|Inlog- en gebruiksgegevens DigiD|p|digid logging;inloggeschiedenis;authenticatiebericht;digid gebruik
digid-machtigen|Machtigingen via DigiD Machtigen|p|digid machtigen;machtiging;gemachtigde;machtigingscode
mijnoverheid-berichtenbox|MijnOverheid en Berichtenbox|p|mijnoverheid;berichtenbox;mijn overheid;digitale post overheid
eherkenning|eHerkenning en bedrijfsmachtigingen|p|eherkenning;eherkenningsmakelaar;machtiging bedrijf;herkenningsmiddel
eidas-wallet|Wallet en elektronische identiteit (EUDI, NL Wallet)|p|nl wallet;eudi;eidas;digitale wallet;attributen wallet
logius-diginetwerk|Verkeer over Diginetwerk en koppelvlakken|w|diginetwerk;koppelvlak;logius;gegevensuitwisseling overheid
overheidsidentificatienummer|Overheidsidentificatienummer (OIN) en PKIoverheid-certificaten|w|oin;pkioverheid;servercertificaat;overheidsidentificatienummer
digitaal-stelsel-api|Gegevens uit stelsel van Basisregistraties en API-gebruik|w|api key;gegevensuitwisseling;stelselcatalogus;afnemer basisregistratie
mijn-overheid-zakelijk|Berichten Mijn Overheid Zakelijk|w|mijn overheid zakelijk;zakelijke berichtenbox;ondernemersbericht`);

  d('r-bzk-verkiezingen', 'Verkiezingen en kiesstelsel', 'Verkiezingen, Kiesraad, kandidaatstelling, stemmen, politieke partijen');
  r(`kandidatenlijst|Kandidatenlijsten en kandidaatstelling|p|kandidatenlijst;kandidaatstelling;lijstnummer;kandidaat;lijsttrekker|Kieswet
kandidaat-ondersteuningsverklaring|Ondersteuningsverklaringen voor kandidaatstelling|p|ondersteuningsverklaring;steunbetuiging;handtekening kandidaatstelling;steunverklaring|Kieswet
kandidaat-bereidverklaring|Verklaringen van instemming kandidaten|p|instemmingsverklaring;bereidverklaring;woonplaats kandidaat
stempas|Stempassen en volmachten|p|stempas;volmachtstem;volmacht;kiezerspas;oproep stempas|Kieswet
kiezerspas|Kiezerspassen en verzoeken om te stemmen elders|p|kiezerspas;verzoek kiezerspas;stemmen elders
stemmen-briefstem|Briefstemmen voor kiezers in het buitenland|p|briefstem;stemmen buitenland;registratie kiezer buitenland;briefstemmen
stembureau-uitslag|Processen-verbaal en uitslagen stembureaus|o|proces-verbaal;pv stembureau;uitslag stembureau;stembureau;aantal stemmen
verkiezingsuitslag|Verkiezingsuitslagen per gemeente en kieskring|o|verkiezingsuitslag;kieskring;uitslag kamerverkiezing;zetelverdeling
stembureauleden|Stembureauleden en leden hoofdstembureaus|p|stembureaulid;lid stembureau;hoofdstembureau;voorzitter stembureau;vergoeding stembureau
stemmachines-telsoftware|Telsoftware en verkiezingsuitslagsystemen|w|ondersteunende software verkiezingen;osv;uitslagsoftware;telsoftware;kiesraad software
kiesraad-registratie-partijen|Registratie van politieke partijen en aanduidingen|o|partijregistratie;aanduiding partij;politieke partij;registratie aanduiding
partijfinanciering|Subsidies en giften politieke partijen|o|partijsubsidie;gift politieke partij;wet financiering politieke partijen;giftenregister|Wet financiering politieke partijen
giften-donoren|Gegevens over donoren van politieke partijen|p|donor partij;gever;gift boven 4500;bijdrage partij;schenker
verkiezingsbezwaren|Bezwaren en klachten over verkiezingen|p|verkiezingsbezwaar;klacht verkiezing;herstemming;beroep verkiezing
verkiezingsonderzoek|Verkiezingsonderzoek en opkomstcijfers|o|opkomst;verkiezingsopkomst;kiezersonderzoek;opkomstpercentage
kiesrecht-gedetineerden|Kiesrecht en ontzetting uit het kiesrecht|b|ontzetting kiesrecht;kiesrecht gedetineerd;uitsluiting uit kiesrecht
referendum-raadgevend|Referenda en volksinitiatief|p|referendum;volksinitiatief;ondertekenaar referendum;inzameling handtekeningen
europese-verkiezingen|Verkiezingen Europees Parlement|o|europees parlement verkiezing;ep-verkiezing;europese kiezers;unieburger kiezer
gemeenteraad-gezagsdragers|Gezagsdragers, bestuurders en volksvertegenwoordigers|p|gezagsdrager;raadslid;wethouder;burgemeester;statenlid;bestuurder decentraal
bestuurders-integriteit|Integriteitsscreening bestuurders en burgemeesters|b|screening burgemeester;integriteitsonderzoek;benoemingsprocedure burgemeester;vertrouwenscommissie
commissaris-koning|Benoeming Commissarissen van de Koning en burgemeesters|p|commissaris van de koning;kroonbenoeming;aanbeveling burgemeester;vertrouwelijke aanbeveling`);

  d('r-bzk-wonen-vastgoed', 'Wonen, bouwen en rijksvastgoed (BZK/VRO)', 'Volkshuisvesting, huurbeleid, bouwregelgeving, Rijksvastgoedbedrijf, rijkskantoren');
  r(`woningcorporaties|Woningcorporaties en toegelaten instellingen|o|woningcorporatie;toegelaten instelling;corporatie;dvi;dpi
woningcorporatie-financien|Financiele gegevens woningcorporaties|w|corporatie financien;verhuurderheffing;waarborgfonds;wsw;verantwoording corporatie
huurprijzen|Huurprijzen en huurverhogingen|p|huurprijs;huurverhoging;kale huur;puntentelling;woningwaarderingsstelsel;wws punten|Wet op de huurtoeslag
huurcommissie-zaken|Zaken van de Huurcommissie|p|huurcommissie;huurgeschil;geschillen huur;onderhoudsgebrek
huurtoeslag-gegevens|Gegevens voor de huurtoeslag|p|huurtoeslag;toeslagpartner huur;huurtoeslag aanvraag|Wet op de huurtoeslag
woonbehoefte|Woonbehoefte en woningmarktonderzoek|o|woononderzoek;woningbehoefte;woningmarkt;woonwensen
woningbouwproductie|Woningbouwproductie en bouwplannen|o|woningbouw;bouwproductie;plancapaciteit;nieuwbouwwoningen;woningbouwplan
startersleningen|Startersleningen en koopsubsidies|p|starterslening;koopsubsidie;woonlening;startersregeling
nationale-hypotheek-garantie|Nationale Hypotheek Garantie|p|nhg;hypotheekgarantie;nationale hypotheek garantie;borgtocht
verhuurders-register|Verhuurdersregister en vergunningen|w|verhuurdersregister;verhuurvergunning;verhuurder melding;huurdersmelding
discriminatie-huur|Meldingen discriminatie op de woningmarkt|b|discriminatie woning;discriminatiemelding huur;selectie huurder
energielabel-woning|Energielabels en isolatiegegevens woningen|p|energielabel;energieprestatie;label woning;isolatie;ep-online|Wet milieubeheer
bouwbesluit-toetsing|Bouwregelgeving, omgevingsvergunning en toetsing|w|bouwbesluit;besluit bouwwerken leefomgeving;bbl;bouwtoets;omgevingsvergunning bouw
bouwstoffen-keuring|Keuringen en certificaten bouwproducten|w|bouwproduct;ce-markering;bouwcertificaat;keurmerk bouw;prestatieverklaring
kwaliteitsborging-bouw|Wet kwaliteitsborging voor het bouwen|w|kwaliteitsborger;wkb;instrument kwaliteitsborging;dossier bevoegd gezag|Wet kwaliteitsborging voor het bouwen
omgevingswet-dso|Digitaal Stelsel Omgevingswet (DSO)|w|dso;omgevingswet;omgevingsplan;omgevingsloket;vergunningcheck
ruimtelijke-ordening|Ruimtelijke plannen en nationale omgevingsvisie|o|ruimtelijk plan;nationale omgevingsvisie;novi;bestemmingsplan;ruimtelijke ordening
grondbeleid-erfpacht|Grondposities en erfpacht rijk|w|grondpositie;erfpachtcontract;grondverkoop;gronduitgifte;canon
rijksvastgoed-objecten|Rijksvastgoed: panden, objecten en kadastrale gegevens|w|rijksvastgoed;rvb;vastgoedobject;pand rijk;kadastraal object;vastgoedportefeuille
rijksvastgoed-huur|Huurcontracten en huurders rijksvastgoed|w|huurcontract rijk;huurder rijksvastgoed;huurovereenkomst;huurtermijn rijk
rijksvastgoed-verkoop|Verkoop en tenders vastgoed|w|verkoop vastgoed;biedingen;tender vastgoed;taxatierapport;bieder
rijksvastgoed-onderhoud|Onderhoud, asbest en bouwkundige staat rijkspanden|w|onderhoudsplan;bouwkundige staat;asbestinventarisatie;meerjarenonderhoud;staat van onderhoud
rijksvastgoed-beveiliging|Beveiligingsplannen en toegang rijksgebouwen|w|toegangsbeheer;beveiligingsplan;gebouwbeveiliging;toegangspas gebouw;bouwtekening beveiligd
rijksvastgoed-tekeningen|Bouwtekeningen en plattegronden van rijksgebouwen|w|bouwtekening;plattegrond;installatietekening;technische tekening;bim model
rijkshuisvesting-bewoners|Gegevens bewoners en gebruikers rijkspanden (huisvesting)|p|gebruiker pand;bewoner dienstwoning;huurder dienstwoning;kamerhuur
monumenten-rijksvastgoed|Rijksmonumenten in beheer bij het rijk|o|rijksmonument;monumentnummer;monumentenregister;beschermd monument
kadaster-registratie|Kadastrale registratie en eigendomsgegevens|p|kadaster;kadastrale aanduiding;eigenaar perceel;kadastraal perceel;eigendom;kadasterkaart|Kadasterwet
kadaster-hypotheken|Hypotheek- en beslaginschrijvingen|p|hypotheekakte;inschrijving hypotheek;beslag onroerend;koopakte;leveringsakte;hypotheekrecht
bag-gegevens|Basisregistratie Adressen en Gebouwen (BAG)|o|bag;adres;gebouw;pandidentificatie;verblijfsobject;nummeraanduiding|Wet basisregistraties adressen en gebouwen
brk-gegevens|Basisregistratie Kadaster (BRK) en BGT|o|brk;bgt;grootschalige topografie;kadastrale kaart;topografie
woz-waardering|WOZ-waarden en objectkenmerken|p|woz;woz-waarde;woz-beschikking;wozobject;peildatum waarde|Wet waardering onroerende zaken
wetgeving-wonen|Besluiten en regelingen volkshuisvesting|o|woningwet;huisvestingswet;wet goed verhuurderschap;regeling woonruimte`);

  d('r-bzk-veiligheid', 'Nationale veiligheid, inlichtingen en integriteit (BZK)', 'AIVD-gerelateerd, Wet veiligheidsonderzoeken, integriteit, Nationaal Bureau Verbindingsbeveiliging');
  r(`aivd-operationeel|Operationele inlichtingen van de AIVD|s|aivd operationeel;inlichtingenbron;operatie aivd;agent aivd;dienstinformatie aivd|Wet op de inlichtingen- en veiligheidsdiensten 2017
aivd-bronnen|Bronnen en informanten inlichtingendienst|s|informant;bron aivd;agentenbeheer;bronbescherming;mensenbron
aivd-bevoegdheden|Toestemmingsverzoeken bijzondere bevoegdheden (TIB)|s|tib toestemming;bijzondere bevoegdheid;taps aivd;bevoegdheidsverzoek;hackbevoegdheid
aivd-dreigingsbeeld|Dreigingsbeelden en rapporten AIVD (gerubriceerd)|s|dreigingsbeeld;aivd rapport;ambtsbericht gerubriceerd;analyse aivd
aivd-personeel|Personeel en kandidaten inlichtingendiensten|s|aivd medewerker;sleutelpositie dienst;dienstverband aivd;aivd kandidaat
veiligheidsonderzoek-aanvraag|Aanvragen veiligheidsonderzoek en vertrouwensfuncties|p|veiligheidsonderzoek;vertrouwensfunctie;vog positie;aanvraag vvo;vertrouwensfunctie nummer|Wet veiligheidsonderzoeken
veiligheidsonderzoek-uitkomst|Uitkomsten en verklaringen van geen bezwaar (VGB)|b|vgb;verklaring van geen bezwaar;veiligheidsverklaring;a-onderzoek;b-onderzoek;c-onderzoek|Wet veiligheidsonderzoeken
veiligheidsonderzoek-bevindingen|Bevindingen veiligheidsonderzoek (antecedenten, financieel, strafrechtelijk)|b|bevindingen onderzoek;screeningsresultaat;antecedentenonderzoek;veiligheidsrisico
geheimhouding-verklaring|Geheimhoudingsverklaringen en instructies|p|geheimhoudingsverklaring;ambtseed;geheimhouding;beveiligingsinstructie
nbv-cryptografie|Cryptografie en beveiligde communicatie (NBV)|s|nbv;cryptosleutel;gerubriceerde communicatie;sleutelmateriaal;nationaal bureau verbindingsbeveiliging
nbv-goedkeuring|Goedkeuring en evaluatie beveiligingsproducten|s|nbv evaluatie;goedgekeurd beveiligingsproduct;tempest;evaluatierapport crypto
integriteit-meldingen|Meldingen vermoeden misstand en integriteitsschendingen|p|vermoeden misstand;integriteitsmelding;klokkenluider;meldpunt integriteit;vertrouwenspersoon
huis-klokkenluiders|Zaken Huis voor Klokkenluiders|b|huis voor klokkenluiders;klokkenluider zaak;melder misstand;klokkenluiderszaak
cybersecurity-dreigingen|Cyberdreigingen en kwetsbaarheidsmeldingen overheid|w|cyberdreiging;kwetsbaarheid;cve;securityincident;vulnerability;cvd melding
cybersecurity-meldplicht|Meldingen Wet beveiliging netwerk- en informatiesystemen|w|meldplicht cyber;nis2;ctr;cybersecuritywet|Cyberbeveiligingswet
nationaal-cyber-crisis|Nationale cybercrisisplannen|w|cybercrisis;crisisplan cyber;cyberoefening;ncsc
vitale-infrastructuur|Vitale aanbieders, objecten en kritieke entiteiten|w|vitale aanbieder;vitaal object;kritieke infrastructuur;kritieke entiteit;vitale sector
spionage-meldingen|Meldingen spionage en ongewenste buitenlandse inmenging|b|spionage;ongewenste inmenging;statelijke dreiging;onderzoeksspionage
kennisveiligheid|Kennisveiligheid en screening kennismigranten|b|kennisveiligheid;screening wetenschapper;kennisbescherming;research security
terreurlijst-nationaal|Nationale terrorismelijst en sanctieonderwerpen|b|terrorismelijst;nationale sanctielijst;aangewezen terrorist;sanctieregeling terrorisme
bedreigingen-ambtsdragers|Bedreigingen en incidenten ambtsdragers|b|bedreiging ambtsdrager;dreigmelding;incident bewindspersoon;stalker politicus
bewaken-beveiligen-stelsel|Stelsel Bewaken en Beveiligen (dreigingsinschatting)|s|dreigingsinschatting;bewaken en beveiligen;beveiligd object;beveiligd persoon;beveiligingsniveau
klachten-toezicht-diensten|Klachten bij CTIVD en toezichthouders inlichtingendiensten|s|ctivd;toezichtrapport diensten;klachtenadvies;ctivd klacht`);

  d('r-bz-consulair', 'Buitenlandse Zaken: consulair, visa en reisdocumenten', 'Ambassades en consulaten, visumverlening, consulaire bijstand, Nederlanders in het buitenland');
  r(`visum-aanvraag|Visumaanvragen kort verblijf (Schengen)|p|visumaanvraag;visa application;schengenvisum;mvv aanvraag;visum kort verblijf|Visumcode
visum-aanvrager|Gegevens aanvrager, referent en uitnodiger|p|referent;uitnodiger;sponsor visum;garantsteller;inviting party
visum-biometrie|Vingerafdrukken en gezichtsopname visumaanvragers|b|vingerafdrukken visum;biometrie visum;vis biometrie;gezichtsopname visum|Visumcode
visum-motivering|Doel van reis, reisroute en financiele middelen|p|doel reis;reisdoel;reisroute;bestaansmiddelen;travel purpose;travel itinerary
visum-besluit|Visumbesluiten en weigeringsgronden|p|visumbesluit;visumweigering;weigeringsgrond;refusal visa;visum afwijzing
visum-informatiesysteem|Visa Information System (VIS) en Schengen Informatiesysteem|p|vis;visa information system;sis;schengen informatiesysteem;sis ii
nvis-mvv|Machtiging tot voorlopig verblijf (MVV)|p|mvv;machtiging voorlopig verblijf;mvv sticker;mvv afgifte
consulaire-bijstand|Dossiers consulaire bijstand aan Nederlanders|p|consulaire bijstand;consular assistance;hulp buitenland;nederlander in nood;24/7 hulp
consulaire-gijzeling|Gijzelingen, ontvoeringen en detenties van Nederlanders in het buitenland|b|ontvoering nederlander;gevangenschap buitenland;gedetineerd buitenland;gijzeling;consulair bezoek gedetineerde
consulaire-overlijden|Overlijden en repatriering Nederlanders in het buitenland|p|repatriering;overlijden buitenland;lijkschouw;lichaamsoverbrenging;overlijdensmelding
reisregistratie|Reisregistratie en ReisApp-gegevens|p|reisregistratie;reisapp;reisadvies abonnement;registratie reiziger;mijn reis
reisadviezen|Reisadviezen en landeninformatie|o|reisadvies;landenadvies;kleurcode reisadvies;travel advice
paspoort-buitenland|Paspoortaanvragen bij ambassades en consulaten|p|paspoort ambassade;aanvraag paspoort buitenland;consulaat paspoort;nood-reisdocument;laissez-passer
vertegenwoordiging-akten|Burgerlijke-standsaktes opgemaakt in het buitenland|p|akte buitenland;huwelijk buitenland;geboorte buitenland;erkenning buitenland;consulaire akte
legalisatie|Legalisatie en apostilles van documenten|w|legalisatie;apostille;waarmerking;legalisatieverzoek;bevestiging handtekening
notariele-handelingen-consulaat|Notariele en volmachthandelingen op het consulaat|p|volmacht consulaat;verklaring onder ede;notarieel consulaat;handtekening legaliseren
nederlanders-buitenland|Gegevens Nederlanders in het buitenland (registratie)|p|ingezetene buitenland;emigratie;nederlander buitenland;registratie buitenland
kiezers-buitenland|Registratie kiezers in het buitenland|p|kiezer buitenland;registratie briefstem;overseas voter;stemmen vanuit buitenland
adoptie-buitenland|Interlandelijke adoptie en afstandsdossiers|b|interlandelijke adoptie;adoptiedossier;afstand kind;adoptie buitenland
huwelijksdwang|Meldingen huwelijksdwang, achterlating en vermissing|b|huwelijksdwang;achtergelaten meisje;gedwongen huwelijk;achterlating buitenland
ambassade-personeel-lokaal|Lokaal personeel en locally-engaged staff|p|lokaal personeel;local staff;locally engaged;lokaal aangenomen
ambassades-locaties|Ambassades, consulaten en honorair consuls|o|ambassade;consulaat;honorair consul;vertegenwoordiging;diplomatieke post
kwaliteitsmonitor-consulaat|Klantcontact en klachten consulaire dienstverlening|p|klacht consulaat;klantcontact ambassade;afspraak ambassade;consulaire klacht
consulaire-fraude|Documentfraude en vervalsingen bij visumverlening|b|documentfraude;vervalst document;valse stukken;fraudeonderzoek visum
consulaire-uitwisseling|Uitwisseling met migratieketen en liaisonofficieren|p|ketenpartner visum;liaison officer;immigratieliaison;documentadviseur`);

  d('r-bz-diplomatie', 'Buitenlandse Zaken: diplomatie, sancties en ontwikkelingssamenwerking', 'Diplomatiek berichtenverkeer, sancties, exportcontrole, Buitenlandse Handel en Ontwikkelingssamenwerking');
  r(`diplomatiek-bericht|Diplomatiek berichtenverkeer (kabels, nota's)|s|diplomatiek bericht;ambtsbericht;kabel;nota verbale;codebericht;diplomatic cable
diplomatiek-dep-v|Departementaal vertrouwelijke ambtsberichten|w|ambtsbericht;dep.v;vertrouwelijk bericht;politiek verslag
diplomaten-corps|Gegevens diplomatiek corps en gastlanden|p|diplomatiek corps;diplomatieke status;accreditatie diplomaat;bijzondere status;diplomatic id
protocol-bezoeken|Staatsbezoeken en protocol|w|staatsbezoek;protocol;protocollair;ceremonieel bezoek;delegatieprogramma
verdragen-register|Verdragenregister en ratificaties|o|verdrag;verdragenbank;ratificatie;tractatenblad;treaty
sancties-lijst|Sanctielijsten en gesanctioneerde personen/entiteiten|b|sanctielijst;gesanctioneerd;sanctions list;sanctiewet;asset freeze;bevriezing tegoeden|Sanctiewet 1977
sancties-vergunning|Vergunningaanvragen onder sanctieregelgeving|w|sanctievergunning;vrijstelling sancties;derogatie sancties;ontheffing sancties
sancties-meldingen|Meldingen van tegoeden en transacties onder sancties|w|bevroren tegoed;melding sanctie;transactiemelding sanctie;sanctieovertreding
exportcontrole-bz|Strategische goederen en dual-use (BZ-advies)|w|dual-use;strategische goederen;exportvergunning;eindgebruikersverklaring;end-user certificate
wapenexport-beoordeling|Beoordeling wapenexport en mensenrechtentoets|s|wapenexport;exportbeoordeling;eindgebruiker defensiegoederen;wapenembargo
mensenrechten-meldingen|Meldingen mensenrechtenschendingen en verdedigers|b|mensenrechtenverdediger;mensenrechtenschending;mensenrechtenrapport;human rights defender
ontwikkelingssamenwerking-projecten|Ontwikkelingsprojecten en programma's|o|ontwikkelingssamenwerking;hulpproject;oda;activiteitennummer;iati;ontwikkelingsprogramma
ontwikkeling-subsidie|Subsidies aan ngo's en maatschappelijke organisaties|w|subsidie ngo;partnerorganisatie;maatschappelijk middenveld;subsidiebeschikking os
ontwikkeling-partners|Gegevens ontvangende organisaties en partnerlanden|o|ontvangende organisatie;partnerland;implementerende partner;uitvoerende organisatie
ontwikkeling-evaluaties|Evaluaties en beleidsonderzoek (IOB)|o|iob;beleidsevaluatie;evaluatierapport;onderzoeksrapport buitenlandse zaken
ontwikkeling-fraude|Fraude- en integriteitsmeldingen ontwikkelingsgelden|w|fraude ontwikkelingsgeld;integriteitsmelding ontwikkeling;malversatie;misbruik subsidie
buitenlandse-handel-missies|Handelsmissies en ondernemersgegevens|p|handelsmissie;deelnemer missie;ondernemer buitenland;missie deelnemerslijst
buitenlandse-handel-steun|Steun aan exporteurs en handelsinstrumenten|w|exportkredietverzekering;exportfinanciering;handelsinstrument;kredietverzekering
eu-raad-posities|Posities en instructies voor EU-raadsonderhandelingen|w|raadspositie;instructie raad;onderhandelingsmandaat;coreper
vn-nato-delegaties|Vertegenwoordigingen bij VN, NAVO en EU|w|permanente vertegenwoordiging;delegatie vn;navo delegatie;pv eu
mandaat-ambassadeurs|Benoemingen ambassadeurs en bijzondere gezanten|p|ambassadeur;bijzonder gezant;benoeming ambassadeur;agrement ambassadeur
dreigingen-posten|Dreigingsinformatie en beveiliging van posten|s|dreigingsinformatie post;beveiliging ambassade;evacuatieplan;post security
inlichtingen-bz|Informatie van partnerdiensten en bevriende staten|s|partnerdienst;bevriende staat;ontvangen inlichting;buitenlandse dienst
buitenlandse-informatiepositie|Gegevens uit diplomatiek contact met derde partijen|w|gesprekverslag;verslag gesprek;diplomatiek contact;contactverslag
humanitaire-hulp|Humanitaire hulp en noodhulpverlening|o|humanitaire hulp;noodhulp;vluchtelingenhulp;hulpverlening;nood
beheer-gegevens-ngo|Gegevens lokale medewerkers van ngo's in risicogebieden|b|lokale medewerker ngo;medewerker risicogebied;beschermingsmaatregel ngo;veiligheid medewerker`);

  d('r-defensie-personeel', 'Defensie: personeel, veteranen en gezondheid', 'Militair en burgerpersoneel, reservisten, veteranen, keuring, medische gegevens');
  r(`mil-personeelsnummer|Personeelsnummer en dienstnummer militairen|p|personeelsnummer;dienstnummer;persnr defensie;defensienummer;pers-id
mil-rang-functie|Rang, functie en eenheid|p|rang;functie militair;eenheid;onderdeel;korps;krijgsmachtdeel;sectie
mil-krijgsmachtdeel|Krijgsmachtdeel, wapen en specialisme|w|koninklijke landmacht;luchtmacht;marine;marechaussee;wapen specialisme;brevet
mil-plaatsing|Plaatsing, detachering en uitzending|p|plaatsing;detachering;uitzending;uitzendperiode;missieplaatsing;inzetgegevens
mil-beoordeling|Beoordelingen en loopbaangegevens militairen|p|beoordeling militair;loopbaanontwikkeling;bevordering;sleutelfunctie;functioneringsgesprek defensie
mil-contract|Dienstverband, verbintenis en contractduur|p|verbintenis;dienstverband defensie;contracttermijn;tijdelijke verbintenis;einde dienstverband
mil-salaris|Salaris, toelagen en vergoedingen defensie|p|salaris defensie;toelage;uitzendtoelage;vergoeding defensie;onkostenvergoeding;bezoldiging
mil-ziekteverzuim|Ziekteverzuim en medische beperkingen militairen|b|ziekteverzuim defensie;bedrijfsarts defensie;beperking;inzetbaarheidsbeperking;medisch beperkt
mil-keuring|Aanstellingskeuring en periodieke keuring|b|aanstellingskeuring;keuring defensie;geschiktheidskeuring;pmo defensie;fysieke geschiktheid
mil-geneeskundig|Geneeskundig dossier militairen|b|geneeskundig dossier;militair medisch;huisartsendossier defensie;behandeling defensie;gezondheidsdossier
mil-psycholog|Psychologische onderzoeken, selectie en geestelijke gezondheid|b|selectiepsychologie;psychologisch onderzoek defensie;gedragswetenschapper;ptss;ptsd;geestelijke gezondheidszorg defensie
mil-blootstelling|Blootstelling aan gevaarlijke stoffen en straling|b|blootstelling;stralingsdosis;dosimetrie;gevaarlijke stoffen;chroom 6;toxische blootstelling
mil-letsel|Letsel, ongevallen en schade door dienst|b|dienstongeval;militair letsel;ongevalsrapport defensie;blessure;dienstletsel
mil-wapenvergunning|Wapenbevoegdheid en schietcertificaten|w|wapenbevoegdheid;schietcertificaat;schietvaardigheid;wapengebruik bevoegdheid
mil-opleiding|Opleidingen, kwalificaties en trainingen defensie|p|opleiding defensie;kwalificatie militair;cursus defensie;training;opleidingsresultaat;brevet
mil-instroom|Sollicitanten en aspirant-militairen (werving)|p|sollicitant defensie;werving defensie;aspirant;werving militair;instroom defensie
mil-instroom-sporttest|Selectiekeuring en sporttest sollicitanten|b|selectietest;sporttest;toelatingstest defensie;fysieke test;selectiekeuring
mil-reservist|Reservisten en beschikbare reservisten|p|reservist;reserve;nationale reserve;oproepbaar;reservistendossier
mil-dienstplicht|Registratie dienstplichtigen en selectieve dienstplicht|p|dienstplicht;registratie dienstplicht;selectieve dienstplicht;dienstplichtige;kandidaat dienstplicht
mil-tucht|Tuchtzaken, disciplinaire en strafrechtelijke zaken militairen|b|tuchtzaak;disciplinaire straf;krijgstucht;militair strafrecht;sanctie militair
mil-onderzoek-interne|Interne onderzoeken en meldingen integriteit/gedrag|b|ongewenst gedrag;integriteit defensie;melding grensoverschrijdend gedrag;ombudsman defensie;klachtmelding defensie
mil-veteranen|Veteranenregister en veteranenpas|p|veteraan;veteranenpas;veteranenregistratie;erkenning veteraan;veteran
mil-veteranen-zorg|Zorg, uitkeringen en herstel veteranen|b|veteranenzorg;oorlogsgetroffenen;uitkering veteraan;wuv;wet uniformen;pensioen wuv
mil-veteranen-oorlog|Pensioenen en uitkeringen oorlogs- en dienstslachtoffers|p|oorlogspensioen;wubo;oorlogsslachtoffer;oorlogsgetroffene uitkering;pensioenuitkering oorlog
mil-nabestaanden|Nabestaanden van gesneuvelde of overleden militairen|p|nabestaande militair;gesneuvelde;nabestaandenzorg;herdenking gesneuvelden
mil-militaire-pensioen|Militair pensioen en uitkering (ABP) en ouderdom|p|militair pensioen;abp militair;fpu;functioneel leeftijdsontslag;fpu defensie
mil-ambtenaren-burgerpersoneel|Burgerpersoneel defensie|p|burgerambtenaar defensie;burgerpersoneel;civiel defensie;burgermedewerker defensie
mil-inkomsten-nevenwerk|Nevenwerkzaamheden en financiele belangen militairen|p|nevenwerkzaamheden;financiele belangen militair;nevenactiviteit defensie
mil-beveiligingsscreening|Veiligheidsonderzoeken militairen en burgerpersoneel|b|veiligheidsonderzoek defensie;militair screening;vertrouwensfunctie defensie;vgb defensie
mil-kinderopvang-gezin|Gegevens gezinsleden en uitzendondersteuning|p|gezinslid militair;thuisfront;partner militair;gezinsondersteuning;uitzendondersteuning
mil-kazernebewoning|Huisvesting kazernes en dienstwoningen|p|kazernebewoner;logies;kamerbewoning;huisvesting militair;kamerverdeling
mil-kazernepassen|Toegangspassen en identificatie defensiepersoneel|p|defensiepas;toegangspas;id-pas defensie;identiteitspas defensie;legitimatiebewijs defensie`);

  d('r-defensie-materieel', 'Defensie: materieel, operaties en inlichtingen', 'Wapensystemen, vastgoed en terreinen, operaties, MIVD-gerelateerd, cyber en logistiek');
  r(`def-materieel-inventaris|Materieelinventaris en systeemnummers|w|materieel;systeemnummer;inventarisnummer defensie;serienummer materieel;voertuignummer defensie
def-wapensystemen|Wapensystemen en munitie (voorraden)|s|wapensysteem;munitievoorraad;munitie;wapenvoorraad;ammunition
def-munitie-opslag|Munitie- en wapenopslag, bunkers|s|munitieopslag;wapenkamer;opslag munitie;depot;munitiedepot
def-voertuig|Voertuigen, vaartuigen en vliegtuigen defensie (registratie)|w|defensievoertuig;vliegtuig defensie;marineschip;registratienummer toestel;staartnummer
def-onderhoud|Onderhoud, technische status en beschikbaarheid materieel|w|onderhoudsstatus;technische staat;inzetbaarheid materieel;beschikbaarheid materieel;onderhoudslog
def-voorraad-logistiek|Voorraden en logistieke ketens defensie|w|logistiek defensie;voorraadniveau;bevoorrading;logistieke keten;depotvoorraad
def-aanschaf|Materieelprojecten en defensie-investeringen|w|materieelproject;dmp;investeringsproject defensie;projectbrief;dmo
def-industrie|Defensie-industrie en leveranciers (gerubriceerd)|w|defensie leverancier;industriesamenwerking;defensieleverancier;compensatieorder;industriepartner
def-offsets|Compensatieorders en industriele participatie|w|compensatieorder;industriele participatie;offset;dbm
def-vastgoed-terrein|Defensieterreinen, kazernes en schietterreinen|w|defensieterrein;kazerne;oefenterrein;schietterrein;vliegbasis;locatie defensie
def-vastgoed-verontreiniging|Bodemverontreiniging en milieueffecten defensieterreinen|w|bodemverontreiniging defensie;milieuvergunning defensie;pfas defensie;schietbaan sanering
def-operaties-inzet|Operaties, missies en inzetplannen|s|operatieplan;missieplan;inzetplan;opso;opplan;crisisbeheersingsoperatie
def-operaties-resultaat|Operationele rapportages en evaluaties|s|operationeel rapport;sitrep;lessons learned;missierapport;evaluatie operatie
def-operaties-slachtoffers|Burgerslachtoffers en incidenten tijdens inzet|b|burgerslachtoffer;incident inzet;schade operatie;civil casualty
def-doelen|Doelenlijsten en targeting|s|targeting;doelenlijst;doelbepaling;targeting cell;kinetisch doel
def-locaties-eenheden|Locatie en bewegingen van eenheden|s|eenheidsbeweging;positie eenheid;stationering;stationeringsplan;locatie schip
def-oefeningen|Oefeningen en trainingen met bondgenoten|w|oefening;oefenplan;multinationale oefening;joint exercise;veldoefening
def-navo-verplichtingen|NAVO-capaciteiten en defensieplanning|s|navo capaciteit;defensieplanning;capaciteitsdoel;nato capability;force goal
def-krijgsmacht-paraatheid|Paraatheid en gereedheid van eenheden|s|paraatheid;gereedheid;readiness;mobilisatieplan;inzetgereedheid
def-mivd-bronnen|Bronnen en operaties MIVD|s|mivd;militaire inlichtingen;mivd bron;sigint;militaire inlichtingen- en veiligheidsdienst|Wet op de inlichtingen- en veiligheidsdiensten 2017
def-mivd-rapporten|Inlichtingenrapporten en dreigingsanalyses defensie|s|inlichtingenrapport;dreigingsanalyse defensie;mivd analyse;militaire dreiging
def-mivd-personeel|MIVD-medewerkers en kandidaten|s|mivd medewerker;mivd personeel;mivd kandidaat;mivd sollicitant
def-cyber-operaties|Cyberoperaties en cyberweerbaarheid defensie|s|cyberoperaties;defensie cyber;dcc;cyber command;offensieve cyber
def-cyber-systemen|Netwerken en systemen defensie (beveiligingsplannen)|s|defensienetwerk;defensiesysteem;secure netwerk;systeembeveiligingsplan;gerubriceerd netwerk
def-satelliet|Satelliet- en ruimtegegevens defensie|s|satellietdata;ruimtevaart defensie;satcom;beeldmateriaal satelliet;gps defensie
def-luchtruim|Luchtruimbewaking en radargegevens|s|radardata;luchtruimbewaking;luchtverkeer militair;radarbeeld;luchtruimschending
def-maritiem|Maritieme beeldvorming en scheepsbewegingen|s|maritiem beeld;scheepsbewegingen;ais defensie;maritieme domain awareness
def-explosieven|Explosievenopruiming en vondsten|w|explosieven;eod;opruiming;ontploffingsgevaar;bommenregister
def-marechaussee|Taken Koninklijke Marechaussee: grenzen en luchthavens|b|marechaussee;grenscontrole;kmar;luchthavenbeveiliging;grensbewaking;vreemdelingentoezicht
def-marechaussee-politie|Politie- en opsporingsgegevens Koninklijke Marechaussee|b|marechaussee proces-verbaal;kmar opsporing;gerechtelijk kmar;marechaussee politiegegevens|Wet politiegegevens
def-marechaussee-bewaken|Bewaken en beveiligen door de marechaussee|s|marechaussee beveiliging;koninklijk huis beveiliging;beveiligde objecten;bewaking paleis
def-bevoorrading-contracten|Contracten voor defensiebehoeften (inkoop gerubriceerd)|w|defensiecontract;inkoop defensie;leveringsovereenkomst;ministeriele goedkeuring defensie
def-krijgsrecht|Militair strafrecht en onderzoeken Militaire Kamer|b|militaire kamer;krijgsraad;militair rechtspraak;krijgsgevangene;militair recht
def-luchtvaart-incident|Vliegveiligheid en onderzoek defensievliegtuigen|w|vliegveiligheid;luchtvaartongeval defensie;onderzoek vliegtuig;mil air accident;ongeval militair vliegtuig`);

  d('r-ez-bedrijven', 'Economie: bedrijven, subsidies en ondernemen (EZ/RVO)', 'KVK/Handelsregister, subsidies RVO, innovatie, startups, octrooien, ondernemersloket');
  r(`kvk-nummer|KVK-nummer en vestigingsnummer|w|kvk;kvk-nummer;kvknummer;vestigingsnummer;rsin;chamber of commerce|Handelsregisterwet 2007
kvk-handelsregister|Handelsregister: inschrijving en rechtsvorm|o|handelsregister;inschrijving;rechtsvorm;bedrijfsnaam;handelsnaam;sbi-code;sbi
kvk-bestuurders|Bestuurders en gevolmachtigden (UBO-register en handelsregister)|p|bestuurder;gevolmachtigde;ubo;uiteindelijk belanghebbende;bestuurder rechtspersoon
kvk-ubo-register|UBO-register en uiteindelijk belanghebbenden|p|ubo-register;uiteindelijk belanghebbende;ubo gegevens;beneficial owner;belang percentage
kvk-jaarrekeningen|Gedeponeerde jaarrekeningen|o|jaarrekening;deponering jaarrekening;balans;winst- en verliesrekening;annual accounts
kvk-faillissement|Faillissementen, surseances en schuldsanering|p|faillissement;surseance;schuldsanering;wsnp;insolventie|Faillissementswet
ondernemers-subsidie-rvo|Subsidieaanvragen en beschikkingen RVO|w|rvo;subsidieaanvraag;subsidiebeschikking;subsidienummer;aanvraagnummer
subsidie-innovatie|Innovatie- en MIT-subsidies|w|mit;wbso;innovatiebox;innovatiekrediet;rd-subsidie;innovation subsidy
wbso-gegevens|WBSO: S&O-uren en projecten|w|wbso;s&o;speur- en ontwikkelingswerk;rd-uren;afdrachtvermindering|Wet bevordering speur- en ontwikkelingswerk
subsidie-duurzaam|Subsidies duurzaamheid en energiebesparing (SDE++, ISDE)|w|sde++;sde;isde;eia;mia;vamil;energie-investeringsaftrek
subsidie-verantwoording|Verantwoording en vaststelling subsidies|w|verantwoording subsidie;vaststelling;accountantsverklaring subsidie;subsidievaststelling
subsidie-terugvordering|Terugvordering en fraude subsidies|w|terugvordering subsidie;subsidiefraude;onterecht ontvangen subsidie
subsidie-saaminformatie|Gegevens projectpartners en consortia|w|consortium;projectpartner;penvoerder;samenwerkingsverband
starters-ondernemers|Starters en ondernemingsplannen|p|startende ondernemer;ondernemingsplan;startup;starter;business plan
ondernemers-kredieten|Garantie- en kredietregelingen (BMKB, Qredits)|w|bmkb;garantie ondernemers;microkrediet;qredits;borgstelling
corona-steunregelingen|Coronasteun (TVL, NOW, TOZO)|p|tvl;now steun;tozo;tegemoetkoming vaste lasten;noodmaatregel;coronasteun
octrooien|Octrooien, merken en intellectueel eigendom (Octrooicentrum)|o|octrooi;patent;octrooinummer;rvo octrooicentrum;intellectueel eigendom
ip-aanvragers|Octrooiaanvragers en uitvinders|p|uitvinder;octrooiaanvrager;inventor;patentaanvrager
bedrijventerreinen|Bedrijventerreinen en vestigingsklimaat|o|bedrijventerrein;vestigingsklimaat;kavel;industrieterrein
buitenlandse-investeringen|Investeringstoets en buitenlandse overnames (Bureau Toetsing)|w|investeringstoets;btin;vifo;overname;buitenlandse investering|Wet Vifo
vifo-meldingen|Meldingen vitale aanbieders en overnames|w|vifo melding;overname vitale aanbieder;zeggenschap melding;btiv
bedrijfsgegevens-financieel|Financiele gegevens van bedrijven in subsidiedossiers|w|omzet onderneming;winst onderneming;bedrijfsresultaat;financiele positie;liquiditeit
bedrijfsgeheim|Bedrijfsvertrouwelijke gegevens (bedrijfsgeheimen)|w|bedrijfsgeheim;handelsgeheim;vertrouwelijk bedrijfsgegeven;bedrijfsvertrouwelijk|Wet bescherming bedrijfsgeheimen
mkb-onderzoek|MKB-monitor en ondernemerspanel|o|mkb monitor;ondernemerspanel;enquete ondernemers;mkb onderzoek
topsectoren|Topsectoren en publiek-private samenwerking|o|topsector;ppp;publiek-private samenwerking;tki;roadmap
sociaal-ondernemen|Sociaal ondernemerschap en keurmerken|o|sociaal ondernemen;keurmerk;maatschappelijk verantwoord ondernemen;mvo
vreemdelingen-ondernemers|Zelfstandigen en ondernemers uit het buitenland (vestigingsbeoordeling)|p|zelfstandige vreemdeling;startup visum;investeerder;ondernemer buitenland;ondernemersbeoordeling
eu-subsidies|EU-subsidies en structuurfondsen|w|efro;esf;structuurfonds;eu subsidie;europees subsidie;interreg
beroepskwalificaties|Beroepskwalificaties en erkenningen|p|beroepskwalificatie;erkenning beroepskwalificatie;beroepserkenning;diploma-erkenning
ondernemingsraad-registers|Registers ondernemingsraden en cao's|o|ondernemingsraad;cao register;algemeen verbindend verklaring;avv`);

  d('r-ez-toezicht', 'Economie: toezicht (ACM, RDI, keuringen) en statistiek', 'Mededinging, consumentenbescherming, telecom, energiemarkt, digitale infrastructuur, product- en meetveiligheid');
  r(`acm-concentraties|Concentratiemeldingen (fusies en overnames)|w|concentratiemelding;fusie;overnamemelding;acm concentratie;merger notification|Mededingingswet
acm-kartelonderzoek|Kartel- en mededingingsonderzoeken|w|kartelonderzoek;mededinging;acm onderzoek;kartelzaak;boeteonderzoek|Mededingingswet
acm-klachten-consument|Meldingen en klachten consumenten (ConsuWijzer)|p|consuwijzer;consumentenklacht;melding acm;klacht consument;acm melding
acm-handhaving|Handhavingszaken en boetebesluiten|w|boetebesluit;handhaving acm;last onder dwangsom;sanctiebesluit;handhavingsverzoek
acm-telecom|Telecomtoezicht, nummers en aanbieders|w|telecomaanbieder;nummerbeheer;notificatie telecom;telecomtoezicht;tarieftoezicht
acm-post|Postvervoer en universele dienst|w|postbezorging;universele dienst;postnl;brievenpost toezicht
acm-energie|Netbeheer, tarieven en vergunningen energie|w|netbeheerder;nettarief;tarievenbesluit;energievergunning;leveringsvergunning;rendementsgrens
acm-spoor-vervoer|Toegang spoorinfrastructuur en reiziger|w|spoortoezicht;spoortoegang;ov-reiziger rechten;vervoersconcessie
acm-consumentenrecht|Consumentenbescherming en misleidende reclame|w|misleidende reclame;consumentenrecht;oneerlijke handelspraktijk;consumentenbescherming
ap-meldingen|Datalekmeldingen en meldingen Autoriteit Persoonsgegevens|p|datalek;datalekmelding;meldplicht datalekken;ap melding;personal data breach|Algemene verordening gegevensbescherming
ap-fg|Functionaris voor de gegevensbescherming (FG) en registers|p|functionaris gegevensbescherming;verwerkingsregister;dpo;register van verwerkingen
ap-klachten|Klachten en handhavingsverzoeken privacy|p|privacyklacht;handhavingsverzoek;ap klacht;gegevensbescherming klacht
ap-dpia|DPIA's en voorafgaande raadplegingen|w|dpia;privacy impact assessment;gegevensbeschermingseffectbeoordeling;voorafgaande raadpleging
rdi-telecom|Radiofrequenties en vergunningen (Agentschap Telecom/RDI)|w|frequentie;radiozendmachtiging;frequentievergunning;rdi;radiospectrum;zendmachtiging
rdi-keuring|Keuringen elektrische producten en CE-markering|w|ce-markering;emc;radioapparatuur;conformiteit;rdi toezicht;productkeuring
rdi-digitaal|Toezicht digitale infrastructuur (clouddiensten, DNS)|w|digitale dienstverlener;cloudaanbieder toezicht;vertrouwensdienst;dns toezicht;nis toezicht
rdi-ict-incidenten|Incidentmeldingen digitale infrastructuur|w|incidentmelding;storingsmelding;beschikbaarheidsstoring;internet storing;telecomincident
rdi-vertrouwensdiensten|Vertrouwensdiensten: certificaten en e-handtekeningen|w|vertrouwensdienst;e-handtekening;gekwalificeerd certificaat;tijdstempel;elektronische handtekening
nmi-meet|Meetinstrumenten en ijking (NMi, Metrologie)|o|ijking;meetinstrument;ijkbewijs;metrologie;weegschaal keuring
agentschap-ttw|Toezicht op bedrijfsvoering en internetaanbieders|w|isp;internetaanbieder;internettoezicht;domeinnaam toezicht;domeinnamen
cbs-statistiek-ez|Statistische gegevens in opdracht van EZ|o|statistisch;statline;amtelijke statistiek;kerncijfers;cbs tabel
consumentenautoriteit-reviews|Online platforms, reviews en digitale diensten|w|dsa;dsc;online platform;reviews;dark patterns;marktplaats toezicht
nationaal-toezicht-ai|Toezicht op AI-systemen (hoog risico)|w|ai-act;hoog risico ai;ai systeem;ai-register;algoritmeregister
algoritmeregister|Algoritmeregister overheid|o|algoritmeregister;algoritme;ai-toepassing overheid;transparantie algoritme
open-data-overheid|Open data overheid (data.overheid.nl)|o|open data;data.overheid.nl;dataset;opendata;open data portaal
inspectie-ei-toezicht|Producten, speelgoed en consumentenveiligheid (NVWA/ACM)|w|productveiligheid;speelgoed;terugroepactie;rapex;safety gate
kansspelautoriteit|Kansspelvergunningen en spelersgegevens|p|kansspel;speler;cruks;spelersregistratie;uitsluitingsregister;kansspelvergunning|Wet op de kansspelen
kansspel-uitsluiting|Uitsluitingsregister kansspelen (Cruks)|b|cruks;uitsluiting kansspel;gokverslaving;spelverslaafd;zelfuitsluiting
kansspel-meldingen|Meldingen ongebruikelijke transacties door aanbieders|p|ongebruikelijke transactie;gokken verdacht;witwassen kansspel;mt kansspel
auditdienst-rijk|Auditrapporten en ondernemersonderzoek|w|auditrapport;onderzoeksrapport rijk;rekenkamerrapport;verantwoordingsonderzoek`);

  d('r-kgg-energie', 'Klimaat, energie, emissies en mijnbouw', 'Energiedata, emissieregistraties, CO2, gaswinning, mijnbouw, kernenergie, klimaatbeleid');
  r(`energie-verbruik-meter|Energieverbruik per aansluiting (slimme meter)|p|slimme meter;meterstand;energieverbruik;kwh;m3 gas;verbruiksgegevens;ean-code|Elektriciteitswet 1998
energie-aansluitregister|Aansluitingenregister (EAN)|p|ean;aansluitregister;aansluitadres energie;ean code;c-ean
energie-grootverbruikers|Grootverbruik en industriele energiedata|w|grootverbruiker;industrieel energieverbruik;energieverbruik bedrijf;verbruiksprofiel bedrijf
energie-netcongestie|Netcongestie en netcapaciteit|w|netcongestie;netcapaciteit;wachtrij aansluiting;transportschaarste;congestiegebied
energie-leveranciers|Energieleveranciers en overstapgegevens|p|energieleverancier;overstap leverancier;contractdatum energie;energiecontract;leveranciersswitch
energie-prijsplafond|Energietoeslag en prijsplafond-compensatie|p|energietoeslag;prijsplafond;energiecompensatie;eenmalige energietoeslag;tegemoetkoming energie
energie-armoede|Energiearmoede en afsluitingen|b|energiearmoede;afsluiting energie;betalingsachterstand energie;schuld energie
energie-opwek|Opwekinstallaties, zonnepanelen en terugleveringen|p|zonnepanelen;terugleveren;opwekking;installatie opwek;salderingsregeling;pv-installatie
energie-productie-register|Productie-installaties en garanties van oorsprong|w|garantie van oorsprong;productie-installatie;gvo;certificaat groene stroom;cerificaat
energie-warmtenet|Warmtenetten, aansluitingen en tarieven|w|warmtenet;warmtebedrijf;warmtetarief;stadsverwarming;warmtebron|Warmtewet
energie-bronnen|Aardgasvoorziening, winning en leveringszekerheid|w|gaswinning;leveringszekerheid;gasvoorraad;gasopslag;groningen gas;nam
mijnbouw-vergunningen|Mijnbouwvergunningen en opsporing|w|mijnbouwvergunning;winningsvergunning;opsporingsvergunning;boorlocatie;mijnbouw|Mijnbouwwet
mijnbouw-boringen|Boorgegevens en geologische data (DINOloket)|w|boring;boorgat;dinoloket;geologisch;seismisch;ondergrond;nlog
mijnbouw-schade|Schademeldingen mijnbouw en aardbevingen|p|schademelding;aardbevingsschade;ibn;groningen schade;instituut mijnbouwschade;versterking woning
mijnbouw-versterking|Versterkingsoperatie en woningbeoordeling Groningen|p|versterking;ngo;nationaal coordinator groningen;woning versterken;veiligheidsbeoordeling woning
mijnbouw-trillingen|Aardbevingsmetingen en seismologische data|o|aardbeving;trillingsmeting;seismometer;seismologie;knmi aardbeving
mijnbouw-schadevergoeding|Schadevergoedingsuitkeringen en taxaties|p|schadevergoeding;taxatie schade;uitkering schade;nationaal programma groningen;herstel schade
mijnbouw-opslag|CO2-opslag en gasopslag vergunningen|w|co2-opslag;ccs;opslagvergunning;porthos;aramis;opslagcomplex
emissie-co2-ets|Emissiehandel (ETS): inrichtingen, rapporten en rechten|w|ets;emissiehandel;emissierechten;co2-uitstoot;emissie-eenheden;nea|Wet milieubeheer
emissie-rapportage|Emissieverslagen en monitoringplannen bedrijven|w|emissieverslag;monitoringprotocol;co2-verslag;emissiejaarverslag;uitstoot bedrijf
emissie-registratie|Emissieregistratie en Nationale Emissie Inventaris|o|emissieregistratie;ner;emissiegegevens;luchtverontreiniging;pollutant release;prtr
emissie-stikstof|Stikstofdepositie en AERIUS-berekeningen|w|stikstofdepositie;aerius;stikstofrekenmodel;depositie;stikstofuitstoot;aerius calculator
emissie-broeikasgas|Broeikasgasinventarisatie en klimaatrapportage|o|broeikasgas;klimaatrapportage;klimaatmonitor;co2-equivalent;co2-footprint
klimaat-maatregelen|Klimaatmaatregelen en klimaatakkoordvoortgang|o|klimaatakkoord;klimaatmaatregel;klimaatdoelen;voortgang klimaat;klimaatbeleid
klimaat-wind-op-zee|Windparken op zee: kavels, tenders en netaansluitingen|w|wind op zee;windpark;kavelbesluit;tender wind;offshore wind;tennet
klimaat-waterstof|Waterstofprojecten en infrastructuur|w|waterstof;hydrogen;waterstofproject;waterstofnet;h2 waterstof
klimaat-biomassa|Biomassa en duurzaamheidscertificering|w|biomassa;duurzaamheidscertificaat;rendabele biomassa;houtpellets;sustainable biomass
klimaat-hernieuwbaar-verplichting|Jaarverplichting hernieuwbare energie vervoer (HBE)|w|hbe;jaarverplichting;hernieuwbare brandstofeenheden;ret;brandstofleverancier
kernenergie-vergunning|Kernenergie: vergunningen, splijtstof en bronnen|w|kernenergie;kerncentrale;splijtstof;kernenergiewet vergunning;radioactieve bron|Kernenergiewet
kernenergie-straling|Stralingsbescherming en dosimetrie (ANVS)|b|stralingsdosis;anvs;stralingswerker;dosimetrie;straling;stralingsbelasting|Kernenergiewet
kernenergie-afval|Radioactief afval (COVRA) en transporten|w|radioactief afval;covra;transport radioactief;afvalregister radioactief;opslag kernafval
kernenergie-beveiliging|Fysieke beveiliging kernmateriaal|s|beveiliging kerncentrale;kernmateriaal;nucleaire beveiliging;dreigingsscenario nucleair
energie-crisis|Energiecrisis, noodplannen en leveringsprioriteiten|w|gascrisis;noodplan gas;afschakelplan;energiecrisis;bescherming afnemers
duurzaam-bedrijven|Energiebesparingsplicht en energierapportages bedrijven|w|energiebesparingsplicht;eed;informatieplicht energiebesparing;erkende maatregelen;energie-audit
vervoer-energie|Laadinfrastructuur en laadpassen|p|laadpaal;laadpas;laadsessie;oplaadpunt;ev-laden;chargepoint
klimaatfonds|Klimaatfonds en gelden voor transitie|w|klimaatfonds;transitiefonds;investering klimaat;groenfonds
groene-groei|Groene groei: subsidies, projecten en deelnemers|w|groene groei;groeifonds;duurzame innovatie;project groeifonds`);

  d('r-fin-rijk', 'Financien: rijksbegroting, schatkist en staatsdeelnemingen', 'Begroting, verantwoording, Agentschap, Dienst Uitvoering Subsidies, financiele markten');
  r(`begroting-ramingen|Rijksbegroting en ramingen|o|rijksbegroting;miljoenennota;begrotingswet;suppletoire begroting;begrotingsraming
begroting-artikel|Begrotingsartikelen en uitgaven per beleidsartikel|o|begrotingsartikel;beleidsartikel;uitgavenplafond;begrotingsstaat;artikelnummer begroting
begroting-verantwoording|Jaarverslagen en departementale verantwoording|o|jaarverslag rijk;departementale verantwoording;rijksjaarverslag;saldibalans;verantwoordingsstaat
begroting-eigen-risico|Risicoregelingen en garanties van het Rijk|w|rijksgarantie;risicoregeling;borgstelling rijk;garantieverlening;staatsgarantie
schatkist-bankieren|Schatkistbankieren en leningen decentrale overheden|w|schatkistbankieren;rekening-courant schatkist;leningen schatkist;schatkistrekening;lening decentrale overheid
staatsschuld|Staatsschuld, uitgifte en Dutch State Treasury Agency|o|staatsschuld;dsta;obligatie;dsl;staatsobligatie;rentelast|Comptabiliteitswet 2016
staatsdeelnemingen|Staatsdeelnemingen en aandeelhoudersgegevens|w|staatsdeelneming;aandeelhouder staat;deelneming;kapitaalverstrekking;beleggingsportefeuille
rijkscomptabiliteit|Betalingsverkeer, ingangsdocumenten en rijksboekhouding|w|rijksboekhouding;betalingsopdracht;ingangsdocument;kasstroom rijk;rekening rijk
financieel-toezicht|Toezicht financiele markten (AFM/DNB): vergunningen|w|afm;dnb;vergunning bank;toezicht financiele markten;kapitaalbuffer;prudentieel toezicht|Wet op het financieel toezicht
financieel-wwft-melding|Meldingen ongebruikelijke transacties (FIU-Nederland)|b|fiu;ongebruikelijke transactie;melding witwassen;unusual transaction;verdachte transactie|Wet ter voorkoming van witwassen en financieren van terrorisme
financieel-wwft-klant|Cliëntonderzoek en integriteitsgegevens financiele instellingen|p|clientonderzoek;kyc;know your customer;cdd;klantonderzoek;pep
financieel-pep|Politiek prominente personen (PEP-lijsten)|p|pep;politically exposed person;prominente persoon;pep screening
financieel-sanctie-toezicht|Sanctietoezicht financiele instellingen|b|sanctiescreening;screening sancties;tegoed bevriezen;sanctielijst check
financieel-beleggers|Beleggers en beleggingsportefeuilles|p|belegger;beleggingsrekening;portefeuille;effectenrekening;beleggingsadvies
financieel-pensioen|Pensioenfondsen en pensioenaanspraken (toezicht)|p|pensioenfonds;pensioenaanspraak;pensioenuitvoerder;pensioenbedrag;pensioen overzicht
financieel-pensioenregister|Pensioenregister en mijn pensioenoverzicht|p|pensioenregister;mijnpensioenoverzicht;pensioenoverzicht;stichting pensioenregister;pensioengegevens
financieel-hypotheek|Hypotheekgegevens en hypotheekregistratie|p|hypotheek;hypotheeksom;hypotheekverstrekker;hypotheekrente;lening onder woning
financieel-bankrekening|Bankrekeningnummers en rekeninggegevens|p|iban;bankrekening;rekeningnummer;bic;ibannummer;rekeninghouder
financieel-bankrekeningregister|Centraal Aanspreekpunt Rekeninggegevens (CAR)|p|bankrekening register;car;centraal aanspreekpunt;rekeninginformatie;rekeningenregister
financieel-krediet|Kredietregistratie (BKR) en schulden|p|bkr;kredietregistratie;krediet;lening;betalingsachterstand;negatieve registratie
financieel-schuldhulp|Schuldhulpverlening en schuldsanering|b|schuldhulpverlening;schuldsanering;problematische schuld;schuldenaar;saneringskrediet
financieel-verzekering|Verzekeringsgegevens en polissen|p|polis;verzekeraar;verzekeringsnemer;polisnummer;premie;verzekerde
financieel-klacht|Klachten Kifid en financiele geschillen|p|kifid;financiele klacht;geschillencommissie;klachtdossier bank;bindend advies
financieel-beschikkingen-fiscaal|Fiscale beleidsbesluiten en rulings|w|fiscale ruling;vooroverleg;advance tax ruling;apa;beleidsbesluit fiscaal
financieel-btw-eu|Btw-identificatienummers en intracommunautaire prestaties|w|btw-id;btw-nummer;icp;intracommunautair;vat id;vies
financieel-subsidieregistratie|Registratie uitgaven en subsidies (open data rijksoverheid)|o|subsidieregister;uitgaven overheid;rijksoverheid financiering;open data begroting
financieel-staatsloterij|Staatsloterij, loterijvergunningen en spelers|p|staatsloterij;loterij;loterijdeelnemer;lotnummer;prijswinnaar
financieel-muntgeld|Muntwezen en circulatie|o|munten;muntwezen;bankbiljetten;circulatie
financieel-rijksdienst-schadevergoeding|Schadevergoedingen en verzoeken tegemoetkoming (Rijk)|p|tegemoetkoming schade;schadeclaim rijk;aansprakelijkstelling rijk;schadeafhandeling
financieel-bezwaar-rijk|Bezwaar- en beroepsdossiers bij het Rijk|p|bezwaarschrift;beroepschrift;bezwaardossier;hoorzitting;beslissing op bezwaar
financieel-kosten-onderzoeken|Onderzoek naar belastingconstructies en offshore (Panama papers)|b|offshore;belastingconstructie;paradise papers;brievenbusfirma;tax haven
financieel-regeringscommissaris|Reisbeheer rijksfinancien en schuldenaren|w|reisbeheer;rijksschuld;rijksdebiteuren;oninbaar;kwijtschelding rijk`);

  d('r-belastingdienst', 'Belastingdienst: aangiften, heffing, inning en invordering', 'Inkomstenbelasting, loonheffingen, vennootschapsbelasting, btw, accijns, erf- en schenkbelasting, invordering');
  r(`bd-bsn-fiscaal|Fiscaal nummer, BSN en RSIN|p|fiscaal nummer;bsn;rsin;btw-nummer;fiscaalnummer;loonheffingennummer|Algemene wet inzake rijksbelastingen
bd-ib-aangifte|Aangifte inkomstenbelasting|p|aangifte ib;inkomstenbelasting;ib-aangifte;belastingaangifte;aangifte inkomstenbelasting;box 1|Wet inkomstenbelasting 2001
bd-ib-box1|Inkomen uit werk en woning (box 1)|p|belastbaar inkomen;box 1;inkomen uit werk;verzamelinkomen;winst uit onderneming;resultaat overige werkzaamheden
bd-ib-box2|Aanmerkelijk belang (box 2)|p|box 2;aanmerkelijk belang;dividend;aanmerkelijk belang winst;ab-inkomen
bd-ib-box3|Sparen en beleggen (box 3)|p|box 3;vermogen;rendementsgrondslag;spaargeld;beleggingen;vermogensrendementsheffing;heffingsvrij vermogen
bd-ib-aftrek|Aftrekposten en heffingskortingen|p|aftrekpost;heffingskorting;hypotheekrenteaftrek;giftenaftrek;zorgkosten aftrek;algemene heffingskorting
bd-ib-eigen-woning|Eigen woning en hypotheekrente|p|eigenwoningforfait;eigen woning;hypotheekrente;woz-waarde aangifte;eigenwoningregeling
bd-ib-gift|Giften aan goede doelen en ANBI|p|gift;anbi;periodieke gift;giften;giftenaftrek;belastingaftrek goede doelen
bd-ib-partner|Fiscaal partner en gezinssamenstelling|p|fiscaal partner;fiscale partner;partner;toeslagpartner;samenwonend;samenstelling gezin
bd-ib-voorlopige|Voorlopige aanslag en teruggaaf|p|voorlopige aanslag;voorlopige teruggaaf;aanslag;definitieve aanslag;naheffing;navordering
bd-ib-aanslag|Aanslagen en beschikkingen|p|aanslagnummer;beschikking;aanslagbiljet;beschikkingsnummer;aanslagjaar
bd-inkomensgegevens|Inkomensgegevens (verzamelinkomen, toetsingsinkomen)|p|verzamelinkomen;toetsingsinkomen;inkomen vorig jaar;jaarinkomen;brutoinkomen;gezamenlijk inkomen
bd-voorinvullen|Vooraf ingevulde aangifte (gegevens van derden)|p|vooraf ingevulde aangifte;jaaropgave;werkgeversgegevens;derdengegevens;bankgegevens aangifte
bd-loonheffing|Loonheffingen en aangifte loonheffingen|w|loonheffing;loonaangifte;loonbelasting;aangifte loonheffingen;loonheffingennummer;premie volksverzekeringen
bd-loon-polis|Polisadministratie en inkomstenverhouding (BD-zijde)|p|inkomstenverhouding;loonbedrag;dienstbetrekking;polisadministratie;werkgever werknemer
bd-vpb|Vennootschapsbelasting: aangiften en aanslagen|w|vennootschapsbelasting;vpb;aangifte vpb;winstbepaling;fiscale eenheid;belastbaar bedrag vpb|Wet op de vennootschapsbelasting 1969
bd-btw|Omzetbelasting: aangiften en teruggaaf|w|btw;omzetbelasting;btw-aangifte;btw-teruggave;btw tarief;vat return;btw aangifte|Wet op de omzetbelasting 1968
bd-btw-ok|Btw-opgaven en ICP-opgaven|w|icp-opgave;opgaaf intracommunautaire prestaties;btw-opgave;btw periode
bd-ondernemers|Fiscale ondernemersgegevens en investeringsaftrek|w|ondernemersaftrek;kia;zelfstandigenaftrek;mkb-winstvrijstelling;startersaftrek;kleinschaligheidsinvesteringsaftrek
bd-accijns|Accijns en verbruiksbelastingen|w|accijns;verbruiksbelasting;accijnsgoederen;accijnsaangifte;accijnsplichtige;energiebelasting
bd-overdrachtsbelasting|Overdrachtsbelasting en vrijstellingen|p|overdrachtsbelasting;verkrijging onroerend;startersvrijstelling;overdrachtsaangifte;woning koper
bd-erf-schenk|Erf- en schenkbelasting|p|erfbelasting;schenkbelasting;nalatenschap;aangifte nalatenschap;schenking;aangifte erfbelasting|Successiewet 1956
bd-motorrijtuigen|Motorrijtuigenbelasting (MRB), BPM en kentekens|p|mrb;motorrijtuigenbelasting;bpm;wegenbelasting;belasting kenteken;bpm-aangifte
bd-bpm|BPM-aangiften en teruggaven import- en exportauto's|p|bpm-aangifte;brpm;bpm teruggave;importauto;export auto
bd-vliegbelasting|Belastingen op milieu en vlieg-/verpakkingsbelasting|w|vliegbelasting;verpakkingenbelasting;kolenbelasting;afvalstoffenbelasting;vliegtaks
bd-kansspelbelasting|Kansspelbelasting en prijzen|p|kansspelbelasting;speelwinst;prijs loterij;gokbelasting
bd-internationaal|Internationale fiscale gegevens (CRS, DAC, FATCA)|p|crs;dac6;dac7;fatca;buitenlands rekeningnummer;automatische uitwisseling;tin
bd-landen-uitwisseling|Uitwisseling met buitenlandse belastingdiensten|w|uitwisseling buitenland;inlichtingenverzoek buitenland;country-by-country;cbcr;belastingverdrag
bd-controle|Controles, boekenonderzoeken en risicoselectie|b|boekenonderzoek;controle;risicoselectie;steekproef;fiscaal onderzoek;selectie controle
bd-fraude|Fiscale fraude, boeten en strafzaken|b|fiscale fraude;boete belastingdienst;vergrijpboete;opzet;strafrechtelijk fiscaal;verzuimboete|Algemene wet inzake rijksbelastingen
bd-handhaving-aankoop|Handhavingsconvenanten en horizontaal toezicht|w|horizontaal toezicht;handhavingsconvenant;tax control framework;individueel convenant
bd-invordering|Invordering: betalingsregelingen en betalingsachterstanden|p|invordering;betalingsregeling;betalingsachterstand;belastingschuld;openstaand bedrag;aanmaning;dwangbevel|Invorderingswet 1990
bd-beslag|Beslagleggingen en executoriale verkoop|b|beslag;derdenbeslag;beslaglegging;executie;loonbeslag;beslagvrije voet
bd-kwijtschelding|Kwijtschelding en uitstel van betaling|b|kwijtschelding;uitstel van betaling;betalingsproblemen;uitstel;betalingsonmacht
bd-faillissement-fiscaal|Faillissement en saneringsregelingen belastingschuld|b|fiscus faillissement;boedel;preferente vordering;fiscale vordering faillissement
bd-heffingsrente|Rente en dwangsommen belastingdienst|p|belastingrente;heffingsrente;invorderingsrente;dwangsom;rente fiscaal
bd-bezwaar-beroep|Bezwaar, beroep en hoger beroep fiscaal|p|bezwaar belasting;beroep belastingkamer;fiscaal geschil;uitspraak bezwaar;beroepschrift belasting
bd-risico-indicatoren|Risicoprofielen, risicomodellen en algoritmen|b|risicoprofiel;risicomodel;risicoscore;selectiemodel;fraude-indicator
bd-fsv|Fraude Signalering Voorziening en zwarte lijsten|b|fsv;fraudesignalering;signaalfraude;fraude register;zwarte lijst
bd-medewerker-selectie|Gegevens over medewerkers en inzage dossiers (logging)|p|autorisatie medewerker;raadpleging dossier;inzage log;toegangslog belasting
bd-nationaliteit-fiscaal|Nationaliteit en herkomstgegevens in fiscale systemen|b|tweede nationaliteit;dubbele nationaliteit;herkomst belastingplichtige;geboorteland aangifte
bd-wet-arbeid|Fiscale gegevens zelfstandigen zonder personeel en schijnzelfstandigheid|p|zzp;schijnzelfstandigheid;vaar-verklaring;wet dba;dba;modelovereenkomst;zelfstandige
bd-grensarbeiders|Grensarbeiders en buitenlands belastingplichtigen|p|grensarbeider;buitenlandse belastingplichtige;kwalificerende buitenlandse belastingplicht;woonland
bd-buitenlands-inkomen|Inkomen uit het buitenland en verdragsregelingen|p|buitenlands inkomen;dubbele belasting;ontheffing dubbele belasting;buitenlandse bron;foreign income
bd-pensioen-lijfrente|Pensioen- en lijfrentepremies|p|lijfrentepremie;pensioenpremie;jaarruimte;reserveringsruimte;lijfrente;pensioenaftrek
bd-studieschuld-aftrek|Studieschuld en uitgaven voor onderwijs|p|scholingsuitgaven;studieschuld;aftrek studiekosten;uitgaven onderwijs;stufi aftrek
bd-zorg-aftrek|Specifieke zorgkosten en uitgaven voor inkomensvoorzieningen|b|specifieke zorgkosten;aftrek ziektekosten;buitengewone uitgaven;chronisch zieken aftrek;gehandicaptenaftrek
bd-kinderopvang-fiscaal|Kinderopvang en kinderen in fiscale gegevens|p|kinderopvang aangifte;kinderen aangifte;kindgebonden;kindertoeslag fiscaal
bd-brieven-communicatie|Brieven, berichten en contacten met de Belastingdienst|p|brief belastingdienst;mijn belastingdienst;berichtenbox belasting;telefoongesprek belasting;contactmoment`);

  d('r-toeslagen', 'Toeslagen en Dienst Toeslagen', 'Kinderopvangtoeslag, zorgtoeslag, huurtoeslag, kindgebonden budget, herstel toeslagenaffaire');
  r(`ts-aanvraag-gegevens|Toeslagaanvragen en toeslagjaren|p|toeslagaanvraag;toeslagjaar;aanvraag toeslag;toeslagnummer;aanvraagnummer toeslag|Algemene wet inkomensafhankelijke regelingen
ts-kinderopvangtoeslag|Kinderopvangtoeslag|p|kinderopvangtoeslag;kot;opvanguren;uurtarief kinderopvang;opvangtoeslag|Wet kinderopvang
ts-kinderopvang-aanbieder|Kinderopvangorganisaties en landelijk register (LRK)|w|lrk;kinderopvang aanbieder;landelijk register kinderopvang;locatie kinderopvang;lrk-nummer
ts-kinderopvang-uren|Opvanguren en facturen kinderopvang|p|opvanguren;factuur kinderopvang;gastouder;bso;kdv;uren per maand
ts-zorgtoeslag|Zorgtoeslag|p|zorgtoeslag;zorgverzekering toeslag;standaardpremie;zorgtoeslag aanvraag;zorgtoeslagbedrag
ts-huurtoeslag|Huurtoeslag|p|huurtoeslag;kale huurprijs;huurtoeslagbedrag;huurgrens;aftoppingsgrens
ts-kindgebonden-budget|Kindgebonden budget en alleenstaande-ouderkop|p|kindgebonden budget;kgb;alleenstaande ouder;kinderen onder 18;alo-kop
ts-partner-inkomen|Toeslagpartner, huishouden en inkomensschatting|p|toeslagpartner;huishouden;inkomensschatting;gezamenlijk huishouden;verwacht inkomen
ts-voorschot|Voorschotten, herberekening en terugbetaling|p|voorschot toeslag;definitieve toekenning;terugvordering toeslag;herberekening;toeslag terugbetalen
ts-terugvordering|Terugvorderingen, betalingsregelingen en invordering toeslagen|b|toeslagschuld;terugvordering toeslag;betalingsregeling toeslagen;schuld toeslagen;toeslagen invordering
ts-fraudeonderzoek|Fraudeonderzoeken en opzet/grove schuld|b|fraude toeslagen;grove schuld;opzet toeslag;fraudeonderzoek;frauderegistratie;toeslagfraude
ts-herstel|Hersteloperatie en compensatie toeslagenaffaire|b|hersteloperatie;compensatie toeslagen;toeslagenaffaire;catshuis;uhtt;uitvoeringsorganisatie herstel
ts-herstel-gezinnen|Gedupeerde ouders en kinderen|b|gedupeerde;gedupeerde ouder;kind gedupeerde;herstelregeling;gedupeerdenregeling
ts-herstel-schuld|Schuldhulp en schuldenregeling gedupeerden|b|schuldenregeling gedupeerden;kwijtschelding gedupeerde;schuld gedupeerde;schuldhulp herstel
ts-herstel-psych|Psychosociale hulp en rapportages bij hersteloperatie|b|psychosociale hulp;gezondheid gedupeerde;leed herstel;immateriele schade
ts-afkomst|Nationaliteitsgegevens in toeslagenadministratie|b|dubbele nationaliteit toeslag;nationaliteit toeslag;toeslag herkomst;etnische registratie
ts-risicoclassificatie|Risicoclassificatiemodel toeslagen|b|risicoclassificatiemodel;risicoscore toeslag;risicomodel toeslag;selectie toeslag
ts-meldingen|Meldingen en tips over toeslagfraude|b|tip toeslag;fraudemelding toeslag;anonieme melding;melding toeslagen
ts-bezwaar|Bezwaar en beroep toeslagen|p|bezwaar toeslag;beroep toeslag;toeslag bezwaarschrift;beslissing bezwaar toeslag
ts-klachten|Klachten en berichten van toeslagontvangers|p|toeslagklacht;brief toeslag;belscript toeslag;telefoon toeslagen;klacht toeslagen
ts-aow-kinderen|Gegevens over kinderen in toeslagen (geboortedatum, huisvesting)|p|kind toeslag;leeftijd kind;kind woont thuis;geboortedatum kind;kind in huishouden
ts-omzetting-kinderbijslag|Koppeling met kinderbijslag (SVB) en Wlz|p|gekoppeld svb;koppeling kinderbijslag;kinderbijslag toeslag
ts-handhavingspartners|Gegevensuitwisseling met UWV, SVB, DUO en gemeenten voor toeslagen|p|uitwisseling toeslagen;toeslagen ketenpartner;koppeling duo toeslag;gegevensverstrekking toeslag`);

  d('r-douane-fiod', 'Douane en FIOD', 'Aangiften in- en uitvoer, accijns, vervoer, controle, opsporing fiscale fraude');
  r(`douane-eori|EORI-nummers en geregistreerde marktdeelnemers|w|eori;eori-nummer;marktdeelnemer;douanenummer;economic operator|Douanewet
douane-aangifte-invoer|Douaneaangiften invoer|w|invoeraangifte;douaneaangifte;aangifte invoer;importaangifte;customs declaration;mrn
douane-aangifte-uitvoer|Douaneaangiften uitvoer en doorvoer|w|uitvoeraangifte;exportaangifte;ecs;aangifte uitvoer;transit;doorvoer
douane-tarief|Tariefindeling en goederencodes (GN/HS)|o|goederencode;gn-code;hs-code;taric;tariefindeling;commodity code
douane-herkomst|Oorsprong van goederen en preferentiele regimes|w|oorsprong;herkomstland;preferentiele oorsprong;eur.1;origin;certificaat van oorsprong
douane-waarde|Douanewaarde, rechten en heffingen|w|douanewaarde;invoerrechten;douanerechten;customs value;heffing import;retourlading
douane-zendingen|Zendingen, containers en vervoersdocumenten|w|container;containernummer;cmr;vrachtbrief;bill of lading;b/l;zending;awb nummer
douane-voorafgaande-informatie|Voorafgaande informatie vrachtvervoer (ENS, ICS2)|w|ens;ics2;entry summary;voorafgaande aangifte;summiere aangifte;pre-arrival
douane-risicoanalyse|Risicoanalyse en selectie van zendingen|b|douane risicoanalyse;risicoselectie douane;controle selectie;scan zending;risk profile
douane-scan|Scanbeelden en inspectieresultaten|w|containerscan;scanbeeld;inspectieresultaat;fysieke controle;douanecontrole
douane-verboden|Verboden en beperkte goederen, inbeslagnames|b|inbeslagname;verboden goederen;drugs;smokkel;in beslag genomen;wapens aangetroffen
douane-cites|CITES, beschermde soorten en dieren|w|cites;beschermde soort;exotisch dier;ivoor;wildlife trade
douane-valsemunt|Namaak, piraterij en intellectueel eigendom|w|namaak;piraterij;merkinbreuk;vervalste goederen;ipr douane
douane-reizigers|Reizigersaangiften en contante geldbedragen|p|reizigersaangifte;cash declaratie;contant geld grens;geldaangifte;aangifte contanten;bagage douane
douane-bijzonder|Douanevergunningen (AEO, entrepot, tijdelijke invoer)|w|aeo;entrepot;douanevergunning;vergunning douane;douane-entrepot;tijdelijke invoer
douane-accijns|Accijnsgoederen onder douanetoezicht|w|accijnsgoederen;accijnsentrepot;aangewezen plaats;sigaretten;alcohol accijns;tabak accijns
douane-ictc|Controle chemicalien, precursoren en drugsgrondstoffen|b|precursor;drugsprecursor;chemicalien controle;grondstoffen drugs
douane-handhaving|Boeten, bekeuringen en transacties douane|b|douaneboete;douane transactie;bestuurlijke boete douane;transactievoorstel;douane bekeuring
douane-opsporing|Opsporingsonderzoeken douane|b|douane opsporing;bijzonder opsporingsambtenaar;boa douane;onderzoek smokkel
douane-pnr|Passagiersgegevens en grensbewaking (API/PNR)|b|api;pnr;passenger name record;advance passenger information;passagiersgegevens;vluchtgegevens|Wet gebruik passagiersgegevens
fiod-onderzoek|FIOD-opsporingsonderzoeken|b|fiod;opsporingsonderzoek;strafrechtelijk onderzoek;fiod dossier;strafdossier fiod
fiod-getuigen|Getuigen, verdachten en informanten FIOD|b|verdachte;getuige;informant;verhoor;aangever;proces-verbaal verhoor
fiod-dwangmiddelen|Dwangmiddelen: doorzoeking, beslag, telefoontap|b|telefoontap;doorzoeking;beslag fiod;ingrijpende bevoegdheden;vordering gegevens;observatie
fiod-forensisch|Forensische data: gegevensdragers en digitaal onderzoek|b|forensisch;gegevensdrager;digitaal onderzoek;kopie harde schijf;mailbox onderzoek;forensic image
fiod-witwassen|Witwassen, financiele stromen en verdachte transacties|b|witwassen;witwasonderzoek;geldstromen;transactiemonitoring;faciliteren
fiod-corruptie|Corruptie, omkoping en integriteitsonderzoeken|b|omkoping;corruptie;ambtelijke corruptie;fraude aanbesteding;bribery
fiod-belastingfraude|Btw-carrouselfraude en strafrechtelijke fiscale fraude|b|btw-carrousel;carrouselfraude;btw-fraude;fiscaal strafrecht;kasstroomonderzoek
fiod-sanctiewet|Sanctieovertredingen en handelsstrafrecht|b|sanctieovertreding;handelsstrafrecht;exportovertreding;sanctiewet strafrechtelijk
fiod-internationaal|Rechtshulp, europol en internationale samenwerking|b|rechtshulpverzoek;europol;eppo;internationale rechtshulp;jit
fiod-onderzoekslogistiek|Onderzoeksdossiers, bewijsstukken en afluistermateriaal|b|bewijsstuk;onderzoeksdossier;afluisterbestand;proces-verbaal;stukkenlijst;ontnemingsvordering
fiod-ontneming|Ontneming wederrechtelijk verkregen voordeel|b|ontneming;wederrechtelijk voordeel;ontnemingsrapportage;vermogensontneming;strafrechtelijke financiele onderzoek
fiod-bijzondere-opsporing|Informantengegevens en criminele inlichtingen (fiscaal)|b|criminele inlichtingen;infiltratie;burgerinformant;ci-informatie;cis`);

  d('r-ienw-rdw', 'Mobiliteit: RDW, kentekens, rijbewijzen en voertuigen', 'Voertuigregistratie, rijbewijzen, APK, tachograaf, vervoer, OV-chipkaart');
  r(`rdw-kenteken|Kenteken en voertuigregister|p|kenteken;kentekenregister;voertuigregister;registratienummer;license plate;kentekenplaat;rdw|Wegenverkeerswet 1994
rdw-tenaamstelling|Tenaamstelling en eigenaar/houder voertuig|p|tenaamstelling;houder voertuig;eigenaar voertuig;tenaamstellingscode;vehicle owner
rdw-kentekenbewijs|Kentekenbewijs en tenaamstellingsgegevens (deel I en II)|p|kentekenbewijs;deel 1a;deel 1b;deel ii;vervaldatum apk;tenaamstellingscode
rdw-voertuigkenmerken|Voertuigkenmerken (merk, type, massa, afmetingen)|o|merk;handelsbenaming;voertuigsoort;massa rijklaar;cilinderinhoud;vin;wam verzekerd
rdw-vin|Voertuigidentificatienummer (VIN/chassisnummer)|w|vin;chassisnummer;vehicle identification number;framenummer;chassis number
rdw-typegoedkeuring|Typegoedkeuring en individuele toelating|o|typegoedkeuring;eg-typegoedkeuring;toelating voertuig;individuele goedkeuring;homologatie;coc
rdw-apk|APK-keuringen en keuringsresultaten|w|apk;apk-keuring;keuring voertuig;apk vervaldatum;meldcode apk;keuringsstation
rdw-km-stand|Tellerstanden en kilometerstanden|p|tellerstand;kilometerstand;nap;nationale autopas;odometer;km-stand
rdw-wam|Verzekeringsplicht en WAM-registratie|p|wam;verzekeringsplicht;wam-verzekering;rdw verzekering;verzekeringsstatus voertuig|Wet aansprakelijkheidsverzekering motorrijtuigen
rdw-schorsing|Schorsing, royement en tenaamstelling afmeldingen|p|schorsing;royement;uitvoer voertuig;sloop voertuig;export voertuig;vorderingsmelding
rdw-bromfiets|Brommer- en snorfietsregistratie|p|bromfiets;snorfiets;kentekenplaat brom;brommerkenteken;scooter registratie
rdw-rijbewijs|Rijbewijsregister|p|rijbewijs;rijbewijsnummer;rijbewijsregister;driving licence;rijbewijsgegevens;cbr|Wegenverkeerswet 1994
rdw-rijbewijs-categorie|Rijbewijscategorieen en geldigheid|p|rijbewijscategorie;categorie b;rijbevoegdheid;geldigheid rijbewijs;rijbewijs a
rdw-rijbewijs-foto|Pasfoto en handtekening rijbewijs|b|pasfoto rijbewijs;foto rijbewijs;handtekening rijbewijs;gezichtsopname rijbewijs
rdw-rijbewijs-ongeldig|Ongeldigverklaring en inhouding rijbewijs|b|ongeldig rijbewijs;ingevorderd rijbewijs;rijbewijs ingevorderd;inhouding rijbewijs;ontzegging rijbevoegdheid
rdw-rijbewijs-gezondheid|Gezondheidsverklaringen en medische rijgeschiktheid (CBR)|b|gezondheidsverklaring;eigen verklaring;medische keuring rijbewijs;rijgeschiktheid;cbr-keuring;rijgeschiktheidsonderzoek
rdw-rijbewijs-cursus|Rijopleiding en rijexamens (CBR)|p|rijexamen;theorie-examen;praktijkexamen;rijopleiding;rijbewijsexamen;rijschool
rdw-ema-emg|Educatieve maatregel gedrag en alcoholslotprogramma|b|emg;ema;alcoholslot;educatieve maatregel;alcoholslotprogramma;onderzoek rijvaardigheid
rdw-bekeuring-reg|Verkeersboetes en bestuurlijke strafbeschikkingen (CJIB)|p|verkeersboete;bekeuring;wahv;mulder;cjib boete;flitsboete;snelheidsboete|Wet administratiefrechtelijke handhaving verkeersvoorschriften
rdw-parkeren|Gehandicaptenparkeerkaart en parkeerbeleid|b|gehandicaptenparkeerkaart;parkeerkaart;gehandicaptenkaart;europese parkeerkaart;parkeerkaart gehandicapten
rdw-tachograaf|Tachograafkaarten en rij- en rusttijden|p|tachograaf;tachograafkaart;rij- en rusttijden;bestuurderskaart;digitale tachograaf
rdw-vakbekwaamheid|Code 95, chauffeursdiploma's en vakbekwaamheid|p|code 95;vakbekwaamheid;chauffeursdiploma;ccv;nascholing chauffeur;beroepschauffeur
rdw-taxi|Taxivergunningen en chauffeurskaarten|p|taxivergunning;chauffeurskaart;taxichauffeur;taxi-ondernemer;ovl;taxi pas
rdw-vervoer-vergunning|Beroepsgoederenvervoer: vergunningen en eurovergunning|w|eurovergunning;goederenvervoer vergunning;transportvergunning;beroepsvervoer;communautaire vergunning
rdw-gevaarlijke-stoffen|ADR en vervoer gevaarlijke stoffen|w|adr;gevaarlijke stoffen;adr-certificaat;adr opleiding;gevaarlijke lading;un-nummer
rdw-ov-chipkaart|OV-chipkaart en reisgegevens|p|ov-chipkaart;ov-nummer;chipkaartnummer;reisgegevens;check-in check-uit;kaartnummer ov
rdw-ov-abonnement|OV-abonnementen, studentenreisproduct en kortingen|p|ov-abonnement;studentenreisproduct;reisproduct;trajectabonnement;trajectkorting;reisrecht
rdw-ov-betaling|OV-betalingen en saldo|p|ov saldo;automatische opwaardering;ov betaling;reistransactie
rdw-ov-concessie|Concessies en vervoerders ov|w|concessie ov;vervoerder;ov-concessie;concessiehouder;openbaar vervoerbedrijf
rdw-wegvervoer-chauffeur|Chauffeurs- en rijbewijsfraude|b|rijbewijsfraude;frauduleus rijbewijs;valse chauffeur;vervalst rijbewijs
rdw-slimme-camera|Kentekencamera's en ANPR-gegevens|b|anpr;kentekenherkenning;kentekencamera;automatische nummerplaatherkenning;lpr
rdw-wegenbelasting|Voertuigbelastingen: gegevens voor MRB/BPM|p|mrb gegevens;kentekenbelasting;belastingdienst voertuig;bpm voertuig
rdw-experimenteer|Zelfrijdende voertuigen en experimenten|w|zelfrijdend voertuig;ontheffing experiment;autonoom voertuig;experimenteerontheffing
rdw-fiets|Fiets- en e-bikeregistratie en diefstal|p|fietsregistratie;fietsnummer;frame fiets;fietsdiefstal;gestolen fiets
rdw-schade|Schadegegevens en total loss voertuigen|p|total loss;schade voertuig;schadehistorie;schadeverleden;schademelding auto
rdw-import-voertuig|Importvoertuigen en buitenlandse kentekens|p|importvoertuig;buitenlands kenteken;importaanvraag;tijdelijk kenteken;oud buitenlands kenteken
rdw-tenaamstelling-bedrijf|Bedrijfsvoertuigen en leasemaatschappijen (houder)|w|leasemaatschappij;bedrijfsvoertuig;wagenpark;vlootbeheer;houder bedrijf;leasecontract`);

  d('r-ienw-rws-water', 'Infrastructuur, water en weer (RWS, waterbeheer, KNMI)', 'Rijkswaterstaat, wegen, vaarwegen, waterkwaliteit, KNMI, ProRail');
  r(`rws-wegen|Wegennet, wegvakken en verkeersgegevens|o|wegvak;nationale wegendatabank;verkeersintensiteit;verkeersdrukte;nwb;wegbeheerder;i/c verhouding
rws-verkeersdata|Verkeersmetingen en filedata (NDW)|o|ndw;filedata;file;verkeerslus;meetlus;snelheidsmeting;reistijd
rws-kunstwerken|Kunstwerken, bruggen, tunnels en sluizen|w|kunstwerk;brug;tunnel;sluis;viaduct;kunstwerkdata;object rws
rws-onderhoud|Onderhoudsplanning en inspecties infrastructuur|w|onderhoudsplanning;inspectie kunstwerk;wegonderhoud;assetmanagement;objectinspectie
rws-beveiligde-objecten|Beveiliging kritieke infrastructuur en objecten|w|beveiliging kunstwerk;kritiek object;toegang tunnel;objectbeveiliging;beveiligingsrisico tunnel
rws-camera|Cameragegevens en verkeerscentrales|b|verkeerscamera;cctv wegen;verkeerscentrale;camerabeeld;beeldmateriaal snelweg
rws-vaarwegen|Vaarwegen, scheepvaartverkeer en bruggen/sluizen planning|o|vaarweg;scheepvaartverkeer;sluisplanning;brugopening;bivas;scheepvaart berichten;notices to skippers
rws-vaarwegbeheer-gegevens|Schippers en vaarbewijzen|p|schipper;vaarbewijs;vaarbevoegdheid;vaarbewijsnummer;binnenvaartcertificaat;marifoon
rws-scheepvaart-register|Scheepsregister en kadaster voor schepen|p|scheepsregister;scheepshypotheek;scheepseigenaar;scheepskadaster;officieel nummer
rws-water-kwaliteit|Waterkwaliteit en meetpunten|o|waterkwaliteit;meetpunt water;monitoring water;swm;kmw;waterkwaliteitsmeting
rws-water-standen|Waterstanden, afvoer en peilgegevens|o|waterstand;waterhoogte;afvoer rijn;peil;waterinfo;meetstation water
rws-bodemdaling|Bodemdaling, bodem en grondwater (BRO)|o|bodemdaling;grondwater;basisregistratie ondergrond;bro;grondwaterstand;bodemkaart
rws-waterveiligheid|Waterkeringen, dijken en overstromingsrisico's|w|waterkering;dijk;overstromingsrisico;primaire kering;dijkinspectie;hwbp;dijkversterking
rws-noodplannen|Calamiteiten- en evacuatieplannen overstroming|w|evacuatieplan;overstromingsscenario;calamiteitenplan water;evacuatie;kust crisis
rws-vergunningen|Waterwetvergunningen en watervergunningen|w|watervergunning;waterwet;lozingsvergunning;vergunning rws;keur;beschikking water|Waterwet
rws-lozingen|Lozingen op oppervlaktewater en afvalwater|w|lozing;afvalwater;lozingspunt;rwzi;industrielozing;effluent
rws-natuur|Rijkswateren: natuur en ecologie|o|ecologische monitoring;natuurlijke habitat;vispassage;oeverbeheer;monitoring ecologie
rws-bagger|Baggerspecie en grondverzet|w|baggerspecie;grondverzet;bodemkwaliteit;bagger;sedimentbeheer;zandwinning
rws-noordzee|Noordzee, ruimtelijke planning en scheepvaartroutes|o|noordzee;noordzeeloket;scheepvaartroute;windenergiegebied;maritiem ruimtelijk plan
rws-kustwacht|Kustwacht, zoek en redding|w|kustwacht;sar;zoek en redding;noodmelding zee;meldkamer kustwacht
rws-kustwacht-melder|Gegevens melders en gered personen op zee|b|melder noodgeval;gered persoon;slachtoffer zee;verdrinkingsincident;noodoproep
rws-incidentmanagement|Incidenten op wegen en vaarwegen|w|incident snelweg;ongeval snelweg;incidentmanagement;berging;verkeersongeval wegmeldkamer
rws-rekeningrijden|Kilometerheffing en tolheffing|p|kilometerheffing;tol;tolbetaling;rekeningrijden;betalen naar gebruik;tolplicht
rws-wegtransport-vrachtwagen|Vrachtwagenheffing en heffingsplichtigen|w|vrachtwagenheffing;heffingsplichtig;kentekens vrachtwagen;vrachtwagenkilometers;ritregistratie
rws-fietsparkeren|Fiets- en openbaar vervoerdata mobiliteitsonderzoek (OViN)|o|ovin;onderzoek verplaatsingen;mobiliteit onderzoek;verplaatsingsgedrag;mobiliteitspanel
rws-spoor|Spoorwegen en infrastructuur (ProRail, concessie)|w|prorail;spoorweg;spoorinfrastructuur;wissel;seinwezen;treinbeveiliging;spoorbeheer
rws-spoor-dienstregeling|Dienstregeling en treinbewegingen|o|dienstregeling;treinbeweging;vertraging;vertrekkende trein;treinnummer;ns reisinformatie
rws-spoor-veiligheid|Spoorveiligheid en overwegen|w|spoorveiligheid;overweg;spoorongeval;veiligheidsrapportage spoor;seinpassage
rws-metro-tram|Metro, tram en lightrail toezicht|w|metro toezicht;tram;lightrail;veiligheid metro;vervoersconcessie tram
rws-ruimte-satellieten|Satellietdata en aardobservatie (Copernicus)|o|copernicus;satellietbeeld;aardobservatie;remote sensing;luchtfoto;ahn;hoogtegegevens
knmi-waarnemingen|Weerwaarnemingen en klimaatreeksen|o|weerwaarneming;klimaatreeks;temperatuur;neerslag;windsnelheid;weerstation;neerslagsom
knmi-verwachtingen|Weersverwachtingen en waarschuwingen|o|weersverwachting;weeralarm;code oranje;code rood;waarschuwing storm
knmi-radar|Neerslagradar en bliksemdata|o|neerslagradar;bliksem;onweer;radarbeeld;radardata knmi
knmi-klimaatscenarios|Klimaatscenario's en klimaatprojecties|o|klimaatscenario;klimaatprojectie;zeespiegelstijging;klimaatverandering;knmi 23
knmi-luchtkwaliteit|Luchtkwaliteit en meetnet|o|luchtkwaliteit;fijnstof;pm10;pm2.5;stikstofdioxide;no2;luchtmeetnet
knmi-seismiek|Seismologische meetnetten (KNMI)|o|seismologisch meetnet;aardbevingscatalogus;seismisch bericht;trilling
knmi-lucht-aerosol|Atmosfeer, ozon en straling|o|ozon;uv-index;zonnestraling;atmosfeer;uvi
rws-data-stelsel|Open data en datastelsel mobiliteit|o|nationaal toegangspunt;ndov;mobiliteitsdata;ndw open data;open data mobiliteit`);

  d('r-ienw-ilt-lucht', 'Toezicht (ILT), luchtvaart, scheepvaart en milieu', 'Inspectie Leefomgeving en Transport, luchtvaart, passagiersgegevens, afval, scheepvaart, gevaarlijke stoffen');
  r(`ilt-inspecties|Inspectierapporten en toezichtbevindingen (ILT)|w|ilt;inspectierapport;toezichtbevinding;inspectie leefomgeving en transport;controleverslag
ilt-handhaving|Boetes, last onder dwangsom en handhavingsbesluiten|w|handhavingsbesluit;boete ilt;bestuurlijke boete;last onder bestuursdwang;bestuurlijke strafbeschikking
ilt-meldingen|Meldingen en klachten bij de ILT|p|ilt melding;ilt klacht;meldpunt ilt;melding incident ilt
ilt-incidenten|Incidentmeldingen luchtvaart, scheepvaart en vervoer|w|incidentmelding;ongevalmelding;voorval melding;occurrence report;vaartuigincident
ilt-afval-evoa|Afvalstromen, EVOA-meldingen en transportdocumenten|w|evoa;afvalstromen;afvalmelding;grensoverschrijdend afval;afvaltransport;verzendmelding;afvalstoffen|Wet milieubeheer
ilt-afval-lap|Afvalbeheer (LAP) en verwerkers|w|lap;afvalverwerker;afvalbeheerplan;erkende inzamelaar;afvalbeheerder;vihb
ilt-gevaarlijke-stoffen|Gevaarlijke stoffen: inrichtingen en transport|w|gevaarlijke stoffen;brzo;seveso;stoffenregister;transportrisico;adr toezicht
ilt-bodem|Bodemverontreiniging en saneringen|w|bodemverontreiniging;bodemsanering;saneringsplan;bodemonderzoek;bodemkwaliteit;verontreinigde grond
ilt-lucht-milieu|Milieuvergunningen en inrichtingen|w|milieuvergunning;inrichting;omgevingsvergunning milieu;bevoegd gezag milieu;wabo
ilt-reach|REACH-registraties, stoffen en producten|w|reach;stof registratie;echa;clp;zeer zorgwekkende stoffen;svhc
ilt-pfas|PFAS en zorgwekkende stoffen|w|pfas;gen-x;pfos;zzs;emissie pfas
ilt-asbest|Asbestinventarisaties en certificaten|w|asbest;asbestinventarisatie;asbestcertificaat;asbestverwijdering;sloopmelding
ilt-luchtvaart-maatschappijen|Luchtvaartmaatschappijen en exploitatievergunningen|w|luchtvaartmaatschappij;aoc;exploitatievergunning;operator;airline;luchtvaartuig registratie
ilt-luchtvaartuig|Luchtvaartuigregister en bewijzen van inschrijving|w|luchtvaartuigregister;ph-nummer;luchtwaardigheid;inschrijving luchtvaartuig;tail number;registratiekenmerk
ilt-brevetten|Vliegbrevetten en medische keuringen (pilotenlicenties)|b|brevet piloot;luchtvaartmedische keuring;pilot licence;medische verklaring piloot;klasse 1 keuring;lva
ilt-piloten|Piloten en bemanning, bevoegdheden en tijden|p|piloot;cabinepersoneel;bemanningslid;vliegtijd;crew;bevoegdheid piloot
ilt-drones|Drone-registratie en exploitanten|p|drone;uas;drone exploitant;dronepiloot;registratienummer drone;rpas
ilt-luchtruim|Luchtruim, vluchtroutes en slots|o|luchtruim;route;slotcoordinatie;vliegroute;slot;luchthaven slot;fir
ilt-luchtverkeer|Luchtverkeersleiding en vluchtgegevens|w|luchtverkeersleiding;lvnl;vluchtgegevens;vluchtplan;radargegevens;adsb
ilt-schiphol-passagiers|Passagiers- en vluchtgegevens (API/PNR) luchthavens|b|passagierslijst;reservering;boekingsgegevens;passenger manifest;passagier;pnr;api
ilt-passagiers-rechten|Passagiersrechten, vertragingen en klachten|p|passagiersrechten;vertraging;annulering vlucht;eu261;compensatie vlucht;klacht luchtvaart
ilt-bagage|Bagage, beveiliging en aviation security|w|bagagecontrole;aviation security;beveiligingscontrole;vliegveld beveiliging;security screening
ilt-vracht|Luchtvracht en bekende afzenders|w|luchtvracht;bekende afzender;luchtvrachtbrief;gereguleerde agent
ilt-geluid|Geluidhinder en baanvlucht luchtvaart|o|geluidhinder;baangebruik;vliegtuiglawaai;nlr geluid;luchtvaart geluid;klachten vliegtuiglawaai
ilt-luchthaven-vergunning|Luchthavenregelingen en luchthavenbesluiten|w|luchthavenbesluit;luchthavenregeling;ban;luchthavenexploitant;luchthavenvergunning
ilt-zeevaart|Zeeschepen, vlaggenstaat en certificaten|w|zeeschip;vlaggenstaat;scheepscertificaat;imo-nummer;scheepsinspectie;port state control
ilt-zeevarenden|Zeevarenden en monsterrollen|p|zeevarende;monsterrol;zeemansboekje;zeemansbrevet;scheepsbemanning;stcw
ilt-lading-scheepvaart|Ladinggegevens en havenstaatcontrole|w|ladinglijst;havenstaatcontrole;lading;cargo manifest;scheepslading
ilt-havens|Havens en haventerreinen: ISPS|w|isps;haveninfrastructuur;haventerrein;havenbeveiliging;havenbedrijf
ilt-spoor-vervoer|Spoorvervoerders en veiligheidscertificaten|w|spoorvervoerder;veiligheidscertificaat;spoorwegonderneming;machinist;machinistenvergunning
ilt-machinisten|Machinisten en spoorpersoneel (vergunningen)|p|machinist;machinistenvergunning;treinbestuurder;spoorpersoneel;rijbevoegdheid trein
ilt-productveiligheid|Productveiligheid in transport (banden, helmen, lasten)|w|bandenlabel;helm;voertuigveiligheid;terugroepactie voertuig;recall auto
ilt-omgevingsrecht-handhaving|Interbestuurlijk toezicht omgevingsrecht|w|interbestuurlijk toezicht;toezicht omgevingswet;ibt;omgevingsdienst;vth
ilt-onderzoeksraad|Onderzoeksraad voor Veiligheid: ongevalsonderzoeken|w|onderzoeksraad;ovv;onderzoeksrapport ongeval;safety investigation;ongevalsonderzoek|Rijkswet Onderzoeksraad voor veiligheid
ilt-onderzoeksraad-getuigen|Getuigenverklaringen en slachtoffers bij ongevalsonderzoek|b|getuigenverklaring ongeval;slachtoffer ongeval;nabestaande ongeval;passagier ongeval
ilt-nationaal-lucht|Nationaal Luchtvaartveiligheid en vertrouwelijke meldingen|w|vertrouwelijke melding;mor;mandatory occurrence report;luchtvaartveiligheid;safety report`);

  d('r-jenv-politie', 'Politie en opsporing', 'Politiegegevens, aangiften, verdachten, opsporing, bijzondere opsporingsmiddelen, camera- en kentekengegevens');
  r(`pol-aangifte|Aangiften en meldingen bij de politie|b|aangifte;melding politie;aangever;aangiftenummer;strafbaar feit|Wet politiegegevens
pol-verdachte|Verdachten en aangehouden personen|b|verdachte;aangehouden;aanhouding;verdachtegegevens;suspect;arrestant|Wet politiegegevens
pol-slachtoffer|Slachtoffers, getuigen en aangevers in politiesystemen|b|slachtoffer;getuige;benadeelde;aangever;slachtofferregistratie;benadeelde partij|Wet politiegegevens
pol-proces-verbaal|Processen-verbaal en dossiers|b|proces-verbaal;pv nummer;proces verbaal;procesdossier;politiedossier;dossiernummer politie|Wet politiegegevens
pol-bvh|Basisvoorziening Handhaving (BVH)|b|bvh;basisvoorziening handhaving;mutatie bvh;mutatieregistratie;bvh-nummer;politiemutatie|Wet politiegegevens
pol-bvo|Basisvoorziening Opsporing en recherchesystemen|b|bvo;basisvoorziening opsporing;opsporingsonderzoek;recherche dossier;onderzoeksnummer|Wet politiegegevens
pol-hit-nohit|Verwijsindex en HIT/NOHIT-systemen|b|verwijsindex;hit nohit;vri;verwijsindex recherche;hit-gegevens|Wet politiegegevens
pol-gevoelige-feiten|Zedenzaken, kindermisbruik en seksuele delicten|b|zedenzaak;zedendelict;kindermisbruik;aangifte zeden;seksueel misdrijf|Wet politiegegevens
pol-huiselijk-geweld|Huiselijk geweld, kindermishandeling en stalking|b|huiselijk geweld;kindermishandeling;stalking;veilig thuis;huisverbod;relatiegeweld
pol-vuurwapen|Vuurwapenvergunningen en wapenbezit|b|wapenvergunning;vuurwapen;wapen;wapenregistratie;wapenverlof;wapenhandel|Wet wapens en munitie
pol-vuurwapen-schutters|Schutters, jagers en verenigingsleden|p|jachtakte;schutter;schietvereniging;jachtvergunning;jager
pol-dna|DNA-profielen en celmateriaal|b|dna;dna-profiel;dna-databank;celmateriaal;dnaprofiel;wangslijmvlies|Wet DNA-onderzoek bij veroordeelden
pol-vingerafdruk|Vingerafdrukken en handpalmafdrukken|b|vingerafdruk;handpalm;afdrukken;dactyloscopisch;sporenonderzoek;fingerprint
pol-foto-gezicht|Gezichtsfoto's en gezichtsherkenning|b|gezichtsherkenning;gezichtsfoto;mugshot;foto verdachte;facial recognition;gezichtsportret
pol-camera-anpr|Kentekenherkenning en cameragegevens (ANPR)|b|anpr politie;kentekenscan;camerabeeld;kentekenregistratie;cameradata;flitsbeeld
pol-camera-bewaking|Cameratoezicht, bodycams en dashcams|b|bodycam;cameratoezicht;dashcam;body worn;beeldmateriaal politie;bewakingscamera
pol-opsporing-voertuig|Gestolen voertuigen en signaleringen|b|gestolen voertuig;signalering;autodiefstal;voertuigsignalering;kentekensignalering
pol-vermist|Vermiste personen en opsporingsberichten|b|vermiste persoon;vermissing;opsporingsbericht;vermist kind;amber alert
pol-gezocht|Gezochte personen en aanhoudingsbevelen|b|gezochte persoon;aanhoudingsbevel;opsporingsverzoek;europees aanhoudingsbevel;gezocht;eab
pol-signalering-sis|Schengen-signaleringen en Interpol-notices|b|sis-signalering;interpol;red notice;schengen signalering;interpolkennisgeving
pol-contacten|Contactmomenten, controles en staandehoudingen|b|staandehouding;controle;verdachte situatie;contactmoment;identiteitscontrole;ov-controle politie
pol-boa|Buitengewoon opsporingsambtenaren (BOA)|p|boa;buitengewoon opsporingsambtenaar;boa-pas;boa-akte;boa-register;handhaver
pol-informanten|Informanten, burgerinformanten en CIE-gegevens|b|informant;burgerinformant;cie;criminele inlichtingen eenheid;geheime bron;informantenregistratie
pol-infiltratie|Infiltratie en pseudokoop/-dienstverlening|b|infiltratie;pseudokoop;pseudodienstverlening;undercover;bijzondere opsporingsbevoegdheid|Wetboek van Strafvordering
pol-telecom-tap|Telefoontaps en telecomgegevens|b|telefoontap;tap;vordering telecom;verkeersgegevens;telecomgegevens;taplijst|Wetboek van Strafvordering
pol-observatie|Observatie, volgen en binnentreden|b|observatie;volgen;systematische observatie;peilbaken;gps-tracker;binnentreden
pol-inbeslag|Inbeslagnames en voorwerpen|b|inbeslagneming;in beslag genomen;onderzoeksvoorwerp;voorwerpen;inbeslagnameformulier;onderzoeksgoed
pol-forensisch|Forensisch onderzoek en rapportages (NFI)|b|nfi;forensisch rapport;sporenonderzoek;toxicologie;technisch onderzoek;deskundigenrapport
pol-criminaliteit-analyse|Criminaliteitsanalyses en hotspots|b|criminaliteitsanalyse;hotspot;misdaadanalyse;preventie analyse;politiecijfers
pol-ondermijning|Ondermijnende criminaliteit en integrale aanpak|b|ondermijning;rit;regionaal informatie- en expertisecentrum;ondermijnende criminaliteit;integrale aanpak
pol-ci-samenwerking|Politie-informatiesamenwerking (RIEC, Landelijk Infopunt)|b|riec;lic;samenwerkingsverband;informatiesamenwerking;bibob signaal;ketenpartner politie
pol-politieke-demonstratie|Demonstraties, evenementen en ordehandhaving|w|demonstratie;evenement;ordehandhaving;mobiele eenheid;openbare orde;risicowedstrijd
pol-voetbal|Voetbalvandalisme en stadionverboden|b|stadionverbod;voetbalvandalisme;supporter;risicosupporter;meldplicht voetbal;voetbalverbod
pol-terrorisme-radicalisering|Terrorisme, radicalisering en extremisme|b|terrorisme;radicalisering;extremisme;jihad;terrorismeverdachte;extremist
pol-mensenhandel|Mensenhandel, mensensmokkel en uitbuiting|b|mensenhandel;mensensmokkel;uitbuiting;arbeidsuitbuiting;slachtoffer mensenhandel
pol-drugs|Drugscriminaliteit en drugsonderzoek|b|drugs;drugscriminaliteit;hennepkwekerij;synthetische drugs;drugsdeal;lab
pol-cybercrime|Cybercrime, hackers en digitale sporen|b|cybercrime;hacker;ransomware;phishing;ddos;digitaal spoor;internetfraude
pol-fraude|Fraude, oplichting en internetoplichting|b|oplichting;internetoplichting;fraudemelding;bankhelpdeskfraude;marktplaats fraude;fraude
pol-jeugd|Jeugdcriminaliteit en Halt-afdoening|b|halt;jeugdcriminaliteit;jeugdige verdachte;minderjarige verdachte;halt-straf
pol-verkeer|Verkeersongevallen en verkeersovertredingen|b|ongevalsregistratie;verkeersongeval;zwaar ongeval;fatale aanrijding;blaastest;alcoholcontrole
pol-geweld-tegen-agenten|Geweld tegen hulpverleners en agenten|b|geweld tegen agenten;agressie hulpverlener;agent mishandeld;melding agressie
pol-handhaving-wvo|Handhaving openbare orde en bestuurlijke maatregelen|b|cameratoezicht gemeente;veiligheidsrisicogebied;gebiedsverbod;noodbevel;burgemeester maatregel
pol-medewerkers|Politiemedewerkers en bevoegdheden|p|politieagent;agent;politiemedewerker;rang politie;dienstnummer politie;opsporingsbevoegdheid
pol-intern-onderzoek|Interne onderzoeken en klachten over politieoptreden|b|interne onderzoek;klacht politie;afdeling interne onderzoeken;rijksrecherche;politieklacht
pol-meldkamer|Meldkamer en 112-gesprekken|b|112;meldkamer;noodmelding;alarmmelding;oproep 112;gespreksopname;noodcentrale
pol-meldkamer-p2000|Alarmeringen en C2000/P2000|w|p2000;c2000;alarmering;capcode;hulpdienstcommunicatie;prio 1
pol-zorg-verward|Verward gedrag en E33-meldingen|b|verward gedrag;e33;verwarde persoon;psychische noodsituatie;zorgmelding politie
pol-politiegegevens-verstrekking|Verstrekking politiegegevens aan derden (verklaring, kantoor)|b|politiegegevens verstrekt;verstrekking aan derden;vog-aanvraag politie;verstrekking politiegegevens;justitiele verstrekking
pol-covid-handhaving|Boetes en handhaving bijzondere maatregelen|p|coronaboete;handhaving maatregelen;boa bekeuring;overtreding noodverordening;boetebeschikking`);

  d('r-jenv-justitie', 'Justitie: strafvordering, OM, rechtspraak en justitiele gegevens', 'Justitiele documentatie, OM-zaken, rechtspraak, strafbeschikkingen, CJIB');
  r(`jus-strafblad|Justitiele documentatie en strafblad|b|strafblad;justitiele documentatie;strafverleden;antecedenten;strafrechtelijk verleden;crimineel verleden|Wet justitiele en strafvorderlijke gegevens
jus-vog|Verklaring omtrent het gedrag (VOG)|b|vog;verklaring omtrent het gedrag;screeningsprofiel;vog-aanvraag;vog nummer;vog-screening|Wet justitiele en strafvorderlijke gegevens
jus-vog-uitslag|Uitslag, weigering en bezwaar VOG|b|vog weigering;vog afgewezen;vog bezwaar;vog aanvraagstatus;vog uitslag
jus-omzet-zaken|Zaken, parketnummers en zaakgegevens OM|b|parketnummer;zaaknummer om;om-zaak;parketzaak;strafzaak;zaakgegevens;parket
jus-om-beslissingen|Beslissingen OM (seponeren, dagvaarden, transactie)|b|sepot;seponering;dagvaarding;transactie;strafbeschikking;om-beslissing;voorwaardelijk sepot
jus-strafbeschikking|Strafbeschikkingen en boetes OM|b|strafbeschikking;boete om;geldboete;taakstraf;werkstraf;sanctie
jus-cjib|CJIB: inning boetes en bestuurlijke boetes|p|cjib;inning boete;boetebedrag;acceptgiro cjib;beslagleggen cjib;herinnering boete
jus-verkeersboetes|Verkeersboetes en vorderingen CJIB|p|verkeersboete;mulder;wahv boete;kentekenboete;zaaknummer cjib;cjib verkeersboete
jus-gerechtsdeurwaarder|Executoriale titels en deurwaarderszaken|p|executoriale titel;deurwaarder;gerechtsdeurwaarder;dwangbevel;beslagexploot
jus-rechtbank-zaken|Rechtbankzaken en zaaknummers (straf, civiel, bestuur)|b|zaaknummer;rolnummer;parketnummer rechtbank;rechtbankzaak;procedurenummer;rechtszaak
jus-vonnissen|Vonnissen en uitspraken (gepseudonimiseerd)|o|vonnis;uitspraak;ecli;uitspraak rechtspraak;beslissing rechter;rechterlijke uitspraak
jus-vonnissen-ongeanonimiseerd|Niet-geanonimiseerde vonnissen en processtukken|b|processtuk;dossier rechtbank;pleitnota;pleidooi;conclusie;niet-geanonimiseerd
jus-rechters|Rechters, raadsheren en gerechtsambtenaren|p|rechter;raadsheer;griffier;gerechtsambtenaar;rechtbankmedewerker;rechterlijke macht
jus-zittingen|Zittingsroosters en zittingsverslagen|w|zittingsrooster;zittingsdag;zittingsverslag;terechtzitting;roljournaal
jus-getuigen-rechtbank|Getuigenverklaringen en bedreigde getuigen|b|bedreigde getuige;getuigenbescherming;afgeschermde getuige;getuigenverklaring;anonieme getuige
jus-voorlopige-hechtenis|Voorlopige hechtenis en inverzekeringstelling|b|voorlopige hechtenis;inverzekeringstelling;bewaring;gevangenhouding;rc zitting;rechter-commissaris
jus-sanctie-uitvoering|Sanctieuitvoering en tenuitvoerlegging|b|tenuitvoerlegging;straf uitvoering;vonnis uitvoeren;sanctie uitvoeren;detentieduur
jus-grondslag-straf|Grondslag en delictscodes|b|delictcode;artikel strafrecht;feitcode;wetsartikel;tenlastelegging;ten laste gelegde
jus-cassatie|Hoge Raad en cassatiedossiers|o|hoge raad;cassatie;cassatieberoep;arrest;conclusie advocaat-generaal
jus-advocaten|Advocaten, piketdiensten en rechtsbijstand|p|advocaat;piket;rechtsbijstand;toevoeging;gesubsidieerde rechtsbijstand;raad voor rechtsbijstand
jus-toevoegingen|Toevoegingen, bijdragen en rechtsbijstand-aanvraag|p|toevoeging;eigen bijdrage rechtsbijstand;rvr toevoeging;bijstand strafzaak;aanvraag toevoeging
jus-mediation|Mediation, buurtbemiddeling en alternatieve geschillen|p|mediation;bemiddeling;mediator;geschillenbeslechting;buurtbemiddeling
jus-notarissen|Notarissen, registers en testamentenregister|p|notaris;testamentenregister;centraal testamentenregister;akte notaris;kantoornotaris;ctr
jus-curatele|Curatele, bewind en mentorschap|b|curatele;bewind;mentorschap;onderbewindstelling;beschermingsbewind;curator;onder curatele
jus-faillissement-curator|Faillissementsdossiers en curatoren|p|curator;faillissementsdossier;boedel;verificatievergadering;faillissementsverslag
jus-familierecht|Familierecht: scheidingen, omgang en gezag|p|scheiding;omgangsregeling;gezag;ouderlijk gezag;alimentatie;echtscheidingsverzoek;kinderalimentatie
jus-kinderbescherming|Kinderbescherming, ondertoezichtstelling en uithuisplaatsing|b|ondertoezichtstelling;ots;uithuisplaatsing;raad voor de kinderbescherming;kinderbeschermingsmaatregel;rvdk
jus-adoptie|Adoptie en afstamming (rechtbank)|b|adoptie;afstammingsrecht;adoptiedossier;erkenning kind;adoptiebesluit
jus-bewindvoering|Bewindvoering en onderbewindgestelden|b|bewindvoerder;beschermde persoon;bewindvoering;onderbewindgestelde;kantonrechter
jus-arbeidsrecht|Arbeidsrechtelijke zaken en ontbindingsverzoeken|p|ontbindingsverzoek;ontslagzaak;arbeidsgeschil;kantonrechter arbeid;ontslagvergoeding;transitievergoeding
jus-bestuursrecht|Bestuursrechtelijke beroepen|p|bestuursrecht;beroepschrift;beroep bestuursrechter;beroep tegen besluit;hoger beroep crvb
jus-asielrechtbank|Asielzaken bij de rechtbank|b|asielberoep;beroepsprocedure asiel;vreemdelingenkamer;vreemdelingenrecht beroep;asielzaak rechtbank
jus-vreemdelingenbewaring|Vreemdelingenbewaring: rechtmatigheidstoetsing|b|vreemdelingenbewaring;bewaringsbeslissing;rechtmatigheid bewaring;vreemdelingen detentie
jus-wob-woo|Woo-verzoeken en documentenbesluiten|w|woo-verzoek;wob-verzoek;openbaarmaking;woo-besluit;verzoek informatie
jus-rechtspraak-open-data|Open Data Rechtspraak en publicatie uitspraken|o|rechtspraak.nl;open data rechtspraak;ecli-nummer;publicatie uitspraak;uitspraak.nl
jus-sanctiemiddelen|Maatregelen: tbs, plaatsing in inrichting, ISD|b|tbs;terbeschikkingstelling;isd;inrichting stelselmatige daders;pij;strafrechtelijke maatregel
jus-forensisch-psychiatrie|Forensische rapportages en psychiatrische observatie (Pieter Baan)|b|pieter baan centrum;pbc;psychiatrisch rapport;gedragsdeskundige;forensisch psychiatrisch;observatie rapport
jus-wegens-slachtoffer|Voeging benadeelde partij en schadevergoeding|b|voeging benadeelde partij;schadevergoedingsmaatregel;vordering benadeelde;slachtoffer vordering;schadefonds
jus-ncp-ontnemen|Ontneming, afpakken en confiscatie|b|afpakken;ontnemingsmaatregel;confiscatie;verbeurdverklaring;witwas vermogen;ontnemingsvordering`);

  d('r-jenv-dji-reclassering', 'Gevangeniswezen, reclassering, jeugd en slachtoffers', 'DJI-gedetineerden, justitiele jeugdinrichtingen, reclassering, slachtofferhulp, Slachtofferloket, TBS');
  r(`dji-gedetineerde|Gedetineerden en ingeslotenen (DJI)|b|gedetineerde;insluiting;ingeslotene;gevangene;detentienummer;detainee|Penitentiaire beginselenwet
dji-detentieverloop|Detentieverloop: plaatsing, overplaatsing, vrijlating|b|plaatsing;overplaatsing;vrijlating;detentieverloop;einddatum detentie;voorwaardelijke invrijheidstelling
dji-celindeling|Cel- en afdelingsindeling en veiligheidsniveau|b|celindeling;afdeling;beveiligingsniveau;regime;extra beveiligde inrichting;ebi
dji-medisch|Medische dossiers van gedetineerden|b|medisch dossier gedetineerde;gezondheidszorg gevangenis;medische zorg dji;behandeling gedetineerde;ggz gevangene
dji-incidenten|Incidenten en disciplinaire straffen in inrichtingen|b|disciplinaire straf;incident gevangenis;ordemaatregel;strafcel;celstraf;incidentenregistratie|Penitentiaire beginselenwet
dji-bezoek|Bezoek, telefoon en post van gedetineerden|b|bezoek gedetineerde;bezoeklijst;belminuten;postcontrole;bezoekregistratie;afgeluisterd gesprek
dji-lijst-bezoekers|Gegevens van bezoekers en contactpersonen gedetineerden|p|bezoeker;contactpersoon gedetineerde;bezoekerslijst;telefoonlijst;bezoekersregistratie
dji-werk-detentie|Arbeid en onderwijs in detentie|p|detentiearbeid;onderwijs in detentie;arbeidsplaats detentie;werk gevangenis;educatie gedetineerde
dji-reintegratie|Re-integratie, terugkeer en detentieplan|b|re-integratie;terugkeer in de samenleving;detentie en re-integratie;terugkeerplan;plan van aanpak gedetineerde
dji-risico|Risicotaxatie en gedragsbeoordeling gedetineerden|b|risicotaxatie;gedragsbeoordeling;ras;ras-nl;risicoprofiel gedetineerde;recidiverisico
dji-bijzondere-doelgroep|Terroristen en extremisten in detentie (TA)|b|terroristenafdeling;terrorismeverdachte afdeling;extremist detentie
dji-vreemdelingen|Vreemdelingen in detentie en uitzettingsbewaring|b|vreemdelingenbewaring dji;uitzettingsbewaring;vreemdeling gedetineerd;detentiecentrum vreemdelingen
dji-politiecellen|Arrestanten in politiecellen (cellencomplex)|b|politiecel;arrestantenverblijf;arrestant;cel politie;inbewaringstelling
dji-gevangenis-voorzieningen|Voorzieningen gedetineerden: kantine, spaarloon|p|kantinerekening;rekening courant gedetineerde;spaarloon detentie;peculium;tegoed gedetineerde
dji-jji|Justitiele jeugdinrichtingen (JJI) en jeugdigen|b|jji;jeugdinrichting;jeugdige gedetineerde;pij;plaatsing jeugdige;jeugddetentie
dji-gesloten-jeugdzorg|Gesloten jeugdzorg en machtiging|b|gesloten jeugdzorg;machtiging gesloten;jeugdzorgplus;gedwongen opname;jeugdzorg plus
dji-tbs|TBS-gestelden en forensisch psychiatrische centra|b|tbs;tbs-gestelde;forensisch psychiatrisch centrum;fpc;tbs-kliniek;verlof tbs
dji-tbs-verlof|Verlof, proefverlof en begeleiding TBS|b|tbs verlof;proefverlof;begeleid verlof;onbegeleid verlof;risicotaxatie tbs;beperkt verlof
dji-gevangenis-personeel|Penitentiair personeel en integriteit|p|penitentiair inrichtingswerker;pi-medewerker;gevangenispersoneel;piw;bewaarder;penitentiair
dji-sleutels-beveiliging|Beveiliging inrichtingen: sleutels, alarmplannen, camerasystemen|s|alarmplan inrichting;sleutelbeheer;celdeur;beveiligingssysteem inrichting;ontvluchtingsplan
dji-electronisch-toezicht|Enkelband en elektronisch toezicht|b|enkelband;elektronisch toezicht;et-enkelband;locatiegebod;gps-enkelband;toezichtmiddel
dji-gemeentelijke-uitstroom|Uitstroom en nazorg voor ex-gedetineerden bij gemeenten|b|nazorg ex-gedetineerde;terugkeer gemeente;gemeente ex-gedetineerde;terugkeerders;uitstroom detentie
dji-reclassering-advies|Reclasseringsadvies en toezicht (3RO)|b|reclassering;reclasseringsadvies;3ro;toezichtreclassering;reclasseringstoezicht;rapportage reclassering
dji-reclassering-diagnose|Diagnose en risicotaxatie reclassering (RISc)|b|risc;recidiverisico reclassering;screening reclassering;quick scan reclassering;criminogene factoren
dji-reclassering-programma|Gedragsinterventies en programma's|b|gedragsinterventie;reclasseringsprogramma;training reclassering;behandelprogramma;oplegging gedragsinterventie
dji-reclassering-meldplicht|Meldplicht, locatieverbod, contactverbod|b|meldplicht;locatieverbod;contactverbod;gebiedsverbod;bijzondere voorwaarden;voorwaardelijke straf
dji-leger-des-heils|Verslavingsreclassering en zorgcontinuiteit|b|verslavingsreclassering;zorgcontinuiteit;forensische zorg;toeleiding zorg;verslaving justitieel
dji-slachtofferloket|Slachtofferhulp en Schadefonds Geweldsmisdrijven|b|slachtofferhulp;schadefonds geweldsmisdrijven;slachtoffer;letselschade;uitkering schadefonds|Wet schadefonds geweldsmisdrijven
dji-slachtoffer-info|Slachtofferinformatie en spreekrecht|b|spreekrecht;slachtofferverklaring;informatie slachtoffer;slachtofferbericht;kennisgeving slachtoffer;kennisgeving
dji-slachtoffer-vrijlating|Berichten aan slachtoffers over verlof en vrijlating|b|vrijlating dader;verlof dader;slachtoffer informeren verlof;dadersinformatie slachtoffer;slachtofferbericht vrijlating
dji-slachtoffer-zeden|Zedenslachtoffers en Centra Seksueel Geweld|b|centrum seksueel geweld;seksueel geweld;zedenslachtoffer;slachtoffer verkrachting;csg
dji-nabestaanden|Nabestaanden van slachtoffers geweldsmisdrijven|b|nabestaande slachtoffer;nabestaanden misdrijf;nabestaandenuitkering;rouwbegeleiding
dji-mensenhandel-slachtoffer|Slachtoffers mensenhandel: opvang en verblijf|b|slachtoffer mensenhandel opvang;b8/3;verblijfsvergunning mensenhandel;comensha;categorale opvang
dji-veilig-thuis|Veilig Thuis, huiselijk geweld-meldingen|b|veilig thuis melding;meldpunt huiselijk geweld;zorgmelding;aanpak huiselijk geweld;vertrouwenspersoon kind`);

  d('r-jenv-nctv-justis', 'NCTV, Justis (screening), toezicht en crisisbeheersing', 'Terrorismebestrijding, Bibob, VOG-screening, Landelijk Bureau, cyber, crisisbeheersing');
  r(`nctv-dreigingsbeeld|Dreigingsbeeld Terrorisme Nederland (DTN)|w|dtn;dreigingsbeeld;dreigingsniveau;nctv dreigingsbeeld;terrorisme dreiging
nctv-persoonsdossiers|Terrorismeverdachten, extremisten en meldingen|s|terrorismeverdachte dossier;extremistenlijst;gerichte aanpak persoon;nctv melding;persoon van belang
nctv-cve|Persoonsgerichte aanpak en casusoverleg (radicalisering)|b|persoonsgerichte aanpak;casusoverleg;radicalisering melding;cve;landelijk steunpunt extremisme
nctv-terrorismefinanciering|Terrorismefinanciering en tegoeden|b|terrorismefinanciering;terrorisme tegoeden;bevroren tegoed terrorist;financiering terrorisme
nctv-vitale-processen|Vitale processen en bescherming vitale infrastructuur|w|vitale processen;vitale infrastructuur;bescherming kritieke;risicobeoordeling vitaal;kritieke processen
nctv-bewaken-beveiligen|Dreigingsinschatting personen en objecten (NCTV)|s|dreigingsinschatting persoon;beveiligingsmaatregel persoon;stelsel bewaken en beveiligen;beveiligde functie
nctv-luchtvaartbeveiliging|Beveiligingsplannen luchtvaart en havens|w|beveiligingsplan luchthaven;luchtvaartbeveiliging;havenbeveiliging;beveiligingsprogramma;securityprogramma
nctv-cyber|Cyberdreigingsbeeld en NCSC-meldingen|w|cybersecuritybeeld;ncsc;cyberdreigingsbeeld;cybermelding;nationaal cyber security centrum
nctv-ncsc-incidenten|Incidentinformatie en kwetsbaarheden (NCSC)|w|incidentinformatie;kwetsbaarheidsadvies;ncsc advies;beveiligingsadvies;security advisory
nctv-crisisinfo|Crisisbeheersing: lagebeelden en crisisstructuur (NCC)|w|nationaal crisiscentrum;ncc;lagebeeld;crisisstructuur;mict;crisisoverleg
nctv-nl-alert|NL-Alert, alarmering en waarschuwing|w|nl-alert;alarmering burgers;waarschuwingsbericht;cell broadcast;sirene
nctv-hybride|Hybride dreigingen en desinformatie|b|hybride dreiging;desinformatie;beinvloeding;statelijke actor;beinvloedingsoperatie
nctv-drones|Droneafweer en bescherming luchtruim|s|droneafweer;drone detectie;drone-incident;luchtruim bescherming;anti-drone
nctv-gevoelige-evenementen|Beveiliging grootschalige evenementen en protocollen|w|grootschalig evenement;evenementbeveiliging;veiligheidsplan evenement;nationaal evenement
nctv-risicobeoordelingen|Nationaal Veiligheidsprofiel en risicoanalyses|o|nationaal veiligheidsprofiel;risicoanalyse;nationaal risicobeeld;scenario risico;risicobeoordeling
justis-vog-aanvragen|Justis: VOG-aanvragen en screeningsresultaten|b|justis;vog aanvraag;aanvraagformulier vog;screening vog;vog natuurlijke persoon|Wet justitiele en strafvorderlijke gegevens
justis-vog-rechtspersoon|VOG voor rechtspersonen|b|vog rechtspersoon;vog bedrijf;vog nrp;vog organisatie
justis-bibob|Bibob-onderzoeken en adviezen (integriteitsscreening)|b|bibob;bibob-advies;integriteitsscreening;bibob-onderzoek;bibob-toets;landelijk bureau bibob|Wet Bevordering integriteitsbeoordelingen door het openbaar bestuur
justis-bibob-bedrijf|Bibob-gegevens over bedrijven en bestuurders|b|bibob bedrijf;bibob bestuurder;bibob ernstig risico;bibob financiering;bibob adviesaanvraag
justis-zorgregistratie|Registraties en toezichtgegevens beveiligingsbedrijven|w|particuliere beveiliging;beveiligingsbedrijf;beveiligingsvergunning;beveiliger;politiekeurmerk
justis-legalisatie|Legalisatie, apostilles en akten (Justis)|w|apostille justis;legalisatie justis;waarmerking justis;akte legaliseren
justis-notarissen|Beroepsregistraties: notarissen, deurwaarders, curatoren|p|beroepsregister;kandidaat-notaris;notarieel register;deurwaarders register;curatorenregister
justis-stichtingen|Stichtingen, verenigingen en rechtspersonen (toezicht)|o|stichting;vereniging;rechtspersoon;statuten;fundatie;maatschappelijke organisatie
justis-gokken|Toezicht op beroepsregister gokken en loterijen|w|loterijvergunning;gokspel;kansspelvergunning;sportprijsvraag;kansspelaanbieder
justis-privacy|Privacy- en screeningsregistratie justitie|b|privacyregister;screening justis;gegevensverwerking justitie;rechtmatigheid screening
justis-erkenningen|Erkenningen (gerechtsdeurwaarders, tolken, vertalers)|p|gerechtstolk;beedigd vertaler;rbtv;erkenning tolk;beedigd tolk;tolken en vertalers
nctv-toezicht-verkiezing|Beveiliging verkiezingsprocessen en desinformatiemonitoring|w|verkiezingsbeveiliging;verkiezingsproces;desinformatie verkiezing;ongewenste beinvloeding verkiezing
jenv-wetgeving|Wetgeving en beleid veiligheid en justitie|o|wetgeving justitie;wetsvoorstel veiligheid;beleidsstuk justitie;ontwerpbesluit
jenv-onderzoek-wodc|WODC-onderzoek en data (justitie)|o|wodc;onderzoeksrapport justitie;onderzoek recidive;recidivemonitor;cijfers justitie
jenv-politiek-ambtsbericht|Ambtsberichten en vertrouwelijke notities (JenV)|w|ambtsbericht justitie;vertrouwelijke notitie;notitie directie;ministersnotitie;dep.v. justitie
jenv-coc|Gedragscodes en erkenningen (Raad voor de Rechtspraak)|o|raad voor de rechtspraak;gedragscode;bestuur gerecht;rechtspraak jaarverslag`);

  d('r-am-ind', 'Asiel en Migratie: IND en vreemdelingen', 'Verblijfsvergunningen, asielprocedures, naturalisatie, biometrie vreemdelingen, toelating');
  r(`ind-vreemdelingennummer|Vreemdelingennummer (V-nummer) en dossiernummer|p|v-nummer;vreemdelingennummer;vnummer;ind-dossiernummer;vreemdeling nummer;a-nummer ind|Vreemdelingenwet 2000
ind-persoonsgegevens-vreemdeling|Persoonsgegevens vreemdelingen (naam, geboorteplaats, nationaliteit)|p|vreemdeling;geboorteland;nationaliteit vreemdeling;aliassen;alias;geboorteplaats
ind-verblijfsvergunning|Verblijfsvergunningen en verblijfsdoelen|p|verblijfsvergunning;verblijfsdoel;verblijfsdocument;residence permit;verblijfstitel;vvr|Vreemdelingenwet 2000
ind-asiel-aanvraag|Asielaanvragen en asielprocedure|b|asielaanvraag;asielzoeker;asielprocedure;asylum application;aanmeldgehoor;asielverzoek|Vreemdelingenwet 2000
ind-asiel-motieven|Asielmotieven, gehoren en vluchtverhaal|b|asielmotief;vluchtmotief;nader gehoor;eerste gehoor;vluchtverhaal;gehoorverslag;reden vlucht
ind-asiel-religie|Religie, geloofsovertuiging en politieke gerichtheid van asielzoekers|b|geloofsovertuiging;bekeerling;politiek activist;lid partij asiel;religieuze achtergrond
ind-asiel-seksueel|Seksuele gerichtheid en gender-identiteit in asielzaken|b|seksuele gerichtheid asiel;lhbti asiel;genderidentiteit asiel;homoseksualiteit asiel
ind-asiel-folter|Marteling, geweld en medische documenten in asielzaken|b|marteling;geweld asiel;medisch rapport asiel;istanbul protocol;letsel asiel;medische expertise asiel
ind-asiel-landeninfo|Landeninformatie en ambtsberichten asielbeleid|w|ambtsbericht asiel;landenbeleid;landeninformatie;landenrapport;veilig land van herkomst
ind-asiel-dublin|Dublin-procedure en eerste asiellanden|b|dublin;dublinclaim;eurodac;overdracht dublin;eerste land van asiel;dublin-overdracht
ind-asiel-eurodac|Eurodac: vingerafdrukken van asielzoekers|b|eurodac;eurodac-treffer;eurodac vingerafdruk;eurodac-hit
ind-asiel-besluit|Asielbesluiten: voornemen, beschikking, zienswijze|b|voornemen;beschikking asiel;zienswijze;besluit asielaanvraag;afwijzing asiel;inwilliging asiel
ind-asiel-status|Asielstatus, subsidiaire bescherming, statushouders|b|statushouder;vluchtelingenstatus;subsidiaire bescherming;asielstatus;vluchteling;vergunninghouder
ind-nareis|Nareis, gezinshereniging en gezinsvorming|p|nareis;gezinshereniging;gezinsvorming;nareizende;sponsor gezinshereniging;herenigd gezinslid
ind-dna-afstamming|DNA-onderzoek en afstammingsonderzoek bij nareis|b|dna afstamming;dna-test nareis;afstammingsonderzoek;bloedverwantschap test
ind-sponsor|Referent, sponsor en inkomenseisen|p|referent;sponsor;inkomenseis;bestaansmiddelen sponsor;toereikend inkomen;normbedrag sponsor
ind-biometrie|Biometrie: vingerafdrukken, gezichtsopname en handtekening vreemdelingen|b|biometrie;vingerafdruk vreemdeling;gezichtsopname vreemdeling;handtekening vreemdeling;biometrische gegevens|Vreemdelingenwet 2000
ind-vreemdelingenkaart|Verblijfsdocument en vreemdelingendocument (kaart)|p|verblijfsdocument kaart;vreemdelingendocument;vvr kaart;vreemdelingenkaart;verblijfskaart;residence card
ind-fotoschaduw|Foto's en kopieen identiteitsdocumenten vreemdelingen|b|foto vreemdeling;identiteitsdocument vreemdeling;kopie paspoort vreemdeling;paspoortkopie ind;documentenonderzoek
ind-werk-arbeid|Arbeid, tewerkstelling en kennismigrant|p|kennismigrant;arbeidsmigrant;werkvergunning;gvva;tewerkstellingsvergunning;tvv
ind-erkend-referent|Erkende referenten (bedrijven, onderwijsinstellingen)|w|erkend referent;referent bedrijf;sponsorregister;erkenning referent;erkende sponsor
ind-studie|Studie, onderwijs en stageverblijf|p|studievergunning;verblijf studie;student buitenland;student non-eu;stage verblijf
ind-medische-gronden|Medische omstandigheden en verblijf om medische redenen|b|medische behandeling verblijf;medisch advies bma;bma;uitstel vertrek medisch;medische gronden
ind-humanitair|Humanitaire en bijzondere verblijfsgronden|b|humanitair;buitenschuld;kinderpardon;bijzondere omstandigheden;verblijfsvergunning humanitair
ind-slachtoffer-mensenhandel|Slachtoffers mensenhandel en B9-regeling|b|b9-regeling;b8/3;slachtoffer mensenhandel verblijf;aangifte mensenhandel verblijf;verklaring mensenhandel
ind-toetsing-antecedenten|Antecedentenonderzoek en strafrechtelijke gegevens van vreemdelingen|b|antecedentenonderzoek;strafrechtelijk verleden vreemdeling;openbare orde;gevaar openbare orde;ongewenstverklaring
ind-intrekking|Intrekking, afwijzing en ongewenstverklaring|b|intrekking verblijfsvergunning;ongewenstverklaard;inreisverbod;terugkeerbesluit;afwijzing verblijf
ind-inreisverbod|Inreisverbod en entreeverbod|b|inreisverbod;entreeverbod;iv-registratie;sis-signalering vreemdeling;toegangsverbod
ind-naturalisatie|Naturalisatie en optie (Nederlanderschap)|p|naturalisatie;naturalisatieverzoek;optie nederlanderschap;nederlandse nationaliteit;naturalisatieceremonie|Rijkswet op het Nederlanderschap
ind-naturalisatie-test|Inburgering, taal en naturalisatietoets|p|naturalisatietoets;inburgeringsexamen;taaltoets naturalisatie;kno-toets;knm
ind-naturalisatie-onderzoek|Integriteits- en antecedentenonderzoek bij naturalisatie|b|naturalisatie antecedenten;integriteit naturalisatie;strafrecht naturalisatie;naturalisatie weigering
ind-nederlanderschap-verlies|Verlies en intrekking Nederlanderschap|b|verlies nederlanderschap;intrekking nationaliteit;ontneming nederlanderschap;nationaliteit verlies
ind-euregeling|EU-burgers en familieleden (Verblijfsrecht)|p|eu-burger;eer-burger;familielid eu-burger;unieburger;eu-verblijfsrecht;verblijfsrecht eu
ind-brexit|Brexit-verblijfsdocumenten (Terugtrekkingsakkoord)|p|brexit;uk-burger;terugtrekkingsakkoord;verblijfsdocument brexit;britse onderdaan
ind-oekraine|Tijdelijke bescherming (Oekraine)|p|tijdelijke bescherming;oekraine;ontheemde;rtb;richtlijn tijdelijke bescherming
ind-vreemdelingen-keten|Gegevensuitwisseling vreemdelingenketen (Basisvoorziening Vreemdelingen)|b|basisvoorziening vreemdelingen;bvv;vreemdelingenketen;ketensysteem;ketenpartners vreemdeling|Vreemdelingenwet 2000
ind-juridische-hulp|Rechtsbijstand en gemachtigden vreemdelingen|p|rechtsbijstand asiel;advocaat vreemdeling;gemachtigde;rechtshulpverlener;vluchtelingenwerk
ind-bezwaar-beroep|Bezwaar en beroep vreemdelingenzaken|b|bezwaar ind;beroep vreemdeling;beroepsprocedure;voorlopige voorziening;bezwaarschrift ind
ind-leges|Leges, kosten en betalingen aanvragen|p|leges;legesbetaling;kosten aanvraag;ind-tarief;betaald bedrag aanvraag
ind-klacht-informatie|Klachten, brieven en contacten met de IND|p|klacht ind;ind-klantcontact;ind contact;contactcentrum ind;afspraak ind
ind-statistiek|Migratiecijfers en statistiek (open data)|o|migratiecijfers;asielinstroom;instroomcijfers;asielstatistiek;ind-monitor
ind-ketenmonitor|Monitoring en risicoprofielen migratie|b|risicoprofiel migratie;misbruik verblijfsregeling;schijnrelatie;schijnhuwelijk;fraudesignaal`);

  d('r-am-coa-dtv', 'Asiel en Migratie: opvang (COA), terugkeer (DT&V), toezicht', 'Opvang asielzoekers, uitzetting, vertrek, terugkeer, vreemdelingentoezicht, AZC');
  r(`coa-bewoner|Bewoners azc en opvanglocatie (COA)|b|bewoner azc;bewoner;azc;opvanglocatie;asielzoekerscentrum;coa-locatie;bewonersnummer
coa-opvang-plaatsing|Plaatsing, overplaatsing en kamerindeling|b|plaatsing azc;overplaatsing azc;kamerverdeling;kamerindeling;woonruimte azc
coa-leefgeld|Leefgeld, zakgeld en verstrekkingen|p|leefgeld;zakgeld;wekelijkse uitkering coa;verstrekkingen;coa-pas;kookgeld
coa-medische-opvang|Medische zorg en verwijzingen bewoners (GZA)|b|gza;gezondheidszorg asielzoekers;medische zorg azc;huisarts azc;medisch dossier bewoner;verwijzing zorg
coa-kwetsbaar|Kwetsbare bewoners: alleenstaande minderjarigen, slachtoffers|b|ama;alleenstaande minderjarige;kwetsbare asielzoeker;amv;lhbti opvang;ama-opvang
coa-nidos|Voogdij Nidos en minderjarige vreemdelingen|b|nidos;voogd;voogdij amv;alleenstaande minderjarige vreemdeling;voogdijinstelling
coa-onderwijs|Onderwijs en activiteiten in de opvang|p|onderwijs azc;taalles azc;activiteiten azc;kinderen azc;schoolgaand kind azc
coa-incident|Incidenten, overlast en veiligheid in de opvang|b|incident azc;overlast azc;geweld azc;veiligheid azc;huisregels;ordemaatregel azc
coa-bewonersadministratie|Aanwezigheidsregistratie en meldplicht bewoners|p|aanwezigheidsregistratie;presentie azc;meldplicht azc;aanwezigheid;afwezigheid melden
coa-statushouders-huisvesting|Statushouders: huisvesting en gemeentelijke koppeling|p|statushouder huisvesting;huisvesting statushouder;koppeling gemeente;taakstelling statushouders;woningtoewijzing statushouder
coa-contract-opvang|Contracten met opvanglocaties en gemeenten|w|opvangcontract;huurcontract azc;gemeente azc;crisisnoodopvang;noodopvang;pol
coa-vrijwilligers|Vrijwilligers, beveiligers en medewerkers azc|p|vrijwilliger azc;beveiliger azc;medewerker azc;locatiemanager azc;beveiligingspersoneel azc
coa-materiele-uitkering|Materiele uitkering en rechtmatigheid|p|materiele uitkering;uitkering vreemdeling;rechtmatig verblijf uitkering;rva;regeling verstrekkingen asielzoekers
dtv-vertrek|Terugkeer en vertrekdossiers (DT&V)|b|dt&v;dienst terugkeer en vertrek;vertrekdossier;terugkeerdossier;vertrek;vertrekgesprek
dtv-laissez-passer|Laissez-passers en reisdocumenten voor terugkeer|b|laissez-passer;lp-aanvraag;vervangend reisdocument;terugkeerdocument;reisdocument terugkeer
dtv-identiteitsvaststelling|Identiteitsvaststelling en presentaties bij ambassades|b|presentatie ambassade;identiteitsvaststelling;herkomstland terugkeer;consulaire presentatie
dtv-uitzetting|Gedwongen vertrek en uitzettingen (escorts)|b|gedwongen vertrek;uitzetting;escort;uitzettingsvlucht;verwijdering vreemdeling;uitzettingsbesluit
dtv-vrijwillig|Vrijwillig vertrek en IOM-terugkeersteun|p|vrijwillig vertrek;iom;terugkeersteun;remigratie;herintegratie;terugkeerhulp
dtv-vbl|Vreemdelingen in bewaring en detentiecentra (DT&V)|b|vreemdelingenbewaring;detentiecentrum zeist;bewaringslocatie;grensdetentie;uitzetcentrum
dtv-grensbewaking|Grenstoezicht en grenscontroles|b|grenscontrole;grensdoorlating;grensbewaking;toegangsweigering;grensdocument;binnengrens
dtv-aanhouding-vreemdeling|Aanhouding en identificatie van illegale vreemdelingen|b|illegaal verblijf;onrechtmatig verblijf;aanhouding vreemdeling;vreemdelingentoezicht;mobiel toezicht vreemdelingen
dtv-ongewenste-vreemdeling|Ongewenst verklaarde vreemdelingen (lijst)|b|ongewenste vreemdeling;ongewenstverklaring lijst;ongewenstverklaard persoon;uitzetting verbod
dtv-ketensamenwerking|Gegevens uit migratiestelsel: samenwerking marechaussee, politie, IND|b|ketensamenwerking vreemdelingen;vreemdelingenketen overleg;risico asielstroom;ketenpartner migratie`);

  d('r-lvvn-landbouw', 'Landbouw: percelen, dieren, mest en subsidies (RVO, LVVN)', 'Perceelregistratie, gewassen, GLB-subsidies, dierenregistratie (I&R), mest, gewasbescherming');
  r(`lb-brp-perceel|Basisregistratie Gewaspercelen (BRP)|w|brp gewaspercelen;gewasperceel;perceel;perceelnummer;gewas;gewascode;landbouwperceel
lb-agrarisch-bedrijf|Agrarische bedrijven en bedrijfsnummer (KVK/BRS)|w|agrarisch bedrijf;relatienummer rvo;ubn;bedrijfsnummer;brs;landbouwer;bedrijfsregistratie
lb-gecombineerde-opgave|Gecombineerde opgave en landbouwtelling|w|gecombineerde opgave;landbouwtelling;opgave gewassen;landbouwopgave;steekproef landbouw
lb-glb-betalingsrechten|GLB-betalingsrechten en directe betalingen|w|glb;betalingsrecht;directe betaling;basisbetaling;ecoregeling;glb-betaling;eco-regeling
lb-glb-aanvraag|GLB-aanvragen en toezicht (steekproeven)|w|glb-aanvraag;glb controle;satelliet controle;steekproef glb;cross compliance;conditionaliteit
lb-glb-plattelandsontwikkeling|Plattelandsontwikkelingsprogramma (POP) en agrarische subsidies|w|pop3;plattelandsontwikkeling;glb-subsidie;leader;agrarische subsidie
lb-glb-boeten|Kortingen, sancties en terugvorderingen GLB|w|korting glb;sanctie glb;terugvordering glb;fraude glb;boete glb
lb-pachtovereenkomst|Pacht- en eigendomsgegevens landbouwgrond|p|pacht;pachtovereenkomst;pachter;verpachter;pachtprijs;landbouwgrond eigendom;grondkamer
lb-grondprijzen|Grondprijzen en landbouwgrondtransacties|w|grondprijs landbouw;landbouwgrondtransactie;pachtnormen;grondmarkt
lb-dieren-ir|Identificatie en Registratie (I&R) van dieren|w|i&r;dierregistratie;diernummer;oormerk;levensnummer;ubn dier;rvo i&r
lb-dieren-runderen|Runderen: geboorte, verplaatsing, afvoer|w|rund;kalf;rundveeregistratie;rundernummer;melkvee;melkkoe;afvoermelding
lb-dieren-varkens|Varkens, pluimvee, kleine herkauwers|w|varken;varkenshouderij;pluimvee;kip;schaap;geit;kippen;varkenshouder
lb-dieren-bedrijf|Bedrijfsgegevens veehouderij (dierhouder, dieraantallen)|w|dierhouder;veehouder;dieraantallen;aantal dieren;veebedrijf;productierechten
lb-paarden|Paarden en paardenpaspoorten|p|paard;paardenpaspoort;equidenpaspoort;chip paard;registratie paard;paardenhouder
lb-honden-katten|Honden, katten en huisdierregistratie|p|hond;chipnummer;dierenpaspoort;kat;huisdier;dierenregister;pet passport
lb-dieren-gezondheid|Diergezondheid en uitbraken (MKZ, vogelgriep, afrikaanse varkenspest)|w|vogelgriep;mkz;afrikaanse varkenspest;dierziekte;aviaire influenza;uitbraak dierziekte
lb-dieren-diergeneesmiddelen|Diergeneesmiddelen en antibioticagebruik|w|antibiotica dier;antibioticagebruik;diergeneesmiddel;sdd;veterinair voorschrift;dierenarts voorschrift
lb-dierenarts|Dierenartsen en veterinaire registraties|p|dierenarts;veearts;dierenartsnummer;veterinair;kvdr;praktijk dierenarts
lb-dierenwelzijn|Dierenwelzijn en handhaving (Landelijke Inspectiedienst Dierenbescherming)|w|dierenwelzijn;dierenmishandeling;lid;verwaarlozing dier;dierenpolitie;welzijnscontrole
lb-diertransport|Diertransporten en transportvergunningen|w|diertransport;transportvergunning dieren;transporteur;dierenvervoer;transportdocument dier
lb-slacht|Slachthuizen, keuringen en slachtgegevens|w|slachthuis;keuring slacht;slachtgegevens;vleeskeuring;slachterij;slachtnummer
lb-mest|Mest: mestboekhouding, productie en plaatsingsruimte|w|mestboekhouding;mestproductie;fosfaat;stikstofgebruiksnorm;mestafzet;mest;plaatsingsruimte|Meststoffenwet
lb-mest-transport|Mesttransporten en vervoersbewijzen|w|mesttransport;vervoersbewijs dierlijke meststoffen;vdm;transportbewijs mest;mestvervoer
lb-mest-fosfaatrechten|Fosfaatrechten en graasdierpremie|w|fosfaatrechten;fosfaatreductieplan;graasdierpremie;fosfaatrecht;productierecht
lb-gewasbescherming|Gewasbeschermingsmiddelen: toelating en gebruik (Ctgb)|w|ctgb;gewasbeschermingsmiddel;toelating middel;bestrijdingsmiddel;pesticide;werkzame stof
lb-gewasbescherming-gebruik|Gebruiksgegevens gewasbescherming en spuitlogboek|w|spuitlogboek;gebruiksregistratie;toepassing middel;spuitregistratie;dosering middel
lb-plantgezondheid|Plantgezondheid, paspoorten en keuringen|w|plantenpaspoort;fytosanitair;plantgezondheid;fytosanitair certificaat;nvwa plantenkeuring;quarantaine
lb-zaaizaad|Zaai- en pootgoed: keuring en rassen|w|pootgoed;zaaizaad;rassenlijst;keuring pootgoed;nak;plantenrassen
lb-kwaliteit-producten|Kwaliteitsregelingen en geografische aanduidingen|o|biologisch;skal;gbi;beschermde oorsprongsbenaming;kwaliteitsregeling;g.a.
lb-biologisch|Biologische bedrijven en certificering (Skal)|w|biologisch bedrijf;skal-certificaat;biologische landbouw;bio-certificaat;skal-nummer
lb-melkquota-zuivel|Zuivel: melkgegevens en kwaliteitscontrole|w|melkproductie;melkleverantie;zuivel;zuivelfabriek;melkprijs;melkkwaliteit
lb-landbouwstatistiek|Landbouwcijfers en prijsmonitoring|o|landbouwcijfers;landbouwstatistiek;prijsnoteringen;landbouwprijzen;agrimonitor
lb-water-landbouw|Wateronttrekking en drainage landbouw|w|wateronttrekking;drainage;beregening;onttrekkingsmelding;grondwateronttrekking landbouw
lb-vergunning-stikstof|Natuurvergunningen en stikstof voor agrarische bedrijven|w|natuurvergunning;stikstof boer;pas melding;agrarische natuur vergunning;beeindigingsregeling
lb-opkoop-boeren|Bedrijfsbeeindiging en opkoopregelingen|p|opkoopregeling;lbv;lbv-plus;bedrijfsbeeindiging;boer uitkoop;stoppersregeling
lb-pachter-persoonsgegevens|Persoonsgegevens landbouwers (BSN, IBAN) in subsidiedossiers|p|landbouwer bsn;boer iban;ondernemer landbouw;aanvrager glb;agrarier`);

  d('r-lvvn-natuur-nvwa', 'Natuur, visserij, voedselveiligheid en NVWA', 'NVWA-inspecties, voedselveiligheid, visserij, natuurbescherming, jacht, bos, faunaschade');
  r(`nvwa-inspectie|NVWA-inspectierapporten en controlebevindingen|w|nvwa;inspectierapport nvwa;controlerapport;keuring nvwa;inspectiebevinding;nvwa-controle
nvwa-voedselbedrijf|Voedselbedrijven en registraties|w|voedselbedrijf;registratie voedselbedrijf;horeca inspectie;levensmiddelenbedrijf;voedselondernemer;haccp
nvwa-voedselveiligheid|Voedselveiligheid, recalls en monsters|w|terugroepactie voedsel;recall;monster levensmiddel;voedselveiligheid;rasff;besmetting voedsel
nvwa-allergenen|Allergenen en etikettering|w|allergenen;etikettering;voedingswaarde;claim voedsel;ingredienten;voedseletiket
nvwa-visserij-vergunning|Visserijvergunningen en vangstregistratie|w|visvergunning;vangstregistratie;visdagboek;vangstmelding;kotter;visserijvergunning|Visserijwet 1963
nvwa-visquota|Visquota en vangstbeperkingen|w|visquotum;quotum;tac;vangstbeperking;zeevisserij quota
nvwa-vissersschepen|Vissersvaartuigen, ais/vms en positiegegevens|w|vissersvaartuig;vms;vessel monitoring;positie schip;vaartuigregistratie;visserijregister;vissersschip
nvwa-visserij-handhaving|Visserijhandhaving en bestuurlijke boetes|w|visserijhandhaving;boete visserij;overtreding visserij;inspectie visserij;vangstcontrole
nvwa-visaquacultuur|Aquacultuur, kweekbedrijven en visziekten|w|aquacultuur;viskweek;mosselkweek;oesters;visziekte;kweekbedrijf
nvwa-sportvisserij|Sportvisakten en hengelaars|p|vispas;sportvisakte;hengelaar;visakte;vergunning vissen;sportvisserij
nvwa-jacht|Jacht, jachtakten en faunaschade|p|jachtakte;jachtgebied;wildbeheer;wildschade;faunabeheereenheid;jacht
nvwa-wildbeheer|Wildbeheer, afschot en schadebestrijding|w|afschot;schadebestrijding;beheer;populatiebeheer;ontheffing afschot;faunabeheerplan
nat-natura2000|Natura 2000-gebieden en beschermde natuurgebieden|o|natura 2000;beschermd natuurgebied;natuurnetwerk;nnn;gebied natura2000;habitatrichtlijn
nat-soorten|Beschermde soorten en natuurmeldingen|w|beschermde soort;soortenbescherming;flora en fauna;rode lijst;soortenregister;ontheffing soort
nat-waarnemingen|Natuurwaarnemingen en soortenregistraties (NDFF)|o|ndff;waarneming;soortwaarneming;natuurwaarneming;telgegevens;waarneming.nl
nat-vergunning|Natuurvergunningen en ontheffingen (Wnb)|w|natuurvergunning;ontheffing wnb;wet natuurbescherming;stikstofvergunning;omgevingsvergunning natuur|Wet natuurbescherming
nat-bos|Bos, houtopstanden en kapmeldingen|w|kapmelding;houtopstand;bosbeheer;herplant;bosbouw;kapverbod;boscompensatie
nat-natuurbeheer-subsidie|Subsidies natuurbeheer (SNL)|w|snl;natuurbeheer subsidie;beheerpakket;agrarisch natuurbeheer;subsidie natuur
nat-exoten|Invasieve exoten en cites-meldingen|w|invasieve exoot;exoten;unielijst;cites ontheffing;vreemde soort
nat-dieren-wild|Wilde dieren in gevangenschap en circussen|w|dierentuin;circus;wilde dieren;houderschap;positieflijst;dierentuinvergunning
nat-proefdieren|Proefdieren en dierproeven (CCD)|w|proefdier;dierproef;ccd;centrale commissie dierproeven;dierproefvergunning;ivd
nat-dierlijke-bijproducten|Dierlijke bijproducten en destructie|w|dierlijke bijproducten;destructie;cadavers;rendac;categorie 3;vleesafval
nat-eten-grensinspectie|Grensinspectieposten en invoercontroles|w|grensinspectiepost;invoercontrole;chedd;ched;gezondheidscertificaat;import dier;tracesnt
nat-handelsvergunning-voedsel|Export- en gezondheidscertificaten levensmiddelen|w|exportcertificaat;gezondheidscertificaat;export voedsel;exportkeuring;veterinair certificaat
nat-eierhandel|Eieren, vlees en zuivel: keuring en traceerbaarheid|w|eiercode;traceerbaarheid;vleescertificaat;eierhandel;vleeshandel;eierbedrijf
nat-regionale-voedselstrategie|Voedselstrategie, voedselvoorziening en voedselzekerheid|o|voedselzekerheid;voedselstrategie;voedselvoorziening;voedselnoodplan;eiwittransitie
nat-voedingsadvies|Voedingscentrum en consumentenvoorlichting|o|voedingscentrum;schijf van vijf;voedingsrichtlijn;voedselvoorlichting;consumentenvoorlichting
nat-landschap|Landschap, erfgoed en groene ruimte|o|landschap;landschapsbeheer;groene ruimte;nationaal park;nationaal landschap;staatsbosbeheer
nat-klachten-inspectie|Klachten en meldingen bij NVWA|p|nvwa klacht;melding nvwa;meldpunt voedsel;klacht voedselveiligheid;nvwa melding burgers
nat-opsporing-nvwa|NVWA-opsporing: strafrechtelijke onderzoeken|b|nvwa opsporing;boa nvwa;dierenwelzijn strafzaak;nvwa onderzoek;ioov;informatie en opsporingsdienst`);

  d('r-ocw-duo', 'Onderwijs: DUO, studiefinanciering, BRON en diploma\'s', 'Basisregister Onderwijs, studiefinanciering, diploma\'s, inspectie, bekostiging, leerlingen');
  r(`duo-onderwijsnummer|Onderwijsnummer en persoonsgebonden nummer (PGN)|p|onderwijsnummer;pgn;persoonsgebonden nummer;leerlingnummer;studentnummer;leerling-id
duo-bron|Basisregister Onderwijs (BRON): inschrijvingen|p|bron;basisregister onderwijs;inschrijving onderwijs;bron-bestand;onderwijsinschrijving;peildatum inschrijving
duo-leerling|Leerlinggegevens po, vo en mbo|p|leerling;leerling po;leerling vo;mbo-student;onderwijsdeelnemer;deelnemer
duo-bron-resultaten|Resultaten, examens en doorstroom|p|examenresultaat;eindcijfer;doorstroom;overgangsadvies;cito;eindtoets;centraal examen;slaag
duo-diploma|Diploma's en diplomaregister|p|diploma;diplomaregister;diplomagegevens;behaald diploma;getuigschrift;onderwijs diploma
duo-diploma-erkenning|Erkenning buitenlandse diploma's (Nuffic/IDW)|p|diplomawaardering;buitenlands diploma;credentialevaluatie;nuffic;diplomavergelijking;erkenning diploma
duo-leerplicht|Leerplicht, verzuim en voortijdig schoolverlaters|b|leerplicht;schoolverzuim;vsv;voortijdig schoolverlater;verzuimmelding;leerplichtambtenaar|Leerplichtwet 1969
duo-passend-onderwijs|Passend onderwijs, indicaties en ondersteuning|b|passend onderwijs;ondersteuningsbehoefte;toelaatbaarheidsverklaring;tlv;leerlinggebonden financiering;speciaal onderwijs
duo-dyslexie|Dyslexie, dyscalculie en onderwijsbeperkingen|b|dyslexie;dyscalculie;ontwikkelingsachterstand;leerprobleem;beperking leerling;onderwijshandicap
duo-vervroegd|Zorg- en gedragsgegevens van leerlingen|b|gedragsproblemen;zorgdossier leerling;schoolzorg;zorgadvies;leerlingvolgsysteem;zorgteam
duo-studiefinanciering|Studiefinanciering: aanvragen en toekenningen|p|studiefinanciering;stufi;studiefinanciering aanvraag;basisbeurs;aanvullende beurs;studielening|Wet studiefinanciering 2000
duo-studielening|Studieschuld, aflossing en rentegegevens|p|studieschuld;aflossing;rente studielening;terugbetalen studieschuld;leenstelsel;schuldrestant
duo-aflossing|Aflossingsregeling, draagkracht en kwijtschelding studieschuld|p|aflossingsregeling;draagkrachtmeting;kwijtschelding studieschuld;schuldrestant kwijtschelding;aanvullende lening
duo-ov-student|Studentenreisproduct en ov-studentenkaart|p|studentenreisproduct;ov-studentenkaart;ov-jaarkaart student;reisrecht;weekend studenten
duo-collegegeld|Collegegeld en tegemoetkoming|p|collegegeld;wettelijk collegegeld;instellingscollegegeld;tegemoetkoming scholieren;tegemoetkoming schoolkosten
duo-student-fraude|Uitwonendheid en controle (fraude) studiefinanciering|b|uitwonend;uitwonendencontrole;fraude studiefinanciering;adrescontrole duo;woonplaats student
duo-tegemoetkoming-onderwijs|Tegemoetkoming onderwijsbijdrage en schoolkosten|p|ovb;tegemoetkoming onderwijsbijdrage;studiekosten;schoolkostenvergoeding;ov-bijdrage
duo-bekostiging|Bekostiging van scholen en instellingen|w|bekostiging;lumpsum;schoolfinanciering;bekostigingsgegevens;rijksbijdrage onderwijs;bekostigingsjaar
duo-teldatum|Leerlingtellingen en teldatum|w|teldatum;1 oktober;leerlingentelling;teldatum bekostiging;aantal leerlingen school
duo-instelling|Onderwijsinstellingen, brinnummers en locaties|o|brin;brinnummer;school;onderwijsinstelling;vestiging;crebo;cohort
duo-opleiding|Opleidingen, croho en crebo|o|croho;crebo;opleiding;opleidingscode;studierichting;registerinstelling
duo-docenten|Onderwijspersoneel (leraren, bevoegdheden)|p|leraar;docent;onderwijsbevoegdheid;lerarenregister;bevoegdheid;onderwijsassistent;schoolleider
duo-lerarenbeurs|Lerarenbeurs en subsidies voor onderwijspersoneel|p|lerarenbeurs;studieverlof leraar;nascholing leraar;subsidie leraar
duo-jaarverslagen|Jaarverslagen en verantwoording onderwijsinstellingen|o|jaarverslag school;verantwoording onderwijs;jaarrekening onderwijs;onderwijsjaarverslag;onderwijsrekening
duo-ib-groep|Inkomensafhankelijke betalingen (IB-groep) en bestuursbesluiten|w|ib-groep;bestuursbesluit;beschikking duo;bestuursrechtelijk besluit onderwijs
duo-duo-contact|Contacten, klachten en berichten van studenten (Mijn DUO)|p|mijn duo;duo bericht;duo klacht;duo-contact;berichtenbox duo
duo-inspectie|Inspectie van het Onderwijs: onderzoeken en waarderingen|w|inspectie onderwijs;onderzoek school;kwaliteitsoordeel;toezicht onderwijs;zeer zwak;waardering school
duo-inspectie-signalen|Signalen, klachten en meldingen onderwijsinspectie|p|signaal inspectie;klacht inspectie;meldpunt onderwijs;onderwijsklacht;meldingen vertrouwensinspecteur
duo-vertrouwensinspecteur|Meldingen seksueel misbruik, geweld, discriminatie op school|b|vertrouwensinspecteur;seksueel misbruik school;geweld school;discriminatie school;radicalisering school
duo-onderwijsachterstanden|Onderwijsachterstanden en gewichtenregeling|b|achterstandenscore;onderwijsachterstand;gewicht leerling;opleiding ouders;cbs-gewicht
duo-peuter-kinderopvang|Voorschoolse educatie en peuterspeelzaal|p|voorschoolse educatie;peuterspeelzaal;voor- en vroegschoolse educatie;vve
duo-hoger-onderwijs|Hoger onderwijs: inschrijving, numerus fixus, selectie|p|numerus fixus;studiekeuze;selectie opleiding;decentrale selectie;eerstejaarsstudent
duo-promovendi|Promovendi, wetenschappelijk personeel en onderzoekers|p|promovendus;aio;wetenschappelijk personeel;onderzoeker;postdoc;hoogleraar
duo-examinering|Examenmateriaal en surveillance (embargo)|w|examenmateriaal;examenopgaven;examenbundel;centrale examens embargo;cvte;toetsmateriaal
duo-open-onderwijs|Open data onderwijs en onderwijscijfers|o|open onderwijsdata;onderwijscijfers;studiekeuze123;onderwijs open data;kerncijfers onderwijs`);

  d('r-ocw-cultuur-archief', 'Cultuur, erfgoed, media, wetenschap en archieven', 'Rijksdienst voor het Cultureel Erfgoed, Nationaal Archief, musea, subsidies, media, onderzoek');
  r(`rce-monumenten|Rijksmonumenten en monumentenregister|o|rijksmonument;monumentenregister;monumentnummer;rce;monument;beschermd stadsgezicht|Erfgoedwet
rce-archeologie|Archeologie: vondsten en vindplaatsen (ARCHIS)|o|archeologie;archis;vondst;vindplaats;opgraving;archeologische waarde
rce-archeologie-locaties|Gevoelige vindplaatsen en vondstlocaties|w|vindplaats locatie;vondstlocatie;metaaldetector;sensitieve locatie;archeologisch depot
rce-collectie|Museumcollecties en collectiegegevens|o|collectie;museumcollectie;objectnummer;kunstwerk;inventarisnummer museum;collectiegegevens
rce-collectie-roofkunst|Herkomstonderzoek en restitutie (Nazi-roofkunst)|b|roofkunst;herkomstonderzoek;restitutie;ns-roofkunst;restitutiecommissie;herkomst kunstwerk
rce-kunstwerken-verzekering|Indemniteitsregeling en verzekerde waarden|w|indemniteit;verzekerde waarde;kunstverzekering;bruikleen;waarde kunstwerk
rce-subsidie-cultuur|Cultuursubsidies en fondsen|w|cultuursubsidie;subsidie cultuur;fonds podiumkunsten;cultuurfonds;subsidie museum;bis
rce-subsidie-aanvrager|Gegevens van aanvragers en kunstenaars|p|kunstenaar;aanvrager cultuur;culturele instelling;subsidieaanvrager cultuur;auteur
rce-erfgoed-export|Uitvoer van cultuurgoederen (vergunning)|w|uitvoervergunning cultuurgoed;cultuurgoederen;kunst export;export cultuur;verzoek uitvoer
rce-cultuurgoederen-eigenaar|Eigenaren van beschermde cultuurgoederen|p|eigenaar cultuurgoed;beschermd cultuurgoed;kunsteigenaar;registratie cultuurgoed
rce-cultureel-erfgoed-meldingen|Meldingen van schade en bedreiging van erfgoed|w|schade monument;erfgoedschade;melding erfgoed;herstel monument;erfgoedmelding
rce-monumentenzorg-subsidie|Subsidies voor monumenteneigenaren|p|monumentensubsidie;restauratiesubsidie;monumentenpand;subsidie monumenten;eigenaar monument
rce-immaterieel|Immaterieel erfgoed en tradities|o|immaterieel erfgoed;traditie;ambacht;levend erfgoed;unesco
na-archief-stukken|Archieven en inventarissen (Nationaal Archief)|o|archief;inventaris;archiefstuk;toegangsnummer;inventarisnummer;nationaal archief|Archiefwet
na-archief-beperkt|Beperkt openbare archiefstukken en beperkingen|w|openbaarheidsbeperking;beperkt openbaar;sperfrist;archiefbeperking;openbaarheid archief
na-archief-persoons|Persoonsgebonden archiefstukken (dossiers van burgers)|p|persoonsdossier archief;persoonsarchief;archief over personen;clientdossier archief;persoonlijk archief
na-selectielijst|Selectielijsten, bewaartermijnen en vernietiging|w|selectielijst;bewaartermijn;vernietiging;rsdoc;archiefselectie;vernietigingslijst
na-overbrenging|Overbrenging en opslag van archieven (e-depot)|w|overbrenging archief;e-depot;digitaal depot;duurzame toegankelijkheid;archiefoverdracht
na-informatiehuishouding|Informatiehuishouding en documentbeheer (DMS)|w|informatiehuishouding;documentbeheer;dms;zaaksysteem;metadata archief;archiefregeling
na-genealogie|Genealogische gegevens en bevolkingsregisters (historisch)|p|genealogie;bevolkingsregister;kerkboek;stamboom;burgerlijke stand historisch;persoonskaart
na-kaarten-beeld|Kaarten, foto's en audiovisueel erfgoed|o|kaart;foto;audiovisueel;film;beeldbank;collectie beeld
na-kaarten-geluid|Beeld en Geluid: media-archief en rechten|w|beeld en geluid;media-archief;mediarechten;uitzending;omroeparchief;programmarechten
media-omroepen|Omroepen, concessies en publieke media|o|omroep;concessie;publieke omroep;npo;erkenning omroep;mediawet
media-persvrijheid|Perssteun en journalistieke bronnen|b|persvrijheid;journalistieke bron;bronbescherming;perssubsidie;journalist bron
media-commissariaat|Commissariaat voor de Media: toezicht en klachten|w|commissariaat voor de media;mediatoezicht;kijkwijzer;reclame-inbreuk;mediaklacht;mediawet
media-auteursrecht|Auteursrecht, naburige rechten en vergoedingen|w|auteursrecht;naburige rechten;thuiskopie;buma stemra;sena;repro
media-boeken|Boekenfonds, bibliotheken en leden|p|bibliotheek;bibliotheeklid;lenerspas;leengegevens;lidmaatschap bibliotheek;leesbevordering
media-sport|Sportdeelname en sportverenigingen|p|sportvereniging;sportclub;sportdeelname;sportbond;lid sportbond;knvb
media-doping|Dopingcontroles en uitslagen|b|dopingcontrole;dopingtest;doping;dopingreglement;dopingautoriteit;test sporter
media-topsport|Topsporters en topsportsubsidie|p|topsporter;nocnsf;topsportstatus;topsportsubsidie;sportbeurs;atleet
wet-wetenschap-fondsen|Wetenschapsfinanciering en onderzoeksfondsen (NWO)|w|nwo;onderzoeksfinanciering;projectaanvraag nwo;onderzoeksproject;onderzoekssubsidie;veni
wet-wetenschap-integriteit|Wetenschappelijke integriteit en klachten|b|wetenschappelijke integriteit;integriteitsklacht;lowi;plagiaat;datamanipulatie;commissie wetenschappelijke integriteit
wet-onderzoeksdata|Onderzoeksdata en datamanagementplannen|w|onderzoeksdata;data management plan;dmp onderzoek;fair data;onderzoeksdataset
wet-proefpersonen|Proefpersonen en medisch-wetenschappelijk onderzoek|b|proefpersoon;toestemming proefpersoon;medisch-wetenschappelijk onderzoek;metc;informed consent;deelnemer onderzoek
wet-kennisinstellingen|Kennisinstellingen en onderzoeksinstituten|o|kennisinstelling;onderzoeksinstituut;tno;knaw;universiteit;onderzoeksorganisatie`);

  d('r-szw-uwv', 'Sociale zekerheid: UWV (uitkeringen, werk, medisch)', 'Polisadministratie, WW, WIA, WAO, Ziektewet, Wajong, re-integratie, medische beoordelingen');
  r(`uwv-polis|Polisadministratie: dienstverbanden en lonen|p|polisadministratie;dienstverband;loon polis;verzekerd loon;verloonde uren;sv-loon;loonaangifte uwv
uwv-polis-werkgever|Werkgever, loonheffingennummer en verzekeringsplicht|p|werkgever;loonheffingennummer uwv;premiecode;sector werkgever;verzekeringsplicht;sectorpremie
uwv-ww|WW-uitkering: aanvraag, duur en bedrag|p|ww-uitkering;werkloosheidsuitkering;ww-aanvraag;ww-duur;dagloon;ww uitkering|Werkloosheidswet
uwv-ww-sollicitatie|Sollicitatieplicht en werkzoekendenregistratie|p|sollicitatieplicht;sollicitatie;werkzoekende;werk.nl;sollicitatieverplichting;werkmap
uwv-ww-maatregelen|Maatregelen, boetes en terugvordering UWV|b|maatregel uwv;boete uwv;terugvordering uwv;benadeling;uwv sanctie;boeterapport
uwv-ziektewet|Ziektewet en ziekmelding werknemers|b|ziektewet;ziekmelding;ziekteperiode;eerste ziektedag;ziekmelding uwv;zw-uitkering|Ziektewet
uwv-verzuim|Verzuimgegevens en probleemanalyse (re-integratie)|b|verzuim;probleemanalyse;plan van aanpak;re-integratieverslag;eerstejaarsevaluatie;verzuimduur
uwv-medisch-keuring|Medische beoordelingen en verzekeringsartsen (UWV)|b|medisch onderzoek uwv;verzekeringsarts;medische beoordeling;fml;belastbaarheid;medisch advies uwv
uwv-wia|WIA/WAO/WGA/IVA en arbeidsongeschiktheid|b|wia;wao;wga;iva;arbeidsongeschiktheid;ao-percentage;arbeidsongeschiktheidsuitkering;wia uitkering|Wet werk en inkomen naar arbeidsvermogen
uwv-wajong|Wajong-uitkering en arbeidsbeperking|b|wajong;jonggehandicapte;arbeidsbeperking;wajong-uitkering;arbeidsvermogen jongere
uwv-diagnose|Diagnoses, klachten en behandelend arts|b|diagnose;klachtenbeeld;behandelend arts;behandelaar;medische gegevens uwv;ziekteclassificatie
uwv-ao-bedrijfsarts|Gegevens bedrijfsarts en arbodienst|b|bedrijfsarts;arbodienst;arbo-arts;verzuimbegeleiding;bedrijfsgeneeskundig
uwv-werkhervatting|Werkhervatting, loonwaarde en jobcoach|p|werkhervatting;loonwaarde;jobcoach;loondispensatie;werkvoorziening;werkplek
uwv-no-risk|No-riskpolis en loonkostensubsidie|p|no-riskpolis;loonkostensubsidie;lkv;premiekorting;loonkostenvoordeel
uwv-zwangerschap|Zwangerschaps- en bevallingsuitkering (ZEZ, WAZO)|b|zwangerschapsverlof;bevallingsverlof;zez;wazo;uitkering zwangerschap;partnerverlof;geboorteverlof
uwv-toeslagenwet|Toeslagenwet, TW en IOAW/IOAZ|p|toeslagenwet;ioaw;ioaz;aanvulling uitkering;tw-uitkering
uwv-tozo-tonk|Tozo, TONK en noodmaatregelen inkomen|p|tozo;tonk;noodmaatregel inkomen;bbz;zelfstandigen uitkering
uwv-nuggets|Dagloon, loonsom en inkomstenopgave|p|dagloonbesluit;inkomstenopgave;loonopgave;dagloonberekening;inkomsten opgeven;inkomstenverrekening
uwv-werk-arbeidsmarkt|Werkgevers en vacatures (werk.nl, vacaturebank)|o|vacature;vacaturebank;werk.nl;arbeidsmarkt;baan;vacaturenummer
uwv-cv|CV's, vaardigheden en werkervaring van werkzoekenden|p|curriculum vitae;werkervaring;vaardigheden;competenties;opleidingsachtergrond;beroep
uwv-arbeidsmarkt-regio|Arbeidsmarktregio's en regionale werkbedrijven|o|werkbedrijf;arbeidsmarktregio;regio werkgeversservicepunt;werkgeversservicepunt;wsp
uwv-sbb-scholing|Scholing, stimuleringsbudget en leren en ontwikkelen|p|scholingsvoucher;stimuleringsbudget;stap-budget;ontwikkeladvies;leven lang leren
uwv-ontslag|Ontslagaanvragen en ontslagvergunningen (UWV)|p|ontslagaanvraag;ontslagprocedure uwv;ontslagvergunning;ontslagadvies;bedrijfseconomisch ontslag;ontslagtoets
uwv-collectief-ontslag|Collectief ontslag, melding en sociaal plan|w|collectief ontslag;melding collectief ontslag;sociaal plan;massaontslag;reorganisatie ontslag
uwv-bezwaar-beroep|Bezwaar en beroep UWV|p|bezwaar uwv;beroep uwv;herziening uwv;heroverweging;hoorzitting uwv
uwv-fraude|Handhaving en fraude UWV (onderzoeken)|b|handhaving uwv;fraudeonderzoek uwv;fraudeur;fraude uitkering;sociale recherche;boetebesluit uwv
uwv-premies|Premies werknemersverzekeringen en loonbelasting-uitwisseling|w|werknemersverzekeringen;premiepercentage;aof-premie;awf-premie;wgp;premieheffing
uwv-bsn-koppeling|Koppelingen met Belastingdienst, SVB, gemeenten (SUWI-net)|p|suwinet;suwi;koppeling uwv;bsn koppeling;ketensamenwerking sociale zekerheid;inlichtingenbureau|Wet structuur uitvoeringsorganisatie werk en inkomen
uwv-inlichtingenbureau|Inlichtingenbureau en gegevensuitwisseling gemeenten|p|inlichtingenbureau;uitwisseling gemeenten uwv;gemeentelijke koppeling;bijstand koppeling
uwv-klantcontact|Klantcontact, berichten en afspraken UWV|p|mijn uwv;uwv bericht;afspraak uwv;uwv contact;uwv brief;werkmap bericht`);

  d('r-szw-svb-inspectie', 'Sociale zekerheid: SVB, Inspectie SZW en inburgering', 'AOW, kinderbijslag, ANW, Arbeidsinspectie, inburgering, bijstand (rijk), Pensioenwet');
  r(`svb-aow|AOW-uitkering en AOW-opbouw|p|aow;aow-uitkering;aow-leeftijd;aow-opbouw;aow aanvraag;opbouwjaren aow;staatspensioen|Algemene Ouderdomswet
svb-aow-partner|AOW met partner (toeslag) en samenwonen|p|aow partner;partnertoeslag;samenwoning aow;gehuwd aow;alleenstaandenopslag
svb-aow-buitenland|AOW en buitenlandverblijf|p|aow buitenland;woon buitenland;emigratie aow;exportverordening aow;levensbewijs
svb-kinderbijslag|Kinderbijslag: aanvraag en kinderen|p|kinderbijslag;kinderbijslag aanvraag;kinderbijslagbedrag;kind kinderbijslag;kindgegevens svb|Algemene Kinderbijslagwet
svb-kind-gezondheid|Kinderen met een beperking (extra kinderbijslag)|b|extra kinderbijslag;kind met beperking;zorgbehoefte kind;indicatie kind;handicap kind
svb-kinderbijslag-buitenland|Kinderbijslag voor kinderen in het buitenland|p|kinderbijslag buitenland;kind woont buiten nederland;export kinderbijslag;kind in buitenland
svb-anw|ANW-uitkering (nabestaanden) en weeskinderen|p|anw;nabestaandenuitkering;weduwe;wees;halfwees;nabestaanden|Algemene nabestaandenwet
svb-pgb|Persoonsgebonden budget (Wlz/Wmo): beheer door SVB|b|pgb;persoonsgebonden budget;trekkingsrecht;svb pgb;zorgovereenkomst pgb;budgetbeheerder
svb-pgb-zorgverlener|Zorgverleners en zorgovereenkomsten in PGB|p|pgb zorgverlener;zorgverlener pgb;zorgovereenkomst;declaratie pgb;uurtarief pgb;pgb-factuur
svb-vakantiegeld|Vakantiebijslag en AOW-toeslagen|p|vakantiebijslag;aow-toeslag;extra uitkering;vakantie-uitkering;uitkeringsgegevens svb
svb-uitkeringsbetaling|Betalingen en bankrekeningen uitkeringen|p|uitkeringsbetaling;uitbetaling svb;bankrekening uitkering;betaaldatum;svb-uitbetaling
svb-verzekeringstijd|Verzekeringsperiodes en woonlandbeginsel|p|verzekeringsperiode;verzekerd;gewerkt in nederland;woonlandbeginsel;verzekeringsplichtig
svb-sociale-verzekering-eu|EU-sociale zekerheid en uitwisseling (EESSI)|p|eessi;a1-verklaring;sociale zekerheid eu;detachering a1;coordinatieverordening;u1 formulier
svb-vervolging|Fraude, boeten en terugvordering SVB|b|svb fraude;svb terugvordering;boete svb;onverschuldigd betaald;recht op uitkering vervallen
svb-bezwaar|Bezwaar en beroep SVB|p|svb bezwaar;svb beroep;bezwaarschrift svb;herziening svb
svb-klantcontact|Klantcontact SVB (Mijn SVB)|p|mijn svb;svb bericht;svb contact;svb brief
sz-bijstand-rijk|Bijstand en participatiewet (landelijke gegevens)|b|bijstand;participatiewet;bijstandsuitkering;bijstandsnorm;bijstandsontvanger;ioaw
sz-arbeidsinspectie|Inspectie SZW: inspecties en onderzoeken|w|inspectie szw;arbeidsinspectie;inspectieonderzoek;arbeidsinspecteur;inspectie-onderzoek;arbowet
sz-arbeidsinspectie-ongeval|Arbeidsongevallen en beroepsziekten (meldingen)|b|arbeidsongeval;beroepsziekte;melding arbeidsongeval;ongevalsmelding werk;ernstig ongeval;arbeidsongevallen
sz-arbo|Arbo-regelgeving, RI&E en werkomstandigheden|w|ri&e;risico-inventarisatie;arbobeleid;arbowet;werkomstandigheden;arbocatalogus;arbo
sz-gevaarlijke-stoffen-werk|Blootstelling aan gevaarlijke stoffen op het werk|b|blootstelling werknemers;asbestblootstelling;gevaarlijke stoffen werk;stoffenregister bedrijf;beroepsmatige blootstelling
sz-arbeidsuitbuiting|Arbeidsuitbuiting, mensenhandel en onderbetaling|b|arbeidsuitbuiting;onderbetaling;uitbuiting arbeidsmigrant;misstand arbeid;illegale arbeid
sz-malafide-uitzend|Uitzendbureaus, detachering en registers (SNA)|w|uitzendbureau;sna;snf;detacheringsbedrijf;uitzendregister;wet allocatie arbeidskrachten
sz-wet-arbeidsmigranten|Arbeidsmigranten: huisvesting en bewaking|p|arbeidsmigrant;huisvesting arbeidsmigrant;arbeidsmigranten opvang;werkgeversverklaring
sz-minimumloon|Minimumloon en loonnormen (controle)|w|minimumloon;wml;minimumjeugdloon;minimumloonoverschrijding;loonnorm
sz-arbeidstijden|Arbeidstijden en werk- en rusttijden|w|arbeidstijdenwet;werktijd;rusttijd;overwerk;nachtarbeid;arbeidstijden
sz-cao-register|CAO-register en algemeen verbindend verklaring|o|cao;cao-register;algemeen verbindend verklaard;avv cao;collectieve arbeidsovereenkomst
sz-ondernemingsraden|Ondernemingsraden, personeelsvertegenwoordiging, vakbonden|p|ondernemingsraad;or-lid;vakbondslidmaatschap;vakbond;personeelsvertegenwoordiging;lid fnv
sz-pensioenwet|Pensioenregelgeving en -toezicht (SZW/DNB)|w|pensioenwet;pensioenakkoord;wtp;pensioenregeling;pensioenuitvoerder;pensioenstelsel
sz-pensioen-deelnemer|Pensioendeelnemers en pensioenopbouw|p|pensioendeelnemer;pensioenopbouw;pensioenpremie;slaper;gewezen deelnemer;pensioenrechten
sz-inburgering-aanbieder|Inburgering: inburgeraars en leertrajecten (DUO)|p|inburgeraar;inburgering;inburgeringsplicht;leerroute;b1-route;onderwijsroute;z-route|Wet inburgering 2021
sz-inburgering-pib|Persoonlijk Plan Inburgering en Participatie|p|pib;persoonlijk plan inburgering;plan inburgering;intake inburgering;brede intake
sz-inburgering-examens|Inburgeringsexamens en taalniveau|p|inburgeringsexamen;taalniveau;a2-examen;b1-examen;exameninformatie inburgering;nt2
sz-inburgering-lening|Inburgeringslening en kostenvergoeding|p|inburgeringslening;inburgeringskosten;terugbetaling inburgering;boete inburgering
sz-participatieverklaring|Participatieverklaring en maatschappelijke oriëntatie|p|participatieverklaring;mo-module;maatschappelijke orientatie;mvt;inburgeringsverklaring
sz-gelijke-behandeling|Gelijke behandeling en discriminatiemeldingen (College Rechten van de Mens)|b|discriminatie;college rechten van de mens;gelijke behandeling;discriminatieklacht;oordeel gelijke behandeling
sz-levensonderhoud|Alimentatie, onderhoudsplicht (LBIO)|p|alimentatie;lbio;onderhoudsplicht;kinderalimentatie lbio;bijdrage levensonderhoud;landelijk bureau inning onderhoudsbijdragen
sz-kinderopvang-bijdragen|Kinderopvang: GGD-inspecties en kinderopvangregister|w|ggd kinderopvang;kinderopvanginspectie;kinderopvang register;inspectierapport kinderopvang;kinderdagverblijf toezicht
sz-armoede|Armoede, schuldhulp en minimaregelingen (rijksmonitor)|b|armoedemonitor;minimaregeling;schuldenmonitor;armoedecijfers;huishouden laag inkomen`);

  d('r-vws-registers-rivm', 'Volksgezondheid: registers (CIBG), RIVM en bevolkingsonderzoek', 'BIG-register, donorregister, vaccinaties, infectieziekten, bevolkingsonderzoek, GGD-gegevens, geneesmiddelen');
  r(`vws-big-register|BIG-register: zorgverleners en bevoegdheden|p|big-register;big-nummer;zorgverlener;beroepsregistratie;bevoegdheid arts;big-registratie|Wet BIG
vws-big-tucht|Tuchtmaatregelen, doorhalingen en beroepsverboden zorg|b|tuchtmaatregel;doorhaling;berisping;schorsing big;tuchtcollege;beroepsverbod|Wet BIG
vws-donor|Donorregister: keuzen orgaandonatie|b|donorregister;orgaandonatie;donorkeuze;donor;toestemming donatie;weigering donatie|Wet op de orgaandonatie
vws-orgaan-wachtlijst|Wachtlijsten en transplantaties (Nederlandse Transplantatie Stichting)|b|wachtlijst transplantatie;transplantatie;ontvanger orgaan;orgaandonatie wachtlijst;nts
vws-bloed|Bloeddonoren en bloedproducten (Sanquin)|b|bloeddonor;sanquin;donorbloed;bloedgroep;donorgegevens;bloedtransfusie
vws-geneesmiddelen-registratie|Geneesmiddelenregistratie en handelsvergunningen (CBG)|o|cbg;handelsvergunning;geneesmiddelregistratie;registratienummer geneesmiddel;rvg-nummer;geneesmiddelenbulletin
vws-geneesmiddelen-bijwerking|Bijwerkingenmeldingen (Lareb)|b|bijwerking;lareb;bijwerkingenmelding;melding bijwerking;geneesmiddelenbewaking;farmacovigilantie
vws-geneesmiddelen-vergoeding|Geneesmiddelenvergoeding en GVS|o|gvs;geneesmiddelenvergoedingssysteem;vergoeding geneesmiddel;pakketbeoordeling;lijst b
vws-medische-hulpmiddelen|Medische hulpmiddelen, implantaten en incidenten|w|medisch hulpmiddel;implantaat;mdr;ce-markering medisch;hulpmiddelenincident
vws-implantaat-register|Implantatenregister (patientgegevens)|b|implantatenregister;implantaat patient;borstimplantaat;implantaatpaspoort;implantaatcode
vws-rivm-vaccinatie|Vaccinatieregistratie (RVP, Praeventis)|b|vaccinatie;rijksvaccinatieprogramma;rvp;praeventis;vaccinatiestatus;vaccinatiegraad;inenting
vws-corona-vaccinatie|Coronavaccinatie en CIMS-registratie|b|cims;coronavaccinatie;covid-vaccinatie;coronatoegangsbewijs;vaccinatiebewijs;qr-code vaccinatie
vws-rivm-infectieziekten|Meldingen infectieziekten (Osiris)|b|osiris;meldingsplichtige ziekte;infectieziekte;melding infectieziekte;besmetting;meldplicht ziekte|Wet publieke gezondheid
vws-contactonderzoek|Bron- en contactonderzoek (GGD)|b|bco;bronnen- en contactonderzoek;contactonderzoek;besmette contacten;ggd contact;quarantaine
vws-testen|Testuitslagen en laboratoriumgegevens|b|testuitslag;pcr;sneltest;laboratoriumuitslag;coronatest;positief getest
vws-ggd-jeugd|GGD-jeugdgezondheidszorg en dossiers|b|jgz;jeugdgezondheidszorg;consultatiebureau;ggd jeugd;jeugdarts;groeicurve;digitaal dossier jgz
vws-ggd-reizigers|GGD-reizigersadvisering en vaccinaties|b|reizigersvaccinatie;reizigersadvies;gele koorts;malariapreventie;reisvaccinatie
vws-ggd-soa|Seksuele gezondheid en soa-zorg|b|soa;soa-test;seksuele gezondheid;hiv;seksuele gezondheidszorg;prep
vws-bevolkingsonderzoek-borst|Bevolkingsonderzoek borstkanker|b|borstkanker screening;mammografie;bevolkingsonderzoek borstkanker;uitnodiging mammografie;screening borst
vws-bevolkingsonderzoek-darm|Bevolkingsonderzoek darmkanker|b|darmkanker screening;ifobt;fit-test;bevolkingsonderzoek darmkanker;coloscopie uitnodiging
vws-bevolkingsonderzoek-baarmoederhals|Bevolkingsonderzoek baarmoederhalskanker|b|baarmoederhalskanker;uitstrijkje;hpv-test;screening baarmoederhals;uitnodiging uitstrijkje
vws-hielprik|Hielprik, neonatale screening en bloedspot|b|hielprik;neonatale screening;bloedspot;pasgeborenen screening;hielprikbloed
vws-kankerregistratie|Kankerregistratie (IKNL)|b|kankerregistratie;iknl;netherlands cancer registry;tumorregistratie;nkr;diagnose kanker
vws-sterfte|Doodsoorzaak en overlijdensverklaring|b|doodsoorzaak;overlijdensverklaring;lijkschouw;oorzaak overlijden;arts overlijden;a-verklaring;b-verklaring
vws-perinataal|Perinatale registratie en geboortezorg|b|perinatale registratie;geboortezorg;perined;zwangerschapsdata;bevalling;verloskundige gegevens
vws-ziekenhuis-opname|Ziekenhuisopnamen en landelijke medische registratie (LBZ/LMR)|b|lmr;landelijke medische registratie;ziekenhuisopname;opnameduur;dbc;dot;diagnose-behandelcombinatie
vws-dbc-informatie|DBC-informatiesysteem en zorgprestaties (DIS)|b|dbc-informatiesysteem;dis;zorgproduct;prestatiecode;zorgactiviteit;declaratiecode
vws-gezondheidsonderzoek|Gezondheidsenquetes en leefstijlonderzoek (RIVM/CBS)|o|gezondheidsenquete;leefstijl;rookgedrag;overgewicht;gezondheidsmonitor;volwassenen monitor
vws-umcg-onderzoeken|Medisch onderzoek: cohorten en biobanken|b|biobank;cohortonderzoek;lifelines;lichaamsmateriaal;onderzoek cohort;bloedmonster
vws-genetica|Genetische gegevens en erfelijkheidsonderzoek|b|dna-test;genetisch onderzoek;erfelijkheid;genoom;klinische genetica;genetische screening
vws-luchtkwaliteit-gezondheid|Milieu en gezondheid: blootstelling en risico's (RIVM)|o|milieugezondheid;blootstelling;rivm milieu;risicoschatting;gezondheidseffect
vws-drinkwater|Drinkwaterkwaliteit en leidingnet|o|drinkwaterkwaliteit;drinkwater;waterbedrijf;legionella;leidingwater;drinkwaterbedrijf
vws-zwemwater|Zwemwaterkwaliteit en blauwalgen|o|zwemwater;blauwalg;zwemwaterkwaliteit;badwater;zwemlocatie
vws-straling-stoffen|Gevaarlijke stoffen en gezondheidsrisico's (RIVM)|w|rivm risicobeoordeling;toxicologie;stoffenbeoordeling;grenswaarde;ghs
vws-roken-alcohol|Tabaks- en alcoholtoezicht (NVWA, Tabakswet)|w|tabakswet;rookverbod;alcoholwet;drank- en horecawet;vergunning alcohol;leeftijdscontrole
vws-drugs-verslaving|Drugsgebruik, verslavingszorg en monitoring (Trimbos)|b|drugsgebruik;verslaving;trimbos;verslavingszorg;middelengebruik;druggebruiker
vws-opiaten|Opiatenregistraties en methadonprogramma's|b|methadon;opiaten;opiatenverslaafde;heroine;methadonverstrekking
vws-euthanasie|Euthanasie en levenseindekliniek|b|euthanasie;levenseinde;rte;regionale toetsingscommissie euthanasie;uitdrukkelijk verzoek;levenseindekliniek
vws-abortus|Abortusgegevens en abortusklinieken|b|abortus;zwangerschapsafbreking;abortuskliniek;afbreking zwangerschap;bedenktijd abortus
vws-transgender|Transgenderzorg en geslachtsaanpassing|b|transgenderzorg;geslachtsaanpassing;genderteam;transitie;geslachtsverandering;hormoonbehandeling
vws-sport-gezondheid|Sport, beweging en ongevallen (VeiligheidNL)|o|sportblessure;sportongeval;veiligheid.nl;beweegmonitor;ongevalsregistratie sport
vws-zorgfraude-verwijzing|Zorgfraude, signalen en meldingen (FIOD/OM-zorg)|b|zorgfraude;signaal zorgfraude;fraude pgb;declaratiefraude;valse declaratie`);

  d('r-vws-zorg', 'Zorg, jeugd en verzekering: zorgstelsel, IGJ, CAK, CIZ, Wlz', 'Zorgverzekering, Wlz-indicaties, eigen bijdragen, Inspectie Gezondheidszorg en Jeugd, Wmo, jeugdzorg, ZIN');
  r(`zorg-verzekerde|Zorgverzekerden en verzekeringsregister (ZVW)|p|zorgverzekeraar;verzekerdenregister;zorgverzekering;polisnummer zorg;zvw-registratie;verzekerdenadministratie|Zorgverzekeringswet
zorg-premie|Zorgpremie, eigen risico en vergoedingen|p|eigen risico;zorgpremie;eigen bijdrage;vergoeding zorg;verplicht eigen risico;noodzakelijke zorg
zorg-wanbetalers|Wanbetalers zorgverzekering (bestuursrechtelijke premie)|b|wanbetaler;bestuursrechtelijke premie;premieachterstand zorg;wanbetalersregeling;premieschuld zorg;cak wanbetalers
zorg-declaratie|Zorgdeclaraties en vektis-gegevens|b|declaratie zorg;vektis;zorgdeclaratie;dbc declaratie;declaratiebestand;zorgnota
zorg-risicoverevening|Risicoverevening en zorgkosten per verzekerde|b|risicoverevening;vereveningskenmerken;zorgkosten;kostengroepen;vereveningsbijdrage;farmaceutische kostengroepen
zorg-wlz-indicatie|Wlz-indicaties en zorgprofielen (CIZ)|b|wlz-indicatie;ciz;zorgprofiel;indicatiebesluit;langdurige zorg;wlz-zorg;zzp|Wet langdurige zorg
zorg-wlz-zorg|Wlz-zorg: zorgkantoren, zorgaanbieders, zorgplan|b|zorgkantoor;zorgplan;zorgaanbieder wlz;wlz-uitvoerder;opname verpleeghuis;verpleeghuis
zorg-wlz-eigenbijdrage|Eigen bijdrage Wlz en Wmo (CAK)|p|cak;eigen bijdrage wlz;eigen bijdrage wmo;bijdrageplicht;inkomensafhankelijke bijdrage;bijdrage-aanslag
zorg-cak-bijdrage|Beschikkingen en facturen CAK|p|cak beschikking;cak factuur;bijdragebeschikking;factuur eigen bijdrage;bijdragebetaling
zorg-wmo|Wmo-voorzieningen en -indicaties (rijk: landelijke gegevens)|b|wmo;wmo-voorziening;wmo-indicatie;hulpmiddel wmo;huishoudelijke hulp wmo;begeleiding wmo
zorg-pgb-budget|Persoonsgebonden budgetten (Wlz) en zorgovereenkomsten|b|pgb wlz;persoonsgebonden budget wlz;budgethoogte;pgb-budget;pgb-aanvraag
zorg-zin|Zorginstituut Nederland: pakket en kwaliteit|o|zorginstituut nederland;zin;basispakket;pakketadvies;kwaliteitsstandaard;zorgstandaard
zorg-zorgaanbieders|Zorgaanbieders, agb-codes en registraties|o|agb-code;agb;zorgaanbieder;zorgverlener agb;praktijk agb;instelling agb
zorg-kwaliteitsregistratie|Kwaliteitsregistraties en indicatoren zorg|w|kwaliteitsregistratie;kwaliteitsindicator;zorgkwaliteit;prom;prem;kwaliteitsregister
zorg-patientdossier|Patientendossiers en medische gegevens (EPD)|b|patientdossier;epd;elektronisch patientendossier;medisch dossier;dossier huisarts;patientgegevens
zorg-lsp|Landelijk Schakelpunt en gegevensuitwisseling (LSP)|b|lsp;landelijk schakelpunt;xds;uzi-pas;uzi-nummer;gegevensuitwisseling zorg;medicatieoverdracht
zorg-uzi|UZI-register en zorgverlenerspassen|p|uzi-register;uzi-pas;uzi-nummer;zorgidentiteit;zorgverlenerspas
zorg-medicatie|Medicatiegegevens en medicatieoverzicht|b|medicatie;medicatieoverzicht;recept;apotheek;medicatiedossier;voorschrift;medicijngebruik
zorg-diagnose|Diagnosen en behandelingen (ICD, ICPC)|b|diagnose;icd-10;icpc;behandeling;diagnosecode;aandoening;ziektebeeld
zorg-ggz|Geestelijke gezondheidszorg: behandeling en dwangzorg|b|ggz;psychische klachten;dwangzorg;psychiatrie;bopz;wvggz;opnamemachtiging;wzd|Wet verplichte geestelijke gezondheidszorg
zorg-zorgmachtiging|Zorgmachtigingen en crisismaatregelen (Wvggz/Wzd)|b|zorgmachtiging;crisismaatregel;verplichte zorg;zorgverplicht;rechterlijke machtiging;inbewaringstelling psychiatrisch
zorg-verslaving|Verslavingszorg en behandelplannen|b|verslavingszorg;behandelplan;detox;afkickkliniek;verslavingsbehandeling
zorg-gehandicapten|Gehandicaptenzorg en clienten|b|gehandicaptenzorg;client gehandicaptenzorg;verstandelijke beperking;lvb;dagbesteding;woonvoorziening
zorg-jeugdwet|Jeugdhulp en jeugdbescherming (Jeugdwet)|b|jeugdhulp;jeugdzorg;jeugdbescherming;jeugdwet;gecertificeerde instelling;jeugdreclassering|Jeugdwet
zorg-jeugd-signalen|Signalen kindermishandeling en Veilig Thuis|b|kindermishandeling;meldcode;signalering kind;veilig thuis;zorgmelding kind;gezinsvoogd
zorg-jeugd-uithuisplaatsing|Uithuisplaatsing, pleegzorg en gezinshuizen|b|uithuisplaatsing;pleegzorg;pleeggezin;gezinshuis;residentiele jeugdhulp;pleegouder
zorg-jeugd-dossiers|Jeugddossiers en inzage op latere leeftijd|b|jeugdzorgdossier;inzage dossier;dossier jeugdbescherming;archief jeugdzorg;jeugdzorgarchief
zorg-igj-toezicht|IGJ: inspecties, calamiteitenmeldingen, aanwijzingen|w|igj;inspectie gezondheidszorg en jeugd;calamiteitenmelding;aanwijzing igj;inspectierapport zorg;bevel igj
zorg-igj-meldingen|Meldingen en klachten bij IGJ (burgers, medewerkers)|b|igj melding;klacht zorgverlener;melding zorgprofessional;signaal igj;klokkenluider zorg
zorg-klachten|Klachtenregelingen, tuchtklachten en geschillencommissies zorg|b|klachtenfunctionaris;klachtencommissie zorg;tuchtklacht;geschillencommissie zorg;patientenklacht
zorg-calamiteiten|Calamiteiten, incidenten en geneesmiddelfouten|b|calamiteit;incident zorg;prik-incident;medicatiefout;vim;zorgincident;mic-melding
zorg-wet-zorg-toelating|Zorgtoelating: toelatingsvergunning en wtzi|w|wtzi;toelating zorginstelling;toelatingsvergunning;wet toelating zorginstellingen;zorginstelling register
zorg-nza|Nederlandse Zorgautoriteit: tarieven en marktoezicht|w|nza;nederlandse zorgautoriteit;zorgtarief;maximumtarief;marktmacht zorg;tariefbeschikking
zorg-vws-wachtlijsten|Wachttijden en toegankelijkheid zorg|o|wachttijd;wachtlijst;toegankelijkheid zorg;treeknorm;wachttijd ziekenhuis
zorg-covid-subsidie|Subsidies en compensatie zorgaanbieders (rijk)|w|zorgsubsidie;compensatie zorg;transitiegelden zorg;vws-subsidie;zorgtoeslag instelling
zorg-zzp-zorg|Zelfstandigen in de zorg (zzp'ers zorg) en wet dba|p|zzp zorg;zelfstandige zorgverlener;freelance verpleegkundige;zorgzzp
zorg-mantelzorg|Mantelzorgers en mantelzorgcompliment|p|mantelzorger;mantelzorgcompliment;mantelzorgwaardering;mantelzorg;zorgverlof
zorg-pleegzorg-rijk|Zorgstatistieken en gegevens Vektis/CBS (vektis-open data)|o|vektis open data;zorgcijfers;zorguitgaven;zorgstatistiek;zorgmonitor
zorg-medische-keuring-beroep|Medische keuringen en aanstellingskeuringen (arbeid)|b|aanstellingskeuring;preventief medisch onderzoek;pmo;keuringsarts;keuring arbeid
zorg-corona-ondersteuning|Zorggegevens uit pandemie-ondersteuning (testen, contacten)|b|coronamelder;corona-app;pandemie ondersteuning;gezondheidsverklaring corona;ggd dossier corona`);

  d('r-rijk-wetgeving-woo', 'Wetgeving, parlement, Woo en archief Rijk', 'Wetgevingsproces, Kamerstukken, Kamervragen, Woo-verzoeken, rijksarchief, informatiebeheer');
  r(`wg-wetsvoorstellen|Wetsvoorstellen, memories van toelichting en amendementen|o|wetsvoorstel;memorie van toelichting;amendement;nota van wijziging;kamerstuk;wetgeving
wg-ambtelijk-concept|Ambtelijke conceptwetgeving en interne afstemming|w|conceptwetsvoorstel;ambtelijke voorbereiding;intern concept;wetgevingsoverleg ambtelijk;consultatieversie
wg-internetconsultatie|Internetconsultatie: reacties en inzenders|p|internetconsultatie;consultatiereactie;inzender consultatie;consultatiereacties;openbare consultatie
wg-regelingen|Besluiten, regelingen en Staatscourant|o|ministeriele regeling;amvb;staatsblad;staatscourant;besluit;wetten.nl;regeling
wg-kamervragen|Kamervragen, moties en toezeggingen|o|kamervraag;motie;toezegging;schriftelijke vragen;mondelinge vragen;aanhangsel handelingen
wg-kamerbrieven|Kamerbrieven en voortgangsrapportages|o|kamerbrief;voortgangsbrief;kamerstuk brief;voortgangsrapportage;stand van zaken
wg-wob-woo-verzoek|Woo-verzoeken: verzoeker en verzoek|p|woo-verzoek;wob-verzoek;verzoeker;informatieverzoek;woo verzoeker;openbaarmakingsverzoek|Wet open overheid
wg-wob-woo-besluit|Woo-besluiten, documentenlijst en weigeringsgronden|w|woo-besluit;weigeringsgrond;uitzonderingsgrond;documentenlijst;gelakt document;besluit op woo-verzoek
wg-woo-actief|Actieve openbaarmaking (Woo-categorieen)|o|actieve openbaarmaking;woo-index;informatiecategorie;woo-publicatie;open overheid
wg-woo-bezwaar|Bezwaar en beroep Woo|p|woo bezwaar;woo beroep;beroep wob;bezwaar openbaarmaking;adviescommissie woo
wg-persoonlijke-beleidsopvattingen|Persoonlijke beleidsopvattingen in ambtelijke stukken|w|persoonlijke beleidsopvatting;intern beraad;ambtelijk advies;interne nota;concept advies
wg-ambtelijke-notitie|Ambtelijke notities, memo's en nota's|w|notitie;nota;memo;adviesnota;besluitnota;ambtelijke nota;ministeriele notitie
wg-correspondentie|Brieven, e-mail en correspondentie (departementaal)|w|correspondentie;e-mail;brief;ontvangen post;verzonden post;kenmerk;zaakkenmerk
wg-zaaksystemen|Zaakregistratie, dossiers en documentdossiers (DMS)|w|zaakkenmerk;zaaknummer;dossier;zaakdossier;documentregistratie;registratienummer;dossiernummer
wg-bezwaarschriften|Bezwaarschriften en besluiten (Awb) rijksbreed|p|bezwaarschrift;bezwaarprocedure;hoorzitting bezwaar;awb-bezwaar;beslissing op bezwaar rijk|Algemene wet bestuursrecht
wg-klachten-burgers|Klachten van burgers aan het Rijk (Awb hoofdstuk 9)|p|klachtbehandeling;burgerklacht;klacht overheid;klachtschrift;klachtenregeling rijk
wg-schadeclaim|Schadeclaims tegen de Staat|p|schadeclaim staat;aansprakelijkstelling staat;schadevergoeding staat;landsadvocaat;vordering tegen staat
wg-landsadvocaat|Juridische adviezen en processtukken van de Landsadvocaat|w|landsadvocaat;juridisch advies;procesadvies;processtuk staat;advies landsadvocaat
wg-rechtsbescherming|Rechtszaken tegen de Staat en tegen besluiten|w|procedure tegen staat;kort geding staat;beroepszaak departement;rechtszaak rijk
wg-commissies|Adviescommissies en bestuurlijke commissies|o|adviescommissie;commissie rijk;adviesorgaan;adviesraad;zbo
wg-benoemingen|Benoemingen, voordrachten en sollicitatie topfuncties|p|benoeming;voordracht;sollicitatie topfunctie;abd;topfunctionaris;benoemingsadvies
wg-mandaat|Mandaat, volmacht en machtiging bevoegdheden|w|mandaatbesluit;volmacht;machtiging;ondertekening;bevoegdheid;mandaatregister
wg-archiefstukken-rijk|Rijksarchief en zorgdrager (archiefbescheiden)|w|archiefbescheiden;zorgdrager;archiefbeheer rijk;archiefstuk rijk;rijksarchief;archiefinspectie
wg-informatiehuishouding|Informatiehuishouding en dataclassificatie Rijk|w|dataclassificatie;classificatie informatie;informatiebeveiliging;informatiehuishouding;informatiebeheer;ensia
wg-openbare-orde-publicaties|Persvoorlichting, evenementen en bijeenkomsten (departement)|o|persmoment;bijeenkomst;evenement departement;persconferentie;toespraak minister`);

  d('r-rijk-inkoop', 'Rijksinkoop, categoriemanagement en aanbestedingen', 'Rijksbrede inkoop (categoriemanagement, UBR), aanbestedingsdossiers, leveranciers, inkoopcontracten');
  r(`ri-aanbesteding|Aanbestedingsdossiers en inschrijvingen|w|aanbesteding;inschrijving;tenderdossier;inschrijver;gunning;aanbestedingsdocument;tender
ri-inschrijver|Inschrijvers en referenties|p|inschrijver;referentie;referentieproject;eigen verklaring;uea;uniform europees aanbestedingsdocument
ri-gunningsbeslissing|Gunningsbeslissing en scoretabellen|w|gunningsbeslissing;scoretabel;beoordeling inschrijving;gunningscriteria;emvi;rangorde
ri-bieding-prijs|Prijsbieding en offertes (bedrijfsvertrouwelijk)|w|prijsbieding;offerte;aanbieding;prijsopgave;inschrijfprijs;tarievenblad
ri-contract|Rijkscontracten, raamovereenkomsten en looptijden|w|raamovereenkomst;contract rijk;contractnummer;contractlooptijd;overeenkomst;dienstverleningsovereenkomst
ri-contractbeheer|Contractmanagement, SLA-rapportages, boetes|w|contractmanagement;sla-rapportage;serviceniveau;boeteclausule;leveranciersbeoordeling
ri-leverancier|Rijksleveranciers en inkoopstromen|w|leverancier;leveranciersnummer;leveranciersregister;crediteur;leveranciersbestand;leveranciersgegevens
ri-categoriemanagement|Inkoopcategorieen en categoriemanagement (rijk)|w|categoriemanagement;inkoopcategorie;categorieplan;inkoopstrategie;rijksbrede inkoop;ubr
ri-spendanalyse|Spend-analyse en inkoopvolumes|w|spendanalyse;inkoopvolume;inkoopcijfers;spend;spend cube;besteding
ri-sociaal-inkopen|Social return en duurzaam inkopen (MVI)|o|social return;sroi;maatschappelijk verantwoord inkopen;mvi;duurzaam inkopen;duurzaamheidscriteria
ri-bibob-inkoop|Integriteitstoetsing leveranciers (Bibob)|b|integriteitstoets;leverancier screening;bibob inkoop;uitsluitingsgrond;uitsluiting aanbesteding
ri-aanbestedingsklacht|Klachten en bezwaren aanbesteding (Commissie van Aanbestedingsexperts)|w|commissie van aanbestedingsexperts;klacht aanbesteding;bezwaar gunning;kort geding aanbesteding
ri-tenderned|TenderNed: publicaties en aanbestedingskalender|o|tenderned;aanbestedingskalender;aankondiging opdracht;tenderned-publicatie;aanbesteding publicatie
ri-nationale-veiligheid|Aanbestedingen defensie en veiligheid (gerubriceerd)|s|gerubriceerde opdracht;veiligheidsaanbesteding;gerubriceerde aanbesteding;defensie opdracht geheim
ri-inkoop-overtreding|Inkoopfraude en schendingen (inkoopintegriteit)|b|inkoopfraude;bestuurlijke integriteit;schending inkoopregels;omkoping inkoper
ri-onderhandse|Onderhandse gunning en spoedaankoop|w|onderhandse gunning;enkelvoudig onderhands;spoedinkoop;nood-aanschaf;vrijstelling aanbesteding
ri-cybersecurity-leverancier|Beveiligingseisen en audits van leveranciers|w|leveranciersaudit;beveiligingseisen leverancier;isae;tpm;third party;derden mededeling`);

  d('r-rijk-statistiek', 'Statistiek en CBS-microdata', 'Centraal Bureau voor de Statistiek, microdata, onderzoeksdata, statistische openbaarmaking');
  r(`cbs-microdata|CBS-microdata op persoonsniveau (RINPERSOON)|p|rinpersoon;rinpersoons;microdata;cbs microdata;persoonsniveau;remote access cbs|Wet op het Centraal bureau voor de statistiek
cbs-microdata-bedrijven|CBS-microdata over bedrijven (BE-ID)|w|beid;be-id;bedrijfsmicrodata;ondernemingsniveau;bedrijfskenmerken;inbo
cbs-onderzoeksmicrodata|Microdata-onderzoeksprojecten en aanvragen|p|microdata aanvraag;onderzoeksproject cbs;toestemming microdata;machtiging microdata;onderzoeksinstelling cbs
cbs-enquetes|CBS-enquetes en steekproefgegevens (personen)|p|enquete;steekproef;respondent;enquetegegevens;vragenlijst;steekproefkader
cbs-persoon-inkomen|Inkomens- en vermogensstatistiek|p|inkomensstatistiek;huishoudensinkomen;vermogensstatistiek;inkomensverdeling;mediaan inkomen
cbs-persoon-arbeid|Arbeidsmarktstatistieken (EBB, banen en lonen)|p|ebb;enquete beroepsbevolking;banen;baanstatistiek;lonen cbs;werkloosheidscijfers
cbs-bevolking|Bevolkingsstatistiek en demografie|o|bevolkingsstatistiek;demografie;bevolkingsprognose;bevolkingsopbouw;geboorten en sterfte;migratiesaldo
cbs-herkomst|Herkomst, migratieachtergrond en generatie|b|migratieachtergrond;herkomstgroepering;etnische herkomst;generatie;geboorteland ouders;land van herkomst
cbs-huishouden|Huishoudenskenmerken en gezinssamenstelling|p|huishouden;huishoudenstype;gezinssamenstelling;samenstelling huishouden;alleenstaand;eenoudergezin
cbs-woning|Woningvoorraad en bewoning|o|woningvoorraad;bewoning;woningbezit;nieuwbouwwoningen cbs;kamers per woning
cbs-onderwijs|Onderwijsstatistieken (leerlingen, diploma's)|o|onderwijsstatistiek;diplomaniveau;onderwijsniveau;opleidingsniveau;studiekeuze statistiek
cbs-economie|Macro-economische statistieken en nationale rekeningen|o|bbp;nationale rekeningen;economische groei;inflatie;cpi;consumentenprijsindex;productiestatistiek
cbs-handel|Internationale handelsstatistiek en import/export|o|internationale handel;import export;handelsstatistiek;invoer uitvoer;goederenhandel
cbs-bedrijven|Bedrijven en ondernemersstatistiek (ABR)|o|algemeen bedrijvenregister;abr;bedrijfsregistratie cbs;bedrijvigheid;bedrijfsdemografie
cbs-landbouw|Landbouw- en visserijstatistiek|o|landbouwtelling cbs;oogststatistiek;veestapel;visserijstatistiek
cbs-energie|Energie- en milieustatistiek|o|energiebalans;milieurekeningen;emissiestatistiek;energieverbruik nederland;klimaat statistiek
cbs-zorg|Zorg en gezondheid in statistieken|o|zorgstatistiek;gezondheid statistiek;zorggebruik;levensverwachting;ziekteverzuim cijfers
cbs-gezondheid-koppeling|Koppelingen van gezondheidsdata met persoonsgegevens (CBS)|b|gezondheidsdata koppeling;zorgdata microdata;medicijngebruik microdata;ziekenhuisopname microdata;overlijdensoorzaak microdata
cbs-criminaliteit|Criminaliteit en veiligheidsmonitor (statistiek)|b|criminaliteitsstatistiek;veiligheidsmonitor;slachtofferschap;verdachtenregistratie;criminaliteit cijfers
cbs-vertrouwelijkheid|Vertrouwelijke tabellen en onthulling (disclosure control)|w|statistische geheimhouding;onthullingsrisico;disclosure control;celonderdrukking;geheimhoudingsregels
cbs-panels|Panels en longitudinaal onderzoek|p|panel;longitudinaal onderzoek;panelonderzoek;panelleden;terugkerend onderzoek
cbs-open-data|Statline en open data (CBS)|o|statline;cbs open data;odata;opendata cbs;publieke tabel
cbs-regionaal|Regionale indelingen en wijk- en buurtkaart|o|wijk- en buurtkaart;wijkcode;buurtcode;gemeentecode;regionale indeling;postcode4
cbs-planbureaus|Gegevens planbureaus (CPB, PBL, SCP)|o|cpb;pbl;scp;planbureau;ramingen cpb;sociaal en cultureel rapport`);

  d('r-rijk-toezicht', 'Toezicht, handhaving en inspecties (algemeen Rijk)', 'Toezichthouders, handhavingsinstrumenten, bestuurlijke boetes, bezwaar, Awb-handhaving, rijksbrede inspecties');
  r(`th-toezichthouder|Toezichthouders en aangewezen inspecteurs|w|toezichthouder;inspecteur;aangewezen toezichthouder;toezichtstaak;inspectieambtenaar;toezichtsbevoegdheid
th-controle|Controles, inspectieverslagen en bevindingen|w|inspectieverslag;controlebezoek;bevinding;rapport van bevindingen;inspectiebezoek;constatering
th-controle-risico|Risicogestuurd toezicht en risicoanalyses|w|risicogestuurd toezicht;risicoanalyse toezicht;risicoprofiel bedrijf;selectie toezicht;toezichtprioritering
th-handhaving-boete|Bestuurlijke boetes en handhavingsbesluiten|p|bestuurlijke boete;handhavingsbesluit;boetebeschikking;overtreding;sanctiebesluit;naheffing boete
th-handhaving-dwangsom|Last onder dwangsom en bestuursdwang|w|last onder dwangsom;bestuursdwang;dwangsom;begunstigingstermijn;herstelsanctie
th-handhaving-waarschuwing|Waarschuwingen en normoverdragende gesprekken|w|waarschuwing;normoverdragend gesprek;waarschuwingsbrief;herstelaanwijzing
th-melding|Meldingen en klachten bij toezichthouders|p|toezichtmelding;klacht toezichthouder;anonieme melding;melding overtreding;meldpunt
th-melder|Gegevens van melders en klokkenluiders (bescherming)|b|melder identiteit;beschermde melder;klokkenluidersbescherming;anonimiteit melder;vertrouwelijke melder
th-vergunning|Vergunningen, ontheffingen en erkenningen (rijk)|w|vergunning;ontheffing;erkenning;vergunninghouder;vergunningnummer;vergunningverlening
th-ketentoezicht|Ketentoezicht en samenwerking inspecties|w|ketentoezicht;inspectieoverleg;samenwerkende inspecties;toezichtketen;gegevensdeling inspecties
th-inspectieraad|Inspectieraad en gezamenlijke toezichtsprogramma's|o|inspectieraad;inspectieview;toezichtprogramma;gezamenlijk toezicht;inspectieview.nl
th-bedrijfsinformatie|Bedrijfsgegevens in toezichtdossiers (omzet, processen, klanten)|w|bedrijfsinformatie;klantenlijst;bedrijfsprocessen;procesbeschrijving;bedrijfsvertrouwelijke gegevens toezicht
th-dossiers-natuurlijk|Toezichtdossiers over natuurlijke personen|p|natuurlijk persoon dossier;toezichtdossier persoon;beroepsbeoefenaar toezicht;betrokkene toezicht
th-opsporing-boa|Buitengewoon opsporingsambtenaren en opsporing door toezichthouders|b|bijzondere opsporingsambtenaar;boa toezicht;strafrechtelijke handhaving;opsporingsonderzoek toezicht;proces-verbaal toezicht
th-zbo|Zelfstandige bestuursorganen: besluiten en financiering|o|zbo;zelfstandig bestuursorgaan;zbo-besluit;zbo-jaarverslag;baten zbo;rijkszbo
th-rekenkamer|Algemene Rekenkamer: onderzoek en rapporten|o|algemene rekenkamer;rekenkamerrapport;verantwoordingsonderzoek;onderzoek rekenkamer;rechtmatigheid
th-audit-rijk|Audit Dienst Rijk: onderzoeken en oordelen|w|auditdienst rijk;adr;auditrapport;oordeel rechtmatigheid;rijksaudit;controle verantwoording
th-ombudsman|Klachtenbehandeling en ombudsman (rijk)|p|ombudsklacht;nationale ombudsman;klachtenafhandeling;oordeel ombudsman;ombudsman onderzoek
th-sanctie-register|Registers van handhavingsmaatregelen en publicatie van boetes|o|publicatie boete;register sancties;openbare handhaving;naming and shaming;publicatie sanctie`);

  d('r-rijk-internationaal-eu', 'Internationale en EU-samenwerking', 'Europese Commissie, Raad, EU-databanken, verdragen, rechtshulp, Europol, Eurojust, gegevensuitwisseling');
  r(`eu-richtlijnen|EU-wetgeving, richtlijnen en implementatie|o|richtlijn;verordening;eu-richtlijn;implementatie richtlijn;implementatietabel;eur-lex
eu-raad|Raadswerkgroepen, instructies en onderhandelingsmandaten|w|raadswerkgroep;raadsinstructie;eu-raad;onderhandelingsmandaat;geannoteerde agenda;bnc-fiche
eu-fiches|BNC-fiches en kabinetsappreciatie EU-voorstellen|w|bnc-fiche;beoordeling nieuwe commissievoorstellen;kabinetsappreciatie;eu-voorstel;subsidiariteitstoets
eu-subsidies-kader|EU-fondsen en financieringsprogramma's (Horizon, ESF+, Cohesie)|w|horizon europe;esf+;cohesiefonds;eu-financiering;eu-programma;erasmus+;life
eu-subsidie-projecten|Projecten en begunstigden EU-subsidies|p|begunstigde;projectpartner eu;subsidieontvanger eu;eu-project;consortiumpartner
eu-fraude|EU-fraude, OLAF en terugvorderingen|b|olaf;eu-fraude;onregelmatigheid eu;terugvordering eu;eppo;europees openbaar ministerie
eu-eppo|Europees Openbaar Ministerie: zaken en verdachten|b|europees openbaar ministerie;eppo zaak;eppo onderzoek;europees officier;eppo
eu-europol|Europol: informatie-uitwisseling en analyses|b|europol;sienna;europol analyse;europol bericht;eis;europol informatiesysteem
eu-eurojust|Eurojust en rechtshulp binnen de EU|b|eurojust;rechtshulp eu;europees onderzoeksbevel;eob;europees aanhoudingsbevel;eab
eu-rechtshulp|Rechtshulpverzoeken (inkomend en uitgaand)|b|rechtshulpverzoek;rogatoire commissie;rechtshulp;verzoek rechtshulp;internationale rechtshulp;rhv
eu-uitlevering|Uitleveringsverzoeken en overdracht van gedetineerden|b|uitleveringsverzoek;uitlevering;overlevering;overdracht vonnis;overdracht gedetineerden;uitgeleverde
eu-schengen|Schengen: SIS, grensbeheer en evaluatie|b|schengen;sis;schengenevaluatie;schengengrens;grensbeheer;etias;ees
eu-ees|Entry/Exit-systeem (EES) en ETIAS|b|ees;entry exit system;etias;reisautorisatie;grensregistratie;biometrie ees
eu-prum|Prüm-uitwisseling (DNA, vingerafdrukken, kentekens)|b|pruem;dna uitwisseling;vingerafdruk uitwisseling;kenteken uitwisseling;prum
eu-pnr-uitwisseling|Passagiersgegevens (PNR) uitwisseling tussen lidstaten|b|pnr uitwisseling;passagiersinformatie eenheid;piu;passagiersgegevens uitwisseling;pnr eu
eu-imi|Internal Market Information (IMI) en administratieve samenwerking|w|imi;internal market information;imi-systeem;administratieve samenwerking;imi-verzoek
eu-gdpr-samenwerking|Gegevensbescherming: grensoverschrijdende zaken (one-stop-shop)|p|one-stop-shop;edpb;grensoverschrijdende klacht;toezichthouder eu;leidende toezichthouder
eu-data-space|Europese dataruimten en datadeling (EHDS, Gaia-X)|w|ehds;europese datasruimte;gaia-x;data governance act;dataruimte
eu-vn|VN-verdragen, rapportages en mensenrechtencomites|o|vn-verdrag;periodieke rapportage;mensenrechtencomite;un treaty body;vn-rapport
eu-navo|NAVO-gegevens: standaardisatie en informatie-uitwisseling|s|navo-informatie;nato classified;standaardisatie navo;navo-rubricering;nato restricted
eu-bilaterale|Bilaterale verdragen en overeenkomsten|o|bilateraal verdrag;overeenkomst staten;uitvoeringsovereenkomst;memorandum of understanding;mou
eu-oesorg|OESO-, IMF- en Wereldbank-samenwerking|o|oeso;imf;wereldbank;oecd;internationale organisatie;bijdrage organisatie
eu-grensoverschrijdende-werkers|Grensoverschrijdende werknemers en sociale zekerheid (Benelux)|p|grensarbeider;benelux;grensregio;grensoverschrijdend werken;bilaterale sociale zekerheid
eu-internationale-belasting|Internationale belastinguitwisseling en verdragen|w|belastingverdrag;automatische uitwisseling;crs-uitwisseling;beps;pijler 2;tax treaty
eu-brexit-afhandeling|Brexit-afwikkeling en handelsakkoord|o|brexit;handels- en samenwerkingsakkoord;tca;uk-eu;overgangsperiode
eu-rijksdienst-caribisch|Caribisch Nederland: rijksdienst en openbare lichamen|p|caribisch nederland;bes-eilanden;bonaire;sint eustatius;saba;rijksdienst caribisch nederland;rcn
eu-koninkrijksrelaties|Koninkrijksrelaties: Aruba, Curacao, Sint Maarten|p|koninkrijksrelaties;aruba;curacao;sint maarten;koninkrijk;rijkswet
eu-eilanden-bevolking|Bevolkingsadministratie Caribisch Nederland (BES)|p|bes-bevolking;bevolkingsregister bes;burgerzaken caribisch;persoonsgegevens bonaire;cbs caribisch`);

  d('r-rijk-crisis-veiligheid', 'Crisisbeheersing en nationale veiligheid', 'Crisisstructuur, noodplannen, kritieke processen, risicocommunicatie, rampen, veiligheidsregio\'s (rijksdeel)');
  r(`cr-crisisplan|Rijkscrisisplannen en draaiboeken|w|crisisplan;draaiboek;handboek crisisbesluitvorming;crisisstructuur;crisisorganisatie;nationaal handboek
cr-lagebeeld|Lagebeelden en situatierapportages (crisis)|w|lagebeeld;sitrep;situatierapport;crisisbeeld;landelijk operationeel;lcms
cr-lcms|Landelijk Crisismanagementsysteem (LCMS)|w|lcms;crisismanagementsysteem;crisisinformatie;informatiemanager;landelijk crisismanagement
cr-slachtoffers|Slachtoffers, vermisten en rampgegevens (CRIB)|b|crib;slachtofferregistratie ramp;vermisten ramp;slachtofferinformatie;slachtofferidentificatie;bevolkingszorg
cr-evacuatie|Evacuatieplannen en schuilgegevens|w|evacuatieplan;schuilplaats;evacuatiezone;ontruiming;risicogebied;schuilmaatregelen
cr-risicokaart|Risicokaart en risicovolle inrichtingen|o|risicokaart;risicovolle inrichting;rampscenario;plaatsgebonden risico;groepsrisico;risicokaart.nl
cr-nl-alert-doelgroepen|Alerteringsdoelgroepen en bereik (NL-Alert)|w|nl-alert;alerteringsgebied;bereik alert;doelgroep waarschuwing;alert zone
cr-veiligheidsregio|Veiligheidsregio's: rijksdeel en brandweer (landelijk)|o|veiligheidsregio;brandweer;ambulance;gezamenlijke meldkamer;regionale crisisorganisatie
cr-brandweer|Brandweerincidenten en brandonderzoek|w|brandweerinzet;brandonderzoek;incidentverslag brandweer;brandoorzaak;brandmelding;iv-brandweer
cr-ongevallen|Rampen, zware ongevallen en onderzoek|w|zwaar ongeval;ramp;rampenonderzoek;ramp onderzoek;ongevalsrapport;evaluatie ramp
cr-overstromingsscenario|Nationale rampenscenario's (overstroming, uitval)|w|scenario overstroming;scenario stroomuitval;nationaal scenario;crisisscenario;maatschappelijke ontwrichting
cr-uitval-stroom|Uitval vitale voorzieningen (stroom, telecom, water)|w|stroomstoring;uitval telecom;watervoorziening uitval;uitvalscenario;black-out;vitale voorziening uitval
cr-landelijke-oefeningen|Crisisoefeningen en trainingsscenario's|w|crisisoefening;oefenscenario;landelijke oefening;oefenverslag;evaluatie oefening
cr-gezondheidscrisis|Gezondheidscrisis, pandemiebestrijding en OMT-adviezen|o|omt;outbreak management team;pandemie;pandemiebestrijding;omt-advies;gezondheidscrisis
cr-covid-maatregelen|Maatregelen, handhaving en steun tijdens pandemie|p|coronamaatregelen;lockdown;avondklok;handhaving corona;coronasteun;maatregel handhaving
cr-terroristisch-incident|Terroristische incidenten en crisisinformatie|s|terroristisch incident;terreuraanslag;crisisinformatie terreur;aanslagdreiging;dreigingsinformatie incident
cr-klimaatrisico|Klimaatrisico's en nationale risicobeoordeling|o|klimaatrisico;nationale risicobeoordeling;deltaprogramma;klimaatadaptatie;hittestress
cr-voedselnood|Noodvoorraden en voedselcrisis|w|noodvoorraad;voedselcrisis;nationale reserve;strategische voorraad;voedselnoodplan crisis
cr-mijnbouw-crisis|Cybercrisis en nationale cybersecuritystrategie|w|cybersecurity strategie;nationale cybersecurity;cybercrisis;cyberaanval;dreigingsniveau cyber
cr-bhv|Bedrijfshulpverlening en ontruiming rijksgebouwen|w|bhv;bedrijfshulpverlener;ontruimingsplan;ontruimingsoefening;calamiteitenplan gebouw
cr-geheime-plannen|Geheime continuiteitsplannen en noodvoorzieningen Rijk|s|continuiteitsplan rijk;noodvoorziening rijk;uitwijklocatie;bunker;staatsnoodplan;regeringsnoodvoorziening
cr-binnenland-dreigingsanalyse|Nationale dreigingsanalyse en ministeriele crisisbesluiten|w|dreigingsanalyse;crisisbesluit;ministeriele commissie crisisbeheersing;mcco;icco;nationale crisisstructuur`);

  d('r-rijk-gerubriceerd', 'Gerubriceerde informatie (Dep.V en Staatsgeheim)', 'Departementaal Vertrouwelijk, Stg. Confidentieel, Stg. Geheim, Stg. Zeer Geheim, VIR-BI, ABRO');
  r(`gr-depv|Departementaal Vertrouwelijk (Dep.V.) gerubriceerde stukken|w|dep.v.;departementaal vertrouwelijk;depv;vertrouwelijk rubricering;vir-bi vertrouwelijk;dv-rubricering
gr-depv-persoon|Dep.V.-stukken met persoonsgegevens|p|dep.v. persoon;vertrouwelijk met persoonsgegevens;departementaal vertrouwelijk persoon;persoonlijk vertrouwelijk
gr-stg-confidentieel|Staatsgeheim Confidentieel (Stg. Confidentieel)|s|stg. confidentieel;stg confidentieel;staatsgeheim confidentieel;stg-c;confidentieel
gr-stg-geheim|Staatsgeheim Geheim (Stg. Geheim)|s|stg. geheim;stg geheim;staatsgeheim geheim;stg-g;geheim gerubriceerd
gr-stg-zeer-geheim|Staatsgeheim Zeer Geheim (Stg. Zeer Geheim)|s|stg. zeer geheim;stg zeer geheim;staatsgeheim zeer geheim;stg-zg;zeer geheim
gr-eu-classified|EU-gerubriceerde informatie (EU RESTRICTED, EU SECRET)|s|eu restricted;eu confidential;eu secret;eu top secret;eu-gerubriceerd;eucl
gr-nato-classified|NAVO-gerubriceerde informatie (NATO RESTRICTED en hoger)|s|nato restricted;nato confidential;nato secret;cosmic top secret;nato unclassified
gr-bijlage-rubricering|Rubriceringsregistratie en bijhouding (gerubriceerde documenten)|s|rubriceringsregister;registratie gerubriceerd;gerubriceerd dossier;rubriceringsniveau;gerubriceerde documentregistratie
gr-vir-bi|Beveiligingsplannen en -rapportages (VIR-BI/ABRO)|s|vir-bi;abro;voorschrift informatiebeveiliging rijksdienst;bijzondere informatie;beveiligingsplan gerubriceerd
gr-beveiligingsambtenaar|Beveiligingsambtenaren en toegangsmachtigingen|p|beveiligingsambtenaar;toegangsmachtiging;vgb-houder;gerubriceerd toegang;cleared personeel
gr-cleared|Geheimhoudingsverklaring en briefing (gerubriceerd)|p|briefing gerubriceerd;geheimhoudingsverklaring gerubriceerd;ontbriefing;need to know;read-in
gr-gerubriceerde-netwerken|Gerubriceerde netwerken en cryptoapparatuur|s|gerubriceerd netwerk;cryptoapparatuur;secure communicatie;versleuteld netwerk;gerubriceerde communicatie
gr-gerubriceerde-ict|Gerubriceerde ICT-systemen en accreditatie|s|accreditatie systeem;gerubriceerde ict;beveiligd systeem;systeemaccreditatie;stg-systeem
gr-kluis-opslag|Fysieke opslag: kluizen, beveiligde ruimten, kasten|s|kluis;beveiligde ruimte;stg-kast;opslag gerubriceerd;kluisregister
gr-couriers|Verzending en koeriers gerubriceerde stukken|s|koerier gerubriceerd;verzending gerubriceerd;diplomatieke tas;ontvangstbewijs gerubriceerd;courier
gr-incident|Beveiligingsincidenten en lekken (gerubriceerd)|s|lek gerubriceerd;beveiligingsincident;compromittering;inbreuk geheim;onderzoek lek
gr-onderzoek-diensten|Gerubriceerde onderzoeken en rapporten van diensten|s|gerubriceerd onderzoek;diensten onderzoek;rapport diensten;inlichtingenrapport;analyse gerubriceerd
gr-verklaring-inzage|Machtiging inzage staatsgeheimen (Tweede Kamer, commissies)|s|inzage geheim;commissie stiekem;geheime commissie;vertrouwelijk briefing kamer;kamerbriefing geheim
gr-persoonlijk-gerubriceerd|Gerubriceerde persoonsdossiers (bronnen, agenten, vertrouwensfuncties)|s|bron dossier;agentendossier;persoonsdossier geheim;vertrouwensdossier;gerubriceerd persoon
gr-vervoer-materiaal|Gerubriceerd materiaal en hardware (transport, vernietiging)|s|vernietiging gerubriceerd;gerubriceerd materiaal;dragers vernietigen;vernietigingsverklaring;hardware gerubriceerd
gr-dep-vertrouwelijk-bedrijf|Departementaal vertrouwelijke bedrijfsgegevens|w|vertrouwelijk bedrijf;bedrijfsgegevens vertrouwelijk;vertrouwelijke bijlage;vertrouwelijke offerte
gr-ontclassificatie|Declassificatie en openbaarmaking van gerubriceerde stukken|w|declassificatie;rubricering opheffen;ontclassificatie;openbaarmaking geheim;herziening rubricering`);
})(typeof globalThis !== 'undefined' ? globalThis : this);
