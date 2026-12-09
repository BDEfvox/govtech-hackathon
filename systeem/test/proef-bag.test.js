// Opname 4: de live-run op de tweede casus, BAG Purmerend (9 dec 2026, deepseek-v4.1-flash-1017 plus Metis).
// Zet de cijfers vast die de pagina en de docs noemen, en controleert dat de opname bij de casus en de selectie past.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as P from '../ui/proef/proef-data.js';
import { LABEL_TOETS_VOORBEELD } from '../src/toets-b.js';

const SYSTEEM = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const lees = (rel) => JSON.parse(fs.readFileSync(path.join(SYSTEEM, rel), 'utf8'));
const OPNAME = lees('ui/proef/meetbaar-bag-purmerend.json');
const M = OPNAME.meetbaar;
const SELECTIE = lees('data/selectie-bag-purmerend.json');
const ZAAK = lees('ui/proef/meetbaar-zaaksysteem-saas.json').meetbaar;
const voorstel = (g) => M.voorstellen.find((v) => v.grootheid === g);

test('BAG-opname: echte run op de casus bag-purmerend, geldig voor de pagina', () => {
  assert.equal(P.controleerOpname(OPNAME), OPNAME);
  assert.equal(OPNAME.casusId, 'bag-purmerend');
  assert.equal(OPNAME.mock, false);
  assert.equal(M.casus.niveau, 2);
  assert.equal(M.ai.model, 'deepseek-v4.1-flash-1017');
  assert.equal(M.ai.aanroepen, 13);
  assert.equal(M.ai.fouten, 0);
});

// De opname is een echte live-run op de bibliotheek van 119 eisen en is niet opnieuw opgenomen na de overstap naar 141
// (daar is een live taalmodel en Metis voor nodig). Daarom hoort ze bij de vastgezette casus van 119 eisen, niet bij
// data/selectie-bag-purmerend.json (nu 141 eisen: 66 gekozen, 75 afgevallen).
test('BAG-opname: de selectie is die van de vastgezette casus van 119 eisen (46 gekozen, 73 afgevallen)', () => {
  const md = fs.readFileSync(path.join(SYSTEEM, 'casussen/bag-purmerend-119-eisen.md'), 'utf8');
  const tabel = md.split('## Gekozen eisen')[1].split('## Afvallers')[0];
  const ids = [...tabel.matchAll(/^\| ([a-z][a-z0-9-]*) \|/gm)].map((m) => m[1]);
  assert.deepEqual(M.clausules.map((c) => c.id), ids);
  assert.equal(M.clausules.length, 46);
  assert.equal(M.selectie.afvallers.length, 73);
  assert.equal(SELECTIE.bibliotheek.aantal, 141, 'data/ is al op 141 eisen; de opname nog niet');
});

test('BAG-opname: de eisenset verschilt van het zaaksysteem waar de scope verschilt', () => {
  const bag = new Set(M.clausules.map((c) => c.id));
  const zaak = new Set(ZAAK.clausules.map((c) => c.id));
  const alleenBag = [...bag].filter((id) => !zaak.has(id)).sort();
  const alleenZaak = [...zaak].filter((id) => !bag.has(id)).sort();
  assert.deepEqual(alleenBag, ['accountant-controle', 'exitplan-1', 'ict-ai-geen-training', 'ict-leverancier-supply', 'ict-soc-meldplicht', 'ict-subverwerkers', 'jurisdictie-2', 'versleuteling-2']);
  assert.deepEqual(alleenZaak, ['europese-jurisdictie-uitsluiting', 'ict-escrow', 'jurisdictie-3', 'marktconsultatie', 'personeel', 'versleuteling-3', 'woo-publicatie', 'zeggenschap']);
  // elk verschil heeft in de andere casus een afvaller met regel en reden
  for (const id of alleenBag) assert.ok(ZAAK.selectie.afvallers.some((a) => a.id === id && a.regel && a.reden), id);
  for (const id of alleenZaak) assert.ok(M.selectie.afvallers.some((a) => a.id === id && a.regel && a.reden), id);
});

test('BAG-opname: de toetsantwoorden B3 en B7 zijn voorbeelden van het team en leveren hersteltijd en herstelpunt', () => {
  assert.deepEqual(M.toetsantwoorden.map((a) => [a.vraag, a.antwoord, a.waarde]), [['B3', '16-werkuren', '16 werkuren'], ['B7', '8-tot-24-uur', '24 uur']]);
  assert.ok(M.toetsantwoorden.every((a) => /^voorbeeldantwoord van het team, niet van de gemeente Purmerend$/.test(a.herkomst)));
  for (const g of ['hersteltijd', 'herstelpunt']) {
    const v = voorstel(g);
    assert.equal(v.status, 'voorgesteld', g);
    assert.equal(v.waarde, '24 uur', g);
    assert.equal(v.bron.bronId, 'toets:B7', g);
    assert.equal(v.bron.soort, 'inkoper', g);
    assert.equal(v.zekerheid, 80, g);
    assert.equal(v.label, LABEL_TOETS_VOORBEELD, g);
  }
  // B3 valt bij hersteltijd af volgens de vaste voorkeur; GIBIT blijft het alternatief
  assert.ok(voorstel('hersteltijd').afgewezenKandidaten.some((a) => a.passageId === 'toets:B3#16-werkuren'));
  assert.equal(voorstel('hersteltijd').alternatieven[0].bron.bronId, 'gibit-2025');
});

test('BAG-opname: grootheden en Metis per waarde', () => {
  assert.equal(M.voorstellen.length, 13);
  const tel = (s) => M.voorstellen.filter((v) => v.status === s).length;
  assert.equal(tel('voorgesteld'), 10);
  assert.equal(tel('geen-waarde'), 3);
  assert.equal(M.metis.aanroepen, 15);
  assert.equal(M.metis.fouten, 0);
  assert.equal(M.metis.gevlagd, 2);
  const gevlagd = M.voorstellen.filter((v) => v.signalen?.vlaggen?.length).map((v) => v.grootheid).sort();
  assert.deepEqual(gevlagd, ['overgangsperiode-sanctie', 'storingsdienst']);
});

test('BAG-opname: Metis per clausule (46, 18 gevlagd) en per afvaller (30, 11 mogelijk gemist, 43 overgeslagen)', () => {
  const mc = M.metisClausules;
  assert.equal(mc.aanroepen, 46);
  assert.equal(mc.fouten, 0);
  assert.equal(mc.gevlagd, 18);
  assert.deepEqual(mc.perVlag, { 'niet-toetsbaar': 3, maas: 13, uitsluiting: 1, 'mogelijk-niet-relevant': 2 });
  const ma = M.metisAfvallers;
  assert.equal(ma.aanroepen, 30);
  assert.equal(ma.fouten, 0);
  assert.equal(ma.gevlagd, 11);
  assert.equal(ma.overgeslagen, 43);
  const gemist = M.selectie.afvallers.filter((a) => a.signalen?.vlaggen?.some((v) => v.code === 'mogelijk-gemist')).map((a) => a.id);
  assert.equal(gemist.length, 11);
  assert.ok(gemist.includes('ict-datakwaliteit-terugmelden'), 'terugmelden bij een basisregistratie');
});

test('BAG-opname: geen sleutel en geen SVB- of ATLAS-velden', () => {
  const s = fs.readFileSync(path.join(SYSTEEM, 'ui/proef/meetbaar-bag-purmerend.json'), 'utf8');
  assert.doesNotMatch(s, /Bearer |GREENPT_API_KEY/);
  assert.doesNotMatch(s, /"svb|atlas/i);
});
