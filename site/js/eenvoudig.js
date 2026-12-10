// De site voor de ambtenaar: vier stappen en een rapport dat hij uitgeprint in handen krijgt.
// De ambtenaar zegt alleen waar de tender voor is. De rest leidt de site af met vaste rekenregels:
// soort inkoop (CS.herkenning), gegevens (trefwoorden), niveau (CS.matrix, K x D, minimaal 2),
// eisen (CS.selectie), verantwoording per wet (CS.register), landingszones en open-source-toets (CS.bijlagen).
// Geen taalmodel beslist. Elke afwijking heeft een reden en gaat naar het Kantoor.
// Scherm, afdruk en Word gebruiken dezelfde lijst eisen (eisenlijst()), dus dezelfde aantallen.
// Concept, opgesteld met hulp van AI; niet getoetst door een jurist; geen juridisch advies.
(function (root) {
  var CS = root.CS = root.CS || {};
  var SLEUTEL = 'cs-ambtenaar-1';

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function lijst(x) { return Array.isArray(x) ? x : []; }
  function zonder(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }

  // ---------------------------------------------------------------- toestand
  function nieuw() {
    return { stap: 1, orgSoort: '', org: '', naam: '', richtlijnen: '', bestand: '', tender: '', tenderHand: false,
      gegevens: {}, gegevensHand: false, niveauOk: false, afwijking: null, weg: {}, toe: [], aftekenaar: '', functie: '' };
  }
  var S = nieuw();
  function bewaar() { try { root.localStorage.setItem(SLEUTEL, JSON.stringify(S)); } catch (e) { /* privé-venster */ } }
  function laad() {
    try {
      var r = JSON.parse(root.localStorage.getItem(SLEUTEL) || 'null');
      if (r && typeof r === 'object') { var b = nieuw(); Object.keys(b).forEach(function (k) { if (k in r) b[k] = r[k]; }); S = b; }
    } catch (e) { S = nieuw(); }
  }

  // ---------------------------------------------------------------- organisaties
  var ORG_GROEP = {};   // weergavenaam -> groep-id
  function orgNamen() {
    var uit = [];
    lijst((CS.organisaties || {}).groepen).forEach(function (g) {
      var achter = { gemeente: 'gemeente', provincie: 'provincie', openbaarlichaam: 'openbaar lichaam' }[g.id];
      lijst(g.namen).forEach(function (n) {
        var naam = achter ? n + ' (' + achter + ')' : n;
        ORG_GROEP[naam] = g.id; uit.push(naam);
      });
    });
    return uit;
  }
  function orgGroep() {
    if (!Object.keys(ORG_GROEP).length) orgNamen();
    if (ORG_GROEP[S.org]) return ORG_GROEP[S.org];
    var m = / \((gemeente|provincie|openbaar lichaam)\)$/.exec(S.org || '');
    return m ? { gemeente: 'gemeente', provincie: 'provincie', 'openbaar lichaam': 'openbaarlichaam' }[m[1]] : '';
  }
  function orgKort() { return String(S.org || '').replace(/ \((gemeente|provincie|openbaar lichaam)\)$/, '').replace(/ \('[^)]*\)/, ''); }
  function opdrachtgever() {
    var g = orgGroep(), k = orgKort();
    if (g === 'gemeente') return 'Gemeente ' + k;
    if (g === 'provincie') return 'Provincie ' + k;
    return k || 'de opdrachtgever';
  }

  // ---------------------------------------------------------------- tendersoort en gegevens
  function soorten() { return lijst(CS.tendersoorten); }
  function soort(id) { for (var i = 0; i < soorten().length; i++) if (soorten()[i].id === id) return soorten()[i]; return null; }
  function herkendeTender() {
    try { var t = CS.herkenning.tender(S.richtlijnen + ' ' + S.naam); return t ? t.id : ''; } catch (e) { return ''; }
  }
  function tender() { return S.tenderHand ? S.tender : (herkendeTender() || S.tender); }

  var GEGEVENS = [
    { id: 'openbaar', label: 'Alleen openbare gegevens', voorbeeld: 'open data, kaarten, gepubliceerde besluiten',
      woorden: /\b(open data|openbare (gegevens|stukken|informatie)|gepubliceerd|kaartlagen?)\b/ },
    { id: 'persoonsgegevens', label: 'Gegevens over mensen', voorbeeld: 'namen, adressen, e-mail, dossiers van inwoners of medewerkers',
      woorden: /\b(inwoners?|burgers?|klanten?|client(en)?|leerlingen?|medewerkers?|personeel|persoonsgegevens|naam|namen|adres(sen)?|e-?mail|dossiers?|aanvragers?)\b/ },
    { id: 'identificatienummer', label: 'BSN of een ander persoonsnummer', voorbeeld: 'burgerservicenummer, BRP, DigiD',
      woorden: /\b(bsn|burgerservicenummer|brp|basisregistratie personen|digid|persoonsnummer|v-nummer)\b/ },
    { id: 'bijzonder', label: 'Gevoelige gegevens over mensen', voorbeeld: 'gezondheid, jeugdzorg, schulden, strafrecht, geloof',
      woorden: /\b(gezondheid|medisch\w*|zorg\w*|jeugd\w*|ggd|patient\w*|strafrecht\w*|strafbla\w*|politie|justitie\w*|schuld\w*|religie|geloof|etnisch\w*|biometri\w*|vingerafdruk\w*|wmo)\b/ },
    { id: 'levensgevaar', label: 'Gegevens waardoor iemand in gevaar kan komen', voorbeeld: 'afgeschermde adressen, getuigen, meldingen van huiselijk geweld',
      woorden: /\b(afgeschermd\w*|geheim adres|getuigen\w*|veilig thuis|huiselijk geweld|kindermishandeling|bedreigd\w*)\b/ },
    { id: 'staatsgeheim', label: 'Staatsgeheim of gerubriceerd', voorbeeld: 'stukken met een rubricering',
      woorden: /\b(staatsgeheim\w*|gerubriceerd\w*|rubricering|stg geheim|zeer geheim)\b/ }
  ];
  function herkendeGegevens() {
    var t = zonder(S.richtlijnen + ' ' + S.naam), uit = {};
    GEGEVENS.forEach(function (g) { if (g.woorden.test(t)) uit[g.id] = true; });
    if (uit.bijzonder || uit.identificatienummer || uit.levensgevaar) uit.persoonsgegevens = true;
    if (uit.persoonsgegevens || uit.staatsgeheim) delete uit.openbaar;
    return uit;
  }
  function gegevens() { return S.gegevensHand ? S.gegevens : herkendeGegevens(); }
  function gegevensIds() { var g = gegevens(); return GEGEVENS.map(function (x) { return x.id; }).filter(function (k) { return g[k]; }); }

  // ---------------------------------------------------------------- niveau
  function voorstel() {
    if (!tender() || !CS.matrix) return null;
    try { return CS.matrix.voorstel({ tender: tender(), datasoorten: gegevensIds(), organisatieGroep: orgGroep() }); } catch (e) { return null; }
  }
  // Het niveau waarmee de eisen worden gekozen. Een verlaging geldt pas als het Kantoor haar goedkeurt; tot dan het voorstel.
  function niveau() {
    var v = voorstel(); if (!v) return null;
    var a = S.afwijking;
    if (a && a.naar > v.eis) return { eis: a.naar, streef: Math.max(a.naar, v.streef) };
    return { eis: v.eis, streef: v.streef };
  }

  // De uitleg zonder de zin over het streefniveau: die staat al in de kop.
  function uitleg(v) { return lijst(v && v.uitleg).filter(function (u) { return !/^Wij vragen niveau/.test(u); }); }

  var BETEKENIS = {
    2: 'De gegevens en het beheer vallen onder Europees recht. Een partij van buiten Europa kan de dienst niet volledig beheersen.',
    3: 'Gegevens, sleutels en beheer zijn in Europese handen. Een buitenlandse overheid kan de leverancier niet dwingen om erbij te komen of de dienst uit te zetten.',
    4: 'De dienst staat volledig onder Europese zeggenschap, ook de techniek en de keten van leveranciers.'
  };

  // ---------------------------------------------------------------- eisen
  var EIS = null;
  function eisVan(id) {
    if (!EIS) { EIS = {}; lijst((CS.selectieregels || {}).eisen).forEach(function (e) { EIS[e.id] = e; }); }
    return EIS[id] || null;
  }
  function eersteZin(t) { t = String(t || ''); var m = /^(.{20,220}?[.!?])(\s|$)/.exec(t); return m ? m[1] : t.slice(0, 220); }
  function vul(t) { return String(t || '').replace(/\{\{\s*opdrachtgever\s*\}\}/g, opdrachtgever()); }

  // Open vragen bij een wettelijke voorwaarde die alleen de organisatie zelf kan beantwoorden (open_vraag uit de selectie).
  var VRAAG = {
    nis2: 'Valt uw organisatie onder de Cyberbeveiligingswet (NIS2)? Dan is deze eis wettelijk verplicht.',
    aanbesteder: 'Moet uw organisatie open standaarden voorschrijven (pas toe of leg uit)? Dan is deze eis verplicht.',
    'digitale-dienst': 'Gebruiken inwoners deze dienst zelf, als website of app? Dan geldt de plicht tot digitale toegankelijkheid.',
    verwerker: 'Verwerkt de leverancier persoonsgegevens in uw opdracht? Dan is een verwerkersovereenkomst verplicht.',
    persoonsgegevens: 'Komen er persoonsgegevens in de dienst? Dan gelden de regels van de AVG.'
  };

  // Eén lijst voor scherm, afdruk en Word: gekozen eisen (min weggehaald) plus toegevoegde eisen.
  function eisenlijst() {
    var n = niveau(); if (!n) return { eisen: [], weg: [], toe: [] };
    var r;
    try {
      var ds = gegevensIds().filter(function (d) { return lijst(((CS.selectieregels || {}).selectie || {}).datasoorten).indexOf(d) >= 0; });
      r = CS.selectie.selecteer({ niveau: n.eis, tender: [tender()], datasoorten: ds });
    } catch (e) { r = { gekozen: [] }; }
    var eisen = [], weg = [];
    lijst(r.gekozen).forEach(function (g) {
      var e = eisVan(g.id) || {};
      var rij = { id: g.id, titel: g.titel, hoofdstuk: e.hoofdstuk || 'Overig', reden: g.reden || e.reden || '',
        wettelijk: !!g.wettelijk_altijd, kern: !!g.kern, openVraag: g.open_vraag || null, tekst: lijst(e.tekst), bron: g.bron || e.bron || '' };
      // Een kern-eis (soevereiniteit) gaat pas weg als het Kantoor akkoord geeft; tot dan blijft hij in het contract.
      if (S.weg[g.id] && !rij.wettelijk) { rij.afwijking = S.weg[g.id]; weg.push(rij); if (rij.kern) { rij.wachtKantoor = true; eisen.push(rij); } } else eisen.push(rij);
    });
    var toe = lijst(S.toe).map(function (x, i) {
      return { id: 'eigen-' + (i + 1), titel: x.titel, hoofdstuk: 'Toegevoegd door u', reden: x.reden, tekst: [x.tekst], toegevoegd: true, afwijking: x };
    });
    var vragen = eisen.filter(function (e) { return e.openVraag; }).map(function (e) { return { titel: e.titel, vraag: VRAAG[e.openVraag] || 'Geldt de wettelijke voorwaarde "' + e.openVraag + '" voor uw organisatie?' }; });
    var afvallers = lijst(r.afvallers).filter(function (a) { return a.zichtbaar; });
    return { eisen: eisen.concat(toe), weg: weg, toe: toe, vragen: vragen, afvallers: afvallers };
  }
  function hoofdstukken(eisen) {
    var volg = [], per = {};
    eisen.forEach(function (e) { if (!per[e.hoofdstuk]) { per[e.hoofdstuk] = []; volg.push(e.hoofdstuk); } per[e.hoofdstuk].push(e); });
    return volg.map(function (h) { return { naam: h, eisen: per[h] }; });
  }

  // Richtlijnen die tegen de beschermingseisen ingaan. Vaste trefwoorden; de beschermingseis gaat altijd voor (workflow stap 6).
  var BOTSING = [
    { woorden: /\b(microsoft|azure|office ?365|m365|amazon|aws|google|oracle|salesforce)\b/, tekst: function (m) { return 'Uw richtlijnen noemen "' + m + '". U mag geen merk voorschrijven. Een product van dit bedrijf mag alleen meedoen als het aan alle eisen hieronder voldoet.'; } },
    { woorden: /\b(verenigde staten|amerika\w*|vs-\w+|buiten de eu|buiten europa|wereldwijd\w*|china|chinees\w*)\b/, tekst: function (m) { return 'Uw richtlijnen noemen "' + m + '". De eisen van uw beschermingsniveau gaan voor: gegevens en beheer blijven onder Europese regels.'; } },
    { woorden: /\b(laagste prijs|goedkoopste|zo goedkoop mogelijk)\b/, tekst: function (m) { return 'Uw richtlijnen noemen "' + m + '". Prijs weegt mee, maar de beschermingseisen blijven gelden; een goedkopere aanbieder die ze niet haalt, valt af.'; } },
    { woorden: /\b(geen exit|zonder exit|levenslang|onbeperkte looptijd)\b/, tekst: function (m) { return 'Uw richtlijnen noemen "' + m + '". De eisen over exit gaan voor: u moet altijd kunnen overstappen.'; } }
  ];
  function botsingen() {
    var t = zonder(S.richtlijnen), orig = String(S.richtlijnen || ''), uit = [];
    BOTSING.forEach(function (b) {
      var m = b.woorden.exec(t); if (!m) return;
      // Het woord zoals de ambtenaar het schreef (zelfde lengte; accenten komen in deze woorden niet voor).
      var eigen = orig.substr(m.index, m[0].length);
      uit.push(b.tekst(zonder(eigen) === m[0] ? eigen : m[0]));
    });
    return uit;
  }

  // Wat bij het Kantoor ligt: elke verlaging, weggehaalde of toegevoegde eis.
  function bijKantoor() {
    var uit = [], v = voorstel(), l = eisenlijst();
    if (S.afwijking && v && S.afwijking.naar < v.eis) uit.push({ wat: 'Niveau ' + v.eis + ' verlagen naar ' + S.afwijking.naar, reden: S.afwijking.reden, soort: S.afwijking.soort });
    l.weg.forEach(function (e) { uit.push({ wat: 'Eis weghalen: ' + e.titel, reden: e.afwijking.reden, soort: e.afwijking.soort }); });
    l.toe.forEach(function (e) { uit.push({ wat: 'Eis toevoegen: ' + e.titel, reden: e.afwijking.reden, soort: e.afwijking.soort }); });
    return uit;
  }
  var SOORT_REDEN = { tender: 'Alleen voor deze tender', systeem: 'Het systeem klopt hier niet' };


  // ---------------------------------------------------------------- keuzelijsten (eerst soort organisatie, dan zoeken in de lijst)
  var ORG_SOORTEN = [['gemeente', 'Gemeente', 'gemeente'], ['provincie', 'Provincie', 'provincie'], ['waterschap', 'Waterschap', 'waterschap'],
    ['ministerie', 'Ministerie', 'ministerie'], ['uitvoering', 'Uitvoeringsorganisatie', 'organisatie'], ['samenwerking', 'Veiligheidsregio', 'veiligheidsregio'],
    ['hogecolleges', 'Hoog College of adviesorgaan', 'organisatie'], ['openbaarlichaam', 'Caribisch Nederland', 'openbaar lichaam']];
  function orgSoort() { if (!S.orgSoort && S.org) { orgNamen(); S.orgSoort = ORG_GROEP[S.org] || ''; } return S.orgSoort; }
  function zichtbareNaam(n) { return String(n || '').replace(/ \((gemeente|provincie|openbaar lichaam)\)$/, ''); }
  function orgKeuze() {
    var gs = orgSoort(), rij = ORG_SOORTEN.filter(function (x) { return x[0] === gs; })[0];
    return '<fieldset class="e-orgsoort"><legend class="e-label-veld">Ik werk voor een</legend><div class="e-tegels">' +
      ORG_SOORTEN.map(function (x) { return '<button type="button" class="e-tegel" data-actie="orgsoort" data-id="' + x[0] + '" aria-pressed="' + (x[0] === gs) + '">' + esc(x[1]) + '</button>'; }).join('') +
      '</div></fieldset>' +
      (rij ? '<label class="e-label-veld" for="e-org">Welke ' + esc(rij[2]) + '?</label>' + combo('e-org', zichtbareNaam(S.org) || S._orgTekst || '', 'Typ de naam, bijvoorbeeld de eerste letters', 'Toon de lijst') : '');
  }
  function combo(id, waarde, placeholder, knopTekst) {
    return '<div class="e-combo"><input id="' + id + '" class="e-veld e-combo__veld" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="' + id + '-lijst" autocomplete="off" value="' + esc(waarde) + '" placeholder="' + esc(placeholder) + '">' +
      '<button type="button" class="e-combo__knop" tabindex="-1" data-combo="' + id + '" aria-label="' + esc(knopTekst) + '"></button>' +
      '<ul class="e-combo__lijst" role="listbox" id="' + id + '-lijst" hidden></ul></div>';
  }
  function comboOpties(id) {
    if (id === 'e-org') { orgNamen(); var gs = orgSoort(); return Object.keys(ORG_GROEP).filter(function (n) { return ORG_GROEP[n] === gs; }).map(function (n) { return { waarde: n, label: zichtbareNaam(n) }; }); }
    return soorten().map(function (x) { return { waarde: x.id, label: x.label, extra: x.groep }; });
  }
  function plat(t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function toonLijst(id, alles) {
    var inv = document.getElementById(id), ul = document.getElementById(id + '-lijst'); if (!inv || !ul) return;
    var q = alles ? '' : plat(inv.value).trim(), op = comboOpties(id);
    var tref = op.filter(function (o) { return !q || plat(o.label).indexOf(q) >= 0 || plat(o.extra).indexOf(q) >= 0; });
    tref.sort(function (a, b) { return (plat(b.label).indexOf(q) === 0) - (plat(a.label).indexOf(q) === 0); });
    var max = 80;
    ul.innerHTML = tref.slice(0, max).map(function (o, i) { return '<li role="option" id="' + id + '-o' + i + '" data-waarde="' + esc(o.waarde) + '" aria-selected="false">' + esc(o.label) + (o.extra ? ' <small>' + esc(o.extra) + '</small>' : '') + '</li>'; }).join('') +
      (tref.length > max ? '<li class="e-combo__meer" aria-disabled="true">Nog ' + (tref.length - max) + ' meer. Typ verder om te zoeken.</li>' : '') +
      (!tref.length ? '<li class="e-combo__meer" aria-disabled="true">Niets gevonden' + (id === 'e-naam' ? '. U kunt de naam gewoon zelf typen.' : '.') + '</li>' : '');
    ul.hidden = false; inv.setAttribute('aria-expanded', 'true'); comboActief = { id: id, i: -1 };
  }
  var comboActief = null;
  function sluitLijsten() { document.querySelectorAll('.e-combo__lijst').forEach(function (u) { u.hidden = true; }); document.querySelectorAll('.e-combo__veld').forEach(function (i) { i.setAttribute('aria-expanded', 'false'); i.removeAttribute('aria-activedescendant'); }); comboActief = null; }
  function kies(id, waarde) {
    var o = comboOpties(id).filter(function (x) { return x.waarde === waarde; })[0]; if (!o) return;
    var inv = document.getElementById(id);
    if (id === 'e-org') { S.org = o.waarde; S._orgTekst = ''; inv.value = o.label; }
    else { S.tender = o.waarde; S.tenderHand = true; S.naam = o.label; inv.value = S.naam; }
    sluitLijsten(); tekenHerkend();
  }
  function comboToets(ev) {
    var inv = ev.target; if (!inv.classList || !inv.classList.contains('e-combo__veld')) return;
    var ul = document.getElementById(inv.id + '-lijst'), items = ul ? ul.querySelectorAll('li[role="option"]') : [];
    if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
      ev.preventDefault(); if (ul.hidden) toonLijst(inv.id); items = ul.querySelectorAll('li[role="option"]'); if (!items.length) return;
      var i = comboActief && comboActief.id === inv.id ? comboActief.i : -1;
      i = ev.key === 'ArrowDown' ? Math.min(items.length - 1, i + 1) : Math.max(0, i - 1);
      items.forEach(function (li, k) { li.setAttribute('aria-selected', String(k === i)); });
      items[i].scrollIntoView({ block: 'nearest' }); inv.setAttribute('aria-activedescendant', items[i].id); comboActief = { id: inv.id, i: i };
    } else if (ev.key === 'Enter' && ul && !ul.hidden) {
      var j = comboActief && comboActief.id === inv.id ? comboActief.i : -1;
      if (j < 0 && items.length === 1) j = 0;
      if (j >= 0) { ev.preventDefault(); kies(inv.id, items[j].getAttribute('data-waarde')); }
    } else if (ev.key === 'Escape') sluitLijsten();
  }

  // ---------------------------------------------------------------- schermen
  var STAPPEN = ['Uw tender', 'Beschermingsniveau', 'Eisen', 'Afronden'];
  function voortgang() {
    if (S.stap > 4) return '';
    return '<ol class="e-stappen">' + STAPPEN.map(function (n, i) {
      var c = i + 1 === S.stap ? ' class="nu" aria-current="step"' : (i + 1 < S.stap ? ' class="klaar"' : '');
      return '<li' + c + '><span>' + (i + 1) + '</span> ' + n + '</li>';
    }).join('') + '</ol>';
  }
  function knoppen(volgende, tekst, uit) {
    return '<div class="e-knoppen">' + (S.stap > 1 ? '<button type="button" class="e-knop e-knop--terug" data-actie="terug">Vorige</button>' : '<span></span>') +
      (volgende ? '<button type="button" class="e-knop" data-actie="verder"' + (uit ? ' disabled' : '') + '>' + tekst + '</button>' : '') + '</div>';
  }

  function scherm1() {
    var t = soort(tender()), g = gegevens();
    var soortKeuze = '<select id="e-tender" class="e-veld"><option value="">Kies de soort inkoop</option>' +
      (function () {
        var groepen = {}, volg = [];
        soorten().forEach(function (s) { if (!groepen[s.groep]) { groepen[s.groep] = []; volg.push(s.groep); } groepen[s.groep].push(s); });
        return volg.map(function (gr) {
          return '<optgroup label="' + esc(gr) + '">' + groepen[gr].map(function (s) {
            return '<option value="' + esc(s.id) + '"' + (s.id === tender() ? ' selected' : '') + '>' + esc(s.label) + '</option>';
          }).join('') + '</optgroup>';
        }).join('');
      })() + '</select>';
    var vinkjes = GEGEVENS.map(function (x) {
      return '<label class="e-vink"><input type="checkbox" data-gegeven="' + x.id + '"' + (g[x.id] ? ' checked' : '') + '><span><strong>' + esc(x.label) + '</strong><br><small>' + esc(x.voorbeeld) + '</small></span></label>';
    }).join('');
    var gekozen = GEGEVENS.filter(function (x) { return g[x.id]; }).map(function (x) { return '<span class="e-label">' + esc(x.label) + '</span>'; }).join(' ') || '<span class="e-zacht">nog niets herkend</span>';
    var herkend = !S.richtlijnen.trim() && !S.tenderHand ? '' :
      '<div class="e-herkend" aria-live="polite"><h2>Dit hebben wij uit uw tekst gehaald</h2>' +
      '<dl><dt>Soort inkoop</dt><dd>' + (t ? '<strong>' + esc(t.label) + '</strong>' : '<span class="e-zacht">niet herkend, kies hieronder</span>') + '</dd>' +
      '<dt>Gegevens</dt><dd>' + gekozen + '</dd></dl>' +
      '<details' + (!t ? ' open' : '') + '><summary>Klopt dit niet? Pas het aan</summary>' +
      '<label class="e-label-veld" for="e-tender">Soort inkoop</label>' + soortKeuze +
      '<fieldset class="e-vinkjes"><legend>Welke gegevens komen in de dienst?</legend>' + vinkjes + '</fieldset></details></div>';
    return '<h1>Waar is uw tender voor?</h1>' +
      '<p class="e-intro">Vertel in uw eigen woorden wat u wilt inkopen. Plak de tekst uit uw stukken of kies een Word- of PDF-bestand. De site zoekt het beschermingsniveau en de eisen erbij.</p>' +
      orgKeuze() +
      '<label class="e-label-veld" for="e-naam">Naam van de inkoop</label>' +
      combo('e-naam', S.naam, 'Typ zelf een naam of kies een soort inkoop', 'Toon soorten inkoop') +
      '<label class="e-label-veld" for="e-tekst">Richtlijnen voor deze tender</label>' +
      '<div class="e-sleep" id="e-sleep"><textarea id="e-tekst" class="e-veld e-tekst" rows="8" placeholder="Bijvoorbeeld: Wij zoeken een zaaksysteem voor vergunningen en meldingen van inwoners. Medewerkers werken er dagelijks mee...">' + esc(S.richtlijnen) + '</textarea>' +
      '<p class="e-bestand"><label class="e-knop e-knop--licht" for="e-file">Word- of PDF-bestand kiezen</label><input type="file" id="e-file" accept=".docx,.pdf,.txt" hidden> ' +
      (S.bestand ? '<span>Gelezen: ' + esc(S.bestand) + '</span>' : '<span class="e-zacht">of sleep het bestand op het tekstvak</span>') + '</p></div>' +
      '<p class="e-voorbeeld"><button type="button" class="e-link" data-actie="voorbeeld">Vul een voorbeeld in</button></p>' +
      '<div id="e-herkend-vak">' + herkend + '</div>' +
      knoppen(true, 'Volgende', !(S.org && tender()));
  }

  function scherm2() {
    var v = voorstel();
    if (!v) return '<h1>Beschermingsniveau</h1><p>Kies eerst de soort inkoop.</p>' + knoppen(false);
    var n = niveau(), a = S.afwijking;
    var tabel = CS.matrix.tabel();
    var matrix = '<table class="e-matrix"><caption>Hoe lang kunt u zonder (rij) en wat kan iemand met de gegevens (kolom)</caption><tr><th></th>' +
      tabel.kolommen.map(function (k) { return '<th>' + esc(k.label) + '</th>'; }).join('') + '</tr>' +
      tabel.rijen.map(function (r) {
        return '<tr><th>' + esc(r.label) + '</th>' + r.cellen.map(function (c) {
          var hier = r.k === v.K && c.d === v.D;
          return '<td' + (hier ? ' class="hier"' : '') + '>' + c.eis + (c.streef > c.eis ? ' (' + c.streef + ')' : '') + '</td>';
        }).join('') + '</tr>';
      }).join('') + '</table>';
    var afwijkForm = '<div class="e-afwijk" id="e-afwijk"' + (S._afwijkOpen ? '' : ' hidden') + '>' +
      '<h2>Welk niveau past volgens u?</h2><div class="e-radio-rij">' + [2, 3, 4].filter(function (x) { return x !== v.eis; }).map(function (x) {
        return '<label class="e-radio"><input type="radio" name="e-naar" value="' + x + '"' + (a && a.naar === x ? ' checked' : '') + '> Niveau ' + x + '</label>';
      }).join('') + '</div>' +
      '<p class="e-zacht">Lager dan niveau 2 kan niet. Een lager niveau dan ons voorstel gaat naar het Kantoor; tot het Kantoor beslist, gelden de eisen van niveau ' + v.eis + '.</p>' +
      redenVelden('n', a) +
      '<button type="button" class="e-knop" data-actie="afwijking-opslaan">Opslaan</button> <button type="button" class="e-link" data-actie="afwijking-weg">Annuleren</button></div>';
    var status = a ? '<p class="e-melding">' + (a.naar < v.eis ? 'U vraagt niveau ' + a.naar + '. Dit ligt bij het Kantoor. Tot het Kantoor beslist, gelden de eisen van niveau ' + v.eis + '.' :
      'U kiest niveau ' + a.naar + ', hoger dan ons voorstel.') + ' <button type="button" class="e-link" data-actie="afwijking-weg">Terug naar ons voorstel</button></p>' : '';
    return '<h1>Uw beschermingsniveau</h1>' +
      '<div class="e-niveau"><div class="e-niveau__getal"><small>SEAL</small>' + n.eis + '</div><div>' +
      '<p class="e-niveau__kop">Wij stellen niveau ' + v.eis + ' voor' + (v.streef > v.eis ? ', met extra punten voor wie niveau ' + v.streef + ' haalt' : '') + '.</p>' +
      '<p>' + esc(BETEKENIS[n.eis]) + '</p></div></div>' +
      (v.twijfel ? '<p class="e-melding e-melding--let">Niet alles is bekend. Wij rekenen daarom voorlopig met het hoogste niveau. Laat dit uitzoeken; tot dan blijft het rapport een concept.</p>' : '') +
      '<h2>Waarom</h2><ul class="e-waarom">' + uitleg(v).map(function (u) { return '<li>' + esc(u) + '</li>'; }).join('') + '</ul>' +
      status +
      (S._afwijkOpen || a ? '' : '<p><button type="button" class="e-link" data-actie="afwijking-open">Klopt dit niet voor uw tender?</button></p>') + afwijkForm +
      '<details class="e-details"><summary>Hoe is dit berekend?</summary><p>Twee vaste vragen bepalen het niveau: hoe lang kan uw organisatie zonder deze dienst, en wat kan iemand met de gegevens als ze op straat liggen. Het Kantoor stelt de antwoorden per soort inkoop en per soort gegevens vast. Het hoogste telt; niveau 2 is altijd de ondergrens.</p>' + matrix +
      '<ul class="e-zacht">' + lijst(v.redenen).map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') + '</ul></details>' +
      knoppen(true, 'Klopt, ga verder');
  }

  function redenVelden(p, a) {
    return '<label class="e-label-veld" for="e-reden-' + p + '">Waarom?</label><textarea id="e-reden-' + p + '" class="e-veld" rows="2">' + esc(a && a.reden || '') + '</textarea>' +
      '<div class="e-radio-rij">' + Object.keys(SOORT_REDEN).map(function (k) {
        return '<label class="e-radio"><input type="radio" name="e-soort-' + p + '" value="' + k + '"' + ((a && a.soort || 'tender') === k ? ' checked' : '') + '> ' + SOORT_REDEN[k] + '</label>';
      }).join('') + '</div>';
  }

  function scherm3() {
    var l = eisenlijst(), b = botsingen();
    var groepen = hoofdstukken(l.eisen.concat(l.weg.filter(function (e) { return !e.wachtKantoor; }))).map(function (h) {
      var actief = h.eisen.filter(function (e) { return !e.afwijking || e.toegevoegd || e.wachtKantoor; }).length;
      return '<details class="e-groep" data-h="' + esc(h.naam) + '"' + (S._open && S._open[h.naam] ? ' open' : '') + '><summary><span>' + esc(h.naam) + '</span><span class="e-aantal">' + actief + '</span></summary><ul class="e-eisen">' +
        h.eisen.map(function (e) {
          var isWeg = !!S.weg[e.id] && !e.toegevoegd && !e.wettelijk;
          var knop = e.toegevoegd ? '<button type="button" class="e-link" data-actie="toe-weg" data-i="' + (Number(e.id.split('-')[1]) - 1) + '">Verwijderen</button>' :
            e.wettelijk ? '<span class="e-zacht">Wettelijk verplicht</span>' :
            isWeg ? '<button type="button" class="e-link" data-actie="terug-eis" data-id="' + esc(e.id) + '">Terugzetten</button>' :
            '<button type="button" class="e-link" data-actie="weg-open" data-id="' + esc(e.id) + '">Weghalen</button>';
          var form = S._wegOpen === e.id ? '<div class="e-afwijk">' + redenVelden('e', null) +
            '<button type="button" class="e-knop" data-actie="weg-opslaan" data-id="' + esc(e.id) + '">Weghalen</button> <button type="button" class="e-link" data-actie="weg-annuleer">Annuleren</button></div>' : '';
          return '<li class="' + (isWeg ? (e.kern ? 'wacht' : 'weg') : '') + (e.toegevoegd ? ' toe' : '') + '"><div class="e-eis"><div><strong>' + esc(e.titel) + '</strong>' +
            '<p>' + esc(isWeg ? (e.kern ? 'Blijft staan tot het Kantoor akkoord geeft. Uw reden: ' : 'Weggehaald: ') + S.weg[e.id].reden + (e.kern ? '' : ' (ligt bij het Kantoor)') : (e.toegevoegd ? 'Toegevoegd: ' + e.reden + ' (ligt bij het Kantoor)' : eersteZin(e.reden))) + '</p></div>' + knop + '</div>' + form + '</li>';
        }).join('') + '</ul></details>';
    }).join('');
    var toeForm = S._toeOpen ? '<div class="e-afwijk"><h2>Eis toevoegen</h2><label class="e-label-veld" for="e-toe-titel">Korte naam</label><input id="e-toe-titel" class="e-veld">' +
      '<label class="e-label-veld" for="e-toe-tekst">Wat moet de leverancier doen?</label><textarea id="e-toe-tekst" class="e-veld" rows="3"></textarea>' + redenVelden('t', null) +
      '<button type="button" class="e-knop" data-actie="toe-opslaan">Toevoegen</button> <button type="button" class="e-link" data-actie="toe-annuleer">Annuleren</button></div>' :
      '<p><button type="button" class="e-knop e-knop--licht" data-actie="toe-open">Eis toevoegen</button></p>';
    return '<h1>De eisen in uw contract</h1>' +
      '<p class="e-intro">Uw contract krijgt <strong>' + l.eisen.length + ' eisen</strong>. Ze horen bij niveau ' + niveau().eis + ' en bij ' + esc((soort(tender()) || {}).label || 'uw inkoop') + '. U hoeft niets te doen. Past een eis niet, haal hem dan weg met een reden.</p>' +
      b.map(function (x) { return '<p class="e-melding e-melding--let">' + esc(x) + '</p>'; }).join('') +
      groepen + toeForm + knoppen(true, 'Verder');
  }

  function scherm4() {
    var l = eisenlijst(), k = bijKantoor(), v = voorstel(), n = niveau();
    var klaar = S.aftekenaar.trim().length > 1;
    return '<h1>Afronden</h1>' +
      '<ul class="e-samenvatting"><li><span>Beschermingsniveau</span><strong>SEAL ' + n.eis + (n.streef > n.eis ? ' (extra punten voor ' + n.streef + ')' : '') + '</strong></li>' +
      '<li><span>Eisen in het contract</span><strong>' + l.eisen.length + '</strong></li>' +
      '<li><span>Ligt bij het Kantoor</span><strong>' + (k.length ? k.length + (k.length === 1 ? ' punt' : ' punten') : 'niets') + '</strong></li></ul>' +
      (k.length ? '<p class="e-melding">U kunt het rapport nu al printen. Het staat als <strong>concept</strong> tot het Kantoor uw ' + (k.length === 1 ? 'aanpassing' : k.length + ' aanpassingen') + ' heeft beoordeeld.</p>' : '') +
      (v && v.twijfel ? '<p class="e-melding e-melding--let">Niet alles is bekend; het rapport blijft een concept tot het is uitgezocht.</p>' : '') +
      '<h2>Wie is verantwoordelijk?</h2><p class="e-zacht">De site rekent alleen. U tekent voor de uitkomst.</p>' +
      '<label class="e-label-veld" for="e-wie">Uw naam</label><input id="e-wie" class="e-veld" value="' + esc(S.aftekenaar) + '">' +
      '<label class="e-label-veld" for="e-functie">Uw functie</label><input id="e-functie" class="e-veld" value="' + esc(S.functie) + '" placeholder="Bijvoorbeeld: inkoopadviseur">' +
      '<div class="e-knoppen"><button type="button" class="e-knop e-knop--terug" data-actie="terug">Vorige</button>' +
      '<span class="e-knoppen__rechts">' + (k.length ? '<button type="button" class="e-knop e-knop--licht" data-actie="kantoor">Naar het Kantoor sturen</button> ' : '') + '<button type="button" class="e-knop e-knop--licht" data-actie="word"' + (klaar ? '' : ' disabled') + '>Download Word</button> ' +
      '<button type="button" class="e-knop" data-actie="rapport"' + (klaar ? '' : ' disabled') + '>Rapport bekijken en printen</button></span></div>' +
      '<p class="e-zacht" id="e-naamhint"' + (klaar ? ' hidden' : '') + '>Vul uw naam in om het rapport te maken.</p>';
  }

  // ---------------------------------------------------------------- rapport
  function register() {
    if (!CS.register) return null;
    var l = eisenlijst(), v = voorstel(), n = niveau();
    var kantoor = [];
    l.weg.forEach(function (e) { kantoor.push({ id: 'w-' + e.id, soort: 'weghalen', plusmin: '-', eisId: e.id, titel: e.titel, keuzeTekst: SOORT_REDEN[e.afwijking.soort], toelichting: e.afwijking.reden }); });
    l.toe.forEach(function (e) { kantoor.push({ id: 't-' + e.id, soort: 'toevoegen', plusmin: '+', titel: e.titel, keuzeTekst: SOORT_REDEN[e.afwijking.soort], toelichting: e.reden, nieuweEis: { tekst: e.tekst[0] } }); });
    try {
      return CS.register.rapportages(CS.register.maak({
        context: { organisatie: S.org, tendersoort: tender(), naam: S.naam, richtlijnen: S.richtlijnen },
        profiel: { niveau: n.eis, voorstel: v.eis, onderbouwing: S.afwijking ? S.afwijking.reden : '' },
        eisen: l.eisen.filter(function (e) { return !e.toegevoegd; }).map(function (e) { return { id: e.id, regel: 'gekozen', eis: e.titel, bron: e.bron, reden: e.reden }; }),
        kantoor: kantoor
      }));
    } catch (e) { return null; }
  }

  function rapportHtml(metTekst) {
    var v = voorstel(), n = niveau(), l = eisenlijst(), k = bijKantoor(), t = soort(tender()) || {};
    var concept = k.length || v.twijfel;
    var datum = new Date().toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' });
    var hs = huisstijl();
    var h = '<article class="e-rapport" style="--accent:#' + hs.kleur + ';--accent2:#' + hs.kleur2 + (hs.web ? ';font-family:' + esc(hs.web) : '') + '">' +
      '<header class="r-kop"><div class="r-org"><span class="r-logovak">[logo gemeente]</span> ' + esc(opdrachtgever()) + '</div><div class="r-stempel' + (concept ? ' concept' : '') + '">' + (concept ? 'Concept' : 'Gereed') + '</div></header>' +
      '<h1>Beschermingsniveau en eisen</h1><p class="r-sub">' + esc(S.naam || t.label || 'Uw inkoop') + ' &middot; ' + esc(datum) + '</p>' +
      '<section class="r-uitkomst"><div class="r-getal"><small>SEAL</small>' + n.eis + '</div><div><p><strong>Uw contract vraagt beschermingsniveau ' + n.eis + '.</strong>' +
      (n.streef > n.eis ? ' Een aanbieder die niveau ' + n.streef + ' haalt, krijgt extra punten bij de gunning.' : '') + '</p><p>' + esc(BETEKENIS[n.eis]) + '</p>' +
      '<p><strong>' + l.eisen.length + ' eisen</strong> in het contract' + (k.length ? ', ' + k.length + (k.length === 1 ? ' punt ligt' : ' punten liggen') + ' bij het Kantoor' : '') + '.</p></div></section>' +
      '<h2>1. Waarom dit niveau</h2><ul>' + uitleg(v).map(function (u) { return '<li>' + esc(u) + '</li>'; }).join('') + '</ul>' +
      '<table class="r-tabel"><tr><th>Soort inkoop</th><td>' + esc(t.label || '') + '</td></tr><tr><th>Gegevens</th><td>' +
      esc(GEGEVENS.filter(function (x) { return gegevens()[x.id]; }).map(function (x) { return x.label; }).join(', ') || 'geen bijzondere gegevens opgegeven') + '</td></tr>' +
      (S.richtlijnen.trim() ? '<tr><th>Uw richtlijnen</th><td>' + esc(S.richtlijnen.trim().slice(0, 600)) + (S.richtlijnen.trim().length > 600 ? '...' : '') + '</td></tr>' : '') + '</table>';
    var b = botsingen();
    if (b.length) h += '<p><strong>Let op bij uw richtlijnen.</strong> ' + b.map(esc).join(' ') + '</p>';
    h += '<h2>2. Wat u heeft aangepast</h2>' + (k.length ? '<table class="r-tabel r-rijen"><tr><th>Aanpassing</th><th>Reden</th><th>Status</th></tr>' + k.map(function (x) {
      return '<tr><td>' + esc(x.wat) + '</td><td>' + esc(x.reden) + ' <em>(' + esc(SOORT_REDEN[x.soort] || '') + ')</em></td><td>Ligt bij het Kantoor</td></tr>';
    }).join('') + '</table>' : '<p>Niets. U heeft het voorstel overgenomen.</p>');
    if (l.vragen.length) h += '<h2>Nog uitzoeken</h2><p>Bij deze eisen hangt het af van een vraag die alleen uw organisatie kan beantwoorden. Laat de jurist dit nagaan.</p><ul>' +
      l.vragen.map(function (q) { return '<li><strong>' + esc(q.titel) + ':</strong> ' + esc(q.vraag) + '</li>'; }).join('') + '</ul>';
    var zones = ((CS.bijlagen || {}).landingszones || {}).perNiveau || {};
    var past = lijst(zones[n.eis]).filter(function (z) { return z.uitkomst === 'ja'; });
    h += '<h2>3. Welke oplossingen passen</h2><p>Soorten oplossingen die bij niveau ' + n.eis + ' passen, zonder uitzonderingsbesluit:</p><ul>' +
      past.map(function (z) { return '<li>' + esc(z.naam) + '</li>'; }).join('') + '</ul>' +
      '<p class="r-klein">Dit gaat over soorten aanbieders, niet over een merk. Toets een concreet aanbod altijd aan de eisen. Past geen enkele aanbieder alleen, dan mag een combinatie of consortium inschrijven.</p>';
    h += '<h2>4. De eisen (' + l.eisen.length + ')</h2>' + hoofdstukken(l.eisen).map(function (g) {
      return '<h3>' + esc(g.naam) + '</h3><ol class="r-eisen">' + g.eisen.map(function (e) {
        return '<li><strong>' + esc(e.titel) + '</strong>' + (e.toegevoegd ? ' <em>(door u toegevoegd, ligt bij het Kantoor)</em>' : '') + (e.wachtKantoor ? ' <em>(u wilt deze eis weghalen; dat ligt bij het Kantoor)</em>' : '') +
          (metTekst ? e.tekst.map(function (p) { return '<p>' + esc(vul(p)) + '</p>'; }).join('') : '<br><span class="r-klein">' + esc(eersteZin(e.reden)) + '</span>') +
          (e.bron ? '<br><span class="r-klein r-bron">Bron: ' + esc(e.bron) + '</span>' : '') + '</li>';
      }).join('') + '</ol>';
    }).join('');
    if (l.afvallers.length) {
      var GROEP = { 'vervangen': 'Vervangen door een strengere variant van dezelfde eis', 'hoger-niveau': 'Pas nodig bij een hoger beschermingsniveau' }, per = {}, volg = [];
      l.afvallers.forEach(function (a) { var g = a.groep || 'overig'; if (!per[g]) { per[g] = []; volg.push(g); } per[g].push(a); });
      h += '<h2>5. Eisen die voor deze tender niet gelden (' + l.afvallers.length + ')</h2><p class="r-klein">Elke weglating heeft een reden. Deze eisen staan in de eisenset, maar horen niet in dit contract.</p>' +
        volg.map(function (g) {
          return '<h3>' + esc(GROEP[g] || (g.charAt(0).toUpperCase() + g.slice(1).replace(/-/g, ' '))) + '</h3><ul class="r-afvallers">' +
            per[g].map(function (a) { return '<li><strong>' + esc(a.titel) + '.</strong> <span class="r-klein">' + esc(a.reden || '') + '</span></li>'; }).join('') + '</ul>';
        }).join('');
    }
    var reg = register();
    if (reg) {
      h += '<h2>Bijlage A. Verantwoording per wet</h2><p class="r-klein">Eén keer vastgelegd, voor elke verantwoording te gebruiken. Of een wet voor uw organisatie geldt, beoordeelt de jurist.</p><table class="r-tabel r-rijen"><tr><th>Kader</th><th>Eisen</th><th>Geldt</th></tr>' +
        CS.register.KADERS.map(function (kd) {
          var r = reg[kd.id] || {}, a = r.aantallen || {};
          return '<tr><td>' + esc(kd.titel) + '</td><td>' + (a.maatregel || 0) + '</td><td>' + esc(kd.geldt) + '</td></tr>';
        }).join('') + '</table>';
    }
    var lv = (CS.bijlagen || {}).levensvatbaarheid;
    if (lv) h += '<h2>Bijlage B. Overweegt u open source?</h2><p class="r-klein">Toets dan of het project levensvatbaar is. Vaste drempels, aanname van het team:</p><ul class="r-klein">' +
      lv.regels.map(function (r) { return '<li><strong>' + esc(r.naam) + '.</strong> ' + esc(r.waarom) + '</li>'; }).join('') + '</ul>';
    h += '<footer class="r-voet"><p><strong>Verantwoordelijk:</strong> ' + esc(S.aftekenaar) + (S.functie ? ', ' + esc(S.functie) : '') + ', ' + esc(opdrachtgever()) + '. Handtekening: ______________________</p>' +
      '<p>Dit rapport is gemaakt met vaste rekenregels. Geen AI heeft iets besloten. De eisen zijn een voorstel van het team en nog niet getoetst door een jurist of het Kantoor. Geen juridisch advies.</p><p class="r-demo">' + esc(demoRegel()) + '</p></footer></article>';
    return h;
  }

  function scherm5() {
    return '<div class="e-geen-print e-knoppen"><button type="button" class="e-knop e-knop--terug" data-actie="terug">Terug</button>' +
      '<span><button type="button" class="e-knop e-knop--licht" data-actie="word">Download Word</button> <button type="button" class="e-knop" data-actie="print">Printen</button></span></div>' +
      rapportHtml(false);
  }

  // Huisstijl per organisatie: alleen in het eindproduct (rapport en contractsjabloon), de site zelf blijft in één stijl.
  // Lettertype en kleuren gemeten op de eigen website van de gemeente (10 dec 2026); Den Haag-teksten uit openbare stukken op TenderNed
  // (contracten/generator/bron/sjabloon.yaml). Bewust zonder logo en met de regel "Demo": het blijft een nagebouwd sjabloon, geen stuk van de gemeente.
  var HUISSTIJL = {
    'Den Haag': { kleur: '1160A0', kleur2: '1C8641', font: 'TheSans', web: 'TheSans, Arial, sans-serif',
      adres: 'zetelende te 2511 BT Den Haag aan het Spui 70', vertegenwoordiger: 'daartoe aangewezen door de burgemeester of door het college van burgemeester en wethouders',
      voorwaarden: 'GIBIT 2023 (volgens denhaag.nl de voorwaarden voor alle ICT-opdrachten; controleer of inmiddels GIBIT 2025 geldt)',
      voorblad: ['Concept Overeenkomst {aankoop}', '[INVULLEN: dienst, bijvoorbeeld DPZ]', '[INVULLEN: looptijd, bijvoorbeeld 2027-2031]', 'Gemeente Den Haag', '-', '[Leverancier]'],
      kop: ['OVEREENKOMST', '{aankoop}', 'Kenmerk [INVULLEN: aanbestedingsnummer]'],
      slot: ['Aldus op de laatste van de twee hierna genoemde data overeengekomen en in tweevoud ondertekend,', 'Den Haag, [datum]          [Plaats], [datum]', '[functienaam ondertekenaar]          [naam Leverancier]', '[naam ondertekenaar]          [functie en naam ondertekenaar]'],
      paraaf: 'Paraaf Opdrachtgever:            Paraaf Leverancier:' },
    'Amsterdam': { kleur: '004699', kleur2: 'EC0000', font: 'Amsterdam Sans', web: '"Amsterdam Sans", Arial, sans-serif',
      adres: 'gevestigd te 1011 PN Amsterdam aan het Amstel 1', vertegenwoordiger: 'daartoe gemandateerd door het college van burgemeester en wethouders' },
    'Purmerend': { kleur: '00365F', kleur2: '007C57', font: 'Cantarell', web: 'Cantarell, Arial, sans-serif' }
  };
  function huisstijl() {
    var h = HUISSTIJL[orgKort()] || {}, std = CS.docx ? CS.docx.STANDAARD.slice(1) : '154273';
    return { eigen: !!HUISSTIJL[orgKort()], kleur: h.kleur || std, kleur2: h.kleur2 || h.kleur || std, font: h.font || 'Calibri', web: h.web || '',
      adres: h.adres || 'gevestigd te [INVULLEN: adres]', vertegenwoordiger: h.vertegenwoordiger || 'daartoe bevoegd',
      voorwaarden: h.voorwaarden || (orgGroep() === 'gemeente' ? 'GIBIT (controleer de geldende versie)' : 'ARBIT (controleer de geldende versie)'),
      voorblad: h.voorblad || ['Concept Overeenkomst {aankoop}', '[INVULLEN: looptijd]', opdrachtgever(), '-', '[Leverancier]'],
      kop: h.kop || ['OVEREENKOMST', '{aankoop}', 'Kenmerk [INVULLEN: aanbestedingsnummer]'],
      slot: h.slot || ['Aldus overeengekomen en in tweevoud ondertekend,', orgKort() + ', [datum]          [Plaats], [datum]', '[functie en naam ondertekenaar]          [naam en functie Leverancier]'],
      paraaf: h.paraaf || 'Paraaf Opdrachtgever:            Paraaf Leverancier:' };
  }
  function demoRegel() { return 'Demo: nagebouwd sjabloon van een hackathonteam, geen document van ' + opdrachtgever().replace(/^Gemeente/, 'de gemeente') + '.'; }
  // Voorblad, partijen en slot van het contractsjabloon, in de opmaak van de organisatie. Daarna volgen de eisen uit het rapport.
  function contractBlokken() {
    var t = soort(tender()) || {}, wie = opdrachtgever(), hs = huisstijl(), aankoop = S.naam || t.label || 'uw inkoop';
    var p = function (tekst, b) { return { soort: 'p', runs: [{ t: tekst, b: !!b }] }; };
    var vul = function (r) { return r.replace('{aankoop}', aankoop); };
    var voor = hs.voorblad.map(function (r, i) { return { soort: 'voorblad', voor: i === 0 ? 2400 : 0, runs: [{ t: vul(r), b: i === 0, sz: i === 0 ? 48 : 28, kleur: i === 0 ? hs.kleur : '333333' }] }; });
    voor.push({ soort: 'voorblad', voor: 2400, runs: [{ t: demoRegel(), sz: 18, kleur: '888888' }] }, { soort: 'pagina' });
    hs.kop.forEach(function (r, i) { voor.push({ soort: 'voorblad', runs: [{ t: vul(r), b: i < 2, sz: i === 0 ? 32 : 24, kleur: i === 0 ? hs.kleur : '333333' }] }); });
    voor.push({ soort: 'h2', runs: [{ t: 'Partijen' }] },
      p('1. ' + (orgGroep() === 'gemeente' ? 'De ' + wie.charAt(0).toLowerCase() + wie.slice(1) : wie) + ', ' + hs.adres + ', te dezen rechtsgeldig vertegenwoordigd door [INVULLEN: functie, naam], ' + hs.vertegenwoordiger + ', hierna te noemen: Opdrachtgever;'),
      p('2. [INVULLEN: volledige statutaire naam Leverancier], statutair gevestigd te [INVULLEN: plaats], ingeschreven bij de Kamer van Koophandel onder nummer [INVULLEN: KvK-nummer], te dezen rechtsgeldig vertegenwoordigd door [INVULLEN: naam, functie], hierna te noemen: Leverancier;'),
      p('Op deze overeenkomst zijn van toepassing: ' + hs.voorwaarden + '. De eisen hieronder gaan voor als zij strenger zijn.'),
      p('Beschermingsniveau: SEAL ' + niveau().eis + '. De onderbouwing en de volledige eisen staan hieronder.', true), { soort: 'pagina' });
    return { voor: voor, na: [{ soort: 'h2', runs: [{ t: 'Ondertekening' }] }].concat(hs.slot.map(function (r) { return p(r); })) };
  }
  var DOCX_TYPE = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  function docxBytes() {
    var t = soort(tender()) || {}, c = contractBlokken(), k = bijKantoor(), v = voorstel();
    var hs = huisstijl();
    return CS.docx.maak({ titel: 'Overeenkomst ' + (S.naam || t.label || 'uw inkoop'), organisatie: opdrachtgever(), kleur: hs.kleur, kleur2: hs.kleur2, lettertype: hs.font,
      logoVak: '[logo gemeente]', voetregels: [hs.paraaf, demoRegel()], status: 'Concept', demo: true, blokken: c.voor.concat(CS.docx.vanHtml(rapportHtml(true)), c.na) });
  }
  function wordBestand() { download(docxBytes(), DOCX_TYPE, 'contractsjabloon-' + slug() + '.docx'); }

  // Aanvraag voor het Kantoor: elke afwijking met reden, soort en wie het vraagt. Nu een bestand; later een koppeling.
  function kantoorBestand() {
    var v = voorstel();
    var data = { soort: 'kantoor-aanvraag', versie: 1, tijdstip: new Date().toISOString(), organisatie: S.org, inkoop: S.naam, tendersoort: tender(),
      gegevens: gegevensIds(), voorstel: v ? { eis: v.eis, streef: v.streef, K: v.K, D: v.D } : null, aanvrager: { naam: S.aftekenaar, functie: S.functie },
      punten: bijKantoor() };
    download(JSON.stringify(data, null, 2), 'application/json', 'kantoor-aanvraag-' + slug() + '.json');
  }
  function slug() { return String(S.naam || 'tender').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'tender'; }
  // In de artifact-viewer gaat een download via claude.use('downloads'); daarbuiten via een gewone link.
  function download(inhoud, type, naam) {
    var tekst = (type === 'application/msword' ? '\ufeff' : '') + inhoud;
    if (typeof inhoud === 'string' && root.claude && typeof root.claude.use === 'function') {
      root.claude.use('downloads').then(function (d) {
        if (d) return d.save({ filename: naam, data: tekst }).catch(function () { /* geweigerd door de gebruiker */ });
        linkDownload(inhoud, type, naam);
      }, function () { linkDownload(inhoud, type, naam); });
      return;
    }
    linkDownload(inhoud, type, naam);
  }
  function linkDownload(inhoud, type, naam) {
    var blob = new Blob(type === 'application/msword' ? ['\ufeff', inhoud] : [inhoud], { type: type });
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = naam;
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  // ---------------------------------------------------------------- tekenen en gebeurtenissen
  function teken(focus) {
    var m = document.getElementById('e-main');
    if (!m) return;
    var f = [null, scherm1, scherm2, scherm3, scherm4, scherm5][S.stap] || scherm1;
    m.innerHTML = voortgang() + f();
    document.body.classList.toggle('e-rapportmodus', S.stap === 5);
    if (focus) { var h = m.querySelector('h1'); if (h) { h.setAttribute('tabindex', '-1'); h.focus(); } root.scrollTo(0, 0); }
    bewaar();
  }
  function tekenHerkend() {
    var html = scherm1(), d = document.createElement('div'); d.innerHTML = html;
    var nieuwVak = d.querySelector('#e-herkend-vak'), oud = document.getElementById('e-herkend-vak');
    if (nieuwVak && oud) oud.innerHTML = nieuwVak.innerHTML;
    var knop = document.querySelector('[data-actie="verder"]');
    if (knop) knop.disabled = !(S.org && tender());
    bewaar();
  }
  function radio(naam) { var r = document.querySelector('input[name="' + naam + '"]:checked'); return r ? r.value : ''; }
  function waarde(id) { var e = document.getElementById(id); return e ? e.value.trim() : ''; }
  function melding(id, tekst) { var e = document.getElementById(id); if (e) { e.classList.add('e-fout'); e.focus(); } if (tekst) root.alert && false; }

  var VOORBEELD = { org: "Den Haag ('s-Gravenhage) (gemeente)", naam: 'Nieuw zaaksysteem',
    richtlijnen: 'Wij zoeken een zaaksysteem als dienst voor vergunningen, meldingen openbare ruimte en bezwaarschriften. Ongeveer 400 medewerkers werken er dagelijks mee. Het systeem bevat dossiers van inwoners met naam, adres en BSN, en koppelt met de BRP en DigiD. De voorkeur gaat uit naar Microsoft Azure.' };

  function opKlik(ev) {
    var li = ev.target.closest('.e-combo__lijst li[data-waarde]');
    if (li) return kies(li.parentNode.id.replace(/-lijst$/, ''), li.getAttribute('data-waarde'));
    var ck = ev.target.closest('[data-combo]');
    if (ck) { var cid = ck.getAttribute('data-combo'), ul = document.getElementById(cid + '-lijst'); if (ul && !ul.hidden) sluitLijsten(); else { toonLijst(cid, true); document.getElementById(cid).focus(); } return; }
    if (!ev.target.closest('.e-combo')) sluitLijsten();
    var t = ev.target.closest('[data-actie]'); if (!t) return;
    var a = t.getAttribute('data-actie');
    if (a === 'orgsoort') { var nid = t.getAttribute('data-id'); if (nid !== S.orgSoort) { S.orgSoort = nid; orgNamen(); if (ORG_GROEP[S.org] !== nid) { S.org = ''; S._orgTekst = ''; } } teken(); var vo = document.getElementById('e-org'); if (vo) { vo.focus(); toonLijst('e-org', true); } return; }
    if (a === 'verder') { if (S.stap === 2 && !S.afwijking) S.niveauOk = true; S.stap = Math.min(5, S.stap + 1); return teken(true); }
    if (a === 'terug') { S.stap = Math.max(1, S.stap - 1); return teken(true); }
    if (a === 'voorbeeld') { S.org = VOORBEELD.org; S.orgSoort = ''; S.naam = VOORBEELD.naam; S.richtlijnen = VOORBEELD.richtlijnen; S.tenderHand = false; S.gegevensHand = false; return teken(); }
    if (a === 'afwijking-open') { S._afwijkOpen = true; return teken(); }
    if (a === 'afwijking-weg') { S.afwijking = null; S._afwijkOpen = false; return teken(); }
    if (a === 'afwijking-opslaan') {
      var naar = Number(radio('e-naar')), reden = waarde('e-reden-n'), v = voorstel();
      if (!naar) return melding('e-afwijk');
      if (naar < v.eis && reden.length < 3) return melding('e-reden-n');
      S.afwijking = { naar: Math.max(2, naar), reden: reden, soort: radio('e-soort-n') || 'tender', van: v.eis, status: naar < v.eis ? 'bij Kantoor' : 'verhoogd' };
      S._afwijkOpen = false; return teken();
    }
    if (a === 'weg-open') { S._wegOpen = t.getAttribute('data-id'); return teken(); }
    if (a === 'weg-annuleer') { S._wegOpen = null; return teken(); }
    if (a === 'weg-opslaan') {
      var r = waarde('e-reden-e'); if (r.length < 3) return melding('e-reden-e');
      S.weg[t.getAttribute('data-id')] = { reden: r, soort: radio('e-soort-e') || 'tender' }; S._wegOpen = null; return teken();
    }
    if (a === 'terug-eis') { delete S.weg[t.getAttribute('data-id')]; return teken(); }
    if (a === 'toe-open') { S._toeOpen = true; return teken(); }
    if (a === 'toe-annuleer') { S._toeOpen = false; return teken(); }
    if (a === 'toe-opslaan') {
      var ti = waarde('e-toe-titel'), tk = waarde('e-toe-tekst'), rd = waarde('e-reden-t');
      if (!ti) return melding('e-toe-titel'); if (!tk) return melding('e-toe-tekst'); if (rd.length < 3) return melding('e-reden-t');
      S.toe.push({ titel: ti, tekst: tk, reden: rd, soort: radio('e-soort-t') || 'tender' }); S._toeOpen = false; return teken();
    }
    if (a === 'toe-weg') { S.toe.splice(Number(t.getAttribute('data-i')), 1); return teken(); }
    if (a === 'rapport') { S.stap = 5; return teken(true); }
    if (a === 'print') { root.print(); return; }
    if (a === 'word') { wordBestand(); return; }
    if (a === 'kantoor') { kantoorBestand(); return; }
  }
  function opInvoer(ev) {
    var t = ev.target;
    if (t.id === 'e-org') {
      var gev = comboOpties('e-org').filter(function (o) { return plat(o.label) === plat(t.value).trim(); })[0];
      S.org = gev ? gev.waarde : ''; S._orgTekst = gev ? '' : t.value; toonLijst('e-org'); tekenHerkend();
    }
    else if (t.id === 'e-naam') { S.naam = t.value; toonLijst('e-naam'); tekenHerkend(); }
    else if (t.id === 'e-tekst') { S.richtlijnen = t.value; clearTimeout(opInvoer.w); opInvoer.w = setTimeout(tekenHerkend, 250); }
    else if (t.id === 'e-wie') { S.aftekenaar = t.value; var ok = S.aftekenaar.trim().length > 1; document.querySelectorAll('[data-actie="word"],[data-actie="rapport"]').forEach(function (k) { k.disabled = !ok; }); var hint = document.getElementById('e-naamhint'); if (hint) hint.hidden = ok; bewaar(); }
    else if (t.id === 'e-functie') { S.functie = t.value; bewaar(); }
  }
  function opWijzig(ev) {
    var t = ev.target;
    if (t.id === 'e-tender') { S.tender = t.value; S.tenderHand = !!t.value; tekenHerkend(); }
    else if (t.hasAttribute('data-gegeven')) {
      if (!S.gegevensHand) { S.gegevens = herkendeGegevens(); S.gegevensHand = true; }
      S.gegevens[t.getAttribute('data-gegeven')] = t.checked; tekenHerkend();
    } else if (t.id === 'e-file' && t.files && t.files[0]) leesBestand(t.files[0]);
  }
  function leesBestand(f) {
    if (!CS.documentinvoer) return;
    CS.documentinvoer.leesDocument(f).then(function (r) {
      S.richtlijnen = (S.richtlijnen ? S.richtlijnen + '\n\n' : '') + r.tekst; S.bestand = r.bestandsnaam || f.name; teken();
    }, function (e) { S.bestand = ''; var m = document.querySelector('.e-bestand span'); if (m) m.textContent = e && e.message ? e.message : 'Dit bestand kon niet worden gelezen.'; });
  }

  function start() {
    laad();
    var m = document.getElementById('e-main'); if (!m) return;
    m.addEventListener('click', opKlik);
    m.addEventListener('input', opInvoer);
    m.addEventListener('change', opWijzig);
    m.addEventListener('keydown', comboToets);
    m.addEventListener('focusin', function (e) { if (e.target.classList && e.target.classList.contains('e-combo__veld')) toonLijst(e.target.id, !e.target.value); });
    document.addEventListener('click', function (e) { if (!e.target.closest('.e-combo')) sluitLijsten(); });
    m.addEventListener('toggle', function (e) {
      var d = e.target; if (!d.getAttribute || !d.getAttribute('data-h')) return;
      S._open = S._open || {}; if (d.open) S._open[d.getAttribute('data-h')] = true; else delete S._open[d.getAttribute('data-h')];
    }, true);
    m.addEventListener('dragover', function (e) { if (e.target.closest('#e-sleep')) e.preventDefault(); });
    m.addEventListener('drop', function (e) { if (e.target.closest('#e-sleep') && e.dataTransfer.files[0]) { e.preventDefault(); leesBestand(e.dataTransfer.files[0]); } });
    var opnieuw = document.getElementById('e-opnieuw');
    if (opnieuw) opnieuw.addEventListener('click', function () { S = nieuw(); teken(true); });
    teken();
  }

  CS.eenvoudig = { start: start, _test: { get S() { return S; }, set S(x) { S = x; }, tender: tender, gegevensIds: gegevensIds, voorstel: voorstel, niveau: niveau,
    eisenlijst: eisenlijst, bijKantoor: bijKantoor, botsingen: botsingen, rapportHtml: rapportHtml, herkendeGegevens: herkendeGegevens, VOORBEELD: VOORBEELD } };
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
