# Kritikaliteits- en dataclassificatieschalen NL overheid + ankerincidenten (stand 9 dec 2026)

Legenda: [FS] = found in source (page actually fetched; fetch tool summarises, so quotes are as returned by the tool); [INF] = inference; [UNV] = not verified in this session (training knowledge or search snippet only). Budget of ~20 tool calls was reached; several topics are therefore thin (see Gaps).

## 1. BIO2 en voorganger BIO(1): BBN1-3 en BIV-damagecriteria

### Takeaway
BIO2 (v1.3, final 9 jan 2026, Stcrt. 2026, 7416) bevat geen BBN1-3 meer en geen numerieke schadeklassen; het schrijft een expliciete, eigen risicogebaseerde classificatie voor. De BBN-structuur (1 = minimum voor alle systemen, 2 = merendeel overheidsprocessen, 3 = ernstige gevolgen/staatsgeheim) bestaat alleen nog als historisch ankerpunt en door Amsterdam gebruikt als label ("BBN2+").

### Cited Findings
- BIO2 v1.3 is gepubliceerd in Staatscourant 2026 nr. 7416; het definieert BBN1/2/3 niet en geeft geen numerieke schadedrempels; noemt wel B, I en V in algemene zin. [FS] — [Stcrt 2026-7416](https://zoek.officielebekendmakingen.nl/stcrt-2026-7416.pdf)
- Maatregel 5.12.01: "Informatie in alle informatiesystemen wordt met een expliciete risicoafweging geclassificeerd", met een impactclassificatiemethode die deel is van de risicomanagementmethode van de entiteit. [FS] — [Stcrt 2026-7416](https://zoek.officielebekendmakingen.nl/stcrt-2026-7416.pdf)
- BIO2 §17 noemt impactgebieden die entiteiten moeten wegen, o.a. politieke schade voor een bestuurder, financiële gevolgen, verlies van publiek vertrouwen. [FS] — idem
- Maatregel 5.23.01 (cloudleveranciersbeleid): beleid minimaal eens per drie jaar herzien; contracten moeten situaties benoemen die tot beëindiging kunnen leiden. Hoogrisico-kwetsbaarheden binnen een week gemitigeerd (8.08.01). [FS] — idem
- Oude BBN: BBN1 minimum voor alle systemen; BBN2 "majority of Dutch government processes where incidents carry significantly higher impact"; BBN3 "severe consequences, such as processing classified state information"; niveau bepaald via QuickScan op BIV. "BIO2 eliminated BBN entirely, replacing it with a fully risk-based approach." Secundaire bron (answers.securityscientist.net), niet de BIO zelf. [FS, secondary] — [securityscientist](https://answers.securityscientist.net/q/25919/what-were-the-bbn-basic-security-levels-and-why-were-they-dropped); BIO(1) zelf: [Stcrt 2020-7857](https://zoek.officielebekendmakingen.nl/vandaag/stcrt-2020-7857.pdf) (niet gelezen).
- Amsterdam hanteert in zijn strategie nog "BBN2+ niveau" voor "zeer gevoelige documenten" als hoogste genoemde gevoeligheidstier. [FS] — [Meerjarenstrategie digitale autonomie 2026-2035](https://openresearch.amsterdam/image/2026/2/16/meerjarenstrategie_digitale_autonomie_2026_2035-406471946.pdf)

### Inferences
- [INF] Een formule met 0-4 per invoer kan niet "BBN" als officiële invoer gebruiken; BBN1/2/3 kan hooguit als vertaalmapping (datagevoeligheid) dienen, met expliciete vermelding dat BIO2 die niet meer kent.
- [INF] BIO2 geeft de ontwerper vrijheid: geen formele BIV-schaal om mee te harmoniseren, dus de eigen 0-4 schaal moet zelf onderbouwd worden (bv. via NCTV-impactklassen, zie sectie 3).

### Gaps
- Exacte BIV-klasse-definities van BIO(1) (Stcrt 2020-7857) niet zelf gelezen. De BBN-QuickScan-schadecriteria niet verkregen.
- Of een los BIO2-classificatiehulpmiddel (bio-overheid.nl/CIP) numerieke schaal bevat: niet gevonden.

## 2. Cyberbeveiligingswet (NIS2) en Wwke

### Takeaway
Cbw en Wwke zijn in werking sinds 15 augustus 2026. Drempels voor meldplicht worden per sector bij ministeriële regeling vastgesteld, niet in de wet; een numerieke "impactdrempel" is niet gevonden.

### Cited Findings
- Cbw (implementatie NIS2, vervangt Wbni) en Wwke (CER) vanaf 15 augustus 2026 van kracht; Cbw dekt 18 sectoren, waaronder "overheid"; entiteiten moeten zelf bepalen of ze eronder vallen; NCSC beheert register en meldportaal; "In de ministeriële regelingen van de betrokken vakministers zijn drempelwaarden opgenomen." [FS] — [Rijksoverheid](https://www.rijksoverheid.nl/actueel/nieuws/2026/08/15/cyberbeveiligingswet-en-wet-weerbaarheid-kritieke-entiteiten-vanaf-vandaag-van-kracht)
- Wwke: ca. 500 aangewezen kritieke entiteiten; melden binnen 24 uur incidenten die "een aanzienlijke verstoring veroorzaken"; risicobeoordeling binnen 9 maanden, maatregelen binnen 10 maanden na aanwijzing. [FS] — idem
- Wet en inwerkingtredingsbesluit: Stb. 2026, 187 en 189; [njb.nl](https://www.njb.nl/wetgeving/staatsbladen/cyberbeveiligingswet/) (alleen in zoekresultaat gezien) [UNV details]
- Rijkscloudbeleid noemt kritieke organisaties (ministeries, ZBO's, toekomstige Wwke-entiteiten) als groep met extra risico's. [FS] — [Rijksoverheid cloud](https://www.rijksoverheid.nl/actueel/nieuws/2026/07/03/strengere-regels-voor-het-gebruik-van-clouddiensten-door-de-rijksoverheid)

### Inferences
- [INF] Voor de formule: "essential vs important" is binair/grof; gebruik als bovenlimiet-indicator voor "taak" (Wwke-/Cbw-essentieel = taakscore 3-4), niet als continue schaal.

### Gaps
- Exacte regels voor essentieel vs belangrijk (omvang: 250 FTE / 50 mln omzet uit NIS2 [UNV], en welke overheidsbestuursorganen onder Cbw vallen: rijk en provincies volgens NIS2-implementatie; gemeenten/waterschappen alleen via aanwijzing of sectorcriteria) niet geverifieerd. Zie [NCSC informatiebrochure](https://www.ncsc.nl/api/media/sites/default/files/Informatiebrochure%20Cyberbeveiligingswet.pdf) en [Stb 2026-189](https://zoek.officielebekendmakingen.nl/stb-2026-189.odt): niet gelezen.
- Cbw-incidentdrempels ("significant incident": ernstige operationele verstoring of financiële verliezen) niet verkregen uit de Nederlandse regeling.

## 3. NCTV vitale processen categorie A/B en impactschaal

### Takeaway
De logaritmische vijfpuntsschaal A-E (doden en euro's) bestaat en is bruikbaar als anker voor 0-4. Maatschappelijke ontwrichting = klasse C ("ernstig") of hoger. Cat. A/B is een indeling van processen, geen drempelbepaling.

### Cited Findings
- Cat. A (grotere gevolgen bij verstoring): landelijk transport/distributie/productie elektriciteit, gas, olie, drinkwater, waterkwantiteit, nucleair. Cat. B o.a.: regionale elektriciteit/gas, internet- en datadiensten, spraak/sms, GNSS, lucht/scheepvaart, spoor/weg, petrochemie, betalingsverkeer, 112/C2000, politie, defensie, digitale overheidsprocessen. [FS] — [Kamerstuk bijlage blg-1050809](https://zoek.officielebekendmakingen.nl/blg-1050809.pdf) (precieze titel/datum van bijlage niet vastgesteld; tool las eerste 100.000 van 120.000 tekens)
- Impactschaal: A beperkt <10 doden / <€50 mln; B aanzienlijk 10-100 / <€500 mln; C ernstig 100-1.000 / <€5 mld; D zeer ernstig 1.000-10.000 / <€50 mld; E catastrofaal >10.000 / >€50 mld. Ontwrichting = één of meer belangen klasse C+. [FS] — idem
- Duur-banden in de factortabel: 1-4 u, 4-8 u, 8-24 u, 24-72 u, 72 u-1 week, 1-4 weken, >1 maand. Geen vaste drempel per categorie. Aantal getroffenen: geen algemene numerieke drempel; voorbeeld "< 1 miljoen" = beperkt bij één dag. [FS] — idem
- Kamerbrief mei 2023 geeft geen A/B-criteria; zegt dat departement met NCTV beoordeelt op "ernstige gevolgen" voor nationale veiligheid met "specifieke criteria en drempelwaarden" (niet gespecificeerd). [FS] — [NCTV Kamerbrief 2023](https://www.nctv.nl/binaries/nctv/documenten/brieven/2023/05/kamerbrief-versterkte-aanpak-vitaal/kamerbrief-versterkte-aanpak-vitale-infrastructuur/Kamerbrief+Versterkte+aanpak+bescherming+vitale+infrastructuur+-.pdf)
- RIVM Leidraad Risicobeoordeling 2026 (oktober 2026) bestaat en is mogelijk de actuele impactschaal-bron; niet geopend. [UNV] — [RIVM](https://www.rivm.nl/sites/default/files/2026-10/Leidraad-Risicobeoordeling-2026.pdf)

### Inferences
- [INF] Natuurlijke koppeling: reikwijdte/taak-impact 0-4 ~ klasse A-E (0 = <A of comfort; 4 = D/E). Duurbanden bieden een downtime-schaal 0-4 (bv. weken / dagen / 8-24 u / 1-4 u / minuten).
- [INF] Het feit dat "digitale overheidsprocessen" en 112 in cat. B staan, ondersteunt taakscore 3 (vitaal) maar niet 4; cat. A (energie, water, nucleair) is de enige set die "nationaal vitaal 4" zou rechtvaardigen. Controleer bij de actuele Wwke-aanwijzing.

### Gaps
- Actuele (post-2023, Wwke) categorie-indeling en of A/B is vervangen door aanwijzing onder Wwke: niet geverifieerd. Datum/versie van het gebruikte kamerstuk onbekend.

## 4. Continuïteit: MTPD/RTO/RPO en NORA/BIO

### Takeaway
Geen enkele Nederlandse bron met vaste RTO/RPO-klassen gevonden in deze sessie.

### Cited Findings
- BSI-Standard 200-2 (kwalitatief): sehr hoch "Ausfallzeiten sind nicht akzeptabel"; hoch "nur kurze Ausfallzeiten toleriert"; normaal "Längere Ausfallzeiten, die zu Terminüberschreitungen führen, sind nicht zu tolerieren". Geen uren in de gelezen versie. [FS] — [BSI 200-2 (kopie)](https://dhge.de/DHGE/dam/jcr:d14c502f-f112-475b-aace-64f5f6041088/BSI_Standard_200-2.pdf)
- NCTV-duurbanden (zie sectie 3) kunnen als uren/dagen-banden dienen. [FS]

### Inferences
- [INF] Bandenvoorstel voor downtime: >2 weken / 1-14 dagen / 8-24 u / 1-8 u / <1 u, afgeleid van NCTV-tabel.

### Gaps
- ISO 22301, ISO/IEC 27031, NORA, BIO-RTO-klassen: niet opgezocht (budget). Typische Nederlandse bandbreedtes niet gesourcet.

## 5. Rijkscloudbeleid, VIRBI 2025, VNG-handreiking

### Takeaway
Het herziene Rijkscloudbeleid (3 juli 2026) werkt met functie-/dataklassen, geen formele risicoklassen.

### Cited Findings
- E-mail en documentservices: kabinet "raadt ... publieke clouddiensten helemaal af"; brondata van basisregistraties (BRP, BRK) "mogen niet in een publieke cloud worden beheerd"; kritieke organisaties: providers onder niet-EU/EER-recht voor kerntaken "afgeraden"; Defensie en hoge colleges uitgezonderd; exitplan verplicht voor belangrijke publiekecloud-diensten; vooraf cloudstrategie; bestaande diensten vier jaar om te voldoen. Geen formele risicoklassen; genoemde factoren geopolitiek risico en leveranciersafhankelijkheid. [FS] — [Rijksoverheid 3 jul 2026](https://www.rijksoverheid.nl/actueel/nieuws/2026/07/03/strengere-regels-voor-het-gebruik-van-clouddiensten-door-de-rijksoverheid)
- Kamerstukken bij het beleid (niet geopend): [TK 2026D35294](https://www.tweedekamer.nl/downloads/document?id=2026D35294), [2026D35295](https://www.tweedekamer.nl/downloads/document?id=2026D35295). [UNV]

### Gaps
- Rijkscloudbeleid 2022 tekst, VIRBI 2025 en VNG-handreiking cloud 2026: niet geraadpleegd. Het VNG-artikel "Digitale autonomie: wat kunnen gemeenten nu al doen" (8 jul 2026) bestaat: [vng.nl](https://vng.nl/artikelen/digitale-autonomie-wat-kunnen-gemeenten-nu-al-doen) (niet gelezen).

## 6. Buitenlandse analogen (Duitsland, Frankrijk, ENISA EUCS)

### Takeaway
Frankrijk koppelt expliciet gegevensgevoeligheid aan een soevereiniteitscertificering; Duitsland geeft kwalitatieve Schutzbedarf-klassen zonder harde getallen.

### Cited Findings
- Frankrijk, circulaire 6282/SG (5 juli 2021, "cloud au centre"), regel R9: data "d'une sensibilité particulière" bij commerciële cloud: aanbod "devra impérativement respecter la qualification SecNumCloud" en "être immunisée contre toute réglementation extracommunautaire"; genoemd: persoonsgegevens Franse burgers, economische data Franse bedrijven, bedrijfsapplicaties voor Franse ambtenaren. Gezondheidsdata: alleen AVG + HDS. Overige data: aan de administratie, voorkeur SecNumCloud. [FS] — [Circulaire 6282](https://www.transformation.gouv.fr/files/presse/Circulaire-n6282-SG-5072021-doctrineuutilisation-informatique-en-nuage-Etat.pdf). Let op: dit is de 2021-versie; de doctrine is later aangepast (zie [Acteurs Publics](https://acteurspublics.fr/articles/ce-que-prevoit-la-nouvelle-strategie-cloud-de-letat), niet gelezen). [UNV actuele versie]
- Duitsland BSI-200-2: Schutzbedarf normal/hoch/sehr hoch, definities zie sectie 4; "sehr hoch": Zusammenbruch der Institution, gevaar voor lijf en leven; "hoch": erhebliche Beeinträchtigungen. [FS] — [BSI 200-2](https://dhge.de/DHGE/dam/jcr:d14c502f-f112-475b-aace-64f5f6041088/BSI_Standard_200-2.pdf)
- BSI C5, Deutsche Verwaltungscloud, ENISA EUCS basic/substantial/high: niet gesourcet. [UNV]

### Inferences
- [INF] Franse structuur (gevoelige data → hoogste soevereiniteitskwalificatie) en Duitse Schutzbedarf-drie-niveaus ondersteunen een formule waarin datagevoeligheid een harde ondergrens op SEAL zet, onafhankelijk van downtime.

### Gaps
- EUCS-niveaus en status (nog niet vastgesteld, soevereiniteitscriteria omstreden) niet geverifieerd; C5/DVC niet onderzocht.

## 7. Nederlandse digitale-autonomie-instrumenten

### Takeaway
Publiek beschikbare instrumenten hebben geen scherp gedefinieerde numerieke schaal; Amsterdam en DACC werken met kwalitatieve plaatsing en volwassenheid.

### Cited Findings
- Amsterdam Meerjarenstrategie 2026-2035: criteria voor "kritisch" en "gevoelig" nog niet gespecificeerd (lijst kritieke processen "conform vaste criteria" in 2026; dataclassificatie 2027). Impliciete plaatsing: publieke cloud alleen voor niet-bedrijfskritische processen en minst gevoelige data; publieke cloud met extra beveiliging voor "laag tot midden kritische processen en laag tot midden gevoelige data"; autonome overheidscloud voor bedrijfskritische processen en gevoelige data (tool-lezing, niet zelf getierd benoemd). Factoren: continuïteit, security/privacy tegen extraterritoriale toegang, lock-in. Doelen: ≥30% autonome cloud (2030), volledig autonoom "waar het nodig is" 2035. [FS] — [strategie](https://openresearch.amsterdam/image/2026/2/16/meerjarenstrategie_digitale_autonomie_2026_2035-406471946.pdf); fasering: [Binnenlands Bestuur](https://www.binnenlandsbestuur.nl/digitaal/amsterdam-kiest-voor-autonoom-tenzij)
- Een "classificatietoets digitale autonomie" van Amsterdam is in geen van de gelezen bronnen aangetroffen. [FS negatief]
- DACC (aangekondigd okt 2025; partners Amsterdam, AMS Institute, VNG, Digicampus, BZK, TU Delft): maturity model, gratis zelfscan voor kernprocessen; domeinen Strategy & Operations, Technology, Supplier Management; themas lock-in, ongewenste afhankelijkheden, kennis; schaal/niveaus niet gepubliceerd op de pagina; account vereist. [FS] — [AMS Institute](https://www.ams-institute.org/news/dacc-launches-maturity-model-for-assessing-the-digital-autonomy-of-core-processes/); [Binnenlands Bestuur](https://www.binnenlandsbestuur.nl/digitaal/competentiecentrum-helpt-overheden-met-digitale-autonomie)

### Gaps
- SVB ATLAS A/B/C, Visie Digitale Autonomie (dec 2025), VNG-model (vng.nl "nieuw model geeft gemeenten meer grip"), ACM/DNB handreikingen: alleen URLs gezien, niet gelezen. Zie [VNG](https://vng.nl/nieuws/nieuw-model-geeft-gemeenten-meer-grip-op-digitale-autonomie), [Handreiking ACM](https://www.acm.nl/system/files/documents/handreiking-digitale-autonomie.pdf), [Route naar digitale autonomie](https://www.acm.nl/system/files/documents/de-route-naar-digitale-autonomie.pdf).
- SEAL/EU Cloud Sovereignty Framework v1.2.1: niet geverifieerd in deze sessie.

## 8. Ankerincidenten

### Takeaway
ICC: feiten over wie de mailbox blokkeerde zijn betwist; DigiD-DDoS: korte, gedeeltelijke verstoringen; NAFIN en Hof van Twente tonen cascade en langdurig herstel.

### Cited Findings
- ICC/Khan: VS-sancties op aanklager Karim Khan (voorjaar 2025), zijn Microsoft-mailtoegang kwam stil. Microsoft zei aanvankelijk dat het geen diensten aan het ICC had stopgezet. In februari 2026 verklaarde Hugh Milward aan het Britse Lagerhuis-comité: "it was the ICC's decision to terminate ... not Microsoft's", op de vraag of Microsoft sancties moest volgen: "We did, and it was the ICC that has the ability to switch on and off their own users." Microsoft verontschuldigde zich voor een "inaccuracy" en vroeg correctie van het record (The Register, 18 feb 2026). Volgens Volkskrant (via Register; Bert Hubert bevestigt) zei Microsoft tegen het ICC dat de sancties vereisten Khan de toegang te ontzeggen, anders zou de hele organisatie mail verliezen; het ICC schorste toen Khans mail. Betwist: of Microsoft zelf blokkeerde of het ICC onder druk. [FS] — [The Register](https://www.theregister.com/2026/02/18/microsoft_asks_uk_parliament_to_correct_record/); eerdere berichtgeving: [Dutch IT Channel 16 mei 2025](https://www.dutchitchannel.nl/news/631188/icc-hoofdaanklager-karim-khan-geen-toegang-meer-tot-zijn-e-mailaccount-bij-microsoft), [heise](https://heise.de/-10429628) (niet gelezen).
- DigiD 30 okt 2026 (vrijdag, dag voor btw-aangifte): DDoS, ~4.500 meldingen op Allestoringen.nl in 90 minuten; inlogproblemen bij Belastingdienst en MijnOverheid; geen persoonsgegevens gelekt. 3 mrt 2025: ~45.000 meldingen, DigiD deels beschikbaar. Beschikbaarheid DigiD: 99,93% (2024), 99,65% (2025), 99,57% t/m aug 2026 vs norm 99,5% (excl. gepland onderhoud). Totale duur en aantal getroffenen niet gegeven. [FS] — [Biometric Update, nov 2026](https://www.biometricupdate.com/202611/ddos-attack-on-digid-exposes-fragility-of-dutch-government-login-backbone). Aanvullend: DDoS op DigiD juli 2026 [UNV, alleen titel] — [Dutch IT Channel](https://www.dutchitchannel.nl/news/755494/digid-doelwit-van-ddos-aanvallen)
- NAFIN, woensdag 28 aug 2024: softwarefout op Defensienetwerk, geen aanwijzing voor kwaadwillende; Eindhoven Airport vluchten stil; politie- en ambulancecommunicatie problemen; DigiD slecht bereikbaar; gemeenten, kazernes, Kustwacht, Marechaussee, NAVO-locaties geraakt. Duur niet vermeld in artikel. [FS] — [NOS/Nieuwsuur](https://nos.nl/nieuwsuur/artikel/2534945-vitaal-en-heel-robuust-netwerk-viel-toch-uit-alle-techniek-kan-stuk). Meer: [NOS 'menselijke fout'](https://nos.nl/l/2534897), [Kustwacht](https://nos.nl/l/2535038) (niet gelezen).
- Hof van Twente, ransomware begin dec 2020 (aankondiging 3 dec): medewerkers konden niet inloggen, data op servers vernietigd; geen inwonersdata gelekt; basisinfrastructuur ≥6 maanden, dataherstel ~2 jaar extra; losgeld €750.000 gevraagd (Volkskrant), niet betaald; geen cyberverzekering. [FS] — [Binnenlands Bestuur](https://www.binnenlandsbestuur.nl/digitaal/hof-van-twente-opbouw-ict-infrastructuur-duurt-twee-jaar); schade-/aansprakelijkheidsgeschil: [Computable](https://www.computable.nl/2021/04/06/schade-hack-bij-hof-van-twente-loopt-op/comment-page-1), [NOS](https://nos.nl/artikel/2372868-hack-bij-gemeente-hof-van-twente-veroorzaakt-door-te-simpel-wachtwoord) (niet gelezen).

### Inferences
- [INF] ICC-casus is het enige ankerpunt voor "leverancier schakelt af op buitenlandse politieke instructie"; relevant voor de lock-in/contract-invoer en voor datagevoeligheid van taak "onafhankelijke rechtsgang" (dus ook kleine reikwijdte kan SEAL hoog vereisen).
- [INF] DigiD-incidenten: duur in uren, geen dagen; onderbouwt downtime-score 2-3 (uren) eerder dan 4 voor die dienst. NAFIN toont dat reikwijdte kan via gedeelde infrastructuur (cascade) groter zijn dan van de eigenaar.
- [INF] Hof van Twente: herstel in maanden-jaren, geen soevereiniteitsprobleem maar een continuïteitsanker voor "geteste fallback = nee".

### Gaps
- Duur NAFIN (uren) en aantallen getroffenen DigiD/NAFIN niet gevonden; 112-effect niet bevestigd in gelezen bron.
- ICC: oorspronkelijke ICC/Microsoft-verklaringen en het precieze moment van blokkade niet primair bevestigd; Microsofts herhaalde ontkenning "At no point did Microsoft cease or suspend its services to the ICC" staat in de Register-weergave.
