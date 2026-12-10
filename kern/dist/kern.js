// GEGENEREERD door kern/bundel.mjs uit kern/index.js. Niet met de hand wijzigen: draai `node kern/bundel.mjs`.
// Zet globalThis.Kern: het publieke oppervlak van de kern (zie kern/index.js).
(function () {
"use strict";
var __m = {};
/* ---- kern/fout.js ---- */
__m["fout.js"] = (function () {
// De ene foutsoort van de kern. Een scherm of de API leest `code` (vast, voor de logica) en toont
// `message` (Nederlands, voor de gebruiker). `details` draagt extra gegevens, bijvoorbeeld de
// redenen van de poort bij 'poort-dicht'.

class KernFout extends Error {
  /**
   * @param {string} code      Vaste code, bijvoorbeeld 'reden-verplicht'.
   * @param {string} melding   Nederlandse melding voor de gebruiker.
   * @param {*} [details]      Extra gegevens bij de fout.
   */
  constructor(code, melding, details) {
    super(melding);
    this.name = 'KernFout';
    this.code = code;
    this.details = details === undefined ? null : details;
  }
}
return { KernFout: KernFout };
})();
/* ---- kern/gegevens/bundel.js ---- */
__m["gegevens/bundel.js"] = (function () {
// GEGENEREERD door kern/bouw_bundel.py uit de bronbestanden in BUNDEL.bronbestanden. Niet met de hand wijzigen.
// Concept, opgesteld met hulp van AI; geen juridisch advies.
const BUNDEL = {"versie":"2026-12-09.919f801f","bronbestanden":[{"pad":"contracten/generator/bron/sjabloon.yaml","sha256":"feb9b85a0e5183cbb7fbe396e5b9a94e40171cb9d84b363dd728421e7dfb6735"},{"pad":"contracten/generator/bron/tendersoorten.yaml","sha256":"fcbc298538200703b591c4414a5d0124384de387ea9d0848e6c8d98e980d0b06"},{"pad":"contracten/regels/casussen.yaml","sha256":"f5fe04ba1b52e43670bf09f6aae14fd36e1824eb0127d15396098f52ec3bb616"},{"pad":"contracten/regels/eisen.yaml","sha256":"020fb6f6d33e214a2bc4c2cc3adae90cfd3e5bf75ad8de682e40ce847807d626"},{"pad":"contracten/regels/selectie.yaml","sha256":"8df5fcb0bcc4ec3044c027857959db9b32ef9e97fa6c75d401a3ab2fc5815f26"},{"pad":"kern/gegevens/correcties.yaml","sha256":"f6e9802654f6bb1aa273b968b76dea12f8cece46863c4403895dc95719dc3ad7"},{"pad":"kern/gegevens/gegevenssoorten.yaml","sha256":"5ab05692f430721e1d8dde9c7fb8e02fa91af7bb146b7fcfd6dc40e40eb98e75"},{"pad":"kern/gegevens/herkenning.yaml","sha256":"ac6cd146b0b9e577038e6ec042ecab23332d799d60d6a763eb1113ec00e3dbd3"},{"pad":"kern/gegevens/koppelingen.yaml","sha256":"4074f6be4a9a537fdbf113f283604e296ed9d5cf067e038cac0a1472c6b13473"},{"pad":"kern/gegevens/teksten.yaml","sha256":"3d0c4441e346bf31e6508d1d6e06bc83b9515b83bd4a9b2c8009e98c4e83603c"},{"pad":"seal-formule/applicatiefamilies.yaml","sha256":"2dca2595f3ed0c2aa496cbacf1d5969fd465db34e28305a962d73caa89cfbfe6"},{"pad":"seal-formule/kd-per-soort.yaml","sha256":"ee8000326f46341bfd484b8bd4492c5b5568f29c7b4a0a64c0f0268a8f0e7fe7"},{"pad":"seal-formule/matrix-k-d.yaml","sha256":"fdf14a3bbcfed47ff10d79b2f20607757184a84f683f225314227c6661016381"}],"matrix":{"versie":2,"licentie":"CC BY 4.0","vloer":2,"K_regels":{"b_vragen":{"id":"K-B","waarom":"Alleen B3 (dienstverlening), B4 (wettelijke plicht) en B7 (herstel) tellen; B2 imago, B5 kosten en B6 moraal niet, anders komt de kantinekassa op K4. De hoogste telt, nooit optellen.","tellen_mee":["B3","B4","B7"]},"b_naar_k":{"5":{"k":4,"waarom":"B5: geen minuut tot hooguit 4 uur zonder (herstel < 4 uur) is K4."},"4":{"k":3,"waarom":"B4: hooguit een dag zonder (dagdeel, 8 werkuren) is K3."},"3":{"k":2,"waarom":"B3: hooguit een week zonder (16 werkuren, herstel 8-24 uur) is K2."},"2":{"k":1,"waarom":"B2: een week tot een maand zonder is K1."},"1":{"k":1,"waarom":"B1: een maand of langer zonder is K1."}},"stap0":{"kritiek":{"id":"K-S0-kritiek","max":4,"min":1,"waarom":"Kritiek: K4 is mogelijk."},"kritiek_formeel":{"id":"K-S0-formeel","max":4,"min":3,"waarom":"Formeel aangewezen als kritiek (vitaal, essentieel onder de Cyberbeveiligingswet): minstens K3."},"kern":{"id":"K-S0-kern","max":3,"min":1,"waarom":"Kern: hooguit K3; tijd alleen is niet genoeg (stap 0 begrenst)."},"ondersteunend":{"id":"K-S0-ondersteunend","max":2,"min":1,"waarom":"Ondersteunend: hooguit K2; de kantinekassa is geen DigiD."},"onbekend":{"id":"K-S0-onbekend","k":4,"waarom":"Onbekend: voorlopig de hoogste waarde (K4) en melding 'twijfel'; de proceseigenaar zoekt het binnen 10 werkdagen uit, het sjabloon is niet printbaar."}},"vervangtijd":{"0":{"id":"K-V-0","max":1,"waarom":"Binnen 3 dagen te vervangen of te herbouwen: hooguit K1."},"1":{"id":"K-V-1","max":2,"waarom":"Binnen 2 weken te vervangen: hooguit K2."},"2":{"id":"K-V-2","max":3,"waarom":"Binnen 3 maanden te vervangen: hooguit K3."},"3":{"id":"K-V-3","max":4,"waarom":"Tot een jaar om te vervangen: geen begrenzing; K4 kan alleen via de tijd."},"4":{"id":"K-V-4","plus":1,"max_na_plus":3,"waarom":"Langer dan een jaar of niet te vervangen: een klasse hoger, hooguit K3 (K4 alleen via de tijd)."}}},"D_regels":[{"id":"D-V3","d":4,"waarom":"V3 (levensgevaar) = ja: D4. Geheim is niet altijd D4; pas levensgevaar of staatsgeheim is D4."},{"id":"D-STAATSGEHEIM","d":4,"waarom":"Staatsgeheim: D4 (gevaar voor de staat)."},{"id":"D-V1","d":3,"waarom":"V1 = ja (bestuurlijk geheim, bijv. grondaankoop): zware schade, D3 en niet D4."},{"id":"D-V2","d":3,"waarom":"V2 = ja (voorlopig Geheim): D3."},{"id":"D-V7","d":3,"waarom":"V7 = ja: Geheim, D3."},{"id":"D-V4","d":3,"waarom":"V4 = ja (zware schade bij Vertrouwelijk): D3."},{"id":"D-BIJZONDER","d":3,"waarom":"Bijzondere of strafrechtelijke persoonsgegevens (AVG art. 9 en 10): D3."},{"id":"D-BSN","d":3,"waarom":"BSN van meer dan 1.000 personen: D3. De grens van 1.000 is een eigen keuze."},{"id":"D-FIN","d":3,"waarom":"Financiele of inloggegevens: identiteitsfraude of afpersing mogelijk, D3."},{"id":"D-V5","d":2,"waarom":"V5 = ja (herkenbaar maken, ook door combinatie van velden): D2."},{"id":"D-V6","d":2,"waarom":"V6 = ja (bedrijfsvertrouwelijk): D2."},{"id":"D-OPENBAAR","d":1,"waarom":"V8 ja en V1-V7 nee: openbaar, D1."},{"id":"D-REST","d":2,"waarom":"Niet openbaar bevestigd maar ook geen V-vraag ja: Vertrouwelijk, D2."},{"id":"D-TWIJFEL","d":4,"waarom":"Weet-ik-niet of antwoord ontbreekt: voorlopig D4 en melding 'twijfel'; het uitzoeken is aan de proceseigenaar."}],"bsn_grens":1000,"matrix":{"1":{"1":2,"2":2,"3":3,"4":4},"2":{"1":2,"2":2,"3":3,"4":4},"3":{"1":3,"2":3,"3":3,"4":4},"4":{"1":3,"2":3,"3":3,"4":4}},"k4_streefniveau":4,"integriteit5_min":3,"verzwaring":{"plus":1,"max":3,"waarom":"Openbare orde, veiligheid, justitie, opsporing, defensie of brongegevens basisregistratie: een niveau hoger, hooguit 3."},"zeer_gevoelig":{"waarom":"D3, vervangtijd langer dan 3 maanden en minstens K2: streef 4, eis blijft 3."},"label":"teamvoorstel, Kantoor stelt vast","d_per_gegevenssoort":{"openbaar":1,"wettelijk":2,"persoonsgegevens":2,"identificatienummer":3,"bijzonder":3,"levensgevaar":4,"staatsgeheim":4,"financieel":3,"inloggegevens":3,"bestuurlijk_geheim":3,"beveiligingsinformatie":3},"onbekend":"per-vraag"},"soorten":{"ict-saas":{"naam":"Software als dienst (SaaS)","groep":"ICT","stap0":"kern","formeel":false,"b":3,"vervangtijd_band":3,"d":2,"verzwaring":false,"onderbouwing":"Afgeleid uit de kalibratie: de dienst kan hooguit een week zonder, is in maximaal een jaar te vervangen, bevat gewone persoonsgegevens of interne gegevens."},"ict-iaas":{"naam":"Cloudhosting (IaaS en PaaS)","groep":"ICT","stap0":"kern","formeel":false,"b":4,"vervangtijd_band":3,"d":2,"verzwaring":false,"onderbouwing":"Afgeleid uit de kalibratie: de dienst kan hooguit een dag zonder, is in maximaal een jaar te vervangen, bevat gewone persoonsgegevens of interne gegevens."},"ict-m365":{"naam":"Kantoorautomatisering en samenwerking (Microsoft 365 of gelijkwaardig)","groep":"ICT","stap0":"kern","formeel":false,"b":4,"vervangtijd_band":3,"d":3,"verzwaring":false,"onderbouwing":"Afgeleid uit de kalibratie: de dienst kan hooguit een dag zonder, is in maximaal een jaar te vervangen, bevat zware gegevens zoals BSN in bulk of bijzondere persoonsgegevens."},"ict-zaak":{"naam":"Zaaksysteem en workflow","groep":"ICT","stap0":"kern","formeel":false,"b":3,"vervangtijd_band":3,"d":3,"verzwaring":false,"onderbouwing":"Afgeleid uit de kalibratie: de dienst kan hooguit een week zonder, is in maximaal een jaar te vervangen, bevat zware gegevens zoals BSN in bulk of bijzondere persoonsgegevens."},"ict-dms":{"naam":"Documentbeheer en e-depot","groep":"ICT","stap0":"kern","formeel":false,"b":2,"vervangtijd_band":3,"d":2,"verzwaring":false,"onderbouwing":"Afgeleid uit de kalibratie: de dienst kan een week tot een maand zonder, is in maximaal een jaar te vervangen, bevat gewone persoonsgegevens of interne gegevens."},"ict-burgerzaken":{"naam":"Applicatie burgerzaken (BRP, reisdocumenten, burgerlijke stand)","groep":"ICT","stap0":"kern","formeel":false,"b":4,"vervangtijd_band":3,"d":3,"verzwaring":true,"onderbouwing":"Afgeleid uit de kalibratie: de dienst kan hooguit een dag zonder, is in maximaal een jaar te vervangen, bevat zware gegevens zoals BSN in bulk of bijzondere persoonsgegevens en valt onder de ondergrens voor gevoelige systemen."},"ict-bi":{"naam":"Data-, analyse- en BI-platform","groep":"ICT","stap0":"ondersteunend","formeel":false,"b":2,"vervangtijd_band":2,"d":2,"verzwaring":false,"onderbouwing":"Afgeleid uit de kalibratie: de dienst kan een week tot een maand zonder, is binnen 3 maanden te vervangen, bevat gewone persoonsgegevens of interne gegevens."},"ict-iam":{"naam":"Identiteits- en toegangsbeheer","groep":"ICT","stap0":"kern","formeel":false,"b":4,"vervangtijd_band":3,"d":3,"verzwaring":false,"onderbouwing":"Afgeleid uit de kalibratie: de dienst kan hooguit een dag zonder, is in maximaal een jaar te vervangen, bevat zware gegevens zoals BSN in bulk of bijzondere persoonsgegevens."},"ict-soc":{"naam":"Security Operations Center en logmonitoring","groep":"ICT","stap0":"kern","formeel":false,"b":4,"vervangtijd_band":2,"d":3,"verzwaring":false,"onderbouwing":"Afgeleid uit de kalibratie: de dienst kan hooguit een dag zonder, is binnen 3 maanden te vervangen, bevat zware gegevens zoals BSN in bulk of bijzondere persoonsgegevens."},"ict-pentest":{"naam":"Penetratietests en beveiligingsaudits","groep":"ICT","stap0":"ondersteunend","formeel":false,"b":1,"vervangtijd_band":0,"d":2,"verzwaring":false,"onderbouwing":"Afgeleid uit de kalibratie: de dienst kan een maand of langer zonder, is binnen 3 dagen te vervangen, bevat gewone persoonsgegevens of interne gegevens."},"ict-integratie":{"naam":"Integratieplatform en koppelingen (ESB, API-gateway)","groep":"ICT","stap0":"kern","formeel":false,"b":4,"vervangtijd_band":3,"d":3,"verzwaring":false,"onderbouwing":"Afgeleid uit de kalibratie: de dienst kan hooguit een dag zonder, is in maximaal een jaar te vervangen, bevat zware gegevens zoals BSN in bulk of bijzondere persoonsgegevens."},"ict-ai":{"naam":"AI-toepassingen en taalmodellen","groep":"ICT","stap0":"ondersteunend","formeel":false,"b":2,"vervangtijd_band":1,"d":2,"verzwaring":false,"onderbouwing":"Afgeleid uit de kalibratie: de dienst kan een week tot een maand zonder, is binnen 2 weken te vervangen, bevat gewone persoonsgegevens of interne gegevens."},"ict-werkplek":{"naam":"Werkplekken en eindgebruikersapparatuur (inclusief beheer)","groep":"ICT","stap0":"kern","formeel":false,"b":3,"vervangtijd_band":2,"d":2,"verzwaring":false,"onderbouwing":"Afgeleid uit de kalibratie: de dienst kan hooguit een week zonder, is binnen 3 maanden te vervangen, bevat gewone persoonsgegevens of interne gegevens."},"ict-contact":{"naam":"Telefonie en contactcentrumplatform","groep":"ICT","stap0":"kern","formeel":false,"b":4,"vervangtijd_band":2,"d":2,"verzwaring":false,"onderbouwing":"Afgeleid uit de kalibratie: de dienst kan hooguit een dag zonder, is binnen 3 maanden te vervangen, bevat gewone persoonsgegevens of interne gegevens."},"ict-web":{"naam":"Website, intranet en contentbeheer","groep":"ICT","stap0":"ondersteunend","formeel":false,"b":2,"vervangtijd_band":1,"d":2,"verzwaring":false,"onderbouwing":"Afgeleid uit de kalibratie: de dienst kan een week tot een maand zonder, is binnen 2 weken te vervangen, bevat gewone persoonsgegevens of interne gegevens."},"ict-maatwerk":{"naam":"Softwareontwikkeling op maat","groep":"ICT","stap0":"kern","formeel":false,"b":2,"vervangtijd_band":2,"d":2,"verzwaring":false,"onderbouwing":"Afgeleid uit de kalibratie: de dienst kan een week tot een maand zonder, is binnen 3 maanden te vervangen, bevat gewone persoonsgegevens of interne gegevens."},"ict-beheer":{"naam":"Applicatiebeheer en onderhoud","groep":"ICT","stap0":"kern","formeel":false,"b":3,"vervangtijd_band":2,"d":2,"verzwaring":false,"onderbouwing":"Afgeleid uit de kalibratie: de dienst kan hooguit een week zonder, is binnen 3 maanden te vervangen, bevat gewone persoonsgegevens of interne gegevens."},"ict-datacenter":{"naam":"Datacenter en colocatie","groep":"ICT","stap0":"kern","formeel":false,"b":5,"vervangtijd_band":4,"d":2,"verzwaring":false,"onderbouwing":"Afgeleid uit de kalibratie: de dienst kan hooguit een paar uur zonder, is pas na meer dan een jaar te vervangen, bevat gewone persoonsgegevens of interne gegevens."},"ict-netwerk":{"naam":"Netwerk, WAN en connectiviteit","groep":"ICT","stap0":"kern","formeel":false,"b":4,"vervangtijd_band":3,"d":2,"verzwaring":false,"onderbouwing":"Afgeleid uit de kalibratie: de dienst kan hooguit een dag zonder, is in maximaal een jaar te vervangen, bevat gewone persoonsgegevens of interne gegevens."},"ict-gis":{"naam":"Geo-informatiesysteem en kaartviewers","groep":"ICT","stap0":"ondersteunend","formeel":false,"b":2,"vervangtijd_band":1,"d":1,"verzwaring":false,"onderbouwing":"Afgeleid uit de kalibratie: de dienst kan een week tot een maand zonder, is binnen 2 weken te vervangen, bevat vooral openbare gegevens."},"ict-iot":{"naam":"Sensornetwerken en smart city (IoT)","groep":"ICT","stap0":"ondersteunend","formeel":false,"b":2,"vervangtijd_band":2,"d":2,"verzwaring":false,"onderbouwing":"Afgeleid uit de kalibratie: de dienst kan een week tot een maand zonder, is binnen 3 maanden te vervangen, bevat gewone persoonsgegevens of interne gegevens."},"ict-tenderplatform":{"naam":"Aanbestedingsplatform en contractmanagement","groep":"ICT","stap0":"ondersteunend","formeel":false,"b":2,"vervangtijd_band":1,"d":2,"verzwaring":false,"onderbouwing":"Afgeleid uit de kalibratie: de dienst kan een week tot een maand zonder, is binnen 2 weken te vervangen, bevat gewone persoonsgegevens of interne gegevens."},"soc-wmo":{"naam":"Maatwerkvoorzieningen Wmo (huishoudelijke hulp, begeleiding)","groep":"Sociaal domein en zorg","stap0":"kern","formeel":false,"b":3,"vervangtijd_band":3,"d":3,"verzwaring":false,"onderbouwing":"Zorg voor inwoners loopt een week door zonder dit systeem; vervangen duurt maanden tot een jaar; het dossier bevat gezondheidsgegevens."},"soc-jeugd":{"naam":"Jeugdhulp (ambulant, pleegzorg, residentieel)","groep":"Sociaal domein en zorg","stap0":"kern","formeel":false,"b":3,"vervangtijd_band":3,"d":3,"verzwaring":false,"onderbouwing":"Hooguit een week zonder; vervangen duurt tot een jaar; jeugdhulpdossiers bevatten gezondheids- en gezinsgegevens van kinderen."},"soc-beschermd":{"naam":"Beschermd wonen en maatschappelijke opvang","groep":"Sociaal domein en zorg","stap0":"kern","formeel":false,"b":3,"vervangtijd_band":2,"d":3,"verzwaring":false,"onderbouwing":"Opvang moet doorgaan maar de administratie kan een week stilvallen; vervangen in maanden; gegevens over kwetsbare mensen."},"soc-schuld":{"naam":"Schuldhulpverlening","groep":"Sociaal domein en zorg","stap0":"kern","formeel":false,"b":3,"vervangtijd_band":2,"d":3,"verzwaring":false,"onderbouwing":"Hooguit een week zonder; vervangen in maanden; schulden en financiele gegevens zijn zwaar vertrouwelijk."},"soc-reintegratie":{"naam":"Re-integratie en arbeidsparticipatie (Participatiewet)","groep":"Sociaal domein en zorg","stap0":"kern","formeel":false,"b":3,"vervangtijd_band":2,"d":3,"verzwaring":false,"onderbouwing":"Hooguit een week zonder; vervangen in maanden; bijstandsdossiers bevatten financiele en persoonlijke gegevens in bulk."},"soc-inburgering":{"naam":"Inburgeringsonderwijs en maatschappelijke begeleiding","groep":"Sociaal domein en zorg","stap0":"ondersteunend","formeel":false,"b":2,"vervangtijd_band":1,"d":2,"verzwaring":false,"onderbouwing":"Cursussen kunnen een tijd zonder; een andere aanbieder is snel gevonden; gewone persoonsgegevens."},"soc-leerlingenvervoer":{"naam":"Leerlingenvervoer","groep":"Sociaal domein en zorg","stap0":"ondersteunend","formeel":false,"b":3,"vervangtijd_band":1,"d":3,"verzwaring":false,"onderbouwing":"Een week zonder is lastig maar op te vangen; een andere vervoerder is binnen weken te vinden; namen en adressen van kinderen met een beperking; dat zijn gezondheidsgegevens."},"soc-wmo-vervoer":{"naam":"Collectief vraagafhankelijk vervoer (Wmo-vervoer)","groep":"Sociaal domein en zorg","stap0":"ondersteunend","formeel":false,"b":3,"vervangtijd_band":1,"d":3,"verzwaring":false,"onderbouwing":"Een week zonder is lastig maar op te vangen; een andere vervoerder is binnen weken te vinden; namen en adressen van reizigers met een Wmo-indicatie; dat zijn gezondheidsgegevens."},"soc-veilig-thuis":{"naam":"Advies- en meldpunt huiselijk geweld en kindermishandeling","groep":"Sociaal domein en zorg","stap0":"kern","formeel":false,"b":4,"vervangtijd_band":3,"d":4,"verzwaring":false,"onderbouwing":"Meldingen moeten dezelfde dag opgepakt worden; vervangen duurt maanden; afgeschermde adressen en meldingen kunnen levensgevaarlijk zijn."},"soc-jgz":{"naam":"Jeugdgezondheidszorg","groep":"Sociaal domein en zorg","stap0":"kern","formeel":false,"b":3,"vervangtijd_band":3,"d":3,"verzwaring":false,"onderbouwing":"Hooguit een week zonder; vervangen tot een jaar; gezondheidsdossiers van kinderen."},"soc-ggd":{"naam":"GGD-taken en infectieziektebestrijding","groep":"Sociaal domein en zorg","stap0":"kern","formeel":false,"b":4,"vervangtijd_band":3,"d":3,"verzwaring":false,"onderbouwing":"Bestrijding van infectieziekten kan hooguit een dag zonder; vervangen tot een jaar; gezondheidsgegevens."},"soc-hulpmiddelen":{"naam":"Hulpmiddelen en woningaanpassingen","groep":"Sociaal domein en zorg","stap0":"ondersteunend","formeel":false,"b":2,"vervangtijd_band":1,"d":3,"verzwaring":false,"onderbouwing":"Levering kan even wachten; een andere leverancier is snel gevonden; het dossier bevat gezondheidsgegevens."},"soc-fraude":{"naam":"Handhaving en fraudeonderzoek sociaal domein (data-analyse)","groep":"Sociaal domein en zorg","stap0":"kern","formeel":false,"b":3,"vervangtijd_band":2,"d":3,"verzwaring":false,"onderbouwing":"Onderzoek kan een week stilliggen; vervangen in maanden; gegevens over fraude en strafrechtelijke verdenkingen."},"soc-clientondersteuning":{"naam":"Onafhankelijke cliëntondersteuning","groep":"Sociaal domein en zorg","stap0":"ondersteunend","formeel":false,"b":2,"vervangtijd_band":1,"d":3,"verzwaring":false,"onderbouwing":"De ondersteuning kan een tijd wachten; een andere aanbieder is snel gevonden; dossiers bevatten gezondheidsgegevens."},"soc-kinderopvang":{"naam":"Toezicht en registratie kinderopvang","groep":"Sociaal domein en zorg","stap0":"ondersteunend","formeel":false,"b":2,"vervangtijd_band":2,"d":2,"verzwaring":false,"onderbouwing":"Toezicht kan weken wachten; vervangen in maanden; gewone persoonsgegevens van ouders en kinderen."},"fys-bouw":{"naam":"Utiliteitsbouw en renovatie (UAV 2012)","groep":"Fysiek domein en bouw","stap0":"ondersteunend","formeel":false,"b":1,"vervangtijd_band":0,"d":2,"verzwaring":false,"onderbouwing":"Een bouwproject kan wachten; een andere aannemer is een kwestie van planning; bouwtekeningen kunnen gevoelige gebouwen tonen."},"fys-gww":{"naam":"Grond-, weg- en waterbouw (UAV-GC)","groep":"Fysiek domein en bouw","stap0":"ondersteunend","formeel":false,"b":1,"vervangtijd_band":1,"d":1,"verzwaring":false,"onderbouwing":"Werk aan wegen en water kan wachten; een andere aannemer is snel gevonden; vooral openbare kaarten."},"fys-onderhoud-openbare-ruimte":{"naam":"Beheer en onderhoud openbare ruimte","groep":"Fysiek domein en bouw","stap0":"ondersteunend","formeel":false,"b":2,"vervangtijd_band":1,"d":2,"verzwaring":false,"onderbouwing":"Onderhoud kan een tijd wachten; een andere partij is snel gevonden; meldingen bevatten gegevens van de melder."},"fys-afval":{"naam":"Afvalinzameling en -verwerking","groep":"Fysiek domein en bouw","stap0":"kern","formeel":false,"b":3,"vervangtijd_band":2,"d":2,"verzwaring":false,"onderbouwing":"Inzameling moet binnen een week hervat worden; een andere inzamelaar kost maanden; adressen en aanslagen."},"fys-riolering":{"naam":"Riolering en watersystemen","groep":"Fysiek domein en bouw","stap0":"kern","formeel":false,"b":3,"vervangtijd_band":2,"d":1,"verzwaring":false,"onderbouwing":"Storingen moeten binnen een week opgelost zijn; een andere partij kost maanden; vooral kaarten en metingen."},"fys-energie":{"naam":"Energietransitie en warmtenetten","groep":"Fysiek domein en bouw","stap0":"ondersteunend","formeel":false,"b":2,"vervangtijd_band":2,"d":1,"verzwaring":false,"onderbouwing":"Projecten kunnen wachten; vervangen in maanden; vooral openbare gegevens."},"fys-vastgoed":{"naam":"Vastgoedonderhoud en facility services gebouwen","groep":"Fysiek domein en bouw","stap0":"ondersteunend","formeel":false,"b":2,"vervangtijd_band":1,"d":2,"verzwaring":false,"onderbouwing":"Onderhoud kan even wachten; een andere partij is snel gevonden; tekeningen van gebouwen kunnen gevoelig zijn."},"fys-ontwerp":{"naam":"Architect, ontwerp en ingenieursdiensten","groep":"Fysiek domein en bouw","stap0":"ondersteunend","formeel":false,"b":1,"vervangtijd_band":0,"d":2,"verzwaring":false,"onderbouwing":"Een ontwerp kan wachten; een ander bureau is snel gevonden; tekeningen van gevoelige gebouwen."},"fys-verlichting":{"naam":"Openbare verlichting","groep":"Fysiek domein en bouw","stap0":"ondersteunend","formeel":false,"b":3,"vervangtijd_band":2,"d":2,"verzwaring":false,"onderbouwing":"Defecte lampen mogen hooguit een week blijven staan; vervangen in maanden; meldingen bevatten gegevens van de melder."},"fys-groen":{"naam":"Groenbeheer en bomen","groep":"Fysiek domein en bouw","stap0":"ondersteunend","formeel":false,"b":1,"vervangtijd_band":0,"d":2,"verzwaring":false,"onderbouwing":"Groenonderhoud kan weken wachten; een andere hovenier is direct te vinden; meldingen bevatten gegevens van de melder."},"fys-bodemsanering":{"naam":"Bodemonderzoek en -sanering","groep":"Fysiek domein en bouw","stap0":"ondersteunend","formeel":false,"b":1,"vervangtijd_band":1,"d":1,"verzwaring":false,"onderbouwing":"Onderzoek kan wachten; een ander bureau is snel gevonden; vooral openbare bodemgegevens."},"fys-verkeer":{"naam":"Verkeersmanagement en verkeersregelinstallaties","groep":"Fysiek domein en bouw","stap0":"kern","formeel":false,"b":4,"vervangtijd_band":3,"d":2,"verzwaring":false,"onderbouwing":"Uitval van verkeerslichten is onveilig en moet binnen een dag opgelost zijn; vervangen duurt maanden tot een jaar; kentekens en cameragegevens."},"fys-vergunningen":{"naam":"Uitbesteding vergunningverlening en toezicht (omgevingsdienst)","groep":"Fysiek domein en bouw","stap0":"kern","formeel":false,"b":3,"vervangtijd_band":3,"d":2,"verzwaring":false,"onderbouwing":"Vergunningen kunnen een week wachten; vervangen tot een jaar; gewone persoonsgegevens van aanvragers."},"fys-parkeren":{"naam":"Parkeerbeheer en parkeerhandhaving","groep":"Fysiek domein en bouw","stap0":"ondersteunend","formeel":false,"b":2,"vervangtijd_band":2,"d":2,"verzwaring":false,"onderbouwing":"Handhaving kan even wachten; vervangen in maanden; kentekens en adressen."},"fys-woz":{"naam":"Taxatie WOZ en gemeentelijke belastingen","groep":"Fysiek domein en bouw","stap0":"kern","formeel":false,"b":3,"vervangtijd_band":2,"d":3,"verzwaring":false,"onderbouwing":"Aanslagen kunnen een week wachten; vervangen in maanden; BSN, bankrekening en aanslagen van alle eigenaren en bewoners."},"fac-schoonmaak":{"naam":"Schoonmaak","groep":"Facilitair","stap0":"ondersteunend","formeel":false,"b":1,"vervangtijd_band":0,"d":2,"verzwaring":false,"onderbouwing":"Een week zonder schoonmaak is vervelend maar geen ramp; een andere schoonmaker is binnen dagen te vinden; alleen namen en contractgegevens."},"fac-catering":{"naam":"Catering en bedrijfsrestaurant","groep":"Facilitair","stap0":"ondersteunend","formeel":false,"b":1,"vervangtijd_band":0,"d":2,"verzwaring":false,"onderbouwing":"Een bedrijfsrestaurant kan weken dicht; een andere cateraar is snel te vinden; alleen namen en contractgegevens."},"fac-beveiliging":{"naam":"Bewaking, receptie en toegangscontrole gebouwen","groep":"Facilitair","stap0":"kern","formeel":false,"b":3,"vervangtijd_band":1,"d":2,"verzwaring":false,"onderbouwing":"Toegangscontrole moet binnen een week hervat worden; een andere beveiliger is binnen weken te vinden; namen en bezoekersgegevens."},"fac-inrichting":{"naam":"Kantoormeubilair en inrichting","groep":"Facilitair","stap0":"ondersteunend","formeel":false,"b":1,"vervangtijd_band":0,"d":2,"verzwaring":false,"onderbouwing":"Meubilair kan wachten; een andere leverancier is direct te vinden; alleen namen en contractgegevens."},"fac-print":{"naam":"Printen, scannen en postverwerking","groep":"Facilitair","stap0":"ondersteunend","formeel":false,"b":2,"vervangtijd_band":1,"d":2,"verzwaring":false,"onderbouwing":"Afgeleid uit de kalibratie: de dienst kan een week tot een maand zonder, is binnen 2 weken te vervangen, bevat gewone persoonsgegevens of interne gegevens."},"fac-wagenpark":{"naam":"Wagenpark en mobiliteit","groep":"Facilitair","stap0":"ondersteunend","formeel":false,"b":1,"vervangtijd_band":1,"d":2,"verzwaring":false,"onderbouwing":"Auto's kunnen even wachten; een andere leasepartij is snel gevonden; namen en kentekens."},"fac-drukwerk":{"naam":"Communicatie, drukwerk en campagnes","groep":"Facilitair","stap0":"ondersteunend","formeel":false,"b":1,"vervangtijd_band":0,"d":1,"verzwaring":false,"onderbouwing":"Drukwerk kan wachten; een andere drukker is direct te vinden; openbare teksten."},"fac-opleiding":{"naam":"Opleidingen en trainingen","groep":"Facilitair","stap0":"ondersteunend","formeel":false,"b":1,"vervangtijd_band":0,"d":2,"verzwaring":false,"onderbouwing":"Een training kan verzet worden; een andere aanbieder is snel gevonden; namen en personeelsgegevens."},"fac-reizen":{"naam":"Dienstreizen en evenementen","groep":"Facilitair","stap0":"ondersteunend","formeel":false,"b":1,"vervangtijd_band":0,"d":2,"verzwaring":false,"onderbouwing":"Een reisbureau is snel te vervangen; boekingen bevatten namen en reisgegevens van medewerkers."},"inh-interim":{"naam":"Interim-professionals en zzp (raamovereenkomst)","groep":"Inhuur en advies","stap0":"ondersteunend","formeel":false,"b":1,"vervangtijd_band":0,"d":2,"verzwaring":false,"onderbouwing":"Een andere professional is binnen weken te vinden; personeelsgegevens van de ingehuurde."},"inh-detachering":{"naam":"Detachering en uitzendkrachten","groep":"Inhuur en advies","stap0":"ondersteunend","formeel":false,"b":1,"vervangtijd_band":0,"d":2,"verzwaring":false,"onderbouwing":"Een ander uitzendbureau is snel gevonden; personeelsgegevens van de gedetacheerden."},"inh-ict":{"naam":"ICT-inhuur (programmeurs, architecten, testers)","groep":"Inhuur en advies","stap0":"ondersteunend","formeel":false,"b":1,"vervangtijd_band":0,"d":2,"verzwaring":false,"onderbouwing":"Afgeleid uit de kalibratie: de dienst kan een maand of langer zonder, is binnen 3 dagen te vervangen, bevat gewone persoonsgegevens of interne gegevens."},"inh-advies":{"naam":"Organisatie- en managementadvies","groep":"Inhuur en advies","stap0":"ondersteunend","formeel":false,"b":1,"vervangtijd_band":0,"d":2,"verzwaring":false,"onderbouwing":"Een adviesopdracht kan wachten; een ander bureau is snel gevonden; interne en bestuurlijke stukken."},"inh-juridisch":{"naam":"Juridisch advies en procesvertegenwoordiging","groep":"Inhuur en advies","stap0":"ondersteunend","formeel":false,"b":1,"vervangtijd_band":0,"d":3,"verzwaring":false,"onderbouwing":"Een advocaat is snel te vervangen; de stukken kunnen bestuurlijk geheim zijn of bijzondere gegevens bevatten."},"inh-accountant":{"naam":"Accountantscontrole en financiele audit","groep":"Inhuur en advies","stap0":"ondersteunend","formeel":false,"b":1,"vervangtijd_band":1,"d":2,"verzwaring":false,"onderbouwing":"De controle kan wachten; een ander kantoor is binnen weken te vinden; financiele en personeelsgegevens."},"inh-onderzoek":{"naam":"Onderzoek, evaluatie en beleidsadvies","groep":"Inhuur en advies","stap0":"ondersteunend","formeel":false,"b":1,"vervangtijd_band":0,"d":2,"verzwaring":false,"onderbouwing":"Onderzoek kan wachten; een ander bureau is snel gevonden; enquetes met persoonsgegevens."},"inh-salaris":{"naam":"Salaris- en personeelsadministratie","groep":"Inhuur en advies","stap0":"kern","formeel":false,"b":4,"vervangtijd_band":3,"d":3,"verzwaring":false,"onderbouwing":"Salarissen moeten op tijd betaald worden, een dag uitstel is al een probleem; vervangen tot een jaar; BSN en bankgegevens van alle medewerkers."},"inh-projectbureau":{"naam":"Projectbureau en programmamanagement","groep":"Inhuur en advies","stap0":"ondersteunend","formeel":false,"b":1,"vervangtijd_band":0,"d":2,"verzwaring":false,"onderbouwing":"Projectmanagement kan wachten; een ander bureau is snel gevonden; interne planning en namen."},"vei-camera":{"naam":"Cameratoezicht openbare ruimte","groep":"Veiligheid en handhaving","stap0":"kern","formeel":false,"b":3,"vervangtijd_band":2,"d":3,"verzwaring":true,"onderbouwing":"Afgeleid uit de kalibratie: de dienst kan hooguit een week zonder, is binnen 3 maanden te vervangen, bevat zware gegevens zoals BSN in bulk of bijzondere persoonsgegevens en valt onder de ondergrens voor gevoelige systemen."},"vei-boa":{"naam":"Handhavingssysteem en BOA-uitrusting (bodycams, bonnen)","groep":"Veiligheid en handhaving","stap0":"kern","formeel":false,"b":3,"vervangtijd_band":2,"d":3,"verzwaring":true,"onderbouwing":"Handhaving kan een week wachten; vervangen in maanden; strafrechtelijke gegevens en beeldmateriaal; handhaving valt onder openbare orde."},"vei-crisis":{"naam":"Crisisbeheersing en meldkamersystemen","groep":"Veiligheid en handhaving","stap0":"kritiek","formeel":true,"b":5,"vervangtijd_band":3,"d":3,"verzwaring":true,"onderbouwing":"Meldkamer 112 en C2000 staan op de lijst vitale processen van de NCTV: geen uur zonder. Vervangen duurt tot een jaar. Bevat zware gegevens zoals BSN in bulk of bijzondere persoonsgegevens; valt onder de verzwaring voor openbare orde en veiligheid."},"vei-bibob":{"naam":"Bibob-screening en integriteitsonderzoek","groep":"Veiligheid en handhaving","stap0":"ondersteunend","formeel":false,"b":1,"vervangtijd_band":1,"d":3,"verzwaring":true,"onderbouwing":"Screening kan wachten; een ander bureau is snel gevonden; strafrechtelijke gegevens en adviezen over integriteit."},"vei-persoonsgericht":{"naam":"Persoonsgerichte aanpak en zorg- en veiligheidshuis (casusregie)","groep":"Veiligheid en handhaving","stap0":"kern","formeel":false,"b":3,"vervangtijd_band":2,"d":3,"verzwaring":true,"onderbouwing":"Casusoverleg kan een week wachten; vervangen in maanden; zorg- en strafrechtelijke gegevens over personen."},"vei-anpr":{"naam":"Kentekenherkenning (ANPR)","groep":"Veiligheid en handhaving","stap0":"kern","formeel":false,"b":2,"vervangtijd_band":2,"d":3,"verzwaring":true,"onderbouwing":"Afgeleid uit de kalibratie: de dienst kan een week tot een maand zonder, is binnen 3 maanden te vervangen, bevat zware gegevens zoals BSN in bulk of bijzondere persoonsgegevens en valt onder de ondergrens voor gevoelige systemen."},"vei-brandweer":{"naam":"Brandweermaterieel en -systemen","groep":"Veiligheid en handhaving","stap0":"kern","formeel":false,"b":4,"vervangtijd_band":3,"d":2,"verzwaring":true,"onderbouwing":"Brandweermaterieel moet binnen een dag werken; vervangen duurt maanden tot een jaar; veiligheid en openbare orde."},"vei-evenementen":{"naam":"Evenementen- en horecavergunningen met toezicht","groep":"Veiligheid en handhaving","stap0":"ondersteunend","formeel":false,"b":2,"vervangtijd_band":1,"d":2,"verzwaring":false,"onderbouwing":"Vergunningen kunnen wachten; een andere partij is snel gevonden; namen en adressen van organisatoren."},"rijk-pdirekt":{"naam":"HR- en salarisdienstverlening Rijk","groep":"Rijk-specifiek","stap0":"kern","formeel":false,"b":3,"vervangtijd_band":3,"d":3,"verzwaring":false,"onderbouwing":"Afgeleid uit de kalibratie: de dienst kan hooguit een week zonder, is in maximaal een jaar te vervangen, bevat zware gegevens zoals BSN in bulk of bijzondere persoonsgegevens."},"rijk-reisdocumenten":{"naam":"Productie en uitgifte van reisdocumenten","groep":"Rijk-specifiek","stap0":"kern","formeel":false,"b":3,"vervangtijd_band":4,"d":3,"verzwaring":true,"onderbouwing":"Afgeleid uit de kalibratie: de dienst kan hooguit een week zonder, is pas na meer dan een jaar te vervangen, bevat zware gegevens zoals BSN in bulk of bijzondere persoonsgegevens en valt onder de ondergrens voor gevoelige systemen."},"rijk-defensie":{"naam":"Defensie-ICT en operationele systemen","groep":"Rijk-specifiek","stap0":"kritiek","formeel":true,"b":5,"vervangtijd_band":4,"d":4,"verzwaring":true,"onderbouwing":"Afgeleid uit de kalibratie: de dienst kan hooguit een paar uur zonder, is pas na meer dan een jaar te vervangen, bevat gegevens waarmee levens of de staat in gevaar komen en valt onder de ondergrens voor gevoelige systemen."},"rijk-gerubriceerd":{"naam":"Gerubriceerde informatieverwerking (VIR-BI)","groep":"Rijk-specifiek","stap0":"kern","formeel":false,"b":3,"vervangtijd_band":4,"d":4,"verzwaring":false,"onderbouwing":"Afgeleid uit de kalibratie: de dienst kan hooguit een week zonder, is pas na meer dan een jaar te vervangen, bevat gegevens waarmee levens of de staat in gevaar komen."},"rijk-justitie":{"naam":"Justitieketen-ICT (OM, DJI, reclassering)","groep":"Rijk-specifiek","stap0":"kern","formeel":false,"b":4,"vervangtijd_band":3,"d":3,"verzwaring":true,"onderbouwing":"Afgeleid uit de kalibratie: de dienst kan hooguit een dag zonder, is in maximaal een jaar te vervangen, bevat zware gegevens zoals BSN in bulk of bijzondere persoonsgegevens en valt onder de ondergrens voor gevoelige systemen."},"rijk-belasting":{"naam":"Belastingdienst, toeslagen en fraudesignalering","groep":"Rijk-specifiek","stap0":"kern","formeel":false,"b":4,"vervangtijd_band":4,"d":3,"verzwaring":false,"onderbouwing":"Afgeleid uit de kalibratie: de dienst kan hooguit een dag zonder, is pas na meer dan een jaar te vervangen, bevat zware gegevens zoals BSN in bulk of bijzondere persoonsgegevens."},"rijk-uitkeringen":{"naam":"Uitkeringsuitvoering (UWV, SVB)","groep":"Rijk-specifiek","stap0":"kern","formeel":false,"b":4,"vervangtijd_band":4,"d":3,"verzwaring":false,"onderbouwing":"Afgeleid uit de kalibratie: de dienst kan hooguit een dag zonder, is pas na meer dan een jaar te vervangen, bevat zware gegevens zoals BSN in bulk of bijzondere persoonsgegevens."},"rijk-logius":{"naam":"Digitale identiteit en overheidsvoorzieningen (DigiD, eHerkenning)","groep":"Rijk-specifiek","stap0":"kritiek","formeel":true,"b":5,"vervangtijd_band":3,"d":3,"verzwaring":false,"onderbouwing":"Afgeleid uit de kalibratie: de dienst kan hooguit een paar uur zonder, is in maximaal een jaar te vervangen, bevat zware gegevens zoals BSN in bulk of bijzondere persoonsgegevens."},"rijk-douane":{"naam":"Douane en goederenstromen","groep":"Rijk-specifiek","stap0":"kern","formeel":false,"b":4,"vervangtijd_band":3,"d":2,"verzwaring":false,"onderbouwing":"Afgeleid uit de kalibratie: de dienst kan hooguit een dag zonder, is in maximaal een jaar te vervangen, bevat gewone persoonsgegevens of interne gegevens."},"rijk-vreemdelingen":{"naam":"Vreemdelingen- en asielketen (IND, COA)","groep":"Rijk-specifiek","stap0":"kern","formeel":false,"b":3,"vervangtijd_band":3,"d":3,"verzwaring":false,"onderbouwing":"Afgeleid uit de kalibratie: de dienst kan hooguit een week zonder, is in maximaal een jaar te vervangen, bevat zware gegevens zoals BSN in bulk of bijzondere persoonsgegevens."},"rijk-statistiek":{"naam":"Statistiek en onderzoeksdata (CBS, WODC)","groep":"Rijk-specifiek","stap0":"ondersteunend","formeel":false,"b":2,"vervangtijd_band":1,"d":3,"verzwaring":false,"onderbouwing":"Afgeleid uit de kalibratie: de dienst kan een week tot een maand zonder, is binnen 2 weken te vervangen, bevat zware gegevens zoals BSN in bulk of bijzondere persoonsgegevens."},"rijk-subsidies":{"naam":"Subsidie-uitvoering Rijk (RVO)","groep":"Rijk-specifiek","stap0":"kern","formeel":false,"b":2,"vervangtijd_band":2,"d":2,"verzwaring":false,"onderbouwing":"Afgeleid uit de kalibratie: de dienst kan een week tot een maand zonder, is binnen 3 maanden te vervangen, bevat gewone persoonsgegevens of interne gegevens."},"rijk-diplomatie":{"naam":"Diplomatiek berichtenverkeer","groep":"Rijk-specifiek","stap0":"kern","formeel":false,"b":4,"vervangtijd_band":4,"d":4,"verzwaring":false,"onderbouwing":"Afgeleid uit de kalibratie: de dienst kan hooguit een dag zonder, is pas na meer dan een jaar te vervangen, bevat gegevens waarmee levens of de staat in gevaar komen."},"rijk-inlichtingen":{"naam":"Inlichtingen- en veiligheidsdiensten","groep":"Rijk-specifiek","stap0":"kritiek","formeel":true,"b":5,"vervangtijd_band":4,"d":4,"verzwaring":true,"onderbouwing":"Afgeleid uit de kalibratie: de dienst kan hooguit een paar uur zonder, is pas na meer dan een jaar te vervangen, bevat gegevens waarmee levens of de staat in gevaar komen en valt onder de ondergrens voor gevoelige systemen."},"rijk-rws-ot":{"naam":"Operationele technologie waterstaat (sluizen, kunstwerken)","groep":"Rijk-specifiek","stap0":"kritiek","formeel":true,"b":5,"vervangtijd_band":4,"d":3,"verzwaring":false,"onderbouwing":"Afgeleid uit de kalibratie: de dienst kan hooguit een paar uur zonder, is pas na meer dan een jaar te vervangen, bevat gegevens waarmee iemand de dienst kan verstoren of onveilig kan maken."},"rijk-kamerstukken":{"naam":"Informatievoorziening Kamerstukken en Ministerraad","groep":"Rijk-specifiek","stap0":"kern","formeel":false,"b":3,"vervangtijd_band":2,"d":3,"verzwaring":false,"onderbouwing":"Afgeleid uit de kalibratie: de dienst kan hooguit een week zonder, is binnen 3 maanden te vervangen, bevat zware gegevens zoals BSN in bulk of bijzondere persoonsgegevens."},"rijk-rijksmail":{"naam":"Rijksbrede e-mail en kantoorautomatisering","groep":"Rijk-specifiek","stap0":"kern","formeel":false,"b":4,"vervangtijd_band":3,"d":3,"verzwaring":false,"onderbouwing":"Afgeleid uit de kalibratie: de dienst kan hooguit een dag zonder, is in maximaal een jaar te vervangen, bevat zware gegevens zoals BSN in bulk of bijzondere persoonsgegevens."},"rijk-onderwijs":{"naam":"Studiefinanciering en onderwijsregistratie (DUO)","groep":"Rijk-specifiek","stap0":"kern","formeel":false,"b":3,"vervangtijd_band":3,"d":3,"verzwaring":false,"onderbouwing":"Afgeleid uit de kalibratie: de dienst kan hooguit een week zonder, is in maximaal een jaar te vervangen, bevat zware gegevens zoals BSN in bulk of bijzondere persoonsgegevens."},"prov-ov":{"naam":"Concessie openbaar vervoer","groep":"Provincie en waterschap","stap0":"ondersteunend","formeel":false,"b":2,"vervangtijd_band":3,"d":1,"verzwaring":false,"onderbouwing":"Dienstregelingen zijn openbaar; een andere vervoerder vraagt een aanbesteding, maar de provincie zelf is niet afhankelijk van het systeem."},"prov-wegen":{"naam":"Provinciale wegen en kunstwerken","groep":"Provincie en waterschap","stap0":"ondersteunend","formeel":false,"b":2,"vervangtijd_band":2,"d":1,"verzwaring":false,"onderbouwing":"Onderhoud kan even wachten; vervangen in maanden; vooral openbare gegevens."},"prov-natuur":{"naam":"Natuurbeheer en stikstofmaatregelen","groep":"Provincie en waterschap","stap0":"ondersteunend","formeel":false,"b":1,"vervangtijd_band":1,"d":2,"verzwaring":false,"onderbouwing":"Maatregelen kunnen wachten; een ander bureau is snel gevonden; gegevens van subsidieaanvragers."},"prov-subsidies":{"naam":"Subsidieverlening en -beheer","groep":"Provincie en waterschap","stap0":"ondersteunend","formeel":false,"b":2,"vervangtijd_band":2,"d":2,"verzwaring":false,"onderbouwing":"Uitbetaling kan even wachten; vervangen in maanden; gegevens van aanvragers."},"prov-omgeving":{"naam":"Omgevingsdienst en vergunningverlening","groep":"Provincie en waterschap","stap0":"kern","formeel":false,"b":3,"vervangtijd_band":3,"d":2,"verzwaring":false,"onderbouwing":"Vergunningen kunnen een week wachten; vervangen tot een jaar; gewone persoonsgegevens van aanvragers."},"prov-gis":{"naam":"Geo-informatie en ruimtelijke data provincie","groep":"Provincie en waterschap","stap0":"ondersteunend","formeel":false,"b":2,"vervangtijd_band":1,"d":1,"verzwaring":false,"onderbouwing":"Afgeleid uit de kalibratie: de dienst kan een week tot een maand zonder, is binnen 2 weken te vervangen, bevat vooral openbare gegevens."},"ws-keringen":{"naam":"Waterkeringen en dijkversterking","groep":"Provincie en waterschap","stap0":"kern","formeel":false,"b":3,"vervangtijd_band":3,"d":3,"verzwaring":true,"onderbouwing":"Dijkwerk kan niet lang stilliggen; vervangen tot een jaar; gegevens over kwetsbare plekken van de waterveiligheid."},"ws-zuivering":{"naam":"Afvalwaterzuivering (RWZI) en procesautomatisering","groep":"Provincie en waterschap","stap0":"kern","formeel":false,"b":4,"vervangtijd_band":4,"d":3,"verzwaring":true,"onderbouwing":"Afvalwater moet gezuiverd blijven worden; de installatie is pas na ruim een jaar te vervangen; de besturing kan misbruikt worden."},"ws-scada":{"naam":"SCADA en telemetrie waterbeheer","groep":"Provincie en waterschap","stap0":"kritiek","formeel":true,"b":5,"vervangtijd_band":4,"d":3,"verzwaring":false,"onderbouwing":"Besturing van gemalen en keringen hoort bij het vitale proces keren en beheren waterkwantiteit (NCTV): hooguit een paar uur zonder. Pas na meer dan een jaar te vervangen. Bevat gegevens waarmee iemand de dienst kan verstoren of onveilig kan maken."},"ws-belasting":{"naam":"Waterschapsbelastingen en heffing","groep":"Provincie en waterschap","stap0":"kern","formeel":false,"b":3,"vervangtijd_band":2,"d":3,"verzwaring":false,"onderbouwing":"Aanslagen kunnen een week wachten; vervangen in maanden; BSN, inkomen, schulden en aanslagen van alle huishoudens."},"ws-peilbeheer":{"naam":"Peilbeheer en sensoren","groep":"Provincie en waterschap","stap0":"kern","formeel":false,"b":4,"vervangtijd_band":3,"d":2,"verzwaring":false,"onderbouwing":"Wateroverlast of droogte vraagt binnen een dag een oplossing; vervangen duurt maanden; sensorgegevens en locaties."}},"gegevenssoorten":[{"id":"openbaar","naam":"Alleen openbare gegevens","voorbeeld":"open data, kaarten, gepubliceerde besluiten","d":1,"regels":["D-OPENBAAR"],"trefwoorden":["open data","openbare gegevens","openbare stukken","openbare informatie","gepubliceerd","kaartlaag","kaartlagen"]},{"id":"wettelijk","naam":"Interne of vertrouwelijke bedrijfsinformatie","voorbeeld":"offertes en tarieven in een aanbesteding, interne stukken die bij wet of afspraak geheim blijven","d":2,"regels":["D-V6"],"trefwoorden":["bedrijfsvertrouwelijk*","bedrijfsgevoelig*","concurrentiegevoelig*"]},{"id":"persoonsgegevens","naam":"Gegevens over mensen","voorbeeld":"namen, adressen, e-mail, dossiers van inwoners of medewerkers","d":2,"regels":["D-V5"],"trefwoorden":["inwoner","inwoners","burger","burgers","klant","klanten","client","clienten","leerling","leerlingen","medewerker","medewerkers","personeel","persoonsgegevens","naam","namen","adres","adressen","email","e-mail","dossier","dossiers","aanvrager","aanvragers"]},{"id":"identificatienummer","naam":"BSN of een ander persoonsnummer","voorbeeld":"burgerservicenummer, BRP, DigiD","d":3,"regels":["D-BSN"],"trefwoorden":["bsn","burgerservicenummer","brp","basisregistratie personen","digid","persoonsnummer","v-nummer"]},{"id":"financieel","naam":"Financiële gegevens van mensen","voorbeeld":"inkomen, salaris, schulden, bankrekeningnummers, vermogen","d":3,"regels":["D-FIN"],"trefwoorden":["inkomen","inkomens","inkomensgegevens","salaris*","loonstrook","loonstroken","vermogenstoets","bankrekening*","iban","rekeningnummer*"]},{"id":"inloggegevens","naam":"Inloggegevens en sleutels","voorbeeld":"wachtwoorden, tokens, certificaten, versleutelingssleutels","d":3,"regels":["D-FIN"],"trefwoorden":["inloggegevens","wachtwoord*","api-sleutel","api-sleutels","privesleutel*","versleutelingssleutel*"]},{"id":"bestuurlijk_geheim","naam":"Vertrouwelijke bestuurlijke informatie","voorbeeld":"geheime grondaankoop, stukken waarop de raad geheimhouding heeft gelegd","d":3,"regels":["D-V1","D-V2","D-V7"],"trefwoorden":["geheimhouding","grondaankoop","grondaankopen","collegegeheim","bestuursgeheim","onderhandelingspositie"]},{"id":"beveiligingsinformatie","naam":"Informatie waarmee de dienst te verstoren is","voorbeeld":"pentestrapport, netwerkconfiguratie, bouwtekening van een gevoelig gebouw, besturing van gemalen","d":3,"regels":["D-V4"],"trefwoorden":["pentest*","penetratietest*","kwetsbaarhe*","netwerktekening*","configuratiebestand*","scada","beveiligingsplan*"]},{"id":"bijzonder","naam":"Gevoelige gegevens over mensen","voorbeeld":"gezondheid, jeugdzorg, strafrecht, geloof, vingerafdrukken","d":3,"regels":["D-BIJZONDER"],"trefwoorden":["gezondheid","medisch*","zorg*","jeugd*","ggd","patient*","strafrecht*","strafbla*","politie","justitie*","schuld*","religie","geloof","etnisch*","biometri*","vingerafdruk*","wmo"]},{"id":"levensgevaar","naam":"Gegevens waardoor iemand in gevaar kan komen","voorbeeld":"afgeschermde adressen, getuigen, meldingen van huiselijk geweld","d":4,"regels":["D-V3"],"trefwoorden":["afgeschermd*","geheim adres","getuigen*","veilig thuis","huiselijk geweld","kindermishandeling","bedreigd*"]},{"id":"staatsgeheim","naam":"Staatsgeheim of gerubriceerd","voorbeeld":"stukken met een rubricering","d":4,"regels":["D-STAATSGEHEIM"],"trefwoorden":["staatsgeheim*","gerubriceerd*","rubricering","stg geheim","zeer geheim"]}],"eisen":[{"id":"begrippen","soort":"artikel","hoofdstuk":"Algemeen","titel":"Begrippen","niveaus":[0,1,2,3,4],"tendersoorten":null,"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["In deze overeenkomst en de bijlagen hebben de volgende woorden met een hoofdletter de betekenis van dit artikel. Dit artikel gaat voor op elke andere tekst.","Leverancier: de wederpartij van {{opdrachtgever}}. Bij elke verplichting of verklaring over Gegevens, Sleutels, Toegang, Locatie, Zeggenschap, Buitenlands Bevel, Personeel of exit omvat Leverancier ook elke Groepsmaatschappij, de uiteindelijke moedermaatschappij en elke Onderaannemer. Leverancier staat voor hen in als voor eigen handelen.","Gegevens: alle gegevens van of over {{opdrachtgever}}, haar gebruikers en betrokkenen die Leverancier verkrijgt, opslaat of verwerkt, of die uit de dienst voortkomen, in welke vorm ook. Daaronder vallen inhoud, persoonsgegevens, metagegevens, logbestanden, telemetrie, diagnose- en crashgegevens, configuraties, ondersteuningsgegevens, supportdumps, back-ups, kopieën, afgeleide, gepseudonimiseerde, geanonimiseerde en geaggregeerde gegevens, prompts en uitvoer van AI en Sleutels. Bijlage A geeft voorbeelden en beperkt dit begrip niet.","Verwerking: elke bewerking van Gegevens, zoals opslaan, inzien, raadplegen, ontsleutelen, kopiëren, doorsturen, beschikbaar stellen en Toegang verlenen of hebben.","Toegang: elke mogelijkheid om Gegevens, Sleutels, systemen of de dienst te lezen, waar te nemen, te kopiëren, af te leiden, te wijzigen, te verwijderen, te blokkeren of te besturen. Het maakt niet uit of die mogelijkheid technisch, organisatorisch of juridisch is, op afstand of ter plaatse, tijdelijk of blijvend, via support, beheer, monitoring, back-ups, updates of een Groepsmaatschappij, en of ze wordt gebruikt. Toegang wordt beoordeeld naar de mogelijkheid en niet naar de bedoeling.","Goedgekeurde Toegang: Toegang die {{opdrachtgever}} zelf vooraf per gebeurtenis heeft verleend, die {{opdrachtgever}} op elk moment kan intrekken, die technisch zo is afgedwongen dat Leverancier de intrekking niet kan overrulen en die volledig is gelogd in het logboek van {{opdrachtgever}}.","Sleutels: alle cryptografische sleutels, wachtwoorden, tokens, certificaten, seeds, geheimen en herstelmiddelen waarmee Gegevens leesbaar kunnen worden gemaakt, met elke kopie, back-up, afgeleide sleutel, sleutelomhulling en herstelkopie. Ook de hardware, software en beheeromgeving (HSM, KMS) die ze maken, bewaren of gebruiken.","Locatie: (a) de plaats van de apparatuur waarop Gegevens staan of worden verwerkt, (b) de plaats van waaruit Toegang plaatsvindt of mogelijk is en (c) de staat waarvan het recht geldt voor de rechtspersoon of persoon die Toegang heeft.","Europese Unie: de lidstaten van de Europese Unie. IJsland, Liechtenstein en Noorwegen horen daar niet bij. Waar dit contract Europese Economische Ruimte (EER) zegt, horen zij er wel bij.","Zeggenschap: de bevoegdheid of feitelijke mogelijkheid om, rechtstreeks of middellijk, alleen of samen met anderen, het beleid, de instructies, de technologie of de Gegevens van een onderneming of de werking van de dienst te bepalen of te blokkeren. Dat is in elk geval zo bij (a) [INVULLEN: percentage, voorstel 10] procent of meer van de stemrechten of het kapitaal, (b) de bevoegdheid bestuurders of toezichthouders te benoemen of te ontslaan, (c) een vetorecht, (d) opties, converteerbare leningen, stemovereenkomsten of nominee-constructies waarmee dat percentage bereikbaar is, (e) bevoegdheden uit een aandeelhouders-, management-, licentie-, financierings- of dienstverleningsovereenkomst en (f) gezamenlijk optreden van personen die elk minder houden. Zeggenschap bestaat ook als uitoefening nog een handeling of medewerking van een ander vergt.","Groepsmaatschappij: elke onderneming die rechtstreeks of middellijk Zeggenschap heeft over Leverancier, waarover Leverancier Zeggenschap heeft, of die met Leverancier onder gemeenschappelijke Zeggenschap staat. Daaronder valt elke moedermaatschappij tot en met de uiteindelijke zeggenschapshebber (natuurlijke persoon, beursgenoteerde onderneming of staat), elke zustermaatschappij en elke joint venture. Een tussenholding in de Europese Unie is nooit de uiteindelijke zeggenschapshebber.","Onderaannemer: elke derde of Groepsmaatschappij, in welke schakel van de keten ook, die voor de dienst prestaties verricht of middelen levert, of Toegang heeft. Daaronder vallen verwerkers, subverwerkers en leveranciers van software, firmware, hardware, licenties, hosting, beheer, beveiliging, support, monitoring, sleutelbeheer en AI, en de onderaannemers van die partijen.","Personeel: alle personen die voor Leverancier of een Onderaannemer werken, ook uitzendkrachten, zelfstandigen, gedetacheerden en medewerkers van een Groepsmaatschappij.","Buitenlands Bevel: elk bevel, verzoek, dagvaarding, directive, national security letter, bewaarverzoek, geheimhoudingsbevel of andere maatregel van een overheid, rechter of toezichthouder buiten de Europese Unie, of van een internationaal regime waarin de Europese Unie niet is vertegenwoordigd. Het strekt tot Toegang tot of kopie, ontsleuteling of bewaring van Gegevens, technische bijstand, onderschepping, of wijziging, onderbreking of beëindiging van de dienst. Het maakt niet uit tot wie het is gericht, ook niet of het is gericht aan een Groepsmaatschappij of Onderaannemer.","Kritieke Afhankelijkheid: elk onderdeel (hardware, software, firmware, licentie, dienst, persoon, cloudregio, netwerkverbinding, update- of validatiekanaal) zonder welk de dienst niet binnen [INVULLEN: aantal] uur kan worden geleverd, hersteld of voortgezet, of dat Toegang mogelijk maakt. Elke afhankelijkheid telt, niet alleen een kritieke.","Opschortingsmiddel: elk technisch, contractueel of juridisch middel waarmee iemand anders dan {{opdrachtgever}} de dienst, haar Toegang tot Gegevens of het gebruik van software, licenties of updates kan beëindigen, beperken, vertragen of verslechteren. Daaronder licentieservers, tijdgebonden sleutels, accountblokkades, throttling, feature flags en het inhouden van updates, certificaten of tokens.","Onafhankelijke Auditor: een in de Europese Unie gevestigde, geaccrediteerde auditorganisatie zonder Zeggenschap of financiële band met Leverancier of Onderaannemers, die {{opdrachtgever}} heeft aangewezen en die op kosten van Leverancier in opdracht van {{opdrachtgever}} werkt.","Wettelijk: voortvloeiend uit het recht van de Europese Unie of het Nederlandse recht, en uitsluitend dat. Een verplichting naar het recht van een staat buiten de Europese Unie is nooit wettelijk in deze overeenkomst.","Tekortkoming: elke niet, niet tijdige of niet behoorlijke nakoming van een verplichting uit deze overeenkomst, ook als een verklaring onjuist of onvolledig blijkt. Dat Leverancier de onjuistheid niet kende, doet daar niet aan af."],"reden":"Zonder definities is te veel rekbaar: waar Gegevens, Toegang en Leverancier ophouden, begint de maas. Dit artikel maakt ze zo breed dat de rest van het contract ze niet meer kan ontlopen.","bron":"AVG art. 48 (Buitenlands Bevel)","afvalreden_niveau":"Valt niet af op niveau: geldt vanaf niveau 0, dus bij elk niveau.","afvalreden_tender":null,"vorm":"contract","letop":"geen","herkomst_intern":"redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md); contracten-A M1; contracten-B D0; eisen.md N-3 en definitieblok; formule-leverancier-loopholes A.1"},{"id":"antiomzeiling","soort":"artikel","hoofdstuk":"Algemeen","titel":"Geen omzeiling","niveaus":[0,1,2,3,4],"tendersoorten":null,"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["Leverancier kiest, behoudt of laat geen rechtshandeling, structuur, constructie, overeenkomst, volgorde van handelingen of onderdeel van de dienst toe, en laat evenmin iets na, waarvan het doel of het gevolg is dat iemand anders dan {{opdrachtgever}} Zeggenschap of Toegang krijgt die in deze overeenkomst niet is toegestaan, of dat een eis minder werkt.","Een constructie die letterlijk aan een eis voldoet maar in strijd is met lid 1, geldt als niet voldoend aan die eis. De inhoud gaat boven de vorm. Elke eis wordt uitgelegd naar zijn strekking: uitsluitend {{opdrachtgever}} heeft zeggenschap en Toegang. 'Daaronder begrepen' is een voorbeeld en nooit een volledige opsomming.","Opdrachten, contracten, percelen, afroepen en onderdelen van de dienst die inhoudelijk bij elkaar horen, tellen samen voor de toepassing van deze overeenkomst en van het niveau, ook als ze zijn gesplitst over meerdere overeenkomsten, Groepsmaatschappijen of looptijden.","Wie zich op een uitzondering beroept, moet die bewijzen. Bij twijfel, onduidelijkheid of ontbrekend bewijs geldt de eis als niet voldaan.","Is een deel van een eis nietig of niet afdwingbaar, dan blijft de rest staan. Partijen vervangen het onwerkzame deel door een bepaling die zo dicht mogelijk bij lid 2 komt.","Schending van dit artikel is een Tekortkoming."],"reden":"Elke eis kan met een constructie worden omzeild die de letter volgt en de strekking negeert. Deze algemene bepaling laat de strekking leidend zijn en legt de bewijslast bij Leverancier.","bron":"","afvalreden_niveau":"Valt niet af op niveau: geldt vanaf niveau 0, dus bij elk niveau.","afvalreden_tender":null,"vorm":"contract","letop":"geen","herkomst_intern":"redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md); formule-leverancier-loopholes AB-1; contracten-A M10 (bewijslast); eisen.md N-15"},{"id":"voorwerp","soort":"artikel","hoofdstuk":"Algemeen","titel":"Voorwerp van de overeenkomst","niveaus":[0,1,2,3,4],"tendersoorten":null,"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["Leverancier levert aan {{opdrachtgever}} de dienst {{aankoop}}, zoals beschreven in het Programma van Eisen en de Inschrijving.","Deze overeenkomst, met alle eisen van niveau {{niveau}} ({{niveaunaam}}), geldt voor alle Gegevens, ook als ze niet in bijlage A staan. Bijlage A is een niet-uitputtende indeling. Bij twijfel of iets onder Gegevens valt, beslist dat ten gunste van {{opdrachtgever}}.","Stelt {{opdrachtgever}} vast dat Gegevens op een hoger niveau horen, dan treden Partijen binnen 30 dagen in overleg. Leverancier voldoet binnen [INVULLEN: aantal] maanden aan de eisen van dat niveau. De vergoeding stijgt daardoor niet, behalve voor aantoonbaar noodzakelijke extra kosten die vooraf schriftelijk zijn overeengekomen. Kan Leverancier niet voldoen, dan mag {{opdrachtgever}} kosteloos opzeggen en geldt artikel 'Overdracht van gegevens'.","Leverancier kan zich er niet op beroepen dat hij de classificatie van Gegevens niet kende, als die bij het sluiten in bijlage A staat of aan hem is meegedeeld.","Wijzigingen van deze overeenkomst, ook van het niveau, de Onderaannemers of de prijs, worden schriftelijk overeengekomen en alleen toegepast voor zover het aanbestedingsrecht dat toestaat. Eisen die niet in de aanbestedingsstukken stonden, gelden alleen als {{opdrachtgever}} ze daarin heeft aangekondigd of het een toegestane wijziging is."],"reden":"Elk contract begint met wat er geleverd wordt. Het tweede lid koppelt het contract aan alle Gegevens in plaats van aan een lijst, zodat logs, telemetrie en afgeleide gegevens er niet buiten vallen. Leden 3 en 4 regelen een latere hogere classificatie.","bron":"Den Haag conceptovereenkomst e-depot art. 2; Aanbestedingswet 2012 art. 1.10","afvalreden_niveau":"Valt niet af op niveau: geldt vanaf niveau 0, dus bij elk niveau.","afvalreden_tender":null,"vorm":"contract","letop":"geen","herkomst_intern":"redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M19 en M36, contracten-B 1)"},{"id":"rangorde","soort":"artikel","hoofdstuk":"Algemeen","titel":"Rangorde van documenten","niveaus":[0,1,2,3,4],"tendersoorten":null,"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["Bij tegenstrijdigheid geldt deze volgorde: (1) deze overeenkomst zonder bijlagen, (2) de bijlagen A, B, D, E en F in die volgorde, (3) de Nota(s) van Inlichtingen, (4) de Aanbestedingsleidraad met het Programma van Eisen, (5) de Inschrijving voor zover daarin een verplichting, verklaring of toezegging staat waarop Leverancier punten of een gunningsvoordeel heeft gekregen, (6) bijlage C en het Dossier Afspraken en Procedures, (7) de algemene voorwaarden uit artikel 'Toepasselijke voorwaarden', (8) de rest van de Inschrijving.","Bijlage B (de verwerkersovereenkomst) gaat voor deze overeenkomst uitsluitend voor zover zij de betrokkenen en {{opdrachtgever}} meer bescherming biedt. Voor de verwerking van persoonsgegevens geldt in elk geval de bepaling die het meest beschermt. Bij twijfel of een bepaling persoonsgegevens betreft, geldt ze als zodanig.","Online-, product-, licentie-, SLA-, support- en klikvoorwaarden van Leverancier, een Groepsmaatschappij of een Onderaannemer zijn nooit van toepassing, ook niet als {{opdrachtgever}} of haar gebruikers ze aanklikken of de dienst gebruiken. Een bepaling in die stukken of in de Inschrijving die minder bescherming biedt dan deze overeenkomst, is niet van toepassing. Een bepaling die meer bescherming biedt, blijft Leverancier binden.","Een bepaling over Locatie, Toegang, Sleutels, Zeggenschap, Buitenlands Bevel of exit gaat bij tegenstrijdigheid altijd voor, ongeacht het document en ongeacht de plaats in de volgorde. Geldt er meer dan een niveau, dan geldt het hoogste.","Een afwijking in bijlage B of een ander stuk van lid 3 of lid 4 is nietig."],"reden":"Zonder rangorde is onduidelijk welke tekst wint. De opzet van Haagse en Hilversumse stukken laat gaten: de Inschrijving staat te laag, een eigen verwerkersovereenkomst van de leverancier kan winnen en online voorwaarden worden niet genoemd. Deze tekst dicht die gaten.","bron":"Den Haag conceptovereenkomst e-depot art. 2.5; Aanbestedingsleidraad ESB (Hilversum), eis 52","afvalreden_niveau":"Valt niet af op niveau: geldt vanaf niveau 0, dus bij elk niveau.","afvalreden_tender":null,"vorm":"contract","letop":"geen","herkomst_intern":"redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M9, contracten-B 12)"},{"id":"duur","soort":"artikel","hoofdstuk":"Algemeen","titel":"Duur","niveaus":[0,1,2,3,4],"tendersoorten":null,"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["De overeenkomst gaat in op [INVULLEN: ingangsdatum] en duurt [INVULLEN: aantal jaren].","{{opdrachtgever}} kan de overeenkomst [INVULLEN: aantal] keer verlengen met [INVULLEN: aantal maanden] maanden. Leverancier kan de overeenkomst niet verlengen, niet stilzwijgend en niet anderszins.","Wijzigt het recht of de uitleg ervan (zoals een besluit van de Europese Commissie, een uitspraak van het Hof van Justitie of wetgeving van een staat buiten de Europese Unie) zo dat naleving van de soevereiniteitsartikelen in gevaar komt, dan meldt Leverancier dat binnen 10 werkdagen met een voorstel. {{opdrachtgever}} mag dan binnen 6 maanden kosteloos opzeggen of aanpassing eisen. Komen Partijen er niet uit, dan geldt artikel 'Overdracht van gegevens' zonder opzegtermijn."],"reden":"Een vaste looptijd met verlengopties is gebruikelijk. Zonder lid 3 kan een wijziging in recht na gunning de opdrachtgever vastzetten. Lid 2 voorkomt dat de leverancier de duur eenzijdig verlengt.","bron":"Aanbestedingsleidraad ESB (Hilversum), par. 1.4; Den Haag conceptovereenkomst e-depot art. 3","afvalreden_niveau":"Valt niet af op niveau: geldt vanaf niveau 0, dus bij elk niveau.","afvalreden_tender":null,"vorm":"contract","letop":"geen","herkomst_intern":"redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M31)"},{"id":"voorwaarden","soort":"artikel","hoofdstuk":"Algemeen","titel":"Toepasselijke voorwaarden","niveaus":[0,1,2,3,4],"tendersoorten":null,"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["Op deze overeenkomst zijn van toepassing: [INVULLEN: GIBIT (gemeenten, versie noemen) of ARBIT-2022 (Rijk), met de versie].","Algemene, online-, product-, licentie- en klikvoorwaarden van Leverancier, een Groepsmaatschappij of een Onderaannemer zijn niet van toepassing.","Op deze overeenkomst en alle geschillen daaruit, ook buiten het contract om, is uitsluitend Nederlands recht van toepassing. Het Weens Koopverdrag is niet van toepassing. Geschillen gaan uitsluitend naar de rechtbank [INVULLEN: arrondissement]. {{opdrachtgever}} mag daarnaast een voorziening in kort geding vragen aan elke bevoegde rechter in de Europese Unie.","Leverancier wijzigt de dienst, functies, voorwaarden, prijzen, Locaties en Onderaannemers niet eenzijdig, ook niet via een update, een nieuwe versie van voorwaarden of een mededeling op een website. Een wijziging werkt alleen na voorafgaande schriftelijke instemming van {{opdrachtgever}}.","Leverancier doet afstand van elk beroep op overmacht, onmogelijkheid of onvoorziene omstandigheden die voortvloeit uit een Buitenlands Bevel of uit recht van een staat buiten de Europese Unie. Dat risico is van Leverancier."],"reden":"Gemeenten verwijzen naar GIBIT, het Rijk naar ARBIT. De overeenkomst blijft daardoor kort. De leden 2, 4 en 5 sluiten de wegen af waarlangs voorwaarden van de leverancier of een buitenlands bevel het contract alsnog kunnen uithollen.","bron":"Aanbestedingsleidraad ESB (Hilversum), par. 2.7.7; Den Haag conceptovereenkomst e-depot art. 21; ARBIT-2022 (alleen op naam)","afvalreden_niveau":"Valt niet af op niveau: geldt vanaf niveau 0, dus bij elk niveau.","afvalreden_tender":null,"vorm":"contract","letop":"geen","herkomst_intern":"redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M22, contracten-B 11, eisen.md N-6 en N-11)"},{"id":"geen-persoonsgegevens","soort":"artikel","hoofdstuk":"Gegevens","titel":"Geen persoonsgegevens","niveaus":[0],"tendersoorten":null,"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["Leverancier verwerkt onder deze overeenkomst alleen openbare gegevens. Persoonsgegevens verwerkt hij uitsluitend voor zover strikt nodig voor accountbeheer, authenticatie en beveiliging van gebruikers. Voor die gegevens sluiten Partijen de verwerkersovereenkomst uit bijlage B.","Blijkt dat andere persoonsgegevens of vertrouwelijke gegevens worden verwerkt, dan meldt Leverancier dit onmiddellijk. Hij stopt die verwerking zodra {{opdrachtgever}} dat vraagt, zonder dat {{opdrachtgever}} daarvoor kosten of boete verschuldigd is. Partijen treden in overleg over een hoger niveau. Zolang het overleg duurt, geldt niveau 1 als minimumniveau.","Leverancier is aansprakelijk voor schade door eigen gebruik van Gegevens voor andere doelen dan de dienst."],"reden":"SEAL-0 betekent volledige controle door niet-EU-partijen. Dat is alleen te verantwoorden voor gegevens die toch al openbaar zijn. In de praktijk bevat elke dienst accountgegevens en logs; daarom regelt lid 1 die uitdrukkelijk.","bron":"EU Cloud Sovereignty Framework, definitie SEAL-0","afvalreden_niveau":"Valt niet af op niveau: geldt vanaf niveau 0, dus bij elk niveau.","afvalreden_tender":"Alleen bij inkopen zonder persoonsgegevens; bij andere tendersoorten gelden de eisen van een hoger niveau.","vorm":"contract","letop":"geen","herkomst_intern":"redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M27)"},{"id":"verwerkersrelatie","soort":"artikel","hoofdstuk":"Gegevens","titel":"Verwerkersrelatie","niveaus":[1,2,3,4],"tendersoorten":null,"datasoorten":["persoonsgegevens","bijzonder"],"wettelijk":{"altijd":false,"voorwaarde":"verwerker","voorwaardetekst":"Alleen als de leverancier persoonsgegevens verwerkt in opdracht (verwerker in de zin van AVG art. 28)."},"ondergrens":"AVG art. 28 lid 3","tekst":["Leverancier is verwerker in de zin van de AVG voor alle verwerking van persoonsgegevens in verband met de dienst. Hij bepaalt nooit zelf doelen of middelen. Doet hij dat toch, dan is hij zelf verantwoordelijke en voor de gevolgen aansprakelijk. Dat is een Tekortkoming.","De verwerkersovereenkomst in bijlage B wordt voor het begin van de verwerking gesloten, volgens het model [INVULLEN: VNG of rijksmodel]. Zonder ondertekende verwerkersovereenkomst mag Leverancier geen persoonsgegevens verwerken.","Een algemene of vooraf gegeven toestemming voor subverwerkers in de verwerkersovereenkomst is nietig.","Bewijs: Leverancier overlegt de ondertekende verwerkersovereenkomst (bijlage B) vooraf en bij elke wijziging."],"reden":"Artikel 28 AVG verplicht een schriftelijke overeenkomst met elke verwerker. Leverancier kan zich niet achter een eigen rol als verantwoordelijke verschuilen en kan de verwerkersovereenkomst niet als vrijbrief gebruiken.","bron":"AVG art. 28 lid 3; Aanbestedingsleidraad ESB (Hilversum), eis 52 en par. 2.7.8; GIBIT 2025 art. 31","afvalreden_niveau":"Onder niveau 1 verwerkt de leverancier geen persoonsgegevens en is er geen verwerkersrelatie.","afvalreden_tender":null,"vorm":"contract","letop":"alleen-verwerker","herkomst_intern":"redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M28, contracten-B 15)"},{"id":"doelbinding","soort":"artikel","hoofdstuk":"Gegevens","titel":"Gebruik van gegevens","niveaus":[1,2,3,4],"tendersoorten":null,"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":"verwerker","voorwaardetekst":"Alleen als de leverancier persoonsgegevens verwerkt in opdracht (verwerker in de zin van AVG art. 28)."},"ondergrens":"AVG art. 28 lid 3 onder a","tekst":["Leverancier gebruikt de Gegevens uitsluitend voor de uitvoering van deze overeenkomst en volgens de schriftelijke instructies van {{opdrachtgever}}. Dit geldt ook voor Groepsmaatschappijen en Onderaannemers.","Het is verboden de Gegevens te gebruiken, te verkopen, te delen of te verwerken voor een eigen doel of het doel van een ander. Dat geldt ook voor telemetrie, metagegevens, logbestanden en afgeleide, geanonimiseerde, gepseudonimiseerde of geaggregeerde gegevens. Verboden zijn onder meer het trainen, afstemmen of testen van modellen (ook als embedding of feedback), productverbetering, beveiligingsonderzoek voor andere klanten, benchmarking, profilering en reclame.","Menselijke beoordeling van prompts, uitvoer of Gegevens door Personeel is alleen toegestaan na toestemming van {{opdrachtgever}} per geval.","Leverancier deelt geen kennis over de inhoud van de Gegevens met een Groepsmaatschappij of andere partij buiten de Europese Unie. Supporttickets en kennisbankartikelen bevatten geen herleidbare inhoud.","Alleen een verplichting uit Unierecht of lidstatelijk recht mag leiden tot afwijking. Leverancier meldt die verplichting dan vooraf, tenzij de wet dat verbiedt. Een verplichting uit het recht van een staat buiten de Europese Unie is nooit een grond voor afwijking.","Schending is een Tekortkoming.","Bewijs: Leverancier overlegt jaarlijks een verklaring van zijn bestuurder en een rapport van de Onafhankelijke Auditor dat de Gegevens alleen voor de opdracht zijn gebruikt, en laat {{opdrachtgever}} het logboek van het gebruik inzien."],"reden":"Lid 1 volgt de AVG en de Hilversumse eis. De overige leden sluiten het gebruik van telemetrie, afgeleide gegevens, AI-training en menselijke beoordeling uit; die vallen bij een smalle definitie van gegevens buiten de eis.","bron":"AVG art. 28 lid 3 onder a; Aanbestedingsleidraad ESB (Hilversum), eis 53","afvalreden_niveau":"Onder niveau 1 zijn er geen persoonsgegevens waarvoor een gebruiksbeperking nodig is.","afvalreden_tender":null,"vorm":"contract","letop":"alleen-verwerker","herkomst_intern":"redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M18, contracten-B 19, eisen.md N-10 en N-13)"},{"id":"telemetrie","soort":"artikel","hoofdstuk":"Gegevens","titel":"Telemetrie en servicegegevens","niveaus":[1,2,3,4],"tendersoorten":null,"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["Leverancier stuurt geen telemetrie, diagnose-, crash-, gebruiks- of licentiegegevens naar zichzelf, een Groepsmaatschappij of een Onderaannemer, behalve de technische velden die {{opdrachtgever}} vooraf schriftelijk heeft goedgekeurd en die in bijlage D staan. Die velden bevatten geen inhoud van Gegevens, zijn niet herleidbaar tot personen en blijven op de Locaties uit artikel 'Plaats van verwerking'.","{{opdrachtgever}} kan elke telemetrie uitzetten, zonder verlies van functionaliteit of support.","Elke gegevensstroom naar Leverancier of een Onderaannemer die niet nodig is voor de dienst, is uitgeschakeld. Leverancier legt de overgebleven stromen vast in bijlage D, met bestemming en ontvanger.","Leverancier bewijst dit met een gegevensstroomregister en op verzoek met een meting van het netwerkverkeer door een Onafhankelijke Auditor.","Schending is een Tekortkoming."],"reden":"Telemetrie, crashrapporten en licentiecontroles zijn de praktische route waarlangs gegevens bij een leverancier komen zonder dat iemand ze zo noemt. Een apart artikel sluit die route af.","bron":"","afvalreden_niveau":"Onder niveau 1 verlaat geen gegeven het contract via telemetrie dat bescherming vraagt.","afvalreden_tender":null,"vorm":"pve","letop":"geen","herkomst_intern":"redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (eisen.md N-2; contracten-A M18; formule-leverancier-loopholes D-10, B-4)"},{"id":"geheimhouding","soort":"artikel","hoofdstuk":"Gegevens","titel":"Geheimhouding","niveaus":[0,1,2,3,4],"tendersoorten":null,"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["Vertrouwelijke informatie is alle informatie die als zodanig is aangeduid of waarvan de vertrouwelijkheid uit de aard ervan volgt, waaronder alle Gegevens. Partijen houden die geheim tot [INVULLEN: aantal] jaar na het einde van de overeenkomst. Voor Gegevens geldt de geheimhouding zonder tijdsbeperking.","Leverancier legt deze plicht op aan Groepsmaatschappijen, Onderaannemers en alle Personeel en staat daarvoor in.","Verstrekking op grond van een Buitenlands Bevel is niet toegestaan, behalve op de wijze van artikel 'Verzoeken van buitenlandse autoriteiten'. Geheimhouding tegenover derden is geen reden om {{opdrachtgever}}, een toezichthouder of een Onafhankelijke Auditor informatie te weigeren.","Voor elke schending verbeurt Leverancier een boete van [INVULLEN: bedrag] per overtreding, boven op schadevergoeding. Dit artikel gaat voor op de aansprakelijkheids- en boetebepalingen in de algemene voorwaarden."],"reden":"GIBIT 2025 kent twee jaar nawerking en een boete van 10.000 euro per overtreding. Bij hogere niveaus kan een langere termijn passen. De tekst zorgt dat de plicht ook geldt voor de hele keten en niet kan worden doorbroken door een buitenlands bevel.","bron":"GIBIT 2025 art. 19","afvalreden_niveau":"Valt niet af op niveau: geldt vanaf niveau 0, dus bij elk niveau.","afvalreden_tender":null,"vorm":"contract","letop":"geen","herkomst_intern":"redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M26)"},{"id":"locatie-1","soort":"artikel","hoofdstuk":"Gegevens","titel":"Plaats van verwerking","niveaus":[1],"tendersoorten":null,"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":"persoonsgegevens","voorwaardetekst":"Alleen als er persoonsgegevens worden verwerkt."},"ondergrens":"AVG art. 44 t/m 46","tekst":["Leverancier verwerkt de Gegevens, ook metagegevens, logbestanden en back-ups, uitsluitend binnen de Europese Economische Ruimte (EER). Toegang vanuit een Locatie buiten de EER is een doorgifte in de zin van hoofdstuk V van de AVG.","Doorgifte is alleen toegestaan met vooraf gegeven schriftelijke toestemming van {{opdrachtgever}} per doorgifte. De aanvraag noemt het land, de ontvanger, het doel, de duur, het doorgifte-instrument (adequaatheidsbesluit of standaardcontractbepalingen) en de door Leverancier uitgevoerde beoordeling van het ontvangende land. De toestemming vervalt na 12 maanden.","Vervalt of wordt ongeldig een adequaatheidsbesluit of ander instrument, of verandert de wetgeving van het ontvangende land, dan stopt Leverancier de doorgifte binnen [INVULLEN: aantal] dagen. Hij brengt de verwerking terug binnen de EER, op zijn kosten.","Bewijs: Leverancier overlegt bij de Inschrijving en bij elke wijziging een overzicht van alle Locaties in bijlage D en laat {{opdrachtgever}} op verzoek de gegevensstroom inzien."],"reden":"De Hilversumse leidraad eist verwerking binnen de EER. Op niveau 1 blijft doorgifte met waarborgen mogelijk, maar alleen per geval, met een einddatum en met een plicht tot terughalen als het instrument vervalt.","bron":"Aanbestedingsleidraad ESB (Hilversum), eis 53; AVG art. 44 t/m 46","afvalreden_niveau":"Onder niveau 1 is er geen verwerking van persoonsgegevens die doorgifte buiten de EER regelt.","afvalreden_tender":null,"vorm":"pve","letop":"geen","herkomst_intern":"redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M20)"},{"id":"locatie-2","soort":"artikel","hoofdstuk":"Gegevens","titel":"Plaats van verwerking","niveaus":[2,3],"tendersoorten":null,"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["In dit artikel is 'de Ruimte' bij niveau 2 de Europese Economische Ruimte en bij niveau 3 de Europese Unie. Dit contract heeft niveau {{niveau}}.","Leverancier slaat alle Gegevens, ook metagegevens, logbestanden, telemetrie, ondersteuningsgegevens en back-ups, uitsluitend op en verwerkt ze uitsluitend op Locaties binnen de Ruimte.","Toegang vanuit een Locatie buiten de Ruimte, of door een persoon of onderneming die niet voldoet aan artikel 'Zeggenschap en rechtsmacht', is niet toegestaan. Dat geldt ook tijdelijk, voor ondersteuning, monitoring, incidentanalyse, beheer op afstand, ontwikkeling, schermdeling en ondersteuning in alle tijdzones ('follow-the-sun'). Doorgifte buiten de Ruimte is niet toegestaan, ook niet op grond van een adequaatheidsbesluit, standaardcontractbepalingen of toestemming van een betrokkene.","Leverancier vermeldt alle fysieke Locaties, en het recht dat voor ze geldt, in bijlage D. Elke wijziging van een Locatie of van de personen en systemen met Toegang vereist de vooraf gegeven schriftelijke toestemming van {{opdrachtgever}}, aan te vragen ten minste [INVULLEN: aantal] maanden vooraf. {{opdrachtgever}} mag zonder opgave van redenen weigeren. Wijzigt Leverancier toch, dan is dat een Tekortkoming en mag {{opdrachtgever}} ontbinden.","Leverancier bewijst de naleving. Hij overlegt op verzoek binnen 5 werkdagen toegangs-, netwerk- en beheerlogboeken waaruit de Locatie van elke Toegang blijkt."],"reden":"Vanaf niveau 2 gelden EU-rechtsgebieden voor de gegevens. Dat lukt alleen als ook back-ups, logs, beheer en support binnen de ruimte blijven. Lezen op afstand is geen opslag, maar wel Toegang; de tekst sluit die uitweg af.","bron":"EU Cloud Sovereignty Framework, SEAL-2 en SOV-3; AVG art. 44 t/m 46; GIBIT 2025 kent geen artikel over de locatie van data (art. 25 betreft de Software Bill of Materials)","afvalreden_niveau":"Onder niveau 2 volstaat de wettelijke doorgifteregeling van niveau 1 en is opslag uitsluitend binnen de EER niet vereist.","afvalreden_tender":null,"vorm":"pve","letop":"geen","herkomst_intern":"redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M6, contracten-B 16)"},{"id":"locatie-4","soort":"artikel","hoofdstuk":"Gegevens","titel":"Plaats van verwerking","niveaus":[4],"tendersoorten":null,"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["Leverancier slaat alle Gegevens, ook metagegevens, logbestanden, telemetrie, ondersteuningsgegevens en back-ups, uitsluitend op en verwerkt ze uitsluitend op Locaties binnen de Europese Unie.","Toegang vanuit een Locatie buiten de Europese Unie is niet toegestaan, ook niet tijdelijk, voor ondersteuning, monitoring, incidentanalyse, beheer op afstand, ontwikkeling, schermdeling of ondersteuning in alle tijdzones. Dat geldt ook voor Toegang door een persoon of onderneming die niet voldoet aan artikel 'Zeggenschap en rechtsmacht'.","Doorgifte buiten de Europese Unie is niet toegestaan, op geen enkele grond.","Leverancier vermeldt alle fysieke Locaties, en het recht dat voor ze geldt, in bijlage D. Elke wijziging vereist de vooraf gegeven schriftelijke toestemming van {{opdrachtgever}}. Zij mag zonder opgave van redenen weigeren. Wijzigt Leverancier toch, dan is dat een Tekortkoming en mag {{opdrachtgever}} ontbinden.","Leverancier bewijst de naleving met toegangs-, netwerk- en beheerlogboeken en met technische attestatie, en overlegt die op verzoek binnen 5 werkdagen."],"reden":"SEAL-4 vraagt volledige EU-controle. Ook afgeleide gegevens zoals logs mogen dan de EU niet verlaten, en ook niet tijdelijk worden ingezien.","bron":"EU Cloud Sovereignty Framework, SEAL-4 en SOV-3","afvalreden_niveau":"Onder niveau 4 is de volledige opslag en verwerking binnen de EU, inclusief metagegevens en back-ups, niet vereist.","afvalreden_tender":null,"vorm":"pve","letop":"kan-markt-beperken","herkomst_intern":"redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M6)"},{"id":"beveiliging-0","soort":"artikel","hoofdstuk":"Beveiliging en continuiteit","titel":"Informatiebeveiliging","niveaus":[0],"tendersoorten":null,"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["Leverancier treft maatregelen die de beschikbaarheid en de juistheid van de gegevens beschermen volgens de stand van de techniek, ten minste die uit bijlage C.","Leverancier meldt een incident binnen [INVULLEN: aantal] uur aan de contactpersoon van {{opdrachtgever}}.","Leverancier legt dezelfde eisen op aan Personeel en Onderaannemers en staat voor hen in."],"reden":"Openbare gegevens hoeven niet geheim te blijven, maar moeten wel kloppen en bereikbaar zijn. Passende maatregelen zonder inhoud zijn niet toetsbaar; daarom verwijst lid 1 naar bijlage C.","bron":"GIBIT 2025 art. 32 (alleen titel gelezen)","afvalreden_niveau":"Valt niet af op niveau: geldt vanaf niveau 0, dus bij elk niveau.","afvalreden_tender":"Valt af zodra er persoonsgegevens zijn; dan geldt het certificaat uit beveiliging-1.","vorm":"pve","letop":"geen","herkomst_intern":"redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M29)"},{"id":"beveiliging-1","soort":"artikel","hoofdstuk":"Beveiliging en continuiteit","titel":"Informatiebeveiliging","niveaus":[1,2,3,4],"tendersoorten":null,"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["Leverancier heeft gedurende de hele looptijd een geldig ISO/IEC 27001-certificaat van een geaccrediteerde instelling. De reikwijdte omvat de dienst, alle Locaties en alle Onderaannemers met Toegang. Een ander bewijs geldt alleen na schriftelijke aanvaarding door {{opdrachtgever}}.","Leverancier meldt intrekking, opschorting of beperking van het certificaat binnen 5 werkdagen.","Leverancier werkt jaarlijks kosteloos mee aan de toets op de Baseline Informatiebeveiliging Overheid en levert daarvoor bewijs.","Leverancier legt dezelfde beveiligingseisen op aan Personeel en Onderaannemers, staat voor hen in en toont de naleving op verzoek aan.","Een certificaat of rapport bewijst alleen wat de reikwijdte zegt en vervangt geen controle onder artikel 'Bewijs en toetsing' en de artikelen over controle."],"reden":"Een certificaat en een jaarlijkse BIO-toets zijn in de Hilversumse leidraad harde eisen. Zonder reikwijdte tot de hele keten zegt een certificaat weinig.","bron":"Aanbestedingsleidraad ESB (Hilversum), document 15 (ISO 27001), eis 54 en eis 56; AVG art. 32","afvalreden_niveau":"Onder niveau 1 is een aantoonbaar beveiligingsmanagementsysteem niet vereist voor openbare gegevens.","afvalreden_tender":null,"vorm":"pve","letop":"geen","herkomst_intern":"redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M29)"},{"id":"incidenten","soort":"artikel","hoofdstuk":"Beveiliging en continuiteit","titel":"Beveiligingsincidenten","niveaus":[1,2,3,4],"tendersoorten":null,"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":"verwerker","voorwaardetekst":"Alleen als de leverancier persoonsgegevens verwerkt in opdracht (verwerker in de zin van AVG art. 28)."},"ondergrens":"AVG art. 33 lid 2","tekst":["Een incident is elke inbreuk of redelijk vermoeden van een inbreuk op de beveiliging, vertrouwelijkheid, integriteit of beschikbaarheid van Gegevens of Sleutels. Ook elke niet toegestane Toegang, door wie dan ook en dus ook door Leverancier, een Groepsmaatschappij of een Onderaannemer, elk Buitenlands Bevel en elke schending van de artikelen over Locatie of Zeggenschap is een incident.","Leverancier meldt elk incident onverwijld, en uiterlijk binnen [INVULLEN: aantal] uur nadat hij, een Groepsmaatschappij of een Onderaannemer het redelijkerwijs kon vermoeden. De melding gaat telefonisch en schriftelijk naar de contactpersoon van {{opdrachtgever}}.","De melding bevat de aard van het incident, de getroffen Gegevens, de Locatie, de oorzaak en de genomen maatregelen. Uiterlijk binnen 72 uur volgt een volledig rapport.","Leverancier werkt volledig mee aan onderzoek en herstel, bewaart relevante logbestanden en geeft {{opdrachtgever}} en de toezichthouder inzage in het onderzoek.","Een niet, niet tijdige of onvolledige melding is een Tekortkoming."],"reden":"De verwerker moet een inbreuk zonder onredelijke vertraging melden, zodat de opdrachtgever zijn eigen meldplicht van 72 uur haalt. Een smal begrip incident liet bevelen, groepsmaatschappijen en sleutelverlies buiten de melding.","bron":"Aanbestedingsleidraad ESB (Hilversum), eis 55; AVG art. 33 lid 2","afvalreden_niveau":"Onder niveau 1 is er geen datalek met persoonsgegevens dat gemeld moet worden.","afvalreden_tender":null,"vorm":"contract","letop":"alleen-verwerker","herkomst_intern":"redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M17)"},{"id":"versleuteling-1","soort":"artikel","hoofdstuk":"Beveiliging en continuiteit","titel":"Versleuteling","niveaus":[1],"tendersoorten":null,"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":"persoonsgegevens","voorwaardetekst":"Alleen als er persoonsgegevens worden verwerkt."},"ondergrens":"AVG art. 32 lid 1 onder a","tekst":["Leverancier versleutelt de Gegevens tijdens transport en opslag volgens de stand van de techniek.","Uitsluitend {{opdrachtgever}} heeft Toegang tot Sleutels. Leverancier, Groepsmaatschappijen en Onderaannemers hebben die niet, tenzij {{opdrachtgever}} dat vooraf schriftelijk heeft goedgekeurd en het in bijlage D staat. Leverancier meldt elk gebruik van een Sleutel binnen [INVULLEN: aantal] dagen na afloop.","Leverancier legt dit op aan Groepsmaatschappijen en Onderaannemers.","Bewijs: Leverancier overlegt de beschrijving van de versleuteling en een overzicht van wie een Sleutel kan gebruiken, met een verklaring van zijn bestuurder."],"reden":"Versleuteling is in de AVG als voorbeeld van een passende maatregel genoemd. Op niveau 1 is het de belangrijkste bescherming tegen toegang van buiten de EU, maar alleen als de leverancier de sleutel niet heeft.","bron":"AVG art. 32 lid 1 onder a","afvalreden_niveau":"Onder niveau 1 is er geen risico op persoonsgegevens dat versleuteling vraagt.","afvalreden_tender":"Valt af bij niveau 2 en hoger; daar geldt de versie met sleutelbeheer.","vorm":"pve","letop":"geen","herkomst_intern":"redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M2)"},{"id":"versleuteling-2","soort":"artikel","hoofdstuk":"Beveiliging en continuiteit","titel":"Versleuteling en sleutelbeheer","niveaus":[2],"tendersoorten":null,"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["Leverancier versleutelt de Gegevens tijdens transport en opslag volgens de stand van de techniek.","Alle Sleutels worden uitsluitend gemaakt, bewaard en gebruikt door {{opdrachtgever}}, of door een partij in de Europese Unie die {{opdrachtgever}} zelf kiest. Die partij is niet door Leverancier voorgedragen, geen Groepsmaatschappij of Onderaannemer van Leverancier en staat niet onder Zeggenschap van een partij buiten de Europese Unie.","Leverancier en alle Groepsmaatschappijen en Onderaannemers hebben geen kopie, herstelsleutel, beheerdersrol of ander middel om Sleutels te verkrijgen of te gebruiken zonder een afzonderlijke, schriftelijke en vastgelegde opdracht van {{opdrachtgever}} in dat geval.","Leverancier toont in bijlage E met een architectuurtekening en sleutelhierarchie waar elke Sleutel staat en wie hem kan gebruiken, en actualiseert dit bij elke wijziging van de dienst.","Schending is een Tekortkoming die niet te herstellen is. {{opdrachtgever}} mag direct ontbinden.","Bewijs: Leverancier overlegt bijlage E met de sleutelhierarchie en een rapport van de Onafhankelijke Auditor over de plaats en het gebruik van de Sleutels."],"reden":"Op niveau 2 blijven afhankelijkheden van niet-EU-partijen bestaan. Eigen sleutelbeheer beperkt wat die partijen kunnen inzien, mits de leverancier of zijn dochter niet zelf een kopie heeft.","bron":"AVG art. 32 lid 1 onder a; EU Cloud Sovereignty Framework, SOV-3","afvalreden_niveau":"Onder niveau 2 geldt de lichtere variant zonder afspraken over sleutelbeheer.","afvalreden_tender":"Valt af bij niveau 3 en 4; daar geldt de versie met versleuteling tijdens verwerking.","vorm":"pve","letop":"geen","herkomst_intern":"redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M2, contracten-B 2)"},{"id":"versleuteling-3","soort":"artikel","hoofdstuk":"Beveiliging en continuiteit","titel":"Versleuteling en sleutelbeheer","niveaus":[3,4],"tendersoorten":null,"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["Leverancier versleutelt alle Gegevens tijdens transport en opslag, en tijdens verwerking voor zover de stand van de techniek dat toelaat. Voor elke verwerking in leesbare vorm legt Leverancier in bijlage E vast waar, door wie en met welke Toegang dat gebeurt. Dat gebeurt uitsluitend in een door {{opdrachtgever}} vooraf goedgekeurde omgeving binnen de Europese Unie, tijdelijk en met een logboek dat {{opdrachtgever}} kan controleren.","Uitsluitend {{opdrachtgever}} heeft de Sleutels en geen andere partij. Leverancier, zijn Groepsmaatschappijen, Onderaannemers en hun Personeel hebben op geen enkel moment een Sleutel, een kopie, een herstel-, nood- of escrowsleutel of een middel om er een te verkrijgen. Ook de aanbieder van de sleutelkluis en elke bewaarder zijn uitgesloten.","Alle Sleutels worden gemaakt, bewaard, gebruikt en vernietigd in een voorziening (HSM) in de Europese Unie, onder de uitsluitende zeggenschap van {{opdrachtgever}}. Leverancier of een andere partij kan die voorziening niet beheren, uitlezen of kopiëren.","{{opdrachtgever}} kan Toegang tot Sleutels op elk moment intrekken. Daarna is ontsleuteling door Leverancier of derden technisch onmogelijk.","Leverancier heeft geen Toegang tot Gegevens in leesbare vorm, behalve Goedgekeurde Toegang. De toestemming wordt per geval gegeven door een daartoe aangewezen functionaris van {{opdrachtgever}}, voor een omschreven doel en duur, schriftelijk. Instemming met voorwaarden van een supportportaal, tool of schermdeling is geen toestemming. Elke Toegang wordt direct vastgelegd in een logboek dat Leverancier niet kan wijzigen of verwijderen.","Leverancier garandeert dat er geen technische of juridische mogelijkheid bestaat waardoor hij, een Groepsmaatschappij of een Onderaannemer Toegang krijgt of kan afdwingen zonder medewerking van {{opdrachtgever}}. Blijkt dat toch zo, dan meldt hij dit binnen 24 uur. Dat is een Tekortkoming die niet te herstellen is en waarvoor {{opdrachtgever}} direct mag ontbinden."],"reden":"Bij bijzondere gegevens en kritieke processen mag de leverancier technisch niet zelfstandig bij de inhoud kunnen. Een sleutel in beheer bij de leverancier of een kopie bij zijn moeder maakt die bescherming leeg.","bron":"EU Cloud Sovereignty Framework, SEAL-3 en SOV-3, SOV-4","afvalreden_niveau":"Onder niveau 3 is verzwaarde versleuteling en sleutelbeheer niet in verhouding tot het risico.","afvalreden_tender":"Valt af bij niveau 1 en 2; daar geldt een lichtere versie.","vorm":"pve","letop":"geen","herkomst_intern":"redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M2, contracten-B 2 en 4)"},{"id":"backup","soort":"artikel","hoofdstuk":"Beveiliging en continuiteit","titel":"Back-up en herstel","niveaus":[0,1,2,3,4],"tendersoorten":null,"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":"persoonsgegevens","voorwaardetekst":"Alleen als er persoonsgegevens worden verwerkt."},"ondergrens":"AVG art. 32 lid 1 onder c","tekst":["Leverancier kan de dienst na een verstoring binnen [INVULLEN: aantal uur] hervatten, met een gegevensverlies van ten hoogste [INVULLEN: periode].","Back-ups en kopieën zijn Gegevens. Alle eisen in deze overeenkomst voor Gegevens gelden daarom ook voor back-ups, waaronder de eisen over Locatie, Toegang en Sleutels.","Leverancier test het herstel jaarlijks, met {{opdrachtgever}} erbij, en stuurt het verslag. Hij herstelt bevindingen binnen [INVULLEN: termijn].","Bewijs: Leverancier stuurt na elke herstelproef een testrapport met de gemeten hersteltijd en het gemeten gegevensverlies, en een overzicht van de Locatie en de Sleutels van elke back-up."],"reden":"Hilversum eist herstel binnen 4 uur, ten hoogste 1 werkdag gegevensverlies en een jaarlijkse test. Een back-up op een andere locatie of met andere sleutels is anders de achterdeur voor alle eisen.","bron":"AVG art. 32 lid 1 onder c (herstelvermogen, wettelijk); de concrete waarden (4 uur, 1 werkdag, jaarlijkse test) komen uit ESB eis 67 en zijn geen wet","afvalreden_niveau":"Valt niet af op niveau: geldt vanaf niveau 0, dus bij elk niveau.","afvalreden_tender":null,"vorm":"pve","letop":"geen","herkomst_intern":"redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M30)"},{"id":"personeel","soort":"artikel","hoofdstuk":"Beveiliging en continuiteit","titel":"Personeel en beheer","niveaus":[3,4],"tendersoorten":null,"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["Beheer, ondersteuning, escalatie, beveiligingstoezicht, ontwikkeling en elke andere werkzaamheid waarbij Toegang tot Gegevens, Sleutels, productiesystemen, logbestanden of broncode mogelijk is, gebeurt uitsluitend door personen die voldoen aan de leden 2 en 3.","Die personen (a) zijn in dienst van Leverancier of van een Onderaannemer uit bijlage D, (b) werken vanaf een Locatie binnen de Europese Unie en vanaf een door Leverancier beheerd apparaat, (c) krijgen uitsluitend instructies van Leverancier of {{opdrachtgever}} en niet van een Groepsmaatschappij of een partij buiten de Europese Unie, en (d) staan niet onder Zeggenschap van een partij buiten de Europese Unie.","Elk van hen is gescreend met een Verklaring Omtrent het Gedrag of een screening die {{opdrachtgever}} vooraf schriftelijk als gelijkwaardig heeft aanvaard, en heeft een geheimhoudingsverklaring ondertekend die na het dienstverband blijft gelden.","Leverancier houdt een actueel overzicht bij van alle personen met Toegang (naam, werkgever, Locatie, rol, datum screening), verstrekt het elk kwartaal en meldt wijzigingen binnen 5 werkdagen.","Inleners, uitzendkrachten en zelfstandigen mogen alleen met vooraf gegeven schriftelijke toestemming van {{opdrachtgever}} worden ingezet.","Leverancier verplicht Personeel contractueel om elke instructie of elk verzoek van een autoriteit of Groepsmaatschappij buiten de Europese Unie om Toegang te geven of Gegevens te verstrekken te weigeren en te melden aan een door {{opdrachtgever}} aangewezen functionaris. Hij verbiedt vergelding tegen wie meldt."],"reden":"Niveau 3 staat alleen marginale controle van niet-EU-partijen toe. Beheer vanuit de EU is daarvoor nodig, en personeel van een EU-dochter dat instructies van een buitenlandse moeder volgt, telt niet.","bron":"EU Cloud Sovereignty Framework, SEAL-3 en SOV-4","afvalreden_niveau":"Onder niveau 3 is beheer uitsluitend vanuit de EU niet vereist.","afvalreden_tender":null,"vorm":"geschiktheid","letop":"kan-markt-beperken","motivering_knockout":"Toegang tot gegevens op dit niveau zonder screening van personeel laat een kwaadwillende medewerker ongezien bij gevoelige gegevens; de eis geldt alleen voor wie werkelijk toegang heeft.","herkomst_intern":"redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M13, contracten-B 18, eisen.md N-17)"},{"id":"audit-1","soort":"artikel","hoofdstuk":"Beveiliging en continuiteit","titel":"Controle","niveaus":[1],"tendersoorten":null,"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":"verwerker","voorwaardetekst":"Alleen als de leverancier persoonsgegevens verwerkt in opdracht (verwerker in de zin van AVG art. 28)."},"ondergrens":"AVG art. 28 lid 3 onder h","tekst":["Leverancier stuurt {{opdrachtgever}} jaarlijks een verklaring van een Onafhankelijke Auditor over de beveiliging van de dienst, met een reikwijdte die alle Locaties, Onderaannemers en het sleutelbeheer omvat.","{{opdrachtgever}} en elke toezichthouder die bevoegd is ten aanzien van {{opdrachtgever}} mogen de naleving ook zelf controleren, ook bij Onderaannemers en Groepsmaatschappijen met Toegang. Leverancier werkt mee en geeft toegang tot alle informatie en locaties die daarvoor relevant zijn.","De kosten zijn voor {{opdrachtgever}}, behalve als een Tekortkoming blijkt: dan zijn ze voor Leverancier. Leverancier herstelt bevindingen binnen [INVULLEN: aantal] werkdagen.","Weigering of belemmering van controle is een Tekortkoming."],"reden":"De AVG eist dat de verwerker aantoont dat hij zijn verplichtingen nakomt, en laat inspecties toe. Op niveau 1 volstaat een verklaring van een derde, maar de opdrachtgever moet ook zelf kunnen kijken.","bron":"AVG art. 28 lid 3 onder h","afvalreden_niveau":"Onder niveau 1 is er geen verwerker die een controle op persoonsgegevens moet toelaten.","afvalreden_tender":"Valt af bij niveau 2 en hoger; daar geldt het zwaardere auditrecht.","vorm":"pve","letop":"alleen-verwerker","herkomst_intern":"redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M11)"},{"id":"audit-2","soort":"artikel","hoofdstuk":"Beveiliging en continuiteit","titel":"Controle en audits","niveaus":[2,3],"tendersoorten":null,"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":"verwerker","voorwaardetekst":"Alleen als de leverancier persoonsgegevens verwerkt in opdracht (verwerker in de zin van AVG art. 28)."},"ondergrens":"AVG art. 28 lid 3 onder h","tekst":["{{opdrachtgever}}, een door haar aangewezen Onafhankelijke Auditor en elke toezichthouder die bevoegd is ten aanzien van {{opdrachtgever}} mogen de naleving van deze overeenkomst controleren, ook bij Groepsmaatschappijen en alle Onderaannemers, en ook fysiek.","Controle vindt plaats [INVULLEN: aantal] keer per jaar, na [INVULLEN: aantal] werkdagen aankondiging, en daarnaast direct bij een redelijk vermoeden van een Tekortkoming of na een incident.","Leverancier werkt mee en geeft toegang tot alle informatie, systemen, logbestanden, toegangs- en sleutelgebruikslogs, configuraties, architectuur, de onderdelen van de broncode die voor de controle nodig zijn, overeenkomsten met Onderaannemers, Locaties en personen. Hij mag toegang niet weigeren met een beroep op vertrouwelijkheid tegenover derden. {{opdrachtgever}} houdt de vertrouwelijkheid in acht.","Leverancier zorgt dat Onderaannemers de controle toestaan. Weigert er een, dan vervangt Leverancier die Onderaannemer binnen 30 dagen. Een rapport van een derde (SOC 2, ISO) vervangt de controle niet, maar mag erbij worden betrokken.","De kosten zijn voor {{opdrachtgever}}, behalve als een Tekortkoming blijkt: dan zijn ze voor Leverancier. Leverancier herstelt bevindingen binnen [INVULLEN: aantal] werkdagen en rapporteert over het herstel. Weigering of belemmering van controle is een Tekortkoming.","Leverancier stuurt daarnaast jaarlijks een verklaring van een Onafhankelijke Auditor over de beveiliging, de Locatie en de Toegang, met een reikwijdte die alle Locaties, Onderaannemers en het sleutelbeheer omvat."],"reden":"GIBIT 2025 geeft een controlerecht bij gerede twijfel. Vanaf niveau 2 is controle ook nodig om de soevereiniteitsverklaring te kunnen toetsen. De tekst dekt de hele keten en laat de leverancier niet bepalen wat nodig is.","bron":"GIBIT 2025 art. 28; AVG art. 28 lid 3 onder h; EU Cloud Sovereignty Framework, SOV-7","afvalreden_niveau":"Onder niveau 2 volstaat een jaarverklaring van een deskundige.","afvalreden_tender":"Valt af bij niveau 1 en 4; daar geldt een lichtere of zwaardere variant.","vorm":"pve","letop":"alleen-verwerker","herkomst_intern":"redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M11, contracten-B 27)"},{"id":"audit-4","soort":"artikel","hoofdstuk":"Beveiliging en continuiteit","titel":"Controle en audits","niveaus":[4],"tendersoorten":null,"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":"verwerker","voorwaardetekst":"Alleen als de leverancier persoonsgegevens verwerkt in opdracht (verwerker in de zin van AVG art. 28)."},"ondergrens":"AVG art. 28 lid 3 onder h","tekst":["{{opdrachtgever}}, een door haar aangewezen Onafhankelijke Auditor en elke toezichthouder die bevoegd is ten aanzien van {{opdrachtgever}} mogen de naleving van deze overeenkomst op elk moment controleren, ook zonder aanleiding en zonder aankondiging, ook bij Groepsmaatschappijen en alle Onderaannemers, ter plaatse en op afstand, en met technische tests.","Leverancier werkt mee en geeft toegang tot alle informatie, systemen, logbestanden, toegangs- en sleutelgebruikslogs, configuraties, architectuur, de onderdelen van de broncode die voor de controle nodig zijn, overeenkomsten met Onderaannemers, Locaties en personen. Hij mag toegang niet weigeren met een beroep op vertrouwelijkheid tegenover derden.","Leverancier zorgt dat Onderaannemers de controle toestaan. Weigert er een, dan vervangt Leverancier die Onderaannemer binnen 30 dagen.","Het beveiligingstoezicht (security operations) op de dienst vindt uitsluitend plaats binnen de Europese Unie.","De kosten zijn voor {{opdrachtgever}}, behalve als een Tekortkoming blijkt: dan zijn ze voor Leverancier. Leverancier herstelt bevindingen binnen [INVULLEN: aantal] werkdagen en rapporteert over het herstel. Weigering of belemmering is een Tekortkoming.","Leverancier stuurt daarnaast jaarlijks een verklaring van een Onafhankelijke Auditor over de beveiliging, de Locatie en de Toegang, met een reikwijdte die alle Locaties, Onderaannemers en het sleutelbeheer omvat."],"reden":"Bij volledige soevereiniteit moet de opdrachtgever zelf kunnen vaststellen dat er geen afhankelijkheden buiten de EU zijn. De oorspronkelijke tekst bevatte zowel een maximum aantal controles als controle zonder aanleiding; die tegenstrijdigheid is weggenomen.","bron":"EU Cloud Sovereignty Framework, SEAL-4 en SOV-7; GIBIT 2025 art. 28","afvalreden_niveau":"Onder niveau 4 is een frequente, ook onaangekondigde controle niet in verhouding tot het risico.","afvalreden_tender":"Valt af bij niveau 1 tot en met 3; daar geldt een lichtere variant.","vorm":"pve","letop":"kan-markt-beperken","herkomst_intern":"redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M11)"},{"id":"bewijs","soort":"artikel","hoofdstuk":"Beveiliging en continuiteit","titel":"Bewijs en toetsing","niveaus":[2,3,4],"tendersoorten":null,"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["Leverancier bewijst per eis dat hij eraan voldoet. Een verklaring zonder bewijs of met een voorbehoud ('voor zover', 'naar beste weten', 'in beginsel') geldt niet als bewijs. {{opdrachtgever}} beslist over de toets en de Onafhankelijke Auditor stelt de feiten vast.","Leverancier overlegt bij de Inschrijving, bij de gunning en daarna jaarlijks en binnen 30 dagen na elke wijziging van de dienst, een Onderaannemer of de Zeggenschap: (a) een gewaarmerkt overzicht van de eigendomsstructuur van Leverancier, Groepsmaatschappijen en Onderaannemers tot de uiteindelijke natuurlijke personen, met uittreksel handelsregister en UBO-register, aandeelhoudersovereenkomsten, licentie- en intragroepsovereenkomsten en alle vetorechten, (b) een verklaring van een Onafhankelijke Auditor met redelijke mate van zekerheid over opzet en werking gedurende 12 maanden, (c) een verklaring van een statutair bestuurder van Leverancier en van de uiteindelijke moedermaatschappij dat de verklaringen waar zijn, (d) technisch bewijs: een architectuurtekening, een gegevensstroomregister, configuratie-exports, netwerkmetingen en technische attestatie (HSM, vertrouwelijke verwerking, geofencing), en (e) een demonstratie waarbij {{opdrachtgever}} of de Onafhankelijke Auditor aanwezig is.","Een certificaat (ISO 27001, SOC 2 en dergelijke) bewijst alleen wat zijn reikwijdte zegt en vervangt lid 2 niet.","Voorwaardelijk bewijs (een aanvraag of lopende kwalificatie) geldt tot uiterlijk [INVULLEN: datum]. Komt het bewijs dan niet, dan mag {{opdrachtgever}} ontbinden en de bewijskosten en meerkosten van de overstap verhalen.","Leverancier meldt verlies, schorsing of intrekking van een certificaat of bewijsmiddel binnen 5 werkdagen.","Onjuist of ontbrekend bewijs is een Tekortkoming. De bestuurder die ondertekent, blijft persoonlijk aansprakelijk voor een onjuiste verklaring."],"reden":"Veel eisen vragen een verklaring of aantonen, zonder te zeggen wat de leverancier overlegt, wie controleert en hoe vaak. Zonder bewijsmiddel per eis blijft een eis een belofte.","bron":"","afvalreden_niveau":"Onder niveau 2 volstaat de verklaring van de leverancier zonder aanvullend bewijs.","afvalreden_tender":null,"vorm":"contract","letop":"geen","herkomst_intern":"redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (formule-leverancier-loopholes AB-4 en B-1 t/m B-6; eisen.md N-16; contracten-B 26)"},{"id":"beschikbaarheid","soort":"artikel","hoofdstuk":"Dienstverlening","titel":"Beschikbaarheid","niveaus":[0,1,2,3,4],"tendersoorten":null,"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["Leverancier garandeert een beschikbaarheid van ten minste [INVULLEN: percentage] per maand. De service levels en de meetmethode staan in bijlage C. Andere uitsluitingen dan in bijlage C zijn er niet.","Onderschrijdt Leverancier de norm, dan verbeurt hij een boete van [INVULLEN: percentage] van de maandvergoeding per [INVULLEN: tiende procent] onderschrijding, tot een maximum van [INVULLEN: percentage]. Onderschrijdt hij de norm drie maanden binnen twaalf maanden, dan mag {{opdrachtgever}} ontbinden."],"reden":"Hilversum eist 99,5 procent per maand. Zonder meetmethode, vergoeding en ontbindingsrecht is de garantie vrijblijvend.","bron":"Aanbestedingsleidraad ESB (Hilversum), eis 69","afvalreden_niveau":"Valt niet af op niveau: geldt vanaf niveau 0, dus bij elk niveau.","afvalreden_tender":null,"vorm":"pve","letop":"geen","herkomst_intern":"redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M30)"},{"id":"helpdesk","soort":"artikel","hoofdstuk":"Dienstverlening","titel":"Ondersteuning en afspraken","niveaus":[0,1,2,3,4],"tendersoorten":null,"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["Leverancier heeft een Nederlandstalige helpdesk, bereikbaar op werkdagen van [INVULLEN: tijden], en een storingsdienst daarbuiten. Medewerkers van de helpdesk werken vanaf Locaties die aan de eisen van deze overeenkomst voldoen.","Partijen leggen werkafspraken vast in een Dossier Afspraken en Procedures (DAP). Het DAP kan deze overeenkomst niet wijzigen of aanvullen over Locatie, Toegang, Sleutels, Zeggenschap, Onderaannemers of aansprakelijkheid.","Ondersteuning gebeurt zonder Toegang tot Gegevens, behalve Goedgekeurde Toegang. Die wordt per geval gegeven, voor een vastgelegd doel en een beperkte duur, vanuit de Europese Unie, via een kanaal dat {{opdrachtgever}} bewaakt, met opname van de sessie en volledige logs die {{opdrachtgever}} kosteloos krijgt.","Noodtoegang ('break-glass') bestaat niet zonder voorafgaande toestemming van een door {{opdrachtgever}} aangewezen functionaris, die 24 uur per dag bereikbaar is. Leverancier kan die toestemming niet zelf geven en niemand geeft haar automatisch. Ook bij een noodgeval geldt dit. Ondersteuningspersoneel buiten de Europese Unie krijgt geen Toegang, ook niet via schermdeling of een derde."],"reden":"Helpdesk en DAP staan in zowel de Hilversumse leidraad als de Haagse conceptovereenkomst. Support is de praktische route voor Toegang vanuit het buitenland; die route moet in het contract dicht zijn.","bron":"Aanbestedingsleidraad ESB (Hilversum), eis 66 en 68; Den Haag conceptovereenkomst e-depot art. 19","afvalreden_niveau":"Valt niet af op niveau: geldt vanaf niveau 0, dus bij elk niveau.","afvalreden_tender":null,"vorm":"pve","letop":"geen","herkomst_intern":"redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M35, contracten-B 20, eisen.md N-4)"},{"id":"logboek","soort":"artikel","hoofdstuk":"Dienstverlening","titel":"Logboek van toegang","niveaus":[2,3,4],"tendersoorten":null,"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["Elke Toegang tot Gegevens, Sleutels of de beheerlaag door Personeel, systemen of processen van Leverancier, Groepsmaatschappijen en Onderaannemers wordt direct vastgelegd. Het logboek bevat wie, wat, wanneer, van waaruit, met welk doel en met welke goedkeuring.","Het logboek staat in een systeem dat {{opdrachtgever}} beheert, in de Europese Unie, en waarin niets kan worden gewijzigd of verwijderd. Leverancier kan logs niet wijzigen, vertragen, filteren of verwijderen. {{opdrachtgever}} heeft direct inzage en krijgt alarmen.","De bewaartermijn is [INVULLEN: aantal] jaar. Een onafhankelijke partij controleert jaarlijks de integriteit van het logboek.","Ontbrekende, gewijzigde of vertraagde logs zijn een Tekortkoming."],"reden":"Zonder een logboek dat de leverancier niet kan aanpassen, is niet te zien of de eisen over Toegang worden nageleefd. De opdrachtgever moet het logboek zelf beheren.","bron":"","afvalreden_niveau":"Onder niveau 2 is een logboek van toegang door de leverancier niet in verhouding tot het risico.","afvalreden_tender":null,"vorm":"pve","letop":"geen","herkomst_intern":"redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (eisen.md N-1; contracten-A M2 lid 5)"},{"id":"toegang","soort":"artikel","hoofdstuk":"Soevereiniteit","titel":"Toegang tot de gegevens","niveaus":[2,3,4],"tendersoorten":null,"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["Uitsluitend {{opdrachtgever}} heeft Toegang tot de Gegevens in leesbare vorm en tot de Sleutels, en geen andere partij. Leverancier, Groepsmaatschappijen, Onderaannemers en hun Personeel zijn daarvan uitgesloten, behalve voor Goedgekeurde Toegang.","Leverancier garandeert dat er voor hem geen technische of juridische mogelijkheid bestaat om Toegang te krijgen of te laten afdwingen zonder Goedgekeurde Toegang.","Leverancier, Groepsmaatschappijen en Onderaannemers beroepen zich niet op een instructie, beleid of dwang van een Groepsmaatschappij of andere partij om Toegang te verlenen.","Leverancier meldt elke Toegang die niet Goedgekeurde Toegang is binnen 24 uur als incident. Dat is een Tekortkoming.","Bewijs: Leverancier overlegt het logboek van alle Toegang volgens artikel Logboek van toegang en een rapport van de Onafhankelijke Auditor over de werking van de beperking."],"reden":"Dit is de kern van de eisen: alleen de opdrachtgever kan bij de gegevens. Het artikel stelt dat uitdrukkelijk, ook tegenover de eigen groep van de leverancier.","bron":"","afvalreden_niveau":"Onder niveau 2 is een aparte regeling van toegang tot de gegevens niet in verhouding tot het risico.","afvalreden_tender":null,"vorm":"contract","letop":"geen","herkomst_intern":"redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (formule-leverancier-loopholes D-8, D-25; contracten-A M1 en M2)"},{"id":"verzoeken","soort":"artikel","hoofdstuk":"Soevereiniteit","titel":"Verzoeken van buitenlandse autoriteiten","niveaus":[1,2,3,4],"tendersoorten":null,"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":"persoonsgegevens","voorwaardetekst":"Alleen als er persoonsgegevens worden verwerkt."},"ondergrens":"AVG art. 48","tekst":["Leverancier verstrekt geen Gegevens of Sleutels aan een autoriteit buiten de Europese Unie en verleent daartoe geen Toegang, kopie, ontsleuteling, bewaring, technische bijstand of onderschepping. Alleen een rechter van een lidstaat of een Unie-instelling kan dat bevelen, op grond van een internationale overeenkomst of Unie- of lidstatelijk recht. Dit geldt ook voor Groepsmaatschappijen en Onderaannemers.","Leverancier meldt een Buitenlands Bevel of een redelijk vermoeden daarvan vooraf aan {{opdrachtgever}}, onmiddellijk en binnen 24 uur, met een afschrift. Hij verleent geen medewerking totdat {{opdrachtgever}} heeft kunnen ingrijpen, tenzij een Nederlandse of Unie-rechter het bevelt. {{opdrachtgever}} leidt het verweer; Leverancier legt alle stukken voor.","Leverancier vecht elk Buitenlands Bevel aan en verstrekt niets zolang een rechtsmiddel openstaat en uitstel van uitvoering mogelijk is. Hij verstrekt nooit meer dan een rechter van een lidstaat heeft bevolen.","Leverancier zorgt dat Groepsmaatschappijen en Onderaannemers nooit zelfstandig Gegevens verstrekken en elk Buitenlands Bevel onmiddellijk aan hem melden.","Verbiedt een geheimhoudingsbevel melding, dan volgt het mechanisme van artikel 'Meldplichten'. Een geheimhoudingsbevel is nooit een reden voor niet-nakoming en wordt niet verzwegen.","Leverancier vrijwaart {{opdrachtgever}} voor alle schade, boeten en kosten van een verstrekking in strijd met dit artikel. Schending is een Tekortkoming.","Bewijs: Leverancier overlegt jaarlijks een verklaring van zijn bestuurder en een overzicht van ontvangen Buitenlandse Bevelen en de reactie daarop, voor zover de wet melding niet verbiedt, en een rapport van de Onafhankelijke Auditor."],"reden":"De AVG erkent een bevel van een derde land alleen via een internationale overeenkomst. De oorspronkelijke eis maakte melding afhankelijk van wat de wet toelaat en aanvechten van wat mogelijk is. Dat liet de leverancier zelf bepalen wat hij deed.","bron":"AVG art. 48; EU Cloud Sovereignty Framework, SOV-2","afvalreden_niveau":"Onder niveau 1 zijn er geen persoonsgegevens die een buitenlandse autoriteit kan opvragen.","afvalreden_tender":null,"vorm":"contract","letop":"geen","herkomst_intern":"redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M4, contracten-B 3 en 5)"},{"id":"conflict-van-recht","soort":"artikel","hoofdstuk":"Soevereiniteit","titel":"Buitenlands recht en overmacht","niveaus":[1,2,3,4],"tendersoorten":null,"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":"persoonsgegevens","voorwaardetekst":"Alleen als er persoonsgegevens worden verwerkt."},"ondergrens":"AVG art. 48","tekst":["Botst een voorschrift van een staat buiten de Europese Unie met deze overeenkomst, dan gaan deze overeenkomst en het recht van de Europese Unie en Nederland voor. Leverancier beroept zich niet op het buitenlandse voorschrift als reden voor niet-nakoming.","Een maatregel, bevel, sanctie of wet van een autoriteit buiten de Europese Unie, of een besluit van Leverancier, een Groepsmaatschappij of een Onderaannemer als gevolg daarvan, is geen overmacht en geen reden voor opschorting, vermindering van aansprakelijkheid of beëindiging door Leverancier.","Waar deze overeenkomst zegt 'voor zover wettelijk toegestaan' of iets dergelijks, betekent dat nooit een vrijbrief. Leverancier meldt dan altijd wat hij niet kan doen. {{opdrachtgever}} mag daarop de dienst of de Verwerking opschorten of de overeenkomst ontbinden.","Verwacht Leverancier redelijkerwijs dat hij niet kan voldoen zonder een wet te schenden, dan meldt hij dat onmiddellijk. Hij zet de dienst op verzoek over naar een inrichting waarin dat conflict niet kan ontstaan, op zijn kosten.","Alle verplichtingen in deze overeenkomst zijn resultaatsverbintenissen, behalve waar uitdrukkelijk een inspanning staat.","Bewijs: Leverancier overlegt bij de Inschrijving en daarna jaarlijks een verklaring van zijn bestuurder en een rapport van de Onafhankelijke Auditor over de wetgeving buiten de Europese Unie waaronder hij of een Groepsmaatschappij valt, met een overzicht van ontvangen Buitenlandse Bevelen."],"reden":"Frasen als voor zover de wet dat toelaat en redelijke inspanning maken een eis vrijblijvend. Dit artikel zorgt dat de leverancier zich nooit kan beroepen op een buitenlands bevel of een sanctie.","bron":"","afvalreden_niveau":"Onder niveau 1 is er geen buitenlands bevel dat persoonsgegevens kan raken.","afvalreden_tender":null,"vorm":"contract","letop":"geen","herkomst_intern":"redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (eisen.md N-6 en N-11; formule-leverancier-loopholes AB-6; contracten-A M22 lid 4; contracten-B 6)"},{"id":"meldplichten","soort":"artikel","hoofdstuk":"Soevereiniteit","titel":"Meldplichten","niveaus":[1,2,3,4],"tendersoorten":null,"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":"verwerker","voorwaardetekst":"Alleen als de leverancier persoonsgegevens verwerkt in opdracht (verwerker in de zin van AVG art. 28)."},"ondergrens":"AVG art. 33 lid 2 en art. 34 (alleen het deel over datalekken)","tekst":["Leverancier meldt binnen 24 uur aan het meldpunt van {{opdrachtgever}}: elk Buitenlands Bevel en elke dreiging daarvan, een wijziging van Zeggenschap, het verlies van een certificaat, elke Toegang die niet Goedgekeurde Toegang is, en elke gebeurtenis die een eis uit deze overeenkomst raakt.","Verbiedt een geheimhoudingsbevel een melding, dan gelden de volgende regels. (a) Leverancier vecht het bevel aan met alle beschikbare rechtsmiddelen. (b) Hij vermeldt vooraf in zijn Inschrijving dat hij {{opdrachtgever}} binnen 24 uur informeert zodra het verbod vervalt. (c) Elke [INVULLEN: aantal, voorstel 30] dagen laat hij een statutair bestuurder van Leverancier en van de uiteindelijke moedermaatschappij verklaren dat geen Buitenlands Bevel is ontvangen of uitgevoerd. (d) Blijft de verklaring uit, is ze gewijzigd of ingetrokken, dan geldt dat als melding van een Buitenlands Bevel.","Is binnen 10 werkdagen geen herstel, dan mag {{opdrachtgever}} ontbinden en volgt de exit met onmiddellijke overdracht van Gegevens.","Leverancier verzwijgt nooit een Buitenlands Bevel, een geheimhoudingsbevel of een wijziging van Zeggenschap. Wie meldt of weigert op grond van dit artikel, wordt door Leverancier niet benadeeld.","Een niet, niet tijdige of onvolledige melding is een Tekortkoming."],"reden":"Een meldplicht met het voorbehoud voor zover de wet dat toelaat is waardeloos als de wet juist melden verbiedt. Dit artikel vervangt de melding dan door een vaste verklaring van de bestuurders (warrant canary) en geeft een gevolg bij uitblijven.","bron":"","afvalreden_niveau":"Onder niveau 1 is er geen datalek, bevel of wijziging van zeggenschap om te melden.","afvalreden_tender":null,"vorm":"contract","letop":"alleen-verwerker","herkomst_intern":"redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (formule-leverancier-loopholes AB-3; eisen.md N-7; contracten-A M4; contracten-B 3)"},{"id":"opschortingsmiddel","soort":"artikel","hoofdstuk":"Soevereiniteit","titel":"Geen uitschakeling op afstand","niveaus":[2,3,4],"tendersoorten":null,"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["Leverancier, Groepsmaatschappijen en Onderaannemers kunnen de dienst, functies, licenties of Toegang van {{opdrachtgever}} niet op afstand uitschakelen, beperken, intrekken, vertragen of wijzigen zonder vooraf gegeven schriftelijke toestemming van {{opdrachtgever}}. Er is geen Opschortingsmiddel, of het staat uitsluitend onder controle van een partij in de Europese Unie die {{opdrachtgever}} heeft goedgekeurd.","De licentie is eeuwigdurend en onherroepelijk voor de gekochte of gebruikte versie. Ze blijft werken zonder verbinding met Leverancier of de fabrikant gedurende [INVULLEN: aantal, voorstel 24] maanden na intrekking, sanctie of beëindiging.","Updates komen uitsluitend vanuit een omgeving onder Zeggenschap van een partij in de Europese Unie, worden ondertekend door een partij in de Europese Unie en worden pas na [INVULLEN: aantal] dagen geleverd, zodat {{opdrachtgever}} ze kan tegenhouden.","Leverancier meldt direct elke sanctie, blokkade of exportbeperking van buiten de Europese Unie die de dienst, de licentie of de updates kan raken, en zet de dienst ononderbroken voort onder dezelfde voorwaarden. Hij stopt of beperkt de dienst nooit zonder voorafgaande schriftelijke toestemming van {{opdrachtgever}}.","Schending is een Tekortkoming die niet te herstellen is.","Bewijs: Leverancier overlegt een verklaring van zijn bestuurder en een rapport van de Onafhankelijke Auditor dat er geen Opschortingsmiddel bestaat, met een overzicht van de updatekanalen en de ondertekening ervan."],"reden":"Een kill switch of licentiecontrole is de snelste manier om een dienst stil te leggen als een buitenlandse overheid dat wil. Dit artikel sluit die route af, ook voor de fabrikant achter de leverancier.","bron":"","afvalreden_niveau":"Onder niveau 2 is een stopgezette dienst geen kritiek risico.","afvalreden_tender":null,"vorm":"contract","letop":"geen","herkomst_intern":"redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (eisen.md N-5; contracten-B 11 en 17; formule-leverancier-loopholes D-14, D-15)"},{"id":"jurisdictie-2","soort":"artikel","hoofdstuk":"Soevereiniteit","titel":"Blootstelling aan niet-EU-recht","niveaus":[2],"tendersoorten":null,"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["Leverancier legt in bijlage E vast aan welk recht van buiten de EER hij, zijn Groepsmaatschappijen en zijn Onderaannemers zijn onderworpen of kunnen worden gedwongen, welke Buitenlandse Bevelen hem kunnen treffen en welke technische, contractuele en organisatorische maatregelen de uitvoering daarvan voorkomen. Hij garandeert dat dit juist en volledig is.","Als minimum geldt: sleutelbeheer door {{opdrachtgever}} volgens artikel 'Versleuteling en sleutelbeheer', alle Gegevens op Locaties binnen de EER, en toepassing van de artikelen 'Verzoeken van buitenlandse autoriteiten' en 'Meldplichten'. Zonder die maatregelen is de verklaring ongeldig.","Leverancier vernieuwt de verklaring jaarlijks en binnen 10 werkdagen na elke wijziging in structuur, eigendom, financiering, licentie of Onderaannemers.","Leverancier draagt de bewijslast. Schending of onjuistheid is een Tekortkoming."],"reden":"Op niveau 2 mogen afhankelijkheden bestaan, maar ze moeten bekend en beheerst zijn. Een verklaring zonder minimum en zonder gevolg liet een leverancier onder de CLOUD Act toch volledig voldoen.","bron":"EU Cloud Sovereignty Framework, SEAL-2 en SOV-2","afvalreden_niveau":"Onder niveau 2 is een verklaring over niet-EU-recht niet nodig bij alleen openbare gegevens.","afvalreden_tender":"Valt af bij niveau 3 en 4; daar geldt de eis dat de leverancier in de EU is gevestigd.","vorm":"pve","letop":"kan-markt-beperken","herkomst_intern":"redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M3, contracten-B 30)"},{"id":"jurisdictie-3","soort":"artikel","hoofdstuk":"Soevereiniteit","titel":"Zeggenschap en rechtsmacht","niveaus":[3,4],"tendersoorten":null,"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["Leverancier is gevestigd in de Europese Unie, en elke Groepsmaatschappij en Onderaannemer die Toegang heeft of kan krijgen, of de dienst kan wijzigen of uitschakelen, is dat ook.","Geen persoon of onderneming buiten de Europese Unie, en geen met zo iemand verbonden partij, heeft Zeggenschap over Leverancier, die Groepsmaatschappijen en Onderaannemers, of over de dienst. Dat geldt tot de uiteindelijke zeggenschapshebber. Een tussenholding, nominee-constructie, minderheidsbelang met vetorecht of licentie- of beheerovereenkomst verandert dat niet.","Leverancier, de Groepsmaatschappijen en de Onderaannemers zijn niet onderworpen aan, en kunnen feitelijk niet worden gedwongen door, het recht van een staat buiten de Europese Unie op grond waarvan Gegevens, Sleutels of de werking van de dienst kunnen worden verkregen of beïnvloed. Dat geldt ook als een Groepsmaatschappij Gegevens of Sleutels in bezit, bewaring of beheer heeft ('possession, custody or control').","De dienst is technisch en juridisch zelfstandig. Er is geen operationele, technische (updates, sleutels, control plane, identiteit), financiële of juridische afhankelijkheid van een partij buiten de Europese Unie die Toegang, besluitvorming of beëindiging mogelijk maakt. Licentie- en managementovereenkomsten met de groep legt Leverancier vooraf voor aan {{opdrachtgever}} en ze maken deel uit van de controle.","Leverancier legt dit onderbouwd vast in bijlage E, met een rechtsopinie van een onafhankelijke jurist uit een lidstaat en een volledig overzicht van de eigendomsstructuur tot de uiteindelijke belanghebbenden. Hij vernieuwt dit jaarlijks en binnen 10 werkdagen na elke wijziging.","Leverancier draagt de bewijslast. Hij beroept zich niet op de uitleg van een buitenlandse autoriteit of een buitenlandse rechterlijke uitspraak.","Onjuistheid of onvolledigheid is een Tekortkoming die niet te herstellen is. {{opdrachtgever}} mag ontbinden zonder ingebrekestelling."],"reden":"Vanaf niveau 3 moeten EU-partijen de wezenlijke invloed hebben. Dat begint bij eigendom en rechtsmacht van de hele groep, niet alleen van de contractpartij. Een EU-bv met een buitenlandse moeder voldeed formeel aan de oude tekst.","bron":"EU Cloud Sovereignty Framework, SEAL-3, SOV-1 en SOV-2","afvalreden_niveau":"Onder niveau 3 is een vestiging en zeggenschap binnen de EU niet vereist.","afvalreden_tender":"Valt af bij niveau 2; daar volstaat de verklaring over niet-EU-recht.","vorm":"pve","letop":"kan-markt-beperken","herkomst_intern":"redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M3, contracten-B 13, eisen.md N-15)"},{"id":"zeggenschap","soort":"artikel","hoofdstuk":"Soevereiniteit","titel":"Wijziging van zeggenschap","niveaus":[3,4],"tendersoorten":null,"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["Leverancier meldt elke voorgenomen of feitelijke wijziging van Zeggenschap over Leverancier, een Groepsmaatschappij of een Onderaannemer, ook middellijk of in stappen. Hij meldt uiterlijk bij het sluiten van een daartoe strekkende overeenkomst, een openbaar bod of een melding aan een toezichthouder, en in elk geval ten minste [INVULLEN: aantal] maanden voor de wijziging.","Kan Leverancier wegens een wettelijke geheimhoudingsplicht of beursregels niet eerder melden, dan verklaart hij in zijn Inschrijving dat hij {{opdrachtgever}} binnen 24 uur informeert nadat die plicht vervalt. Lid 4 geldt dan alsof de melding tijdig was gedaan.","Komt of kan Zeggenschap, Toegang of een Kritieke Afhankelijkheid bij een persoon of onderneming buiten de Europese Unie komen (ook via een optie, converteerbare lening of vervreemdingsrecht), dan is dat een Tekortkoming zodra het is gebeurd, ook als het is gemeld.","{{opdrachtgever}} kan binnen [INVULLEN: aantal, voorstel 6] maanden na melding of kennisneming de overeenkomst geheel of gedeeltelijk, direct of per een door haar gekozen datum, buitengerechtelijk ontbinden, kosteloos en zonder schadeplicht. Leverancier zet de dienst voort tegen de bestaande prijs en voorwaarden tot het einde van de overstap, ten hoogste [INVULLEN: aantal, voorstel 12] maanden. De kosten van de overstap (migratie, parallel gebruik, herimplementatie) zijn voor Leverancier. Het exitplan in bijlage F geldt.","Tot {{opdrachtgever}} heeft besloten, schort Leverancier alle Toegang en overdracht aan de verkrijger op en blijven Gegevens, Sleutels en beheeromgevingen gescheiden van de verkrijger.","Overdracht, inbreng, splitsing of overname van de overeenkomst of van een deel van de dienst aan een partij buiten de Europese Unie, of aan een partij die door zo iemand wordt beheerst, is niet toegestaan.","Dit artikel laat de artikelen 'Opzegging en ontbinding' en 'Sancties' onverlet.","Bewijs: Leverancier overlegt bij de Inschrijving en bij elke melding een gewaarmerkt overzicht van de eigendomsstructuur tot de uiteindelijke natuurlijke personen, met een uittreksel uit het handelsregister en het UBO-register."],"reden":"Een overname kan het niveau van de dienst in een keer verlagen. De opdrachtgever moet er dan op tijd van weten, weg kunnen en kunnen voorkomen dat de nieuwe eigenaar ondertussen al toegang heeft.","bron":"EU Cloud Sovereignty Framework, SOV-1; Aanbestedingsleidraad ESB (Hilversum), eis 13 (overname)","afvalreden_niveau":"Onder niveau 3 is een meldplicht bij overname niet in verhouding tot het risico.","afvalreden_tender":null,"vorm":"pve","letop":"kan-markt-beperken","herkomst_intern":"redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M5, contracten-B 14, eisen.md N-12)"},{"id":"kettingbeding","soort":"artikel","hoofdstuk":"Soevereiniteit","titel":"Doorleggen aan onderaannemers","niveaus":[1,2,3,4],"tendersoorten":null,"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["Leverancier legt elke eis uit deze overeenkomst, met de artikelen 'Begrippen' en 'Geen omzeiling', schriftelijk en ongewijzigd op aan elke Onderaannemer, in elke schakel van de keten. Hij zorgt dat die Onderaannemer dit op zijn beurt doorlegt, voordat die Onderaannemer iets verricht of Toegang krijgt.","Leverancier staat voor de naleving door Onderaannemers als voor eigen handelen. Een Tekortkoming van een Onderaannemer is een Tekortkoming van Leverancier. Hij kan zich niet beroepen op overmacht of op de Onderaannemer.","Elke Onderaannemer verleent {{opdrachtgever}} rechtstreeks het recht om naleving te vorderen en te controleren. Leverancier zorgt dat de Onderaannemer dit aanvaardt.","Leverancier houdt een register van Onderaannemers bij, met naam, vestigingsland, uiteindelijke zeggenschapshebber, rol, soort Toegang en Locatie. {{opdrachtgever}} kan dat altijd inzien.","Kan een eis niet worden doorgelegd, dan wordt de Onderaannemer niet ingeschakeld. Een Onderaannemer die niet meer voldoet, vervangt Leverancier zonder uitstel, op zijn kosten en zonder onderbreking van de dienst."],"reden":"Een eis die alleen voor de contractpartij geldt, is te omzeilen door een onderaannemer. Een kettingbeding legt dezelfde eis op elke schakel.","bron":"","afvalreden_niveau":"Onder niveau 1 zet de leverancier geen onderaannemers in voor gegevens die bescherming vragen.","afvalreden_tender":null,"vorm":"contract","letop":"geen","herkomst_intern":"redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (formule-leverancier-loopholes AB-2; contracten-A M7; contracten-B 15)"},{"id":"subverwerkers-1","soort":"artikel","hoofdstuk":"Soevereiniteit","titel":"Subverwerkers en onderaannemers","niveaus":[1],"tendersoorten":null,"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":"verwerker","voorwaardetekst":"Alleen als de leverancier persoonsgegevens verwerkt in opdracht (verwerker in de zin van AVG art. 28)."},"ondergrens":"AVG art. 28 lid 2 en 4","tekst":["Leverancier schakelt uitsluitend de Onderaannemers in die in bijlage D staan, met naam, vestigingsstaat, staat van Zeggenschap, taak, Locatie en de volgende schakel in de keten. Elke Groepsmaatschappij met Toegang is ook een Onderaannemer.","Leverancier meldt een nieuwe of gewijzigde Onderaannemer ten minste [INVULLEN: aantal] dagen vooraf. {{opdrachtgever}} kan bezwaar maken. Is het bezwaar niet opgelost, dan mag {{opdrachtgever}} de overeenkomst kosteloos opzeggen per de datum van de wijziging.","Leverancier legt Onderaannemers dezelfde verplichtingen op volgens artikel 'Doorleggen aan onderaannemers', blijft volledig verantwoordelijk en is voor hen onbeperkt aansprakelijk voor een Tekortkoming.","Bewijs: Leverancier overlegt bijlage D met een uittreksel uit het handelsregister van elke Onderaannemer en de overeenkomst waarin de verplichtingen zijn doorgelegd."],"reden":"De AVG staat algemene toestemming met bezwaarrecht toe. Dat past bij lage impact, mits het bezwaar een gevolg heeft en de keten volledig in beeld is.","bron":"AVG art. 28 lid 2 en 4; Aanbestedingsleidraad ESB (Hilversum), par. 2.7.6.3","afvalreden_niveau":"Onder niveau 1 is er geen subverwerker van persoonsgegevens.","afvalreden_tender":"Valt af bij niveau 2 en hoger; daar geldt de versie met onderaannemers en soevereiniteit.","vorm":"contract","letop":"alleen-verwerker","herkomst_intern":"redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M7)"},{"id":"subverwerkers-2","soort":"artikel","hoofdstuk":"Soevereiniteit","titel":"Subverwerkers en onderaannemers","niveaus":[2,3,4],"tendersoorten":null,"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":"verwerker","voorwaardetekst":"Alleen als de leverancier persoonsgegevens verwerkt in opdracht (verwerker in de zin van AVG art. 28)."},"ondergrens":"AVG art. 28 lid 2 en 4","tekst":["Leverancier schakelt uitsluitend de Onderaannemers in die in bijlage D staan, met naam, rechtsvorm, nummer in het handelsregister, vestigingsstaat, staat en natuurlijke personen van Zeggenschap, taak, Locatie van verwerking en van Toegang, en de volgende schakel in de keten. Elke Groepsmaatschappij met Toegang is ook een Onderaannemer, evenals elke leverancier van onderdelen, software, hardware of diensten waarmee Gegevens, metagegevens of logs zichtbaar worden.","Een nieuwe of andere Onderaannemer, of een wijziging van taak, Locatie of Zeggenschap bij een Onderaannemer, vereist de vooraf gegeven schriftelijke toestemming van {{opdrachtgever}} per geval. {{opdrachtgever}} beslist binnen [INVULLEN: aantal] weken na een volledige aanvraag. Zwijgen is weigeren. Een algemene of vooraf gegeven toestemming, ook in een verwerkersovereenkomst, is nietig.","{{opdrachtgever}} mag weigeren zonder opgave van redenen als de Onderaannemer niet voldoet aan de artikelen over Locatie, Zeggenschap en rechtsmacht of Versleuteling. Bij weigering zet Leverancier de dienst voort zonder die Onderaannemer.","Leverancier legt Onderaannemers dezelfde verplichtingen op volgens artikel 'Doorleggen aan onderaannemers' en staat voor hen in. Het aansprakelijkheidsplafond uit de algemene voorwaarden geldt niet voor schade door een Tekortkoming van een Onderaannemer in de artikelen over Locatie, Sleutels, Buitenlands Bevel, Zeggenschap en Toegang.","Kan een Onderaannemer die verplichtingen niet of niet langer nakomen, dan beëindigt Leverancier zijn inschakeling zonder uitstel en vervangt hij hem door een Onderaannemer die wel voldoet, op eigen kosten en zonder onderbreking van de dienst.","{{opdrachtgever}} mag de naleving ook bij Onderaannemers controleren. Wijziging van Zeggenschap bij een Onderaannemer valt onder artikel 'Wijziging van zeggenschap'."],"reden":"De keten bepaalt het werkelijke niveau. Toestemming per geval voorkomt dat een nieuwe schakel het niveau ongemerkt verlaagt. Een Onderaannemer is breder dan een subverwerker en omvat de eigen groep van de leverancier.","bron":"AVG art. 28 lid 2 en 4; EU Cloud Sovereignty Framework, SOV-5","afvalreden_niveau":"Onder niveau 2 geldt de lichtere variant met alleen subverwerkers.","afvalreden_tender":"Valt af bij niveau 1; daar geldt de lichtere variant.","vorm":"contract","letop":"alleen-verwerker","herkomst_intern":"redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M7, contracten-B 15)"},{"id":"keten-3","soort":"artikel","hoofdstuk":"Soevereiniteit","titel":"Inzicht in de keten","niveaus":[3],"tendersoorten":null,"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["Leverancier levert een overzicht van alle softwareonderdelen en diensten van derden waarvan de dienst afhankelijk is (software bill of materials). Per onderdeel noemt het de leverancier, de staat van Zeggenschap, de versie, de licentie en de Locatie van Gegevens, Toegang en beheer, en of het een Kritieke Afhankelijkheid is.","Leverancier werkt het overzicht binnen 5 werkdagen bij elke wezenlijke wijziging bij en laat de juistheid jaarlijks verifiëren door een Onafhankelijke Auditor.","Een onjuist of onvolledig overzicht is een Tekortkoming."],"reden":"GIBIT 2025 kent een software bill of materials die ook de locatie van data beschrijft. Hier is die nodig om afhankelijkheden buiten de EU te zien. Zonder verificatie en termijn is de opgave van de leverancier zelf het enige bewijs.","bron":"GIBIT 2025 art. 25; EU Cloud Sovereignty Framework, SOV-5","afvalreden_niveau":"Onder niveau 3 is een overzicht van softwareonderdelen en diensten van derden niet vereist.","afvalreden_tender":"Valt af bij niveau 4; daar geldt de zwaardere keteneis.","vorm":"pve","letop":"kan-markt-beperken","herkomst_intern":"redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M21)"},{"id":"keten-4","soort":"artikel","hoofdstuk":"Soevereiniteit","titel":"Keten zonder kritieke afhankelijkheden buiten de EU","niveaus":[4],"tendersoorten":null,"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["Leverancier levert een overzicht van alle hardware, software, diensten en personen van derden waarvan de dienst afhankelijk is, met per onderdeel de herkomst, de staat van Zeggenschap van de leverancier ervan, de Locatie en de vervangbaarheid. Hij werkt het overzicht binnen 5 werkdagen bij elke wijziging bij.","De dienst heeft geen Kritieke Afhankelijkheid van een partij die niet voldoet aan artikel 'Zeggenschap en rechtsmacht', of waarvan Toegang of ingreep door een staat buiten de Europese Unie mogelijk is. Leverancier verklaart dit in bijlage E.","Leverancier zorgt dat {{opdrachtgever}} de dienst zelfstandig of via een derde in de Europese Unie kan voortzetten. Daartoe stelt hij op eigen kosten de broncode, de bouw- en implementatiemiddelen, de configuratie, de infrastructuur als code en de documentatie in bewaring bij een door {{opdrachtgever}} goedgekeurde escrowhouder. Die is gevestigd in de Europese Unie en voldoet aan artikel 'Zeggenschap en rechtsmacht'.","Leverancier werkt de bewaargeving bij elke wezenlijke wijziging bij, en ten minste elk kwartaal, en laat jaarlijks door een Onafhankelijke Auditor verifiëren dat de stukken volledig zijn en een werkende dienst opleveren.","De escrowhouder geeft de stukken vrij bij faillissement, surseance, staking van de dienst, een wijziging van Zeggenschap in strijd met dit contract, een sanctie of een Tekortkoming. {{opdrachtgever}} krijgt daarvoor nu een eeuwigdurend, onherroepelijk gebruiksrecht, ook voor aanpassing en gebruik door derden. Sleutels zijn geen onderdeel van de bewaargeving."],"reden":"Dit is de definitie van SEAL-4. De Europese Commissie noemt dit niveau nu moeilijk haalbaar; vraag het alleen als het echt nodig is. De keuze tussen open source of escrow is geschrapt: een leverancier kiest anders de zwakste.","bron":"EU Cloud Sovereignty Framework, SEAL-4, SOV-5 en SOV-6","afvalreden_niveau":"Onder niveau 4 is een volledige ketenanalyse met kritieke afhankelijkheden niet in verhouding tot het risico.","afvalreden_tender":"Valt af bij niveau 1 tot en met 3.","vorm":"pve","letop":"kan-markt-beperken","herkomst_intern":"redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M14, contracten-B 23 en 25)"},{"id":"dataoverdracht","soort":"artikel","hoofdstuk":"Exit","titel":"Overdracht van gegevens","niveaus":[0,1,2,3,4],"tendersoorten":null,"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["Leverancier geeft {{opdrachtgever}} op elk moment kosteloos Toegang tot alle Gegevens, ook bij een geschil of uitblijven van betaling. Op verzoek levert hij binnen 5 werkdagen een volledige kopie in een open, gedocumenteerd en machineleesbaar formaat dat {{opdrachtgever}} kiest en dat zonder Leverancier bruikbaar is. Daarbij horen metagegevens, schema's, logbestanden en configuraties, zodat de dienst elders zonder verlies van functionaliteit kan doorgaan.","Leverancier heeft geen retentie-, opschortings- of verrekeningsrecht ten aanzien van Gegevens, Sleutels, de dienst of de overstap.","Na het einde van de overeenkomst draagt Leverancier alle Gegevens binnen [INVULLEN: termijn] kosteloos over. Daarna verleent hij gedurende [INVULLEN: aantal] maanden medewerking aan de overstap, tegen de tarieven uit het prijzenblad.","Leverancier houdt geen kopie, ook niet bij een Groepsmaatschappij of Onderaannemer.","Bewijs: Leverancier voert jaarlijks een testexport uit met {{opdrachtgever}} erbij en overlegt het testrapport, de lijst van overgedragen Gegevens en een verklaring van zijn bestuurder dat geen kopie achterblijft."],"reden":"Zonder eigen gegevens kan de opdrachtgever niet overstappen. Hilversum en GIBIT regelen dit kosteloos. Zonder verbod op achterhouden en zonder een volledig begrip van gegevens zit er een gat in de uitstap.","bron":"Aanbestedingsleidraad ESB (Hilversum), eis 12; GIBIT 2025 art. 22","afvalreden_niveau":"Valt niet af op niveau: geldt vanaf niveau 0, dus bij elk niveau.","afvalreden_tender":null,"vorm":"contract","letop":"geen","herkomst_intern":"redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M15, contracten-B 29)"},{"id":"exitplan-1","soort":"artikel","hoofdstuk":"Exit","titel":"Exitplan","niveaus":[1,2],"tendersoorten":null,"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["Leverancier legt binnen 30 dagen na ondertekening een exitplan voor als bijlage F. Het plan is pas bindend na schriftelijke goedkeuring door {{opdrachtgever}}. Zonder goedkeuring geldt een door {{opdrachtgever}} vastgesteld plan.","Het plan beschrijft hoe de dienst doorgaat bij einde van de overeenkomst, faillissement, overname, ontbinding, staking van de dienst, wijziging van Zeggenschap en uitval van een Kritieke Afhankelijkheid, met stappen, termijnen, kosten en rollen.","Leverancier zet de dienst voort en werkt mee aan de overstap gedurende [INVULLEN: aantal] maanden na het einde of de ontbinding, onder de voorwaarden van deze overeenkomst en tegen de tarieven uit het prijzenblad. Hij mag de dienst of de medewerking niet opschorten of weigeren, ook niet bij een geschil of niet-betaling.","Partijen toetsen het plan jaarlijks op papier. Leverancier herstelt gebreken binnen [INVULLEN: termijn].","Bewijs: Leverancier overlegt het goedgekeurde exitplan en het verslag van de jaarlijkse toets."],"reden":"Hilversum eist een uitgewerkte exitstrategie. Het Rijk verplicht sinds juli 2026 een exitplan voor belangrijke clouddiensten. Een plan van de leverancier zelf zonder goedkeuring en zonder voortzettingsplicht is waardeloos.","bron":"Aanbestedingsleidraad ESB (Hilversum), eis 13; GIBIT 2025 art. 29; Rijksoverheid cloudbeleid 3 juli 2026; Data Act hoofdstuk VI (alleen op naam)","afvalreden_niveau":"Onder niveau 1 is een exitplan niet nodig bij alleen openbare gegevens.","afvalreden_tender":"Valt af bij niveau 3 en 4; daar geldt het uitgebreide exitplan.","vorm":"pve","letop":"geen","herkomst_intern":"redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M16, contracten-B 22)"},{"id":"exitplan-3","soort":"artikel","hoofdstuk":"Exit","titel":"Exitplan","niveaus":[3,4],"tendersoorten":null,"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["Leverancier legt binnen 30 dagen na ondertekening een exitplan voor als bijlage F. Het plan is pas bindend na schriftelijke goedkeuring door {{opdrachtgever}}. Zonder goedkeuring geldt een door {{opdrachtgever}} vastgesteld plan.","Het plan beschrijft hoe de dienst doorgaat bij einde van de overeenkomst, faillissement, overname, ontbinding, staking van de dienst, wijziging van Zeggenschap, een Buitenlands Bevel, een sanctie en uitval van een Kritieke Afhankelijkheid, met stappen, termijnen, kosten en rollen. Het legt uit hoe de dienst binnen [INVULLEN: termijn] volledig overgaat naar {{opdrachtgever}} of een door haar aangewezen partij in de Europese Unie, met alle Gegevens, configuraties, infrastructuur als code, bouw- en deploymentomgeving, documentatie, licenties en kennisoverdracht.","Leverancier zet de dienst voort en werkt mee aan de overstap gedurende [INVULLEN: aantal] maanden na het einde of de ontbinding, onder de voorwaarden van deze overeenkomst en tegen de tarieven uit het prijzenblad. Hij mag de dienst of de medewerking niet opschorten of weigeren, ook niet bij een geschil of niet-betaling. Hij doet afstand van retentie-, opschortings- en verrekeningsrechten.","Partijen testen het plan jaarlijks, waaronder het werkelijk voortzetten van de dienst door {{opdrachtgever}} of een derde op een testomgeving in de Europese Unie binnen [INVULLEN: termijn]. De kosten van de test zijn voor Leverancier. Hij herstelt gebreken binnen [INVULLEN: termijn]. Bij niet tijdig herstel geldt artikel 'Sancties'.","Een exitplan geldt voor elk contract op dit niveau, ongeacht het aantal applicaties.","Bewijs: Leverancier overlegt het goedgekeurde exitplan en het rapport van de jaarlijkse test, met de gemeten tijd van overname, en een verklaring van de Onafhankelijke Auditor over de test."],"reden":"Bij kritieke processen is een plan op papier niet genoeg. Een jaarlijkse test laat zien of overstappen werkelijk kan. De omvang van de inkoop verandert niets aan het risico van de gegevens.","bron":"Aanbestedingsleidraad ESB (Hilversum), eis 13; GIBIT 2025 art. 29; Rijksoverheid cloudbeleid 3 juli 2026; EU Cloud Sovereignty Framework, SOV-4","afvalreden_niveau":"Onder niveau 3 volstaat het eenvoudige exitplan.","afvalreden_tender":"Valt af bij niveau 1 en 2; daar geldt het eenvoudige exitplan.","vorm":"pve","letop":"kan-markt-beperken","herkomst_intern":"redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M16, contracten-B 7 en 22)"},{"id":"vernietiging","soort":"artikel","hoofdstuk":"Exit","titel":"Vernietiging van gegevens","niveaus":[1,2,3,4],"tendersoorten":null,"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":"verwerker","voorwaardetekst":"Alleen als de leverancier persoonsgegevens verwerkt in opdracht (verwerker in de zin van AVG art. 28)."},"ondergrens":"AVG art. 28 lid 3 onder g","tekst":["Leverancier vernietigt alle Gegevens, ook in back-ups, kopieën, logbestanden, afgeleide gegevens en bij Groepsmaatschappijen en Onderaannemers, binnen [INVULLEN: termijn] nadat {{opdrachtgever}} schriftelijk heeft bevestigd dat de overdracht volledig en bruikbaar is, en niet eerder.","Leverancier bevestigt de vernietiging schriftelijk, ondertekend door een bestuurder. Bij niveau 3 en 4 laat hij dat verifiëren door een Onafhankelijke Auditor.","Leverancier houdt geen kopie, ook niet op grond van een Buitenlands Bevel of een verzoek van een Groepsmaatschappij. Alleen een rechter van een lidstaat kan bewaring verplichten, en dan eerst na informatie aan {{opdrachtgever}}.","Sleutels worden vernietigd, niet overgedragen, zodra {{opdrachtgever}} dat verlangt. De bewaarde Gegevens zijn dan onleesbaar."],"reden":"De AVG laat de opdrachtgever kiezen tussen teruggave en wissen. Een schriftelijke bevestiging maakt het controleerbaar. Vernietigen voordat de overdracht is gelukt kan juist tot verlies leiden.","bron":"AVG art. 28 lid 3 onder g; GIBIT 2025 art. 22","afvalreden_niveau":"Onder niveau 1 zijn er geen persoonsgegevens die vernietigd moeten worden.","afvalreden_tender":null,"vorm":"contract","letop":"alleen-verwerker","herkomst_intern":"redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M15)"},{"id":"prijs","soort":"artikel","hoofdstuk":"Financieel en juridisch","titel":"Prijs en facturering","niveaus":[0,1,2,3,4],"tendersoorten":null,"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["De prijzen in het prijzenblad van de Inschrijving omvatten alle kosten van de naleving van deze overeenkomst. Dat zijn onder meer de eisen aan Locatie, Toegang, Sleutelbeheer, Onderaannemers, controle, exit en het vervangen van Onderaannemers.","Een prijsverhoging wegens een wijziging van recht, Onderaannemers, Locaties of Zeggenschap is uitgesloten, tenzij {{opdrachtgever}} die vooraf schriftelijk heeft aanvaard.","Leverancier factureert [INVULLEN: moment en wijze]. Een betaling of factuur is geen erkenning dat is nagekomen."],"reden":"Vast onderdeel van elke overeenkomst. Zonder lid 1 en 2 kan de leverancier de kosten van de soevereiniteitseisen later doorberekenen.","bron":"Den Haag conceptovereenkomst e-depot art. 4 en 5","afvalreden_niveau":"Valt niet af op niveau: geldt vanaf niveau 0, dus bij elk niveau.","afvalreden_tender":null,"vorm":"contract","letop":"geen","herkomst_intern":"redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M32)"},{"id":"aansprakelijkheid","soort":"artikel","hoofdstuk":"Financieel en juridisch","titel":"Aansprakelijkheid en verzekering","niveaus":[0,1,2,3,4],"tendersoorten":null,"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["Voor aansprakelijkheid gelden de algemene voorwaarden uit artikel 'Toepasselijke voorwaarden', tenzij hier anders is bepaald: [INVULLEN: afwijking of 'geen'].","Het aansprakelijkheidsplafond uit de algemene voorwaarden geldt niet voor schade door (a) een Tekortkoming in de artikelen over Locatie, Toegang, Sleutels, Zeggenschap en rechtsmacht, Buitenlands Bevel, Onderaannemers, Gebruik van gegevens, Geheimhouding, Meldplichten, of Geen uitschakeling op afstand, voor zover die in deze overeenkomst staan, (b) een Buitenlands Bevel of sanctie die Leverancier, een Groepsmaatschappij of een Onderaannemer heeft uitgevoerd, (c) opzet of bewuste roekeloosheid van Leverancier, zijn leidinggevenden of Onderaannemers, en (d) de vrijwaring en de boeten uit artikel 'Sancties'. Voor die schade is Leverancier onbeperkt aansprakelijk, met boeten en kosten van toezichthouders, melding van datalekken, herstel en overstap.","Voor overige schade geldt een maximum van [INVULLEN: aantal] maal de jaarvergoeding per gebeurtenis, met een ondergrens van [INVULLEN: bedrag].","Leverancier is en blijft verzekerd tegen beroepsaansprakelijkheid en cyberrisico's voor ten minste [INVULLEN: bedrag] per gebeurtenis en per jaar. De dekking omvat gegevensverlies, boeten voor zover wettelijk verzekerbaar en schade door een Buitenlands Bevel. De verzekeraar is gevestigd in de Europese Unie. Leverancier toont de polis jaarlijks aan."],"reden":"GIBIT 2025 beperkt overige schade tot tweemaal de jaarvergoeding per gebeurtenis. Bij gevoelige gegevens en soevereiniteitsschendingen staat de schade daar niet mee in verhouding. Het hogere bedrag is een keuze voor de jurist.","bron":"GIBIT 2025 art. 17 en 18; Aanbestedingsleidraad ESB (Hilversum), par. 3.6.1","afvalreden_niveau":"Valt niet af op niveau: geldt vanaf niveau 0, dus bij elk niveau.","afvalreden_tender":null,"vorm":"contract","letop":"geen","herkomst_intern":"redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M10, contracten-B 21, eisen.md N-9)"},{"id":"sancties","soort":"artikel","hoofdstuk":"Financieel en juridisch","titel":"Sancties","niveaus":[0,1,2,3,4],"tendersoorten":null,"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["Bij een Tekortkoming herstelt Leverancier binnen 5 werkdagen en rapporteert hij volledig. Hij verbeurt daarbij een boete van [INVULLEN: bedrag] per dag dat de Tekortkoming voortduurt.","Voor een Tekortkoming in een verplichting over Locatie, Toegang, Sleutels, Zeggenschap, Buitenlands Bevel, Onderaannemers, Personeel, Gebruik van gegevens, Geheimhouding, Meldplichten, Controle of Geen uitschakeling op afstand, voor zover die verplichtingen in deze overeenkomst staan, verbeurt Leverancier zonder ingebrekestelling een direct opeisbare boete van [INVULLEN: bedrag] per gebeurtenis, of [INVULLEN: percentage] van de jaarwaarde van de overeenkomst als dat meer is. Elk afzonderlijk geval van Toegang, doorgifte, wijziging of onjuiste verklaring is een gebeurtenis.","De boete komt bovenop nakoming en laat het recht op volledige schadevergoeding onverlet. De rechter kan de boete alleen matigen voor zover de wet dat dwingend toelaat.","{{opdrachtgever}} mag haar betalingen opschorten en de overeenkomst geheel of gedeeltelijk buitengerechtelijk ontbinden, zonder dat Leverancier schadevergoeding of boete kan vorderen. Ze behoudt het recht op de dienst tijdens de exit.","Bij ontbinding of beëindiging wegens een Tekortkoming zet Leverancier de dienst voort en werkt hij mee aan de overstap gedurende [INVULLEN: aantal, voorstel 24] maanden, tegen de oude prijs en op zijn kosten. Dat geldt ook als hij de dienst door een Buitenlands Bevel of sanctie niet kan voortzetten.","Leverancier vrijwaart {{opdrachtgever}} voor alle schade, boeten, kosten en claims van derden, waaronder betrokkenen en toezichthouders, die uit een Tekortkoming voortvloeien.","Leverancier draagt de bewijslast dat hij heeft voldaan. Hij kan zich niet beroepen op overmacht, buitenlands recht, een Buitenlands Bevel, een bepaling in een licentie of onlinevoorwaarden, of het handelen van een Groepsmaatschappij of Onderaannemer.","Een onjuiste verklaring in de Inschrijving of tijdens de looptijd geeft {{opdrachtgever}} daarnaast het recht Leverancier uit te sluiten van de lopende procedure en, voor zover het aanbestedingsrecht dat toestaat, van latere procedures."],"reden":"Zonder sanctie is een eis een wens. Alleen geheimhouding had een boete en ontbinding dekte niet alle soevereiniteitsartikelen. Dit artikel is het centrale stelsel van herstel, boete, opschorting, ontbinding en exit op kosten van de leverancier. Bedragen zijn invulpunten.","bron":"","afvalreden_niveau":"Valt niet af op niveau: geldt vanaf niveau 0, dus bij elk niveau.","afvalreden_tender":null,"vorm":"contract","letop":"geen","herkomst_intern":"redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M10; eisen.md N-8; formule-leverancier-loopholes AB-5 S-1 t/m S-6)"},{"id":"overdracht","soort":"artikel","hoofdstuk":"Financieel en juridisch","titel":"Overdracht van de overeenkomst","niveaus":[0,1,2,3,4],"tendersoorten":null,"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["Overdracht, inbreng, splitsing, cessie, uitbesteding of overname van de overeenkomst, de dienst of een deel daarvan, ook binnen de groep van Leverancier, vereist de vooraf gegeven schriftelijke toestemming van {{opdrachtgever}}.","Zonder zo'n toestemming is elke overdracht ongeldig. {{opdrachtgever}} mag daarbij ontbinden en Leverancier verbeurt de boete uit artikel 'Sancties'.","Zonder toestemming van {{opdrachtgever}} geeft Leverancier de verkrijger geen Toegang tot Gegevens, Sleutels of beheeromgevingen."],"reden":"Een overdracht binnen de groep of een bedrijfsoverdracht kan de leverancier vervangen door een partij die niet aan de eisen voldoet. Het aanbestedingsrecht legt aan vervanging na gunning eigen grenzen.","bron":"","afvalreden_niveau":"Valt niet af op niveau: geldt vanaf niveau 0, dus bij elk niveau.","afvalreden_tender":null,"vorm":"contract","letop":"geen","herkomst_intern":"redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (eisen.md N-12; contracten-B 14; formule-leverancier-loopholes AB-3 lid 3)"},{"id":"beeindiging-0","soort":"artikel","hoofdstuk":"Financieel en juridisch","titel":"Opzegging en ontbinding","niveaus":[0,1],"tendersoorten":null,"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["Voor opzegging en ontbinding gelden de algemene voorwaarden uit artikel 'Toepasselijke voorwaarden', voor zover dit artikel niet anders bepaalt.","Leverancier mag de overeenkomst niet opzeggen of beëindigen wegens een geschil, en geen dienst of medewerking opschorten of achterhouden, voordat de overdracht van Gegevens volgens artikel 'Overdracht van gegevens' is afgerond.","{{opdrachtgever}} mag de overeenkomst direct ontbinden als Leverancier de Gegevens gebruikt voor een ander doel dan de dienst of een verplichting uit de artikelen 'Geheimhouding' of 'Overdracht van gegevens' schendt."],"reden":"Voor lage niveaus volstaan de standaardregels, met twee aanvullingen: de leverancier kan de gegevens niet gijzelen en misbruik is altijd een reden om te ontbinden.","bron":"GIBIT 2025 art. 27","afvalreden_niveau":"Valt niet af op niveau: geldt vanaf niveau 0, dus bij elk niveau.","afvalreden_tender":"Valt af bij niveau 2 en hoger; daar geldt de versie met het niveau als kern van het contract.","vorm":"contract","letop":"geen","herkomst_intern":"redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M8)"},{"id":"beeindiging-2","soort":"artikel","hoofdstuk":"Financieel en juridisch","titel":"Opzegging en ontbinding","niveaus":[2,3,4],"tendersoorten":null,"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["Voor opzegging en ontbinding gelden de algemene voorwaarden uit artikel 'Toepasselijke voorwaarden', voor zover dit artikel niet anders bepaalt.","{{opdrachtgever}} mag de overeenkomst geheel of gedeeltelijk, buitengerechtelijk en met onmiddellijke ingang ontbinden, kosteloos en zonder ingebrekestelling of schadeplicht, als Leverancier tekortschiet in een verplichting uit de hoofdstukken Gegevens, Beveiliging en continuiteit, Soevereiniteit of Exit, of in het artikel 'Plaats van verwerking'. Dat geldt ook als de tekortkoming voortvloeit uit een Buitenlands Bevel, een sanctie, een overheidsmaatregel of de handelwijze van een Onderaannemer of Groepsmaatschappij. Dat zijn nooit overmacht.","{{opdrachtgever}} mag ook ontbinden als een verklaring of bijlage van Leverancier, ook in de Inschrijving, niet juist of niet volledig blijkt, ook als Leverancier dat niet wist, of als de Zeggenschap verandert in strijd met artikel 'Wijziging van zeggenschap'.","Een herstelbare Tekortkoming herstelt Leverancier binnen 5 werkdagen na kennisgeving. Daarna kan de ontbinding zonder verdere ingebrekestelling volgen.","Vermoedt {{opdrachtgever}} een Tekortkoming, dan mag zij de Toegang van Leverancier tot Gegevens en de Verwerking opschorten of beperken. Leverancier mag de dienst dan niet opschorten en heeft geen retentierecht op Gegevens, Sleutels of de overstap.","Bij ontbinding betaalt Leverancier het vooruitbetaalde deel voor de periode na de ontbinding terug. De artikelen over exit, vernietiging, geheimhouding en aansprakelijkheid blijven gelden. Leverancier zet de dienst voort tijdens de overstap volgens artikel 'Sancties'."],"reden":"De soevereiniteitseisen zijn de reden voor dit niveau. Schending moet daarom einde contract kunnen betekenen. De oude tekst noemde alleen een deel van de artikelen; sleutels, personeel, audit en exit stonden er niet in.","bron":"GIBIT 2025 art. 27; EU Cloud Sovereignty Framework (niveau als kern van de opdracht)","afvalreden_niveau":"Onder niveau 2 is het niveau nog niet de kern van het contract en volstaan de algemene voorwaarden.","afvalreden_tender":null,"vorm":"contract","letop":"geen","herkomst_intern":"redteam 9 dec 2026 (contracten-A, contracten-B, eisen.md, formule-leverancier-loopholes.md) (contracten-A M8, contracten-B 6)"},{"id":"soc-continuiteit-zorg","soort":"artikel","hoofdstuk":"Specifiek voor deze tendersoort","titel":"Continuïteit van zorg bij einde of overdracht","niveaus":[1,2,3,4],"tendersoorten":["soc-wmo","soc-jeugd","soc-beschermd","soc-schuld","soc-reintegratie","soc-wmo-vervoer"],"datasoorten":null,"wettelijk":{"altijd":true,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"Wmo 2015 art. 2.3.1 en 2.3.2; Jeugdwet art. 2.3","tekst":["In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.","Leverancier zet de zorg of hulp en de dossierfunctie voor lopende cliënten voort tot een nieuwe aanbieder die heeft overgenomen en de overdracht is geslaagd. Een maximumtermijn geldt niet. Besluit of handelen van een groepsmaatschappij, zoals een sanctie of het stopzetten van een product, ontslaat Leverancier hier niet van.","Leverancier draagt het cliëntdossier op verzoek van {{opdrachtgever}} of de nieuwe aanbieder over, in een open, gedocumenteerd formaat met alle metagegevens en zonder kosten. Is er geen toestemming van de cliënt of geen wettelijke grondslag, dan beslist {{opdrachtgever}}. Leverancier beslist hierover niet.","Na beëindiging bewaart een Europese leverancier het dossier voor de resterende wettelijke termijn, op kosten van Leverancier, uitsluitend binnen de EU en onder alle eisen van het niveau van deze overeenkomst.","Bewijs: Leverancier overlegt bij inschrijving het overdrachtsplan en voert het jaarlijks als test uit. Een onafhankelijke auditor in de EU controleert de uitkomst.","Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."],"reden":"Een cliënt mag niet zonder hulp vallen omdat een contract eindigt. De gemeente heeft een zorgplicht, dus de overdracht moet in het contract staan.","bron":"Wmo 2015 art. 2.3.1 en 2.3.2 (zorgplicht gemeente); Jeugdwet art. 2.3 (voorzieningen jeugdhulp)","afvalreden_niveau":"Onder niveau 1 is er geen cliëntenzorg om voort te zetten.","afvalreden_tender":"Alleen bij zorg en hulp aan cliënten (sociaal domein); anders is er geen zorgplicht.","vorm":"contract","letop":"geen","herkomst_intern":""},{"id":"soc-bewaartermijn-dossier","soort":"artikel","hoofdstuk":"Specifiek voor deze tendersoort","titel":"Bewaartermijn en vernietiging cliëntdossier","niveaus":[1,2,3,4],"tendersoorten":["soc-wmo","soc-jeugd","soc-beschermd","soc-jgz","soc-ggd","soc-veilig-thuis"],"datasoorten":null,"wettelijk":{"altijd":true,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"Burgerlijk Wetboek art. 7:454 lid 3; AVG art. 5 lid 1 onder e","tekst":["In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.","Leverancier bewaart het dossier ten minste 20 jaar na de laatste wijziging, tenzij een andere wettelijke termijn geldt. Leverancier bewaart het uitsluitend binnen de EU, ook metagegevens, logbestanden en back-ups, onder alle eisen die voor het hoogste niveau van deze overeenkomst gelden.","Beëindiging van de overeenkomst, of van het product door een groepsmaatschappij, verkort de bewaartermijn niet. Bij beëindiging draagt Leverancier het dossier over aan een door {{opdrachtgever}} aangewezen Europese leverancier. De kosten zijn voor Leverancier.","Leverancier vernietigt het dossier na de termijn alleen op schriftelijke opdracht van {{opdrachtgever}}, inclusief alle kopieën, back-ups en afgeleiden, ook bij onderaannemers. Een andere bepaling over vernietiging, ook in het artikel Vernietiging, gaat hier niet boven.","Alleen personen die {{opdrachtgever}} heeft aangewezen hebben toegang. Geen andere partij, daaronder begrepen Leverancier, groepsmaatschappijen en onderaannemers, heeft toegang.","Bewijs: Leverancier overlegt bij inschrijving de bewaarlocaties. Een onafhankelijke auditor in de EU controleert bewaring en vernietiging jaarlijks.","Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."],"reden":"Hulpverleners moeten het dossier bewaren, ook als de overeenkomst eindigt. Dit bepaalt hoe lang de opslag en de exitregeling moeten werken.","bron":"Burgerlijk Wetboek art. 7:454 lid 3 (WGBO, bewaartermijn 20 jaar); AVG art. 5 lid 1 onder e","afvalreden_niveau":"Onder niveau 1 zijn er geen persoonlijke cliëntdossiers.","afvalreden_tender":"Alleen waar cliëntdossiers ontstaan; bij andere inkopen is er geen medisch of zorgdossier.","vorm":"contract","letop":"geen","herkomst_intern":""},{"id":"soc-beroepsgeheim","soort":"artikel","hoofdstuk":"Specifiek voor deze tendersoort","titel":"Beroepsgeheim en geheimhoudingsverklaring medewerkers","niveaus":[1,2,3,4],"tendersoorten":["soc-wmo","soc-jeugd","soc-beschermd","soc-jgz","soc-ggd","soc-veilig-thuis","soc-schuld","soc-clientondersteuning"],"datasoorten":null,"wettelijk":{"altijd":true,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"Burgerlijk Wetboek art. 7:457; Wetboek van Strafrecht art. 272","tekst":["In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.","Leverancier legt een geheimhoudingsplicht op aan iedereen die toegang heeft of toegang kan krijgen tot cliëntgegevens, ook als die persoon er normaal niet mee werkt, zoals support en beheer. Dit geldt ook voor personeel van groepsmaatschappijen en onderaannemers. De plicht gaat minstens zo ver als het beroepsgeheim.","Leverancier overlegt binnen 5 werkdagen na verzoek de getekende verklaringen aan {{opdrachtgever}}, zonder redactie, en vernieuwt ze elk jaar.","Leverancier is hoofdelijk aansprakelijk voor schending door al deze personen. Per schending betaalt Leverancier een boete van € [INVULLEN: bedrag].","Een medewerker buiten de EU, of een medewerker die onder instructie van een partij buiten de EU staat, krijgt geen toegang tot cliëntgegevens.","Bewijs: {{opdrachtgever}} controleert steekproefsgewijs de personeelsdossiers. Een onafhankelijke auditor in de EU controleert de toegangslijsten jaarlijks.","Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."],"reden":"Hulpverleners hebben een wettelijk beroepsgeheim. Dat moet doorwerken naar de ICT-leverancier en andere ondersteuners.","bron":"Burgerlijk Wetboek art. 7:457; Wetboek van Strafrecht art. 272","afvalreden_niveau":"Onder niveau 1 zijn er geen cliëntgegevens waarvoor beroepsgeheim geldt.","afvalreden_tender":"Alleen bij zorg en hulp; anders werkt niemand met beroepsgeheim.","vorm":"contract","letop":"geen","herkomst_intern":""},{"id":"soc-istandaarden","soort":"artikel","hoofdstuk":"Specifiek voor deze tendersoort","titel":"Berichtenverkeer volgens iStandaarden","niveaus":[1,2,3,4],"tendersoorten":["soc-wmo","soc-jeugd","soc-beschermd","soc-hulpmiddelen","soc-wmo-vervoer"],"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["Leverancier gebruikt voor het berichtenverkeer met {{opdrachtgever}} de geldende iStandaarden (iWmo, iJw) in de door {{opdrachtgever}} aangegeven versie.","Leverancier past binnen [INVULLEN: aantal] maanden een nieuwe versie van de standaard toe."],"reden":"Gemeenten en aanbieders wisselen declaraties en toewijzingen uit via vaste berichtstandaarden. Zonder standaard is controle op rechtmatigheid niet mogelijk.","bron":"iStandaarden Wmo en Jeugd (Informatieberaad Zorg); Wmo 2015 hoofdstuk 5","afvalreden_niveau":"Onder niveau 1 is er geen berichtenverkeer over Wmo of jeugdhulp.","afvalreden_tender":"Alleen bij Wmo en Jeugd; andere tendersoorten gebruiken deze standaarden niet.","vorm":"contract","letop":"geen","herkomst_intern":""},{"id":"soc-rechtmatigheid","soort":"artikel","hoofdstuk":"Specifiek voor deze tendersoort","titel":"Controle op rechtmatigheid en materiële controle","niveaus":[1,2,3,4],"tendersoorten":["soc-wmo","soc-jeugd","soc-beschermd","soc-hulpmiddelen","soc-reintegratie"],"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.","{{opdrachtgever}} en haar controleur mogen achteraf elke declaratie en elk dossier controleren, zonder beperking tot wat Leverancier relevant noemt. Dit geldt ook voor systemen en logbestanden van groepsmaatschappijen en onderaannemers.","Leverancier legt elke toegang tot dossiers vast, ook toegang door personeel van Leverancier, groepsmaatschappijen, beheerders en systemen. De logging staat in een omgeving die {{opdrachtgever}} beheert.","Bij onrechtmatige declaraties betaalt Leverancier het bedrag terug en vergoedt de controlekosten, naar de maatstaf van [INVULLEN: percentage].","Bewijs: Leverancier levert binnen [INVULLEN: aantal] dagen alle gevraagde stukken. {{opdrachtgever}} laat dit controleren door een onafhankelijke auditor in de EU.","Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."],"reden":"Gemeenten moeten kunnen aantonen dat uitgaven rechtmatig zijn. Dat vraagt om recht op controle in het contract.","bron":"Wmo 2015 art. 6.1 (toezicht); Gemeentewet art. 213 (controle)","afvalreden_niveau":"Onder niveau 1 is er geen toewijzing om achteraf te controleren.","afvalreden_tender":"Alleen bij zorg en hulp met toewijzing en declaratie.","vorm":"contract","letop":"geen","herkomst_intern":""},{"id":"soc-geautomatiseerd-besluit","soort":"artikel","hoofdstuk":"Specifiek voor deze tendersoort","titel":"Geen volledig geautomatiseerde besluiten over burgers","niveaus":[2,3,4],"tendersoorten":["soc-fraude","rijk-belasting","soc-reintegratie","ict-ai","rijk-uitkeringen"],"datasoorten":null,"wettelijk":{"altijd":true,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"AVG art. 22","tekst":["Leverancier levert geen toepassing die zonder menselijke tussenkomst beslist over uitkeringen, hulp of handhaving.","Bij risicomodellen en profilering legt Leverancier de werking uit, zodat {{opdrachtgever}} een besluit kan motiveren.","Voor zulke toepassingen voert {{opdrachtgever}} vooraf een DPIA uit en Leverancier werkt daaraan mee."],"reden":"De Toeslagenaffaire en SyRI laten zien wat er mis gaat met niet uit te leggen risicoscores. De AVG en de AI-verordening vragen menselijke tussenkomst en uitlegbaarheid.","bron":"AVG art. 22 en 35; Verordening (EU) 2024/1689 (AI-verordening) art. 14 en 27; Awb art. 3:46","afvalreden_niveau":"Onder niveau 2 is er geen geautomatiseerd besluit met rechtsgevolg mogelijk bij openbare gegevens.","afvalreden_tender":"Alleen bij zorg, uitkeringen of handhaving waar besluiten over personen vallen.","vorm":"contract","letop":"geen","herkomst_intern":""},{"id":"soc-schuld-gegevens","soort":"artikel","hoofdstuk":"Specifiek voor deze tendersoort","titel":"Gegevensuitwisseling met schuldeisers","niveaus":[2,3,4],"tendersoorten":["soc-schuld"],"datasoorten":null,"wettelijk":{"altijd":true,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"AVG art. 6 en 7; Wet gemeentelijke schuldhulpverlening art. 4","tekst":["Leverancier deelt gegevens met schuldeisers alleen voor zover de cliënt heeft ingestemd of een wettelijke grondslag bestaat.","Leverancier registreert elke verstrekking in een logboek dat {{opdrachtgever}} kan inzien."],"reden":"Bij schuldhulp gaat het om financiele gegevens van mensen in nood. Verstrekking aan derden moet beperkt en controleerbaar blijven.","bron":"Wet gemeentelijke schuldhulpverlening art. 4 (inhoud schuldhulpverlening); AVG art. 6 en 7","afvalreden_niveau":"Onder niveau 2 is er geen uitwisseling met schuldeisers.","afvalreden_tender":"Alleen bij schuldhulpverlening.","vorm":"contract","letop":"geen","herkomst_intern":""},{"id":"soc-vervoer-chauffeur","soort":"artikel","hoofdstuk":"Specifiek voor deze tendersoort","titel":"Eisen aan chauffeurs en begeleiders in zorgvervoer","niveaus":[1,2,3,4],"tendersoorten":["soc-leerlingenvervoer","soc-wmo-vervoer","soc-beschermd"],"datasoorten":null,"wettelijk":{"altijd":true,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"Wet justitiële en strafvorderlijke gegevens art. 28","tekst":["Elke chauffeur en begeleider heeft een geldige Verklaring omtrent het gedrag (VOG) die niet ouder is dan [INVULLEN: aantal] maanden.","Leverancier meldt een incident met een cliënt binnen 24 uur aan {{opdrachtgever}}."],"reden":"Kwetsbare reizigers zijn afhankelijk van de chauffeur. De VOG is het standaard hulpmiddel om dit te toetsen.","bron":"Wet justitiële en strafvorderlijke gegevens art. 28 (VOG); Wet personenvervoer 2000","afvalreden_niveau":"Onder niveau 1 rijden er geen chauffeurs met cliënten.","afvalreden_tender":"Alleen bij vervoer van kwetsbare personen.","vorm":"contract","letop":"geen","herkomst_intern":""},{"id":"ict-exit-data-act","soort":"artikel","hoofdstuk":"Specifiek voor deze tendersoort","titel":"Overstappen naar een andere aanbieder","niveaus":[0,1,2,3,4],"tendersoorten":["ict-saas","ict-iaas","ict-m365","ict-datacenter","ict-bi","ict-zaak","ict-dms","ict-ai"],"datasoorten":null,"wettelijk":{"altijd":true,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"Data Act art. 23 t/m 25","tekst":["In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.","Leverancier werkt mee aan een overstap naar een andere aanbieder of naar eigen beheer. Gelden er meerdere termijnen, bijvoorbeeld uit de wet, uit het artikel Exit en uit het exitplan, dan geldt de termijn die het gunstigst is voor {{opdrachtgever}}. Een wettelijke maximumtermijn is nooit een recht van Leverancier om langer te nemen.","Alle kosten van de overstap zijn voor Leverancier. Daaronder vallen kosten voor gegevensoverdracht, uitgaand dataverkeer (egress), ondersteuning en parallel draaien. Leverancier brengt hiervoor ook voor 12 januari 2027 niets in rekening.","Leverancier levert alle gegevens, metagegevens, configuraties, koppelingen, workflows, rechtenstructuren, auditlogs en digitale activa (zoals applicaties, VM-images en scripts) in een open, gedocumenteerd formaat. {{opdrachtgever}} of een derde kan dit zonder hulp, licentie of software van Leverancier uitvoeren en lezen.","De dienst en de toegang tot de gegevens lopen tijdens de overstap door onder dezelfde voorwaarden. Leverancier schort niets op, ook niet bij een geschil over betaling.","Bewijs: Leverancier voert op verzoek van {{opdrachtgever}} een proefmigratie uit. Een onafhankelijke, door {{opdrachtgever}} goedgekeurde auditor in de EU controleert het resultaat. Een verklaring van Leverancier alleen geldt niet als bewijs.","Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."],"reden":"Lock-in is het grootste risico bij clouddiensten. Het Europese recht geeft klanten een recht om over te stappen. Het contract moet dit uitwerken.","bron":"Data Act, Verordening (EU) 2023/2854 art. 23 t/m 25 en 29","afvalreden_niveau":"Valt niet af op niveau: geldt vanaf niveau 0, dus bij elk niveau.","afvalreden_tender":"Alleen bij clouddiensten en andere dataverwerkingsdiensten waarvoor de Data Act geldt.","vorm":"contract","letop":"geen","herkomst_intern":""},{"id":"ict-subverwerkers","soort":"artikel","hoofdstuk":"Specifiek voor deze tendersoort","titel":"Subverwerkers en wijzigingen","niveaus":[1,2,3,4],"tendersoorten":["ict-saas","ict-iaas","ict-m365","ict-contact","ict-bi","ict-ai","ict-soc","inh-salaris"],"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":"verwerker","voorwaardetekst":"Alleen als de leverancier persoonsgegevens verwerkt in opdracht (verwerker in de zin van AVG art. 28)."},"ondergrens":"AVG art. 28 lid 2 en 4","tekst":["In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.","Leverancier schakelt uitsluitend onderaannemers in die in de bijlage Subverwerkers en locaties staan. Dit geldt ook voor groepsmaatschappijen, ook voor onderaannemers van onderaannemers en ook voor een partij die geen persoonsgegevens verwerkt maar wel toegang heeft of waar de dienst van afhangt.","Een nieuwe of andere onderaannemer, of een wijziging in de zeggenschap over een onderaannemer, vereist vooraf schriftelijke toestemming van {{opdrachtgever}} per geval. Leverancier meldt dit ten minste [INVULLEN: aantal] dagen vooraf. Zwijgen van {{opdrachtgever}} geldt als weigering.","Leverancier legt elke onderaannemer dezelfde verplichtingen op als in deze overeenkomst, in het bijzonder over plaats van verwerking, toegang, buitenlandse verzoeken, audit en exit. {{opdrachtgever}} kan die verplichtingen rechtstreeks tegen de onderaannemer inroepen (derdenbeding).","Een onderaannemer die onder het recht of het gezag van een staat buiten de EU valt, wordt niet ingeschakeld.","Zonder toestemming mag de wijziging niet worden doorgevoerd. Voert Leverancier haar toch door, dan mag {{opdrachtgever}} de overeenkomst direct en kosteloos ontbinden. Leverancier zet de dienst dan voort tijdens de overgangsperiode. Leverancier betaalt ook een boete volgens het artikel Sancties.","Leverancier is volledig aansprakelijk voor elke onderaannemer.","Bewijs: de bijlage is een levend register. Leverancier overlegt bij inschrijving de volledige keten met gelieerdheid en vestigingsland. {{opdrachtgever}} vergelijkt dit met het handelsregister en het UBO-register en met netwerk- en toegangsgegevens. Een onafhankelijke auditor in de EU controleert dit jaarlijks.","Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."],"reden":"Clouddiensten werken met ketens van onderaannemers. De AVG vraagt toestemming voor elke wijziging in die keten.","bron":"AVG art. 28 lid 2 en 4","afvalreden_niveau":"Onder niveau 1 is er geen subverwerker van persoonsgegevens.","afvalreden_tender":"Alleen bij diensten waarbij de leverancier zelf onderaannemers inzet.","vorm":"contract","letop":"alleen-verwerker","herkomst_intern":""},{"id":"ict-beschikbaarheid","soort":"artikel","hoofdstuk":"Specifiek voor deze tendersoort","titel":"Beschikbaarheid, herstel en servicecredits","niveaus":[1,2,3,4],"tendersoorten":["ict-saas","ict-iaas","ict-zaak","ict-dms","ict-contact","ict-web","ict-netwerk","ict-datacenter","ict-integratie"],"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":"nis2","voorwaardetekst":"Alleen als de organisatie onder NIS2 (in Nederland de Cyberbeveiligingswet, in werking 15 augustus 2026) valt; NIS2 is een richtlijn en werkt via nationale wet."},"ondergrens":"NIS2-richtlijn art. 21 lid 2 onder c","tekst":["Leverancier garandeert een beschikbaarheid van ten minste [INVULLEN: percentage] per maand, gemeten volgens bijlage \"Service levels\".","Bij herstel na een storing geldt een hersteltijd van [INVULLEN: uren] en een herstelpunt van [INVULLEN: minuten].","Bij onderschrijding betaalt Leverancier servicecredits volgens het schema in de bijlage."],"reden":"Een dienst die uitvalt, legt het werk van de organisatie stil. Meetbare service levels maken afspraken afdwingbaar.","bron":"GIBIT 2025 (service levels); NIS2-richtlijn (EU) 2022/2555 art. 21 lid 2 onder c (bedrijfscontinuïteit)","afvalreden_niveau":"Onder niveau 1 is hersteltijd bij verstoring niet van belang bij openbare gegevens.","afvalreden_tender":"Alleen bij ICT-diensten die continu draaien.","vorm":"pve","letop":"alleen-nis2","herkomst_intern":""},{"id":"ict-ai-toezicht","soort":"artikel","hoofdstuk":"Specifiek voor deze tendersoort","titel":"Menselijk toezicht en transparantie bij AI","niveaus":[1,2,3,4],"tendersoorten":["ict-ai","soc-fraude","rijk-belasting","vei-camera"],"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":"hoog-risico-ai","voorwaardetekst":"Alleen bij een AI-toepassing met hoog risico in de zin van de AI-verordening."},"ondergrens":"AI-verordening art. 13, 14, 26 en 27","tekst":["Leverancier levert met elke AI-toepassing een gebruiksaanwijzing die beschrijft hoe menselijk toezicht wordt uitgeoefend, wat de beperkingen zijn en welke gegevens zijn gebruikt.","Leverancier meldt een ernstig incident of een wezenlijke wijziging van het model binnen [INVULLEN: aantal] dagen.","Voor hoog-risico toepassingen werkt Leverancier mee aan een beoordeling van de gevolgen voor grondrechten."],"reden":"Overheden die AI inzetten hebben eigen verplichtingen, die alleen te vervullen zijn met medewerking van de leverancier.","bron":"Verordening (EU) 2024/1689 (AI-verordening) art. 13, 14, 26 en 27","afvalreden_niveau":"Onder niveau 1 is er geen AI-toepassing met risico voor personen.","afvalreden_tender":"Alleen bij inkoop met AI-toepassingen.","vorm":"contract","letop":"geen","herkomst_intern":""},{"id":"ict-ai-geen-training","soort":"artikel","hoofdstuk":"Specifiek voor deze tendersoort","titel":"Geen gebruik van onze gegevens om modellen te trainen","niveaus":[1,2,3,4],"tendersoorten":["ict-ai","ict-saas","ict-m365","ict-werkplek","ict-beheer","ict-datacenter"],"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":"verwerker","voorwaardetekst":"Alleen als de leverancier persoonsgegevens verwerkt in opdracht (verwerker in de zin van AVG art. 28)."},"ondergrens":"AVG art. 5 lid 1 onder b en 28 lid 3 onder a","tekst":["In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.","Alleen {{opdrachtgever}} bepaalt het gebruik van prompts, uitvoer, embeddings, feedback, metagegevens en afgeleide gegevens. Geen andere partij, daaronder begrepen Leverancier, de modelaanbieder en hun groepsmaatschappijen, gebruikt, deelt of beoordeelt ze, behalve om de dienst aan {{opdrachtgever}} te leveren.","Niemand gebruikt deze gegevens om modellen te trainen, te verbeteren, af te stemmen of te evalueren. Dit geldt ook voor veiligheidsclassificatie, filters, regelgebaseerde controles en misbruikdetectie.","Geen menselijke beoordeling van prompts of uitvoer door personeel van Leverancier of een andere partij, behalve met toestemming van {{opdrachtgever}} per geval.","Opslag van prompts en uitvoer is uitgesloten (nul dagen), tenzij {{opdrachtgever}} schriftelijk een termijn van [INVULLEN: aantal] dagen vastlegt. Daarna verwijdert Leverancier alles, ook bij onderaannemers en in back-ups, en bevestigt dit met een verklaring.","Alle verwerking, ook inferentie, vindt uitsluitend binnen de EU plaats (zie ook het artikel Modelhosting binnen de EU).","Bewijs: Leverancier legt bij inschrijving de architectuur en de afspraken met de modelaanbieder over, met een bevestiging van nul bewaring. Een onafhankelijke auditor in de EU controleert dit technisch.","Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."],"reden":"Zonder deze afspraak mag een leverancier gegevens soms hergebruiken. Voor overheidsgegevens is dat onacceptabel.","bron":"AVG art. 5 lid 1 onder b en 28 lid 3 onder a","afvalreden_niveau":"Onder niveau 1 zijn er geen gegevens die voor training van modellen gevoelig zijn.","afvalreden_tender":"Alleen bij inkoop met AI of taalmodellen.","vorm":"contract","letop":"alleen-verwerker","herkomst_intern":""},{"id":"ict-escrow","soort":"artikel","hoofdstuk":"Specifiek voor deze tendersoort","titel":"Broncode-escrow en continuïteit","niveaus":[2,3,4],"tendersoorten":["ict-maatwerk","ict-beheer","ict-burgerzaken","ict-dms","ict-zaak","ict-integratie"],"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.","Leverancier deponeert bij een escrow-agent de volledige broncode, de bouw- en uitrolomgeving, buildscripts, afhankelijkheden, infrastructuur als code, ondertekeningssleutels van de uitgifte, documentatie en licenties. Bij een SaaS-dienst hoort daar ook een werkende kopie van de productie-inrichting bij. Dit gebeurt bij elke nieuwe versie.","De escrow-agent is gevestigd in de EU, valt niet onder zeggenschap van een partij buiten de EU, is geen groepsmaatschappij van Leverancier en is goedgekeurd door {{opdrachtgever}}.","Leverancier laat elk half jaar op eigen kosten met een bouwtest door een onafhankelijke partij vaststellen dat het depot volledig is en dat de dienst ermee kan worden gebouwd en gedraaid.","Het depot wordt vrijgegeven bij: faillissement of surseance van Leverancier of van een groepsmaatschappij; beëindiging, intrekking of beperking van de dienst, het product of een licentie; een wijziging van zeggenschap naar een partij buiten de EU; een sanctie of overheidsmaatregel die de dienst raakt; een onderbreking van de dienst door een partij in de keten; ontbinding op grond van deze overeenkomst; of niet-nakoming.","Leverancier en elke groepsmaatschappij die rechthebbende is, verlenen {{opdrachtgever}} rechtstreeks een onherroepelijke, overdraagbare, wereldwijde licentie zonder tijdslimiet. {{opdrachtgever}} en een door haar aangewezen derde mogen de code gebruiken, aanpassen, onderhouden en uitvoeren zolang de behoefte bestaat.","Bewijs: Leverancier overlegt het escrowcontract, de eigendomsketen van de rechten, de licentieverklaringen van de groepsmaatschappijen en elk verificatierapport. {{opdrachtgever}} controleert die stukken.","Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."],"reden":"Als de leverancier wegvalt, moet de dienst door kunnen. Den Haag stelt hiervoor continuïteitsmaatregelen verplicht.","bron":"Den Haag conceptovereenkomst e-depot art. 16 (continuïteitsmaatregelen); Burgerlijk Wetboek art. 6:248","afvalreden_niveau":"Onder niveau 2 is broncode-escrow niet in verhouding tot het risico.","afvalreden_tender":"Alleen bij maatwerk of software waarvan de bedrijfsvoering afhangt.","vorm":"pve","letop":"kan-markt-beperken","herkomst_intern":""},{"id":"ict-open-standaarden","soort":"artikel","hoofdstuk":"Specifiek voor deze tendersoort","titel":"Open standaarden","niveaus":[0,1,2,3,4],"tendersoorten":["ict-saas","ict-zaak","ict-dms","ict-integratie","ict-web","ict-gis","ict-bi"],"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":"aanbesteder","voorwaardetekst":"Bindt de aanbestedende dienst bij de aanbesteding, niet de leverancier in de overeenkomst."},"ondergrens":"Aanbestedingswet 2012 art. 2.76","tekst":["In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.","Leverancier ondersteunt de open standaarden van de pas-toe-of-leg-uit-lijst die voor deze dienst gelden. Afwijken kan alleen met vooraf schriftelijke toestemming van {{opdrachtgever}}.","Koppelvlakken zijn gedocumenteerd en te gebruiken zonder extra kosten.","Geen licentie, gebruiksvoorwaarde, limiet op aantal aanroepen of andere voorwaarde van Leverancier of een groepsmaatschappij beperkt het gebruik van de koppelvlakken door {{opdrachtgever}} of een opvolger.","Bewijs: Leverancier overlegt bij inschrijving de documentatie van de koppelvlakken en de licentieteksten voor het gebruik ervan. {{opdrachtgever}} toetst dit met een proefkoppeling.","Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."],"reden":"Open standaarden voorkomen dat gegevens vastzitten in één product. Voor Nederlandse overheden geldt een pas-toe-of-leg-uit-regel.","bron":"Forum Standaardisatie, pas-toe-of-leg-uit-lijst; Aanbestedingswet 2012 art. 2.76 (technische specificaties)","afvalreden_niveau":"Valt niet af op niveau: geldt vanaf niveau 0, dus bij elk niveau.","afvalreden_tender":"Alleen bij ICT-inkoop waarvoor een open standaard op de pas-toe-of-leg-uit-lijst geldt.","vorm":"pve","letop":"geen","herkomst_intern":""},{"id":"ict-toegankelijkheid","soort":"artikel","hoofdstuk":"Specifiek voor deze tendersoort","titel":"Digitale toegankelijkheid","niveaus":[0,1,2,3,4],"tendersoorten":["ict-web","ict-saas","ict-zaak","ict-contact","ict-burgerzaken"],"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":"digitale-dienst","voorwaardetekst":"Alleen voor digitale diensten en apps binnen het bereik van het Besluit digitale toegankelijkheid overheid."},"ondergrens":"Besluit digitale toegankelijkheid overheid art. 2","tekst":["De dienst voldoet aan EN 301 549 (WCAG 2.1 niveau AA of hoger) voor zover de dienst voor burgers of medewerkers bestemd is.","Leverancier levert een toegankelijkheidsverklaring en herstelt gebreken binnen [INVULLEN: aantal] dagen."],"reden":"Overheidswebsites en -apps moeten toegankelijk zijn voor mensen met een beperking. Dit is een wettelijke plicht voor de opdrachtgever.","bron":"Besluit digitale toegankelijkheid overheid art. 2; Richtlijn (EU) 2016/2102","afvalreden_niveau":"Valt niet af op niveau: geldt vanaf niveau 0, dus bij elk niveau.","afvalreden_tender":"Alleen bij diensten die burgers of medewerkers zelf gebruiken.","vorm":"pve","letop":"geen","herkomst_intern":""},{"id":"ict-pentest-kader","soort":"artikel","hoofdstuk":"Specifiek voor deze tendersoort","titel":"Spelregels voor penetratietests","niveaus":[1,2,3,4],"tendersoorten":["ict-pentest","ict-soc"],"datasoorten":null,"wettelijk":{"altijd":true,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"Wetboek van Strafrecht art. 138ab","tekst":["In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.","Leverancier voert alleen tests uit binnen een schriftelijk afgesproken scope en periode en met toestemming van {{opdrachtgever}}.","Alleen {{opdrachtgever}} ontvangt kwetsbaarheden en testresultaten. Geen andere partij, daaronder begrepen groepsmaatschappijen, overheden, kwetsbaarheidsprogramma's en processen waarin overheden kwetsbaarheden afwegen, ontvangt ze.","Alle verzamelde gegevens worden na afronding vernietigd en Leverancier bevestigt dit schriftelijk. Leverancier bewaart geen bevindingen, ook niet in samengevatte vorm.","Het testteam werkt uitsluitend vanuit de EU, valt onder zeggenschap van een partij in de EU en bestaat uit personen die {{opdrachtgever}} naamsgewijs heeft goedgekeurd, met geheimhouding en een VOG.","Bewijs: Leverancier overlegt de teamlijst met vestigingsplaats en dienstverband en de testrapporten. {{opdrachtgever}} controleert de toegangsregisters.","Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."],"reden":"Een pentest geeft toegang tot gevoelige systemen. Duidelijke grenzen beschermen tegen schade en strafbaar handelen.","bron":"Wetboek van Strafrecht art. 138ab (computervredebreuk); NIS2-richtlijn art. 21 lid 2 onder f","afvalreden_niveau":"Onder niveau 1 is een regeling voor penetratietests niet nodig bij openbare gegevens.","afvalreden_tender":"Alleen waar de leverancier of een derde beveiligingstests uitvoert.","vorm":"contract","letop":"geen","herkomst_intern":""},{"id":"ict-soc-meldplicht","soort":"artikel","hoofdstuk":"Specifiek voor deze tendersoort","titel":"Melden van incidenten en datalekken","niveaus":[1,2,3,4],"tendersoorten":["ict-soc","ict-saas","ict-iaas","ict-m365","ict-datacenter","ict-werkplek","ict-iam","ws-scada","rijk-rws-ot"],"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":"verwerker","voorwaardetekst":"Alleen als de leverancier persoonsgegevens verwerkt in opdracht (verwerker in de zin van AVG art. 28)."},"ondergrens":"AVG art. 33 lid 2","tekst":["In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.","Een incident is elke gebeurtenis die de dienst, de gegevens, de sleutels, de beheerlaag of de bouw- en leveringsketen raakt. Daaronder vallen aanvallen op de bouwomgeving, het updatekanaal of een platform, en elke toegang tot gegevens of sleutels die {{opdrachtgever}} niet heeft opgedragen, ook door een overheid of een groepsmaatschappij.","Leverancier meldt een incident direct en uiterlijk binnen 24 uur nadat Leverancier of een onderaannemer het kon weten. Heeft een ander artikel een andere termijn, dan geldt de kortste.","Leverancier levert binnen 72 uur alle gegevens die {{opdrachtgever}} nodig heeft voor haar melding aan de toezichthouder. {{opdrachtgever}} bepaalt wat nodig is. Leverancier weigert niets om reden van vertrouwelijkheid of beleid.","Leverancier voegt de logbestanden bij en laat een onafhankelijke onderzoeker van {{opdrachtgever}} onderzoek doen.","Bewijs: Leverancier overlegt bij inschrijving het meldproces en oefent het jaarlijks met {{opdrachtgever}}. Een onafhankelijke auditor in de EU controleert dit.","Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."],"reden":"De opdrachtgever heeft zelf een meldplicht en kan alleen melden als de leverancier tijdig informatie geeft.","bron":"AVG art. 33 lid 2; NIS2-richtlijn art. 23","afvalreden_niveau":"Onder niveau 1 is er geen incident met gevolgen voor gegevens of dienst dat gemeld moet worden.","afvalreden_tender":"Alleen bij ICT-diensten met gegevens of een netwerk van de opdrachtgever.","vorm":"pve","letop":"alleen-verwerker","herkomst_intern":""},{"id":"ict-iot-wifi","soort":"artikel","hoofdstuk":"Specifiek voor deze tendersoort","titel":"Sensoren en tracking in de openbare ruimte","niveaus":[2,3,4],"tendersoorten":["ict-iot","fys-verkeer","ws-peilbeheer","vei-camera","vei-anpr"],"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":"persoonsgegevens","voorwaardetekst":"Alleen als er persoonsgegevens worden verwerkt."},"ondergrens":"Telecommunicatiewet art. 11.7a; AVG art. 5 lid 1 onder c","tekst":["Leverancier verzamelt geen gegevens die tot personen te herleiden zijn, tenzij {{opdrachtgever}} dat schriftelijk heeft vastgelegd en een DPIA is uitgevoerd.","Leverancier anonimiseert gegevens bij de bron of zo snel mogelijk daarna en maakt de werking op verzoek inzichtelijk.","Bewaartermijn van niet-geanonimiseerde gegevens is maximaal [INVULLEN: aantal] dagen."],"reden":"Wifi- en sensortracking kan mensen volgen zonder dat zij het weten. De toezichthouder stelt strenge voorwaarden.","bron":"Telecommunicatiewet art. 11.7a; AVG art. 5 lid 1 onder c en 35","afvalreden_niveau":"Onder niveau 2 zijn er geen herleidbare gegevens van sensoren.","afvalreden_tender":"Alleen bij sensoren, wifi-tracking en IoT in de openbare ruimte.","vorm":"pve","letop":"geen","herkomst_intern":""},{"id":"ict-datakwaliteit-terugmelden","soort":"artikel","hoofdstuk":"Specifiek voor deze tendersoort","titel":"Gegevens uit basisregistraties gebruiken en terugmelden","niveaus":[1,2],"tendersoorten":["ict-gis","ict-burgerzaken","ict-integratie","fys-woz","ws-belasting"],"datasoorten":null,"wettelijk":{"altijd":true,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"Wet hergebruik van overheidsinformatie art. 3","tekst":["Leverancier gebruikt gegevens uit basisregistraties uit de authentieke bron en maakt geen eigen kopie die kan afwijken.","Leverancier ondersteunt het terugmelden van afwijkingen aan de bronhouder."],"reden":"Overheden moeten uitgaan van de officiële gegevens en fouten terugmelden. Een eigen afwijkende kopie leidt tot discussie.","bron":"Wet hergebruik van overheidsinformatie art. 3; Stelselcatalogus basisregistraties","afvalreden_niveau":"Onder niveau 1 is er geen gebruik van basisregistraties dat terugmelding vraagt.","afvalreden_tender":"Alleen waar basisregistraties worden gebruikt.","vorm":"contract","letop":"geen","herkomst_intern":""},{"id":"ict-leverancier-supply","soort":"artikel","hoofdstuk":"Specifiek voor deze tendersoort","titel":"Productzekerheid en kwetsbaarhedenbeheer","niveaus":[1,2,3,4],"tendersoorten":["ict-maatwerk","ict-beheer","ict-werkplek","ict-iot","ict-saas"],"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":"nis2","voorwaardetekst":"Alleen als de organisatie onder NIS2 (in Nederland de Cyberbeveiligingswet, in werking 15 augustus 2026) valt; NIS2 is een richtlijn en werkt via nationale wet."},"ondergrens":"NIS2-richtlijn art. 21 lid 2 onder d en e","tekst":["In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.","Updates, patches en configuratiewijzigingen worden uitsluitend gebouwd, ondertekend en uitgerold door personeel in de EU, via infrastructuur in de EU, onder zeggenschap van een partij in de EU.","Leverancier kondigt elke update ten minste [INVULLEN: aantal] dagen vooraf aan. {{opdrachtgever}} test elke update en mag haar uitstellen. Alleen een kwetsbaarheid die {{opdrachtgever}} zelf als acuut erkent, mag direct worden uitgerold.","Updates bevatten geen mogelijkheid tot toegang of gegevensuitvoer. Automatische, niet-aangekondigde en op afstand uit te voeren updates door een partij buiten de EU zijn verboden.","Leverancier levert bij elke release een actuele SBOM in machineleesbaar vorm, een lijst van alle uitgaande verbindingen van het product en, waar mogelijk, een reproduceerbare build.","Leverancier lost elke kwetsbaarheid die {{opdrachtgever}} als ernstig beoordeelt op binnen [INVULLEN: aantal] dagen en meldt een bekende kwetsbaarheid binnen 24 uur.","Leverancier levert beveiligingsupdates tot [INVULLEN: aantal] jaar na het einde van de overeenkomst.","Bewijs: Leverancier overlegt de beschrijving van het bouw- en ondertekeningsproces en de plaats van de ondertekeningssleutels. Een onafhankelijke auditor in de EU controleert het updatekanaal en het uitgaande verkeer.","Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."],"reden":"Een kwetsbaar onderdeel in de keten treft alle klanten. Een lijst van componenten maakt snelle beoordeling mogelijk.","bron":"NIS2-richtlijn art. 21 lid 2 onder d en e (toeleveringsketen, kwetsbaarheden)","afvalreden_niveau":"Onder niveau 1 is beheer van kwetsbaarheden niet nodig bij openbare gegevens.","afvalreden_tender":"Alleen bij producten en diensten met software die updates nodig heeft.","vorm":"contract","letop":"alleen-nis2","herkomst_intern":""},{"id":"arch-bewaren-vernietigen","soort":"artikel","hoofdstuk":"Specifiek voor deze tendersoort","titel":"Bewaren, vernietigen en overbrengen van archiefbescheiden","niveaus":[0,1,2,3,4],"tendersoorten":["ict-dms","ict-zaak","ict-saas","fac-print","ict-m365","rijk-kamerstukken"],"datasoorten":null,"wettelijk":{"altijd":true,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"Archiefwet 1995 art. 3 en 12","tekst":["In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.","Leverancier bewaart archiefbescheiden volgens de selectielijst van {{opdrachtgever}} uitsluitend binnen de EU, ook metagegevens, logbestanden en back-ups.","Leverancier vernietigt alleen op schriftelijke opdracht van {{opdrachtgever}}. Geen ander artikel gaat daarvoor. Leverancier vernietigt dan ook alle kopieën, back-ups, indexen en afgeleiden, ook bij onderaannemers, en bevestigt dit met een verklaring.","Leverancier brengt bescheiden binnen [INVULLEN: aantal] dagen na verzoek over naar de archiefbewaarplaats, in een openbaar, gedocumenteerd archiefformaat met alle metagegevens, controlesommen en herkomstgegevens. Dit is een plicht van Leverancier. De kosten zijn voor Leverancier.","Alleen personen die {{opdrachtgever}} heeft aangewezen, hebben toegang tot de bescheiden. Geen andere partij, daaronder begrepen Leverancier, groepsmaatschappijen en onderaannemers, heeft toegang, ook niet voor ondersteuning of beheer.","Bewijs: Leverancier overlegt bij inschrijving het formaat en een proefoverdracht. {{opdrachtgever}} laat de volledigheid en de vernietiging controleren door een onafhankelijke auditor in de EU.","Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."],"reden":"Een overheid moet haar archief goed, geordend en toegankelijk bewaren, ook als het in de cloud staat.","bron":"Archiefwet 1995 art. 3 en 12","afvalreden_niveau":"Valt niet af op niveau: geldt vanaf niveau 0, dus bij elk niveau.","afvalreden_tender":"Alleen bij inkopen die archiefbescheiden van de overheid verwerken.","vorm":"contract","letop":"geen","herkomst_intern":""},{"id":"woo-publicatie","soort":"artikel","hoofdstuk":"Specifiek voor deze tendersoort","titel":"Ondersteuning van actieve en passieve openbaarmaking","niveaus":[0,1,2,3,4],"tendersoorten":["ict-dms","ict-zaak","ict-m365","inh-juridisch","ict-ai"],"datasoorten":null,"wettelijk":{"altijd":true,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"Wet open overheid art. 2.1, 3.1 en 5.1","tekst":["In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.","Leverancier zorgt dat de dienst zoeken, selecteren, lakken en exporteren van documenten voor Woo-verzoeken en voor actieve openbaarmaking mogelijk maakt. Dit is een plicht van Leverancier.","Het systeem legt metagegevens vast voor elke wettelijke uitzonderingsgrond. De export gebeurt in een open, gedocumenteerd formaat zonder extra kosten. Het metagegevensmodel is niet gebonden aan één leverancier.","Zoekopdrachten, bezoekersgegevens en IP-adressen van bezoekers van het openbare portaal blijven uitsluitend binnen de EU. Geen andere partij dan {{opdrachtgever}}, daaronder begrepen Leverancier en groepsmaatschappijen, gebruikt of deelt ze, ook niet voor analyse.","Ondersteuning en toegang tot de dossiers geschieden uitsluitend vanuit de EU door personeel dat {{opdrachtgever}} heeft aangewezen.","Bewijs: Leverancier overlegt bij inschrijving een proefexport en een beschrijving van de gegevensstromen. {{opdrachtgever}} controleert het netwerkverkeer van het portaal.","Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."],"reden":"Overheden moeten besluiten en documenten openbaar maken. Het systeem moet dat in redelijke tijd mogelijk maken.","bron":"Wet open overheid art. 2.1, 3.1 en 5.1","afvalreden_niveau":"Valt niet af op niveau: geldt vanaf niveau 0, dus bij elk niveau.","afvalreden_tender":"Alleen bij systemen waarin overheidsinformatie staat die onder de Woo valt.","vorm":"contract","letop":"geen","herkomst_intern":""},{"id":"open-data-hergebruik","soort":"artikel","hoofdstuk":"Specifiek voor deze tendersoort","titel":"Hergebruik en open data","niveaus":[0,1],"tendersoorten":["ict-web","ict-gis","ict-bi","inh-onderzoek","prov-ov","fac-drukwerk"],"datasoorten":null,"wettelijk":{"altijd":true,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"Wet hergebruik van overheidsinformatie art. 3","tekst":["Gegevens die niet persoonlijk of vertrouwelijk zijn, publiceert Leverancier of {{opdrachtgever}} als open data in een machineleesbaar formaat.","Leverancier legt geen beperkingen op die hergebruik door derden verhinderen."],"reden":"Open data verhoogt de transparantie. De wet verplicht overheden hergebruik mogelijk te maken.","bron":"Wet hergebruik van overheidsinformatie art. 3; Richtlijn (EU) 2019/1024 art. 5","afvalreden_niveau":"Valt niet af op niveau: geldt vanaf niveau 0, dus bij elk niveau.","afvalreden_tender":"Alleen bij inkopen met openbare gegevens; vanaf niveau 2 is open data niet aan de orde.","vorm":"contract","letop":"geen","herkomst_intern":""},{"id":"klacht-bezwaar-doorgeven","soort":"artikel","hoofdstuk":"Specifiek voor deze tendersoort","titel":"Medewerking bij klachten en bezwaren","niveaus":[1,2,3],"tendersoorten":["ict-contact","soc-wmo","fys-parkeren","fys-vergunningen","fys-onderhoud-openbare-ruimte"],"datasoorten":null,"wettelijk":{"altijd":true,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"Algemene wet bestuursrecht art. 7:1 en 9:1","tekst":["Leverancier levert binnen [INVULLEN: aantal] werkdagen alle gegevens die {{opdrachtgever}} nodig heeft om een klacht of bezwaar af te handelen.","Leverancier geeft klachten van burgers door aan {{opdrachtgever}} binnen 2 werkdagen."],"reden":"Burgers hebben recht op een klachtprocedure. Als een leverancier een publieke taak uitvoert, moet hij meewerken.","bron":"Algemene wet bestuursrecht art. 7:1 en 9:1","afvalreden_niveau":"Onder niveau 1 is er geen klacht of bezwaar over persoonsgegevens te verwachten.","afvalreden_tender":"Alleen bij diensten die bezwaar en klachten raken.","vorm":"contract","letop":"geen","herkomst_intern":""},{"id":"basisregistratie-bsn","soort":"artikel","hoofdstuk":"Specifiek voor deze tendersoort","titel":"Gebruik van het burgerservicenummer","niveaus":[2,3,4],"tendersoorten":["ict-burgerzaken","ict-iam","soc-reintegratie","rijk-logius","rijk-onderwijs","inh-salaris","soc-kinderopvang"],"datasoorten":null,"wettelijk":{"altijd":true,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"Wet algemene bepalingen burgerservicenummer art. 10","tekst":["In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.","Uitsluitend {{opdrachtgever}} bepaalt het gebruik van het BSN. Leverancier gebruikt het alleen voor taken waarvoor {{opdrachtgever}} een wettelijke grondslag heeft aangewezen.","Leverancier garandeert als resultaat, niet als inspanning, dat het BSN uitsluitend binnen de EU voorkomt, uitsluitend versleuteld onder sleutels van alleen {{opdrachtgever}}, en nergens in logbestanden, foutmeldingen, telemetrie, crashdumps, supporttickets, bijlagen, back-ups of afgeleide gegevens.","Geen partij buiten de EU, en geen groepsmaatschappij of onderaannemer die het BSN niet nodig heeft, heeft toegang.","Elke overtreding is een tekortkoming en een datalek en wordt direct gemeld.","Bewijs: Leverancier laat elke maand een scan (DLP) uitvoeren op BSN-patronen in logs, tickets en dumps en overlegt de uitkomst. Een onafhankelijke auditor in de EU controleert de scan.","Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."],"reden":"Het BSN is een sleutel tot veel dossiers. Misbruik of lekken heeft grote gevolgen voor mensen.","bron":"Wet algemene bepalingen burgerservicenummer art. 10; UAVG art. 46","afvalreden_niveau":"Onder niveau 2 is er geen BSN in de gegevens.","afvalreden_tender":"Alleen waar het BSN wordt verwerkt.","vorm":"contract","letop":"geen","herkomst_intern":""},{"id":"brp-verstrekkingsbeperking","soort":"artikel","hoofdstuk":"Specifiek voor deze tendersoort","titel":"Geheim adres en verstrekkingsbeperking","niveaus":[3,4],"tendersoorten":["ict-burgerzaken","soc-veilig-thuis","vei-persoonsgericht","rijk-reisdocumenten"],"datasoorten":null,"wettelijk":{"altijd":true,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"Wet basisregistratie personen art. 2.41","tekst":["Leverancier past een verstrekkingsbeperking op persoonsgegevens toe zodat een beschermd adres niet zichtbaar is voor onbevoegden.","Leverancier test dit bij elke wijziging en legt elke raadpleging van zulke gegevens vast."],"reden":"Een lek van een geheim adres kan levensgevaarlijk zijn, bijvoorbeeld voor slachtoffers van huiselijk geweld.","bron":"Wet basisregistratie personen art. 2.41","afvalreden_niveau":"Onder niveau 3 zijn er geen beschermde adressen in de gegevens.","afvalreden_tender":"Alleen bij BRP en burgerzaken.","vorm":"contract","letop":"geen","herkomst_intern":""},{"id":"reisdocument-biometrie","soort":"artikel","hoofdstuk":"Specifiek voor deze tendersoort","titel":"Biometrische gegevens bij reisdocumenten","niveaus":[3,4],"tendersoorten":["ict-burgerzaken","rijk-reisdocumenten"],"datasoorten":null,"wettelijk":{"altijd":true,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"Paspoortwet art. 4b","tekst":["Leverancier bewaart vingerafdrukken en gezichtsopnamen uit aanvragen niet langer dan voor de uitgifte nodig is en gebruikt ze nergens anders voor.","Leverancier voert de verwerking uit zoals de wet voorschrijft en laat dit op verzoek zien."],"reden":"De wet verbiedt het aanleggen van centrale bestanden met vingerafdrukken. Dit werkt door in elk contract rond reisdocumenten.","bron":"Paspoortwet art. 4b","afvalreden_niveau":"Onder niveau 3 zijn er geen biometrische gegevens.","afvalreden_tender":"Alleen bij reisdocumenten en rijbewijzen.","vorm":"contract","letop":"geen","herkomst_intern":""},{"id":"cam-gemeentewet","soort":"artikel","hoofdstuk":"Specifiek voor deze tendersoort","titel":"Grondslag, bewaartermijn en inzage cameratoezicht","niveaus":[3,4],"tendersoorten":["vei-camera","fac-beveiliging","fys-parkeren","vei-anpr"],"datasoorten":null,"wettelijk":{"altijd":true,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"Gemeentewet art. 151c","tekst":["In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.","Leverancier bewaart beelden niet langer dan de termijn in het raadsbesluit. Daarna vernietigt Leverancier ze, ook kopieën, back-ups en afgeleiden, en bevestigt dit met een verklaring.","Alleen personen die {{opdrachtgever}} naamsgewijs heeft aangewezen, hebben toegang tot de beelden. Geen andere partij, daaronder begrepen Leverancier, groepsmaatschappijen, onderaannemers, beheerders en systemen die beelden analyseren, heeft toegang, ook niet voor beheer.","Elke raadpleging, ook door personeel van Leverancier en door beheerders, wordt vastgelegd in een logsysteem dat {{opdrachtgever}} beheert. Leverancier kan die logs niet wijzigen of verwijderen.","Beelden, metagegevens en logbestanden blijven uitsluitend binnen de EU.","Bij een verzoek om inzage door een betrokkene werkt Leverancier mee binnen de wettelijke termijn.","Bewijs: Leverancier overlegt het toegangsregister. Een onafhankelijke auditor in de EU controleert jaarlijks de logs en de vernietiging.","Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."],"reden":"Een gemeente mag alleen camera's inzetten met een raadsbesluit. Het contract moet de grenzen daarvan overnemen.","bron":"Gemeentewet art. 151c; AVG art. 15 en 17","afvalreden_niveau":"Onder niveau 3 is cameratoezicht niet aan de orde.","afvalreden_tender":"Alleen bij cameratoezicht in de openbare ruimte.","vorm":"contract","letop":"geen","herkomst_intern":""},{"id":"boa-bevoegdheden","soort":"artikel","hoofdstuk":"Specifiek voor deze tendersoort","titel":"Bevoegdheden en verantwoording BOA-uitrusting","niveaus":[3,4],"tendersoorten":["vei-boa","fys-parkeren"],"datasoorten":null,"wettelijk":{"altijd":true,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"Wetboek van Strafvordering art. 142","tekst":["Leverancier levert alleen apparatuur en software voor opsporingsambtenaren die zijn aangewezen of beëdigd.","Opnamen van bodycams worden versleuteld opgeslagen en alleen op last van {{opdrachtgever}} bekeken."],"reden":"Een BOA mag alleen binnen zijn aanwijzing optreden. Bodycams leveren zeer gevoelige beelden op.","bron":"Wetboek van Strafvordering art. 142; AVG art. 9 en 10","afvalreden_niveau":"Onder niveau 3 is er geen opsporingsapparatuur.","afvalreden_tender":"Alleen bij BOA-uitrusting en handhaving.","vorm":"contract","letop":"geen","herkomst_intern":""},{"id":"politiegegevens-verwerker","soort":"artikel","hoofdstuk":"Specifiek voor deze tendersoort","titel":"Verwerking van politiegegevens","niveaus":[3,4],"tendersoorten":["vei-persoonsgericht","rijk-justitie","vei-crisis","vei-boa"],"datasoorten":null,"wettelijk":{"altijd":true,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"Wet politiegegevens art. 3 en 14","tekst":["In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.","Leverancier verwerkt politiegegevens alleen voor het doel waarvoor ze zijn verstrekt en alleen op schriftelijke instructie van {{opdrachtgever}}.","Alleen personen die {{opdrachtgever}} naamsgewijs heeft aangewezen, hebben toegang. Elk van hen heeft een screening of VOG die past bij de gevoeligheid en heeft een geheimhouding getekend. Dit geldt ook voor personeel van groepsmaatschappijen en onderaannemers.","Toegang vanuit of door een partij buiten de EU is uitgesloten. De verwerking vindt uitsluitend binnen de EU plaats, ook voor metagegevens, logbestanden en back-ups.","Bewijs: Leverancier overlegt het toegangsregister met de naam, de vestigingsplaats en het dienstverband van elke persoon. Een onafhankelijke auditor in de EU controleert dit jaarlijks.","Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."],"reden":"Politiegegevens vallen niet onder de AVG maar onder een eigen, strengere wet.","bron":"Wet politiegegevens art. 3 en 14","afvalreden_niveau":"Onder niveau 3 zijn er geen politiegegevens.","afvalreden_tender":"Alleen bij verwerking van politiegegevens.","vorm":"contract","letop":"geen","herkomst_intern":""},{"id":"bibob-geheimhouding","soort":"artikel","hoofdstuk":"Specifiek voor deze tendersoort","titel":"Vertrouwelijk omgaan met Bibob-adviezen","niveaus":[3,4],"tendersoorten":["vei-bibob","fys-vergunningen","vei-evenementen"],"datasoorten":null,"wettelijk":{"altijd":true,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"Wet Bibob art. 3 en 8","tekst":["Leverancier gebruikt gegevens uit Bibob-onderzoeken alleen voor de taak waarvoor ze zijn verstrekt.","Leverancier verstrekt ze niet aan derden en bewaart ze apart van andere dossiers."],"reden":"Bibob-adviezen bevatten gegevens over mensen en bedrijven die niet openbaar mogen worden.","bron":"Wet Bibob art. 3 en 8","afvalreden_niveau":"Onder niveau 3 zijn er geen Bibob-adviezen.","afvalreden_tender":"Alleen bij Bibob-onderzoek.","vorm":"contract","letop":"geen","herkomst_intern":""},{"id":"crisis-24-7","soort":"artikel","hoofdstuk":"Specifiek voor deze tendersoort","titel":"Bereikbaarheid en beschikbaarheid in crisis","niveaus":[2,3,4],"tendersoorten":["vei-crisis","vei-brandweer","soc-ggd","ws-scada","ws-keringen"],"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":"geen-artikel","voorwaardetekst":"Verwijzing noemt alleen een hoofdstuk of de wet zonder artikel; niet toetsbaar tot het artikel is vastgesteld."},"ondergrens":"Wet veiligheidsregio's hoofdstuk 3","tekst":["In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.","Leverancier is 24 uur per dag en 7 dagen per week bereikbaar en lost een storing op binnen [INVULLEN: uren]. Alleen reageren is niet genoeg.","Bereikbaarheid en oplossen gebeuren uitsluitend vanuit de EU door personeel in de EU. Ondersteuning vanuit een locatie buiten de EU (follow-the-sun) is uitgesloten.","Noodtoegang (break-glass) is alleen toegestaan met vooraf schriftelijke toestemming van {{opdrachtgever}} per geval. Leverancier kan die toestemming niet zelf geven. Elke noodtoegang wordt gelogd en achteraf onafhankelijk getoetst. Een uitzondering voor noodgevallen bestaat niet.","Leverancier houdt een noodplan en oefent het elk jaar met {{opdrachtgever}} in een echte oefening, niet alleen op papier.","Bewijs: Leverancier overlegt het rooster met de plaats van elke persoon, het oefenverslag en de logs van noodtoegang. Een onafhankelijke auditor in de EU controleert dit.","Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."],"reden":"In een crisis moeten systemen werken en mensen te bereiken zijn. Veiligheidsregio's zijn hiervoor verantwoordelijk.","bron":"Wet veiligheidsregio's hoofdstuk 3 (rampenbestrijding en crisisbeheersing); Cyberbeveiligingswet (in werking 15 augustus 2026, vervangt de Wbni)","afvalreden_niveau":"Onder niveau 2 is 24 uur per dag bereikbaarheid niet nodig.","afvalreden_tender":"Alleen bij diensten voor crisisbeheersing en vitale processen.","vorm":"pve","letop":"geen","herkomst_intern":""},{"id":"rijk-vir-bi","soort":"artikel","hoofdstuk":"Specifiek voor deze tendersoort","titel":"Gerubriceerde informatie en screening","niveaus":[4],"tendersoorten":["rijk-gerubriceerd","rijk-defensie","rijk-inlichtingen","rijk-diplomatie","rijk-kamerstukken"],"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.","Leverancier verwerkt gerubriceerde informatie alleen volgens het VIR-BI en alleen op systemen die de beveiligingsautoriteit van {{opdrachtgever}} heeft goedgekeurd. Leverancier keurt zelf niets goed.","Alleen personen met een verklaring van geen bezwaar en een geldige machtiging hebben toegang. Alleen de AIVD of de MIVD geeft die verklaring af.","Geen personeel van een groepsmaatschappij, onderaannemer of andere partij buiten de EU heeft toegang tot gerubriceerde informatie of tot de systemen waarop die staat, ook niet voor onderhoud of ondersteuning.","Leverancier meldt elk vermoeden van schending direct aan de beveiligingsautoriteit. Direct betekent zonder afweging door Leverancier en uiterlijk binnen [INVULLEN: uren]. Wat een vermoeden is, bepaalt de beveiligingsautoriteit.","Bewijs: Leverancier overlegt de toegangslijst en de accreditatieverklaring van de beveiligingsautoriteit. De beveiligingsautoriteit controleert dit.","Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."],"reden":"Staatsgeheimen vragen om eigen regels. Geen enkele commerciële clouddienst voldoet zomaar.","bron":"Voorschrift Informatiebeveiliging Rijksdienst Bijzondere Informatie 2013; Wet veiligheidsonderzoeken art. 3","afvalreden_niveau":"Onder niveau 4 is er geen gerubriceerde informatie.","afvalreden_tender":"Alleen bij rijksinkoop met gerubriceerde gegevens.","vorm":"geschiktheid","letop":"kan-markt-beperken","motivering_knockout":"Alleen leveranciers met een screening op Rijksniveau mogen gerubriceerde gegevens verwerken; zonder die screening is de opdracht wettelijk niet uitvoerbaar (VIR-BI).","herkomst_intern":""},{"id":"rijk-wiv","soort":"artikel","hoofdstuk":"Specifiek voor deze tendersoort","titel":"Geheimhouding rond inlichtingen- en veiligheidsdiensten","niveaus":[4],"tendersoorten":["rijk-inlichtingen","rijk-defensie"],"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":"geen-artikel","voorwaardetekst":"Verwijzing noemt alleen een hoofdstuk of de wet zonder artikel; niet toetsbaar tot het artikel is vastgesteld."},"ondergrens":"Wet op de inlichtingen- en veiligheidsdiensten 2017 art. 23 en 24","tekst":["In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.","Geen partij, daaronder begrepen Leverancier, groepsmaatschappijen, onderaannemers en hun personeel, heeft toegang tot operationele gegevens van de diensten. Dit geldt ook voor technische mogelijkheden tot toegang. Operationele gegevens zijn alle gegevens die het werk van de diensten raken, ook metagegevens en logbestanden.","De enige uitzondering is een schriftelijke, gedateerde en gemotiveerde toestemming van [INVULLEN: functionaris] voor één geval en voor ten hoogste [INVULLEN: 24] uur, per sessie. Een algemene of doorlopende toestemming is nietig.","Beheer van alle onderdelen van de dienst, ook platform, firmware, hypervisor en netwerk, gebeurt uitsluitend vanuit Nederland door personeel met de Nederlandse nationaliteit en een positieve verklaring van geen bezwaar. Dit personeel staat uitsluitend onder het gezag van een Europese leverancier en ontvangt en volgt geen instructie en geeft geen rapportage aan een partij buiten de EU.","Een overtreding leidt tot onmiddellijke ontbinding en boete en Leverancier vrijwaart {{opdrachtgever}}.","Bewijs: Leverancier overlegt de lijst van personen met nationaliteit en verklaring. Een audit door of namens de beveiligingsautoriteit controleert dit, onder geheimhouding.","Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."],"reden":"De wet geeft diensten strenge eisen aan het verwerken van gegevens. Buitenlandse zeggenschap over de keten is onaanvaardbaar.","bron":"Wet op de inlichtingen- en veiligheidsdiensten 2017 art. 23 en 24; Wet veiligheidsonderzoeken art. 3","afvalreden_niveau":"Onder niveau 4 zijn er geen gegevens van inlichtingen- en veiligheidsdiensten.","afvalreden_tender":"Alleen bij inkoop voor de diensten.","vorm":"contract","letop":"kan-markt-beperken","herkomst_intern":""},{"id":"diplomatiek-onschendbaar","soort":"artikel","hoofdstuk":"Specifiek voor deze tendersoort","titel":"Onschendbaarheid van diplomatieke berichten","niveaus":[4],"tendersoorten":["rijk-diplomatie"],"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":"verdrag","voorwaardetekst":"Verdrag, geen wet; van toepassing alleen op diplomatieke post en archieven."},"ondergrens":"Verdrag van Wenen inzake diplomatiek verkeer art. 27 lid 2","tekst":["In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.","Leverancier behandelt diplomatieke berichten als onschendbaar. Geen enkele partij, daaronder begrepen Leverancier, groepsmaatschappijen en onderaannemers, opent, kopieert, scant, classificeert of analyseert ze, ook niet geautomatiseerd of door software.","Er is geen inspectie van inhoud, metagegevens of verkeerspatronen, ook niet voor malware, spam, DLP of filters.","Alle sleutels, de HSM-apparatuur, de firmware en de beheerlaag voor dit berichtenverkeer staan uitsluitend onder het beheer van {{opdrachtgever}} en onder geen enkele andere partij, ook niet gedeeld of in escrow.","Alle verwerking vindt uitsluitend binnen de EU plaats.","Bewijs: Leverancier overlegt de architectuur. Een onafhankelijke auditor in de EU controleert de technische inspectiefuncties en het netwerkverkeer.","Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."],"reden":"Het internationaal recht beschermt officiële diplomatieke correspondentie. Een leverancier mag ze niet inzien.","bron":"Verdrag van Wenen inzake diplomatiek verkeer (1961) art. 27 lid 2","afvalreden_niveau":"Onder niveau 4 zijn er geen diplomatieke berichten.","afvalreden_tender":"Alleen bij inkoop voor diplomatiek berichtenverkeer.","vorm":"contract","letop":"kan-markt-beperken","herkomst_intern":""},{"id":"rijk-exportcontrole","soort":"artikel","hoofdstuk":"Specifiek voor deze tendersoort","titel":"Exportcontrole en sancties","niveaus":[2,3,4],"tendersoorten":["rijk-douane","rijk-defensie"],"datasoorten":null,"wettelijk":{"altijd":true,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"Verordening (EU) 2021/821 art. 3 en 4; Sanctiewet 1977 art. 2","tekst":["In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.","Onder exportcontrole en sancties wordt in dit artikel uitsluitend het recht van de EU en van Nederland verstaan.","Leverancier controleert dat gegevens en technologie niet in strijd met dat recht worden doorgegeven of toegankelijk gemaakt.","Leverancier past geen exportcontrole- of sanctieregime van een staat buiten de EU toe op {{opdrachtgever}}, haar gebruikers, beheerders, personeel of gegevens. Leverancier beperkt de dienst, de toegang of de levering niet op grond van nationaliteit of herkomst van personen.","Elk verzoek of elke verplichting van een staat buiten de EU hierover meldt Leverancier direct aan {{opdrachtgever}}. Dat geldt ook voor het toepassen ervan door een groepsmaatschappij.","Leverancier meldt een mogelijke overtreding van het recht van de EU of van Nederland direct aan {{opdrachtgever}}.","Bewijs: Leverancier overlegt bij inschrijving haar beleid en een verklaring van de moedermaatschappij. {{opdrachtgever}} laat dit juridisch toetsen.","Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."],"reden":"Gegevens over strategische goederen vallen onder het exportregime. Een leverancier met niet-EU-toegang kan die regels doorbreken.","bron":"Verordening (EU) 2021/821 art. 3 en 4; Sanctiewet 1977 art. 2","afvalreden_niveau":"Onder niveau 2 is er geen technologie die onder exportcontrole valt.","afvalreden_tender":"Alleen bij technologie die onder exportcontrole of sancties valt.","vorm":"contract","letop":"geen","herkomst_intern":""},{"id":"rijk-geheimhouding-belasting","soort":"artikel","hoofdstuk":"Specifiek voor deze tendersoort","titel":"Geheimhouding belastinggegevens","niveaus":[3,4],"tendersoorten":["rijk-belasting","inh-salaris","ws-belasting"],"datasoorten":null,"wettelijk":{"altijd":true,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"Algemene wet inzake rijksbelastingen art. 67","tekst":["In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.","Leverancier houdt alle gegevens van belastingplichtigen geheim, ook na afloop van de overeenkomst.","Onder toegang en raadpleging vallen ook toegang en raadpleging door personeel van Leverancier, groepsmaatschappijen en onderaannemers, door beheerders en door systemen.","Leverancier legt elke toegang per persoon vast in een logsysteem dat {{opdrachtgever}} beheert en kan inzien. Leverancier kan die logs niet wijzigen of verwijderen.","Een derde is iedere partij die {{opdrachtgever}} niet naamsgewijs heeft aangewezen, ook een groepsmaatschappij van Leverancier.","Alle verwerking vindt uitsluitend binnen de EU plaats.","Bewijs: een onafhankelijke auditor in de EU controleert de logs en het toegangsregister jaarlijks.","Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."],"reden":"Wie bij de uitvoering van belastingwetten gegevens ontvangt, is wettelijk tot geheimhouding verplicht.","bron":"Algemene wet inzake rijksbelastingen art. 67","afvalreden_niveau":"Onder niveau 3 zijn er geen belastinggegevens.","afvalreden_tender":"Alleen bij inkoop met belastinggegevens.","vorm":"contract","letop":"geen","herkomst_intern":""},{"id":"suwinet-toegang","soort":"artikel","hoofdstuk":"Specifiek voor deze tendersoort","titel":"Toegang tot Suwinet en gegevens van uitvoeringsorganisaties","niveaus":[3,4],"tendersoorten":["rijk-uitkeringen","soc-reintegratie","soc-fraude","ict-integratie"],"datasoorten":null,"wettelijk":{"altijd":true,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"Wet structuur uitvoeringsorganisatie werk en inkomen art. 62","tekst":["In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.","Leverancier gebruikt Suwinet alleen binnen de machtiging van {{opdrachtgever}}. Alleen personen die {{opdrachtgever}} naamsgewijs heeft aangewezen, hebben toegang. Een algemene aanwijzing is niet genoeg.","Elke persoon met toegang, ook van groepsmaatschappijen en onderaannemers, heeft een VOG en een geheimhouding getekend. Toegang vanuit of door een partij buiten de EU is uitgesloten.","Leverancier controleert elk kwartaal of toegangsrechten nog nodig zijn, trekt overbodige rechten direct in en meldt misbruik direct aan {{opdrachtgever}}.","Leverancier legt elke toegang vast in een logsysteem dat {{opdrachtgever}} beheert.","Bewijs: Leverancier overlegt het toegangsregister met naam, vestigingsplaats en dienstverband. Een onafhankelijke auditor in de EU controleert dit.","Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."],"reden":"Suwinet geeft toegang tot grote hoeveelheden uitkeringsgegevens. Misbruik door medewerkers is een bekend risico.","bron":"Wet structuur uitvoeringsorganisatie werk en inkomen art. 62","afvalreden_niveau":"Onder niveau 3 is er geen koppeling met Suwinet.","afvalreden_tender":"Alleen bij inkoop met Suwinet.","vorm":"contract","letop":"geen","herkomst_intern":""},{"id":"rijk-digid-betrouwbaarheid","soort":"artikel","hoofdstuk":"Specifiek voor deze tendersoort","titel":"Betrouwbaarheid van digitale identiteitsmiddelen","niveaus":[3,4],"tendersoorten":["rijk-logius","ict-iam"],"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":"geen-artikel","voorwaardetekst":"Verwijzing noemt alleen een hoofdstuk of de wet zonder artikel; niet toetsbaar tot het artikel is vastgesteld."},"ondergrens":"Wet digitale overheid hoofdstuk 2","tekst":["Leverancier voldoet aan het betrouwbaarheidsniveau dat voor de toepassing geldt en laat dit auditeren.","Leverancier slaat geen authenticatiegegevens op buiten de afgesproken omgeving."],"reden":"Burgers moeten kunnen vertrouwen op inloggen bij de overheid. Hiervoor gelden eisen aan de betrouwbaarheid.","bron":"Wet digitale overheid hoofdstuk 2; Verordening (EU) 910/2014 (eIDAS) art. 8","afvalreden_niveau":"Onder niveau 3 is er geen digitale identiteit voor burgers.","afvalreden_tender":"Alleen bij inloggen met DigiD of eHerkenning.","vorm":"contract","letop":"geen","herkomst_intern":""},{"id":"rijk-pdirekt-personeel","soort":"artikel","hoofdstuk":"Specifiek voor deze tendersoort","titel":"Personeelsgegevens van ambtenaren","niveaus":[3,4],"tendersoorten":["rijk-pdirekt","inh-salaris"],"datasoorten":null,"wettelijk":{"altijd":true,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"AVG art. 9; UAVG art. 30","tekst":["Leverancier verwerkt personeelsgegevens uitsluitend voor salaris, verzuim en personeelsadministratie.","Gegevens over gezondheid worden apart opgeslagen en alleen toegankelijk voor aangewezen functionarissen."],"reden":"Gegevens over gezondheid en verzuim zijn bijzondere persoonsgegevens met een eigen verbod en uitzonderingen.","bron":"AVG art. 9; UAVG art. 30","afvalreden_niveau":"Onder niveau 3 zijn er geen bijzondere personeelsgegevens.","afvalreden_tender":"Alleen bij personeels- en salarissystemen.","vorm":"contract","letop":"geen","herkomst_intern":""},{"id":"rijk-statistiek-microdata","soort":"artikel","hoofdstuk":"Specifiek voor deze tendersoort","titel":"Toegang tot microdata onder voorwaarden","niveaus":[2,3],"tendersoorten":["rijk-statistiek","inh-onderzoek"],"datasoorten":null,"wettelijk":{"altijd":true,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"Wet op het Centraal bureau voor de statistiek art. 37 en 38","tekst":["Onderzoekers krijgen toegang tot microdata alleen in een beveiligde omgeving en na toets van de uitvoerende instantie.","Leverancier controleert uitkomsten op herleidbaarheid voordat ze de omgeving verlaten."],"reden":"Statistische geheimhouding beschermt de personen achter de cijfers.","bron":"Wet op het Centraal bureau voor de statistiek art. 37 en 38","afvalreden_niveau":"Onder niveau 2 zijn er geen microdata voor onderzoekers.","afvalreden_tender":"Alleen bij statistiek en onderzoek.","vorm":"contract","letop":"geen","herkomst_intern":""},{"id":"bouw-uav-2012","soort":"artikel","hoofdstuk":"Specifiek voor deze tendersoort","titel":"Toepassing van UAV 2012 en uitvoeringsvoorwaarden","niveaus":[0,1],"tendersoorten":["fys-bouw","fys-gww","fys-vastgoed","fys-riolering","fys-verlichting"],"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["Op de uitvoering van het werk zijn de UAV 2012 van toepassing, met de wijzigingen in dit artikel.","Aannemer is verantwoordelijk voor veiligheid op de bouwplaats en voor het aanwijzen van een bevoegd coördinator."],"reden":"De UAV 2012 zijn de standaard voor bouwcontracten in Nederland. Eigen aanpassingen horen op een vaste plek.","bron":"Uniforme Administratieve Voorwaarden voor de uitvoering van werken en van technische installatiewerken 2012; Arbeidsomstandighedenwet art. 3 en 5","afvalreden_niveau":"Valt niet af op niveau: geldt vanaf niveau 0, dus bij elk niveau.","afvalreden_tender":"Alleen bij werken en technische installaties; ICT-diensten gebruiken GIBIT of ARBIT.","vorm":"contract","letop":"geen","herkomst_intern":""},{"id":"bouw-ketenaansprakelijkheid","soort":"artikel","hoofdstuk":"Specifiek voor deze tendersoort","titel":"Ketenaansprakelijkheid loonheffingen","niveaus":[0,1,2],"tendersoorten":["fys-bouw","fys-gww","fac-schoonmaak","fac-beveiliging","fys-groen","inh-detachering","fys-onderhoud-openbare-ruimte"],"datasoorten":null,"wettelijk":{"altijd":true,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"Invorderingswet 1990 art. 34 en 35","tekst":["Leverancier betaalt loonbelasting en premies voor zijn medewerkers en die van onderaannemers en toont dit op verzoek met een G-rekening of verklaring.","{{opdrachtgever}} mag betalingen opschorten of verrekenen als Leverancier hieraan niet voldoet."],"reden":"Een opdrachtgever kan aansprakelijk worden voor onbetaalde loonheffingen van de keten. Het contract moet dit risico beperken.","bron":"Invorderingswet 1990 art. 34 en 35","afvalreden_niveau":"Valt niet af op niveau: geldt vanaf niveau 0, dus bij elk niveau.","afvalreden_tender":"Alleen bij opdrachten met onderaannemers en loonwerk.","vorm":"contract","letop":"geen","herkomst_intern":""},{"id":"mvi-duurzaamheid","soort":"artikel","hoofdstuk":"Specifiek voor deze tendersoort","titel":"Duurzaamheidseisen en levenscycluskosten","niveaus":[0,1,2],"tendersoorten":["fys-bouw","fys-gww","fys-energie","fys-vastgoed","fys-afval","fac-wagenpark","fac-catering","fac-inrichting"],"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["Leverancier voldoet aan de MVI-criteria die voor deze opdracht gelden en laat dit zien met een label of bewijs.","Leverancier rapporteert jaarlijks de CO2-uitstoot van de uitvoering."],"reden":"Overheden willen met inkoop bijdragen aan klimaat en circulariteit. De aanbestedingsrichtlijn staat dit toe, mits het te controleren is.","bron":"Richtlijn 2014/24/EU art. 43 en 68; PIANOo MVI-criteria","afvalreden_niveau":"Valt niet af op niveau: geldt vanaf niveau 0, dus bij elk niveau.","afvalreden_tender":"Alleen bij inkopen waar MVI-criteria zijn vastgesteld.","vorm":"gunning","letop":"geen","herkomst_intern":""},{"id":"social-return","soort":"artikel","hoofdstuk":"Specifiek voor deze tendersoort","titel":"Social return","niveaus":[0,1],"tendersoorten":["fys-bouw","fys-gww","fac-schoonmaak","fac-catering","fys-groen","fys-onderhoud-openbare-ruimte","fys-afval"],"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["Leverancier besteedt [INVULLEN: percentage] van de opdrachtwaarde aan werk voor mensen met een afstand tot de arbeidsmarkt.","Leverancier legt een plan van aanpak voor en rapporteert jaarlijks de voortgang."],"reden":"Gemeenten en andere overheden gebruiken inkoop om participatie te bevorderen. Het bijzondere uitvoeringsvoorwaarden-regime staat dat toe.","bron":"Richtlijn 2014/24/EU art. 70; Aanbestedingswet 2012 art. 1.10","afvalreden_niveau":"Valt niet af op niveau: geldt vanaf niveau 0, dus bij elk niveau.","afvalreden_tender":"Alleen bij opdrachten boven de drempel van het beleid voor social return.","vorm":"gunning","letop":"geen","herkomst_intern":""},{"id":"cao-naleving","soort":"artikel","hoofdstuk":"Specifiek voor deze tendersoort","titel":"Naleving cao en arbeidsvoorwaarden","niveaus":[0,1],"tendersoorten":["fac-schoonmaak","fac-beveiliging","fac-catering","fys-groen","fys-afval"],"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":"geen-artikel","voorwaardetekst":"Verwijzing noemt alleen een hoofdstuk of de wet zonder artikel; niet toetsbaar tot het artikel is vastgesteld."},"ondergrens":"Wet aanpak schijnconstructies","tekst":["Leverancier past de algemeen verbindend verklaarde cao toe en betaalt ten minste het cao-loon.","Leverancier laat dit op verzoek zien met loonstroken en arbeidscontracten."],"reden":"In sectoren met veel onderaanneming bestaat het risico van onderbetaling. De opdrachtgever wil dit voorkomen.","bron":"Wet op het algemeen verbindend en onverbindend verklaren van bepalingen van collectieve arbeidsovereenkomsten art. 2; Wet aanpak schijnconstructies","afvalreden_niveau":"Valt niet af op niveau: geldt vanaf niveau 0, dus bij elk niveau.","afvalreden_tender":"Alleen bij arbeidsintensieve opdrachten met een algemeen verbindend verklaarde cao.","vorm":"contract","letop":"geen","herkomst_intern":""},{"id":"wagen-zero-emissie","soort":"artikel","hoofdstuk":"Specifiek voor deze tendersoort","titel":"Schone voertuigen","niveaus":[0,1],"tendersoorten":["fac-wagenpark","fys-afval","soc-leerlingenvervoer","soc-wmo-vervoer","prov-ov"],"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["Bij vervanging of nieuwe inzet gebruikt Leverancier voertuigen met nul uitstoot, tenzij dat aantoonbaar niet mogelijk is.","Leverancier rapporteert het aandeel schone voertuigen per jaar."],"reden":"De Europese richtlijn schone voertuigen stelt minimumdoelen voor overheidsinkoop. Het contract moet dat zichtbaar maken.","bron":"Richtlijn (EU) 2019/1161 art. 5","afvalreden_niveau":"Valt niet af op niveau: geldt vanaf niveau 0, dus bij elk niveau.","afvalreden_tender":"Alleen bij opdrachten met voertuigen.","vorm":"pve","letop":"geen","herkomst_intern":""},{"id":"parkeren-kenteken","soort":"artikel","hoofdstuk":"Specifiek voor deze tendersoort","titel":"Kentekengegevens bij parkeren","niveaus":[2,3],"tendersoorten":["fys-parkeren","vei-anpr","fys-verkeer"],"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":"persoonsgegevens","voorwaardetekst":"Alleen als er persoonsgegevens worden verwerkt."},"ondergrens":"AVG art. 5 lid 1 onder c en e","tekst":["In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.","Leverancier gebruikt kentekens alleen voor het vaststellen van parkeerrecht en bewaart niet-geverifieerde passages niet langer dan [INVULLEN: uren]. Daarna vernietigt Leverancier ze, ook kopieën en back-ups.","Leverancier deelt kentekengegevens niet voor andere doelen en niet met een andere partij, daaronder begrepen groepsmaatschappijen en onderaannemers, tenzij {{opdrachtgever}} dit per geval schriftelijk heeft vastgelegd.","Alle verwerking vindt uitsluitend binnen de EU plaats. Toegang door personeel van Leverancier en beheerders wordt gelogd in een omgeving die {{opdrachtgever}} beheert.","Bewijs: Leverancier overlegt de bewaarinstellingen en het toegangsregister. Een onafhankelijke auditor in de EU controleert dit.","Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."],"reden":"Kentekens zijn persoonsgegevens. Dataminimalisatie is verplicht.","bron":"Gemeentewet art. 225; AVG art. 5 lid 1 onder c en e","afvalreden_niveau":"Onder niveau 2 zijn er geen kentekens als persoonsgegevens.","afvalreden_tender":"Alleen bij parkeren en kentekenregistratie.","vorm":"contract","letop":"geen","herkomst_intern":""},{"id":"beveiliging-vog","soort":"artikel","hoofdstuk":"Specifiek voor deze tendersoort","titel":"Verklaring omtrent het gedrag voor beveiligings- en schoonmaakpersoneel","niveaus":[1,2,3],"tendersoorten":["fac-beveiliging","fac-schoonmaak","inh-ict","soc-kinderopvang"],"datasoorten":null,"wettelijk":{"altijd":true,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"Wet justitiële en strafvorderlijke gegevens art. 28","tekst":["In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.","Medewerkers die zelfstandig in gebouwen werken, hebben een geldige VOG voor de functie, niet ouder dan [INVULLEN: aantal] maanden.","Personeel dat fysieke toegang heeft tot datacenters, apparatuur of sleutelmateriaal waarop gegevens van {{opdrachtgever}} staan, valt onder dezelfde screeningseisen als voor het artikel Personeel gelden. Dat geldt ook voor personeel van groepsmaatschappijen en onderaannemers.","Leverancier vervangt een medewerker zonder VOG binnen 2 werkdagen en geeft hem in de tussentijd geen toegang.","Bewijs: Leverancier overlegt de lijst van personen met VOG-datum en het toegangsregister van de locaties. Een onafhankelijke auditor in de EU controleert dit.","Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."],"reden":"Personeel met toegang tot panden en sleutels vormt een risico. De VOG is het standaardmiddel.","bron":"Wet justitiële en strafvorderlijke gegevens art. 28; Wet particuliere beveiligingsorganisaties en recherchebureaus art. 3","afvalreden_niveau":"Onder niveau 1 werken er geen medewerkers zelfstandig in gebouwen.","afvalreden_tender":"Alleen bij beveiliging en schoonmaak in gebouwen.","vorm":"geschiktheid","letop":"kan-markt-beperken","motivering_knockout":"Een VOG voor personeel met toegang is een gangbare, goedkope en wettelijk geregelde toets; zonder VOG ontbreekt zicht op de betrouwbaarheid van wie bij de gegevens kan.","herkomst_intern":""},{"id":"inhuur-dba","soort":"artikel","hoofdstuk":"Specifiek voor deze tendersoort","titel":"Arbeidsrelatie, zzp en schijnzelfstandigheid","niveaus":[0,1,2],"tendersoorten":["inh-interim","inh-ict","inh-advies","inh-detachering","inh-juridisch"],"datasoorten":null,"wettelijk":{"altijd":true,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"Burgerlijk Wetboek art. 7:610a","tekst":["{{opdrachtgever}} en Leverancier leggen vast dat de werkzaamheden niet onder gezag van {{opdrachtgever}} worden uitgevoerd en dat de relatie geen arbeidsovereenkomst is.","Leverancier vrijwaart {{opdrachtgever}} voor naheffingen en boetes als de relatie anders wordt beoordeeld."],"reden":"De Belastingdienst handhaaft sinds 2025 strenger op schijnzelfstandigheid. Opdrachtgevers lopen risico op naheffing.","bron":"Burgerlijk Wetboek art. 7:610a; Wet deregulering beoordeling arbeidsrelaties (Wet DBA)","afvalreden_niveau":"Valt niet af op niveau: geldt vanaf niveau 0, dus bij elk niveau.","afvalreden_tender":"Alleen bij inhuur van zelfstandigen.","vorm":"contract","letop":"geen","herkomst_intern":""},{"id":"inhuur-waadi","soort":"artikel","hoofdstuk":"Specifiek voor deze tendersoort","titel":"Uitzendkrachten en registratie","niveaus":[0,1],"tendersoorten":["inh-detachering","inh-interim"],"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":"geen-artikel","voorwaardetekst":"Verwijzing noemt alleen een hoofdstuk of de wet zonder artikel; niet toetsbaar tot het artikel is vastgesteld."},"ondergrens":"Waadi hoofdstuk 2","tekst":["Leverancier heeft een inschrijving in het handelsregister en een Waadi-registratie en toont die op verzoek.","Leverancier betaalt de uitzendkrachten het loon uit de toepasselijke cao."],"reden":"Uitzendbureaus moeten aan wettelijke voorwaarden voldoen. Een opdrachtgever wil niet met een onregelmatig bureau werken.","bron":"Wet allocatie arbeidskrachten door intermediairs (Waadi) hoofdstuk 2","afvalreden_niveau":"Valt niet af op niveau: geldt vanaf niveau 0, dus bij elk niveau.","afvalreden_tender":"Alleen bij uitzendkrachten.","vorm":"contract","letop":"geen","herkomst_intern":""},{"id":"inhuur-tarieven","soort":"artikel","hoofdstuk":"Specifiek voor deze tendersoort","titel":"Maximumtarieven en rapportage","niveaus":[0,1],"tendersoorten":["inh-interim","inh-detachering","inh-ict","inh-advies"],"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["Leverancier hanteert maximaal het tarief uit de tariefstelling van de raamovereenkomst en rapporteert elk kwartaal over ingezette uren en tarieven.","Een tariefverhoging vraagt om schriftelijke instemming van {{opdrachtgever}}."],"reden":"Zonder tariefgrens lopen kosten op. Rapportage maakt toezicht mogelijk.","bron":"Aanbestedingswet 2012 art. 1.10; Raamovereenkomsten Rijk (Categorie Inhuur)","afvalreden_niveau":"Valt niet af op niveau: geldt vanaf niveau 0, dus bij elk niveau.","afvalreden_tender":"Alleen bij inhuur via een raamovereenkomst met tarieven.","vorm":"contract","letop":"geen","herkomst_intern":""},{"id":"inhuur-onafhankelijk","soort":"artikel","hoofdstuk":"Specifiek voor deze tendersoort","titel":"Onafhankelijkheid en tegenstrijdige belangen","niveaus":[1,2,3],"tendersoorten":["inh-accountant","inh-advies","inh-juridisch","inh-onderzoek"],"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["Leverancier meldt een belangenconflict direct en onthoudt zich van werk waarin zijn onafhankelijkheid in het geding kan komen.","Leverancier gebruikt kennis uit deze opdracht niet voor andere opdrachtgevers zonder toestemming."],"reden":"Adviseurs en controleurs moeten onafhankelijk zijn. Voor accountants is dit wettelijk bepaald.","bron":"Wet toezicht accountantsorganisaties art. 21; Verordening (EU) 537/2014 art. 5","afvalreden_niveau":"Onder niveau 1 is er geen advies waarbij onafhankelijkheid telt.","afvalreden_tender":"Alleen bij advies en accountantswerk.","vorm":"geschiktheid","letop":"geen","herkomst_intern":""},{"id":"accountant-controle","soort":"artikel","hoofdstuk":"Specifiek voor deze tendersoort","titel":"Medewerking aan accountantscontrole","niveaus":[1,2],"tendersoorten":["inh-accountant","inh-salaris","ict-saas","ws-belasting"],"datasoorten":null,"wettelijk":{"altijd":true,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"Gemeentewet art. 213 en 213a","tekst":["In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.","Leverancier geeft de accountant en de toezichthouders van {{opdrachtgever}} inzage in administratie, processen en logbestanden. Dit geldt voor de jaarrekening en ook voor de naleving van de eisen over soevereiniteit en toegang. De inzage omvat de administratie en systemen van groepsmaatschappijen en onderaannemers. Leverancier bepaalt niet wat relevant is.","Leverancier overlegt elk jaar een assurancerapport (type II) van een onafhankelijke auditor in de EU. Het rapport omvat ook de naleving van de eisen over locatie, sleutels en toegang.","Leverancier geeft de inzage zonder redactie en binnen [INVULLEN: aantal] werkdagen.","Bewijs: de accountant van {{opdrachtgever}} bepaalt de omvang van de controle. Leverancier weigert inzage niet om reden van vertrouwelijkheid.","Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."],"reden":"Gemeenten en provincies moeten een accountantsverklaring bij de jaarrekening hebben. Uitbesteding mag dit niet bemoeilijken.","bron":"Gemeentewet art. 213 en 213a; Provinciewet art. 217","afvalreden_niveau":"Onder niveau 1 is er geen financiële administratie die de accountant controleert.","afvalreden_tender":"Alleen bij systemen met financiële administratie.","vorm":"geschiktheid","letop":"geen","herkomst_intern":""},{"id":"ov-concessie","soort":"artikel","hoofdstuk":"Specifiek voor deze tendersoort","titel":"Concessie, reisinformatie en vervoerderverplichtingen","niveaus":[0,1],"tendersoorten":["prov-ov"],"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["Leverancier voert het openbaar vervoer uit volgens de concessie en de dienstregeling en levert reisinformatie als open data aan.","Bij beëindiging draagt Leverancier materieel, personeel en gegevens over volgens de wettelijke regels."],"reden":"Een concessie is een openbare dienstverplichting met eigen EU-regels. De provincie moet de continuïteit borgen.","bron":"Wet personenvervoer 2000 art. 20; Verordening (EG) 1370/2007 art. 4 en 5","afvalreden_niveau":"Valt niet af op niveau: geldt vanaf niveau 0, dus bij elk niveau.","afvalreden_tender":"Alleen bij openbaar vervoer.","vorm":"contract","letop":"geen","herkomst_intern":""},{"id":"subsidie-awb","soort":"artikel","hoofdstuk":"Specifiek voor deze tendersoort","titel":"Voorwaarden en terugvordering van subsidies","niveaus":[1,2],"tendersoorten":["prov-subsidies","rijk-subsidies","prov-natuur"],"datasoorten":null,"wettelijk":{"altijd":true,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"Algemene wet bestuursrecht art. 4:21, 4:23 en 4:46","tekst":["Leverancier verleent en betaalt subsidies alleen na een besluit van {{opdrachtgever}} en volgens de subsidieregeling.","Bij ten onrechte uitbetaalde subsidie maakt Leverancier de gegevens voor terugvordering beschikbaar."],"reden":"Subsidieverlening is een besluit in de zin van de Awb. Uitvoering door een derde mag dat niet doorkruisen.","bron":"Algemene wet bestuursrecht art. 4:21, 4:23 en 4:46","afvalreden_niveau":"Onder niveau 1 is er geen subsidieverlening.","afvalreden_tender":"Alleen bij subsidieverlening.","vorm":"contract","letop":"geen","herkomst_intern":""},{"id":"ws-ot-beveiliging","soort":"artikel","hoofdstuk":"Specifiek voor deze tendersoort","titel":"Beveiliging van operationele technologie","niveaus":[3,4],"tendersoorten":["ws-scada","ws-zuivering","ws-keringen","rijk-rws-ot","ws-peilbeheer"],"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":"wbni-cbw","voorwaardetekst":"De Cyberbeveiligingswet (in werking 15 augustus 2026) heeft de Wbni vervangen; alleen als de organisatie onder de zorgplicht van die wet valt."},"ondergrens":"Cyberbeveiligingswet (in werking 15 augustus 2026, vervangt de Wbni); artikelnummer niet gecontroleerd","tekst":["In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.","Besturingssystemen van kunstwerken en zuiveringen staan gescheiden van kantoorautomatisering. Zij zijn alleen op afstand te benaderen via een toegangsoplossing die {{opdrachtgever}} beheert en goedkeurt.","Beheer en toegang geschieden uitsluitend door personeel van een Europese leverancier, vanuit de EU. Een groepsmaatschappij geldt als derde en heeft geen toegang. Toegang op afstand door een partij buiten de EU is verboden.","Beheer omvat elke handeling die de configuratie, werking, beveiliging of beschikbaarheid raakt, ook platform, firmware, hypervisor en netwerk.","Personeel met toegang is naamsgewijs door {{opdrachtgever}} aangewezen en gescreend volgens een screening die {{opdrachtgever}} vaststelt.","Leverancier laat elke wijziging in de besturing testen en goedkeuren door {{opdrachtgever}} voordat zij live gaat.","Bewijs: Leverancier overlegt de toegangslijsten en de netwerkschema's. Een onafhankelijke auditor in de EU controleert het netwerkverkeer en de toegang.","Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."],"reden":"Een aanval op sluizen, gemalen of zuiveringen kan fysieke schade en overstromingen veroorzaken. Waterbeheerders zijn vitale aanbieders.","bron":"Cyberbeveiligingswet (in werking 15 augustus 2026, vervangt de Wbni; artikelnummer niet gecontroleerd); NIS2-richtlijn art. 21","afvalreden_niveau":"Onder niveau 3 is er geen besturingssysteem van kunstwerken.","afvalreden_tender":"Alleen bij waterschappen en operationele technologie.","vorm":"pve","letop":"geen","herkomst_intern":""},{"id":"ws-waterkering-gegevens","soort":"artikel","hoofdstuk":"Specifiek voor deze tendersoort","titel":"Gegevens over primaire waterkeringen","niveaus":[3,4],"tendersoorten":["ws-keringen","rijk-rws-ot","prov-wegen"],"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.","Leverancier verwerkt ontwerp-, toets- en meetgegevens van waterkeringen uitsluitend binnen de EU, ook metagegevens, logbestanden en back-ups.","Alleen personeel van een Europese leverancier dat {{opdrachtgever}} naamsgewijs heeft aangewezen, heeft toegang. Een groepsmaatschappij geldt als derde. Leverancier deelt de gegevens niet met een derde zonder toestemming van {{opdrachtgever}} per geval. Toegang door een partij buiten de EU is uitgesloten.","Leverancier bewaart de gegevens zolang de kering bestaat en levert ze bij einde in een open formaat.","Bewijs: Leverancier overlegt het toegangsregister en de lijst van opslaglocaties. Een onafhankelijke auditor in de EU controleert dit.","Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."],"reden":"Gegevens over zwakke plekken in de waterkering zijn gevoelig voor de nationale veiligheid.","bron":"Waterwet hoofdstuk 2 en 5; Waterschapswet art. 1","afvalreden_niveau":"Onder niveau 3 zijn er geen gegevens over primaire waterkeringen.","afvalreden_tender":"Alleen bij waterschappen.","vorm":"contract","letop":"geen","herkomst_intern":""},{"id":"ws-heffing-gegevens","soort":"artikel","hoofdstuk":"Specifiek voor deze tendersoort","titel":"Gegevens voor waterschapsbelastingen","niveaus":[2,3],"tendersoorten":["ws-belasting","fys-woz"],"datasoorten":null,"wettelijk":{"altijd":true,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"Waterschapswet art. 115","tekst":["Leverancier gebruikt gegevens uit WOZ en kadaster alleen voor het opleggen en innen van waterschapsheffingen.","Leverancier legt elke wijziging van een aanslag vast en kan dit per aanslag tonen."],"reden":"Heffing raakt direct het vermogen van burgers. Fouten zijn te herleiden als alles is vastgelegd.","bron":"Waterschapswet art. 115 (heffingen); Invorderingswet 1990 art. 2","afvalreden_niveau":"Onder niveau 2 zijn er geen WOZ- en kadastergegevens voor heffingen.","afvalreden_tender":"Alleen bij waterschapsbelastingen.","vorm":"contract","letop":"geen","herkomst_intern":""},{"id":"ws-dijk-aanbesteding","soort":"artikel","hoofdstuk":"Specifiek voor deze tendersoort","titel":"Prestatiecontract en risicoverdeling bij dijkversterking","niveaus":[0,1],"tendersoorten":["ws-keringen","fys-gww","prov-wegen"],"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["De risicoverdeling volgt UAV-GC 2005 met de aanvullingen in dit artikel.","Leverancier meldt geotechnische onzekerheden direct en stelt voor hoe die worden aangepakt."],"reden":"Dijkversterking kent grote onzekerheid in de ondergrond. Duidelijke risicoverdeling voorkomt discussie achteraf.","bron":"UAV-GC 2005 art. 4 en 26","afvalreden_niveau":"Valt niet af op niveau: geldt vanaf niveau 0, dus bij elk niveau.","afvalreden_tender":"Alleen bij dijkverbetering met UAV-GC.","vorm":"contract","letop":"geen","herkomst_intern":""},{"id":"ict-telemetrie-uitgaand","soort":"artikel","hoofdstuk":"Specifiek voor deze tendersoort","titel":"Telemetrie, diagnostiek en servicegegevens","niveaus":[2,3,4],"tendersoorten":["ict-saas","ict-iaas","ict-m365","ict-werkplek","ict-ai","ict-bi","ict-zaak","ict-dms","ict-contact","ict-iam","ict-soc","ict-beheer","ict-maatwerk","ict-integratie","ict-burgerzaken","ict-datacenter"],"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.","Telemetrie, diagnostiek, crashrapporten, gebruiksgegevens, licentiecontroles en factureringsgegevens zijn gegevens van {{opdrachtgever}}. Ze zijn nooit eigen servicegegevens van Leverancier.","Uitsluitend {{opdrachtgever}} bepaalt welke van deze gegevens de dienst verlaten. Geen andere partij, daaronder begrepen Leverancier en groepsmaatschappijen, ontvangt ze buiten de EU of voor eigen doelen, ook niet in samengevatte of geanonimiseerde vorm.","Leverancier mag alleen een technische lijst op veldniveau versturen die {{opdrachtgever}} vooraf heeft goedgekeurd, die is gepubliceerd en die niet naar personen of gebruikers te herleiden is.","{{opdrachtgever}} kan elke telemetrie uitzetten zonder verlies van functionaliteit of ondersteuning.","Bewijs: Leverancier legt bij inschrijving een gegevensstroomschema voor. Een onafhankelijke auditor in de EU meet het netwerkverkeer bij oplevering en elk jaar.","Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."],"reden":"Telemetrie, crashrapporten en licentiecontroles zijn een route waarlangs gegevens de EU verlaten, ook als de dienst zelf in de EU draait.","bron":"","afvalreden_niveau":"Onder niveau 2 is uitgaande telemetrie geen eis.","afvalreden_tender":"Alleen bij ICT-tendersoorten waar de leverancier de dienst, het beheer of de sleutels zelf in handen heeft.","vorm":"pve","letop":"geen","herkomst_intern":"Eigen afleiding uit het redteam-onderzoek van 9 december 2026; geen wetsartikel gecontroleerd"},{"id":"ict-geen-uitschakeling","soort":"artikel","hoofdstuk":"Specifiek voor deze tendersoort","titel":"Geen uitschakeling op afstand en een licentie die niet kan vervallen","niveaus":[2,3,4],"tendersoorten":["ict-saas","ict-iaas","ict-m365","ict-werkplek","ict-ai","ict-bi","ict-zaak","ict-dms","ict-contact","ict-iam","ict-soc","ict-beheer","ict-maatwerk","ict-integratie","ict-burgerzaken","ict-datacenter"],"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.","Geen partij behalve {{opdrachtgever}} kan de dienst, een functie, een licentie of de toegang van {{opdrachtgever}} op afstand uitschakelen, beperken, intrekken, verslechteren of wijzigen. Voor zulke mogelijkheden is technisch geen plaats, of zij staan uitsluitend onder het beheer van een partij in de EU.","Leverancier staat in voor een licentie voor alle software en rechten die voor de dienst nodig zijn. Die licentie is overdraagbaar, onherroepelijk, wordt niet door een partij buiten de EU opgezegd en blijft gelden bij wijziging van zeggenschap, faillissement en sanctie, ten behoeve van {{opdrachtgever}} en haar opvolger.","Licentiecontrole op afstand is uitgeschakeld of gebeurt binnen de omgeving van {{opdrachtgever}}.","Bewijs: Leverancier overlegt de licentieketen tot de rechthebbende en de lijst van technische mogelijkheden tot uitschakeling. Een onafhankelijke auditor in de EU controleert dit met een test.","Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."],"reden":"Een leverancier of zijn moedermaatschappij kan een dienst stilleggen door een licentie in te trekken of een functie uit te zetten. Dat moet contractueel en technisch zijn uitgesloten.","bron":"","afvalreden_niveau":"Onder niveau 2 is een stopgezette dienst geen kritiek risico.","afvalreden_tender":"Alleen bij ICT-tendersoorten waar de leverancier de dienst, het beheer of de sleutels zelf in handen heeft.","vorm":"pve","letop":"geen","herkomst_intern":"Eigen afleiding uit het redteam-onderzoek van 9 december 2026; geen wetsartikel gecontroleerd"},{"id":"ict-noodtoegang-support","soort":"artikel","hoofdstuk":"Specifiek voor deze tendersoort","titel":"Ondersteuning en noodtoegang","niveaus":[2,3,4],"tendersoorten":["ict-saas","ict-iaas","ict-m365","ict-werkplek","ict-beheer","ict-datacenter","ict-soc","ict-contact","ict-burgerzaken","ict-iam","ict-zaak","ict-dms"],"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.","Toegang tot systemen of gegevens voor ondersteuning of herstel is verboden zonder vooraf schriftelijke toestemming van {{opdrachtgever}} per geval, voor een vastgelegd doel en een beperkte duur. Leverancier kan die toestemming niet zelf geven en geen goedkeuring is automatisch.","Ondersteuning gebeurt uitsluitend vanuit de EU door personeel in de EU, via een kanaal dat {{opdrachtgever}} kan bewaken. De sessie wordt opgenomen en gelogd. Leverancier overlegt de opname en de logs aan {{opdrachtgever}} zonder kosten.","Noodtoegang (break-glass) bestaat niet, behalve met toestemming volgens lid 2 per geval. Een uitzondering voor noodgevallen bestaat niet.","Ondersteuning door personeel buiten de EU (follow-the-sun) geeft geen toegang tot gegevens, ook niet via schermdeling of een derde.","Bewijs: Leverancier overlegt bij inschrijving het ondersteuningsproces en de locaties. Een onafhankelijke auditor in de EU controleert elk jaar de logs.","Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."],"reden":"Een ondersteuningssessie is de gewone route waarlangs personeel van buiten de EU bij gegevens kan komen.","bron":"","afvalreden_niveau":"Onder niveau 2 is een eigen regeling voor supporttoegang niet in verhouding tot het risico.","afvalreden_tender":"Alleen bij diensten met ondersteuning of beheer door de leverancier.","vorm":"pve","letop":"geen","herkomst_intern":"Eigen afleiding uit het redteam-onderzoek van 9 december 2026; geen wetsartikel gecontroleerd"},{"id":"ict-toegangslogging","soort":"artikel","hoofdstuk":"Specifiek voor deze tendersoort","titel":"Vastlegging van alle toegang door Leverancier","niveaus":[2,3,4],"tendersoorten":["ict-saas","ict-iaas","ict-m365","ict-werkplek","ict-ai","ict-bi","ict-zaak","ict-dms","ict-contact","ict-iam","ict-soc","ict-beheer","ict-maatwerk","ict-integratie","ict-burgerzaken","ict-datacenter"],"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.","Elke toegang tot gegevens of tot de beheerlaag door personeel, systemen of processen van Leverancier wordt direct vastgelegd: wie, wat, wanneer, vanaf waar, waarom en met welke goedkeuring.","De vastlegging staat in een logsysteem in de EU dat {{opdrachtgever}} beheert. Het is onveranderbaar (alleen toevoegen, cryptografisch beschermd). Geen andere partij, daaronder begrepen Leverancier, kan logs wijzigen, vertragen, filteren of verwijderen.","{{opdrachtgever}} ontvangt de logs in realtime en kan alarmen instellen. Leverancier bewaart de logs ten minste [INVULLEN: aantal] jaar.","Ontbrekende, gewijzigde of vertraagde logs zijn een tekortkoming.","Bewijs: een onafhankelijke partij in de EU controleert de integriteit van de logs en vergelijkt ze met de toegangsgegevens van het platform.","Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."],"reden":"Zonder eigen, onveranderbare logging kan een opdrachtgever niet zien wie bij haar gegevens is geweest.","bron":"","afvalreden_niveau":"Onder niveau 2 is vastlegging van elke toegang niet in verhouding tot het risico.","afvalreden_tender":"Alleen bij ICT-tendersoorten waar de leverancier de dienst, het beheer of de sleutels zelf in handen heeft.","vorm":"pve","letop":"geen","herkomst_intern":"Eigen afleiding uit het redteam-onderzoek van 9 december 2026; geen wetsartikel gecontroleerd"},{"id":"ict-sleutels-hsm","soort":"artikel","hoofdstuk":"Specifiek voor deze tendersoort","titel":"Sleutels, HSM en sleutelketen","niveaus":[3,4],"tendersoorten":["ict-saas","ict-iaas","ict-m365","ict-datacenter","ict-iam","ict-dms","ict-burgerzaken","ict-zaak"],"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.","Uitsluitend {{opdrachtgever}} heeft de sleutels en geen andere partij, daaronder begrepen Leverancier, groepsmaatschappijen, onderaannemers en hun personeel, heeft op enig moment een sleutel, een kopie, een noodsleutel, een herstelkopie of een middel om er een te verkrijgen.","De HSM, de root of trust en de firmware staan uitsluitend onder het beheer van {{opdrachtgever}} of van een Europese leverancier die {{opdrachtgever}} heeft goedgekeurd. Escrow bij een groepsmaatschappij is verboden.","Sleutelbeheer gebeurt met dubbele controle en elk jaar met een sleutelceremonie met {{opdrachtgever}}.","Een bevel, instructie of verzoek om een sleutel te gebruiken of af te geven, wordt geweigerd en direct gemeld.","Bewijs: Leverancier overlegt een HSM-attestatie en het ontwerp van de sleutelhiërarchie. Een onafhankelijke auditor in de EU controleert dit elk jaar.","Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."],"reden":"Wie de sleutels heeft, bepaalt wie de gegevens kan lezen. De sleutelketen bestaat uit meer dan de sleutel zelf.","bron":"","afvalreden_niveau":"Onder niveau 3 is de volledige sleutelketen in een HSM onder regie van de organisatie niet vereist.","afvalreden_tender":"Alleen bij diensten waar de leverancier versleutelde gegevens van de organisatie verwerkt.","vorm":"pve","letop":"geen","herkomst_intern":"Eigen afleiding uit het redteam-onderzoek van 9 december 2026; geen wetsartikel gecontroleerd"},{"id":"ict-modelhosting-eu","soort":"artikel","hoofdstuk":"Specifiek voor deze tendersoort","titel":"Hosting en zeggenschap van AI-modellen binnen de EU","niveaus":[2,3,4],"tendersoorten":["ict-ai","ict-m365","ict-contact","ict-saas","ict-bi","ict-werkplek","ict-beheer","ict-datacenter"],"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.","Het AI-model draait uitsluitend binnen de EU, op infrastructuur in de EU, onder uiteindelijke zeggenschap van een Europese leverancier.","Prompts, uitvoer, embeddings en afgeleide gegevens blijven uitsluitend binnen de EU. Geen andere partij dan {{opdrachtgever}}, daaronder begrepen groepsmaatschappijen en partijen buiten de EU, gebruikt, deelt of beoordeelt ze, ook niet voor misbruikdetectie, tenzij {{opdrachtgever}} dit per geval toestaat.","Een aanroep naar een model of dienst buiten de EU is uitgeschakeld. Een wijziging van het model of de hosting vereist vooraf schriftelijke toestemming van {{opdrachtgever}}.","Bewijs: Leverancier overlegt de architectuur en de contracten met de modelaanbieder. Een onafhankelijke auditor in de EU controleert het netwerkverkeer.","Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."],"reden":"Een model in de EU dat via een API van de moedermaatschappij in de VS wordt aangeroepen, haalt het doel van de eis onderuit.","bron":"","afvalreden_niveau":"Onder niveau 2 is hosting van het AI-model binnen de EU niet vereist.","afvalreden_tender":"Alleen bij AI-diensten en diensten met ingebouwde AI.","vorm":"pve","letop":"kan-markt-beperken","herkomst_intern":"Eigen afleiding uit het redteam-onderzoek van 9 december 2026; geen wetsartikel gecontroleerd"},{"id":"ict-step-in","soort":"artikel","hoofdstuk":"Specifiek voor deze tendersoort","titel":"Overname van de dienst, het beheer en de sleutels","niveaus":[3,4],"tendersoorten":["ict-saas","ict-iaas","ict-datacenter","ict-burgerzaken","ict-iam","ict-soc","ict-beheer","ict-zaak","ict-dms"],"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.","Bij een dreigende of werkelijke exitaanleiding mag {{opdrachtgever}} de dienst, het beheer en de sleutels zelf of door een aangewezen derde overnemen. Exitaanleidingen zijn onder meer: faillissement, sanctie, een bevel dat de dienst raakt, wijziging van zeggenschap, een ernstige tekortkoming en het stopzetten van het product.","Leverancier werkt hieraan mee, geeft toegang, documentatie en sleutelmateriaal en houdt niets achter. Leverancier schort niets op, ook niet bij een geschil.","Leverancier draagt het sleutelmateriaal uitsluitend over aan {{opdrachtgever}} of de aangewezen derde. Leverancier, groepsmaatschappijen en onderaannemers houden geen kopie en gebruiken geen sleutel meer.","Alle kosten zijn voor Leverancier.","Bewijs: Leverancier overlegt een stap-voor-stap procedure en oefent de overname elk jaar met {{opdrachtgever}}. Een onafhankelijke auditor in de EU controleert dit.","Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."],"reden":"Alleen een recht op nakoming helpt niet als de dienst al weg is. Een opdrachtgever moet de dienst kunnen overnemen.","bron":"","afvalreden_niveau":"Onder niveau 3 volstaat het exitplan; overname van de dienst is niet in verhouding tot het risico.","afvalreden_tender":"Alleen bij ICT-tendersoorten waar de leverancier de dienst, het beheer of de sleutels zelf in handen heeft.","vorm":"pve","letop":"geen","herkomst_intern":"Eigen afleiding uit het redteam-onderzoek van 9 december 2026; geen wetsartikel gecontroleerd"},{"id":"ict-product-einde-ondersteuning","soort":"artikel","hoofdstuk":"Specifiek voor deze tendersoort","titel":"Einde van een product en einde van ondersteuning","niveaus":[2,3,4],"tendersoorten":["ict-saas","ict-m365","ict-werkplek","ict-zaak","ict-dms","ict-burgerzaken","ict-bi","ict-integratie","ict-maatwerk"],"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.","Leverancier kondigt het einde van een product, een versie of de ondersteuning ten minste [INVULLEN: aantal] maanden vooraf aan. Dit geldt ook als een groepsmaatschappij het besluit neemt.","Leverancier blijft de dienst en beveiligingsupdates leveren tot ten minste [INVULLEN: aantal] jaar na de aankondiging en tegen de bestaande prijs. Een prijsverhoging boven [INVULLEN: percentage] per jaar is niet toegestaan.","Bij beëindiging of overname van het product door een partij buiten de EU levert Leverancier de bron als open source of onder een licentie voor voortzetting door {{opdrachtgever}} of een derde.","Bewijs: Leverancier overlegt bij inschrijving het productbeleid en de roadmap. {{opdrachtgever}} toetst dit bij elke verlenging.","Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."],"reden":"Een moedermaatschappij kan een product stopzetten of duurder maken. Zonder afspraak zit de opdrachtgever dan vast.","bron":"","afvalreden_niveau":"Onder niveau 2 is een regeling voor het einde van een product niet nodig.","afvalreden_tender":"Alleen bij een product of dienst die de leverancier zelf kan beëindigen.","vorm":"contract","letop":"geen","herkomst_intern":"Eigen afleiding uit het redteam-onderzoek van 9 december 2026; geen wetsartikel gecontroleerd"},{"id":"ict-technische-zelfstandigheid","soort":"artikel","hoofdstuk":"Specifiek voor deze tendersoort","titel":"Zelfstandige dienst zonder afhankelijkheid van de groep buiten de EU","niveaus":[3,4],"tendersoorten":["ict-saas","ict-iaas","ict-m365","ict-datacenter","ict-iam","ict-burgerzaken","ict-soc"],"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.","De dienst is technisch en juridisch zelfstandig. Geen operationele, technische, financiële of juridische afhankelijkheid van een partij buiten de EU maakt toegang, besluitvorming of beëindiging mogelijk. Technische afhankelijkheid omvat updates, sleutels, control plane, identiteitsbeheer en licenties.","Een naam, een label of een keurmerk zoals \"soeverein\" of \"EU\" zegt niets. Alleen de feitelijke scheiding telt.","Leverancier legt elke licentie-, beheer- of dienstverleningsafspraak met een groepsmaatschappij, ook afspraken over instructies, rapportage en gegevensdeling, vooraf aan {{opdrachtgever}} voor. Die afspraken maken deel uit van de audit.","Leverancier, haar bestuurders en haar personeel ontvangen en volgen geen instructie van een partij buiten de EU over gegevens, toegang, sleutels, het beleid voor de dienst of het niet naleven van deze overeenkomst, en melden elke poging.","Bewijs: Leverancier overlegt de groepsstructuur met zeggenschap, de afspraken met de groep en een architectuurbeschrijving. Een onafhankelijke auditor in de EU controleert dit jaarlijks.","Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."],"reden":"Een dienst met een Europees label kan feitelijk door de moeder buiten de EU worden bestuurd.","bron":"","afvalreden_niveau":"Onder niveau 3 is een dienst zonder afhankelijkheid van de groep buiten de EU niet vereist.","afvalreden_tender":"Alleen bij diensten waar de leverancier deel is van een groep buiten de EU.","vorm":"pve","letop":"kan-markt-beperken","herkomst_intern":"Eigen afleiding uit het redteam-onderzoek van 9 december 2026; geen wetsartikel gecontroleerd"},{"id":"ict-geen-achterdeur","soort":"artikel","hoofdstuk":"Specifiek voor deze tendersoort","titel":"Geen achterdeur en geen medewerking aan onderschepping","niveaus":[2,3,4],"tendersoorten":["ict-saas","ict-iaas","ict-m365","ict-datacenter","ict-iam","ict-soc","ict-werkplek","ict-burgerzaken","ict-contact"],"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["In dit artikel omvat Leverancier ook elke groepsmaatschappij, elke moedermaatschappij, elke onderaannemer, elke onderaannemer van een onderaannemer en het personeel van ieder van hen.","De dienst bevat geen achterdeur, geen verborgen toegang en geen functie voor onderschepping. Leverancier bouwt die ook niet in op verzoek van een overheid.","Leverancier verleent geen technische bijstand, geen real-time onderschepping en geen medewerking aan het leesbaar maken van gegevens aan een partij buiten de EU.","Leverancier toont aan dat zij ook onder dwang geen leesbare gegevens van {{opdrachtgever}} kan afgeven (technische onmogelijkheid) en overlegt daarvoor het ontwerp.","Bewijs: een onafhankelijke auditor in de EU toetst het ontwerp en de code op achterdeuren, bij oplevering en elk jaar.","Een overtreding van dit artikel is een tekortkoming waarvoor het artikel Sancties geldt. Een constructie, splitsing of structuurwijziging die dit artikel omzeilt, valt onder het artikel Antiomzeiling."],"reden":"Een bevel kan ook gaan over technische bijstand of onderschepping, niet alleen over het afgeven van gegevens.","bron":"","afvalreden_niveau":"Onder niveau 2 is een verbod op medewerking aan onderschepping niet in verhouding tot het risico.","afvalreden_tender":"Alleen bij ICT-tendersoorten waar de leverancier de dienst, het beheer of de sleutels zelf in handen heeft.","vorm":"pve","letop":"geen","herkomst_intern":"Eigen afleiding uit het redteam-onderzoek van 9 december 2026; geen wetsartikel gecontroleerd"},{"id":"sanctiebestendigheid","soort":"artikel","hoofdstuk":"Afhankelijkheid en markt","titel":"Bestendigheid tegen sancties en blokkades","niveaus":[2,3,4],"tendersoorten":null,"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["Leverancier meldt {{opdrachtgever}} onmiddellijk als een sanctie, blokkade of ander besluit van een overheid buiten de Europese Unie de dienstverlening aan {{opdrachtgever}} of aan een van haar gebruikers of beheerders kan raken.","Leverancier zet de dienst in dat geval voort onder dezelfde voorwaarden. Kan dat niet, dan blijft de dienst bovendien ten minste [INVULLEN: aantal] maanden werken, zodat {{opdrachtgever}} de Gegevens en de dienst volgens het exitplan kan overdragen. Een sanctie, blokkade of besluit van een overheid buiten de Europese Unie is geen overmacht. Leverancier stopt of beperkt de dienst niet zonder voorafgaande schriftelijke toestemming van {{opdrachtgever}}.","Leverancier legt schriftelijk vast welke sanctieregimes en buitenlandse verzoeken hij volgt en wat dat voor de dienst betekent. Dit staat in het exitplan (bijlage F).","Bewijs: Leverancier overlegt bij de Inschrijving en daarna jaarlijks de schriftelijke vastlegging van de sanctieregimes die hij volgt, met een verklaring van zijn bestuurder."],"reden":"Een leverancier met banden met de VS kan door Amerikaanse sancties gedwongen worden een dienst te stoppen, ook als de klant niets misdaan heeft. Dat is een continuïteitsrisico dat in het contract hoort.","bron":"Executive Order 14203 (Federal Register, 90 FR 9369, 12 februari 2025); VNG position paper digitale autonomie (oktober 2025); Rijksoverheid, Visie Digitale autonomie (12 december 2025)","afvalreden_niveau":"Onder niveau 2 verwerkt de dienst geen gegevens waarvan een stopzetting het proces kritiek raakt; het eenvoudige exitplan volstaat.","afvalreden_tender":null,"vorm":"pve","letop":"kan-markt-beperken","herkomst_intern":""},{"id":"buitenlandse-bevelen","soort":"artikel","hoofdstuk":"Afhankelijkheid en markt","titel":"Buitenlandse bevelen en de CLOUD Act","niveaus":[2,3,4],"tendersoorten":null,"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":"persoonsgegevens","voorwaardetekst":"Alleen als er persoonsgegevens worden verwerkt."},"ondergrens":"AVG art. 48","tekst":["Leverancier legt schriftelijk vast welke wetgeving buiten de Europese Unie hem kan dwingen gegevens van {{opdrachtgever}} te verstrekken, waaronder de Amerikaanse CLOUD Act en FISA Section 702, en of hij of een groepsmaatschappij daaronder valt.","Krijgt Leverancier of een groepsmaatschappij een bevel om gegevens te verstrekken, dan geldt het artikel \"Verzoeken van buitenlandse autoriteiten\" en het artikel \"Meldplichten\". Leverancier meldt dit vooraf aan {{opdrachtgever}}, vecht het bevel aan met alle rechtsmiddelen en verstrekt niets zolang een rechtsmiddel openstaat.","Leverancier rapporteert jaarlijks hoeveel bevelen hij heeft ontvangen en hoe hij daarop heeft gereageerd. Mag hij dit niet melden, dan volgt hij het mechanisme van het artikel \"Meldplichten\".","Geen Sleutel staat bij Leverancier, een Groepsmaatschappij of een Onderaannemer, zodat geen Buitenlands Bevel ze kan afdwingen. Dit geldt op elk niveau waarop dit artikel geldt, volgens het artikel \"Versleuteling en sleutelbeheer\"."],"reden":"Een Amerikaanse leverancier kan op grond van de CLOUD Act worden gedwongen gegevens te geven, ook als ze in de EU staan. Een bevel kan niet altijd worden aangevochten. Het contract moet dit risico zichtbaar en beperkt maken.","bron":"AVG art. 48; Amerikaanse CLOUD Act (2018); FISA Section 702; EU Cloud Sovereignty Framework, SOV-2","afvalreden_niveau":"Onder niveau 2 is de bestaande eis \"Verzoeken van buitenlandse autoriteiten\" genoeg.","afvalreden_tender":null,"vorm":"contract","letop":"kan-markt-beperken","herkomst_intern":""},{"id":"combinatievorming","soort":"artikel","hoofdstuk":"Afhankelijkheid en markt","titel":"Combinaties en onderaanneming toestaan","niveaus":[1,2,3,4],"tendersoorten":null,"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["Inschrijvers mogen zich met anderen verenigen in een combinatie. Een combinatie wijst één hoofdaannemer aan die voor het geheel aanspreekbaar is.","Een inschrijver mag een beroep doen op de capaciteiten van een onderaannemer voor een deel van de opdracht. De inschrijver blijft volledig verantwoordelijk.","De inschrijver noemt in de inschrijving elke onderaannemer met rol en SEAL-niveau. Voor onderaannemers die gegevens verwerken gelden dezelfde eisen aan plaats van verwerking en rechtsmacht als voor de inschrijver."],"reden":"Op SEAL-3 kan nog geen enkele Europese aanbieder alles alleen leveren. Zonder combinaties valt de markt weg. Met zichtbare onderaannemers blijft de keten controleerbaar.","bron":"Gids Proportionaliteit (2016), combinatievorming en percelen; Aanbestedingswet 2012 (onderaanneming, niet op artikel gecontroleerd); EU Cloud Sovereignty Framework, SOV-5","afvalreden_niveau":"Valt niet af op niveau: bij elke aanbesteding boven de drempel mag de markt niet onnodig worden beperkt.","afvalreden_tender":null,"vorm":"gunning","letop":"geen","herkomst_intern":""},{"id":"percelen-datacompartiment","soort":"artikel","hoofdstuk":"Afhankelijkheid en markt","titel":"Percelen per datacompartiment","niveaus":[2,3,4],"tendersoorten":null,"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["De opdracht is verdeeld in percelen per dienstonderdeel of datacompartiment, zoals hosting, platform en applicatie, of per SEAL-niveau van de gegevens.","Een inschrijver mag op [INVULLEN: aantal] percelen winnen. {{opdrachtgever}} wijst percelen toe volgens de regels in het bestek.","Voegt {{opdrachtgever}} percelen samen, dan staat de motivering in het aanbestedingsdossier."],"reden":"Niet alle gegevens in één systeem hebben hetzelfde niveau nodig. Met percelen kan de gevoelige laag bij een Europese aanbieder en de rest bij een andere partij. Dat houdt de eisen in verhouding.","bron":"Gids Proportionaliteit (2016), percelen; Aanbestedingswet 2012 art. 1.10 en 1.10a (niet op artikel gecontroleerd voor 1.10a)","afvalreden_niveau":"Onder niveau 2 zijn de eisen licht genoeg om in één perceel te blijven.","afvalreden_tender":null,"vorm":"pve","letop":"geen","herkomst_intern":""},{"id":"marktconsultatie","soort":"artikel","hoofdstuk":"Afhankelijkheid en markt","titel":"Marktconsultatie bij zware eisen","niveaus":[3,4],"tendersoorten":null,"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["{{opdrachtgever}} voert vóór publicatie een marktconsultatie uit over de eisen vanaf SEAL-3 en publiceert het verslag bij de aanbestedingsstukken.","Uit de consultatie blijkt of ten minste [INVULLEN: aantal] aanbieders de eisen kunnen leveren. Zo niet, dan past {{opdrachtgever}} de eisen aan, of kiest voor een groeipad volgens artikel \"Groeipad naar een hoger SEAL-niveau\".","De consultatie leidt niet tot een verkapte selectie: alle deelnemers krijgen dezelfde informatie."],"reden":"De Europese markt is nog niet voor alle onderdelen klaar voor SEAL-3 en SEAL-4. Een eis die niemand kan leveren, levert niets op. Een consultatie laat dat vooraf zien.","bron":"Gids Proportionaliteit (2016), marktconsultatie; Commissie, Commission advances cloud sovereignty through strategic procurement (17 april 2026); Aanbestedingswet 2012","afvalreden_niveau":"Onder niveau 3 is de leveranciersmarkt groot genoeg en is een aparte consultatie niet in verhouding.","afvalreden_tender":null,"vorm":"pve","letop":"geen","herkomst_intern":""},{"id":"groeipad-seal","soort":"artikel","hoofdstuk":"Afhankelijkheid en markt","titel":"Groeipad naar een hoger SEAL-niveau binnen de looptijd","niveaus":[2,3,4],"tendersoorten":null,"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["De dienst voldoet bij de start aan SEAL-[INVULLEN: startniveau] en uiterlijk op [INVULLEN: datum] aan SEAL-[INVULLEN: doelniveau].","Leverancier legt bij inschrijving een plan voor, met tussenstappen en de datum waarop elke stap klaar is.","Haalt Leverancier het doelniveau niet op de vastgestelde datum, dan mag {{opdrachtgever}} de overeenkomst beëindigen volgens artikel \"Opzegging en ontbinding\", of een boete opleggen van [INVULLEN: bedrag]."],"reden":"De markt is nog niet klaar voor het hoogste niveau. Met een groeipad kan een inkoper nu kiezen voor een haalbaar niveau en de leverancier vastleggen op een datum waarop het hoger moet zijn.","bron":"Toezichthouders ACM, AFM, AP, DNB en RDI, De route naar digitale autonomie (10 juli 2026); EU Cloud Sovereignty Framework","afvalreden_niveau":"Valt af als het doelniveau bij de start al wordt geleverd of onder niveau 2 ligt.","afvalreden_tender":null,"vorm":"gunning","letop":"geen","herkomst_intern":""},{"id":"gunning-soevereiniteit","soort":"artikel","hoofdstuk":"Afhankelijkheid en markt","titel":"Gunningscriterium soevereiniteit boven het minimum","niveaus":[2,3,4],"tendersoorten":null,"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["Naast het minimumniveau uit dit contract weegt {{opdrachtgever}} de mate van soevereiniteit mee in de gunning, met een gewicht van [INVULLEN: percentage] van de punten.","Een inschrijver krijgt punten per doelstelling SOV-1 tot en met SOV-8 voor het niveau boven het minimum, met vaste scoreregels in het bestek en onderbouwing per punt.","Een inschrijver die het minimumniveau niet haalt, wordt niet beoordeeld op dit criterium maar uitgesloten."],"reden":"Een minimumeis verhindert niet dat de goedkoopste aanbieder wint met het laagste niveau. Een gunningscriterium beloont wie meer biedt en laat zien wat autonomie waard is.","bron":"Toezichthouders, De route naar digitale autonomie (10 juli 2026); HSF Kramer over de conceptverordening Europese aanbestedingen (september 2026); VNG position paper (oktober 2025); EU Cloud Sovereignty Framework","afvalreden_niveau":"Onder niveau 2 is het minimum genoeg en weegt autonomie niet mee in de gunning.","afvalreden_tender":null,"vorm":"gunning","letop":"geen","herkomst_intern":""},{"id":"exit-portabiliteit","soort":"artikel","hoofdstuk":"Afhankelijkheid en markt","titel":"Exit en portabiliteit met open standaarden","niveaus":[2,3,4],"tendersoorten":null,"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["Leverancier levert alle gegevens, instellingen en koppelingen in een open, gedocumenteerd formaat dat ook zonder Leverancier bruikbaar is, uiterlijk [INVULLEN: termijn] na verzoek en kosteloos.","Leverancier gebruikt open standaarden en open interfaces, zodat {{opdrachtgever}} de dienst kan vervangen of een deel ervan door een ander kan laten uitvoeren.","Voor werkplek, identiteits- en toegangsbeheer en platformhosting geeft Leverancier in de inschrijving een Europees alternatief aan en een uitgewerkt exitpad dat in bijlage F staat.","Leverancier werkt mee aan een proefmigratie van [INVULLEN: omvang] voordat de overeenkomst is gegund of in het eerste jaar.","Bewijs: Leverancier overlegt het testrapport van de proefmigratie, de documentatie van het exportformaat en een overzicht van de gebruikte open standaarden."],"reden":"Autonomie betekent kunnen kiezen en kunnen vertrekken. Zonder open formaten en een geteste uitweg is een leverancier in de praktijk niet vervangbaar.","bron":"VNG position paper (oktober 2025); toezichthouders, De route naar digitale autonomie (10 juli 2026); Data Act hoofdstuk VI; GIBIT 2025 art. 22; EU Cloud Sovereignty Framework, SOV-4","afvalreden_niveau":"Onder niveau 2 volstaat de bestaande eis \"Overdracht van gegevens\".","afvalreden_tender":null,"vorm":"pve","letop":"geen","herkomst_intern":""},{"id":"dpf-onafhankelijk","soort":"artikel","hoofdstuk":"Afhankelijkheid en markt","titel":"Geen afhankelijkheid van het Data Privacy Framework","niveaus":[2,3,4],"tendersoorten":null,"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":"persoonsgegevens","voorwaardetekst":"Alleen als er persoonsgegevens worden verwerkt."},"ondergrens":"AVG art. 44 tot 46","tekst":["Leverancier verwerkt de Gegevens binnen de Europese Unie. Doorgifte naar en Toegang vanuit een land buiten de Europese Unie zijn niet toegestaan, ook niet op grond van het EU-VS Data Privacy Framework of standaardcontractbepalingen. Goedgekeurde Toegang volgens het artikel \"Toegang tot de gegevens\" is de enige uitzondering.","Valt het Data Privacy Framework weg, dan blijft de dienst werken zonder wijziging van de plaats van verwerking en zonder extra kosten voor {{opdrachtgever}}.","Bewijs: Leverancier overlegt bij de Inschrijving een verklaring van zijn bestuurder en een overzicht van de Locaties van verwerking, waaruit blijkt dat de dienst zonder het Data Privacy Framework blijft werken."],"reden":"Het Data Privacy Framework kan door de rechter worden ingetrokken. Een contract dat daarop leunt, zou dan van de ene dag op de andere niet meer mogen.","bron":"Europees Gerecht, Latombe tegen Commissie (uitspraak 2025); AVG art. 44 tot 46; EU Cloud Sovereignty Framework, SOV-3","afvalreden_niveau":"Onder niveau 2 is de eis aan plaats van verwerking uit artikel \"Plaats van verwerking\" genoeg.","afvalreden_tender":null,"vorm":"pve","letop":"kan-markt-beperken","herkomst_intern":""},{"id":"ketenafhankelijkheid-laag","soort":"artikel","hoofdstuk":"Afhankelijkheid en markt","titel":"Afhankelijkheden per laag en niet-EU-aandeel","niveaus":[3,4],"tendersoorten":null,"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["Leverancier of de combinatie geeft per laag (datacenter, platform, software) aan welke partijen betrokken zijn, waar die gevestigd zijn en wie de zeggenschap heeft.","Is een partij buiten de Europese Unie betrokken bij een laag, dan geeft Leverancier het aandeel van de technologie en de zeggenschap van die partij aan en legt hij vast welke gevolgen dat heeft voor de rechtsmacht over de gegevens.","Leverancier meldt een wijziging van deze gegevens binnen [INVULLEN: aantal] dagen.","Bewijs: Leverancier overlegt het overzicht per laag met het register van de eigenaren, een uittreksel uit het handelsregister en een verklaring van zijn bestuurder dat het overzicht volledig en juist is."],"reden":"Een Europese naam zegt niet wie de technologie levert. Alleen per laag zie je waar de afhankelijkheid zit.","bron":"Commissiekader Sovereign Cloud (SEAL), de acht doelstellingen; Commission advances cloud sovereignty through strategic procurement (17 april 2026); SAP News over Bleu (maart 2026)","afvalreden_niveau":"Onder niveau 3 volstaat het overzicht van onderaannemers uit artikel \"Subverwerkers en onderaannemers\".","afvalreden_tender":null,"vorm":"pve","letop":"kan-markt-beperken","herkomst_intern":""},{"id":"bewijs-actueel","soort":"artikel","hoofdstuk":"Afhankelijkheid en markt","titel":"Actueel bewijs en jaarlijkse herijking","niveaus":[2,3,4],"tendersoorten":null,"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["Leverancier toont zijn SEAL-niveau en certificaten aan met bewijs dat geldig is op de datum van inschrijving, en verwijst naar de officiële lijst of de uitgever van het certificaat.","Heeft Leverancier een kwalificatie die nog loopt, dan geeft hij de verwachte datum van afronding en een bewijs van de aanvraag. {{opdrachtgever}} behandelt dit als voorwaardelijk. Voorwaardelijk bewijs geldt tot uiterlijk [INVULLEN: datum]; daarna geldt het artikel \"Bewijs en toetsing\".","Leverancier vernieuwt het bewijs jaarlijks en bij elke wijziging van de dienst. {{opdrachtgever}} herijkt de risicoanalyse jaarlijks, omdat de juridische situatie rond buitenlandse toegang verandert."],"reden":"Marktclaims over soevereiniteit veranderen snel en lopen uiteen. Een bewijs van vorig jaar zegt niets over nu.","bron":"ANSSI, lijst gekwalificeerde SecNumCloud-diensten; Commissiekader Sovereign Cloud (SEAL); Brookings over FISA 702","afvalreden_niveau":"Onder niveau 2 volstaat het certificaat uit artikel \"Controle\".","afvalreden_tender":null,"vorm":"geschiktheid","letop":"kan-markt-beperken","motivering_knockout":"Zonder actueel bewijs van de gestelde niveaus is niet te toetsen of de overige eisen worden gehaald; het bewijs is een geldig document, geen extra bijzondere eis.","herkomst_intern":""},{"id":"europese-jurisdictie-uitsluiting","soort":"artikel","hoofdstuk":"Afhankelijkheid en markt","titel":"Europese jurisdictie als toelatingseis bij vitale diensten","niveaus":[3,4],"tendersoorten":null,"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["Voor deze opdracht vallen de inschrijver en de hoofdverwerker uitsluitend onder het recht van een lidstaat van de Europese Unie of de EER. Een inschrijver die dat niet kan aantonen, wordt uitgesloten van de gunning.","De inschrijver toont dit aan met de verklaring uit bijlage E."],"reden":"Voor vitale diensten is Europese rechtsmacht een randvoorwaarde. Een uitsluiting moet daarom vooraf in het bestek staan en onderbouwd zijn.","bron":"Toezichthouders, De route naar digitale autonomie (10 juli 2026); Aanbestedingswet 2012 art. 1.10 (proportionaliteit); Rijksoverheid cloudbeleid (3 juli 2026)","afvalreden_niveau":"Onder niveau 3 of bij een niet-vitale dienst volstaat weging via het gunningscriterium.","afvalreden_tender":null,"vorm":"pve","letop":"kan-markt-beperken","herkomst_intern":""},{"id":"tender-bio","soort":"artikel","hoofdstuk":"Beveiliging en continuiteit","titel":"Informatiebeveiliging volgens de BIO","niveaus":[1,2,3,4],"tendersoorten":null,"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["Leverancier richt de informatiebeveiliging van de dienst in volgens de Baseline Informatiebeveiliging Overheid (BIO2), op het basisbeveiligingsniveau dat {{opdrachtgever}} in bijlage A aangeeft. Een andere norm geldt alleen als Leverancier aantoont dat die minstens gelijkwaardig is en {{opdrachtgever}} dat schriftelijk aanvaardt.","Leverancier legt bij de start en daarna jaarlijks een verklaring over waaruit blijkt welke BIO-maatregelen zijn ingericht en welke niet, met de reden en een plan om het tekort op te heffen.","Bewijs: de verklaring uit lid 2, opgesteld of getoetst door een onafhankelijke auditor (bijvoorbeeld een assurance-rapport of TPM)."],"reden":"De BIO is de verplichte norm voor informatiebeveiliging bij gemeenten, provincies, waterschappen en het Rijk. In de gelezen tenders vragen verwerkersovereenkomsten de leverancier te werken volgens 'een algemeen erkende overheidsnorm zoals de BIO'; onze eisen noemden tot nu toe alleen ISO 27001.","bron":"BIO2; TenderNed 409746 (Omgevingsdienst Flevoland en Gooi en Vechtstreek, verwerkersovereenkomst); TenderNed 374545 (Gemeente Ede, WOZ-applicatie, verwerkersovereenkomst); TenderNed 417534 (Gemeente Edam-Volendam, verwerkersovereenkomst)","afvalreden_niveau":"Onder niveau 1 gaat het om openbare gegevens; dan is een BIO-verklaring van de leverancier niet in verhouding.","afvalreden_tender":null,"vorm":"pve","letop":"geen","herkomst_intern":""},{"id":"tender-dpia","soort":"artikel","hoofdstuk":"Gegevens","titel":"Medewerking aan een DPIA","niveaus":[1,2,3,4],"tendersoorten":null,"datasoorten":["persoonsgegevens","bijzonder"],"wettelijk":{"altijd":false,"voorwaarde":"verwerker","voorwaardetekst":"Alleen als de leverancier persoonsgegevens verwerkt in opdracht (verwerker in de zin van AVG art. 28)."},"ondergrens":"AVG art. 28 lid 3 onder f","tekst":["Leverancier werkt op verzoek van {{opdrachtgever}} mee aan een gegevensbeschermingseffectbeoordeling (DPIA) en een eventuele voorafgaande raadpleging van de Autoriteit Persoonsgegevens. Hij levert binnen [INVULLEN: voorstel 10 werkdagen] de informatie die daarvoor nodig is, zoals de gegevensstromen, Locaties, Onderaannemers en beveiligingsmaatregelen.","Voert Leverancier een wijziging door die de uitkomst van de DPIA kan veranderen, dan meldt hij dat vooraf, zodat {{opdrachtgever}} de DPIA kan bijwerken voordat de wijziging ingaat.","De kosten van deze medewerking zijn in de prijs inbegrepen."],"reden":"Bij elke verwerking met een hoog risico moet de organisatie een DPIA doen (AVG art. 35) en de verwerker moet daaraan meewerken (art. 28). Veel gelezen verwerkersovereenkomsten regelen dit uitdrukkelijk; bij ons stond het alleen bij AI en IoT.","bron":"AVG art. 28 lid 3 onder f en art. 35; TenderNed 374545 (Gemeente Ede, verwerkersovereenkomst art. 4.7); TenderNed 409746 (Omgevingsdienst Flevoland en Gooi en Vechtstreek, verwerkersovereenkomst art. 4.7); TenderNed 337426 (Gemeenschappelijke Regeling Belastingsamenwerking, verwerkersovereenkomst)","afvalreden_niveau":"Onder niveau 1 worden geen persoonsgegevens verwerkt.","afvalreden_tender":null,"vorm":"contract","letop":"alleen-verwerker","herkomst_intern":""},{"id":"tender-verzekering","soort":"artikel","hoofdstuk":"Financieel en juridisch","titel":"Aansprakelijkheidsverzekering","niveaus":[0,1,2,3,4],"tendersoorten":null,"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["Leverancier heeft gedurende de looptijd en [INVULLEN: voorstel 2 jaar] daarna een beroeps- of bedrijfsaansprakelijkheidsverzekering met een dekking van ten minste [INVULLEN: bedrag] per gebeurtenis en [INVULLEN: bedrag] per jaar. De dekking omvat schade door datalekken en cyberincidenten.","Leverancier toont de polis of een verklaring van de verzekeraar aan bij de start en op verzoek. Hij meldt een opzegging of beperking van de dekking binnen 10 werkdagen."],"reden":"Bijna alle gelezen tenders vragen een verzekering met een minimumbedrag. Bij ons noemde het artikel Aansprakelijkheid de verzekering zonder bedrag, zodat een hoge aansprakelijkheid niet is gedekt.","bron":"TenderNed 362386 (Provincie Utrecht, aanbestedingsleidraad, minimumeis beroeps- en bedrijfsaansprakelijkheidsverzekering); TenderNed 315420 (Belastingdienst, selectieleidraad, bedrijfsaansprakelijkheidsverzekering); TenderNed 337426 (Gemeenschappelijke Regeling Belastingsamenwerking, vrijwaring en verzekering)","afvalreden_niveau":"Valt niet af op niveau.","afvalreden_tender":null,"vorm":"contract","letop":"geen","herkomst_intern":""},{"id":"tender-regie-maatwerk","soort":"artikel","hoofdstuk":"Soevereiniteit","titel":"Regie over gegevens, inrichting en maatwerk","niveaus":[2,3,4],"tendersoorten":["ict-saas","ict-iaas","ict-m365","ict-zaak","ict-dms","ict-burgerzaken","ict-bi","ict-iam","ict-soc","ict-integratie","ict-ai","ict-werkplek","ict-contact","ict-web","ict-maatwerk","ict-beheer","ict-datacenter","ict-netwerk","ict-gis","ict-iot","ict-tenderplatform"],"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["{{opdrachtgever}} houdt de regie over haar gegevens en over de inrichting van de dienst. Leverancier documenteert alle maatwerk, configuratie en koppelingen zo dat {{opdrachtgever}} of een andere leverancier het beheer en de doorontwikkeling zonder Leverancier kan overnemen.","Leverancier houdt de documentatie uit lid 1 bij bij elke wijziging en levert haar op verzoek en bij het einde van de overeenkomst kosteloos aan, in een open formaat.","Leverancier beschrijft bij inschrijving welke onderdelen van de dienst afhankelijk zijn van zijn eigen of andermans gesloten techniek, en hoe {{opdrachtgever}} die afhankelijkheid kan beperken.","Bewijs: de actuele documentatie uit lid 1 en de beschrijving uit lid 3."],"reden":"Twee recente ICT-tenders vragen dit al uitdrukkelijk onder de noemer digitale soevereiniteit. De meeste tenders vragen het nog niet; met het oog op de toekomst hoort het in elk ICT-contract vanaf SEAL-2.","bron":"TenderNed 439893 (Werkzaak Rivierenland, programma van eisen, eis over regie over data en het voorkomen van leveranciersafhankelijkheid); TenderNed 436081 (Gemeente Rucphen, aanbestedingsleidraad zaaksysteem, Common Ground, open standaarden en digitale soevereiniteit); TenderNed 441450 (Gemeente Heemstede, programma van eisen, paragraaf data-soevereiniteit)","afvalreden_niveau":"Onder niveau 2 is regie over maatwerk wenselijk maar niet in verhouding als harde eis.","afvalreden_tender":"Alleen bij ICT-inkoop; bij andere inkoop is er geen inrichting of maatwerk.","vorm":"contract","letop":"geen","herkomst_intern":""},{"id":"tender-servicelevels","soort":"artikel","hoofdstuk":"Dienstverlening","titel":"Reactie- en oplostijden per prioriteit","niveaus":[1,2,3,4],"tendersoorten":null,"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["Leverancier deelt elke storing en elk incident in een van vier prioriteiten in, volgens de indeling in bijlage C. {{opdrachtgever}} kan de prioriteit verhogen.","Leverancier reageert en lost op binnen de volgende tijden, tenzij bijlage C strenger is. Prioriteit 1 (dienst of essentiële functie valt uit, of ernstig beveiligingsincident) reactie binnen 15 minuten, oplossing binnen 4 uur, dag en nacht. Prioriteit 2 reactie binnen 1 uur, oplossing binnen 8 uur. Prioriteit 3 reactie binnen 4 werkuren, oplossing binnen 5 werkdagen. Prioriteit 4 reactie binnen 1 werkdag, oplossing binnen 20 werkdagen.","Leverancier rapporteert elke maand per prioriteit hoeveel meldingen binnen de tijd zijn opgelost. Overschrijding van een oplostijd bij prioriteit 1 of 2 is een tekortkoming waarvoor het artikel Sancties geldt.","Bewijs: de maandrapportage uit lid 3, met de onderliggende meldingen."],"reden":"Bijna elke gelezen tender met een ICT-dienst legt reactie- en oplostijden per prioriteit vast. Ons artikel Ondersteuning noemde geen tijden, zodat beschikbaarheid niet afdwingbaar was.","bron":"TenderNed 439893 (Werkzaak Rivierenland, programma van eisen, servicelevels per prioriteit); TenderNed 441747 (Hoogheemraadschap De Stichtse Rijnlanden, programma van eisen eis 11, oplostijd en time on site); TenderNed 441494 (mobiele telefonie, conceptovereenkomst art. 7, reactie- en hersteltijden)","afvalreden_niveau":"Onder niveau 1 bepaalt de opdrachtgever zelf of servicelevels nodig zijn.","afvalreden_tender":null,"vorm":"contract","letop":"geen","herkomst_intern":""},{"id":"tender-kennisoverdracht","soort":"artikel","hoofdstuk":"Dienstverlening","titel":"Opleiding en kennisoverdracht bij de start","niveaus":[1,2,3,4],"tendersoorten":["ict-saas","ict-iaas","ict-m365","ict-zaak","ict-dms","ict-burgerzaken","ict-bi","ict-iam","ict-soc","ict-integratie","ict-ai","ict-werkplek","ict-contact","ict-web","ict-maatwerk","ict-beheer","ict-datacenter","ict-netwerk","ict-gis","ict-iot","ict-tenderplatform"],"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["Leverancier verzorgt vóór ingebruikname trainingen voor de beheerders en sleutelgebruikers van {{opdrachtgever}}, gericht op hun rol. Hij levert de handleidingen en het trainingsmateriaal in het Nederlands en mag ze door {{opdrachtgever}} laten hergebruiken.","Leverancier draagt de kennis over die {{opdrachtgever}} nodig heeft om het functioneel beheer zelf te doen en om de dienst later aan een andere leverancier over te dragen. Hij stelt daarvoor voldoende tijd van zijn personeel beschikbaar.","Bewijs: een trainingsplan bij de start en een verslag van de gegeven trainingen."],"reden":"Gelezen ICT-tenders vragen trainingen en kennisoverdracht vóór ingebruikname en bij overdracht. Bij ons stond kennisoverdracht alleen bij de exit. Eigen kennis is ook een voorwaarde voor soevereiniteit, omdat de organisatie anders afhankelijk blijft van de leverancier.","bron":"TenderNed 438451 (Hogeschool Van Hall Larenstein, aanbestedingsleidraad IAM-systeem, training en kennisoverdracht aan beheerders en key-users); TenderNed 439914 (narrowcasting, programma van eisen 5-01, trainingen vóór ingebruikname); TenderNed 441450 (Gemeente Heemstede, programma van eisen E150, kennisoverdracht bij retransitie)","afvalreden_niveau":"Onder niveau 1 is training wenselijk maar geen contracteis.","afvalreden_tender":"Alleen bij ICT-inkoop.","vorm":"contract","letop":"geen","herkomst_intern":""},{"id":"bijlage-a","soort":"bijlage","hoofdstuk":"Bijlage","titel":"Bijlage A: Gegevens in dit contract","niveaus":[0,1,2,3,4],"tendersoorten":null,"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["Voorbeelden van gegevens waarop deze overeenkomst ziet: {{gegevens}}.","Indeling: {{niveau}} ({{niveaunaam}}).","Deze lijst is niet uitputtend en beperkt het begrip Gegevens niet. De overeenkomst geldt ook voor metagegevens, logbestanden, telemetrie, supportgegevens, back-ups, afgeleide gegevens en Sleutels, ook als ze hier niet staan."],"reden":"Alleen namen van kolommen en gegevenssoorten, nooit de gegevens zelf. De lijst is een voorbeeld: wat er niet in staat, valt er niet buiten.","bron":"","afvalreden_niveau":"Valt niet af op niveau: geldt vanaf niveau 0, dus bij elk niveau.","afvalreden_tender":null,"vorm":"contract","letop":"geen","herkomst_intern":"Eigen opzet; redteam 9 dec 2026 (contracten-A M19, contracten-B 1)"},{"id":"bijlage-b","soort":"bijlage","hoofdstuk":"Bijlage","titel":"Bijlage B: Verwerkersovereenkomst (kern)","niveaus":[1,2,3,4],"tendersoorten":null,"datasoorten":["persoonsgegevens","bijzonder"],"wettelijk":{"altijd":false,"voorwaarde":"verwerker","voorwaardetekst":"Alleen als de leverancier persoonsgegevens verwerkt in opdracht (verwerker in de zin van AVG art. 28)."},"ondergrens":"AVG art. 28 lid 3","tekst":["Gebruik de standaard verwerkersovereenkomst van uw organisatie: [INVULLEN: VNG Standaard Verwerkersovereenkomst Gemeenten of het rijksmodel]. Zij wordt voor het begin van de verwerking ondertekend.","Ten minste opnemen: onderwerp en duur van de verwerking; soort persoonsgegevens en betrokkenen; verwerking alleen op instructie; geheimhouding; beveiligingsmaatregelen; regels voor subverwerkers; hulp bij verzoeken van betrokkenen en bij meldingen van inbreuken; teruggave of wissen na afloop; medewerking aan audits.","Afwijkingen van de overeenkomst gelden alleen voor zover ze de betrokkenen meer bescherming bieden. Een algemene of vooraf gegeven toestemming voor subverwerkers is nietig."],"reden":"De opsomming volgt artikel 28 lid 3 AVG. De modeltekst zelf is hier bewust niet overgenomen.","bron":"AVG art. 28 lid 3; Aanbestedingsleidraad ESB (Hilversum), eis 52","afvalreden_niveau":"Onder niveau 1 is er geen verwerkersovereenkomst nodig.","afvalreden_tender":null,"vorm":"contract","letop":"alleen-verwerker","herkomst_intern":"redteam 9 dec 2026 (contracten-A M28, contracten-B 12 en 15)"},{"id":"bijlage-c","soort":"bijlage","hoofdstuk":"Bijlage","titel":"Bijlage C: Service levels","niveaus":[0,1,2,3,4],"tendersoorten":null,"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["Beschikbaarheid: [INVULLEN: percentage per maand]. Meetmethode: [INVULLEN: methode die {{opdrachtgever}} kan controleren]. Uitsluitingen: alleen de hier genoemde: [INVULLEN: lijst of geen].","Hersteltijd: [INVULLEN: uren]. Maximaal gegevensverlies: [INVULLEN: periode].","Helpdesk: [INVULLEN: dagen en tijden]. Storingsdienst: [INVULLEN: bereikbaarheid].","Rapportage: [INVULLEN: frequentie].","Boete bij onderschrijding: [INVULLEN: percentage van de maandvergoeding]. Basismaatregelen voor niveau 0: [INVULLEN: versleuteld transport, toegangsbeheer, logging, patchbeheer]."],"reden":"Ter vergelijking: Hilversum vraagt 99,5 procent, herstel binnen 4 uur en ten hoogste 1 werkdag verlies. Zonder meetmethode en uitsluitingslijst is een percentage niet te controleren.","bron":"Aanbestedingsleidraad ESB (Hilversum), eis 66 t/m 69","afvalreden_niveau":"Valt niet af op niveau: geldt vanaf niveau 0, dus bij elk niveau.","afvalreden_tender":null,"vorm":"contract","letop":"geen","herkomst_intern":"redteam 9 dec 2026 (contracten-A M29 en M30)"},{"id":"bijlage-d","soort":"bijlage","hoofdstuk":"Bijlage","titel":"Bijlage D: Subverwerkers en locaties","niveaus":[1,2,3,4],"tendersoorten":null,"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":"verwerker","voorwaardetekst":"Alleen als de leverancier persoonsgegevens verwerkt in opdracht (verwerker in de zin van AVG art. 28)."},"ondergrens":"AVG art. 28 lid 2","tekst":["Per Onderaannemer en Locatie: naam, rechtsvorm, nummer in het handelsregister of gelijkwaardig, vestigingsstaat, staat en natuurlijke personen van Zeggenschap, taak, Locatie van Verwerking en van Toegang, de volgende schakel in de keten, datum van de verklaring en ondertekening door een bestuurder.","Per gegevensstroom naar Leverancier of een Onderaannemer (telemetrie, diagnose, licentie, support): welke velden, bestemming, ontvanger en doel.","[INVULLEN: tabel door Leverancier]","Leverancier werkt deze bijlage jaarlijks en bij elke wijziging bij, nadat {{opdrachtgever}} daarvoor toestemming heeft gegeven. Een afwijking van de tabel is een Tekortkoming."],"reden":"Zonder deze lijst is het niveau van de keten niet te beoordelen. Ook elke Groepsmaatschappij met Toegang staat erin.","bron":"AVG art. 28 lid 2; GIBIT 2025 art. 25","afvalreden_niveau":"Onder niveau 1 is er geen subverwerker of locatie om te beschrijven.","afvalreden_tender":null,"vorm":"contract","letop":"alleen-verwerker","herkomst_intern":"redteam 9 dec 2026 (contracten-A M33)"},{"id":"bijlage-e","soort":"bijlage","hoofdstuk":"Bijlage","titel":"Bijlage E: Soevereiniteitsverklaring","niveaus":[2,3,4],"tendersoorten":null,"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["Leverancier verklaart en garandeert op de datum van ondertekening, elk jaar op [INVULLEN: peildatum] en binnen 10 werkdagen na elke wijziging: (1) waar hij en elke Groepsmaatschappij en Onderaannemer met Toegang zijn gevestigd, en wie de Zeggenschap heeft, tot de uiteindelijke natuurlijke personen of beursgenoteerde onderneming, met een overzicht van de eigendomsstructuur; (2) aan welke wetgeving van buiten de EU (met naam en artikel) hij, zijn Groepsmaatschappijen en zijn Onderaannemers zijn onderworpen of kunnen worden gedwongen, en welke technische, contractuele en organisatorische maatregelen daartegen zijn genomen; (3) waar Gegevens, back-ups en Sleutels zijn en wie er Toegang toe heeft, met alle kopieën, herstel- en supportmiddelen; (4) van waaruit beheer, support en beveiligingstoezicht plaatsvinden en door wie; (5) van welke Kritieke Afhankelijkheden de dienst afhankelijk is en waar die zijn; (6) of Leverancier, een Groepsmaatschappij of een Onderaannemer in de afgelopen [INVULLEN: aantal, voorstel 12] maanden een Buitenlands Bevel heeft ontvangen of aan een verbod op melding is gebonden.","De verklaring is ondertekend door een statutair bestuurder van Leverancier en van de uiteindelijke moedermaatschappij en vergezeld van de rechtsopinie uit artikel 'Zeggenschap en rechtsmacht'. Een onjuiste of onvolledige verklaring is een Tekortkoming en een grond voor ontbinding, ook als Leverancier niet wist dat ze onjuist was."],"reden":"De zes punten volgen de doelen SOV-1 tot en met SOV-5 van het Europese kader, met een zesde punt voor bevelen. De verklaring is nu ondertekend door een bestuurder en heeft een gevolg bij onjuistheid.","bron":"EU Cloud Sovereignty Framework, SOV-1 t/m SOV-5","afvalreden_niveau":"Onder niveau 2 is een soevereiniteitsverklaring niet nodig bij persoonsgegevens van laag risico.","afvalreden_tender":null,"vorm":"contract","letop":"geen","herkomst_intern":"redteam 9 dec 2026 (contracten-A M12, eisen.md N-7)"},{"id":"bijlage-f","soort":"bijlage","hoofdstuk":"Bijlage","titel":"Bijlage F: Exitplan","niveaus":[1,2,3,4],"tendersoorten":null,"datasoorten":null,"wettelijk":{"altijd":false,"voorwaarde":null,"voorwaardetekst":""},"ondergrens":"","tekst":["Het exitplan beschrijft ten minste: aanleidingen (einde contract, faillissement, overname, ontbinding, wijziging van Zeggenschap, Buitenlands Bevel, sanctie, uitval van een Kritieke Afhankelijkheid); stappen en maximale termijnen per stap; verantwoordelijke personen; formaat en wijze van overdracht van Gegevens, waarbij Sleutels bij {{opdrachtgever}} blijven; ondersteuning door Leverancier en de kosten volgens het prijzenblad; voortzetting van de dienst en parallelle dienstverlening tijdens de overstap; vrijgave van de bewaargeving; vernietiging van Gegevens na afloop en de wijze van verificatie.","[INVULLEN: exitplan van Leverancier]. Het plan is pas bindend na schriftelijke goedkeuring door {{opdrachtgever}}."],"reden":"Op niveau 3 en 4 wordt het plan jaarlijks getest. Een plan van de leverancier zonder goedkeuring van de opdrachtgever bindt niemand.","bron":"Aanbestedingsleidraad ESB (Hilversum), eis 13; GIBIT 2025 art. 29","afvalreden_niveau":"Onder niveau 1 is er geen exitplan nodig bij alleen openbare gegevens.","afvalreden_tender":null,"vorm":"contract","letop":"geen","herkomst_intern":"redteam 9 dec 2026 (contracten-A M16 en M34, contracten-B 22)"}],"selectie":{"versie":2,"volgorde":"Per eis wordt in deze volgorde getoetst: R-NIVEAU; daarna, alleen als de eis geen kern-eis is (R-KERN), R-TENDER; daarna, alleen als de eis ook niet wettelijk-altijd is, R-SCOPE, R-OMVANG, R-DATASOORT, R-VOORWAARDE. De eerste regel die afwijst bepaalt de reden. Een kern-eis kan dus alleen op niveau afvallen.\n","wettelijk_altijd":"Een eis met wettelijk.altijd=true valt nooit af op scope, datasoort of voorwaarde. Alleen niveau en tendersoort kunnen hem afwijzen, omdat de wettelijke grondslag zelf aan dat niveau of die tendersoort is gebonden.\n","scopes":{"saas":{"omschrijving":"Applicatie als dienst; leverancier host en beheert gegevens"},"hosting":{"omschrijving":"Hosting, opslag en back-up van gegevens van de opdrachtgever"},"beheer":{"omschrijving":"Technisch applicatiebeheer; toegang tot gegevens, geen eigen opslag"},"advies":{"omschrijving":"Advies of projectondersteuning; geen toegang tot productiegegevens"},"standaardsoftware":{"omschrijving":"Licenties voor software die de opdrachtgever zelf draait"}},"datasoorten":["openbaar","persoonsgegevens","identificatienummer","bijzonder"],"datasoorten_impliceert":{"identificatienummer":["persoonsgegevens"],"bijzonder":["persoonsgegevens"]},"veldgroepen":{"bsn":"identificatienummer","naam":"persoonsgegevens","geboortedatum":"persoonsgegevens","adres":"persoonsgegevens","telefoon":"persoonsgegevens","email":"persoonsgegevens","iban":"persoonsgegevens","idDoc":"bijzonder","idKopie":"bijzonder","biometrie":"bijzonder","gezondheid":"bijzonder","inkomen":"persoonsgegevens","authenticatie":"persoonsgegevens","locatie":"persoonsgegevens","strafrecht":"bijzonder","kinderen":"persoonsgegevens","bijzonder":"bijzonder","werkgever":"persoonsgegevens","familie":"persoonsgegevens","kluis":"persoonsgegevens","verzekering":"persoonsgegevens","technisch":"persoonsgegevens"},"omvang_klassen":{"klein":{"vanaf_applicaties":1,"omschrijving":"Eén applicatie of dienst"},"middel":{"vanaf_applicaties":2,"omschrijving":"Enkele applicaties (2 tot 19)"},"groot":{"vanaf_applicaties":20,"omschrijving":"Twintig of meer applicaties"}},"voorwaarden_afgeleid":{"verwerker":["persoonsgegevens","bijzonder"],"persoonsgegevens":["persoonsgegevens","bijzonder"]},"regels":[{"id":"R-KERN","soort":"kern","tekst":"Een kern-eis (sleutelbeheer, toegang door buitenlandse overheden, locatie, zeggenschap, onderaannemers, meldplicht bij bevelen, exit, audit, sancties) kan alleen afvallen op niveau (R-NIVEAU); nooit op scope, omvang, datasoort, tendersoort of voorwaarde."},{"id":"R-NIVEAU","soort":"niveau","tekst":"De eis moet gelden op het gekozen SEAL-niveau (eisen.yaml: niveaus)."},{"id":"R-TENDER","soort":"tendersoort","tekst":"Een eis voor een bepaalde tendersoort geldt alleen bij die tendersoort (eisen.yaml: tendersoorten)."},{"id":"R-SCOPE","soort":"scope","tekst":"Een eis in een scopegroep geldt alleen als de scope minstens een van de genoemde scopes bevat."},{"id":"R-DATASOORT","soort":"datasoort","tekst":"Een eis met datasoorten geldt alleen als de scope een van die datasoorten bevat (direct of via een veldgroep)."},{"id":"R-OMVANG","soort":"omvang","tekst":"Een eis in een omvanggroep geldt alleen als de inkoop minstens de genoemde omvangklasse heeft (aantal applicaties); wettelijke eisen die altijd gelden zijn uitgezonderd."},{"id":"R-VOORWAARDE","soort":"voorwaarde","tekst":"Een wettelijke eis onder voorwaarde vervalt als de voorwaarde aantoonbaar niet geldt. Een door de gebruiker beantwoorde voorwaarde \"nee\" telt alleen met een schriftelijke motivering (scope.voorwaarden_motivering); zonder motivering blijft de eis staan met een open vraag."},{"id":"R-SCOPE-FEITELIJK","soort":"scope","tekst":"Een niet-kern-eis uit een groep met vereist_toegang_bevestiging vervalt op scope alleen als de opdrachtgever feitelijk vastlegt dat de leverancier geen toegang heeft (scope.toegang_leverancier = geen, plus scope.toegang_bevestiging), ook niet via telemetrie, licentievalidatie, updates of support. Anders blijft de eis staan met open vraag scope-toegang. Is scope.omvang leeg, dan valt niets af op scope."},{"id":"R-OMVANG-GEVOELIG","soort":"omvang","tekst":"Omvang is geen gevoeligheid: bevat de scope bijzondere persoonsgegevens of een identificatienummer, dan valt geen eis af op omvang. Splitsing wordt geteld als een inkoop: de omvangklasse volgt uit het grootste van scope.schaal.applicaties en scope.schaal.applicaties_totaal_inkoop."},{"id":"R-DATASOORT-STANDAARD","soort":"datasoort","tekst":"Zodra de dienst door natuurlijke personen wordt gebruikt (standaard: ja), of logs, telemetrie of supportgegevens bestaan, geldt minimaal datasoort persoonsgegevens, ongeacht wat is aangekruist. Alleen scope.gebruikers_natuurlijke_personen = false met een schriftelijke scope.geen_persoonsgegevens_motivering heft dat op."}],"scope_groepen":[{"id":"G-GEGEVENS-BIJ-LEVERANCIER","geldtVoor":["saas","hosting"],"vereist_toegang_bevestiging":true,"reden":"Vervalt: de leverancier bewaart bij deze scope geen gegevens van de opdrachtgever (scope: {scope}).","eisen":["locatie-1","locatie-2","locatie-4","versleuteling-1","versleuteling-2","versleuteling-3","backup","dataoverdracht","exitplan-1","exitplan-3","vernietiging","exit-portabiliteit","percelen-datacompartiment","keten-3","keten-4","ketenafhankelijkheid-laag","dpf-onafhankelijk"]},{"id":"G-TOEGANG-TOT-GEGEVENS","geldtVoor":["saas","hosting","beheer"],"vereist_toegang_bevestiging":true,"reden":"Vervalt: de leverancier heeft bij deze scope geen toegang tot gegevens van de opdrachtgever (scope: {scope}).","eisen":["verwerkersrelatie","doelbinding","personeel","audit-1","audit-2","audit-4","incidenten","verzoeken","jurisdictie-2","jurisdictie-3","zeggenschap","subverwerkers-1","subverwerkers-2","buitenlandse-bevelen","europese-jurisdictie-uitsluiting","sanctiebestendigheid","bijlage-b"]},{"id":"G-DOORLOPENDE-DIENST","geldtVoor":["saas","hosting","beheer"],"reden":"Vervalt: er is bij deze scope geen doorlopende dienst met beschikbaarheidsverplichting (scope: {scope}).","eisen":["beschikbaarheid"]},{"id":"G-SUPPORT","geldtVoor":["saas","hosting","beheer","standaardsoftware"],"reden":"Vervalt: advies kent geen helpdesk of supportdienst (scope: {scope}).","eisen":["helpdesk"]}],"omvang_groepen":[{"id":"O-MEERDERE-SYSTEMEN","minimaal":"middel","reden":"Vervalt: percelen per datacompartiment heeft pas zin bij meerdere applicaties met een verschillend profiel; deze inkoop heeft {applicaties} applicatie(s), omvangklasse {klasse}.","eisen":["percelen-datacompartiment"]},{"id":"O-GROTE-INKOOP","minimaal":"groot","reden":"Vervalt: deze eis legt een zwaar beheer-, test- of bewijstraject op dat pas in verhouding staat bij een inkoop van 20 of meer applicaties; hier {applicaties} applicatie(s), omvangklasse {klasse}.","eisen":["groeipad-seal","bewijs-actueel","exitplan-3","keten-3","ketenafhankelijkheid-laag"]}],"omvang_nooit_bij_datasoorten":["bijzonder","identificatienummer"],"kern":{"eisen":{"versleuteling-1":"Sleutelbeheer: gegevens versleuteld, sleutel niet bij de leverancier.","versleuteling-2":"Sleutelbeheer: sleutel bij de opdrachtgever; zonder dit kan elk bevel de gegevens leesbaar maken.","versleuteling-3":"Sleutelbeheer: uitsluitend door de opdrachtgever; kern van weerstand tegen buitenlandse bevelen.","locatie-1":"Locatie van gegevens, ook metagegevens, logs en back-ups.","locatie-2":"Locatie van gegevens en beheer op afstand, ook metagegevens, logs en back-ups.","locatie-4":"Locatie van gegevens en beheer op afstand, ook metagegevens, logs en back-ups.","backup":"Back-ups zijn gegevens: locatie en versleuteling van back-ups mogen niet afvallen.","dataoverdracht":"Overdracht van gegevens bij exit en doorgifte; zonder dit is er geen exit.","vernietiging":"Vernietiging van gegevens, inclusief kopieen, logs en back-ups, bij exit.","verzoeken":"Meldplicht en weigeringsplicht bij verzoeken en bevelen van buitenlandse autoriteiten.","buitenlandse-bevelen":"Meldplicht en weigeringsplicht bij bevelen (CLOUD Act, FISA).","jurisdictie-2":"Toegang door buitenlandse overheden: blootstelling aan niet-EU-recht.","jurisdictie-3":"Toegang door buitenlandse overheden: zeggenschap en rechtsmacht.","europese-jurisdictie-uitsluiting":"Toegang door buitenlandse overheden bij vitale diensten.","dpf-onafhankelijk":"Doorgifte naar de VS mag niet op een opzegbaar adequaatheidsbesluit rusten.","zeggenschap":"Zeggenschap en groepsmaatschappijen: wijziging van zeggenschap mag niet ongemerkt gebeuren.","personeel":"Personeel met toegang: ook bij beheer of support op afstand is toegang het kernrisico.","verwerkersrelatie":"Verwerkersrelatie: grondslag om gebruik door de leverancier (ook telemetrie) te beperken.","doelbinding":"Gebruik van gegevens alleen voor de opdracht: sluit telemetrie en productverbetering uit.","bijlage-b":"Verwerkersovereenkomst: legt onderaannemers, locatie en bevelen contractueel vast.","bijlage-d":"Overzicht van onderaannemers en locaties.","bijlage-e":"Soevereiniteitsverklaring: zeggenschap en bevelen.","bijlage-f":"Exitplan als bijlage.","audit-1":"Audit: controle op naleving, ook bij onderaannemers.","audit-2":"Audit: controle op naleving, ook bij onderaannemers.","audit-4":"Audit: controle op naleving, ook bij onderaannemers.","bewijs-actueel":"Audit: bewijs moet actueel blijven; zonder dit veroudert elke verklaring.","sanctiebestendigheid":"Sancties: ook bij licenties (kill-switch) valt het risico niet weg door scope of omvang."},"hoofdstukken":{"Soevereiniteit":"Hoofdstuk Soevereiniteit: toegang door buitenlandse overheden, zeggenschap, onderaannemers en keten.","Exit":"Hoofdstuk Exit: de opdrachtgever moet er altijd uit kunnen."},"id_trefwoorden":{"versleuteling":"Sleutelbeheer: wie de sleutel heeft, heeft de gegevens.","sleutel":"Sleutelbeheer: wie de sleutel heeft, heeft de gegevens.","locatie":"Locatie van gegevens, metagegevens, logs en back-ups.","backup":"Back-ups zijn gegevens: locatie en versleuteling tellen mee.","back-up":"Back-ups zijn gegevens: locatie en versleuteling tellen mee.","jurisdictie":"Toegang door buitenlandse overheden.","buitenland":"Toegang door buitenlandse overheden.","bevel":"Meldplicht bij bevelen.","verzoeken":"Meldplicht bij verzoeken van autoriteiten.","zeggenschap":"Zeggenschap en groepsmaatschappijen.","groepsmaatschappij":"Zeggenschap en groepsmaatschappijen.","subverwerker":"Onderaannemers.","onderaann":"Onderaannemers.","keten":"Onderaannemers en keten.","exit":"Exit: de opdrachtgever moet er altijd uit kunnen.","audit":"Audit: controle op naleving, ook bij onderaannemers.","sanctie":"Sancties en blokkades: de dienst moet blijven werken.","dpf":"Doorgifte buiten de EU."},"uitzonderingen":{"bouw-ketenaansprakelijkheid":"Gaat over loonheffingen in de bouwketen, niet over de dataketen; blijft een gewone tendersoort-eis."}}},"herkenning":{"soorten":{"ict-saas":["mail","documentbeheer","klantcontact","financiele","administratie","software","saas"],"ict-iaas":["mail","documentbeheer","logbestanden","financiele","administratie","cloudhosting","iaas","paas"],"ict-m365":["mail","documentbeheer","personeelsdossier","salaris","verzuim","logbestanden","kantoorautomatisering","samenwerking","microsoft","gelijkwaardig"],"ict-zaak":["klachten","bezwaarschriften","omgevingsvergunningen","omgevingswet","dossiers","verzoeken","besluiten","zaaksysteem","workflow"],"ict-dms":["archief","depot","mail","documentbeheer","dossiers","verzoeken","besluiten"],"ict-burgerzaken":["persoonslijst","basisregistratie","personen","reisdocumenten","rijbewijsaanvragen","incl","pasfoto","burgerlijke","stand","akten","geboorte","huwelijk","overlijden","verstrekkingsbeperking","geheim","adres","applicatie","burgerzaken"],"ict-bi":["personeelsdossier","salaris","verzuim","financiele","administratie","open","data","afvalkalender","dienstregeling","begroting","analyse","platform"],"ict-iam":["logbestanden","digid","authenticatiegegevens","logius","eherkenning","mijn","overheid","berichtenbox","identiteits","toegangsbeheer"],"ict-soc":["logbestanden","mail","documentbeheer","security","operations","center","logmonitoring"],"ict-pentest":["logbestanden","penetratietests","beveiligingsaudits"],"ict-integratie":["klantcontact","suwinet","gegevens","belastingdienst","inkijk","persoonslijst","basisregistratie","personen","integratieplatform","koppelingen","gateway"],"ict-ai":["klantcontact","dossiers","verzoeken","besluiten","mail","documentbeheer","toepassingen","taalmodellen"],"ict-werkplek":["logbestanden","mail","documentbeheer","werkplekken","eindgebruikersapparatuur","beheer"],"ict-contact":["klantcontact","klachten","bezwaarschriften","telefonie","contactcentrumplatform"],"ict-web":["open","data","afvalkalender","dienstregeling","begroting","klantcontact","website","intranet","contentbeheer"],"ict-maatwerk":["financiele","administratie","personeelsdossier","salaris","verzuim","softwareontwikkeling","maat"],"ict-beheer":["financiele","administratie","personeelsdossier","salaris","verzuim","klantcontact","applicatiebeheer","onderhoud"],"ict-datacenter":["logbestanden","mail","documentbeheer","datacenter","colocatie"],"ict-netwerk":["logbestanden","netwerk","connectiviteit"],"ict-gis":["basisregistratie","adressen","gebouwen","kadaster","open","data","afvalkalender","dienstregeling","begroting","informatiesysteem","kaartviewers"],"ict-iot":["wifi","sensor","tracking","openbare","ruimte","cameratoezicht","meldingen","sensornetwerken","smart","city"],"ict-tenderplatform":["aanbestedingsdossiers","inkoop","financiele","administratie","aanbestedingsplatform","contractmanagement"],"soc-wmo":["dossier","maatwerkvoorzieningen","wijkteam","sociaal","teamdossier","huishoudelijke","hulp","begeleiding"],"soc-jeugd":["jeugdhulpdossier","jeugdwet","wijkteam","sociaal","teamdossier","jeugdhulp","ambulant","pleegzorg","residentieel"],"soc-beschermd":["beschermd","wonen","maatschappelijke","opvang","dossier","maatwerkvoorzieningen"],"soc-schuld":["schuldhulpverleningsdossier","invordering","kwijtschelding","schuldhulpverlening"],"soc-reintegratie":["bijstandsdossier","participatiewet","inburgering","participatiedossier","integratie","arbeidsparticipatie"],"soc-inburgering":["inburgering","participatiedossier","naturalisatie","nationaliteitsdossier","inburgeringsonderwijs","maatschappelijke","begeleiding"],"soc-leerlingenvervoer":["leerlingenvervoer","jeugdhulpdossier","jeugdwet"],"soc-wmo-vervoer":["dossier","maatwerkvoorzieningen","leerlingenvervoer","collectief","vraagafhankelijk","vervoer"],"soc-veilig-thuis":["veilig","thuis","meldingen","huiselijk","geweld","kindermishandeling","persoonsgerichte","aanpak","zorg","veiligheidshuis","advies","meldpunt"],"soc-jgz":["dossier","jeugdgezondheidszorg","infectieziektemeldingen","vaccinatieregistratie"],"soc-ggd":["infectieziektemeldingen","vaccinatieregistratie","rivm","vaccinatiegegevens","praeventis","covid","patientendossier","wgbo","taken","infectieziektebestrijding"],"soc-hulpmiddelen":["dossier","maatwerkvoorzieningen","hulpmiddelen","woningaanpassingen"],"soc-fraude":["fraude","handhavingsonderzoek","sociaal","domein","suwinet","gegevens","belastingdienst","inkijk","bijstandsdossier","participatiewet","handhaving","fraudeonderzoek","data","analyse"],"soc-clientondersteuning":["dossier","maatwerkvoorzieningen","wijkteam","sociaal","teamdossier","onafhankelijke","clientondersteuning"],"soc-kinderopvang":["kinderopvang","toezicht","voorziening","registratie"],"fys-bouw":["bouwtekeningen","vitale","gevoelige","objecten","financiele","administratie","utiliteitsbouw","renovatie"],"fys-gww":["kadaster","basisregistratie","ondergrond","bodeminformatie","milieuvergunningen","grond","waterbouw"],"fys-onderhoud-openbare-ruimte":["meldingen","openbare","ruimte","kadaster","beheer","onderhoud"],"fys-afval":["gemeentelijke","belastingen","afval","rioolheffing","aanslagen","meldingen","openbare","ruimte","afvalinzameling","verwerking"],"fys-riolering":["basisregistratie","ondergrond","kadaster","riolering","watersystemen"],"fys-energie":["basisregistratie","adressen","gebouwen","financiele","administratie","energietransitie","warmtenetten"],"fys-vastgoed":["bouwtekeningen","vitale","gevoelige","objecten","financiele","administratie","vastgoedonderhoud","facility","services","gebouwen"],"fys-ontwerp":["bouwtekeningen","vitale","gevoelige","objecten","kadaster","architect","ontwerp","ingenieursdiensten"],"fys-verlichting":["kadaster","meldingen","openbare","ruimte","verlichting"],"fys-groen":["kadaster","meldingen","openbare","ruimte","groenbeheer","bomen"],"fys-bodemsanering":["bodeminformatie","milieuvergunningen","basisregistratie","ondergrond","bodemonderzoek","sanering"],"fys-verkeer":["wifi","sensor","tracking","openbare","ruimte","cameratoezicht","parkeervergunningen","kentekens","verkeersmanagement","verkeersregelinstallaties"],"fys-vergunningen":["omgevingsvergunningen","omgevingswet","bodeminformatie","milieuvergunningen","handhaving","vergunningen","evenementen","horeca","uitbesteding","vergunningverlening","toezicht","omgevingsdienst"],"fys-parkeren":["parkeervergunningen","kentekens","cameratoezicht","openbare","ruimte","parkeerbeheer","parkeerhandhaving"],"fys-woz":["waarde","objectgegevens","gemeentelijke","belastingen","afval","rioolheffing","aanslagen","basisregistratie","adressen","gebouwen","taxatie"],"fac-schoonmaak":["financiele","administratie","schoonmaak"],"fac-catering":["financiele","administratie","catering","bedrijfsrestaurant"],"fac-beveiliging":["cameratoezicht","openbare","ruimte","logbestanden","bewaking","receptie","toegangscontrole","gebouwen"],"fac-inrichting":["financiele","administratie","kantoormeubilair","inrichting"],"fac-print":["mail","documentbeheer","archief","depot","printen","scannen","postverwerking"],"fac-wagenpark":["financiele","administratie","kentekenregister","wagenpark","mobiliteit"],"fac-drukwerk":["open","data","afvalkalender","dienstregeling","begroting","communicatie","drukwerk","campagnes"],"fac-opleiding":["personeelsdossier","salaris","verzuim","opleidingen","trainingen"],"fac-reizen":["personeelsdossier","salaris","verzuim","financiele","administratie","dienstreizen","evenementen"],"inh-interim":["personeelsdossier","salaris","verzuim","interim","professionals","raamovereenkomst"],"inh-detachering":["personeelsdossier","salaris","verzuim","detachering","uitzendkrachten"],"inh-ict":["logbestanden","mail","documentbeheer","inhuur","programmeurs","architecten","testers"],"inh-advies":["financiele","administratie","personeelsdossier","salaris","verzuim","managementadvies"],"inh-juridisch":["klachten","bezwaarschriften","dossiers","verzoeken","besluiten","juridisch","advies","procesvertegenwoordiging"],"inh-accountant":["financiele","administratie","personeelsdossier","salaris","verzuim","accountantscontrole","audit"],"inh-onderzoek":["burgerpeilingen","panels","open","data","afvalkalender","dienstregeling","begroting","onderzoek","evaluatie","beleidsadvies"],"inh-salaris":["personeelsdossier","salaris","verzuim","fiscale","gegevens","burgers","aangifte","vermogen","personeelsadministratie"],"inh-projectbureau":["financiele","administratie","projectbureau","programmamanagement"],"vei-camera":["cameratoezicht","openbare","ruimte"],"vei-boa":["registraties","handhavingsbonnen","handhaving","vergunningen","evenementen","horeca","handhavingssysteem","uitrusting","bodycams","bonnen"],"vei-crisis":["crisisbeheersing","rampenbestrijding","crisisdata","meldkamersystemen"],"vei-bibob":["bibob","onderzoeken","landelijk","bureau","adviezen","handelsregister","screening","integriteitsonderzoek"],"vei-persoonsgericht":["persoonsgerichte","aanpak","zorg","veiligheidshuis","radicalisering","religieuze","informatie","rapportages","gemeenten","casusregie"],"vei-anpr":["parkeervergunningen","kentekens","cameratoezicht","openbare","ruimte","kentekenregister","kentekenherkenning","anpr"],"vei-brandweer":["crisisbeheersing","rampenbestrijding","brandweermaterieel","systemen"],"vei-evenementen":["handhaving","vergunningen","evenementen","horeca","horecavergunningen","toezicht"],"rijk-pdirekt":["direkt","personeelsdossier","rijksoverheid","salaris","verzuim","salarisdienstverlening","rijk"],"rijk-reisdocumenten":["reisdocumenten","rijbewijsaanvragen","incl","pasfoto","consulaire","gegevens","paspoorten","buitenland","productie","uitgifte"],"rijk-defensie":["defensie","operationele","informatie","personeelsdossier","militair","burger","gerubriceerde","rijksinformatie","algemeen","systemen"],"rijk-gerubriceerd":["gerubriceerde","rijksinformatie","algemeen","ministerraadstukken","geheimhouding","informatieverwerking"],"rijk-justitie":["zaaksysteem","strafdossiers","gevangeniswezen","gedetineerdendossier","reclasseringsdossier","slachtoffergegevens","slachtofferloket","justitiele","strafvorderlijke","gegevens","documentatie","justitieketen","reclassering"],"rijk-belasting":["fiscale","gegevens","burgers","aangifte","vermogen","toeslagendossier","awir","zorg","huur","kinderopvangtoeslag","fraude","signalering","voorziening","belastingdienst","fiod","opsporingsdossiers","toeslagen","fraudesignalering"],"rijk-uitkeringen":["uitkeringen","ziektewet","kinderbijslag","suwinet","gegevens","belastingdienst","inkijk","uitkeringsuitvoering"],"rijk-logius":["digid","authenticatiegegevens","logius","eherkenning","mijn","overheid","berichtenbox","voorziening","digitale","identiteit","overheidsvoorzieningen"],"rijk-douane":["douane","aangiften","goederenstromen","exportcontrole","dual"],"rijk-vreemdelingen":["vreemdelingendossier","bewonersregistratie","asielzoekerscentra","naturalisatie","nationaliteitsdossier","vreemdelingen","asielketen"],"rijk-statistiek":["microdata","services","wodc","onderzoeksdata","statistiek"],"rijk-subsidies":["subsidies","landbouwgegevens","subsidieaanvragen","subsidie","uitvoering","rijk"],"rijk-diplomatie":["diplomatiek","berichten","consulaire","gegevens","paspoorten","buitenland","berichtenverkeer"],"rijk-inlichtingen":["aivd","mivd","inlichtingenproduct","nctv","dreigingsinformatie","terrorismelijst","inlichtingen","veiligheidsdiensten"],"rijk-rws-ot":["vitale","infrastructuur","rijkswaterstaat","sluizen","waterkeringen","scada","operationele","technologie","waterstaat","kunstwerken"],"rijk-kamerstukken":["kamerstukken","ministerraadstukken","geheimhouding","informatievoorziening","ministerraad"],"rijk-rijksmail":["rijks","mail","microsoft","rijk","documentbeheer","rijksbrede","kantoorautomatisering"],"rijk-onderwijs":["studiefinanciering","diploma","voorziening","onderwijsregistratie"],"prov-ov":["open","data","afvalkalender","dienstregeling","begroting","financiele","administratie","concessie","openbaar","vervoer"],"prov-wegen":["kadaster","basisregistratie","ondergrond","provinciale","wegen","kunstwerken"],"prov-natuur":["subsidies","landbouwgegevens","bodeminformatie","milieuvergunningen","natuurbeheer","stikstofmaatregelen"],"prov-subsidies":["subsidies","subsidieaanvragen","landbouwgegevens","subsidieverlening","beheer"],"prov-omgeving":["omgevingsvergunningen","omgevingswet","bodeminformatie","milieuvergunningen","omgevingsdienst","vergunningverlening"],"prov-gis":["kadaster","basisregistratie","ondergrond","informatie","ruimtelijke","data","provincie"],"ws-keringen":["vitale","infrastructuur","rijkswaterstaat","sluizen","waterkeringen","scada","basisregistratie","ondergrond","dijkversterking"],"ws-zuivering":["vitale","infrastructuur","rijkswaterstaat","sluizen","waterkeringen","scada","afvalwaterzuivering","rwzi","procesautomatisering"],"ws-scada":["vitale","infrastructuur","rijkswaterstaat","sluizen","waterkeringen","scada","telemetrie","waterbeheer"],"ws-belasting":["gemeentelijke","belastingen","afval","rioolheffing","aanslagen","waarde","objectgegevens","kadaster","basisregistratie","invordering","kwijtschelding","waterschapsbelastingen","heffing"],"ws-peilbeheer":["basisregistratie","ondergrond","wifi","sensoren","tracking","openbare","ruimte","peilbeheer"]},"naamwoorden":{"ict-saas":["software","saas"],"ict-iaas":["cloudhosting","iaas","paas"],"ict-m365":["kantoorautomatisering","samenwerking","microsoft","gelijkwaardig"],"ict-zaak":["zaaksysteem","workflow"],"ict-dms":["documentbeheer","depot"],"ict-burgerzaken":["applicatie","burgerzaken","reisdocumenten","burgerlijke","stand"],"ict-bi":["data","analyse","platform"],"ict-iam":["identiteits","toegangsbeheer"],"ict-soc":["security","operations","center","logmonitoring"],"ict-pentest":["penetratietests","beveiligingsaudits"],"ict-integratie":["integratieplatform","koppelingen","gateway"],"ict-ai":["toepassingen","taalmodellen"],"ict-werkplek":["werkplekken","eindgebruikersapparatuur","beheer"],"ict-contact":["telefonie","contactcentrumplatform"],"ict-web":["website","intranet","contentbeheer"],"ict-maatwerk":["softwareontwikkeling","maat"],"ict-beheer":["applicatiebeheer","onderhoud"],"ict-datacenter":["datacenter","colocatie"],"ict-netwerk":["netwerk","connectiviteit"],"ict-gis":["informatiesysteem","kaartviewers"],"ict-iot":["sensornetwerken","smart","city"],"ict-tenderplatform":["aanbestedingsplatform","contractmanagement"],"soc-wmo":["maatwerkvoorzieningen","huishoudelijke","hulp","begeleiding"],"soc-jeugd":["jeugdhulp","ambulant","pleegzorg","residentieel"],"soc-beschermd":["beschermd","wonen","maatschappelijke","opvang"],"soc-schuld":["schuldhulpverlening"],"soc-reintegratie":["integratie","arbeidsparticipatie","participatiewet"],"soc-inburgering":["inburgeringsonderwijs","maatschappelijke","begeleiding"],"soc-leerlingenvervoer":["leerlingenvervoer"],"soc-wmo-vervoer":["collectief","vraagafhankelijk","vervoer"],"soc-veilig-thuis":["advies","meldpunt","huiselijk","geweld","kindermishandeling"],"soc-jgz":["jeugdgezondheidszorg"],"soc-ggd":["taken","infectieziektebestrijding"],"soc-hulpmiddelen":["hulpmiddelen","woningaanpassingen"],"soc-fraude":["handhaving","fraudeonderzoek","sociaal","domein","data","analyse"],"soc-clientondersteuning":["onafhankelijke","clientondersteuning"],"soc-kinderopvang":["toezicht","registratie","kinderopvang"],"fys-bouw":["utiliteitsbouw","renovatie"],"fys-gww":["grond","waterbouw"],"fys-onderhoud-openbare-ruimte":["beheer","onderhoud","openbare","ruimte"],"fys-afval":["afvalinzameling","verwerking"],"fys-riolering":["riolering","watersystemen"],"fys-energie":["energietransitie","warmtenetten"],"fys-vastgoed":["vastgoedonderhoud","facility","services","gebouwen"],"fys-ontwerp":["architect","ontwerp","ingenieursdiensten"],"fys-verlichting":["openbare","verlichting"],"fys-groen":["groenbeheer","bomen"],"fys-bodemsanering":["bodemonderzoek","sanering"],"fys-verkeer":["verkeersmanagement","verkeersregelinstallaties"],"fys-vergunningen":["uitbesteding","vergunningverlening","toezicht","omgevingsdienst"],"fys-parkeren":["parkeerbeheer","parkeerhandhaving"],"fys-woz":["taxatie","gemeentelijke","belastingen"],"fac-schoonmaak":["schoonmaak"],"fac-catering":["catering","bedrijfsrestaurant"],"fac-beveiliging":["bewaking","receptie","toegangscontrole","gebouwen"],"fac-inrichting":["kantoormeubilair","inrichting"],"fac-print":["printen","scannen","postverwerking"],"fac-wagenpark":["wagenpark","mobiliteit"],"fac-drukwerk":["communicatie","drukwerk","campagnes"],"fac-opleiding":["opleidingen","trainingen"],"fac-reizen":["dienstreizen","evenementen"],"inh-interim":["interim","professionals","raamovereenkomst"],"inh-detachering":["detachering","uitzendkrachten"],"inh-ict":["inhuur","programmeurs","architecten","testers"],"inh-advies":["managementadvies"],"inh-juridisch":["juridisch","advies","procesvertegenwoordiging"],"inh-accountant":["accountantscontrole","financiele","audit"],"inh-onderzoek":["onderzoek","evaluatie","beleidsadvies"],"inh-salaris":["salaris","personeelsadministratie"],"inh-projectbureau":["projectbureau","programmamanagement"],"vei-camera":["cameratoezicht","openbare","ruimte"],"vei-boa":["handhavingssysteem","uitrusting","bodycams","bonnen"],"vei-crisis":["crisisbeheersing","meldkamersystemen"],"vei-bibob":["bibob","screening","integriteitsonderzoek"],"vei-persoonsgericht":["persoonsgerichte","aanpak","zorg","veiligheidshuis","casusregie"],"vei-anpr":["kentekenherkenning","anpr"],"vei-brandweer":["brandweermaterieel","systemen"],"vei-evenementen":["evenementen","horecavergunningen","toezicht"],"rijk-pdirekt":["salarisdienstverlening","rijk"],"rijk-reisdocumenten":["productie","uitgifte","reisdocumenten"],"rijk-defensie":["defensie","operationele","systemen"],"rijk-gerubriceerd":["gerubriceerde","informatieverwerking"],"rijk-justitie":["justitieketen","reclassering"],"rijk-belasting":["belastingdienst","toeslagen","fraudesignalering"],"rijk-uitkeringen":["uitkeringsuitvoering"],"rijk-logius":["digitale","identiteit","overheidsvoorzieningen","digid","eherkenning"],"rijk-douane":["douane","goederenstromen"],"rijk-vreemdelingen":["vreemdelingen","asielketen"],"rijk-statistiek":["statistiek","onderzoeksdata","wodc"],"rijk-subsidies":["subsidie","uitvoering","rijk"],"rijk-diplomatie":["diplomatiek","berichtenverkeer"],"rijk-inlichtingen":["inlichtingen","veiligheidsdiensten"],"rijk-rws-ot":["operationele","technologie","waterstaat","sluizen","kunstwerken"],"rijk-kamerstukken":["informatievoorziening","kamerstukken","ministerraad"],"rijk-rijksmail":["rijksbrede","mail","kantoorautomatisering"],"rijk-onderwijs":["studiefinanciering","onderwijsregistratie"],"prov-ov":["concessie","openbaar","vervoer"],"prov-wegen":["provinciale","wegen","kunstwerken"],"prov-natuur":["natuurbeheer","stikstofmaatregelen"],"prov-subsidies":["subsidieverlening","beheer"],"prov-omgeving":["omgevingsdienst","vergunningverlening"],"prov-gis":["informatie","ruimtelijke","data","provincie"],"ws-keringen":["waterkeringen","dijkversterking"],"ws-zuivering":["afvalwaterzuivering","rwzi","procesautomatisering"],"ws-scada":["scada","telemetrie","waterbeheer"],"ws-belasting":["waterschapsbelastingen","heffing"],"ws-peilbeheer":["peilbeheer","sensoren"]},"botsingen":[{"trefwoorden":["microsoft","azure","office 365","office365","m365","amazon","aws","google","oracle","salesforce"],"tekst":"U mag geen merk voorschrijven. Een product van dit bedrijf mag alleen meedoen als het aan alle gekozen eisen voldoet."},{"trefwoorden":["verenigde staten","amerika*","vs","buiten de eu","buiten de europese unie","buiten europa","wereldwijd*","china","chinees*"],"tekst":"De eisen van het SEAL-niveau gaan voor: gegevens en beheer blijven onder Europese regels."},{"trefwoorden":["laagste prijs","goedkoopste","zo goedkoop mogelijk"],"tekst":"Prijs weegt mee, maar de beschermingseisen blijven gelden; een goedkopere aanbieder die ze niet haalt, valt af."},{"trefwoorden":["geen exit","zonder exit*","geen overstap*","levenslang","onbeperkte looptijd"],"tekst":"De exit-eisen gaan voor: u moet altijd kunnen overstappen."}]},"voorbeelden":[{"id":"zaaksysteem","titel":"Zaaksysteem voor een gemeente (SaaS)","invoer":{"naam":"Zaaksysteem","organisatie":"Gemeente Voorbeeld","organisatieSoort":"gemeente","tendersoort":"ict-zaak","extraTendersoorten":[],"omschrijving":"Een zaaksysteem als dienst voor alle afdelingen, met dossiers van inwoners en BSN.","gegevens":{"openbaar":"nee","wettelijk":"nee","persoonsgegevens":"ja","identificatienummer":"ja","financieel":"nee","inloggegevens":"nee","bestuurlijk_geheim":"nee","beveiligingsinformatie":"nee","bijzonder":"nee","levensgevaar":"nee","staatsgeheim":"nee"},"scope":{"leveringsmodel":["saas"],"applicaties":1,"toegangLeverancier":"ja","toegangOnderbouwing":""},"voorwaarden":{}}},{"id":"bag","titel":"BAG-module voor vier gemeenten (SaaS, vooral openbare gegevens)","invoer":{"naam":"BAG-applicatie","organisatie":"Gemeente Purmerend","organisatieSoort":"gemeente","tendersoort":"ict-saas","extraTendersoorten":[],"omschrijving":"Een module voor de basisregistratie adressen en gebouwen, voor vier gemeenten samen.","gegevens":{"openbaar":"ja","wettelijk":"nee","persoonsgegevens":"ja","identificatienummer":"nee","financieel":"nee","inloggegevens":"nee","bestuurlijk_geheim":"nee","beveiligingsinformatie":"nee","bijzonder":"nee","levensgevaar":"nee","staatsgeheim":"nee"},"scope":{"leveringsmodel":["saas"],"applicaties":1,"toegangLeverancier":"ja","toegangOnderbouwing":""},"voorwaarden":{}}},{"id":"bag-purmerend","titel":"SaaS-applicatie BAG, gemeente Purmerend (TenderNed TN-569372)","invoer":{"naam":"BAG-applicatie","organisatie":"Gemeente Purmerend","organisatieSoort":"gemeente","tendersoort":"ict-saas","extraTendersoorten":[],"omschrijving":"Een SaaS-applicatie voor vier gemeenten: de leverancier host en beheert de gegevens. Gegevens zijn register-data (openbaar) plus accounts van medewerkers (naam, e-mail).","gegevens":{"openbaar":"ja","wettelijk":"nee","persoonsgegevens":"ja","identificatienummer":"nee","financieel":"nee","inloggegevens":"nee","bestuurlijk_geheim":"nee","beveiligingsinformatie":"nee","bijzonder":"nee","levensgevaar":"nee","staatsgeheim":"nee"},"scope":{"leveringsmodel":["saas"],"applicaties":1,"toegangLeverancier":"weet-ik-niet","toegangOnderbouwing":""},"voorwaarden":{}}},{"id":"amsterdam-hent","titel":"Hosting en Technisch Applicatiebeheer (HenT), gemeente Amsterdam (TenderNed TN-534511)","invoer":{"naam":"Hosting en technisch applicatiebeheer","organisatie":"Gemeente Amsterdam","organisatieSoort":"gemeente","tendersoort":"ict-datacenter","extraTendersoorten":["ict-beheer"],"omschrijving":"Hosting (servers, opslag, back-up) en technisch applicatiebeheer voor 126 applicaties van de gemeente; leverancier bewaart en beheert productiegegevens. Advies- en projectdiensten zitten er ook in, maar de hostinglaag bepaalt de eisenset.","gegevens":{"openbaar":"nee","wettelijk":"nee","persoonsgegevens":"ja","identificatienummer":"ja","financieel":"nee","inloggegevens":"nee","bestuurlijk_geheim":"nee","beveiligingsinformatie":"nee","bijzonder":"ja","levensgevaar":"nee","staatsgeheim":"nee"},"scope":{"leveringsmodel":["hosting","beheer"],"applicaties":126,"toegangLeverancier":"weet-ik-niet","toegangOnderbouwing":""},"voorwaarden":{}}},{"id":"ggd-hn","titel":"Standaardprogrammatuur via een reseller, GGD Hollands Noorden (TenderNed TN-580905)","invoer":{"naam":"Standaardprogrammatuur","organisatie":"GGD Hollands Noorden","organisatieSoort":"samenwerking","tendersoort":"ict-werkplek","extraTendersoorten":[],"omschrijving":"Licenties via een reseller onder een raamovereenkomst; de GGD draait de software zelf. Aanname van het team: de leverancier bewaart geen gegevens van de GGD. Of hij er toegang toe heeft (telemetrie, licentieservers, updates, support) is niet bevestigd; zonder bevestiging blijven niet-kern-eisen staan met open vraag scope-toegang, en kern-eisen vallen sowieso nooit af op scope (R-KERN). Het aantal applicaties is niet bekend, dus R-OMVANG wordt niet toegepast.","gegevens":{"openbaar":"nee","wettelijk":"nee","persoonsgegevens":"ja","identificatienummer":"nee","financieel":"nee","inloggegevens":"nee","bestuurlijk_geheim":"nee","beveiligingsinformatie":"nee","bijzonder":"nee","levensgevaar":"nee","staatsgeheim":"nee"},"scope":{"leveringsmodel":["standaardsoftware"],"applicaties":null,"toegangLeverancier":"weet-ik-niet","toegangOnderbouwing":""},"voorwaarden":{}}},{"id":"ggd-forensisch","titel":"Applicatie forensische geneeskunde, een GGD (geanonimiseerd, aangeleverd door de challenge owners)","invoer":{"naam":"Applicatie forensische geneeskunde","organisatie":"Een GGD","organisatieSoort":"samenwerking","tendersoort":"soc-ggd","extraTendersoorten":["ict-saas"],"omschrijving":"Vervanging van één zelfgebouwde applicatie door een product van de markt (aanname: SaaS, de leverancier host en beheert). Meerdere GGDen gebruiken hem (aanname: vijf). Offline werken in cellencomplexen met latere synchronisatie is een functionele eis; het raakt de eisenset doordat gegevens tijdelijk op het apparaat staan (de versleutelingseisen blijven dus staan).","gegevens":{"openbaar":"nee","wettelijk":"nee","persoonsgegevens":"ja","identificatienummer":"ja","financieel":"nee","inloggegevens":"nee","bestuurlijk_geheim":"nee","beveiligingsinformatie":"nee","bijzonder":"ja","levensgevaar":"nee","staatsgeheim":"nee"},"scope":{"leveringsmodel":["saas"],"applicaties":1,"toegangLeverancier":"weet-ik-niet","toegangOnderbouwing":""},"voorwaarden":{}}}],"teksten":{"namen":{"k":{"1":"Een week of langer zonder","2":"Hooguit een week zonder","3":"Hooguit een dag zonder","4":"Geen uur zonder"},"d":{"1":"Openbare gegevens","2":"Gewone persoonsgegevens","3":"Zware gegevens (zoals BSN in bulk)","4":"Levens of staat in gevaar"},"niveau":{"2":"De gegevens en het beheer vallen onder Europees recht. Een partij van buiten Europa kan de dienst niet volledig beheersen.","3":"Gegevens, sleutels en beheer zijn in Europese handen. Een buitenlandse overheid kan de leverancier niet dwingen om erbij te komen of de dienst uit te zetten.","4":"De dienst staat volledig onder Europese zeggenschap, ook de techniek en de keten van leveranciers."},"seal":{"2":"Data Sovereignty","3":"Technological Sovereignty","4":"Full Digital Sovereignty"}},"zinnen":{"k":{"1":"Uw organisatie kan een week of langer zonder deze dienst.","2":"Uw organisatie kan hooguit een week zonder deze dienst.","3":"Uw organisatie kan hooguit een dag zonder deze dienst.","4":"Uw organisatie kan deze dienst geen uur missen."},"d":{"1":"De gegevens zijn openbaar.","2":"Er staan gewone persoonsgegevens of interne gegevens in; misbruik geeft hinder, maar is te herstellen.","3":"Er staan gegevens in waarmee iemand zware schade kan aanrichten, zoals BSN in bulk.","4":"Er staan gegevens in waarmee levens of de veiligheid van de staat in gevaar kunnen komen."},"bepalend":{"vloer":"Een ondergrens van niveau 2 geldt altijd.","verzwaring":"Het gaat om openbare orde, veiligheid of een basisregister; daarom ligt het niveau een stap hoger.","wettelijk-minimum":"Wet of beleid schrijft voor deze soort dienst een minimumniveau voor."},"soort_onbekend":"Het is niet bekend welke soort dienst dit is. Zolang dat niet bekend is, rekenen wij alsof uw organisatie de dienst geen uur kan missen.","gegevens_onbekend":"Niet bekend: {vragen}. Zolang dat niet bekend is, telt de zwaarste mogelijkheid: {d}.","streef":"Wij vragen niveau {eis} en laten niveau {streef} extra meewegen bij de gunning.","streef_k4":"Wij vragen niveau {eis} en laten niveau {streef} extra meewegen bij de gunning, omdat bijna niemand dat nu kan aantonen."},"stappen":{"K":"Hoe lang kan uw organisatie zonder \"{soort}\"? Na deze regel: {k}.","K_onbekend":"De soort inkoop is niet bekend. Daarom rekenen wij met het zwaarste: {k}.","K_meerdere":"De opdracht omvat meer soorten inkoop. De zwaarste telt: \"{soort}\", {k}.","D_soort":"Bij \"{soort}\" horen volgens de tabel deze gegevens: {d}.","D_rest":"De soort inkoop is niet bekend. Zonder verdere gegevens rekenen wij met: {d}.","D_gegevens":"U gaf op dat dit erin zit: {gegevens}. Daardoor wordt de gegevensklasse: {d}.","D_onbekend_hoger":"Niet bekend: {vragen}. Zolang dat niet bekend is, telt de zwaarste mogelijkheid: {d}.","D_onbekend_gelijk":"Niet bekend: {vragen}. Dat verandert de gegevensklasse niet; zij blijft: {d}.","cel":"De tabel geeft bij {k} en {d} niveau {eis}.","vloer":"Het niveau is nooit lager dan 2; na deze regel is het {eis}.","streef":"Wij vragen niveau {eis} niet als harde eis, maar laten niveau {streef} meewegen bij de gunning.","streef_gevoelig":"Zware gegevens in een dienst die moeilijk te vervangen is: niveau {streef} weegt mee bij de gunning.","verzwaring":"Openbare orde, veiligheid of een basisregister: het niveau gaat een stap omhoog, naar {eis}.","wettelijk-minimum":"Wet of beleid schrijft voor deze soort dienst minstens niveau {eis} voor.","wijziging":"Een mens koos een ander niveau dan de regels geven; zie de wijziging."},"meldingen":{"tendersoort_onbekend":"De soort inkoop is niet bekend. Zolang dat zo is, rekenen wij alsof uw organisatie de dienst geen uur kan missen; dat is het zwaarste. Kies de soort inkoop om het niveau vast te stellen.","gegevens_onbekend_draagt":"Niet bekend: \"{naam}\". Zolang dit niet bekend is, telt de zwaarste mogelijkheid: {klasse}. Zoek het uit en antwoord ja of nee.","gegevens_onbekend_draagt_niet":"Niet bekend: \"{naam}\". Het niveau verandert niet door dit antwoord. Zolang het niet bekend is, blijven wel alle eisen staan die bij deze gegevens horen.","gegevens_onbekend_verandert_niets":"Niet bekend: \"{naam}\". Dit antwoord verandert het niveau en de eisen niet; u kunt de vraag laten staan.","gegevens_tegenstrijdig":"U koos \"alleen openbare gegevens\" en ook andere gegevens. De zwaarste soort telt.","scope_onbekend":"Het leveringsmodel is niet gekozen; er vallen geen eisen af op scope.","omvang_onbekend":"Het aantal applicaties is niet opgegeven; er vallen geen eisen af op omvang."},"velden":{"tendersoort":"Soort inkoop","extraTendersoorten":"Andere soorten inkoop in dezelfde opdracht","gegevens":"Welke gegevens zitten erin","scope.leveringsmodel":"Wat de leverancier levert","scope.applicaties":"Aantal applicaties","scope.toegangLeverancier":"Heeft de leverancier toegang tot uw gegevens","organisatie":"Naam van uw organisatie","naam":"Naam van de tender","omschrijving":"Omschrijving"},"voorwaarden":{"nis2":"Valt uw organisatie onder de Cyberbeveiligingswet (NIS2)? Dan is deze eis wettelijk verplicht.","hoog-risico-ai":"Gaat het om een AI-toepassing met hoog risico volgens de AI-verordening?","aanbesteder":"Moet uw organisatie open standaarden voorschrijven (pas toe of leg uit)? Dan is deze eis verplicht.","digitale-dienst":"Gebruiken inwoners deze dienst zelf, als website of app? Dan geldt de plicht tot digitale toegankelijkheid.","geen-artikel":"De wettelijke grondslag van deze eis noemt nog geen artikel. Is vastgesteld dat de eis voor deze tender geldt?","verdrag":"Gaat het om diplomatieke post of archieven? Alleen dan geldt dit verdrag.","wbni-cbw":"Valt uw organisatie onder de zorgplicht van de Cyberbeveiligingswet?"},"scope_toegang":"Heeft de leverancier echt geen toegang tot uw gegevens, ook niet via telemetrie, licentiecontrole, updates of support? Zonder onderbouwd 'nee' blijft de eis staan.","voorbeeldkantoor":{"jurist":"mr. V. Voorbeeld (voorbeeldjurist, geen echte persoon)","functie":"jurist van het Kantoor, alleen voor de demonstratie","indiener":"Voorbeeld","voorstel":"Voorbeeld: de hele bibliotheek ligt ter beoordeling bij het Kantoor.","reden":"Voorbeeld voor de demonstratie: geen echt besluit. In werkelijkheid heeft nog geen jurist deze eisen getoetst."},"bron":{"eigen_afleiding":"Geen openbare bron: eigen afleiding van het projectteam (9 december 2026), nog niet getoetst aan wet of norm."},"document":{"voorlopig":"Dit niveau is voorlopig: een antwoord dat de uitkomst bepaalt is nog 'weet ik niet'. Zodra u het antwoord weet, kan het niveau lager uitkomen.","concept_niet_tekenen":"Concept, nog niet te ondertekenen. Tekenen kan pas als het document definitief is."},"begrippen":[{"id":"seal","naam":"SEAL","uitleg":"SEAL is de schaal van 0 tot en met 4 waarmee het EU Cloud Sovereignty Framework aangeeft hoe onafhankelijk een clouddienst is van zeggenschap van buiten de Europese Unie. Hoe hoger het niveau, hoe meer van de gegevens, het beheer en de techniek onder Europees recht en in Europese handen moet zijn; dit systeem vraagt nooit minder dan niveau 2.","bron":"Europese Commissie, Cloud Sovereignty Framework (SEAL-niveaus); de rekenregels van dit systeem (seal-formule/MATRIX-K-D.md)"},{"id":"k","naam":"K (kritikaliteit)","uitleg":"K zegt hoe lang uw organisatie zonder deze dienst kan: van K1 (een week of langer) tot K4 (geen uur). K staat vast per soort inkoop, zodat dezelfde soort overal hetzelfde uitkomt.","bron":"De rekenregels van dit systeem, geen wet (seal-formule/MATRIX-K-D.md, hoofdstuk 0 en 2)"},{"id":"d","naam":"D (gegevensklasse)","uitleg":"D zegt hoe erg het is als de gegevens op straat komen te liggen: van D1 (openbare gegevens) tot D4 (levens of de staat in gevaar). Bevat een tender meer soorten gegevens, dan telt de zwaarste.","bron":"De rekenregels van dit systeem, geen wet (seal-formule/MATRIX-K-D.md, hoofdstuk 0 en 3)"},{"id":"streefniveau","naam":"Streefniveau","uitleg":"Het streefniveau ligt hoger dan de harde eis: een aanbieder hoeft het niet te halen, maar wie het haalt krijgt extra punten bij de gunning.","bron":"De rekenregels van dit systeem, geen wet (seal-formule/MATRIX-K-D.md, hoofdstuk 4, besluit over K4)"},{"id":"gunning","naam":"Gunning","uitleg":"Gunning is het kiezen van de winnende inschrijving; een gunningscriterium bepaalt waarvoor een inschrijver punten krijgt.","bron":"Aanbestedingswet 2012 (gunningscriteria)"},{"id":"tendersoort","naam":"Soort inkoop (tendersoort)","uitleg":"De soort inkoop is wat u uit de lijst kiest, bijvoorbeeld een zaaksysteem; zij bepaalt K en welke eisen bij de opdracht horen.","bron":"De lijst met soorten inkoop van dit systeem (contracten/generator/bron/tendersoorten.yaml)"},{"id":"eisenset","naam":"Eisenset","uitleg":"De eisenset is de lijst eisen die voor deze tender geldt, door vaste regels gekozen uit de bibliotheek, plus wat u zelf toevoegt.","bron":"Het ontwerp van dit systeem (kern/ONTWERP.md, paragraaf 4)"},{"id":"bibliotheek","naam":"Bibliotheek","uitleg":"De bibliotheek is de vaste verzameling eisen waaruit de regels kiezen; het Kantoor beheert haar.","bron":"De eisenbibliotheek en de werkwijze van dit systeem (contracten/regels/eisen.yaml; docs/workflow/README.md)"},{"id":"open-plek","naam":"Open plek","uitleg":"Een open plek is een plaats in een eis waar u zelf nog iets moet invullen, bijvoorbeeld een termijn; in de tekst staat dan [INVULLEN: …].","bron":"Het ontwerp van dit systeem (kern/ONTWERP.md, paragraaf 4)"},{"id":"bsn","naam":"BSN","uitleg":"Het BSN (burgerservicenummer) is het persoonsnummer waarmee de overheid iemand in haar administratie herkent.","bron":"Wet algemene bepalingen burgerservicenummer"},{"id":"brp","naam":"BRP","uitleg":"De BRP (Basisregistratie Personen) is de registratie waarin gemeenten de persoonsgegevens van inwoners bijhouden, zoals naam, adres en geboortedatum.","bron":"Wet basisregistratie personen"},{"id":"digid","naam":"DigiD","uitleg":"DigiD is het inlogmiddel waarmee burgers zich bij de overheid aanmelden.","bron":"Wet digitale overheid"},{"id":"nis2","naam":"NIS2","uitleg":"NIS2 is de Europese richtlijn die organisaties in belangrijke sectoren, waaronder de overheid, verplicht hun netwerken en informatiesystemen te beveiligen en ernstige incidenten te melden.","bron":"Richtlijn (EU) 2022/2555"},{"id":"saas","naam":"SaaS","uitleg":"SaaS (software as a service) is software die de leverancier op zijn eigen of gehuurde servers draait en die u via internet gebruikt, in plaats van op servers van uw organisatie.","bron":"NIST Special Publication 800-145 (definitie van cloud computing)"},{"id":"kantoor","naam":"Het Kantoor","uitleg":"Het Kantoor is de centrale groep juristen die elke eis beoordeelt en beslist of een wijziging voor iedereen gaat gelden.","bron":"De werkwijze van dit systeem (docs/workflow/README.md)"},{"id":"rechtmatig","naam":"Rechtmatig","uitleg":"Rechtmatig betekent hier dat een jurist van het Kantoor de eis heeft beoordeeld en vindt dat u haar mag stellen.","bron":"De werkwijze van dit systeem (docs/workflow/README.md)"},{"id":"definitief","naam":"Concept en definitief","uitleg":"Een concept kunt u bekijken en downloaden; definitief maken kan pas als het Kantoor elke eis heeft beoordeeld.","bron":"De werkwijze van dit systeem (docs/workflow/README.md, stap 9)"}],"kort":{"scopes":{"saas":"Applicatie als dienst","hosting":"Hosting en opslag","beheer":"Technisch beheer","advies":"Advies","standaardsoftware":"Eigen software"}},"overeenkomst":{"titel":"Overeenkomst {{aankoop}}","aanhef":["ONDERGETEKENDEN:","1. {{opdrachtgever}}, gevestigd te [INVULLEN: adres], rechtsgeldig vertegenwoordigd door [INVULLEN: functie, naam], hierna: Opdrachtgever;","2. [INVULLEN: statutaire naam Leverancier], gevestigd te [INVULLEN: plaats], ingeschreven bij de Kamer van Koophandel onder nummer [INVULLEN: KvK-nummer], rechtsgeldig vertegenwoordigd door [INVULLEN: functie, naam], hierna: Leverancier;"],"overwegingen":["Opdrachtgever heeft een aanbesteding gehouden voor {{aankoop}} en de opdracht aan Leverancier gegund.","De Gegevens (met de voorbeelden in bijlage A) zijn ingedeeld op niveau {{niveau}} ({{niveaunaam}}) van het EU Cloud Sovereignty Framework.","Partijen leggen in deze overeenkomst vast onder welke voorwaarden Leverancier de dienst levert."],"slot":["Aldus op de laatste van de twee hierna genoemde data overeengekomen en in tweevoud ondertekend,","[INVULLEN: plaats, datum]    [INVULLEN: plaats, datum]","Opdrachtgever: [INVULLEN: naam en functie]    Leverancier: [INVULLEN: naam en functie]"]}},"correcties":[{"pad":"soorten.ict-m365.d","was":2,"wordt":3,"reden":"De eigen D-regels geven een hogere D dan de tabel.","bevinding":"docs/controles/d-per-gegevenssoort.md hoofdstuk 3 en 4; docs/controles/voorstel-d-fout-met-gevolg.patch (met gevolg voor eis of streef)"},{"pad":"soorten.ict-m365.onderbouwing","was":"Afgeleid uit de kalibratie: de dienst kan hooguit een dag zonder, is in maximaal een jaar te vervangen, bevat gewone persoonsgegevens of interne gegevens.","wordt":"Afgeleid uit de kalibratie: de dienst kan hooguit een dag zonder, is in maximaal een jaar te vervangen, bevat zware gegevens zoals BSN in bulk of bijzondere persoonsgegevens.","reden":"De onderbouwing past bij de nieuwe D.","bevinding":"docs/controles/d-per-gegevenssoort.md hoofdstuk 3 en 4; docs/controles/voorstel-d-fout-met-gevolg.patch (met gevolg voor eis of streef)"},{"pad":"soorten.ict-zaak.d","was":2,"wordt":3,"reden":"De eigen D-regels geven een hogere D dan de tabel.","bevinding":"docs/controles/d-per-gegevenssoort.md hoofdstuk 3 en 4; docs/controles/voorstel-d-fout-met-gevolg.patch (met gevolg voor eis of streef)"},{"pad":"soorten.ict-zaak.onderbouwing","was":"Afgeleid uit de kalibratie: de dienst kan hooguit een week zonder, is in maximaal een jaar te vervangen, bevat gewone persoonsgegevens of interne gegevens.","wordt":"Afgeleid uit de kalibratie: de dienst kan hooguit een week zonder, is in maximaal een jaar te vervangen, bevat zware gegevens zoals BSN in bulk of bijzondere persoonsgegevens.","reden":"De onderbouwing past bij de nieuwe D.","bevinding":"docs/controles/d-per-gegevenssoort.md hoofdstuk 3 en 4; docs/controles/voorstel-d-fout-met-gevolg.patch (met gevolg voor eis of streef)"},{"pad":"soorten.ict-burgerzaken.d","was":2,"wordt":3,"reden":"De eigen D-regels geven een hogere D dan de tabel.","bevinding":"docs/controles/d-per-gegevenssoort.md hoofdstuk 3 en 4; docs/controles/voorstel-d-fout-met-gevolg.patch (met gevolg voor eis of streef)"},{"pad":"soorten.ict-burgerzaken.onderbouwing","was":"Afgeleid uit de kalibratie: de dienst kan hooguit een dag zonder, is in maximaal een jaar te vervangen, bevat gewone persoonsgegevens of interne gegevens en valt onder de ondergrens voor gevoelige systemen.","wordt":"Afgeleid uit de kalibratie: de dienst kan hooguit een dag zonder, is in maximaal een jaar te vervangen, bevat zware gegevens zoals BSN in bulk of bijzondere persoonsgegevens en valt onder de ondergrens voor gevoelige systemen.","reden":"De onderbouwing past bij de nieuwe D.","bevinding":"docs/controles/d-per-gegevenssoort.md hoofdstuk 3 en 4; docs/controles/voorstel-d-fout-met-gevolg.patch (met gevolg voor eis of streef)"},{"pad":"soorten.ict-iam.d","was":2,"wordt":3,"reden":"De eigen D-regels geven een hogere D dan de tabel.","bevinding":"docs/controles/d-per-gegevenssoort.md hoofdstuk 3 en 4; docs/controles/voorstel-d-fout-met-gevolg.patch (met gevolg voor eis of streef)"},{"pad":"soorten.ict-iam.onderbouwing","was":"Afgeleid uit de kalibratie: de dienst kan hooguit een dag zonder, is in maximaal een jaar te vervangen, bevat gewone persoonsgegevens of interne gegevens.","wordt":"Afgeleid uit de kalibratie: de dienst kan hooguit een dag zonder, is in maximaal een jaar te vervangen, bevat zware gegevens zoals BSN in bulk of bijzondere persoonsgegevens.","reden":"De onderbouwing past bij de nieuwe D.","bevinding":"docs/controles/d-per-gegevenssoort.md hoofdstuk 3 en 4; docs/controles/voorstel-d-fout-met-gevolg.patch (met gevolg voor eis of streef)"},{"pad":"soorten.ict-integratie.d","was":2,"wordt":3,"reden":"De eigen D-regels geven een hogere D dan de tabel.","bevinding":"docs/controles/d-per-gegevenssoort.md hoofdstuk 3 en 4; docs/controles/voorstel-d-fout-met-gevolg.patch (met gevolg voor eis of streef)"},{"pad":"soorten.ict-integratie.onderbouwing","was":"Afgeleid uit de kalibratie: de dienst kan hooguit een dag zonder, is in maximaal een jaar te vervangen, bevat gewone persoonsgegevens of interne gegevens.","wordt":"Afgeleid uit de kalibratie: de dienst kan hooguit een dag zonder, is in maximaal een jaar te vervangen, bevat zware gegevens zoals BSN in bulk of bijzondere persoonsgegevens.","reden":"De onderbouwing past bij de nieuwe D.","bevinding":"docs/controles/d-per-gegevenssoort.md hoofdstuk 3 en 4; docs/controles/voorstel-d-fout-met-gevolg.patch (met gevolg voor eis of streef)"},{"pad":"soorten.soc-leerlingenvervoer.d","was":2,"wordt":3,"reden":"De eigen D-regels geven een hogere D dan de tabel.","bevinding":"docs/controles/d-per-gegevenssoort.md hoofdstuk 3 en 4; docs/controles/voorstel-d-fout-met-gevolg.patch (met gevolg voor eis of streef)"},{"pad":"soorten.soc-leerlingenvervoer.onderbouwing","was":"Een week zonder is lastig maar op te vangen; een andere vervoerder is binnen weken te vinden; namen en adressen van kinderen.","wordt":"Een week zonder is lastig maar op te vangen; een andere vervoerder is binnen weken te vinden; namen en adressen van kinderen met een beperking; dat zijn gezondheidsgegevens.","reden":"De onderbouwing past bij de nieuwe D.","bevinding":"docs/controles/d-per-gegevenssoort.md hoofdstuk 3 en 4; docs/controles/voorstel-d-fout-met-gevolg.patch (met gevolg voor eis of streef)"},{"pad":"soorten.soc-wmo-vervoer.d","was":2,"wordt":3,"reden":"De eigen D-regels geven een hogere D dan de tabel.","bevinding":"docs/controles/d-per-gegevenssoort.md hoofdstuk 3 en 4; docs/controles/voorstel-d-fout-met-gevolg.patch (met gevolg voor eis of streef)"},{"pad":"soorten.soc-wmo-vervoer.onderbouwing","was":"Een week zonder is lastig maar op te vangen; een andere vervoerder is binnen weken te vinden; namen en adressen van reizigers.","wordt":"Een week zonder is lastig maar op te vangen; een andere vervoerder is binnen weken te vinden; namen en adressen van reizigers met een Wmo-indicatie; dat zijn gezondheidsgegevens.","reden":"De onderbouwing past bij de nieuwe D.","bevinding":"docs/controles/d-per-gegevenssoort.md hoofdstuk 3 en 4; docs/controles/voorstel-d-fout-met-gevolg.patch (met gevolg voor eis of streef)"},{"pad":"soorten.fys-woz.d","was":2,"wordt":3,"reden":"De eigen D-regels geven een hogere D dan de tabel.","bevinding":"docs/controles/d-per-gegevenssoort.md hoofdstuk 3 en 4; docs/controles/voorstel-d-fout-met-gevolg.patch (met gevolg voor eis of streef)"},{"pad":"soorten.fys-woz.onderbouwing","was":"Aanslagen kunnen een week wachten; vervangen in maanden; namen, adressen en waarden van woningen.","wordt":"Aanslagen kunnen een week wachten; vervangen in maanden; BSN, bankrekening en aanslagen van alle eigenaren en bewoners.","reden":"De onderbouwing past bij de nieuwe D.","bevinding":"docs/controles/d-per-gegevenssoort.md hoofdstuk 3 en 4; docs/controles/voorstel-d-fout-met-gevolg.patch (met gevolg voor eis of streef)"},{"pad":"soorten.vei-crisis.d","was":2,"wordt":3,"reden":"De eigen D-regels geven een hogere D dan de tabel.","bevinding":"docs/controles/d-per-gegevenssoort.md hoofdstuk 3 en 4; docs/controles/voorstel-d-fout-met-gevolg.patch (met gevolg voor eis of streef)"},{"pad":"soorten.rijk-statistiek.d","was":2,"wordt":3,"reden":"De eigen D-regels geven een hogere D dan de tabel.","bevinding":"docs/controles/d-per-gegevenssoort.md hoofdstuk 3 en 4; docs/controles/voorstel-d-fout-met-gevolg.patch (met gevolg voor eis of streef)"},{"pad":"soorten.rijk-statistiek.onderbouwing","was":"Afgeleid uit de kalibratie: de dienst kan een week tot een maand zonder, is binnen 2 weken te vervangen, bevat gewone persoonsgegevens of interne gegevens.","wordt":"Afgeleid uit de kalibratie: de dienst kan een week tot een maand zonder, is binnen 2 weken te vervangen, bevat zware gegevens zoals BSN in bulk of bijzondere persoonsgegevens.","reden":"De onderbouwing past bij de nieuwe D.","bevinding":"docs/controles/d-per-gegevenssoort.md hoofdstuk 3 en 4; docs/controles/voorstel-d-fout-met-gevolg.patch (met gevolg voor eis of streef)"},{"pad":"soorten.rijk-onderwijs.d","was":2,"wordt":3,"reden":"De eigen D-regels geven een hogere D dan de tabel.","bevinding":"docs/controles/d-per-gegevenssoort.md hoofdstuk 3 en 4; docs/controles/voorstel-d-fout-met-gevolg.patch (met gevolg voor eis of streef)"},{"pad":"soorten.rijk-onderwijs.onderbouwing","was":"Afgeleid uit de kalibratie: de dienst kan hooguit een week zonder, is in maximaal een jaar te vervangen, bevat gewone persoonsgegevens of interne gegevens.","wordt":"Afgeleid uit de kalibratie: de dienst kan hooguit een week zonder, is in maximaal een jaar te vervangen, bevat zware gegevens zoals BSN in bulk of bijzondere persoonsgegevens.","reden":"De onderbouwing past bij de nieuwe D.","bevinding":"docs/controles/d-per-gegevenssoort.md hoofdstuk 3 en 4; docs/controles/voorstel-d-fout-met-gevolg.patch (met gevolg voor eis of streef)"},{"pad":"soorten.ws-scada.d","was":2,"wordt":3,"reden":"De eigen D-regels geven een hogere D dan de tabel.","bevinding":"docs/controles/d-per-gegevenssoort.md hoofdstuk 3 en 4; docs/controles/voorstel-d-fout-met-gevolg.patch (met gevolg voor eis of streef)"},{"pad":"soorten.ws-belasting.d","was":2,"wordt":3,"reden":"De eigen D-regels geven een hogere D dan de tabel.","bevinding":"docs/controles/d-per-gegevenssoort.md hoofdstuk 3 en 4; docs/controles/voorstel-d-fout-met-gevolg.patch (met gevolg voor eis of streef)"},{"pad":"soorten.ws-belasting.onderbouwing","was":"Aanslagen kunnen een week wachten; vervangen in maanden; namen, adressen en waarden van woningen.","wordt":"Aanslagen kunnen een week wachten; vervangen in maanden; BSN, inkomen, schulden en aanslagen van alle huishoudens.","reden":"De onderbouwing past bij de nieuwe D.","bevinding":"docs/controles/d-per-gegevenssoort.md hoofdstuk 3 en 4; docs/controles/voorstel-d-fout-met-gevolg.patch (met gevolg voor eis of streef)"},{"pad":"soorten.ict-soc.d","was":2,"wordt":3,"reden":"De eigen D-regels geven een hogere D dan de tabel.","bevinding":"docs/controles/d-per-gegevenssoort.md hoofdstuk 3 en 4; docs/controles/voorstel-d-fout-zonder-gevolg.patch (zonder gevolg voor eis of streef)"},{"pad":"soorten.ict-soc.onderbouwing","was":"Afgeleid uit de kalibratie: de dienst kan hooguit een dag zonder, is binnen 3 maanden te vervangen, bevat gewone persoonsgegevens of interne gegevens.","wordt":"Afgeleid uit de kalibratie: de dienst kan hooguit een dag zonder, is binnen 3 maanden te vervangen, bevat zware gegevens zoals BSN in bulk of bijzondere persoonsgegevens.","reden":"De onderbouwing past bij de nieuwe D.","bevinding":"docs/controles/d-per-gegevenssoort.md hoofdstuk 3 en 4; docs/controles/voorstel-d-fout-zonder-gevolg.patch (zonder gevolg voor eis of streef)"},{"pad":"soorten.fys-onderhoud-openbare-ruimte.d","was":1,"wordt":2,"reden":"De eigen D-regels geven een hogere D dan de tabel.","bevinding":"docs/controles/d-per-gegevenssoort.md hoofdstuk 3 en 4; docs/controles/voorstel-d-fout-zonder-gevolg.patch (zonder gevolg voor eis of streef)"},{"pad":"soorten.fys-onderhoud-openbare-ruimte.onderbouwing","was":"Onderhoud kan een tijd wachten; een andere partij is snel gevonden; vooral openbare gegevens.","wordt":"Onderhoud kan een tijd wachten; een andere partij is snel gevonden; meldingen bevatten gegevens van de melder.","reden":"De onderbouwing past bij de nieuwe D.","bevinding":"docs/controles/d-per-gegevenssoort.md hoofdstuk 3 en 4; docs/controles/voorstel-d-fout-zonder-gevolg.patch (zonder gevolg voor eis of streef)"},{"pad":"soorten.fys-verlichting.d","was":1,"wordt":2,"reden":"De eigen D-regels geven een hogere D dan de tabel.","bevinding":"docs/controles/d-per-gegevenssoort.md hoofdstuk 3 en 4; docs/controles/voorstel-d-fout-zonder-gevolg.patch (zonder gevolg voor eis of streef)"},{"pad":"soorten.fys-verlichting.onderbouwing","was":"Defecte lampen mogen hooguit een week blijven staan; vervangen in maanden; vooral openbare gegevens.","wordt":"Defecte lampen mogen hooguit een week blijven staan; vervangen in maanden; meldingen bevatten gegevens van de melder.","reden":"De onderbouwing past bij de nieuwe D.","bevinding":"docs/controles/d-per-gegevenssoort.md hoofdstuk 3 en 4; docs/controles/voorstel-d-fout-zonder-gevolg.patch (zonder gevolg voor eis of streef)"},{"pad":"soorten.fys-groen.d","was":1,"wordt":2,"reden":"De eigen D-regels geven een hogere D dan de tabel.","bevinding":"docs/controles/d-per-gegevenssoort.md hoofdstuk 3 en 4; docs/controles/voorstel-d-fout-zonder-gevolg.patch (zonder gevolg voor eis of streef)"},{"pad":"soorten.fys-groen.onderbouwing","was":"Groenonderhoud kan weken wachten; een andere hovenier is direct te vinden; openbare gegevens.","wordt":"Groenonderhoud kan weken wachten; een andere hovenier is direct te vinden; meldingen bevatten gegevens van de melder.","reden":"De onderbouwing past bij de nieuwe D.","bevinding":"docs/controles/d-per-gegevenssoort.md hoofdstuk 3 en 4; docs/controles/voorstel-d-fout-zonder-gevolg.patch (zonder gevolg voor eis of streef)"},{"pad":"soorten.fac-schoonmaak.d","was":1,"wordt":2,"reden":"De eigen D-regels geven een hogere D dan de tabel.","bevinding":"docs/controles/d-per-gegevenssoort.md hoofdstuk 3 en 4; docs/controles/voorstel-d-fout-zonder-gevolg.patch (zonder gevolg voor eis of streef)"},{"pad":"soorten.fac-schoonmaak.onderbouwing","was":"Een week zonder schoonmaak is vervelend maar geen ramp; een andere schoonmaker is binnen dagen te vinden; vrijwel geen gegevens.","wordt":"Een week zonder schoonmaak is vervelend maar geen ramp; een andere schoonmaker is binnen dagen te vinden; alleen namen en contractgegevens.","reden":"De onderbouwing past bij de nieuwe D.","bevinding":"docs/controles/d-per-gegevenssoort.md hoofdstuk 3 en 4; docs/controles/voorstel-d-fout-zonder-gevolg.patch (zonder gevolg voor eis of streef)"},{"pad":"soorten.fac-catering.d","was":1,"wordt":2,"reden":"De eigen D-regels geven een hogere D dan de tabel.","bevinding":"docs/controles/d-per-gegevenssoort.md hoofdstuk 3 en 4; docs/controles/voorstel-d-fout-zonder-gevolg.patch (zonder gevolg voor eis of streef)"},{"pad":"soorten.fac-catering.onderbouwing","was":"Een bedrijfsrestaurant kan weken dicht; een andere cateraar is snel te vinden; vrijwel geen gegevens.","wordt":"Een bedrijfsrestaurant kan weken dicht; een andere cateraar is snel te vinden; alleen namen en contractgegevens.","reden":"De onderbouwing past bij de nieuwe D.","bevinding":"docs/controles/d-per-gegevenssoort.md hoofdstuk 3 en 4; docs/controles/voorstel-d-fout-zonder-gevolg.patch (zonder gevolg voor eis of streef)"},{"pad":"soorten.fac-inrichting.d","was":1,"wordt":2,"reden":"De eigen D-regels geven een hogere D dan de tabel.","bevinding":"docs/controles/d-per-gegevenssoort.md hoofdstuk 3 en 4; docs/controles/voorstel-d-fout-zonder-gevolg.patch (zonder gevolg voor eis of streef)"},{"pad":"soorten.fac-inrichting.onderbouwing","was":"Meubilair kan wachten; een andere leverancier is direct te vinden; geen gegevens.","wordt":"Meubilair kan wachten; een andere leverancier is direct te vinden; alleen namen en contractgegevens.","reden":"De onderbouwing past bij de nieuwe D.","bevinding":"docs/controles/d-per-gegevenssoort.md hoofdstuk 3 en 4; docs/controles/voorstel-d-fout-zonder-gevolg.patch (zonder gevolg voor eis of streef)"},{"pad":"soorten.inh-projectbureau.d","was":1,"wordt":2,"reden":"De eigen D-regels geven een hogere D dan de tabel.","bevinding":"docs/controles/d-per-gegevenssoort.md hoofdstuk 3 en 4; docs/controles/voorstel-d-fout-zonder-gevolg.patch (zonder gevolg voor eis of streef)"},{"pad":"soorten.inh-projectbureau.onderbouwing","was":"Projectmanagement kan wachten; een ander bureau is snel gevonden; vooral interne planning.","wordt":"Projectmanagement kan wachten; een ander bureau is snel gevonden; interne planning en namen.","reden":"De onderbouwing past bij de nieuwe D.","bevinding":"docs/controles/d-per-gegevenssoort.md hoofdstuk 3 en 4; docs/controles/voorstel-d-fout-zonder-gevolg.patch (zonder gevolg voor eis of streef)"},{"pad":"soorten.rijk-logius.d","was":2,"wordt":3,"reden":"De eigen D-regels geven een hogere D dan de tabel.","bevinding":"docs/controles/d-per-gegevenssoort.md hoofdstuk 3 en 4; docs/controles/voorstel-d-fout-zonder-gevolg.patch (zonder gevolg voor eis of streef)"},{"pad":"soorten.rijk-logius.onderbouwing","was":"Afgeleid uit de kalibratie: de dienst kan hooguit een paar uur zonder, is in maximaal een jaar te vervangen, bevat gewone persoonsgegevens of interne gegevens.","wordt":"Afgeleid uit de kalibratie: de dienst kan hooguit een paar uur zonder, is in maximaal een jaar te vervangen, bevat zware gegevens zoals BSN in bulk of bijzondere persoonsgegevens.","reden":"De onderbouwing past bij de nieuwe D.","bevinding":"docs/controles/d-per-gegevenssoort.md hoofdstuk 3 en 4; docs/controles/voorstel-d-fout-zonder-gevolg.patch (zonder gevolg voor eis of streef)"},{"pad":"soorten.rijk-rws-ot.d","was":2,"wordt":3,"reden":"De eigen D-regels geven een hogere D dan de tabel.","bevinding":"docs/controles/d-per-gegevenssoort.md hoofdstuk 3 en 4; docs/controles/voorstel-d-fout-zonder-gevolg.patch (zonder gevolg voor eis of streef)"},{"pad":"soorten.rijk-rws-ot.onderbouwing","was":"Afgeleid uit de kalibratie: de dienst kan hooguit een paar uur zonder, is pas na meer dan een jaar te vervangen, bevat gewone persoonsgegevens of interne gegevens.","wordt":"Afgeleid uit de kalibratie: de dienst kan hooguit een paar uur zonder, is pas na meer dan een jaar te vervangen, bevat gegevens waarmee iemand de dienst kan verstoren of onveilig kan maken.","reden":"De onderbouwing past bij de nieuwe D.","bevinding":"docs/controles/d-per-gegevenssoort.md hoofdstuk 3 en 4; docs/controles/voorstel-d-fout-zonder-gevolg.patch (zonder gevolg voor eis of streef)"},{"pad":"soorten.vei-crisis.stap0","was":"kern","wordt":"kritiek","reden":"Meldkamer 112 is in het eigen anker K4 en staat op de NCTV-lijst.","bevinding":"docs/controles/k-per-tendersoort.md, FOUT 1"},{"pad":"soorten.vei-crisis.formeel","was":false,"wordt":true,"reden":"Meldkamer 112 is in het eigen anker K4 en staat op de NCTV-lijst.","bevinding":"docs/controles/k-per-tendersoort.md, FOUT 1"},{"pad":"soorten.vei-crisis.onderbouwing","was":"Afgeleid uit de kalibratie: de dienst kan hooguit een paar uur zonder, is in maximaal een jaar te vervangen, bevat gewone persoonsgegevens of interne gegevens en valt onder de ondergrens voor gevoelige systemen.","wordt":"Meldkamer 112 en C2000 staan op de lijst vitale processen van de NCTV: geen uur zonder. Vervangen duurt tot een jaar. Bevat zware gegevens zoals BSN in bulk of bijzondere persoonsgegevens; valt onder de verzwaring voor openbare orde en veiligheid.","reden":"De onderbouwing past bij de nieuwe K en de nieuwe D.","bevinding":"docs/controles/k-per-tendersoort.md, FOUT 1; docs/controles/d-per-gegevenssoort.md hoofdstuk 3"},{"pad":"soorten.ws-scada.stap0","was":"kern","wordt":"kritiek","reden":"Zelfde vitale proces als rijk-rws-ot (K4).","bevinding":"docs/controles/k-per-tendersoort.md, FOUT 2"},{"pad":"soorten.ws-scada.formeel","was":false,"wordt":true,"reden":"Zelfde vitale proces als rijk-rws-ot (K4).","bevinding":"docs/controles/k-per-tendersoort.md, FOUT 2"},{"pad":"soorten.ws-scada.onderbouwing","was":"Afgeleid uit de kalibratie: de dienst kan hooguit een paar uur zonder, is pas na meer dan een jaar te vervangen, bevat gewone persoonsgegevens of interne gegevens.","wordt":"Besturing van gemalen en keringen hoort bij het vitale proces keren en beheren waterkwantiteit (NCTV): hooguit een paar uur zonder. Pas na meer dan een jaar te vervangen. Bevat gegevens waarmee iemand de dienst kan verstoren of onveilig kan maken.","reden":"De onderbouwing past bij de nieuwe K en de nieuwe D.","bevinding":"docs/controles/k-per-tendersoort.md, FOUT 2; docs/controles/d-per-gegevenssoort.md hoofdstuk 3"},{"pad":"matrix.d_per_gegevenssoort.financieel","was":null,"wordt":3,"reden":"Een eigen D-regel was zonder gegevenssoort niet te bereiken.","bevinding":"docs/controles/d-per-gegevenssoort.md paragraaf 2.3; docs/controles/matrix-model.md 6l"},{"pad":"matrix.d_per_gegevenssoort.inloggegevens","was":null,"wordt":3,"reden":"Een eigen D-regel was zonder gegevenssoort niet te bereiken.","bevinding":"docs/controles/d-per-gegevenssoort.md paragraaf 2.3; docs/controles/matrix-model.md 6l"},{"pad":"matrix.d_per_gegevenssoort.bestuurlijk_geheim","was":null,"wordt":3,"reden":"Een eigen D-regel was zonder gegevenssoort niet te bereiken.","bevinding":"docs/controles/d-per-gegevenssoort.md paragraaf 2.3; docs/controles/matrix-model.md 6l"},{"pad":"matrix.d_per_gegevenssoort.beveiligingsinformatie","was":null,"wordt":3,"reden":"Een eigen D-regel was zonder gegevenssoort niet te bereiken.","bevinding":"docs/controles/d-per-gegevenssoort.md paragraaf 2.3; docs/controles/matrix-model.md 6l"},{"id":"AFW-R11","pad":"matrix.onbekend","was":null,"wordt":"per-vraag","brontekst":"seal-formule/matrix-k-d.yaml regel 51, regel D-TWIJFEL: \"Weet-ik-niet of antwoord ontbreekt: voorlopig D4 en melding 'twijfel'; het uitzoeken is aan de proceseigenaar.\"","reden":"Bewust anders dan de bron (scenario R11). De kern rekent per vraag met de hoogste klasse die dat antwoord nog kan geven: levensgevaar of staatsgeheim onbekend telt als D4, een onbekend antwoord op \"openbaar\" terwijl een andere vraag al \"ja\" is verandert niets. Dat is nooit lager dan de echte waarde en zegt welke vraag de uitkomst draagt. Een dossier waarin niets is beantwoord komt onder beide regels op D4. De andere keuze is 'altijd-hoogste' (de letterlijke brontekst). Open besluit voor de eigenaar.","bevinding":"kern/ONTWERP.md paragraaf 7; docs/controles/matrix-model.md bevinding 3; kern/test/scenarios/02-matrixregels.json R11"}]};
return { BUNDEL: BUNDEL };
})();
/* ---- kern/rekenregels.js ---- */
__m["rekenregels.js"] = (function () {
// De twee rekenregels van de matrix die zowel niveau.js (de uitkomst) als naslag.js (K per tendersoort,
// de zestien cellen) nodig hebben: K uit de tabelregel van een soort, en eis en streef van een cel.
// Overgenomen uit seal-formule/matrix.py; alle waarden komen uit bundel.matrix (matrix-k-d.yaml).
// Concept, opgesteld met hulp van AI; geen juridisch advies.

// K van een tabelregel uit bundel.soorten; null is een onbekende tendersoort.
// Geeft { K, regels: [{ id, uitkomst, waarom }] } in de volgorde waarin de regels zijn toegepast.
function kVan(matrix, soort) {
  const kr = matrix.K_regels, regels = [];
  const pas = (id, waarom, k) => { regels.push({ id, uitkomst: 'K' + k, waarom }); return k; };
  if (!soort) {
    const r = kr.stap0.onbekend;
    return { K: pas(r.id, r.waarom, r.k), regels };
  }
  // Een ontbrekend B-antwoord telt als de hoogste waarde (MATRIX-K-D.md §1).
  const b = soort.b ?? Math.max(...Object.keys(kr.b_naar_k).map(Number));
  const vanB = kr.b_naar_k[b];
  let k = pas(kr.b_vragen.id, kr.b_vragen.waarom, vanB.k);
  pas('K-B' + b, vanB.waarom, k);
  const vt = kr.vervangtijd[soort.vervangtijd_band];
  if (vt.plus !== undefined) k = pas(vt.id, vt.waarom, k < 4 ? Math.min(vt.max_na_plus, k + vt.plus) : k);
  const s0 = kr.stap0[soort.stap0 === 'kritiek' && soort.formeel ? 'kritiek_formeel' : soort.stap0];
  k = pas(s0.id, s0.waarom, Math.max(s0.min, Math.min(s0.max, k)));
  if (vt.plus === undefined) k = pas(vt.id, vt.waarom, Math.min(vt.max, k));
  // De ondergrens van stap 0 geldt ook na de begrenzing door de vervangtijd: formeel kritiek blijft minstens K3.
  if (k < s0.min) k = pas(s0.id, s0.waarom, s0.min);
  return { K: k, regels };
}

// Eis en streef van de cel K × D: de matrix, het streefniveau bij K4 en de ondergrens. Zonder verhogingen per soort.
function celVan(matrix, K, D) {
  const cel = matrix.matrix[K][D];
  const eis = Math.max(cel, matrix.vloer);
  const streef = Math.max(eis, K === 4 ? matrix.k4_streefniveau : eis);
  return { cel, eis, streef };
}
return { kVan: kVan, celVan: celVan };
})();
/* ---- kern/naslag.js ---- */
__m["naslag.js"] = (function () {
// Keuzelijsten voor de schermen en voorstellen uit vrije tekst met vaste trefwoorden (geen taalmodel).
// Alles komt uit de gegevensbundel. Trefwoorden staan in kleine letters zonder accenten. Bij gegevenssoorten en
// botsingen telt het hele woord of de hele woordgroep; een * aan het eind betekent "en elk vervolg". Tendersoorten
// worden herkend op woordstam, zoals de herkenning van de oude site (js/herkenning.js).
// Concept, opgesteld met hulp van AI; geen juridisch advies.

const { kVan, celVan } = __m["rekenregels.js"];

/** @typedef {import('./typen.js').Naslag} Naslag */
/** @typedef {import('./typen.js').Voorstel} Voorstel */

const AANTAL_VOORSTELLEN = 5;
const MINSTE_GEWICHT = 5;   // zoals de site: één alledaags woord is nog geen voorstel
const ASSEN = [1, 2, 3, 4];

// De open vragen bij wettelijke voorwaarden: de voorwaarden die de selectie niet zelf uit de gegevens afleidt.
function voorwaarden(bundel) {
  const afgeleid = bundel.selectie.voorwaarden_afgeleid, vragen = new Map();
  bundel.eisen.forEach(({ id: eisId, wettelijk }) => {
    const id = wettelijk.voorwaarde;
    if (!id || id in afgeleid) return;
    if (!vragen.has(id)) vragen.set(id, { tekst: bundel.teksten.voorwaarden[id] || wettelijk.voorwaardetekst, eisen: [] });
    vragen.get(id).eisen.push(eisId);
  });
  // De tekst is een vraag (ja, nee of weet ik niet) met de toelichting apart: de zin met het vraagteken is de vraag.
  return [...vragen].map(([id, { tekst, eisen }]) => {
    const zinnen = String(tekst).match(/[^.?!]+[.?!]+(\s|$)/g)?.map((z) => z.trim()) || [String(tekst)];
    const vraag = zinnen.find((z) => z.endsWith('?')) || zinnen[0];
    return { id, vraag, toelichting: zinnen.filter((z) => z !== vraag).join(' '), eisen };
  });
}

// De korte naam van een tendersoort: de naam zonder de toelichting tussen haakjes aan het eind.
const kort = (naam) => naam.replace(/\s*\([^()]*\)\s*$/, '');

/**
 * @param {Object} bundel
 * @returns {Naslag}
 */
function naslag(bundel) {
  const { matrix, teksten: { namen } } = bundel;
  return {
    bundel: bundel.versie,
    tendersoorten: Object.entries(bundel.soorten).map(([id, s]) => ({ id, naam: s.naam, kort: kort(s.naam), groep: s.groep, K: kVan(matrix, s).K, D: s.d })),
    gegevenssoorten: bundel.gegevenssoorten.map((g) => ({ id: g.id, naam: g.naam, voorbeeld: g.voorbeeld, D: g.d })),
    scopes: Object.entries(bundel.selectie.scopes).map(([id, s]) => ({ id, naam: s.omschrijving, kort: bundel.teksten.kort.scopes[id] || s.omschrijving })),
    voorwaarden: voorwaarden(bundel),
    matrix: ASSEN.map((k) => ({
      k, naam: namen.k[k],
      cellen: ASSEN.map((d) => { const { eis, streef } = celVan(matrix, k, d); return { d, eis, streef }; }),
    })),
    namen: { k: { ...namen.k }, d: { ...namen.d }, niveau: { ...namen.niveau }, seal: { ...namen.seal } },
    begrippen: bundel.teksten.begrippen.map((b) => ({ ...b })),
    // De bibliotheek zoals zij is: de ruwe tekst ({{…}} en [INVULLEN: …] nog niet ingevuld) en waar de eis voor geldt.
    eisen: bundel.eisen.map((e) => ({ id: e.id, titel: e.titel, hoofdstuk: e.hoofdstuk, tekst: [...e.tekst], niveaus: [...e.niveaus],
      tendersoorten: e.tendersoorten ? [...e.tendersoorten] : null, vorm: e.vorm, bron: e.bron || bundel.teksten.bron.eigen_afleiding, bronOpenbaar: !!e.bron })),
    voorbeelden: JSON.parse(JSON.stringify(bundel.voorbeelden)),
  };
}

const plat = (s) => String(s ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

// Staat vlak voor het woord een ontkenning ("geen BSN", "zonder bijzondere persoonsgegevens")? Dan sluit de tekst het uit.
// Alleen 'geen' en 'zonder': 'niet' staat te vaak in een zin die juist insluit ("niet alleen BSN maar ook …").
const ONTKENNING = /\b(geen|zonder)(\s+[a-z0-9-]+){0,2}\s+$/;

// De woorden in de (platte) tekst die op een van de trefwoorden passen, elk één keer. `ja`: genoemd; `nee`:
// genoemd met een ontkenning ervoor (de ontkenning staat erbij).
function treffers(trefwoorden, tekst) {
  const ja = new Set(), nee = new Set();
  trefwoorden.forEach((t) => {
    const patroon = t.replace(/\*$/, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + (t.endsWith('*') ? '\\w*' : '');
    for (const m of tekst.matchAll(new RegExp('\\b' + patroon + '\\b', 'g'))) {
      const ervoor = ONTKENNING.exec(tekst.slice(Math.max(0, m.index - 40), m.index));
      if (ervoor) nee.add((ervoor[0] + m[0]).replace(/\s+/g, ' ').trim()); else ja.add(m[0]);
    }
  });
  return { ja: [...ja], nee: [...nee] };
}

// De woordstam zoals kern/bouw_bundel.py en de herkenning van de oude site (js/herkenning.js) die bepalen.
function stam(w) {
  if (w.length > 6 && /(en|er)$/.test(w)) return w.slice(0, -2);
  if (w.length > 5 && /(s|e)$/.test(w)) return w.slice(0, -1);
  return w;
}

// Tendersoorten bij de tekst, beste eerst. Een woord uit de naam telt drie keer zo zwaar als een woord uit de
// gegevens van de soort, en zwaarder naarmate minder soorten het gebruiken.
function tendersoorten(bundel, tekst) {
  const vraag = new Map(tekst.split(/[^a-z0-9]+/).filter((w) => w.length >= 4).map((w) => [stam(w), w]));
  const { soorten, naamwoorden } = bundel.herkenning;
  const rijen = Object.entries(soorten).map(([id, woorden]) => {
    const naam = new Set(naamwoorden[id].map(stam));
    return { id, gewichten: new Map(woorden.map((w) => [stam(w), naam.has(stam(w)) ? 3 : 1])) };
  });
  const aantal = new Map();
  rijen.forEach((r) => r.gewichten.forEach((_, s) => aantal.set(s, (aantal.get(s) || 0) + 1)));
  return rijen
    .map(({ id, gewichten }) => {
      const raak = [...vraag.keys()].filter((s) => gewichten.has(s));
      const gewicht = raak.reduce((som, s) => som + gewichten.get(s) * Math.log(1 + rijen.length / aantal.get(s)), 0);
      return { id, woorden: raak.map((s) => vraag.get(s)), gewicht };
    })
    .filter((s) => s.gewicht >= MINSTE_GEWICHT)
    .sort((a, b) => b.gewicht - a.gewicht)
    .slice(0, AANTAL_VOORSTELLEN)
    .map(({ id, woorden }) => ({ id, naam: bundel.soorten[id].naam, woorden }));
}

/**
 * Een voorstel verandert niets: het scherm biedt het aan en de ambtenaar neemt het over of niet.
 * @param {Object} bundel
 * @param {string} omschrijving
 * @returns {Voorstel}
 */
function stelVoor(bundel, omschrijving) {
  const tekst = plat(omschrijving), uit = { tendersoorten: [], gegevens: {}, uitgesloten: {}, antwoorden: {}, meldingen: [] };
  if (!tekst.trim()) return uit;
  uit.tendersoorten = tendersoorten(bundel, tekst);
  bundel.gegevenssoorten.forEach((g) => {
    const { ja, nee } = treffers(g.trefwoorden, tekst);
    // Genoemd is een voorstel 'ja'. Alleen als de tekst de soort uitsluitend met een ontkenning noemt, is het voorstel 'nee'.
    if (ja.length) { uit.gegevens[g.id] = ja; uit.antwoorden[g.id] = 'ja'; }
    else if (nee.length) { uit.uitgesloten[g.id] = nee; uit.antwoorden[g.id] = 'nee'; }
  });
  bundel.herkenning.botsingen.forEach((b) => {
    const woorden = treffers(b.trefwoorden, tekst).ja;
    if (!woorden.length) return;
    uit.meldingen.push({ code: 'richtlijn-botst', ernst: 'let-op', veld: 'omschrijving',
      tekst: 'Uw omschrijving noemt "' + woorden.join('", "') + '". ' + b.tekst });
  });
  return uit;
}
return { naslag: naslag, stelVoor: stelVoor };
})();
/* ---- kern/niveau.js ---- */
__m["niveau.js"] = (function () {
// Het SEAL-niveau uit de matrix K × D met de hele afleiding. Vaste regels, geen taalmodel.
// K en D komen uit één tabel per tendersoort (bundel.soorten); opgegeven gegevens verhogen D alleen.
// Omvat de opdracht meer soorten inkoop (`extraTendersoorten`), dan tellen de hoogste K en de hoogste D.
//
// 'weet-ik-niet' (ook een ontbrekend antwoord) geeft altijd een melding. Zij houdt "definitief" alleen tegen
// als het antwoord het niveau nog kan veranderen. Wat ermee wordt gerekend staat in bundel.matrix.onbekend:
// 'per-vraag' (ONTWERP §7: de hoogste waarde die dát antwoord kan opleveren) of 'altijd-hoogste' (de waarde
// van regel D-TWIJFEL). De zinnen voor mensen komen uit bundel.teksten (kern/gegevens/teksten.yaml).
// Concept, opgesteld met hulp van AI; geen juridisch advies.

const { KernFout } = __m["fout.js"];
const { kVan, celVan } = __m["rekenregels.js"];
const { stelVoor } = __m["naslag.js"];

/** @typedef {import('./typen.js').Invoer} Invoer */
/** @typedef {import('./typen.js').Niveau} Niveau */

const ANTWOORDEN = ['ja', 'nee', 'weet-ik-niet'];
// De vindplaats van een rekenregel. Het is een regel van dit systeem en geen wet; de tekst zegt dat, zodat een scherm
// dat "bron" toont niets anders suggereert.
const BRON_MATRIX = 'rekenregels van dit systeem, seal-formule/matrix-k-d.yaml';
const BRON_SOORT = 'rekenregels van dit systeem, seal-formule/kd-per-soort.yaml';
// MATRIX-K-D.md §5, "zeer gevoelig en moeilijk vervangbaar". De voorwaarden staan niet in matrix-k-d.yaml
// (daar alleen 'waarom'); zolang dat zo is staan ze hier op één plek, gelijk aan matrix.py.
const ZEER_GEVOELIG = { D: 3, kVanaf: 2, bandVanaf: 3, streef: 4 };

const ongeldig = (tekst) => new KernFout('invoer-ongeldig', tekst);
const vul = (zin, waarden) => String(zin).replace(/\{(\w+)\}/g, (m, k) => (k in waarden ? waarden[k] : m));
const opsomming = (namen) => (namen.length > 2 ? namen.slice(0, 2).join(', ') + ' en ' + (namen.length - 2) + ' andere' : namen.join(' en '));

function dRegel(matrix, id) { return matrix.D_regels.find((r) => r.id === id).d; }

// Leest de velden van de invoer die het niveau bepalen en weigert onbekende waarden.
function lees(bundel, invoer) {
  const eerste = invoer.tendersoort ?? null, extra = invoer.extraTendersoorten || [], antwoorden = invoer.gegevens || {};
  const bekend = (id) => Object.hasOwn(bundel.soorten, id);
  if (eerste !== null && eerste !== 'weet-ik-niet' && !bekend(eerste)) throw ongeldig('Onbekende tendersoort: ' + eerste);
  if (!Array.isArray(extra)) throw ongeldig('extraTendersoorten moet een lijst zijn.');
  extra.forEach((id) => { if (!bekend(id)) throw ongeldig('Onbekende tendersoort: ' + id); });
  Object.entries(antwoorden).forEach(([id, a]) => {
    if (!bundel.gegevenssoorten.some((g) => g.id === id)) throw ongeldig('Onbekende gegevenssoort: ' + id);
    if (!ANTWOORDEN.includes(a)) throw ongeldig('Het antwoord bij ' + id + ' moet ja, nee of weet-ik-niet zijn.');
  });
  const hoofd = eerste !== null && bekend(eerste);
  // Zonder bekende hoofdsoort tellen de extra soorten niet: dan is de soort inkoop gewoon onbekend.
  const ids = hoofd ? [...new Set([eerste, ...extra])] : [];
  const ja = bundel.gegevenssoorten.filter((g) => antwoorden[g.id] === 'ja');
  const onbekend = bundel.gegevenssoorten.filter((g) => antwoorden[g.id] !== 'ja' && antwoorden[g.id] !== 'nee');
  return { soorten: ids.map((id) => ({ id, soort: bundel.soorten[id] })), ja, onbekend };
}

// De soorten samen als één tabelregel voor de verhogingen na de cel: geldt een verhoging voor een van de
// soorten, dan geldt zij voor de opdracht.
function samen(soorten) {
  if (!soorten.length) return null;
  const metMinimum = soorten.filter((s) => s.soort.wettelijk_minimum).sort((a, b) => b.soort.wettelijk_minimum - a.soort.wettelijk_minimum)[0];
  soorten.forEach(({ soort }) => {
    if (soort.wettelijk_minimum && !soort.wettelijk_bron) throw new KernFout('bundel-ongeldig', 'Een wettelijk minimum zonder vindplaats geldt niet: ' + soort.naam);
  });
  return {
    verzwaring: soorten.find((s) => s.soort.verzwaring) || null,
    vervangtijd_band: Math.max(...soorten.map((s) => s.soort.vervangtijd_band)),
    minimum: metMinimum || null,
  };
}

// Eis en streef bij K en D: de cel, de ondergrens en de verhogingen. Elke stap met haar eigen uitkomst.
function seal(matrix, K, D, groep) {
  const stappen = [];
  const stap = (naam, regel, uitkomst, reden, bron, soort) => stappen.push({ stap: naam, regel, uitkomst, reden, bron, soort: soort || null });
  const c = celVan(matrix, K, D);
  let { eis, streef } = c;
  stap('cel', 'CEL-K' + K + '-D' + D, 'eis ' + c.cel, 'De matrix geeft bij K' + K + ' en D' + D + ' niveau ' + c.cel + '.', BRON_MATRIX + ', matrix');
  stap('vloer', 'VLOER', 'eis ' + eis, 'Het niveau is nooit lager dan SEAL-' + matrix.vloer + '.', BRON_MATRIX + ', vloer');
  if (streef > eis) stap('streef', 'STREEF', 'streef ' + streef, 'Bij K4 weegt niveau ' + streef + ' mee bij de gunning.', BRON_MATRIX + ', k4_streefniveau');
  if (groep?.verzwaring) {
    const v = matrix.verzwaring, hoger = Math.min(v.max, eis + v.plus);
    if (hoger > eis) {
      eis = hoger;
      streef = Math.max(streef, eis);
      stap('verzwaring', 'VERZWARING', 'eis ' + eis, v.waarom, BRON_MATRIX + ', verzwaring', groep.verzwaring);
    }
  }
  if (groep?.minimum) {
    const { soort } = groep.minimum, minimum = soort.wettelijk_minimum;
    if (minimum > eis) {
      eis = minimum;
      streef = Math.max(streef, eis);
      stap('wettelijk-minimum', 'WETTELIJK-MINIMUM', 'eis ' + eis, 'Wet of beleid schrijft minstens SEAL-' + minimum + ' voor.', soort.wettelijk_bron, groep.minimum);
    }
  }
  const g = ZEER_GEVOELIG;
  if (D === g.D && K >= g.kVanaf && groep?.vervangtijd_band >= g.bandVanaf && streef < g.streef) {
    streef = g.streef;
    stap('streef', 'STREEF', 'streef ' + streef, matrix.zeer_gevoelig.waarom, BRON_MATRIX + ', zeer_gevoelig');
  }
  return { eis, streef, stappen };
}

// Wat bepaalt de eis (los van onbekende antwoorden)? Eerst wat boven de cel uitkomt, anders de zwaarste as.
function bepalendVan(matrix, K, D, { eis, stappen }) {
  if (stappen.some((s) => s.stap === 'wettelijk-minimum')) return 'wettelijk-minimum';
  if (eis > celVan(matrix, K, D).eis) return 'verzwaring';
  const doorK = celVan(matrix, K, 1).cel === eis, doorD = celVan(matrix, 1, D).cel === eis;
  if (doorK && doorD && eis === matrix.vloer) return 'vloer';
  if (doorK === doorD) return 'beide';
  return doorK ? 'K' : 'D';
}

/**
 * @param {Object} bundel
 * @param {Partial<Invoer>} invoer  Ontbrekende velden tellen als niet ingevuld.
 * @returns {Niveau}  `geldend` is gelijk aan `eis`: wijzigingen horen bij het dossier.
 * @throws {KernFout} 'invoer-ongeldig' bij een onbekende tendersoort, gegevenssoort of antwoord.
 */
function bepaalNiveau(bundel, invoer) {
  const inv = invoer || {}, matrix = bundel.matrix, t = bundel.teksten, namen = t.namen;
  const modus = matrix.onbekend;
  if (modus !== 'per-vraag' && modus !== 'altijd-hoogste') throw new KernFout('bundel-ongeldig', 'Onbekende waarde van matrix.onbekend: ' + modus);
  const { soorten, ja, onbekend } = lees(bundel, inv);
  const dBij = (g) => (modus === 'altijd-hoogste' ? dRegel(matrix, 'D-TWIJFEL') : g.d);
  const klasse = (d) => namen.d[d].toLowerCase() + ' (D' + d + ')';
  const kNaam = (k) => namen.k[k].toLowerCase() + ' (K' + k + ')';
  const soortInvoer = (s) => ({ veld: 'tendersoort', antwoord: s.id, label: s.soort.naam });
  const gegevensInvoer = (g, antwoord) => ({ veld: 'gegevens.' + g.id, antwoord, label: g.naam });
  const SOORT_ONBEKEND = { veld: 'tendersoort', antwoord: 'weet-ik-niet', label: t.velden.tendersoort };
  const stappen = [];

  // K: per soort uit de tabel; de hoogste telt. Zonder bekende soort de hoogste waarde.
  const perSoort = soorten.map((s) => ({ ...s, k: kVan(matrix, s.soort) }));
  const kSoort = perSoort.reduce((hoogste, s) => (!hoogste || s.k.K > hoogste.k.K ? s : hoogste), null);
  const k = kSoort ? kSoort.k : kVan(matrix, null), K = k.K;
  const kInvoer = kSoort ? soortInvoer(kSoort) : SOORT_ONBEKEND;
  k.regels.forEach((r) => {
    const naK = Number(r.uitkomst.slice(1));
    stappen.push({ stap: 'K', regel: r.id, uitkomst: r.uitkomst, reden: r.waarom, bron: BRON_MATRIX + ', regel ' + r.id,
      uitleg: vul(kSoort ? t.stappen.K : t.stappen.K_onbekend, { soort: kSoort?.soort.naam, k: kNaam(naK) }), invoer: [kInvoer] });
  });
  if (perSoort.length > 1) {
    stappen.push({ stap: 'K', regel: 'K-MEERDERE-SOORTEN', uitkomst: 'K' + K, bron: 'ontwerp van dit systeem, kern/ONTWERP.md §9 (besluit 10 december 2026); zoals contracten/regels/selecteer.py',
      reden: 'De opdracht omvat meer soorten inkoop (' + perSoort.map((s) => s.soort.naam + ': K' + s.k.K).join('; ') + '). De hoogste telt.',
      uitleg: vul(t.stappen.K_meerdere, { soort: kSoort.soort.naam, k: kNaam(K) }), invoer: perSoort.map(soortInvoer) });
  }

  // D: de tabel (of D-REST als de soort onbekend is), dan de opgegeven gegevens, dan de onbekende antwoorden.
  const dSoort = soorten.reduce((hoogste, s) => (!hoogste || s.soort.d > hoogste.soort.d ? s : hoogste), null);
  let D = dSoort ? dSoort.soort.d : dRegel(matrix, 'D-REST');
  if (dSoort) {
    stappen.push({ stap: 'D', regel: 'D-SOORT', uitkomst: 'D' + D, bron: BRON_SOORT + ', ' + dSoort.id,
      reden: 'De tabel geeft voor deze soort D' + D + '. ' + dSoort.soort.onderbouwing
        + (soorten.length > 1 ? ' (Hoogste van ' + soorten.map((s) => s.soort.naam + ': D' + s.soort.d).join('; ') + '.)' : ''),
      uitleg: vul(t.stappen.D_soort, { soort: dSoort.soort.naam, d: klasse(D) }), invoer: [soortInvoer(dSoort)] });
  } else {
    stappen.push({ stap: 'D', regel: 'D-REST', uitkomst: 'D' + D, bron: BRON_MATRIX + ', regel D-REST',
      reden: 'De soort is onbekend; D begint op D' + D + ' en gaat alleen omhoog door de gegevens.',
      uitleg: vul(t.stappen.D_rest, { d: klasse(D) }), invoer: [SOORT_ONBEKEND] });
  }
  const dTabel = D;
  const hoogsteJa = Math.max(0, ...ja.map((g) => g.d));
  if (hoogsteJa > D) {
    D = hoogsteJa;
    const dragers = ja.filter((g) => g.d === D);
    stappen.push({ stap: 'D', regel: 'D-GEGEVENS', uitkomst: 'D' + D, bron: BRON_SOORT + ', d_per_gegevenssoort',
      reden: 'Opgegeven gegevens (' + dragers.map((g) => g.naam).join(', ') + ') geven D' + D + '; de hoogste telt en D gaat alleen omhoog.',
      uitleg: vul(t.stappen.D_gegevens, { gegevens: opsomming(dragers.map((g) => '"' + g.naam + '"')), d: klasse(D) }),
      invoer: dragers.map((g) => gegevensInvoer(g, 'ja')) });
  }
  const zonderOnbekend = D;
  const hoogsteOnbekend = Math.max(0, ...onbekend.map(dBij));
  D = Math.max(D, hoogsteOnbekend);
  const dragendOnbekend = D > zonderOnbekend ? onbekend.filter((g) => dBij(g) === D) : [];
  if (onbekend.length) {
    const hoger = D > zonderOnbekend;
    stappen.push({ stap: 'onbekend', regel: 'D-TWIJFEL', uitkomst: 'D' + D, bron: BRON_MATRIX + ', regel D-TWIJFEL',
      reden: 'Bij ' + onbekend.length + ' gegevenssoort(en) is het antwoord "weet ik niet". '
        + (hoger ? 'Wij rekenen voorlopig met de hoogste waarde die zo\'n antwoord nog kan geven: D' + D + '.' : 'Geen daarvan kan hoger uitkomen dan D' + D + '; de uitkomst verandert niet.'),
      uitleg: vul(hoger ? t.stappen.D_onbekend_hoger : t.stappen.D_onbekend_gelijk,
        { vragen: opsomming((hoger ? dragendOnbekend : onbekend).map((g) => '"' + g.naam + '"')), d: klasse(D) }),
      invoer: (hoger ? dragendOnbekend : onbekend).map((g) => gegevensInvoer(g, 'weet-ik-niet')) });
  }

  const groep = samen(soorten);
  const uitkomst = seal(matrix, K, D, groep), { eis, streef } = uitkomst;
  uitkomst.stappen.forEach(({ soort, ...s }) => {
    const sleutel = s.stap === 'streef' ? (s.regel === 'STREEF' && s.bron.endsWith('zeer_gevoelig') ? 'streef_gevoelig' : 'streef') : s.stap;
    stappen.push({ ...s, uitleg: vul(t.stappen[sleutel], { k: kNaam(K), d: klasse(D), eis: s.uitkomst.replace(/\D/g, ''), streef }),
      invoer: soort ? [soortInvoer(soort)] : [] });
  });
  const waarom = bepalendVan(matrix, K, D, uitkomst);
  const zonder = seal(matrix, K, zonderOnbekend, groep);
  const rustOpOnbekend = !soorten.length || zonder.eis < eis || zonder.streef < streef;

  // Welke invoer draagt de uitkomst? De as (of assen) die de eis bepaalt, met de antwoorden die haar zo hoog maken.
  const dDragers = dragendOnbekend.length ? dragendOnbekend.map((g) => ({ ...gegevensInvoer(g, 'weet-ik-niet'), as: 'D' }))
    : [...(dSoort && dTabel === D ? [{ ...soortInvoer(dSoort), as: 'D' }] : []), ...ja.filter((g) => g.d === D).map((g) => ({ ...gegevensInvoer(g, 'ja'), as: 'D' }))];
  const doorK = waarom === 'K' || waarom === 'beide' || (!soorten.length && celVan(matrix, K, 1).cel === eis);
  const doorD = waarom === 'D' || waarom === 'beide' || dragendOnbekend.length > 0;
  const extra = uitkomst.stappen.filter((s) => s.soort && (s.stap === 'verzwaring' || s.stap === 'wettelijk-minimum')).map((s) => ({ ...soortInvoer(s.soort), as: s.stap }));
  const bepaaldDoor = [...extra, ...(doorK ? [{ ...kInvoer, as: 'K' }] : []), ...(doorD ? dDragers : [])];

  // Meldingen. Een onbekend antwoord houdt "definitief" alleen tegen als het het niveau nog kan veranderen.
  const meldingen = [];
  const meld = (code, ernst, veld, tekst, extraVelden) => meldingen.push({ code, ernst, veld, tekst, ...extraVelden });
  if (!soorten.length) meld('tendersoort-onbekend', 'blokkeert', 'tendersoort', t.meldingen.tendersoort_onbekend, { kanVeranderen: { niveau: true, eisen: true } });
  onbekend.forEach((g) => {
    const metJa = seal(matrix, K, Math.max(zonderOnbekend, dBij(g)), groep);
    const draagt = metJa.eis > zonder.eis || metJa.streef > zonder.streef;
    meld('gegevens-onbekend', draagt ? 'blokkeert' : 'let-op', 'gegevens.' + g.id,
      vul(draagt ? t.meldingen.gegevens_onbekend_draagt : t.meldingen.gegevens_onbekend_draagt_niet, { naam: g.naam, klasse: klasse(dBij(g)) }),
      { kanVeranderen: { niveau: draagt, eisen: null } });
  });
  if (ja.some((g) => g.id === 'openbaar') && ja.length > 1) meld('gegevens-tegenstrijdig', 'let-op', 'gegevens.openbaar', t.meldingen.gegevens_tegenstrijdig);
  if (!inv.scope?.leveringsmodel?.length) meld('scope-onbekend', 'let-op', 'scope.leveringsmodel', t.meldingen.scope_onbekend);
  if (inv.scope?.applicaties == null) meld('omvang-onbekend', 'info', 'scope.applicaties', t.meldingen.omvang_onbekend);
  meldingen.push(...stelVoor(bundel, inv.omschrijving).meldingen);

  // Hooguit vier zinnen gewone taal. Wat niet bekend is, wordt niet als feit gebracht.
  const z = t.zinnen;
  const kZin = soorten.length ? z.k[K] : z.soort_onbekend;
  const dZin = dragendOnbekend.length
    ? vul(z.gegevens_onbekend, { vragen: opsomming(dragendOnbekend.map((g) => '"' + g.naam + '"')), d: klasse(D) })
    : z.d[D];
  const waaromZin = z.bepalend[waarom] || null;
  const streefZin = streef > eis ? vul(K === 4 ? z.streef_k4 : z.streef, { eis, streef }) : null;
  const zinnen = [kZin, dZin, waaromZin, streefZin].filter(Boolean);

  return {
    K, D, eis, streef, geldend: eis, stappen, meldingen,
    uitleg: zinnen.slice(0, 4),
    bepalend: rustOpOnbekend ? 'onbekend' : waarom,
    bepaaldDoor,
    voorlopig: rustOpOnbekend,
  };
}
return { bepaalNiveau: bepaalNiveau };
})();
/* ---- kern/bronnen.js ---- */
__m["bronnen.js"] = (function () {
// De bronnen waarin maakMeetbaar zoekt: het corpus omzetten naar Bron[], tekst in zinnen knippen en
// controleren of een citaat letterlijk in een bron staat. Overgenomen uit systeem/src/bronnen.js.
// Zuiver: geen bestanden, netwerk of klok. Concept, opgesteld met hulp van AI; geen juridisch advies.

/** @typedef {import('./typen.js').Bron} Bron */

/** Korter dan dit (na normalisatie) is een citaat geen bewijs. */
const MIN_CITAAT_TEKENS = 25;

const AFBREKING = /(\p{L})[-‐][ \t\r]*\n\s*(?=\p{Ll})/gu;   // "verwer-\nking" aan het regeleinde

/** Vorm om te vergelijken: NFKC, aanhalingstekens recht, afbreking samengevoegd, streepjes en witruimte
 *  als één spatie (pdftotext laat soms streepjes vallen), kleine letters. */
function normaliseer(tekst) {
  return String(tekst ?? '').normalize('NFKC')
    .replace(/[­​-‍⁠﻿]/g, '')
    .replace(/[‘’‚‛′´`]/g, "'")
    .replace(/[“”„‟″«»]/g, '"')
    .replace(AFBREKING, '$1')
    .replace(/[\s‐-―−﹘﹣－--]+/g, ' ')
    .toLowerCase()
    .trim();
}

/** De zinnen van een passage, leesbaar gemaakt (witruimte samengevouwen) maar verder letterlijk. */
function zinnen(tekst) {
  return String(tekst ?? '').replace(/­/g, '').replace(AFBREKING, '$1')
    .split(/(?<=[.!?])\s+(?=[\p{Lu}(•▪])|\n\s*\n/u)
    .map((z) => z.replace(/\s+/g, ' ').trim())
    .filter(Boolean);
}

/**
 * Zet het opgeslagen corpus (systeem/data/corpus.json) om naar Bron[].
 * @param {{bronnen: {id: string, titel: string, soort: string}[], passages: {bronId: string, plaats: string, tekst: string}[]}} corpus
 * @returns {Bron[]}
 */
function bronnenUitCorpus(corpus) {
  const perBron = new Map(corpus.bronnen.map((b) => [b.id, { id: b.id, titel: b.titel, soort: b.soort, passages: [] }]));
  for (const p of corpus.passages) perBron.get(p.bronId)?.passages.push({ plaats: p.plaats ?? '', tekst: p.tekst });
  return [...perBron.values()];
}

/**
 * Staat het citaat letterlijk in één passage van de bron (na normalisatie)?
 * @param {Bron} bron
 * @param {string} citaat
 * @returns {{plaats: string, tekst: string}|null}  De passage, of null; ook null bij een te kort citaat.
 */
function vindCitaat(bron, citaat) {
  const gezocht = normaliseer(citaat);
  if (gezocht.length < MIN_CITAAT_TEKENS) return null;
  return bron.passages.find((p) => normaliseer(p.tekst).includes(gezocht)) ?? null;
}
return { MIN_CITAAT_TEKENS: MIN_CITAAT_TEKENS, normaliseer: normaliseer, zinnen: zinnen, bronnenUitCorpus: bronnenUitCorpus, vindCitaat: vindCitaat };
})();
/* ---- kern/meetregels.js ---- */
__m["meetregels.js"] = (function () {
// Welke open plek welke grootheid is, en hoe een waarde in een zin wordt herkend. Overgenomen uit
// systeem/src/meetregels.js en getallen.js. Alles hier is een regel van ons, geen bron.
// Herkenning gebeurt op het label en de tekst rond de plek, nooit op het eis-id: de bibliotheek wordt
// opnieuw gegenereerd en ids kunnen veranderen.
// Zuiver: geen bestanden, netwerk of klok. Concept, opgesteld met hulp van AI; geen juridisch advies.

const { normaliseer } = __m["bronnen.js"];

// ------------------------------------------------------------------------------------- getallen en eenheden

const GETALWOORDEN = {
  nul: 0, één: 1, eén: 1, twee: 2, drie: 3, vier: 4, vijf: 5, zes: 6, zeven: 7, acht: 8, negen: 9, tien: 10,
  elf: 11, twaalf: 12, dertien: 13, veertien: 14, vijftien: 15, zestien: 16, zeventien: 17, achttien: 18, negentien: 19,
  twintig: 20, dertig: 30, veertig: 40, vijftig: 50, zestig: 60, zeventig: 70, tachtig: 80, negentig: 90, honderd: 100,
};
const SAMENGESTELD = /^(een|twee|drie|vier|vijf|zes|zeven|acht|negen)(?:en|ën)(twintig|dertig|veertig|vijftig|zestig|zeventig|tachtig|negentig)$/;
const EENHEID_VORMEN = [
  [/^(uur|uren)$/, 'uur'], [/^(minuut|minuten)$/, 'minuut'], [/^(werkdag|werkdagen)$/, 'werkdag'],
  [/^(dag|dagen|kalenderdag|kalenderdagen)$/, 'dag'], [/^(week|weken)$/, 'week'], [/^(maand|maanden)$/, 'maand'],
  [/^(jaar|jaren)$/, 'jaar'], [/^(keer|maal)$/, 'keer'],
];
const DUUR_EENHEDEN = ['uur', 'minuut', 'werkdag', 'dag', 'week', 'maand', 'jaar'];
const FREQUENTIES = [
  [/\b(dagelijks|elke dag|iedere dag)\b/g, 'per dag'], [/\b(wekelijks|elke week|iedere week)\b/g, 'per week'],
  [/\b(maandelijks|elke maand|iedere maand)\b/g, 'per maand'],
  [/\b(driemaandelijks|elk kwartaal|ieder kwartaal)\b/g, 'per kwartaal'], [/\b(jaarlijks|elk jaar|ieder jaar)\b/g, 'per jaar'],
];

function woordNaarGetal(woord) {
  if (Object.hasOwn(GETALWOORDEN, woord)) return GETALWOORDEN[woord];
  const m = SAMENGESTELD.exec(woord);
  return m ? GETALWOORDEN[m[2]] + (m[1] === 'een' ? 1 : GETALWOORDEN[m[1]]) : null;
}

/** Vaste vorm: getalwoorden als cijfers, "procent" als %, eenheden enkelvoud, tijden als 08:00, "vier (4)" als "4". */
function normaliseerWaarde(tekst) {
  let t = normaliseer(tekst).replace(/\p{L}+/gu, (w) => woordNaarGetal(w) ?? w);
  // "een" is alleen een getal vlak voor een eenheid ("binnen een werkdag")
  t = t.replace(/(^|[^\p{L}\p{N}])een (?=(uur|minuut|dag|werkdag|week|maand|jaar|keer)(?![\p{L}]))/gu, '$11 ');
  const tijd = (_, h, m) => `${h.padStart(2, '0')}:${m}`;
  // het begin van een reeks als "09.00 tot 17.00 uur" of "09.00-17.00 uur" (het streepje is al een spatie)
  t = t.replace(/(?<![\d.:,])(\d{1,2})[.:](\d{2})(?=(?: uur)?(?: tot| en)? \d{1,2}[.:]\d{2} ?uur)/g, tijd);
  t = t.replace(/(?<![\d.:,])(\d{1,2})[.:](\d{2}) ?uur(?![\p{L}])/gu, tijd);
  t = t.replace(/(?<![\d.:,])(\d{1,2}):(\d{2})(?!\d)/g, tijd);
  t = t.replace(/(\d),(\d)/g, '$1.$2');
  t = t.replace(/(\d+(?:\.\d+)?) ?\( ?(\d+(?:\.\d+)?) ?\)/g, (heel, a, b) => (Number(a) === Number(b) ? a : heel));
  t = t.replace(/(\d) ?(%|procent|percent)(?![\p{L}])/gu, '$1%');
  for (const [re, vorm] of FREQUENTIES) t = t.replace(re, vorm);
  t = t.replace(/(\d) (\p{L}+)/gu, (heel, d, w) => {
    const v = EENHEID_VORMEN.find(([re]) => re.test(w));
    return v ? `${d} ${v[1]}` : heel;
  });
  return t.replace(/\s+/g, ' ').trim();
}

const HOEVEELHEID = /(?<![\d.:])(\d{2}:\d{2})(?!\d)|(?<![\d.:])(\d+(?:\.\d+)?)(?:(%)|\s(uur|minuut|werkdag|dag|week|maand|jaar|keer)(?![\p{L}]))?(?!\d|\.\d|:\d)/gu;

/** De hoeveelheden in een al genormaliseerde tekst: {getal, eenheid, op} of {tijd, op}. */
function hoeveelhedenIn(t) {
  return [...t.matchAll(HOEVEELHEID)].map((m) => (m[1]
    ? { tijd: m[1], op: m.index }
    : { getal: Number(m[2]), eenheid: m[3] || m[4] || null, op: m.index }));
}

/** Staat elke hoeveelheid uit de waarde ook in de tekst? "4 uur" telt niet in "24 uur". Een waarde zonder
 *  getal moet als heel woord of woordgroep in de tekst staan. */
function waardeInTekst(waarde, tekst) {
  const w = hoeveelhedenIn(normaliseerWaarde(waarde));
  const t = normaliseerWaarde(tekst);
  if (!w.length) return ` ${t.replace(/[^\p{L}\p{N}%]+/gu, ' ')} `.includes(` ${normaliseerWaarde(waarde)} `);
  const inTekst = hoeveelhedenIn(t);
  return w.every((x) => inTekst.some((y) => (x.tijd || y.tijd ? x.tijd === y.tijd
    : x.getal === y.getal && (x.eenheid === null || x.eenheid === y.eenheid))));
}

const EENHEID_WOORD = { uur: ['uur', 'uur'], minuut: ['minuut', 'minuten'], werkdag: ['werkdag', 'werkdagen'], dag: ['dag', 'dagen'], week: ['week', 'weken'], maand: ['maand', 'maanden'], jaar: ['jaar', 'jaar'], keer: ['keer', 'keer'] };
const nlGetal = (n) => String(n).replace('.', ',');
function hoeveelheidTekst({ getal, eenheid }) {
  if (eenheid === '%') return `${nlGetal(getal)}%`;
  const w = EENHEID_WOORD[eenheid];
  return w ? `${nlGetal(getal)} ${w[getal === 1 ? 0 : 1]}` : nlGetal(getal);
}

// ------------------------------------------------------------------------------------- de plek

const MARKER = /\[INVULLEN:\s*([^\]]*)\]/g;
const schoon = (s) => s.replace(MARKER, '[…]').replace(/\s+/g, ' ').toLowerCase();

// De context van één marker in een lid. `label` is het label zonder standaardwaarde (", voorstel 6"):
// die standaardwaarde is geen bron en wordt nooit een voorstel.
function contextVan(lid, marker) {
  const voor = schoon(lid.slice(0, marker.index));
  const na = schoon(lid.slice(marker.index + marker[0].length));
  return { label: marker[1].trim().toLowerCase().replace(/,\s*voorstel\b.*$/, ''), voor, na, direktVoor: voor.slice(-60), direktNa: na.slice(0, 60) };
}

// ------------------------------------------------------------------------------------- regels

// Plekken die nooit uit bronnen komen: een feit van de aanbesteding, een keuze van de inkoper, het niveau
// van het dossier of iets dat de inschrijver invult. Deze regels gaan voor op de meetregels.
const NIET_UIT_BRONNEN = [
  (p) => /\b(door|van) leverancier\b|\binschrijver\b/.test(p.label),
  (p) => /\b(gibit|arbit|arvodi)\b|algemene voorwaarden/.test(p.label),
  (p) => /verwerkersovereenkomst/.test(p.label) || (/\bvng\b|rijksmodel/.test(p.label) && /verwerkersovereenkomst[^.]*\bmodel\s*$/.test(p.voor)),
  (p) => /ingangsdatum/.test(p.label) || (/^datum$/.test(p.label) && /\bgaat in op\s*$/.test(p.direktVoor)),
  (p) => /aantal jaren|looptijd/.test(p.label) && /\bduurt\b/.test(p.direktVoor),
  (p) => /^aantal$/.test(p.label) && /^\s*keer verleng/.test(p.direktNa),
  (p) => /maanden/.test(p.label) && /verlengen met\s*$/.test(p.direktVoor),
  (p) => /arrondissement/.test(p.label) || /rechtbank\s*$/.test(p.direktVoor),
  (p) => /moment en wijze|facturer/.test(p.label) || /factureert\s*$/.test(p.direktVoor),
  (p) => /afwijking/.test(p.label) && /aansprakelijk/.test(p.voor),
  (p) => /niveau/.test(p.label),
  (p) => /percentage/.test(p.label) && /gewicht|punten/.test(`${p.direktVoor} ${p.direktNa}`),
  (p) => /^aantal$/.test(p.label) && /^\s*aanbieders/.test(p.direktNa),
  (p) => /bedrag/.test(p.label) && /boete/.test(p.voor),
  (p) => /percentage|procent/.test(p.label) && /\bboete\b[^.]*$/.test(p.voor),
  (p) => /omvang/.test(p.label) && /proefmigratie/.test(p.voor),
];

const VNG = 'vng-handreiking-cloud-2026';

// Per grootheid: herkenning van de plek, de eenheid, de bronnen waarin wordt gezocht (`bronIds`; documenten
// van de inkoper en eerdere aanbestedingen mogen altijd mee), de kernwoorden die een zin moet bevatten, en
// wat een zin, waarde of bron ongeschikt maakt: `vereist` moet ook in de zin staan, `niet` juist niet,
// `anders` zijn woorden van een andere grootheid (staat de waarde daar dichter bij, dan is ze daarvan), en
// `uitgesloten` bronnen worden niet gelezen.
// `eenheid`: '%' | 'uur' | 'duur' | 'tijd' | 'frequentie' | 'tekst' | 'jaar' | 'maand' | 'dag'
const MEETREGELS = [
  { id: 'beschikbaarheid', naam: 'Beschikbaarheid per maand', eenheid: '%', bereik: [90, 100],
    herken: (p) => /percentage/.test(p.label) && /beschikbaarheid(?: van)?(?: ten minste)?:?\s*$/.test(p.direktVoor),
    bronIds: [VNG, 'bio2-2026', 'gibit-2025', 'eu-csf-guidance'], kernwoorden: /beschikbaar|uptime/g },
  { id: 'hersteltijd', naam: 'Hersteltijd na een verstoring', eenheid: 'uur',
    herken: (p) => /\b(uur|uren)\b/.test(p.label) && (/hersteltijd(?: van)?:?\s*$/.test(p.direktVoor) || /^\s*hervatten/.test(p.direktNa)),
    bronIds: [VNG, 'bio2-2026', 'gibit-2025'], kernwoorden: /hersteltijd|herstel|gecontinueerd|hervat|uitwijk/g,
    anders: /dataverlies|gegevensverlies|verlies van gegevens|herstelpunt|\brpo\b/g },
  { id: 'herstelpunt', naam: 'Herstelpunt: maximaal gegevensverlies', eenheid: 'duur',
    herken: (p) => /(herstelpunt(?: van)?|gegevensverlies(?: van)?(?: ten hoogste)?):?\s*$/.test(p.direktVoor),
    bronIds: [VNG, 'bio2-2026', 'gibit-2025'], kernwoorden: /verlies van gegevens|gegevensverlies|dataverlies|herstelpunt|\brpo\b/g,
    anders: /hersteltijd|\brto\b/g },
  { id: 'meldtermijn-incident', naam: 'Meldtermijn beveiligingsincident door de leverancier', eenheid: 'uur',
    herken: (p) => (/^\s*uur (?:na ontdekking|nadat)/.test(p.direktNa) && /incident/.test(p.voor))
      || (/^\s*uur\b/.test(p.direktNa) && /\bmeldt\b[^.]*incident[^.]*\bbinnen\s*$/.test(p.voor)),
    bronIds: [VNG, 'bio2-2026', 'gibit-2025'], kernwoorden: /incident|inbreuk/g,
    // docs/controles/werking-systeem.md, bevinding 6: 72 uur is de termijn van de gemeente zelf, niet van haar leverancier.
    niet: /toezichthoudende autoriteit|toezichthouder|autoriteit persoonsgegevens|verwerkingsverantwoordelijke meldt/,
    uitgesloten: { avg: 'AVG art. 33 is de termijn van de verwerkingsverantwoordelijke richting de toezichthouder, niet de meldtermijn van de leverancier.' } },
  { id: 'helpdesktijden', naam: 'Bereikbaarheid helpdesk', eenheid: 'tijd',
    herken: (p) => /tijden/.test(p.label) && /helpdesk/.test(p.voor),
    bronIds: [VNG, 'gibit-2025'], kernwoorden: /helpdesk|servicedesk/g },
  // Een tekstwaarde kan niet zonder taalmodel uit een zin worden gehaald: de plek blijft open.
  { id: 'storingsdienst', naam: 'Bereikbaarheid storingsdienst', eenheid: 'tekst',
    herken: (p) => /storingsdienst:?\s*$/.test(p.direktVoor),
    bronIds: [VNG, 'gibit-2025'], kernwoorden: /storingsdienst|noodnummer/g },
  { id: 'rapportagefrequentie', naam: 'Frequentie van de servicerapportage', eenheid: 'frequentie',
    herken: (p) => /frequentie/.test(p.label) || /rapportage:?\s*$/.test(p.direktVoor),
    bronIds: [VNG, 'gibit-2025', 'bio2-2026'], kernwoorden: /rapportage|rapporteert|rapport\b/g,
    // Alleen rapportage door de leverancier, niet de interne verantwoording van de organisatie zelf.
    vereist: /leverancier|service level/ },
  { id: 'geheimhoudingsduur', naam: 'Duur van de geheimhouding na het einde', eenheid: 'jaar',
    herken: (p) => /^\s*jaar na (het )?einde/.test(p.direktNa) && /geheim/.test(p.voor),
    bronIds: ['gibit-2025', 'arvodi-2025', VNG], kernwoorden: /geheim/g,
    // "blijft ook na twee jaar gelden" zegt juist dat de plicht dan niet eindigt: geen duur.
    niet: /\book na\b/ },
  { id: 'meldtermijn-zeggenschap', naam: 'Meldtermijn wijziging van zeggenschap', eenheid: 'maand',
    herken: (p) => /^\s*maanden (?:vooraf|voor de wijziging)/.test(p.direktNa) && /zeggenschap/.test(p.voor),
    bronIds: [VNG, 'gibit-2025', 'rijk-cloudbeleid-2026'], kernwoorden: /zeggenschap|overname/g },
  { id: 'overdrachtstermijn', naam: 'Termijn voor overdracht van gegevens na het einde', eenheid: 'duur',
    herken: (p) => /termijn/.test(p.label) && /draagt\b.*\bgegevens\b.*\bbinnen\s*$/.test(p.voor),
    bronIds: ['data-act', 'gibit-2025', VNG], kernwoorden: /overdracht|overdragen|overstappen|verplichte overgangsperiode|retourneert|teruggeleverd/g,
    vereist: /data|gegevens/, niet: /technisch niet haalbaar/ },
  { id: 'vernietigingstermijn', naam: 'Termijn voor vernietiging van gegevens', eenheid: 'duur',
    herken: (p) => /termijn/.test(p.label) && /vernietig/.test(p.voor),
    bronIds: ['avg', 'gibit-2025', VNG, 'bio2-2026'], kernwoorden: /vernietig|verwijder|wissen|gewist/g,
    // De wachttijd tussen twee waarschuwingen is geen termijn voor de vernietiging zelf.
    niet: /tussenpozen/ },
  { id: 'exporttermijn', naam: 'Termijn voor levering van gegevens op verzoek', eenheid: 'duur',
    herken: (p) => /termijn/.test(p.label) && /^\s*na verzoek/.test(p.direktNa),
    bronIds: ['gibit-2025', VNG], kernwoorden: /export|overstappen|overstapproces|overdragen|opvragen/g,
    vereist: /data|gegevens/,
    // Zelfde bevinding: de dertig dagen van de Data Act gaan over overstappen, niet over een export op verzoek.
    uitgesloten: { 'data-act': 'De termijnen uit de Dataverordening gaan over overstappen naar een andere aanbieder, niet over een export op verzoek.' } },
  { id: 'hersteltermijn-toegankelijkheid', naam: 'Hersteltermijn toegankelijkheidsgebreken', eenheid: 'dag',
    herken: (p) => /^\s*dagen/.test(p.direktNa) && /toegankelijk|gebreken/.test(p.voor),
    bronIds: [VNG, 'gibit-2025'], kernwoorden: /toegankelijkheid/g },
  { id: 'overgangsperiode-sanctie', naam: 'Overgangsperiode bij sancties of blokkades', eenheid: 'maand',
    herken: (p) => (/^\s*maanden/.test(p.direktNa) && /overgangsperiode/.test(p.voor))
      || (/^\s*maanden werken\b/.test(p.direktNa) && /\bblijft de dienst\b[^.]*$/.test(p.voor) && /sanctie|blokkade/.test(`${p.voor} ${p.na}`)),
    bronIds: [VNG, 'rijk-cloudbeleid-2026'], kernwoorden: /overgangsperiode|overgangstermijn/g,
    vereist: /sanctie|blokkade|beëindig|dienstverlening/,
    // Zelfde bevinding: de zeven maanden van de Data Act zijn een maximum voor een gewone overstap.
    uitgesloten: { 'data-act': 'De overstapperiode uit de Dataverordening is een maximum bij een gewone overstap, niet het minimum bij sancties.' } },
];

const meetregel = (id) => MEETREGELS.find((m) => m.id === id);

const regelBij = (ctx) => (NIET_UIT_BRONNEN.some((t) => t(ctx)) ? undefined : MEETREGELS.find((m) => m.herken(ctx)));

// Alle markers van een lid, en welke daarvan bij deze plek kunnen horen. Met een plek-id ('<eisId>#<n>',
// genummerd in tekstvolgorde) is dat er precies één, mits het label klopt (anders geen: de nummering is dan
// niet de onze); zonder id alle markers met hetzelfde label.
function markersVan(eis, plek) {
  const lid = String(eis.tekst[plek.lid] ?? '');
  const alle = [...lid.matchAll(MARKER)];
  const nr = Number(/#(\d+)$/.exec(plek.id ?? '')?.[1]);
  const eerder = eis.tekst.slice(0, plek.lid).reduce((n, t) => n + [...String(t).matchAll(MARKER)].length, 0);
  const een = alle[nr - eerder - 1];
  const zelfde = (m) => m[1].trim() === plek.label;
  return { lid, markers: Number.isInteger(nr) ? [een].filter((m) => m && zelfde(m)) : alle.filter(zelfde) };
}

/**
 * Het id van de meetregel die bij een open plek hoort, of null als geen meetregel de plek kent.
 * @param {{tekst: string[]}} eis  De eis (uit het dossier of de bibliotheek).
 * @param {{id?: string, lid: number, label: string}} plek  Zonder id geeft de functie alleen een grootheid
 *   als alle plekken met dit label in het lid dezelfde zijn.
 * @returns {string|null}
 */
function grootheidVan(eis, plek) {
  const { lid, markers } = markersVan(eis, plek);
  const gevonden = new Set(markers.map((m) => regelBij(contextVan(lid, m))?.id ?? null));
  return gevonden.size === 1 ? [...gevonden][0] : null;
}

// ------------------------------------------------------------------------------------- wat past in de plek

const EENHEID_NA_PLEK = [
  [/^\s*(uur|uren)\b/, 'uur'], [/^\s*(minuut|minuten)\b/, 'minuut'], [/^\s*(werkdag|werkdagen)\b/, 'werkdag'],
  [/^\s*(dag|dagen)\b/, 'dag'], [/^\s*(week|weken)\b/, 'week'], [/^\s*(maand|maanden)\b/, 'maand'], [/^\s*(jaar|jaren)\b/, 'jaar'],
];
const EENHEID_IN_LABEL = [
  [/\bpercentage\b/, '%'], [/\b(uur|uren)\b/, 'uur'], [/\bminuten\b/, 'minuut'], [/\btijden\b/, 'tijd'],
  [/\bdagen\b/, 'dag'], [/\bmaanden\b/, 'maand'], [/\bjaren\b/, 'jaar'], [/\bfrequentie\b/, 'frequentie'],
];

/**
 * Welke vorm de waarde in deze plek krijgt. `alleenGetal`: de eenheid staat al achter de plek
 * ("[INVULLEN: aantal] uur"), dus komt alleen het getal in de tekst. `eenheden`: wat mag.
 */
function plekVorm(eis, plek) {
  const { lid, markers } = markersVan(eis, plek);
  const ctx = contextVan(lid, markers[0]);
  const na = EENHEID_NA_PLEK.find(([re]) => re.test(ctx.direktNa));
  if (na) return { alleenGetal: true, eenheden: [na[1]] };
  const inLabel = EENHEID_IN_LABEL.find(([re]) => re.test(ctx.label));
  const eenheid = inLabel ? inLabel[1] : meetregel(plek.grootheid).eenheid;
  return { alleenGetal: false, eenheden: eenheid === 'duur' ? DUUR_EENHEDEN : [eenheid] };
}

/**
 * De waarden die een zin voor een grootheid noemt, in de vorm die in de plek past. De zin moet een
 * kernwoord bevatten en de waarde moet er dichtbij staan; omrekenen doet het systeem niet.
 * @returns {{waarde: string, afstand: number}[]}  Dichtstbijzijnde bij een kernwoord eerst.
 */
function waardenIn(grootheid, vorm, zin) {
  const regel = meetregel(grootheid);
  const t = normaliseerWaarde(zin);
  const woorden = [...t.matchAll(regel.kernwoorden)].map((m) => m.index);
  if (!woorden.length || regel.vereist?.test(t) === false || regel.niet?.test(t) || vorm.eenheden.includes('tekst')) return [];
  const anders = regel.anders ? [...t.matchAll(regel.anders)].map((m) => m.index) : [];
  const dichtst = (plaatsen, op) => Math.min(...plaatsen.map((w) => Math.abs(w - op)));
  const afstand = (op) => (dichtst(anders, op) < dichtst(woorden, op) ? Infinity : dichtst(woorden, op));
  const alle = hoeveelhedenIn(t);
  let uit = [];
  if (vorm.eenheden.includes('tijd')) {
    const [van, tot] = alle.filter((h) => h.tijd);
    if (tot) uit = [{ waarde: `${van.tijd} tot ${tot.tijd}`, afstand: afstand(van.op) }];
  } else if (vorm.eenheden.includes('frequentie')) {
    uit = [...t.matchAll(/\bper (dag|week|maand|kwartaal|jaar)\b/g)].map((m) => ({ waarde: m[0], afstand: afstand(m.index) }));
  } else {
    const [laag, hoog] = regel.bereik ?? [0, Infinity];
    uit = alle.filter((h) => vorm.eenheden.includes(h.eenheid) && h.getal > laag && h.getal <= hoog)
      .map((h) => ({ waarde: vorm.alleenGetal ? nlGetal(h.getal) : hoeveelheidTekst(h), afstand: afstand(h.op) }));
  }
  return uit.filter((x) => x.afstand <= 120).sort((a, b) => a.afstand - b.afstand);
}
return { normaliseerWaarde: normaliseerWaarde, waardeInTekst: waardeInTekst, MEETREGELS: MEETREGELS, grootheidVan: grootheidVan, plekVorm: plekVorm, waardenIn: waardenIn };
})();
/* ---- kern/eisen.js ---- */
__m["eisen.js"] = (function () {
// De selectie van eisen: zelfde regels en volgorde als contracten/regels/selecteer.py, op bundel.eisen en
// bundel.selectie. Elke eis van de bibliotheek komt terug, gekozen of afgevallen, met regel en reden.
// Daarna de laag van het Kantoor: rechtmatigheid, vervangen teksten, vervallen en toegevoegde eisen.
// Concept, opgesteld met hulp van AI; geen juridisch advies.

const { KernFout } = __m["fout.js"];
const { grootheidVan } = __m["meetregels.js"];

/** @typedef {import('./typen.js').Invoer} Invoer */
/** @typedef {import('./typen.js').Eis} Eis */
/** @typedef {import('./typen.js').Bibliotheekstand} Bibliotheekstand */

const ANTWOORDEN = ['ja', 'nee', 'weet-ik-niet'];
const PLEK = /\[INVULLEN:\s*([^\]]*)\]/g;
const heeftTekst = (x) => !!String(x ?? '').trim();
const raakt = (set, lijst) => (lijst || []).some((x) => set.has(x));
const gesorteerd = (set) => [...set].sort().join(', ');
const vul = (tekst, w) => String(tekst).replace(/\{(\w+)\}/g, (m, k) => (k in w ? w[k] : m));

// ------------------------------------------------------------------------------------- de selectieregels

// R-KERN: eis-id → reden (lijst, hoofdstuk of trefwoord in het id, min de uitzonderingen).
function kernEisen(bundel) {
  const { eisen, uitzonderingen = {}, hoofdstukken = {}, id_trefwoorden: trefwoorden = {} } = bundel.selectie.kern;
  const kern = new Map();
  bundel.eisen.forEach(({ id, hoofdstuk }) => {
    if (Object.hasOwn(eisen, id)) kern.set(id, eisen[id]);
    else if (Object.hasOwn(uitzonderingen, id)) return;
    else if (Object.hasOwn(hoofdstukken, hoofdstuk)) kern.set(id, hoofdstukken[hoofdstuk]);
    else {
      const woord = Object.keys(trefwoorden).find((w) => id.includes(w));
      if (woord !== undefined) kern.set(id, trefwoorden[woord]);
    }
  });
  return kern;
}

// eis-id → de scope- of omvanggroep waarin de eis zit.
const perEis = (groepen) => new Map(groepen.flatMap((g) => g.eisen.map((id) => [id, g])));

function redenNiveau(e, niveau) {
  const laag = Math.min(...e.niveaus), hoog = Math.max(...e.niveaus);
  if (niveau < laag) return `Geldt pas vanaf SEAL-${laag}: ${e.afvalreden_niveau}`;
  if (niveau > hoog) return `Op SEAL-${niveau} vervangen door een strengere variant van deze eis (geldt t/m SEAL-${hoog}).`;
  return e.afvalreden_niveau;
}

// Vorm in de aanbesteding. Een geschiktheidseis die de markt kan beperken is op SEAL-3/4 alleen een knock-out met motivering.
function vormVan(e, niveau) {
  if (e.vorm === 'geschiktheid' && e.letop === 'kan-markt-beperken' && niveau >= 3 && !e.motivering_knockout) {
    return { vorm: 'pve', opmerking: 'Geen knock-out: geschiktheidseis die de markt kan beperken heeft op SEAL-3/4 een motiveringszin nodig; opgenomen als programma-van-eisen-eis.' };
  }
  return { vorm: e.vorm, opmerking: e.motivering_knockout || '' };
}

/**
 * De selectie zelf, met dezelfde mogelijkheden als selecteer.py (meerdere tendersoorten).
 * @param {Object} bundel
 * @param {Object} vraag
 * @param {number} vraag.niveau
 * @param {string[]} vraag.tendersoorten
 * @param {string[]} vraag.scopes         Leeg is onbekend: dan valt niets af op scope.
 * @param {number|null} vraag.applicaties  null is onbekend: dan valt niets af op omvang.
 * @param {string[]} vraag.datasoorten
 * @param {Object<string, {antwoord: string, onderbouwing?: string}>} vraag.voorwaarden
 * @param {boolean} vraag.geenToegang     Onderbouwd vastgelegd dat de leverancier geen toegang heeft.
 * @returns {{eis: Object, status: 'gekozen'|'afgevallen', regel: string, reden: string, vorm: string, openVraag: string|null}[]}
 */
function selecteer(bundel, vraag) {
  const sel = bundel.selectie, { niveau } = vraag;
  const tenders = new Set(vraag.tendersoorten), scopes = new Set(vraag.scopes);
  scopes.forEach((s) => { if (!Object.hasOwn(sel.scopes, s)) throw new KernFout('invoer-ongeldig', 'Onbekend leveringsmodel: ' + s); });
  // R-DATASOORT-STANDAARD: gebruik door personen, logs en telemetrie zijn persoonsgegevens, ook als "openbaar" is gekozen.
  // De invoer kent geen onderbouwde uitzondering daarop.
  const ds = new Set([...vraag.datasoorten, 'persoonsgegevens']);
  [...ds].forEach((x) => (sel.datasoorten_impliceert?.[x] || []).forEach((y) => ds.add(y)));
  const kern = kernEisen(bundel), scopeGroep = perEis(sel.scope_groepen), omvangGroep = perEis(sel.omvang_groepen);
  const klassen = sel.omvang_klassen, n = vraag.applicaties;
  const klasse = n ? Object.keys(klassen).filter((k) => n >= klassen[k].vanaf_applicaties)
    .sort((a, b) => klassen[b].vanaf_applicaties - klassen[a].vanaf_applicaties)[0] : null;
  const gevoelig = raakt(ds, sel.omvang_nooit_bij_datasoorten);

  // De regels voor een eis die niet kern en niet wettelijk-altijd is: { regel, reden } als hij afvalt, anders { openVraag }.
  function toets(e) {
    let openVraag = null;
    const g = scopeGroep.get(e.id);
    if (g && scopes.size && !raakt(scopes, g.geldtVoor)) {
      if (!g.vereist_toegang_bevestiging || vraag.geenToegang) return { regel: 'R-SCOPE', reden: vul(g.reden, { scope: gesorteerd(scopes) }) };
      openVraag = 'scope-toegang';   // R-SCOPE-FEITELIJK: de eis blijft staan tot toegang aantoonbaar nee is
    }
    const og = omvangGroep.get(e.id);
    if (og && klasse && !gevoelig && klassen[klasse].vanaf_applicaties < klassen[og.minimaal].vanaf_applicaties) {
      return { regel: 'R-OMVANG', reden: vul(og.reden, { applicaties: n, klasse }) };
    }
    if (e.datasoorten?.length && !raakt(ds, e.datasoorten)) {
      return { regel: 'R-DATASOORT', reden: `Vervalt: de scope bevat geen ${e.datasoorten.join(' of ')} (datasoort van deze scope: ${gesorteerd(ds)}).` };
    }
    const { voorwaarde: c, voorwaardetekst } = e.wettelijk;
    const vervalt = (waarom) => ({ regel: 'R-VOORWAARDE', reden: `Vervalt: voorwaarde "${c}" ${waarom}. ${voorwaardetekst}` });
    if (!c) return { openVraag };
    if (Object.hasOwn(sel.voorwaarden_afgeleid, c)) return raakt(ds, sel.voorwaarden_afgeleid[c]) ? { openVraag } : vervalt('geldt niet');
    const antwoord = vraag.voorwaarden[c];
    if (antwoord?.antwoord === 'ja') return { openVraag };
    if (antwoord?.antwoord === 'nee' && heeftTekst(antwoord.onderbouwing)) return vervalt('is beantwoord met nee');
    return { openVraag: openVraag || c };   // niet beantwoord, of nee zonder onderbouwing: de eis blijft staan
  }

  return bundel.eisen.map((e) => {
    const af = (regel, reden) => ({ eis: e, status: 'afgevallen', regel, reden, vorm: e.vorm, openVraag: null });
    if (!e.niveaus.includes(niveau)) return af('R-NIVEAU', redenNiveau(e, niveau));
    if (!kern.has(e.id) && e.tendersoorten?.length && !raakt(tenders, e.tendersoorten)) return af('R-TENDER', e.afvalreden_tender);
    const uitkomst = kern.has(e.id) || e.wettelijk.altijd ? { openVraag: null } : toets(e);
    if (uitkomst.regel) return af(uitkomst.regel, uitkomst.reden);
    const { vorm, opmerking } = vormVan(e, niveau);
    const regel = kern.has(e.id) ? 'R-KERN' : e.wettelijk.altijd ? 'R-WETTELIJK' : 'R-GEKOZEN';
    const reden = [kern.get(e.id), e.reden || 'Geldt op dit niveau en voor deze scope.', opmerking].filter(Boolean).join(' ');
    return { eis: e, status: 'gekozen', regel, reden, vorm, openVraag: uitkomst.openVraag };
  });
}

// ------------------------------------------------------------------------------------- de eis in een dossier

/**
 * De open plekken in de leden van een eis, genummerd in tekstvolgorde. `grootheid` is de meetregel die de
 * plek kent (meetregels.js), of null: dan blijft de plek eerlijk open.
 * @param {string} eisId
 * @param {string[]} leden
 */
function plekkenVan(eisId, leden) {
  const uit = [];
  leden.forEach((tekst, lid) => {
    for (const m of String(tekst).matchAll(PLEK)) {
      const id = eisId + '#' + (uit.length + 1), label = m[1].trim();
      uit.push({ id, lid, label, grootheid: grootheidVan({ tekst: leden }, { id, lid, label }),
        status: 'open', waarde: null, citaat: null, bron: null, zekerheid: null, alternatieven: [], oordeel: null });
    }
  });
  return uit;
}

// Vult {{opdrachtgever}}, {{aankoop}}, {{niveau}}, {{niveaunaam}} en {{gegevens}} in.
function invuller(bundel, invoer, niveau) {
  const gegevens = bundel.gegevenssoorten.filter((g) => invoer.gegevens?.[g.id] !== 'nee').map((g) => g.naam.toLowerCase());
  const w = {
    opdrachtgever: String(invoer.organisatie ?? '').trim() || 'Opdrachtgever',
    aankoop: String(invoer.naam ?? '').trim() || 'de opdracht',
    niveau: 'SEAL-' + niveau, niveaunaam: bundel.teksten.namen.seal[niveau],
    gegevens: gegevens.join(', ') || 'de gegevens van de opdrachtgever',
  };
  return (tekst) => String(tekst).replace(/\{\{\s*(\w+)\s*\}\}/g, (m, k) => (Object.hasOwn(w, k) ? w[k] : m));
}

function rechtmatigheidVan(stand) {
  if (stand?.status === 'rechtmatig') return { status: 'rechtmatig', zaakId: stand.zaakId, sinds: stand.sinds, toelichting: 'Het Kantoor heeft deze eis rechtmatig verklaard.' };
  if (stand?.status === 'afgewezen') return { status: 'afgewezen', zaakId: stand.zaakId, sinds: stand.sinds, toelichting: 'Het Kantoor heeft deze eis afgewezen.' };
  return { status: 'niet-beoordeeld', zaakId: null, sinds: null, toelichting: 'Het Kantoor heeft deze eis nog niet beoordeeld.' };
}

// Leest de scope en de voorwaarden uit de invoer tot een vraag voor `selecteer`.
function vraagVan(bundel, invoer, niveau) {
  const scope = invoer.scope || {}, antwoorden = invoer.gegevens || {};
  const soort = invoer.tendersoort ?? null, extra = invoer.extraTendersoorten || [];
  [soort, ...extra].forEach((id) => {
    if (id !== null && id !== 'weet-ik-niet' && !Object.hasOwn(bundel.soorten, id)) throw new KernFout('invoer-ongeldig', 'Onbekende tendersoort: ' + id);
  });
  Object.entries(invoer.voorwaarden || {}).forEach(([id, v]) => {
    if (!ANTWOORDEN.includes(v?.antwoord)) throw new KernFout('invoer-ongeldig', 'Het antwoord bij voorwaarde ' + id + ' moet ja, nee of weet-ik-niet zijn.');
  });
  return {
    niveau,
    // Meer soorten inkoop in één opdracht: de eisen van elke soort gelden (de vereniging, zoals selecteer.py).
    tendersoorten: soort !== null && soort !== 'weet-ik-niet' ? [...new Set([soort, ...extra])] : [],
    scopes: scope.leveringsmodel || [],
    applicaties: scope.applicaties ?? null,
    // Alles wat niet met 'nee' is beantwoord telt mee: 'weet-ik-niet' laat nooit een eis afvallen.
    datasoorten: bundel.selectie.datasoorten.filter((id) => antwoorden[id] !== 'nee'),
    voorwaarden: invoer.voorwaarden || {},
    geenToegang: scope.toegangLeverancier === 'nee' && heeftTekst(scope.toegangOnderbouwing),
  };
}

/**
 * @param {Object} bundel
 * @param {Partial<Invoer>} invoer
 * @param {2|3|4} niveau
 * @param {Object<string, Bibliotheekstand>} [bibliotheekstand]
 * @returns {Eis[]}  De bibliotheek in haar volgorde, daarna wat het Kantoor toevoegde.
 * @throws {KernFout} 'niveau-ongeldig', 'invoer-ongeldig'.
 */
function kiesEisen(bundel, invoer, niveau, bibliotheekstand) {
  if (!Number.isInteger(niveau) || niveau < bundel.matrix.vloer || niveau > 4) {
    throw new KernFout('niveau-ongeldig', 'Het niveau moet ' + bundel.matrix.vloer + ' t/m 4 zijn.');
  }
  const inv = invoer || {}, stand = bibliotheekstand || {}, invullen = invuller(bundel, inv, niveau);
  // Een eis zoals hij in het dossier staat. `nieuw` is de tekst die het Kantoor vaststelde, `uitBundel` de bibliotheekeis.
  const maak = (id, uitBundel, nieuw, keuze) => {
    const leden = (nieuw || uitBundel).tekst.map(invullen);
    // De openbare bron. Heeft een bibliotheekeis er geen (alleen interne herkomst), dan zegt de kern dat eerlijk.
    const bron = nieuw?.bron || uitBundel?.bron || '';
    return {
      id, titel: (nieuw || uitBundel).titel, tekst: leden,
      hoofdstuk: uitBundel ? uitBundel.hoofdstuk : nieuw.hoofdstuk,
      soort: uitBundel ? uitBundel.soort : 'artikel',
      vorm: keuze.vorm,
      bron: bron || (uitBundel ? bundel.teksten.bron.eigen_afleiding : ''),
      bronOpenbaar: !!bron,
      wettelijk: !!uitBundel?.wettelijk.altijd,
      herkomst: 'bibliotheek',
      status: keuze.status, regel: keuze.regel, reden: keuze.reden, wijzigingId: null,
      openVragen: keuze.openVraag ? [keuze.openVraag] : [],
      plekken: plekkenVan(id, leden),
      signalen: [],
      rechtmatigheid: rechtmatigheidVan(stand[id]),
    };
  };

  const uit = selecteer(bundel, vraagVan(bundel, inv, niveau)).map((keuze) => {
    const e = keuze.eis, s = stand[e.id];
    const vervallen = s?.status === 'vervallen' && !e.wettelijk.altijd;
    return maak(e.id, e, s?.eis || null, vervallen
      ? { ...keuze, status: 'afgevallen', regel: 'R-KANTOOR', openVraag: null, reden: 'Het Kantoor heeft deze eis voor iedereen laten vervallen (zaak ' + s.zaakId + ').' }
      : keuze);
  });
  Object.keys(stand).sort().forEach((id) => {
    const s = stand[id];
    if (!id.startsWith('kantoor-') || !s.eis || s.status !== 'rechtmatig') return;
    // De afbakening die het Kantoor meegaf: alleen voor deze tendersoorten of deze niveaus. Zonder afbakening geldt de eis overal.
    const soorten = [inv.tendersoort, ...(inv.extraTendersoorten || [])].filter(Boolean);
    const buitenSoort = s.eis.tendersoorten?.length && !soorten.some((x) => s.eis.tendersoorten.includes(x));
    const buitenNiveau = s.eis.niveaus?.length && !s.eis.niveaus.includes(niveau);
    const basis = { regel: 'R-KANTOOR', vorm: s.eis.vorm || 'contract', openVraag: null };
    uit.push(maak(id, null, s.eis, buitenSoort || buitenNiveau
      ? { ...basis, status: 'afgevallen', reden: 'Door het Kantoor toegevoegd (zaak ' + s.zaakId + '), maar alleen voor '
        + (buitenSoort ? 'andere soorten inkoop' : 'niveau ' + s.eis.niveaus.join(' en ')) + '.' }
      : { ...basis, status: 'gekozen', reden: 'Door het Kantoor toegevoegd aan de bibliotheek (zaak ' + s.zaakId + ').' }));
  });
  return uit;
}
return { selecteer: selecteer, plekkenVan: plekkenVan, kiesEisen: kiesEisen };
})();
/* ---- kern/poort.js ---- */
__m["poort.js"] = (function () {
// De poort "mag definitief", en de controles die ook dossier.js en kantoor.js aan de deur doen (wie,
// reden, al definitief) met de logregel die daarbij hoort. Die staan hier omdat dit de onderste module
// van het pakket is: poort.js importeert niets van dossier.js, zodat er geen kring ontstaat.
//
// De poort leest alleen het dossier: geen bundel en geen rekenfuncties.
// Concept, opgesteld met hulp van AI; geen juridisch advies.

const { KernFout } = __m["fout.js"];

const ROLLEN = ['ambtenaar', 'jurist', 'kantoor'];

function tekstVan(x) { return typeof x === 'string' ? x.trim() : ''; }
function eigen(o, k) { return !!o && Object.prototype.hasOwnProperty.call(o, k); }
function kopie(x) { return JSON.parse(JSON.stringify(x)); }

function controleerDoor(door) {
  if (!door || !tekstVan(door.wie) || !ROLLEN.includes(door.rol) || !tekstVan(door.wanneer)) {
    throw new KernFout('door-ongeldig', 'Geef op wie dit doet: naam, rol (ambtenaar, jurist of kantoor) en tijdstip.');
  }
  const uit = { wie: door.wie.trim(), rol: door.rol, wanneer: door.wanneer };
  if (tekstVan(door.functie)) uit.functie = door.functie.trim();
  return uit;
}

function controleerReden(reden) {
  if (tekstVan(reden).length < 10) throw new KernFout('reden-verplicht', 'Geef een reden van minstens tien tekens.');
  return reden.trim();
}

function nietDefinitief(dossier) {
  if (dossier.status === 'definitief') throw new KernFout('dossier-definitief', 'Dit dossier is definitief en kan niet meer worden gewijzigd.');
}

// Vult het logboek van een kopie aan. Het logboek wordt nergens anders aangeraakt.
function log(dossier, wie, naam, wanneer, actie, tekst, reden) {
  const regel = { wanneer, wie, naam: naam || '', actie, tekst };
  if (reden) regel.reden = reden;
  dossier.logboek.push(regel);
}

const meervoud = (n, een, meer) => n + ' ' + (n === 1 ? een : meer);

/**
 * De poort "mag definitief". Elke reden heeft een zin in gewone taal (`tekst`), wie er iets aan moet doen
 * (`wie`) en de technische velden apart (`details`). `aanZet` zegt in één woord wie nu aan de beurt is.
 */
function magDefinitief(dossier) {
  const redenen = [];
  const reden = (code, blokkeert, wie, tekst, eisIds, details) => redenen.push({ code, blokkeert, wie, tekst, eisIds, ...(details ? { details } : {}) });
  const gekozen = dossier.eisen.filter((e) => e.status === 'gekozen');
  const titel = (eisId) => (dossier.eisen.find((e) => e.id === eisId) || {}).titel || eisId;

  dossier.niveau.meldingen.filter((m) => m.ernst === 'blokkeert').forEach((m) => reden('weet-ik-niet', true, 'ambtenaar', m.tekst, [], { melding: m.code, veld: m.veld || null }));
  if (!tekstVan(dossier.invoer.organisatie)) reden('invoer-onvolledig', true, 'ambtenaar', 'De naam van de organisatie ontbreekt.', [], { veld: 'organisatie' });

  dossier.wijzigingen.filter((w) => w.status === 'wacht-op-kantoor').forEach((w) => {
    const wat = w.soort === 'toevoegen' ? 'De eis die u toevoegde ("' + w.eis.titel + '")'
      : w.soort === 'weghalen' ? 'Het weghalen van de eis "' + titel(w.eisId) + '"'
        : 'Uw verzoek om niveau ' + w.naar + ' in plaats van ' + dossier.niveau.eis;
    reden('wacht-op-kantoor', true, w.zaakId ? 'kantoor' : 'ambtenaar',
      wat + (w.zaakId ? ' wacht op een besluit van het Kantoor.' : ' moet nog naar het Kantoor worden gestuurd.'),
      w.eisId ? [w.eisId] : [], { wijzigingId: w.id, soort: w.soort, zaakId: w.zaakId });
  });
  (dossier.kantoorvragen || []).forEach((v) => {
    const w = dossier.wijzigingen.find((x) => x.id === v.wijzigingId);
    reden('vraag-van-kantoor', true, 'ambtenaar', 'Het Kantoor heeft een vraag gesteld: "' + v.vraag + '" Beantwoord die eerst.',
      w && w.eisId ? [w.eisId] : [], { zaakId: v.zaakId, wijzigingId: v.wijzigingId });
  });

  // "Niet rechtmatig verklaard" leest als "onrechtmatig"; het gaat om eisen die het Kantoor nog niet beoordeelde.
  const niet = gekozen.filter((e) => e.rechtmatigheid.status !== 'rechtmatig');
  if (niet.length) {
    const aantal = (status) => niet.filter((e) => e.rechtmatigheid.status === status).length;
    const bij = aantal('bij-kantoor'), af = aantal('afgewezen'), nietIngestuurd = niet.length - bij - af, wacht = bij + nietIngestuurd;
    const zinnen = [];
    if (wacht) {
      const waar = [bij ? bij + ' ' + (bij === 1 ? 'ligt' : 'liggen') + ' bij het Kantoor' : '', nietIngestuurd ? nietIngestuurd + ' ' + (nietIngestuurd === 1 ? 'is' : 'zijn') + ' nog niet ingestuurd' : ''].filter(Boolean).join(', ');
      zinnen.push(wacht + ' van de ' + meervoud(gekozen.length, 'eis', 'eisen') + ' ' + (wacht === 1 ? 'is' : 'zijn') + ' nog niet door het Kantoor beoordeeld (' + waar + ').');
    }
    if (af) zinnen.push(meervoud(af, 'eis', 'eisen') + ' heeft het Kantoor afgewezen; haal die weg of pas ze aan.');
    reden('eis-niet-rechtmatig', true, nietIngestuurd || af ? 'ambtenaar' : 'kantoor', zinnen.join(' '), niet.map((e) => e.id), { bijKantoor: bij, afgewezen: af, nietIngestuurd });
  }

  const metPlek = gekozen.filter((e) => e.plekken.some((p) => p.status !== 'akkoord' && p.status !== 'eigen-waarde'));
  if (metPlek.length) {
    reden('open-plek', false, 'ambtenaar', meervoud(metPlek.length, 'eis heeft', 'eisen hebben') + ' nog iets dat u moet invullen; dat blijft in het document staan als "[INVULLEN: …]".', metPlek.map((e) => e.id));
  }
  const metVraag = gekozen.filter((e) => e.openVragen.length);
  if (metVraag.length) {
    reden('open-vraag', false, 'ambtenaar', meervoud(metVraag.length, 'eis blijft', 'eisen blijven') + ' staan omdat een vraag over een wettelijke voorwaarde nog niet is beantwoord.', metVraag.map((e) => e.id));
  }

  const blok = redenen.filter((r) => r.blokkeert);
  const aanZet = dossier.status === 'definitief' || !blok.length ? 'niemand' : blok.some((r) => r.wie === 'ambtenaar') ? 'ambtenaar' : 'kantoor';
  return { mag: !blok.length, aanZet, redenen };
}

function maakDefinitief(dossier, door) {
  nietDefinitief(dossier);
  const wie = controleerDoor(door), poort = magDefinitief(dossier);
  if (!poort.mag) throw new KernFout('poort-dicht', 'Dit dossier kan nog niet definitief worden.', poort.redenen.filter((r) => r.blokkeert));
  const uit = kopie(dossier);
  uit.status = 'definitief';
  uit.poort = poort;
  log(uit, wie.rol, wie.wie, wie.wanneer, 'definitief', 'Definitief gemaakt door ' + wie.wie + (wie.functie ? ' (' + wie.functie + ')' : '') + '.');
  return uit;
}
return { tekstVan: tekstVan, eigen: eigen, kopie: kopie, controleerDoor: controleerDoor, controleerReden: controleerReden, nietDefinitief: nietDefinitief, log: log, magDefinitief: magDefinitief, maakDefinitief: maakDefinitief };
})();
/* ---- kern/dossier.js ---- */
__m["dossier.js"] = (function () {
// Het dossier in zichzelf kloppend houden: invoer, wijzigingen, herberekenen, logboek, opslaan en laden.
// `herbereken` is de enige plek die niveau, eisen en poort zet.
//
// `bundel`: hier worden alleen versie, soorten, gegevenssoorten, selectie.scopes en eisen gelezen.
// `reken`: {bepaalNiveau(invoer), kiesEisen(invoer, niveau, bibliotheekstand)}, al aan de bundel gebonden.
// Concept, opgesteld met hulp van AI; geen juridisch advies.

const { KernFout } = __m["fout.js"];
const { tekstVan, eigen, kopie, controleerDoor, controleerReden, nietDefinitief, log, magDefinitief } = __m["poort.js"];

const ANTWOORDEN = ['ja', 'nee', 'weet-ik-niet'];
const ORGANISATIES = ['gemeente', 'provincie', 'waterschap', 'rijk', 'samenwerking', 'onbekend'];
const REDENSOORTEN = ['tenderspecifiek', 'fout-in-systeem'];
const VORMEN = ['contract', 'pve', 'geschiktheid', 'gunning'];
const EIGEN_HOOFDSTUK = 'Specifiek voor deze tendersoort';

// ------------------------------------------------------------------------------------- invoer

function legeInvoer() {
  return { naam: '', organisatie: '', organisatieSoort: 'onbekend', tendersoort: null, extraTendersoorten: [], omschrijving: '', gegevens: {},
    scope: { leveringsmodel: [], applicaties: null, toegangLeverancier: 'weet-ik-niet', toegangOnderbouwing: '' }, voorwaarden: {} };
}

function moet(voorwaarde, melding) {
  if (!voorwaarde) throw new KernFout('invoer-ongeldig', melding);
}
const isObject = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
function bekendeVelden(deel, model, waar) {
  moet(isObject(deel), waar + ' moet een object zijn.');
  Object.keys(deel).forEach((k) => moet(eigen(model, k), 'Onbekend veld in ' + waar + ': ' + k));
}

// Voegt een deel van de invoer samen met de bestaande invoer en controleert elke waarde.
// `gegevens`, `scope` en `voorwaarden` worden per sleutel samengevoegd.
function voegInvoerSamen(bundel, basis, invoer) {
  const uit = kopie(basis), deel = invoer || {};
  uit.extraTendersoorten ??= [];   // dossiers van vóór 10 december 2026 hebben het veld nog niet
  bekendeVelden(deel, uit, 'de invoer');
  ['naam', 'organisatie', 'omschrijving'].filter((k) => eigen(deel, k)).forEach((k) => {
    moet(typeof deel[k] === 'string', 'Het veld ' + k + ' moet tekst zijn.');
    uit[k] = deel[k];
  });
  if (eigen(deel, 'organisatieSoort')) {
    moet(ORGANISATIES.includes(deel.organisatieSoort), 'Onbekende soort organisatie: ' + deel.organisatieSoort);
    uit.organisatieSoort = deel.organisatieSoort;
  }
  if (eigen(deel, 'tendersoort')) {
    const t = deel.tendersoort;
    moet(t === null || t === 'weet-ik-niet' || eigen(bundel.soorten, t), 'Onbekende tendersoort: ' + t);
    uit.tendersoort = t;
  }
  if (eigen(deel, 'extraTendersoorten')) {
    const extra = deel.extraTendersoorten;
    moet(Array.isArray(extra) && extra.every((t) => eigen(bundel.soorten, t)), 'extraTendersoorten moet een lijst bekende tendersoorten zijn.');
    uit.extraTendersoorten = [...new Set(extra)];
  }
  // De hoofdsoort staat niet ook bij de extra soorten.
  uit.extraTendersoorten = uit.extraTendersoorten.filter((t) => t !== uit.tendersoort);
  if (eigen(deel, 'gegevens')) {
    moet(isObject(deel.gegevens), 'gegevens moet een object zijn.');
    Object.entries(deel.gegevens).forEach(([id, a]) => {
      moet(bundel.gegevenssoorten.some((g) => g.id === id), 'Onbekende gegevenssoort: ' + id);
      moet(ANTWOORDEN.includes(a), 'Het antwoord bij ' + id + ' moet ja, nee of weet-ik-niet zijn.');
      uit.gegevens[id] = a;
    });
  }
  if (eigen(deel, 'scope')) {
    const s = deel.scope;
    bekendeVelden(s, uit.scope, 'scope');
    if (eigen(s, 'leveringsmodel')) {
      moet(Array.isArray(s.leveringsmodel), 'Het leveringsmodel moet een lijst zijn.');
      s.leveringsmodel.forEach((x) => moet(eigen(bundel.selectie.scopes, x), 'Onbekend leveringsmodel: ' + x));
      uit.scope.leveringsmodel = s.leveringsmodel.slice();
    }
    if (eigen(s, 'applicaties')) {
      moet(s.applicaties === null || (Number.isInteger(s.applicaties) && s.applicaties > 0), 'Het aantal applicaties moet een heel getal boven nul zijn, of leeg.');
      uit.scope.applicaties = s.applicaties;
    }
    if (eigen(s, 'toegangLeverancier')) {
      moet(ANTWOORDEN.includes(s.toegangLeverancier), 'Toegang van de leverancier moet ja, nee of weet-ik-niet zijn.');
      uit.scope.toegangLeverancier = s.toegangLeverancier;
    }
    if (eigen(s, 'toegangOnderbouwing')) {
      moet(typeof s.toegangOnderbouwing === 'string', 'De onderbouwing van de toegang moet tekst zijn.');
      uit.scope.toegangOnderbouwing = s.toegangOnderbouwing;
    }
  }
  if (eigen(deel, 'voorwaarden')) {
    moet(isObject(deel.voorwaarden), 'voorwaarden moet een object zijn.');
    Object.entries(deel.voorwaarden).forEach(([id, v]) => {
      moet(isObject(v) && ANTWOORDEN.includes(v.antwoord), 'Het antwoord bij voorwaarde ' + id + ' moet ja, nee of weet-ik-niet zijn.');
      uit.voorwaarden[id] = { antwoord: v.antwoord, onderbouwing: String(v.onderbouwing || '') };
    });
  }
  return uit;
}

// Eén controle op een nieuwe of vastgestelde eistekst, ook voor het besluit van het Kantoor.
function controleerNieuweEis(e, code, melding) {
  if (!e || !tekstVan(e.titel) || !Array.isArray(e.tekst) || !e.tekst.length || !e.tekst.every((t) => tekstVan(t))
    || (e.vorm && !VORMEN.includes(e.vorm))) throw new KernFout(code, melding);
  const uit = { titel: e.titel.trim(), tekst: e.tekst.map((t) => t.trim()), hoofdstuk: tekstVan(e.hoofdstuk) || EIGEN_HOOFDSTUK, bron: tekstVan(e.bron) };
  if (e.vorm) uit.vorm = e.vorm;
  // De afbakening (alleen het Kantoor gebruikt haar): voor welke tendersoorten en niveaus de eis geldt.
  if (e.tendersoorten != null) {
    if (!Array.isArray(e.tendersoorten) || !e.tendersoorten.every((x) => tekstVan(x))) throw new KernFout(code, 'De tendersoorten van een eis zijn een lijst met id\'s.');
    if (e.tendersoorten.length) uit.tendersoorten = [...new Set(e.tendersoorten)];
  }
  if (e.niveaus != null) {
    if (!Array.isArray(e.niveaus) || !e.niveaus.every((x) => [2, 3, 4].includes(x))) throw new KernFout(code, 'De niveaus van een eis zijn een lijst uit 2, 3 en 4.');
    if (e.niveaus.length) uit.niveaus = [...new Set(e.niveaus)].sort();
  }
  return uit;
}

// ------------------------------------------------------------------------------------- het dossier uitrekenen

const teltMee = (w) => ['geldt', 'goedgekeurd', 'wacht-op-kantoor'].includes(w.status);

// De niveauwijziging op de uitkomst van de matrix. `w.van` is het niveau volgens de regels waarbij de
// wijziging is gevraagd (en door het Kantoor gezien): een akkoord geldt niet voor een strengere situatie.
function pasNiveauToe(niveau, wijzigingen) {
  const w = wijzigingen.findLast((x) => x.soort === 'niveau' && teltMee(x));
  if (!w) return;
  const van = w.van ?? niveau.eis;   // oudere dossiers hebben het veld nog niet
  const lager = w.naar < van;
  const melding = (code, tekst) => niveau.meldingen.push({ code, ernst: 'let-op', veld: 'niveau', tekst });
  const pasToe = (reden) => {
    niveau.geldend = w.naar;
    niveau.stappen.push({ stap: 'wijziging', regel: w.id, uitkomst: 'geldend ' + w.naar, bron: 'dossier, wijziging ' + w.id, reden: reden + w.door.wie + (w.reden ? ': ' + w.reden : '.') });
  };
  if (!lager) {
    if (w.naar > niveau.eis) pasToe('Hoger gekozen door ');
    else if (w.naar < niveau.eis) melding('niveauwijziging-zonder-effect', 'De regels vragen nu niveau ' + niveau.eis + '; uw eerdere keuze voor ' + w.naar + ' doet daardoor niets.');
  } else if (w.status === 'wacht-op-kantoor') {
    melding('verlaging-wacht-op-kantoor', 'U vroeg niveau ' + w.naar + ' in plaats van ' + van + '. Tot het Kantoor beslist gelden de eisen van niveau ' + niveau.eis + '.'
      + (niveau.eis === van ? '' : ' De regels geven nu niveau ' + niveau.eis + ': trek deze vraag in en stel haar zo nodig opnieuw.'));
  } else if (niveau.eis > van) {
    melding('verlaging-vervallen', 'Het akkoord op niveau ' + w.naar + ' gold toen de regels niveau ' + van + ' gaven. Nu is dat ' + niveau.eis + '; vraag de verlaging opnieuw.');
  } else if (w.naar < niveau.eis) {
    pasToe('Lager, goedgekeurd door het Kantoor, gevraagd door ');
  }
}

// De toegevoegde eisen laat kiesEisen zelf maken (variabelen invullen, open plekken herkennen) door ze
// als tijdelijke 'kantoor-…'-eis in de bibliotheeklaag te leggen; daarna krijgen ze hun eigen id.
const proefId = (w) => 'kantoor-eigen-' + w.id.slice(1);

function kiesMetToevoegingen(reken, dossier, niveau) {
  const stand = dossier.bibliotheekstand;
  // Een toevoeging die het Kantoor in de bibliotheek zette, komt daar vandaan en niet meer uit het dossier.
  const toegevoegd = dossier.wijzigingen.filter((w) => w.soort === 'toevoegen' && w.status !== 'ingetrokken' && !(w.zaakId && stand['kantoor-' + w.zaakId]));
  const proef = Object.fromEntries(toegevoegd.map((w) => [proefId(w), { status: 'rechtmatig', zaakId: w.id, sinds: w.door.wanneer, eis: w.eis }]));
  const alle = kopie(reken.kiesEisen(dossier.invoer, niveau, { ...stand, ...proef }));
  const eisen = alle.filter((e) => !eigen(proef, e.id));
  toegevoegd.forEach((w) => {
    const gemaakt = alle.find((e) => e.id === proefId(w));
    if (!gemaakt) throw new KernFout('rekenfout', 'kiesEisen gaf de toegevoegde eis van wijziging ' + w.id + ' niet terug.');
    const id = 'eigen-' + w.id.slice(1);
    const rm = (status, toelichting) => ({ status, zaakId: w.zaakId, sinds: null, toelichting });
    const nieuw = { ...gemaakt, id, herkomst: 'toegevoegd', status: 'gekozen', regel: 'wijziging', wijzigingId: w.id,
      reden: 'Toegevoegd door ' + w.door.wie + ': ' + w.reden,
      plekken: gemaakt.plekken.map((p, i) => ({ ...p, id: id + '#' + (i + 1) })),
      rechtmatigheid: rm('niet-beoordeeld', 'Toegevoegd; het Kantoor heeft deze eis nog niet beoordeeld.') };
    if (w.status === 'afgewezen') {
      nieuw.status = 'afgevallen';
      nieuw.reden = 'Toegevoegd door ' + w.door.wie + ', afgewezen door het Kantoor.';
      nieuw.rechtmatigheid = rm('afgewezen', 'Het Kantoor heeft deze toevoeging afgewezen.');
    } else if (w.status === 'goedgekeurd') nieuw.rechtmatigheid = rm('rechtmatig', 'Het Kantoor heeft deze toevoeging goedgekeurd voor deze tender.');
    else if (w.zaakId) nieuw.rechtmatigheid = rm('bij-kantoor', 'Deze toevoeging ligt bij het Kantoor.');
    eisen.push(nieuw);
  });
  return eisen;
}

function pasWeghalenToe(eisen, wijzigingen) {
  wijzigingen.filter((w) => w.soort === 'weghalen' && w.status !== 'ingetrokken').forEach((w) => {
    const e = eisen.find((x) => x.id === w.eisId);
    if (!e || e.status !== 'gekozen') return;
    if (e.wettelijk) {
      e.reden = 'Weghalen (wijziging ' + w.id + ') kan niet: het is nu een wettelijke minimumeis. ' + e.reden;
      return;
    }
    // Is de eis na een nieuwe bundel een kern-eis, dan gaat zij niet zonder het Kantoor weg.
    if (w.status === 'geldt' && e.regel === 'R-KERN') w.status = 'wacht-op-kantoor';
    if (w.status === 'afgewezen') {
      e.reden = 'Het Kantoor wees het weghalen af (zaak ' + w.zaakId + '); de eis geldt.'
        + (w.redenSoort === 'fout-in-systeem' && e.regel !== 'R-KERN' ? ' Wilt u haar alleen in deze tender niet, haal haar dan weg als tenderspecifiek.' : '')
        + ' ' + e.reden;
    } else if (w.status === 'geldt' || w.status === 'goedgekeurd') {
      e.status = 'afgevallen';
      e.regel = 'wijziging';
      e.wijzigingId = w.id;
      e.reden = 'Weggehaald door ' + w.door.wie + ' (' + (w.redenSoort === 'tenderspecifiek' ? 'alleen deze tender' : 'fout in het systeem') + '): ' + w.reden;
    }
  });
}

// Wat de ambtenaar al over open plekken besloot, de signalen en wat bij het Kantoor ligt, gaan mee.
function neemMee(eisen, vorige) {
  const opId = new Map(vorige.map((e) => [e.id, e]));
  eisen.forEach((e) => {
    const v = opId.get(e.id);
    if (!v) return;
    e.signalen = v.signalen;
    e.plekken = e.plekken.map((p) => {
      const oud = v.plekken.find((x) => x.id === p.id && x.label === p.label);
      return oud ? { ...oud, lid: p.lid } : p;
    });
    if (e.rechtmatigheid.status === 'niet-beoordeeld' && v.rechtmatigheid.status === 'bij-kantoor') e.rechtmatigheid = v.rechtmatigheid;
  });
}

/** Rekent niveau, eisen en poort uit de invoer, de wijzigingen en de bibliotheekstand. Geeft een nieuw dossier. */
// Kan een onbeantwoorde vraag over gegevens de eisenlijst nog veranderen? De kern rekent de lijst uit met 'ja' en
// met 'nee' en vergelijkt. Verandert niveau noch lijst, dan zegt de melding dat de vraag kan blijven staan.
function vulKanVeranderen(bundel, reken, dossier, niveau, eisen) {
  const open = niveau.meldingen.filter((m) => m.code === 'gegevens-onbekend' && m.kanVeranderen);
  if (!open.length) return;
  const gekozen = (lijst) => lijst.filter((e) => e.status === 'gekozen').map((e) => e.id).join(' ');
  const nu = gekozen(eisen);
  const met = (id, antwoord) => {
    const proef = { ...dossier, invoer: { ...dossier.invoer, gegevens: { ...dossier.invoer.gegevens, [id]: antwoord } } };
    const n = kopie(reken.bepaalNiveau(proef.invoer));
    pasNiveauToe(n, kopie(dossier.wijzigingen));
    return gekozen(kiesMetToevoegingen(reken, proef, n.geldend));
  };
  open.forEach((m) => {
    const id = m.veld.slice('gegevens.'.length);
    m.kanVeranderen.eisen = met(id, 'ja') !== nu || met(id, 'nee') !== nu;
    if (!m.kanVeranderen.niveau && !m.kanVeranderen.eisen) {
      const naam = bundel.gegevenssoorten.find((g) => g.id === id)?.naam || id;
      m.tekst = bundel.teksten.meldingen.gegevens_onbekend_verandert_niets.replace('{naam}', naam);
    }
  });
}

function herbereken(bundel, reken, dossier) {
  const uit = kopie(dossier);
  const niveau = kopie(reken.bepaalNiveau(uit.invoer));
  pasNiveauToe(niveau, uit.wijzigingen);
  niveau.streef = Math.max(niveau.streef, niveau.geldend);

  const eisen = kiesMetToevoegingen(reken, uit, niveau.geldend);
  vulKanVeranderen(bundel, reken, uit, niveau, eisen);
  pasWeghalenToe(eisen, uit.wijzigingen);
  neemMee(eisen, uit.eisen);
  uit.niveau = niveau;
  uit.eisen = eisen;

  // Een vraag over een ingetrokken wijziging hoeft niet meer te worden beantwoord.
  const vragen = (uit.kantoorvragen || []).filter((v) => !uit.wijzigingen.some((w) => w.id === v.wijzigingId && w.status === 'ingetrokken'));
  if (vragen.length) uit.kantoorvragen = vragen;
  else delete uit.kantoorvragen;

  if (uit.bundel !== bundel.versie) {
    log(uit, 'regel', '', uit.logboek.at(-1).wanneer, 'eisen-gekozen', 'Opnieuw uitgerekend met gegevensbundel ' + bundel.versie + ' (was ' + uit.bundel + ').');
    uit.bundel = bundel.versie;
  }
  uit.poort = magDefinitief(uit);
  return uit;
}

// ------------------------------------------------------------------------------------- beginnen en invoer

const aantalGekozen = (d) => d.eisen.filter((e) => e.status === 'gekozen').length;
const niveauTekst = (n) => 'K' + n.K + ' × D' + n.D + ' geeft SEAL-' + n.eis + ' (streef ' + n.streef + ')';
const eisenTekst = (d) => aantalGekozen(d) + ' eisen gekozen, ' + (d.eisen.length - aantalGekozen(d)) + ' afgevallen.';

function beginDossier(bundel, reken, invoer, door, opties = {}) {
  const wie = controleerDoor(door);
  const leeg = { vorm: 1, id: tekstVan(opties.id) || 'dossier-' + wie.wanneer.replace(/\D/g, '').slice(0, 17), bundel: bundel.versie, status: 'concept',
    invoer: voegInvoerSamen(bundel, legeInvoer(), invoer), niveau: null, eisen: [], wijzigingen: [],
    bibliotheekstand: kopie(opties.bibliotheekstand || {}), logboek: [], poort: { mag: false, redenen: [] } };
  log(leeg, wie.rol, wie.wie, wie.wanneer, 'begonnen', 'Dossier begonnen.');
  const uit = herbereken(bundel, reken, leeg);
  log(uit, 'regel', '', wie.wanneer, 'niveau-bepaald', niveauTekst(uit.niveau) + '.');
  log(uit, 'regel', '', wie.wanneer, 'eisen-gekozen', eisenTekst(uit));
  return uit;
}

function wijzigInvoer(bundel, reken, dossier, deel, door, reden) {
  nietDefinitief(dossier);
  const wie = controleerDoor(door), oud = dossier.invoer, nieuw = voegInvoerSamen(bundel, oud, deel);
  // Een verlaging vraagt een reden: 'ja' valt weg of een bekende tendersoort wordt vervangen, en de regels
  // geven daardoor minder. Vergeleken wordt de matrix zelf, zonder wijzigingen van het niveau.
  const jaValtWeg = bundel.gegevenssoorten.some((g) => oud.gegevens[g.id] === 'ja' && nieuw.gegevens[g.id] !== 'ja');
  const soortVervangen = (eigen(bundel.soorten, oud.tendersoort) && nieuw.tendersoort !== oud.tendersoort)
    || (oud.extraTendersoorten || []).some((t) => !nieuw.extraTendersoorten.includes(t));
  const voor = reken.bepaalNiveau(oud), na = reken.bepaalNiveau(nieuw);
  const daalt = na.eis < voor.eis || na.streef < voor.streef;
  const opgegeven = (jaValtWeg || soortVervangen) && daalt ? controleerReden(reden) : tekstVan(reden);

  const begin = { ...kopie(dossier), invoer: nieuw };
  log(begin, wie.rol, wie.wie, wie.wanneer, 'invoer-gewijzigd', 'Invoer gewijzigd: ' + Object.keys(deel || {}).join(', ') + '.', opgegeven);
  const uit = herbereken(bundel, reken, begin);
  if (uit.niveau.eis !== dossier.niveau.eis || na.streef !== voor.streef) {
    log(uit, 'regel', '', wie.wanneer, 'niveau-bepaald', niveauTekst(uit.niveau) + '; was SEAL-' + dossier.niveau.eis + '.');
  }
  if (aantalGekozen(uit) !== aantalGekozen(dossier)) log(uit, 'regel', '', wie.wanneer, 'eisen-gekozen', eisenTekst(uit));
  return uit;
}

// ------------------------------------------------------------------------------------- wijzigen met reden

function pasWijzigingToe(bundel, reken, dossier, wijziging) {
  nietDefinitief(dossier);
  const w = wijziging || {};
  if (!['toevoegen', 'weghalen', 'niveau', 'intrekken'].includes(w.soort)) throw new KernFout('wijziging-onbekend', 'Onbekende soort wijziging: ' + w.soort);
  const wie = controleerDoor(w.door);
  // Alleen wie strenger kiest dan wat nu geldt, hoeft niets uit te leggen (docs/controles/werking-site.md, B4).
  const strenger = w.soort === 'niveau' && w.naar > dossier.niveau.geldend;
  const reden = strenger ? tekstVan(w.reden) : controleerReden(w.reden);
  if (w.soort !== 'intrekken' && !strenger && !REDENSOORTEN.includes(w.redenSoort)) throw new KernFout('reden-verplicht', 'Kies de soort reden: tenderspecifiek of fout-in-systeem.');
  const uit = kopie(dossier);
  const nieuw = { id: 'w' + (uit.wijzigingen.length + 1), soort: w.soort, redenSoort: REDENSOORTEN.includes(w.redenSoort) ? w.redenSoort : 'tenderspecifiek',
    reden, door: wie, status: 'geldt', zaakId: null };
  let tekst;

  if (w.soort === 'toevoegen') {
    nieuw.eis = controleerNieuweEis(w.eis, 'eis-ongeldig', 'Een nieuwe eis heeft een titel en minstens één lid met tekst nodig.');
    nieuw.status = 'wacht-op-kantoor';
    tekst = 'Eis toegevoegd: ' + nieuw.eis.titel + '.';
  } else if (w.soort === 'weghalen') {
    const e = uit.eisen.find((x) => x.id === w.eisId);
    if (!e || e.status !== 'gekozen') throw new KernFout('eis-onbekend', 'Deze eis staat niet in de gekozen set: ' + w.eisId);
    if (e.wettelijk) throw new KernFout('eis-wettelijk', 'Een wettelijke minimumeis kan niet worden weggehaald.');
    if (e.herkomst === 'toegevoegd') throw new KernFout('eis-onbekend', 'Een toegevoegde eis haalt u weg door de toevoeging in te trekken (wijziging ' + e.wijzigingId + ').');
    const loopt = uit.wijzigingen.find((x) => x.soort === 'weghalen' && x.eisId === e.id && x.status === 'wacht-op-kantoor');
    if (loopt) throw new KernFout('al-aangevraagd', 'Het weghalen van deze eis wacht al op het Kantoor (wijziging ' + loopt.id + ').');
    nieuw.eisId = e.id;
    if (e.regel === 'R-KERN') nieuw.status = 'wacht-op-kantoor';
    tekst = 'Eis weggehaald: ' + e.titel + (nieuw.status === 'wacht-op-kantoor' ? ' (kern-eis: blijft staan tot het Kantoor akkoord geeft).' : '.');
  } else if (w.soort === 'niveau') {
    const eisNiveau = uit.niveau.eis;
    if (![2, 3, 4].includes(w.naar) || w.naar === eisNiveau) throw new KernFout('niveau-ongeldig', 'Kies niveau 2, 3 of 4, anders dan het niveau volgens de regels (' + eisNiveau + ').');
    uit.wijzigingen.filter((x) => x.soort === 'niveau' && teltMee(x)).forEach((x) => { x.status = 'ingetrokken'; });   // één niveauwijziging tegelijk
    nieuw.naar = w.naar;
    nieuw.van = eisNiveau;
    if (w.naar < eisNiveau) nieuw.status = 'wacht-op-kantoor';
    tekst = 'Niveau ' + w.naar + ' gevraagd in plaats van ' + eisNiveau + (w.naar < eisNiveau ? ' (lager: wacht op het Kantoor).' : ' (hoger: geldt direct).');
  } else {
    const doel = uit.wijzigingen.find((x) => x.id === w.wijzigingId);
    if (!doel || doel.soort === 'intrekken' || doel.status === 'ingetrokken') throw new KernFout('wijziging-onbekend', 'Deze wijziging bestaat niet of is al ingetrokken: ' + w.wijzigingId);
    if (doel.status === 'goedgekeurd' || doel.status === 'afgewezen') throw new KernFout('al-besloten', 'Het Kantoor heeft over deze wijziging al besloten.');
    doel.status = 'ingetrokken';
    nieuw.wijzigingId = doel.id;
    tekst = 'Wijziging ' + doel.id + ' ingetrokken.';
  }

  uit.wijzigingen.push(nieuw);
  log(uit, wie.rol, wie.wie, wie.wanneer, 'wijziging', tekst, reden);
  return herbereken(bundel, reken, uit);
}

// ------------------------------------------------------------------------------------- opslaan en laden

/** JSON met de sleutels op alfabet: gelijke inhoud geeft gelijke tekst, hoe het object ook is opgebouwd. */
function canoniek(x) {
  return JSON.stringify(x, (k, v) => (isObject(v) ? Object.fromEntries(Object.keys(v).sort().map((s) => [s, v[s]])) : v));
}

function bewaar(dossier) {
  return canoniek(dossier);
}

// De vorm van een dossier (typen.js), veld voor veld. Elke controle krijgt de waarde en haar plaats.
function onleesbaar(pad, verwacht) {
  return new KernFout('dossier-onleesbaar', 'Dit dossier is niet leesbaar: veld ' + pad + ' moet ' + verwacht + ' zijn.', { veld: pad });
}
const soort = (verwacht, goed) => (v, pad) => { if (!goed(v)) throw onleesbaar(pad, verwacht); };
const T = soort('tekst', (v) => typeof v === 'string');
const G = soort('een getal', (v) => typeof v === 'number');
const B = soort('waar of onwaar', (v) => typeof v === 'boolean');
const keuze = (...w) => soort('een van ' + w.join(', '), (v) => w.includes(v));
const ofNull = (c) => (v, pad) => { if (v !== null) c(v, pad); };
const lijst = (c) => (v, pad) => {
  if (!Array.isArray(v)) throw onleesbaar(pad, 'een lijst');
  v.forEach((x, i) => c(x, pad + '[' + i + ']'));
};
const kaart = (c) => (v, pad) => {
  if (!isObject(v)) throw onleesbaar(pad, 'een object');
  Object.entries(v).forEach(([k, x]) => c(x, pad + '.' + k));
};
const vorm = (verplicht, mag = {}) => (v, pad) => {
  if (!isObject(v)) throw onleesbaar(pad || '(het hele dossier)', 'een object');
  const op = (k) => (pad ? pad + '.' : '') + k;
  Object.entries(verplicht).forEach(([k, c]) => c(v[k], op(k)));
  Object.entries(mag).filter(([k]) => eigen(v, k)).forEach(([k, c]) => c(v[k], op(k)));
};

const OBJECT = (v, pad) => { if (!isObject(v)) throw onleesbaar(pad, 'een object'); };
const NIVEAU = keuze(2, 3, 4), KLASSE = keuze(1, 2, 3, 4), ERNST = keuze('info', 'let-op', 'blokkeert');
const ANTWOORD = keuze(...ANTWOORDEN), TEKSTEN = lijst(T), TEKST_OF_NIETS = ofNull(T);
const DOOR = vorm({ wie: T, rol: keuze('ambtenaar', 'jurist', 'kantoor'), wanneer: T }, { functie: T });
const NIEUWE_EIS = vorm({ titel: T, tekst: TEKSTEN, hoofdstuk: T, bron: T }, { vorm: keuze(...VORMEN), tendersoorten: TEKSTEN, niveaus: lijst(NIVEAU) });
const BRONVERWIJZING = vorm({ id: T, titel: T, soort: T, plaats: T });
const ZEKERHEID = vorm({ procent: G, regel: T, uitleg: T });
const PLEK = vorm({ id: T, lid: G, label: T, grootheid: TEKST_OF_NIETS, status: keuze('open', 'voorgesteld', 'akkoord', 'eigen-waarde', 'afgewezen'),
  waarde: TEKST_OF_NIETS, citaat: TEKST_OF_NIETS, bron: ofNull(BRONVERWIJZING), zekerheid: ofNull(ZEKERHEID),
  alternatieven: lijst(vorm({ waarde: T, citaat: T, bron: BRONVERWIJZING, zekerheid: ZEKERHEID })),
  oordeel: ofNull(vorm({ oordeel: keuze('akkoord', 'eigen-waarde', 'afgewezen'), reden: T, door: DOOR })) }, { onvolledig: T });
const EIS = vorm({ id: T, titel: T, tekst: TEKSTEN, hoofdstuk: T, soort: keuze('artikel', 'bijlage'), vorm: keuze(...VORMEN), bron: T, wettelijk: B,
  herkomst: keuze('bibliotheek', 'toegevoegd'), status: keuze('gekozen', 'afgevallen'), regel: T, reden: T, wijzigingId: TEKST_OF_NIETS,
  openVragen: TEKSTEN, plekken: lijst(PLEK),
  signalen: lijst(vorm({ van: keuze('taalmodel', 'wetwacht', 'regel'), soort: T, tekst: T }, { sterkte: G, plekId: T })),
  rechtmatigheid: vorm({ status: keuze('rechtmatig', 'niet-beoordeeld', 'bij-kantoor', 'afgewezen'), zaakId: TEKST_OF_NIETS, sinds: TEKST_OF_NIETS, toelichting: T }) },
  { bronOpenbaar: B });
const INVOERVELD = vorm({ veld: T, antwoord: T, label: T }, { as: T });
const DOSSIER = vorm({
  vorm: keuze(1), id: T, bundel: T, status: keuze('concept', 'definitief'),
  invoer: vorm({ naam: T, organisatie: T, organisatieSoort: keuze(...ORGANISATIES), tendersoort: TEKST_OF_NIETS, omschrijving: T,
    gegevens: kaart(ANTWOORD),
    scope: vorm({ leveringsmodel: TEKSTEN, applicaties: ofNull(G), toegangLeverancier: ANTWOORD, toegangOnderbouwing: T }),
    voorwaarden: kaart(vorm({ antwoord: ANTWOORD, onderbouwing: T })) }, { extraTendersoorten: TEKSTEN }),
  niveau: vorm({ K: KLASSE, D: KLASSE, eis: NIVEAU, streef: NIVEAU, geldend: NIVEAU,
    stappen: lijst(vorm({ stap: T, regel: T, uitkomst: T, reden: T, bron: T }, { uitleg: T, invoer: lijst(INVOERVELD) })),
    meldingen: lijst(vorm({ code: T, ernst: ERNST, tekst: T }, { veld: T, kanVeranderen: vorm({ niveau: B, eisen: ofNull(B) }) })),
    uitleg: TEKSTEN, bepalend: keuze('K', 'D', 'beide', 'vloer', 'verzwaring', 'wettelijk-minimum', 'onbekend') },
  { bepaaldDoor: lijst(INVOERVELD), voorlopig: B }),
  eisen: lijst(EIS),
  wijzigingen: lijst(vorm({ id: T, soort: keuze('toevoegen', 'weghalen', 'niveau', 'intrekken'), redenSoort: keuze(...REDENSOORTEN), reden: T, door: DOOR,
    status: keuze('geldt', 'wacht-op-kantoor', 'goedgekeurd', 'afgewezen', 'ingetrokken'), zaakId: TEKST_OF_NIETS },
  { eisId: T, eis: NIEUWE_EIS, naar: NIVEAU, van: NIVEAU, wijzigingId: T })),
  bibliotheekstand: kaart(vorm({ status: keuze('rechtmatig', 'afgewezen', 'vervallen'), zaakId: T, sinds: T, eis: ofNull(NIEUWE_EIS) })),
  logboek: lijst(vorm({ wanneer: T, wie: keuze('regel', 'ambtenaar', 'jurist', 'kantoor', 'taalmodel'), naam: T, actie: T, tekst: T }, { reden: T })),
  poort: vorm({ mag: B, redenen: lijst(vorm({ code: T, blokkeert: B, tekst: T, eisIds: TEKSTEN }, { wie: keuze('ambtenaar', 'kantoor'), details: OBJECT })) }, { aanZet: keuze('ambtenaar', 'kantoor', 'niemand') }),
}, {
  kantoorvragen: lijst(vorm({ zaakId: T, wijzigingId: TEKST_OF_NIETS, vraag: T, door: DOOR })),
});

function laad(tekst) {
  let d;
  try { d = JSON.parse(tekst); } catch (e) { throw new KernFout('dossier-onleesbaar', 'Dit is geen leesbaar dossier (geen geldige JSON).'); }
  if (isObject(d) && d.vorm !== 1) throw new KernFout('vorm-onbekend', 'Dit dossier heeft een onbekende vorm: ' + d.vorm);
  DOSSIER(d, '');
  return d;
}
return { controleerNieuweEis: controleerNieuweEis, herbereken: herbereken, beginDossier: beginDossier, wijzigInvoer: wijzigInvoer, pasWijzigingToe: pasWijzigingToe, canoniek: canoniek, bewaar: bewaar, laad: laad };
})();
/* ---- kern/kantoor.js ---- */
__m["kantoor.js"] = (function () {
// Het Kantoor: de wachtrij, het besluit, de laag over de bibliotheek, en besluiten terug in het dossier.
//
// Naast goedkeuren, aanpassen en afwijzen kan een jurist een zaak terugsturen met een vraag
// (uitkomst 'terug-met-vraag'). De zaak blijft dan open en zonder besluit; de vraag staat in
// `zaak.vragen`. `verwerkBesluiten` zet haar in `dossier.kantoorvragen` (houdt de poort dicht) en de
// indiener antwoordt met `stuurNaarKantoor(kantoor, {dossier, door, antwoorden: [{zaakId, antwoord}]})`.
// Concept, opgesteld met hulp van AI; geen juridisch advies.

const { KernFout } = __m["fout.js"];
const { tekstVan, eigen, kopie, controleerDoor, controleerReden, nietDefinitief, log } = __m["poort.js"];
const { herbereken, canoniek, controleerNieuweEis } = __m["dossier.js"];

const leegKantoor = () => ({ vorm: 1, zaken: [], bibliotheek: {} });
const openVraag = (zaak) => (zaak.status === 'open' ? (zaak.vragen || []).find((v) => !v.antwoord) : undefined);

function nieuweZaak(kantoor, soort, herkomst, voorstel) {
  const zaak = { id: 'z' + (kantoor.zaken.length + 1), soort, herkomst, voorstel, status: 'open', besluit: null, gevolg: null };
  kantoor.zaken.push(zaak);
  return zaak;
}
const voorstelVan = (delen) => ({ eisIds: [], eis: null, van: null, naar: null, ...delen });

// Wat de jurist nodig heeft om de zaak te lezen zonder het dossier te openen: voor welke tender, op welk niveau,
// en de tekst waar het over gaat zoals zij nu luidt, met de versie van de bibliotheek.
function contextVan(bundel, dossier, eisIds, bibliotheek) {
  const soort = dossier?.invoer.tendersoort ?? null;
  const tekstVanEis = (id) => {
    const inDossier = dossier?.eisen.find((e) => e.id === id), inBundel = bundel.eisen.find((e) => e.id === id), vastgesteld = bibliotheek?.[id]?.eis;
    const e = inDossier || vastgesteld || inBundel;
    return e ? { id, titel: e.titel, tekst: [...e.tekst] } : null;
  };
  return { tendersoort: soort, tendersoortNaam: soort ? bundel.soorten[soort]?.naam || '' : '', aankoop: dossier?.invoer.naam ?? '',
    organisatie: dossier?.invoer.organisatie ?? '', niveau: dossier?.niveau.geldend ?? null, tekstversie: dossier?.bundel ?? bundel.versie,
    eisen: eisIds.map(tekstVanEis).filter(Boolean) };
}

// ------------------------------------------------------------------------------------- insturen

// Eén zaak per geraakte eis: een jurist stelt per eis een nieuwe tekst vast.
function stuurSignalen(bundel, kantoor, signalen, wanneer) {
  if (!tekstVan(wanneer)) throw new KernFout('door-ongeldig', 'Geef het tijdstip mee (zending.wanneer).');
  const uit = kantoor ? kopie(kantoor) : leegKantoor();
  const bekend = new Set(bundel.eisen.map((e) => e.id).concat(Object.keys(uit.bibliotheek)));
  let nieuw = 0;
  signalen.forEach((s) => {
    if (!s || !['id', 'titel', 'vindplaats', 'datum', 'samenvatting'].every((k) => tekstVan(s[k])) || !Array.isArray(s.eisIds)) {
      throw new KernFout('zending-ongeldig', 'Een signaal heeft id, titel, vindplaats, datum, samenvatting en eisIds nodig.');
    }
    const onbekend = s.eisIds.find((id) => !bekend.has(id));
    if (onbekend !== undefined) throw new KernFout('eis-onbekend', 'Signaal ' + s.id + ' noemt een eis die niet bestaat: ' + onbekend);
    const perEis = s.eisIds.length ? [...new Set(s.eisIds)].map((id) => [id]) : [[]];
    perEis.forEach((eisIds) => {
      if (uit.zaken.some((z) => z.herkomst.signaalId === s.id && canoniek(z.voorstel.eisIds) === canoniek(eisIds))) return;
      const zaak = nieuweZaak(uit, 'eis-wijzigen', { van: 'wetwacht', dossierId: null, wijzigingId: null, signaalId: s.id, wie: 'Wetwacht', wanneer,
        signaal: { id: s.id, titel: s.titel, vindplaats: s.vindplaats, datum: s.datum, samenvatting: s.samenvatting } },
      voorstelVan({ eisIds, redenSoort: 'nieuwe-wet', reden: s.titel + ' (' + s.vindplaats + ', ' + s.datum + '): ' + s.samenvatting }));
      zaak.context = contextVan(bundel, null, eisIds, uit.bibliotheek);
      nieuw++;
    });
  });
  return { kantoor: nieuw || !kantoor ? uit : kantoor, dossier: null };
}

// Welke zaak hoort bij een wijziging? null als zij niet naar het Kantoor hoeft.
// Een eis die alleen voor deze tender is weggehaald, valt direct af en gaat ter kennisname naar het
// Kantoor (docs/workflow/README.md stap 7 en 8): het Kantoor ziet het patroon en kan de eis voor
// iedereen laten vervallen. Zo'n zaak houdt de poort niet dicht.
function zaakVoor(dossier, w) {
  const basis = { redenSoort: w.redenSoort, reden: w.reden };
  if (w.soort === 'weghalen' && w.status === 'geldt' && w.redenSoort === 'tenderspecifiek') {
    return { soort: 'ter-kennisname', voorstel: voorstelVan({ ...basis, eisIds: [w.eisId] }) };
  }
  const moet = w.status === 'wacht-op-kantoor' || (w.soort === 'weghalen' && w.status === 'geldt' && w.redenSoort === 'fout-in-systeem');
  if (!moet) return null;
  if (w.soort === 'toevoegen') return { soort: 'eis-toevoegen', voorstel: voorstelVan({ ...basis, eis: kopie(w.eis) }) };
  if (w.soort === 'weghalen') return { soort: 'eis-weghalen', voorstel: voorstelVan({ ...basis, eisIds: [w.eisId] }) };
  return { soort: 'niveau-verlagen', voorstel: voorstelVan({ ...basis, van: dossier.niveau.eis, naar: w.naar }) };
}

function stuurNaarKantoor(bundel, reken, kantoor, zending) {
  const z = zending || {};
  if (Array.isArray(z.signalen)) return stuurSignalen(bundel, kantoor, z.signalen, z.wanneer);
  if (!z.dossier) throw new KernFout('zending-ongeldig', 'Geef een dossier of een lijst signalen mee.');
  nietDefinitief(z.dossier);
  const wie = controleerDoor(z.door), k = kantoor ? kopie(kantoor) : leegKantoor(), d = kopie(z.dossier);
  const antwoorden = z.antwoorden || [];
  let nieuw = 0, gekoppeld = 0, ingetrokken = 0;

  // Een zaak over een wijziging die de indiener heeft ingetrokken, sluit: het Kantoor hoeft er niet meer naar te kijken.
  k.zaken.filter((x) => x.status === 'open' && x.herkomst.dossierId === d.id && x.herkomst.wijzigingId).forEach((x) => {
    const w = d.wijzigingen.find((y) => y.id === x.herkomst.wijzigingId);
    if (!w || w.status !== 'ingetrokken') return;
    x.status = 'ingetrokken';
    ingetrokken++;
  });

  antwoorden.forEach((a) => {
    const zaak = k.zaken.find((x) => x.id === a.zaakId && x.herkomst.dossierId === d.id);
    if (!zaak) throw new KernFout('zaak-onbekend', 'Dit dossier heeft geen zaak ' + a.zaakId + '.');
    const vraag = openVraag(zaak);
    if (!vraag) throw new KernFout('geen-open-vraag', 'Bij zaak ' + zaak.id + ' staat geen vraag open.');
    if (wie.rol === 'kantoor') throw new KernFout('rol-ongeldig', 'De indiener beantwoordt de vraag, niet het Kantoor.');
    vraag.antwoord = { tekst: controleerReden(a.antwoord), door: wie };
    d.kantoorvragen = (d.kantoorvragen || []).filter((v) => v.zaakId !== zaak.id);
    log(d, wie.rol, wie.wie, wie.wanneer, 'naar-kantoor', 'Vraag van het Kantoor bij zaak ' + zaak.id + ' beantwoord.', vraag.antwoord.tekst);
  });

  const herkomst = (wijzigingId) => ({ van: 'dossier', dossierId: d.id, wijzigingId, signaalId: null, wie: wie.wie, wanneer: wie.wanneer });
  d.wijzigingen.filter((w) => !w.zaakId).forEach((w) => {
    const nodig = zaakVoor(d, w);
    if (!nodig) return;
    // Is het dossier van vóór een eerdere zending opnieuw aangeboden, dan hoort de wijziging bij de zaak die er al is.
    const zelfde = (v) => canoniek([v.eisIds, v.eis, v.naar, v.reden]);
    let zaak = k.zaken.find((x) => x.herkomst.dossierId === d.id && x.herkomst.wijzigingId === w.id && x.soort === nodig.soort && zelfde(x.voorstel) === zelfde(nodig.voorstel));
    if (zaak) gekoppeld++;
    else { zaak = nieuweZaak(k, nodig.soort, herkomst(w.id), nodig.voorstel); zaak.context = contextVan(bundel, d, nodig.voorstel.eisIds, k.bibliotheek); nieuw++; }
    w.zaakId = zaak.id;
  });

  // Eén zaak voor de gekozen eisen die het Kantoor nog niet beoordeelde. Ligt een eis al in een open
  // zaak, dan sluit dit dossier daarbij aan; is er al een oordeel, dan haalt verwerkBesluiten dat op.
  const inZaak = new Map();
  k.zaken.filter((x) => x.soort === 'rechtmatigheid' && x.status === 'open').forEach((x) => x.voorstel.eisIds.forEach((id) => inZaak.set(id, x.id)));
  const teBeoordelen = d.eisen.filter((e) => e.status === 'gekozen' && e.herkomst === 'bibliotheek' && e.rechtmatigheid.status === 'niet-beoordeeld' && !eigen(k.bibliotheek, e.id));
  const zonderZaak = teBeoordelen.filter((e) => !inZaak.has(e.id)).map((e) => e.id);
  if (zonderZaak.length) {
    const zaak = nieuweZaak(k, 'rechtmatigheid', herkomst(null), voorstelVan({ eisIds: zonderZaak, redenSoort: 'tenderspecifiek',
      reden: 'Verzoek om ' + (zonderZaak.length === 1 ? '1 eis' : zonderZaak.length + ' eisen') + ' uit de bibliotheek te toetsen; het Kantoor beoordeelde ' + (zonderZaak.length === 1 ? 'haar' : 'ze') + ' niet eerder.' }));
    zaak.context = contextVan(bundel, d, [], k.bibliotheek);   // de teksten staan in de bibliotheek; hier alleen de tender
    zonderZaak.forEach((id) => inZaak.set(id, zaak.id));
    nieuw++;
  }
  teBeoordelen.forEach((e) => {
    e.rechtmatigheid = { status: 'bij-kantoor', zaakId: inZaak.get(e.id), sinds: null, toelichting: 'Deze eis ligt ter beoordeling bij het Kantoor.' };
  });

  if (!nieuw && !gekoppeld && !teBeoordelen.length && !antwoorden.length && !ingetrokken) return { kantoor: kantoor || k, dossier: z.dossier };
  if (nieuw || gekoppeld || teBeoordelen.length) {
    log(d, wie.rol, wie.wie, wie.wanneer, 'naar-kantoor', nieuw + ' nieuwe zaak of zaken naar het Kantoor gestuurd; ' + teBeoordelen.length + ' eisen liggen ter beoordeling.');
  }
  if (ingetrokken) log(d, wie.rol, wie.wie, wie.wanneer, 'naar-kantoor', ingetrokken + ' zaak of zaken bij het Kantoor gesloten: de wijziging is ingetrokken.');
  return { kantoor: k, dossier: herbereken(bundel, reken, d) };
}

// ------------------------------------------------------------------------------------- besluiten

const UITKOMSTEN = ['goedgekeurd', 'afgewezen', 'aangepast', 'terug-met-vraag'];

// Een uitkomst die niets zou doen, wordt geweigerd in plaats van stil aangenomen.
function controleerUitkomst(zaak, uitkomst) {
  if (!UITKOMSTEN.includes(uitkomst)) throw new KernFout('besluit-ongeldig', 'Het besluit moet een van deze zijn: ' + UITKOMSTEN.join(', ') + '.');
  if (zaak.soort === 'ter-kennisname' && uitkomst !== 'goedgekeurd') {
    throw new KernFout('besluit-ongeldig', 'Deze eis is alleen voor één tender weggehaald en ligt hier ter kennisname. Neem er kennis van (goedgekeurd); met bereik "bibliotheek" vervalt de eis voor iedereen.');
  }
  if (uitkomst === 'terug-met-vraag') {
    if (zaak.herkomst.van !== 'dossier') throw new KernFout('besluit-ongeldig', 'Een signaal van Wetwacht heeft geen indiener die een vraag kan beantwoorden.');
    // Bij een rechtmatigheidszaak sluiten ook andere dossiers aan; één indiener kan niet voor allen antwoorden.
    if (zaak.soort === 'rechtmatigheid') throw new KernFout('besluit-ongeldig', 'Een vraag kan alleen bij een wijziging uit één dossier, niet bij een rechtmatigheidszaak.');
    if (openVraag(zaak)) throw new KernFout('vraag-staat-open', 'Bij deze zaak staat al een vraag open.');
  }
  const kanAanpassen = zaak.soort === 'eis-toevoegen' || zaak.soort === 'eis-wijzigen' || (zaak.soort === 'rechtmatigheid' && zaak.voorstel.eisIds.length === 1);
  if (uitkomst === 'aangepast' && !kanAanpassen) throw new KernFout('besluit-ongeldig', 'Bij deze zaak is er geen ene eistekst om aan te passen.');
  if (uitkomst === 'goedgekeurd' && zaak.soort === 'eis-wijzigen') {
    throw new KernFout('tekst-verplicht', 'Stel de nieuwe tekst vast (aangepast) of wijs het signaal af; goedkeuren zonder tekst verandert niets.');
  }
}

// De verandering in de bibliotheeklaag. Werkt `k.bibliotheek` bij en geeft de acties terug.
function werkBibliotheekBij(k, zaak) {
  const { uitkomst, eis, bereik, door } = zaak.besluit, akkoord = uitkomst !== 'afgewezen', acties = [];
  const zet = (eisId, status, tekst, actie) => {
    k.bibliotheek[eisId] = { status, zaakId: zaak.id, sinds: door.wanneer, eis: tekst || null };
    acties.push({ eisId, actie });
  };
  const ids = zaak.voorstel.eisIds;
  if (zaak.soort === 'rechtmatigheid') {
    if (uitkomst === 'aangepast') zet(ids[0], 'rechtmatig', eis, 'tekst-wijzigen');
    // Een verzamelbesluit overschrijft geen eis waarover intussen al apart is besloten (bijvoorbeeld een nieuwe tekst).
    else ids.filter((id) => !eigen(k.bibliotheek, id)).forEach((id) => zet(id, akkoord ? 'rechtmatig' : 'afgewezen', null, akkoord ? 'rechtmatig' : 'onrechtmatig'));
  } else if (!akkoord || bereik !== 'bibliotheek') {
    return acties;
  } else if (zaak.soort === 'eis-toevoegen') {
    zet('kantoor-' + zaak.id, 'rechtmatig', eis || zaak.voorstel.eis, 'toevoegen');
  } else if (zaak.soort === 'eis-weghalen' || zaak.soort === 'ter-kennisname') {
    ids.forEach((id) => zet(id, 'vervallen', null, 'vervallen'));
  } else if (zaak.soort === 'eis-wijzigen') {
    if (ids.length) zet(ids[0], 'rechtmatig', eis, 'tekst-wijzigen');
    else zet('kantoor-' + zaak.id, 'rechtmatig', eis, 'toevoegen');   // een nieuwe wet die een nieuwe eis vraagt
  }
  return acties;
}

function besluitKantoor(kantoor, zaakId, besluit) {
  if (!kantoor) throw new KernFout('zaak-onbekend', 'Er is geen Kantoor met zaken.');
  const k = kopie(kantoor), zaak = k.zaken.find((x) => x.id === zaakId), b = besluit || {};
  if (!zaak) throw new KernFout('zaak-onbekend', 'Deze zaak bestaat niet: ' + zaakId);
  if (zaak.status === 'besloten') throw new KernFout('al-besloten', 'Over deze zaak is al besloten.');
  if (zaak.status === 'ingetrokken') throw new KernFout('zaak-ingetrokken', 'De indiener heeft deze wijziging ingetrokken; er valt niets meer te besluiten.');
  const wie = controleerDoor(b.door);
  if (wie.rol !== 'kantoor') throw new KernFout('rol-ongeldig', 'Alleen een jurist van het Kantoor kan besluiten.');
  controleerUitkomst(zaak, b.uitkomst);
  const reden = controleerReden(b.reden);

  if (b.uitkomst === 'terug-met-vraag') {
    zaak.vragen = (zaak.vragen || []).concat({ vraag: reden, door: wie, antwoord: null });
    return k;
  }
  const eis = b.uitkomst === 'aangepast' ? controleerNieuweEis(b.eis, 'tekst-verplicht', 'Bij "aangepast" hoort de vastgestelde tekst van de eis.') : null;
  // Een verlaging van het niveau geldt altijd alleen voor die tender; rechtmatigheid en Wetwacht altijd voor de bibliotheek.
  let bereik = b.bereik === 'bibliotheek' ? 'bibliotheek' : 'alleen-deze-tender';
  if (zaak.soort === 'niveau-verlagen') bereik = 'alleen-deze-tender';
  if (zaak.soort === 'rechtmatigheid' || zaak.soort === 'eis-wijzigen') bereik = 'bibliotheek';
  zaak.status = 'besloten';
  zaak.besluit = { uitkomst: b.uitkomst, reden, door: wie, eis, bereik };
  zaak.gevolg = { dossierId: zaak.herkomst.dossierId, bibliotheek: werkBibliotheekBij(k, zaak) };
  return k;
}

// ------------------------------------------------------------------------------------- voorbeeld-Kantoor

/**
 * Een Kantoor voor een demo of een proef: één zaak waarin een als voorbeeld gemerkte jurist de hele
 * bibliotheek rechtmatig verklaart. Geen echt besluit; de naam van de jurist en de reden zeggen dat, en
 * het Kantoor draagt `voorbeeld: true`. Zo is de beginstand een zichtbaar gegeven en geen ingebakken status.
 */
function voorbeeldKantoor(bundel, wanneer) {
  if (!tekstVan(wanneer)) throw new KernFout('door-ongeldig', 'Geef het tijdstip mee.');
  const t = bundel.teksten.voorbeeldkantoor, k = { ...leegKantoor(), voorbeeld: true };
  const door = { wie: t.jurist, rol: 'kantoor', wanneer, functie: t.functie };
  const zaak = nieuweZaak(k, 'rechtmatigheid', { van: 'voorbeeld', dossierId: null, wijzigingId: null, signaalId: null, wie: t.indiener, wanneer },
    voorstelVan({ eisIds: bundel.eisen.map((e) => e.id), redenSoort: 'tenderspecifiek', reden: t.voorstel }));
  zaak.status = 'besloten';
  zaak.besluit = { uitkomst: 'goedgekeurd', reden: t.reden, door, eis: null, bereik: 'bibliotheek' };
  zaak.gevolg = { dossierId: null, bibliotheek: werkBibliotheekBij(k, zaak) };
  return k;
}

// ------------------------------------------------------------------------------------- terug in het dossier

function verwerkBesluiten(bundel, reken, dossier, kantoor, wanneer) {
  if (!kantoor) return dossier;
  nietDefinitief(dossier);
  if (!tekstVan(wanneer)) throw new KernFout('door-ongeldig', 'Geef het tijdstip mee.');
  const uit = kopie(dossier), oud = dossier.bibliotheekstand, stand = kopie(kantoor.bibliotheek);
  const standNieuw = canoniek(oud) !== canoniek(stand);
  uit.bibliotheekstand = stand;
  const andereTekst = new Set(Object.keys({ ...oud, ...stand }).filter((id) => canoniek(oud[id]?.eis ?? null) !== canoniek(stand[id]?.eis ?? null)));

  let besluiten = 0;
  uit.wijzigingen.filter((w) => w.zaakId && (w.status === 'wacht-op-kantoor' || w.status === 'geldt')).forEach((w) => {
    const zaak = kantoor.zaken.find((x) => x.id === w.zaakId && x.herkomst.dossierId === uit.id && x.herkomst.wijzigingId === w.id);
    if (!zaak || zaak.status !== 'besloten') return;
    const b = zaak.besluit;
    w.status = b.uitkomst === 'afgewezen' ? 'afgewezen' : 'goedgekeurd';
    if (w.soort === 'niveau') w.van = zaak.voorstel.van;   // het akkoord geldt voor wat de jurist zag
    if (w.soort === 'toevoegen' && b.uitkomst === 'aangepast') {
      w.eis = kopie(b.eis);
      andereTekst.add('eigen-' + w.id.slice(1));
    }
    besluiten++;
    log(uit, 'kantoor', b.door.wie, wanneer, 'besluit-verwerkt', zaak.soort === 'ter-kennisname'
      ? 'Het Kantoor heeft kennisgenomen van wijziging ' + w.id + ' (zaak ' + zaak.id + ').'
      : 'Het Kantoor heeft wijziging ' + w.id + ' ' + b.uitkomst + ' (zaak ' + zaak.id + ').', b.reden);
  });

  const vragen = kantoor.zaken
    .filter((z) => z.herkomst.dossierId === uit.id && openVraag(z)
      && !uit.wijzigingen.some((w) => w.id === z.herkomst.wijzigingId && w.status === 'ingetrokken'))
    .map((z) => ({ zaakId: z.id, wijzigingId: z.herkomst.wijzigingId, vraag: openVraag(z).vraag, door: openVraag(z).door }));
  const eerder = dossier.kantoorvragen || [];
  const vragenNieuw = canoniek(vragen) !== canoniek(eerder);
  if (!standNieuw && !besluiten && !vragenNieuw) return dossier;

  vragen.filter((v) => !eerder.some((x) => canoniek(x) === canoniek(v))).forEach((v) => {
    log(uit, 'kantoor', v.door.wie, wanneer, 'vraag-van-kantoor', 'Het Kantoor stuurde zaak ' + v.zaakId + ' terug met een vraag.', v.vraag);
  });
  uit.kantoorvragen = vragen;
  if (standNieuw && !besluiten) {
    const zaken = [...new Set(Object.keys(stand).filter((id) => canoniek(stand[id]) !== canoniek(oud[id] ?? null)).map((id) => stand[id].zaakId))];
    log(uit, 'regel', '', wanneer, 'besluit-verwerkt', 'De stand van het Kantoor is overgenomen in het dossier' + (zaken.length ? ' (zaak ' + zaken.join(', ') + ').' : '.'));
  }
  // Een oordeel over een open plek hoort bij de tekst die de ambtenaar zag; bij een nieuwe tekst begint zij opnieuw.
  uit.eisen.filter((e) => andereTekst.has(e.id)).forEach((e) => { e.plekken = []; e.signalen = []; });
  return herbereken(bundel, reken, uit);
}
return { stuurNaarKantoor: stuurNaarKantoor, besluitKantoor: besluitKantoor, voorbeeldKantoor: voorbeeldKantoor, verwerkBesluiten: verwerkBesluiten };
})();
/* ---- kern/meetbaar.js ---- */
__m["meetbaar.js"] = (function () {
// Meetbaar maken: open plekken vullen met een waarde, een letterlijk citaat en een zekerheid volgens
// vaste regels; de ambtenaar beslist. Geen taalmodel kiest hier iets: de ingespoten signaalgever levert
// alleen signalen. Zuiver: een dossier erin, een nieuw dossier eruit; geen klok, schijf of netwerk.
// De bundel is hier niet nodig: de eisteksten staan in het dossier.
// Concept, opgesteld met hulp van AI; geen juridisch advies.

const { KernFout } = __m["fout.js"];
const { magDefinitief, controleerDoor, controleerReden, nietDefinitief, tekstVan, log } = __m["poort.js"];
const { vindCitaat, zinnen, bronnenUitCorpus } = __m["bronnen.js"];
const { MEETREGELS, grootheidVan, plekVorm, waardenIn, waardeInTekst } = __m["meetregels.js"];

/** @typedef {import('./typen.js').Dossier} Dossier */
/** @typedef {import('./typen.js').Bron} Bron */
/** @typedef {import('./typen.js').Kandidaat} Kandidaat */

// Volgorde en zekerheid per soort bron (systeem/ONTWERP-MEETBAAR.md §5). De zekerheid zegt hoe sterk de
// bron is, niet of de waarde past: dat beoordeelt de ambtenaar.
const BRONVOLGORDE = ['inkoper', 'wet', 'norm', 'handreiking', 'beleid', 'voorwaarden', 'aanbesteding'];
const NORM = [85, 'Z-NORM', 'Een norm, handreiking, beleid of voorwaarden noemen de waarde'];
const ZEKERHEID = {
  inkoper: [80, 'Z-INKOPER', 'Een document van de inkoper noemt de waarde'],
  wet: [95, 'Z-WET', 'De wettekst noemt de waarde'],
  norm: NORM, handreiking: NORM, beleid: NORM, voorwaarden: NORM,
  aanbesteding: [55, 'Z-PRECEDENT', 'Alleen precedent: één eerdere aanbesteding noemt de waarde'],
};
const PRECEDENT_TWEE = [70, 'Z-PRECEDENT-TWEE', 'Alleen precedent: meer dan één eerdere aanbesteding noemt de waarde'];
const MAX_KANDIDATEN = 3;

const zekerheid = ([procent, regel, uitleg]) => ({ procent, regel, uitleg: `${uitleg} (${procent}%).` });

function mag(regel, bron) {
  if (regel.uitgesloten?.[bron.id] || !ZEKERHEID[bron.soort]) return false;
  return bron.soort === 'inkoper' || bron.soort === 'aanbesteding' || regel.bronIds.includes(bron.id);
}

// Documenten van dezelfde aanbesteding (zelfde kenmerk in de titel) tellen als één precedent.
const aanbesteding = (bron) => /kenmerk\s+(\d+)/i.exec(bron.titel)?.[1] ?? bron.id;

// De kandidaten voor één plek: per bron de beste zin, op volgorde van soort bron, afstand tot het kernwoord
// en daarna id van de bron, zodat dezelfde invoer altijd dezelfde uitvoer geeft.
function kandidatenVoor(grootheid, vorm, bronnen, zinnenVan) {
  const regel = MEETREGELS.find((m) => m.id === grootheid);
  const perBron = [];
  const precedenten = new Map();   // waarde -> aanbestedingen die haar noemen
  for (const bron of bronnen) {
    if (!mag(regel, bron)) continue;
    let beste = null;
    for (const { zin, plaats } of zinnenVan(bron)) {
      for (const { waarde, afstand } of waardenIn(grootheid, vorm, zin)) {
        if (!waardeInTekst(waarde, zin) || !vindCitaat(bron, zin)) continue;
        if (bron.soort === 'aanbesteding') precedenten.set(waarde, (precedenten.get(waarde) ?? new Set()).add(aanbesteding(bron)));
        if (!beste || afstand < beste.afstand) beste = { waarde, afstand, citaat: zin, plaats, bron };
      }
    }
    if (beste) perBron.push(beste);
  }
  perBron.sort((a, b) => BRONVOLGORDE.indexOf(a.bron.soort) - BRONVOLGORDE.indexOf(b.bron.soort)
    || a.afstand - b.afstand || (a.bron.id < b.bron.id ? -1 : 1));
  return perBron.slice(0, MAX_KANDIDATEN).map(({ waarde, citaat, plaats, bron }) => ({
    waarde,
    citaat,
    bron: { id: bron.id, titel: bron.titel, soort: bron.soort, plaats },
    zekerheid: zekerheid(bron.soort === 'aanbesteding' && precedenten.get(waarde).size > 1 ? PRECEDENT_TWEE : ZEKERHEID[bron.soort]),
  }));
}

// Wat de signaalgever teruggeeft wordt een Signaal en niets anders. Hij is altijd het taalmodel.
function signaalVan(s, plekId) {
  if (!tekstVan(s?.tekst)) return null;
  const uit = { van: 'taalmodel', soort: tekstVan(s.soort) || 'signaal', tekst: s.tekst.trim(), plekId };
  if (Number.isFinite(s.sterkte)) uit.sterkte = Math.max(0, Math.min(1, s.sterkte));
  return uit;
}

/**
 * Vult de open plekken van de gekozen eisen. Zie index.js (`maakMeetbaar`) voor het gedrag.
 * @returns {Promise<Dossier>}
 */
async function maakMeetbaar(bundel, dossier, middelen) {
  nietDefinitief(dossier);
  const { wanneer, signalen, eisIds, haalBronnen } = middelen ?? {};
  if (!tekstVan(wanneer)) throw new KernFout('door-ongeldig', 'Geef het tijdstip mee (middelen.wanneer).');
  // Zonder bronnen valt er niets voor te stellen. Dat zegt de kern, in plaats van stil alle plekken open te laten.
  // Een lege lijst die de aanroeper zelf meegeeft blijft mogen: dan is "er zijn geen bronnen" zijn eigen keuze.
  let bronnen = middelen?.bronnen;
  if (!Array.isArray(bronnen)) {
    if (typeof haalBronnen !== 'function') {
      throw new KernFout('geen-bronnen', 'Geen bronnen beschikbaar. Geef bronnen mee (middelen.bronnen) of een functie die ze ophaalt (middelen.haalBronnen).');
    }
    try {
      const opgehaald = await haalBronnen();
      bronnen = Array.isArray(opgehaald) ? opgehaald : bronnenUitCorpus(opgehaald);
    } catch (e) {
      throw new KernFout('geen-bronnen', 'Geen bronnen beschikbaar: ophalen is mislukt (' + String(e?.message || e) + ').');
    }
    if (!bronnen.length) throw new KernFout('geen-bronnen', 'Geen bronnen beschikbaar: de opgehaalde lijst is leeg.');
  }
  const uit = structuredClone(dossier);

  const knip = new Map();
  const zinnenVan = (bron) => {
    if (!knip.has(bron)) knip.set(bron, bron.passages.flatMap((p) => zinnen(p.tekst).map((zin) => ({ zin, plaats: p.plaats ?? '' }))));
    return knip.get(bron);
  };
  const gezocht = new Map();   // grootheid + vorm -> kandidaten
  const grootheden = new Set();
  const gevuld = [];
  let open = 0;
  let zonderRegel = 0;

  for (const eis of uit.eisen) {
    if (eis.status !== 'gekozen' || (eisIds && !eisIds.includes(eis.id))) continue;
    for (const plek of eis.plekken) {
      if (plek.oordeel) continue;
      const vorige = plek.citaat;
      plek.grootheid = grootheidVan(eis, plek);
      let kandidaten = [];
      if (plek.grootheid) {
        grootheden.add(plek.grootheid);
        const vorm = plekVorm(eis, plek);
        const sleutel = `${plek.grootheid} ${vorm.alleenGetal} ${vorm.eenheden}`;
        if (!gezocht.has(sleutel)) gezocht.set(sleutel, kandidatenVoor(plek.grootheid, vorm, bronnen, zinnenVan));
        kandidaten = structuredClone(gezocht.get(sleutel));
      } else zonderRegel++;
      const [eerste, ...alternatieven] = kandidaten;
      Object.assign(plek, eerste
        ? { status: 'voorgesteld', ...eerste, alternatieven }
        : { status: 'open', waarde: null, citaat: null, bron: null, zekerheid: null, alternatieven });
      // Vraagt de plek dagen en tijden en geeft de meetregel alleen tijden, dan is het voorstel maar half.
      if (eerste && /\bdagen en tijden\b/.test(plek.label)) plek.onvolledig = 'Het voorstel noemt alleen de tijden. Vul zelf de dagen aan (eigen waarde).';
      else delete plek.onvolledig;
      // Een signaal over een vorig voorstel zegt niets over het nieuwe.
      if (plek.citaat !== vorige) eis.signalen = eis.signalen.filter((s) => !(s.van === 'taalmodel' && s.plekId === plek.id));
      if (eerste) gevuld.push({ eis, plek });
      else open++;
    }
  }

  log(uit, 'regel', '', wanneer, 'plek-gevuld', `${gevuld.length} open plekken kregen een voorstel met citaat; ${open} bleven open, waarvan ${zonderRegel} zonder meetregel.`);
  for (const regel of MEETREGELS.filter((m) => m.uitgesloten && grootheden.has(m.id))) {
    for (const [id, waarom] of Object.entries(regel.uitgesloten)) {
      if (bronnen.some((b) => b.id === id)) log(uit, 'regel', '', wanneer, 'plek-gevuld', `Bron ${id} is niet gebruikt voor "${regel.naam}".`, waarom);
    }
  }

  if (typeof signalen !== 'function') log(uit, 'taalmodel', '', wanneer, 'niet-gedraaid', 'Signalen zijn niet gedraaid.', 'Er is geen signaalgever aangesloten.');
  else {
    for (const { eis, plek } of gevuld) {
      try {
        const antwoord = await signalen(structuredClone({ eis, plekId: plek.id, waarde: plek.waarde, citaat: plek.citaat }));
        if (!Array.isArray(antwoord)) throw new Error('De signaalgever gaf geen lijst terug.');
        const nieuw = antwoord.map((s) => signaalVan(s, plek.id)).filter(Boolean);
        eis.signalen = eis.signalen.filter((s) => !(s.van === 'taalmodel' && s.plekId === plek.id)).concat(nieuw);
      } catch (e) {
        log(uit, 'taalmodel', '', wanneer, 'niet-gedraaid', 'Signalen zijn niet (volledig) gedraaid.', String(e?.message || e));
        break;
      }
    }
  }
  uit.poort = magDefinitief(uit);
  return uit;
}

/**
 * Legt het oordeel van de ambtenaar over één open plek vast. Zie index.js (`beoordeelPlek`).
 * @returns {Dossier}
 */
function beoordeelPlek(bundel, dossier, plekId, oordeel) {
  nietDefinitief(dossier);
  const o = oordeel ?? {};
  const wie = controleerDoor(o.door);
  const uit = structuredClone(dossier);
  const plek = uit.eisen.flatMap((e) => e.plekken).find((p) => p.id === plekId);
  if (!plek) throw new KernFout('plek-onbekend', `Deze open plek bestaat niet: ${plekId}`);
  if (!['akkoord', 'eigen-waarde', 'afgewezen'].includes(o.oordeel)) {
    throw new KernFout('oordeel-ongeldig', 'Het oordeel moet akkoord, eigen-waarde of afgewezen zijn.');
  }
  if (o.oordeel === 'akkoord' && !(plek.waarde && plek.citaat)) throw new KernFout('geen-voorstel', 'Er is geen voorstel om mee akkoord te gaan.');
  const reden = o.oordeel === 'akkoord' ? tekstVan(o.reden) : controleerReden(o.reden);
  if (o.oordeel === 'eigen-waarde') {
    if (!tekstVan(o.waarde)) throw new KernFout('waarde-verplicht', 'Geef de waarde op.');
    Object.assign(plek, { waarde: o.waarde.trim(), citaat: null, bron: null, zekerheid: null });
  }
  plek.status = o.oordeel;
  plek.oordeel = { oordeel: o.oordeel, reden, door: wie };
  log(uit, wie.rol, wie.wie, wie.wanneer, 'plek-beoordeeld',
    `Open plek ${plekId}: ${o.oordeel}${o.oordeel === 'afgewezen' ? '' : ` (${plek.waarde})`}.`, reden);
  uit.poort = magDefinitief(uit);
  return uit;
}
return { maakMeetbaar: maakMeetbaar, beoordeelPlek: beoordeelPlek };
})();
/* ---- kern/export/gemeen.js ---- */
__m["export/gemeen.js"] = (function () {
// Wat het document en de bestandsvormen delen: open plekken herkennen, datums en vaste teksten.

// Een open plek zoals hij in de tekst van een eis staat. De haakjes laten `split` de plek bewaren.
const PLEK = /(\[INVULLEN:[^\]]*\])/;

/** Knipt tekst in gewone stukken en open plekken, zodat een weergave de plekken kan markeren. */
function stukken(tekst) {
  return String(tekst).split(PLEK).map((t, i) => ({ tekst: t, plek: i % 2 === 1 })).filter((s) => s.tekst);
}

/** '2026-12-10T09:30:00.000Z' wordt '10-12-2026 09:30 UTC'. De kern rekent geen tijdzones om. */
function datumNl(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}:\d{2}).*?(Z)?$)?/.exec(String(iso));
  return m ? m[3] + '-' + m[2] + '-' + m[1] + (m[4] ? ' ' + m[4] + (m[5] ? ' UTC' : '') : '') : String(iso);
}

const ERNST = { blokkeert: 'Houdt definitief tegen', 'let-op': 'Let op', info: 'Ter informatie' };
const GEEN_BRON = 'geen bron opgegeven';

function kopregel(document) {
  return 'kenmerk ' + document.kenmerk + (document.datum ? ' · ' + datumNl(document.datum) : '');
}
return { stukken: stukken, datumNl: datumNl, ERNST: ERNST, GEEN_BRON: GEEN_BRON, kopregel: kopregel };
})();
/* ---- kern/document.js ---- */
__m["document.js"] = (function () {
// Van dossier naar `Document`: de ene structuur waaruit scherm, Word, HTML, Markdown en CSV komen.
// Dit is de enige plek die telt. Alles komt uit het dossier zoals het is opgeslagen; er wordt niets
// opnieuw uitgerekend. Uit de bundel komen alleen vaste teksten (de aanhef en het slot van de overeenkomst,
// de namen van de niveaus); de versie in de voetnoot is die waarmee het dossier is gerekend.
// Concept, opgesteld met hulp van AI; geen juridisch advies.

const { KernFout } = __m["fout.js"];
const { stukken, datumNl } = __m["export/gemeen.js"];

/** @typedef {import('./typen.js').Dossier} Dossier */
/** @typedef {import('./typen.js').Document} Document */

const DEELSOORTEN = ['samenvatting', 'niveau', 'aanhef', 'eisen', 'ondertekening', 'afgevallen', 'wijzigingen', 'open-punten', 'verantwoording', 'logboek'];
const ONDERDEEL = { contract: 'contract', pve: 'programma van eisen', geschiktheid: 'geschiktheidseis', gunning: 'gunningscriterium' };
const OORDEEL = { rechtmatig: 'rechtmatig verklaard', 'niet-beoordeeld': 'nog niet beoordeeld', 'bij-kantoor': 'ligt bij het Kantoor', afgewezen: 'afgewezen' };

const tekstVan = (x) => (typeof x === 'string' ? x.trim() : '');
const heeftWaarde = (plek) => plek.status === 'akkoord' || plek.status === 'eigen-waarde';
const alinea = (tekst) => ({ soort: 'alinea', tekst });
const melding = (ernst, tekst) => ({ soort: 'melding', ernst, tekst });
const lijst = (punten) => (punten.length ? [{ soort: 'lijst', punten }] : []);
const tabel = (kolommen, rijen, leeg) => (rijen.length ? [{ soort: 'tabel', kolommen, rijen }] : [alinea(leeg)]);
const aantal = (n, een, meer) => n + ' ' + (n === 1 ? een : meer);

// Een ingevulde waarde op de plaats van de open plek. Staat de eenheid al achter de plek ("[INVULLEN: aantal]
// maanden") en eindigt de waarde op dezelfde eenheid ("6 maanden"), dan komt alleen het getal in de tekst.
function waardeOpPlek(waarde, vervolg) {
  const na = /^\s*([^\s.,;:()]+)/.exec(vervolg || ''), delen = String(waarde).trim().split(/\s+/);
  if (na && delen.length > 1 && delen[delen.length - 1].toLowerCase() === na[1].toLowerCase()) return delen.slice(0, -1).join(' ');
  return String(waarde).trim();
}

/** De tellingen van het document, met één zin die een scherm letterlijk kan tonen. */
function tel(gekozen, af) {
  const rm = (status) => gekozen.filter((e) => e.rechtmatigheid.status === status).length;
  const toegevoegd = gekozen.filter((e) => e.herkomst === 'toegevoegd').length;
  const weggehaald = af.filter((e) => e.regel === 'wijziging' && e.herkomst === 'bibliotheek').length;
  const afgewezen = rm('afgewezen'), nogNiet = gekozen.length - rm('rechtmatig') - afgewezen;
  const uit = {
    gekozen: gekozen.length,
    uitBibliotheek: gekozen.length - toegevoegd,
    toegevoegd,
    afgevallen: af.length,
    weggehaald,
    nietVanToepassing: af.length - weggehaald,
    openPlekken: gekozen.reduce((t, e) => t + e.plekken.filter((p) => !heeftWaarde(p)).length, 0),
    nietRechtmatig: nogNiet + afgewezen,
    nogNietBeoordeeld: nogNiet,
    afgewezenDoorKantoor: afgewezen,
    zonderOpenbareBron: gekozen.filter((e) => e.herkomst === 'bibliotheek' && e.bronOpenbaar === false).length,
  };
  uit.zin = aantal(uit.gekozen, 'eis geldt', 'eisen gelden') + (toegevoegd
    ? ': ' + uit.uitBibliotheek + ' uit de bibliotheek en ' + toegevoegd + ' die u toevoegde.'
    : uit.gekozen ? ', alle uit de bibliotheek.' : '.');
  uit.uitleg = [
    weggehaald ? aantal(weggehaald, 'eis is', 'eisen zijn') + ' weggehaald met een reden.' : '',
    uit.nietVanToepassing ? aantal(uit.nietVanToepassing, 'eis uit de bibliotheek is', 'eisen uit de bibliotheek zijn') + ' op deze tender niet van toepassing.' : '',
    !gekozen.length ? '' : nogNiet ? nogNiet + ' van de ' + aantal(uit.gekozen, 'eis', 'eisen') + ' ' + (nogNiet === 1 ? 'is' : 'zijn') + ' nog niet door het Kantoor beoordeeld.'
      : 'Het Kantoor heeft ' + (afgewezen ? uit.gekozen - afgewezen + ' van de ' + uit.gekozen + ' eisen' : 'alle eisen') + ' beoordeeld en rechtmatig verklaard.',
    afgewezen ? aantal(afgewezen, 'eis heeft', 'eisen heeft') + ' het Kantoor afgewezen.' : '',
    uit.openPlekken ? 'Op ' + aantal(uit.openPlekken, 'plek', 'plekken') + ' moet nog iets worden ingevuld.' : '',
    uit.zonderOpenbareBron ? aantal(uit.zonderOpenbareBron, 'eis heeft', 'eisen hebben') + ' nog geen openbare bron (eigen afleiding van het projectteam).' : '',
  ].filter(Boolean);
  return uit;
}

function voetnootBij(p) {
  if (p.status === 'akkoord') {
    return p.waarde + ': "' + p.citaat + '" (' + p.bron.titel + (p.bron.plaats ? ', ' + p.bron.plaats : '') +
      '; zekerheid ' + p.zekerheid.procent + '% volgens regel ' + p.zekerheid.regel + '; akkoord van ' + p.oordeel.door.wie + ')';
  }
  if (p.status === 'eigen-waarde') return p.waarde + ': eigen waarde van ' + p.oordeel.door.wie + ' (' + p.oordeel.reden + ')';
  if (p.status === 'voorgesteld') {
    return 'Voorstel voor "' + p.label + '", nog niet beoordeeld: ' + p.waarde + ' ("' + p.citaat + '", ' + p.bron.titel + ', zekerheid ' + p.zekerheid.procent + '%)';
  }
  return null;
}

// De leden met de geldende waarden. Een voorstel zonder oordeel blijft '[INVULLEN: …]' (Y6).
// Een plek wordt op lid én label gezocht, zodat een waarde nooit op een andere open plek belandt.
function ledenMetWaarden(eis) {
  const voetnoten = [];
  const leden = eis.tekst.map((lid, i) => {
    const over = eis.plekken.filter((p) => p.lid === i), delen = stukken(lid);
    return delen.map((s, si) => {
      if (!s.plek) return s.tekst;
      const label = s.tekst.slice('[INVULLEN:'.length, -1).trim();
      const n = over.findIndex((p) => p.label === label);
      if (n < 0) return s.tekst;
      const p = over.splice(n, 1)[0], noot = voetnootBij(p);
      if (noot) voetnoten.push(noot);
      return heeftWaarde(p) ? waardeOpPlek(p.waarde, delen[si + 1] && !delen[si + 1].plek ? delen[si + 1].tekst : '') : s.tekst;
    }).join('');
  });
  return { leden, voetnoten };
}

function markeringVan(eis) {
  const r = eis.rechtmatigheid.status, delen = [];
  if (eis.herkomst === 'toegevoegd') delen.push('toegevoegd');
  if (r === 'niet-beoordeeld') delen.push('nog niet door het Kantoor beoordeeld');
  if (r === 'bij-kantoor') delen.push('ligt bij het Kantoor');
  if (r === 'afgewezen') delen.push('afgewezen door het Kantoor');
  return delen.join(', ');
}

// De eisen per hoofdstuk, in de volgorde van het dossier; bijlagen komen na alle artikelen. Een bijlage houdt
// haar eigen letter (zoals in het Word-sjabloon en in de verwijzingen "bijlage C"): kop "Bijlagen", nummer 'A',
// leden A.1, A.2. De letter komt uit de titel, zodat zij gelijk blijft als een andere bijlage afvalt.
function eisBlokken(gekozen) {
  const opVolgorde = [...gekozen.filter((e) => e.soort !== 'bijlage'), ...gekozen.filter((e) => e.soort === 'bijlage')];
  const hoofdstukken = [...new Set(opVolgorde.map((e) => e.hoofdstuk))];
  return hoofdstukken.flatMap((h, hi) => {
    const eisen = opVolgorde.filter((e) => e.hoofdstuk === h);
    const letters = eisen.map((e) => (e.soort === 'bijlage' ? /^Bijlage ([A-Z]+):\s*(.+)$/.exec(e.titel) : null));
    const bijlagen = eisen.length > 0 && letters.every(Boolean);
    return [
      { soort: 'kop', tekst: bijlagen ? 'Bijlagen' : (hi + 1) + '. ' + h.replace('continuiteit', 'continuïteit') },
      ...eisen.map((e, ei) => ({
        soort: 'eis',
        eis: { id: e.id, nummer: bijlagen ? letters[ei][1] : (hi + 1) + '.' + (ei + 1), titel: bijlagen ? letters[ei][2] : e.titel, bron: e.bron,
          bronOpenbaar: e.bronOpenbaar !== false, vorm: e.vorm, reden: e.reden, markering: markeringVan(e), ...ledenMetWaarden(e) },
      })),
    ];
  });
}

function watVan(w) {
  return w.soort + (w.eisId ? ' ' + w.eisId : '') + (w.eis ? ' "' + w.eis.titel + '"' : '') +
    (w.naar ? ' naar ' + w.naar : '') + (w.wijzigingId ? ' ' + w.wijzigingId : '');
}

/**
 * @param {object} bundel    Alleen voor vaste teksten; zie de kop van dit bestand.
 * @param {Dossier} dossier
 * @param {{delen?: string[]}} [opties]
 * @returns {Document}
 */
function maakDocument(bundel, dossier, opties) {
  const wil = (opties && opties.delen) || DEELSOORTEN;
  const onbekend = wil.filter((s) => !DEELSOORTEN.includes(s));
  if (onbekend.length) throw new KernFout('deel-onbekend', 'Onbekend deel van het document: ' + onbekend.join(', ') + '.');

  const gekozen = dossier.eisen.filter((e) => e.status === 'gekozen');
  const af = dossier.eisen.filter((e) => e.status === 'afgevallen');
  const n = dossier.niveau, inv = dossier.invoer, redenen = dossier.poort.redenen;
  const tellingen = tel(gekozen, af);
  const vragen = new Map();
  gekozen.forEach((e) => e.openVragen.forEach((v) => vragen.set(v, [...(vragen.get(v) || []), e.titel])));
  // De vaste teksten van de overeenkomst (contracten/generator/bron/sjabloon.yaml), met de gegevens van deze tender.
  const teksten = bundel.teksten, ov = teksten.overeenkomst;
  const waarden = { aankoop: tekstVan(inv.naam) || '[INVULLEN: naam van de aankoop]', opdrachtgever: tekstVan(inv.organisatie) || '[INVULLEN: naam opdrachtgever]',
    niveau: String(n.geldend), niveaunaam: teksten.namen.seal[n.geldend] };
  const vul = (tekst) => String(tekst).replace(/\{\{(\w+)\}\}/g, (heel, sleutel) => (sleutel in waarden ? waarden[sleutel] : heel));
  const vastgesteld = dossier.logboek.filter((r) => r.actie === 'definitief'), definitief = vastgesteld.length ? vastgesteld : null;
  const openPunten = [
    ...redenen.map((r) => (r.blokkeert ? 'Houdt definitief tegen: ' : 'Let op: ') + r.tekst),
    ...[...vragen].map(([v, titels]) => 'Open vraag "' + v + '" bij: ' + titels.join(', ') + '.'),
    ...gekozen.flatMap((e) => e.signalen.map((s) => 'Signaal bij "' + e.titel + '" (' + s.van + ', beslist niets): ' + s.tekst)),
  ];

  const inhoud = {
    samenvatting: ['Samenvatting', [
      alinea((tekstVan(inv.organisatie) || 'De opdrachtgever') + ' koopt in: ' + (tekstVan(inv.naam) || 'nog geen naam opgegeven') + '.'),
      alinea('Beschermingsniveau SEAL-' + n.geldend + (n.streef > n.geldend ? ' (niveau ' + n.streef + ' weegt mee bij de gunning)' : '') + '. ' +
        tellingen.zin),
      ...lijst(tellingen.uitleg),
      ...(n.voorlopig ? [melding('let-op', teksten.document.voorlopig)] : []),
      ...dossier.logboek.filter((r) => r.actie === 'definitief').map((r) => alinea(r.tekst.replace(/\.$/, '') + ' op ' + datumNl(r.wanneer) + '.')),
      ...redenen.filter((r) => r.blokkeert).map((r) => melding('blokkeert', r.tekst)),
    ]],
    niveau: ['Hoe het niveau is bepaald', [
      ...n.uitleg.map(alinea),
      ...n.meldingen.map((m) => melding(m.ernst, m.tekst)),
      ...tabel(['Stap', 'Regel', 'Uitkomst', 'Reden', 'Bron'], n.stappen.map((s) => [s.stap, s.regel, s.uitkomst, s.reden, s.bron]), 'Geen stappen vastgelegd.'),
    ]],
    aanhef: [vul(ov.titel), [
      ...ov.aanhef.map((r) => alinea(vul(r))),
      { soort: 'kop', tekst: 'Overwegende dat' },
      ...lijst(ov.overwegingen.map(vul)),
    ]],
    eisen: ['Eisen (' + tellingen.gekozen + ')', eisBlokken(gekozen)],
    ondertekening: ['Ondertekening', [
      ...(definitief ? definitief.map((r) => alinea(r.tekst.replace(/\.$/, '') + ' op ' + datumNl(r.wanneer) + '.')) : [melding('let-op', teksten.document.concept_niet_tekenen)]),
      ...ov.slot.map((r) => alinea(vul(r))),
      ...tabel(['', 'Opdrachtgever', 'Leverancier'], [
        ['Naam', '[INVULLEN: naam]', '[INVULLEN: naam]'], ['Functie', '[INVULLEN: functie]', '[INVULLEN: functie]'],
        ['Datum', '[INVULLEN: datum]', '[INVULLEN: datum]'], ['Handtekening', '', ''],
      ], ''),
    ]],
    afgevallen: ['Eisen die voor deze tender niet gelden (' + tellingen.afgevallen + ')',
      tabel(['Id', 'Eis', 'Regel', 'Reden', 'Bron'], af.map((e) => [e.id, e.titel, e.regel, e.reden, e.bron]), 'Geen eis is afgevallen.')],
    wijzigingen: ['Wijzigingen met reden (' + dossier.wijzigingen.length + ')',
      tabel(['Nr', 'Wat', 'Soort reden', 'Reden', 'Wie', 'Wanneer', 'Status'], dossier.wijzigingen.map((w) => [
        w.id, watVan(w), w.redenSoort, w.reden, w.door.wie + ' (' + w.door.rol + ')', datumNl(w.door.wanneer), w.status + (w.zaakId ? ' (zaak ' + w.zaakId + ')' : ''),
      ]), 'Er zijn geen wijzigingen.')],
    'open-punten': ['Open punten', openPunten.length ? lijst(openPunten) : [alinea('Er zijn geen open punten.')]],
    verantwoording: ['Verantwoording per eis',
      tabel(['Id', 'Eis', 'Onderdeel', 'Bron', 'Regel', 'Beoordeling door het Kantoor'],
        gekozen.map((e) => [e.id, e.titel, ONDERDEEL[e.vorm] || e.vorm, e.bron, e.regel, OORDEEL[e.rechtmatigheid.status] || e.rechtmatigheid.status]), 'Geen eis is gekozen.')],
    logboek: ['Logboek', tabel(['Wanneer', 'Wie', 'Wat', 'Reden'],
      dossier.logboek.map((r) => [datumNl(r.wanneer), r.naam ? r.naam + ' (' + r.wie + ')' : r.wie, r.tekst, r.reden || '']), 'Het logboek is leeg.')],
  };

  return {
    titel: 'Eisenset ' + (tekstVan(inv.naam) || dossier.id) + ', SEAL-' + n.geldend,
    kenmerk: dossier.id,
    status: dossier.status,
    stempel: dossier.status === 'definitief' ? 'DEFINITIEF' : 'CONCEPT',
    voorlopig: !!n.voorlopig,
    aanZet: dossier.poort.aanZet || 'ambtenaar',
    datum: dossier.logboek.length ? dossier.logboek[dossier.logboek.length - 1].wanneer : '',
    tellingen,
    delen: DEELSOORTEN.filter((s) => wil.includes(s)).map((s) => ({ soort: s, titel: inhoud[s][0], blokken: inhoud[s][1] })),
    voetnoot: (dossier.status === 'definitief' ? 'Opgesteld' : 'Concept, opgesteld') + ' met hulp van AI; geen juridisch advies. Gegevensbundel ' + dossier.bundel +
      '. Geen taalmodel besliste over niveau, eisen of waarden.',
  };
}
return { maakDocument: maakDocument };
})();
/* ---- kern/export/markdown.js ---- */
__m["export/markdown.js"] = (function () {
// Van Document naar Markdown. Regels die met '#### ' beginnen zijn precies de eisen.

const { ERNST, GEEN_BRON, kopregel } = __m["export/gemeen.js"];

// Tekst uit het dossier mag de opbouw niet veranderen: geen eigen regels, koppen of HTML.
const veilig = (t) => String(t == null ? '' : t).replace(/\s*[\r\n]+\s*/g, ' ').replace(/</g, '&lt;');
const alinea = (t) => veilig(t).replace(/^(\s*)([#>])/, '$1\\$2');
const cel = (t) => veilig(t).replace(/\|/g, '\\|');
const rij = (cellen) => '| ' + cellen.map(cel).join(' | ') + ' |';

const BLOK = {
  kop: (b) => ['### ' + veilig(b.tekst), ''],
  alinea: (b) => [alinea(b.tekst), ''],
  melding: (b) => ['> **' + ERNST[b.ernst] + ':** ' + veilig(b.tekst), ''],
  lijst: (b) => [...b.punten.map((p) => '- ' + veilig(p)), ''],
  tabel: (b) => [rij(b.kolommen), '|' + b.kolommen.map(() => '---').join('|') + '|', ...b.rijen.map(rij), ''],
  eis: ({ eis: e }) => [
    '#### ' + veilig(e.nummer + ' ' + e.titel) + (e.markering ? ' _(' + veilig(e.markering) + ')_' : ''), '',
    ...e.leden.map((l, i) => (i + 1) + '. ' + veilig(l)), '',
    '_Bron: ' + veilig(e.bron || GEEN_BRON) + '_', '',
    'Waarom deze eis geldt: ' + veilig(e.reden), '',
    ...(e.voetnoten.length ? [...e.voetnoten.map((v) => '- ' + veilig(v)), ''] : []),
  ],
};

function naarMarkdown(document) {
  const regels = ['# ' + veilig(document.titel), '', '**' + document.stempel + '** · ' + veilig(kopregel(document)), ''];
  document.delen.forEach((d) => {
    regels.push('## ' + veilig(d.titel), '');
    d.blokken.forEach((b) => regels.push(...BLOK[b.soort](b)));
  });
  regels.push('---', alinea(document.voetnoot), '');
  return regels.join('\n');
}
return { naarMarkdown: naarMarkdown };
})();
/* ---- kern/export/csv.js ---- */
__m["export/csv.js"] = (function () {
// Van Document naar CSV: één regel per eis, eerst de gekozen eisen, dan de afgevallen eisen.
// Het bestand begint met een BOM, zodat Excel de accenten goed leest.

const KOLOMMEN = ['id', 'nummer', 'eis', 'status', 'regel_of_markering', 'reden', 'bron', 'tekst'];

// Eén eis is altijd één regel. Een cel die een formule zou worden, krijgt een apostrof ervoor.
function veld(x) {
  let t = String(x == null ? '' : x).replace(/[\r\n]+/g, ' ');
  if (/^[=+\-@\t]/.test(t)) t = "'" + t;
  return /[";,]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t;
}

function naarCsv(document) {
  const regels = [KOLOMMEN];
  document.delen.forEach((d) => d.blokken.forEach((b) => {
    if (d.soort === 'eisen' && b.soort === 'eis') {
      const e = b.eis;
      regels.push([e.id, e.nummer, e.titel, 'gekozen', e.markering, e.reden, e.bron, e.leden.join(' ')]);
    }
    if (d.soort === 'afgevallen' && b.soort === 'tabel') {
      const kolom = (rij, naam) => rij[b.kolommen.indexOf(naam)];
      b.rijen.forEach((r) => regels.push([kolom(r, 'Id'), '', kolom(r, 'Eis'), 'afgevallen', kolom(r, 'Regel'), kolom(r, 'Reden'), kolom(r, 'Bron'), '']));
    }
  }));
  return '﻿' + regels.map((r) => r.map(veld).join(',')).join('\r\n') + '\r\n';
}
return { naarCsv: naarCsv };
})();
/* ---- kern/export/html.js ---- */
__m["export/html.js"] = (function () {
// Van Document naar één printbare HTML-pagina zonder externe verwijzingen.
// Kleuren volgen de Rijksoverheid-stijl van de site (Rijksoverheid-vormgeving).

const { stukken, ERNST, GEEN_BRON, kopregel } = __m["export/gemeen.js"];

const STIJL = `
@page{size:A4;margin:20mm 18mm}
body{font:16px/1.5 "Source Sans 3",Calibri,"Segoe UI",Arial,sans-serif;color:#000;background:#fff;max-width:52rem;margin:2rem auto;padding:0 1rem;overflow-wrap:break-word}
h1,h2,h3,h4{color:#154273;line-height:1.25;break-after:avoid}
h4{margin-bottom:.25rem}
mark{background:#ffe600;color:#000;print-color-adjust:exact;-webkit-print-color-adjust:exact}
.stempel{display:inline-block;border:3px solid;padding:.1rem .75rem;font-weight:700;letter-spacing:.15em;color:#d52b1e}
.definitief .stempel{color:#39870c}
.melding{border-left:4px solid #d52b1e;background:#ffe2da;padding:.4rem .75rem;print-color-adjust:exact;-webkit-print-color-adjust:exact}
.melding--let-op{border-color:#ffb612;background:#fff4df}
.melding--info{border-color:#007bc7;background:#e2eaf7}
.tabelwrap{overflow-x:auto}
table{border-collapse:collapse;width:100%;font-size:.8em}
th,td{border:1px solid #999;padding:.25rem .4rem;text-align:left;vertical-align:top}
th{background:#e6e6e6}
tr{break-inside:avoid}
article{break-inside:avoid;margin:1rem 0}
article ol{margin:.25rem 0}
.klein{color:#535353;font-size:.85em;margin:.25rem 0}
.paginastempel{display:none}
@media print{
  body{margin:0;max-width:none;padding:0;font-size:10.5pt}
  .tabelwrap{overflow:visible}
  .concept .paginastempel{display:block;position:fixed;top:45%;left:0;right:0;text-align:center;transform:rotate(-30deg);font-size:80pt;font-weight:700;color:rgba(213,43,30,.13);pointer-events:none;print-color-adjust:exact;-webkit-print-color-adjust:exact}
}`;

const esc = (t) => String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const metPlekken = (t) => stukken(t).map((s) => (s.plek ? '<mark>' + esc(s.tekst) + '</mark>' : esc(s.tekst))).join('');
const reeks = (tag, items) => items.map((x) => '<' + tag + '>' + x + '</' + tag + '>').join('');

const BLOK = {
  kop: (b) => '<h3>' + esc(b.tekst) + '</h3>',
  alinea: (b) => '<p>' + esc(b.tekst) + '</p>',
  melding: (b) => '<p class="melding melding--' + esc(b.ernst) + '"><strong>' + ERNST[b.ernst] + ':</strong> ' + esc(b.tekst) + '</p>',
  lijst: (b) => '<ul>' + reeks('li', b.punten.map(esc)) + '</ul>',
  tabel: (b) => '<div class="tabelwrap"><table><thead><tr>' + reeks('th', b.kolommen.map(esc)) + '</tr></thead><tbody>' +
    reeks('tr', b.rijen.map((r) => reeks('td', r.map(metPlekken)))) + '</tbody></table></div>',
  eis: ({ eis: e }) => '<article data-eis="' + esc(e.id) + '"><h4>' + esc(e.nummer + ' ' + e.titel) +
    (e.markering ? ' <small>(' + esc(e.markering) + ')</small>' : '') + '</h4><ol>' + reeks('li', e.leden.map(metPlekken)) + '</ol>' +
    '<p class="klein">Bron: ' + esc(e.bron || GEEN_BRON) + '</p><p class="klein">Waarom deze eis geldt: ' + esc(e.reden) + '</p>' +
    (e.voetnoten.length ? '<ul class="klein">' + reeks('li', e.voetnoten.map(esc)) + '</ul>' : '') + '</article>',
};

function naarHtml(document) {
  return [
    '<!doctype html>',
    '<html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">',
    '<title>' + esc(document.titel) + '</title><style>' + STIJL + '</style></head>',
    '<body class="' + esc(document.status) + '"><div class="paginastempel">' + esc(document.stempel) + '</div>',
    '<h1>' + esc(document.titel) + '</h1>',
    '<p><span class="stempel">' + esc(document.stempel) + '</span> ' + esc(kopregel(document)) + '</p>',
    ...document.delen.map((d) => '<section data-deel="' + esc(d.soort) + '"><h2>' + esc(d.titel) + '</h2>\n' +
      d.blokken.map((b) => BLOK[b.soort](b)).join('\n') + '</section>'),
    '<hr><p class="klein">' + esc(document.voetnoot) + '</p></body></html>',
    '',
  ].join('\n');
}
return { naarHtml: naarHtml };
})();
/* ---- kern/export/zip.js ---- */
__m["export/zip.js"] = (function () {
// Een zip zonder compressie, genoeg voor een Word-bestand. Vaste datum (1-1-1980): geen klok,
// dus dezelfde inhoud geeft dezelfde bytes.

const CRC_TABEL = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

function crc32(bytes) {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) c = CRC_TABEL[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

const DATUM = 0x21;      // 1980-01-01 in DOS-vorm
const UTF8 = 0x0800;     // vlag: bestandsnamen zijn UTF-8

// Een kop van een zip-record: elk paar is [aantal bytes, waarde], alles little-endian.
function kop(velden) {
  const uit = new Uint8Array(velden.reduce((t, [n]) => t + n, 0));
  const zicht = new DataView(uit.buffer);
  let plek = 0;
  velden.forEach(([n, waarde]) => {
    if (n === 2) zicht.setUint16(plek, waarde, true); else zicht.setUint32(plek, waarde, true);
    plek += n;
  });
  return uit;
}

function plak(delen) {
  const uit = new Uint8Array(delen.reduce((t, d) => t + d.length, 0));
  let plek = 0;
  delen.forEach((d) => { uit.set(d, plek); plek += d.length; });
  return uit;
}

/**
 * @param {[string, string][]} bestanden  Paren [pad in de zip, tekst]; de tekst wordt UTF-8.
 * @returns {Uint8Array}
 */
function maakZip(bestanden) {
  const codeer = new TextEncoder();
  const lokaal = [], register = [];
  let begin = 0;
  bestanden.forEach(([pad, tekst]) => {
    const naam = codeer.encode(pad), inhoud = codeer.encode(tekst);
    // Versie, vlag, methode 0 (opslaan), tijd, datum, crc, grootte (twee keer), lengte van naam en extra.
    const gedeeld = [[2, 20], [2, UTF8], [2, 0], [2, 0], [2, DATUM], [4, crc32(inhoud)], [4, inhoud.length], [4, inhoud.length], [2, naam.length], [2, 0]];
    lokaal.push(kop([[4, 0x04034b50], ...gedeeld]), naam, inhoud);
    register.push(kop([[4, 0x02014b50], [2, 20], ...gedeeld, [2, 0], [2, 0], [2, 0], [4, 0], [4, begin]]), naam);
    begin += 30 + naam.length + inhoud.length;
  });
  const grootte = register.reduce((t, d) => t + d.length, 0);
  const slot = kop([[4, 0x06054b50], [2, 0], [2, 0], [2, bestanden.length], [2, bestanden.length], [4, grootte], [4, begin], [2, 0]]);
  return plak([...lokaal, ...register, slot]);
}
return { crc32: crc32, maakZip: maakZip };
})();
/* ---- kern/export/docx.js ---- */
__m["export/docx.js"] = (function () {
// Van Document naar een Word-bestand, zonder afhankelijkheden. De stijl 'Artikel' staat alleen op
// de kop van een eis. Open plekken zijn geel; de stempel staat in de koptekst van elke pagina.
// De volgorde van elementen binnen pPr, rPr en tblPr volgt het schema: Word weigert een andere.

const { stukken, ERNST, GEEN_BRON, kopregel } = __m["export/gemeen.js"];
const { maakZip } = __m["export/zip.js"];

const BLAUW = '154273', ROOD = 'D52B1E', GROEN = '39870C', GRIJS = '535353';
const TEKSTBREEDTE = 9638;   // A4 met marges van 2 cm, in twintigste punten
const NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
const XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
const WORD = 'application/vnd.openxmlformats-officedocument.wordprocessingml.';
const RELATIE = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/';

// Tekens die niet in XML 1.0 mogen, maken het bestand onleesbaar.
const esc = (t) => String(t == null ? '' : t)
  .replace(/[^\t\n\r -퟿-�\u{10000}-\u{10FFFF}]/gu, '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function run(tekst, rPr = '') {
  const inhoud = String(tekst).split(/\r\n|\r|\n/).map((r) => '<w:t xml:space="preserve">' + esc(r) + '</w:t>').join('<w:br/>');
  return '<w:r>' + (rPr ? '<w:rPr>' + rPr + '</w:rPr>' : '') + inhoud + '</w:r>';
}
const runs = (tekst) => stukken(tekst).map((s) => run(s.tekst, s.plek ? '<w:highlight w:val="yellow"/>' : '')).join('');
const p = (stijl, inhoud) => '<w:p><w:pPr><w:pStyle w:val="' + stijl + '"/></w:pPr>' + inhoud + '</w:p>';
const tekstP = (stijl, tekst) => p(stijl, runs(tekst));

// Kolommen met meer tekst worden breder; het langste korte woord (zoals een regel-id) past op één regel.
function breedtes(kolommen, rijen) {
  const gewicht = kolommen.map((k, i) => {
    const cellen = rijen.map((r) => String(r[i]));
    const woord = Math.max(...[k, ...cellen].flatMap((c) => c.split(/\s+/)).map((w) => w.length));
    const gemiddeld = cellen.reduce((t, c) => t + c.length, 0) / (cellen.length || 1);
    return Math.max(Math.min(woord + 2, 16), Math.min(60, gemiddeld));
  });
  const som = gewicht.reduce((a, b) => a + b, 0);
  return gewicht.map((g) => Math.floor((TEKSTBREEDTE * g) / som));
}

function tabel(kolommen, rijen) {
  const b = breedtes(kolommen, rijen);
  const rij = (cellen, kopRij) => '<w:tr>' + (kopRij ? '<w:trPr><w:tblHeader/></w:trPr>' : '') + cellen.map((c, i) =>
    '<w:tc><w:tcPr><w:tcW w:w="' + b[i] + '" w:type="dxa"/>' + (kopRij ? '<w:shd w:val="clear" w:color="auto" w:fill="E6E6E6"/>' : '') +
    '</w:tcPr>' + tekstP(kopRij ? 'Celkop' : 'Cel', c) + '</w:tc>').join('') + '</w:tr>';
  const randen = ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map((r) => '<w:' + r + ' w:val="single" w:sz="4" w:space="0" w:color="999999"/>').join('');
  return '<w:tbl><w:tblPr><w:tblW w:w="5000" w:type="pct"/><w:tblBorders>' + randen + '</w:tblBorders></w:tblPr>' +
    '<w:tblGrid>' + b.map((w) => '<w:gridCol w:w="' + w + '"/>').join('') + '</w:tblGrid>' +
    rij(kolommen, true) + rijen.map((r) => rij(r, false)).join('') + '</w:tbl>' + p('Normal', '');
}

const BLOK = {
  kop: (b) => tekstP('Heading2', b.tekst),
  alinea: (b) => tekstP('Normal', b.tekst),
  melding: (b) => p('Melding', run(ERNST[b.ernst] + ': ', '<w:b/>') + runs(b.tekst)),
  lijst: (b) => b.punten.map((punt) => tekstP('Punt', '• ' + punt)).join(''),
  tabel: (b) => tabel(b.kolommen, b.rijen),
  eis: ({ eis: e }) => p('Artikel', run(e.nummer + ' ' + e.titel) +
      (e.markering ? run(' (' + e.markering + ')', '<w:b w:val="0"/><w:i/><w:color w:val="' + ROOD + '"/>') : '')) +
    e.leden.map((lid, i) => p('Lid', run(e.nummer + '.' + (i + 1) + ' ') + runs(lid))).join('') +
    tekstP('Klein', 'Bron: ' + (e.bron || GEEN_BRON)) +
    tekstP('Klein', 'Waarom deze eis geldt: ' + e.reden) +
    e.voetnoten.map((v) => tekstP('Klein', v)).join(''),
};

function stijl(id, naam, pPr, rPr) {
  return '<w:style w:type="paragraph" w:styleId="' + id + '"' + (id === 'Normal' ? ' w:default="1"' : '') + '><w:name w:val="' + naam + '"/>' +
    (id === 'Normal' ? '' : '<w:basedOn w:val="Normal"/><w:next w:val="Normal"/>') + '<w:qFormat/>' +
    (pPr ? '<w:pPr>' + pPr + '</w:pPr>' : '') + (rPr ? '<w:rPr>' + rPr + '</w:rPr>' : '') + '</w:style>';
}
const kleur = (k, sz) => '<w:color w:val="' + k + '"/><w:sz w:val="' + sz + '"/>';
const ruimte = (voor, na) => '<w:spacing w:before="' + voor + '" w:after="' + na + '"/>';
const niveau = (n) => '<w:outlineLvl w:val="' + n + '"/>';

function stijlen() {
  return XML + '<w:styles ' + NS + '><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/>' +
    '<w:sz w:val="21"/><w:lang w:val="nl-NL"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr>' + ruimte(0, 120) + '</w:pPr></w:pPrDefault></w:docDefaults>' +
    stijl('Normal', 'Normal', '', '') +
    stijl('Title', 'Title', ruimte(0, 120), '<w:b/>' + kleur(BLAUW, 40)) +
    stijl('Heading1', 'heading 1', '<w:keepNext/>' + ruimte(360, 160) + niveau(0), '<w:b/>' + kleur(BLAUW, 30)) +
    stijl('Heading2', 'heading 2', '<w:keepNext/>' + ruimte(240, 120) + niveau(1), '<w:b/>' + kleur(BLAUW, 25)) +
    stijl('Artikel', 'Artikel', '<w:keepNext/>' + ruimte(200, 80) + niveau(2), '<w:b/>' + kleur(BLAUW, 22)) +
    stijl('Lid', 'Lid', ruimte(0, 80) + '<w:ind w:left="567" w:hanging="567"/>', '') +
    stijl('Punt', 'Punt', ruimte(0, 60) + '<w:ind w:left="284" w:hanging="284"/>', '') +
    stijl('Klein', 'Klein', ruimte(0, 40) + '<w:ind w:left="567"/>', kleur(GRIJS, 17)) +
    stijl('Cel', 'Tabelcel', ruimte(0, 0), '<w:sz w:val="16"/>') +
    stijl('Celkop', 'Tabelkop', ruimte(0, 0), '<w:b/><w:sz w:val="16"/>') +
    stijl('Melding', 'Melding', '<w:pBdr><w:left w:val="single" w:sz="24" w:space="8" w:color="' + ROOD + '"/></w:pBdr><w:ind w:left="227"/>', '') +
    stijl('Stempel', 'Stempel', '<w:jc w:val="right"/>', '<w:b/><w:color w:val="' + ROOD + '"/><w:spacing w:val="40"/><w:sz w:val="28"/>') +
    stijl('Voettekst', 'Voettekst', ruimte(0, 0), kleur(GRIJS, 15)) +
    '</w:styles>';
}

const overzicht = (delen) => XML + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
  '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>' +
  delen.map(([pad, soort]) => '<Override PartName="/' + pad + '" ContentType="' + WORD + soort + '+xml"/>').join('') + '</Types>';
const relaties = (lijst) => XML + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
  lijst.map(([id, soort, doel]) => '<Relationship Id="' + id + '" Type="' + RELATIE + soort + '" Target="' + doel + '"/>').join('') + '</Relationships>';

/** @returns {Uint8Array} */
function naarDocx(document) {
  const stempelkleur = document.status === 'definitief' ? '<w:color w:val="' + GROEN + '"/>' : '';
  const romp = tekstP('Title', document.titel) +
    p('Normal', run(document.stempel, '<w:b/>') + run(' · ' + kopregel(document))) +
    document.delen.map((d) => tekstP('Heading1', d.titel) + d.blokken.map((b) => BLOK[b.soort](b)).join('')).join('') +
    tekstP('Voettekst', document.voetnoot);
  const pagina = '<w:sectPr><w:headerReference w:type="default" r:id="rId2"/><w:footerReference w:type="default" r:id="rId3"/>' +
    '<w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="567" w:footer="567" w:gutter="0"/></w:sectPr>';
  return maakZip([
    ['[Content_Types].xml', overzicht([['word/document.xml', 'document.main'], ['word/styles.xml', 'styles'], ['word/header1.xml', 'header'], ['word/footer1.xml', 'footer']])],
    ['_rels/.rels', relaties([['rId1', 'officeDocument', 'word/document.xml']])],
    ['word/_rels/document.xml.rels', relaties([['rId1', 'styles', 'styles.xml'], ['rId2', 'header', 'header1.xml'], ['rId3', 'footer', 'footer1.xml']])],
    ['word/document.xml', XML + '<w:document ' + NS + '><w:body>' + romp + pagina + '</w:body></w:document>'],
    ['word/styles.xml', stijlen()],
    ['word/header1.xml', XML + '<w:hdr ' + NS + '>' + p('Stempel', run(document.stempel, stempelkleur)) + '</w:hdr>'],
    ['word/footer1.xml', XML + '<w:ftr ' + NS + '>' + tekstP('Voettekst', kopregel(document) + ' · concept, geen juridisch advies') +
      '<w:p><w:pPr><w:pStyle w:val="Voettekst"/><w:jc w:val="right"/></w:pPr><w:fldSimple w:instr=" PAGE ">' + run('1') + '</w:fldSimple></w:p></w:ftr>'],
  ]);
}
return { naarDocx: naarDocx };
})();
/* ---- kern/export/index.js ---- */
__m["export/index.js"] = (function () {
// Van Document naar bestand. Leest alleen het Document: geen dossier, geen bundel. Daardoor kan
// geen enkele vorm iets anders tonen of anders tellen dan het scherm.

const { KernFout } = __m["fout.js"];
const { naarMarkdown } = __m["export/markdown.js"];
const { naarCsv } = __m["export/csv.js"];
const { naarHtml } = __m["export/html.js"];
const { naarDocx } = __m["export/docx.js"];

const VORMEN = {
  markdown: ['md', 'text/markdown', naarMarkdown],
  csv: ['csv', 'text/csv', naarCsv],
  html: ['html', 'text/html', naarHtml],
  docx: ['docx', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', naarDocx],
  json: ['json', 'application/json', (document) => JSON.stringify(document, null, 2)],
};

const naamVan = (titel) => String(titel).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'eisenset';

/**
 * @param {import('../typen.js').Document} document
 * @param {'markdown'|'csv'|'html'|'docx'|'json'} vorm
 * @returns {import('../typen.js').Bestand}
 */
function exporteer(document, vorm) {
  if (!Object.prototype.hasOwnProperty.call(VORMEN, vorm)) throw new KernFout('vorm-onbekend', 'Onbekende exportvorm: ' + vorm);
  const [extensie, mime, maak] = VORMEN[vorm];
  return { naam: naamVan(document.titel) + (document.status === 'definitief' ? '' : '-concept') + '.' + extensie, mime, inhoud: maak(document) };
}
return { exporteer: exporteer };
})();
/* ---- kern/verschil.js ---- */
__m["verschil.js"] = (function () {
// Het verschil tussen twee standen van een dossier, voor "wat veranderde er door mijn antwoord".
// Een zuivere vergelijking van wat in beide dossiers staat; er wordt niets opnieuw uitgerekend.
// Concept, opgesteld met hulp van AI; geen juridisch advies.

/** @typedef {import('./typen.js').Dossier} Dossier */
/** @typedef {import('./typen.js').Verschil} Verschil */

const aantal = (n, een, meer) => n + ' ' + (n === 1 ? een : meer);

/**
 * @param {Dossier} voor
 * @param {Dossier} na
 * @returns {Verschil}
 */
function verschil(voor, na) {
  const gekozen = (d) => d.eisen.filter((e) => e.status === 'gekozen');
  const inVoor = new Set(gekozen(voor).map((e) => e.id)), inNa = new Set(gekozen(na).map((e) => e.id));
  const kort = (e) => ({ id: e.id, titel: e.titel });
  const erbij = gekozen(na).filter((e) => !inVoor.has(e.id)).map(kort), eraf = gekozen(voor).filter((e) => !inNa.has(e.id)).map(kort);

  const stand = (d) => ({ K: d.niveau.K, D: d.niveau.D, eis: d.niveau.eis, streef: d.niveau.streef, geldend: d.niveau.geldend, voorlopig: !!d.niveau.voorlopig });
  const van = stand(voor), naar = stand(na);
  const niveauAnders = van.eis !== naar.eis || van.streef !== naar.streef || van.geldend !== naar.geldend;

  const sleutel = (r) => r.code + '|' + r.tekst, redenen = (d) => d.poort.redenen.filter((r) => r.blokkeert);
  const rVoor = new Set(redenen(voor).map(sleutel)), rNa = new Set(redenen(na).map(sleutel));
  const reden = (r) => ({ code: r.code, tekst: r.tekst });

  const delen = [];
  if (van.geldend !== naar.geldend) delen.push('Het niveau ging van ' + van.geldend + ' naar ' + naar.geldend);
  else if (van.streef !== naar.streef) delen.push('Het streefniveau ging van ' + van.streef + ' naar ' + naar.streef);
  if (erbij.length || eraf.length) delen.push([erbij.length ? aantal(erbij.length, 'eis', 'eisen') + ' erbij' : '', eraf.length ? aantal(eraf.length, 'eis', 'eisen') + ' eraf' : ''].filter(Boolean).join(', '));
  if (!voor.poort.mag && na.poort.mag) delen.push('het dossier kan nu definitief worden');
  if (voor.poort.mag && !na.poort.mag) delen.push('het dossier kan niet meer definitief worden');
  const zin = delen.length ? delen.join('; ').replace(/^./, (c) => c.toUpperCase()) + '.' : 'Niveau en eisen bleven gelijk.';

  return {
    gewijzigd: niveauAnders || erbij.length > 0 || eraf.length > 0 || voor.poort.mag !== na.poort.mag || [...rVoor].some((s) => !rNa.has(s)) || [...rNa].some((s) => !rVoor.has(s)),
    niveau: { van, naar, gewijzigd: niveauAnders },
    eisen: { erbij, eraf },
    poort: { mag: { van: voor.poort.mag, naar: na.poort.mag }, aanZet: { van: voor.poort.aanZet || null, naar: na.poort.aanZet || null },
      erbij: redenen(na).filter((r) => !rVoor.has(sleutel(r))).map(reden), eraf: redenen(voor).filter((r) => !rNa.has(sleutel(r))).map(reden) },
    zin,
  };
}
return { verschil: verschil };
})();
/* ---- kern/index.js ---- */
__m["index.js"] = (function () {
// Het publieke oppervlak van de kern: de enige functies die een scherm of de API aanroept.
// Twintig functies en één hulpfunctie voor bronnen (`bronnenUitCorpus`). Alles is zuiver: dezelfde invoer geeft dezelfde uitvoer, een dossier wordt nooit
// ter plekke gewijzigd (dossier erin, nieuw dossier eruit) en de kern leest geen klok, schijf of netwerk.
// Alleen `maakMeetbaar` is asynchroon, omdat de ingespoten signaalgever (het taalmodel) dat is.
//
// Laden:
//   Node, Worker, tests:   import * as Kern from '<pad>/kern/index.js'
//   Scherm (ook file://):  <script src="<pad>/kern/dist/kern.js"></script>  → globalThis.Kern
// Dit bestand bevat geen regels: elk lichaam roept de module aan met de standaardbundel (`BUNDEL`) en,
// waar de module opnieuw moet rekenen, met `REKEN` (de twee rekenfuncties, al aan de bundel gebonden).
//
// Fouten: elke geweigerde aanroep gooit een KernFout met een vaste `code` en een Nederlandse melding.
// De vormen staan in typen.js; de ontwerpregels in ONTWERP.md.
// Concept, opgesteld met hulp van AI; geen juridisch advies.

/** @typedef {import('./typen.js').Antwoord} Antwoord */
/** @typedef {import('./typen.js').Door} Door */
/** @typedef {import('./typen.js').Invoer} Invoer */
/** @typedef {import('./typen.js').Niveau} Niveau */
/** @typedef {import('./typen.js').Eis} Eis */
/** @typedef {import('./typen.js').Oordeel} Oordeel */
/** @typedef {import('./typen.js').Signaal} Signaal */
/** @typedef {import('./typen.js').Wijziging} Wijziging */
/** @typedef {import('./typen.js').Dossier} Dossier */
/** @typedef {import('./typen.js').Poort} Poort */
/** @typedef {import('./typen.js').Kantoor} Kantoor */
/** @typedef {import('./typen.js').Kantoorbesluit} Kantoorbesluit */
/** @typedef {import('./typen.js').Bibliotheekstand} Bibliotheekstand */
/** @typedef {import('./typen.js').Wetwachtsignaal} Wetwachtsignaal */
/** @typedef {import('./typen.js').Document} Document */
/** @typedef {import('./typen.js').Naslag} Naslag */
/** @typedef {import('./typen.js').Voorstel} Voorstel */
/** @typedef {import('./typen.js').Bron} Bron */
/** @typedef {import('./typen.js').Bestand} Bestand */

const { BUNDEL } = __m["gegevens/bundel.js"];
const Naslag = __m["naslag.js"];
const Niveau = __m["niveau.js"];
const Eisen = __m["eisen.js"];
const Dossier = __m["dossier.js"];
const Poort = __m["poort.js"];
const Kantoor = __m["kantoor.js"];
const Meetbaar = __m["meetbaar.js"];
const Document = __m["document.js"];
const Export = __m["export/index.js"];
const Bronnen = __m["bronnen.js"];
const Verschil = __m["verschil.js"];



// De twee rekenstappen waar het dossier op rust, aan de standaardbundel gebonden.
const REKEN = {
  bepaalNiveau: (invoer) => Niveau.bepaalNiveau(BUNDEL, invoer),
  kiesEisen: (invoer, niveau, bibliotheekstand) => Eisen.kiesEisen(BUNDEL, invoer, niveau, bibliotheekstand),
};

// ------------------------------------------------------------------------------ 1. naslag en voorstel

/**
 * Alles wat een scherm nodig heeft om keuzes te tonen: tendersoorten en leveringsmodellen (met een korte
 * naam), gegevenssoorten, de vragen over wettelijke voorwaarden (een echte vraag met de toelichting apart),
 * de matrix, gewone-taalnamen, uitleg van de vaktermen (`begrippen`: SEAL, K en D in twee zinnen, de rest
 * in één, elk met een vindplaats) en voorbeeldcasussen. Komt uit de gegevensbundel.
 * @returns {Naslag}
 */
function naslag() {
  return Naslag.naslag(BUNDEL);
}

/**
 * Leest uit een vrije omschrijving welke tendersoorten en gegevenssoorten passen, met vaste trefwoorden
 * (geen taalmodel), en geeft bij elk voorstel de woorden waarop het is herkend. Sluit de tekst een
 * gegevenssoort uit ("geen BSN", "zonder gezondheidsgegevens"), dan is het voorstel 'nee' (`uitgesloten`,
 * `antwoorden`). Geeft ook een melding als de tekst botst met een eis ("hosting buiten de EU").
 * Een voorstel verandert niets: het scherm biedt het aan en de ambtenaar neemt het over via `wijzigInvoer`.
 * @param {string} omschrijving  Vrije tekst van de ambtenaar; mag leeg zijn.
 * @returns {Voorstel}
 */
function stelVoor(omschrijving) {
  return Naslag.stelVoor(BUNDEL, omschrijving);
}

// ------------------------------------------------------------------------------ 2. dossier en invoer

/**
 * Begint een dossier. Rekent meteen niveau, eisen en poort uit, ook bij lege invoer: ontbrekende
 * antwoorden tellen als 'weet-ik-niet' (hoogste waarde, met melding).
 * @param {Partial<Invoer>} invoer  Wat al bekend is; ontbrekende velden krijgen de lege waarde.
 * @param {Door} door               Wie begint en wanneer.
 * @param {{id?: string, bibliotheekstand?: Object<string, Bibliotheekstand>}} [opties]  `id`: kenmerk van het dossier
 *   (standaard afgeleid van `door.wanneer`); `bibliotheekstand`: de laag van het Kantoor (`Kantoor.bibliotheek`).
 * @returns {Dossier}
 * @throws {KernFout} 'invoer-ongeldig' bij een onbekende tendersoort, gegevenssoort of scope; 'door-ongeldig'.
 */
function beginDossier(invoer, door, opties) {
  return Dossier.beginDossier(BUNDEL, REKEN, invoer, door, opties);
}

/**
 * Wijzigt de invoer en rekent niveau, eisen en poort opnieuw uit. Wijzigingen en oordelen over open
 * plekken blijven behouden voor eisen die blijven gelden.
 * Een verlaging vraagt een reden: gaat een gegevenssoort van 'ja' naar 'nee', of wordt een bekende
 * tendersoort vervangen, en daalt `eis` of `streef` daardoor, dan is `reden` verplicht (komt in het logboek).
 * Een 'weet-ik-niet' beantwoorden is geen verlaging.
 * @param {Dossier} dossier
 * @param {Partial<Invoer>} deel  De velden die veranderen; `gegevens`, `scope` en `voorwaarden` worden per sleutel samengevoegd.
 * @param {Door} door
 * @param {string} [reden]       Verplicht bij een verlaging; minstens tien tekens.
 * @returns {Dossier}
 * @throws {KernFout} 'reden-verplicht', 'invoer-ongeldig', 'dossier-definitief'.
 */
function wijzigInvoer(dossier, deel, door, reden) {
  return Dossier.wijzigInvoer(BUNDEL, REKEN, dossier, deel, door, reden);
}

// ------------------------------------------------------------------------------ 3. niveau en eisen

/**
 * Bepaalt het SEAL-niveau uit de invoer met de matrix K × D. K en D komen uit één tabel per
 * tendersoort; opgegeven gegevens verhogen D alleen. 'weet-ik-niet' rekent met de hoogste waarde en
 * geeft een melding met ernst 'blokkeert'. Elke toegepaste regel staat in `stappen` met reden en bron.
 * Kent geen wijzigingen: `geldend` is hier gelijk aan `eis`. Voor het niveau van een dossier: lees `dossier.niveau`.
 * @param {Invoer} invoer
 * @returns {Niveau}
 */
function bepaalNiveau(invoer) {
  return Niveau.bepaalNiveau(BUNDEL, invoer);
}

/**
 * Kiest de eisen bij een niveau en een invoer met de vaste selectieregels. Geeft de hele bibliotheek
 * terug (plus wat het Kantoor toevoegde), elke eis met status 'gekozen' of 'afgevallen', de regel en
 * een reden. Wettelijke minimumeisen vallen nooit af op scope. Zonder wijzigingen en zonder ingevulde plekken.
 * @param {Invoer} invoer
 * @param {2|3|4} niveau  Het niveau waarmee wordt gekozen (meestal `Niveau.geldend`).
 * @param {Object<string, Bibliotheekstand>} [bibliotheekstand]  De laag van het Kantoor; bepaalt `rechtmatigheid` en wat is toegevoegd of vervallen.
 * @returns {Eis[]}  In de volgorde van de bibliotheek.
 */
function kiesEisen(invoer, niveau, bibliotheekstand) {
  return Eisen.kiesEisen(BUNDEL, invoer, niveau, bibliotheekstand);
}

// ------------------------------------------------------------------------------ 4. meetbaar maken

/**
 * Vult de open plekken van de gekozen eisen met waarden uit de aangeleverde bronnen. Elke waarde heeft
 * een letterlijk citaat dat in de bron staat (door code gecontroleerd) en een zekerheid uit een vaste
 * regel per soort bron. Een gevonden waarde krijgt status 'voorgesteld'; pas `beoordeelPlek` maakt haar geldend.
 * Plekken die al zijn beoordeeld blijven ongemoeid.
 * De signaalgever (het taalmodel) is optioneel en beslist niets: zijn signalen komen in `Eis.signalen`.
 * Faalt of ontbreekt hij, dan staat 'niet-gedraaid' met de reden in het logboek en verandert er verder niets.
 * @param {Dossier} dossier
 * @param {Object} middelen
 * @param {Bron[]} [middelen.bronnen]   De bronnen om in te zoeken; een lege lijst laat alle plekken 'open'.
 * @param {() => Promise<Bron[]|Object>} [middelen.haalBronnen]  Zonder `bronnen`: een functie die ze ophaalt (bestand of API-adres) en de
 *   bronnen of het corpus teruggeeft. De kern leest zelf geen netwerk. Ontbreken beide, mislukt het ophalen of is de lijst leeg, dan 'geen-bronnen'.
 * @param {string} middelen.wanneer     ISO-tijdstip voor het logboek.
 * @param {(vraag: {eis: Eis, plekId: string, waarde: string|null, citaat: string|null}) => Promise<Signaal[]>} [middelen.signalen]
 *   Ingespoten signaalgever; de kern roept hem per gevulde plek aan.
 * @param {string[]} [middelen.eisIds]  Alleen deze eisen; standaard alle gekozen eisen.
 * @returns {Promise<Dossier>}
 * @throws {KernFout} 'dossier-definitief', 'geen-bronnen'.
 */
async function maakMeetbaar(dossier, middelen) {
  return Meetbaar.maakMeetbaar(BUNDEL, dossier, middelen);
}

/**
 * Legt het oordeel van de ambtenaar over één open plek vast: akkoord met het voorstel, een eigen
 * waarde, of afwijzen (de plek blijft dan '[INVULLEN: …]').
 * @param {Dossier} dossier
 * @param {string} plekId        `OpenPlek.id`.
 * @param {Oordeel & {waarde?: string}} oordeel  `waarde` is verplicht bij 'eigen-waarde'; `reden` bij 'eigen-waarde' en 'afgewezen'.
 * @returns {Dossier}
 * @throws {KernFout} 'plek-onbekend', 'reden-verplicht', 'waarde-verplicht', 'geen-voorstel' (akkoord zonder voorstel), 'dossier-definitief'.
 */
function beoordeelPlek(dossier, plekId, oordeel) {
  return Meetbaar.beoordeelPlek(BUNDEL, dossier, plekId, oordeel);
}

/**
 * Zet het opgeslagen bronnencorpus (de vorm van `systeem/data/corpus.json`) om naar de bronnen voor
 * `maakMeetbaar`. De aanroeper haalt het corpus zelf op (bestand, API); de kern leest geen schijf of netwerk.
 * @param {{bronnen: {id: string, titel: string, soort: string}[], passages: {bronId: string, plaats: string, tekst: string}[]}} corpus
 * @returns {Bron[]}
 */
function bronnenUitCorpus(corpus) {
  return Bronnen.bronnenUitCorpus(corpus);
}

// ------------------------------------------------------------------------------ 5. wijzigen met reden

/**
 * Past een wijziging met reden toe: een eis toevoegen, een eis weghalen, een ander niveau dan het
 * voorstel, of een eerdere wijziging intrekken. De kern kent `id`, `status` en `zaakId` toe en rekent
 * eisen en poort opnieuw uit. Wat direct geldt en wat op het Kantoor wacht:
 * - toevoegen: de eis staat er meteen bij, gemarkeerd; hij is pas rechtmatig na akkoord van het Kantoor.
 * - weghalen: geldt meteen; een kern-eis (regel 'R-KERN') blijft staan tot het Kantoor akkoord geeft;
 *   een wettelijke eis kan niet weg.
 * - niveau hoger: geldt meteen. Niveau lager: wacht op het Kantoor; tot dan gelden de eisen van het niveau volgens de regels.
 * - intrekken: geldt meteen, zolang het Kantoor nog niet heeft besloten.
 * @param {Dossier} dossier
 * @param {Pick<Wijziging, 'soort'|'redenSoort'|'reden'|'door'> & Partial<Wijziging>} wijziging
 * @returns {Dossier}
 * @throws {KernFout} 'reden-verplicht', 'eis-onbekend', 'eis-wettelijk', 'niveau-ongeldig' (onder 2 of gelijk aan het voorstel),
 *   'wijziging-onbekend', 'al-besloten', 'dossier-definitief'.
 */
function pasWijzigingToe(dossier, wijziging) {
  return Dossier.pasWijzigingToe(BUNDEL, REKEN, dossier, wijziging);
}

/**
 * Het verschil tussen twee standen van een dossier, bijvoorbeeld voor en na een antwoord: het niveau van en
 * naar, de eisen die erbij kwamen en eraf gingen (id en titel), de redenen van de poort die erbij kwamen en
 * verdwenen, en één zin om te tonen ("12 eisen erbij."). Vergelijkt alleen; rekent niets opnieuw uit.
 * @param {Dossier} voor
 * @param {Dossier} na
 * @returns {Verschil}
 */
function verschil(voor, na) {
  return Verschil.verschil(voor, na);
}

// ------------------------------------------------------------------------------ 6. het Kantoor

/**
 * Zet zaken in de wachtrij van het Kantoor. Twee soorten zending:
 * - `{dossier, door, antwoorden?}`: elke wijziging die naar het Kantoor moet en nog geen zaak heeft wordt een
 *   zaak, plus één zaak 'rechtmatigheid' voor de gekozen eisen die het Kantoor nog niet beoordeelde. Een eis
 *   die alleen voor deze tender is weggehaald, gaat als zaak 'ter-kennisname' mee: die houdt de poort niet
 *   dicht. Een zaak over een ingetrokken wijziging sluit (status 'ingetrokken'). `antwoorden`
 *   (`[{zaakId, antwoord}]`) beantwoordt een vraag van het Kantoor. Het dossier krijgt de zaak-id's terug.
 * - `{signalen, wanneer}`: elk Wetwacht-signaal wordt een zaak 'eis-wijzigen' met herkomst 'wetwacht'.
 * Niets wordt dubbel ingestuurd: dezelfde wijziging of hetzelfde signaal geeft geen tweede zaak.
 * @param {Kantoor|null} kantoor  De stand tot nu toe; null is een leeg Kantoor.
 * @param {{dossier: Dossier, door: Door, antwoorden?: {zaakId: string, antwoord: string}[]} | {signalen: Wetwachtsignaal[], wanneer: string}} zending
 * @returns {{kantoor: Kantoor, dossier: Dossier|null}}  `dossier` is null bij een zending van signalen.
 * @throws {KernFout} 'zending-ongeldig', 'door-ongeldig', 'dossier-definitief', 'eis-onbekend' (signaal),
 *   'zaak-onbekend', 'geen-open-vraag', 'rol-ongeldig', 'reden-verplicht' (antwoord op een vraag).
 */
function stuurNaarKantoor(kantoor, zending) {
  return Kantoor.stuurNaarKantoor(BUNDEL, REKEN, kantoor, zending);
}

/**
 * Legt het besluit van een jurist over één zaak vast en werkt de bibliotheeklaag bij. Alleen een mens
 * met rol 'kantoor' kan besluiten. Het besluit bereikt een dossier pas via `verwerkBesluiten`.
 * Met uitkomst 'terug-met-vraag' blijft de zaak open: de vraag (in `besluit.reden`) komt in `zaak.vragen`
 * en via `verwerkBesluiten` in `dossier.kantoorvragen`; de indiener antwoordt met `stuurNaarKantoor`.
 * Een zaak 'ter-kennisname' kent alleen 'goedgekeurd' (kennisgenomen; met bereik 'bibliotheek' vervalt de
 * eis voor iedereen).
 * @param {Kantoor} kantoor
 * @param {string} zaakId
 * @param {Kantoorbesluit | {uitkomst: 'terug-met-vraag', reden: string, door: Door}} besluit
 * @returns {Kantoor}
 * @throws {KernFout} 'zaak-onbekend', 'al-besloten', 'zaak-ingetrokken', 'door-ongeldig', 'rol-ongeldig',
 *   'besluit-ongeldig', 'vraag-staat-open', 'reden-verplicht', 'tekst-verplicht' (bij 'aangepast', en bij
 *   goedkeuren van een Wetwacht-zaak zonder nieuwe tekst).
 */
function besluitKantoor(kantoor, zaakId, besluit) {
  return Kantoor.besluitKantoor(kantoor, zaakId, besluit);
}

/**
 * Haalt de besluiten van het Kantoor het dossier in: neemt de bibliotheeklaag over, zet de status van
 * wijzigingen op 'goedgekeurd' of 'afgewezen', en rekent eisen, rechtmatigheid en poort opnieuw uit.
 * Een afgewezen toevoeging valt af; een goedgekeurde verlaging gaat gelden; een eis die het Kantoor
 * voor iedereen toevoegde of liet vervallen verschijnt of verdwijnt. Zonder nieuwe besluiten verandert er niets.
 * @param {Dossier} dossier
 * @param {Kantoor|null} kantoor
 * @param {string} wanneer  ISO-tijdstip voor het logboek.
 * @returns {Dossier}
 */
function verwerkBesluiten(dossier, kantoor, wanneer) {
  return Kantoor.verwerkBesluiten(BUNDEL, REKEN, dossier, kantoor, wanneer);
}

/**
 * Een Kantoor om een demo of een proef mee te beginnen: één besloten zaak waarin een als voorbeeld
 * gemerkte jurist de hele bibliotheek rechtmatig verklaart (`kantoor.voorbeeld === true`, de naam van
 * de jurist en de reden zeggen dat het geen echt besluit is). Zonder dit voorbeeld is elke eis
 * 'niet-beoordeeld' en wordt niets definitief. Gebruik: `verwerkBesluiten(dossier, voorbeeldKantoor(nu), nu)`,
 * of geef `voorbeeldKantoor(nu).bibliotheek` mee als `opties.bibliotheekstand` aan `beginDossier`.
 * @param {string} wanneer  ISO-tijdstip van het voorbeeldbesluit.
 * @returns {Kantoor}
 */
function voorbeeldKantoor(wanneer) {
  return Kantoor.voorbeeldKantoor(BUNDEL, wanneer);
}

// ------------------------------------------------------------------------------ 7. de poort en het document

/**
 * De poort "mag definitief". Definitief kan alleen als elke gekozen eis rechtmatig is, geen wijziging
 * op het Kantoor wacht, geen vraag van het Kantoor openstaat en geen 'weet-ik-niet' de uitkomst draagt.
 * Open plekken en open vragen blokkeren niet (het is een sjabloon) maar staan er als waarschuwing bij.
 * Elke reden is een zin in gewone taal, met wie er iets aan moet doen en de technische velden apart;
 * `aanZet` zegt wie nu aan de beurt is (ambtenaar, kantoor of niemand). Gelijk aan `dossier.poort`.
 * @param {Dossier} dossier
 * @returns {Poort}
 */
function magDefinitief(dossier) {
  return Poort.magDefinitief(dossier);
}

/**
 * Maakt het dossier definitief. Kan alleen als de poort open is; daarna weigert elke wijzigende functie.
 * @param {Dossier} dossier
 * @param {Door} door  Wie aftekent.
 * @returns {Dossier}  Met status 'definitief'.
 * @throws {KernFout} 'poort-dicht' (met de redenen in `fout.details`), 'dossier-definitief'.
 */
function maakDefinitief(dossier, door) {
  return Poort.maakDefinitief(dossier, door);
}

/**
 * Maakt het document van een dossier: de ene structuur waaruit scherm, Word, Markdown en CSV komen.
 * De aantallen staan in `tellingen`, met één zin (`tellingen.zin`) en uitleg in zinnen die een scherm
 * letterlijk toont; geen weergave telt zelf. Het document is een volledig contract: aanhef en overwegingen,
 * de eisen (met de openbare bron en ingevulde waarden) en een ondertekenblok, ook in een concept. Een
 * concept draagt de stempel 'CONCEPT'; `voorlopig` en `aanZet` nemen het niveau en de poort over.
 * @param {Dossier} dossier
 * @param {{delen?: string[]}} [opties]  `delen`: welke soorten delen erin komen (standaard alle); weglaten verandert de tellingen niet.
 * @returns {Document}
 * @throws {KernFout} 'deel-onbekend'.
 */
function maakDocument(dossier, opties) {
  return Document.maakDocument(BUNDEL, dossier, opties);
}

/**
 * Zet een document om naar een bestand. Elke vorm bevat dezelfde eisen in dezelfde volgorde.
 * @param {Document} document
 * @param {'markdown'|'csv'|'html'|'docx'|'json'} vorm
 * @returns {Bestand}  `inhoud` is tekst, behalve bij 'docx' (bytes).
 * @throws {KernFout} 'vorm-onbekend'.
 */
function exporteer(document, vorm) {
  return Export.exporteer(document, vorm);
}

// ------------------------------------------------------------------------------ 8. opslaan en laden

/**
 * Maakt van een dossier de tekst om op te slaan (JSON, vaste sleutelvolgorde). Waar de tekst blijft
 * (bestand, localStorage, D1) bepaalt de aanroeper.
 * @param {Dossier} dossier
 * @returns {string}
 */
function bewaar(dossier) {
  return Dossier.bewaar(dossier);
}

/**
 * Leest een opgeslagen dossier, controleert de vorm en zet een oudere vorm om naar de huidige.
 * Rekent niets opnieuw uit: wat is opgeslagen komt terug (`bewaar(laad(t))` is gelijk aan `t`).
 * @param {string} tekst
 * @returns {Dossier}
 * @throws {KernFout} 'dossier-onleesbaar', 'vorm-onbekend'.
 */
function laad(tekst) {
  return Dossier.laad(tekst);
}
return { KernFout: __m["fout.js"].KernFout, naslag: naslag, stelVoor: stelVoor, beginDossier: beginDossier, wijzigInvoer: wijzigInvoer, bepaalNiveau: bepaalNiveau, kiesEisen: kiesEisen, maakMeetbaar: maakMeetbaar, beoordeelPlek: beoordeelPlek, bronnenUitCorpus: bronnenUitCorpus, pasWijzigingToe: pasWijzigingToe, verschil: verschil, stuurNaarKantoor: stuurNaarKantoor, besluitKantoor: besluitKantoor, verwerkBesluiten: verwerkBesluiten, voorbeeldKantoor: voorbeeldKantoor, magDefinitief: magDefinitief, maakDefinitief: maakDefinitief, maakDocument: maakDocument, exporteer: exporteer, bewaar: bewaar, laad: laad };
})();
globalThis.Kern = __m["index.js"];
})();
