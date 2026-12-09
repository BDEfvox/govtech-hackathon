import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as bronnen from '../src/bronnen.js';
import { maakMockProvider, maakGreenPT } from '../src/ai/provider.js';
import {
  maakMeetbaar, maakNiveauprofiel, pasProfielAan, wijzigProfiel, beoordeelVoorstel, maakMeetbaarPve, meetbaarPve,
  zoekPassages, bepaalZekerheid, bouwIndex, vulFeit, normaliseerWaarde, MeetbaarFout, SOV_DOELEN, LABEL_AANGEPAST,
} from '../src/meetbaar.js';
import { MEETREGELS, meetregel } from '../src/meetregels.js';

const SYSTEEM = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const lees = (rel) => JSON.parse(fs.readFileSync(path.join(SYSTEEM, rel), 'utf8'));
const corpus = bronnen.laadCorpus(lees('data/corpus.json'));
const selectie = lees('data/selectie-zaaksysteem-saas.json');
const casus = () => structuredClone(lees('casussen/zaaksysteem-saas.json'));
const klok = () => new Date('2026-12-10T09:00:00.000Z');
const DEMO_FOUTEN = { verzonnenCitaat: ['rapportagefrequentie'], waardeNietInCitaat: ['geheimhoudingsduur'] };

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
      const passages = [...gebruiker.matchAll(/### PASSAGE (\S+) \| [^\n]*\n([\s\S]*?)\n### EINDE PASSAGE/g)].map((m) => ({ id: m[1], tekst: m[2] }));
      const a = antwoord(id, passages) ?? { geenWaarde: true, reden: 'test' };
      return { tekst: JSON.stringify(a), model: 'teller', impact: { invoerTokens: 100, uitvoerTokens: 10, energieWh: 0.01, co2Gram: 0.001 } };
    },
  };
}
const draai = (c, provider, extra = {}) => maakMeetbaar(c, { selectie, corpus, bronnen, provider, nu: klok, ...extra });

const HELPDESK_CITAAT = 'De helpdesk is telefonisch bereikbaar op werkdagen tussen 08:00 en 17:00';

function heeftSleutel(x, naam) {
  if (Array.isArray(x)) return x.some((y) => heeftSleutel(y, naam));
  if (x && typeof x === 'object') return Object.entries(x).some(([k, v]) => k.toLowerCase() === naam || heeftSleutel(v, naam));
  return false;
}

// ---------------------------------------------------------------------------------------------
// Volledige mockrun

test('volledige mockrun op de zaaksysteem-casus', async () => {
  const m = await draai(casus(), maakMockProvider({ meetwaardeFouten: DEMO_FOUTEN }));
  assert.equal(m.clausules.length, 46);
  assert.equal(m.telling.openPlekken, 36);
  assert.deepEqual(m.telling.perSoort, { aanbestedingsfeit: 9, meetwaarde: 21, beleidskeuze: 4, inschrijver: 2 });
  assert.equal(m.telling.grootheden, 14);
  assert.equal(m.voorstellen.length, 14);
  assert.equal(m.ai.aanroepen, 14);
  assert.equal(m.ai.model, 'mock');
  // elke open plek heeft een status en wie hem invult
  for (const c of m.clausules) for (const p of c.openPlekken) {
    assert.ok(['ingevuld', 'open', 'voorgesteld', 'eenheid-past-niet', 'geen-voorstel'].includes(p.status), `${c.id}#${p.nr} ${p.status}`);
    if (p.status !== 'ingevuld') assert.ok(['inkoper', 'inschrijver', 'ambtenaar'].includes(p.wie), `${c.id}#${p.nr}`);
  }
  // één voorstel per grootheid, met alle plekken waar het gebruikt wordt
  const besch = m.voorstellen.find((v) => v.grootheid === 'beschikbaarheid');
  assert.deepEqual(besch.gebruiktIn.map((x) => x.clausuleId), ['beschikbaarheid', 'ict-beschikbaarheid', 'bijlage-c']);
  // de bewust ingebouwde fouten van de mock worden door de controles gevangen
  const verz = m.voorstellen.find((v) => v.grootheid === 'rapportagefrequentie');
  assert.equal(verz.status, 'afgewezen');
  assert.equal(verz.controles.citaatInBron, false);
  assert.equal(verz.zekerheid, 0);
  const buiten = m.voorstellen.find((v) => v.grootheid === 'geheimhoudingsduur');
  assert.equal(buiten.controles.waardeInCitaat, false);
  assert.ok(buiten.zekerheid <= 30);
  // SOV-doelen, vorm, bewijs
  assert.equal(m.clausules.filter((c) => c.sov.length).length, 13);
  for (const c of m.clausules.filter((x) => x.sov.length)) assert.equal(c.vorm, 'minimumeis');
  for (const c of m.clausules) assert.ok(c.bewijs && c.moment && c.soortRegel, c.id);
  // log: alleen de vier soorten beslissers
  for (const s of m.log) assert.ok(['regel', 'taalmodel', 'code', 'ambtenaar'].includes(s.wie), JSON.stringify(s));
  assert.deepEqual(m.log.map((s) => s.nr), m.log.map((_, i) => i + 1));
  assert.ok(m.log.some((s) => s.actie === 'beleidskeuze' && s.uitkomst.startsWith('niet-gedraaid')));
  // afvallers met reden
  assert.equal(m.selectie.afvallers.length, 73);
  assert.ok(m.selectie.afvallers.every((a) => a.reden));
});

test('nergens het veld svb (Meetbaar en PvE)', async () => {
  assert.ok(!heeftSleutel(selectie, 'svb'));
  const m = await draai(casus(), maakMockProvider());
  assert.ok(!heeftSleutel(m, 'svb'));
  assert.ok(!heeftSleutel(maakMeetbaarPve(m), 'svb'));
  assert.ok(!/"svb/i.test(JSON.stringify(m)));
});

// ---------------------------------------------------------------------------------------------
// Aanbestedingsfeiten

test('aanbestedingsfeiten gaan nooit naar het taalmodel', async () => {
  const p = maakTeller();
  const m = await draai(casus(), p);
  assert.equal(p.prompts.length, 14);
  assert.equal(p.prompts.length, new Set(MEETREGELS.map((x) => x.id)).size);
  const ids = p.prompts.map((g) => /^id: (\S+)/m.exec(g)[1]);
  assert.deepEqual([...ids].sort(), [...new Set(ids)].sort());
  for (const g of p.prompts) {
    const waar = /WAAR DE WAARDE KOMT[^\n]*\n([\s\S]*?)\n\nOPDRACHT/.exec(g)[1];
    assert.doesNotMatch(waar, /ingangsdatum|gaat in op|rechtbank|arrondissement|factureert|Op deze overeenkomst zijn van toepassing|verwerkersovereenkomst|aansprakelijkheid|verlengen/i);
  }
  const feiten = m.clausules.flatMap((c) => c.openPlekken.filter((x) => x.soort === 'aanbestedingsfeit').map((x) => ({ c: c.id, ...x })));
  assert.equal(feiten.length, 9);
  const vind = (feit) => feiten.find((x) => x.feit === feit);
  assert.equal(vind('algemene-voorwaarden').waarde, 'GIBIT 2025');
  assert.equal(vind('verwerkersovereenkomst').waarde, 'VNG Standaard Verwerkersovereenkomst Gemeenten');
  assert.equal(vind('looptijd').waarde, '4 jaar');
  assert.equal(vind('looptijd').herkomst, 'voorbeeldwaarde casus');
  // wat de casus niet noemt, blijft open: niets verzinnen
  for (const f of ['ingangsdatum', 'verlengingen-aantal', 'verlengingsduur', 'arrondissement', 'facturering', 'aansprakelijkheid']) {
    assert.equal(vind(f).waarde, null, f);
    assert.equal(vind(f).wie, 'inkoper', f);
    assert.match(vind(f).reden, /in te vullen door inkoper/, f);
  }
});

test('vulFeit: looptijd alleen in hele jaren, verwerkersovereenkomst alleen voor gemeenten', () => {
  assert.equal(vulFeit('looptijd', { func: { looptijdMaanden: 41 } }).waarde, null);
  assert.equal(vulFeit('looptijd', { func: { looptijdMaanden: 36 } }).waarde, '3 jaar');
  assert.equal(vulFeit('algemene-voorwaarden', { func: { bestuurslaag: 'rijk' } }).waarde, 'ARBIT-2022');
  assert.equal(vulFeit('verwerkersovereenkomst', { func: { bestuurslaag: 'provincie' } }).waarde, null);
  assert.equal(vulFeit('arrondissement', { func: { arrondissement: 'Midden-Nederland' } }).waarde, 'Midden-Nederland');
});

test('een echte (niet-voorbeeld) casus geeft herkomst "invoer inkoper"', async () => {
  const c = casus();
  delete c.voorbeeld;
  const m = await draai(c, maakTeller());
  const p = m.clausules.find((x) => x.id === 'duur').openPlekken.find((x) => x.feit === 'looptijd');
  assert.equal(p.herkomst, 'invoer inkoper');
});

// ---------------------------------------------------------------------------------------------
// Controles en zekerheid

test('een verzonnen citaat wordt afgewezen', async () => {
  const p = maakTeller((id, ps) => (id === 'beschikbaarheid' ? { waarde: '99,9%', passageId: ps[0].id, citaat: 'De leverancier garandeert altijd een beschikbaarheid van 99,9% per maand.' } : null));
  const m = await draai(casus(), p);
  const v = m.voorstellen.find((x) => x.grootheid === 'beschikbaarheid');
  assert.equal(v.status, 'afgewezen');
  assert.equal(v.waarde, null);
  assert.equal(v.zekerheid, 0);
  assert.match(v.afgewezen.reden, /niet letterlijk/);
  for (const c of m.clausules) for (const x of c.openPlekken) if (x.voorstelId === v.id) assert.equal(x.status, 'geen-voorstel');
  assert.ok(m.log.some((s) => s.wie === 'code' && s.actie === 'citaatcontrole' && s.onderwerp === v.id && /Afgewezen/.test(s.uitkomst)));
});

test('een waarde die niet in het citaat staat geeft zekerheid ≤ 30', async () => {
  const p = maakTeller((id) => (id === 'helpdesktijden' ? { waarde: '07:00-19:00', passageId: 'hilversum-esb-leidraad#152', citaat: HELPDESK_CITAAT } : null));
  const m = await draai(casus(), p);
  const v = m.voorstellen.find((x) => x.grootheid === 'helpdesktijden');
  assert.equal(v.controles.citaatInBron, true);
  assert.equal(v.controles.waardeInCitaat, false);
  assert.equal(v.status, 'waarde-niet-in-citaat');
  assert.ok(v.zekerheid <= 30);
  assert.match(v.zekerheidRegel, /niet letterlijk in het citaat/);
  const plekken = m.clausules.flatMap((c) => c.openPlekken.filter((x) => x.voorstelId === v.id));
  assert.ok(plekken.length && plekken.every((x) => x.gemarkeerd === true));
});

test('een geldig precedent geeft 55% met het label "alleen precedent"', async () => {
  const p = maakTeller((id) => (id === 'helpdesktijden' ? { waarde: '08:00-17:00', passageId: 'hilversum-esb-leidraad#152', citaat: HELPDESK_CITAAT } : null));
  const m = await draai(casus(), p);
  const v = m.voorstellen.find((x) => x.grootheid === 'helpdesktijden');
  assert.equal(v.status, 'voorgesteld');
  assert.equal(v.zekerheid, 55);
  assert.equal(v.label, 'alleen precedent');
  assert.equal(v.bron.soort, 'aanbesteding');
  assert.equal(v.bron.passageId, 'hilversum-esb-leidraad#152');
});

test('leave-one-out: een uitgesloten bron komt niet in de zoekresultaten en telt niet bij de citaatcontrole', async () => {
  const uitsluiten = new Set(['hilversum-esb-leidraad']);
  for (const g of MEETREGELS) {
    const { passageIds, toegestaan } = zoekPassages(g, { corpus, bronnen, uitsluiten });
    assert.ok(!toegestaan.includes('hilversum-esb-leidraad'), g.id);
    assert.ok(passageIds.every((id) => !id.startsWith('hilversum-esb-leidraad#')), g.id);
  }
  // zonder uitsluiting staat Hilversum er wel in (anders test dit niets)
  assert.ok(zoekPassages(meetregel('helpdesktijden'), { corpus, bronnen }).passageIds.some((id) => id.startsWith('hilversum-esb-leidraad#')));

  const c = casus();
  c.uitsluitenBronnen = ['hilversum-esb-leidraad'];
  const p = maakTeller((id) => (id === 'helpdesktijden' ? { waarde: '08:00-17:00', passageId: 'hilversum-esb-leidraad#152', citaat: HELPDESK_CITAAT } : null));
  const m = await draai(c, p);
  for (const g of p.prompts) assert.doesNotMatch(g, /### PASSAGE hilversum-esb-leidraad#/);
  const v = m.voorstellen.find((x) => x.grootheid === 'helpdesktijden');
  assert.equal(v.status, 'afgewezen');
  assert.equal(v.zekerheid, 0);
  assert.deepEqual(m.casus.uitsluitenBronnen, ['hilversum-esb-leidraad']);
});

test('zekerheid volgens de tabel in §5', () => {
  const z = (bronSoort, waardeInCitaat = true, andereAanbestedingen = 0) => bepaalZekerheid({ bronSoort, citaatGevonden: true, waardeInCitaat, andereAanbestedingen }).zekerheid;
  assert.equal(z('wet'), 95);
  for (const s of ['norm', 'handreiking', 'beleid', 'voorwaarden']) assert.equal(z(s), 85);
  assert.equal(z('inkoper'), 80);
  assert.equal(z('aanbesteding'), 55);
  assert.equal(z('aanbesteding', true, 1), 70);
  assert.equal(z('wet', false), 30);
  assert.equal(z('aanbesteding', false, 1), 30);
  assert.equal(bepaalZekerheid({ bronSoort: 'wet', citaatGevonden: false, waardeInCitaat: false }).zekerheid, 0);
  assert.equal(bepaalZekerheid({ bronSoort: null, citaatGevonden: true, waardeInCitaat: true }).zekerheid, 0);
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
  const sel = { bron: 'test', gekozen: [{ id: 'x', titel: 'Een andere naam', bron: 'test', clausule: {
    hoofdstuk: 'Dienstverlening', titel: 'Een andere naam',
    tekst: ['Leverancier garandeert een beschikbaarheid van ten minste [INVULLEN: percentage] per maand.'],
    openPlekken: [{ lid: 0, label: 'percentage', start: 58, eind: 80 }],
  } }], afvallers: [] };
  const p = maakTeller((id) => (id === 'beschikbaarheid' ? { waarde: '99,5%', passageId: 'a#1', citaat: 'De beschikbaarheid van de dienst bedraagt minimaal 99,5% per maand' } : null));
  const c = { naam: 'test', selectie: { niveau: 2 }, func: {} };
  const m = await maakMeetbaar(c, { selectie: sel, corpus: mini, bronnen, provider: p, nu: klok });
  const v = m.voorstellen[0];
  assert.equal(v.zekerheid, 70);
  assert.equal(v.precedenten.length, 1, 'b1 en b2 zijn één aanbesteding; c gaat over iets anders');
  assert.equal(v.precedenten[0].aanbesteding, 'kenmerk-2');
  assert.equal(m.clausules[0].openPlekken[0].waarde, '99,5%');

  const m2 = await maakMeetbaar({ ...c, uitsluitenBronnen: ['b1', 'b2'] }, { selectie: sel, corpus: mini, bronnen, provider: p, nu: klok });
  assert.equal(m2.voorstellen[0].zekerheid, 55);
  assert.deepEqual(m2.voorstellen[0].precedenten, []);
});

test('documenten van de inkoper worden een sessiebron met zekerheid 80', async () => {
  const doc = { titel: 'BIA zaaksysteem', tekst: 'Uitkomst van de BIA.\n\nNa een verstoring moet de dienst binnen vier uur weer beschikbaar zijn, volgens de BIA van 2026.' };
  const p = maakTeller((id, ps) => {
    if (id !== 'hersteltijd') return null;
    const eigen = ps.find((x) => x.id.startsWith('inkoper:'));
    return { waarde: '4 uur', passageId: eigen.id, citaat: 'Na een verstoring moet de dienst binnen vier uur weer beschikbaar zijn' };
  });
  const m = await draai(casus(), p, { inkoperDocumenten: [doc] });
  const v = m.voorstellen.find((x) => x.grootheid === 'hersteltijd');
  assert.equal(v.bron.bronId, 'inkoper:1');
  assert.equal(v.bron.soort, 'inkoper');
  assert.equal(v.zekerheid, 80);
  assert.equal(v.label, 'document van de inkoper');
  assert.deepEqual(m.casus.inkoperDocumenten, [{ bronId: 'inkoper:1', titel: 'BIA zaaksysteem' }]);
  // de eenheid past bij "[INVULLEN: aantal uur]" en "[INVULLEN: uren]"
  const plekken = m.clausules.flatMap((c) => c.openPlekken.filter((x) => x.voorstelId === v.id));
  assert.ok(plekken.length >= 3);
  for (const x of plekken) assert.equal(x.waarde, '4 uur');
});

test('een eenheid die niet past, wordt niet omgerekend (werkdag in een plek voor minuten)', async () => {
  const citaat = 'uur kan worden gecontinueerd en waarbij het verlies van gegevens maximaal 1 werkdag kan bedragen';
  const p = maakTeller((id) => (id === 'herstelpunt' ? { waarde: '1 werkdag', passageId: 'hilversum-esb-leidraad#153', citaat } : null));
  const m = await draai(casus(), p);
  const plek = (cid) => m.clausules.find((c) => c.id === cid).openPlekken.find((x) => x.grootheid === 'herstelpunt');
  assert.equal(plek('ict-beschikbaarheid').status, 'eenheid-past-niet');
  assert.equal(plek('ict-beschikbaarheid').waarde, null);
  assert.equal(plek('backup').status, 'voorgesteld');
  assert.equal(plek('backup').waarde, '1 werkdag');
});

test('zonder werkende provider worden de modelstappen "niet-gedraaid" gelogd', async () => {
  const m = await draai(casus(), maakGreenPT({ apiKey: '' }));
  assert.equal(m.ai.beschikbaar, false);
  assert.equal(m.ai.aanroepen, 0);
  for (const v of m.voorstellen) {
    assert.ok(['niet-gedraaid', 'geen-passages'].includes(v.status), v.id);
    assert.equal(v.zekerheid, 0);
  }
  assert.ok(m.log.filter((s) => s.wie === 'taalmodel').every((s) => s.uitkomst.startsWith('niet-gedraaid')));
});

test('een mislukte modelaanroep wordt gelogd en verder niets stil opgevuld', async () => {
  const p = { naam: 'kapot', beschikbaar: true, chatModel: 'kapot', async chat() { throw new Error('netwerk weg'); } };
  const m = await draai(casus(), p);
  assert.equal(m.ai.fouten, 14);
  for (const v of m.voorstellen) assert.equal(v.status, 'fout');
});

// ---------------------------------------------------------------------------------------------
// Profiel

test('niveauprofiel: alle acht doelen op het aangenomen niveau, herkomst "aanname casus"', () => {
  const p = maakNiveauprofiel(casus());
  assert.deepEqual(Object.keys(p), SOV_DOELEN);
  for (const d of SOV_DOELEN) {
    assert.equal(p[d].niveau, 3);
    assert.equal(p[d].vorm, 'minimumeis');
    assert.equal(p[d].herkomst, 'aanname casus');
    assert.equal(p[d].ondergrens, 0);
  }
});

test('pasProfielAan: alleen met reden, niet onder de ondergrens, gelogd', () => {
  const p = maakNiveauprofiel(casus(), { ondergrens: { 'SOV-3': 2 } });
  assert.throws(() => pasProfielAan(p, 'SOV-3', 4, '', 'Inkoper'), MeetbaarFout);
  assert.throws(() => pasProfielAan(p, 'SOV-3', 4, 'reden', ''), MeetbaarFout);
  assert.throws(() => pasProfielAan(p, 'SOV-3', 1, 'lager risico', 'Inkoper'), /ondergrens/);
  assert.throws(() => pasProfielAan(p, 'SOV-3', 5, 'reden', 'Inkoper'), /0 tot en met 4/);
  assert.throws(() => pasProfielAan(p, 'SOV-9', 3, 'reden', 'Inkoper'), /Onbekend doel/);
  const q = pasProfielAan(p, 'SOV-3', 4, 'BIA: zeer gevoelige gegevens', 'Inkoper', klok);
  assert.equal(q['SOV-3'].niveau, 4);
  assert.equal(q['SOV-3'].herkomst, LABEL_AANGEPAST);
  assert.deepEqual(q['SOV-3'].geschiedenis[0], { van: 3, naar: 4, vorigeHerkomst: 'aanname casus', reden: 'BIA: zeer gevoelige gegevens', door: 'Inkoper', op: '2026-12-10T09:00:00.000Z' });
  assert.equal(p['SOV-3'].niveau, 3, 'puur: het oude profiel blijft gelijk');
});

test('wijzigProfiel logt de wijziging en dat de selectie niet opnieuw is gedraaid', async () => {
  const m = await draai(casus(), maakTeller());
  const n = wijzigProfiel(m, 'SOV-2', 4, 'Rechtsmacht weegt zwaar', 'Inkoper', klok);
  assert.equal(n.profiel['SOV-2'].niveau, 4);
  const laatste = n.log.slice(-2);
  assert.equal(laatste[0].wie, 'ambtenaar');
  assert.match(laatste[1].uitkomst, /^niet-gedraaid: Octavians selectie/);
});

// ---------------------------------------------------------------------------------------------
// Beoordelen en PvE

test('beoordelen: akkoord, andere waarde (met reden) en afwijzen (met reden)', async () => {
  const m = await draai(casus(), maakMockProvider({ meetwaardeFouten: DEMO_FOUTEN }));
  const goed = m.voorstellen.find((v) => v.status === 'voorgesteld');
  const leeg = m.voorstellen.find((v) => v.waarde === null);
  assert.ok(goed && leeg);

  assert.throws(() => beoordeelVoorstel(m, goed.id, { oordeel: 'andere-waarde', waarde: '5 uur', door: 'Ambtenaar' }), /reden/);
  assert.throws(() => beoordeelVoorstel(m, goed.id, { oordeel: 'afgewezen', door: 'Ambtenaar' }), /reden/);
  assert.throws(() => beoordeelVoorstel(m, goed.id, { oordeel: 'akkoord' }), /door/);
  assert.throws(() => beoordeelVoorstel(m, goed.id, { oordeel: 'misschien', door: 'A' }), /Oordeel/);
  assert.throws(() => beoordeelVoorstel(m, leeg.id, { oordeel: 'akkoord', door: 'A' }), /geen gecontroleerde waarde/);
  assert.throws(() => beoordeelVoorstel(m, 'voorstel:bestaat-niet', { oordeel: 'akkoord', door: 'A' }), /Onbekend voorstel/);

  let n = beoordeelVoorstel(m, goed.id, { oordeel: 'akkoord', door: 'Ambtenaar' }, klok);
  assert.equal(n.voorstellen.find((v) => v.id === goed.id).beoordeling.status, 'akkoord');
  assert.equal(m.voorstellen.find((v) => v.id === goed.id).beoordeling.status, 'open', 'puur');
  n = beoordeelVoorstel(n, goed.id, { oordeel: 'afgewezen', reden: 'Past niet bij onze BIA', door: 'Ambtenaar' }, klok);
  const b = n.voorstellen.find((v) => v.id === goed.id).beoordeling;
  assert.equal(b.status, 'afgewezen');
  assert.equal(b.geschiedenis.length, 1);
  assert.equal(n.log.at(-1).wie, 'ambtenaar');
  assert.equal(n.log.at(-1).actie, 'beoordeling');
});

test('PvE: ingevulde waarden in de tekst, open plekken zichtbaar met wie ze invult, geen ruwe markers', async () => {
  let m = await draai(casus(), maakMockProvider({ meetwaardeFouten: DEMO_FOUTEN }));
  const besch = m.voorstellen.find((v) => v.grootheid === 'beschikbaarheid');
  const zegg = m.voorstellen.find((v) => v.grootheid === 'storingsdienst');
  assert.equal(zegg.waarde, null, 'de mock geeft geen tekstwaarde');
  m = beoordeelVoorstel(m, besch.id, { oordeel: 'andere-waarde', waarde: '99,8%', reden: 'Kernsysteem: hogere norm', door: 'Ambtenaar' }, klok);
  m = beoordeelVoorstel(m, zegg.id, { oordeel: 'andere-waarde', waarde: '24 uur per dag, 7 dagen per week', reden: 'Eigen keuze', door: 'Ambtenaar' }, klok);
  const pve = maakMeetbaarPve(m);
  const c = (id) => pve.clausules.find((x) => x.id === id);
  // dezelfde aangepaste waarde in alle plekken van de grootheid
  assert.match(c('beschikbaarheid').tekst[0], /ten minste 99,8% per maand/);
  assert.match(c('ict-beschikbaarheid').tekst[0], /ten minste 99,8% per maand/);
  assert.match(c('bijlage-c').tekst[0], /Beschikbaarheid: 99,8%\./);
  assert.match(c('bijlage-c').tekst[2], /Storingsdienst: 24 uur per dag, 7 dagen per week\./);
  assert.equal(c('beschikbaarheid').plekken[0].label, LABEL_AANGEPAST);
  // feiten en open plekken
  assert.match(c('voorwaarden').tekst[0], /van toepassing: GIBIT 2025\./);
  assert.match(c('duur').tekst[0], /\[in te vullen door inkoper: ingangsdatum\] en duurt 4 jaar\./);
  assert.match(c('bijlage-d').tekst[1], /\[in te vullen door inschrijver: tabel door Leverancier\]/);
  assert.match(c('gunning-soevereiniteit').tekst[0], /\[beleidskeuze, in te vullen door inkoper: percentage\]/);
  // variabelen ingevuld; een onbekende blijft zichtbaar
  assert.match(c('voorwerp').tekst[0], /^Leverancier levert aan Gemeente Voorbeeldstad de dienst Zaaksysteem als SaaS/);
  assert.match(c('bijlage-a').tekst[0], /\[gegevens: in te vullen door inkoper\]/);
  for (const k of pve.clausules) for (const t of k.tekst) {
    assert.doesNotMatch(t, /\[INVULLEN|\{\{/, `${k.id}: ${t}`);
  }
  // per clausule de velden voor het bestek
  for (const k of pve.clausules) for (const veld of ['soortRegel', 'bewijs', 'moment', 'sov', 'vorm', 'bronnen']) assert.ok(veld in k, `${k.id}.${veld}`);
  assert.equal(pve.meta.voorstellen.andereWaarde, 2);
  assert.equal(pve.dekking.length, 3);
});

test('PvE-export naar CSV en Markdown', async () => {
  const m = await draai(casus(), maakMockProvider());
  const csv = meetbaarPve(m, 'csv');
  assert.equal(csv.mime, 'text/csv; charset=utf-8');
  assert.match(csv.inhoud, /^﻿Nr;Clausule;Hoofdstuk;Soort regel;SOV-doel;Vorm;Tekst;Nog in te vullen \(wie\);Bewijs;Moment van bewijs;Bronnen/);
  assert.equal(csv.inhoud.trimEnd().split('\r\n').length >= 47, true);
  const md = meetbaarPve(m, 'md');
  assert.match(md.inhoud, /^# Programma van Eisen \(meetbaar\): Zaaksysteem als SaaS/);
  assert.match(md.inhoud, /## Dekking van wettelijke plichten/);
  assert.match(md.inhoud, /Europese drempel.*niet gedekt/);
  assert.equal(JSON.parse(meetbaarPve(m, 'json').inhoud).clausules.length, 46);
  assert.throws(() => meetbaarPve(m, 'doc'), /Onbekend formaat/);
});

test('dekking: de drie wettelijke plichten van deze casus, nooit stil weggelaten', async () => {
  const m = await draai(casus(), maakTeller());
  const d = Object.fromEntries(m.dekking.map((x) => [x.wetRegel, x]));
  assert.deepEqual(Object.keys(d).sort(), ['avg-28-1', 'drempel', 'gibit']);
  assert.equal(d['avg-28-1'].status, 'gedekt');
  assert.ok(d['avg-28-1'].gedektDoor.some((x) => x.clausuleId === 'verwerkersrelatie'));
  assert.equal(d.gibit.status, 'gedekt');
  assert.deepEqual(d.gibit.gedektDoor, [{ clausuleId: 'voorwaarden', plekNr: 1, via: 'aanbestedingsfeit' }]);
  assert.equal(d.drempel.status, 'niet gedekt');
  assert.ok(d.drempel.toelichting);
  assert.ok(d.drempel.bron.citaat);
});

test('vage termen zijn alleen een melding', async () => {
  const m = await draai(casus(), maakTeller());
  assert.ok(m.vaag.length >= 3);
  assert.ok(m.vaag.some((v) => v.clausuleId === 'dataoverdracht' && v.term === 'gangbaar'));
  for (const v of m.vaag) assert.match(v.melding, /alleen een melding/);
});

test('normaliseerWaarde wordt ook vanuit meetbaar.js geëxporteerd', () => {
  assert.equal(normaliseerWaarde('vier uur'), '4 uur');
});

test('een waarde met extra woorden komt niet dubbel in de tekst ("99,5% per maand")', async () => {
  const citaat = 'De beschikbaarheid van de Oplossing wordt voor minimaal 99,5% per\nmaand gegarandeerd.';
  const p = maakTeller((id) => {
    if (id === 'beschikbaarheid') return { waarde: '99,5% per maand', passageId: 'hilversum-esb-leidraad#153', citaat };
    if (id === 'geheimhoudingsduur') return { waarde: 2, passageId: 'x', citaat: 'geen echt citaat maar wel lang genoeg om te tellen' };
    return null;
  });
  let m = await draai(casus(), p);
  const v = m.voorstellen.find((x) => x.grootheid === 'beschikbaarheid');
  assert.equal(v.status, 'voorgesteld');
  m = beoordeelVoorstel(m, v.id, { oordeel: 'akkoord', door: 'Ambtenaar' }, klok);
  const pve = maakMeetbaarPve(m);
  const tekst = pve.clausules.find((c) => c.id === 'beschikbaarheid').tekst[0];
  assert.match(tekst, /ten minste 99,5% per maand\./);
  assert.equal(tekst.match(/per maand/g).length, 1);
  // een getal als waarde (geen tekst) is geen fout in het antwoord; het citaat wordt gewoon gecontroleerd
  assert.equal(m.voorstellen.find((x) => x.grootheid === 'geheimhoudingsduur').status, 'afgewezen');
});

test('profielkeuze: huidig niveau uit het profiel, een doelniveau blijft open', async () => {
  const tekst = 'Leverancier groeit van [INVULLEN: startniveau] naar [INVULLEN: doelniveau] binnen de looptijd.';
  const plek = (label) => {
    const m = `[INVULLEN: ${label}]`;
    const start = tekst.indexOf(m);
    return { lid: 0, label, start, eind: start + m.length };
  };
  const sel = { bron: 'test', gekozen: [{ id: 'g', titel: 'Groeipad', bron: 'EU Cloud Sovereignty Framework, SOV-3', clausule: {
    hoofdstuk: 'Soevereiniteit', titel: 'Groeipad', tekst: [tekst], openPlekken: [plek('startniveau'), plek('doelniveau')],
  } }], afvallers: [] };
  const m = await maakMeetbaar(casus(), { selectie: sel, corpus, bronnen, provider: maakTeller(), nu: klok });
  const [start, doel] = m.clausules[0].openPlekken;
  assert.equal(start.soort, 'profielkeuze');
  assert.equal(start.waarde, 'SEAL-3');
  assert.equal(start.herkomst, 'aanname casus');
  assert.equal(doel.soort, 'profielkeuze');
  assert.equal(doel.waarde, null);
  assert.equal(doel.wie, 'inkoper');
  assert.equal(m.ai.aanroepen, 0);
});
