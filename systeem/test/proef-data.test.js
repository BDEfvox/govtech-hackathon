// De datalogica van de Proef (ui/proef/proef-data.js): op de echte opname van de meetbaar-stroom en op kleine fixtures.
// De kernfuncties komen uit src/meetbaar.js, dezelfde code die de pagina in de browser uit kern/ laadt.
import { test } from 'node:test';
import { deepEqual, equal, ok, match, doesNotMatch, throws } from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import * as P from '../ui/proef/proef-data.js';
import * as kern from '../src/meetbaar.js';
import { SYSTEEM, lees, velden } from './hulp.js';

const OPNAME = lees('ui/proef/meetbaar-zaaksysteem-saas.json');
const M = OPNAME.meetbaar;
const plekken = M.clausules.flatMap((c) => c.openPlekken);
const OP = '2026-12-10T09:00:00.000Z';
const DOOR = 'ambtenaar (test)';
const oordeel = (voorstelId, uitspraak, extra) => ({ type: 'oordeel', voorstelId, oordeel: uitspraak, door: DOOR, op: OP, ...extra });
const profiel = (reden) => ({ type: 'profiel', doel: 'SOV-3', niveau: 4, reden, door: DOOR, op: OP });
const trechterStap = (k, opname = OPNAME, m = opname.meetbaar) => P.trechter(opname, m).find((s) => s.k === k);

test('opname en kern worden gecontroleerd', () => {
  equal(P.controleerOpname(OPNAME), OPNAME);
  throws(() => P.controleerOpname({ versie: 'x' }), P.ProefFout);
  throws(() => P.controleerKern({}), /beoordeelVoorstel/);
  equal(P.controleerKern(kern), kern);
});

test('feiten komen uit de opname: echte run, model, aanroepen, tokens', () => {
  const f = P.feiten(OPNAME);
  equal(f.mock, false);
  equal(f.voorbeeld, true);
  equal(f.model, M.ai.model);
  equal(f.aanroepen, M.ai.aanroepen);
  equal(f.aanroepen, OPNAME.spoor.aanroepen.length);
  equal(f.invoerTokens, M.ai.invoerTokens);
  equal(f.uitvoerTokens, M.ai.uitvoerTokens);
  equal(f.duurMs, M.duurMs);
});

test('casusvelden en het profiel uit de prompt (OPDRACHT) staan in de opname', () => {
  const c = P.casusVelden(OPNAME);
  ok(c.velden.some(([k, v]) => k === 'Naam' && v === M.casus.naam));
  equal(c.opdracht.naam, M.casus.naam);
  equal(c.ingevuld.length, plekken.filter((p) => (p.soort === 'aanbestedingsfeit' || p.soort === 'profielkeuze') && p.waarde).length);
});

test('document van de inkoper: tekst uit de passages in het spoor, volledig volgens de log', () => {
  const [d] = P.inkoperDocumenten(OPNAME);
  equal(d.bronId, 'inkoper:1');
  match(d.titel, /voorbeelddocument, door het team opgesteld/);
  velden(d, { 'delen.length': d.gemeldePassages, volledig: true });
  match(d.tekst, /99,5 procent per maand/);
  ok(d.tekst.indexOf('## 1. Proces') < d.tekst.indexOf('## 2.'), 'delen staan in volgorde');
});

test('selectie: gekozen + afvallers = bibliotheek; afvallers per regel met reden', () => {
  const s = P.selectie(OPNAME);
  velden(s, { gekozen: M.clausules.length, afgevallen: M.selectie.afvallers.length });
  equal(s.gekozen + s.afgevallen, s.bibliotheek);
  equal(s.bibliotheek, M.selectie.bibliotheek.aantal);
  equal(s.afvallers.reduce((t, a) => t + a.aantal, 0), s.afgevallen);
  for (const a of s.afvallers) for (const r of a.redenen) ok(r.reden && r.items.every((x) => x.regel === a.regel));
  equal(s.gekozenPerHoofdstuk.reduce((t, h) => t + h.clausules.length, 0), s.gekozen);
});

test('open plekken: alle plekken, per soort, elk met een uitkomst', () => {
  const op = P.openPlekken(M);
  equal(op.totaal, plekken.length);
  equal(op.totaal, M.telling.openPlekken);
  for (const [soort, n] of Object.entries(M.telling.perSoort)) equal(op.groepen.find((g) => g.soort === soort).plekken.length, n);
  equal(Object.values(op.perUitkomst).reduce((a, b) => a + b, 0), op.totaal);
  equal(op.perUitkomst.code, plekken.filter((p) => p.status === 'ingevuld').length);
  equal(op.perUitkomst.voorstel, plekken.filter((p) => p.status === 'voorgesteld').length);
  equal(op.perUitkomst.inschrijver, plekken.filter((p) => p.soort === 'inschrijver').length);
});

test('trechter: elk aantal berekend uit de opname', () => {
  const t = Object.fromEntries(P.trechter(OPNAME, M).map((s) => [s.k, s]));
  velden(t, { 'bibliotheek.n': M.selectie.bibliotheek.aantal, 'gekozen.n': M.clausules.length });
  equal(t.metPlekken.n, M.clausules.filter((c) => c.openPlekken.length).length);
  velden(t, {
    'metPlekken.n': M.selectie.telling.metOpenPlekken, 'plekken.n': plekken.length,
    'meetwaarden.n': M.telling.perSoort.meetwaarde, 'meetwaarden.grootheden': M.telling.grootheden,
  });
  equal(t.gecontroleerd.n, M.voorstellen.filter((v) => v.waarde && v.controles.citaatInBron === true).length);
  equal(t.goedgekeurd.n, 0, 'de opname zelf heeft nog geen oordelen');
  // de aantallen die de opdracht noemt, nageteld op deze opname
  deepEqual([t.bibliotheek.n, t.gekozen.n, t.metPlekken.n, t.plekken.n, t.meetwaarden.n, t.meetwaarden.grootheden, t.gecontroleerd.n], [119, 46, 22, 36, 21, 14, 12]);
});

test('trechter telt goedkeuringen live uit de browserstaat', () => {
  const ids = M.voorstellen.filter((v) => v.waarde && v.controles.citaatInBron).map((v) => v.id);
  const acties = [
    oordeel(ids[0], 'akkoord'),
    oordeel(ids[1], 'akkoord'),
    oordeel(ids[2], 'afgewezen', { reden: 'past niet' }),
  ];
  const { meetbaar, toegepast, overgeslagen } = P.pasActiesToe(OPNAME, acties, kern);
  equal(toegepast.length, 3);
  equal(overgeslagen.length, 0);
  const g = trechterStap('goedgekeurd', OPNAME, meetbaar);
  equal(g.n, 2);
  match(g.detail, /1 afgewezen/);
  equal(OPNAME.meetbaar.voorstellen.every((v) => v.beoordeling.status === 'open'), true, 'de opname zelf blijft ongewijzigd');
});

test('acties die de kern weigert, worden overgeslagen en gemeld', () => {
  const geen = M.voorstellen.find((v) => !v.waarde).id;
  const acties = [
    oordeel(geen, 'akkoord'),
    oordeel(geen, 'andere-waarde', { waarde: '24 uur' }),
    oordeel('voorstel:bestaat-niet', 'akkoord'),
    profiel(''),
    { type: 'iets' },
  ];
  const r = P.pasActiesToe(OPNAME, acties, kern);
  velden(r, { 'toegepast.length': 0, 'overgeslagen.length': 5 });
  match(r.overgeslagen[1].fout, /reden/);
});

test('andere waarde met reden geeft het label "aangepast door ambtenaar" in het PvE', () => {
  const v = M.voorstellen.find((x) => x.id === 'voorstel:meldtermijn-incident');
  const { meetbaar } = P.pasActiesToe(OPNAME, [oordeel(v.id, 'andere-waarde', { waarde: '12 uur', reden: 'eigen beleid' })], kern);
  const pve = kern.maakMeetbaarPve(meetbaar);
  const p = pve.clausules.flatMap((c) => c.plekken).find((x) => x.voorstelId === v.id);
  velden(p, { label: 'aangepast door ambtenaar', ingevuld: true });
});

test('niveau aanpassen met wijzigProfiel: alleen met reden, zichtbaar in het profiel', () => {
  const { meetbaar, overgeslagen } = P.pasActiesToe(OPNAME, [profiel('BIA: kernproces')], kern);
  equal(overgeslagen.length, 0);
  equal(meetbaar.profiel['SOV-3'].niveau, 4);
  equal(meetbaar.profiel['SOV-3'].herkomst, 'aangepast door ambtenaar');
  equal(meetbaar.profiel['SOV-3'].geschiedenis.at(-1).reden, 'BIA: kernproces');
  ok(meetbaar.log.some((l) => /niet-gedraaid: Octavians selectie/.test(l.uitkomst)));
});

test('grootheden: een kaart per voorstel, met spoor, passages en de waarde gemarkeerd in het citaat', () => {
  const gs = P.grootheden(OPNAME, M);
  equal(gs.length, M.voorstellen.length);
  for (const g of gs) {
    ok(g.aanroep, `spoor ontbreekt voor ${g.id}`);
    equal(g.passages.length, M.voorstellen.find((v) => v.id === g.id).passageIds.length);
    if (g.waarde && g.controles.waardeInCitaat) ok(g.citaatDelen.some((d) => d.m), `waarde niet gemarkeerd in ${g.id}`);
    if (g.citaat) equal(g.citaatDelen.map((d) => d.t).join(''), g.citaat);
    if (!g.waarde) ok(g.toelichting, `geen reden van het model bij ${g.id}`);
  }
  const da = gs.find((g) => g.bron?.bronId === 'data-act');
  velden(da, { bronSoort: 'wet', zekerheid: 95 });
  match(da.bron.plaats, /art\. 25/);
  equal(gs.find((g) => g.bron?.soort === 'inkoper').bronSoort, 'document van de inkoper');
  // in deze opname staat Hilversum (precedent) alleen als alternatief, nooit bovenaan: inkoper, wet en norm gaan voor
  const precedent = gs.flatMap((g) => g.alternatieven).find((a) => a.bron?.soort === 'aanbesteding');
  equal(precedent.bronSoort, 'precedent');
});

test('redeneerboom: elke clausule en elke open plek staat erin, met een keten tot het oordeel', () => {
  const b = P.boomModel(OPNAME, M);
  velden(b, { 'clausules.length': M.clausules.length, aantalPlekken: plekken.length });
  ok(b.clausules.some((c) => !c.plekken.length), 'ook clausules zonder open plek');
  for (const c of b.clausules) {
    for (const p of c.plekken) {
      equal(p.keten[0].stap, 'Soort');
      equal(p.keten[0].wie, 'regel');
      for (const s of p.keten) ok(Object.keys(P.WIE).includes(s.wie));
      if (p.soort === 'meetwaarde') {
        deepEqual(p.keten.map((s) => s.stap).filter((s) => ['Grootheid', 'Passages', 'Voorstel', 'Zekerheid', 'Oordeel'].includes(s)), ['Grootheid', 'Passages', 'Voorstel', 'Zekerheid', 'Oordeel']);
        equal(p.keten.at(-1).wie, 'ambtenaar');
      }
    }
  }
  const vaag = b.clausules.reduce((t, c) => t + c.vaag.length, 0);
  equal(vaag, M.vaag.length);
});

test('redeneerboom toont het oordeel live uit de browserstaat', () => {
  const { meetbaar } = P.pasActiesToe(OPNAME, [oordeel('voorstel:beschikbaarheid', 'akkoord')], kern);
  const b = P.boomModel(OPNAME, meetbaar);
  const p = b.clausules.find((c) => c.id === 'beschikbaarheid').plekken[0];
  match(p.keten.at(-1).tekst, /^akkoord/);
});

test('PvE: elke plektekst wordt teruggevonden in de definitieve tekst (markering)', () => {
  for (const acties of [[], [oordeel('voorstel:hersteltijd', 'akkoord')]]) {
    const { meetbaar } = P.pasActiesToe(OPNAME, acties, kern);
    const w = P.pveWeergave(kern.maakMeetbaarPve(meetbaar));
    equal(w.length, M.clausules.length);
    let gevonden = 0;
    for (const c of w) {
      for (const [i, l] of c.leden.entries()) {
        equal(l.gemist.length, 0, `${c.id} lid ${i + 1}: ${l.gemist.map((p) => p.tekst).join(' | ')}`);
        equal(l.delen.map((d) => d.t).join(''), c.tekst[i]);
        gevonden += l.gevonden;
      }
    }
    equal(gevonden, plekken.length);
  }
});

test('swimlane-cijfers en "wat ontbreekt nog" komen uit de opname', () => {
  const c = P.swimlaneCijfers(OPNAME);
  equal(c.gekozen + c.afgevallen, c.bibliotheek);
  equal(c.afvallersPerRegel.reduce((t, [, n]) => t + n, 0), c.afgevallen);
  equal(c.metSov, M.clausules.filter((x) => x.sov.length).length);
  const o = P.ontbreekt(OPNAME, M);
  equal(o.geenWaarde.length, M.voorstellen.filter((v) => !v.waarde).length);
  velden(o, { 'vaag.length': M.vaag.length, 'beleidskeuzes.length': M.telling.perSoort.beleidskeuze });
  equal(o.bewijsregels.reduce((t, b) => t + b.aantal, 0), M.clausules.length);
  ok(o.dekking.some((d) => d.status === 'niet gedekt'));
});

// ---------------------------------------------------------------------------------------------
// Metis: kansen als signaal. De verwachte getallen komen uit de opgenomen run.

const kaartVan = (id, m = M) => P.grootheden(OPNAME, m).find((g) => g.id === id);

test('Metis: kans per kandidaat met de rondes, in Nederlandse notatie', () => {
  equal(P.kansTekst(0.206), '0,21');
  equal(P.kansTekst(undefined), 'n.v.t.');
  const b = kaartVan('voorstel:beschikbaarheid');
  equal(b.metisKans.tekst, '0,90');
  match(b.metisKans.rondes, /0,93 en 0,88; spreiding 0,05/);
  deepEqual(b.alternatieven.map((a) => a.metisKans.tekst), ['0,57', '0,96']);
  match(kaartVan('voorstel:geheimhoudingsduur').metisKans.rondes, /één ronde/);
  const zonder = kaartVan('voorstel:meldtermijn-zeggenschap');
  velden(zonder, { metisKans: null, vlaggen: [] });
  ok(zonder.metisReden);
  for (const g of P.grootheden(OPNAME, M)) equal(g.metisSpoor.length, M.voorstellen.find((v) => v.id === g.id).signalen.aanroepen ?? 0, g.id);
});

test('Metis: de vlaggen van de drie gevlagde voorstellen', () => {
  const gevlagd = Object.fromEntries(P.grootheden(OPNAME, M).filter((g) => g.vlaggen.length).map((g) => [g.id, g.vlaggen.map((v) => v.code)]));
  deepEqual(gevlagd, {
    'voorstel:storingsdienst': ['past-twijfel', 'alternatief-past-beter'],
    'voorstel:exporttermijn': ['past-twijfel', 'wisselvallig'],
    'voorstel:overgangsperiode-sanctie': ['past-twijfel'],
  });
  const st = kaartVan('voorstel:storingsdienst');
  equal(st.metisKans.tekst, '0,21');
  equal(st.alternatieven[0].metisKans.tekst, '0,87');
  equal(st.alternatieven[0].pastBeter, true);
  const da = kaartVan('voorstel:overgangsperiode-sanctie');
  equal(da.zekerheid, 95, 'Metis verandert de zekerheid niet');
  equal(da.metisKans.tekst, '0,34');
  const exp = kaartVan('voorstel:exporttermijn');
  equal(exp.metisKans.tekst, '0,41');
  match(exp.metisKans.rondes, /spreiding 0,54/);
  const o = P.ontbreekt(OPNAME, M);
  equal(o.metis.voorbeelden.length, 3);
  equal(o.metis.voorbeelden.find((x) => x.id === da.id).eneKandidaat, true);
  ok(o.metis.punten.some((x) => /niet gekalibreerd/.test(x)));
  const t = trechterStap('gecontroleerd');
  equal(t.n, 12);
  match(t.detail, /3 gevlagd door Metis \(signaal, beslist niets\)/);
});

test('Metis: "eerst beoordelen" zet storingsdienst bovenaan; de regeltabel blijft de standaard', () => {
  const gs = P.grootheden(OPNAME, M);
  deepEqual(P.sorteerGrootheden(gs, M).map((g) => g.id), M.voorstellen.map((v) => v.id));
  const m = P.sorteerGrootheden(gs, M, 'metis');
  deepEqual(m.map((g) => g.id), M.beoordelingsvolgorde.ids);
  equal(m[0].id, 'voorstel:storingsdienst');
  deepEqual(gs.map((g) => g.id), M.voorstellen.map((v) => v.id), 'de invoer is niet verschoven');
});

test('Metis: een gekozen alternatief laat zijn kans zien in de keten en in het PvE; een eigen waarde niet', () => {
  const id = 'voorstel:storingsdienst';
  const keten = (m) => P.boomModel(OPNAME, m).clausules.flatMap((c) => c.plekken).find((p) => p.keten.some((s) => s.tekst === kaartVan(id).naam)).keten;
  const pvePlek = (m) => kern.maakMeetbaarPve(m).clausules.flatMap((c) => c.plekken).find((p) => p.voorstelId === id);

  const open = keten(M);
  deepEqual(open.map((s) => s.stap).slice(-3), ['Zekerheid', 'Metis', 'Oordeel']);
  equal(open.at(-2).wie, 'metis');
  match(open.at(-2).tekst, /^kans 0,21 dat de waarde past/);
  equal(P.pveSignalen([pvePlek(M)])[0].tekst, 'zekerheid 85% volgens regel · kans volgens Metis 0,21');

  const { meetbaar, overgeslagen } = P.pasActiesToe(OPNAME, [P.actieAlternatief(M, id, 0, DOOR, OP)], kern);
  equal(overgeslagen.length, 0);
  match(keten(meetbaar).at(-1).detail, /kans volgens Metis voor dit alternatief 0,87/);
  equal(pvePlek(meetbaar).metisKans, 0.87);
  const [regel] = P.pveSignalen([pvePlek(meetbaar)], meetbaar.voorstellen);
  equal(regel.naam, 'Bereikbaarheid storingsdienst');
  match(regel.tekst, /kans volgens Metis 0,87/);

  const eigen = P.pasActiesToe(OPNAME, [oordeel(id, 'andere-waarde', { waarde: '24/7', reden: 'eigen norm' })], kern).meetbaar;
  doesNotMatch(keten(eigen).at(-1).detail, /Metis/);
  deepEqual(P.pveSignalen([pvePlek(eigen)]), []);
});

test('Metis wordt apart geteld: het taalmodel houdt zijn 14 aanroepen', () => {
  equal(M.ai.aanroepen, 14);
  const f = P.feiten(OPNAME);
  equal(f.aanroepen, 14);
  equal(f.metis.aanroepen, 19);
  equal(f.metis.aanroepen, OPNAME.spoor.metis.length);
  equal(f.metis.invoerTokens, 10555);
  equal(f.invoerTokens, M.ai.invoerTokens);
  const c = P.swimlaneCijfers(OPNAME);
  deepEqual([c.aanroepen, c.metisAanroepen, c.metisGevlagd], [14, 19, 3]);
});

// ---------------------------------------------------------------------------------------------
// Metis per gekozen clausule en per afgevallen clausule (beide in de opname). Voor randgevallen een kopie zonder
// afvallerronde of met nagemaakte afvallerkansen, alleen in deze test.

test('Metis per clausule: telling per vlag klopt met de vlaggen op de clausules', () => {
  const x = P.clausulesMetis(OPNAME, M);
  equal(x.clausules.length, 46);
  const tel = Object.fromEntries(x.perVlag.map((v) => [v.code, v.aantal]));
  deepEqual(tel, { 'niet-toetsbaar': 4, maas: 10, uitsluiting: 5, 'mogelijk-niet-relevant': 3 });
  for (const [code, n] of Object.entries(tel)) equal(x.clausules.filter((c) => c.vlaggen.some((v) => v.code === code)).length, n, code);
  for (const v of x.perVlag) doesNotMatch(v.regel, /\d\.\d/, 'Nederlandse notatie');
  const a = x.clausules.find((c) => c.id === 'aansprakelijkheid');
  deepEqual(a.kansen.map((k) => [k.id, k.tekst]).slice(0, 2), [['toetsbaar', '0,38'], ['maas', '0,74']]);
  equal(a.spoor.vragen.length, 4);
  ok(a.spoor.state.clausule.tekst.length);
  ok(x.clausules.every((c) => c.spoor && c.kansen.length === 4));
  equal(P.clausulesMetis(OPNAME, { ...M, metisClausules: undefined }), null);
  equal(P.clausuleKansTekst(0.4996), '0,500', 'zoals de kern: net onder 0,5 niet als 0,50 tonen');
});

test('Metis per clausule: "alleen gevlagd" houdt de 18 gevlagde clausules over', () => {
  const alle = P.clausulesMetis(OPNAME, M).clausules;
  const g = P.filterClausules(alle, 'gevlagd');
  equal(g.length, 18);
  equal(g.length, M.metisClausules.gevlagd);
  const codes = (id) => g.find((c) => c.id === id)?.vlaggen.map((v) => v.code);
  deepEqual(codes('jurisdictie-3'), ['uitsluiting']);
  deepEqual(codes('europese-jurisdictie-uitsluiting'), ['uitsluiting', 'mogelijk-niet-relevant']);
  deepEqual(codes('prijs'), ['maas']);
  deepEqual(codes('gunning-soevereiniteit'), ['mogelijk-niet-relevant']);
  equal(P.filterClausules(alle).length, 46);
});

test('Metis per clausule: stap in de boom, detail in de trechter, aantallen ongewijzigd', () => {
  const b = P.boomModel(OPNAME, M);
  const c = b.clausules.find((x) => x.id === 'aansprakelijkheid');
  equal(c.metisStap.wie, 'metis');
  match(c.metisStap.tekst, /^toetsbaar 0,38 · maas 0,74 · .*: vlag niet toetsbaar, mogelijke maas$/);
  ok(b.clausules.every((x) => x.metisStap));
  const t = trechterStap('gekozen');
  equal(t.n, 46);
  match(t.detail, /18 van de 46 gekozen clausules gevlagd door Metis \(signaal\)/);
  match(t.detail, /; 6 afgevallen clausules mogelijk gemist volgens Metis \(signaal\)$/);
  equal(P.ontbreekt(OPNAME, M).metisClausules.length, 5);
  const z = zonderAfvallers();
  doesNotMatch(trechterStap('gekozen', z).detail, /mogelijk gemist/);
  equal(P.ontbreekt(z, z.meetbaar).metisClausules.length, 4);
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
  deepEqual(P.afvallersMetis(z), { beschikbaar: false, beoordeeld: 0, nietBeoordeeld: 0, mogelijkGemist: 0 });
  const s = P.selectie(z);
  equal(P.filterAfvallers(s.afvallers), s.afvallers);
  equal(P.afvallerStap(z.meetbaar.selectie.afvallers[0]), null);
  equal('metisAfvallerAanroepen' in P.swimlaneCijfers(z), false);
  deepEqual(P.feiten(z).metisRondes.map((r) => r.k), ['waarden', 'clausules']);
});

test('afvallers in de opname: 42 met een kans, 31 op niveau overgeslagen, 6 mogelijk gemist', () => {
  deepEqual(P.afvallersMetis(OPNAME), { beschikbaar: true, beoordeeld: 42, nietBeoordeeld: 31, mogelijkGemist: 6 });
  const s = P.selectie(OPNAME);
  const f = P.filterAfvallers(s.afvallers, 'gemist');
  const ids = f.flatMap((g) => g.redenen.flatMap((r) => r.items.map((a) => a.id))).sort();
  deepEqual(ids, ['ict-ai-geen-training', 'ict-leverancier-supply', 'keten-3', 'ketenafhankelijkheid-laag', 'rijk-geheimhouding-belasting', 'soc-beroepsgeheim']);
  equal(s.afvallers.reduce((t, g) => t + g.aantal, 0), 73, 'het filter verandert de selectie niet');
  for (const a of M.selectie.afvallers) {
    if (a.regel === 'R-NIVEAU') equal(P.afvallerStap(a).tekst, 'niet voorgelegd', a.id);
    else ok(P.afvallerSpoor(OPNAME, a.id), a.id);
  }
  const sup = M.selectie.afvallers.find((a) => a.id === 'ict-leverancier-supply');
  match(P.afvallerStap(sup).tekst, /^relevant 0,7\d: vlag mogelijk gemist$/);
  match(P.afvallerSignaal(sup).mogelijkGemist.uitleg, /^De regel R-TENDER liet deze clausule weg: .* De regel beslist; bespreek het als de reden niet klopt\.$/);
  equal(M.metisAfvallers.aanroepen, OPNAME.spoor.metisAfvallers.length);
  const c = P.swimlaneCijfers(OPNAME);
  deepEqual([c.metisAfvallerAanroepen, c.metisAfvallersGemist], [42, 6]);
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
  deepEqual(P.afvallersMetis(o), { beschikbaar: true, beoordeeld: 2, nietBeoordeeld: 1, mogelijkGemist: 1 });
  const s = P.selectie(o);
  const f = P.filterAfvallers(s.afvallers, 'gemist');
  deepEqual(f.map((g) => [g.regel, g.aantal]), [['R-TENDER', 1]]);
  deepEqual(f[0].redenen.flatMap((r) => r.items.map((a) => a.id)), [gemist.id]);
  equal(s.afvallers.reduce((t, g) => t + g.aantal, 0), s.afgevallen, 'het filter verandert de selectie niet');
  equal(P.afvallerSignaal(gemist).kans, '0,81');
  equal(P.afvallerSignaal(niet).mogelijkGemist, null);
  match(P.afvallerStap(gemist).tekst, /^relevant 0,81: vlag mogelijk gemist$/);
  equal(P.afvallerStap(niveau).tekst, 'niet voorgelegd');
  match(P.afvallerStap(niveau).detail, /R-NIVEAU/);
  ok(P.afvallerSpoor(o, gemist.id));
  equal(P.afvallerSpoor(o, niet.id), null);
  const t = trechterStap('gekozen', o);
  equal(t.n, 46);
  match(t.detail, /1 afgevallen clausules mogelijk gemist volgens Metis/);
  equal(P.ontbreekt(o, o.meetbaar).metisClausules.length, 5);
  const c = P.swimlaneCijfers(o);
  deepEqual([c.metisAfvallerAanroepen, c.metisAfvallersGemist], [2, 1]);
});

test('Metis: het verbruik van de drie rondes blijft apart', () => {
  const { o } = metAfvallers();
  const f = P.feiten(o);
  deepEqual(f.metisRondes.map((r) => [r.k, r.aanroepen, r.invoerTokens]), [['waarden', 19, 10555], ['clausules', 46, 36618], ['afvallers', 2, 900]]);
  velden(f, { aanroepen: 14, 'metis.aanroepen': 19 });
  deepEqual(P.feiten(OPNAME).metisRondes.map((r) => [r.k, r.aanroepen, r.invoerTokens]), [['waarden', 19, 10555], ['clausules', 46, 36618], ['afvallers', 42, 11761]]);
  equal(M.metisClausules.aanroepen, OPNAME.spoor.metisClausules.length);
  const c = P.swimlaneCijfers(OPNAME);
  deepEqual([c.aanroepen, c.metisAanroepen, c.metisClausuleAanroepen, c.metisClausulesGevlagd], [14, 19, 46, 18]);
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
  equal(g.alternatieven.length, 1);
  equal(g.alternatieven[0].waarde, '4 uur');
  equal(g.alternatieven[0].bronSoort, 'precedent');
  ok(g.alternatieven[0].citaatDelen.some((d) => d.m && d.t === '4 uur'));
  // de echte opname: beschikbaarheid toont de BIA bovenaan en de GIBIT-standaard (98%) als alternatief
  const besch = P.grootheden(OPNAME, M).find((x) => x.grootheid === 'beschikbaarheid' || /beschikbaarheid/.test(x.id));
  equal(besch.bron.soort, 'inkoper');
  ok(besch.alternatieven.some((a) => a.bron?.bronId === 'gibit-2025' && a.waarde === '98%'));
});

test('alternatief kiezen telt als oordeel andere-waarde met reden "alternatief uit <bron>"', () => {
  const o = miniOpname();
  const actie = P.actieAlternatief(o.meetbaar, 'voorstel:hersteltijd', 0, DOOR, OP);
  velden(actie, { oordeel: 'andere-waarde', waarde: '4 uur', reden: 'alternatief uit Aanbesteding B, p. 9' });
  const { meetbaar, overgeslagen } = P.pasActiesToe(o, [actie], kern);
  equal(overgeslagen.length, 0);
  const v = meetbaar.voorstellen[0];
  velden(v.beoordeling, {
    status: 'andere-waarde', waarde: '4 uur', label: 'alternatief gekozen door ambtenaar',
    reden: 'alternatief uit Aanbesteding B, p. 9',
  });
  equal(v.beoordeling.bron.bronId, 'prec-b', 'de bron van het alternatief gaat mee');
  const pve = kern.maakMeetbaarPve(meetbaar);
  equal(pve.clausules[0].tekst[0], 'Leverancier herstelt binnen 4 uur.');
  equal(pve.clausules[0].plekken[0].label, 'alternatief gekozen door ambtenaar');
  throws(() => P.actieAlternatief(o.meetbaar, 'voorstel:hersteltijd', 1, DOOR, OP), /geen alternatief/);
});

// ---------------------------------------------------------------------------------------------
// De pagina laadt de kern uit kern/: alles wat meetbaar.js nodig heeft, moet portable zijn.

test('de importketen van meetbaar.js blijft buiten node/ en worker/ en zonder node:-imports', () => {
  const src = path.join(SYSTEEM, 'src');
  const gezien = new Set();
  const loop = (bestand) => {
    if (gezien.has(bestand)) return;
    gezien.add(bestand);
    const rel = path.relative(src, bestand);
    ok(!rel.startsWith('node') && !rel.startsWith('worker') && !rel.startsWith('..'), `${rel} hoort niet in kern/`);
    const tekst = fs.readFileSync(bestand, 'utf8');
    for (const [, spec] of tekst.matchAll(/^\s*(?:import|export)\s[^'"]*?from\s+['"]([^'"]+)['"]/gm)) {
      ok(spec.startsWith('.'), `${rel} importeert ${spec}`);
      loop(path.resolve(path.dirname(bestand), spec));
    }
  };
  loop(path.join(src, 'meetbaar.js'));
  ok(gezien.size >= 5);
});

test('lokale server (npm run ui): serveert ui/ en kern/, nooit node/, worker/ of iets buiten ui/ en src/', async () => {
  const { bestandVoor } = await import('../scripts/serveer-ui.mjs');
  const src = path.join(SYSTEEM, 'src');
  const ui = path.join(SYSTEEM, 'ui');
  equal(bestandVoor('/kern/meetbaar.js'), path.join(src, 'meetbaar.js'));
  equal(bestandVoor('/kern/ai/json.js'), path.join(src, 'ai', 'json.js'));
  for (const f of ['seal-eisen.js', 'seal-criteria.js', 'seal-meetbaar.js']) equal(bestandVoor(`/kern/${f}`), path.join(src, f));
  equal(bestandVoor('/'), path.join(ui, 'index.html'));
  equal(bestandVoor('/proef/proef.js?x=1'), path.join(ui, 'proef', 'proef.js'));
  for (const slecht of ['/kern/node/server.js', '/kern/worker/index.js', '/kern/../.env', '/kern/%2e%2e/package.json', '/../.env', '/%2e%2e/.env', '/kern/meetbaar.json', '/kern/.verborgen.js']) {
    const b = bestandVoor(slecht);
    ok(b === null || (b.startsWith(ui + path.sep) && !b.includes(`${path.sep}.env`)), `${slecht} → ${b}`);
  }
});

test('hoofdserver (npm start): serveert /systeem/kern/ en blokkeert node/ en worker/', async () => {
  const { bestandVoor } = await import('../src/node/server.js');
  const src = path.join(SYSTEEM, 'src');
  const ui = path.join(SYSTEEM, 'ui');
  equal(bestandVoor('/systeem/kern/meetbaar.js'), path.join(src, 'meetbaar.js'));
  equal(bestandVoor('/systeem/kern/ai/json.js'), path.join(src, 'ai', 'json.js'));
  equal(bestandVoor('/systeem/'), path.join(ui, 'index.html'));
  equal(bestandVoor('/systeem/proef/proef.js'), path.join(ui, 'proef', 'proef.js'));
  for (const slecht of ['/systeem/kern/node/server.js', '/systeem/kern/worker/index.js', '/systeem/kern/../.env', '/systeem/../.env', '/%2e%2e/.env']) {
    equal(bestandVoor(slecht), null, slecht);
  }
});

// ---------------------------------------------------------------------------------------------
// "Wat verschilt en waarom" en de antwoorden uit de classificatietoets, op kleine fixtures.

const A = P.controleerOpname(lees('test/fixtures/vergelijk-a.json'));
const B = P.controleerOpname(lees('test/fixtures/vergelijk-b.json'));
const idsVan = (kant) => kant.groepen.flatMap((g) => g.clausules.map((c) => c.id));

test('vergelijk: niveau, tendersoort en opdracht per casus', () => {
  const v = P.vergelijk(A, B);
  velden(v, { 'a.niveau': 3, 'b.niveau': 2, 'a.tendersoort': 'ict-zaak', 'a.leveringsmodel': 'saas' });
  equal(v.b.leveringsmodel, null, 'zonder OPDRACHT in het spoor wordt niets verzonnen');
  equal(v.a.openPlekken, 2);
});

test('vergelijk: clausules die maar in één casus gekozen zijn, met de regel en reden van de andere, scope eerst', () => {
  const v = P.vergelijk(A, B);
  velden(v, { gedeeld: 1, 'alleenA.aantal': 2 });
  deepEqual(v.alleenA.groepen.map((g) => g.regel), ['R-DATASOORT', 'R-NIVEAU']);
  deepEqual(idsVan(v.alleenA), ['bsn', 'locatie-3']);
  equal(v.alleenA.groepen[0].clausules[0].reden, 'Vervalt: de scope bevat geen bsn.');
  equal(v.alleenA.groepen[0].clausules[0].groep, 'datasoort');
  deepEqual(idsVan(v.alleenB), ['register', 'locatie-2']);
});

test('vergelijk: een clausule die de andere opname niet noemt, krijgt geen verzonnen reden', () => {
  const zonder = structuredClone(B);
  zonder.meetbaar.selectie.afvallers = [];
  const v = P.vergelijk(A, zonder);
  deepEqual(v.alleenA.groepen.map((g) => [g.regel, g.uitleg]), [[null, 'reden onbekend']]);
  match(v.alleenA.groepen[0].clausules[0].reden, /geen reden bekend/);
});

test('vergelijk: per grootheid waarde, bron en zekerheid naast elkaar, met de reden als ze ergens ontbreekt', () => {
  const g = Object.fromEntries(P.vergelijk(A, B).grootheden.map((x) => [x.grootheid, x]));
  equal(g.hersteltijd.verschil, 'anders');
  deepEqual([g.hersteltijd.a.waarde, g.hersteltijd.a.bron, g.hersteltijd.a.zekerheid], ['8 uur', 'BIA A, deel 1', 80]);
  equal(g.hersteltijd.b.bron, 'Classificatietoets, vraag B7 (antwoord van de inkoper)');
  const leeg = structuredClone(B);
  leeg.meetbaar.voorstellen[0].waarde = null;
  equal(P.vergelijk(A, leeg).grootheden[0].verschil, 'zonder-waarde');
  equal(P.vergelijk(leeg, leeg).grootheden[0].verschil, 'zonder-waarde', 'twee keer geen waarde is niet "gelijk"');
  velden(g.meldtermijn, { verschil: 'alleen-a', b: null });
  deepEqual(g.meldtermijn.waarom.map((w) => [w.id, w.regel]), [['bsn', 'R-DATASOORT']]);
  equal(g.actualiteit.verschil, 'alleen-b');
  equal(g.actualiteit.b.bron, null, 'zonder waarde geen bron');
  deepEqual(g.actualiteit.waarom.map((w) => w.id), ['register']);
});

test('vergelijk: spiegelbeeld bij omdraaien, en de opnames blijven ongewijzigd', () => {
  const [kopieA, kopieB] = [structuredClone(A), structuredClone(B)];
  const ab = P.vergelijk(A, B);
  const ba = P.vergelijk(B, A);
  deepEqual(ab.alleenA, ba.alleenB);
  deepEqual(ab.alleenB, ba.alleenA);
  equal(ab.gedeeld, ba.gedeeld);
  const spiegel = { 'alleen-a': 'alleen-b', 'alleen-b': 'alleen-a' };
  for (const x of ab.grootheden) {
    const y = ba.grootheden.find((g) => g.grootheid === x.grootheid);
    equal(y.verschil, spiegel[x.verschil] ?? x.verschil);
    deepEqual(y.a, x.b);
  }
  deepEqual([A, B], [kopieA, kopieB]);
});

test('toets: een kandidaat uit de classificatietoets heeft geen passage, plaats of url nodig', () => {
  const m = B.meetbaar;
  const g = P.grootheden(B, m).find((x) => x.grootheid === 'hersteltijd');
  velden(g, { bronSoort: 'toetsantwoord van de inkoper', label: g.bronSoort, voorsteller: 'regel', passages: [] });
  equal(P.bronNaam(g.bron), 'Classificatietoets, vraag B7 (antwoord van de inkoper)');
  const keten = P.plekKeten(B, m, m.clausules[1].openPlekken[0]);
  const stap = keten.find((s) => s.stap === 'Voorstel');
  equal(stap.wie, 'regel');
  match(stap.tekst, /Classificatietoets, vraag B7/);
  equal(P.voorsteller({ bron: g.bron, passageIds: ['toets:B7#1'] }), 'taalmodel');
  equal(P.bronSoortVan({ bronId: 'inkoper:1', soort: 'inkoper' }), 'document van de inkoper');
});

test('toets: een toetsantwoord als alternatief kiezen loopt door de kern tot in het PvE', () => {
  const opname = lees('ui/proef/meetbaar-zaaksysteem-saas.json');
  const v = opname.meetbaar.voorstellen.find((x) => x.id === 'voorstel:hersteltijd');
  v.alternatieven = [{ waarde: '24 uur', citaat: 'Vraag? Antwoord: binnen 24 uur.', bron: { bronId: 'toets:B7', soort: 'inkoper' }, controles: { citaatInBron: true, waardeInCitaat: true }, zekerheid: 80, label: 'toetsantwoord van de inkoper' }];
  const actie = P.actieAlternatief(opname.meetbaar, v.id, 0, 'test', '2026-12-10T09:00:00.000Z');
  equal(actie.reden, 'alternatief uit Classificatietoets, vraag B7 (antwoord van de inkoper)');
  const m = P.probeerActie(opname.meetbaar, actie, kern);
  const bronnen = kern.maakMeetbaarPve(m).clausules.flatMap((c) => c.bronnen).filter((b) => b.bronId === 'toets:B7');
  ok(bronnen.length);
  equal(P.bronNaam(bronnen[0]), 'Classificatietoets, vraag B7 (antwoord van de inkoper)');
});

test('toets: een voorbeeldantwoord van het team heet nergens antwoord van de inkoper', () => {
  const bron = { bronId: 'toets:B7', soort: 'inkoper', titel: 'Classificatietoets, vraag B7 (voorbeeldantwoord van het team)', plaats: 'vraag B7, herstel' };
  equal(P.bronNaam(bron), bron.titel);
  equal(P.bronSoortVan(bron), 'voorbeeld-toetsantwoord, niet van de inkoper');
  const [x] = P.toetsantwoorden({ toetsantwoorden: [{ vraag: 'B7', onderwerp: 'Herstel', vraagtekst: 'Hoe lang?', antwoord: 'tot-8-uur', label: 'tot-8-uur', waarde: '8 uur', grootheden: ['hersteltijd'], herkomst: 'voorbeeldantwoord van het team' }] });
  deepEqual([x.vraagId, x.vraag, x.onderwerp, x.voorbeeld], ['B7', 'Hoe lang?', 'Herstel', true]);
});

test('toetsantwoorden: één vorm, met nummer of tekst als vraag; leeg als het veld ontbreekt', () => {
  deepEqual(P.toetsantwoorden(A.meetbaar), []);
  const [b7, b3] = P.toetsantwoorden(B.meetbaar);
  deepEqual([b7.vraagId, b7.vraag, b7.antwoordId, b7.label, b7.waarde], ['B7', null, 'b', 'Binnen een werkdag', '24 uur']);
  deepEqual(b7.grootheden, [{ grootheid: 'hersteltijd', naam: 'Hersteltijd', voorstelId: 'voorstel:hersteltijd' }]);
  deepEqual([b3.vraagId, b3.vraag, b3.antwoordId, b3.waarde], ['B3', 'Is uitval maatschappelijk ontwrichtend?', 'nee', null]);
});

test('PvE: de SEAL-eisen van een doel in minimumeisen en gunningscriteria; een leeg deel blijft staan', () => {
  const delen = P.pveSealDelen([{ id: 'a', vorm: 'gunningscriterium' }, { id: 'b', vorm: 'gunningscriterium' }]);
  deepEqual(delen.map((d) => [d.titel, d.eisen.map((e) => e.id)]), [['Minimumeisen (knock-out)', []], ['Gunningscriteria', ['a', 'b']]]);
});
