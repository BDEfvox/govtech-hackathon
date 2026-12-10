#!/usr/bin/env node
// Doorloopt de standaardtaak van de antwoordpagina in headless Chrome (file:// en lokale server, 1280 en 390),
// vergelijkt het eindresultaat met de kern, maakt schermfoto's en telt de maat. Geen afhankelijkheden.
//   node schermen/antwoord/doorloop.mjs [--chrome <pad>]
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HIER = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.join(HIER, '..', '..');
const FOTOS = path.join(HIER, 'schermfotos');
const arg = process.argv.indexOf('--chrome');
const CHROME = arg > 0 ? process.argv[arg + 1] : '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const slaap = (ms) => new Promise((r) => setTimeout(r, ms));
let fouten = 0;
const toets = (goed, tekst) => { console.log((goed ? '  ok    ' : '  FOUT  ') + tekst); if (!goed) fouten++; };

await import(pathToFileURL(path.join(REPO, 'kern', 'dist', 'kern.js')));
const Kern = globalThis.Kern;

// ---------------------------------------------------------------- server en Chrome
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2' };
const server = http.createServer((q, a) => {
  const p = path.join(REPO, decodeURIComponent(new URL(q.url, 'http://x').pathname));
  if (!p.startsWith(REPO) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { a.writeHead(404); a.end(); return; }
  a.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(a);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));

const profiel = fs.mkdtempSync(path.join(os.tmpdir(), 'antwoord-chrome-'));
const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profiel}`, '--no-first-run',
  '--no-default-browser-check', '--disable-background-networking', '--disable-sync', '--disable-extensions', '--hide-scrollbars',
  '--password-store=basic', '--use-mock-keychain', 'about:blank'], { stdio: 'ignore' });
const poortbestand = path.join(profiel, 'DevToolsActivePort');
for (let i = 0; i < 200 && !fs.existsSync(poortbestand); i++) await slaap(100);
const [poort] = fs.readFileSync(poortbestand, 'utf8').split('\n');
const doelen = await (await fetch(`http://127.0.0.1:${poort}/json/list`)).json();
const ws = new WebSocket(doelen.find((d) => d.type === 'page').webSocketDebuggerUrl);
await new Promise((r, f) => { ws.onopen = r; ws.onerror = f; });
let teller = 0;
const wacht = new Map();
let consolefouten = [];
ws.onmessage = (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id != null) { const w = wacht.get(m.id); wacht.delete(m.id); if (m.error) w.f(new Error(m.error.message)); else w.r(m.result); return; }
  if (m.method === 'Runtime.exceptionThrown') consolefouten.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
  if (m.method === 'Runtime.consoleAPICalled' && (m.params.type === 'error' || m.params.type === 'warning')) consolefouten.push(m.params.args.map((a) => a.value || a.description).join(' '));
  if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') consolefouten.push(m.params.entry.text + ' ' + (m.params.entry.url || ''));
};
const cdp = (method, params) => new Promise((r, f) => { const id = ++teller; wacht.set(id, { r, f }); ws.send(JSON.stringify({ id, method, params })); });
for (const d of ['Runtime', 'Log', 'Page']) await cdp(d + '.enable');
async function js(uitdrukking) {
  const u = await cdp('Runtime.evaluate', { expression: uitdrukking, returnByValue: true, awaitPromise: true });
  if (u.exceptionDetails) throw new Error(u.exceptionDetails.exception?.description || u.exceptionDetails.text);
  return u.result.value;
}

// ---------------------------------------------------------------- handelingen (geteld)
let maat;
const nieuweMaat = () => ({ klikken: 0, toetsen: 0, woorden: 0, toestanden: [], gezien: new Set() });
const kies = (f) => `document.querySelector(${JSON.stringify(`[data-f="${f}"]`)})`;
async function klik(f) {
  const p = await js(`(() => { const e = ${kies(f)}; if (!e) return null; e.scrollIntoView({block:'center'});
    const r = e.getClientRects()[0]; const x = r.left + Math.min(r.width / 2, 40), y = r.top + r.height / 2;
    const t = document.elementFromPoint(x, y); return { x, y, raak: !!t && (e === t || e.contains(t) || (e.closest('label') && e.closest('label').contains(t))) }; })()`);
  if (!p) throw new Error('niet gevonden: ' + f);
  if (!p.raak) throw new Error('niet aanklikbaar (iets ligt eroverheen): ' + f);
  for (const type of ['mousePressed', 'mouseReleased']) await cdp('Input.dispatchMouseEvent', { type, x: p.x, y: p.y, button: 'left', clickCount: 1 });
  maat.klikken++;
  await slaap(80);
}
async function typ(tekst) { for (const t of tekst) { await cdp('Input.insertText', { text: t }); maat.toetsen++; } }
async function toets_(key, code, vk, text) {
  await cdp('Input.dispatchKeyEvent', { type: 'keyDown', key, code, windowsVirtualKeyCode: vk, text });
  await cdp('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode: vk });
  maat.toetsen++;
  await slaap(80);
}
const vul = async (veld, tekst) => { await klik(veld); await typ(tekst); };
// Een toestand: alle zichtbare regels die nieuw zijn, tellen als te lezen woorden (ingeklapte uitleg niet).
async function toestand(naam) {
  const tekst = await js(`document.getElementById('app').innerText`);
  for (const regel of tekst.split('\n').map((r) => r.trim()).filter(Boolean)) {
    if (maat.gezien.has(regel)) continue;
    maat.gezien.add(regel);
    maat.woorden += regel.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
  }
  maat.toestanden.push(naam);
  const breed = await js(`document.documentElement.scrollWidth - window.innerWidth`);
  if (breed > 0) toets(false, `${naam}: de pagina schuift ${breed}px zijwaarts`);
}
async function foto(naam, selector) {
  if (selector) await js(`document.querySelector(${JSON.stringify(selector)}).scrollIntoView({block:'start'}); window.scrollBy(0,-16)`);
  else await js('window.scrollTo(0,0)');
  await js('document.activeElement && document.activeElement.blur()');
  await slaap(350);
  const { data } = await cdp('Page.captureScreenshot', { format: 'png' });
  const buf = Buffer.from(data, 'base64');
  fs.writeFileSync(path.join(FOTOS, naam + '.png'), buf);
  toets(buf.length < 400 * 1024, `foto ${naam}.png ${Math.round(buf.length / 1024)} kB`);
}
async function open(url, [breed, hoog]) {
  await cdp('Emulation.setDeviceMetricsOverride', { width: breed, height: hoog, deviceScaleFactor: 1, mobile: breed < 600 });
  await cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'light' }, { name: 'prefers-reduced-motion', value: 'reduce' }] });
  await cdp('Page.navigate', { url });
  await slaap(500);
  await js('localStorage.clear()');
  await cdp('Page.navigate', { url: 'about:blank' });
  await slaap(100);
  consolefouten = [];
  await cdp('Page.navigate', { url });
  for (let i = 0; i < 100; i++) { await slaap(100); if (await js(`!!document.getElementById('vraag')`)) return; }
  throw new Error('de startpagina kwam niet: ' + url + ' ' + consolefouten.join(' | '));
}

// ---------------------------------------------------------------- de standaardtaak
const VRAAG = 'zaaksysteem voor een gemeente';
const ORG = 'Gemeente Voorbeeld';
const REDEN = 'Dit regelen wij al in een ander contract.';
const WEG = 'w:'; // sleutel van het weghaalformulier

async function standaardtaak(fotos, smal) {
  maat = nieuweMaat();
  await toestand('start');
  if (fotos) await foto('1-vraag');
  await typ(VRAAG);                                   // het veld heeft al focus
  await toets_('Enter', 'Enter', 13, '\r');
  await toestand('eerste antwoord');
  toets((await js(`document.getElementById('antwoordkop').textContent`)).startsWith('Voorlopig'), 'het eerste antwoord heet voorlopig');
  if (fotos) await foto('2-voorlopig-antwoord');

  // (1) gegevens, met een keer "weet ik niet"
  await klik('g:persoonsgegevens:ja');
  await klik('g:identificatienummer:ja');
  await klik('g:bijzonder:weet-ik-niet');
  await klik('rest-nee');
  await toestand('gegevens ingevuld');
  await klik('gegevens-ok');
  await toestand('vraag over levering');
  await klik('s:saas');
  await vul('v:aantal', '1');
  await klik('toegang:ja');
  await klik('levering-ok');
  await toestand('vraag over organisatie');
  await vul('v:organisatie', ORG);
  await klik('organisatie-ok');
  await toestand('antwoord compleet');

  // (2) het niveau en waarom
  await klik('bk:D');
  await toestand('bron over de gegevens open');
  if (fotos) await foto('3-antwoord-met-bron');

  // (3) eisen met bron en reden, en wat afviel
  await klik('u:h:Gegevens');
  const slachtoffer = await js(`(() => { const d = window.__antwoord.dossier();
    return d.eisen.filter(e => e.status === 'gekozen' && e.hoofdstuk === 'Gegevens' && !e.wettelijk && e.regel !== 'R-KERN').map(e => e.id)[0]
      || d.eisen.filter(e => e.status === 'gekozen' && e.hoofdstuk === 'Gegevens' && !e.wettelijk).map(e => e.id)[0]; })()`);
  await klik('u:e:' + slachtoffer);
  await toestand('een eis open');
  // (4) weghalen met een reden
  await klik('u:f:' + WEG + slachtoffer);
  await klik('rs:' + WEG + slachtoffer + ':fout-in-systeem');
  await vul('v:r:' + WEG + slachtoffer, REDEN);
  if (fotos) await foto('4-eis-weghalen-met-reden', `[data-eisrij="${slachtoffer}"]`);
  await klik('ok:' + WEG + slachtoffer);
  await toestand('eis weggehaald');
  await klik('u:afgevallen');
  const afgevallen = await js(`window.__antwoord.dossier().eisen.filter(e => e.status === 'afgevallen').map(e => e.id)[0]`);
  await klik('u:e:' + afgevallen);
  await toestand('een afgevallen eis open');
  await klik('u:afgevallen');

  await klik('q:als:identificatienummer');
  await toestand('wat als er geen BSN in zit');
  // "Bijzonder" staat op weet-ik-niet en telt als D3 mee: zonder BSN blijft het dus niveau 3. Zo zegt de kern het ook.
  const als = await js(`(() => { const d = window.__antwoord.dossier();
    const p = Kern.wijzigInvoer(d, { gegevens: { identificatienummer: 'nee' } }, { wie: 'T', rol: 'ambtenaar', wanneer: d.logboek[0].wanneer }, 'Proef van het testscript.');
    return { niveau: p.niveau.geldend, tekst: document.querySelector('[data-draad="als:identificatienummer"]').innerText }; })()`);
  toets(als.niveau === 3 && als.tekst.includes('blijft het niveau 3'), '"wat als geen BSN" zegt wat de kern zegt (blijft 3)');
  // (5) Kantoor
  await klik('q:kantoor');
  await toestand('wat gaat naar het Kantoor');
  await klik('verstuur');
  await toestand('verstuurd naar het Kantoor');
  if (smal) await foto('6-kantoor-telefoon', '[data-draad="kantoor"]');
  // (6) contract
  await klik('q:contract');
  await toestand('contract');
  await klik('bekijk');
  await slaap(300);
  await toestand('sjabloon');
  if (fotos) await foto('5-contract', '[data-draad="contract"]');
  return { weg: slachtoffer };
}

// Dezelfde invoer en wijzigingen rechtstreeks door de kern.
function naspelen(weg) {
  const door = { wie: 'Ambtenaar', rol: 'ambtenaar', wanneer: '2026-12-10T10:00:00.000Z' };
  const v = Kern.stelVoor(VRAAG), naam = VRAAG[0].toUpperCase() + VRAAG.slice(1);
  let d = Kern.beginDossier({ naam, omschrijving: VRAAG, tendersoort: v.tendersoorten[0].id }, door, { id: 'antwoord-1' });
  const gegevens = { openbaar: 'nee', persoonsgegevens: 'ja', identificatienummer: 'ja', bijzonder: 'weet-ik-niet', levensgevaar: 'nee', staatsgeheim: 'nee' };
  d = Kern.wijzigInvoer(d, { gegevens }, door);
  d = Kern.wijzigInvoer(d, { scope: { leveringsmodel: ['saas'], applicaties: 1, toegangLeverancier: 'ja' } }, door);
  d = Kern.wijzigInvoer(d, { organisatie: ORG }, door);
  d = Kern.pasWijzigingToe(d, { soort: 'weghalen', eisId: weg, redenSoort: 'fout-in-systeem', reden: REDEN, door });
  const u = Kern.stuurNaarKantoor(null, { dossier: d, door });
  return { d: u.dossier, kantoor: u.kantoor, doc: Kern.maakDocument(u.dossier) };
}

async function controleer(weg) {
  const k = naspelen(weg);
  const scherm = await js(`(() => { const e = document.querySelector('[data-dossier]'); const f = document.querySelector('[data-sjabloon]');
    const p = new DOMParser().parseFromString(f.srcdoc, 'text/html');
    return { niveau: +e.dataset.niveau, gekozen: +e.dataset.gekozen, afgevallen: +e.dataset.afgevallen, ids: e.dataset.ids,
      sjabloon: [...p.querySelectorAll('[data-eis]')].map(x => x.dataset.eis).join(' '),
      kop: document.getElementById('antwoordkop').textContent, eisenkop: document.getElementById('eisenkop').textContent,
      zaken: window.__antwoord.kantoor().zaken.map(z => z.soort + ':' + z.status).join(' '),
      blokkades: +document.querySelector('[data-contract]').dataset.blokkades,
      definitiefknop: !!document.querySelector('[data-f="definitief"]'), lettertype: document.fonts.check('16px "Source Sans 3"') && [...document.fonts].some(x => x.status === 'loaded') }; })()`);
  const ids = k.doc.delen.find((x) => x.soort === 'eisen').blokken.filter((b) => b.soort === 'eis').map((b) => b.eis.id).join(' ');
  toets(scherm.niveau === k.d.niveau.geldend && scherm.kop.includes('niveau ' + k.d.niveau.geldend), `niveau op het scherm = kern (${k.d.niveau.geldend})`);
  toets(scherm.gekozen === k.doc.tellingen.gekozen && scherm.afgevallen === k.doc.tellingen.afgevallen && scherm.eisenkop.includes(String(k.doc.tellingen.gekozen)),
    `aantallen = kern (${k.doc.tellingen.gekozen} gekozen, ${k.doc.tellingen.afgevallen} afgevallen)`);
  toets(scherm.ids === ids, 'dezelfde eisen in dezelfde volgorde als de kern');
  toets(scherm.sjabloon === ids, 'het sjabloon bevat dezelfde eisen');
  toets(scherm.zaken === k.kantoor.zaken.map((z) => z.soort + ':' + z.status).join(' '), 'zaken bij het Kantoor = kern (' + scherm.zaken + ')');
  const blok = k.d.poort.redenen.filter((r) => r.blokkeert).length;
  toets(scherm.blokkades === blok && !k.d.poort.mag && !scherm.definitiefknop, `nog niet definitief (${blok} redenen), geen knop "definitief"`);
  toets(scherm.lettertype, 'Source Sans 3 is geladen');
}

// Een vraag die de kern niet herkent: dan vraagt de pagina eerst de soort inkoop.
async function onbekendeVraag(url) {
  await open(url, [1280, 800]);
  maat = nieuweMaat();
  await typ('iets nieuws');
  await toets_('Enter', 'Enter', 13, '\r');
  toets(await js(`!!document.querySelector('[data-kaart="soort"]')`), 'onbekende vraag: de pagina vraagt de soort inkoop');
  toets(await js(`!document.querySelector('.bepaalt')`), 'onbekende soort: geen bron wordt als bepalend aangewezen');
  await js(`document.getElementById('soort').value = 'ict-zaak'`);
  await klik('soort-ok');
  const door = { wie: 'T', rol: 'ambtenaar', wanneer: '2026-12-10T10:00:00.000Z' };
  const d = Kern.beginDossier({ tendersoort: 'ict-zaak' }, door);
  toets(await js(`+document.querySelector('[data-dossier]').dataset.niveau`) === d.niveau.geldend && await js(`!!document.querySelector('[data-kaart="gegevens"]')`),
    `na de soort: niveau ${d.niveau.geldend} zoals de kern, en de vraag over gegevens`);
  toets(consolefouten.length === 0, 'geen consolefouten ' + consolefouten.join(' | '));
}

// Buiten de maat: toetsenbord, verlaging met reden, toevoegen, en definitief na een besluit van het Kantoor.
async function randgevallen(url) {
  await open(url, [1280, 800]);
  maat = nieuweMaat();
  await typ(VRAAG);
  await toets_('Enter', 'Enter', 13, '\r');
  let bij = false;
  for (let i = 0; i < 60 && !bij; i++) { await toets_('Tab', 'Tab', 9); bij = await js(`document.activeElement.dataset.f === 'g:openbaar:ja'`); }
  await toets_(' ', 'Space', 32, ' ');
  toets(bij && await js(`window.__antwoord.dossier().invoer.gegevens.openbaar === 'ja' && document.activeElement.dataset.f === 'g:openbaar:ja'`), 'toetsenbord: Tab en spatie werken, focus blijft staan');
  await klik('g:openbaar:nee');
  await klik('g:identificatienummer:ja');
  await klik('g:persoonsgegevens:ja');
  // Een zaaksysteem is zelf al klasse D3: alleen een zwaarder antwoord (hier: levensgevaar) kan weer omlaag.
  await klik('g:levensgevaar:ja');
  await klik('rest-nee');
  toets(await js(`window.__antwoord.dossier().niveau.geldend === 4`), 'met gegevens die iemand in gevaar brengen geldt niveau 4');
  await klik('q:als:levensgevaar');
  await klik('overnemen:levensgevaar');
  toets(await js(`!!document.getElementById('verlaging')`), 'een verlaging vraagt eerst een reden');
  await vul('v:verlaging', 'Afgeschermde adressen blijven buiten dit systeem.');
  await klik('verlaging-ok');
  toets(await js(`window.__antwoord.dossier().niveau.geldend === 3`), 'na de reden geldt niveau 3');
  await klik('u:f:nieuw');
  await vul('v:nieuw-titel', 'Koppeling met de zaakafhandeling');
  await vul('v:nieuw-tekst', 'Leverancier levert een koppeling met open standaarden.');
  await klik('ok:nieuw');
  toets(await js(`!!document.querySelector('[role=alert]')`), 'toevoegen zonder reden toont de melding van de kern');
  await vul('v:r:nieuw', 'Wij hebben deze koppeling nodig.');
  await klik('ok:nieuw');
  toets(await js(`window.__antwoord.dossier().eisen.some(e => e.herkomst === 'toegevoegd' && e.status === 'gekozen')`), 'eigen eis staat in de set');

  // Een jurist van het Kantoor keurt alles goed (met de kern, buiten dit scherm); daarna mag definitief.
  await klik('gegevens-ok');
  await klik('levering-ok');
  await vul('v:organisatie', ORG);
  await klik('organisatie-ok');
  await klik('q:kantoor');
  await klik('verstuur');
  await js(`(() => { const s = JSON.parse(localStorage.getItem('schermen.antwoord'));
    for (const z of s.kantoor.zaken) if (z.status === 'open') s.kantoor = Kern.besluitKantoor(s.kantoor, z.id, { uitkomst: 'goedgekeurd', reden: 'Getoetst door het testscript.', bereik: 'alleen-deze-tender', door: { wie: 'Test', rol: 'kantoor', wanneer: new Date().toISOString() } });
    localStorage.setItem('schermen.antwoord', JSON.stringify(s)); })()`);
  await cdp('Page.reload'); await slaap(800);
  await klik('q:contract');
  toets(await js(`!!document.querySelector('[data-f="definitief"]')`), 'na de besluiten verschijnt "Maak definitief"');
  await klik('definitief');
  toets(await js(`window.__antwoord.dossier().status === 'definitief' && document.querySelector('[data-contract] .stempel').textContent === 'DEFINITIEF'`), 'definitief gemaakt, stempel DEFINITIEF');
  await klik('nieuw');
  await klik('vb:bag');
  toets(await js(`window.__antwoord.dossier().invoer.naam === 'BAG-applicatie'`), 'een uitgewerkt voorbeeld opent');
  toets(consolefouten.length === 0, 'geen consolefouten ' + consolefouten.join(' | '));
}

// ---------------------------------------------------------------- draaien
fs.mkdirSync(FOTOS, { recursive: true });
const urls = {
  bestand: pathToFileURL(path.join(HIER, 'index.html')).href,
  server: `http://127.0.0.1:${server.address().port}/schermen/antwoord/index.html`,
};
const maten = {};
try {
  for (const [hoe, url] of Object.entries(urls)) {
    for (const venster of [[1280, 800], [390, 844]]) {
      console.log(`\n${hoe} ${venster[0]}×${venster[1]}`);
      await open(url, venster);
      const { weg } = await standaardtaak(hoe === 'bestand' && venster[0] === 1280, hoe === 'bestand' && venster[0] === 390);
      await controleer(weg);
      toets(consolefouten.length === 0, 'geen consolefouten ' + consolefouten.join(' | '));
      maten[hoe + ' ' + venster[0]] = { toestanden: maat.toestanden.length, klikken: maat.klikken, toetsaanslagen: maat.toetsen, woorden: maat.woorden };
    }
  }
  console.log('\nrandgevallen');
  await onbekendeVraag(urls.bestand);
  await randgevallen(urls.server);
} catch (e) {
  toets(false, e.stack || e.message);
} finally {
  console.log('\nMaat van de standaardtaak (2 schermen: vraag en antwoord):');
  console.table(maten);
  console.log(fouten ? `${fouten} fout(en)` : 'Alles goed.');
  chrome.kill();
  server.close();
  await slaap(500);
  fs.rmSync(profiel, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  process.exit(fouten ? 1 : 0);
}
