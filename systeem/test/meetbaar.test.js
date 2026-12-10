import test from 'node:test';
import { deepEqual, equal, ok, match, doesNotMatch, notEqual, throws, rejects } from 'node:assert/strict';
import path from 'node:path';
import * as bronnen from '../src/bronnen.js';
import { maakMockProvider, maakGreenPT } from '../src/ai/provider.js';
import {
  maakMeetbaar, maakNiveauprofiel, pasProfielAan, wijzigProfiel, beoordeelVoorstel, maakMeetbaarPve, meetbaarPve,
  zoekPassages, bepaalZekerheid, bouwIndex, vulFeit, MeetbaarFout, SOV_DOELEN, LABEL_AANGEPAST,
  LABEL_ALTERNATIEF, VOLGORDE_REGEL,
} from '../src/meetbaar.js';
import { normaliseerWaarde } from '../src/getallen.js';
import { MEETREGELS, meetregel } from '../src/meetregels.js';
import { csvCel } from '../src/meetbaar-pve.js';
import { lees, leesTekst, laadTestCorpus, klok, velden, heeftSleutel, passagesUit, clausuleMet } from './hulp.js';

const corpus = laadTestCorpus();
const selectie = lees('data/selectie-zaaksysteem-saas.json');
const casus = () => structuredClone(lees('casussen/zaaksysteem-saas.json'));
// Het pad zonder matrix K×D: het niveau is dan de aanname van de casus.
const casusZonderKd = () => { const { kd, ...rest } = casus(); return rest; };
const leesBia = () => leesTekst(path.join('casussen', casus().inkoperDocumenten[0].pad));
const DEMO_FOUTEN = { verzonnenCitaat: ['rapportagefrequentie'], waardeNietInCitaat: ['geheimhoudingsduur'], verzonnenKandidaat: ['beschikbaarheid'] };

// Nepprovider die alle prompts bewaart; antwoorden per grootheid via `antwoord(id, passages)`, anders geenWaarde.
function maakTeller(antwoord = () => null) {
  const prompts = [];
  return {
    prompts,
    naam: 'teller',
    beschikbaar: true,
    chatModel: 'teller',
    async chat({ gebruiker }) {
      prompts.push(gebruiker);
      const id = /^id: (\S+)/m.exec(gebruiker)[1];
      const a = antwoord(id, passagesUit(gebruiker)) ?? { geenWaarde: true, reden: 'test' };
      return { tekst: JSON.stringify(a), model: 'teller', impact: { invoerTokens: 100, uitvoerTokens: 10, energieWh: 0.01, co2Gram: 0.001 } };
    },
  };
}
const draai = (c, provider, extra = {}) => maakMeetbaar(c, { selectie, corpus, bronnen, provider, nu: klok, ...extra });

const HELPDESK_CITAAT = 'De helpdesk is telefonisch bereikbaar op werkdagen tussen 08:00 en 17:00';

/** Nepprovider die alleen op deze grootheid antwoordt. */
const alleenVoor = (grootheid, antwoord) => maakTeller((id) => (id === grootheid ? antwoord : null));
const helpdesk = (waarde) => alleenVoor('helpdesktijden', { waarde, passageId: 'hilversum-esb-leidraad#152', citaat: HELPDESK_CITAAT });
const voorstel = (m, grootheid) => m.voorstellen.find((v) => v.grootheid === grootheid);
const clausule = (m, id) => m.clausules.find((c) => c.id === id);
const allePlekken = (m) => m.clausules.flatMap((c) => c.openPlekken);
const plekkenVan = (m, v) => allePlekken(m).filter((x) => x.voorstelId === v.id);
/** Een selectie met één verzonnen clausule rond deze tekst. */
const kleineSelectie = (id, titel, tekst, { hoofdstuk = 'Dienstverlening', bron = 'test' } = {}) =>
  ({ bron: 'test', gekozen: [{ id, titel, bron, clausule: { hoofdstuk, titel, ...clausuleMet(tekst) } }], afvallers: [] });

const BESCHIKBAAR = 'Leverancier garandeert een beschikbaarheid van ten minste [INVULLEN: percentage] per maand.';

// ---------------------------------------------------------------------------------------------
// Volledige mockrun

test('volledige mockrun op de zaaksysteem-casus', async () => {
  const m = await draai(casus(), maakMockProvider({ meetwaardeFouten: DEMO_FOUTEN }));
  velden(m, { 'clausules.length': 72, 'telling.openPlekken': 87 });
  velden(m, {
    'telling.perSoort': { aanbestedingsfeit: 10, meetwaarde: 21, beleidskeuze: 12, profielkeuze: 2, inschrijver: 2, onbekend: 40 },
    'telling.grootheden': 14, 'voorstellen.length': 14, 'ai.aanroepen': 14, 'ai.model': 'mock',
  });
  // elke open plek heeft een status en wie hem invult
  for (const c of m.clausules) for (const p of c.openPlekken) {
    ok(['ingevuld', 'open', 'voorgesteld', 'eenheid-past-niet', 'geen-voorstel'].includes(p.status), `${c.id}#${p.nr} ${p.status}`);
    if (p.status !== 'ingevuld') ok(['inkoper', 'inschrijver', 'ambtenaar'].includes(p.wie), `${c.id}#${p.nr}`);
  }
  // één voorstel per grootheid, met alle plekken waar het gebruikt wordt
  const besch = voorstel(m, 'beschikbaarheid');
  deepEqual(besch.gebruiktIn.map((x) => x.clausuleId), ['beschikbaarheid', 'ict-beschikbaarheid', 'bijlage-c']);
  // de bewust ingebouwde fouten van de mock worden door de controles gevangen
  const verz = voorstel(m, 'rapportagefrequentie');
  velden(verz, { status: 'afgewezen', 'controles.citaatInBron': false, zekerheid: 0 });
  const buiten = voorstel(m, 'geheimhoudingsduur');
  equal(buiten.controles.waardeInCitaat, false);
  ok(buiten.zekerheid <= 30);
  // SOV-doelen, vorm, bewijs
  equal(m.clausules.filter((c) => c.sov.length).length, 15);
  for (const c of m.clausules.filter((x) => x.sov.length)) equal(c.vorm, 'minimumeis');
  for (const c of m.clausules) ok(c.bewijs && c.moment && c.soortRegel, c.id);
  // log: alleen de vier soorten beslissers
  for (const s of m.log) ok(['regel', 'taalmodel', 'code', 'ambtenaar'].includes(s.wie), JSON.stringify(s));
  deepEqual(m.log.map((s) => s.nr), m.log.map((_, i) => i + 1));
  ok(m.log.some((s) => s.actie === 'beleidskeuze' && s.uitkomst.startsWith('niet-gedraaid')));
  // afvallers met reden
  equal(m.selectie.afvallers.length, 69);
  ok(m.selectie.afvallers.every((a) => a.reden));
});

test('nergens het veld svb (Meetbaar en PvE)', async () => {
  ok(!heeftSleutel(selectie, /^svb$/i));
  const m = await draai(casus(), maakMockProvider());
  ok(!heeftSleutel(m, /^svb$/i));
  ok(!heeftSleutel(maakMeetbaarPve(m), /^svb$/i));
  ok(!/"svb/i.test(JSON.stringify(m)));
});

// ---------------------------------------------------------------------------------------------
// Aanbestedingsfeiten

test('aanbestedingsfeiten gaan nooit naar het taalmodel', async () => {
  const p = maakTeller();
  const m = await draai(casus(), p);
  equal(p.prompts.length, 14);
  equal(p.prompts.length, new Set(MEETREGELS.map((x) => x.id)).size);
  const ids = p.prompts.map((g) => /^id: (\S+)/m.exec(g)[1]);
  deepEqual([...ids].sort(), [...new Set(ids)].sort());
  for (const g of p.prompts) {
    const waar = /WAAR DE WAARDE KOMT[^\n]*\n([\s\S]*?)\n\nOPDRACHT/.exec(g)[1];
    doesNotMatch(waar, /ingangsdatum|gaat in op|rechtbank|arrondissement|factureert|Op deze overeenkomst zijn van toepassing|verwerkersovereenkomst|aansprakelijkheid|verlengen/i);
  }
  const feiten = m.clausules.flatMap((c) => c.openPlekken.filter((x) => x.soort === 'aanbestedingsfeit').map((x) => ({ c: c.id, ...x })));
  equal(feiten.length, 10);
  deepEqual(feiten.filter((x) => x.feit === 'ingangsdatum').map((x) => x.c), ['duur']);
  deepEqual(feiten.filter((x) => x.feit === 'verwerkersovereenkomst').map((x) => x.c), ['verwerkersrelatie', 'bijlage-b']);
  const vind = (feit) => feiten.find((x) => x.feit === feit);
  equal(vind('algemene-voorwaarden').waarde, 'GIBIT 2025');
  equal(vind('verwerkersovereenkomst').waarde, 'VNG Standaard Verwerkersovereenkomst Gemeenten');
  velden(vind('looptijd'), { waarde: '4 jaar', herkomst: 'voorbeeldwaarde casus' });
  // wat de casus niet noemt, blijft open: niets verzinnen
  for (const f of ['ingangsdatum', 'verlengingen-aantal', 'verlengingsduur', 'arrondissement', 'facturering', 'aansprakelijkheid']) {
    equal(vind(f).waarde, null, f);
    equal(vind(f).wie, 'inkoper', f);
    match(vind(f).reden, /in te vullen door inkoper/, f);
  }
});

test('een ingangsdatum in de invoer komt alleen in "gaat in op", nooit in een uiterste datum', async () => {
  const c = casus();
  c.func = { ...c.func, ingangsdatum: '1 juli 2027' };
  const m = await draai(c, maakTeller());
  const metDatum = m.clausules.flatMap((x) => x.openPlekken.filter((p) => p.waarde === '1 juli 2027').map(() => x.id));
  deepEqual(metDatum, ['duur']);
  for (const id of ['bewijs', 'bewijs-actueel', 'groeipad-seal']) {
    const p = m.clausules.find((x) => x.id === id).openPlekken.find((x) => x.label === 'datum');
    equal(p.soort, 'onbekend', id);
    equal(p.waarde, null, id);
    equal(p.wie, 'inkoper', id);
  }
});

test('vulFeit: looptijd alleen in hele jaren, verwerkersovereenkomst alleen voor gemeenten', () => {
  equal(vulFeit('looptijd', { func: { looptijdMaanden: 41 } }).waarde, null);
  equal(vulFeit('looptijd', { func: { looptijdMaanden: 36 } }).waarde, '3 jaar');
  equal(vulFeit('algemene-voorwaarden', { func: { bestuurslaag: 'rijk' } }).waarde, 'ARBIT-2022');
  equal(vulFeit('verwerkersovereenkomst', { func: { bestuurslaag: 'provincie' } }).waarde, null);
  equal(vulFeit('arrondissement', { func: { arrondissement: 'Midden-Nederland' } }).waarde, 'Midden-Nederland');
});

test('een echte (niet-voorbeeld) casus geeft herkomst "invoer inkoper"', async () => {
  const c = casus();
  delete c.voorbeeld;
  const m = await draai(c, maakTeller());
  const p = clausule(m, 'duur').openPlekken.find((x) => x.feit === 'looptijd');
  equal(p.herkomst, 'invoer inkoper');
});

// ---------------------------------------------------------------------------------------------
// Controles en zekerheid

test('een verzonnen citaat wordt afgewezen', async () => {
  const p = maakTeller((id, ps) => (id === 'beschikbaarheid' ? { waarde: '99,9%', passageId: ps[0].id, citaat: 'De leverancier garandeert altijd een beschikbaarheid van 99,9% per maand.' } : null));
  const m = await draai(casus(), p);
  const v = voorstel(m, 'beschikbaarheid');
  velden(v, { status: 'afgewezen', waarde: null, zekerheid: 0 });
  match(v.afgewezen.reden, /niet letterlijk/);
  for (const x of plekkenVan(m, v)) equal(x.status, 'geen-voorstel');
  ok(m.log.some((s) => s.wie === 'code' && s.actie === 'citaatcontrole' && s.onderwerp === v.id && /Afgewezen/.test(s.uitkomst)));
});

test('een waarde die niet in het citaat staat geeft zekerheid ≤ 30', async () => {
  const m = await draai(casus(), helpdesk('07:00-19:00'));
  const v = voorstel(m, 'helpdesktijden');
  velden(v, { 'controles.citaatInBron': true, 'controles.waardeInCitaat': false, status: 'waarde-niet-in-citaat' });
  ok(v.zekerheid <= 30);
  match(v.zekerheidRegel, /niet letterlijk in het citaat/);
  const plekken = plekkenVan(m, v);
  ok(plekken.length && plekken.every((x) => x.gemarkeerd === true));
});

test('een geldig precedent geeft 55% met het label "alleen precedent"', async () => {
  const m = await draai(casus(), helpdesk('08:00-17:00'));
  const v = voorstel(m, 'helpdesktijden');
  velden(v, {
    status: 'voorgesteld', zekerheid: 55, label: 'alleen precedent', 'bron.soort': 'aanbesteding',
    'bron.passageId': 'hilversum-esb-leidraad#152',
  });
});

test('leave-one-out: een uitgesloten bron komt niet in de zoekresultaten en telt niet bij de citaatcontrole', async () => {
  const uitsluiten = new Set(['hilversum-esb-leidraad']);
  for (const g of MEETREGELS) {
    const { passageIds, toegestaan } = zoekPassages(g, { corpus, bronnen, uitsluiten });
    ok(!toegestaan.includes('hilversum-esb-leidraad'), g.id);
    ok(passageIds.every((id) => !id.startsWith('hilversum-esb-leidraad#')), g.id);
  }
  // zonder uitsluiting staat Hilversum er wel in (anders test dit niets)
  ok(zoekPassages(meetregel('helpdesktijden'), { corpus, bronnen }).passageIds.some((id) => id.startsWith('hilversum-esb-leidraad#')));

  const c = casus();
  c.uitsluitenBronnen = ['hilversum-esb-leidraad'];
  const p = helpdesk('08:00-17:00');
  const m = await draai(c, p);
  for (const g of p.prompts) doesNotMatch(g, /### PASSAGE hilversum-esb-leidraad#/);
  const v = voorstel(m, 'helpdesktijden');
  velden(v, { status: 'afgewezen', zekerheid: 0 });
  deepEqual(m.casus.uitsluitenBronnen, ['hilversum-esb-leidraad']);
});

test('zekerheid volgens de tabel in §5', () => {
  const z = (bronSoort, waardeInCitaat = true, andereAanbestedingen = 0) => bepaalZekerheid({ bronSoort, citaatGevonden: true, waardeInCitaat, andereAanbestedingen }).zekerheid;
  equal(z('wet'), 95);
  for (const s of ['norm', 'handreiking', 'beleid', 'voorwaarden']) equal(z(s), 85);
  equal(z('inkoper'), 80);
  equal(z('aanbesteding'), 55);
  equal(z('aanbesteding', true, 1), 70);
  equal(z('wet', false), 30);
  equal(z('aanbesteding', false, 1), 30);
  equal(bepaalZekerheid({ bronSoort: 'wet', citaatGevonden: false, waardeInCitaat: false }).zekerheid, 0);
  equal(bepaalZekerheid({ bronSoort: null, citaatGevonden: true, waardeInCitaat: true }).zekerheid, 0);
});

test('precedent in een andere aanbesteding: 70%, per aanbesteding geteld, alleen bij hetzelfde onderwerp en nooit uit een uitgesloten bron', async () => {
  const passages = [
    { id: 'a#1', bronId: 'a', plaats: 'p. 1', tekst: 'De beschikbaarheid van de dienst bedraagt minimaal 99,5% per maand, gemeten over alle uren.' },
    { id: 'b1#1', bronId: 'b1', plaats: 'p. 2', tekst: 'Leverancier garandeert een beschikbaarheid van 99,5 procent per maand.' },
    { id: 'b2#1', bronId: 'b2', plaats: 'p. 3', tekst: 'De oplossing is voor 99,5% beschikbaar in elke maand van het jaar.' },
    { id: 'c#1', bronId: 'c', plaats: 'p. 4', tekst: 'Over het factuurbedrag geldt een korting van 99,5% bij betaling binnen een week.' },
  ];
  const mini = bronnen.laadCorpus({
    bronnen: [
      { id: 'a', titel: 'Leidraad A (kenmerk 1)', soort: 'aanbesteding' },
      { id: 'b1', titel: 'Leidraad B (kenmerk 2)', soort: 'aanbesteding' },
      { id: 'b2', titel: 'Concept overeenkomst B (kenmerk 2)', soort: 'aanbesteding' },
      { id: 'c', titel: 'Leidraad C (kenmerk 3)', soort: 'aanbesteding' },
    ],
    passages,
    index: bouwIndex(passages),
  });
  const sel = kleineSelectie('x', 'Een andere naam', BESCHIKBAAR);
  const p = maakTeller((id) => (id === 'beschikbaarheid' ? { waarde: '99,5%', passageId: 'a#1', citaat: 'De beschikbaarheid van de dienst bedraagt minimaal 99,5% per maand' } : null));
  const c = { naam: 'test', selectie: { niveau: 2 }, func: {} };
  const m = await maakMeetbaar(c, { selectie: sel, corpus: mini, bronnen, provider: p, nu: klok });
  const v = m.voorstellen[0];
  equal(v.zekerheid, 70);
  equal(v.precedenten.length, 1, 'b1 en b2 zijn één aanbesteding; c gaat over iets anders');
  equal(v.precedenten[0].aanbesteding, 'kenmerk-2');
  equal(m.clausules[0].openPlekken[0].waarde, '99,5%');

  const m2 = await maakMeetbaar({ ...c, uitsluitenBronnen: ['b1', 'b2'] }, { selectie: sel, corpus: mini, bronnen, provider: p, nu: klok });
  equal(m2.voorstellen[0].zekerheid, 55);
  deepEqual(m2.voorstellen[0].precedenten, []);
});

test('documenten van de inkoper worden een sessiebron met zekerheid 80', async () => {
  const doc = { titel: 'BIA zaaksysteem', tekst: 'Uitkomst van de BIA.\n\nNa een verstoring moet de dienst binnen vier uur weer beschikbaar zijn, volgens de BIA van 2026.' };
  const p = maakTeller((id, ps) => {
    if (id !== 'hersteltijd') return null;
    const eigen = ps.find((x) => x.id.startsWith('inkoper:'));
    return { waarde: '4 uur', passageId: eigen.id, citaat: 'Na een verstoring moet de dienst binnen vier uur weer beschikbaar zijn' };
  });
  const m = await draai(casus(), p, { inkoperDocumenten: [doc] });
  const v = voorstel(m, 'hersteltijd');
  velden(v, { 'bron.bronId': 'inkoper:1', 'bron.soort': 'inkoper', zekerheid: 80, label: 'document van de inkoper' });
  deepEqual(m.casus.inkoperDocumenten, [{ bronId: 'inkoper:1', titel: 'BIA zaaksysteem' }]);
  // de eenheid past bij "[INVULLEN: aantal uur]" en "[INVULLEN: uren]"
  const plekken = plekkenVan(m, v);
  ok(plekken.length >= 3);
  for (const x of plekken) equal(x.waarde, '4 uur');
});

test('een eenheid die niet past, wordt niet omgerekend (werkdag in een plek voor minuten)', async () => {
  const citaat = 'uur kan worden gecontinueerd en waarbij het verlies van gegevens maximaal 1 werkdag kan bedragen';
  const p = maakTeller((id) => (id === 'herstelpunt' ? { waarde: '1 werkdag', passageId: 'hilversum-esb-leidraad#153', citaat } : null));
  const m = await draai(casus(), p);
  const plek = (cid) => clausule(m, cid).openPlekken.find((x) => x.grootheid === 'herstelpunt');
  equal(plek('ict-beschikbaarheid').status, 'eenheid-past-niet');
  equal(plek('ict-beschikbaarheid').waarde, null);
  velden(plek('backup'), { status: 'voorgesteld', waarde: '1 werkdag' });
});

test('zonder werkende provider worden de modelstappen "niet-gedraaid" gelogd', async () => {
  const m = await draai(casus(), maakGreenPT({ apiKey: '' }));
  velden(m.ai, { beschikbaar: false, aanroepen: 0 });
  for (const v of m.voorstellen) {
    ok(['niet-gedraaid', 'geen-passages'].includes(v.status), v.id);
    equal(v.zekerheid, 0);
  }
  ok(m.log.filter((s) => s.wie === 'taalmodel').every((s) => s.uitkomst.startsWith('niet-gedraaid')));
});

test('een mislukte modelaanroep wordt gelogd en verder niets stil opgevuld', async () => {
  const p = { naam: 'kapot', beschikbaar: true, chatModel: 'kapot', async chat() { throw new Error('netwerk weg'); } };
  const m = await draai(casus(), p);
  equal(m.ai.fouten, 14);
  for (const v of m.voorstellen) equal(v.status, 'fout');
});

// ---------------------------------------------------------------------------------------------
// Profiel

test('niveauprofiel: alle acht doelen op het aangenomen niveau, herkomst "aanname casus"', () => {
  const p = maakNiveauprofiel(casusZonderKd());
  deepEqual(Object.keys(p), SOV_DOELEN);
  for (const d of SOV_DOELEN) {
    equal(p[d].niveau, 3);
    equal(p[d].vorm, 'minimumeis');
    equal(p[d].herkomst, 'aanname casus');
    equal(p[d].ondergrens, 0);
    equal(p[d].streef, 3);
    ok(!('bepaling' in p[d]) && !('afwijkingAanname' in p[d]));
  }
});

const GEEN = Object.fromEntries(['V1', 'V2', 'V3', 'V4', 'V5', 'V6', 'V7', 'V8'].map((x) => [x, 'nee']));
const KD_BRON = 'seal-formule/matrix-k-d.yaml @ b097ad5 (versie 2, voorlopig, niet juridisch getoetst)';

test('niveauprofiel met casus.kd: niveau en streef uit de matrix, met de bepaling erbij', () => {
  const c = casus();
  const { herkomst, toelichting, ...invoer } = c.kd;
  const p = maakNiveauprofiel(c);
  deepEqual(Object.keys(p), SOV_DOELEN);
  for (const d of SOV_DOELEN) {
    equal(p[d].niveau, 3);
    equal(p[d].streef, 4);
    equal(p[d].vorm, 'minimumeis');
    equal(p[d].herkomst, 'matrix K×D (voorlopig)');
    match(p[d].toelichting, /K3 × D3/);
    match(p[d].toelichting, /aanname van het team/);
    doesNotMatch(p[d].toelichting, /twijfel/);
    match(p[d].toelichting, /formule v3 \(PR 16\)/);
    const { regels, ...rest } = p[d].bepaling;
    deepEqual(rest, { K: 'K3', D: 'D3', eis: 3, streef: 4, meldingen: [], invoer, bron: KD_BRON });
    deepEqual(regels.map((r) => r.id), ['K-B', 'K-B4', 'K-S0-kern', 'K-V-3', 'D-BSN', 'S-CEL', 'S-ZEERGEVOELIG']);
    ok(regels.every((r) => r.waarom.length > 5));
    ok(!('afwijkingAanname' in p[d]), 'matrix en aanname zijn hier gelijk');
  }
  notEqual(p['SOV-1'].bepaling, p['SOV-2'].bepaling, 'elk doel een eigen kopie');
});

test('niveauprofiel: de BAG-casus komt uit de matrix op K2 × D2, door de verzwaring SEAL-3 (aangenomen was 2)', () => {
  const p = maakNiveauprofiel(lees('casussen/bag-purmerend.json'))['SOV-1'];
  deepEqual([p.bepaling.K, p.bepaling.D, p.niveau, p.streef], ['K2', 'D2', 3, 3]);
  deepEqual(p.bepaling.meldingen, []);
  equal(p.bepaling.regels.at(-1).id, 'S-VERZWARING');
  deepEqual(p.afwijkingAanname, { aanname: 2, matrix: 3 });
});

test('niveauprofiel: K4 geeft eis 3 en streef 4; pasProfielAan behoudt streef en bepaling', () => {
  const c = casus();
  c.kd = { ...c.kd, stap0: 'kritiek', b: { B7: 5 }, v: { ...GEEN, V5: 'ja' }, bsnAantal: 0 };
  const p = maakNiveauprofiel(c);
  deepEqual([p['SOV-1'].bepaling.K, p['SOV-1'].niveau, p['SOV-1'].streef], ['K4', 3, 4]);
  const q = pasProfielAan(p, 'SOV-1', 4, 'streefniveau als eis', 'Inkoper', klok);
  equal(q['SOV-1'].niveau, 4);
  equal(q['SOV-1'].streef, 4);
  deepEqual(q['SOV-1'].bepaling, p['SOV-1'].bepaling);
  equal(q['SOV-1'].geschiedenis[0].vorigeHerkomst, 'matrix K×D (voorlopig)');
});

test('niveauprofiel: wijkt de matrix af van de aanname, dan staat dat bij elk doel en in de log', async () => {
  const c = casus();
  c.kd = { ...c.kd, b: { B7: 3 }, v: { ...GEEN, V5: 'ja' }, bsnAantal: 0 };
  const p = maakNiveauprofiel(c);
  for (const d of SOV_DOELEN) {
    equal(p[d].niveau, 2);
    deepEqual(p[d].afwijkingAanname, { aanname: 3, matrix: 2 });
  }
  const m = await draai(c, maakTeller());
  equal(m.casus.niveau, 3, 'de selectie volgt nog selectie.niveau');
  const regel = m.log.find((s) => s.actie === 'profiel').uitkomst;
  match(regel, /matrix K×D: K2 × D2/);
  match(regel, /Toegepaste regels: K-B, K-B3, /);
  match(regel, /wijkt af van het aangenomen casusniveau 3/);
  doesNotMatch(regel, /aanname casus/);
});

test('niveauprofiel: onbekend rekent met de hoogste waarde en meldt twijfel, ook in de log', async () => {
  const c = casus();
  c.kd.stap0 = 'onbekend';
  const p = maakNiveauprofiel(c)['SOV-1'];
  deepEqual([p.bepaling.K, p.niveau, p.streef, p.bepaling.meldingen], ['K4', 3, 4, ['twijfel']]);
  match(p.toelichting, /Melding 'twijfel'/);
  const m = await draai(c, maakTeller());
  match(m.log.find((s) => s.actie === 'profiel').uitkomst, /Melding 'twijfel'/);
  // Een V-vraag zonder antwoord telt als weet-ik-niet: D4.
  delete c.kd.v.V3;
  const q = maakNiveauprofiel(c)['SOV-1'];
  deepEqual([q.bepaling.D, q.niveau, q.bepaling.meldingen], ['D4', 4, ['twijfel', 'twijfel']]);
});

test('niveauprofiel: een ongeldig casus.kd is een fout, geen stil genegeerd blok', () => {
  const c = casus();
  c.kd.vervangtijd = 5;
  throws(() => maakNiveauprofiel(c), (e) => e instanceof MeetbaarFout && e.code === 'ongeldige_invoer' && /casus\.kd\.vervangtijd/.test(e.message));
});

test('een ongeldig casus.kd is ook met een meegegeven profiel een fout; onbekend dan niet', async () => {
  const extra = { profiel: maakNiveauprofiel(casusZonderKd()) };
  const fout = casus();
  fout.kd.vervangtijd = 5;
  await rejects(draai(fout, maakTeller(), extra), (e) => e instanceof MeetbaarFout && e.code === 'ongeldige_invoer');
  const onbekend = casus();
  onbekend.kd.stap0 = 'onbekend';
  equal((await draai(onbekend, maakTeller(), extra)).profiel['SOV-1'].herkomst, 'aanname casus');
});

test('pasProfielAan: alleen met reden, niet onder de ondergrens, gelogd', () => {
  const p = maakNiveauprofiel(casusZonderKd(), { ondergrens: { 'SOV-3': 2 } });
  throws(() => pasProfielAan(p, 'SOV-3', 4, '', 'Inkoper'), MeetbaarFout);
  throws(() => pasProfielAan(p, 'SOV-3', 4, 'reden', ''), MeetbaarFout);
  throws(() => pasProfielAan(p, 'SOV-3', 1, 'lager risico', 'Inkoper'), /ondergrens/);
  throws(() => pasProfielAan(p, 'SOV-3', 5, 'reden', 'Inkoper'), /0 tot en met 4/);
  throws(() => pasProfielAan(p, 'SOV-9', 3, 'reden', 'Inkoper'), /Onbekend doel/);
  const q = pasProfielAan(p, 'SOV-3', 4, 'BIA: zeer gevoelige gegevens', 'Inkoper', klok);
  equal(q['SOV-3'].niveau, 4);
  equal(q['SOV-3'].herkomst, LABEL_AANGEPAST);
  deepEqual(q['SOV-3'].geschiedenis[0], { van: 3, naar: 4, vorigeHerkomst: 'aanname casus', reden: 'BIA: zeer gevoelige gegevens', door: 'Inkoper', op: '2026-12-10T09:00:00.000Z' });
  equal(p['SOV-3'].niveau, 3, 'puur: het oude profiel blijft gelijk');
});

test('wijzigProfiel logt de wijziging en dat de selectie niet opnieuw is gedraaid', async () => {
  const m = await draai(casus(), maakTeller());
  const n = wijzigProfiel(m, 'SOV-2', 4, 'Rechtsmacht weegt zwaar', 'Inkoper', klok);
  equal(n.profiel['SOV-2'].niveau, 4);
  const laatste = n.log.slice(-2);
  equal(laatste[0].wie, 'ambtenaar');
  match(laatste[1].uitkomst, /^niet-gedraaid: Octavians selectie/);
});

// ---------------------------------------------------------------------------------------------
// Beoordelen en PvE

test('beoordelen: akkoord, andere waarde (met reden) en afwijzen (met reden)', async () => {
  const m = await draai(casus(), maakMockProvider({ meetwaardeFouten: DEMO_FOUTEN }));
  const goed = m.voorstellen.find((v) => v.status === 'voorgesteld');
  const leeg = m.voorstellen.find((v) => v.waarde === null);
  ok(goed && leeg);

  throws(() => beoordeelVoorstel(m, goed.id, { oordeel: 'andere-waarde', waarde: '5 uur', door: 'Ambtenaar' }), /reden/);
  throws(() => beoordeelVoorstel(m, goed.id, { oordeel: 'afgewezen', door: 'Ambtenaar' }), /reden/);
  throws(() => beoordeelVoorstel(m, goed.id, { oordeel: 'akkoord' }), /door/);
  throws(() => beoordeelVoorstel(m, goed.id, { oordeel: 'misschien', door: 'A' }), /Oordeel/);
  throws(() => beoordeelVoorstel(m, leeg.id, { oordeel: 'akkoord', door: 'A' }), /geen gecontroleerde waarde/);
  throws(() => beoordeelVoorstel(m, 'voorstel:bestaat-niet', { oordeel: 'akkoord', door: 'A' }), /Onbekend voorstel/);

  let n = beoordeelVoorstel(m, goed.id, { oordeel: 'akkoord', door: 'Ambtenaar' }, klok);
  equal(n.voorstellen.find((v) => v.id === goed.id).beoordeling.status, 'akkoord');
  equal(m.voorstellen.find((v) => v.id === goed.id).beoordeling.status, 'open', 'puur');
  n = beoordeelVoorstel(n, goed.id, { oordeel: 'afgewezen', reden: 'Past niet bij onze BIA', door: 'Ambtenaar' }, klok);
  const b = n.voorstellen.find((v) => v.id === goed.id).beoordeling;
  velden(b, { status: 'afgewezen', 'geschiedenis.length': 1 });
  equal(n.log.at(-1).wie, 'ambtenaar');
  equal(n.log.at(-1).actie, 'beoordeling');
});

test('PvE: ingevulde waarden in de tekst, open plekken zichtbaar met wie ze invult, geen ruwe markers', async () => {
  let m = await draai(casus(), maakMockProvider({ meetwaardeFouten: DEMO_FOUTEN }));
  const besch = voorstel(m, 'beschikbaarheid');
  const zegg = voorstel(m, 'storingsdienst');
  equal(zegg.waarde, null, 'de mock geeft geen tekstwaarde');
  m = beoordeelVoorstel(m, besch.id, { oordeel: 'andere-waarde', waarde: '99,8%', reden: 'Kernsysteem: hogere norm', door: 'Ambtenaar' }, klok);
  m = beoordeelVoorstel(m, zegg.id, { oordeel: 'andere-waarde', waarde: '24 uur per dag, 7 dagen per week', reden: 'Eigen keuze', door: 'Ambtenaar' }, klok);
  const pve = maakMeetbaarPve(m);
  const c = (id) => pve.clausules.find((x) => x.id === id);
  // dezelfde aangepaste waarde in alle plekken van de grootheid
  match(c('beschikbaarheid').tekst[0], /ten minste 99,8% per maand/);
  match(c('ict-beschikbaarheid').tekst[0], /ten minste 99,8% per maand/);
  match(c('bijlage-c').tekst[0], /Beschikbaarheid: 99,8%\./);
  match(c('bijlage-c').tekst[2], /Storingsdienst: 24 uur per dag, 7 dagen per week\./);
  equal(c('beschikbaarheid').plekken[0].label, LABEL_AANGEPAST);
  // feiten en open plekken
  match(c('voorwaarden').tekst[0], /van toepassing: GIBIT 2025\./);
  match(c('duur').tekst[0], /\[in te vullen door inkoper: ingangsdatum\] en duurt 4 jaar\./);
  match(c('bijlage-d').tekst[2], /\[in te vullen door inschrijver: tabel door Leverancier\]/);
  match(c('gunning-soevereiniteit').tekst[0], /\[beleidskeuze, in te vullen door inkoper: percentage\]/);
  // variabelen ingevuld; een onbekende blijft zichtbaar
  match(c('voorwerp').tekst[0], /^Leverancier levert aan Gemeente Voorbeeldstad de dienst Zaaksysteem als SaaS/);
  match(c('bijlage-a').tekst[0], /\[gegevens: in te vullen door inkoper\]/);
  for (const k of pve.clausules) for (const t of k.tekst) {
    doesNotMatch(t, /\[INVULLEN|\{\{/, `${k.id}: ${t}`);
  }
  // per clausule de velden voor het bestek
  for (const k of pve.clausules) for (const veld of ['soortRegel', 'bewijs', 'moment', 'sov', 'vorm', 'bronnen']) ok(veld in k, `${k.id}.${veld}`);
  velden(pve, { 'meta.voorstellen.andereWaarde': 2, 'dekking.length': 3 });
});

test('PvE-export naar CSV en Markdown', async () => {
  const m = await draai(casus(), maakMockProvider());
  const csv = meetbaarPve(m, 'csv');
  equal(csv.mime, 'text/csv; charset=utf-8');
  match(csv.inhoud, /^﻿Nr;Clausule;Hoofdstuk;Soort regel;SOV-doel;Vorm;Tekst;Nog in te vullen \(wie\);Bewijs;Moment van bewijs;Bronnen/);
  equal(csv.inhoud.trimEnd().split('\r\n').length >= 47, true);
  const md = meetbaarPve(m, 'md');
  match(md.inhoud, /^# Programma van Eisen \(meetbaar\): Zaaksysteem als SaaS/);
  match(md.inhoud, /## Dekking van wettelijke plichten/);
  match(md.inhoud, /Europese drempel.*niet gedekt/);
  equal(JSON.parse(meetbaarPve(m, 'json').inhoud).clausules.length, 72);
  throws(() => meetbaarPve(m, 'doc'), /Onbekend formaat/);
});

test('dekking: de drie wettelijke plichten van deze casus, nooit stil weggelaten', async () => {
  const m = await draai(casus(), maakTeller());
  const d = Object.fromEntries(m.dekking.map((x) => [x.wetRegel, x]));
  deepEqual(Object.keys(d).sort(), ['avg-28-1', 'drempel', 'gibit']);
  equal(d['avg-28-1'].status, 'gedekt');
  ok(d['avg-28-1'].gedektDoor.some((x) => x.clausuleId === 'verwerkersrelatie'));
  velden(d, {
    'gibit.status': 'gedekt', 'gibit.gedektDoor': [{ clausuleId: 'voorwaarden', plekNr: 1, via: 'aanbestedingsfeit' }],
    'drempel.status': 'niet gedekt',
  });
  ok(d.drempel.toelichting);
  ok(d.drempel.bron.citaat);
});

test('vage termen zijn alleen een melding', async () => {
  const m = await draai(casus(), maakTeller());
  ok(m.vaag.length >= 3);
  ok(m.vaag.some((v) => v.clausuleId === 'incidenten' && v.term === 'onverwijld'));
  for (const v of m.vaag) match(v.melding, /alleen een melding/);
});

test('normaliseerWaarde uit getallen.js', () => {
  equal(normaliseerWaarde('vier uur'), '4 uur');
});

test('een waarde met extra woorden komt niet dubbel in de tekst ("99,5% per maand")', async () => {
  const citaat = 'De beschikbaarheid van de Oplossing wordt voor minimaal 99,5% per\nmaand gegarandeerd.';
  const p = maakTeller((id) => {
    if (id === 'beschikbaarheid') return { waarde: '99,5% per maand', passageId: 'hilversum-esb-leidraad#153', citaat };
    if (id === 'geheimhoudingsduur') return { waarde: 2, passageId: 'x', citaat: 'geen echt citaat maar wel lang genoeg om te tellen' };
    return null;
  });
  let m = await draai(casus(), p);
  const v = voorstel(m, 'beschikbaarheid');
  equal(v.status, 'voorgesteld');
  m = beoordeelVoorstel(m, v.id, { oordeel: 'akkoord', door: 'Ambtenaar' }, klok);
  const pve = maakMeetbaarPve(m);
  const tekst = pve.clausules.find((c) => c.id === 'beschikbaarheid').tekst[0];
  match(tekst, /ten minste 99,5% per maand\./);
  equal(tekst.match(/per maand/g).length, 1);
  // een getal als waarde (geen tekst) is geen fout in het antwoord; het citaat wordt gewoon gecontroleerd
  equal(voorstel(m, 'geheimhoudingsduur').status, 'afgewezen');
});

test('profielkeuze: huidig niveau uit het profiel, een doelniveau blijft open', async () => {
  const sel = kleineSelectie('g', 'Groeipad', 'Leverancier groeit van [INVULLEN: startniveau] naar [INVULLEN: doelniveau] binnen de looptijd.',
    { hoofdstuk: 'Soevereiniteit', bron: 'EU Cloud Sovereignty Framework, SOV-3' });
  const m = await maakMeetbaar(casusZonderKd(), { selectie: sel, corpus, bronnen, provider: maakTeller(), nu: klok });
  const [start, doel] = m.clausules[0].openPlekken;
  velden(start, { soort: 'profielkeuze', waarde: 'SEAL-3', herkomst: 'aanname casus' });
  velden(doel, { soort: 'profielkeuze', waarde: null, wie: 'inkoper' });
  equal(m.ai.aanroepen, 0);

  const metKd = await maakMeetbaar(casus(), { selectie: sel, corpus, bronnen, provider: maakTeller(), nu: klok });
  const [startKd] = metKd.clausules[0].openPlekken;
  deepEqual([startKd.waarde, startKd.herkomst], ['SEAL-3', 'matrix K×D (voorlopig)']);
});

// ---------------------------------------------------------------------------------------------
// Meer kandidaten per grootheid: elk gecontroleerd, op volgorde van een vaste regel, de ambtenaar kiest

// Klein corpus voor de grootheid beschikbaarheid. De id's staan in de toegestane bronnen van die grootheid.
const zin = (waarde) => `De beschikbaarheid van de dienst bedraagt minimaal ${waarde} per maand, gemeten over alle uren.`;
const KLEIN = [
  { id: 'bio2-2026', titel: 'Wet (test)', soort: 'wet', waarde: '97%' },
  { id: 'gibit-2025', titel: 'GIBIT (test)', soort: 'voorwaarden', waarde: '98%' },
  { id: 'lei-a', titel: 'Leidraad A (kenmerk 1)', soort: 'aanbesteding', waarde: '99%' },
  { id: 'lei-b', titel: 'Leidraad B (kenmerk 2)', soort: 'aanbesteding', waarde: '99,9%' },
  { id: 'lei-c', titel: 'Leidraad C (kenmerk 3)', soort: 'aanbesteding', waarde: '99,9%' },
];
const BIA = { titel: 'BIA (test)', tekst: zin('99,5%') };
const WAARDE_VAN = Object.fromEntries([...KLEIN.map((b) => [b.id, b.waarde]), ['inkoper:1', '99,5%']]);
const kandidaat = (bronId, extra = {}) => ({ waarde: WAARDE_VAN[bronId], passageId: `${bronId}#1`, citaat: zin(WAARDE_VAN[bronId]), toelichting: `uit ${bronId}`, ...extra });
const VERZONNEN = 'De leverancier garandeert altijd een beschikbaarheid van 100% per maand.';

async function kleineRun(antwoord) {
  const passages = KLEIN.map((b) => ({ id: `${b.id}#1`, bronId: b.id, plaats: 'p. 1', tekst: zin(b.waarde) }));
  const klein = bronnen.laadCorpus({ bronnen: KLEIN.map(({ waarde, ...b }) => b), passages, index: bouwIndex(passages) });
  const sel = kleineSelectie('x', 'Beschikbaarheid', BESCHIKBAAR);
  const m = await maakMeetbaar({ naam: 'test', selectie: { niveau: 2 }, func: {} }, { selectie: sel, corpus: klein, bronnen, provider: maakTeller(() => antwoord), nu: klok, inkoperDocumenten: [BIA] });
  return { m, v: m.voorstellen[0], plek: m.clausules[0].openPlekken[0] };
}

test('volgorde volgens de vaste regel, ook als het model een andere volgorde geeft', async () => {
  const { m, v, plek } = await kleineRun({ kandidaten: [kandidaat('lei-a'), kandidaat('gibit-2025'), kandidaat('inkoper:1')] });
  velden(v, { status: 'voorgesteld', waarde: '99,5%', 'bron.soort': 'inkoper', zekerheid: 80, label: 'document van de inkoper' });
  equal(plek.waarde, '99,5%');
  equal(v.volgordeRegel, VOLGORDE_REGEL);
  deepEqual(v.alternatieven.map((a) => [a.waarde, a.bron.bronId, a.zekerheid]), [['98%', 'gibit-2025', 85], ['99%', 'lei-a', 55]]);
  for (const a of v.alternatieven) {
    for (const veld of ['waarde', 'eenheid', 'citaat', 'bron', 'controles', 'zekerheid', 'zekerheidRegel', 'toelichting', 'label']) ok(veld in a, veld);
    for (const veld of ['bronId', 'titel', 'plaats', 'passageId', 'soort']) ok(veld in a.bron, veld);
    ok(!('nr' in a));
    deepEqual(a.controles, { citaatInBron: true, waardeInCitaat: true });
  }
  equal(v.alternatieven[1].label, 'alleen precedent');
  ok(!('nr' in v));
  deepEqual(v.afgewezenKandidaten, []);
  ok(m.log.some((s) => s.wie === 'regel' && s.actie === 'volgorde' && /andere volgorde/.test(s.uitkomst)));
});

test('de wet staat boven voorwaarden, ook met het hogere percentage elders', async () => {
  const { v } = await kleineRun({ kandidaten: [kandidaat('gibit-2025'), kandidaat('bio2-2026')] });
  equal(v.bron.soort, 'wet');
  equal(v.alternatieven[0].bron.soort, 'voorwaarden');
});

test('binnen één soort: eerst de hoogste zekerheid (precedentregel per kandidaat), daarna de volgorde van het model', async () => {
  // lei-b en lei-c noemen allebei 99,9% (70%), lei-a staat alleen (55%)
  const { v } = await kleineRun({ kandidaten: [kandidaat('lei-a'), kandidaat('lei-c'), kandidaat('lei-b')] });
  deepEqual([v, ...v.alternatieven].map((a) => [a.bron.bronId, a.zekerheid]), [['lei-c', 70], ['lei-b', 70], ['lei-a', 55]]);
  equal(v.precedenten[0].aanbesteding, 'kenmerk-2', 'de precedenten horen bij de kandidaat bovenaan');
  deepEqual(v.alternatieven[1].precedenten, []);
});

test('een kandidaat met een verzonnen citaat valt af, met reden in afgewezenKandidaten en in het log', async () => {
  const { m, v } = await kleineRun({ kandidaten: [kandidaat('inkoper:1', { waarde: '100%', citaat: VERZONNEN }), { toelichting: 'leeg' }, kandidaat('gibit-2025')] });
  velden(v, { status: 'voorgesteld', waarde: '98%', afgewezen: null, alternatieven: [], 'afgewezenKandidaten.length': 2 });
  equal(v.afgewezenKandidaten[0].waarde, '100%');
  equal(v.afgewezenKandidaten[0].citaat, VERZONNEN);
  match(v.afgewezenKandidaten[0].reden, /niet letterlijk/);
  match(v.afgewezenKandidaten[1].reden, /geen waarde met citaat/);
  ok(m.log.some((s) => s.wie === 'code' && s.actie === 'citaatcontrole' && /^Afgewezen "100%"/.test(s.uitkomst)));
});

test('vallen alle kandidaten af, dan is de status "afgewezen" zoals eerder', async () => {
  const { v, plek } = await kleineRun({ kandidaten: [kandidaat('inkoper:1', { citaat: VERZONNEN }), kandidaat('gibit-2025', { citaat: VERZONNEN })] });
  velden(v, { status: 'afgewezen', waarde: null, zekerheid: 0, controles: { citaatInBron: false, waardeInCitaat: null } });
  match(v.afgewezen.reden, /niet letterlijk/);
  equal(v.afgewezenKandidaten.length, 2);
  equal(plek.status, 'geen-voorstel');
});

test('een waarde buiten het citaat blijft staan met hoogstens 30%, maar komt onder een volledig gecontroleerde waarde', async () => {
  // De inkoper staat in de bronvolgorde vóór de norm, maar haar waarde staat niet in het citaat: dan gaat de norm voor.
  const { v } = await kleineRun({ kandidaten: [kandidaat('gibit-2025'), kandidaat('inkoper:1', { waarde: '99,7%' })] });
  velden(v, { status: 'voorgesteld', 'bron.bronId': 'gibit-2025', zekerheid: 85 });
  equal(v.alternatieven[0].bron.bronId, 'inkoper:1');
  equal(v.alternatieven[0].zekerheid, 30);
  // Alleen een kandidaat met een waarde buiten het citaat: die blijft staan, gemarkeerd, met hoogstens 30%.
  const enkel = await kleineRun({ kandidaten: [kandidaat('inkoper:1', { waarde: '99,7%' })] });
  velden(enkel, { 'v.status': 'waarde-niet-in-citaat', 'v.zekerheid': 30, 'plek.gemarkeerd': true });
});

test('per bron één kandidaat en hoogstens drie; de vaste regel bepaalt welke, niet de plek in het antwoord', async () => {
  const { v } = await kleineRun({ kandidaten: [kandidaat('lei-a'), kandidaat('lei-b'), kandidaat('gibit-2025'), kandidaat('gibit-2025'), kandidaat('inkoper:1')] });
  deepEqual([v, ...v.alternatieven].map((a) => a.bron.bronId), ['inkoper:1', 'gibit-2025', 'lei-b']);
  deepEqual(v.afgewezenKandidaten.map((a) => [a.passageId, a.reden.split(/[;(]/)[0].trim()]), [
    ['gibit-2025#1', 'tweede kandidaat uit dezelfde bron'],
    ['lei-a#1', 'meer dan 3 kandidaten'],
  ]);
});

test('de oude vorm met één object werkt nog; een lege lijst is "geen waarde"', async () => {
  const { v, plek } = await kleineRun(kandidaat('gibit-2025'));
  velden(v, { status: 'voorgesteld', waarde: '98%', toelichting: 'uit gibit-2025', alternatieven: [], afgewezenKandidaten: [] });
  equal(plek.waarde, '98%');
  equal((await kleineRun({ kandidaten: [] })).v.status, 'geen-waarde');
  equal((await kleineRun({ kandidaten: [{ toelichting: 'niets' }] })).v.status, 'fout');
});

test('een alternatief kiezen: waarde en bron gaan mee naar het PvE', async () => {
  const { m, v } = await kleineRun({ kandidaten: [kandidaat('inkoper:1'), kandidaat('gibit-2025')] });
  const kies = (extra, op = m) => beoordeelVoorstel(op, v.id, { oordeel: 'andere-waarde', door: 'Ambtenaar', ...extra }, klok);
  for (const alternatief of [1, -1, 0.5, '0']) throws(() => kies({ alternatief }), { code: 'ongeldig_alternatief' }, String(alternatief));
  throws(() => kies({ alternatief: 0, waarde: '90%' }), /niet allebei/);
  throws(() => beoordeelVoorstel(m, v.id, { oordeel: 'akkoord', alternatief: 0, door: 'A' }), /alleen bij het oordeel/);

  const n = kies({ alternatief: 0, waarde: '' });
  const b = n.voorstellen[0].beoordeling;
  velden(b, {
    status: 'andere-waarde', waarde: '98%', alternatief: 0, 'bron.bronId': 'gibit-2025', reden: 'alternatief uit GIBIT (test)',
  });
  equal(b.label, LABEL_ALTERNATIEF);
  match(n.log.at(-1).uitkomst, /Alternatief "98%" uit GIBIT/);
  equal(m.voorstellen[0].beoordeling.status, 'open', 'puur');
  equal(kies({ alternatief: 0, reden: 'Wij volgen de GIBIT' }).voorstellen[0].beoordeling.reden, 'Wij volgen de GIBIT');

  const pve = maakMeetbaarPve(n);
  const c = pve.clausules[0];
  match(c.tekst[0], /ten minste 98% per maand\./);
  equal(c.plekken[0].label, LABEL_ALTERNATIEF);
  equal(c.plekken[0].zekerheid, 85);
  deepEqual(c.bronnen, [{ bronId: 'gibit-2025', titel: 'GIBIT (test)', plaats: 'p. 1', citaat: zin('98%'), voorstelId: v.id }]);
  equal(pve.meta.voorstellen.andereWaarde, 1);
  const md = meetbaarPve(n, 'md').inhoud;
  match(md, /= 98% \(alternatief gekozen door ambtenaar\)/);
  match(md, /Bron van de waarde:\*\* GIBIT \(test\), p\. 1/);

  // daarna zelf een waarde invullen: geen bron meer, en de keuze staat in de geschiedenis
  const zelf = kies({ waarde: '95%', reden: 'Eigen keuze' }, n);
  equal(zelf.voorstellen[0].beoordeling.alternatief, undefined);
  equal(zelf.voorstellen[0].beoordeling.geschiedenis[0].alternatief, 0);
  deepEqual(maakMeetbaarPve(zelf).clausules[0].bronnen, []);
});

test('mockrun: twee grootheden met kandidaten uit verschillende bronnen en één afgevallen kandidaat', async () => {
  const doc = { titel: 'BIA', tekst: leesBia() };
  const m = await draai(casus(), maakMockProvider({ meetwaardeFouten: DEMO_FOUTEN }), { inkoperDocumenten: [doc] });
  ok(m.voorstellen.filter((v) => v.alternatieven.length >= 1).length >= 2);
  for (const v of m.voorstellen) {
    const ids = [v.bron, ...v.alternatieven.map((a) => a.bron)].filter(Boolean).map((b) => b.bronId);
    equal(new Set(ids).size, ids.length, v.id);
    ok(ids.length <= 3, v.id);
  }
  const besch = voorstel(m, 'beschikbaarheid');
  equal(besch.status, 'voorgesteld');
  ok(besch.alternatieven.length >= 1);
  equal(besch.afgewezenKandidaten.length, 1);
});

test('csvCel neutraliseert formules, ook na witruimte of nieuwe regel', () => {
  for (const trigger of ['=1+1', '+1', '-1', '@SOM(A1)', '\t=x', '\r=x', '\n=x', ' =x', '  \t+x']) {
    const cel = csvCel(trigger);
    const kaal = cel.startsWith('"') ? cel.slice(1, -1).replace(/""/g, '"') : cel;
    ok(kaal.startsWith("'"), `niet geneutraliseerd: ${JSON.stringify(trigger)} → ${JSON.stringify(cel)}`);
    equal(kaal, `'${trigger}`);
  }
  equal(csvCel('=A;B"C'), '"\'=A;B""C"');
  equal(csvCel('gewoon'), 'gewoon');
  equal(csvCel('a=b'), 'a=b');
  equal(csvCel(null), '');
  equal(csvCel('x;y'), '"x;y"');
});

