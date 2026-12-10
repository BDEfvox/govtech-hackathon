#!/usr/bin/env node
// Doorloop van de werkbank in headless Chrome (Chrome DevTools Protocol, geen afhankelijkheden; Node 22 of nieuwer).
//
//   node schermen/werkbank/doorloop.mjs            loopt de standaardtaak door op 1280×800 (lokale server, toetsenbord)
//                                                  en op 390×844 (los bestand via file://, klikken), en maakt schermfoto's
//   node schermen/werkbank/doorloop.mjs --chrome <pad>
//
// De standaardtaak: de jurist van het Kantoor beoordeelt zes zaken (met reden), daarna opent de jurist van de
// organisatie het dossier dat het besluit ontving, maakt het definitief en bekijkt het sjabloon.
// Het script controleert: geen consolefouten; de kern weigert vastleggen zonder reden; na elk besluit staat de focus
// op de volgende zaak; de eindstand van het scherm is teken voor teken gelijk aan wat de kern in Node voor dezelfde
// invoer geeft; het sjabloon in het venster is gelijk aan de export van de kern. Het telt ook de maat van de variant.
// Exitcode 0: alles goed. 1: minstens één controle faalt. 2: het script kon niet draaien.

import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HIER = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HIER, '..', '..');
const FOTOS = path.join(HIER, 'schermfotos');
const arg = (naam, standaard) => { const i = process.argv.indexOf(naam); return i > 0 ? process.argv[i + 1] : standaard; };
const CHROME = arg('--chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome');
const EXTRA = arg('--extra', '');           // map voor extra schermfoto's om na te kijken (smal, donker); niet nodig voor het bewijs
const MAX_FOTO = 400 * 1024;

// Wat de jurist doet, per zaak in de volgorde van de wachtrij. Redenen en teksten zijn voorbeelden.
// De kern maakt van een Wetwacht-signaal één zaak per geraakte eis; het plan volgt daarom de wachtrij zoals de
// kern haar geeft (maakPlan, verderop). STAPPEN is de standaardtaak (hiermee wordt de maat geteld). STAPPEN_B loopt de
// andere uitkomsten door: een eis voor iedereen in de bibliotheek, een kern-eis die mag vervallen, en een nieuwe
// tekst bij één eis van een signaal dat negen eisen raakt.
const AFWIJZEN = { toets: 'a', knop: 'Afwijzen', uitkomst: 'afgewezen' }, GOEDKEUREN = { toets: 'g', knop: 'Goedkeuren', uitkomst: 'goedgekeurd' }, TEKST = { toets: 't', knop: 'Andere tekst', uitkomst: 'aangepast' };
const STAPPEN = {
  toevoegen: { ...TEKST, reden: 'Voorbeeld: akkoord voor deze tender; een proefoverdracht maakt de eis toetsbaar.',
    bewerk: { achteraan: ' Leverancier toont de werking aan met een proefoverdracht.' } },
  weghalen: [{ ...AFWIJZEN, reden: 'Voorbeeld: dit is een kern-eis; zonder actueel bewijs is het niveau niet te controleren.' },
    { ...GOEDKEUREN, reden: 'Voorbeeld: bij één applicatie past de eis niet; voor andere tenders blijft zij gelden.' }],
  signaal: {
    'VS-af7b5831bd06': () => ({ ...AFWIJZEN, reden: 'Voorbeeld: gelezen; deze eis hoeft niet te veranderen.' }),
    'VS-5f825af8af0d': () => ({ ...AFWIJZEN, reden: 'Voorbeeld: uitspraak gelezen; de eis blijft ongewijzigd.' }),
    'VS-voorbeeld-archiefwet': () => ({ ...TEKST, foto: 'wet', reden: 'Voorbeeld: overbrengen moet ook na afloop zonder kosten kunnen.',
      bewerk: { zoek: 'De kosten zijn voor Leverancier.', door: 'De kosten zijn voor Leverancier, ook na het einde van de overeenkomst.' } }),
  },
};
const STAPPEN_B = {
  toevoegen: { ...GOEDKEUREN, bereik: 'bibliotheek', reden: 'Voorbeeld: deze eis is voor elke tender bruikbaar.' },
  weghalen: [{ ...GOEDKEUREN, reden: 'Voorbeeld: voor deze kleine opdracht mag de eis vervallen.' },
    { ...GOEDKEUREN, bereik: 'bibliotheek', reden: 'Voorbeeld: de eis vervalt voor iedereen.' }],
  signaal: {
    'VS-af7b5831bd06': (eisId) => (eisId === 'bijlage-a'
      ? { ...TEKST, reden: 'Voorbeeld: de bijlage noemt nu ook de wet.', bewerk: { achteraan: ' De indeling volgt de Aanbestedingswet 2012.' } }
      : { ...AFWIJZEN, reden: 'Voorbeeld: de wetswijziging raakt deze eis niet.' }),
    'VS-5f825af8af0d': () => ({ ...AFWIJZEN, reden: 'Voorbeeld: de uitspraak raakt deze eis niet.' }),
    'VS-voorbeeld-archiefwet': () => ({ ...AFWIJZEN, reden: 'Voorbeeld: dit signaal heeft geen gevolg.' }),
  },
};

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
async function nieuwePagina(cdp, { breedte, hoogte, schaal, mobiel }) {
  const { targetId } = await cdp.stuur('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await cdp.stuur('Target.attachToTarget', { targetId, flatten: true });
  const p = new Pagina(cdp, sessionId);
  cdp.luisteraars.push((m) => {
    if (m.sessionId !== sessionId) return;
    if (m.method === 'Runtime.exceptionThrown') p.fouten.push('uitzondering: ' + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text));
    if (m.method === 'Runtime.consoleAPICalled' && (m.params.type === 'error' || m.params.type === 'assert')) p.fouten.push('console.error: ' + m.params.args.map((a) => a.value || a.description).join(' '));
    if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') p.fouten.push('log: ' + m.params.entry.text + ' ' + (m.params.entry.url || ''));
  });
  await p.stuur('Runtime.enable'); await p.stuur('Log.enable'); await p.stuur('Page.enable');
  await p.stuur('Emulation.setDeviceMetricsOverride', { width: breedte, height: hoogte, deviceScaleFactor: schaal, mobile: !!mobiel });
  return p;
}

// ------------------------------------------------------------------------------------------ de doorloop
async function doorloop(p, { url, naam, toetsenbord, fotos, plan }) {
  const PLAN = plan;
  await p.stuur('Page.navigate', { url });
  await p.wachtOp(`document.body.getAttribute('data-klaar') === 'ja' && document.fonts.status === 'loaded'`, 'de pagina is klaar');
  const gekozen = () => p.js(`(document.querySelector('.rij[aria-current="true"]') || {getAttribute(){return null}}).getAttribute('data-rij')`);
  const open0 = await p.js(`Werkbank.stand().kantoor.zaken.filter((z) => z.status === 'open').map((z) => z.id + ':' + z.soort)`);
  toets(naam + ': de wachtrij begint met ' + PLAN.length + ' open zaken (drie van ambtenaren, de rest van Wetwacht: één per geraakte eis)', open0.length === PLAN.length && open0.join() === PLAN.map((s) => s.zaakId + ':' + s.soort).join(), open0.join(' '));
  toets(naam + ': de teller in de kop toont wat de kern geeft', await p.js(`document.getElementById('teller-open').textContent`) === String(PLAN.length));
  toets(naam + ': niets steekt uit bij ' + (toetsenbord ? '1280' : '390') + ' pixels', await p.js(`document.documentElement.scrollWidth <= window.innerWidth`));
  await p.lees('#lijst'); p.toestand();                                   // toestand 1: de wachtrij
  if (EXTRA) {
    await p.foto(naam.split(' ')[0] + '-begin.png', EXTRA);
    await p.stuur('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'dark' }] });
    await slaap(300);
    await p.foto(naam.split(' ')[0] + '-begin-donker.png', EXTRA);
    await p.stuur('Emulation.setEmulatedMedia', { features: [] });
  }
  if (fotos.start) await p.foto(fotos.start);

  // Vastleggen zonder reden: de kern weigert, de melding staat bij het veld, de zaak blijft open. Telt niet mee in de maat.
  p.telt = false;
  if (toetsenbord) { await p.toets('g'); await p.toets('Enter', { ctrl: true }); }
  else { await p.klik('.rij', ''); await p.klik('.vak-dicht .knop', 'Goedkeuren'); await p.klik('#vak-leg'); }
  toets(naam + ': vastleggen zonder reden wordt door de kern geweigerd, met melding bij het veld',
    (await p.js(`document.getElementById('fout-reden').textContent`)).includes('reden') && (await p.js(`Werkbank.stand().kantoor.zaken.filter((z) => z.status === 'open').length`)) === PLAN.length
    && await p.js(`document.activeElement.id === 'vak-reden' && document.activeElement.getAttribute('aria-invalid') === 'true'`));
  await p.toets('Escape');
  if (toetsenbord) {
    await p.toets('?');
    const open = await p.js(`document.getElementById('toetsen').open`);
    await p.toets('Escape');
    toets(naam + ': ? toont de toetsen en Esc sluit ze', open && !(await p.js(`document.getElementById('toetsen').open`)));
  } else await p.klik('.terug');
  p.telt = true;

  const tijden = [];
  for (let i = 0; i < PLAN.length; i++) {
    const stap = PLAN[i], zaakId = open0[i].split(':')[0];
    if (!toetsenbord && i === 0) await p.klik(`.rij[data-rij="${zaakId}"]`);     // smal: daarna opent de volgende zaak vanzelf
    toets(naam + ': zaak ' + zaakId + ' is gekozen' + (i && toetsenbord ? ' en heeft na het vorige besluit de focus' : ''),
      (await gekozen()) === zaakId && (!toetsenbord || await p.js(`document.activeElement.getAttribute('data-rij')`) === zaakId));
    await p.lees('#rol'); p.toestand();                                   // de zaak: eerst het waarom, dan het verschil
    if (EXTRA) await p.foto(naam.split(' ')[0] + '-zaak-' + zaakId + '.png', EXTRA);
    if (i === 1 && fotos.zaak) await p.foto(fotos.zaak);
    if (toetsenbord) await p.toets(stap.toets); else await p.klik('.vak-dicht .knop', stap.knop);
    await p.wachtOp(`!!document.getElementById('vak-reden')`, 'het besluitvak is open');
    p.toestand();                                                         // het besluitvak
    if (stap.bewerk) {
      toets(naam + ': zaak ' + zaakId + ' zet de cursor in de tekst van de eis', await p.js(`document.activeElement.id === 'vak-tekst'`));
      if (stap.bewerk.achteraan) {
        await p.js(`(() => { const t = document.getElementById('vak-tekst'); t.setSelectionRange(t.value.length, t.value.length); })()`);
        p.maat.toetsen++;                                                 // de cursor naar het einde: één toets
        await p.typ(stap.bewerk.achteraan);
      } else {
        const gevonden = await p.js(`(() => { const t = document.getElementById('vak-tekst'), i = t.value.indexOf(${JSON.stringify(stap.bewerk.zoek)}); if (i < 0) return false; t.setSelectionRange(i, i + ${stap.bewerk.zoek.length}); return true; })()`);
        if (!gevonden) throw new Error('De zin om te vervangen staat niet in de eistekst: ' + stap.bewerk.zoek);
        p.maat.klikken++;                                                 // de zin selecteren: één keer slepen
        await p.typ(stap.bewerk.door);
      }
      await p.wachtOp(`!!document.querySelector('#blok-verschil .zin.nieuw')`, 'het verschil toont de nieuwe zin');
      toets(naam + ': zaak ' + zaakId + ' toont het verschil per zin met woorden naast de kleur',
        await p.js(`Array.from(document.querySelectorAll('#blok-verschil .zin.nieuw .zin-woord')).some((e) => e.textContent === 'nieuw')`));
      if (i === 0 && fotos.tekst) await p.foto(fotos.tekst);
      if (stap.foto === 'wet' && fotos.wet) await p.foto(fotos.wet);
      if (toetsenbord) { await p.toets('Tab'); await p.toets('Tab'); } else await p.klik('#vak-reden');
    }
    toets(naam + ': zaak ' + zaakId + ' zet de cursor in het veld "Reden"', await p.js(`document.activeElement.id === 'vak-reden' && document.activeElement.value === ''`));
    await p.typ(stap.reden);
    toets(naam + ': zaak ' + zaakId + ' neemt de reden letterlijk over (lettertoetsen doen niets in een tekstveld)', await p.js(`document.getElementById('vak-reden').value`) === stap.reden);
    if (stap.bereik) await p.klik(`input[name="bereik"][value="${stap.bereik}"]`);
    await p.lees('#vak');
    if (i === 1 && fotos.vak) await p.foto(fotos.vak);
    if (toetsenbord) await p.toets('Enter', { ctrl: true }); else await p.klik('#vak-leg');
    await p.wachtOp(`Werkbank.stand().kantoor.zaken.find((z) => z.id === '${zaakId}').status === 'besloten'`, 'zaak ' + zaakId + ' is besloten');
    tijden.push(await p.js(`Werkbank.stand().kantoor.zaken.find((z) => z.id === '${zaakId}').besluit.door.wanneer`));
  }

  // De wachtrij is leeg: het scherm toont wat de dossiers ontvingen.
  await p.wachtOp(`!!document.querySelector('[data-dossier]')`, 'het overzicht van de dossiers');
  toets(naam + ': de wachtrij is leeg en de teller staat op nul', await p.js(`document.getElementById('teller-open').textContent`) === '0');
  await p.lees('#rol'); p.toestand();
  if (fotos.leeg) await p.foto(fotos.leeg);
  const kaarten = await p.js(`Array.from(document.querySelectorAll('[data-dossier]')).map((k) => ({ id: k.getAttribute('data-dossier'), tekst: k.innerText }))`);

  // De jurist van de organisatie: het dossier openen, definitief maken, het sjabloon bekijken.
  if (toetsenbord) await p.toets('d'); else { await p.klik('.tab[data-weergave="dossiers"]'); await p.klik('.rij'); }
  await p.wachtOp(`!!document.getElementById('knop-definitief')`, 'het dossier dat definitief kan worden');
  await p.lees('#rol'); p.toestand();
  await p.klik('#knop-definitief');
  await p.wachtOp(`Werkbank.stand().dossiers[0].status === 'definitief'`, 'het dossier is definitief');
  p.toestand();
  if (fotos.dossier) await p.foto(fotos.dossier);
  await p.klik('#knop-sjabloon');
  await p.wachtOp(`document.getElementById('sjabloon').open`, 'het sjabloon is open');
  p.toestand();
  const sjabloon = { kop: await p.js(`document.getElementById('sjabloon-kop').textContent`), html: await p.js(`document.getElementById('sjabloon-inhoud').srcdoc`), regel: await p.js(`document.getElementById('sjabloon-regel').textContent`) };
  const stand = await p.js(`JSON.stringify(Werkbank.stand())`);
  if (EXTRA) {                                                            // een besloten zaak met haar spoor, om na te kijken
    await p.js(`document.getElementById('sjabloon').close()`);
    p.telt = false;
    await p.klik('.tab[data-weergave="wachtrij"]'); await p.klik('.rij.klaar'); await p.js(`document.getElementById('rol').scrollTo(0, 400)`);
    await p.foto(naam.split(' ')[0] + '-besloten.png', EXTRA);
  }
  toets(naam + ': geen fouten in de console', p.fouten.length === 0, p.fouten.join(' | ').slice(0, 300));
  return { stand, tijden, kaarten, sjabloon, maat: p.maat };
}

// ------------------------------------------------------------------------------------------ dezelfde invoer door de kern in Node
vm.runInThisContext(fs.readFileSync(path.join(REPO, 'kern', 'dist', 'kern.js'), 'utf8'), { filename: 'kern/dist/kern.js' });
vm.runInThisContext(fs.readFileSync(path.join(HIER, 'opbouw.js'), 'utf8'), { filename: 'opbouw.js' });
const Kern = globalThis.Kern, Opbouw = globalThis.WerkbankOpbouw;

/** Het plan bij de wachtrij van de kern: per open zaak, in volgorde, de stap die bij haar soort of signaal hoort. */
function maakPlan(stappen) {
  let weghalen = 0;
  return Opbouw.bouw(Kern).kantoor.zaken.filter((z) => z.status === 'open').map((z) => {
    const stap = z.soort === 'eis-toevoegen' ? stappen.toevoegen : z.soort === 'eis-weghalen' ? stappen.weghalen[weghalen++] : stappen.signaal[z.herkomst.signaalId](z.voorstel.eisIds[0]);
    return { ...stap, soort: z.soort, zaakId: z.id };
  });
}
const PLAN = maakPlan(STAPPEN), PLAN_B = maakPlan(STAPPEN_B);

function kernVoorDezelfdeInvoer(PLAN, tijden, tijdDefinitief) {
  let { kantoor, dossiers } = Opbouw.bouw(Kern);
  const open = kantoor.zaken.filter((z) => z.status === 'open').map((z) => z.id);
  PLAN.forEach((stap, i) => {
    const zaak = kantoor.zaken.find((z) => z.id === open[i]);
    let eis = null;
    if (stap.uitkomst === 'aangepast') {
      const basis = zaak.voorstel.eis || Kern.kiesEisen({}, 2, kantoor.bibliotheek).find((e) => e.id === zaak.voorstel.eisIds[0]);
      const tekst = basis.tekst.slice();
      if (stap.bewerk.achteraan) tekst[tekst.length - 1] += stap.bewerk.achteraan;
      else { const n = tekst.findIndex((l) => l.includes(stap.bewerk.zoek)); tekst[n] = tekst[n].replace(stap.bewerk.zoek, stap.bewerk.door); }
      eis = { titel: basis.titel, tekst, hoofdstuk: basis.hoofdstuk, bron: basis.bron };
    }
    kantoor = Kern.besluitKantoor(kantoor, zaak.id, { uitkomst: stap.uitkomst, reden: stap.reden, bereik: stap.bereik || 'alleen-deze-tender', eis,
      door: { wie: 'E. Jurist (voorbeeld)', rol: 'kantoor', functie: 'jurist van het Kantoor', wanneer: tijden[i] } });
    dossiers = dossiers.map((d) => Kern.verwerkBesluiten(d, kantoor, tijden[i]));
  });
  dossiers[0] = Kern.maakDefinitief(dossiers[0], { wie: 'D. Jurist (voorbeeld)', rol: 'jurist', functie: 'jurist van de organisatie', wanneer: tijdDefinitief });
  return { kantoor, dossiers };
}
function vergelijk(naam, uit, plan) {
  const scherm = JSON.parse(uit.stand);
  const kern = kernVoorDezelfdeInvoer(plan, uit.tijden, scherm.dossiers[0].logboek.at(-1).wanneer);
  toets(naam + ': de eindstand van het scherm (Kantoor en drie dossiers) is gelijk aan de kern in Node', JSON.stringify(kern) === uit.stand,
    kern.kantoor.zaken.map((z) => z.id + '=' + (z.besluit ? z.besluit.uitkomst : 'open')).join(' '));
  kern.dossiers.forEach((d, i) => {
    const kaart = uit.kaarten.find((k) => k.id === d.id), voorDefinitief = i === 0 ? { mag: true, redenen: [] } : d.poort;
    const blok = voorDefinitief.redenen.filter((r) => r.blokkeert);
    toets(naam + ': dossier ' + d.id + ' toont ' + (voorDefinitief.mag ? '"kan definitief worden"' : '"kan nog niet definitief worden" met de reden van de kern'),
      !!kaart && (voorDefinitief.mag ? kaart.tekst.includes('Kan definitief worden') : kaart.tekst.includes('Kan nog niet definitief worden') && blok.every((r) => kaart.tekst.includes(r.tekst))),
      blok.map((r) => r.tekst).join(' ').slice(0, 120));
  });
  const doc = Kern.maakDocument(kern.dossiers[0]);
  toets(naam + ': het sjabloon in het venster is gelijk aan de export van de kern (stempel ' + doc.stempel + ', ' + doc.tellingen.gekozen + ' eisen)',
    uit.sjabloon.html === Kern.exporteer(doc, 'html').inhoud && uit.sjabloon.kop === doc.titel + ' · ' + doc.stempel && doc.stempel === 'DEFINITIEF'
    && uit.sjabloon.regel === doc.stempel + '. ' + doc.tellingen.gekozen + ' eisen gelden, ' + doc.tellingen.afgevallen + ' gelden niet. ' + doc.tellingen.openPlekken + ' open plekken.');
  return kern;
}

// ------------------------------------------------------------------------------------------ uitvoeren
let chrome, server;
try {
  fs.mkdirSync(FOTOS, { recursive: true });
  server = await startServer();
  chrome = await startChrome();
  const cdp = new Cdp(chrome.ws); await cdp.open();

  const breed = await nieuwePagina(cdp, { breedte: 1280, hoogte: 800, schaal: 1 });
  const viaServer = 'http://127.0.0.1:' + server.address().port + '/schermen/werkbank/index.html';
  const uitBreed = await doorloop(breed, { url: viaServer, naam: '1280 server', toetsenbord: true, plan: PLAN,
    fotos: { start: '1-wachtrij-1280.png', tekst: '2-andere-tekst-1280.png', wet: '3-wetwacht-1280.png', leeg: '4-wachtrij-leeg-1280.png', dossier: '5-dossier-definitief-1280.png' } });
  const kern = vergelijk('1280 server', uitBreed, PLAN);

  const smal = await nieuwePagina(cdp, { breedte: 390, hoogte: 844, schaal: 2, mobiel: true });
  const uitSmal = await doorloop(smal, { url: pathToFileURL(path.join(HIER, 'index.html')).href, naam: '390 file://', toetsenbord: false, plan: PLAN, fotos: { vak: '6-besluitvak-390.png' } });
  vergelijk('390 file://', uitSmal, PLAN);

  const anders = await nieuwePagina(cdp, { breedte: 1280, hoogte: 800, schaal: 1 });
  vergelijk('andere uitkomsten', await doorloop(anders, { url: viaServer, naam: 'andere uitkomsten', toetsenbord: true, plan: PLAN_B, fotos: {} }), PLAN_B);

  const m = uitBreed.maat, ms = uitSmal.maat;
  console.log('\nDe maat van de variant (standaardtaak: ' + PLAN.length + ' besluiten, dossier definitief, sjabloon open)');
  console.log('  1280, toetsenbord: ' + m.toestanden + ' toestanden, ' + m.klikken + ' klikken, ' + m.toetsen + ' toetsaanslagen (waarvan ' + PLAN.reduce((t, s) => t + [...s.reden].length, 0) + ' voor de redenen), ' + m.woorden + ' woorden te lezen');
  console.log('  390, klikken:      ' + ms.toestanden + ' toestanden, ' + ms.klikken + ' klikken, ' + ms.toetsen + ' toetsaanslagen, ' + ms.woorden + ' woorden te lezen');
  console.log('  eindstand: ' + kern.dossiers.map((d) => d.invoer.naam + ' ' + (d.status === 'definitief' ? 'definitief' : d.poort.mag ? 'kan definitief worden' : 'kan nog niet definitief worden')).join('; '));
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
