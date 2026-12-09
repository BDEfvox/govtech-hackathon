(function (root) {
  var CS = root.CS = root.CS || {};

  /* ============================================================================================
     Ons systeem in de site (SPEC: systeem/CONTRACT.md).
     Deel 1: de vertaler van de state van de site naar de invoer van Ons systeem (zuiver, zonder DOM).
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

  // Waarom dit niveau of deze tender niet kan: de tekst voor de gebruiker, of ''.
  function onmogelijk(state, comp) {
    var niv = niveauVan(comp);
    if (SEAL.indexOf(niv) < 0) { return 'Voor dit onderdeel is nog geen niveau vastgesteld.'; }
    if (aankoopVan(state).tender === 'anders') {
      return 'U koos "Anders" als soort inkoop. Ons systeem werkt met de soorten uit de lijst, dus kan hier nog geen eisen onderbouwen.';
    }
    return '';
  }

  // De keuzes die de site niet kent: ['leveringsmodel', 'bestuurslaag']. Leeg als alles bekend is.
  function ontbreekt(state, comp, keuzes) {
    keuzes = keuzes || {};
    var uit = [];
    if (!(keuzes.leveringsmodel || leveringsmodelVoor(state).waarde)) { uit.push('leveringsmodel'); }
    if (!(keuzes.bestuurslaag || bestuurslaagVoor(state).waarde)) { uit.push('bestuurslaag'); }
    return uit;
  }

  // Zet de state van de site en één contractkaart om in de invoer van Ons systeem (SEAL + FUNC).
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

  // Heeft de gebruiker eisen van dit niveau aangepast, laten vervallen of toegevoegd? Dan wijkt de lijst van de site af.
  function heeftAanpassingen(state, niveau) {
    var a = (state && state.aanpassingen) || {};
    function gevuld(o) { return !!o && typeof o === 'object' && Object.keys(o).length > 0; }
    return gevuld(a[niveau]) || gevuld(a.opgenomen && a.opgenomen[niveau]) || (Array.isArray(a.toegevoegd) && a.toegevoegd.length > 0);
  }

  // Vingerafdruk van wat de analyse bepaalt, om te zien of de keuzes na een analyse zijn veranderd.
  function afdruk(inv) {
    var f = (inv && inv.func) || {};
    return JSON.stringify([inv && inv.naam, inv && inv.organisatie, inv && inv.seal, f.tendersoort || '',
      lijstVan(f.gegevenssoorten).slice().sort(), !!f.persoonsgegevens]);
  }

  /* ======================= Deel 2: het paneel ======================= */

  var P = {};              // paneelstaat per kaart (index op het scherm)
  var KAARTEN = [];        // { comp, sleutel } per kaart, gezet door sectie()
  var HUIDIG = null;       // laatste state van de site
  var API = { fase: 'onbekend', basis: '', status: null }; // fase: onbekend | zoeken | ok | geen
  var NAAM = '';

  function opslag() {
    try { return JSON.parse(root.localStorage.getItem(OPSLAGSLEUTEL)) || {}; } catch (e) { return {}; }
  }
  function schrijfOpslag(o) {
    try { root.localStorage.setItem(OPSLAGSLEUTEL, JSON.stringify(o)); } catch (e) { /* localStorage kan geblokkeerd zijn */ }
  }
  function sleutelVan(state, comp) {
    var a = aankoopVan(state);
    return [a.naam || '', a.organisatie || '', a.tender || '', niveauVan(comp)].join('|');
  }
  function bewaardId(sleutel) { var o = opslag(); return (o.analyses && o.analyses[sleutel]) || null; }
  function bewaarId(sleutel, id, basis) {
    var o = opslag(); o.analyses = o.analyses || {}; o.analyses[sleutel] = { id: id, basis: basis }; schrijfOpslag(o);
  }
  function wisId(sleutel) { var o = opslag(); if (o.analyses) { delete o.analyses[sleutel]; schrijfOpslag(o); } }

  function naam() {
    if (NAAM) { return NAAM; }
    var o = opslag();
    return o.naam || (HUIDIG && HUIDIG.aftekenaar && HUIDIG.aftekenaar.naam) || '';
  }
  function doorNaam() { return String(naam() || '').trim() || 'Ambtenaar'; }

  function paneel(i) {
    if (!P[i]) { P[i] = { fase: 'rust', analyse: null, fout: '', keuzes: {}, open: {}, groepOpen: {}, form: null, itemFout: {}, bezigItem: '', eisen: null, bevestig: false, focus: '' }; }
    return P[i];
  }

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
        if (!r.ok) {
          var err = new Error((d && d.fout) || 'Ons systeem gaf een fout (' + r.status + ').');
          err.status = r.status; err.code = d && d.code;
          throw err;
        }
        return d;
      });
    }, function () { throw new Error('Geen verbinding met Ons systeem.'); });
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
    var x = Number(n);
    if (!isFinite(x)) { return '0'; }
    try { return x.toLocaleString('nl-NL', { maximumFractionDigits: d == null ? 0 : d }); } catch (e) { return String(Math.round(x * 100) / 100); }
  }
  function alineas(tekst) {
    return String(tekst == null ? '' : tekst).split(/\n+/).filter(Boolean).map(function (r) { return '<p>' + esc(r) + '</p>'; }).join('');
  }
  function enc(x) { return encodeURIComponent(x); }
  function niveauKop(id) {
    var n = lijstVan(CS.regels && CS.regels.niveaus).filter(function (x) { return x.id === id; })[0] || {};
    return '<span class="label label--' + esc(id) + '">' + esc(n.label || String(id).toUpperCase().replace('SEAL', 'SEAL-')) + '</span> ' + esc(n.naam || '');
  }
  function eigenOrigin() { return API.basis === ''; }

  var STAP_TEKST = {
    verificatie: 'De AI zoekt bij elke eis een bron en controleert of het citaat er echt staat.',
    extra: 'De AI zoekt of er eisen ontbreken en toetst die ook aan de bronnen.',
    signalen: 'Metis berekent signalen. Die helpen bij de volgorde van beoordelen. Ze beslissen niets.',
    klaar: 'Klaar.'
  };
  var CATALOGUS_LABEL = { 'vng-cloud': 'VNG-cloudeis', sjabloon: 'Eis uit uw sjabloon', ai: 'Voorstel van de AI' };
  var STATUS_LABEL = {
    open: 'Nog te beoordelen', correct: 'Correct', incorrect: 'Incorrect', aangepast: 'Aangepast door ambtenaar',
    'opnieuw-geanalyseerd': 'Opnieuw geanalyseerd: wacht op uw oordeel'
  };
  var GROEPEN = [
    ['letterlijk-in-bron', 'Staat letterlijk in de bron', 'De tekst van de eis staat woordelijk in een opgeslagen bron.'],
    ['onderbouwd-met-citaat', 'Onderbouwd met een gecontroleerd citaat', 'Er is een passage gevonden die de eis ondersteunt. Het citaat staat letterlijk in de bron. De eis zelf is daarvan afgeleid.'],
    ['geen-bron-gevonden', 'Geen bron gevonden', 'Er is geen passage gevonden. Beoordeel deze eisen extra kritisch.'],
    ['niet-gecontroleerd', 'Nog niet gecontroleerd', 'De bronnencontrole is niet gelukt of nog niet gedaan.']
  ];
  var VLAG_TEKST = {
    merk: 'noemt mogelijk een merk',
    'niet-toetsbaar': 'is mogelijk niet toetsbaar',
    'kennis-ipv-prestatie': 'vraagt mogelijk kennis in plaats van een prestatie',
    nationaliteit: 'raakt mogelijk aan nationaliteit'
  };

  /* ---- paneel: één eis ---- */
  function eigenLabel(s) {
    if (s.beoordeling && s.beoordeling.status === 'aangepast') {
      var l = s.eisLabel ? String(s.eisLabel) : 'aangepast door ambtenaar';
      return l.charAt(0).toUpperCase() + l.slice(1);
    }
    return '';
  }
  function laatsteFout(s) {
    var b = s.beoordeling || {};
    var g = lijstVan(b.geschiedenis);
    var l = g[g.length - 1];
    return b.status === 'incorrect' && l && l.heranalyseFout ? l : null;
  }
  function bronHtml(s) {
    var b = s.bron || {};
    if (b.citaat) {
      var link = /^https?:\/\//i.test(String(b.url || '')) ? ' <a href="' + esc(b.url) + '" target="_blank" rel="noopener">Open de bron</a>' : '';
      return '<p class="os-eis__label">Bron</p><blockquote class="os-citaat"><p>' + esc(b.citaat) + '</p>' +
        '<footer>' + esc(b.titel || b.bronId || 'Bron') + (b.plaats ? ', ' + esc(b.plaats) : '') + (b.versie ? ' (' + esc(b.versie) + ')' : '') + link + '</footer></blockquote>' +
        (b.dekking ? '<p class="toelichting">Gecontroleerd: ' + esc(b.dekking) + '.</p>' : '');
    }
    return '<p class="os-eis__label">Bron</p><p>' + esc(b.verificatie === 'niet-gecontroleerd' ? 'Nog niet gecontroleerd.' : 'Geen bron gevonden.') + ' ' +
      esc(b.reden || '') + '</p>' + (b.bronHint ? '<p class="toelichting">Aanwijzing uit de catalogus: ' + esc(b.bronHint) + '</p>' : '');
  }
  function signalenHtml(s) {
    var g = s.signalen || {};
    if (g.bron !== 'metis' && g.bron !== 'mock') { return ''; }
    var uit = '<p class="os-eis__label">Signalen van Metis</p><p>' + (g.bron === 'mock' ? 'Demosignaal, geen echt model. ' : '') +
      'Een signaal, geen oordeel. ' +
      (typeof g.relevantie === 'number' ? 'Past bij de situatie: ' + getal(g.relevantie * 100) + '%. ' : '') +
      (typeof g.bronSteunt === 'number' ? 'Bron steunt de eis: ' + getal(g.bronSteunt * 100) + '%.' : '') + '</p>';
    var v = lijstVan(g.vlaggen);
    if (v.length) {
      uit += '<ul class="lijst">' + v.map(function (x) {
        return '<li>' + esc('Vlag: ' + (VLAG_TEKST[x.code] || x.code)) + (x.vraag ? ' (' + esc(x.vraag) + ')' : '') +
          (typeof x.kans === 'number' ? ' ' + esc(getal(x.kans * 100) + '%') : '') + '</li>';
      }).join('') + '</ul>';
    }
    return uit;
  }
  function controlesHtml(s) {
    var c = lijstVan(s.controles);
    if (!c.length) { return ''; }
    return '<p class="os-eis__label">Controle op de wet</p><ul class="lijst">' + c.map(function (x) {
      return '<li><strong>' + esc(x.ernst === 'let-op' ? 'Let op' : 'Waarschuwing') + ':</strong> ' + esc(x.tekst) + (x.wet ? ' <span class="toelichting">(' + esc(x.wet) + ')</span>' : '') + '</li>';
    }).join('') + '</ul>';
  }
  function formHtml(p, s) {
    var f = p.form;
    if (!f || f.sid !== s.id) { return ''; }
    if (f.soort === 'aanpassen') {
      return '<div class="os-form"><div class="veld"><label for="os-tekst">Nieuwe tekst van de eis</label><textarea id="os-tekst" class="invoer os-tekst" rows="5">' + esc(f.tekst != null ? f.tekst : s.tekst) + '</textarea></div>' +
        '<div class="veld"><label for="os-toel">Toelichting (niet verplicht)</label><input type="text" id="os-toel" class="invoer os-toel" value="' + esc(f.toelichting || '') + '"></div>' +
        '<p class="toelichting">Ons systeem controleert daarna opnieuw of er een bron bij past. Vindt het niets, dan staat de eis als eigen tekst zonder bron in uw lijst.</p>' +
        '<div class="knoppenrij"><button type="button" class="knop knop--primair knop--klein" data-os="aanpassen-opslaan">Opslaan</button>' +
        '<button type="button" class="knop knop--secundair knop--klein" data-os="form-annuleer">Annuleren</button></div></div>';
    }
    return '<div class="os-form"><div class="veld"><label for="os-reden">Waarom klopt deze eis niet?</label><textarea id="os-reden" class="invoer os-reden" rows="3">' + esc(f.toelichting || '') + '</textarea></div>' +
      '<p class="toelichting">Alleen deze eis wordt opnieuw onderzocht, met uw reden als aanwijzing. Dit gebruikt AI. Uw andere oordelen blijven staan.</p>' +
      '<div class="knoppenrij"><button type="button" class="knop knop--primair knop--klein" data-os="opnieuw-verstuur">Onderzoek deze eis opnieuw</button>' +
      '<button type="button" class="knop knop--secundair knop--klein" data-os="form-annuleer">Annuleren</button></div></div>';
  }
  function itemHtml(p, s) {
    var b = s.beoordeling || {};
    var status = b.status || 'open';
    var bezig = p.bezigItem === s.id;
    var open = !!p.open[s.id] || bezig || (p.form && p.form.sid === s.id) || !!p.itemFout[s.id];
    var chips = '<span class="label label--neutraal">' + esc(CATALOGUS_LABEL[s.catalogus] || s.catalogus) + '</span> ' +
      '<span class="label label--neutraal">' + esc(STATUS_LABEL[status] || status) + '</span>';
    var eigen = eigenLabel(s);
    if (eigen && eigen.toLowerCase() !== (STATUS_LABEL[status] || '').toLowerCase()) { chips += ' <span class="label label--neutraal">' + esc(eigen) + '</span>'; }
    var h = '<details class="os-eis os-eis--' + esc(status) + '" data-os-sid="' + esc(s.id) + '"' + (open ? ' open' : '') + '><summary id="os-s-' + esc(s.id.replace(/[^A-Za-z0-9_-]/g, '_')) + '"><span class="os-eis__titel">' + esc(s.titel) + '</span> ' + chips + '</summary><div class="os-eis__inhoud">';
    h += alineas(s.tekst);
    if (s.eisNotitie) { h += '<p class="toelichting">Toelichting van de ambtenaar: ' + esc(s.eisNotitie) + '</p>'; }
    h += '<p class="toelichting">' + esc(s.soort || '') + (s.bewijs ? ' · Bewijs: ' + esc(s.bewijs.wat) + ' (sterkte ' + esc(s.bewijs.sterkte) + ' van 5, ' + esc(s.bewijs.moment) + ')' : '') + '</p>';
    if (s.reden) { h += '<p class="os-eis__label">Waarom deze eis</p><p>' + esc(s.reden) + '</p>'; }
    h += bronHtml(s);
    if (s.uitleg) { h += '<p class="os-eis__label">Uitleg van de AI</p><p>' + esc(s.uitleg) + '</p>'; }
    h += controlesHtml(s) + signalenHtml(s);
    if (b.toelichting && (status === 'correct' || status === 'incorrect')) { h += '<p class="toelichting">Uw toelichting: ' + esc(b.toelichting) + '</p>'; }
    if (b.door && b.status !== 'open' && b.status !== 'opnieuw-geanalyseerd') { h += '<p class="toelichting">Beoordeeld door ' + esc(b.door) + '.</p>'; }
    var lf = laatsteFout(s);
    if (lf) {
      h += '<div class="melding melding--waarschuwing"><p>Opnieuw analyseren is niet gelukt: ' + esc(lf.heranalyseFout.reden) + ' De eis staat nog op Incorrect.</p>' +
        '<p><button type="button" class="knop knop--secundair knop--klein" data-os="herhaal">Probeer opnieuw</button></p></div>';
    }
    if (p.itemFout[s.id]) { h += '<div class="melding melding--fout" role="alert"><p>' + esc(p.itemFout[s.id]) + '</p></div>'; }
    if (bezig) {
      h += '<p class="os-bezig" role="status">Even geduld, dit kan een halve minuut duren.</p>';
    } else {
      h += formHtml(p, s);
      if (!(p.form && p.form.sid === s.id)) {
        h += '<div class="knoppenrij">' +
          '<button type="button" class="knop knop--secundair knop--klein" data-os="oordeel-correct"' + (status === 'correct' ? ' aria-pressed="true"' : '') + '>Correct</button>' +
          '<button type="button" class="knop knop--secundair knop--klein" data-os="oordeel-incorrect"' + (status === 'incorrect' ? ' aria-pressed="true"' : '') + '>Incorrect</button>' +
          '<button type="button" class="knop knop--secundair knop--klein" data-os="aanpassen">Aanpassen</button>' +
          '<button type="button" class="knop knop--secundair knop--klein" data-os="opnieuw">Opnieuw analyseren met reden</button></div>';
      }
    }
    return h + '</div></details>';
  }

  /* ---- paneel: resultaat ---- */
  function resultaatHtml(i, p) {
    var a = p.analyse, sm = a.samenvatting || {}, ai = a.ai || {};
    var suggesties = lijstVan(a.suggesties).slice().sort(function (x, y) { return (x.volgorde || 0) - (y.volgorde || 0); });
    var perCat = { sjabloon: 0, 'vng-cloud': 0, ai: 0 };
    suggesties.forEach(function (s) { if (perCat[s.catalogus] != null) { perCat[s.catalogus]++; } });
    var h = '';
    var kaart = KAARTEN[i];
    if (kaart && p.stale) {
      h += '<div class="melding melding--waarschuwing"><p>Uw keuzes zijn veranderd sinds deze analyse. De eisen hieronder horen bij de oude keuzes. Kies "Opnieuw analyseren" voor de nieuwe.</p></div>';
    }
    if (kaart && HUIDIG && heeftAanpassingen(HUIDIG, niveauVan(kaart.comp))) {
      h += '<div class="melding melding--info"><p>U hebt eisen in het sjabloon aangepast, laten vervallen of toegevoegd. Deze analyse gaat uit van de standaardeisen van dit niveau.</p></div>';
    }
    h += '<p>' + esc('Uit uw sjabloon: ' + perCat.sjabloon + ' ' + (perCat.sjabloon === 1 ? 'eis' : 'eisen') + ', dezelfde als bij "Eisen en motivering" hierboven. Daarbij komen ' + perCat['vng-cloud'] +
      ' VNG-cloudeisen en ' + perCat.ai + (perCat.ai === 1 ? ' voorstel' : ' voorstellen') + ' van de AI.') + '</p>';
    var f = ai.fouten || {};
    if ((f.verificatie || 0) > 0 || (f.extra || 0) > 0 || (f.signalen || 0) > 0) {
      h += '<div class="melding melding--waarschuwing" role="alert"><p><strong>Een deel van de AI-controle is niet gelukt.</strong> Bronnencontrole: ' + (f.verificatie || 0) +
        ', zoeken naar extra eisen: ' + (f.extra || 0) + ', signalen: ' + (f.signalen || 0) + '. Eisen zonder controle staan onder "Nog niet gecontroleerd". U kunt ze hieronder opnieuw laten analyseren.</p></div>';
    }
    if (a.status === 'klaar-zonder-ai') {
      h += '<div class="melding melding--info"><p>De AI was niet beschikbaar' + (ai.reden ? ' (' + esc(ai.reden) + ')' : '') + '. De regels hebben de eisen wel gekozen en op letterlijke bronnen gecontroleerd.</p></div>';
    }
    GROEPEN.forEach(function (g) {
      var l = suggesties.filter(function (s) { return ((s.bron && s.bron.verificatie) || 'niet-gecontroleerd') === g[0]; });
      if (!l.length) { return; }
      var open = p.groepOpen[g[0]] !== false;
      h += '<details class="uitklap os-groep" data-os-groep="' + esc(g[0]) + '"' + (open ? ' open' : '') + '><summary>' + esc(g[1] + ' (' + l.length + ')') + '</summary>' +
        '<p>' + esc(g[2]) + '</p><div class="os-lijst">' + l.map(function (s) { return itemHtml(p, s); }).join('') + '</div></details>';
    });
    return h + voetHtml(i, p);
  }
  function voetHtml(i, p) {
    var a = p.analyse, sm = a.samenvatting || {}, imp = (a.ai && a.ai.impact) || {};
    var pveBasis = API.basis + '/api/analyses/' + enc(a.id) + '/pve?formaat=';
    var goed = (sm.correct || 0) + (sm.aangepast || 0);
    var h = '<div class="os-voet"><h4 class="os-voet__kop">Overzicht</h4><ul class="lijst os-tellers">' +
      '<li>' + esc(getal(sm.voorgesteld) + ' eisen voorgesteld door de regels, ' + getal(sm.weggelaten) + ' weggelaten (met reden).') + '</li>' +
      '<li>' + esc('Bron: ' + getal(sm.letterlijkInBron) + ' letterlijk, ' + getal(sm.onderbouwdMetCitaat) + ' met citaat, ' + getal(sm.geenBron) + ' geen bron gevonden' + (sm.nietGecontroleerd ? ', ' + getal(sm.nietGecontroleerd) + ' niet gecontroleerd' : '') + '.') + '</li>' +
      '<li>' + esc('Voorstellen van de AI: ' + getal(sm.aiVoorstellen) + ' (' + getal(sm.aiVerworpen) + ' verworpen omdat het citaat niet in de bron stond).') + '</li>' +
      '<li>' + esc('Uw oordeel: ' + getal(sm.open) + ' open, ' + getal(sm.correct) + ' correct, ' + getal(sm.incorrect) + ' incorrect, ' + getal(sm.aangepast) + ' aangepast.') + '</li></ul>';
    h += '<h4 class="os-voet__kop">Individuele eisen</h4><p>Dit zijn de eisen die u correct vond of zelf aanpaste (' + goed + ').</p>' +
      '<p><button type="button" class="knop knop--secundair knop--klein" data-os="eisen">' + (p.eisen ? 'Ververs de lijst' : 'Toon de individuele eisen') + '</button></p>';
    if (p.eisen) {
      h += p.eisen.length ? '<ol class="lijst os-eisenlijst">' + p.eisen.map(function (e) {
        return '<li><strong>' + esc(e.nr) + ' ' + esc(e.titel) + '</strong><br><span class="toelichting">' + esc(e.label || '') + (e.goedgekeurdDoor ? ' · ' + esc(e.goedgekeurdDoor) : '') + '</span></li>';
      }).join('') + '</ol>' : '<p class="toelichting">Nog geen eisen goedgekeurd.</p>';
    }
    h += '<h4 class="os-voet__kop">Programma van Eisen</h4>' +
      (goed ? '' : '<p class="toelichting">Het PvE bevat alleen goedgekeurde eisen. U hebt er nog geen. Het bestand is nu dus leeg.</p>') +
      '<ul class="downloads os-downloads">' +
      '<li><a class="knop knop--link knop--klein" href="' + esc(pveBasis + 'doc') + '" rel="noopener">Download het PvE (Word)</a></li>' +
      '<li><a class="knop knop--link knop--klein" href="' + esc(pveBasis + 'csv') + '" rel="noopener">Download de conformiteitenlijst (CSV)</a></li>' +
      '<li><a class="knop knop--link knop--klein" href="' + esc(pveBasis + 'md') + '" rel="noopener">Download het PvE (Markdown)</a></li></ul>';
    var wg = lijstVan(a.weggelaten);
    if (wg.length) {
      h += '<details class="uitklap"><summary>Weggelaten door de regels (' + wg.length + ')</summary><ul class="lijst">' + wg.map(function (w) {
        return '<li><strong>' + esc(w.titel) + '</strong>: ' + esc(w.reden) + '</li>';
      }).join('') + '</ul></details>';
    }
    h += '<p><a href="' + esc((API.basis || '') + '/systeem/lab/') + '" target="_blank" rel="noopener">Hoe kwam dit tot stand? Bekijk het Proeflab</a></p>';
    h += '<p class="toelichting">' + (imp.aanroepen ? esc('Deze analyse gebruikte ' + getal(imp.energieWh, 1) + ' Wh energie en gaf ' + getal(imp.co2Gram, 2) + ' g CO₂ uit, bij ' + getal(imp.aanroepen) + ' AI-aanroepen.') :
      'Er zijn bij deze analyse geen echte AI-aanroepen gedaan, dus ook geen energieverbruik.') + '</p></div>';
    return h;
  }

  /* ---- paneel: één kaart ---- */
  function keuzeHtml(i, p, kaart) {
    var state = HUIDIG;
    var lm = leveringsmodelVoor(state), bl = bestuurslaagVoor(state), h = '';
    var huidigLm = p.keuzes.leveringsmodel || lm.waarde, huidigBl = p.keuzes.bestuurslaag || bl.waarde;
    if (!bl.waarde) {
      h += '<div class="veld"><label for="os-bl-' + i + '">Bestuurslaag</label><select class="keuze" id="os-bl-' + i + '" data-os-keuze="bestuurslaag"><option value="">Kies</option>' +
        BESTUURSLAGEN.map(function (b) { return '<option value="' + esc(b.id) + '"' + (huidigBl === b.id ? ' selected' : '') + '>' + esc(b.label) + '</option>'; }).join('') +
        '</select><p class="toelichting">De site kent de bestuurslaag van uw organisatie niet. Ons systeem kiest dit niet zelf.</p></div>';
    }
    h += '<div class="veld"><label for="os-lm-' + i + '">Leveringsmodel</label><select class="keuze" id="os-lm-' + i + '" data-os-keuze="leveringsmodel"><option value="">Kies</option>' +
      LEVERINGSMODELLEN.map(function (m) { return '<option value="' + esc(m.id) + '"' + (huidigLm === m.id ? ' selected' : '') + '>' + esc(m.label) + '</option>'; }).join('') +
      '</select><p class="toelichting os-aanname">' + (lm.afgeleid && !p.keuzes.leveringsmodel ?
        'Aanname: dit volgt uit de soort inkoop (' + esc(tenderLabel(aankoopVan(state).tender)) + '). Klopt het niet, kies dan iets anders.' :
        lm.afgeleid ? 'Uw keuze. De soort inkoop wees op ' + esc(labelVan(LEVERINGSMODELLEN, lm.waarde).split(':')[0]) + '.' :
          'Dit weten wij niet uit uw gegevens. Kies wat past. Ons systeem kiest dit niet zelf.') + '</p></div>';
    return h;
  }
  function voortgangHtml(p) {
    var v = (p.analyse && p.analyse.voortgang) || null;
    var tekst = !p.analyse ? 'De regels kiezen de eisen en controleren de wettelijke kaders.' : (STAP_TEKST[v && v.stap] || 'Bezig met de analyse.');
    var telt = v && v.totaal > 0 && v.stap !== 'klaar';
    return '<div class="os-voortgang" role="status" aria-live="polite"><p><strong>Bezig met de analyse.</strong> ' + esc(tekst) + '</p>' +
      (telt ? '<p><progress max="' + Number(v.totaal) + '" value="' + Number(v.gedaan || 0) + '">' + esc(v.gedaan + ' van ' + v.totaal) + '</progress> ' + esc(v.gedaan + ' van ' + v.totaal + ' gedaan') + '</p>' : '') +
      '<p class="toelichting">' + esc(API.status && API.status.ai && API.status.ai.beschikbaar && API.status.ai.provider !== 'mock' ? 'Dit duurt ongeveer een minuut. U kunt dit scherm open laten staan.' : 'Dit duurt een paar seconden.') + '</p></div>';
  }
  function kaartHtml(i) {
    var kaart = KAARTEN[i], p = paneel(i);
    if (!kaart) { return ''; }
    var kop = '<h3 class="os-kaart__titel">' + niveauKop(niveauVan(kaart.comp)) + '</h3>';
    var nee = onmogelijk(HUIDIG, kaart.comp);
    if (nee) { return kop + '<p class="toelichting">' + esc(nee) + '</p>'; }
    var h = kop;
    if (p.fase === 'bezig') { return h + voortgangHtml(p); }
    if (p.fase === 'fout' || p.fase === 'onaf') {
      var wat = p.fase === 'onaf' ? 'Deze analyse is niet afgemaakt.' : (p.fout || 'Het is niet gelukt.');
      var knop = p.fout && !p.analyse ? 'start' : 'verder';
      return h + '<div class="melding melding--' + (p.fase === 'onaf' ? 'info' : 'fout') + '" role="alert"><p>' + esc(wat) + '</p>' +
        (p.fase === 'fout' ? '<p class="toelichting">Wat al klaar is, blijft bewaard. Doorgaan pakt de volgende stap.</p>' : '') +
        '<p><button type="button" class="knop knop--primair knop--klein" data-os="' + (knop === 'start' ? 'start' : 'verder') + '">' + (knop === 'start' ? 'Probeer opnieuw' : 'Ga verder met de analyse') + '</button></p></div>';
    }
    if (p.fase === 'klaar' && p.analyse) {
      h += resultaatHtml(i, p);
      if (p.bevestig) {
        h += '<div class="melding melding--waarschuwing"><p>Een nieuwe analyse gebruikt AI opnieuw en wist uw oordelen bij deze analyse. Wilt u dat?</p>' +
          '<div class="knoppenrij"><button type="button" class="knop knop--primair knop--klein" data-os="opnieuw-alles-ja">Ja, opnieuw analyseren</button>' +
          '<button type="button" class="knop knop--secundair knop--klein" data-os="opnieuw-alles-nee">Nee</button></div></div>';
      } else {
        h += '<p class="print-verberg"><button type="button" class="knop knop--link knop--klein" data-os="opnieuw-alles">Opnieuw analyseren</button></p>';
      }
      return h;
    }
    // rust: nog geen analyse
    var mis = ontbreekt(HUIDIG, kaart.comp, p.keuzes);
    h += keuzeHtml(i, p, kaart);
    h += '<p><button type="button" class="knop knop--primair" data-os="start"' + (mis.length ? ' disabled aria-disabled="true"' : '') + '>Laat de eisen van dit sjabloon onderbouwen</button></p>';
    if (mis.length) { h += '<p class="toelichting os-hint">Kies eerst ' + (mis.length > 1 ? 'de bestuurslaag en het leveringsmodel' : (mis[0] === 'leveringsmodel' ? 'het leveringsmodel' : 'de bestuurslaag')) + '.</p>'; }
    return h;
  }
  function teken(i) {
    var d = root.document;
    var el = d && d.getElementById('os-k-' + i);
    if (!el) { return; }
    el.innerHTML = kaartHtml(i);
    var p = paneel(i);
    if (p.focus) {
      var f = d.getElementById(p.focus) || el.querySelector(p.focus.charAt(0) === '[' ? p.focus : '#' + p.focus);
      p.focus = '';
      if (f && f.focus) { try { f.focus({ preventScroll: true }); } catch (e) { f.focus(); } }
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
    var t = ai.provider === 'mock' ? 'Demomodus: er draait geen echte AI.' : ai.beschikbaar ? 'De AI staat aan.' : 'De AI staat uit. De regels en de bronnencontrole werken wel.';
    return esc('Verbonden met Ons systeem' + (eigenOrigin() ? '' : ' (' + API.basis.replace(/^https?:\/\//, '') + ')') + '. ' + t);
  }

  /* ---- paneel: de sectie ---- */
  function sectie(state, contracten) {
    if (!state || state.ingang === 'zelf') { return ''; }
    HUIDIG = state;
    var lijst = lijstVan(contracten).filter(function (c) { return SEAL.indexOf(niveauVan(c)) >= 0; });
    if (!lijst.length) { return ''; }
    KAARTEN = lijst.map(function (c) { return { comp: c, sleutel: sleutelVan(state, c) }; });
    var h = '<section class="os print-verberg" id="os-sectie" aria-labelledby="os-kop"><h2 class="tussenkop" id="os-kop">Eisen onderbouwen met bronnen</h2>' +
      '<p>Ons systeem zoekt bij elke eis een bron en controleert of het citaat er echt staat. U beoordeelt daarna elke eis zelf. De regels kiezen de eisen. De AI zoekt alleen bronnen en beslist niets.</p>' +
      '<p class="toelichting">Let op: dit onderdeel voegt de VNG-cloudeisen toe aan de eisen van het sjabloon. Het aantal eisen hier is dus hoger dan bij "Eisen en motivering" hierboven. Dat is geen tegenspraak.</p>' +
      '<p class="os-api" id="os-api" aria-live="polite">' + apiHtml() + '</p>' +
      '<div id="os-kaarten"' + (API.fase === 'ok' ? '' : ' hidden') + '>' +
      '<div class="veld os-naamveld"><label for="os-naam">Uw naam (voor het logboek van uw oordelen)</label><input type="text" id="os-naam" class="invoer" value="' + esc(naam()) + '" placeholder="Ambtenaar" autocomplete="name"></div>' +
      KAARTEN.map(function (k, i) {
        return '<div class="kaart os-kaart"><div class="kaart__inhoud" id="os-k-' + i + '">' + kaartHtml(i) + '</div></div>';
      }).join('') + '</div></section>';
    return h;
  }

  /* ---- paneel: acties ---- */
  function bepaalStale(i) {
    var p = paneel(i), kaart = KAARTEN[i];
    if (!kaart || !p.analyse) { p.stale = false; return; }
    var nu = invoerVoor(HUIDIG, kaart.comp, p.keuzes);
    var oud = p.analyse.invoer || {};
    // leveringsmodel en bestuurslaag staan in de oude invoer: als er geen keuze is, vergelijk alleen wat de site weet
    p.stale = afdruk(nu) !== afdruk(oud);
  }
  function foutTekst(e) { return (e && e.message) || 'Dit is niet gelukt.'; }

  function draai(i) {
    var p = paneel(i), vorige = '', zelfde = 0, rondes = 0;
    p.fase = 'bezig'; p.fout = ''; teken(i);
    function stap() {
      rondes++;
      if (rondes > 300) { throw new Error('De analyse komt niet verder. Probeer het later opnieuw.'); }
      return vraag('POST', '/api/analyses/' + enc(p.analyse.id) + '/ai', {}).then(function (a) {
        p.analyse = a;
        var v = a.voortgang || {};
        var nu = [a.status, v.stap, v.gedaan, v.totaal].join('|');
        zelfde = nu === vorige ? zelfde + 1 : 0; vorige = nu;
        if (a.status === 'klaar' || a.status === 'klaar-zonder-ai') { p.fase = 'klaar'; bepaalStale(i); teken(i); return null; }
        if (zelfde >= 4) { throw new Error('De analyse komt niet verder. Probeer het later opnieuw.'); }
        teken(i);
        return stap();
      });
    }
    return Promise.resolve().then(stap).catch(function (e) { p.fase = 'fout'; p.fout = foutTekst(e); p.focus = ''; teken(i); });
  }
  function start(i) {
    var p = paneel(i), kaart = KAARTEN[i];
    if (!kaart || onmogelijk(HUIDIG, kaart.comp)) { return; }
    if (ontbreekt(HUIDIG, kaart.comp, p.keuzes).length) { teken(i); return; }
    p.fase = 'bezig'; p.fout = ''; p.analyse = null; p.eisen = null; p.open = {}; p.form = null; p.itemFout = {}; p.bevestig = false;
    teken(i);
    vraag('POST', '/api/analyses', invoerVoor(HUIDIG, kaart.comp, p.keuzes)).then(function (a) {
      p.analyse = a;
      bewaarId(kaart.sleutel, a.id, API.basis);
      return draai(i);
    }, function (e) { p.fase = 'fout'; p.fout = foutTekst(e); teken(i); });
  }
  function laadBewaard(i) {
    var p = paneel(i), kaart = KAARTEN[i];
    if (!kaart || p.geladen || onmogelijk(HUIDIG, kaart.comp)) { return; }
    var b = bewaardId(kaart.sleutel);
    if (!b) { p.geladen = true; return; }
    if (p.fase === 'bezig' || p.analyse) { p.geladen = true; return; }
    p.geladen = true;
    vraag('GET', '/api/analyses/' + enc(b.id)).then(function (a) {
      p.analyse = a;
      if (a.status === 'klaar' || a.status === 'klaar-zonder-ai') { p.fase = 'klaar'; bepaalStale(i); } else { p.fase = 'onaf'; }
      teken(i);
    }, function (e) {
      if (e && e.status === 404) { wisId(kaart.sleutel); } // de server kent de analyse niet meer
      teken(i);
    });
  }
  // Voer een actie op één eis uit en teken de kaart opnieuw vanuit de teruggegeven analyse.
  function itemActie(i, sid, pad, body, focusId) {
    var p = paneel(i);
    p.bezigItem = sid; p.itemFout[sid] = ''; p.form = null; p.open[sid] = true; teken(i);
    return vraag('POST', '/api/analyses/' + enc(p.analyse.id) + '/suggesties/' + enc(sid) + '/' + pad, body).then(function (a) {
      p.analyse = a; p.bezigItem = ''; p.focus = focusId; bepaalStale(i); teken(i);
    }, function (e) {
      p.bezigItem = ''; p.itemFout[sid] = foutTekst(e); teken(i);
    });
  }
  function itemEl(t) {
    while (t && t.nodeType === 1) { if (t.getAttribute && t.getAttribute('data-os-sid') != null) { return t; } t = t.parentNode; }
    return null;
  }
  function kaartIndex(t) {
    while (t && t.nodeType === 1) {
      if (t.id && /^os-k-\d+$/.test(t.id)) { return Number(t.id.slice(5)); }
      t = t.parentNode;
    }
    return -1;
  }
  function sidSummaryId(sid) { return 'os-s-' + sid.replace(/[^A-Za-z0-9_-]/g, '_'); }

  function klik(ev) {
    var t = ev.target;
    var knop = t && t.closest ? t.closest('[data-os]') : null;
    if (!knop) { return; }
    var actie = knop.getAttribute('data-os');
    ev.preventDefault();
    if (actie === 'verbind') { API.fase = 'onbekend'; tekenApi(); zoekApi().then(function () { tekenApi(); startLaden(); }); return; }
    var i = kaartIndex(knop);
    if (i < 0) { return; }
    var p = paneel(i), it = itemEl(knop), sid = it ? it.getAttribute('data-os-sid') : '';
    if (knop.disabled) { return; }
    if (actie === 'start') { start(i); }
    else if (actie === 'verder') { draai(i); }
    else if (actie === 'opnieuw-alles') { p.bevestig = true; teken(i); }
    else if (actie === 'opnieuw-alles-nee') { p.bevestig = false; teken(i); }
    else if (actie === 'opnieuw-alles-ja') { wisId(KAARTEN[i].sleutel); p.fase = 'rust'; p.analyse = null; p.bevestig = false; start(i); }
    else if (actie === 'oordeel-correct' || actie === 'oordeel-incorrect') {
      itemActie(i, sid, 'beoordeling', { oordeel: actie === 'oordeel-correct' ? 'correct' : 'incorrect', door: doorNaam() }, sidSummaryId(sid));
    } else if (actie === 'aanpassen') { p.form = { sid: sid, soort: 'aanpassen' }; p.open[sid] = true; p.focus = 'os-tekst'; teken(i); }
    else if (actie === 'opnieuw') { p.form = { sid: sid, soort: 'opnieuw' }; p.open[sid] = true; p.focus = 'os-reden'; teken(i); }
    else if (actie === 'form-annuleer') { p.form = null; p.focus = sidSummaryId(sid); teken(i); }
    else if (actie === 'aanpassen-opslaan') {
      var tx = it.querySelector('.os-tekst'), to = it.querySelector('.os-toel');
      var tekst = tx ? tx.value.trim() : '';
      if (!tekst) { p.itemFout[sid] = 'Vul de tekst van de eis in.'; teken(i); return; }
      var body = { tekst: tekst, door: doorNaam() };
      if (to && to.value.trim()) { body.toelichting = to.value.trim(); }
      itemActie(i, sid, 'aanpassing', body, sidSummaryId(sid));
    } else if (actie === 'opnieuw-verstuur') {
      var re = it.querySelector('.os-reden');
      var reden = re ? re.value.trim() : '';
      if (!reden) { p.form = { sid: sid, soort: 'opnieuw' }; p.itemFout[sid] = 'Schrijf kort op waarom de eis niet klopt. De AI gebruikt dat als aanwijzing.'; teken(i); return; }
      itemActie(i, sid, 'opnieuw', { toelichting: reden, door: doorNaam() }, sidSummaryId(sid));
    } else if (actie === 'herhaal') {
      var s = lijstVan(p.analyse && p.analyse.suggesties).filter(function (x) { return x.id === sid; })[0];
      var lf = s ? laatsteFout(s) : null;
      itemActie(i, sid, 'opnieuw', { toelichting: (lf && lf.heranalyseVerzoek) || 'Opnieuw proberen na een fout.', door: doorNaam() }, sidSummaryId(sid));
    } else if (actie === 'eisen') {
      vraag('GET', '/api/analyses/' + enc(p.analyse.id) + '/eisen').then(function (l) { p.eisen = lijstVan(l); teken(i); },
        function (e) { p.eisen = null; p.fout = foutTekst(e); teken(i); });
    }
  }
  function wijzig(ev) {
    var t = ev.target;
    if (!t || !t.getAttribute) { return; }
    if (t.id === 'os-naam') {
      NAAM = t.value; var o = opslag(); o.naam = NAAM; schrijfOpslag(o); return;
    }
    var k = t.getAttribute('data-os-keuze');
    if (k) {
      var i = kaartIndex(t);
      if (i < 0) { return; }
      var p = paneel(i);
      p.keuzes[k] = t.value;
      p.focus = t.id;
      teken(i);
    }
  }
  function open(ev) {
    var d = ev.target;
    if (!d || !d.getAttribute) { return; }
    var sid = d.getAttribute('data-os-sid');
    var i = kaartIndex(d);
    if (i < 0) { return; }
    var p = paneel(i);
    if (sid != null) { if (d.open) { p.open[sid] = true; } else { delete p.open[sid]; } return; }
    var g = d.getAttribute('data-os-groep');
    if (g) { p.groepOpen[g] = !!d.open; }
  }

  function startLaden() {
    KAARTEN.forEach(function (k, i) { laadBewaard(i); });
  }
  function koppel(el, state) {
    if (!el || !state || state.ingang === 'zelf') { return; }
    HUIDIG = state;
    var knoppen = el.querySelector && el.querySelector('#os-sectie');
    if (!knoppen) { return; }
    if (el.__osL) {
      el.removeEventListener('click', el.__osL.klik);
      el.removeEventListener('change', el.__osL.wijzig);
      el.removeEventListener('toggle', el.__osL.open, true);
    }
    el.__osL = { klik: klik, wijzig: wijzig, open: open };
    el.addEventListener('click', klik);
    el.addEventListener('change', wijzig);
    el.addEventListener('toggle', open, true);
    KAARTEN.forEach(function (k, i) { var p = paneel(i); bepaalStale(i); if (p.fase === 'klaar') { teken(i); } });
    if (API.fase === 'ok' || API.fase === 'geen') { tekenApi(); startLaden(); return; }
    zoekApi().then(function () { tekenApi(); startLaden(); });
  }

  CS.onsSysteem = {
    invoerVoor: invoerVoor,
    leveringsmodelVoor: leveringsmodelVoor,
    bestuurslaagVoor: bestuurslaagVoor,
    ontbreekt: ontbreekt,
    onmogelijk: onmogelijk,
    afdruk: afdruk,
    sectie: sectie,
    koppel: koppel,
    config: { gehosteBasis: GEHOSTE_BASIS }
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
