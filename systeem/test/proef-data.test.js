// Test van de datalogica van de Proef (ui/proef/proef-data.js) op de echte opname van de meetbaar-stroom.
// De kernfuncties komen uit src/meetbaar.js, dezelfde code die de pagina in de browser uit kern/ laadt.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as P from '../ui/proef/proef-data.js';
import * as kern from '../src/meetbaar.js';

const hier = path.dirname(fileURLToPath(import.meta.url));
const OPNAME = JSON.parse(fs.readFileSync(path.join(hier, '../ui/proef/meetbaar-zaaksysteem-saas.json'), 'utf8'));
const M = OPNAME.meetbaar;
const plekken = M.clausules.flatMap((c) => c.openPlekken);
const OP = '2026-12-10T09:00:00.000Z';
const DOOR = 'ambtenaar (test)';

test('opname en kern worden gecontroleerd', () => {
  assert.equal(P.controleerOpname(OPNAME), OPNAME);
  assert.throws(() => P.controleerOpname({ versie: 'x' }), P.ProefFout);
  assert.throws(() => P.controleerKern({}), /beoordeelVoorstel/);
  assert.equal(P.controleerKern(kern), kern);
});

test('feiten komen uit de opname: echte run, model, aanroepen, tokens', () => {
  const f = P.feiten(OPNAME);
  assert.equal(f.mock, false);
  assert.equal(f.voorbeeld, true);
  assert.equal(f.model, M.ai.model);
  assert.equal(f.aanroepen, M.ai.aanroepen);
  assert.equal(f.aanroepen, OPNAME.spoor.aanroepen.length);
  assert.equal(f.invoerTokens, M.ai.invoerTokens);
  assert.equal(f.uitvoerTokens, M.ai.uitvoerTokens);
  assert.equal(f.duurMs, M.duurMs);
});

test('casusvelden en het profiel uit de prompt (OPDRACHT) staan in de opname', () => {
  const c = P.casusVelden(OPNAME);
  assert.ok(c.velden.some(([k, v]) => k === 'Naam' && v === M.casus.naam));
  assert.equal(c.opdracht.naam, M.casus.naam);
  assert.equal(c.ingevuld.length, plekken.filter((p) => (p.soort === 'aanbestedingsfeit' || p.soort === 'profielkeuze') && p.waarde).length);
});

test('document van de inkoper: tekst uit de passages in het spoor, volledig volgens de log', () => {
  const [d] = P.inkoperDocumenten(OPNAME);
  assert.equal(d.bronId, 'inkoper:1');
  assert.match(d.titel, /voorbeelddocument, door het team opgesteld/);
  assert.equal(d.delen.length, d.gemeldePassages);
  assert.equal(d.volledig, true);
  assert.match(d.tekst, /99,5 procent per maand/);
  assert.ok(d.tekst.indexOf('## 1. Proces') < d.tekst.indexOf('## 2.'), 'delen staan in volgorde');
});

test('selectie: gekozen + afvallers = bibliotheek; afvallers per regel met reden', () => {
  const s = P.selectie(OPNAME);
  assert.equal(s.gekozen, M.clausules.length);
  assert.equal(s.afgevallen, M.selectie.afvallers.length);
  assert.equal(s.gekozen + s.afgevallen, s.bibliotheek);
  assert.equal(s.bibliotheek, M.selectie.bibliotheek.aantal);
  assert.equal(s.afvallers.reduce((t, a) => t + a.aantal, 0), s.afgevallen);
  for (const a of s.afvallers) for (const r of a.redenen) assert.ok(r.reden && r.items.every((x) => x.regel === a.regel));
  assert.equal(s.gekozenPerHoofdstuk.reduce((t, h) => t + h.clausules.length, 0), s.gekozen);
});

test('open plekken: alle plekken, per soort, elk met een uitkomst', () => {
  const op = P.openPlekken(M);
  assert.equal(op.totaal, plekken.length);
  assert.equal(op.totaal, M.telling.openPlekken);
  for (const [soort, n] of Object.entries(M.telling.perSoort)) assert.equal(op.groepen.find((g) => g.soort === soort).plekken.length, n);
  assert.equal(Object.values(op.perUitkomst).reduce((a, b) => a + b, 0), op.totaal);
  assert.equal(op.perUitkomst.code, plekken.filter((p) => p.status === 'ingevuld').length);
  assert.equal(op.perUitkomst.voorstel, plekken.filter((p) => p.status === 'voorgesteld').length);
  assert.equal(op.perUitkomst.inschrijver, plekken.filter((p) => p.soort === 'inschrijver').length);
});

test('trechter: elk aantal berekend uit de opname', () => {
  const t = Object.fromEntries(P.trechter(OPNAME, M).map((s) => [s.k, s]));
  assert.equal(t.bibliotheek.n, M.selectie.bibliotheek.aantal);
  assert.equal(t.gekozen.n, M.clausules.length);
  assert.equal(t.metPlekken.n, M.clausules.filter((c) => c.openPlekken.length).length);
  assert.equal(t.metPlekken.n, M.selectie.telling.metOpenPlekken);
  assert.equal(t.plekken.n, plekken.length);
  assert.equal(t.meetwaarden.n, M.telling.perSoort.meetwaarde);
  assert.equal(t.meetwaarden.grootheden, M.telling.grootheden);
  assert.equal(t.gecontroleerd.n, M.voorstellen.filter((v) => v.waarde && v.controles.citaatInBron === true).length);
  assert.equal(t.goedgekeurd.n, 0, 'de opname zelf heeft nog geen oordelen');
  // de aantallen die de opdracht noemt, nageteld op deze opname
  assert.deepEqual([t.bibliotheek.n, t.gekozen.n, t.metPlekken.n, t.plekken.n, t.meetwaarden.n, t.meetwaarden.grootheden, t.gecontroleerd.n], [119, 46, 22, 36, 21, 14, 12]);
});

test('trechter telt goedkeuringen live uit de browserstaat', () => {
  const ids = M.voorstellen.filter((v) => v.waarde && v.controles.citaatInBron).map((v) => v.id);
  const acties = [
    { type: 'oordeel', voorstelId: ids[0], oordeel: 'akkoord', door: DOOR, op: OP },
    { type: 'oordeel', voorstelId: ids[1], oordeel: 'akkoord', door: DOOR, op: OP },
    { type: 'oordeel', voorstelId: ids[2], oordeel: 'afgewezen', reden: 'past niet', door: DOOR, op: OP },
  ];
  const { meetbaar, toegepast, overgeslagen } = P.pasActiesToe(OPNAME, acties, kern);
  assert.equal(toegepast.length, 3);
  assert.equal(overgeslagen.length, 0);
  const g = P.trechter(OPNAME, meetbaar).find((s) => s.k === 'goedgekeurd');
  assert.equal(g.n, 2);
  assert.match(g.detail, /1 afgewezen/);
  assert.equal(OPNAME.meetbaar.voorstellen.every((v) => v.beoordeling.status === 'open'), true, 'de opname zelf blijft ongewijzigd');
});

test('acties die de kern weigert, worden overgeslagen en gemeld', () => {
  const geen = M.voorstellen.find((v) => !v.waarde).id;
  const acties = [
    { type: 'oordeel', voorstelId: geen, oordeel: 'akkoord', door: DOOR, op: OP },
    { type: 'oordeel', voorstelId: geen, oordeel: 'andere-waarde', waarde: '24 uur', door: DOOR, op: OP },
    { type: 'oordeel', voorstelId: 'voorstel:bestaat-niet', oordeel: 'akkoord', door: DOOR, op: OP },
    { type: 'profiel', doel: 'SOV-3', niveau: 4, reden: '', door: DOOR, op: OP },
    { type: 'iets' },
  ];
  const r = P.pasActiesToe(OPNAME, acties, kern);
  assert.equal(r.toegepast.length, 0);
  assert.equal(r.overgeslagen.length, 5);
  assert.match(r.overgeslagen[1].fout, /reden/);
});

test('andere waarde met reden geeft het label "aangepast door ambtenaar" in het PvE', () => {
  const v = M.voorstellen.find((x) => x.id === 'voorstel:meldtermijn-incident');
  const { meetbaar } = P.pasActiesToe(OPNAME, [{ type: 'oordeel', voorstelId: v.id, oordeel: 'andere-waarde', waarde: '12 uur', reden: 'eigen beleid', door: DOOR, op: OP }], kern);
  const pve = kern.maakMeetbaarPve(meetbaar);
  const p = pve.clausules.flatMap((c) => c.plekken).find((x) => x.voorstelId === v.id);
  assert.equal(p.label, 'aangepast door ambtenaar');
  assert.equal(p.ingevuld, true);
});

test('niveau aanpassen met wijzigProfiel: alleen met reden, zichtbaar in het profiel', () => {
  const { meetbaar, overgeslagen } = P.pasActiesToe(OPNAME, [{ type: 'profiel', doel: 'SOV-3', niveau: 4, reden: 'BIA: kernproces', door: DOOR, op: OP }], kern);
  assert.equal(overgeslagen.length, 0);
  assert.equal(meetbaar.profiel['SOV-3'].niveau, 4);
  assert.equal(meetbaar.profiel['SOV-3'].herkomst, 'aangepast door ambtenaar');
  assert.equal(meetbaar.profiel['SOV-3'].geschiedenis.at(-1).reden, 'BIA: kernproces');
  assert.ok(meetbaar.log.some((l) => /niet-gedraaid: Octavians selectie/.test(l.uitkomst)));
});

test('grootheden: een kaart per voorstel, met spoor, passages en de waarde gemarkeerd in het citaat', () => {
  const gs = P.grootheden(OPNAME, M);
  assert.equal(gs.length, M.voorstellen.length);
  for (const g of gs) {
    assert.ok(g.aanroep, `spoor ontbreekt voor ${g.id}`);
    assert.equal(g.passages.length, M.voorstellen.find((v) => v.id === g.id).passageIds.length);
    if (g.waarde && g.controles.waardeInCitaat) assert.ok(g.citaatDelen.some((d) => d.m), `waarde niet gemarkeerd in ${g.id}`);
    if (g.citaat) assert.equal(g.citaatDelen.map((d) => d.t).join(''), g.citaat);
    if (!g.waarde) assert.ok(g.toelichting, `geen reden van het model bij ${g.id}`);
  }
  const da = gs.find((g) => g.bron?.bronId === 'data-act');
  assert.equal(da.bronSoort, 'wet');
  assert.equal(da.zekerheid, 95);
  assert.match(da.bron.plaats, /art\. 25/);
  assert.equal(gs.find((g) => g.bron?.soort === 'inkoper').bronSoort, 'document van de inkoper');
  // in deze opname staat Hilversum (precedent) alleen als alternatief, nooit bovenaan: inkoper, wet en norm gaan voor
  const precedent = gs.flatMap((g) => g.alternatieven).find((a) => a.bron?.soort === 'aanbesteding');
  assert.equal(precedent.bronSoort, 'precedent');
});

test('redeneerboom: elke clausule en elke open plek staat erin, met een keten tot het oordeel', () => {
  const b = P.boomModel(OPNAME, M);
  assert.equal(b.clausules.length, M.clausules.length);
  assert.equal(b.aantalPlekken, plekken.length);
  assert.ok(b.clausules.some((c) => !c.plekken.length), 'ook clausules zonder open plek');
  for (const c of b.clausules) {
    for (const p of c.plekken) {
      assert.equal(p.keten[0].stap, 'Soort');
      assert.equal(p.keten[0].wie, 'regel');
      for (const s of p.keten) assert.ok(Object.keys(P.WIE).includes(s.wie));
      if (p.soort === 'meetwaarde') {
        assert.deepEqual(p.keten.map((s) => s.stap).filter((s) => ['Grootheid', 'Passages', 'Voorstel', 'Zekerheid', 'Oordeel'].includes(s)), ['Grootheid', 'Passages', 'Voorstel', 'Zekerheid', 'Oordeel']);
        assert.equal(p.keten.at(-1).wie, 'ambtenaar');
      }
    }
  }
  const vaag = b.clausules.reduce((t, c) => t + c.vaag.length, 0);
  assert.equal(vaag, M.vaag.length);
});

test('redeneerboom toont het oordeel live uit de browserstaat', () => {
  const { meetbaar } = P.pasActiesToe(OPNAME, [{ type: 'oordeel', voorstelId: 'voorstel:beschikbaarheid', oordeel: 'akkoord', door: DOOR, op: OP }], kern);
  const b = P.boomModel(OPNAME, meetbaar);
  const p = b.clausules.find((c) => c.id === 'beschikbaarheid').plekken[0];
  assert.match(p.keten.at(-1).tekst, /^akkoord/);
});

test('PvE: elke plektekst wordt teruggevonden in de definitieve tekst (markering)', () => {
  for (const acties of [[], [{ type: 'oordeel', voorstelId: 'voorstel:hersteltijd', oordeel: 'akkoord', door: DOOR, op: OP }]]) {
    const { meetbaar } = P.pasActiesToe(OPNAME, acties, kern);
    const w = P.pveWeergave(kern.maakMeetbaarPve(meetbaar));
    assert.equal(w.length, M.clausules.length);
    let gevonden = 0;
    for (const c of w) {
      for (const [i, l] of c.leden.entries()) {
        assert.equal(l.gemist.length, 0, `${c.id} lid ${i + 1}: ${l.gemist.map((p) => p.tekst).join(' | ')}`);
        assert.equal(l.delen.map((d) => d.t).join(''), c.tekst[i]);
        gevonden += l.gevonden;
      }
    }
    assert.equal(gevonden, plekken.length);
  }
});

test('swimlane-cijfers en "wat ontbreekt nog" komen uit de opname', () => {
  const c = P.swimlaneCijfers(OPNAME);
  assert.equal(c.gekozen + c.afgevallen, c.bibliotheek);
  assert.equal(c.afvallersPerRegel.reduce((t, [, n]) => t + n, 0), c.afgevallen);
  assert.equal(c.metSov, M.clausules.filter((x) => x.sov.length).length);
  const o = P.ontbreekt(OPNAME, M);
  assert.equal(o.geenWaarde.length, M.voorstellen.filter((v) => !v.waarde).length);
  assert.equal(o.vaag.length, M.vaag.length);
  assert.equal(o.beleidskeuzes.length, M.telling.perSoort.beleidskeuze);
  assert.equal(o.bewijsregels.reduce((t, b) => t + b.aantal, 0), M.clausules.length);
  assert.ok(o.dekking.some((d) => d.status === 'niet gedekt'));
});

// ---------------------------------------------------------------------------------------------
// Metis: kansen als signaal. De verwachte getallen komen uit de opgenomen run.

const kaartVan = (id, m = M) => P.grootheden(OPNAME, m).find((g) => g.id === id);

test('Metis: kans per kandidaat met de rondes, in Nederlandse notatie', () => {
  assert.equal(P.kansTekst(0.206), '0,21');
  assert.equal(P.kansTekst(undefined), 'n.v.t.');
  const b = kaartVan('voorstel:beschikbaarheid');
  assert.equal(b.metisKans.tekst, '0,90');
  assert.match(b.metisKans.rondes, /0,93 en 0,88; spreiding 0,05/);
  assert.deepEqual(b.alternatieven.map((a) => a.metisKans.tekst), ['0,57', '0,96']);
  assert.match(kaartVan('voorstel:geheimhoudingsduur').metisKans.rondes, /één ronde/);
  const zonder = kaartVan('voorstel:meldtermijn-zeggenschap');
  assert.equal(zonder.metisKans, null);
  assert.deepEqual(zonder.vlaggen, []);
  assert.ok(zonder.metisReden);
  for (const g of P.grootheden(OPNAME, M)) assert.equal(g.metisSpoor.length, M.voorstellen.find((v) => v.id === g.id).signalen.aanroepen ?? 0, g.id);
});

test('Metis: de vlaggen van de drie gevlagde voorstellen', () => {
  const gevlagd = Object.fromEntries(P.grootheden(OPNAME, M).filter((g) => g.vlaggen.length).map((g) => [g.id, g.vlaggen.map((v) => v.code)]));
  assert.deepEqual(gevlagd, {
    'voorstel:storingsdienst': ['past-twijfel', 'alternatief-past-beter'],
    'voorstel:exporttermijn': ['past-twijfel', 'wisselvallig'],
    'voorstel:overgangsperiode-sanctie': ['past-twijfel'],
  });
  const st = kaartVan('voorstel:storingsdienst');
  assert.equal(st.metisKans.tekst, '0,21');
  assert.equal(st.alternatieven[0].metisKans.tekst, '0,87');
  assert.equal(st.alternatieven[0].pastBeter, true);
  const da = kaartVan('voorstel:overgangsperiode-sanctie');
  assert.equal(da.zekerheid, 95, 'Metis verandert de zekerheid niet');
  assert.equal(da.metisKans.tekst, '0,34');
  const exp = kaartVan('voorstel:exporttermijn');
  assert.equal(exp.metisKans.tekst, '0,41');
  assert.match(exp.metisKans.rondes, /spreiding 0,54/);
  const o = P.ontbreekt(OPNAME, M);
  assert.equal(o.metis.voorbeelden.length, 3);
  assert.equal(o.metis.voorbeelden.find((x) => x.id === da.id).eneKandidaat, true);
  assert.ok(o.metis.punten.some((x) => /niet gekalibreerd/.test(x)));
  const t = P.trechter(OPNAME, M).find((s) => s.k === 'gecontroleerd');
  assert.equal(t.n, 12);
  assert.match(t.detail, /3 gevlagd door Metis \(signaal, beslist niets\)/);
});

test('Metis: "eerst beoordelen" zet storingsdienst bovenaan; de regeltabel blijft de standaard', () => {
  const gs = P.grootheden(OPNAME, M);
  assert.deepEqual(P.sorteerGrootheden(gs, M).map((g) => g.id), M.voorstellen.map((v) => v.id));
  const m = P.sorteerGrootheden(gs, M, 'metis');
  assert.deepEqual(m.map((g) => g.id), M.beoordelingsvolgorde.ids);
  assert.equal(m[0].id, 'voorstel:storingsdienst');
  assert.deepEqual(gs.map((g) => g.id), M.voorstellen.map((v) => v.id), 'de invoer is niet verschoven');
});

test('Metis: een gekozen alternatief laat zijn kans zien in de keten en in het PvE; een eigen waarde niet', () => {
  const id = 'voorstel:storingsdienst';
  const keten = (m) => P.boomModel(OPNAME, m).clausules.flatMap((c) => c.plekken).find((p) => p.keten.some((s) => s.tekst === kaartVan(id).naam)).keten;
  const pvePlek = (m) => kern.maakMeetbaarPve(m).clausules.flatMap((c) => c.plekken).find((p) => p.voorstelId === id);

  const open = keten(M);
  assert.deepEqual(open.map((s) => s.stap).slice(-3), ['Zekerheid', 'Metis', 'Oordeel']);
  assert.equal(open.at(-2).wie, 'metis');
  assert.match(open.at(-2).tekst, /^kans 0,21 dat de waarde past/);
  assert.equal(P.pveSignalen([pvePlek(M)])[0].tekst, 'zekerheid 85% volgens regel · kans volgens Metis 0,21');

  const { meetbaar, overgeslagen } = P.pasActiesToe(OPNAME, [P.actieAlternatief(M, id, 0, DOOR, OP)], kern);
  assert.equal(overgeslagen.length, 0);
  assert.match(keten(meetbaar).at(-1).detail, /kans volgens Metis voor dit alternatief 0,87/);
  assert.equal(pvePlek(meetbaar).metisKans, 0.87);
  const [regel] = P.pveSignalen([pvePlek(meetbaar)], meetbaar.voorstellen);
  assert.equal(regel.naam, 'Bereikbaarheid storingsdienst');
  assert.match(regel.tekst, /kans volgens Metis 0,87/);

  const eigen = P.pasActiesToe(OPNAME, [{ type: 'oordeel', voorstelId: id, oordeel: 'andere-waarde', waarde: '24/7', reden: 'eigen norm', door: DOOR, op: OP }], kern).meetbaar;
  assert.doesNotMatch(keten(eigen).at(-1).detail, /Metis/);
  assert.deepEqual(P.pveSignalen([pvePlek(eigen)]), []);
});

test('Metis wordt apart geteld: het taalmodel houdt zijn 14 aanroepen', () => {
  assert.equal(M.ai.aanroepen, 14);
  const f = P.feiten(OPNAME);
  assert.equal(f.aanroepen, 14);
  assert.equal(f.metis.aanroepen, 19);
  assert.equal(f.metis.aanroepen, OPNAME.spoor.metis.length);
  assert.equal(f.metis.invoerTokens, 10555);
  assert.equal(f.invoerTokens, M.ai.invoerTokens);
  const c = P.swimlaneCijfers(OPNAME);
  assert.deepEqual([c.aanroepen, c.metisAanroepen, c.metisGevlagd], [14, 19, 3]);
});

// ---------------------------------------------------------------------------------------------
// Metis per gekozen clausule en per afgevallen clausule (beide in de opname). Voor randgevallen een kopie zonder
// afvallerronde of met nagemaakte afvallerkansen, alleen in deze test.

test('Metis per clausule: telling per vlag klopt met de vlaggen op de clausules', () => {
  const x = P.clausulesMetis(OPNAME, M);
  assert.equal(x.clausules.length, 46);
  const tel = Object.fromEntries(x.perVlag.map((v) => [v.code, v.aantal]));
  assert.deepEqual(tel, { 'niet-toetsbaar': 4, maas: 10, uitsluiting: 5, 'mogelijk-niet-relevant': 3 });
  for (const [code, n] of Object.entries(tel)) assert.equal(x.clausules.filter((c) => c.vlaggen.some((v) => v.code === code)).length, n, code);
  for (const v of x.perVlag) assert.doesNotMatch(v.regel, /\d\.\d/, 'Nederlandse notatie');
  const a = x.clausules.find((c) => c.id === 'aansprakelijkheid');
  assert.deepEqual(a.kansen.map((k) => [k.id, k.tekst]).slice(0, 2), [['toetsbaar', '0,38'], ['maas', '0,74']]);
  assert.equal(a.spoor.vragen.length, 4);
  assert.ok(a.spoor.state.clausule.tekst.length);
  assert.ok(x.clausules.every((c) => c.spoor && c.kansen.length === 4));
  assert.equal(P.clausulesMetis(OPNAME, { ...M, metisClausules: undefined }), null);
  assert.equal(P.clausuleKansTekst(0.4996), '0,500', 'zoals de kern: net onder 0,5 niet als 0,50 tonen');
});

test('Metis per clausule: "alleen gevlagd" houdt de 18 gevlagde clausules over', () => {
  const alle = P.clausulesMetis(OPNAME, M).clausules;
  const g = P.filterClausules(alle, 'gevlagd');
  assert.equal(g.length, 18);
  assert.equal(g.length, M.metisClausules.gevlagd);
  const codes = (id) => g.find((c) => c.id === id)?.vlaggen.map((v) => v.code);
  assert.deepEqual(codes('jurisdictie-3'), ['uitsluiting']);
  assert.deepEqual(codes('europese-jurisdictie-uitsluiting'), ['uitsluiting', 'mogelijk-niet-relevant']);
  assert.deepEqual(codes('prijs'), ['maas']);
  assert.deepEqual(codes('gunning-soevereiniteit'), ['mogelijk-niet-relevant']);
  assert.equal(P.filterClausules(alle).length, 46);
});

test('Metis per clausule: stap in de boom, detail in de trechter, aantallen ongewijzigd', () => {
  const b = P.boomModel(OPNAME, M);
  const c = b.clausules.find((x) => x.id === 'aansprakelijkheid');
  assert.equal(c.metisStap.wie, 'metis');
  assert.match(c.metisStap.tekst, /^toetsbaar 0,38 · maas 0,74 · .*: vlag niet toetsbaar, mogelijke maas$/);
  assert.ok(b.clausules.every((x) => x.metisStap));
  const t = P.trechter(OPNAME, M).find((s) => s.k === 'gekozen');
  assert.equal(t.n, 46);
  assert.match(t.detail, /18 van de 46 gekozen clausules gevlagd door Metis \(signaal\)/);
  assert.match(t.detail, /; 6 afgevallen clausules mogelijk gemist volgens Metis \(signaal\)$/);
  assert.equal(P.ontbreekt(OPNAME, M).metisClausules.length, 5);
  const z = zonderAfvallers();
  assert.doesNotMatch(P.trechter(z, z.meetbaar).find((s) => s.k === 'gekozen').detail, /mogelijk gemist/);
  assert.equal(P.ontbreekt(z, z.meetbaar).metisClausules.length, 4);
});

/** Een kopie van de opname zonder de afvallerronde, zoals vóór 9 dec. */
function zonderAfvallers() {
  const o = structuredClone(OPNAME);
  delete o.meetbaar.metisAfvallers;
  for (const a of o.meetbaar.selectie.afvallers) {
    delete a.metis;
    delete a.signalen;
  }
  o.meetbaar.log = o.meetbaar.log.filter((s) => !(s.wie === 'metis' && s.actie === 'afvaller'));
  delete o.spoor.metisAfvallers;
  return o;
}

test('afvallers zonder Metis-ronde: niets te tonen en niets weg', () => {
  const z = zonderAfvallers();
  assert.deepEqual(P.afvallersMetis(z), { beschikbaar: false, beoordeeld: 0, nietBeoordeeld: 0, mogelijkGemist: 0 });
  const s = P.selectie(z);
  assert.equal(P.filterAfvallers(s.afvallers), s.afvallers);
  assert.equal(P.afvallerStap(z.meetbaar.selectie.afvallers[0]), null);
  assert.equal('metisAfvallerAanroepen' in P.swimlaneCijfers(z), false);
  assert.deepEqual(P.feiten(z).metisRondes.map((r) => r.k), ['waarden', 'clausules']);
});

test('afvallers in de opname: 42 met een kans, 31 op niveau overgeslagen, 6 mogelijk gemist', () => {
  assert.deepEqual(P.afvallersMetis(OPNAME), { beschikbaar: true, beoordeeld: 42, nietBeoordeeld: 31, mogelijkGemist: 6 });
  const s = P.selectie(OPNAME);
  const f = P.filterAfvallers(s.afvallers, 'gemist');
  const ids = f.flatMap((g) => g.redenen.flatMap((r) => r.items.map((a) => a.id))).sort();
  assert.deepEqual(ids, ['ict-ai-geen-training', 'ict-leverancier-supply', 'keten-3', 'ketenafhankelijkheid-laag', 'rijk-geheimhouding-belasting', 'soc-beroepsgeheim']);
  assert.equal(s.afvallers.reduce((t, g) => t + g.aantal, 0), 73, 'het filter verandert de selectie niet');
  for (const a of M.selectie.afvallers) {
    if (a.regel === 'R-NIVEAU') assert.equal(P.afvallerStap(a).tekst, 'niet voorgelegd', a.id);
    else assert.ok(P.afvallerSpoor(OPNAME, a.id), a.id);
  }
  const sup = M.selectie.afvallers.find((a) => a.id === 'ict-leverancier-supply');
  assert.match(P.afvallerStap(sup).tekst, /^relevant 0,7\d: vlag mogelijk gemist$/);
  assert.match(P.afvallerSignaal(sup).mogelijkGemist.uitleg, /^De regel R-TENDER liet deze clausule weg: .* De regel beslist; bespreek het als de reden niet klopt\.$/);
  assert.equal(M.metisAfvallers.aanroepen, OPNAME.spoor.metisAfvallers.length);
  const c = P.swimlaneCijfers(OPNAME);
  assert.deepEqual([c.metisAfvallerAanroepen, c.metisAfvallersGemist], [42, 6]);
});

function metAfvallers() {
  const o = zonderAfvallers();
  const afv = o.meetbaar.selectie.afvallers;
  const tender = afv.filter((a) => a.regel === 'R-TENDER');
  const niveau = afv.find((a) => a.regel === 'R-NIVEAU');
  Object.assign(tender[0], { metis: { relevant: 0.81 }, signalen: { bron: 'metis', vlaggen: [{ code: 'mogelijk-gemist', kans: 0.81, uitleg: 'Bespreek het.' }] } });
  Object.assign(tender[1], { metis: { relevant: 0.12 }, signalen: { bron: 'metis', vlaggen: [] } });
  Object.assign(niveau, { signalen: { bron: 'niet-gedraaid', vlaggen: [], reden: 'R-NIVEAU: vervangen door een andere variant.' } });
  o.meetbaar.metisAfvallers = { beschikbaar: true, model: 'metis', aanroepen: 2, invoerTokens: 900, energieWh: 0.02, fouten: 0, gesignaleerd: 2, gevlagd: 1 };
  o.spoor.metisAfvallers = [{ afvallerId: tender[0].id, state: {}, vragen: [], antwoorden: [{ id: 'relevant', kans: 0.81 }] }];
  return { o, gemist: tender[0], niet: tender[1], niveau };
}

test('afvallers met Metis (synthetisch): kans, vlag mogelijk-gemist, filter, boom en trechter', () => {
  const { o, gemist, niet, niveau } = metAfvallers();
  assert.deepEqual(P.afvallersMetis(o), { beschikbaar: true, beoordeeld: 2, nietBeoordeeld: 1, mogelijkGemist: 1 });
  const s = P.selectie(o);
  const f = P.filterAfvallers(s.afvallers, 'gemist');
  assert.deepEqual(f.map((g) => [g.regel, g.aantal]), [['R-TENDER', 1]]);
  assert.deepEqual(f[0].redenen.flatMap((r) => r.items.map((a) => a.id)), [gemist.id]);
  assert.equal(s.afvallers.reduce((t, g) => t + g.aantal, 0), s.afgevallen, 'het filter verandert de selectie niet');
  assert.equal(P.afvallerSignaal(gemist).kans, '0,81');
  assert.equal(P.afvallerSignaal(niet).mogelijkGemist, null);
  assert.match(P.afvallerStap(gemist).tekst, /^relevant 0,81: vlag mogelijk gemist$/);
  assert.equal(P.afvallerStap(niveau).tekst, 'niet voorgelegd');
  assert.match(P.afvallerStap(niveau).detail, /R-NIVEAU/);
  assert.ok(P.afvallerSpoor(o, gemist.id));
  assert.equal(P.afvallerSpoor(o, niet.id), null);
  const t = P.trechter(o, o.meetbaar).find((x) => x.k === 'gekozen');
  assert.equal(t.n, 46);
  assert.match(t.detail, /1 afgevallen clausules mogelijk gemist volgens Metis/);
  assert.equal(P.ontbreekt(o, o.meetbaar).metisClausules.length, 5);
  const c = P.swimlaneCijfers(o);
  assert.deepEqual([c.metisAfvallerAanroepen, c.metisAfvallersGemist], [2, 1]);
});

test('Metis: het verbruik van de drie rondes blijft apart', () => {
  const { o } = metAfvallers();
  const f = P.feiten(o);
  assert.deepEqual(f.metisRondes.map((r) => [r.k, r.aanroepen, r.invoerTokens]), [['waarden', 19, 10555], ['clausules', 46, 36618], ['afvallers', 2, 900]]);
  assert.equal(f.aanroepen, 14);
  assert.equal(f.metis.aanroepen, 19);
  assert.deepEqual(P.feiten(OPNAME).metisRondes.map((r) => [r.k, r.aanroepen, r.invoerTokens]), [['waarden', 19, 10555], ['clausules', 46, 36618], ['afvallers', 42, 11761]]);
  assert.equal(M.metisClausules.aanroepen, OPNAME.spoor.metisClausules.length);
  const c = P.swimlaneCijfers(OPNAME);
  assert.deepEqual([c.aanroepen, c.metisAanroepen, c.metisClausuleAanroepen, c.metisClausulesGevlagd], [14, 19, 46, 18]);
});

// ---------------------------------------------------------------------------------------------
// Alternatieven: de huidige opname heeft dit veld nog niet. Een kleine nagemaakte opname, ALLEEN in deze test.

function miniOpname() {
  const lid = 'Leverancier herstelt binnen [INVULLEN: aantal] uur.';
  const start = lid.indexOf('[INVULLEN');
  const eind = lid.indexOf(']', start) + 1;
  const bronA = { bronId: 'norm-a', titel: 'Norm A', plaats: 'p. 1', passageId: 'norm-a#1', soort: 'norm' };
  const bronB = { bronId: 'prec-b', titel: 'Aanbesteding B', plaats: 'p. 9', passageId: 'prec-b#4', soort: 'aanbesteding' };
  const open = { status: 'open', waarde: null, reden: null, door: null, op: null, label: null, geschiedenis: [] };
  return {
    versie: 'proeflab-meetbaar-1',
    gemaakt: '2026-12-10T08:00:00.000Z',
    mock: true,
    casusId: 'mini',
    meetbaar: {
      versie: kern.versie,
      casus: { naam: 'Mini', organisatie: 'Testgemeente', niveau: 3, voorbeeld: true, inkoperDocumenten: [] },
      profiel: kern.maakNiveauprofiel({ selectie: { niveau: 3 } }),
      selectie: { bibliotheek: { aantal: 2 }, telling: {}, afvallers: [{ id: 'x', titel: 'X', regel: 'R-NIVEAU', groep: 'g', reden: 'te hoog' }] },
      clausules: [{
        id: 'herstel', titel: 'Herstel', hoofdstuk: 'Algemeen', soortRegel: 'uitvoeringsvoorwaarde', sov: [], vorm: null,
        bewijs: 'rapportage', moment: 'jaarlijks tijdens uitvoering', bewijsRegel: 'service-levels', bronClausule: null,
        tekst: [lid],
        openPlekken: [{ nr: 1, lid: 0, label: 'aantal', start, eind, soort: 'meetwaarde', regel: 'meet-hersteltijd', grootheid: 'hersteltijd',
          eenheid: { vorm: 'getal', eenheden: ['uur'] }, voorstelId: 'voorstel:hersteltijd', waarde: '8', herkomst: 'voorstel taalmodel met citaat', status: 'voorgesteld', wie: 'ambtenaar' }],
      }],
      voorstellen: [{
        id: 'voorstel:hersteltijd', grootheid: 'hersteltijd', naam: 'Hersteltijd', eenheid: 'uur', waarde: '8 uur',
        citaat: 'De dienst is binnen 8 uur hersteld na een verstoring.', bron: bronA,
        controles: { citaatInBron: true, waardeInCitaat: true }, zekerheid: 85, zekerheidRegel: 'Norm noemt de waarde (85%)', label: null,
        toelichting: 'norm', gebruiktIn: [{ clausuleId: 'herstel', plekNr: 1 }], passageIds: ['norm-a#1', 'prec-b#4'], status: 'voorgesteld',
        alternatieven: [
          { waarde: '4 uur', eenheid: 'uur', citaat: 'Storingen worden binnen 4 uur verholpen door de leverancier.', bron: bronB,
            controles: { citaatInBron: true, waardeInCitaat: true }, zekerheid: 55, zekerheidRegel: 'Precedent in 1 andere aanbesteding (55%)', toelichting: 'precedent' },
          { waarde: '', citaat: 'leeg alternatief telt niet mee' },
        ],
        beoordeling: open,
      }],
      vaag: [],
      dekking: [],
      telling: {},
      log: [],
      ai: { model: 'mock', aanroepen: 1 },
      duurMs: 1,
    },
    spoor: { systeem: 's', aanroepen: [{ voorstelId: 'voorstel:hersteltijd', gebruiker: 'g', antwoord: 'a' }], passages: {} },
  };
}

test('alternatieven: getoond onder het voorstel, alleen met een waarde', () => {
  const o = miniOpname();
  const [g] = P.grootheden(o, o.meetbaar);
  assert.equal(g.alternatieven.length, 1);
  assert.equal(g.alternatieven[0].waarde, '4 uur');
  assert.equal(g.alternatieven[0].bronSoort, 'precedent');
  assert.ok(g.alternatieven[0].citaatDelen.some((d) => d.m && d.t === '4 uur'));
  // de echte opname: beschikbaarheid toont de BIA bovenaan en de GIBIT-standaard (98%) als alternatief
  const besch = P.grootheden(OPNAME, M).find((x) => x.grootheid === 'beschikbaarheid' || /beschikbaarheid/.test(x.id));
  assert.equal(besch.bron.soort, 'inkoper');
  assert.ok(besch.alternatieven.some((a) => a.bron?.bronId === 'gibit-2025' && a.waarde === '98%'));
});

test('alternatief kiezen telt als oordeel andere-waarde met reden "alternatief uit <bron>"', () => {
  const o = miniOpname();
  const actie = P.actieAlternatief(o.meetbaar, 'voorstel:hersteltijd', 0, DOOR, OP);
  assert.equal(actie.oordeel, 'andere-waarde');
  assert.equal(actie.waarde, '4 uur');
  assert.equal(actie.reden, 'alternatief uit Aanbesteding B, p. 9');
  const { meetbaar, overgeslagen } = P.pasActiesToe(o, [actie], kern);
  assert.equal(overgeslagen.length, 0);
  const v = meetbaar.voorstellen[0];
  assert.equal(v.beoordeling.status, 'andere-waarde');
  assert.equal(v.beoordeling.waarde, '4 uur');
  assert.equal(v.beoordeling.label, 'alternatief gekozen door ambtenaar');
  assert.equal(v.beoordeling.reden, 'alternatief uit Aanbesteding B, p. 9');
  assert.equal(v.beoordeling.bron.bronId, 'prec-b', 'de bron van het alternatief gaat mee');
  const pve = kern.maakMeetbaarPve(meetbaar);
  assert.equal(pve.clausules[0].tekst[0], 'Leverancier herstelt binnen 4 uur.');
  assert.equal(pve.clausules[0].plekken[0].label, 'alternatief gekozen door ambtenaar');
  assert.throws(() => P.actieAlternatief(o.meetbaar, 'voorstel:hersteltijd', 1, DOOR, OP), /geen alternatief/);
});

// ---------------------------------------------------------------------------------------------
// De pagina laadt de kern uit kern/: alles wat meetbaar.js nodig heeft, moet portable zijn.

test('de importketen van meetbaar.js blijft buiten node/ en worker/ en zonder node:-imports', () => {
  const src = path.join(hier, '../src');
  const gezien = new Set();
  const loop = (bestand) => {
    if (gezien.has(bestand)) return;
    gezien.add(bestand);
    const rel = path.relative(src, bestand);
    assert.ok(!rel.startsWith('node') && !rel.startsWith('worker') && !rel.startsWith('..'), `${rel} hoort niet in kern/`);
    const tekst = fs.readFileSync(bestand, 'utf8');
    for (const [, spec] of tekst.matchAll(/^\s*(?:import|export)\s[^'"]*?from\s+['"]([^'"]+)['"]/gm)) {
      assert.ok(spec.startsWith('.'), `${rel} importeert ${spec}`);
      loop(path.resolve(path.dirname(bestand), spec));
    }
  };
  loop(path.join(src, 'meetbaar.js'));
  assert.ok(gezien.size >= 5);
});

test('lokale server (npm run ui): serveert ui/ en kern/, nooit node/, worker/ of iets buiten ui/ en src/', async () => {
  const { bestandVoor } = await import('../scripts/serveer-ui.mjs');
  const src = path.join(hier, '../src');
  const ui = path.join(hier, '../ui');
  assert.equal(bestandVoor('/kern/meetbaar.js'), path.join(src, 'meetbaar.js'));
  assert.equal(bestandVoor('/kern/ai/json.js'), path.join(src, 'ai', 'json.js'));
  assert.equal(bestandVoor('/'), path.join(ui, 'index.html'));
  assert.equal(bestandVoor('/proef/proef.js?x=1'), path.join(ui, 'proef', 'proef.js'));
  for (const slecht of ['/kern/node/server.js', '/kern/worker/index.js', '/kern/../.env', '/kern/%2e%2e/package.json', '/../.env', '/%2e%2e/.env', '/kern/meetbaar.json', '/kern/.verborgen.js']) {
    const b = bestandVoor(slecht);
    assert.ok(b === null || (b.startsWith(ui + path.sep) && !b.includes(`${path.sep}.env`)), `${slecht} → ${b}`);
  }
});

test('hoofdserver (npm start): serveert /systeem/kern/ en blokkeert node/ en worker/', async () => {
  const { bestandVoor } = await import('../src/node/server.js');
  const src = path.join(hier, '../src');
  const ui = path.join(hier, '../ui');
  assert.equal(bestandVoor('/systeem/kern/meetbaar.js'), path.join(src, 'meetbaar.js'));
  assert.equal(bestandVoor('/systeem/kern/ai/json.js'), path.join(src, 'ai', 'json.js'));
  assert.equal(bestandVoor('/systeem/'), path.join(ui, 'index.html'));
  assert.equal(bestandVoor('/systeem/proef/proef.js'), path.join(ui, 'proef', 'proef.js'));
  for (const slecht of ['/systeem/kern/node/server.js', '/systeem/kern/worker/index.js', '/systeem/kern/../.env', '/systeem/../.env', '/%2e%2e/.env']) {
    assert.equal(bestandVoor(slecht), null, slecht);
  }
});
