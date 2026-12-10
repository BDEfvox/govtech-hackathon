// Chrome headless aansturen zonder afhankelijkheden (Node 24: globale WebSocket), voor de doorloopscripts van de schermen.
// Zelfde aanpak als systeem/scripts/doorklik-site.mjs: Chrome met een tijdelijk profiel, DevTools Protocol.
// Elke klik is een echte muisklik op het midden van het element, elke toets een echte toetsaanslag;
// de Tab telt ze, zodat de maat van het scherm uit het script komt en niet uit een schatting.

import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import { existsSync, readFileSync, createReadStream, statSync } from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';

export const slaap = (ms) => new Promise((r) => setTimeout(r, ms));
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

/** Start Chrome headless. Geeft de DevTools-verbinding en een functie om alles op te ruimen.
 *  `chrome` is een ander pad naar Chrome; `bestandstoegang: false` laat file://-pagina's even streng als in een gewone browser; `vlaggen` zijn extra opstartvlaggen. */
export async function startChrome({ chrome = CHROME, bestandstoegang = true, vlaggen = [] } = {}) {
  if (!existsSync(chrome)) throw new Error(`Chrome niet gevonden op ${chrome}. Zet de omgevingsvariabele CHROME.`);
  const profiel = await fs.mkdtemp(path.join(os.tmpdir(), 'doorloop-chrome-'));
  const kind = spawn(chrome, [
    '--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profiel}`, '--no-first-run', '--no-default-browser-check',
    '--disable-background-networking', '--disable-component-update', '--disable-sync', '--disable-extensions', '--mute-audio',
    '--hide-scrollbars', '--disable-features=Translate,MediaRouter,OptimizationHints', '--password-store=basic', '--use-mock-keychain',
    ...(bestandstoegang ? ['--allow-file-access-from-files'] : []), ...vlaggen, 'about:blank',
  ], { stdio: ['ignore', 'ignore', 'pipe'], detached: true });
  let fouttekst = '';
  kind.stderr.on('data', (d) => { fouttekst = (fouttekst + d).slice(-2000); });
  let cdp;
  const stop = async () => {
    cdp?.ws.close();
    const weg = kind.exitCode != null ? null : new Promise((r) => kind.once('exit', r));
    try { process.kill(-kind.pid, 'SIGTERM'); } catch { /* al weg */ }
    let klok;
    await Promise.race([weg, new Promise((r) => { klok = setTimeout(r, 3000); })]);
    clearTimeout(klok);
    kind.stderr.destroy();   // een achtergebleven hulpproces van Chrome mag Node niet openhouden
    await fs.rm(profiel, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }).catch(() => {});
  };
  const bestand = path.join(profiel, 'DevToolsActivePort');
  const tot = Date.now() + 20000;
  while (Date.now() < tot) {
    if (kind.exitCode != null) throw new Error(`Chrome stopte meteen (code ${kind.exitCode}):\n${fouttekst}`);
    if (existsSync(bestand)) {
      const [poort, wsPad] = readFileSync(bestand, 'utf8').split('\n');
      if (poort && wsPad) { cdp = new Cdp(`ws://127.0.0.1:${poort.trim()}${wsPad.trim()}`); await cdp.open(); return { cdp, stop }; }
    }
    await slaap(100);
  }
  await stop();
  throw new Error(`Chrome gaf binnen 20 s geen DevTools-poort:\n${fouttekst}`);
}

class Cdp {
  constructor(url) { this.url = url; this.id = 0; this.wacht = new Map(); this.luisteraars = new Set(); }
  open() {
    return new Promise((resolve, reject) => {
      this.ws = new WebSocket(this.url);
      this.ws.onopen = () => resolve();
      this.ws.onerror = () => reject(new Error('Geen verbinding met Chrome.'));
      this.ws.onmessage = (ev) => {
        const m = JSON.parse(typeof ev.data === 'string' ? ev.data : Buffer.from(ev.data).toString('utf8'));
        if (m.id != null) {
          const w = this.wacht.get(m.id); if (!w) return; this.wacht.delete(m.id);
          if (m.error) w.reject(new Error(`${w.method}: ${m.error.message}`)); else w.resolve(m.result || {});
        } else for (const f of this.luisteraars) f(m);
      };
    });
  }
  stuur(method, params = {}, sessionId) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      // Een commando zonder antwoord (bijvoorbeeld in een verborgen tabblad) wordt een fout in plaats van stil hangen.
      const klok = setTimeout(() => { this.wacht.delete(id); reject(new Error(`Chrome antwoordde niet binnen 30 s op ${method} ${JSON.stringify(params).slice(0, 160)}`)); }, 30000);
      this.wacht.set(id, { resolve: (r) => { clearTimeout(klok); resolve(r); }, reject: (e) => { clearTimeout(klok); reject(e); }, method });
      this.ws.send(JSON.stringify(sessionId ? { id, method, params, sessionId } : { id, method, params }));
    });
  }
}

const TOETSEN = {
  Enter: { key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, text: '\r' },
  Tab: { key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 },
  Escape: { key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 },
  ArrowDown: { key: 'ArrowDown', code: 'ArrowDown', windowsVirtualKeyCode: 40 },
  ArrowUp: { key: 'ArrowUp', code: 'ArrowUp', windowsVirtualKeyCode: 38 },
  ArrowRight: { key: 'ArrowRight', code: 'ArrowRight', windowsVirtualKeyCode: 39 },
  ArrowLeft: { key: 'ArrowLeft', code: 'ArrowLeft', windowsVirtualKeyCode: 37 },
  Space: { key: ' ', code: 'Space', windowsVirtualKeyCode: 32, text: ' ' },
};

/** Een eigen browsercontext: een lege opslag, los van andere tabbladen. */
export async function nieuweContext(cdp) { return (await cdp.stuur('Target.createBrowserContext', {})).browserContextId; }
export async function sluitContext(cdp, browserContextId) { await cdp.stuur('Target.disposeBrowserContext', { browserContextId }); }

/** Laat Chrome downloads in `map` zetten (voor de hele browser, of voor één context). */
export async function zetDownloads(cdp, map, browserContextId) {
  await cdp.stuur('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: map, eventsEnabled: true, ...(browserContextId ? { browserContextId } : {}) });
}
/** Voert `doe` uit en wacht op de download die daaruit volgt. Geeft naam en bytes (het bestand gaat weer weg),
 *  of null als er binnen `ms` niets klaar is. */
export async function volgendeDownload(cdp, map, doe, ms = 10000) {
  let naam = '', klaar, klok;
  const uit = new Promise((r) => { klaar = r; });
  const luister = (m) => {
    if (m.method === 'Browser.downloadWillBegin') naam = m.params.suggestedFilename;
    if (m.method === 'Browser.downloadProgress' && m.params.state === 'completed') klaar(naam);
  };
  cdp.luisteraars.add(luister);
  try {
    await doe();
    klok = setTimeout(() => klaar(null), ms);
    if (!(await uit)) return null;
    const bytes = await fs.readFile(path.join(map, naam));
    await fs.rm(path.join(map, naam));
    return { naam, bytes };
  } finally { clearTimeout(klok); cdp.luisteraars.delete(luister); }
}

/** Eén tabblad met tellers voor klikken, toetsaanslagen en leeswerk. Een script met eigen handelingen erft hiervan. */
export class Tab {
  /** `context`: tabblad in die browsercontext. `consoleSoorten`: welke consolemeldingen als fout tellen.
   *  `netwerk`: onthoud alle verzoeken in `verzoeken`. `url`: meteen daarheen (zonder te wachten). */
  static async nieuw(cdp, breedte, hoogte, { context, url = 'about:blank', consoleSoorten = ['error'], netwerk = false, schaal = 1, mobiel = breedte < 600 } = {}) {
    const { targetId } = await cdp.stuur('Target.createTarget', { url, ...(context ? { browserContextId: context } : {}) });
    const { sessionId } = await cdp.stuur('Target.attachToTarget', { targetId, flatten: true });
    const t = new this(cdp, sessionId, targetId);
    t.context = context; t.consoleSoorten = consoleSoorten;
    await t.stuur('Page.enable'); await t.stuur('Runtime.enable'); await t.stuur('Log.enable');
    if (netwerk) await t.stuur('Network.enable');
    await t.stuur('Emulation.setDeviceMetricsOverride', { width: breedte, height: hoogte, deviceScaleFactor: schaal, mobile: mobiel });
    if (breedte < 600) await t.stuur('Emulation.setTouchEmulationEnabled', { enabled: false });
    t.breedte = breedte; t.hoogte = hoogte;
    return t;
  }
  constructor(cdp, sessionId, targetId) {
    this.cdp = cdp; this.sessionId = sessionId; this.targetId = targetId; this.consoleSoorten = ['error'];
    this.klikken = 0; this.toetsen = 0; this.fouten = []; this.verzoeken = []; this.regels = new Set(); this.toestanden = 0;
    cdp.luisteraars.add((m) => {
      if (m.sessionId !== sessionId) return;
      if (m.method === 'Runtime.exceptionThrown') this.fouten.push('uitzondering: ' + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text));
      if (m.method === 'Runtime.consoleAPICalled' && this.consoleSoorten.includes(m.params.type)) this.fouten.push('console.' + m.params.type + ': ' + m.params.args.map((a) => a.value ?? a.description).join(' '));
      if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') this.fouten.push('log: ' + m.params.entry.text + ' ' + (m.params.entry.url || ''));
      if (m.method === 'Network.requestWillBeSent') this.verzoeken.push(m.params.request.url);
    });
  }
  stuur(method, params) { return this.cdp.stuur(method, params, this.sessionId); }
  async sluit() { await this.cdp.stuur('Target.closeTarget', { targetId: this.targetId }).catch(() => {}); }

  async ga(url) {
    await this.stuur('Page.navigate', { url });
    for (let i = 0; i < 100; i++) { if (await this.evalueer(() => document.readyState === 'complete' && !!document.body)) break; await slaap(50); }
    await this.rust();
  }
  /** Opent de pagina met lege opslag, zodat elke doorloop bij nul begint. */
  async gaSchoon(url) { await this.ga(url); await this.evalueer(() => { try { localStorage.clear(); } catch (e) { /* geen opslag */ } }); await this.ga(url); }
  /** Zet "minder beweging" aan, zodat een schermfoto nooit midden in een overgang valt. */
  async minderBeweging(aan = true) { await this.stuur('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: aan ? 'reduce' : 'no-preference' }] }); }
  /** Voert iets uit in de pagina: een expressie als tekst, of een functie (argumenten gaan als JSON mee). */
  async evalueer(fn, ...args) {
    const expressie = typeof fn === 'string' ? fn : `(${fn.toString()})(...${JSON.stringify(args)})`;
    const r = await this.stuur('Runtime.evaluate', { expression: expressie, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error('In de pagina: ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text) + '\n  bij: ' + expressie.slice(0, 200));
    return r.result.value;
  }
  /** Vraagt steeds opnieuw tot de voorwaarde waar is. Geeft false als dat niet binnen `pogingen` keer lukt. */
  async wachtTot(voorwaarde, { pogingen = 100, pauze = 50, slikFouten = false } = {}) {
    for (let i = 0; i < pogingen; i++) {
      const goed = this.evalueer(voorwaarde);
      if (await (slikFouten ? goed.catch(() => false) : goed)) return true;
      await slaap(pauze);
    }
    return false;
  }
  /** Echte muisklik op een punt; `beweeg` zet eerst de muis erheen. */
  async muisklik({ x, y }, { beweeg = false } = {}) {
    if (beweeg) await this.stuur('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
    for (const type of ['mousePressed', 'mouseReleased']) await this.stuur('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 });
  }
  /** Alleen toetsenbord: drukt op Tab tot de voorwaarde waar is (`druk` is de eigen Tab-aanslag van het script).
   *  Geeft false als het element zo niet te bereiken is. */
  async tabTot(voorwaarde, druk, { max = 400, eerstDrukken = false } = {}) {
    for (let i = 0; i < max; i++) {
      if (eerstDrukken) await druk();
      if (await this.evalueer(voorwaarde)) return true;
      if (!eerstDrukken) await druk();
    }
    return false;
  }
  /** Wacht twee frames, zodat de pagina is bijgewerkt. */
  async rust() { await this.evalueer(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true))))); }
  async wachtOp(selector, ms = 5000) {
    const tot = Date.now() + ms;
    while (Date.now() < tot) { if (await this.evalueer((s) => { const e = document.querySelector(s); return !!e && e.getClientRects().length > 0; }, selector)) return; await slaap(50); }
    throw new Error(`Niet in beeld gekomen: ${selector}`);
  }

  /** Echte muisklik op het midden van het eerste zichtbare element dat past. Faalt als iets anders de klik zou vangen. */
  async klik(selector) {
    const p = await this.evalueer(async (s) => {
      const el = Array.from(document.querySelectorAll(s)).find((e) => e.getClientRects().length > 0);
      if (!el) return { fout: 'niet gevonden of niet zichtbaar' };
      if (el.disabled) return { fout: 'staat uit' };
      el.scrollIntoView({ block: 'center', inline: 'nearest' });
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const r = el.getBoundingClientRect();
      const x = r.left + r.width / 2, y = r.top + Math.min(r.height / 2, 24);
      const boven = document.elementFromPoint(x, y);
      if (!boven || !(boven === el || el.contains(boven) || boven.contains(el) && boven.closest('label,button,summary,a') === boven)) return { fout: 'bedekt door ' + (boven ? boven.tagName + '.' + boven.className : 'niets') };
      return { x, y };
    }, selector);
    if (p.fout) throw new Error(`Klik op ${selector}: ${p.fout}`);
    await this.muisklik(p, { beweeg: true });
    this.klikken++;
    await this.rust();
  }
  /** Typt tekst teken voor teken in het element met de focus. */
  async typ(tekst) {
    for (const ch of tekst) {
      await this.stuur('Input.dispatchKeyEvent', { type: 'keyDown', text: ch, unmodifiedText: ch, key: ch });
      await this.stuur('Input.dispatchKeyEvent', { type: 'keyUp', key: ch });
      this.toetsen++;
    }
    await this.rust();
  }
  /** Eén losse toets (Enter, Tab, Escape, pijltjes, Space); `shift` voor Shift+Tab. */
  async toets(naam, { shift = false } = {}) {
    const t = TOETSEN[naam]; if (!t) throw new Error('Onbekende toets ' + naam);
    const mod = shift ? { modifiers: 8 } : {};
    await this.stuur('Input.dispatchKeyEvent', { type: t.text ? 'keyDown' : 'rawKeyDown', ...t, ...mod });
    await this.stuur('Input.dispatchKeyEvent', { type: 'keyUp', ...t, text: undefined, ...mod });
    this.toetsen++;
    await this.rust();
  }

  /** Onthoudt de regels tekst die nu in beeld staan (alles wat de gebruiker onderweg kan lezen, elk één keer geteld).
   *  `zonder` sluit onderdelen uit; `naar` is de verzameling waarin de regels komen (standaard die van de tab). */
  async lees(zonder = '[data-geen-leeswerk], .onzichtbaar', naar = this.regels) {
    const regels = await this.evalueer((zonder) => {
      const weg = Array.from(document.querySelectorAll(zonder)).map((e) => { const d = e.style.display; e.style.display = 'none'; return [e, d]; });
      const t = document.body.innerText;
      weg.forEach(([e, d]) => { e.style.display = d; });
      return t.split('\n').map((r) => r.replace(/\s+/g, ' ').trim()).filter(Boolean);
    }, zonder);
    regels.forEach((r) => naar.add(r));
    if (naar === this.regels) this.toestanden++;
    return regels;
  }
  /** Het aantal woorden in de onthouden regels. */
  woorden(regels = this.regels) { let n = 0; for (const r of regels) n += r.split(' ').filter((w) => /[\p{L}\p{N}]/u.test(w)).length; return n; }

  /** Maakt een schermfoto en geeft de grootte in bytes. Zonder `bestand` wordt er niets weggeschreven. */
  async foto(bestand, { volledig = false, maxHoogte = 2400 } = {}) {
    const params = { format: 'png' };
    if (volledig) {
      const m = await this.stuur('Page.getLayoutMetrics'); const s = m.cssContentSize || m.contentSize;
      params.clip = { x: 0, y: 0, width: Math.ceil(s.width), height: Math.min(Math.ceil(s.height), maxHoogte), scale: 1 };
      params.captureBeyondViewport = true;
    }
    const { data } = await this.stuur('Page.captureScreenshot', params);
    const bytes = Buffer.from(data, 'base64');
    if (bestand) { await fs.mkdir(path.dirname(bestand), { recursive: true }); await fs.writeFile(bestand, bytes); }
    return bytes.length;
  }
  /** Is de pagina breder dan het venster (horizontaal schuiven)? */
  async teBreed() { return this.evalueer(() => document.documentElement.scrollWidth > window.innerWidth + 1); }
}

/** Kleine statische server op een vrije poort, om de pagina ook via http te testen. */
export function startServer(wortel) {
  const soorten = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2', '.png': 'image/png', '.json': 'application/json' };
  const server = http.createServer((req, res) => {
    const pad = path.join(wortel, decodeURIComponent(new URL(req.url, 'http://x').pathname));
    if (!pad.startsWith(wortel) || !existsSync(pad) || statSync(pad).isDirectory()) { res.writeHead(404); res.end('niet gevonden'); return; }
    res.writeHead(200, { 'content-type': soorten[path.extname(pad)] || 'application/octet-stream', 'cache-control': 'no-store' });
    createReadStream(pad).pipe(res);
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve({ basis: `http://127.0.0.1:${server.address().port}`, stop: () => new Promise((r) => { server.closeAllConnections(); server.close(r); }) })));
}
