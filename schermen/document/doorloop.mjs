#!/usr/bin/env node
// Doorloopt de standaardtaak in headless Chrome, van een lege opslag tot de Word-download, op 1280×800 en
// 390×844, via file:// en via een lokale server. Controleert onderweg dat er geen consolefouten zijn en dat wat op het scherm staat gelijk is aan wat de
// kern voor dezelfde invoer teruggeeft (de kern draait hier nog een keer, in Node, met dezelfde stappen).
// Maakt schermfoto's en telt de maat van deze variant: toestanden, klikken, toetsaanslagen en woorden in beeld.
// Geen afhankelijkheden: Node 22 of nieuwer (globale WebSocket) en Google Chrome.
//
//   node schermen/document/doorloop.mjs                 alles, met schermfoto's in schermfotos/
//   node schermen/document/doorloop.mjs --chrome <pad>  ander pad naar Chrome
//   node schermen/document/doorloop.mjs --zonder-fotos  niets wegschrijven
//
// Exitcode 0: alles klopt. 1: minstens één controle faalt. 2: de test zelf kon niet draaien.

import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HIER = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HIER, '..', '..');
const FOTOS = path.join(HIER, 'schermfotos');
const args = process.argv.slice(2);
const CHROME = args.includes('--chrome') ? args[args.indexOf('--chrome') + 1] : '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const MET_FOTOS = !args.includes('--zonder-fotos');
const slaap = (ms) => new Promise((r) => setTimeout(r, ms));

// ------------------------------------------------------------------------------------------ Chrome en het protocol
const OPRUIMEN = [];
async function ruimOp() { for (const f of OPRUIMEN.reverse()) { try { await f(); } catch { /* opruimen mag falen */ } } OPRUIMEN.length = 0; }

async function startChrome() {
  if (!fs.existsSync(CHROME)) throw new Error('Chrome niet gevonden op ' + CHROME + '. Geef het pad mee met --chrome.');
  const profiel = fs.mkdtempSync(path.join(os.tmpdir(), 'doorloop-document-'));
  OPRUIMEN.push(() => fs.rmSync(profiel, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }));
  const kind = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + profiel, '--no-first-run', '--no-default-browser-check',
    '--disable-background-networking', '--disable-component-update', '--disable-sync', '--disable-extensions', '--mute-audio', '--hide-scrollbars',
    '--disable-features=Translate,MediaRouter,OptimizationHints', '--password-store=basic', '--use-mock-keychain', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  let fouttekst = '';
  kind.stderr.on('data', (d) => { fouttekst = (fouttekst + d).slice(-2000); });
  OPRUIMEN.push(() => new Promise((klaar) => { if (kind.exitCode != null) return klaar(); kind.once('exit', klaar); kind.kill('SIGTERM'); setTimeout(() => { try { kind.kill('SIGKILL'); } catch { /* al weg */ } klaar(); }, 3000); }));
  const bestand = path.join(profiel, 'DevToolsActivePort'), tot = Date.now() + 20000;
  while (Date.now() < tot) {
    if (kind.exitCode != null) throw new Error('Chrome stopte meteen:\n' + fouttekst);
    if (fs.existsSync(bestand)) {
      const [poort, wsPad] = fs.readFileSync(bestand, 'utf8').split('\n');
      if (poort && wsPad) return 'ws://127.0.0.1:' + poort.trim() + wsPad.trim();
    }
    await slaap(100);
  }
  throw new Error('Chrome gaf binnen 20 s geen DevTools-poort:\n' + fouttekst);
}

class Cdp {
  constructor(url) { this.url = url; this.id = 0; this.wacht = new Map(); this.luisteraars = []; }
  open() {
    return new Promise((ok, fout) => {
      this.ws = new WebSocket(this.url);
      this.ws.onopen = ok;
      this.ws.onerror = () => fout(new Error('Geen verbinding met Chrome.'));
      this.ws.onmessage = (ev) => {
        const m = JSON.parse(ev.data);
        if (m.id && this.wacht.has(m.id)) { const w = this.wacht.get(m.id); this.wacht.delete(m.id); m.error ? w.fout(new Error(m.error.message)) : w.ok(m.result); }
        else if (m.method) this.luisteraars.forEach((l) => l(m));
      };
    });
  }
  stuur(method, params, sessionId) {
    const id = ++this.id;
    return new Promise((ok, fout) => {
      const klok = setTimeout(() => { this.wacht.delete(id); fout(new Error('Chrome antwoordde niet binnen 30 s op ' + method + ' ' + JSON.stringify(params || {}).slice(0, 160))); }, 30000);
      this.wacht.set(id, { ok: (r) => { clearTimeout(klok); ok(r); }, fout: (e) => { clearTimeout(klok); fout(e); } });
      this.ws.send(JSON.stringify({ id, method, params: params || {}, sessionId }));
    });
  }
}

// Eén tabblad, met de handelingen van een gebruiker: klikken op een plek, typen, een toets indrukken.
class Tab {
  constructor(cdp, sessie) { this.cdp = cdp; this.sessie = sessie; this.fouten = []; this.telt = false; this.maat = { klikken: 0, toetsen: 0 }; }
  static async nieuw(cdp, breedte, hoogte) {
    const { targetId } = await cdp.stuur('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await cdp.stuur('Target.attachToTarget', { targetId, flatten: true });
    const tab = new Tab(cdp, sessionId);
    tab.doel = targetId;
    cdp.luisteraars.push((m) => {
      if (m.sessionId !== sessionId) return;
      if (m.method === 'Runtime.exceptionThrown') tab.fouten.push('uitzondering: ' + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text));
      if (m.method === 'Runtime.consoleAPICalled' && (m.params.type === 'error' || m.params.type === 'warning')) tab.fouten.push('console.' + m.params.type + ': ' + m.params.args.map((a) => a.value ?? a.description).join(' '));
      if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') tab.fouten.push('log: ' + m.params.entry.text + ' ' + (m.params.entry.url || ''));
    });
    await Promise.all([tab.s('Page.enable'), tab.s('Runtime.enable'), tab.s('Log.enable')]);
    await tab.s('Emulation.setDeviceMetricsOverride', { width: breedte, height: hoogte, deviceScaleFactor: 1, mobile: breedte < 600 });
    if (breedte < 600) await tab.s('Emulation.setTouchEmulationEnabled', { enabled: false });
    return tab;
  }
  s(method, params) { return this.cdp.stuur(method, params, this.sessie); }
  async js(expressie) {
    const r = await this.s('Runtime.evaluate', { expression: expressie, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error('In de pagina: ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text) + '\n' + expressie.slice(0, 200));
    return r.result.value;
  }
  async open(url) {
    await this.s('Page.navigate', { url });
    const tot = Date.now() + 15000;
    while (Date.now() < tot) {
      if (await this.js('document.readyState === "complete" && document.body && document.body.getAttribute("data-klaar")').catch(() => null)) return;
      await slaap(50);
    }
    throw new Error('De pagina werd niet klaar: ' + url);
  }
  // Wacht tot de pagina klaar is met tekenen. Chrome opent soms zelf een ander tabblad; dan komt dit tabblad weer naar voren.
  async rust() {
    await this.js('new Promise((r) => setTimeout(r, 50))');
    if (await this.js('document.hidden')) { await this.s('Page.bringToFront'); await this.js('new Promise((r) => setTimeout(r, 80))'); }
  }
  // Het midden van het eerste zichtbare element dat past; schuift het eerst in beeld.
  async plekVan(selector) {
    const p = await this.js(`(() => {
      const el = [...document.querySelectorAll(${JSON.stringify(selector)})].find((e) => e.getClientRects().length);
      if (!el) return null;
      el.scrollIntoView({ block: 'center' });
      const r = el.getBoundingClientRect();
      return { x: r.left + Math.min(r.width / 2, 200), y: r.top + r.height / 2 };
    })()`);
    if (!p) throw new Error('Niet gevonden of niet zichtbaar: ' + selector);
    return p;
  }
  async klik(selector) {
    const p = await this.plekVan(selector);
    await this.s('Input.dispatchMouseEvent', { type: 'mouseMoved', x: p.x, y: p.y });
    await this.s('Input.dispatchMouseEvent', { type: 'mousePressed', x: p.x, y: p.y, button: 'left', clickCount: 1 });
    await this.s('Input.dispatchMouseEvent', { type: 'mouseReleased', x: p.x, y: p.y, button: 'left', clickCount: 1 });
    if (this.telt) this.maat.klikken++;
    await this.rust();
  }
  async typ(selector, tekst) {
    await this.klik(selector);
    await this.s('Input.insertText', { text: tekst });
    if (this.telt) this.maat.toetsen += tekst.length;
    await this.rust();
  }
  async toets(key, code, keyCode) {
    const basis = { key, code, windowsVirtualKeyCode: keyCode, nativeVirtualKeyCode: keyCode };
    await this.s('Input.dispatchKeyEvent', { type: 'rawKeyDown', ...basis });
    if (key === 'Enter') await this.s('Input.dispatchKeyEvent', { type: 'char', text: '\r', ...basis });
    await this.s('Input.dispatchKeyEvent', { type: 'keyUp', ...basis });
    if (this.telt) this.maat.toetsen++;
    await this.rust();
  }
  // Een keuzelijst: openen en een optie kiezen telt als twee klikken.
  async kies(selector, waarde) {
    await this.js(`(() => { const s = document.querySelector(${JSON.stringify(selector)}); s.focus(); s.value = ${JSON.stringify(waarde)}; s.dispatchEvent(new Event('change', { bubbles: true })); })()`);
    if (this.telt) this.maat.klikken += 2;
    await this.rust();
  }
  async foto(naam) {
    if (!MET_FOTOS) return;
    await this.rust();
    const { data } = await this.s('Page.captureScreenshot', { format: 'png' });
    fs.mkdirSync(FOTOS, { recursive: true });
    fs.writeFileSync(path.join(FOTOS, naam + '.png'), Buffer.from(data, 'base64'));
  }
}

// ------------------------------------------------------------------------------------------ meten in de pagina
// Woorden in beeld: elke zichtbare tekst binnen het venster, één keer geteld over de hele taak. Tekst die alleen
// een schermlezer krijgt telt niet; van een afgekapte alinea telt het deel dat zichtbaar is.
// Geeft twee getallen: alles, en alles behalve de eistekst zelf (de leden van de eisen in het document en het sjabloon).
// Het tweede is wat iemand leest om het scherm te bedienen; de eistekst is het contract dat in beeld staat.
const TEL_WOORDEN = `(() => {
  const gezien = window.__gezien || (window.__gezien = new Set());
  let n = 0, buiten = 0;
  const tel = (tekst, deel, eistekst) => { tekst = tekst.trim(); if (!tekst || gezien.has(tekst)) return; gezien.add(tekst); const w = Math.round(tekst.split(/\\s+/).length * deel); n += w; if (!eistekst) buiten += w; };
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) {
    const t = w.currentNode, el = t.parentElement;
    if (!t.nodeValue.trim() || !el || el.closest('script,style,.sr,[hidden],option,textarea')) continue;
    if (getComputedStyle(el).visibility === 'hidden') continue;
    const r = document.createRange(); r.selectNodeContents(t);
    const b = r.getBoundingClientRect();
    if (!b.width || !b.height || b.bottom <= 0 || b.top >= innerHeight) continue;
    const kort = el.closest('.kort, .stand-zin'), kb = kort ? kort.getBoundingClientRect() : null;
    tel(t.nodeValue, kb && b.height > kb.height + 2 ? kb.height / b.height : 1, !!el.closest('.eis-lijf > p, .eis-lijf > .leden, #a4 .leden'));
  }
  document.querySelectorAll('input:not([type=radio]):not([type=checkbox]), textarea, select').forEach((v) => {
    const b = v.getBoundingClientRect();
    if (!b.width || b.bottom <= 0 || b.top >= innerHeight) return;
    tel(v.tagName === 'SELECT' ? (v.selectedOptions[0] ? v.selectedOptions[0].textContent : '') : (v.value || v.placeholder || ''), 1, false);
  });
  return { alles: n, buiten };
})()`;

// Contrast van elke zichtbare tekst tegen zijn achtergrond (doorschijnende vlakken worden gemengd). Geeft wat onder 4,5:1 zit.
const CONTRAST = `(() => {
  const kleur = (s) => { const m = /rgba?\\(([^)]+)\\)/.exec(s); if (!m) return [0, 0, 0, 1]; const p = m[1].split(/[ ,\\/]+/).filter(Boolean).map(Number); return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]; };
  const meng = (v, a) => [0, 1, 2].map((i) => v[i] * v[3] + a[i] * (1 - v[3])).concat([1]);
  const lum = (c) => { const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  const achter = (el) => { const lagen = []; for (let e = el; e; e = e.parentElement) { const c = kleur(getComputedStyle(e).backgroundColor); if (c[3] > 0) { lagen.push(c); if (c[3] === 1) break; } } let uit = [255, 255, 255, 1]; lagen.reverse().forEach((c) => { uit = meng(c, uit); }); return uit; };
  const slecht = [], gehad = new Set();
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) {
    const el = w.currentNode.parentElement;
    if (!w.currentNode.nodeValue.trim() || !el || gehad.has(el) || el.closest('script,style,.sr,[hidden],option') || !el.getClientRects().length) continue;
    gehad.add(el);
    const bg = achter(el), fg = meng(kleur(getComputedStyle(el).color), bg), a = lum(fg), b = lum(bg);
    const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    if (ratio < 4.5) slecht.push(ratio.toFixed(2) + ' ' + el.tagName + '.' + el.className + ' "' + el.textContent.trim().slice(0, 30) + '"');
  }
  return slecht;
})()`;

// ------------------------------------------------------------------------------------------ controles
const uitslag = [];
function controle(naam, goed, detail) {
  uitslag.push({ naam, goed: !!goed, detail });
  console.log((goed ? '  PASS  ' : '  FAIL  ') + naam + (!goed && detail ? '\n          ' + String(detail).slice(0, 600) : ''));
}
// Vergelijkt zonder op de volgorde van sleutels te letten (bewaar zet ze vast, de kern in het geheugen niet).
const vast = (x) => JSON.stringify(x, (_, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort()) : v));
const gelijk = (a, b) => vast(a) === vast(b);
const NU = () => new Date().toISOString();

// Wat het scherm toont, uit de pagina gelezen; dossier en Kantoor uit de gedeelde opslag.
const LEES_SCHERM = `(() => {
  const t = (s, binnen) => { const e = (binnen || document).querySelector(s); return e ? e.textContent.trim().replace(/\\s+/g, ' ') : null; };
  const lijst = (s) => [...document.querySelectorAll(s)].map((e) => e.textContent.trim().replace(/\\s+/g, ' '));
  const id = Opslag.huidig();
  return {
    stempel: t('#balk .stempel'), zin: t('#stand-zin'), niveau: t('#niveau .groot'), uitleg: lijst('#niveau .uitleg li'), voorlopig: t('#voorlopig'),
    telling: t('#telling-zin'), tellingUitleg: lijst('#telling-uitleg li'), wacht: t('#wachtstand'),
    gekozen: [...document.querySelectorAll('#eisen .eis[data-stand="gekozen"]')].map((e) => [e.dataset.eis, t('.nr', e)]),
    weg: [...document.querySelectorAll('#eisen .eis[data-stand="weg"]')].map((e) => e.dataset.eis),
    afwijkingen: document.querySelectorAll('[data-afwijking]').length,
    breedte: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth, innerWidth),
    d: id ? JSON.parse(Kern.bewaar(Opslag.leesDossier(id))) : null, kantoor: Opslag.leesKantoor(),
  };
})()`;

// Vangt het bestand op dat de pagina aanbiedt (headless Chrome blijft hangen op een echte download).
const VANG_DOWNLOAD = `(() => { window.__bestand = null; if (window.__vangt) return; window.__vangt = true;
  const maak = URL.createObjectURL; URL.createObjectURL = (b) => { window.__blob = b; return maak.call(URL, b); };
  const klik = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () {
    if (!this.hasAttribute('download')) return klik.call(this);
    const naam = this.download; window.__blob.arrayBuffer().then((a) => { window.__bestand = { naam, bytes: Array.from(new Uint8Array(a)) }; }); }; })()`;

const ROOD = `[...document.querySelectorAll('#balk *, #wachtstand, #wachtstand *, #sjabloon .melding')].filter((e) => {
  const s = getComputedStyle(e); return [s.color, s.backgroundColor, s.borderLeftColor].some((c) => /rgba?\\(162, 53, 68/.test(c) && !/, 0\\)$/.test(c)) && e.getClientRects().length; }).length`;

const sjabloonJs = `(() => ({ stempel: document.querySelector('#a4 .stempel').textContent, titel: document.querySelector('#a4 h1').textContent,
  eisen: [...document.querySelectorAll('#a4 article[data-eis]')].map((e) => ({ id: e.dataset.eis, nummer: e.querySelector('.nr').textContent, leden: [...e.querySelectorAll('.leden > li')].map((l) => l.textContent) })),
  onderteken: document.querySelector('#a4 [data-deel="ondertekening"]')?.textContent || '' }))()`;

// Alle tekst uit de blokken van een deel van het document van de kern.
const teksten = (deel) => deel.blokken.flatMap((b) => b.tekst ? [b.tekst] : b.rijen ? b.rijen.flat().filter(Boolean) : b.punten || []);
const kernEisen = (doc) => doc.delen.find((x) => x.soort === 'eisen').blokken.filter((b) => b.soort === 'eis').map((b) => b.eis);

async function maakTab(cdp, breedte, hoogte, url) {
  const tab = await Tab.nieuw(cdp, breedte, hoogte);
  tab.verzoeken = [];
  cdp.luisteraars.push((m) => { if (m.sessionId === tab.sessie && m.method === 'Network.requestWillBeSent') tab.verzoeken.push(m.params.request.url); });
  await tab.s('Network.enable');
  await tab.open(url);
  return tab;
}
async function sluit(cdp, tab) { await cdp.stuur('Target.closeTarget', { targetId: tab.doel }); }
// Een leeg begin: gedeelde opslag en schermvoorkeur weg.
async function vers(tab, url) { await tab.js('Opslag.wis(); localStorage.clear(); delete window.__gezien'); await tab.open(url); }
const scherm = (tab) => tab.js(LEES_SCHERM);

// Wacht tot iets waar is, in plaats van een vaste pauze (andere processen kunnen Chrome vertragen).
async function tot(tab, expressie, wat) {
  const eind = Date.now() + 10000;
  while (Date.now() < eind) { if (await tab.js(expressie)) return; await slaap(50); }
  throw new Error('Gewacht en niet gezien: ' + wat);
}
const STAND = 'Kern.bewaar(Opslag.leesDossier(Opslag.huidig()))';

// Wat het scherm toont naast wat de kern voor hetzelfde dossier teruggeeft.
function zelfde(Kern, naam, s, k, breedte) {
  const doc = Kern.maakDocument(s.d);
  controle(naam + ': niveau is dat van de kern (SEAL-' + k.niveau.geldend + ') voor dezelfde invoer', s.niveau === 'SEAL-' + k.niveau.geldend && gelijk(s.uitleg, k.niveau.uitleg) && gelijk(s.d.invoer, k.invoer), s.niveau + ' ' + JSON.stringify(s.d.invoer));
  controle(naam + ': de telling is letterlijk die van de kern ("' + doc.tellingen.zin + '")', s.telling === Kern.maakDocument(k).tellingen.zin && s.telling === doc.tellingen.zin && gelijk(s.tellingUitleg, doc.tellingen.uitleg), s.telling);
  controle(naam + ': eisen in de volgorde, met nummer en tekst van de kern', gelijk(s.gekozen, kernEisen(doc).map((e) => [e.id, e.nummer])) && s.afwijkingen === 0, s.gekozen.length + ' op het scherm, ' + s.afwijkingen + ' afwijkingen');
  const eerste = k.poort.redenen.find((r) => r.blokkeert);
  controle(naam + ': poort en stempel zijn die van de kern', s.d.poort.mag === k.poort.mag && gelijk(s.d.poort.redenen.map((r) => r.tekst), k.poort.redenen.map((r) => r.tekst)) && (!eerste || s.zin.includes(eerste.tekst)) && s.stempel === doc.stempel, s.zin);
  controle(naam + ': niets steekt buiten het venster', s.breedte <= breedte, s.breedte + ' > ' + breedte);
}

const TAAK = {
  naam: 'Zaaksysteem', organisatie: 'Gemeente Voorbeeld',
  weghalen: 'Dit staat al in onze inkoopvoorwaarden.',
  toevoegen: { hoofdstuk: 'Gegevens', titel: 'Opslag in Nederland', tekst: 'Leverancier slaat alle Gegevens op in Nederland.', reden: 'De gemeenteraad heeft dit bij motie gevraagd.' },
  besluit: 'Getoetst aan de bronnen.', vraag: 'Staat dit niet al in de verwerkersovereenkomst?', antwoord: 'Nee, daar staat alleen de Europese Unie.',
  aftekenaar: 'A. de Vries',
};

// ------------------------------------------------------------------------------------------ de standaardtaak
// Van een lege opslag tot de download van het Word-bestand. Geeft de maat terug.
async function standaardtaak(cdp, Kern, breedte, hoogte, url, hoe, foto) {
  console.log('\n' + breedte + '×' + hoogte + ' via ' + hoe);
  const tab = await maakTab(cdp, breedte, hoogte, url);
  await vers(tab, url);
  const wie = (rol) => ({ wie: 'Doorloop', rol, wanneer: NU() });
  const N = Kern.naslag(), begrip = (id) => N.begrippen.find((b) => b.id === id);
  let k = Kern.beginDossier({}, wie('ambtenaar'), { id: 'doorloop' });
  let woorden = 0, bediening = 0, toestanden = 0;
  const moment = async (naam) => {
    toestanden++; const w = await tab.js(TEL_WOORDEN); woorden += w.alles; bediening += w.buiten;
    if (naam) await foto(tab, naam);
  };
  tab.telt = true;
  await moment('eerste-seconde');
  if (breedte === 390) {
    controle('de reden krijgt drie regels op de telefoon en Alle redenen blijft zichtbaar', await tab.js(`(() => {
      const zin = document.getElementById('stand-zin'), link = document.querySelector('[data-f="b-redenen"]');
      const stijl = getComputedStyle(zin);
      return stijl.webkitLineClamp === '3' && zin.clientHeight >= Math.floor(3 * parseFloat(stijl.lineHeight)) &&
        link.textContent === 'Alle redenen' && link.getClientRects().length > 0;
    })()`));
  }
  let s = await scherm(tab);
  controle('begin: lege opslag, SEAL-' + k.niveau.geldend + ' voorlopig, en het document zegt dat het strengste geldt', s.d === null && s.niveau === 'SEAL-' + k.niveau.geldend && s.voorlopig === Kern.maakDocument(k).delen[0].blokken.find((b) => b.soort === 'melding' && b.ernst === 'let-op').tekst, s.voorlopig);
  const knoppen = await tab.js(`['[data-f="b-word"]', '[data-f="b-druk"]'].map((q) => { const r = document.querySelector(q).getBoundingClientRect(); return r.width > 0 && r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth; })`);
  controle('Word en Afdrukken staan meteen zichtbaar bovenaan', knoppen[0] && knoppen[1], JSON.stringify(knoppen));
  controle('niets rood in de balk bij het begin', (await tab.js(ROOD)) === 0);

  // de vragen
  await tab.typ('#inv-naam', TAAK.naam);
  await tab.toets('Tab', 'Tab', 9);
  await tab.s('Input.insertText', { text: TAAK.organisatie }); tab.maat.toetsen += TAAK.organisatie.length;
  const v = Kern.stelVoor(TAAK.naam + '. ');
  await tab.klik('[data-f="neem-over"]');
  await tab.klik('#geg-persoonsgegevens label:nth-child(1)');
  await tab.klik('#geg-identificatienummer label:nth-child(1)');
  await tab.klik('#geg-staatsgeheim label:nth-child(3)');                    // "weet ik niet" is een gewoon antwoord
  for (const deel of [{ naam: TAAK.naam }, { organisatie: TAAK.organisatie }, { tendersoort: v.tendersoorten[0].id }, { gegevens: { persoonsgegevens: 'ja' } }, { gegevens: { identificatienummer: 'ja' } }, { gegevens: { staatsgeheim: 'weet-ik-niet' } }]) k = Kern.wijzigInvoer(k, deel, wie('ambtenaar'));
  s = await scherm(tab);
  const melding = await tab.js('document.querySelector("#geg-staatsgeheim .melding")?.textContent || ""');
  controle('"weet ik niet": het niveau blijft streng (SEAL-' + k.niveau.geldend + ' voorlopig) en de kern zegt erbij waarom', k.niveau.voorlopig && s.niveau === 'SEAL-' + k.niveau.geldend && !!s.voorlopig && melding.includes(k.niveau.meldingen.find((m) => m.veld === 'gegevens.staatsgeheim').tekst), melding);
  const voor = s.d;
  await tab.klik('#geg-staatsgeheim label:nth-child(2)');
  const verschil = await tab.js('document.querySelector("#niveau .verschil")?.textContent || ""');
  controle('na een antwoord staat erbij wat er veranderde, in de zin van Kern.verschil', verschil.includes(Kern.verschil(voor, (await scherm(tab)).d).zin), verschil);
  await tab.klik('[data-f="rest-nee"]');
  k = Kern.wijzigInvoer(k, { gegevens: { staatsgeheim: 'nee' } }, wie('ambtenaar'));
  const rest = {}; N.gegevenssoorten.forEach((g) => { if (k.invoer.gegevens[g.id] == null) rest[g.id] = 'nee'; });
  k = Kern.wijzigInvoer(k, { gegevens: rest }, wie('ambtenaar'));
  await moment('vragen-en-niveau');
  s = await scherm(tab);
  zelfde(Kern, 'na de vragen', s, k, breedte);

  // het niveau in gewone taal, de uitleg één klik diep
  const dragers = await tab.js('[...document.querySelectorAll("#kop .geg")].filter((g) => g.querySelector(".bepaalt")).map((g) => g.id)');
  const volgensKern = k.niveau.bepaaldDoor.filter((x) => x.veld.startsWith('gegevens.')).map((x) => 'geg-' + x.veld.slice(9));
  const regel = await tab.js('document.querySelector("#niveau .dragers")?.textContent || ""');
  controle('waarom dit niveau: de antwoorden uit niveau.bepaaldDoor staan erbij', gelijk(dragers.sort(), volgensKern.sort()) && k.niveau.bepaaldDoor.every((x) => regel.includes(x.label)), regel + ' | ' + dragers);
  tab.telt = false;                                  // uitleg openen is controle, geen deel van de taak
  await tab.klik('[data-f="p-niveau"]');
  const inBeeld = await tab.js('(() => { const p = document.getElementById("paneel").getBoundingClientRect(); return p.top < innerHeight - 40 && p.bottom > 0; })()');
  if (breedte >= 860) controle('"Hoe is dit berekend?" opent in beeld', inBeeld);
  await tab.klik('[data-f="begrip-seal"]');
  const seal = await tab.js('document.getElementById("niveau").textContent');
  await tab.klik('[data-f="begrip-seal"]');
  for (const id of ['k', 'd']) await tab.klik('[data-f="begrip-' + id + '"]');
  await tab.js('document.getElementById("paneel").scrollIntoView({ block: "start" })');
  const uitleg = await tab.js('({ niveau: document.getElementById("niveau").textContent, soort: document.getElementById("inv-soort").selectedOptions[0].textContent })');
  controle('K, D en SEAL in gewone taal, met uitleg en bron van de kern één klik diep', seal.includes(begrip('seal').uitleg) && ['k', 'd'].every((id) => uitleg.niveau.includes(begrip(id).uitleg) && uitleg.niveau.includes(begrip(id).bron)) && uitleg.niveau.includes(N.namen.k[k.niveau.K]) && uitleg.niveau.includes(N.namen.d[k.niveau.D]), uitleg.niveau.slice(0, 200));
  controle('de soort inkoop staat er met zijn gewone naam', uitleg.soort === N.tendersoorten.find((t) => t.id === k.invoer.tendersoort).kort, uitleg.soort);
  await moment('niveau-uitgelegd');
  await tab.klik('[data-f="p-niveau"]');
  tab.telt = true;

  // een eis weghalen en een eis toevoegen
  const gewoon = [...k.eisen].reverse().find((e) => e.status === 'gekozen' && e.regel === 'R-GEKOZEN' && e.hoofdstuk === TAAK.toevoegen.hoofdstuk);
  tab.telt = false;
  await tab.klik('[data-f="waarom-' + gewoon.id + '"]');
  tab.telt = true;
  const paneel = await tab.js('document.querySelector("#eis-' + gewoon.id + ' #paneel")?.textContent || ""');
  controle('"Waarom" toont reden en bron van de kern', paneel.includes(gewoon.reden) && paneel.includes(gewoon.bron), paneel.slice(0, 200));
  await tab.klik('[data-f="weg-' + gewoon.id + '"]');
  await tab.typ('#eis-' + gewoon.id + ' #f-reden', TAAK.weghalen);
  await tab.klik('#eis-' + gewoon.id + ' [data-f="form-doe"]');
  k = Kern.pasWijzigingToe(k, { soort: 'weghalen', eisId: gewoon.id, redenSoort: 'tenderspecifiek', reden: TAAK.weghalen, door: wie('ambtenaar') });
  const hoofdstuk = '[data-hoofdstuk="' + TAAK.toevoegen.hoofdstuk + '"]';
  await tab.klik(hoofdstuk + ' .toevoeg');
  await tab.typ('#f-titel', TAAK.toevoegen.titel);
  await tab.typ('#f-tekst', TAAK.toevoegen.tekst);
  await tab.typ(hoofdstuk + ' #f-reden', TAAK.toevoegen.reden);
  await tab.klik(hoofdstuk + ' [data-f="form-doe"]');
  k = Kern.pasWijzigingToe(k, { soort: 'toevoegen', redenSoort: 'tenderspecifiek', reden: TAAK.toevoegen.reden, door: wie('ambtenaar'), eis: { titel: TAAK.toevoegen.titel, tekst: [TAAK.toevoegen.tekst], hoofdstuk: TAAK.toevoegen.hoofdstuk, bron: '' } });
  const nieuw = k.eisen.find((e) => e.herkomst === 'toegevoegd');
  await moment();
  s = await scherm(tab);
  controle('weggehaald is doorgestreept en niet gewist; toegevoegd staat in zijn hoofdstuk', gelijk(s.weg, [gewoon.id]) && s.gekozen.some((x) => x[0] === nieuw.id), JSON.stringify(s.weg));

  // naar het Kantoor: een rustige wachtstand met één actie
  await tab.klik('[data-f="b-kantoor"]');
  const wacht = await tab.js('({ tekst: document.getElementById("wachtstand").textContent, acties: [...document.querySelectorAll("#wachtstand .knop")].map((e) => e.textContent), demo: !!document.querySelector("#wachtstand .demo") })');
  const nietRm = k.poort.redenen.find((r) => r.code === 'eis-niet-rechtmatig');
  controle('beginstand: rustige wachtstand met de zin van de kern, één actie en één gemerkte demo-actie, niets rood', wacht.tekst.includes('Het Kantoor heeft deze eisen nog niet beoordeeld') && wacht.tekst.includes(nietRm.tekst) && gelijk(wacht.acties, ['Naar het Kantoor sturen']) && wacht.demo && (await tab.js(ROOD)) === 0, JSON.stringify(wacht).slice(0, 300));
  await moment('wacht-op-kantoor');
  const proef = Kern.stuurNaarKantoor(null, { dossier: k, door: wie('ambtenaar') });
  await tab.klik('[data-f="stuur"]');
  k = proef.dossier;
  s = await scherm(tab);
  const na = await tab.js('({ zaken: [...document.querySelectorAll("#bij-kantoor .zaak")].map((e) => e.dataset.status), link: document.querySelector("#wachtstand a.knop")?.getAttribute("href"), demo: !!document.querySelector("#wachtstand .demo") })');
  controle('verstuurd: zaken in de gedeelde opslag, met status; de ene actie is nu de link naar de werkbank; geen demo-actie meer', gelijk(s.kantoor.zaken.map((z) => [z.soort, z.status]), proef.kantoor.zaken.map((z) => [z.soort, z.status])) && gelijk(na.zaken, proef.kantoor.zaken.map((z) => z.status)) && na.link === '../werkbank/index.html' && !na.demo, JSON.stringify(na));
  const kennisname = proef.kantoor.zaken.find((z) => z.soort === 'ter-kennisname');
  controle('een zaak ter kennisname toont dat de eis al weg is', await tab.js(`(() => {
    const zaak = document.getElementById('zaak-' + ${JSON.stringify(kennisname.id)});
    return zaak.querySelector('.melding-kennisname')?.textContent === 'Ter kennisname gestuurd; de eis is al weg.' &&
      !zaak.querySelector('.merk.wacht');
  })()`));
  zelfde(Kern, 'bij het Kantoor', s, k, breedte);
  await moment();

  // het Word-bestand
  await tab.js(VANG_DOWNLOAD);
  await tab.klik('[data-f="b-word"]');
  await tot(tab, '!!window.__bestand', 'het Word-bestand');
  const bestand = await tab.js('window.__bestand');
  s = await scherm(tab);
  const verwacht = Kern.exporteer(Kern.maakDocument(s.d), 'docx');
  controle('Word: de download is het docx-bestand dat de kern van dit dossier maakt (' + verwacht.naam + ')', bestand && bestand.naam === verwacht.naam && bestand.bytes[0] === 0x50 && bestand.bytes[1] === 0x4b && Buffer.from(bestand.bytes).equals(Buffer.from(verwacht.inhoud)), bestand ? bestand.naam + ' ' + bestand.bytes.length + ' / ' + verwacht.inhoud.length : 'geen bestand');
  const maat = { breedte, toestanden, klikken: tab.maat.klikken, toetsen: tab.maat.toetsen, woorden, woordenZonderEistekst: bediening };
  tab.telt = false;

  // niets rood: ook niet in de lijst met redenen en bovenaan het sjabloon
  await tab.klik('[data-f="b-redenen"]');
  const roodRedenen = await tab.js(ROOD);
  await tab.klik('[data-f="b-redenen"]');
  await tab.klik('[data-f="b-sjabloon"]');
  const roodSjabloon = await tab.js(ROOD), meldingen = await tab.js('document.querySelectorAll("#sjabloon .melding").length');
  await tab.klik('[data-f="s-terug"]');
  controle('niets rood in "Alle redenen" en in het sjabloon', roodRedenen === 0 && roodSjabloon === 0 && meldingen > 0, JSON.stringify([roodRedenen, roodSjabloon, meldingen]));

  const slecht = await tab.js(CONTRAST);
  controle('contrast: alle zichtbare tekst haalt 4,5:1', slecht.length === 0, slecht.slice(0, 6).join(' | '));
  const buiten = tab.verzoeken.filter((u) => !/^(file:|data:|blob:|http:\/\/127\.0\.0\.1)/.test(u) || /bronnen\.js/.test(u));
  controle('geen verzoeken naar buiten en geen bronnen.js', buiten.length === 0 && tab.verzoeken.length > 0, buiten.join(' '));
  controle('geen consolefouten (' + breedte + ', ' + hoe + ')', tab.fouten.length === 0, tab.fouten.join(' | '));
  return { tab, maat, k, nieuw, gewoon };
}

// ------------------------------------------------------------------------------------------ na de taak: besluiten uit een ander tabblad, aftekenen, sjabloon
async function naDeTaak(cdp, Kern, breedte, url, vorige, foto) {
  const { tab, nieuw } = vorige;
  const ander = await maakTab(cdp, 1280, 800, url);                           // een tweede tabblad speelt de werkbank
  const zaakNieuw = (await scherm(tab)).d.wijzigingen.find((w) => w.soort === 'toevoegen').zaakId;
  const besluit = (id, uitkomst, reden) => ander.js(`Opslag.schrijfKantoor(Kern.besluitKantoor(Opslag.leesKantoor(), ${JSON.stringify(id)}, { uitkomst: ${JSON.stringify(uitkomst)}, reden: ${JSON.stringify(reden)}, door: { wie: 'J. Jurist', rol: 'kantoor', wanneer: new Date().toISOString() }, eis: null, bereik: 'alleen-deze-tender' }))`);
  await tab.s('Page.bringToFront');
  await besluit(zaakNieuw, 'terug-met-vraag', TAAK.vraag);
  await tot(tab, 'document.getElementById("zaak-' + zaakNieuw + '").textContent.includes(' + JSON.stringify(TAAK.vraag) + ')', 'de vraag van het Kantoor');
  const gevraagd = await tab.js('document.getElementById("zaak-' + zaakNieuw + '")?.textContent || ""');
  controle('een vraag van het Kantoor uit een ander tabblad komt vanzelf in beeld', gevraagd.includes(TAAK.vraag) && (await scherm(tab)).d.kantoorvragen?.length === 1, gevraagd.slice(0, 200));
  await tab.klik('[data-f="antwoord-' + zaakNieuw + '"]');
  await tab.typ('#zaak-' + zaakNieuw + ' #f-reden', TAAK.antwoord);
  await tab.klik('#zaak-' + zaakNieuw + ' [data-f="form-doe"]');
  let s = await scherm(tab);
  controle('de ambtenaar antwoordt; de vraag is weg en het antwoord staat bij de zaak', !s.d.kantoorvragen?.length && s.kantoor.zaken.find((z) => z.id === zaakNieuw).vragen[0].antwoord.tekst === TAAK.antwoord);
  // Eén voor één: de gedeelde opslag is één sleutel, twee schrijvers op hetzelfde moment overschrijven elkaar.
  // Wacht daarom tot dit tabblad het vorige besluit in het dossier heeft teruggeschreven.
  for (const z of s.kantoor.zaken.filter((x) => x.status === 'open')) {
    const voor = await tab.js(STAND);
    await besluit(z.id, 'goedgekeurd', TAAK.besluit);
    await tot(tab, STAND + ' !== ' + JSON.stringify(voor), 'het besluit over ' + z.id + ' in het dossier');
  }
  s = await scherm(tab);
  const noot = await tab.js('document.querySelector("#eis-' + nieuw.id + ' .kant .noot")?.textContent || ""');
  controle('de besluiten komen vanzelf in het document; de poort gaat open volgens de kern', s.d.poort.mag === true && Kern.magDefinitief(s.d).mag === true && /Kantoor: goedgekeurd/.test(noot) && noot.includes(TAAK.besluit), s.zin + ' ' + JSON.stringify({ zaken: s.kantoor.zaken.map((z) => [z.id, z.soort, z.status, z.besluit?.uitkomst, z.vragen?.length]), w: s.d.wijzigingen.map((w) => [w.soort, w.status, w.zaakId]), noot }));
  await sluit(cdp, ander);
  await tab.s('Page.bringToFront');

  // aftekenen: alleen de jurist van de organisatie
  const rollen = await tab.js('[...document.getElementById("rol").options].map((o) => o.value)');
  controle('twee rollen: ambtenaar en jurist van de organisatie; geen jurist van het Kantoor', gelijk(rollen, ['ambtenaar', 'jurist']), rollen.join(','));
  controle('de ambtenaar kan niet zelf definitief maken', await tab.js('!document.querySelector("[data-soort=definitief]") && !!document.querySelector("[data-f=als-jurist]")'));
  await tab.klik('[data-f="als-jurist"]');
  await tab.klik('[data-f="o-def"]');
  await tab.typ('#f-naam', TAAK.aftekenaar);
  await tab.klik('[data-form="definitief"] [data-f="form-doe"]');
  s = await scherm(tab);
  const regel = s.d.logboek.find((l) => l.actie === 'definitief');
  controle('de jurist maakt definitief: stempel DEFINITIEF, logboek met rol "jurist"', s.d.status === 'definitief' && s.stempel === 'DEFINITIEF' && regel.wie === 'jurist' && regel.naam === TAAK.aftekenaar && (await tab.js('document.querySelectorAll("#document [data-soort=weghalen], #document .toevoeg").length')) === 0, JSON.stringify(regel));

  // het ondertekenblok, op het scherm en in het sjabloon
  const doc = Kern.maakDocument(s.d), blok = teksten(doc.delen.find((x) => x.soort === 'ondertekening'));
  const opScherm = await tab.js('document.getElementById("ondertekenblok").textContent');
  controle('het ondertekenblok van de kern staat onderaan het document', blok.every((t) => opScherm.includes(t)), opScherm.slice(0, 160));
  await tab.klik('[data-f="b-sjabloon"]');
  const sj = await tab.js(sjabloonJs);
  controle('sjabloon: titel, stempel, alle eisen woord voor woord en het ondertekenblok van de kern', sj.titel === doc.titel && sj.stempel === doc.stempel && gelijk(sj.eisen, kernEisen(doc).map((e) => ({ id: e.id, nummer: e.nummer, leden: e.leden }))) && blok.every((t) => sj.onderteken.includes(t)), sj.eisen.length + ' eisen ' + sj.onderteken.slice(0, 80));
  controle('het ondertekenblok staat onderaan het sjabloon', (await tab.js('[...document.querySelectorAll("#a4 section[data-deel]")].pop().dataset.deel')) === 'ondertekening');
  await tab.js('document.querySelector("#a4 [data-deel=ondertekening]").scrollIntoView({ block: "start" }); window.scrollBy(0, -70)');
  await foto(tab, 'sjabloon-ondertekening');
  await tab.klik('[data-f="s-terug"]');

  // afdrukken: het document zonder de bediening
  await tab.s('Emulation.setEmulatedMedia', { media: 'print' });
  const druk = await tab.js(`(() => { window.dispatchEvent(new Event('beforeprint'));
    const r = { bediening: [...document.querySelectorAll('button, select, input, textarea, nav')].filter((e) => e.getClientRects().length).length, eisen: document.querySelectorAll('#a4 article[data-eis]').length, onderteken: !!document.querySelector('#a4 [data-deel="ondertekening"]')?.getClientRects().length };
    window.dispatchEvent(new Event('afterprint')); return r; })()`);
  await tab.s('Emulation.setEmulatedMedia', { media: '' });
  controle('afdrukken: alle eisen en het ondertekenblok, geen enkele knop of veld', druk.bediening === 0 && druk.eisen === doc.tellingen.gekozen && druk.onderteken, JSON.stringify(druk));
  controle('niets steekt buiten het venster, ook aan het eind', (await scherm(tab)).breedte <= breedte);
  controle('geen consolefouten (na de taak, ' + breedte + ')', tab.fouten.length === 0, tab.fouten.join(' | '));
}

// ------------------------------------------------------------------------------------------ losse punten
async function lossePunten(cdp, Kern, url, repo, foto) {
  console.log('\nlosse punten, via een lokale server');
  const tab = await maakTab(cdp, 1280, 800, url);
  await vers(tab, url);
  const N = Kern.naslag(), wie = () => ({ wie: 'x', rol: 'ambtenaar', wanneer: NU() });
  const kiesVoorbeeld = async (id) => { if (!(await tab.js('!!document.querySelector("details.voorbeelden[open]")'))) await tab.klik('[data-f="voorbeelden"]'); await tab.klik('[data-f="vb-' + id + '"]'); };

  // het voorbeeld-Kantoor
  await kiesVoorbeeld('zaaksysteem');
  await tab.klik('[data-f="b-kantoor"]');
  await tab.klik('[data-f="voorbeeld-kantoor"]');
  let s = await scherm(tab);
  const vb = await tab.js('document.getElementById("kantoor").textContent');
  controle('voorbeeld-Kantoor: gemerkt als voorbeeld, eisen rechtmatig, poort open', s.kantoor.voorbeeld === true && /voorbeeld/i.test(vb) && vb.includes(s.kantoor.zaken[0].besluit.door.wie) && s.d.poort.mag === true, s.zin);

  // het dossier blijft staan na herladen; Nieuw dossier begint leeg en het vorige is terug te openen
  const id = s.d.id;
  await tab.open(url);
  controle('opnieuw openen gaat verder met het huidige dossier', (await scherm(tab)).d.id === id);
  await tab.klik('[data-f="nieuw"]');
  s = await scherm(tab);
  controle('"Nieuw dossier" begint leeg, met de besluiten van het gedeelde Kantoor erin', s.d.id !== id && !s.d.invoer.naam && s.d.eisen.filter((e) => e.status === 'gekozen').every((e) => e.rechtmatigheid.status === 'rechtmatig'));
  await tab.kies('#eerder', id);
  controle('het vorige dossier is weer te openen', (await scherm(tab)).d.id === id);

  // verlagen vraagt een reden: zoek met de kern een antwoord waarvoor dat geldt
  let geval = null;
  for (const t of N.tendersoorten) {
    for (const g of N.gegevenssoorten) {
      const basis = Kern.beginDossier({ naam: 'x', organisatie: 'y', tendersoort: t.id, gegevens: Object.fromEntries(N.gegevenssoorten.map((x) => [x.id, x.id === g.id ? 'ja' : 'nee'])) }, wie());
      try { Kern.wijzigInvoer(basis, { gegevens: { [g.id]: 'nee' } }, wie()); } catch (e) { if (e.code === 'reden-verplicht') { geval = { basis, g: g.id }; break; } }
    }
    if (geval) break;
  }
  await tab.js(`Opslag.schrijfDossier(Kern.laad(${JSON.stringify(Kern.bewaar(geval.basis))}))`);
  await tab.open(url);
  await tab.klik('#geg-' + geval.g + ' label:nth-child(2)');
  const gevraagd = await tab.js('!!document.querySelector("#geg-' + geval.g + ' form[data-form=verlagen]")');
  const nogJa = (await scherm(tab)).d.invoer.gegevens[geval.g];
  await tab.typ('#geg-' + geval.g + ' #f-reden', 'Dit komt in dit systeem niet voor.');
  await tab.klik('#geg-' + geval.g + ' [data-f="form-doe"]');
  const lager = Kern.wijzigInvoer(geval.basis, { gegevens: { [geval.g]: 'nee' } }, wie(), 'Dit komt in dit systeem niet voor.');
  s = await scherm(tab);
  controle('een antwoord dat het niveau verlaagt vraagt eerst een reden (SEAL-' + geval.basis.niveau.geldend + ' naar SEAL-' + lager.niveau.geldend + ')', gevraagd && nogJa === 'ja' && s.niveau === 'SEAL-' + lager.niveau.geldend && s.d.logboek.some((l) => l.reden === 'Dit komt in dit systeem niet voor.'), JSON.stringify([gevraagd, nogJa, s.niveau]));

  // meer soorten inkoop in één dossier
  const casus = N.voorbeelden.find((x) => (x.invoer.extraTendersoorten || []).length);
  if (casus) {
    await tab.klik('[data-f="nieuw"]');
    await kiesVoorbeeld(casus.id);
    const kop = await tab.js('document.getElementById("kop").textContent');
    controle('een casus met meer soorten inkoop toont ze allemaal', casus.invoer.extraTendersoorten.every((x) => kop.includes(N.tendersoorten.find((t) => t.id === x).naam)), casus.id);
  }

  // een open plek: een voorstel dat al in het dossier staat (gemaakt door de kern uit het corpus), en zelf invullen
  const corpus = JSON.parse(fs.readFileSync(path.join(repo, 'systeem', 'data', 'corpus.json'), 'utf8'));
  let k = Kern.beginDossier(N.voorbeelden.find((x) => x.id === 'zaaksysteem').invoer, wie());
  k = await Kern.maakMeetbaar(k, { bronnen: Kern.bronnenUitCorpus(corpus), wanneer: NU() });
  const e = k.eisen.find((x) => x.status === 'gekozen' && x.plekken.some((p) => p.status === 'voorgesteld')), p = e.plekken.find((x) => x.status === 'voorgesteld');
  await tab.js(`Opslag.schrijfDossier(Kern.laad(${JSON.stringify(Kern.bewaar(k))}))`);
  await tab.open(url);
  await tab.klik('[data-f="r-weergave"]');
  await tab.klik('[data-f="plek-' + p.id + '"]');
  const pan = await tab.js('document.getElementById("paneel").textContent');
  controle('open plek met voorstel: citaat, bron en zekerheid van de kern; geen knop om in bronnen te zoeken', pan.includes(p.citaat) && pan.includes(p.bron.titel) && pan.includes(p.zekerheid.uitleg) && !/Zoek in de bronnen/.test(pan), pan.slice(0, 200));
  await tab.klik('[data-f="plek-akkoord"]');
  controle('na "Akkoord" geldt de waarde', (await scherm(tab)).d.eisen.find((x) => x.id === e.id).plekken.find((x) => x.id === p.id).status === 'akkoord');
  const e2 = k.eisen.find((x) => x.status === 'gekozen' && x.id !== e.id && x.plekken.some((q) => q.status === 'open')), p2 = e2.plekken.find((q) => q.status === 'open');
  await tab.klik('[data-f="plek-' + p2.id + '"]');
  await tab.klik('[data-f="plek-eigen"]');
  await tab.typ('#f-waarde', '12');
  await tab.typ('#eis-' + e2.id + ' #f-reden', 'Afgesproken met informatiebeheer.');
  await tab.klik('#eis-' + e2.id + ' [data-f="form-doe"]');
  s = await scherm(tab);
  controle('een open plek zelf invullen: de tekst is die van het document van de kern', s.d.eisen.find((x) => x.id === e2.id).plekken.find((q) => q.id === p2.id).status === 'eigen-waarde' && s.afwijkingen === 0);

  // toetsenbord
  const eis = s.d.eisen.find((x) => x.status === 'gekozen');
  await tab.js('document.querySelector(\'[data-f="waarom-' + eis.id + '"]\').focus()');
  await tab.toets('Enter', 'Enter', 13);
  const open = await tab.js('!!document.querySelector("#eis-' + eis.id + ' #paneel")');
  await tab.toets('Escape', 'Escape', 27);
  controle('toetsenbord: Enter opent de kantlijn, Escape sluit haar en de focus keert terug', open && (await tab.js('!document.querySelector("#paneel") && document.activeElement.getAttribute("data-f")')) === 'waarom-' + eis.id);
  controle('de link naar de werkbank wijst naar een bestaande pagina', fs.existsSync(path.join(repo, 'schermen', 'werkbank', 'index.html')));
  controle('geen consolefouten (losse punten)', tab.fouten.length === 0, tab.fouten.join(' | '));
  await sluit(cdp, tab);

  // zonder opslag in de browser
  const dicht = await Tab.nieuw(cdp, 1280, 800);
  await dicht.s('Page.addScriptToEvaluateOnNewDocument', { source: 'Object.defineProperty(window, "localStorage", { get() { throw new Error("dicht"); } });' });
  await dicht.open(url);
  controle('zonder opslag zegt het scherm dat het werk alleen in dit tabblad blijft', /alleen in dit tabblad/.test(await dicht.js('document.getElementById("kop").textContent')) && dicht.fouten.length === 0, dicht.fouten.join(' | '));
  await sluit(cdp, dicht);
}

// ------------------------------------------------------------------------------------------ hoofdprogramma
async function main() {
  const Kern = await import(pathToFileURL(path.join(REPO, 'kern', 'index.js')));
  const cdp = new Cdp(await startChrome());
  await cdp.open();
  const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2' };
  const server = http.createServer((vraag, antwoord) => {
    const pad = path.join(REPO, decodeURIComponent(new URL(vraag.url, 'http://x').pathname));
    if (!pad.startsWith(REPO) || !fs.existsSync(pad) || fs.statSync(pad).isDirectory()) { antwoord.writeHead(404); antwoord.end(); return; }
    antwoord.writeHead(200, { 'content-type': types[path.extname(pad)] || 'application/octet-stream' }); fs.createReadStream(pad).pipe(antwoord);
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  OPRUIMEN.push(() => new Promise((r) => { server.closeAllConnections(); server.close(r); }));
  const adres = { 'file://': pathToFileURL(path.join(HIER, 'index.html')).href, server: 'http://127.0.0.1:' + server.address().port + '/schermen/document/index.html' };

  if (MET_FOTOS) { fs.mkdirSync(FOTOS, { recursive: true }); fs.readdirSync(FOTOS).filter((n) => n.endsWith('.png')).forEach((n) => fs.rmSync(path.join(FOTOS, n))); }
  const FOTOLIJST = { 'file://1280': { 'eerste-seconde': '1', 'niveau-uitgelegd': '2', 'wacht-op-kantoor': '3', 'sjabloon-ondertekening': '5' }, 'file://390': { 'eerste-seconde': '4', 'wacht-op-kantoor': '6' } };
  const maten = [];
  for (const hoe of ['file://', 'server']) {
    for (const [breedte, hoogte] of [[1280, 800], [390, 844]]) {
      const foto = async (tab, naam) => { const nr = (FOTOLIJST[hoe + breedte] || {})[naam]; if (nr) await tab.foto(nr + '-' + breedte + '-' + naam); };
      const uit = await standaardtaak(cdp, Kern, breedte, hoogte, adres[hoe], hoe, foto);
      if (hoe === 'file://') maten.push(uit.maat);
      await naDeTaak(cdp, Kern, breedte, adres[hoe], uit, foto);
      await sluit(cdp, uit.tab);
    }
  }
  await lossePunten(cdp, Kern, adres.server, REPO);

  if (MET_FOTOS) {
    const groot = fs.readdirSync(FOTOS).filter((n) => n.endsWith('.png')).map((n) => [n, fs.statSync(path.join(FOTOS, n)).size]);
    controle('schermfoto\'s: ' + groot.length + ' stuks, elk onder 400 KB', groot.length >= 4 && groot.length <= 6 && groot.every((x) => x[1] < 400 * 1024), groot.map((x) => x[0] + ' ' + Math.round(x[1] / 1024) + ' KB').join(', '));
  }
  console.log('\nDe maat voor de standaardtaak (van het lege document tot de Word-download):');
  maten.forEach((m) => console.log('  ' + m.breedte + ' breed: ' + m.toestanden + ' toestanden, ' + m.klikken + ' klikken, ' + m.toetsen + ' toetsaanslagen, ' + m.woorden + ' woorden in beeld (' + m.woordenZonderEistekst + ' zonder de eistekst zelf)'));
  if (MET_FOTOS) fs.writeFileSync(path.join(HIER, 'maat.json'), JSON.stringify({ gemeten: new Date().toISOString().slice(0, 10), kern: Kern.naslag().bundel, taak: 'zaaksysteem voor een gemeente, van leeg document tot Word-download', maten }, null, 2) + '\n');
  const mis = uitslag.filter((u) => !u.goed);
  console.log('\n' + (uitslag.length - mis.length) + ' van de ' + uitslag.length + ' controles geslaagd.');
  return mis.length ? 1 : 0;
}

main().then(async (code) => { await ruimOp(); process.exit(code); }, async (e) => { console.error('\nDe doorloop kon niet draaien: ' + (e && e.stack ? e.stack : e)); await ruimOp(); process.exit(2); });
