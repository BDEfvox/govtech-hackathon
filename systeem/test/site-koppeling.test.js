// Acceptatietest voor de koppeling tussen de site en Ons systeem.
// Laadt ALLE scripts van site/index.html in dezelfde volgorde als de browser, zonder DOM, en controleert
// dat CS.onsSysteem.invoerVoor een invoer maakt waarmee het systeem dezelfde sjablooneisen kiest als de site zelf.
import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { maakAnalyse } from '../src/analyse.js';
import { maakNodeDeps, REPO } from '../src/node/deps.js';
import { maakApi } from '../src/api.js';
import { maakMockProvider } from '../src/ai/provider.js';
import { valideerAanvraag } from '../src/meetbaar-invoer.js';
import { leesToets } from '../src/toets-b.js';

const SITE = path.join(REPO, 'site');

// Een verse CS met alle scripts uit index.html, in volgorde (alleen de <script src>, niet het opstartscript).
function laadVolledigeSite() {
  const html = fs.readFileSync(path.join(SITE, 'index.html'), 'utf8');
  const scripts = [...html.matchAll(/<script src="(js\/[^"]+)"><\/script>/g)].map((m) => m[1]);
  assert.ok(scripts.includes('js/ons-systeem.js'), 'index.html laadt js/ons-systeem.js niet');
  assert.ok(scripts.indexOf('js/ons-systeem.js') < scripts.indexOf('js/app.js'), 'ons-systeem.js moet voor app.js staan');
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
    return { CS: globalThis.CS, scripts };
  } finally {
    if (had) globalThis.CS = vorige; else delete globalThis.CS;
  }
}

const { CS, scripts } = laadVolledigeSite();
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ons-site-koppeling-'));
const deps = maakNodeDeps({ mock: true, opslagMap: tmp });

// De state die de site na "Probeer een voorbeeld" heeft: de echte klik op het startscherm (laadCasus in schermen-a.js).
function stateVoor(c) {
  const state = CS.nieuweState();
  let klik;
  CS.schermen.find((s) => s.id === 'start').koppel({ addEventListener(soort, f) { if (soort === 'click') klik = f; } }, state, { bewaar() {}, gaNaar() {} });
  klik({ target: { closest: () => ({ getAttribute: () => c.id }) } });
  assert.ok(state.kolommen.length > 0, `${c.id}: de casus gaf geen kolommen`);
  return state;
}

const KEUZE = { leveringsmodel: 'saas' }; // staat niet in de site; de keuze verandert de sjabloonselectie niet

// Wat de site toont versus wat het systeem voorstelt en weglaat, voor één kaart.
function vergelijk(state, comp) {
  const eisen = CS.sjabloon.eisen(state, comp);
  const af = CS.sjabloon.afgevallen(state, comp);
  const invoer = CS.onsSysteem.invoerVoor(state, comp, KEUZE);
  const a = maakAnalyse(invoer, deps);
  const voorgesteld = a.suggesties.filter((s) => s.catalogus === 'sjabloon');
  const weggelaten = a.weggelaten.filter((w) => w.catalogus === 'sjabloon');
  return { eisen, af, voorgesteld, weggelaten, invoer, a };
}
function controleer(label, state, comp) {
  const r = vergelijk(state, comp);
  assert.deepEqual(r.voorgesteld.map((s) => s.id), r.eisen.map((e) => `sjabloon:${e.id}`), `${label}: voorgestelde sjablooneisen wijken af van de eisen die de site toont`);
  assert.deepEqual(r.weggelaten.map((w) => w.kandidaatId).sort(), r.af.map((e) => `sjabloon:${e.id}`).sort(), `${label}: weggelaten sjablooneisen wijken af van de weggevallen eisen van de site`);
  // zelfde teksten en redenen, niet alleen dezelfde id's
  r.eisen.forEach((e, i) => {
    assert.equal(r.voorgesteld[i].titel, e.titel, `${label}: titel van ${e.id}`);
    assert.equal(r.voorgesteld[i].tekst, e.tekst, `${label}: tekst van ${e.id}`);
  });
  const redenen = new Map(r.af.map((e) => [`sjabloon:${e.id}`, e.reden]));
  r.weggelaten.forEach((w) => assert.equal(w.reden, redenen.get(w.kandidaatId), `${label}: reden van ${w.kandidaatId}`));
  return r;
}

test('de site laadt ons-systeem.js voor app.js en alle scripts laden zonder DOM', () => {
  assert.ok(scripts.length > 20);
  assert.equal(typeof CS.onsSysteem.invoerVoor, 'function');
  assert.equal(typeof CS.onsSysteem.sectie, 'function');
  assert.equal(typeof CS.onsSysteem.koppel, 'function');
});

test('elke voorbeeldcasus en elke contractkaart: dezelfde sjablooneisen als op het resultaatscherm', () => {
  let kaarten = 0;
  for (const c of CS.casussen) {
    const state = stateVoor(c);
    const comps = CS.sjabloon.compartimenten(state).filter((x) => (x.niveau && x.niveau.niveau ? x.niveau.niveau : x.niveau) !== 'uitzoeken');
    assert.ok(comps.length > 0, `${c.id}: geen contractkaarten`);
    for (const comp of comps) {
      kaarten++;
      const r = controleer(`${c.id} / ${comp.niveau}`, state, comp);
      assert.ok(r.eisen.length > 0, `${c.id} / ${comp.niveau}: de site toont geen eisen`);
      // Zou de invoer door de validatie komen als de gebruiker het leveringsmodel kiest? (maakAnalyse gooit anders)
      assert.equal(r.invoer.seal, comp.niveau);
    }
  }
  assert.ok(kaarten >= CS.casussen.length, 'er zijn kaarten getest');
  console.log(`  ${CS.casussen.length} casussen, ${kaarten} contractkaarten vergeleken`);
});

test('breed: alle niveaus x alle combinaties van soorten gegevens x tendersoorten, ook zonder tendersoort', () => {
  const soorten = CS.regels.gegevenssoorten.map((g) => g.id);
  const tenders = ['', 'ict-saas', 'ict-integratie', 'soc-ggd', 'fys-bouw', 'rijk-gerubriceerd'];
  let n = 0;
  for (const niveau of ['seal0', 'seal1', 'seal2', 'seal3', 'seal4']) {
    for (let m = 0; m < 1 << soorten.length; m++) {
      const gekozen = soorten.filter((_, i) => m & (1 << i));
      for (const tender of tenders) {
        const state = { aankoop: { naam: 'Proef', organisatie: 'Gemeente Test', bestuurslaag: 'gemeente', kritikaliteit: 'kern', tender }, aanpassingen: {}, kolommen: [] };
        controleer(`${niveau} [${gekozen}] ${tender || '(geen tendersoort)'}`, state, { niveau, soorten: gekozen, kolommen: [] });
        n++;
      }
    }
  }
  // en elke tendersoort van de site, met gewone persoonsgegevens
  for (const t of CS.tendersoorten) {
    for (const niveau of ['seal1', 'seal3']) {
      const state = { aankoop: { naam: 'Proef', organisatie: '', bestuurslaag: 'rijk', kritikaliteit: 'kern', tender: t.id }, aanpassingen: {}, kolommen: [] };
      controleer(`${niveau} ${t.id}`, state, { niveau, soorten: ['persoonsgegevens'], kolommen: [] });
      n++;
    }
  }
  console.log(`  ${n} extra combinaties vergeleken`);
});

test('de vertaler vult in wat de site weet en vraagt de rest', () => {
  const c = CS.casussen.find((x) => x.id === 'zaaksysteem');
  const state = stateVoor(c);
  const comp = CS.sjabloon.compartimenten(state)[0];
  const inv = CS.onsSysteem.invoerVoor(state, comp);
  assert.equal(inv.naam, state.aankoop.naam);
  assert.equal(inv.organisatie, 'Amersfoort');
  assert.equal(inv.seal, comp.niveau);
  assert.match(inv.sealHerkomst, /Contractsjablonen op maat/);
  assert.equal(inv.func.tendersoort, 'ict-zaak');
  assert.equal(inv.func.kritikaliteit, 'kern');
  assert.equal(inv.func.bestuurslaag, 'gemeente');
  assert.deepEqual(inv.func.gegevenssoorten, comp.soorten);
  assert.equal(inv.func.persoonsgegevens, comp.soorten.includes('persoonsgegevens') || comp.soorten.includes('bijzonder'));
  // zaaksysteem: het leveringsmodel volgt niet duidelijk uit de tendersoort, dus niets gokken
  assert.equal(inv.func.leveringsmodel, undefined);
  assert.equal(CS.onsSysteem.invoerVoor(state, comp, { leveringsmodel: 'paas' }).func.leveringsmodel, 'paas');
  // wel een aanname bij een tendersoort die het duidelijk maakt
  const saas = { ...state, aankoop: { ...state.aankoop, tender: 'ict-saas' } };
  assert.deepEqual(CS.onsSysteem.leveringsmodelVoor(saas), { waarde: 'saas', afgeleid: true });
  assert.equal(CS.onsSysteem.invoerVoor(saas, comp).func.leveringsmodel, 'saas');
  // geen organisatie uit de lijst: de bestuurslaag moet de gebruiker kiezen
  const zonderLaag = { ...state, aankoop: { ...state.aankoop, bestuurslaag: '' } };
  assert.ok(CS.onsSysteem.nogTeKiezen(zonderLaag, { leveringsmodel: 'saas' }).includes('bestuurslaag'));
  assert.equal(CS.onsSysteem.invoerVoor(zonderLaag, comp, { leveringsmodel: 'saas', bestuurslaag: 'provincie' }).func.bestuurslaag, 'provincie');
});

test('de lege naam van een aankoop geeft toch een geldige invoer', () => {
  const state = { aankoop: { naam: '', organisatie: '', bestuurslaag: 'gemeente', kritikaliteit: 'onbekend', tender: '' }, aanpassingen: {} };
  const inv = CS.onsSysteem.invoerVoor(state, { niveau: 'seal2', soorten: [] }, KEUZE);
  assert.ok(inv.naam.length > 0);
  assert.equal(inv.func.kritikaliteit, undefined);
  maakAnalyse(inv, deps);
});

/* ---- het paneel op het resultaatscherm en de body voor POST /api/meetbaar (KOPPELING-SITE.md §1) ---- */

const KEUZES = { leveringsmodel: 'saas', persoonsgegevens: 'ja', B3: '16-werkuren', B7: '8-tot-24-uur' };
const scherm = (id) => CS.schermen.find((s) => s.id === id);
const casusVan = (id) => CS.casussen.find((x) => x.id === id);

// Gegevensroute: voorbeeld laden, het voorstel voor het niveau bevestigen, scope en omvang kiezen.
function gegevensRoute(casusId) {
  const state = stateVoor(casusVan(casusId));
  scherm('indeling').render(state);
  Object.assign(state.zelf, { bevestigd: true, scopes: ['saas'], scope: 'saas', omvang: 'klein' });
  assert.deepEqual(scherm('indeling').valideer(state), []);
  return state;
}
// Ingang "Ik weet het niveau of profiel al". De kolommen van het voorbeeld blijven in de state staan en tellen niet mee.
function zelfRoute(casusId, niveau = 'seal2') {
  const state = stateVoor(casusVan(casusId));
  state.ingang = 'zelf';
  state.zelf = { niveau, scope: 'saas', omvang: 'klein' };
  return state;
}
const ROUTES = { gegevens: gegevensRoute, zelf: zelfRoute };

// Teken het resultaatscherm en vang op wat het aan het paneel geeft: de selectie van zelfSelectie en de datasoorten.
function resultaat(state) {
  const echt = CS.onsSysteem.sectie;
  const aanroepen = [];
  CS.onsSysteem.sectie = (...a) => { aanroepen.push(a); return echt(...a); };
  try {
    const html = scherm('resultaat').render(state);
    assert.equal(aanroepen.length, 1, 'het scherm roept het paneel precies één keer aan');
    return { html, r: aanroepen[0][1], datasoorten: aanroepen[0][2] };
  } finally {
    CS.onsSysteem.sectie = echt;
  }
}

// De site en haar modules rekenen op globalThis.CS.
function metSite(fn) {
  const vorige = globalThis.CS;
  globalThis.CS = CS;
  const klaar = () => { if (vorige === undefined) delete globalThis.CS; else globalThis.CS = vorige; };
  return Promise.resolve().then(fn).finally(klaar);
}

function maakTestApi() {
  const rijen = new Map();
  let n = 0;
  const handel = maakApi({
    ...deps,
    provider: maakMockProvider(),
    opslag: { async lees(id) { return structuredClone(rijen.get(id) ?? null); }, async schrijf(o) { rijen.set(o.id, structuredClone(o)); } },
    id: () => `an_site${++n}`,
    logFout(e) { assert.fail(e.stack ?? String(e)); },
  });
  return async (method, pad, body) => {
    const r = await handel({ method, pad, query: new URLSearchParams(), body });
    return { status: r.status, data: JSON.parse(r.body) };
  };
}

for (const [route, maak] of Object.entries(ROUTES)) {
  for (const casusId of ['zaaksysteem', 'bag']) {
    test(`resultaatscherm, ${casusId}, route ${route}: één blok op de selectie van het scherm, tot en met de Metis-controle`, () => metSite(async () => {
      const state = maak(casusId);
      const { html, r, datasoorten } = resultaat(state);
      assert.equal((html.match(/id="os-sectie"/g) || []).length, 1);
      assert.equal((html.match(/data-os="start"/g) || []).length, 1);
      assert.ok(html.indexOf('Eisenset downloaden') < html.indexOf('id="os-sectie"'), 'het paneel staat na de eisen');
      assert.match(html, /Maak de eisen meetbaar/);
      assert.match(html, /Hoe lang kan informatie ontbreken/);
      assert.match(html, /GovTechNL \/ Gemeente Amsterdam, CC BY 4\.0/);
      assert.doesNotMatch(html, /data-os-keuze="(scope|omvang)"/, 'scope en omvang vraagt de site al');
      assert.match(html, new RegExp(`SEAL-${r.niveau}: ${r.gekozen.length} eisen voor het hele systeem`));
      if (route === 'zelf') assert.deepEqual(datasoorten, []);

      const body = CS.onsSysteem.aanvraagVoor(state, r, datasoorten, KEUZES);
      assert.deepEqual(body.gekozen, r.gekozen.map((e) => e.id));
      assert.deepEqual(body.afvallers, r.afvallers);
      // en dat is dezelfde selectie als CS.selectie met de keuzes van de gebruiker
      const eigen = CS.selectie.selecteer({ niveau: r.niveau, tender: [state.aankoop.tender], scope: ['saas'], omvang: 'klein', datasoorten });
      assert.deepEqual(body.gekozen, eigen.gekozen.map((e) => e.id));
      assert.deepEqual(body.casus.selectie.scope, { omvang: ['saas'], schaal: { applicaties: 1 }, veldgroepen: [], datasoorten, voorwaarden: {} });
      const geldig = valideerAanvraag(structuredClone(body), { aantalClausules: deps.clausules.aantal });
      assert.equal(geldig.casus.selectie.niveau, r.niveau);
      assert.equal(geldig.casus.func.persoonsgegevens, true);

      const api = maakTestApi();
      const gemaakt = await api('POST', '/api/meetbaar', JSON.parse(JSON.stringify(body)));
      assert.equal(gemaakt.status, 201, JSON.stringify(gemaakt.data));
      assert.deepEqual(gemaakt.data.toetsantwoorden.map((t) => t.vraag).sort(), ['B3', 'B7']);
      let uit = gemaakt.data;
      for (let ronde = 0; ronde < 10 && !uit.metisVoortgang?.klaar; ronde++) {
        const stap = await api('POST', `/api/meetbaar/${uit.id}/metis-clausules`, undefined);
        assert.equal(stap.status, 200, JSON.stringify(stap.data));
        uit = stap.data;
      }
      assert.equal(uit.metisVoortgang.klaar, true);
    }));
  }
}

test('meetbaar: alleen wat de site niet weet wordt gevraagd, en niets wordt ingevuld', () => metSite(() => {
  const gegevens = gegevensRoute('zaaksysteem');
  assert.equal(CS.onsSysteem.persoonsgegevensBekend(gegevens), true);
  assert.deepEqual(CS.onsSysteem.nogTeKiezen(gegevens, {}), ['leveringsmodel']);
  const g = resultaat(gegevens);
  assert.match(g.html, /ja, dat volgt uit de gegevens die u aanleverde/);
  // wat de gegevens bewijzen kan een "nee" niet wegnemen
  assert.equal(CS.onsSysteem.aanvraagVoor(gegevens, g.r, g.datasoorten, { ...KEUZES, persoonsgegevens: 'nee' }).casus.func.persoonsgegevens, true);

  const zelf = zelfRoute('zaaksysteem');
  assert.equal(CS.onsSysteem.persoonsgegevensBekend(zelf), false, 'oude kolommen tellen niet bij "zelf"');
  assert.deepEqual(CS.onsSysteem.nogTeKiezen(zelf, {}), ['leveringsmodel', 'persoonsgegevens']);
  const z = resultaat(zelf);
  assert.match(z.html, /data-os-keuze="persoonsgegevens"/);
  const nee = CS.onsSysteem.aanvraagVoor(zelf, z.r, z.datasoorten, { ...KEUZES, persoonsgegevens: 'nee', B3: '', B7: '' });
  assert.equal(nee.casus.func.persoonsgegevens, false);
  assert.deepEqual(nee.casus.func.gegevenssoorten, []);
  assert.equal('toets' in nee.casus, false, 'bij "weet ik niet" gaat er geen toets mee');
  const een = CS.onsSysteem.aanvraagVoor(zelf, z.r, z.datasoorten, { ...KEUZES, B3: '' });
  assert.deepEqual(een.casus.toets, { beschikbaarheid: { B7: '8-tot-24-uur' }, herkomst: 'inkoper' });
  assert.match(een.casus.selectie.niveauHerkomst, /Ik weet het niveau/);
  // "ja" verandert de selectie van het scherm niet
  assert.deepEqual(een.gekozen, nee.gekozen);
  for (const b of [nee, een]) valideerAanvraag(structuredClone(b), { aantalClausules: deps.clausules.aantal });
}));

test('meetbaar: herkomst van het niveau, meer scopes, omvang onbekend en soort inkoop "anders"', () => metSite(() => {
  const state = gegevensRoute('zaaksysteem');
  assert.match(CS.onsSysteem.aanvraagVoor(state, resultaat(state).r, [], KEUZES).casus.selectie.niveauHerkomst, /Voorstel uit de aangeleverde gegevens/);
  Object.assign(state.zelf, { niveau: 'seal2', onderbouwing: 'x'.repeat(3000), scopes: ['saas', 'beheer'], omvang: '' });
  state.aankoop.tender = 'anders';
  const { r, datasoorten } = resultaat(state);
  const body = CS.onsSysteem.aanvraagVoor(state, r, datasoorten, KEUZES);
  const geldig = valideerAanvraag(structuredClone(body), { aantalClausules: deps.clausules.aantal });
  assert.equal(geldig.casus.selectie.niveau, 2);
  assert.equal(geldig.casus.selectie.tendersoort, null);
  assert.match(body.casus.selectie.niveauHerkomst, /het voorstel uit de gegevens was SEAL-\d\. Onderbouwing: x/);
  assert.deepEqual(body.casus.selectie.scope.omvang, ['saas', 'beheer']);
  assert.deepEqual(body.casus.selectie.scope.schaal, {});
}));

// Gevonden met de doorkliktest: de site selecteert ook met de scope uit de korte vragen bij het aanleveren
// (CS.niveau.selectieInvoer leest state.invoer.waarden.omvang), maar het paneel las alleen state.zelf en stuurde dan een lege scope.
test('meetbaar: de scope uit de korte vragen ("Wat koopt u in?") gaat mee, net als in de selectie van het scherm', () => metSite(() => {
  const state = stateVoor(casusVan('zaaksysteem'));
  scherm('indeling').render(state);
  state.zelf.bevestigd = true;
  Object.assign(state.invoer.waarden, { omvang: 'hosting', applicaties: 3 });
  const { r, datasoorten } = resultaat(state);
  assert.deepEqual(CS.niveau.selectieInvoer(state, r.niveau).scope, ['hosting'], 'de site selecteert met de scope uit de vragen');
  const body = CS.onsSysteem.aanvraagVoor(state, r, datasoorten, KEUZES);
  assert.deepEqual(body.casus.selectie.scope.omvang, ['hosting']);
  assert.deepEqual(body.casus.selectie.scope.schaal, { applicaties: 3 });
  assert.deepEqual(body.gekozen, r.gekozen.map((e) => e.id));
  valideerAanvraag(structuredClone(body), { aantalClausules: deps.clausules.aantal });
}));

test('de lichte route heeft geen selectie voor het hele systeem en dus geen paneel', () => metSite(() => {
  const state = stateVoor(casusVan('zaaksysteem'));
  state.aankoop.tender = CS.tenderinvoer.lichteTenders()[0];
  // De lichte route is in de nieuwe site verborgen (CS.lichteRouteActief !== true) maar bestaat nog; zet haar hier
  // tijdelijk aan, zodat de test de route bewaakt voor de dag dat ze weer aan gaat.
  const vorigeActief = CS.lichteRouteActief;
  CS.lichteRouteActief = true;
  try {
    assert.equal(CS.lichteRoute(state), true);
    assert.ok(!scherm('resultaat').render(state).includes('id="os-sectie"'));
  } finally {
    if (vorigeActief === undefined) delete CS.lichteRouteActief; else CS.lichteRouteActief = vorigeActief;
  }
}));

test('meetbaar: de toetsvragen in het paneel zijn die van ons systeem, met dezelfde antwoord-ids', () => {
  const bron = fs.readFileSync(path.join(REPO, 'systeem', 'src', 'toets-b.js'), 'utf8');
  for (const v of CS.onsSysteem.toetsvragen) {
    assert.ok(bron.includes(v.tekst), `vraagtekst ${v.id} staat niet letterlijk in toets-b.js`);
    for (const antwoord of v.antwoorden) {
      const r = leesToets({ beschikbaarheid: { [v.id]: antwoord }, herkomst: 'inkoper' });
      assert.equal(r.fout, undefined, `${v.id} ${antwoord}`);
    }
  }
});
