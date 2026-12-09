import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as bronnen from '../src/bronnen.js';
import { maakSealEisen, alleCitaten, SOV_DOELEN, ZEKERHEID_SEAL, BEWIJS_STERKTE, ONVOLLEDIG_LABEL } from '../src/seal-eisen.js';
import { SEAL_CRITERIA, CSF_CELLEN, CSF_CELLEN_ONVOLLEDIG } from '../src/seal-criteria.js';

const SYSTEEM = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const lees = (rel) => JSON.parse(fs.readFileSync(path.join(SYSTEEM, rel), 'utf8'));
const corpus = bronnen.laadCorpus(lees('data/corpus.json'));

const profiel = (niveau, streef = niveau) => Object.fromEntries(SOV_DOELEN.map((d) => [d, { niveau, streef, herkomst: 'test' }]));

test('elk citaat in de regeltabel staat letterlijk in de bron', () => {
  const missers = [];
  for (const { bronId, citaat, waar, kort } of alleCitaten()) {
    if (kort) {
      const tekst = bronnen.normaliseer(corpus.passages.filter((p) => p.bronId === bronId).map((p) => p.tekst).join(' '));
      if (!tekst.includes(bronnen.normaliseer(citaat))) missers.push(`${waar}: ${citaat}`);
      continue;
    }
    const r = bronnen.vindCitaat(corpus, citaat, { bronId });
    if (!r.gevonden) missers.push(`${waar}: ${r.reden}: ${citaat.slice(0, 80)}`);
  }
  assert.deepEqual(missers, []);
});

test('regeltabel: vorm van elk criterium', () => {
  const ids = new Set();
  for (const c of SEAL_CRITERIA) {
    assert.ok(!ids.has(c.id), `dubbel id ${c.id}`);
    ids.add(c.id);
    assert.ok(SOV_DOELEN.includes(c.sov), c.id);
    assert.ok(c.waarom, `${c.id} heeft geen reden voor de koppeling`);
    assert.ok(c.bewijs?.tekst && BEWIJS_STERKTE[c.bewijs.sterkte], `${c.id} bewijs`);
    assert.ok(c.moment, `${c.id} moment`);
    let vorig = -1;
    for (let s = 1; s <= 4; s++) {
      const m = c.minimum[s];
      if (m == null) { assert.equal(vorig, -1, `${c.id}: niveau valt weg na SEAL-${s - 1}`); continue; }
      assert.ok(c.niveaus[m], `${c.id}: minimum ${m} op SEAL-${s} bestaat niet`);
      assert.ok(m >= vorig, `${c.id}: minimum daalt op SEAL-${s}`);
      vorig = m;
      const ankers = Object.entries(c.anker ?? {}).filter(([k]) => Number(k) <= s).flatMap(([, a]) => a);
      assert.ok(ankers.length, `${c.id}: minimum op SEAL-${s} zonder CSF-anker`);
    }
  }
});

test('SEAL-0 geeft geen eisen, met reden per doel', () => {
  const r = maakSealEisen(profiel(0));
  assert.equal(r.eisen.length, 0);
  for (const d of r.doelen) assert.match(d.geenEisReden, /SEAL-0/);
});

test('SEAL-1 geeft alleen de eis over EU-recht', () => {
  const r = maakSealEisen(profiel(1));
  assert.deepEqual(r.eisen.map((e) => e.criterium.id), ['csf-eu-recht']);
  assert.equal(r.eisen[0].vorm, 'minimumeis');
  for (const d of r.doelen.filter((x) => x.sov !== 'SOV-2')) assert.ok(d.geenEisReden, d.sov);
});

test('hoger SEAL-niveau: nooit minder minimumeisen en nooit een lager minimum per criterium', () => {
  let vorige = null;
  for (let n = 0; n <= 4; n++) {
    const r = maakSealEisen(profiel(n));
    const min = new Map(r.eisen.filter((e) => e.vorm === 'minimumeis').map((e) => [e.criterium.id, e.minimumNiveau]));
    if (vorige) {
      for (const [id, m] of vorige) {
        assert.ok(min.has(id), `SEAL-${n}: minimumeis ${id} valt weg`);
        assert.ok(min.get(id) >= m, `SEAL-${n}: ${id} daalt van ${m} naar ${min.get(id)}`);
      }
    }
    vorige = min;
  }
});

test('elke eis is volledig: tekst, toets, bewijs met sterkte, moment, bron met citaat, zekerheid ≤ 60%', () => {
  for (let n = 1; n <= 4; n++) {
    const r = maakSealEisen(profiel(n, Math.min(4, n + 1)));
    for (const e of r.eisen) {
      assert.ok(e.tekst && e.toets, e.id);
      assert.ok(e.bewijs.sterkteNaam && BEWIJS_STERKTE[e.bewijs.sterkte] === e.bewijs.sterkteNaam, e.id);
      assert.ok(e.moment, e.id);
      assert.ok(e.bronnen.some((b) => b.citaat), e.id);
      assert.ok(Object.values(ZEKERHEID_SEAL).includes(e.zekerheid.waarde) && e.zekerheid.waarde <= 60, e.id);
      assert.equal(e.beslisser, 'regel');
      assert.ok(['minimumeis', 'gunningscriterium'].includes(e.vorm));
    }
    for (const d of r.doelen) assert.ok(d.eisIds.length || d.geenEisReden, `${d.sov} op SEAL-${n}: geen eis en geen reden`);
  }
});

test('nooit knock-out op vestiging, eigendom of nationaliteit, en nooit een minimum op een Nederland-niveau', () => {
  for (let n = 1; n <= 4; n++) {
    for (const e of maakSealEisen(profiel(n, 4)).eisen) {
      const c = SEAL_CRITERIA.find((x) => x.id === e.criterium.id);
      if (c.nooitKnockOut) assert.equal(e.vorm, 'gunningscriterium', e.id);
      if (e.minimumNiveau != null) assert.ok(!(c.nationaal ?? []).includes(e.minimumNiveau), e.id);
    }
  }
});

test('streefniveau: hoger niveau telt alleen in de gunning, het minimum blijft gelijk', () => {
  const zonder = maakSealEisen(profiel(3));
  const met = maakSealEisen(profiel(3, 4));
  const minZonder = Object.fromEntries(zonder.eisen.filter((e) => e.vorm === 'minimumeis').map((e) => [e.criterium.id, e.minimumNiveau]));
  const minMet = Object.fromEntries(met.eisen.filter((e) => e.vorm === 'minimumeis').map((e) => [e.criterium.id, e.minimumNiveau]));
  assert.deepEqual(minMet, minZonder);
  assert.ok(met.eisen.length > zonder.eisen.length, 'het streefniveau voegt gunningscriteria toe');
  // Streef 4 doet echt iets: 5.1.1 komt er alleen door, met de drempel op het streefniveau.
  const vestiging = met.eisen.find((e) => e.criterium.id === 'dictu-5.1.1');
  assert.deepEqual([vestiging.vorm, vestiging.drempel, vestiging.streefNiveau], ['gunningscriterium', 4, 4]);
  assert.ok(!zonder.eisen.some((e) => e.criterium.id === 'dictu-5.1.1'));
  // Een minimumeis met een hoger streefniveau: het streefniveau staat in de schaal.
  const data = met.eisen.find((e) => e.criterium.id === 'dictu-5.2.1');
  assert.equal(data.minimumNiveau, 4);
  assert.equal(zonder.eisen.find((e) => e.criterium.id === 'dictu-5.2.1').streefNiveau, null);
});

test('streefniveau gelijk aan de drempel: streefNiveau gezet en gemarkeerd in de schaal', () => {
  const e = maakSealEisen(profiel(2, 3)).eisen.find((x) => x.criterium.id === 'dictu-5.3.2');
  assert.deepEqual([e.vorm, e.drempel, e.streefNiveau], ['gunningscriterium', 3, 3]);
  assert.match(e.schaal.find((x) => x.niveau === 3).status, /\(streefniveau\)/);
});

test('ongeldig streefniveau geeft een duidelijke fout, geen stille terugval', () => {
  for (const streef of [5, 3.5, 2, -1, '4']) {
    assert.throws(() => maakSealEisen(profiel(3, streef)), /ongeldig streefniveau voor SOV-1/, String(streef));
  }
  const p = profiel(3);
  for (const d of SOV_DOELEN) delete p[d].streef;
  assert.equal(maakSealEisen(p).doelen[0].streef, 3);
  assert.doesNotThrow(() => maakSealEisen({ ...profiel(2), 'SOV-9': { niveau: 99 } }));
});

test('CSF-cellen: alleen SEAL-2 tot en met 4', () => {
  for (const [sov, cellen] of Object.entries(CSF_CELLEN)) {
    assert.ok(SOV_DOELEN.includes(sov));
    for (const s of Object.keys(cellen)) assert.ok(['2', '3', '4'].includes(s), `${sov} SEAL-${s}`);
  }
});

test('verwante clausules uit Octavians selectie per doel', () => {
  const selectie = lees('data/selectie-zaaksysteem-saas.json');
  const r = maakSealEisen(profiel(3), { selectie });
  const totaal = r.doelen.reduce((s, d) => s + d.verwanteClausules.length, 0);
  assert.ok(totaal > 0, 'geen enkele gekozen clausule noemt een SOV-doel');
  // Niet elke clausule bij elk doel: per doel alleen de clausules die dat doel noemen.
  for (const d of r.doelen) assert.ok(d.verwanteClausules.length < selectie.gekozen.length, d.sov);
  const sov8 = r.doelen.find((d) => d.sov === 'SOV-8').verwanteClausules.map((c) => c.id);
  const sov3 = r.doelen.find((d) => d.sov === 'SOV-3').verwanteClausules.map((c) => c.id);
  assert.notDeepEqual(sov8, sov3);
});

test('de twee casussen verschillen zichtbaar: BAG Purmerend (SEAL-2) en zaaksysteem (SEAL-3)', () => {
  const bag = maakSealEisen(profiel(2), { selectie: lees('data/selectie-bag-purmerend.json') });
  const zaak = maakSealEisen(profiel(3), { selectie: lees('data/selectie-zaaksysteem-saas.json') });
  assert.deepEqual(bag.telling, { eisen: 17, minimumeisen: 13, gunningscriteria: 4, nietGevraagd: 6, doelenZonderEis: [] });
  assert.deepEqual(zaak.telling, { eisen: 21, minimumeisen: 17, gunningscriteria: 4, nietGevraagd: 2, doelenZonderEis: [] });
  const ids = (r) => new Set(r.eisen.map((e) => e.criterium.id));
  const alleenZaak = [...ids(zaak)].filter((id) => !ids(bag).has(id)).sort();
  assert.deepEqual(alleenZaak, ['csf-roadmap', 'dictu-5.1.3', 'dictu-5.3.2', 'dictu-5.3.3']);
  const niveau = (r, id) => r.eisen.find((e) => e.criterium.id === id)?.niveau;
  assert.equal(niveau(bag, 'dictu-5.2.1'), 3);
  assert.equal(niveau(zaak, 'dictu-5.2.1'), 4);
});

test('gestapeld: zelfde criteriumniveau op een hoger SEAL-niveau houdt 60%', () => {
  const e = maakSealEisen(profiel(3)).eisen.find((x) => x.criterium.id === 'csf-verwijdering');
  assert.equal(e.anker.status, 'anker-gestapeld');
  assert.equal(e.zekerheid.waarde, 60);
  // 45% alleen nog bij een gunningscriterium: 5.1.2 op SEAL-3 (anker op SEAL-2 en 4, stap n+1 naar 4).
  const gunning = maakSealEisen(profiel(3)).eisen.find((x) => x.criterium.id === 'dictu-5.1.2');
  assert.equal(gunning.vorm, 'gunningscriterium');
  assert.equal(gunning.anker.status, 'anker-lager-niveau');
  assert.equal(gunning.zekerheid.waarde, 45);
});

test('stap omhoog zonder eigen anker wordt geen minimum; een minimumeis krijgt nooit 45%', () => {
  for (let n = 1; n <= 4; n++) {
    for (const e of maakSealEisen(profiel(n, 4)).eisen.filter((x) => x.vorm === 'minimumeis')) assert.equal(e.zekerheid.waarde, 60, `SEAL-${n} ${e.id}`);
  }
  const drie = maakSealEisen(profiel(3)).eisen.find((x) => x.criterium.id === 'dictu-5.2.2');
  assert.deepEqual([drie.vorm, drie.minimumNiveau, drie.anker.status], ['minimumeis', 3, 'anker-gestapeld']);
  assert.match(drie.schaal.find((x) => x.niveau === 4).status, /zonder eigen CSF-anker/);
  assert.match(drie.koppeling.keuze, /geen minimum/);
  const vier = maakSealEisen(profiel(4)).eisen;
  const min = (id) => vier.find((x) => x.criterium.id === id).minimumNiveau;
  assert.deepEqual(['dictu-5.3.4', 'dictu-5.2.3', 'dictu-5.2.2'].map(min), [4, 4, 3]);
});

test('zekerheid vergelijkt het effectieve niveau: 5.2.1 op SEAL-4 is 60% gestapeld', () => {
  const e = maakSealEisen(profiel(4)).eisen.find((x) => x.criterium.id === 'dictu-5.2.1');
  assert.deepEqual([e.minimumNiveau, e.anker.status, e.zekerheid.waarde], [4, 'anker-gestapeld', 60]);
});

test('geen lege aanhaling in eistekst of toets, ook niet als een niveau geen citaat heeft', () => {
  for (const [niveau, streef] of [[0, 0], [1, 1], [2, 2], [3, 3], [4, 4], [1, 3]]) {
    for (const e of maakSealEisen(profiel(niveau, streef)).eisen) {
      for (const tekst of [e.tekst, e.toets]) assert.ok(!tekst.includes('“”'), `SEAL-${niveau}, ${e.id}: ${tekst}`);
    }
  }
  const eal = maakSealEisen(profiel(3)).eisen.find((e) => e.id === 'seal-7-csf-eal');
  assert.equal(eal.vorm, 'gunningscriterium');
  assert.match(eal.tekst, /op minimaal EAL3, of gelijkwaardig/);
});

const PROFIELEN = [[1, 1], [2, 2], [3, 3], [4, 4], [0, 2], [1, 3], [2, 4], [3, 4], [0, 4]];

test('de toets citeert alleen letterlijke zinnen uit de tabel, nooit een hele CSF-cel', () => {
  const norm = (t) => bronnen.normaliseer(t);
  const bekend = new Set(alleCitaten().map((x) => norm(x.citaat)));
  // Een cel met meer dan één zin mag de toets nooit in haar geheel citeren.
  const cellen = new Set(Object.values(CSF_CELLEN).flatMap((c) => Object.values(c).flat()).filter((t) => /\.\s+\S/.test(t)).map(norm));
  for (const [niveau, streef] of PROFIELEN) {
    for (const e of maakSealEisen(profiel(niveau, streef)).eisen) {
      for (const [, binnen] of e.toets.matchAll(/“([^”]+)”/g)) {
        for (const stuk of binnen.split(' … ')) {
          assert.ok(bekend.has(norm(stuk)), `${e.id}: “${stuk}” is geen gecontroleerd citaat`);
          assert.ok(!cellen.has(norm(stuk)), `${e.id}: de toets citeert een hele CSF-cel: ${stuk}`);
        }
      }
    }
  }
});

test('een gunningscriterium leest nooit als verplichting', () => {
  for (const [niveau, streef] of PROFIELEN) {
    for (const e of maakSealEisen(profiel(niveau, streef)).eisen.filter((x) => x.vorm === 'gunningscriterium')) {
      // De openingszin is de voorwaarde voor punten; de tekst zegt wat er zonder bewijs gebeurt.
      assert.match(e.tekst, /^Punten in de gunning \(volgens de schaal bij deze eis\) als de inschrijver met (bewijs|certificaat)/, e.id);
      assert.match(e.tekst, /Zonder bewijs: 0 punten, geen uitsluiting\.$/, e.id);
      assert.match(e.toets, /Zonder bewijs: 0 punten, geen uitsluiting\./, e.id);
      assert.doesNotMatch(e.tekst, /wordt uitgesloten\./, e.id);
    }
  }
  const eu = maakSealEisen(profiel(0, 2)).eisen.find((e) => e.criterium.id === 'csf-eu-recht');
  assert.equal(eu.vorm, 'gunningscriterium');
  assert.match(eu.tekst, /^Punten in de gunning \(volgens de schaal bij deze eis\) als de inschrijver met bewijs aantoont dat/);
});

test('EU-recht: het recht van een lidstaat, afdwingbaar in de EU; Nederlands recht is geen SEAL-eis', () => {
  for (let n = 1; n <= 4; n++) {
    const e = maakSealEisen(profiel(n)).eisen.find((x) => x.criterium.id === 'csf-eu-recht');
    assert.match(e.tekst, /recht van een lidstaat van de Europese Unie/);
    assert.doesNotMatch(e.tekst + e.toets, /Nederlands recht|Nederlandse rechter/);
  }
  const e = maakSealEisen(profiel(2)).eisen.find((x) => x.criterium.id === 'csf-eu-recht');
  assert.match(e.koppeling.keuze, /losse contractbepaling/);
});

test('verwijdering: toezegging met methode bij inschrijving, het rapport bij exit, termijn als open plek', () => {
  const e = maakSealEisen(profiel(2)).eisen.find((x) => x.criterium.id === 'csf-verwijdering');
  assert.equal(e.moment, 'inschrijving');
  assert.match(e.vervolg, /vernietigingsrapport/);
  assert.match(e.vervolg, /2\.80/);
  assert.doesNotMatch(e.tekst, /back-ups|tussentijds/);
  assert.deepEqual(e.openPlekken.map((o) => o.grootheid), ['vernietigingstermijn']);
});

test('herkomst van auditor of team en het Common Criteria-niveau: nooit minimum', () => {
  for (let n = 1; n <= 4; n++) {
    for (const e of maakSealEisen(profiel(n, 4)).eisen) {
      const c = SEAL_CRITERIA.find((x) => x.id === e.criterium.id);
      if (c.geenKnockOut) assert.equal(e.vorm, 'gunningscriterium', e.id);
      if (e.minimumNiveau != null) assert.ok(!(c.herkomst ?? []).includes(e.minimumNiveau), `${e.id} minimum op herkomstniveau`);
      for (const k of c.herkomst ?? []) {
        const s = e.schaal.find((x) => x.niveau === k);
        // Onder het minimum één eenduidige status (review M6), anders de reden waarom het nooit minimum is.
        if (s) assert.match(s.status, /nooit minimum/, `${e.id} niveau ${k}`);
      }
    }
  }
  const vier = maakSealEisen(profiel(4)).eisen;
  const min = (id) => vier.find((x) => x.criterium.id === id).minimumNiveau;
  assert.deepEqual(['dictu-5.4.1', 'dictu-5.5.1', 'csf-logs', 'dictu-5.4.3'].map(min), [4, 3, 4, 5]);
  assert.equal(maakSealEisen(profiel(4)).eisen.find((x) => x.criterium.id === 'csf-roadmap').minimumNiveau, 3);
});

test('niveaukeuzes volgens de CSF-tekst: 5.4.3 op SEAL-2 niveau 2, 5.3.3 op SEAL-3 niveau 2, met het hogere niveau in de gunning', () => {
  const min = (n, id) => maakSealEisen(profiel(n)).eisen.find((x) => x.criterium.id === id);
  assert.deepEqual([2, 3, 4].map((n) => min(n, 'dictu-5.4.3').minimumNiveau), [2, 2, 5]);
  assert.deepEqual([3, 4].map((n) => min(n, 'dictu-5.3.3').minimumNiveau), [2, 4]);
  assert.equal(min(3, 'dictu-5.3.3').schaal.find((x) => x.niveau === 3).punten, 1);
  assert.match(min(3, 'dictu-5.3.3').bewijs.tekst, /architectuur/);
});

test('schaal: citaten, bewijs en punten bij elk niveau; Nederland-niveau geeft geen extra punten', () => {
  for (const [niveau, streef] of PROFIELEN) {
    for (const e of maakSealEisen(profiel(niveau, streef)).eisen) {
      const c = SEAL_CRITERIA.find((x) => x.id === e.criterium.id);
      for (const s of e.schaal) {
        assert.deepEqual(s.citaten, c.niveaus[s.niveau].citaten ?? [], `${e.id} niveau ${s.niveau}`);
        if (e.vorm === 'minimumeis' && s.niveau < e.minimumNiveau) {
          assert.equal(s.punten, null);
          assert.equal(s.bewijs, null);
        } else {
          assert.ok(Number.isInteger(s.punten) && s.punten >= 0, `${e.id} niveau ${s.niveau}: punten ${s.punten}`);
          assert.equal(s.bewijs.sterkteNaam, BEWIJS_STERKTE[s.bewijs.sterkte]);
        }
        if (s.niveau === e.niveau) assert.equal(s.punten, e.vorm === 'minimumeis' ? 0 : 1, e.id);
      }
    }
  }
  // 5.2.1 op SEAL-4: minimum 4, niveau 5 vraagt opslag in Nederland: geen extra punt.
  const e = maakSealEisen(profiel(4)).eisen.find((x) => x.criterium.id === 'dictu-5.2.1');
  assert.deepEqual(e.schaal.map((s) => s.punten), [null, null, null, 0, 0]);
  assert.match(e.schaal[4].status, /geen extra punten/);
  const g = maakSealEisen(profiel(4)).eisen.find((x) => x.criterium.id === 'dictu-5.1.1');
  assert.deepEqual(g.schaal.map((s) => s.punten), [0, 0, 0, 1, 1]);
});

test('per doel de weging uit het CSF en de onvolledige cellen met label', () => {
  const r = maakSealEisen(profiel(3));
  assert.deepEqual(r.doelen.map((d) => d.weging.waarde), [15, 10, 10, 15, 20, 15, 10, 5]);
  assert.equal(r.doelen.reduce((s, d) => s + d.weging.waarde, 0), 100);
  for (const d of r.doelen) {
    assert.equal(d.weging.bronId, 'eu-csf-2025');
    assert.ok(alleCitaten().some((x) => x.citaat === d.weging.citaat), d.sov);
    const verwacht = CSF_CELLEN_ONVOLLEDIG.filter((x) => x.sov === d.sov && x.seal === 3).map((x) => x.tekst);
    assert.deepEqual(d.csfCelOnvolledig.map((x) => x.tekst), verwacht, d.sov);
    for (const x of d.csfCelOnvolledig) assert.deepEqual([x.bronId, x.label], ['eu-csf-guidance', ONVOLLEDIG_LABEL]);
  }
  assert.ok(r.doelen.find((d) => d.sov === 'SOV-2').csfCelOnvolledig.length);
});

test('vage termen uit de SEAL-bronnen worden gemeld; logs krijgen bewaartermijn en maximale vertraging als open plek', () => {
  const vaag = (n, id) => maakSealEisen(profiel(n)).eisen.find((x) => x.criterium.id === id).waarschuwingen.filter((w) => w.startsWith('Vage term')).map((w) => w.match(/“(.+?)”/)[1]);
  assert.deepEqual(vaag(2, 'dictu-5.3.4'), ['grotendeels', 'hoogover', 'op termijn']);
  assert.ok(vaag(2, 'dictu-5.3.1').includes('veelvuldig'));
  assert.ok(vaag(3, 'csf-logs').includes('real time'));
  const logs = (n) => maakSealEisen(profiel(n)).eisen.find((x) => x.criterium.id === 'csf-logs').openPlekken.map((o) => o.label);
  assert.equal(logs(2).length, 1);
  assert.match(logs(2)[0], /bewaartermijn/);
  assert.equal(logs(3).length, 2);
  assert.match(logs(3)[1], /maximale vertraging/);
});

test('afgekapte citaten zijn aangevuld met de rest van de zin', () => {
  const c = (id, k) => SEAL_CRITERIA.find((x) => x.id === id).niveaus[k].citaten;
  assert.match(c('dictu-5.4.3', 2).join(' '), /continuïteit van de dienstverlening te waarborgen/);
  assert.match(c('dictu-5.4.3', 3)[1], /^software te beperken/);
  assert.match(c('dictu-5.4.3', 5)[0], /^De clouddienstverlener moet/);
  assert.match(c('dictu-5.4.1', 5)[0], /control plane zijn gegarandeerd volledig in de EU/);
  assert.match(c('dictu-5.3.4', 5)[0], /^De dienst is volledig overdraagbaar/);
  assert.match(c('dictu-5.4.2', 4)[1], /Voor hoge uitzondering/);
  assert.deepEqual(c('dictu-5.1.3', 5), []);
});

test('EU-recht: de toets toetst per niveau precies wat de eis vraagt (Belgisch recht met een forum buiten de EU)', () => {
  const eu = (n, streef = n) => maakSealEisen(profiel(n, streef)).eisen.find((x) => x.criterium.id === 'csf-eu-recht');
  // SEAL-1: Belgisch recht voldoet; het forum toetst deze eis op dit niveau niet, dus ook geen afwijzing op het forum.
  const een = eu(1);
  assert.doesNotMatch(een.tekst, /rechter|arbiter/);
  assert.doesNotMatch(een.toets.split('Voldoet niet')[1], /rechter of arbiter buiten/);
  assert.match(een.toets, /recht van een land buiten de EU/);
  // SEAL-2: Belgisch recht met een forum buiten de EU voldoet niet; eis en toets noemen allebei rechter en arbiter.
  const twee = eu(2);
  assert.match(twee.tekst, /rechter of arbiter in een lidstaat/);
  assert.match(twee.toets, /rechter of arbiter in een lidstaat/);
  assert.match(twee.toets.split('Voldoet niet')[1], /rechter of arbiter buiten de EU/);
  // Gunning (streef SEAL-1, drempel niveau 1): per niveau dezelfde voorwaarde als de eis.
  const gunning = eu(0, 1);
  assert.equal(gunning.vorm, 'gunningscriterium');
  assert.match(gunning.toets, /niveau 1 \(op de overeenkomst het recht van een lidstaat van de Europese Unie van toepassing is\): 1 punt/);
  assert.match(gunning.toets, /niveau 2 \(op de overeenkomst en de dienst .* rechter of arbiter in een lidstaat\): 2 punten/);
});

test('punten tellen gepubliceerde niveaus: keten-audit 2 → 4 is één stap; een Nederland-niveau telt niet', () => {
  const keten = maakSealEisen(profiel(2)).eisen.find((x) => x.criterium.id === 'csf-keten-audit');
  assert.deepEqual(keten.schaal.map((s) => [s.niveau, s.punten]), [[2, 0], [4, 1]]);
  // 5.5.2 is een gunningscriterium (drempel 4 op SEAL-4); niveau 5 (NL) geeft geen extra punt.
  const capaciteit = maakSealEisen(profiel(4)).eisen.find((x) => x.criterium.id === 'dictu-5.5.2');
  assert.deepEqual(capaciteit.schaal.map((s) => s.punten), [0, 0, 0, 1, 1]);
  const logs = maakSealEisen(profiel(2)).eisen.find((x) => x.criterium.id === 'csf-logs');
  assert.deepEqual(logs.schaal.map((s) => s.punten), [0, 1, 2, 3]);
});

test('open plekken bij elk scorend niveau van de schaal (5.4.3 niveau 5: termijn van continuïteit)', () => {
  for (const [n, streef] of [[2, 2], [3, 3], [3, 4]]) {
    const e = maakSealEisen(profiel(n, streef)).eisen.find((x) => x.criterium.id === 'dictu-5.4.3');
    const vijf = e.schaal.find((s) => s.niveau === 5);
    assert.deepEqual(vijf.openPlekken.map((o) => o.grootheid), ['overgangsperiode-sanctie'], `SEAL-${n}`);
    assert.deepEqual(Object.keys(vijf.openPlekken[0]).sort(), ['grootheid', 'label', 'soort', 'toelichting']);
    assert.deepEqual(e.openPlekken, [], 'eis.openPlekken blijft die van het eisniveau');
    for (const s of e.schaal.filter((x) => x.niveau !== 5)) assert.deepEqual(s.openPlekken, []);
  }
  for (const [niveau, streef] of PROFIELEN) {
    for (const e of maakSealEisen(profiel(niveau, streef)).eisen) for (const s of e.schaal) assert.ok(Array.isArray(s.openPlekken), e.id);
  }
});

test('5.1.3: de toets zegt welk resultaat volstaat, met beide routes en de exportrestricties', () => {
  const e = maakSealEisen(profiel(3)).eisen.find((x) => x.criterium.id === 'dictu-5.1.3');
  assert.match(e.tekst, /exportrestricties/);
  assert.match(e.toets, /\(a\) het concern valt niet onder zulke wetgeving, of \(b\) een gelijkwaardige juridische en technische afscherming/);
  assert.match(e.toets, /welke exportrestricties van niet-EU-landen de dienst kunnen raken .* met welke maatregelen de inschrijver de continuïteit dan borgt/);
  assert.doesNotMatch(e.toets, /stilleggen/);
  assert.match(e.bewijs.tekst, /exportrestricties/);
});

test('de toets citeert alleen zinnen van het eigen criterium, en een minimumeis citeert waar de tabel een zin heeft', () => {
  const norm = (t) => bronnen.normaliseer(t);
  const perCriterium = new Map();
  for (const x of alleCitaten()) {
    const id = x.waar.split(' ')[0];
    if (!perCriterium.has(id)) perCriterium.set(id, new Set());
    perCriterium.get(id).add(norm(x.citaat));
  }
  for (const [niveau, streef] of PROFIELEN) {
    for (const e of maakSealEisen(profiel(niveau, streef)).eisen) {
      const eigen = perCriterium.get(e.criterium.id);
      const stukken = [...e.toets.matchAll(/“([^”]+)”/g)].flatMap(([, b]) => b.split(' … '));
      for (const stuk of stukken) assert.ok(eigen.has(norm(stuk)), `${e.id} (${e.vorm}): “${stuk}” hoort niet bij dit criterium`);
      const c = SEAL_CRITERIA.find((x) => x.id === e.criterium.id);
      const n = c.niveaus[e.niveau];
      if (e.vorm === 'minimumeis' && (n.toets ?? n.citaten ?? []).length) assert.ok(stukken.length, `${e.id}: minimumeis zonder citaat in de toets`);
    }
  }
});
