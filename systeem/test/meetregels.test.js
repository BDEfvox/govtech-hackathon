import test from 'node:test';
import { deepEqual, equal, ok, match, doesNotMatch, notEqual } from 'node:assert/strict';
import {
  SOORTEN, MEETREGELS, SOORT_REGELS, BEWIJSREGELS, SOORTEN_REGEL, MOMENTEN, VAGE_TERMEN,
  plekContext, deelIn, plekEenheid, bewijsVoor, vindVageTermen, sovDoelen, aanbestedingGroep,
} from '../src/meetregels.js';
import { normaliseerWaarde, zelfdeWaarde, waardeInTekst, hoeveelheden, woordNaarGetal } from '../src/getallen.js';
import { lees, laadTestCorpus } from './hulp.js';

const selectie = lees('data/selectie-zaaksysteem-saas.json');
const corpus = laadTestCorpus();

const plekken = () => selectie.gekozen.flatMap((c) => (c.clausule.openPlekken ?? []).map((p) => ({ c, p })));

// Verwacht per open plek: [clausule, lid, label, soort, grootheid of feit of regel]. Alle 87 staan erin; de 40 met soort onbekend hebben (nog) geen meetregel.
// Drie soorten afwijkingen van de tabel van PR 11 staan hieronder bij de regel met hun reden (verwerkersmodel, uiterste datum, boetepercentage).
const VERWACHT = [
  ['begrippen',9,'percentage, voorstel 10','onbekend', null],
  ['begrippen',14,'aantal','onbekend', null],
  ['voorwerp',2,'aantal','onbekend', null],
  ['duur',0,'ingangsdatum','aanbestedingsfeit','ingangsdatum'],
  ['duur',0,'aantal jaren','aanbestedingsfeit','looptijd'],
  ['duur',1,'aantal','aanbestedingsfeit','verlengingen-aantal'],
  ['duur',1,'aantal maanden','aanbestedingsfeit','verlengingsduur'],
  ['voorwaarden',0,'GIBIT (gemeenten, versie noemen) of ARBIT-2022 (Rijk), met de versie','aanbestedingsfeit','algemene-voorwaarden'],
  ['voorwaarden',2,'arrondissement','aanbestedingsfeit','arrondissement'],
  // Afwijking van de tabel van PR 11 (10 dec): "volgens het model [VNG of rijksmodel]" vraagt welk model verwerkersovereenkomst
  // geldt. Dat is hetzelfde aanbestedingsfeit als in bijlage B (uit de bestuurslaag), geen onbekende plek.
  ['verwerkersrelatie',1,'VNG of rijksmodel','aanbestedingsfeit','verwerkersovereenkomst'],
  ['geheimhouding',0,'aantal','meetwaarde','geheimhoudingsduur'],
  ['geheimhouding',3,'bedrag','beleidskeuze','beleid-boetebedrag'],
  ['locatie-2',3,'aantal','onbekend', null],
  ['incidenten',1,'aantal','meetwaarde','meldtermijn-incident'],
  ['backup',0,'aantal uur','meetwaarde','hersteltijd'],
  ['backup',0,'periode','meetwaarde','herstelpunt'],
  ['backup',2,'termijn','onbekend', null],
  ['audit-2',1,'aantal','onbekend', null],
  ['audit-2',1,'aantal','onbekend', null],
  ['audit-2',4,'aantal','onbekend', null],
  // Afwijking van de tabel van PR 11: een uiterste datum is geen ingangsdatum. Met "datum" als ingangsdatum kreeg deze plek
  // de ingangsdatum van het contract ingevuld (vulFeit). Een kaal label "datum" is alleen de ingangsdatum na "gaat in op".
  ['bewijs',3,'datum','onbekend', null],
  ['beschikbaarheid',0,'percentage','meetwaarde','beschikbaarheid'],
  // Afwijking van de tabel van PR 11: de hoogte van een boete als deel van de vergoeding is een beleidskeuze, net als een
  // boetebedrag (regel beleid-boetepercentage). Ook dan stelt het systeem geen waarde voor; de inkoper vult in.
  ['beschikbaarheid',1,'percentage','beleidskeuze','beleid-boetepercentage'],
  ['beschikbaarheid',1,'tiende procent','beleidskeuze','beleid-boetepercentage'],
  ['beschikbaarheid',1,'percentage','beleidskeuze','beleid-boetepercentage'],
  ['helpdesk',0,'tijden','meetwaarde','helpdesktijden'],
  ['logboek',2,'aantal','onbekend', null],
  ['meldplichten',1,'aantal, voorstel 30','onbekend', null],
  ['opschortingsmiddel',1,'aantal, voorstel 24','onbekend', null],
  ['opschortingsmiddel',2,'aantal','onbekend', null],
  ['zeggenschap',0,'aantal','meetwaarde','meldtermijn-zeggenschap'],
  ['zeggenschap',3,'aantal, voorstel 6','onbekend', null],
  ['zeggenschap',3,'aantal, voorstel 12','onbekend', null],
  ['subverwerkers-2',1,'aantal','onbekend', null],
  ['dataoverdracht',2,'termijn','meetwaarde','overdrachtstermijn'],
  ['dataoverdracht',2,'aantal','onbekend', null],
  ['exitplan-3',1,'termijn','onbekend', null],
  ['exitplan-3',2,'aantal','onbekend', null],
  ['exitplan-3',3,'termijn','onbekend', null],
  ['exitplan-3',3,'termijn','onbekend', null],
  ['vernietiging',0,'termijn','meetwaarde','vernietigingstermijn'],
  ['prijs',2,'moment en wijze','aanbestedingsfeit','facturering'],
  ['aansprakelijkheid',0,"afwijking of 'geen'",'aanbestedingsfeit','aansprakelijkheid'],
  ['aansprakelijkheid',2,'aantal','onbekend', null],
  ['aansprakelijkheid',2,'bedrag','onbekend', null],
  ['aansprakelijkheid',3,'bedrag','onbekend', null],
  ['sancties',0,'bedrag','beleidskeuze','beleid-boetebedrag'],
  ['sancties',1,'bedrag','beleidskeuze','beleid-boetebedrag'],
  // Boetepercentage: zie de toelichting bij beschikbaarheid.
  ['sancties',1,'percentage','beleidskeuze','beleid-boetepercentage'],
  ['sancties',4,'aantal, voorstel 24','onbekend', null],
  ['ict-subverwerkers',2,'aantal','onbekend', null],
  ['ict-beschikbaarheid',0,'percentage','meetwaarde','beschikbaarheid'],
  ['ict-beschikbaarheid',1,'uren','meetwaarde','hersteltijd'],
  ['ict-beschikbaarheid',1,'minuten','meetwaarde','herstelpunt'],
  ['ict-toegankelijkheid',1,'aantal','meetwaarde','hersteltermijn-toegankelijkheid'],
  ['arch-bewaren-vernietigen',3,'aantal','onbekend', null],
  ['ict-toegangslogging',3,'aantal','onbekend', null],
  ['ict-product-einde-ondersteuning',1,'aantal','onbekend', null],
  ['ict-product-einde-ondersteuning',2,'aantal','onbekend', null],
  ['ict-product-einde-ondersteuning',2,'percentage','onbekend', null],
  ['sanctiebestendigheid',1,'aantal','meetwaarde','overgangsperiode-sanctie'],
  ['percelen-datacompartiment',1,'aantal','onbekend', null],
  ['marktconsultatie',1,'aantal','beleidskeuze','beleid-aantal-aanbieders'],
  ['groeipad-seal',0,'startniveau','profielkeuze','profiel-niveau'],
  // Uiterste datum voor het doelniveau, geen ingangsdatum: zie de toelichting bij bewijs.
  ['groeipad-seal',0,'datum','onbekend', null],
  ['groeipad-seal',0,'doelniveau','profielkeuze','profiel-niveau'],
  ['groeipad-seal',2,'bedrag','beleidskeuze','beleid-boetebedrag'],
  ['gunning-soevereiniteit',0,'percentage','beleidskeuze','beleid-gunningsgewicht'],
  ['exit-portabiliteit',0,'termijn','meetwaarde','exporttermijn'],
  ['exit-portabiliteit',3,'omvang','beleidskeuze','beleid-omvang-proefmigratie'],
  ['ketenafhankelijkheid-laag',2,'aantal','onbekend', null],
  // Uiterste datum voor voorwaardelijk bewijs, geen ingangsdatum: zie de toelichting bij bewijs.
  ['bewijs-actueel',1,'datum','onbekend', null],
  ['bijlage-b',0,'VNG Standaard Verwerkersovereenkomst Gemeenten of het rijksmodel','aanbestedingsfeit','verwerkersovereenkomst'],
  ['bijlage-c',0,'percentage per maand','meetwaarde','beschikbaarheid'],
  ['bijlage-c',0,'methode die {{opdrachtgever}} kan controleren','onbekend', null],
  ['bijlage-c',0,'lijst of geen','onbekend', null],
  ['bijlage-c',1,'uren','meetwaarde','hersteltijd'],
  ['bijlage-c',1,'periode','meetwaarde','herstelpunt'],
  ['bijlage-c',2,'dagen en tijden','meetwaarde','helpdesktijden'],
  ['bijlage-c',2,'','meetwaarde','storingsdienst'],
  ['bijlage-c',3,'frequentie','meetwaarde','rapportagefrequentie'],
  // Boetepercentage: zie de toelichting bij beschikbaarheid.
  ['bijlage-c',4,'percentage van de maandvergoeding','beleidskeuze','beleid-boetepercentage'],
  ['bijlage-c',4,'versleuteld transport, toegangsbeheer, logging, patchbeheer','onbekend', null],
  ['bijlage-d',2,'tabel door Leverancier','inschrijver','inschrijver-vult-in'],
  ['bijlage-e',0,'peildatum','onbekend', null],
  ['bijlage-e',0,'aantal, voorstel 12','onbekend', null],
  ['bijlage-f',1,'exitplan van Leverancier','inschrijver','inschrijver-vult-in'],
];

test('de selectie heeft 87 open plekken en elke positie wijst naar een [INVULLEN…]', () => {
  const alle = plekken();
  equal(alle.length, 87);
  equal(selectie.telling.openPlekken, 87);
  for (const { c, p } of alle) {
    match(c.clausule.tekst[p.lid].slice(p.start, p.eind), /^\[INVULLEN/, `${c.id} lid ${p.lid}`);
    ok(plekContext(c.clausule, p), `${c.id} lid ${p.lid}`);
  }
});

test('alle 87 open plekken krijgen de verwachte soort; wat geen meetregel heeft blijft onbekend (nooit stil ingedeeld)', () => {
  const alle = plekken();
  equal(VERWACHT.length, alle.length);
  alle.forEach(({ c, p }, i) => {
    const [id, lid, label, soort, wat] = VERWACHT[i];
    equal(c.id, id);
    equal(p.lid, lid);
    equal(p.label, label);
    const d = deelIn(plekContext(c.clausule, p));
    equal(d.soort, soort, `${id} "${label}"`);
    equal(d.grootheid ?? d.feit ?? d.regel, wat, `${id} "${label}"`);
  });
});

test('een open plek zonder label (Storingsdienst: [INVULLEN]) wordt herkend aan de tekst ervoor', () => {
  const c = selectie.gekozen.find((x) => x.id === 'bijlage-c');
  const p = c.clausule.openPlekken.find((x) => x.label === '');
  equal(c.clausule.tekst[p.lid].slice(p.start, p.eind), '[INVULLEN]');
  equal(deelIn(plekContext(c.clausule, p)).grootheid, 'storingsdienst');
});

test('een onbekend label wordt nooit stil ingedeeld: soort onbekend met uitleg', () => {
  const tekst = 'De leverancier schildert het gebouw [INVULLEN: kleur].';
  const start = tekst.indexOf('[');
  const c = { tekst: [tekst] };
  const d = deelIn(plekContext(c, { lid: 0, label: 'kleur', start, eind: tekst.indexOf(']') + 1 }));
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
  ok(zelfdeWaarde('vier uur', '4 uur'));
  ok(zelfdeWaarde('99,5 procent', '99,5%'));
  ok(zelfdeWaarde('99,5%', '99.5%'));
  ok(zelfdeWaarde('99,5 procent', '99.5%'));
  ok(zelfdeWaarde('dertig dagen', '30 dagen'));
  ok(zelfdeWaarde('één werkdag', '1 werkdag'));
  equal(normaliseerWaarde('72 uur'), '72 uur');
  ok(zelfdeWaarde('twee jaar', '2 jaar'));
});

test('getalnormalisatie: juridische schrijfwijze, samenstellingen, procentteken met spatie', () => {
  ok(zelfdeWaarde('vier (4) jaar', '4 jaar'));
  ok(zelfdeWaarde('één (1) maand', '1 maand'));
  ok(zelfdeWaarde('vierentwintig (24) maanden', '24 maanden'));
  ok(zelfdeWaarde('tweeënzeventig uur', '72 uur'));
  ok(zelfdeWaarde('99,5 %', '99,5%'));
  ok(zelfdeWaarde('binnen een werkdag', 'binnen 1 werkdag'));
  ok(zelfdeWaarde('30 kalenderdagen', '30 dagen'));
  equal(woordNaarGetal('achtenveertig'), 48);
  equal(woordNaarGetal('een'), null);
});

test('waarde in tekst: getalgrenzen en tijden', () => {
  ok(waardeInTekst('4 uur', 'binnen 4\nuur kan worden gecontinueerd'));
  ok(waardeInTekst('vier uur', 'binnen 4 uur'));
  ok(!waardeInTekst('4 uur', 'binnen 24 uur'));
  ok(!waardeInTekst('4 uur', 'vóór 12:00 uur'));
  ok(!waardeInTekst('4 uur', 'binnen 4 dagen'));
  ok(waardeInTekst('99,5%', 'voor minimaal 99,5% per\nmaand gegarandeerd'));
  ok(waardeInTekst('1 werkdag', 'maximaal 1 werkdag kan bedragen'));
  ok(waardeInTekst('08:00-17:00', 'op werkdagen tussen 08:00 en 17:00\nuur (CET)'));
  ok(waardeInTekst('maandelijks', 'een rapportage per maand'));
  ok(!waardeInTekst('maandelijks', 'een rapportage per jaar'));
  deepEqual(hoeveelheden('8.00 uur tot 17.00 uur'), [{ tijd: '08:00' }, { tijd: '17:00' }]);
});
