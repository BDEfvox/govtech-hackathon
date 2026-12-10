// De portable core (systeem/src/ zonder node/ en worker/) als map kern/ naast de pagina in ui/.
// Eén regel voor twee plekken: bouw-worker.mjs kopieert hem naar dist-site/, serveer-ui.mjs serveert hem lokaal.
// Er staat dus nergens een tweede kopie van de logica in de repo; ui/kern/ bestaat alleen in dist-site/.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { laadCorpus } from '../src/bronnen.js';

export const SYSTEEM = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const REPO = path.resolve(SYSTEEM, '..');
export const SRC = path.join(SYSTEEM, 'src');
export const UI = path.join(SYSTEEM, 'ui');
/** Mappen in src/ die niet portable zijn en nooit naar de browser gaan. */
export const NIET_PORTABEL = ['node', 'worker'];

/** Mag dit bestand (relatief aan src/, met /) als kern/ geserveerd worden? Alleen .js, nooit node/ of worker/. */
export function isKernBestand(rel) {
  const delen = rel.split('/');
  if (delen.some((d) => d === '..' || d === '' || d.startsWith('.'))) return false;
  if (NIET_PORTABEL.includes(delen[0])) return false;
  return rel.endsWith('.js');
}

/** Kopieer de portable core naar <doelMap>/kern/. */
export function kopieerKern(doelMap) {
  const doel = path.join(doelMap, 'kern');
  fs.rmSync(doel, { recursive: true, force: true });
  fs.cpSync(SRC, doel, {
    recursive: true,
    filter: (bron) => {
      const rel = path.relative(SRC, bron).split(path.sep).join('/');
      if (rel === '') return true;
      if (fs.statSync(bron).isDirectory()) return !NIET_PORTABEL.includes(rel.split('/')[0]);
      return isKernBestand(rel);
    },
  });
  return doel;
}

// ---------------------------------------------------------------------------------------------
// Gedeeld door de scripts

/** Leest JSON; een relatief pad telt vanaf systeem/. */
export const leesJson = (pad) => JSON.parse(fs.readFileSync(path.resolve(SYSTEEM, pad), 'utf8'));
export const laadCorpusBestand = () => laadCorpus(leesJson('data/corpus.json'));
/** Is dit bestand zelf gestart (en niet geïmporteerd, bijvoorbeeld door een test)? */
export const isHoofd = (url) => Boolean(process.argv[1]) && path.resolve(process.argv[1]) === fileURLToPath(url);
/** Draait `main` als het bestand zelf is gestart; een fout wordt één regel en exitcode 1. */
export async function draaiHoofd(url, main) {
  if (!isHoofd(url)) return;
  try {
    await main();
  } catch (fout) {
    console.error(fout.message);
    process.exitCode = 1;
  }
}
