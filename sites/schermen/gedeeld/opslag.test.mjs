// De gedeelde opslag van de schermen: een dossier en het Kantoor overleven een herlaad, en twee schermen
// (hier: twee keer hetzelfde script met dezelfde nagemaakte localStorage) zien elkaars werk.
import test from 'node:test';
import { equal, deepEqual as strikt, ok } from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import * as Kern from '../../../kern/index.js';

// De opslag draait in een eigen omgeving (zoals in de browser een eigen venster); vergelijk daarom op inhoud.
const deepEqual = (a, b) => strikt(JSON.parse(JSON.stringify(a)), b);

const code = fs.readFileSync(new URL('./opslag.js', import.meta.url), 'utf8');
const ambtenaar = { wie: 'A. Voorbeeld', rol: 'ambtenaar', wanneer: '2026-12-10T09:00:00Z' };
const jurist = { wie: 'J. Voorbeeld', rol: 'kantoor', wanneer: '2026-12-10T10:00:00Z' };

// Een nagemaakte localStorage op een gewoon object; `ruimte` is het aantal tekens dat erin past (zoals het quotum van de browser).
function maakOpslag(bak, ruimte = Infinity) {
  const luisteraars = [];
  const vol = () => Object.entries(bak).reduce((n, [k, v]) => n + k.length + v.length, 0);
  const venster = {
    Kern,
    localStorage: bak && {
      get length() { return Object.keys(bak).length; },
      key: (i) => Object.keys(bak)[i] ?? null,
      getItem: (k) => (k in bak ? bak[k] : null),
      setItem: (k, v) => {
        const oud = bak[k]; bak[k] = String(v);
        if (vol() > ruimte) { if (oud === undefined) delete bak[k]; else bak[k] = oud; throw Object.assign(new Error('vol'), { name: 'QuotaExceededError' }); }
      },
      removeItem: (k) => { delete bak[k]; }
    },
    addEventListener: (soort, f) => luisteraars.push(f)
  };
  vm.runInNewContext(code, { window: venster });
  return { Opslag: venster.Opslag, meld: (key = 'inkooptafel-v1:kantoor') => luisteraars.forEach((f) => f({ key })) };
}

test('een dossier komt ongewijzigd terug, ook in een ander scherm', () => {
  const bak = {};
  const eerste = maakOpslag(bak).Opslag, tweede = maakOpslag(bak).Opslag;
  const dossier = Kern.beginDossier({ naam: 'Zaaksysteem', tendersoort: Kern.naslag().tendersoorten[0].id }, ambtenaar, { id: 'd1' });
  eerste.schrijfDossier(dossier);
  equal(tweede.huidig(), 'd1');
  equal(Kern.bewaar(tweede.leesDossier('d1')), Kern.bewaar(dossier));
  deepEqual(tweede.dossiers().map((d) => [d.id, d.naam, d.status]), [['d1', 'Zaaksysteem', 'concept']]);
  // De werkbank werkt een dossier van een ander bij zonder dat het het huidige dossier van de ambtenaar wordt.
  const ander = Kern.beginDossier({ naam: 'Meldkamer', tendersoort: Kern.naslag().tendersoorten[0].id }, ambtenaar, { id: 'd2' });
  tweede.schrijfDossier(ander, { huidig: false });
  equal(eerste.huidig(), 'd1');
  equal(eerste.dossiers().length, 2);
  tweede.verwijderDossier('d2');
  tweede.verwijderDossier('d1');
  equal(eerste.leesDossier('d1'), null);
  equal(eerste.huidig(), null);
});

test('het Kantoor begint leeg; een zaak van de ambtenaar staat in de werkbank en het besluit komt terug', () => {
  const bak = {};
  const ambtenaarscherm = maakOpslag(bak).Opslag, werkbank = maakOpslag(bak).Opslag;
  deepEqual(werkbank.leesKantoor(), { vorm: 1, zaken: [], bibliotheek: {} });

  let dossier = Kern.beginDossier({ naam: 'Zaaksysteem', tendersoort: Kern.naslag().tendersoorten[0].id }, ambtenaar, { id: 'd1' });
  const zending = Kern.stuurNaarKantoor(ambtenaarscherm.leesKantoor(), { dossier, door: ambtenaar });
  ambtenaarscherm.schrijfKantoor(zending.kantoor);
  ambtenaarscherm.schrijfDossier(zending.dossier);

  const redenen = (d) => d.poort.redenen.map((r) => r.code);
  ok(redenen(ambtenaarscherm.leesDossier('d1')).includes('eis-niet-rechtmatig'), 'zonder besluit van het Kantoor is geen eis rechtmatig');
  const open = werkbank.leesKantoor().zaken.filter((z) => z.status === 'open');
  equal(open.length, 1, 'de werkbank ziet de zaak van de ambtenaar');
  let kantoor = werkbank.leesKantoor();
  for (const zaak of open) kantoor = Kern.besluitKantoor(kantoor, zaak.id, { uitkomst: 'goedgekeurd', reden: 'Proef: getoetst voor deze test.', door: jurist });
  werkbank.schrijfKantoor(kantoor);

  dossier = Kern.verwerkBesluiten(ambtenaarscherm.leesDossier('d1'), ambtenaarscherm.leesKantoor(), '2026-12-10T11:00:00Z');
  ok(!redenen(dossier).includes('eis-niet-rechtmatig'), 'na het besluit zijn de gekozen eisen rechtmatig');
  ok(!redenen(dossier).includes('wacht-op-kantoor'), 'niets wacht nog op het Kantoor');
});

test('het voorbeeld-Kantoor is als voorbeeld gemerkt; wissen maakt alles leeg', () => {
  const bak = {};
  const { Opslag } = maakOpslag(bak);
  Opslag.zetVoorbeeldKantoor('2026-12-10T08:00:00Z');
  equal(Opslag.leesKantoor().voorbeeld, true);
  Opslag.wis();
  deepEqual(Opslag.leesKantoor().zaken, []);
  deepEqual(Opslag.dossiers(), []);
});

test('elk dossier en het Kantoor hebben een eigen sleutel: een tabblad met een oude stand overschrijft het werk van een ander niet', () => {
  const bak = {};
  const ambtenaarscherm = maakOpslag(bak).Opslag, werkbank = maakOpslag(bak).Opslag;
  const dossier = Kern.beginDossier({ naam: 'Zaaksysteem', tendersoort: Kern.naslag().tendersoorten[0].id }, ambtenaar, { id: 'd1' });
  ambtenaarscherm.schrijfDossier(dossier);
  const kantoorVoor = JSON.stringify(werkbank.leesKantoor());
  werkbank.zetVoorbeeldKantoor('2026-12-10T08:00:00Z');
  ambtenaarscherm.schrijfDossier(dossier);                    // de ambtenaar bewaart opnieuw: het Kantoor blijft staan
  equal(werkbank.leesKantoor().voorbeeld, true);
  ok(JSON.stringify(werkbank.leesKantoor()) !== kantoorVoor);
  deepEqual(Object.keys(bak).sort(), ['inkooptafel-v1:d:d1', 'inkooptafel-v1:huidig', 'inkooptafel-v1:kantoor', 'inkooptafel-v1:m:d1']);
  deepEqual(Object.keys(ambtenaarscherm.stand().dossiers), ['d1']);
  equal(ambtenaarscherm.stand().huidig, 'd1');
});

test('is de opslag vol, dan gaat het oudste dossier weg dat niet het huidige is, en dat staat erbij', async () => {
  const bak = {};
  const eerste = Kern.beginDossier({ naam: 'Eerste', tendersoort: Kern.naslag().tendersoorten[0].id }, ambtenaar, { id: 'd1' });
  const grootte = Kern.bewaar(eerste).length;
  const { Opslag } = maakOpslag(bak, grootte * 2.5);           // er passen twee dossiers in, geen drie
  Opslag.schrijfDossier(eerste);
  await new Promise((r) => setTimeout(r, 5));
  Opslag.schrijfDossier({ ...eerste, id: 'd2', invoer: { ...eerste.invoer, naam: 'Tweede' } });
  await new Promise((r) => setTimeout(r, 5));
  Opslag.schrijfDossier({ ...eerste, id: 'd3', invoer: { ...eerste.invoer, naam: 'Derde' } });
  deepEqual(Opslag.dossiers().map((d) => d.naam), ['Derde', 'Tweede']);
  deepEqual(Opslag.opgeruimd, ['Eerste']);
  equal(Opslag.huidig(), 'd3');
  equal(Opslag.werkt, true);
});

test('zonder localStorage werkt de opslag door in het geheugen van het tabblad', () => {
  const { Opslag } = maakOpslag(null);
  Opslag.schrijfKantoor({ vorm: 1, zaken: [], bibliotheek: { x: { status: 'rechtmatig' } } });
  deepEqual(Object.keys(Opslag.leesKantoor().bibliotheek), ['x']);
  equal(Opslag.werkt, false);
});

test('een wijziging in een ander tabblad wordt gemeld', () => {
  const { Opslag, meld } = maakOpslag({});
  let keer = 0;
  Opslag.bijWijziging(() => { keer++; });
  meld();
  equal(keer, 1);
});
