import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { laadSite } from '../src/node/laad-site.js';
import { sjabloonStroom, soortenVan } from '../src/regels-sjabloon.js';
import { vngStroom, BEWIJS_STERKTE, bewijsVan } from '../src/regels-vng.js';
import { laadCorpus } from '../src/bronnen.js';
import * as bronnen from '../src/bronnen.js';

const SYSTEEM = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = laadSite();
const casus = (n) => JSON.parse(fs.readFileSync(path.join(SYSTEEM, 'casussen', `${n}.json`), 'utf8'));
const heeft = (p) => fs.existsSync(path.join(SYSTEEM, p));
const leesJson = (p) => JSON.parse(fs.readFileSync(path.join(SYSTEEM, p), 'utf8'));
const hilversum = () => { const c = casus('hilversum-esb'); delete c.toelichting; return c; };

test('sjabloon: elk artikel is voorgesteld of weggelaten, met een reden', () => {
  const inv = hilversum();
  const { kandidaten, weggelaten, stappen } = sjabloonStroom(inv, site);
  assert.equal(kandidaten.length + weggelaten.length, site.artikelen.length);
  const ids = [...kandidaten.map((k) => k.id), ...weggelaten.map((w) => w.kandidaatId)];
  assert.equal(new Set(ids).size, ids.length);
  for (const a of site.artikelen) assert.ok(ids.includes(`sjabloon:${a.id}`), a.id);
  for (const w of weggelaten) { assert.ok(w.reden.length > 10); assert.equal(w.wie, 'Regel'); assert.equal(w.catalogus, 'sjabloon'); }
  for (const k of kandidaten) { assert.ok(k.reden.length > 10); assert.equal(k.soort, 'contractbepaling'); assert.equal(k.bewijs, null); assert.ok(k.aanleiding.includes('SEAL')); }
  assert.equal(stappen.filter((s) => s.actie === 'selectie').length, site.artikelen.length);
});

test('sjabloon: de keuze is die van de site zelf, niet onze eigen implementatie', () => {
  const inv = hilversum();
  const { kandidaten } = sjabloonStroom(inv, site);
  const state = { aankoop: { naam: inv.naam, organisatie: inv.organisatie, tender: inv.func.tendersoort }, aanpassingen: {}, zonderLeren: true };
  const direct = site.sjabloon.eisen(state, { niveau: 'seal4', soorten: soortenVan(inv) }).map((e) => `sjabloon:${e.id}`);
  assert.deepEqual(kandidaten.map((k) => k.id), direct);
});

test('sjabloon: andere SEAL, tendersoort en gegevens geven een andere set; dezelfde invoer geeft dezelfde uitkomst', () => {
  const a = sjabloonStroom({ ...hilversum(), seal: 'seal2' }, site).kandidaten.length;
  const b = sjabloonStroom(hilversum(), site).kandidaten.length;
  assert.ok(a < b, `seal2 (${a}) moet minder bevatten dan seal4 (${b})`);
  assert.deepEqual(sjabloonStroom(hilversum(), site), sjabloonStroom(hilversum(), site));
  const zonderPers = hilversum(); zonderPers.func.persoonsgegevens = false; zonderPers.func.gegevenssoorten = ['openbaar'];
  const c = sjabloonStroom(zonderPers, site);
  assert.ok(c.kandidaten.length < b);
  assert.ok(c.weggelaten.some((w) => /persoonsgegevens/i.test(w.reden)));
  assert.deepEqual(soortenVan({ func: { persoonsgegevens: true, gegevenssoorten: ['wettelijk'] } }), ['wettelijk', 'persoonsgegevens']);
});

test('sjabloon: wettelijke artikelen krijgen aanleiding WET, tendersoort-artikelen FUNC', () => {
  const { kandidaten } = sjabloonStroom(hilversum(), site);
  const wettelijk = kandidaten.filter((k) => k.wettelijk);
  assert.ok(wettelijk.length > 0);
  for (const k of wettelijk) assert.ok(k.aanleiding.includes('WET'));
  assert.ok(kandidaten.some((k) => k.aanleiding.includes('FUNC')));
  assert.ok(kandidaten.every((k) => k.wettelijk || !k.aanleiding.includes('WET')));
});

test('sjabloon: zonder corpus is niets gecontroleerd en dat staat in het logboek', () => {
  const { kandidaten, stappen } = sjabloonStroom(hilversum(), site);
  assert.ok(kandidaten.every((k) => k.bron.verificatie === 'niet-gecontroleerd' && k.bron.citaat === null));
  assert.ok(stappen.some((s) => s.actie === 'bronnencontrole' && /niet gedraaid/.test(s.uitkomst)));
  assert.ok(kandidaten.some((k) => k.bron.bronHint), 'de vrije bronvermelding van de site blijft als bronHint');
});

test('sjabloon: een lid dat letterlijk in een bron staat krijgt verificatie letterlijk-in-bron', () => {
  const nep = {
    vindCitaat: (c, tekst) => (tekst.startsWith('Leverancier is verwerker') ? { gevonden: true, bronId: 'gibit-2025', passageId: 'gibit-2025#1', plaats: 'art. 31' } : { gevonden: false, reden: 'nee' }),
    bron: () => ({ titel: 'GIBIT 2025', versie: 'v', url: 'u', opgehaald: '2026-12-09' }),
  };
  const { kandidaten } = sjabloonStroom(hilversum(), site, { corpus: {}, bronnen: nep });
  const gevonden = kandidaten.filter((k) => k.bron.verificatie === 'letterlijk-in-bron');
  assert.ok(gevonden.length >= 1);
  assert.equal(gevonden[0].bron.gevondenDoor, 'regel');
  assert.equal(gevonden[0].bron.plaats, 'art. 31');
  assert.ok(gevonden[0].bron.citaat.startsWith('Leverancier is verwerker'));
  assert.ok(kandidaten.filter((k) => k.bron.verificatie === 'niet-gecontroleerd').every((k) => k.bron.citaat === null));
});

test('sjabloon: met het echte corpus is de uitkomst een eerlijke mix van letterlijk en niet-gecontroleerd', { skip: !heeft('data/corpus.json') && 'data/corpus.json ontbreekt' }, () => {
  const corpus = laadCorpus(leesJson('data/corpus.json'));
  const { kandidaten } = sjabloonStroom(hilversum(), site, { corpus, bronnen });
  for (const k of kandidaten) {
    if (k.bron.verificatie === 'letterlijk-in-bron') {
      assert.equal(bronnen.vindCitaat(corpus, k.bron.citaat, { bronId: k.bron.bronId }).gevonden, true);
      assert.equal(k.bron.gevondenDoor, 'regel');
    } else assert.equal(k.bron.verificatie, 'niet-gecontroleerd');
  }
});

// ---------- VNG ----------
const vngSkip = !heeft('data/catalogus-vng.json') && 'data/catalogus-vng.json ontbreekt (npm run bouw:catalogus)';

test('vng: BBN2 + SaaS volgt de tabel van §4.3', { skip: vngSkip }, () => {
  const vng = leesJson('data/catalogus-vng.json');
  const inv = hilversum(); // saas, BBN2
  const { kandidaten, weggelaten } = vngStroom(inv, vng);
  assert.equal(kandidaten.length + weggelaten.length, 59);
  const niv = vng.levels.BBN2;
  const verplicht = [...niv.required.all, ...niv.required.SaaS];
  const gewenst = [...niv.desired.all, ...niv.desired.SaaS];
  assert.deepEqual(kandidaten.filter((k) => k.soort === 'knock-out eis').map((k) => k.id.slice(4)).sort(), [...verplicht].sort());
  assert.deepEqual(kandidaten.filter((k) => k.soort === 'wens').map((k) => k.id.slice(4)).sort(), [...gewenst].sort());
  const g11 = kandidaten.find((k) => k.id === 'vng:G11');
  assert.equal(g11.soort, 'wens');
  assert.match(g11.reden, /Gewenst bij BBN2 \(VNG §4\.3\)/);
  const p = weggelaten.find((w) => w.kandidaatId === 'vng:P01');
  assert.match(p.reden, /alleen voor PaaS\/IaaS/);
  const s = weggelaten.filter((w) => w.reden.startsWith('Niet vereist en niet gewenst bij BBN2 (VNG §4.3)'));
  assert.ok(s.every((w) => w.reden === 'Niet vereist en niet gewenst bij BBN2 (VNG §4.3).'));
});

test('vng: PaaS/IaaS/hosting gebruikt de PaaS/IaaS-lijsten', { skip: vngSkip }, () => {
  const vng = leesJson('data/catalogus-vng.json');
  for (const lm of ['paas', 'iaas', 'hosting']) {
    const { kandidaten, weggelaten } = vngStroom({ ...hilversum(), func: { ...hilversum().func, leveringsmodel: lm } }, vng);
    assert.ok(kandidaten.some((k) => k.id === 'vng:P01'), lm);
    assert.ok(!kandidaten.some((k) => k.id.startsWith('vng:S')), lm);
    assert.ok(weggelaten.some((w) => w.kandidaatId === 'vng:S01' && /alleen voor SaaS/.test(w.reden)), lm);
  }
});

test('vng: bij leveringsmodel hosting zegt de reden dat PaaS/IaaS onze aanname is', { skip: vngSkip }, () => {
  const vng = leesJson('data/catalogus-vng.json');
  const inv = (lm) => ({ ...hilversum(), func: { ...hilversum().func, leveringsmodel: lm } });
  const hosting = vngStroom(inv('hosting'), vng).kandidaten;
  assert.ok(hosting.length > 0);
  for (const k of hosting) assert.match(k.reden, /onze aanname.*ambtenaar bevestigt/s, k.id);
  for (const k of vngStroom(inv('paas'), vng).kandidaten) assert.doesNotMatch(k.reden, /onze aanname/, k.id);
});

test('vng: on-premise en maatwerk vallen expliciet weg, met reden', { skip: vngSkip }, () => {
  const vng = leesJson('data/catalogus-vng.json');
  for (const lm of ['on-premise', 'maatwerk']) {
    const { kandidaten, weggelaten } = vngStroom({ ...hilversum(), func: { ...hilversum().func, leveringsmodel: lm } }, vng);
    assert.equal(kandidaten.length, 0);
    assert.equal(weggelaten.length, 59);
    assert.match(weggelaten[0].reden, new RegExp(`Dit contract is ${lm}`));
  }
});

test('vng: zonder BBN blijft alles in het toepassingsgebied een wens met "BBN onbekend"', { skip: vngSkip }, () => {
  const vng = leesJson('data/catalogus-vng.json');
  const inv = hilversum(); delete inv.func.bbn;
  const { kandidaten, weggelaten } = vngStroom(inv, vng);
  assert.equal(kandidaten.length, 48); // 38 Algemeen + 10 SaaS
  assert.ok(kandidaten.every((k) => k.soort === 'wens' && /^BBN onbekend: ambtenaar beslist/.test(k.reden)));
  assert.ok(weggelaten.every((w) => /PaaS\/IaaS/.test(w.reden)));
});

test('vng: bewijs, bron en verificatie volgen de catalogus', { skip: vngSkip }, () => {
  const vng = leesJson('data/catalogus-vng.json');
  const { kandidaten } = vngStroom({ ...hilversum(), func: { ...hilversum().func, bbn: 'BBN3' } }, vng);
  for (const k of kandidaten) {
    assert.ok(k.bewijs.wat); assert.ok(k.bewijs.sterkte >= 1 && k.bewijs.sterkte <= 5, `${k.id} ${k.bewijs.wat}`);
    assert.equal(k.bron.bronId, 'vng-handreiking-cloud-2026');
    assert.equal(k.bron.gevondenDoor, 'catalogus');
  }
  const verhaal = (id) => kandidaten.find((k) => k.id === id).bron.verificatie;
  // de verificatie volgt per eis wat het bouwscript in de catalogus vastlegde (G16 en G21 waren in een eerdere corpusversie niet letterlijk te vinden)
  for (const k of kandidaten) {
    const gevonden = vng.eisen.find((e) => `vng:${e.id}` === k.id).controle.uitleg.gevonden;
    assert.equal(k.bron.verificatie, gevonden ? 'letterlijk-in-bron' : 'geen-bron-gevonden', k.id);
  }
  assert.equal(verhaal('vng:G11'), 'letterlijk-in-bron');
  // de getoonde plaats is exact de plaats van de passage waarin het citaat is gevonden (corpus), nooit een aanname uit het eis-id
  const corpus = leesJson('data/corpus.json');
  const plaatsVanPassage = new Map(corpus.passages.map((p) => [p.id, p.plaats]));
  for (const k of kandidaten.filter((x) => x.bron.verificatie === 'letterlijk-in-bron')) {
    assert.ok(plaatsVanPassage.has(k.bron.passageId), `${k.id}: passage ${k.bron.passageId} bestaat niet`);
    assert.equal(k.bron.plaats, plaatsVanPassage.get(k.bron.passageId), k.id);
    assert.match(k.bron.plaats, /^(Bijlage PvE, [GSP]\d\d|[GSP]\d\d)$/, k.id);
  }
  const g11 = kandidaten.find((k) => k.id === 'vng:G11');
  assert.equal(g11.bron.citaat, g11.tekst);
  assert.equal(g11.bron.plaats, 'Bijlage PvE, G11');
});

test('vng: een eis waarvan de toelichting niet letterlijk in de bron staat krijgt geen-bron-gevonden, zonder citaat of plaats', { skip: vngSkip }, () => {
  const vng = structuredClone(leesJson('data/catalogus-vng.json'));
  const g16 = vng.eisen.find((e) => e.id === 'G16');
  g16.controle.uitleg = { gevonden: false, reden: 'niet gevonden' };
  g16.controle.naam = { gevonden: true, plaats: 'p. 10', passageId: 'x#1' };
  const k = vngStroom(hilversum(), vng).kandidaten.find((x) => x.id === 'vng:G16');
  assert.equal(k.bron.verificatie, 'geen-bron-gevonden');
  assert.equal(k.bron.citaat, null);
  assert.equal(k.bron.plaats, null);
  assert.equal(k.bron.naamGevondenOp, 'p. 10');
  assert.ok(k.bron.opmerking);
  g16.controle.naam = { gevonden: false, reden: 'nee' };
  assert.equal(vngStroom(hilversum(), vng).kandidaten.find((x) => x.id === 'vng:G16').bron.naamGevondenOp, null);
});

test('vng: bewijssterkte volgens de afgesproken tabel; elk bewijstype in de bijlage is gekoppeld', () => {
  assert.deepEqual([bewijsVan('Contract').sterkte, bewijsVan('Verklaring').sterkte, bewijsVan('Architectuurdocument').sterkte, bewijsVan('Register').sterkte, bewijsVan('Plan').sterkte, bewijsVan('Rapport').sterkte, bewijsVan('Ketenoverzicht').sterkte, bewijsVan('Testrapport').sterkte], [2, 1, 3, 3, 3, 3, 3, 4]);
  assert.equal(bewijsVan('Onbekend soort').sterkte, null);
  assert.equal(bewijsVan(null), null);
  if (!vngSkip) for (const e of leesJson('data/catalogus-vng.json').eisen) assert.ok(e.proof in BEWIJS_STERKTE, `bewijstype ${e.proof} (${e.id}) mist in de tabel`);
});
