(function (root) {
  const CS = root.CS = root.CS || {};

  // Pure functies. Geen DOM. Alle beslissingen komen uit CS.regels (data) en CS.catalogus (data).

  const H = CS.hulp;
  const { lijst, zoekOpId } = H;
  const regels = () => CS.regels || {};
  const aankoop = () => CS.app?.state?.aankoop;

  // ---------- opzoeken ----------
  const soort = (id) => zoekOpId(regels().gegevenssoorten, id);
  const niveau = (id) => zoekOpId(regels().niveaus, id);
  const kritInfo = (id) => zoekOpId(regels().kritikaliteit, id);
  const niveauLabel = (id) => niveau(id)?.label ?? String(id);
  const rang = (id) => niveau(id)?.rang ?? -1;
  const soortId = (kolom) => (kolom?.soort && soort(kolom.soort) ? kolom.soort : 'onbekend');
  const catalogusItems = () => lijst(CS.catalogus?.items);

  // ---------- normaliseren en herkennen ----------
  function normaliseer(tekst, zonderCamel) {
    let s = String(tekst ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '');
    if (!zonderCamel) s = s.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2');
    return s.toLowerCase().replace(/([a-z])([0-9])/g, '$1 $2').replace(/([0-9])([a-z])/g, '$1 $2').replace(/[^a-z0-9]+/g, ' ').trim();
  }

  function strengIndex(id) {
    const l = lijst(regels().strengheid), n = l.indexOf(id);
    return n < 0 ? l.length : n;
  }

  let index = null;

  function voegToe(entries, trefwoord, soortVan, id, meta) {
    const kw = normaliseer(trefwoord);
    if (!kw) return;
    const compact = kw.replace(/ /g, '');
    entries.push({ kw, compact, len: compact.length, origineel: String(trefwoord), soort: soortVan, id, meta, streng: strengIndex(soortVan) });
  }

  function bouwIndex() {
    const items = catalogusItems(), domeinen = {}, catalogus = [], vangnet = [];
    lijst(CS.catalogus?.domeinen).forEach((d) => { if (d?.id) domeinen[d.id] = d.label || ''; });
    items.forEach((it) => {
      if (!it?.soort) return;
      const meta = { label: it.label || '', domein: domeinen[it.domein] || '', laag: String(it.id || '').charAt(0), reden: it.reden || '' };
      lijst(it.trefwoorden).forEach((t) => voegToe(catalogus, t, it.soort, it.id, meta));
    });
    lijst(regels().herkenning).forEach((r) => {
      lijst(r.patronen).forEach((t) => voegToe(vangnet, t, r.soort, r.id, { reden: r.reden || '' }));
    });
    index = { n: items.length, catalogus, vangnet, zoekCatalogus: zoeklijst(catalogus), zoekVangnet: zoeklijst(vangnet) };
    return index;
  }

  // Opzoektabellen op trefwoord (hele woorden) en op de aaneengeschreven vorm, zodat een kolomnaam niet elk trefwoord afloopt.
  function zoeklijst(entries) {
    const perKw = new Map(), perCompact = new Map();
    let woorden = 0, tekens = 0;
    const zet = (m, sleutel, i) => { const l = m.get(sleutel); if (l) l.push(i); else m.set(sleutel, [i]); };
    entries.forEach((e, i) => {
      zet(perKw, e.kw, i);
      if (e.len >= 4) zet(perCompact, e.compact, i);
      woorden = Math.max(woorden, e.kw.split(' ').length);
      tekens = Math.max(tekens, e.len);
    });
    return { entries, perKw, perCompact, woorden, tekens };
  }

  // Alle trefwoorden die `raakt` kunnen halen, in de volgorde van de lijst (die telt bij een gelijke stand).
  function kandidaten({ entries, perKw, perCompact, woorden, tekens }, info) {
    const raak = new Set();
    const neem = (l) => { if (l) l.forEach((i) => raak.add(i)); };
    (info.plat === info.norm ? [info.norm] : [info.norm, info.plat]).forEach((n) => {
      const t = n.split(' ');
      for (let i = 0; i < t.length; i++) {
        let reeks = '';
        for (let j = i; j < t.length && j < i + woorden; j++) neem(perKw.get(reeks += j === i ? t[j] : ` ${t[j]}`));
      }
    });
    info.ranges.forEach((r) => {
      neem(perCompact.get(r));
      for (let n = 5; n < r.length && n <= tekens; n++) {
        neem(perCompact.get(r.slice(0, n)));
        neem(perCompact.get(r.slice(-n)));
      }
    });
    return [...raak].sort((a, b) => a - b).map((i) => entries[i]);
  }

  const haalIndex = () => (!index || index.n !== catalogusItems().length ? bouwIndex() : index);
  const herbouwIndex = () => { index = null; return bouwIndex(); };

  // Twee lezingen: met en zonder camelCase-splitsing ("KvK" blijft dan "kvk").
  function kolomInfo(naam) {
    const norm = normaliseer(naam), plat = normaliseer(naam, true), ranges = [];
    (plat === norm ? [norm] : [norm, plat]).forEach((n) => {
      const tokens = n ? n.split(' ') : [];
      for (let i = 0; i < tokens.length; i++) {
        let c = '';
        for (let j = i; j < tokens.length && j < i + 6; j++) ranges.push(c += tokens[j]);
      }
    });
    return { norm, plat, padded: ` ${norm} ${plat !== norm ? `| ${plat} ` : ''}`, ranges };
  }

  // 2 = hele woord of woordgroep, 1 = aaneengeschreven, 0 = geen treffer
  function raakt(info, e) {
    if (info.padded.includes(` ${e.kw} `)) return 2;
    if (e.len < 4) return 0;
    const past = (r) => r === e.compact || (e.len >= 5 && r.length > e.len && (r.startsWith(e.compact) || r.endsWith(e.compact)));
    return info.ranges.some(past) ? 1 : 0;
  }

  // Langste treffer wint; bij gelijke lengte het strengste soort, daarna een heel woord boven aaneengeschreven.
  function beste(entries, info) {
    let best = null, bestType = 0;
    for (const e of entries) {
      if (best && e.len < best.len) continue;
      const t = raakt(info, e);
      if (!t) continue;
      if (!best || e.len > best.len || e.streng < best.streng || (e.streng === best.streng && t > bestType)) {
        best = e;
        bestType = t;
      }
    }
    return best;
  }

  const GEEN_TREFFER = 'Geen regel herkent deze kolomnaam. Kies zelf het soort gegevens.';

  // Eerst zoeken in de algemene catalogus en die van de eigen bestuurslaag, pas daarna in de rest.
  function eigenLaag(laag) {
    const l = laag || aankoop()?.bestuurslaag;
    return l === 'gemeente' ? 'g' : (l === 'rijk' ? 'r' : '');
  }
  function besteInLagen(entries, info, laag) {
    const eigen = eigenLaag(laag);
    if (!eigen) return beste(entries, info);
    const voorrang = ({ meta }) => !['g', 'r'].includes(meta.laag) || meta.laag === eigen;
    return beste(entries.filter(voorrang), info) || beste(entries.filter((e) => !voorrang(e)), info);
  }

  // Uitzonderingen en samenstellingen uit regels.js. Geeft een herkenresultaat of null.
  function uitzondering(info) {
    const woorden = info.norm.split(' ');
    const resultaat = (soortVan, regelId, reden) => ({ soort: soortVan, itemId: null, regelId, reden });
    const u = lijst(regels().herkenningUitzonderingen).find((r) => soort(r.soort) && (
      lijst(r.namen).map((x) => normaliseer(x)).some((k) => k === info.norm || k === info.plat) ||
      lijst(r.woorden).map((x) => normaliseer(x)).some((k) => woorden.includes(k) || info.plat === k)));
    if (u) return resultaat(u.soort, u.id, u.reden || '');
    const kw = lijst(regels().naamKwalificeerders), isNaam = (w) => w === 'naam' || w === 'name';
    const samenstelling = woorden.length > 1 && woorden.some(isNaam) && woorden.some((w) => kw.includes(w)) &&
      woorden.every((w) => kw.includes(w) || isNaam(w));
    if (!samenstelling || !soort('openbaar')) return null;
    return resultaat('openbaar', 'u-naam-samenstelling', 'Dit is de naam van een product, dienst of afdeling, niet van een persoon.');
  }

  function herkenKolom(naam, laag) {
    const info = kolomInfo(naam);
    if (info.norm) {
      const uit = uitzondering(info);
      // Een uitzondering die milder indeelt (openbaar) vervangt alleen een treffer; zonder treffer blijft het onbekend.
      if (uit && uit.soort !== 'openbaar') return uit;
      const idx = haalIndex();
      const inCatalogus = besteInLagen(kandidaten(idx.zoekCatalogus, info), info, laag);
      const e = inCatalogus || beste(kandidaten(idx.zoekVangnet, info), info);
      if (e && uit) return uit;
      if (e) {
        const { label, domein, reden } = e.meta;
        const extra = [label, domein].filter(Boolean).join(', ');
        const bevat = `De kolomnaam bevat "${e.origineel}"`;
        return {
          soort: e.soort, itemId: inCatalogus ? e.id : null, regelId: e.id,
          reden: inCatalogus ? `${bevat}${extra ? ` (${extra})` : ''}.${reden ? ` ${reden}` : ''}` : `${bevat}. ${reden}`
        };
      }
    }
    return { soort: 'onbekend', itemId: null, regelId: null, reden: GEEN_TREFFER };
  }

  // ---------- kolommen maken ----------
  function kolommenUitBestand(bestand) {
    const uit = [];
    lijst(bestand?.bladen).forEach((blad) => lijst(blad?.kolommen).forEach((ruw) => {
      const naam = String(ruw ?? '').trim();
      if (!naam) return;
      const h = herkenKolom(naam);
      uit.push({
        id: `k${uit.length + 1}`, blad: blad.naam || '', naam,
        soort: h.soort, voorstelSoort: h.soort, regelId: h.regelId, itemId: h.itemId, reden: h.reden, handmatig: false
      });
    }));
    return uit;
  }

  function kolommenUitKeuze(itemIds) {
    return [...new Set(lijst(itemIds))].flatMap((id) => {
      const it = id && zoekOpId(catalogusItems(), id);
      return it ? [{
        id: `z-${id}`, blad: 'Zelf gekozen', naam: it.label || id, itemId: id,
        soort: it.soort, voorstelSoort: it.soort, regelId: id, reden: 'U koos dit zelf uit de lijst.', handmatig: false
      }] : [];
    });
  }

  // ---------- groepen ----------
  // Vastgestelde indeling van een organisatie (CS.consensus), of null.
  function vastgesteldVoor(org) {
    try { return CS.consensus && org ? CS.consensus.vastgesteld(org) : null; } catch (e) { return null; }
  }

  // B, I en V per soort gegevens. Met een vastgestelde indeling van de organisatie vervangt die de standaardwaarden.
  function bivVoorstel(id, org) {
    const vast = vastgesteldVoor(org === undefined ? aankoop()?.organisatie || '' : org), s = vast?.soorten?.[id];
    if (s && s.b != null && s.i != null && s.v) {
      return { b: s.b, i: s.i, v: s.v, vastgesteld: true, reden: CS.consensus.motivering(vast) };
    }
    const { b, i, v } = soort(id)?.biv || { b: null, i: null, v: 'onbekend' };
    return { b, i, v };
  }

  // Standaard-kritikaliteit: de gekozen waarde, behalve als die nog de standaardwaarde 'kern' is
  // en de organisatie voor deze tendergroep een indeling heeft vastgesteld.
  function kritVoor(state) {
    const a = state?.aankoop || {}, k = a.kritikaliteit;
    if (k && k !== 'onbekend' && (k !== 'kern' || a.kritAangepast)) return k;
    const vast = vastgesteldVoor(a.organisatie);
    const tender = vast?.kritikaliteit && a.tender && zoekOpId(CS.tendersoorten, a.tender);
    return (tender && vast.kritikaliteit[tender.groep]) || k;
  }

  function standaardKritikaliteit(state) {
    const { organisatie, tender } = state?.aankoop || {};
    return kritVoor({ aankoop: { organisatie, tender, kritikaliteit: 'kern' } });
  }

  function zorgVoorGroepen(state) {
    if (!state) return {};
    if (!state.groepen || typeof state.groepen !== 'object') state.groepen = {};
    const gebruikt = new Set(lijst(state.kolommen).map(soortId));
    Object.keys(state.groepen).forEach((id) => { if (!gebruikt.has(id)) delete state.groepen[id]; });
    gebruikt.forEach((id) => {
      if (state.groepen[id]?.aangepast) return;
      const { b, i, v, vastgesteld } = bivVoorstel(id, state.aankoop?.organisatie);
      state.groepen[id] = { b, i, v, aangepast: false };
      if (vastgesteld) state.groepen[id].vastgesteld = true;
    });
    return state.groepen;
  }

  // ---------- niveaus ----------
  const vul = (tekst, w) => String(tekst || '').replace(/\{(\w+)\}/g, (m, k) => (w[k] !== undefined ? w[k] : m));
  const isScore = (x) => typeof x === 'number' && x >= 1 && x <= 5;

  function niveauVoorGroep(kritikaliteit, biv, soortVan) {
    const b = biv || {};
    const s = soort(soortVan);
    const krit = kritInfo(kritikaliteit);
    const rij = (soortVan && regels().matrix?.[soortVan]) || null;
    // De volgorde van deze sleutels is de volgorde van de redenen.
    const ontbreekt = {
      soort: !rij,
      kritikaliteit: !(krit && kritikaliteit !== 'onbekend' && (!rij || rij[kritikaliteit])),
      v: !['openbaar', 'vertrouwelijk', 'geheim'].includes(b.v),
      b: !isScore(b.b),
      i: !isScore(b.i)
    };
    const w = { soort: s ? (s.kort || s.label) : 'Gegevens', proces: krit ? krit.proces : 'een proces', waarde: '' };
    const redenen = [], regelIds = [];
    const niveauRegels = lijst(regels().niveauRegels);
    const neemOp = (rg) => { regelIds.push(rg.id); redenen.push(vul(rg.reden, w)); };
    const melding = (rg) => { if (rg.type === 'melding' && rg.als && rg.als.soort === soortVan) neemOp(rg); };

    // Ontbrekende informatie gaat vóór alles.
    if (Object.values(ontbreekt).some(Boolean)) {
      niveauRegels.filter((rg) => rg.type === 'ontbreekt').forEach((rg) => {
        regelIds.push(rg.id);
        Object.keys(ontbreekt).forEach((k) => { if (ontbreekt[k] && rg.teksten?.[k]) redenen.push(rg.teksten[k]); });
      });
      niveauRegels.forEach(melding);
      if (!redenen.length) redenen.push('Er ontbreekt informatie. Zoek dit eerst uit.');
      return { niveau: 'uitzoeken', redenen, regelIds };
    }

    let hoogste = null;
    niveauRegels.forEach((rg) => {
      let n = rg.niveau;
      if (rg.type === 'matrix') {
        n = rij[kritikaliteit];
      } else if (rg.type === 'als') {
        const eisen = Object.entries(rg.als || {});
        if (!eisen.length || !eisen.every(([k, waarde]) => (k === 'soort' ? soortVan : b[k]) === waarde)) return;
      } else if (rg.type === 'drempel') {
        w.waarde = Math.max(b.b, b.i);
        w.drempel = rg.drempelHoog;
        if (!(w.waarde >= rg.drempelHoog)) return;
      } else {
        melding(rg);
        return;
      }
      if (!niveau(n)) return;
      w.niveau = niveauLabel(n);
      if (!hoogste || rang(n) > rang(hoogste)) hoogste = n;
      neemOp(rg);
    });

    if (!hoogste) return { niveau: 'uitzoeken', redenen: ['Geen enkele regel is van toepassing. Zoek dit eerst uit.'], regelIds };
    return { niveau: hoogste, redenen, regelIds };
  }

  function basisNiveau(state, kolom) {
    state = state || {};
    const sid = soortId(kolom);
    const groep = state.groepen?.[sid] || bivVoorstel(sid, state.aankoop?.organisatie);
    const { niveau: berekend, redenen, regelIds } = niveauVoorGroep(kritVoor(state), groep, sid);
    const vp = kolom ? state.verplaatsingen?.[kolom.id] : null;
    if (!vp || !niveau(vp.niveau)) return { niveau: berekend, berekend, handmatig: false, redenen, regelIds };
    const tekst = String(vp.reden || '').trim();
    return {
      niveau: vp.niveau, berekend, handmatig: true,
      redenen: [
        `U verplaatste dit gegeven handmatig naar ${niveauLabel(vp.niveau)}. ${tekst ? `Uw reden: ${tekst}` : 'U gaf geen reden op.'}`,
        `Volgens de regels was dit ${niveauLabel(berekend)}.`, ...redenen
      ],
      regelIds
    };
  }

  // ---------- combinaties (V8, bron: CS.veldgroepen en CS.combinatieregels) ----------
  const kopDelen = (naam) => String(naam ?? '').replace(/([a-z0-9])([A-Z])/g, '$1 $2').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);

  // Trefwoord telt alleen als het als heel woorddeel (of aaneengesloten reeks hele woorddelen) in de kolomkop staat.
  function trefwoordInKop(delen, trefwoord) {
    const doel = String(trefwoord).toLowerCase().replace(/[^a-z0-9]+/g, '');
    if (!doel) return false;
    return delen.some((_, i) => {
      let acc = '';
      for (let j = i; j < delen.length && j < i + 4 && acc.length < doel.length; j++) acc += delen[j];
      return acc === doel;
    });
  }

  function kolomGroepen(kolom) {
    const delen = kopDelen(kolom?.naam);
    return lijst(CS.veldgroepen).filter((g) => lijst(g.trefwoorden).some((tw) => trefwoordInKop(delen, tw))).map((g) => g.id);
  }

  // kolomGroepen met geheugen per kolomkop. Leeft maar één aanroep, dus gewijzigde kolommen of veldgroepen tellen direct.
  function groepenOnthouder() {
    const perNaam = new Map();
    return (kolom) => {
      const naam = String(kolom?.naam ?? '');
      let g = perNaam.get(naam);
      if (!g) perNaam.set(naam, g = kolomGroepen(kolom));
      return g;
    };
  }

  // Per aanwezige combinatie: {regel, kolommen}. Aanwezig = alle groepen van de regel komen voor in de kolommen.
  function combinaties(state, groepenVan = groepenOnthouder()) {
    const gr = lijst(state?.kolommen).filter(Boolean).map((k) => ({ k, g: groepenVan(k) }));
    return lijst(CS.combinatieregels).flatMap((rg) => {
      const groepen = lijst(rg.groepen);
      const treffers = groepen.map((id) => gr.filter((x) => x.g.includes(id)).map((x) => x.k));
      if (!groepen.length || !treffers.every((t) => t.length)) return [];
      return [{ regel: { ...rg, minNiveau: rg.minSeal }, kolommen: [...new Set(treffers.flat())], dekking: groepen.length, min: groepen.length }];
    });
  }

  function combiReden(rg) {
    const m = rg.motivering || {};
    return `combinatie: ${rg.naam}. ${[m.feiten, m.afweging, m.conclusie].filter(Boolean).join(' ')}` +
      (rg.ontwerpregel ? ` Ontwerpregel: ${rg.ontwerpregel}` : '') + (rg.status ? ` (status: ${rg.status}).` : '');
  }

  // Het plan per kolom (voor combinaties en kruisbesmetting): het hoogste vereiste niveau met de redenen.
  const planVoor = (plan, id) => (plan[id] ||= { niveau: null, redenen: [] });
  const verhoog = (p, nv) => { if (!p.niveau || rang(nv) > rang(p.niveau)) p.niveau = nv; };

  // Bepaalt per kolom het niveau na opschaling per combinatie en welke kolommen losgekoppeld lager blijven.
  function combiPlan(state, groepenVan = groepenOnthouder()) {
    const basis = {}, plan = {};
    lijst(state?.kolommen).forEach((k) => { basis[k.id] = basisNiveau(state, k); });
    combinaties(state, groepenVan).forEach((c) => {
      const nv = c.regel.minNiveau, reden = combiReden(c.regel);
      const schaalOp = (k) => {
        const p = planVoor(plan, k.id);
        verhoog(p, nv);
        if (!p.redenen.includes(reden)) p.redenen.push(reden);
      };
      // Handmatig lager geplaatste leden mogen lager blijven, maar nooit samen een volledige combinatie vormen.
      const laag = c.kolommen.filter((k) => basis[k.id].handmatig && rang(basis[k.id].niveau) < rang(nv));
      const laagDekking = () => lijst(c.regel.groepen).filter((id) => laag.some((k) => groepenVan(k).includes(id))).length;
      while (laag.length && laagDekking() >= c.min) schaalOp(laag.shift());
      c.kolommen.forEach((k) => { if (laag.includes(k)) planVoor(plan, k.id).losgekoppeld = true; else schaalOp(k); });
    });
    return plan;
  }

  // ---------- kruisbesmetting (CS.kruisbesmetting): koppelsleutels die bestanden van twee organisaties verbinden ----------
  function sleutelIdsVoorKop(naam, aanwezig, groepenVan) {
    const gr = groepenVan({ naam });
    const heeft = {
      bsn: gr.includes('bsn'),
      'naam+geboortedatum': (gr.includes('naam') || gr.includes('geboortedatum')) && aanwezig.has('naam') && aanwezig.has('geboortedatum'),
      adres: gr.includes('adres'),
      kenteken: trefwoordInKop(kopDelen(naam), 'kenteken'),
      email: gr.includes('email'),
      telefoon: gr.includes('telefoon'),
      iban: gr.includes('iban')
    };
    return Object.keys(heeft).filter((id) => heeft[id]);
  }

  // Per kolom: hoogste vereiste uit de koppelsleutels, met een reden per sleutel. Alleen verhogen, nooit verlagen.
  function kruisPlan(state, groepenVan = groepenOnthouder()) {
    const plan = {}, sleutels = lijst(CS.kruisbesmetting?.sleutels);
    if (!sleutels.length) return plan;
    const kols = lijst(state?.kolommen).filter(Boolean);
    const aanwezig = new Set(kols.flatMap((k) => groepenVan(k)));
    kols.forEach((k) => sleutelIdsVoorKop(k.naam, aanwezig, groepenVan).forEach((id) => {
      const sl = sleutels.find((x) => x.id === id);
      if (!sl || !niveau(sl.minSeal)) return;
      const p = planVoor(plan, k.id);
      verhoog(p, sl.minSeal);
      p.redenen.push(`kruisbesmetting: ${sl.naam} verbindt bestanden van twee organisaties. ${sl.gebruikRisico || ''}` +
        (sl.ontwerpregel ? ` Ontwerpregel: ${sl.ontwerpregel}` : '') + (sl.status ? ` (status: ${sl.status}).` : ''));
    }));
    return plan;
  }

  // plan en kruis: de al gebouwde plannen over alle kolommen. Wie veel kolommen afloopt, bouwt ze één keer en geeft ze mee.
  function niveauVoorKolom(state, kolom, plan, kruisAlle) {
    const uit = basisNiveau(state, kolom);
    if (!kolom) return uit;
    const p = (plan || combiPlan(state || {}))[kolom.id];
    if (p?.niveau) {
      if (rang(p.niveau) > rang(uit.niveau)) uit.niveau = p.niveau;
      uit.redenen = p.redenen.concat(uit.redenen);
    }
    if (p?.losgekoppeld) uit.losgekoppeld = true;
    const kruis = (kruisAlle || kruisPlan(state || {}))[kolom.id];
    if (kruis?.niveau && uit.niveau !== 'uitzoeken' && !uit.handmatig && rang(kruis.niveau) > rang(uit.niveau)) {
      uit.niveau = kruis.niveau;
      uit.redenen = kruis.redenen.concat(uit.redenen);
    }
    return uit;
  }

  function compartimenten(state) {
    if (!state) return [];
    zorgVoorGroepen(state);
    const perNiveau = {}, los = new Set(), groepenVan = groepenOnthouder();
    const plan = combiPlan(state, groepenVan), kruis = kruisPlan(state, groepenVan);
    lijst(state.kolommen).forEach((kolom) => {
      const u = niveauVoorKolom(state, kolom, plan, kruis);
      const e = { kolom, berekend: u.berekend, handmatig: u.handmatig, redenen: u.redenen };
      if (u.losgekoppeld) { e.losgekoppeld = true; los.add(u.niveau); }
      (perNiveau[u.niveau] ||= []).push(e);
    });
    return lijst(regels().niveaus).filter((n) => perNiveau[n.id]).map((n) => {
      const kolommen = perNiveau[n.id];
      const soorten = [...new Set(kolommen.map((x) => soortId(x.kolom)))].sort((a, b) => strengIndex(a) - strengIndex(b));
      const comp = { niveau: n.id, info: n, kolommen, soorten };
      if (los.has(n.id)) comp.losgekoppeld = true;
      return comp;
    });
  }

  function samenvatting(state) {
    const comps = compartimenten(state);
    const perNiveau = {};
    lijst(regels().niveaus).forEach((n) => { perNiveau[n.id] = 0; });
    let totaal = 0;
    comps.forEach((c) => { perNiveau[c.niveau] = c.kolommen.length; totaal += c.kolommen.length; });
    const ingedeeld = comps.filter((c) => c.niveau !== 'uitzoeken');
    const hoogste = ingedeeld[0]?.niveau || null;
    const uitzoeken = perNiveau.uitzoeken || 0;
    const maatregelenHoogste = (hoogste && niveau(hoogste)?.maatregelen) || 0;
    return {
      totaal,
      perNiveau,
      hoogste,
      nietOpHoogste: hoogste ? totaal - perNiveau[hoogste] - uitzoeken : 0,
      contracten: ingedeeld.length,
      maatregelenHoogste,
      uitzoeken,
      maatregelenPerNiveau: ingedeeld.map((c) => ({ niveau: c.niveau, aantalGegevens: c.kolommen.length, maatregelen: c.info.maatregelen || 0 })),
      zonderSplitsing: hoogste ? { niveau: hoogste, maatregelen: maatregelenHoogste, aantal: totaal } : null
    };
  }

  // ---------- profiel (classificatietoets) ----------
  const toetsRegels = () => regels().toets || {};
  const V_RANG = { onbekend: 0, openbaar: 1, vertrouwelijk: 2, geheim: 3 };

  // Past de beslisregels van de toets toe op de antwoorden op V1 tot en met V8 voor één soort gegevens.
  function vVoorSoort(id) {
    const a = toetsRegels().vAntwoorden?.[id];
    if (!a) return { v: 'onbekend', regel: null, ja: [] };
    const ja = lijst(a.ja), nee = lijst(a.nee);
    const alle = (vragen, antwoorden) => vragen.every((v) => antwoorden.includes(v));
    const regel = lijst(toetsRegels().beslisregels).find((r) => r.alsEenJa?.some((v) => ja.includes(v)) ||
      (r.alsAlleNee && alle(r.alsAlleNee, nee) && (!r.enJa || alle(r.enJa, ja))) || r.anders);
    return { v: regel ? regel.niveau : 'onbekend', regel: regel || null, ja };
  }

  // Uitkomst van stap 01: kritikaliteit van het proces, B, I en V en het SVB-profiel (A, B of C).
  function profiel(state) {
    state = state || {};
    const t = toetsRegels();
    let krit = kritVoor(state) || 'onbekend';
    if (!kritInfo(krit)) krit = 'onbekend';
    const groepen = zorgVoorGroepen(state);

    let b = null, i = null, bBron = '', iBron = '';
    let v = null, vBron = '', vOnbekend = false, vRegel = '';
    new Set(lijst(state.kolommen).map(soortId)).forEach((id) => {
      const g = groepen[id] || bivVoorstel(id, state.aankoop?.organisatie), s = soort(id), naam = s ? (s.kort || s.label) : id;
      // Hoogste score telt; nooit optellen of middelen.
      if (isScore(g.b) && (b === null || g.b > b)) { b = g.b; bBron = naam; }
      if (isScore(g.i) && (i === null || g.i > i)) { i = g.i; iBron = naam; }
      let gv, regel;
      if ((g.aangepast || g.vastgesteld) && V_RANG[g.v] !== undefined) {
        gv = g.v;
        regel = g.vastgesteld && !g.aangepast ? 'De vastgestelde indeling van uw organisatie geldt.' : 'U paste dit zelf aan.';
      } else {
        const u = vVoorSoort(id);
        gv = u.v;
        regel = u.regel ? u.regel.tekst + (u.ja.length ? ` (bij ${naam}: ${u.ja.join(', ')} ja)` : '') : '';
      }
      if (gv === 'onbekend') { vOnbekend = true; return; }
      if (v === null || V_RANG[gv] > V_RANG[v]) { v = gv; vBron = naam; vRegel = regel; }
    });
    if (v !== 'geheim' && vOnbekend) {
      v = 'onbekend';
      vBron = '';
      vRegel = 'Van minstens een soort gegevens is V nog niet bekend. Zoek dit eerst uit.';
    }
    if (v === null) v = 'onbekend';

    let hoogste = null;
    try { hoogste = samenvatting(state).hoogste; } catch (e) { /* zonder niveau geen SVB-profiel */ }
    const svb = (hoogste && t.svbProfiel?.[hoogste]) || null;

    const score = (letter, waarde, bron) => (waarde === null ? `${letter} is nog niet te bepalen.`
      : `${letter}${waarde}: de hoogste score telt. Die komt van ${bron}.`);
    const vast = vastgesteldVoor(state.aankoop?.organisatie);
    const redenen = [
      ...(vast ? [CS.consensus.motivering(vast)] : []),
      `Proceskritikaliteit ${t.kritLabels?.[krit] || krit}: uw keuze bij het scherm Uitbesteding.`,
      score('B', b, bBron),
      score('I', i, iBron),
      `V ${t.vLabels?.[v] || v}${vBron ? ` door ${vBron}` : ''}${vRegel ? `. ${vRegel}` : ''}.`,
      svb ? `SVB-profiel ${svb}: indicatief ${niveauLabel(hoogste)} (ATLAS, concept).` : 'Het SVB-profiel is nog niet te bepalen.'
    ];
    return { proceskritikaliteit: krit, b, i, v, svbProfiel: svb, niveau: hoogste, redenen };
  }

  function profielRegel(p) {
    const t = toetsRegels();
    const score = (letter, waarde) => (waarde === null ? `${letter} onbekend` : letter + waarde);
    return `Profiel: ${t.kritLabels?.[p.proceskritikaliteit] || p.proceskritikaliteit}, ${score('B', p.b)}, ${score('I', p.i)}, ` +
      `V ${t.vLabels?.[p.v] || p.v}${p.svbProfiel ? `, SVB-profiel ${p.svbProfiel}` : ''}`;
  }

  // Welke gegevens uit de catalogus worden in een lopende tekst genoemd? Dezelfde trefwoorden als bij kolomnamen,
  // alleen hele woorden en aaneengeschreven woordgroepen. Geeft [{ itemId, naam, soort, reden }], langste treffer eerst.
  let tekstCache = { tekst: null, max: 0, uit: [] };
  function herkenTekst(tekst, max) {
    const t = String(tekst ?? '').slice(0, 8000);
    max = max || 12;
    if (tekstCache.tekst === t && tekstCache.max === max) return tekstCache.uit.slice();
    let uit = [];
    if (t.replace(/\s/g, '').length >= 3) {
      const info = kolomInfo(t), ranges = new Set(info.ranges), gezien = new Set();
      const treffers = haalIndex().catalogus.filter((e) => {
        if (!e.meta.label || gezien.has(e.id)) return false;
        if (!info.padded.includes(` ${e.kw} `) && !(e.len >= 4 && ranges.has(e.compact))) return false;
        gezien.add(e.id);
        return true;
      });
      const laagRang = ({ meta }) => (meta.laag === 'a' ? 0 : (meta.laag === eigenLaag() ? 1 : 2));
      treffers.sort((a, b) => b.len - a.len || laagRang(a) - laagRang(b));
      // Eén gegeven per woord uit de tekst en per naam: "BSN" levert niet vier varianten op.
      const labels = new Set(), woorden = new Set();
      uit = treffers.filter((e) => {
        const label = normaliseer(e.meta.label);
        if (labels.has(label) || woorden.has(e.kw)) return false;
        labels.add(label);
        woorden.add(e.kw);
        return true;
      }).slice(0, max).map((e) => ({ itemId: e.id, naam: e.meta.label, soort: e.soort, reden: `Genoemd in uw richtlijnen: "${e.origineel}".` }));
    }
    tekstCache = { tekst: t, max, uit };
    return uit.slice();
  }

  CS.indeling = {
    normaliseer, herkenTekst, herkenKolom, herbouwIndex, kolommenUitBestand, kolommenUitKeuze, soort,
    bivVoorstel, kritikaliteitVoor: kritVoor, standaardKritikaliteit, niveau, zorgVoorGroepen, niveauVoorGroep,
    niveauVoorKolom, combinaties, kruisPlan, kolomGroepen, compartimenten, samenvatting, profiel, profielRegel
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
