// Test van de datalogica van het Proeflab (ui/prototype/lab-data.js) met de echte opname.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as L from '../ui/prototype/lab-data.js';

const hier = path.dirname(fileURLToPath(import.meta.url));
const D = JSON.parse(fs.readFileSync(path.join(hier, '../ui/prototype/bronnen-eerst-hilversum-esb.json'), 'utf8'));
const [R4, R2] = [D.runs.find((r) => r.echteSeal), D.runs.find((r) => !r.echteSeal)];

test('opname heeft twee runs: echte SEAL-4 en testvariant SEAL-2', () => {
  assert.equal(D.runs.length, 2);
  assert.equal(R4.seal, 'seal4');
  assert.equal(R2.seal, 'seal2');
  assert.equal(L.runLabel(R4), 'SEAL-4 (uit de aanbesteding)');
  assert.equal(L.runLabel(R2), 'SEAL-2 (testvariant)');
});

test('hoofdgetallen per run komen uit de opname', () => {
  for (const r of D.runs) {
    const c = L.runCijfers(r);
    assert.equal(c.eisen, r.eisen.length);
    assert.equal(c.aanroepen, r.impact.aanroepen);
    assert.equal(c.regels, r.regels.filter((x) => x.geldt).length);
    assert.equal(c.passages, new Set(r.regels.flatMap((x) => x.passageIds)).size);
    assert.equal(c.bronnen, new Set(r.regels.flatMap((x) => x.bronIds)).size);
    assert.equal(c.wetVlaggen, r.eisen.reduce((t, e) => t + e.controles.length, 0));
    assert.equal(c.citatenGeaccepteerd, r.eisen.reduce((t, e) => t + e.citaten.length, 0));
    assert.equal(c.openEisen, r.eisen.length);
  }
  assert.equal(L.runCijfers(R4).regels, 14);
  assert.equal(L.runCijfers(R4).eisen, 46);
  assert.equal(L.runCijfers(R2).eisen, 49);
});

test('WET-beperkingen worden uit de prompt gelezen', () => {
  const b = L.beperkingenVanRun(R4);
  assert.ok(b.length >= 10);
  assert.ok(b.some((x) => /merk/i.test(x)));
  assert.ok(b.some((x) => /gelijkwaardig/i.test(x)));
  assert.ok(!b.some((x) => /BRONPASSAGES|### PASSAGE/.test(x)));
});

test('profiel wordt met Nederlandse labels getoond', () => {
  const rijen = L.profielRijen(R4.profiel);
  assert.equal(rijen.find((x) => x.sleutel === 'seal').waarde, 'SEAL-4');
  assert.equal(rijen.find((x) => x.sleutel === 'persoonsgegevens').waarde, 'ja');
  assert.equal(rijen.length, Object.keys(R4.profiel).length);
});

test('citaat wordt gevonden, ook met andere regeleinden en spaties', () => {
  let gevonden = 0;
  let totaal = 0;
  for (const r of D.runs) {
    for (const e of r.eisen) {
      totaal++;
      const m = L.markeerCitaat(D.passages[e.bron.passageId].tekst, e.bron.citaat);
      if (m) {
        gevonden++;
        assert.equal(m.voor + m.treffer + m.na, D.passages[e.bron.passageId].tekst);
        assert.equal(m.treffer.replace(/\s+/g, ' ').trim(), e.bron.citaat.replace(/\s+/g, ' ').trim());
      }
    }
  }
  assert.ok(gevonden / totaal >= 0.9, `${gevonden}/${totaal} citaten gevonden`);
  const m = L.markeerCitaat('Een  korte\ntekst hier', 'korte tekst');
  assert.equal(m.treffer, 'korte\ntekst');
  assert.equal(L.markeerCitaat('abc', 'xyz'), null);
});

test('eisketting heeft alle schakels', () => {
  const k = L.eisKetting(D, R4, R4.eisen[0].id);
  assert.ok(k.regel && k.passage && k.trace && k.markering);
  assert.equal(k.controleOk, true);
  assert.equal(L.eisKetting(D, R4, 'bestaat-niet'), null);
});

test('zoeken en filteren van eisen', () => {
  assert.equal(L.filterEisen(R4).length, R4.eisen.length);
  assert.equal(L.filterEisen(R4, { regel: 'seal-sov4' }).length, R4.regels.find((r) => r.id === 'seal-sov4').eisIds.length);
  const wet = L.filterEisen(R4, { aanleiding: 'WET' });
  assert.ok(wet.length > 0 && wet.every((e) => e.aanleiding.includes('WET')));
  assert.ok(L.filterEisen(R4, { zoek: 'soevereiniteit' }).length > 0);
  assert.equal(L.filterEisen(R4, { zoek: 'zzzzqqq' }).length, 0);
});

test('dekkingstabel: 14 regels met leesbare namen', () => {
  const rijen = L.dekking(D, R4);
  assert.equal(rijen.length, 14);
  assert.equal(L.regelNaam('seal-sov4'), 'SOV-4 Operationele soevereiniteit');
  assert.equal(rijen.reduce((t, r) => t + r.eisen, 0), R4.eisen.length);
});

test('wat het model niet kreeg: niets gelekt en geen uitgesloten bron geciteerd', () => {
  const b = L.buitenModel(D);
  assert.equal(b.uitgesloten.length, 4);
  assert.equal(b.prompts, 28);
  assert.deepEqual(b.gelekt, []);
  assert.deepEqual(b.citatenUitUitgesloten, []);
  assert.equal(b.passagesUitUitgesloten, 0);
  assert.equal(b.schoon, true);
});

test('de lek-controle slaat aan als de toelichting wel in een prompt staat', () => {
  const kopie = structuredClone(D);
  kopie.runs[0].sporen[0].gebruiker += `\n${D.casus.toelichting}`;
  assert.equal(L.buitenModel(kopie).schoon, false);
  const kopie2 = structuredClone(D);
  kopie2.runs[0].eisen[0].citaten[0].bronId = D.uitgesloten[0].id;
  assert.equal(L.buitenModel(kopie2).schoon, false);
});

test('SEAL-vergelijking: soorten en knock-out', () => {
  const v = L.sealVergelijking(D);
  for (let i = 0; i < 2; i++) {
    assert.equal(Object.values(v.tellingen[i]).reduce((a, b) => a + b, 0), v.runs[i].eisen.length);
  }
  assert.equal(v.knockOut[0], R4.eisen.filter((e) => e.soort === 'knock-out eis').length);
  assert.equal(v.knockOut[1], R2.eisen.filter((e) => e.soort === 'knock-out eis').length);
  assert.equal(v.meerKnockOutBijLager, v.knockOut[1] > v.knockOut[0]);
  assert.equal(v.meerKnockOutBijLager, true);
  assert.equal(v.regels.length, 8);
  assert.ok(v.regels.every((r) => r.a.length > 0 && r.b.length > 0));
  assert.ok(v.niveaus[1].some((n) => /SEAL-2/.test(n.citaat)));
});

test('verbruik per run en per aanroep', () => {
  for (const r of D.runs) {
    const v = L.verbruik(r);
    assert.equal(v.perAanroep.length, r.aanroepen.length);
    assert.equal(v.aanroepen, r.impact.aanroepen);
    const som = v.perAanroep.reduce((t, a) => t + a.energieWh, 0);
    assert.ok(Math.abs(som - v.energieWh) < 1e-6);
  }
});

test('wat nog ontbreekt: AVG art. 28 en art. 33 worden berekend', () => {
  const o = L.ontbreekt(D);
  assert.equal(o.wet.length, 2);
  for (const w of o.wet) {
    assert.equal(w.artikel28Gemist, w.art28 === 0);
    assert.equal(w.artikel33Gemist, w.art33 === 0);
  }
  assert.ok(o.wet.every((w) => w.artikel28Gemist && w.artikel33Gemist), 'in deze opname is geen van beide geciteerd');
  assert.equal(o.forum.aanwezig, true);
});
