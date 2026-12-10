// Verantwoordingsregister (bonus C6): één keer vastleggen, meermaals verantwoorden.
// Eén register met profielbesluiten, maatregelen, uitzonderingen en geaccepteerde restrisico's per tender.
// Daaruit volgen de overzichten voor de bestuursrapportage, Cbw/NIS2, Wwke, Rijkscloudbeleid en AVG.
// Pure functies: geen DOM, geen opslag, geen netwerk. Geen LLM: de indeling per kader is een vaste lijst trefwoorden
// op de bron van elke eis. Het register zegt niet of een wet voor de organisatie geldt; dat beoordeelt de jurist.
(function (root) {
  var CS = root.CS = root.CS || {};
  var VERSIE = 1;

  // Kaders met de trefwoorden waarop een eis (bron + titel) eraan wordt gekoppeld.
  var KADERS = [
    { id: 'cbw-nis2', titel: 'Cyberbeveiligingswet (Cbw) / NIS2', geldt: 'Alleen als de organisatie een essentiële of belangrijke entiteit is.',
      trefwoorden: /\b(NIS2|NIS-2|Cbw|Cyberbeveiligingswet|BIO|ISO[ -]?27001|incident|meldplicht|kwetsbaar|logging|toegang|beveilig)/i },
    { id: 'wwke', titel: 'Wet weerbaarheid kritieke entiteiten (Wwke)', geldt: 'Alleen als de organisatie als kritieke entiteit is aangewezen.',
      trefwoorden: /\b(Wwke|weerbaarheid|kritieke entiteit|CER|continu[iï]teit|herstel|uitwijk|exit|beschikbaarheid|back-?up)/i },
    { id: 'rijkscloud', titel: 'Rijkscloudbeleid', geldt: 'Voor het Rijk verplicht; voor gemeenten en andere overheden als richtlijn.',
      trefwoorden: /\b(Rijkscloud|cloud|SEAL|SOV-\d|Sovereignty|soevereinit|jurisdictie|Buitenlands Bevel|art\. 48)/i },
    { id: 'avg', titel: 'AVG', geldt: 'Als er persoonsgegevens worden verwerkt.',
      trefwoorden: /\b(AVG|persoonsgegevens|verwerk|DPIA|subverwerker|doorgifte|datalek)/i }
  ];
  var BESTUUR = { id: 'bestuur', titel: 'Bestuursrapportage' };

  function tekst(x) { return String(x == null ? '' : x).trim(); }
  function lijst(x) { return Array.isArray(x) ? x : []; }
  function kadersVan(bron, titel) {
    var t = tekst(bron) + ' ' + tekst(titel);
    return KADERS.filter(function (k) { return k.trefwoorden.test(t); }).map(function (k) { return k.id; });
  }
  function alleKaders() { return KADERS.map(function (k) { return k.id; }); }
  function sleutelVan(c) { return [c.organisatie || 'onbekende organisatie', c.tendersoort || 'onbekende tender', c.naam || ''].join(' | '); }

  // Kantoorstatus van een wijziging: 'goedgekeurd', 'afgekeurd', 'open' of '' (nog niet bij het Kantoor aangekomen).
  function kantoorStatus(x, st) {
    var K = CS.kantoor;
    return K && typeof K.statusVan === 'function' ? K.statusVan(x, st) : '';
  }
  function restrisicoStatus(s) {
    if (s === 'goedgekeurd') return 'geaccepteerd';
    if (s === 'afgekeurd') return 'afgewezen';
    return 'voorgesteld';
  }

  // invoer: { context: { organisatie, tendersoort, naam, sealNiveau, richtlijnen },
  //           profiel: { niveau, voorstel, onderbouwing, formule }, eisen: rijen uit CS.selectie.exportRijen,
  //           kantoor: wachtrij uit CS.kantoor, kantoorStatus: optioneel, nu: optioneel ISO-tijd }
  function maak(invoer) {
    invoer = invoer || {};
    var c = invoer.context || {}, p = invoer.profiel || {};
    var ctx = { organisatie: tekst(c.organisatie), tendersoort: tekst(c.tendersoort), naam: tekst(c.naam), richtlijnen: tekst(c.richtlijnen) };
    var nu = invoer.nu ? String(invoer.nu) : new Date().toISOString();
    var niveau = p.niveau == null || p.niveau === '' ? (c.sealNiveau === '' || c.sealNiveau == null ? null : Number(c.sealNiveau)) : Number(p.niveau);
    var voorstel = p.voorstel == null || p.voorstel === '' ? null : Number(p.voorstel);
    var rec = [];

    rec.push({ id: 'profiel', soort: 'profielbesluit', titel: 'Beschermingsniveau SEAL-' + (niveau == null ? '?' : niveau),
      niveau: niveau, voorstel: voorstel, onderbouwing: tekst(p.onderbouwing), formule: p.formule || null,
      verantwoordelijke: 'ambtenaar (niet de software)', kaders: alleKaders() });

    if (niveau != null && voorstel != null && niveau < voorstel) {
      rec.push({ id: 'restrisico-niveau', soort: 'restrisico', titel: 'Lager niveau gekozen dan voorgesteld (SEAL-' + voorstel + ' naar SEAL-' + niveau + ')',
        reden: tekst(p.onderbouwing), status: tekst(p.onderbouwing) ? 'geaccepteerd' : 'voorgesteld',
        verantwoordelijke: 'ambtenaar', kaders: alleKaders() });
    }

    lijst(invoer.eisen).forEach(function (r) {
      if (!r || r.id === 'ONDERBOUWING') return;
      if (r.regel === 'gekozen') {
        rec.push({ id: 'maatregel-' + r.id, soort: 'maatregel', eisId: r.id, titel: tekst(r.eis), bron: tekst(r.bron), reden: tekst(r.reden), kaders: kadersVan(r.bron, r.eis) });
      }
    });

    var st = invoer.kantoorStatus;
    lijst(invoer.kantoor).forEach(function (x) {
      if (!x || !x.id) return;
      var s = kantoorStatus(x, st), bron = '';
      lijst(invoer.eisen).forEach(function (r) { if (r && r.id === x.eisId) bron = r.bron; });
      var kaders = x.soort === 'toevoegen' ? kadersVan('', x.titel + ' ' + ((x.nieuweEis || {}).tekst || '')) : kadersVan(bron, x.titel);
      rec.push({ id: 'uitzondering-' + x.id, soort: 'uitzondering', wijziging: x.plusmin, eisId: x.eisId || null, titel: tekst(x.titel),
        reden: [x.keuzeTekst, x.toelichting].filter(Boolean).join(': '), kantoor: s || 'nog niet ontvangen', tijdstip: x.tijdstip || '', kaders: kaders });
      // Een weggehaalde eis laat een risico achter dat iemand bewust accepteert. Dat staat apart in het register.
      if (x.soort === 'weghalen') {
        rec.push({ id: 'restrisico-' + x.id, soort: 'restrisico', eisId: x.eisId, titel: 'Eis weggehaald: ' + tekst(x.titel),
          reden: tekst(x.toelichting), status: restrisicoStatus(s), verantwoordelijke: s === 'goedgekeurd' ? 'ambtenaar en Kantoor' : 'ambtenaar', kaders: kaders });
      }
    });

    var tender = { sleutel: sleutelVan(ctx), vastgelegd: nu, context: ctx, records: rec };
    return { soort: 'verantwoordingsregister', versie: VERSIE, bijgewerkt: nu, tenders: [tender] };
  }

  // Voegt een nieuw register (één tender) toe aan een bestaand register. Dezelfde tender wordt vervangen, andere blijven staan.
  function samenvoegen(oud, nieuw) {
    var o = oud && Array.isArray(oud.tenders) ? oud.tenders : [];
    var n = nieuw && Array.isArray(nieuw.tenders) ? nieuw.tenders : [];
    var sl = {};
    n.forEach(function (t) { sl[t.sleutel] = true; });
    var tenders = o.filter(function (t) { return t && !sl[t.sleutel]; }).concat(n);
    tenders.sort(function (a, b) { return a.sleutel < b.sleutel ? -1 : a.sleutel > b.sleutel ? 1 : 0; });
    return { soort: 'verantwoordingsregister', versie: VERSIE, bijgewerkt: (nieuw && nieuw.bijgewerkt) || (oud && oud.bijgewerkt) || '', tenders: tenders };
  }

  function telling(recs) {
    var t = { profielbesluiten: 0, maatregelen: 0, uitzonderingen: 0, restrisicosGeaccepteerd: 0, restrisicosOpen: 0 };
    recs.forEach(function (r) {
      if (r.soort === 'profielbesluit') t.profielbesluiten++;
      else if (r.soort === 'maatregel') t.maatregelen++;
      else if (r.soort === 'uitzondering') t.uitzonderingen++;
      else if (r.soort === 'restrisico') { if (r.status === 'geaccepteerd') t.restrisicosGeaccepteerd++; else if (r.status === 'voorgesteld') t.restrisicosOpen++; }
    });
    return t;
  }

  // Dezelfde records, gesorteerd per kader. Elk overzicht verwijst naar records in het register; niets wordt opnieuw ingevoerd.
  function rapportages(reg) {
    var tenders = reg && Array.isArray(reg.tenders) ? reg.tenders : [];
    var alle = [];
    tenders.forEach(function (t) { lijst(t.records).forEach(function (r) { alle.push({ tender: t.sleutel, r: r }); }); });
    function verwijzing(x) { return { tender: x.tender, record: x.r.id, soort: x.r.soort, titel: x.r.titel }; }
    var uit = {};
    KADERS.forEach(function (k) {
      var mee = alle.filter(function (x) { return lijst(x.r.kaders).indexOf(k.id) >= 0; });
      uit[k.id] = { titel: k.titel, geldt: k.geldt, aantallen: telling(mee.map(function (x) { return x.r; })), records: mee.map(verwijzing) };
    });
    var open = alle.filter(function (x) { return (x.r.soort === 'uitzondering' && x.r.kantoor !== 'goedgekeurd' && x.r.kantoor !== 'afgekeurd') || (x.r.soort === 'restrisico' && x.r.status === 'voorgesteld'); });
    uit[BESTUUR.id] = {
      titel: BESTUUR.titel, tenders: tenders.length, aantallen: telling(alle.map(function (x) { return x.r; })),
      niveaus: tenders.map(function (t) { var p = lijst(t.records).filter(function (r) { return r.soort === 'profielbesluit'; })[0]; return { tender: t.sleutel, niveau: p ? p.niveau : null }; }),
      geaccepteerdeRestrisicos: alle.filter(function (x) { return x.r.soort === 'restrisico' && x.r.status === 'geaccepteerd'; }).map(verwijzing),
      openBijKantoor: open.map(verwijzing)
    };
    return uit;
  }

  function exportJson(reg) {
    var r = Object.assign({}, reg, { rapportages: rapportages(reg),
      let_op: 'Concept, geen juridisch advies. De indeling per wet volgt vaste trefwoorden op de bron van elke eis; of een wet voor de organisatie geldt beoordeelt de jurist.' });
    return JSON.stringify(r, null, 2);
  }

  CS.register = { VERSIE: VERSIE, KADERS: KADERS, kadersVan: kadersVan, maak: maak, samenvoegen: samenvoegen, rapportages: rapportages, exportJson: exportJson };
})(typeof globalThis !== 'undefined' ? globalThis : this);
