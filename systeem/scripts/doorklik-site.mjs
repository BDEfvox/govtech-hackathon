#!/usr/bin/env node
// Doorkliktest van de site in een echte browser: Chrome headless, aangestuurd via het Chrome DevTools Protocol.
// Geen npm-afhankelijkheden: Node 24 heeft een globale WebSocket en fetch.
//
// Gebruik (vanuit systeem/):
//   npm run doorklik:site
//   npm run doorklik:site -- --casus bag --route zelf --breedte 390 --uit /tmp/fotos
//   npm run doorklik:site -- --root /pad/naar/andere/checkout     (test de site van een andere checkout)
//   npm run doorklik:site -- --hulp
//
// Het script start zelf `node src/node/server.js --mock --poort <vrije poort>` en Chrome met een tijdelijk profiel,
// loopt per casus, route en breedte door de site, start het paneel "Eisen meetbaar maken" en meet onderweg.
// Het eindigt met een lijst PASS/FAIL en exitcode 0 (alles goed), 1 (minstens één FAIL) of 2 (de test zelf kon niet draaien).

import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/* =====================================================================================================
   1. CONFIG. Pas dit blok aan als de site of het paneel verandert.
   Zoek zo veel mogelijk op zichtbare tekst en data-attributen, zo weinig mogelijk op klassen.
   Een stap is een object met `doe`:
     klik  { selector?, tekst?, binnen? }               echte muisklik op het eerste zichtbare element dat past
     typ   { selector? | label?, tekst }                typt in een tekstveld (gevonden op labeltekst of selector)
     kies  { selector? | label?, waarde? | optie? }     kiest in een keuzelijst: op optiewaarde of op optietekst (regex)
     vink  { selector? | label?, aan: true }            zet een vinkje of keuzerondje aan (echte klik)
   Extra velden: `optioneel: true` (ontbreken is geen FAIL), `alleenAlsLeeg: true` (alleen een lege keuzelijst invullen),
   `gaatVerder: true` (deze klik brengt zelf naar het volgende scherm; dan klikt het script niet op Volgende),
   `anders: [stappen]` (is het element er niet of staat het uit, voer dan deze stappen uit).
   In tekst en selectors worden {organisatie}, {tender}, {niveau}, {scope}, {omvang} en {id} vervangen door de casuswaarden.
   ===================================================================================================== */

// Standaardselectie als je niets meegeeft.
const STANDAARD = {
  casussen: ['bag', 'zaaksysteem'],
  routes: ['gegevens', 'zelf'],
  breedtes: [390, 1280],
};

// Casuswaarden die site/js/casussen.js niet geeft (daar staat `selectie` alleen bij sommige casussen).
// Dit zijn AANNAMES VAN DE TEST, alleen om door de route "Ik weet het niveau al" te komen.
const CASUS_AANNAMES = {
  zaaksysteem: { niveau: 3, scope: 'saas', omvang: 'klein' }, // zelfde als het voorbeeld in systeem/KOPPELING-SITE.md
  standaard: { niveau: 2, scope: 'saas', omvang: 'klein' },
};

// De twee hoofdroutes van de site. Beide eindigen op het resultaatscherm (stap "resultaat", zelfResultaat in schermen-b.js).
const ROUTES = {
  gegevens: {
    naam: 'Probeer een voorbeeld',
    begin: [{ doe: 'klik', selector: 'button[data-casus="{id}"]' }],
    // Wat het script per scherm invult voordat het op Volgende klikt. Sleutel: de stap uit de hash (#stap=...).
    perScherm: {
      // "Welk niveau past bij uw systeem?" (voorstelHtml in schermen-b.js): het voorstel komt uit de SEAL-formule
      // (js/niveau.js). De ambtenaar bevestigt met één knop; die gaat zelf verder, er is geen Volgende.
      indeling: [
        {
          doe: 'klik', selector: '[data-niveau-actie="bevestig"]', tekst: /^Bevestig SEAL-\d$/i, gaatVerder: true,
          // Geen voorstel: zelf kiezen onder "Zelf een ander niveau kiezen".
          anders: [
            { doe: 'kies', label: /^SEAL-niveau$/i, waarde: 'seal{niveau}' },
            { doe: 'klik', selector: '[data-niveau-actie="kies"]', tekst: /Kies dit niveau/i, gaatVerder: true },
          ],
        },
      ],
    },
  },
  zelf: {
    naam: 'Ik weet het niveau al',
    // Sinds 92abeee toont de site deze ingang alleen als CS.toonIngangen waar is, en dat staat nergens aan.
    // De test zet de vlag in de pagina aan om de route en het paneel bij deze ingang te blijven testen; zolang de site
    // het zelf niet doet, meldt het rapport dat als INFO.
    vlag: 'toonIngangen',
    begin: [{ doe: 'klik', selector: '#knop-volgende', tekst: /^Start$/i }],
    perScherm: {
      aankoop: [
        { doe: 'typ', label: /Voor welke organisatie werkt u/i, tekst: '{organisatie}' },
        { doe: 'kies', label: /Waarvoor is de tender/i, waarde: '{tender}' },
        { doe: 'vink', label: /Ik weet het niveau of profiel al/i, aan: true },
        { doe: 'kies', label: /^SEAL-niveau of profiel$/i, waarde: 'seal{niveau}' },
        { doe: 'kies', label: /^Scope$/i, waarde: '{scope}' },
        { doe: 'kies', label: /^Omvang$/i, waarde: '{omvang}', optioneel: true },
      ],
    },
  },
};

// Navigatie en het resultaatscherm.
const SITE = {
  volgende: { doe: 'klik', selector: '#knop-volgende' },
  foutmeldingen: '#fouten',
  resultaatStap: 'resultaat',
  // Op het resultaatscherm moet dit zichtbaar zijn: één niveau voor het hele systeem en een eisenlijst.
  // Groep 1 is het niveau, groep 2 het aantal eisen (daarmee vergelijkt het script wat het paneel naar de server stuurt).
  resultaatTekst: /SEAL-(\d+): (\d+) eis(en)? voor het hele systeem/i,
  maxSchermen: 8,
};

// Het paneel "Eisen meetbaar maken" (Ons systeem) op het resultaatscherm.
const PANEEL = {
  // Het paneel is het eerste element dat aan een selector voldoet én de kop bevat; anders de sectie rond een kop met deze tekst.
  wortel: ['[data-os-paneel]', '#os-sectie'],
  kop: /Eisen meetbaar maken/i,
  // Staat het paneel in een dichtgeklapt <details> (zoals "Meer" op het resultaatscherm), dan opent het script dat
  // met een echte klik op de <summary>, zoals een gebruiker moet doen, en meldt het dat als INFO.
  openIngeklapt: true,
  // Tekst in het paneel zodra de verbinding met de API bekend is.
  verbonden: /Verbonden met Ons systeem/i,
  onbereikbaar: /niet bereikbaar/i,
  // De startknop: eerst op data-attribuut én tekst, anders op één van beide.
  start: { selector: '[data-os="start"]', tekst: /Maak de eisen meetbaar/i },
  // Stappen binnen het paneel vóór de start.
  voorStart: [
    { doe: 'typ', binnen: 'paneel', label: /Uw naam/i, tekst: 'Doorkliktest', optioneel: true },
  ],
  // Verplichte keuzelijsten in het paneel (eerste optie "Kies") die nog leeg zijn, vult het script zelf in.
  // Voorkeur per label; zonder voorkeur kiest het de eerste optie die niet "Weet ik niet" is.
  voorkeuren: [
    { label: /Bestuurslaag/i, optie: /Gemeente/i },
    { label: /Leveringsmodel/i, optie: /SaaS|Software als dienst/i },
    { label: /persoonsgegevens/i, optie: /^Ja$/i },
    { label: /scope/i, optie: /Applicatie als dienst|SaaS/i },
    { label: /Omvang/i, optie: /Eén applicatie|klein/i },
  ],
  verplichtEerste: /^Kies$/i,
  // Klaar = alle `klaar`-teksten staan in het paneel en geen `bezig`-tekst meer. Een `fout`-tekst = mislukt.
  uitkomst: {
    klaar: [/Programma van Eisen/i],
    bezig: [/Bezig met meetbaar maken/i, /Metis controleert/i, /Bezig met de analyse/i],
    fout: [/niet gelukt/i, /is mislukt/i, /Opnieuw ophalen/i, /Probeer opnieuw/i],
    maxMs: 120000,
  },
  // Generieke controle: na de analyse minstens één voorstel met een waarde, en er staat zichtbaar MOCK.
  voorstel: { selector: '[data-os-vid]', idAttribuut: 'data-os-vid', waarde: /voorstel:\s*(\S.*?)(?:\s+Metis vraagt aandacht)?$/i },
  mock: /\bMOCK\b/,
  // Klikken in het paneel na de uitkomst. Bij elke klik meet het script of de pagina wegscrollt.
  // binnen: 'voorstel' = binnen het eerste voorstel, 'paneel' = binnen het paneel.
  klikken: [
    { naam: 'open het eerste voorstel', binnen: 'voorstel', selector: 'summary' },
    { naam: 'Akkoord bij het eerste voorstel', binnen: 'voorstel', tekst: /^Akkoord$/i, optioneel: true },
    { naam: 'Andere waarde (formulier open)', binnen: 'voorstel', tekst: /^Andere waarde$/i, optioneel: true },
    { naam: 'Annuleren (formulier dicht)', binnen: 'voorstel', tekst: /^Annuleren$/i, optioneel: true },
  ],
  // Zoveel pixels mag het aangeklikte onderdeel in beeld verschuiven voordat het "wegscrollen" heet.
  maxVerschuiving: 80,
  // Welke API-verzoeken een run met het paneel moet doen, en welke niet meer.
  // De aanvraag waarmee het paneel start: het aantal gekozen eisen en het niveau moeten gelijk zijn aan het resultaatscherm.
  aanvraag: {
    methode: 'POST', pad: /^\/api\/meetbaar$/,
    aantal: (body) => (Array.isArray(body && body.gekozen) ? body.gekozen.length : null),
    niveau: (body) => (body && body.casus && body.casus.selectie ? body.casus.selectie.niveau : null),
  },
  api: {
    verwacht: [
      { methode: 'POST', pad: /^\/api\/meetbaar$/, naam: 'POST /api/meetbaar' },
      { methode: 'POST', pad: /^\/api\/meetbaar\/[^/]+\/metis-clausules$/, naam: 'POST /api/meetbaar/:id/metis-clausules' },
    ],
    verboden: [
      { pad: /^\/api\/analyses/, naam: '/api/analyses (oude stroom)' },
    ],
  },
};

// Overig.
const ALGEMEEN = {
  chrome: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  bezettePoorten: [8787, 8788, 8795], // daar draaien andere processen: nooit gebruiken
  hoogte: { 390: 844, standaard: 900 },
  negeerVerzoeken: [/\/favicon\.ico$/], // verzoeken die de browser zelf doet
  volledigeFotoMaxHoogte: 16000,
};

/* =====================================================================================================
   2. Opties van de opdrachtregel
   ===================================================================================================== */

const HIER = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HIER, '..', '..');

function leesOpties(argv) {
  const o = {
    casussen: STANDAARD.casussen, routes: STANDAARD.routes, breedtes: STANDAARD.breedtes,
    uit: '', root: REPO, url: '', paneel: true, zichtbaar: false, chrome: ALGEMEEN.chrome, hulp: false,
  };
  const lijst = (s) => String(s || '').split(',').map((x) => x.trim()).filter(Boolean);
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const volgende = () => { const v = argv[++i]; if (v == null) throw new Error(`Optie ${a} mist een waarde.`); return v; };
    if (a === '--casus') o.casussen = lijst(volgende());
    else if (a === '--route') o.routes = lijst(volgende());
    else if (a === '--breedte') o.breedtes = lijst(volgende()).map(Number);
    else if (a === '--uit') o.uit = path.resolve(volgende());
    else if (a === '--root') o.root = path.resolve(volgende());
    else if (a === '--url') o.url = volgende().replace(/\/+$/, '');
    else if (a === '--zonder-paneel') o.paneel = false;
    else if (a === '--zichtbaar') o.zichtbaar = true;
    else if (a === '--chrome') o.chrome = volgende();
    else if (a === '--hulp' || a === '-h' || a === '--help') o.hulp = true;
    else throw new Error(`Onbekende optie: ${a}. Zie --hulp.`);
  }
  for (const r of o.routes) if (!ROUTES[r]) throw new Error(`Onbekende route '${r}'. Kies uit: ${Object.keys(ROUTES).join(', ')}.`);
  for (const b of o.breedtes) if (!Number.isInteger(b) || b < 200 || b > 4000) throw new Error(`Ongeldige breedte '${b}'.`);
  return o;
}

const HULPTEKST = `Doorkliktest van de site in Chrome headless (zonder npm-afhankelijkheden).

  npm run doorklik:site -- [opties]

  --casus a,b        casussen op id of deel van de titel (standaard: ${STANDAARD.casussen.join(',')})
  --route a,b        ${Object.entries(ROUTES).map(([k, r]) => `${k} (${r.naam})`).join(', ')} (standaard: beide)
  --breedte a,b      breedtes in px (standaard: ${STANDAARD.breedtes.join(',')})
  --uit <map>        map voor screenshots en rapport.json (standaard: een nieuwe tijdelijke map buiten de repo)
  --root <pad>       start de server van een andere checkout (standaard: deze repo)
  --url <basis>      test een server die al draait in plaats van er zelf een te starten (moet in mockmodus draaien)
  --zonder-paneel    alleen de routes, het paneel niet testen
  --zichtbaar        Chrome met venster, om mee te kijken
  --chrome <pad>     ander pad naar Chrome

Exitcode: 0 alles PASS, 1 minstens één FAIL, 2 de test zelf kon niet draaien.`;

/* =====================================================================================================
   3. Processen: server en Chrome, en altijd opruimen
   ===================================================================================================== */

const OPRUIMEN = [];
const KINDEREN = new Set();
const AANGEMAAKT = new Set(); // ids van analyses en meetbaar-resultaten die deze test op de server aanmaakte
let opgeruimd = false;

async function ruimOp() {
  if (opgeruimd) return;
  opgeruimd = true;
  while (OPRUIMEN.length) {
    const f = OPRUIMEN.pop();
    try { await f(); } catch { /* opruimen gaat door */ }
  }
}
// Laatste redmiddel als het proces toch stopt: kinderen hard stoppen.
process.on('exit', () => {
  for (const k of KINDEREN) { try { process.kill(-k.pid, 'SIGKILL'); } catch { try { k.kill('SIGKILL'); } catch { /* weg */ } } }
});
for (const sig of ['SIGINT', 'SIGTERM', 'SIGHUP']) {
  process.on(sig, () => { console.error(`\nAfgebroken (${sig}). Server en Chrome worden gestopt.`); ruimOp().finally(() => process.exit(2)); });
}

const slaap = (ms) => new Promise((r) => setTimeout(r, ms));

function start(cmd, args, opties) {
  const kind = spawn(cmd, args, { ...opties, detached: true }); // eigen procesgroep: zo stoppen ook de hulpprocessen van Chrome
  KINDEREN.add(kind);
  kind.on('exit', () => KINDEREN.delete(kind));
  return kind;
}
async function stop(kind) {
  if (!kind || kind.exitCode != null || kind.signalCode != null) return;
  const weg = new Promise((r) => kind.once('exit', r));
  try { process.kill(-kind.pid, 'SIGTERM'); } catch { try { kind.kill('SIGTERM'); } catch { /* weg */ } }
  const op = await Promise.race([weg.then(() => true), slaap(3000).then(() => false)]);
  if (!op) { try { process.kill(-kind.pid, 'SIGKILL'); } catch { try { kind.kill('SIGKILL'); } catch { /* weg */ } } await Promise.race([weg, slaap(2000)]); }
}

function vrijePoort() {
  return new Promise((resolve, reject) => {
    const s = net.createServer();
    s.unref();
    s.on('error', reject);
    s.listen(0, '127.0.0.1', () => {
      const { port } = s.address();
      s.close(() => (ALGEMEEN.bezettePoorten.includes(port) ? vrijePoort().then(resolve, reject) : resolve(port)));
    });
  });
}

async function startServer(root) {
  const serverJs = path.join(root, 'systeem', 'src', 'node', 'server.js');
  if (!existsSync(serverJs)) throw new Error(`Geen server gevonden op ${serverJs}. Klopt --root?`);
  const poort = await vrijePoort();
  const kind = start(process.execPath, [serverJs, '--mock', '--poort', String(poort)], {
    cwd: path.join(root, 'systeem'), stdio: ['ignore', 'pipe', 'pipe'],
  });
  let uitvoer = '';
  kind.stdout.on('data', (d) => { uitvoer += d; });
  kind.stderr.on('data', (d) => { uitvoer += d; });
  OPRUIMEN.push(() => stop(kind));
  // De server bewaart elke analyse als systeem/data/sessies/<id>.json (gitignored). Na afloop wissen we alleen de
  // bestanden van de ids die deze test zelf aanmaakte; die staan in AANGEMAAKT (zie Tabblad.gebeurtenis).
  const sessies = path.join(root, 'systeem', 'data', 'sessies');
  const bestondAl = existsSync(sessies);
  OPRUIMEN.push(async () => {
    for (const id of AANGEMAAKT) if (/^[a-z0-9_-]{4,64}$/i.test(id)) await fs.rm(path.join(sessies, `${id}.json`), { force: true });
    if (!bestondAl) await fs.rmdir(sessies).catch(() => {}); // alleen als hij leeg is
  });
  const basis = `http://127.0.0.1:${poort}`;
  const tot = Date.now() + 20000;
  while (Date.now() < tot) {
    if (kind.exitCode != null) throw new Error(`De server stopte meteen (code ${kind.exitCode}):\n${uitvoer}`);
    try { const r = await fetch(`${basis}/api/status`); if (r.ok) return { basis, kind, uitvoer: () => uitvoer }; } catch { /* nog niet klaar */ }
    await slaap(150);
  }
  throw new Error(`De server antwoordde niet binnen 20 s op ${basis}/api/status:\n${uitvoer}`);
}

async function controleerMock(basis) {
  const r = await fetch(`${basis}/api/status`);
  if (!r.ok) throw new Error(`${basis}/api/status gaf ${r.status}.`);
  const s = await r.json();
  const provider = s && s.ai && s.ai.provider;
  if (provider !== 'mock') {
    throw new Error(`De server draait niet in mockmodus (provider: ${provider || 'onbekend'}). Deze test praat nooit met GreenPT; start de server met --mock.`);
  }
  return s;
}

async function startChrome(pad, zichtbaar) {
  if (!existsSync(pad)) throw new Error(`Chrome niet gevonden op ${pad}. Geef het pad mee met --chrome.`);
  const profiel = await fs.mkdtemp(path.join(os.tmpdir(), 'doorklik-chrome-'));
  OPRUIMEN.push(() => fs.rm(profiel, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }));
  const args = [
    '--remote-debugging-port=0', `--user-data-dir=${profiel}`,
    '--no-first-run', '--no-default-browser-check', '--disable-background-networking', '--disable-component-update',
    '--disable-sync', '--disable-extensions', '--disable-default-apps', '--mute-audio', '--hide-scrollbars',
    '--disable-features=Translate,MediaRouter,OptimizationHints', '--password-store=basic', '--use-mock-keychain',
    // De runs draaien tegelijk: een pagina op de achtergrond moet gewoon blijven tekenen.
    '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding',
  ];
  if (!zichtbaar) args.unshift('--headless=new');
  args.push('about:blank');
  const kind = start(pad, args, { stdio: ['ignore', 'ignore', 'pipe'] });
  let fouttekst = '';
  kind.stderr.on('data', (d) => { fouttekst = (fouttekst + d).slice(-4000); });
  OPRUIMEN.push(() => stop(kind));
  // Chrome schrijft de gekozen poort naar DevToolsActivePort in het profiel: geen race om een vrije poort.
  const bestand = path.join(profiel, 'DevToolsActivePort');
  const tot = Date.now() + 20000;
  while (Date.now() < tot) {
    if (kind.exitCode != null) throw new Error(`Chrome stopte meteen (code ${kind.exitCode}):\n${fouttekst}`);
    if (existsSync(bestand)) {
      const [poort, wsPad] = readFileSync(bestand, 'utf8').split('\n');
      if (poort && wsPad) return { ws: `ws://127.0.0.1:${poort.trim()}${wsPad.trim()}`, kind };
    }
    await slaap(100);
  }
  throw new Error(`Chrome gaf binnen 20 s geen DevTools-poort:\n${fouttekst}`);
}

/* =====================================================================================================
   4. Een kleine client voor het Chrome DevTools Protocol
   ===================================================================================================== */

class Cdp {
  constructor(url) {
    this.url = url; this.id = 0; this.wacht = new Map(); this.luisteraars = new Set(); this.dicht = false;
  }
  open() {
    return new Promise((resolve, reject) => {
      this.ws = new WebSocket(this.url);
      this.ws.onopen = () => resolve();
      this.ws.onerror = () => reject(new Error(`Geen WebSocket-verbinding met Chrome (${this.url}).`));
      this.ws.onclose = () => {
        this.dicht = true;
        for (const [, w] of this.wacht) w.reject(new Error('De verbinding met Chrome is verbroken.'));
        this.wacht.clear();
      };
      this.ws.onmessage = (ev) => {
        const m = JSON.parse(typeof ev.data === 'string' ? ev.data : Buffer.from(ev.data).toString('utf8'));
        if (m.id != null) {
          const w = this.wacht.get(m.id);
          if (!w) return;
          this.wacht.delete(m.id);
          clearTimeout(w.timer);
          if (m.error) w.reject(new Error(`${w.method}: ${m.error.message}`)); else w.resolve(m.result || {});
        } else {
          for (const f of this.luisteraars) { try { f(m); } catch (e) { console.error('Fout in een CDP-luisteraar:', e); } }
        }
      };
    });
  }
  stuur(method, params = {}, sessionId, ms = 60000) {
    if (this.dicht) return Promise.reject(new Error('De verbinding met Chrome is dicht.'));
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => { this.wacht.delete(id); reject(new Error(`${method}: geen antwoord binnen ${ms / 1000} s.`)); }, ms);
      this.wacht.set(id, { resolve, reject, timer, method });
      this.ws.send(JSON.stringify(sessionId ? { id, method, params, sessionId } : { id, method, params }));
    });
  }
  op(f) { this.luisteraars.add(f); return () => this.luisteraars.delete(f); }
  sluit() { try { this.ws.close(); } catch { /* al dicht */ } }
}

/* =====================================================================================================
   5. Hulpfuncties die in de pagina draaien (als tekst meegestuurd, niets blijft achter in de pagina)
   ===================================================================================================== */

const IN_PAGINA = String.raw`
const norm = (s) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
const tekstVan = (el) => norm(el.innerText || el.textContent || el.value || el.getAttribute('aria-label') || '');
const labelVan = (el) => {
  if (el.labels && el.labels.length) return norm(Array.from(el.labels).map((l) => l.innerText || l.textContent).join(' '));
  return norm(el.getAttribute('aria-label') || '');
};
function zichtbaar(el) {
  if (!el || !el.isConnected) return false;
  if (el.closest('[hidden]')) return false;
  if (el.checkVisibility && !el.checkVisibility({ checkOpacity: false, checkVisibilityCSS: true })) return false;
  const r = el.getBoundingClientRect();
  return r.width > 0 || r.height > 0;
}
function beschrijf(el) {
  if (!el || el.nodeType !== 1) return String(el);
  let s = el.tagName.toLowerCase();
  if (el.id) s += '#' + el.id;
  for (const a of Array.from(el.attributes)) if (a.name.startsWith('data-')) s += '[' + a.name + '="' + a.value.slice(0, 30) + '"]';
  if (!el.id && el.classList.length) s += '.' + Array.from(el.classList).slice(0, 2).join('.');
  const t = norm(el.innerText || el.value || '').slice(0, 50);
  return t ? s + ' "' + t + '"' : s;
}
function paneelZoek(p) {
  const kopIn = (w) => Array.from(w.querySelectorAll('h1,h2,h3,h4,[role=heading]')).find((h) => p.kop.test(norm(h.textContent)));
  for (const s of p.wortel) {
    const el = document.querySelector(s);
    if (el && kopIn(el)) return { el, via: 'selector ' + s + ' met kop' };
  }
  for (const h of document.querySelectorAll('h1,h2,h3,h4,[role=heading]')) {
    if (p.kop.test(norm(h.textContent))) return { el: h.closest('section,[role=region],article') || h.parentElement, via: 'kop "' + norm(h.textContent) + '"' };
  }
  for (const s of p.wortel) {
    const el = document.querySelector(s);
    if (el) return { el, via: 'selector ' + s + ' (kop wijkt af: ' + norm((el.querySelector('h1,h2,h3,h4') || {}).textContent || '') + ')', kopWijktAf: true };
  }
  return null;
}
function wortelVan(binnen, ctx) {
  if (!binnen) return document;
  if (binnen === 'paneel') { const r = paneelZoek(ctx.paneel); return r && r.el; }
  if (binnen === 'voorstel') return ctx.voorstelSel ? document.querySelector(ctx.voorstelSel) : null;
  return document.querySelector(binnen);
}
// Zoek één element. spec: { selector?, tekst?, label?, binnen?, nr? }. Zonder selector: knoppen en links (of velden bij label).
function zoekAlle(spec, ctx) {
  const w = wortelVan(spec.binnen, ctx);
  if (!w) return [];
  let kand;
  if (spec.selector) kand = Array.from(w.querySelectorAll(spec.selector));
  else if (spec.label) kand = Array.from(w.querySelectorAll('input,select,textarea'));
  else kand = Array.from(w.querySelectorAll('button,a[href],summary,[role=button],input[type=submit],input[type=button]'));
  kand = kand.filter(zichtbaar);
  if (spec.tekst) kand = kand.filter((el) => spec.tekst.test(tekstVan(el)));
  if (spec.label) kand = kand.filter((el) => spec.label.test(labelVan(el)));
  return kand;
}
function zoek(spec, ctx) { return zoekAlle(spec, ctx)[spec.nr || 0] || null; }
function rand(el) { const r = el.getBoundingClientRect(); return { top: r.top, left: r.left, width: r.width, height: r.height }; }
const tweeFrames = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
`;

/* =====================================================================================================
   6. Eén tabblad: gebeurtenissen vastleggen, script draaien, klikken en typen
   ===================================================================================================== */

// RegExp kan niet door JSON; we sturen { __re, flags } en bouwen hem in de pagina weer op.
const naarJson = (v) => JSON.stringify(v, (k, x) => (x instanceof RegExp ? { __re: x.source, flags: x.flags } : x));

class Tabblad {
  constructor(cdp, sessionId, run, toegestaneHosts) {
    this.cdp = cdp; this.sessie = sessionId; this.run = run; this.hosts = toegestaneHosts;
    this.stap = 'start'; this.open = new Map(); this.verzoeken = new Map(); this.fotoNr = 0;
    this.stopLuisteren = cdp.op((m) => { if (m.sessionId === this.sessie) this.gebeurtenis(m.method, m.params); });
  }
  stuur(method, params, ms) { return this.cdp.stuur(method, params, this.sessie, ms); }

  async begin(breedte) {
    await Promise.all([
      this.stuur('Page.enable'), this.stuur('Runtime.enable'), this.stuur('Log.enable'), this.stuur('Network.enable'),
      this.stuur('Fetch.enable', { patterns: [{ urlPattern: '*' }] }),
    ]);
    await this.stuur('Emulation.setDeviceMetricsOverride', {
      width: breedte, height: ALGEMEEN.hoogte[breedte] || ALGEMEEN.hoogte.standaard, deviceScaleFactor: 1, mobile: breedte < 768,
    });
  }

  gebeurtenis(method, p) {
    const run = this.run;
    if (method === 'Fetch.requestPaused') {
      // Alleen de eigen server mag: zo gaat er nooit iets naar GreenPT of een gehoste server.
      let host = '';
      try { host = new URL(p.request.url).host; } catch { /* data: e.d. */ }
      if (!host || this.hosts.includes(host)) this.stuur('Fetch.continueRequest', { requestId: p.requestId }).catch(() => {});
      else {
        run.extern.push({ stap: this.stap, url: p.request.url });
        this.stuur('Fetch.failRequest', { requestId: p.requestId, errorReason: 'BlockedByClient' }).catch(() => {});
      }
    } else if (method === 'Network.requestWillBeSent') {
      let u; try { u = new URL(p.request.url); } catch { return; }
      if (!/^https?:$/.test(u.protocol)) return;
      const v = { methode: p.request.method, url: p.request.url, pad: u.pathname, stap: this.stap, status: null, fout: '' };
      this.verzoeken.set(p.requestId, v);
      this.open.set(p.requestId, Date.now());
      if (u.pathname.startsWith('/api/')) run.api.push(v);
      // De startaanvraag van het paneel bewaren (body), voor de vergelijking met het resultaatscherm.
      const a = PANEEL.aanvraag;
      if (a && p.request.method === a.methode && a.pad.test(u.pathname)) {
        const lees = p.request.postData != null ? Promise.resolve({ postData: p.request.postData })
          : this.stuur('Network.getRequestPostData', { requestId: p.requestId });
        run.aanvragen.push(lees.then((d) => JSON.parse(d.postData)).catch((e) => ({ __fout: e.message })));
      }
    } else if (method === 'Network.responseReceived') {
      const v = this.verzoeken.get(p.requestId);
      if (v) v.status = p.response.status;
    } else if (method === 'Network.loadingFinished') {
      const v = this.verzoeken.get(p.requestId);
      if (v && v.status >= 400 && !ALGEMEEN.negeerVerzoeken.some((r) => r.test(v.pad))) run.netwerk.push({ ...v, fout: `HTTP ${v.status}` });
      // Onthoud welke ids deze test aanmaakte, om hun sessiebestanden na afloop te wissen.
      const id = v && v.pad.match(/^\/api\/meetbaar\/([^/]+)/);
      if (id) AANGEMAAKT.add(decodeURIComponent(id[1]));
      if (v && v.methode === 'POST' && v.pad === '/api/meetbaar' && v.status < 300) {
        this.stuur('Network.getResponseBody', { requestId: p.requestId })
          .then((b) => { const d = JSON.parse(b.base64Encoded ? Buffer.from(b.body, 'base64').toString('utf8') : b.body); if (d && d.id) AANGEMAAKT.add(String(d.id)); })
          .catch(() => {})
          .finally(() => this.open.delete(p.requestId));
      } else this.open.delete(p.requestId);
    } else if (method === 'Network.loadingFailed') {
      this.open.delete(p.requestId);
      const v = this.verzoeken.get(p.requestId);
      if (!v || ALGEMEEN.negeerVerzoeken.some((r) => r.test(v.pad))) return;
      v.fout = p.blockedReason ? `geblokkeerd (${p.blockedReason})` : p.canceled ? 'afgebroken' : p.errorText;
      if (!run.extern.some((x) => x.url === v.url)) run.netwerk.push({ ...v }); // extern geblokkeerd staat al onder `extern`
    } else if (method === 'Runtime.exceptionThrown') {
      const d = p.exceptionDetails || {};
      run.console.push({ stap: this.stap, soort: 'uitzondering', tekst: (d.exception && d.exception.description) || d.text, waar: d.url ? `${d.url}:${d.lineNumber + 1}` : '' });
    } else if (method === 'Runtime.consoleAPICalled') {
      if (p.type === 'error' || p.type === 'assert') {
        const tekst = (p.args || []).map((a) => (a.value !== undefined ? String(a.value) : a.description || a.type)).join(' ');
        const f = p.stackTrace && p.stackTrace.callFrames && p.stackTrace.callFrames[0];
        run.console.push({ stap: this.stap, soort: `console.${p.type}`, tekst, waar: f ? `${f.url}:${f.lineNumber + 1}` : '' });
      } else if (p.type === 'warning') run.waarschuwingen++;
    } else if (method === 'Log.entryAdded') {
      const e = p.entry || {};
      if (e.level === 'error' && !(e.url && ALGEMEEN.negeerVerzoeken.some((r) => r.test(e.url)))) {
        run.console.push({ stap: this.stap, soort: `log (${e.source})`, tekst: e.text, waar: e.url || '' });
      }
    }
  }

  // Draai fn(...args) in de pagina, met de hulpfuncties van IN_PAGINA erbij. Geeft de waarde terug (JSON).
  async evalueer(fn, ...args) {
    const expressie = `(async () => {\n${IN_PAGINA}\nconst __args = JSON.parse(${JSON.stringify(naarJson(args))}, (k, v) => (v && typeof v === 'object' && '__re' in v ? new RegExp(v.__re, v.flags) : v));\nreturn await (${fn.toString()})(...__args);\n})()`;
    const r = await this.stuur('Runtime.evaluate', { expression: expressie, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) {
      const d = r.exceptionDetails;
      throw new Error(`Fout in de testcode in de pagina: ${(d.exception && d.exception.description) || d.text}`);
    }
    return r.result ? r.result.value : undefined;
  }

  async wachtTot(fn, { ms = 10000, elke = 150 } = {}) {
    const tot = Date.now() + ms;
    for (;;) {
      const w = await fn();
      if (w) return w;
      if (Date.now() > tot) return null;
      await slaap(elke);
    }
  }

  // Wacht tot er `stil` ms lang geen verzoek meer openstaat (maximaal `max` ms).
  async wachtNetwerkStil(stil = 400, max = 15000) {
    const tot = Date.now() + max;
    let sinds = Date.now();
    while (Date.now() < tot) {
      for (const [id, t] of this.open) if (Date.now() - t > 30000) this.open.delete(id); // hangers niet eeuwig meetellen
      if (this.open.size) sinds = Date.now();
      else if (Date.now() - sinds >= stil) return true;
      await slaap(50);
    }
    return false;
  }

  // Wacht op het zichtbare resultaat: geen verzoek meer open en het beeld (scrollstand, hoogte, tekst, focus) staat stil.
  async wachtOpBeeld(max = 20000) {
    const beeld = () => this.evalueer(async () => {
      await tweeFrames();
      return [window.scrollY, document.body.scrollHeight, norm(document.body.innerText), beschrijf(document.activeElement)].join('|');
    });
    let vorig = await beeld();
    await this.wachtTot(async () => {
      const nu = await beeld();
      const stil = !this.open.size && nu === vorig;
      vorig = nu;
      return stil;
    }, { ms: max, elke: 30 });
  }

  async ga(url) {
    const geladen = new Promise((resolve) => {
      const weg = this.cdp.op((m) => { if (m.sessionId === this.sessie && m.method === 'Page.loadEventFired') { weg(); resolve(); } });
      setTimeout(() => { weg(); resolve(); }, 20000);
    });
    const r = await this.stuur('Page.navigate', { url });
    if (r.errorText) throw new Error(`Openen van ${url} mislukte: ${r.errorText}`);
    await geladen;
  }

  // Echte muisklik. Geeft terug of de klik aankwam op het element dat richt() koos.
  async muisklik(x, y) {
    await this.stuur('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
    await this.stuur('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
    await this.stuur('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
    const r = await this.evalueer(() => { const r = window.__doorklikRaak; delete window.__doorklikRaak; return r; });
    return r || { raak: false, op: 'geen klikgebeurtenis' };
  }

  // Scrol het element in beeld en geef het klikpunt. Een klein vinkje of keuzerondje klikken we via zijn label.
  async richt(spec, ctx, anker) {
    return this.evalueer(async (spec, ctx, anker) => {
      let el = zoek(spec, ctx);
      if (!el) return { gevonden: false };
      const uit = !!(el.disabled || el.getAttribute('aria-disabled') === 'true');
      if (uit) return { gevonden: true, uit, beschrijving: beschrijf(el) };
      let doel = el;
      if (el.matches('input[type=checkbox],input[type=radio]')) {
        const r0 = el.getBoundingClientRect();
        if ((r0.width < 4 || r0.height < 4) && el.labels && el.labels[0]) doel = el.labels[0];
      }
      doel.scrollIntoView({ block: 'center', inline: 'nearest' });
      await tweeFrames();
      const r = doel.getBoundingClientRect();
      const lx = r.left + Math.min(r.width / 2, 40);
      const ly = r.top + Math.min(r.height / 2, 20);
      const boven = document.elementFromPoint(lx, ly);
      const raak = !!boven && (boven === doel || doel.contains(boven) || (boven.closest && boven.closest('label') === doel));
      // Muisgebeurtenissen gaan in coördinaten van het zichtbare deel; die wijken af als Chrome uitzoomt.
      const vv = window.visualViewport || { scale: 1, offsetLeft: 0, offsetTop: 0 };
      const x = (lx - vv.offsetLeft) * vv.scale, y = (ly - vv.offsetTop) * vv.scale;
      // Leg vast waar de volgende klik echt aankomt (één keer, daarna weg).
      window.__doorklikRaak = null;
      document.addEventListener('click', (e) => {
        window.__doorklikRaak = { raak: e.target === doel || doel.contains(e.target) || e.target === el || el.contains(e.target), op: beschrijf(e.target) };
      }, { once: true, capture: true });
      const a = anker === 'paneel' ? (paneelZoek(ctx.paneel) || {}).el : anker === 'voorstel' ? wortelVan('voorstel', ctx) : anker ? el : null;
      return {
        gevonden: true, uit: false, x, y, raak, boven: boven ? beschrijf(boven) : '', beschrijving: beschrijf(el),
        scrollY: window.scrollY, ankerTop: a ? a.getBoundingClientRect().top : null,
      };
    }, spec, ctx, anker);
  }

  async meetNa(ctx, anker) {
    return this.evalueer((ctx, anker) => {
      const a = anker === 'paneel' ? (paneelZoek(ctx.paneel) || {}).el : anker === 'voorstel' ? wortelVan('voorstel', ctx) : null;
      const w = (paneelZoek(ctx.paneel) || {}).el;
      return {
        scrollY: window.scrollY, ankerTop: a ? a.getBoundingClientRect().top : null, focus: beschrijf(document.activeElement),
        focusInPaneel: !!(w && document.activeElement && w.contains(document.activeElement)),
      };
    }, ctx, anker);
  }

  async stapInfo() {
    return this.evalueer(() => {
      const m = /[#&]stap=([A-Za-z0-9_-]+)/.exec(location.hash || '');
      const st = (window.CS && CS.app && CS.app.state && CS.app.state.stap) || '';
      const h1 = document.getElementById('titel');
      return { stap: (m && m[1]) || st || 'start', titel: h1 ? norm(h1.textContent) : norm(document.title) };
    });
  }

  // Horizontaal scrollen: scrollWidth groter dan innerWidth, of groter dan de ingestelde breedte. Dat laatste is nodig
  // omdat Chrome bij een telefoonbreedte uitzoomt als de pagina te breed is: dan groeit innerWidth mee.
  async horizontaal(breedte) {
    return this.evalueer((breedte) => {
      const de = document.documentElement;
      const sw = de.scrollWidth, iw = window.innerWidth, cw = de.clientWidth;
      const grens = Math.min(iw, breedte);
      const teBreed = sw > grens;
      const daders = [];
      if (teBreed) {
        for (const el of document.body.querySelectorAll('*')) {
          const r = el.getBoundingClientRect();
          if (r.width === 0 || r.right <= grens + 1) continue;
          const ouder = el.parentElement && el.parentElement.getBoundingClientRect();
          if (ouder && ouder.right > grens + 1) continue; // alleen het buitenste element dat uitsteekt
          daders.push({ el: beschrijf(el), rechts: Math.round(r.right) });
        }
        daders.sort((a, b) => b.rechts - a.rechts);
      }
      return { sw, iw, cw, grens, teBreed, daders: daders.slice(0, 5) };
    }, breedte);
  }

  async foto(naam, { volledig = false, element = null } = {}) {
    this.fotoNr++;
    const bestand = path.join(this.run.map, `${String(this.fotoNr).padStart(2, '0')}-${naam.replace(/[^a-z0-9-]+/gi, '-').replace(/^-|-$/g, '').toLowerCase()}.png`);
    const params = { format: 'png' };
    try {
      if (volledig) {
        const m = await this.stuur('Page.getLayoutMetrics');
        const s = m.cssContentSize || m.contentSize;
        params.clip = { x: 0, y: 0, width: Math.ceil(s.width), height: Math.min(Math.ceil(s.height), ALGEMEEN.volledigeFotoMaxHoogte), scale: 1 };
        params.captureBeyondViewport = true;
      } else if (element) {
        await this.evalueer(async (ctx) => { const r = paneelZoek(ctx.paneel); if (r) { r.el.scrollIntoView({ block: 'start' }); await tweeFrames(); } }, element);
      }
      const { data } = await this.stuur('Page.captureScreenshot', params);
      await fs.writeFile(bestand, Buffer.from(data, 'base64'));
      this.run.fotos.push(bestand);
    } catch (e) {
      this.run.fotos.push(`(screenshot ${naam} mislukt: ${e.message})`);
    }
    return bestand;
  }

  sluit() { this.stopLuisteren(); }
}

/* =====================================================================================================
   7. Stappen uitvoeren
   ===================================================================================================== */

function vulIn(x, w) {
  if (typeof x === 'string') return x.replace(/\{(\w+)\}/g, (m, k) => (w[k] != null ? String(w[k]) : m));
  if (Array.isArray(x)) return x.map((y) => vulIn(y, w));
  if (x && typeof x === 'object' && !(x instanceof RegExp)) return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, vulIn(v, w)]));
  return x;
}
function specTekst(s) {
  const d = [];
  if (s.selector) d.push(s.selector);
  if (s.label) d.push(`label ${s.label}`);
  if (s.tekst instanceof RegExp) d.push(`tekst ${s.tekst}`);
  if (s.binnen) d.push(`binnen ${s.binnen}`);
  return d.join(', ');
}

// Voer één stap uit. Geeft { ok, detail } terug; ok=false betekent: niet gelukt (en niet optioneel).
async function voerUit(tab, stap, ctx) {
  if (stap.doe === 'klik') {
    const d = await tab.richt(stap, ctx, null);
    if (!d.gevonden) return { ok: !!stap.optioneel, overgeslagen: true, detail: `niet gevonden: ${specTekst(stap)}` };
    if (d.uit) return { ok: !!stap.optioneel, overgeslagen: true, detail: `uitgeschakeld: ${d.beschrijving}` };
    const k = await tab.muisklik(d.x, d.y);
    if (!k.raak) return { ok: false, detail: `klik op ${d.beschrijving} kwam aan op ${k.op}${d.raak ? '' : ` (bovenop lag ${d.boven})`}` };
    return { ok: true, detail: `geklikt: ${d.beschrijving}` };
  }
  if (stap.doe === 'typ') {
    const d = await tab.evalueer(async (spec, ctx) => {
      const el = zoek({ ...spec, tekst: undefined }, ctx);
      if (!el) return { gevonden: false };
      el.scrollIntoView({ block: 'center' });
      el.focus();
      if (typeof el.select === 'function') el.select();
      return { gevonden: true, beschrijving: beschrijf(el) };
    }, stap, ctx);
    if (!d.gevonden) return { ok: !!stap.optioneel, overgeslagen: true, detail: `veld niet gevonden: ${specTekst(stap)}` };
    await tab.stuur('Input.insertText', { text: stap.tekst });
    // Verlaat het veld: dat geeft een change-gebeurtenis, zoals bij een mens die verder klikt.
    const na = await tab.evalueer(() => { const el = document.activeElement; const w = el && el.value; if (el && el.blur) el.blur(); return w; });
    return { ok: true, detail: `getypt in ${d.beschrijving}: "${na}"` };
  }
  if (stap.doe === 'kies') {
    const d = await tab.evalueer((spec, ctx) => {
      const el = zoek({ ...spec, selector: spec.selector || 'select' }, ctx);
      if (!el) return { gevonden: false };
      if (spec.alleenAlsLeeg && el.value) return { gevonden: true, overgeslagen: true, waarde: el.value, tekst: norm((el.selectedOptions[0] || {}).textContent) };
      const opties = Array.from(el.options).filter((o) => !o.disabled);
      let o = null;
      if (spec.waarde != null && spec.waarde !== '') o = opties.find((x) => x.value === spec.waarde);
      if (!o && spec.optie) o = opties.find((x) => spec.optie.test(norm(x.textContent)));
      if (!o) return { gevonden: true, geenOptie: true, opties: opties.slice(0, 15).map((x) => x.value + '=' + norm(x.textContent)) };
      el.value = o.value;
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
      return { gevonden: true, waarde: o.value, tekst: norm(o.textContent), beschrijving: beschrijf(el) };
    }, stap, ctx);
    if (!d.gevonden) return { ok: !!stap.optioneel, overgeslagen: true, detail: `keuzelijst niet gevonden: ${specTekst(stap)}` };
    if (d.overgeslagen) return { ok: true, detail: `al gekozen: "${d.tekst}" (${d.waarde})` };
    if (d.geenOptie) return { ok: !!stap.optioneel, overgeslagen: true, detail: `optie ${stap.waarde || stap.optie} niet in de lijst: ${d.opties.join(' | ')}` };
    return { ok: true, detail: `gekozen: "${d.tekst}" (${d.waarde})` };
  }
  if (stap.doe === 'vink') {
    const voor = await tab.evalueer((spec, ctx) => { const el = zoek(spec, ctx); return el ? { gevonden: true, aan: !!el.checked } : { gevonden: false }; }, stap, ctx);
    if (!voor.gevonden) return { ok: !!stap.optioneel, overgeslagen: true, detail: `vinkje niet gevonden: ${specTekst(stap)}` };
    if (voor.aan && stap.aan !== false) return { ok: true, detail: 'stond al aan' };
    const d = await tab.richt(stap, ctx, null);
    if (d.uit) return { ok: !!stap.optioneel, overgeslagen: true, detail: `uitgeschakeld: ${d.beschrijving}` };
    const k = await tab.muisklik(d.x, d.y);
    await slaap(150);
    const na = await tab.evalueer((spec, ctx) => { const el = zoek(spec, ctx); return el ? !!el.checked : null; }, stap, ctx);
    return na ? { ok: true, detail: `aangevinkt: ${d.beschrijving}` } : { ok: false, detail: `klik op ${d.beschrijving} zette het vinkje niet aan (klik kwam aan op ${k.op})` };
  }
  return { ok: false, detail: `onbekende stap: ${stap.doe}` };
}

/* =====================================================================================================
   8. Eén run: casus × route × breedte
   ===================================================================================================== */

function nieuweRun(casus, route, breedte, uitMap) {
  const naam = `${casus.id}-${route}-${breedte}`;
  const run = {
    naam, casus: casus.id, casusTitel: casus.titel, route, routeNaam: ROUTES[route].naam, breedte, map: path.join(uitMap, naam),
    controles: [], api: [], console: [], netwerk: [], extern: [], fotos: [], waarschuwingen: 0, schermen: [],
    aanvragen: [], resultaat: null, paneelTekst: '',
  };
  const voeg = (status) => (naam, detail = '') => { run.controles.push({ status, naam, detail }); };
  // INFO is een opmerking over de site, geen oordeel: telt niet mee voor de exitcode.
  run.pass = voeg('PASS'); run.fail = voeg('FAIL'); run.skip = voeg('SKIP'); run.info = voeg('INFO');
  run.oordeel = (ok, naam, detail) => (ok ? run.pass : run.fail)(naam, detail);
  return run;
}

// Voer de stappen van één scherm uit. Geeft { ok, stap, detail, verder } terug; verder = een stap ging zelf naar
// het volgende scherm (gaatVerder), dus Volgende is niet nodig.
async function voerStappenUit(tab, stappen, casus, ctx) {
  let verder = false;
  for (const ruw of stappen) {
    const s = vulIn(ruw, casus);
    let r = await voerUit(tab, s.anders ? { ...s, optioneel: true } : s, ctx);
    if (r.overgeslagen && s.anders) {
      const sub = await voerStappenUit(tab, s.anders, casus, ctx);
      if (!sub.ok) return sub;
      verder = verder || sub.verder;
      continue;
    }
    if (!r.ok) return { ok: false, stap: s, detail: r.detail };
    if (s.gaatVerder && !r.overgeslagen) verder = true;
    if (!r.overgeslagen) await slaap(120);
  }
  return { ok: true, verder };
}

async function meetScherm(tab, run, label) {
  const h = await tab.horizontaal(run.breedte);
  run.oordeel(!h.teBreed, `${label}: geen horizontaal scrollen`,
    h.teBreed ? `scrollWidth ${h.sw} > ${h.grens} (innerWidth ${h.iw}, ingestelde breedte ${run.breedte}); steekt uit: ${h.daders.map((d) => `${d.el} (tot ${d.rechts}px)`).join('; ') || 'onbekend'}`
      : `scrollWidth ${h.sw} ≤ innerWidth ${h.iw}`);
  await tab.foto(label);
}

async function loopRoute(tab, run, basis, casus) {
  const route = ROUTES[run.route];
  tab.stap = 'laden';
  await tab.ga(`${basis}/`);
  const geladen = await tab.wachtTot(() => tab.evalueer(() => !!(window.CS && CS.app && document.querySelector('#scherm') && document.querySelector('#scherm').children.length)), { ms: 10000 });
  run.oordeel(!!geladen, 'site laadt (CS.app en het eerste scherm)', geladen ? `${basis}/` : 'na 10 s nog geen scherm');
  if (!geladen) return false;
  let info = await tab.stapInfo();
  run.schermen.push(info);
  await meetScherm(tab, run, `scherm ${info.stap}`);

  // Wacht tot de site een ander scherm toont dan `vorige`.
  const nieuwScherm = (vorige) => tab.wachtTot(async () => { const i = await tab.stapInfo(); return i.stap !== vorige ? i : null; }, { ms: 6000 });

  tab.stap = `begin ${run.route}`;
  for (const s of route.begin) {
    const r = await voerUit(tab, vulIn(s, casus), {});
    if (!r.ok) { run.fail(`route begint (${route.naam})`, r.detail); return false; }
  }
  const eerste = await nieuwScherm(info.stap);
  if (!eerste) { run.fail(`route begint (${route.naam})`, `bleef op scherm ${info.stap}`); return false; }
  run.pass(`route begint (${route.naam})`, `naar scherm ${eerste.stap}`);
  info = eerste;
  for (let n = 0; n < SITE.maxSchermen; n++) {
    await tab.wachtOpBeeld(5000);
    run.schermen.push(info);
    tab.stap = `scherm ${info.stap}`;
    if (info.stap === SITE.resultaatStap) break;
    await meetScherm(tab, run, `scherm ${info.stap}`);
    const st = await voerStappenUit(tab, route.perScherm[info.stap] || [], casus, {});
    if (!st.ok) { run.fail(`scherm ${info.stap}: ${st.stap.doe} ${specTekst(st.stap)}`, st.detail); await tab.foto(`vast-op-${info.stap}`); return false; }
    if (!st.verder) {
      const kl = await voerUit(tab, SITE.volgende, {});
      if (!kl.ok) { run.fail(`scherm ${info.stap}: Volgende`, kl.detail); await tab.foto(`vast-op-${info.stap}`); return false; }
    }
    const verder = await nieuwScherm(info.stap);
    if (!verder) {
      const fouten = await tab.evalueer((sel) => { const f = document.querySelector(sel); return f ? norm(f.innerText) : ''; }, SITE.foutmeldingen);
      await tab.foto(`vast-op-${info.stap}`);
      run.fail(`scherm ${info.stap}: ${st.verder ? 'de knop' : 'Volgende'} brengt verder`, fouten ? `meldingen: ${fouten}` : 'geen melding en geen nieuw scherm');
      return false;
    }
    info = verder;
  }
  if (info.stap !== SITE.resultaatStap) { run.fail('route bereikt het resultaatscherm', `gestopt op ${info.stap}`); return false; }
  run.pass('route bereikt het resultaatscherm', run.schermen.map((s) => s.stap).join(' → '));
  const m = await tab.evalueer((re) => { const m = norm(document.querySelector('#scherm').innerText).match(re); return m ? Array.from(m) : null; }, SITE.resultaatTekst);
  run.oordeel(!!m, 'resultaat: één niveau en een eisenlijst', m ? m[0] : `tekst ${SITE.resultaatTekst} niet gevonden`);
  if (m) run.resultaat = { tekst: m[0], niveau: Number(m[1]), aantal: Number(m[2]) };
  await meetScherm(tab, run, 'scherm resultaat');
  return true;
}

async function testPaneel(tab, run) {
  const ctx = { paneel: PANEEL, voorstelSel: '' };
  const panieleTekst = () => tab.evalueer((ctx) => { const r = paneelZoek(ctx.paneel); return r ? norm(r.el.innerText) : ''; }, ctx);

  tab.stap = 'paneel zoeken';
  const gevonden = await tab.wachtTot(() => tab.evalueer((ctx) => { const r = paneelZoek(ctx.paneel); return r ? { via: r.via, kopWijktAf: !!r.kopWijktAf, el: beschrijf(r.el).slice(0, 80) } : null; }, ctx), { ms: 6000 });
  if (!gevonden || gevonden.kopWijktAf) {
    run.fail('paneel gevonden', gevonden ? `wel ${gevonden.via}, maar zonder kop ${PANEEL.kop}` : `geen ${PANEEL.wortel.join(' of ')} met kop ${PANEEL.kop}, en geen kop ${PANEEL.kop} op het resultaatscherm`);
    return;
  }
  run.pass('paneel gevonden', gevonden.via);

  // Staat het paneel in een dichtgeklapt <details>? Open dat zoals een gebruiker: klik op de buitenste <summary>.
  tab.stap = 'paneel openklappen';
  const geopend = [];
  for (let n = 0; n < 5; n++) {
    const dicht = await tab.evalueer((ctx) => {
      const w = paneelZoek(ctx.paneel).el;
      let buitenste = null;
      for (let d = w.closest('details:not([open])'); d; d = d.parentElement && d.parentElement.closest('details:not([open])')) buitenste = d;
      if (!buitenste) return null;
      const s = buitenste.querySelector(':scope > summary');
      const alle = zoekAlle({ selector: 'details:not([open]) > summary' }, ctx);
      return { nr: alle.indexOf(s), tekst: norm(s ? s.textContent : ''), sleutel: buitenste.getAttribute('data-sleutel') || '' };
    }, ctx);
    if (!dicht) break;
    if (!PANEEL.openIngeklapt || dicht.nr < 0) {
      run.fail('paneel zichtbaar', `het paneel staat in een dichtgeklapt blok "${dicht.tekst}"${dicht.nr < 0 ? ' waarvan de kop niet zichtbaar is' : ''}`);
      return;
    }
    const r = await voerUit(tab, { doe: 'klik', selector: 'details:not([open]) > summary', nr: dicht.nr }, ctx);
    if (!r.ok) { run.fail('paneel zichtbaar', `openklappen van "${dicht.tekst}" lukte niet: ${r.detail}`); return; }
    geopend.push(`"${dicht.tekst}"${dicht.sleutel ? ` (data-sleutel="${dicht.sleutel}")` : ''}`);
    await slaap(150);
  }
  if (geopend.length) {
    run.info('paneel stond ingeklapt', `de gebruiker moet eerst ${geopend.join(' en daarna ')} openen; de test deed dat met een klik`);
  }

  tab.stap = 'paneel verbinding';
  const verb = await tab.wachtTot(async () => {
    const t = await panieleTekst();
    if (PANEEL.onbereikbaar.test(t)) return { ok: false, t };
    if (PANEEL.verbonden.test(t)) return { ok: true, t };
    return null;
  }, { ms: 10000 });
  run.oordeel(!!(verb && verb.ok), 'paneel: verbonden met Ons systeem', verb ? (verb.t.match(/Verbonden met Ons systeem[^.]*\.[^.]*\./i) || [verb.t.slice(0, 120)])[0] : 'na 10 s geen verbindingstekst');
  if (!verb || !verb.ok) return;

  tab.stap = 'paneel vragen';
  for (const s of PANEEL.voorStart) {
    const r = await voerUit(tab, s, ctx);
    if (!r.ok) { run.fail(`paneel: ${s.doe} ${specTekst(s)}`, r.detail); return; }
  }
  // Verplichte keuzelijsten vullen tot de startknop aan gaat.
  const gekozen = [];
  let knop = null;
  for (let n = 0; n < 15; n++) {
    knop = await tab.evalueer((ctx) => {
      const s = ctx.paneel.start;
      let el = zoek({ binnen: 'paneel', selector: s.selector, tekst: s.tekst }, ctx), via = 'data-attribuut en tekst';
      if (!el) { el = zoek({ binnen: 'paneel', selector: s.selector }, ctx); via = 'alleen data-attribuut'; }
      if (!el) { el = zoek({ binnen: 'paneel', tekst: s.tekst }, ctx); via = 'alleen tekst'; }
      if (!el) return null;
      const hint = Array.from(paneelZoek(ctx.paneel).el.querySelectorAll('p')).map((p) => norm(p.innerText)).find((t) => /^Kies eerst/i.test(t)) || '';
      return { aan: !(el.disabled || el.getAttribute('aria-disabled') === 'true'), via, beschrijving: beschrijf(el), hint };
    }, ctx);
    if (!knop || knop.aan) break;
    const k = await tab.evalueer((ctx) => {
      const p = ctx.paneel;
      const lijsten = zoekAlle({ binnen: 'paneel', selector: 'select' }, ctx).filter((s) => !s.value && s.options.length && p.verplichtEerste.test(norm(s.options[0].textContent)));
      const s = lijsten[0];
      if (!s) return null;
      const label = labelVan(s);
      const opties = Array.from(s.options).filter((o) => o.value && !o.disabled);
      const v = p.voorkeuren.find((x) => x.label.test(label));
      const o = (v && opties.find((x) => v.optie.test(norm(x.textContent)))) || opties.find((x) => !/weet ik niet/i.test(x.textContent)) || opties[0];
      if (!o) return null;
      s.value = o.value;
      s.dispatchEvent(new Event('input', { bubbles: true }));
      s.dispatchEvent(new Event('change', { bubbles: true }));
      return { label, optie: norm(o.textContent) };
    }, ctx);
    if (!k) break;
    gekozen.push(`${k.label} → ${k.optie}`);
    await slaap(150);
  }
  if (!knop) { run.fail('paneel: startknop gevonden', `geen knop ${PANEEL.start.selector} of tekst ${PANEEL.start.tekst}`); return; }
  run.pass('paneel: startknop gevonden', `${knop.beschrijving} (via ${knop.via})`);
  run.oordeel(knop.aan, 'paneel: startknop aan na de vragen', (gekozen.length ? `ingevuld: ${gekozen.join('; ')}` : 'niets hoefde ingevuld') + (knop.aan ? '' : `; nog uit. ${knop.hint}`));
  if (!knop.aan) { await tab.foto('paneel-startknop-uit', { element: ctx }); return; }
  await tab.foto('paneel-voor-start', { element: ctx });

  // Start: ook deze klik meten we op wegscrollen.
  tab.stap = 'paneel start';
  const t0 = Date.now();
  const startKlik = await klikEnMeet(tab, run, { binnen: 'paneel', selector: PANEEL.start.selector, tekst: knop.via === 'alleen data-attribuut' ? undefined : PANEEL.start.tekst }, ctx, 'paneel', 'klik op de startknop');
  if (!startKlik) return;
  run.paneelGestart = true;

  tab.stap = 'paneel analyse';
  const u = PANEEL.uitkomst;
  const uitkomst = await tab.wachtTot(async () => {
    const t = await panieleTekst();
    const fout = u.fout.find((re) => re.test(t));
    if (fout) return { ok: false, t, fout };
    if (u.klaar.every((re) => re.test(t)) && !u.bezig.some((re) => re.test(t))) return { ok: true, t };
    return null;
  }, { ms: u.maxMs, elke: 300 });
  await tab.wachtNetwerkStil(400, 10000);
  const duur = ((Date.now() - t0) / 1000).toFixed(1);
  if (!uitkomst) {
    const t = await panieleTekst();
    run.fail('paneel: analyse klaar', `na ${u.maxMs / 1000} s nog niet klaar; nog bezig: ${u.bezig.filter((re) => re.test(t)).join(', ') || '-'}; ontbreekt: ${u.klaar.filter((re) => !re.test(t)).join(', ') || '-'}`);
    await tab.foto('paneel-niet-klaar', { element: ctx });
    return;
  }
  if (!uitkomst.ok) {
    const zin = (uitkomst.t.match(new RegExp(`[^.]*${uitkomst.fout.source}[^.]*\\.?`, 'i')) || [''])[0];
    run.fail('paneel: analyse klaar', `fouttekst ${uitkomst.fout} na ${duur} s: "${zin.trim()}"`);
    await tab.foto('paneel-fout', { element: ctx });
    return;
  }
  run.pass('paneel: analyse klaar', `${duur} s`);
  run.paneelTekst = (await panieleTekst()).slice(0, 12000);
  // Het paneel zegt dat het de eisen van het resultaatscherm gebruikt: klopt het aantal en het niveau in de aanvraag?
  const aanvraag = (await Promise.all(run.aanvragen))[0];
  if (!aanvraag || aanvraag.__fout) run.fail('paneel stuurt dezelfde eisen als het resultaatscherm', `startaanvraag niet te lezen: ${aanvraag ? aanvraag.__fout : 'geen'}`);
  else if (run.resultaat) {
    const n = PANEEL.aanvraag.aantal(aanvraag), niv = PANEEL.aanvraag.niveau(aanvraag);
    run.oordeel(n === run.resultaat.aantal && niv === run.resultaat.niveau, 'paneel stuurt dezelfde eisen als het resultaatscherm',
      `aanvraag: SEAL-${niv}, ${n} eisen; resultaatscherm: SEAL-${run.resultaat.niveau}, ${run.resultaat.aantal} eisen`);
  }
  await tab.foto('paneel-uitkomst', { element: ctx });
  await meetScherm(tab, run, 'resultaat met paneel');

  // Generieke controles.
  const vs = await tab.evalueer((ctx) => {
    const p = ctx.paneel, w = paneelZoek(p).el;
    const alle = Array.from(w.querySelectorAll(p.voorstel.selector));
    for (const el of alle) {
      const kop = el.querySelector('summary') || el;
      const m = norm(kop.innerText || kop.textContent).match(p.voorstel.waarde);
      if (m) return { aantal: alle.length, id: el.getAttribute(p.voorstel.idAttribuut), waarde: m[1].slice(0, 80) };
    }
    return { aantal: alle.length, id: alle[0] ? alle[0].getAttribute(p.voorstel.idAttribuut) : null, waarde: '' };
  }, ctx);
  run.oordeel(!!vs.waarde, 'paneel: minstens één voorstel met een waarde',
    vs.waarde ? `${vs.aantal} voorstellen (${PANEEL.voorstel.selector}); eerste met waarde: "${vs.waarde}"` : `${vs.aantal} voorstellen (${PANEEL.voorstel.selector}), geen met ${PANEEL.voorstel.waarde}`);
  const mock = await tab.evalueer((ctx) => {
    const w = paneelZoek(ctx.paneel).el;
    const t = norm(w.innerText);
    const m = t.match(new RegExp(`[^.]{0,40}${ctx.paneel.mock.source}[^.]{0,60}`, ctx.paneel.mock.flags));
    return m ? m[0].trim() : '';
  }, ctx);
  run.oordeel(!!mock, 'paneel: zichtbaar MOCK', mock ? `"${mock}"` : `geen ${PANEEL.mock} in de zichtbare tekst van het paneel`);

  // Klikken in het paneel: scrollt de pagina weg?
  if (!vs.id) { run.skip('paneel: klikken in een voorstel', 'geen voorstel om in te klikken'); return; }
  ctx.voorstelSel = `[${PANEEL.voorstel.idAttribuut}="${String(vs.id).replace(/["\\]/g, '\\$&')}"]`;
  for (const k of PANEEL.klikken) {
    tab.stap = `paneel klik: ${k.naam}`;
    await klikEnMeet(tab, run, k, ctx, k.binnen === 'voorstel' ? 'voorstel' : 'paneel', k.naam, k.optioneel);
  }
}

// Klik op een element in het paneel en meet of het onderdeel (anker) in beeld blijft staan.
async function klikEnMeet(tab, run, spec, ctx, anker, naam, optioneel = false) {
  const voor = await tab.richt(spec, ctx, anker);
  const label = `paneel klik "${naam}": pagina scrollt niet weg`;
  if (!voor.gevonden || voor.uit) {
    (optioneel ? run.skip : run.fail)(label, `${voor.gevonden ? 'uitgeschakeld' : 'niet gevonden'}: ${voor.beschrijving || specTekst(spec)}`);
    return false;
  }
  const k = await tab.muisklik(voor.x, voor.y);
  if (!k.raak) {
    run.fail(label, `klik op ${voor.beschrijving} kwam aan op ${k.op}${voor.raak ? '' : ` (bovenop het klikpunt lag ${voor.boven})`}`);
    return false;
  }
  await tab.wachtOpBeeld();
  const na = await tab.meetNa(ctx, anker);
  const dy = na.scrollY - voor.scrollY;
  // Toetsenbord en schermlezer: na een klik in het paneel moet de focus in het paneel blijven, niet terugvallen op <body>.
  run.oordeel(na.focusInPaneel, `paneel klik "${naam}": focus blijft in het paneel`, `focus: ${na.focus.slice(0, 80)}`);
  if (voor.ankerTop == null || na.ankerTop == null) {
    run.oordeel(Math.abs(dy) <= PANEEL.maxVerschuiving, label, `anker (${anker}) niet meer te vinden; scrollY ${Math.round(voor.scrollY)} → ${Math.round(na.scrollY)}; focus: ${na.focus}`);
    return true;
  }
  const verschuiving = na.ankerTop - voor.ankerTop;
  run.oordeel(Math.abs(verschuiving) <= PANEEL.maxVerschuiving, label,
    `${voor.beschrijving.slice(0, 60)}; ${anker} verschoof ${Math.round(verschuiving)} px in beeld, scrollY ${Math.round(voor.scrollY)} → ${Math.round(na.scrollY)}; focus: ${na.focus.slice(0, 60)}${voor.raak ? '' : `; bovenop het klikpunt lag ${voor.boven}`}`);
  return true;
}

function controleerApi(run) {
  const paden = run.api.map((a) => `${a.methode} ${a.pad}`);
  for (const v of PANEEL.api.verwacht) {
    if (!run.paneelGestart) { run.skip(`API: ${v.naam} aangeroepen`, 'het paneel is niet gestart'); continue; }
    const n = run.api.filter((a) => (!v.methode || a.methode === v.methode) && v.pad.test(a.pad)).length;
    run.oordeel(n > 0, `API: ${v.naam} aangeroepen`, n ? `${n}×` : `niet gezien; wel: ${[...new Set(paden)].join(', ') || 'geen /api-verzoeken'}`);
  }
  for (const v of PANEEL.api.verboden) {
    const n = run.api.filter((a) => (!v.methode || a.methode === v.methode) && v.pad.test(a.pad));
    run.oordeel(!n.length, `API: ${v.naam} niet aangeroepen`, n.length ? `${n.length}×: ${[...new Set(n.map((a) => `${a.methode} ${a.pad}`))].join(', ')}` : '');
  }
}

async function draaiRun(cdp, basis, casus, route, breedte, uitMap, opties) {
  const run = nieuweRun(casus, route, breedte, uitMap);
  await fs.mkdir(run.map, { recursive: true });
  // Elke run een eigen, lege browsercontext: geen localStorage of sessionStorage van een vorige run.
  const { browserContextId } = await cdp.stuur('Target.createBrowserContext', { disposeOnDetach: true });
  // newWindow: de runs draaien tegelijk, en een tabblad op de achtergrond tekent geen frames.
  const { targetId } = await cdp.stuur('Target.createTarget', { url: 'about:blank', browserContextId, newWindow: true });
  const { sessionId } = await cdp.stuur('Target.attachToTarget', { targetId, flatten: true });
  const tab = new Tabblad(cdp, sessionId, run, [new URL(basis).host]);
  const t0 = Date.now();
  try {
    await tab.begin(breedte);
    const vlag = ROUTES[route].vlag;
    if (vlag) {
      // Zet een verborgen ingang aan vóór de scripts van de site laden (alle bestanden doen `root.CS = root.CS || {}`).
      await tab.stuur('Page.addScriptToEvaluateOnNewDocument', { source: `window.CS = window.CS || {}; window.CS[${JSON.stringify(vlag)}] = true;` });
      if (!opties.siteVlaggen[vlag]) {
        run.info(`ingang "${ROUTES[route].naam}" is in de site verborgen`, `CS.${vlag} staat nergens aan, dus gebruikers zien deze ingang niet; de test zette hem aan`);
      }
    }
    const ok = await loopRoute(tab, run, basis, casus);
    if (ok && opties.paneel) {
      await testPaneel(tab, run);
      controleerApi(run);
    } else if (!opties.paneel) run.skip('paneel', '--zonder-paneel');
    else run.skip('paneel', 'resultaatscherm niet bereikt');
    tab.stap = 'einde';
    await tab.foto('einde-volledige-pagina', { volledig: true });
  } catch (e) {
    run.fail('run zonder fout in de test', e.stack || e.message);
  } finally {
    await tab.wachtNetwerkStil(200, 3000).catch(() => {});
    tab.sluit();
    await cdp.stuur('Target.closeTarget', { targetId }).catch(() => {});
    await cdp.stuur('Target.disposeBrowserContext', { browserContextId }).catch(() => {});
  }
  run.oordeel(run.console.length === 0, 'geen consolefouten of uitzonderingen',
    run.console.map((c) => `[${c.stap}] ${c.soort}: ${String(c.tekst).split('\n')[0]}${c.waar ? ` (${c.waar})` : ''}`).join(' | '));
  run.oordeel(run.netwerk.length === 0, 'geen mislukte netwerkverzoeken', run.netwerk.map((v) => `[${v.stap}] ${v.methode} ${v.pad}: ${v.fout}`).join(' | '));
  run.oordeel(run.extern.length === 0, 'geen verzoeken buiten de eigen server', run.extern.map((v) => `[${v.stap}] ${v.url} (geblokkeerd)`).join(' | '));
  run.duur = ((Date.now() - t0) / 1000).toFixed(1);
  // Voor rapport.json: van elke startaanvraag alleen de kern, niet de hele body.
  run.aanvragen = (await Promise.all(run.aanvragen)).map((b) => (b && !b.__fout ? {
    niveau: PANEEL.aanvraag.niveau(b), gekozen: PANEEL.aanvraag.aantal(b),
    afvallers: Array.isArray(b.afvallers) ? b.afvallers.length : null, casus: b.casus,
  } : b));
  return run;
}

/* =====================================================================================================
   9. Casussen ophalen, rapport en hoofdprogramma
   ===================================================================================================== */

async function haalCasussen(cdp, basis) {
  const { browserContextId } = await cdp.stuur('Target.createBrowserContext', { disposeOnDetach: true });
  const { targetId } = await cdp.stuur('Target.createTarget', { url: 'about:blank', browserContextId });
  const { sessionId } = await cdp.stuur('Target.attachToTarget', { targetId, flatten: true });
  const tab = new Tabblad(cdp, sessionId, nieuweRun({ id: 'x' }, 'gegevens', 1280, os.tmpdir()), [new URL(basis).host]);
  try {
    await Promise.all([tab.stuur('Page.enable'), tab.stuur('Runtime.enable')]);
    await tab.ga(`${basis}/`);
    // De casussen en de vlaggen die de site zelf zet (zonder hulp van de test).
    const vlaggen = [...new Set(Object.values(ROUTES).map((r) => r.vlag).filter(Boolean))];
    return await tab.wachtTot(() => tab.evalueer((vlaggen) => (window.CS && Array.isArray(CS.casussen)
      ? { casussen: JSON.parse(JSON.stringify(CS.casussen)), vlaggen: Object.fromEntries(vlaggen.map((v) => [v, CS[v] === true])) } : null), vlaggen), { ms: 10000 });
  } finally {
    tab.sluit();
    await cdp.stuur('Target.closeTarget', { targetId }).catch(() => {});
    await cdp.stuur('Target.disposeBrowserContext', { browserContextId }).catch(() => {});
  }
}

function omvangVan(applicaties) {
  if (!Number.isFinite(applicaties)) return null;
  return applicaties <= 1 ? 'klein' : applicaties < 20 ? 'middel' : 'groot';
}
// De waarden die de stappen invullen. Uit site/js/casussen.js; wat daar ontbreekt uit CASUS_AANNAMES.
function casusWaarden(c) {
  const s = c.selectie || {};
  const a = CASUS_AANNAMES[c.id] || CASUS_AANNAMES.standaard;
  return {
    id: c.id, titel: c.titel, organisatie: c.organisatie || 'Testgemeente', tender: c.tender || '',
    niveau: s.niveau != null ? s.niveau : a.niveau,
    scope: (Array.isArray(s.scope) ? s.scope[0] : s.scope) || a.scope,
    omvang: omvangVan(s.applicaties) || a.omvang,
    herkomst: s.niveau != null ? 'casussen.js' : 'aanname van de test (CASUS_AANNAMES)',
  };
}

function kies(casussen, gevraagd) {
  return gevraagd.map((g) => {
    const c = casussen.find((x) => x.id === g) || casussen.find((x) => String(x.titel).toLowerCase().includes(g.toLowerCase()));
    if (!c) throw new Error(`Casus '${g}' niet gevonden. De site kent: ${casussen.map((x) => x.id).join(', ')}.`);
    return c;
  });
}

function rapport(runs, info) {
  const regels = [];
  const r = (s = '') => regels.push(s);
  r(`\n=== Doorkliktest site · ${runs.length} runs · ${info.basis} (mock) · ${info.root} ===`);
  for (const run of runs) {
    const nFail = run.controles.filter((c) => c.status === 'FAIL').length;
    r(`\n${nFail ? '✗' : '✓'} ${run.casusTitel} (${run.casus}) · ${run.routeNaam} · ${run.breedte} px · ${run.duur} s`);
    for (const c of run.controles) r(`  ${c.status.padEnd(4)}  ${c.naam}${c.detail ? `  — ${c.detail}` : ''}`);
    const api = [];
    for (const a of run.api) {
      const k = `${a.methode} ${a.pad.replace(/\/(m|a)[-_][A-Za-z0-9_-]{6,}/g, '/:id')} → ${a.status ?? (a.fout || '?')}`;
      const b = api.find((x) => x.k === k);
      if (b) b.n++; else api.push({ k, n: 1 });
    }
    r(`  API:   ${api.map((x) => (x.n > 1 ? `${x.k} (${x.n}×)` : x.k)).join(' · ') || 'geen /api-verzoeken'}`);
    if (run.waarschuwingen) r(`  (${run.waarschuwingen} console.warn)`);
  }
  const alle = runs.flatMap((x) => x.controles.map((c) => ({ ...c, run: x })));
  const tel = (s) => alle.filter((c) => c.status === s).length;
  r(`\n=== Samenvatting ===`);
  r(`${tel('PASS')} PASS · ${tel('FAIL')} FAIL · ${tel('SKIP')} SKIP · ${tel('INFO')} INFO (opmerkingen, tellen niet mee)`);
  const kort = (ns) => ns.replace(/^paneel klik "(.*)": pagina scrollt niet weg$/, 'klik: $1');
  const tabel = new Map();
  for (const c of alle) {
    const k = `${c.run.casus} · ${c.run.route}`;
    if (!tabel.has(k)) tabel.set(k, new Map());
    const per = tabel.get(k);
    const n = kort(c.naam);
    if (!per.has(n)) per.set(n, {});
    per.get(n)[c.run.breedte] = c.status;
  }
  const breedtes = [...new Set(runs.map((x) => x.breedte))];
  for (const [k, per] of tabel) {
    r(`\n${k}`.padEnd(60) + breedtes.map((b) => `${b}px`.padStart(8)).join(''));
    for (const [n, s] of per) r(`  ${n.slice(0, 56).padEnd(58)}${breedtes.map((b) => String(s[b] || '-').padStart(8)).join('')}`);
  }
  const fails = alle.filter((c) => c.status === 'FAIL');
  if (fails.length) {
    r(`\nFAIL:`);
    for (const c of fails) r(`  - ${c.run.naam}: ${c.naam}${c.detail ? ` — ${c.detail}` : ''}`);
  }
  r(`\nScreenshots en rapport.json: ${info.uit}`);
  return regels.join('\n');
}

async function hoofd() {
  let opties;
  try { opties = leesOpties(process.argv.slice(2)); } catch (e) { console.error(e.message); return 2; }
  if (opties.hulp) { console.log(HULPTEKST); return 0; }
  const uit = opties.uit || (await fs.mkdtemp(path.join(os.tmpdir(), 'doorklik-site-')));
  await fs.mkdir(uit, { recursive: true });

  let basis;
  if (opties.url) basis = opties.url;
  else {
    console.log(`Server starten: ${path.join(opties.root, 'systeem/src/node/server.js')} --mock …`);
    basis = (await startServer(opties.root)).basis;
  }
  await controleerMock(basis);
  console.log(`Server: ${basis} (mock). Chrome starten…`);
  const chrome = await startChrome(opties.chrome, opties.zichtbaar);
  const cdp = new Cdp(chrome.ws);
  await cdp.open();
  OPRUIMEN.push(async () => { await cdp.stuur('Browser.close', {}, undefined, 3000).catch(() => {}); cdp.sluit(); });

  const site = await haalCasussen(cdp, basis);
  if (!site) throw new Error('CS.casussen niet gevonden in de site.');
  opties.siteVlaggen = site.vlaggen;
  const gekozen = kies(site.casussen, opties.casussen).map(casusWaarden);
  // Alle runs tegelijk (elk in een eigen browsercontext); het rapport houdt de volgorde casus, route, breedte.
  const combinaties = gekozen.flatMap((c) => opties.routes.flatMap((route) => opties.breedtes.map((b) => ({ c, route, b }))));
  const runs = await Promise.all(combinaties.map(async ({ c, route, b }) => {
    const run = await draaiRun(cdp, basis, c, route, b, uit, opties);
    run.casusWaarden = c;
    const nFail = run.controles.filter((x) => x.status === 'FAIL').length;
    console.log(`… ${c.id} · ${ROUTES[route].naam} · ${b} px  ${nFail ? `${nFail} FAIL` : 'ok'} (${run.duur} s)`);
    return run;
  }));
  const info = { basis, root: opties.url ? opties.url : opties.root, uit };
  console.log(rapport(runs, info));
  const json = runs.map(({ pass, fail, skip, oordeel, ...rest }) => rest);
  await fs.writeFile(path.join(uit, 'rapport.json'), JSON.stringify({ basis, root: info.root, wanneer: new Date().toISOString(), runs: json }, null, 2));
  return runs.some((x) => x.controles.some((c) => c.status === 'FAIL')) ? 1 : 0;
}

let code = 2;
try {
  code = await hoofd();
} catch (e) {
  console.error(`\nDe doorkliktest kon niet draaien: ${e.stack || e.message}`);
  code = 2;
} finally {
  await ruimOp();
}
process.exit(code);
