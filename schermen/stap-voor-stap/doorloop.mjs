#!/usr/bin/env node
// Doorloopt de standaardtaak (zaaksysteem voor een gemeente) in headless Chrome en vergelijkt de uitkomst met de kern.
// Geen afhankelijkheden (Node 22+). Gebruik: node schermen/stap-voor-stap/doorloop.mjs [--zonder-fotos]
// Rondes: muis op 1280x800 en 390x844, alleen toetsenbord op 1280x800, en als los bestand (file://).
import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import { existsSync } from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as Kern from '../../kern/index.js';

const HIER = path.dirname(fileURLToPath(import.meta.url));
const WORTEL = path.resolve(HIER, '..', '..');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const FOTOS = process.argv.includes('--zonder-fotos') ? null : path.join(HIER, 'schermfotos');
const wacht = (ms) => new Promise((r) => setTimeout(r, ms));

// ------------------------------------------------------------------ de standaardtaak
const TAAK = {
  wie: 'Sam de Vries', organisatie: 'Gemeente Voorbeeld', naam: 'Zaaksysteem',
  omschrijving: 'Een zaaksysteem als dienst, met dossiers van inwoners en BSN.', soort: 'ict-zaak',
  // De elf soorten gegevens van de kern, in de volgorde waarin het scherm ze vraagt.
  gegevens: { openbaar: 'nee', wettelijk: 'nee', persoonsgegevens: 'ja', identificatienummer: 'ja', financieel: 'nee', inloggegevens: 'nee', bestuurlijk_geheim: 'nee',
    beveiligingsinformatie: 'nee', bijzonder: 'weet-ik-niet', levensgevaar: 'nee', staatsgeheim: 'nee' },
  weg: { id: 'helpdesk', redenSoort: 'tenderspecifiek', reden: 'De gemeente heeft een eigen servicedesk.' },
  nieuw: { titel: 'Handleiding in het Nederlands', tekst: 'Leverancier levert een handleiding in het Nederlands.', bron: '', redenSoort: 'tenderspecifiek', reden: 'Medewerkers werken in het Nederlands.' },
};

// Dezelfde stappen rechtstreeks op de kern: dit moet het scherm ook opleveren.
function verwacht() {
  const door = { wie: TAAK.wie, rol: 'ambtenaar', wanneer: '2026-12-10T09:00:00.000Z' };
  let d = Kern.beginDossier({ organisatie: TAAK.organisatie, naam: TAAK.naam, omschrijving: TAAK.omschrijving, tendersoort: TAAK.soort, gegevens: TAAK.gegevens,
    scope: { leveringsmodel: ['saas'], applicaties: 1, toegangLeverancier: 'ja', toegangOnderbouwing: '' } }, door, { id: 'KENMERK' });
  d = Kern.pasWijzigingToe(d, { soort: 'weghalen', eisId: TAAK.weg.id, redenSoort: TAAK.weg.redenSoort, reden: TAAK.weg.reden, door });
  d = Kern.pasWijzigingToe(d, { soort: 'toevoegen', eis: { titel: TAAK.nieuw.titel, tekst: [TAAK.nieuw.tekst], bron: '' }, redenSoort: TAAK.nieuw.redenSoort, reden: TAAK.nieuw.reden, door });
  const uit = Kern.stuurNaarKantoor(null, { dossier: d, door });
  return { dossier: uit.dossier, kantoor: uit.kantoor, doc: Kern.maakDocument(uit.dossier) };
}
const gelijkmaken = (md, kenmerk) => md.split(kenmerk).join('KENMERK').replace(/\d\d-\d\d-\d{4}( \d\d:\d\d)?/g, 'DATUM');

// ------------------------------------------------------------------ controles
let fouten = 0;
function controleer(goed, wat) { if (!goed) fouten++; console.log((goed ? 'PASS ' : 'FAIL ') + wat); }

// ------------------------------------------------------------------ server en Chrome
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
async function startServer() {
  const server = http.createServer(async (v, a) => {
    const pad = path.join(WORTEL, decodeURIComponent(new URL(v.url, 'http://x').pathname));
    try {
      if (!pad.startsWith(WORTEL)) throw new Error('buiten de map');
      const inhoud = await fs.readFile(pad);
      a.writeHead(200, { 'content-type': (MIME[path.extname(pad)] || 'application/octet-stream') + '; charset=utf-8' });
      a.end(inhoud);
    } catch { a.writeHead(404); a.end('niet gevonden'); }
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  return server;
}

async function startChrome() {
  if (!existsSync(CHROME)) throw new Error('Chrome niet gevonden; zet het pad in de variabele CHROME.');
  const profiel = await fs.mkdtemp(path.join(os.tmpdir(), 'doorloop-'));
  const kind = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profiel}`, '--no-first-run', '--no-default-browser-check', '--disable-gpu', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
  const bestand = path.join(profiel, 'DevToolsActivePort');
  for (let i = 0; i < 200 && !existsSync(bestand); i++) await wacht(50);
  await wacht(100);
  const [poort, pad] = (await fs.readFile(bestand, 'utf8')).trim().split('\n');
  const ws = new WebSocket(`ws://127.0.0.1:${poort}${pad}`);
  await new Promise((goed, fout) => { ws.onopen = goed; ws.onerror = fout; });
  let nr = 0;
  const open = new Map(), luisteraars = [];
  ws.onmessage = (e) => {
    const b = JSON.parse(e.data);
    if (b.id && open.has(b.id)) { const [goed, fout] = open.get(b.id); open.delete(b.id); b.error ? fout(new Error(b.error.message)) : goed(b.result); }
    else luisteraars.forEach((l) => l(b));
  };
  const stuur = (method, params = {}, sessionId) => new Promise((goed, fout) => { open.set(++nr, [goed, fout]); ws.send(JSON.stringify({ id: nr, method, params, sessionId })); });
  const stop = async () => { ws.close(); kind.kill(); await wacht(300); await fs.rm(profiel, { recursive: true, force: true }).catch(() => {}); };
  return { stuur, luisteraars, stop };
}

class Tab {
  static async open(chrome, breedte, hoogte, toetsenbord) {
    const { browserContextId } = await chrome.stuur('Target.createBrowserContext', { disposeOnDetach: true });
    const { targetId } = await chrome.stuur('Target.createTarget', { url: 'about:blank', browserContextId });
    const { sessionId } = await chrome.stuur('Target.attachToTarget', { targetId, flatten: true });
    const t = new Tab();
    Object.assign(t, { chrome, sessionId, targetId, breedte, toetsenbord, consolefouten: [], klikken: 0, toetsen: 0, tellen: true, schermen: new Map(), smal: [] });
    chrome.luisteraars.push((b) => {
      if (b.sessionId !== sessionId) return;
      if (b.method === 'Runtime.exceptionThrown') t.consolefouten.push(b.params.exceptionDetails.exception?.description || b.params.exceptionDetails.text);
      if (b.method === 'Runtime.consoleAPICalled' && b.params.type === 'error') t.consolefouten.push(b.params.args.map((a) => a.value ?? a.description).join(' '));
      if (b.method === 'Log.entryAdded' && b.params.entry.level === 'error') t.consolefouten.push(b.params.entry.text + ' ' + (b.params.entry.url || ''));
    });
    for (const m of ['Page.enable', 'Runtime.enable', 'Log.enable']) await t.stuur(m);
    await t.stuur('Emulation.setDeviceMetricsOverride', { width: breedte, height: hoogte, deviceScaleFactor: 1, mobile: breedte < 500 });
    await t.stuur('Emulation.setFocusEmulationEnabled', { enabled: true });
    return t;
  }
  stuur(m, p) { return this.chrome.stuur(m, p, this.sessionId); }
  async js(uitdrukking) {
    const r = await this.stuur('Runtime.evaluate', { expression: uitdrukking, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  }
  async ga(url) { await this.stuur('Page.navigate', { url }); await this.tot("document.body && document.body.hasAttribute('data-scherm')"); }
  async tot(uitdrukking, wat = uitdrukking) {
    for (let i = 0; i < 150; i++) { if (await this.js(`!!(${uitdrukking})`).catch(() => false)) return; await wacht(40); }
    throw new Error('wachten mislukt: ' + wat + ' (scherm ' + await this.js('document.body.getAttribute("data-scherm")') + ')');
  }
  // Staat op het verwachte scherm: noteer woorden en controleer op horizontaal schuiven.
  async op(scherm) {
    await this.tot(`document.body.getAttribute('data-scherm') === ${JSON.stringify(scherm)}`);
    const m = await this.js(`(() => {
      const woorden = (el) => (el.innerText.match(/[\\p{L}\\p{N}][\\p{L}\\p{N}’'.-]*/gu) || []).length;
      let n = ['titel', 'boven', 'scherm'].reduce((t, id) => t + woorden(document.getElementById(id)), 0);
      document.querySelectorAll('#scherm select').forEach((s) => { n -= woorden(s); });
      return { n, breed: document.documentElement.scrollWidth };
    })()`);
    if (m.breed > this.breedte) this.smal.push(scherm + ' (' + m.breed + ' px)');
    if (this.tellen && !this.schermen.has(scherm)) this.schermen.set(scherm, m.n);
  }
  async toets(key, code, vk, tekst) {
    await this.stuur('Input.dispatchKeyEvent', { type: tekst ? 'keyDown' : 'rawKeyDown', key, code, windowsVirtualKeyCode: vk, text: tekst });
    await this.stuur('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode: vk });
    if (this.tellen && this.toetsenbord) this.toetsen++;
  }
  vind(selector, tekst) {
    return `[...document.querySelectorAll(${JSON.stringify(selector)})].find((e) => e.getClientRects().length && ${tekst ? `e.innerText.trim().startsWith(${JSON.stringify(tekst)})` : 'true'})`;
  }
  // Muisronde: een echte klik. Toetsenbordronde: er met Tab heen (en met pijlen binnen een keuzegroep).
  async klik(selector, tekst) {
    const el = this.vind(selector, tekst);
    await this.tot(el, 'klik ' + selector + ' ' + (tekst || ''));
    if (!this.toetsenbord) {
      const p = await this.js(`(() => { const e = ${el}; e.scrollIntoView({ block: 'center' }); const r = e.getClientRects()[0]; return { x: r.x + Math.min(r.width / 2, 12), y: r.y + r.height / 2 }; })()`);
      for (const type of ['mousePressed', 'mouseReleased']) await this.stuur('Input.dispatchMouseEvent', { type, x: p.x, y: p.y, button: 'left', clickCount: 1 });
      if (this.tellen) this.klikken++;
      await wacht(30);
      return;
    }
    const soort = await this.js(`(() => { const e = ${el}; return e.tagName === 'INPUT' ? e.type : e.tagName; })()`);
    const bij = soort === 'radio' ? `document.activeElement.name === ${el}.name` : `document.activeElement === ${el}`;
    await this.tabNaar(bij, selector + ' ' + (tekst || ''));
    if (soort === 'radio') {
      for (let i = 0; i < 20 && !await this.js(`document.activeElement === ${el}`); i++) await this.toets('ArrowDown', 'ArrowDown', 40);
      if (!await this.js(`${el}.checked`)) await this.toets(' ', 'Space', 32, ' ');
    } else if (soort === 'checkbox') await this.toets(' ', 'Space', 32, ' ');
    else await this.toets('Enter', 'Enter', 13, '\r');
    await wacht(30);
  }
  async tabNaar(voorwaarde, wat) {
    for (let i = 0; i < 400; i++) {
      if (await this.js(`!!(document.activeElement && ${voorwaarde})`)) {
        const zichtbaar = await this.js(`(() => { const s = getComputedStyle(document.activeElement); return s.outlineStyle !== 'none'; })()`);
        if (!zichtbaar) throw new Error('geen zichtbare focus op ' + wat);
        return;
      }
      await this.toets('Tab', 'Tab', 9);
    }
    throw new Error('met Tab niet bereikbaar: ' + wat);
  }
  async typ(selector, tekst) {
    if (this.toetsenbord) await this.tabNaar(`document.activeElement.matches(${JSON.stringify(selector)})`, selector);
    else await this.klik(selector);
    await this.js(`document.querySelector(${JSON.stringify(selector)}).select()`);
    await this.stuur('Input.insertText', { text: tekst });
    if (this.tellen) this.toetsen += tekst.length;
  }
  async verder(tekst) { await this.klik('#scherm button[type=submit]', tekst); }
  async foto(naam, anker = '.proefbanner') {
    if (!this.fotos) return;
    await this.js(`document.fonts.ready.then(() => { document.querySelector(${JSON.stringify(anker)}).scrollIntoView(); document.activeElement && document.activeElement.blur(); })`);
    await wacht(80);
    const { data } = await this.stuur('Page.captureScreenshot', { format: 'png' });
    const buf = Buffer.from(data, 'base64');
    await fs.writeFile(path.join(this.fotos, naam + '.png'), buf);
    controleer(buf.length < 400 * 1024, `schermfoto ${naam}.png is ${Math.round(buf.length / 1024)} KB`);
  }
}

// ------------------------------------------------------------------ de ronde
async function ronde(chrome, { naam, url, breedte, hoogte, toetsenbord = false, fotos = null, extra = false }) {
  console.log(`\n== ${naam}`);
  const t = await Tab.open(chrome, breedte, hoogte, toetsenbord);
  t.fotos = fotos;
  const breedFoto = breedte > 500;
  await t.ga(url);
  await t.op('start');
  await t.verder('Beginnen');

  await t.op('vraag/wie');
  if (extra) {
    t.tellen = false;
    await t.verder('Verder');
    await t.tot("document.querySelector('.foutsamenvatting') && document.activeElement === document.querySelector('.foutsamenvatting')");
    controleer(await t.js("document.title.startsWith('Fout: ') && document.querySelectorAll('.veld--fout').length === 2"), 'lege vraag: samenvatting met focus, fout bij beide velden, "Fout:" in de titel');
    await t.klik('.foutsamenvatting a', 'Vul uw naam');
    controleer(await t.js("document.activeElement.id === 'wie'"), 'link in de samenvatting zet de focus in het veld');
    t.tellen = true;
  }
  await t.typ('#wie', TAAK.wie);
  await t.typ('#organisatie', TAAK.organisatie);
  await t.verder('Verder');
  await t.op('vraag/inkoop');
  await t.typ('#naam', TAAK.naam);
  await t.typ('#omschrijving', TAAK.omschrijving);
  await t.verder('Verder');
  await t.op('vraag/soort');
  await t.klik(`input[name=soort][value="${TAAK.soort}"]`);
  await t.verder('Verder');
  for (const [id, a] of Object.entries(TAAK.gegevens)) {
    await t.op('vraag/gegevens-' + id);
    await t.klik(`input[name=antwoord][value="${a}"]`);
    if (id === 'bijzonder' && !breedFoto) await t.foto('1-vraag-smal', '.navbalk');
    await t.verder('Verder');
  }
  await t.op('vraag/levering');
  await t.klik('input[name=model][value=saas]');
  await t.verder('Verder');
  await t.op('vraag/aantal');
  await t.typ('#applicaties', '1');
  await t.verder('Verder');
  await t.op('vraag/toegang');
  await t.klik('input[name=toegang][value=ja]');
  await t.verder('Verder');
  await t.op('controleer');
  await t.verder('Bepaal het niveau');

  await t.op('niveau');
  if (breedFoto) await t.foto('2-niveau', '.navbalk');
  await t.verder('Bekijk de eisen');
  await t.op('eisen');
  await t.klik('summary', 'Dienstverlening');
  await t.klik(`a[href="#/eis/${TAAK.weg.id}"]`);
  await t.op('eis/' + TAAK.weg.id);
  if (breedFoto) await t.foto('3-eis', '.navbalk');
  await t.klik('#scherm a.knop', 'Haal deze eis weg');
  await t.op('weghalen/' + TAAK.weg.id);
  if (extra) {
    t.tellen = false;
    await t.typ('#reden', 'te kort');
    await t.verder('Haal de eis weg');
    await t.tot("document.querySelector('.foutsamenvatting')");
    controleer(await t.js("document.querySelector('.foutsamenvatting').innerText.includes('Kies waar dit speelt') && document.getElementById('reden').value === 'te kort'"), 'fout bij weghalen: melding in woorden van de vraag, ingevulde tekst blijft staan');
    await t.klik(`input[name=redenSoort][value=${TAAK.weg.redenSoort}]`);
    await t.verder('Haal de eis weg');
    await t.tot("document.querySelector('.foutsamenvatting').innerText.includes('tien tekens')");
    controleer(true, 'te korte reden: de melding van de kern staat bij het veld');
    await t.foto('4-reden', '.navbalk');
    t.tellen = true;
  }
  await t.klik(`input[name=redenSoort][value=${TAAK.weg.redenSoort}]`);
  await t.typ('#reden', TAAK.weg.reden);
  await t.verder('Haal de eis weg');
  await t.op('eisen');
  await t.klik('a[href="#/toevoegen"]');
  await t.op('toevoegen');
  await t.typ('#eistitel', TAAK.nieuw.titel);
  await t.typ('#eistekst', TAAK.nieuw.tekst);
  await t.klik(`input[name=redenSoort][value=${TAAK.nieuw.redenSoort}]`);
  await t.typ('#reden', TAAK.nieuw.reden);
  await t.verder('Voeg de eis toe');
  await t.op('eisen');
  await t.verder('Verder naar het Kantoor');
  await t.op('kantoor');
  await t.verder('Zet in de wachtrij');
  await t.op('ingestuurd');
  const zakenOpScherm = await t.js("[...document.querySelectorAll('#zaken [data-zaak]')].map((e) => e.dataset.zaak + (/Wacht op een besluit|Ter kennisname; de eis is al weg/.test(e.innerText) ? ' open' : ' ?'))");
  if (breedFoto) await t.foto('5-kantoor', '.navbalk');
  await t.verder('Bekijk het contractsjabloon');
  await t.op('sjabloon');
  const klikkenTotSjabloon = t.klikken, toetsenTotSjabloon = t.toetsen, schermen = t.schermen.size, woorden = [...t.schermen.values()].reduce((a, b) => a + b, 0);
  if (breedFoto) await t.foto('6-sjabloon', '.navbalk');
  t.tellen = false;

  // Het eindresultaat naast de kern.
  const v = verwacht();
  const opgeslagen = JSON.parse(await t.js("localStorage.getItem('stap-voor-stap')"));
  const d = Kern.laad(opgeslagen.dossier);
  const kern = (x) => JSON.stringify({ niveau: [x.niveau.K, x.niveau.D, x.niveau.eis, x.niveau.geldend, x.niveau.streef], eisen: x.eisen.map((e) => e.id + ':' + e.status + ':' + e.rechtmatigheid.status), poort: [x.poort.mag, x.poort.redenen.map((r) => r.code + r.blokkeert)], tellingen: Kern.maakDocument(x).tellingen });
  controleer(kern(d) === kern(v.dossier), `dossier gelijk aan de kern: SEAL-${d.niveau.geldend}, ${JSON.stringify(Kern.maakDocument(d).tellingen)}`);
  controleer(JSON.stringify(zakenOpScherm) === JSON.stringify(v.kantoor.zaken.map((z) => z.soort + ' open')), 'zaken op het scherm gelijk aan de kern: ' + zakenOpScherm.join(', '));
  const scherm = await t.js("({ s: document.getElementById('samenvatting').innerText, codes: [...document.querySelectorAll('#blokkades li')].map((e) => e.dataset.code), titel: document.getElementById('titel').innerText })");
  controleer(scherm.s === `${v.doc.titel}: ${v.doc.tellingen.gekozen} eisen.` && scherm.titel.includes('concept'), 'eindpagina toont titel en aantal van de kern: ' + scherm.s);
  controleer(JSON.stringify(scherm.codes) === JSON.stringify(v.dossier.poort.redenen.filter((r) => r.blokkeert).map((r) => r.code)), 'blokkades gelijk aan de poort: ' + scherm.codes.join(', '));
  await t.js("window.__blobs = []; const maak = URL.createObjectURL; URL.createObjectURL = (b) => { window.__blobs.push(b); return maak(b); };");
  await t.klik('button[data-vorm=markdown]');
  const md = await t.js('window.__blobs[0].text()');
  controleer(gelijkmaken(md, d.id) === gelijkmaken(Kern.exporteer(v.doc, 'markdown').inhoud, 'KENMERK'), `download (Markdown, ${md.length} tekens) is gelijk aan de export van de kern`);
  await t.klik('#scherm a.knop', 'Lees en print');
  await t.op('document');
  const opDocument = await t.js("document.querySelectorAll('.document article[data-eis]').length");
  controleer(opDocument === v.doc.tellingen.gekozen, `het sjabloon op het scherm bevat ${opDocument} eisen`);

  if (extra) await randgevallen(t, url);

  controleer(await t.js("document.fonts.ready.then(() => [...document.fonts].some((f) => f.family.includes('Source Sans') && f.status === 'loaded'))"), 'lettertype Source Sans 3 geladen');
  controleer(t.smal.length === 0, 'nergens horizontaal schuiven' + (t.smal.length ? ': ' + t.smal.join(', ') : ''));
  controleer(t.consolefouten.length === 0, 'geen consolefouten' + (t.consolefouten.length ? ': ' + t.consolefouten.join(' | ') : ''));
  console.log(`MAAT ${naam}: ${schermen} schermen, ${klikkenTotSjabloon} klikken, ${toetsenTotSjabloon} toetsaanslagen tot het sjabloon, ${woorden} woorden in beeld`);
  await t.chrome.stuur('Target.closeTarget', { targetId: t.targetId });
}

// Wat buiten het rechte pad ligt.
async function randgevallen(t, url) {
  const ga = async (hash) => { await t.js(`location.hash = '#/${hash}'`); await t.op(hash.split('?')[0]); };
  await ga('eisen');
  await t.klik('#scherm a[href^="#/intrekken/"]', 'Trek in');
  await t.op('intrekken/w1');
  await t.typ('#reden', 'De servicedesk komt er toch niet.');
  await t.verder('Trek de wijziging in');
  await t.op('eisen');
  controleer(await t.js("document.getElementById('telling').innerText.startsWith('73 ')"), 'ingetrokken: de weggehaalde eis geldt weer');
  await ga('niet');
  controleer(await t.js("document.querySelectorAll('#scherm li .zacht').length > 50"), 'eisen die niet gelden staan er met reden');
  await ga('vraag/soort?terug=controleer');
  await t.klik('input[name=soort][value=lijst]');
  await t.js("document.getElementById('soortlijst').value = ''");
  await t.verder('Verder');
  await t.tot("document.querySelector('.foutsamenvatting') && document.getElementById('soortlijst').getAttribute('aria-invalid') === 'true'");
  controleer(true, '"Iets anders" zonder keuze geeft een fout bij de lijst');
  await ga('vraag/toegang?terug=controleer');
  await t.klik('input[name=toegang][value=nee]');
  controleer(await t.js("document.getElementById('onderbouwing').getClientRects().length > 0"), 'bij "Nee" verschijnt de onderbouwing');
  await ga('vraag/gegevens-bijzonder?terug=controleer');
  await t.klik('input[name=antwoord][value=nee]');
  await t.verder('Verder');
  await t.op('controleer');
  controleer(true, '"Wijzig" komt terug op de controlepagina');
  // Een zaaksysteem is in de kern zelf al klasse D3: het BSN weghalen verlaagt niets. Eerst omhoog met
  // gegevens waardoor iemand in gevaar kan komen, daarna weer omlaag: dat vraagt een reden.
  await ga('vraag/gegevens-levensgevaar?terug=niveau');
  await t.klik('input[name=antwoord][value=ja]');
  await t.verder('Verder');
  await t.op('niveau');
  controleer(await t.js("document.querySelector('[data-niveau]').dataset.niveau === '4'"), 'met gegevens die iemand in gevaar brengen geldt niveau 4');
  await ga('vraag/gegevens-levensgevaar?terug=niveau');
  await t.klik('input[name=antwoord][value=nee]');
  await t.verder('Verder');
  await t.tot("document.getElementById('reden') && document.querySelector('.foutsamenvatting')");
  controleer(true, 'niveau omlaag: het scherm vraagt de reden die de kern eist');
  await t.typ('#reden', 'Afgeschermde adressen komen niet in dit systeem.');
  await t.verder('Verder');
  await t.op('niveau');
  controleer(await t.js("document.querySelector('[data-niveau]').dataset.niveau === '3'"), 'na de reden daalt het niveau naar 3');
  await ga('eis/verwerkersrelatie');
  const wettelijk = await t.js("(() => { const d = Kern.laad(JSON.parse(localStorage.getItem('stap-voor-stap')).dossier); return d.eisen.filter((e) => e.wettelijk && e.status === 'gekozen').map((e) => e.id); })()");
  await ga('eis/' + wettelijk[0]);
  controleer(await t.js("!document.querySelector('#scherm a[href^=\"#/weghalen\"]') && document.getElementById('scherm').innerText.includes('wettelijke eis')"), 'wettelijke eis: geen knop om weg te halen, wel de uitleg');
  await ga('eisen');
  await t.typ('#zoek', 'back-up');
  controleer(await t.js("document.querySelectorAll('#scherm details[open] li:not([hidden])').length > 0"), 'zoeken in de eisen toont treffers');
  await t.js('history.back()');
  await wacht(150);
  await t.stuur('Page.reload');
  await t.tot("document.body && document.body.hasAttribute('data-scherm')");
  await ga('eis/backup');
  await ga('start');
  await t.klik('#scherm a.knop', 'Ga verder waar u was');
  await t.op('eis/backup');
  controleer(true, '"Ga verder waar u was" komt uit op het laatst bezochte scherm');
  await ga('wissen');
  await t.verder('Ja, wis alles');
  await t.op('start');
  await t.js("location.hash = '#/sjabloon'");
  await wacht(150);
  controleer(await t.js("document.body.getAttribute('data-scherm') !== 'sjabloon'"), 'zonder dossier is het sjabloon niet te openen');
  await t.ga(url);
  await t.klik('#voorbeeld');
  await t.op('vraag/wie');
  await t.typ('#wie', 'Sam');
  await t.verder('Verder');
  await t.op('controleer');
  await t.verder('Bepaal het niveau');
  await t.op('niveau');
  controleer(true, 'voorbeeld invullen: na alleen de naam kan het niveau worden bepaald');
}

const server = await startServer();
const chrome = await startChrome();
const URL_SERVER = `http://127.0.0.1:${server.address().port}/schermen/stap-voor-stap/index.html`;
try {
  if (FOTOS) await fs.mkdir(FOTOS, { recursive: true });
  await ronde(chrome, { naam: 'muis 1280x800', url: URL_SERVER, breedte: 1280, hoogte: 800, fotos: FOTOS, extra: true });
  await ronde(chrome, { naam: 'muis 390x844', url: URL_SERVER, breedte: 390, hoogte: 844, fotos: FOTOS });
  await ronde(chrome, { naam: 'alleen toetsenbord 1280x800', url: URL_SERVER, breedte: 1280, hoogte: 800, toetsenbord: true });
  await ronde(chrome, { naam: 'los bestand (file://) 1280x800', url: pathToFileURL(path.join(HIER, 'index.html')).href, breedte: 1280, hoogte: 800 });
} catch (e) {
  fouten++;
  console.log('FAIL doorloop afgebroken: ' + e.message);
} finally {
  await chrome.stop();
  server.close();
}
console.log(fouten ? `\n${fouten} fout(en)` : '\nAlles geslaagd');
process.exit(fouten ? 1 : 0);
