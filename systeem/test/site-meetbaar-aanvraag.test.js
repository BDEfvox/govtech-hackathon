// Contracttest: geeft het sitepaneel "Ons systeem" voor elke casus en beide routes een geldige POST /api/meetbaar?
//
// Sinds origin/main ecb78b3 eindigen beide routes van de site in zelfResultaat(state) (site/js/schermen-b.js):
//   - de gegevensroute: kolommen → indeling → voorstel (hoogste niveau) → de gebruiker bevestigt, kiest scope en omvang;
//   - "Ik weet het niveau al": niveau of profiel, één scope en een omvangklasse op het aankoopscherm.
// Het scherm toont de eisen van zelfSelectie(state) en geeft die met de datasoorten aan het paneel
// (CS.onsSysteem.sectie). Het paneel maakt de body met CS.onsSysteem.aanvraagVoor (KOPPELING-SITE.md §1).
//
// Per casus en route: (1) zelfSelectie is privé; deze test bouwt hem na (selectieZoalsSite) en bewijst dat de nabouw
// gelijk is aan wat het scherm toont en aan het paneel geeft. (2) De body van het paneel is gelijk aan die van de
// referentie bouwAanvraag (die hoort niet in site/). (3) De body van het paneel gaat door valideerAanvraag en door de
// echte API (mockprovider, opslag in het geheugen).
import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { maakApi } from '../src/api.js';
import * as bronnen from '../src/bronnen.js';
import { maakMockProvider } from '../src/ai/provider.js';
import { valideerAanvraag, LIMIETEN } from '../src/meetbaar-invoer.js';
import { GEGEVENSSOORTEN } from '../src/invoer.js';

const SYSTEEM = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REPO = path.resolve(SYSTEEM, '..');
const SITE = path.join(REPO, 'site');
const lees = (rel) => JSON.parse(fs.readFileSync(path.join(SYSTEEM, rel), 'utf8'));

// ---------------------------------------------------------------------------------------------
// De site laden: alle <script src> uit index.html in volgorde, zonder DOM (zoals site-koppeling.test.js).
function laadVolledigeSite() {
  const html = fs.readFileSync(path.join(SITE, 'index.html'), 'utf8');
  const scripts = [...html.matchAll(/<script src="(js\/[^"]+)"><\/script>/g)].map((m) => m[1]);
  const vereis = createRequire(path.join(SITE, 'js', 'x.js'));
  const had = Object.prototype.hasOwnProperty.call(globalThis, 'CS');
  const vorige = globalThis.CS;
  globalThis.CS = {};
  try {
    for (const rel of scripts) {
      const pad = path.join(SITE, rel);
      delete vereis.cache[vereis.resolve(pad)];
      vereis(pad);
    }
    return globalThis.CS;
  } finally {
    if (had) globalThis.CS = vorige; else delete globalThis.CS;
  }
}
const CS = laadVolledigeSite();
const clausules = lees('data/clausules.json');
const corpus = bronnen.laadCorpus(lees('data/corpus.json'));
const AANTAL = { aantalClausules: clausules.aantal };

const scherm = (id) => CS.schermen.find((s) => s.id === id);
const casus = (id) => CS.casussen.find((c) => c.id === id);
const lijstOf = (x) => (Array.isArray(x) ? x : x ? [x] : []); // zelfde als lijstOf in schermen-b.js
const ids = (l) => l.map((e) => e.id);
const PERSOONLIJK = ['persoonsgegevens', 'bijzonder'];

// ---------------------------------------------------------------------------------------------
// Nabouw van de site (schermen-b.js: zelfSelectie, datasoortenUitGegevens, kolommenVan). Precies, regel voor regel.
function kolommenVan(state) {
  let l = [];
  try { l = lijstOf(CS.sjabloon && CS.sjabloon.compartimenten ? CS.sjabloon.compartimenten(state) : CS.indeling.compartimenten(state)); } catch { l = []; }
  const uit = [];
  l.forEach((c) => lijstOf(c.kolommen).forEach((e) => { if (e && e.kolom) uit.push(e.kolom); }));
  return uit;
}
function datasoortenUitGegevens(state) {
  const bekend = CS.selectieregels.selectie.datasoorten || [];
  const uit = {};
  kolommenVan(state).forEach((k) => { if (bekend.includes(k.soort)) uit[k.soort] = true; });
  return Object.keys(uit);
}
/** Wat zelfSelectie(state) doet: { r, invoer } met invoer = precies wat CS.selectie.selecteer kreeg. */
function selectieZoalsSite(state) {
  const z = state.zelf || {}, a = state.aankoop || {};
  const niveau = CS.selectie.niveauVan(z.niveau);
  if (state.ingang !== 'zelf') {
    // Gegevensroute: zelfSelectie geeft het door aan CS.niveau.selecteer (niveau.js, selectieInvoer). Nieuw ten opzichte van
    // de oude site: de tenders komen uit z.tenders (de voorbeeldcasus; z.tender2 telt hier niet meer), en zijn scope en
    // omvang niet gekozen, dan volgen ze uit state.invoer.waarden (omvang, applicaties) en anders wordt niets weggestreept.
    const w = ((state.invoer || {}).waarden) || {};
    const tenders = lijstOf(z.tenders).length ? z.tenders.slice() : (a.tender && a.tender !== 'anders' ? [a.tender] : []);
    let scope = lijstOf(z.scopes).slice();
    if (!scope.length && typeof w.omvang === 'string' && w.omvang && Object.hasOwn(CS.selectie.scopes(), w.omvang)) scope = [w.omvang];
    const omvang = z.omvang || (typeof w.applicaties === 'number' && w.applicaties > 0 ? w.applicaties : undefined);
    const invoer = { niveau, tender: tenders.length ? tenders : null, scope: scope.length ? scope : undefined, omvang, datasoorten: datasoortenUitGegevens(state) };
    const r = CS.selectie.selecteer(invoer);
    r.niveau = niveau;
    return { r, invoer };
  }
  const tender = [];
  if (a.tender && a.tender !== 'anders') tender.push(a.tender);
  if (z.tender2 && !tender.includes(z.tender2)) tender.push(z.tender2);
  const scope = lijstOf(z.scopes).length ? z.scopes : z.scope;
  const invoer = { niveau, tender: tender.length ? tender : null, scope, omvang: z.omvang };
  if (state.ingang !== 'zelf') invoer.datasoorten = datasoortenUitGegevens(state);
  const r = CS.selectie.selecteer(invoer);
  r.niveau = niveau;
  return { r, invoer };
}
/**
 * Het nieuwe resultaatscherm (kantoor.js) leest globalThis.CS bij het tekenen; laadVolledigeSite zet die na het laden terug.
 * Teken daarom met globalThis.CS = CS en herstel daarna (zoals metSite in site-koppeling.test.js).
 */
function tekenResultaat(state) {
  const had = Object.prototype.hasOwnProperty.call(globalThis, 'CS');
  const vorige = globalThis.CS;
  globalThis.CS = CS;
  try { return scherm('resultaat').render(state); } finally { if (had) globalThis.CS = vorige; else delete globalThis.CS; }
}
/** Wat het resultaatscherm echt toont: niveau, aantal en de titels van de eisen, in volgorde. */
function resultaatVanSite(state) {
  const html = tekenResultaat(state);
  const kop = /SEAL-(\d): (\d+) eis(?:en)? voor het hele systeem/.exec(html);
  assert.ok(kop, 'het resultaatscherm is zelfResultaat (één niveau voor het hele systeem)');
  // De eisenlijst staat in de kantoor-uitklap (kantoorEisen): <ul class="lijst kantoor-eisen"> met per eis een <li data-kantoor-eis=...>
  // dat met de titel in <strong> begint. Zonder kantoor.js is het de gewone <ul class="lijst"> met <li><strong>.
  const d = /<h2 class="tussenkop">Eisen<\/h2><details[^>]*><summary>[^<]*<\/summary><ul class="lijst(?: kantoor-eisen)?">(.*?)<\/ul>/.exec(html);
  assert.ok(d, 'eisenlijst op het resultaatscherm');
  const ont = (t) => t.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
  const titels = [...d[1].matchAll(/<li[^>]*><strong>(.*?)<\/strong>/g)].map((x) => ont(x[1]));
  return { niveau: Number(kop[1]), aantal: Number(kop[2]), titels };
}

// ---------------------------------------------------------------------------------------------
// Referentie voor het paneel. Niet in site/: de andere agent vergelijkt zijn code hiermee.

/** Kolomsoorten in de woordenlijst van func.gegevenssoorten (zonder 'onbekend': dat geeft 400). */
function soortenUitGegevens(state) {
  return [...new Set(kolommenVan(state).map((k) => k.soort))].filter((s) => GEGEVENSSOORTEN.includes(s));
}

/** Waar het niveau vandaan komt, per route. Hoogstens LIMIETEN.niveauHerkomst tekens (anders 413). */
function niveauHerkomst(state, r) {
  const z = state.zelf || {};
  const n = `SEAL-${r.niveau}`;
  let t;
  if (state.ingang === 'zelf') {
    t = /^profiel/i.test(z.niveau || '')
      ? `Gekozen door de inkoper: profiel ${String(z.niveau).slice(-1).toUpperCase()} (${n}), ingang "Ik weet het niveau al".`
      : `Gekozen door de inkoper: ${n}, ingang "Ik weet het niveau al".`;
  } else {
    const v = CS.selectie.niveauVan(z.voorstel);
    if (v == null) t = `Gekozen door de inkoper: ${n}. De site kon uit de gegevens geen niveau voorstellen.`;
    else if (v === r.niveau) t = `Voorstel van de site (hoogste niveau van de aangeleverde gegevens), bevestigd door de inkoper: ${n}.`;
    else t = `Gekozen door de inkoper: ${n}, ${r.niveau < v ? 'lager' : 'hoger'} dan het voorstel SEAL-${v} (hoogste niveau van de aangeleverde gegevens).`;
    const ond = String(z.onderbouwing || '').trim();
    if (ond && v != null && v !== r.niveau) t += ` Onderbouwing: ${ond}`;
  }
  return t.length > LIMIETEN.niveauHerkomst ? `${t.slice(0, LIMIETEN.niveauHerkomst - 1)}…` : t;
}

/**
 * De body van POST /api/meetbaar uit de state van de site, zoals zelfResultaat die toont.
 * @param state   de state van de site op het resultaatscherm
 * @param keuzes  wat de site niet weet en de gebruiker kiest: { leveringsmodel?, bestuurslaag? }
 * @param opties  { soorten?: alleen bij "Ik weet het niveau al": het antwoord op "welke gegevens verwerkt de leverancier?"
 *                  in de woordenlijst van func.gegevenssoorten; toets?: { beschikbaarheid, herkomst } }
 * @returns {{ body, r, invoer }}; gooit een Error met wat de site eerst moet vragen.
 */
function bouwAanvraag(state, keuzes = {}, opties = {}) {
  const z = state.zelf || {};
  const { r, invoer } = selectieZoalsSite(state);
  // niveauVan('') geeft null en selecteer valt dan stil terug op SEAL-0: nooit zo versturen.
  if (r.niveau == null) throw new Error('Kies eerst een SEAL-niveau of profiel.');
  let soorten;
  if (state.ingang === 'zelf') {
    if (!Array.isArray(opties.soorten)) throw new Error('Vraag welke gegevens de leverancier verwerkt: de ingang "Ik weet het niveau al" kent ze niet.');
    soorten = opties.soorten;
  } else {
    soorten = soortenUitGegevens(state);
  }
  const comp = { niveau: `seal${r.niveau}`, soorten };
  const mist = [
    !(keuzes.leveringsmodel || CS.onsSysteem.leveringsmodelVoor(state).waarde) && 'leveringsmodel',
    !(keuzes.bestuurslaag || CS.onsSysteem.bestuurslaagVoor(state).waarde) && 'bestuurslaag',
  ].filter(Boolean);
  if (mist.length) throw new Error(`Vraag eerst: ${mist.join(', ')}.`);
  const inv = CS.onsSysteem.invoerVoor(state, comp, keuzes);
  const body = {
    casus: {
      naam: inv.naam,
      organisatie: inv.organisatie,
      bestuurslaag: inv.func.bestuurslaag,
      func: inv.func,
      selectie: {
        niveau: r.niveau,
        niveauHerkomst: niveauHerkomst(state, r),
        tendersoort: inv.func.tendersoort || null, // één id; z.tender2 kan niet mee (zie test hieronder)
        scope: {
          omvang: lijstOf(z.scopes).length ? z.scopes.slice() : lijstOf(z.scope), // altijd een lijst met tekst
          schaal: r.applicaties ? { applicaties: r.applicaties } : {},
          veldgroepen: [], // de site geeft geen veldgroepen meer aan selecteer
          datasoorten: invoer.datasoorten || [], // precies wat selecteer kreeg; [] = selecteer nam 'openbaar' aan
          voorwaarden: {},
        },
      },
      ...(opties.toets ? { toets: opties.toets } : {}),
    },
    gekozen: ids(r.gekozen),
    afvallers: r.afvallers.map(({ id, titel, regel, groep, reden, zichtbaar, kern }) => ({ id, titel, regel, groep, reden, zichtbaar, kern })) // kern: de nieuwe selectie.js (R-KERN) zet dit op elke afvaller; valideerAanvraag laat het toe,
  };
  return { body, r, invoer };
}

// ---------------------------------------------------------------------------------------------
// De casussen door de site, zoals laadCasus (schermen-a.js) ze laadt: aankoop.tender = c.tender.

function aankoopVoor(c) {
  return {
    naam: `Voorbeeld: ${c.titel}`, organisatie: c.organisatie || '', organisatieGroep: c.organisatieGroep || '',
    bestuurslaag: c.bestuurslaag || '', kritikaliteit: c.kritikaliteit || 'kern', tender: c.tender || '', tenderAnders: '', kenmerken: [],
  };
}
function klasse(applicaties) {
  if (!applicaties) return '';
  const k = CS.selectie.omvangKlassen();
  return Object.keys(k).filter((x) => applicaties >= k[x].vanaf_applicaties).sort((a, b) => k[b].vanaf_applicaties - k[a].vanaf_applicaties)[0];
}
// Keuzes van de gebruiker voor casussen zonder selectie-blok: aannames van deze test (staan in de testnaam).
const AANNAMES = {
  'denhaag-edepot-openbaar': { scopes: ['saas'], omvang: 'klein', leveringsmodel: 'saas' },
  'denhaag-edepot-burgerdossiers': { scopes: ['saas'], omvang: 'klein', leveringsmodel: 'saas' },
  zaaksysteem: { niveau: 3, scopes: ['saas'], omvang: 'klein', leveringsmodel: 'saas' }, // = casus zaaksysteem-saas van het systeem
  forensisch: { scopes: ['saas'], omvang: 'klein', leveringsmodel: 'maatwerk' },
  standaardsoftware: { leveringsmodel: 'on-premise' }, // licenties die de opdrachtgever zelf draait
};
function keuzeVoor(c) {
  const s = c.selectie, eigen = AANNAMES[c.id] || {};
  return {
    niveau: s ? s.niveau : eigen.niveau ?? null, // null: het voorstel van de site
    scopes: s ? lijstOf(s.scope).slice() : eigen.scopes,
    omvang: s ? klasse(s.applicaties) : eigen.omvang,
    tender2: s && Array.isArray(s.tender) ? s.tender[1] : '',
    tenders: s && s.tender ? lijstOf(s.tender).slice() : [],
    keuzes: eigen.leveringsmodel ? { leveringsmodel: eigen.leveringsmodel } : {},
  };
}
function kolommenVoor(c) {
  return CS.indeling.kolommenUitBestand({ bladen: [{ naam: 'Casus', kolommen: c.kolommen }] });
}

/** Gegevensroute: indeling rendert het voorstel, de gebruiker bevestigt (of kiest een ander niveau), scope en omvang. */
function stateGegevens(c, { niveau = null, onderbouwing = '' } = {}) {
  const k = keuzeVoor(c);
  const s = CS.nieuweState();
  s.ingang = 'gegevens';
  s.aankoop = aankoopVoor(c);
  s.kolommen = kolommenVoor(c);
  const ind = scherm('indeling');
  ind.render(s); // zet z.voorstel = z.niveau = hoogste niveau van de kolommen
  const z = s.zelf;
  if (niveau != null) z.niveau = `seal${niveau}`;
  z.bevestigd = true;
  z.scopes = k.scopes.slice();
  z.scope = z.scopes[0];
  z.omvang = k.omvang;
  z.tender2 = k.tender2;
  // de gegevensroute leest sinds de nieuwe site z.tenders (laadCasus zet daar de tenders van het selectie-blok)
  z.tenders = k.tenders;
  z.onderbouwing = onderbouwing;
  assert.deepEqual(ind.valideer(s), [], `${c.id}: het voorstelscherm laat de gebruiker door`);
  return s;
}
/** "Ik weet het niveau al": niveau of profiel, één scope, een omvangklasse (zelfVan bewaart strings, omvang standaard 'klein'). */
function stateZelf(c, { niveau } = {}) {
  const k = keuzeVoor(c);
  const s = CS.nieuweState();
  s.ingang = 'zelf';
  s.aankoop = aankoopVoor(c);
  const voorstel = CS.indeling.samenvatting({ ...s, kolommen: kolommenVoor(c) }).hoogste;
  s.zelf = { niveau: niveau ?? (k.niveau != null ? `seal${k.niveau}` : voorstel), scope: k.scopes[0], omvang: k.omvang || 'klein' };
  return s;
}
/** Verwerkt de leverancier in deze casus persoonsgegevens? Het eerlijke antwoord op de vraag van het paneel. */
function heeftPersoonsgegevens(c) {
  return soortenUitGegevens(stateGegevens(c)).some((s) => PERSOONLIJK.includes(s));
}

// ---------------------------------------------------------------------------------------------
// Het echte paneel: wat het resultaatscherm aan CS.onsSysteem.sectie geeft, en de keuzes die de gebruiker invult.

/** Teken het resultaatscherm en vang op wat het aan het paneel geeft (zoals site-koppeling.test.js). */
function paneelVanSite(state) {
  const echt = CS.onsSysteem.sectie;
  const aanroepen = [];
  CS.onsSysteem.sectie = (...a) => { aanroepen.push(a); return echt(...a); };
  try {
    const html = tekenResultaat(state);
    assert.equal(aanroepen.length, 1, 'het resultaatscherm roept het paneel precies één keer aan');
    return { html, r: aanroepen[0][1], datasoorten: aanroepen[0][2] };
  } finally {
    CS.onsSysteem.sectie = echt;
  }
}
const TOETS_BAG = lees('casussen/bag-purmerend.json').toets;
/** Wat de gebruiker in het paneel kiest: altijd het leveringsmodel, persoonsgegevens als de site het niet weet, BAG ook B3/B7. */
function keuzesPaneel(c, state) {
  const k = { leveringsmodel: keuzeVoor(c).keuzes.leveringsmodel || CS.onsSysteem.leveringsmodelVoor(state).waarde };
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
/** Body zonder de vrije teksten, om paneel en referentie te vergelijken. */
function zonderTekst(body) {
  const b = structuredClone(body);
  b.casus.selectie.niveauHerkomst = '';
  return b;
}

// ---------------------------------------------------------------------------------------------
// De echte API met de mock (zoals api-meetbaar.test.js).

function geheugenOpslag() {
  const rijen = new Map();
  return {
    async lees(id) { return structuredClone(rijen.get(id) ?? null); },
    async schrijf(o) { rijen.set(o.id, structuredClone(o)); },
    async lijst() { return [...rijen.values()].map((o) => ({ id: o.id, status: o.status })); },
  };
}
let teller = 0;
const handel = maakApi({
  corpus, clausules, provider: maakMockProvider(), opslag: geheugenOpslag(),
  nu: () => new Date('2026-12-10T09:00:00.000Z'), id: () => `an_site${++teller}`,
  logFout(e) { assert.fail(e.stack ?? String(e)); },
});
async function post(body) {
  const r = await handel({ method: 'POST', pad: '/api/meetbaar', query: new URLSearchParams(''), body: structuredClone(body) });
  return { status: r.status, data: JSON.parse(r.body) };
}

// ---------------------------------------------------------------------------------------------
// Alle varianten: elke casus, beide routes; bij een casusniveau ook de gegevensroute op dat niveau, plus één profiel.

function varianten() {
  const uit = [];
  for (const c of CS.casussen) {
    const k = keuzeVoor(c);
    const aanname = c.selectie ? 'selectie-blok' : `aanname: ${k.scopes.join('+')}, ${k.omvang || 'omvang onbekend'}`;
    uit.push({ c, naam: `${c.id} / gegevensroute, voorstel bevestigd (${aanname})`, state: () => stateGegevens(c) });
    if (k.niveau != null) {
      uit.push({ c, naam: `${c.id} / gegevensroute, niveau van de casus SEAL-${k.niveau}`,
        state: () => stateGegevens(c, { niveau: k.niveau, onderbouwing: 'Niveau van de voorbeeldcasus (aanname van het team).' }) });
    }
    uit.push({ c, naam: `${c.id} / Ik weet het niveau al (${aanname})`, state: () => stateZelf(c) });
  }
  const z = casus('zaaksysteem');
  uit.push({ c: z, naam: 'zaaksysteem / Ik weet het niveau al, profiel B', state: () => stateZelf(z, { niveau: 'profielB' }) });
  return uit;
}
const OVERZICHT = [];

// ---------------------------------------------------------------------------------------------

// De API kent de hele bibliotheek uit data/clausules.json (sinds 10 dec: 141). De site mag de bibliotheek van 9 dec (119)
// of die van 141 hebben: alle oude ids bestaan nog. Hard is alleen dat elke id van de site in het systeem staat.
test('elke clausule van de site kent het systeem (anders 400 onbekende_clausule)', (t) => {
  const site = ids(CS.selectieregels.eisen), systeem = ids(clausules.clausules);
  assert.deepEqual(site.filter((i) => !systeem.includes(i)), [], 'clausules die de site kiest maar het systeem niet kent: draai python3 systeem/scripts/bouw_selectie.py en commit data/clausules.json');
  const alleenSysteem = systeem.filter((i) => !site.includes(i));
  // Heeft de site even veel clausules als het systeem, dan moeten het dezelfde zijn (geen half bijgewerkte site).
  if (site.length === systeem.length) assert.deepEqual(alleenSysteem, [], 'clausules die het systeem kent maar de site niet');
  const yaml = fs.readFileSync(path.join(REPO, 'contracten', 'regels', 'eisen.yaml'), 'utf8');
  const inYaml = (yaml.match(/^- id: /gm) || []).length;
  t.diagnostic(`site/js/selectieregels.js: ${site.length}; data/clausules.json: ${systeem.length} (${alleenSysteem.length} alleen in het systeem); contracten/regels/eisen.yaml: ${inYaml}`);
});

// Compatibiliteit: een aanvraag met alleen de 119 ids van 9 dec (een site die nog op de oude bibliotheek staat) blijft
// geldig, en een aanvraag met een id die alleen de bibliotheek van 141 kent, is ook geldig. De 119-keuze komt uit de
// opname van het zaaksysteem (live gemaakt op de bibliotheek van 9 dec): 46 gekozen en 73 afvallers.
test('compatibiliteit: 119 ids van 9 dec → 201; met de nieuwe ids begrippen en ict-step-in → ook 201', async () => {
  const c = casus('zaaksysteem');
  const state = stateGegevens(c);
  const opname = lees('ui/proef/meetbaar-zaaksysteem-saas.json').meetbaar;
  assert.equal(opname.selectie.bibliotheek.aantal, 119);
  const body = {
    ...paneelBody(state, c).body,
    gekozen: opname.clausules.map((x) => x.id),
    afvallers: opname.selectie.afvallers.map(({ id, titel, regel, groep, reden }) => ({ id, titel, regel, groep, reden })),
  };
  const oud = new Set([...body.gekozen, ...body.afvallers.map((a) => a.id)]);
  assert.equal(oud.size, 119);

  const eerst = await post(body);
  assert.equal(eerst.status, 201, eerst.data.fout);
  assert.equal(eerst.data.telling.clausules, body.gekozen.length);

  const nieuweIds = ['begrippen', 'ict-step-in'];
  for (const id of nieuweIds) assert.ok(!oud.has(id) && clausules.clausules.some((x) => x.id === id), `${id} is nieuw in de bibliotheek van 141`);
  const met = { ...structuredClone(body), gekozen: [...body.gekozen, ...nieuweIds] };
  valideerAanvraag(structuredClone(met), AANTAL);
  const dan = await post(met);
  assert.equal(dan.status, 201, dan.data.fout);
  assert.equal(dan.data.telling.clausules, body.gekozen.length + 2);
  for (const id of nieuweIds) assert.ok(dan.data.clausules.some((x) => x.id === id), `${id} staat in het Meetbaar`);
  // begrippen heeft twee open plekken die geen regel kent: zichtbaar onbekend, in te vullen door de inkoper.
  const begrippen = dan.data.clausules.find((x) => x.id === 'begrippen');
  assert.equal(begrippen.openPlekken.length, 2);
  for (const p of begrippen.openPlekken) assert.equal(p.soort, 'onbekend');
  // Een id die ook de bibliotheek van 141 niet kent, blijft een 400 die alleen die id noemt.
  const fout = await post({ ...structuredClone(body), gekozen: [...body.gekozen, ...nieuweIds, 'bestaat-niet'] });
  assert.equal(fout.status, 400);
  assert.equal(fout.data.code, 'onbekende_clausule');
  assert.match(fout.data.fout, /bestaat-niet/);
  assert.doesNotMatch(fout.data.fout, /begrippen|ict-step-in/);
});

for (const v of varianten()) {
  test(`aanvraag: ${v.naam}`, async () => {
    const state = v.state();
    const zelf = state.ingang === 'zelf';

    // 1. De nabouw is wat de site toont en aan het paneel geeft.
    const { r, invoer } = selectieZoalsSite(state);
    const opScherm = resultaatVanSite(state);
    assert.equal(opScherm.niveau, r.niveau, 'niveau op het resultaatscherm');
    assert.equal(opScherm.aantal, r.gekozen.length, 'aantal eisen op het resultaatscherm');
    assert.deepEqual(opScherm.titels, r.gekozen.map((e) => e.titel), 'eisen op het resultaatscherm, in volgorde');
    const paneel = paneelVanSite(state);
    assert.match(paneel.html, /id="os-sectie"/, 'het paneel staat op het resultaatscherm');
    assert.equal(paneel.r.niveau, r.niveau);
    assert.deepEqual(ids(paneel.r.gekozen), ids(r.gekozen), 'het paneel krijgt de eisen van het scherm');
    assert.deepEqual(paneel.r.afvallers, r.afvallers, 'het paneel krijgt de afvallers van het scherm');
    assert.deepEqual(paneel.datasoorten, zelf ? [] : invoer.datasoorten, 'het paneel krijgt de datasoorten waarmee de site selecteerde');

    // 2. Het paneel vraagt wat de site niet weet; daarna is de body gelijk aan de referentie.
    const kp = keuzesPaneel(v.c, state);
    const gevraagd = CS.onsSysteem.nogTeKiezen(state, {});
    assert.ok(gevraagd.includes('leveringsmodel'), 'het paneel vraagt altijd het leveringsmodel');
    assert.equal(gevraagd.includes('persoonsgegevens'), !CS.onsSysteem.persoonsgegevensBekend(state));
    assert.deepEqual(CS.onsSysteem.nogTeKiezen(state, kp), [], 'na de keuzes valt er niets meer te kiezen');
    const body = CS.onsSysteem.aanvraagVoor(state, paneel.r, paneel.datasoorten, kp);
    const referentie = bouwAanvraag(state, { leveringsmodel: kp.leveringsmodel }, optiesReferentie(state, kp)).body;
    assert.deepEqual(zonderTekst(body), zonderTekst(referentie), 'body van het paneel = referentie (buiten niveauHerkomst)');
    for (const b of [body, referentie]) {
      const h = b.casus.selectie.niveauHerkomst;
      assert.ok(h.length > 0 && h.length <= LIMIETEN.niveauHerkomst, 'niveauHerkomst ingevuld en niet te lang');
      assert.doesNotMatch(h, /Contractsjablonen op maat/, 'niet de herkomst van de oude indeling per kaart');
    }
    if (zelf) assert.match(body.casus.selectie.niveauHerkomst, /zelf gekozen/);

    // 3. Geldig volgens het contract.
    valideerAanvraag(structuredClone(referentie), AANTAL);
    const gecontroleerd = valideerAanvraag(structuredClone(body), AANTAL);
    assert.equal(gecontroleerd.casus.selectie.niveau, r.niveau);
    assert.equal(gecontroleerd.casus.func.persoonsgegevens, zelf ? kp.persoonsgegevens === 'ja' : heeftPersoonsgegevens(v.c));
    if (!zelf) {
      // Gegevensroute: wat func zegt over persoonsgegevens = wat selecteer aannam.
      assert.equal(gecontroleerd.casus.func.persoonsgegevens, invoer.datasoorten.some((d) => PERSOONLIJK.includes(d)), 'func.persoonsgegevens volgt de datasoorten van de selectie');
    }

    // 4. Door de echte API (mock): 201, geen fouten, voorstellen.
    const { status, data } = await post(body);
    assert.equal(status, 201, data.fout);
    assert.equal(data.ai.fouten, 0);
    assert.ok(data.voorstellen.length > 0, 'er komen voorstellen uit');
    assert.deepEqual(data.voorstellen.filter((x) => x.status === 'fout' || x.fout).map((x) => x.id), []);
    assert.equal(data.selectie.telling.gekozen, body.gekozen.length);
    assert.equal(data.selectie.telling.afgevallen, body.afvallers.length);
    assert.equal(data.invoer.selectie.niveau, r.niveau);

    // 5. BAG: de toetsantwoorden komen terug als kandidaat (B7 → hersteltijd en herstelpunt).
    if (body.casus.toets) {
      assert.deepEqual(data.toetsantwoorden.map((x) => x.vraag).sort(), ['B3', 'B7']);
      for (const g of ['hersteltijd', 'herstelpunt']) {
        const vs = data.voorstellen.find((x) => x.grootheid === g);
        assert.ok(vs, `${g}: grootheid aanwezig op SEAL-${r.niveau}`);
        assert.equal(vs.bron.bronId, 'toets:B7', `${g}: bovenste kandidaat uit toets B7`);
      }
    }
    const avg28 = data.dekking.find((x) => x.bron.bronId === 'avg' && /28/.test(x.bron.plaats ?? ''));
    OVERZICHT.push({
      variant: v.naam, niveau: r.niveau, gekozen: body.gekozen.length, afvallers: body.afvallers.length,
      persoonsgegevens: body.casus.func.persoonsgegevens, datasoorten: body.casus.selectie.scope.datasoorten.join('+') || '-',
      gevraagd: gevraagd.join('+'), voorstellen: data.voorstellen.length, avg28: avg28 ? avg28.status : 'geen plicht',
    });
  });
}

test('overzicht van alle aanvragen', (t) => {
  for (const o of OVERZICHT) {
    t.diagnostic(`${o.variant}: SEAL-${o.niveau}, ${o.gekozen} gekozen, ${o.afvallers} afvallers, gevraagd ${o.gevraagd}, persoonsgegevens ${o.persoonsgegevens}, datasoorten ${o.datasoorten}, ${o.voorstellen} voorstellen, AVG art. 28 ${o.avg28}`);
  }
  assert.equal(OVERZICHT.length, varianten().length, 'alle varianten gaven een geldige aanvraag');
});

// ---------------------------------------------------------------------------------------------
// Wat het paneel goed doet en het oude recept van §1 (CS.selectie.selecteer, `[scopeId]`, inv.sealHerkomst) niet.

/** De body van het paneel voor een casus en route, met de keuzes van de gebruiker. */
function paneelBody(state, c, extra = {}) {
  const { r, datasoorten } = paneelVanSite(state);
  return { body: CS.onsSysteem.aanvraagVoor(state, r, datasoorten, { ...keuzesPaneel(c, state), ...extra }), r, datasoorten };
}

test('scope.omvang: het paneel geeft een platte lijst; [z.scopes] zoals het oude recept geeft 400', () => {
  const c = casus('hosting-amsterdam');
  const s = stateGegevens(c);
  const { body } = paneelBody(s, c);
  assert.deepEqual(body.casus.selectie.scope.omvang, ['hosting', 'beheer']);
  valideerAanvraag(structuredClone(body), AANTAL);
  const fout = structuredClone(body);
  fout.casus.selectie.scope.omvang = [s.zelf.scopes];
  assert.throws(() => valideerAanvraag(fout, AANTAL), (e) => e.code === 'ongeldige_invoer' && /scope\.omvang/.test(e.message));
});

test('soorten: het paneel laat "onbekend" weg; de soorten van alle contractkaarten geven 400', () => {
  const metOnbekend = [];
  for (const c of CS.casussen) {
    const s = stateGegevens(c);
    const alle = [...new Set(CS.indeling.compartimenten(s).flatMap((x) => x.soorten))];
    if (!alle.includes('onbekend')) continue;
    metOnbekend.push(c.id);
    const { body } = paneelBody(s, c);
    assert.ok(!body.casus.func.gegevenssoorten.includes('onbekend'), `${c.id}: het paneel laat "onbekend" weg`);
    const fout = structuredClone(body);
    fout.casus.func.gegevenssoorten = alle;
    assert.throws(() => valideerAanvraag(fout, AANTAL), /Onbekende gegevenssoort "onbekend"/);
  }
  assert.deepEqual(metOnbekend, ['denhaag-edepot-openbaar', 'bag', 'standaardsoftware']);
});

test('leveringsmodel: het paneel vraagt het altijd; alleen ict-saas en ict-datacenter leiden het af, anders 400', () => {
  const zonderAfleiding = [];
  for (const c of CS.casussen) {
    const s = stateGegevens(c);
    assert.ok(CS.onsSysteem.nogTeKiezen(s, {}).includes('leveringsmodel'), `${c.id}: gevraagd`);
    if (CS.onsSysteem.leveringsmodelVoor(s).waarde) continue;
    zonderAfleiding.push(c.id);
    assert.throws(() => bouwAanvraag(s, {}), /Vraag eerst: leveringsmodel/);
    const { r, datasoorten } = paneelVanSite(s);
    const body = CS.onsSysteem.aanvraagVoor(s, r, datasoorten, { persoonsgegevens: 'nee' });
    assert.throws(() => valideerAanvraag(body, AANTAL), /leveringsmodel/, `${c.id}: zonder keuze 400 (het paneel verstuurt dan niet)`);
  }
  assert.deepEqual(zonderAfleiding, ['denhaag-edepot-openbaar', 'denhaag-edepot-burgerdossiers', 'zaaksysteem', 'forensisch', 'standaardsoftware']);
});

test('niveauHerkomst: een lange onderbouwing wordt afgekapt; ongekapt geeft 413', () => {
  const c = casus('bag');
  const s = stateGegevens(c, { niveau: 1, onderbouwing: 'x'.repeat(3000) });
  const { body } = paneelBody(s, c);
  assert.ok(body.casus.selectie.niveauHerkomst.length <= LIMIETEN.niveauHerkomst);
  // Het voorstel komt sinds de nieuwe site uit de SEAL-formule (niveau.js), niet meer uit het hoogste niveau van de kolommen:
  // en sinds PR 34 uit de matrix K x D (niveau.js): voor de bag-gegevens is dat SEAL-3 (formule v3 gaf SEAL-4).
  // Het blijft het voorstel dat z.voorstel op het scherm toont.
  assert.equal(s.zelf.voorstel, 'seal3');
  assert.match(body.casus.selectie.niveauHerkomst, /voorstel uit de gegevens was SEAL-3/);
  valideerAanvraag(structuredClone(body), AANTAL);
  const ref = bouwAanvraag(s, { leveringsmodel: 'saas' }).body;
  assert.match(ref.casus.selectie.niveauHerkomst, /^Gekozen door de inkoper: SEAL-1, lager dan het voorstel SEAL-3/);
  valideerAanvraag(ref, AANTAL);
  const fout = structuredClone(body);
  fout.casus.selectie.niveauHerkomst = `Lager dan het voorstel. ${s.zelf.onderbouwing}`;
  assert.throws(() => valideerAanvraag(fout, AANTAL), (e) => e.status === 413);
});

test('zonder niveau: selecteer kiest stil SEAL-0, maar het paneel verschijnt niet en de API weigert', () => {
  const c = casus('bag');
  const s = stateZelf(c);
  s.zelf.niveau = '';
  const { r } = selectieZoalsSite(s);
  assert.equal(r.niveau, null);
  assert.deepEqual(ids(r.gekozen), ids(CS.selectie.selecteer({ niveau: 0, tender: ['ict-saas'], scope: 'saas', omvang: 'klein' }).gekozen));
  assert.equal(CS.onsSysteem.sectie(s, r, []), '', 'geen paneel zonder niveau');
  assert.throws(() => bouwAanvraag(s, {}, { soorten: [] }), /Kies eerst een SEAL-niveau/);
  const body = CS.onsSysteem.aanvraagVoor(s, r, [], keuzesPaneel(c, s));
  assert.throws(() => valideerAanvraag(body, AANTAL), /casus\.selectie\.niveau/);
});

test('tendersoort: één id in de body; de eisen van z.tender2 zitten wel in gekozen', () => {
  const c = casus('hosting-amsterdam');
  const s = stateGegevens(c);
  assert.equal(s.zelf.tender2, 'ict-beheer');
  const { invoer } = selectieZoalsSite(s);
  const { body } = paneelBody(s, c);
  assert.deepEqual(invoer.tender, ['ict-datacenter', 'ict-beheer']);
  assert.equal(body.casus.selectie.tendersoort, 'ict-datacenter');
  const zonder = CS.selectie.selecteer({ ...invoer, tender: ['ict-datacenter'] });
  assert.ok(body.gekozen.some((id) => !ids(zonder.gekozen).includes(id)), 'eisen die er alleen door de tweede tendersoort in staan');
  const fout = structuredClone(body);
  fout.casus.selectie.tendersoort = invoer.tender;
  assert.throws(() => valideerAanvraag(fout, AANTAL), /casus\.selectie\.tendersoort/);
});

test('soorten en datasoorten zijn twee woordenlijsten', () => {
  // De gegevensroute geeft alleen datasoorten die ook in func.gegevenssoorten mogen; identificatienummer niet.
  for (const c of CS.casussen) {
    for (const d of datasoortenUitGegevens(stateGegevens(c))) assert.ok(GEGEVENSSOORTEN.includes(d), `${c.id}: ${d}`);
  }
  const c = casus('zaaksysteem');
  const { body } = paneelBody(stateGegevens(c), c);
  body.casus.func.gegevenssoorten = ['identificatienummer'];
  assert.throws(() => valideerAanvraag(body, AANTAL), /Onbekende gegevenssoort "identificatienummer"/);
});

// ---------------------------------------------------------------------------------------------
// Het AVG-gat: zelfSelectie geeft bij "Ik weet het niveau al" geen datasoorten, dus selecteer neemt 'openbaar' aan.
// Het paneel vraagt persoonsgegevens, maar dat antwoord verandert alleen func, niet de gekozen eisen.

test('AVG-gat: "Ik weet het niveau al" met persoonsgegevens: AVG-eisen ontbreken en AVG art. 28 is niet gedekt', async (t) => {
  const c = casus('bag');
  const zelf = stateZelf(c); // SEAL-2, saas, klein
  const geg = stateGegevens(c, { niveau: 2 }); // zelfde niveau, scope en omvang via de gegevensroute
  const z = selectieZoalsSite(zelf), g = selectieZoalsSite(geg);
  assert.equal(z.invoer.datasoorten, undefined, 'de ingang zelf geeft selecteer geen datasoorten');
  assert.deepEqual(g.invoer.datasoorten.slice().sort(), ['openbaar', 'persoonsgegevens']);
  // Bijgewerkt: selecteer kent sinds de bijgewerkte regels (R-DATASOORT-STANDAARD, selectie.js) altijd persoonsgegevens toe
  // zolang de inkoper niet motiveert dat er geen zijn. De ingang zelf, die geen datasoorten meegeeft, kiest daardoor dezelfde
  // eisen als de gegevensroute: het AVG-gat van de oude site (verwerkersovereenkomst weg) bestaat niet meer.
  const mist = ids(g.r.gekozen).filter((id) => !ids(z.r.gekozen).includes(id));
  assert.deepEqual(mist, [], 'de gegevensroute kiest niets dat de ingang zelf mist');
  assert.ok(ids(z.r.gekozen).includes('verwerkersrelatie'), 'de verwerkersovereenkomst blijft ook zonder datasoorten staan');
  assert.deepEqual(ids(z.r.gekozen).filter((id) => !ids(g.r.gekozen).includes(id)), [], 'de ingang zelf kiest niets extra');
  t.diagnostic(`BAG SEAL-2: ingang zelf ${z.r.gekozen.length} eisen, gegevensroute ${g.r.gekozen.length}; weg: ${mist.join(', ')}`);

  const metJa = paneelBody(zelf, c, { persoonsgegevens: 'ja' }).body;
  assert.equal(metJa.casus.func.persoonsgegevens, true, 'het antwoord staat in func');
  assert.ok(metJa.gekozen.includes('verwerkersrelatie'), 'en de verwerkersovereenkomst staat al in gekozen (R-DATASOORT-STANDAARD)');
  const uitZelf = await post(metJa), uitGeg = await post(paneelBody(geg, c).body);
  assert.equal(uitZelf.status, 201);
  const avg28 = (d) => d.dekking.find((x) => x.bron.bronId === 'avg' && /28/.test(x.bron.plaats ?? ''));
  assert.equal(avg28(uitGeg.data)?.status, 'gedekt', 'gegevensroute: AVG art. 28 gedekt');
  assert.equal(avg28(uitZelf.data)?.status, 'gedekt', 'ingang zelf met persoonsgegevens: AVG art. 28 ook gedekt (R-DATASOORT-STANDAARD)');

  // Hetzelfde in de gegevensroute als de kolommen geen persoonsgegevens tonen en de gebruiker toch 'ja' zegt.
  const open = casus('denhaag-edepot-openbaar');
  const sOpen = stateGegevens(open);
  assert.ok(CS.onsSysteem.nogTeKiezen(sOpen, { leveringsmodel: 'saas' }).includes('persoonsgegevens'));
  const openJa = paneelBody(sOpen, open, { persoonsgegevens: 'ja' });
  assert.equal(openJa.body.casus.func.persoonsgegevens, true);
  assert.deepEqual(openJa.datasoorten, ['openbaar'], 'de selectie bleef op openbaar');

  // Voorgestelde reparatie in de site: het antwoord ook als datasoorten aan selecteer geven.
  const gerepareerd = CS.selectie.selecteer({ ...z.invoer, datasoorten: ['persoonsgegevens'] });
  assert.deepEqual(ids(gerepareerd.gekozen), ids(g.r.gekozen), 'met datasoorten = de gegevensroute');
});

test('AVG-gat per casus: wat de ingang zelf mist, en hoeveel daarvan door de ontbrekende datasoorten', (t) => {
  for (const c of CS.casussen) {
    const s = stateZelf(c);
    const { r, invoer } = selectieZoalsSite(s);
    const ds = datasoortenUitGegevens(stateGegevens(c));
    const met = CS.selectie.selecteer({ ...invoer, datasoorten: ds });
    const mist = ids(met.gekozen).filter((id) => !ids(r.gekozen).includes(id));
    // Bijgewerkt: persoonsgegevens neemt selecteer sinds R-DATASOORT-STANDAARD altijd aan, dus het AVG-gat is dicht. Wat de ingang
    // zelf nog mist zijn eisen die pas blijven staan bij bijzondere persoonsgegevens: omvang_nooit_bij_datasoorten maakt R-OMVANG
    // dan buiten werking (percelen-datacompartiment, groeipad-seal), en dat weet de ingang zelf niet.
    for (const id of mist) assert.ok(['R-DATASOORT', 'R-VOORWAARDE', 'R-OMVANG'].includes(r.afvallers.find((a) => a.id === id)?.regel), `${c.id}: ${id}`);
    if (mist.length) assert.ok(ds.includes('bijzonder'), `${c.id}: een gat alleen bij bijzondere persoonsgegevens`);
    t.diagnostic(`${c.id} (SEAL-${r.niveau}, ${s.zelf.scope}): ingang zelf ${r.gekozen.length}, met de datasoorten van de casus ${met.gekozen.length}; mist ${mist.length}`);
  }
});

// ---------------------------------------------------------------------------------------------
// Pariteit met Octavians selecteer.py: de vaste selecties in data/ (gemaakt met de bibliotheek van 119 eisen).

const PY = {
  bag: { bestand: 'data/selectie-bag-purmerend.json', casus: 'bag', niveau: 2 },
  zaaksysteem: { bestand: 'data/selectie-zaaksysteem-saas.json', casus: 'zaaksysteem', niveau: 3 },
};
const afvalSleutel = (a) => [a.id, a.titel, a.regel, a.groep, a.reden, a.zichtbaar].join('|');

for (const [naam, p] of Object.entries(PY)) {
  test(`pariteit ${naam}: site-JS met de invoer van selecteer.py = ${p.bestand}`, () => {
    const d = lees(p.bestand), i = d.invoer;
    const r = CS.selectie.selecteer({ niveau: i.niveau, tender: i.tendersoort, scope: i.scope.omvang, omvang: i.scope.schaal.applicaties,
      veldgroepen: i.scope.veldgroepen, datasoorten: i.scope.datasoorten, voorwaarden: i.scope.voorwaarden });
    assert.deepEqual(ids(r.gekozen), ids(d.gekozen), 'gekozen, in volgorde');
    assert.deepEqual(r.afvallers.map(afvalSleutel), d.afvallers.map(afvalSleutel), 'afvallers met regel, groep en reden');
    assert.deepEqual(r.gekozen.map((e) => e.open_vraag), d.gekozen.map((e) => e.open_vraag), 'open vragen');
  });

  test(`pariteit ${naam}: de gegevensroute op SEAL-${p.niveau} = ${p.bestand}; de ingang zelf niet`, (t) => {
    const d = lees(p.bestand);
    const g = selectieZoalsSite(stateGegevens(casus(p.casus), { niveau: p.niveau }));
    // Bijgewerkt: het bestand van selecteer.py kent veldgroep "bsn", en die telt als datasoort identificatienummer. De kolom bsn
    // telt op de site als persoonsgegevens. Met identificatienummer slaat R-OMVANG niet toe (omvang_nooit_bij_datasoorten), dus
    // selecteer.py houdt dan percelen-datacompartiment en groeipad-seal, de gegevensroute laat ze op omvang klein vervallen.
    // Alleen zulke eisen mogen verschillen; verder is de gegevensroute gelijk aan selecteer.py. Eerder was dit gelijk.
    const gids = ids(g.r.gekozen);
    const alleenBestand = ids(d.gekozen).filter((id) => !gids.includes(id));
    assert.deepEqual(gids.filter((id) => !ids(d.gekozen).includes(id)), [], 'de gegevensroute kiest niets dat selecteer.py niet kiest');
    for (const id of alleenBestand) {
      assert.equal(g.r.afvallers.find((a) => a.id === id)?.regel, 'R-OMVANG', `${id} valt op de site af op omvang`);
      assert.ok(d.invoer.scope.veldgroepen.includes('bsn'), `${id}: het bestand heeft veldgroep bsn (identificatienummer)`);
    }
    assert.deepEqual(gids, ids(d.gekozen).filter((id) => !alleenBestand.includes(id)), 'gegevensroute = selecteer.py, op die eisen na');
    t.diagnostic(`${naam}: gegevensroute verschilt van selecteer.py alleen in ${alleenBestand.join(', ') || '-'}`);
    // Regel en groep gelijk. De reden van R-DATASOORT noemt de datasoorten; die komen hier uit de kolommen, niet uit veldgroepen.
    const kort = (a) => [a.id, a.regel, a.groep].join('|');
    assert.deepEqual(g.r.afvallers.filter((a) => !alleenBestand.includes(a.id)).map(kort), d.afvallers.map(kort), 'afvallers met regel en groep');
    const andereReden = g.r.afvallers.filter((a) => !alleenBestand.includes(a.id)).filter((a, i) => a.reden !== d.afvallers[i].reden);
    assert.ok(andereReden.every((a) => a.regel === 'R-DATASOORT'), 'alleen de reden van R-DATASOORT mag anders zijn');
    if (andereReden.length) t.diagnostic(`${naam}: andere reden bij ${andereReden.map((a) => a.id).join(', ')} (datasoorten uit de kolommen)`);
    const z = selectieZoalsSite(stateZelf(casus(p.casus)));
    assert.equal(z.r.niveau, p.niveau);
    // Bijgewerkt: de ingang zelf kiest sinds R-DATASOORT-STANDAARD (persoonsgegevens altijd aangenomen) dezelfde eisen als de
    // gegevensroute, dus ook hier alleen het verschil van de bsn-veldgroep hierboven; het oude AVG-gat (verwerkersrelatie) is dicht.
    const weg = ids(d.gekozen).filter((id) => !ids(z.r.gekozen).includes(id));
    assert.deepEqual(weg, alleenBestand, 'de ingang zelf mist niets van selecteer.py, op de bsn-eisen na');
    assert.deepEqual(ids(z.r.gekozen), gids, 'ingang zelf = gegevensroute');
    t.diagnostic(`${naam}: ingang zelf mist ${weg.length} van ${d.gekozen.length}: ${weg.join(', ')}`);
  });
}

test('casussen.js: standaardsoftware heeft tender ict-m365, het selectie-blok ict-werkplek', (t) => {
  const c = casus('standaardsoftware');
  assert.equal(c.tender, 'ict-m365');
  assert.equal(c.selectie.tender, 'ict-werkplek');
  const s = stateGegevens(c);
  const { invoer, r } = selectieZoalsSite(s);
  // Bijgewerkt: de gegevensroute neemt de tenders van de selectie uit z.tenders (laadCasus zet daar het selectie-blok van de casus),
  // dus ict-werkplek; c.tender (ict-m365) blijft alleen de keuze op het aankoopscherm en gaat mee als tendersoort in func.
  assert.equal(s.aankoop.tender, 'ict-m365');
  assert.deepEqual(invoer.tender, ['ict-werkplek'], 'de site (laadCasus) gebruikt het selectie-blok');
  const metBlok = CS.selectie.selecteer({ ...invoer, tender: ['ict-m365'] });
  const verschil = { alleenSite: ids(r.gekozen).filter((x) => !ids(metBlok.gekozen).includes(x)), alleenBlok: ids(metBlok.gekozen).filter((x) => !ids(r.gekozen).includes(x)) };
  assert.ok(verschil.alleenSite.length + verschil.alleenBlok.length > 0, 'de twee tendersoorten geven andere eisen');
  t.diagnostic(`standaardsoftware: alleen met ict-werkplek: ${verschil.alleenSite.join(', ') || '-'}; alleen met ict-m365: ${verschil.alleenBlok.join(', ') || '-'}`);
});
