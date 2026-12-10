#!/usr/bin/env node
// Doorloopt de standaardtaak van het Inkoopgesprek in Chrome headless (Chrome DevTools Protocol, geen
// afhankelijkheden) en vergelijkt het eindresultaat met wat de kern in Node voor dezelfde invoer geeft.
//
//   node schermen/gesprek/doorloop.mjs                 test en meet
//   node schermen/gesprek/doorloop.mjs --fotos         schrijft ook schermfotos/
//   CHROME=/pad/naar/chrome node …                     andere Chrome
//
// Vier rondes: 1280×800 en 390×844, elk via een lokale server en als los bestand (file://), steeds met een lege
// opslag. Daarna de korte routes, het voorbeeld-Kantoor en de randgevallen. Exitcode 0 alles goed, 1 minstens één FAIL.

import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import { existsSync, readFileSync, createReadStream, statSync } from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as Kern from '../../kern/index.js';

const HIER = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HIER, '..', '..');
const FOTOS = path.join(HIER, 'schermfotos');
const MET_FOTOS = process.argv.includes('--fotos');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const slaap = (ms) => new Promise((r) => setTimeout(r, ms));

// ------------------------------------------------------------------------------------- de casus
const CASUS = {
  wie: 'S. de Vries', organisatie: 'Gemeente Voorbeeld', wat: 'zaaksysteem', soort: 'ict-zaak',
  // Eén keer "weet ik niet" op een vraag die het niveau draagt; later alsnog "nee".
  antwoorden: { 'g-levensgevaar': 'W', 'g-staatsgeheim': 'N', model: '1', omvang: '1', toegang: 'J' },
  eis: { titel: 'Koppeling met het zaakarchief', tekst: 'De leverancier levert een koppeling met het bestaande zaakarchief.' },
  redenToevoegen: 'Het archief is verplicht voor onze zaken.',
  redenWeghalen: 'Dit speelt niet bij deze aankoop.',
  vraag: 'Welk zaakarchief bedoelt u precies?',
  antwoord: 'Het bestaande archief van de afdeling vergunningen.',
};
const N = Kern.naslag();
const WAARDE = { J: 'ja', N: 'nee', W: 'weet-ik-niet' };
const JURIST = (wanneer) => ({ wie: 'mr. T. Proef', rol: 'kantoor', wanneer });

// ------------------------------------------------------------------------------------- uitslag
let fouten = 0;
function toets(goed, wat, extra) {
  if (!goed) fouten++;
  console.log((goed ? 'PASS ' : 'FAIL ') + wat + (!goed && extra !== undefined ? '  → ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 600) : ''));
}

// ------------------------------------------------------------------------------------- server en Chrome
const TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2' };
function startServer() {
  const s = http.createServer((vraag, antwoord) => {
    const pad = path.join(ROOT, decodeURIComponent(new URL(vraag.url, 'http://x').pathname));
    if (!pad.startsWith(ROOT + path.sep) || !existsSync(pad) || !statSync(pad).isFile()) { antwoord.writeHead(404); antwoord.end(); return; }
    antwoord.writeHead(200, { 'content-type': TYPE[path.extname(pad)] || 'application/octet-stream' });
    createReadStream(pad).pipe(antwoord);
  });
  return new Promise((r) => s.listen(0, '127.0.0.1', () => r(s)));
}

async function startChrome(profiel) {
  if (!existsSync(CHROME)) throw new Error('Chrome niet gevonden op ' + CHROME);
  const kind = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profiel}`, '--no-first-run', '--no-default-browser-check',
    '--disable-background-networking', '--disable-component-update', '--disable-sync', '--disable-extensions', '--hide-scrollbars',
    '--password-store=basic', '--use-mock-keychain', 'about:blank'], { stdio: 'ignore', detached: true });
  const bestand = path.join(profiel, 'DevToolsActivePort');
  for (let i = 0; i < 200; i++) {
    if (existsSync(bestand)) {
      const [poort, wsPad] = readFileSync(bestand, 'utf8').split('\n');
      if (poort && wsPad) return { ws: `ws://127.0.0.1:${poort.trim()}${wsPad.trim()}`, kind };
    }
    await slaap(100);
  }
  throw new Error('Chrome gaf geen DevTools-poort.');
}

function verbind(url) {
  return new Promise((klaar, mis) => {
    const ws = new WebSocket(url), wacht = new Map(), luisteraars = new Set();
    let id = 0;
    ws.onerror = () => mis(new Error('geen verbinding met Chrome'));
    ws.onmessage = (ev) => {
      const m = JSON.parse(ev.data);
      if (m.id == null) { luisteraars.forEach((f) => f(m)); return; }
      const w = wacht.get(m.id); wacht.delete(m.id);
      if (!w) return;
      if (m.error) w.mis(new Error(w.method + ': ' + m.error.message)); else w.klaar(m.result);
    };
    ws.onopen = () => klaar({
      stuur(method, params = {}, sessionId) {
        const nr = ++id;
        return new Promise((k, f) => { wacht.set(nr, { klaar: k, mis: f, method }); ws.send(JSON.stringify({ id: nr, method, params, sessionId })); });
      },
      op: (f) => luisteraars.add(f),
      sluit: () => ws.close(),
    });
  });
}

// ------------------------------------------------------------------------------------- één tabblad
const SPECIAAL = { Enter: { code: 'Enter', vk: 13, text: '\r' }, Tab: { code: 'Tab', vk: 9 } };

class Blad {
  constructor(cdp) { this.cdp = cdp; this.meldingen = []; this.extern = []; this.klikken = 0; this.getypt = 0; this.antwoordtoetsen = 0; this.tabs = 0; this.woorden = new Map(); this.smal = []; this.contrast = new Set(); this.toestanden = new Set(); }
  async open({ url, breedte, hoogte, donker, downloads }) {
    this.breedte = breedte;
    const { browserContextId } = await this.cdp.stuur('Target.createBrowserContext', {});
    const { targetId } = await this.cdp.stuur('Target.createTarget', { url: 'about:blank', browserContextId });
    const { sessionId } = await this.cdp.stuur('Target.attachToTarget', { targetId, flatten: true });
    this.context = browserContextId; this.sessie = sessionId;
    this.cdp.op((m) => {
      if (m.sessionId !== sessionId) return;
      const p = m.params;
      if (m.method === 'Runtime.exceptionThrown') this.meldingen.push(p.exceptionDetails.exception?.description || p.exceptionDetails.text);
      if (m.method === 'Runtime.consoleAPICalled' && ['error', 'warning', 'assert'].includes(p.type)) this.meldingen.push(p.args.map((a) => a.value ?? a.description).join(' '));
      if (m.method === 'Log.entryAdded' && p.entry.level === 'error') this.meldingen.push(p.entry.text + ' ' + (p.entry.url || ''));
      if (m.method === 'Network.requestWillBeSent' && /^https?:/.test(p.request.url) && !p.request.url.startsWith('http://127.0.0.1:')) this.extern.push(p.request.url);
    });
    for (const d of ['Page', 'Runtime', 'Log', 'Network', 'DOM']) await this.stuur(d + '.enable');
    await this.stuur('Emulation.setDeviceMetricsOverride', { width: breedte, height: hoogte, deviceScaleFactor: 1, mobile: breedte < 600 });
    await this.stuur('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: donker ? 'dark' : 'light' }, { name: 'prefers-reduced-motion', value: 'reduce' }] });
    await this.cdp.stuur('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: downloads, browserContextId });
    await this.stuur('Page.navigate', { url });
    await this.wacht('!!document.body && document.body.getAttribute("data-scherm") === "start"', 'het startscherm');
    await this.meet();
  }
  stuur(m, p) { return this.cdp.stuur(m, p, this.sessie); }
  async js(expressie) {
    const r = await this.stuur('Runtime.evaluate', { expression: expressie, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  }
  async wacht(voorwaarde, wat) {
    for (let i = 0; i < 100; i++) { if (await this.js(voorwaarde)) return; await slaap(50); }
    const nu = await this.js('location.hash + " | " + document.getElementById("inhoud").innerText.slice(0, 200)');
    throw new Error('Niet bereikt: ' + wat + ' (nu: ' + nu + ')');
  }
  scherm() { return this.js('document.body.getAttribute("data-scherm")'); }
  async rust() { await this.js('new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 30))))'); await this.meet(); }

  async toets(key) {
    const s = SPECIAAL[key] || { code: '', vk: key.toUpperCase().charCodeAt(0), text: key };
    await this.stuur('Input.dispatchKeyEvent', { type: s.text ? 'keyDown' : 'rawKeyDown', key, code: s.code, windowsVirtualKeyCode: s.vk, text: s.text, unmodifiedText: s.text });
    await this.stuur('Input.dispatchKeyEvent', { type: 'keyUp', key, code: s.code, windowsVirtualKeyCode: s.vk });
    if (key === 'Tab') this.tabs++; else this.antwoordtoetsen++;
    await this.rust();
  }
  async typ(tekst) {
    for (const teken of tekst) {
      await this.stuur('Input.dispatchKeyEvent', { type: 'keyDown', key: teken, text: teken, unmodifiedText: teken });
      await this.stuur('Input.dispatchKeyEvent', { type: 'keyUp', key: teken });
      this.getypt++;
    }
    await this.rust();
  }
  // Met Tab naar een element lopen: bewijst dat het met het toetsenbord bereikbaar is en dat de focus zichtbaar is.
  async tabNaar(selector) {
    for (let i = 0; i < 400; i++) {
      await this.stuur('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
      await this.stuur('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
      this.tabs++;
      if (await this.js(`!!document.activeElement && document.activeElement.matches(${JSON.stringify(selector)})`)) {
        const ring = await this.js('getComputedStyle(document.activeElement).outlineStyle');
        if (ring === 'none') this.meldingen.push('Geen zichtbare focus op ' + selector);
        return;
      }
    }
    throw new Error('Met Tab niet bereikbaar: ' + selector);
  }
  async klik(selector) {
    const punt = await this.js(`(() => { const el = document.querySelector(${JSON.stringify(selector)}); if (!el) return null;
      el.scrollIntoView({ block: 'center' }); const r = el.getBoundingClientRect(); const x = r.left + Math.min(r.width / 2, 60), y = r.top + r.height / 2;
      const boven = document.elementFromPoint(x, y); return { x, y, raak: !!boven && (el === boven || el.contains(boven)) }; })()`);
    if (!punt) throw new Error('Niet gevonden: ' + selector);
    if (!punt.raak) throw new Error('Niet aan te tikken (iets ligt ervoor): ' + selector);
    for (const type of ['mousePressed', 'mouseReleased']) await this.stuur('Input.dispatchMouseEvent', { type, x: punt.x, y: punt.y, button: 'left', clickCount: 1 });
    this.klikken++;
    await this.rust();
  }

  // Na elke handeling: woorden tellen, op zijwaarts schuiven en op contrast letten.
  async meet() {
    const m = await this.js(`(() => {
      const telt = (t) => (t.trim().match(/\\S*[\\p{L}\\p{N}]\\S*/gu) || []).length;
      const tekst = ['uitkomst', 'inhoud', 'voet'].map((id) => { const e = document.getElementById(id); return e && !e.hidden ? e.innerText : ''; }).join(' ');
      const lijst = Array.from(document.querySelectorAll('#inhoud .eis > summary')).map((e) => e.innerText).join(' ');
      const kleur = (c) => { const m = c.match(/[\\d.]+/g); return m ? m.map(Number) : [0, 0, 0, 0]; };
      const licht = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b); };
      const laag = [];
      for (const e of document.body.querySelectorAll('*')) {
        if (!Array.from(e.childNodes).some((n) => n.nodeType === 3 && n.textContent.trim()) || !e.checkVisibility() || e.closest('.overslaan')) continue;
        let a = e, bg = null;
        while (a && !bg) { const c = kleur(getComputedStyle(a).backgroundColor); if (c.length === 3 || c[3] > 0) bg = c; a = a.parentElement; }
        const v = kleur(getComputedStyle(e).color);
        const [x, y] = [licht(v), licht(bg || [255, 255, 255])].sort((p, q) => q - p);
        const c = (x + .05) / (y + .05);
        if (c < 4.5) laag.push(e.tagName + '.' + e.className + ' ' + c.toFixed(2) + ' "' + e.textContent.slice(0, 30) + '"');
      }
      const stap = document.querySelector('#inhoud h1');
      return { sleutel: document.body.getAttribute('data-scherm') + '|' + (stap ? stap.innerText : ''), woorden: telt(tekst), lijst: telt(lijst),
        teBreed: Math.max(document.documentElement.scrollWidth, window.innerWidth) - ${this.breedte}, laag };
    })()`);
    this.toestanden.add(m.sleutel);
    const oud = this.woorden.get(m.sleutel);
    if (!oud || m.woorden > oud.woorden) this.woorden.set(m.sleutel, { woorden: m.woorden, lijst: m.lijst });
    if (m.teBreed > 0) this.smal.push(m.sleutel + ' (+' + m.teBreed + 'px)');
    m.laag.forEach((x) => this.contrast.add(x));
  }
  async foto(naam) {
    if (!MET_FOTOS) return;
    const { data } = await this.stuur('Page.captureScreenshot', { format: 'png' });
    await fs.writeFile(path.join(FOTOS, naam + '.png'), Buffer.from(data, 'base64'));
  }
  maat() {
    let woorden = 0, lijst = 0;
    for (const w of this.woorden.values()) { woorden += w.woorden; lijst = Math.max(lijst, w.lijst); }
    const vragen = [...this.woorden].filter(([k]) => k.startsWith('vraag=')).map(([, w]) => w.woorden).sort((a, b) => a - b);
    return { toestanden: this.toestanden.size, klikken: this.klikken, getypt: this.getypt, antwoordtoetsen: this.antwoordtoetsen, tabs: this.tabs,
      woorden, eisentitels: lijst, perVraag: vragen[Math.floor(vragen.length / 2)] };
  }
}

// ------------------------------------------------------------------------------------- hulp bij een tabblad
const opslag = (blad) => blad.js("Opslag.stand()");
async function dossierUitOpslag(blad) { const s = await opslag(blad); return Kern.laad(s.dossiers[s.huidig].tekst); }
const tekstVan = (blad, sel = '#inhoud') => blad.js(`(document.querySelector(${JSON.stringify(sel)}) || {}).innerText || ''`);
const bestaat = (blad, sel) => blad.js(`!!document.querySelector(${JSON.stringify(sel)})`);
const tot = (blad, hash) => blad.wacht(`document.body.getAttribute("data-scherm") === ${JSON.stringify(hash)}`, hash);
const titelIs = (blad, patroon) => blad.wacht(`${patroon}.test((document.querySelector("#inhoud h1") || {}).innerText || "")`, 'titel ' + patroon);

function bediening(blad, tik) {
  return {
    verder: async () => { if (tik) await blad.klik('#voet [data-verder]'); else await blad.toets('Enter'); },
    druk: async (sel) => { if (tik) await blad.klik(sel); else { await blad.tabNaar(sel); await blad.toets('Enter'); } },
    kies: async (toets) => { if (tik) await blad.klik(`#inhoud .keuze[data-toets="${toets}"]`); else await blad.toets(toets); },
    veld: async (sel) => { if (tik) await blad.klik(sel); else await blad.tabNaar(sel); },
  };
}

async function download(blad, map, knop) {
  const voor = new Set(await fs.readdir(map));
  await knop();
  for (let i = 0; i < 200; i++) {
    const nieuw = (await fs.readdir(map)).find((n) => !voor.has(n) && n.endsWith('.docx'));
    if (nieuw) { const inhoud = await fs.readFile(path.join(map, nieuw)); await fs.rm(path.join(map, nieuw)); return { naam: nieuw, inhoud }; }
    await slaap(50);
  }
  return null;
}
async function toetsWord(blad, map, knop, wat) {
  const f = await download(blad, map, knop);
  const kern = Kern.exporteer(Kern.maakDocument(await dossierUitOpslag(blad)), 'docx');
  toets(!!f && f.naam === kern.naam && Buffer.from(kern.inhoud).equals(f.inhoud), wat + ': het Word-bestand is byte voor byte wat de kern voor dit dossier maakt', f ? { naam: f.naam, bytes: f.inhoud.length, kern: kern.inhoud.length } : 'geen download');
}

// Een tweede tabblad in dezelfde browser, dat als jurist het gedeelde Kantoor bijwerkt.
async function tweedeTabblad(cdp, blad, url) {
  const { targetId } = await cdp.stuur('Target.createTarget', { url, browserContextId: blad.context });
  const { sessionId } = await cdp.stuur('Target.attachToTarget', { targetId, flatten: true });
  const js = async (expressie) => {
    const r = await cdp.stuur('Runtime.evaluate', { expression: expressie, returnByValue: true, awaitPromise: true }, sessionId);
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  };
  for (let i = 0; i < 100; i++) { if (await js('!!window.Kern && !!window.Opslag && !!document.body.getAttribute("data-scherm")')) break; await slaap(50); }
  return { js, sluit: () => cdp.stuur('Target.closeTarget', { targetId }) };
}
const besluit = (tab, filter, uitkomst, reden) => tab.js(`(() => {
  let k = Opslag.leesKantoor();
  const zaken = k.zaken.filter((z) => z.status === 'open' && (${filter}));
  zaken.forEach((z) => { k = Kern.besluitKantoor(k, z.id, { uitkomst: ${JSON.stringify(uitkomst)}, reden: ${JSON.stringify(reden)}, door: ${JSON.stringify(JURIST(new Date().toISOString()))} }); });
  Opslag.schrijfKantoor(k);
  return zaken.length;
})()`);

// ------------------------------------------------------------------------------------- dezelfde stappen in de kern
function inKern(gevraagd, weg) {
  const door = { wie: CASUS.wie, rol: 'ambtenaar', wanneer: new Date().toISOString() };
  let d = Kern.beginDossier({ organisatie: CASUS.organisatie }, door, { id: 'doorloop' });
  d = Kern.wijzigInvoer(d, { tendersoort: CASUS.soort, naam: CASUS.wat, omschrijving: CASUS.wat }, door);
  const scope = {};
  if (gevraagd.includes('model')) scope.leveringsmodel = [N.scopes[0].id];
  if (gevraagd.includes('omvang')) scope.applicaties = 1;
  if (gevraagd.includes('toegang')) scope.toegangLeverancier = 'ja';
  d = Kern.wijzigInvoer(d, { gegevens: { levensgevaar: 'nee', staatsgeheim: 'nee', identificatienummer: 'ja' }, scope }, door);
  if (!weg) return d;
  d = Kern.pasWijzigingToe(d, { soort: 'toevoegen', redenSoort: 'tenderspecifiek', reden: CASUS.redenToevoegen, door, eis: { titel: CASUS.eis.titel, tekst: [CASUS.eis.tekst], hoofdstuk: '', bron: '' } });
  d = Kern.pasWijzigingToe(d, { soort: 'weghalen', redenSoort: 'tenderspecifiek', reden: CASUS.redenWeghalen, door, eisId: weg });
  return Kern.stuurNaarKantoor(null, { dossier: d, door }).dossier;
}
const eisIds = (d) => Kern.maakDocument(d).delen.find((x) => x.soort === 'eisen').blokken.filter((b) => b.soort === 'eis').map((b) => b.eis.id);
const blokkades = (d) => d.poort.redenen.filter((r) => r.blokkeert).map((r) => r.tekst);

async function vergelijkContract(blad, kern, wanneer) {
  const s = await blad.js(`(() => { const e = document.querySelector('#inhoud [data-stempel]'); return {
    stempel: e.dataset.stempel, niveau: +e.dataset.niveau, mag: e.dataset.mag === 'true', aanZet: e.dataset.aanzet, tellingen: JSON.parse(e.dataset.tellingen),
    niveaukop: e.querySelector('.contractniveau').innerText, zin: e.querySelector('[data-telling]').innerText,
    ids: Array.from(document.querySelectorAll('#drukwerk [data-eis]')).map((x) => x.dataset.eis),
    redenen: Array.from(document.querySelectorAll('#inhoud h2 + ul.redenen li')).map((x) => x.innerText) }; })()`);
  const t = Kern.maakDocument(kern).tellingen;
  toets(s.niveau === kern.niveau.geldend && s.niveaukop.includes('niveau ' + kern.niveau.geldend), `${wanneer}: niveau ${kern.niveau.geldend}, zoals de kern zegt`, s);
  toets(JSON.stringify(s.tellingen) === JSON.stringify(t) && s.zin === t.zin, `${wanneer}: telling "${t.zin}", letterlijk van de kern`, s.zin);
  toets(s.mag === kern.poort.mag && s.aanZet === kern.poort.aanZet && JSON.stringify(s.redenen) === JSON.stringify(blokkades(kern)), `${wanneer}: poort en redenen gelijk aan de kern`, { scherm: s.redenen, kern: blokkades(kern) });
  toets(JSON.stringify(s.ids) === JSON.stringify(eisIds(kern)), `${wanneer}: het contractsjabloon bevat precies de eisen van de kern`, { scherm: s.ids.length, kern: eisIds(kern).length });
}

// ------------------------------------------------------------------------------------- de standaardtaak
async function standaardtaak(cdp, blad, r, downloads, jurist) {
  const { verder, druk, kies, veld } = bediening(blad, r.tik);
  const foto = (naam, bij) => (r.fotos === bij ? blad.foto(naam) : null);

  toets(await opslag(blad).then((s) => !s || !Object.keys(s.dossiers).length), 'begint met een lege opslag');
  await verder(); await tot(blad, 'vraag=wie');
  await blad.typ(CASUS.wie);
  if (r.tik) await blad.klik('#wie-org'); else await blad.toets('Enter');
  await blad.typ(CASUS.organisatie);
  await verder(); await tot(blad, 'vraag=wat');
  await blad.typ(CASUS.wat);
  if (r.tik) await blad.klik(`#inhoud .keuze[data-keuze="${CASUS.soort}"]`); else await blad.toets('Enter');
  await blad.wacht('!!document.querySelector("#inhoud .gevolg")', 'gevolg na de soort');
  toets(await bestaat(blad, `[data-neem="zaaksysteem"]`), 'bij de gekozen soort wordt het uitgewerkte voorbeeld aangeboden');
  await verder();

  const gevraagd = [];
  for (let i = 0; i < 20; i++) {
    const scherm = await blad.scherm();
    if (!scherm.startsWith('vraag=')) break;
    const id = scherm.slice(6), antwoord = CASUS.antwoorden[id];
    if (!antwoord) throw new Error('Onverwachte vraag: ' + id);
    gevraagd.push(id);
    await kies(antwoord);
    await blad.wacht('!!document.querySelector("#inhoud .gevolg")', 'gevolg bij ' + id);
    toets(await blad.scherm() === scherm, `  ${id}: kiezen schuift niet vanzelf door en toont het gevolg`);
    await verder();
  }
  await tot(blad, 'overzicht');
  toets(gevraagd.filter((q) => q.startsWith('g-')).join() === 'g-levensgevaar,g-staatsgeheim' || gevraagd.filter((q) => q.startsWith('g-')).join() === 'g-staatsgeheim,g-levensgevaar',
    'van de elf soorten gegevens worden alleen de twee gevraagd die de uitkomst kunnen veranderen', gevraagd);
  toets(await bestaat(blad, '[data-overgeslagen="g-identificatienummer"]') && await bestaat(blad, '[data-overgeslagen="g-bijzonder"]'), 'de overgeslagen vragen worden genoemd en aangeboden');
  toets(await blad.js('document.querySelectorAll("[data-antwoorden] li.open").length') === 1, 'overzicht toont de ene "weet ik niet" die nog telt bovenaan');

  // Zodra het niveau vaststaat, blijft alleen het dossier een concept.
  await druk('[data-wijzig="g-levensgevaar"]'); await tot(blad, 'vraag=g-levensgevaar');
  await kies('N'); await verder(); await tot(blad, 'overzicht');
  let d = await dossierUitOpslag(blad);
  toets(d.niveau.voorlopig === false && d.status === 'concept' && (await tekstVan(blad, '#inhoud .slot .groot')) === 'SEAL-niveau 3 concept',
    'het overzicht toont een vast niveau met het label concept', await tekstVan(blad, '#inhoud .slot .groot'));

  // Punt 5: een overgeslagen vraag alsnog beantwoorden; BSN heeft de uitleg van de kern.
  await druk('.overgeslagen summary');
  await druk('[data-overgeslagen="g-bijzonder"] button'); await tot(blad, 'vraag=g-bijzonder');
  toets(/deze had u overgeslagen/.test(await tekstVan(blad, '.teller')), 'een zelf gekozen overgeslagen vraag zegt dat');
  await druk('#voet .knop:not(.hoofd)'); await tot(blad, 'overzicht');
  toets(await bestaat(blad, '[data-overgeslagen="g-bijzonder"]'), '"Terug" zonder antwoord brengt u in het overzicht; de vraag blijft overgeslagen');
  await druk('.overgeslagen summary');
  await druk('[data-overgeslagen="g-identificatienummer"] button'); await tot(blad, 'vraag=g-identificatienummer');
  const bsn = N.begrippen.find((b) => b.id === 'bsn');
  await druk('#inhoud .begrip summary');
  const uitleg = await tekstVan(blad, '#inhoud .begrip[open]');
  toets(uitleg.includes(bsn.uitleg) && uitleg.includes(bsn.bron), 'BSN: uitleg en bron uit de kern, één klik diep', uitleg);
  toets((await tekstVan(blad, '#uitkomst .stand')) === 'SEAL-niveau 3 concept', 'de kop toont het vaste niveau en het label concept');
  await foto('2-vraag-390', '390');
  await kies('J'); await verder(); await tot(blad, 'overzicht');
  await foto('3-overzicht', '1280');
  await verder(); await tot(blad, 'eisen');

  await druk('#inhoud .eis > summary');
  const detail = await tekstVan(blad, '#inhoud .eis[open] .eis-in');
  toets(/Waarom deze eis geldt/.test(detail) && /Bron/.test(detail), 'een eis toont reden en bron');
  await druk('[data-tab="niet"]'); await tot(blad, 'eisen=niet');
  toets(await blad.js('Array.from(document.querySelectorAll("#inhoud .eis[data-status=afgevallen] dd:first-of-type")).filter((e) => e.textContent.trim()).length') > 0, 'afgevallen eisen staan er met reden');
  await druk('[data-tab="wel"]'); await tot(blad, 'eisen');

  // Een eis toevoegen en een gewone eis weghalen.
  await druk('[data-actie="toevoegen"]'); await tot(blad, 'toevoegen');
  await blad.typ(CASUS.eis.titel);
  await veld('#eis-tekst'); await blad.typ(CASUS.eis.tekst);
  if (r.tik) await verder(); else { await blad.tabNaar('#voet [data-verder]'); await blad.toets('Enter'); }
  await kies('1'); await blad.typ(CASUS.redenToevoegen); await verder();
  await titelIs(blad, '/De eis staat erbij/');
  await verder(); await tot(blad, 'eisen');
  const weg = await blad.js(`(() => { const d = Kern.laad(Opslag && Opslag.stand().dossiers[Opslag.huidig()].tekst);
    return Array.from(document.querySelectorAll('#inhoud [data-eisrij]')).map((x) => d.eisen.find((e) => e.id === x.dataset.eisrij)).find((e) => !e.wettelijk && e.regel !== 'R-KERN' && e.herkomst === 'bibliotheek').id; })()`);
  await druk(`[data-eisrij="${weg}"] > summary`);
  await druk(`[data-eisrij="${weg}"] .eis-in .knop`); await tot(blad, 'weghalen=' + weg);
  await kies('1'); await blad.typ(CASUS.redenWeghalen); await verder();
  await titelIs(blad, '/De eis is eruit/');
  await verder(); await tot(blad, 'eisen');

  // Punt 6: het Kantoor vóór het versturen.
  await verder(); await tot(blad, 'kantoor');
  const zaken = () => blad.js('Array.from(document.querySelectorAll("[data-zaak]")).map((e) => e.dataset.zaak + ": " + e.querySelector(".status").innerText)');
  let z = await zaken();
  toets(z.length === 3 && z.every((x) => /Nog niet verstuurd/.test(x)), 'Kantoor toont drie zaken die nog niet zijn verstuurd', z);
  toets(/Het Kantoor heeft deze eisen nog niet beoordeeld/.test(await tekstVan(blad, '[data-wachtstand]')), 'zonder Kantoor: een rustige wachtstand');
  toets(await tekstVan(blad, '.demo .merk') === 'demo' && await bestaat(blad, '.demo .knop.klein[data-actie="voorbeeldkantoor"]') &&
    await tekstVan(blad, '.demo p') === 'Een voorbeeldjurist keurt dan de bibliotheek goed. Geen echt besluit.', 'leeg Kantoor: de rustige demo-actie is gemerkt en toegelicht');
  toets(await blad.js('document.querySelector(\'[data-actie="werkbank"]\').getAttribute("href")') === '../werkbank/index.html', 'er is een link naar de werkbank');

  // Punt 2 en 3: het contractscherm voor het versturen.
  await druk('#inhoud [data-actie="contract"]'); await tot(blad, 'contract');
  const knoppen = () => blad.js(`({ hoofd: document.querySelector('#voet .knop.hoofd').innerText, word: (document.querySelector('[data-actie="download-docx"]') || {}).innerText, lees: document.querySelector('[data-actie="lees"]').innerText })`);
  toets(await tekstVan(blad, '#inhoud h1') === 'Uw contract is nog een concept' && !await bestaat(blad, '[data-afgetekend]'),
    'het conceptcontract heeft de nieuwe kop en geen aftekenregel');
  toets(await tekstVan(blad, '.contractniveau') === 'SEAL-niveau 3 concept', 'het contract toont ook het vaste niveau en het label concept');
  let k = await knoppen();
  toets(k.hoofd === 'Naar het Kantoor' && k.word === 'Download het concept (Word)', 'hoofdknop "Naar het Kantoor", Word als tweede actie en als concept gemerkt', k);
  toets(k.lees === 'Bekijk het contractsjabloon', 'de leesknop heet "Bekijk het contractsjabloon"', k);
  await verder(); await tot(blad, 'kantoor');
  await verder(); await titelIs(blad, '/ligt bij het Kantoor/');
  z = await zaken();
  toets(z.length === 3 && z.filter((x) => /wacht op een besluit/.test(x)).length === 2 && z.filter((x) => /ter kennisname/.test(x)).length === 1, 'na versturen staat de status erbij', z);
  toets((await opslag(blad)).kantoor.zaken.length === 3 && !await bestaat(blad, '[data-actie="voorbeeldkantoor"]'), 'de zaken staan in het gedeelde Kantoor; de demo-actie is weg');

  await verder(); await tot(blad, 'contract');
  d = await dossierUitOpslag(blad);
  const kern = inKern(gevraagd, weg);
  await vergelijkContract(blad, kern, 'concept');
  await foto('5-contract-concept', '1280');
  k = await knoppen();
  toets(k.hoofd === 'Naar het Kantoor', 'zolang het Kantoor niets besliste blijft "Naar het Kantoor" de hoofdknop', k);
  await druk('[data-actie="lees"]');
  toets(await blad.js('document.getElementById("drukwerk").checkVisibility()'), 'het contractsjabloon is op het scherm te lezen');
  await druk('[data-actie="lees"]');
  await toetsWord(blad, downloads, () => druk('[data-actie="download-docx"]'), 'concept');
  const maat = blad.maat();

  // De jurist stuurt de toevoeging terug met een vraag; het scherm hoort dat vanzelf.
  toets(await besluit(jurist, "z.soort === 'eis-toevoegen'", 'terug-met-vraag', CASUS.vraag) === 1, 'een ander tabblad stelt als jurist een vraag');
  await blad.wacht(`/${CASUS.vraag.slice(0, 20)}/.test(document.getElementById('inhoud').innerText)`, 'de vraag komt vanzelf in beeld');
  await verder(); await tot(blad, 'kantoor');
  toets(/Het Kantoor heeft een vraag/.test(await tekstVan(blad, '#inhoud h1')) && (await tekstVan(blad, '.vraagblok')).includes(CASUS.vraag), 'het Kantoorscherm toont de vraag met een antwoordveld');
  const zaakId = await blad.js('document.querySelector(".vraagblok").closest("[data-zaakid]").dataset.zaakid');
  await veld('#antwoord-' + zaakId); await blad.typ('kort');
  await druk('[data-actie="antwoord"]');
  toets(/minstens tien tekens/.test(await tekstVan(blad, '.vraagblok .fout')), 'een te kort antwoord geeft de melding van de kern');
  await blad.js(`(() => { const v = document.getElementById('antwoord-${zaakId}'); v.value = ''; v.dispatchEvent(new Event('input')); v.focus(); })()`);
  await blad.typ(CASUS.antwoord);
  await foto('4-kantoor-vraag', '1280');
  await druk('[data-actie="antwoord"]');
  await blad.wacht('!document.querySelector(".vraagblok")', 'antwoord verstuurd');
  const verstuurd = (await opslag(blad)).kantoor.zaken.find((x) => x.id === zaakId);
  toets(verstuurd.vragen[0].antwoord?.tekst === CASUS.antwoord && !(await dossierUitOpslag(blad)).kantoorvragen?.length && (await tekstVan(blad)).includes('Uw antwoord: ' + CASUS.antwoord),
    'het antwoord staat bij de zaak en de vraag is dicht');

  // De jurist besluit alles.
  toets(await besluit(jurist, 'true', 'goedgekeurd', 'Akkoord voor deze proef.') === 3, 'de jurist keurt de drie zaken goed');
  await blad.wacht('Array.from(document.querySelectorAll("[data-zaak] .status")).every((e) => /Besloten: goedgekeurd/.test(e.innerText))', 'besluiten in beeld');
  toets(true, 'de besluiten uit het andere tabblad komen vanzelf in beeld');
  await verder(); await tot(blad, 'contract');
  d = await dossierUitOpslag(blad);
  toets(d.poort.mag && (await knoppen()).hoofd === 'Maak definitief', 'na akkoord: de poort is open en de hoofdknop is "Maak definitief"', blokkades(d));
  if (!r.tik) { await blad.toets('Enter'); toets((await dossierUitOpslag(blad)).status === 'concept', 'een losse Enter maakt niets definitief'); }
  await druk('[data-actie="definitief"]');
  if (r.tik) await blad.klik('[data-actie="bevestig"]'); else await blad.toets('Enter');
  await titelIs(blad, '/is definitief/');
  d = await dossierUitOpslag(blad);
  toets(d.status === 'definitief' && (await tekstVan(blad, '#uitkomst .stand')) === 'SEAL-niveau 3 definitief' &&
    (await tekstVan(blad, '.contractniveau')) === 'SEAL-niveau 3 definitief', 'de kop en het contract tonen het label definitief bij het niveau');
  const afgetekend = d.logboek.find((r) => r.actie === 'definitief');
  const datum = new Date(afgetekend.wanneer).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' });
  toets(await tekstVan(blad, '[data-afgetekend]') === 'Definitief gemaakt door ' + afgetekend.naam + ' op ' + datum + '.',
    'het definitieve contract toont naam en datum uit het logboek');
  await vergelijkContract(blad, d, 'definitief');
  await foto('6-contract-definitief-390', '390');
  await toetsWord(blad, downloads, () => verder(), 'definitief');

  // Punt 7: dossiers hervatten.
  const eerste = d.id;
  await blad.js('location.hash = "start"'); await tot(blad, 'start');
  await druk('[data-actie="nieuw"]'); await tot(blad, 'vraag=wie');
  toets(await blad.js('document.getElementById("wie-naam").value') === CASUS.wie, 'een nieuw dossier onthoudt uw naam');
  await verder(); await tot(blad, 'vraag=wat');
  await blad.js('location.hash = "start"'); await tot(blad, 'start');
  toets(await blad.js('document.querySelectorAll("[data-dossier]").length') === 2, 'het beginscherm toont beide dossiers');
  await foto('1-start-dossiers', '1280');
  await druk(`[data-hervat="${eerste}"]`); await tot(blad, 'contract');
  toets((await dossierUitOpslag(blad)).id === eerste && /definitief/.test(await tekstVan(blad, '#inhoud h1')), 'een eerder dossier is te hervatten');
  await blad.stuur('Page.reload'); await slaap(300);
  await blad.wacht('!!document.querySelector("#inhoud [data-stempel]")', 'na herladen');
  toets((await dossierUitOpslag(blad)).id === eerste, 'na herladen gaat u verder met hetzelfde dossier');
  return maat;
}

// ------------------------------------------------------------------------------------- korte routes (punt 4)
const stappen = (m) => `${m.klikken} tikken, ${m.getypt} getypte tekens, ${m.toestanden} toestanden`;

async function routeVoorbeeld(blad, downloads) {
  await blad.klik('.voorbeelden summary');
  await blad.klik('[data-voorbeeld="zaaksysteem"]'); await tot(blad, 'overzicht');
  const v = N.voorbeelden.find((x) => x.id === 'zaaksysteem');
  const d = await dossierUitOpslag(blad);
  const kern = Kern.beginDossier(v.invoer, { wie: 'Voorbeeld', rol: 'ambtenaar', wanneer: d.logboek[0].wanneer }, { id: 'v' });
  toets(d.niveau.geldend === kern.niveau.geldend && (await tekstVan(blad, '[data-telling]')) === Kern.maakDocument(kern).tellingen.zin, 'voorbeeld: niveau en telling van de kern', await tekstVan(blad, '[data-telling]'));
  await blad.klik('[data-actie="direct"]'); await tot(blad, 'contract');
  await toetsWord(blad, downloads, () => blad.klik('[data-actie="download-docx"]'), 'via een voorbeeld');
  console.log('MAAT via een voorbeeld, tot en met Word: ' + stappen(blad.maat()));
  toets(blad.klikken <= 4, 'via een voorbeeld hooguit vier tikken tot het Word-bestand', blad.klikken);

  // Het voorbeeld-Kantoor: alleen als het gedeelde Kantoor nog leeg is.
  await blad.klik('#voet [data-verder]'); await tot(blad, 'kantoor');
  await blad.klik('[data-actie="voorbeeldkantoor"]');
  await blad.wacht('!!document.querySelector("[data-voorbeeldkantoor]")', 'voorbeeld-Kantoor');
  toets(!await bestaat(blad, '[data-actie="voorbeeldkantoor"]') && (await opslag(blad)).kantoor.voorbeeld === true && /voorbeeld/.test(await tekstVan(blad)), 'het voorbeeld-Kantoor is gemerkt als voorbeeld en de demo-actie verdwijnt');
  await blad.klik('#voet [data-verder]'); await tot(blad, 'contract');
  const na = await dossierUitOpslag(blad);
  toets(na.poort.mag && (await tekstVan(blad, '#voet .knop.hoofd')) === 'Maak definitief' && /voorbeeld-Kantoor/.test(await tekstVan(blad)), 'met het voorbeeld-Kantoor kan het dossier definitief', blokkades(na));
  await blad.klik('[data-actie="definitief"]'); await blad.klik('[data-actie="bevestig"]');
  toets((await dossierUitOpslag(blad)).status === 'concept' && /Vul uw naam in/.test(await tekstVan(blad, '.bevestig')), 'zonder naam wordt er niets definitief');
  await blad.klik('#tekent'); await blad.typ('C. Teken'); await blad.klik('[data-actie="bevestig"]');
  await titelIs(blad, '/is definitief/');
  toets((await dossierUitOpslag(blad)).logboek.at(-1).naam === 'C. Teken', 'wie definitief maakt staat met naam in het logboek');
}

async function routeKort(blad, downloads) {
  await blad.klik('#voet [data-verder]'); await tot(blad, 'vraag=wie');
  await blad.typ('A. Kort'); await blad.klik('#wie-org'); await blad.typ('Gemeente Kort');
  await blad.klik('#voet [data-verder]'); await tot(blad, 'vraag=wat');
  await blad.typ(CASUS.wat); await blad.klik(`#inhoud .keuze[data-keuze="${CASUS.soort}"]`);
  await blad.klik('#voet [data-verder]');
  let n = 0;
  while ((await blad.scherm()).startsWith('vraag=')) {
    const q = (await blad.scherm()).slice(6);
    await blad.klik(`#inhoud .keuze[data-toets="${{ model: '1', omvang: '1', toegang: 'J' }[q] || 'N'}"]`);
    await blad.klik('#voet [data-verder]'); n++;
    if (n > 15) throw new Error('te veel vragen');
  }
  await tot(blad, 'overzicht');
  await blad.klik('[data-actie="direct"]'); await tot(blad, 'contract');
  await toetsWord(blad, downloads, () => blad.klik('[data-actie="download-docx"]'), 'alleen de vragen die tellen');
  console.log(`MAAT alleen de vragen die tellen (${n} vragen na de soort), tot en met Word: ` + stappen(blad.maat()));
  toets(blad.klikken <= 18, 'korte route: hooguit 18 tikken (was ongeveer 40)', blad.klikken);
}

async function routeOvernemen(blad) {
  await blad.klik('#voet [data-verder]'); await tot(blad, 'vraag=wie');
  await blad.typ('B. Neem'); await blad.klik('#wie-org'); await blad.typ('Gemeente Neemover');
  await blad.klik('#voet [data-verder]'); await tot(blad, 'vraag=wat');
  await blad.typ(CASUS.wat); await blad.klik(`#inhoud .keuze[data-keuze="${CASUS.soort}"]`);
  await blad.klik('.snel summary'); await blad.klik('[data-neem="zaaksysteem"]'); await tot(blad, 'overzicht');
  const d = await dossierUitOpslag(blad), v = N.voorbeelden.find((x) => x.id === 'zaaksysteem');
  toets(d.invoer.organisatie === 'Gemeente Neemover' && d.invoer.gegevens.identificatienummer === v.invoer.gegevens.identificatienummer && /overgenomen uit het voorbeeld/.test(await tekstVan(blad)),
    'voorbeeld overnemen bij de soort: uw organisatie blijft, en het scherm zegt waar de antwoorden vandaan komen', d.invoer);
  // Alle overgeslagen vragen alsnog aanbieden (dit voorbeeld heeft alles ingevuld, dus eerst een leeg dossier).
  await blad.js('location.hash = "start"'); await tot(blad, 'start');
  await blad.klik('[data-actie="nieuw"]'); await tot(blad, 'vraag=wie');
  await blad.klik('#voet [data-verder]'); await tot(blad, 'vraag=wat');
  await blad.typ(CASUS.wat); await blad.klik(`#inhoud .keuze[data-keuze="${CASUS.soort}"]`);
  await blad.klik('#voet [data-verder]');
  while ((await blad.scherm()).startsWith('vraag=')) { await blad.toets((await blad.scherm()) === 'vraag=model' || (await blad.scherm()) === 'vraag=omvang' ? '1' : 'N'); await blad.toets('Enter'); }
  await tot(blad, 'overzicht');
  const over = await blad.js('Array.from(document.querySelectorAll("[data-overgeslagen]")).map((e) => e.dataset.overgeslagen)');
  await blad.klik('.overgeslagen summary'); await blad.klik('[data-actie="alles"]');
  const gezien = [];
  while ((await blad.scherm()).startsWith('vraag=') && gezien.length < 20) {
    gezien.push((await blad.scherm()).slice(6));
    await blad.toets(/model|omvang/.test(gezien.at(-1)) ? '1' : 'N'); await blad.toets('Enter');
  }
  toets(over.length > 5 && over.every((q) => gezien.includes(q)) && !await bestaat(blad, '[data-overgeslagen]'), '"Beantwoord ze allemaal" stelt elke overgeslagen vraag', { over, gezien });
}

// ------------------------------------------------------------------------------------- randgevallen
async function randgevallen(blad) {
  const niveau = () => blad.js('+document.querySelector("[data-niveau]").dataset.niveau');
  const eisen = () => blad.js('+document.querySelector("[data-niveau]").dataset.eisen');
  const afronden = async (van) => {
    await blad.toets('Enter');
    await blad.wacht(`document.body.getAttribute("data-scherm") !== ${JSON.stringify(van)}`, 'weg van ' + van);
    while ((await blad.scherm()).startsWith('vraag=')) {
      const vraag = await blad.scherm();
      toets(/komt erbij/.test(await tekstVan(blad)), 'een vraag die erbij komt, wordt aangekondigd (' + vraag + ')');
      await blad.toets(/toegang/.test(vraag) ? 'J' : /model|omvang/.test(vraag) ? '1' : 'N'); await blad.toets('Enter');
      await blad.wacht(`document.body.getAttribute("data-scherm") !== ${JSON.stringify(vraag)}`, 'weg van ' + vraag);
    }
    await tot(blad, 'overzicht');
  };
  await blad.klik('.voorbeelden summary'); await blad.klik('[data-voorbeeld="zaaksysteem"]'); await tot(blad, 'overzicht');
  await blad.klik('[data-wijzig="g-levensgevaar"]'); await tot(blad, 'vraag=g-levensgevaar');
  await blad.toets('J'); await afronden('vraag=g-levensgevaar');
  const voor = await niveau();
  toets(voor === 4, 'met gegevens die iemand in gevaar brengen geldt niveau 4', voor);
  await blad.klik('[data-wijzig="g-levensgevaar"]'); await tot(blad, 'vraag=g-levensgevaar');
  await blad.toets('N');
  toets(/verlaagt/.test(await tekstVan(blad)) && await niveau() === voor, 'een verlaging vraagt een reden en geldt nog niet');
  await blad.toets('Enter');
  toets(await blad.scherm() === 'vraag=g-levensgevaar', 'zonder reden kunt u niet verder');
  await blad.klik('#reden'); await blad.typ('Afgeschermde adressen komen niet in dit systeem.'); await afronden('vraag=g-levensgevaar');
  toets(await niveau() < voor, 'met reden daalt het niveau');

  await blad.klik('[data-wijzig="wat"]'); await tot(blad, 'vraag=wat');
  await blad.klik('#inhoud .keuze[data-keuze="andere"]');
  await blad.toets('1'); await blad.toets('1');
  toets(await bestaat(blad, '#inhoud .gevolg'), 'kiezen uit de lijst met groepen werkt');
  await blad.klik('#inhoud .keuze[data-keuze="weet-ik-niet"]');
  toets(/Prijs van "weet ik niet"/.test(await tekstVan(blad)), 'onbekende soort toont wat dat kost');
  await afronden('vraag=wat');
  const d = await dossierUitOpslag(blad);
  const strengst = await niveau();
  toets(d.invoer.tendersoort === 'weet-ik-niet' && strengst === Kern.bepaalNiveau(d.invoer).eis && /Voorlopig SEAL-niveau/.test(await tekstVan(blad)) && /uitzoeken/.test(await tekstVan(blad)),
    'onbekende soort: voorlopig, uit te zoeken, en het niveau van de kern', strengst);

  await blad.toets('Enter'); await tot(blad, 'eisen');
  const g = d.eisen.filter((e) => e.status === 'gekozen');
  const kern = { kern: g.find((e) => e.regel === 'R-KERN' && !e.wettelijk).id, wet: g.find((e) => e.wettelijk).id, gewoon: g.find((e) => e.regel === 'R-GEKOZEN' && !e.wettelijk).id };
  toets(!await bestaat(blad, `[data-eisrij="${kern.wet}"] .eis-in .knop`), 'een wettelijke eis heeft geen knop om weg te halen');
  const aantal = await eisen();
  const haalWeg = async (id) => {
    await blad.klik(`[data-eisrij="${id}"] > summary`); await blad.klik(`[data-eisrij="${id}"] .eis-in .knop`); await tot(blad, 'weghalen=' + id);
    await blad.toets('1'); await blad.typ('Proef: hoort niet bij deze aankoop.'); await blad.toets('Enter');
  };
  await haalWeg(kern.kern);
  toets(/nog niet weg/.test(await tekstVan(blad)) && await eisen() === aantal, 'een kern-eis blijft staan tot het Kantoor akkoord geeft');
  await blad.toets('Enter'); await tot(blad, 'eisen');
  await haalWeg(kern.gewoon);
  toets(await eisen() === aantal - 1, 'een gewone eis gaat er meteen uit');
  await blad.toets('Enter'); await tot(blad, 'eisen');
  await blad.klik('[data-tab="niet"]'); await tot(blad, 'eisen=niet');
  await blad.klik(`[data-eisrij="${kern.gewoon}"] > summary`); await blad.klik(`[data-eisrij="${kern.gewoon}"] .eis-in .knop`);
  await blad.typ('Bij nader inzien toch nodig.'); await blad.toets('Enter');
  toets(/Ingetrokken/.test(await tekstVan(blad)) && await eisen() === aantal, 'intrekken zet de eis terug');
  await blad.js('location.hash = "contract"'); await tot(blad, 'contract');
  toets(/Nu bent u aan zet\./.test(await tekstVan(blad, '[data-aan-zet]')), 'het contract zegt wie nu aan zet is');
}

async function zonderOpslag(blad) {
  await blad.stuur('Page.addScriptToEvaluateOnNewDocument', { source: "Storage.prototype.getItem = Storage.prototype.setItem = () => { throw new Error('geblokkeerd'); };" });
  await blad.stuur('Page.reload'); await slaap(400);
  await blad.wacht('document.body && document.body.getAttribute("data-scherm") === "start"', 'start zonder opslag');
  toets(/alleen in dit tabblad/.test(await tekstVan(blad)), 'zonder opslag zegt het scherm dat in één zin');
  await blad.klik('.voorbeelden summary'); await blad.klik('[data-voorbeeld="zaaksysteem"]'); await tot(blad, 'overzicht');
  toets(true, 'zonder opslag werkt het scherm door');
}

// ------------------------------------------------------------------------------------- draaien
async function main() {
  const tmp = await fs.mkdtemp(path.join(os.tmpdir(), 'gesprek-doorloop-'));
  const server = await startServer();
  const chrome = await startChrome(path.join(tmp, 'profiel'));
  const cdp = await verbind(chrome.ws);
  if (MET_FOTOS) { await fs.rm(FOTOS, { recursive: true, force: true }); await fs.mkdir(FOTOS, { recursive: true }); }
  const viaServer = `http://127.0.0.1:${server.address().port}/schermen/gesprek/index.html`;
  const alsBestand = pathToFileURL(path.join(HIER, 'index.html')).href;
  const rondes = [
    { naam: '1280×800, alleen toetsenbord, server', url: viaServer, breedte: 1280, hoogte: 800, tik: false, fotos: '1280' },
    { naam: '390×844, tikken, server', url: viaServer, breedte: 390, hoogte: 844, tik: true, fotos: '390' },
    { naam: '1280×800, toetsenbord, los bestand (file://), donker', url: alsBestand, breedte: 1280, hoogte: 800, tik: false, donker: true },
    { naam: '390×844, tikken, los bestand (file://)', url: alsBestand, breedte: 390, hoogte: 844, tik: true },
  ];
  let nr = 0;
  // Elke proef in een nieuwe browsercontext: een lege opslag.
  async function proef(opties, doe) {
    const downloads = path.join(tmp, 'dl' + nr++);
    await fs.mkdir(downloads);
    const blad = new Blad(cdp);
    console.log('\n== ' + opties.naam);
    try {
      await blad.open({ ...opties, downloads });
      await doe(blad, downloads);
    } catch (e) {
      toets(false, 'de doorloop kwam tot het eind', e.message);
    }
    toets(!blad.meldingen.length, 'geen consolefouten of -waarschuwingen', blad.meldingen);
    toets(!blad.extern.length, 'geen verzoeken naar buiten', blad.extern);
    toets(!blad.smal.length, 'nergens zijwaarts schuiven', [...new Set(blad.smal)]);
    toets(!blad.contrast.size, 'alle zichtbare tekst haalt 4,5:1', [...blad.contrast].slice(0, 6));
    await cdp.stuur('Target.disposeBrowserContext', { browserContextId: blad.context });
  }
  try {
    for (const r of rondes) {
      await proef(r, async (blad, downloads) => {
        const jurist = await tweedeTabblad(cdp, blad, r.url);
        await blad.stuur('Page.bringToFront');
        const maat = await standaardtaak(cdp, blad, r, downloads, jurist);
        await jurist.sluit();
        console.log(`MAAT standaardtaak tot en met Word: ${maat.toestanden} toestanden, ${maat.klikken} klikken, ${maat.getypt} getypte tekens, ${maat.antwoordtoetsen} antwoordtoetsen en Enter, ${maat.tabs} keer Tab; mediaan ${maat.perVraag} woorden per vraagscherm.`);
        const font = await blad.js('document.fonts.ready.then(() => Array.from(document.fonts).filter((f) => f.status === "loaded").map((f) => f.family).join())');
        toets(/Source Sans 3/.test(font), 'Source Sans 3 is geladen', font);
      });
    }
    for (const [breedte, hoogte, url, waar] of [[1280, 800, viaServer, 'server'], [390, 844, alsBestand, 'file://']]) {
      await proef({ naam: `korte route via een voorbeeld, ${breedte}, ${waar}`, url, breedte, hoogte }, routeVoorbeeld);
      await proef({ naam: `korte route met alleen de vragen die tellen, ${breedte}, ${waar}`, url, breedte, hoogte }, routeKort);
    }
    await proef({ naam: 'voorbeeld overnemen en overgeslagen vragen, 390', url: viaServer, breedte: 390, hoogte: 844 }, routeOvernemen);
    await proef({ naam: 'randgevallen, 1280×800', url: viaServer, breedte: 1280, hoogte: 800 }, randgevallen);
    await proef({ naam: 'zonder opslag, 390', url: viaServer, breedte: 390, hoogte: 844 }, zonderOpslag);
    if (MET_FOTOS) {
      console.log('\n== schermfoto\'s');
      for (const n of (await fs.readdir(FOTOS)).sort()) {
        const kb = Math.round(statSync(path.join(FOTOS, n)).size / 1024);
        toets(kb < 400, `${n}: ${kb} KB`);
      }
    }
  } finally {
    cdp.sluit();
    const weg = new Promise((r) => chrome.kind.once('exit', r));
    try { process.kill(-chrome.kind.pid, 'SIGTERM'); } catch { /* al weg */ }
    await Promise.race([weg, slaap(3000)]);
    server.close();
    await fs.rm(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
  console.log(fouten ? `\n${fouten} FAIL` : '\nAlles PASS');
  process.exit(fouten ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(2); });
