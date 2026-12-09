// De SEAL-eisen van een Meetbaar: de helper, de PvE-export en GET /api/meetbaar/:id/seal-eisen.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { maakApi } from '../src/api.js';
import * as bronnen from '../src/bronnen.js';
import { maakMockProvider } from '../src/ai/provider.js';
import { maakMeetbaarPve, meetbaarPve, wijzigProfiel } from '../src/meetbaar.js';
import { exporteerPve, heeftScorendeNiveaus } from '../src/meetbaar-pve.js';
import { maakSealEisen, SOV_DOELEN } from '../src/seal-eisen.js';
import { sealEisenVoor, GEEN_PROFIEL } from '../src/seal-meetbaar.js';

const SYSTEEM = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const lees = (rel) => JSON.parse(fs.readFileSync(path.join(SYSTEEM, rel), 'utf8'));
const ZAAK = lees('ui/proef/meetbaar-zaaksysteem-saas.json').meetbaar;

const gekozenVan = (m) => m.clausules.map((c) => ({ id: c.id, titel: c.titel, bron: c.bronClausule }));
/** Dezelfde uitkomst, rechtstreeks uit de motor, zoals de JSON haar doorgeeft. */
const motor = (m) => JSON.parse(JSON.stringify(maakSealEisen(m.profiel, { selectie: { gekozen: gekozenVan(m), afvallers: m.selectie?.afvallers ?? [] } })));
const metProfiel = (m, niveau, streef = niveau) => ({ ...m, profiel: Object.fromEntries(SOV_DOELEN.map((d) => [d, { niveau, streef, herkomst: 'test' }])) });
const hoofdstuk = (md) => md.slice(md.indexOf('## SEAL-eisen per soevereiniteitsdoel'), md.indexOf('## Dekking van wettelijke plichten'));

test('verwante clausules komen uit de gekozen clausules van het Meetbaar, per doel dat ze noemen', () => {
  assert.equal(ZAAK.selectie.gekozen, undefined, 'een Meetbaar bewaart de gekozen clausules niet in selectie');
  const { uitkomst } = sealEisenVoor(ZAAK);
  for (const d of uitkomst.doelen) {
    assert.deepEqual(d.verwanteClausules.map((c) => c.id), ZAAK.clausules.filter((c) => c.sov.includes(d.sov)).map((c) => c.id), d.sov);
  }
  assert.ok(uitkomst.doelen.some((d) => d.verwanteClausules.length));
});

test('zonder geldig profiel geen uitkomst maar een reden, en de PvE-export blijft werken', () => {
  const half = structuredClone(ZAAK);
  delete half.profiel['SOV-5'];
  for (const m of [{ ...ZAAK, profiel: undefined }, half]) {
    assert.deepEqual(sealEisenVoor(m), { uitkomst: null, reden: GEEN_PROFIEL });
    const pve = maakMeetbaarPve(m);
    assert.equal(pve.sealEisen, null);
    assert.equal(pve.sealEisenReden, GEEN_PROFIEL);
    assert.ok(hoofdstuk(meetbaarPve(m, 'md').inhoud).includes(GEEN_PROFIEL));
  }
});

test('PvE JSON: sealEisen is de uitvoer van de motor zonder log', () => {
  const json = JSON.parse(meetbaarPve(ZAAK, 'json').inhoud);
  const { log, ...verwacht } = motor(ZAAK);
  assert.ok(log.length);
  assert.deepEqual(json.sealEisen, verwacht);
  assert.equal(json.sealEisenReden, undefined);
});

test('PvE JSON volgt een aangepast niveau in het profiel', () => {
  const m = wijzigProfiel(ZAAK, 'SOV-3', 2, 'proef', 'Ambtenaar');
  const eis = maakMeetbaarPve(m).sealEisen.eisen.find((e) => e.id === 'seal-3-dictu-5.2.1');
  assert.equal(eis.sealNiveau, 2);
  assert.equal(eis.minimumNiveau, 3);
});

test('PvE Markdown: per doel vorm, tekst, toets, bewijs, moment en citaten; of waarom er geen eis is', () => {
  const md = hoofdstuk(meetbaarPve(ZAAK, 'md').inhoud);
  const uitkomst = motor(ZAAK);
  assert.match(md, /nog niet goedgekeurd/);
  assert.match(md, /Geen taalmodel beslist/);
  for (const d of uitkomst.doelen) {
    assert.ok(md.includes(`### ${d.sov} ${d.naam}: SEAL-3`), d.sov);
    if (d.geenEisReden) assert.ok(md.includes(`Geen eis. ${d.geenEisReden}`), d.sov);
  }
  for (const e of uitkomst.eisen) {
    for (const stuk of [e.tekst, e.toets, e.bewijs.tekst, e.moment, `**Vorm:** ${e.vorm}`]) assert.ok(md.includes(stuk), `${e.id}: ${stuk}`);
    for (const b of e.bronnen) assert.ok(md.includes(`“${b.citaat.replace(/\s+/g, ' ').trim()}”`), `${e.id}: ${b.rol}`);
  }
  // De koppeling blijft buiten de Markdown (JSON en pagina)
  for (const e of uitkomst.eisen) assert.ok(!md.includes(e.koppeling.waarom), e.id);
});

/** Het stuk van het hoofdstuk van `kop` tot de volgende kop van hetzelfde of een hoger niveau. */
function stuk(md, kop) {
  const start = md.indexOf(`\n${kop}`);
  assert.notEqual(start, -1, kop);
  const diepte = kop.match(/^#+/)[0].length;
  const rest = md.slice(start + 1);
  const eind = rest.slice(1).search(new RegExp(`\\n#{1,${diepte}} `));
  return eind === -1 ? rest : rest.slice(0, eind + 1);
}

test('PvE Markdown voor de inkoper: label, vaste regels, zekerheid, waarschuwingen en niet gevraagd', () => {
  for (const casus of ['zaaksysteem-saas', 'bag-purmerend']) {
    const m = lees(`ui/proef/meetbaar-${casus}.json`).meetbaar;
    const md = hoofdstuk(meetbaarPve(m, 'md').inhoud);
    const u = motor(m);
    assert.match(md, /Concept, nog goed te keuren/);
    for (const r of Object.values(u.regels)) assert.ok(md.indexOf(`- ${r}`) > 0 && md.indexOf(`- ${r}`) < md.indexOf('### SOV-1'), r);
    for (const e of u.eisen) assert.ok(md.indexOf(`- ${e.zekerheid.waarde}%: ${e.zekerheid.regel}`) < md.indexOf('### SOV-1'), e.id);
    for (const d of u.doelen) {
      const deel = stuk(md, `### ${d.sov} `);
      for (const x of d.nietGevraagd) assert.ok(stuk(deel, '#### Niet gevraagd').includes(`- ${x.titel}: ${x.reden}`), x.titel);
      const eisen = u.eisen.filter((e) => e.sov === d.sov);
      if (!eisen.length) continue;
      for (const e of eisen) {
        const vak = stuk(deel, e.vorm === 'minimumeis' ? '#### Minimumeisen (knock-out)' : '#### Gunningscriteria');
        const tekst = stuk(vak, `##### ${[e.criterium.nummer, e.criterium.titel].filter(Boolean).join(' ')} (`);
        assert.ok(tekst.includes(e.tekst), e.id);
        assert.ok(tekst.includes(`**Zekerheid volgens regel:** ${e.zekerheid.waarde}%`), e.id);
        for (const w of e.waarschuwingen) assert.ok(tekst.includes(w.replace(/\s+/g, ' ').trim()), `${e.id}: ${w}`);
      }
    }
  }
});

test('PvE Markdown: een gunningscriterium krijgt zijn schaal en het streefniveau staat erbij', () => {
  const m = metProfiel(ZAAK, 1, 3);
  const eis = motor(m).eisen.find((e) => e.vorm === 'gunningscriterium');
  const md = hoofdstuk(meetbaarPve(m, 'md').inhoud);
  assert.match(md, /SEAL-1 \(streef SEAL-3\)/);
  assert.match(md, /\| Niveau \| Omschrijving \|( Punten \|)? Status \|( Bewijs \|)?/);
  for (const s of eis.schaal) {
    const rij = md.split('\n').some((r) => r.startsWith(`| ${s.niveau} | ${s.naam} |`) && r.includes(`| ${s.status} |`));
    assert.ok(rij, s.naam);
  }
});

/** Een PvE-model met één gunningscriterium en alle optionele velden van de motor; `kaal` haalt ze weg. */
function namaak({ kaal = false } = {}) {
  const model = maakMeetbaarPve(ZAAK);
  const bewijs = { tekst: 'Namaakbewijs', sterkte: 3, sterkteNaam: 'document (architectuur, register of plan)' };
  const doel = model.sealEisen.doelen[0];
  const eis = {
    ...model.sealEisen.eisen.find((e) => e.id === doel.eisIds[0]),
    vorm: 'gunningscriterium',
    bewijs,
    waarschuwingen: ['Namaakwaarschuwing'],
    schaal: [
      { niveau: 1, naam: 'laag | smal', status: 'geen punten (sluit niet uit)', citaten: [], bewijs: null, punten: null },
      { niveau: 2, naam: 'midden', status: 'punten in de gunning', citaten: ['eerste zin', 'tweede\nzin'], bewijs, punten: 1 },
      { niveau: 3, naam: 'hoog', status: 'punten in de gunning', citaten: [], bewijs: { tekst: 'Zwaarder bewijs', sterkte: 5, sterkteNaam: 'onafhankelijke audit of certificaat' }, punten: 2 },
    ],
  };
  if (kaal) eis.schaal = eis.schaal.map(({ niveau, naam, status }) => ({ niveau, naam, status }));
  delete doel.weging;
  delete doel.csfCelOnvolledig;
  if (!kaal) {
    doel.weging = { waarde: 15, citaat: 'SOV-1 Strategic Sovereignty 15%', bronId: 'eu-csf-2025' };
    doel.csfCelOnvolledig = [{ tekst: 'Namaakcel.', bronId: 'eu-csf-guidance', label: 'tekst uit de opmaak, niet automatisch gecontroleerd' }];
  }
  doel.eisIds = [eis.id];
  model.sealEisen.doelen = [doel];
  model.sealEisen.eisen = [eis];
  return model;
}

test('PvE: punten, citaten en bewijs per niveau, weging en onvolledige CSF-tekst als de motor ze levert', () => {
  const model = namaak();
  const md = hoofdstuk(exporteerPve(model, 'md').inhoud);
  assert.ok(md.includes('| Niveau | Omschrijving | Punten | Status | Bewijs |'));
  assert.ok(md.includes('| 1 | laag \\| smal | – | geen punten (sluit niet uit) | – |'));
  assert.ok(md.includes('- niveau 2: “eerste zin” … “tweede zin”'));
  assert.ok(md.includes('Weging in de score volgens het CSF: 15% (EU Cloud Sovereignty Framework: “SOV-1 Strategic Sovereignty 15%”)'));
  assert.ok(md.includes('tekst uit de opmaak, niet automatisch gecontroleerd (CSF-implementatiegids): “Namaakcel.”'));
  assert.ok(md.includes('Geen bij dit doel.'), 'een leeg deel blijft zichtbaar');
  assert.deepEqual(JSON.parse(exporteerPve(model, 'json').inhoud).sealEisen, JSON.parse(JSON.stringify(model.sealEisen)));

});

test('PvE Markdown: bij elke eis met scorende niveaus punten, bewijs, citaat en open plekken per niveau', () => {
  for (const vorm of ['gunningscriterium', 'minimumeis']) {
    const model = namaak();
    const eis = model.sealEisen.eisen[0];
    eis.vorm = vorm;
    if (vorm === 'minimumeis') Object.assign(eis.schaal[0], { status: 'onder het minimum: uitsluiting' }), Object.assign(eis.schaal[1], { status: 'minimum', punten: 0 }), Object.assign(eis.schaal[2], { status: 'boven het minimum: telt in de gunning', punten: 1 });
    eis.schaal[2].citaten = ['derde zin'];
    eis.schaal[2].openPlekken = [{ label: 'termijn van continuïteit' }];
    eis.niveau = 3;
    eis.openPlekken = [{ label: 'termijn van continuïteit' }, { label: 'afzonderlijke afspraak' }];
    const uitvoer = exporteerPve(model, 'md').inhoud;
    const md = hoofdstuk(uitvoer);
    for (const s of eis.schaal) {
      const b = s.bewijs ? `${s.bewijs.tekst} (sterkte ${s.bewijs.sterkte} van 5: ${s.bewijs.sterkteNaam})` : '–';
      assert.ok(md.includes(`| ${s.punten ?? '–'} | ${s.status} | ${b} |`), `${vorm} niveau ${s.niveau}`);
    }
    assert.ok(md.includes('- niveau 3: “derde zin”'), vorm);
    const rij = md.split('\n').find((r) => r.startsWith('| 3 | hoog |'));
    assert.ok(rij.includes('nog in te vullen vóór publicatie: termijn van continuïteit'), vorm);
    const plekken = model.clausules.flatMap((c) => c.plekken);
    const ingevuld = plekken.filter((p) => p.ingevuld).length;
    assert.ok(uitvoer.includes(`**Open plekken:** ${ingevuld} van ${plekken.length + 2} ingevuld, ${plekken.length - ingevuld + 2} nog open`), vorm);
  }
});

test('PvE: de open sanctietermijn staat in de rij voor niveau 5 en telt mee, ook bij SOV-5 met streef 4', () => {
  for (const streef of [3, 4]) {
    const m = metProfiel(ZAAK, 3);
    m.profiel['SOV-5'].streef = streef;
    const pve = maakMeetbaarPve(m);
    const eis = pve.sealEisen.eisen.find((e) => e.id === 'seal-5-dictu-5.4.3');
    const plek = eis.schaal.find((s) => s.niveau === 5).openPlekken.find((p) => p.grootheid === 'overgangsperiode-sanctie');
    assert.ok(plek);
    const md = meetbaarPve(m, 'md').inhoud;
    const vak = stuk(hoofdstuk(md), '##### 5.4.3 Supply chain resilience (');
    const rij = vak.split('\n').find((r) => r.startsWith('| 5 |'));
    assert.ok(rij.includes(`nog in te vullen vóór publicatie: ${plek.label}`));
    if (streef === 4) assert.match(rij, /\(streefniveau\)/);
    const clausuleplekken = pve.clausules.flatMap((c) => c.plekken);
    const ingevuld = clausuleplekken.filter((p) => p.ingevuld).length;
    // Zes plekken in de logschaal, één verwijdertermijn en één sanctietermijn.
    const totaal = clausuleplekken.length + 8;
    assert.deepEqual(pve.meta.openPlekken, { totaal, ingevuld, open: totaal - ingevuld });
    assert.ok(md.includes(`**Open plekken:** ${ingevuld} van ${totaal} ingevuld, ${totaal - ingevuld} nog open`));
  }
});

test('PvE Markdown: de echte uitvoer toont de schaal bij elke eis met scorende niveaus', () => {
  for (const casus of ['zaaksysteem-saas', 'bag-purmerend']) {
    const m = lees(`ui/proef/meetbaar-${casus}.json`).meetbaar;
    const md = hoofdstuk(meetbaarPve(m, 'md').inhoud);
    for (const e of motor(m).eisen.filter(heeftScorendeNiveaus)) {
      const vak = stuk(stuk(md, `### ${e.sov} `), `##### ${[e.criterium.nummer, e.criterium.titel].filter(Boolean).join(' ')} (`);
      for (const s of e.schaal) {
        const rij = vak.split('\n').find((r) => r.startsWith(`| ${s.niveau} | `));
        assert.ok(rij?.includes(` ${s.status} |`), `${e.id} niveau ${s.niveau}`);
        if (s.punten !== undefined) assert.ok(rij.includes(`| ${s.punten ?? '–'} | ${s.status}`), `${e.id} niveau ${s.niveau}: punten`);
        if (s.bewijs) assert.ok(rij.includes(`${s.bewijs.tekst.replace(/\|/g, '\\|')} (sterkte ${s.bewijs.sterkte} van 5`), `${e.id} niveau ${s.niveau}: bewijs`);
      }
    }
  }
});

test('PvE: zonder de optionele velden geen kolom, lijst of regel ervoor', () => {
  const model = namaak({ kaal: true });
  const md = hoofdstuk(exporteerPve(model, 'md').inhoud);
  assert.ok(md.includes('| Niveau | Omschrijving | Status |\n'));
  for (const weg of ['| Punten |', '| Bewijs |', 'Letterlijke tekst per niveau', 'per niveau:', 'Weging in de score', 'CSF-tabel bij SEAL', 'undefined']) assert.ok(!md.includes(weg), weg);
  model.sealEisen.eisen[0].vorm = 'minimumeis';
  assert.ok(!hoofdstuk(exporteerPve(model, 'md').inhoud).includes('| Niveau |'));
});

test('PvE CSV: ongewijzigd, nog steeds één rij per clausule', () => {
  assert.equal(meetbaarPve(ZAAK, 'csv').inhoud, meetbaarPve({ ...ZAAK, profiel: undefined }, 'csv').inhoud);
});

// ---------------------------------------------------------------------------------------------
// API

function maakTestApi() {
  const rijen = new Map();
  let n = 0;
  const casus = lees('casussen/zaaksysteem-saas.json');
  const selectie = lees('data/selectie-zaaksysteem-saas.json');
  const handel = maakApi({
    corpus: bronnen.laadCorpus(lees('data/corpus.json')),
    clausules: lees('data/clausules.json'),
    provider: maakMockProvider(),
    opslag: {
      async lees(id) { return structuredClone(rijen.get(id) ?? null); },
      async schrijf(o) { rijen.set(o.id, structuredClone(o)); },
      async lijst() { return [...rijen.values()]; },
    },
    nu: () => new Date('2026-12-10T09:00:00.000Z'),
    id: () => `an_test${++n}`,
    logFout(e) { assert.fail(e.stack ?? String(e)); },
  });
  const vraag = async (method, pad, body) => {
    const r = await handel({ method, pad, query: new URLSearchParams(), body });
    return { ...r, data: JSON.parse(r.body) };
  };
  const aanvraag = {
    casus: {
      naam: casus.naam,
      organisatie: casus.organisatie,
      bestuurslaag: casus.func.bestuurslaag,
      func: casus.func,
      selectie: { niveau: casus.selectie.niveau, niveauHerkomst: casus.selectie.niveauHerkomst, tendersoort: casus.selectie.tendersoort, scope: casus.selectie.scope },
    },
    gekozen: selectie.gekozen.map((g) => g.id),
    afvallers: selectie.afvallers,
  };
  return { vraag, rijen, aanvraag };
}

test('GET /api/meetbaar/:id/seal-eisen geeft de uitvoer van de motor op het opgeslagen Meetbaar', async () => {
  const { vraag, rijen, aanvraag } = maakTestApi();
  const nieuw = await vraag('POST', '/api/meetbaar', aanvraag);
  assert.equal(nieuw.status, 201, nieuw.body);
  const { id } = nieuw.data;

  const r = await vraag('GET', `/api/meetbaar/${id}/seal-eisen`);
  assert.equal(r.status, 200, r.body);
  assert.deepEqual(r.data, motor(rijen.get(id)));
  assert.ok(r.data.eisen.length);
  assert.ok(r.data.doelen.some((d) => d.verwanteClausules.length));

  const lager = await vraag('POST', `/api/meetbaar/${id}/profiel`, { doel: 'SOV-3', niveau: 2, reden: 'proef', door: 'Ambtenaar' });
  assert.equal(lager.status, 200, lager.body);
  const na = await vraag('GET', `/api/meetbaar/${id}/seal-eisen`);
  assert.equal(na.data.doelen.find((d) => d.sov === 'SOV-3').niveau, 2);

  assert.equal((await vraag('POST', `/api/meetbaar/${id}/seal-eisen`)).status, 405);
});

test('GET seal-eisen: onbekend id is 404, zonder profiel 409', async () => {
  const { vraag, rijen } = maakTestApi();
  for (const id of ['mb_bestaat_niet', 'an_test1']) {
    const r = await vraag('GET', `/api/meetbaar/${id}/seal-eisen`);
    assert.equal(r.status, 404, r.body);
    assert.equal(r.data.code, 'onbekend_meetbaar');
  }
  rijen.set('mb_kaal', { id: 'mb_kaal', clausules: [] });
  const r = await vraag('GET', '/api/meetbaar/mb_kaal/seal-eisen');
  assert.equal(r.status, 409, r.body);
  assert.deepEqual(r.data, { fout: GEEN_PROFIEL, code: 'geen_profiel' });
});
