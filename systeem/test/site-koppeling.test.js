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

// De state die de site na "Probeer een voorbeeld" heeft (zie laadCasus in schermen-a.js).
function stateVoor(c) {
  const kolommen = CS.indeling.kolommenUitBestand({ bladen: [{ naam: 'Casus', kolommen: c.kolommen }] });
  return {
    aankoop: {
      naam: 'Voorbeeld: ' + c.titel, organisatie: c.organisatie || '', organisatieGroep: c.organisatieGroep || '',
      bestuurslaag: c.bestuurslaag || '', kritikaliteit: c.kritikaliteit || 'kern', tender: c.tender || '', tenderAnders: '', kenmerken: [],
    },
    ingang: 'gegevens', kolommen, groepen: {}, verplaatsingen: {}, aanpassingen: {}, aftekeningen: {},
  };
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
  assert.deepEqual(CS.onsSysteem.ontbreekt(state, comp, {}), ['leveringsmodel']);
  assert.deepEqual(CS.onsSysteem.ontbreekt(state, comp, { leveringsmodel: 'saas' }), []);
  assert.equal(CS.onsSysteem.invoerVoor(state, comp, { leveringsmodel: 'paas' }).func.leveringsmodel, 'paas');
  // wel een aanname bij een tendersoort die het duidelijk maakt
  const saas = { ...state, aankoop: { ...state.aankoop, tender: 'ict-saas' } };
  assert.deepEqual(CS.onsSysteem.leveringsmodelVoor(saas), { waarde: 'saas', afgeleid: true });
  assert.equal(CS.onsSysteem.invoerVoor(saas, comp).func.leveringsmodel, 'saas');
  // geen organisatie uit de lijst: de bestuurslaag moet de gebruiker kiezen
  const zonderLaag = { ...state, aankoop: { ...state.aankoop, bestuurslaag: '' } };
  assert.deepEqual(CS.onsSysteem.ontbreekt(zonderLaag, comp, { leveringsmodel: 'saas' }), ['bestuurslaag']);
  assert.equal(CS.onsSysteem.invoerVoor(zonderLaag, comp, { leveringsmodel: 'saas', bestuurslaag: 'provincie' }).func.bestuurslaag, 'provincie');
  // "Anders" als soort inkoop kan het systeem niet weergeven: de site laat dan alle tendergebonden eisen vallen
  const anders = { ...state, aankoop: { ...state.aankoop, tender: 'anders' } };
  assert.ok(CS.onsSysteem.onmogelijk(anders, comp));
  assert.equal(CS.onsSysteem.onmogelijk(state, comp), '');
  // een kaart zonder vastgesteld niveau
  assert.ok(CS.onsSysteem.onmogelijk(state, { niveau: 'uitzoeken', soorten: [] }));
});

test('de lege naam van een aankoop geeft toch een geldige invoer', () => {
  const state = { aankoop: { naam: '', organisatie: '', bestuurslaag: 'gemeente', kritikaliteit: 'onbekend', tender: '' }, aanpassingen: {} };
  const inv = CS.onsSysteem.invoerVoor(state, { niveau: 'seal2', soorten: [] }, KEUZE);
  assert.ok(inv.naam.length > 0);
  assert.equal(inv.func.kritikaliteit, undefined);
  maakAnalyse(inv, deps);
});

test('het resultaatscherm: het paneel staat na "Uw sjablonen" en blijft weg bij de ingang "Ik weet het niveau al"', () => {
  const scherm = CS.schermen.find((s) => s.id === 'resultaat');
  const casus = CS.casussen.find((x) => x.id === 'zaaksysteem');
  const state = stateVoor(casus);
  const html = scherm.render(state);
  const i = html.indexOf('Uw sjablonen');
  const j = html.indexOf('Eisen meetbaar maken');
  assert.ok(i >= 0 && j > i, 'het paneel moet na "Uw sjablonen" staan');
  assert.match(html, /Maak de eisen meetbaar/);
  assert.match(html, /wijkt daarom af van "Eisen en motivering"/);
  assert.match(html, /Hoe lang kan informatie ontbreken/);
  assert.match(html, /GovTechNL \/ Gemeente Amsterdam, CC BY 4\.0/);
  // Elke kaart krijgt een eigen knop
  const kaarten = CS.sjabloon.compartimenten(state).filter((x) => x.niveau !== 'uitzoeken').length;
  assert.equal((html.match(/data-os="start"/g) || []).length, kaarten);
  // De ingang "Ik weet het niveau al" is een andere motor (CS.selectie): geen paneel.
  const bag = CS.casussen.find((x) => x.id === 'bag');
  const zelf = { ...stateVoor(bag), ingang: 'zelf', zelf: { niveau: 'seal2', scope: 'saas', omvang: 'klein' } };
  zelf.aankoop.tender = 'ict-saas';
  const zhtml = scherm.render(zelf);
  assert.ok(zhtml.length > 0);
  assert.ok(zhtml.indexOf('Eisen meetbaar maken') < 0, 'bij de ingang "zelf" hoort het paneel niet');
});

/* ---- de body voor POST /api/meetbaar (KOPPELING-SITE.md §1) ---- */

const KEUZES = { leveringsmodel: 'saas', persoonsgegevens: 'ja', scope: 'saas', omvang: 'klein', B3: '16-werkuren', B7: '8-tot-24-uur' };
const kaartenVan = (state) => CS.sjabloon.compartimenten(state).filter((x) => x.niveau !== 'uitzoeken');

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

// Het paneel gebruikt CS.indeling en CS.selectie uit dezelfde geladen site.
function metSite(fn) {
  const vorige = globalThis.CS;
  globalThis.CS = CS;
  const klaar = () => { if (vorige === undefined) delete globalThis.CS; else globalThis.CS = vorige; };
  return Promise.resolve().then(fn).finally(klaar);
}

for (const casusId of ['zaaksysteem', 'bag']) {
  test(`meetbaar, ${casusId}: de body van elke kaart is geldig en loopt door tot en met de Metis-controle`, () => metSite(async () => {
    const state = stateVoor(CS.casussen.find((x) => x.id === casusId));
    const api = maakTestApi();
    const kaarten = kaartenVan(state);
    assert.ok(kaarten.length >= 2);
    for (const comp of kaarten) {
      const body = CS.onsSysteem.aanvraagVoor(state, comp, KEUZES);
      const geldig = valideerAanvraag(structuredClone(body), { aantalClausules: deps.clausules.aantal });
      assert.equal(geldig.casus.selectie.niveau, Number(comp.niveau.slice(4)));
      assert.equal(geldig.casus.func.persoonsgegevens, true);
      assert.ok(geldig.casus.toets);
      assert.ok(body.gekozen.length > 0);

      const gemaakt = await api('POST', '/api/meetbaar', JSON.parse(JSON.stringify(body)));
      assert.equal(gemaakt.status, 201, JSON.stringify(gemaakt.data));
      assert.deepEqual(gemaakt.data.toetsantwoorden.map((t) => t.vraag).sort(), ['B3', 'B7']);
      let uit = gemaakt.data;
      for (let ronde = 0; ronde < 10 && !uit.metisVoortgang?.klaar; ronde++) {
        const r = await api('POST', `/api/meetbaar/${uit.id}/metis-clausules`, undefined);
        assert.equal(r.status, 200, JSON.stringify(r.data));
        uit = r.data;
      }
      assert.equal(uit.metisVoortgang.klaar, true);
    }
  }));
}

test('meetbaar: scope en omvang sturen de selectie; "weet ik niet" laat ze leeg', () => metSite(() => {
  const state = stateVoor(CS.casussen.find((x) => x.id === 'zaaksysteem'));
  const comp = kaartenVan(state).find((c) => c.niveau === 'seal3');
  const met = CS.onsSysteem.aanvraagVoor(state, comp, KEUZES);
  const zonder = CS.onsSysteem.aanvraagVoor(state, comp, { ...KEUZES, scope: 'onbekend', omvang: 'onbekend' });
  assert.deepEqual(met.casus.selectie.scope.omvang, ['saas']);
  assert.deepEqual(met.casus.selectie.scope.schaal, { applicaties: 1 });
  assert.deepEqual(zonder.casus.selectie.scope.omvang, []);
  assert.deepEqual(zonder.casus.selectie.scope.schaal, {});
  assert.ok(met.gekozen.length > zonder.gekozen.length);
  // precies de uitvoer van CS.selectie, niets erbij of eraf
  const r = CS.selectie.selecteer({ niveau: 3, tender: 'ict-zaak', scope: 'saas', omvang: 'klein',
    veldgroepen: met.casus.selectie.scope.veldgroepen, datasoorten: met.casus.selectie.scope.datasoorten });
  assert.deepEqual(met.gekozen, r.gekozen.map((e) => e.id));
  assert.deepEqual(met.afvallers, r.afvallers);
  assert.ok(met.casus.selectie.scope.veldgroepen.includes('adres'), 'veldgroepen komen uit de kolomkoppen van de kaart');
}));

test('meetbaar: niets wordt voor de gebruiker ingevuld', () => metSite(() => {
  const state = stateVoor(CS.casussen.find((x) => x.id === 'bag'));
  const openbaar = kaartenVan(state).find((c) => c.niveau === 'seal1');
  assert.equal(CS.onsSysteem.persoonsgegevensBekend(openbaar), false);
  assert.deepEqual(CS.onsSysteem.nogTeKiezen(state, openbaar, {}), ['leveringsmodel', 'persoonsgegevens', 'scope', 'omvang']);
  assert.deepEqual(CS.onsSysteem.nogTeKiezen(state, openbaar, KEUZES), []);
  const nee = CS.onsSysteem.aanvraagVoor(state, openbaar, { ...KEUZES, persoonsgegevens: 'nee', B3: '', B7: '' });
  assert.equal(nee.casus.func.persoonsgegevens, false);
  assert.deepEqual(nee.casus.selectie.scope.veldgroepen, []);
  assert.equal('toets' in nee.casus, false, 'bij "weet ik niet" gaat er geen toets mee');
  const een = CS.onsSysteem.aanvraagVoor(state, openbaar, { ...KEUZES, B3: '' });
  assert.deepEqual(een.casus.toets, { beschikbaarheid: { B7: '8-tot-24-uur' }, herkomst: 'inkoper' });
  // een kaart met persoonsgegevens: bekend uit de gegevens, een "nee" kan dat niet wegnemen
  const pg = kaartenVan(state).find((c) => c.niveau === 'seal3');
  assert.equal(CS.onsSysteem.persoonsgegevensBekend(pg), true);
  assert.equal(CS.onsSysteem.aanvraagVoor(state, pg, { ...KEUZES, persoonsgegevens: 'nee' }).casus.func.persoonsgegevens, true);
  for (const b of [nee, een]) valideerAanvraag(structuredClone(b), { aantalClausules: deps.clausules.aantal });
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
