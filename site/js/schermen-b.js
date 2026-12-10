(function (root) {
  var CS = root.CS = root.CS || {};
  CS.schermen = CS.schermen || [];

  /* ---------- hulpfuncties ---------- */
  var esc = function (s) {
    if (CS.esc) { return CS.esc(s); }
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  };
  var VOLGORDE = ['seal4', 'seal3', 'seal2', 'seal1', 'seal0', 'uitzoeken'];
  var RANG = { seal4: 4, seal3: 3, seal2: 2, seal1: 1, seal0: 0, uitzoeken: -1 };
  var FALLBACK_LABEL = { seal4: 'SEAL-4', seal3: 'SEAL-3', seal2: 'SEAL-2', seal1: 'SEAL-1', seal0: 'SEAL-0', uitzoeken: 'Eerst uitzoeken' };
  var DISCLAIMER = 'Concept, opgesteld met behulp van AI. Nog niet getoetst door een jurist. Geen juridisch advies.';

  function regels() { return CS.regels || {}; }
  function lijstVan(x) { return Array.isArray(x) ? x : []; }

  function niveauInfo(id) {
    var lijst = lijstVan(regels().niveaus);
    for (var i = 0; i < lijst.length; i++) {
      if (lijst[i].id === id) { return lijst[i]; }
    }
    return { id: id, label: FALLBACK_LABEL[id] || String(id), naam: '', uitleg: '', maatregelen: null, rang: RANG[id] };
  }
  function rang(id) {
    var r = RANG[id];
    if (r === undefined) { var n = niveauInfo(id); r = typeof n.rang === 'number' ? n.rang : -1; }
    return r;
  }
  function niveauId(x) { return x && typeof x === 'object' ? x.niveau : x; }
  function niveauLabelHtml(id) {
    var n = niveauInfo(id);
    return '<span class="label label--' + esc(id) + '">' + esc(n.label) + '</span>';
  }
  function soortInfo(id) {
    var l = lijstVan(regels().gegevenssoorten);
    for (var i = 0; i < l.length; i++) { if (l[i].id === id) { return l[i]; } }
    return { id: id, label: String(id || 'Onbekend'), uitleg: '' };
  }
  function soortLabel(id) { return soortInfo(id).label; }
  function aantalTekst(n, een, meer) { return n + ' ' + (n === 1 ? een : meer); }
  function maatregelenTekst(n) {
    return typeof n === 'number' ? aantalTekst(n, 'maatregel', 'maatregelen') : 'nog niet te bepalen';
  }
  function maatregelenRegel(n) {
    if (n === 0) { return 'Op dit niveau gelden alleen de wettelijke eisen.'; }
    return maatregelenTekst(n) + ' uit de SVB-maatregelenbibliotheek (concept)';
  }
  function kolommenVan(state) { return lijstVan(state && state.kolommen); }

  /* bind: verwijdert een eerdere listener met dezelfde sleutel (koppel kan opnieuw worden aangeroepen) */
  function bind(el, sleutel, type, fn) {
    el.__csB = el.__csB || {};
    var k = sleutel + ':' + type;
    if (el.__csB[k]) { el.removeEventListener(type, el.__csB[k]); }
    el.__csB[k] = fn;
    el.addEventListener(type, fn);
  }
  function dichtstbij(target, selector, el) {
    var t = target;
    while (t && t !== el) {
      if (t.matches && t.matches(selector)) { return t; }
      t = t.parentNode;
    }
    return null;
  }

  /* ================= SCHERM biv ================= */
  function usedSoorten(state) {
    var groepen = state.groepen || {};
    var uit = [];
    lijstVan(regels().gegevenssoorten).forEach(function (s) { if (groepen[s.id]) { uit.push(s.id); } });
    Object.keys(groepen).forEach(function (id) { if (uit.indexOf(id) < 0) { uit.push(id); } });
    return uit;
  }

  function voorlopigNiveau(state, soort) {
    var groep = (state.groepen || {})[soort];
    var res = null;
    try {
      res = CS.indeling.niveauVoorGroep((state.aankoop || {}).kritikaliteit, groep, soort);
    } catch (e) { res = null; }
    return res || { niveau: 'uitzoeken', redenen: [] };
  }
  function voorlopigHtml(res) {
    var n = niveauInfo(res.niveau);
    var h = '<p><strong>Voorlopig niveau:</strong> ' + niveauLabelHtml(res.niveau) + ' ' + esc(n.naam) + '</p>';
    var r = lijstVan(res.redenen);
    if (r.length) {
      h += '<ul class="lijst">' + r.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>';
    }
    return h;
  }
  function statusHtml(groep) {
    if (groep && groep.aangepast) {
      return '<span class="label label--neutraal">Door u aangepast</span> ' +
        '<button type="button" class="knop knop--link knop--klein" data-actie="voorstel">Terug naar voorstel</button>';
    }
    return '<span class="label label--neutraal">Voorstel</span>';
  }
  function schaalTekst(score) {
    var l = lijstVan(regels().bivSchaal);
    for (var i = 0; i < l.length; i++) { if (l[i].score === score) { return l[i].label; } }
    return '';
  }
  function gekozenTekst(waarde) {
    if (waarde == null) { return 'Gekozen: Weet ik niet. Deze gegevens komen bij \'Eerst uitzoeken\'.'; }
    return 'Gekozen: ' + waarde + ' - ' + schaalTekst(waarde);
  }
  function schaalHtml(soort, veld, titel, uitleg, waarde) {
    var naam = veld + '-' + soort;
    var h = '<fieldset class="schaal" id="biv-' + esc(naam) + '">' +
      '<legend class="keuzegroep__legenda">' + esc(titel) + '</legend>' +
      '';
    lijstVan(regels().bivSchaal).forEach(function (s) {
      var tekst = s.score + ' - ' + s.label;
      h += '<label class="schaal__optie" title="' + esc(tekst) + '" aria-label="' + esc(tekst) + '">' +
        '<input type="radio" id="' + esc(naam) + '-' + s.score + '" name="' + esc(naam) + '" value="' + s.score + '" data-veld="' + veld + '" data-soort="' + esc(soort) + '"' +
        (waarde === s.score ? ' checked' : '') + '><span>' + s.score + '</span></label>';
    });
    h += '<label class="schaal__optie" title="Weet ik niet" aria-label="Weet ik niet">' +
      '<input type="radio" id="' + esc(naam) + '-weet-niet" name="' + esc(naam) + '" value="" data-veld="' + veld + '" data-soort="' + esc(soort) + '"' +
      (waarde == null ? ' checked' : '') + '><span>Weet ik niet</span></label>';
    h += '</fieldset>';
    return h;
  }
  function vHtml(soort, waarde) {
    var naam = 'v-' + soort;
    var h = '<fieldset class="keuzegroep" id="biv-' + esc(naam) + '">' +
      '<legend class="keuzegroep__legenda">Vertrouwelijkheid: hoe erg is het als de gegevens uitlekken?</legend>';
    lijstVan(regels().vNiveaus).forEach(function (v) {
      h += '<label class="radio"><input type="radio" name="' + esc(naam) + '" value="' + esc(v.id) +
        '" data-veld="v" data-soort="' + esc(soort) + '"' + (waarde === v.id ? ' checked' : '') + '>' +
        '<span>' + esc(v.label) + '</span>' +
        (v.uitleg ? '<span class="radio__uitleg">' + esc(v.uitleg) + '</span>' : '') + '</label>';
    });
    return h + '</fieldset>';
  }
  function bivKaart(state, soort) {
    var groep = state.groepen[soort] || {};
    var info = soortInfo(soort);
    var namen = kolommenVan(state).filter(function (k) { return k.soort === soort; });
    var h = '<div class="kaart kaart--uitgangspunt" data-soort="' + esc(soort) + '">' +
      '<div class="kaart__kop"><h3 class="kaart__titel">' + esc(info.label) + '</h3>' +
      '<span data-status="1">' + statusHtml(groep) + '</span></div>' +
      '<div class="kaart__inhoud">';
    h += '<p class="toelichting">' + esc(aantalTekst(namen.length, 'gegeven', 'gegevens')) + ' in deze groep.</p>';
    h += schaalHtml(soort, 'b', 'Beschikbaarheid: hoe erg is het als de gegevens er niet zijn?',
      'Denk aan een storing of verlies van de gegevens.', groep.b == null ? null : groep.b);
    h += schaalHtml(soort, 'i', 'Integriteit: hoe erg is het als de gegevens niet kloppen?',
      'Denk aan fouten of onjuiste wijzigingen.', groep.i == null ? null : groep.i);
    h += vHtml(soort, groep.v);
    h += '</div><div class="kaart__voet" data-voorlopig="1" aria-live="polite">' +
      voorlopigHtml(voorlopigNiveau(state, soort)) + '</div></div>';
    return h;
  }

  /* ================= SCHERM indeling ================= */
  function berekendId(e) { return niveauId(e && e.berekend) || (e && e.kolom && e.kolom.berekend) || ''; }

  function ontbreektLijst(state) {
    var punten = [];
    var onbekendeSoort = kolommenVan(state).filter(function (k) { return !k.soort || k.soort === 'onbekend'; });
    if (onbekendeSoort.length) {
      punten.push({ tekst: aantalTekst(onbekendeSoort.length, 'gegeven heeft', 'gegevens hebben') + ' nog geen soort.', doel: 'gegevens', linkTekst: 'Ga naar Gegevens' });
    }
    var groepen = state.groepen || {};
    var bivOnbekend = Object.keys(groepen).filter(function (s) {
      var g = groepen[s];
      return s !== 'onbekend' && g && (g.b == null || g.i == null || g.v === 'onbekend' || !g.v);
    });
    if (bivOnbekend.length) {
      punten.push({ tekst: 'Bij ' + bivOnbekend.map(function (s) { return soortLabel(s); }).join(', ') + ' is een score niet ingevuld.', doel: 'onboarding', linkTekst: 'Ga naar Onboarding' });
    }
    return punten;
  }
  function ontbreektHtml(state) {
    var p = ontbreektLijst(state);
    if (!p.length) {
      return '<p>Voor deze gegevens ontbreekt iets. Bekijk per gegeven bij \'Waarom?\' wat er ontbreekt.</p>';
    }
    return '<ul class="lijst">' + p.map(function (x) {
      return '<li>' + esc(x.tekst) + ' <a href="#" data-ga="' + esc(x.doel) + '">' + esc(x.linkTekst) + '</a></li>';
    }).join('') + '</ul>';
  }

  var openVerplaats = {};
  var uitgangspuntenOpen = true;

  function zorgKrit(state) {
    state.aankoop = state.aankoop || {};
    if (!state.aankoop.kritikaliteit || state.aankoop.kritikaliteit === 'onbekend') {
      var sk = null;
      try { sk = CS.indeling.standaardKritikaliteit(state); } catch (e) { sk = null; }
      state.aankoop.kritikaliteit = sk && sk !== 'onbekend' ? sk : 'kern';
      state.aankoop.kritAangepast = false;
    }
  }
  function vastgesteldVan(state) {
    var o = ((state || {}).aankoop || {}).organisatie, v = null;
    try { v = o && CS.consensus ? CS.consensus.vastgesteld(o) : null; } catch (e) { v = null; }
    return v && v.soorten ? v : null;
  }
  // Het ene ingeklapte blok per stap met alles wat secundair is.
  function meerHtml(inhoud, open) {
    if (!inhoud) return '';
    if (typeof CS.meerHtml === 'function' && !open) return CS.meerHtml(inhoud);
    return '<details class="uitklap meer" data-sleutel="meer"' + (open ? ' open' : '') + '><summary>Meer</summary>' + inhoud + '</details>';
  }
  var ONBOARDING_MELDING = 'Uw organisatie heeft nog geen onboarding gedaan. Deze indeling moet eerst door juristen worden nagekeken.';
  function onboardingMelding(state) {
    return vastgesteldVan(state) ? '' : '<div class="melding melding--waarschuwing"><p>' + esc(ONBOARDING_MELDING) + '</p></div>';
  }
  function standaardBiv(id) { try { return CS.indeling.bivVoorstel(id); } catch (e) { return {}; } }
  function wijktAf(g, sd) { return !!g && (g.b !== sd.b || g.i !== sd.i || g.v !== sd.v); }
  function kritWijktAf(state) {
    var sk = null;
    try { sk = CS.indeling.standaardKritikaliteit(state); } catch (e) { sk = null; }
    return !!sk && sk !== 'onbekend' && (state.aankoop || {}).kritikaliteit !== sk;
  }

  function kolomRij(state, e, berekendNiveau) {
    var k = e.kolom || {};
    var kid = k.id;
    var verpl = state.verplaatsingen && state.verplaatsingen[kid];
    var open = !!verpl || !!openVerplaats[kid];
    var redenen = lijstVan(e.redenen);
    var h = '<tr data-kolom="' + esc(kid) + '"><th scope="row" data-l="Gegeven">' + esc(k.naam) +
      (verpl ? '<span class="verplaatst-tekst">verplaatst</span>' : '') + '</th>' +
      '<td data-l="Soort">' + esc(soortLabel(k.soort)) + '</td>' +
      '<td data-l="Reden" class="tabel__reden" title="' + esc(redenen.join(' ')) + '"><span>' + (redenen.length ? esc(redenen.join(' ')) : 'Geen reden vastgelegd.') + '</span></td>' +
      '<td class="tabel__actie"><button type="button" class="knop knop--secundair knop--klein" data-actie="verplaats" data-kolom="' + esc(kid) +
      '" data-berekend="' + esc(berekendNiveau) + '" aria-expanded="' + open + '" aria-controls="verplaats-rij-' + esc(kid) + '">Verplaats<span class="verborgen"> ' + esc(k.naam) + '</span></button></td></tr>';
    if (open) {
      h += '<tr class="tabel__open" id="verplaats-rij-' + esc(kid) + '"><td colspan="4">' + verplaatsHtml(state, kid, berekendNiveau) + '</td></tr>';
    }
    return h;
  }
  function verplaatsHtml(state, kid, berekend) {
    var verpl = (state && state.verplaatsingen && state.verplaatsingen[kid]) || null;
    var gekozen = verpl && verpl.niveau ? verpl.niveau : (berekend || '');
    var lager = !!verpl && rang(gekozen) < rang(berekend);
    var h = '<div class="verplaats"><div class="veld"><label class="veld__label" for="verplaats-' + esc(kid) + '">Naar welk niveau wilt u dit gegeven verplaatsen?</label>' +
      '<select class="keuze" id="verplaats-' + esc(kid) + '" data-kolom="' + esc(kid) + '" data-berekend="' + esc(berekend) + '">';
    var opties = ['seal4', 'seal3', 'seal2', 'seal1', 'seal0'];
    if (berekend === 'uitzoeken') { opties.push('uitzoeken'); }
    opties.forEach(function (n) {
      var inf = niveauInfo(n);
      var tekst = inf.label + (n === berekend ? ' (voorstel)' : '');
      h += '<option value="' + n + '"' + (n === gekozen ? ' selected' : '') + '>' + esc(tekst) + '</option>';
    });
    h += '</select></div>';
    if (lager) {
      h += '<div class="veld" id="veld-reden-' + esc(kid) + '"><label class="veld__label" for="reden-' + esc(kid) + '">Waarom mag dit lager?</label>' +
        '<input class="invoer" type="text" id="reden-' + esc(kid) + '" data-reden="' + esc(kid) + '" value="' + esc(verpl.reden || '') + '"></div>';
    } else if (verpl) {
      h += '<div class="veld"><label class="veld__label" for="reden-' + esc(kid) + '">Reden (niet verplicht)</label>' +
        '<input class="invoer" type="text" id="reden-' + esc(kid) + '" data-reden="' + esc(kid) + '" value="' + esc(verpl.reden || '') + '"></div>';
    }
    if (verpl) {
      h += '<button type="button" class="knop knop--link knop--klein" data-actie="terug" data-kolom="' + esc(kid) + '">Terug naar voorstel</button>';
    }
    return h + '</div>';
  }
  function gegevensTabel(state, lijst, id) {
    return '<div class="tabelwrap"><table class="tabel tabel--gegevens"><caption class="verborgen">Gegevens met niveau ' + esc(niveauInfo(id).label) + '</caption>' +
      '<thead><tr><th scope="col">Gegeven</th><th scope="col">Soort</th><th scope="col">Reden</th><th scope="col"><span class="verborgen">Actie</span></th></tr></thead><tbody>' +
      lijst.map(function (e) { return kolomRij(state, e, berekendId(e) || id); }).join('') + '</tbody></table></div>';
  }

  function compartimentHtml(state, c) {
    var id = niveauId(c.niveau) || c.niveau;
    var info = c.info && c.info.label ? c.info : niveauInfo(id);
    var lijst = lijstVan(c.kolommen);
    var h = '<div class="kaart kaart--' + esc(id) + '" id="comp-' + esc(id) + '">' +
      '<div class="kaart__kop"><h3 class="kaart__titel">' + niveauLabelHtml(id) + (id === 'uitzoeken' ? ' ' + esc(info.naam || '') : '') + '</h3></div><div class="kaart__inhoud">';
    if (info.uitleg) { h += '<p class="kaart__uitleg">' + esc(info.uitleg) + '</p>'; }
    if (id === 'uitzoeken') {
      h += '<div class="melding melding--waarschuwing">' + ontbreektHtml(state) + '</div>' +
        '<div class="knoppenrij print-verberg"><button type="button" class="knop knop--secundair knop--klein" data-actie="voorlopig">Zet voorlopig op het hoogste niveau</button></div>';
    }
    if (c.losgekoppeld) { h += '<p class="kaart__uitleg">' + esc('Gegevens van een combinatie die hier blijven, zijn losgekoppeld: alleen een pseudoniem, geen koppelsleutel naar het hoogste compartiment.') + '</p>'; }
    var eerste = lijst.slice(0, 8), rest = lijst.slice(8);
    h += gegevensTabel(state, eerste, id);
    if (rest.length) {
      var restOpen = rest.some(function (e) { var q = e.kolom && e.kolom.id; return openVerplaats[q] || (state.verplaatsingen && state.verplaatsingen[q]); });
      h += '<details class="uitklap" data-sleutel="rest-' + esc(id) + '"' + (restOpen ? ' open' : '') + '><summary>Toon alle gegevens</summary>' + gegevensTabel(state, rest, id) + '</details>';
    }
    return h + '</div></div>';
  }

  function vergelijkingHtml(sm, state) {
    if (!sm || !sm.hoogste || !sm.totaal) { return ''; }
    var hoog = niveauInfo(sm.hoogste);
    var delen = [];
    VOLGORDE.forEach(function (n) {
      var aantal = (sm.perNiveau || {})[n];
      if (!aantal || n === 'uitzoeken') { return; }
      var inf = niveauInfo(n);
      delen.push(aantalTekst(aantal, 'gegeven', 'gegevens') + ' ' + inf.label +
        (typeof inf.maatregelen === 'number' ? ' (' + inf.maatregelen + ')' : ''));
    });
    var zonder = 'Zonder splitsing: alle ' + sm.totaal + ' gegevens onder ' + hoog.label +
      (typeof hoog.maatregelen === 'number' ? ' met ' + hoog.maatregelen + ' maatregelen' : '') + '.';
    var met = 'Met splitsing: ' + delen.join(', ') + '.';
    return '<div class="melding melding--info">' +
      '<p>' + esc(zonder) + '</p><p>' + esc(met) + '</p></div>';
  }

  function matrixHtml() {
    return '<p>Wij kijken naar het soort gegevens, naar combinaties van gegevens die samen misbruik mogelijk maken en naar de afspraken van uw organisatie.</p>' +
      '<p>Dit doen wij met vaste regels. Er is geen taalmodel bij betrokken.</p>' +
      '<p>Het hoogste niveau dat nodig is, telt.</p>';
  }

  function haalIndeling(state) {
    var comps = [], sm = null;
    try {
      comps = lijstVan(CS.sjabloon && CS.sjabloon.compartimenten ? CS.sjabloon.compartimenten(state) : CS.indeling.compartimenten(state));
    } catch (e) { comps = []; }
    try { sm = CS.indeling.samenvatting(state); } catch (e2) { sm = null; }
    return { comps: comps, sm: sm };
  }

  function splitsFeiten(f) {
    var delen = [aantalTekst(f.contracten, 'contract', 'contracten')];
    if (f.leveranciers > 1) { delen.push(f.leveranciers + ' leveranciers'); }
    delen.push(lijstVan(f.gegevens).map(function (g) { return g.aantal + ' op ' + niveauInfo(g.niveau).label; }).join(', '));
    delen.push(maatregelenTekst(f.maatregelen) + ' (SVB-bibliotheek, concept)');
    return delen.join(', ');
  }
  function splitsHtml(state) {
    var adv = null;
    try { adv = CS.sjabloon.splitsAdvies(state); } catch (e) { adv = null; }
    if (!adv) { return ''; }
    var H = niveauInfo(adv.hoogste);
    var keuze = state.splitsKeuze === 'hoogste' ? 'hoogste' : 'perceel';
    var perceel = lijstVan(adv.opties.perceel.gegevens).map(function (g) {
      var inf = niveauInfo(g.niveau);
      return inf.label + (typeof inf.maatregelen === 'number' ? ' (' + maatregelenTekst(inf.maatregelen) + ')' : '');
    }).join(', ');
    var opties = [
      ['hoogste', 'Eén contract op het hoogste niveau dat nodig is', 'Alle gegevens op ' + H.label + (typeof H.maatregelen === 'number' ? ' (' + maatregelenTekst(H.maatregelen) + ')' : '') + '.'],
      ['perceel', 'Eén contract met meerdere niveaus', perceel + '.']
    ];
    var h = '<fieldset class="keuzegroep" id="splitsadvies"><legend class="keuzegroep__legenda">Kies de opzet van uw contract</legend>';
    opties.forEach(function (o) {
      h += '<label class="radio"><input type="radio" name="splitsing" value="' + esc(o[0]) + '" data-splits="1"' + (keuze === o[0] ? ' checked' : '') + '>' +
        '<span class="radio__tekst"><span>' + esc(o[1]) + '</span><span class="radio__uitleg">' + esc(o[2]) + '</span></span></label>';
    });
    return h + '</fieldset>';
  }
  function zorgSplits(state, opnieuw) {
    try {
      var adv = CS.sjabloon.splitsAdvies(state);
      if (!adv) { if (state.splitsLog || state.splitsKeuze) { CS.sjabloon.kiesSplits(state, 'perceel'); } delete state.splitsKeuze; return; }
      if (state.splitsKeuze && state.splitsKeuze !== 'hoogste' && state.splitsKeuze !== 'perceel') { state.splitsKeuze = 'perceel'; opnieuw = true; }
      if (!state.splitsKeuze) { CS.sjabloon.kiesContract(state, CS.sjabloon.contractAdvies(state)); }
      else if (opnieuw) { CS.sjabloon.kiesContract(state, state.splitsKeuze); }
    } catch (e) { /* defensief */ }
  }

  // Bewaart scrollpositie en open/dicht-stand van alle <details>; herstelt die na een nieuwe weergave.
  function detailsSleutels(el) {
    var teller = {}, uit = [];
    Array.prototype.forEach.call(el.querySelectorAll('details'), function (d) {
      var k = d.getAttribute('data-sleutel') || d.id || ((d.closest && d.closest('.kaart') ? d.closest('.kaart').className : '') + '|' + d.className);
      teller[k] = (teller[k] || 0) + 1;
      uit.push({ d: d, k: k + '#' + teller[k] });
    });
    return uit;
  }
  function metBehoudStand(el, fn) {
    var stand = {};
    detailsSleutels(el).forEach(function (x) { stand[x.k] = x.d.open; });
    var y = root.pageYOffset || 0, x0 = root.pageXOffset || 0;
    fn();
    el = (el.ownerDocument && el.ownerDocument.getElementById('scherm')) || el;
    detailsSleutels(el).forEach(function (x) { if (stand[x.k] != null) { x.d.open = stand[x.k]; } });
    root.scrollTo(x0, y);
  }

  var indeling = {
    id: 'indeling', volgorde: 5, titel: 'Welk niveau past bij uw systeem?', kort: 'Indeling', inhoudBreed: true,
    // Op de voorstelweergave staan eigen knoppen (bevestigen of zelf kiezen); de gewone Volgende-knop vervalt dan.
    geenVolgende: function (state) { return gegevensSelectie(state) && !!CS.niveau; },
    // De gegevensroute eindigt in één niveau per systeem; de indeling in compartimenten blijft beschikbaar als renderCompartimenten.
    render: function (state) { return gegevensSelectie(state) ? voorstelHtml(state) : this.renderCompartimenten(state); },
    renderCompartimenten: function (state) {
      zorgKrit(state);
      try { CS.indeling.zorgVoorGroepen(state); } catch (e) { /* defensief */ }
      zorgSplits(state, false);
      var d = haalIndeling(state);
      var sm = d.sm || { totaal: kolommenVan(state).length, perNiveau: {}, hoogste: null, nietOpHoogste: 0, contracten: 0 };
      var h = '<p>Wij hebben uw gegevens ingedeeld in niveaus. Hoe hoger het niveau, hoe strenger de eisen in uw contract.</p>' + splitsHtml(state);
      var buitenN = lijstVan(CS.sjabloon && CS.sjabloon.buitenKolommen ? CS.sjabloon.buitenKolommen(state) : []).length;
      if (buitenN) { h += '<p>' + esc(aantalTekst(buitenN, 'gegeven blijft', 'gegevens blijven') + ' buiten de uitbesteding. Uw organisatie bewaart ' + (buitenN === 1 ? 'dit' : 'deze') + ' zelf.') + '</p>'; }
      if (!d.comps.length) {
        return h + '<div class="melding melding--waarschuwing"><p>Er zijn nog geen gegevens om in te delen.</p></div>';
      }
      // Bovenaan alleen wat nog niet duidelijk is; de rest staat ingeklapt per niveau.
      var onduidelijk = d.comps.filter(function (c) { return (niveauId(c.niveau) || c.niveau) === 'uitzoeken'; });
      var duidelijk = d.comps.filter(function (c) { return (niveauId(c.niveau) || c.niveau) !== 'uitzoeken'; });
      if (onduidelijk.length) {
        h += '<div class="kaartenrij kaartenrij--een">' + onduidelijk.map(function (c) { return compartimentHtml(state, c); }).join('') + '</div>';
      }
      h += duidelijk.map(function (c) {
        var id = niveauId(c.niveau) || c.niveau;
        return '<details class="uitklap" data-sleutel="niveau-' + esc(id) + '"><summary>' + esc(niveauInfo(id).label) + '</summary>' +
          '<div class="kaartenrij kaartenrij--een">' + compartimentHtml(state, c) + '</div></details>';
      }).join('');
      h += '<details class="uitklap" data-sleutel="hoe"><summary>Hoe komen wij aan deze indeling?</summary>' + matrixHtml() + '</details>';
      return h;
    },
    koppel: function (el, state, app) {
      if (gegevensSelectie(state)) { voorstelKoppel(el, state, app); return; }
      function gaVerder() { metBehoudStand(el, function () { app.bewaar(); app.herteken(); }); }
      bind(el, 'indeling', 'change', function (ev) {
        var sel = ev.target;
        if (sel && sel.getAttribute && sel.getAttribute('data-splits')) {
          try { CS.sjabloon.kiesSplits(state, sel.value); } catch (e) { /* defensief */ }
          gaVerder();
          return;
        }
        if (!sel || !sel.matches || !sel.matches('select[data-kolom]')) { return; }
        var kid = sel.getAttribute('data-kolom');
        var berekend = sel.getAttribute('data-berekend');
        state.verplaatsingen = state.verplaatsingen || {};
        if (sel.value === berekend) {
          delete state.verplaatsingen[kid];
        } else {
          var oud = state.verplaatsingen[kid];
          state.verplaatsingen[kid] = { niveau: sel.value, reden: oud && oud.reden ? oud.reden : '' };
        }
        gaVerder();
      });
      bind(el, 'indeling', 'input', function (ev) {
        var inp = ev.target;
        if (!inp || !inp.getAttribute || !inp.getAttribute('data-reden')) { return; }
        var kid = inp.getAttribute('data-reden');
        if (state.verplaatsingen && state.verplaatsingen[kid]) {
          state.verplaatsingen[kid].reden = inp.value;
          app.bewaar();
        }
      });
      bind(el, 'indeling', 'click', function (ev) {
        var t = ev.target;
        var ga = dichtstbij(t, '[data-ga]', el);
        if (ga) { ev.preventDefault(); app.gaNaar(ga.getAttribute('data-ga')); return; }
        var vp = dichtstbij(t, '[data-actie="verplaats"]', el);
        if (vp) {
          ev.preventDefault();
          var q = vp.getAttribute('data-kolom');
          var rij = dichtstbij(vp, 'tr', el);
          var volg = rij && rij.nextElementSibling;
          var staatOpen = !!(volg && volg.classList.contains('tabel__open'));
          if (!staatOpen) { openVerplaats[q] = true; }
          else if (!(state.verplaatsingen && state.verplaatsingen[q])) { openVerplaats[q] = false; }
          else { return; }
          if (staatOpen) { volg.parentNode.removeChild(volg); vp.setAttribute('aria-expanded', 'false'); return; }
          var nieuwe = el.ownerDocument.createElement('tbody');
          nieuwe.innerHTML = '<tr class="tabel__open" id="verplaats-rij-' + esc(q) + '"><td colspan="4">' + verplaatsHtml(state, q, vp.getAttribute('data-berekend')) + '</td></tr>';
          rij.parentNode.insertBefore(nieuwe.firstChild, rij.nextSibling);
          vp.setAttribute('aria-expanded', 'true');
          var z = el.ownerDocument.getElementById('verplaats-' + q);
          if (z) { try { z.focus({ preventScroll: true }); } catch (e1) { z.focus(); } }
          return;
        }
        var vl = dichtstbij(t, '[data-actie="voorlopig"]', el);
        if (vl) {
          ev.preventDefault();
          state.verplaatsingen = state.verplaatsingen || {};
          haalIndeling(state).comps.forEach(function (c) {
            if ((niveauId(c.niveau) || c.niveau) !== 'uitzoeken') { return; }
            lijstVan(c.kolommen).forEach(function (e) {
              var q = e.kolom && e.kolom.id;
              if (q != null) { state.verplaatsingen[q] = { niveau: 'seal4', reden: 'Voorlopig, soort nog onbekend.' }; }
            });
          });
          zorgSplits(state, true);
          gaVerder();
          return;
        }
        var terug = dichtstbij(t, '[data-actie="terug"]', el);
        if (terug) {
          ev.preventDefault();
          var tk = terug.getAttribute('data-kolom');
          if (state.verplaatsingen) { delete state.verplaatsingen[tk]; }
          delete openVerplaats[tk];
          gaVerder();
        }
      });
    },
    valideer: function (state) {
      if (gegevensSelectie(state)) { return voorstelFouten(state); }
      var fouten = [];
      var verpl = state.verplaatsingen || {};
      if (!Object.keys(verpl).length) { return fouten; }
      var d = haalIndeling(state);
      d.comps.forEach(function (c) {
        lijstVan(c.kolommen).forEach(function (e) {
          var kid = e.kolom && e.kolom.id;
          var v = kid && verpl[kid];
          if (!v) { return; }
          var reden = String(v.reden || '').replace(/\s+/g, '');
          if (rang(v.niveau) < rang(berekendId(e)) && !reden) {
            fouten.push({ veldId: 'reden-' + kid, tekst: 'Vul in waarom \'' + (e.kolom.naam || kid) + '\' naar een lager niveau mag.' });
          }
        });
      });
      return fouten;
    }
  };

  /* ================= SCHERM resultaat ================= */
  function aanleveringTekst(state) {
    var delen = [];
    if (typeof CS.lichteRoute === 'function' && CS.lichteRoute(state)) return 'korte vragen (lichte route)';
    var b = state.bestand;
    if (b && b.bestandsnaam && b.soort !== 'handmatig') { delen.push(b.bestandsnaam); }
    if (lijstVan(state.gekozenItems).length || state.aanlevering === 'kiezen' || (b && b.soort === 'handmatig')) {
      delen.push('zelf gekozen');
    }
    return delen.length ? delen.join(' en ') : 'zelf gekozen';
  }
  function overzichtRij(naam, waarde, doel) {
    return '<div class="overzicht__rij"><dt>' + esc(naam) + '</dt><dd>' + esc(waarde) + '</dd>' +
      '<a href="#" class="overzicht__wijzig" data-ga="' + esc(doel) + '">Wijzig<span class="verborgen"> ' + esc(naam.toLowerCase()) + '</span></a></div>';
  }
  // Rij die ter plekke wordt aangepast.
  function bewerkRij(naam, waarde, sleutel, paneel) {
    var open = bewerkOpen === sleutel;
    return '<div class="overzicht__rij"><dt>' + esc(naam) + '</dt><dd>' + esc(waarde) + '</dd>' +
      '<a href="#" class="overzicht__wijzig" id="wijzig-' + esc(sleutel) + '" data-bewerk="' + esc(sleutel) + '" aria-expanded="' + open + '" aria-controls="bewerk-' + esc(sleutel) + '">Wijzig<span class="verborgen"> ' + esc(naam.toLowerCase()) + '</span></a>' +
      (open ? '<dd class="overzicht__bewerk" id="bewerk-' + esc(sleutel) + '">' + paneel + '</dd>' : '') + '</div>';
  }
  var bewerkOpen = '';
  var wijzigingMelding = null;
  var CONTRACT_LABEL = { hoogste: 'Eén contract op het hoogste niveau dat nodig is', perceel: 'Eén contract met meerdere niveaus' };
  function tijdTekst(d) { return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  function tenderLabelVan(id) {
    if (id === 'anders') { return 'Anders'; }
    var l = (Array.isArray(CS.tendersoorten) ? CS.tendersoorten : []).filter(function (x) { return x.id === id; })[0];
    return l ? (l.label || l.naam || l.id) : '';
  }
  function kenmerkLabels(a) {
    var ids = Array.isArray(a.kenmerken) ? a.kenmerken : [];
    return ids.map(function (id) {
      var k = null;
      try { k = CS.verfijningen && CS.verfijningen.zoek(id); } catch (e) { k = null; }
      return (k && k.label) || id;
    });
  }
  function orgPaneel(a) {
    var gevonden = false;
    var h = '<div class="veld"><label class="veld__label" for="bewerk-organisatie-keuze">Organisatie</label><select class="keuze" id="bewerk-organisatie-keuze">';
    ((CS.organisaties && CS.organisaties.groepen) || []).forEach(function (g) {
      h += '<optgroup label="' + esc(g.label) + '">' + lijstVan(g.namen).map(function (n) {
        var sel = n === a.organisatie && !gevonden;
        if (sel) { gevonden = true; }
        return '<option value="' + esc(g.id + '|' + n) + '"' + (sel ? ' selected' : '') + '>' + esc(n) + '</option>';
      }).join('') + '</optgroup>';
    });
    if (!gevonden && a.organisatie) { h += '<option value="|' + esc(a.organisatie) + '" selected>' + esc(a.organisatie) + '</option>'; }
    return h + '</select></div>';
  }
  function tenderPaneel(a) {
    var lijst = Array.isArray(CS.tendersoorten) ? CS.tendersoorten : [];
    var groepen = [], per = {};
    lijst.forEach(function (t) { var g = t.groep || ''; if (!per[g]) { per[g] = []; groepen.push(g); } per[g].push(t); });
    var h = '<div class="veld"><label class="veld__label" for="bewerk-tender-keuze">Tendersoort</label><select class="keuze" id="bewerk-tender-keuze">' +
      '<option value="anders"' + (a.tender === 'anders' ? ' selected' : '') + '>Anders</option>';
    groepen.forEach(function (g) {
      var o = per[g].map(function (t) { return '<option value="' + esc(t.id) + '"' + (a.tender === t.id ? ' selected' : '') + '>' + esc(t.label || t.naam || t.id) + '</option>'; }).join('');
      h += g ? '<optgroup label="' + esc(g) + '">' + o + '</optgroup>' : o;
    });
    return h + '</select></div>';
  }
  function kenmerkPaneel(a) {
    var v = { tender: [], groep: [], algemeen: [] };
    try { if (a.tender && CS.verfijningen) { v = a.tender === 'anders' ? { tender: [], groep: [], algemeen: CS.verfijningen.algemeen || [] } : CS.verfijningen.voor(a.tender); } } catch (e) { /* defensief */ }
    var alle = v.tender.concat(v.groep, v.algemeen);
    if (!alle.length) { return ''; }
    return '<fieldset class="keuzegroep"><legend class="keuzegroep__legenda">Wat hoort erbij?</legend>' + alle.map(function (k, i) {
      var aan = Array.isArray(a.kenmerken) && a.kenmerken.indexOf(k.id) >= 0;
      return '<label class="vinkje"><input type="checkbox" id="bewerk-kenmerk-' + i + '" data-bewerk-kenmerk="' + esc(k.id) + '"' + (aan ? ' checked' : '') + '><span>' + esc(k.label) + '</span></label>';
    }).join('') + '</fieldset>';
  }
  function contractPaneel(state) {
    var keuze = state.splitsKeuze === 'hoogste' ? 'hoogste' : 'perceel';
    return '<fieldset class="keuzegroep"><legend class="keuzegroep__legenda">Kies de opzet van uw contract</legend>' + ['hoogste', 'perceel'].map(function (k) {
      return '<label class="radio"><input type="radio" name="bewerk-contract" id="bewerk-contract-' + k + '" value="' + k + '" data-bewerk-contract="1"' + (keuze === k ? ' checked' : '') + '><span class="radio__tekst"><span>' + esc(CONTRACT_LABEL[k]) + '</span></span></label>';
    }).join('') + '</fieldset>';
  }
  function overzichtHtml(state) {
    var a = state.aankoop || {};
    var adv = null;
    try { adv = CS.sjabloon.splitsAdvies(state); } catch (e) { adv = null; }
    var kl = kenmerkLabels(a).join(', ');
    var h = '<h2 class="tussenkop">Uw keuzes</h2><dl class="overzicht">' +
      bewerkRij('Organisatie', a.organisatie || 'Niet ingevuld', 'organisatie', orgPaneel(a)) +
      overzichtRij('Uitbesteding', a.naam || 'Niet ingevuld', 'aankoop') +
      bewerkRij('Tendersoort', tenderLabelVan(a.tender) || 'Niet ingevuld', 'tender', tenderPaneel(a)) +
      bewerkRij('Wat hoort erbij', kl || 'Niets gekozen', 'kenmerken', kenmerkPaneel(a) || '<p>Bij deze tendersoort zijn geen keuzes.</p>') +
      overzichtRij('Aanlevering', aanleveringTekst(state), 'aanleveren') +
      (adv ? bewerkRij('Indeling', CONTRACT_LABEL[state.splitsKeuze === 'hoogste' ? 'hoogste' : 'perceel'], 'contract', contractPaneel(state))
           : overzichtRij('Indeling', 'Eén contract', 'indeling')) + '</dl>';
    var m = wijzigingMelding;
    h += '<div id="sjabloon-melding" role="status">' + (m ? '<div class="melding melding--succes melding--opvallend"><p>' +
      esc('Nieuw sjabloon gemaakt om ' + tijdTekst(m.tijd) + '. Gewijzigd: ' + m.wat + '.') + '</p></div>' : '') + '</div>';
    return h;
  }
  function kritikaliteitLabel(id) {
    var l = lijstVan(regels().kritikaliteit);
    for (var i = 0; i < l.length; i++) { if (l[i].id === id) { return l[i].label; } }
    return id || 'Niet ingevuld';
  }
  function bronItem(b) {
    if (typeof b === 'string') { return '<li>' + esc(b) + '</li>'; }
    if (!b) { return ''; }
    var label = b.label || b.titel || b.naam || b.id || '';
    var url = String(b.url || '');
    var link = /^https?:\/\//i.test(url) ? ' (<a href="' + esc(url) + '" target="_blank" rel="noopener">' + esc(url) + '</a>)' : '';
    return '<li>' + esc(label) + link + '</li>';
  }
  function groepKop(tekst, uitleg) {
    return '<li class="eis__groep"><h4 class="eis__groepkop">' + esc(tekst) + '</h4><p>' + esc(uitleg) + '</p></li>';
  }
  function redenLijst(rijen) {
    return '<ul class="lijst">' + rijen.map(function (x) {
      return '<li><strong>' + esc(x.titel) + '</strong>: ' + esc(x.reden) + '</li>';
    }).join('') + '</ul>';
  }
  // Voorgestelde extra eisen (V9): alleen op de eerste kaart.
  function voorstellenHtml(state, c) {
    var l = (CS.sjabloon && typeof CS.sjabloon.voorstellen === 'function') ? CS.sjabloon.voorstellen(state) : [];
    if (!l.length) { return ''; }
    return '<details class="uitklap voorstellen" data-sleutel="voorstellen" open><summary>Misschien wilt u deze eisen er ook bij (' + l.length + ')</summary><ul class="eisen__lijst">' +
      l.map(function (v, i) {
        var e = voorstelVolledig(state, c, v.id) || { id: v.id, titel: v.titel, tekst: '', motivering: {} };
        if (v.reden && !e.reden) { e.reden = v.reden; }
        var li = eisRij(state, c, e, i, false, true).replace(/<\/li>$/, '');
        return li + (v.reden ? '<p class="eis__reden-voorstel"><strong>Waarom wij dit voorstellen:</strong> ' + esc(v.reden) + '</p>' : '') +
          '<div class="print-verberg"><button type="button" class="knop knop--secundair knop--klein" data-voorstel="' + (v.toegevoegd ? 'verwijder' : 'toevoegen') + '" data-eis-id="' + esc(v.id) + '">' +
          (v.toegevoegd ? 'Verwijderen' : 'Toevoegen') + '<span class="verborgen"> ' + esc(v.titel) + '</span></button></div></li>';
      }).join('') + '</ul></details>';
  }
  // De volledige eis (tekst en motivering) van een voorgestelde eis, alsof hij is toegevoegd.
  function voorstelVolledig(state, c, id) {
    var kopie = {};
    Object.keys(state).forEach(function (k) { kopie[k] = state[k]; });
    var aanp = {};
    Object.keys(state.aanpassingen || {}).forEach(function (k) { aanp[k] = state.aanpassingen[k]; });
    var tl = Array.isArray(aanp.toegevoegd) ? aanp.toegevoegd.slice() : [];
    if (tl.indexOf(id) < 0) { tl.push(id); }
    aanp.toegevoegd = tl;
    kopie.aanpassingen = aanp;
    var lijstE = [];
    try { lijstE = CS.sjabloon.eisen(kopie, c); } catch (e) { lijstE = []; }
    for (var i = 0; i < lijstE.length; i++) { if (lijstE[i].id === id) { var r = lijstE[i]; r.aftekenVerberg = true; return r; } }
    return null;
  }
  function sjabloonKaart(state, c, eerste) {
    var id = niveauId(c.niveau) || c.niveau;
    var info = c.info && c.info.label ? c.info : niveauInfo(id);
    var n = lijstVan(c.kolommen).length;
    var maatr = typeof info.maatregelen === 'number' ? info.maatregelen : niveauInfo(id).maatregelen;
    var h = '<div class="kaart kaart--' + esc(id) + '"><div class="kaart__kop"><h3 class="kaart__titel">' + niveauLabelHtml(id) + ' ' + esc(info.naam || '') + '</h3></div>' +
      '<div class="kaart__inhoud">' +
      (info.uitleg ? '<p class="kaart__uitleg"><strong>Wat dit voor uw contract betekent:</strong> ' + esc(info.uitleg) + '</p>' : '') +
      '<ul class="lijst"><li>' + esc(aantalTekst(n, 'gegeven', 'gegevens')) + '</li>' +
      '<li>' + esc(maatregelenRegel(maatr)) + '</li></ul>';
    var lijstE = (CS.sjabloon && typeof CS.sjabloon.eisen === 'function') ? CS.sjabloon.eisen(state, c) : [];
    if (lijstE.length) {
      var wetN = lijstE.filter(function (e) { return e.wettelijk; }).length;
      h += '<details class="uitklap eisen" data-sleutel="eisen-' + esc(id) + '"><summary>Eisen en motivering (' + lijstE.length + ')</summary>' + (lijstE.some(ondertekenbaar) ? aftekenaarHtml(state, id) : '') + '<ul class="eisen__lijst">' +
        lijstE.map(function (e, i) {
          var kop = '';
          if (wetN && i === 0) { kop = groepKop('Wettelijke ondergrens', 'Deze eisen volgen uit de wet en kunnen niet vervallen.'); }
          else if (wetN && i === wetN) { kop = groepKop('Overige eisen', 'Deze eisen kunt u aanpassen, met een onderbouwing.'); }
          return kop + eisRij(state, c, e, i, false);
        }).join('') + '</ul></details>';
    }
    if (eerste) { h += voorstellenHtml(state, c); }
    var uit = (CS.sjabloon && CS.sjabloon.afgevallen) ? CS.sjabloon.afgevallen(state, c) : [];
    if (uit.length) {
      h += '<details class="uitklap weggevallen" data-sleutel="weg-' + esc(id) + '"><summary>Weggevallen eisen (' + uit.length + ')</summary>' +
        '<p>Deze eisen passen niet bij dit niveau of bij wat u inkoopt. Bij elke eis staat waarom.</p>' + weggevallenLijst(c, uit) + '</details>';
    }
    var sv = (CS.sjabloon && CS.sjabloon.svbOverzicht) ? CS.sjabloon.svbOverzicht(state, c) : null;
    if (sv && sv.totaal) {
      h += '<details class="uitklap svbmaatregelen"><summary>SVB-maatregelen: ' + sv.opgenomen.length + ' van ' + sv.totaal + ' opgenomen</summary>' +
        '<p>De SVB-bibliotheek is een concept. Deze maatregelen zijn niet opgenomen. Bij elke maatregel staat waarom.</p>' +
        redenLijst(sv.nietOpgenomen.map(function (x) { return { titel: x.id + ' ' + x.titel, reden: x.reden }; })) + '</details>';
    }
    h += '<p class="print-verberg"><button type="button" class="knop knop--link knop--klein" data-actie="voorbeeld" data-niveau="' + esc(id) + '" aria-expanded="false" aria-controls="voorbeeld-' + esc(id) + '">Bekijk sjabloon</button> <span class="downloads__doel">Leest u het contract eerst op het scherm.</span></p>';
    h += '<div class="document" id="voorbeeld-' + esc(id) + '" hidden></div></div></div>';
    return h;
  }
  // Leren: bij het downloaden van het sjabloon, één keer per eis, tendersoort en organisatie.
  var geregistreerd = {};
  function registreerToevoegingen(state) {
    var a = (state && state.aankoop) || {};
    var l = state && state.aanpassingen && state.aanpassingen.toegevoegd;
    if (!Array.isArray(l) || !CS.leren || typeof CS.leren.registreerToevoeging !== 'function') { return; }
    var tt = (Array.isArray(CS.tendersoorten) ? CS.tendersoorten : []).filter(function (x) { return x.id === a.tender; })[0];
    l.forEach(function (eid) {
      var sleutel = [a.organisatie || '', a.tender || '', eid].join('|');
      if (geregistreerd[sleutel]) { return; }
      geregistreerd[sleutel] = true;
      CS.leren.registreerToevoeging({ organisatie: a.organisatie || '', tender: a.tender || '', groep: (tt && tt.groep) || '', eisId: eid });
    });
  }
  // Kantoor: zolang er wijzigingen bij het Kantoor liggen, zijn afdrukken en downloaden van het sjabloon uitgeschakeld.
  var kantoorBlok = false;
  function kUit() { return kantoorBlok ? ' disabled aria-disabled="true"' : ''; }
  var KANTOOR_ACTIES = { alles: 1, tender: 1, pve: 1, motivering: 1, download: 1, verantwoording: 1, print: 1 };
  function downloadRij(actie, id, tekst, doel) {
    return '<li><button type="button" class="knop knop--link knop--klein" data-actie="' + esc(actie) + '" data-niveau="' + esc(id) + '"' + (KANTOOR_ACTIES[actie] ? kUit() : '') + '>' + esc(tekst) + '</button> <span class="downloads__doel">' + esc(doel) + '</span></li>';
  }

  function ondertekenbaar(e) { return !!(e.aangepast || e.geleerd || e.toegevoegd || e.opgenomen || e.vervallen); }
  function eisRij(state, c, e, i, bewerk, voorstel) {
    var id = niveauId(c.niveau) || c.niveau;
    var uid = 'eis-' + id + '-' + i;
    var m = e.motivering || {};
    var h = '<li class="eis' + (e.vervallen ? ' eis--vervallen' : '') + (bewerk ? ' eis--bewerk' : '') + (voorstel ? ' eis--voorstel' : '') + '"' + (voorstel ? '' : ' data-niveau="' + esc(id) + '" data-eis="' + esc(e.id) + '" data-index="' + i + '"') + '>';
    h += '<h4 class="eis__kop">' + esc(voorstel ? '' : (e.vervallen ? 'Vervallen' : e.nr)) + (voorstel ? '' : ' ') + esc(e.titel) +
      (e.aangepast ? ' <span class="label label--neutraal">Aangepast</span>' : '') +
      (e.geleerd ? ' <span class="label label--neutraal">Geleerd</span>' : '') + '</h4>';
    if (bewerk) {
      var voorstel = voorstelEis(state, c, e.id) || e;
      h += '<div class="veld"><label for="' + uid + '-t">Eistekst</label><textarea id="' + uid + '-t" class="eis__tekst" rows="5">' + esc(e.tekst) + '</textarea></div>' +
        '<div class="veld"><label for="' + uid + '-m">Motivering</label><textarea id="' + uid + '-m" class="eis__motivering" rows="8">' +
        esc(e.motiveringVrij || CS.sjabloon.motiveringTekst(voorstel)) + '</textarea></div>' +
        '<div class="veld"><label class="eis__vervalt"><input type="checkbox" class="eis__vervalt-vink"' + (e.vervallen ? ' checked' : '') + (e.wettelijk ? ' disabled' : '') + '> Eis vervalt</label>' +
        (e.wettelijk ? '<p class="eis__wet">Deze eis volgt uit de wet en kan niet vervallen.</p>' : '') + '</div>' +
        '<div class="veld"><label for="' + uid + '-o">Onderbouwing van uw wijziging (verplicht)</label><textarea id="' + uid + '-o" class="eis__onderbouwing" rows="3">' + esc(e.onderbouwing || '') + '</textarea></div>' +
        '<fieldset class="keuzegroep eis__reden"><legend class="keuzegroep__legenda">Waarom past u deze eis aan?</legend>' +
        '<label class="radio"><input type="radio" name="' + uid + '-reden" value="rechtmatigheid"><span class="radio__tekst"><span>Rechtmatigheid (wet of regel)</span></span></label>' +
        '<label class="radio"><input type="radio" name="' + uid + '-reden" value="tender"><span class="radio__tekst"><span>Alleen voor deze tender of organisatie</span></span></label>' +
        '<p class="eis__fout" role="alert" hidden></p></fieldset>' +
        '<div class="knoppenrij print-verberg"><button type="button" class="knop knop--primair knop--klein" data-eisactie="opslaan">Opslaan</button>' +
        '<button type="button" class="knop knop--secundair knop--klein" data-eisactie="annuleer">Annuleren</button>' +
        (e.aangepast || e.geleerd ? '<button type="button" class="knop knop--link knop--klein" data-eisactie="terug">Terug naar voorstel</button>' : '') + '</div>';
    } else {
      h += '<div class="eis__tekst-weergave">' + (e.vervallen ? '<p><em>Deze eis is laten vervallen.</em></p>' : alineas(e.tekst)) + '</div>' +
        '<p class="eis__label">Motivering</p>';
      if (e.motiveringVrij) { h += alineas(e.motiveringVrij); }
      else {
        h += '<p><strong>Grondslag:</strong> ' + esc(m.grondslag) + '</p><p><strong>Feiten:</strong> ' + esc(m.feiten) + '</p>' +
          '<p><strong>Overweging:</strong> ' + esc(m.overweging) + '</p><p><strong>Conclusie:</strong> ' + esc(m.conclusie) + '</p>';
      }
      if (e.ondergrens) { h += wettelijkHtml(e); }
      if (e.onderbouwing) { h += '<p class="eis__onderbouwing-weergave"><strong>Onderbouwing van de afwijking:</strong> ' + esc(e.onderbouwing) + '</p>'; }
      if (e.bron) { h += '<p class="eis__bron"><small>Bron: ' + esc(e.bron) + '</small></p>'; }
      if (voorstel) { return h + '</li>'; }
      if (ondertekenbaar(e)) { h += aftekenHtml(e, uid); }
      h += '<div class="print-verberg"><button type="button" class="knop knop--secundair knop--klein knop--wijzig" data-eisactie="wijzig">' + PEN + 'Wijzig<span class="verborgen"> ' + esc(e.titel) + '</span></button>' +
        (e.opgenomen ? ' <button type="button" class="knop knop--link knop--klein" data-eisactie="weghalen">Weer weghalen<span class="verborgen"> ' + esc(e.titel) + '</span></button>' : '') +
        (e.geleerd ? ' <button type="button" class="knop knop--link knop--klein" data-eisactie="origineel">Terug naar origineel</button>' : '') + '</div>';
    }
    return h + '</li>';
  }
  var PEN = '<svg class="pen" aria-hidden="true" focusable="false" width="14" height="14" viewBox="0 0 16 16"><path fill="currentColor" d="M11.9 1.3a1.5 1.5 0 0 1 2.1 0l.7.7a1.5 1.5 0 0 1 0 2.1l-8.6 8.6-3.4.9a.5.5 0 0 1-.6-.6l.9-3.4zM3.8 10.6l-.5 1.8 1.8-.5 7.7-7.7-1.3-1.3z"/></svg> ';
  function wettelijkHtml(e) {
    var w = e.wetten && e.wetten.length ? e.wetten : [];
    var bron = w.length ? w.map(function (x) { return '<a href="#bronnen" class="bronlink">' + esc(x.naam) + '</a>'; }).join(', ') : '';
    return '<p class="eis__wettelijk">Wettelijk: ' + esc(String(e.ondergrens).replace(/\.$/, '')) + '.' + (bron ? ' Bron: ' + bron : '') + '</p>';
  }
  function aftekenHtml(e, uid) {
    var a = e.afgetekend;
    return '<div class="eis__aftekenen print-verberg"><label class="eis__afvink"><input type="checkbox" class="eis__afgetekend"' + (a ? ' checked' : '') + '> Afgetekend<span class="verborgen"> ' + esc(e.titel) + '</span></label></div>' +
      (a ? '<p class="eis__aftekening">' + esc(CS.sjabloon.aftekenRegel(a)) + '</p>' : '');
  }
  function functieKeuzeVan(w) {
    var f = String((w && w.functie) || '');
    if (w && w.keuze) { return w.keuze; }
    if (!f) { return ''; }
    return lijstVan(CS.sjabloon && CS.sjabloon.functies).indexOf(f) >= 0 ? f : 'anders';
  }
  function aftekenaarHtml(state, id) {
    var w = state.aftekenaar || {};
    var keuze = functieKeuzeVan(w);
    var anders = keuze === 'anders' ? (w.anders != null ? w.anders : w.functie || '') : '';
    return '<div class="aftekenaar print-verberg"><div class="veld"><label for="afn-' + id + '">Naam</label><input type="text" id="afn-' + id + '" class="invoer aftekenaar__naam" value="' + esc(w.naam || '') + '" autocomplete="name"></div>' +
      '<div class="veld"><label for="aff-' + id + '">Functie</label><select id="aff-' + id + '" class="keuze aftekenaar__functie"><option value="">Kies</option>' +
      lijstVan(CS.sjabloon && CS.sjabloon.functies).map(function (f) { return '<option value="' + esc(f) + '"' + (keuze === f ? ' selected' : '') + '>' + esc(f) + '</option>'; }).join('') +
      '<option value="anders"' + (keuze === 'anders' ? ' selected' : '') + '>Anders, namelijk</option></select></div>' +
      '<div class="veld aftekenaar__anders-veld"' + (keuze === 'anders' ? '' : ' hidden') + '><label for="afa-' + id + '">Anders, namelijk</label><input type="text" id="afa-' + id + '" class="invoer aftekenaar__anders" value="' + esc(anders) + '"></div>' +
      '<p class="eis__fout aftekenaar__fout" role="alert" hidden></p></div>';
  }
  function documentAftekenHtml(state) {
    var a = state.documentAftekening;
    return '<h2 class="tussenkop">Document aftekenen</h2><div class="documentaftekenen print-verberg" id="document-aftekenen">' + aftekenaarHtml(state, 'doc') +
      '<div class="knoppenrij"><button type="button" class="knop knop--secundair" data-eisactie="document-aftekenen">Document aftekenen</button></div>' +
      '<p class="eis__aftekening documentaftekenen__regel" role="status">' + (a ? esc(CS.sjabloon.aftekenRegel(a)) : '') + '</p></div>';
  }
  function weggevallenLijst(c, uit) {
    var id = niveauId(c.niveau) || c.niveau;
    return '<ul class="lijst weggevallen__lijst">' + uit.map(function (x) {
      return '<li class="weggevallen__eis" data-niveau="' + esc(id) + '" data-eis="' + esc(x.id) + '"><strong>' + esc(x.titel) + '</strong>' +
        '<p>' + esc('Waarom weggevallen: ' + x.reden) + '</p>' +
        '<p>' + esc('Waarom u deze misschien toch wilt: ' + (x.toch || '')) + '</p>' +
        '<button type="button" class="knop knop--secundair knop--klein print-verberg" data-weg="opnemen">Toch opnemen<span class="verborgen"> ' + esc(x.titel) + '</span></button></li>';
    }).join('') + '</ul>';
  }
  function bronnenHtml(lijst) {
    if (!lijst.length) { return ''; }
    return '<section id="bronnen" class="bronnen" tabindex="-1"><h2 class="tussenkop">Bronnen</h2><ol class="lijst bronnen__lijst">' + lijst.map(function (b) {
      var link = /^https?:\/\//i.test(b.url) ? '<a href="' + esc(b.url) + '" target="_blank" rel="noopener">' + esc(b.label) + '</a>' : esc(b.label);
      return '<li id="bron-' + esc(b.id) + '">' + link + '</li>';
    }).join('') + '</ol></section>';
  }
  function alineas(tekst) {
    return String(tekst || '').split(/\n+/).filter(Boolean).map(function (r) { return '<p>' + esc(r) + '</p>'; }).join('');
  }
  function voorstelEis(state, c, id) {
    var kopie = {};
    Object.keys(state).forEach(function (k) { kopie[k] = state[k]; });
    kopie.aanpassingen = {};
    kopie.zonderLeren = true;
    var l = CS.sjabloon.eisen(kopie, c);
    for (var i = 0; i < l.length; i++) { if (l[i].id === id) { return l[i]; } }
    return null;
  }

  // Resultaat van de ingang "Ik weet het niveau al" en van de gegevensroute: een niveau voor het hele systeem, eisen uit CS.selectie.
  function lijstOf(x) { return Array.isArray(x) ? x : (x ? [x] : []); }
  function zelfSelectie(state) {
    if (state.ingang !== 'zelf' && CS.niveau) return CS.niveau.selecteer(state);
    var z = state.zelf || {}, a = state.aankoop || {};
    var niveau = CS.selectie.niveauVan(z.niveau);
    var tender = [];
    if (a.tender && a.tender !== 'anders') tender.push(a.tender);
    if (z.tender2 && tender.indexOf(z.tender2) < 0) tender.push(z.tender2);
    var scope = lijstOf(z.scopes).length ? z.scopes : z.scope;
    var inv = { niveau: niveau, tender: tender.length ? tender : null, scope: scope, omvang: z.omvang };
    if (state.ingang !== 'zelf') inv.datasoorten = datasoortenUitGegevens(state);
    var r = CS.selectie.selecteer(inv);
    r.niveau = niveau;
    return r;
  }
  // Gegevensroute: de soorten gegevens van de kolommen, voor zover de selectieregels ze kennen (geen niveau).
  function datasoortenUitGegevens(state) {
    var bekend = (CS.selectieregels.selectie.datasoorten || []), uit = {};
    kolommenVan(state).forEach(function (k) { if (bekend.indexOf(k.soort) >= 0) uit[k.soort] = true; });
    return Object.keys(uit);
  }
  function kolommenVan(state) {
    var l = [];
    try { l = lijstVan(CS.sjabloon && CS.sjabloon.compartimenten ? CS.sjabloon.compartimenten(state) : CS.indeling.compartimenten(state)); } catch (e) { l = []; }
    var uit = [];
    l.forEach(function (c) { lijstVan(c.kolommen).forEach(function (e) { if (e && e.kolom) uit.push(e.kolom); }); });
    return uit;
  }
  // Is dit de gegevensroute met selectie (niet de lichte route, niet "Ik weet het niveau al")?
  function gegevensSelectie(state) {
    return !!state && state.ingang !== 'zelf' && !(typeof CS.lichteRoute === 'function' && CS.lichteRoute(state)) && !!CS.selectie && !!CS.selectieregels;
  }

  // SVB-maatregelen van dit niveau (28, 72 of 113) met bestemming: opgenomen in de eisen, of niet opgenomen met reden.
  function svbBestemming(niveau, r) {
    var ms = (CS.sjabloonTeksten && CS.sjabloonTeksten.svbMaatregelen) || [];
    var rangVan = function (n) { return Number(String(n).replace('seal', '')); };
    var opNiveau = ms.filter(function (m) { return lijstOf(m.niveaus).length && Math.min.apply(null, m.niveaus.map(rangVan)) <= niveau; });
    var gedekt = {}, titel = {};
    CS.selectie.svbIds(r.gekozen).forEach(function (id) { gedekt[id] = true; });
    r.gekozen.forEach(function (e) { titel[e.id] = e.titel; });
    var eisVan = {}, afvalVan = {};
    (CS.selectieregels.eisen || []).forEach(function (e) { (e.svb || []).forEach(function (id) { (eisVan[id] = eisVan[id] || []).push(e.id); }); });
    r.afvallers.forEach(function (x) { afvalVan[x.id] = x; });
    var uit = { totaal: opNiveau.length, opgenomen: [], niet: [] };
    opNiveau.forEach(function (m) {
      if (gedekt[m.id]) {
        var via = (eisVan[m.id] || []).filter(function (id) { return titel[id]; }).map(function (id) { return titel[id]; });
        uit.opgenomen.push({ id: m.id, titel: m.titel, bestemming: 'Opgenomen als eis: ' + via.join(', ') });
        return;
      }
      var afval = (eisVan[m.id] || []).map(function (id) { return afvalVan[id]; }).filter(Boolean);
      var kies = afval.filter(function (x) { return x.regel !== 'R-NIVEAU' && x.regel !== 'R-TENDER'; })[0] || afval[0];
      uit.niet.push({ id: m.id, titel: m.titel, bestemming: 'Niet opgenomen: ' + (kies ? kies.reden : (m.redenNietOpgenomen || 'Geen eis in deze selectie dekt deze maatregel.')) });
    });
    return uit;
  }

  function kantoorContext(state) {
    var a = state.aankoop || {}, z = state.zelf || {};
    var n = null;
    try { n = CS.niveau && CS.niveau.selecteer ? CS.niveau.selecteer(state).niveau : CS.selectie.niveauVan(z.niveau); } catch (e) { n = null; }
    return { tendersoort: a.tender || '', organisatie: a.organisatie || '', sealNiveau: n == null ? '' : n, richtlijnen: a.richtlijnen || '' };
  }
  function zetKantoorBlok(state) {
    kantoorBlok = !!(CS.kantoor && !CS.kantoor.magDownloaden(CS.kantoor.vanState(state)).mag);
    return kantoorBlok;
  }
  var KANTOOR_REGEL = 'Deze eis is nog onderhevig aan wijziging door het Kantoor.';
  var kantoorForm = null;   // { soort: 'weghalen', eisId, titel } of { soort: 'toevoegen' }
  function kantoorMelding(state) {
    if (!CS.kantoor) return '';
    var n = CS.kantoor.aantal(CS.kantoor.vanState(state));
    if (!n) return '';
    return '<div class="melding melding--waarschuwing kantoor-melding" id="kantoor-melding"><p><strong>' + esc(n === 1 ? '1 wijziging ligt bij het Kantoor.' : n + ' wijzigingen liggen bij het Kantoor.') + '</strong>' + (kantoorBlok ? ' ' + esc(CS.kantoor.REDEN_BLOKKADE) : '') + '</p>' +
      '<p class="print-verberg"><button type="button" class="knop knop--secundair knop--klein" data-kantoor="export">Download terugkoppeling voor het Kantoor</button></p></div>';
  }
  function kantoorFormulier(state, f) {
    var uid = 'kantoor-form';
    var nieuw = f.soort === 'toevoegen';
    return '<div class="kantoor-form" id="' + uid + '" role="group" aria-labelledby="' + uid + '-kop"><h3 class="kantoor-form__kop" id="' + uid + '-kop">' + esc(nieuw ? 'Eis toevoegen' : 'Eis weghalen: ' + f.titel) + '</h3>' +
      (nieuw ? '<div class="veld"><label for="' + uid + '-titel">Titel van de eis</label><input type="text" class="invoer" id="' + uid + '-titel"></div>' +
        '<div class="veld"><label for="' + uid + '-tekst">Tekst van de eis</label><textarea id="' + uid + '-tekst" rows="4"></textarea></div>' : '') +
      '<fieldset class="keuzegroep"><legend class="keuzegroep__legenda">' + esc(nieuw ? 'Waarom voegt u deze eis toe?' : 'Waarom haalt u deze eis weg?') + '</legend>' +
      '<label class="radio"><input type="radio" name="' + uid + '-keuze" value="tender"><span class="radio__tekst"><span>' + esc(CS.kantoor.KEUZES.tender) + '</span></span></label>' +
      '<label class="radio"><input type="radio" name="' + uid + '-keuze" value="systeemfout"><span class="radio__tekst"><span>' + esc(CS.kantoor.KEUZES.systeemfout) + '</span></span></label></fieldset>' +
      '<div class="veld"><label for="' + uid + '-toelichting">Korte toelichting</label><textarea id="' + uid + '-toelichting" rows="3"></textarea></div>' +
      '<p class="eis__fout" role="alert" hidden></p>' +
      '<div class="knoppenrij print-verberg"><button type="button" class="knop knop--primair knop--klein" data-kantoor="opslaan">Opslaan</button>' +
      '<button type="button" class="knop knop--secundair knop--klein" data-kantoor="annuleer">Annuleren</button></div></div>';
  }
  function kantoorEisen(state, r, item) {
    var K = CS.kantoor, w = K.vanState(state);
    var rij = function (e) {
      var wij = K.weggehaald(w, e.id);
      var kern = e.wettelijk_altijd;
      var open = kantoorForm && kantoorForm.soort === 'weghalen' && kantoorForm.eisId === e.id;
      var li = item(e).replace(/<\/li>$/, '');
      var knop;
      if (wij) {
        li = li.replace('<li>', '<li class="eis--vervallen" data-kantoor-eis="' + esc(e.id) + '">') + '<br><span class="toelichting">Weggehaald door u.</span> <span class="toelichting kantoor-regel">' + esc(KANTOOR_REGEL) + '</span>';
        knop = '<button type="button" class="knop knop--link knop--klein" data-kantoor="terugzetten" data-wijziging="' + esc(wij.id) + '">Terugzetten<span class="verborgen"> ' + esc(e.titel) + '</span></button>';
      } else {
        li = li.replace('<li>', '<li data-kantoor-eis="' + esc(e.id) + '">');
        if (K.eisOpen(e.id)) li += '<br><span class="toelichting kantoor-regel">' + esc(KANTOOR_REGEL) + '</span>';
        knop = kern ? '<span class="toelichting">Wettelijke ondergrens: kan niet weg.</span>'
          : '<button type="button" class="knop knop--secundair knop--klein" data-kantoor="weghalen" data-eis-id="' + esc(e.id) + '" data-titel="' + esc(e.titel) + '">Eis weghalen<span class="verborgen"> ' + esc(e.titel) + '</span></button>';
      }
      return li + '<div class="print-verberg kantoor-knop">' + knop + '</div>' + (open ? kantoorFormulier(state, kantoorForm) : '') + '</li>';
    };
    var nieuwe = K.toegevoegd(w).map(function (x) {
      return '<li data-kantoor-nieuw="' + esc(x.id) + '"><strong>' + esc(x.titel) + '</strong> <span class="label label--neutraal">Toegevoegd</span><br><span class="toelichting">' + esc(x.nieuweEis.tekst) + '</span><br>' +
        (K.statusVan(x) === 'goedgekeurd' ? '<span class="toelichting kantoor-regel">Goedgekeurd door het Kantoor.</span>' : '<span class="toelichting kantoor-regel">' + esc(KANTOOR_REGEL) + '</span>') + '<div class="print-verberg kantoor-knop"><button type="button" class="knop knop--link knop--klein" data-kantoor="terugzetten" data-wijziging="' + esc(x.id) + '">Weer weghalen<span class="verborgen"> ' + esc(x.titel) + '</span></button></div></li>';
    });
    var nieuwKnop = kantoorForm && kantoorForm.soort === 'toevoegen' ? kantoorFormulier(state, kantoorForm)
      : '<p class="print-verberg"><button type="button" class="knop knop--secundair knop--klein" data-kantoor="toevoegen">Eis toevoegen</button></p>';
    return '<ul class="lijst kantoor-eisen">' + r.gekozen.map(rij).join('') + nieuwe.join('') + '</ul>' + nieuwKnop;
  }

  function downloadExport(state, soort) {
    var z = state.zelf || {}, r = zelfSelectie(state);
    var o = { kantoor: CS.kantoor ? CS.kantoor.vanState(state) : [], onderbouwing: z.onderbouwing, voorstel: z.voorstel || null, richtlijnen: (state.aankoop || {}).richtlijnen || '', formule: (CS.formuleUi && CS.formuleUi.exportVan(state)) || null };
    var naam = 'eisenset-seal' + r.niveau + '.' + soort, tekst;
    if (soort === 'register') {
      // Eén register over alle tenders van deze browser: dezelfde tender wordt vervangen, andere blijven staan.
      var ctx = kantoorContext(state);
      var nieuw = CS.register.maak({ context: { organisatie: ctx.organisatie, tendersoort: ctx.tendersoort, naam: (state.aankoop || {}).naam || '', sealNiveau: r.niveau, richtlijnen: ctx.richtlijnen },
        profiel: { niveau: r.niveau, voorstel: z.voorstel == null ? null : CS.selectie.niveauVan(z.voorstel), onderbouwing: z.onderbouwing, formule: o.formule }, eisen: CS.selectie.exportRijen(r, o), kantoor: o.kantoor });
      var oud = null;
      try { oud = JSON.parse(root.localStorage.getItem('cs-verantwoordingsregister') || 'null'); } catch (e1) { oud = null; }
      var reg = CS.register.samenvoegen(oud, nieuw);
      try { root.localStorage.setItem('cs-verantwoordingsregister', JSON.stringify(reg)); } catch (e2) { /* opslag vol of uit: alleen downloaden */ }
      tekst = CS.register.exportJson(reg); soort = 'json'; naam = 'verantwoordingsregister.json';
    } else {
      tekst = soort === 'json' ? CS.selectie.exportJson(r, o) : CS.selectie.exportCsv(r, o);
    }
    var blob = new Blob(['\ufeff' + tekst], { type: soort === 'json' ? 'application/json' : 'text/csv' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = naam;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }

  // Resultaat van de vijf stappen: Word-downloads en Ons systeem zoals voorheen, de eisen uit CS.selectie.selecteer.
  function eindKop(state) {
    var aanwezig = !!(CS.sjabloon && typeof CS.sjabloon.maak === 'function');
    var contracten = haalIndeling(state).comps.filter(function (c) { return (niveauId(c.niveau) || c.niveau) !== 'uitzoeken'; });
    if (!aanwezig || !contracten.length || typeof CS.sjabloon.downloadAlles !== 'function') return '<div id="resultaat-melding" aria-live="polite"></div>';
    return '<div id="resultaat-melding" aria-live="polite"></div><div class="knoppenrij print-verberg"><button type="button" class="knop knop--primair" data-actie="alles"' + kUit() + '>Download alles in één document</button></div>' +
      '<p class="downloads__doel">Programma van Eisen, motivering per eis en contractsjabloon achter elkaar in één Word-bestand.</p>';
  }
  function eindVoet(state, r) {
    var aanwezig = !!(CS.sjabloon && typeof CS.sjabloon.maak === 'function');
    var d = haalIndeling(state);
    var contracten = d.comps.filter(function (c) { return (niveauId(c.niveau) || c.niveau) !== 'uitzoeken'; });
    var h = '';
    // Het paneel Ons systeem staat niet hier maar in het resultaatscherm zelf (sectie(state, r, datasoorten), op de selectie van het scherm).
    var losse = '';
    if (aanwezig && contracten.length && typeof CS.sjabloon.downloadTender === 'function') {
      losse += downloadRij('tender', '', 'Download het sjabloon voor deze tender', 'Eén bestand met alle percelen, eisen, weggevallen eisen en motivering.');
    }
    if (aanwezig) {
      contracten.forEach(function (c) {
        var cid = niveauId(c.niveau) || c.niveau, lab = niveauInfo(cid).label;
        losse += downloadRij('pve', cid, 'Download Programma van Eisen ' + lab, 'De eisenlijst om in uw bestek te zetten.') +
          downloadRij('motivering', cid, 'Download motivering ' + lab, 'Bij elke eis de bron en de reden.') +
          downloadRij('download', cid, 'Download contractsjabloon ' + lab, 'Het contract met de eisen voor dit niveau.');
      });
      if (typeof CS.sjabloon.downloadVerantwoording === 'function') {
        losse += downloadRij('verantwoording', '', 'Download verantwoording', 'Hoe wij uw gegevens hebben ingedeeld, per gegeven.');
      }
    }
    if (CS.leren && typeof CS.leren.download === 'function') {
      losse += downloadRij('leren-export', '', 'Download geleerde aanpassingen', 'Uw eerdere wijzigingen op grond van de wet, om te delen.');
    }
    losse += '<li class="print-verberg"><button type="button" class="knop knop--link knop--klein" data-export="csv"' + kUit() + '>Eisenset als CSV</button> <button type="button" class="knop knop--link knop--klein" data-export="json"' + kUit() + '>Eisenset als JSON</button>' + (CS.register ? ' <button type="button" class="knop knop--link knop--klein" data-export="register"' + kUit() + '>Verantwoordingsregister</button>' : '') + '</li>';
    h += '<details class="uitklap print-verberg" data-sleutel="losse"><summary>Losse onderdelen</summary><ul class="downloads">' + losse + '</ul></details>';
    h += '<div class="knoppenrij print-verberg"><button type="button" class="knop knop--secundair" data-actie="print"' + kUit() + '>Print dit overzicht</button>' +
      '<button type="button" class="knop knop--link" data-actie="opnieuw">Opnieuw beginnen</button></div>';
    return h;
  }

  // eind: het resultaat van de vijf stappen (met Word-downloads en Ons systeem); anders het resultaat van de ingang "Ik weet het niveau al".
  function zelfResultaat(state, eind) {
    var a = state.aankoop || {}, z = state.zelf || {}, r = zelfSelectie(state);
    zetKantoorBlok(state);
    var doel = state.ingang === 'zelf' ? 'aankoop' : 'indeling';
    // R-TENDER staat niet in de lijst; R-NIVEAU is één ingeklapte groep; de rest staat per eis met reden.
    var zicht = r.afvallers.filter(function (x) { return x.zichtbaar && x.regel !== 'R-TENDER'; });
    var niveauGroep = zicht.filter(function (x) { return x.regel === 'R-NIVEAU'; });
    var perEis = zicht.filter(function (x) { return x.regel !== 'R-NIVEAU'; });
    var regelVan = {};
    ((CS.selectieregels && CS.selectieregels.eisen) || []).forEach(function (x) { regelVan[x.id] = x; });
    var VORM = { contract: 'contract', pve: 'Programma van Eisen', geschiktheid: 'geschiktheid', gunning: 'gunning' };
    // Leesbare tekst bij de let-op-codes (contracten/generator/vorm.py); voorwaarden uit generator/koppeling.py.
    var LETOP = {
      'alleen-verwerker': 'geldt alleen als de leverancier persoonsgegevens verwerkt in opdracht (verwerker, AVG art. 28)',
      'alleen-nis2': 'geldt alleen als de organisatie onder NIS2 (in Nederland de Cyberbeveiligingswet) valt',
      'kan-markt-beperken': 'kan het aantal inschrijvers beperken'
    };
    var item = function (e) {
      var x = regelVan[e.id] || {}, lo = x.letop && x.letop !== 'geen' ? x.letop : '';
      return '<li><strong>' + esc(e.titel) + '</strong><br><span class="toelichting">' + esc(e.reden) + '</span>' +
        (x.vorm ? '<br><span class="toelichting">Vorm: ' + esc(VORM[x.vorm] || x.vorm) + '</span>' : '') +
        (lo ? '<br><span class="toelichting">Let op: ' + esc(LETOP[lo] || lo) + '</span>' : '') + '</li>';
    };
    var scopeTekst = lijstOf(z.scopes).length ? z.scopes.map(function (k) { return (CS.selectie.scopes()[k] || {}).omschrijving || k; }).join(', ') : ((CS.selectie.scopes()[z.scope] || {}).omschrijving || z.scope);
    var sv = svbBestemming(r.niveau, r);
    var bst = CS.selectie.svbPerBestemming((CS.sjabloonTeksten && CS.sjabloonTeksten.svbMaatregelen) || [], r.niveau);
    var BST = { contract: 'contract', pve: 'Programma van Eisen', 'eigen-organisatie': 'eigen organisatie', geschiktheid: 'geschiktheid', gunning: 'gunning', 'nvt-scope': 'niet van toepassing op deze scope' };
    var bstTekst = Object.keys(bst.perBestemming).map(function (k) { return bst.perBestemming[k] + ' ' + (BST[k] || k); }).join(', ');
    var svRij = function (m) { return '<li><strong>' + esc(m.titel || m.id) + '</strong><br><span class="toelichting">' + esc(m.bestemming) + '</span></li>'; };
    var svHtml = '<h2 class="tussenkop">SVB-maatregelen</h2>' + (sv.totaal
      ? '<p>' + esc('SEAL-' + r.niveau + ': ' + sv.totaal + ' maatregelen uit de SVB-bibliotheek (concept). ' + sv.opgenomen.length + ' opgenomen in uw eisen, ' + sv.niet.length + ' niet opgenomen.') + '</p>' +
        '<p>' + esc('Bestemming van deze ' + sv.totaal + ': ' + bstTekst + '.') + '</p>' +
        '<details class="uitklap svbmaatregelen"><summary>' + esc(sv.opgenomen.length + ' opgenomen') + '</summary><ul class="lijst">' + sv.opgenomen.map(svRij).join('') + '</ul></details>' +
        '<details class="uitklap svbmaatregelen"><summary>' + esc(sv.niet.length + ' niet opgenomen, met reden') + '</summary><ul class="lijst">' + sv.niet.map(svRij).join('') + '</ul></details>'
      : '<p>' + esc('SEAL-' + r.niveau + ': geen maatregelen uit de SVB-bibliotheek op dit niveau.') + '</p>');
    var os = '';
    try { os = CS.onsSysteem ? CS.onsSysteem.sectie(state, r, state.ingang === 'zelf' ? [] : datasoortenUitGegevens(state)) : ''; } catch (eo) { /* defensief */ }
    var gekozenTekst = 'SEAL-' + r.niveau + (z.voorstel && z.voorstel !== z.niveau ? ' (door u gekozen; het voorstel was ' + z.voorstel.replace('seal', 'SEAL-') + ')' : (z.voorstel ? ' (voorstel bevestigd)' : ''));
    var keuzes = eind
      ? '<h2 class="tussenkop">Uw keuzes</h2><dl class="overzicht">' +
        overzichtRij('Organisatie', a.organisatie || 'Niet ingevuld', 'aankoop') +
        overzichtRij('Uitbesteding', a.naam || 'Niet ingevuld', 'aankoop') +
        overzichtRij('Tendersoort', tenderLabelVan(a.tender) || 'Niet ingevuld', 'aankoop') +
        overzichtRij('Aanlevering', aanleveringTekst(state), 'aanleveren') +
        overzichtRij('SEAL-niveau', gekozenTekst, 'indeling') + '</dl>'
      : '<h2 class="tussenkop">Uw keuzes</h2><dl class="overzicht">' +
      overzichtRij('Organisatie', a.organisatie || 'Niet ingevuld', 'aankoop') +
      overzichtRij('Uitbesteding', a.naam || 'Niet ingevuld', 'aankoop') +
      (z.via === 'formule' ? overzichtRij('Niveau bepaald met', 'SEAL-formule versie ' + ((CS.sealformule || {}).VERSIE || ''), doel) : '') +
      overzichtRij('SEAL-niveau of profiel', /^profiel/.test(z.niveau || '') ? 'Profiel ' + z.niveau.slice(-1) + ' (SEAL-' + r.niveau + ')' : 'SEAL-' + r.niveau, doel) +
      overzichtRij('Scope', scopeTekst, doel) +
      overzichtRij('Omvang', (CS.selectie.omvangKlassen()[z.omvang] || {}).omschrijving || 'Niet bekend', doel) + '</dl>';
    var voet = eind ? eindVoet(state, r) : '<h2 class="tussenkop">Eisenset downloaden</h2><p class="print-verberg"><button type="button" class="knop knop--secundair knop--klein" data-export="csv"' + kUit() + '>Eisenset als CSV</button> <button type="button" class="knop knop--secundair knop--klein" data-export="json"' + kUit() + '>Eisenset als JSON</button>' + (CS.register ? ' <button type="button" class="knop knop--secundair knop--klein" data-export="register"' + kUit() + '>Verantwoordingsregister</button>' : '') + '</p>';
    var meer = keuzes +
      ((state.ingang === 'zelf' && z.via === 'formule' && CS.formuleUi) ? CS.formuleUi.resultaatHtml(state) : '') +
      '<h2 class="tussenkop">Weggevallen eisen</h2>' +
      (perEis.length ? '<details class="uitklap"' + (eind ? '' : ' open') + '><summary>' + esc(aantalTekst(perEis.length, 'eis valt', 'eisen vallen') + ' af door scope, omvang of gegevens') + '</summary><ul class="lijst">' + perEis.map(item).join('') + '</ul></details>' : '<p>Geen eisen vallen af door scope of omvang.</p>') +
      (niveauGroep.length ? '<details class="uitklap"><summary>' + esc(aantalTekst(niveauGroep.length, 'eis geldt', 'eisen gelden') + ' pas vanaf een ander niveau') + '</summary><ul class="lijst">' + niveauGroep.map(item).join('') + '</ul></details>' : '') +
      svHtml + voet + os +
      '<div class="melding melding--waarschuwing"><p>' + esc((CS.sjabloonTeksten && CS.sjabloonTeksten.disclaimer) || DISCLAIMER) + '</p></div>';
    // Open: niveau en aantal eisen, de downloadknop en de eisenlijst; al het andere staat onder Meer.
    return kantoorMelding(state) + '<div class="melding melding--succes"><p>SEAL-' + r.niveau + ': ' + esc(aantalTekst(r.gekozen.length, 'eis', 'eisen')) + ' voor het hele systeem.</p></div>' +
      (eind ? eindKop(state) : '') +
      '<h2 class="tussenkop">Eisen</h2><details class="uitklap" data-sleutel="kantoor-eisen"' + (kantoorForm || (CS.kantoor && CS.kantoor.aantal(CS.kantoor.vanState(state))) ? ' open' : '') + '><summary>' + esc(aantalTekst(r.gekozen.length, 'eis', 'eisen')) + '</summary>' + (CS.kantoor ? kantoorEisen(state, r, item) : '<ul class="lijst">' + r.gekozen.map(item).join('') + '</ul>') + '</details>' +
      meerHtml(meer);
  }

  // Gegevensroute: één niveau per systeem. Het voorstel komt uit de SEAL-formule (tendersoort, soort organisatie, gegevens);
  // de ambtenaar bevestigt het met één knop of kiest zelf een ander niveau.
  function voorstelHtml(state) {
    zorgKrit(state);
    try { CS.indeling.zorgVoorGroepen(state); } catch (e) { /* defensief */ }
    var v = CS.niveau.zorg(state), z = state.zelf;
    var opties = '<option value="">Kies</option>' + [0, 1, 2, 3, 4].map(function (n) {
      return '<option value="seal' + n + '"' + (z.bevestigd && z.niveau === 'seal' + n && v.niveau !== n ? ' selected' : '') + '>SEAL-' + n + (v.niveau === n ? ' (voorstel)' : '') + '</option>';
    }).join('');
    var kop;
    if (v.niveau == null) {
      kop = '<div class="melding melding--waarschuwing"><p>Wij kunnen nog geen niveau voorstellen: het soort van sommige gegevens is nog onbekend, of er zijn nog geen gegevens. Kies het niveau zelf of zoek dit eerst uit.</p></div>';
    } else {
      kop = '<div class="melding melding--succes"><p>Voorstel: SEAL-' + v.niveau + ' voor het hele systeem.' + (v.redenen.length ? ' ' + esc(v.redenen[0]) : '') + '</p></div>' +
        '<p><button type="button" class="knop knop--primair" id="niveau-bevestig" data-niveau-actie="bevestig">Bevestig SEAL-' + v.niveau + '</button></p>';
    }
    var anders = '<h3 class="tussenkop">Zelf een ander niveau kiezen</h3>' +
      '<div class="veld"><label class="veld__label" for="niveau-kies">SEAL-niveau</label><select class="keuze" id="niveau-kies">' + opties + '</select></div>' +
      '<p><button type="button" class="knop knop--secundair" id="niveau-kies-knop" data-niveau-actie="kies">Kies dit niveau</button></p>';
    var meer = (v.niveau != null && v.redenen.length > 1 ? '<p>Waarom dit niveau:</p><ul class="lijst">' + v.redenen.slice(1, 8).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' : '') + anders;
    return '<p>Eén niveau voor het hele systeem. Bevestig het voorstel of kies zelf een ander niveau.</p>' + kop + meerHtml(meer, v.niveau == null);
  }
  function voorstelFouten(state) {
    var z = CS.niveau.zelfVan(state);
    if (CS.selectie.niveauVan(z.niveau) == null) return [{ veldId: 'niveau-kies', tekst: 'Kies het SEAL-niveau.' }];
    if (!z.bevestigd) return [{ veldId: 'niveau-bevestig', tekst: 'Bevestig het niveau.' }];
    return [];
  }
  function voorstelKoppel(el, state, app) {
    bind(el, 'voorstel', 'click', function (ev) {
      var k = dichtstbij(ev.target, '[data-niveau-actie]', el);
      if (!k) return;
      ev.preventDefault();
      var ok = false;
      if (k.getAttribute('data-niveau-actie') === 'bevestig') ok = CS.niveau.bevestig(state);
      else {
        var sel = el.querySelector('#niveau-kies');
        ok = !!sel && CS.niveau.kies(state, sel.value);
        if (!ok && sel) { try { sel.focus(); } catch (e) { /* focus */ } }
      }
      if (!ok) return;
      app.bewaar();
      app.volgende();
    });
  }

  var resultaat = {
    id: 'resultaat', volgorde: 6, titel: 'Uw contractsjablonen', kort: 'Resultaat', geenVolgende: true, inhoudBreed: true,
    render: function (state) {
      if (state.ingang === 'zelf' && CS.selectie && CS.selectieregels) return onboardingMelding(state) + zelfResultaat(state);
      if (gegevensSelectie(state) && CS.niveau) return onboardingMelding(state) + zelfResultaat(state, true);
      zorgKrit(state);
      try { CS.indeling.zorgVoorGroepen(state); } catch (e) { /* defensief */ }
      var d = haalIndeling(state);
      var sm = d.sm || { contracten: 0 };
      var aanwezig = !!(CS.sjabloon && typeof CS.sjabloon.maak === 'function');
      var contracten = d.comps.filter(function (c) { return (niveauId(c.niveau) || c.niveau) !== 'uitzoeken'; });
      var uitzoeken = d.comps.filter(function (c) { return (niveauId(c.niveau) || c.niveau) === 'uitzoeken'; })[0];
      var n = contracten.length;
      var a = state.aankoop || {};
      try { if (CS.geheugen && typeof CS.geheugen.bewaarTender === 'function') { CS.geheugen.bewaarTender(state); } } catch (eg) { /* defensief */ }
      var buiten = lijstVan(aanwezig && CS.sjabloon.buitenKolommen ? CS.sjabloon.buitenKolommen(state) : []);
      zetKantoorBlok(state);
      var h = kantoorMelding(state) + onboardingMelding(state) + '<div id="resultaat-melding" aria-live="polite"></div>';
      if (n && aanwezig) {
        h += '';
      } else if (n) {
        h += '<div class="melding melding--waarschuwing"><p>Het maken van de sjablonen is nu niet beschikbaar.</p></div>';
      } else {
        h += '<div class="melding melding--waarschuwing"><p>Wij konden nog geen sjabloon maken.</p></div>';
      }
      if (n && aanwezig && typeof CS.sjabloon.downloadAlles === 'function') {
        h += '<div class="knoppenrij print-verberg"><button type="button" class="knop knop--primair" data-actie="alles"' + kUit() + '>Download alles in één document</button></div>' +
          '<p class="downloads__doel">Programma van Eisen, motivering per eis en contractsjabloon achter elkaar in één Word-bestand.</p>';
      }
      h += overzichtHtml(state);
      if (contracten.length) {
        h += '<h2 class="tussenkop">Uw sjablonen</h2><div class="kaartenrij kaartenrij--een">' +
          contracten.map(function (c, i) { return aanwezig ? sjabloonKaart(state, c, i === 0) : ''; }).join('') + '</div>';
      }
      if (n && aanwezig) { h += documentAftekenHtml(state); }
      if (buiten.length) {
        h += '<div class="kaart kaart--buiten"><div class="kaart__kop"><h3 class="kaart__titel">Niet uitbesteed</h3></div>' +
          '<div class="kaart__inhoud"><p>Uw organisatie bewaart ' + (buiten.length === 1 ? 'dit gegeven' : 'deze gegevens') + ' zelf. ' + (buiten.length === 1 ? 'Het valt' : 'Ze vallen') + ' niet onder een contract.</p><ul class="lijst">' +
          buiten.map(function (k) { return '<li>' + esc(k.naam) + '</li>'; }).join('') + '</ul></div></div>';
      }
      if (uitzoeken) {
        var k = lijstVan(uitzoeken.kolommen);
        h += '<div class="kaart kaart--uitzoeken"><div class="kaart__kop"><h3 class="kaart__titel">' + niveauLabelHtml('uitzoeken') + ' Dit moet u eerst uitzoeken</h3></div>' +
          '<div class="kaart__inhoud"><p>Voor ' + esc(aantalTekst(k.length, 'gegeven', 'gegevens')) + ' maken wij nog geen sjabloon.</p>' +
          ontbreektHtml(state) +
          '<ul class="lijst">' + k.slice(0, 12).map(function (e) { return '<li>' + esc(e.kolom && e.kolom.naam) + '</li>'; }).join('') +
          (k.length > 12 ? '<li>en nog ' + (k.length - 12) + ' andere</li>' : '') + '</ul></div></div>';
      }
      var losse = '';
      if (n && aanwezig && typeof CS.sjabloon.downloadTender === 'function') {
        losse += downloadRij('tender', '', 'Download het sjabloon voor deze tender', 'Eén bestand met alle percelen, eisen, weggevallen eisen en motivering.');
      }
      contracten.forEach(function (c) {
        var cid = niveauId(c.niveau) || c.niveau, lab = niveauInfo(cid).label;
        losse += downloadRij('pve', cid, 'Download Programma van Eisen ' + lab, 'De eisenlijst om in uw bestek te zetten.') +
          downloadRij('motivering', cid, 'Download motivering ' + lab, 'Bij elke eis de bron en de reden.') +
          downloadRij('download', cid, 'Download contractsjabloon ' + lab, 'Het contract met de eisen voor dit niveau.');
      });
      if (aanwezig && typeof CS.sjabloon.downloadVerantwoording === 'function') {
        losse += downloadRij('verantwoording', '', 'Download verantwoording', 'Hoe wij uw gegevens hebben ingedeeld, per gegeven.');
      }
      if (CS.leren && typeof CS.leren.download === 'function') {
        losse += downloadRij('leren-export', '', 'Download geleerde aanpassingen', 'Uw eerdere wijzigingen op grond van de wet, om te delen.');
      }
      if (losse) { h += '<details class="uitklap print-verberg" data-sleutel="losse"><summary>Losse onderdelen</summary><ul class="downloads">' + losse + '</ul></details>'; }
      h += '<div class="knoppenrij print-verberg"><button type="button" class="knop knop--secundair" data-actie="print"' + kUit() + '>Print dit overzicht</button>' +
        '<button type="button" class="knop knop--link" data-actie="opnieuw">Opnieuw beginnen</button></div>';
      var disc = (CS.sjabloonTeksten && CS.sjabloonTeksten.disclaimer) || DISCLAIMER;
      h += '<div class="melding melding--waarschuwing"><p>' + esc(disc) + '</p></div>';
      if (n && aanwezig && typeof CS.sjabloon.bronnen === 'function') {
        try { h += bronnenHtml(CS.sjabloon.bronnen(state, contracten)); } catch (eb) { /* defensief */ }
      }
      return h;
    },
    koppel: function (el, state, app) {
      try { if (CS.onsSysteem) { CS.onsSysteem.koppel(el, state); } } catch (eo) { /* defensief */ }
      function melding(soort, tekst) {
        var m = el.querySelector('#resultaat-melding');
        if (m) { m.innerHTML = '<div class="melding melding--' + soort + '"><p>' + esc(tekst) + '</p></div>'; }
      }
      function vindComp(niveau) {
        var d = haalIndeling(state);
        for (var i = 0; i < d.comps.length; i++) {
          if ((niveauId(d.comps[i].niveau) || d.comps[i].niveau) === niveau) { return d.comps[i]; }
        }
        return null;
      }
      function eisActie(knop) {
        var li = dichtstbij(knop, 'li.eis', el);
        if (!li) { return; }
        var niveau = li.getAttribute('data-niveau'), eid = li.getAttribute('data-eis');
        var c = vindComp(niveau);
        if (!c) { return; }
        var actie = knop.getAttribute('data-eisactie');
        if (!state.aanpassingen || typeof state.aanpassingen !== 'object') { state.aanpassingen = {}; }
        var sleutel = c.niveau;
        if (actie === 'opslaan') {
          var voorstel = voorstelEis(state, c, eid);
          var tekst = li.querySelector('.eis__tekst').value.trim();
          var mot = li.querySelector('.eis__motivering').value.trim();
          var a = {};
          if (voorstel && tekst && tekst !== voorstel.tekst) { a.tekst = tekst; }
          if (voorstel && mot && mot !== CS.sjabloon.motiveringTekst(voorstel)) { a.motivering = mot; }
          var vink = li.querySelector('.eis__vervalt-vink');
          if (vink.checked && !vink.disabled) { a.vervallen = true; }
          var reden = li.querySelector('input[type=radio]:checked');
          var onderb = li.querySelector('.eis__onderbouwing').value.trim();
          if (Object.keys(a).length) {
            var meld = [];
            if (!reden) { meld.push('Kies eerst waarom u deze eis aanpast.'); }
            if (!onderb) { meld.push('Vul een onderbouwing in. Zonder onderbouwing mag een eis niet afwijken.'); }
            if (meld.length) {
              var fout = li.querySelector('.eis__fout');
              if (fout) { fout.textContent = meld.join(' '); fout.hidden = false; }
              var r1 = !reden ? li.querySelector('input[type=radio]') : li.querySelector('.eis__onderbouwing');
              if (r1) { r1.focus(); }
              return;
            }
            a.onderbouwing = onderb;
          }
          if (Object.keys(a).length && CS.leren && CS.leren.registreer) {
            CS.leren.registreer(reden.value, {
              eisId: eid, niveau: c.niveau, tekst: a.tekst || '', motivering: a.motivering || '', vervallen: !!a.vervallen,
              organisatie: (state.aankoop && state.aankoop.organisatie) || ''
            });
          }
          if (Object.keys(a).length) {
            if (!state.aanpassingen[sleutel]) { state.aanpassingen[sleutel] = {}; }
            state.aanpassingen[sleutel][eid] = a;
          } else if (state.aanpassingen[sleutel]) { delete state.aanpassingen[sleutel][eid]; }
          app.bewaar();
        } else if (actie === 'annuleer') {
          /* geen wijziging: alleen de weergave herstellen */
        } else if (actie === 'weghalen') {
          CS.sjabloon.weghalen(state, c, eid);
          app.bewaar(); verversStand(function () { /* opnieuw tekenen */ });
          return;
        } else if (actie === 'terug') {
          if (state.aanpassingen[sleutel]) { delete state.aanpassingen[sleutel][eid]; }
          app.bewaar();
        } else if (actie === 'origineel') {
          if (!state.aanpassingen[sleutel]) { state.aanpassingen[sleutel] = {}; }
          state.aanpassingen[sleutel][eid] = { origineel: true };
          app.bewaar();
        }
        var lijstE = CS.sjabloon.eisen(state, c);
        var nu = null, idx = Number(li.getAttribute('data-index'));
        for (var i = 0; i < lijstE.length; i++) { if (lijstE[i].id === eid) { nu = lijstE[i]; idx = i; } }
        if (!nu) { return; }
        var tmp = document.createElement('ul');
        tmp.innerHTML = eisRij(state, c, nu, idx, actie === 'wijzig');
        var nieuw = tmp.firstChild;
        li.parentNode.replaceChild(nieuw, li);
        var samenvatting = dichtstbij(nieuw, 'details', el);
        if (samenvatting) { var sm = samenvatting.querySelector('summary'); if (sm) { sm.textContent = 'Eisen en motivering (' + lijstE.length + ')'; } }
        var focus = nieuw.querySelector(actie === 'wijzig' ? 'textarea' : '[data-eisactie]');
        if (focus && focus.focus) { try { focus.focus({ preventScroll: true }); } catch (e3) { focus.focus(); } }
        if (actie === 'wijzig') { var rb = nieuw.getBoundingClientRect(); if (rb.top < 0) { root.scrollBy(0, rb.top - 16); } }
      }
      function aftekenFout(kaart, tekst) {
        var f = kaart && kaart.querySelector('.aftekenaar__fout');
        if (f) { f.textContent = tekst; f.hidden = !tekst; }
      }
      function leesAftekenaar(scope) {
        var box = scope.classList && scope.classList.contains('aftekenaar') ? scope : scope.querySelector('.aftekenaar');
        if (!box) { return; }
        var n = box.querySelector('.aftekenaar__naam'), f = box.querySelector('.aftekenaar__functie'), an = box.querySelector('.aftekenaar__anders');
        CS.sjabloon.zetAftekenaar(state, n ? n.value : '', f ? f.value : '', an ? an.value : '');
        app.bewaar();
        var w = state.aftekenaar;
        Array.prototype.forEach.call(el.querySelectorAll('.aftekenaar'), function (b2) {
          var n2 = b2.querySelector('.aftekenaar__naam'), f2 = b2.querySelector('.aftekenaar__functie'), a2 = b2.querySelector('.aftekenaar__anders'), v2 = b2.querySelector('.aftekenaar__anders-veld');
          if (b2 !== box) { if (n2) { n2.value = w.naam; } if (f2) { f2.value = w.keuze; } if (a2) { a2.value = w.anders; } }
          if (v2) { v2.hidden = w.keuze !== 'anders'; }
        });
      }
      // Tekent af (alle eisen van de kaart, of een lijst) en tekent de rijen opnieuw.
      function tekenAf(kaart, c, ids) {
        leesAftekenaar(kaart);
        if (!state.aftekenaar.naam || !state.aftekenaar.functie) { aftekenFout(kaart, 'Vul eerst uw naam en functie in.'); return Promise.resolve(false); }
        aftekenFout(kaart, '');
        return CS.sjabloon.aftekenen(state, c, ids).then(function () { app.bewaar(); verversKaart(kaart, c); return true; });
      }
      function verversKaart(kaart, c) {
        var lijstE = CS.sjabloon.eisen(state, c);
        Array.prototype.forEach.call(kaart.querySelectorAll('li.eis'), function (li) {
          var eid = li.getAttribute('data-eis');
          if (li.classList.contains('eis--bewerk')) { return; }
          for (var i = 0; i < lijstE.length; i++) {
            if (lijstE[i].id === eid) {
              var tmp = document.createElement('ul');
              tmp.innerHTML = eisRij(state, c, lijstE[i], i, false);
              li.parentNode.replaceChild(tmp.firstChild, li);
            }
          }
        });
      }
      function verversStand(fn) { metBehoudStand(el, function () { fn(); app.herteken(); }); }
      // Past iets in het overzicht ter plekke aan en maakt het sjabloon opnieuw.
      function pasToe(wat, fn) {
        fn();
        zorgSplits(state, true);
        wijzigingMelding = { tijd: new Date(), wat: wat };
        app.bewaar();
        verversStand(function () { /* opnieuw tekenen */ });
      }
      function bewerkChange(t) {
        var a = state.aankoop = state.aankoop || {};
        if (t.id === 'bewerk-organisatie-keuze') {
          var dl = t.value.indexOf('|'), gid = t.value.slice(0, dl), nm = t.value.slice(dl + 1);
          var grp = lijstVan(CS.organisaties && CS.organisaties.groepen).filter(function (g) { return g.id === gid; })[0];
          pasToe('organisatie', function () { a.organisatie = nm; a.organisatieGroep = gid; a.bestuurslaag = (grp && grp.bestuurslaag) || ''; });
          return true;
        }
        if (t.id === 'bewerk-tender-keuze') {
          pasToe('tendersoort', function () {
            a.tender = t.value;
            var geldig = [];
            try { var v = t.value === 'anders' ? { tender: [], groep: [], algemeen: CS.verfijningen.algemeen || [] } : CS.verfijningen.voor(t.value); geldig = v.tender.concat(v.groep, v.algemeen).map(function (k) { return k.id; }); } catch (e5) { geldig = []; }
            a.kenmerken = (Array.isArray(a.kenmerken) ? a.kenmerken : []).filter(function (k) { return geldig.indexOf(k) >= 0; });
          });
          return true;
        }
        if (t.getAttribute && t.getAttribute('data-bewerk-kenmerk')) {
          pasToe('wat erbij hoort', function () {
            var k = t.getAttribute('data-bewerk-kenmerk'), l = (Array.isArray(a.kenmerken) ? a.kenmerken : []).filter(function (x) { return x !== k; });
            if (t.checked) { l.push(k); }
            a.kenmerken = l;
          });
          return true;
        }
        if (t.getAttribute && t.getAttribute('data-bewerk-contract')) {
          pasToe('contractoptie', function () { CS.sjabloon.kiesContract(state, t.value); });
          return true;
        }
        return false;
      }
      bind(el, 'resultaat', 'change', function (ev) {
        var t = ev.target;
        var kaart = dichtstbij(t, 'details.eisen', el);
        if (t.matches && t.matches('.aftekenaar__naam, .aftekenaar__functie, .aftekenaar__anders')) { var bx = dichtstbij(t, '.aftekenaar', el); if (bx) { leesAftekenaar(bx); } return; }
        if (bewerkChange(t)) { return; }
        var li = dichtstbij(t, 'li.eis', el);
        var c = li ? vindComp(li.getAttribute('data-niveau')) : null;
        if (!li || !c) { return; }
        var eid = li.getAttribute('data-eis');
        if (t.matches('.eis__afgetekend')) {
          if (t.checked) {
            tekenAf(kaart, c, [eid]).then(function (ok) { if (!ok) { t.checked = false; } }).catch(function (err) { t.checked = false; aftekenFout(kaart, err.message); });
          } else {
            CS.sjabloon.aftekeningIntrekken(state, c, eid); app.bewaar(); verversKaart(kaart, c);
          }
        } else if (t.matches('.eis__opg-motivering')) {
          CS.sjabloon.opnemen(state, c, eid, t.value); app.bewaar();
        }
      });
      bind(el, 'resultaat', 'input', function (ev) {
        var t = ev.target;
        if (t.matches && t.matches('.aftekenaar__anders, .aftekenaar__naam')) { var bx = dichtstbij(t, '.aftekenaar', el); if (bx) { leesAftekenaar(bx); } }
      });
      function kantoorKlik(kk) {
        var K = CS.kantoor, soort = kk.getAttribute('data-kantoor');
        var w = K.vanState(state);
        if (soort === 'export') {
          var blob = new Blob([K.exportJson(w, kantoorContext(state))], { type: 'application/json' });
          var an = document.createElement('a');
          an.href = URL.createObjectURL(blob); an.download = 'terugkoppeling-voor-het-kantoor.json';
          document.body.appendChild(an); an.click(); document.body.removeChild(an);
          setTimeout(function () { URL.revokeObjectURL(an.href); }, 1000);
          return;
        }
        if (soort === 'weghalen') { kantoorForm = { soort: 'weghalen', eisId: kk.getAttribute('data-eis-id'), titel: kk.getAttribute('data-titel') }; verversStand(function () {}); return; }
        if (soort === 'toevoegen') { kantoorForm = { soort: 'toevoegen' }; verversStand(function () {}); return; }
        if (soort === 'annuleer') { kantoorForm = null; verversStand(function () {}); return; }
        if (soort === 'terugzetten') {
          var tz = K.terugzetten(w, kk.getAttribute('data-wijziging'));
          if (tz.ok) { K.zetInState(state, tz.wachtrij); if (CS.geheugen) { CS.geheugen.bewaarKantoor(tz.wachtrij); } app.bewaar(); verversStand(function () {}); }
          return;
        }
        if (soort === 'opslaan') {
          var f = kantoorForm, form = dichtstbij(kk, '.kantoor-form', el);
          if (!f || !form) { return; }
          var rd = form.querySelector('input[type=radio]:checked');
          var val = function (suffix) { var x = form.querySelector('#kantoor-form-' + suffix); return x ? x.value : ''; };
          var inv = { keuze: rd ? rd.value : '', toelichting: val('toelichting'), context: kantoorContext(state) };
          var res;
          if (f.soort === 'weghalen') {
            var kern = false;
            zelfSelectie(state).gekozen.forEach(function (e) { if (e.id === f.eisId && e.wettelijk_altijd) { kern = true; } });
            inv.eisId = f.eisId; inv.titel = f.titel; inv.wettelijk = kern;
            res = K.weghalen(w, inv);
          } else { inv.titel = val('titel'); inv.tekst = val('tekst'); res = K.toevoegen(w, inv); }
          if (!res.ok) {
            var fe = form.querySelector('.eis__fout');
            if (fe) { fe.textContent = res.fout; fe.hidden = false; }
            var fx = !rd ? form.querySelector('input[type=radio]') : null;
            if (fx) { fx.focus(); }
            return;
          }
          K.zetInState(state, res.wachtrij);
          if (CS.geheugen) { CS.geheugen.bewaarKantoor(res.wachtrij); }
          kantoorForm = null;
          app.bewaar(); verversStand(function () {});
        }
      }
      bind(el, 'resultaat', 'click', function (ev) {
        var t = ev.target;
        var kk = CS.kantoor ? dichtstbij(t, '[data-kantoor]', el) : null;
        if (kk) { ev.preventDefault(); try { kantoorKlik(kk); } catch (ek) { melding('fout', 'Dit is niet gelukt. Probeer het opnieuw.'); } return; }
        var ex = dichtstbij(t, '[data-export]', el);
        if (ex) {
          ev.preventDefault();
          if (zetKantoorBlok(state)) { return; }
          try { downloadExport(state, ex.getAttribute('data-export')); } catch (ee) { melding('fout', 'Dit is niet gelukt. Probeer het opnieuw.'); }
          return;
        }
        var bw = dichtstbij(t, '[data-bewerk]', el);
        if (bw) {
          ev.preventDefault();
          var sl = bw.getAttribute('data-bewerk');
          bewerkOpen = bewerkOpen === sl ? '' : sl;
          verversStand(function () { wijzigingMelding = wijzigingMelding; });
          var nw = el.ownerDocument.getElementById('wijzig-' + sl);
          if (nw) { try { nw.focus({ preventScroll: true }); } catch (e4) { nw.focus(); } }
          return;
        }
        var bl = dichtstbij(t, 'a[href="#bronnen"]', el);
        if (bl) {
          ev.preventDefault();
          var doel = el.querySelector('#bronnen');
          if (doel) { doel.scrollIntoView(); try { doel.focus({ preventScroll: true }); } catch (e0) { /* focus */ } }
          return;
        }
        var wk = dichtstbij(t, '[data-weg]', el);
        if (wk) {
          ev.preventDefault();
          var wli = dichtstbij(wk, 'li', el);
          var wc = wli ? vindComp(wli.getAttribute('data-niveau')) : null;
          if (wc) {
            CS.sjabloon.opnemen(state, wc, wli.getAttribute('data-eis'), '');
            app.bewaar(); verversStand(function () { /* opnieuw tekenen */ });
          }
          return;
        }
        var docKnop = dichtstbij(t, '[data-eisactie="document-aftekenen"]', el);
        if (docKnop) {
          ev.preventDefault();
          var box = dichtstbij(docKnop, '.documentaftekenen', el);
          leesAftekenaar(box);
          if (!state.aftekenaar || !state.aftekenaar.naam || !state.aftekenaar.functie) { aftekenFout(box, 'Vul eerst uw naam en functie in.'); return; }
          aftekenFout(box, '');
          CS.sjabloon.documentAftekenen(state).then(function (a) {
            app.bewaar();
            var rg = box.querySelector('.documentaftekenen__regel');
            if (rg) { rg.textContent = CS.sjabloon.aftekenRegel(a); }
          }).catch(function (err) { aftekenFout(box, err.message); });
          return;
        }
        var ga = dichtstbij(t, '[data-ga]', el);
        if (ga) { ev.preventDefault(); wijzigingMelding = null; bewerkOpen = ''; app.gaNaar(ga.getAttribute('data-ga')); return; }
        var ek = dichtstbij(t, '[data-eisactie]', el);
        if (ek) { ev.preventDefault(); try { eisActie(ek); } catch (err2) { melding('fout', 'Dit is niet gelukt. Probeer het opnieuw. ' + (err2 && err2.message ? err2.message : '')); } return; }
        var vs = dichtstbij(t, '[data-voorstel]', el);
        if (vs) {
          ev.preventDefault();
          var eid = vs.getAttribute('data-eis-id');
          if (!state.aanpassingen || typeof state.aanpassingen !== 'object') { state.aanpassingen = {}; }
          var tl = Array.isArray(state.aanpassingen.toegevoegd) ? state.aanpassingen.toegevoegd.slice() : [];
          if (vs.getAttribute('data-voorstel') === 'toevoegen') { if (tl.indexOf(eid) < 0) { tl.push(eid); } }
          else { tl = tl.filter(function (x) { return x !== eid; }); }
          state.aanpassingen.toegevoegd = tl;
          app.bewaar(); verversStand(function () { /* opnieuw tekenen */ });
          return;
        }
        var knop = dichtstbij(t, '[data-actie]', el);
        if (!knop) { return; }
        var actie = knop.getAttribute('data-actie');
        var niveau = knop.getAttribute('data-niveau');
        ev.preventDefault();
        if (KANTOOR_ACTIES[actie] && zetKantoorBlok(state)) { return; }
        try {
          if (actie === 'print') { root.print(); }
          else if (actie === 'opnieuw') { wijzigingMelding = null; bewerkOpen = ''; kantoorForm = null; app.opnieuw(); }
          else if (actie === 'alles') { CS.sjabloon.downloadAlles(state).then(function () { registreerToevoegingen(state); }).catch(function (e6) { melding('fout', 'Dit is niet gelukt. Probeer het opnieuw. ' + (e6 && e6.message ? e6.message : '')); }); }
          else if (actie === 'tender') { CS.sjabloon.downloadTender(state); registreerToevoegingen(state); }
          else if (actie === 'leren-export') { CS.leren.download(); }
          else if (actie === 'verantwoording') { CS.sjabloon.downloadVerantwoording(state); }
          else if (actie === 'pve' || actie === 'motivering') {
            var cc = vindComp(niveau);
            if (cc) { if (actie === 'pve') { CS.sjabloon.downloadPve(state, cc); } else { CS.sjabloon.downloadMotivering(state, cc); } }
          }
          else if (actie === 'download') {
            var c = vindComp(niveau);
            if (c) { CS.sjabloon.download(state, c); registreerToevoegingen(state); }
          } else if (actie === 'voorbeeld') {
            var doc = el.querySelector('#voorbeeld-' + niveau);
            if (!doc) { return; }
            if (doc.hasAttribute('hidden')) {
              if (!doc.getAttribute('data-gevuld')) {
                var comp = vindComp(niveau);
                var res = comp ? CS.sjabloon.maak(state, comp) : null;
                doc.innerHTML = res && res.voorbeeldHtml ? res.voorbeeldHtml : '<p>Er is geen voorbeeld beschikbaar.</p>';
                doc.setAttribute('data-gevuld', '1');
              }
              doc.removeAttribute('hidden');
              knop.setAttribute('aria-expanded', 'true');
              knop.textContent = 'Verberg sjabloon';
            } else {
              doc.setAttribute('hidden', '');
              knop.setAttribute('aria-expanded', 'false');
              knop.textContent = 'Bekijk sjabloon';
            }
          }
        } catch (err) {
          melding('fout', 'Dit is niet gelukt. Probeer het opnieuw. ' + (err && err.message ? err.message : ''));
        }
      });
    },
    valideer: function () { return []; }
  };

  [indeling, resultaat].forEach(function (s) {
    var bestaand = CS.schermen.filter(function (x) { return x.id === s.id; });
    if (!bestaand.length) { CS.schermen.push(s); }
  });

  // Bij de ingang "Ik weet het niveau al" vervallen de stappen voor gegevens, controle en indeling.
  CS.schermen.forEach(function (s) {
    if (s.id === 'aanleveren' || s.id === 'gegevens' || s.id === 'indeling') {
      s.overslaan = function (state) { return !!state && state.ingang === 'zelf'; };
    }
    // Lichte route (yaml): controle en indeling vervallen; aanleveren blijft voor de korte vragen.
    if (s.id === 'gegevens' || s.id === 'indeling') {
      var eerder = s.overslaan;
      s.overslaan = function (state) { return eerder(state) || (typeof CS.lichteRoute === 'function' && CS.lichteRoute(state)); };
    }
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
