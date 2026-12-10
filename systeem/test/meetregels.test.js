// Herkenning van open plekken (src/meetregels.js) en getalnormalisatie (src/getallen.js).
import test from 'node:test';
import { deepEqual, equal, ok, match, notEqual, doesNotMatch } from 'node:assert/strict';
import {
  SOORTEN, MEETREGELS, SOORT_REGELS, BEWIJSREGELS, SOORTEN_REGEL, MOMENTEN, VAGE_TERMEN,
  plekContext, deelIn, plekEenheid, bewijsVoor, vindVageTermen, sovDoelen, aanbestedingGroep,
} from '../src/meetregels.js';
import { normaliseerWaarde, zelfdeWaarde, waardeInTekst, hoeveelheden, woordNaarGetal } from '../src/getallen.js';
import { lees, laadTestCorpus, clausuleMet, velden } from './hulp.js';

const selectie = lees('data/selectie-zaaksysteem-saas.json');
const corpus = laadTestCorpus();

/** De indeling van de open plek in een losse zin. */
function losseZin(tekst) {
  const c = clausuleMet(tekst);
  return deelIn(plekContext(c, c.openPlekken[0]));
}

const plekken = () => selectie.gekozen.flatMap((c) => (c.clausule.openPlekken ?? []).map((p) => ({ c, p })));

// Verwacht per open plek, per clausule in de volgorde van de selectie: [lid, label, soort, grootheid, feit of regel].
// Alle 91 staan erin; zonder soort betekent onbekend: er is (nog) geen meetregel.
const [FEIT, METEN, BELEID] = ['aanbestedingsfeit', 'meetwaarde', 'beleidskeuze'];
const [PROFIEL, INSCHRIJVER] = ['profielkeuze', 'inschrijver'];
const VERWACHT = {
  begrippen: [[9, 'percentage, voorstel 10'], [14, 'aantal']],
  voorwerp: [[2, 'aantal']],
  duur: [
    [0, 'ingangsdatum', FEIT, 'ingangsdatum'], [0, 'aantal jaren', FEIT, 'looptijd'], [1, 'aantal', FEIT, 'verlengingen-aantal'],
    [1, 'aantal maanden', FEIT, 'verlengingsduur'],
  ],
  voorwaarden: [
    [0, 'GIBIT (gemeenten, versie noemen) of ARBIT-2022 (Rijk), met de versie', FEIT, 'algemene-voorwaarden'],
    [2, 'arrondissement', FEIT, 'arrondissement'],
  ],
  // "volgens het model [VNG of rijksmodel]" vraagt welk model verwerkersovereenkomst geldt: hetzelfde feit als in bijlage B
  // (uit de bestuurslaag), geen onbekende plek.
  verwerkersrelatie: [[1, 'VNG of rijksmodel', FEIT, 'verwerkersovereenkomst']],
  geheimhouding: [[0, 'aantal', METEN, 'geheimhoudingsduur'], [3, 'bedrag', BELEID, 'beleid-boetebedrag']],
  'locatie-2': [[3, 'aantal']],
  incidenten: [[1, 'aantal', METEN, 'meldtermijn-incident']],
  backup: [[0, 'aantal uur', METEN, 'hersteltijd'], [0, 'periode', METEN, 'herstelpunt'], [2, 'termijn']],
  'audit-2': [[1, 'aantal'], [1, 'aantal'], [4, 'aantal']],
  // Een uiterste datum is geen ingangsdatum, anders vulde vulFeit hier de ingangsdatum van het contract in. Een kaal label
  // "datum" is alleen de ingangsdatum na "gaat in op". Ook zo bij groeipad-seal en bewijs-actueel.
  bewijs: [[3, 'datum']],
  // De hoogte van een boete als deel van de vergoeding is een beleidskeuze, net als een boetebedrag: het systeem stelt
  // dan geen waarde voor, de inkoper vult in. Ook zo bij sancties en bijlage-c.
  beschikbaarheid: [
    [0, 'percentage', METEN, 'beschikbaarheid'], [1, 'percentage', BELEID, 'beleid-boetepercentage'],
    [1, 'tiende procent', BELEID, 'beleid-boetepercentage'], [1, 'percentage', BELEID, 'beleid-boetepercentage'],
  ],
  helpdesk: [[0, 'tijden', METEN, 'helpdesktijden']],
  logboek: [[2, 'aantal']],
  meldplichten: [[1, 'aantal, voorstel 30']],
  opschortingsmiddel: [[1, 'aantal, voorstel 24'], [2, 'aantal']],
  zeggenschap: [[0, 'aantal', METEN, 'meldtermijn-zeggenschap'], [3, 'aantal, voorstel 6'], [3, 'aantal, voorstel 12']],
  'subverwerkers-2': [[1, 'aantal']],
  dataoverdracht: [[2, 'termijn', METEN, 'overdrachtstermijn'], [2, 'aantal']],
  'exitplan-3': [[1, 'termijn'], [2, 'aantal'], [3, 'termijn'], [3, 'termijn']],
  vernietiging: [[0, 'termijn', METEN, 'vernietigingstermijn']],
  prijs: [[2, 'moment en wijze', FEIT, 'facturering']],
  aansprakelijkheid: [[0, "afwijking of 'geen'", FEIT, 'aansprakelijkheid'], [2, 'aantal'], [2, 'bedrag'], [3, 'bedrag']],
  sancties: [
    [0, 'bedrag', BELEID, 'beleid-boetebedrag'], [1, 'bedrag', BELEID, 'beleid-boetebedrag'],
    [1, 'percentage', BELEID, 'beleid-boetepercentage'], [4, 'aantal, voorstel 24'],
  ],
  'ict-subverwerkers': [[2, 'aantal']],
  'ict-beschikbaarheid': [
    [0, 'percentage', METEN, 'beschikbaarheid'], [1, 'uren', METEN, 'hersteltijd'], [1, 'minuten', METEN, 'herstelpunt'],
  ],
  'ict-toegankelijkheid': [[1, 'aantal', METEN, 'hersteltermijn-toegankelijkheid']],
  'arch-bewaren-vernietigen': [[3, 'aantal']],
  'ict-toegangslogging': [[3, 'aantal']],
  'ict-product-einde-ondersteuning': [[1, 'aantal'], [2, 'aantal'], [2, 'percentage']],
  sanctiebestendigheid: [[1, 'aantal', METEN, 'overgangsperiode-sanctie']],
  'percelen-datacompartiment': [[1, 'aantal']],
  marktconsultatie: [[1, 'aantal', BELEID, 'beleid-aantal-aanbieders']],
  'groeipad-seal': [
    [0, 'startniveau', PROFIEL, 'profiel-niveau'], [0, 'datum'], [0, 'doelniveau', PROFIEL, 'profiel-niveau'],
    [2, 'bedrag', BELEID, 'beleid-boetebedrag'],
  ],
  'gunning-soevereiniteit': [[0, 'percentage', BELEID, 'beleid-gunningsgewicht']],
  'exit-portabiliteit': [[0, 'termijn', METEN, 'exporttermijn'], [3, 'omvang', BELEID, 'beleid-omvang-proefmigratie']],
  'ketenafhankelijkheid-laag': [[2, 'aantal']],
  'bewijs-actueel': [[1, 'datum']],
  // De zes tender-eisen (concept): de vier open plekken hebben geen meetregel en blijven onbekend.
  'tender-dpia': [[0, 'voorstel 10 werkdagen']],
  'tender-verzekering': [[0, 'voorstel 2 jaar'], [0, 'bedrag'], [0, 'bedrag']],
  'bijlage-b': [[0, 'VNG Standaard Verwerkersovereenkomst Gemeenten of het rijksmodel', FEIT, 'verwerkersovereenkomst']],
  'bijlage-c': [
    [0, 'percentage per maand', METEN, 'beschikbaarheid'], [0, 'methode die {{opdrachtgever}} kan controleren'],
    [0, 'lijst of geen'], [1, 'uren', METEN, 'hersteltijd'], [1, 'periode', METEN, 'herstelpunt'],
    [2, 'dagen en tijden', METEN, 'helpdesktijden'], [2, 'bereikbaarheid', METEN, 'storingsdienst'],
    [3, 'frequentie', METEN, 'rapportagefrequentie'], [4, 'percentage van de maandvergoeding', BELEID, 'beleid-boetepercentage'],
    [4, 'versleuteld transport, toegangsbeheer, logging, patchbeheer'],
  ],
  'bijlage-d': [[2, 'tabel door Leverancier', INSCHRIJVER, 'inschrijver-vult-in']],
  'bijlage-e': [[0, 'peildatum'], [0, 'aantal, voorstel 12']],
  'bijlage-f': [[1, 'exitplan van Leverancier', INSCHRIJVER, 'inschrijver-vult-in']],
};

test('de selectie heeft 91 open plekken en elke positie wijst naar een [INVULLEN…]', () => {
  const alle = plekken();
  equal(alle.length, 91);
  equal(selectie.telling.openPlekken, 91);
  for (const { c, p } of alle) {
    match(c.clausule.tekst[p.lid].slice(p.start, p.eind), /^\[INVULLEN/, `${c.id} lid ${p.lid}`);
    ok(plekContext(c.clausule, p), `${c.id} lid ${p.lid}`);
  }
});

test('alle 91 open plekken krijgen de verwachte soort; wat geen meetregel heeft blijft onbekend (nooit stil ingedeeld)', () => {
  const alle = plekken();
  const verwacht = Object.entries(VERWACHT).flatMap(([id, rijen]) => rijen.map((rij) => [id, ...rij]));
  equal(verwacht.length, alle.length);
  alle.forEach(({ c, p }, i) => {
    const [id, lid, label, soort = 'onbekend', wat] = verwacht[i];
    equal(c.id, id);
    equal(p.lid, lid);
    equal(p.label, label);
    const d = deelIn(plekContext(c.clausule, p));
    equal(d.soort, soort, `${id} "${label}"`);
    equal(d.grootheid ?? d.feit ?? d.regel, wat ?? null, `${id} "${label}"`);
  });
});

test('een open plek met een algemeen label (Storingsdienst: [INVULLEN: bereikbaarheid]) wordt herkend aan de tekst ervoor', () => {
  const c = selectie.gekozen.find((x) => x.id === 'bijlage-c');
  const p = c.clausule.openPlekken.find((x) => x.label === 'bereikbaarheid');
  equal(c.clausule.tekst[p.lid].slice(p.start, p.eind), '[INVULLEN: bereikbaarheid]');
  equal(deelIn(plekContext(c.clausule, p)).grootheid, 'storingsdienst');
  // Een plek zonder label blijft herkenbaar aan de tekst ervoor (zo stond zij tot 10 december 2026 in de bibliotheek).
  equal(losseZin('Helpdesk: op werkdagen. Storingsdienst: [INVULLEN].').grootheid, 'storingsdienst');
});

test('een onbekend label wordt nooit stil ingedeeld: soort onbekend met uitleg', () => {
  const d = losseZin('De leverancier schildert het gebouw [INVULLEN: kleur].');
  equal(d.soort, 'onbekend');
  match(d.toelichting, /in te vullen door inkoper/);
  equal(deelIn(null).soort, 'onbekend');
});

test('herkenning gebruikt nooit het clausule-id', () => {
  const c = selectie.gekozen.find((x) => x.id === 'incidenten');
  const ander = { ...c.clausule, id: 'iets-heel-anders' };
  const d = deelIn(plekContext(ander, c.clausule.openPlekken[0]));
  equal(d.grootheid, 'meldtermijn-incident');
  for (const r of [...SOORT_REGELS, ...MEETREGELS]) doesNotMatch(String(r.test ?? r.herken), /\.id\b/, r.id);
});

test('de zaaksysteem-casus geeft 14 grootheden, dus 14 taalmodelaanroepen', () => {
  const g = new Set(plekken().map(({ c, p }) => deelIn(plekContext(c.clausule, p)).grootheid).filter(Boolean));
  equal(g.size, 14);
});

test('de eenheid per open plek: alleen het getal als de eenheid al in de tekst staat', () => {
  const vind = (id, label) => {
    const c = selectie.gekozen.find((x) => x.id === id);
    const p = c.clausule.openPlekken.find((x) => x.label === label);
    const ctx = plekContext(c.clausule, p);
    return plekEenheid(ctx, deelIn(ctx).grootheid);
  };
  deepEqual(vind('incidenten', 'aantal'), { vorm: 'getal', eenheden: ['uur'] });
  deepEqual(vind('ict-beschikbaarheid', 'minuten'), { vorm: 'volledig', eenheden: ['minuut'] });
  deepEqual(vind('beschikbaarheid', 'percentage'), { vorm: 'volledig', eenheden: ['%'] });
  ok(vind('backup', 'periode').eenheden.includes('werkdag'));
});

test('MEETREGELS verwijzen alleen naar bronnen in het corpus en hebben de verplichte velden', () => {
  const ids = new Set(corpus.bronnen.map((b) => b.id));
  const soorten = new Set(corpus.bronnen.map((b) => b.soort));
  for (const m of MEETREGELS) {
    for (const b of m.bronIds) ok(ids.has(b), `${m.id}: ${b}`);
    for (const s of m.bronsoorten) ok(soorten.has(s), `${m.id}: ${s}`);
    ok(m.naam && m.eenheid && m.zoekvraag && m.kernwoorden.length, m.id);
  }
  equal(new Set(MEETREGELS.map((m) => m.id)).size, MEETREGELS.length);
  deepEqual(SOORTEN, ['aanbestedingsfeit', 'profielkeuze', 'inschrijver', 'beleidskeuze', 'meetwaarde', 'onbekend']);
});

test('BEWIJSREGELS: de drie soorten in "Afhankelijkheid en markt" worden apart herkend', () => {
  const regel = (id) => bewijsVoor(selectie.gekozen.find((x) => x.id === id).clausule);
  equal(regel('marktconsultatie').soortRegel, 'voorbereiding');
  equal(regel('gunning-soevereiniteit').soortRegel, 'gunningscriterium');
  equal(regel('europese-jurisdictie-uitsluiting').soortRegel, 'knock-out-eis');
  equal(regel('dataoverdracht').moment, 'exit');
  equal(regel('beveiliging-1').moment, 'verificatie vóór definitieve gunning');
  for (const c of selectie.gekozen) {
    const b = bewijsVoor(c.clausule);
    ok(SOORTEN_REGEL.includes(b.soortRegel), c.id);
    ok(MOMENTEN.includes(b.moment), c.id);
    ok(b.bewijs, c.id);
  }
  equal(BEWIJSREGELS.at(-1).id, 'contract');
});

test('vage termen worden gevonden als heel woord', () => {
  deepEqual(vindVageTermen('in een gangbaar, open bestandsformaat').map((x) => x.term), ['gangbaar']);
  deepEqual(vindVageTermen('passende maatregelen en waar mogelijk versleuteld').map((x) => x.term), ['passende', 'waar mogelijk']);
  deepEqual(vindVageTermen('ongepast en onpassend'), []);
  ok(VAGE_TERMEN.includes('stand van de techniek'));
});

test('SOV-doelen: enkel, lijst en reeks; 15 gekozen clausules verwijzen naar een doel', () => {
  deepEqual(sovDoelen('EU Cloud Sovereignty Framework, SEAL-3 en SOV-3, SOV-4'), ['SOV-3', 'SOV-4']);
  deepEqual(sovDoelen('EU Cloud Sovereignty Framework, SOV-1 t/m SOV-5'), ['SOV-1', 'SOV-2', 'SOV-3', 'SOV-4', 'SOV-5']);
  deepEqual(sovDoelen('ESB eis 66'), []);
  equal(selectie.gekozen.filter((c) => sovDoelen(c.bron).length).length, 15);
});

test('aanbestedingen met hetzelfde kenmerk zijn één aanbesteding', () => {
  const g = (id) => aanbestedingGroep(corpus.bronnen.find((b) => b.id === id));
  equal(g('dh-leidraad'), g('dh-edepot'));
  notEqual(g('dh-leidraad'), g('dh-bieb'));
  equal(g('hilversum-esb-leidraad'), 'hilversum-esb-leidraad');
});

// ---------------------------------------------------------------------------------------------
// Getalnormalisatie

test('getalnormalisatie: de voorbeelden uit het ontwerp', () => {
  for (const [a, b] of [
    ['vier uur', '4 uur'], ['99,5 procent', '99,5%'], ['99,5%', '99.5%'], ['99,5 procent', '99.5%'], ['dertig dagen', '30 dagen'],
    ['één werkdag', '1 werkdag'],
  ]) ok(zelfdeWaarde(a, b), `${a} = ${b}`);
  equal(normaliseerWaarde('72 uur'), '72 uur');
  ok(zelfdeWaarde('twee jaar', '2 jaar'));
});

test('getalnormalisatie: juridische schrijfwijze, samenstellingen, procentteken met spatie', () => {
  for (const [a, b] of [
    ['vier (4) jaar', '4 jaar'], ['één (1) maand', '1 maand'], ['vierentwintig (24) maanden', '24 maanden'],
    ['tweeënzeventig uur', '72 uur'], ['99,5 %', '99,5%'], ['binnen een werkdag', 'binnen 1 werkdag'],
    ['30 kalenderdagen', '30 dagen'],
  ]) ok(zelfdeWaarde(a, b), `${a} = ${b}`);
  equal(woordNaarGetal('achtenveertig'), 48);
  equal(woordNaarGetal('een'), null);
});

test('waarde in tekst: getalgrenzen en tijden', () => {
  for (const [w, t] of [
    ['4 uur', 'binnen 4\nuur kan worden gecontinueerd'], ['vier uur', 'binnen 4 uur'],
  ]) ok(waardeInTekst(w, t), `${w} in ${t}`);
  for (const [w, t] of [
    ['4 uur', 'binnen 24 uur'], ['4 uur', 'vóór 12:00 uur'], ['4 uur', 'binnen 4 dagen'],
  ]) ok(!waardeInTekst(w, t), `${w} niet in ${t}`);
  for (const [w, t] of [
    ['99,5%', 'voor minimaal 99,5% per\nmaand gegarandeerd'], ['1 werkdag', 'maximaal 1 werkdag kan bedragen'],
    ['08:00-17:00', 'op werkdagen tussen 08:00 en 17:00\nuur (CET)'], ['maandelijks', 'een rapportage per maand'],
  ]) ok(waardeInTekst(w, t), `${w} in ${t}`);
  ok(!waardeInTekst('maandelijks', 'een rapportage per jaar'));
  deepEqual(hoeveelheden('8.00 uur tot 17.00 uur'), [{ tijd: '08:00' }, { tijd: '17:00' }]);
});

// ---------------------------------------------------------------------------------------------
// De bibliotheek van 141 (contracten/regels/eisen.yaml) naast die van 9 dec (119). De oude teksten staan in de opnames
// (ui/proef/meetbaar-*.json), de nieuwe in data/clausules.json. Per aangepaste regel worden de oude en de nieuwe zin
// allebei herkend. De ids zoeken alleen de testdata op; de herkenning zelf kijkt nooit naar het id.

const nieuw = lees('data/clausules.json');
const oud = new Map();
// De 119 ids van 9 dec: gekozen plus afvallers van een opname (dat is de hele bibliotheek van toen).
const oudeIds = new Set();
for (const f of ['ui/proef/meetbaar-zaaksysteem-saas.json', 'ui/proef/meetbaar-bag-purmerend.json']) {
  const m = lees(f).meetbaar;
  equal(m.selectie.bibliotheek.aantal, 119, f);
  for (const c of m.clausules) { oud.set(c.id, c); oudeIds.add(c.id); }
  for (const a of m.selectie.afvallers) oudeIds.add(a.id);
}
const perIdNieuw = new Map(nieuw.clausules.map((c) => [c.id, c]));

/** Indeling van open plek nr `i` van een clausule. */
function deel(c, i) {
  const ctx = plekContext(c, c.openPlekken[i]);
  return { ctx, ...deelIn(ctx) };
}
const naam = (d) => d.grootheid ?? d.feit ?? d.regel ?? d.soort;

test('de API kent 147 clausules; alle 119 ids van 9 dec bestaan nog', () => {
  equal(nieuw.aantal, nieuw.clausules.length);
  equal(nieuw.aantal, 147);
  equal(oudeIds.size, 119);
  for (const id of oudeIds) ok(perIdNieuw.has(id), id);
});

test('meldtermijn incident: "uur na ontdekking" (9 dec) en "meldt elk incident … binnen [] uur nadat" (141)', () => {
  equal(naam(deel(oud.get('incidenten'), 0)), 'meldtermijn-incident');
  const n = deel(perIdNieuw.get('incidenten'), 0);
  equal(naam(n), 'meldtermijn-incident');
  deepEqual(plekEenheid(n.ctx, n.grootheid), { vorm: 'getal', eenheden: ['uur'] });
  // Niveau 0: "Leverancier meldt een incident binnen [] uur aan de contactpersoon" is dezelfde grootheid.
  equal(naam(deel(perIdNieuw.get('beveiliging-0'), 0)), 'meldtermijn-incident');
  // Het woord incident moet in dezelfde zin staan als "meldt … binnen".
  const los = losseZin('Er was een incident. Leverancier meldt de wijziging binnen [INVULLEN: aantal] uur.');
  equal(los.soort, 'onbekend');
});

test('meldtermijn zeggenschap: "maanden vooraf" (9 dec) en "maanden voor de wijziging" (141); de andere termijnen niet', () => {
  equal(naam(deel(oud.get('zeggenschap'), 0)), 'meldtermijn-zeggenschap');
  const z = perIdNieuw.get('zeggenschap');
  equal(naam(deel(z, 0)), 'meldtermijn-zeggenschap');
  // "binnen [] maanden na melding … ontbinden" en "ten hoogste [] maanden" (overstap) zijn andere grootheden: onbekend.
  equal(deel(z, 1).soort, 'onbekend');
  equal(deel(z, 2).soort, 'onbekend');
});

test('overgangsperiode bij sancties: "overgangsperiode van ten minste []" (9 dec) en "blijft de dienst … [] maanden werken" (141)', () => {
  equal(naam(deel(oud.get('sanctiebestendigheid'), 0)), 'overgangsperiode-sanctie');
  const n = deel(perIdNieuw.get('sanctiebestendigheid'), 0);
  equal(naam(n), 'overgangsperiode-sanctie');
  deepEqual(plekEenheid(n.ctx, n.grootheid), { vorm: 'getal', eenheden: ['maand'] });
  // Zonder sanctie of blokkade in het lid is "blijft de dienst … maanden werken" geen overgangsperiode bij sancties.
  const los = losseZin('Kan dat niet, dan blijft de dienst bovendien ten minste [INVULLEN: aantal] maanden werken.');
  equal(los.soort, 'onbekend');
});

test('verwerkersovereenkomst: "volgens het model [INVULLEN: VNG of rijksmodel]" (141) is het aanbestedingsfeit', () => {
  const d = deel(perIdNieuw.get('verwerkersrelatie'), 0);
  velden(d, { soort: 'aanbestedingsfeit', feit: 'verwerkersovereenkomst' });
  // Het oude label (bijlage B) blijft herkend.
  equal(deel(oud.get('bijlage-b'), 0).feit, 'verwerkersovereenkomst');
});

test('ingangsdatum: een kaal label "datum" alleen bij "gaat in op"; een uiterste datum voor bewijs is geen ingangsdatum', () => {
  equal(deel(oud.get('duur'), 0).feit, 'ingangsdatum');
  equal(deel(perIdNieuw.get('duur'), 0).feit, 'ingangsdatum');
  const gaatIn = losseZin('De overeenkomst gaat in op [INVULLEN: datum].');
  equal(gaatIn.feit, 'ingangsdatum');
  // 141: "Voorwaardelijk bewijs … geldt tot uiterlijk [INVULLEN: datum]" zou anders de ingangsdatum van het contract krijgen.
  for (const id of ['bewijs', 'bewijs-actueel', 'groeipad-seal']) {
    const c = perIdNieuw.get(id);
    const i = c.openPlekken.findIndex((p) => p.label === 'datum');
    const d = deel(c, i);
    equal(d.soort, 'onbekend', id);
    match(d.toelichting, /in te vullen door inkoper/, id);
  }
});

test('boete als deel van de vergoeding (141) is een beleidskeuze; het boetebedrag blijft dat ook', () => {
  const b = perIdNieuw.get('beschikbaarheid');
  equal(naam(deel(b, 0)), 'beschikbaarheid');
  for (const i of [1, 2, 3]) equal(deel(b, i).regel, 'beleid-boetepercentage', `beschikbaarheid#${i}`);
  const s = perIdNieuw.get('sancties');
  deepEqual([0, 1, 2].map((i) => deel(s, i).regel), ['beleid-boetebedrag', 'beleid-boetebedrag', 'beleid-boetepercentage']);
  equal(deel(s, 3).soort, 'onbekend');
  // Een percentage zonder boete in de zin blijft onbekend (prijsverhoging, stemrechten).
  const prijs = losseZin('Een prijsverhoging boven [INVULLEN: percentage] per jaar is niet toegestaan.');
  equal(prijs.soort, 'onbekend');
  equal(deel(oud.get('geheimhouding'), 1).regel, 'beleid-boetebedrag');
});

test('Octavians standaardwaarde in het label (", voorstel 6") telt niet mee voor de herkenning', () => {
  const z = perIdNieuw.get('zeggenschap');
  const { ctx } = deel(z, 1);
  velden(ctx, { labelVolledig: 'aantal, voorstel 6', label: 'aantal' });
  const d = losseZin('Leverancier kan het contract [INVULLEN: aantal, voorstel 2] keer verlengen.');
  equal(d.feit, 'verlengingen-aantal');
});

test('geen terugval: elke grootheid en elk feit van een clausule van 9 dec wordt in de tekst van 141 nog herkend', () => {
  const herkend = (c) => new Set(c.openPlekken.map((p) => deelIn(plekContext(c, p))).filter((d) => d.soort !== 'onbekend').map(naam));
  const weg = [];
  let getoetst = 0;
  for (const [id, c] of oud) {
    const nu = herkend(perIdNieuw.get(id));
    for (const g of herkend(c)) { getoetst++; if (!nu.has(g)) weg.push(`${id}: ${g}`); }
  }
  deepEqual(weg, []);
  // De toets is niet leeg: de oude teksten uit de opnames geven echt herkende plekken (zaaksysteem en BAG samen).
  ok(getoetst >= 30, `${getoetst} herkende (clausule, grootheid of feit)-paren`);
});

test('de 28 nieuwe clausules: herkend wat onder een bestaande regel valt, de rest onbekend met uitleg', () => {
  const nieuweIds = nieuw.clausules.map((c) => c.id).filter((id) => !oudeIds.has(id));
  equal(nieuweIds.length, 28);
  const tabel = Object.fromEntries(nieuweIds.map((id) => {
    const c = perIdNieuw.get(id);
    return [id, c.openPlekken.map((p) => naam(deelIn(plekContext(c, p))))];
  }));
  deepEqual(Object.fromEntries(Object.entries(tabel).filter(([, v]) => v.length)), {
    begrippen: ['onbekend', 'onbekend'],
    bewijs: ['onbekend'],
    logboek: ['onbekend'],
    meldplichten: ['onbekend'],
    opschortingsmiddel: ['onbekend', 'onbekend'],
    sancties: ['beleid-boetebedrag', 'beleid-boetebedrag', 'beleid-boetepercentage', 'onbekend'],
    'ict-toegangslogging': ['onbekend'],
    'ict-product-einde-ondersteuning': ['onbekend', 'onbekend', 'onbekend'],
    'tender-dpia': ['onbekend'],
    'tender-verzekering': ['onbekend', 'onbekend', 'onbekend'],
  });
  for (const id of nieuweIds) {
    const c = perIdNieuw.get(id);
    for (const p of c.openPlekken) {
      const d = deelIn(plekContext(c, p));
      if (d.soort === 'onbekend') match(d.toelichting, /in te vullen door inkoper/, id);
    }
  }
});
