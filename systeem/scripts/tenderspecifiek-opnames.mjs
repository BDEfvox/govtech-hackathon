// Opnames van /api/tenderspecifiek voor de voorbeelden van de demo-site (sites/demo). Zonder internet toont de demo
// zo'n opname van een eerdere live run.
// Gebruik (vanuit systeem/): node scripts/tenderspecifiek-opnames.mjs [--api <basis>] [--alleen <id,…>] [--droog] [--uit <pad>]
//   --api     basisadres van de backend (standaard http://127.0.0.1:8795)
//   --alleen  alleen deze voorbeelden (ids uit sites/demo/js/casussen.js, gescheiden door komma's)
//   --droog   alleen de invoer per voorbeeld tonen, zonder verzoek en zonder schrijven
//   --uit     opnamebestand (standaard sites/demo/js/tenderspecifiek-opnames.js)
// De invoer komt uit de demo-scripts zelf (in een Node-vm), zodat de demo bij een opname dezelfde sleutel berekent.
// Na het opnemen: python3 sites/demo/bouw.py
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { parseArgs } from 'node:util';
import { fileURLToPath, pathToFileURL } from 'node:url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const DEMO = path.join(REPO, 'sites', 'demo');
export const STANDAARD_API = 'http://127.0.0.1:8795';
export const STANDAARD_UIT = path.join(DEMO, 'js', 'tenderspecifiek-opnames.js');
export const TIMEOUT_MS = 180_000;
// Gelijk aan de grenzen in sites/demo/js/tenderspecifiek.js.
const MIN_CONTEXT = 20;
const MAX_CONTEXT = 20_000;
const MAX_EISEN = 5;

// ---------------------------------------------------------------------------------------------
// Invoer uit de demo

/** Laadt de scripts van de demo in de volgorde van index.html in een eigen vm en geeft `CS` terug. */
export function laadDemo(demoMap = DEMO) {
  const html = fs.readFileSync(path.join(demoMap, 'index.html'), 'utf8');
  const namen = [...html.matchAll(/<script src="(js\/[^"]+)"><\/script>/g)].map((m) => m[1]);
  const context = { console, setTimeout, clearTimeout };
  context.window = context;
  vm.createContext(context);
  for (const naam of namen) {
    // Het opnamebestand speelt geen rol bij de invoer (en een kapot bestand mag opnieuw opnemen niet blokkeren).
    if (naam === 'js/tenderspecifiek-opnames.js') continue;
    const pad = path.join(demoMap, naam);
    vm.runInContext(fs.readFileSync(pad, 'utf8'), context, { filename: pad });
  }
  return context.CS;
}

/**
 * Per voorbeeld de body die de demo zou sturen: { id, body, overslaan }. `overslaan` is null of de reden.
 * `richtlijnen` ({ casusId: tekst }) vervangt de context uit casussen.js (voor tests).
 */
export function berekenInvoer({ demoMap = DEMO, alleen = null, richtlijnen = {} } = {}) {
  const CS = laadDemo(demoMap);
  const ids = CS.casussen.map((c) => c.id);
  const onbekend = (alleen ?? []).filter((id) => !ids.includes(id));
  if (onbekend.length) throw new Error(`Onbekend voorbeeld: ${onbekend.join(', ')}. Bekend: ${[...ids].join(', ')}.`);

  // Array.from: een lijst van deze realm, niet die van de vm.
  return Array.from(CS.casussen).filter((c) => !alleen || alleen.includes(c.id)).map((casus) => {
    if (Object.hasOwn(richtlijnen, casus.id)) casus.richtlijnen = richtlijnen[casus.id];
    const state = {};
    CS.laadVoorbeeld(state, casus.id);
    state.aankoop.richtlijnen = casus.richtlijnen || '';
    CS.indeling.zorgVoorGroepen(state);
    const s = CS.eisenRapport.selectie(state, { zonderTs: true });
    if (!s) return { id: casus.id, body: null, overslaan: 'de demo kan voor dit voorbeeld geen selectie maken' };

    const a = state.aankoop;
    const soort = (CS.tendersoorten || []).find((x) => x.id === a.tender);
    const context = String(a.richtlijnen).trim().slice(0, MAX_CONTEXT);
    // Heeft de demo het kopje al, dan is zijn eigen opbouw van het verzoek leidend.
    const body = CS.tenderspecifiek?.invoer(state).body ?? {
      context,
      tendersoort: a.tender,
      tendersoortLabel: soort && a.tender !== 'anders' ? soort.label : (a.tenderAnders || a.naam || ''),
      organisatie: a.organisatie ? CS.eisenRapport.opdrachtgever(state) : '',
      niveau: { eis: s.niveau.eis, streef: s.niveau.streef },
      gekozen: s.eisen.map((e) => e.id),
      max: MAX_EISEN,
    };
    let overslaan = null;
    if (!context) overslaan = 'geen richtlijnen in casussen.js';
    else if (context.length < MIN_CONTEXT) overslaan = `richtlijnen korter dan ${MIN_CONTEXT} tekens`;
    // Via JSON: gewone objecten van deze realm in plaats van die van de vm.
    return { id: casus.id, body: JSON.parse(JSON.stringify(body)), overslaan };
  });
}

// ---------------------------------------------------------------------------------------------
// Opnamebestand: één regel per casus, in dezelfde vorm als scripts/tenderspecifiek-proef.mjs.

const KOP = "(function(r){var CS=r.CS=r.CS||{};CS.tsOpnames=CS.tsOpnames||{};})(typeof window!=='undefined'?window:globalThis);";
const beginVan = (id) => `(function(r){var CS=r.CS=r.CS||{};CS.tsOpnames=CS.tsOpnames||{};CS.tsOpnames[${JSON.stringify(id)}]=`;

export const opnameRegel = (id, opname) => `${beginVan(id)}${JSON.stringify(opname)};})(typeof window!=='undefined'?window:globalThis);`;

/** Vervangt de regel van dit voorbeeld op zijn plaats, of voegt hem onderaan toe. Alle andere regels blijven staan. */
export function voegOpnameToe(inhoud, id, opname) {
  const regels = String(inhoud || `${KOP}\n`).replace(/\n$/, '').split('\n');
  const plek = regels.findIndex((r) => r.startsWith(beginVan(id)));
  const over = regels.filter((r) => !r.startsWith(beginVan(id)));
  over.splice(plek < 0 ? over.length : plek, 0, opnameRegel(id, opname));
  return `${over.join('\n')}\n`;
}

function schrijfOpname(uit, id, opname) {
  const oud = fs.existsSync(uit) ? fs.readFileSync(uit, 'utf8') : '';
  fs.mkdirSync(path.dirname(uit), { recursive: true });
  // Eerst naast het doel schrijven: een afgebroken run laat geen half bestand achter.
  fs.writeFileSync(`${uit}.tmp`, voegOpnameToe(oud, id, opname));
  fs.renameSync(`${uit}.tmp`, uit);
}

// ---------------------------------------------------------------------------------------------
// Opnemen

async function vraag(api, body, timeoutMs) {
  let res;
  let data;
  try {
    res = await fetch(`${api.replace(/\/+$/, '')}/api/tenderspecifiek`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
    });
    data = await res.text();
  } catch (e) {
    if (e.name === 'TimeoutError') throw new Error(`geen antwoord binnen ${timeoutMs / 1000} seconden`);
    throw new Error(`geen verbinding met ${api} (${e.cause?.code || e.cause?.message || e.message})`);
  }
  if (!res.ok) throw new Error(`status ${res.status}: ${data.slice(0, 300)}`);
  let uitkomst;
  try { uitkomst = JSON.parse(data); } catch { throw new Error('het antwoord is geen JSON'); }
  if (!Array.isArray(uitkomst?.eisen)) throw new Error('onverwacht antwoord: "eisen" ontbreekt');
  return uitkomst;
}

/** Verzoeken na elkaar. Alleen een geslaagd verzoek schrijft of vervangt een regel. */
export async function neemOp(invoeren, { api = STANDAARD_API, uit = STANDAARD_UIT, timeoutMs = TIMEOUT_MS, meld = console.log } = {}) {
  const resultaat = { opgenomen: [], mock: [], overgeslagen: [], mislukt: [] };
  for (const { id, body, overslaan } of invoeren) {
    if (overslaan) {
      resultaat.overgeslagen.push(id);
      meld(`${id}: OVERGESLAGEN, ${overslaan}.`);
      continue;
    }
    meld(`${id}: verzoek loopt…`);
    try {
      const uitkomst = await vraag(api, body, timeoutMs);
      const mock = uitkomst.mock === true;
      schrijfOpname(uit, id, { opgenomen: new Date().toISOString(), ...(mock && { mock: true }), invoer: body, uitkomst });
      resultaat.opgenomen.push(id);
      if (mock) resultaat.mock.push(id);
      meld(`${id}: opgenomen, ${uitkomst.eisen.length} eisen${mock ? ' — LET OP: MOCK-uitkomst, geen live run' : ''}.`);
      if (!uitkomst.eisen.length) meld(`${id}: let op, de opname heeft geen enkele eis.`);
    } catch (e) {
      resultaat.mislukt.push(id);
      meld(`${id}: MISLUKT, ${e.message}. Een bestaande opname blijft staan.`);
    }
  }
  return resultaat;
}

/** De droge uitvoer: per voorbeeld een samenvatting en de body (de gekozen ids als aantal en eerste drie). */
export function droogTekst({ id, body, overslaan }) {
  if (!body) return `${id}: OVERGESLAGEN, ${overslaan}.`;
  const kop = `${id}: SEAL ${body.niveau.eis} (streef ${body.niveau.streef}) · ${body.gekozen.length} gekozen ids${overslaan ? ` · OVERGESLAGEN bij opnemen: ${overslaan}` : ''}`;
  const ids = `${body.gekozen.slice(0, 3).join(', ')}, … (${body.gekozen.length})`;
  return `${kop}\n  ${JSON.stringify({ ...body, gekozen: [ids] })}`;
}

async function main() {
  const { values } = parseArgs({
    options: {
      api: { type: 'string', default: STANDAARD_API },
      alleen: { type: 'string' },
      droog: { type: 'boolean', default: false },
      uit: { type: 'string' },
    },
  });
  const alleen = values.alleen === undefined ? null : values.alleen.split(',').map((x) => x.trim()).filter(Boolean);
  const invoeren = berekenInvoer({ alleen });
  if (values.droog) {
    for (const i of invoeren) console.log(droogTekst(i));
    return;
  }
  const uit = values.uit ? path.resolve(values.uit) : STANDAARD_UIT;
  const r = await neemOp(invoeren, { api: values.api, uit });
  console.log(`Klaar: ${r.opgenomen.length} opgenomen, ${r.mislukt.length} mislukt, ${r.overgeslagen.length} overgeslagen. Bestand: ${uit}`);
  if (r.mock.length) console.log(`LET OP: mock-opnames (geen live run): ${r.mock.join(', ')}.`);
  if (r.opgenomen.length) console.log('Bouw de demo opnieuw: python3 sites/demo/bouw.py');
  if (r.mislukt.length || !r.opgenomen.length) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href) {
  main().catch((e) => { console.error(e.message); process.exitCode = 1; });
}
