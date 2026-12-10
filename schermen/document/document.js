// Schermvariant "document": het contractsjabloon is het scherm.
//
// Dit bestand tekent alleen wat de kern (window.Kern) teruggeeft en geeft elke handeling door aan de kern.
// Het bevat geen regels over niveaus of eisen en telt geen eisen: aantallen komen uit Kern.maakDocument(...).tellingen,
// redenen uit Eis.reden, de poort uit Dossier.poort. Wat hier wel staat zijn schermwoorden bij vaste codes van de
// kern (bijvoorbeeld 'wacht-op-kantoor' → "wacht op het Kantoor"); die staan bij elkaar onder "woorden".
//
// Opbouw: één toestand S, één functie teken() die alle delen opnieuw tekent, en één set luisteraars op het document
// (data-a = klik, data-c = wijziging van een veld, data-i = typen in een veld). Geen afhankelijkheden, geen modules.
(function () {
  'use strict';
  var Kern = window.Kern;
  if (!Kern) return;                                   // de pagina toont dan zelf de melding dat de kern ontbreekt
  var N = Kern.naslag();

  // ------------------------------------------------------------------------------------------ woorden
  var ROL = { ambtenaar: 'Ambtenaar', jurist: 'Jurist van de organisatie', kantoor: 'Jurist van het Kantoor' };
  var ROLKORT = { ambtenaar: 'ambtenaar', jurist: 'jurist', kantoor: 'Kantoor' };
  var ANTWOORD = { ja: 'Ja', nee: 'Nee', 'weet-ik-niet': 'Weet ik niet' };
  var REDENSOORT = { tenderspecifiek: 'Alleen bij deze tender', 'fout-in-systeem': 'Het systeem heeft het fout: het moet overal anders', 'nieuwe-wet': 'Nieuwe wet of uitspraak' };
  var VORM = { contract: 'het contract', pve: 'het programma van eisen', geschiktheid: 'de geschiktheidseisen', gunning: 'de gunningscriteria' };
  var ZAAK = { 'eis-toevoegen': 'Eis toevoegen', 'eis-weghalen': 'Eis weghalen', 'eis-wijzigen': 'Eis wijzigen', 'niveau-verlagen': 'Niveau verlagen', rechtmatigheid: 'Eisen beoordelen op rechtmatigheid' };
  var UITKOMST = { goedgekeurd: 'goedgekeurd', afgewezen: 'afgewezen', aangepast: 'goedgekeurd met een aangepaste tekst' };
  var BEREIK = { 'alleen-deze-tender': 'alleen voor deze tender', bibliotheek: 'voor alle tenders' };
  var BEPALEND = { K: 'de soort inkoop', D: 'de gegevens', beide: 'de soort inkoop en de gegevens', vloer: 'de ondergrens van de schaal',
    verzwaring: 'een verzwarende regel', 'wettelijk-minimum': 'een wettelijk minimum', onbekend: 'een antwoord dat nog ontbreekt' };
  var ORGSOORT = { onbekend: 'Niet opgegeven', gemeente: 'Gemeente', provincie: 'Provincie', waterschap: 'Waterschap', rijk: 'Rijk', samenwerking: 'Samenwerkingsverband' };
  var ERNST = { blokkeert: 'Houdt definitief tegen', 'let-op': 'Let op', info: 'Ter informatie' };

  // ------------------------------------------------------------------------------------------ hulp
  function uit(id) { return document.getElementById(id); }
  function h(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function f(sleutel) { return ' data-f="' + h(sleutel) + '"'; }
  function datum(iso) {
    var d = new Date(iso);
    if (isNaN(d)) return '';
    var mnd = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'][d.getMonth()];
    return d.getDate() + ' ' + mnd + ' ' + ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
  }
  function lees(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  function schrijf(k, v) { try { if (v == null) window.localStorage.removeItem(k); else window.localStorage.setItem(k, v); } catch (e) { /* opslag is een gemak, geen voorwaarde */ } }
  var SLEUTEL = { dossier: 'schermen.document.dossier', kantoor: 'schermen.document.kantoor', voorkeur: 'schermen.document.voorkeur' };

  // ------------------------------------------------------------------------------------------ toestand
  var S = {
    dossier: null, kantoor: null,
    rol: 'ambtenaar', namen: { ambtenaar: '', jurist: '', kantoor: '' },
    weergave: null,          // 'kort' of 'volledig'; null = de gewoonte van de rol
    open: {},                // per eis: uitgeklapt (true) of ingeklapt (false)
    paneel: null,            // wat in de kantlijn openstaat: { soort: 'waarom'|'plek'|'niveau', eis, plek }
    form: null,              // het ene formulier dat openstaat: { soort, ..., v: { veld: waarde }, fout }
    lijst: {},               // uitgeklapte lijsten: redenen, afgevallen, dossier, meer
    sjabloon: false, fout: '', bronnen: '', zeg: '',
    focus: null, anker: null, naar: null,
  };
  var A = null;              // afgeleid van S bij elke tekening (document van de kern, proefzending naar het Kantoor)

  function door() {
    return { wie: (S.namen[S.rol] || '').trim() || ROL[S.rol], rol: S.rol, wanneer: new Date().toISOString() };
  }
  function definitief() { return S.dossier.status === 'definitief'; }
  function magWijzigen() { return !definitief() && S.rol !== 'kantoor'; }
  function weergave() { return S.weergave || (S.rol === 'ambtenaar' ? 'kort' : 'volledig'); }
  function isOpen(id) { return S.open[id] != null ? S.open[id] : weergave() === 'volledig'; }

  function bewaarVoorkeur() { schrijf(SLEUTEL.voorkeur, JSON.stringify({ rol: S.rol, namen: S.namen, weergave: S.weergave })); }
  function zet(dossier, kantoor) {
    S.dossier = dossier;
    if (kantoor !== undefined) S.kantoor = kantoor;
    schrijf(SLEUTEL.dossier, Kern.bewaar(dossier));
    schrijf(SLEUTEL.kantoor, S.kantoor ? JSON.stringify(S.kantoor) : null);
    var laatste = dossier.logboek[dossier.logboek.length - 1];
    S.zeg = laatste ? laatste.tekst : '';
  }
  // Voert een aanroep van de kern uit. Weigert de kern, dan komt haar melding terug (en verandert er niets).
  function probeer(fn) {
    try { fn(); return ''; } catch (e) { if (e && e.code) return e.message; throw e; }
  }
  function begin(invoer) {
    S.open = {}; S.paneel = null; S.form = null; S.lijst = {}; S.fout = ''; S.bronnen = '';
    zet(Kern.beginDossier(invoer || {}, door()), null);
  }

  function afgeleid() {
    var d = S.dossier, doc = Kern.maakDocument(d);
    var deel = {}, docEis = {}, kopVan = {}, laatsteKop = '';
    doc.delen.forEach(function (x) { deel[x.soort] = x; });
    deel.eisen.blokken.forEach(function (b) {
      if (b.soort === 'kop') laatsteKop = b.tekst;
      if (b.soort === 'eis') { docEis[b.eis.id] = b.eis; kopVan[b.eis.id] = laatsteKop; }
    });
    var eisVan = {}, wijzigingVan = {};
    d.eisen.forEach(function (e) { eisVan[e.id] = e; });
    d.wijzigingen.forEach(function (w) { wijzigingVan[w.id] = w; });
    // Wat zou er naar het Kantoor gaan als nu wordt verstuurd? De kern beslist dat; het scherm vraagt het met een proefzending.
    var nieuweZaken = [], gaatMee = {};
    if (!definitief()) {
      var proef = Kern.stuurNaarKantoor(S.kantoor, { dossier: d, door: door() });
      nieuweZaken = proef.kantoor.zaken.slice(S.kantoor ? S.kantoor.zaken.length : 0);
      nieuweZaken.forEach(function (z) { if (z.herkomst.wijzigingId) gaatMee[z.herkomst.wijzigingId] = true; });
    }
    var zaken = S.kantoor ? S.kantoor.zaken.filter(function (z) { return z.herkomst.dossierId === d.id; }) : [];
    var zaakVan = {};
    (S.kantoor ? S.kantoor.zaken : []).forEach(function (z) { zaakVan[z.id] = z; });
    var openPlek = d.poort.redenen.filter(function (r) { return r.code === 'open-plek'; })[0];
    return { doc: doc, deel: deel, docEis: docEis, kopVan: kopVan, eisVan: eisVan, wijzigingVan: wijzigingVan, nieuweZaken: nieuweZaken, gaatMee: gaatMee,
      zaken: zaken, zaakVan: zaakVan, metOpenPlek: openPlek ? openPlek.eisIds : [], gezocht: d.logboek.some(function (l) { return l.actie === 'plek-gevuld'; }) };
  }

  // De wijziging die een eis weghaalt of wil weghalen (niet ingetrokken), en de wijziging die hem toevoegde.
  function weghaling(eis) {
    var w = null;
    S.dossier.wijzigingen.forEach(function (x) { if (x.soort === 'weghalen' && x.eisId === eis.id && x.status !== 'ingetrokken') w = x; });
    return w;
  }
  function toevoeging(eis) { return eis.wijzigingId && A.wijzigingVan[eis.wijzigingId] && A.wijzigingVan[eis.wijzigingId].soort === 'toevoegen' ? A.wijzigingVan[eis.wijzigingId] : null; }

  // ------------------------------------------------------------------------------------------ formulieren
  function formKnoppen(doe, extra) {
    return '<div class="form-knoppen"><button type="submit" class="knop"' + f('form-doe') + '>' + h(doe) + '</button>' +
      '<button type="button" class="knop stil" data-a="form-weg"' + f('form-weg') + '>Annuleren</button>' + (extra || '') + '</div>';
  }
  function foutHtml(tekst) { return tekst ? '<p class="fout" role="alert">' + h(tekst) + '</p>' : ''; }
  function redenVelden(vraag, metSoort) {
    var v = S.form.v, html = '<label for="f-reden" class="eerst">' + h(vraag) + '</label>' +
      '<textarea id="f-reden" class="tekstvak" rows="2" data-i="reden"' + f('f-reden') + '>' + h(v.reden || '') + '</textarea>';
    if (metSoort) {
      html += '<fieldset><legend>Voor wie geldt dit?</legend>';
      ['tenderspecifiek', 'fout-in-systeem'].forEach(function (k) {
        html += '<label class="keus"><input type="radio" name="f-soort" value="' + k + '" data-i="redenSoort"' + (v.redenSoort === k ? ' checked' : '') + f('f-soort-' + k) + '> ' + h(REDENSOORT[k]) + '</label>';
      });
      html += '</fieldset>';
    }
    return html;
  }
  function alsWie() { return '<span class="hulp">U doet dit als ' + h(ROLKORT[S.rol]) + (S.namen[S.rol].trim() ? ' (' + h(S.namen[S.rol].trim()) + ')' : '') + '.</span>'; }
  function isForm(soort, id) { return S.form && S.form.soort === soort && (id == null || S.form.id === id); }

  // ------------------------------------------------------------------------------------------ de balk
  function gaNaarOpties() {
    var punten = [['kop', 'Keuzes en niveau'], ['kantoor', 'Het Kantoor']];
    A.hoofdstukken.forEach(function (x) { punten.push([x.id, x.kop]); });
    punten.push(['afgevallen', 'Gelden niet'], ['dossier', 'Dossier']);
    return punten;
  }
  function balkHtml() {
    var d = S.dossier, p = d.poort, blok = p.redenen.filter(function (r) { return r.blokkeert; });
    var zin, knop = '';
    if (definitief()) {
      var l = d.logboek.filter(function (x) { return x.actie === 'definitief'; }).pop();
      zin = '<b>Definitief.</b> ' + h(l ? l.tekst : '') + ' Dit document kan niet meer worden gewijzigd.';
    } else if (p.mag) {
      zin = '<b>Dit document mag definitief worden.</b> Elke eis is rechtmatig en niets wacht op het Kantoor.';
      if (S.rol !== 'kantoor') knop = '<button type="button" class="knop" data-a="form" data-soort="definitief"' + f('b-def') + '>Definitief maken</button>';
    } else {
      zin = '<b>Mag nog niet definitief:</b> ' + h(blok[0].tekst);
      var eerstKiezen = blok[0].code === 'weet-ik-niet' || blok[0].code === 'invoer-onvolledig';
      if (A.nieuweZaken.length && S.rol !== 'kantoor' && !eerstKiezen) knop = '<button type="button" class="knop" data-a="ga" data-doel="kantoor"' + f('b-kantoor') + '>Naar het Kantoor</button>';
    }
    var html = '<div class="balk-in"><span class="stempel' + (definitief() ? ' definitief' : '') + '">' + h(A.doc.stempel) + '</span>' +
      '<span class="balk-niveau">SEAL-' + h(d.niveau.geldend) + (d.niveau.bepalend === 'onbekend' ? ' <span class="zacht">voorlopig</span>' : '') + '</span>' +
      '<button type="button" class="knop stil balk-sjabloon" data-a="sjabloon"' + f('b-sjabloon') + '>Sjabloon</button>' +
      '<p class="stand"><span class="stand-zin" id="stand-zin">' + zin + '</span></p><div class="balk-knoppen">';
    if (p.redenen.length) html += '<button type="button" class="tk" data-a="lijst" data-naam="redenen" aria-expanded="' + (S.lijst.redenen ? 'true' : 'false') + '" aria-controls="redenen"' + f('b-redenen') + '>' + (p.mag ? 'Aandachtspunten' : 'Alle redenen') + '</button>';
    html += '<select class="kies smal ga-naar" data-c="ga-naar" aria-label="Ga naar een deel van het document"' + f('b-ga') + '><option value="">Ga naar…</option>' +
      gaNaarOpties().map(function (x) { return '<option value="' + h(x[0]) + '">' + h(x[1]) + '</option>'; }).join('') + '</select>';
    html += knop + '</div></div>';
    if (isForm('definitief')) {
      html += '<form class="redenen" data-form="definitief"><div class="form"><label for="f-naam" class="eerst">Uw naam, voor de aftekening</label>' +
        '<input id="f-naam" class="veldje" data-i="naam" value="' + h(S.form.v.naam || '') + '"' + f('f-naam') + '>' +
        '<label for="f-functie">Functie of afdeling <span class="hulp">(mag leeg blijven)</span></label><input id="f-functie" class="veldje" data-i="functie" value="' + h(S.form.v.functie || '') + '"' + f('f-functie') + '>' +
        '<p class="hulp">Daarna is het document bevroren: niemand kan het nog wijzigen.</p>' + foutHtml(S.form.fout) + formKnoppen('Definitief maken') + '</div></form>';
    } else if (S.lijst.redenen && p.redenen.length) {
      html += '<ul class="redenen" id="redenen">' + p.redenen.map(function (r, i) {
        var doel = r.eisIds && r.eisIds.length ? ' <button type="button" class="tk" data-a="ga-eis" data-eis="' + h(r.eisIds[0]) + '"' + f('reden-' + i) + '>Ga naar de eerste</button>' :
          (r.code === 'weet-ik-niet' || r.code === 'invoer-onvolledig' ? ' <button type="button" class="tk" data-a="ga" data-doel="kop"' + f('reden-' + i) + '>Ga naar de keuzes</button>' : '');
        return '<li><span class="soort ' + (r.blokkeert ? 'blokkeert' : 'let-op') + '">' + h(r.blokkeert ? ERNST.blokkeert : ERNST['let-op']) + '</span><span class="t">' + h(r.tekst) + '</span>' + doel + '</li>';
      }).join('') + '</ul>';
    }
    return html;
  }

  function railHtml() {
    var html = '';
    if (A.doc.tellingen.openPlekken && !definitief()) {
      html += '<div class="rail-blok"><p>' + h(A.doc.tellingen.openPlekken) + ' open plekken</p>' +
        (A.metOpenPlek.length && S.rol !== 'kantoor' ? '<button type="button" class="tk" data-a="volgende-plek"' + f('r-volgende') + '>Volgende open plek</button>' : '') + '</div>';
    }
    html += '<ul>' + gaNaarOpties().map(function (x) {
      var gew = A.gewijzigd[x[0]] ? '<span class="gew">gewijzigd</span>' : '';
      return '<li><a href="#' + h(x[0]) + '" data-a="ga" data-doel="' + h(x[0]) + '"' + f('r-' + x[0]) + '>' + h(x[1]) + gew + '</a></li>';
    }).join('') + '</ul>';
    html += '<div class="rail-blok onder">' +
      '<button type="button" class="tk" data-a="weergave" aria-pressed="' + (weergave() === 'volledig' ? 'true' : 'false') + '"' + f('r-weergave') + '>' +
      (weergave() === 'volledig' ? 'Toon eisen kort' : 'Toon hele tekst') + '</button></div>';
    return html;
  }

  // ------------------------------------------------------------------------------------------ de kop: de keuzes
  function meldingenBij(veld) {
    return S.dossier.niveau.meldingen.filter(function (m) { return m.veld === veld; }).map(function (m) {
      return '<p class="melding ' + h(m.ernst) + '"><b>' + h(ERNST[m.ernst] || '') + ':</b> ' + h(m.tekst) + '</p>';
    }).join('');
  }
  // Het voorstel van de kern bij de vrije tekst. Niets wordt overgenomen zonder klik.
  function voorstelVan(naam, omschrijving) {
    var inv = S.dossier.invoer, v = Kern.stelVoor((naam || '') + '. ' + (omschrijving || ''));
    var soort = v.tendersoorten[0] && v.tendersoorten[0].id !== inv.tendersoort ? v.tendersoorten[0] : null;
    var geg = Object.keys(v.gegevens).filter(function (id) { return inv.gegevens[id] !== 'ja'; });
    return { soort: soort, gegevens: geg, woorden: v.gegevens };
  }
  function voorstelHtml(naam, omschrijving) {
    if (!magWijzigen()) return '';
    var v = voorstelVan(naam, omschrijving), delen = [];
    if (v.soort) delen.push('soort „' + h(v.soort.naam) + '”');
    v.gegevens.forEach(function (id) {
      var g = N.gegevenssoorten.filter(function (x) { return x.id === id; })[0];
      delen.push(h(g.naam.toLowerCase()) + ' (u schrijft „' + h(v.woorden[id].join('”, „')) + '”)');
    });
    if (!delen.length) return '';
    return '<span>Wij lezen hierin: ' + delen.join(' · ') + '.</span> <button type="button" class="knop stil" data-a="neem-over"' + f('neem-over') + '>Neem over</button>';
  }
  // Bepaalt dit antwoord het niveau? Vraag het de kern: zakt de eis als dit ene antwoord 'nee' was?
  function bepaaltNiveau(id) {
    var inv = S.dossier.invoer, a = inv.gegevens[id];
    if (a !== 'ja' && a !== 'weet-ik-niet') return false;
    var proef = JSON.parse(JSON.stringify(inv));
    proef.gegevens[id] = 'nee';
    return Kern.bepaalNiveau(proef).eis < S.dossier.niveau.eis;
  }
  function segHtml(naam, waarde, sleutel, uitgeschakeld, labelId) {
    return '<div class="seg" role="radiogroup"' + (labelId ? ' aria-labelledby="' + labelId + '"' : '') + '>' + ['ja', 'nee', 'weet-ik-niet'].map(function (k) {
      return '<label><input type="radio" name="' + h(naam) + '" value="' + k + '" data-c="' + h(sleutel) + '"' + (waarde === k ? ' checked' : '') + (uitgeschakeld ? ' disabled' : '') + f(naam + '-' + k) + '>' + h(ANTWOORD[k]) + '</label>';
    }).join('') + '</div>';
  }
  function verlaagForm(bij) {
    if (!isForm('verlagen', bij)) return '';
    return '<form class="form onder" data-form="verlagen">' + redenVelden('Hierdoor daalt het niveau. Waarom klopt dit antwoord?', false) +
      '<p class="hulp">De reden komt in het logboek van dit document.</p>' + foutHtml(S.form.fout) + formKnoppen('Antwoord wijzigen') + '</form>';
  }
  function kopHtml() {
    var d = S.dossier, inv = d.invoer, vast = !magWijzigen(), dis = vast ? ' disabled' : '';
    var html = '<div class="rij"><div class="tekst">';
    if (S.fout) html += '<p class="fout pagina-fout" role="alert">' + h(S.fout) + '</p>';
    html += '<div class="strip"><span>Contractsjabloon · kenmerk ' + h(A.doc.kenmerk) + '</span>' +
      '<span class="wie"><label for="rol">U werkt als</label> <select id="rol" class="kies smal" data-c="rol"' + f('rol') + '>' +
      Object.keys(ROL).map(function (k) { return '<option value="' + k + '"' + (S.rol === k ? ' selected' : '') + '>' + h(ROL[k]) + '</option>'; }).join('') + '</select>' +
      '<label for="wie" class="sr">Uw naam</label><input id="wie" class="veldje" data-i="wie" placeholder="uw naam" autocomplete="name" value="' + h(S.namen[S.rol]) + '"' + f('wie') + '></span></div>';
    html += '<h1 class="titel"><label for="inv-naam" class="sr">Naam van de inkoop</label><input id="inv-naam" data-c="inv-naam" data-i="inv-naam" placeholder="Wat koopt u in?" value="' + h(inv.naam) + '"' + dis + f('inv-naam') + '></h1>';
    html += '<p class="voor"><label for="inv-org">voor</label><input id="inv-org" data-c="inv-organisatie" placeholder="de naam van uw organisatie" autocomplete="organization" value="' + h(inv.organisatie) + '"' + dis + f('inv-org') + '></p>';
    var leeg = !inv.naam && !inv.organisatie && !inv.omschrijving && inv.tendersoort == null && !Object.keys(inv.gegevens).length;
    if (leeg && !vast) {
      html += '<p class="voorbeelden"><span>Of open een voorbeeld:</span> ' + N.voorbeelden.map(function (v) {
        return '<button type="button" class="tk" data-a="voorbeeld" data-id="' + h(v.id) + '"' + f('vb-' + v.id) + '>' + h(v.titel) + '</button>';
      }).join(' ') + '</p>';
    }

    html += '<section class="keuzes" aria-labelledby="keuzes-kop"><h2 id="keuzes-kop" class="sr">De keuzes die dit document bepalen</h2>';
    // 1. welke soort inkoop
    var groepen = [];
    N.tendersoorten.forEach(function (t) { if (groepen.indexOf(t.groep) < 0) groepen.push(t.groep); });
    html += '<div class="groep"><label class="vraag" for="inv-soort">Welke soort inkoop is het?</label>' +
      '<div class="soort-rij"><select id="inv-soort" class="kies" data-c="inv-soort"' + dis + f('inv-soort') + '>' +
      '<option value=""' + (inv.tendersoort == null ? ' selected' : '') + '>Kies een soort…</option>' +
      '<option value="weet-ik-niet"' + (inv.tendersoort === 'weet-ik-niet' ? ' selected' : '') + '>Weet ik niet</option>' +
      groepen.map(function (g) {
        return '<optgroup label="' + h(g) + '">' + N.tendersoorten.filter(function (t) { return t.groep === g; }).map(function (t) {
          return '<option value="' + h(t.id) + '"' + (inv.tendersoort === t.id ? ' selected' : '') + '>' + h(t.naam) + '</option>';
        }).join('') + '</optgroup>';
      }).join('') + '</select>' +
      (d.niveau.bepalend === 'K' || d.niveau.bepalend === 'beide' ? '<span class="bepaalt">bepaalt het niveau</span>' : '') + '</div>' +
      (inv.tendersoort === 'weet-ik-niet' ? meldingenBij('tendersoort') : '') + verlaagForm('soort') +
      '<label class="hulpvraag" for="inv-oms">Of omschrijf het in uw eigen woorden; dan zoeken wij de soort en de gegevens erbij.</label>' +
      '<textarea id="inv-oms" class="tekstvak laag" rows="1" data-c="inv-omschrijving" data-i="inv-omschrijving" placeholder="Bijvoorbeeld: een zaaksysteem met dossiers van inwoners"' + dis + f('inv-oms') + '>' + h(inv.omschrijving) + '</textarea>' +
      meldingenBij('omschrijving') +
      '<div class="voorstel" id="voorstel" aria-live="polite">' + voorstelHtml(inv.naam, inv.omschrijving) + '</div></div>';
    // 2. welke gegevens
    html += '<div class="groep"><fieldset><legend class="vraag">Welke gegevens spelen een rol?</legend>';
    var onbeantwoord = 0;
    N.gegevenssoorten.forEach(function (g) {
      var a = inv.gegevens[g.id];
      if (a == null) onbeantwoord++;
      html += '<div class="geg" id="geg-' + h(g.id) + '"><div class="geg-naam"><span id="geg-l-' + h(g.id) + '">' + h(g.naam) + '</span>' +
        (bepaaltNiveau(g.id) ? ' <span class="bepaalt">bepaalt het niveau</span>' : '') + '<span class="vb">' + h(g.voorbeeld) + '</span></div>' +
        segHtml('geg-' + g.id, a, 'geg', vast, 'geg-l-' + g.id) +
        (a === 'weet-ik-niet' ? '<div class="onder">' + meldingenBij('gegevens.' + g.id) + '</div>' : '') + verlaagForm('geg-' + g.id) + '</div>';
    });
    if (onbeantwoord && onbeantwoord < N.gegevenssoorten.length && !vast) {
      html += '<p class="rest"><button type="button" class="knop stil" data-a="rest-nee"' + f('rest-nee') + '>De overige spelen geen rol</button></p>';
    }
    html += '</fieldset></div>';
    // meer keuzes, één klik diep
    html += '<details class="meer" data-naam="meer"' + (S.lijst.meer ? ' open' : '') + '><summary' + f('meer') + '>Meer keuzes: hoe het wordt geleverd, hoe groot, wie erbij kan</summary>';
    html += '<fieldset class="sub"><legend>Hoe wordt het geleverd?</legend>' + N.scopes.map(function (s) {
      return '<label class="vink"><input type="checkbox" value="' + h(s.id) + '" data-c="scope-model"' + (inv.scope.leveringsmodel.indexOf(s.id) >= 0 ? ' checked' : '') + dis + f('scope-' + s.id) + '> ' + h(s.naam) + '</label>';
    }).join('') + meldingenBij('scope.leveringsmodel') + '</fieldset>';
    html += '<div class="sub"><label for="scope-app">Hoeveel applicaties omvat de opdracht?</label><input id="scope-app" class="veldje" style="width:110px" type="number" min="1" step="1" inputmode="numeric" data-c="scope-app" value="' + h(inv.scope.applicaties == null ? '' : inv.scope.applicaties) + '"' + dis + f('scope-app') + '>' + meldingenBij('scope.applicaties') + '</div>';
    html += '<div class="sub"><label id="toegang-l">Kan de leverancier bij uw gegevens?</label>' + segHtml('toegang', inv.scope.toegangLeverancier, 'scope-toegang', vast, 'toegang-l') +
      (inv.scope.toegangLeverancier === 'nee' ? '<label for="scope-ond" style="margin-top:8px">Waaruit blijkt dat?</label><input id="scope-ond" class="veldje" data-c="scope-onderbouwing" value="' + h(inv.scope.toegangOnderbouwing) + '"' + dis + f('scope-ond') + '>' : '') + '</div>';
    html += '<div class="sub"><label for="org-soort">Soort organisatie</label><select id="org-soort" class="kies" style="max-width:260px" data-c="org-soort"' + dis + f('org-soort') + '>' +
      Object.keys(ORGSOORT).map(function (k) { return '<option value="' + k + '"' + (inv.organisatieSoort === k ? ' selected' : '') + '>' + h(ORGSOORT[k]) + '</option>'; }).join('') + '</select></div>';
    html += '</details></section>';
    if (!vast) {
      html += '<p class="klein zacht" style="margin-top:8px">' + (isForm('nieuw') ?
        'Alles in dit document wissen en leeg beginnen? <button type="button" class="tk" data-a="nieuw-ja"' + f('nieuw-ja') + '>Ja, wis alles</button> <button type="button" class="tk" data-a="form-weg"' + f('form-weg') + '>Nee</button>' :
        'Dit document wordt in deze browser bewaard. <button type="button" class="tk" data-a="form" data-soort="nieuw"' + f('nieuw') + '>Leeg beginnen</button>') + '</p>';
    }
    return html + '</div><aside class="kant" id="niveau" aria-label="Beschermingsniveau">' + niveauHtml() + '</aside></div>';
  }

  // ------------------------------------------------------------------------------------------ niveau
  // Het niveau staat in de kantlijn naast de keuzes: wie een antwoord wijzigt, ziet het niveau meteen meebewegen.
  function niveauHtml() {
    var n = S.dossier.niveau, open = S.paneel && S.paneel.soort === 'niveau';
    var html = '<div class="noot niveau"><h2>Beschermingsniveau</h2>' +
      '<p class="niveau-kop"><span class="groot">SEAL-' + h(n.geldend) + '</span>' + (n.bepalend === 'onbekend' ? '<span class="merk wacht">voorlopig</span>' : '') + '</p>' +
      '<p class="zacht">SEAL is de schaal voor Europese zeggenschap over een dienst; 4 is het strengst.</p>' +
      '<p>' + h(N.namen.niveau[n.geldend] || '') + '</p>' +
      '<ul class="uitleg">' + n.uitleg.map(function (u) { return '<li>' + h(u) + '</li>'; }).join('') + '</ul>' +
      meldingenBij('niveau') +
      '<p class="regel-onder"><span>Dit volgt uit ' + h(BEPALEND[n.bepalend] || n.bepalend) + '.</span> ' +
      '<button type="button" class="tk" data-a="paneel" data-soort="niveau" aria-expanded="' + (open ? 'true' : 'false') + '"' + f('p-niveau') + '>Hoe is dit berekend?</button></p>';
    if (open) {
      html += '<div id="paneel" class="berekening">' +
        '<p><b>K' + h(n.K) + '</b> · K is de kritikaliteit: hoe lang kan uw organisatie zonder. ' + h(N.namen.k[n.K] || '') + '.</p>' +
        '<p><b>D' + h(n.D) + '</b> · D is de zwaarte van de gegevens. ' + h(N.namen.d[n.D] || '') + '.</p>' +
        '<table class="matrix"><caption class="sr">De tabel die uit K en D het niveau geeft; uw uitkomst is gemarkeerd.</caption><thead><tr><td></td>' +
        N.matrix[0].cellen.map(function (c) { return '<th scope="col">D' + h(c.d) + '</th>'; }).join('') + '</tr></thead><tbody>' +
        N.matrix.map(function (r) {
          return '<tr><th scope="row">K' + h(r.k) + '</th>' + r.cellen.map(function (c) {
            var hier = r.k === n.K && c.d === n.D;
            return '<td' + (hier ? ' class="hier" aria-current="true"' : '') + '>' + h(c.eis) + (hier ? '<span class="sr"> (uw uitkomst)</span>' : '') + '</td>';
          }).join('') + '</tr>';
        }).join('') + '</tbody></table>' +
        '<details class="afleiding" data-naam="afleiding"' + (S.lijst.afleiding ? ' open' : '') + '><summary' + f('afleiding') + '>Elke toegepaste regel, met bron</summary><ol class="stappen">' + n.stappen.map(function (st) {
          return '<li><b>' + h(st.uitkomst || st.stap) + '</b> · ' + h(st.reden) + '<br><span class="zacht">' + h(st.bron) + '</span></li>';
        }).join('') + '</ol></details></div>';
    }
    return html + '</div>';
  }
  function sluitKnop() { return '<button type="button" class="tk" data-a="paneel-weg" aria-label="Sluiten"' + f('paneel-weg') + '>Sluiten</button>'; }

  // ------------------------------------------------------------------------------------------ het Kantoor
  function zaakRegel(z) {
    var wat = '';
    if (z.soort === 'eis-toevoegen' && z.voorstel.eis) wat = '„' + z.voorstel.eis.titel + '”';
    else if (z.soort === 'eis-weghalen') wat = z.voorstel.eisIds.map(function (id) { return A.eisVan[id] ? '„' + A.eisVan[id].titel + '”' : id; }).join(', ');
    else if (z.soort === 'niveau-verlagen') wat = 'van ' + z.voorstel.van + ' naar ' + z.voorstel.naar;
    return '<b>' + h(ZAAK[z.soort] || z.soort) + '</b>' + (wat ? ' ' + h(wat) : '');
  }
  function besluitHtml(z) {
    var b = z.besluit;
    return '<p><span class="status ' + (b.uitkomst === 'afgewezen' ? 'af' : 'goed') + '">Kantoor: ' + h(UITKOMST[b.uitkomst] || b.uitkomst) + '</span> door ' + h(b.door.wie) + ', ' + h(datum(b.door.wanneer)) +
      (z.soort === 'eis-toevoegen' || z.soort === 'eis-weghalen' ? ', ' + h(BEREIK[b.bereik] || b.bereik) : '') + '. „' + h(b.reden) + '”</p>';
  }
  function besluitKnoppen(z, waar) {
    if (S.rol !== 'kantoor' || z.status !== 'open' || definitief()) return '';
    if (isForm('besluit', z.id) && S.form.waar !== waar) return '';
    if (isForm('besluit', z.id)) {
      var v = S.form.v, html = '<form class="form" data-form="besluit">' + redenVelden(v.uitkomst === 'afgewezen' ? 'Waarom wijst het Kantoor dit af?' : 'Waarom keurt het Kantoor dit goed?', false);
      if (z.soort === 'eis-toevoegen' || z.soort === 'eis-weghalen') {
        html += '<fieldset><legend>Voor wie geldt het besluit?</legend>' + ['alleen-deze-tender', 'bibliotheek'].map(function (k) {
          return '<label class="keus"><input type="radio" name="f-bereik" value="' + k + '" data-i="bereik"' + (v.bereik === k ? ' checked' : '') + f('f-bereik-' + k) + '> ' + h(BEREIK[k].charAt(0).toUpperCase() + BEREIK[k].slice(1)) + '</label>';
        }).join('') + '</fieldset>';
      }
      return html + foutHtml(S.form.fout) + formKnoppen(v.uitkomst === 'afgewezen' ? 'Afwijzen' : 'Goedkeuren') + '</form>';
    }
    return '<div class="form-knoppen"><button type="button" class="knop" data-a="form" data-soort="besluit" data-id="' + h(z.id) + '" data-uitkomst="goedgekeurd" data-waar="' + waar + '"' + f('besluit-goed-' + waar + z.id) + '>Goedkeuren</button>' +
      '<button type="button" class="knop stil" data-a="form" data-soort="besluit" data-id="' + h(z.id) + '" data-uitkomst="afgewezen" data-waar="' + waar + '"' + f('besluit-af-' + waar + z.id) + '>Afwijzen</button></div>';
  }
  function kantoorHtml() {
    var html = '<div class="rij"><div class="tekst"><h2>Het Kantoor</h2>' +
      '<p class="zacht">De centrale juristen die elke eis en elke wijziging op rechtmatigheid beoordelen.</p>';
    if (A.nieuweZaken.length) {
      html += '<p style="margin-top:10px">' + (S.rol === 'kantoor' ? 'Dit is nog niet verstuurd:' : 'Dit gaat naar het Kantoor als u verstuurt:') + '</p><ul class="zaken" id="te-versturen">' + A.nieuweZaken.map(function (z) {
        return '<li class="zaak"><p class="zaak-kop">' + zaakRegel(z) + '</p><p class="zacht">' + h(z.voorstel.reden) + '</p></li>';
      }).join('') + '</ul>';
      if (S.rol !== 'kantoor') html += '<p class="stuur"><button type="button" class="knop" data-a="stuur"' + f('stuur') + '>Naar het Kantoor sturen</button>' + alsWie() + '</p>';
    }
    if (A.zaken.length) {
      html += '<p style="margin-top:14px">Bij het Kantoor:</p><ul class="zaken" id="bij-kantoor">' + A.zaken.map(function (z) {
        return '<li class="zaak" id="zaak-' + h(z.id) + '" data-status="' + h(z.status) + '"><p class="zaak-kop"><span class="zacht">Zaak ' + h(z.id) + '</span> ' + zaakRegel(z) +
          (z.status === 'open' ? ' <span class="merk wacht">wacht op een besluit</span>' : '') + '</p><p class="zacht">' + h(z.voorstel.reden) + '</p>' +
          (z.besluit ? besluitHtml(z) : '') + besluitKnoppen(z, 'lijst') + '</li>';
      }).join('') + '</ul>';
    }
    if (!A.nieuweZaken.length && !A.zaken.length) html += '<p style="margin-top:10px">Er ligt niets bij het Kantoor en er hoeft niets heen.</p>';
    if (A.zaken.some(function (z) { return z.status === 'open'; }) && S.rol !== 'kantoor' && !definitief()) {
      html += '<p class="klein zacht" style="margin-top:10px">Het Kantoor beslist in zijn eigen rol. Om het hier te proberen: kies bovenaan „' + h(ROL.kantoor) + '”.</p>';
    }
    return html + '</div><div class="kant"></div></div>';
  }

  // ------------------------------------------------------------------------------------------ de eisen
  // Eén lid met zijn open plekken als invulvelden. De tekst is die van de kern: wijkt wat hier is samengesteld af
  // van het lid in Kern.maakDocument, dan toont het scherm het lid van de kern zonder velden.
  function lidHtml(eis, i, docLid, bewerkbaar) {
    var plekken = eis.plekken.filter(function (p) { return p.lid === i; }), n = 0, plat = '';
    var html = String(eis.tekst[i]).split(/(\[INVULLEN:\s*[^\]]*\])/).map(function (stuk) {
      var p = /^\[INVULLEN:/.test(stuk) ? plekken[n++] : null;
      if (!p) { plat += stuk; return h(stuk); }
      var open = S.paneel && S.paneel.soort === 'plek' && S.paneel.plek === p.id ? 'true' : 'false';
      var attrs = ' data-a="paneel" data-soort="plek" data-eis="' + h(eis.id) + '" data-plek="' + h(p.id) + '" aria-expanded="' + open + '"' + f('plek-' + p.id);
      if (p.status === 'akkoord' || p.status === 'eigen-waarde') {
        plat += p.waarde;
        return bewerkbaar ? '<button type="button" class="waarde"' + attrs + ' aria-label="Ingevuld: ' + h(p.waarde) + '. Bekijk de herkomst">' + h(p.waarde) + '</button>' : '<span class="waarde">' + h(p.waarde) + '</span>';
      }
      plat += stuk;
      var binnen = '[ ' + h(p.label) + (p.status === 'voorgesteld' ? ' · <span class="vs">voorstel: ' + h(p.waarde) + '</span>' : '') + ' ]';
      return bewerkbaar ? '<button type="button" class="plek"' + attrs + ' aria-label="Open plek: ' + h(p.label) + (p.status === 'voorgesteld' ? '. Voorstel: ' + h(p.waarde) : '') + '">' + binnen + '</button>' : '<span class="plek">' + binnen + '</span>';
    }).join('');
    if (docLid != null && plat !== docLid) return '<span data-afwijking="1">' + h(docLid) + '</span>';
    return html;
  }
  function wijzigingNoot(eis, w, soort) {
    var zaak = w.zaakId ? A.zaakVan[w.zaakId] : null, status = '';
    if (zaak && zaak.besluit) status = besluitHtml(zaak);
    else if (w.status === 'goedgekeurd' || w.status === 'afgewezen') status = '<p><span class="status ' + (w.status === 'afgewezen' ? 'af' : 'goed') + '">Kantoor: ' + h(UITKOMST[w.status]) + '</span></p>';
    else if (w.zaakId) status = '<p><span class="status wacht">Ligt bij het Kantoor</span> (zaak ' + h(w.zaakId) + ')</p>';
    else if (A.gaatMee[w.id]) status = '<p><span class="status wacht">' + (w.status === 'wacht-op-kantoor' ? 'Wacht op het Kantoor' : 'Gaat ook naar het Kantoor') + '</span> · nog niet verstuurd</p>';
    else if (w.status === 'geldt') status = '<p><span class="status">Geldt direct</span> voor dit document.</p>';
    var kop = soort === 'weghalen' ? (eis.status === 'gekozen' ? 'Weghalen gevraagd' : 'Weggehaald') : 'Toegevoegd';
    var html = '<div class="noot" data-wijziging="' + h(w.id) + '" data-status="' + h(w.status) + '"><h4><span>' + kop + ' door ' + h(w.door.wie) +
      ' <span class="bij">· ' + h(ROLKORT[w.door.rol] || w.door.rol) + ', ' + h(datum(w.door.wanneer)) + '</span></span></h4>' +
      '<p>„' + h(w.reden) + '” <span class="zacht">(' + h((REDENSOORT[w.redenSoort] || '').toLowerCase()) + ')</span></p>' +
      (soort === 'weghalen' && eis.status === 'gekozen' && w.status === 'wacht-op-kantoor' ? '<p>De eis blijft staan tot het Kantoor beslist.</p>' : '') + status;
    if (zaak) html += besluitKnoppen(zaak, 'noot');
    if (magWijzigen() && (w.status === 'geldt' || w.status === 'wacht-op-kantoor')) {
      if (isForm('intrekken', w.id)) {
        html += '<form class="form" data-form="intrekken">' + redenVelden(soort === 'weghalen' ? 'Waarom moet de eis terug?' : 'Waarom trekt u de toevoeging in?', false) + foutHtml(S.form.fout) + formKnoppen(soort === 'weghalen' ? 'Terugzetten' : 'Intrekken') + '</form>';
      } else {
        html += '<p><button type="button" class="tk" data-a="form" data-soort="intrekken" data-id="' + h(w.id) + '"' + f('intrek-' + w.id) + '>' + (soort === 'weghalen' ? 'Terugzetten' : 'Toevoeging intrekken') + '</button></p>';
      }
    }
    return html + '</div>';
  }
  function plekPaneel(eis, p) {
    var html = '<div class="noot paneel" id="paneel"><h4>Open plek: „' + h(p.label) + '” ' + sluitKnop() + '</h4>';
    var metBron = p.citaat && p.bron;
    if (p.status === 'akkoord') html += '<p><b>' + h(p.waarde) + '</b> · akkoord van ' + h(p.oordeel.door.wie) + '</p>';
    if (p.status === 'eigen-waarde') html += '<p><b>' + h(p.waarde) + '</b> · eigen waarde van ' + h(p.oordeel.door.wie) + '. „' + h(p.oordeel.reden) + '”</p>';
    if (p.status === 'afgewezen') html += '<p>Voorstel ' + (p.waarde ? '„' + h(p.waarde) + '” ' : '') + 'afgewezen door ' + h(p.oordeel.door.wie) + '. „' + h(p.oordeel.reden) + '”</p>';
    if (p.status === 'voorgesteld') html += '<p>Voorstel uit een bron: <b>' + h(p.waarde) + '</b>. Het geldt pas als u akkoord gaat.</p>';
    if (metBron) {
      html += '<blockquote>' + h(p.citaat) + '</blockquote><p class="zacht">' + h(p.bron.titel) + (p.bron.plaats ? ', ' + h(p.bron.plaats) : '') + '</p>' +
        (p.zekerheid ? '<p class="zacht">Zekerheid volgens een vaste regel: ' + h(p.zekerheid.uitleg) + '</p>' : '');
    }
    eis.signalen.filter(function (s) { return s.plekId === p.id; }).forEach(function (s) {
      html += '<p class="melding info"><b>Signaal (' + h(s.van) + '), beslist niets:</b> ' + h(s.tekst) + '</p>';
    });
    if (p.status === 'open') {
      html += A.gezocht ? '<p>In de bronnen is geen waarde gevonden. Vul zelf een waarde in.</p>' : '<p>Er is nog niet in de bronnen gezocht.</p>';
    }
    if (!magWijzigen()) return html + '</div>';
    if (isForm('plek', p.id)) {
      var v = S.form.v, afwijzen = v.oordeel === 'afgewezen';
      html += '<form class="form" data-form="plek">' + (afwijzen ? '' : '<label for="f-waarde" class="eerst">Waarde</label><input id="f-waarde" class="veldje" data-i="waarde" value="' + h(v.waarde || '') + '"' + f('f-waarde') + '>') +
        '<label for="f-reden"' + (afwijzen ? ' class="eerst"' : '') + '>' + (afwijzen ? 'Waarom past het voorstel niet?' : 'Waar komt deze waarde vandaan?') + '</label>' +
        '<textarea id="f-reden" class="tekstvak" rows="2" data-i="reden"' + f('f-reden') + '>' + h(v.reden || '') + '</textarea>' + foutHtml(S.form.fout) + formKnoppen(afwijzen ? 'Voorstel afwijzen' : 'Invullen') + '</form>';
    } else {
      html += '<div class="form-knoppen">';
      if (p.status === 'voorgesteld') html += '<button type="button" class="knop" data-a="plek-akkoord" data-plek="' + h(p.id) + '"' + f('plek-akkoord') + '>Akkoord</button>';
      html += '<button type="button" class="knop' + (p.status === 'voorgesteld' ? ' stil' : '') + '" data-a="form" data-soort="plek" data-id="' + h(p.id) + '" data-oordeel="eigen-waarde"' + f('plek-eigen') + '>' + (p.status === 'open' || p.status === 'afgewezen' ? 'Zelf invullen' : 'Andere waarde') + '</button>';
      if (p.status === 'voorgesteld') html += '<button type="button" class="knop stil" data-a="form" data-soort="plek" data-id="' + h(p.id) + '" data-oordeel="afgewezen"' + f('plek-af') + '>Afwijzen</button>';
      if (!A.gezocht) html += '<button type="button" class="knop stil" data-a="zoek"' + f('zoek') + '>Zoek in de bronnen</button>';
      html += '</div>';
    }
    if (S.bronnen) html += '<p class="zacht" role="status" style="margin-top:6px">' + h(S.bronnen) + '</p>';
    return html + '</div>';
  }
  function waaromPaneel(eis) {
    var html = '<div class="noot paneel" id="paneel"><h4>Waarom staat dit hier? ' + sluitKnop() + '</h4><p>' + h(eis.reden) + '</p><dl>' +
      '<dt>Bron</dt><dd>' + h(eis.bron || 'Geen bron opgegeven.') + '</dd>' +
      '<dt>Kantoor</dt><dd>' + h(eis.rechtmatigheid.toelichting) + (eis.rechtmatigheid.zaakId ? ' (zaak ' + h(eis.rechtmatigheid.zaakId) + ')' : '') + '</dd>' +
      '<dt>Komt terecht in</dt><dd>' + h(VORM[eis.vorm] || eis.vorm) + '</dd>';
    if (eis.wettelijk) html += '<dt>Wettelijk verplicht</dt><dd>Deze eis kan niet worden weggehaald.</dd>';
    if (S.rol !== 'ambtenaar') html += '<dt>Voor de jurist</dt><dd>regel ' + h(eis.regel) + ' · eis ' + h(eis.id) + '</dd>';
    return html + '</dl></div>';
  }
  function vraagNoot(eis, id) {
    var vw = N.voorwaarden.filter(function (x) { return x.id === id; })[0], sleutel = eis.id + ':' + id;
    var html = '<div class="noot" data-vraag="' + h(id) + '"><h4>Open vraag</h4><p>Deze eis blijft staan tot u antwoordt. ' + h(vw ? vw.vraag : id) + '</p>';
    if (magWijzigen()) {
      if (isForm('voorwaarde', sleutel)) {
        var v = S.form.v;
        html += '<form class="form" data-form="voorwaarde"><fieldset><legend class="eerst">Geldt dit voor deze inkoop?</legend>' + ['ja', 'nee', 'weet-ik-niet'].map(function (k) {
          return '<label class="keus"><input type="radio" name="f-antwoord" value="' + k + '" data-i="antwoord"' + (v.antwoord === k ? ' checked' : '') + f('f-antwoord-' + k) + '> ' + h(ANTWOORD[k]) + '</label>';
        }).join('') + '</fieldset><label for="f-reden">Waaruit blijkt dat? <span class="hulp">(nodig bij „nee”)</span></label><textarea id="f-reden" class="tekstvak" rows="2" data-i="reden"' + f('f-reden') + '>' + h(v.reden || '') + '</textarea>' +
          foutHtml(S.form.fout) + formKnoppen('Antwoord opslaan') + '</form>';
      } else {
        html += '<div class="form-knoppen"><button type="button" class="knop stil" data-a="form" data-soort="voorwaarde" data-id="' + h(sleutel) + '"' + f('vraag-' + sleutel) + '>Beantwoorden</button></div>';
      }
    }
    return html + '</div>';
  }
  function eisHtml(eis) {
    var de = A.docEis[eis.id], gekozen = eis.status === 'gekozen', weg = weghaling(eis), toe = toevoeging(eis);
    var bewerkbaar = gekozen && magWijzigen(), open = isOpen(eis.id);
    var merk = '';
    if (!gekozen && toe) merk = '<span class="merk min">toevoeging afgewezen</span>';
    else if (!gekozen) merk = '<span class="merk min">weggehaald</span>';
    else if (weg && weg.status === 'wacht-op-kantoor') merk = '<span class="merk wacht">weghalen gevraagd</span>';
    else if (toe) merk = '<span class="merk plus">toegevoegd</span>';
    var waaromOpen = S.paneel && S.paneel.soort === 'waarom' && S.paneel.eis === eis.id;
    var html = '<article class="eis rij anker' + (gekozen ? '' : ' weg') + '" id="eis-' + h(eis.id) + '" data-eis="' + h(eis.id) + '" data-stand="' + (gekozen ? 'gekozen' : 'weg') + '"><div class="tekst">';
    html += '<div class="eis-kop"><h3><span class="nr">' + h(de ? de.nummer : '') + '</span>' + h(eis.titel) + ' ' + merk + '</h3><div class="eis-acties">' +
      '<button type="button" class="tk" data-a="paneel" data-soort="waarom" data-eis="' + h(eis.id) + '" aria-expanded="' + (waaromOpen ? 'true' : 'false') + '"' + f('waarom-' + eis.id) + '>Waarom<span class="sr"> staat „' + h(eis.titel) + '” hier?</span></button>';
    if (bewerkbaar && !eis.wettelijk && (!weg || weg.status === 'afgewezen') && !toe) {
      html += '<button type="button" class="tk" data-a="form" data-soort="weghalen" data-id="' + h(eis.id) + '" aria-expanded="' + (isForm('weghalen', eis.id) ? 'true' : 'false') + '"' + f('weg-' + eis.id) + '>Weghalen<span class="sr">: ' + h(eis.titel) + '</span></button>';
    }
    html += '</div></div><div class="eis-lijf">';
    var leden = eis.tekst.map(function (t, i) { return gekozen ? lidHtml(eis, i, de ? de.leden[i] : null, bewerkbaar) : h(t); });
    var wikkel = function (x) { return gekozen ? (toe ? '<ins>' + x + '</ins>' : x) : '<del>' + x + '</del>'; };
    var meerNodig = leden.length > 1 || String(eis.tekst[0]).length > 240;
    if (open && leden.length > 1) html += '<ol class="leden">' + leden.map(function (l) { return '<li>' + wikkel(l) + '</li>'; }).join('') + '</ol>';
    else html += '<p class="' + (open ? '' : 'kort') + '">' + wikkel(leden[0]) + '</p>';
    if (meerNodig) {
      var plekken = de ? (de.leden.join(' ').match(/\[INVULLEN:/g) || []).length : 0;
      html += '<p class="eis-voet"><button type="button" class="tk" data-a="klap" data-eis="' + h(eis.id) + '" aria-expanded="' + (open ? 'true' : 'false') + '"' + f('klap-' + eis.id) + '>' +
        (open ? 'Inklappen' : 'Hele eis' + (leden.length > 1 ? ' · ' + leden.length + ' leden' : '')) + '</button>' +
        (!open && plekken ? '<span class="klein zacht">' + plekken + (plekken === 1 ? ' open plek' : ' open plekken') + '</span>' : '') + '</p>';
    }
    if (isForm('weghalen', eis.id)) {
      html += '<form class="form" data-form="weghalen">' + redenVelden('Waarom moet „' + eis.titel + '” weg?', true) +
        '<p class="hulp" style="margin-top:8px">De eis wordt doorgestreept en blijft zichtbaar.</p>' + foutHtml(S.form.fout) + formKnoppen('Weghalen', alsWie()) + '</form>';
    }
    html += '</div></div><div class="kant">';
    if (waaromOpen) html += waaromPaneel(eis);
    if (S.paneel && S.paneel.soort === 'plek' && S.paneel.eis === eis.id) {
      var p = eis.plekken.filter(function (x) { return x.id === S.paneel.plek; })[0];
      if (p) html += plekPaneel(eis, p);
    }
    if (weg) html += wijzigingNoot(eis, weg, 'weghalen');
    if (toe) html += wijzigingNoot(eis, toe, 'toevoegen');
    if (gekozen) eis.openVragen.forEach(function (id) { html += vraagNoot(eis, id); });
    return html + '</div></article>';
  }
  // De hoofdstukken in de volgorde van de kern. Een eis staat op zijn plek in de bibliotheek, ook als hij is doorgestreept.
  function hoofdstukken() {
    var lijst = [], op = {}, gewijzigd = {};
    S.dossier.eisen.forEach(function (e) {
      var toon = e.status === 'gekozen' || e.regel === 'wijziging' || (e.herkomst === 'toegevoegd' && e.status === 'afgevallen');
      if (!toon) return;
      if (!op[e.hoofdstuk]) { op[e.hoofdstuk] = { id: 'h-' + (lijst.length + 1), naam: e.hoofdstuk, kop: e.hoofdstuk, eisen: [] }; lijst.push(op[e.hoofdstuk]); }
      op[e.hoofdstuk].eisen.push(e);
      if (A.kopVan[e.id]) op[e.hoofdstuk].kop = A.kopVan[e.id];
      if (weghaling(e) || toevoeging(e)) gewijzigd[op[e.hoofdstuk].id] = true;
    });
    A.hoofdstukken = lijst; A.gewijzigd = gewijzigd;
  }
  function eisenHtml() {
    return A.hoofdstukken.map(function (x) {
      var html = '<section class="hoofdstuk anker" tabindex="-1" id="' + x.id + '" data-hoofdstuk="' + h(x.naam) + '"><div class="rij"><div class="tekst"><h2>' + h(x.kop) + '</h2></div><div class="kant"></div></div>' +
        x.eisen.map(eisHtml).join('');
      if (magWijzigen()) {
        html += '<div class="rij"><div class="tekst">';
        if (isForm('toevoegen', x.naam)) {
          var v = S.form.v;
          html += '<form class="form" data-form="toevoegen" style="margin-left:2.5em"><label for="f-titel" class="eerst">Naam van de nieuwe eis</label><input id="f-titel" class="veldje" data-i="titel" value="' + h(v.titel || '') + '"' + f('f-titel') + '>' +
            '<label for="f-tekst">Tekst <span class="hulp">(elke nieuwe regel wordt een lid)</span></label><textarea id="f-tekst" class="tekstvak" rows="3" data-i="tekst"' + f('f-tekst') + '>' + h(v.tekst || '') + '</textarea>' +
            '<label for="f-bron">Bron <span class="hulp">(mag leeg blijven; het Kantoor beoordeelt de eis)</span></label><input id="f-bron" class="veldje" data-i="bron" value="' + h(v.bron || '') + '"' + f('f-bron') + '>' +
            '<label for="f-reden">Waarom is deze eis nodig?</label><textarea id="f-reden" class="tekstvak" rows="2" data-i="reden"' + f('f-reden') + '>' + h(v.reden || '') + '</textarea>' +
            '<fieldset><legend>Voor wie geldt dit?</legend>' + ['tenderspecifiek', 'fout-in-systeem'].map(function (k) {
              return '<label class="keus"><input type="radio" name="f-soort" value="' + k + '" data-i="redenSoort"' + (v.redenSoort === k ? ' checked' : '') + f('f-soort-' + k) + '> ' + h(REDENSOORT[k]) + '</label>';
            }).join('') + '</fieldset>' + foutHtml(S.form.fout) + formKnoppen('Eis toevoegen', alsWie()) + '</form>';
        } else {
          html += '<button type="button" class="tk toevoeg" data-a="form" data-soort="toevoegen" data-id="' + h(x.naam) + '"' + f('toevoeg-' + x.id) + '>+ Eis toevoegen aan dit hoofdstuk</button>';
        }
        html += '</div><div class="kant"></div></div>';
      }
      return html + '</section>';
    }).join('');
  }

  // ------------------------------------------------------------------------------------------ onderaan: afgevallen en dossier
  function blokHtml(b) {
    if (b.soort === 'kop') return '<h3>' + h(b.tekst) + '</h3>';
    if (b.soort === 'alinea') return '<p>' + h(b.tekst) + '</p>';
    if (b.soort === 'melding') return '<p class="melding ' + h(b.ernst) + '"><b>' + h(ERNST[b.ernst] || '') + ':</b> ' + h(b.tekst) + '</p>';
    if (b.soort === 'lijst') return b.punten.length ? '<ul class="punten">' + b.punten.map(function (p) { return '<li>' + h(p) + '</li>'; }).join('') + '</ul>' : '';
    if (b.soort === 'tabel') {
      if (!b.rijen.length) return '<p class="zacht">Geen.</p>';
      return '<div class="tabelrol" tabindex="0" role="group" aria-label="Tabel, schuift opzij"><table><thead><tr>' + b.kolommen.map(function (k) { return '<th scope="col">' + h(k) + '</th>'; }).join('') + '</tr></thead><tbody>' +
        b.rijen.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + h(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
    }
    var e = b.eis;
    return '<article data-eis="' + h(e.id) + '"><h4><span class="nr">' + h(e.nummer) + '</span>' + h(e.titel) + (e.markering ? ' <span class="zacht klein">(' + h(e.markering) + ')</span>' : '') + '</h4>' +
      '<ol class="leden">' + e.leden.map(function (l) { return '<li>' + h(l) + '</li>'; }).join('') + '</ol>' +
      (e.voetnoten.length ? '<ul class="bron">' + e.voetnoten.map(function (v) { return '<li>' + h(v) + '</li>'; }).join('') + '</ul>' : '') + '</article>';
  }
  function afgevallenHtml() {
    var deel = A.deel.afgevallen, tabel = deel.blokken.filter(function (b) { return b.soort === 'tabel'; })[0];
    var k = tabel.kolommen, iEis = k.indexOf('Eis'), iReden = k.indexOf('Reden'), iBron = k.indexOf('Bron');
    var html = '<div class="rij"><div class="tekst"><h2 style="margin:0"><button type="button" class="uitklap" data-a="lijst" data-naam="afgevallen" aria-expanded="' + (S.lijst.afgevallen ? 'true' : 'false') + '"' + f('l-afgevallen') + '>' + h(deel.titel) + '</button></h2>';
    if (S.lijst.afgevallen) {
      html += '<ul class="af" id="af-lijst">' + tabel.rijen.map(function (r) {
        return '<li><p><b>' + h(r[iEis]) + '</b></p><p>' + h(r[iReden]) + '</p>' + (r[iBron] ? '<p class="klein zacht">Bron: ' + h(r[iBron]) + '</p>' : '') + '</li>';
      }).join('') + '</ul>';
    }
    return html + '</div><div class="kant"></div></div>';
  }
  function dossierHtml() {
    var html = '<div class="rij"><div class="tekst"><h2 style="margin:0"><button type="button" class="uitklap" data-a="lijst" data-naam="dossier" aria-expanded="' + (S.lijst.dossier ? 'true' : 'false') + '"' + f('l-dossier') + '>Dossier: wijzigingen, verantwoording en logboek</button></h2>';
    if (S.lijst.dossier) {
      ['wijzigingen', 'open-punten', 'verantwoording', 'logboek'].forEach(function (s) {
        html += '<div class="dossierdeel"><h3>' + h(A.deel[s].titel) + '</h3>' + A.deel[s].blokken.map(blokHtml).join('') + '</div>';
      });
    }
    return html + '<p class="klein zacht" style="margin-top:16px">' + h(A.doc.voetnoot) + '</p></div><div class="kant"></div></div>';
  }

  // ------------------------------------------------------------------------------------------ het sjabloon
  function sjabloonHtml() {
    var doc = A.doc;
    var html = '<div class="sjabloon-balk"><div class="balk-in"><button type="button" class="knop stil" data-a="sjabloon"' + f('s-terug') + '>Terug naar bewerken</button>' +
      '<div class="balk-knoppen"><button type="button" class="knop" data-a="druk"' + f('s-druk') + '>Afdrukken</button>' +
      '<label for="s-vorm" class="sr">Bestandsvorm</label><select id="s-vorm" class="kies smal" data-c="download"' + f('s-vorm') + '><option value="">Downloaden als…</option><option value="html">Webpagina (opent ook in Word)</option><option value="markdown">Markdown</option><option value="csv">Tabel (CSV)</option></select></div></div></div>';
    html += '<article class="a4" id="a4"><p><span class="stempel' + (doc.status === 'definitief' ? ' definitief' : '') + '">' + h(doc.stempel) + '</span></p><h1>' + h(doc.titel) + '</h1>' +
      '<p class="bron">Kenmerk ' + h(doc.kenmerk) + (doc.datum ? ' · ' + h(datum(doc.datum)) : '') + '</p>';
    ['samenvatting', 'eisen', 'open-punten'].forEach(function (s) {
      var deel = A.deel[s];
      html += '<section data-deel="' + s + '"><h2>' + h(deel.titel) + '</h2>' + deel.blokken.map(blokHtml).join('') + '</section>';
    });
    return html + '<p class="voetnoot">' + h(doc.voetnoot) + '</p></article>';
  }

  // ------------------------------------------------------------------------------------------ tekenen
  function teken() {
    A = afgeleid();
    hoofdstukken();
    var actief = document.activeElement, sleutel = actief && actief.getAttribute ? actief.getAttribute('data-f') : null;
    var selectie = actief && typeof actief.selectionStart === 'number' && actief.type !== 'number' ? [actief.selectionStart, actief.selectionEnd] : null;
    var ankerEl = S.anker ? uit(S.anker) : null, voor = ankerEl ? ankerEl.getBoundingClientRect().top : null;

    uit('balk').innerHTML = balkHtml();
    if (S.sjabloon) {
      uit('blad').hidden = true; uit('balk').hidden = true; uit('sjabloon').hidden = false;
      uit('sjabloon').innerHTML = sjabloonHtml();
    } else {
      uit('blad').hidden = false; uit('balk').hidden = false; uit('sjabloon').hidden = true; uit('sjabloon').innerHTML = '';
      uit('rail').innerHTML = railHtml();
      uit('document').innerHTML =
        '<section id="kop" class="anker" tabindex="-1">' + kopHtml() + '</section>' +
        '<section id="kantoor" class="deel anker" tabindex="-1">' + kantoorHtml() + '</section>' +
        '<div id="eisen">' + eisenHtml() + '</div>' +
        '<section id="afgevallen" class="deel anker" tabindex="-1">' + afgevallenHtml() + '</section>' +
        '<section id="dossier" class="deel anker" tabindex="-1">' + dossierHtml() + '</section>';
    }
    document.title = A.doc.titel + ' · ' + A.doc.stempel.toLowerCase();
    document.body.setAttribute('data-stand', S.dossier.status);
    document.body.setAttribute('data-tekening', String((+document.body.getAttribute('data-tekening') || 0) + 1));
    if (S.zeg) { uit('zeg').textContent = S.zeg; S.zeg = ''; }

    // de plek op het scherm en de focus terugzetten
    if (S.naar) {
      var doel = uit(S.naar);
      if (doel) doel.scrollIntoView({ block: 'start' });
    } else if (S.anker && voor != null) {
      var na = uit(S.anker);
      if (na) window.scrollBy(0, na.getBoundingClientRect().top - voor);
    }
    var el = S.focus ? document.querySelector(S.focus) : null;
    if (!el && sleutel) el = document.querySelector('[data-f="' + sleutel.replace(/"/g, '\\"') + '"]');
    if (el && el !== document.activeElement) {
      el.focus({ preventScroll: !S.focus || !!S.naar });
      if (selectie && typeof el.setSelectionRange === 'function') { try { el.setSelectionRange(selectie[0], selectie[1]); } catch (e) { /* niet elk veld kent een selectie */ } }
    }
    if (S.schuif != null) { window.scrollTo(0, S.schuif); S.schuif = null; }
    S.focus = null; S.anker = null; S.naar = null;
    volgSpoor();
  }

  // Tekenen na een wijziging in een tekstveld wacht tot een lopende muisklik is afgerond: anders verdwijnt de knop
  // waarop iemand net drukt.
  var muisNeer = false, gepland = false;
  function plan() {
    if (gepland) return;
    gepland = true;
    var doe = function () { gepland = false; teken(); };
    if (muisNeer) document.addEventListener('pointerup', function () { setTimeout(doe, 0); }, { once: true });
    else setTimeout(doe, 0);
  }
  document.addEventListener('pointerdown', function () { muisNeer = true; }, true);
  document.addEventListener('pointerup', function () { muisNeer = false; }, true);
  document.addEventListener('pointercancel', function () { muisNeer = false; }, true);

  // De inhoud links laat zien waar u bent.
  var spoorBezig = false;
  function volgSpoor() {
    if (spoorBezig) return;
    spoorBezig = true;
    window.requestAnimationFrame(function () {
      spoorBezig = false;
      var links = document.querySelectorAll('#rail a[data-doel]'), hier = null;
      links.forEach(function (a) { var s = uit(a.getAttribute('data-doel')); if (s && s.getBoundingClientRect().top <= 90) hier = a; });
      links.forEach(function (a) { if (a === hier) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    });
  }
  window.addEventListener('scroll', volgSpoor, { passive: true });

  // ------------------------------------------------------------------------------------------ handelingen
  function ankerVan(el) { var a = el && el.closest ? el.closest('.anker') : null; return a ? a.id : null; }

  // Wijzigt de invoer via de kern. Vraagt de kern om een reden (het niveau daalt), dan opent het formulier bij het veld.
  function wijzigInvoer(deel, bij) {
    var fout = '', code = '';
    try { zet(Kern.wijzigInvoer(S.dossier, deel, door())); } catch (e) { if (!e || !e.code) throw e; fout = e.message; code = e.code; }
    if (code === 'reden-verplicht') { S.form = { soort: 'verlagen', id: bij, deel: deel, v: {}, fout: '' }; S.focus = '#f-reden'; }
    else if (fout) S.fout = fout;
    else S.fout = '';
  }

  var KLIK = {
    lijst: function (t) { S.lijst[t.dataset.naam] = !S.lijst[t.dataset.naam]; if (t.dataset.naam === 'redenen') S.form = null; },
    paneel: function (t) {
      var p = { soort: t.dataset.soort, eis: t.dataset.eis || null, plek: t.dataset.plek || null };
      var zelfde = S.paneel && S.paneel.soort === p.soort && S.paneel.eis === p.eis && S.paneel.plek === p.plek;
      S.paneel = zelfde ? null : p;
      if (S.form && S.form.soort === 'plek') S.form = null;
      if (!zelfde && p.soort === 'plek') S.open[p.eis] = true;
    },
    'paneel-weg': function () {
      var p = S.paneel; S.paneel = null;
      if (S.form && S.form.soort === 'plek') S.form = null;
      if (p) S.focus = p.soort === 'niveau' ? '[data-f="p-niveau"]' : p.soort === 'plek' ? '[data-f="plek-' + p.plek + '"]' : '[data-f="waarom-' + p.eis + '"]';
    },
    klap: function (t) { S.open[t.dataset.eis] = !isOpen(t.dataset.eis); },
    weergave: function () { S.weergave = weergave() === 'volledig' ? 'kort' : 'volledig'; S.open = {}; bewaarVoorkeur(); },
    form: function (t) {
      var d = t.dataset;
      if (isForm(d.soort, d.id || null) && d.soort !== 'besluit' && d.soort !== 'plek') { S.form = null; return; }
      S.form = { soort: d.soort, id: d.id || null, v: {}, fout: '' };
      if (d.soort === 'besluit') { S.form.v.uitkomst = d.uitkomst; S.form.v.bereik = 'alleen-deze-tender'; S.form.waar = d.waar; }
      if (d.soort === 'plek') S.form.v.oordeel = d.oordeel;
      if (d.soort === 'definitief') { S.form.v.naam = S.namen[S.rol]; S.lijst.redenen = false; }
      if (d.soort === 'weghalen' || d.soort === 'toevoegen') S.form.v.redenSoort = 'tenderspecifiek';
      if (d.soort === 'weghalen' && S.paneel && S.paneel.eis === d.id) S.paneel = null;
      if (d.soort === 'voorwaarde') S.form.v.antwoord = 'weet-ik-niet';
      S.focus = d.soort === 'toevoegen' ? '#f-titel' : d.soort === 'definitief' ? '#f-naam' : d.soort === 'plek' && d.oordeel !== 'afgewezen' ? '#f-waarde' :
        d.soort === 'voorwaarde' ? '[data-f="f-antwoord-weet-ik-niet"]' : d.soort === 'nieuw' ? '[data-f="nieuw-ja"]' : '#f-reden';
    },
    'form-weg': function () { S.form = null; },
    'neem-over': function () {
      var v = voorstelVan(uit('inv-naam').value, uit('inv-oms').value), deel = { naam: uit('inv-naam').value, omschrijving: uit('inv-oms').value, gegevens: {} };
      if (v.soort) deel.tendersoort = v.soort.id;
      v.gegevens.forEach(function (id) { deel.gegevens[id] = 'ja'; });
      wijzigInvoer(deel, 'soort');
    },
    'rest-nee': function () {
      var deel = { gegevens: {} };
      N.gegevenssoorten.forEach(function (g) { if (S.dossier.invoer.gegevens[g.id] == null) deel.gegevens[g.id] = 'nee'; });
      wijzigInvoer(deel, null);
    },
    voorbeeld: function (t) { begin(N.voorbeelden.filter(function (v) { return v.id === t.dataset.id; })[0].invoer); },
    'nieuw-ja': function () { begin({}); S.naar = 'kop'; S.focus = '#inv-naam'; },
    ga: function (t) { S.naar = t.dataset.doel; S.focus = '#' + t.dataset.doel; S.lijst.redenen = false; },
    'ga-eis': function (t) { S.naar = 'eis-' + t.dataset.eis; S.focus = '[data-f="waarom-' + t.dataset.eis + '"]'; S.lijst.redenen = false; },
    'volgende-plek': function () {
      var lijst = A.metOpenPlek; if (!lijst.length) return;
      var i = lijst.indexOf(S.plekBij), id = lijst[(i + 1) % lijst.length];
      S.plekBij = id; S.open[id] = true; S.naar = 'eis-' + id; S.focus = '#eis-' + id + ' button.plek';
    },
    'plek-akkoord': function (t) {
      S.fout = probeer(function () { zet(Kern.beoordeelPlek(S.dossier, t.dataset.plek, { oordeel: 'akkoord', reden: '', door: door() })); });
    },
    zoek: function () { zoekInBronnen(); },
    stuur: function () {
      S.fout = probeer(function () { var r = Kern.stuurNaarKantoor(S.kantoor, { dossier: S.dossier, door: door() }); zet(r.dossier, r.kantoor); });
      S.focus = '#kantoor';
    },
    sjabloon: function () {
      S.sjabloon = !S.sjabloon; S.anker = null;
      if (S.sjabloon) { S.terug = window.scrollY; S.focus = '[data-f="s-terug"]'; } else S.focus = '[data-f="b-sjabloon"]';
      S.schuif = S.sjabloon ? 0 : (S.terug || 0);
    },
    druk: function () { window.print(); },
  };

  function zoekInBronnen() {
    var klaar = function () {
      S.bronnen = 'Bezig met zoeken in ' + window.DocumentBronnen.length + ' openbare bronnen…';
      teken();
      Kern.maakMeetbaar(S.dossier, { bronnen: window.DocumentBronnen, wanneer: new Date().toISOString() }).then(function (d) {
        var regels = d.logboek.slice(S.dossier.logboek.length);
        zet(d);
        S.bronnen = regels.map(function (l) { return l.tekst + (l.reden ? ' ' + l.reden : ''); }).join(' ');
        S.zeg = S.bronnen;
        teken();
      }, function (e) { S.bronnen = ''; S.fout = e && e.message ? e.message : String(e); teken(); });
    };
    if (window.DocumentBronnen) { klaar(); return; }
    S.bronnen = 'De bronnen worden geladen…'; teken();
    var s = document.createElement('script');
    s.src = 'bronnen.js';
    s.onload = klaar;
    s.onerror = function () { S.bronnen = ''; S.fout = 'De bronnen konden niet worden geladen (bronnen.js ontbreekt).'; teken(); };
    document.head.appendChild(s);
  }

  // Formulieren: elk formulier geeft zijn velden door aan de kern; weigert de kern, dan staat haar melding in het formulier.
  var VERSTUUR = {
    weghalen: function (v, fm) { zet(Kern.pasWijzigingToe(S.dossier, { soort: 'weghalen', eisId: fm.id, redenSoort: v.redenSoort, reden: v.reden || '', door: door() })); S.focus = '[data-f="waarom-' + fm.id + '"]'; },
    toevoegen: function (v, fm) {
      var leden = String(v.tekst || '').split(/\n+/).map(function (x) { return x.trim(); }).filter(Boolean);
      var d = Kern.pasWijzigingToe(S.dossier, { soort: 'toevoegen', redenSoort: v.redenSoort, reden: v.reden || '', door: door(),
        eis: { titel: v.titel || '', tekst: leden, hoofdstuk: fm.id, bron: v.bron || '' } });
      var nieuw = d.eisen.filter(function (e) { return e.wijzigingId === d.wijzigingen[d.wijzigingen.length - 1].id; })[0];
      zet(d);
      if (nieuw) { S.open[nieuw.id] = true; S.focus = '[data-f="waarom-' + nieuw.id + '"]'; S.anker = null; S.naar = 'eis-' + nieuw.id; }
    },
    intrekken: function (v, fm) { zet(Kern.pasWijzigingToe(S.dossier, { soort: 'intrekken', wijzigingId: fm.id, redenSoort: 'tenderspecifiek', reden: v.reden || '', door: door() })); },
    verlagen: function (v, fm) { zet(Kern.wijzigInvoer(S.dossier, fm.deel, door(), v.reden || '')); },
    plek: function (v, fm) { zet(Kern.beoordeelPlek(S.dossier, fm.id, { oordeel: v.oordeel, waarde: v.waarde || '', reden: v.reden || '', door: door() })); S.focus = '[data-f="plek-' + fm.id + '"]'; },
    voorwaarde: function (v, fm) {
      var id = fm.id.split(':')[1], deel = { voorwaarden: {} };
      deel.voorwaarden[id] = { antwoord: v.antwoord, onderbouwing: v.reden || '' };
      zet(Kern.wijzigInvoer(S.dossier, deel, door()));
    },
    besluit: function (v, fm) {
      var k = Kern.besluitKantoor(S.kantoor, fm.id, { uitkomst: v.uitkomst, reden: v.reden || '', door: door(), eis: null, bereik: v.bereik });
      zet(Kern.verwerkBesluiten(S.dossier, k, new Date().toISOString()), k);
    },
    definitief: function (v) {
      var wie = door();
      wie.wie = String(v.naam || '').trim();          // aftekenen kan alleen met een naam; de kern weigert een lege
      if (String(v.functie || '').trim()) wie.functie = v.functie.trim();
      zet(Kern.maakDefinitief(S.dossier, wie));
      S.namen[S.rol] = wie.wie; bewaarVoorkeur(); S.paneel = null;
    },
  };

  var WIJZIG = {
    rol: function (t) { S.rol = t.value; S.form = null; bewaarVoorkeur(); },
    'ga-naar': function (t) { if (t.value) { S.naar = t.value; S.focus = '#' + t.value; } },
    download: function (t) {
      if (!t.value) return;
      var b = Kern.exporteer(A.doc, t.value), blob = new Blob([b.inhoud], { type: b.mime + ';charset=utf-8' }), a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = b.naam; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
      S.zeg = 'Gedownload: ' + b.naam;
    },
    'inv-naam': function (t) { wijzigInvoer({ naam: t.value }, null); },
    'inv-organisatie': function (t) { wijzigInvoer({ organisatie: t.value }, null); },
    'inv-omschrijving': function (t) { wijzigInvoer({ omschrijving: t.value }, null); },
    'inv-soort': function (t) { wijzigInvoer({ tendersoort: t.value || null }, 'soort'); },
    geg: function (t) { var deel = { gegevens: {} }, id = t.name.replace(/^geg-/, ''); deel.gegevens[id] = t.value; wijzigInvoer(deel, 'geg-' + id); },
    'scope-model': function () {
      var gekozen = []; document.querySelectorAll('[data-c="scope-model"]:checked').forEach(function (x) { gekozen.push(x.value); });
      wijzigInvoer({ scope: { leveringsmodel: gekozen } }, null);
    },
    'scope-app': function (t) { var n = parseInt(t.value, 10); wijzigInvoer({ scope: { applicaties: isNaN(n) ? null : n } }, null); },
    'scope-toegang': function (t) { wijzigInvoer({ scope: { toegangLeverancier: t.value } }, null); },
    'scope-onderbouwing': function (t) { wijzigInvoer({ scope: { toegangOnderbouwing: t.value } }, null); },
    'org-soort': function (t) { wijzigInvoer({ organisatieSoort: t.value }, null); },
  };

  document.addEventListener('click', function (ev) {
    var t = ev.target.closest ? ev.target.closest('[data-a]') : null;
    if (!t || !KLIK[t.dataset.a]) return;
    if (t.tagName === 'A') ev.preventDefault();
    S.anker = ankerVan(t);
    KLIK[t.dataset.a](t);
    if (t.dataset.a !== 'zoek' && t.dataset.a !== 'druk') teken();
  });
  document.addEventListener('change', function (ev) {
    var t = ev.target, naam = t.getAttribute ? t.getAttribute('data-c') : null;
    if (!naam || !WIJZIG[naam]) return;
    S.anker = ankerVan(t);
    WIJZIG[naam](t);
    if (t.tagName === 'INPUT' && (t.type === 'text' || t.type === 'number' || !t.type) || t.tagName === 'TEXTAREA') plan(); else teken();
  });
  document.addEventListener('input', function (ev) {
    var t = ev.target, naam = t.getAttribute ? t.getAttribute('data-i') : null;
    if (!naam) return;
    if (naam === 'wie') { S.namen[S.rol] = t.value; bewaarVoorkeur(); return; }
    if (naam === 'inv-naam' || naam === 'inv-omschrijving') { uit('voorstel').innerHTML = voorstelHtml(uit('inv-naam').value, uit('inv-oms').value); return; }
    if (S.form) S.form.v[naam] = t.value;
  });
  document.addEventListener('submit', function (ev) {
    var fm = ev.target.getAttribute('data-form');
    ev.preventDefault();
    if (!fm || !S.form || !VERSTUUR[fm]) return;
    S.anker = ankerVan(ev.target);
    var form = S.form, fout = probeer(function () { VERSTUUR[fm](form.v, form); });
    if (fout) { form.fout = fout; S.focus = '.fout'; } else { S.form = null; S.fout = ''; }
    teken();
  });
  document.addEventListener('toggle', function (ev) {
    var naam = ev.target.getAttribute ? ev.target.getAttribute('data-naam') : null;
    if (naam) S.lijst[naam] = ev.target.open;
  }, true);
  document.addEventListener('keydown', function (ev) {
    if (ev.key !== 'Escape') return;
    if (S.form) { S.anker = ankerVan(document.activeElement); S.form = null; teken(); }
    else if (S.paneel) { KLIK['paneel-weg'](); teken(); }
    else if (S.lijst.redenen) { S.lijst.redenen = false; S.focus = '[data-f="b-redenen"]'; teken(); }
  });
  window.addEventListener('beforeprint', function () { if (!S.sjabloon) { uit('sjabloon').innerHTML = sjabloonHtml(); } });
  window.addEventListener('afterprint', function () { if (!S.sjabloon) uit('sjabloon').innerHTML = ''; });

  // ------------------------------------------------------------------------------------------ begin
  try { var vk = JSON.parse(lees(SLEUTEL.voorkeur) || 'null'); if (vk && ROL[vk.rol]) { S.rol = vk.rol; S.namen = Object.assign(S.namen, vk.namen || {}); S.weergave = vk.weergave || null; } } catch (e) { /* geen voorkeur */ }
  try {
    var opgeslagen = lees(SLEUTEL.dossier);
    if (opgeslagen) {
      S.dossier = Kern.laad(opgeslagen);
      S.kantoor = JSON.parse(lees(SLEUTEL.kantoor) || 'null');
      // Besluiten die het Kantoor intussen nam, komen hier het document in.
      if (S.kantoor && S.dossier.status !== 'definitief') S.dossier = Kern.verwerkBesluiten(S.dossier, S.kantoor, new Date().toISOString());
    }
  } catch (e) { S.dossier = null; S.kantoor = null; }
  if (!S.dossier) begin({});
  S.zeg = '';
  teken();
  document.body.setAttribute('data-klaar', 'ja');
})();
