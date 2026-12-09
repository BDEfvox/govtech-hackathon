import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';

const standaardDrempel = 0.18;
const voorbehoud = 'Lexicale matching is een ruwe benadering van inhoudelijke dekking.';
const statussen = ['gedekt', 'weggelaten-door-regel', 'niet-gedekt'];
const stopwoorden = new Set(`
  aan als al alle ander andere bij binnen daar dan dat de deze die dit door
  dus een elk elke en er gaat haar had heb hebben heeft het hier hij hoe hun
  ieder iets in indien is ja je kan kon kunnen maakt maken mag met mij meer
  men moet moeten na naar nog nu of om omdat ons onze ook op over per reeds
  respectievelijk te tegen ten ter terwijl toe tot tussen uit uw van veel
  via voor waarop waarin waaronder waardoor was wat we wel werd werden wie
  wij wordt worden zal ze zelf zich zij zijn zo zoals zonder zou zowel zullen
  leverancier opdrachtgever oplossing
`.trim().split(/\s+/));

function tokens(tekst) {
  const woorden = tekst
    .toLowerCase()
    .replace(/https?:\/\/\S+/g, ' ')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .match(/[a-z0-9]+/g) ?? [];

  return new Set(woorden
    .filter(woord => woord.length >= 2 && !stopwoorden.has(woord))
    .map(woord => woord
      .replace(/^([a-z]{3,})heden$/, '$1heid')
      .replace(/^([a-z]{4,})(?:en|s)$/, '$1')));
}

function maakGewichten(referenties) {
  const frequenties = new Map();
  for (const { woorden } of referenties) {
    for (const woord of woorden) {
      frequenties.set(woord, (frequenties.get(woord) ?? 0) + 1);
    }
  }
  return woord => 1 + Math.log((referenties.length + 1) / ((frequenties.get(woord) ?? 0) + 1));
}

function overeenkomst(eerste, tweede, gewicht) {
  let gedeeld = 0;
  let totaal = 0;
  for (const woord of eerste) {
    const waarde = gewicht(woord);
    totaal += waarde;
    if (tweede.has(woord)) gedeeld += waarde;
  }
  for (const woord of tweede) {
    if (!eerste.has(woord)) totaal += gewicht(woord);
  }
  return totaal === 0 ? 0 : gedeeld / totaal;
}

function titelDekking(titel, eis, gewicht) {
  let gedeeldeTokens = 0;
  let gedeeld = 0;
  let totaal = 0;
  for (const woord of titel) {
    const waarde = gewicht(woord);
    totaal += waarde;
    if (eis.has(woord)) {
      gedeeldeTokens++;
      gedeeld += waarde;
    }
  }
  return gedeeldeTokens >= 2 ? gedeeld / totaal : 0;
}

function besteMatch(kandidaten, scoreVoor) {
  let beste = null;
  for (const [index, kandidaat] of kandidaten.entries()) {
    const score = scoreVoor(kandidaat, index);
    if (beste === null || score > beste.score) beste = { ...kandidaat.match, score };
  }
  return beste;
}

function meetDekking(maatstaf, analyse, drempel) {
  const referenties = maatstaf.eisen.map(eis => ({
    eis,
    woorden: tokens(eis.tekst),
    match: { nr: eis.nr },
  }));
  const suggesties = analyse.suggesties.map(({ id, titel, tekst }) => ({
    woorden: tokens(`${titel} ${tekst}`),
    match: { id, titel, lijst: 'suggesties' },
  }));
  const weggelaten = analyse.weggelaten.map(({ kandidaatId, titel, reden }) => ({
    woorden: tokens(titel),
    match: { id: kandidaatId, titel, reden, lijst: 'weggelaten' },
  }));
  const gewicht = maakGewichten(referenties);

  // Reuse the same scores for the forward and reverse views.
  const suggestieScores = referenties.map(({ woorden }) =>
    suggesties.map(suggestie => overeenkomst(woorden, suggestie.woorden, gewicht)));
  const eisen = referenties.map(({ eis, woorden }, eisIndex) => {
    const besteSuggestie = besteMatch(suggesties, (_, index) => suggestieScores[eisIndex][index]);
    const besteWeggelaten = besteMatch(weggelaten, kandidaat =>
      titelDekking(kandidaat.woorden, woorden, gewicht));
    let status = 'niet-gedekt';
    let beste = besteSuggestie;
    if (besteSuggestie?.score >= drempel) {
      status = 'gedekt';
    } else if (besteWeggelaten?.score > 0 && besteWeggelaten.score >= drempel) {
      status = 'weggelaten-door-regel';
      beste = besteWeggelaten;
    } else if ((besteWeggelaten?.score ?? -1) > (besteSuggestie?.score ?? -1)) {
      beste = besteWeggelaten;
    }
    return { ...eis, status, besteMatch: beste, besteSuggestie, besteWeggelaten };
  });

  const perSuggestie = suggesties.map(({ match }, suggestieIndex) => {
    const besteEis = besteMatch(referenties, (_, index) => suggestieScores[index][suggestieIndex]);
    return {
      id: match.id,
      titel: match.titel,
      besteEis,
      toevoeging: !(besteEis?.score >= drempel),
    };
  });
  const samenvatting = new Map();
  const totaal = { groep: 'Totaal', totaal: 0, gedekt: 0, 'weggelaten-door-regel': 0, 'niet-gedekt': 0 };
  for (const { groep, status } of eisen) {
    if (!samenvatting.has(groep)) {
      samenvatting.set(groep, { groep, totaal: 0, gedekt: 0, 'weggelaten-door-regel': 0, 'niet-gedekt': 0 });
    }
    const groepTotaal = samenvatting.get(groep);
    groepTotaal.totaal++;
    groepTotaal[status]++;
    totaal.totaal++;
    totaal[status]++;
  }

  return {
    bron: maatstaf.bron,
    drempel,
    voorbehoud,
    eisen,
    perGroep: [...samenvatting.values()],
    totaal,
    omgekeerd: {
      aantalSuggesties: suggesties.length,
      aantalToevoegingen: perSuggestie.filter(suggestie => suggestie.toevoeging).length,
      suggesties: perSuggestie,
    },
  };
}

function korteTekst(tekst, limiet) {
  return tekst.length > limiet ? `${tekst.slice(0, limiet - 1).trimEnd()}…` : tekst;
}

function drukTabel(rijen, kolommen) {
  const cellen = [kolommen, ...rijen].map(rij => rij.map(String));
  const breedtes = kolommen.map((_, index) =>
    Math.max(...cellen.map(rij => rij[index].length)));
  for (const [index, rij] of cellen.entries()) {
    console.log(rij.map((cel, kolom) => cel.padEnd(breedtes[kolom])).join('  ').trimEnd());
    if (index === 0) console.log(breedtes.map(breedte => '─'.repeat(breedte)).join('  '));
  }
}

function toonResultaat(resultaat, uitvoer) {
  console.log(`Dekking Hilversum ESB (drempel ${resultaat.drempel})`);
  console.log(voorbehoud);
  console.log();
  drukTabel(resultaat.eisen.map(({ nr, groep, tekst, status, besteMatch }) => [
    nr,
    groep,
    korteTekst(tekst, 64),
    status,
    besteMatch ? besteMatch.id : '—',
    besteMatch ? besteMatch.score.toFixed(3) : '—',
  ]), ['Nr', 'Groep', 'Eis', 'Status', 'Beste match', 'Score']);
  console.log();
  drukTabel([...resultaat.perGroep, resultaat.totaal].map(rij =>
    [rij.groep, rij.totaal, ...statussen.map(status => rij[status])]),
  ['Groep', 'Totaal', ...statussen]);
  const { aantalSuggesties, aantalToevoegingen } = resultaat.omgekeerd;
  console.log(`\nToevoegingen: ${aantalToevoegingen} van ${aantalSuggesties} suggesties zonder Hilversum-match.`);
  console.log(`Volledig resultaat: ${uitvoer}`);
}

function zelftest(maatstaf) {
  const analyse = {
    suggesties: [
      { id: 'open-source', titel: 'Erkende open source-licentie', tekst: 'Publiceer de broncode onder een licentie die het Open Source Initiative (OSI) erkent.' },
      { id: 'moestuin', titel: 'Moestuin op het dak', tekst: 'Plant courgettes en pompoenen.' },
    ],
    weggelaten: [
      { kandidaatId: 'monitoring', titel: 'Realtime monitoring' },
      { kandidaatId: 'backup', titel: 'Backup' },
    ],
  };
  const resultaat = meetDekking(maatstaf, analyse, standaardDrempel);
  const eis = nr => resultaat.eisen.find(eis => eis.nr === nr);
  assert.notEqual(analyse.suggesties[0].tekst, eis(1).tekst);
  assert.equal(eis(1).status, 'gedekt');
  assert.equal(eis(1).besteMatch.id, 'open-source');
  assert.equal(eis(21).status, 'weggelaten-door-regel');
  assert.equal(eis(21).besteMatch.id, 'monitoring');
  assert.equal(eis(21).besteMatch.score, 1);
  for (const nr of [3, 67]) {
    assert.equal(eis(nr).status, 'niet-gedekt', `Eis ${nr}`);
  }
  assert.equal(eis(67).besteWeggelaten.score, 0, 'Eén gedeeld titelwoord telt niet');
  assert.deepEqual(resultaat.omgekeerd.suggesties.filter(s => s.toevoeging).map(s => s.id), ['moestuin']);
  assert.equal(resultaat.omgekeerd.aantalToevoegingen, 1);
  console.log('Zelftest geslaagd: parafrase gedekt, korte titel weggelaten door regel, toevoeging en ongedekte eisen herkend.');
}

function valideerAnalyse(analyse) {
  if (!Array.isArray(analyse?.suggesties) || !Array.isArray(analyse?.weggelaten)) {
    throw new Error('Analyse moet de arrays suggesties en weggelaten bevatten.');
  }
  for (const [index, suggestie] of analyse.suggesties.entries()) {
    if (typeof suggestie?.id !== 'string' || typeof suggestie.titel !== 'string'
        || typeof suggestie.tekst !== 'string') {
      throw new Error(`suggesties[${index}] moet id, titel en tekst als strings bevatten.`);
    }
  }
  for (const [index, kandidaat] of analyse.weggelaten.entries()) {
    if (typeof kandidaat?.kandidaatId !== 'string' || typeof kandidaat.titel !== 'string') {
      throw new Error(`weggelaten[${index}] moet kandidaatId en titel als strings bevatten.`);
    }
  }
}

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { drempel: { type: 'string' }, zelftest: { type: 'boolean' } },
  });
  if (values.zelftest ? positionals.length !== 0 || values.drempel !== undefined : positionals.length !== 1) {
    throw new Error('Gebruik: node systeem/eval/dekking.mjs <analyse.json> [--drempel 0.18] of --zelftest');
  }
  const drempel = values.drempel === undefined ? standaardDrempel : Number(values.drempel);
  if (values.drempel?.trim() === '' || !Number.isFinite(drempel) || drempel < 0 || drempel > 1) {
    throw new Error('De drempel moet een getal tussen 0 en 1 zijn.');
  }

  const maatstaf = JSON.parse(await readFile(new URL('./hilversum-eisen.json', import.meta.url), 'utf8'));
  if (values.zelftest) {
    zelftest(maatstaf);
    return;
  }

  const [bestand] = positionals;
  const analyse = JSON.parse(await readFile(bestand, 'utf8'));
  valideerAnalyse(analyse);
  const resultaat = meetDekking(maatstaf, analyse, drempel);
  const uitvoer = `${bestand}.dekking.json`;
  await writeFile(uitvoer, `${JSON.stringify(resultaat, null, 2)}\n`);
  toonResultaat(resultaat, uitvoer);
}

try {
  await main();
} catch (fout) {
  console.error(fout.message);
  process.exitCode = 1;
}
