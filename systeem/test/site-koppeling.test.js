// De koppeling tussen de site en Ons systeem (site/js/ons-systeem.js ↔ POST /api/meetbaar, KOPPELING-SITE.md §1).
// Laadt alle scripts van site/index.html in de volgorde van de browser, zonder DOM. Beide routes van de site eindigen in
// zelfResultaat(state) (site/js/schermen-b.js): het scherm toont de eisen van zelfSelectie(state) en geeft die met de
// datasoorten aan het paneel (CS.onsSysteem.sectie), dat de body maakt met CS.onsSysteem.aanvraagVoor.
// zelfSelectie is privé: deze test bouwt hem na, vergelijkt met het scherm en met een eigen referentie voor de body,
// en stuurt de body door valideerAanvraag en de echte API (mockprovider, opslag in het geheugen).
import { deepEqual, equal, ok, match, doesNotMatch, throws } from 'node:assert/strict';
import test from 'node:test';
import { valideer, valideerAanvraag, LIMIETEN, GEGEVENSSOORTEN } from '../src/meetbaar-invoer.js';
import { leesToets } from '../src/toets-b.js';
import { lees, leesTekst, laadVolledigeSite, metSite, maakTestApi, velden, matcht } from './hulp.js';

const { CS, scripts } = laadVolledigeSite();
const clausules = lees('data/clausules.json');
const AANTAL = { aantalClausules: clausules.aantal };
const valideerKopie = (body) => valideerAanvraag(structuredClone(body), AANTAL);

const inSite = (fn) => metSite(CS, fn);
const scherm = (id) => CS.schermen.find((s) => s.id === id);
const casus = (id) => CS.casussen.find((c) => c.id === id);
const lijstOf = (x) => (Array.isArray(x) ? x : x ? [x] : []); // zelfde als lijstOf in schermen-b.js
const ids = (l) => l.map((e) => e.id);
const buiten = (a, b) => a.filter((x) => !b.includes(x));
const PERSOONLIJK = ['persoonsgegevens', 'bijzonder'];

const { vraag } = maakTestApi();
const post = (body) => vraag('POST', '/api/meetbaar', structuredClone(body));

// ---------------------------------------------------------------------------------------------
// Nabouw van de site (schermen-b.js: zelfSelectie, datasoortenUitGegevens, kolommenVan). Precies, regel voor regel.

function kolommenVan(state) {
  let l = [];
  try {
    l = lijstOf(CS.sjabloon?.compartimenten ? CS.sjabloon.compartimenten(state) : CS.indeling.compartimenten(state));
  } catch { l = []; }
  return l.flatMap((c) => lijstOf(c.kolommen)).filter((e) => e?.kolom).map((e) => e.kolom);
}
function datasoortenUitGegevens(state) {
  const bekend = CS.selectieregels.selectie.datasoorten || [];
  return [...new Set(kolommenVan(state).map((k) => k.soort).filter((s) => bekend.includes(s)))];
}
/** Wat zelfSelectie(state) doet: { r, invoer } met invoer = precies wat CS.selectie.selecteer kreeg. */
function selectieZoalsSite(state) {
  const z = state.zelf || {}, a = state.aankoop || {};
  const niveau = CS.selectie.niveauVan(z.niveau);
  const aankoopTender = a.tender && a.tender !== 'anders' ? [a.tender] : [];
  let invoer;
  if (state.ingang !== 'zelf') {
    // Gegevensroute (niveau.js, selectieInvoer): de tenders komen uit z.tenders (de voorbeeldcasus; z.tender2 telt hier
    // niet), en zonder gekozen scope of omvang volgen die uit state.invoer.waarden, anders wordt niets weggestreept.
    const w = state.invoer?.waarden || {};
    const tenders = lijstOf(z.tenders).length ? z.tenders.slice() : aankoopTender;
    let scope = lijstOf(z.scopes).slice();
    if (!scope.length && typeof w.omvang === 'string' && w.omvang && Object.hasOwn(CS.selectie.scopes(), w.omvang)) scope = [w.omvang];
    const omvang = z.omvang || (typeof w.applicaties === 'number' && w.applicaties > 0 ? w.applicaties : undefined);
    invoer = {
      niveau, tender: tenders.length ? tenders : null, scope: scope.length ? scope : undefined, omvang,
      datasoorten: datasoortenUitGegevens(state),
    };
  } else {
    const tender = [...aankoopTender];
    if (z.tender2 && !tender.includes(z.tender2)) tender.push(z.tender2);
    const scope = lijstOf(z.scopes).length ? z.scopes : z.scope;
    invoer = { niveau, tender: tender.length ? tender : null, scope, omvang: z.omvang };
  }
  const r = CS.selectie.selecteer(invoer);
  r.niveau = niveau;
  return { r, invoer };
}
/** Het resultaatscherm (kantoor.js leest globalThis.CS bij het tekenen). */
const tekenResultaat = (state) => inSite(() => scherm('resultaat').render(state));
/** Wat het resultaatscherm echt toont: niveau, aantal en de titels van de eisen, in volgorde. */
function resultaatVanSite(state) {
  const html = tekenResultaat(state);
  const kop = /SEAL-(\d): (\d+) eis(?:en)? voor het hele systeem/.exec(html);
  ok(kop, 'het resultaatscherm is zelfResultaat (één niveau voor het hele systeem)');
  // De eisenlijst staat in de uitklap van kantoor.js (<ul class="lijst kantoor-eisen">), zonder kantoor.js in <ul class="lijst">.
  const d = /<h2 class="tussenkop">Eisen<\/h2><details[^>]*><summary>[^<]*<\/summary><ul class="lijst(?: kantoor-eisen)?">(.*?)<\/ul>/
    .exec(html);
  ok(d, 'eisenlijst op het resultaatscherm');
  const tekens = { '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'", '&amp;': '&' };
  const titels = [...d[1].matchAll(/<li[^>]*><strong>(.*?)<\/strong>/g)]
    .map((x) => x[1].replace(/&(?:lt|gt|quot|#39|amp);/g, (t) => tekens[t]));
  return { niveau: Number(kop[1]), aantal: Number(kop[2]), titels };
}
/** Teken het resultaatscherm en vang op wat het aan het paneel geeft. */
function paneelVanSite(state) {
  const echt = CS.onsSysteem.sectie;
  const aanroepen = [];
  CS.onsSysteem.sectie = (...a) => { aanroepen.push(a); return echt(...a); };
  try {
    const html = tekenResultaat(state);
    equal(aanroepen.length, 1, 'het resultaatscherm roept het paneel precies één keer aan');
    return { html, r: aanroepen[0][1], datasoorten: aanroepen[0][2] };
  } finally {
    CS.onsSysteem.sectie = echt;
  }
}

// ---------------------------------------------------------------------------------------------
// Referentie voor de body van het paneel (hoort niet in site/).

/** Kolomsoorten in de woordenlijst van func.gegevenssoorten (zonder 'onbekend': dat geeft 400). */
const soortenUitGegevens = (state) => [...new Set(kolommenVan(state).map((k) => k.soort))].filter((s) => GEGEVENSSOORTEN.includes(s));

/** Waar het niveau vandaan komt, per route. Hoogstens LIMIETEN.niveauHerkomst tekens (anders 413). */
function niveauHerkomst(state, r) {
  const z = state.zelf || {};
  const n = `SEAL-${r.niveau}`;
  let t;
  if (state.ingang === 'zelf') {
    const profiel = /^profiel/i.test(z.niveau || '') ? `profiel ${String(z.niveau).slice(-1).toUpperCase()} (${n})` : n;
    t = `Gekozen door de inkoper: ${profiel}, ingang "Ik weet het niveau al".`;
  } else {
    const v = CS.selectie.niveauVan(z.voorstel);
    const bron = '(hoogste niveau van de aangeleverde gegevens)';
    if (v == null) t = `Gekozen door de inkoper: ${n}. De site kon uit de gegevens geen niveau voorstellen.`;
    else if (v === r.niveau) t = `Voorstel van de site ${bron}, bevestigd door de inkoper: ${n}.`;
    else t = `Gekozen door de inkoper: ${n}, ${r.niveau < v ? 'lager' : 'hoger'} dan het voorstel SEAL-${v} ${bron}.`;
    const ond = String(z.onderbouwing || '').trim();
    if (ond && v != null && v !== r.niveau) t += ` Onderbouwing: ${ond}`;
  }
  return t.length > LIMIETEN.niveauHerkomst ? `${t.slice(0, LIMIETEN.niveauHerkomst - 1)}…` : t;
}

/**
 * De body van POST /api/meetbaar uit de state van de site, zoals zelfResultaat die toont. `keuzes` is wat de gebruiker
 * kiest (leveringsmodel, bestuurslaag); `opties.soorten` alleen bij "Ik weet het niveau al"; `opties.toets` voor B3/B7.
 * Gooit een Error met wat de site eerst moet vragen.
 */
function bouwAanvraag(state, keuzes = {}, opties = {}) {
  const z = state.zelf || {};
  const { r, invoer } = selectieZoalsSite(state);
  // niveauVan('') geeft null en selecteer valt dan stil terug op SEAL-0: nooit zo versturen.
  if (r.niveau == null) throw new Error('Kies eerst een SEAL-niveau of profiel.');
  if (state.ingang === 'zelf' && !Array.isArray(opties.soorten)) {
    throw new Error('Vraag welke gegevens de leverancier verwerkt: de ingang "Ik weet het niveau al" kent ze niet.');
  }
  const soorten = state.ingang === 'zelf' ? opties.soorten : soortenUitGegevens(state);
  const mist = ['leveringsmodel', 'bestuurslaag'].filter((k) => !(keuzes[k] || CS.onsSysteem[`${k}Voor`](state).waarde));
  if (mist.length) throw new Error(`Vraag eerst: ${mist.join(', ')}.`);
  const inv = CS.onsSysteem.invoerVoor(state, { niveau: `seal${r.niveau}`, soorten }, keuzes);
  const body = {
    casus: {
      naam: inv.naam,
      organisatie: inv.organisatie,
      bestuurslaag: inv.func.bestuurslaag,
      func: inv.func,
      selectie: {
        niveau: r.niveau,
        niveauHerkomst: niveauHerkomst(state, r),
        tendersoort: inv.func.tendersoort || null, // één id; z.tender2 kan niet mee (zie de test over tendersoort)
        scope: {
          omvang: lijstOf(z.scopes).length ? z.scopes.slice() : lijstOf(z.scope), // altijd een lijst met tekst
          schaal: r.applicaties ? { applicaties: r.applicaties } : {},
          veldgroepen: [], // de site geeft geen veldgroepen aan selecteer
          datasoorten: invoer.datasoorten || [], // precies wat selecteer kreeg; [] = selecteer nam 'openbaar' aan
          voorwaarden: {},
        },
      },
      ...(opties.toets ? { toets: opties.toets } : {}),
    },
    gekozen: ids(r.gekozen),
    // kern: selectie.js (R-KERN) zet dit op elke afvaller; valideerAanvraag laat het toe
    afvallers: r.afvallers.map(({ id, titel, regel, groep, reden, zichtbaar, kern }) =>
      ({ id, titel, regel, groep, reden, zichtbaar, kern })),
  };
  return { body, r, invoer };
}

// ---------------------------------------------------------------------------------------------
// De casussen door de site, zoals laadCasus (schermen-a.js) ze laadt.

const aankoopVoor = (c) => ({
  naam: `Voorbeeld: ${c.titel}`, organisatie: c.organisatie || '', organisatieGroep: c.organisatieGroep || '',
  bestuurslaag: c.bestuurslaag || '', kritikaliteit: c.kritikaliteit || 'kern', tender: c.tender || '', tenderAnders: '', kenmerken: [],
});
function klasse(applicaties) {
  if (!applicaties) return '';
  const k = CS.selectie.omvangKlassen();
  return Object.keys(k).filter((x) => applicaties >= k[x].vanaf_applicaties)
    .sort((a, b) => k[b].vanaf_applicaties - k[a].vanaf_applicaties)[0];
}
// Keuzes van de gebruiker voor casussen zonder selectie-blok: aannames van deze test (staan in de testnaam).
const KLEIN_SAAS = { scopes: ['saas'], omvang: 'klein', leveringsmodel: 'saas' };
const AANNAMES = {
  'denhaag-edepot-openbaar': KLEIN_SAAS,
  'denhaag-edepot-burgerdossiers': KLEIN_SAAS,
  zaaksysteem: { ...KLEIN_SAAS, niveau: 3 }, // = casus zaaksysteem-saas van het systeem
  forensisch: { ...KLEIN_SAAS, leveringsmodel: 'maatwerk' },
  standaardsoftware: { leveringsmodel: 'on-premise' }, // licenties die de opdrachtgever zelf draait
};
function keuzeVoor(c) {
  const s = c.selectie, eigen = AANNAMES[c.id] || {};
  return {
    niveau: s ? s.niveau : eigen.niveau ?? null, // null: het voorstel van de site
    scopes: s ? lijstOf(s.scope).slice() : eigen.scopes,
    omvang: s ? klasse(s.applicaties) : eigen.omvang,
    tender2: s && Array.isArray(s.tender) ? s.tender[1] : '',
    tenders: s?.tender ? lijstOf(s.tender).slice() : [],
    leveringsmodel: eigen.leveringsmodel,
  };
}
const kolommenVoor = (c) => CS.indeling.kolommenUitBestand({ bladen: [{ naam: 'Casus', kolommen: c.kolommen }] });

function nieuweState(c, ingang) {
  const s = CS.nieuweState();
  s.ingang = ingang;
  s.aankoop = aankoopVoor(c);
  return s;
}
/** Gegevensroute: indeling rendert het voorstel, de gebruiker bevestigt (of kiest een ander niveau), scope en omvang. */
function stateGegevens(c, { niveau = null, onderbouwing = '' } = {}) {
  const k = keuzeVoor(c);
  const s = nieuweState(c, 'gegevens');
  s.kolommen = kolommenVoor(c);
  const ind = scherm('indeling');
  ind.render(s); // zet z.voorstel = z.niveau = hoogste niveau van de kolommen
  if (niveau != null) s.zelf.niveau = `seal${niveau}`;
  // de gegevensroute leest z.tenders (laadCasus zet daar de tenders van het selectie-blok)
  Object.assign(s.zelf, {
    bevestigd: true, scopes: k.scopes.slice(), scope: k.scopes[0], omvang: k.omvang, tender2: k.tender2, tenders: k.tenders, onderbouwing,
  });
  deepEqual(ind.valideer(s), [], `${c.id}: het voorstelscherm laat de gebruiker door`);
  return s;
}
/** "Ik weet het niveau al": niveau of profiel, één scope, een omvangklasse (zelfVan bewaart strings, omvang standaard 'klein'). */
function stateZelf(c, { niveau } = {}) {
  const k = keuzeVoor(c);
  const s = nieuweState(c, 'zelf');
  const voorstel = CS.indeling.samenvatting({ ...s, kolommen: kolommenVoor(c) }).hoogste;
  s.zelf = { niveau: niveau ?? (k.niveau != null ? `seal${k.niveau}` : voorstel), scope: k.scopes[0], omvang: k.omvang || 'klein' };
  return s;
}
/** Verwerkt de leverancier in deze casus persoonsgegevens? Het eerlijke antwoord op de vraag van het paneel. */
const heeftPersoonsgegevens = (c) => soortenUitGegevens(stateGegevens(c)).some((s) => PERSOONLIJK.includes(s));

const TOETS_BAG = lees('casussen/bag-purmerend.json').toets;
/** Wat de gebruiker in het paneel kiest: altijd het leveringsmodel, persoonsgegevens als de site het niet weet, BAG ook B3/B7. */
function keuzesPaneel(c, state) {
  const k = { leveringsmodel: keuzeVoor(c).leveringsmodel || CS.onsSysteem.leveringsmodelVoor(state).waarde };
  if (!CS.onsSysteem.persoonsgegevensBekend(state)) k.persoonsgegevens = heeftPersoonsgegevens(c) ? 'ja' : 'nee';
  if (c.id === 'bag') Object.assign(k, TOETS_BAG.beschikbaarheid);
  return k;
}
/** Dezelfde keuzes voor de referentie. */
function optiesReferentie(state, kp) {
  const o = {};
  if (state.ingang === 'zelf') o.soorten = kp.persoonsgegevens === 'ja' ? ['persoonsgegevens'] : [];
  const antwoorden = Object.fromEntries(['B3', 'B7'].filter((v) => kp[v]).map((v) => [v, kp[v]]));
  if (Object.keys(antwoorden).length) o.toets = { beschikbaarheid: antwoorden, herkomst: 'inkoper' };
  return o;
}
/** Body zonder de vrije tekst, om paneel en referentie te vergelijken. */
function zonderTekst(body) {
  const b = structuredClone(body);
  b.casus.selectie.niveauHerkomst = '';
  return b;
}
/** De body van het paneel voor een casus en route, met de keuzes van de gebruiker. */
function paneelBody(state, c, extra = {}) {
  const { r, datasoorten } = paneelVanSite(state);
  return { body: CS.onsSysteem.aanvraagVoor(state, r, datasoorten, { ...keuzesPaneel(c, state), ...extra }), r, datasoorten };
}

// ---------------------------------------------------------------------------------------------

// De API kent de hele bibliotheek uit data/clausules.json. De site mag achterlopen (9 dec: 119 ids, die bestaan allemaal
// nog). Hard is alleen dat elke id van de site in het systeem staat.
test('elke clausule van de site kent het systeem (anders 400 onbekende_clausule)', () => {
  const site = ids(CS.selectieregels.eisen), systeem = ids(clausules.clausules);
  deepEqual(buiten(site, systeem), [],
    'clausules die de site kiest maar het systeem niet kent: draai python3 systeem/scripts/bouw_selectie.py en commit data/clausules.json');
  // Heeft de site even veel clausules als het systeem, dan moeten het dezelfde zijn (geen half bijgewerkte site).
  if (site.length === systeem.length) deepEqual(buiten(systeem, site), [], 'clausules die het systeem kent maar de site niet');
});

// Een site die nog op de bibliotheek van 9 dec staat, blijft werken. De keuze van 119 komt uit de opname van het zaaksysteem.
test('compatibiliteit: 119 ids van 9 dec → 201; met de nieuwe ids begrippen en ict-step-in → ook 201', async () => {
  const c = casus('zaaksysteem');
  const state = stateGegevens(c);
  const opname = lees('ui/proef/meetbaar-zaaksysteem-saas.json').meetbaar;
  equal(opname.selectie.bibliotheek.aantal, 119);
  const body = {
    ...paneelBody(state, c).body,
    gekozen: opname.clausules.map((x) => x.id),
    afvallers: opname.selectie.afvallers.map(({ id, titel, regel, groep, reden }) => ({ id, titel, regel, groep, reden })),
  };
  const oud = new Set([...body.gekozen, ...body.afvallers.map((a) => a.id)]);
  equal(oud.size, 119);

  const eerst = await post(body);
  equal(eerst.status, 201, eerst.data.fout);
  equal(eerst.data.telling.clausules, body.gekozen.length);

  const nieuweIds = ['begrippen', 'ict-step-in'];
  for (const id of nieuweIds) ok(!oud.has(id) && clausules.clausules.some((x) => x.id === id), `${id} is nieuw in de bibliotheek van 141`);
  const met = { ...structuredClone(body), gekozen: [...body.gekozen, ...nieuweIds] };
  valideerKopie(met);
  const dan = await post(met);
  equal(dan.status, 201, dan.data.fout);
  equal(dan.data.telling.clausules, body.gekozen.length + 2);
  for (const id of nieuweIds) ok(dan.data.clausules.some((x) => x.id === id), `${id} staat in het Meetbaar`);
  // begrippen heeft twee open plekken die geen regel kent: zichtbaar onbekend, in te vullen door de inkoper.
  const begrippen = dan.data.clausules.find((x) => x.id === 'begrippen');
  equal(begrippen.openPlekken.length, 2);
  for (const p of begrippen.openPlekken) equal(p.soort, 'onbekend');
  // Een id die ook de bibliotheek van 141 niet kent, blijft een 400 die alleen die id noemt.
  const fout = await post({ ...structuredClone(body), gekozen: [...body.gekozen, ...nieuweIds, 'bestaat-niet'] });
  equal(fout.status, 400);
  equal(fout.data.code, 'onbekende_clausule');
  match(fout.data.fout, /bestaat-niet/);
  doesNotMatch(fout.data.fout, /begrippen|ict-step-in/);
});

// Alle varianten: elke casus, beide routes; bij een casusniveau ook de gegevensroute op dat niveau, plus één profiel.
function varianten() {
  const uit = [];
  for (const c of CS.casussen) {
    const k = keuzeVoor(c);
    const aanname = c.selectie ? 'selectie-blok' : `aanname: ${k.scopes.join('+')}, ${k.omvang || 'omvang onbekend'}`;
    uit.push({ c, naam: `${c.id} / gegevensroute, voorstel bevestigd (${aanname})`, state: () => stateGegevens(c) });
    if (k.niveau != null) {
      const onderbouwing = 'Niveau van de voorbeeldcasus (aanname van het team).';
      uit.push({
        c, naam: `${c.id} / gegevensroute, niveau van de casus SEAL-${k.niveau}`,
        state: () => stateGegevens(c, { niveau: k.niveau, onderbouwing }),
      });
    }
    uit.push({ c, naam: `${c.id} / Ik weet het niveau al (${aanname})`, state: () => stateZelf(c) });
  }
  const z = casus('zaaksysteem');
  uit.push({ c: z, naam: 'zaaksysteem / Ik weet het niveau al, profiel B', state: () => stateZelf(z, { niveau: 'profielB' }) });
  return uit;
}
const GESLAAGD = [];

for (const v of varianten()) {
  test(`aanvraag: ${v.naam}`, async () => {
    const state = v.state();
    const zelf = state.ingang === 'zelf';

    // 1. De nabouw is wat de site toont en aan het paneel geeft.
    const { r, invoer } = selectieZoalsSite(state);
    velden(resultaatVanSite(state), { niveau: r.niveau, aantal: r.gekozen.length, titels: r.gekozen.map((e) => e.titel) },
      'op het resultaatscherm:');
    const paneel = paneelVanSite(state);
    match(paneel.html, /id="os-sectie"/, 'het paneel staat op het resultaatscherm');
    equal(paneel.r.niveau, r.niveau);
    deepEqual(ids(paneel.r.gekozen), ids(r.gekozen), 'het paneel krijgt de eisen van het scherm');
    deepEqual(paneel.r.afvallers, r.afvallers, 'het paneel krijgt de afvallers van het scherm');
    deepEqual(paneel.datasoorten, zelf ? [] : invoer.datasoorten, 'het paneel krijgt de datasoorten waarmee de site selecteerde');

    // 2. Het paneel vraagt wat de site niet weet; daarna is de body gelijk aan de referentie.
    const kp = keuzesPaneel(v.c, state);
    const gevraagd = CS.onsSysteem.nogTeKiezen(state, {});
    ok(gevraagd.includes('leveringsmodel'), 'het paneel vraagt altijd het leveringsmodel');
    equal(gevraagd.includes('persoonsgegevens'), !CS.onsSysteem.persoonsgegevensBekend(state));
    deepEqual(CS.onsSysteem.nogTeKiezen(state, kp), [], 'na de keuzes valt er niets meer te kiezen');
    const body = CS.onsSysteem.aanvraagVoor(state, paneel.r, paneel.datasoorten, kp);
    const referentie = bouwAanvraag(state, { leveringsmodel: kp.leveringsmodel }, optiesReferentie(state, kp)).body;
    deepEqual(zonderTekst(body), zonderTekst(referentie), 'body van het paneel = referentie (buiten niveauHerkomst)');
    for (const b of [body, referentie]) {
      const h = b.casus.selectie.niveauHerkomst;
      ok(h.length > 0 && h.length <= LIMIETEN.niveauHerkomst, 'niveauHerkomst ingevuld en niet te lang');
      doesNotMatch(h, /Contractsjablonen op maat/, 'niet de herkomst van de oude indeling per kaart');
    }
    if (zelf) match(body.casus.selectie.niveauHerkomst, /zelf gekozen/);

    // 3. Geldig volgens het contract.
    valideerKopie(referentie);
    const gecontroleerd = valideerKopie(body);
    equal(gecontroleerd.casus.selectie.niveau, r.niveau);
    equal(gecontroleerd.casus.func.persoonsgegevens, zelf ? kp.persoonsgegevens === 'ja' : heeftPersoonsgegevens(v.c));
    // Gegevensroute: wat func zegt over persoonsgegevens = wat selecteer aannam.
    if (!zelf) {
      equal(gecontroleerd.casus.func.persoonsgegevens, invoer.datasoorten.some((d) => PERSOONLIJK.includes(d)),
        'func.persoonsgegevens volgt de datasoorten van de selectie');
    }

    // 4. Door de echte API (mock): 201, geen fouten, voorstellen.
    const { status, data } = await post(body);
    equal(status, 201, data.fout);
    equal(data.ai.fouten, 0);
    ok(data.voorstellen.length > 0, 'er komen voorstellen uit');
    deepEqual(data.voorstellen.filter((x) => x.status === 'fout' || x.fout).map((x) => x.id), []);
    velden(data, {
      'selectie.telling.gekozen': body.gekozen.length, 'selectie.telling.afgevallen': body.afvallers.length,
      'invoer.selectie.niveau': r.niveau,
    });

    // 5. BAG: de toetsantwoorden komen terug als kandidaat (B7 → hersteltijd en herstelpunt).
    if (body.casus.toets) {
      deepEqual(data.toetsantwoorden.map((x) => x.vraag).sort(), ['B3', 'B7']);
      for (const g of ['hersteltijd', 'herstelpunt']) {
        const vs = data.voorstellen.find((x) => x.grootheid === g);
        ok(vs, `${g}: grootheid aanwezig op SEAL-${r.niveau}`);
        equal(vs.bron.bronId, 'toets:B7', `${g}: bovenste kandidaat uit toets B7`);
      }
    }
    GESLAAGD.push(v.naam);
  });
}

test('overzicht van alle aanvragen', () => {
  equal(GESLAAGD.length, varianten().length, 'alle varianten gaven een geldige aanvraag');
});

// ---------------------------------------------------------------------------------------------
// Wat het paneel goed doet en het oude recept van §1 (CS.selectie.selecteer, `[scopeId]`, inv.sealHerkomst) niet.

test('scope.omvang: het paneel geeft een platte lijst; [z.scopes] zoals het oude recept geeft 400', () => {
  const c = casus('hosting-amsterdam');
  const s = stateGegevens(c);
  const { body } = paneelBody(s, c);
  deepEqual(body.casus.selectie.scope.omvang, ['hosting', 'beheer']);
  valideerKopie(body);
  const fout = structuredClone(body);
  fout.casus.selectie.scope.omvang = [s.zelf.scopes];
  throws(() => valideerAanvraag(fout, AANTAL), (e) => e.code === 'ongeldige_invoer' && /scope\.omvang/.test(e.message));
});

test('soorten: het paneel laat "onbekend" weg; de soorten van alle contractkaarten geven 400', () => {
  const metOnbekend = [];
  for (const c of CS.casussen) {
    const s = stateGegevens(c);
    const alle = [...new Set(CS.indeling.compartimenten(s).flatMap((x) => x.soorten))];
    if (!alle.includes('onbekend')) continue;
    metOnbekend.push(c.id);
    const { body } = paneelBody(s, c);
    ok(!body.casus.func.gegevenssoorten.includes('onbekend'), `${c.id}: het paneel laat "onbekend" weg`);
    const fout = structuredClone(body);
    fout.casus.func.gegevenssoorten = alle;
    throws(() => valideerAanvraag(fout, AANTAL), /Onbekende gegevenssoort "onbekend"/);
  }
  deepEqual(metOnbekend, ['denhaag-edepot-openbaar', 'bag', 'standaardsoftware']);
});

test('leveringsmodel: het paneel vraagt het altijd; alleen ict-saas en ict-datacenter leiden het af, anders 400', () => {
  const zonderAfleiding = [];
  for (const c of CS.casussen) {
    const s = stateGegevens(c);
    ok(CS.onsSysteem.nogTeKiezen(s, {}).includes('leveringsmodel'), `${c.id}: gevraagd`);
    if (CS.onsSysteem.leveringsmodelVoor(s).waarde) continue;
    zonderAfleiding.push(c.id);
    throws(() => bouwAanvraag(s, {}), /Vraag eerst: leveringsmodel/);
    const { r, datasoorten } = paneelVanSite(s);
    const body = CS.onsSysteem.aanvraagVoor(s, r, datasoorten, { persoonsgegevens: 'nee' });
    throws(() => valideerAanvraag(body, AANTAL), /leveringsmodel/, `${c.id}: zonder keuze 400 (het paneel verstuurt dan niet)`);
  }
  deepEqual(zonderAfleiding,
    ['denhaag-edepot-openbaar', 'denhaag-edepot-burgerdossiers', 'zaaksysteem', 'forensisch', 'standaardsoftware']);
});

test('niveauHerkomst: een lange onderbouwing wordt afgekapt; ongekapt geeft 413', () => {
  const c = casus('bag');
  const s = stateGegevens(c, { niveau: 1, onderbouwing: 'x'.repeat(3000) });
  const { body } = paneelBody(s, c);
  ok(body.casus.selectie.niveauHerkomst.length <= LIMIETEN.niveauHerkomst);
  // Het voorstel komt uit de matrix K x D (niveau.js): voor de bag-gegevens SEAL-3, wat het scherm in z.voorstel toont.
  equal(s.zelf.voorstel, 'seal3');
  match(body.casus.selectie.niveauHerkomst, /voorstel uit de gegevens was SEAL-3/);
  valideerKopie(body);
  const ref = bouwAanvraag(s, { leveringsmodel: 'saas' }).body;
  match(ref.casus.selectie.niveauHerkomst, /^Gekozen door de inkoper: SEAL-1, lager dan het voorstel SEAL-3/);
  valideerAanvraag(ref, AANTAL);
  const fout = structuredClone(body);
  fout.casus.selectie.niveauHerkomst = `Lager dan het voorstel. ${s.zelf.onderbouwing}`;
  throws(() => valideerAanvraag(fout, AANTAL), (e) => e.status === 413);
});

test('zonder niveau: selecteer kiest stil SEAL-0, maar het paneel verschijnt niet en de API weigert', () => {
  const c = casus('bag');
  const s = stateZelf(c);
  s.zelf.niveau = '';
  const { r } = selectieZoalsSite(s);
  equal(r.niveau, null);
  const opNul = CS.selectie.selecteer({ niveau: 0, tender: ['ict-saas'], scope: 'saas', omvang: 'klein' });
  deepEqual(ids(r.gekozen), ids(opNul.gekozen));
  equal(CS.onsSysteem.sectie(s, r, []), '', 'geen paneel zonder niveau');
  throws(() => bouwAanvraag(s, {}, { soorten: [] }), /Kies eerst een SEAL-niveau/);
  const body = CS.onsSysteem.aanvraagVoor(s, r, [], keuzesPaneel(c, s));
  throws(() => valideerAanvraag(body, AANTAL), /casus\.selectie\.niveau/);
});

test('tendersoort: één id in de body; de eisen van z.tender2 zitten wel in gekozen', () => {
  const c = casus('hosting-amsterdam');
  const s = stateGegevens(c);
  equal(s.zelf.tender2, 'ict-beheer');
  const { invoer } = selectieZoalsSite(s);
  const { body } = paneelBody(s, c);
  deepEqual(invoer.tender, ['ict-datacenter', 'ict-beheer']);
  equal(body.casus.selectie.tendersoort, 'ict-datacenter');
  const zonder = CS.selectie.selecteer({ ...invoer, tender: ['ict-datacenter'] });
  ok(body.gekozen.some((id) => !ids(zonder.gekozen).includes(id)), 'eisen die er alleen door de tweede tendersoort in staan');
  const fout = structuredClone(body);
  fout.casus.selectie.tendersoort = invoer.tender;
  throws(() => valideerAanvraag(fout, AANTAL), /casus\.selectie\.tendersoort/);
});

test('soorten en datasoorten zijn twee woordenlijsten', () => {
  // De gegevensroute geeft alleen datasoorten die ook in func.gegevenssoorten mogen; identificatienummer niet.
  for (const c of CS.casussen) {
    for (const d of datasoortenUitGegevens(stateGegevens(c))) ok(GEGEVENSSOORTEN.includes(d), `${c.id}: ${d}`);
  }
  const c = casus('zaaksysteem');
  const { body } = paneelBody(stateGegevens(c), c);
  body.casus.func.gegevenssoorten = ['identificatienummer'];
  throws(() => valideerAanvraag(body, AANTAL), /Onbekende gegevenssoort "identificatienummer"/);
});

// ---------------------------------------------------------------------------------------------
// Het AVG-gat: bij "Ik weet het niveau al" krijgt selecteer geen datasoorten. Sinds R-DATASOORT-STANDAARD (selectie.js)
// neemt het dan toch persoonsgegevens aan; deze tests bewaken dat het gat dicht blijft.

const avg28 = (d) => d.dekking.find((x) => x.bron.bronId === 'avg' && /28/.test(x.bron.plaats ?? ''));

test('AVG-gat: "Ik weet het niveau al" met persoonsgegevens: AVG-eisen ontbreken en AVG art. 28 is niet gedekt', async () => {
  const c = casus('bag');
  const zelf = stateZelf(c); // SEAL-2, saas, klein
  const geg = stateGegevens(c, { niveau: 2 }); // zelfde niveau, scope en omvang via de gegevensroute
  const z = selectieZoalsSite(zelf), g = selectieZoalsSite(geg);
  equal(z.invoer.datasoorten, undefined, 'de ingang zelf geeft selecteer geen datasoorten');
  deepEqual(g.invoer.datasoorten.slice().sort(), ['openbaar', 'persoonsgegevens']);
  deepEqual(buiten(ids(g.r.gekozen), ids(z.r.gekozen)), [], 'de gegevensroute kiest niets dat de ingang zelf mist');
  ok(ids(z.r.gekozen).includes('verwerkersrelatie'), 'de verwerkersovereenkomst blijft ook zonder datasoorten staan');
  deepEqual(buiten(ids(z.r.gekozen), ids(g.r.gekozen)), [], 'de ingang zelf kiest niets extra');

  const metJa = paneelBody(zelf, c, { persoonsgegevens: 'ja' }).body;
  equal(metJa.casus.func.persoonsgegevens, true, 'het antwoord staat in func');
  ok(metJa.gekozen.includes('verwerkersrelatie'), 'en de verwerkersovereenkomst staat al in gekozen (R-DATASOORT-STANDAARD)');
  const uitZelf = await post(metJa), uitGeg = await post(paneelBody(geg, c).body);
  equal(uitZelf.status, 201);
  equal(avg28(uitGeg.data)?.status, 'gedekt', 'gegevensroute: AVG art. 28 gedekt');
  equal(avg28(uitZelf.data)?.status, 'gedekt', 'ingang zelf met persoonsgegevens: AVG art. 28 ook gedekt (R-DATASOORT-STANDAARD)');

  // Hetzelfde in de gegevensroute als de kolommen geen persoonsgegevens tonen en de gebruiker toch 'ja' zegt.
  const open = casus('denhaag-edepot-openbaar');
  const sOpen = stateGegevens(open);
  ok(CS.onsSysteem.nogTeKiezen(sOpen, { leveringsmodel: 'saas' }).includes('persoonsgegevens'));
  const openJa = paneelBody(sOpen, open, { persoonsgegevens: 'ja' });
  equal(openJa.body.casus.func.persoonsgegevens, true);
  deepEqual(openJa.datasoorten, ['openbaar'], 'de selectie bleef op openbaar');

  // Voorgestelde reparatie in de site: het antwoord ook als datasoorten aan selecteer geven.
  const gerepareerd = CS.selectie.selecteer({ ...z.invoer, datasoorten: ['persoonsgegevens'] });
  deepEqual(ids(gerepareerd.gekozen), ids(g.r.gekozen), 'met datasoorten = de gegevensroute');
});

test('AVG-gat per casus: wat de ingang zelf mist, en hoeveel daarvan door de ontbrekende datasoorten', () => {
  for (const c of CS.casussen) {
    const { r, invoer } = selectieZoalsSite(stateZelf(c));
    const ds = datasoortenUitGegevens(stateGegevens(c));
    const mist = buiten(ids(CS.selectie.selecteer({ ...invoer, datasoorten: ds }).gekozen), ids(r.gekozen));
    // Wat de ingang zelf nog mist zijn eisen die alleen bij bijzondere persoonsgegevens blijven staan
    // (omvang_nooit_bij_datasoorten zet R-OMVANG dan buiten werking), en dat weet de ingang zelf niet.
    for (const id of mist) {
      ok(['R-DATASOORT', 'R-VOORWAARDE', 'R-OMVANG'].includes(r.afvallers.find((a) => a.id === id)?.regel), `${c.id}: ${id}`);
    }
    if (mist.length) ok(ds.includes('bijzonder'), `${c.id}: een gat alleen bij bijzondere persoonsgegevens`);
  }
});

// ---------------------------------------------------------------------------------------------
// Pariteit met Octavians selecteer.py: de vaste selecties in data/.

const afvalSleutel = (a) => [a.id, a.titel, a.regel, a.groep, a.reden, a.zichtbaar].join('|');

for (const [naam, bestand, casusId, niveau] of [
  ['bag', 'data/selectie-bag-purmerend.json', 'bag', 2],
  ['zaaksysteem', 'data/selectie-zaaksysteem-saas.json', 'zaaksysteem', 3],
]) {
  test(`pariteit ${naam}: site-JS met de invoer van selecteer.py = ${bestand}`, () => {
    const d = lees(bestand), i = d.invoer;
    const r = CS.selectie.selecteer({
      niveau: i.niveau, tender: i.tendersoort, scope: i.scope.omvang, omvang: i.scope.schaal.applicaties,
      veldgroepen: i.scope.veldgroepen, datasoorten: i.scope.datasoorten, voorwaarden: i.scope.voorwaarden,
    });
    deepEqual(ids(r.gekozen), ids(d.gekozen), 'gekozen, in volgorde');
    deepEqual(r.afvallers.map(afvalSleutel), d.afvallers.map(afvalSleutel), 'afvallers met regel, groep en reden');
    deepEqual(r.gekozen.map((e) => e.open_vraag), d.gekozen.map((e) => e.open_vraag), 'open vragen');
  });

  test(`pariteit ${naam}: de gegevensroute op SEAL-${niveau} = ${bestand}; de ingang zelf niet`, () => {
    const d = lees(bestand);
    const g = selectieZoalsSite(stateGegevens(casus(casusId), { niveau }));
    // Het bestand van selecteer.py kent veldgroep "bsn", en die telt als datasoort identificatienummer; de kolom bsn telt
    // op de site als persoonsgegevens. Met identificatienummer slaat R-OMVANG niet toe, dus selecteer.py houdt dan eisen
    // (percelen-datacompartiment, groeipad-seal) die de gegevensroute op omvang klein laat vervallen. Alleen die verschillen.
    const gids = ids(g.r.gekozen);
    const alleenBestand = buiten(ids(d.gekozen), gids);
    deepEqual(buiten(gids, ids(d.gekozen)), [], 'de gegevensroute kiest niets dat selecteer.py niet kiest');
    for (const id of alleenBestand) {
      equal(g.r.afvallers.find((a) => a.id === id)?.regel, 'R-OMVANG', `${id} valt op de site af op omvang`);
      ok(d.invoer.scope.veldgroepen.includes('bsn'), `${id}: het bestand heeft veldgroep bsn (identificatienummer)`);
    }
    deepEqual(gids, buiten(ids(d.gekozen), alleenBestand), 'gegevensroute = selecteer.py, op die eisen na');
    // Regel en groep gelijk. De reden van R-DATASOORT noemt de datasoorten; die komen hier uit de kolommen.
    const kort = (a) => [a.id, a.regel, a.groep].join('|');
    const overig = g.r.afvallers.filter((a) => !alleenBestand.includes(a.id));
    deepEqual(overig.map(kort), d.afvallers.map(kort), 'afvallers met regel en groep');
    const andereReden = overig.filter((a, i) => a.reden !== d.afvallers[i].reden);
    ok(andereReden.every((a) => a.regel === 'R-DATASOORT'), 'alleen de reden van R-DATASOORT mag anders zijn');
    const z = selectieZoalsSite(stateZelf(casus(casusId)));
    equal(z.r.niveau, niveau);
    deepEqual(buiten(ids(d.gekozen), ids(z.r.gekozen)), alleenBestand, 'de ingang zelf mist niets van selecteer.py, op de bsn-eisen na');
    deepEqual(ids(z.r.gekozen), gids, 'ingang zelf = gegevensroute');
  });
}

test('casussen.js: standaardsoftware heeft tender ict-m365, het selectie-blok ict-werkplek', () => {
  const c = casus('standaardsoftware');
  equal(c.tender, 'ict-m365');
  equal(c.selectie.tender, 'ict-werkplek');
  const s = stateGegevens(c);
  const { invoer, r } = selectieZoalsSite(s);
  // De gegevensroute selecteert met de tenders van het selectie-blok (z.tenders); c.tender blijft de keuze op het
  // aankoopscherm en gaat mee als tendersoort in func.
  equal(s.aankoop.tender, 'ict-m365');
  deepEqual(invoer.tender, ['ict-werkplek'], 'de site (laadCasus) gebruikt het selectie-blok');
  const metM365 = ids(CS.selectie.selecteer({ ...invoer, tender: ['ict-m365'] }).gekozen);
  ok(buiten(ids(r.gekozen), metM365).length + buiten(metM365, ids(r.gekozen)).length > 0, 'de twee tendersoorten geven andere eisen');
});

// ---------------------------------------------------------------------------------------------
// Het paneel zelf: de state die de site na "Probeer een voorbeeld" heeft, via de echte klik op het startscherm.

function stateNaKlik(casusId) {
  const state = CS.nieuweState();
  let klik;
  scherm('start').koppel({ addEventListener(soort, f) { if (soort === 'click') klik = f; } }, state, { bewaar() {}, gaNaar() {} });
  klik({ target: { closest: () => ({ getAttribute: () => casusId }) } });
  ok(state.kolommen.length > 0, `${casusId}: de casus gaf geen kolommen`);
  return state;
}

test('de site laadt ons-systeem.js voor app.js en alle scripts laden zonder DOM', () => {
  ok(scripts.includes('js/ons-systeem.js'), 'index.html laadt js/ons-systeem.js niet');
  ok(scripts.indexOf('js/ons-systeem.js') < scripts.indexOf('js/app.js'), 'ons-systeem.js moet voor app.js staan');
  ok(scripts.length > 20);
  for (const naam of ['invoerVoor', 'sectie', 'koppel']) equal(typeof CS.onsSysteem[naam], 'function');
});

test('de vertaler vult in wat de site weet en vraagt de rest', () => {
  const state = stateNaKlik('zaaksysteem');
  const comp = CS.sjabloon.compartimenten(state)[0];
  const inv = CS.onsSysteem.invoerVoor(state, comp);
  velden(inv, { naam: state.aankoop.naam, organisatie: 'Amersfoort', seal: comp.niveau });
  match(inv.sealHerkomst, /Contractsjablonen op maat/);
  velden(inv.func, { tendersoort: 'ict-zaak', kritikaliteit: 'kern', bestuurslaag: 'gemeente', gegevenssoorten: comp.soorten });
  equal(inv.func.persoonsgegevens, comp.soorten.some((s) => PERSOONLIJK.includes(s)));
  // zaaksysteem: het leveringsmodel volgt niet duidelijk uit de tendersoort, dus niets gokken
  equal(inv.func.leveringsmodel, undefined);
  equal(CS.onsSysteem.invoerVoor(state, comp, { leveringsmodel: 'paas' }).func.leveringsmodel, 'paas');
  // wel een aanname bij een tendersoort die het duidelijk maakt
  const saas = { ...state, aankoop: { ...state.aankoop, tender: 'ict-saas' } };
  deepEqual(CS.onsSysteem.leveringsmodelVoor(saas), { waarde: 'saas', afgeleid: true });
  equal(CS.onsSysteem.invoerVoor(saas, comp).func.leveringsmodel, 'saas');
  // geen organisatie uit de lijst: de bestuurslaag moet de gebruiker kiezen
  const zonderLaag = { ...state, aankoop: { ...state.aankoop, bestuurslaag: '' } };
  ok(CS.onsSysteem.nogTeKiezen(zonderLaag, { leveringsmodel: 'saas' }).includes('bestuurslaag'));
  const metLaag = CS.onsSysteem.invoerVoor(zonderLaag, comp, { leveringsmodel: 'saas', bestuurslaag: 'provincie' });
  equal(metLaag.func.bestuurslaag, 'provincie');
});

test('de lege naam van een aankoop geeft toch een geldige invoer', () => {
  const state = { aankoop: { naam: '', organisatie: '', bestuurslaag: 'gemeente', kritikaliteit: 'onbekend', tender: '' }, aanpassingen: {} };
  const inv = CS.onsSysteem.invoerVoor(state, { niveau: 'seal2', soorten: [] }, { leveringsmodel: 'saas' });
  ok(inv.naam.length > 0);
  equal(inv.func.kritikaliteit, undefined);
  equal(valideer(inv).ok, true);
});

// Voorbeeld laden via de klik, het voorstel voor het niveau bevestigen, scope en omvang kiezen.
function gegevensRoute(casusId) {
  const state = stateNaKlik(casusId);
  scherm('indeling').render(state);
  Object.assign(state.zelf, { bevestigd: true, scopes: ['saas'], scope: 'saas', omvang: 'klein' });
  deepEqual(scherm('indeling').valideer(state), []);
  return state;
}
// Ingang "Ik weet het niveau of profiel al". De kolommen van het voorbeeld blijven in de state staan en tellen niet mee.
function zelfRoute(casusId) {
  const state = stateNaKlik(casusId);
  state.ingang = 'zelf';
  state.zelf = { niveau: 'seal2', scope: 'saas', omvang: 'klein' };
  return state;
}
const KEUZES = { leveringsmodel: 'saas', persoonsgegevens: 'ja', B3: '16-werkuren', B7: '8-tot-24-uur' };

for (const [route, maak] of Object.entries({ gegevens: gegevensRoute, zelf: zelfRoute })) {
  for (const casusId of ['zaaksysteem', 'bag']) {
    const naam = `resultaatscherm, ${casusId}, route ${route}: één blok op de selectie van het scherm, tot en met de Metis-controle`;
    test(naam, () => inSite(async () => {
      const state = maak(casusId);
      const { html, r, datasoorten } = paneelVanSite(state);
      equal((html.match(/id="os-sectie"/g) || []).length, 1);
      equal((html.match(/data-os="start"/g) || []).length, 1);
      ok(html.indexOf('Eisenset downloaden') < html.indexOf('id="os-sectie"'), 'het paneel staat na de eisen');
      matcht(html, /Maak de eisen meetbaar/, /Hoe lang kan informatie ontbreken/, /GovTechNL \/ Gemeente Amsterdam, CC BY 4\.0/);
      doesNotMatch(html, /data-os-keuze="(scope|omvang)"/, 'scope en omvang vraagt de site al');
      match(html, new RegExp(`SEAL-${r.niveau}: ${r.gekozen.length} eisen voor het hele systeem`));
      if (route === 'zelf') deepEqual(datasoorten, []);

      const body = CS.onsSysteem.aanvraagVoor(state, r, datasoorten, KEUZES);
      deepEqual(body.gekozen, ids(r.gekozen));
      deepEqual(body.afvallers, r.afvallers);
      // en dat is dezelfde selectie als CS.selectie met de keuzes van de gebruiker
      const eigen = CS.selectie.selecteer({ niveau: r.niveau, tender: [state.aankoop.tender], scope: ['saas'], omvang: 'klein', datasoorten });
      deepEqual(body.gekozen, ids(eigen.gekozen));
      deepEqual(body.casus.selectie.scope,
        { omvang: ['saas'], schaal: { applicaties: 1 }, veldgroepen: [], datasoorten, voorwaarden: {} });
      const geldig = valideerKopie(body);
      equal(geldig.casus.selectie.niveau, r.niveau);
      equal(geldig.casus.func.persoonsgegevens, true);

      const gemaakt = await post(body);
      equal(gemaakt.status, 201, gemaakt.body);
      deepEqual(gemaakt.data.toetsantwoorden.map((t) => t.vraag).sort(), ['B3', 'B7']);
      let uit = gemaakt.data;
      for (let ronde = 0; ronde < 10 && !uit.metisVoortgang?.klaar; ronde++) {
        const stap = await vraag('POST', `/api/meetbaar/${uit.id}/metis-clausules`);
        equal(stap.status, 200, stap.body);
        uit = stap.data;
      }
      equal(uit.metisVoortgang.klaar, true);
    }));
  }
}

test('meetbaar: alleen wat de site niet weet wordt gevraagd, en niets wordt ingevuld', () => inSite(() => {
  const gegevens = gegevensRoute('zaaksysteem');
  equal(CS.onsSysteem.persoonsgegevensBekend(gegevens), true);
  deepEqual(CS.onsSysteem.nogTeKiezen(gegevens, {}), ['leveringsmodel']);
  const g = paneelVanSite(gegevens);
  match(g.html, /ja, dat volgt uit de gegevens die u aanleverde/);
  // wat de gegevens bewijzen kan een "nee" niet wegnemen
  const tegen = CS.onsSysteem.aanvraagVoor(gegevens, g.r, g.datasoorten, { ...KEUZES, persoonsgegevens: 'nee' });
  equal(tegen.casus.func.persoonsgegevens, true);

  const zelf = zelfRoute('zaaksysteem');
  equal(CS.onsSysteem.persoonsgegevensBekend(zelf), false, 'oude kolommen tellen niet bij "zelf"');
  deepEqual(CS.onsSysteem.nogTeKiezen(zelf, {}), ['leveringsmodel', 'persoonsgegevens']);
  const z = paneelVanSite(zelf);
  match(z.html, /data-os-keuze="persoonsgegevens"/);
  const maakBody = (keuzes) => CS.onsSysteem.aanvraagVoor(zelf, z.r, z.datasoorten, { ...KEUZES, ...keuzes });
  const nee = maakBody({ persoonsgegevens: 'nee', B3: '', B7: '' });
  equal(nee.casus.func.persoonsgegevens, false);
  deepEqual(nee.casus.func.gegevenssoorten, []);
  equal('toets' in nee.casus, false, 'bij "weet ik niet" gaat er geen toets mee');
  const een = maakBody({ B3: '' });
  deepEqual(een.casus.toets, { beschikbaarheid: { B7: '8-tot-24-uur' }, herkomst: 'inkoper' });
  match(een.casus.selectie.niveauHerkomst, /Ik weet het niveau/);
  // "ja" verandert de selectie van het scherm niet
  deepEqual(een.gekozen, nee.gekozen);
  for (const b of [nee, een]) valideerKopie(b);
}));

test('meetbaar: herkomst van het niveau, meer scopes, omvang onbekend en soort inkoop "anders"', () => inSite(() => {
  const state = gegevensRoute('zaaksysteem');
  match(CS.onsSysteem.aanvraagVoor(state, paneelVanSite(state).r, [], KEUZES).casus.selectie.niveauHerkomst,
    /Voorstel uit de aangeleverde gegevens/);
  Object.assign(state.zelf, { niveau: 'seal2', onderbouwing: 'x'.repeat(3000), scopes: ['saas', 'beheer'], omvang: '' });
  state.aankoop.tender = 'anders';
  const { r, datasoorten } = paneelVanSite(state);
  const body = CS.onsSysteem.aanvraagVoor(state, r, datasoorten, KEUZES);
  const geldig = valideerKopie(body);
  velden(geldig.casus.selectie, { niveau: 2, tendersoort: null });
  match(body.casus.selectie.niveauHerkomst, /het voorstel uit de gegevens was SEAL-\d\. Onderbouwing: x/);
  velden(body.casus.selectie.scope, { omvang: ['saas', 'beheer'], schaal: {} });
}));

// Gevonden met de doorkliktest: de site selecteert ook met de scope uit de korte vragen bij het aanleveren
// (CS.niveau.selectieInvoer leest state.invoer.waarden.omvang), maar het paneel las alleen state.zelf en stuurde een lege scope.
test('meetbaar: de scope uit de korte vragen ("Wat koopt u in?") gaat mee, net als in de selectie van het scherm', () => inSite(() => {
  const state = stateNaKlik('zaaksysteem');
  scherm('indeling').render(state);
  state.zelf.bevestigd = true;
  Object.assign(state.invoer.waarden, { omvang: 'hosting', applicaties: 3 });
  const { r, datasoorten } = paneelVanSite(state);
  deepEqual(CS.niveau.selectieInvoer(state, r.niveau).scope, ['hosting'], 'de site selecteert met de scope uit de vragen');
  const body = CS.onsSysteem.aanvraagVoor(state, r, datasoorten, KEUZES);
  velden(body.casus.selectie.scope, { omvang: ['hosting'], schaal: { applicaties: 3 } });
  deepEqual(body.gekozen, ids(r.gekozen));
  valideerKopie(body);
}));

test('de lichte route heeft geen selectie voor het hele systeem en dus geen paneel', () => inSite(() => {
  const state = stateNaKlik('zaaksysteem');
  state.aankoop.tender = CS.tenderinvoer.lichteTenders()[0];
  // De lichte route is in de site verborgen (CS.lichteRouteActief !== true) maar bestaat nog; zet haar hier tijdelijk
  // aan, zodat de test de route bewaakt voor de dag dat ze weer aan gaat.
  const vorigeActief = CS.lichteRouteActief;
  CS.lichteRouteActief = true;
  try {
    equal(CS.lichteRoute(state), true);
    ok(!scherm('resultaat').render(state).includes('id="os-sectie"'));
  } finally {
    if (vorigeActief === undefined) delete CS.lichteRouteActief; else CS.lichteRouteActief = vorigeActief;
  }
}));

test('meetbaar: de toetsvragen in het paneel zijn die van ons systeem, met dezelfde antwoord-ids', () => {
  const bron = leesTekst('src/toets-b.js');
  for (const v of CS.onsSysteem.toetsvragen) {
    ok(bron.includes(v.tekst), `vraagtekst ${v.id} staat niet letterlijk in toets-b.js`);
    for (const antwoord of v.antwoorden) {
      const r = leesToets({ beschikbaarheid: { [v.id]: antwoord }, herkomst: 'inkoper' });
      equal(r.fout, undefined, `${v.id} ${antwoord}`);
    }
  }
});
