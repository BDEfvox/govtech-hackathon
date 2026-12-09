// Inhoudsreview 10 dec (review 3) van de koppeltabel src/seal-criteria.js: per punt vastgezet.
import test from 'node:test';
import assert from 'node:assert/strict';
import { maakSealEisen, SOV_DOELEN } from '../src/seal-eisen.js';
import { SEAL_CRITERIA } from '../src/seal-criteria.js';

const profiel = (niveau, streef = niveau) => Object.fromEntries(SOV_DOELEN.map((d) => [d, { niveau, streef, herkomst: 'test' }]));
const eis = (n, id, streef = n) => maakSealEisen(profiel(n, streef)).eisen.find((x) => x.criterium.id === id);
const crit = (id) => SEAL_CRITERIA.find((x) => x.id === id);
const ZWAKTE = /\bmaar\b|niet alle|beperkt\b|\bnodig\b|Verifieerbaarheid is beperkt/;

test('H1: de toets van een minimumeis citeert alleen het positieve deel van een niveautekst met een zwakte', () => {
  for (const [n, streef] of [[2, 2], [3, 3], [3, 4], [4, 4]]) {
    for (const e of maakSealEisen(profiel(n, streef)).eisen.filter((x) => x.vorm === 'minimumeis')) {
      const citaten = [...e.toets.matchAll(/“([^”]+)”/g)].map((m) => m[1]).join(' ');
      // "beperkte documentatie" (5.3.3 niveau 2) is het niveau zelf, geen beperking erbovenop.
      assert.doesNotMatch(citaten.replace('via beperkte documentatie', ''), ZWAKTE, `SEAL-${n}/${streef} ${e.id}`);
    }
  }
  const t = (id, k) => crit(id).niveaus[k].toets;
  assert.deepEqual(t('dictu-5.2.3', 3), ['Clouddienstverlener meldt verplicht verzoeken']);
  assert.deepEqual(t('dictu-5.3.3', 2), ['Kerntechnologie is deels inzichtelijk via beperkte documentatie.', 'Enige toelichting broncode op werking en beveiliging.']);
  for (const [id, k] of [['dictu-5.5.2', 2], ['dictu-5.2.1', 3], ['dictu-5.2.2', 3], ['dictu-5.4.1', 3], ['dictu-5.3.1', 3], ['dictu-5.3.1', 4], ['dictu-5.3.2', 3], ['dictu-5.5.2', 3]]) {
    assert.ok(t(id, k)?.length, `${id} niveau ${k} heeft een eigen toets`);
    for (const z of t(id, k)) assert.ok(crit(id).niveaus[k].citaten.join(' ').includes(z.replace(/\.$/, '')), `${id} ${k}: toets is deel van het niveau`);
  }
});

test('H2: 5.2.3 noemt de reikwijdte (niet-Europese verzoeken tot datatoegang) en beslist over de zwijgplicht', () => {
  for (const [n, k] of [[2, 3], [3, 4], [4, 4]]) {
    const e = eis(n, 'dictu-5.2.3');
    assert.equal(e.niveau, k);
    assert.match(e.tekst, /niet-Europese verzoeken tot datatoegang/);
    assert.match(e.toets, /“niet-Europese verzoeken tot datatoegang”/);
    assert.match(e.koppeling.keuze, /tenzij de wet het verbiedt.*voldoet aan niveau 3 en hoger/);
  }
});

test('H3: 5.1.3 toetst exportrestricties als maatregelen, routes ook voor onderaannemers, geen lege schaal', () => {
  for (const n of [3, 4]) {
    const e = eis(n, 'dictu-5.1.3');
    assert.match(e.toets, /zoals de strategie bij 5\.4\.3/);
    assert.match(e.toets, /Route \(a\) of \(b\) geldt ook voor elke onderaannemer .*bijlage D/);
    assert.match(e.toets, /is zijn keuze; voorbeelden/);
    assert.match(e.toets, /5\.2\.2 niveau 4 of 5\), infrastructuur en control plane/);
    assert.doesNotMatch(e.toets, /landen\. … Dit voorkomt/);
    assert.match(e.toets, /landen\. Dit voorkomt/);
    for (const s of e.schaal) assert.match(s.naam, /DICTU geeft bij dit niveau alleen de naam/);
  }
  assert.match(eis(4, 'dictu-5.1.3').koppeling.keuze, /^SEAL-4 vraagt "Protection of international institutions/);
  assert.doesNotMatch(eis(4, 'dictu-5.1.3').koppeling.keuze, /regel SEAL-n → niveau n\+1/);
});

test('M1: 5.5.2 is nooit knock-out (waar de capaciteit zit), net als 5.4.2', () => {
  for (const [n, k] of [[2, 2], [3, 3], [4, 4]]) {
    const e = eis(n, 'dictu-5.5.2');
    assert.deepEqual([e.vorm, e.drempel], ['gunningscriterium', k]);
    assert.ok(e.waarschuwingen.some((w) => /Nooit knock-out: .*net als 5\.4\.2/.test(w)));
  }
});

test('M2: toegang op afstand van buiten de EU: 5.2.1 gaat voor, 5.4.2 geeft alleen punten', () => {
  for (const n of [3, 4]) assert.match(eis(n, 'dictu-5.2.1').koppeling.keuze, /5\.2\.1 niveau 4 .* is dan de knock-out en gaat voor/);
  assert.ok(eis(3, 'dictu-5.4.2').waarschuwingen.some((w) => /5\.4\.2 \(personeel\) geeft alleen punten/.test(w)));
  // Op SEAL-2 is het minimum van 5.2.1 niveau 3: de zin bij 5.4.2 zegt dat het alleen geldt waar niveau 4 het minimum is.
  assert.ok(eis(2, 'dictu-5.4.2').waarschuwingen.some((w) => /waar 5\.2\.1 niveau 4 het minimum is \(SEAL-3 en 4\)/.test(w)));
  assert.equal(eis(2, 'dictu-5.2.1').minimumNiveau, 3);
});

test('M5/M6: 5.4.2 per team; neutrale auditor bij 5.4.3 en 5.5.1 niveau 4', () => {
  const e = eis(3, 'dictu-5.4.2');
  assert.match(e.tekst, /per team met privileged access/);
  assert.doesNotMatch(e.tekst, /kijkt per medewerker/);
  for (const id of ['dictu-5.4.3', 'dictu-5.5.1']) {
    assert.match(crit(id).bewijsPerNiveau[4].tekst, /geaccrediteerd door een nationale accreditatie-instantie \(of gelijkwaardig\)/);
    assert.doesNotMatch(crit(id).bewijsPerNiveau[4].tekst, /erkende Europese partij/);
  }
});

test('M7: duurzaamheid noemt de onderwerpen met bron, niet "openbaar"; niveau 4 op SEAL-4 telt in de gunning', () => {
  const e = eis(2, 'csf-duurzaamheid');
  assert.doesNotMatch(e.tekst + e.bewijs.tekst, /openbaar/);
  assert.match(e.tekst, /de onderwerpen die het CSF bij SOV-8 noemt/);
  assert.ok(e.bronnen.some((b) => /raw material scarcity/.test(b.citaat)));
  const vier = eis(4, 'csf-duurzaamheid');
  assert.deepEqual([vier.vorm, vier.minimumNiveau], ['minimumeis', 2]);
  assert.deepEqual(vier.schaal.map((s) => s.punten), [0, 1]);
  assert.match(vier.koppeling.keuze, /geen maatstaf in de bronnen/);
});

test('M8/M9: bewijs bij 5.3.3 niveau 2 dekt het citaat en het CSF-anker; inzage door de klant volstaat; logs niveau 3 met loglocaties', () => {
  const e = eis(3, 'dictu-5.3.3');
  assert.match(e.bewijs.tekst, /“Auditability of the architecture\.”/);
  assert.match(e.bewijs.tekst, /hoe de broncode werkt en beveiligd is/);
  assert.match(e.toets, /inzage door de klant volstaat/);
  const logs = eis(3, 'csf-logs');
  assert.match(logs.bewijs.tekst, /plaatsen waar de logbestanden .* \(bijlage D\) en van de maximale vertraging/);
  for (const k of [4, 5]) assert.match(crit('csf-logs').bewijsPerNiveau[k].tekst, /maximale vertraging/);
});

test('M10: marktconsultatie bij 5.2.2 en 5.4.1 niveau 3; 5.3.2 alleen bij niveau 4', () => {
  for (const id of ['dictu-5.2.2', 'dictu-5.4.1']) assert.ok(eis(2, id).waarschuwingen.some((w) => /marktconsultatie/.test(w) && /SaaS/.test(w)), id);
  assert.match(crit('dictu-5.3.2').letOp, /^Niveau 3 .* haalt vrijwel elke SaaS-dienst\. Niveau 4 .* marktconsultatie/);
});

test('punt 12: 5.2.1 niveau 5 citeert vanaf het begin van de zin en blijft een Nederland-niveau, met motivering', () => {
  assert.match(crit('dictu-5.2.1').niveaus[5].citaten[0], /^Alle data, inclusief back-ups/);
  assert.deepEqual(crit('dictu-5.2.1').nationaal, [5]);
  assert.match(eis(4, 'dictu-5.2.1').koppeling.keuze, /"landelijk" opslag in Nederland; on-premise is een functionele route/);
});
