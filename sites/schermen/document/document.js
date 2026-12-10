// Schermvariant "document": het contractsjabloon is het scherm.
//
// Dit bestand tekent alleen wat de kern (window.Kern) teruggeeft en geeft elke handeling door aan de kern.
// Het bevat geen regels over niveaus of eisen en telt geen eisen: aantallen komen uit Kern.maakDocument(...).tellingen,
// redenen uit Eis.reden, de poort uit Dossier.poort, uitleg van vaktermen uit Kern.naslag().begrippen. Wat hier wel
// staat zijn schermwoorden bij vaste codes van de kern (bijvoorbeeld 'wacht-op-kantoor' → "wacht op het Kantoor").
// Dossier en Kantoor staan in de gedeelde opslag (../gedeeld/opslag.js); het Kantoor beslist op de werkbank.
//
// Opbouw: één toestand S, één functie teken() die alle delen opnieuw tekent, en één set luisteraars op het document
// (data-a = klik, data-c = wijziging van een veld, data-i = typen in een veld). Geen afhankelijkheden, geen modules.
(function () {
  'use strict';
  var Kern = window.Kern, Opslag = window.Opslag;
  if (!Kern || !Opslag) return;                        // de pagina toont dan zelf de melding dat de kern ontbreekt
  var N = Kern.naslag();
  var BEGRIP = {}, SOORT = {}, GEGEVEN = {};
  N.begrippen.forEach(function (b) { BEGRIP[b.id] = b; });
  N.tendersoorten.forEach(function (t) { SOORT[t.id] = t; });
  N.gegevenssoorten.forEach(function (g) { GEGEVEN[g.id] = g; });
  var WERKBANK = '../werkbank/index.html';

  // ------------------------------------------------------------------------------------------ woorden
  var ROL = { ambtenaar: 'Ambtenaar', jurist: 'Jurist van de organisatie' };
  var ROLKORT = { ambtenaar: 'ambtenaar', jurist: 'jurist', kantoor: 'Kantoor' };
  var ANTWOORD = { ja: 'Ja', nee: 'Nee', 'weet-ik-niet': 'Weet ik niet' };
  var REDENSOORT = { tenderspecifiek: 'Alleen bij deze tender', 'fout-in-systeem': 'Het systeem heeft het fout: het moet overal anders', 'nieuwe-wet': 'Nieuwe wet of uitspraak' };
  var VORM = { contract: 'het contract', pve: 'het programma van eisen', geschiktheid: 'de geschiktheidseisen', gunning: 'de gunningscriteria' };
  var ZAAK = { 'eis-toevoegen': 'Eis toevoegen', 'eis-weghalen': 'Eis weghalen', 'eis-wijzigen': 'Eis wijzigen', 'niveau-verlagen': 'Niveau verlagen', rechtmatigheid: 'Eisen beoordelen op rechtmatigheid', 'ter-kennisname': 'Ter kennisname' };
  var UITKOMST = { goedgekeurd: 'goedgekeurd', afgewezen: 'afgewezen', aangepast: 'goedgekeurd met een aangepaste tekst' };
  var BEREIK = { 'alleen-deze-tender': 'alleen voor deze tender', bibliotheek: 'voor alle tenders' };
  var ORGSOORT = { onbekend: 'Niet opgegeven', gemeente: 'Gemeente', provincie: 'Provincie', waterschap: 'Waterschap', rijk: 'Rijk', samenwerking: 'Samenwerkingsverband' };
  var ERNST = { blokkeert: 'Nog nodig', 'let-op': 'Let op', info: 'Ter informatie' };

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
  var VOORKEUR = 'schermen.document.voorkeur';          // alleen schermtoestand; dossier en Kantoor staan in Opslag

  // ------------------------------------------------------------------------------------------ toestand
  var S = {
    dossier: null,
    opgeslagen: false,       // staat dit dossier al in de gedeelde opslag?
    verschil: '',            // wat de laatste wijziging veranderde, in de zin van Kern.verschil
    rol: 'ambtenaar', namen: { ambtenaar: '', jurist: '' },
    weergave: null,          // 'kort' of 'volledig'; null = de gewoonte van de rol
    open: {},                // per eis: uitgeklapt (true) of ingeklapt (false)
    paneel: null,            // wat in de kantlijn openstaat: { soort: 'waarom'|'plek'|'niveau', eis, plek }
    form: null,              // het ene formulier dat openstaat: { soort, ..., v: { veld: waarde }, fout }
    lijst: {},               // uitgeklapte lijsten: redenen, afgevallen, dossier, meer
    sjabloon: false, fout: '', zeg: '',
    focus: null, anker: null, naar: null,
  };
  var A = null;              // afgeleid van S bij elke tekening (document van de kern, proefzending naar het Kantoor)

  function nu() { return new Date().toISOString(); }
  function door() {
    return { wie: (S.namen[S.rol] || '').trim() || ROL[S.rol], rol: S.rol, wanneer: nu() };
  }
  function definitief() { return S.dossier.status === 'definitief'; }
  function magWijzigen() { return !definitief(); }
  function weergave() { return S.weergave || (S.rol === 'ambtenaar' ? 'kort' : 'volledig'); }
  function isOpen(id) { return S.open[id] != null ? S.open[id] : weergave() === 'volledig'; }

  function bewaarVoorkeur() { schrijf(VOORKEUR, JSON.stringify({ rol: S.rol, namen: S.namen, weergave: S.weergave })); }
  function toonVerschil(voor, na) {
    if (!voor || voor.id !== na.id) { S.verschil = ''; return; }
    var v = Kern.verschil(voor, na);
    S.verschil = v.gewijzigd ? v.zin : '';
  }
  function zet(dossier) {
    toonVerschil(S.dossier, dossier);
    S.dossier = dossier;
    Opslag.schrijfDossier(dossier);
    S.opgeslagen = true;
    var laatste = dossier.logboek[dossier.logboek.length - 1];
    S.zeg = S.verschil || (laatste ? laatste.tekst : '');
  }
  // Besluiten die het Kantoor intussen nam, het dossier in. Het Kantoor wordt vlak voor gebruik gelezen.
  function verwerk(dossier) {
    return dossier.status === 'definitief' ? dossier : Kern.verwerkBesluiten(dossier, Opslag.leesKantoor(), nu());
  }
  // Voert een aanroep van de kern uit. Weigert de kern, dan komt haar melding terug (en verandert er niets).
  function probeer(fn) {
    try { fn(); return ''; } catch (e) { if (e && e.code) return e.message; throw e; }
  }
  function leegScherm() { S.open = {}; S.paneel = null; S.form = null; S.lijst = {}; S.fout = ''; S.verschil = ''; }
  function nieuwDossier(invoer) {
    var wie = door(), d = Kern.beginDossier(invoer || {}, wie), n = 1;
    // Het kenmerk van de kern gaat op de seconde. Bestaat het al, dan mag een nieuw dossier het oude niet overschrijven.
    var basis = d.id;
    while (Opslag.dossiers().some(function (x) { return x.id === d.id; })) d = Kern.beginDossier(invoer || {}, wie, { id: basis + '-' + (++n) });
    return verwerk(d);
  }
  function begin(invoer) { leegScherm(); zet(nieuwDossier(invoer)); }
  // Een ander tabblad (bijvoorbeeld de werkbank) bewaarde iets. Alleen schrijven als er echt iets verandert,
  // anders blijven twee tabbladen elkaar wakker maken.
  function bijgewerktElders() {
    // Een leeg document dat nog nergens is bewaard, neemt het dossier over dat in een ander tabblad is begonnen.
    if (!S.opgeslagen) {
      var elders = Opslag.huidig() ? Opslag.leesDossier(Opslag.huidig()) : null;
      if (elders) {
        leegScherm(); S.dossier = elders; S.opgeslagen = true;
        var bij = verwerk(elders);
        if (Kern.bewaar(bij) !== Kern.bewaar(elders)) zet(bij);
        teken(); return;
      }
    }
    var bewaard = S.opgeslagen ? Opslag.leesDossier(S.dossier.id) : null;
    if (S.opgeslagen && !bewaard) { leegScherm(); S.dossier = nieuwDossier({}); S.opgeslagen = false; teken(); return; }
    var voor = S.dossier, basis = bewaard || S.dossier, na = verwerk(basis);
    S.dossier = basis;
    if (Kern.bewaar(na) !== Kern.bewaar(basis)) zet(na);
    toonVerschil(voor, S.dossier);
    if (S.verschil) S.zeg = S.verschil;
    teken();
  }

  function afgeleid() {
    var d = S.dossier, doc = Kern.maakDocument(d), kantoor = Opslag.leesKantoor();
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
      var proef = Kern.stuurNaarKantoor(kantoor, { dossier: d, door: door() });
      nieuweZaken = proef.kantoor.zaken.slice(kantoor.zaken.length);
      nieuweZaken.forEach(function (z) { if (z.herkomst.wijzigingId) gaatMee[z.herkomst.wijzigingId] = true; });
    }
    var zaken = kantoor.zaken.filter(function (z) { return z.herkomst.dossierId === d.id; });
    var zaakVan = {};
    kantoor.zaken.forEach(function (z) { zaakVan[z.id] = z; });
    var openPlek = d.poort.redenen.filter(function (r) { return r.code === 'open-plek'; })[0];
    var dragers = {};
    d.niveau.bepaaldDoor.forEach(function (x) { dragers[x.veld] = true; });
    return { doc: doc, deel: deel, docEis: docEis, kopVan: kopVan, eisVan: eisVan, wijzigingVan: wijzigingVan, nieuweZaken: nieuweZaken, gaatMee: gaatMee,
      zaken: zaken, zaakVan: zaakVan, metOpenPlek: openPlek ? openPlek.eisIds : [], dragers: dragers, kantoor: kantoor,
      kantoorLeeg: !kantoor.zaken.length && !Object.keys(kantoor.bibliotheek).length,
      blokkades: d.poort.redenen.filter(function (r) { return r.blokkeert; }) };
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
  // Een vakterm: de uitleg en de bron van de kern, één klik diep.
  function begrip(id) {
    var b = BEGRIP[id];
    if (!b) return '';
    var naam = 'begrip-' + id;
    return '<details class="begrip" data-naam="' + naam + '"' + (S.lijst[naam] ? ' open' : '') + '><summary' + f(naam) + '>Uitleg: ' + h(b.naam) + '</summary>' +
      '<p>' + h(b.uitleg) + ' <span class="zacht">Bron: ' + h(b.bron) + '</span></p></details>';
  }
  function isForm(soort, id) { return S.form && S.form.soort === soort && (id == null || S.form.id === id); }

  // ------------------------------------------------------------------------------------------ de balk
  function gaNaarOpties() {
    var punten = [['kop', 'Vragen en niveau'], ['kantoor', 'Het Kantoor']];
    A.hoofdstukken.forEach(function (x) { punten.push([x.id, x.kop]); });
    punten.push(['ondertekening', 'Ondertekening'], ['afgevallen', 'Gelden niet'], ['dossier', 'Dossier']);
    return punten;
  }
  // Wacht dit alleen nog op een oordeel over de eisen? Dan is dat geen fout maar de gewone beginstand.
  function wachtkop(r) {
    if (r.code !== 'eis-niet-rechtmatig' || (r.details && r.details.afgewezen)) return 'Nog niet definitief';
    return 'Het Kantoor heeft deze eisen nog niet beoordeeld';
  }
  function uitvoerKnoppen(sleutel) {
    return '<button type="button" class="knop stil" data-a="word"' + f(sleutel + '-word') + '>Download Word</button>' +
      '<button type="button" class="knop stil" data-a="druk"' + f(sleutel + '-druk') + '>Afdrukken</button>';
  }
  function balkHtml() {
    var d = S.dossier, p = d.poort, blok = A.blokkades;
    var zin, knop = '';
    if (definitief()) {
      var l = d.logboek.filter(function (x) { return x.actie === 'definitief'; }).pop();
      zin = '<b>Definitief.</b> ' + h(l ? l.tekst : '') + ' Dit document kan niet meer worden gewijzigd.';
    } else if (p.mag) {
      zin = '<b>Dit document mag definitief worden.</b>' + (S.rol === 'jurist' ? '' : ' De jurist van uw organisatie tekent af.');
      if (S.rol === 'jurist') knop = '<button type="button" class="knop" data-a="form" data-soort="definitief"' + f('b-def') + '>Definitief maken</button>';
    } else {
      zin = '<b>' + h(wachtkop(blok[0])) + '.</b> ' + h(blok[0].tekst);
      var eerstKiezen = blok[0].code === 'weet-ik-niet' || blok[0].code === 'invoer-onvolledig';
      if (!eerstKiezen) knop = '<button type="button" class="knop" data-a="ga" data-doel="kantoor"' + f('b-kantoor') + '>Naar het Kantoor</button>';
    }
    var html = '<div class="balk-in"><span class="stempel' + (definitief() ? ' definitief' : '') + '">' + h(A.doc.stempel) + '</span>' +
      '<span class="balk-niveau">SEAL-' + h(d.niveau.geldend) + (d.niveau.voorlopig ? ' <span class="zacht">voorlopig</span>' : '') + '</span>' +
      '<p class="stand"><span class="stand-zin" id="stand-zin">' + zin + '</span></p>' +
      '<div class="balk-uit">' + uitvoerKnoppen('b') + '<button type="button" class="knop stil" data-a="sjabloon"' + f('b-sjabloon') + '>Bekijk sjabloon</button></div>' +
      '<div class="balk-knoppen">';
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
          (r.code === 'weet-ik-niet' || r.code === 'invoer-onvolledig' ? ' <button type="button" class="tk" data-a="ga" data-doel="kop"' + f('reden-' + i) + '>Ga naar de vragen</button>' : '');
        return '<li><span class="soort ' + (r.blokkeert ? 'blokkeert' : 'let-op') + '">' + h(r.blokkeert ? ERNST.blokkeert : ERNST['let-op']) + '</span><span class="t">' + h(r.tekst) + '</span>' + doel + '</li>';
      }).join('') + '</ul>';
    }
    return html;
  }

  function railHtml() {
    var html = '';
    if (A.metOpenPlek.length && !definitief()) {
      html += '<div class="rail-blok"><button type="button" class="tk" data-a="volgende-plek"' + f('r-volgende') + '>Volgende open plek</button></div>';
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
    var geg = Object.keys(v.antwoorden).filter(function (id) { return inv.gegevens[id] !== v.antwoorden[id]; });
    return { soort: soort, gegevens: geg, antwoorden: v.antwoorden, woorden: Object.assign({}, v.uitgesloten, v.gegevens) };
  }
  function voorstelHtml(naam, omschrijving) {
    if (!magWijzigen()) return '';
    var v = voorstelVan(naam, omschrijving), delen = [];
    if (v.soort) delen.push('soort „' + h(SOORT[v.soort.id].kort) + '”');
    v.gegevens.forEach(function (id) {
      delen.push(h(GEGEVEN[id].naam) + ': ' + h(v.antwoorden[id]) + ' (u schrijft „' + h(v.woorden[id].join('”, „')) + '”)');
    });
    if (!delen.length) return '';
    return '<span>Wij lezen hierin: ' + delen.join(' · ') + '.</span> <button type="button" class="knop stil" data-a="neem-over"' + f('neem-over') + '>Neem over</button>';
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
    if (!Opslag.werkt) html += '<p class="melding let-op">Uw browser bewaart niets: uw werk blijft alleen in dit tabblad.</p>';
    var eerder = Opslag.dossiers().filter(function (x) { return x.id !== d.id; });
    html += '<div class="strip"><span>Contractsjabloon · kenmerk ' + h(A.doc.kenmerk) + '</span>' +
      '<button type="button" class="tk" data-a="nieuw"' + f('nieuw') + '>Nieuw dossier</button>' +
      (eerder.length ? '<label for="eerder" class="sr">Open een eerder dossier</label><select id="eerder" class="kies smal" data-c="eerder"' + f('eerder') + '><option value="">Eerder dossier…</option>' +
        eerder.map(function (x) { return '<option value="' + h(x.id) + '">' + h(x.naam) + ' · SEAL-' + h(x.niveau) + ' · ' + h(datum(x.bijgewerkt)) + '</option>'; }).join('') + '</select>' : '') +
      '<span class="wie"><label for="rol">U werkt als</label> <select id="rol" class="kies smal" data-c="rol"' + f('rol') + '>' +
      Object.keys(ROL).map(function (k) { return '<option value="' + k + '"' + (S.rol === k ? ' selected' : '') + '>' + h(ROL[k]) + '</option>'; }).join('') + '</select>' +
      '<label for="wie" class="sr">Uw naam</label><input id="wie" class="veldje" data-i="wie" placeholder="uw naam" autocomplete="name" value="' + h(S.namen[S.rol]) + '"' + f('wie') + '></span></div>';
    html += '<h1 class="titel"><label for="inv-naam" class="sr">Naam van de inkoop</label><input id="inv-naam" data-c="inv-naam" data-i="inv-naam" placeholder="Wat koopt u in?" value="' + h(inv.naam) + '"' + dis + f('inv-naam') + '></h1>';
    html += '<p class="voor"><label for="inv-org">voor</label><input id="inv-org" data-c="inv-organisatie" placeholder="de naam van uw organisatie" autocomplete="organization" value="' + h(inv.organisatie) + '"' + dis + f('inv-org') + '></p>';
    var leeg = !inv.naam && !inv.organisatie && !inv.omschrijving && inv.tendersoort == null && !Object.keys(inv.gegevens).length;
    if (leeg && !vast) {
      html += '<details class="voorbeelden" data-naam="voorbeelden"' + (S.lijst.voorbeelden ? ' open' : '') + '><summary' + f('voorbeelden') + '>Of begin met een uitgewerkt voorbeeld</summary>' + N.voorbeelden.map(function (v) {
        return '<button type="button" class="tk" data-a="voorbeeld" data-id="' + h(v.id) + '"' + f('vb-' + v.id) + '>' + h(v.titel) + '</button>';
      }).join('') + '</details>';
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
          return '<option value="' + h(t.id) + '"' + (inv.tendersoort === t.id ? ' selected' : '') + '>' + h(t.kort) + '</option>';
        }).join('') + '</optgroup>';
      }).join('') + '</select>' +
      (A.dragers.tendersoort && SOORT[inv.tendersoort] ? '<span class="bepaalt">bepaalt het niveau</span>' : '') + '</div>' +
      (SOORT[inv.tendersoort] && SOORT[inv.tendersoort].kort !== SOORT[inv.tendersoort].naam ? '<p class="toelichting">' + h(SOORT[inv.tendersoort].naam) + '</p>' : '') +
      (inv.extraTendersoorten || []).map(function (id) {
        return '<p class="toelichting">Ook in deze inkoop: ' + h(SOORT[id] ? SOORT[id].naam : id) +
          (vast ? '' : ' <button type="button" class="tk" data-a="extra-weg" data-id="' + h(id) + '"' + f('extra-' + id) + '>Weghalen</button>') + '</p>';
      }).join('') + begrip('tendersoort') +
      (inv.tendersoort === 'weet-ik-niet' ? meldingenBij('tendersoort') : '') + verlaagForm('soort') +
      '<label class="hulpvraag" for="inv-oms">Of omschrijf het in uw eigen woorden; dan zoeken wij de soort en de gegevens erbij.</label>' +
      '<textarea id="inv-oms" class="tekstvak laag" rows="1" data-c="inv-omschrijving" data-i="inv-omschrijving" placeholder="Bijvoorbeeld: een zaaksysteem met dossiers van inwoners"' + dis + f('inv-oms') + '>' + h(inv.omschrijving) + '</textarea>' +
      meldingenBij('omschrijving') +
      '<div class="voorstel" id="voorstel" aria-live="polite">' + voorstelHtml(inv.naam, inv.omschrijving) + '</div></div>';
    // 2. welke gegevens
    html += '<div class="groep"><fieldset><legend class="vraag">Welke gegevens spelen een rol?</legend>';
    var beantwoord = false, open = false;
    N.gegevenssoorten.forEach(function (g) {
      var a = inv.gegevens[g.id];
      if (a == null) open = true; else beantwoord = true;
      html += '<div class="geg" id="geg-' + h(g.id) + '"><div class="geg-naam"><span id="geg-l-' + h(g.id) + '">' + h(g.naam) + '</span>' +
        (A.dragers['gegevens.' + g.id] ? ' <span class="bepaalt">bepaalt het niveau</span>' : '') + '<span class="vb">' + h(g.voorbeeld) + '</span>' +
        (g.id === 'identificatienummer' ? begrip('bsn') : '') + '</div>' +
        segHtml('geg-' + g.id, a, 'geg', vast, 'geg-l-' + g.id) +
        (a === 'weet-ik-niet' ? '<div class="onder">' + meldingenBij('gegevens.' + g.id) + '</div>' : '') + verlaagForm('geg-' + g.id) + '</div>';
    });
    if (open && beantwoord && !vast) {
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
    return html + '</div><aside class="kant" id="niveau" aria-label="Beschermingsniveau">' + niveauHtml() + '</aside></div>';
  }

  // ------------------------------------------------------------------------------------------ niveau
  // Het niveau staat in de kantlijn naast de keuzes: wie een antwoord wijzigt, ziet het niveau meteen meebewegen.
  function niveauHtml() {
    var n = S.dossier.niveau, open = S.paneel && S.paneel.soort === 'niveau';
    var html = '<div class="noot niveau"><h2>Beschermingsniveau</h2>' +
      '<p class="niveau-kop"><span class="groot">SEAL-' + h(n.geldend) + '</span>' + (n.voorlopig ? '<span class="merk wacht">voorlopig</span>' : '') + '</p>' +
      begrip('seal') +
      '<p>' + h(N.namen.niveau[n.geldend] || '') + '</p>' +
      A.deel.samenvatting.blokken.filter(function (b) { return b.soort === 'melding' && b.ernst === 'let-op'; }).map(function (b) {
        return '<p class="melding let-op" id="voorlopig">' + h(b.tekst) + '</p>';
      }).join('') +
      '<ul class="uitleg">' + n.uitleg.map(function (u) { return '<li>' + h(u) + '</li>'; }).join('') + '</ul>' +
      (n.streef > n.geldend ? begrip('streefniveau') + begrip('gunning') : '') +
      meldingenBij('niveau') +
      (n.bepaaldDoor.length ? '<p class="dragers">Bepaald door: ' + n.bepaaldDoor.map(function (x) {
        return h(x.label) + (x.antwoord === 'weet-ik-niet' ? ' (weet ik niet)' : '');
      }).join(' · ') + '</p>' : '') +
      (S.verschil ? '<p class="verschil"><b>Door de laatste wijziging:</b> ' + h(S.verschil) + '</p>' : '') +
      '<p class="regel-onder"><button type="button" class="tk" data-a="paneel" data-soort="niveau" aria-expanded="' + (open ? 'true' : 'false') + '"' + f('p-niveau') + '>Hoe is dit berekend?</button></p>';
    if (open) {
      html += '<div id="paneel" class="berekening">' +
        '<p><b>' + h(N.namen.k[n.K] || '') + '</b> <span class="zacht">(K' + h(n.K) + ')</span></p>' + begrip('k') +
        '<p><b>' + h(N.namen.d[n.D] || '') + '</b> <span class="zacht">(D' + h(n.D) + ')</span></p>' + begrip('d') +
        '<table class="matrix"><caption class="sr">De tabel die uit K en D het niveau geeft; uw uitkomst is gemarkeerd.</caption><thead><tr><td></td>' +
        N.matrix[0].cellen.map(function (c) { return '<th scope="col">D' + h(c.d) + '</th>'; }).join('') + '</tr></thead><tbody>' +
        N.matrix.map(function (r) {
          return '<tr><th scope="row">K' + h(r.k) + '</th>' + r.cellen.map(function (c) {
            var hier = r.k === n.K && c.d === n.D;
            return '<td' + (hier ? ' class="hier" aria-current="true"' : '') + '>' + h(c.eis) + (hier ? '<span class="sr"> (uw uitkomst)</span>' : '') + '</td>';
          }).join('') + '</tr>';
        }).join('') + '</tbody></table>' +
        '<details class="afleiding" data-naam="afleiding"' + (S.lijst.afleiding ? ' open' : '') + '><summary' + f('afleiding') + '>Elke toegepaste regel, met bron</summary><ol class="stappen">' + n.stappen.map(function (st) {
          return '<li>' + h(st.uitleg || st.reden) + '<br><span class="zacht">' + h(st.bron) + '</span></li>';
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
  function werkbankLink(klasse, sleutel) {
    return '<a class="' + klasse + '" href="' + WERKBANK + '"' + f(sleutel) + '>Open de werkbank van het Kantoor</a>';
  }
  // De stand bij het Kantoor, met de ene actie die erbij hoort. Het Kantoor beslist zelf, op de werkbank.
  function wachtHtml() {
    if (definitief()) return '';
    var redenen = A.blokkades.filter(function (r) { return r.code === 'eis-niet-rechtmatig' || r.code === 'wacht-op-kantoor' || r.code === 'vraag-van-kantoor'; });
    var html = '';
    if (redenen.length) {
      var kop = redenen.filter(function (r) { return r.code === 'eis-niet-rechtmatig'; })[0];
      html += '<div class="wachtstand" id="wachtstand"><p class="wacht-kop">' + h(kop && !(kop.details && kop.details.afgewezen) ? wachtkop(kop) : 'Bij het Kantoor') + '</p>' +
        '<ul>' + redenen.map(function (r) { return '<li>' + h(r.tekst) + '</li>'; }).join('') + '</ul>';
    } else {
      html += '<div class="wachtstand" id="wachtstand"><p class="wacht-kop">Niets houdt u bij het Kantoor tegen.</p>';
    }
    if (A.nieuweZaken.length) {
      html += '<p class="stuur"><button type="button" class="knop" data-a="stuur"' + f('stuur') + '>Naar het Kantoor sturen</button>' + alsWie() + '</p>' +
        '<details class="stil-open" data-naam="te-versturen"' + (S.lijst['te-versturen'] ? ' open' : '') + '><summary' + f('te-versturen') + '>Wat gaat erheen?</summary><ul class="zaken" id="te-versturen">' + A.nieuweZaken.map(function (z) {
          return '<li class="zaak"><p class="zaak-kop">' + zaakRegel(z) + '</p><p class="zacht">' + h(z.voorstel.reden) + '</p></li>';
        }).join('') + '</ul></details>';
    } else if (redenen.length) {
      html += '<p class="stuur">' + werkbankLink('knop', 'werkbank') + '</p>';
    }
    if (A.kantoorLeeg) {
      html += '<p class="demo"><span class="merk">demo</span> <button type="button" class="tk" data-a="voorbeeld-kantoor"' + f('voorbeeld-kantoor') + '>Gebruik het voorbeeld-Kantoor</button></p>';
    }
    return html + '</div>';
  }
  function vragenHtml(z) {
    return (S.dossier.kantoorvragen || []).filter(function (v) { return v.zaakId === z.id; }).map(function (v) {
      var html = '<p><b>Vraag van het Kantoor:</b> „' + h(v.vraag) + '”</p>';
      if (definitief()) return html;
      if (isForm('antwoord', z.id)) {
        return html + '<form class="form" data-form="antwoord">' + redenVelden('Uw antwoord', false) + foutHtml(S.form.fout) + formKnoppen('Antwoord versturen') + '</form>';
      }
      return html + '<p><button type="button" class="knop stil" data-a="form" data-soort="antwoord" data-id="' + h(z.id) + '"' + f('antwoord-' + z.id) + '>Beantwoorden</button></p>';
    }).join('');
  }
  function kantoorHtml() {
    var html = '<div class="rij"><div class="tekst"><h2>Het Kantoor' + (A.kantoor.voorbeeld ? ' <span class="merk">voorbeeld</span>' : '') + '</h2>' + begrip('kantoor') + begrip('rechtmatig');
    if (A.kantoor.voorbeeld) {
      A.kantoor.zaken.filter(function (z) { return z.herkomst.van === 'voorbeeld' && z.besluit; }).forEach(function (z) {
        html += '<p class="klein zacht" id="voorbeeld-kantoor">Voorbeeld-Kantoor: ' + h(z.besluit.door.wie) + '. „' + h(z.besluit.reden) + '”</p>';
      });
    }
    html += wachtHtml();
    if (A.zaken.length) {
      html += '<p style="margin-top:14px">Van dit dossier bij het Kantoor:</p><ul class="zaken" id="bij-kantoor">' + A.zaken.map(function (z) {
        return '<li class="zaak" id="zaak-' + h(z.id) + '" data-status="' + h(z.status) + '"><p class="zaak-kop"><span class="zacht">Zaak ' + h(z.id) + '</span> ' + zaakRegel(z) +
          (z.status === 'open' ? (z.soort === 'ter-kennisname' ? ' <span class="melding-kennisname zacht">Ter kennisname gestuurd; de eis is al weg.</span>' : ' <span class="merk wacht">wacht op een besluit</span>') : z.status === 'ingetrokken' ? ' <span class="merk">ingetrokken</span>' : '') + '</p><p class="zacht">' + h(z.voorstel.reden) + '</p>' +
          (z.besluit ? besluitHtml(z) : '') + vragenHtml(z) + '</li>';
      }).join('') + '</ul>';
    }
    if (html.indexOf('data-f="werkbank"') < 0) html += '<p class="klein" style="margin-top:8px">' + werkbankLink('', 'werkbank-link') + '</p>';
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
    if (p.onvolledig) html += '<p>' + h(p.onvolledig) + '</p>';
    eis.signalen.filter(function (s) { return s.plekId === p.id; }).forEach(function (s) {
      html += '<p class="melding info"><b>Signaal (' + h(s.van) + '), beslist niets:</b> ' + h(s.tekst) + '</p>';
    });
    if (p.status === 'open') html += '<p>Er is geen voorstel uit een bron. Vul zelf een waarde in.</p>';
    html += begrip('open-plek');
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
      html += '</div>';
    }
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
      var plek = gekozen && eis.plekken.some(function (p) { return p.status !== 'akkoord' && p.status !== 'eigen-waarde'; });
      html += '<p class="eis-voet"><button type="button" class="tk" data-a="klap" data-eis="' + h(eis.id) + '" aria-expanded="' + (open ? 'true' : 'false') + '"' + f('klap-' + eis.id) + '>' +
        (open ? 'Inklappen' : 'Hele eis') + '</button>' + (!open && plek ? '<span class="klein zacht">met open plek</span>' : '') + '</p>';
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
  // De telling is die van de kern, letterlijk; het scherm telt niet zelf.
  function tellingHtml() {
    var t = A.doc.tellingen;
    return '<div class="rij"><div class="tekst telling"><p id="telling-zin">' + h(t.zin) + '</p>' + begrip('bibliotheek') + '<details class="stil-open" data-naam="telling"' + (S.lijst.telling ? ' open' : '') + '><summary' + f('telling') + '>Meer over deze telling</summary><ul class="punten" id="telling-uitleg">' +
      t.uitleg.map(function (u) { return '<li>' + h(u) + '</li>'; }).join('') + '</ul></details></div><div class="kant"></div></div>';
  }
  function eisenHtml() {
    return tellingHtml() + A.hoofdstukken.map(function (x) {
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
  // Aftekenen en het ondertekenblok van de kern, aan het eind van het contract.
  function ondertekeningHtml() {
    var deel = A.deel.ondertekening, html = '<div class="rij"><div class="tekst"><h2>' + h(deel.titel) + '</h2>';
    if (!definitief()) {
      html += '<div class="aftekenen" id="aftekenen">';
      if (S.rol !== 'jurist') {
        html += '<p>Definitief maken doet de jurist van uw organisatie. <button type="button" class="tk" data-a="als-jurist"' + f('als-jurist') + '>Verder als jurist</button></p>';
      } else if (S.dossier.poort.mag) {
        html += '<p><button type="button" class="knop" data-a="form" data-soort="definitief"' + f('o-def') + '>Definitief maken</button></p>';
      } else {
        html += '<p><b>U kunt nog niet aftekenen:</b></p><ul class="punten" id="niet-aftekenen">' + A.blokkades.map(function (r) { return '<li>' + h(r.tekst) + '</li>'; }).join('') + '</ul>';
      }
      html += begrip('definitief') + '</div>';
    }
    return html + '<div id="ondertekenblok">' + deel.blokken.map(blokHtml).join('') + '</div></div><div class="kant"></div></div>';
  }
  function blokHtml(b) {
    if (b.soort === 'kop') return '<h3>' + h(b.tekst) + '</h3>';
    if (b.soort === 'alinea') return '<p>' + h(b.tekst) + '</p>';
    if (b.soort === 'melding') return '<p class="melding ' + h(b.ernst) + '"><b>' + h(ERNST[b.ernst] || '') + ':</b> ' + h(b.tekst) + '</p>';
    if (b.soort === 'lijst') return b.punten.length ? '<ul class="punten">' + b.punten.map(function (p) { return '<li>' + h(p) + '</li>'; }).join('') + '</ul>' : '';
    if (b.soort === 'tabel') {
      if (!b.rijen.length) return '<p class="zacht">Geen.</p>';
      return '<div class="tabelrol" tabindex="0" role="group" aria-label="Tabel, schuift opzij"><table><thead><tr>' + b.kolommen.map(function (k) { return k ? '<th scope="col">' + h(k) + '</th>' : '<td></td>'; }).join('') + '</tr></thead><tbody>' +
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
      '<div class="balk-knoppen">' + uitvoerKnoppen('s') +
      '<label for="s-vorm" class="sr">Andere bestandsvorm</label><select id="s-vorm" class="kies smal" data-c="download"' + f('s-vorm') + '><option value="">Andere vorm…</option><option value="html">Webpagina</option><option value="markdown">Markdown</option><option value="csv">Tabel (CSV)</option></select></div></div></div>';
    html += '<article class="a4" id="a4"><p><span class="stempel' + (doc.status === 'definitief' ? ' definitief' : '') + '">' + h(doc.stempel) + '</span></p><h1>' + h(doc.titel) + '</h1>' +
      '<p class="bron">Kenmerk ' + h(doc.kenmerk) + (doc.datum ? ' · ' + h(datum(doc.datum)) : '') + '</p>';
    ['samenvatting', 'open-punten', 'aanhef', 'eisen', 'ondertekening'].forEach(function (s) {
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
        '<section id="ondertekening" class="deel anker" tabindex="-1">' + ondertekeningHtml() + '</section>' +
        '<section id="afgevallen" class="deel anker" tabindex="-1">' + afgevallenHtml() + '</section>' +
        '<section id="dossier" class="deel anker" tabindex="-1">' + dossierHtml() + '</section>';
    }
    document.title = A.doc.titel + ' · ' + A.doc.stempel.toLowerCase();
    document.body.setAttribute('data-stand', S.dossier.status);
    document.body.setAttribute('data-tekening', String((+document.body.getAttribute('data-tekening') || 0) + 1));
    if (S.zeg) { uit('zeg').textContent = S.zeg; S.zeg = ''; }

    // de balk plakt bovenaan en is niet overal even hoog; schuiven houdt daar rekening mee
    var hoog = uit('balk').hidden ? 56 : uit('balk').offsetHeight;
    document.documentElement.style.setProperty('--balk-hoog', hoog + 'px');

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
    if (S.toonPaneel && uit('paneel')) uit('paneel').scrollIntoView({ block: 'nearest' });
    S.toonPaneel = false;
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
      if (!zelfde && p.soort === 'niveau') S.toonPaneel = true;      // de kantlijn schuift zelf; zet de berekening in beeld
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
      if (isForm(d.soort, d.id || null) && d.soort !== 'plek' && d.soort !== 'definitief') { S.form = null; return; }
      S.form = { soort: d.soort, id: d.id || null, v: {}, fout: '' };
      if (d.soort === 'plek') S.form.v.oordeel = d.oordeel;
      if (d.soort === 'definitief') { S.form.v.naam = S.namen[S.rol]; S.lijst.redenen = false; }
      if (d.soort === 'weghalen' || d.soort === 'toevoegen') S.form.v.redenSoort = 'tenderspecifiek';
      if (d.soort === 'weghalen' && S.paneel && S.paneel.eis === d.id) S.paneel = null;
      if (d.soort === 'voorwaarde') S.form.v.antwoord = 'weet-ik-niet';
      S.focus = d.soort === 'toevoegen' ? '#f-titel' : d.soort === 'definitief' ? '#f-naam' : d.soort === 'plek' && d.oordeel !== 'afgewezen' ? '#f-waarde' :
        d.soort === 'voorwaarde' ? '[data-f="f-antwoord-weet-ik-niet"]' : '#f-reden';
    },
    'form-weg': function () { S.form = null; },
    'neem-over': function () {
      var v = voorstelVan(uit('inv-naam').value, uit('inv-oms').value), deel = { naam: uit('inv-naam').value, omschrijving: uit('inv-oms').value, gegevens: {} };
      if (v.soort) deel.tendersoort = v.soort.id;
      v.gegevens.forEach(function (id) { deel.gegevens[id] = v.antwoorden[id]; });
      wijzigInvoer(deel, 'soort');
    },
    'rest-nee': function () {
      var deel = { gegevens: {} };
      N.gegevenssoorten.forEach(function (g) { if (S.dossier.invoer.gegevens[g.id] == null) deel.gegevens[g.id] = 'nee'; });
      wijzigInvoer(deel, null);
    },
    voorbeeld: function (t) { begin(N.voorbeelden.filter(function (v) { return v.id === t.dataset.id; })[0].invoer); },
    nieuw: function () { begin({}); S.naar = 'kop'; S.focus = '#inv-naam'; },
    'extra-weg': function (t) {
      wijzigInvoer({ extraTendersoorten: S.dossier.invoer.extraTendersoorten.filter(function (x) { return x !== t.dataset.id; }) }, 'soort');
    },
    'voorbeeld-kantoor': function () {
      Opslag.zetVoorbeeldKantoor();
      S.fout = probeer(function () { zet(verwerk(S.dossier)); });
      S.focus = '#kantoor';
    },
    'als-jurist': function () { S.rol = 'jurist'; S.form = null; bewaarVoorkeur(); S.focus = '#ondertekening'; },
    word: function () { download('docx'); },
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
    stuur: function () {
      S.fout = probeer(function () {
        var r = Kern.stuurNaarKantoor(Opslag.leesKantoor(), { dossier: S.dossier, door: door() });
        Opslag.schrijfKantoor(r.kantoor);
        zet(r.dossier);
      });
      S.focus = '#kantoor';
    },
    sjabloon: function () {
      S.sjabloon = !S.sjabloon; S.anker = null;
      if (S.sjabloon) { S.terug = window.scrollY; S.focus = '[data-f="s-terug"]'; } else S.focus = '[data-f="b-sjabloon"]';
      S.schuif = S.sjabloon ? 0 : (S.terug || 0);
    },
    druk: function () { window.print(); },
  };

  // Het bestand van de kern, als download. Word is bytes, de andere vormen zijn tekst.
  function download(vorm) {
    var b = Kern.exporteer(Kern.maakDocument(S.dossier), vorm);
    var blob = new Blob([b.inhoud], { type: typeof b.inhoud === 'string' ? b.mime + ';charset=utf-8' : b.mime }), a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = b.naam; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    uit('zeg').textContent = 'Gedownload: ' + b.naam;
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
    antwoord: function (v, fm) {
      var r = Kern.stuurNaarKantoor(Opslag.leesKantoor(), { dossier: S.dossier, door: door(), antwoorden: [{ zaakId: fm.id, antwoord: v.reden || '' }] });
      Opslag.schrijfKantoor(r.kantoor);
      zet(r.dossier);
    },
    definitief: function (v) {
      var wie = door();
      wie.wie = String(v.naam || '').trim();          // aftekenen kan alleen met een naam; de kern weigert een lege
      if (String(v.functie || '').trim()) wie.functie = v.functie.trim();
      zet(Kern.maakDefinitief(verwerk(S.dossier), wie));
      S.namen[S.rol] = wie.wie; bewaarVoorkeur(); S.paneel = null;
    },
  };

  var WIJZIG = {
    rol: function (t) { S.rol = t.value; S.form = null; bewaarVoorkeur(); },
    'ga-naar': function (t) { if (t.value) { S.naar = t.value; S.focus = '#' + t.value; } },
    download: function (t) { if (t.value) download(t.value); },
    eerder: function (t) {
      var d = t.value ? Opslag.leesDossier(t.value) : null;
      if (!d) return;
      leegScherm(); S.dossier = d; S.opgeslagen = true; Opslag.zetHuidig(d.id);
      var na = verwerk(d);
      if (Kern.bewaar(na) !== Kern.bewaar(d)) zet(na);
      S.naar = 'kop'; S.focus = '#kop';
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
    if (t.dataset.a !== 'word' && t.dataset.a !== 'druk') teken();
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
  try { var vk = JSON.parse(lees(VOORKEUR) || 'null'); if (vk && ROL[vk.rol]) { S.rol = vk.rol; S.namen = Object.assign(S.namen, vk.namen || {}); S.weergave = vk.weergave || null; } } catch (e) { /* geen voorkeur */ }
  try {
    var id = Opslag.huidig(), bewaard = id ? Opslag.leesDossier(id) : null;
    if (bewaard) {
      S.dossier = bewaard; S.opgeslagen = true;
      var bijgewerkt = verwerk(bewaard);
      if (Kern.bewaar(bijgewerkt) !== Kern.bewaar(bewaard)) zet(bijgewerkt);
    }
  } catch (e) {
    if (!e || !e.code) throw e;
    S.dossier = null; S.opgeslagen = false; S.fout = 'Het bewaarde dossier kon niet worden gelezen. U begint met een leeg dossier.';
  }
  if (!S.dossier) S.dossier = nieuwDossier({});         // pas bewaard na de eerste verandering
  Opslag.bijWijziging(bijgewerktElders);
  S.zeg = '';
  teken();
  document.body.setAttribute('data-klaar', 'ja');
})();
