#!/usr/bin/env node
// Doorloop van de werkbank in headless Chrome (Chrome DevTools Protocol, geen afhankelijkheden; Node 22 of nieuwer).
//
//   node schermen/werkbank/doorloop.mjs            alles, en maakt de schermfoto's
//   node schermen/werkbank/doorloop.mjs --chrome <pad>
//
// Elke doorloop begint met een lege opslag (een eigen browsercontext).
// 1. De standaardtaak op 1280×800 en 390×844, via een lokale server en via file://: de voorbeeldzaken laden, zes
//    zaken beoordelen, een dossier definitief maken en het Word-bestand downloaden. Wat het scherm toont (niveau,
//    telling, poort) en wat in de opslag staat wordt vergeleken met kern/index.js voor dezelfde invoer.
// 2. Het samenspel met een tweede tabblad (de ambtenaar): een zaak verschijnt zonder herladen, terug met een vraag,
//    het antwoord, een eerlijke wachtstand zonder Kantoor en het voorbeeld-Kantoor.
// Exitcode 0: alles goed. 1: minstens één controle faalt. 2: het script kon niet draaien.

import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as Kern from '../../kern/index.js';

const HIER = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HIER, '..', '..');
const FOTOS = path.join(HIER, 'schermfotos');
const arg = (naam, standaard) => { const i = process.argv.indexOf(naam); return i > 0 ? process.argv[i + 1] : standaard; };
const CHROME = arg('--chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome');
const MAX_FOTO = 400 * 1024;

// Wat de jurist doet, per voorbeeldzaak in de volgorde van de wachtrij. Redenen en teksten zijn voorbeelden.
const AFWIJZEN = { toets: 'a', knop: 'Afwijzen', uitkomst: 'afgewezen' }, GOEDKEUREN = { toets: 'g', knop: 'Goedkeuren', uitkomst: 'goedgekeurd' };
const KENNIS = { toets: 'g', knop: 'Kennisnemen', uitkomst: 'goedgekeurd' }, TEKST = { toets: 't', knop: 'Andere tekst', uitkomst: 'aangepast' };
const PLAN = [
  { ...TEKST, soort: 'eis-toevoegen', knoppen: ['Goedkeuren', 'Afwijzen', 'Andere tekst', 'Terug met vraag'], reden: 'Voorbeeld: akkoord voor deze tender; een proefoverdracht maakt de eis toetsbaar.',
    bewerk: { achteraan: ' Leverancier toont de werking aan met een proefoverdracht.' } },
  { ...AFWIJZEN, soort: 'eis-weghalen', knoppen: ['Goedkeuren', 'Afwijzen', 'Terug met vraag'], reden: 'Dit is een kern-eis; zonder actueel bewijs is het niveau niet te controleren.' },
  { ...AFWIJZEN, soort: 'niveau-verlagen', knoppen: ['Goedkeuren', 'Afwijzen', 'Terug met vraag'], reden: 'Voorbeeld: de gegevens blijven gevoelig; het niveau blijft staan.' },
  { ...KENNIS, soort: 'ter-kennisname', knoppen: ['Kennisnemen'], reden: 'Voorbeeld: gezien; geldt alleen voor deze tender.' },
  { ...TEKST, soort: 'eis-wijzigen', knoppen: ['Afwijzen', 'Andere tekst'], reden: 'Voorbeeld: overbrengen moet ook na afloop zonder kosten kunnen.',
    bewerk: { zoek: 'De kosten zijn voor Leverancier.', door: 'De kosten zijn voor Leverancier, ook na het einde van de overeenkomst.' } },
  { ...AFWIJZEN, soort: 'eis-wijzigen', knoppen: ['Afwijzen', 'Andere tekst'], reden: 'Voorbeeld: de wetswijziging raakt deze eis niet.' },
];
const DEFINITIEF = 'voorbeeld-zaaksysteem';
const NAAM_KANTOOR = 'E. Jurist (voorbeeld)', NAAM_ORGANISATIE = 'D. Jurist (voorbeeld)';

vm.runInThisContext(fs.readFileSync(path.join(HIER, 'opbouw.js'), 'utf8'), { filename: 'opbouw.js' });
const Opbouw = globalThis.WerkbankOpbouw;

const uitslag = [];
function toets(naam, goed, detail) { uitslag.push({ naam, goed: !!goed, detail: detail || '' }); console.log((goed ? 'PASS  ' : 'FAIL  ') + naam + (detail ? '  (' + detail + ')' : '')); }
const slaap = (ms) => new Promise((r) => setTimeout(r, ms));

// ------------------------------------------------------------------------------------------ server en Chrome
function startServer() {
  const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2', '.png': 'image/png' };
  const server = http.createServer((req, res) => {
    const bestand = path.join(REPO, decodeURIComponent(new URL(req.url, 'http://x').pathname));
    if (!bestand.startsWith(REPO + path.sep)) { res.writeHead(403).end(); return; }
    fs.readFile(bestand, (fout, inhoud) => {
      if (fout) { res.writeHead(404).end('niet gevonden'); return; }
      res.writeHead(200, { 'content-type': MIME[path.extname(bestand)] || 'application/octet-stream' }).end(inhoud);
    });
  });
  return new Promise((klaar) => server.listen(0, '127.0.0.1', () => klaar(server)));   // poort 0: het systeem kiest een vrije poort
}
async function startChrome() {
  if (!fs.existsSync(CHROME)) throw new Error('Chrome niet gevonden op ' + CHROME + '. Geef het pad mee met --chrome.');
  const profiel = fs.mkdtempSync(path.join(os.tmpdir(), 'werkbank-chrome-'));
  const kind = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + profiel, '--no-first-run', '--no-default-browser-check',
    '--disable-background-networking', '--disable-component-update', '--disable-sync', '--disable-extensions', '--mute-audio', '--hide-scrollbars',
    '--password-store=basic', '--use-mock-keychain', 'about:blank'], { stdio: 'ignore' });
  const poortBestand = path.join(profiel, 'DevToolsActivePort');
  for (let i = 0; i < 200; i++) {
    if (fs.existsSync(poortBestand)) {
      const [poort, wsPad] = fs.readFileSync(poortBestand, 'utf8').split('\n');
      if (poort && wsPad) return { kind, profiel, ws: 'ws://127.0.0.1:' + poort.trim() + wsPad.trim() };
    }
    await slaap(100);
  }
  kind.kill();
  throw new Error('Chrome gaf binnen 20 seconden geen DevTools-poort.');
}
class Cdp {
  constructor(url) { this.url = url; this.id = 0; this.wacht = new Map(); this.luisteraars = []; }
  open() {
    return new Promise((klaar, mis) => {
      this.ws = new WebSocket(this.url);
      this.ws.onopen = () => klaar();
      this.ws.onerror = () => mis(new Error('Geen verbinding met Chrome.'));
      this.ws.onmessage = (ev) => {
        const m = JSON.parse(typeof ev.data === 'string' ? ev.data : Buffer.from(ev.data).toString('utf8'));
        if (m.id != null && this.wacht.has(m.id)) { const w = this.wacht.get(m.id); this.wacht.delete(m.id); if (m.error) w.mis(new Error(w.methode + ': ' + m.error.message)); else w.klaar(m.result || {}); }
        else this.luisteraars.forEach((f) => f(m));
      };
    });
  }
  stuur(methode, params = {}, sessionId) {
    const id = ++this.id;
    return new Promise((klaar, mis) => { this.wacht.set(id, { klaar, mis, methode }); this.ws.send(JSON.stringify(sessionId ? { id, method: methode, params, sessionId } : { id, method: methode, params })); });
  }
}

// ------------------------------------------------------------------------------------------ één pagina besturen
class Pagina {
  constructor(cdp, sessie) { this.cdp = cdp; this.sessie = sessie; this.fouten = []; this.maat = { toestanden: 0, klikken: 0, toetsen: 0, woorden: 0 }; this.telt = true; }
  stuur(m, p) { return this.cdp.stuur(m, p, this.sessie); }
  async js(expressie) {
    const r = await this.stuur('Runtime.evaluate', { expression: expressie, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error('Fout in de pagina: ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text) + '\n  bij: ' + expressie.slice(0, 200));
    return r.result.value;
  }
  async wachtOp(expressie, wat) {
    for (let i = 0; i < 100; i++) { if (await this.js(expressie)) return; await slaap(50); }
    throw new Error('Wachten duurde te lang: ' + wat);
  }
  async klik(selector, tekst) {
    const zoek = `(() => { const els = Array.from(document.querySelectorAll(${JSON.stringify(selector)})).filter((e) => e.getClientRects().length && (${JSON.stringify(tekst || '')} === '' || e.textContent.includes(${JSON.stringify(tekst || '')})));
      const el = els[0]; if (!el) return null; el.scrollIntoView({ block: 'center' }); const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`;
    const p = await this.js(zoek);
    if (!p) throw new Error('Niet gevonden om op te klikken: ' + selector + (tekst ? ' met tekst "' + tekst + '"' : ''));
    await this.stuur('Input.dispatchMouseEvent', { type: 'mousePressed', x: p.x, y: p.y, button: 'left', clickCount: 1 });
    await this.stuur('Input.dispatchMouseEvent', { type: 'mouseReleased', x: p.x, y: p.y, button: 'left', clickCount: 1 });
    if (this.telt) this.maat.klikken++;
    await slaap(60);
  }
  async toets(key, opties = {}) {
    const letter = key.length === 1;
    const basis = { key, code: letter ? 'Key' + key.toUpperCase() : key, windowsVirtualKeyCode: letter ? key.toUpperCase().charCodeAt(0) : { Enter: 13, Tab: 9, Escape: 27 }[key], modifiers: opties.ctrl ? 2 : 0 };
    await this.stuur('Input.dispatchKeyEvent', { type: 'keyDown', ...basis, ...(letter && !opties.ctrl ? { text: key } : {}), ...(key === 'Enter' ? { text: '\r' } : {}) });
    await this.stuur('Input.dispatchKeyEvent', { type: 'keyUp', ...basis });
    if (this.telt) this.maat.toetsen += opties.ctrl ? 2 : 1;
    await slaap(60);
  }
  async typ(tekst) { await this.stuur('Input.insertText', { text: tekst }); if (this.telt) this.maat.toetsen += [...tekst].length; await slaap(180); }
  async lees(selector) {                                  // de woorden die nu zichtbaar zijn in dit deel van het scherm
    const n = await this.js(`(() => { const el = document.querySelector(${JSON.stringify(selector)}); return el && el.getClientRects().length ? (el.innerText.match(/[\\p{L}\\p{N}][\\p{L}\\p{N}'’\\-]*/gu) || []).length : 0; })()`);
    this.maat.woorden += n; return n;
  }
  toestand() { this.maat.toestanden++; }
  async foto(naam, map) {
    const { data } = await this.stuur('Page.captureScreenshot', { format: 'png' });
    const bestand = path.join(map || FOTOS, naam), bytes = Buffer.from(data, 'base64');
    fs.writeFileSync(bestand, bytes);
    if (!map) toets('schermfoto ' + naam + ' is kleiner dan 400 KB', bytes.length < MAX_FOTO, Math.round(bytes.length / 1024) + ' KB');
  }
}
async function nieuweContext(cdp) {
  const { browserContextId } = await cdp.stuur('Target.createBrowserContext', {});
  const map = fs.mkdtempSync(path.join(os.tmpdir(), 'werkbank-download-'));
  await cdp.stuur('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: map, eventsEnabled: true, browserContextId });
  return { browserContextId, map };
}
async function nieuwePagina(cdp, context, url, { breedte, hoogte }) {
  const { targetId } = await cdp.stuur('Target.createTarget', { url: 'about:blank', browserContextId: context.browserContextId });
  const { sessionId } = await cdp.stuur('Target.attachToTarget', { targetId, flatten: true });
  const p = new Pagina(cdp, sessionId);
  p.targetId = targetId; p.map = context.map; p.buiten = [];
  cdp.luisteraars.push((m) => {
    if (m.sessionId !== sessionId) return;
    if (m.method === 'Runtime.exceptionThrown') p.fouten.push('uitzondering: ' + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text));
    if (m.method === 'Runtime.consoleAPICalled' && (m.params.type === 'error' || m.params.type === 'assert')) p.fouten.push('console.error: ' + m.params.args.map((a) => a.value || a.description).join(' '));
    if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') p.fouten.push('log: ' + m.params.entry.text + ' ' + (m.params.entry.url || ''));
    if (m.method === 'Network.requestWillBeSent' && !/^(file:|data:|blob:|about:|http:\/\/127\.0\.0\.1[:\/])/.test(m.params.request.url)) p.buiten.push(m.params.request.url);
  });
  await p.stuur('Runtime.enable'); await p.stuur('Log.enable'); await p.stuur('Page.enable'); await p.stuur('Network.enable');
  await p.stuur('Emulation.setDeviceMetricsOverride', { width: breedte, height: hoogte, deviceScaleFactor: breedte < 500 ? 2 : 1, mobile: breedte < 500 });
  await p.stuur('Page.navigate', { url });
  await p.wachtOp(`document.body && document.body.getAttribute('data-klaar') === 'ja' && document.fonts.status === 'loaded'`, 'de pagina is klaar');
  return p;
}
const voor = (p) => p.stuur('Page.bringToFront');

// Wat in de opslag staat, zoals een ander tabblad het ziet.
const opslag = (p) => p.js(`(() => { const r = { kantoor: Opslag.leesKantoor(), huidig: Opslag.huidig(), dossiers: {} };
  Opslag.dossiers().forEach((d) => { r.dossiers[d.id] = Kern.bewaar(Opslag.leesDossier(d.id)); }); return r; })()`);
const tekst = (p, selector) => p.js(`(document.querySelector(${JSON.stringify(selector)}) || { textContent: '' }).textContent`);
const teksten = (p, selector) => p.js(`Array.from(document.querySelectorAll(${JSON.stringify(selector)})).map((e) => e.textContent)`);
const knoppen = (p) => p.js(`Array.from(document.querySelectorAll('.vak-dicht .knop')).map((e) => e.firstChild.textContent)`);
const uitsteekt = (p) => p.js(`document.documentElement.scrollWidth > window.innerWidth || Array.from(document.querySelectorAll('.rol, .vak, .lijst, .kop')).some((e) => e.getClientRects().length && e.scrollWidth > e.clientWidth + 1)`);

// Het Word-bestand: klikken, wachten tot Chrome klaar is, en de bytes naast de export van de kern leggen.
async function downloadWord(cdp, p, naam, dossierTekst) {
  const klaar = new Promise((ok, mis) => {
    const t = setTimeout(() => mis(new Error('De download kwam niet klaar.')), 10000);
    cdp.luisteraars.push((m) => { if (m.method === 'Browser.downloadProgress' && m.params.state === 'completed') { clearTimeout(t); ok(); } });
  });
  await p.klik('#knop-word');
  await klaar;
  const bestand = Kern.exporteer(Kern.maakDocument(Kern.laad(dossierTekst)), 'docx');
  const pad = path.join(p.map, bestand.naam);
  toets(naam + ': het Word-bestand ' + bestand.naam + ' is gedownload en byte voor byte gelijk aan de export van de kern',
    fs.existsSync(pad) && Buffer.from(bestand.inhoud).equals(fs.readFileSync(pad)));
  if (fs.existsSync(pad)) fs.rmSync(pad);
}

// Wat het scherm bij een dossier toont, naast wat de kern voor dat dossier zegt.
async function controleerDossier(p, naam, dossierTekst) {
  const d = Kern.laad(dossierTekst), doc = Kern.maakDocument(d, { delen: [] }), blok = d.poort.redenen.filter((r) => r.blokkeert);
  toets(naam + ' ' + d.id + ': niveau en telling zijn die van de kern (SEAL-' + d.niveau.geldend + ', ' + doc.tellingen.zin + ')',
    (await tekst(p, '.niveau-zin')).startsWith('SEAL-' + d.niveau.geldend + '. ' + Kern.naslag().namen.niveau[d.niveau.geldend])
    && (await tekst(p, '#telling')) === doc.tellingen.zin && (await teksten(p, '#telling-uitleg li')).join('|') === doc.tellingen.uitleg.join('|'));
  const kantoor = (await opslag(p)).kantoor;
  const verwacht = d.wijzigingen.flatMap((w) => {
    const zaak = kantoor.zaken.find((z) => z.id === w.zaakId);
    return zaak?.besluit?.uitkomst === 'aangepast' ? (zaak.besluit.eis?.tekst || []) : [];
  });
  toets(naam + ' ' + d.id + ': dossiers tonen de vastgestelde tekst uit het besluit',
    JSON.stringify(await teksten(p, '.vastgestelde-tekst p')) === JSON.stringify(verwacht));
  const knop = await tekst(p, '#knop-definitief'), redenen = await teksten(p, '#redenen li');
  toets(naam + ' ' + d.id + ': de poort is die van de kern (' + (d.status === 'definitief' ? 'definitief' : d.poort.mag ? 'open' : 'dicht') + ')',
    d.status === 'definitief' ? knop === '' && redenen.length === 0 : d.poort.mag ? knop === 'Maak dossier definitief' && redenen.length === 0 : knop === '' && redenen.join('|') === blok.map((r) => r.tekst).join('|'),
    blok.map((r) => r.tekst).join(' ').slice(0, 110));
  toets(naam + ' ' + d.id + ': Word downloaden staat zichtbaar', await p.js(`!!(document.getElementById('knop-word') && document.getElementById('knop-word').getClientRects().length)`));
}

// ------------------------------------------------------------------------------------------ de standaardtaak
async function standaard(cdp, { naam, url, breedte, hoogte, toetsenbord, fotos }) {
  const context = await nieuweContext(cdp);
  const p = await nieuwePagina(cdp, context, url, { breedte, hoogte });
  const gekozen = () => p.js(`(document.querySelector('.rij[aria-current="true"]') || { getAttribute() { return null; } }).getAttribute('data-rij')`);

  const leeg = await opslag(p);
  toets(naam + ': de doorloop begint met een lege opslag', leeg.kantoor.zaken.length === 0 && Object.keys(leeg.dossiers).length === 0);
  toets(naam + ': de lege wachtrij biedt de voorbeeldzaken en het voorbeeld-Kantoor aan',
    (await tekst(p, '.detail h1')) === 'Nog geen zaken' && await p.js(`['voorbeeldzaken', 'voorbeeld-kantoor'].every((a) => { const k = document.querySelector('.detail [data-actie="' + a + '"]'); return k && k.getClientRects().length; })`));
  toets(naam + ': zonder voorbeelden staat er geen merk "Voorbeeld"', await p.js(`document.getElementById('merk-voorbeeld').getClientRects().length === 0`));
  toets(naam + ': de demo-actie is rustig, gemerkt en toegelicht',
    await tekst(p, '.demo .label') === 'demo' && await tekst(p, '.demo p.bij') === 'Een voorbeeldjurist keurt dan de bibliotheek goed. Geen echt besluit.' &&
    await p.js(`!!document.querySelector('.demo .knop.stil[data-actie="voorbeeld-kantoor"]')`));
  await p.lees('#detail'); p.toestand();
  if (fotos.start) await p.foto(fotos.start);

  await p.klik('.detail [data-actie="voorbeeldzaken"]');
  await p.wachtOp(`Opslag.leesKantoor().zaken.length > 0`, 'de voorbeeldzaken staan in de opslag');
  const begin = await opslag(p);
  // Dezelfde opbouw door de kern in Node, met het tijdstip dat het scherm gebruikte.
  const nu = new Date(Date.parse(begin.kantoor.zaken[0].besluit.door.wanneer) + Opbouw.voorsprong * 60000).toISOString();
  const kern = Opbouw.bouw(Kern, { vorm: 1, zaken: [], bibliotheek: {} }, nu);
  let kantoor = kern.kantoor;
  const dossiers = Object.fromEntries(kern.dossiers.map((d) => [d.id, d]));
  const open0 = begin.kantoor.zaken.filter((z) => z.status === 'open');
  toets(naam + ': precies zes open zaken in de gedeelde opslag, gelijk aan de kern in Node',
    open0.length === 6 && open0.map((z) => z.soort).join() === PLAN.map((s) => s.soort).join() && JSON.stringify(begin.kantoor) === JSON.stringify(kantoor), open0.map((z) => z.soort).join(' '));
  toets(naam + ': de drie voorbeelddossiers staan in de gedeelde opslag, gelijk aan de kern, en het huidige dossier is niet veranderd',
    Object.keys(begin.dossiers).sort().join() === Opbouw.dossiers.slice().sort().join() && Object.entries(dossiers).every(([id, d]) => begin.dossiers[id] === Kern.bewaar(d)) && begin.huidig === null);
  toets(naam + ': de zaken zijn als voorbeeld gemerkt en de knop "Laad zes voorbeeldzaken" is weg',
    await p.js(`document.getElementById('merk-voorbeeld').hidden === false && Array.from(document.querySelectorAll('.rij-soort')).filter((e) => e.textContent.includes('voorbeeld')).length === 7 && !document.querySelector('[data-actie="voorbeeldzaken"]')`));
  toets(naam + ': niets steekt uit (lijst)', !(await uitsteekt(p)));
  await p.lees('#lijst'); p.toestand();

  for (let i = 0; i < PLAN.length; i++) {
    const stap = PLAN[i], zaak = kantoor.zaken.find((z) => z.id === open0[i].id), id = zaak.id;
    if (!toetsenbord && i === 0) await p.klik(`.rij[data-rij="${id}"]`);     // smal: daarna opent de volgende zaak vanzelf
    toets(naam + ': zaak ' + (i + 1) + ' is gekozen' + (i && toetsenbord ? ' en heeft na het vorige besluit de focus' : ''),
      (await gekozen()) === id && (!toetsenbord || await p.js(`document.activeElement.getAttribute('data-rij')`) === id));
    toets(naam + ': voortgang "zaak ' + (i + 1) + ' van 6"', (await tekst(p, '#voortgang')) === 'zaak ' + (i + 1) + ' van 6', await tekst(p, '#voortgang'));
    // Wat de jurist nodig heeft, zonder het dossier te openen.
    const waarom = await p.js(`document.getElementById('blok-waarom').textContent`), verschil = await p.js(`document.getElementById('blok-verschil').textContent`);
    if (zaak.herkomst.signaal) {
      const s = zaak.herkomst.signaal;
      toets(naam + ': zaak ' + (i + 1) + ' toont het signaal van Wetwacht en de tekst van de eis',
        [s.titel, s.vindplaats, s.datum, s.samenvatting].every((x) => waarom.includes(x)) && zaak.context.eisen[0].tekst.every((l) => verschil.includes(l)));
    } else {
      const c = zaak.context;
      toets(naam + ': zaak ' + (i + 1) + ' toont aankoop, organisatie, niveau en eistekst uit de zaak',
        [c.aankoop, c.organisatie, c.tendersoortNaam, 'SEAL-' + c.niveau].every((x) => waarom.includes(x))
        && (c.eisen[0] ? c.eisen[0].tekst.every((l) => l.split(/(?<=[.!?])\s+/).every((z) => verschil.includes(z.trim()))) : true));
    }
    if (zaak.soort === 'eis-weghalen') {
      const bron = Kern.kiesEisen({}, 2, kantoor.bibliotheek).find((e) => e.id === zaak.voorstel.eisIds[0]).bron;
      toets(naam + ': zaak ' + (i + 1) + ' toont de bron van de eis zoals de kern haar geeft', waarom.includes(bron), bron.slice(0, 80));
    }
    toets(naam + ': zaak ' + (i + 1) + ' (' + stap.soort + ') biedt precies wat de kern aanneemt', (await knoppen(p)).join() === stap.knoppen.join(), (await knoppen(p)).join(', '));
    toets(naam + ': niets steekt uit (zaak ' + (i + 1) + ')', !(await uitsteekt(p)));
    if (stap.soort === 'ter-kennisname') {
      p.telt = false; await p.toets('a'); await p.toets('t'); await p.toets('v'); p.telt = true;
      toets(naam + ': bij ter kennisname openen A, T en V niets', await p.js(`!document.getElementById('vak-reden')`));
      if (fotos.kennis) await p.foto(fotos.kennis);
    }
    await p.lees('#rol'); p.toestand();
    if (i === 0 && fotos.zaak) await p.foto(fotos.zaak);
    if (toetsenbord) await p.toets(stap.toets); else await p.klik('.vak-dicht .knop', stap.knop);
    await p.wachtOp(`!!document.getElementById('vak-reden')`, 'het besluitvak is open');
    p.toestand();
    toets(naam + ': het redenveld opent leeg met een lichtere plaatsaanduiding', await p.js(`(() => {
      const veld = document.getElementById('vak-reden');
      return veld.value === '' && veld.placeholder.startsWith('Bijvoorbeeld') &&
        getComputedStyle(veld, '::placeholder').color !== getComputedStyle(veld).color;
    })()`));
    if (i === 0) {
      p.telt = false;
      await p.js(`document.getElementById('vak-reden').focus()`);
      await p.typ('te kort');
      if (toetsenbord) await p.toets('Enter', { ctrl: true }); else await p.klik('#vak-leg');
      let weigering = '';
      try { Kern.besluitKantoor(kantoor, id, { uitkomst: stap.uitkomst, reden: 'te kort', eis: zaak.voorstel.eis, door: { wie: 'x', rol: 'kantoor', wanneer: '2026-12-10T09:00:00.000Z' } }); } catch (e) { weigering = e.message; }
      toets(naam + ': een te korte reden wordt geweigerd met de melding van de kern', weigering !== '' && (await tekst(p, '#fout-reden')) === weigering
        && (await opslag(p)).kantoor.zaken.find((z) => z.id === id).status === 'open', weigering);
      await p.js(`(() => { const v = document.getElementById('vak-reden'); v.select(); })()`);
      await p.stuur('Input.insertText', { text: '' });
      await p.js(`(() => { const v = document.getElementById('vak-reden'); v.value = ''; v.dispatchEvent(new Event('input')); document.getElementById(${JSON.stringify(stap.bewerk ? 'vak-tekst' : 'vak-reden')}).focus(); })()`);
      p.telt = true;
    }
    const bereikKeuze = await p.js(`!!document.querySelector('input[name="bereik"]')`);
    const verwacht = stap.soort === 'eis-toevoegen' || stap.soort === 'ter-kennisname';
    toets(naam + ': zaak ' + (i + 1) + ' (' + stap.uitkomst + ') ' + (verwacht ? 'laat het bereik kiezen' : 'biedt geen bereikkeuze die niets doet'), bereikKeuze === verwacht);
    let eis = null;
    if (stap.bewerk) {
      const basis = zaak.voorstel.eis || Kern.kiesEisen({}, 2, kantoor.bibliotheek).find((e) => e.id === zaak.voorstel.eisIds[0]);
      const leden = basis.tekst.slice();
      if (stap.bewerk.achteraan) {
        leden[leden.length - 1] += stap.bewerk.achteraan;
        await p.js(`(() => { const t = document.getElementById('vak-tekst'); t.focus(); t.setSelectionRange(t.value.length, t.value.length); })()`);
        p.maat.toetsen++;                                                 // de cursor naar het einde: één toets
        await p.typ(stap.bewerk.achteraan);
      } else {
        const n = leden.findIndex((l) => l.includes(stap.bewerk.zoek));
        leden[n] = leden[n].replace(stap.bewerk.zoek, stap.bewerk.door);
        const gevonden = await p.js(`(() => { const t = document.getElementById('vak-tekst'), i = t.value.indexOf(${JSON.stringify(stap.bewerk.zoek)}); if (i < 0) return false; t.focus(); t.setSelectionRange(i, i + ${stap.bewerk.zoek.length}); return true; })()`);
        if (!gevonden) throw new Error('De zin om te vervangen staat niet in de eistekst: ' + stap.bewerk.zoek);
        p.maat.klikken++;                                                 // de zin selecteren: één keer slepen
        await p.typ(stap.bewerk.door);
      }
      eis = { titel: basis.titel, tekst: leden, hoofdstuk: basis.hoofdstuk, bron: basis.bron };
      await p.wachtOp(`!!document.querySelector('#blok-verschil .zin.nieuw')`, 'het verschil toont de nieuwe zin');
      toets(naam + ': zaak ' + (i + 1) + ' toont het verschil per zin met woorden naast de kleur', (await teksten(p, '#blok-verschil .zin.nieuw .zin-woord')).includes('nieuw'));
      await p.klik('#vak-reden');
    } else await p.js(`document.getElementById('vak-reden').focus()`);
    await p.typ(stap.reden);
    toets(naam + ': zaak ' + (i + 1) + ' neemt de reden letterlijk over', await p.js(`document.getElementById('vak-reden').value`) === stap.reden);
    toets(naam + ': zaak ' + (i + 1) + ' toont geen oude foutmelding meer', (await tekst(p, '#fout-reden')) === '');
    await p.lees('#vak');
    if (i === 1 && fotos.vak) await p.foto(fotos.vak);
    if (toetsenbord) await p.toets('Enter', { ctrl: true }); else await p.klik('#vak-leg');
    await p.wachtOp(`Opslag.leesKantoor().zaken.find((z) => z.id === '${id}').status === 'besloten'`, 'zaak ' + id + ' is besloten');
    const stand = await opslag(p), wanneer = stand.kantoor.zaken.find((z) => z.id === id).besluit.door.wanneer;
    kantoor = Kern.besluitKantoor(kantoor, id, { uitkomst: stap.uitkomst, reden: stap.reden, bereik: 'alleen-deze-tender', eis,
      door: { wie: NAAM_KANTOOR, rol: 'kantoor', functie: 'jurist van het Kantoor', wanneer } });
    for (const k of Object.keys(dossiers)) dossiers[k] = Kern.verwerkBesluiten(dossiers[k], kantoor, wanneer);
    toets(naam + ': na besluit ' + (i + 1) + ' zijn Kantoor en dossiers in de opslag gelijk aan de kern',
      JSON.stringify(stand.kantoor) === JSON.stringify(kantoor) && Object.entries(dossiers).every(([k, d]) => stand.dossiers[k] === Kern.bewaar(d)) && stand.huidig === null);
  }

  toets(naam + ': geen besluit is eerder gedateerd dan zijn zaak', kantoor.zaken.every((z) => !z.besluit || z.besluit.door.wanneer >= z.herkomst.wanneer));
  await p.wachtOp(`!!document.querySelector('[data-dossier]')`, 'het overzicht van de dossiers');
  toets(naam + ': de wachtrij is leeg en de teller staat op nul', (await tekst(p, '#teller-open')) === '0');
  await p.lees('#rol'); p.toestand();

  if (toetsenbord) await p.toets('d'); else await p.klik('.tab[data-weergave="dossiers"]');
  for (const id of Object.keys(dossiers)) {
    if (id === DEFINITIEF) continue;
    p.telt = false;
    if (!toetsenbord && await p.js(`document.getElementById('werk').getAttribute('data-toon') === 'detail'`)) await p.klik('.terug');
    await p.klik(`.rij[data-rij="${id}"]`);
    await controleerDossier(p, naam, Kern.bewaar(dossiers[id]));
    toets(naam + ': niets steekt uit (dossier ' + id + ')', !(await uitsteekt(p)));
    if (fotos.dicht && !dossiers[id].poort.mag) await p.foto(fotos.dicht);
    if (!toetsenbord) await p.klik('.terug');
    p.telt = true;
  }
  await p.klik(`.rij[data-rij="${DEFINITIEF}"]`);
  await controleerDossier(p, naam, Kern.bewaar(dossiers[DEFINITIEF]));
  await p.lees('#rol'); p.toestand();
  await p.klik('#knop-definitief');
  await p.wachtOp(`Opslag.leesDossier('${DEFINITIEF}').status === 'definitief'`, 'het dossier is definitief');
  p.toestand();
  const na = await opslag(p), regel = JSON.parse(na.dossiers[DEFINITIEF]).logboek.at(-1);
  dossiers[DEFINITIEF] = Kern.maakDefinitief(dossiers[DEFINITIEF], { wie: NAAM_ORGANISATIE, rol: 'jurist', functie: 'jurist van de organisatie', wanneer: regel.wanneer });
  toets(naam + ': het definitieve dossier in de opslag is gelijk aan Kern.maakDefinitief met rol jurist', na.dossiers[DEFINITIEF] === Kern.bewaar(dossiers[DEFINITIEF]) && na.huidig === null);
  await controleerDossier(p, naam + ' (definitief)', na.dossiers[DEFINITIEF]);
  if (fotos.dossier) await p.foto(fotos.dossier);
  await downloadWord(cdp, p, naam, na.dossiers[DEFINITIEF]);
  p.telt = false;
  await p.klik('#knop-sjabloon');
  await p.wachtOp(`document.getElementById('sjabloon').open`, 'het sjabloon is open');
  toets(naam + ': het sjabloon in het venster is gelijk aan de export van de kern',
    await p.js(`document.getElementById('sjabloon-inhoud').srcdoc`) === Kern.exporteer(Kern.maakDocument(dossiers[DEFINITIEF]), 'html').inhoud);
  await p.js(`document.getElementById('sjabloon').close()`);
  p.telt = true;

  // Herladen: alles komt terug uit de gedeelde opslag.
  await p.stuur('Page.reload');
  await slaap(300);
  await p.wachtOp(`document.body && document.body.getAttribute('data-klaar') === 'ja'`, 'de pagina is herladen');
  toets(naam + ': na herladen staat alles er nog', (await tekst(p, '#teller-dossiers')) === '3' && (await tekst(p, '#teller-open')) === '0');
  toets(naam + ': geen fouten in de console en geen verzoeken naar buiten', p.fouten.length === 0 && p.buiten.length === 0, p.fouten.concat(p.buiten).join(' | ').slice(0, 300));
  await cdp.stuur('Target.disposeBrowserContext', { browserContextId: context.browserContextId });
  return p.maat;
}

// ------------------------------------------------------------------------------------------ het samenspel met de ambtenaar
const INSTUREN = (id, org, metEis) => `(() => {
  const door = { wie: 'A. Ambtenaar (proef)', rol: 'ambtenaar', wanneer: new Date().toISOString() };
  const invoer = JSON.parse(JSON.stringify(Kern.naslag().voorbeelden.find((v) => v.id === 'bag').invoer));
  invoer.organisatie = '${org}';
  let d = Kern.beginDossier(invoer, door, { id: '${id}', bibliotheekstand: Opslag.leesKantoor().bibliotheek });
  ${metEis ? `d = Kern.pasWijzigingToe(d, { soort: 'toevoegen', redenSoort: 'tenderspecifiek', reden: 'Proef: wij hebben een koppeling met de landelijke voorziening nodig.', door,
    eis: { titel: 'Koppeling met de landelijke voorziening', hoofdstuk: 'Specifiek voor deze tendersoort', bron: '', tekst: ['Leverancier levert de koppeling.'] } });` : ''}
  const r = Kern.stuurNaarKantoor(Opslag.leesKantoor(), { dossier: d, door });
  Opslag.schrijfKantoor(r.kantoor); Opslag.schrijfDossier(r.dossier);
})()`;

async function besluit(p, toets_, reden) {
  await p.js(`document.querySelector('.rij[aria-current="true"]').focus()`);
  await p.toets(toets_);
  await p.wachtOp(`!!document.getElementById('vak-reden')`, 'het besluitvak is open');
  await p.js(`document.getElementById('vak-reden').focus()`);
  await p.typ(reden);
  await p.toets('Enter', { ctrl: true });
}

async function samenspel(cdp, { naam, url, breedte, hoogte, fotos }) {
  const smal = breedte < 900;
  const context = await nieuweContext(cdp);
  const w = await nieuwePagina(cdp, context, url, { breedte, hoogte });           // de werkbank
  const a = await nieuwePagina(cdp, context, url, { breedte, hoogte });           // het tabblad van de ambtenaar
  w.telt = false; a.telt = false;
  await voor(w);
  await w.js(`window.nietHerladen = true`);
  const nietHerladen = () => w.js(`window.nietHerladen === true`);

  // Zonder Kantoor: de ambtenaar stuurt in, de zaak verschijnt vanzelf, niets is stilzwijgend rechtmatig.
  await a.js(INSTUREN('proef-een', 'Gemeente Proef', false));
  await w.wachtOp(`document.getElementById('teller-open').textContent === '1'`, 'de zaak uit het andere tabblad');
  toets(naam + ': een zaak uit een ander tabblad verschijnt zonder herladen', await nietHerladen() && (await w.js(`document.querySelectorAll('.rij[data-rij="z1"]').length`)) === 1);
  await w.klik('.tab[data-weergave="dossiers"]');
  if (smal) await w.klik('.rij[data-rij="proef-een"]');
  const wacht = await opslag(w);
  await controleerDossier(w, naam + ' (wacht op het Kantoor)', wacht.dossiers['proef-een']);
  toets(naam + ': de wachtstand heeft een actie naar de zaak en geen rode foutbalk',
    await w.js(`!!document.getElementById('knop-zaak') && document.getElementById('fout-definitief').textContent === '' && !document.querySelector('.status.af, .fout')`));
  // De voorbeeldzaken komen naast de echte zaak; er wordt niets over die zaak besloten.
  await w.klik('.tab[data-weergave="wachtrij"]');
  toets(naam + ': het scherm zegt vooraf dat er zonder beoordeelde bibliotheek ook een toets van eisen bij komt', (await tekst(w, '.lijst-actie .toelichting')).includes('toets van eisen'));
  await w.klik('.lijst-actie [data-actie="voorbeeldzaken"]');
  await w.wachtOp(`Opslag.leesKantoor().zaken.length > 1`, 'de voorbeeldzaken staan naast de echte');
  const naast = await opslag(w);
  toets(naam + ': voorbeeldzaken naast een echte zaak besluiten niets en verklaren niets rechtmatig',
    naast.kantoor.zaken.every((z) => z.status === 'open') && Object.keys(naast.kantoor.bibliotheek).length === 0 && naast.kantoor.zaken[0].herkomst.dossierId === 'proef-een' && naast.huidig === 'proef-een',
    naast.kantoor.zaken.length + ' open zaken');
  if (smal) await w.klik('.rij[data-rij="z1"]'); else await w.klik('.rij[data-rij="z1"]');
  await besluit(w, 'g', 'Proef: de eisen zijn getoetst en rechtmatig bevonden.');
  await w.wachtOp(`Opslag.leesKantoor().zaken[0].status === 'besloten'`, 'de toets van eisen is besloten');
  toets(naam + ': de ambtenaar ziet het besluit terug: de poort van het dossier is open', await a.js(`Opslag.leesDossier('proef-een').poort.mag === true && Opslag.huidig() === 'proef-een'`));
  await w.klik('.tab[data-weergave="dossiers"]');
  toets(naam + ': de tab Dossiers opent op het huidige dossier', await w.js(`document.querySelector('.rij[aria-current="true"]').getAttribute('data-rij')`) === 'proef-een');

  // Terug met een vraag, en het antwoord van de indiener.
  await w.klik('.tab[data-weergave="wachtrij"]');
  await a.js(INSTUREN('proef-twee', 'Provincie Proef', true));
  await w.wachtOp(`Opslag.leesKantoor().zaken.some((z) => z.herkomst.dossierId === 'proef-twee')`, 'de tweede zaak');
  const id = await w.js(`Opslag.leesKantoor().zaken.find((z) => z.herkomst.dossierId === 'proef-twee' && z.soort === 'eis-toevoegen').id`);
  await w.wachtOp(`!!document.querySelector('.rij[data-rij="${id}"]')`, 'de zaak staat in de lijst');
  if (smal && await w.js(`document.getElementById('werk').getAttribute('data-toon') === 'detail'`)) await w.klik('.terug');
  await w.klik(`.rij[data-rij="${id}"]`);
  await w.klik('.vak-dicht .knop', 'Terug met vraag');
  await w.js(`document.getElementById('vak-reden').focus()`);
  await w.typ('Met welke landelijke voorziening precies?');
  // Verandert er intussen iets in een ander tabblad, dan blijft wat u typte staan.
  await a.js(INSTUREN('proef-drie', 'Waterschap Proef', true));
  await w.wachtOp(`document.getElementById('teller-dossiers').textContent === '6'`, 'het derde dossier');
  toets(naam + ': een wijziging elders wist de getypte vraag niet en laat de focus staan',
    await w.js(`document.getElementById('vak-reden').value === 'Met welke landelijke voorziening precies?' && document.activeElement.id === 'vak-reden'`) && await nietHerladen());
  await w.klik('#vak-leg');
  await w.wachtOp(`(Opslag.leesKantoor().zaken.find((z) => z.id === '${id}').vragen || []).length === 1`, 'de vraag is bewaard');
  toets(naam + ': de vraag staat in de zaak en in het dossier; de zaak blijft open',
    await a.js(`(() => { const z = Opslag.leesKantoor().zaken.find((x) => x.id === '${id}'), d = Opslag.leesDossier('proef-twee');
      return z.status === 'open' && z.vragen[0].vraag === 'Met welke landelijke voorziening precies?' && !z.vragen[0].antwoord && d.kantoorvragen.length === 1 && !d.poort.mag; })()`));
  if (smal) await w.klik('.terug');
  await w.klik(`.rij[data-rij="${id}"]`);
  toets(naam + ': bij een open vraag staat "Wacht op antwoord" en kan er geen tweede vraag bij',
    (await tekst(w, '#blok-vragen')).includes('Wacht op antwoord') && (await knoppen(w)).join() === 'Goedkeuren,Afwijzen,Andere tekst', (await knoppen(w)).join(', '));
  await a.js(`(() => { const door = { wie: 'A. Ambtenaar (proef)', rol: 'ambtenaar', wanneer: new Date().toISOString() };
    const r = Kern.stuurNaarKantoor(Opslag.leesKantoor(), { dossier: Opslag.leesDossier('proef-twee'), door, antwoorden: [{ zaakId: '${id}', antwoord: 'Met de landelijke voorziening voor adressen en gebouwen.' }] });
    Opslag.schrijfKantoor(r.kantoor); Opslag.schrijfDossier(r.dossier); })()`);
  await w.wachtOp(`(document.getElementById('blok-vragen') || { textContent: '' }).textContent.includes('Met de landelijke voorziening voor adressen en gebouwen.')`, 'het antwoord in beeld');
  toets(naam + ': het antwoord van de indiener verschijnt bij de zaak zonder herladen', await nietHerladen());
  if (fotos.vraag) { await voor(w); await w.js(`document.getElementById('blok-vragen').scrollIntoView({ block: 'center' })`); await w.foto(fotos.vraag); }
  await besluit(w, 'g', 'Proef: met dit antwoord is de eis duidelijk.');
  await w.wachtOp(`Opslag.leesKantoor().zaken.find((z) => z.id === '${id}').status === 'besloten'`, 'de zaak is besloten');
  toets(naam + ': het besluit komt terug in het dossier van de ambtenaar', await a.js(`Opslag.leesDossier('proef-twee').wijzigingen[0].status === 'goedgekeurd' && !(Opslag.leesDossier('proef-twee').kantoorvragen || []).length`));
  // Schrijft een ander tabblad alleen het Kantoor, dan volgt het Word-bestand wat op het scherm staat.
  const z2 = await a.js(`(() => { const k = Opslag.leesKantoor(), z = k.zaken.find((x) => x.herkomst.dossierId === 'proef-drie' && x.soort === 'eis-toevoegen');
    Opslag.schrijfKantoor(Kern.besluitKantoor(k, z.id, { uitkomst: 'goedgekeurd', reden: 'Proef: akkoord vanuit een ander tabblad.', door: { wie: 'B. Jurist (proef)', rol: 'kantoor', wanneer: new Date().toISOString() } }));
    return z.id; })()`);
  await voor(w);
  await w.klik('.tab[data-weergave="dossiers"]');
  if (smal && await w.js(`document.getElementById('werk').getAttribute('data-toon') === 'detail'`)) await w.klik('.terug');
  await w.klik('.rij[data-rij="proef-drie"]');
  await w.wachtOp(`JSON.parse(Werkbank.getoond('proef-drie')).wijzigingen[0].status === 'goedgekeurd'`, 'het besluit ' + z2 + ' in beeld');
  const getoond = await w.js(`Werkbank.getoond('proef-drie')`);
  await controleerDossier(w, naam + ' (besluit elders)', getoond);
  await downloadWord(cdp, w, naam + ' (besluit elders)', getoond);

  toets(naam + ': geen fouten in de console en geen verzoeken naar buiten', w.fouten.concat(a.fouten, w.buiten, a.buiten).length === 0, w.fouten.concat(a.fouten).join(' | ').slice(0, 300));
  await cdp.stuur('Target.disposeBrowserContext', { browserContextId: context.browserContextId });

  // Het voorbeeld-Kantoor, alleen zolang het Kantoor leeg is.
  const vers = await nieuweContext(cdp);
  const v = await nieuwePagina(cdp, vers, url, { breedte, hoogte });
  v.telt = false;
  await v.klik('.detail [data-actie="voorbeeld-kantoor"]');
  toets(naam + ': "Gebruik het voorbeeld-Kantoor" zet het voorbeeld-Kantoor, gemerkt als voorbeeld, en verdwijnt daarna',
    await v.js(`Opslag.leesKantoor().voorbeeld === true && !document.querySelector('[data-actie="voorbeeld-kantoor"]') && document.getElementById('merk-voorbeeld').hidden === false && !!document.querySelector('.detail [data-actie="voorbeeldzaken"]')`));
  await cdp.stuur('Target.disposeBrowserContext', { browserContextId: vers.browserContextId });
}

// ------------------------------------------------------------------------------------------ uitvoeren
let chrome, server;
try {
  fs.mkdirSync(FOTOS, { recursive: true });
  server = await startServer();
  chrome = await startChrome();
  const cdp = new Cdp(chrome.ws); await cdp.open();
  const viaServer = 'http://127.0.0.1:' + server.address().port + '/schermen/werkbank/index.html';
  const viaBestand = pathToFileURL(path.join(HIER, 'index.html')).href;
  const BREED = { breedte: 1280, hoogte: 800 }, SMAL = { breedte: 390, hoogte: 844 };

  const maatBreed = await standaard(cdp, { ...BREED, naam: '1280 server', url: viaServer, toetsenbord: true,
    fotos: { start: '1-lege-wachtrij-1280.png', zaak: '2-zaak-1280.png', dicht: '6-dossier-nog-niet-1280.png', dossier: '4-dossier-definitief-1280.png' } });
  const maatSmal = await standaard(cdp, { ...SMAL, naam: '390 file://', url: viaBestand, toetsenbord: false, fotos: { vak: '5-besluitvak-390.png' } });
  await standaard(cdp, { ...BREED, naam: '1280 file://', url: viaBestand, toetsenbord: true, fotos: {} });
  await standaard(cdp, { ...SMAL, naam: '390 server', url: viaServer, toetsenbord: false, fotos: {} });
  await samenspel(cdp, { ...BREED, naam: 'samenspel 1280 server', url: viaServer, fotos: { vraag: '3-vraag-en-antwoord-1280.png' } });
  await samenspel(cdp, { ...SMAL, naam: 'samenspel 390 file://', url: viaBestand, fotos: {} });

  console.log('\nDe maat van de variant (standaardtaak: voorbeelden laden, 6 besluiten, dossier definitief, Word gedownload)');
  for (const [naam, m] of [['1280, toetsenbord', maatBreed], ['390, klikken', maatSmal]]) {
    console.log('  ' + naam + ': ' + m.toestanden + ' toestanden, ' + m.klikken + ' klikken, ' + m.toetsen + ' toetsaanslagen (waarvan ' + PLAN.reduce((t, s) => t + [...s.reden].length, 0) + ' voor de redenen), ' + m.woorden + ' woorden te lezen');
  }
} catch (fout) {
  console.error('\nDe doorloop kon niet draaien: ' + (fout.stack || fout));
  process.exitCode = 2;
} finally {
  if (chrome) { chrome.kind.kill(); await slaap(300); fs.rmSync(chrome.profiel, { recursive: true, force: true, maxRetries: 5 }); }
  if (server) server.close();
}
if (process.exitCode !== 2) {
  const mis = uitslag.filter((u) => !u.goed);
  console.log('\n' + (uitslag.length - mis.length) + ' van ' + uitslag.length + ' controles goed.');
  process.exitCode = mis.length ? 1 : 0;
}
