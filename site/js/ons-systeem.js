(function (root) {
  var CS = root.CS = root.CS || {};

  /* ============================================================================================
     Ons systeem in de site (SPEC: systeem/CONTRACT.md).
     Deel 1: de vertaler van de state van de site naar de invoer van Ons systeem (zuiver, zonder DOM)
             en de aanvraag voor POST /api/meetbaar (systeem/KOPPELING-SITE.md).
     Deel 2: het paneel op het resultaatscherm, onder "Uw sjablonen".
     ============================================================================================ */

  // Waar Ons systeem draait als de pagina niet van die server komt (bijvoorbeeld dist/index.html als bestand).
  var GEHOSTE_BASIS = 'https://ons-systeem.goals-app.workers.dev';
  var OPSLAGSLEUTEL = 'cs-ons-systeem';

  var esc = function (s) {
    if (CS.esc) { return CS.esc(s); }
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  };
  function lijstVan(x) { return Array.isArray(x) ? x : []; }
  function niveauVan(c) { return c && typeof c.niveau === 'object' && c.niveau ? c.niveau.niveau : (c && c.niveau); }

  /* ======================= Deel 1: de vertaler (zuiver) ======================= */

  var SEAL = ['seal0', 'seal1', 'seal2', 'seal3', 'seal4'];
  var LEVERINGSMODELLEN = [
    { id: 'saas', label: 'Software als dienst (SaaS): de leverancier host en beheert de software' },
    { id: 'paas', label: 'Platform als dienst (PaaS): een platform om op te bouwen' },
    { id: 'iaas', label: 'Infrastructuur als dienst (IaaS): servers en opslag uit de cloud' },
    { id: 'hosting', label: 'Hosting van uw eigen software' },
    { id: 'on-premise', label: 'Op uw eigen servers (on-premise)' },
    { id: 'maatwerk', label: 'Maatwerk: software die speciaal voor u wordt gebouwd' }
  ];
  var BESTUURSLAGEN = [
    { id: 'gemeente', label: 'Gemeente' }, { id: 'provincie', label: 'Provincie' },
    { id: 'waterschap', label: 'Waterschap' }, { id: 'rijk', label: 'Rijk' }
  ];
  // Alleen waar de tendersoort het leveringsmodel vrijwel zeker maakt. Altijd getoond als aanname.
  var LEVERING_UIT_TENDER = { 'ict-saas': 'saas', 'ict-maatwerk': 'maatwerk', 'ict-datacenter': 'hosting' };
  var KRITIKALITEIT = ['kritiek', 'kern', 'ondersteunend'];

  function aankoopVan(state) { return (state && state.aankoop) || {}; }
  function tenderLabel(id) {
    var l = lijstVan(CS.tendersoorten);
    for (var i = 0; i < l.length; i++) { if (l[i].id === id) { return l[i].label || l[i].naam || id; } }
    return id || '';
  }
  function kentTender(id) {
    var l = lijstVan(CS.tendersoorten);
    for (var i = 0; i < l.length; i++) { if (l[i].id === id) { return true; } }
    return false;
  }
  function labelVan(lijst, id) {
    for (var i = 0; i < lijst.length; i++) { if (lijst[i].id === id) { return lijst[i].label; } }
    return id;
  }
  function soortLabel(id) {
    var l = lijstVan(CS.regels && CS.regels.gegevenssoorten);
    for (var i = 0; i < l.length; i++) { if (l[i].id === id) { return l[i].label || id; } }
    return id;
  }

  // Wat de tendersoort over het leveringsmodel zegt: { waarde, afgeleid }. Leeg als het niet duidelijk is.
  function leveringsmodelVoor(state) {
    var w = LEVERING_UIT_TENDER[aankoopVan(state).tender];
    return w ? { waarde: w, afgeleid: true } : { waarde: '', afgeleid: false };
  }
  // De bestuurslaag zoals de site die kent (uit de gekozen organisatie). Leeg als de site het niet weet.
  function bestuurslaagVoor(state) {
    var b = aankoopVan(state).bestuurslaag;
    for (var i = 0; i < BESTUURSLAGEN.length; i++) { if (BESTUURSLAGEN[i].id === b) { return { waarde: b, afgeleid: false }; } }
    return { waarde: '', afgeleid: false };
  }

  // Zet de state van de site en een niveau met soorten gegevens om in de invoer van Ons systeem (SEAL + FUNC).
  // Dit is het omgekeerde van siteStaat in systeem/src/regels-sjabloon.js. Velden die de site niet kent
  // (leveringsmodel, soms bestuurslaag) komen uit `keuzes`, nooit uit een stille gok. BBN, waarde en looptijd kent de site niet.
  function invoerVoor(state, comp, keuzes) {
    keuzes = keuzes || {};
    var a = aankoopVan(state);
    var niv = niveauVan(comp);
    var soorten = lijstVan(comp && comp.soorten).slice();
    var tender = kentTender(a.tender) ? a.tender : '';
    var f = {
      omschrijving: [tender ? 'Soort inkoop: ' + tenderLabel(tender) + '.' : '',
        soorten.length ? 'Soorten gegevens in dit contract: ' + soorten.map(soortLabel).join(', ').toLowerCase() + '.' : ''].filter(Boolean).join(' '),
      tendersoort: tender,
      persoonsgegevens: soorten.indexOf('persoonsgegevens') >= 0 || soorten.indexOf('bijzonder') >= 0,
      gegevenssoorten: soorten
    };
    var lm = keuzes.leveringsmodel || leveringsmodelVoor(state).waarde;
    if (lm) { f.leveringsmodel = lm; }
    var bl = keuzes.bestuurslaag || bestuurslaagVoor(state).waarde;
    if (bl) { f.bestuurslaag = bl; }
    if (KRITIKALITEIT.indexOf(a.kritikaliteit) >= 0) { f.kritikaliteit = a.kritikaliteit; }
    return {
      naam: String(a.naam || '').trim() || (tender ? tenderLabel(tender) : 'Uitbesteding'),
      organisatie: String(a.organisatie || '').trim(),
      seal: niv,
      sealHerkomst: 'Indeling van Contractsjablonen op maat, uit de gegevens die de gebruiker aanleverde en de kritikaliteit van het proces.',
      func: f
    };
  }

  /* ---- de aanvraag voor POST /api/meetbaar (KOPPELING-SITE.md §1) ---- */
  var FUNC_SOORTEN = ['openbaar', 'wettelijk', 'persoonsgegevens', 'bijzonder', 'staatsgeheim']; // func.gegevenssoorten
  // De toetsvragen letterlijk uit data/toets.yaml van GovTechNL / Gemeente Amsterdam (CC BY 4.0); een test vergelijkt ze.
  var TOETSVRAGEN = [
    { id: 'B3', tekst: 'Hoe lang kan informatie ontbreken voordat dienstverlening aan inwoners, bedrijven of ketenpartners hapert? Hoe snel moet herstel plaatsvinden?',
      antwoorden: ['max-4-werkuren', '8-werkuren', '16-werkuren', '40-werkuren', 'meer-dan-40-werkuren'] },
    { id: 'B7', tekst: 'Hoeveel tijd mag herstel kosten voordat dienstverlening hapert of herstelkosten hoog worden? Hoeveel dataverlies is aanvaardbaar?',
      antwoorden: ['minder-dan-4-uur', 'tot-8-uur', '8-tot-24-uur', 'meer-dan-24-uur', 'meer-dan-een-week'] }
  ];

  // De soorten gegevens van de aangeleverde kolommen. Bij "Ik weet het niveau al" zijn er geen gegevens aangeleverd
  // (wat er nog in state.kolommen staat, hoort bij een eerdere keuze).
  function soortenVan(state) {
    if (!state || state.ingang === 'zelf') { return []; }
    var delen = [], uit = [];
    try { delen = lijstVan(CS.sjabloon.compartimenten(state)); } catch (e) { delen = []; }
    delen.forEach(function (c) {
      lijstVan(c.kolommen).forEach(function (e) {
        var s = e && e.kolom && e.kolom.soort;
        if (FUNC_SOORTEN.indexOf(s) >= 0 && uit.indexOf(s) < 0) { uit.push(s); }
      });
    });
    return uit;
  }
  function heeftPersoonsgegevens(soorten) {
    return lijstVan(soorten).indexOf('persoonsgegevens') >= 0 || lijstVan(soorten).indexOf('bijzonder') >= 0;
  }
  // Weet de site uit de aangeleverde gegevens al dat er persoonsgegevens zijn? Zo niet, dan vraagt het paneel het.
  function persoonsgegevensBekend(state) { return heeftPersoonsgegevens(soortenVan(state)); }
  // Wat de gebruiker nog moet kiezen. Scope en omvang heeft de site al gevraagd.
  function nogTeKiezen(state, keuzes) {
    keuzes = keuzes || {};
    var uit = [];
    if (!(keuzes.bestuurslaag || bestuurslaagVoor(state).waarde)) { uit.push('bestuurslaag'); }
    if (!keuzes.leveringsmodel) { uit.push('leveringsmodel'); }
    if (!persoonsgegevensBekend(state) && keuzes.persoonsgegevens !== 'ja' && keuzes.persoonsgegevens !== 'nee') { uit.push('persoonsgegevens'); }
    return uit;
  }
  function herkomstNiveau(state) {
    var z = (state && state.zelf) || {};
    var profiel = /^profiel/.test(z.niveau || '') ? ' (profiel ' + z.niveau.slice(-1) + ')' : '';
    if (state.ingang === 'zelf') { return 'Door de gebruiker zelf gekozen bij "Ik weet het niveau of profiel al"' + profiel + '.'; }
    if (z.voorstel && z.niveau === z.voorstel) { return 'Voorstel uit de aangeleverde gegevens (het hoogste niveau), door de gebruiker bevestigd.'; }
    var t = 'Door de gebruiker gekozen' + (z.voorstel ? '; het voorstel uit de gegevens was ' + z.voorstel.toUpperCase().replace('SEAL', 'SEAL-') : '') + '.';
    return (z.onderbouwing ? t + ' Onderbouwing: ' + z.onderbouwing : t).slice(0, 1000);
  }
  // De body voor POST /api/meetbaar uit de selectie die het resultaatscherm al toont. Zuiver: geen DOM, geen netwerk.
  // `r` is de uitkomst van CS.selectie met het niveau erbij, `datasoorten` zijn die waarmee de site selecteerde.
  function aanvraagVoor(state, r, datasoorten, keuzes) {
    keuzes = keuzes || {};
    var z = (state && state.zelf) || {};
    var soorten = soortenVan(state);
    if (!heeftPersoonsgegevens(soorten) && keuzes.persoonsgegevens === 'ja') { soorten.push('persoonsgegevens'); }
    var inv = invoerVoor(state, { niveau: SEAL[r.niveau], soorten: soorten }, keuzes);
    var bekend = CS.selectie.scopes();
    var bron = lijstVan(z.scopes).length ? z.scopes : [z.scope];
    // Gegevensroute: dezelfde scope als de selectie van het scherm. Die kan ook uit de korte vragen komen ("Wat koopt u in?",
    // zie CS.niveau.selectieInvoer); alleen state.zelf lezen gaf dan een lege scope in het dossier.
    if (state && state.ingang !== 'zelf' && CS.niveau && typeof CS.niveau.selectieInvoer === 'function') {
      try { bron = lijstVan(CS.niveau.selectieInvoer(state, r.niveau).scope); } catch (e) { /* defensief: dan de scope uit state.zelf */ }
    }
    var scopes = bron.filter(function (s) { return !!bekend[s]; });
    var casus = {
      naam: inv.naam,
      organisatie: inv.organisatie,
      bestuurslaag: inv.func.bestuurslaag,
      func: inv.func,
      selectie: {
        niveau: r.niveau,
        niveauHerkomst: herkomstNiveau(state),
        tendersoort: inv.func.tendersoort || null,
        scope: {
          omvang: scopes,
          schaal: r.applicaties ? { applicaties: r.applicaties } : {},
          veldgroepen: [],
          datasoorten: lijstVan(datasoorten).slice(),
          voorwaarden: {}
        }
      }
    };
    var antwoorden = {};
    TOETSVRAGEN.forEach(function (v) { if (keuzes[v.id]) { antwoorden[v.id] = keuzes[v.id]; } });
    if (Object.keys(antwoorden).length) { casus.toets = { beschikbaarheid: antwoorden, herkomst: 'inkoper' }; }
    return { casus: casus, gekozen: r.gekozen.map(function (e) { return e.id; }), afvallers: r.afvallers };
  }
  // Korte vingerafdruk van een aanvraag, om te zien of de keuzes na het maken zijn veranderd.
  function afdruk(body) {
    var t = JSON.stringify(body), h = 5381;
    for (var i = 0; i < t.length; i++) { h = ((h << 5) + h + t.charCodeAt(i)) | 0; }
    return t.length + ':' + (h >>> 0).toString(36);
  }

  /* ======================= Deel 2: het paneel ======================= */

  var P = {};              // paneelstaat per systeem en niveau (sleutel van de kaart)
  var KAARTEN = [];        // hoogstens één: { r, datasoorten, sleutel }, gezet door sectie()
  var HUIDIG = null;       // laatste state van de site
  var API = { fase: 'onbekend', basis: '', status: null }; // fase: onbekend | zoeken | ok | geen
  var NAAM = '';

  function opslag() {
    try { return JSON.parse(root.localStorage.getItem(OPSLAGSLEUTEL)) || {}; } catch (e) { return {}; }
  }
  function schrijfOpslag(o) {
    try { root.localStorage.setItem(OPSLAGSLEUTEL, JSON.stringify(o)); } catch (e) { /* localStorage kan geblokkeerd zijn */ }
  }
  function sleutelVan(state, niveau) {
    var a = aankoopVan(state);
    return [a.naam || '', a.organisatie || '', a.tender || '', state.ingang === 'zelf' ? 'zelf' : 'gegevens', SEAL[niveau]].join('|');
  }
  function bewaard(sleutel) { var o = opslag(); return (o.meetbaar && o.meetbaar[sleutel]) || null; }
  function bewaar(sleutel, wat) { var o = opslag(); o.meetbaar = o.meetbaar || {}; o.meetbaar[sleutel] = wat; schrijfOpslag(o); }
  function wis(sleutel) { var o = opslag(); if (o.meetbaar) { delete o.meetbaar[sleutel]; schrijfOpslag(o); } }

  function naam() {
    if (NAAM) { return NAAM; }
    var o = opslag();
    return o.naam || (HUIDIG && HUIDIG.aftekenaar && HUIDIG.aftekenaar.naam) || '';
  }

  function paneel(i) {
    var s = KAARTEN[i] ? KAARTEN[i].sleutel : String(i);
    if (!P[s]) { P[s] = { fase: 'rust', uit: null, fout: '', keuzes: {}, open: {}, form: null, itemFout: {}, bezigItem: '', bevestig: false, focus: '', metisBezig: false, metisFout: '', afdruk: '' }; }
    return P[s];
  }
  function indexVan(p) {
    for (var i = 0; i < KAARTEN.length; i++) { if (P[KAARTEN[i].sleutel] === p) { return i; } }
    return -1;
  }
  function tekenPaneel(p) { var i = indexVan(p); if (i >= 0) { teken(i); } }

  /* ---- verbinding ---- */
  function haal(url, opties, ms) {
    if (typeof root.fetch !== 'function') { return Promise.reject(new Error('Deze browser kan geen verbinding maken.')); }
    var ac = typeof root.AbortController === 'function' ? new root.AbortController() : null;
    var timer = null;
    if (ac && ms) { opties.signal = ac.signal; timer = root.setTimeout(function () { ac.abort(); }, ms); }
    return root.fetch(url, opties).then(function (r) { if (timer) { root.clearTimeout(timer); } return r; }, function (e) { if (timer) { root.clearTimeout(timer); } throw e; });
  }
  function vraag(methode, pad, body) {
    var opties = { method: methode, headers: {} };
    if (body !== undefined) { opties.headers['content-type'] = 'application/json'; opties.body = JSON.stringify(body); }
    return haal(API.basis + pad, opties).then(function (r) {
      return r.text().then(function (t) {
        var d = null;
        try { d = t ? JSON.parse(t) : null; } catch (e) { d = null; }
        if (!r.ok || !d) {
          var err = new Error((d && d.fout) || 'Ons systeem gaf een fout (' + r.status + ').');
          err.status = r.status; err.code = d && d.code;
          throw err;
        }
        return d;
      });
    }, function () { throw new Error('Geen verbinding met Ons systeem.'); });
  }
  function foutTekst(e) {
    if (e && e.code === 'geen_provider') { return 'Het taalmodel is niet beschikbaar. ' + e.message; }
    if (e && (e.code === 'onbekend_pad' || (e.status === 404 && !e.code))) { return 'Deze server van Ons systeem kent "meetbaar maken" nog niet.'; }
    return (e && e.message) || 'Dit is niet gelukt.';
  }
  function proefBasis(basis) {
    return haal(basis + '/api/status', {}, 6000).then(function (r) {
      if (!r.ok) { throw new Error('status'); }
      return r.json();
    }).then(function (s) {
      if (!s || typeof s !== 'object' || !s.versie) { throw new Error('status'); }
      return s;
    });
  }
  // Zelfde server als de pagina als die antwoordt, anders de gehoste versie.
  function zoekApi() {
    if (API.fase === 'zoeken') { return API.belofte; }
    API.fase = 'zoeken';
    var http = root.location && /^https?:$/.test(root.location.protocol);
    var eerste = http ? proefBasis('') : Promise.reject(new Error('geen server'));
    API.belofte = eerste.then(function (s) { return { basis: '', status: s }; }, function () {
      return proefBasis(GEHOSTE_BASIS).then(function (s) { return { basis: GEHOSTE_BASIS, status: s }; });
    }).then(function (r) {
      API.fase = 'ok'; API.basis = r.basis; API.status = r.status; return r;
    }, function () {
      API.fase = 'geen'; API.basis = ''; API.status = null; return null;
    });
    return API.belofte;
  }

  /* ---- hulpjes voor tekst ---- */
  function getal(n, d) {
    if (n == null || !isFinite(Number(n))) { return 'onbekend'; }
    try { return Number(n).toLocaleString('nl-NL', { maximumFractionDigits: d == null ? 0 : d }); } catch (e) { return String(Math.round(Number(n) * 100) / 100); }
  }
  function procent(kans) { return getal(Number(kans) * 100) + '%'; }
  function meervoud(n, een, meer) { return n + ' ' + (n === 1 ? een : meer); }
  function enc(x) { return encodeURIComponent(x); }
  // Uniek per kaart: dezelfde voorstellen kunnen in meer onderdelen op één scherm staan.
  function domId(nr, x) { return 'os-d-' + nr + '-' + String(x).replace(/[^A-Za-z0-9_-]/g, '_'); }
  function chip(t) { return '<span class="label label--neutraal">' + esc(t) + '</span>'; }
  function niveauKop(id) {
    var n = lijstVan(CS.regels && CS.regels.niveaus).filter(function (x) { return x.id === id; })[0] || {};
    return '<span class="label label--' + esc(id) + '">' + esc(n.label || String(id).toUpperCase().replace('SEAL', 'SEAL-')) + '</span> ' + esc(n.naam || '');
  }
  // Uitklapblok dat zijn stand onthoudt, ook als de kaart opnieuw getekend wordt.
  function uitklap(p, sleutel, kop, inhoud, standaardOpen, klasse) {
    var open = p.open[sleutel] == null ? !!standaardOpen : p.open[sleutel];
    return '<details class="' + (klasse || 'uitklap') + '" data-os-d="' + esc(sleutel) + '"' + (open ? ' open' : '') + '><summary id="' + esc(domId(p.nr, sleutel)) + '">' + kop + '</summary>' +
      '<div class="os-inhoud">' + inhoud + '</div></details>';
  }
  function bronRegel(b) {
    b = b || {};
    var link = /^https?:\/\//i.test(String(b.url || '')) ? ' <a href="' + esc(b.url) + '" target="_blank" rel="noopener">Open de bron</a>' : '';
    return esc(b.titel || b.bronId || 'Bron') + (b.plaats ? ', ' + esc(b.plaats) : '') + link;
  }
  function citaatHtml(k) {
    return k.citaat ? '<blockquote class="os-citaat"><p>' + esc(k.citaat) + '</p><footer>' + bronRegel(k.bron) + '</footer></blockquote>' : '';
  }

  /* ---- paneel: de vragen vooraf ---- */
  var KEUZE_NAMEN = { bestuurslaag: 'de bestuurslaag', leveringsmodel: 'het leveringsmodel', persoonsgegevens: 'of er persoonsgegevens zijn' };

  function veldHtml(i, k, label, opties, waarde, uitleg) {
    var id = 'os-' + k + '-' + i;
    return '<div class="veld"><label for="' + id + '">' + esc(label) + '</label><select class="keuze" id="' + id + '" data-os-keuze="' + esc(k) + '">' +
      opties.map(function (o) { return '<option value="' + esc(o[0]) + '"' + ((waarde || '') === o[0] ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') +
      '</select>' + (uitleg ? '<p class="toelichting">' + esc(uitleg) + '</p>' : '') + '</div>';
  }
  function vragenHtml(i, p) {
    var k = p.keuzes, lm = leveringsmodelVoor(HUIDIG), h = '';
    var kies = [['', 'Kies']];
    if (!bestuurslaagVoor(HUIDIG).waarde) {
      h += veldHtml(i, 'bestuurslaag', 'Bestuurslaag', kies.concat(BESTUURSLAGEN.map(function (b) { return [b.id, b.label]; })), k.bestuurslaag,
        'De site kent de bestuurslaag van uw organisatie niet.');
    }
    h += veldHtml(i, 'leveringsmodel', 'Leveringsmodel', kies.concat(LEVERINGSMODELLEN.map(function (m) { return [m.id, m.label]; })), k.leveringsmodel,
      lm.waarde ? 'Uw soort inkoop (' + tenderLabel(aankoopVan(HUIDIG).tender) + ') wijst op ' + labelVan(LEVERINGSMODELLEN, lm.waarde).split(':')[0] + '. U kiest zelf.' : 'Ons systeem kiest dit niet zelf.');
    if (persoonsgegevensBekend(HUIDIG)) {
      h += '<p><strong>Persoonsgegevens:</strong> ja, dat volgt uit de gegevens die u aanleverde.</p>';
    } else {
      h += veldHtml(i, 'persoonsgegevens', 'Verwerkt de leverancier persoonsgegevens?', kies.concat([['ja', 'Ja'], ['nee', 'Nee']]), k.persoonsgegevens,
        (HUIDIG.ingang === 'zelf' ? 'U leverde geen gegevens aan, dus de site weet dit niet.' : 'Uit de aangeleverde gegevens blijkt het niet.') + ' Denk ook aan accounts van medewerkers. De wettelijke plichten uit de AVG hangen hiervan af.');
    }
    h += '<fieldset class="os-toets"><legend>Twee toetsvragen (niet verplicht)</legend>' + TOETSVRAGEN.map(function (v) {
      return veldHtml(i, v.id, v.id + '. ' + v.tekst, [['', 'Weet ik niet']].concat(v.antwoorden.map(function (a) { return [a, a]; })), k[v.id]);
    }).join('') + '<p class="toelichting">Vragen en antwoordkeuzes: toets.yaml van GovTechNL / Gemeente Amsterdam, CC BY 4.0. Bij "weet ik niet" sturen wij geen antwoord mee.</p></fieldset>';
    return h;
  }
  function rustHtml(i, p, kaart) {
    var mis = nogTeKiezen(HUIDIG, p.keuzes);
    var h = vragenHtml(i, p);
    // De selectie van het scherm blijft zoals ze is. Rekende zij niet met persoonsgegevens, dan zeggen wij dat.
    if (p.keuzes.persoonsgegevens === 'ja' && !persoonsgegevensBekend(HUIDIG) && !heeftPersoonsgegevens(kaart.datasoorten)) {
      h += '<div class="melding melding--waarschuwing os-pg"><p><strong>Let op:</strong> de eisen hierboven zijn gekozen zonder persoonsgegevens. ' +
        'Clausules die alleen daarbij horen, zoals de verwerkersrelatie, zitten er niet in en komen ook niet in dit resultaat. ' +
        (HUIDIG.ingang === 'zelf' ? 'Wilt u ze wel, kies dan bij de uitbesteding "Ik lever gegevens aan".' : 'Voeg de gegevens toe bij het aanleveren, dan telt de selectie ze mee.') + '</p></div>';
    }
    h += '<p><button type="button" class="knop knop--primair" id="os-start-' + i + '" data-os="start"' + (mis.length ? ' disabled aria-disabled="true"' : '') + '>Maak de eisen meetbaar</button></p>';
    if (mis.length) { h += '<p class="toelichting os-hint">Kies eerst ' + esc(mis.map(function (m) { return KEUZE_NAMEN[m]; }).join(', ')) + '.</p>'; }
    return h;
  }
  function wachtHtml() {
    return '<div class="os-voortgang" role="status" aria-live="polite"><p><strong>Bezig met meetbaar maken.</strong></p>' +
      '<ol class="lijst"><li><strong>Chatfase:</strong> het taalmodel zoekt per grootheid een waarde met een citaat. De code controleert of het citaat echt in de bron staat.</li>' +
      '<li><strong>Metis-fase:</strong> Metis schat per waarde of die bij de open plek past.</li></ol>' +
      '<p><progress aria-label="Bezig"></progress></p>' +
      '<p class="toelichting">Beide fasen horen bij één aanvraag, daarom ziet u niet welke nu loopt. Daarna controleert Metis de clausules; die voortgang ziet u wel. Dit kan een minuut duren.</p></div>';
  }

  /* ---- paneel: het resultaat ---- */
  function isMock(uit) {
    return !!uit.mock || lijstVan(uit.voorstellen).some(function (v) { return v.signalen && v.signalen.bron === 'mock'; });
  }
  function rondeRegel(wat, r) {
    if (!r) { return '<li>' + esc(wat + ': nog niet gedraaid.') + '</li>'; }
    return '<li>' + esc(wat + ': ' + getal(r.aanroepen) + ' aanroepen, ' + getal(r.invoerTokens) + ' invoertokens' +
      (r.uitvoerTokens != null ? ', ' + getal(r.uitvoerTokens) + ' uitvoertokens' : '') + ', ' + getal(r.energieWh, 2) + ' Wh.') + '</li>';
  }
  function tellingenHtml(uit) {
    var t = uit.telling || {};
    return '<h4 class="os-kop4">Overzicht</h4><ul class="lijst os-tellers">' +
      '<li>' + esc(meervoud(t.clausules, 'clausule', 'clausules') + ' met samen ' + meervoud(t.openPlekken, 'open plek', 'open plekken') + ': ' + t.ingevuld + ' ingevuld, ' + t.voorgesteld + ' voorgesteld, ' + t.open + ' nog open.') + '</li>' +
      rondeRegel('Chat (taalmodel)', uit.ai) + rondeRegel('Metis over de waarden', uit.metis) +
      rondeRegel('Metis over de clausules', uit.metisClausules) + rondeRegel('Metis over de afvallers', uit.metisAfvallers) + '</ul>';
  }
  function toetsHtml(uit) {
    var l = lijstVan(uit.toetsantwoorden);
    if (!l.length) { return ''; }
    return '<h4 class="os-kop4">Uw toetsantwoorden</h4><ul class="lijst">' + l.map(function (x) {
      return '<li><strong>' + esc(x.vraag) + '</strong>: ' + esc(x.vraagtekst) + '<br>Antwoord: ' + esc(x.antwoord) + '. Waarde: ' +
        (x.waarde != null ? '<strong>' + esc(x.waarde) + '</strong>' : '<strong>open band</strong>, u noemt zelf een grens') +
        '<br><span class="toelichting">Herkomst: ' + esc(x.herkomst) + '. Bron van de vraag: GovTechNL / Gemeente Amsterdam, CC BY 4.0.</span></li>';
    }).join('') + '</ul>';
  }
  // De kans volgens Metis van één kandidaat. Een ontbrekende kans is nooit 0%.
  function kansTekst(k, signalen) {
    var m = k.metis;
    if (!m || m.kans == null) {
      if (signalen && signalen.bron === 'niet-gedraaid') { return 'Metis niet gedraaid: ' + (signalen.reden || 'geen reden opgegeven'); }
      return 'Geen Metis-kans beschikbaar.';
    }
    var rondes = lijstVan(m.kansen);
    return 'Kans volgens Metis: ' + procent(m.kans) + (m.spreiding == null ? ' (één ronde)' : ' (rondes: ' + rondes.map(procent).join(' en ') + ', spreiding ' + getal(m.spreiding * 100) + ' procentpunt)');
  }
  function kandidaatHtml(k, signalen) {
    var h = '<p class="os-waarde">' + (k.waarde != null ? '<strong>' + esc(k.waarde) + '</strong>' : '<strong>Geen waarde: u vult zelf in</strong>') + '</p>';
    h += citaatHtml(k);
    if (k.controles && k.controles.waardeInCitaat === false) { h += '<p class="os-let">Let op: de waarde staat niet in het citaat. Controleer dit zelf.</p>'; }
    h += '<ul class="lijst os-maten">';
    if (k.zekerheidRegel) { h += '<li>' + esc('Zekerheid volgens regel: ' + k.zekerheid + '% (' + k.zekerheidRegel + ')') + (k.label ? ' ' + chip(k.label) : '') + '</li>'; }
    return h + '<li>' + esc(kansTekst(k, signalen)) + '</li></ul>';
  }
  function vlaggenHtml(vlaggen, extra) {
    if (!lijstVan(vlaggen).length) { return ''; }
    return '<ul class="os-vlaggen">' + vlaggen.map(function (x) {
      return '<li><strong>' + esc('Vlag ' + x.code) + '</strong>' + (typeof x.kans === 'number' ? ' (' + procent(x.kans) + ')' : '') + ': ' + esc(x.uitleg || '') + (extra ? extra(x) : '') + '</li>';
    }).join('') + '</ul>';
  }
  var OORDEEL_TEKST = { open: 'nog niet beoordeeld', akkoord: 'akkoord', 'andere-waarde': 'andere waarde', afgewezen: 'afgewezen' };

  function formHtml(p, v) {
    var f = p.form;
    if (!f || f.vid !== v.id) { return ''; }
    var h = '<div class="os-form">';
    if (f.soort === 'andere-waarde') {
      h += '<div class="veld"><label for="os-waarde-' + p.nr + '">Uw waarde' + (v.eenheid ? ' (eenheid: ' + esc(v.eenheid) + ')' : '') + '</label>' +
        '<input type="text" id="os-waarde-' + p.nr + '" class="invoer" maxlength="200" data-os-form="waarde" value="' + esc(f.waarde || '') + '"></div>';
    }
    h += '<div class="veld"><label for="os-reden-' + p.nr + '">' + (f.soort === 'afgewezen' ? 'Waarom wijst u dit af?' : 'Waarom deze waarde?') + '</label>' +
      '<textarea id="os-reden-' + p.nr + '" class="invoer" rows="3" maxlength="2000" data-os-form="reden">' + esc(f.reden || '') + '</textarea></div>';
    return h + '<div class="knoppenrij os-knoppen"><button type="button" class="knop knop--primair knop--klein" data-os="form-opslaan">Opslaan</button>' +
      '<button type="button" class="knop knop--secundair knop--klein" data-os="form-annuleer">Annuleren</button></div></div>';
  }
  function voorstelHtml(p, uit, v, nr) {
    var b = v.beoordeling || {}, status = b.status || 'open', sig = v.signalen || {};
    var alts = lijstVan(v.alternatieven);
    var kop = '<span class="os-eis__titel">' + nr + '. ' + esc(v.naam) + '</span> ' +
      chip(status === 'open' ? (v.waarde != null ? 'voorstel: ' + v.waarde : 'u vult in') : OORDEEL_TEKST[status] + (b.waarde != null ? ': ' + b.waarde : '')) +
      (lijstVan(sig.vlaggen).length ? ' <span class="label label--uitzoeken">Metis vraagt aandacht</span>' : '');
    var h = kandidaatHtml(v, sig);
    h += vlaggenHtml(sig.vlaggen, function (x) {
      var a = x.code === 'alternatief-past-beter' ? alts[x.alternatief] : null;
      return a ? esc(' Zie alternatief ' + (x.alternatief + 1) + ' hieronder.') : '';
    });
    if (v.status !== 'voorgesteld') { h += '<p class="toelichting">' + esc('Status: ' + v.status + '.') + '</p>'; }
    if (v.toelichting) { h += '<p class="toelichting">' + esc(v.toelichting) + '</p>'; }
    if (v.afgewezen) { h += '<p class="toelichting">' + esc('Afgewezen door de controle: ' + v.afgewezen.reden) + '</p>'; }
    if (status !== 'open') {
      h += '<div class="melding melding--' + (status === 'afgewezen' ? 'waarschuwing' : 'succes') + '"><p>' +
        esc('Uw oordeel: ' + OORDEEL_TEKST[status] + (b.waarde != null ? ' "' + b.waarde + '"' : '') + (b.label ? ' (' + b.label + ')' : '') + '. Door ' + (b.door || 'onbekend') + '.' + (b.reden ? ' Reden: ' + b.reden : '')) + '</p></div>';
    }
    var bezig = p.bezigItem === v.id;
    if (p.itemFout[v.id]) { h += '<div class="melding melding--fout" role="alert"><p>' + esc(p.itemFout[v.id]) + '</p></div>'; }
    if (bezig) {
      h += '<p class="os-bezig" role="status">Bezig met opslaan.</p>';
    } else if (p.form && p.form.vid === v.id) {
      h += formHtml(p, v);
    } else {
      var kan = v.waarde != null && v.controles && v.controles.citaatInBron === true;
      h += '<div class="knoppenrij os-knoppen">' +
        '<button type="button" class="knop knop--secundair knop--klein" data-os="akkoord"' + (kan ? '' : ' disabled aria-disabled="true"') + (status === 'akkoord' ? ' aria-pressed="true"' : '') + '>Akkoord</button>' +
        '<button type="button" class="knop knop--secundair knop--klein" data-os="andere-waarde">Andere waarde</button>' +
        '<button type="button" class="knop knop--secundair knop--klein" data-os="afgewezen">Afwijzen</button></div>';
    }
    if (alts.length) {
      h += '<p class="os-eis__label">' + esc('Alternatieven (' + alts.length + ')') + '</p>' + alts.map(function (a, n) {
        return '<div class="os-alt"><p class="toelichting">Alternatief ' + (n + 1) + '</p>' + kandidaatHtml(a, sig) +
          (a.toelichting ? '<p class="toelichting">' + esc(a.toelichting) + '</p>' : '') +
          '<p><button type="button" class="knop knop--secundair knop--klein" data-os="alternatief" data-os-alt="' + n + '"' + (bezig ? ' disabled' : '') + '>Kies dit alternatief</button></p></div>';
      }).join('');
    }
    var weg = lijstVan(v.afgewezenKandidaten);
    if (weg.length) {
      h += '<p class="os-eis__label">Afgevallen kandidaten</p><ul class="lijst">' + weg.map(function (x) { return '<li>' + esc((x.waarde || 'geen waarde') + ': ' + x.reden) + '</li>'; }).join('') + '</ul>';
    }
    var gebruikt = lijstVan(v.gebruiktIn).map(function (g) {
      return lijstVan(uit.clausules).filter(function (c) { return c.id === g.clausuleId; })[0];
    }).filter(function (c, n, l) { return c && l.indexOf(c) === n; });
    if (gebruikt.length) {
      h += uitklap(p, 'gebruikt:' + v.id, esc('Gebruikt in ' + meervoud(gebruikt.length, 'clausule', 'clausules')), '<ul class="lijst">' + gebruikt.map(function (c) {
        return '<li><strong>' + esc(c.titel) + '</strong><br><span class="toelichting">' + esc([c.soortRegel, lijstVan(c.sov).join(', '), c.vorm, c.moment ? 'moment: ' + c.moment : '', c.bewijs ? 'bewijs: ' + c.bewijs : ''].filter(Boolean).join(' · ')) + '</span></li>';
      }).join('') + '</ul>');
    }
    if (v.volgordeRegel && alts.length) { h += '<p class="toelichting">' + esc(v.volgordeRegel) + '</p>'; }
    return '<details class="os-eis os-eis--' + esc(status) + '" data-os-d="' + esc(v.id) + '" data-os-vid="' + esc(v.id) + '"' + (p.open[v.id] ? ' open' : '') + '>' +
      '<summary id="' + esc(domId(p.nr, v.id)) + '">' + kop + '</summary><div class="os-eis__inhoud">' + h + '</div></details>';
  }
  function voorstellenHtml(p, uit) {
    var alle = lijstVan(uit.voorstellen), volgorde = uit.beoordelingsvolgorde || {};
    var perId = {};
    alle.forEach(function (v) { perId[v.id] = v; });
    var lijst = lijstVan(volgorde.ids).map(function (id) { return perId[id]; }).filter(Boolean);
    alle.forEach(function (v) { if (lijst.indexOf(v) < 0) { lijst.push(v); } });
    var open = alle.filter(function (v) { return !v.beoordeling || v.beoordeling.status === 'open'; }).length;
    return '<h4 class="os-kop4">' + esc('Voorstellen (' + lijst.length + ', ' + open + ' nog te beoordelen)') + '</h4>' +
      (volgorde.regel ? '<p class="toelichting">Volgorde: ' + esc(volgorde.regel) + '</p>' : '') +
      '<div class="os-lijst">' + lijst.map(function (v, n) { return voorstelHtml(p, uit, v, n + 1); }).join('') + '</div>';
  }
  function openPlekkenHtml(p, uit) {
    var l = [];
    lijstVan(uit.clausules).forEach(function (c) {
      lijstVan(c.openPlekken).forEach(function (o) { if (!o.voorstelId) { l.push({ c: c, o: o }); } });
    });
    if (!l.length) { return ''; }
    return uitklap(p, 'plekken', esc('Open plekken zonder voorstel van het model (' + l.length + ')'), '<ul class="lijst">' + l.map(function (x) {
      return '<li><strong>' + esc(x.c.titel) + '</strong> (' + esc(x.o.label) + '): ' +
        (x.o.waarde != null ? esc(x.o.waarde) + ' <span class="toelichting">(' + esc(x.o.herkomst || 'ingevuld') + ')</span>' : esc(x.o.reden || 'nog open') + ' <span class="toelichting">(in te vullen door ' + esc(x.o.wie) + ')</span>') + '</li>';
    }).join('') + '</ul>');
  }
  function dekkingHtml(p, uit) {
    var niet = lijstVan(uit.dekking).filter(function (d) { return d.status !== 'gedekt'; });
    var vaag = lijstVan(uit.vaag);
    return uitklap(p, 'dekking', esc('Wettelijke plichten die niet gedekt zijn (' + niet.length + ')'), niet.length ? '<ul class="lijst">' + niet.map(function (d) {
      return '<li><strong>' + esc(d.titel) + '</strong>: ' + esc(d.toelichting || d.regel || '') + (d.bron ? '<br><span class="toelichting">' + bronRegel(d.bron) + '</span>' : '') + '</li>';
    }).join('') + '</ul>' : '<p>Alle plichten die wij controleren zijn gedekt.</p>', niet.length > 0) +
      uitklap(p, 'vaag', esc('Vage termen (' + vaag.length + ')'), vaag.length ? '<ul class="lijst">' + vaag.map(function (x) {
        var c = lijstVan(uit.clausules).filter(function (y) { return y.id === x.clausuleId; })[0];
        return '<li><strong>' + esc(x.term) + '</strong> in ' + esc(c ? c.titel : x.clausuleId) + ': ' + esc(x.melding) + (x.context ? '<br><span class="toelichting">' + esc(x.context) + '</span>' : '') + '</li>';
      }).join('') + '</ul>' : '<p>Geen vage termen gevonden.</p>');
  }
  function metisHtml(p, uit) {
    var v = uit.metisVoortgang;
    var h = '<h4 class="os-kop4">Metis over de clausules en de afvallers</h4>';
    var klaar = !!(v && v.klaar);
    if (p.metisBezig) {
      h += '<div class="os-voortgang" role="status" aria-live="polite"><p>Metis controleert' + (v ? ': ' + v.gedaan + ' van ' + v.totaal + ' gedaan.' : ' de eerste clausules.') + '</p>' +
        '<p><progress aria-label="Voortgang van Metis"' + (v ? ' max="' + Number(v.totaal) + '" value="' + Number(v.gedaan) + '"' : '') + '></progress></p></div>';
    } else if (!klaar) {
      h += '<div class="melding melding--' + (p.metisFout ? 'fout' : 'info') + '"' + (p.metisFout ? ' role="alert"' : '') + '><p>' + esc(p.metisFout || 'Metis heeft nog niet alles gecontroleerd' + (v ? ' (' + v.gedaan + ' van ' + v.totaal + ')' : '') + '.') + '</p>' +
        '<p><button type="button" class="knop knop--secundair knop--klein" data-os="metis">Ga verder met de Metis-controle</button></p></div>';
    } else {
      h += '<p>Klaar: ' + esc(v.gedaan + ' van ' + v.totaal) + ' gecontroleerd.</p>';
    }
    var cl = lijstVan(uit.clausules);
    var gevlagd = cl.filter(function (c) { return c.signalen && lijstVan(c.signalen.vlaggen).length; });
    var nietGedraaid = cl.filter(function (c) { return c.signalen && c.signalen.bron === 'niet-gedraaid'; });
    var wacht = cl.filter(function (c) { return !c.signalen; }).length;
    h += uitklap(p, 'gevlagd', esc('Gevlagde gekozen clausules (' + gevlagd.length + ')'),
      (wacht ? '<p class="toelichting">' + esc(meervoud(wacht, 'clausule is', 'clausules zijn') + ' nog niet gecontroleerd.') + '</p>' : '') +
      (nietGedraaid.length ? '<p class="toelichting">' + esc('Metis niet gedraaid bij ' + meervoud(nietGedraaid.length, 'clausule', 'clausules') + ': ' + (nietGedraaid[0].signalen.reden || '')) + '</p>' : '') +
      (gevlagd.length ? '<ul class="lijst">' + gevlagd.map(function (c) { return '<li><strong>' + esc(c.titel) + '</strong>' + vlaggenHtml(c.signalen.vlaggen) + '</li>'; }).join('') + '</ul>' :
        '<p class="toelichting">Nog geen vlaggen. Dat is geen goedkeuring.</p>'));
    var af = lijstVan(uit.selectie && uit.selectie.afvallers);
    var gemist = af.filter(function (a) { return a.signalen && lijstVan(a.signalen.vlaggen).some(function (x) { return x.code === 'mogelijk-gemist'; }); });
    var nietGevraagd = af.filter(function (a) { return a.signalen && a.signalen.bron === 'niet-gedraaid'; }).length;
    h += uitklap(p, 'gemist', esc('Afvallers met "mogelijk gemist" (' + gemist.length + ')'),
      '<p class="toelichting">De selectieregel blijft beslissen. De vlag zegt: bespreek het.' + (nietGevraagd ? ' ' + esc('Bij ' + meervoud(nietGevraagd, 'afvaller', 'afvallers') + ' is Metis niet gedraaid (onder meer afvallers op niveau). Dat is geen goed- of afkeuring.') : '') + '</p>' +
      (gemist.length ? '<ul class="lijst">' + gemist.map(function (a) {
        return '<li><strong>' + esc(a.titel || a.id) + '</strong><br><span class="toelichting">' + esc('Reden van de regel: ' + a.reden) + '</span>' + vlaggenHtml(a.signalen.vlaggen) + '</li>';
      }).join('') + '</ul>' : '<p class="toelichting">Nog geen afvallers met deze vlag.</p>'), gemist.length > 0);
    var fouten = ((uit.metisClausules && uit.metisClausules.fouten) || 0) + ((uit.metisAfvallers && uit.metisAfvallers.fouten) || 0);
    if (klaar && !p.metisBezig && fouten) {
      h += '<p><button type="button" class="knop knop--link knop--klein" data-os="metis-opnieuw">Metis-controle opnieuw draaien</button></p>';
    }
    return h;
  }
  function pveHtml(uit) {
    var basis = API.basis + '/api/meetbaar/' + enc(uit.id) + '/pve?formaat=';
    function link(f, t) { return '<li><a class="knop knop--link knop--klein" href="' + esc(basis + f) + '" rel="noopener" download>' + esc(t) + '</a></li>'; }
    return '<h4 class="os-kop4">Programma van Eisen</h4>' +
      '<p class="toelichting">Niet-beoordeelde voorstellen staan er als "[voorstel: …, nog niet beoordeeld]" in. Open plekken blijven zichtbaar.</p>' +
      '<ul class="downloads os-downloads">' + link('md', 'Download het PvE (Markdown)') + link('csv', 'Download de conformiteitenlijst (CSV)') + link('json', 'Download het dossier (JSON)') + '</ul>' +
      '<p class="toelichting">JSON: volledig dossier voor de ambtenaar, met Metis-signalen; niet voor inschrijvers.</p>';
  }
  function resultaatHtml(i, p) {
    var uit = p.uit, h = '';
    if (isMock(uit)) { h += '<div class="melding melding--waarschuwing"><p><strong>MOCK.</strong> ' + esc(String(uit.mockUitleg || 'Er draait geen echt model. De waarden en kansen zijn onzin.').replace(/^MOCK:\s*een/, 'Een')) + '</p></div>'; }
    if (p.stale) { h += '<div class="melding melding--waarschuwing"><p>Uw keuzes zijn veranderd sinds dit resultaat. Wat hieronder staat hoort bij de oude keuzes. Kies onderaan "Opnieuw meetbaar maken".</p></div>'; }
    var f = [['chat', uit.ai], ['Metis (waarden)', uit.metis], ['Metis (clausules)', uit.metisClausules], ['Metis (afvallers)', uit.metisAfvallers]]
      .filter(function (x) { return x[1] && x[1].fouten > 0; });
    if (f.length) {
      h += '<div class="melding melding--waarschuwing" role="alert"><p><strong>Een deel van de aanroepen is mislukt:</strong> ' + esc(f.map(function (x) { return x[0] + ' ' + x[1].fouten; }).join(', ')) + '. Het resultaat is dus niet volledig.</p></div>';
    }
    h += '<div class="melding melding--info"><p><strong>Metis signaleert alleen. De ambtenaar beslist.</strong> Een kans of vlag verandert geen waarde, volgorde van bronnen of selectie.</p></div>';
    return h + tellingenHtml(uit) + toetsHtml(uit) + voorstellenHtml(p, uit) + openPlekkenHtml(p, uit) + dekkingHtml(p, uit) + metisHtml(p, uit) + pveHtml(uit);
  }

  /* ---- paneel: één kaart ---- */
  function kaartHtml(i) {
    var kaart = KAARTEN[i];
    if (!kaart) { return ''; }
    var p = paneel(i);
    p.nr = i;
    var h = '<h3 class="os-kaart__titel" id="os-titel-' + i + '" tabindex="-1">' + niveauKop(SEAL[kaart.r.niveau]) + ' <span class="toelichting">voor het hele systeem</span></h3>';
    if (p.fase === 'bezig') { return h + wachtHtml(); }
    if (p.fase === 'laden') { return h + '<p class="os-bezig" role="status">Het bewaarde resultaat wordt opgehaald.</p>'; }
    if (p.fase === 'klaar' && p.uit) {
      h += resultaatHtml(i, p);
      if (p.bevestig) {
        h += '<div class="melding melding--waarschuwing"><p>Opnieuw maken gebruikt het taalmodel opnieuw. U begint dan zonder oordelen. Wilt u dat?</p>' +
          '<div class="knoppenrij os-knoppen"><button type="button" class="knop knop--primair knop--klein" data-os="opnieuw-ja">Ja, opnieuw</button>' +
          '<button type="button" class="knop knop--secundair knop--klein" data-os="opnieuw-nee">Nee</button></div></div>';
      } else {
        h += '<p class="print-verberg"><button type="button" class="knop knop--link knop--klein" data-os="opnieuw">Opnieuw meetbaar maken</button></p>';
      }
      return h;
    }
    if (p.fout) {
      h += '<div class="melding melding--fout" role="alert"><p>' + esc(p.fout) + '</p>' +
        (p.fase === 'laadfout' ? '<p><button type="button" class="knop knop--secundair knop--klein" data-os="laad">Opnieuw ophalen</button></p>' : '') + '</div>';
    }
    return h + rustHtml(i, p, kaart);
  }
  // Teken één kaart opnieuw en houd de focus (en de cursor) op hetzelfde veld.
  function teken(i) {
    var d = root.document;
    var el = d && d.getElementById('os-k-' + i);
    if (!el) { return; }
    var p = paneel(i), actief = d.activeElement, focus = p.focus, cursor = null;
    if (!focus && actief && actief.id && el.contains(actief)) {
      focus = actief.id;
      if (typeof actief.selectionStart === 'number') { cursor = [actief.selectionStart, actief.selectionEnd]; }
    }
    el.innerHTML = kaartHtml(i);
    p.focus = '';
    var f = focus && d.getElementById(focus);
    if (f) {
      try { f.focus({ preventScroll: true }); } catch (e) { f.focus(); }
      if (cursor) { try { f.setSelectionRange(cursor[0], cursor[1]); } catch (e) { /* niet bij elk veld */ } }
    }
  }
  function tekenApi() {
    var d = root.document, el = d && d.getElementById('os-api');
    if (!el) { return; }
    el.innerHTML = apiHtml();
    var alles = d.getElementById('os-kaarten');
    if (alles) { alles.hidden = API.fase !== 'ok'; }
  }
  function apiHtml() {
    if (API.fase === 'zoeken' || API.fase === 'onbekend') { return 'Verbinding met Ons systeem controleren…'; }
    if (API.fase === 'geen') {
      return '<span class="melding melding--info os-geenapi"><span>Ons systeem is nu niet bereikbaar. Dit onderdeel is een extra: uw sjablonen en downloads hierboven werken gewoon. ' +
        'Probeer het later nog eens, of open deze pagina via de server van Ons systeem.</span> ' +
        '<button type="button" class="knop knop--secundair knop--klein" data-os="verbind">Opnieuw proberen</button></span>';
    }
    var ai = (API.status && API.status.ai) || {};
    var t = ai.provider === 'mock' ? 'MOCK: er draait geen echt model.' : ai.beschikbaar ? 'Het taalmodel staat aan.' : 'Het taalmodel is niet beschikbaar, meetbaar maken kan nu niet.';
    return esc('Verbonden met Ons systeem' + (API.basis ? ' (' + API.basis.replace(/^https?:\/\//, '') + ')' : '') + '. ' + t);
  }

  /* ---- paneel: de sectie ---- */
  // Eén blok voor het hele systeem, op de selectie die het resultaatscherm toont.
  function sectie(state, r, datasoorten) {
    KAARTEN = [];
    if (!state || !r || !SEAL[r.niveau] || !lijstVan(r.gekozen).length) { return ''; }
    HUIDIG = state;
    KAARTEN = [{ r: r, datasoorten: lijstVan(datasoorten), sleutel: sleutelVan(state, r.niveau) }];
    return '<section class="os print-verberg" id="os-sectie" aria-labelledby="os-kop"><h2 class="tussenkop" id="os-kop">Eisen meetbaar maken (Ons systeem)</h2>' +
      '<p>Ons systeem gebruikt de eisen die hierboven door vaste regels zijn gekozen. Het zoekt bij elke open meetwaarde een voorstel met een letterlijk citaat uit een bron. U beoordeelt elk voorstel zelf.</p>' +
      '<p class="os-api" id="os-api" aria-live="polite">' + apiHtml() + '</p>' +
      '<div id="os-kaarten"' + (API.fase === 'ok' ? '' : ' hidden') + '>' +
      '<div class="veld os-naamveld"><label for="os-naam">Uw naam (nodig om te beoordelen)</label><input type="text" id="os-naam" class="invoer" maxlength="100" value="' + esc(naam()) + '" autocomplete="name"></div>' +
      '<div class="kaart os-kaart"><div class="kaart__inhoud" id="os-k-0">' + kaartHtml(0) + '</div></div></div></section>';
  }

  /* ---- paneel: acties ---- */
  function bepaalStale(i) {
    var p = paneel(i), kaart = KAARTEN[i];
    p.stale = false;
    if (!kaart || !p.uit || !p.afdruk || nogTeKiezen(HUIDIG, p.keuzes).length) { return; }
    p.stale = afdruk(aanvraagVoor(HUIDIG, kaart.r, kaart.datasoorten, p.keuzes)) !== p.afdruk;
  }
  // Neem een resultaat over, tenzij er al een nieuwer resultaat van hetzelfde id staat.
  function neemOver(p, uit) {
    if (p.uit && p.uit.id === uit.id && String(uit.bijgewerkt) < String(p.uit.bijgewerkt)) { return; }
    p.uit = uit;
  }
  // POST …/metis-clausules herhalen tot klaar (KOPPELING-SITE.md §2).
  function controleerClausules(p, opnieuw) {
    if (p.metisBezig || !p.uit) { return; }
    var id = p.uit.id, gedaan = -1;
    p.metisBezig = true; p.metisFout = ''; tekenPaneel(p);
    function stap(body) {
      return vraag('POST', '/api/meetbaar/' + enc(id) + '/metis-clausules', body).then(function (uit) {
        if (!p.uit || p.uit.id !== id) { return null; } // intussen opnieuw gemaakt
        neemOver(p, uit);
        var v = uit.metisVoortgang || {};
        if (v.klaar || !(v.gedaan > gedaan)) { p.metisBezig = false; tekenPaneel(p); return null; }
        gedaan = v.gedaan;
        tekenPaneel(p);
        return stap();
      });
    }
    stap(opnieuw ? { opnieuw: true } : undefined).catch(function (e) {
      if (!p.uit || p.uit.id !== id) { return; }
      p.metisBezig = false; p.metisFout = foutTekst(e); tekenPaneel(p);
    });
  }
  // De startknop verdwijnt bij het hertekenen; zonder dit viel de focus terug op <body> (toetsenbord en schermlezer kwijt).
  // Alleen als de focus nog op <body> of in deze kaart staat: wie intussen elders verder werkt, houdt zijn plek.
  // Pas bij de uitkomst, niet tijdens "bezig": de korte bezig-weergave maakt de pagina tijdelijk korter, en een focus op de
  // kop op dat moment liet de pagina 350 tot 980 px wegscrollen (gemeten met npm run doorklik:site). Tijdens bezig meldt
  // het statusvak (role="status") de voortgang.
  function focusNaarKop(i) {
    var d = root.document, a = d && d.activeElement, el = d && d.getElementById('os-k-' + i);
    if (!a || a === d.body || (el && el.contains(a))) { paneel(i).focus = 'os-titel-' + i; }
  }
  function start(i) {
    var p = paneel(i), kaart = KAARTEN[i];
    if (!kaart || p.fase === 'bezig' || nogTeKiezen(HUIDIG, p.keuzes).length) { return; }
    var body, keuzes = {};
    Object.keys(p.keuzes).forEach(function (k) { keuzes[k] = p.keuzes[k]; });
    try { body = aanvraagVoor(HUIDIG, kaart.r, kaart.datasoorten, keuzes); } catch (e) { p.fout = foutTekst(e); teken(i); return; }
    var merk = afdruk(body), sleutel = kaart.sleutel, basis = API.basis;
    p.fase = 'bezig'; p.fout = ''; p.uit = null; p.open = {}; p.form = null; p.itemFout = {}; p.bevestig = false; p.metisBezig = false; p.metisFout = '';
    teken(i);
    vraag('POST', '/api/meetbaar', body).then(function (uit) {
      p.uit = uit; p.fase = 'klaar'; p.afdruk = merk; p.stale = false;
      bewaar(sleutel, { id: uit.id, basis: basis, keuzes: keuzes, afdruk: merk });
      var j = indexVan(p); if (j >= 0) { focusNaarKop(j); }
      tekenPaneel(p);
      controleerClausules(p);
    }, function (e) { p.fase = 'rust'; p.fout = foutTekst(e); var j = indexVan(p); if (j >= 0) { focusNaarKop(j); } tekenPaneel(p); });
  }
  function laadBewaard(i) {
    var p = paneel(i), kaart = KAARTEN[i];
    if (!kaart || p.uit || p.fase === 'bezig' || p.fase === 'laden') { return; }
    var b = bewaard(kaart.sleutel);
    if (!b || b.basis !== API.basis) { return; }
    p.fase = 'laden'; p.fout = ''; p.keuzes = b.keuzes || {}; p.afdruk = b.afdruk || '';
    teken(i);
    vraag('GET', '/api/meetbaar/' + enc(b.id)).then(function (uit) {
      p.uit = uit; p.fase = 'klaar';
      var j = indexVan(p);
      if (j >= 0) { bepaalStale(j); teken(j); }
    }, function (e) {
      if (e && e.code === 'onbekend_meetbaar') { // de server kent het resultaat niet meer
        wis(kaart.sleutel); p.fase = 'rust'; p.fout = 'Het bewaarde resultaat bestaat niet meer op de server. Maak het opnieuw.';
      } else { p.fase = 'laadfout'; p.fout = foutTekst(e); }
      tekenPaneel(p);
    });
  }
  function oordeel(i, vid, body) {
    var p = paneel(i), door = String(naam() || '').trim();
    p.open[vid] = true;
    if (!door) { p.itemFout[vid] = 'Vul eerst uw naam in, bovenaan dit onderdeel.'; p.focus = 'os-naam'; teken(i); return; }
    body.door = door;
    var id = p.uit.id;
    p.bezigItem = vid; p.itemFout[vid] = ''; teken(i);
    vraag('POST', '/api/meetbaar/' + enc(id) + '/voorstellen/' + enc(vid) + '/oordeel', body).then(function (uit) {
      p.bezigItem = '';
      if (p.uit && p.uit.id === id) {
        neemOver(p, uit);
        if (p.form && p.form.vid === vid) { p.form = null; } // een concept bij een ander voorstel blijft staan
        p.focus = domId(indexVan(p), vid);
      }
      tekenPaneel(p);
    }, function (e) { p.bezigItem = ''; p.itemFout[vid] = foutTekst(e); tekenPaneel(p); });
  }
  function kaartIndex(t) {
    while (t && t.nodeType === 1) {
      if (t.id && /^os-k-\d+$/.test(t.id)) { return Number(t.id.slice(5)); }
      t = t.parentNode;
    }
    return -1;
  }

  function klik(ev) {
    var t = ev.target;
    var knop = t && t.closest ? t.closest('[data-os]') : null;
    if (!knop) { return; }
    var actie = knop.getAttribute('data-os');
    ev.preventDefault();
    if (actie === 'verbind') { API.fase = 'onbekend'; tekenApi(); zoekApi().then(function () { tekenApi(); startLaden(); }); return; }
    var i = kaartIndex(knop);
    if (i < 0 || knop.disabled) { return; }
    var p = paneel(i), it = knop.closest('[data-os-vid]'), vid = it ? it.getAttribute('data-os-vid') : '';
    if (actie === 'start') { start(i); }
    else if (actie === 'laad') { p.fase = 'rust'; laadBewaard(i); }
    else if (actie === 'opnieuw') { p.bevestig = true; teken(i); }
    else if (actie === 'opnieuw-nee') { p.bevestig = false; teken(i); }
    else if (actie === 'opnieuw-ja') {
      // Terug naar de vragen: de gebruiker kan zijn keuzes eerst aanpassen.
      wis(KAARTEN[i].sleutel); p.fase = 'rust'; p.uit = null; p.fout = ''; p.bevestig = false; p.metisBezig = false; p.focus = 'os-start-' + i; teken(i);
    }
    else if (actie === 'metis') { controleerClausules(p); }
    else if (actie === 'metis-opnieuw') { controleerClausules(p, true); }
    else if (actie === 'akkoord') { oordeel(i, vid, { oordeel: 'akkoord' }); }
    else if (actie === 'alternatief') { oordeel(i, vid, { oordeel: 'andere-waarde', alternatief: Number(knop.getAttribute('data-os-alt')) }); }
    else if (actie === 'andere-waarde' || actie === 'afgewezen') {
      p.form = { vid: vid, soort: actie }; p.open[vid] = true; p.itemFout[vid] = ''; p.focus = (actie === 'afgewezen' ? 'os-reden-' : 'os-waarde-') + i; teken(i);
    } else if (actie === 'form-annuleer') { p.form = null; p.itemFout[vid] = ''; p.focus = domId(i, vid); teken(i); }
    else if (actie === 'form-opslaan' && p.form) {
      var waarde = String(p.form.waarde || '').trim(), reden = String(p.form.reden || '').trim();
      if (p.form.soort === 'andere-waarde' && !waarde) { p.itemFout[vid] = 'Vul uw waarde in.'; teken(i); return; }
      if (!reden) { p.itemFout[vid] = 'Schrijf kort op waarom.'; teken(i); return; }
      var body = { oordeel: p.form.soort, reden: reden };
      if (p.form.soort === 'andere-waarde') { body.waarde = waarde; }
      oordeel(i, vid, body);
    }
  }
  function typ(ev) {
    var t = ev.target;
    if (!t || !t.getAttribute) { return; }
    if (t.id === 'os-naam') { NAAM = t.value; var o = opslag(); o.naam = NAAM; schrijfOpslag(o); return; }
    var f = t.getAttribute('data-os-form'), i = f ? kaartIndex(t) : -1;
    if (i >= 0 && paneel(i).form) { paneel(i).form[f] = t.value; } // blijft staan als de kaart opnieuw getekend wordt
  }
  function wijzig(ev) {
    var t = ev.target;
    var k = t && t.getAttribute ? t.getAttribute('data-os-keuze') : null;
    var i = k ? kaartIndex(t) : -1;
    if (i < 0) { return; }
    var p = paneel(i);
    p.keuzes[k] = t.value; p.fout = ''; p.focus = t.id;
    teken(i);
  }
  function open(ev) {
    var d = ev.target;
    var sleutel = d && d.getAttribute ? d.getAttribute('data-os-d') : null;
    var i = sleutel != null ? kaartIndex(d) : -1;
    if (i >= 0) { paneel(i).open[sleutel] = !!d.open; }
  }

  function startLaden() {
    KAARTEN.forEach(function (k, i) { laadBewaard(i); });
  }
  function koppel(el, state) {
    if (!el || !state) { return; }
    HUIDIG = state;
    if (!el.querySelector || !el.querySelector('#os-sectie')) { return; }
    if (el.__osL) {
      el.removeEventListener('click', el.__osL.klik);
      el.removeEventListener('input', el.__osL.typ);
      el.removeEventListener('change', el.__osL.wijzig);
      el.removeEventListener('toggle', el.__osL.open, true);
    }
    el.__osL = { klik: klik, typ: typ, wijzig: wijzig, open: open };
    el.addEventListener('click', klik);
    el.addEventListener('input', typ);
    el.addEventListener('change', wijzig);
    el.addEventListener('toggle', open, true);
    KAARTEN.forEach(function (k, i) { if (paneel(i).fase === 'klaar') { bepaalStale(i); teken(i); } });
    if (API.fase === 'ok' || API.fase === 'geen') { tekenApi(); startLaden(); return; }
    zoekApi().then(function () { tekenApi(); startLaden(); });
  }

  CS.onsSysteem = {
    invoerVoor: invoerVoor,
    aanvraagVoor: aanvraagVoor,
    nogTeKiezen: nogTeKiezen,
    persoonsgegevensBekend: persoonsgegevensBekend,
    toetsvragen: TOETSVRAGEN,
    leveringsmodelVoor: leveringsmodelVoor,
    bestuurslaagVoor: bestuurslaagVoor,
    sectie: sectie,
    koppel: koppel,
    config: { gehosteBasis: GEHOSTE_BASIS }
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
