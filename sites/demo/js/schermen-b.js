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
  var keuzeVerplaats = {};
  var uitgangspuntenOpen = false;

  function zorgKrit(state) {
    state.aankoop = state.aankoop || {};
    if (!state.aankoop.kritikaliteit || state.aankoop.kritikaliteit === 'onbekend') { state.aankoop.kritikaliteit = 'kern'; }
  }

  function kolomRij(state, e, berekendNiveau) {
    var k = e.kolom || {};
    var kid = k.id;
    var verpl = state.verplaatsingen && state.verplaatsingen[kid];
    var redenen = lijstVan(e.redenen);
    // Verplaatst: laat zien waar het vandaan komt (het voorstel van de regels), waar het nu staat en de reden.
    // De technische regelredenen staan dan alleen nog in de tooltip (wens Octavian 10 dec).
    // Alleen een verplaatsing door de gebruiker telt als "verplaatst". Een gegeven dat door de keuze
    // "één contract" op het hoogste niveau valt, krijgt alleen een korte uitleg (Octavian 10 dec).
    var doorSplits = verpl && !verpl.doorGebruiker;
    if (doorSplits) { verpl = null; }
    var nuId = verpl ? (niveauId(verpl.niveau) || verpl.niveau) : '';
    if (verpl && nuId === berekendNiveau) { verpl = null; nuId = ''; }
    var lager = !!verpl && rang(nuId) < rang(berekendNiveau);
    var eigenReden = verpl ? String(verpl.reden || '').trim() : '';
    var mistReden = lager && !eigenReden;
    var open = !!openVerplaats[kid];
    var vanNaar = verpl ? 'Verplaatst van ' + niveauInfo(berekendNiveau).label + ' (voorstel) naar ' + niveauInfo(nuId).label : '';
    var redenCel = verpl
      ? '<strong>' + esc(vanNaar) + '.</strong> ' +
        (eigenReden ? 'Uw reden: ' + esc(eigenReden) : (lager ? '<span class="tekst--fout">Reden ontbreekt nog: een lager niveau vraagt een reden.</span>' : 'Geen reden opgegeven.'))
      : (doorSplits ? '<span class="tn-klein">Valt onder dit contract door uw keuze voor de verdeling over contracten.</span> ' : '') +
        (redenen.length ? esc(redenen.filter(function (r) { return !/^U verplaatste dit gegeven|^Volgens de regels was dit/.test(r); }).join(' ')) : 'Geen reden vastgelegd.');
    var h = '<tr data-kolom="' + esc(kid) + '"' + (verpl ? ' class="rij--verplaatst"' : '') + '><th scope="row" data-l="Gegeven">' + esc(k.naam) +
      (verpl ? ' <span class="label label--neutraal" title="' + esc(vanNaar) + '">Was ' + esc(niveauInfo(berekendNiveau).label) + '</span>' : '') + '</th>' +
      '<td data-l="Soort">' + esc(soortLabel(k.soort)) + '</td>' +
      '<td data-l="Reden" class="tabel__reden" title="' + esc(redenen.join(' ')) + '"><span>' + redenCel + '</span></td>' +
      '<td class="tabel__actie"><button type="button" class="knop knop--secundair knop--klein" data-actie="verplaats" data-kolom="' + esc(kid) +
      '" aria-expanded="' + open + '" aria-controls="verplaats-rij-' + esc(kid) + '">' + (verpl ? 'Wijzig' : 'Verplaats') + '<span class="verborgen"> ' + esc(k.naam) + '</span></button></td></tr>';
    if (open) {
      h += '<tr class="tabel__open" id="verplaats-rij-' + esc(kid) + '"><td colspan="4">' + verplaatsHtml(state, kid, berekendNiveau) + '</td></tr>';
    }
    return h;
  }
  // Paneel "Verplaats": eerst kiezen en een reden typen, pas met de knop Verplaatsen verandert de indeling
  // (wens Octavian 10 dec). Het redenveld begint leeg; een reden die het systeem zelf gaf staat niet in het veld.
  function verplaatsHtml(state, kid, berekend) {
    var verpl = (state && state.verplaatsingen && state.verplaatsingen[kid]) || null;
    var huidig = verpl && verpl.niveau ? (niveauId(verpl.niveau) || verpl.niveau) : (berekend || '');
    var gekozen = keuzeVerplaats[kid] || huidig;
    var eigen = verpl && verpl.doorGebruiker ? String(verpl.reden || '') : '';
    var h = '<div class="verplaats" data-kolom="' + esc(kid) + '"><div class="veld"><label class="veld__label" for="verplaats-' + esc(kid) + '">Naar welk niveau wilt u dit gegeven verplaatsen?</label>' +
      '<select class="keuze" id="verplaats-' + esc(kid) + '" data-kolom="' + esc(kid) + '" data-berekend="' + esc(berekend) + '">';
    var opties = ['seal4', 'seal3', 'seal2', 'seal1', 'seal0'];
    if (berekend === 'uitzoeken') { opties.push('uitzoeken'); }
    opties.forEach(function (n) {
      var inf = niveauInfo(n);
      var tekst = inf.label + (inf.naam && n !== 'uitzoeken' ? ' - ' + inf.naam : '') + (n === berekend ? ' (voorstel)' : '') + (verpl && n === huidig ? ' (nu)' : '');
      h += '<option value="' + n + '"' + (n === gekozen ? ' selected' : '') + '>' + esc(tekst) + '</option>';
    });
    h += '</select></div>' +
      '<div class="veld"><label class="veld__label" for="reden-' + esc(kid) + '">Waarom?</label>' +
      '<p class="veld__hint">Verplicht als het niveau lager wordt dan het voorstel (' + esc(niveauInfo(berekend).label) + '). Druk op Enter of klik op Verplaatsen.</p>' +
      '<p class="veld__fout" id="fout-verplaats-' + esc(kid) + '" hidden></p>' +
      '<input class="invoer" type="text" id="reden-' + esc(kid) + '" data-reden="' + esc(kid) + '" value="' + esc(eigen) + '"></div>' +
      '<div class="knoppenrij"><button type="button" class="knop knop--primair knop--klein" data-actie="verplaats-ok" data-kolom="' + esc(kid) + '">Verplaatsen</button>' +
      (verpl ? '<button type="button" class="knop knop--link knop--klein" data-actie="terug" data-kolom="' + esc(kid) + '">Terug naar ' + esc(niveauInfo(berekend).label) + ' (voorstel)</button>' : '') +
      '<button type="button" class="knop knop--link knop--klein" data-actie="verplaats" data-kolom="' + esc(kid) + '">Annuleren</button></div>';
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

  // De ambtenaar kan K alleen verhogen; lager kan via afwijken van het niveau.
  function kVerhogingHtml(state) {
    var tn = CS.tenderNiveau, v = tn && tn.voorstel(state);
    if (!v || tn.geenIct(state)) { return ''; }
    var kort = CS.matrix.tabel().rijen.filter(function (r) { return r.k === v.kTabel; })[0];
    var gekozen = v.kVerhoogd ? v.K : null;
    function optie(k, label) {
      return '<label class="radio"><input type="radio" id="kmin-' + (k || 'soort') + '" name="uitgangspunt-kmin" value="' + (k || '') + '" data-kmin="1"' +
        (gekozen === k ? ' checked' : '') + (k && k <= v.kTabel ? ' disabled' : '') + '><span class="radio__tekst"><span>' + esc(label) + '</span></span></label>';
    }
    return '<fieldset class="keuzegroep" id="uitgangspunt-k"><legend class="keuzegroep__legenda">Hoe lang kan uw organisatie zonder deze dienst?</legend>' +
      optie(null, 'Zoals de soort tender (K' + v.kTabel + ': ' + kort.label.toLowerCase() + ')') +
      [1, 2, 3, 4].map(function (k) { return optie(k, CS.matrix.K_KEUZE[k] + ' (K' + k + ')'); }).join('') +
      '<p class="tn-klein">Lager kan alleen via afwijken van het niveau, met onderbouwing.</p></fieldset>';
  }
  function uitgangspuntenHtml(state) {
    var krit = (state.aankoop || {}).kritikaliteit;
    var h = '<details class="uitklap" id="uitgangspunten"' + (uitgangspuntenOpen ? ' open' : '') + '><summary>Uitgangspunten aanpassen</summary>';
    h += kVerhogingHtml(state);
    h += '<fieldset class="keuzegroep" id="uitgangspunt-kritikaliteit"><legend class="keuzegroep__legenda">Hoe belangrijk is het proces?</legend>';
    lijstVan(regels().kritikaliteit).filter(function (k) { return k.id !== 'onbekend'; }).forEach(function (k) {
      h += '<label class="radio"><input type="radio" id="krit-' + esc(k.id) + '" name="uitgangspunt-kritikaliteit" value="' + esc(k.id) + '" data-krit="1"' +
        (krit === k.id ? ' checked' : '') + '><span class="radio__tekst"><span>' + esc(k.label) + '</span>' +
        (k.uitleg ? '<span class="radio__uitleg">' + esc(k.uitleg) + '</span>' : '') + '</span></label>';
    });
    h += '</fieldset>';
    var soorten = usedSoorten(state).filter(function (x) { return x !== 'onbekend'; });
    if (soorten.length) {
      // Nette BIV-tabel: volledige kolomnamen, gelijke breedtes, score met betekenis (wens Octavian 10 dec).
      var schaal = {}; lijstVan(regels().bivSchaal).forEach(function (q) { schaal[q.score] = String(q.label || '').split('/').pop().trim(); });
      var vlab = {}; lijstVan(regels().vNiveaus).forEach(function (q) { vlab[q.id] = q.label; });
      function score(n) { return n == null || n === '' ? '<span class="biv-leeg">nog niet bepaald</span>' : '<span class="biv-score">' + esc(n) + '</span> <span class="biv-uitleg">' + esc(schaal[n] || '') + '</span>'; }
      h += '<h3 class="biv-kop">Beschikbaarheid, integriteit en vertrouwelijkheid per soort gegevens</h3>' +
        '<div class="tabelwrap"><table class="tabel tabel--compact tabel--biv"><thead><tr><th scope="col">Soort gegevens</th><th scope="col">Beschikbaarheid<span class="biv-afk">B</span></th><th scope="col">Integriteit<span class="biv-afk">I</span></th><th scope="col">Vertrouwelijkheid<span class="biv-afk">V</span></th></tr></thead><tbody>' +
        soorten.map(function (x) {
          var g = (state.groepen || {})[x] || {};
          var sd = lijstVan(regels().gegevenssoorten).filter(function (q) { return q.id === x; })[0];
          return '<tr><th scope="row">' + esc(sd ? sd.label : x) + '</th><td>' + score(g.b) + '</td><td>' + score(g.i) + '</td><td>' + esc(vlab[g.v] || g.v || 'nog niet bepaald') + '</td></tr>';
        }).join('') + '</tbody></table></div>' +
        '<p class="tn-klein">B en I lopen van 1 (laag) tot 5 (zeer hoog). Ze volgen automatisch uit de soort gegevens.</p>';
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
    id: 'indeling', volgorde: 5, titel: 'Uw beschermingsniveau', kort: 'Niveau', inhoudBreed: true,
    render: function (state) {
      zorgKrit(state);
      try { CS.indeling.zorgVoorGroepen(state); } catch (e) { /* defensief */ }
      zorgSplits(state, false);
      var d = haalIndeling(state);
      var sm = d.sm || { totaal: kolommenVan(state).length, perNiveau: {}, hoogste: null, nietOpHoogste: 0, contracten: 0 };
      var h = (CS.tenderNiveau ? CS.tenderNiveau.html(state) : '') + (CS.tenderspecifiek ? CS.tenderspecifiek.statusBlok(state) : '');
      var meer = splitsHtml(state);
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
        h += '<h2 class="tussenkop">Nog niet duidelijk</h2><div class="kaartenrij kaartenrij--een">' + onduidelijk.map(function (c) { return compartimentHtml(state, c); }).join('') + '</div>';
      }
      meer += duidelijk.map(function (c) {
        var id = niveauId(c.niveau) || c.niveau, n = lijstVan(c.kolommen).length;
        return '<details class="uitklap"><summary>' + esc(niveauInfo(id).label + ': ' + aantalTekst(n, 'gegeven', 'gegevens')) + '</summary>' +
          '<div class="kaartenrij kaartenrij--een">' + compartimentHtml(state, c) + '</div></details>';
      }).join('');
      meer += uitg;
      // Alles wat niet nodig is voor het niveau staat ingeklapt: percelen, groepen en uitgangspunten.
      h += '<details class="uitklap"><summary>Meer detail: uw gegevens per groep en percelen</summary><div class="uitklap__inhoud">' + meer + '</div></details>';
      return h;
    },
    koppel: function (el, state, app) {
      if (CS.tenderNiveau && CS.tenderNiveau.koppel) { CS.tenderNiveau.koppel(el, state, app); }
      if (CS.tenderspecifiek) { CS.tenderspecifiek.koppel(el, state, app); }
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
        if (sel && sel.getAttribute && sel.getAttribute('data-kmin')) {
          state.aankoop.kVerhoging = sel.value ? parseInt(sel.value, 10) : null;
          uitgangspuntenOpen = true;
          gaVerder();
          return;
        }
        if (sel && sel.getAttribute && sel.getAttribute('data-krit')) {
          state.aankoop.kritikaliteit = sel.value;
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
        // Alleen onthouden; verplaatsen gebeurt pas met de knop.
        keuzeVerplaats[sel.getAttribute('data-kolom')] = sel.value;
      });
      // Opslaan van een verplaatsing: paneel dicht, terug naar de knop van dat gegeven. Ontbreekt een verplichte reden, dan blijft het open.
      function slaVerplaatsingOp(kid) {
        var doc = el.ownerDocument;
        var sel = doc.getElementById('verplaats-' + kid), inp = doc.getElementById('reden-' + kid);
        var berekend = sel ? sel.getAttribute('data-berekend') : '';
        var nieuw = sel ? sel.value : '';
        var reden = inp ? String(inp.value || '').trim() : '';
        if (nieuw && rang(nieuw) < rang(berekend) && !reden) {
          var f = doc.getElementById('fout-verplaats-' + kid);
          if (f) { f.textContent = 'Vul in waarom dit lager mag dan ' + niveauInfo(berekend).label + '.'; f.hidden = false; }
          if (inp) { inp.focus(); }
          return;
        }
        // Ankerpunt: de rij onder (of boven) het gegeven blijft op dezelfde plek op het scherm staan.
        var rij = doc.querySelector('tr[data-kolom="' + kid + '"]');
        var buur = null;
        for (var n = rij ? rij.nextElementSibling : null; n; n = n.nextElementSibling) { if (n.getAttribute('data-kolom')) { buur = n; break; } }
        if (!buur) { for (var m = rij ? rij.previousElementSibling : null; m; m = m.previousElementSibling) { if (m.getAttribute('data-kolom')) { buur = m; break; } } }
        var buurId = buur ? buur.getAttribute('data-kolom') : null;
        var buurTop = buur ? buur.getBoundingClientRect().top : null;
        state.verplaatsingen = state.verplaatsingen || {};
        if (nieuw === berekend) { delete state.verplaatsingen[kid]; }
        else { state.verplaatsingen[kid] = { niveau: nieuw, reden: reden, doorGebruiker: true }; }
        openVerplaats[kid] = false;
        delete keuzeVerplaats[kid];
        if (doc.activeElement && doc.activeElement.blur) { doc.activeElement.blur(); }
        gaVerder();
        // De kaart waar het gegeven nu staat gaat open; wat open was blijft open (app.herteken).
        var nieuweRij = doc.querySelector('tr[data-kolom="' + kid + '"]');
        for (var dd = nieuweRij ? nieuweRij.parentNode : null; dd && dd !== doc; dd = dd.parentNode) { if (dd.tagName === 'DETAILS') { dd.open = true; } }
        var win = doc.defaultView;
        if (buurId != null && win) {
          var nb = doc.querySelector('tr[data-kolom="' + buurId + '"]');
          if (nb) { var d = nb.getBoundingClientRect().top - buurTop; if (Math.abs(d) > 1) { win.scrollTo(win.pageXOffset, win.pageYOffset + d); } }
        }
      }
      // Enter in het redenveld slaat op en gaat niet naar de volgende stap.
      bind(el, 'indeling', 'keydown', function (ev) {
        var t2 = ev.target;
        if (ev.key !== 'Enter' || !t2 || !t2.getAttribute || !t2.getAttribute('data-reden')) { return; }
        ev.preventDefault(); ev.stopPropagation();
        slaVerplaatsingOp(t2.getAttribute('data-reden'));
      });
      // Het redenveld wordt pas bewaard bij Verplaatsen.

      bind(el, 'indeling', 'click', function (ev) {
        var t = ev.target;
        var ga = dichtstbij(t, '[data-ga]', el);
        if (ga) { ev.preventDefault(); app.gaNaar(ga.getAttribute('data-ga')); return; }
        var vp = dichtstbij(t, '[data-actie="verplaats"]', el);
        if (vp) {
          ev.preventDefault();
          var q = vp.getAttribute('data-kolom');
          openVerplaats[q] = !openVerplaats[q];
          delete keuzeVerplaats[q];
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
        var okk = dichtstbij(t, '[data-actie="verplaats-ok"]', el);
        if (okk) { ev.preventDefault(); slaVerplaatsingOp(okk.getAttribute('data-kolom')); return; }
        var terug = dichtstbij(t, '[data-actie="terug"]', el);
        if (terug) {
          ev.preventDefault();
          var tk = terug.getAttribute('data-kolom');
          if (state.verplaatsingen) { delete state.verplaatsingen[tk]; }
          delete openVerplaats[tk];
          delete keuzeVerplaats[tk];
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
      (info.uitleg ? '<p class="kaart__uitleg">' + esc(info.uitleg) + '</p>' : '') +
      '<ul class="lijst"><li>' + esc(aantalTekst(n, 'gegeven', 'gegevens')) + '</li>' +
      '<li>' + esc(maatregelenRegel(maatr)) + '</li></ul>';
    var lijstE = (CS.sjabloon && typeof CS.sjabloon.eisen === 'function') ? CS.sjabloon.eisen(state, c) : [];
    if (lijstE.length) {
      var wetN = lijstE.filter(function (e) { return e.wettelijk; }).length;
      h += '<details class="uitklap eisen"><summary>Eisen en motivering (' + lijstE.length + ')</summary><ul class="eisen__lijst">' +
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
        '<p>Deze eisen passen niet bij dit niveau of bij wat u inkoopt. Bij elke eis staat waarom.</p>' + redenLijst(uit) + '</details>';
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
    var h = '<li class="eis' + (e.vervallen ? ' eis--vervallen' : '') + '" data-niveau="' + esc(id) + '" data-eis="' + esc(e.id) + '" data-index="' + i + '">';
    h += '<h4 class="eis__kop">' + esc(e.vervallen ? 'Vervallen' : e.nr) + ' ' + esc(e.titel) +
      (e.wettelijk ? ' <span class="label label--neutraal">Wettelijk</span>' : '') +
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
        '<button type="button" class="knop knop--secundair knop--klein" data-eisactie="terug">Terug naar voorstel</button></div>';
    } else {
      h += '<div class="eis__tekst-weergave">' + (e.vervallen ? '<p><em>Deze eis is laten vervallen.</em></p>' : alineas(e.tekst)) + '</div>' +
        '<p class="eis__label">Motivering</p>';
      if (e.motiveringVrij) { h += alineas(e.motiveringVrij); }
      else {
        h += '<p><strong>Grondslag:</strong> ' + esc(m.grondslag) + '</p><p><strong>Feiten:</strong> ' + esc(m.feiten) + '</p>' +
          '<p><strong>Overweging:</strong> ' + esc(m.overweging) + '</p><p><strong>Conclusie:</strong> ' + esc(m.conclusie) + '</p>';
      }
      if (e.ondergrens) { h += '<p class="eis__ondergrens"><strong>Ondergrens:</strong> ' + esc(e.ondergrens) + '</p>'; }
      if (e.onderbouwing) { h += '<p class="eis__onderbouwing-weergave"><strong>Onderbouwing van de afwijking:</strong> ' + esc(e.onderbouwing) + '</p>'; }
      if (e.bron) { h += '<p class="eis__bron"><small>Bron: ' + esc(CS.eisenRapport ? CS.eisenRapport.bronTekst(e.bron) : e.bron) + '</small></p>'; }
      h += '<div class="print-verberg"><button type="button" class="knop knop--secundair knop--klein" data-eisactie="wijzig">Wijzig<span class="verborgen"> ' + esc(e.titel) + '</span></button>' +
        (e.geleerd ? ' <button type="button" class="knop knop--link knop--klein" data-eisactie="origineel">Terug naar origineel</button>' : '') + '</div>';
    }
    return h + '</li>';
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

  var resultaat = {
    id: 'resultaat', volgorde: 6, titel: 'Uw eisen en contract', kort: 'Resultaat', geenVolgende: true, inhoudBreed: true,
    render: function (state) {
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
      if (CS.tenderNiveau) { h += CS.tenderNiveau.html(state, { kort: true }); }
      if (state.snelRoute && (state.kolommen || []).length) {
        h += '<div class="melding melding--info aangenomen print-verberg"><p><strong>Wij gingen uit van deze gegevens:</strong> ' +
          esc(state.kolommen.map(function (k) { return k.naam; }).join(', ')) + '. ' +
          '<a href="#" data-ga="aanleveren">Aanpassen</a></p></div>';
      }
      if (CS.eisenRapport) { h += CS.eisenRapport.blok(state); }
      var hMeer = h.length;
      if (n && aanwezig) {
        h += '<div class="melding melding--succes"><p>Wij hebben ' + n + ' ' +
          (n === 1 ? 'contractsjabloon' : 'contractsjablonen') + ' voor u gemaakt.</p></div>';
      } else if (n) {
        h += '<div class="melding melding--waarschuwing"><p>Het maken van de sjablonen is nu niet beschikbaar.</p></div>';
      } else {
        h += '<div class="melding melding--waarschuwing"><p>Wij konden nog geen sjabloon maken.</p></div>';
      }
      if (n && aanwezig && !CS.aftekenen && typeof CS.sjabloon.downloadTender === 'function') {
        h += '<div class="knoppenrij print-verberg"><button type="button" class="knop knop--primair" data-actie="tender">Download het sjabloon voor deze tender</button></div>' +
          '<p class="downloads__doel">Eén bestand met alle percelen, eisen, weggevallen eisen en motivering. Bedoeld voor de tender.</p>';
      }
      h += '<h2 class="tussenkop">Uw keuzes</h2><dl class="overzicht">' +
        overzichtRij('Organisatie', a.organisatie || 'Niet ingevuld', 'aankoop') +
        overzichtRij('Uitbesteding', a.naam || 'Niet ingevuld', 'aankoop') +
        (String(a.richtlijnen || '').trim() ? overzichtRij('Context en richtlijnen', a.richtlijnen, 'aankoop') : '') +
        overzichtRij('Proceskritikaliteit', kritikaliteitLabel(a.kritikaliteit), 'indeling') +
        overzichtRij('Aanlevering', aanleveringTekst(state), 'aanleveren') + '</dl>';
      if (contracten.length) {
        h += '<h2 class="tussenkop">Uw sjablonen</h2><div class="kaartenrij">' +
          contracten.map(function (c, i) { return aanwezig ? sjabloonKaart(state, c, i === 0) : ''; }).join('') + '</div>';
      }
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
      // Wat niet essentieel is (sjablonen per perceel, keuzes, extra downloads) staat ingeklapt onder het rapport.
      if (CS.eisenRapport) { h = h.slice(0, hMeer) + '<details class="uitklap"><summary>Meer: contractsjablonen per perceel, uw keuzes en extra downloads</summary><div class="uitklap__inhoud">' + h.slice(hMeer) + '</div></details>'; }
      var disc = (CS.sjabloonTeksten && CS.sjabloonTeksten.disclaimer) || DISCLAIMER;
      h += '<div class="melding melding--waarschuwing"><p>' + esc(disc) + '</p></div>';
      var bronnen = lijstVan(regels().bronnen).concat(lijstVan(CS.sjabloonTeksten && CS.sjabloonTeksten.bronnen));
      if (bronnen.length) {
        h += '<details class="uitklap"><summary>Bronnen</summary><ul class="lijst">' + bronnen.map(bronItem).join('') + '</ul></details>';
      }
      return h;
    },
    koppel: function (el, state, app) {
      if (CS.eisenRapport) { CS.eisenRapport.koppel(el, state, app); }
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
      bind(el, 'resultaat', 'click', function (ev) {
        var t = ev.target;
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
})(typeof globalThis !== 'undefined' ? globalThis : this);
