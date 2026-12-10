#!/usr/bin/env node
// Doorloopt de standaardtaak in headless Chrome, van de eerste seconde tot het contractsjabloon, op 1280×800 en
// 390×844. Controleert onderweg dat er geen consolefouten zijn en dat wat op het scherm staat gelijk is aan wat de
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

// De kern in Node: de echte kern zodra die werkt, anders de voorlopige (zelfde oppervlak).
async function laadKern() {
  const echt = await import(pathToFileURL(path.join(REPO, 'kern', 'index.js')));
  try { echt.naslag(); return echt; } catch { return import(pathToFileURL(path.join(REPO, 'kern', 'voorlopig-node.js'))); }
}

// ------------------------------------------------------------------------------------------ de vaste invoer van de taak
const TAAK = {
  naam: 'Zaaksysteem',
  organisatie: 'Gemeente Voorbeeld',
  omschrijving: 'Een zaaksysteem voor alle afdelingen, met dossiers van inwoners en BSN.',
  weghalen: { reden: 'Dit staat al in onze inkoopvoorwaarden.', soort: 'tenderspecifiek' },
  toevoegen: { hoofdstuk: 'Gegevens', titel: 'Opslag in Nederland', tekst: 'Leverancier slaat alle Gegevens op in Nederland.', reden: 'De gemeenteraad heeft dit bij motie gevraagd.', soort: 'tenderspecifiek' },
  plek: { waarde: '12', reden: 'Afgesproken met de afdeling informatiebeheer.' },
  besluit: 'Getoetst aan de bronnen; rechtmatig.',
  aftekenaar: 'A. de Vries',
};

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
const gelijk = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// Wat het scherm toont, uit de pagina gelezen.
const LEES_SCHERM = `(() => {
  const t = (s, binnen) => { const e = (binnen || document).querySelector(s); return e ? e.textContent.trim().replace(/\\s+/g, ' ') : null; };
  return {
    stempel: t('#balk .stempel'), zin: t('#stand-zin'), niveau: t('#niveau .groot'), uitleg: [...document.querySelectorAll('#niveau .uitleg li')].map((e) => e.textContent.trim()),
    gekozen: [...document.querySelectorAll('#eisen .eis[data-stand="gekozen"]')].map((e) => [e.dataset.eis, t('.nr', e)]),
    weg: [...document.querySelectorAll('#eisen .eis[data-stand="weg"]')].map((e) => e.dataset.eis),
    afwijkingen: document.querySelectorAll('[data-afwijking]').length,
    afgevallenKop: t('[data-f="l-afgevallen"]'), afgevallen: document.querySelectorAll('#af-lijst > li').length,
    breedte: [Math.max(document.documentElement.scrollWidth, document.body.scrollWidth, innerWidth), window.__breedte || innerWidth],
    dossier: localStorage.getItem('schermen.document.dossier'), kantoor: localStorage.getItem('schermen.document.kantoor'),
  };
})()`;

// De standaardtaak in één venster. Geeft de maat terug.
async function doorloop(cdp, Kern, breedte, hoogte, url, fotoVoor) {
  const smal = breedte < 860;
  console.log('\n' + breedte + '×' + hoogte);
  const tab = await Tab.nieuw(cdp, breedte, hoogte);
  await tab.open(url);
  await tab.js('localStorage.clear(); delete window.__gezien');
  await tab.open(url);
  await tab.js('window.__breedte = ' + breedte);          // de breedte van het venster; een telefoon zoomt uit als de pagina breder is
  let woorden = 0, bediening = 0, toestanden = 0;
  // Een moment van de taak: telt de woorden in beeld en maakt zo nodig een foto (eventueel nadat `schuif` in beeld is gebracht).
  const moment = async (foto, schuif) => {
    toestanden++; const w = await tab.js(TEL_WOORDEN); woorden += w.alles; bediening += w.buiten;
    if (!foto || !fotoVoor(foto)) return;
    if (schuif) await tab.js('document.querySelector(' + JSON.stringify(schuif) + ').scrollIntoView({ block: "start" })');
    await tab.foto(foto);
  };
  const scherm = async () => { const s = await tab.js(LEES_SCHERM); s.d = s.dossier ? JSON.parse(s.dossier) : null; return s; };
  // De kern nog een keer, in Node, met dezelfde stappen.
  const T = (n) => '2026-12-10T09:' + String(n).padStart(2, '0') + ':00.000Z';
  const wie = (rol, n) => ({ wie: 'Doorloop', rol, wanneer: T(n) });
  let k = Kern.beginDossier({}, wie('ambtenaar', 0), { id: 'doorloop' });
  const zelfde = (naam, s) => {
    const doc = Kern.maakDocument(k), ids = doc.delen.find((x) => x.soort === 'eisen').blokken.filter((b) => b.soort === 'eis').map((b) => [b.eis.id, b.eis.nummer]);
    controle(naam + ': invoer in het scherm is de invoer van de taak', gelijk(s.d.invoer, k.invoer), JSON.stringify(s.d.invoer));
    controle(naam + ': niveau op het scherm is het niveau van de kern (SEAL-' + k.niveau.geldend + ')', s.niveau === 'SEAL-' + k.niveau.geldend && gelijk(s.uitleg, k.niveau.uitleg) && gelijk([s.d.niveau.K, s.d.niveau.D, s.d.niveau.eis, s.d.niveau.streef, s.d.niveau.bepalend], [k.niveau.K, k.niveau.D, k.niveau.eis, k.niveau.streef, k.niveau.bepalend]), s.niveau + ' ' + JSON.stringify(s.uitleg));
    controle(naam + ': de ' + doc.tellingen.gekozen + ' eisen staan er, in de volgorde en met de nummers van de kern', gelijk(s.gekozen, ids) && s.gekozen.length === doc.tellingen.gekozen, s.gekozen.length + ' op het scherm');
    controle(naam + ': elke eistekst is letterlijk die van de kern', s.afwijkingen === 0, s.afwijkingen + ' afwijkingen');
    controle(naam + ': stempel en poort gelijk aan de kern', s.stempel === doc.stempel && s.d.poort.mag === k.poort.mag && gelijk(s.d.poort.redenen.map((r) => r.tekst), k.poort.redenen.map((r) => r.tekst)), s.stempel + ' ' + JSON.stringify(s.d.poort.redenen.map((r) => r.tekst)));
    controle(naam + ': niets steekt buiten het venster', s.breedte[0] <= s.breedte[1], s.breedte.join(' > '));
    return doc;
  };

  // ---- 1. de eerste seconde: het document staat er, met het strengste niveau zolang niets bekend is
  tab.telt = true;
  await moment('1-eerste-seconde');
  let s = await scherm();
  zelfde('begin', s);
  controle('begin: de balk zegt in één zin waarom het document nog niet definitief mag', s.zin.includes(k.poort.redenen.find((r) => r.blokkeert).tekst), s.zin);

  // ---- 2. zeggen wat u inkoopt en welke gegevens een rol spelen
  await tab.typ('#inv-naam', TAAK.naam);
  await tab.toets('Tab', 'Tab', 9);
  await tab.s('Input.insertText', { text: TAAK.organisatie }); tab.maat.toetsen += TAAK.organisatie.length;
  const v = Kern.stelVoor(TAAK.naam + '. '), voorstel = await tab.js('document.getElementById("voorstel").textContent');
  controle('keuzes: de kern leest de soort inkoop uit de naam ("' + v.tendersoorten[0].naam + '"); er wordt niets overgenomen zonder klik', voorstel.includes(v.tendersoorten[0].naam) && (await scherm()).d.invoer.tendersoort == null, voorstel);
  await tab.klik('[data-f="neem-over"]');
  await tab.klik('#geg-persoonsgegevens label:nth-child(1)');
  await tab.klik('#geg-identificatienummer label:nth-child(1)');
  await tab.klik('#geg-bijzonder label:nth-child(3)');                      // "weet ik niet" is een gewoon antwoord
  k = Kern.wijzigInvoer(k, { naam: TAAK.naam }, wie('ambtenaar', 1));
  k = Kern.wijzigInvoer(k, { organisatie: TAAK.organisatie }, wie('ambtenaar', 1));
  k = Kern.wijzigInvoer(k, { naam: TAAK.naam, omschrijving: '', tendersoort: v.tendersoorten[0].id, gegevens: {} }, wie('ambtenaar', 2));
  k = Kern.wijzigInvoer(k, { gegevens: { persoonsgegevens: 'ja' } }, wie('ambtenaar', 2));
  k = Kern.wijzigInvoer(k, { gegevens: { identificatienummer: 'ja' } }, wie('ambtenaar', 2));
  k = Kern.wijzigInvoer(k, { gegevens: { bijzonder: 'weet-ik-niet' } }, wie('ambtenaar', 2));
  s = await scherm();
  const melding = await tab.js('document.querySelector("#geg-bijzonder .melding")?.textContent || ""');
  controle('keuzes: "weet ik niet" houdt het niveau hoog en de kern zegt erbij waarom', melding.includes(k.niveau.meldingen.find((m) => m.veld === 'gegevens.bijzonder').tekst) && s.niveau === 'SEAL-' + k.niveau.geldend, melding);
  await tab.klik('#geg-bijzonder label:nth-child(2)');
  await tab.klik('[data-f="rest-nee"]');
  k = Kern.wijzigInvoer(k, { gegevens: { bijzonder: 'nee' } }, wie('ambtenaar', 3));
  k = Kern.wijzigInvoer(k, { gegevens: { openbaar: 'nee', levensgevaar: 'nee', staatsgeheim: 'nee' } }, wie('ambtenaar', 3));
  await moment('2-keuzes-en-niveau');
  s = await scherm();
  zelfde('keuzes', s);

  // ---- 3. het niveau zien, in gewone taal, en welke keuze het bepaalt
  const bepaalt = await tab.js('[...document.querySelectorAll("#kop .geg")].filter((g) => g.querySelector(".bepaalt")).map((g) => g.id)');
  const volgensKern = Object.keys(k.invoer.gegevens).filter((id) => k.invoer.gegevens[id] === 'ja' && Kern.bepaalNiveau({ ...k.invoer, gegevens: { ...k.invoer.gegevens, [id]: 'nee' } }).eis < k.niveau.eis).map((id) => 'geg-' + id);
  controle('niveau: het scherm wijst de keuze aan die het niveau bepaalt (' + volgensKern.join(', ') + ')', gelijk(bepaalt.sort(), volgensKern.sort()) && volgensKern.length > 0, bepaalt.join(','));
  await tab.klik('[data-f="p-niveau"]');
  await moment('3-hoe-is-dit-berekend');
  const cel = await tab.js('document.querySelector(".matrix td.hier")?.textContent.trim() || ""');
  controle('niveau: "Hoe is dit berekend" toont de tabel met de uitkomst van de kern in de kantlijn', cel.startsWith(String(k.niveau.eis)), cel);

  // ---- 4. de eisen zien, per eis met bron en reden, en de eisen die afvielen
  const gewoon = [...k.eisen].reverse().find((e) => e.status === 'gekozen' && e.regel === 'R-GEKOZEN' && e.hoofdstuk === TAAK.toevoegen.hoofdstuk);
  await tab.klik('[data-f="waarom-' + gewoon.id + '"]');
  await moment('4-waarom-in-de-kantlijn');
  const paneel = await tab.js('document.querySelector("#eis-' + gewoon.id + ' #paneel")?.textContent || ""');
  controle('eisen: "Waarom" opent in de kantlijn bij de eis, met de reden en de bron van de kern', paneel.includes(gewoon.reden) && paneel.includes(gewoon.bron), paneel.slice(0, 200));
  await tab.klik('[data-f="l-afgevallen"]');
  await moment();
  s = await scherm();
  let doc = Kern.maakDocument(k);
  const eersteAf = k.eisen.find((e) => e.status === 'afgevallen'), afTekst = await tab.js('document.querySelector("#af-lijst li")?.textContent || ""');
  controle('eisen: de ' + doc.tellingen.afgevallen + ' afgevallen eisen staan er met hun reden', s.afgevallen === doc.tellingen.afgevallen && s.afgevallenKop === doc.delen.find((x) => x.soort === 'afgevallen').titel && afTekst.includes(eersteAf.reden), s.afgevallen + ' ' + s.afgevallenKop);

  // ---- 5. een eis weghalen en een eis toevoegen, altijd met een reden
  await tab.klik('[data-f="weg-' + gewoon.id + '"]');
  await tab.klik('#eis-' + gewoon.id + ' [data-f="form-doe"]');               // zonder reden: de kern weigert
  const geweigerd = await tab.js('document.querySelector("#eis-' + gewoon.id + ' .fout")?.textContent || ""');
  let kernZegt = ''; try { Kern.pasWijzigingToe(k, { soort: 'weghalen', eisId: gewoon.id, redenSoort: 'tenderspecifiek', reden: '', door: wie('ambtenaar', 4) }); } catch (e) { kernZegt = e.message; }
  controle('wijzigen: weghalen zonder reden wordt geweigerd, met de melding van de kern', geweigerd.includes(kernZegt) && kernZegt && (await scherm()).weg.length === 0, geweigerd);
  tab.maat.klikken--;                                                        // die proefklik hoort niet bij de taak
  await tab.typ('#eis-' + gewoon.id + ' #f-reden', TAAK.weghalen.reden);
  await moment();
  await tab.klik('#eis-' + gewoon.id + ' [data-f="form-doe"]');
  k = Kern.pasWijzigingToe(k, { soort: 'weghalen', eisId: gewoon.id, redenSoort: TAAK.weghalen.soort, reden: TAAK.weghalen.reden, door: wie('ambtenaar', 4) });
  s = await scherm();
  const door = await tab.js('(() => { const e = document.querySelector("#eis-' + gewoon.id + '"); return { del: !!e.querySelector("del"), merk: e.querySelector(".merk")?.textContent, noot: e.querySelector(".kant .noot")?.textContent || "" }; })()');
  controle('wijzigen: de weggehaalde eis is doorgestreept, niet gewist, met reden en status in de kantlijn', gelijk(s.weg, [gewoon.id]) && door.del && door.merk === 'weggehaald' && door.noot.includes(TAAK.weghalen.reden), JSON.stringify(door));
  const hoofdstuk = '[data-hoofdstuk="' + TAAK.toevoegen.hoofdstuk + '"]';
  await tab.klik(hoofdstuk + ' .toevoeg');
  await tab.typ('#f-titel', TAAK.toevoegen.titel);
  await tab.typ('#f-tekst', TAAK.toevoegen.tekst);
  await tab.typ(hoofdstuk + ' #f-reden', TAAK.toevoegen.reden);
  await moment();
  await tab.klik(hoofdstuk + ' [data-f="form-doe"]');
  k = Kern.pasWijzigingToe(k, { soort: 'toevoegen', redenSoort: TAAK.toevoegen.soort, reden: TAAK.toevoegen.reden, door: wie('ambtenaar', 5),
    eis: { titel: TAAK.toevoegen.titel, tekst: [TAAK.toevoegen.tekst], hoofdstuk: TAAK.toevoegen.hoofdstuk, bron: '' } });
  const nieuw = k.eisen.find((e) => e.herkomst === 'toegevoegd');
  await moment('5-weggehaald-en-toegevoegd', '#eis-' + gewoon.id);
  s = await scherm();
  zelfde('wijzigen', s);
  const erbij = await tab.js('(() => { const e = document.querySelector("#eis-' + nieuw.id + '"); return e ? { hoofdstuk: e.closest(".hoofdstuk").dataset.hoofdstuk, merk: e.querySelector(".merk")?.textContent, ins: !!e.querySelector("ins"), noot: e.querySelector(".kant .noot")?.textContent || "" } : null; })()');
  controle('wijzigen: de nieuwe eis staat op zijn plek in het hoofdstuk, gemarkeerd, met de reden in de kantlijn', erbij && erbij.hoofdstuk === TAAK.toevoegen.hoofdstuk && erbij.merk === 'toegevoegd' && erbij.ins && erbij.noot.includes(TAAK.toevoegen.reden) && /Wacht op het Kantoor/.test(erbij.noot), JSON.stringify(erbij));

  // ---- 6. zien wat naar het Kantoor gaat en wat de status is
  await tab.klik('[data-f="b-kantoor"]');
  const proef = Kern.stuurNaarKantoor(null, { dossier: k, door: wie('ambtenaar', 6) });
  const teVersturen = await tab.js('[...document.querySelectorAll("#te-versturen .zaak")].map((e) => e.textContent)');
  controle('Kantoor: vóór het versturen staat er wat erheen gaat (' + proef.kantoor.zaken.length + ' zaken volgens de kern)', teVersturen.length === proef.kantoor.zaken.length && proef.kantoor.zaken.every((z, i) => teVersturen[i].includes(z.voorstel.reden)), teVersturen.join(' | '));
  await moment();
  await tab.klik('[data-f="stuur"]');
  k = proef.dossier; let kantoor = proef.kantoor;
  await moment('6-bij-het-kantoor');
  s = await scherm();
  zelfde('Kantoor', s);
  const bij = await tab.js('({ zaken: [...document.querySelectorAll("#bij-kantoor .zaak")].map((e) => e.dataset.status), noot: document.querySelector("#eis-' + nieuw.id + ' .kant .noot")?.textContent || "" })');
  const zaakNieuw = k.wijzigingen.find((w) => w.soort === 'toevoegen').zaakId;
  controle('Kantoor: de zaken staan er met hun status, en in de kantlijn bij de eis staat de zaak', gelijk(bij.zaken, kantoor.zaken.map((z) => z.status)) && bij.noot.includes('Ligt bij het Kantoor') && bij.noot.includes('zaak ' + zaakNieuw), JSON.stringify(bij));
  controle('Kantoor: het Kantoor in het scherm is het Kantoor van de kern', gelijk(JSON.parse(s.kantoor).zaken.map((z) => [z.id, z.soort, z.status, z.voorstel.eisIds]), kantoor.zaken.map((z) => [z.id, z.soort, z.status, z.voorstel.eisIds])));

  // ---- 7. het contractsjabloon, en waarom het nog niet definitief mag
  await tab.klik('[data-f="b-sjabloon"]');
  await moment('7-sjabloon-concept');
  tab.telt = false;
  doc = Kern.maakDocument(k);
  const sjabloon = await tab.js(`(() => ({ stempel: document.querySelector('#a4 .stempel').textContent, titel: document.querySelector('#a4 h1').textContent,
    meldingen: [...document.querySelectorAll('#a4 [data-deel="samenvatting"] .melding')].map((e) => e.textContent),
    eisen: [...document.querySelectorAll('#a4 article[data-eis]')].map((e) => ({ id: e.dataset.eis, nummer: e.querySelector('.nr').textContent, leden: [...e.querySelectorAll('.leden > li')].map((l) => l.textContent) })) }))()`);
  const kernEisen = doc.delen.find((x) => x.soort === 'eisen').blokken.filter((b) => b.soort === 'eis').map((b) => ({ id: b.eis.id, nummer: b.eis.nummer, leden: b.eis.leden }));
  const blokkeert = k.poort.redenen.filter((r) => r.blokkeert).map((r) => r.tekst);
  controle('sjabloon: titel en stempel "' + doc.stempel + '" van de kern', sjabloon.stempel === doc.stempel && sjabloon.titel === doc.titel, sjabloon.stempel + ' ' + sjabloon.titel);
  controle('sjabloon: alle ' + kernEisen.length + ' eisen, woord voor woord gelijk aan het document van de kern', gelijk(sjabloon.eisen, kernEisen), sjabloon.eisen.length + ' eisen');
  controle('sjabloon: bovenaan staat waarom het nog niet definitief mag (' + blokkeert.length + ' redenen van de kern)', blokkeert.length > 0 && blokkeert.every((t) => sjabloon.meldingen.some((m) => m.includes(t))), sjabloon.meldingen.join(' | '));
  const maat = { breedte, toestanden, klikken: tab.maat.klikken, toetsen: tab.maat.toetsen, woorden, woordenZonderEistekst: bediening };

  // ============ buiten de standaardtaak: de rest van het pad, tot een definitief document ============
  // De download zelf wordt niet uitgevoerd (headless Chrome blijft daarop hangen): de test vangt het bestand op dat de pagina aanbiedt.
  await tab.js(`window.__blob = null; (() => { const maak = URL.createObjectURL; URL.createObjectURL = (b) => { b.text().then((t) => { window.__blob = t; }); return maak.call(URL, b); };
    const klik = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () { if (!this.hasAttribute('download')) klik.call(this); }; })()`);
  await tab.kies('#s-vorm', 'markdown');
  await slaap(150);
  const gedownload = await tab.js('window.__blob');
  s = await scherm();
  controle('sjabloon: de download is het bestand dat de kern van dit dossier maakt', gedownload === Kern.exporteer(Kern.maakDocument(s.d), 'markdown').inhoud && gedownload.includes(doc.stempel), (gedownload || '').slice(0, 80));
  await tab.klik('[data-f="s-terug"]');

  // toetsenbord: Enter opent "Waarom", Escape sluit en zet de focus terug
  const kernEis = k.eisen.find((e) => e.status === 'gekozen' && e.regel === 'R-KERN');
  await tab.js('document.querySelector(\'[data-f="waarom-' + kernEis.id + '"]\').focus()');
  await tab.toets('Enter', 'Enter', 13);
  const open = await tab.js('!!document.querySelector("#eis-' + kernEis.id + ' #paneel")');
  await tab.toets('Escape', 'Escape', 27);
  const dicht = await tab.js('({ weg: !document.querySelector("#paneel"), focus: document.activeElement.getAttribute("data-f") })');
  controle('toetsenbord: Enter opent de kantlijn, Escape sluit haar en de focus keert terug', open && dicht.weg && dicht.focus === 'waarom-' + kernEis.id, JSON.stringify(dicht));
  const slecht = await tab.js(CONTRAST);
  controle('contrast: alle zichtbare tekst haalt 4,5:1', slecht.length === 0, slecht.slice(0, 6).join(' | '));

  // een kern-eis weghalen blijft staan tot het Kantoor beslist
  await tab.klik('[data-f="weg-' + kernEis.id + '"]');
  await tab.typ('#eis-' + kernEis.id + ' #f-reden', 'Deze eis is dubbel met de verwerkersovereenkomst.');
  await tab.klik('#eis-' + kernEis.id + ' [data-f="form-doe"]');
  k = Kern.pasWijzigingToe(k, { soort: 'weghalen', eisId: kernEis.id, redenSoort: 'tenderspecifiek', reden: 'Deze eis is dubbel met de verwerkersovereenkomst.', door: wie('ambtenaar', 7) });
  const blijft = await tab.js('(() => { const e = document.querySelector("#eis-' + kernEis.id + '"); return { stand: e.dataset.stand, merk: e.querySelector(".merk")?.textContent, noot: e.querySelector(".kant .noot")?.textContent || "" }; })()');
  controle('wijzigen: een kern-eis blijft staan met "weghalen gevraagd" tot het Kantoor beslist', blijft.stand === 'gekozen' && blijft.merk === 'weghalen gevraagd' && k.wijzigingen.at(-1).status === 'wacht-op-kantoor' && /blijft staan/.test(blijft.noot), JSON.stringify(blijft));

  // een open plek zelf invullen, in de tekst
  const metPlek = k.eisen.find((e) => e.status === 'gekozen' && e.plekken.length && e.id !== kernEis.id), plek = metPlek.plekken[0];
  await tab.klik('[data-f="b-redenen"]');
  const iOpen = k.poort.redenen.findIndex((r) => r.code === 'open-plek');
  await tab.klik('[data-f="reden-' + iOpen + '"]');
  if (!(await tab.js('!!document.querySelector(\'[data-f="plek-' + plek.id + '"]\')'))) await tab.klik('[data-f="klap-' + metPlek.id + '"]');
  await tab.klik('[data-f="plek-' + plek.id + '"]');
  await tab.klik('[data-f="plek-eigen"]');
  await tab.typ('#f-waarde', TAAK.plek.waarde);
  await tab.typ('#eis-' + metPlek.id + ' #f-reden', TAAK.plek.reden);
  if (fotoVoor('8-open-plek-invullen')) await tab.foto('8-open-plek-invullen');
  await tab.klik('#eis-' + metPlek.id + ' [data-f="form-doe"]');
  k = Kern.beoordeelPlek(k, plek.id, { oordeel: 'eigen-waarde', waarde: TAAK.plek.waarde, reden: TAAK.plek.reden, door: wie('ambtenaar', 8) });
  const lid = await tab.js('document.querySelector(\'[data-f="plek-' + plek.id + '"]\')?.closest("li, p")?.textContent || ""');
  const kernLid = Kern.maakDocument(k).delen.find((x) => x.soort === 'eisen').blokken.find((b) => b.soort === 'eis' && b.eis.id === metPlek.id).eis.leden[plek.lid];
  controle('open plek: de eigen waarde staat in de tekst, zoals in het document van de kern', lid.replace(/\[ ([^\]]*?) \]/g, '[INVULLEN: $1]') === kernLid && lid.includes(TAAK.plek.waarde), lid.slice(0, 160));

  // zoeken in de bronnen: voorstellen met citaat; niets geldt zonder akkoord
  await tab.klik('#eis-' + metPlek.id + ' [data-f="plek-' + (metPlek.plekken[1] || plek).id + '"]');
  if (await tab.js('!!document.querySelector(\'[data-f="zoek"]\')')) {
    await tab.klik('[data-f="zoek"]');
    const tot = Date.now() + 30000;
    while (Date.now() < tot && !(await tab.js('JSON.parse(localStorage.getItem("schermen.document.dossier")).logboek.some((l) => l.actie === "plek-gevuld")'))) await slaap(200);
    await tab.rust();
    s = await scherm();
    const voorgesteld = s.d.eisen.filter((e) => e.status === 'gekozen').flatMap((e) => e.plekken.filter((p) => p.status === 'voorgesteld').map((p) => [e, p]));
    const getoond = await tab.js('document.querySelectorAll("#eisen .plek .vs").length + document.querySelectorAll("#eisen .eis-voet").length * 0');
    controle('bronnen: de kern zocht in de bronnen en het dossier is nog steeds dat van de kern (' + voorgesteld.length + ' voorstellen, geen geldt zonder akkoord)', s.d.logboek.some((l) => l.actie === 'plek-gevuld') && s.afwijkingen === 0 && getoond <= voorgesteld.length, getoond + ' getoond');
    if (voorgesteld.length) {
      const [e, p] = voorgesteld[0];
      await tab.klik('[data-f="b-redenen"]');
      await tab.js('void 0');
      await tab.klik('[data-f="b-redenen"]');
      await tab.js('document.getElementById("eis-' + e.id + '").scrollIntoView()');
      if (!(await tab.js('!!document.querySelector(\'[data-f="plek-' + p.id + '"]\')'))) await tab.klik('[data-f="klap-' + e.id + '"]');
      await tab.klik('[data-f="plek-' + p.id + '"]');
      const pan = await tab.js('document.querySelector("#paneel")?.textContent || ""');
      controle('bronnen: bij een voorstel staan het letterlijke citaat, de bron en de zekerheid van de kern', pan.includes(p.citaat) && pan.includes(p.bron.titel) && pan.includes(p.zekerheid.uitleg), pan.slice(0, 200));
      await tab.klik('[data-f="plek-akkoord"]');
      s = await scherm();
      const na = s.d.eisen.find((x) => x.id === e.id).plekken.find((x) => x.id === p.id);
      controle('bronnen: na "Akkoord" geldt de waarde, met de naam van wie akkoord gaf', na.status === 'akkoord' && s.afwijkingen === 0, JSON.stringify(na.oordeel));
    }
    k = s.d;                                         // vanaf hier rekent Node verder met het dossier uit het scherm
  }

  // het Kantoor beslist (andere rol), het besluit komt in de kantlijn, en het document mag definitief
  await tab.klik('[data-f="b-kantoor"]');
  await tab.klik('[data-f="stuur"]');
  await tab.kies('#rol', 'kantoor');
  s = await scherm();
  kantoor = JSON.parse(s.kantoor);
  const openZaken = kantoor.zaken.filter((z) => z.status === 'open');
  for (const z of openZaken) {
    const afwijzen = z.soort === 'eis-weghalen';
    await tab.klik('#zaak-' + z.id + ' [data-f="besluit-' + (afwijzen ? 'af' : 'goed') + '-lijst' + z.id + '"]');
    await tab.typ('#zaak-' + z.id + ' #f-reden', TAAK.besluit);
    await tab.klik('#zaak-' + z.id + ' [data-f="form-doe"]');
    kantoor = Kern.besluitKantoor(kantoor, z.id, { uitkomst: afwijzen ? 'afgewezen' : 'goedgekeurd', reden: TAAK.besluit, door: wie('kantoor', 9), eis: null, bereik: 'alleen-deze-tender' });
  }
  k = Kern.verwerkBesluiten(s.d, kantoor, T(10));
  if (fotoVoor('9-kantoor-heeft-besloten')) { await tab.js('document.getElementById("eis-' + kernEis.id + '").scrollIntoView({ block: "center" })'); await tab.foto('9-kantoor-heeft-besloten'); }
  s = await scherm();
  const besluit = await tab.js('({ kern: document.querySelector("#eis-' + kernEis.id + ' .kant .noot")?.textContent || "", nieuw: document.querySelector("#eis-' + nieuw.id + ' .kant .noot")?.textContent || "" })');
  controle('Kantoor: ' + openZaken.length + ' besluiten genomen; wat het Kantoor besloot staat in de kantlijn bij de eis', /Kantoor: afgewezen/.test(besluit.kern) && /Kantoor: goedgekeurd/.test(besluit.nieuw) && besluit.nieuw.includes(TAAK.besluit), JSON.stringify(besluit).slice(0, 300));
  controle('Kantoor: na de besluiten is de poort in het scherm die van de kern (mag definitief: ' + k.poort.mag + ')', s.d.poort.mag === k.poort.mag && gelijk(s.d.eisen.map((e) => [e.id, e.status, e.rechtmatigheid.status]), k.eisen.map((e) => [e.id, e.status, e.rechtmatigheid.status])) && k.poort.mag === true);
  await tab.kies('#rol', 'ambtenaar');
  await tab.klik('[data-f="b-def"]');
  await tab.klik('[data-form="definitief"] [data-f="form-doe"]');                // zonder naam: de kern weigert
  const zonderNaam = await tab.js('document.querySelector("[data-form=definitief] .fout")?.textContent || ""');
  controle('definitief: aftekenen zonder naam wordt geweigerd', zonderNaam.length > 0 && (await scherm()).d.status === 'concept', zonderNaam);
  await tab.typ('#f-naam', TAAK.aftekenaar);
  await tab.klik('[data-form="definitief"] [data-f="form-doe"]');
  k = Kern.maakDefinitief(k, { wie: TAAK.aftekenaar, rol: 'ambtenaar', wanneer: T(11) });
  s = await scherm();
  const vast = await tab.js('({ knoppen: document.querySelectorAll("#document [data-soort=weghalen], #document .toevoeg, #document button.plek").length, velden: document.querySelectorAll("#kop input:not(:disabled):not(#wie), #kop textarea:not(:disabled)").length })');
  doc = Kern.maakDocument(k);
  controle('definitief: stempel "' + doc.stempel + '", en niets is nog te wijzigen', s.stempel === 'DEFINITIEF' && s.stempel === doc.stempel && s.d.status === 'definitief' && vast.knoppen === 0 && vast.velden === 0 && gelijk(s.gekozen.map((x) => x[0]), doc.delen.find((x) => x.soort === 'eisen').blokken.filter((b) => b.soort === 'eis').map((b) => b.eis.id)), JSON.stringify(vast));
  await tab.js('window.scrollTo(0, 0)');
  if (fotoVoor('10-definitief')) await tab.foto('10-definitief');
  s = await scherm();
  controle('niets steekt buiten het venster, ook aan het eind', s.breedte[0] <= s.breedte[1], s.breedte.join(' > '));
  controle('geen consolefouten (' + breedte + ' breed)', tab.fouten.length === 0, tab.fouten.join(' | '));
  return maat;
}

// ------------------------------------------------------------------------------------------ hoofdprogramma
async function main() {
  const Kern = await laadKern();
  const cdp = new Cdp(await startChrome());
  await cdp.open();
  const bestand = pathToFileURL(path.join(HIER, 'index.html')).href;
  const op1280 = ['1-eerste-seconde', '2-keuzes-en-niveau', '5-weggehaald-en-toegevoegd', '7-sjabloon-concept', '9-kantoor-heeft-besloten'];
  const maten = [];
  if (MET_FOTOS) fs.readdirSync(FOTOS).filter((n) => n.endsWith('.png')).forEach((n) => fs.rmSync(path.join(FOTOS, n)));
  maten.length = 0;
  maten.push(await doorloop(cdp, Kern, 1280, 800, bestand, (naam) => op1280.includes(naam)));
  if (MET_FOTOS) op1280.forEach((n) => fs.renameSync(path.join(FOTOS, n + '.png'), path.join(FOTOS, n.replace(/^(\d+)-/, '$1-1280-') + '.png')));
  const op390 = ['4-waarom-in-de-kantlijn'];
  maten.push(await doorloop(cdp, Kern, 390, 844, bestand, (naam) => op390.includes(naam)));
  if (MET_FOTOS) op390.forEach((n) => fs.renameSync(path.join(FOTOS, n + '.png'), path.join(FOTOS, n.replace(/^(\d+)-/, '$1-390-') + '.png')));

  // Dezelfde pagina via een lokale server (naast openen als los bestand, hierboven).
  console.log('\nvia een lokale server');
  const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2' };
  const server = http.createServer((vraag, antwoord) => {
    const pad = path.join(REPO, decodeURIComponent(new URL(vraag.url, 'http://x').pathname));
    if (!pad.startsWith(REPO) || !fs.existsSync(pad) || fs.statSync(pad).isDirectory()) { antwoord.writeHead(404); antwoord.end(); return; }
    antwoord.writeHead(200, { 'content-type': types[path.extname(pad)] || 'application/octet-stream' }); fs.createReadStream(pad).pipe(antwoord);
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  OPRUIMEN.push(() => new Promise((r) => server.close(r)));
  const tab = await Tab.nieuw(cdp, 1280, 800);
  await tab.open('http://127.0.0.1:' + server.address().port + '/schermen/document/index.html');
  await tab.klik('[data-f="vb-zaaksysteem"]');
  const viaServer = await tab.js(`({ niveau: document.querySelector('#niveau .groot').textContent, eisen: document.querySelectorAll('#eisen .eis').length, letter: document.fonts.check('17px "Source Sans 3"') })`);
  const vb = Kern.beginDossier(Kern.naslag().voorbeelden.find((x) => x.id === 'zaaksysteem').invoer, { wie: 'x', rol: 'ambtenaar', wanneer: '2026-12-10T09:00:00.000Z' });
  controle('server: de pagina werkt ook via http, met het voorbeeld in één klik (SEAL-' + vb.niveau.geldend + ', ' + Kern.maakDocument(vb).tellingen.gekozen + ' eisen) en het eigen lettertype',
    viaServer.niveau === 'SEAL-' + vb.niveau.geldend && viaServer.eisen === Kern.maakDocument(vb).tellingen.gekozen && viaServer.letter && tab.fouten.length === 0, JSON.stringify(viaServer) + ' ' + tab.fouten.join(' | '));

  // een antwoord dat het niveau verlaagt vraagt een reden (de kern weigert zonder)
  const leesDossier = async () => JSON.parse(await tab.js('localStorage.getItem("schermen.document.dossier")'));
  await tab.klik('#geg-identificatienummer label:nth-child(2)');
  const gevraagd = await tab.js('!!document.querySelector("#geg-identificatienummer form[data-form=verlagen]")');
  const nogJa = (await leesDossier()).invoer.gegevens.identificatienummer;
  await tab.typ('#geg-identificatienummer #f-reden', 'Het BSN wordt niet in dit systeem vastgelegd.');
  await tab.klik('#geg-identificatienummer [data-f="form-doe"]');
  const lager = Kern.wijzigInvoer(vb, { gegevens: { identificatienummer: 'nee' } }, { wie: 'x', rol: 'ambtenaar', wanneer: '2026-12-10T09:01:00.000Z' }, 'Het BSN wordt niet in dit systeem vastgelegd.');
  let nu = await leesDossier();
  controle('verlagen: "ja" naar "nee" vraagt eerst een reden; daarna geeft het scherm het niveau van de kern (SEAL-' + lager.niveau.geldend + ') en staat de reden in het logboek',
    gevraagd && nogJa === 'ja' && nu.niveau.geldend === lager.niveau.geldend && (await tab.js('document.querySelector("#niveau .groot").textContent')) === 'SEAL-' + lager.niveau.geldend && nu.logboek.some((l) => l.reden === 'Het BSN wordt niet in dit systeem vastgelegd.'), JSON.stringify([gevraagd, nogJa, nu.niveau.geldend]));
  // weghalen en terugzetten: de eis komt terug, de wijziging blijft in het dossier staan als ingetrokken
  const terug = nu.eisen.find((e) => e.status === 'gekozen' && e.regel === 'R-GEKOZEN');
  await tab.klik('[data-f="weg-' + terug.id + '"]');
  await tab.typ('#eis-' + terug.id + ' #f-reden', 'Deze eis is hier niet nodig.');
  await tab.klik('#eis-' + terug.id + ' [data-f="form-doe"]');
  await tab.klik('#eis-' + terug.id + ' [data-soort="intrekken"]');
  await tab.typ('#eis-' + terug.id + ' #f-reden', 'Toch nodig, na overleg met de jurist.');
  await tab.klik('#eis-' + terug.id + ' [data-f="form-doe"]');
  nu = await leesDossier();
  controle('terugzetten: de doorgestreepte eis komt terug en de wijziging staat als ingetrokken in het dossier',
    nu.eisen.find((e) => e.id === terug.id).status === 'gekozen' && nu.wijzigingen[0].status === 'ingetrokken' && (await tab.js('document.querySelector("#eis-' + terug.id + '").dataset.stand')) === 'gekozen', JSON.stringify(nu.wijzigingen.map((w) => w.soort + ':' + w.status)));
  // hele tekst tonen: elk lid van elke eis, gelijk aan het document van de kern
  await tab.klik('[data-f="r-weergave"]');
  const heel = await tab.js('[...document.querySelectorAll("#eisen .eis[data-stand=gekozen]")].map((e) => e.querySelectorAll(".eis-lijf .leden > li").length || 1)');
  const kernLeden = Kern.maakDocument(nu).delen.find((x) => x.soort === 'eisen').blokken.filter((b2) => b2.soort === 'eis').map((b2) => b2.eis.leden.length);
  controle('hele tekst: met één klik staan alle leden van alle eisen er, en geen tekst wijkt af van de kern', gelijk(heel, kernLeden) && (await tab.js('document.querySelectorAll("[data-afwijking]").length')) === 0, heel.length + ' eisen');
  await tab.klik('[data-f="r-weergave"]');

  // de omschrijving in eigen woorden: de kern leest er soort en gegevens uit; overnemen is een aparte klik
  await tab.klik('[data-f="nieuw"]'); await tab.klik('[data-f="nieuw-ja"]');
  await tab.typ('#inv-oms', TAAK.omschrijving);
  const lees = Kern.stelVoor('. ' + TAAK.omschrijving), gelezen = await tab.js('document.getElementById("voorstel").textContent');
  await tab.klik('[data-f="neem-over"]');
  const overgenomen = JSON.parse(await tab.js('localStorage.getItem("schermen.document.dossier")')).invoer;
  controle('omschrijving: wat de kern eruit leest staat erbij met de woorden waarop het is herkend, en "Neem over" zet precies dat',
    Object.values(lees.gegevens).flat().every((w) => gelezen.includes(w)) && overgenomen.tendersoort === lees.tendersoorten[0].id && gelijk(Object.keys(overgenomen.gegevens).sort(), Object.keys(lees.gegevens).sort()), gelezen + ' ' + JSON.stringify(overgenomen.gegevens));
  // afdrukken: alleen het sjabloon komt op papier
  await tab.s('Emulation.setEmulatedMedia', { media: 'print' });
  const druk = await tab.js(`(() => { window.dispatchEvent(new Event('beforeprint')); const r = { blad: getComputedStyle(document.getElementById('blad')).display, balk: getComputedStyle(document.getElementById('balk')).display,
    sjabloon: getComputedStyle(document.getElementById('sjabloon')).display, eisen: document.querySelectorAll('#a4 article[data-eis]').length, stempel: document.querySelector('#a4 .stempel').textContent }; window.dispatchEvent(new Event('afterprint')); return r; })()`);
  await tab.s('Emulation.setEmulatedMedia', { media: '' });
  const drukDoc = Kern.maakDocument(Kern.laad(await tab.js('localStorage.getItem("schermen.document.dossier")')));
  controle('afdrukken: op papier staat alleen het sjabloon, met stempel en alle eisen van de kern', druk.blad === 'none' && druk.balk === 'none' && druk.sjabloon === 'block' && druk.eisen === drukDoc.tellingen.gekozen && druk.stempel === drukDoc.stempel, JSON.stringify(druk));
  controle('geen consolefouten (via de server)', tab.fouten.length === 0, tab.fouten.join(' | '));

  if (MET_FOTOS) {
    const groot = fs.readdirSync(FOTOS).filter((n) => n.endsWith('.png')).map((n) => [n, fs.statSync(path.join(FOTOS, n)).size]);
    controle('schermfoto\'s: ' + groot.length + ' stuks, elk onder 400 KB', groot.length >= 4 && groot.every((x) => x[1] < 400 * 1024), groot.map((x) => x[0] + ' ' + Math.round(x[1] / 1024) + ' KB').join(', '));
  }

  console.log('\nDe maat van deze variant voor de standaardtaak (van het lege document tot het contractsjabloon):');
  maten.forEach((m) => console.log('  ' + m.breedte + ' breed: ' + m.toestanden + ' toestanden, ' + m.klikken + ' klikken, ' + m.toetsen + ' toetsaanslagen, ' + m.woorden + ' woorden in beeld (' + m.woordenZonderEistekst + ' zonder de eistekst zelf)'));
  if (MET_FOTOS) fs.writeFileSync(path.join(HIER, 'maat.json'), JSON.stringify({ gemeten: new Date().toISOString().slice(0, 10), kern: Kern.naslag().bundel, taak: 'zaaksysteem voor een gemeente, van leeg document tot contractsjabloon', maten }, null, 2) + '\n');
  const mis = uitslag.filter((u) => !u.goed);
  console.log('\n' + (uitslag.length - mis.length) + ' van de ' + uitslag.length + ' controles geslaagd.');
  return mis.length ? 1 : 0;
}

main().then(async (code) => { await ruimOp(); process.exit(code); }, async (e) => { console.error('\nDe doorloop kon niet draaien: ' + (e && e.stack ? e.stack : e)); await ruimOp(); process.exit(2); });
