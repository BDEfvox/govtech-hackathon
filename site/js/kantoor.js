// Terugkoppeling naar "het Kantoor": de ambtenaar haalt een eis weg of voegt een eis toe; het Kantoor (juristen) kijkt dat na.
// Pure functies, geen DOM en geen opslag. De wachtrij is een lijst; elke functie geeft een nieuwe lijst terug.
(function (root) {
  var CS = root.CS = root.CS || {};
  var STATUS = 'bij het Kantoor';
  var KEUZES = { tender: 'Alleen voor deze tender', systeemfout: 'Fout van het systeem' };
  var REDEN_BLOKKADE = 'Downloaden en afdrukken kan zodra het Kantoor elke toegevoegde eis op rechtmatigheid heeft beoordeeld.';

  function tekst(x) { return String(x == null ? '' : x).trim(); }
  function lijst(w) { return Array.isArray(w) ? w : []; }
  function context(c) {
    c = c || {};
    return { tendersoort: tekst(c.tendersoort), organisatie: tekst(c.organisatie), sealNiveau: c.sealNiveau == null ? '' : c.sealNiveau, richtlijnen: tekst(c.richtlijnen) };
  }
  function tijdstip(o) { return o && o.nu ? String(o.nu) : new Date().toISOString(); }
  function nieuwId(w, o) {
    var hoogste = 0;
    w.forEach(function (x) { var m = /^w-(\d+)$/.exec(x.id || ''); if (m) hoogste = Math.max(hoogste, Number(m[1])); });
    return 'w-' + (hoogste + 1);
  }
  function fout(w, t) { return { ok: false, fout: t, wachtrij: w }; }
  // Keuze en toelichting zijn altijd verplicht. Geeft een foutmelding of ''.
  function controleer(inv) {
    if (!inv || !KEUZES[inv.keuze]) return 'Kies eerst: "' + KEUZES.tender + '" of "' + KEUZES.systeemfout + '".';
    if (!tekst(inv.toelichting)) return 'Schrijf een korte toelichting.';
    return '';
  }
  function maak(w, soort, inv, extra, o) {
    var x = { id: nieuwId(w, o), soort: soort, plusmin: soort === 'toevoegen' ? '+' : '-', keuze: inv.keuze, keuzeTekst: KEUZES[inv.keuze],
      toelichting: tekst(inv.toelichting) };
    Object.keys(extra).forEach(function (k) { x[k] = extra[k]; });
    var c = context(inv.context);
    x.tendersoort = c.tendersoort; x.organisatie = c.organisatie; x.sealNiveau = c.sealNiveau;
    x.tijdstip = tijdstip(o); x.status = STATUS;
    return x;
  }

  // inv: { eisId, titel, wettelijk, keuze, toelichting, context }
  function weghalen(wachtrij, inv, o) {
    var w = lijst(wachtrij).slice();
    if (!inv || !tekst(inv.eisId)) return fout(w, 'Deze eis is niet bekend.');
    if (inv.wettelijk) return fout(w, 'Deze eis volgt uit de wet en kan niet weg.');
    if (w.some(function (x) { return x.soort === 'weghalen' && x.eisId === inv.eisId; })) return fout(w, 'Deze eis ligt al bij het Kantoor.');
    var f = controleer(inv);
    if (f) return fout(w, f);
    var x = maak(w, 'weghalen', inv, { eisId: inv.eisId, titel: tekst(inv.titel) }, o);
    w.push(x);
    return { ok: true, wachtrij: w, wijziging: x };
  }
  // inv: { titel, tekst, keuze, toelichting, context }
  function toevoegen(wachtrij, inv, o) {
    var w = lijst(wachtrij).slice();
    if (!inv || !tekst(inv.titel)) return fout(w, 'Geef de eis een titel.');
    if (!tekst(inv.tekst)) return fout(w, 'Schrijf de tekst van de eis.');
    var f = controleer(inv);
    if (f) return fout(w, f);
    var x = maak(w, 'toevoegen', inv, { eisId: null, nieuweEis: { titel: tekst(inv.titel), tekst: tekst(inv.tekst) }, titel: tekst(inv.titel) }, o);
    w.push(x);
    return { ok: true, wachtrij: w, wijziging: x };
  }
  // Zet een weggehaalde eis terug, of neemt een toegevoegde eis terug: de wijziging verdwijnt uit de wachtrij.
  function terugzetten(wachtrij, wijzigingId) {
    var w = lijst(wachtrij);
    var rest = w.filter(function (x) { return x.id !== wijzigingId; });
    if (rest.length === w.length) return fout(w.slice(), 'Deze wijziging is niet gevonden.');
    return { ok: true, wachtrij: rest };
  }
  function openstaand(wachtrij) { return lijst(wachtrij).filter(function (x) { return x && x.status === STATUS; }); }
  function aantal(wachtrij) { return openstaand(wachtrij).length; }
  function weggehaald(wachtrij, eisId) { return openstaand(wachtrij).filter(function (x) { return x.soort === 'weghalen' && x.eisId === eisId; })[0] || null; }
  function toegevoegd(wachtrij) { return openstaand(wachtrij).filter(function (x) { return x.soort === 'toevoegen'; }); }
  // Status uit het Kantoor (js/kantoor-status.js, gegenereerd door Wetwacht). Zonder dat bestand: leeg.
  function kStatus(st) { return st || root.CS.kantoorStatus || { eisen: {}, terugkoppelingen: {} }; }
  function terugkoppelingId(x) { return tekst(x && x.tijdstip) + '#' + tekst(x && x.id); }
  // 'goedgekeurd', 'afgekeurd', 'open' of '' (nog niet bij Wetwacht aangekomen).
  function statusVan(x, st) { var t = (kStatus(st).terugkoppelingen || {})[terugkoppelingId(x)]; return t ? t.status : ''; }
  // Ligt er voor deze eis een open voorstel bij het Kantoor (wet/rechtspraak of ambtenaar)?
  function eisOpen(eisId, st) {
    var e = (kStatus(st).eisen || {})[eisId], o = e && e.open;
    return !!o && ((o.wet || 0) + (o.ambtenaar || 0)) > 0;
  }
  function magDownloaden(wachtrij, st) {
    // Alleen een zelf toegevoegde eis is nog niet op rechtmatigheid beoordeeld. Een weggehaalde eis laat alleen
    // goedgekeurde eisen over en blokkeert dus niet; de wettelijke ondergrens is niet weg te halen.
    // Een toegevoegde eis die het Kantoor heeft goedgekeurd blokkeert niet meer; afgekeurd of nog open wel.
    var n = toegevoegd(wachtrij).filter(function (x) { return statusVan(x, st) !== 'goedgekeurd'; }).length;
    return n ? { mag: false, reden: REDEN_BLOKKADE, aantal: n } : { mag: true, reden: '', aantal: 0 };
  }
  function exportJson(wachtrij, ctx) {
    var c = context(ctx);
    return JSON.stringify({
      soort: 'terugkoppeling voor het Kantoor', versie: 1, tendersoort: c.tendersoort, organisatie: c.organisatie, sealNiveau: c.sealNiveau,
      richtlijnen: tekst(c.richtlijnen), aantal: aantal(wachtrij), wijzigingen: lijst(wachtrij)
    }, null, 2);
  }
  // De wachtrij zoals die in de state staat: state.aanpassingen.kantoor.
  function vanState(state) {
    var l = state && state.aanpassingen && state.aanpassingen.kantoor;
    return Array.isArray(l) ? l : [];
  }
  function zetInState(state, wachtrij) {
    if (!state.aanpassingen || typeof state.aanpassingen !== 'object') state.aanpassingen = {};
    state.aanpassingen.kantoor = wachtrij;
  }

  CS.kantoor = { STATUS: STATUS, KEUZES: KEUZES, REDEN_BLOKKADE: REDEN_BLOKKADE, toevoegen: toevoegen, weghalen: weghalen, terugzetten: terugzetten,
    wachtrij: openstaand, aantal: aantal, weggehaald: weggehaald, toegevoegd: toegevoegd, magDownloaden: magDownloaden, statusVan: statusVan, eisOpen: eisOpen, terugkoppelingId: terugkoppelingId, exportJson: exportJson,
    vanState: vanState, zetInState: zetInState };
})(typeof globalThis !== 'undefined' ? globalThis : this);
