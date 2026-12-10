// Werkbank: de wachtrij van het Kantoor en de dossiers van de organisaties.
// Het scherm rekent en telt niets zelf. Zaken, besluiten, gevolgen, poort, aantallen en begrippen komen uit de
// kern (window.Kern); dossiers en Kantoor staan in de gedeelde opslag (window.Opslag). Ook de voorvertoning
// "wat dit besluit verandert" is de kern zelf: het scherm voert het besluit op proef uit op een kopie.
// Hier staan alleen: woorden bij vaste codes, de opmaak, de toetsen en het verschil per zin (weergave).
(function () {
  'use strict';

  var Kern = window.Kern, Opslag = window.Opslag, Opbouw = window.WerkbankOpbouw;
  function opId(id) { return document.getElementById(id); }
  var elWerk = opId('werk'), elLijst = opId('lijst'), elDetail = opId('detail'), elOmroep = opId('omroep');
  if (!Kern || !Opslag || !Opbouw) return;            // de melding "de kern is niet geladen" blijft staan
  opId('laadfout').remove();

  // ------------------------------------------------------------------------------------------- woorden bij codes
  var SOORT = {
    'eis-toevoegen': { teken: '+', woord: 'Eis erbij' },
    'eis-weghalen': { teken: '−', woord: 'Eis eraf' },
    'eis-wijzigen': { teken: '§', woord: 'Wet of uitspraak' },
    'niveau-verlagen': { teken: '↓', woord: 'Niveau lager' },
    'rechtmatigheid': { teken: '✓', woord: 'Toets van eisen' },
    'ter-kennisname': { teken: 'i', woord: 'Ter kennisname' }
  };
  var UITKOMSTEN = ['goedgekeurd', 'afgewezen', 'aangepast', 'terug-met-vraag'];
  var UITKOMST = {
    goedgekeurd: { klasse: 'goed', teken: '✓', woord: 'Goedgekeurd', knop: 'Goedkeuren', leg: 'Leg goedkeuring vast', toets: 'G', voorbeeld: 'Bijvoorbeeld: past bij de opdracht en de bron klopt.' },
    afgewezen: { klasse: 'af', teken: '✕', woord: 'Afgewezen', knop: 'Afwijzen', leg: 'Leg afwijzing vast', toets: 'A', voorbeeld: 'Bijvoorbeeld: zonder deze eis is het niveau niet te controleren.' },
    aangepast: { klasse: 'goed', teken: '✎', woord: 'Goedgekeurd met andere tekst', knop: 'Andere tekst', leg: 'Leg andere tekst vast', toets: 'T', voorbeeld: 'Bijvoorbeeld: met deze zin is de eis te toetsen.' },
    'terug-met-vraag': { klasse: 'let-op', teken: '?', woord: 'Terug met een vraag', knop: 'Terug met vraag', leg: 'Stuur de vraag', toets: 'V', voorbeeld: 'Bijvoorbeeld: waaruit blijkt dat de leverancier geen toegang heeft?' }
  };
  var KENNIS = { klasse: 'goed', teken: '✓', woord: 'Kennisgenomen', knop: 'Kennisnemen', leg: 'Leg kennisneming vast', toets: 'G', voorbeeld: 'Bijvoorbeeld: gezien; alleen voor deze tender, dus geen gevolg.' };
  var OPEN = { klasse: '', teken: '○', woord: 'Open' };
  var GEVRAAGD = { klasse: 'let-op', teken: '?', woord: 'Wacht op antwoord' };
  var INGETROKKEN = { klasse: '', teken: '↩', woord: 'Ingetrokken' };
  var REDENSOORT = { tenderspecifiek: 'Alleen voor deze tender', 'fout-in-systeem': 'Fout in het systeem: moet overal anders', 'nieuwe-wet': 'Nieuwe wet of uitspraak' };
  var BEREIK = { 'alleen-deze-tender': 'Alleen deze tender', bibliotheek: 'De bibliotheek: voor iedereen' };
  var ACTIE = { toevoegen: 'komt in de bibliotheek', vervallen: 'vervalt in de bibliotheek', 'tekst-wijzigen': 'krijgt een nieuwe tekst', rechtmatig: 'is rechtmatig verklaard', onrechtmatig: 'is afgewezen' };
  var ACTIE_MEER = { toevoegen: 'komen in de bibliotheek', vervallen: 'vervallen in de bibliotheek', 'tekst-wijzigen': 'krijgen een nieuwe tekst', rechtmatig: 'worden rechtmatig verklaard', onrechtmatig: 'worden afgewezen' };
  var ROL = { ambtenaar: 'ambtenaar', jurist: 'jurist van de organisatie', kantoor: 'jurist van het Kantoor' };
  var WIJZIGING = {
    toevoegen: { teken: '+', woord: 'Eis erbij' }, weghalen: { teken: '−', woord: 'Eis eraf' },
    niveau: { teken: '↕', woord: 'Ander niveau' }, intrekken: { teken: '↩', woord: 'Ingetrokken' }
  };
  var WSTATUS = {
    geldt: { klasse: '', teken: '●', woord: 'Geldt' }, 'wacht-op-kantoor': { klasse: 'let-op', teken: '…', woord: 'Bij het Kantoor' },
    goedgekeurd: { klasse: 'goed', teken: '✓', woord: 'Goedgekeurd' }, afgewezen: { klasse: 'af', teken: '✕', woord: 'Afgewezen' },
    ingetrokken: INGETROKKEN
  };
  var MAAND = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];
  var PROEFREDEN = 'proef: de reden is nog niet ingevuld';
  var PROEFEIS = { titel: 'proef', tekst: ['proef'], hoofdstuk: '', bron: '' };

  // ------------------------------------------------------------------------------------------- stand
  var N = Kern.naslag();
  // Alleen schermtoestand. Dossiers en Kantoor zijn een leeskopie van de gedeelde opslag, voor het tekenen.
  var S = {
    kantoor: null, dossiers: {}, volgorde: [],
    weergave: 'wachtrij',
    zaakId: null, dossierId: null,
    vak: null, concepten: {},
    naamKantoor: 'E. Jurist (voorbeeld)', naamOrganisatie: 'D. Jurist (voorbeeld)',
    toetsenUit: false, definitiefFout: null, getekend: ''
  };
  try { S.toetsenUit = window.localStorage.getItem('werkbank-toetsen-uit') === 'ja'; } catch (e) { /* geen opslag: de keuze geldt tot herladen */ }

  // ------------------------------------------------------------------------------------------- de gedeelde opslag
  // De werkbank werkt dossiers van anderen bij; welk dossier "het huidige" is, blijft de keuze van de ambtenaar.
  function bewaarDossier(d) { Opslag.schrijfDossier(d, { huidig: false }); }
  function ingehaald(d, kantoor, wanneer) {
    if (d.status === 'definitief') return d;           // een definitief dossier verandert niet meer
    try { return Kern.verwerkBesluiten(d, kantoor, wanneer); } catch (e) { return d; }
  }
  /** Leest alles opnieuw uit de gedeelde opslag. Met `schrijf` komen de besluiten ook in de opgeslagen dossiers. */
  function lees(schrijf, tijdstip) {
    var wanneer = tijdstip || nu();
    S.kantoor = Opslag.leesKantoor();
    S.dossiers = {}; S.volgorde = [];
    Opslag.dossiers().forEach(function (rij) {
      var d, na;
      try { d = Opslag.leesDossier(rij.id); } catch (e) { return; }
      if (!d) return;
      na = ingehaald(d, S.kantoor, wanneer);
      if (schrijf && na !== d) bewaarDossier(na);
      S.dossiers[d.id] = na; S.volgorde.push(d.id);
    });
    S.volgorde.sort(function (a, b) { return dossierNaam(S.dossiers[a]).localeCompare(dossierNaam(S.dossiers[b]), 'nl') || (a < b ? -1 : 1); });
    opId('geen-opslag').hidden = Opslag.werkt;
  }
  function voorbeeldGeladen() {
    return S.kantoor.zaken.some(function (z) { return z.herkomst.van !== 'voorbeeld' && Opbouw.isVoorbeeld(z); })
      || Opbouw.dossiers.some(function (id) { return !!S.dossiers[id]; });
  }
  function laadVoorbeelden() {
    var b = Opbouw.bouw(Kern, Opslag.leesKantoor(), nu());
    Opslag.schrijfKantoor(b.kantoor);
    b.dossiers.forEach(bewaarDossier);
    lees(true);
    S.zaakId = openZaken()[0] ? openZaken()[0].id : null; S.vak = null;
    elWerk.setAttribute('data-toon', smal() ? 'lijst' : 'detail');
    teken(); focusRij();
    omroep('De voorbeeldzaken staan in de wachtrij.');
  }
  function voorbeeldKantoor() {
    if (Opslag.leesKantoor().zaken.length) return;
    Opslag.zetVoorbeeldKantoor(nu());
    lees(true);
    teken(); focusDetail();
    omroep('Het voorbeeld-Kantoor staat klaar: een voorbeeldjurist keurde de bibliotheek goed.');
  }

  // ------------------------------------------------------------------------------------------- hulp
  function h(tag, attrs) {
    var el = document.createElement(tag), k, v, i;
    if (attrs) for (k in attrs) {
      v = attrs[k];
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'text') el.textContent = v;
      else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (i = 2; i < arguments.length; i++) erbij(el, arguments[i]);
    return el;
  }
  function erbij(el, kind) {
    if (kind == null || kind === false) return;
    if (Array.isArray(kind)) kind.forEach(function (k) { erbij(el, k); });
    else el.appendChild(typeof kind === 'string' ? document.createTextNode(kind) : kind);
  }
  function leeg(el) { while (el.firstChild) el.removeChild(el.firstChild); }
  function twee(n) { return (n < 10 ? '0' : '') + n; }
  function tijd(iso) { var d = new Date(iso); return d.getDate() + ' ' + MAAND[d.getMonth()] + ' ' + twee(d.getHours()) + ':' + twee(d.getMinutes()); }
  function tijdEl(iso) { return h('time', { datetime: iso, text: tijd(iso) }); }
  function nu() { return new Date().toISOString(); }
  function meervoud(n, een, meer) { return n + ' ' + (n === 1 ? een : meer); }
  function smal() { return window.matchMedia('(max-width: 899px)').matches; }
  function omroep(tekst) { elOmroep.textContent = ''; window.setTimeout(function () { elOmroep.textContent = tekst; }, 30); }
  function label(st, klein) { return h('span', { class: (klein ? 'label ' : 'status ') + st.klasse }, h('span', { 'aria-hidden': 'true', text: st.teken }), st.woord); }

  // ------------------------------------------------------------------------------------------- lezen uit de kern
  function zaakVan(id) { return S.kantoor.zaken.filter(function (z) { return z.id === id; })[0] || null; }
  function openZaken() { return S.kantoor.zaken.filter(function (z) { return z.status === 'open'; }); }
  function beslotenZaken() {
    return S.kantoor.zaken.filter(function (z) { return z.status === 'besloten'; })
      .sort(function (a, b) { return a.besluit.door.wanneer < b.besluit.door.wanneer ? 1 : -1; });
  }
  // Voortgang door de wachtrij: alle zaken die om een besluit vroegen (het voorbeeldbesluit en ingetrokken zaken niet).
  function voortgang(z) {
    var werk = S.kantoor.zaken.filter(function (x) { return x.herkomst.van !== 'voorbeeld' && x.status !== 'ingetrokken'; });
    var open = werk.filter(function (x) { return x.status === 'open'; });
    var i = open.map(function (x) { return x.id; }).indexOf(z.id);
    return i < 0 ? '' : 'zaak ' + (werk.length - open.length + i + 1) + ' van ' + werk.length;
  }
  function openVraag(z) { return z.status === 'open' ? (z.vragen || []).filter(function (v) { return !v.antwoord; })[0] || null : null; }
  function dossierVan(z) { return z.herkomst.dossierId ? S.dossiers[z.herkomst.dossierId] || null : null; }
  function wijzigingVan(z) {
    var d = dossierVan(z);
    return d && z.herkomst.wijzigingId ? d.wijzigingen.filter(function (w) { return w.id === z.herkomst.wijzigingId; })[0] || null : null;
  }
  function woorden(z, uitkomst) { return z.soort === 'ter-kennisname' && uitkomst === 'goedgekeurd' ? KENNIS : UITKOMST[uitkomst]; }
  function statusVan(z) {
    if (z.status === 'besloten') return woorden(z, z.besluit.uitkomst);
    if (z.status === 'ingetrokken') return INGETROKKEN;
    return openVraag(z) ? GEVRAAGD : OPEN;
  }
  function dossierNaam(d) { return d.invoer.naam || d.id; }
  function organisatie(d) { return d.invoer.organisatie || 'Organisatie niet ingevuld'; }
  function dossierStatus(d) {
    if (d.status === 'definitief') return { klasse: 'klaar', teken: '■', woord: 'Definitief' };
    if (d.poort.mag) return { klasse: 'goed', teken: '✓', woord: 'Kan definitief worden' };
    if (d.poort.aanZet === 'kantoor') return { klasse: 'let-op', teken: '…', woord: 'Wacht op het Kantoor' };
    return { klasse: 'let-op', teken: '!', woord: 'Kan nog niet definitief worden' };
  }

  // De bibliotheek zoals het Kantoor haar nu ziet. De kern geeft eisteksten alleen ingevuld terug; zonder tender
  // vult zij "Opdrachtgever" in en het niveau waarmee wordt gevraagd (hier 2). Dat staat bij de tekst.
  var bibCache = { kantoor: null, eisen: null };
  function bib() {
    if (bibCache.kantoor !== S.kantoor) {
      bibCache = { kantoor: S.kantoor, eisen: {} };
      Kern.kiesEisen({}, 2, S.kantoor.bibliotheek).forEach(function (e) { bibCache.eisen[e.id] = e; });
    }
    return bibCache.eisen;
  }
  function bibZonder(eisId) {                           // de tekst van vóór het laatste besluit over deze eis
    var stand = JSON.parse(JSON.stringify(S.kantoor.bibliotheek));
    delete stand[eisId];
    return Kern.kiesEisen({}, 2, stand).filter(function (e) { return e.id === eisId; })[0] || null;
  }
  function eisTitel(id) {
    var e = bib()[id];
    if (e) return e.titel;
    var n = N.eisen.filter(function (x) { return x.id === id; })[0];
    return n ? n.titel : id;
  }
  // De tekst waar de zaak over gaat, zoals de kern haar bij het insturen meegaf.
  function zaakEis(z) {
    var uit = z.context && z.context.eisen[0];
    return uit || (z.voorstel.eisIds[0] ? bib()[z.voorstel.eisIds[0]] || null : null);
  }
  function zaakTitel(z) {
    if (z.soort === 'eis-toevoegen') return z.voorstel.eis ? z.voorstel.eis.titel : 'Nieuwe eis';
    if (z.soort === 'eis-weghalen' || z.soort === 'ter-kennisname') return zaakEis(z) ? zaakEis(z).titel : z.voorstel.eisIds[0];
    if (z.soort === 'eis-wijzigen') return z.herkomst.signaal ? z.herkomst.signaal.titel : z.voorstel.reden;
    if (z.soort === 'niveau-verlagen') return 'Niveau ' + z.voorstel.naar + ' in plaats van ' + z.voorstel.van;
    return 'Eisen uit de bibliotheek';
  }
  function zaakVanWie(z) {
    var c = z.context;
    if (z.herkomst.van === 'wetwacht') return 'Wetwacht' + (zaakEis(z) ? ' · ' + zaakEis(z).titel : '');
    if (c && c.organisatie) return c.organisatie + (c.niveau ? ' · niveau ' + c.niveau : '');
    return z.herkomst.wie;
  }

  // ------------------------------------------------------------------------------------------- op proef besluiten
  // De kern is zuiver: hetzelfde besluit op een kopie geeft precies wat het echte besluit zal geven.
  function proef(z, uitkomst, bereik, eis) {
    var wanneer = nu(), k, na;
    try {
      k = Kern.besluitKantoor(S.kantoor, z.id, { uitkomst: uitkomst, reden: PROEFREDEN, bereik: bereik, eis: eis || null, door: { wie: 'proef', rol: 'kantoor', wanneer: wanneer } });
    } catch (e) { return { fout: e }; }
    na = k.zaken.filter(function (x) { return x.id === z.id; })[0];
    return { besluit: na.besluit, gevolg: na.gevolg, dossiers: S.volgorde.map(function (id) {
      return { voor: S.dossiers[id], na: ingehaald(S.dossiers[id], k, wanneer) };
    }) };
  }
  // Raakt het besluit dit dossier? Het eigen dossier van de zaak, of een dossier waarin een gewijzigde eis geldt.
  function geraakt(paar, gevolg) {
    if (paar.na === paar.voor) return false;
    if (gevolg.dossierId === paar.voor.id) return true;
    return gevolg.bibliotheek.some(function (a) {
      return [paar.voor, paar.na].some(function (d) { return d.eisen.some(function (e) { return e.id === a.eisId && e.status === 'gekozen'; }); });
    });
  }
  // Welke uitkomsten de kern bij deze zaak aanneemt, vraagt het scherm op proef; wat zij weigert, krijgt geen knop.
  function kan(z, uitkomst) {
    return uitkomst === 'aangepast' ? !!aanpasbaar(z) : !proef(z, uitkomst, 'alleen-deze-tender', null).fout;
  }
  var aanpasCache = { kantoor: null, per: {} };
  // Kan deze zaak "goedgekeurd met andere tekst" krijgen, en over welke tekst gaat dat dan? Het voorstel draagt
  // een eistekst, of de kern wijst op proef de eis aan waarvan de tekst wijzigt.
  function aanpasbaar(z) {
    if (aanpasCache.kantoor !== S.kantoor) aanpasCache = { kantoor: S.kantoor, per: {} };
    if (aanpasCache.per[z.id] !== undefined) return aanpasCache.per[z.id];
    var uit = null, p, actie, e;
    p = proef(z, 'aangepast', 'bibliotheek', PROEFEIS);
    if (z.voorstel.eis) uit = p.fout ? null : { doel: null, basis: z.voorstel.eis };
    else {
      actie = p.fout ? null : p.gevolg.bibliotheek.filter(function (a) { return a.actie === 'tekst-wijzigen'; })[0];
      e = actie ? bib()[actie.eisId] : null;
      if (e) uit = { doel: e.id, basis: { titel: e.titel, tekst: e.tekst, hoofdstuk: e.hoofdstuk, bron: e.bron } };
    }
    aanpasCache.per[z.id] = uit;
    return uit;
  }
  function ledenUit(tekst) {
    return String(tekst || '').split(/\n\s*\n+/).map(function (l) { return l.replace(/\s+/g, ' ').trim(); }).filter(Boolean);
  }
  function eisUitConcept(c) {
    if (c.uitkomst !== 'aangepast') return null;
    return { titel: c.titel, tekst: ledenUit(c.tekst), hoofdstuk: c.hoofdstuk, bron: c.bron };
  }

  // ------------------------------------------------------------------------------------------- verschil per zin
  function zinnenVan(leden) {
    var uit = [];
    (leden || []).forEach(function (lid, i) {
      String(lid).replace(/([.!?])\s+(?=[A-ZÀ-Ý\[("'])/g, '$1\u0001').split('\u0001').forEach(function (z, j) {
        z = z.trim();
        if (z) uit.push({ tekst: z, lid: i + 1, eerste: j === 0 });
      });
    });
    return uit;
  }
  function verschil(oud, nieuw) {
    var a = zinnenVan(oud), b = zinnenVan(nieuw), n = a.length, m = b.length, L = [], i, j, uit = [];
    for (i = 0; i <= n; i++) { L.push([]); for (j = 0; j <= m; j++) L[i].push(0); }
    for (i = n - 1; i >= 0; i--) for (j = m - 1; j >= 0; j--) L[i][j] = a[i].tekst === b[j].tekst ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    i = 0; j = 0;
    while (i < n || j < m) {
      if (i < n && j < m && a[i].tekst === b[j].tekst) { uit.push({ soort: 'gelijk', tekst: b[j].tekst, lid: b[j].lid, eerste: b[j].eerste }); i++; j++; }
      else if (j >= m || (i < n && L[i + 1][j] >= L[i][j + 1])) { uit.push({ soort: 'weg', tekst: a[i].tekst, lid: a[i].lid, eerste: a[i].eerste }); i++; }
      else { uit.push({ soort: 'nieuw', tekst: b[j].tekst, lid: b[j].lid, eerste: b[j].eerste }); j++; }
    }
    return uit;
  }
  var ZINWOORD = { nieuw: { teken: '+', woord: 'nieuw' }, weg: { teken: '−', woord: 'weg' }, gelijk: { teken: '', woord: 'blijft' } };
  function zinEl(r) {
    return h('li', { class: 'zin ' + r.soort },
      h('span', { class: 'zin-teken', 'aria-hidden': 'true', text: ZINWOORD[r.soort].teken }),
      h('span', { class: 'zin-woord', text: ZINWOORD[r.soort].woord }),
      h('span', { class: 'zin-tekst' }, r.eerste ? h('span', { class: 'zin-lid', text: 'lid ' + r.lid }) : null, h('span', { class: 'zin-tekst-zelf', text: r.tekst })));
  }
  function zinnenEl(rijen) {
    var ol = h('ol', { class: 'zinnen' }), i = 0, j, reeks;
    while (i < rijen.length) {
      j = i;
      while (j < rijen.length && rijen[j].soort === 'gelijk') j++;
      if (j - i >= 4) {                                  // een lange reeks ongewijzigde zinnen zit één klik diep
        reeks = rijen.slice(i, j);
        ol.appendChild(h('li', null, meerKnop(reeks)));
        i = j;
      } else if (j > i) { rijen.slice(i, j).forEach(function (r) { ol.appendChild(zinEl(r)); }); i = j; }
      else { ol.appendChild(zinEl(rijen[i])); i++; }
    }
    return ol;
  }
  function meerKnop(reeks) {
    var knop = h('button', { type: 'button', class: 'zin-meer', text: 'Toon ' + reeks.length + ' zinnen die blijven' });
    knop.addEventListener('click', function () {
      var li = knop.parentNode, ol = li.parentNode, eerste = null;
      reeks.forEach(function (r) { var el = zinEl(r); if (!eerste) eerste = el; ol.insertBefore(el, li); });
      ol.removeChild(li);
      if (eerste) { eerste.setAttribute('tabindex', '-1'); eerste.focus(); }
    });
    return knop;
  }

  // ------------------------------------------------------------------------------------------- de lijst
  function rijEl(opties) {
    return h('button', { type: 'button', class: 'rij' + (opties.klaar ? ' klaar' : ''), 'data-rij': opties.id, 'aria-current': opties.gekozen ? 'true' : null, onclick: opties.kies },
      h('span', { class: 'rij-teken', 'aria-hidden': 'true', text: opties.teken }),
      h('span', { class: 'rij-soort' }, h('span', { text: opties.soort }), opties.rechts),
      h('span', { class: 'rij-titel', text: opties.titel }),
      h('span', { class: 'rij-bij', text: opties.bij }));
  }
  function lijstVolgorde() {
    if (S.weergave === 'dossiers') return S.volgorde.slice();
    var open = openZaken().map(function (z) { return z.id; });
    return (open.length ? [] : ['klaar']).concat(open, beslotenZaken().map(function (z) { return z.id; }));
  }
  function voorbeeldKnop(klasse) {
    return h('button', { type: 'button', class: 'knop' + (klasse ? ' ' + klasse : ''), 'data-actie': 'voorbeeldzaken', onclick: laadVoorbeelden }, 'Laad zes voorbeeldzaken');
  }
  // Zolang de bibliotheek niet beoordeeld is, brengt de kern bij de voorbeelddossiers ook een toets van eisen in.
  function voorbeeldToelichting() {
    return 'De voorbeeldzaken komen naast de zaken die er al zijn en zijn als voorbeeld gemerkt.'
      + (Object.keys(S.kantoor.bibliotheek).length ? '' : ' Omdat de bibliotheek nog niet is beoordeeld, komt er ook een toets van eisen bij.');
  }
  function groepkop(naam, aantal) { return h('p', { class: 'groepkop' }, h('span', { text: naam }), h('span', { text: String(aantal) })); }
  function tekenLijst() {
    leeg(elLijst);
    if (S.weergave === 'dossiers') {
      elLijst.setAttribute('aria-label', 'Dossiers');
      elLijst.appendChild(groepkop('Dossiers', S.volgorde.length));
      S.volgorde.forEach(function (id) {
        var d = S.dossiers[id];
        elLijst.appendChild(rijEl({ id: id, gekozen: S.dossierId === id, teken: '≡',
          soort: organisatie(d) + (Opbouw.dossiers.indexOf(id) >= 0 ? ' · voorbeeld' : ''), rechts: null,
          titel: dossierNaam(d), bij: dossierStatus(d).woord, klaar: false, kies: function () { kiesDossier(id, { toon: true }); } }));
      });
      return;
    }
    elLijst.setAttribute('aria-label', 'Wachtrij');
    var open = openZaken(), besloten = beslotenZaken();
    elLijst.appendChild(groepkop('Open', open.length));
    if (!open.length) {
      elLijst.appendChild(rijEl({ id: 'klaar', gekozen: S.zaakId === null, teken: '✓', soort: 'Wachtrij leeg', rechts: null,
        titel: S.kantoor.zaken.length ? 'Wat de dossiers ontvingen' : 'Nog geen zaken', bij: 'Hier staat wat u kunt doen', klaar: false, kies: function () { kiesZaak(null, { toon: true }); } }));
    }
    open.forEach(function (z) { elLijst.appendChild(zaakRij(z)); });
    if (besloten.length) elLijst.appendChild(groepkop('Afgehandeld', besloten.length));
    besloten.forEach(function (z) { elLijst.appendChild(zaakRij(z)); });
    if (open.length && !voorbeeldGeladen()) elLijst.appendChild(h('div', { class: 'lijst-actie' }, voorbeeldKnop(), h('p', { class: 'bij toelichting', text: voorbeeldToelichting() })));
  }
  function zaakRij(z) {
    var st = statusVan(z), besloten = z.status === 'besloten';
    var rechts = besloten ? label({ klasse: st.klasse, teken: st.teken, woord: z.besluit.uitkomst === 'aangepast' ? 'Andere tekst' : st.woord }, true)
      : openVraag(z) ? label(st, true) : tijdEl(z.herkomst.wanneer);
    return rijEl({ id: z.id, gekozen: S.zaakId === z.id, teken: SOORT[z.soort].teken, soort: SOORT[z.soort].woord + (Opbouw.isVoorbeeld(z) ? ' · voorbeeld' : ''),
      rechts: rechts, titel: zaakTitel(z), bij: zaakVanWie(z), klaar: besloten, kies: function () { kiesZaak(z.id, { toon: true }); } });
  }
  function focusRij() {
    var id = S.weergave === 'dossiers' ? S.dossierId : (S.zaakId === null ? 'klaar' : S.zaakId);
    var rij = elLijst.querySelector('[data-rij="' + id + '"]');
    if (rij) { rij.focus({ preventScroll: true }); rij.scrollIntoView({ block: 'nearest' }); }
  }
  function focusDetail() { var kop = elDetail.querySelector('h1'); if (kop) { kop.setAttribute('tabindex', '-1'); kop.focus(); } }
  function tekenTellers() {
    opId('teller-open').textContent = String(openZaken().length);
    opId('teller-open').setAttribute('aria-label', meervoud(openZaken().length, 'open zaak', 'open zaken'));
    opId('teller-dossiers').textContent = String(S.volgorde.length);
    var voorbeeld = !!S.kantoor.voorbeeld || voorbeeldGeladen();
    opId('merk-voorbeeld').hidden = !voorbeeld;
    opId('uitleg-voorbeeld').hidden = !voorbeeld;
    Array.prototype.forEach.call(document.querySelectorAll('.tab'), function (t) { t.setAttribute('aria-pressed', t.getAttribute('data-weergave') === S.weergave ? 'true' : 'false'); });
  }

  // ------------------------------------------------------------------------------------------- kiezen
  function kiesZaak(id, opties) {
    var o = opties || {};
    S.weergave = 'wachtrij'; S.zaakId = id; S.vak = null;
    if (o.toon) elWerk.setAttribute('data-toon', 'detail');
    teken();
    if (o.toon && smal()) focusDetail(); else focusRij();
  }
  function kiesDossier(id, opties) {
    var o = opties || {};
    S.weergave = 'dossiers'; S.dossierId = id; S.vak = null; S.definitiefFout = null;
    if (o.toon) elWerk.setAttribute('data-toon', 'detail');
    teken();
    if (o.toon && smal()) focusDetail(); else focusRij();
  }
  function eersteDossier() {
    var huidig = Opslag.huidig();
    return S.dossiers[S.dossierId] ? S.dossierId : S.dossiers[huidig] ? huidig : S.volgorde[0] || null;
  }
  function naarWeergave(w) {
    elWerk.setAttribute('data-toon', 'lijst');
    if (w === 'dossiers') kiesDossier(eersteDossier());
    else kiesZaak(S.zaakId !== null && zaakVan(S.zaakId) ? S.zaakId : (openZaken()[0] ? openZaken()[0].id : null));
    if (!elLijst.querySelector('.rij')) elWerk.setAttribute('data-toon', 'detail');
  }
  function stap(richting) {
    var volgorde = lijstVolgorde(), nu_ = S.weergave === 'dossiers' ? S.dossierId : (S.zaakId === null ? 'klaar' : S.zaakId);
    var i = volgorde.indexOf(nu_) + richting;
    if (i < 0 || i >= volgorde.length) return;
    var toon = elWerk.getAttribute('data-toon') === 'detail';
    if (S.weergave === 'dossiers') kiesDossier(volgorde[i], { toon: toon });
    else kiesZaak(volgorde[i] === 'klaar' ? null : volgorde[i], { toon: toon });
  }
  function terugKnop() {
    return h('button', { type: 'button', class: 'knop stil terug', onclick: function () { elWerk.setAttribute('data-toon', 'lijst'); focusRij(); } },
      '← ' + (S.weergave === 'dossiers' ? 'Dossiers' : 'Wachtrij'));
  }

  // ------------------------------------------------------------------------------------------- de zaak
  // Wat nu in beeld is. Verandert daaraan niets, dan hoeft een wijziging uit een ander tabblad het niet te hertekenen.
  function inBeeld() {
    if (S.weergave === 'dossiers') return JSON.stringify([S.dossierId, S.dossiers[S.dossierId] || null, S.kantoor]);
    var z = S.zaakId === null ? null : zaakVan(S.zaakId);
    return JSON.stringify(z ? [z, voortgang(z), dossierVan(z), S.kantoor.bibliotheek] : [S.kantoor, S.volgorde.map(function (id) { return S.dossiers[id]; })]);
  }
  function teken() {
    if (S.zaakId !== null && !zaakVan(S.zaakId)) { S.zaakId = null; S.vak = null; }
    if (S.zaakId === null && openZaken().length) S.zaakId = openZaken()[0].id;
    if (S.weergave === 'dossiers') S.dossierId = eersteDossier();
    tekenTellers(); tekenLijst(); leeg(elDetail);
    S.getekend = inBeeld();
    if (S.weergave === 'dossiers') { elDetail.setAttribute('aria-label', 'Dossier'); tekenDossier(); return; }
    elDetail.setAttribute('aria-label', 'Zaak');
    if (S.zaakId === null) { tekenKlaar(); return; }
    var z = zaakVan(S.zaakId), rol = h('div', { class: 'rol', id: 'rol' });
    rol.appendChild(terugKnop());
    rol.appendChild(h('div', { class: 'zaak-kop' }, label(statusVan(z)),
      h('span', { class: 'zaak-soort' }, SOORT[z.soort].woord, voortgang(z) ? [' · ', h('span', { id: 'voortgang', text: voortgang(z) })] : null,
        Opbouw.isVoorbeeld(z) ? ' · voorbeeld' : null),
      h('h1', { text: zaakTitel(z) })));
    rol.appendChild(waaromEl(z));
    if (z.vragen && z.vragen.length) rol.appendChild(vragenEl(z));
    rol.appendChild(h('section', { class: 'blok', id: 'blok-verschil' }));
    rol.appendChild(h('section', { class: 'blok' }, h('h2', { text: 'Spoor' }), spoorEl(z)));
    elDetail.appendChild(rol);
    elDetail.appendChild(h('div', { class: 'vak', id: 'vak' }));
    tekenVerschil(); tekenVak();
  }

  function feit(dl, naam, waarde) { if (waarde == null || waarde === '') return; dl.appendChild(h('dt', { text: naam })); dl.appendChild(h('dd', null, waarde)); }
  // De vaktermen met de uitleg en de vindplaats van de kern, één klik diep.
  function begrippenEl(ids) {
    return h('span', { class: 'begrippen' }, ids.map(function (id) {
      var b = N.begrippen.filter(function (x) { return x.id === id; })[0];
      return b ? h('details', { class: 'begrip' }, h('summary', { text: 'Wat is ' + (id === 'kantoor' ? 'het Kantoor' : b.naam) + '?' }),
        h('p', { class: 'uitleg', text: b.uitleg }), h('p', { class: 'bij', text: 'Bron: ' + b.bron })) : null;
    }));
  }
  function uniek(lijst) { return lijst.filter(function (x, i) { return x && lijst.indexOf(x) === i; }); }
  function niveauEl(niveau, d) {
    if (!niveau) return null;
    var uit = [h('span', { class: 'niveau-zin', text: 'SEAL-' + niveau + '. ' + N.namen.niveau[niveau] })];
    var n = d && d.niveau.geldend === niveau ? d.niveau : null;
    if (n) {
      if (n.voorlopig) uit.push(' ', label({ klasse: 'let-op', teken: '!', woord: 'Voorlopig' }, true));
      var door_ = uniek(n.bepaaldDoor.map(function (v) { return v.label; }));
      uit.push(h('details', { class: 'waarom-niveau' }, h('summary', { text: 'Waarom dit niveau?' }),
        door_.length ? h('p', { class: 'uitleg', text: 'Bepaald door: ' + door_.join('; ') + '.' }) : null,
        h('ul', { class: 'uitleg punten' }, uniek(n.stappen.map(function (s) { return s.uitleg; })).map(function (u) { return h('li', { text: u }); })),
        begrippenEl(['k', 'd'].concat(/BSN/.test(door_.join(' ')) ? ['bsn'] : []))));
    }
    uit.push(begrippenEl(['seal']));
    return uit;
  }
  function waaromEl(z) {
    var d = dossierVan(z), w = wijzigingVan(z), c = z.context, s = z.herkomst.signaal, sectie = h('section', { class: 'blok', id: 'blok-waarom' }, h('h2', { text: 'Waarom' }));
    sectie.appendChild(h('p', { class: 'reden', text: s ? s.samenvatting : z.voorstel.reden }));
    var van = h('p', { class: 'reden-van' });
    if (z.herkomst.van === 'wetwacht') erbij(van, ['Gemeld door Wetwacht, ', tijdEl(z.herkomst.wanneer), '. Wetwacht stelt alleen voor; u beslist.']);
    else erbij(van, [z.herkomst.wie + (w ? ', ' + ROL[w.door.rol] : '') + ' (opgegeven naam, niet gecontroleerd), ', tijdEl(z.herkomst.wanneer)]);
    sectie.appendChild(van);
    var dl = h('dl', { class: 'feiten' });
    if (s) {
      feit(dl, 'Wet of uitspraak', s.titel);
      feit(dl, 'Vindplaats', s.vindplaats);
      feit(dl, 'Datum', s.datum);
    } else feit(dl, 'Soort reden', REDENSOORT[z.voorstel.redenSoort] || z.voorstel.redenSoort);
    if (z.soort === 'eis-toevoegen' && z.voorstel.eis) feit(dl, 'Bron', z.voorstel.eis.bron || 'Geen bron opgegeven');
    if (z.soort === 'eis-weghalen' || z.soort === 'ter-kennisname') {
      var id = z.voorstel.eisIds[0], e = eisIn(d, id);
      if (e) { feit(dl, 'Bron van de eis', e.bron); feit(dl, 'Waarom de eis er is', redenVanEis(e)); }
    }
    if (c && z.herkomst.van === 'dossier') {
      feit(dl, 'Aankoop', c.aankoop);
      feit(dl, 'Organisatie', c.organisatie);
      feit(dl, 'Soort inkoop', c.tendersoortNaam);
      feit(dl, 'Niveau', niveauEl(c.niveau, d));
    }
    sectie.appendChild(dl);
    return sectie;
  }
  function vragenEl(z) {
    var sectie = h('section', { class: 'blok', id: 'blok-vragen' }, h('h2', { text: 'Vragen van het Kantoor' }));
    z.vragen.forEach(function (v) {
      var vak = h('div', { class: 'wijziging' });
      vak.appendChild(h('p', null, h('strong', { text: 'Vraag: ' }), v.vraag));
      vak.appendChild(h('p', { class: 'bij' }, v.door.wie + ', ', tijdEl(v.door.wanneer)));
      if (v.antwoord) {
        vak.appendChild(h('p', { class: 'antwoord' }, h('strong', { text: 'Antwoord: ' }), v.antwoord.tekst));
        vak.appendChild(h('p', { class: 'bij' }, v.antwoord.door.wie + ', ' + ROL[v.antwoord.door.rol] + ', ', tijdEl(v.antwoord.door.wanneer)));
      } else vak.appendChild(h('p', { class: 'antwoord' }, label(z.status === 'open' ? GEVRAAGD : { klasse: '', teken: '–', woord: 'Niet beantwoord' }, true)));
      sectie.appendChild(vak);
    });
    return sectie;
  }
  function eisIn(d, eisId) {
    var e = d ? d.eisen.filter(function (x) { return x.id === eisId; })[0] : null;
    return e || bib()[eisId] || null;
  }
  // De reden waarom de eis er is, staat in de bibliotheek; in het dossier is ze overschreven zodra iemand de eis weghaalt.
  function redenVanEis(e) { return e.regel === 'wijziging' && bib()[e.id] ? bib()[e.id].reden : e.reden; }

  function versieRegel(eisId, versie) {
    var st = S.kantoor.bibliotheek[eisId];
    if (st && st.eis) return 'Tekst van het Kantoor, ' + tijd(st.sinds);
    return 'Tekst uit de bibliotheek, versie ' + (versie || N.bundel);
  }
  function ledenEl(leden) { return h('ol', { class: 'leden' }, leden.map(function (t) { return h('li', { text: t }); })); }
  function tekenVerschil() {
    var el = opId('blok-verschil');
    if (!el) return;
    leeg(el);
    var z = zaakVan(S.zaakId), w = wijzigingVan(z), c = S.vak && S.vak.uitkomst === 'aangepast' ? S.vak : null;
    var andereTekst = z.status === 'besloten' && z.besluit.uitkomst === 'aangepast' && z.besluit.eis;
    var versie = z.context ? z.context.tekstversie : null;
    var kader = h('div', { class: 'verschil' }), kop = function (titel, bij) { kader.appendChild(h('div', { class: 'verschil-kop' }, h('strong', { text: titel }), h('span', { class: 'bij', text: bij }))); };
    el.appendChild(h('h2', { text: 'Verschil' }));
    el.appendChild(kader);

    if (z.soort === 'eis-toevoegen' && z.voorstel.eis) {
      var voorstel = z.voorstel.eis.tekst, indiener = 'Tekst van de indiener' + (w ? ', ' + tijd(w.door.wanneer) : '');
      if (c) { kop('Voorstel van de indiener naar uw tekst', indiener); kader.appendChild(zinnenEl(verschil(voorstel, ledenUit(c.tekst)))); }
      else if (andereTekst) { kop('Voorstel van de indiener naar de tekst van het Kantoor', indiener); kader.appendChild(zinnenEl(verschil(voorstel, z.besluit.eis.tekst))); }
      else { kop('Nieuwe eis in het contract', indiener); kader.appendChild(zinnenEl(verschil([], voorstel))); }
      return;
    }
    if (z.soort === 'eis-weghalen' || z.soort === 'ter-kennisname') {
      var eis = zaakEis(z);
      kop(z.soort === 'ter-kennisname' ? 'Deze eis is voor deze tender weggehaald' : 'Deze eis gaat uit het contract', versieRegel(z.voorstel.eisIds[0], versie));
      kader.appendChild(eis ? zinnenEl(verschil(eis.tekst, [])) : h('p', { class: 'verschil-leeg', text: 'Deze eis staat niet in de bibliotheek: ' + z.voorstel.eisIds[0] }));
      return;
    }
    if (z.soort === 'eis-wijzigen') {
      var mogelijk = z.status === 'open' ? aanpasbaar(z) : null, nu_ = zaakEis(z);
      if (c && mogelijk) { kop((nu_ ? nu_.titel : 'De eis') + ': oude naar nieuwe tekst', versieRegel(z.voorstel.eisIds[0], versie)); kader.appendChild(zinnenEl(verschil(mogelijk.basis.tekst, ledenUit(c.tekst)))); }
      else if (andereTekst) { kop((nu_ ? nu_.titel : 'De eis') + ': oude naar nieuwe tekst', 'Oude tekst: versie ' + (versie || N.bundel)); kader.appendChild(zinnenEl(verschil(nu_ ? nu_.tekst : [], z.besluit.eis.tekst))); }
      else {
        kop((nu_ ? nu_.titel : 'De eis') + ': de tekst van nu', nu_ ? versieRegel(z.voorstel.eisIds[0], versie) : '');
        if (nu_) kader.appendChild(h('div', { class: 'verschil-tekst' }, ledenEl(nu_.tekst)));
        kader.appendChild(h('p', { class: 'verschil-leeg', text: 'Het signaal stelt zelf geen nieuwe tekst voor.' }));
      }
      return;
    }
    if (z.soort === 'niveau-verlagen') {
      kop('Ander niveau dan de regels geven', '');
      kader.appendChild(zinnenEl([{ soort: 'weg', tekst: 'Niveau ' + z.voorstel.van + ': ' + N.namen.niveau[z.voorstel.van], lid: 1, eerste: false },
        { soort: 'nieuw', tekst: 'Niveau ' + z.voorstel.naar + ': ' + N.namen.niveau[z.voorstel.naar], lid: 1, eerste: false }]));
      return;
    }
    kop('Geen verschil in tekst', '');
    kader.appendChild(h('p', { class: 'verschil-leeg', text: 'Deze zaak vraagt of de eisen rechtmatig zijn. De teksten veranderen niet.' }));
    el.appendChild(begrippenEl(['rechtmatig', 'bibliotheek']));
    el.appendChild(h('details', { class: 'blok' }, h('summary', { text: 'Toon de eisen' }),
      h('ul', { class: 'verschil eisenlijst' }, z.voorstel.eisIds.map(function (id) {
        var e = bib()[id];
        return h('li', null, h('details', null, h('summary', { text: eisTitel(id) }), e ? [ledenEl(e.tekst), h('p', { class: 'bij', text: 'Bron: ' + e.bron })] : null));
      }))));
  }

  // ------------------------------------------------------------------------------------------- het spoor
  function gebeurtenis(stip, teken_, kop, wanneer, regels) {
    return h('li', null, h('span', { class: 'stip ' + stip, 'aria-hidden': 'true', text: teken_ }),
      h('div', null, h('p', { class: 'spoor-kop' }, kop, wanneer ? [' ', tijdEl(wanneer)] : null), regels));
  }
  function regel(tekst, citaat) { return h('p', { class: 'spoor-tekst' + (citaat ? ' citaat' : ''), text: tekst }); }
  function poortRegels(d) {
    if (d.status === 'definitief') return [regel('Dit dossier is definitief.')];
    if (d.poort.mag) return [regel('Het dossier kan nu definitief worden.')];
    return [regel('Het dossier kan nog niet definitief worden:')].concat(d.poort.redenen.filter(function (r) { return r.blokkeert; }).map(function (r) { return regel(r.tekst); }));
  }
  function spoorEl(z) {
    var ol = h('ol', { class: 'spoor' }), d = dossierVan(z), w = wijzigingVan(z), b = z.besluit, st;
    if (w) ol.appendChild(gebeurtenis('', WIJZIGING[w.soort].teken, 'Voorgesteld door ' + w.door.wie + ', ' + ROL[w.door.rol], w.door.wanneer, [regel(w.reden, true)]));
    ol.appendChild(gebeurtenis('', '→', z.herkomst.van === 'wetwacht' ? 'Gemeld door Wetwacht' : 'Naar het Kantoor gestuurd door ' + z.herkomst.wie, z.herkomst.wanneer, null));
    (z.vragen || []).forEach(function (v) {
      ol.appendChild(gebeurtenis('let-op', '?', 'Teruggestuurd met een vraag door ' + v.door.wie, v.door.wanneer, [regel(v.vraag, true)]));
      if (v.antwoord) ol.appendChild(gebeurtenis('', '↩', 'Beantwoord door ' + v.antwoord.door.wie, v.antwoord.door.wanneer, [regel(v.antwoord.tekst, true)]));
    });
    if (z.status === 'ingetrokken') { ol.appendChild(gebeurtenis('', '↩', 'De indiener trok de wijziging in', null, null)); return ol; }
    if (!b) { ol.appendChild(gebeurtenis('', '○', openVraag(z) ? 'Wacht op het antwoord van de indiener' : 'Wacht op een besluit van het Kantoor', null, null)); return ol; }
    st = woorden(z, b.uitkomst);
    var regels = [regel(b.reden, true), regel('Geldt voor: ' + BEREIK[b.bereik].toLowerCase() + '. ' + gevolgZin(z.gevolg))];
    regels.push(regel(versieBijBesluit(z)));
    ol.appendChild(gebeurtenis(st.klasse, st.teken, st.woord + ' door ' + b.door.wie + ', ' + ROL[b.door.rol] + ' (opgegeven naam)', b.door.wanneer, regels));
    if (d) {
      var ww = d.wijzigingen.filter(function (x) { return x.zaakId === z.id; })[0];
      var rechtmatig = d.eisen.some(function (e) { return e.rechtmatigheid.zaakId === z.id && e.rechtmatigheid.status === 'rechtmatig'; });
      var ontvangen = ww && (ww.status === 'goedgekeurd' || ww.status === 'afgewezen') ? 'Wijziging ' + ww.id + ' staat er nu als: ' + WSTATUS[ww.status].woord.toLowerCase() + '.'
        : (rechtmatig ? 'Door deze zaak zijn er eisen rechtmatig in dit dossier.' : null);
      var pst = dossierStatus(d);
      ol.appendChild(gebeurtenis(pst.klasse, pst.teken, 'Ontvangen in dossier ' + dossierNaam(d) + ', ' + organisatie(d), ontvangstTijd(d, b), (ontvangen ? [regel(ontvangen)] : []).concat(poortRegels(d))));
    }
    S.volgorde.forEach(function (id) {
      var ander = S.dossiers[id];
      if (d && ander.id === d.id) return;
      var raak = z.gevolg.bibliotheek.filter(function (a) {
        return ander.bibliotheekstand[a.eisId] && ander.bibliotheekstand[a.eisId].zaakId === z.id && ander.eisen.some(function (e) { return e.id === a.eisId && e.status === 'gekozen'; });
      });
      if (!raak.length) return;
      ol.appendChild(gebeurtenis('', '↓', 'Overgenomen in dossier ' + dossierNaam(ander) + ', ' + organisatie(ander), ontvangstTijd(ander, b),
        [regel(raak.length === 1 ? '"' + eisTitel(raak[0].eisId) + '" ' + ACTIE[raak[0].actie] + '.' : 'Eisen uit deze zaak gelden in dit dossier.')]));
    });
    return ol;
  }
  function ontvangstTijd(d, b) {
    var r = d.logboek.filter(function (x) { return x.actie === 'besluit-verwerkt' && x.wanneer >= b.door.wanneer; })[0];
    return r ? r.wanneer : null;
  }
  function gevolgZin(gevolg) {
    var acties = gevolg.bibliotheek;
    if (!acties.length) return 'In de bibliotheek verandert niets.';
    if (acties.length === 1) return 'In de bibliotheek: "' + eisTitel(acties[0].eisId) + '" ' + ACTIE[acties[0].actie] + '.';
    return 'In de bibliotheek: de eisen uit deze zaak ' + uniek(acties.map(function (a) { return ACTIE_MEER[a.actie]; })).join(' en ') + '.';
  }
  // Bij welke versie van de eistekst hoort dit besluit? De kern legt dat niet vast; dit volgt uit de stand van het Kantoor.
  function versieBijBesluit(z) {
    var later = [];
    z.voorstel.eisIds.forEach(function (id) {
      var st = S.kantoor.bibliotheek[id];
      if (st && st.eis && st.zaakId !== z.id && st.sinds > z.besluit.door.wanneer) later.push('"' + eisTitel(id) + '"');
    });
    return 'Eistekst bij dit besluit: versie ' + (z.context ? z.context.tekstversie : N.bundel) + '.' + (later.length ? ' Let op: daarna kreeg ' + later.join(' en ') + ' een nieuwe tekst.' : '');
  }

  // ------------------------------------------------------------------------------------------- het besluitvak
  function conceptSleutel(z) { return [z.id, z.herkomst.wanneer, z.herkomst.dossierId || z.herkomst.signaalId].join('|'); }
  function nieuwConcept(z) { return { zaakId: z.id, sleutel: conceptSleutel(z), uitkomst: null, bereik: 'alleen-deze-tender', reden: '', tekst: null, bron: '', titel: '', hoofdstuk: '', fout: null }; }
  function openVak(uitkomst, blijfOpKeuze) {
    if (S.weergave !== 'wachtrij' || S.zaakId === null) return;
    var z = zaakVan(S.zaakId), mogelijk;
    if (!z || z.status !== 'open' || !kan(z, uitkomst)) return;
    var c = S.concepten[conceptSleutel(z)] || (S.concepten[conceptSleutel(z)] = nieuwConcept(z));
    c.uitkomst = uitkomst; c.fout = null;
    if (uitkomst === 'aangepast' && c.tekst === null) {
      mogelijk = aanpasbaar(z);
      c.tekst = mogelijk.basis.tekst.join('\n\n'); c.bron = mogelijk.basis.bron || ''; c.titel = mogelijk.basis.titel; c.hoofdstuk = mogelijk.basis.hoofdstuk || '';
    }
    S.vak = c;
    elWerk.setAttribute('data-toon', 'detail');
    tekenVak(); tekenVerschil();
    // Een toets zet de cursor in het veld; wie met de pijltjes door de uitkomsten loopt, blijft op de keuze staan.
    var veld = blijfOpKeuze ? opId('vak').querySelector('input[name="uitkomst"]:checked') : opId(uitkomst === 'aangepast' ? 'vak-tekst' : 'vak-reden');
    if (veld) veld.focus();
    if (uitkomst === 'aangepast') { var blok = opId('blok-verschil'); if (blok) blok.scrollIntoView({ block: 'start' }); }
  }
  function sluitVak() {
    if (!S.vak) return;
    S.vak = null;
    teken();
    if (smal()) { var knop = opId('vak') && opId('vak').querySelector('button'); if (knop) knop.focus(); } else focusRij();
  }
  function knopMetToets(st, klik) { return h('button', { type: 'button', class: 'knop', onclick: klik }, st.knop, ' ', h('kbd', { text: st.toets })); }
  function tekenVak() {
    var el = opId('vak');
    if (!el) return;
    leeg(el);
    var z = zaakVan(S.zaakId), c = S.vak;
    if (z.status === 'ingetrokken') { el.appendChild(h('div', { class: 'vak-dicht' }, h('p', { text: 'De indiener trok deze wijziging in; er valt niets te besluiten.' }))); return; }
    if (z.status === 'besloten') {
      el.appendChild(h('div', { class: 'vak-dicht' }, h('p', null, 'Dit besluit ligt vast: ' + woorden(z, z.besluit.uitkomst).woord.toLowerCase() + ' door ' + z.besluit.door.wie + ', ', tijdEl(z.besluit.door.wanneer), '.')));
      return;
    }
    var mogelijk = UITKOMSTEN.filter(function (u) { return kan(z, u); });
    if (!c) {
      el.appendChild(h('div', { class: 'vak-dicht' },
        mogelijk.map(function (u) { return knopMetToets(woorden(z, u), function () { openVak(u); }); }),
        h('p', { class: 'bij', text: openVraag(z) ? 'Uw vraag staat open. U kunt ook nu al besluiten.' : 'Een toets opent het besluitvak. Vastleggen vraagt een reden.' })));
      return;
    }
    var form = h('form', { class: 'vak-open', novalidate: true, onsubmit: function (ev) { ev.preventDefault(); legVast(); } });
    form.appendChild(h('h2', { text: (c.uitkomst === 'terug-met-vraag' ? 'Vraag bij: ' : 'Besluit over: ') + zaakTitel(z) }));

    var uitkomsten = h('fieldset', { class: 'keuze' }, h('legend', { text: 'Uitkomst' }));
    mogelijk.forEach(function (u) {
      uitkomsten.appendChild(h('label', null, h('input', { type: 'radio', name: 'uitkomst', value: u, checked: c.uitkomst === u, onchange: function () { openVak(u, true); } }),
        u === 'aangepast' ? 'Goedkeuren met andere tekst' : woorden(z, u).knop));
    });
    var keuzes = h('div', { class: 'keuzes' }, uitkomsten);
    form.appendChild(keuzes);

    // Het bereik: de kern bepaalt of er iets te kiezen valt. Twee proeven; geven ze hetzelfde bereik, dan ligt het vast.
    // Het bereik hangt niet van de tekst af; daarom gaat de proef bij "andere tekst" met een proeftekst.
    if (c.uitkomst !== 'terug-met-vraag') {
      var eis = c.uitkomst === 'aangepast' ? PROEFEIS : null;
      var een = proef(z, c.uitkomst, 'alleen-deze-tender', eis), twee_ = proef(z, c.uitkomst, 'bibliotheek', eis);
      // Kiezen kan alleen als het bereik iets verandert; bij een afwijzing is het gevolg in beide gevallen hetzelfde.
      if (!een.fout && !twee_.fout && JSON.stringify(een.gevolg) !== JSON.stringify(twee_.gevolg)) {
        var bereik = h('fieldset', { class: 'keuze' }, h('legend', { text: 'Geldt voor' }));
        ['alleen-deze-tender', 'bibliotheek'].forEach(function (b) {
          bereik.appendChild(h('label', null, h('input', { type: 'radio', name: 'bereik', value: b, checked: c.bereik === b, onchange: function () { c.bereik = b; tekenGevolg(); } }), BEREIK[b]));
        });
        keuzes.appendChild(bereik);
      } else if (!een.fout && !twee_.fout && een.besluit.bereik === twee_.besluit.bereik) {
        c.bereik = een.besluit.bereik;                   // de kern legt het bereik zelf vast
        keuzes.appendChild(h('p', { class: 'keuze-vast' }, h('span', { text: 'Geldt voor' }), BEREIK[c.bereik]));
      } else c.bereik = 'alleen-deze-tender';
    }

    if (c.uitkomst === 'aangepast') {
      form.appendChild(h('div', { class: 'veld' }, h('label', { for: 'vak-tekst', text: 'Tekst van de eis "' + c.titel + '". Een lege regel begint een nieuw lid. Het verschil staat hierboven.' }),
        h('textarea', { id: 'vak-tekst', rows: '5', spellcheck: 'true', 'aria-describedby': 'fout-tekst', oninput: function (ev) { c.tekst = ev.target.value; later(function () { tekenVerschil(); tekenGevolg(); }); } }),
        h('p', { class: 'veldfout', id: 'fout-tekst', role: 'alert' })));
      form.appendChild(h('details', { class: 'veld' }, h('summary', { text: 'Bron van de eis: ' + (c.bron || 'geen bron opgegeven') }),
        h('input', { type: 'text', id: 'vak-bron', 'aria-label': 'Bron van de eis', value: c.bron, oninput: function (ev) { c.bron = ev.target.value; } })));
    }
    form.appendChild(h('div', { class: 'veld' }, h('label', { for: 'vak-reden', text: c.uitkomst === 'terug-met-vraag' ? 'Uw vraag aan de indiener (verplicht)' : 'Reden (verplicht, komt in het spoor)' }),
      h('textarea', { id: 'vak-reden', rows: '2', spellcheck: 'true', 'aria-describedby': 'fout-reden', placeholder: woorden(z, c.uitkomst).voorbeeld, oninput: function (ev) { c.reden = ev.target.value; if (c.fout) { c.fout = null; toonFout(); } } }),
      h('p', { class: 'veldfout', id: 'fout-reden', role: 'alert' })));
    form.appendChild(h('div', { class: 'gevolg', id: 'gevolg', 'aria-live': 'polite' }));
    form.appendChild(h('div', { class: 'vak-knoppen' },
      h('button', { type: 'submit', class: 'knop vol' + (c.uitkomst === 'afgewezen' ? ' af' : ''), id: 'vak-leg' }, woorden(z, c.uitkomst).leg, ' ', h('kbd', { text: 'Ctrl' }), h('kbd', { text: 'Enter' })),
      h('button', { type: 'button', class: 'knop', onclick: sluitVak }, 'Annuleer ', h('kbd', { text: 'Esc' })),
      h('span', { class: 'vak-naam' }, h('label', { for: 'vak-naam', text: 'Opgegeven naam' }),
        h('input', { type: 'text', id: 'vak-naam', value: S.naamKantoor, autocomplete: 'off', 'aria-describedby': 'fout-algemeen', oninput: function (ev) { S.naamKantoor = ev.target.value; } }))));
    form.appendChild(h('p', { class: 'veldfout', id: 'fout-algemeen', role: 'alert' }));
    el.appendChild(form);
    opId('vak-reden').value = c.reden;
    if (opId('vak-tekst')) opId('vak-tekst').value = c.tekst;
    tekenGevolg(); toonFout();
  }
  var wacht = null;
  function later(f) { window.clearTimeout(wacht); wacht = window.setTimeout(f, 120); }

  function tekenGevolg() {
    var el = opId('gevolg'), c = S.vak;
    if (!el || !c) return;
    leeg(el);
    var z = zaakVan(c.zaakId), p = proef(z, c.uitkomst, c.bereik, eisUitConcept(c)), ul = h('ul');
    el.appendChild(h('h3', { text: 'Wat dit besluit verandert' }));
    if (p.fout) { el.appendChild(h('p', { text: 'Dit besluit kan zo nog niet worden vastgelegd. ' + p.fout.message })); return; }
    if (c.uitkomst === 'terug-met-vraag') {
      ul.appendChild(h('li', { text: 'De zaak blijft open. De vraag komt in het dossier en dat kan niet definitief worden tot de indiener antwoordt.' }));
      el.appendChild(ul);
      return;
    }
    ul.appendChild(h('li', { text: gevolgZin(p.gevolg) }));
    var raak = p.dossiers.filter(function (paar) { return geraakt(paar, p.gevolg); });
    if (!raak.length) ul.appendChild(h('li', { text: 'In geen dossier verandert iets.' }));
    raak.forEach(function (paar) {
      var blok = blokkades(paar.na)[0];
      ul.appendChild(h('li', { text: dossierNaam(paar.na) + ', ' + organisatie(paar.na) + ': ' + Kern.verschil(paar.voor, paar.na).zin +
        (blok ? ' Nog niet definitief: ' + blok.tekst : '') }));
    });
    el.appendChild(ul);
  }
  function toonFout() {
    var c = S.vak, veld, melding;
    ['fout-reden', 'fout-tekst', 'fout-algemeen'].forEach(function (id) { var m = opId(id); if (m) m.textContent = ''; });
    ['vak-reden', 'vak-tekst', 'vak-naam'].forEach(function (id) { var v = opId(id); if (v) v.setAttribute('aria-invalid', 'false'); });
    if (!c || !c.fout) return;
    veld = opId({ reden: 'vak-reden', tekst: 'vak-tekst', naam: 'vak-naam' }[c.fout.veld]);
    melding = opId({ reden: 'fout-reden', tekst: 'fout-tekst' }[c.fout.veld] || 'fout-algemeen');
    if (veld) veld.setAttribute('aria-invalid', 'true');
    if (melding) { melding.textContent = c.fout.tekst; melding.scrollIntoView({ block: 'nearest' }); }
  }
  function legVast() {
    var c = S.vak;
    if (!c) return;
    var wanneer = nu(), vers = Opslag.leesKantoor(), kantoor, uitkomst = c.uitkomst;
    var z = vers.zaken.filter(function (x) { return x.id === c.zaakId; })[0];
    try {
      if (!z || conceptSleutel(z) !== c.sleutel) throw new Error('Deze zaak staat niet meer in de opslag. Sluit het besluitvak.');
      kantoor = Kern.besluitKantoor(vers, z.id, { uitkomst: uitkomst, reden: c.reden, bereik: c.bereik, eis: eisUitConcept(c),
        door: { wie: S.naamKantoor, rol: 'kantoor', functie: 'jurist van het Kantoor', wanneer: wanneer } });
    } catch (e) {
      // De kern weigert: de melding van de kern komt bij het veld, de invoer blijft staan.
      c.fout = { veld: e.code === 'reden-verplicht' ? 'reden' : e.code === 'tekst-verplicht' ? 'tekst' : e.code === 'door-ongeldig' ? 'naam' : 'algemeen', tekst: e.message || String(e) };
      toonFout();
      var veld = opId({ reden: 'vak-reden', tekst: 'vak-tekst', naam: 'vak-naam' }[c.fout.veld] || 'vak-leg');
      if (veld) veld.focus();
      return;
    }
    Opslag.schrijfKantoor(kantoor);
    delete S.concepten[c.sleutel];
    S.vak = null;
    lees(true, wanneer);                               // de dossiers krijgen het besluit en worden bewaard
    // Door naar de volgende zaak waar u iets mee kunt; wat op een antwoord wacht komt daarna.
    var plek = kantoor.zaken.map(function (x) { return x.id; }), hier = plek.indexOf(z.id), open = openZaken();
    var vrij = open.filter(function (x) { return x.id !== z.id && !openVraag(x); });
    var volgende = vrij.filter(function (x) { return plek.indexOf(x.id) > hier; })[0] || vrij[0] || open[0] || null;
    S.zaakId = volgende ? volgende.id : null;
    teken();
    omroep((uitkomst === 'terug-met-vraag' ? 'De vraag is gestuurd. ' : 'Besluit vastgelegd: ' + woorden(z, uitkomst).woord.toLowerCase() + '. ') + (open.length ? 'Nog ' + meervoud(open.length, 'open zaak', 'open zaken') + '.' : 'De wachtrij is leeg.'));
    // De focus springt naar de volgende zaak, niet terug naar het begin van de pagina.
    if (smal()) focusDetail(); else focusRij();
    var rol = opId('rol'); if (rol) rol.scrollTop = 0;
  }

  // ------------------------------------------------------------------------------------------- wachtrij leeg
  function wijzigingWat(w) { return w.eis ? w.eis.titel : w.eisId ? eisTitel(w.eisId) : w.naar ? 'niveau ' + w.naar : ''; }
  function blokkades(d) { return d.poort.redenen.filter(function (r) { return r.blokkeert; }); }
  function dossierKaart(d) {
    var kaart = h('li', { class: 'kaart', 'data-dossier': d.id });
    kaart.appendChild(h('div', { class: 'kaart-kop' }, h('strong', { text: dossierNaam(d) + ', ' + organisatie(d) }), label(dossierStatus(d), true)));
    d.wijzigingen.forEach(function (w) { kaart.appendChild(h('p', { text: WIJZIGING[w.soort].woord + (wijzigingWat(w) ? ' "' + wijzigingWat(w) + '"' : '') + ': ' + WSTATUS[w.status].woord.toLowerCase() + '.' })); });
    if (d.status !== 'definitief' && !d.poort.mag) kaart.appendChild(h('ul', { class: 'punten' }, blokkades(d).map(function (r) { return h('li', { text: r.tekst }); })));
    kaart.appendChild(h('p', null, h('button', { type: 'button', class: 'linkknop', onclick: function () { kiesDossier(d.id, { toon: true }); } }, 'Open dit dossier')));
    return kaart;
  }
  function voorbeeldKantoorActie() {
    return h('div', { class: 'demo' },
      h('p', null, h('span', { class: 'label', text: 'demo' }), ' ',
        h('button', { type: 'button', class: 'knop stil', 'data-actie': 'voorbeeld-kantoor', onclick: voorbeeldKantoor }, 'Gebruik het voorbeeld-Kantoor')),
      h('p', { class: 'bij', text: 'Een voorbeeldjurist keurt dan de bibliotheek goed. Geen echt besluit.' }));
  }
  function voorbeeldActies() {
    var zaken = !voorbeeldGeladen(), leegKantoor = !S.kantoor.zaken.length;
    if (!zaken && !leegKantoor) return null;
    return h('div', { class: 'blok' },
      zaken ? h('div', { class: 'acties' }, voorbeeldKnop('vol')) : null,
      zaken ? h('p', { class: 'bij toelichting', text: voorbeeldToelichting() }) : null,
      leegKantoor ? voorbeeldKantoorActie() : null);
  }
  function tekenKlaar() {
    var rol = h('div', { class: 'rol', id: 'rol' }), leegKantoor = !S.kantoor.zaken.length;
    rol.appendChild(terugKnop());
    rol.appendChild(h('div', { class: 'zaak-kop' }, label({ klasse: 'goed', teken: '✓', woord: 'Wachtrij leeg' }), h('h1', { text: leegKantoor ? 'Nog geen zaken' : 'Wat de dossiers ontvingen' })));
    rol.appendChild(h('p', { class: 'blok', text: leegKantoor || S.kantoor.zaken.every(function (z) { return z.herkomst.van === 'voorbeeld'; })
      ? 'Een zaak verschijnt hier vanzelf zodra een ambtenaar iets instuurt, ook vanuit een ander tabblad.'
      : 'Er wacht niets op u. Elk besluit staat bij de zaak in het spoor en is bij de dossiers bezorgd.' }));
    erbij(rol, voorbeeldActies());
    rol.appendChild(begrippenEl(['kantoor']));
    if (S.volgorde.length) rol.appendChild(h('ul', { class: 'kaarten' }, S.volgorde.map(function (id) { return dossierKaart(S.dossiers[id]); })));
    elDetail.appendChild(rol);
  }

  // ------------------------------------------------------------------------------------------- dossiers (organisatie)
  function download(id) {
    var d = S.dossiers[id];                            // hetzelfde dossier als op het scherm en in het sjabloon
    var bestand = Kern.exporteer(Kern.maakDocument(d), 'docx');
    var url = URL.createObjectURL(new Blob([bestand.inhoud], { type: bestand.mime }));
    var a = h('a', { href: url, download: bestand.naam });
    document.body.appendChild(a); a.click(); a.remove();
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 10000);
    omroep(bestand.naam + ' is gedownload.');
  }
  function tekenDossier() {
    var d = S.dossiers[S.dossierId], rol = h('div', { class: 'rol', id: 'rol' });
    rol.appendChild(terugKnop());
    if (!d) {
      rol.appendChild(h('div', { class: 'zaak-kop' }, h('h1', { text: 'Nog geen dossiers' })));
      rol.appendChild(h('p', { class: 'blok', text: 'Een dossier verschijnt hier zodra een ambtenaar er een begint in een van de andere schermen.' }));
      erbij(rol, voorbeeldActies());
      elDetail.appendChild(rol);
      return;
    }
    var doc = Kern.maakDocument(d, { delen: [] });
    rol.appendChild(h('div', { class: 'zaak-kop' }, label(dossierStatus(d)),
      h('span', { class: 'zaak-soort', text: organisatie(d) + (Opbouw.dossiers.indexOf(d.id) >= 0 ? ' · voorbeeld' : '') }), h('h1', { text: dossierNaam(d) })));

    var poort = h('section', { class: 'blok', id: 'blok-poort' }, h('h2', { text: 'Mag dit definitief worden?' }));
    var blokkeert = blokkades(d), letOp = d.poort.redenen.filter(function (r) { return !r.blokkeert; });
    var acties = h('div', { class: 'acties' });
    var word = function (klasse) { return h('button', { type: 'button', class: 'knop' + klasse, id: 'knop-word', onclick: function () { download(d.id); } }, d.status === 'definitief' ? 'Download Word' : 'Download Word (concept)'); };
    if (d.status === 'definitief') {
      var regel_ = d.logboek.filter(function (r) { return r.actie === 'definitief'; })[0];
      poort.appendChild(h('p', { text: regel_ ? regel_.tekst : 'Dit dossier is definitief.' }));
      acties.appendChild(word(' vol'));
    } else if (d.poort.mag) {
      poort.appendChild(h('p', { text: 'Ja. Niets houdt het tegen.' }));
      acties.appendChild(h('button', { type: 'button', class: 'knop vol', id: 'knop-definitief', onclick: function () { maakDefinitief(d.id); } }, 'Maak dossier definitief'));
      acties.appendChild(word(''));
      acties.appendChild(h('span', { class: 'vak-naam', style: 'margin-left:0' }, h('label', { for: 'naam-organisatie', text: 'Opgegeven naam' }),
        h('input', { type: 'text', id: 'naam-organisatie', value: S.naamOrganisatie, autocomplete: 'off', 'aria-describedby': 'fout-definitief', oninput: function (ev) { S.naamOrganisatie = ev.target.value; } })));
    } else {
      poort.appendChild(h('p', { text: 'Nog niet. Dit houdt het tegen:' }));
      poort.appendChild(h('ul', { class: 'punten', id: 'redenen' }, blokkeert.map(function (r) { return h('li', { text: r.tekst }); })));
      var open = openZaken().filter(function (z) { return z.herkomst.dossierId === d.id; })[0];
      if (open) acties.appendChild(h('button', { type: 'button', class: 'knop', id: 'knop-zaak', onclick: function () { kiesZaak(open.id, { toon: true }); } }, 'Bekijk de zaak in de wachtrij'));
      acties.appendChild(word(''));
    }
    poort.appendChild(acties);
    if (!S.kantoor.zaken.length && d.status !== 'definitief' && !d.poort.mag) poort.appendChild(voorbeeldKantoorActie());
    poort.appendChild(h('p', { class: 'veldfout', id: 'fout-definitief', role: 'alert', text: S.definitiefFout || '' }));
    if (letOp.length && d.status !== 'definitief') poort.appendChild(h('details', null, h('summary', { text: 'Let op' }), h('ul', { class: 'punten uitleg' }, letOp.map(function (r) { return h('li', { text: r.tekst }); }))));
    rol.appendChild(poort);

    var sjabloon = h('section', { class: 'blok' }, h('h2', { text: 'Contractsjabloon' }));
    sjabloon.appendChild(h('p', { id: 'telling', text: doc.tellingen.zin }));
    sjabloon.appendChild(h('details', { id: 'telling-uitleg' }, h('summary', { text: 'Meer over deze telling' }), h('ul', { class: 'punten uitleg' }, doc.tellingen.uitleg.map(function (u) { return h('li', { text: u }); }))));
    var dl = h('dl', { class: 'feiten' });
    feit(dl, 'Niveau', niveauEl(d.niveau.geldend, d));
    feit(dl, 'Stempel', doc.stempel);
    sjabloon.appendChild(dl);
    sjabloon.appendChild(h('div', { class: 'acties' }, h('button', { type: 'button', class: 'knop', id: 'knop-sjabloon', onclick: function () { toonSjabloon(d); } }, 'Bekijk het sjabloon')));
    rol.appendChild(sjabloon);

    var wijz = h('section', { class: 'blok' }, h('h2', { text: 'Wijzigingen en wat het Kantoor besloot' }));
    if (!d.wijzigingen.length) wijz.appendChild(h('p', { class: 'bij', text: 'Geen wijzigingen.' }));
    d.wijzigingen.forEach(function (w) {
      var z = w.zaakId ? zaakVan(w.zaakId) : null, vak = h('div', { class: 'wijziging' });
      if (z && (z.herkomst.dossierId !== d.id || z.herkomst.wijzigingId !== w.id)) z = null;
      vak.appendChild(h('div', { class: 'kaart-kop' }, h('strong', { text: WIJZIGING[w.soort].teken + ' ' + WIJZIGING[w.soort].woord + (wijzigingWat(w) ? ': ' + wijzigingWat(w) : '') }), label(WSTATUS[w.status], true)));
      vak.appendChild(h('p', { style: 'margin-top:6px', text: w.reden }));
      vak.appendChild(h('p', { class: 'bij' }, w.door.wie + ', ' + ROL[w.door.rol] + ', ', tijdEl(w.door.wanneer), '. ' + (REDENSOORT[w.redenSoort] || '') + '.'));
      if (z) {
        var besluit = h('p', { style: 'margin-top:6px' });
        if (z.besluit) erbij(besluit, ['Het Kantoor: ' + woorden(z, z.besluit.uitkomst).woord.toLowerCase() + '. ' + z.besluit.reden + ' (' + z.besluit.door.wie + ', ', tijdEl(z.besluit.door.wanneer), ') ']);
        else erbij(besluit, [openVraag(z) ? 'Het Kantoor wacht op antwoord. ' : 'Ligt bij het Kantoor. ']);
        besluit.appendChild(h('button', { type: 'button', class: 'linkknop', onclick: function () { kiesZaak(z.id, { toon: true }); } }, 'Bekijk de zaak'));
        vak.appendChild(besluit);
        var eis = z.besluit && z.besluit.uitkomst === 'aangepast' && z.besluit.eis;
        if (eis && eis.tekst && eis.tekst.length) {
          vak.appendChild(h('div', { class: 'vastgestelde-tekst' }, h('h3', { text: 'Vastgestelde tekst' }),
            eis.tekst.map(function (lid) { return h('p', { text: lid }); })));
        }
      }
      wijz.appendChild(vak);
    });
    rol.appendChild(wijz);

    var log = d.logboek, recent = log.slice(-6), eerder = log.slice(0, -6), spoor = h('section', { class: 'blok' }, h('h2', { text: 'Spoor van het dossier' }));
    var logRegel = function (r) { return gebeurtenis(r.wie === 'kantoor' ? 'goed' : '', r.wie === 'regel' ? '=' : r.wie === 'kantoor' ? '✓' : '•', (r.naam ? r.naam + ', ' + (ROL[r.wie] || r.wie) : 'Vaste regel') + ':', r.wanneer, [regel(r.tekst, true)].concat(r.reden ? [regel(r.reden)] : [])); };
    if (eerder.length) spoor.appendChild(h('details', { style: 'margin-bottom:12px' }, h('summary', { text: 'Toon eerdere regels' }), h('ol', { class: 'spoor', style: 'margin-top:8px' }, eerder.map(logRegel))));
    spoor.appendChild(h('ol', { class: 'spoor' }, recent.map(logRegel)));
    rol.appendChild(spoor);
    elDetail.appendChild(rol);
  }
  function maakDefinitief(id) {
    var wanneer = nu(), d = Opslag.leesDossier(id);
    try {
      d = ingehaald(d, Opslag.leesKantoor(), wanneer);
      bewaarDossier(Kern.maakDefinitief(d, { wie: S.naamOrganisatie, rol: 'jurist', functie: 'jurist van de organisatie', wanneer: wanneer }));
      S.definitiefFout = null;
    } catch (e) {
      S.definitiefFout = (e.message || String(e)) + (e.details && e.details.length ? ' ' + e.details.map(function (r) { return r.tekst; }).join(' ') : '');
    }
    lees(false);
    teken();
    if (S.definitiefFout) { var veld = opId('naam-organisatie'); if (veld) veld.focus(); return; }
    omroep('Het dossier is definitief.');
    focusDetail();
  }
  function toonSjabloon(d) {
    var doc = Kern.maakDocument(d), venster = opId('sjabloon');
    opId('sjabloon-kop').textContent = doc.titel + ' · ' + doc.stempel;
    opId('sjabloon-inhoud').srcdoc = Kern.exporteer(doc, 'html').inhoud;
    venster.showModal();
  }

  // ------------------------------------------------------------------------------------------- toetsen
  function inTekstveld(el) { return !!el && (el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || (el.tagName === 'INPUT' && el.type !== 'radio' && el.type !== 'checkbox') || el.isContentEditable); }
  document.addEventListener('keydown', function (ev) {
    if (document.querySelector('dialog[open]')) return;                       // een open venster vangt zijn eigen toetsen
    if (ev.key === 'Enter' && (ev.ctrlKey || ev.metaKey) && S.vak) { ev.preventDefault(); legVast(); return; }
    if (ev.key === 'Escape') {
      if (S.vak) { ev.preventDefault(); sluitVak(); }
      else if (smal() && elWerk.getAttribute('data-toon') === 'detail') { ev.preventDefault(); elWerk.setAttribute('data-toon', 'lijst'); focusRij(); }
      return;
    }
    if (S.toetsenUit || ev.ctrlKey || ev.metaKey || ev.altKey || inTekstveld(ev.target)) return;   // losse toetsen nooit in een tekstveld
    var toets = ev.key.length === 1 ? ev.key.toLowerCase() : ev.key;
    if (toets === 'j') stap(1);
    else if (toets === 'k') stap(-1);
    else if (toets === 'g') openVak('goedgekeurd');
    else if (toets === 'a') openVak('afgewezen');
    else if (toets === 't') openVak('aangepast');
    else if (toets === 'v') openVak('terug-met-vraag');
    else if (toets === 'w') naarWeergave('wachtrij');
    else if (toets === 'd') naarWeergave('dossiers');
    else if (toets === '?') opId('toetsen').showModal();
    else return;
    ev.preventDefault();
  });
  Array.prototype.forEach.call(document.querySelectorAll('.tab'), function (t) {
    t.addEventListener('click', function () { naarWeergave(t.getAttribute('data-weergave')); focusRij(); });
  });
  opId('knop-toetsen').addEventListener('click', function () { opId('toetsen').showModal(); });
  opId('toetsen-uit').checked = S.toetsenUit;
  opId('toetsen-uit').addEventListener('change', function (ev) {
    S.toetsenUit = ev.target.checked;
    try { window.localStorage.setItem('werkbank-toetsen-uit', S.toetsenUit ? 'ja' : 'nee'); } catch (e) { /* geen opslag */ }
  });

  // ------------------------------------------------------------------------------------------- een ander tabblad
  // Alleen opnieuw lezen en tekenen, nooit schrijven: wie iets deed, heeft het zelf bewaard.
  Opslag.bijWijziging(function () {
    lees(false);
    if (S.vak || (document.activeElement && document.activeElement.id === 'naam-organisatie')) { tekenTellers(); tekenLijst(); var v = opId('voortgang'); if (v && zaakVan(S.zaakId)) v.textContent = voortgang(zaakVan(S.zaakId)); return; }
    var zaakVoorheen = S.zaakId, actief = document.activeElement, rijId = actief && actief.getAttribute('data-rij');
    var rol = opId('rol'), scroll = rol ? rol.scrollTop : 0;
    if (inBeeld() === S.getekend && !(S.zaakId === null && openZaken().length)) { tekenTellers(); tekenLijst(); }
    else {
      teken();
      if (S.zaakId === zaakVoorheen && opId('rol')) opId('rol').scrollTop = scroll;
    }
    if (rijId) { var rij = elLijst.querySelector('[data-rij="' + rijId + '"]'); if (rij) rij.focus({ preventScroll: true }); }
  });

  // ------------------------------------------------------------------------------------------- begin
  N.begrippen.filter(function (b) { return ['kantoor', 'bibliotheek', 'rechtmatig', 'seal', 'definitief'].indexOf(b.id) >= 0; }).forEach(function (b) {
    erbij(opId('begrippenlijst'), [h('dt', { text: b.naam }), h('dd', { text: b.uitleg })]);
  });
  lees(true);
  S.zaakId = openZaken()[0] ? openZaken()[0].id : null;
  if (S.zaakId === null) elWerk.setAttribute('data-toon', 'detail');   // smal: de lege toestand met haar acties meteen in beeld
  teken();
  document.body.setAttribute('data-klaar', 'ja');
  // Alleen lezen, voor doorloop.mjs: het dossier zoals het nu op het scherm staat.
  window.Werkbank = { getoond: function (id) { return Kern.bewaar(S.dossiers[id]); } };
})();
