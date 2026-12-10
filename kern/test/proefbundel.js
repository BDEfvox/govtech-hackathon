// De bundel voor de tests van naslag, niveau en eisen. Staat de echte bundel er (pakket 1), dan wordt die
// gebruikt; anders een proefbundel in dezelfde vorm (ONTWERP §2), opgebouwd uit de scripts van de site.
// De proefteksten en proeftrefwoorden hieronder zijn alleen testgegevens.
import fs from 'node:fs';
import * as Voorlopig from '../voorlopig-node.js';

const echt = new URL('../gegevens/bundel.js', import.meta.url);

function proef() {
  const CS = globalThis.CS, { matrixRegels: m, selectieregels: s } = CS;
  const soorten = {};
  CS.tendersoorten.filter((t) => m.soorten[t.id]).forEach((t) => {
    const { atlas, ...rest } = m.soorten[t.id];
    soorten[t.id] = { naam: t.label, groep: t.groep, ...rest };
  });
  const matrix = Object.fromEntries(['vloer', 'K_regels', 'D_regels', 'matrix', 'k4_streefniveau', 'verzwaring', 'zeer_gevoelig'].map((k) => [k, m[k]]));
  const trefwoorden = {
    openbaar: ['open data', 'openbare gegevens'], persoonsgegevens: ['inwoners?', 'persoonsgegevens', 'dossiers?'],
    identificatienummer: ['bsn', 'burgerservicenummer'], bijzonder: ['gezondheid', 'medisch\\w*'],
    levensgevaar: ['veilig thuis', 'geheim adres'], staatsgeheim: ['staatsgeheim\\w*'],
  };
  const oud = Voorlopig.naslag();
  const herkenning = {
    soorten: Object.fromEntries(Object.entries(soorten).map(([id, x]) => [id, x.naam.toLowerCase().split(/[^a-z]+/).filter((w) => w.length >= 7)])),
    botsingen: [{ trefwoorden: ['verenigde staten', 'buiten de eu'], tekst: 'De eisen van het SEAL-niveau gaan voor.' }],
  };
  const zinnen = (namen) => Object.fromEntries(Object.entries(namen).map(([k, v]) => [k, v + '.']));
  return {
    versie: 'proef', matrix, soorten,
    gegevenssoorten: oud.gegevenssoorten.map((g) => ({ id: g.id, naam: g.naam, voorbeeld: g.voorbeeld, d: g.D, trefwoorden: trefwoorden[g.id] })),
    eisen: s.eisen.map(({ svb, ...e }) => e),
    selectie: s.selectie,
    herkenning,
    voorbeelden: oud.voorbeelden,
    teksten: {
      k: oud.namen.k, d: oud.namen.d, niveau: oud.namen.niveau, voorwaarden: {},
      uitleg: {
        k: zinnen(oud.namen.k), d: zinnen(oud.namen.d),
        vloer: 'Een ondergrens geldt altijd.', verzwaring: 'Het niveau ligt een stap hoger.',
        onbekende_soort: 'Wij weten de soort dienst niet en rekenen met het strengste.',
        onbekende_gegevens: 'Niet alle gegevens zijn bekend; wij rekenen met het strengste.',
        streef: 'Wij vragen niveau {eis} en laten niveau {streef} meewegen bij de gunning.',
      },
    },
    correcties: [],
  };
}

export const BUNDEL = fs.existsSync(echt) ? (await import(echt.href)).BUNDEL : proef();
export { Voorlopig };

// Alle gegevenssoorten met 'nee', behalve de opgegeven antwoorden.
export const gegevens = (antwoorden = {}) => ({ ...Object.fromEntries(BUNDEL.gegevenssoorten.map((g) => [g.id, 'nee'])), ...antwoorden });
