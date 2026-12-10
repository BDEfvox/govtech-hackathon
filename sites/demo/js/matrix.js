// Eigen matrix K x D (zie seal-formule/MATRIX-K-D.md): kritikaliteit K1-K4 en gegevens D1-D4 geven het SEAL-niveau 2-4.
// Overzetting van seal-formule/matrix.py; de regels staan in matrix-regels.js (gegenereerd door sites/demo/tools/genereer.py, stap matrix).
// K en D staan vast per soort applicatie (kd-per-soort.yaml); de ambtenaar kiest alleen de soort en de gegevens.
// Vaste regels, geen taalmodel. Concept, opgesteld met behulp van AI; niet getoetst door een jurist of inkoopdeskundige.
(function (root) {
  var CS = root.CS = root.CS || {};
  var TWIJFEL = 'twijfel';
  var ANTWOORDEN = ['ja', 'nee', 'weet-ik-niet'];

  function R() { return CS.matrixRegels || {}; }
  function eigen(o, k) { return !!o && Object.prototype.hasOwnProperty.call(o, k); }
  function bijschrift(regel) { return regel.id + ': ' + regel.waarom; }

  // ---------------------------------------------------------------- K
  // Geeft { K, regels, meldingen }; elke keuze staat als regel met 'waarom'.
  function kUitToetsUitleg(stap0, bScores, vervangtijdBand, formeelKritiek) {
    var kr = R().K_regels;
    stap0 = String(stap0).trim().toLowerCase();
    if (['kritiek', 'kern', 'ondersteunend', 'onbekend'].indexOf(stap0) < 0) throw new Error('onbekende waarde stap 0: ' + stap0);
    if (!eigen(kr.vervangtijd, String(vervangtijdBand))) throw new Error('vervangtijd_band moet 0-4 zijn');
    if (stap0 === 'onbekend') {
      var r0 = kr.stap0.onbekend;
      return { K: r0.k, regels: [bijschrift(r0)], meldingen: [TWIJFEL] };
    }
    var tellen = kr.b_vragen.tellen_mee.filter(function (b) { return eigen(bScores, b); });
    if (!tellen.length) throw new Error('geen van B3, B4, B7 ingevuld');
    tellen.forEach(function (b) {
      if ([1, 2, 3, 4, 5].indexOf(bScores[b]) < 0) throw new Error(b + ' moet 1-5 zijn');
    });
    var hoogste = Math.max.apply(null, tellen.map(function (b) { return bScores[b]; }));
    var regels = [kr.b_vragen.id + ': ' + kr.b_vragen.waarom, 'K-B' + hoogste + ': ' + kr.b_naar_k[hoogste].waarom];
    var k = kr.b_naar_k[hoogste].k;
    var vt = kr.vervangtijd[vervangtijdBand];
    if (eigen(vt, 'plus')) {
      if (k < 4) k = Math.min(vt.max_na_plus, k + vt.plus);
      regels.push(bijschrift(vt));
    }
    var s0 = kr.stap0[stap0 === 'kritiek' && formeelKritiek ? 'kritiek_formeel' : stap0];
    k = Math.max(s0.min, Math.min(s0.max, k));
    regels.push(bijschrift(s0));
    if (eigen(vt, 'max') && !eigen(vt, 'plus')) {
      k = Math.min(vt.max, k);
      regels.push(bijschrift(vt));
    }
    return { K: k, regels: regels, meldingen: [] };
  }
  function kUitToets(stap0, bScores, vervangtijdBand, formeelKritiek) { return kUitToetsUitleg(stap0, bScores, vervangtijdBand, formeelKritiek).K; }

  // ---------------------------------------------------------------- D
  // Geeft { D, regels, meldingen }. opties: { bijzonder, bsn_aantal, financieel_of_inlog, staatsgeheim }
  function dUitToetsUitleg(vAntwoorden, opties) {
    var o = opties || {}, rg = R();
    Object.keys(vAntwoorden).forEach(function (v) {
      if (ANTWOORDEN.indexOf(vAntwoorden[v]) < 0) throw new Error(v + ': antwoord moet ja, nee of weet-ik-niet zijn');
    });
    var bsn = o.bsn_aantal || 0;
    if (bsn < 0) throw new Error('bsn_aantal kan niet negatief zijn');
    var regel = {};
    rg.D_regels.forEach(function (r) { regel[r.id] = r; });
    var ja = {};
    Object.keys(vAntwoorden).forEach(function (v) { if (vAntwoorden[v] === 'ja') ja[v] = true; });
    var treffers = [];
    if (ja.V3) treffers.push('D-V3');
    if (o.staatsgeheim) treffers.push('D-STAATSGEHEIM');
    ['V1', 'V2', 'V7', 'V4'].forEach(function (v) { if (ja[v]) treffers.push('D-' + v); });
    if (o.bijzonder) treffers.push('D-BIJZONDER');
    if (bsn > rg.bsn_grens) treffers.push('D-BSN');
    if (o.financieel_of_inlog) treffers.push('D-FIN');
    ['V5', 'V6'].forEach(function (v) { if (ja[v]) treffers.push('D-' + v); });
    var d, regels;
    if (treffers.length) {
      d = Math.max.apply(null, treffers.map(function (t) { return regel[t].d; }));
      regels = treffers.filter(function (t) { return regel[t].d === d; }).map(function (t) { return bijschrift(regel[t]); });
    } else if (['V1', 'V2', 'V3', 'V4', 'V5', 'V6', 'V7'].every(function (v) { return vAntwoorden[v] === 'nee'; }) && vAntwoorden.V8 === 'ja') {
      d = 1; regels = [bijschrift(regel['D-OPENBAAR'])];
    } else {
      d = 2; regels = [bijschrift(regel['D-REST'])];
    }
    var meldingen = [];
    var onzeker = [1, 2, 3, 4, 5, 6, 7, 8].map(function (i) { return 'V' + i; }).filter(function (v) {
      return (eigen(vAntwoorden, v) ? vAntwoorden[v] : 'weet-ik-niet') === 'weet-ik-niet';
    });
    if (onzeker.length && d < 4) {
      d = 4;
      regels = [bijschrift(regel['D-TWIJFEL']) + ' (' + onzeker.join(', ') + ')'];
      meldingen = [TWIJFEL];
    }
    return { D: d, regels: regels, meldingen: meldingen };
  }
  function dUitToets(vAntwoorden, opties) { return dUitToetsUitleg(vAntwoorden, opties).D; }

  // ---------------------------------------------------------------- SEAL
  // Geeft { eis, streef, redenen[] }. De eis is nooit lager dan de vloer (2); D4 geeft altijd eis 4.
  // opties: { atlas_profiel, integriteit_max, wettelijk_minimum, verzwaring, vervangtijd_band }
  function seal(K, D, opties) {
    var o = opties || {}, rg = R();
    var atlas = o.atlas_profiel == null ? null : o.atlas_profiel;
    var integriteit = o.integriteit_max == null ? 1 : o.integriteit_max;
    var wet = o.wettelijk_minimum == null ? null : o.wettelijk_minimum;
    var vt = o.vervangtijd_band == null ? null : o.vervangtijd_band;
    if ([1, 2, 3, 4].indexOf(K) < 0 || [1, 2, 3, 4].indexOf(D) < 0) throw new Error('K en D moeten 1-4 zijn');
    if ([null, 'A', 'B', 'C'].indexOf(atlas) < 0) throw new Error('ATLAS-profiel moet None, A, B of C zijn');
    if ([1, 2, 3, 4, 5].indexOf(integriteit) < 0) throw new Error('integriteit_max moet 1-5 zijn');
    if (wet != null && [0, 1, 2, 3, 4].indexOf(wet) < 0) throw new Error('wettelijk_minimum moet None of 0-4 zijn');
    var eis = rg.matrix[K][D], streef = eis;
    var redenen = ['Matrix K' + K + ' x D' + D + ': eis ' + eis + '.'];
    if (K === 4 && D < 4) {
      streef = rg.k4_streefniveau;
      redenen.push('K4: eis ' + eis + ', streef ' + streef + ' als gunningscriterium.');
    }
    if (eis < rg.vloer) {
      eis = Math.max(eis, rg.vloer);
      redenen.push('Vloer: nooit lager dan SEAL ' + rg.vloer + '.');
    }
    function verhoog(nieuwEis, nieuwStreef, tekst) {
      if (nieuwEis > eis || nieuwStreef > streef) {
        eis = Math.max(eis, nieuwEis); streef = Math.max(streef, nieuwStreef);
        redenen.push(tekst);
      }
    }
    if (atlas) {
      var a = rg.atlas_vloer[atlas];
      verhoog(a.eis, a.streef, 'ATLAS ' + atlas + ': eis minstens ' + a.eis + ', streef ' + a.streef + '. ' + a.waarom);
    }
    if (integriteit === 5) {
      var m = rg.integriteit5_min;
      verhoog(m, m, 'Integriteit 5 (fraude of verkeerde besluiten met grote gevolgen): eis minstens ' + m + '.');
    }
    if (o.verzwaring) {
      var v = rg.verzwaring;
      verhoog(Math.min(v.max, eis + v.plus), 0, 'Verzwaring: ' + v.waarom);
    }
    if (D === 3 && K >= 2 && vt != null && vt >= 3) verhoog(0, 4, 'Zeer gevoelig en moeilijk vervangbaar: ' + rg.zeer_gevoelig.waarom);
    if (wet) verhoog(wet, wet, 'Wettelijk minimum ' + wet + ' (vindplaats verplicht).');
    streef = Math.max(streef, eis);
    return { eis: eis, streef: streef, redenen: redenen };
  }

  // ---------------------------------------------------------------- voorstel voor een tender
  function dVan(datasoort) {
    var t = R().d_per_gegevenssoort;
    return eigen(t, datasoort) ? t[datasoort] : null;
  }

  var K_ZIN = {
    4: 'Uw organisatie kan deze dienst geen uur missen.',
    3: 'Uw organisatie kan hooguit een dag zonder deze dienst.',
    2: 'Uw organisatie kan hooguit een week zonder deze dienst.',
    1: 'Uw organisatie kan een week of langer zonder deze dienst.'
  };
  var D_ZIN = {
    4: 'Er staan gegevens in waarmee levens of de veiligheid van de staat in gevaar kunnen komen.',
    3: 'Er staan gegevens in waarmee iemand zware schade kan aanrichten, zoals BSN in bulk.',
    2: 'Er staan gewone persoonsgegevens of interne gegevens in; misbruik geeft hinder, maar is te herstellen.',
    1: 'De gegevens zijn openbaar.'
  };

  // CS.matrix.voorstel({ tender, datasoorten: [...], organisatieGroep })
  // -> { K, D, eis, streef, twijfel, redenen[], uitleg[], bepalend }
  // bepalend: 'K' | 'D' | 'beide' | 'vloer' | 'verzwaring' | 'atlas'
  function voorstel(inv) {
    inv = inv || {};
    var rg = R(), soorten = rg.soorten || {};
    var tender = inv.tender, soort = eigen(soorten, tender) ? soorten[tender] : null;
    var kRes, vt, atlas = null, verzwaring = false, D;
    var redenen = [];
    if (soort) {
      kRes = kUitToetsUitleg(soort.stap0, { B3: soort.b, B4: soort.b, B7: soort.b }, soort.vervangtijd_band, !!soort.formeel);
      vt = soort.vervangtijd_band; atlas = soort.atlas || null; verzwaring = !!soort.verzwaring; D = soort.d;
    } else {
      kRes = kUitToetsUitleg('onbekend', {}, 4, false);
      vt = 4; D = 2;
    }
    var K = kRes.K, twijfel = kRes.meldingen.indexOf(TWIJFEL) >= 0;
    redenen = redenen.concat(kRes.regels);
    // Antwoorden van de ambtenaar (stap 1, besluit Octavian 10 dec): B3, B4, B7 en, als gekozen, kritiek/kern/ondersteunend.
    // De vaste K van de soort blijft de ondergrens; antwoorden kunnen K alleen verhogen.
    var bIn = inv.bScores || {}, bGegeven = ['B3', 'B4', 'B7'].filter(function (b) { return [1, 2, 3, 4, 5].indexOf(Number(bIn[b])) >= 0; });
    var s0In = ['kritiek', 'kern', 'ondersteunend'].indexOf(String(inv.stap0 || '')) >= 0 ? String(inv.stap0) : '';
    inv.kAntwoord = null;
    if (soort && (bGegeven.length || s0In)) {
      var bb = { B3: soort.b, B4: soort.b, B7: soort.b };
      bGegeven.forEach(function (b) { bb[b] = Math.max(soort.b, Number(bIn[b])); });
      var kA = kUitToetsUitleg(s0In || soort.stap0, bb, soort.vervangtijd_band, !!soort.formeel);
      if (kA.K > K) {
        redenen.push('K-ANTWOORD: uw antwoorden in stap 1 geven K' + kA.K + ' (vaste waarde voor deze soort: K' + K + '); K gaat alleen omhoog.');
        redenen = redenen.concat(kA.regels);
        K = kA.K; inv.kAntwoord = true;
      } else redenen.push('K-ANTWOORD: uw antwoorden in stap 1 verhogen K niet; de vaste waarde K' + K + ' voor deze soort blijft de ondergrens.');
    }
    redenen.push('D-SOORT: ' + (soort ? 'de tabel geeft voor deze soort D' + D + '. ' + soort.onderbouwing
      : 'soort onbekend; D begint op 2 en gaat alleen omhoog door aangevinkte gegevens.'));
    var dData = null, dNamen = [];
    (Array.isArray(inv.datasoorten) ? inv.datasoorten : []).forEach(function (s) {
      var d = dVan(s);
      if (d == null) return;
      if (dData == null || d > dData) { dData = d; dNamen = []; }
      if (d === dData) dNamen.push(s);
    });
    if (dData != null && dData > D) {
      D = dData;
      redenen.push('D-GEGEVENS: aangevinkte gegevens (' + dNamen.join(', ') + ') geven D' + dData + '; de hoogste telt en D gaat alleen omhoog.');
    }
    var s = seal(K, D, { atlas_profiel: atlas, verzwaring: verzwaring, vervangtijd_band: vt });
    redenen = redenen.concat(s.redenen);

    // Wat bepaalt het niveau? Eerst wat boven de cel uitkomt, anders de zwaarste as.
    var cel = rg.matrix[K][D], sans = seal(K, D, { vervangtijd_band: vt }), bepalend;
    if (s.eis > sans.eis) {
      var alleenAtlas = atlas ? seal(K, D, { atlas_profiel: atlas, vervangtijd_band: vt }).eis : 0;
      bepalend = alleenAtlas >= s.eis ? 'atlas' : 'verzwaring';
    } else {
      var eisK = rg.matrix[K][1], eisD = rg.matrix[1][D];
      if (s.eis === rg.vloer && eisK === rg.vloer && eisD === rg.vloer) bepalend = 'vloer';
      else if (eisK === s.eis && eisD < s.eis) bepalend = 'K';
      else if (eisD === s.eis && eisK < s.eis) bepalend = 'D';
      else bepalend = 'beide';
    }

    // Derde laag V (vervangbaarheid, risico op vastzitten; Octavian 10 dec 11:08). Eigen keuze, jurist toetst:
    // ondergrens uit de vervangtijd van de soort (band 0-1 = V1, 2-3 = V2, 4 = V3; zo blijven de vaste niveaus per soort gelijk aan de database), het antwoord in stap 1 kan alleen verhogen.
    // V1/V2: geen eisen boven de vloer; V3: minstens SEAL-3; V4: SEAL-3 met SEAL-4 als streef. Het hoogste van K, D en V telt.
    var vSoort = { 0: 1, 1: 1, 2: 2, 3: 2, 4: 3 }[vt == null ? 4 : vt] || 3, vIn = [1, 2, 3, 4].indexOf(Number(inv.vAntwoord)) >= 0 ? Number(inv.vAntwoord) : 0;
    var V = Math.max(vSoort, vIn), vEis = V >= 3 ? 3 : rg.vloer, vStreef = V === 4 ? 4 : vEis;
    redenen.push('V: ' + (vIn > vSoort ? 'uw antwoord in stap 1 geeft V' + V + ' (gebruikelijk voor deze soort: V' + vSoort + ')' : 'gebruikelijk voor deze soort: V' + V) + '; V' + V + ' vraagt minstens SEAL-' + vEis + (vStreef > vEis ? ', streef ' + vStreef : '') + '.');
    if (vEis > s.eis || vStreef > s.streef) {
      if (vEis > s.eis) bepalend = 'V';
      s = { eis: Math.max(s.eis, vEis), streef: Math.max(s.streef, vStreef, vEis), redenen: s.redenen };
    }
    var uitleg = [K_ZIN[K], D_ZIN[D], V_ZIN[V]];
    if (inv.kAntwoord) uitleg.push('Uw antwoorden over hoe lang u zonder deze dienst kunt, maken hem kritieker dan gebruikelijk voor deze soort inkoop.');
    if (twijfel) uitleg.push('Wij weten niet zeker welke soort dienst dit is, dus rekenen we voorlopig met het strengste.');
    if (bepalend === 'vloer') uitleg.push('Een ondergrens van niveau 2 geldt altijd.');
    if (bepalend === 'verzwaring') uitleg.push('Het gaat om openbare orde, veiligheid of een basisregister; daarom ligt het niveau een stap hoger.');
    if (bepalend === 'V') uitleg.push('Overstappen naar een andere aanbieder kost veel tijd; om niet vast te zitten ligt het niveau daarom hoger.');
    if (bepalend === 'atlas') uitleg.push('Een landelijk beveiligingsprofiel schrijft voor deze dienst minstens dit niveau voor.');
    if (s.streef > s.eis) uitleg.push('Wij vragen niveau ' + s.eis + ' en laten niveau ' + s.streef + ' extra meewegen bij de gunning' +
      (K === 4 ? ', omdat bijna niemand dat nu kan aantonen.' : '.'));
    uitleg = uitleg.slice(0, 5);

    return { K: K, D: D, V: V, eis: s.eis, streef: s.streef, twijfel: twijfel, redenen: redenen, uitleg: uitleg, bepalend: bepalend,
      cel: cel, soort: soort ? tender : null };
  }

  // Vervangbaarheid: hoe lang duurt overstappen naar een andere aanbieder?
  var V_ZIN = { 1: 'Overstappen naar een andere aanbieder kan binnen een maand (V1).', 2: 'Overstappen naar een andere aanbieder duurt een tot zes maanden (V2).',
    3: 'Overstappen naar een andere aanbieder duurt een half jaar tot twee jaar (V3): u zit makkelijk vast aan deze leverancier.',
    4: 'Overstappen naar een andere aanbieder duurt langer dan twee jaar of kan bijna niet (V4): u zit vast aan deze leverancier.' };
  var V_LABEL = { 1: 'Binnen een maand', 2: 'Een tot zes maanden', 3: 'Een half jaar tot twee jaar', 4: 'Langer dan twee jaar, of bijna niet' };

  // De 4x4 matrix voor een uitklapper "Hoe is dit berekend?".
  var K_LABEL = { 1: 'Een week of langer zonder', 2: 'Hooguit een week zonder', 3: 'Hooguit een dag zonder', 4: 'Geen uur zonder' };
  var D_LABEL = { 1: 'Openbare gegevens', 2: 'Gewone persoonsgegevens', 3: 'Zware gegevens (zoals BSN in bulk)', 4: 'Levens of staat in gevaar' };
  // { vloer, kolommen: [{d, label}], rijen: [{k, label, cellen: [{d, eis, streef}]}] }
  function tabel() {
    var rijen = [];
    [1, 2, 3, 4].forEach(function (k) {
      rijen.push({ k: k, label: K_LABEL[k], cellen: [1, 2, 3, 4].map(function (d) {
        var s = seal(k, d);
        return { d: d, eis: s.eis, streef: s.streef };
      }) });
    });
    return { vloer: R().vloer, kolommen: [1, 2, 3, 4].map(function (d) { return { d: d, label: D_LABEL[d] }; }), rijen: rijen };
  }

  CS.matrix = { vLabel: V_LABEL, kUitToetsUitleg: kUitToetsUitleg, kUitToets: kUitToets, dUitToetsUitleg: dUitToetsUitleg, dUitToets: dUitToets, seal: seal,
    voorstel: voorstel, tabel: tabel, dVan: dVan };
  if (typeof module !== 'undefined' && module.exports) module.exports = CS.matrix;
})(typeof globalThis !== 'undefined' ? globalThis : this);
