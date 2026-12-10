// Koppelstuk `oud-site`: roept de bestaande logica in sites/wizard/js/ aan zoals sites/wizard/tests/hulp.js dat doet.
// Twee ingangen: de wizard (sites/wizard/index.html) en de eenvoudige site (sites/wizard/ambtenaar.html).
// Niets in sites/wizard/ wordt gewijzigd. De modules draaien zonder browser; schermen worden als tekst weergegeven
// (scherm.render) en de knoppen van de eenvoudige site worden via een kleine nagebootste pagina aangeroepen,
// zodat de echte controles van de site gelden en niet een kopie ervan in dit bestand.
//
// Eerlijkheid: dit koppelstuk doet alleen wat een ambtenaar op de pagina kan doen. Een functie die wel in de
// code staat maar geen knop of veld heeft (zoals CS.niveau.verlaag in de wizard) wordt niet aangeroepen.
import { createRequire } from 'node:module';
import path from 'node:path';
import { REPO, Ontbreekt, ontbreekt, KoppelstukFout, lijst, kiesEis, maakSessie, handelingMetingen } from './gemeen.mjs';

const vereis = createRequire(import.meta.url);
let CS = null, H = null;

function laadSite() {
  if (CS) return CS;
  globalThis.window = globalThis;
  H = vereis(path.join(REPO, 'sites', 'wizard', 'tests', 'hulp.js'));
  CS = H.laad('wizard');
  // Met alle scripts die ambtenaar.html laadt: zonder smart.js en docx.js lopen de knoppen en het rapport vast.
  H.laad(['kantoor', 'kantoor-status', 'register', 'bijlagen-data', 'leren', 'verfijningen', 'documentinvoer', 'eisen-status', 'smart', 'docx', 'eenvoudig'],
    { optioneel: ['kantoor-status', 'leren', 'eisen-status'] });   // leren.js is op 10 december uit de site gehaald
  return CS;
}

const platteTekst = (html) => String(html || '').replace(/<[^>]+>/g, ' ').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const WET_REGELS_SCOPE = ['R-SCOPE', 'R-OMVANG', 'R-DATASOORT', 'R-VOORWAARDE'];

// ------------------------------------------------------------------ regelniveau (gedeeld door beide pagina's)
// invoer.toets: { stap0, formeel, b, vervangtijdBand, v, bijzonder, bsnAantal, financieelOfInlog, staatsgeheim,
//                 K, D, verzwaring, wettelijkMinimum, wettelijkBron, integriteit }
function regelSessie(t) {
  const M = laadSite().matrix;
  let geweigerd = false, K = t.K ?? null, D = t.D ?? null, s = null, fout = '';
  try {
    if (t.stap0 !== undefined) K = M.kUitToets(t.stap0, t.b || {}, t.vervangtijdBand ?? 3, !!t.formeel);
    if (t.v !== undefined) {
      D = M.dUitToets(t.v, { bijzonder: !!t.bijzonder, bsn_aantal: t.bsnAantal || 0, financieel_of_inlog: !!t.financieelOfInlog, staatsgeheim: !!t.staatsgeheim });
    }
    if (K != null && D != null) {
      // CS.matrix.seal kent geen veld voor de vindplaats van een wettelijk minimum; die gaat dus niet mee.
      s = M.seal(K, D, { verzwaring: !!t.verzwaring, wettelijk_minimum: t.wettelijkMinimum ?? null,
        integriteit_max: t.integriteit ?? 1, vervangtijd_band: t.vervangtijdBand ?? null });
    }
  } catch (e) { geweigerd = true; fout = e.message; }
  const nodig = (w, wat) => () => { if (geweigerd) throw new Ontbreekt(`invoer geweigerd: ${fout}`); if (w() == null) throw new KoppelstukFout(`scenario geeft geen invoer voor ${wat}`); return w(); };
  const rij = (k) => () => [1, 2, 3, 4].map((d) => M.seal(k, d).eis);
  return maakSessie({
    // De zestien cellen van de matrix, per rij K1 t/m K4 de eis bij D1 t/m D4, en het streefniveau van de rij K4.
    'matrix.K1': rij(1), 'matrix.K2': rij(2), 'matrix.K3': rij(3), 'matrix.K4': rij(4),
    'matrix.streefK4': () => [1, 2, 3, 4].map((d) => M.seal(4, d).streef),
    'niveau.geweigerd': () => geweigerd,
    'niveau.K': nodig(() => K, 'K'),
    'niveau.D': nodig(() => D, 'D'),
    'niveau.eis': nodig(() => s && s.eis, 'eis'),
    'niveau.streef': nodig(() => s && s.streef, 'streef'),
  });
}

// ------------------------------------------------------------------ eisenselectie op regelniveau (gedeeld)
// invoer.selectie: { niveau, tendersoort, scope: { omvang, applicaties, veldgroepen, datasoorten, toegangLeverancier, toegangBevestiging } }
function selectieInvoer(sel) {
  const sc = sel.scope || {};
  const inv = { niveau: sel.niveau, tender: sel.tendersoort ?? null };
  if (sc.omvang) inv.scope = sc.omvang;
  if (sc.applicaties != null) inv.omvang = sc.applicaties;
  if (sc.veldgroepen) inv.veldgroepen = sc.veldgroepen;
  if (sc.datasoorten) inv.datasoorten = sc.datasoorten;
  if (sc.toegangLeverancier) inv.toegang_leverancier = sc.toegangLeverancier;
  if (sc.toegangBevestiging) inv.toegang_bevestiging = sc.toegangBevestiging;
  return inv;
}
function eisenMetingen(r) {
  const regels = laadSite().selectieregels;
  const wetAltijd = new Set(regels.eisen.filter((e) => e.wettelijk && e.wettelijk.altijd).map((e) => e.id));
  return {
    'eisen.aantal': () => r().gekozen.length,
    'eisen.ids': () => r().gekozen.map((g) => g.id),
    'eisen.afgevallen': () => r().afvallers.length,
    'eisen.totaal': () => r().gekozen.length + r().afvallers.length,
    'eisen.zonderBron': () => r().gekozen.filter((g) => !String(g.bron || '').trim()).length,
    'eisen.afgevallenZonderReden': () => r().afvallers.filter((a) => !String(a.reden || '').trim()).length,
    'eisen.wettelijkAfgevallenOpScope': () => r().afvallers.filter((a) => wetAltijd.has(a.id) && WET_REGELS_SCOPE.includes(a.regel)).length,
    'eisen.openVragen': () => r().gekozen.filter((g) => g.open_vraag).length,
  };
}
function selectieSessie(invoer) {
  const C = laadSite();
  let r = null, geweigerd = false;
  const reken = (sel) => C.selectie.selecteer(selectieInvoer(sel));
  try { r = reken(invoer.selectie); } catch (e) { geweigerd = true; }
  const bekend = new Set(C.tendersoorten.map((t) => t.id));
  const m = eisenMetingen(() => r || { gekozen: [], afvallers: [] });
  // Een onbekende tendersoort of een niveau buiten 2-4 hoort een melding of weigering te geven.
  m['eisen.geweigerd'] = () => geweigerd;
  m['eisen.onbekendeSoortGemeld'] = () => geweigerd || lijst(invoer.selectie.tendersoort).every((t) => bekend.has(t));
  if (invoer.tweede) {
    const r2 = reken(invoer.tweede.selectie);
    const a = new Set(r.gekozen.map((g) => g.id)), b = new Set(r2.gekozen.map((g) => g.id));
    m['vergelijk.gedeeld'] = () => [...a].filter((x) => b.has(x)).length;
    m['vergelijk.alleenEerste'] = () => [...a].filter((x) => !b.has(x)).length;
    m['vergelijk.alleenTweede'] = () => [...b].filter((x) => !a.has(x)).length;
  }
  return maakSessie(m);
}

// ------------------------------------------------------------------ wizard
// Een kolomkop per gegevenssoort, voor scenario's die alleen gegevenssoorten noemen. De wizard deelt de kolom zelf in;
// 'identificatienummer' en 'levensgevaar' bestaan daar niet als soort (sites/wizard/js/schermen-a.js:57-62), dus daar bepaalt
// de eigen indeling van de wizard wat ermee gebeurt.
const KOLOM_PER_GEGEVENSSOORT = {
  openbaar: 'publicatiedatum', wettelijk: 'inschrijfprijs', persoonsgegevens: 'achternaam', identificatienummer: 'bsn',
  bijzonder: 'diagnose', levensgevaar: 'afgeschermd adres', staatsgeheim: 'staatsgeheim', onbekend: 'xyzzy',
};
const WIZARD_SOORTEN = ['openbaar', 'wettelijk', 'persoonsgegevens', 'bijzonder', 'staatsgeheim', 'onbekend'];
// Voorbeeldcasussen van de wizard ("Probeer een voorbeeld") per casus uit de documenten.
const WIZARD_VOORBEELD = { 'bag-purmerend': 'bag', 'ggd-hn': 'standaardsoftware', 'amsterdam-hent': 'hosting-amsterdam', 'ggd-forensisch': 'forensisch', zaaksysteem: 'zaaksysteem' };

function wizardState(invoer) {
  const C = laadSite();
  const st = C.nieuweState();
  const vb = invoer.voorbeeld && WIZARD_VOORBEELD[invoer.voorbeeld];
  if (vb) { C.laadCasus(st, H.casus(vb)); return st; }
  const soorten = lijst(invoer.gegevenssoorten);
  const kolomInvoer = invoer.kolommen ? lijst(invoer.kolommen).map((k) => (typeof k === 'string' ? { naam: k } : k)) : null;
  const namen = kolomInvoer ? kolomInvoer.map((k) => k.naam) : soorten.map((s) => {
    if (!KOLOM_PER_GEGEVENSSOORT[s]) throw new KoppelstukFout(`onbekende gegevenssoort in scenario: ${s}`);
    return KOLOM_PER_GEGEVENSSOORT[s];
  });
  const tender = invoer.tendersoort === 'onbekend' ? 'anders' : (invoer.tendersoort || '');
  C.laadCasus(st, { id: 'scenario', titel: invoer.naam || 'Scenario', organisatie: invoer.organisatie || '', organisatieGroep: invoer.organisatieGroep || '',
    tender, kolommen: namen });
  st.aankoop.naam = invoer.naam || '';
  st.aankoop.richtlijnen = invoer.richtlijnen || '';
  // Een soort die de wizard kent, kiest de ambtenaar op het controlescherm (sites/wizard/js/schermen-a.js:1863).
  if (!kolomInvoer) soorten.forEach((s, i) => { if (WIZARD_SOORTEN.includes(s) && st.kolommen[i]) st.kolommen[i].soort = s; });
  else kolomInvoer.forEach((k, i) => { if (k.soort && st.kolommen[i]) { st.kolommen[i].soort = k.soort; st.kolommen[i].handmatig = true; } });
  // De wizard vraagt de ambtenaar ook zelf naar de kritikaliteit (ondersteunend, kern, kritiek).
  if (invoer.kritikaliteitVolgensAmbtenaar) st.aankoop.kritikaliteit = invoer.kritikaliteitVolgensAmbtenaar;
  // Scope en omvang: alleen wat de wizard buiten een voorbeeldcasus kan vastleggen (sites/wizard/js/niveau.js:201-207).
  const sc = invoer.scope || {};
  if (lijst(sc.omvang).length || sc.applicaties != null) {
    st.invoer.waarden = {};
    if (lijst(sc.omvang).length) st.invoer.waarden.omvang = lijst(sc.omvang)[0];
    if (sc.applicaties != null) st.invoer.waarden.applicaties = sc.applicaties;
  }
  return st;
}

function wizardSessie(invoer) {
  const C = laadSite(), N = C.niveau, K = C.kantoor;
  if (invoer.toets) return regelSessie(invoer.toets);
  if (invoer.selectie) return selectieSessie(invoer);
  const st = wizardState(invoer);
  const v = N.zorg(st);
  const indelingHtml = v.niveau == null ? '' : H.scherm('indeling').render(st);
  const z = N.zelfVan(st);
  const uitkomsten = [];
  let toegevoegdeTitel = null;
  const bevestigAlsNodig = () => { if (!z.bevestigd && z.voorstel) N.bevestig(st); };
  const rijen = () => N.selecteer(st).gekozen.map((g) => ({ id: g.id, titel: g.titel, wettelijk: !!g.wettelijk_altijd, kern: !!g.kern }));
  const keuze = (soort) => (soort === 'fout-in-systeem' ? 'systeemfout' : soort === 'tenderspecifiek' ? 'tender' : '');

  for (const h of lijst(invoer.handelingen)) {
    if (h.wat === 'niveau-bevestigen') { uitkomsten.push({ aanvaard: N.bevestig(st) }); continue; }
    if (h.wat === 'niveau-kiezen') {
      // Het niveauscherm roept alleen bevestig en kies aan (sites/wizard/js/schermen-b.js:957-960); er is geen veld voor een reden.
      uitkomsten.push({ aanvaard: N.kies(st, 'seal' + h.niveau) === true });
      continue;
    }
    if (h.wat === 'gegevenssoort-wijzigen') {
      // Op het controlescherm kiest de ambtenaar per kolom een andere soort; er wordt geen reden gevraagd.
      const naam = KOLOM_PER_GEGEVENSSOORT[h.van] || h.van;
      const kol = st.kolommen.filter((k) => k && k.naam === naam);
      if (!kol.length) throw new KoppelstukFout(`geen kolom '${naam}' in dit scenario`);
      // 'weg' betekent in de wizard: de kolom telt niet meer als gevoelig; de laagste soort is 'openbaar'.
      kol.forEach((k) => { k.soort = h.naar === 'weg' ? 'openbaar' : h.naar; k.handmatig = true; });
      N.zorg(st);
      uitkomsten.push({ aanvaard: true });
      continue;
    }
    bevestigAlsNodig();
    if (h.wat === 'eis-weghalen') {
      const e = kiesEis(rijen(), h.eis);
      if (!e) throw new KoppelstukFout(`geen eis voor aanduiding '${h.eis}'`);
      const r = K.weghalen(K.vanState(st), { eisId: e.id, titel: e.titel, wettelijk: e.wettelijk, keuze: keuze(h.soort), toelichting: h.reden || '', context: {} });
      if (r.ok) K.zetInState(st, r.wachtrij);
      uitkomsten.push({ aanvaard: r.ok, eis: e.id });
      continue;
    }
    if (h.wat === 'eis-toevoegen') {
      const r = K.toevoegen(K.vanState(st), { titel: h.titel, tekst: h.tekst, keuze: keuze(h.soort), toelichting: h.reden || '', context: {} });
      if (r.ok) { K.zetInState(st, r.wachtrij); toegevoegdeTitel = h.titel; }
      uitkomsten.push({ aanvaard: r.ok });
      continue;
    }
    if (h.wie === 'kantoor' || h.wat === 'kantoor-besluit') {
      uitkomsten.push({ ontbreekt: 'de wizard kan geen besluit van het Kantoor ontvangen: de status komt bij het bouwen uit sites/wizard/js/kantoor-status.js, in de browser kan niemand goedkeuren (docs/controles/werking-site.md:38)' });
      continue;
    }
    throw new KoppelstukFout(`onbekende handeling voor de wizard: ${h.wat}`);
  }
  bevestigAlsNodig();

  const heeftNiveau = () => N.zorg(st).niveau != null;
  const sel = () => N.selecteer(st);
  const resultaat = () => H.scherm('resultaat').render(st);
  const comps = () => lijst(C.sjabloon.compartimenten(st));
  const docEisen = () => comps().flatMap((c) => C.sjabloon.eisen(st, c));
  const docHtml = () => comps().map((c) => C.sjabloon.maak(st, c).html).join('\n');
  const besluitNodig = () => { const o = uitkomsten.find((u) => u.ontbreekt); if (o) ontbreekt(o.ontbreekt); };
  // Een eis die via het Kantoor is weggehaald, staat in het contract als vervallen.
  const wegIds = () => new Set(K.vanState(st).filter((x) => x.soort === 'weghalen').map((x) => x.eisId));
  const vervallen = (e) => e.vervallen === true || e.weggehaald === true || wegIds().has(e.id);
  const exportObject = () => JSON.parse(C.selectie.exportJson(sel(), { kantoor: K.vanState(st), voorstel: z.voorstel || null, richtlijnen: st.aankoop.richtlijnen || '' }));

  const m = {
    'niveau.geen': () => !heeftNiveau(),
    'niveau.K': () => v.K ?? ontbreekt('de wizard geeft zonder tendersoort en gegevens geen voorstel'),
    'niveau.D': () => N.zorg(st).D ?? ontbreekt('de wizard geeft zonder tendersoort en gegevens geen voorstel'),
    'niveau.eis': () => N.zorg(st).niveau ?? ontbreekt('de wizard geeft zonder tendersoort en gegevens geen voorstel'),
    'niveau.streef': () => N.zorg(st).streef ?? ontbreekt('de wizard geeft zonder tendersoort en gegevens geen voorstel'),
    'niveau.geldend': () => { besluitNodig(); return sel().niveau; },
    // Wat de ambtenaar op het niveauscherm leest (de tekst met "melding 'twijfel'" staat daar als uitleg).
    'niveau.twijfel': () => /twijfel|niet zeker|weten niet zeker/i.test(platteTekst(indelingHtml)),
    'niveau.uitleg': () => (platteTekst(indelingHtml).match(/Voorstel:(.*?)Bevestig/) || [, ''])[1].trim(),
    'niveau.aangeboden': () => [...indelingHtml.matchAll(/value="seal(\d)"/g)].map((x) => Number(x[1])),
    ...eisenMetingen(sel),
    // Het aantal dat de ambtenaar op het resultaatscherm leest ("SEAL-3: 72 eisen").
    'eisen.aantal': () => {
      const k = /SEAL-\d: (\d+) eisen/.exec(resultaat());
      return k ? Number(k[1]) : sel().gekozen.length;
    },
    // Eisen in het contract: de artikelen die niet vervallen zijn, plus de bijlagen van het scherm die als bijlage in het contract staan.
    'document.aantal': () => {
      const html = docHtml(), art = docEisen().filter((e) => !vervallen(e));
      const inDoc = new Set(art.map((e) => e.id));
      return art.length + sel().gekozen.filter((g) => /^bijlage-/.test(g.id) && !inDoc.has(g.id) && html.includes(g.titel)).length;
    },
    // Eisen van het scherm die niet in het contract staan. Een bijlage die als bijlage in het contract staat, telt als aanwezig.
    'document.ontbreekt': () => {
      const inDoc = new Set(docEisen().map((e) => e.id)), html = docHtml();
      const weg = new Set(K.vanState(st).filter((x) => x.soort === 'weghalen').map((x) => x.eisId));
      return sel().gekozen.filter((g) => !weg.has(g.id) && !inDoc.has(g.id) && !(/^bijlage-/.test(g.id) && html.includes(g.titel))).map((g) => g.id);
    },
    'document.extra': () => {
      const scherm = new Set(sel().gekozen.map((g) => g.id));
      return docEisen().map((e) => e.id).filter((id) => !scherm.has(id));
    },
    'document.bevatToegevoegd': () => { if (!toegevoegdeTitel) throw new KoppelstukFout('scenario voegt geen eis toe'); return docHtml().includes(toegevoegdeTitel); },
    'document.toontBron': () => /Bron/.test(platteTekst(docHtml())),
    'document.tekst': () => docHtml(),
    'export.aantal': () => exportObject().aantallen.gekozen,
    'export.bevatToegevoegd': () => { if (!toegevoegdeTitel) throw new KoppelstukFout('scenario voegt geen eis toe'); return JSON.stringify(exportObject()).includes(toegevoegdeTitel); },
    // De wizard kent geen concept: een download is het contract. Geblokkeerd is geblokkeerd voor alles.
    'status.definitiefMag': () => { besluitNodig(); return heeftNiveau() && K.magDownloaden(K.vanState(st)).mag; },
    'status.conceptMag': () => heeftNiveau() && K.magDownloaden(K.vanState(st)).mag,
    // De wizard kent geen oordeel van het Kantoor over de bibliotheek: downloaden kan zodra er een niveau is.
    'status.definitiefZonderKantoor': () => heeftNiveau() && K.magDownloaden(K.vanState(st)).mag,
    'kantoor.open': () => K.aantal(K.vanState(st)) + (z.afwijking ? 1 : 0),
    // Eisen die al "bij het Kantoor" heten zonder dat deze ambtenaar iets deed (uit sites/wizard/js/kantoor-status.js).
    'kantoor.vooringevuld': () => sel().gekozen.filter((g) => K.eisOpen(g.id)).length,
    'botsing.aantal': () => ontbreekt('de wizard doet niets met de richtlijnen: geen melding dat de SEAL-eis voorgaat (docs/controles/werking-site.md:117-119)'),
    'kantoor.besluitVerwerkt': () => { besluitNodig(); return true; },
    'kantoor.voorBibliotheek': () => { besluitNodig(); return 0; },
    // Opslaan en weer inlezen (de wizard bewaart de stand als JSON): niveau, eisen en wachtrij blijven gelijk.
    'rondreis.gelijk': () => {
      const kopie = JSON.parse(JSON.stringify(st));
      const zelfde = (a, b) => JSON.stringify(a) === JSON.stringify(b);
      return zelfde(N.voorstel(kopie).niveau, N.voorstel(st).niveau) && zelfde(N.selecteer(kopie).gekozen.map((g) => g.id), sel().gekozen.map((g) => g.id)) &&
        zelfde(K.vanState(kopie), K.vanState(st));
    },
    ...handelingMetingen(uitkomsten),
  };
  return maakSessie(m, { toestand: () => JSON.parse(JSON.stringify(st)) });
}

// ------------------------------------------------------------------ eenvoudige site
const EENVOUDIG_SOORTEN = ['openbaar', 'persoonsgegevens', 'identificatienummer', 'bijzonder', 'levensgevaar', 'staatsgeheim'];
let pagina = null;   // nagebootste pagina voor de knoppen van de eenvoudige site

// Bootst alleen na wat sites/wizard/js/eenvoudig.js van de pagina vraagt: velden met een waarde, keuzerondjes en het hoofdvak.
function maakPagina() {
  const luisteraars = {};
  const velden = {}, rondjes = {};
  const veld = (id) => ({ id, value: velden[id] ?? '', classList: { add() {}, toggle() {} }, focus() {}, setAttribute() {}, insertAdjacentElement() {}, remove() {}, hidden: false });
  const main = { innerHTML: '', addEventListener(soort, f) { luisteraars[soort] = f; }, querySelector: () => null };
  const document = {
    readyState: 'complete',
    body: { classList: { toggle() {}, add() {} }, appendChild() {} },
    getElementById(id) { if (id === 'e-main') return main; return Object.prototype.hasOwnProperty.call(velden, id) ? veld(id) : null; },
    querySelector(s) { const k = /input\[name="([^"]+)"\]:checked/.exec(s); return k && rondjes[k[1]] != null ? { value: String(rondjes[k[1]]) } : null; },
    querySelectorAll: () => [],
    createElement: () => ({ innerHTML: '', querySelector: () => null, setAttribute() {} }),
    addEventListener() {},
  };
  // eenvoudig.js luistert ook op het venster (beforeprint); Node kent dat niet, dus alleen zolang de pagina bestaat.
  const metPagina = (f) => {
    globalThis.document = document; globalThis.addEventListener = () => {};
    try { return f(); } finally { delete globalThis.document; delete globalThis.addEventListener; }
  };
  metPagina(() => laadSite().eenvoudig.start());
  return {
    html: () => main.innerHTML,
    klik(actie, attributen = {}, invoer = {}) {
      Object.keys(velden).forEach((k) => delete velden[k]); Object.keys(rondjes).forEach((k) => delete rondjes[k]);
      Object.assign(velden, invoer.velden || {}); Object.assign(rondjes, invoer.rondjes || {});
      const knop = { getAttribute: (n) => (n === 'data-actie' ? actie : attributen[n] ?? null) };
      // De klikafhandeling vraagt eerst naar de keuzelijsten; alleen de knop zelf is hier raak.
      metPagina(() => luisteraars.click({ target: { closest: (kiezer) => (kiezer === '[data-actie]' ? knop : null) } }));
    },
    wijzigVinkje(gegeven, aan) {
      const t = { id: '', checked: aan, hasAttribute: (n) => n === 'data-gegeven', getAttribute: () => gegeven };
      metPagina(() => luisteraars.change({ target: t }));
    },
  };
}

function eenvoudigSessie(invoer) {
  const C = laadSite(), T = C.eenvoudig._test;
  if (invoer.toets) return regelSessie(invoer.toets);
  if (invoer.selectie) return selectieSessie(invoer);
  if (!pagina) pagina = maakPagina();
  const soorten = lijst(invoer.gegevenssoorten);
  if (invoer.tendersoort === 'onbekend') {
    ontbreekt('de eenvoudige site kent geen onbekende soort inkoop: de knop Volgende blijft uit tot een van de 107 soorten is gekozen (docs/controles/werking-site.md:70)');
  }
  if (soorten.includes('onbekend')) {
    ontbreekt("de eenvoudige site heeft geen keuze 'weet ik niet' voor gegevens (docs/controles/werking-site.md:70)");
  }
  if (invoer.kolommen) ontbreekt('de eenvoudige site kent geen kolomkoppen; gegevens komen uit zes vinkjes (docs/controles/werking-site.md:108)');
  const sc = invoer.scope || {};
  const heeftScope = lijst(sc.omvang).length || sc.applicaties != null || lijst(sc.veldgroepen).length || sc.toegangLeverancier;
  const S = { stap: 3, org: invoer.organisatie || '', naam: invoer.naam || '', richtlijnen: invoer.richtlijnen || '', bestand: '',
    tender: invoer.tendersoort || '', tenderHand: !!invoer.tendersoort, gegevens: {}, gegevensHand: false, niveauOk: false,
    afwijking: null, weg: {}, toe: [], puntIds: {}, aftekenaar: 'A. Ambtenaar', functie: 'inkoopadviseur' };
  if (invoer.tekst) {
    // Vrije tekst: de site herkent zelf de soort inkoop en de gegevens.
    S.richtlijnen = invoer.tekst; S.tender = ''; S.tenderHand = false;
  } else {
    // 'wettelijk' bestaat niet als vinkje (D2, gelijk aan persoonsgegevens); alleen een fout als het de enige soort is.
    const bruikbaar = soorten.filter((s) => EENVOUDIG_SOORTEN.includes(s));
    if (soorten.length && !bruikbaar.length) ontbreekt(`de eenvoudige site heeft geen vinkje voor: ${soorten.join(', ')}`);
    bruikbaar.forEach((s) => { S.gegevens[s] = true; });
    S.gegevensHand = true;
  }
  T.S = S;
  const uitkomsten = [];
  let toegevoegdeTitel = null;
  const soortRadio = (s) => (s === 'fout-in-systeem' ? 'systeem' : s === 'tenderspecifiek' ? 'tender' : '');
  const rijen = () => T.eisenlijst().eisen.filter((e) => !e.toegevoegd);

  for (const h of lijst(invoer.handelingen)) {
    if (h.wat === 'niveau-bevestigen') { uitkomsten.push({ aanvaard: !!T.voorstel() }); continue; }
    if (h.wat === 'niveau-kiezen') {
      const voor = JSON.stringify(T.S.afwijking);
      pagina.klik('afwijking-opslaan', {}, { rondjes: { 'e-naar': h.niveau, 'e-soort-n': soortRadio(h.soort) }, velden: { 'e-reden-n': h.reden || '', 'e-afwijk': '' } });
      const a = T.S.afwijking;
      // De site zet een keuze onder 2 stil op 2 (Math.max(2, naar)); dat is niet wat gevraagd werd.
      uitkomsten.push({ aanvaard: JSON.stringify(a) !== voor && !!a && a.naar === h.niveau });
      continue;
    }
    if (h.wat === 'gegevenssoort-wijzigen') {
      if (!EENVOUDIG_SOORTEN.includes(h.van)) throw new KoppelstukFout(`geen vinkje '${h.van}' op de eenvoudige site`);
      pagina.wijzigVinkje(h.van, false);
      if (h.naar && h.naar !== 'weg') pagina.wijzigVinkje(h.naar, true);
      uitkomsten.push({ aanvaard: true });
      continue;
    }
    if (h.wat === 'eis-weghalen') {
      const e = kiesEis(rijen(), h.eis);
      if (!e) throw new KoppelstukFout(`geen eis voor aanduiding '${h.eis}'`);
      const voor = T.eisenlijst();
      pagina.klik('weg-opslaan', { 'data-id': e.id }, { velden: { 'e-reden-e': h.reden || '' }, rondjes: { 'e-soort-e': soortRadio(h.soort) } });
      const na = T.eisenlijst();
      // Aanvaard als de site de afwijking echt verwerkt: de eis is weg, of (kern-eis) wacht op het Kantoor.
      // Een wettelijke eis blijft staan, ook als de site de reden opslaat (sites/wizard/js/eenvoudig.js:152).
      uitkomsten.push({ aanvaard: na.weg.length > voor.weg.length, eis: e.id });
      continue;
    }
    if (h.wat === 'eis-toevoegen') {
      const voor = T.S.toe.length;
      pagina.klik('toe-opslaan', {}, { velden: { 'e-toe-titel': h.titel || '', 'e-toe-tekst': h.tekst || '', 'e-reden-t': h.reden || '' }, rondjes: { 'e-soort-t': soortRadio(h.soort) } });
      const ok = T.S.toe.length > voor;
      // Ook bij een weigering onthouden: dan meet document.bevatToegevoegd dat de eis niet in het rapport staat.
      toegevoegdeTitel = h.titel;
      uitkomsten.push({ aanvaard: ok });
      continue;
    }
    if (h.wie === 'kantoor' || h.wat === 'kantoor-besluit') {
      uitkomsten.push({ ontbreekt: 'de eenvoudige site kan geen besluit van het Kantoor ontvangen: de knop "Aanvraag voor het Kantoor downloaden (concept)" downloadt alleen een bestand en er komt niets terug (docs/controles/werking-site.md:75-78)' });
      continue;
    }
    throw new KoppelstukFout(`onbekende handeling voor de eenvoudige site: ${h.wat}`);
  }
  const eindstand = JSON.parse(JSON.stringify(T.S));
  const met = (f) => () => { T.S = JSON.parse(JSON.stringify(eindstand)); return f(); };
  const geenVoorstel = 'de eenvoudige site geeft zonder soort inkoop geen voorstel';
  const vs = () => T.voorstel() || ontbreekt(geenVoorstel);
  const besluitNodig = () => { const o = uitkomsten.find((u) => u.ontbreekt); if (o) ontbreekt(o.ontbreekt); };
  const metScope = (f) => () => {
    if (heeftScope) ontbreekt('de eenvoudige site geeft geen scope, omvang of tweede soort mee aan de selectie (docs/controles/matrix-gelijk-in-alle-systemen.md:114)');
    return f();
  };
  const rapport = () => T.rapportHtml(true);
  const liAantal = (html) => html.split('<ol class="r-eisen">').slice(1).reduce((n, d) => n + ((d.split('</ol>')[0].match(/<li>/g) || []).length), 0);

  const m = {
    'niveau.geen': met(() => !T.voorstel()),
    'niveau.K': met(() => vs().K),
    'niveau.D': met(() => vs().D),
    'niveau.eis': met(() => vs().eis),
    'niveau.streef': met(() => vs().streef),
    'niveau.geldend': met(() => { besluitNodig(); vs(); return T.niveau().eis; }),
    'niveau.twijfel': met(() => !!vs().twijfel),
    'niveau.uitleg': met(() => lijst(vs().uitleg).join(' ')),
    // Het afwijkformulier biedt 2, 3 en 4 aan; lager bestaat niet (sites/wizard/js/eenvoudig.js, scherm 2).
    'niveau.aangeboden': met(() => { T.S.stap = 2; pagina.klik('afwijking-open'); return [...pagina.html().matchAll(/name="e-naar" value="(\d)"/g)].map((x) => Number(x[1])); }),
    'eisen.aantal': met(metScope(() => T.eisenlijst().eisen.length)),
    'eisen.ids': met(metScope(() => T.eisenlijst().eisen.map((e) => e.id))),
    'eisen.afgevallen': () => ontbreekt('de eenvoudige site toont de afgevallen eisen niet, op het scherm noch in het rapport (docs/controles/werking-site.md:87-88)'),
    'eisen.totaal': () => ontbreekt('de eenvoudige site toont de afgevallen eisen niet, op het scherm noch in het rapport (docs/controles/werking-site.md:87-88)'),
    'eisen.afgevallenZonderReden': () => ontbreekt('de eenvoudige site toont de afgevallen eisen niet, op het scherm noch in het rapport (docs/controles/werking-site.md:87-88)'),
    'eisen.zonderBron': met(() => rijen().filter((e) => !String(e.bron || '').trim()).length),
    'eisen.wettelijkAfgevallenOpScope': () => ontbreekt('de eenvoudige site geeft geen scope mee, dus er valt niets af op scope (docs/controles/matrix-gelijk-in-alle-systemen.md:114)'),
    'eisen.openVragen': met(() => lijst(T.eisenlijst().vragen).length),
    'document.aantal': met(() => liAantal(rapport())),
    'document.ontbreekt': met(() => { const html = rapport(); return T.eisenlijst().eisen.filter((e) => !html.includes(escHtml(e.titel))).map((e) => e.id); }),
    'document.extra': met(() => { const n = liAantal(rapport()) - T.eisenlijst().eisen.length; return n > 0 ? [`${n} meer in het rapport dan op het scherm`] : []; }),
    'document.bevatToegevoegd': met(() => { if (!toegevoegdeTitel) throw new KoppelstukFout('scenario voegt geen eis toe'); return rapport().includes(escHtml(toegevoegdeTitel)); }),
    'document.toontBron': met(() => /Bron/.test(platteTekst(rapport()))),
    'document.tekst': met(() => rapport()),
    'export.aantal': () => ontbreekt('de eenvoudige site heeft geen gegevensexport van de eisenset (alleen rapport, Word en de aanvraag voor het Kantoor)'),
    'export.bevatToegevoegd': () => ontbreekt('de eenvoudige site heeft geen gegevensexport van de eisenset (alleen rapport, Word en de aanvraag voor het Kantoor)'),
    // Definitief = de stempel "Gereed" op het rapport; "Concept" is niet definitief (sites/wizard/js/eenvoudig.js:347-350).
    'status.definitiefMag': met(() => { besluitNodig(); if (!T.voorstel()) return false; return /r-stempel">Gereed</.test(rapport()); }),
    'status.conceptMag': met(() => !!T.voorstel()),
    // De eenvoudige site kent geen oordeel van het Kantoor over de bibliotheek: de stempel hangt er niet van af.
    'status.definitiefZonderKantoor': met(() => !!T.voorstel() && /r-stempel">Gereed</.test(rapport())),
    'kantoor.open': met(() => T.bijKantoor().length),
    'kantoor.vooringevuld': () => 0,   // de eenvoudige site laadt kantoor-status.js niet (sites/wizard/ambtenaar.html)
    'botsing.aantal': met(() => T.botsingen().length),
    'kantoor.besluitVerwerkt': () => { besluitNodig(); return true; },
    'kantoor.voorBibliotheek': () => { besluitNodig(); return 0; },
    // Opslaan en weer inlezen (de site bewaart de stand als JSON in localStorage): eisen en Kantoor-punten blijven gelijk.
    'rondreis.gelijk': met(() => {
      const voor = JSON.stringify([T.niveau(), T.eisenlijst().eisen.map((e) => e.id), T.bijKantoor()]);
      T.S = JSON.parse(JSON.stringify(T.S));
      return voor === JSON.stringify([T.niveau(), T.eisenlijst().eisen.map((e) => e.id), T.bijKantoor()]);
    }),
    ...handelingMetingen(uitkomsten),
  };
  return maakSessie(m, { toestand: () => JSON.parse(JSON.stringify(eindstand)) });

}
function escHtml(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

export const wizard = {
  id: 'oud-site-wizard', label: 'oud-site (wizard)',
  open: (invoer) => wizardSessie(invoer),
};
export const eenvoudig = {
  id: 'oud-site-eenvoudig', label: 'oud-site (eenvoudige site)',
  open: (invoer) => eenvoudigSessie(invoer),
};
