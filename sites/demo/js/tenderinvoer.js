// GEGENEREERD door tools/maak_tenderinvoer.py uit contracten/regels/invoer-per-tendersoort.yaml. Niet met de hand wijzigen.
(function (root) {
  var CS = root.CS = root.CS || {};
  // Concept, opgesteld met behulp van AI, nog niet getoetst door een inkoopdeskundige. Geen juridisch advies.
  // Het veld bepaalt niets over het niveau: het zegt alleen welke gegevens er zijn. De vaste regels beslissen daarna.
  // veld = { id, label, type: tekst|getal|keuze|janee, voedt, waarde?, opties?, standaard?, min?, uitleg?, gegevens: [{ veldgroep | soort }] }
  var P = [{"id":"omschrijving","label":"Wat wordt ingekocht? Een korte omschrijving of plak tekst uit een Word, PDF of mail.","type":"tekst","voedt":null,"gegevens":[]},{"id":"omvang","label":"Wat koopt u in?","type":"keuze","voedt":"scope.omvang","opties":["saas","hosting","beheer","advies","standaardsoftware"],"standaard":"saas","uitleg":"saas = applicatie als dienst; hosting = opslag/back-up; beheer = onderhoud met toegang; advies = geen toegang tot gegevens; standaardsoftware = u draait het zelf","gegevens":[]},{"id":"applicaties","label":"Op hoeveel systemen of applicaties gaat dit contract van toepassing zijn?","type":"getal","voedt":"scope.schaal.applicaties","min":1,"gegevens":[]},{"id":"persoonsgegevens","label":"Verwerkt de leverancier gegevens van personen (naam, adres, e-mail)?","type":"janee","voedt":"scope.datasoorten","waarde":"persoonsgegevens","gegevens":[{"soort":"persoonsgegevens"}]},{"id":"authenticatie","label":"Loggen medewerkers of burgers in bij de leverancier?","type":"janee","voedt":"scope.veldgroepen","waarde":"authenticatie","gegevens":[{"veldgroep":"authenticatie"}]},{"id":"nis2","label":"Valt uw organisatie onder de NIS2 (Cyberbeveiligingswet)?","type":"janee","voedt":"scope.voorwaarden.nis2","uitleg":"Niet zeker? Antwoord \"weet ik niet\": de eis blijft staan met een open vraag.","gegevens":[]},{"id":"locatie-opslag","label":"Slaat de leverancier gegevens van u op (opslag of back-up)?","type":"janee","voedt":"scope.omvang","waarde":"hosting","gegevens":[]},{"id":"toegang","label":"Krijgt de tester toegang tot productiegegevens?","type":"janee","voedt":"scope.omvang","waarde":"beheer","gegevens":[]},{"id":"ai-hoogrisico","label":"Neemt de toepassing beslissingen over personen (bijv. toekenning, controle)?","type":"janee","voedt":"scope.voorwaarden.hoog-risico-ai","gegevens":[]},{"id":"standaardsoftware","label":"Draait de organisatie de software zelf (alleen licenties)?","type":"janee","voedt":"scope.omvang","waarde":"standaardsoftware","gegevens":[]},{"id":"toegang","label":"Krijgt de beheerder toegang tot gegevens in productie?","type":"janee","voedt":"scope.omvang","waarde":"beheer","gegevens":[]},{"id":"bijzonder","label":"Gaat het om gezondheid, strafrecht, biometrie of een kopie van een identiteitsbewijs?","type":"janee","voedt":"scope.datasoorten","waarde":"bijzonder","gegevens":[{"soort":"bijzonder"}]},{"id":"bsn","label":"Wordt het BSN verwerkt?","type":"janee","voedt":"scope.veldgroepen","waarde":"bsn","gegevens":[{"veldgroep":"bsn"}]},{"id":"kinderen","label":"Gaat het (ook) om kinderen?","type":"janee","voedt":"scope.veldgroepen","waarde":"kinderen","gegevens":[{"veldgroep":"kinderen"}]},{"id":"omvang","label":"Wat koopt u in?","type":"keuze","voedt":"scope.omvang","opties":["saas","hosting","beheer","advies","standaardsoftware"],"standaard":"advies","uitleg":"saas = applicatie als dienst; hosting = opslag/back-up; beheer = onderhoud met toegang; advies = geen toegang tot gegevens; standaardsoftware = u draait het zelf","gegevens":[]},{"id":"adres","label":"Worden adressen van bewoners of eigenaren gebruikt?","type":"janee","voedt":"scope.veldgroepen","waarde":"adres","gegevens":[{"veldgroep":"adres"}]},{"id":"adres2","label":"Worden aanvragers met adres vastgelegd?","type":"janee","voedt":"scope.veldgroepen","waarde":"adres","gegevens":[{"veldgroep":"adres"}]},{"id":"kenteken","label":"Worden kentekens vastgelegd?","type":"janee","voedt":"scope.veldgroepen","waarde":"locatie","gegevens":[{"veldgroep":"locatie"}]},{"id":"toegang","label":"Krijgt de leverancier toegang tot gebouwen, systemen of gegevens?","type":"janee","voedt":"scope.omvang","waarde":"beheer","gegevens":[]},{"id":"beeld","label":"Worden foto's of camerabeelden van personen gemaakt?","type":"janee","voedt":"scope.veldgroepen","waarde":"biometrie","gegevens":[{"veldgroep":"biometrie"}]},{"id":"toegang","label":"Krijgt de inhuurkracht toegang tot systemen of gegevens van de organisatie?","type":"janee","voedt":"scope.omvang","waarde":"beheer","gegevens":[]},{"id":"vertrouwelijk","label":"Gaat het om stukken over personen of lopende procedures?","type":"janee","voedt":"scope.datasoorten","waarde":"persoonsgegevens","gegevens":[{"soort":"persoonsgegevens"}]},{"id":"iban","label":"Worden bankrekeningnummers en salarisgegevens verwerkt?","type":"janee","voedt":"scope.veldgroepen","waarde":"iban","gegevens":[{"veldgroep":"iban"}]},{"id":"locatie","label":"Worden locaties of kentekens van personen vastgelegd?","type":"janee","voedt":"scope.veldgroepen","waarde":"locatie","gegevens":[{"veldgroep":"locatie"}]},{"id":"beeld","label":"Worden camerabeelden van personen opgeslagen?","type":"janee","voedt":"scope.veldgroepen","waarde":"biometrie","gegevens":[{"veldgroep":"biometrie"}]},{"id":"gerubriceerd","label":"Zijn de stukken gerubriceerd (Departementaal Vertrouwelijk of hoger)?","type":"janee","voedt":"scope.opmerking","uitleg":"Geen selectieveld: leidt tot melding \"buiten dit hulpmiddel, volg het Rijksbeleid\"","gegevens":[]},{"id":"omvang","label":"Wat koopt u in?","type":"keuze","voedt":"scope.omvang","opties":["saas","hosting","beheer","advies","standaardsoftware"],"standaard":"beheer","uitleg":"saas = applicatie als dienst; hosting = opslag/back-up; beheer = onderhoud met toegang; advies = geen toegang tot gegevens; standaardsoftware = u draait het zelf","gegevens":[]}];
  var ti = CS.tenderinvoer = { status: "voorlopig", bron: "invoer-per-tendersoort.yaml", versie: 1 };
  ti.algemeen = [P[0],P[3]];
  ti.perGroep = {"ICT":[P[1],P[2]],"Sociaal domein en zorg":[P[1],P[11],P[12],P[13]],"Fysiek domein en bouw":[P[14],P[15]],"Facilitair":[P[14],P[18]],"Inhuur en advies":[P[14],P[20]],"Veiligheid en handhaving":[P[1],P[2],P[11],P[23]],"Rijk-specifiek":[P[1],P[2],P[11],P[12],P[5]],"Provincie en waterschap":[P[26],P[2]]};
  ti.perTender = {"ict-saas":[P[4],P[5]],"ict-iaas":[P[4],P[5],P[6]],"ict-m365":[P[4],P[5]],"ict-zaak":[P[4],P[5]],"ict-dms":[P[4],P[5]],"ict-burgerzaken":[P[4],P[5]],"ict-bi":[P[4],P[5]],"ict-iam":[P[4],P[5]],"ict-soc":[P[4],P[5]],"ict-pentest":[P[4],P[5],P[7]],"ict-integratie":[P[4],P[5]],"ict-ai":[P[4],P[5],P[8]],"ict-werkplek":[P[4],P[5],P[9]],"ict-contact":[P[4],P[5]],"ict-maatwerk":[P[4],P[5]],"ict-beheer":[P[4],P[5],P[10]],"ict-datacenter":[P[4],P[5],P[6]],"ict-netwerk":[P[4],P[5]],"ict-iot":[P[4],P[5]],"ict-tenderplatform":[P[4],P[5]],"fys-vergunningen":[P[16]],"fys-parkeren":[P[17]],"fac-beveiliging":[P[19]],"inh-juridisch":[P[21]],"inh-salaris":[P[22],P[12]],"vei-camera":[P[24]],"rijk-gerubriceerd":[P[25]],"prov-subsidies":[P[5]],"prov-omgeving":[P[5]],"ws-keringen":[P[5]],"ws-zuivering":[P[5]],"ws-scada":[P[5]],"ws-belasting":[P[5]],"ws-peilbeheer":[P[5]]};
  var GROEP = {"ict-saas":"ICT","ict-iaas":"ICT","ict-m365":"ICT","ict-zaak":"ICT","ict-dms":"ICT","ict-burgerzaken":"ICT","ict-bi":"ICT","ict-iam":"ICT","ict-soc":"ICT","ict-pentest":"ICT","ict-integratie":"ICT","ict-ai":"ICT","ict-werkplek":"ICT","ict-contact":"ICT","ict-web":"ICT","ict-maatwerk":"ICT","ict-beheer":"ICT","ict-datacenter":"ICT","ict-netwerk":"ICT","ict-gis":"ICT","ict-iot":"ICT","ict-tenderplatform":"ICT","soc-wmo":"Sociaal domein en zorg","soc-jeugd":"Sociaal domein en zorg","soc-beschermd":"Sociaal domein en zorg","soc-schuld":"Sociaal domein en zorg","soc-reintegratie":"Sociaal domein en zorg","soc-inburgering":"Sociaal domein en zorg","soc-leerlingenvervoer":"Sociaal domein en zorg","soc-wmo-vervoer":"Sociaal domein en zorg","soc-veilig-thuis":"Sociaal domein en zorg","soc-jgz":"Sociaal domein en zorg","soc-ggd":"Sociaal domein en zorg","soc-hulpmiddelen":"Sociaal domein en zorg","soc-fraude":"Sociaal domein en zorg","soc-clientondersteuning":"Sociaal domein en zorg","soc-kinderopvang":"Sociaal domein en zorg","fys-bouw":"Fysiek domein en bouw","fys-gww":"Fysiek domein en bouw","fys-onderhoud-openbare-ruimte":"Fysiek domein en bouw","fys-afval":"Fysiek domein en bouw","fys-riolering":"Fysiek domein en bouw","fys-energie":"Fysiek domein en bouw","fys-vastgoed":"Fysiek domein en bouw","fys-ontwerp":"Fysiek domein en bouw","fys-verlichting":"Fysiek domein en bouw","fys-groen":"Fysiek domein en bouw","fys-bodemsanering":"Fysiek domein en bouw","fys-verkeer":"Fysiek domein en bouw","fys-vergunningen":"Fysiek domein en bouw","fys-parkeren":"Fysiek domein en bouw","fys-woz":"Fysiek domein en bouw","fac-schoonmaak":"Facilitair","fac-catering":"Facilitair","fac-beveiliging":"Facilitair","fac-inrichting":"Facilitair","fac-print":"Facilitair","fac-wagenpark":"Facilitair","fac-drukwerk":"Facilitair","fac-opleiding":"Facilitair","fac-reizen":"Facilitair","inh-interim":"Inhuur en advies","inh-detachering":"Inhuur en advies","inh-ict":"Inhuur en advies","inh-advies":"Inhuur en advies","inh-juridisch":"Inhuur en advies","inh-accountant":"Inhuur en advies","inh-onderzoek":"Inhuur en advies","inh-salaris":"Inhuur en advies","inh-projectbureau":"Inhuur en advies","vei-camera":"Veiligheid en handhaving","vei-boa":"Veiligheid en handhaving","vei-crisis":"Veiligheid en handhaving","vei-bibob":"Veiligheid en handhaving","vei-persoonsgericht":"Veiligheid en handhaving","vei-anpr":"Veiligheid en handhaving","vei-brandweer":"Veiligheid en handhaving","vei-evenementen":"Veiligheid en handhaving","rijk-pdirekt":"Rijk-specifiek","rijk-reisdocumenten":"Rijk-specifiek","rijk-defensie":"Rijk-specifiek","rijk-gerubriceerd":"Rijk-specifiek","rijk-justitie":"Rijk-specifiek","rijk-belasting":"Rijk-specifiek","rijk-uitkeringen":"Rijk-specifiek","rijk-logius":"Rijk-specifiek","rijk-douane":"Rijk-specifiek","rijk-vreemdelingen":"Rijk-specifiek","rijk-statistiek":"Rijk-specifiek","rijk-subsidies":"Rijk-specifiek","rijk-diplomatie":"Rijk-specifiek","rijk-inlichtingen":"Rijk-specifiek","rijk-rws-ot":"Rijk-specifiek","rijk-kamerstukken":"Rijk-specifiek","rijk-rijksmail":"Rijk-specifiek","rijk-onderwijs":"Rijk-specifiek","prov-ov":"Provincie en waterschap","prov-wegen":"Provincie en waterschap","prov-natuur":"Provincie en waterschap","prov-subsidies":"Provincie en waterschap","prov-omgeving":"Provincie en waterschap","prov-gis":"Provincie en waterschap","ws-keringen":"Provincie en waterschap","ws-zuivering":"Provincie en waterschap","ws-scada":"Provincie en waterschap","ws-belasting":"Provincie en waterschap","ws-peilbeheer":"Provincie en waterschap"};

  var SOORT_PER_GROEP = { biometrie: 'bijzonder', gezondheid: 'bijzonder', inkomen: 'bijzonder', strafrecht: 'bijzonder', bijzonder: 'bijzonder', authenticatie: 'wettelijk' };
  function eigen(obj, sleutel) { return Object.prototype.hasOwnProperty.call(obj, sleutel); }

  // De velden voor een tendersoort: algemeen, dan de groep, dan de soort.
  ti.velden = function (tenderId) {
    var grp = tenderId && eigen(GROEP, tenderId) ? GROEP[tenderId] : '';
    var uit = ti.algemeen.slice();
    if (grp && eigen(ti.perGroep, grp)) uit = uit.concat(ti.perGroep[grp]);
    if (tenderId && eigen(ti.perTender, tenderId)) uit = uit.concat(ti.perTender[tenderId]);
    return uit;
  };

  ti.ingevuld = function (veld, waarde) {
    if (veld.type === 'janee') return waarde === true;
    if (veld.type === 'getal') return typeof waarde === 'number' && isFinite(waarde) && waarde > 0;
    return typeof waarde === 'string' && waarde.replace(/\s+/g, '') !== '';
  };

  ti.zichtbaar = function (veld, waarden) {
    return !veld.alsId || (waarden && waarden[veld.alsId] === true);
  };

  function veldgroep(id) {
    var l = CS.veldgroepen || [];
    for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i];
    return null;
  }
  function soortLabel(id) {
    var l = (CS.regels && CS.regels.gegevenssoorten) || [];
    for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i].label || id;
    return id;
  }
  function hoofd(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  // Kolomnaam voor een veldgroep, zo dat de bestaande combinatieregels de groep herkennen.
  function naamVoorGroep(gr) {
    var kand = [gr.naam].concat((gr.trefwoorden || []).map(hoofd));
    for (var i = 0; i < kand.length; i++) {
      try {
        if (CS.indeling && CS.indeling.kolomGroepen({ naam: kand[i] }).indexOf(gr.id) >= 0) return kand[i];
      } catch (e) { /* volgende */ }
    }
    return gr.naam;
  }

  // Antwoorden -> kolomregels zoals state.kolommen ze heeft. Alleen de gegevens, geen niveau.
  ti.naarKolommen = function (tenderId, waarden) {
    var uit = [], gezien = {}, iets = false;
    waarden = waarden || {};
    function voeg(naam, soort) {
      if (gezien[naam.toLowerCase()]) return;
      gezien[naam.toLowerCase()] = true;
      uit.push({
        blad: 'Uw antwoorden', naam: naam, itemId: null, regelId: null,
        soort: soort, voorstelSoort: soort, reden: 'U gaf dit zelf op.', handmatig: false
      });
    }
    ti.velden(tenderId).forEach(function (v) {
      if (!ti.zichtbaar(v, waarden) || !ti.ingevuld(v, waarden[v.id])) return;
      iets = true;
      (v.gegevens || []).forEach(function (gg) {
        if (gg.veldgroep) {
          var gr = veldgroep(gg.veldgroep);
          if (gr) voeg(naamVoorGroep(gr), SOORT_PER_GROEP[gr.id] || 'persoonsgegevens');
        } else if (gg.soort) {
          voeg(gg.naam || soortLabel(gg.soort), gg.soort);
        }
      });
    });
    // Wie de vragen heeft beantwoord zonder gegevens van personen te melden, houdt openbare gegevens over.
    if (!uit.length && iets) voeg(soortLabel('openbaar'), 'openbaar');
    return uit;
  };

})(typeof window !== 'undefined' ? window : globalThis);
