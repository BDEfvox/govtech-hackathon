// SEAL-formule versie 3: getrouwe, pure overzetting van seal-formule/bereken.py (functies scope_van en bereken).
// Geen taalmodel, geen eval, geen DOM. Zelfde invoer, zelfde uitvoer; tests/test_sealformule.js vergelijkt met bereken.py.
// Concept, indicatief; niet getoetst door inkoopdeskundige of jurist; geen juridisch advies.
(function (root) {
  var CS = root.CS = root.CS || {};

  var VERSIE = '3.0';
  var DOELEN = ['SOV-1', 'SOV-2', 'SOV-3', 'SOV-4', 'SOV-5', 'SOV-6', 'SOV-7', 'SOV-8'];
  var SCOPE = {
    'cloud': DOELEN,
    'beheer': ['SOV-1', 'SOV-2', 'SOV-3', 'SOV-4', 'SOV-7'],
    'software': ['SOV-1', 'SOV-2', 'SOV-4', 'SOV-5', 'SOV-6', 'SOV-7'],
    'beheer+software': ['SOV-1', 'SOV-2', 'SOV-3', 'SOV-4', 'SOV-5', 'SOV-6', 'SOV-7'],
    'geen': []
  };
  var MET_TOEGANG = ['cloud', 'beheer', 'beheer+software'];
  var ONDERGRENS_ATLAS = 2;   // ATLAS profiel A ~ SEAL-2; geldt als wettelijk minimum
  var EIS_DOELEN = ['SOV-2', 'SOV-3', 'SOV-4', 'SOV-7'];
  var GEWICHT = { 'SOV-1': 15, 'SOV-2': 10, 'SOV-3': 10, 'SOV-4': 15, 'SOV-5': 20, 'SOV-6': 15, 'SOV-7': 10, 'SOV-8': 5 };
  var PARAMETERS = {
    plafond_eis: 3,
    plafond_bron: 'Gunning EC Cloud III (2026): geen aanbieder op SEAL-4; persbericht Europese Commissie, tweedehands gelezen',
    plafond_geldig_tot: '2027-06-30'
  };
  var GELDT_VOOR = 'De eis geldt voor de hele dienst zoals die aan de opdrachtgever wordt geleverd: elke onderliggende dienst, ' +
    'elke regio en tenant, elke onderaannemer en elke groepsmaatschappij van de leverancier.';

  function inLijst(lijst, w) { return lijst.indexOf(w) >= 0; }
  // Python repr van een JSON-waarde, voor gelijke foutmeldingen.
  function pyRepr(w) {
    if (w === null || w === undefined) return 'None';
    if (w === true) return 'True';
    if (w === false) return 'False';
    if (typeof w === 'string') return "'" + w + "'";
    return String(w);
  }
  function pyLijst(l) { return '[' + l.map(pyRepr).join(', ') + ']'; }
  function controle(naam, waarde, toegestaan) {
    if (typeof waarde !== 'number' || !isFinite(waarde) || Math.floor(waarde) !== waarde || !inLijst(toegestaan, waarde)) {
      throw new Error(naam + ' moet een van ' + pyLijst(toegestaan) + ' zijn, kreeg ' + pyRepr(waarde));
    }
  }
  function max(a) { return Math.max.apply(null, a); }
  function pyStr(w) { return w === null || w === undefined ? 'None' : String(w); }
  // Python: str(x).strip() is leeg
  function leeg(w) { return pyStr(w).replace(/^\s+|\s+$/g, '') === ''; }

  function scopeVan(host, toegang, licentie) {
    if (host) return 'cloud';
    if (toegang && licentie) return 'beheer+software';
    if (toegang) return 'beheer';
    if (licentie) return 'software';
    return 'geen';
  }

  // inv: { taak, bereik, tijd, vervangtijd, gegevens=0, ondergrens=0, wettelijk_minimum=0, wettelijk_bron='', scope='cloud', toegang_uitgesloten=false }
  function bereken(inv) {
    inv = inv || {};
    function of(k, d) { return inv[k] === undefined ? d : inv[k]; }
    var taak = inv.taak, bereik = inv.bereik, tijd = inv.tijd, vervangtijd = inv.vervangtijd;
    var gegevens = of('gegevens', 0), ondergrens = of('ondergrens', 0), wettelijk_minimum = of('wettelijk_minimum', 0);
    var wettelijk_bron = of('wettelijk_bron', ''), scope = of('scope', 'cloud'), toegang_uitgesloten = of('toegang_uitgesloten', false);
    var r5 = [0, 1, 2, 3, 4];
    [['taak', taak, r5], ['bereik', bereik, r5], ['tijd', tijd, r5], ['vervangtijd', vervangtijd, r5], ['gegevens', gegevens, r5],
      ['ondergrens', ondergrens, [0, 3]], ['wettelijk_minimum', wettelijk_minimum, r5]].forEach(function (x) { controle(x[0], x[1], x[2]); });
    if (!Object.prototype.hasOwnProperty.call(SCOPE, scope)) {
      throw new Error('scope moet een van ' + pyLijst(Object.keys(SCOPE)) + ' zijn, kreeg ' + pyRepr(scope));
    }
    if (taak === 4 && (bereik < 3 || tijd < 3)) {
      throw new Error('taak 4 (vitaal proces) vraagt bereik >= 3 en tijd >= 3: een vitaal proces is per definitie ' +
        'breed en snel voelbaar. Controleer de scores.');
    }
    var bondgenoot = of('bondgenoot', 0), bondgenoot_verdrag = of('bondgenoot_verdrag', '');
    controle('bondgenoot', bondgenoot, [0, 1]);
    if (bondgenoot && leeg(bondgenoot_verdrag)) throw new Error('bondgenoot vraagt een getekend verdrag: noem het in bondgenoot_verdrag');
    if (wettelijk_minimum && leeg(wettelijk_bron)) {
      throw new Error('wettelijk_minimum vraagt een vindplaats in wettelijk_bron');
    }
    var invoer = { taak: taak, bereik: bereik, tijd: tijd, vervangtijd: vervangtijd, gegevens: gegevens,
      ondergrens: ondergrens, wettelijk_minimum: wettelijk_minimum, wettelijk_bron: wettelijk_bron,
      scope: scope, toegang_uitgesloten: !!toegang_uitgesloten,
      bondgenoot: bondgenoot, bondgenoot_verdrag: bondgenoot_verdrag };   // bondgenoot-regel geparkeerd (Octavian 9 dec 22:24); site geeft altijd 0
    var waarschuwingen = [], bewijsplicht = [];

    var scope_eff = scope;
    if ((scope === 'software' || scope === 'geen') && gegevens >= 1) {
      if (toegang_uitgesloten) {
        bewijsplicht.push('Leverancier heeft geen toegang tot de gegevens, ook niet op afstand of voor support: ' +
          'aantonen met architectuur en een contractueel verbod.');
      } else {
        scope_eff = scope === 'software' ? 'beheer+software' : 'beheer';
        waarschuwingen.push("Scope '" + scope + "' met gegevens " + gegevens + ': toegang is niet aantoonbaar uitgesloten, ' +
          "dus gerekend als '" + scope_eff + "'.");
      }
    }
    if (scope_eff === 'geen' && wettelijk_minimum) {
      scope_eff = 'beheer';
      waarschuwingen.push("Scope 'geen' met een wettelijk minimum: het minimum blijft gelden; gerekend als 'beheer'.");
    }

    var impact = Math.min(taak, Math.max(bereik, tijd));
    var grens = Math.min(4, vervangtijd + 1 + (tijd >= 3 ? 1 : 0));
    var U = Math.min(impact, grens);
    // Bondgenoot (geparkeerd; de site geeft altijd 0): alleen uitvalimpact, hooguit een niveau, niet bij taak 4. Gelijk aan bereken.py.
    if (bondgenoot) {
      if (taak === 4) waarschuwingen.push('Bondgenoot-verlaging geldt niet voor een vitaal proces (taak 4).');
      else if (U >= 1) {
        U -= 1;
        bewijsplicht.push('Bondgenoot-verlaging toegepast (verdrag: ' + bondgenoot_verdrag + '): aantonen dat het verdrag ' +
          'getekend en wederkerig is, capaciteit voor ons reserveert, en dat de overname in de laatste 12 maanden is geoefend.');
      }
    }
    var G = inLijst(MET_TOEGANG, scope_eff) ? gegevens : 0;
    var K = vervangtijd === 4 ? 1 : 0;
    if (U < impact) {
      bewijsplicht.push('Vervangtijd ' + vervangtijd + ' verlaagt de uitvalimpact van ' + impact + ' naar ' + U + ': ' +
        'onderbouwen met een exitplan of migratieschatting.');
    }

    var d = {}, r = {};
    d['SOV-1'] = U;
    r['SOV-1'] = 'gelijk aan uitvalimpact U=' + U;
    d['SOV-2'] = Math.max(U, G);
    r['SOV-2'] = 'hoogste van uitvalimpact U=' + U + ' en gegevens G=' + G;
    d['SOV-3'] = Math.max(G, U - 1);
    r['SOV-3'] = 'hoogste van gegevens G=' + G + ' en U-1=' + (U - 1);
    d['SOV-4'] = U === 4 ? 4 : Math.min(3, U + K);
    r['SOV-4'] = U === 4 ? 'U is 4' : 'min(3, U+K) met U=' + U + ', K=' + K + ' (K=1 als vervangen langer dan een jaar duurt)';
    d['SOV-5'] = Math.max(0, U - 1);
    r['SOV-5'] = 'U-1 met U=' + U + '; volledige EU-hardwareketen is onrealistisch';
    d['SOV-6'] = U === 4 ? 3 : Math.min(3, Math.max(0, U - 1) + K);
    r['SOV-6'] = U === 4 ? 'U is 4, dus 3' : 'min(3, max(0, U-1)+K) met U=' + U + ', K=' + K;
    d['SOV-7'] = Math.max(U, G);
    r['SOV-7'] = 'hoogste van uitvalimpact U=' + U + ' en gegevens G=' + G;
    d['SOV-8'] = 0;
    r['SOV-8'] = 'duurzaamheid loopt niet via kritikaliteit; alleen gunning';

    if (G - 1 > d['SOV-4']) {
      d['SOV-4'] = G - 1;
      r['SOV-4'] += '; minstens G-1=' + (G - 1) + ' omdat wie beheert ook bij de gegevens kan';
    }
    var combinatie = G >= 3 && vervangtijd >= 3 && U >= 2;
    if (combinatie) {
      ['SOV-2', 'SOV-3', 'SOV-7'].forEach(function (doel) {
        if (d[doel] < 4) {
          d[doel] = 4;
          r[doel] += '; streefniveau 4 door combinatie van zeer gevoelige gegevens en lange vervangtijd';
        }
      });
    }
    if (G === 4) {
      ['SOV-1', 'SOV-4'].forEach(function (doel) {
        if (d[doel] < 3) {
          d[doel] = 3;
          r[doel] += '; minstens 3 omdat het om staatsgeheim gaat';
        }
      });
    }

    var og = Math.min(ondergrens, Math.max(U, G) + 1);
    ['SOV-1'].concat(EIS_DOELEN).forEach(function (doel) {
      if (d[doel] < wettelijk_minimum) {
        d[doel] = wettelijk_minimum;
        r[doel] += '; verhoogd tot ' + wettelijk_minimum + ' door wettelijk minimum (' + pyStr(wettelijk_bron) + ')';
      }
    });
    EIS_DOELEN.forEach(function (doel) {
      if (d[doel] < og) {
        d[doel] = og;
        r[doel] += '; verhoogd tot ' + og + ' door verzwaring (veiligheidsdomein of basisregistratie)';
      }
    });
    if (ondergrens) {
      waarschuwingen.push('Verzwaring gekozen: voor brongegevens van een basisregistratie sluit het Rijksbrede ' +
        'cloudbeleid publieke cloud uit. Een SEAL-niveau alleen is dan niet genoeg.');
    }

    var binnen = SCOPE[scope_eff];
    var plafond = PARAMETERS.plafond_eis;
    var mag_vier = (G === 4 || wettelijk_minimum === 4);
    var per_doel = {}, eis = {}, vorm = {};
    DOELEN.forEach(function (doel) {
      if (!inLijst(binnen, doel)) {
        per_doel[doel] = null; eis[doel] = null; vorm[doel] = 'n.v.t.';
        r[doel] = "valt buiten scope '" + scope_eff + "'";
        return;
      }
      var n = d[doel];
      per_doel[doel] = n;
      var is_eis = (inLijst(EIS_DOELEN, doel) && n >= 1) || (doel === 'SOV-1' && n >= 3);
      if (is_eis) {
        var e = (n <= plafond || mag_vier) ? n : plafond;
        eis[doel] = e;
        vorm[doel] = e === n ? 'eis' : 'eis op ' + plafond + ', gunning naar ' + n;
        if (e !== n) r[doel] += '; minimumeis begrensd op ' + plafond + ' omdat geen aanbieder SEAL-4 aantoonbaar haalt';
      } else {
        eis[doel] = 0;
        vorm[doel] = (n >= 1 || doel === 'SOV-8') ? 'gunning' : 'geen';
      }
      // Ondergrens ATLAS/SVB (Octavian 9 dec 2026, telt als wet): op de eisdoelen nooit lager dan SEAL 2 (zoals bereken.py, PR 32).
      if (inLijst(EIS_DOELEN, doel) && eis[doel] < ONDERGRENS_ATLAS) {
        r[doel] += '; verhoogd tot ' + ONDERGRENS_ATLAS + ' door de ondergrens ATLAS/SVB (profiel A)';
        per_doel[doel] = Math.max(per_doel[doel], ONDERGRENS_ATLAS);
        eis[doel] = ONDERGRENS_ATLAS;
        vorm[doel] = 'eis';
      }
    });

    var basis = { versie: VERSIE, invoer: invoer, scope_gerekend: scope_eff, impact: impact, U: U, G: G, K: K,
      per_doel: per_doel, eis: eis, vorm: vorm, redenen: r, gewichten_score: GEWICHT,
      parameters: PARAMETERS, geldt_voor: GELDT_VOOR, waarschuwingen: waarschuwingen,
      bewijsplicht: bewijsplicht, combinatieregel: combinatie };
    function samen(extra) { var u = {}; Object.keys(basis).forEach(function (k) { u[k] = basis[k]; }); Object.keys(extra).forEach(function (k) { u[k] = extra[k]; }); return u; }
    if (!binnen.length) {
      return samen({ streefniveau: null, eisniveau: null, hoofdniveau: null, motivering_verplicht: false,
        bepalend: [], marktwaarschuwing: '',
        toelichting: 'Geen SEAL-uitkomst: de leverancier host niet, heeft geen toegang en de werking hangt ' +
          'niet van hem af. Gebruik de gewone beveiligingseisen (BIO, GIBIT).' });
    }

    var streef = max(binnen.map(function (doel) { return per_doel[doel]; }));
    var eisniveau = max(binnen.map(function (doel) { return eis[doel]; }));
    var bepalend = [];
    if (streef > 0) {
      if (U === streef) bepalend.push('uitvalimpact');
      if (G === streef) bepalend.push('gegevens');
      if (combinatie && streef === 4 && G < 4) bepalend.push('zeer gevoelige gegevens met lange vervangtijd');
      if (wettelijk_minimum === streef) bepalend.push('wettelijk minimum');
      if (og === streef && Math.max(U, G) < streef) bepalend.push('verzwaring (veiligheidsdomein of basisregistratie)');
      if (!bepalend.length) bepalend.push('lange vervangtijd (afhankelijkheid van een leverancier)');
    }
    var markt = '';
    if (streef === 4) {
      markt = 'Let op: bij de gunning van de Europese Commissie in 2026 haalde geen aanbieder SEAL-4; ' +
        'reken op een combinatie van partijen of eigen beheer.';
    } else if (streef === 3) {
      markt = 'SEAL-3 is bij de gunning van de Europese Commissie in 2026 door meerdere EU-aanbieders gehaald.';
    }
    return samen({ streefniveau: streef, eisniveau: eisniveau, hoofdniveau: streef,
      motivering_verplicht: eisniveau >= 3, bepalend: bepalend, marktwaarschuwing: markt, toelichting: '' });
  }

  CS.sealformule = { VERSIE: VERSIE, DOELEN: DOELEN, SCOPE: SCOPE, GEWICHT: GEWICHT, PARAMETERS: PARAMETERS, scopeVan: scopeVan, bereken: bereken };
  if (typeof module !== 'undefined' && module.exports) module.exports = CS.sealformule;
})(typeof globalThis !== 'undefined' ? globalThis : this);
