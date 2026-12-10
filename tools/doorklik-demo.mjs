#!/usr/bin/env node
// Doorkliktest van de demo-site (sites/demo/dist/index.html) in headless Chrome, via het Chrome DevTools Protocol.
// Voor Node 20+, zonder npm-afhankelijkheden (op Node 20 start het zichzelf opnieuw met --experimental-websocket).
// Dezelfde aanpak als systeem/scripts/doorklik-site.mjs.
//
// Gebruik:
//   node tools/doorklik-demo.mjs                       alle voorbeelden, 1280×900 en 390×844, /api/ geeft 503
//   node tools/doorklik-demo.mjs --api=fixture [pad]   POST /api/tenderspecifiek krijgt het antwoord uit de fixture
//   node tools/doorklik-demo.mjs --pagina <pad>        andere gebouwde pagina (bijvoorbeeld van een andere checkout)
//   node tools/doorklik-demo.mjs --uit <map> --chrome <pad> --zichtbaar
//
// Het script bouwt niets: het test dist/index.html zoals die er staat (eerst: python3 sites/demo/bouw.py).
// Er is nooit live verkeer: window.fetch is gestubd en elk http(s)-verzoek van de browser wordt daarnaast geblokkeerd.
// Exitcode: 0 alles goed, 1 minstens één fout, 2 de test zelf kon niet draaien.

import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// Node 20 heeft WebSocket alleen achter een vlag.
if (typeof WebSocket !== 'function') {
  if (process.execArgv.includes('--experimental-websocket')) { console.error('De doorkliktest kon niet draaien: Node 20.10 of nieuwer is nodig.'); process.exit(2); }
  const r = spawnSync(process.execPath, ['--experimental-websocket', ...process.argv.slice(1)], { stdio: 'inherit' });
  process.exit(r.status ?? 2);
}

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DEMO = path.join(REPO, 'sites', 'demo');
const FIXTURE = path.join(REPO, 'tools', 'fixtures', 'tenderspecifiek-voorbeeld.json');
const BREEDTES = [{ breedte: 1280, hoogte: 900 }, { breedte: 390, hoogte: 844 }];
const TS_KOP = 'Tenderspecifieke eisen';
const PLEKKEN_KOP = 'Open plekken invullen uit bronnen';
const MAX_FOTOHOOGTE = 8000;
const slaap = (ms) => new Promise((r) => setTimeout(r, ms));

function leesOpties(argv) {
  const o = {
    api: 'fout', fixture: FIXTURE, pagina: path.join(DEMO, 'dist', 'index.html'), uit: path.join(REPO, 'tools', 'uitvoer', 'doorklik-demo'),
    chrome: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', zichtbaar: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const volgende = () => { const v = argv[++i]; if (v == null) throw new Error(`Optie ${a} mist een waarde.`); return v; };
    if (a === '--api=fout') o.api = 'fout';
    else if (a === '--api=fixture') {
      o.api = 'fixture';
      if (argv[i + 1] && !argv[i + 1].startsWith('--')) o.fixture = path.resolve(argv[++i]);
    } else if (a === '--pagina') o.pagina = path.resolve(volgende());
    else if (a === '--uit') o.uit = path.resolve(volgende());
    else if (a === '--chrome') o.chrome = volgende();
    else if (a === '--zichtbaar') o.zichtbaar = true;
    else throw new Error(`Onbekende optie: ${a}.`);
  }
  return o;
}

// Verwachte niveaus en aantallen: uit de demotest zelf, niet hier overgeschreven.
function leesVerwachting() {
  const bron = readFileSync(path.join(DEMO, 'tests', 'test_voorbeelden.js'), 'utf8');
  const m = bron.match(/var verwacht\s*=\s*(\{[\s\S]*?\});/);
  if (!m) throw new Error('`var verwacht = {…};` niet gevonden in sites/demo/tests/test_voorbeelden.js.');
  return Function(`'use strict'; return (${m[1]});`)();
}

// De voorbeelden zelf, uit dezelfde bron als de site.
function leesCasussen() {
  createRequire(import.meta.url)(path.join(DEMO, 'js', 'casussen.js'));
  return globalThis.CS.casussen.map((c) => c.id);
}

// Draait vóór de scripts van de pagina: /api/ gaat nooit het net op.
function stub(modus, fixture) {
  const echt = window.fetch;
  window.__doorklikApi = [];
  window.fetch = function (invoer, opties) {
    const url = new URL(typeof invoer === 'string' ? invoer : invoer.url || String(invoer), location.href);
    const methode = ((opties && opties.method) || (invoer && invoer.method) || 'GET').toUpperCase();
    if (!/\/api\//.test(url.pathname)) return echt.apply(this, arguments);
    const goed = modus === 'fixture' && methode === 'POST' && /\/api\/tenderspecifiek\/?$/.test(url.pathname);
    window.__doorklikApi.push({ methode, pad: url.pathname, status: goed ? 200 : 503 });
    const body = goed ? fixture : JSON.stringify({ fout: 'doorkliktest: de dienst staat uit' });
    return Promise.resolve(new Response(body, { status: goed ? 200 : 503, headers: { 'Content-Type': 'application/json' } }));
  };
}

/* ---------------------------------------------------------------- Chrome en CDP */

const OPRUIMEN = [];
async function ruimOp() { for (const f of OPRUIMEN.splice(0).reverse()) { try { await f(); } catch { /* al weg */ } } }

async function startChrome(pad, zichtbaar) {
  if (!existsSync(pad)) throw new Error(`Chrome niet gevonden op ${pad}. Geef het pad mee met --chrome.`);
  const profiel = await fs.mkdtemp(path.join(os.tmpdir(), 'doorklik-demo-'));
  OPRUIMEN.push(() => fs.rm(profiel, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }));
  const args = [
    '--remote-debugging-port=0', `--user-data-dir=${profiel}`, '--no-first-run', '--no-default-browser-check',
    '--disable-background-networking', '--disable-component-update', '--disable-sync', '--disable-extensions',
    '--disable-default-apps', '--mute-audio', '--hide-scrollbars', '--password-store=basic', '--use-mock-keychain',
    '--disable-features=Translate,MediaRouter,OptimizationHints',
  ];
  if (!zichtbaar) args.unshift('--headless=new');
  const kind = spawn(pad, [...args, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'], detached: true });
  let fouttekst = '';
  kind.stderr.on('data', (d) => { fouttekst = (fouttekst + d).slice(-4000); });
  OPRUIMEN.push(async () => {
    if (kind.exitCode != null) return;
    const weg = new Promise((r) => kind.once('exit', r));
    try { process.kill(-kind.pid, 'SIGTERM'); } catch { return; }
    await Promise.race([weg, slaap(3000).then(() => { try { process.kill(-kind.pid, 'SIGKILL'); } catch { /* weg */ } })]);
  });
  const bestand = path.join(profiel, 'DevToolsActivePort');
  for (const tot = Date.now() + 20000; Date.now() < tot; await slaap(100)) {
    if (kind.exitCode != null) throw new Error(`Chrome stopte meteen (code ${kind.exitCode}):\n${fouttekst}`);
    if (existsSync(bestand)) {
      const [poort, wsPad] = readFileSync(bestand, 'utf8').split('\n');
      if (poort && wsPad) return `ws://127.0.0.1:${poort.trim()}${wsPad.trim()}`;
    }
  }
  throw new Error(`Chrome gaf binnen 20 s geen DevTools-poort:\n${fouttekst}`);
}

async function verbind(url) {
  const ws = new WebSocket(url);
  const wacht = new Map(), luisteraars = new Set();
  let nr = 0;
  await new Promise((ok, mis) => { ws.onopen = ok; ws.onerror = () => mis(new Error('Geen verbinding met Chrome.')); });
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id == null) { for (const f of luisteraars) f(m); return; }
    const w = wacht.get(m.id);
    if (!w) return;
    wacht.delete(m.id); clearTimeout(w.klok);
    if (m.error) w.mis(new Error(`${w.methode}: ${m.error.message}`)); else w.ok(m.result || {});
  };
  OPRUIMEN.push(() => ws.close());
  return {
    luisteraars,
    stuur(methode, params = {}, sessionId) {
      const id = ++nr;
      return new Promise((ok, mis) => {
        const klok = setTimeout(() => { wacht.delete(id); mis(new Error(`${methode}: geen antwoord binnen 30 s.`)); }, 30000);
        wacht.set(id, { ok, mis, klok, methode });
        ws.send(JSON.stringify({ id, method: methode, params, sessionId }));
      });
    },
  };
}

/* ---------------------------------------------------------------- één run */

async function draai(cdp, o, fixture, id, maat) {
  const run = { id, ...maat, fouten: [], consolefouten: [], uitzonderingen: [], mislukt: [], niveau: null, aantal: null, api: [], ts: '', plekken: '', foto: '' };
  const mobiel = maat.breedte < 768;
  // Een eigen browsercontext per run: de demo bewaart de stand in sessionStorage en localStorage.
  const { browserContextId } = await cdp.stuur('Target.createBrowserContext');
  const { targetId } = await cdp.stuur('Target.createTarget', { url: 'about:blank', browserContextId });
  const { sessionId } = await cdp.stuur('Target.attachToTarget', { targetId, flatten: true });
  const stuur = (m, p) => cdp.stuur(m, p, sessionId);
  const verzoeken = new Map();
  let geladen = () => {};

  const luister = (m) => {
    if (m.sessionId !== sessionId) return;
    const p = m.params;
    if (m.method === 'Page.loadEventFired') geladen();
    else if (m.method === 'Fetch.requestPaused') {
      // Vangnet naast de stub: niets gaat over http(s) naar buiten.
      if (/^https?:|^wss?:/i.test(p.request.url)) {
        run.mislukt.push(`geblokkeerd: ${p.request.method} ${p.request.url}`);
        stuur('Fetch.failRequest', { requestId: p.requestId, errorReason: 'BlockedByClient' }).catch(() => {});
      } else stuur('Fetch.continueRequest', { requestId: p.requestId }).catch(() => {});
    } else if (m.method === 'Network.requestWillBeSent') verzoeken.set(p.requestId, p.request.url);
    else if (m.method === 'Network.loadingFailed') {
      const url = verzoeken.get(p.requestId) || '';
      if (url && !/^https?:|^data:/i.test(url)) run.mislukt.push(`${p.errorText}: ${url.slice(0, 200)}`);
    } else if (m.method === 'Runtime.exceptionThrown') {
      const d = p.exceptionDetails;
      run.uitzonderingen.push(String((d.exception && d.exception.description) || d.text).slice(0, 400));
    } else if (m.method === 'Runtime.consoleAPICalled' && (p.type === 'error' || p.type === 'assert')) {
      run.consolefouten.push(p.args.map((a) => (a.value !== undefined ? String(a.value) : a.description || a.type)).join(' ').slice(0, 400));
    } else if (m.method === 'Log.entryAdded' && p.entry.level === 'error') {
      // Een geblokkeerd verzoek staat al onder `mislukt`.
      if (!/ERR_BLOCKED_BY_CLIENT/.test(p.entry.text)) run.consolefouten.push(`${p.entry.source}: ${p.entry.text} ${p.entry.url || ''}`.slice(0, 400));
    }
  };
  cdp.luisteraars.add(luister);

  async function evalueer(fn, ...args) {
    const r = await stuur('Runtime.evaluate', { expression: `(${fn})(...${JSON.stringify(args)})`, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(`Testcode in de pagina: ${r.exceptionDetails.exception?.description || r.exceptionDetails.text}`);
    return r.result.value;
  }
  async function wachtTot(fn, args = [], ms = 8000) {
    for (const tot = Date.now() + ms; ; await slaap(100)) {
      const w = await evalueer(fn, ...args);
      if (w || Date.now() > tot) return w;
    }
  }

  try {
    for (const d of ['Page', 'Runtime', 'Log', 'Network']) await stuur(`${d}.enable`);
    await stuur('Fetch.enable', { patterns: [{ urlPattern: '*' }] });
    await stuur('Emulation.setDeviceMetricsOverride', { width: maat.breedte, height: maat.hoogte, deviceScaleFactor: 1, mobile: mobiel });
    await stuur('Page.addScriptToEvaluateOnNewDocument', { source: `(${stub})(${JSON.stringify(o.api)}, ${JSON.stringify(fixture.tekst)});` });
    const klaar = new Promise((r) => { geladen = r; setTimeout(r, 20000); });
    const nav = await stuur('Page.navigate', { url: pathToFileURL(o.pagina).href });
    if (nav.errorText) throw new Error(`Openen mislukte: ${nav.errorText}`);
    await klaar;

    // Startscherm: de knoppen van de voorbeelden.
    const knoppen = await wachtTot(() => {
      const k = Array.from(document.querySelectorAll('button[data-casus]')).map((b) => b.dataset.casus);
      return k.length ? k : null;
    });
    if (!knoppen) throw new Error('Geen voorbeeldknoppen op het startscherm.');
    run.knoppen = knoppen;
    // Het startscherm toont alleen voorbeelden op een soort inkoop met veel TenderNed-data (CS.veelData, keuze op main);
    // de andere zijn via #voorbeeld= bereikbaar. Verwacht dus hetzelfde filter.
    run.knoppenVerwacht = await evalueer(() => (Array.isArray(CS.casussen) ? CS.casussen : [])
      .filter((c) => !CS.veelData || CS.veelData.geldt(c.tender)).length);

    // Echte muisklik op de knop van dit voorbeeld.
    const punt = await evalueer(async (id) => {
      const el = document.querySelector(`button[data-casus="${id}"]`);
      if (!el) return null;
      el.scrollIntoView({ block: 'center' });
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const r = el.getBoundingClientRect();
      const x = r.left + r.width / 2, y = r.top + r.height / 2;
      const vv = window.visualViewport;
      return { x: (x - vv.offsetLeft) * vv.scale, y: (y - vv.offsetTop) * vv.scale, raak: el.contains(document.elementFromPoint(x, y)) };
    }, id);
    if (!punt) {
      // Niet op het startscherm (filter CS.veelData): open het voorbeeld via #voorbeeld=, zoals de README beschrijft.
      run.via = 'adres';
      // De app leest #voorbeeld= alleen bij het laden (js/app.js). Eerst naar een lege pagina, zodat het daarna een
      // volledige laadbeurt is en geen sprong binnen hetzelfde document (navigate + reload gaf soms een race).
      await stuur('Page.navigate', { url: 'about:blank' });
      await wachtTot(() => location.href === 'about:blank', [], 3000);
      await stuur('Page.navigate', { url: pathToFileURL(o.pagina).href + '#voorbeeld=' + encodeURIComponent(id) });
    } else {
      if (!punt.raak) run.fouten.push('de voorbeeldknop is bedekt door een ander element');
      for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) {
        await stuur('Input.dispatchMouseEvent', { type, x: punt.x, y: punt.y, button: type === 'mouseMoved' ? 'none' : 'left', clickCount: 1 });
      }
    }

    const opResultaat = await wachtTot(() => location.hash.includes('stap=resultaat') && !!document.querySelector('#scherm .e-rapport'));
    if (!opResultaat) throw new Error('Het resultaatscherm verscheen niet na de klik.');
    await slaap(400);

    // Wat de ambtenaar ziet: de melding boven het rapport en het grote getal in het rapport.
    const u = await evalueer(() => {
      const scherm = document.querySelector('#scherm').innerText.replace(/\s+/g, ' ');
      const melding = scherm.match(/(\d+) eisen passen bij SEAL-(\d)/);
      const getal = (document.querySelector('#scherm .r-getal')?.textContent || '').match(/SEAL\s*(\d)/);
      const rapport = (document.querySelector('#scherm .r-uitkomst')?.textContent || '').match(/(\d+) eisen in het contract/);
      return { melding: melding && { aantal: +melding[1], niveau: +melding[2] }, niveau: getal && +getal[1], aantal: rapport && +rapport[1] };
    });
    run.niveau = u.melding ? u.melding.niveau : u.niveau;
    run.aantal = u.melding ? u.melding.aantal : u.aantal;
    if (u.niveau !== null && u.niveau !== run.niveau) run.fouten.push(`melding zegt SEAL-${run.niveau}, rapport SEAL-${u.niveau}`);
    if (u.aantal !== null && u.aantal !== run.aantal) run.fouten.push(`melding zegt ${run.aantal} eisen, rapport ${u.aantal}`);

    // Optioneel: het kopje met de tenderspecifieke eisen.
    const heeftKop = (tekst) => Array.from(document.querySelectorAll('#scherm h1,#scherm h2,#scherm h3,#scherm h4,#scherm summary,#scherm button'))
      .some((e) => e.textContent.trim().startsWith(tekst));
    if (!(await wachtTot(heeftKop, [TS_KOP], 1500))) run.ts = 'nog niet aanwezig';
    else if (o.api === 'fixture') {
      const kaarten = await wachtTot((titels) => {
        const kop = Array.from(document.querySelectorAll('#scherm h2,#scherm h3,#scherm h4,#scherm summary,#scherm button')).find((e) => e.textContent.trim().startsWith('Tenderspecifieke eisen'));
        const vak = document.querySelector('#ts-vak') || kop?.closest('section,details,article') || kop?.parentElement;
        if (!vak) return 0;
        return vak.querySelectorAll('.ts-kaart,[data-ts]').length || titels.filter((t) => vak.textContent.includes(t)).length;
      }, [fixture.titels], 6000);
      run.ts = `aanwezig, ${kaarten} eiskaart(en)`;
      if (!kaarten) run.fouten.push(`kopje "${TS_KOP}" staat er, maar er verschijnt geen eiskaart uit de fixture`);
    } else {
      await slaap(800);
      run.ts = 'aanwezig (kaarten alleen gecontroleerd met --api=fixture)';
    }
    run.plekken = (await evalueer(heeftKop, PLEKKEN_KOP)) ? 'aanwezig (niet verder gecontroleerd)' : 'nog niet aanwezig';

    // Horizontaal scrollen: vergelijken met de ingestelde breedte, want mobiel Chrome zoomt uit en dan groeit innerWidth mee.
    const h = await evalueer((breedte) => {
      const sw = document.documentElement.scrollWidth;
      const daders = [];
      if (sw > breedte + 1) {
        for (const el of document.querySelectorAll('body *')) {
          const r = el.getBoundingClientRect();
          if (r.width && r.right > breedte + 1) daders.push(`${el.tagName.toLowerCase()}.${String(el.className).split(' ')[0]} (tot ${Math.round(r.right)} px)`);
          if (daders.length >= 5) break;
        }
      }
      return { sw, daders };
    }, maat.breedte);
    run.scrollbreedte = h.sw;
    if (mobiel && h.sw > maat.breedte + 1) run.fouten.push(`horizontaal scrollen: ${h.sw} px breed bij ${maat.breedte} px; steekt uit: ${h.daders.join(', ')}`);

    await evalueer(() => window.scrollTo(0, 0));
    const { cssContentSize } = await stuur('Page.getLayoutMetrics');
    const { data } = await stuur('Page.captureScreenshot', {
      format: 'png', captureBeyondViewport: true,
      clip: { x: 0, y: 0, width: maat.breedte, height: Math.min(Math.ceil(cssContentSize.height), MAX_FOTOHOOGTE), scale: 1 },
    });
    run.foto = path.join(o.uit, `${id}-${maat.breedte}.png`);
    await fs.writeFile(run.foto, Buffer.from(data, 'base64'));
    run.api = await evalueer(() => window.__doorklikApi);
  } catch (e) {
    run.fouten.push(e.message);
  } finally {
    cdp.luisteraars.delete(luister);
    await cdp.stuur('Target.disposeBrowserContext', { browserContextId }).catch(() => {});
  }
  return run;
}

/* ---------------------------------------------------------------- hoofdprogramma */

async function hoofd() {
  const o = leesOpties(process.argv.slice(2));
  if (!existsSync(o.pagina)) throw new Error(`${o.pagina} bestaat niet. Bouw eerst: python3 sites/demo/bouw.py`);
  const verwacht = leesVerwachting();
  const casussen = leesCasussen();
  const tekst = readFileSync(o.fixture, 'utf8');
  const fixture = { tekst, titels: JSON.parse(tekst).eisen.map((e) => e.titel) };
  await fs.mkdir(o.uit, { recursive: true });
  const cdp = await verbind(await startChrome(o.chrome, o.zichtbaar));

  const runs = [];
  const algemeen = [];
  for (const id of new Set([...casussen, ...Object.keys(verwacht)])) {
    if (!verwacht[id]) algemeen.push(`voorbeeld '${id}' heeft geen verwachting in test_voorbeelden.js`);
    for (const maat of BREEDTES) {
      const run = await draai(cdp, o, fixture, id, maat);
      const [niveau, aantal] = verwacht[id] || [];
      if (verwacht[id] && (run.niveau !== niveau || run.aantal !== aantal)) {
        run.fouten.push(`verwacht SEAL-${niveau} en ${aantal} eisen, getoond SEAL-${run.niveau} en ${run.aantal}`);
      }
      for (const t of run.consolefouten) run.fouten.push(`consolefout: ${t}`);
      for (const t of run.uitzonderingen) run.fouten.push(`uitzondering: ${t}`);
      // Een geblokkeerd verzoek betekent dat de pagina langs de stub naar buiten wilde.
      for (const t of run.mislukt) if (t.startsWith('geblokkeerd:')) run.fouten.push(t);
      if (run.knoppen && typeof run.knoppenVerwacht === 'number' && run.knoppen.length !== run.knoppenVerwacht) {
        run.fouten.push(`${run.knoppen.length} voorbeeldknoppen, ${run.knoppenVerwacht} verwacht`);
      }
      runs.push(run);

      console.log(`${run.fouten.length ? 'FOUT' : 'ok  '}  ${id} ${maat.breedte}×${maat.hoogte}: SEAL-${run.niveau}, ${run.aantal} eisen, ` +
        `${run.consolefouten.length} consolefouten, ${run.uitzonderingen.length} uitzonderingen, ${run.mislukt.length} mislukte verzoeken, ` +
        `paginabreedte ${run.scrollbreedte} px`);
      console.log(`      tenderspecifiek: ${run.ts || '-'} | open plekken: ${run.plekken || '-'} | api (gestubd): ${run.api.map((a) => `${a.methode} ${a.pad} → ${a.status}`).join(', ') || 'geen'}`);
      console.log(`      foto: ${run.foto || '-'}`);
      for (const f of new Set([...run.fouten, ...run.mislukt])) console.log(`      - ${f}`);
    }
  }
  for (const f of algemeen) console.log(`FOUT  ${f}`);
  await fs.writeFile(path.join(o.uit, 'rapport.json'), JSON.stringify({ pagina: o.pagina, api: o.api, algemeen, runs }, null, 2));

  const fout = runs.filter((r) => r.fouten.length).length + algemeen.length;
  console.log(`${casussen.length} voorbeelden op ${BREEDTES.map((b) => b.breedte).join(' en ')} px (api=${o.api}): ` +
    (fout ? `${fout} van ${runs.length} runs met fouten` : `${runs.length} runs geslaagd`));
  return fout ? 1 : 0;
}

for (const sein of ['SIGINT', 'SIGTERM']) process.on(sein, () => { ruimOp().finally(() => process.exit(2)); });
let code = 2;
try { code = await hoofd(); } catch (e) { console.error(`De doorkliktest kon niet draaien: ${e.message}`); }
await ruimOp();
process.exit(code);
