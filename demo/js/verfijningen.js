(function (root) {
  var CS = root.CS = root.CS || {};
  // VOORLOPIG. Concept, opgesteld met behulp van AI. De definitieve lijst volgt van het Zakelijk-team.
  // Alleen data. Een kenmerk is { id, label, eisen: [artikel-id, ...] (optioneel) }.
  function k(id, label, eisen) { return { id: id, label: label, eisen: eisen || [] }; }

  CS.verfijningen = {
    status: 'voorlopig',
    algemeen: [
      k('alg-locatie', 'Werk op locatie van de organisatie', ['beveiliging-vog']),
      k('alg-toegang', 'Toegang tot systemen van de organisatie', ['ict-soc-meldplicht']),
      k('alg-onderaannemers', 'Onderaannemers', ['combinatievorming']),
      k('alg-buiten-kantoortijd', 'Verwerking buiten kantoortijd', ['crisis-24-7']),
      k('alg-migratie', 'Migratie van bestaande gegevens', ['dataoverdracht']),
      k('alg-beheer', 'Beheer na oplevering', ['ict-leverancier-supply']),
      k('alg-hardware', 'Hardware wordt afgevoerd', ['vernietiging']),
      k('alg-kinderen', 'Gegevens van kinderen', ['doelbinding']),
      k('alg-doorlopend', 'Doorlopende dienst (niet eenmalig)', ['exit-portabiliteit']),
      k('alg-ai', 'Gebruik van kunstmatige intelligentie', ['ict-ai-toezicht', 'ict-ai-geen-training']),
      k('alg-buiten-eu', 'Leverancier of moederbedrijf buiten de EU', ['buitenlandse-bevelen', 'dpf-onafhankelijk'])
    ],
    perGroep: {
      'ICT': [
        k('ict-g-persoonsgegevens', 'Veel persoonsgegevens', ['verwerkersrelatie']),
        k('ict-g-koppelingen', 'Koppelingen met andere systemen', ['ict-open-standaarden']),
        k('ict-g-burgers', 'Gebruikt door burgers of bedrijven', ['ict-toegankelijkheid']),
        k('ict-g-broncode', 'Maatwerk of eigen broncode', ['ict-escrow']),
        k('ict-g-registraties', 'Gegevens uit basisregistraties', ['ict-datakwaliteit-terugmelden', 'basisregistratie-bsn']),
        k('ict-g-woo', 'Gegevens voor openbaarmaking (Woo)', ['woo-publicatie']),
        k('ict-g-bewaren', 'Archiefplichtige stukken', ['arch-bewaren-vernietigen'])
      ],
      'Sociaal domein en zorg': [
        k('soc-g-zorgdossier', 'Cliëntdossiers', ['soc-bewaartermijn-dossier']),
        k('soc-g-beroepsgeheim', 'Beroepsgeheim van medewerkers', ['soc-beroepsgeheim']),
        k('soc-g-istandaarden', 'Berichten via iStandaarden', ['soc-istandaarden']),
        k('soc-g-continuiteit', 'Zorg mag niet stoppen', ['soc-continuiteit-zorg']),
        k('soc-g-besluiten', 'Geautomatiseerde besluiten', ['soc-geautomatiseerd-besluit']),
        k('soc-g-rechtmatigheid', 'Controle op rechtmatigheid', ['soc-rechtmatigheid']),
        k('soc-g-klachten', 'Klachten en bezwaren', ['klacht-bezwaar-doorgeven'])
      ],
      'Fysiek domein en bouw': [
        k('fys-g-uav', 'Werk volgens UAV 2012', ['bouw-uav-2012']),
        k('fys-g-keten', 'Ketenaansprakelijkheid loonheffingen', ['bouw-ketenaansprakelijkheid']),
        k('fys-g-duurzaam', 'Duurzaamheidseisen', ['mvi-duurzaamheid']),
        k('fys-g-socialreturn', 'Social return', ['social-return']),
        k('fys-g-cao', 'Naleving cao', ['cao-naleving']),
        k('fys-g-kenteken', 'Kentekengegevens', ['parkeren-kenteken']),
        k('fys-g-opendata', 'Hergebruik als open data', ['open-data-hergebruik'])
      ],
      'Facilitair': [
        k('fac-g-personeel', 'Personeel van de leverancier op locatie', ['beveiliging-vog']),
        k('fac-g-cao', 'Naleving cao', ['cao-naleving']),
        k('fac-g-socialreturn', 'Social return', ['social-return']),
        k('fac-g-duurzaam', 'Duurzaamheidseisen', ['mvi-duurzaamheid']),
        k('fac-g-voertuigen', 'Voertuigen', ['wagen-zero-emissie']),
        k('fac-g-sleutels', 'Sleutels of toegangspassen')
      ],
      'Inhuur en advies': [
        k('inh-g-dba', 'Zzp-ers of schijnzelfstandigheid', ['inhuur-dba']),
        k('inh-g-waadi', 'Uitzendkrachten', ['inhuur-waadi']),
        k('inh-g-tarieven', 'Maximumtarieven', ['inhuur-tarieven']),
        k('inh-g-onafhankelijk', 'Onafhankelijk oordeel nodig', ['inhuur-onafhankelijk']),
        k('inh-g-accountant', 'Accountantscontrole', ['accountant-controle']),
        k('inh-g-vertrouwelijk', 'Vertrouwelijke stukken', ['geheimhouding'])
      ],
      'Veiligheid en handhaving': [
        k('vei-g-politie', 'Politiegegevens', ['politiegegevens-verwerker']),
        k('vei-g-camera', 'Camerabeelden', ['cam-gemeentewet']),
        k('vei-g-boa', 'Bevoegdheden van BOA\'s', ['boa-bevoegdheden']),
        k('vei-g-bibob', 'Bibob-adviezen', ['bibob-geheimhouding']),
        k('vei-g-crisis', 'Bereikbaar in een crisis', ['crisis-24-7']),
        k('vei-g-adres', 'Geheime adressen', ['brp-verstrekkingsbeperking'])
      ],
      'Rijk-specifiek': [
        k('rijk-g-gerubriceerd', 'Gerubriceerde informatie', ['rijk-vir-bi']),
        k('rijk-g-bsn', 'Burgerservicenummer', ['basisregistratie-bsn']),
        k('rijk-g-suwinet', 'Gegevens uit Suwinet', ['suwinet-toegang']),
        k('rijk-g-digid', 'Inloggen met DigiD', ['rijk-digid-betrouwbaarheid']),
        k('rijk-g-export', 'Exportcontrole of sancties', ['rijk-exportcontrole', 'sanctiebestendigheid']),
        k('rijk-g-statistiek', 'Microdata', ['rijk-statistiek-microdata']),
        k('rijk-g-ambtenaren', 'Personeelsgegevens van ambtenaren', ['rijk-pdirekt-personeel'])
      ],
      'Provincie en waterschap': [
        k('prov-g-ot', 'Besturing van installaties (OT)', ['ws-ot-beveiliging']),
        k('prov-g-kering', 'Gegevens over waterkeringen', ['ws-waterkering-gegevens']),
        k('prov-g-heffing', 'Gegevens voor belastingen', ['ws-heffing-gegevens']),
        k('prov-g-subsidie', 'Subsidies', ['subsidie-awb']),
        k('prov-g-concessie', 'Concessie', ['ov-concessie']),
        k('prov-g-dijk', 'Prestatiecontract', ['ws-dijk-aanbesteding'])
      ]
    },
    perTender: {
      'ict-saas': [
        k('saas-hosting-eu', 'Hosting alleen in de EU', ['locatie-2']),
        k('saas-sso', 'Single sign-on met onze inlog', ['ict-open-standaarden']),
        k('saas-api', 'Koppelingen via API', ['ict-open-standaarden']),
        k('saas-ai', 'Ingebouwde AI-functies', ['ict-ai-geen-training']),
        k('saas-exit', 'Overstappen naar een andere aanbieder', ['ict-exit-data-act'])
      ],
      'ict-iaas': [
        k('iaas-sleutels', 'Eigen sleutelbeheer', ['versleuteling-3']),
        k('iaas-multi', 'Meerdere clouds', ['exit-portabiliteit']),
        k('iaas-herstel', 'Herstel binnen uren', ['ict-beschikbaarheid']),
        k('iaas-logging', 'Logbestanden bewaren', ['arch-bewaren-vernietigen'])
      ],
      'ict-m365': [
        k('m365-mail', 'E-mail en agenda', ['ict-exit-data-act']),
        k('m365-teams', 'Samenwerken met externen', ['ict-subverwerkers']),
        k('m365-copilot', 'AI-assistent', ['ict-ai-geen-training']),
        k('m365-telemetrie', 'Telemetriegegevens naar de leverancier', ['doelbinding'])
      ],
      'ict-ai': [
        k('ai-training', 'Training op eigen gegevens', ['ict-ai-geen-training']),
        k('ai-besluiten', 'Ondersteunt besluiten over burgers', ['ict-ai-toezicht']),
        k('ai-uitleg', 'Uitleg over de uitkomsten', ['ict-ai-toezicht']),
        k('ai-woo', 'Uitkomsten openbaar maken', ['woo-publicatie'])
      ],
      'ict-maatwerk': [
        k('maat-broncode', 'Broncode in escrow', ['ict-escrow']),
        k('maat-onderhoud', 'Onderhoud door de leverancier', ['ict-leverancier-supply']),
        k('maat-eigendom', 'Rechten op de software'),
        k('maat-test', 'Penetratietest voor oplevering', ['ict-pentest-kader'])
      ],
      'ict-beheer': [
        k('beheer-admin', 'Beheerders met hoge rechten', ['personeel']),
        k('beheer-24-7', 'Bereikbaar 24 uur per dag', ['crisis-24-7']),
        k('beheer-afstand', 'Beheer op afstand', ['locatie-2']),
        k('beheer-meldplicht', 'Meldplicht bij incidenten', ['ict-soc-meldplicht'])
      ],
      'soc-wmo': [
        k('wmo-pgb', 'Persoonsgebonden budget'),
        k('wmo-dossier', 'Cliëntdossier bij de aanbieder', ['soc-bewaartermijn-dossier']),
        k('wmo-vervoer', 'Vervoer van cliënten', ['soc-vervoer-chauffeur']),
        k('wmo-overgang', 'Overgang naar een andere aanbieder', ['soc-continuiteit-zorg'])
      ],
      'soc-jeugd': [
        k('jeugd-dossier', 'Dossiers van jongeren', ['soc-bewaartermijn-dossier']),
        k('jeugd-geheim', 'Beroepsgeheim', ['soc-beroepsgeheim']),
        k('jeugd-gecertificeerd', 'Gecertificeerde instelling', ['soc-rechtmatigheid']),
        k('jeugd-overgang', 'Overgang naar een andere aanbieder', ['soc-continuiteit-zorg'])
      ],
      'soc-beschermd': [
        k('besch-24-7', 'Verblijf met begeleiding dag en nacht', ['soc-continuiteit-zorg']),
        k('besch-dossier', 'Cliëntdossiers', ['soc-bewaartermijn-dossier']),
        k('besch-vog', 'Verklaring omtrent het gedrag', ['beveiliging-vog'])
      ],
      'soc-leerlingenvervoer': [
        k('llv-kinderen', 'Vervoer van kinderen', ['soc-vervoer-chauffeur']),
        k('llv-vog', 'Verklaring omtrent het gedrag', ['beveiliging-vog']),
        k('llv-routes', 'Ritgegevens en routes', ['parkeren-kenteken']),
        k('llv-zero', 'Schone voertuigen', ['wagen-zero-emissie'])
      ],
      'fys-bouw': [
        k('bouw-uav', 'Uitvoering volgens UAV 2012', ['bouw-uav-2012']),
        k('bouw-onderaanneming', 'Onderaanneming', ['bouw-ketenaansprakelijkheid']),
        k('bouw-duurzaam', 'Duurzaam bouwen', ['mvi-duurzaamheid']),
        k('bouw-socialreturn', 'Social return', ['social-return'])
      ],
      'fys-afval': [
        k('afval-voertuigen', 'Inzameling met voertuigen', ['wagen-zero-emissie']),
        k('afval-cao', 'Naleving cao', ['cao-naleving']),
        k('afval-container', 'Containers met sensoren', ['ict-iot-wifi']),
        k('afval-duurzaam', 'Hergebruik en duurzaamheid', ['mvi-duurzaamheid'])
      ],
      'fys-energie': [
        k('energie-meter', 'Meetgegevens van gebouwen', ['doelbinding']),
        k('energie-duurzaam', 'Duurzaamheidseisen', ['mvi-duurzaamheid']),
        k('energie-ot', 'Besturing van installaties', ['ws-ot-beveiliging']),
        k('energie-onderhoud', 'Onderhoud na oplevering', ['ict-leverancier-supply'])
      ],
      'fac-schoonmaak': [
        k('schoon-nacht', 'Werk buiten kantoortijd', ['beveiliging-vog']),
        k('schoon-cao', 'Naleving cao', ['cao-naleving']),
        k('schoon-socialreturn', 'Social return', ['social-return']),
        k('schoon-sleutels', 'Sleutels of toegangspassen')
      ],
      'fac-beveiliging': [
        k('bev-vog', 'Verklaring omtrent het gedrag', ['beveiliging-vog']),
        k('bev-camera', 'Camerabeelden', ['cam-gemeentewet']),
        k('bev-meldkamer', 'Meldkamer 24 uur per dag', ['crisis-24-7']),
        k('bev-cao', 'Naleving cao', ['cao-naleving'])
      ],
      'fac-wagenpark': [
        k('wagen-zero', 'Schone voertuigen', ['wagen-zero-emissie']),
        k('wagen-kenteken', 'Kentekengegevens', ['parkeren-kenteken']),
        k('wagen-lease', 'Lease in plaats van koop'),
        k('wagen-telematica', 'Rit- en locatiegegevens', ['doelbinding'])
      ],
      'fac-inrichting': [
        k('inr-verhuizing', 'Verhuizing van kantoor of afdeling'),
        k('inr-archief', 'Verhuizing van archieven', ['arch-bewaren-vernietigen']),
        k('inr-afvoer', 'Afvoer van oude meubels of apparatuur', ['vernietiging']),
        k('inr-duurzaam', 'Duurzaamheidseisen', ['mvi-duurzaamheid'])
      ],
      'inh-interim': [
        k('interim-dba', 'Zzp-ers', ['inhuur-dba']),
        k('interim-tarief', 'Maximumtarieven', ['inhuur-tarieven']),
        k('interim-onafhankelijk', 'Onafhankelijk oordeel nodig', ['inhuur-onafhankelijk']),
        k('interim-geheim', 'Toegang tot vertrouwelijke stukken', ['geheimhouding'])
      ],
      'inh-ict': [
        k('inhict-toegang', 'Toegang tot productiesystemen', ['ict-soc-meldplicht']),
        k('inhict-dba', 'Zzp-ers', ['inhuur-dba']),
        k('inhict-vog', 'Verklaring omtrent het gedrag', ['beveiliging-vog']),
        k('inhict-afstand', 'Werk op afstand', ['locatie-2'])
      ],
      'vei-camera': [
        k('cam-openbaar', 'Camera\'s in de openbare ruimte', ['cam-gemeentewet']),
        k('cam-anpr', 'Kentekenherkenning', ['parkeren-kenteken']),
        k('cam-bewaar', 'Bewaartermijn van beelden', ['cam-gemeentewet']),
        k('cam-ai', 'Automatische beeldanalyse', ['ict-ai-toezicht'])
      ],
      'vei-boa': [
        k('boa-uitrusting', 'Uitrusting en bevoegdheden', ['boa-bevoegdheden']),
        k('boa-bodycam', 'Bodycams', ['cam-gemeentewet']),
        k('boa-politie', 'Politiegegevens', ['politiegegevens-verwerker'])
      ],
      'rijk-pdirekt': [
        k('pdir-salaris', 'Salarisgegevens', ['rijk-pdirekt-personeel']),
        k('pdir-bsn', 'Burgerservicenummer', ['basisregistratie-bsn']),
        k('pdir-verlof', 'Verlof en verzuim', ['doelbinding'])
      ],
      'prov-ov': [
        k('ov-concessie', 'Concessie', ['ov-concessie']),
        k('ov-reisinfo', 'Reisinformatie en open data', ['open-data-hergebruik']),
        k('ov-zero', 'Schone voertuigen', ['wagen-zero-emissie']),
        k('ov-cao', 'Naleving cao', ['cao-naleving'])
      ],
      'ws-scada': [
        k('scada-ot', 'Besturing van installaties (OT)', ['ws-ot-beveiliging']),
        k('scada-afstand', 'Onderhoud op afstand', ['locatie-2']),
        k('scada-24-7', 'Bereikbaar 24 uur per dag', ['crisis-24-7']),
        k('scada-kering', 'Gegevens over waterkeringen', ['ws-waterkering-gegevens'])
      ]
    },

    // Kenmerken die bij deze keuze horen: eerst de tender, dan de groep, dan algemeen.
    voor: function (tenderId) {
      var t = (CS.tendersoorten || []).filter(function (x) { return x.id === tenderId; })[0];
      var groep = t ? t.groep : '';
      return {
        tender: (this.perTender[tenderId] || []).slice(),
        groep: (this.perGroep[groep] || []).slice(),
        algemeen: this.algemeen.slice()
      };
    },
    zoek: function (id) {
      var uit = null, self = this;
      function scan(l) { l.forEach(function (x) { if (x.id === id) uit = x; }); }
      scan(self.algemeen);
      Object.keys(self.perGroep).forEach(function (g) { scan(self.perGroep[g]); });
      Object.keys(self.perTender).forEach(function (g) { scan(self.perTender[g]); });
      return uit;
    }
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
