// Selectie van eisen op niveau, tendersoort en scope. Deterministisch; geen taalmodel.
// Zelfde regels en zelfde volgorde als contracten/regels/selecteer.py, op de regels uit js/selectieregels.js.
// Geen CS.hulp: selectie.js draait ook op de eenvoudige site (ambtenaar.html) en in systeem/.
//
// CS.selectie.selecteer({ niveau: 0..4, tender: 'ict-saas' of ['..'], scope: 'saas' of ['saas'],
//   omvang: aantal applicaties of 'klein' | 'middel' | 'groot', datasoorten: ['openbaar'],
//   veldgroepen: [...], voorwaarden: { nis2: false }, voorwaarden_motivering: {}, gebruikers_natuurlijke_personen: true,
//   geen_persoonsgegevens_motivering: '', toegang_leverancier: 'geen'|'onbekend', toegang_bevestiging: '', applicaties_totaal_inkoop: n })
// geeft { gekozen, afvallers, klasse, applicaties } met per weggevallen eis de regel en de reden.
(function (root) {
  const CS = root.CS = root.CS || {};
  // Profiel A, B en C uit ATLAS geven exact SEAL-2, SEAL-3 en SEAL-4.
  const PROFIEL = { A: 2, B: 3, C: 4 };

  function regels() {
    if (!CS.selectieregels) throw new Error('De selectieregels zijn niet geladen.');
    return CS.selectieregels;
  }
  const lijst = (x) => (x == null ? [] : Array.isArray(x) ? x : [x]);
  const eigen = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const heeftTekst = (x) => !!String(x || '').trim();
  const opgeschoond = (x) => String(x ?? '').trim();
  const verzameling = (a) => new Set(lijst(a).map(String));
  const raakt = (set, a) => lijst(a).some((x) => set.has(x));
  const gesorteerd = (set) => [...set].sort().join(', ');
  const vul = (tekst, w) => String(tekst).replace(/\{(\w+)\}/g, (m, k) => (k in w ? w[k] : m));

  function datasoortenVan(inv, r) {
    const d = verzameling(inv.datasoorten);
    lijst(inv.veldgroepen).forEach((v) => { if (r.selectie.veldgroepen[v]) d.add(r.selectie.veldgroepen[v]); });
    [...d].forEach((x) => lijst(r.selectie.datasoorten_impliceert?.[x]).forEach((y) => d.add(y)));
    // R-DATASOORT-STANDAARD: gebruik door personen, logs en telemetrie zijn persoonsgegevens, ook als "openbaar" is gekozen.
    if (inv.gebruikers_natuurlijke_personen !== false || !inv.geen_persoonsgegevens_motivering) d.add('persoonsgegevens');
    if (!d.size) d.add('openbaar');
    return d;
  }

  // R-KERN: { eis-id: reden } voor alle kern-eisen (lijst, hoofdstuk of trefwoord in id, min uitzonderingen).
  function kernEisen(r) {
    const { eisen, uitzonderingen = {}, hoofdstukken = {}, id_trefwoorden: trefwoorden = {} } = r.selectie.kern;
    const kern = {};
    r.eisen.forEach(({ id, hoofdstuk }) => {
      if (eigen(eisen, id)) kern[id] = eisen[id];
      else if (eigen(uitzonderingen, id)) return;
      else if (eigen(hoofdstukken, hoofdstuk)) kern[id] = hoofdstukken[hoofdstuk];
      else {
        const woord = Object.keys(trefwoorden).find((w) => id.includes(w));
        if (woord !== undefined) kern[id] = trefwoorden[woord];
      }
    });
    return kern;
  }

  // Vorm in de aanbesteding. Een geschiktheidseis die de markt kan beperken is op SEAL-3/4 alleen een knock-out met motivering.
  function vormvelden(e, niveau) {
    let { vorm } = e, opmerking = e.motivering_knockout || '';
    if (vorm === 'geschiktheid' && e.letop === 'kan-markt-beperken' && niveau >= 3 && !e.motivering_knockout) {
      vorm = 'pve';
      opmerking = 'Geen knock-out: geschiktheidseis die de markt kan beperken heeft op SEAL-3/4 een motiveringszin nodig; ' +
        'opgenomen als programma-van-eisen-eis.';
    }
    return { vorm, verband: e.verband, letop: e.letop, opmerking };
  }

  // Aantal applicaties uit een getal of een omvangklasse; null als onbekend.
  function applicatiesVan(omvang, klassen) {
    if (typeof omvang === 'string' && klassen[omvang]) return klassen[omvang].vanaf_applicaties;
    const n = Number(omvang);
    return n > 0 ? n : null;
  }
  function omvangklasse(n, klassen) {
    if (!n) return null;
    const vanaf = (k) => klassen[k].vanaf_applicaties;
    return Object.keys(klassen).reduce((beste, k) => (n >= vanaf(k) && (!beste || vanaf(k) > vanaf(beste)) ? k : beste), null);
  }

  // { eis-id: groep } voor de eisen die in een scope- of omvanggroep zitten.
  function perEis(groepen) {
    const uit = {};
    groepen.forEach((g) => g.eisen.forEach((id) => { uit[id] = g; }));
    return uit;
  }

  const redenNiveau = (e, niveau) => {
    const lo = Math.min(...e.niveaus), hi = Math.max(...e.niveaus);
    if (niveau < lo) return ['hoger-niveau', `Geldt pas vanaf SEAL-${lo}: ${e.afvalreden_niveau}`];
    if (niveau > hi) return ['vervangen', `Op SEAL-${niveau} vervangen door een strengere variant van deze eis (geldt t/m SEAL-${hi}).`];
    return ['hoger-niveau', e.afvalreden_niveau];
  };

  function selecteer(inv) {
    inv = inv || {};
    const r = regels(), sel = r.selectie;
    const niveau = Number(inv.niveau);
    const tenders = verzameling(inv.tender);
    const scopes = verzameling(inv.scope);
    scopes.forEach((s) => { if (!sel.scopes[s]) throw new Error('onbekende scope: ' + s); });
    const ds = datasoortenVan(inv, r);
    const stel = inv.voorwaarden || {};
    const motivering = inv.voorwaarden_motivering || {};
    const groepVan = perEis(sel.scope_groepen), omvangVan = perEis(sel.omvang_groepen);
    // Splitsing telt als een inkoop: het grootste van applicaties en applicaties_totaal_inkoop bepaalt de klasse.
    const klassen = sel.omvang_klassen;
    const nApp = Math.max(applicatiesVan(inv.omvang, klassen) || 0, Number(inv.applicaties_totaal_inkoop) || 0) || null;
    const klasse = omvangklasse(nApp, klassen);
    const kern = kernEisen(r);
    // R-SCOPE-FEITELIJK: alleen een expliciete, onderbouwde verklaring dat de leverancier geen toegang heeft.
    const bevestigd = inv.toegang_leverancier === 'geen' && heeftTekst(inv.toegang_bevestiging);
    const gevoelig = raakt(ds, sel.omvang_nooit_bij_datasoorten);
    const gekozen = [], afvallers = [];

    // De regels voor een eis die niet wettelijk altijd geldt: { af: [regel, groep, reden] } of { openVraag }.
    function toets(e) {
      let openVraag = null;
      const g = groepVan[e.id];
      if (g && scopes.size && !raakt(scopes, g.geldtVoor)) {
        if (!g.vereist_toegang_bevestiging || bevestigd) return { af: ['R-SCOPE', 'scope', vul(g.reden, { scope: gesorteerd(scopes) })] };
        openVraag = 'scope-toegang';   // R-SCOPE-FEITELIJK: eis blijft staan tot toegang aantoonbaar nee is
      }
      const og = omvangVan[e.id];
      if (og && klasse && !gevoelig && klassen[klasse].vanaf_applicaties < klassen[og.minimaal].vanaf_applicaties) {
        return { af: ['R-OMVANG', 'omvang', vul(og.reden, { applicaties: nApp, klasse })] };
      }
      if (e.datasoorten?.length && !raakt(ds, e.datasoorten)) {
        return { af: ['R-DATASOORT', 'datasoort', `Vervalt: de scope bevat geen ${e.datasoorten.join(' of ')} ` +
          `(datasoort van deze scope: ${gesorteerd(ds)}).`] };
      }
      const { voorwaarde: c, voorwaardetekst } = e.wettelijk;
      const vervalt = (waarom) => ({ af: ['R-VOORWAARDE', 'voorwaarde', `Vervalt: voorwaarde "${c}" ${waarom}. ${voorwaardetekst}`] });
      if (!c) return { openVraag };
      if (sel.voorwaarden_afgeleid[c]) return raakt(ds, sel.voorwaarden_afgeleid[c]) ? { openVraag } : vervalt('geldt niet');
      if (eigen(stel, c)) {
        if (stel[c]) return { openVraag };
        if (heeftTekst(motivering[c])) return vervalt('is beantwoord met nee');
        // "nee" zonder motivering: eis blijft staan
      }
      return { openVraag: openVraag || c };
    }

    r.eisen.forEach((e) => {
      const isKern = eigen(kern, e.id);
      const af = (regel, groep, reden, zichtbaar = true) =>
        afvallers.push({ id: e.id, titel: e.titel, regel, groep, reden, zichtbaar, kern: isKern });
      if (!e.niveaus.includes(niveau)) return af('R-NIVEAU', ...redenNiveau(e, niveau));
      if (!isKern && e.tendersoorten?.length && !raakt(tenders, e.tendersoorten)) {
        return af('R-TENDER', 'andere-tendersoort', e.afvalreden_tender, false);
      }
      const w = e.wettelijk;
      const uitkomst = isKern || w.altijd ? { openVraag: null } : toets(e);
      if (uitkomst.af) return af(...uitkomst.af);
      gekozen.push({
        id: e.id, titel: e.titel, soort: e.soort, wettelijk_altijd: w.altijd, voorwaarde: w.voorwaarde,
        open_vraag: uitkomst.openVraag, reden: e.reden, bron: e.bron, kern: isKern, kern_reden: isKern ? kern[e.id] : null,
        ...vormvelden(e, niveau)
      });
    });
    return { gekozen, afvallers, klasse, applicaties: nApp };
  }

  // 'seal3' of 3 of profiel 'A'/'B'/'C' (ook 'profielB') naar een niveau 0 t/m 4; null als onbekend.
  function niveauVan(keuze) {
    const k = opgeschoond(keuze);
    const p = /^(?:profiel)?\s*([ABC])$/i.exec(k);
    if (p) return PROFIEL[p[1].toUpperCase()];
    const m = /^(?:seal)?-?([0-4])$/i.exec(k);
    return m ? Number(m[1]) : null;
  }

  // { eis-id: eis } uit de regels; leeg zolang die niet geladen zijn.
  const eisenOpId = () => Object.fromEntries((CS.selectieregels?.eisen || []).map((e) => [e.id, e]));

  // Unieke SVB-maatregelen (Security Verification Baseline) waar de gekozen eisen naar verwijzen.
  function svbIds(gekozen) {
    const eisen = eisenOpId();
    return [...new Set((gekozen || []).flatMap((e) => eisen[e.id]?.svb || []))].sort();
  }
  const svbAantal = (gekozen) => svbIds(gekozen).length;

  // ---------- export (puur: geen DOM, geen netwerk) ----------
  const KOLOMMEN = ['id', 'eis', 'bron', 'regel', 'reden', 'vorm', 'letop', 'kern', 'opmerking'];

  // Een eis die de ambtenaar via het Kantoor heeft weggehaald (opties.kantoor = de wachtrij) geldt niet meer: hij gaat van gekozen
  // naar afvallers, met regel 'weggehaald' en de keuze plus toelichting als reden. De wettelijke ondergrens blijft staan.
  function metKantoor(r, opties) {
    const weg = {};
    (Array.isArray(opties?.kantoor) ? opties.kantoor : []).forEach((x) => {
      if (x?.soort === 'weghalen' && x.eisId) weg[x.eisId] = x;
    });
    const gekozen = [], afvallers = [...(r?.afvallers || [])];
    (r?.gekozen || []).forEach((e) => {
      const x = weg[e.id];
      if (!x || e.wettelijk_altijd) { gekozen.push(e); return; }
      afvallers.push({
        id: e.id, titel: e.titel, regel: 'weggehaald', groep: '', zichtbaar: true, kern: !!e.kern,
        reden: [x.keuzeTekst, x.toelichting].filter(Boolean).join(': ')
      });
    });
    return { gekozen, afvallers };
  }

  // Rijen van de eisenset: eerst de gekozen eisen (regel 'gekozen'), dan alle afvallers met hun regel en reden.
  // Een ingevulde onderbouwing (waarom lager dan het voorstel) komt als laatste rij mee.
  function exportRijen(r, opties) {
    const { gekozen, afvallers } = metKantoor(r, opties);
    const eisen = eisenOpId();
    const rij = (x, regel, bron, vorm, letop, opmerking) => ({
      id: x.id, eis: x.titel, bron: bron || '', regel, reden: x.reden || '', vorm: vorm || '', letop: letop || '', kern: !!x.kern, opmerking
    });
    const rijen = [
      ...gekozen.map((e) => {
        const regel = eisen[e.id];
        return rij(e, 'gekozen', e.bron || regel?.bron, e.vorm || regel?.vorm, e.letop || regel?.letop, e.opmerking || '');
      }),
      ...afvallers.map((a) => rij(a, a.regel, eisen[a.id]?.bron, eisen[a.id]?.vorm, eisen[a.id]?.letop, ''))
    ];
    const ond = opgeschoond(opties?.onderbouwing);
    if (ond) {
      rijen.push({
        id: 'ONDERBOUWING', eis: 'Onderbouwing gekozen niveau', bron: '', regel: 'onderbouwing', reden: ond,
        vorm: '', letop: '', kern: '', opmerking: ''
      });
    }
    return rijen;
  }

  function csvVeld(x) {
    const t = String(x ?? '');
    return /[";,\r\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
  }
  function exportCsv(r, opties) {
    const rijen = exportRijen(r, opties).map((x) => KOLOMMEN.map((k) => csvVeld(x[k])).join(','));
    return [KOLOMMEN.join(','), ...rijen].join('\r\n') + '\r\n';
  }
  function exportJson(r, opties) {
    opties = opties || {};
    const eisen = exportRijen(r, opties).filter((x) => x.id !== 'ONDERBOUWING');
    const kr = metKantoor(r, opties);
    const uit = {
      niveau: r?.niveau ?? null,
      voorstel: opties.voorstel ?? null,
      onderbouwing: opgeschoond(opties.onderbouwing),
      richtlijnen: opgeschoond(opties.richtlijnen),
      aantallen: { gekozen: kr.gekozen.length, afvallers: kr.afvallers.length },
      eisen
    };
    if (opties.formule) uit.formule = opties.formule;
    return JSON.stringify(uit, null, 2);
  }

  // SVB-maatregelen op een niveau (cumulatief: 28 op SEAL-2, 72 op SEAL-3, 113 op SEAL-4), uitgesplitst per bestemming.
  function svbPerBestemming(maatregelen, niveau) {
    const uit = { totaal: 0, perBestemming: {} };
    (maatregelen || []).forEach((m) => {
      const niveaus = lijst(m.niveaus).map((n) => Number(String(n).replace('seal', '')));
      if (!niveaus.length || Math.min(...niveaus) > niveau) return;
      const b = m.bestemming || 'onbekend';
      uit.perBestemming[b] = (uit.perBestemming[b] || 0) + 1;
      uit.totaal++;
    });
    return uit;
  }

  CS.selectie = {
    exportRijen, exportCsv, exportJson, svbPerBestemming, selecteer, niveauVan, svbIds, svbAantal, PROFIEL,
    scopes: () => regels().selectie.scopes,
    omvangKlassen: () => regels().selectie.omvang_klassen
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
