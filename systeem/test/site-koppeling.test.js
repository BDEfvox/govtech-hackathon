// Acceptatietest voor de koppeling tussen de site en Ons systeem.
// Laadt ALLE scripts van site/index.html in dezelfde volgorde als de browser, zonder DOM, en controleert
// de vertaler en de meetbaar-koppeling tussen site/js/ons-systeem.js en /api/meetbaar.
import { deepEqual, equal, ok, match, doesNotMatch, fail } from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { maakNodeDeps } from '../src/node/deps.js';
import { maakApi } from '../src/api.js';
import { maakMockProvider } from '../src/ai/provider.js';
import { valideer, valideerAanvraag } from '../src/meetbaar-invoer.js';
import { leesToets } from '../src/toets-b.js';
import { leesTekst, geheugenOpslag, laadVolledigeSite, metSite as metSiteOp, velden } from './hulp.js';

const { CS, scripts } = laadVolledigeSite();
const metSite = (fn) => metSiteOp(CS, fn);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ons-site-koppeling-'));
const deps = maakNodeDeps({ mock: true, opslagMap: tmp });

// De state die de site na "Probeer een voorbeeld" heeft: de echte klik op het startscherm (laadCasus in schermen-a.js).
function stateVoor(c) {
  const state = CS.nieuweState();
  let klik;
  CS.schermen.find((s) => s.id === 'start').koppel({ addEventListener(soort, f) { if (soort === 'click') klik = f; } }, state, { bewaar() {}, gaNaar() {} });
  klik({ target: { closest: () => ({ getAttribute: () => c.id }) } });
  ok(state.kolommen.length > 0, `${c.id}: de casus gaf geen kolommen`);
  return state;
}

const KEUZE = { leveringsmodel: 'saas' };

test('de site laadt ons-systeem.js voor app.js en alle scripts laden zonder DOM', () => {
  ok(scripts.includes('js/ons-systeem.js'), 'index.html laadt js/ons-systeem.js niet');
  ok(scripts.indexOf('js/ons-systeem.js') < scripts.indexOf('js/app.js'), 'ons-systeem.js moet voor app.js staan');
  ok(scripts.length > 20);
  equal(typeof CS.onsSysteem.invoerVoor, 'function');
  equal(typeof CS.onsSysteem.sectie, 'function');
  equal(typeof CS.onsSysteem.koppel, 'function');
});

test('de vertaler vult in wat de site weet en vraagt de rest', () => {
  const c = CS.casussen.find((x) => x.id === 'zaaksysteem');
  const state = stateVoor(c);
  const comp = CS.sjabloon.compartimenten(state)[0];
  const inv = CS.onsSysteem.invoerVoor(state, comp);
  velden(inv, { naam: state.aankoop.naam, organisatie: 'Amersfoort', seal: comp.niveau });
  match(inv.sealHerkomst, /Contractsjablonen op maat/);
  velden(inv.func, { tendersoort: 'ict-zaak', kritikaliteit: 'kern', bestuurslaag: 'gemeente' });
  deepEqual(inv.func.gegevenssoorten, comp.soorten);
  equal(inv.func.persoonsgegevens, comp.soorten.includes('persoonsgegevens') || comp.soorten.includes('bijzonder'));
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
  equal(CS.onsSysteem.invoerVoor(zonderLaag, comp, { leveringsmodel: 'saas', bestuurslaag: 'provincie' }).func.bestuurslaag, 'provincie');
});

test('de lege naam van een aankoop geeft toch een geldige invoer', () => {
  const state = { aankoop: { naam: '', organisatie: '', bestuurslaag: 'gemeente', kritikaliteit: 'onbekend', tender: '' }, aanpassingen: {} };
  const inv = CS.onsSysteem.invoerVoor(state, { niveau: 'seal2', soorten: [] }, KEUZE);
  ok(inv.naam.length > 0);
  equal(inv.func.kritikaliteit, undefined);
  equal(valideer(inv).ok, true);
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
  deepEqual(scherm('indeling').valideer(state), []);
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
    equal(aanroepen.length, 1, 'het scherm roept het paneel precies één keer aan');
    return { html, r: aanroepen[0][1], datasoorten: aanroepen[0][2] };
  } finally {
    CS.onsSysteem.sectie = echt;
  }
}

function maakTestApi() {
  let n = 0;
  const handel = maakApi({
    ...deps,
    provider: maakMockProvider(),
    opslag: geheugenOpslag(),
    id: () => `an_site${++n}`,
    logFout(e) { fail(e.stack ?? String(e)); },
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
      equal((html.match(/id="os-sectie"/g) || []).length, 1);
      equal((html.match(/data-os="start"/g) || []).length, 1);
      ok(html.indexOf('Eisenset downloaden') < html.indexOf('id="os-sectie"'), 'het paneel staat na de eisen');
      match(html, /Maak de eisen meetbaar/);
      match(html, /Hoe lang kan informatie ontbreken/);
      match(html, /GovTechNL \/ Gemeente Amsterdam, CC BY 4\.0/);
      doesNotMatch(html, /data-os-keuze="(scope|omvang)"/, 'scope en omvang vraagt de site al');
      match(html, new RegExp(`SEAL-${r.niveau}: ${r.gekozen.length} eisen voor het hele systeem`));
      if (route === 'zelf') deepEqual(datasoorten, []);

      const body = CS.onsSysteem.aanvraagVoor(state, r, datasoorten, KEUZES);
      deepEqual(body.gekozen, r.gekozen.map((e) => e.id));
      deepEqual(body.afvallers, r.afvallers);
      // en dat is dezelfde selectie als CS.selectie met de keuzes van de gebruiker
      const eigen = CS.selectie.selecteer({ niveau: r.niveau, tender: [state.aankoop.tender], scope: ['saas'], omvang: 'klein', datasoorten });
      deepEqual(body.gekozen, eigen.gekozen.map((e) => e.id));
      deepEqual(body.casus.selectie.scope, { omvang: ['saas'], schaal: { applicaties: 1 }, veldgroepen: [], datasoorten, voorwaarden: {} });
      const geldig = valideerAanvraag(structuredClone(body), { aantalClausules: deps.clausules.aantal });
      velden(geldig.casus, { 'selectie.niveau': r.niveau, 'func.persoonsgegevens': true });

      const api = maakTestApi();
      const gemaakt = await api('POST', '/api/meetbaar', JSON.parse(JSON.stringify(body)));
      equal(gemaakt.status, 201, JSON.stringify(gemaakt.data));
      deepEqual(gemaakt.data.toetsantwoorden.map((t) => t.vraag).sort(), ['B3', 'B7']);
      let uit = gemaakt.data;
      for (let ronde = 0; ronde < 10 && !uit.metisVoortgang?.klaar; ronde++) {
        const stap = await api('POST', `/api/meetbaar/${uit.id}/metis-clausules`, undefined);
        equal(stap.status, 200, JSON.stringify(stap.data));
        uit = stap.data;
      }
      equal(uit.metisVoortgang.klaar, true);
    }));
  }
}

test('meetbaar: alleen wat de site niet weet wordt gevraagd, en niets wordt ingevuld', () => metSite(() => {
  const gegevens = gegevensRoute('zaaksysteem');
  equal(CS.onsSysteem.persoonsgegevensBekend(gegevens), true);
  deepEqual(CS.onsSysteem.nogTeKiezen(gegevens, {}), ['leveringsmodel']);
  const g = resultaat(gegevens);
  match(g.html, /ja, dat volgt uit de gegevens die u aanleverde/);
  // wat de gegevens bewijzen kan een "nee" niet wegnemen
  equal(CS.onsSysteem.aanvraagVoor(gegevens, g.r, g.datasoorten, { ...KEUZES, persoonsgegevens: 'nee' }).casus.func.persoonsgegevens, true);

  const zelf = zelfRoute('zaaksysteem');
  equal(CS.onsSysteem.persoonsgegevensBekend(zelf), false, 'oude kolommen tellen niet bij "zelf"');
  deepEqual(CS.onsSysteem.nogTeKiezen(zelf, {}), ['leveringsmodel', 'persoonsgegevens']);
  const z = resultaat(zelf);
  match(z.html, /data-os-keuze="persoonsgegevens"/);
  const nee = CS.onsSysteem.aanvraagVoor(zelf, z.r, z.datasoorten, { ...KEUZES, persoonsgegevens: 'nee', B3: '', B7: '' });
  velden(nee.casus.func, { persoonsgegevens: false, gegevenssoorten: [] });
  equal('toets' in nee.casus, false, 'bij "weet ik niet" gaat er geen toets mee');
  const een = CS.onsSysteem.aanvraagVoor(zelf, z.r, z.datasoorten, { ...KEUZES, B3: '' });
  deepEqual(een.casus.toets, { beschikbaarheid: { B7: '8-tot-24-uur' }, herkomst: 'inkoper' });
  match(een.casus.selectie.niveauHerkomst, /Ik weet het niveau/);
  // "ja" verandert de selectie van het scherm niet
  deepEqual(een.gekozen, nee.gekozen);
  for (const b of [nee, een]) valideerAanvraag(structuredClone(b), { aantalClausules: deps.clausules.aantal });
}));

test('meetbaar: herkomst van het niveau, meer scopes, omvang onbekend en soort inkoop "anders"', () => metSite(() => {
  const state = gegevensRoute('zaaksysteem');
  match(CS.onsSysteem.aanvraagVoor(state, resultaat(state).r, [], KEUZES).casus.selectie.niveauHerkomst, /Voorstel uit de aangeleverde gegevens/);
  Object.assign(state.zelf, { niveau: 'seal2', onderbouwing: 'x'.repeat(3000), scopes: ['saas', 'beheer'], omvang: '' });
  state.aankoop.tender = 'anders';
  const { r, datasoorten } = resultaat(state);
  const body = CS.onsSysteem.aanvraagVoor(state, r, datasoorten, KEUZES);
  const geldig = valideerAanvraag(structuredClone(body), { aantalClausules: deps.clausules.aantal });
  velden(geldig.casus.selectie, { niveau: 2, tendersoort: null });
  match(body.casus.selectie.niveauHerkomst, /het voorstel uit de gegevens was SEAL-\d\. Onderbouwing: x/);
  velden(body.casus.selectie.scope, { omvang: ['saas', 'beheer'], schaal: {} });
}));

// Gevonden met de doorkliktest: de site selecteert ook met de scope uit de korte vragen bij het aanleveren
// (CS.niveau.selectieInvoer leest state.invoer.waarden.omvang), maar het paneel las alleen state.zelf en stuurde dan een lege scope.
test('meetbaar: de scope uit de korte vragen ("Wat koopt u in?") gaat mee, net als in de selectie van het scherm', () => metSite(() => {
  const state = stateVoor(casusVan('zaaksysteem'));
  scherm('indeling').render(state);
  state.zelf.bevestigd = true;
  Object.assign(state.invoer.waarden, { omvang: 'hosting', applicaties: 3 });
  const { r, datasoorten } = resultaat(state);
  deepEqual(CS.niveau.selectieInvoer(state, r.niveau).scope, ['hosting'], 'de site selecteert met de scope uit de vragen');
  const body = CS.onsSysteem.aanvraagVoor(state, r, datasoorten, KEUZES);
  velden(body.casus.selectie.scope, { omvang: ['hosting'], schaal: { applicaties: 3 } });
  deepEqual(body.gekozen, r.gekozen.map((e) => e.id));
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
