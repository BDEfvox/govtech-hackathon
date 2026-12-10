// Test van de datalogica van het Proeflab (ui/prototype/lab-data.js) met de echte opname.
import { test } from 'node:test';
import { equal, ok } from 'node:assert/strict';
import * as L from '../ui/prototype/lab-data.js';
import { lees, velden } from './hulp.js';

const D = lees('ui/prototype/bronnen-eerst-hilversum-esb.json');
const [R4, R2] = [D.runs.find((r) => r.echteSeal), D.runs.find((r) => !r.echteSeal)];

test('opname heeft twee runs: echte SEAL-4 en testvariant SEAL-2', () => {
  equal(D.runs.length, 2);
  equal(R4.seal, 'seal4');
  equal(R2.seal, 'seal2');
  equal(L.runLabel(R4), 'SEAL-4 (uit de aanbesteding)');
  equal(L.runLabel(R2), 'SEAL-2 (testvariant)');
});

test('hoofdgetallen per run komen uit de opname', () => {
  for (const r of D.runs) {
    const c = L.runCijfers(r);
    velden(c, { eisen: r.eisen.length, aanroepen: r.impact.aanroepen });
    equal(c.regels, r.regels.filter((x) => x.geldt).length);
    equal(c.passages, new Set(r.regels.flatMap((x) => x.passageIds)).size);
    equal(c.bronnen, new Set(r.regels.flatMap((x) => x.bronIds)).size);
    equal(c.wetVlaggen, r.eisen.reduce((t, e) => t + e.controles.length, 0));
    equal(c.citatenGeaccepteerd, r.eisen.reduce((t, e) => t + e.citaten.length, 0));
    equal(c.openEisen, r.eisen.length);
  }
  equal(L.runCijfers(R4).regels, 14);
  equal(L.runCijfers(R4).eisen, 46);
  equal(L.runCijfers(R2).eisen, 49);
});

test('WET-beperkingen worden uit de prompt gelezen', () => {
  const b = L.beperkingenVanRun(R4);
  ok(b.length >= 10);
  ok(b.some((x) => /merk/i.test(x)));
  ok(b.some((x) => /gelijkwaardig/i.test(x)));
  ok(!b.some((x) => /BRONPASSAGES|### PASSAGE/.test(x)));
});

test('profiel wordt met Nederlandse labels getoond', () => {
  const rijen = L.profielRijen(R4.profiel);
  equal(rijen.find((x) => x.sleutel === 'seal').waarde, 'SEAL-4');
  equal(rijen.find((x) => x.sleutel === 'persoonsgegevens').waarde, 'ja');
  equal(rijen.length, Object.keys(R4.profiel).length);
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
        equal(m.voor + m.treffer + m.na, D.passages[e.bron.passageId].tekst);
        equal(m.treffer.replace(/\s+/g, ' ').trim(), e.bron.citaat.replace(/\s+/g, ' ').trim());
      }
    }
  }
  ok(gevonden / totaal >= 0.9, `${gevonden}/${totaal} citaten gevonden`);
  const m = L.markeerCitaat('Een  korte\ntekst hier', 'korte tekst');
  equal(m.treffer, 'korte\ntekst');
  equal(L.markeerCitaat('abc', 'xyz'), null);
});

test('eisketting heeft alle schakels', () => {
  const k = L.eisKetting(D, R4, R4.eisen[0].id);
  ok(k.regel && k.passage && k.trace && k.markering);
  equal(k.controleOk, true);
  equal(L.eisKetting(D, R4, 'bestaat-niet'), null);
});

test('zoeken en filteren van eisen', () => {
  equal(L.filterEisen(R4).length, R4.eisen.length);
  equal(L.filterEisen(R4, { regel: 'seal-sov4' }).length, R4.regels.find((r) => r.id === 'seal-sov4').eisIds.length);
  const wet = L.filterEisen(R4, { aanleiding: 'WET' });
  ok(wet.length > 0 && wet.every((e) => e.aanleiding.includes('WET')));
  ok(L.filterEisen(R4, { zoek: 'soevereiniteit' }).length > 0);
  equal(L.filterEisen(R4, { zoek: 'zzzzqqq' }).length, 0);
});

test('dekkingstabel: 14 regels met leesbare namen', () => {
  const rijen = L.dekking(D, R4);
  equal(rijen.length, 14);
  equal(L.regelNaam('seal-sov4'), 'SOV-4 Operationele soevereiniteit');
  equal(rijen.reduce((t, r) => t + r.eisen, 0), R4.eisen.length);
});

test('wat het model niet kreeg: niets gelekt en geen uitgesloten bron geciteerd', () => {
  const b = L.buitenModel(D);
  velden(b, {
    'uitgesloten.length': 4, prompts: 28, gelekt: [], citatenUitUitgesloten: [], passagesUitUitgesloten: 0, schoon: true,
  });
});

test('de lek-controle slaat aan als de toelichting wel in een prompt staat', () => {
  const kopie = structuredClone(D);
  kopie.runs[0].sporen[0].gebruiker += `\n${D.casus.toelichting}`;
  equal(L.buitenModel(kopie).schoon, false);
  const kopie2 = structuredClone(D);
  kopie2.runs[0].eisen[0].citaten[0].bronId = D.uitgesloten[0].id;
  equal(L.buitenModel(kopie2).schoon, false);
});

test('SEAL-vergelijking: soorten en knock-out', () => {
  const v = L.sealVergelijking(D);
  for (let i = 0; i < 2; i++) {
    equal(Object.values(v.tellingen[i]).reduce((a, b) => a + b, 0), v.runs[i].eisen.length);
  }
  equal(v.knockOut[0], R4.eisen.filter((e) => e.soort === 'knock-out eis').length);
  equal(v.knockOut[1], R2.eisen.filter((e) => e.soort === 'knock-out eis').length);
  equal(v.meerKnockOutBijLager, v.knockOut[1] > v.knockOut[0]);
  velden(v, { meerKnockOutBijLager: true, 'regels.length': 8 });
  ok(v.regels.every((r) => r.a.length > 0 && r.b.length > 0));
  ok(v.niveaus[1].some((n) => /SEAL-2/.test(n.citaat)));
});

test('verbruik per run en per aanroep', () => {
  for (const r of D.runs) {
    const v = L.verbruik(r);
    velden(v, { 'perAanroep.length': r.aanroepen.length, aanroepen: r.impact.aanroepen });
    const som = v.perAanroep.reduce((t, a) => t + a.energieWh, 0);
    ok(Math.abs(som - v.energieWh) < 1e-6);
  }
});

test('wat nog ontbreekt: AVG art. 28 en art. 33 worden berekend', () => {
  const o = L.ontbreekt(D);
  equal(o.wet.length, 2);
  for (const w of o.wet) {
    equal(w.artikel28Gemist, w.art28 === 0);
    equal(w.artikel33Gemist, w.art33 === 0);
  }
  ok(o.wet.every((w) => w.artikel28Gemist && w.artikel33Gemist), 'in deze opname is geen van beide geciteerd');
  equal(o.forum.aanwezig, true);
});
