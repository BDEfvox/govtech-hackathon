// Metis per SEAL-eis (src/seal-eisen-metis.js) met een nepprovider, en de lezer voor de pagina (ui/proef/seal-metis.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { maakSealEisen, SOV_DOELEN } from '../src/seal-eisen.js';
import { REGELS_VERSIE } from '../src/seal-criteria.js';
import { maakMockProvider } from '../src/ai/provider.js';
import { CLAUSULE_VRAGEN } from '../src/meetbaar-metis.js';
import { voegSealMetisToe, eisVerzoek, koppelingVerzoek, bepaalEisVlaggen, bepaalKoppelingVlaggen, kandidaatNiveaus } from '../src/seal-eisen-metis.js';
import { maakSealMetisOpname } from '../scripts/seal-metis-proef.mjs';
import { metisVoorEis, laadSealMetis, controleerSealMetis } from '../ui/proef/seal-metis.js';

const profiel = (niveau, streef = niveau) => Object.fromEntries(SOV_DOELEN.map((d) => [d, { niveau, streef, herkomst: 'test' }]));
const SEAL = maakSealEisen(profiel(3));
const OPDRACHT = { naam: 'Zaaksysteem', tendersoort: 'ict-saas', niveau: 3, organisatie: 'GEHEIM-ORG', svb: 'GEHEIM-SVB', atlas: 'GEHEIM-ATLAS' };
const nu = () => new Date('2026-12-10T12:00:00Z');
const DATA = SEAL.eisen.find((e) => e.criterium.id === 'dictu-5.2.1');

/** Nepprovider: `kans(vraagId, state, vraag)` bepaalt de kans; `fout(state, vragen)` laat de aanroep mislukken. */
function nep({ kans = () => 0.8, fout = null } = {}) {
  const aanroepen = [];
  return {
    naam: 'nep', beschikbaar: true, signaalModel: 'nep-metis', aanroepen,
    async beslis({ state, vragen }) {
      aanroepen.push({ state, vragen });
      const f = fout?.(state, vragen);
      if (f) throw new Error(f);
      return { antwoorden: vragen.map((v) => ({ id: v.id, kans: kans(v.id, state, v) })), model: 'nep-metis', impact: { invoerTokens: 100, energieWh: 0.001 } };
    },
  };
}
const isKoppeling = (state) => Array.isArray(state.kandidaten);
/** De kans per criteriumniveau in de koppeling-ronde, los van de plek van de kandidaat; 0,8 in de eis-ronde. */
const perNiveau = (f) => (id, state) => {
  if (!isKoppeling(state)) return id === 'toetsbaar' || id === 'relevant' ? 0.8 : 0.2;
  const nr = Number(id.split('_')[1]);
  return f(state.kandidaten[nr - 1].niveau, state);
};

test('eis-ronde: de vier clausulevragen, en van de opdracht alleen naam, tendersoort en niveau', () => {
  const { state, vragen } = eisVerzoek(DATA, OPDRACHT);
  assert.deepEqual(vragen.map((v) => v.vraag), CLAUSULE_VRAGEN.map((q) => q.vraag));
  assert.deepEqual(state.opdracht, { naam: 'Zaaksysteem', tendersoort: 'ict-saas', sealNiveau: 3 });
  assert.deepEqual(state.clausule.tekst, [DATA.tekst]);
  assert.equal(state.clausule.toets, DATA.toets);
  assert.equal(state.clausule.vorm, DATA.vorm);
  assert.doesNotMatch(JSON.stringify(state), /GEHEIM/);
});

test('koppeling-ronde: kandidaten uit de schaal, zonder status of gekozen niveau', () => {
  const doel = SEAL.doelen.find((d) => d.sov === DATA.sov);
  const { state, vragen } = koppelingVerzoek(doel, DATA, [4, 3, 2, 1, 0]);
  assert.deepEqual(state.kandidaten.map((k) => k.niveau), [5, 4, 3, 2, 1]);
  assert.deepEqual(state.kandidaten.map((k) => k.nr), [1, 2, 3, 4, 5]);
  assert.equal(vragen.length, 5);
  assert.equal(state.sealNiveau.niveau, 3);
  assert.ok(state.sealNiveau.definitie.includes('EU law'));
  assert.deepEqual(state.doel.csfBijDitNiveau, doel.csfCel.map((c) => c.citaat));
  assert.ok(state.doel.csfTabel.length);
  // alle CSF-ankers gaan mee, ook de definities
  for (const e of SEAL.eisen) {
    const ankers = e.bronnen.filter((b) => b.rol.startsWith('CSF-')).map((b) => b.citaat);
    const d = SEAL.doelen.find((x) => x.sov === e.sov);
    assert.deepEqual(koppelingVerzoek(d, e, [0]).state.doel.csfTabel.map((a) => a.tekst), ankers, e.id);
  }
  assert.deepEqual(Object.keys(state).sort(), ['criterium', 'doel', 'kandidaten', 'sealNiveau']);
  // 5.1.3: de niveaus hebben alleen een naam; de letterlijke beschrijving van het criterium gaat mee.
  const recht = SEAL.eisen.find((e) => e.criterium.id === 'dictu-5.1.3');
  const st = koppelingVerzoek(SEAL.doelen.find((d) => d.sov === recht.sov), recht, [0, 1]).state;
  assert.ok(st.kandidaten.every((k) => !k.citaat));
  assert.deepEqual(st.criterium.beschrijving, recht.bronnen.filter((b) => b.rol === 'beschrijving van het criterium').map((b) => b.citaat));
  assert.match(st.criterium.beschrijving[0], /^De aanbieder moet juridisch en structureel/);
  assert.equal(state.criterium.beschrijving, undefined);
  for (const k of state.kandidaten) assert.ok(!('status' in k) && !('gekozen' in k));
  assert.doesNotMatch(JSON.stringify(state), /uitsluiting|onder het minimum/);
  // Elke kandidaat met een citaat in de bron krijgt dat citaat mee, niet alleen het gekozen niveau.
  assert.deepEqual(kandidaatNiveaus(DATA).filter((k) => k.citaat).map((k) => k.niveau), [1, 2, 3, 4, 5]);
  for (const k of state.kandidaten) assert.equal(k.citaat, DATA.schaal.find((s) => s.niveau === k.niveau).citaten.join(' … '));
});

test('vlaggen van de eis-ronde: zelfde drempels als per clausule', () => {
  assert.deepEqual(bepaalEisVlaggen({ toetsbaar: 0.5, maas: 0.499, uitsluiting: 0.499, relevant: 0.5 }), []);
  const v = bepaalEisVlaggen({ toetsbaar: 0.499, maas: 0.5, uitsluiting: 0.5, relevant: 0.499 });
  assert.deepEqual(v.map((x) => x.code), ['niet-toetsbaar', 'maas', 'uitsluiting', 'mogelijk-niet-relevant']);
  assert.doesNotMatch(v.map((x) => x.uitleg).join(' '), /Octavian|clausule/);
  const gunning = bepaalEisVlaggen({ toetsbaar: 0.9, maas: 0.1, uitsluiting: 0.6, relevant: 0.9 }, 'gunningscriterium');
  assert.match(gunning[0].uitleg, /sluit niet uit/);
});

test('vlaggen van de koppeling-ronde: twijfel, ander niveau (met welk) en wisselvallig', () => {
  const k = (niveau, kans, spreiding = 0) => ({ niveau, naam: `niveau-${niveau}`, kans, kansen: [kans, kans], spreiding });
  assert.deepEqual(bepaalKoppelingVlaggen(4, [k(3, 0.74), k(4, 0.5, 0.299)]), []);
  assert.deepEqual(bepaalKoppelingVlaggen(4, [k(3, 0.2), k(4, 0.499)]).map((v) => v.code), ['koppeling-twijfel']);
  const beter = bepaalKoppelingVlaggen(4, [k(3, 0.75), k(4, 0.5), k(5, 0.1)]);
  assert.deepEqual(beter.map((v) => [v.code, v.niveau, v.kans]), [['ander-niveau-past-beter', 3, 0.75]]);
  assert.match(beter[0].uitleg, /niveau 3 \("niveau-3"\)/);
  assert.deepEqual(bepaalKoppelingVlaggen(4, [k(3, 0.1), k(4, 0.6, 0.3)]).map((v) => v.code), ['wisselvallig']);
});

test('SEAL-koppeling vlagt een alternatief bij precies 0,35 tegenover 0,10', () => {
  const kandidaten = [{ niveau: 4, naam: 'gekozen', kans: 0.10 }, { niveau: 3, naam: 'alternatief', kans: 0.35 }];
  const vlaggen = bepaalKoppelingVlaggen(4, kandidaten);
  assert.deepEqual(vlaggen.map(({ code, niveau }) => [code, niveau]), [['koppeling-twijfel', 4], ['ander-niveau-past-beter', 3]]);
});

test('een niveau dat nooit minimum mag zijn, staat zo in de vlag', () => {
  const k = (niveau, kans) => ({ niveau, naam: `niveau-${niveau}`, kans, kansen: [kans, kans], spreiding: 0 });
  const vlag = (kandidaten) => bepaalKoppelingVlaggen(4, kandidaten, DATA.schaal).find((v) => v.code === 'ander-niveau-past-beter');
  const vijf = vlag([k(4, 0.3), k(5, 0.6)]);
  assert.equal(vijf.nooitMinimum, true);
  assert.match(vijf.uitleg, /nooit een minimum/);
  const drie = vlag([k(3, 0.6), k(4, 0.3)]);
  assert.ok(!('nooitMinimum' in drie));
  // Ook een niveau met een herkomsteis (5.4.1 niveau 5: "erkende EU-partner") is nooit minimum.
  const infra = maakSealEisen(profiel(4)).eisen.find((e) => e.criterium.id === 'dictu-5.4.1');
  const herkomst = bepaalKoppelingVlaggen(4, [k(4, 0.3), k(5, 0.7)], infra.schaal).find((v) => v.code === 'ander-niveau-past-beter');
  assert.equal(herkomst.nooitMinimum, true);
  assert.match(herkomst.uitleg, /vraagt Europese herkomst en is volgens onze regel nooit een minimum/);
});

test('twee volgordes: gemiddelde en spreiding per niveau', async () => {
  // Metis geeft de eerste kandidaat een duwtje: elk niveau krijgt 0,6 als eerste en 0,2 anders.
  const provider = nep({ kans: (id, state) => (isKoppeling(state) && id === 'niveau_1' ? 0.6 : 0.2) });
  const { sealResultaat } = await voegSealMetisToe(SEAL, { provider, opdracht: OPDRACHT, nu });
  const k = sealResultaat.eisen.find((e) => e.id === DATA.id).metis.koppeling;
  assert.deepEqual(k.kandidaten.map((x) => x.niveau), [1, 2, 3, 4, 5]);
  assert.deepEqual(k.kandidaten[0].kansen, [0.6, 0.2]);
  assert.deepEqual(k.kandidaten[4].kansen, [0.2, 0.6]);
  for (const i of [0, 4]) assert.deepEqual([k.kandidaten[i].kans, k.kandidaten[i].spreiding], [0.4, 0.4]);
  assert.deepEqual([k.kandidaten[2].kans, k.kandidaten[2].spreiding], [0.2, 0]);
  const rondes = provider.aanroepen.filter((a) => isKoppeling(a.state) && a.state.criterium.titel === DATA.criterium.titel);
  assert.deepEqual(rondes.map((a) => a.state.kandidaten.map((x) => x.niveau)).sort(), [[1, 2, 3, 4, 5], [5, 4, 3, 2, 1]]);
});

test('een criterium met één niveau: één aanroep en geen spreiding', async () => {
  const een = SEAL.eisen.find((e) => e.schaal.length === 1);
  assert.ok(een, 'de tabel heeft zo een criterium');
  const { sealResultaat } = await voegSealMetisToe(SEAL, { provider: nep({ kans: () => 0.2 }), nu });
  const m = sealResultaat.eisen.find((e) => e.id === een.id).metis;
  assert.deepEqual([m.koppeling.kandidaten.length, m.koppeling.kandidaten[0].spreiding], [1, null]);
  assert.deepEqual(m.koppeling.vlaggen.map((v) => v.code), ['koppeling-twijfel']);
  assert.equal(sealResultaat.metis.perAanroep.filter((a) => a.eisId === een.id).length, 2);
});

test('Metis verandert niets behalve het metis-blok, en de invoer blijft ongemoeid', async () => {
  const voor = structuredClone(SEAL);
  const { sealResultaat, spoor } = await voegSealMetisToe(SEAL, { provider: nep({ kans: () => 0.1 }), opdracht: OPDRACHT, nu, spoor: true });
  assert.deepEqual(SEAL, voor);
  const { metis, beoordelingsvolgorde, eisen, ...rest } = sealResultaat;
  const { eisen: eisenVoor, ...restVoor } = voor;
  assert.deepEqual(rest, restVoor);
  assert.deepEqual(eisen.map(({ metis: _, ...e }) => e), eisenVoor);
  assert.ok(eisen.every((e) => e.metis.vlaggen.length));
  assert.equal(metis.aanroepen, spoor.length);
  assert.equal(metis.invoerTokens, metis.aanroepen * 100);
  assert.deepEqual([...beoordelingsvolgorde.ids].sort(), voor.eisen.map((e) => e.id).sort());
  assert.doesNotMatch(JSON.stringify(spoor), /GEHEIM/);
});

test('beoordelingsvolgorde: eerst gevlagd, dan de laagste kans van het gekozen niveau', async () => {
  const gewenst = { 'csf-eu-recht': 0.9, 'dictu-5.2.1': 0.3, 'dictu-5.2.2': 0.6, 'csf-eal': 0.4 };
  const kans = (id, state) => {
    if (!isKoppeling(state)) return id === 'toetsbaar' || id === 'relevant' ? 0.8 : 0.2;
    const eis = SEAL.eisen.find((e) => e.criterium.titel === state.criterium.titel);
    const niveau = state.kandidaten[Number(id.split('_')[1]) - 1].niveau;
    return niveau === eis.niveau ? gewenst[eis.criterium.id] ?? 0.95 : 0.1;
  };
  const { sealResultaat } = await voegSealMetisToe(SEAL, { provider: nep({ kans }), nu });
  const volgorde = sealResultaat.beoordelingsvolgorde.ids.map((id) => id.replace(/^seal-\d-/, ''));
  assert.deepEqual(volgorde.slice(0, 2), ['dictu-5.2.1', 'csf-eal']);
  assert.ok(volgorde.indexOf('dictu-5.2.2') < volgorde.indexOf('csf-eu-recht'));
});

test('mislukte aanroep: niet-gedraaid zonder gedeeltelijke kansen; de rest gaat door', async () => {
  // Alleen de omgekeerde volgorde van één criterium mislukt, en de eis-ronde van een ander.
  const provider = nep({
    fout: (state) => {
      if (isKoppeling(state) && state.criterium.titel === DATA.criterium.titel && state.kandidaten[0].niveau === 5) return 'dienst weg';
      if (!isKoppeling(state) && state.clausule.titel === SEAL.eisen[0].criterium.titel) return 'time-out';
      return null;
    },
  });
  const { sealResultaat, voortgang } = await voegSealMetisToe(SEAL, { provider, nu });
  const data = sealResultaat.eisen.find((e) => e.id === DATA.id).metis;
  assert.equal(data.koppeling.bron, 'niet-gedraaid');
  assert.match(data.koppeling.reden, /omgekeerd.*dienst weg/);
  assert.ok(!('kandidaten' in data.koppeling));
  assert.ok(data.eis.kansen);
  const eerste = sealResultaat.eisen[0].metis;
  assert.equal(eerste.eis.bron, 'niet-gedraaid');
  assert.ok(!('kansen' in eerste.eis));
  assert.ok(eerste.koppeling.kandidaten);
  assert.equal(sealResultaat.metis.fouten, 2);
  assert.ok(voortgang.klaar);
});

test('een antwoord zonder kans telt als mislukt', async () => {
  const { sealResultaat } = await voegSealMetisToe(SEAL, { provider: nep({ kans: (id) => (id === 'maas' ? null : 0.8) }), nu });
  for (const e of sealResultaat.eisen) assert.match(e.metis.eis.reden, /geen kans op maas/);
});

test('max begrenst de aanroepen per keer; herhalen geeft hetzelfde als alles in één keer', async () => {
  const inEenKeer = await voegSealMetisToe(SEAL, { provider: maakMockProvider(), opdracht: OPDRACHT, nu });
  for (const max of [2, 5]) {
    const provider = maakMockProvider();
    let aanroepen = 0;
    const tellend = { ...provider, beslis: (x) => { aanroepen++; return provider.beslis(x); } };
    let stand = SEAL;
    let klaar = false;
    for (let i = 0; i < 100 && !klaar; i++) {
      const voor = aanroepen;
      const r = await voegSealMetisToe(stand, { provider: tellend, opdracht: OPDRACHT, nu, max });
      assert.ok(aanroepen - voor <= max && aanroepen > voor);
      stand = r.sealResultaat;
      klaar = r.voortgang.klaar;
    }
    assert.deepEqual(stand, inEenKeer.sealResultaat);
  }
  await assert.rejects(voegSealMetisToe(SEAL, { provider: maakMockProvider(), max: 1 }), /minstens 2/);
});

test('zonder Metis: reden per eis, en later alsnog te draaien', async () => {
  const zonder = await voegSealMetisToe(SEAL, { provider: { beschikbaar: false, reden: 'Geen sleutel.' }, nu });
  for (const e of zonder.sealResultaat.eisen) assert.match(e.metis.reden, /Geen sleutel/);
  assert.equal(zonder.voortgang.gedaan, 0);
  const later = await voegSealMetisToe(zonder.sealResultaat, { provider: maakMockProvider(), nu });
  assert.ok(later.voortgang.klaar);
  assert.ok(later.sealResultaat.eisen.every((e) => e.metis.bron === 'mock' && !e.metis.reden));
});

const MEETBAAR = { profiel: profiel(3), selectie: null, casus: OPDRACHT };

test('opname: velden, en niets bij een volledig mislukte run', async () => {
  const o = await maakSealMetisOpname('x', MEETBAAR, { provider: maakMockProvider(), mock: true, nu });
  assert.equal(o.mock, true);
  assert.equal(o.regelsVersie, REGELS_VERSIE);
  assert.deepEqual(Object.keys(o.eisen), SEAL.eisen.map((e) => e.id));
  await assert.rejects(maakSealMetisOpname('x', MEETBAAR, { provider: nep({ fout: () => 'netwerk weg' }), nu }), /niets geschreven: netwerk weg/);
});

test('lezer: kansen alleen bij dezelfde regeltabel en dezelfde eis', async () => {
  const o = await maakSealMetisOpname('x', MEETBAAR, { provider: maakMockProvider(), mock: true, nu });
  const goed = metisVoorEis(o, DATA.id, { regelsVersie: REGELS_VERSIE, eis: DATA });
  assert.deepEqual([goed.status, goed.mock], ['ok', true]);
  assert.deepEqual(goed.metis, o.eisen[DATA.id]);
  assert.match(goed.metis.vingerafdruk, /^[0-9a-f]{8}$/);
  // zelfde regelsVersie maar andere tekst: toch verouderd
  const andereTekst = metisVoorEis(o, DATA.id, { regelsVersie: REGELS_VERSIE, eis: { ...DATA, tekst: `${DATA.tekst} Aangevuld.` } });
  assert.deepEqual([andereTekst.status, andereTekst.metis], ['verouderd', null]);
  const oud = metisVoorEis(o, DATA.id, { regelsVersie: 'nieuwer' });
  assert.deepEqual([oud.status, oud.metis], ['verouderd', null]);
  assert.match(oud.reden, /Draai Metis opnieuw/);
  const anderNiveau = maakSealEisen(profiel(2)).eisen.find((e) => e.id === DATA.id);
  assert.equal(metisVoorEis(o, DATA.id, { regelsVersie: REGELS_VERSIE, eis: anderNiveau }).status, 'verouderd');
  assert.equal(metisVoorEis(o, 'seal-9-bestaat-niet', { regelsVersie: REGELS_VERSIE }).status, 'ontbreekt');
  assert.equal(metisVoorEis(o, 'constructor', { regelsVersie: REGELS_VERSIE }).status, 'ontbreekt');
  assert.equal(metisVoorEis(null, DATA.id, { regelsVersie: REGELS_VERSIE }).status, 'ontbreekt');
  assert.equal(metisVoorEis(o, DATA.id).status, 'fout');
  assert.equal(controleerSealMetis({ versie: 'iets anders' }, { regelsVersie: REGELS_VERSIE }).status, 'fout');
});

test('lezer: een onleesbaar Metis-record geeft alleen bij die eis een fout', async () => {
  const o = await maakSealMetisOpname('x', MEETBAAR, { provider: maakMockProvider(), mock: true, nu });
  const andereEis = SEAL.eisen.find((e) => e.id !== DATA.id);
  const lees = (eis) => metisVoorEis(o, eis.id, { regelsVersie: REGELS_VERSIE, eis });
  const geldig = o.eisen[DATA.id];
  assert.equal(lees(DATA).status, 'ok');
  for (const [veld, wijziging] of [
    ['vlaggen', { vlaggen: {} }],
    ['vlaggen', { vlaggen: [null, {}] }],
    ['eis.kansen', { eis: { kansen: [] } }],
    ['eis.kansen', { eis: { kansen: { toetsbaar: '0,9' } } }],
    ['koppeling.kandidaten', { koppeling: { kandidaten: {} } }],
    ['koppeling.kandidaten', { koppeling: { kandidaten: [null] } }],
    ['koppeling.kandidaten', { koppeling: { kandidaten: [{ kansen: '0,9' }] } }],
  ]) {
    o.eisen[DATA.id] = { ...geldig, ...wijziging };
    const uitslag = lees(DATA);
    assert.equal(uitslag.status, 'fout', veld);
    assert.ok(uitslag.reden.includes(veld));
    assert.equal(uitslag.metis, null);
    assert.equal(lees(andereEis).status, 'ok');
  }
  o.eisen[DATA.id] = { ...geldig, eis: { kansen: { toetsbaar: null } }, koppeling: { bron: 'niet-gedraaid', reden: 'Time-out.' } };
  assert.equal(lees(DATA).status, 'ok');
});

test('lezer: laden meldt 404, fout, verkeerde casus en verouderd', async () => {
  const o = await maakSealMetisOpname('x', MEETBAAR, { provider: maakMockProvider(), mock: true, nu });
  const antwoord = (status, body) => async () => ({ status, ok: status === 200, json: async () => body });
  const laad = (haal, casus = 'x', regelsVersie = REGELS_VERSIE) => laadSealMetis(casus, haal, { regelsVersie });
  assert.equal((await laad(antwoord(200, o))).status, 'ok');
  assert.equal((await laad(antwoord(404))).status, 'ontbreekt');
  assert.equal((await laad(antwoord(500))).status, 'fout');
  assert.equal((await laad(antwoord(200, o), 'y')).status, 'fout');
  assert.equal((await laad(antwoord(200, o), 'x', 'nieuwer')).status, 'verouderd');
  assert.equal((await laad(async () => { throw new Error('offline'); })).reden, 'offline');
});
