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
      punten.push({ tekst: 'Bij ' + bivOnbekend.map(function (s) { return soortLabel(s); }).join(', ') + ' is een score niet ingevuld.', doel: 'indeling', linkTekst: 'Pas de uitgangspunten aan' });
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
      (verpl ? ' <span class="label label--neutraal">Verplaatst</span>' : '') + '</th>' +
      '<td data-l="Soort">' + esc(soortLabel(k.soort)) + '</td>' +
      '<td data-l="Reden" class="tabel__reden" title="' + esc(redenen.join(' ')) + '"><span>' + (redenen.length ? esc(redenen.join(' ')) : 'Geen reden vastgelegd.') + '</span></td>' +
      '<td class="tabel__actie"><button type="button" class="knop knop--secundair knop--klein" data-actie="verplaats" data-kolom="' + esc(kid) +
      '" aria-expanded="' + open + '" aria-controls="verplaats-rij-' + esc(kid) + '">Verplaats<span class="verborgen"> ' + esc(k.naam) + '</span></button></td></tr>';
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
      var tekst = inf.label + (inf.naam && n !== 'uitzoeken' ? ' - ' + inf.naam : '') + (n === berekend ? ' (voorstel)' : '');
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
      '<div class="kaart__kop"><h3 class="kaart__titel">' + niveauLabelHtml(id) + ' ' + esc(info.naam || '') + '</h3>' +
      '<span>' + esc(aantalTekst(lijst.length, 'gegeven', 'gegevens')) + '</span></div><div class="kaart__inhoud">';
    if (info.uitleg) { h += '<p class="kaart__uitleg"><strong>Wat dit voor uw contract betekent:</strong> ' + esc(info.uitleg) + '</p>'; }
    if (id === 'uitzoeken') {
      h += '<div class="melding melding--waarschuwing">' + ontbreektHtml(state) + '</div>' +
        '<div class="knoppenrij print-verberg"><button type="button" class="knop knop--secundair knop--klein" data-actie="voorlopig">Zet voorlopig op het hoogste niveau</button></div>';
    }
    if (c.losgekoppeld) { h += '<p class="kaart__uitleg">' + esc('Gegevens van een combinatie die hier blijven, zijn losgekoppeld: alleen een pseudoniem, geen koppelsleutel naar het hoogste compartiment.') + '</p>'; }
    var eerste = lijst.slice(0, 8), rest = lijst.slice(8);
    h += gegevensTabel(state, eerste, id);
    if (rest.length) {
      var restOpen = rest.some(function (e) { var q = e.kolom && e.kolom.id; return openVerplaats[q] || (state.verplaatsingen && state.verplaatsingen[q]); });
      h += '<details class="uitklap"' + (restOpen ? ' open' : '') + '><summary>Toon alle ' + lijst.length + ' gegevens</summary>' + gegevensTabel(state, rest, id) + '</details>';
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
    var r = regels();
    var h = '<p>Het niveau volgt uit twee dingen: hoe belangrijk het proces is (de kritikaliteit) en hoe gevoelig de gegevens zijn (de classificatie).</p>';
    h += '<p>Deze site rekent met vaste regels en gebruikt geen taalmodel. SVB-profiel A, B en C horen indicatief bij SEAL-2, SEAL-3 en SEAL-4. Wettelijke eisen blijven altijd de ondergrens.</p>';
    var nrs = lijstVan(r.niveauRegels);
    function regelVan(id) { return nrs.filter(function (x) { return x && x.id === id; })[0]; }
    function lbl(id) { return id ? niveauInfo(id).label : ''; }
    var zinnen = ['Ontbreekt er iets? Dan komen de gegevens bij \'Eerst uitzoeken\'.'];
    var rGeheim = regelVan('n-geheim'), rVertr = regelVan('n-vertrouwelijk'), rBiv = regelVan('n-biv-hoog');
    if (regelVan('n-matrix')) { zinnen.push('Wij zoeken het soort gegevens en het belang van het proces op in vaste regels.'); }
    if (rGeheim) { zinnen.push('Is de vertrouwelijkheid geheim? Dan wordt het ' + lbl(rGeheim.niveau) + '.'); }
    if (rVertr) { zinnen.push('Is de vertrouwelijkheid vertrouwelijk? Dan wordt het minimaal ' + lbl(rVertr.niveau) + '.'); }
    if (rBiv) { zinnen.push('Is beschikbaarheid of integriteit ' + rBiv.drempelHoog + ' of hoger? Dan wordt het minimaal ' + lbl(rBiv.niveau) + '.'); }
    if (regelVan('n-staatsgeheim')) { zinnen.push('Gaat het om staatsgeheimen? Dan gelden eigen regels. Overleg met uw beveiligingsambtenaar.'); }
    zinnen.push('Raakt meer dan één regel? Dan telt de hoogste uitkomst.');
    h += '<p><strong>De regels in gewone taal:</strong></p><ul class="lijst">' +
      zinnen.map(function (z) { return '<li>' + esc(z) + '</li>'; }).join('') + '</ul>';
    return h;
  }

  function haalIndeling(state) {
    var comps = [], sm = null;
    try {
      comps = lijstVan(CS.sjabloon && CS.sjabloon.compartimenten ? CS.sjabloon.compartimenten(state) : CS.indeling.compartimenten(state));
    } catch (e) { comps = []; }
    try { sm = CS.indeling.samenvatting(state); } catch (e2) { sm = null; }
    return { comps: comps, sm: sm };
  }

  function uitgangspuntenHtml(state) {
    var krit = (state.aankoop || {}).kritikaliteit;
    var h = '<details class="uitklap" id="uitgangspunten"' + (uitgangspuntenOpen ? ' open' : '') + '><summary>Uitgangspunten aanpassen</summary>';
    var vast = vastgesteldVan(state), afw = false;
    if (vast) {
      h += '<p id="uitgangspunten-kop">' + esc('Dit zijn de standaardinstellingen van ' + vast.organisatie + '. Vastgesteld op ' + CS.consensus.datumLang(vast.datum) + ' door ' + CS.consensus.vastgesteldDoor(vast) + '.') + '</p>';
    } else {
      h += '<p><button type="button" class="knop knop--link" data-ga="onboarding">Onboarding starten</button></p>';
    }
    h += '<p>' + esc('Het proces staat standaard op "Kern", omdat dit niet uit de gegevens is af te leiden. B, I en V volgen automatisch uit het soort gegevens. Het zijn voorbeeldwaarden die u hier kunt aanpassen.') + '</p>';
    h += '<fieldset class="keuzegroep" id="uitgangspunt-kritikaliteit"><legend class="keuzegroep__legenda">Hoe belangrijk is het proces?</legend>';
    lijstVan(regels().kritikaliteit).filter(function (k) { return k.id !== 'onbekend'; }).forEach(function (k) {
      h += '<label class="radio"><input type="radio" id="krit-' + esc(k.id) + '" name="uitgangspunt-kritikaliteit" value="' + esc(k.id) + '" data-krit="1"' +
        (krit === k.id ? ' checked' : '') + '><span class="radio__tekst"><span>' + esc(k.label + (vast && krit === k.id && kritWijktAf(state) ? ' (aangepast)' : '')) + '</span>' +
        (k.uitleg ? '<span class="radio__uitleg">' + esc(k.uitleg) + '</span>' : '') + '</span></label>';
    });
    h += '</fieldset>';
    var soorten = usedSoorten(state).filter(function (x) { return x !== 'onbekend'; });
    if (soorten.length) {
      h += '<div class="tabelwrap"><table class="tabel tabel--compact"><thead><tr><th scope="col">Soort gegevens</th><th scope="col">B</th><th scope="col">I</th><th scope="col">V</th></tr></thead><tbody>' +
        soorten.map(function (x) {
          var g = (state.groepen || {})[x] || {};
          var sd = lijstVan(regels().gegevenssoorten).filter(function (q) { return q.id === x; })[0];
          var st = vast ? standaardBiv(x) : {};
          function cel(w, sw) { return '<td>' + esc(w) + (vast && w !== sw ? ' (aangepast)' : '') + '</td>'; }
          if (vast && wijktAf(g, st)) { afw = true; }
          return '<tr><td>' + esc(sd ? sd.label : x) + '</td>' + cel(g.b == null ? '' : g.b, st.b == null ? '' : st.b) + cel(g.i == null ? '' : g.i, st.i == null ? '' : st.i) + cel(g.v || '', st.v || '') + '</tr>';
        }).join('') + '</tbody></table></div>';
    }
    if (vast && (afw || kritWijktAf(state))) {
      h += '<p><button type="button" class="knop knop--secundair" data-actie="standaard">Terug naar standaard</button></p>';
    }
    return h + '</details>';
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
    var H = niveauInfo(adv.hoogste).label;
    var keuze = state.splitsKeuze || adv.advies;
    var opties = [
      ['buiten', 'Houd deze ' + adv.n + ' gegevens buiten de uitbesteding of pseudonimiseer ze'],
      ['perceel', 'Eén leverancier, per niveau een eigen eisenpakket (perceel)'],
      ['hoogste', 'Alles op ' + H],
      ['meerdere', 'Meerdere leveranciers, per niveau een eigen contract']
    ];
    var h = '<fieldset class="keuzegroep" id="splitsadvies"><legend class="keuzegroep__legenda">Wat is de zuinigste opzet?</legend>' +
      '<p>' + esc('Advies: ' + adv.zin) + '</p>' +
      '<p class="radio__uitleg">' + esc('Pseudonimiseren is namen en nummers vervangen door codes. Een perceel is een deel van de opdracht met eigen eisen.') + '</p>';
    opties.forEach(function (o) {
      var f = adv.opties[o[0]];
      var extra = o[0] === 'meerdere' ? ' Elk extra contract kost aanbestedings- en beheerwerk.' : '';
      h += '<label class="radio"><input type="radio" name="splitsing" value="' + esc(o[0]) + '" data-splits="1"' + (keuze === o[0] ? ' checked' : '') + '>' +
        '<span class="radio__tekst"><span>' + esc(o[1] + (adv.advies === o[0] ? ' (advies)' : '')) + '</span>' +
        '<span class="radio__uitleg">' + esc(splitsFeiten(f) + '.' + extra) + '</span></span></label>';
    });
    return h + '</fieldset>';
  }
  function zorgSplits(state, opnieuw) {
    try {
      var adv = CS.sjabloon.splitsAdvies(state);
      if (!adv) { if (state.splitsLog || state.splitsKeuze) { CS.sjabloon.kiesSplits(state, 'perceel'); } delete state.splitsKeuze; return; }
      if (!state.splitsKeuze) { CS.sjabloon.kiesSplits(state, adv.advies); }
      else if (opnieuw) { CS.sjabloon.kiesSplits(state, state.splitsKeuze); }
    } catch (e) { /* defensief */ }
  }

  var indeling = {
    id: 'indeling', volgorde: 5, titel: 'Zo delen wij uw gegevens in', kort: 'Indeling', inhoudBreed: true,
    render: function (state) {
      zorgKrit(state);
      try { CS.indeling.zorgVoorGroepen(state); } catch (e) { /* defensief */ }
      zorgSplits(state, false);
      var d = haalIndeling(state);
      var sm = d.sm || { totaal: kolommenVan(state).length, perNiveau: {}, hoogste: null, nietOpHoogste: 0, contracten: 0 };
      var h = splitsHtml(state);
      var buitenN = lijstVan(CS.sjabloon && CS.sjabloon.buitenKolommen ? CS.sjabloon.buitenKolommen(state) : []).length;
      if (buitenN) { h += '<p>' + esc(aantalTekst(buitenN, 'gegeven blijft', 'gegevens blijven') + ' buiten de uitbesteding. Uw organisatie bewaart ' + (buitenN === 1 ? 'dit' : 'deze') + ' zelf.') + '</p>'; }
      var uitg = uitgangspuntenHtml(state);
      if (!d.comps.length) {
        return h + '<div class="melding melding--waarschuwing"><p>Er zijn nog geen gegevens om in te delen.</p></div>';
      }
      var hoogLabel = sm.hoogste ? niveauInfo(sm.hoogste).label : 'het hoogste niveau';
      // Bovenaan alleen wat nog niet duidelijk is; de rest staat ingeklapt per niveau.
      var onduidelijk = d.comps.filter(function (c) { return (niveauId(c.niveau) || c.niveau) === 'uitzoeken'; });
      var duidelijk = d.comps.filter(function (c) { return (niveauId(c.niveau) || c.niveau) !== 'uitzoeken'; });
      if (onduidelijk.length) {
        h += '<div class="kaartenrij kaartenrij--een">' + onduidelijk.map(function (c) { return compartimentHtml(state, c); }).join('') + '</div>';
      }
      h += duidelijk.map(function (c) {
        var id = niveauId(c.niveau) || c.niveau, n = lijstVan(c.kolommen).length;
        return '<details class="uitklap"><summary>' + esc(niveauInfo(id).label + ': ' + aantalTekst(n, 'gegeven', 'gegevens')) + '</summary>' +
          '<div class="kaartenrij kaartenrij--een">' + compartimentHtml(state, c) + '</div></details>';
      }).join('');
      h += uitg;
      h += '<details class="uitklap"><summary>Hoe komen wij aan deze indeling?</summary>' + matrixHtml() + '</details>';
      return h;
    },
    koppel: function (el, state, app) {
      function gaVerder() { app.bewaar(); app.herteken(); }
      var uitg = el.querySelector('#uitgangspunten');
      if (uitg) { bind(uitg, 'indeling', 'toggle', function () { uitgangspuntenOpen = uitg.open; }); }
      bind(el, 'indeling', 'change', function (ev) {
        var sel = ev.target;
        if (sel && sel.getAttribute && sel.getAttribute('data-splits')) {
          try { CS.sjabloon.kiesSplits(state, sel.value); } catch (e) { /* defensief */ }
          gaVerder();
          return;
        }
        if (sel && sel.getAttribute && sel.getAttribute('data-krit')) {
          state.aankoop.kritikaliteit = sel.value;
          state.aankoop.kritAangepast = true;
          zorgSplits(state, true);
          uitgangspuntenOpen = true;
          gaVerder();
          return;
        }
        if (sel && sel.getAttribute && sel.getAttribute('data-veld')) {
          var veld = sel.getAttribute('data-veld'), soort = sel.getAttribute('data-soort');
          var groep = state.groepen && state.groepen[soort];
          if (!groep) { return; }
          if (veld === 'v') { groep.v = sel.value; }
          else { groep[veld] = sel.value === '' ? null : parseInt(sel.value, 10); }
          groep.aangepast = true;
          zorgSplits(state, true);
          uitgangspuntenOpen = true;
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
          if (!(state.verplaatsingen && state.verplaatsingen[q])) { openVerplaats[q] = !openVerplaats[q]; }
          gaVerder();
          if (openVerplaats[q]) { var z = el.ownerDocument.getElementById('verplaats-' + q); if (z) { z.focus(); } }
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
        var vst = dichtstbij(t, '[data-actie="voorstel"]', el);
        if (vst) {
          ev.preventDefault();
          var kaart = dichtstbij(vst, '.kaart', el);
          var sd = kaart && kaart.getAttribute('data-soort');
          if (!sd) { return; }
          var vs = null;
          try { vs = CS.indeling.bivVoorstel(sd); } catch (e) { vs = null; }
          if (!vs) { vs = soortInfo(sd).biv || { b: null, i: null, v: 'onbekend' }; }
          state.groepen[sd] = { b: vs.b == null ? null : vs.b, i: vs.i == null ? null : vs.i, v: vs.v || 'onbekend', aangepast: false };
          uitgangspuntenOpen = true;
          gaVerder();
          return;
        }
        var std = dichtstbij(t, '[data-actie="standaard"]', el);
        if (std) {
          ev.preventDefault();
          Object.keys(state.groepen || {}).forEach(function (sid) {
            var q = standaardBiv(sid);
            state.groepen[sid] = { b: q.b == null ? null : q.b, i: q.i == null ? null : q.i, v: q.v || 'onbekend', aangepast: false };
            if (q.vastgesteld) { state.groepen[sid].vastgesteld = true; }
          });
          var sk = null;
          try { sk = CS.indeling.standaardKritikaliteit(state); } catch (e) { sk = null; }
          state.aankoop.kritikaliteit = sk && sk !== 'onbekend' ? sk : 'kern';
          state.aankoop.kritAangepast = false;
          zorgSplits(state, true);
          uitgangspuntenOpen = true;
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
  function voorstellenHtml(state) {
    var l = (CS.sjabloon && typeof CS.sjabloon.voorstellen === 'function') ? CS.sjabloon.voorstellen(state) : [];
    if (!l.length) { return ''; }
    return '<details class="uitklap voorstellen" open><summary>Misschien wilt u deze eisen er ook bij (' + l.length + ')</summary><ul class="lijst">' +
      l.map(function (v) {
        return '<li><strong>' + esc(v.titel) + '</strong>' + (v.reden ? '<br><span class="downloads__doel">' + esc(v.reden) + '</span>' : '') + ' ' +
          '<button type="button" class="knop knop--secundair knop--klein print-verberg" data-voorstel="' + (v.toegevoegd ? 'verwijder' : 'toevoegen') + '" data-eis-id="' + esc(v.id) + '">' +
          (v.toegevoegd ? 'Verwijderen' : 'Toevoegen') + '<span class="verborgen"> ' + esc(v.titel) + '</span></button></li>';
      }).join('') + '</ul></details>';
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
      h += '<details class="uitklap eisen"><summary>Eisen en motivering (' + lijstE.length + ')</summary>' + aftekenaarHtml(state, id) + '<ul class="eisen__lijst">' +
        lijstE.map(function (e, i) {
          var kop = '';
          if (wetN && i === 0) { kop = groepKop('Wettelijke ondergrens', 'Deze eisen volgen uit de wet en kunnen niet vervallen.'); }
          else if (wetN && i === wetN) { kop = groepKop('Overige eisen', 'Deze eisen kunt u aanpassen, met een onderbouwing.'); }
          return kop + eisRij(state, c, e, i, false);
        }).join('') + '</ul></details>';
    }
    if (eerste) { h += voorstellenHtml(state); }
    var uit = (CS.sjabloon && CS.sjabloon.afgevallen) ? CS.sjabloon.afgevallen(state, c) : [];
    if (uit.length) {
      h += '<details class="uitklap weggevallen"><summary>Weggevallen eisen (' + uit.length + ')</summary>' +
        '<p>Deze eisen passen niet bij dit niveau of bij wat u inkoopt. Bij elke eis staat waarom.</p>' + weggevallenLijst(c, uit) + '</details>';
    }
    var sv = (CS.sjabloon && CS.sjabloon.svbOverzicht) ? CS.sjabloon.svbOverzicht(state, c) : null;
    if (sv && sv.totaal) {
      h += '<details class="uitklap svbmaatregelen"><summary>SVB-maatregelen: ' + sv.opgenomen.length + ' van ' + sv.totaal + ' opgenomen</summary>' +
        '<p>De SVB-bibliotheek is een concept. Deze maatregelen zijn niet opgenomen. Bij elke maatregel staat waarom.</p>' +
        redenLijst(sv.nietOpgenomen.map(function (x) { return { titel: x.id + ' ' + x.titel, reden: x.reden }; })) + '</details>';
    }
    h += '<ul class="downloads print-verberg">' +
      downloadRij('pve', id, 'Download Programma van Eisen', 'De eisenlijst om in uw bestek te zetten.') +
      downloadRij('motivering', id, 'Download motivering', 'Bij elke eis de bron en de reden. Ook de weggevallen eisen en uw onderbouwingen.') +
      '<li><button type="button" class="knop knop--link knop--klein" data-actie="voorbeeld" data-niveau="' + esc(id) + '" aria-expanded="false" aria-controls="voorbeeld-' + esc(id) + '">Bekijk sjabloon</button> <span class="downloads__doel">Leest u het contract eerst op het scherm.</span></li>' +
      downloadRij('download', id, 'Download contractsjabloon', 'Het contract met de eisen voor dit niveau.') + '</ul>';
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
  function downloadRij(actie, id, tekst, doel) {
    return '<li><button type="button" class="knop knop--link knop--klein" data-actie="' + esc(actie) + '" data-niveau="' + esc(id) + '">' + esc(tekst) + '</button> <span class="downloads__doel">' + esc(doel) + '</span></li>';
  }

  function eisRij(state, c, e, i, bewerk) {
    var id = niveauId(c.niveau) || c.niveau;
    var uid = 'eis-' + id + '-' + i;
    var m = e.motivering || {};
    var h = '<li class="eis' + (e.vervallen ? ' eis--vervallen' : '') + (bewerk ? ' eis--bewerk' : '') + '" data-niveau="' + esc(id) + '" data-eis="' + esc(e.id) + '" data-index="' + i + '">';
    h += '<h4 class="eis__kop">' + esc(e.vervallen ? 'Vervallen' : e.nr) + ' ' + esc(e.titel) +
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
      if (e.opgenomen) {
        h += '<div class="veld print-verberg"><label for="' + uid + '-om">Motivering (optioneel)</label><textarea id="' + uid + '-om" class="eis__opg-motivering" rows="3">' + esc(e.opgenomenMotivering || '') + '</textarea></div>' +
          '<p class="eis__opg-tekst print-only">' + esc(e.opgenomenMotivering || '') + '</p>';
      }
      if (!e.vervallen) { h += aftekenHtml(e, uid); }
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
  function aftekenaarHtml(state, id) {
    var w = state.aftekenaar || {};
    return '<div class="aftekenaar print-verberg"><div class="veld"><label for="afn-' + id + '">Naam</label><input type="text" id="afn-' + id + '" class="invoer aftekenaar__naam" value="' + esc(w.naam || '') + '" autocomplete="name"></div>' +
      '<div class="veld"><label for="aff-' + id + '">Functie</label><input type="text" id="aff-' + id + '" class="invoer aftekenaar__functie" value="' + esc(w.functie || '') + '" autocomplete="organization-title"></div>' +
      '<div class="knoppenrij"><button type="button" class="knop knop--secundair knop--klein" data-eisactie="alles-aftekenen">Alles aftekenen</button></div>' +
      '<p class="eis__fout aftekenaar__fout" role="alert" hidden></p></div>';
  }
  function weggevallenLijst(c, uit) {
    var id = niveauId(c.niveau) || c.niveau;
    return '<ul class="lijst weggevallen__lijst">' + uit.map(function (x, i) {
      var uid = 'weg-' + id + '-' + i;
      return '<li data-niveau="' + esc(id) + '" data-eis="' + esc(x.id) + '"><strong>' + esc(x.titel) + '</strong>: ' + esc(x.reden) +
        '<div class="veld print-verberg"><label for="' + uid + '">Motivering (optioneel)</label><textarea id="' + uid + '" class="weg__motivering" rows="2"></textarea></div>' +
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

  // Resultaat van de ingang "Ik weet het niveau al": een niveau voor het hele systeem, eisen uit CS.selectie.
  function zelfSelectie(state) {
    var z = state.zelf || {}, a = state.aankoop || {};
    var niveau = CS.selectie.niveauVan(z.niveau);
    var r = CS.selectie.selecteer({ niveau: niveau, tender: a.tender && a.tender !== 'anders' ? a.tender : null, scope: z.scope, omvang: z.omvang });
    r.niveau = niveau;
    return r;
  }
  function zelfResultaat(state) {
    var a = state.aankoop || {}, z = state.zelf || {}, r = zelfSelectie(state);
    var zicht = r.afvallers.filter(function (x) { return x.zichtbaar; });
    var eis = function (e) { return '<li><strong>' + esc(e.titel) + '</strong><br><span class="toelichting">' + esc(e.reden) + '</span></li>'; };
    var af = function (e) { return '<li><strong>' + esc(e.titel) + '</strong><br><span class="toelichting">' + esc(e.reden) + '</span></li>'; };
    return '<div class="melding melding--succes"><p>SEAL-' + r.niveau + ': ' + esc(aantalTekst(r.gekozen.length, 'eis', 'eisen')) + ' voor het hele systeem.</p></div>' +
      '<h2 class="tussenkop">Uw keuzes</h2><dl class="overzicht">' +
      overzichtRij('Organisatie', a.organisatie || 'Niet ingevuld', 'aankoop') +
      overzichtRij('Uitbesteding', a.naam || 'Niet ingevuld', 'aankoop') +
      overzichtRij('SEAL-niveau of profiel', /^profiel/.test(z.niveau || '') ? 'Profiel ' + z.niveau.slice(-1) + ' (SEAL-' + r.niveau + ')' : 'SEAL-' + r.niveau, 'aankoop') +
      overzichtRij('Scope', (CS.selectie.scopes()[z.scope] || {}).omschrijving || z.scope, 'aankoop') +
      overzichtRij('Omvang', (CS.selectie.omvangKlassen()[z.omvang] || {}).omschrijving || z.omvang, 'aankoop') + '</dl>' +
      '<h2 class="tussenkop">Eisen</h2><details class="uitklap" open><summary>' + esc(aantalTekst(r.gekozen.length, 'eis', 'eisen')) + '</summary><ul class="lijst">' + r.gekozen.map(eis).join('') + '</ul></details>' +
      '<h2 class="tussenkop">Weggevallen eisen</h2><details class="uitklap"><summary>' + esc(aantalTekst(zicht.length, 'eis', 'eisen')) + '</summary><ul class="lijst">' + zicht.map(af).join('') + '</ul></details>' +
      '<div class="melding melding--waarschuwing"><p>' + esc((CS.sjabloonTeksten && CS.sjabloonTeksten.disclaimer) || DISCLAIMER) + '</p></div>';
  }

  var resultaat = {
    id: 'resultaat', volgorde: 6, titel: 'Uw contractsjablonen', kort: 'Resultaat', geenVolgende: true, inhoudBreed: true,
    render: function (state) {
      if (state.ingang === 'zelf' && CS.selectie && CS.selectieregels) return zelfResultaat(state);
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
      var h = '<div id="resultaat-melding" aria-live="polite"></div>';
      if (n && aanwezig) {
        h += '<div class="melding melding--succes"><p>Wij hebben ' + n + ' ' +
          (n === 1 ? 'contractsjabloon' : 'contractsjablonen') + ' voor u gemaakt.</p></div>';
      } else if (n) {
        h += '<div class="melding melding--waarschuwing"><p>Het maken van de sjablonen is nu niet beschikbaar.</p></div>';
      } else {
        h += '<div class="melding melding--waarschuwing"><p>Wij konden nog geen sjabloon maken.</p></div>';
      }
      if (n && aanwezig && typeof CS.sjabloon.downloadTender === 'function') {
        h += '<div class="knoppenrij print-verberg"><button type="button" class="knop knop--primair" data-actie="tender">Download het sjabloon voor deze tender</button></div>' +
          '<p class="downloads__doel">Eén bestand met alle percelen, eisen, weggevallen eisen en motivering. Bedoeld voor de tender.</p>';
      }
      h += '<h2 class="tussenkop">Uw keuzes</h2><dl class="overzicht">' +
        overzichtRij('Organisatie', a.organisatie || 'Niet ingevuld', 'aankoop') +
        overzichtRij('Uitbesteding', a.naam || 'Niet ingevuld', 'aankoop') +
        overzichtRij('Proceskritikaliteit', kritikaliteitLabel(a.kritikaliteit), 'indeling') +
        overzichtRij('Aanlevering', aanleveringTekst(state), 'aanleveren') + '</dl>';
      if (contracten.length) {
        h += '<h2 class="tussenkop">Uw sjablonen</h2><div class="kaartenrij">' +
          contracten.map(function (c, i) { return aanwezig ? sjabloonKaart(state, c, i === 0) : ''; }).join('') + '</div>';
      }
      try { h += CS.onsSysteem ? CS.onsSysteem.sectie(state, contracten) : ''; } catch (eo) { /* defensief */ }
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
      h += '<h2 class="tussenkop">Overig</h2><ul class="downloads downloads--overig print-verberg">' +
        '<li>Verantwoording: hoe wij uw gegevens hebben ingedeeld, per gegeven.</li>' +
        (CS.leren && typeof CS.leren.download === 'function' ? '<li>Geleerde aanpassingen: uw eerdere wijzigingen op grond van de wet, om te delen.</li>' : '') + '</ul>' +
        '<div class="knoppenrij print-verberg">';
      if (aanwezig && typeof CS.sjabloon.downloadVerantwoording === 'function') {
        h += '<button type="button" class="knop knop--secundair" data-actie="verantwoording">Download verantwoording</button>';
      }
      if (CS.leren && typeof CS.leren.download === 'function') {
        h += '<button type="button" class="knop knop--secundair" data-actie="leren-export">Download geleerde aanpassingen</button>';
      }
      h += '<button type="button" class="knop knop--secundair" data-actie="print">Print dit overzicht</button>' +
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
          app.bewaar(); app.herteken();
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
        if (focus && focus.focus) { focus.focus(); }
      }
      function aftekenFout(kaart, tekst) {
        var f = kaart && kaart.querySelector('.aftekenaar__fout');
        if (f) { f.textContent = tekst; f.hidden = !tekst; }
      }
      function leesAftekenaar(kaart) {
        var n = kaart.querySelector('.aftekenaar__naam'), f = kaart.querySelector('.aftekenaar__functie');
        state.aftekenaar = { naam: n ? n.value.trim() : '', functie: f ? f.value.trim() : '' };
        app.bewaar();
        Array.prototype.forEach.call(el.querySelectorAll('.aftekenaar__naam'), function (x) { if (x !== n) { x.value = state.aftekenaar.naam; } });
        Array.prototype.forEach.call(el.querySelectorAll('.aftekenaar__functie'), function (x) { if (x !== f) { x.value = state.aftekenaar.functie; } });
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
      bind(el, 'resultaat', 'change', function (ev) {
        var t = ev.target;
        var kaart = dichtstbij(t, 'details.eisen', el);
        if (t.matches && t.matches('.aftekenaar__naam, .aftekenaar__functie') && kaart) { leesAftekenaar(kaart); return; }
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
      bind(el, 'resultaat', 'click', function (ev) {
        var t = ev.target;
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
            var tx = wli.querySelector('.weg__motivering');
            CS.sjabloon.opnemen(state, wc, wli.getAttribute('data-eis'), tx ? tx.value : '');
            app.bewaar(); app.herteken();
          }
          return;
        }
        var allesKnop = dichtstbij(t, '[data-eisactie="alles-aftekenen"]', el);
        if (allesKnop) {
          ev.preventDefault();
          var ak = dichtstbij(allesKnop, 'details.eisen', el);
          var first = ak && ak.querySelector('li.eis');
          var ac = first ? vindComp(first.getAttribute('data-niveau')) : null;
          if (ak && ac) { tekenAf(ak, ac, null).catch(function (err) { aftekenFout(ak, err.message); }); }
          return;
        }
        var ga = dichtstbij(t, '[data-ga]', el);
        if (ga) { ev.preventDefault(); app.gaNaar(ga.getAttribute('data-ga')); return; }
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
          app.bewaar(); app.herteken();
          return;
        }
        var knop = dichtstbij(t, '[data-actie]', el);
        if (!knop) { return; }
        var actie = knop.getAttribute('data-actie');
        var niveau = knop.getAttribute('data-niveau');
        ev.preventDefault();
        try {
          if (actie === 'print') { root.print(); }
          else if (actie === 'opnieuw') { app.opnieuw(); }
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
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
