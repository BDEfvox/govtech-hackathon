import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { normaliseer, laadCorpus, bron, passage, zoek, vindCitaat, context, tokeniseer } from '../src/bronnen.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const lees = (p) => readFileSync(join(ROOT, p), 'utf8');
const corpus = laadCorpus(JSON.parse(lees('data/corpus.json')));
const metas = JSON.parse(lees('bronnen/bronnen.json'));
const VNG = 'vng-handreiking-cloud-2026';
const vngPve = JSON.parse(readFileSync(join(ROOT, '..', 'docs', 'overview', 'data', 'vng-cloud-pve.json'), 'utf8'));
const vngTekst = () => normaliseer(corpus.passages.filter((p) => p.bronId === VNG).map((p) => p.tekst).join('\n\n'));

test('VNG: alle 59 namen en alle 59 toelichtingen staan letterlijk in de bron', () => {
  assert.equal(vngPve.requirements.length, 59);
  const tekst = vngTekst();
  // vindCitaat weigert citaten < 25 tekens (bewust). Korte namen controleren we daarom direct op de brontekst.
  const nietInBron = vngPve.requirements.filter((r) => !tekst.includes(normaliseer(r.name)));
  assert.deepEqual(nietInBron.map((r) => r.id), [], 'namen die niet in de bron staan');
  const lang = vngPve.requirements.filter((r) => normaliseer(r.name).length >= 25);
  for (const r of lang) {
    const v = vindCitaat(corpus, r.name, { bronId: VNG });
    assert.equal(v.gevonden, true, `naam ${r.id} niet gevonden via vindCitaat: ${r.name}`);
  }
  const gemist = vngPve.requirements.filter((r) => !vindCitaat(corpus, r.explanation, { bronId: VNG }).gevonden).map((r) => r.id);
  assert.deepEqual(gemist, [], `toelichtingen niet gevonden: ${gemist}`);
});

test('VNG G16/G21: "Niet-EU" (U+2011 in de PDF, door pdftotext weggelaten) telt gelijk aan "Niet EU"', () => {
  const g16 = vngPve.requirements.find((r) => r.id === 'G16');
  const g21 = vngPve.requirements.find((r) => r.id === 'G21');
  assert.match(g16.explanation, /Niet-EU/);
  assert.equal(vindCitaat(corpus, g16.explanation, { bronId: VNG }).gevonden, true);
  assert.equal(vindCitaat(corpus, g21.explanation, { bronId: VNG }).gevonden, true);
  // Streepje = spatie, maar een ander woord blijft een verschil.
  assert.equal(vindCitaat(corpus, 'Niet-EU leveranciers alleen indien wel een alternatief beschikbaar is.', { bronId: VNG }).gevonden, false);
  // De hoofdstuktekst bij G16 is een andere, eveneens letterlijke formulering.
  const g16Hoofdstuk = vindCitaat(corpus, 'Niet Europese leveranciers worden uitsluitend ingezet indien geen volwaardig Europees alternatief beschikbaar is.', { bronId: VNG });
  assert.equal(g16Hoofdstuk.gevonden, true);
  assert.equal(g16Hoofdstuk.plaats, 'G16');
});

test('verzonnen citaat wordt niet gevonden', () => {
  const r = vindCitaat(corpus, 'Leveranciers mogen data vrij doorgeven aan elke overheid buiten Europa.', { bronId: VNG });
  assert.equal(r.gevonden, false);
  assert.match(r.reden, /niet letterlijk gevonden/);
  const alle = vindCitaat(corpus, 'Dit staat in geen enkel document dat wij bewaren, ook niet half.');
  assert.equal(alle.gevonden, false);
});

test('afwijkende aanhalingstekens, regeleinden en zachte afbreekstreepjes worden gevonden', () => {
  const basis = 'Data en dienstverlening vallen onder Europese wetgeving of gelijkwaardige bescherming.';
  assert.equal(vindCitaat(corpus, basis, { bronId: VNG }).gevonden, true);
  const varianten = [
    'Data  en\ndienstverlening vallen onder\n Europese wetgeving of gelijkwaardige bescherming.',
    'Data en dienst­verlening vallen onder Europese wetgeving of gelijk­waardige bescherming.',
    'Data en dienstver-\nlening vallen onder Europese wetgeving of gelijkwaardige bescherming.',
    'DATA EN DIENSTVERLENING VALLEN ONDER EUROPESE WETGEVING OF GELIJKWAARDIGE BESCHERMING.',
  ];
  for (const v of varianten) assert.equal(vindCitaat(corpus, v, { bronId: VNG }).gevonden, true, v);
  assert.equal(normaliseer('‘a’ “b” – c — d − e'), "'a' \"b\" c d e");
  assert.equal(normaliseer('niet-EU'), normaliseer('niet EU'));
  assert.equal(normaliseer('ﬁnanciële  verwer-\nking'), 'financiële verwerking');
  assert.equal(normaliseer('Europees-\nRechtelijk'), 'europees rechtelijk');
});

test('citaten korter dan 25 genormaliseerde tekens tellen nooit als gevonden', () => {
  const r = vindCitaat(corpus, 'Hersteltests', { bronId: VNG });
  assert.equal(r.gevonden, false);
  assert.match(r.reden, /te kort/);
  assert.equal(vindCitaat(corpus, 'Data en  dienstverlening', { bronId: VNG }).gevonden, false); // 23 tekens
  assert.equal(context(corpus, VNG, 'Hersteltests'), null);
});

test('zoek: EU jurisdictie gelijkwaardig beschermingsniveau geeft een VNG-passage met G11 in de top 3', () => {
  const hits = zoek(corpus, 'EU jurisdictie gelijkwaardig beschermingsniveau', { k: 3 });
  assert.equal(hits.length, 3);
  const g11 = hits.find((h) => h.bronId === VNG && passage(corpus, h.passageId).tekst.includes('G11'));
  assert.ok(g11, `top 3: ${JSON.stringify(hits)}`);
  assert.ok(hits[0].score >= hits[1].score && hits[1].score >= hits[2].score);
  const alleenVng = zoek(corpus, 'exit plan overstap', { k: 5, bronIds: [VNG] });
  assert.ok(alleenVng.length > 0 && alleenVng.every((h) => h.bronId === VNG));
  assert.deepEqual(zoek(corpus, 'de het een', { k: 3 }), []); // alleen stopwoorden
  assert.deepEqual(tokeniseer('De Verwerkingen én de Café-eisen, EU'), ['verwerking', 'cafe', 'eisen', 'eu']);
});

test('context: het citaat plus omringende tekst uit de bron', () => {
  const q = 'Data en dienstverlening vallen onder Europese wetgeving of gelijkwaardige bescherming.';
  const c = context(corpus, VNG, q, 200);
  assert.ok(c);
  assert.equal(c.bronId, VNG);
  assert.equal(normaliseer(c.citaat), normaliseer(q));
  assert.ok(c.voor.length > 20 && c.na.length > 20, 'voor- en natekst aanwezig');
  assert.ok(c.tekst.includes(c.citaat) && c.tekst.length > q.length + 40);
  assert.ok(c.voor.length <= 205 && c.na.length <= 205);
  assert.ok(passage(corpus, c.passageId));
  assert.equal(context(corpus, VNG, 'Dit staat zeker niet in de handreiking van de VNG.'), null);
  const v = vindCitaat(corpus, q, { bronId: VNG });
  assert.ok(v.context.includes(c.citaat));
});

test('vindCitaat: zoeken binnen één passage en over alle bronnen', () => {
  const p = passage(corpus, 'aanbestedingswet-2012#1');
  assert.ok(p);
  const zin = p.tekst.split('\n').find((r) => r.length > 60);
  const inPassage = vindCitaat(corpus, zin, { passageId: p.id });
  assert.equal(inPassage.gevonden, true);
  assert.equal(inPassage.passageId, p.id);
  const overal = vindCitaat(corpus, zin);
  assert.equal(overal.gevonden, true);
  const verkeerd = vindCitaat(corpus, zin, { passageId: 'gibit-2025#1' });
  assert.equal(verkeerd.gevonden, false);
  assert.equal(vindCitaat(corpus, zin, { bronId: 'bestaat-niet' }).gevonden, false);
});

test('Aanbestedingswet: de vereiste artikelen staan erin met artikel-plaats', () => {
  const plaatsen = corpus.passages.filter((p) => p.bronId === 'aanbestedingswet-2012').map((p) => p.plaats);
  for (const art of ['1.10', '2.75', '2.76', '2.78a', '2.78b', '2.86', '2.87', '2.90', '2.163a', '2.163b', '2.163c', '2.163d', '2.163e', '2.163f', '2.163g']) {
    assert.ok(plaatsen.some((pl) => pl === `art. ${art}` || pl.startsWith(`art. ${art} `) || pl.startsWith(`art. ${art}–`)), `art. ${art} ontbreekt`);
  }
  const a276 = corpus.passages.find((p) => p.bronId === 'aanbestedingswet-2012' && p.plaats.startsWith('art. 2.76'));
  assert.match(a276.tekst, /technische specificaties/i);
});

test('elke bron in bronnen.json heeft een tekstbestand, metadata en passages in het corpus', () => {
  assert.ok(metas.length >= 12, `slechts ${metas.length} bronnen`);
  const velden = ['id', 'titel', 'uitgever', 'versie', 'datum', 'url', 'opgehaald', 'sha256', 'soort', 'taal', 'licentie', 'tekens'];
  for (const m of metas) {
    for (const v of velden) assert.ok(v in m, `${m.id}: veld ${v} ontbreekt`);
    assert.match(m.sha256, /^[0-9a-f]{64}$/, m.id);
    assert.ok(['wet', 'beleid', 'norm', 'voorwaarden', 'handreiking', 'aanbesteding'].includes(m.soort), `${m.id}: soort ${m.soort}`);
    const pad = `bronnen/teksten/${m.id}.txt`;
    assert.ok(existsSync(join(ROOT, pad)), `${pad} ontbreekt`);
    const tekst = lees(pad).trimEnd();
    assert.ok(tekst.length >= 1000, `${m.id}: slechts ${tekst.length} tekens`);
    assert.equal(tekst.length, m.tekens, `${m.id}: tekens komt niet overeen met het tekstbestand`);
    const ps = corpus.passages.filter((p) => p.bronId === m.id);
    assert.ok(ps.length > 0, `${m.id}: geen passages`);
    assert.equal(ps.map((p) => p.tekst).join('\n\n'), tekst, `${m.id}: passages zijn niet gelijk aan het tekstbestand`);
    assert.deepEqual(bron(corpus, m.id), corpus.bronnen.find((b) => b.id === m.id));
    ps.forEach((p, i) => assert.equal(p.id, `${m.id}#${i + 1}`));
  }
  assert.equal(bron(corpus, 'bestaat-niet'), null);
  assert.equal(passage(corpus, 'bestaat-niet#1'), null);
});

test('corpus.json: vormt een geldig corpus en blijft binnen het budget', () => {
  const ruw = readFileSync(join(ROOT, 'data', 'corpus.json'));
  assert.ok(ruw.length < 8 * 1024 * 1024, `corpus.json is ${ruw.length} bytes`);
  const json = JSON.parse(ruw);
  assert.ok(json.index.N > 0 && json.index.dl.length === json.passages.length);
  assert.throws(() => laadCorpus({}), /Ongeldig corpus/);
  const lengtes = corpus.passages.map((p) => p.tekst.length);
  assert.ok(Math.max(...lengtes) <= 1200, 'passage langer dan 1200 tekens');
});

test('VNG: alle 59 eisen uit de bijlage PvE hebben een passage met plaats "Bijlage PvE, <id>"', () => {
  const ids = new Set(corpus.passages.filter((p) => p.bronId === VNG).map((p) => /^Bijlage PvE, ([GSP]\d\d)$/.exec(p.plaats)?.[1]).filter(Boolean));
  assert.equal(ids.size, 59, [...ids].join(' '));
  assert.ok(ids.has('G01') && ids.has('S10') && ids.has('P11'));
  // na de laatste eis begint de EMVI-bijlage: die tabel hoort niet meer bij een eis
  const laatste = corpus.passages.filter((p) => p.bronId === VNG).at(-1);
  assert.doesNotMatch(laatste.plaats, /^Bijlage PvE/);
});

test('artikelbronnen: elke passage met een regel "Artikel N …" heeft artikel N (of later) in de plaats', () => {
  const artikelBronnen = ['arvodi-2025', 'gibit-2025'];
  let gecontroleerd = 0;
  for (const p of corpus.passages.filter((x) => artikelBronnen.includes(x.bronId))) {
    const nummers = [...p.tekst.matchAll(/^Artikel\s+(\d+)\b\.?(?:\s+[A-Z][^.\n]{0,140})?$/gm)].map((m) => Number(m[1]));
    if (!nummers.length) continue;
    const plaatsNr = Number(/^art\. (\d+)/.exec(p.plaats)?.[1]);
    assert.ok(plaatsNr >= Math.min(...nummers), `${p.id} bevat "Artikel ${nummers}" maar heeft plaats "${p.plaats}"`);
    assert.ok(plaatsNr >= Math.max(...nummers) || p.plaats.includes('–'), `${p.id} bevat "Artikel ${nummers}" maar heeft plaats "${p.plaats}"`);
    gecontroleerd++;
  }
  assert.ok(gecontroleerd >= 60, `slechts ${gecontroleerd} passages met een artikelkop`);
});

test('ARVODI: artikelen 10 t/m 28 hebben een eigen plaats en de definitie "Bijlage:" reset niets', () => {
  const plaatsen = new Set(corpus.passages.filter((p) => p.bronId === 'arvodi-2025').map((p) => /^art\. (\d+)/.exec(p.plaats)?.[1]).filter(Boolean));
  for (const n of ['10', '12', '20', '21', '23', '28', '32']) assert.ok(plaatsen.has(n), `art. ${n} ontbreekt als plaats`);
  const a12 = corpus.passages.find((p) => p.bronId === 'arvodi-2025' && /^Artikel 12 Verwerking gegevens/m.test(p.tekst));
  assert.match(a12.plaats, /^art\. 12/);
  const gibit = (n) => corpus.passages.filter((p) => p.bronId === 'gibit-2025' && new RegExp(`^Artikel ${n}\\b`, 'm').test(p.tekst));
  for (const n of [34, 40]) { assert.ok(gibit(n).length); for (const p of gibit(n)) assert.match(p.plaats, new RegExp(`^art\\. ${n}\\b`), p.id); }
  // artikel 1 bevat de definitie "Bijlage: …" en blijft artikel 1 tot en met de definities
  const bijlageDef = corpus.passages.find((p) => p.bronId === 'arvodi-2025' && /^Bijlage:/m.test(p.tekst));
  if (bijlageDef) assert.match(bijlageDef.plaats, /^art\. 1\b/);
});

test('ARBIT-2022: de metadata zegt eerlijk dat alleen het besluit is opgeslagen', () => {
  const b = bron(corpus, 'arbit-2022');
  assert.match(b.titel, /alleen het besluit/);
  assert.match(b.titel, /voorwaarden zelf staan niet in de bronnen/);
  assert.ok(b.tekens < 3000, `arbit-2022 heeft ${b.tekens} tekens: lijkt de volledige voorwaarden te bevatten, pas de metadata aan`);
});
