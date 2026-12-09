import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import * as echteBronnen from '../src/bronnen.js';
import {
  maakGreenPT, maakMockProvider, normaliseerImpact, AiFout,
  verifieer, zoekExtra, signaleer, haalJson, korteHash, prompts, isGesignaleerd,
} from '../src/ai/index.js';

// ── kleine in-memory nep-bronnen voor de unittests ──
const corpus = {
  bronnen: [
    { id: 'gibit', titel: 'GIBIT 2025', versie: '2025', url: 'https://example.test/gibit', opgehaald: '2026-12-09' },
    { id: 'vng', titel: 'VNG Handreiking Cloud', versie: 'juli 2026', url: 'https://example.test/vng', opgehaald: '2026-12-09' },
  ],
  passages: [
    { id: 'gibit#1', bronId: 'gibit', plaats: 'art. 29', tekst: 'De leverancier stelt bij einde van de overeenkomst alle gegevens beschikbaar in een open formaat. De leverancier werkt mee aan de overdracht naar een andere leverancier.' },
    { id: 'gibit#2', bronId: 'gibit', plaats: 'art. 30', tekst: 'Sleutels voor versleuteling worden beheerd door de opdrachtgever en niet door de leverancier zelf.' },
    { id: 'vng#1', bronId: 'vng', plaats: 'Bijlage PvE, G11', tekst: 'Data en dienstverlening vallen onder Europese wetgeving of gelijkwaardige bescherming. Subverwerkers worden vooraf gemeld aan de opdrachtgever.' },
  ],
};
const norm = (t) => String(t).normalize('NFKC').replace(/\s+/g, ' ').trim().toLowerCase();
const bronnen = {
  normaliseer: norm,
  passage: (c, id) => c.passages.find((p) => p.id === id) || null,
  bron: (c, id) => c.bronnen.find((b) => b.id === id) || null,
  zoek: (c, q, { k = 5 } = {}) => {
    const w = new Set(norm(q).split(/\W+/).filter((x) => x.length > 3));
    return c.passages
      .map((p) => ({ passageId: p.id, bronId: p.bronId, score: norm(p.tekst).split(/\W+/).filter((x) => w.has(x)).length }))
      .filter((h) => h.score > 0).sort((a, b) => b.score - a.score).slice(0, k);
  },
  vindCitaat: (c, citaat, { passageId } = {}) => {
    const n = norm(citaat);
    if (n.length < 25) return { gevonden: false, reden: 'te kort' };
    const lijst = passageId ? c.passages.filter((p) => p.id === passageId) : c.passages;
    for (const p of lijst) if (norm(p.tekst).includes(n)) return { gevonden: true, bronId: p.bronId, passageId: p.id, plaats: p.plaats, context: p.tekst };
    return { gevonden: false, reden: 'niet gevonden' };
  },
};

const invoer = {
  naam: 'GEHEIME-NAAM', organisatie: 'GEHEIME-ORG', seal: 'seal4',
  func: { omschrijving: 'Gehost integratieplatform voor koppelingen', leveringsmodel: 'saas', persoonsgegevens: true, bestuurslaag: 'gemeente', tendersoort: 'ict-integratie' },
  svb: 'NIET-VERSTUREN', svbMaatregelen: ['NIET-VERSTUREN'],
};
const kandidaten = [
  { id: 'sjabloon:exit', titel: 'Exit en gegevens in open formaat', tekst: 'Leverancier stelt gegevens beschikbaar in een open formaat bij einde van de overeenkomst.', passageIds: ['gibit#1', 'gibit#2'] },
  { id: 'sjabloon:onzin', titel: 'Zonnepanelen op het dak', tekst: 'Kantoor wordt verwarmd.', passageIds: ['vng#1'] },
];
const logger = () => { const l = []; return { l, log: (s) => l.push(s) }; };

// ── json.js ──
test('haalJson: hekken, denktekst en tekst eromheen', () => {
  assert.deepEqual(haalJson('```json\n{"a":1}\n```'), { a: 1 });
  assert.deepEqual(haalJson('<think>hmm {x}</think>Hier: {"a":{"b":"}"}} klaar'), { a: { b: '}' } });
  assert.deepEqual(haalJson('Tekst met {accolade} en dan [1,2]'), [1, 2]);
  assert.throws(() => haalJson('geen json'), /geen geldige JSON/);
  assert.throws(() => haalJson(''), /leeg antwoord/);
  assert.equal(korteHash('abc'), korteHash('abc'));
  assert.notEqual(korteHash('abc'), korteHash('abd'));
});

test('haalJson: afgekapt buitenste JSON levert geen afgesloten binnenste fragment op', () => {
  for (const tekst of [
    '{"resultaten":[{"eisId":"x"}]',
    '[{"eisId":"x"}',
    '```json\n{"resultaten":[{}]\n```',
    '{"resultaten":\n```json\n[{}]\n```',
  ]) {
    assert.throws(() => haalJson(tekst), /buitenste JSON-structuur is niet correct afgesloten/);
  }
});

test('haalJson: onafgesloten think-blok levert geen JSON op', () => {
  for (const tekst of ['<think>hier is {"resultaten":[]}', '<think><think></think>{"resultaten":[]}']) {
    assert.throws(() => haalJson(tekst), /antwoord bevat een niet afgesloten <think>-blok/);
  }
});

// ── mock + verificatie ──
test('verifieer met mock: letterlijk citaat gevonden, irrelevante eis zonder bron', async () => {
  const { l, log } = logger();
  const uit = await verifieer(kandidaten, { provider: maakMockProvider(), corpus, bronnen, log });
  assert.equal(uit.length, 2);
  assert.equal(uit[0].kandidaatId, 'sjabloon:exit');
  assert.ok(uit[0].bron, 'bron verwacht');
  assert.equal(uit[0].bron.bronId, 'gibit');
  assert.equal(uit[0].bron.verificatie, 'onderbouwd-met-citaat');
  assert.equal(uit[0].bron.gevondenDoor, 'chat-llm');
  assert.ok(bronnen.vindCitaat(corpus, uit[0].bron.citaat).gevonden);
  assert.equal(uit[1].bron, null);
  assert.equal(uit[1].steunt, 'nee');
  assert.ok(l.some((s) => s.wie === 'Chat-LLM' && s.actie === 'verificatie' && s.kandidaatId === 'sjabloon:exit' && s.model === 'mock'));
  assert.ok(l.some((s) => s.wie === 'Regel' && s.actie === 'citaatcontrole' && s.kandidaatId === 'sjabloon:exit'));
});

test('verifieer: citaat dat niet letterlijk klopt wordt afgewezen', async () => {
  const provider = {
    naam: 'test', beschikbaar: true,
    chat: async () => ({
      tekst: JSON.stringify({ resultaten: [{ eisId: 'sjabloon:exit', steunt: 'ja', passageId: 'gibit#1', citaat: 'De leverancier stelt bij einde van de overeenkomst alle data beschikbaar in een open formaat.', uitleg: 'x' }] }),
      model: 'test-model', impact: { energieWh: 0.02, co2Gram: 0.002 },
    }),
  };
  const { l, log } = logger();
  const [r] = await verifieer([kandidaten[0]], { provider, corpus, bronnen, log });
  assert.equal(r.bron, null);
  assert.equal(r.steunt, 'nee');
  assert.equal(r.uitleg, null);
  assert.equal(r.verworpen, 'citaat niet letterlijk gevonden');
  assert.ok(l.some((s) => s.actie === 'verificatie' && /\(ja\).*afgewezen/.test(s.uitkomst)));
  assert.ok(l.some((s) => s.wie === 'Regel' && s.actie === 'citaatcontrole' && /niet letterlijk/.test(s.uitkomst)));
});

test('verifieer: geen citaat geeft geen modeluitleg terug', async () => {
  for (const steunt of ['ja', 'deels', 'nee', 'geen']) {
    const provider = {
      chat: async () => ({
        tekst: JSON.stringify({ resultaten: [{ eisId: kandidaten[0].id, steunt, citaat: null, uitleg: 'Een modelclaim zonder citaat.' }] }),
        model: 'm', impact: null,
      }),
    };
    const [r] = await verifieer([kandidaten[0]], { provider, corpus, bronnen });
    assert.equal(r.bron, null);
    assert.equal(r.steunt, 'nee');
    assert.equal(r.uitleg, null);
    if (steunt === 'ja' || steunt === 'deels') assert.match(r.verworpen, /geen citaat/);
  }
});

test('verifieer: mock leest meerregelige eisen en de echte VNG-bron controleert het citaat', async () => {
  const data = JSON.parse(readFileSync(new URL('../data/corpus.json', import.meta.url), 'utf8'));
  const echtCorpus = echteBronnen.laadCorpus(data);
  const bronId = 'vng-handreiking-cloud-2026';
  const passage = echtCorpus.passages.find((p) => p.bronId === bronId && p.plaats === 'G11');
  assert.ok(passage, 'VNG-passage G11 verwacht');
  const kandidaat = {
    id: 'vng:G11',
    titel: 'G11',
    tekst: 'Randvoorwaarde voor de opdracht.\nData en dienstverlening vallen onder Europese wetgeving of een gelijkwaardig beschermingsniveau.',
    bronHint: 'VNG Handreiking Cloud, G11',
    passageIds: [passage.id],
  };
  const provider = maakMockProvider();
  const deps = { corpus: echtCorpus, bronnen: echteBronnen };
  const [goed] = await verifieer([kandidaat], { ...deps, provider });
  assert.ok(goed.bron, 'onderbouwde Bron verwacht');
  assert.equal(goed.bron.bronId, bronId);
  assert.equal(goed.bron.passageId, passage.id);
  assert.equal(goed.bron.verificatie, 'onderbouwd-met-citaat');
  assert.equal(echteBronnen.vindCitaat(echtCorpus, goed.bron.citaat, { passageId: passage.id }).gevonden, true);

  const gewijzigd = {
    ...provider,
    async chat(verzoek) {
      const antwoord = await provider.chat(verzoek);
      const inhoud = JSON.parse(antwoord.tekst);
      inhoud.resultaten[0].citaat = `Onjuist toegevoegd: ${inhoud.resultaten[0].citaat}`;
      return { ...antwoord, tekst: JSON.stringify(inhoud) };
    },
  };
  const [fout] = await verifieer([kandidaat], { ...deps, provider: gewijzigd });
  assert.equal(fout.bron, null);
  assert.equal(fout.steunt, 'nee');
  assert.equal(fout.uitleg, null);
  assert.equal(fout.verworpen, 'citaat niet letterlijk gevonden');

  const citaat = 'Europese wetgeving';
  const kort = { chat: async () => ({
    tekst: JSON.stringify({ resultaten: [{ eisId: kandidaat.id, steunt: 'ja', passageId: passage.id, citaat }] }),
    model: 'm', impact: null,
  }) };
  const { l, log } = logger();
  const [teKort] = await verifieer([kandidaat], { ...deps, provider: kort, log });
  const controle = echteBronnen.vindCitaat(echtCorpus, citaat, { passageId: passage.id });
  assert.match(controle.reden, /citaat te kort/);
  assert.equal(teKort.bron, null);
  assert.equal(teKort.steunt, 'nee');
  assert.ok(l.some((s) => s.actie === 'citaatcontrole' && s.uitkomst.includes(controle.reden)));
});

test('verifieer: citaat uit een niet-aangeboden passage telt niet', async () => {
  const provider = {
    chat: async () => ({ tekst: JSON.stringify({ resultaten: [{ eisId: 'sjabloon:exit', steunt: 'ja', passageId: 'vng#1', citaat: 'Data en dienstverlening vallen onder Europese wetgeving of gelijkwaardige bescherming.', uitleg: 'x' }] }), model: 'm', impact: null }),
  };
  const [r] = await verifieer([kandidaten[0]], { provider, corpus, bronnen });
  assert.equal(r.bron, null);
  assert.equal(r.verworpen, 'citaat niet letterlijk gevonden');
});

test('verifieer: batches van maximaal 8 en feedback komt in de prompt', async () => {
  const prompts_ = [];
  const provider = { chat: async ({ gebruiker }) => { prompts_.push(gebruiker); return { tekst: '{"resultaten":[]}', model: 'm', impact: null }; } };
  const veel = Array.from({ length: 10 }, (_, i) => ({ id: `k${i}`, titel: 't', tekst: 'x', passageIds: ['gibit#1'] }));
  const uit = await verifieer(veel, { provider, corpus, bronnen, feedback: 'Zoek in de VNG-bron, niet in GIBIT.' });
  assert.equal(prompts_.length, 2);
  assert.ok(prompts_.every((p) => p.includes('Zoek in de VNG-bron, niet in GIBIT.')));
  assert.equal((prompts_[0].match(/### EIS /g) || []).length, 8);
  // model gaf niets terug: eerlijk als niet-gecontroleerd (fout), niet als "nee"
  assert.ok(uit.every((r) => r.steunt === null && /geen antwoord/.test(r.fout)));
});

test('verifieer: onleesbare JSON of modelfout geeft fout per eis, geen crash, geen verzonnen uitkomst', async () => {
  const { l, log } = logger();
  const kapot = { chat: async () => ({ tekst: 'sorry, ik kan dit niet', model: 'm', impact: null }) };
  const [a] = await verifieer([kandidaten[0]], { provider: kapot, corpus, bronnen, log });
  assert.match(a.fout, /niet leesbaar/);
  const stuk = { chat: async () => { throw new AiFout('timeout', 'te traag'); } };
  const [b] = await verifieer([kandidaten[0]], { provider: stuk, corpus, bronnen, log });
  assert.match(b.fout, /te traag/);
  assert.ok(l.some((s) => /niet-gedraaid/.test(s.uitkomst)));
});

test('verifieer: afgekapt, zonder resultaten-key of onleesbaar geeft batchfouten met verdeelde impact', async () => {
  for (const [tekst, afgekapt, fout] of [
    ['{"resultaten":[]}', true, /max_tokens/],
    ['[]', false, /mist de lijst "resultaten"/],
    ['{"resultaten":[', false, /buitenste JSON-structuur/],
  ]) {
    const impact = { energieWh: 0.02, co2Gram: 0.002 };
    const provider = { chat: async () => ({ tekst, afgekapt, model: 'm', impact }) };
    const { l, log } = logger();
    const uit = await verifieer(kandidaten, { provider, corpus, bronnen, log });
    assert.equal(uit.length, 2);
    assert.deepEqual(l.map((s) => s.kandidaatId), kandidaten.map((k) => k.id));
    for (const r of uit) {
      assert.match(r.fout, fout);
      assert.equal(r.steunt, null);
    }
    for (const stap of l) {
      assert.match(stap.uitkomst, /^niet-gedraaid/);
      assert.equal(stap.model, 'm');
      assert.deepEqual(stap.impact, { energieWh: 0.01, co2Gram: 0.001, aandeel: 0.5 }); // één aanroep, gedeeld over 2 eisen
    }
  }
});

test('verifieer: zonder passageIds wordt bronnen.zoek gebruikt; zonder treffers geen modelaanroep', async () => {
  let aanroepen = 0;
  const provider = { chat: async () => { aanroepen++; return { tekst: '{"resultaten":[]}', model: 'm', impact: null }; } };
  const [r] = await verifieer([{ id: 'z', titel: 'Zzzz qqqq', tekst: 'wwww xxxx', passageIds: [] }], { provider, corpus, bronnen });
  assert.equal(aanroepen, 0);
  assert.equal(r.bron, null);
  const mock = await verifieer([{ id: 'e', titel: 'open formaat gegevens', tekst: 'gegevens beschikbaar open formaat einde overeenkomst', passageIds: [] }], { provider: maakMockProvider(), corpus, bronnen });
  assert.ok(mock[0].bron);
});

// ── extra ──
test('zoekExtra met mock: één voorstel met geldig citaat, één afgewezen', async () => {
  const { l, log } = logger();
  const bestaand = [{ id: 'sjabloon:exit', titel: 'Exit', tekst: 'x', bron: null }];
  const { voorstellen, verworpen } = await zoekExtra(invoer, bestaand, { provider: maakMockProvider(), corpus, bronnen, log, max: 8 });
  assert.equal(voorstellen.length, 1);
  assert.equal(verworpen.length, 1);
  assert.equal(verworpen[0].reden, 'citaat niet letterlijk gevonden');
  const v = voorstellen[0];
  assert.match(v.id, /^ai:[0-9a-f]{10}$/);
  assert.equal(v.id, `ai:${korteHash(norm(v.bron.citaat))}`);
  assert.equal(v.stroom, 'ai');
  assert.equal(v.catalogus, 'ai');
  assert.equal(v.bron.gevondenDoor, 'chat-llm');
  assert.equal(v.beoordeling.status, 'open');
  assert.ok(bronnen.vindCitaat(corpus, v.bron.citaat).gevonden);
  assert.ok(l.some((s) => s.actie === 'extra-voorstellen' && s.wie === 'Chat-LLM'));
});

test('zoekExtra: prompt bevat geen SVB, naam of organisatie; ongeldige velden en dubbelen gaan naar verworpen', async () => {
  let prompt;
  const goed = 'De leverancier werkt mee aan de overdracht naar een andere leverancier.';
  const provider = {
    chat: async ({ gebruiker }) => {
      prompt = gebruiker;
      const basis = { tekst: 'Eis tekst', soort: 'wens', bewijs: { wat: 'Document', sterkte: 3, moment: 'bij inschrijving' }, passageId: 'gibit#1', reden: 'r' };
      return { tekst: JSON.stringify({ voorstellen: [
        { ...basis, titel: 'Goed', citaat: goed },
        { ...basis, titel: 'Dubbel', citaat: goed },
        { ...basis, titel: 'Slechte soort', soort: 'verzonnen', citaat: goed },
        { ...basis, titel: 'Slecht bewijs', bewijs: { wat: 'x', sterkte: 9, moment: 'bij inschrijving' }, citaat: goed },
        { ...basis, titel: 'Bestaand', citaat: 'Sleutels voor versleuteling worden beheerd door de opdrachtgever' },
        { ...basis, titel: 'Zonder citaat', citaat: '' },
      ] }), model: 'm', impact: null };
    },
  };
  const bestaand = [{ id: 'x', titel: 'Bestaande eis', tekst: 't', bron: { citaat: 'Sleutels voor versleuteling worden beheerd door de opdrachtgever' } }];
  const { voorstellen, verworpen } = await zoekExtra(invoer, bestaand, { provider, corpus, bronnen, max: 8 });
  assert.equal(voorstellen.length, 1);
  assert.equal(voorstellen[0].titel, 'Goed');
  assert.equal(verworpen.length, 5);
  for (const geheim of ['NIET-VERSTUREN', 'GEHEIME-NAAM', 'GEHEIME-ORG']) assert.ok(!prompt.includes(geheim), geheim);
  assert.ok(prompt.includes('Gehost integratieplatform'));
});

test('zoekExtra: max wordt afgedwongen', async () => {
  const provider = { chat: async () => ({ tekst: JSON.stringify({ voorstellen: [
    { titel: 'A', tekst: 't', soort: 'wens', bewijs: { wat: 'd', sterkte: 3, moment: 'bij inschrijving' }, passageId: 'gibit#1', citaat: 'De leverancier werkt mee aan de overdracht naar een andere leverancier.' },
    { titel: 'B', tekst: 't', soort: 'wens', bewijs: { wat: 'd', sterkte: 3, moment: 'bij inschrijving' }, passageId: 'gibit#2', citaat: 'Sleutels voor versleuteling worden beheerd door de opdrachtgever' },
  ] }), model: 'm', impact: null }) };
  const r = await zoekExtra(invoer, [], { provider, corpus, bronnen, max: 1 });
  assert.equal(r.voorstellen.length, 1);
  assert.match(r.verworpen[0].reden, /maximum/);
});

test('zoekExtra: chatfout wordt gelogd vóór die wordt doorgegeven', async () => {
  const fout = new AiFout('timeout', 'te traag');
  const provider = { chatModel: 'm', chat: async () => { throw fout; } };
  const { l, log } = logger();
  await assert.rejects(() => zoekExtra(invoer, [], { provider, corpus, bronnen, log }), (e) => {
    assert.equal(e, fout);
    assert.equal(l.length, 1);
    assert.equal(l[0].actie, 'extra-voorstellen');
    assert.match(l[0].uitkomst, /^niet-gedraaid: modelaanroep mislukt: te traag/);
    assert.equal(l[0].model, 'm');
    assert.equal(l[0].impact, null);
    return true;
  });
});

test('zoekExtra: afgekapt, zonder voorstellen-key of onleesbaar logt niet-gedraaid en gooit', async () => {
  for (const [tekst, afgekapt, fout] of [
    ['{"voorstellen":[]}', true, /max_tokens/],
    ['[]', false, /mist de lijst "voorstellen"/],
    ['{"voorstellen":[', false, /buitenste JSON-structuur/],
  ]) {
    const impact = { energieWh: 0.02, co2Gram: 0.002 };
    const provider = { chat: async () => ({ tekst, afgekapt, model: 'm', impact }) };
    const { l, log } = logger();
    await assert.rejects(() => zoekExtra(invoer, [], { provider, corpus, bronnen, log }), (e) => {
      assert.match(e.message, fout);
      assert.equal(l.length, 1);
      assert.equal(l[0].actie, 'extra-voorstellen');
      assert.match(l[0].uitkomst, /^niet-gedraaid: antwoord niet leesbaar/);
      assert.equal(l[0].model, 'm');
      assert.deepEqual(l[0].impact, impact);
      return true;
    });
  }
});

// ── signalen ──
const suggesties = [
  { id: 'a', titel: 'A', tekst: 'ta', soort: 'wens', bewijs: {}, bron: { citaat: 'Een citaat dat lang genoeg is voor de test.' }, signalen: { bron: 'niet-gedraaid', relevantie: null, bronSteunt: null, vlaggen: [] } },
  { id: 'b', titel: 'B', tekst: 'tb', soort: 'wens', bewijs: {}, bron: null, signalen: { bron: 'niet-gedraaid', relevantie: null, bronSteunt: null, vlaggen: [] } },
  { id: 'c', titel: 'C', tekst: 'tc', soort: 'wens', bewijs: {}, bron: null, signalen: { bron: 'metis', relevantie: 0.9, bronSteunt: null, vlaggen: [] } },
];

test('signaleer: deterministisch, laat suggesties onaangeroerd, steun alleen bij citaat, max en reeds gesignaleerd', async () => {
  const kopie = JSON.stringify(suggesties);
  const { l, log } = logger();
  const provider = maakMockProvider({ model: 'demo-model' });
  const m1 = await signaleer(suggesties, invoer, { provider, log });
  assert.equal(JSON.stringify(suggesties), kopie, 'suggesties mogen niet veranderen');
  assert.deepEqual([...m1.keys()], ['a', 'b']); // c was al gesignaleerd
  assert.equal(m1.get('a').bron, 'mock');
  assert.equal(m1.get('a').model, 'demo-model');
  const gesignaleerd = { ...suggesties[0], signalen: m1.get('a') };
  assert.ok(isGesignaleerd(gesignaleerd));
  assert.equal((await signaleer([gesignaleerd], invoer, { provider })).size, 0);
  assert.equal(typeof m1.get('a').bronSteunt, 'number');
  assert.equal(m1.get('b').bronSteunt, null);
  for (const s of m1.values()) for (const v of s.vlaggen) {
    assert.ok(['merk', 'niet-toetsbaar', 'kennis-ipv-prestatie', 'nationaliteit'].includes(v.code));
    assert.ok(v.kans >= 0.5 && v.kans <= 1);
    assert.ok(v.vraag.endsWith('?'));
  }
  const m2 = await signaleer(suggesties, invoer, { provider });
  assert.deepEqual([...m2], [...m1]);
  const m3 = await signaleer(suggesties, invoer, { provider: maakMockProvider(), max: 1 });
  assert.deepEqual([...m3.keys()], ['a']);
  assert.ok(l.some((s) => s.wie === 'Metis' && s.actie === 'signalen' && s.kandidaatId === 'a'));
});

test('signaleer: vragen, omgekeerde toetsbaarheid, state zonder SVB/naam', async () => {
  let gezien;
  const provider = {
    signaalModel: 'metis',
    beslis: async ({ state, vragen }) => {
      gezien = { state, vragen };
      const kans = { relevantie: 0.8, steun: 0.7, merk: 0.1, toetsbaar: 0.2, kennis: 0.3, nationaliteit: 0.9 };
      return { antwoorden: vragen.map((v) => ({ id: v.id, antwoord: 'x', kans: kans[v.id] })), model: 'metis', impact: { energieWh: 0.001, co2Gram: 0.0001 } };
    },
  };
  const m = await signaleer([suggesties[0]], invoer, { provider });
  const s = m.get('a');
  assert.equal(s.bron, 'metis');
  assert.equal(s.model, 'metis');
  assert.equal(s.relevantie, 0.8);
  assert.equal(s.bronSteunt, 0.7);
  assert.deepEqual(s.vlaggen.map((v) => [v.code, v.kans]), [['niet-toetsbaar', 0.8], ['nationaliteit', 0.9]]);
  assert.equal(gezien.vragen.length, 6);
  assert.match(gezien.vragen[0].vraag, /^Is deze eis relevant voor Gehost integratieplatform voor koppelingen/);
  const json = JSON.stringify(gezien.state);
  for (const geheim of ['NIET-VERSTUREN', 'GEHEIME-NAAM', 'GEHEIME-ORG']) assert.ok(!json.includes(geheim));
  assert.equal(gezien.state.opdracht.seal, 'seal4');
});

test('signaleer: ontbrekende en niet-numerieke kansen maken de hele stap niet-gedraaid', async () => {
  const impact = { energieWh: 0.001, co2Gram: 0.0001 };
  const provider = {
    beslis: async ({ vragen }) => ({
      antwoorden: vragen.filter((v) => v.id !== 'merk').map(({ id }) => ({ id, kans: id === 'steun' ? '0.8' : 0.9 })),
      model: 'metis-test', impact,
    }),
  };
  const { l, log } = logger();
  const m = await signaleer([suggesties[0]], invoer, { provider, log });
  const reden = 'Metis gaf geen antwoord op: steun, merk';
  assert.deepEqual(m.get('a'), { bron: 'niet-gedraaid', model: 'metis-test', relevantie: null, bronSteunt: null, vlaggen: [], reden });
  assert.ok(isGesignaleerd({ signalen: m.get('a') }));
  assert.equal(l[0].uitkomst, `niet-gedraaid: ${reden}`);
  assert.deepEqual(l[0].impact, impact);
});

test('signaleer: mislukte aanroep → niet-gedraaid met reden, wordt niet opnieuw als open gezien', async () => {
  const provider = { beslis: async () => { throw new AiFout('http-503', 'GreenPT is tijdelijk niet beschikbaar (503)'); } };
  const { l, log } = logger();
  const m = await signaleer([suggesties[1]], invoer, { provider, log });
  const s = m.get('b');
  assert.equal(s.bron, 'niet-gedraaid');
  assert.match(s.reden, /503/);
  assert.ok(isGesignaleerd({ signalen: s }));
  assert.match(l[0].uitkomst, /niet-gedraaid/);
});

// ── GreenPT-client met nep-fetch ──
const chatAntwoord = (inhoud, extra = {}) => ({
  id: 'x', object: 'chat.completion', created: 1, model: 'glm-5.3',
  choices: [{ index: 0, message: { role: 'assistant', content: inhoud }, finish_reason: 'stop' }],
  usage: { prompt_tokens: 10, completion_tokens: 5, total_tokens: 15 },
  impact: { inferenceTime: { total: 1380, unit: 'ms' }, energy: { total: 7200, unit: 'Wms' }, emissions: { total: 47, unit: 'ugCO2e' }, version: '20250922' },
  ...extra,
});
const json = (obj, status = 200, headers = {}) => new Response(JSON.stringify(obj), { status, headers: { 'content-type': 'application/json', ...headers } });
const SLEUTEL = 'sk-geheim-1234567890abcdef';
const maak = (fetch, extra = {}) => maakGreenPT({ apiKey: SLEUTEL, fetch, slaap: async () => {}, ...extra });

test('GreenPT chat: verzoekvorm, headers, model en impact genormaliseerd', async () => {
  let req;
  const p = maak(async (url, init) => { req = { url, init, body: JSON.parse(init.body) }; return json(chatAntwoord('{"ok":true}')); });
  const r = await p.chat({ systeem: 'S', gebruiker: 'G', json: true, maxTokens: 500, temperatuur: 0 });
  assert.equal(req.url, 'https://api.greenpt.ai/v1/chat/completions');
  assert.equal(req.init.headers.Authorization, `Bearer ${SLEUTEL}`);
  assert.equal(req.body.model, 'deepseek-v4.1-flash-1017');
  assert.deepEqual(req.body.response_format, { type: 'json_object' });
  assert.deepEqual(req.body.messages.map((m) => m.role), ['system', 'user']);
  assert.equal(req.body.max_tokens, 500);
  assert.equal(r.tekst, '{"ok":true}');
  assert.equal(r.model, 'glm-5.3');
  assert.ok(Math.abs(r.impact.energieWh - 0.002) < 1e-12);
  assert.ok(Math.abs(r.impact.co2Gram - 0.000047) < 1e-12);
  assert.equal(r.impact.inferentieMs, 1380);
  assert.equal(r.impact.raw.version, '20250922');
  assert.equal(p.beschikbaar, true);
});

test('normaliseerImpact: docs-voorbeeld Metis en onbekende eenheid', () => {
  const i = normaliseerImpact({ inferenceTime: { total: 72, unit: 'ms' }, energy: { total: 16882, unit: 'Wms' }, emissions: { total: 80, unit: 'ugCO2e' } });
  assert.ok(Math.abs(i.energieWh - 0.00469) < 1e-5);
  const o = normaliseerImpact({ energy: { total: 5, unit: 'banaan' } });
  assert.equal(o.energieWh, null);
  assert.equal(normaliseerImpact(undefined), null);
});

test('GreenPT: 429 dan 200 geeft één nieuwe poging; twee keer 429 geeft duidelijke fout', async () => {
  let n = 0;
  const waits = [];
  const p = maak(async () => (++n === 1 ? json({ error: 'Too many' }, 429, { 'retry-after': '2' }) : json(chatAntwoord('{}'))), { slaap: async (ms) => waits.push(ms) });
  const r = await p.chat({ gebruiker: 'x' });
  assert.equal(n, 2);
  assert.deepEqual(waits, [2000]);
  assert.equal(r.tekst, '{}');
  let m = 0;
  const q = maak(async () => { m++; return json({ error: 'nee' }, 429); });
  await assert.rejects(() => q.chat({ gebruiker: 'x' }), (e) => e.code === 'http-429' && /429/.test(e.message));
  assert.equal(m, 2);
});

test('GreenPT: 401 wordt niet herhaald en bevat nooit de sleutel', async () => {
  let n = 0;
  const p = maak(async () => { n++; return new Response(`Unauthorized ${SLEUTEL}`, { status: 401 }); });
  await assert.rejects(() => p.chat({ gebruiker: 'x' }), (e) => { assert.ok(!e.message.includes(SLEUTEL)); assert.ok(!e.stack.includes(SLEUTEL)); return e.code === 'http-401'; });
  assert.equal(n, 1);
  const q = maak(async () => json({ error: { message: `ongeldig ${SLEUTEL}` } }, 400));
  await assert.rejects(() => q.chat({ gebruiker: 'x' }), (e) => !e.message.includes(SLEUTEL) && /400/.test(e.message));
  const net = maak(async () => { throw new Error(`connect Bearer ${SLEUTEL} mislukt`); });
  await assert.rejects(() => net.chat({ gebruiker: 'x' }), (e) => e.code === 'netwerk' && !e.message.includes(SLEUTEL));
});

test('GreenPT: timeout via AbortController', async () => {
  const p = maak((url, init) => new Promise((_, reject) => init.signal.addEventListener('abort', () => reject(new Error('aborted')))), { timeoutMs: 20 });
  await assert.rejects(() => p.chat({ gebruiker: 'x' }), (e) => e.code === 'timeout' && /seconden/.test(e.message));
});

test('GreenPT: ontbrekende sleutel → beschikbaar false met reden, aanroep gooit zonder fetch', async () => {
  let aangeroepen = false;
  const p = maakGreenPT({ fetch: async () => { aangeroepen = true; } });
  assert.equal(p.beschikbaar, false);
  assert.match(p.reden, /GREENPT_API_KEY/);
  await assert.rejects(() => p.chat({ gebruiker: 'x' }), (e) => e.code === 'niet-beschikbaar');
  await assert.rejects(() => p.beslis({ state: 's', vragen: [{ id: 'a', type: 'noul', vraag: 'v?' }] }), (e) => e.code === 'niet-beschikbaar');
  assert.equal(aangeroepen, false);
});

test('GreenPT: kapotte JSON-inhoud komt door en haalJson geeft duidelijke fout; leeg antwoord is een fout', async () => {
  const p = maak(async () => json(chatAntwoord('Hier is mijn antwoord: {"resultaten": [')));
  const r = await p.chat({ gebruiker: 'x' });
  assert.throws(() => haalJson(r.tekst), /geen geldige JSON/);
  // en verifieer() maakt er een fout per eis van in plaats van te crashen
  const [v] = await verifieer([kandidaten[0]], { provider: p, corpus, bronnen });
  assert.match(v.fout, /niet leesbaar/);
  const leeg = maak(async () => json(chatAntwoord('')));
  await assert.rejects(() => leeg.chat({ gebruiker: 'x' }), (e) => e.code === 'leeg-antwoord');
  const geenJson = maak(async () => new Response('<html>', { status: 200 }));
  await assert.rejects(() => geenJson.chat({ gebruiker: 'x' }), (e) => e.code === 'antwoord-ongeldig');
});

test('GreenPT beslis: systemone-verzoek en -antwoord (noul, choice, score)', async () => {
  let req;
  const p = maak(async (url, init) => {
    req = { url, body: JSON.parse(init.body) };
    return json({
      model: 'metis',
      answers: {
        a: { type: 'noul', noul: 0.9533 },
        b: { type: 'choice', choice: 'technical', probabilities: { billing: 0.05, technical: 0.93, sales: 0.02 }, confidence: 0.9 },
        c: { type: 'score', score: 2.94, legend: { 0: 'x', 1: 'y', 2: 'z' }, probabilities: { 0: 0.01, 1: 0.03, 2: 0.96 }, confidence: 0.94 },
      },
      usage: { input_tokens: 409, output_tokens: 0 },
      impact: { inferenceTime: { total: 72, unit: 'ms' }, energy: { total: 16882, unit: 'Wms' }, emissions: { total: 80, unit: 'ugCO2e' }, version: '20250922' },
    });
  });
  const r = await p.beslis({
    state: { eis: 'x' },
    vragen: [
      { id: 'a', type: 'noul', vraag: 'Is het zo?' },
      { id: 'b', type: 'choice', vraag: 'Welk team?', opties: ['billing', 'technical', 'sales'] },
      { id: 'c', type: 'score', vraag: 'Hoe urgent?', opties: ['laag', 'midden', 'hoog'] },
    ],
  });
  assert.equal(req.url, 'https://api.greenpt.ai/v1/systemone');
  assert.equal(req.body.model, 'metis');
  assert.equal(req.body.questions.a.type, 'noul');
  assert.equal(req.body.questions.a.instructions, 'Is het zo?');
  assert.deepEqual(req.body.questions.b.criteria, { billing: 'billing', technical: 'technical', sales: 'sales' });
  assert.deepEqual(req.body.questions.c.criteria, ['laag', 'midden', 'hoog']);
  assert.deepEqual(r.antwoorden.map((a) => [a.id, a.antwoord, a.kans]), [['a', 'ja', 0.9533], ['b', 'technical', 0.93], ['c', '2', 0.96]]);
  assert.equal(r.antwoorden[1].zekerheid, 0.9);
  assert.equal(r.antwoorden[2].zekerheid, 0.94);
  assert.equal(r.model, 'metis');
  assert.ok(Math.abs(r.impact.energieWh - 16882 / 3.6e6) < 1e-12);
  assert.ok(r.ruw.answers.a);
});

test('GreenPT beslis: choice vereist een geldige kans voor de gekozen optie', async () => {
  const vragen = [{ id: 'a', type: 'choice', vraag: 'Welk team?', opties: ['x', 'y'] }];
  for (const probabilities of [{ y: 0.1 }, { x: '0.9' }, { x: 1.1 }, { x: -0.1 }]) {
    const p = maak(async () => json({ answers: { a: { choice: 'x', probabilities, confidence: 0.9 } } }));
    await assert.rejects(() => p.beslis({ state: 's', vragen }), { code: 'antwoord-ongeldig', message: /Metis-antwoord op "a" is niet te lezen/ });
  }
});

test('GreenPT beslis: score vereist geldige kansen voor alle niveaus', async () => {
  const vragen = [{ id: 'a', type: 'score', vraag: 'Hoe urgent?', opties: ['laag', 'hoog'] }];
  for (const probabilities of [{ 0: 0.9, 1: '0.1' }, { 0: 0.9, 1: null }, { 0: -0.1, 1: 0.9 }, { 0: 1.1, 1: 0.9 }]) {
    const p = maak(async () => json({ answers: { a: { score: 0, probabilities, confidence: 0.9 } } }));
    await assert.rejects(() => p.beslis({ state: 's', vragen }), { code: 'antwoord-ongeldig', message: /Metis-antwoord op "a" is niet te lezen/ });
  }
});

test('GreenPT beslis: meer dan 32 vragen of onleesbaar antwoord geeft een fout', async () => {
  const p = maak(async () => json({ model: 'metis', answers: { a: { type: 'noul', iets: 'anders' } } }));
  await assert.rejects(() => p.beslis({ state: 's', vragen: [{ id: 'a', type: 'noul', vraag: 'v?' }] }), (e) => e.code === 'antwoord-ongeldig' && /iets/.test(e.message));
  const veel = Array.from({ length: 33 }, (_, i) => ({ id: `q${i}`, type: 'noul', vraag: 'v?' }));
  await assert.rejects(() => p.beslis({ state: 's', vragen: veel }), (e) => e.code === 'ongeldig');
});

test('prompts: regels en versie aanwezig', () => {
  assert.match(prompts.versie, /^ai-prompts-/);
  for (const s of [prompts.VERIFICATIE_SYSTEEM, prompts.EXTRA_SYSTEEM]) {
    assert.match(s, /LETTERLIJK/);
    assert.match(s, /NIET/);
    assert.match(s, /'geen'|"geen"/);
    assert.match(s, /JSON/);
  }
});

test('mock: deterministisch en meldt zichzelf', async () => {
  const a = await maakMockProvider().beslis({ state: 's', vragen: [{ id: 'q', type: 'noul', vraag: 'Is het zo?' }] });
  const b = await maakMockProvider().beslis({ state: 's', vragen: [{ id: 'q', type: 'noul', vraag: 'Is het zo?' }] });
  assert.deepEqual(a, b);
  assert.equal(a.model, 'mock');
  assert.equal(a.impact, null);
});

test('dekking: zelftest controleert parafrase, titeldekking, toevoeging en ongedekte eisen', () => {
  const script = fileURLToPath(new URL('../eval/dekking.mjs', import.meta.url));
  const uitvoer = execFileSync(process.execPath, [script, '--zelftest'], { encoding: 'utf8' });
  assert.match(uitvoer, /Zelftest geslaagd/);
});

test('GreenPT: tokentelling (usage) komt mee in de impact van chat en Metis', async () => {
  const fetch = async (url) => ({
    ok: true, status: 200, headers: { get: () => null },
    text: async () => JSON.stringify(url.endsWith('/v1/systemone')
      ? { model: 'metis', answers: { a: { type: 'noul', noul: 0.7 } }, usage: { input_tokens: 267, output_tokens: 0 }, impact: { energy: { total: 11171, unit: 'Wms' }, emissions: { total: 123, unit: 'ugCO2e' } } }
      : { model: 'glm-5.3', choices: [{ message: { content: '{"ok":true}' }, finish_reason: 'stop' }], usage: { prompt_tokens: 900, completion_tokens: 40 }, impact: { energy: { total: 96259, unit: 'Wms' }, emissions: { total: 2094, unit: 'ugCO2e' } } }),
  });
  const p = maakGreenPT({ apiKey: 'test', fetch });
  const c = await p.chat({ gebruiker: 'x' });
  assert.equal(c.impact.invoerTokens, 900);
  assert.equal(c.impact.uitvoerTokens, 40);
  const m = await p.beslis({ state: 's', vragen: [{ id: 'a', type: 'noul', vraag: 'v' }] });
  assert.equal(m.impact.invoerTokens, 267);
  assert.equal(m.impact.uitvoerTokens, 0);
});
