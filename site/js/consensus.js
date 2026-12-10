// Pure logica en opslag voor onafhankelijke beoordelaars. Geen taalmodel: vaste regels, zie CS.consensus.regels.
(function (root) {
  const CS = root.CS = root.CS || {};
  const VOORVOEGSEL = 'cs-consensus-v1:';
  const V_VOLGORDE = ['openbaar', 'vertrouwelijk', 'geheim'];
  const K_VOLGORDE = ['ondersteunend', 'kern', 'kritiek'];
  const V_LABEL = { openbaar: 'Openbaar', vertrouwelijk: 'Vertrouwelijk', geheim: 'Geheim' };
  const K_LABEL = { ondersteunend: 'Ondersteunend', kern: 'Kern', kritiek: 'Kritiek' };
  const regels = { status: 'voorbeeld', minBeoordelaars: 3, maxSpreiding: 1 };

  const H = CS.hulp;
  const { norm, vandaag, datumTekst, datumLang } = H;
  const opslag = H.opslagMetReserve();
  const sleutel = (org) => VOORVOEGSEL + norm(org);
  const schrijf = (org, d) => opslag.schrijf(sleutel(org), d);
  const rondeVan = (x) => (x === 2 ? 2 : 1);

  function lees(org) {
    const d = opslag.lees(sleutel(org));
    if (!Array.isArray(d.beoordelingen)) d.beoordelingen = [];
    d.ronde = rondeVan(d.ronde);
    if (!d.vastgesteld || typeof d.vastgesteld !== 'object') d.vastgesteld = null;
    return d;
  }
  const zelfde = (b, naam, ronde) => norm(b.naam) === norm(naam) && b.ronde === ronde;

  // ---------- items ----------
  // Elk item: { id, type: 'B'|'I'|'V'|'K', ref, label }
  function items() {
    const uit = [];
    (CS.regels?.gegevenssoorten || []).filter((s) => s.id !== 'onbekend').forEach((s) => {
      ['B', 'I', 'V'].forEach((t) => uit.push({ id: `${t}:${s.id}`, type: t, ref: s.id, label: `${s.kort || s.label}: ${t}` }));
    });
    const groepen = new Set(H.lijst(CS.tendersoorten).map((t) => t.groep).filter(Boolean));
    groepen.forEach((g) => uit.push({ id: 'K:' + g, type: 'K', ref: g, label: g + ': kritikaliteit' }));
    return uit;
  }

  // ---------- regels ----------
  const isScore = (item) => item.type === 'B' || item.type === 'I';
  const volgordeVan = (item) => (item.type === 'V' ? V_VOLGORDE : K_VOLGORDE);
  const strengste = (item, waarden) => (isScore(item)
    ? Math.max(...waarden)
    : volgordeVan(item)[Math.max(...waarden.map((w) => volgordeVan(item).indexOf(w)))]);

  function mediaanOmhoog(waarden) {
    const s = [...waarden].sort((a, b) => a - b), n = s.length;
    return n % 2 ? s[(n - 1) / 2] : Math.ceil((s[n / 2 - 1] + s[n / 2]) / 2);
  }

  function beslis(item, waarden, tweedeRonde) {
    const n = waarden.length;
    const verdeling = {};
    waarden.forEach((w) => { verdeling[w] = (verdeling[w] || 0) + 1; });
    const uit = { id: item.id, type: item.type, ref: item.ref, label: item.label, waarden: [...waarden], n, verdeling };
    const zet = (status, uitkomst, reden) => Object.assign(uit, { status, uitkomst, reden });

    if (n < regels.minBeoordelaars) return zet('te-weinig', null, `Er zijn ${n} van minstens ${regels.minBeoordelaars} beoordelingen.`);
    if (isScore(item)) {
      const verschil = Math.max(...waarden) - Math.min(...waarden);
      if (verschil <= regels.maxSpreiding) zet('eens', mediaanOmhoog(waarden), `Het verschil is ${verschil} of minder. De mediaan geldt.`);
      else zet('bespreken', Math.max(...waarden), `Het verschil is ${verschil}. Voorlopig geldt de hoogste score.`);
    } else {
      const meerderheid = Object.keys(verdeling).find((k) => verdeling[k] * 2 > n);
      if (meerderheid !== undefined) zet('eens', meerderheid, 'Meer dan de helft koos dezelfde waarde.');
      else zet('bespreken', strengste(item, waarden), 'Niemand heeft een meerderheid. Voorlopig geldt de strengste waarde.');
    }
    if (uit.status === 'bespreken' && tweedeRonde) {
      uit.eindregel = true;
      uit.reden = 'Geen overeenstemming na twee rondes. De strengste waarde geldt.';
      uit.uitkomst = strengste(item, waarden);
    }
    return uit;
  }

  function geldig(item, w) {
    if (isScore(item)) return Number.isInteger(w) && w >= 1 && w <= 5;
    return volgordeVan(item).includes(w);
  }
  const waardenVoor = (d, item, ronde) => d.beoordelingen
    .filter((b) => b.ronde === ronde)
    .map((b) => b.antwoorden?.[item.id])
    .filter((w) => geldig(item, w));
  const aantalBeoordelaars = (d, ronde) => new Set(d.beoordelingen.filter((b) => b.ronde === ronde).map((b) => norm(b.naam))).size;

  const ongeldigBestand = () => ({ ok: false, fout: 'Dit bestand is geen geldige beoordeling.' });

  const consensus = {
    regels,
    items,
    schalen: { V: V_VOLGORDE, K: K_VOLGORDE, vLabel: V_LABEL, kLabel: K_LABEL },
    datumTekst,
    datumLang,

    start(org) {
      const d = lees(org);
      schrijf(org, d);
      return d.ronde;
    },
    ronde: (org) => lees(org).ronde,

    leverIn(org, b) {
      const d = lees(org);
      const naam = String(b?.naam || '').trim();
      if (!naam) return false;
      const ronde = rondeVan(b.ronde);
      d.beoordelingen = d.beoordelingen.filter((x) => !zelfde(x, naam, ronde));
      d.beoordelingen.push({ naam, rol: String(b.rol || ''), ronde, antwoorden: b.antwoorden || {}, datum: vandaag() });
      schrijf(org, d);
      return true;
    },
    beoordelingen: (org, ronde) => lees(org).beoordelingen.filter((b) => ronde == null || b.ronde === ronde),

    exporteer(org, opties) {
      const d = lees(org), naam = opties?.naam ? norm(opties.naam) : null, ronde = opties?.ronde;
      const beoordelingen = d.beoordelingen.filter((b) => (!naam || norm(b.naam) === naam) && (!ronde || b.ronde === ronde));
      const uit = { soort: 'cs-beoordelingen', versie: 1, organisatie: org, ronde: d.ronde, vastgesteld: d.vastgesteld, beoordelingen };
      return JSON.stringify(uit, null, 2);
    },
    importeer(tekst) {
      let p;
      try { p = JSON.parse(tekst); } catch (e) { return ongeldigBestand(); }
      if (!p || p.soort !== 'cs-beoordelingen' || !p.organisatie || !Array.isArray(p.beoordelingen)) return ongeldigBestand();
      const d = lees(p.organisatie);
      let toegevoegd = 0;
      p.beoordelingen.forEach((b) => {
        const naam = String(b?.naam || '').trim();
        if (!naam || !b.antwoorden || typeof b.antwoorden !== 'object') return;
        const ronde = rondeVan(b.ronde);
        if (d.beoordelingen.some((x) => zelfde(x, naam, ronde))) return;
        d.beoordelingen.push({ naam, rol: String(b.rol || ''), ronde, antwoorden: b.antwoorden, datum: b.datum || '' });
        toegevoegd++;
      });
      if (p.ronde === 2) d.ronde = 2;
      if (!d.vastgesteld && p.vastgesteld?.soorten && typeof p.vastgesteld === 'object') d.vastgesteld = p.vastgesteld;
      schrijf(p.organisatie, d);
      return { ok: true, organisatie: p.organisatie, toegevoegd };
    },

    stand(org) {
      const d = lees(org);
      const uit = items().map((item) => {
        const s1 = beslis(item, waardenVoor(d, item, 1), false);
        if (d.ronde !== 2 || s1.status !== 'bespreken') return Object.assign(s1, { inRonde2: false });
        return Object.assign(beslis(item, waardenVoor(d, item, 2), true), { ronde1: s1, inRonde2: true });
      });
      const n1 = aantalBeoordelaars(d, 1), n2 = aantalBeoordelaars(d, 2);
      const aantal = (test) => uit.filter(test).length;
      return {
        organisatie: org, ronde: d.ronde, n: d.ronde === 2 ? Math.max(n1, n2) : n1, nRonde1: n1, nRonde2: n2, items: uit,
        overeenstemming: uit.length ? aantal((x) => x.status === 'eens') / uit.length : 0,
        teBespreken: aantal((x) => x.status === 'bespreken' && !x.eindregel),
        teWeinig: aantal((x) => x.status === 'te-weinig')
      };
    },
    volgendeRonde(org) {
      const d = lees(org);
      if (d.ronde === 2) return d.ronde;
      if (!consensus.stand(org).items.some((x) => x.status === 'bespreken')) return 1;
      d.ronde = 2;
      schrijf(org, d);
      return 2;
    },
    // Items die in ronde 2 opnieuw worden ingevuld, met de anonieme verdeling uit ronde 1.
    itemsRonde2: (org) => consensus.stand(org).items.filter((x) => x.inRonde2),

    stelVast(org, door, team) {
      const d = lees(org), s = consensus.stand(org);
      if (s.teWeinig || !s.items.length) return null;
      const soorten = {}, kritikaliteit = {}, redenen = {};
      s.items.forEach((x) => {
        if (x.type === 'K') kritikaliteit[x.ref] = x.uitkomst;
        else (soorten[x.ref] = soorten[x.ref] || {})[x.type.toLowerCase()] = x.uitkomst;
        if (x.eindregel) redenen[x.id] = x.reden;
      });
      const namen = new Map();   // per genormaliseerde naam de eerst ingeleverde schrijfwijze
      d.beoordelingen.forEach((b) => {
        const naam = String(b.naam || '').trim();
        if (naam && !namen.has(norm(naam))) namen.set(norm(naam), naam);
      });
      d.vastgesteld = {
        organisatie: org, datum: vandaag(), door: String(door || '').trim(), namen: [...namen.values()], team: String(team || '').trim(),
        aantal: s.n, overeenstemming: s.overeenstemming, soorten, kritikaliteit, redenen
      };
      schrijf(org, d);
      return d.vastgesteld;
    },
    vastgesteld: (org) => (String(org || '').trim() ? lees(org).vastgesteld : null),
    // Wie heeft vastgesteld: de teamnaam, anders de namen van de beoordelaars gescheiden door komma's.
    vastgesteldDoor(v) {
      if (!v) return '';
      if (v.team) return v.team;
      return (Array.isArray(v.namen) && v.namen.length ? v.namen : v.door ? [v.door] : []).join(', ');
    },
    exporteerVastgesteld: (org) =>
      JSON.stringify({ soort: 'cs-vastgestelde-indeling', versie: 1, indeling: consensus.vastgesteld(org), regels }, null, 2),
    motivering: (v) => `Vastgesteld door ${v.aantal} beoordelaars van ${v.organisatie} op ${datumTekst(v.datum)}.`
  };
  CS.consensus = consensus;
})(typeof globalThis !== 'undefined' ? globalThis : this);
