import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { bouwBoom } from '../src/boom.js';
import { beoordeel } from '../src/beoordeling.js';

const analyse = JSON.parse(readFileSync(new URL('./fixtures/analyse-voorbeeld.json', import.meta.url), 'utf8'));

const loop = (k, f, pad = []) => { f(k, pad); for (const c of k.kinderen) loop(c, f, [...pad, k]); };
const alle = (k) => { const r = []; loop(k, (x) => r.push(x)); return r; };
const kind = (k, id) => k.kinderen.find((c) => c.id === id);

test('wortel en eerste niveau', () => {
  const boom = bouwBoom(analyse);
  assert.equal(boom.label, 'Aanvraag: Enterprise Service Bus, SEAL-4');
  assert.equal(boom.soort, 'aanvraag');
  assert.equal(boom.wie, 'Inkoper');
  assert.deepEqual(boom.kinderen.map((k) => k.id), ['invoer', 'wet', 'bronnen', 'kandidaten', 'extra', 'verwerking', 'uitkomst']);
  const seal = kind(kind(boom, 'invoer'), 'invoer:seal');
  assert.equal(seal.wie, 'Inkoper');
  assert.match(seal.detail, /Eigen risicoafweging/);
  assert.match(seal.detail, /niet door het systeem bepaald/);
  assert.equal(kind(boom, 'wet').kinderen.length, 3);
  assert.ok(kind(boom, 'wet').kinderen.every((k) => k.wie === 'Regel'));
});

test('Kandidaten bevat elke suggestie en elke weggelaten kandidaat precies één keer', () => {
  const boom = bouwBoom(analyse);
  const kand = kind(boom, 'kandidaten');
  const refs = alle(kand).filter((k) => k.soort === 'kandidaat').map((k) => k.ref);
  const verwacht = [
    ...analyse.suggesties.filter((s) => s.stroom !== 'ai').map((s) => s.id),
    ...analyse.weggelaten.map((w) => w.kandidaatId),
  ].sort();
  assert.deepEqual([...refs].sort(), verwacht);
  assert.equal(new Set(refs).size, refs.length);
  assert.deepEqual(kand.kinderen.map((k) => k.id), ['kandidaten:sjabloon', 'kandidaten:vng-cloud']);
  const weg = alle(kand).find((k) => k.ref === 'vng:G33');
  assert.equal(weg.status, 'weggelaten');
  assert.match(weg.detail, /PaaS\/IaaS/);
});

test('elke ref in de boom verwijst naar een suggestie of weggelaten kandidaat', () => {
  const ids = new Set([...analyse.suggesties.map((s) => s.id), ...analyse.weggelaten.map((w) => w.kandidaatId)]);
  const refs = alle(bouwBoom(analyse)).filter((k) => k.ref).map((k) => k.ref);
  assert.ok(refs.length > 10);
  for (const r of refs) assert.ok(ids.has(r), `ref ${r} onbekend`);
});

test('ids uniek en stabiel over twee builds', () => {
  const a = alle(bouwBoom(analyse)).map((k) => k.id);
  const b = alle(bouwBoom(structuredClone(analyse))).map((k) => k.id);
  assert.equal(new Set(a).size, a.length);
  assert.deepEqual(a, b);
});

test('kandidaatstappen komen uit het log, in volgorde, met wie', () => {
  const boom = bouwBoom(analyse);
  const g19 = alle(boom).find((k) => k.id === 'kandidaat:vng:G19');
  assert.deepEqual(g19.kinderen.map((k) => k.wie), ['Regel', 'Chat-LLM', 'Metis', 'Ambtenaar']);
  assert.equal(g19.status, 'incorrect');
  const aantalLog = analyse.log.filter((s) => s.kandidaatId === 'vng:G19').length;
  assert.equal(g19.kinderen.length, aantalLog);
});

test('"niet gedraaid" staat als stapknoop, ook zonder kandidaat', () => {
  const boom = bouwBoom(analyse);
  const stappen = alle(boom).filter((k) => k.soort === 'stap' && k.label.startsWith('niet gedraaid: '));
  assert.ok(stappen.some((k) => /tijdslimiet/.test(k.label)));
  assert.ok(stappen.some((k) => /time-out/.test(k.label)));
  const sla = alle(boom).find((k) => k.id === 'kandidaat:sjabloon:sla-beschikbaarheid');
  assert.equal(sla.kinderen.filter((k) => k.label.startsWith('niet gedraaid')).length, 2);
});

test('als AI niet beschikbaar is en het log zwijgt, komt de reden uit analyse.ai', () => {
  const a = structuredClone(analyse);
  a.log = a.log.filter((s) => !/niet gedraaid/.test(s.uitkomst));
  a.ai = { beschikbaar: false, reden: 'Geen GREENPT_API_KEY ingesteld; AI-stappen niet gedraaid.' };
  const stap = alle(bouwBoom(a)).find((k) => k.id === 'verwerking:ai');
  assert.match(stap.label, /^niet gedraaid: Geen GREENPT_API_KEY/);
});

test('Extra gevonden door AI: voorstel en verworpen citaat', () => {
  const extra = kind(bouwBoom(analyse), 'extra');
  assert.equal(extra.label, 'Extra gevonden door AI (1)');
  assert.equal(extra.wie, 'Chat-LLM');
  assert.equal(extra.kinderen[0].ref, 'ai:3fa9c1');
  const verw = kind(extra, 'extra:verworpen');
  assert.equal(verw.label, 'Verworpen: citaat niet letterlijk gevonden (1)');
  assert.match(verw.kinderen[0].detail, /Nederlandse auditor/);
});

test('Uitkomst: groepen per soort, weggelaten met reden en beoordelingstellingen', () => {
  const uitkomst = kind(bouwBoom(analyse), 'uitkomst');
  const ko = kind(uitkomst, 'uitkomst:knock-out eis');
  assert.equal(ko.label, 'Knock-out eisen (3)');
  assert.ok(kind(uitkomst, 'uitkomst:contractbepaling'));
  const weg = kind(uitkomst, 'uitkomst:weggelaten');
  assert.equal(weg.label, 'Weggelaten met reden (3)');
  assert.ok(weg.kinderen.every((k) => k.detail));
  const b = kind(uitkomst, 'uitkomst:beoordeling');
  assert.equal(b.label, 'Beoordeling: 5 open, 2 correct, 1 incorrect, 1 aangepast');
});

test('bronnen: afgeleid uit de bronobjecten, verrijkt met bronnenMeta', () => {
  const zonder = kind(bouwBoom(analyse), 'bronnen');
  const ids = zonder.kinderen.map((k) => k.id);
  assert.ok(ids.includes('bron:vng-handreiking-cloud-2026'));
  assert.ok(ids.includes('bron:aanbestedingswet-2012'));
  const met = kind(bouwBoom(analyse, { bronnenMeta: [{ id: 'avg', titel: 'AVG (verordening 2016/679)', versie: 'consolidatie 2026', sha256: 'abc123' }] }), 'bronnen');
  const avg = kind(met, 'bron:avg');
  assert.match(avg.label, /^AVG \(verordening 2016\/679\)/);
  assert.match(avg.detail, /abc123/);
});

test('de boom volgt een beoordeling: status en tellingen veranderen, ids blijven', () => {
  const na = beoordeel(analyse, 'vng:G11', { oordeel: 'correct', door: 'Test' }, () => new Date('2026-12-09T17:00:00Z'));
  const voor = alle(bouwBoom(analyse)).map((k) => k.id);
  const boom = bouwBoom(na);
  const g11 = alle(boom).find((k) => k.id === 'kandidaat:vng:G11');
  assert.equal(g11.status, 'correct');
  assert.equal(g11.kinderen.at(-1).wie, 'Ambtenaar');
  for (const id of voor) assert.ok(alle(boom).some((k) => k.id === id), id);
});

const stapKnopen = (b) => alle(b).filter((k) => /(^|:)stap:\d+$/.test(k.id) || /^extra:verworpen:\d+$/.test(k.id));

test('elke logstap staat precies één keer in de boom', () => {
  const ids = stapKnopen(bouwBoom(analyse)).map((k) => k.id);
  assert.equal(ids.length, analyse.log.length);
  assert.equal(new Set(ids).size, ids.length);
});

test('stap van een onbekende kandidaat komt in de groep "Stappen zonder geplaatste kandidaat"', () => {
  const a = structuredClone(analyse);
  a.log.push({ nr: 33, tijd: '2026-12-09T16:10:00.000Z', wie: 'Regel', actie: 'selectie', kandidaatId: 'vng:G99', uitkomst: 'Onbekende kandidaat' });
  a.log.push({ nr: 34, tijd: '2026-12-09T16:10:01.000Z', wie: 'Regel', actie: 'selectie', kandidaatId: 'vng:G98', uitkomst: 'Ook onbekend' });
  const boom = bouwBoom(a);
  const groep = kind(boom, 'zonder-kandidaat');
  assert.equal(groep.label, 'Stappen zonder geplaatste kandidaat (2)');
  assert.equal(groep.kinderen.length, 2);
  assert.match(groep.kinderen[0].detail, /vng:G99/);
  assert.equal(stapKnopen(boom).length, a.log.length);
  assert.equal(new Set(alle(boom).map((k) => k.id)).size, alle(boom).length);
  assert.equal(kind(bouwBoom(analyse), 'zonder-kandidaat'), undefined);
});

test('verworpen AI-voorstel = actie extra-verworpen, ook met een kandidaatId; één keer in de boom', () => {
  const a = structuredClone(analyse);
  a.log.push({ nr: 33, tijd: 'x', wie: 'Chat-LLM', actie: 'extra-verworpen', kandidaatId: 'ai:zzz', titel: 'Tweede verworpen', citaat: 'niets', uitkomst: 'Verworpen: citaat niet letterlijk gevonden' });
  // een stap met actie "extra" en uitkomst "verworpen" is geen verworpen voorstel meer
  a.log.push({ nr: 34, tijd: 'x', wie: 'Chat-LLM', actie: 'extra', kandidaatId: null, uitkomst: 'verworpen: iets' });
  const boom = bouwBoom(a);
  assert.equal(kind(kind(boom, 'extra'), 'extra:verworpen').kinderen.length, 2);
  assert.equal(kind(boom, 'zonder-kandidaat'), undefined);
  assert.equal(stapKnopen(boom).length, a.log.length);
});

test('weggelaten dubbel in de analyse: één knoop in Kandidaten en in Uitkomst, ids uniek', () => {
  const a = structuredClone(analyse);
  a.weggelaten.push({ ...a.weggelaten[0] });
  const boom = bouwBoom(a);
  const refs = alle(kind(boom, 'kandidaten')).filter((k) => k.soort === 'kandidaat' && k.ref === 'vng:G33');
  assert.equal(refs.length, 1);
  const weg = kind(kind(boom, 'uitkomst'), 'uitkomst:weggelaten');
  assert.equal(weg.label, 'Weggelaten met reden (3)');
  assert.equal(weg.kinderen.length, 3);
  const ids = alle(boom).map((k) => k.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(kind(boom, 'kandidaten').label, 'Kandidaten (' + (analyse.suggesties.filter((s) => s.stroom !== 'ai').length + 3) + ')');
});

test('ai.beschikbaar false: algemene melding blijft, andere niet-gedraaid-stappen blijven staan', () => {
  const a = structuredClone(analyse);
  a.ai = { beschikbaar: false, reden: 'Geen sleutel.' };
  // alleen stappen mét kandidaat zijn niet-gedraaid: de globale melding moet er dan wel bij komen
  a.log = a.log.filter((s) => !(s.kandidaatId == null && /^niet gedraaid/.test(s.uitkomst)));
  const boom = bouwBoom(a);
  assert.match(alle(boom).find((k) => k.id === 'verwerking:ai').label, /^niet gedraaid: Geen sleutel/);
  const sla = alle(boom).find((k) => k.id === 'kandidaat:sjabloon:sla-beschikbaarheid');
  assert.equal(sla.kinderen.filter((k) => k.label.startsWith('niet gedraaid')).length, 2);
  // met een globale niet-gedraaid-stap in het log is de algemene melding overbodig
  const b = structuredClone(a);
  b.log.push({ nr: 40, tijd: 'x', wie: 'Metis', actie: 'signalen', kandidaatId: null, uitkomst: 'niet-gedraaid: geen sleutel' });
  assert.equal(alle(bouwBoom(b)).find((k) => k.id === 'verwerking:ai'), undefined);
});

test('niet-gedraaid wordt alleen aan het begin van de uitkomst herkend', () => {
  const a = structuredClone(analyse);
  a.log.push({ nr: 41, tijd: 'x', wie: 'Regel', actie: 'selectie', kandidaatId: null, uitkomst: 'Controle is niet gedraaid geweest maar later wel gelukt' });
  a.log.push({ nr: 42, tijd: 'x', wie: 'Regel', actie: 'selectie', kandidaatId: null, uitkomst: 'niet-gedraaid: reden X' });
  const stappen = alle(bouwBoom(a)).filter((k) => /^verwerking:stap:(41|42)$/.test(k.id));
  assert.equal(stappen.find((k) => k.id.endsWith(':41')).label.startsWith('selectie: '), true);
  assert.equal(stappen.find((k) => k.id.endsWith(':42')).label, 'niet gedraaid: reden X');
});

test('onbekende impact wordt "onbekend", nooit 0', () => {
  const a = structuredClone(analyse);
  a.log.push({ nr: 43, tijd: 'x', wie: 'Chat-LLM', actie: 'signalen', kandidaatId: null, uitkomst: 'klaar', impact: {} });
  a.log.push({ nr: 44, tijd: 'x', wie: 'Chat-LLM', actie: 'signalen', kandidaatId: null, uitkomst: 'klaar', impact: { energieWh: 0.1 } });
  const boom = bouwBoom(a);
  const k43 = alle(boom).find((k) => k.id === 'verwerking:stap:43');
  assert.match(k43.detail, /Impact: onbekend Wh, onbekend g CO2/);
  assert.match(alle(boom).find((k) => k.id === 'verwerking:stap:44').detail, /Impact: 0\.1 Wh, onbekend g CO2/);
  assert.ok(!/Impact: 0 Wh/.test(k43.detail));
});
