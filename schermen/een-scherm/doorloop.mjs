#!/usr/bin/env node
// Loopt de standaardtaak door in headless Chrome (Chrome DevTools Protocol, geen afhankelijkheden):
// een zaaksysteem voor een gemeente, van leeg scherm tot contractsjabloon.
//   node schermen/een-scherm/doorloop.mjs            (schrijft ook de schermfoto's)
//   node schermen/een-scherm/doorloop.mjs --chrome <pad>
// Drie rondes: 1280×800 als los bestand (file://) met de muis, 390×844 via een eigen lokale server met
// de muis, en 1280×800 via de server met alleen het toetsenbord. Na elke ronde vergelijkt het script wat
// de pagina toont met wat de kern in Node voor dezelfde invoer en wijzigingen teruggeeft.
// Exitcode 0: alles goed; 1: minstens één FOUT.

import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as Kern from '../../kern/index.js';

const HIER = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HIER, '..', '..');
const FOTOS = path.join(HIER, 'schermfotos');
const argv = process.argv.slice(2);
const CHROME = argv.includes('--chrome') ? argv[argv.indexOf('--chrome') + 1] : '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const slaap = (ms) => new Promise((r) => setTimeout(r, ms));

const OMSCHRIJVING = 'Een zaaksysteem voor alle afdelingen, met dossiers van inwoners en BSN.';
const REDEN_WEG = 'Wij regelen dit al in de raamovereenkomst van de regio.';
const NIEUW = { titel: 'Koppeling met het bestaande archief', tekst: 'De leverancier koppelt het zaaksysteem aan het e-depot van de gemeente.', reden: 'Onze gemeente moet zaken overbrengen naar het e-depot.' };

let fouten = 0;
function controle(goed, tekst) { console.log((goed ? '  ok    ' : '  FOUT  ') + tekst); if (!goed) fouten++; }

// ------------------------------------------------------------------------------ server, Chrome, CDP

function startServer() {
  const soorten = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8' };
  const server = http.createServer(async (vraag, antwoord) => {
    const bestand = path.join(ROOT, decodeURIComponent(new URL(vraag.url, 'http://x').pathname));
    try {
      if (!bestand.startsWith(ROOT + path.sep)) throw new Error('buiten de map');
      const inhoud = await fs.readFile(bestand);
      antwoord.writeHead(200, { 'content-type': soorten[path.extname(bestand)] || 'application/octet-stream' });
      antwoord.end(inhoud);
    } catch { antwoord.writeHead(404); antwoord.end(); }
  });
  return new Promise((r) => server.listen(0, '127.0.0.1', () => r(server)));
}

async function startChrome() {
  if (!existsSync(CHROME)) throw new Error('Chrome niet gevonden op ' + CHROME + '; geef --chrome <pad> mee.');
  const profiel = await fs.mkdtemp(path.join(os.tmpdir(), 'een-scherm-chrome-'));
  const kind = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + profiel, '--no-first-run',
    '--no-default-browser-check', '--disable-background-networking', '--disable-extensions', '--hide-scrollbars', '--use-mock-keychain', 'about:blank'],
  { stdio: 'ignore', detached: true });
  const poortbestand = path.join(profiel, 'DevToolsActivePort');
  for (let i = 0; i < 200; i++) {
    if (existsSync(poortbestand)) {
      const [poort, pad] = readFileSync(poortbestand, 'utf8').split('\n');
      if (poort && pad) {
        return { url: `ws://127.0.0.1:${poort}${pad}`, stop: async () => { try { process.kill(-kind.pid, 'SIGKILL'); } catch {} await slaap(300); await fs.rm(profiel, { recursive: true, force: true, maxRetries: 5 }); } };
      }
    }
    await slaap(100);
  }
  throw new Error('Chrome gaf geen DevTools-poort.');
}

async function verbind(url) {
  const ws = new WebSocket(url);
  await new Promise((r, f) => { ws.onopen = r; ws.onerror = f; });
  let nr = 0;
  const wacht = new Map(), luisteraars = [];
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id != null) { const w = wacht.get(m.id); wacht.delete(m.id); if (m.error) w.fout(new Error(w.methode + ': ' + m.error.message)); else w.goed(m.result); }
    else luisteraars.forEach((f) => f(m));
  };
  return {
    stuur: (methode, params = {}, sessionId) => new Promise((goed, fout) => { wacht.set(++nr, { goed, fout, methode }); ws.send(JSON.stringify({ id: nr, method: methode, params, sessionId })); }),
    luister: (f) => luisteraars.push(f),
    sluit: () => ws.close(),
  };
}

// ------------------------------------------------------------------------------ een tabblad

async function maakTab(cdp, breedte, hoogte) {
  const { browserContextId } = await cdp.stuur('Target.createBrowserContext');   // schone localStorage per ronde
  const { targetId } = await cdp.stuur('Target.createTarget', { url: 'about:blank', browserContextId });
  const { sessionId } = await cdp.stuur('Target.attachToTarget', { targetId, flatten: true });
  const s = (m, p) => cdp.stuur(m, p, sessionId);
  const consolefouten = [], verzoeken = [];
  cdp.luister((m) => {
    if (m.sessionId !== sessionId) return;
    if (m.method === 'Runtime.exceptionThrown') consolefouten.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    if (m.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(m.params.type)) consolefouten.push(m.params.args.map((a) => a.value || a.description).join(' '));
    if (m.method === 'Log.entryAdded' && ['error', 'warning'].includes(m.params.entry.level)) consolefouten.push(m.params.entry.text + ' ' + (m.params.entry.url || ''));
    if (m.method === 'Network.requestWillBeSent') verzoeken.push(m.params.request.url);
  });
  for (const d of ['Runtime', 'Log', 'Page', 'Network']) await s(d + '.enable');
  await s('Emulation.setDeviceMetricsOverride', { width: breedte, height: hoogte, deviceScaleFactor: 1, mobile: breedte < 500 });
  await s('Emulation.setFocusEmulationEnabled', { enabled: true });
  const downloads = await fs.mkdtemp(path.join(os.tmpdir(), 'een-scherm-download-'));
  await cdp.stuur('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: downloads, browserContextId });

  const maat = { klikken: 0, toetsen: 0, toestanden: 0, woorden: 0, gezien: new Set() };

  async function js(code) {
    const r = await s('Runtime.evaluate', { expression: code, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  }
  async function wachtOp(code, wat) {
    for (let i = 0; i < 100; i++) { if (await js(code)) return; await slaap(50); }
    throw new Error('Niet verschenen: ' + (wat || code));
  }
  async function punt(selector) {
    await wachtOp(`!!document.querySelector(${JSON.stringify(selector)})`, selector);
    // Alleen scrollen als het element niet vrij in beeld staat (de kop en de onderbalk blijven plakken). Ligt een
    // voorouder onder de muis, dan staat het element zelf daar niet (uit beeld gescrold in de lade): ook dan scrollen.
    const r = await js(`(() => { const e = document.querySelector(${JSON.stringify(selector)});
      const vrij = () => { const r = e.getBoundingClientRect(), x = r.left + Math.min(r.width / 2, 40), y = r.top + r.height / 2, h = document.elementFromPoint(x, y);
        return { x, y, ok: !!h && (h === e || e.contains(h) || h.closest('label') === e.closest('label') && !!e.closest('label')) }; };
      let p = vrij(); if (!p.ok) { e.scrollIntoView({ block: 'center' }); p = vrij(); } return p; })()`);
    if (!r.ok) throw new Error('Niet aanklikbaar (iets ligt eroverheen): ' + selector);
    return r;
  }
  async function klik(selector) {
    await slaap(60);
    const p = await punt(selector);
    for (const type of ['mousePressed', 'mouseReleased']) await s('Input.dispatchMouseEvent', { type, x: p.x, y: p.y, button: 'left', clickCount: 1 });
    maat.klikken++;
    await slaap(60);
  }
  const TOETS = { Tab: [9], Enter: [13, '\r'], ' ': [32, ' '], Escape: [27], ArrowLeft: [37], ArrowRight: [39] };
  async function toets(key, shift) {
    const [code, text] = TOETS[key];
    const basis = { key, code: key === ' ' ? 'Space' : key, windowsVirtualKeyCode: code, modifiers: shift ? 8 : 0 };
    await s('Input.dispatchKeyEvent', { type: text ? 'keyDown' : 'rawKeyDown', ...basis, text });
    await s('Input.dispatchKeyEvent', { type: 'keyUp', ...basis });
    maat.toetsen++;
    await slaap(15);
  }
  async function typ(tekst) { await s('Input.insertText', { text: tekst }); maat.toetsen += tekst.length; }
  // Een native keuzelijst is in headless Chrome niet aan te klikken; waarde zetten en 'change' sturen telt als twee klikken.
  async function kies(selector, waarde) {
    await js(`(() => { const e = document.querySelector(${JSON.stringify(selector)}); e.focus(); e.value = ${JSON.stringify(waarde)}; e.dispatchEvent(new Event('change', { bubbles: true })); })()`);
    maat.klikken += 2;
    await slaap(60);
  }
  // Tab tot de focus op `selector` staat (alleen toetsenbord).
  async function tabNaar(selector, terug) {
    for (let i = 0; i < 400; i++) {
      if (await js(`!!document.activeElement && document.activeElement.matches(${JSON.stringify(selector)})`)) {
        const zichtbaar = await js(`(() => { const e = document.activeElement, doel = e.closest('.strook') ? e.nextElementSibling : e, c = getComputedStyle(doel); return c.outlineStyle !== 'none' && parseFloat(c.outlineWidth) >= 2; })()`);
        if (!zichtbaar) controle(false, 'geen zichtbare focus op ' + selector);
        return;
      }
      await toets('Tab', terug);
    }
    throw new Error('Met Tab niet bereikbaar: ' + selector);
  }
  // Een toestand: woorden die nu in beeld staan en nog niet eerder in beeld waren (per regel tekst).
  async function toestand() {
    await slaap(80);
    const regels = await js(`(() => {
      const uit = [], loop = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n; (n = loop.nextNode());) {
        const t = n.textContent.trim(), e = n.parentElement;
        if (!t || !e || e.closest('option, .alleen-lezer, .sla-over, #afdruk, script, noscript')) continue;
        if (!e.checkVisibility({ visibilityProperty: true })) continue;
        const r = document.createRange(); r.selectNodeContents(n);
        const b = r.getBoundingClientRect();
        if (!b.width || b.bottom <= 0 || b.top >= innerHeight || b.right <= 0 || b.left >= innerWidth) continue;
        const h = document.elementFromPoint(Math.min(Math.max(b.left + 2, 0), innerWidth - 1), Math.min(Math.max(b.top + b.height / 2, 0), innerHeight - 1));
        if (h && h !== e && !e.contains(h) && !h.contains(e) && !e.closest('.strook')) continue;
        uit.push(t);
      }
      return uit;
    })()`);
    maat.toestanden++;
    for (const r of regels) if (!maat.gezien.has(r)) { maat.gezien.add(r); maat.woorden += r.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length; }
  }
  async function foto(naam) {
    await slaap(2300);      // de markering van nieuwe eisen is uitgewerkt
    const { data } = await s('Page.captureScreenshot', { format: 'png' });
    const buf = Buffer.from(data, 'base64');
    await fs.mkdir(FOTOS, { recursive: true });
    await fs.writeFile(path.join(FOTOS, naam + '.png'), buf);
    controle(buf.length < 400 * 1024, `schermfoto ${naam}.png (${Math.round(buf.length / 1024)} kB)`);
  }
  return { s, js, wachtOp, klik, toets, typ, kies, tabNaar, toestand, foto, maat, consolefouten, verzoeken, downloads, breedte };
}

// ------------------------------------------------------------------------------ de standaardtaak

// `hand` doet de handelingen met muis of toetsenbord; de taak zelf is in elke ronde dezelfde.
async function standaardtaak(tab, hand, fotos) {
  const { js, wachtOp, toestand } = tab;
  const stand = () => js(`document.getElementById('stand').textContent`);
  const zin = () => js(`document.getElementById('wijzigzin')?.textContent || ''`);
  const melder = () => js(`document.getElementById('melder').textContent`);
  const foto = async (n) => { if (fotos[n]) await tab.foto(fotos[n]); };
  const smal = tab.breedte < 860;

  await toestand();
  const begin = await stand();
  controle(/^SEAL-4 · \d+ eisen$/.test(begin), 'leeg scherm toont meteen een voorlopig resultaat: ' + begin);
  await foto('begin');

  // 1. Wat koopt u in, en welke gegevens.
  if (smal) { await hand.klik('#open-keuzes'); await toestand(); controle(await js(`document.getElementById('resultaat').inert`), 'lade open: resultaat is niet bedienbaar'); }
  await hand.klik('.keuzes details:nth-of-type(1) > summary');
  await hand.vul('[data-fk="omschrijving"]', OMSCHRIJVING);
  await wachtOp(`!!document.querySelector('[data-fk="neem-soort"]')`, 'voorstel uit de omschrijving');
  await toestand();
  controle(await js(`document.querySelector('[data-fk="tendersoort"]').value === ''`), 'een voorstel verandert niets uit zichzelf');
  await hand.klik('[data-fk="neem-soort"]');
  await toestand();
  const naSoort = await zin();
  controle(/erbij/.test(naSoort), 'na de soort aankoop staat in woorden wat er veranderde: ' + naSoort);
  if (fotos.wijziging) {
    await js(`document.querySelector('#lijst .eis.nieuw')?.scrollIntoView({ block: 'center' })`);
    await foto('wijziging');
    await js('window.scrollTo(0, 0)');
  }
  await hand.klik('[data-fk="neem-gegevens"]');
  await toestand();
  await hand.vul('[data-fk="organisatie"]', 'Gemeente Voorbeeld');
  await hand.vul('[data-fk="naam"]', 'Zaaksysteem');
  for (const id of ['openbaar', 'levensgevaar', 'staatsgeheim']) await hand.antwoord('g-' + id, 'nee');
  await toestand();
  await foto('lade');
  await hand.vink('[data-fk="scope-saas"]');
  await hand.vul('[data-fk="applicaties"]', '1');
  await hand.antwoord('toegang', 'ja');
  await toestand();
  controle(/eis|gelijk/.test(await zin()), 'wijziging staat in woorden boven het resultaat: ' + await zin());
  controle((await melder()).length > 0, 'en in de aria-live-regio');

  // Verlagen vraagt een reden (regel van de kern); annuleren laat de keuze staan.
  // Dit is een controle, geen deel van de taak: het telt niet mee in de maat.
  const voorControle = { ...tab.maat, gezien: new Set(tab.maat.gezien) };
  // Een zaaksysteem is zelf al klasse D3: alleen een zwaarder antwoord (hier: levensgevaar) kan weer omlaag.
  await hand.antwoord('g-levensgevaar', 'ja');
  await hand.antwoord('g-levensgevaar', 'nee');
  await wachtOp(`!!document.querySelector('[data-formulier="g-levensgevaar"]')`, 'redenformulier bij verlagen');
  await toestand();
  controle(await js(`document.querySelector('input[name="g-levensgevaar"][value="ja"]').checked`), 'verlagen zonder reden gaat niet in');
  await hand.klik('[data-formulier="g-levensgevaar"] button[type="button"]');
  await hand.antwoord('g-levensgevaar', 'nee');
  await hand.vul('[data-formulier="g-levensgevaar"] textarea[name="reden"]', 'Afgeschermde adressen blijven buiten dit systeem.');
  await hand.vul('[data-formulier="g-levensgevaar"] input[name="naam"]', 'Controle');
  await hand.klik('[data-formulier="g-levensgevaar"] button[type="submit"]');
  await toestand();
  controle(await js(`document.querySelector('input[name="g-levensgevaar"][value="nee"]').checked`), 'verlagen met reden gaat in');
  // De naam hoort bij de controle, niet bij de taak: weer leeg, zodat de taak haar zelf invult.
  await js(`(() => { const n = document.querySelector('[data-fk="uwnaam"]'); n.value = ''; n.dispatchEvent(new Event('change')); })()`);
  Object.assign(tab.maat, voorControle);
  if (smal) { await hand.klik('[data-fk="sluit"]'); await toestand(); }

  // 2. Het niveau, en welke keuze het bepaalt.
  controle(await js(`!!document.querySelector('[data-fk="g-identificatienummer:ja"]').closest('fieldset').querySelector('.tag.bepaalt')`), 'de keuze die het niveau bepaalt is gemarkeerd (BSN)');
  await js('window.scrollTo(0, 0)');
  await toestand();
  await foto('resultaat');
  await hand.klik('[data-fk="uitklap:berekend"]');
  await toestand();
  await hand.klik('[data-fk="uitklap:berekend"]');

  // 3. De eisen met bron en reden, en de afgevallen eisen.
  const doelwit = await js(`(() => { const d = JSON.parse(window.eenScherm.dossier()); return d.eisen.find((e) => e.status === 'gekozen' && !e.wettelijk && e.regel !== 'R-KERN' && e.plekken.length === 0).id; })()`);
  await hand.klik(`[data-fk="eis-${doelwit}"]`);
  await toestand();
  controle(await js(`/Waarom deze eis geldt[\\s\\S]*Bron/.test(document.getElementById('detail-${doelwit}').textContent)`), 'open eis toont reden en bron');
  if (fotos.eis) {
    await js(`document.querySelector('[data-eis="${doelwit}"]').scrollIntoView({ block: 'start' })`);
    await foto('eis');
  }

  // 4. Een eis weghalen en er een toevoegen, met reden.
  await hand.klik(`[data-fk="weg-${doelwit}"]`);
  await toestand();
  await hand.vul('[data-formulier="eis"] textarea[name="reden"]', REDEN_WEG);
  await hand.vul('[data-formulier="eis"] input[name="naam"]', 'Sam de Vries');
  await hand.klik('[data-formulier="eis"] button[type="submit"]');
  await toestand();
  controle(await zin() === '1 eis eraf.', 'na weghalen: ' + await zin());
  await hand.klik('[data-fk="uitklap:afgevallen"]');
  await hand.klik(`[data-fk="eis-${doelwit}"]`).catch(() => {});
  await wachtOp(`!!document.querySelector('[data-eis="${doelwit}"][data-status="afgevallen"]')`, 'weggehaalde eis bij de eisen die niet gelden');
  await toestand();
  await hand.klik('[data-fk="toevoegen"]');
  await toestand();
  await hand.vul('[data-formulier="nieuw"] input[name="titel"]', NIEUW.titel);
  await hand.vul('[data-formulier="nieuw"] textarea[name="tekst"]', NIEUW.tekst);
  await hand.vul('[data-formulier="nieuw"] textarea[name="reden"]', NIEUW.reden);
  await hand.klik('[data-formulier="nieuw"] button[type="submit"]');
  await toestand();
  controle(await zin() === '1 eis erbij.', 'na toevoegen: ' + await zin());
  const eisIds = await js(`[...document.querySelectorAll('#lijst [data-status="gekozen"]')].map((e) => e.dataset.eis)`);

  // 5. Wat gaat naar het Kantoor, en met welke status.
  await hand.klik('[data-fk="tab-kantoor"]');
  await toestand();
  controle(await js(`[...document.querySelectorAll('[data-zaak]')].map((z) => z.dataset.zaak).sort().join(' ') === 'eis-toevoegen rechtmatigheid ter-kennisname'`), 'drie zaken staan klaar: de toevoeging, de weggehaalde eis ter kennisname en de beoordeling');
  await foto('kantoor');
  await hand.klik('[data-fk="verstuur"]');
  await toestand();
  controle(await js(`document.querySelectorAll('#verstuurd [data-zaak]').length === 3 && /wacht op een besluit/.test(document.getElementById('verstuurd').textContent) && /ter kennisname, geldt al/.test(document.getElementById('verstuurd').textContent)`), 'verstuurd, status "wacht op een besluit"; de weggehaalde eis ligt er ter kennisname');

  // 6. Het contractsjabloon en waarom het niet definitief mag.
  await hand.klik('[data-fk="tab-contract"]');
  await toestand();
  await foto('contract');
  const getoond = await js(`({
    niveau: Number(document.getElementById('stand').dataset.niveau),
    aantal: Number(document.getElementById('stand').dataset.aantal),
    document: [...document.querySelectorAll('#inhoud [data-documenteis]')].map((e) => e.dataset.documenteis),
    mag: document.getElementById('poort').dataset.mag === 'true',
    redenen: [...new Set([...document.querySelectorAll('#poort [data-reden]')].map((e) => e.dataset.reden))].sort(),
  })`);
  await hand.klik('[data-fk="download-html"]');
  let bestand = null;
  for (let i = 0; i < 60 && !bestand; i++) { await slaap(100); bestand = (await fs.readdir(tab.downloads)).find((n) => n.endsWith('.html')); }
  const download = bestand ? await fs.readFile(path.join(tab.downloads, bestand), 'utf8') : '';

  vergelijk(getoond, eisIds, download, doelwit);
}

// Speelt dezelfde invoer en wijzigingen na in Node en vergelijkt met wat de pagina toonde.
function vergelijk(getoond, eisIds, download, doelwit) {
  const door = { wie: 'Sam de Vries', rol: 'ambtenaar', wanneer: new Date().toISOString() };
  let d = Kern.beginDossier({
    naam: 'Zaaksysteem', organisatie: 'Gemeente Voorbeeld', tendersoort: 'ict-zaak', omschrijving: OMSCHRIJVING,
    gegevens: { openbaar: 'nee', persoonsgegevens: 'ja', identificatienummer: 'ja', levensgevaar: 'nee', staatsgeheim: 'nee' },   // 'bijzonder' blijft: weet ik niet
    scope: { leveringsmodel: ['saas'], applicaties: 1, toegangLeverancier: 'ja' },
  }, door);
  d = Kern.pasWijzigingToe(d, { soort: 'weghalen', eisId: doelwit, reden: REDEN_WEG, redenSoort: 'tenderspecifiek', door });
  d = Kern.pasWijzigingToe(d, { soort: 'toevoegen', reden: NIEUW.reden, redenSoort: 'tenderspecifiek', door, eis: { titel: NIEUW.titel, tekst: [NIEUW.tekst], hoofdstuk: Kern.naslag().eisen[0].hoofdstuk, bron: '' } });
  d = Kern.stuurNaarKantoor(null, { dossier: d, door }).dossier;
  const doc = Kern.maakDocument(d);
  const inDoc = doc.delen.find((x) => x.soort === 'eisen').blokken.filter((b) => b.soort === 'eis').map((b) => b.eis.id);
  const gelijk = (a, b) => JSON.stringify(a) === JSON.stringify(b);

  controle(getoond.niveau === d.niveau.geldend, `niveau gelijk aan de kern: SEAL-${d.niveau.geldend} (K${d.niveau.K} × D${d.niveau.D}, streef ${d.niveau.streef})`);
  controle(getoond.aantal === doc.tellingen.gekozen, `aantal gelijk aan de kern: ${doc.tellingen.gekozen} eisen`);
  controle(gelijk(eisIds, inDoc), 'eisenlijst: zelfde eisen in zelfde volgorde als de kern');
  controle(gelijk(getoond.document, inDoc), 'contract op het scherm: zelfde eisen als de kern');
  const inDownload = [...download.matchAll(/<article data-eis="([^"]+)"/g)].map((m) => m[1]);
  controle(gelijk(inDownload, inDoc) && download.includes(doc.stempel), `gedownload contract: ${inDownload.length} eisen, stempel ${doc.stempel}`);
  const codes = [...new Set(d.poort.redenen.filter((r) => r.blokkeert).map((r) => r.code))].sort();
  controle(getoond.mag === d.poort.mag && gelijk(getoond.redenen, codes), 'poort gelijk aan de kern: dicht om ' + codes.join(', '));
}

// ------------------------------------------------------------------------------ zijpaden (tellen niet mee in de maat)

async function zijpaden(tab, hand) {
  const { js, wachtOp } = tab;
  const dossier = async () => JSON.parse(await js('window.eenScherm.dossier()'));
  const reden = async (plaats, tekst) => {
    await hand.vul(`[data-formulier="${plaats}"] textarea[name="reden"]`, tekst);
    await hand.klik(`[data-formulier="${plaats}"] button[type="submit"]`);
  };
  await hand.klik('[data-fk="tab-eisen"]');

  // Een open plek zelf invullen.
  let d = await dossier();
  const metPlek = d.eisen.find((e) => e.status === 'gekozen' && e.plekken.length);
  const plek = metPlek.plekken[0].id;
  await hand.klik(`[data-fk="eis-${metPlek.id}"]`);
  await hand.klik(`[data-fk="plek-${plek}"]`);
  await hand.vul(`[data-formulier="plek-${plek}"] input[name="waarde"]`, 'achtenveertig');
  await reden(`plek-${plek}`, 'Zo staat het in ons inkoopbeleid.');
  d = await dossier();
  controle(d.eisen.find((e) => e.id === metPlek.id).plekken[0].waarde === 'achtenveertig'
    && await js(`document.getElementById('detail-${metPlek.id}').textContent.includes('achtenveertig')`), 'open plek zelf ingevuld, zichtbaar in de eis');

  // Een weggehaalde eis terugzetten.
  const weg = d.wijzigingen.find((w) => w.soort === 'weghalen').eisId;
  if (!await js(`!!document.querySelector('[data-fk="eis-${weg}"]')`)) await hand.klik('[data-fk="uitklap:afgevallen"]');
  await hand.klik(`[data-fk="eis-${weg}"]`);
  await hand.klik(`[data-fk="weg-${weg}"]`);
  await reden('eis', 'Toch nodig voor deze aankoop.');
  d = await dossier();
  controle(d.eisen.find((e) => e.id === weg).status === 'gekozen', 'weggehaalde eis teruggezet');

  // Een lager niveau vragen (wacht op het Kantoor) en weer intrekken.
  await hand.klik('[data-fk="uitklap:berekend"]');
  await hand.klik('[data-fk="niveau-2"]');
  await reden('niveau', 'Alleen als proef: de gegevens zijn beperkt.');
  d = await dossier();
  controle(d.niveau.geldend === 3 && d.wijzigingen.at(-1).status === 'wacht-op-kantoor', 'lager niveau wacht op het Kantoor, de eisen van 3 blijven gelden');
  await hand.klik('[data-fk="niveau-intrek"]');
  await reden('niveau', 'Toch niet nodig, wij houden niveau 3.');
  controle((await dossier()).wijzigingen.at(-2).status === 'ingetrokken', 'niveauverzoek ingetrokken');

  // Verlagen met reden: gaat dan wel in.
  await hand.antwoord('g-levensgevaar', 'ja');
  controle((await dossier()).niveau.geldend === 4, 'met gegevens die iemand in gevaar brengen: SEAL-4');
  await hand.antwoord('g-levensgevaar', 'nee');
  await reden('g-levensgevaar', 'Afgeschermde adressen blijven buiten dit systeem, nagevraagd.');
  d = await dossier();
  controle(d.invoer.gegevens.levensgevaar === 'nee' && d.niveau.geldend === 3, 'verlagen met reden gaat in: SEAL-3');

  // Voorbeelden: het label "bepaalt het niveau" volgt wat de kern zegt.
  for (const v of Kern.naslag().voorbeelden) {
    await tab.kies('[data-fk="voorbeeld"]', v.id);
    const n = Kern.bepaalNiveau(v.invoer);
    const labels = await js(`({ soort: !!document.querySelector('#keuzes > div > .tag.bepaalt'), gegevens: document.querySelectorAll('#keuzes fieldset .tag.bepaalt').length, assen: document.querySelectorAll('.as.bepaalt').length })`);
    const goed = n.bepalend === 'D' ? labels.gegevens > 0 && labels.assen === 1
      : n.bepalend === 'beide' ? (labels.soort || labels.gegevens > 0) && labels.assen === 2
      : n.bepalend === 'K' ? labels.soort && labels.assen === 1
      : !labels.soort && !labels.gegevens && !labels.assen && await js(`!!document.querySelector('.niveau > .waarom')`);
    controle(goed, `voorbeeld ${v.id}: bepalend "${n.bepalend}", labels ${JSON.stringify(labels)}`);
  }

  await hand.vul('input[aria-label="Zoek in de eisen"]', 'exit');
  controle(await js(`document.querySelectorAll('#lijst .eis').length > 0 && document.querySelectorAll('#lijst .eis').length < 40`), 'zoeken beperkt de lijst');
  await js(`window.dispatchEvent(new Event('beforeprint'))`);
  await tab.s('Emulation.setEmulatedMedia', { media: 'print' });
  controle(await js(`getComputedStyle(document.querySelector('.blad')).display === 'none' && document.querySelectorAll('#afdruk [data-documenteis]').length === JSON.parse(window.eenScherm.dossier()).eisen.filter((e) => e.status === 'gekozen').length`), 'afdrukken geeft alleen het document met alle gekozen eisen');
  await tab.s('Emulation.setEmulatedMedia', { media: '' });
  const voor = await js('window.eenScherm.dossier()');
  await tab.s('Page.reload');
  await slaap(300);
  await wachtOp(`document.body && document.body.dataset.klaar === 'ja'`, 'herladen');
  controle(await js('window.eenScherm.dossier()') === voor, 'na herladen staat alles er nog');
}

// ------------------------------------------------------------------------------ muis en toetsenbord

function muis(tab) {
  return {
    klik: tab.klik,
    vink: tab.klik,
    antwoord: (naam, waarde) => tab.klik(`[data-fk="${naam}:${waarde}"]`),
    // Klik in het veld, typ, en verlaat het veld (dat geeft 'change').
    vul: async (selector, tekst) => { await tab.klik(selector); await tab.typ(tekst); if (/data-fk/.test(selector)) await tab.toets('Tab'); },
  };
}
function toetsenbord(tab) {
  // Zoek vooruit of achteruit, afhankelijk van waar het doel in de pagina staat.
  async function naar(selector) {
    await tab.wachtOp(`!!document.querySelector(${JSON.stringify(selector)})`, selector);
    const terug = await tab.js(`(() => { const a = document.activeElement, d = document.querySelector(${JSON.stringify(selector)}); return a !== document.body && !!(a.compareDocumentPosition(d) & Node.DOCUMENT_POSITION_PRECEDING); })()`);
    await tab.tabNaar(selector, terug);
  }
  return {
    klik: async (selector) => {
      // Tabbladen volgen het ARIA-patroon: Tab naar het gekozen tabblad, daarna de pijltjes.
      const doeltab = /^\[data-fk="tab-(\w+)"\]$/.exec(selector);
      if (doeltab) {
        const volgorde = ['eisen', 'kantoor', 'contract'];
        await naar('[role="tab"][aria-selected="true"]');
        for (let i = volgorde.indexOf(await tab.js(`document.activeElement.id.slice(4)`)); i < volgorde.indexOf(doeltab[1]); i++) await tab.toets('ArrowRight');
        return;
      }
      await naar(selector); await tab.toets(/summary|uitklap/.test(selector) ? 'Enter' : ' '); await slaap(60);
    },
    vink: async (selector) => { await naar(selector); await tab.toets(' '); await slaap(60); },
    // Tab komt op de gekozen waarde van de strook; met de pijltjes naar het antwoord.
    antwoord: async (naam, waarde) => {
      await naar(`input[name="${naam}"]:checked`);
      const volgorde = ['ja', 'nee', 'weet-ik-niet'];
      let van = volgorde.indexOf(await tab.js(`document.activeElement.value`));
      const doel = volgorde.indexOf(waarde);
      while (van !== doel) { await tab.toets(doel > van ? 'ArrowRight' : 'ArrowLeft'); van += doel > van ? 1 : -1; await slaap(40); }
    },
    vul: async (selector, tekst) => { await naar(selector); await tab.typ(tekst); if (/data-fk/.test(selector)) await tab.toets('Tab'); await slaap(40); },
  };
}

// ------------------------------------------------------------------------------ draaien

const server = await startServer();
const chrome = await startChrome();
const cdp = await verbind(chrome.url);
const PAGINA = 'schermen/een-scherm/index.html';
const RONDES = [
  { naam: '1280×800, los bestand (file://), muis', breedte: 1280, hoogte: 800, url: pathToFileURL(path.join(ROOT, PAGINA)).href, hand: muis,
    fotos: { wijziging: '1-wijziging-1280', eis: '2-eis-met-bron-1280', kantoor: '3-kantoor-1280', contract: '4-contract-1280' }, zijpaden: true },
  { naam: '390×844, lokale server, muis', breedte: 390, hoogte: 844, url: `http://127.0.0.1:${server.address().port}/${PAGINA}`, hand: muis,
    fotos: { resultaat: '5-resultaat-390', lade: '6-keuzelade-390' } },
  { naam: '1280×800, lokale server, alleen toetsenbord', breedte: 1280, hoogte: 800, url: `http://127.0.0.1:${server.address().port}/${PAGINA}`, hand: toetsenbord, fotos: {} },
];
try {
  for (const r of RONDES) {
    console.log('\n' + r.naam);
    const tab = await maakTab(cdp, r.breedte, r.hoogte);
    await tab.s('Page.navigate', { url: r.url });
    await tab.wachtOp(`document.body && document.body.dataset.klaar === 'ja'`, 'pagina geladen');
    await tab.js('document.fonts.ready.then(() => true)');
    controle(await tab.js(`[...document.fonts].some((f) => /Source Sans/.test(f.family) && f.status === 'loaded')`), 'lettertype Source Sans 3 geladen');
    try { await standaardtaak(tab, r.hand(tab), r.fotos); }
    catch (e) { controle(false, 'doorloop gestopt: ' + e.message); }
    const breed = await tab.js('document.documentElement.scrollWidth');
    controle(breed <= r.breedte, `niet breder dan het venster (${breed} px)`);
    controle(!tab.consolefouten.length, 'geen consolefouten of -waarschuwingen' + (tab.consolefouten.length ? ': ' + tab.consolefouten.join(' | ') : ''));
    const buiten = tab.verzoeken.filter((u) => !/^(file:|data:|blob:|http:\/\/127\.0\.0\.1)/.test(u));
    controle(!buiten.length, 'geen verzoeken naar buiten' + (buiten.length ? ': ' + buiten.join(' ') : ''));
    const maat = `  maat  ${tab.maat.klikken} klikken, ${tab.maat.toetsen} toetsaanslagen, ${tab.maat.toestanden} meetmomenten, ${tab.maat.woorden} woorden in beeld, op 1 scherm met 3 tabbladen`;
    if (r.zijpaden) {
      try { await zijpaden(tab, r.hand(tab)); } catch (e) { controle(false, 'zijpaden gestopt: ' + e.message); }
      controle(!tab.consolefouten.length, 'zijpaden zonder consolefouten' + (tab.consolefouten.length ? ': ' + tab.consolefouten.join(' | ') : ''));
    }
    console.log(maat);
    await fs.rm(tab.downloads, { recursive: true, force: true });
  }
} finally {
  cdp.sluit();
  await chrome.stop();
  server.close();
}
console.log(fouten ? `\n${fouten} FOUT(EN)` : '\nAlles goed.');
process.exit(fouten ? 1 : 0);
