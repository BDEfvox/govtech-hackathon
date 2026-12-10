(function (root) {
  var CS = root.CS = root.CS || {};
  CS.schermen = CS.schermen || [];

  /* ---------- hulpfuncties ---------- */
  var H = CS.hulp;
  var esc = H.esc, lijstVan = H.lijst, aantalTekst = H.meervoud;
  var FALLBACK_LABEL = { seal4: 'SEAL-4', seal3: 'SEAL-3', seal2: 'SEAL-2', seal1: 'SEAL-1', seal0: 'SEAL-0', uitzoeken: 'Eerst uitzoeken' };
  var DISCLAIMER = 'Concept, opgesteld met behulp van AI. Nog niet getoetst door een jurist. Geen juridisch advies.';

  function regels() { return CS.regels || {}; }

  function niveauInfo(id) {
    return H.zoekOpId(regels().niveaus, id) || { id: id, label: FALLBACK_LABEL[id] || String(id) };
  }
  function niveauId(x) { return x && typeof x === 'object' ? x.niveau : x; }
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

  /* ================= SCHERM indeling ================= */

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

  // De compartimenten van de indeling; na het bevestigen van het niveau is dat er één (CS.sjabloon.compartimenten).
  function haalIndeling(state) {
    var comps = [];
    try {
      comps = lijstVan(CS.sjabloon && CS.sjabloon.compartimenten ? CS.sjabloon.compartimenten(state) : CS.indeling.compartimenten(state));
    } catch (e) { comps = []; }
    return { comps: comps };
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

  // De stap eindigt in één niveau voor het hele systeem. Op het scherm staan eigen knoppen (bevestigen of zelf kiezen);
  // de gewone Volgende-knop vervalt.
  var indeling = {
    id: 'indeling', volgorde: 5, titel: 'Welk niveau past bij uw systeem?', kort: 'Indeling', inhoudBreed: true,
    geenVolgende: function () { return true; },
    render: voorstelHtml,
    koppel: voorstelKoppel,
    valideer: voorstelFouten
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
  function tenderLabelVan(id) {
    return id === 'anders' ? 'Anders' : H.tenderLabel(id, '');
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

  // Het resultaat: één niveau voor het hele systeem (state.zelf, bevestigd in de stap Indeling), eisen uit CS.selectie.
  function lijstOf(x) { return Array.isArray(x) ? x : (x ? [x] : []); }
  function zelfSelectie(state) { return CS.niveau.selecteer(state); }
  // De soorten gegevens van de kolommen, voor zover de selectieregels ze kennen (geen niveau).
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
    var o = { kantoor: CS.kantoor ? CS.kantoor.vanState(state) : [], onderbouwing: z.onderbouwing, voorstel: z.voorstel || null, richtlijnen: (state.aankoop || {}).richtlijnen || '' };
    var naam = 'eisenset-seal' + r.niveau + '.' + soort, tekst;
    if (soort === 'register') {
      // Eén register over alle tenders van deze browser: dezelfde tender wordt vervangen, andere blijven staan.
      var ctx = kantoorContext(state);
      var nieuw = CS.register.maak({ context: { organisatie: ctx.organisatie, tendersoort: ctx.tendersoort, naam: (state.aankoop || {}).naam || '', sealNiveau: r.niveau, richtlijnen: ctx.richtlijnen },
        profiel: { niveau: r.niveau, voorstel: z.voorstel == null ? null : CS.selectie.niveauVan(z.voorstel), onderbouwing: z.onderbouwing }, eisen: CS.selectie.exportRijen(r, o), kantoor: o.kantoor });
      var oud = H.opslagLeesJson('cs-verantwoordingsregister', null);
      var reg = CS.register.samenvoegen(oud, nieuw);
      H.opslagSchrijfJson('cs-verantwoordingsregister', reg);
      tekst = CS.register.exportJson(reg); soort = 'json'; naam = 'verantwoordingsregister.json';
    } else {
      tekst = soort === 'json' ? CS.selectie.exportJson(r, o) : CS.selectie.exportCsv(r, o);
    }
    H.download(naam, '\ufeff' + tekst, soort === 'json' ? 'application/json' : 'text/csv');
  }

  // Bovenaan het resultaat: de knop voor alles in één Word-document.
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

  // Het resultaat van de vijf stappen, met Word-downloads en Ons systeem.
  function zelfResultaat(state) {
    var a = state.aankoop || {}, z = state.zelf || {}, r = zelfSelectie(state);
    zetKantoorBlok(state);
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
    try { os = CS.onsSysteem ? CS.onsSysteem.sectie(state, r, datasoortenUitGegevens(state)) : ''; } catch (eo) { /* defensief */ }
    var gekozenTekst = 'SEAL-' + r.niveau + (z.voorstel && z.voorstel !== z.niveau ? ' (door u gekozen; het voorstel was ' + z.voorstel.replace('seal', 'SEAL-') + ')' : (z.voorstel ? ' (voorstel bevestigd)' : ''));
    var keuzes = '<h2 class="tussenkop">Uw keuzes</h2><dl class="overzicht">' +
      overzichtRij('Organisatie', a.organisatie || 'Niet ingevuld', 'aankoop') +
      overzichtRij('Uitbesteding', a.naam || 'Niet ingevuld', 'aankoop') +
      overzichtRij('Tendersoort', tenderLabelVan(a.tender) || 'Niet ingevuld', 'aankoop') +
      overzichtRij('Aanlevering', aanleveringTekst(state), 'aanleveren') +
      overzichtRij('SEAL-niveau', gekozenTekst, 'indeling') + '</dl>';
    var meer = keuzes +
      '<h2 class="tussenkop">Weggevallen eisen</h2>' +
      (perEis.length ? '<details class="uitklap"><summary>' + esc(aantalTekst(perEis.length, 'eis valt', 'eisen vallen') + ' af door scope, omvang of gegevens') + '</summary><ul class="lijst">' + perEis.map(item).join('') + '</ul></details>' : '<p>Geen eisen vallen af door scope of omvang.</p>') +
      (niveauGroep.length ? '<details class="uitklap"><summary>' + esc(aantalTekst(niveauGroep.length, 'eis geldt', 'eisen gelden') + ' pas vanaf een ander niveau') + '</summary><ul class="lijst">' + niveauGroep.map(item).join('') + '</ul></details>' : '') +
      svHtml + eindVoet(state, r) + os +
      '<div class="melding melding--waarschuwing"><p>' + esc((CS.sjabloonTeksten && CS.sjabloonTeksten.disclaimer) || DISCLAIMER) + '</p></div>';
    // Open: niveau en aantal eisen, de downloadknop en de eisenlijst; al het andere staat onder Meer.
    return kantoorMelding(state) + '<div class="melding melding--succes"><p>SEAL-' + r.niveau + ': ' + esc(aantalTekst(r.gekozen.length, 'eis', 'eisen')) + ' voor het hele systeem.</p></div>' +
      eindKop(state) +
      '<h2 class="tussenkop">Eisen</h2><details class="uitklap" data-sleutel="kantoor-eisen"' + (kantoorForm || (CS.kantoor && CS.kantoor.aantal(CS.kantoor.vanState(state))) ? ' open' : '') + '><summary>' + esc(aantalTekst(r.gekozen.length, 'eis', 'eisen')) + '</summary>' + (CS.kantoor ? kantoorEisen(state, r, item) : '<ul class="lijst">' + r.gekozen.map(item).join('') + '</ul>') + '</details>' +
      meerHtml(meer);
  }

  // Eén niveau per systeem. Het voorstel komt uit CS.niveau (tendersoort, soort organisatie, gegevens);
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
    render: function (state) { return onboardingMelding(state) + zelfResultaat(state); },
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
      function verversStand(fn) { metBehoudStand(el, function () { fn(); app.herteken(); }); }
      function kantoorKlik(kk) {
        var K = CS.kantoor, soort = kk.getAttribute('data-kantoor');
        var w = K.vanState(state);
        if (soort === 'export') {
          H.download('terugkoppeling-voor-het-kantoor.json', K.exportJson(w, kantoorContext(state)), 'application/json');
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
        var ga = dichtstbij(t, '[data-ga]', el);
        if (ga) { ev.preventDefault(); app.gaNaar(ga.getAttribute('data-ga')); return; }
        var knop = dichtstbij(t, '[data-actie]', el);
        if (!knop) { return; }
        var actie = knop.getAttribute('data-actie');
        var niveau = knop.getAttribute('data-niveau');
        ev.preventDefault();
        if (KANTOOR_ACTIES[actie] && zetKantoorBlok(state)) { return; }
        try {
          if (actie === 'print') { root.print(); }
          else if (actie === 'opnieuw') { kantoorForm = null; app.opnieuw(); }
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
