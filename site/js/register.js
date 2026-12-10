// Verantwoordingsregister (bonus C6): één keer vastleggen, meermaals verantwoorden.
// Eén register met profielbesluiten, maatregelen, uitzonderingen en geaccepteerde restrisico's per tender.
// Daaruit volgen de overzichten voor de bestuursrapportage, Cbw/NIS2, Wwke, Rijkscloudbeleid en AVG.
// Pure functies: geen DOM, geen opslag, geen netwerk. Geen LLM: de indeling per kader is een vaste lijst trefwoorden
// op de bron van elke eis. Het register zegt niet of een wet voor de organisatie geldt; dat beoordeelt de jurist.
(function (root) {
  const CS = root.CS = root.CS || {};
  const VERSIE = 1;

  // Kaders met de trefwoorden waarop een eis (bron + titel) eraan wordt gekoppeld.
  const KADERS = [
    { id: 'cbw-nis2', titel: 'Cyberbeveiligingswet (Cbw) / NIS2', geldt: 'Alleen als de organisatie een essentiële of belangrijke entiteit is.',
      trefwoorden: /\b(NIS2|NIS-2|Cbw|Cyberbeveiligingswet|BIO|ISO[ -]?27001|incident|meldplicht|kwetsbaar|logging|toegang|beveilig)/i },
    { id: 'wwke', titel: 'Wet weerbaarheid kritieke entiteiten (Wwke)', geldt: 'Alleen als de organisatie als kritieke entiteit is aangewezen.',
      trefwoorden: /\b(Wwke|weerbaarheid|kritieke entiteit|CER|continu[iï]teit|herstel|uitwijk|exit|beschikbaarheid|back-?up)/i },
    { id: 'rijkscloud', titel: 'Rijkscloudbeleid', geldt: 'Voor het Rijk verplicht; voor gemeenten en andere overheden als richtlijn.',
      trefwoorden: /\b(Rijkscloud|cloud|SEAL|SOV-\d|Sovereignty|soevereinit|jurisdictie|Buitenlands Bevel|art\. 48)/i },
    { id: 'avg', titel: 'AVG', geldt: 'Als er persoonsgegevens worden verwerkt.',
      trefwoorden: /\b(AVG|persoonsgegevens|verwerk|DPIA|subverwerker|doorgifte|datalek)/i }
  ];

  // Geen CS.hulp: register.js draait ook op de eenvoudige site (ambtenaar.html).
  const tekst = (x) => String(x ?? '').trim();
  const lijst = (x) => (Array.isArray(x) ? x : []);
  const getal = (x) => (x == null || x === '' ? null : Number(x));
  const kadersVan = (bron, titel) => {
    const t = tekst(bron) + ' ' + tekst(titel);
    return KADERS.filter((k) => k.trefwoorden.test(t)).map((k) => k.id);
  };
  const alleKaders = () => KADERS.map((k) => k.id);
  const sleutelVan = (c) => [c.organisatie || 'onbekende organisatie', c.tendersoort || 'onbekende tender', c.naam || ''].join(' | ');
  const RESTRISICO_STATUS = { goedgekeurd: 'geaccepteerd', afgekeurd: 'afgewezen' };
  const register = (bijgewerkt, tenders) => ({ soort: 'verantwoordingsregister', versie: VERSIE, bijgewerkt, tenders });

  function profielRecords(c, p) {
    const niveau = getal(p.niveau) ?? getal(c.sealNiveau);
    const voorstel = getal(p.voorstel);
    const onderbouwing = tekst(p.onderbouwing);
    const records = [{
      id: 'profiel', soort: 'profielbesluit', titel: 'Beschermingsniveau SEAL-' + (niveau ?? '?'),
      niveau, voorstel, onderbouwing, formule: p.formule || null,
      verantwoordelijke: 'ambtenaar (niet de software)', kaders: alleKaders()
    }];
    if (niveau != null && voorstel != null && niveau < voorstel) {
      records.push({
        id: 'restrisico-niveau', soort: 'restrisico',
        titel: `Lager niveau gekozen dan voorgesteld (SEAL-${voorstel} naar SEAL-${niveau})`,
        reden: onderbouwing, status: onderbouwing ? 'geaccepteerd' : 'voorgesteld',
        verantwoordelijke: 'ambtenaar', kaders: alleKaders()
      });
    }
    return records;
  }

  function maatregelRecords(eisen) {
    return eisen.filter((r) => r && r.id !== 'ONDERBOUWING' && r.regel === 'gekozen').map((r) => ({
      id: 'maatregel-' + r.id, soort: 'maatregel', eisId: r.id, titel: tekst(r.eis), bron: tekst(r.bron), reden: tekst(r.reden),
      kaders: kadersVan(r.bron, r.eis)
    }));
  }

  // Eén wijziging uit de Kantoor-wachtrij geeft een uitzondering en, bij weghalen, ook een restrisico.
  function kantoorRecords(x, eisen, status) {
    // Kantoorstatus: 'goedgekeurd', 'afgekeurd', 'open' of '' (nog niet bij het Kantoor aangekomen).
    const s = CS.kantoor?.statusVan?.(x, status) ?? '';
    const eis = eisen.filter((r) => r && r.id === x.eisId).pop();
    const kaders = x.soort === 'toevoegen'
      ? kadersVan('', x.titel + ' ' + (x.nieuweEis?.tekst || ''))
      : kadersVan(eis?.bron, x.titel);
    const records = [{
      id: 'uitzondering-' + x.id, soort: 'uitzondering', wijziging: x.plusmin, eisId: x.eisId || null, titel: tekst(x.titel),
      reden: [x.keuzeTekst, x.toelichting].filter(Boolean).join(': '), kantoor: s || 'nog niet ontvangen',
      tijdstip: x.tijdstip || '', kaders
    }];
    // Een weggehaalde eis laat een risico achter dat iemand bewust accepteert. Dat staat apart in het register.
    if (x.soort === 'weghalen') {
      records.push({
        id: 'restrisico-' + x.id, soort: 'restrisico', eisId: x.eisId, titel: 'Eis weggehaald: ' + tekst(x.titel),
        reden: tekst(x.toelichting), status: RESTRISICO_STATUS[s] || 'voorgesteld',
        verantwoordelijke: s === 'goedgekeurd' ? 'ambtenaar en Kantoor' : 'ambtenaar', kaders
      });
    }
    return records;
  }

  // invoer: { context: { organisatie, tendersoort, naam, sealNiveau, richtlijnen },
  //           profiel: { niveau, voorstel, onderbouwing, formule }, eisen: rijen uit CS.selectie.exportRijen,
  //           kantoor: wachtrij uit CS.kantoor, kantoorStatus: optioneel, nu: optioneel ISO-tijd }
  function maak(invoer) {
    invoer = invoer || {};
    const c = invoer.context || {}, eisen = lijst(invoer.eisen);
    const context = {
      organisatie: tekst(c.organisatie), tendersoort: tekst(c.tendersoort), naam: tekst(c.naam), richtlijnen: tekst(c.richtlijnen)
    };
    const nu = invoer.nu ? String(invoer.nu) : new Date().toISOString();
    const records = [
      ...profielRecords(c, invoer.profiel || {}),
      ...maatregelRecords(eisen),
      ...lijst(invoer.kantoor).filter((x) => x?.id).flatMap((x) => kantoorRecords(x, eisen, invoer.kantoorStatus))
    ];
    return register(nu, [{ sleutel: sleutelVan(context), vastgelegd: nu, context, records }]);
  }

  // Voegt een nieuw register (één tender) toe aan een bestaand register. Dezelfde tender wordt vervangen, andere blijven staan.
  function samenvoegen(oud, nieuw) {
    const n = lijst(nieuw?.tenders);
    const vervangen = new Set(n.map((t) => t.sleutel));
    const tenders = lijst(oud?.tenders).filter((t) => t && !vervangen.has(t.sleutel)).concat(n);
    tenders.sort((a, b) => (a.sleutel < b.sleutel ? -1 : a.sleutel > b.sleutel ? 1 : 0));
    return register(nieuw?.bijgewerkt || oud?.bijgewerkt || '', tenders);
  }

  const TELLER = { profielbesluit: 'profielbesluiten', maatregel: 'maatregelen', uitzondering: 'uitzonderingen' };
  const RISICO_TELLER = { geaccepteerd: 'restrisicosGeaccepteerd', voorgesteld: 'restrisicosOpen' };
  function telling(records) {
    const t = { profielbesluiten: 0, maatregelen: 0, uitzonderingen: 0, restrisicosGeaccepteerd: 0, restrisicosOpen: 0 };
    records.forEach((r) => {
      const teller = r.soort === 'restrisico' ? RISICO_TELLER[r.status] : TELLER[r.soort];
      if (teller) t[teller]++;
    });
    return t;
  }

  // Dezelfde records, gesorteerd per kader. Elk overzicht verwijst naar records in het register; niets wordt opnieuw ingevoerd.
  function rapportages(reg) {
    const tenders = lijst(reg?.tenders);
    const alle = tenders.flatMap((t) => lijst(t.records).map((r) => ({ tender: t.sleutel, r })));
    const verwijzingen = (selectie) => selectie.map(({ tender, r }) => ({ tender, record: r.id, soort: r.soort, titel: r.titel }));
    const aantallen = (selectie) => telling(selectie.map((x) => x.r));
    const uit = {};
    KADERS.forEach((k) => {
      const mee = alle.filter((x) => lijst(x.r.kaders).includes(k.id));
      uit[k.id] = { titel: k.titel, geldt: k.geldt, aantallen: aantallen(mee), records: verwijzingen(mee) };
    });
    const isOpen = ({ r }) => (r.soort === 'uitzondering' && r.kantoor !== 'goedgekeurd' && r.kantoor !== 'afgekeurd')
      || (r.soort === 'restrisico' && r.status === 'voorgesteld');
    uit.bestuur = {
      titel: 'Bestuursrapportage', tenders: tenders.length, aantallen: aantallen(alle),
      niveaus: tenders.map((t) => ({
        tender: t.sleutel, niveau: lijst(t.records).find((r) => r.soort === 'profielbesluit')?.niveau ?? null
      })),
      geaccepteerdeRestrisicos: verwijzingen(alle.filter((x) => x.r.soort === 'restrisico' && x.r.status === 'geaccepteerd')),
      openBijKantoor: verwijzingen(alle.filter(isOpen))
    };
    return uit;
  }

  const exportJson = (reg) => JSON.stringify({
    ...reg, rapportages: rapportages(reg),
    let_op: 'Concept, geen juridisch advies. De indeling per wet volgt vaste trefwoorden op de bron van elke eis; ' +
      'of een wet voor de organisatie geldt beoordeelt de jurist.'
  }, null, 2);

  CS.register = { VERSIE, KADERS, kadersVan, maak, samenvoegen, rapportages, exportJson };
})(typeof globalThis !== 'undefined' ? globalThis : this);
