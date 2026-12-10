// Bewaart per organisatie eerdere indelingen van kolommen en het archief van complete tenders (localStorage).
(function (root) {
  const CS = root.CS = root.CS || {};
  const VOORVOEGSEL = 'cs-geheugen-v1:';
  const KANTOOR_SLEUTEL = 'cs-kantoor-v1';
  const MAX_UITBESTEDINGEN = 20;
  const H = CS.hulp;
  const { norm, vandaag } = H;
  const opslag = H.opslagMetReserve();

  const sleutel = (org) => VOORVOEGSEL + norm(org);
  const isObject = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
  const geenOrg = (org) => !org || !String(org).trim();
  const orgVan = (state) => (state?.aankoop?.organisatie || '').trim();
  const kloon = (x) => JSON.parse(JSON.stringify(x));
  const nieuwId = () => 't' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  // Het geheugen is een extra en mag nooit blokkeren: bij elke fout geeft de functie de terugvalwaarde.
  const veilig = (terugval, fn) => (...args) => {
    try { return fn(...args); } catch (e) { return terugval(); }
  };
  const geenImport = () => ({ ok: false, aantal: 0 });

  function lees(org) {
    const d = opslag.lees(sleutel(org));
    if (!isObject(d.kolommen)) d.kolommen = {};
    if (!Array.isArray(d.uitbestedingen)) d.uitbestedingen = [];
    if (!Array.isArray(d.tenders)) d.tenders = [];
    return d;
  }
  const schrijf = (org, d) => opslag.schrijf(sleutel(org), d);

  // Vervangt de tender met hetzelfde id, of voegt hem toe ('unshift' vooraan, 'push' achteraan).
  function zetTender(tenders, item, voegToe) {
    const i = tenders.findIndex((t) => t.id === item.id);
    if (i >= 0) tenders[i] = item;
    else tenders[voegToe](item);
  }
  const zonderNaam = (lijst, naam) => lijst.filter((u) => norm(u.naam) !== norm(naam));

  const bewaar = veilig(() => undefined, (state) => {
    const org = orgVan(state);
    const kols = state?.kolommen || [];
    if (!org || !kols.length) return;
    const d = lees(org), lijst = [];
    kols.forEach((k) => {
      const n = norm(k.naam);
      if (!n || !k.soort || k.soort === 'onbekend') return;
      d.kolommen[n] = k.soort;
      lijst.push({ naam: k.naam, blad: k.blad || '', soort: k.soort });
    });
    const naam = (state.aankoop?.naam || '').trim() || 'Zonder naam';
    d.uitbestedingen = [{ naam, datum: vandaag(), kolommen: lijst }, ...zonderNaam(d.uitbestedingen, naam)].slice(0, MAX_UITBESTEDINGEN);
    schrijf(org, d);
  });

  /* ---- archief: complete tenders per organisatie ---- */
  // Titel van een bewaarde tender: tendersoort plus datum, met de eigen naam erachter als die is ingevuld.
  // Zonder bekende tendersoort blijft het de eigen naam (of 'Zonder naam'), zoals bij oudere bewaarde items.
  function archiefTitel(state, datum) {
    const a = state?.aankoop || {};
    const naam = String(a.naam || '').trim();
    const label = H.zoekOpId(CS.tendersoorten, a.tender)?.label;
    if (!label) return naam || 'Zonder naam';
    const tekst = label + ' ' + H.datumTekst(datum);
    return naam && naam !== label ? `${tekst} - ${naam}` : tekst;
  }

  function niveausVan(state) {
    try {
      const per = CS.indeling?.samenvatting?.(state)?.perNiveau || {};
      return (CS.regels?.niveaus || []).filter((n) => per[n.id] && n.id !== 'uitzoeken').map((n) => n.label || n.id);
    } catch (e) { return []; }   // niveaus zijn een extra
  }

  const bewaarTender = veilig(() => null, (state) => {
    const org = orgVan(state);
    if (!org || !(state.kolommen || []).length) return null;
    if (!state.tenderId) state.tenderId = nieuwId();
    const kopie = kloon(state);
    delete kopie.stap;
    const niveaus = niveausVan(state);
    const datum = vandaag();
    const item = { id: state.tenderId, titel: archiefTitel(state, datum), datum, aantal: state.kolommen.length, niveaus, state: kopie };
    const d = lees(org);
    zetTender(d.tenders, item, 'unshift');
    schrijf(org, d);
    return item.id;
  });

  const tenders = veilig(() => [], (org, zoek) => {
    if (geenOrg(org)) return [];
    const q = norm(zoek);
    return lees(org).tenders
      .filter((t) => !q || norm(`${t.titel} ${t.datum} ${(t.niveaus || []).join(' ')}`).includes(q))
      .map(({ id, titel, datum, aantal, niveaus }) => ({ id, titel, datum, aantal, niveaus: niveaus || [] }));
  });

  const laadTender = veilig(() => null, (org, id) => {
    const t = lees(org).tenders.find((x) => x.id === id);
    return t ? kloon(t.state) : null;
  });

  const verwijderTender = veilig(() => false, (org, id) => {
    const d = lees(org);
    d.tenders = d.tenders.filter((t) => t.id !== id);
    schrijf(org, d);
    return true;
  });

  const kopieerTender = veilig(() => null, (org, id) => {
    const d = lees(org);
    const bron = d.tenders.find((t) => t.id === id);
    if (!bron) return null;
    const nieuw = kloon(bron);
    Object.assign(nieuw, { id: nieuwId(), titel: 'Kopie van ' + bron.titel, datum: vandaag() });
    nieuw.state.tenderId = nieuw.id;
    const aankoop = nieuw.state.aankoop;
    if (aankoop) {
      const naam = String(aankoop.naam || '').trim();
      aankoop.naam = naam ? 'Kopie van ' + naam : 'Kopie';
    }
    d.tenders.unshift(nieuw);
    schrijf(org, d);
    return nieuw.id;
  });

  const exporteerTenders = (org) =>
    JSON.stringify({ soort: 'cs-archief', versie: 1, organisatie: String(org || ''), tenders: lees(org).tenders }, null, 2);

  const importeerTenders = veilig(geenImport, (tekst) => {
    const j = JSON.parse(tekst);
    const geldig = j && j.soort === 'cs-archief' && typeof j.organisatie === 'string' && j.organisatie.trim() && Array.isArray(j.tenders);
    if (!geldig) return geenImport();
    const d = lees(j.organisatie);
    let aantal = 0;
    j.tenders.forEach((t) => {
      if (!t || typeof t.id !== 'string' || !t.id || typeof t.titel !== 'string' || !isObject(t.state)) return;
      zetTender(d.tenders, {
        id: t.id, titel: t.titel, datum: typeof t.datum === 'string' ? t.datum : '', aantal: Number(t.aantal) || 0,
        niveaus: Array.isArray(t.niveaus) ? t.niveaus.filter((x) => typeof x === 'string') : [], state: t.state
      }, 'push');
      aantal++;
    });
    schrijf(j.organisatie, d);
    return { ok: true, organisatie: j.organisatie, aantal };
  });

  /* ---- kolomindelingen ---- */
  const voorstel = veilig(() => null, (org, kolomnaam) => {
    if (geenOrg(org)) return null;
    const s = lees(org).kolommen[norm(kolomnaam)];
    return typeof s === 'string' && s ? s : null;
  });

  const lijst = veilig(() => [], (org) => (geenOrg(org) ? [] : lees(org).uitbestedingen));

  function exporteer(org) {
    const { kolommen, uitbestedingen } = lees(org);
    return JSON.stringify({ versie: 1, organisatie: String(org || ''), kolommen, uitbestedingen }, null, 2);
  }

  const importeer = veilig(geenImport, (tekst) => {
    const j = JSON.parse(tekst);
    if (!j || !j.organisatie || typeof j.organisatie !== 'string') return geenImport();
    const d = lees(j.organisatie);
    let aantal = 0;
    Object.entries(isObject(j.kolommen) ? j.kolommen : {}).forEach(([naam, soort]) => {
      if (typeof soort === 'string' && soort.length < 60) { d.kolommen[norm(naam)] = soort; aantal++; }
    });
    (Array.isArray(j.uitbestedingen) ? j.uitbestedingen : []).forEach((u) => {
      if (!u || typeof u.naam !== 'string' || !Array.isArray(u.kolommen)) return;
      const kolommen = u.kolommen
        .filter((k) => k && typeof k.naam === 'string' && typeof k.soort === 'string')
        .map((k) => ({ naam: k.naam, blad: typeof k.blad === 'string' ? k.blad : '', soort: k.soort }));
      d.uitbestedingen = zonderNaam(d.uitbestedingen, u.naam);
      d.uitbestedingen.push({ naam: u.naam, datum: typeof u.datum === 'string' ? u.datum : '', kolommen });
    });
    d.uitbestedingen = d.uitbestedingen.slice(0, MAX_UITBESTEDINGEN);
    schrijf(j.organisatie, d);
    return { ok: true, organisatie: j.organisatie, aantal };
  });

  // Wachtrij voor het Kantoor: een kopie in localStorage, zodat een backend de wijzigingen later kan inlezen.
  const bewaarKantoor = (wachtrij) => opslag.schrijf(KANTOOR_SLEUTEL, Array.isArray(wachtrij) ? wachtrij : []);

  CS.geheugen = {
    bewaarKantoor, bewaar, voorstel, bewaarTender, tenders, laadTender, verwijderTender, kopieerTender,
    exporteerTenders, importeerTenders, lijst, exporteer, importeer, norm
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
