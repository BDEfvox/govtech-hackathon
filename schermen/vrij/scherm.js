// Zes zinnen: het scherm van de variant "vrij".
// De pagina is één tekst van zes zinnen over het dossier. Elke zin is een knop die zijn eigen diepte opent.
// Alles wat over niveau, eisen, Kantoor en contract op het scherm staat komt uit de kern (window.Kern):
// het scherm rekent niet, telt niet en bedenkt geen redenen. "Wat als"-getallen (welk antwoord bepaalt het
// niveau, wat het zonder zou zijn) vraagt het scherm aan Kern.bepaalNiveau met een andere invoer.
(function () {
  'use strict';
  var Kern = window.Kern;
  if (!Kern) { document.getElementById('geen-kern').hidden = false; return; }

  var naslag = Kern.naslag();
  var SLEUTEL = 'schermen-vrij-zes-zinnen';
  var ZINNEN = ['wat', 'gegevens', 'niveau', 'eisen', 'kantoor', 'contract'];
  // Woorden voor vaste codes van de kern (de kern geeft hier zelf geen gewone-taalnaam voor).
  var BEPALEND = { K: 'de soort inkoop', D: 'de gegevens', beide: 'de soort inkoop en de gegevens samen', verzwaring: 'een verzwarende regel', 'wettelijk-minimum': 'een wettelijk minimum' };
  var ZAAKSOORT = { 'eis-toevoegen': 'Eis toevoegen', 'eis-weghalen': 'Eis weghalen', 'eis-wijzigen': 'Eis wijzigen', 'niveau-verlagen': 'Niveau verlagen', rechtmatigheid: 'Eisen beoordelen' };
  var STATUS = { geldt: 'geldt', 'wacht-op-kantoor': 'wacht op het Kantoor', goedgekeurd: 'goedgekeurd', afgewezen: 'afgewezen', ingetrokken: 'ingetrokken', aangepast: 'aangepast goedgekeurd', open: 'wacht op besluit' };
  var VORMEN = [['docx', 'Word'], ['html', 'Webpagina'], ['markdown', 'Markdown'], ['csv', 'Tabel (CSV)']];

  var stand = { dossier: null, kantoor: null, naam: '', jurist: '' };
  var ui = { open: null, zoek: '', alles: false, actief: 0, herkend: null, vraagReden: null, fout: '', wis: false,
    eisen: { tab: 'gelden', zoek: '', open: null, formulier: null }, niveauNaar: null, intrek: null, spel: false, papier: false, meerOpdracht: false,
    focusNa: null, vorige: {}, vormen: null };
  var doc = null;      // het document zonder delen: titel, stempel en de tellingen van de kern
  var koppen = {}, panelen = {}, rijen = {};

  // ------------------------------------------------------------------------------------------ hulpjes
  function el(naam, attrs, kinderen) {
    var e = document.createElement(naam), k, v;
    for (k in attrs || {}) {
      v = attrs[k];
      if (v == null || v === false) continue;
      if (k === 'tekst') e.textContent = v;
      else if (k === 'op') Object.keys(v).forEach(function (g) { e.addEventListener(g, v[g]); });
      else if (k === 'checked' || k === 'disabled' || k === 'open') e[k] = true;
      else if (k === 'value') e.value = v;
      else e.setAttribute(k, v === true ? '' : v);
    }
    (kinderen || []).forEach(function (kind) { if (kind != null && kind !== false) e.appendChild(typeof kind === 'string' ? document.createTextNode(kind) : kind); });
    return e;
  }
  function b(tekst) { return el('b', { tekst: tekst }); }
  function leeg(tekst) { return el('span', { class: 'leeg', tekst: tekst }); }
  function knop(tekst, klasse, doe, attrs) { return el('button', Object.assign({ type: 'button', class: 'knop' + (klasse ? ' ' + klasse : ''), tekst: tekst, op: { click: doe } }, attrs || {})); }
  // Eerste letter klein, behalve bij een afkorting ("BSN of een ander persoonsnummer").
  function klein(s) { return s && s.length > 1 && s[1] === s[1].toLowerCase() ? s[0].toLowerCase() + s.slice(1) : s; }
  function reeks(xs) { return xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + ' en ' + xs[xs.length - 1]; }
  function datum(iso) { try { return new Date(iso).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return iso; } }
  function nu() { return new Date().toISOString(); }
  function door() { return { wie: stand.naam || 'Ambtenaar (naam niet opgegeven)', rol: 'ambtenaar', wanneer: nu() }; }
  function zeg(tekst) { var m = document.getElementById('meld'); m.textContent = ''; setTimeout(function () { m.textContent = tekst; }, 30); }
  // Tekst met open plekken: "[INVULLEN: …]" krijgt een markering, de tekst zelf blijft die van de kern.
  function metPlekken(tekst) {
    var uit = [], re = /\[INVULLEN:[^\]]*\]/g, vanaf = 0, m;
    while ((m = re.exec(tekst))) { if (m.index > vanaf) uit.push(tekst.slice(vanaf, m.index)); uit.push(el('mark', { tekst: m[0] })); vanaf = m.index + m[0].length; }
    if (vanaf < tekst.length) uit.push(tekst.slice(vanaf));
    return uit;
  }

  // ------------------------------------------------------------------------------------------ stand
  function vast() { return stand.dossier.status === 'definitief'; }
  function bewaar() {
    try { localStorage.setItem(SLEUTEL, JSON.stringify({ dossier: Kern.bewaar(stand.dossier), kantoor: stand.kantoor, naam: stand.naam, jurist: stand.jurist })); } catch (e) { /* zonder opslag werkt de pagina ook */ }
  }
  function laad() {
    try {
      var o = JSON.parse(localStorage.getItem(SLEUTEL) || 'null');
      if (!o) return false;
      stand.dossier = Kern.laad(o.dossier); stand.kantoor = o.kantoor || null; stand.naam = o.naam || ''; stand.jurist = o.jurist || '';
      return true;
    } catch (e) { return false; }
  }
  function nieuwDossier() { stand.dossier = Kern.beginDossier({}, door()); stand.kantoor = null; }
  function zet(dossier) { stand.dossier = dossier; ui.fout = ''; bewaar(); }
  function zegStand() {
    var n = stand.dossier.niveau;
    zeg('Niveau ' + n.geldend + (n.bepalend === 'onbekend' ? ', voorlopig' : '') + '. ' + doc.tellingen.gekozen + ' eisen.');
  }
  // Voert een actie op de kern uit; een weigering van de kern komt als melding in het open paneel.
  function probeer(actie) {
    try { actie(); return true; } catch (e) { ui.fout = e && e.message ? e.message : String(e); teken(); return false; }
  }

  // ---------------------------------------------------------------------- vragen aan de kern: wat als
  function antw(id) { return stand.dossier.invoer.gegevens[id] || 'weet-ik-niet'; }
  function soort() { var id = stand.dossier.invoer.tendersoort; return naslag.tendersoorten.filter(function (t) { return t.id === id; })[0] || null; }
  function gegevensNu() { var g = {}; naslag.gegevenssoorten.forEach(function (s) { g[s.id] = antw(s.id); }); return g; }
  function alleNee() { var g = {}; naslag.gegevenssoorten.forEach(function (s) { g[s.id] = 'nee'; }); return g; }
  function alsof(gegevens) { return Kern.bepaalNiveau(Object.assign({}, stand.dossier.invoer, { gegevens: gegevens })).eis; }
  function bandVan(id) { var g = alleNee(); g[id] = 'ja'; return alsof(g); }          // het niveau als alleen dit erin staat
  function bodem() { return alsof(alleNee()); }                                      // het niveau zonder al deze gegevens
  function zeker() { var g = gegevensNu(); Object.keys(g).forEach(function (k) { if (g[k] !== 'ja') g[k] = 'nee'; }); return alsof(g); }
  // Welke antwoorden dragen het niveau, en wat zou het zonder zijn?
  function bepalers() {
    var n = stand.dossier.niveau;
    if (n.eis <= bodem()) return null;
    var wie = naslag.gegevenssoorten.filter(function (s) { return antw(s.id) !== 'nee' && bandVan(s.id) === n.eis; });
    if (!wie.length) return null;
    var g = gegevensNu(); wie.forEach(function (s) { g[s.id] = 'nee'; });
    return { soorten: wie, zonder: alsof(g), onbekend: wie.some(function (s) { return antw(s.id) === 'weet-ik-niet'; }) };
  }
  function eisVan(id) { return stand.dossier.eisen.filter(function (e) { return e.id === id; })[0] || null; }
  function actieveWijziging(test) { return stand.dossier.wijzigingen.filter(function (w) { return (w.status === 'geldt' || w.status === 'wacht-op-kantoor') && test(w); })[0] || null; }
  function zakenVanDossier() { return stand.kantoor ? stand.kantoor.zaken.filter(function (z) { return z.herkomst.dossierId === stand.dossier.id; }) : []; }
  function nogVersturen() {
    return stand.dossier.eisen.some(function (e) { return e.status === 'gekozen' && e.rechtmatigheid.status === 'niet-beoordeeld'; }) ||
      stand.dossier.wijzigingen.some(function (w) { return w.status === 'wacht-op-kantoor' && !w.zaakId; });
  }

  // ------------------------------------------------------------------------------------------ de zes zinnen
  // Elke functie geeft: tekst (de zin), bij (regels eronder), merk (een woord als iets openstaat), klaar.
  var ZIN = {
    wat: function () {
      var inv = stand.dossier.invoer, s = soort(), org = inv.organisatie.trim(), weetNiet = inv.tendersoort === 'weet-ik-niet';
      if (!s && !org && !weetNiet) return { tekst: ['Wat koopt u in, en voor welke organisatie?'], klaar: false };
      return { tekst: [org || leeg('Uw organisatie'), ' koopt in: ', s ? b(klein(s.naam)) : leeg(weetNiet ? 'u weet nog niet wat' : 'wat?'), '.'],
        merk: !org ? 'organisatie ontbreekt' : !s && !weetNiet ? 'soort ontbreekt' : null, klaar: !!org && (!!s || weetNiet) };
    },
    gegevens: function () {
      var namen = function (a) { return naslag.gegevenssoorten.filter(function (s) { return antw(s.id) === a; }).map(function (s) { return klein(s.naam); }); };
      var ja = namen('ja'), weet = namen('weet-ik-niet'), alle = naslag.gegevenssoorten.length;
      if (weet.length === alle) return { tekst: ['Welke gegevens erin staan, is ', leeg('nog niet bekend'), '.'], klaar: false };
      return { tekst: ja.length ? ['Daarin staan ', b(reeks(ja)), '.'] : weet.length ? ['Wat erin staat, is nog niet helemaal bekend.'] : ['Daarin staat ', b('geen van deze ' + alle + ' soorten gegevens'), '.'],
        bij: weet.length && ui.open !== 'gegevens' ? [['Nog niet bekend: ' + reeks(weet) + '. Dat telt voorlopig alsof het erin staat.']] : [],
        merk: weet.length ? 'nog ' + weet.length + ' open' : null, klaar: !weet.length };
    },
    niveau: function () {
      // Staat het niveau vast, dan staat de uitleg van de kern onder de zin. Is het nog voorlopig, dan staat daar alleen
      // wat het hoog houdt; de volledige uitleg staat dan in het paneel (één klik diep).
      var n = stand.dossier.niveau, voorlopig = n.bepalend === 'onbekend', bp = bepalers(), bij = voorlopig ? [] : [[n.uitleg.join(' ')]];
      var meter = el('span', { class: 'schaaltje', 'aria-hidden': 'true' }, [2, 3, 4].map(function (niv) { return el('i', { 'data-vol': niv <= n.geldend ? (voorlopig && niv > zeker() ? 'voorlopig' : 'ja') : 'nee' }); }));
      if (bp && bp.onbekend) bij.push(['Dit houdt het niveau hoog: ', b(reeks(bp.soorten.map(function (s) { return klein(s.naam); }))), '. Staat dat er niet in, dan wordt het niveau ' + bp.zonder + '.']);
      else if (bp) bij.push(['Dit antwoord bepaalt het: ', b(reeks(bp.soorten.map(function (s) { return klein(s.naam); }))), '. Zonder zou het niveau ' + bp.zonder + ' zijn.']);
      else if (BEPALEND[n.bepalend]) bij.push(['Bepaald door ' + BEPALEND[n.bepalend] + '.']);
      if (n.geldend !== n.eis) bij.push(['U koos zelf niveau ' + n.geldend + '; de regels geven niveau ' + n.eis + '.']);
      n.meldingen.filter(function (m) { return m.veld === 'niveau'; }).forEach(function (m) { bij.push([m.tekst]); });
      return { tekst: [voorlopig ? 'Daarom geldt voorlopig het strengste: ' : 'Daarom vraagt u ', b('beschermingsniveau ' + n.geldend), el('span', { class: 'klein', tekst: ' (SEAL-' + n.geldend + ')' }), '.', meter],
        bij: bij, merk: voorlopig ? 'voorlopig' : null, klaar: !voorlopig };
    },
    eisen: function () {
      var t = doc.tellingen;
      return { tekst: ['Daar horen ', b(t.gekozen + ' eisen'), ' bij; ' + t.afgevallen + ' gelden niet.'],
        bij: t.weggehaald || t.toegevoegd ? [['U haalde er ' + t.weggehaald + ' weg en voegde er ' + t.toegevoegd + ' toe.']] : [], klaar: true };
    },
    kantoor: function () {
      var t = doc.tellingen, d = stand.dossier, gekozen = d.eisen.filter(function (e) { return e.status === 'gekozen'; });
      var wacht = d.wijzigingen.some(function (w) { return w.status === 'wacht-op-kantoor'; });
      var ligt = gekozen.some(function (e) { return e.rechtmatigheid.status === 'bij-kantoor'; }) || d.wijzigingen.some(function (w) { return w.status === 'wacht-op-kantoor' && w.zaakId; });
      var wat = t.nietRechtmatig ? b(t.nietRechtmatig + ' eisen') : b('uw wijziging');
      if (!t.nietRechtmatig && !wacht) return { tekst: ['Het Kantoor, de centrale juristen, heeft ', b('alle eisen'), ' rechtmatig verklaard.'], klaar: true };
      if (nogVersturen()) return { tekst: ['Het Kantoor, de centrale juristen, moet ', wat, ' nog beoordelen.'], merk: 'nog niet verstuurd', klaar: false };
      if (ligt) return { tekst: [wat, t.nietRechtmatig ? ' liggen' : ' ligt', ' bij het Kantoor, de centrale juristen.'], merk: 'wacht op besluit', klaar: false };
      return { tekst: ['Het Kantoor, de centrale juristen, heeft ', wat, ' afgewezen.'], merk: 'afgewezen', klaar: false };
    },
    contract: function () {
      var d = stand.dossier;
      if (vast()) return { tekst: ['Het contract is ', b(doc.stempel.toLowerCase()), '.'], klaar: true };
      if (d.poort.mag) return { tekst: ['Het contract is een ' + doc.stempel.toLowerCase() + ' en ', b('mag definitief'), '.'], klaar: false };
      return { tekst: ['Het contract is een ', b(doc.stempel.toLowerCase()), ': het mag nog niet definitief.'], klaar: false };
    },
  };

  // ------------------------------------------------------------------------------------------ tekenen
  function bouwVel() {
    var vel = document.getElementById('vel');
    ZINNEN.forEach(function (id, i) {
      var kop = el('button', { type: 'button', class: 'kop', id: 'kop-' + id, 'aria-expanded': 'false', 'aria-controls': 'diep-' + id, op: { click: function () { wissel(id); } } });
      var paneel = el('div', { class: 'diep', id: 'diep-' + id, role: 'region', 'aria-labelledby': 'kop-' + id, hidden: true });
      paneel.hidden = true;
      var rij = el('li', { class: 'zin', 'data-zin': id, 'data-nr': String(i + 1) }, [el('h2', {}, [kop]), paneel]);
      koppen[id] = kop; panelen[id] = paneel; rijen[id] = rij;
      vel.appendChild(rij);
    });
  }
  function tekenKoppen() {
    doc = Kern.maakDocument(stand.dossier, { delen: [] });
    ZINNEN.forEach(function (id, i) {
      var z = ZIN[id](), kop = koppen[id], rij = rijen[id];
      kop.textContent = '';
      kop.appendChild(el('span', { class: 'nr', 'aria-hidden': 'true', tekst: String(i + 1) }));
      kop.appendChild(el('span', { class: 'tekst' }, z.tekst));
      if (z.merk) kop.appendChild(el('span', { class: 'merk', tekst: z.merk }));
      kop.appendChild(el('span', { class: 'pijl', 'aria-hidden': 'true' }));
      (z.bij || []).forEach(function (regel) { kop.appendChild(el('span', { class: 'bij' }, regel)); });
      kop.setAttribute('aria-expanded', ui.open === id ? 'true' : 'false');
      rij.setAttribute('data-klaar', z.klaar ? 'ja' : 'nee');
      rij.setAttribute('data-open', ui.open === id ? 'ja' : 'nee');
      // Een zin die door een keuze elders veranderde, licht kort op.
      var nu_ = kop.textContent;
      if (ui.vorige[id] != null && ui.vorige[id] !== nu_) { rij.removeAttribute('data-nieuw'); void rij.offsetWidth; rij.setAttribute('data-nieuw', 'ja'); }
      ui.vorige[id] = nu_;
    });
    var n = stand.dossier.niveau, lijf = document.body;
    lijf.setAttribute('data-niveau', String(n.geldend)); lijf.setAttribute('data-voorlopig', n.bepalend === 'onbekend' ? 'ja' : 'nee');
    lijf.setAttribute('data-gekozen', String(doc.tellingen.gekozen)); lijf.setAttribute('data-afgevallen', String(doc.tellingen.afgevallen));
    lijf.setAttribute('data-mag', stand.dossier.poort.mag ? 'ja' : 'nee'); lijf.setAttribute('data-stempel', doc.stempel);
    document.getElementById('voet').textContent = doc.voetnoot + ' Dit dossier staat alleen in uw browser.';
    tekenBalk();
  }
  function tekenBalk() {
    var vak = document.getElementById('balkknoppen'); vak.textContent = '';
    if (!ui.wis) vak.appendChild(knop('Nieuw dossier', 'stil', function () { ui.wis = true; tekenBalk(); document.getElementById('wis-ja').focus(); }, { id: 'nieuw' }));
    else {
      vak.appendChild(el('span', { tekst: 'Dit dossier wissen?' }));
      vak.appendChild(knop('Ja, wis', 'stil', function () { ui.wis = false; nieuwDossier(); bewaar(); ui.open = 'wat'; ui.vorige = {}; ui.focusNa = '#zoek'; teken(); zeg('Nieuw dossier.'); }, { id: 'wis-ja' }));
      vak.appendChild(knop('Nee', 'stil', function () { ui.wis = false; tekenBalk(); document.getElementById('nieuw').focus(); }));
    }
  }
  function tekenPaneel() {
    var actief = document.activeElement && document.activeElement.id;
    ZINNEN.forEach(function (id) {
      var p = panelen[id];
      p.textContent = '';
      p.hidden = ui.open !== id;
      if (ui.open !== id) return;
      if (ui.fout) p.appendChild(el('p', { class: 'fout', role: 'alert', tekst: ui.fout }));
      PANEEL[id]().forEach(function (k) { if (k) p.appendChild(k); });
    });
    var doel = ui.focusNa ? document.querySelector(ui.focusNa) : actief ? document.getElementById(actief) : null;
    ui.focusNa = null;
    if (doel && doel !== document.activeElement) doel.focus();
  }
  function teken() { tekenKoppen(); tekenPaneel(); }
  function wissel(id) {
    ui.fout = ''; ui.vraagReden = null;
    ui.open = ui.open === id ? null : id;
    try { history.replaceState(null, '', ui.open ? '#' + ui.open : location.pathname + location.search); } catch (e) { /* file:// in sommige browsers */ }
    teken();
    if (ui.open && rijen[id].scrollIntoView) rijen[id].scrollIntoView({ block: 'nearest' });
  }
  function sluit(id) { ui.open = null; ui.focusNa = '#kop-' + id; }

  // --------------------------------------------------------------------------- formulier voor een reden
  // Elke wijziging vraagt een reden; de kern controleert haar. Een weigering staat bij het veld.
  function redenFormulier(o) {
    var fout = el('p', { class: 'fout', role: 'alert', id: o.id + '-fout' });
    var soorten = o.metSoort ? el('div', { class: 'keuze', role: 'radiogroup', 'aria-label': 'Voor wie geldt dit?' }, [
      el('label', {}, [el('input', { type: 'radio', name: o.id + '-soort', value: 'tenderspecifiek', id: o.id + '-tender' }), el('span', { tekst: 'Alleen voor deze tender' })]),
      el('label', {}, [el('input', { type: 'radio', name: o.id + '-soort', value: 'fout-in-systeem', id: o.id + '-fout-systeem' }), el('span', { tekst: 'Fout in het systeem: dit moet overal anders' })])]) : null;
    var reden = el('textarea', { id: o.id + '-reden', rows: '2', 'aria-describedby': o.id + '-fout' });
    var naam = stand.naam ? null : el('input', { type: 'text', id: o.id + '-naam', autocomplete: 'name' });
    var form = el('form', { class: 'redenvraag', id: o.id, novalidate: true, op: { submit: function (ev) {
      ev.preventDefault();
      var gekozen = form.querySelector('input[type=radio]:checked');
      if (o.metSoort && !gekozen) { fout.textContent = 'Kies of dit alleen voor deze tender geldt, of overal anders moet.'; form.querySelector('input[type=radio]').focus(); return; }
      if (naam && !naam.value.trim()) { fout.textContent = 'Vul uw naam in; die komt bij de reden in het logboek.'; naam.focus(); return; }
      var oudeNaam = stand.naam;
      if (naam) stand.naam = naam.value.trim();
      try { o.opKlaar(gekozen ? gekozen.value : 'tenderspecifiek', reden.value); } catch (e) { stand.naam = oudeNaam; fout.textContent = e && e.message ? e.message : String(e); reden.focus(); }
    } } }, [
      el('h4', { tekst: o.vraag }),
      o.toelichting ? el('p', { class: 'uitleg', tekst: o.toelichting }) : null,
      o.velden || null,
      soorten,
      el('div', {}, [el('label', { class: 'veldnaam', for: o.id + '-reden', tekst: 'Reden' }), reden]),
      naam ? el('div', {}, [el('label', { class: 'veldnaam', for: o.id + '-naam' }, ['Uw naam ', el('span', { class: 'veldhulp', tekst: '(komt in het logboek)' })]), naam]) : null,
      fout,
      el('div', { class: 'knoppen' }, [el('button', { type: 'submit', class: 'knop hoofd', id: o.id + '-klaar', tekst: o.knop }), knop('Annuleer', 'stil', o.opAnnuleer)])]);
    form.addEventListener('input', function () { fout.textContent = ''; });   // een melding verdwijnt zodra iemand verder typt of kiest
    return form;
  }
  // Wijzigt de invoer. Vraagt de kern om een reden (een antwoord verlaagt het niveau), dan verschijnt het redenformulier op die plek.
  function wijzigInvoer(deel, bij, na) {
    try {
      zet(Kern.wijzigInvoer(stand.dossier, deel, door()));
      ui.vraagReden = null;
      if (na) na();
      teken(); zegStand();
    } catch (e) {
      if (e && e.code === 'reden-verplicht') { ui.vraagReden = { deel: deel, bij: bij, na: na }; ui.focusNa = '#reden-invoer-reden'; teken(); }
      else { ui.fout = e && e.message ? e.message : String(e); teken(); }
    }
  }
  function redenVoorInvoer() {
    var v = ui.vraagReden, n = stand.dossier.niveau;
    var lager = Kern.bepaalNiveau(Object.assign({}, stand.dossier.invoer, v.deel, v.deel.gegevens ? { gegevens: Object.assign(gegevensNu(), v.deel.gegevens) } : {})).eis;
    return redenFormulier({ id: 'reden-invoer', vraag: 'Het niveau daalt hierdoor van ' + n.eis + ' naar ' + lager + '. Waarom klopt dit antwoord?', knop: 'Leg vast',
      opKlaar: function (soortReden, reden) { zet(Kern.wijzigInvoer(stand.dossier, v.deel, door(), reden)); ui.vraagReden = null; if (v.na) v.na(); teken(); zegStand(); },
      opAnnuleer: function () { ui.vraagReden = null; teken(); } });
  }

  // ------------------------------------------------------------------------------------------ panelen
  var PANEEL = {};

  // Zin 1: wat koopt u in, voor wie. Eén zoekveld over de soorten van de kern; "weet ik niet" is een keuze.
  function treffers() {
    var q = ui.zoek.trim().toLowerCase();
    if (ui.alles) return naslag.tendersoorten;
    if (q.length < 2) return [];
    var woorden = q.split(/\s+/);
    var opNaam = naslag.tendersoorten.filter(function (t) { var hooi = (t.naam + ' ' + t.groep).toLowerCase(); return woorden.every(function (w) { return hooi.indexOf(w) >= 0; }); });
    var herkend = Kern.stelVoor(q).tendersoorten.map(function (v) { return naslag.tendersoorten.filter(function (t) { return t.id === v.id; })[0]; }).filter(Boolean);
    return herkend.concat(opNaam.filter(function (t) { return herkend.indexOf(t) < 0; })).slice(0, 7);
  }
  function vulTreffers(veld, lijst) {
    var lijstje = treffers(), opties = lijstje.map(function (t) { return { id: t.id, naam: t.naam, groep: t.groep }; });
    if (opties.length || ui.zoek.trim().length >= 2) opties.push({ id: 'weet-ik-niet', naam: 'Ik weet het niet', groep: 'wij rekenen dan met het strengste' });
    ui.actief = Math.max(0, Math.min(ui.actief, opties.length - 1));
    lijst.textContent = '';
    var groep = null;
    opties.forEach(function (o, i) {
      if (ui.alles && o.groep !== groep && o.id !== 'weet-ik-niet') { groep = o.groep; lijst.appendChild(el('li', { class: 'groepskop', role: 'presentation', tekst: groep })); }
      lijst.appendChild(el('li', { role: 'option', id: 't-' + o.id, 'data-soort': o.id, 'aria-selected': i === ui.actief ? 'true' : 'false',
        op: { mousedown: function (ev) { ev.preventDefault(); }, click: function () { kiesSoort(o.id); } } }, [el('span', { tekst: o.naam }), ui.alles && o.id !== 'weet-ik-niet' ? null : el('span', { class: 'groep', tekst: o.groep })]));
    });
    veld.setAttribute('aria-expanded', opties.length ? 'true' : 'false');
    if (opties.length) veld.setAttribute('aria-activedescendant', 't-' + opties[ui.actief].id); else veld.removeAttribute('aria-activedescendant');
    return opties;
  }
  function kiesSoort(id) {
    var inv = stand.dossier.invoer, q = ui.zoek.trim(), t = naslag.tendersoorten.filter(function (x) { return x.id === id; })[0], oud = soort();
    var deel = { tendersoort: id };
    if (t && (!inv.naam || (oud && inv.naam === oud.naam))) deel.naam = t.naam;
    // Staat er in de getypte tekst meer dan de soort (bijvoorbeeld "met BSN"), dan bewaart het scherm de tekst als omschrijving en biedt de herkende gegevens aan.
    var v = q ? Kern.stelVoor(q) : null;
    if (v && (Object.keys(v.gegevens).length || v.meldingen.length)) { deel.omschrijving = q; ui.herkend = Object.keys(v.gegevens).length ? v.gegevens : null; }
    ui.zoek = ''; ui.alles = false; ui.actief = 0;
    wijzigInvoer(deel, 'wat', function () {
      if (!stand.dossier.invoer.organisatie.trim()) ui.focusNa = '#organisatie'; else naWat();
      zeg('Gekozen: ' + (t ? t.naam : 'ik weet het niet') + '.');
    });
  }
  function naWat() {
    if (naslag.gegevenssoorten.some(function (s) { return antw(s.id) === 'weet-ik-niet'; })) { ui.open = 'gegevens'; ui.focusNa = '#diep-gegevens input:checked'; }
    else sluit('wat');
  }
  function bewaarOrganisatie(veld) {
    if (veld.value.trim() === stand.dossier.invoer.organisatie) return true;
    return probeer(function () { zet(Kern.wijzigInvoer(stand.dossier, { organisatie: veld.value.trim() }, door())); });
  }
  // Optioneel: wat de leverancier doet en hoeveel applicaties. De kern laat daarop eisen afvallen en zegt wat nog onbekend is.
  function meerOverDeOpdracht() {
    var scope = stand.dossier.invoer.scope, meldingen = stand.dossier.niveau.meldingen.filter(function (m) { return (m.veld || '').indexOf('scope.') === 0; });
    var aantal = el('input', { type: 'text', inputmode: 'numeric', id: 'applicaties', value: scope.applicaties == null ? '' : String(scope.applicaties), disabled: vast(), style: 'max-width:8em', op: { change: function () {
      var n = aantal.value.trim() === '' ? null : parseInt(aantal.value, 10);
      if (n !== null && !(n >= 0)) { aantal.value = scope.applicaties == null ? '' : String(scope.applicaties); return; }
      if (probeer(function () { zet(Kern.wijzigInvoer(stand.dossier, { scope: { applicaties: n } }, door())); })) tekenKoppen();
    } } });
    return el('details', { class: 'meer', id: 'meer-opdracht', open: ui.meerOpdracht }, [
      el('summary', { tekst: 'Meer zeggen over de opdracht (hoeft niet)', op: { click: function () { ui.meerOpdracht = !ui.meerOpdracht; } } }),
      el('div', { class: 'keuze', role: 'group', 'aria-labelledby': 'scope-vraag' }, [el('p', { class: 'veldnaam', id: 'scope-vraag', tekst: 'Wat doet de leverancier?' })].concat(naslag.scopes.map(function (sc) {
        return el('label', {}, [el('input', { type: 'checkbox', id: 'scope-' + sc.id, checked: scope.leveringsmodel.indexOf(sc.id) >= 0, disabled: vast(), op: { change: function (ev) {
          var lijst = stand.dossier.invoer.scope.leveringsmodel.filter(function (x) { return x !== sc.id; });
          if (ev.target.checked) lijst.push(sc.id);
          ui.focusNa = '#scope-' + sc.id;
          if (probeer(function () { zet(Kern.wijzigInvoer(stand.dossier, { scope: { leveringsmodel: lijst } }, door())); })) { teken(); zegStand(); }
        } } }), el('span', { tekst: sc.naam })]);
      }))),
      el('div', {}, [el('label', { class: 'veldnaam', for: 'applicaties', tekst: 'Hoeveel applicaties zitten in de opdracht?' }), aantal]),
    ].concat(meldingen.map(function (m) { return el('p', { class: 'uitleg', tekst: m.tekst }); })));
  }
  PANEEL.wat = function () {
    var inv = stand.dossier.invoer, s = soort(), leegDossier = !s && !inv.organisatie.trim() && inv.tendersoort !== 'weet-ik-niet';
    var lijst = el('ul', { class: 'treffers', id: 'treffers', role: 'listbox', 'aria-label': 'Soorten inkoop' });
    var veld = el('input', { type: 'text', id: 'zoek', role: 'combobox', 'aria-expanded': 'false', 'aria-controls': 'treffers', 'aria-autocomplete': 'list', autocomplete: 'off', spellcheck: 'false',
      placeholder: 'Typ een paar letters, bijvoorbeeld: zaak', value: ui.zoek, disabled: vast(), op: {
        input: function () { ui.zoek = veld.value; ui.alles = false; ui.actief = 0; vulTreffers(veld, lijst); },
        keydown: function (ev) {
          var opties = lijst.querySelectorAll('[role=option]');
          if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') { if (!opties.length) return; ev.preventDefault(); ui.actief = (ui.actief + (ev.key === 'ArrowDown' ? 1 : opties.length - 1)) % opties.length; vulTreffers(veld, lijst); var a = lijst.querySelector('[aria-selected=true]'); if (a) a.scrollIntoView({ block: 'nearest' }); }
          else if (ev.key === 'Enter' && opties.length) { ev.preventDefault(); kiesSoort(opties[ui.actief].getAttribute('data-soort')); }
          else if (ev.key === 'Escape' && (ui.zoek || ui.alles)) { ev.preventDefault(); ui.zoek = ''; ui.alles = false; veld.value = ''; vulTreffers(veld, lijst); }
        } } });
    vulTreffers(veld, lijst);
    var kin = el('div', { class: 'kin' }, [knop('Toon alle ' + naslag.tendersoorten.length + ' soorten', 'stil', function () { ui.alles = !ui.alles; ui.actief = 0; vulTreffers(veld, lijst); veld.focus(); }, { id: 'alle-soorten' })]);
    if (leegDossier) {
      kin.appendChild(el('span', { class: 'opschrift', tekst: 'of begin met een voorbeeld:' }));
      naslag.voorbeelden.forEach(function (v) {
        kin.appendChild(knop(v.titel, 'stil', function () { probeer(function () { zet(Kern.beginDossier(v.invoer, door())); stand.kantoor = null; bewaar(); sluit('wat'); teken(); zegStand(); }); }, { 'data-voorbeeld': v.id }));
      });
    }
    var org = el('input', { type: 'text', id: 'organisatie', autocomplete: 'organization', value: inv.organisatie, disabled: vast(), op: {
      change: function () { if (bewaarOrganisatie(org)) tekenKoppen(); },
      keydown: function (ev) { if (ev.key !== 'Enter') return; ev.preventDefault(); if (!bewaarOrganisatie(org)) return; if (soort() || stand.dossier.invoer.tendersoort === 'weet-ik-niet') naWat(); else ui.focusNa = '#zoek'; teken(); } } });
    return [
      s ? el('p', { class: 'gekozen' }, ['Gekozen: ', b(s.naam), '. Typ hieronder om iets anders te kiezen.']) : null,
      el('div', { class: 'bak' }, [el('div', { class: 'blok' }, [el('label', { class: 'veldnaam', for: 'zoek', tekst: 'Wat koopt u in?' }), veld, lijst]), kin]),
      ui.vraagReden && ui.vraagReden.bij === 'wat' ? redenVoorInvoer() : null,
    ].concat(stand.dossier.niveau.meldingen.filter(function (m) { return m.veld === 'omschrijving'; }).map(function (m) { return el('p', { class: 'uitleg', tekst: m.tekst }); })).concat([
      el('div', {}, [el('label', { class: 'veldnaam', for: 'organisatie', tekst: 'Voor welke organisatie?' }), org]),
      meerOverDeOpdracht(),
      el('div', { class: 'knoppen' }, [knop('Klaar', 'hoofd', function () { if (!bewaarOrganisatie(org)) return; if (soort() || stand.dossier.invoer.tendersoort === 'weet-ik-niet') naWat(); else sluit('wat'); teken(); }, { id: 'wat-klaar' })]),
    ]);
  };

  // Zin 2: de gegevens op een meetlat. Elke soort staat in de band die de kern voor haar geeft; het zwaarste telt.
  PANEEL.gegevens = function () {
    var n = stand.dossier.niveau, voorlopig = n.bepalend === 'onbekend', zekerTot = zeker(), banden = {};
    naslag.gegevenssoorten.forEach(function (s) { var k = bandVan(s.id); (banden[k] = banden[k] || []).push(s); });
    function sport(s) {
      var a = antw(s.id), naamId = 'g-' + s.id + '-naam';
      function keus(waarde, tekst) {
        return el('label', {}, [el('input', { type: 'radio', name: 'g-' + s.id, id: 'g-' + s.id + '-' + waarde, value: waarde, checked: a === waarde, disabled: vast(), op: { change: function () {
          var deel = { gegevens: {} }; deel.gegevens[s.id] = waarde;
          ui.focusNa = '#g-' + s.id + '-' + waarde;
          wijzigInvoer(deel, 'g-' + s.id, function () { ui.focusNa = '#g-' + s.id + '-' + waarde; });
        } } }), el('span', { tekst: tekst })]);
      }
      return el('div', { class: 'sport', 'data-gegeven': s.id }, [
        el('div', { id: naamId }, [el('span', { class: 'naam', tekst: s.naam }), el('span', { class: 'vb', tekst: s.voorbeeld })]),
        el('div', { class: 'drie', role: 'radiogroup', 'aria-labelledby': naamId }, [keus('ja', 'Ja'), keus('nee', 'Nee'), keus('weet-ik-niet', 'Weet ik niet')]),
        ui.vraagReden && ui.vraagReden.bij === 'g-' + s.id ? redenVoorInvoer() : null]);
    }
    var lat = el('div', { class: 'meetlat' }, Object.keys(banden).map(Number).sort(function (x, y) { return y - x; }).map(function (niv) {
      var hier = niv === n.eis;
      return el('section', { class: 'band', 'data-niveau': String(niv), 'data-nat': niv <= n.eis ? (voorlopig && niv > zekerTot ? 'voorlopig' : 'ja') : 'nee', 'data-hier': hier ? 'ja' : 'nee' }, [
        el('h3', {}, ['Geeft niveau ' + niv, hier ? el('span', { class: 'hier', tekst: voorlopig ? ' · voorlopig staat u hier' : ' · hier staat u' }) : null]),
      ].concat(banden[niv].map(sport)));
    }));
    var open = naslag.gegevenssoorten.filter(function (s) { return antw(s.id) === 'weet-ik-niet'; });
    var herkend = ui.herkend ? Object.keys(ui.herkend).filter(function (id) { return antw(id) !== 'ja'; }) : [];
    return [
      el('p', { class: 'uitleg', tekst: 'Staat dit erin? Het zwaarste antwoord bepaalt het niveau. Weet u het niet, laat het dan staan: wij rekenen voorlopig met het strengste.' }),
      herkend.length ? el('div', { class: 'herkend' }, [el('span', {}, ['Herkend in uw omschrijving: ', b(reeks(herkend.map(function (id) { return klein(naslag.gegevenssoorten.filter(function (s) { return s.id === id; })[0].naam); }))), '.']),
        knop('Neem over', '', function () { var deel = { gegevens: {} }; herkend.forEach(function (id) { deel.gegevens[id] = 'ja'; }); ui.herkend = null; wijzigInvoer(deel, 'gegevens'); }, { id: 'neem-over' })]) : null,
      lat,
      el('p', { class: 'bodem', tekst: 'Zonder deze gegevens: niveau ' + bodem() + '.' }),
      el('div', { class: 'knoppen' }, [
        open.length && !vast() ? knop('De rest staat er niet in', 'hoofd', function () { var deel = { gegevens: {} }; open.forEach(function (s) { deel.gegevens[s.id] = 'nee'; }); wijzigInvoer(deel, 'gegevens', function () { sluit('gegevens'); }); }, { id: 'rest-niet' }) : null,
        knop('Klaar', open.length ? '' : 'hoofd', function () { sluit('gegevens'); teken(); }, { id: 'gegevens-klaar' })]),
    ];
  };

  // Zin 3: wat het niveau betekent, welk antwoord het draagt, hoe het is berekend, en een ander niveau vragen.
  PANEEL.niveau = function () {
    var d = stand.dossier, n = d.niveau, g = n.geldend, bp = bepalers();
    var eigen = actieveWijziging(function (w) { return w.soort === 'niveau'; });
    var matrix = el('table', { class: 'matrix' }, [
      el('caption', { class: 'onzichtbaar', tekst: 'Het niveau per combinatie van K en D' }),
      el('thead', {}, [el('tr', {}, [el('th', { scope: 'col', tekst: 'K \\ D' })].concat(naslag.matrix[0].cellen.map(function (c) { return el('th', { scope: 'col', tekst: 'D' + c.d }); })))]),
      el('tbody', {}, naslag.matrix.map(function (rij) {
        return el('tr', {}, [el('th', { scope: 'row', tekst: 'K' + rij.k + ' · ' + rij.naam })].concat(rij.cellen.map(function (c) {
          var hier = rij.k === n.K && c.d === n.D;
          return el('td', { 'data-hier': hier ? 'ja' : 'nee', 'aria-current': hier ? 'true' : null }, [String(c.eis) + (c.streef !== c.eis ? ' (streef ' + c.streef + ')' : ''), hier ? el('span', { class: 'onzichtbaar', tekst: ' uw dossier' }) : null]);
        })));
      }))]);
    var stappen = el('table', {}, [el('thead', {}, [el('tr', {}, ['Stap', 'Uitkomst', 'Reden', 'Bron'].map(function (k) { return el('th', { scope: 'col', tekst: k }); }))]),
      el('tbody', {}, n.stappen.map(function (s) { return el('tr', {}, [el('td', { tekst: s.stap }), el('td', { tekst: s.uitkomst }), el('td', { tekst: s.reden || '' }), el('td', { tekst: s.bron })]); }))]);
    var ander = el('details', { class: 'meer', id: 'ander-niveau', open: ui.niveauNaar != null || (ui.intrek && eigen && ui.intrek === eigen.id) }, [el('summary', { tekst: 'Een ander niveau vragen' }),
      eigen ? el('p', { class: 'uitleg' }, ['U vroeg niveau ' + eigen.naar + ' (' + STATUS[eigen.status] + '): ' + eigen.reden + ' ', vast() ? null : knop('Trek in', 'stil', function () { ui.intrek = eigen.id; ui.focusNa = '#intrek-reden'; teken(); })]) : null,
      eigen && ui.intrek === eigen.id ? intrekFormulier(eigen.id, 'Waarom trekt u dit in?') : null,
      !eigen && !vast() ? el('p', { class: 'uitleg', tekst: 'Hoger geldt meteen. Lager geldt pas als het Kantoor akkoord is; tot dan gelden de eisen van het niveau volgens de regels.' }) : null,
      !eigen && !vast() ? el('div', { class: 'knoppen' }, [2, 3, 4].filter(function (x) { return x !== n.eis; }).map(function (x) { return knop('Vraag niveau ' + x, '', function () { ui.niveauNaar = x; ui.focusNa = '#reden-niveau-tender'; teken(); }, { 'aria-pressed': ui.niveauNaar === x ? 'true' : 'false' }); })) : null,
      ui.niveauNaar != null ? redenFormulier({ id: 'reden-niveau', vraag: 'Waarom niveau ' + ui.niveauNaar + ' in plaats van ' + n.eis + '?', knop: 'Vraag niveau ' + ui.niveauNaar, metSoort: true,
        opKlaar: function (rs, reden) { zet(Kern.pasWijzigingToe(d, { soort: 'niveau', naar: ui.niveauNaar, redenSoort: rs, reden: reden, door: door() })); ui.niveauNaar = null; ui.focusNa = '#kop-niveau'; teken(); zegStand(); },
        opAnnuleer: function () { ui.niveauNaar = null; teken(); } }) : null]);
    return [
      el('p', { class: 'uitleg', id: 'waarom', tekst: n.uitleg.join(' ') }),
      el('p', { class: 'uitleg' }, [b('Niveau ' + g + ' betekent: '), naslag.namen.niveau[g] || '']),
      el('p', { class: 'uitleg', tekst: 'SEAL is de naam van deze schaal. Zij loopt van 2 tot en met 4: hoe hoger, hoe meer de dienst in Europese handen moet zijn.' }),
      bp && !vast() ? el('div', { class: 'knoppen' }, [knop(bp.onbekend ? 'Beantwoord wat nog niet bekend is' : 'Wijzig de antwoorden over gegevens', '', function () { ui.open = 'gegevens'; ui.focusNa = '#g-' + bp.soorten[0].id + '-' + antw(bp.soorten[0].id); teken(); }, { id: 'naar-gegevens' })]) : null,
      el('details', { class: 'meer', id: 'berekening' }, [el('summary', { tekst: 'Hoe is dit berekend?' }),
        el('p', { class: 'uitleg' }, [b('K' + n.K), ' staat voor kritikaliteit: hoe lang uw organisatie zonder de dienst kan. Hier: ' + klein(naslag.namen.k[n.K] || '') + '.']),
        el('p', { class: 'uitleg' }, [b('D' + n.D), ' staat voor de zwaarte van de gegevens. Hier: ' + klein(naslag.namen.d[n.D] || '') + '.']),
        el('p', { class: 'uitleg', tekst: 'De tabel hieronder geeft voor elke combinatie het niveau; uw dossier is gemarkeerd.' }),
        el('div', { class: 'tabelwikkel' }, [matrix]),
        el('div', { class: 'tabelwikkel' }, [stappen])]),
      ander,
    ];
  };

  // Een eerdere wijziging intrekken: ook dat vraagt de kern met een reden.
  function intrekFormulier(wijzigingId, vraag, na) {
    return redenFormulier({ id: 'intrek', vraag: vraag, knop: 'Trek in', metSoort: true,
      opKlaar: function (rs, reden) { zet(Kern.pasWijzigingToe(stand.dossier, { soort: 'intrekken', wijzigingId: wijzigingId, redenSoort: rs, reden: reden, door: door() })); ui.intrek = null; ui.eisen.formulier = null; if (na) na(); teken(); zegStand(); },
      opAnnuleer: function () { ui.intrek = null; ui.eisen.formulier = null; teken(); } });
  }

  // Zin 4: de eisen die gelden (per hoofdstuk, uit het document van de kern) en de eisen die niet gelden, elk met reden en bron.
  function vulEisenlijst(vak) {
    var d = stand.dossier, e = ui.eisen, q = e.zoek.trim().toLowerCase();
    var past = function (titel, tekst) { return !q || (titel + ' ' + tekst).toLowerCase().indexOf(q) >= 0; };
    vak.textContent = '';
    function detail(eis, extra) {
      var wegW = actieveWijziging(function (w) { return w.soort === 'weghalen' && w.eisId === eis.id; });
      var plusW = eis.wijzigingId ? actieveWijziging(function (w) { return w.id === eis.wijzigingId; }) : null;
      var acties = [];
      if (!vast() && eis.status === 'gekozen') {
        if (wegW) acties.push(knop('Trek het weghalen in', '', function () { e.formulier = { soort: 'intrekken', eisId: eis.id, wijzigingId: wegW.id }; ui.focusNa = '#intrek-tender'; teken(); }));
        else if (plusW && plusW.soort === 'toevoegen') acties.push(knop('Trek deze toevoeging in', '', function () { e.formulier = { soort: 'intrekken', eisId: eis.id, wijzigingId: plusW.id }; ui.focusNa = '#intrek-tender'; teken(); }));
        else if (!eis.wettelijk) acties.push(knop('Haal deze eis weg', '', function () { e.formulier = { soort: 'weghalen', eisId: eis.id }; ui.focusNa = '#reden-weg-tender'; teken(); }, { 'data-actie': 'weghalen' }));
      }
      if (!vast() && eis.status === 'afgevallen') {
        if (plusW && plusW.soort === 'weghalen') acties.push(knop('Zet deze eis terug', '', function () { e.formulier = { soort: 'intrekken', eisId: eis.id, wijzigingId: plusW.id }; ui.focusNa = '#intrek-tender'; teken(); }));
        else acties.push(knop('Neem deze eis toch op', '', function () { e.formulier = { soort: 'toevoegen', van: eis.id }; e.tab = 'gelden'; ui.focusNa = '#nieuw-titel'; teken(); }));
      }
      var f = e.formulier && e.formulier.eisId === eis.id ? e.formulier : null;
      return el('div', { class: 'eisdetail' }, [
        el('dl', {}, [el('dt', { tekst: 'Waarom' }), el('dd', { tekst: eis.reden }),
          el('dt', { tekst: 'Bron' }), el('dd', { tekst: eis.bron || 'Geen bron opgegeven.' }),
          el('dt', { tekst: 'Kantoor' }), el('dd', { tekst: eis.rechtmatigheid.toelichting })]
          .concat(eis.wettelijk ? [el('dt', { tekst: 'Wet' }), el('dd', { tekst: 'Wettelijke minimumeis.' })] : [])
          .concat(wegW ? [el('dt', { tekst: 'Wijziging' }), el('dd', { tekst: 'U wilt deze eis weghalen (' + STATUS[wegW.status] + '): ' + wegW.reden })] : [])
          .concat(eis.openVragen.reduce(function (uit, id) { var v = naslag.voorwaarden.filter(function (x) { return x.id === id; })[0]; return uit.concat([el('dt', { tekst: 'Open vraag' }), el('dd', { tekst: v ? v.vraag : id })]); }, []))),
        el('ol', { class: 'leden' }, (extra && extra.leden ? extra.leden : eis.tekst).map(function (lid) { return el('li', {}, metPlekken(lid)); })),
        acties.length ? el('div', { class: 'knoppen' }, acties) : null,
        f && f.soort === 'weghalen' ? redenFormulier({ id: 'reden-weg', vraag: 'Waarom haalt u deze eis weg?', knop: 'Haal weg', metSoort: true,
          opKlaar: function (rs, reden) {
            zet(Kern.pasWijzigingToe(d, { soort: 'weghalen', eisId: eis.id, redenSoort: rs, reden: reden, door: door() }));
            var nog = eisVan(eis.id).status === 'gekozen';
            e.formulier = null; if (!nog) e.open = null;
            ui.focusNa = nog ? '#eis-' + eis.id : '#eisen-zoek';
            teken(); zeg(nog ? 'Vastgelegd. Deze eis blijft staan tot het Kantoor akkoord is.' : 'Eis weggehaald: ' + eis.titel + '. ' + doc.tellingen.gekozen + ' eisen gelden.');
          }, opAnnuleer: function () { e.formulier = null; ui.focusNa = '#eis-' + eis.id; teken(); } }) : null,
        f && f.soort === 'intrekken' ? intrekFormulier(f.wijzigingId, 'Waarom trekt u dit in?', function () { ui.focusNa = '#eisen-zoek'; e.open = null; }) : null]);
    }
    function rij(eis, nummer, label, extra) {
      var isOpen = e.open === eis.id;
      return el('li', { class: 'eisrij', 'data-eis': eis.id, 'data-soort': eis.status === 'gekozen' ? 'geldt' : 'niet', 'data-open': isOpen ? 'ja' : 'nee' }, [
        el('button', { type: 'button', id: 'eis-' + eis.id, 'aria-expanded': isOpen ? 'true' : 'false', op: { click: function () { e.open = isOpen ? null : eis.id; e.formulier = e.formulier && e.formulier.soort === 'toevoegen' ? e.formulier : null; tekenPaneel(); } } }, [
          el('span', { class: 'nummer', tekst: nummer }), el('span', { class: 'titel', tekst: eis.titel }), label ? el('span', { class: 'label', tekst: label }) : el('span'),
          eis.status === 'afgevallen' ? el('span', { class: 'waarom', tekst: eis.reden }) : null]),
        isOpen ? detail(eis, extra) : null]);
    }
    var aantal = 0;
    if (e.tab === 'gelden') {
      var lijst = null;
      Kern.maakDocument(d, { delen: ['eisen'] }).delen[0].blokken.forEach(function (blok) {
        if (blok.soort === 'kop') { lijst = el('ol', {}); vak.appendChild(el('h3', { tekst: blok.tekst })); vak.appendChild(lijst); return; }
        if (blok.soort !== 'eis' || !lijst) return;
        var eis = eisVan(blok.eis.id);
        if (!eis || !past(blok.eis.titel, blok.eis.leden.join(' '))) return;
        var weg = actieveWijziging(function (w) { return w.soort === 'weghalen' && w.eisId === eis.id; });
        lijst.appendChild(rij(eis, blok.eis.nummer, weg ? 'weghalen ' + STATUS[weg.status] : eis.herkomst === 'toegevoegd' ? 'toegevoegd' : '', { leden: blok.eis.leden }));
        aantal++;
      });
      Array.prototype.forEach.call(vak.querySelectorAll('ol'), function (ol) { if (!ol.children.length) { ol.previousSibling.remove(); ol.remove(); } });
    } else {
      var niet = el('ol', {});
      d.eisen.filter(function (x) { return x.status === 'afgevallen' && past(x.titel, x.reden + ' ' + x.tekst.join(' ')); })
        .sort(function (x, y) { return (y.wijzigingId ? 1 : 0) - (x.wijzigingId ? 1 : 0); })
        .forEach(function (eis) { niet.appendChild(rij(eis, '', eis.wijzigingId ? 'door u weggehaald' : '')); aantal++; });
      vak.appendChild(niet);
    }
    if (!aantal) vak.appendChild(el('p', { class: 'leeglijst', tekst: q ? 'Geen eis gevonden met "' + e.zoek.trim() + '".' : 'Geen eisen.' }));
  }
  function nieuweEisFormulier() {
    var e = ui.eisen, van = e.formulier.van ? eisVan(e.formulier.van) : null;
    var hoofdstukken = naslag.eisen.reduce(function (uit, x) { if (uit.indexOf(x.hoofdstuk) < 0) uit.push(x.hoofdstuk); return uit; }, []);
    var titel = el('input', { type: 'text', id: 'nieuw-titel', value: van ? van.titel : '' });
    var tekst = el('textarea', { id: 'nieuw-tekst', rows: '3', value: van ? van.tekst.join('\n') : '' });
    var hoofdstuk = el('select', { id: 'nieuw-hoofdstuk' }, hoofdstukken.map(function (h) { var o = el('option', { value: h, tekst: h }); if (van ? van.hoofdstuk === h : h === 'Dienstverlening') o.selected = true; return o; }));
    var bron = el('input', { type: 'text', id: 'nieuw-bron', value: van ? van.bron : '' });
    return redenFormulier({ id: 'reden-nieuw', vraag: van ? 'Deze eis toch opnemen' : 'Een eis toevoegen', knop: 'Voeg toe', metSoort: true,
      toelichting: 'De eis staat er meteen bij. Hij is pas rechtmatig als het Kantoor akkoord is.',
      velden: el('div', { class: 'redenvraag-velden' }, [
        el('div', {}, [el('label', { class: 'veldnaam', for: 'nieuw-titel', tekst: 'Korte naam van de eis' }), titel]),
        el('div', { style: 'margin-top:10px' }, [el('label', { class: 'veldnaam', for: 'nieuw-tekst' }, ['Tekst van de eis ', el('span', { class: 'veldhulp', tekst: '(elke regel wordt een lid)' })]), tekst]),
        el('div', { style: 'margin-top:10px' }, [el('label', { class: 'veldnaam', for: 'nieuw-hoofdstuk', tekst: 'Hoofdstuk in het contract' }), hoofdstuk]),
        el('div', { style: 'margin-top:10px' }, [el('label', { class: 'veldnaam', for: 'nieuw-bron' }, ['Bron ', el('span', { class: 'veldhulp', tekst: '(mag leeg blijven; het Kantoor beoordeelt dat)' })]), bron])]),
      opKlaar: function (rs, reden) {
        var leden = tekst.value.split('\n').map(function (r) { return r.trim(); }).filter(Boolean);
        var voor = stand.dossier.eisen.length;
        zet(Kern.pasWijzigingToe(stand.dossier, { soort: 'toevoegen', redenSoort: rs, reden: reden, door: door(), eis: { titel: titel.value.trim(), tekst: leden, hoofdstuk: hoofdstuk.value, bron: bron.value.trim() } }));
        var nieuw = stand.dossier.eisen[stand.dossier.eisen.length - 1];
        e.formulier = null; e.tab = 'gelden'; e.zoek = ''; e.open = stand.dossier.eisen.length > voor && nieuw ? nieuw.id : null;
        ui.focusNa = e.open ? '#eis-' + e.open : '#eisen-zoek';
        teken(); zeg('Eis toegevoegd: ' + (nieuw ? nieuw.titel : '') + '. ' + doc.tellingen.gekozen + ' eisen gelden.');
      }, opAnnuleer: function () { e.formulier = null; ui.focusNa = '#eis-toevoegen'; teken(); } });
  }
  PANEEL.eisen = function () {
    var e = ui.eisen, t = doc.tellingen, vak = el('div', { class: 'eisenlijst', id: 'eisenlijst' });
    function tab(naam, tekst) { return el('button', { type: 'button', id: 'tab-' + naam, 'aria-pressed': e.tab === naam ? 'true' : 'false', tekst: tekst, op: { click: function () { e.tab = naam; e.open = null; if (!(e.formulier && e.formulier.soort === 'toevoegen')) e.formulier = null; ui.focusNa = '#tab-' + naam; tekenPaneel(); } } }); }
    var zoek = el('input', { type: 'search', id: 'eisen-zoek', 'aria-label': 'Zoek in de eisen', placeholder: 'Zoek in de eisen', value: e.zoek, op: { input: function () { e.zoek = zoek.value; vulEisenlijst(vak); } } });
    vulEisenlijst(vak);
    return [
      el('div', { class: 'gereedschap' }, [
        el('div', { class: 'schakel', role: 'group', 'aria-label': 'Welke eisen' }, [tab('gelden', 'Gelden (' + t.gekozen + ')'), tab('niet', 'Gelden niet (' + t.afgevallen + ')')]),
        zoek,
        vast() ? null : knop('Eis toevoegen', '', function () { e.formulier = { soort: 'toevoegen' }; ui.focusNa = '#nieuw-titel'; tekenPaneel(); }, { id: 'eis-toevoegen' })]),
      e.formulier && e.formulier.soort === 'toevoegen' ? nieuweEisFormulier() : null,
      el('p', { class: 'uitleg', tekst: e.tab === 'gelden' ? 'Tik een eis aan voor de tekst, de reden en de bron.' : 'Bij elke eis staat waarom hij voor deze inkoop niet geldt.' }),
      vak,
    ];
  };

  // Zin 5: wat naar het Kantoor gaat en wat de stand is. De wachtrij staat in deze browser; er is nog geen verbinding.
  PANEEL.kantoor = function () {
    var d = stand.dossier, zaken = zakenVanDossier();
    var redenen = d.poort.redenen.filter(function (r) { return r.code === 'eis-niet-rechtmatig' || r.code === 'wacht-op-kantoor'; });
    function zaakRij(z) {
      var wat = z.soort === 'eis-toevoegen' && z.voorstel.eis ? '"' + z.voorstel.eis.titel + '"' : z.soort === 'eis-weghalen' && eisVan(z.voorstel.eisIds[0]) ? '"' + eisVan(z.voorstel.eisIds[0]).titel + '"' : z.soort === 'niveau-verlagen' ? 'van ' + z.voorstel.van + ' naar ' + z.voorstel.naar : '';
      var s = z.status === 'besloten' && z.besluit ? z.besluit.uitkomst : 'open';
      var rij = el('li', { class: 'zaak', 'data-zaak': z.id, 'data-status': s }, [
        el('div', { class: 'zaakkop' }, [el('span', {}, [b((ZAAKSOORT[z.soort] || z.soort) + (wat ? ': ' : '')), wat]), el('span', { class: 'status', 'data-s': s, tekst: STATUS[s] || s })]),
        el('p', { tekst: z.voorstel.reden }),
        z.besluit ? el('p', { tekst: 'Besluit van ' + z.besluit.door.wie + ' op ' + datum(z.besluit.door.wanneer) + ': ' + z.besluit.reden }) : null]);
      if (ui.spel && z.status === 'open') rij.appendChild(besluitFormulier(z));
      return rij;
    }
    return [
      el('p', { class: 'uitleg', tekst: 'Het Kantoor beoordeelt of elke eis rechtmatig is en beslist of een wijziging voor iedereen gaat gelden. Pas daarna mag een contract definitief.' }),
      redenen.length ? el('ul', { class: 'punten' }, redenen.map(function (r) { return el('li', { tekst: r.tekst }); })) : null,
      zaken.length ? el('ul', { id: 'zaken' }, zaken.map(zaakRij)) : null,
      nogVersturen() && !vast() ? (stand.naam ? el('div', { class: 'knoppen' }, [knop('Stuur naar het Kantoor', 'hoofd', stuur, { id: 'stuur' })]) : naamEnDan('stuur', 'Stuur naar het Kantoor', stuur)) : null,
      el('div', { class: 'proef' }, [
        el('p', { tekst: 'Proefopstelling: deze pagina heeft nog geen verbinding met het Kantoor. De wachtrij staat in uw browser; een jurist ziet haar nog niet.' }),
        zaken.some(function (z) { return z.status === 'open'; }) ? el('div', { class: 'knoppen' }, [knop(ui.spel ? 'Stop met de rol van het Kantoor' : 'Speel zelf het Kantoor om het vervolg te zien', '', function () { ui.spel = !ui.spel; ui.focusNa = '#speel'; tekenPaneel(); }, { id: 'speel', 'aria-pressed': ui.spel ? 'true' : 'false' })]) : null]),
    ];
  };
  // Een knop die eerst om de naam vraagt (één keer), omdat de kern bij elke handeling wil weten wie haar doet.
  function naamEnDan(id, tekst, doe) {
    var naam = el('input', { type: 'text', id: id + '-naam', autocomplete: 'name' }), fout = el('p', { class: 'fout', role: 'alert' });
    return el('form', { class: 'redenvraag', novalidate: true, op: { submit: function (ev) { ev.preventDefault(); if (!naam.value.trim()) { fout.textContent = 'Vul uw naam in; die komt in het logboek.'; naam.focus(); return; } stand.naam = naam.value.trim(); doe(); } } }, [
      el('div', {}, [el('label', { class: 'veldnaam', for: id + '-naam' }, ['Uw naam ', el('span', { class: 'veldhulp', tekst: '(komt in het logboek)' })]), naam]), fout,
      el('div', { class: 'knoppen' }, [el('button', { type: 'submit', class: 'knop hoofd', id: id, tekst: tekst })])]);
  }
  function stuur() {
    probeer(function () {
      var uit = Kern.stuurNaarKantoor(stand.kantoor, { dossier: stand.dossier, door: door() });
      stand.kantoor = uit.kantoor; zet(uit.dossier);
      ui.focusNa = '#kop-kantoor'; teken(); zeg('Verstuurd naar het Kantoor.');
    });
  }
  function besluitFormulier(z) {
    var id = 'besluit-' + z.id, fout = el('p', { class: 'fout', role: 'alert' });
    var reden = el('textarea', { id: id + '-reden', rows: '2' }), jurist = el('input', { type: 'text', id: id + '-jurist', value: stand.jurist });
    var voorIedereen = z.soort === 'rechtmatigheid' || z.voorstel.redenSoort === 'fout-in-systeem';
    function keus(naam, waarde, tekst, aan) { return el('label', {}, [el('input', { type: 'radio', name: id + '-' + naam, value: waarde, id: id + '-' + waarde, checked: aan }), el('span', { tekst: tekst })]); }
    var form = el('form', { class: 'redenvraag', id: id, novalidate: true, op: { submit: function (ev) {
      ev.preventDefault();
      var uitkomst = form.querySelector('input[name="' + id + '-uitkomst"]:checked'), bereik = form.querySelector('input[name="' + id + '-bereik"]:checked');
      if (!uitkomst) { fout.textContent = 'Kies goedkeuren of afwijzen.'; return; }
      if (!jurist.value.trim()) { fout.textContent = 'Vul de naam van de jurist in.'; jurist.focus(); return; }
      try {
        stand.jurist = jurist.value.trim();
        stand.kantoor = Kern.besluitKantoor(stand.kantoor, z.id, { uitkomst: uitkomst.value, reden: reden.value, door: { wie: stand.jurist, rol: 'kantoor', wanneer: nu() }, eis: null, bereik: bereik.value });
        zet(Kern.verwerkBesluiten(stand.dossier, stand.kantoor, nu()));
        ui.focusNa = '#kop-kantoor'; teken(); zeg('Besluit vastgelegd en verwerkt in het dossier.');
      } catch (e) { fout.textContent = e && e.message ? e.message : String(e); reden.focus(); }
    } } }, [
      el('h4', { tekst: 'U beslist nu als jurist van het Kantoor' }),
      el('div', { class: 'keuze', role: 'radiogroup', 'aria-label': 'Besluit' }, [keus('uitkomst', 'goedgekeurd', 'Goedkeuren'), keus('uitkomst', 'afgewezen', 'Afwijzen')]),
      el('div', { class: 'keuze', role: 'radiogroup', 'aria-label': 'Voor wie geldt het besluit' }, [keus('bereik', 'alleen-deze-tender', 'Geldt alleen voor deze tender', !voorIedereen), keus('bereik', 'bibliotheek', 'Geldt voor iedereen (in de bibliotheek)', voorIedereen)]),
      el('div', {}, [el('label', { class: 'veldnaam', for: id + '-reden', tekst: 'Motivering' }), reden]),
      el('div', {}, [el('label', { class: 'veldnaam', for: id + '-jurist', tekst: 'Naam van de jurist' }), jurist]),
      fout, el('div', { class: 'knoppen' }, [el('button', { type: 'submit', class: 'knop hoofd', id: id + '-klaar', tekst: 'Leg het besluit vast' })])]);
    return form;
  }

  // Zin 6: waarom het contract nog niet definitief mag, het contract zelf, de bestanden en definitief maken.
  var NAAR_ZIN = { 'invoer-onvolledig': 'wat', 'weet-ik-niet': 'gegevens', 'eis-niet-rechtmatig': 'kantoor', 'wacht-op-kantoor': 'kantoor', 'open-plek': 'eisen', 'open-vraag': 'eisen' };
  function beschikbareVormen(document_) {
    if (!ui.vormen) ui.vormen = VORMEN.filter(function (v) { try { Kern.exporteer(document_, v[0]); return true; } catch (e) { return false; } });
    return ui.vormen;
  }
  function download(vorm) {
    probeer(function () {
      var bestand = Kern.exporteer(Kern.maakDocument(stand.dossier), vorm), blob = new Blob([bestand.inhoud], { type: bestand.mime });
      var a = el('a', { href: URL.createObjectURL(blob), download: bestand.naam });
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
      zeg('Bestand ' + bestand.naam + ' is opgeslagen.');
    });
  }
  function papier(d) {
    function blok(bl) {
      if (bl.soort === 'kop') return el('h5', { tekst: bl.tekst });
      if (bl.soort === 'alinea') return el('p', { tekst: bl.tekst });
      if (bl.soort === 'melding') return el('p', { class: 'melding', 'data-ernst': bl.ernst || 'info', tekst: bl.tekst });
      if (bl.soort === 'lijst') return el('ul', { class: 'punten' }, bl.punten.map(function (p) { return el('li', { tekst: p }); }));
      if (bl.soort === 'tabel') return el('div', { class: 'tabelwikkel', tabindex: '0', role: 'group', 'aria-label': 'Tabel, schuif opzij voor meer' }, [el('table', {}, [
        el('thead', {}, [el('tr', {}, bl.kolommen.map(function (k) { return el('th', { scope: 'col', tekst: k }); }))]),
        el('tbody', {}, bl.rijen.map(function (r) { return el('tr', {}, r.map(function (c) { return el('td', { tekst: c }); })); }))])]);
      var e = bl.eis;
      return el('div', { 'data-eis': e.id }, [
        el('h6', {}, [e.nummer + ' ' + e.titel, e.markering ? el('span', { class: 'markering', tekst: e.markering }) : null]),
        el('ol', { class: 'leden' }, e.leden.map(function (lid) { return el('li', {}, metPlekken(lid)); })),
        e.voetnoten.length ? el('ul', { class: 'punten bron' }, e.voetnoten.map(function (v) { return el('li', { tekst: v }); })) : null,
        el('p', { class: 'bron', tekst: 'Bron: ' + (e.bron || 'geen bron opgegeven') })]);
    }
    return el('article', { class: 'papier', id: 'papier', 'data-geen-leeswerk': true, 'aria-label': 'Het contractsjabloon' }, [
      el('span', { class: 'stempel', 'data-s': d.status, tekst: d.stempel }),
      el('h3', { tekst: d.titel }),
      el('p', { class: 'kenmerk', tekst: 'Kenmerk ' + d.kenmerk + ' · ' + datum(d.datum) }),
    ].concat(d.delen.map(function (deel) { return el('section', { 'data-deel': deel.soort }, [el('h4', { tekst: deel.titel })].concat(deel.blokken.map(blok))); }))
      .concat([el('p', { class: 'voetnoot', tekst: d.voetnoot })]));
  }
  PANEEL.contract = function () {
    var d = stand.dossier, tegen = d.poort.redenen.filter(function (r) { return r.blokkeert; }), letop = d.poort.redenen.filter(function (r) { return !r.blokkeert; });
    function reden(r) {
      var naar = NAAR_ZIN[r.code];
      return el('li', {}, [r.tekst + ' ', naar ? knop('Naar zin ' + (ZINNEN.indexOf(naar) + 1), 'stil', function () { ui.open = naar; ui.focusNa = '#kop-' + naar; teken(); rijen[naar].scrollIntoView({ block: 'start' }); }) : null]);
    }
    var volledig = ui.papier ? Kern.maakDocument(d) : null;
    var vormen = beschikbareVormen(volledig || Kern.maakDocument(d));
    return [
      vast() ? el('p', { class: 'uitleg', tekst: 'Dit dossier is definitief en kan niet meer worden gewijzigd.' }) : null,
      tegen.length ? el('div', {}, [el('p', { class: 'veldnaam', tekst: 'Dit houdt definitief maken tegen' }), el('ul', { class: 'punten', id: 'tegen' }, tegen.map(reden))]) : null,
      letop.length ? el('details', { class: 'meer', id: 'letop' }, [el('summary', { tekst: 'Let op, maar houdt niets tegen (' + letop.length + ')' }), el('ul', { class: 'punten' }, letop.map(reden))]) : null,
      d.poort.mag && !vast() ? (stand.naam ? el('div', { class: 'knoppen' }, [knop('Maak definitief', 'hoofd', maakDefinitief, { id: 'definitief' })]) : naamEnDan('definitief', 'Maak definitief', maakDefinitief)) : null,
      el('div', { class: 'knoppen' }, [
        knop(ui.papier ? 'Verberg het contract' : 'Bekijk het contract', ui.papier || d.poort.mag ? '' : 'hoofd', function () { ui.papier = !ui.papier; ui.focusNa = '#bekijk'; tekenPaneel(); }, { id: 'bekijk', 'aria-expanded': ui.papier ? 'true' : 'false' }),
        knop('Druk af', '', function () { if (!ui.papier) { ui.papier = true; tekenPaneel(); } window.print(); }, { id: 'druk-af' }),
      ].concat(vormen.map(function (v) { return knop('Download als ' + v[1], 'stil', function () { download(v[0]); }, { 'data-vorm': v[0] }); }))),
      volledig ? papier(volledig) : null,
    ];
  };
  function maakDefinitief() {
    probeer(function () { zet(Kern.maakDefinitief(stand.dossier, door())); ui.focusNa = '#kop-contract'; teken(); zeg('Het contract is definitief.'); });
  }

  // ------------------------------------------------------------------------------------------ begin
  bouwVel();
  var hadDossier = laad();
  if (!hadDossier) nieuwDossier();
  var uitAdres = (location.hash || '').slice(1);
  if (ZINNEN.indexOf(uitAdres) >= 0) ui.open = uitAdres;
  else if (!hadDossier) { ui.open = 'wat'; ui.focusNa = '#zoek'; }
  teken();
  document.addEventListener('keydown', function (ev) {
    if (ev.key !== 'Escape' || ev.defaultPrevented || !ui.open) return;
    if (ev.target.closest && ev.target.closest('form')) return;      // een half ingevuld formulier sluit alleen met Annuleer
    var id = ui.open; sluit(id); teken();
  });
  window.addEventListener('hashchange', function () { var h = (location.hash || '').slice(1); if (ZINNEN.indexOf(h) >= 0 && ui.open !== h) { ui.open = h; teken(); } });
  document.body.setAttribute('data-klaar', 'ja');
})();
