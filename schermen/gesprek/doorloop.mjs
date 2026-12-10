#!/usr/bin/env node
// Doorloopt de standaardtaak van het Inkoopgesprek in Chrome headless (Chrome DevTools Protocol, geen
// afhankelijkheden) en vergelijkt het eindresultaat met wat de kern in Node voor dezelfde invoer geeft.
//
//   node schermen/gesprek/doorloop.mjs                 test en meet
//   node schermen/gesprek/doorloop.mjs --fotos         schrijft ook schermfotos/
//   CHROME=/pad/naar/chrome node …                     andere Chrome
//
// Drie rondes: 1280×800 alleen met het toetsenbord (via een lokale server), 390×844 met tikken (server),
// en 1280×800 als los bestand (file://) in donkere weergave. Exitcode 0 alles goed, 1 minstens één FAIL.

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
  antwoorden: { 'g-staatsgeheim': 'N', 'g-levensgevaar': 'N', 'g-bijzonder': 'W', 'g-identificatienummer': 'J', 'g-persoonsgegevens': 'J', 'g-openbaar': 'N',
    // De echte kern kent elf soorten gegevens; deze vijf zitten niet in een zaaksysteem voor vergunningen.
    'g-financieel': 'N', 'g-inloggegevens': 'N', 'g-bestuurlijk_geheim': 'N', 'g-beveiligingsinformatie': 'N', 'g-wettelijk': 'N',
    model: '1', omvang: '1', toegang: 'J' },
  eis: { titel: 'Koppeling met het zaakarchief', tekst: 'De leverancier levert een koppeling met het bestaande zaakarchief.' },
  redenToevoegen: 'Het archief is verplicht voor onze zaken.',
  redenWeghalen: 'Dit speelt niet bij deze aankoop.',
};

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
    await this.wacht('document.body && document.body.getAttribute("data-scherm") === "start"', 'het startscherm');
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
        teBreed: document.documentElement.scrollWidth - window.innerWidth, laag };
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

// ------------------------------------------------------------------------------------- de standaardtaak
// `tik` = true: alles met de vinger (klikken), alleen tekst met het toetsenbord. Anders alles met toetsen.
async function standaardtaak(blad, tik, fotos) {
  const verder = async () => { if (tik) await blad.klik('#voet [data-verder]'); else await blad.toets('Enter'); };
  const druk = async (selector) => { if (tik) await blad.klik(selector); else { await blad.tabNaar(selector); await blad.toets('Enter'); } };
  const kies = async (toets) => { if (tik) await blad.klik(`#inhoud .keuze[data-toets="${toets}"]`); else await blad.toets(toets); };
  const tot = (hash) => blad.wacht(`document.body.getAttribute("data-scherm") === ${JSON.stringify(hash)}`, hash);

  await verder(); await tot('vraag=wie');
  await blad.typ(CASUS.wie);
  if (tik) await blad.klik('#wie-org'); else await blad.toets('Enter');
  await blad.typ(CASUS.organisatie);
  await verder(); await tot('vraag=wat');
  await blad.typ(CASUS.wat);
  if (tik) await blad.klik(`#inhoud .keuze[data-keuze="${CASUS.soort}"]`); else await blad.toets('Enter');
  await blad.wacht('!!document.querySelector("#inhoud .gevolg")', 'gevolg na de soort');
  await verder();

  for (let i = 0; i < 20; i++) {
    const scherm = await blad.scherm();
    if (!scherm.startsWith('vraag=')) break;
    const id = scherm.slice(6);
    const antwoord = CASUS.antwoorden[id];
    if (!antwoord) throw new Error('Onverwachte vraag: ' + id);
    await kies(antwoord);
    await blad.wacht('!!document.querySelector("#inhoud .gevolg")', 'gevolg bij ' + id);
    toets(await blad.scherm() === scherm, `  ${id}: kiezen schuift niet vanzelf door en toont het gevolg`);
    if (fotos && id === 'g-bijzonder') await blad.foto(fotos + '-weet-ik-niet');
    if (fotos && id === 'g-identificatienummer') await blad.foto(fotos + '-vraag');
    if (id === 'g-levensgevaar') toets(await blad.js('!!document.querySelector("[data-aankondiging]")') || await blad.js('!document.querySelector(".teller").innerText.includes("1 van")'), '  het blok wordt aangekondigd bij de eerste vraag');
    await verder();
  }
  await tot('overzicht');
  const open = await blad.js('Array.from(document.querySelectorAll(".antwoorden li.open")).length');
  toets(open === 1, 'overzicht toont de ene "weet ik niet" bovenaan', open);

  // Een antwoord wijzigen vanuit het overzicht.
  await druk('[data-wijzig="g-bijzonder"]'); await tot('vraag=g-bijzonder');
  await kies('N'); await verder(); await tot('overzicht');
  if (fotos) await blad.foto(fotos + '-overzicht');
  await verder(); await tot('eisen');

  // Een eis bekijken (reden en bron), en de afgevallen eisen.
  await druk('#inhoud .eis > summary');
  const detail = await blad.js('document.querySelector("#inhoud .eis[open] .eis-in").innerText');
  toets(/Waarom deze eis geldt/.test(detail) && /Bron/.test(detail), 'een eis toont reden en bron');
  if (fotos) await blad.foto(fotos + '-eisen');
  await druk('[data-tab="niet"]'); await tot('eisen=niet');
  const af = await blad.js('Array.from(document.querySelectorAll("#inhoud .eis[data-status=afgevallen] dd:first-of-type")).filter(e => e.textContent.trim()).length');
  toets(af > 0, 'afgevallen eisen staan er met reden', af);
  await druk('[data-tab="wel"]'); await tot('eisen');

  // Een eis toevoegen.
  await druk('[data-actie="toevoegen"]'); await tot('toevoegen');
  await blad.typ(CASUS.eis.titel);
  if (tik) await blad.klik('#eis-tekst'); else await blad.tabNaar('#eis-tekst');
  await blad.typ(CASUS.eis.tekst);
  if (tik) await verder(); else { await blad.tabNaar('#voet [data-verder]'); await blad.toets('Enter'); }
  await kies('1'); await blad.typ(CASUS.redenToevoegen); await verder();
  await blad.wacht('/De eis staat erbij/.test(document.querySelector("#inhoud h1").innerText)', 'eis toegevoegd');
  await verder(); await tot('eisen');

  // Een eis weghalen: de eerste die niet wettelijk is, geen kern-eis, niet zelf toegevoegd.
  const weg = CASUS.weg;
  await druk(`[data-eisrij="${weg}"] > summary`);
  await druk(`[data-eisrij="${weg}"] .eis-in .knop`); await tot('weghalen=' + weg);
  await kies('1'); await blad.typ(CASUS.redenWeghalen); await verder();
  await blad.wacht('/De eis is eruit/.test(document.querySelector("#inhoud h1").innerText)', 'eis weggehaald');
  await verder(); await tot('eisen');

  // Naar het Kantoor.
  await verder(); await tot('kantoor');
  const voor = await blad.js('Array.from(document.querySelectorAll("[data-zaak]")).map(e => e.dataset.zaak + ":" + e.querySelector(".status").innerText)');
  toets(voor.length === 3 && voor.every((x) => /Nog niet verstuurd/.test(x)) && voor.some((x) => x.startsWith('ter-kennisname:')), 'Kantoor toont drie zaken die nog niet zijn verstuurd: de nieuwe eis, de weggehaalde eis ter kennisname en de beoordeling', voor);
  await verder();
  await blad.wacht('/ligt bij het Kantoor/i.test(document.querySelector("#inhoud h1").innerText)', 'verstuurd');
  const na = await blad.js('Array.from(document.querySelectorAll("[data-zaak] .status")).map(e => e.innerText)');
  toets(na.length === 3 && na.filter((x) => /wacht op een besluit/.test(x)).length === 2 && na.filter((x) => /ter kennisname; de eis is al weg/.test(x)).length === 1, 'na versturen staat de status erbij; de weggehaalde eis ligt er ter kennisname', na);
  if (fotos) await blad.foto(fotos + '-kantoor');
  await verder(); await tot('contract');
  if (fotos) await blad.foto(fotos + '-contract');
}

// ------------------------------------------------------------------------------------- hetzelfde in de kern
function inKern() {
  const door = { wie: CASUS.wie, rol: 'ambtenaar', wanneer: new Date().toISOString() };
  const w = { J: 'ja', N: 'nee', W: 'weet-ik-niet' };
  const gegevens = {};
  for (const [k, v] of Object.entries(CASUS.antwoorden)) if (k.startsWith('g-')) gegevens[k.slice(2)] = w[v];
  gegevens.bijzonder = 'nee';
  let d = Kern.beginDossier({ organisatie: CASUS.organisatie }, door, { id: 'doorloop' });
  d = Kern.wijzigInvoer(d, { tendersoort: CASUS.soort, naam: CASUS.wat, omschrijving: CASUS.wat, gegevens,
    scope: { leveringsmodel: [Kern.naslag().scopes[0].id] } }, door);
  const gekozen = (x) => x.eisen.filter((e) => e.status === 'gekozen');
  d = Kern.pasWijzigingToe(d, { soort: 'toevoegen', redenSoort: 'tenderspecifiek', reden: CASUS.redenToevoegen, door, eis: { titel: CASUS.eis.titel, tekst: [CASUS.eis.tekst], hoofdstuk: '', bron: '' } });
  // De eerste weg te halen eis in de volgorde van het scherm (per hoofdstuk, gewijzigde eerst).
  const lijst = gekozen(d).slice().sort((a, b) => (b.wijzigingId ? 1 : 0) - (a.wijzigingId ? 1 : 0));
  const hoofdstuk = [...new Set(lijst.map((e) => e.hoofdstuk))];
  const opScherm = hoofdstuk.flatMap((h) => lijst.filter((e) => e.hoofdstuk === h));
  CASUS.weg = opScherm.find((e) => !e.wettelijk && e.regel !== 'R-KERN' && e.herkomst === 'bibliotheek').id;
  d = Kern.pasWijzigingToe(d, { soort: 'weghalen', redenSoort: 'tenderspecifiek', reden: CASUS.redenWeghalen, door, eisId: CASUS.weg });
  d = Kern.stuurNaarKantoor(null, { dossier: d, door }).dossier;
  const doc = Kern.maakDocument(d);
  return { invoer: d.invoer, niveau: d.niveau.geldend, tellingen: doc.tellingen, stempel: doc.stempel, mag: d.poort.mag,
    ids: doc.delen.find((x) => x.soort === 'eisen').blokken.filter((b) => b.soort === 'eis').map((b) => b.eis.id) };
}

async function vergelijk(blad, verwacht, downloads, tik) {
  const s = await blad.js(`(() => { const e = document.querySelector('#inhoud [data-stempel]'); return { stempel: e.dataset.stempel, niveau: +e.dataset.niveau, eisen: +e.dataset.eisen,
    ids: Array.from(document.querySelectorAll('#drukwerk [data-eis]')).map(x => x.dataset.eis), tellingen: JSON.parse(e.dataset.tellingen),
    invoer: JSON.parse(JSON.parse(localStorage.getItem('inkoopgesprek-v1')).dossier).invoer,
    redenen: Array.from(document.querySelectorAll('#inhoud ul.redenen li')).length, tekst: document.getElementById('inhoud').innerText }; })()`);
  toets(s.niveau === verwacht.niveau, `niveau op het contract is ${verwacht.niveau}, zoals de kern zegt`, s.niveau);
  const gelijk = (a, b) => JSON.stringify(a, Object.keys(a).sort()) === JSON.stringify(b, Object.keys(b).sort());
  for (const veld of ['organisatie', 'naam', 'omschrijving', 'tendersoort']) toets(s.invoer[veld] === verwacht.invoer[veld], `invoer ${veld} is gelijk aan die in Node`, s.invoer[veld]);
  toets(gelijk(s.invoer.gegevens, verwacht.invoer.gegevens), 'invoer gegevens is gelijk aan die in Node', s.invoer.gegevens);
  toets(gelijk(s.invoer.scope, verwacht.invoer.scope), 'invoer scope (alle vier de velden) is gelijk aan die in Node', s.invoer.scope);
  toets(s.eisen === verwacht.tellingen.gekozen && gelijk(s.tellingen, verwacht.tellingen), `alle tellingen zoals de kern zegt (${verwacht.tellingen.gekozen} eisen)`, s.tellingen);
  toets(JSON.stringify(s.ids) === JSON.stringify(verwacht.ids), 'het contract bevat precies de eisen van de kern, in dezelfde volgorde', { scherm: s.ids.length, kern: verwacht.ids.length });
  toets(s.stempel === verwacht.stempel && !verwacht.mag && /Waarom nog niet definitief/.test(s.tekst) && s.redenen > 0, 'concept, met de redenen waarom het niet definitief mag', s);
  if (tik) await blad.klik('[data-actie="lees"]'); else { await blad.tabNaar('[data-actie="lees"]'); await blad.toets('Enter'); }
  toets(await blad.js('document.getElementById("drukwerk").checkVisibility()'), 'het contract is op het scherm te lezen');
  await blad.stuur('Emulation.setEmulatedMedia', { media: 'print' });
  const papier = await blad.js(`({ druk: document.getElementById('drukwerk').checkVisibility(), rest: ['inhoud', 'voet', 'uitkomst'].some(id => document.getElementById(id).checkVisibility()),
    aantal: Array.from(document.querySelectorAll('#drukwerk [data-eis]')).filter(x => x.checkVisibility()).length })`);
  toets(papier.druk && !papier.rest && papier.aantal === verwacht.ids.length, 'op papier staat alleen het contract, met alle eisen', papier);
  await blad.stuur('Emulation.setEmulatedMedia', { media: '' });
  if (tik) await blad.klik('[data-actie="download-html"]'); else { await blad.tabNaar('[data-actie="download-html"]'); await blad.toets('Enter'); }
  let bestand = null;
  for (let i = 0; i < 100 && !bestand; i++) { bestand = (await fs.readdir(downloads)).find((n) => n.endsWith('.html')); if (!bestand) await slaap(50); }
  const html = bestand ? await fs.readFile(path.join(downloads, bestand), 'utf8') : '';
  const ids = [...html.matchAll(/<article data-eis="([^"]+)"/g)].map((m) => m[1]);
  toets(JSON.stringify(ids) === JSON.stringify(verwacht.ids), 'de download bevat dezelfde eisen', { bestand, aantal: ids.length });
}

// ------------------------------------------------------------------------------------- randgevallen
// Wat de standaardtaak niet raakt: een verlaging, een kern-eis, wettelijk, intrekken, onbekende soort, herladen.
async function randgevallen(blad) {
  const tot = (hash) => blad.wacht(`document.body.getAttribute("data-scherm") === ${JSON.stringify(hash)}`, hash);
  const tekst = () => blad.js('document.getElementById("inhoud").innerText');
  const niveau = () => blad.js('+document.querySelector("[data-niveau]").dataset.niveau');
  const eisen = () => blad.js('+document.querySelector("[data-niveau]").dataset.eisen');
  // Verder na een wijziging: door een ander antwoord kan een vraag erbij komen; die wordt aangekondigd.
  const afronden = async (van) => {
    await blad.toets('Enter');
    await blad.wacht(`document.body.getAttribute("data-scherm") !== ${JSON.stringify(van)}`, 'weg van ' + van);
    while ((await blad.scherm()).startsWith('vraag=')) {
      const vraag = await blad.scherm();
      toets(/komt erbij/.test(await tekst()), 'een vraag die erbij komt, wordt aangekondigd (' + vraag + ')');
      await blad.toets('1'); await blad.toets('Enter');
      await blad.wacht(`document.body.getAttribute("data-scherm") !== ${JSON.stringify(vraag)}`, 'weg van ' + vraag);
    }
    await tot('overzicht');
  };
  await blad.klik('#inhoud .rij-knoppen .knop'); await tot('overzicht');
  // Een zaaksysteem is in de kern zelf al klasse D3: het BSN weghalen verlaagt niets. Eerst omhoog met
  // gegevens waardoor iemand in gevaar kan komen, daarna weer omlaag: dat vraagt een reden.
  await blad.klik('[data-wijzig="g-levensgevaar"]'); await tot('vraag=g-levensgevaar');
  await blad.toets('J'); await afronden('vraag=g-levensgevaar');
  const voor = await niveau();
  toets(voor === 4, 'met gegevens die iemand in gevaar brengen geldt niveau 4', voor);

  await blad.klik('[data-wijzig="g-levensgevaar"]'); await tot('vraag=g-levensgevaar');
  await blad.toets('N');
  toets(/verlaagt/.test(await tekst()) && await niveau() === voor, 'een verlaging vraagt een reden en geldt nog niet', await tekst());
  await blad.toets('Enter');
  toets(await blad.scherm() === 'vraag=g-levensgevaar', 'zonder reden kunt u niet verder');
  await blad.klik('#reden'); await blad.typ('Afgeschermde adressen komen niet in dit systeem.'); await afronden('vraag=g-levensgevaar');
  toets(await niveau() < voor, 'met reden daalt het niveau', { voor, na: await niveau() });

  await blad.klik('[data-wijzig="wat"]'); await tot('vraag=wat');
  await blad.klik('#inhoud .keuze[data-keuze="andere"]');
  await blad.toets('1'); await blad.toets('1');
  toets(!!await blad.js('document.querySelector("#inhoud .gevolg")'), 'kiezen uit de lijst met groepen werkt');
  await blad.klik('#inhoud .keuze[data-keuze="weet-ik-niet"]');
  toets(/Prijs van "weet ik niet"/.test(await tekst()), 'onbekende soort toont wat dat kost');
  await afronden('vraag=wat');
  const invoer = await blad.js(`JSON.parse(JSON.parse(localStorage.getItem('inkoopgesprek-v1')).dossier).invoer`);
  const strengst = await niveau();
  toets(invoer.tendersoort === 'weet-ik-niet' && strengst === Kern.bepaalNiveau(invoer).eis && /Voorlopig niveau/.test(await tekst()) && /uitzoeken/.test(await tekst()),
    'onbekende soort: voorlopig, uit te zoeken, en het niveau van de kern', { strengst, kern: Kern.bepaalNiveau(invoer).eis });

  await blad.toets('Enter'); await tot('eisen');
  const kern = await blad.js(`(() => { const d = JSON.parse(JSON.parse(localStorage.getItem('inkoopgesprek-v1')).dossier);
    const g = d.eisen.filter(e => e.status === 'gekozen'); return { kern: g.find(e => e.regel === 'R-KERN' && !e.wettelijk).id,
    wet: g.find(e => e.wettelijk).id, gewoon: g.find(e => e.regel === 'R-GEKOZEN' && !e.wettelijk).id }; })()`);
  toets(await blad.js(`!document.querySelector('[data-eisrij="${kern.wet}"] .eis-in .knop')`), 'een wettelijke eis heeft geen knop om weg te halen');
  const aantal = await eisen();
  const haalWeg = async (id) => {
    await blad.klik(`[data-eisrij="${id}"] > summary`); await blad.klik(`[data-eisrij="${id}"] .eis-in .knop`); await tot('weghalen=' + id);
    await blad.toets('1'); await blad.typ('Proef: hoort niet bij deze aankoop.'); await blad.toets('Enter');
  };
  await haalWeg(kern.kern);
  toets(/nog niet weg/.test(await tekst()) && await eisen() === aantal, 'een kern-eis blijft staan tot het Kantoor akkoord geeft');
  await blad.toets('Enter'); await tot('eisen');
  await haalWeg(kern.gewoon);
  toets(await eisen() === aantal - 1, 'een gewone eis gaat er meteen uit');
  await blad.toets('Enter'); await tot('eisen');
  await blad.klik('[data-tab="niet"]'); await tot('eisen=niet');
  await blad.klik(`[data-eisrij="${kern.gewoon}"] > summary`); await blad.klik(`[data-eisrij="${kern.gewoon}"] .eis-in .knop`);
  await blad.typ('Bij nader inzien toch nodig.'); await blad.toets('Enter');
  toets(/Ingetrokken/.test(await tekst()) && await eisen() === aantal, 'intrekken zet de eis terug');

  await blad.stuur('Page.reload'); await slaap(300);
  await blad.wacht('!!document.querySelector("[data-niveau]")', 'na herladen');
  toets(await eisen() === aantal && await niveau() === strengst, 'na herladen is alles er nog');
  await blad.js('location.hash = "contract"'); await tot('contract');
  toets(/Nu u: zoek uit/.test(await tekst()), 'het contract zegt wie nu aan zet is', await tekst());
}

// ------------------------------------------------------------------------------------- draaien
async function main() {
  const tmp = await fs.mkdtemp(path.join(os.tmpdir(), 'gesprek-doorloop-'));
  const verwacht = inKern();
  const server = await startServer();
  const chrome = await startChrome(path.join(tmp, 'profiel'));
  const cdp = await verbind(chrome.ws);
  if (MET_FOTOS) await fs.mkdir(FOTOS, { recursive: true });
  const viaServer = `http://127.0.0.1:${server.address().port}/schermen/gesprek/index.html`;
  const alsBestand = pathToFileURL(path.join(HIER, 'index.html')).href;
  const rondes = [
    { naam: '1280×800, alleen toetsenbord, server', url: viaServer, breedte: 1280, hoogte: 800, tik: false, fotos: '1280' },
    { naam: '390×844, tikken, server', url: viaServer, breedte: 390, hoogte: 844, tik: true, fotos: '390' },
    { naam: '1280×800, los bestand (file://), donker', url: alsBestand, breedte: 1280, hoogte: 800, tik: false, donker: true },
  ];
  try {
    for (const [i, r] of rondes.entries()) {
      console.log('\n== ' + r.naam);
      const downloads = path.join(tmp, 'dl' + i);
      await fs.mkdir(downloads);
      const blad = new Blad(cdp);
      try {
        await blad.open({ ...r, downloads });
        await standaardtaak(blad, r.tik, r.fotos);
        const maat = blad.maat();
        await vergelijk(blad, verwacht, downloads, r.tik);
        console.log(`MAAT tot het contract: ${maat.toestanden} toestanden, ${maat.klikken} klikken, ${maat.getypt} getypte tekens, ${maat.antwoordtoetsen} antwoordtoetsen en Enter, ${maat.tabs} keer Tab; ${maat.woorden} woorden (waarvan ${maat.eisentitels} in de eisenlijst), mediaan ${maat.perVraag} per vraagscherm.`);
      } catch (e) {
        toets(false, 'de doorloop kwam tot het eind', e.message);
      }
      const font = await blad.js('document.fonts.ready.then(() => Array.from(document.fonts).filter(f => f.status === "loaded").map(f => f.family).join())');
      toets(/Source Sans 3/.test(font), 'Source Sans 3 is geladen', font);
      toets(!blad.meldingen.length, 'geen consolefouten of -waarschuwingen', blad.meldingen);
      toets(!blad.extern.length, 'geen verzoeken naar buiten', blad.extern);
      toets(!blad.smal.length, 'nergens zijwaarts schuiven', [...new Set(blad.smal)]);
      toets(!blad.contrast.size, 'alle zichtbare tekst haalt 4,5:1', [...blad.contrast].slice(0, 6));
      await cdp.stuur('Target.disposeBrowserContext', { browserContextId: blad.context });
    }
    console.log('\n== randgevallen, 1280×800');
    const extra = new Blad(cdp);
    try {
      await extra.open({ url: viaServer, breedte: 1280, hoogte: 800, downloads: tmp });
      await randgevallen(extra);
    } catch (e) {
      toets(false, 'de randgevallen kwamen tot het eind', e.message);
    }
    toets(!extra.meldingen.length, 'geen consolefouten of -waarschuwingen', extra.meldingen);
    toets(!extra.contrast.size, 'alle zichtbare tekst haalt 4,5:1', [...extra.contrast].slice(0, 6));
    if (MET_FOTOS) {
      console.log('\n== schermfoto\'s');
      // Alleen deze zes bewaren: de opdracht vraagt er vier tot zes.
      const houden = ['1280-kantoor.png', '1280-weet-ik-niet.png', '1280-overzicht.png', '1280-eisen.png', '1280-contract.png', '390-vraag.png'];
      for (const n of await fs.readdir(FOTOS)) {
        if (!houden.includes(n)) { await fs.rm(path.join(FOTOS, n)); continue; }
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
