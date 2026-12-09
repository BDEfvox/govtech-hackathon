// Review 3 van de motor (10 dec): vaste zinnen in toets en gunningstekst, eenduidige status van een herkomstniveau
// onder het minimum, en de genormaliseerde score (maxPunten, berekenScore, regels.score).
// Geen vaste aantallen uit de regeltabel: die verandert een parallelle taak.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  maakSealEisen, berekenScore, maxPuntenVan, versie, REGELS, SOV_DOELEN,
  HOGER_VOLDOET, PUNT_PER_NIVEAU, PUNT_PER_NIVEAU_NL, HERKOMST_GEEN_VOORWAARDE,
} from '../src/seal-eisen.js';
import { SEAL_CRITERIA } from '../src/seal-criteria.js';

const profiel = (niveau, streef = niveau) => Object.fromEntries(SOV_DOELEN.map((d) => [d, { niveau, streef, herkomst: 'test' }]));
const crit = (e) => SEAL_CRITERIA.find((x) => x.id === e.criterium.id);
/** Alle eisen over alle profielen SEAL-1..4 met elk streefniveau. */
function* alleEisen() {
  for (let n = 1; n <= 4; n++) for (let s = n; s <= 4; s++) for (const e of maakSealEisen(profiel(n, s)).eisen) yield e;
}

test('versie van de motor is verhoogd', () => {
  assert.equal(versie, 'seal-eisen-2026-12-10.4');
});

test('H1: de toets van elke minimumeis zegt dat een hoger niveau ook voldoet, ook bij een eigen toetstekst', () => {
  let eigen = 0;
  for (const e of alleEisen()) {
    if (e.vorm !== 'minimumeis') { assert.ok(!e.toets.includes(HOGER_VOLDOET), `${e.id}: gunningscriterium`); continue; }
    assert.ok(e.toets.includes(HOGER_VOLDOET), `${e.id} op SEAL-${e.sealNiveau}`);
    if (crit(e).toetsTekst) eigen++;
  }
  assert.ok(eigen > 0, 'ook criteria met een eigen toetstekst (EU-recht) zijn getoetst');
  assert.match(HOGER_VOLDOET, /^Een hoger niveau van de schaal voldoet ook; een beperking in de niveautekst \(bijvoorbeeld ‘maar …’\) is geen voorwaarde\.$/);
});

test('H1: het veld toets van een niveau gaat voor de volledige niveautekst', () => {
  let gezien = 0;
  for (const e of alleEisen()) {
    const c = crit(e);
    const n = c.niveaus[e.niveau];
    if (e.vorm !== 'minimumeis' || c.toetsTekst || !n.toets) continue;
    gezien++;
    for (const t of n.toets) assert.ok(e.toets.includes(typeof t === 'string' ? t : t.citaat), `${e.id}: toets-citaat ontbreekt`);
    // Een citaat van het niveau dat niet in `toets` staat, komt niet in de toets.
    const toetsZinnen = n.toets.map((t) => (typeof t === 'string' ? t : t.citaat));
    for (const z of n.citaten ?? []) if (!toetsZinnen.includes(z)) assert.ok(!e.toets.includes(z), `${e.id}: citeert “${z.slice(0, 40)}” buiten toets`);
  }
  assert.ok(gezien > 0);
});

test('M3: de gunningstekst noemt de Nederland-uitzondering als de schaal een Nederland-niveau heeft', () => {
  let metNl = 0;
  for (const e of alleEisen()) {
    const c = crit(e);
    if (e.vorm !== 'gunningscriterium' || c.eisTekst) continue;
    const nl = (c.nationaal ?? []).some((j) => j > e.niveau);
    if (nl) {
      metNl++;
      assert.ok(e.tekst.includes(PUNT_PER_NIVEAU_NL), `${e.id}: uitzondering ontbreekt`);
    } else {
      assert.ok(e.tekst.includes(PUNT_PER_NIVEAU) && !e.tekst.includes('behalve'), `${e.id}`);
    }
  }
  assert.ok(metNl > 0, 'minstens één gunningscriterium met een Nederland-niveau (bv. 5.5.2 met streef)');
  assert.equal(PUNT_PER_NIVEAU_NL, 'Elk hoger niveau van de schaal geeft een punt meer, behalve een niveau dat iets in Nederland vraagt (zie de schaal).');
});

test('M6: een herkomstniveau onder het minimum heeft één eenduidige status (5.4.3 op SEAL-4, niveau 4)', () => {
  const e = maakSealEisen(profiel(4)).eisen.find((x) => x.criterium.id === 'dictu-5.4.3');
  assert.equal(e.minimumNiveau, 5);
  const vier = e.schaal.find((x) => x.niveau === 4);
  assert.equal(vier.status, 'telt niet: herkomstniveau (vraagt Europese herkomst, daarom nooit minimum); het minimum ligt hoger');
  assert.equal(vier.punten, null);
  for (const x of alleEisen()) {
    for (const s of x.schaal) {
      assert.ok(!(/uitsluiting/.test(s.status) && /nooit minimum/.test(s.status)), `${x.id} niveau ${s.niveau}: ${s.status}`);
      if (/^telt niet/.test(s.status)) assert.ok(!/telt in de gunning/.test(s.status), 'heeftScorendeNiveaus leest die tekst');
    }
  }
});

test('M6: een herkomstniveau onder een tellend niveau is geen voorwaarde via de stapelregel', () => {
  const e = maakSealEisen(profiel(4)).eisen.find((x) => x.criterium.id === 'dictu-5.4.3');
  assert.ok(e.toets.includes(HERKOMST_GEEN_VOORWAARDE), 'minimum 5 boven herkomstniveau 4');
  for (const x of alleEisen()) {
    const c = crit(x);
    const tellend = x.schaal.filter((s) => s.niveau >= x.niveau && s.punten != null).map((s) => s.niveau);
    const onder = (c.herkomst ?? []).some((h) => h < Math.max(x.niveau, ...tellend));
    assert.equal(x.toets.includes(HERKOMST_GEEN_VOORWAARDE), onder, `${x.id} op SEAL-${x.sealNiveau}/${x.streef}`);
  }
});

test('M4: maxPunten is het hoogste aantal punten in de schaal, of null zonder punten', () => {
  assert.equal(maxPuntenVan([{ punten: null }, { punten: 0 }]), null);
  assert.equal(maxPuntenVan([{ punten: null }, { punten: 0 }, { punten: 1 }, { punten: 3 }]), 3);
  for (const e of alleEisen()) {
    const p = e.schaal.map((s) => s.punten).filter((x) => typeof x === 'number');
    const max = p.length ? Math.max(...p) : 0;
    assert.equal(e.maxPunten, max > 0 ? max : null, e.id);
  }
});

test('M4: regels.score staat vast in de uitkomst', () => {
  assert.equal(REGELS.score, 'Score per criterium = punten / maxPunten (0–1); score per doel = gemiddelde van de criteria met punten; totaalscore = som van weging × doelscore (weging uit de CSF, aanpasbaar).');
  assert.equal(maakSealEisen(profiel(2)).regels.score, REGELS.score);
});

// Kleine namaak-uitkomst: berekenScore leest alleen doelen (sov, weging) en eisen (id, sov, vorm, schaal, maxPunten).
const schaal = (minimum, top) => Array.from({ length: top }, (_, i) => i + 1).map((k) => ({ niveau: k, punten: k < minimum ? null : k - minimum }));
const eis = (id, sov, minimum, top) => { const s = schaal(minimum, top); return { id, sov, vorm: 'minimumeis', schaal: s, maxPunten: maxPuntenVan(s) }; };
const doel = (sov, waarde) => ({ sov, weging: waarde == null ? null : { waarde } });

test('berekenScore: een criterium met 4 niveaus boven het minimum weegt niet zwaarder dan een met 1', () => {
  const u = { doelen: [doel('SOV-5', 20)], eisen: [eis('veel', 'SOV-5', 1, 5), eis('een', 'SOV-5', 1, 2)] };
  // Allebei het hoogste niveau: allebei score 1.
  const top = berekenScore(u, { veel: 5, een: 2 });
  assert.deepEqual(top.eisen.map((x) => [x.punten, x.maxPunten, x.score]), [[4, 4, 1], [1, 1, 1]]);
  assert.equal(top.doelen[0].score, 1);
  assert.equal(top.totaal, 1);
  // Alleen het "veel"-criterium op top: doelscore 0,5, net als alleen het "een"-criterium op top.
  assert.equal(berekenScore(u, { veel: 5, een: 1 }).doelen[0].score, 0.5);
  assert.equal(berekenScore(u, { veel: 1, een: 2 }).doelen[0].score, 0.5);
});

test('berekenScore: een doel zonder punten telt niet mee; weging herschaald over de doelen die tellen', () => {
  const u = {
    doelen: [doel('SOV-1', 15), doel('SOV-2', 10), doel('SOV-5', 20)],
    eisen: [eis('a', 'SOV-1', 1, 3), eis('b', 'SOV-2', 2, 2), eis('c', 'SOV-5', 1, 2)], // b: minimum = top, geen punten
  };
  const r = berekenScore(u, { a: 3, b: 2, c: 1 });
  const d = Object.fromEntries(r.doelen.map((x) => [x.sov, x]));
  assert.equal(r.eisen.find((x) => x.eisId === 'b').maxPunten, null);
  assert.equal(d['SOV-2'].telt, false);
  assert.equal(d['SOV-2'].score, null);
  assert.equal(d['SOV-2'].gewicht, null);
  assert.equal(r.weging, 'csf');
  assert.ok(Math.abs(d['SOV-1'].gewicht - 15 / 35) < 1e-12);
  assert.ok(Math.abs(r.totaal - 15 / 35) < 1e-12); // SOV-1 score 1, SOV-5 score 0
});

test('berekenScore: weging null geeft gelijke weging, en dat staat in de uitkomst', () => {
  const u = { doelen: [doel('SOV-1', null), doel('SOV-5', 20)], eisen: [eis('a', 'SOV-1', 1, 2), eis('c', 'SOV-5', 1, 2)] };
  const r = berekenScore(u, { a: 2, c: 1 });
  assert.equal(r.weging, 'gelijk');
  assert.match(r.wegingUitleg, /Gelijke weging/);
  assert.deepEqual(r.doelen.map((x) => x.gewicht), [0.5, 0.5]);
  assert.equal(r.totaal, 0.5);
});

test('berekenScore: aangepaste weging, geen keuze is 0 punten, onder het minimum is uitsluiting, fouten bij onzin', () => {
  const u = { doelen: [doel('SOV-1', 15), doel('SOV-5', 20)], eisen: [eis('a', 'SOV-1', 2, 3), eis('c', 'SOV-5', 1, 2)] };
  const aangepast = berekenScore(u, { a: 3, c: 1 }, { weging: { 'SOV-1': 1, 'SOV-5': 3 } });
  assert.equal(aangepast.weging, 'aangepast');
  assert.equal(aangepast.totaal, 0.25);
  const leeg = berekenScore(u, { c: 2 });
  const a = leeg.eisen.find((x) => x.eisId === 'a');
  assert.deepEqual([a.gekozen, a.punten, a.score, a.uitgesloten], [false, 0, 0, false]);
  const onder = berekenScore(u, { a: 1, c: 2 });
  assert.equal(onder.uitgesloten, true);
  assert.deepEqual(onder.uitgeslotenOp, ['a']);
  assert.equal(onder.totaal, null);
  assert.throws(() => berekenScore(u, { onbekend: 1 }), /Onbekende eis/);
  // Geen enkele eis met punten: geen score mogelijk, niet 0.
  const zonder = { doelen: [doel('SOV-2', 10)], eisen: [eis('b', 'SOV-2', 2, 2)] };
  assert.equal(berekenScore(zonder, { b: 2 }).totaal, null);
  assert.throws(() => berekenScore(u, { a: 9 }), /niet in de schaal/);
});

test('berekenScore op een echte uitkomst: alle minima geven 0, alle hoogste niveaus 1', () => {
  for (let n = 2; n <= 4; n++) {
    const u = maakSealEisen(profiel(n));
    // Minimumeis op het minimum; een gunningscriterium zonder keuze (0 punten, geen uitsluiting).
    const laag = Object.fromEntries(u.eisen.filter((e) => e.vorm === 'minimumeis').map((e) => [e.id, e.minimumNiveau]));
    const hoog = Object.fromEntries(u.eisen.map((e) => [e.id, Math.max(...e.schaal.map((s) => s.niveau))]));
    assert.equal(berekenScore(u, laag).totaal, 0, `SEAL-${n} laag`);
    assert.ok(Math.abs(berekenScore(u, hoog).totaal - 1) < 1e-12, `SEAL-${n} hoog`);
    assert.equal(berekenScore(u, hoog).regel, REGELS.score);
  }
});
