(function (root) {
  var CS = root.CS = root.CS || {};
  // VOORLOPIG. Concept, opgesteld met behulp van AI. Vragen om gegevens te beschrijven zonder database.
  // Het veld bepaalt niets over het niveau: het zegt alleen welke gegevens er zijn. De vaste regels beslissen daarna.
  // veld = { id, label, type: 'tekst'|'getal'|'keuze'|'janee', opties?, alsId?, gegevens?: [{ naam, veldgroep | soort }] }
  function t(id, label, gegevens, alsId) { return { id: id, label: label, type: 'tekst', gegevens: gegevens || [], alsId: alsId }; }
  function n(id, label, gegevens) { return { id: id, label: label, type: 'getal', gegevens: gegevens || [] }; }
  function k(id, label, opties) { return { id: id, label: label, type: 'keuze', opties: opties, gegevens: [] }; }
  function j(id, label, gegevens, alsId) { return { id: id, label: label, type: 'janee', gegevens: gegevens || [], alsId: alsId }; }
  function o(naam) { return { naam: naam, soort: 'openbaar' }; }
  function g(veldgroep) { return { veldgroep: veldgroep }; }

  var PG = 'pg';
  var ti = CS.tenderinvoer = {
    status: 'voorlopig',
    algemeen: [
      t('wat', 'Wat wilt u inkopen of laten doen?', [o('Omschrijving van de dienst')]),
      k('vaak', 'Hoe vaak?', ['Eenmalig', 'Elke dag', 'Elke week', 'Elke maand', 'Elk jaar']),
      t('wanneer', 'Wanneer (dag en tijd)?', [o('Planning en tijden')]),
      n('mensen', 'Voor hoeveel mensen?', [o('Aantal deelnemers')]),
      j(PG, 'Verwerkt de leverancier gegevens van personen?'),
      j('pg-naam', 'Naam', [g('naam')], PG),
      j('pg-contact', 'Contactgegevens (adres, telefoon, e-mail)', [g('adres'), g('telefoon'), g('email')], PG),
      j('pg-bsn', 'BSN', [g('bsn')], PG),
      j('pg-financieel', 'Financiele gegevens (bankrekening, inkomen)', [g('iban'), g('inkomen')], PG),
      j('pg-gezondheid', 'Gezondheid', [g('gezondheid')], PG),
      j('pg-anders', 'Andere gegevens van personen', [{ naam: 'Overige gegevens van personen', soort: 'persoonsgegevens' }], PG)
    ],
    perGroep: {
      'ICT': [
        j('ict-inloggen', 'Medewerkers loggen in bij de leverancier', [g('authenticatie')]),
        j('ict-burgers', 'Burgers of bedrijven gebruiken het systeem', [o('Gebruik door burgers of bedrijven')]),
        j('ict-geboorte', 'Geboortedatum wordt vastgelegd', [g('geboortedatum')], PG),
        n('ict-gebruikers', 'Aantal gebruikers van het systeem', [o('Gebruikersaantallen')]),
        j('ict-koppeling', 'Koppeling met andere systemen', [o('Koppelingen met andere systemen')])
      ],
      'Sociaal domein en zorg': [
        j('soc-dossier', 'Er is een dossier per cliënt', [{ naam: 'Cliëntdossier', soort: 'persoonsgegevens' }]),
        j('soc-geboorte', 'Geboortedatum wordt vastgelegd', [g('geboortedatum')], PG),
        j('soc-minderjarig', 'Het gaat (ook) om kinderen', [{ naam: 'Gegevens van minderjarigen', soort: 'bijzonder' }]),
        j('soc-werkgever', 'Werkgever of inkomensbron wordt vastgelegd', [g('werkgever')], PG),
        j('soc-familie', 'Gezinssituatie wordt vastgelegd', [g('familie')], PG),
        j('soc-strafrecht', 'Strafrechtelijke gegevens komen voor', [g('strafrecht')], PG)
      ],
      'Fysiek domein en bouw': [
        t('fys-plaats', 'Waar vindt het werk plaats?', [o('Plaats van het werk')]),
        n('fys-bedrag', 'Geschatte waarde in euro', [o('Geschatte waarde')]),
        j('fys-tekeningen', 'Er zijn tekeningen of plannen', [o('Tekeningen en plannen')]),
        j('fys-kenteken', 'Kentekens worden vastgelegd', [{ naam: 'Kentekengegevens', soort: 'persoonsgegevens' }]),
        j('fys-bewoners', 'Bewoners of eigenaren worden benaderd', [g('adres')], PG)
      ],
      'Facilitair': [
        t('fac-gebouw', 'Voor welk gebouw of welke ruimte?', [o('Gebouw of ruimte')]),
        j('fac-personeel', 'Personeel van de leverancier komt op locatie', [o('Aanwezigheid van leveranciers op locatie')]),
        j('fac-pas', 'Er worden toegangspassen of sleutels uitgegeven', [{ naam: 'Toegangspassen en sleutels', soort: 'persoonsgegevens' }]),
        j('fac-foto', 'Er worden foto\'s of beelden gemaakt', [g('biometrie')]),
        j('fac-bezoekers', 'Bezoekers worden geregistreerd', [{ naam: 'Bezoekersregistratie', soort: 'persoonsgegevens' }])
      ],
      'Inhuur en advies': [
        t('inh-functie', 'Welke functie of welk advies?', [o('Functie of adviesonderwerp')]),
        n('inh-uren', 'Aantal uren per week', [o('Omvang in uren')]),
        j('inh-systemen', 'Toegang tot systemen van de organisatie', [g('authenticatie')]),
        j('inh-cv', 'Cv\'s of beoordelingen van kandidaten', [g('werkgever')]),
        j('inh-vertrouwelijk', 'Vertrouwelijke stukken', [{ naam: 'Vertrouwelijke stukken', soort: 'wettelijk' }])
      ],
      'Veiligheid en handhaving': [
        j('vei-beeld', 'Camerabeelden of foto\'s van personen', [g('biometrie')]),
        j('vei-kenteken', 'Kentekens worden gelezen', [{ naam: 'Kentekengegevens', soort: 'persoonsgegevens' }]),
        j('vei-strafrecht', 'Strafrechtelijke gegevens komen voor', [g('strafrecht')], PG),
        j('vei-melding', 'Meldingen of verslagen van incidenten', [{ naam: 'Incidentmeldingen', soort: 'persoonsgegevens' }]),
        j('vei-bewaren', 'Beelden of stukken moeten bewaard blijven', [o('Bewaarde stukken')])
      ],
      'Rijk-specifiek': [
        j('rijk-geheim', 'Stukken zijn gerubriceerd', [{ naam: 'Gerubriceerde stukken', soort: 'staatsgeheim' }]),
        j('rijk-wet', 'Gegevens die de wet noemt', [{ naam: 'Wettelijk geregelde gegevens', soort: 'wettelijk' }]),
        j('rijk-burgers', 'Gegevens van burgers', [{ naam: 'Gegevens van burgers', soort: 'persoonsgegevens' }]),
        j('rijk-ambtenaren', 'Gegevens van ambtenaren', [g('werkgever')], PG)
      ],
      'Provincie en waterschap': [
        j('prov-gebied', 'Gegevens over een gebied of object', [o('Gebied of object')]),
        j('prov-eigenaren', 'Eigenaren of grondgebruikers', [g('adres')], PG),
        j('prov-belasting', 'Aanslagen of heffingen', [g('iban')], PG),
        j('prov-sturing', 'Besturing van installaties op afstand', [{ naam: 'Besturingsgegevens', soort: 'wettelijk' }]),
        n('prov-aantal', 'Aantal objecten', [o('Aantal objecten')])
      ]
    },
    perTender: {
      'fac-inrichting': [
        t('inr-ruimte', 'Welke ruimte of ruimtes?', [o('Ruimte en inrichting')]),
        n('inr-opp', 'Oppervlakte in m2', [o('Oppervlakte')]),
        j('inr-reservering', 'Wie de ruimte huurt of reserveert wordt vastgelegd', [{ naam: 'Reserveringen op naam', soort: 'persoonsgegevens' }])
      ],
      'fac-schoonmaak': [
        t('sch-gebouw', 'Welke gebouwen?', [o('Gebouwen en ruimtes')]),
        j('sch-sleutel', 'De leverancier krijgt sleutels of toegang buiten kantoortijd', [o('Toegang buiten kantoortijd')]),
        n('sch-opp', 'Oppervlakte in m2', [o('Oppervlakte')])
      ],
      'fac-catering': [
        j('cat-allergie', 'Allergieën of dieetwensen van personen', [g('gezondheid')]),
        j('cat-bestelling', 'Bestellingen op naam', [g('naam')], PG),
        n('cat-porties', 'Aantal maaltijden per dag', [o('Aantal maaltijden')])
      ],
      'fac-beveiliging': [
        j('bev-pas', 'Passen of foto\'s van medewerkers', [g('biometrie')]),
        j('bev-bezoekers', 'Bezoekerslijst met namen', [g('naam')], PG),
        t('bev-tijden', 'Op welke tijden is bewaking nodig?', [o('Bewakingstijden')])
      ],
      'fac-print': [
        j('prt-scans', 'Gescande post of documenten', [o('Gescande documenten')]),
        j('prt-post', 'Post met persoonlijke inhoud', [{ naam: 'Persoonlijke post', soort: 'persoonsgegevens' }]),
        n('prt-pagina', 'Aantal pagina\'s per maand', [o('Aantal pagina\'s')])
      ],
      'fac-wagenpark': [
        j('wag-kenteken', 'Kentekens en bestuurders', [{ naam: 'Kentekens en bestuurders', soort: 'persoonsgegevens' }]),
        j('wag-rit', 'Ritgegevens met plaats en tijd', [g('locatie')]),
        n('wag-aantal', 'Aantal voertuigen', [o('Aantal voertuigen')])
      ],
      'fac-reizen': [
        j('rei-paspoort', 'Paspoortnummers van reizigers', [g('idDoc')]),
        j('rei-geboorte', 'Geboortedatum van reizigers', [g('geboortedatum')]),
        t('rei-bestemming', 'Naar welke bestemming?', [o('Bestemming')])
      ],
      'fac-opleiding': [
        j('opl-cursisten', 'Cursisten staan op naam', [g('naam')], PG),
        j('opl-resultaat', 'Resultaten per cursist', [{ naam: 'Cursusresultaten', soort: 'persoonsgegevens' }]),
        t('opl-onderwerp', 'Welk onderwerp?', [o('Onderwerp van de opleiding')])
      ],
      'ict-saas': [
        j('saas-inlog', 'Medewerkers loggen in', [g('authenticatie')]),
        n('saas-gebruikers', 'Aantal gebruikers', [o('Aantal gebruikers')]),
        j('saas-dossiers', 'Er worden dossiers of documenten opgeslagen', [o('Documenten en dossiers')])
      ],
      'ict-m365': [
        j('m365-mail', 'E-mail en agenda\'s', [g('email')]),
        n('m365-licenties', 'Aantal licenties', [o('Aantal licenties')]),
        j('m365-bestanden', 'Bestanden op een gedeelde schijf', [o('Gedeelde bestanden')])
      ],
      'ict-web': [
        j('web-formulier', 'Formulieren met gegevens van bezoekers', [g('email')]),
        j('web-inlog', 'Inloggen met DigiD of een account', [g('authenticatie')]),
        t('web-onderwerp', 'Waar gaat de website over?', [o('Onderwerp van de website')])
      ],
      'ict-werkplek': [
        n('wp-aantal', 'Aantal werkplekken', [o('Aantal werkplekken')]),
        j('wp-inlog', 'Medewerkers loggen in', [g('authenticatie')]),
        j('wp-thuis', 'Thuiswerken', [o('Thuiswerken')])
      ],
      'soc-wmo': [
        j('wmo-inwoners', 'Aanvragen van inwoners', [g('naam')]),
        j('wmo-bsn', 'BSN van inwoners', [g('bsn')]),
        j('wmo-gezondheid', 'Gezondheid of beperking', [g('gezondheid')])
      ],
      'soc-jeugd': [
        j('jeu-kind', 'Gegevens van kinderen', [{ naam: 'Gegevens van minderjarigen', soort: 'bijzonder' }]),
        j('jeu-bsn', 'BSN van kind of ouder', [g('bsn')]),
        j('jeu-gezondheid', 'Gezondheid of zorgvraag', [g('gezondheid')])
      ],
      'fys-vastgoed': [
        t('vas-pand', 'Welk pand?', [o('Pand')]),
        j('vas-huurders', 'Huurders staan op naam', [g('naam')], PG),
        n('vas-opp', 'Oppervlakte in m2', [o('Oppervlakte')])
      ],
      'fys-parkeren': [
        j('par-kenteken', 'Kentekens', [{ naam: 'Kentekengegevens', soort: 'persoonsgegevens' }]),
        j('par-vergunning', 'Vergunninghouders met adres', [g('adres')]),
        j('par-betaling', 'Betalingen met bankrekening', [g('iban')])
      ],
      'vei-camera': [
        j('cam-beeld', 'Beelden van personen', [g('biometrie')]),
        j('cam-plaats', 'Plaats en tijd van de beelden', [g('locatie')]),
        n('cam-aantal', 'Aantal camera\'s', [o('Aantal camera\'s')])
      ],
      'vei-evenementen': [
        t('eve-evenement', 'Welk evenement?', [o('Evenement')]),
        j('eve-aanvrager', 'Aanvrager staat op naam', [g('naam')]),
        n('eve-bezoekers', 'Verwacht aantal bezoekers', [o('Aantal bezoekers')])
      ],
      'inh-interim': [
        j('int-cv', 'Cv\'s en gesprekken', [g('werkgever')]),
        j('int-systemen', 'Toegang tot systemen', [g('authenticatie')]),
        n('int-uren', 'Aantal uren per week', [o('Omvang in uren')])
      ]
    }
  };

  // Een veld met gegevens van personen verschijnt pas als bij "gegevens van personen" ja is gekozen.
  function persoonlijk(gg) {
    return gg.veldgroep ? gg.veldgroep !== 'authenticatie' : (gg.soort === 'persoonsgegevens' || gg.soort === 'bijzonder');
  }
  function sluit(v) { if (!v.alsId && v.id !== PG && (v.gegevens || []).some(persoonlijk)) v.alsId = PG; }
  ti.algemeen.forEach(sluit);
  Object.keys(ti.perGroep).forEach(function (x) { ti.perGroep[x].forEach(sluit); });
  Object.keys(ti.perTender).forEach(function (x) { ti.perTender[x].forEach(sluit); });

  var SOORT_PER_GROEP = { biometrie: 'bijzonder', gezondheid: 'bijzonder', inkomen: 'bijzonder', strafrecht: 'bijzonder', bijzonder: 'bijzonder', authenticatie: 'wettelijk' };

  function groepVan(tenderId) {
    var l = CS.tendersoorten || [];
    for (var i = 0; i < l.length; i++) if (l[i].id === tenderId) return l[i].groep;
    return '';
  }
  function eigen(obj, sleutel) { return Object.prototype.hasOwnProperty.call(obj, sleutel); }

  // De velden voor een tendersoort: algemeen, dan de groep, dan de soort.
  ti.velden = function (tenderId) {
    var grp = groepVan(tenderId);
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
    var uit = [], gezien = {};
    waarden = waarden || {};
    ti.velden(tenderId).forEach(function (v) {
      if (!ti.zichtbaar(v, waarden) || !ti.ingevuld(v, waarden[v.id])) return;
      (v.gegevens || []).forEach(function (gg) {
        var naam, soort;
        if (gg.veldgroep) {
          var gr = veldgroep(gg.veldgroep);
          if (!gr) return;
          naam = naamVoorGroep(gr); soort = SOORT_PER_GROEP[gr.id] || 'persoonsgegevens';
        } else { naam = gg.naam; soort = gg.soort; }
        if (gezien[naam.toLowerCase()]) return;
        gezien[naam.toLowerCase()] = true;
        uit.push({
          blad: 'Uw antwoorden', naam: naam, itemId: null, regelId: null,
          soort: soort, voorstelSoort: soort, reden: 'U gaf dit zelf op.', handmatig: false
        });
      });
    });
    return uit;
  };
})(typeof window !== 'undefined' ? window : globalThis);
