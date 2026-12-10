// Eigen matrix K x D (zie seal-formule/MATRIX-K-D.md): kritikaliteit K1-K4 en gegevens D1-D4 geven het SEAL-niveau 2-4.
// Overzetting van seal-formule/matrix.py; de regels staan in matrix-regels.js (gegenereerd door sites/wizard/tools/maak_matrix.py).
// K en D staan vast per soort applicatie (kd-per-soort.yaml); de ambtenaar kiest alleen de soort en de gegevens.
// Vaste regels, geen taalmodel. Concept, opgesteld met behulp van AI; niet getoetst door een jurist of inkoopdeskundige.
(function (root) {
  const CS = root.CS = root.CS || {};
  const TWIJFEL = 'twijfel';
  const ANTWOORDEN = ['ja', 'nee', 'weet-ik-niet'];
  const ASSEN = [1, 2, 3, 4];
  const VRAGEN = [1, 2, 3, 4, 5, 6, 7, 8].map((i) => 'V' + i);

  // Geen CS.hulp: matrix.js draait ook op de eenvoudige site (ambtenaar.html).
  const R = () => CS.matrixRegels || {};
  const eigen = (o, k) => !!o && Object.prototype.hasOwnProperty.call(o, k);
  const bijschrift = (regel) => `${regel.id}: ${regel.waarom}`;
  const controleer = (klopt, melding) => { if (!klopt) throw new Error(melding); };

  // ---------------------------------------------------------------- K
  // Geeft { K, regels, meldingen }; elke keuze staat als regel met 'waarom'.
  function kUitToetsUitleg(stap0, bScores, vervangtijdBand, formeelKritiek) {
    const kr = R().K_regels;
    stap0 = String(stap0).trim().toLowerCase();
    controleer(['kritiek', 'kern', 'ondersteunend', 'onbekend'].includes(stap0), 'onbekende waarde stap 0: ' + stap0);
    controleer(eigen(kr.vervangtijd, String(vervangtijdBand)), 'vervangtijd_band moet 0-4 zijn');
    if (stap0 === 'onbekend') {
      const r0 = kr.stap0.onbekend;
      return { K: r0.k, regels: [bijschrift(r0)], meldingen: [TWIJFEL] };
    }
    const tellen = kr.b_vragen.tellen_mee.filter((b) => eigen(bScores, b));
    controleer(tellen.length, 'geen van B3, B4, B7 ingevuld');
    tellen.forEach((b) => controleer([1, 2, 3, 4, 5].includes(bScores[b]), b + ' moet 1-5 zijn'));
    const hoogste = Math.max(...tellen.map((b) => bScores[b]));
    const regels = [bijschrift(kr.b_vragen), `K-B${hoogste}: ${kr.b_naar_k[hoogste].waarom}`];
    let k = kr.b_naar_k[hoogste].k;
    const vt = kr.vervangtijd[vervangtijdBand];
    if (eigen(vt, 'plus')) {
      if (k < 4) k = Math.min(vt.max_na_plus, k + vt.plus);
      regels.push(bijschrift(vt));
    }
    const s0 = kr.stap0[stap0 === 'kritiek' && formeelKritiek ? 'kritiek_formeel' : stap0];
    k = Math.max(s0.min, Math.min(s0.max, k));
    regels.push(bijschrift(s0));
    if (eigen(vt, 'max') && !eigen(vt, 'plus')) {
      k = Math.min(vt.max, k);
      regels.push(bijschrift(vt));
    }
    return { K: k, regels, meldingen: [] };
  }
  const kUitToets = (...args) => kUitToetsUitleg(...args).K;

  // ---------------------------------------------------------------- D
  // vAntwoorden: { V1..V8 }; opties: { bijzonder, bsn_aantal, financieel_of_inlog, staatsgeheim }. Geeft D (1-4).
  function dUitToets(vAntwoorden, opties) {
    const o = opties || {}, rg = R();
    Object.entries(vAntwoorden).forEach(([v, a]) => controleer(ANTWOORDEN.includes(a), v + ': antwoord moet ja, nee of weet-ik-niet zijn'));
    const bsn = o.bsn_aantal || 0;
    controleer(bsn >= 0, 'bsn_aantal kan niet negatief zijn');
    // Twijfel (een vraag open of 'weet ik niet') geeft altijd het zwaarste niveau (regel D-TWIJFEL).
    if (VRAGEN.some((v) => !eigen(vAntwoorden, v) || vAntwoorden[v] === 'weet-ik-niet')) return 4;
    const ja = (v) => vAntwoorden[v] === 'ja';
    const treffers = ['V1', 'V2', 'V3', 'V4', 'V5', 'V6', 'V7'].filter(ja).map((v) => 'D-' + v);
    if (o.staatsgeheim) treffers.push('D-STAATSGEHEIM');
    if (o.bijzonder) treffers.push('D-BIJZONDER');
    if (bsn > rg.bsn_grens) treffers.push('D-BSN');
    if (o.financieel_of_inlog) treffers.push('D-FIN');
    // Niets geraakt: alles 'nee' en de gegevens zijn openbaar (V8) geeft D-OPENBAAR, anders D-REST.
    if (!treffers.length) treffers.push(ja('V8') ? 'D-OPENBAAR' : 'D-REST');
    return Math.max(...treffers.map((id) => rg.D_regels.find((r) => r.id === id).d));
  }

  // ---------------------------------------------------------------- SEAL
  // Geeft { eis, streef, redenen[] }. De eis is nooit lager dan de vloer (2); D4 geeft altijd eis 4.
  // opties: { atlas_profiel, integriteit_max, wettelijk_minimum, verzwaring, vervangtijd_band }
  function seal(K, D, opties) {
    const o = opties || {}, rg = R();
    const atlas = o.atlas_profiel ?? null;
    const integriteit = o.integriteit_max ?? 1;
    const wet = o.wettelijk_minimum ?? null;
    const vt = o.vervangtijd_band ?? null;
    controleer(ASSEN.includes(K) && ASSEN.includes(D), 'K en D moeten 1-4 zijn');
    controleer([null, 'A', 'B', 'C'].includes(atlas), 'ATLAS-profiel moet None, A, B of C zijn');
    controleer([1, 2, 3, 4, 5].includes(integriteit), 'integriteit_max moet 1-5 zijn');
    controleer(wet == null || [0, 1, 2, 3, 4].includes(wet), 'wettelijk_minimum moet None of 0-4 zijn');
    let niveau = rg.matrix[K][D], streef = niveau;
    const redenen = [`Matrix K${K} x D${D}: eis ${niveau}.`];
    if (K === 4 && D < 4) {
      streef = rg.k4_streefniveau;
      redenen.push(`K4: eis ${niveau}, streef ${streef} als gunningscriterium.`);
    }
    if (niveau < rg.vloer) {
      niveau = rg.vloer;
      redenen.push(`Vloer: nooit lager dan SEAL ${rg.vloer}.`);
    }
    function verhoog(nieuwEis, nieuwStreef, tekst) {
      if (nieuwEis > niveau || nieuwStreef > streef) {
        niveau = Math.max(niveau, nieuwEis);
        streef = Math.max(streef, nieuwStreef);
        redenen.push(tekst);
      }
    }
    if (atlas) {
      const a = rg.atlas_vloer[atlas];
      verhoog(a.eis, a.streef, `ATLAS ${atlas}: eis minstens ${a.eis}, streef ${a.streef}. ${a.waarom}`);
    }
    if (integriteit === 5) {
      const m = rg.integriteit5_min;
      verhoog(m, m, `Integriteit 5 (fraude of verkeerde besluiten met grote gevolgen): eis minstens ${m}.`);
    }
    if (o.verzwaring) {
      const v = rg.verzwaring;
      verhoog(Math.min(v.max, niveau + v.plus), 0, 'Verzwaring: ' + v.waarom);
    }
    if (D === 3 && K >= 2 && vt != null && vt >= 3) verhoog(0, 4, 'Zeer gevoelig en moeilijk vervangbaar: ' + rg.zeer_gevoelig.waarom);
    if (wet) verhoog(wet, wet, `Wettelijk minimum ${wet} (vindplaats verplicht).`);
    return { eis: niveau, streef: Math.max(streef, niveau), redenen };
  }

  // ---------------------------------------------------------------- voorstel voor een tender
  function dVan(datasoort) {
    const t = R().d_per_gegevenssoort;
    return eigen(t, datasoort) ? t[datasoort] : null;
  }

  const K_ZIN = {
    4: 'Uw organisatie kan deze dienst geen uur missen.',
    3: 'Uw organisatie kan hooguit een dag zonder deze dienst.',
    2: 'Uw organisatie kan hooguit een week zonder deze dienst.',
    1: 'Uw organisatie kan een week of langer zonder deze dienst.'
  };
  const D_ZIN = {
    4: 'Er staan gegevens in waarmee levens of de veiligheid van de staat in gevaar kunnen komen.',
    3: 'Er staan gegevens in waarmee iemand zware schade kan aanrichten, zoals BSN in bulk.',
    2: 'Er staan gewone persoonsgegevens of interne gegevens in; misbruik geeft hinder, maar is te herstellen.',
    1: 'De gegevens zijn openbaar.'
  };

  // Wat bepaalt het niveau? Eerst wat boven de cel uitkomt, anders de zwaarste as.
  function bepalendVan(s, K, D, atlas, vt) {
    const rg = R();
    if (s.eis > seal(K, D, { vervangtijd_band: vt }).eis) {
      const alleenAtlas = atlas ? seal(K, D, { atlas_profiel: atlas, vervangtijd_band: vt }).eis : 0;
      return alleenAtlas >= s.eis ? 'atlas' : 'verzwaring';
    }
    const eisK = rg.matrix[K][1], eisD = rg.matrix[1][D];
    if (s.eis === rg.vloer && eisK === rg.vloer && eisD === rg.vloer) return 'vloer';
    if (eisK === s.eis && eisD < s.eis) return 'K';
    if (eisD === s.eis && eisK < s.eis) return 'D';
    return 'beide';
  }

  const BEPALEND_ZIN = {
    vloer: 'Een ondergrens van niveau 2 geldt altijd.',
    verzwaring: 'Het gaat om openbare orde, veiligheid of een basisregister; daarom ligt het niveau een stap hoger.',
    atlas: 'Een landelijk beveiligingsprofiel schrijft voor deze dienst minstens dit niveau voor.'
  };

  // CS.matrix.voorstel({ tender, datasoorten: [...], organisatieGroep })
  // -> { K, D, eis, streef, twijfel, redenen[], uitleg[], bepalend }
  // bepalend: 'K' | 'D' | 'beide' | 'vloer' | 'verzwaring' | 'atlas'
  function voorstel(inv) {
    inv = inv || {};
    const rg = R(), soorten = rg.soorten || {};
    const soort = eigen(soorten, inv.tender) ? soorten[inv.tender] : null;
    const kRes = soort
      ? kUitToetsUitleg(soort.stap0, { B3: soort.b, B4: soort.b, B7: soort.b }, soort.vervangtijd_band, !!soort.formeel)
      : kUitToetsUitleg('onbekend', {}, 4, false);
    const vt = soort ? soort.vervangtijd_band : 4;
    const atlas = soort?.atlas || null;
    let D = soort ? soort.d : 2;
    const K = kRes.K, twijfel = kRes.meldingen.includes(TWIJFEL);
    const redenen = [...kRes.regels, 'D-SOORT: ' + (soort
      ? `de tabel geeft voor deze soort D${D}. ${soort.onderbouwing}`
      : 'soort onbekend; D begint op 2 en gaat alleen omhoog door aangevinkte gegevens.')];

    const bekend = (Array.isArray(inv.datasoorten) ? inv.datasoorten : []).filter((s) => dVan(s) != null);
    const dData = Math.max(0, ...bekend.map(dVan));
    if (dData > D) {
      D = dData;
      const namen = bekend.filter((s) => dVan(s) === dData).join(', ');
      redenen.push(`D-GEGEVENS: aangevinkte gegevens (${namen}) geven D${dData}; de hoogste telt en D gaat alleen omhoog.`);
    }
    const s = seal(K, D, { atlas_profiel: atlas, verzwaring: !!soort?.verzwaring, vervangtijd_band: vt });
    redenen.push(...s.redenen);
    const bepalend = bepalendVan(s, K, D, atlas, vt);

    const uitleg = [K_ZIN[K], D_ZIN[D]];
    if (twijfel) uitleg.push('Wij weten niet zeker welke soort dienst dit is, dus rekenen we voorlopig met het strengste.');
    if (BEPALEND_ZIN[bepalend]) uitleg.push(BEPALEND_ZIN[bepalend]);
    if (s.streef > s.eis) {
      uitleg.push(`Wij vragen niveau ${s.eis} en laten niveau ${s.streef} extra meewegen bij de gunning` +
        (K === 4 ? ', omdat bijna niemand dat nu kan aantonen.' : '.'));
    }

    return {
      K, D, eis: s.eis, streef: s.streef, twijfel, redenen, uitleg: uitleg.slice(0, 4), bepalend,
      cel: rg.matrix[K][D], soort: soort ? inv.tender : null
    };
  }

  // De 4x4 matrix voor een uitklapper "Hoe is dit berekend?".
  const K_LABEL = { 1: 'Een week of langer zonder', 2: 'Hooguit een week zonder', 3: 'Hooguit een dag zonder', 4: 'Geen uur zonder' };
  const D_LABEL = { 1: 'Openbare gegevens', 2: 'Gewone persoonsgegevens', 3: 'Zware gegevens (zoals BSN in bulk)', 4: 'Levens of staat in gevaar' };
  // { vloer, kolommen: [{d, label}], rijen: [{k, label, cellen: [{d, eis, streef}]}] }
  const tabel = () => ({
    vloer: R().vloer,
    kolommen: ASSEN.map((d) => ({ d, label: D_LABEL[d] })),
    rijen: ASSEN.map((k) => ({
      k, label: K_LABEL[k],
      cellen: ASSEN.map((d) => {
        const { eis: niveau, streef } = seal(k, d);
        return { d, eis: niveau, streef };
      })
    }))
  });

  CS.matrix = { kUitToets, dUitToets, seal, voorstel, tabel, dVan };
  if (typeof module !== 'undefined' && module.exports) module.exports = CS.matrix;
})(typeof globalThis !== 'undefined' ? globalThis : this);
