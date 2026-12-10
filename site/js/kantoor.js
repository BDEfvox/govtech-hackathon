// Terugkoppeling naar "het Kantoor": de ambtenaar haalt een eis weg of voegt een eis toe; het Kantoor (juristen) kijkt dat na.
// Pure functies, geen DOM en geen opslag. De wachtrij is een lijst; elke functie geeft een nieuwe lijst terug.
(function (root) {
  const CS = root.CS = root.CS || {};
  const STATUS = 'bij het Kantoor';
  const KEUZES = { tender: 'Alleen voor deze tender', systeemfout: 'Fout van het systeem' };
  const REDEN_BLOKKADE = 'Downloaden en afdrukken kan zodra het Kantoor elke toegevoegde eis op rechtmatigheid heeft beoordeeld.';
  const { lijst } = CS.hulp;
  const tekst = (x) => String(x ?? '').trim();
  const context = (c) => ({
    tendersoort: tekst(c?.tendersoort), organisatie: tekst(c?.organisatie), sealNiveau: c?.sealNiveau ?? '',
    richtlijnen: tekst(c?.richtlijnen)
  });
  const fout = (wachtrij, melding) => ({ ok: false, fout: melding, wachtrij });

  // Keuze en toelichting zijn altijd verplicht. Geeft een foutmelding of ''.
  function controleer(inv) {
    if (!KEUZES[inv.keuze]) return `Kies eerst: "${KEUZES.tender}" of "${KEUZES.systeemfout}".`;
    if (!tekst(inv.toelichting)) return 'Schrijf een korte toelichting.';
    return '';
  }

  // Zet een nieuwe wijziging achteraan een kopie van de wachtrij. eigen: de velden die bij deze soort horen.
  function dien(w, soort, inv, eigen, opties) {
    const melding = controleer(inv);
    if (melding) return fout(w, melding);
    const hoogste = Math.max(0, ...w.map((x) => Number(/^w-(\d+)$/.exec(x.id || '')?.[1] ?? 0)));
    const { tendersoort, organisatie, sealNiveau } = context(inv.context);
    const wijziging = {
      id: 'w-' + (hoogste + 1), soort, plusmin: soort === 'toevoegen' ? '+' : '-',
      keuze: inv.keuze, keuzeTekst: KEUZES[inv.keuze], toelichting: tekst(inv.toelichting),
      ...eigen, tendersoort, organisatie, sealNiveau,
      tijdstip: opties?.nu ? String(opties.nu) : new Date().toISOString(), status: STATUS
    };
    w.push(wijziging);
    return { ok: true, wachtrij: w, wijziging };
  }

  // inv: { eisId, titel, wettelijk, keuze, toelichting, context }
  function weghalen(wachtrij, inv, opties) {
    const w = [...lijst(wachtrij)];
    if (!tekst(inv?.eisId)) return fout(w, 'Deze eis is niet bekend.');
    if (inv.wettelijk) return fout(w, 'Deze eis volgt uit de wet en kan niet weg.');
    if (w.some((x) => x.soort === 'weghalen' && x.eisId === inv.eisId)) return fout(w, 'Deze eis ligt al bij het Kantoor.');
    return dien(w, 'weghalen', inv, { eisId: inv.eisId, titel: tekst(inv.titel) }, opties);
  }
  // inv: { titel, tekst, keuze, toelichting, context }
  function toevoegen(wachtrij, inv, opties) {
    const w = [...lijst(wachtrij)];
    const titel = tekst(inv?.titel);
    if (!titel) return fout(w, 'Geef de eis een titel.');
    if (!tekst(inv.tekst)) return fout(w, 'Schrijf de tekst van de eis.');
    return dien(w, 'toevoegen', inv, { eisId: null, nieuweEis: { titel, tekst: tekst(inv.tekst) }, titel }, opties);
  }
  // Zet een weggehaalde eis terug, of neemt een toegevoegde eis terug: de wijziging verdwijnt uit de wachtrij.
  function terugzetten(wachtrij, wijzigingId) {
    const w = lijst(wachtrij);
    const rest = w.filter((x) => x.id !== wijzigingId);
    if (rest.length === w.length) return fout([...w], 'Deze wijziging is niet gevonden.');
    return { ok: true, wachtrij: rest };
  }

  const openstaand = (wachtrij) => lijst(wachtrij).filter((x) => x?.status === STATUS);
  const aantal = (wachtrij) => openstaand(wachtrij).length;
  const weggehaald = (wachtrij, eisId) => openstaand(wachtrij).find((x) => x.soort === 'weghalen' && x.eisId === eisId) || null;
  const toegevoegd = (wachtrij) => openstaand(wachtrij).filter((x) => x.soort === 'toevoegen');

  // Status uit het Kantoor (js/kantoor-status.js, gegenereerd door Wetwacht). Zonder dat bestand: leeg.
  const kStatus = (st) => st || root.CS.kantoorStatus || { eisen: {}, terugkoppelingen: {} };
  const terugkoppelingId = (x) => tekst(x?.tijdstip) + '#' + tekst(x?.id);
  // 'goedgekeurd', 'afgekeurd', 'open' of '' (nog niet bij Wetwacht aangekomen).
  function statusVan(x, st) {
    const t = kStatus(st).terugkoppelingen?.[terugkoppelingId(x)];
    return t ? t.status : '';
  }
  // Ligt er voor deze eis een open voorstel bij het Kantoor (wet/rechtspraak of ambtenaar)?
  function eisOpen(eisId, st) {
    const open = kStatus(st).eisen?.[eisId]?.open;
    return !!open && (open.wet || 0) + (open.ambtenaar || 0) > 0;
  }
  // Alleen een zelf toegevoegde eis is nog niet op rechtmatigheid beoordeeld. Een weggehaalde eis laat alleen
  // goedgekeurde eisen over en blokkeert dus niet; de wettelijke ondergrens is niet weg te halen.
  // Een toegevoegde eis die het Kantoor heeft goedgekeurd blokkeert niet meer; afgekeurd of nog open wel.
  function magDownloaden(wachtrij, st) {
    const n = toegevoegd(wachtrij).filter((x) => statusVan(x, st) !== 'goedgekeurd').length;
    return n ? { mag: false, reden: REDEN_BLOKKADE, aantal: n } : { mag: true, reden: '', aantal: 0 };
  }

  function exportJson(wachtrij, ctx) {
    const { tendersoort, organisatie, sealNiveau, richtlijnen } = context(ctx);
    return JSON.stringify({
      soort: 'terugkoppeling voor het Kantoor', versie: 1, tendersoort, organisatie, sealNiveau, richtlijnen,
      aantal: aantal(wachtrij), wijzigingen: lijst(wachtrij)
    }, null, 2);
  }
  // De wachtrij zoals die in de state staat: state.aanpassingen.kantoor.
  const vanState = (state) => lijst(state?.aanpassingen?.kantoor);
  function zetInState(state, wachtrij) {
    if (!state.aanpassingen || typeof state.aanpassingen !== 'object') state.aanpassingen = {};
    state.aanpassingen.kantoor = wachtrij;
  }

  CS.kantoor = {
    STATUS, KEUZES, REDEN_BLOKKADE, toevoegen, weghalen, terugzetten, wachtrij: openstaand, aantal, weggehaald, toegevoegd,
    magDownloaden, statusVan, eisOpen, terugkoppelingId, exportJson, vanState, zetInState
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
