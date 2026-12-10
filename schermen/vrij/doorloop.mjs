#!/usr/bin/env node
// Doorloop van de variant "vrij" (zes zinnen) in headless Chrome, zonder afhankelijkheden.
//
//   node schermen/vrij/doorloop.mjs            alles: standaardtaak op 1280×800 en 390×844 (file:// en http), controles, schermfoto's, maat
//   node schermen/vrij/doorloop.mjs --kort     alleen de standaardtaak op 1280×800 via file:// (snel, geen schermfoto's)
//
// De standaardtaak begint met een lege opslag en gaat van "wat koopt u in" tot de download van het Word-bestand;
// elke klik is een echte muisklik, elke toets een echte toetsaanslag. Dezelfde handelingen draaien rechtstreeks
// op kern/index.js, en wat het scherm toont (niveau, telling, poort) wordt daarmee vergeleken.
// Eindigt met PASS/FAIL per controle, de maat (ook in maat.json) en exitcode 0 of 1.

import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { startChrome, startServer, Tab, slaap } from './chrome.mjs';
import * as Kern from '../../kern/index.js';

const HIER = path.dirname(fileURLToPath(import.meta.url));
const WORTEL = path.resolve(HIER, '..', '..');
const FOTOS = path.join(HIER, 'schermfotos');
const KORT = process.argv.includes('--kort');
const BESTAND = pathToFileURL(path.join(HIER, 'index.html')).href;
const WERKBANK = pathToFileURL(path.join(HIER, '..', 'werkbank', 'index.html')).href;

const NOG = '2026-12-10T09:00:00.000Z';
const NASLAG = Kern.naslag();
const begrip = (id) => NASLAG.begrippen.find((b) => b.id === id);
const AMBTENAAR = { wie: 'Ambtenaar (naam niet ingevuld)', rol: 'ambtenaar', wanneer: NOG };

// De invoer van de standaardtaak, één keer vastgelegd voor de pagina en voor de kern.
const TAAK = {
  zoek: 'zaak', soort: 'ict-zaak', organisatie: 'Gemeente Voorbeeld', ja: ['persoonsgegevens', 'identificatienummer'],
  weg: { eisId: 'helpdesk', redenSoort: 'tenderspecifiek', reden: 'Wij hebben een eigen servicedesk.' },
  naam: 'A. de Vries',
  erbij: { titel: 'Koppeling met het zaakarchief', tekst: 'Leverancier levert een koppeling met het bestaande zaakarchief.', hoofdstuk: 'Dienstverlening', redenSoort: 'tenderspecifiek', reden: 'De raad vroeg hier in 2025 om.' },
};

const uitslag = [];
function controle(naam, goed, detail = '') { uitslag.push({ naam, goed: !!goed, detail }); console.log(`${goed ? 'PASS' : 'FAIL'}  ${naam}${detail ? '  — ' + detail : ''}`); }
const plat = (s) => String(s).replace(/\s+/g, ' ').trim();
const gelijk = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// ------------------------------------------------------------------ dezelfde taak rechtstreeks op de kern
function taakOpKern() {
  const metNaam = { ...AMBTENAAR, wie: TAAK.naam };
  let d = Kern.beginDossier({}, AMBTENAAR);
  d = Kern.wijzigInvoer(d, { tendersoort: TAAK.soort, naam: NASLAG.tendersoorten.find((t) => t.id === TAAK.soort).naam }, AMBTENAAR);
  d = Kern.wijzigInvoer(d, { organisatie: TAAK.organisatie }, AMBTENAAR);
  for (const id of TAAK.ja) d = Kern.wijzigInvoer(d, { gegevens: { [id]: 'ja' } }, AMBTENAAR);
  d = Kern.wijzigInvoer(d, { gegevens: Object.fromEntries(NASLAG.gegevenssoorten.filter((s) => !TAAK.ja.includes(s.id)).map((s) => [s.id, 'nee'])) }, AMBTENAAR);
  const naGegevens = d;
  d = Kern.pasWijzigingToe(d, { soort: 'weghalen', eisId: TAAK.weg.eisId, redenSoort: TAAK.weg.redenSoort, reden: TAAK.weg.reden, door: metNaam });
  d = Kern.pasWijzigingToe(d, { soort: 'toevoegen', redenSoort: TAAK.erbij.redenSoort, reden: TAAK.erbij.reden, door: metNaam, eis: { titel: TAAK.erbij.titel, tekst: [TAAK.erbij.tekst], hoofdstuk: TAAK.erbij.hoofdstuk, bron: '' } });
  const uit = Kern.stuurNaarKantoor({ vorm: 1, zaken: [], bibliotheek: {} }, { dossier: d, door: metNaam });
  return { naGegevens, dossier: uit.dossier, kantoor: uit.kantoor };
}
// Wat van een dossier moet overeenkomen (tijdstippen en het kenmerk verschillen per keer en tellen niet mee).
function vingerafdruk(d, kantoor) {
  const doc = Kern.maakDocument(d);
  return {
    niveau: { K: d.niveau.K, D: d.niveau.D, eis: d.niveau.eis, streef: d.niveau.streef, geldend: d.niveau.geldend, voorlopig: d.niveau.voorlopig, uitleg: d.niveau.uitleg },
    eisen: d.eisen.map((e) => [e.id, e.status, e.regel, e.rechtmatigheid.status, e.titel].join('|')),
    wijzigingen: d.wijzigingen.map((w) => [w.id, w.soort, w.status, w.zaakId, w.redenSoort, w.reden, w.door.wie].join('|')),
    poort: { mag: d.poort.mag, aanZet: d.poort.aanZet, redenen: d.poort.redenen.map((r) => [r.code, r.blokkeert, r.tekst].join('|')) },
    tellingen: doc.tellingen, stempel: doc.stempel,
    artikelen: doc.delen.find((x) => x.soort === 'eisen').blokken.filter((b) => b.soort === 'eis').map((b) => b.eis.nummer + ' ' + b.eis.id),
    zaken: kantoor ? kantoor.zaken.map((z) => [z.id, z.soort, z.status, z.voorstel.eisIds.length].join('|')) : [],
  };
}
function eersteVerschil(a, b) { for (const k of Object.keys(a)) if (!gelijk(a[k], b[k])) return `${k}: pagina ${JSON.stringify(a[k]).slice(0, 160)} ≠ kern ${JSON.stringify(b[k]).slice(0, 160)}`; return ''; }
// Het dossier en het Kantoor zoals de gedeelde opslag ze bewaart.
async function opgeslagen(t) {
  const o = await t.evalueer(() => { const id = Opslag.huidig(); return { dossier: id ? Kern.bewaar(Opslag.leesDossier(id)) : null, kantoor: Opslag.leesKantoor() }; });
  return { dossier: o.dossier ? Kern.laad(o.dossier) : null, kantoor: o.kantoor };
}
const tekst = (t, selector) => t.evalueer((s) => (document.querySelector(s) || { innerText: '' }).innerText, selector).then(plat);
const inhoud = (t, selector) => t.evalueer((s) => (document.querySelector(s) || { textContent: '' }).textContent, selector).then(plat);
const lijf = (t) => t.evalueer(() => ({ ...document.body.dataset }));

// ------------------------------------------------------------------ downloads
let downloadMap;
async function volgendeDownload(cdp, doe) {
  const klaar = new Promise((resolve, reject) => {
    let naam = '';
    const wacht = setTimeout(() => reject(new Error('Geen download binnen 10 s.')), 10000);
    const f = (m) => {
      if (m.method === 'Browser.downloadWillBegin') naam = m.params.suggestedFilename;
      if (m.method === 'Browser.downloadProgress' && m.params.state === 'completed') { clearTimeout(wacht); cdp.luisteraars.delete(f); resolve(naam); }
    };
    cdp.luisteraars.add(f);
  });
  await doe();
  const naam = await klaar;
  const bytes = await fs.readFile(path.join(downloadMap, naam));
  await fs.rm(path.join(downloadMap, naam));
  return { naam, bytes };
}

// ------------------------------------------------------------------ de standaardtaak in de pagina
async function standaardtaak(cdp, t, foto) {
  const maat = {}, zonderLijsten = new Set(), r = {};
  // Leest het beeld twee keer: alles (zonder de tekst van het contract), en hetzelfde zonder de lijsten met eisen.
  const lees = async () => { await t.lees(); await t.lees('[data-geen-leeswerk], .onzichtbaar, #eisenlijst', zonderLijsten); };
  await lees();
  r.begin = { zinnen: await t.evalueer(() => document.querySelectorAll('#vel > li').length), namen: await t.evalueer(() => Array.from(document.querySelectorAll('input[id$="-naam"], #organisatie')).map((v) => v.value).join('')), dossiers: await t.evalueer(() => Opslag.dossiers().length) };
  await foto('1-begin');

  // (1) Zeggen wat je koopt en voor wie: de cursor staat al in het zoekveld.
  await t.typ(TAAK.zoek); await lees();
  await t.toets('Enter'); await lees();
  await t.typ(TAAK.organisatie); await t.toets('Enter'); await lees();
  r.niveauOpEenRegel = await t.evalueer(() => {
    const groep = document.querySelector('#kop-niveau .niveau-met-schaal');
    const niveau = groep.querySelector('b').getBoundingClientRect();
    const seal = groep.querySelector('.klein').getBoundingClientRect();
    const schaal = groep.querySelector('.schaaltje').getBoundingClientRect();
    return niveau.right <= seal.left && seal.right <= schaal.left && schaal.right <= groep.closest('.tekst').getBoundingClientRect().right;
  });
  // (2) Welke gegevens: tik aan wat erin staat, de rest in één keer.
  r.meetlat = { begrip: await tekst(t, '#diep-gegevens [data-begrip=d]'), banden: await t.evalueer(() => Array.from(document.querySelectorAll('.band h3')).map((h) => h.textContent)), soorten: await t.evalueer(() => document.querySelectorAll('.sport').length) };
  await t.klik('#begrip-bsn summary'); r.meetlat.bsn = await tekst(t, '#begrip-bsn');
  await t.klik('#begrip-bsn summary');
  await t.klik(`#g-${TAAK.ja[0]}-ja`); await lees();
  await t.klik(`#g-${TAAK.ja[1]}-ja`); await lees();
  await foto('2-meetlat');
  await t.klik('#rest-niet'); await lees();
  maat.totNiveau = { klikken: t.klikken - 2, toetsen: t.toetsen, woorden: t.woorden() };       // min de twee klikken om "BSN" te lezen
  maat.eindbeeldNiveau = (await t.lees('[data-geen-leeswerk], .onzichtbaar', new Set())).join(' ').split(' ').length;
  r.naGegevens = { stand: await lijf(t), zin3: await tekst(t, '#kop-niveau'), zin4: await tekst(t, '#kop-eisen .tekst'), zin6: await tekst(t, '#kop-contract'), dossier: (await opgeslagen(t)).dossier };
  await foto('3-zes-zinnen');

  // (3) Waarom dit niveau, uit welke bron, en wat SEAL is.
  await t.klik('#kop-niveau'); await lees();
  r.niveau = { seal: await tekst(t, '#diep-niveau [data-begrip=seal]'), bron: await tekst(t, '#niveau-bron') };
  await t.klik('#berekening summary'); await lees();
  r.niveau.stappen = await tekst(t, '#stappen');
  r.niveau.kd = await tekst(t, '#berekening');
  await foto('4-niveau-bron', '#niveau-bron');

  // (4) De eisen met bron en reden, ook die zonder openbare bron.
  await t.klik('#kop-eisen'); await lees();
  r.telling = await tekst(t, '#telling');
  await t.klik(`#eis-${TAAK.weg.eisId}`); await lees();
  r.detail = await tekst(t, '.eisdetail');
  await t.klik('#eis-antiomzeiling'); r.zonderBron = await t.evalueer(() => { const d = document.querySelector('.eisbron'); return { tekst: d.textContent, openbaar: d.dataset.openbaar }; });
  await t.klik('#tab-niet'); await lees();
  r.nietRijen = await t.evalueer(() => Array.from(document.querySelectorAll('#eisenlijst .eisrij')).map((x) => ({ id: x.dataset.eis, reden: x.querySelector('.waarom') ? x.querySelector('.waarom').textContent : '' })));
  await t.klik('#tab-gelden');
  // (5) Een eis weghalen, met een reden.
  await t.klik(`#eis-${TAAK.weg.eisId}`);
  await t.klik('[data-actie=weghalen]'); await lees();
  r.naamLeeg = await t.evalueer(() => document.getElementById('reden-weg-naam').value === '' && !document.getElementById('reden-weg-naam').placeholder);
  await t.klik('#reden-weg-klaar');   // nog niets ingevuld: de pagina vraagt eerst voor wie dit geldt
  r.zonderKeuze = await tekst(t, '#reden-weg-fout');
  await t.klik('#reden-weg-tender');
  await t.klik('#reden-weg-naam'); await t.typ(TAAK.naam);
  await t.klik('#reden-weg-klaar');   // nog geen reden: de kern weigert
  r.zonderReden = await tekst(t, '#reden-weg-fout');
  await t.typ(TAAK.weg.reden);
  await t.klik('#reden-weg-klaar'); await lees();
  // (5) Een eis toevoegen, met een reden.
  await t.klik('#eis-toevoegen'); await lees();
  await t.typ(TAAK.erbij.titel); await t.toets('Tab'); await t.typ(TAAK.erbij.tekst);
  await t.klik('#reden-nieuw-tender');
  await t.klik('#reden-nieuw-reden'); await t.typ(TAAK.erbij.reden);
  await t.klik('#reden-nieuw-klaar'); await lees();
  // (6) Het Kantoor: wachtstand, versturen, status en de weg naar de werkbank.
  await t.klik('#kop-kantoor'); await lees();
  r.voorKantoor = { zin: await tekst(t, '#kop-kantoor'), speel: await t.evalueer(() => !!document.getElementById('speel') || /Speel zelf/.test(document.body.innerText)), voorbeeldKnop: await t.evalueer(() => !!document.getElementById('voorbeeld-kantoor')), rood: await t.evalueer(() => document.querySelectorAll('#diep-kantoor .fout:not(:empty)').length) };
  r.demo = await t.evalueer(() => {
    const knop = document.getElementById('voorbeeld-kantoor');
    const demo = knop.closest('.proef');
    return knop.classList.contains('stil') && knop.previousElementSibling.textContent === 'demo' &&
      demo.querySelector('p').textContent === 'Een voorbeeldjurist keurt dan de bibliotheek goed. Geen echt besluit.' &&
      demo.getBoundingClientRect().top >= document.getElementById('stuur').getBoundingClientRect().bottom;
  });
  await t.klik('#stuur'); await lees();
  r.kantoor = {
    zaken: await t.evalueer(() => Array.from(document.querySelectorAll('#zaken .zaak')).map((z) => ({ status: z.dataset.status, tekst: z.querySelector('.status').textContent }))),
    redenen: await t.evalueer(() => Array.from(document.querySelectorAll('#kantoorredenen li')).map((li) => li.textContent)),
    link: await t.evalueer(() => (document.getElementById('werkbank') || { getAttribute: () => '' }).getAttribute('href')),
    begrip: await tekst(t, '#diep-kantoor [data-begrip=kantoor]'),
    voorbeeldKnop: await t.evalueer(() => !!document.getElementById('voorbeeld-kantoor')),
  };
  await foto('5-kantoor');
  // (7) Het contract: waarom nog niet definitief, het sjabloon, en het Word-bestand.
  await t.klik('#kop-contract'); await lees();
  r.tegen = await t.evalueer(() => Array.from(document.querySelectorAll('#tegen li')).map((li) => li.firstChild.textContent.trim()));
  await t.klik('#bekijk'); await lees();
  r.papier = await t.evalueer(() => ({
    stempel: document.querySelector('#papier .stempel').textContent,
    artikelen: Array.from(document.querySelectorAll('#papier [data-deel=eisen] [data-eis]')).map((e) => e.dataset.eis),
    bijlagen: Array.from(document.querySelectorAll('#papier h6')).filter((h) => /^Bijlage [A-Z]+: /.test(h.textContent)).length,
    ondertekening: (document.querySelector('#papier [data-deel=ondertekening]') || { textContent: '' }).textContent,
  }));
  r.download = await volgendeDownload(cdp, () => t.klik('#word'));
  maat.heleTaak = { klikken: t.klikken - 2, toetsen: t.toetsen, woorden: t.woorden(), woordenZonderEisenlijsten: t.woorden(zonderLijsten), toestanden: t.toestanden };
  r.eind = { stand: await lijf(t), ...(await opgeslagen(t)) };
  r.maat = maat;
  return r;
}

// ------------------------------------------------------------------ losse controles
// Contrast van elke zichtbare tekst tegen het dichtstbijzijnde dekkende vlak eronder.
function contrastInPagina() {
  const naarRgb = (s) => { const m = /rgba?\(([^)]+)\)/.exec(s); if (!m) return null; const p = m[1].split(/[ ,/]+/).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  const licht = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  const vlak = (el) => { for (let e = el; e; e = e.parentElement) { const st = getComputedStyle(e); const c = naarRgb(st.backgroundColor); if (c && c.a >= 0.99) return c; if (c && c.a > 0) return null; if (st.backgroundImage !== 'none') return null; } return { r: 255, g: 255, b: 255, a: 1 }; };
  const slecht = []; let laagste = 99, aantal = 0;
  const loper = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = loper.nextNode(); n; n = loper.nextNode()) {
    if (!n.textContent.trim()) continue;
    const el = n.parentElement, st = getComputedStyle(el);
    if (!el.getClientRects().length || st.visibility === 'hidden' || el.closest('.onzichtbaar,[aria-hidden=true],script,style,noscript') || Number(st.opacity) === 0) continue;
    const voor = naarRgb(st.color), achter = vlak(el);
    if (!voor || !achter) continue;
    const a = licht(voor), b = licht(achter), ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    aantal++; laagste = Math.min(laagste, ratio);
    if (ratio < 4.5) slecht.push(`${ratio.toFixed(2)} "${n.textContent.trim().slice(0, 30)}" (${el.tagName.toLowerCase()}.${el.className})`);
  }
  return { aantal, laagste: Number(laagste.toFixed(2)), slecht: Array.from(new Set(slecht)).slice(0, 8) };
}
// Drukt op Tab tot het element met de focus past; faalt als dat niet lukt (dan is het niet met het toetsenbord te bereiken).
async function tabNaar(t, selector, max = 400) {
  for (let i = 0; i < max; i++) {
    if (await t.evalueer((s) => !!document.activeElement && document.activeElement.matches(s), selector)) return true;
    await t.toets('Tab');
  }
  return false;
}
async function focusZichtbaar(t) {
  return t.evalueer(() => { const e = document.activeElement, st = getComputedStyle(e); const zelf = st.outlineStyle !== 'none' && parseFloat(st.outlineWidth) >= 2;
    const buur = e.nextElementSibling ? getComputedStyle(e.nextElementSibling) : null;        // een keuzerondje toont de focus op zijn pil
    const blok = e.closest('.blok') ? getComputedStyle(e.closest('.blok')).boxShadow : '';     // het zoekveld toont de focus op zijn blok
    return zelf || (buur && buur.outlineStyle !== 'none' && parseFloat(buur.outlineWidth) >= 2) || /3px/.test(blok); });
}

// ------------------------------------------------------------------ hoofd
const { cdp, stop } = await startChrome();
const server = await startServer(WORTEL);
downloadMap = await fs.mkdtemp(path.join(os.tmpdir(), 'doorloop-download-'));
await cdp.stuur('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: downloadMap, eventsEnabled: true });
const HTTP = server.basis + '/schermen/vrij/index.html';
const maten = {};
// Een tweede tabblad speelt de jurist: het besluit gaat via de kern in de gedeelde opslag, zoals de werkbank doet.
const alsJurist = (t2, uitkomst) => t2.evalueer((uitkomst) => {
  let k = Opslag.leesKantoor();
  const door = { wie: 'mr. J. Bakker', rol: 'kantoor', wanneer: new Date().toISOString() };
  const open = k.zaken.filter((z) => z.status === 'open');
  (uitkomst === 'terug-met-vraag' ? open.filter((z) => z.soort === 'eis-toevoegen') : open).forEach((z) => {
    k = Kern.besluitKantoor(k, z.id, uitkomst === 'terug-met-vraag'
      ? { uitkomst, reden: 'Met welk archief precies?', door }
      : { uitkomst: 'goedgekeurd', reden: 'Getoetst aan de bronnen; akkoord.', door, eis: null, bereik: 'alleen-deze-tender' });
  });
  Opslag.schrijfKantoor(k);
}, uitkomst);
const wachtTot = async (t, fn, ms = 4000) => { const tot = Date.now() + ms; while (Date.now() < tot) { if (await t.evalueer(fn)) return true; await slaap(100); } return false; };

try {
  const kern = taakOpKern();
  const routes = KORT ? [[BESTAND, 'file', 1280, 800]] : [[BESTAND, 'file', 1280, 800], [BESTAND, 'file', 390, 844], [HTTP, 'http', 1280, 800], [HTTP, 'http', 390, 844]];
  if (!KORT) await fs.rm(FOTOS, { recursive: true, force: true });
  for (const [url, via, breedte, hoogte] of routes) {
    const t = await Tab.nieuw(cdp, breedte, hoogte);
    await t.minderBeweging();
    await t.gaSchoon(url);
    const groottes = [], teBreed = [];
    const foto = async (naam, bij) => {
      if (await t.teBreed()) teBreed.push(naam);
      if (KORT || via !== 'file') return;
      if (breedte === 390 && naam !== '3-zes-zinnen') return;
      if (bij) { await t.evalueer((s) => document.querySelector(s).scrollIntoView({ block: 'center' }), bij); await t.rust(); }
      const bestand = path.join(FOTOS, breedte === 1280 ? `${naam}-1280.png` : '6-zes-zinnen-390.png');
      groottes.push([path.basename(bestand), await t.foto(bestand, { volledig: !bij, maxHoogte: breedte === 1280 ? 1500 : 2000 })]);
    };
    const r = await standaardtaak(cdp, t, foto);
    maten[via + breedte] = r.maat;
    const b = `[${via} ${breedte}] `;
    if (breedte === 1280) controle(b + 'het voorlopige niveau, het SEAL-nummer en de schaal staan op één regel', r.niveauOpEenRegel);
    controle(b + 'de demo heeft een label en uitleg en staat onder de echte actie', r.demo);
    const kn = kern.naGegevens, docNa = Kern.maakDocument(kn);
    controle(b + 'begint leeg: zes zinnen, geen dossier in de opslag, geen ingevulde namen', r.begin.zinnen === 6 && r.begin.dossiers === 0 && r.begin.namen === '' && r.naamLeeg);
    const pg = vingerafdruk(r.naGegevens.dossier, null), kg = vingerafdruk(kn, null);
    controle(b + 'na de gegevens: dossier in de gedeelde opslag gelijk aan de kern', gelijk(pg, kg), eersteVerschil(pg, kg));
    controle(b + 'zin 3 toont niveau, uitleg en wat het bepaalt volgens de kern', r.naGegevens.zin3.includes('beschermingsniveau ' + kn.niveau.geldend) && kn.niveau.uitleg.every((z) => r.naGegevens.zin3.includes(z)) && kn.niveau.bepaaldDoor.every((x) => r.naGegevens.zin3.toLowerCase().includes(x.label.toLowerCase())), `niveau ${kn.niveau.geldend}`);
    controle(b + 'zin 4 is letterlijk tellingen.zin, de eisen tonen tellingen.uitleg', r.naGegevens.zin4 === docNa.tellingen.zin && r.telling === plat(docNa.tellingen.uitleg.join(' ')), r.naGegevens.zin4);
    controle(b + 'de poort van het scherm is die van de kern', r.naGegevens.stand.mag === (kn.poort.mag ? 'ja' : 'nee') && r.naGegevens.zin6.includes(kn.poort.aanZet === 'kantoor' ? 'Kantoor aan zet' : 'u bent aan zet'), `mag ${r.naGegevens.stand.mag}, aan zet ${kn.poort.aanZet}`);
    controle(b + 'meetlat: elke gegevenssoort van de kern, per klasse D, met de begrippen D en BSN', r.meetlat.soorten === NASLAG.gegevenssoorten.length && r.meetlat.banden.length === new Set(NASLAG.gegevenssoorten.map((g) => g.D)).size && r.meetlat.banden.every((h) => /^D[1-4] · /.test(h)) && r.meetlat.begrip.includes(begrip('d').uitleg) && r.meetlat.bsn.includes(begrip('bsn').uitleg), `${r.meetlat.soorten} soorten`);
    controle(b + 'niveau: SEAL uit de begrippen, stappen en bronnen uit de kern', r.niveau.seal.includes(begrip('seal').uitleg) && kn.niveau.stappen.every((s) => r.niveau.stappen.includes(s.uitleg || s.reden) && r.niveau.stappen.includes(s.bron)) && /Bron van dit niveau: \S/.test(r.niveau.bron) && r.niveau.kd.includes(begrip('k').uitleg));
    const eis = kn.eisen.find((e) => e.id === TAAK.weg.eisId), anti = kn.eisen.find((e) => e.id === 'antiomzeiling');
    controle(b + 'een eis toont reden en bron; zonder openbare bron de zin van de kern', r.detail.includes(plat(eis.reden)) && r.detail.includes(plat(eis.bron)) && anti.bronOpenbaar === false && r.zonderBron.tekst === anti.bron && r.zonderBron.openbaar === 'nee');
    const afgevallen = kn.eisen.filter((e) => e.status === 'afgevallen');
    controle(b + 'elke afgevallen eis staat er met de reden van de kern', r.nietRijen.length === afgevallen.length && afgevallen.every((e) => r.nietRijen.some((x) => x.id === e.id && x.reden === e.reden)));
    controle(b + 'weghalen zonder keuze of reden wordt geweigerd', /Kies/.test(r.zonderKeuze) && /reden/i.test(r.zonderReden), r.zonderReden);
    controle(b + 'Kantoor: rustige wachtstand, geen "speel zelf", voorbeeld alleen bij een leeg Kantoor', /nog niet beoordeeld/.test(r.voorKantoor.zin) && !r.voorKantoor.speel && r.voorKantoor.rood === 0 && r.voorKantoor.voorbeeldKnop && !r.kantoor.voorbeeldKnop);
    const zaakstatussen = kern.kantoor.zaken.map((z) => z.soort === 'ter-kennisname' ? 'Ter kennisname gestuurd; de eis is al weg.' : 'wacht op besluit');
    controle(b + 'Kantoor: status per zaak, redenen van de poort, link naar de werkbank, begrip', r.kantoor.zaken.every((z) => z.status === 'open') && gelijk(r.kantoor.zaken.map((z) => z.tekst).sort(), zaakstatussen.sort()) && gelijk(r.kantoor.redenen, kern.dossier.poort.redenen.filter((x) => x.code === 'eis-niet-rechtmatig' || x.code === 'wacht-op-kantoor').map((x) => x.tekst)) && r.kantoor.link === '../werkbank/index.html' && r.kantoor.begrip.includes(begrip('kantoor').uitleg), `${r.kantoor.zaken.length} zaken`);
    const pagina = vingerafdruk(r.eind.dossier, r.eind.kantoor), verwacht = vingerafdruk(kern.dossier, kern.kantoor);
    controle(b + 'eindresultaat: niveau, telling, poort, wijzigingen en zaken gelijk aan de kern', gelijk(pagina, verwacht), eersteVerschil(pagina, verwacht));
    controle(b + 'zin 6 zegt waarom het niet definitief mag, in de woorden van de kern', gelijk(r.tegen, kern.dossier.poort.redenen.filter((x) => x.blokkeert).map((x) => x.tekst)) && r.eind.stand.mag === 'nee');
    controle(b + 'het contract heeft de artikelen van de kern, bijlagen en een ondertekenblok', gelijk(r.papier.artikelen, verwacht.artikelen.map((a) => a.split(' ')[1])) && r.papier.stempel === verwacht.stempel && r.papier.bijlagen > 0 && r.papier.ondertekening.includes('Handtekening'), `${r.papier.artikelen.length} eisen, ${r.papier.bijlagen} bijlagen`);
    const word = Kern.exporteer(Kern.maakDocument(r.eind.dossier), 'docx');
    controle(b + 'het gedownloade Word-bestand is dat van de kern', r.download.naam === word.naam && r.download.bytes.subarray(0, 2).toString() === 'PK' && Buffer.from(word.inhoud).equals(r.download.bytes), `${r.download.naam}, ${Math.round(r.download.bytes.length / 1024)} KB`);
    controle(b + 'geen consolefouten', t.fouten.length === 0, t.fouten.slice(0, 3).join(' | '));
    controle(b + 'nergens horizontaal schuiven', teBreed.length === 0, teBreed.join(', '));
    if (groottes.length) controle(b + 'schermfoto\'s onder 400 KB', groottes.every(([, g]) => g < 400 * 1024), groottes.map(([n, g]) => `${n} ${Math.round(g / 1024)} KB`).join(', '));

    if (!KORT && breedte === 390 && via === 'file' || !KORT && breedte === 1280 && via === 'file') {
      // Contrast, licht en donker, met de panelen open die de meeste soorten tekst tonen.
      for (const thema of ['light', 'dark']) {
        await t.stuur('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: thema }, { name: 'prefers-reduced-motion', value: 'reduce' }] });
        let laagste = 99; const slecht = [];
        for (const zin of ['wat', 'gegevens', 'niveau', 'eisen', 'kantoor', 'contract']) {
          await t.evalueer((z) => { if (document.getElementById('kop-' + z).getAttribute('aria-expanded') !== 'true') document.getElementById('kop-' + z).click(); }, zin);
          await t.rust();
          const c = await t.evalueer(contrastInPagina); laagste = Math.min(laagste, c.laagste); slecht.push(...c.slecht);
          if (await t.teBreed()) slecht.push('te breed: ' + zin);
        }
        controle(b + `contrast minstens 4,5:1 en niet te breed (${thema === 'light' ? 'licht' : 'donker'})`, slecht.length === 0, `laagste ${laagste}:1` + (slecht.length ? ' · ' + slecht.slice(0, 4).join(' · ') : ''));
      }
    }

    // Het Kantoor in een ander tabblad: een vraag, een antwoord, een besluit; dit tabblad volgt zonder herladen.
    if (breedte === 1280) {
      const t2 = await Tab.nieuw(cdp, 1280, 800);
      await t2.ga(via === 'file' ? WERKBANK : server.basis + '/schermen/werkbank/index.html');
      // De werkbank wordt in een andere ronde op de gedeelde opslag gezet; tot dan laadt de proef de opslag zelf.
      const werkbankDeelt = await t2.evalueer(() => !!window.Opslag);
      if (!werkbankDeelt) {
        console.log('LET OP  de werkbank in deze checkout laadt ../gedeeld/opslag.js niet: zij ziet wat dit scherm instuurt nog niet.');
        await t2.evalueer(() => new Promise((klaar, mis) => { const s = document.createElement('script'); s.src = '../gedeeld/opslag.js'; s.onload = () => klaar(true); s.onerror = () => mis(new Error('opslag.js niet geladen')); document.head.appendChild(s); }));
      } else controle(b + 'de werkbank ziet wat dit scherm instuurde', await t2.evalueer((titel) => document.body.innerText.includes(titel), TAAK.erbij.titel));
      await t2.sluit();
      // De jurist zit in een tweede tabblad van dit scherm: dat luistert zelf ook mee, zodat heen-en-weer schrijven zou opvallen.
      const t3 = await Tab.nieuw(cdp, 1280, 800);
      await t3.ga(url);
      await t.stuur('Page.bringToFront');
      await alsJurist(t3, 'terug-met-vraag');
      const gevraagd = await wachtTot(t, () => /een vraag/.test(document.getElementById('kop-kantoor').innerText));
      await t.klik('#kop-kantoor');
      const vraag = await tekst(t, '#diep-kantoor');
      await t.klik('#antwoord-0'); await t.typ('Het zaakarchief van de gemeente zelf.'); await t.klik('#antwoord-0-klaar');
      const beantwoord = await t.evalueer(() => !document.getElementById('antwoord-0') && Opslag.leesKantoor().zaken.some((z) => (z.vragen || []).some((v) => v.antwoord)));
      controle(b + 'een vraag van het Kantoor komt vanzelf in beeld en is hier te beantwoorden', gevraagd && vraag.includes('Met welk archief precies?') && beantwoord);
      await alsJurist(t3, 'goedgekeurd');
      const mag = await wachtTot(t, () => document.body.dataset.mag === 'ja');
      const na = await opgeslagen(t);
      const zin5 = await tekst(t, '#kop-kantoor');
      controle(b + 'het besluit uit het andere tabblad staat er zonder herladen; mag definitief volgens de kern', mag && Kern.magDefinitief(na.dossier).mag && /alle eisen/.test(zin5), zin5);
      const rustig = await t.evalueer(() => Opslag.dossiers()[0].bijgewerkt); await slaap(1500);
      controle(b + 'twee tabbladen houden elkaar niet bezig met schrijven', rustig === await t.evalueer(() => Opslag.dossiers()[0].bijgewerkt));
      await t.klik('#kop-contract'); await t.klik('#definitief'); await t.klik('#bekijk').catch(() => {});
      const def = await lijf(t);
      controle(b + 'definitief maken geeft het stempel DEFINITIEF', def.stempel === 'DEFINITIEF' && (await opgeslagen(t)).dossier.status === 'definitief' && t.fouten.length === 0, t.fouten.slice(0, 2).join(' | '));
      controle(b + 'het tweede tabblad volgt ook, zonder consolefouten', await wachtTot(t3, () => document.body.dataset.stempel === 'DEFINITIEF' || document.body.dataset.mag === 'ja') && t3.fouten.length === 0, t3.fouten.slice(0, 2).join(' | '));
      await t3.sluit();
    }
    await t.sluit();
  }

  if (!KORT) {
    // Alleen met het toetsenbord: invoer, meetlat, eisen, contract, Word. Focus moet steeds zichtbaar zijn.
    const t = await Tab.nieuw(cdp, 1280, 800);
    await t.gaSchoon(HTTP);
    let zichtbaar = await focusZichtbaar(t);
    await t.typ(TAAK.zoek); await t.toets('ArrowDown'); await t.toets('ArrowUp'); await t.toets('Enter');
    await t.typ(TAAK.organisatie); await t.toets('Enter');
    let bereikt = await tabNaar(t, '#g-identificatienummer-weet-ik-niet'); zichtbaar = zichtbaar && await focusZichtbaar(t);
    await t.toets('ArrowLeft'); await t.toets('ArrowLeft');                      // weet ik niet → nee → ja
    bereikt = bereikt && await tabNaar(t, '#rest-niet'); zichtbaar = zichtbaar && await focusZichtbaar(t);
    await t.toets('Enter');
    const naMeetlat = await t.evalueer(() => ({ niveau: document.body.dataset.niveau, focus: document.activeElement.id }));
    bereikt = bereikt && await tabNaar(t, '#kop-eisen'); await t.toets('Enter');
    bereikt = bereikt && await tabNaar(t, '#eis-begrippen'); zichtbaar = zichtbaar && await focusZichtbaar(t); await t.toets('Enter');
    const eisOpen = await t.evalueer(() => !!document.querySelector('.eisdetail'));
    bereikt = bereikt && await tabNaar(t, '#kop-contract'); await t.toets('Space');
    bereikt = bereikt && await tabNaar(t, '#bekijk'); zichtbaar = zichtbaar && await focusZichtbaar(t); await t.toets('Enter');
    const papier = await t.evalueer(() => !!document.getElementById('papier'));
    for (let i = 0; i < 400 && !(await t.evalueer(() => document.activeElement.id === 'word')); i++) await t.toets('Tab', { shift: true });
    zichtbaar = zichtbaar && await focusZichtbaar(t);
    const bestand = await volgendeDownload(cdp, () => t.toets('Enter'));
    controle('[toetsenbord] de hele route tot en met Word lukt zonder muis', bereikt && naMeetlat.focus === 'kop-gegevens' && eisOpen && papier && /\.docx$/.test(bestand.naam), `niveau ${naMeetlat.niveau}, focus na de meetlat op ${naMeetlat.focus}`);
    controle('[toetsenbord] de focus is steeds zichtbaar, geen consolefouten', zichtbaar && t.fouten.length === 0, t.fouten.slice(0, 3).join(' | '));

    // Afdrukken: alleen het contract, op meer dan één blad, ook met zin 6 dicht.
    await t.evalueer(() => { document.getElementById('kop-contract').click(); window.__af = 0; window.addEventListener('beforeprint', () => { window.__af++; }); });
    const pdf = await t.stuur('Page.printToPDF', { printBackground: true, preferCSSPageSize: true });
    const bladen = (Buffer.from(pdf.data, 'base64').toString('latin1').match(/\/Type\s*\/Page(?![s])/g) || []).length;
    await t.stuur('Emulation.setEmulatedMedia', { media: 'print' });
    await t.evalueer(() => window.dispatchEvent(new Event('beforeprint'))); await t.rust();
    const opPapier = await t.evalueer(() => ({ vel: document.getElementById('vel').getClientRects().length, balk: document.querySelector('.balk').getClientRects().length, tekst: document.getElementById('afdruk').innerText, breed: document.getElementById('afdruk').scrollWidth <= window.innerWidth + 1 }));
    if (process.env.AFDRUKFOTO) await t.foto(process.env.AFDRUKFOTO, { volledig: true, maxHoogte: 2400 });
    controle('[afdrukken] alleen het contract met ondertekenblok, meer dan één blad', bladen > 1 && opPapier.vel === 0 && opPapier.balk === 0 && /Ondertekening/.test(opPapier.tekst) && opPapier.breed, `${bladen} bladen`);
    await t.sluit();

    // Het voorbeeld-Kantoor, voorbeelden, een verlaging met reden en meer soorten in één tender.
    const v = await Tab.nieuw(cdp, 1280, 800);
    await v.minderBeweging(); await v.gaSchoon(BESTAND);
    await v.typ('zaak'); await v.toets('ArrowUp'); await v.toets('Enter');       // pijl omhoog vanaf de eerste: "Ik weet het niet"
    const weetNiet = { zin: await tekst(v, '#kop-wat'), ...(await lijf(v)) };
    controle('[vervolg] "weet ik niet" kan; het niveau is dan voorlopig', /u weet nog niet wat/.test(weetNiet.zin) && weetNiet.voorlopig === 'ja', `niveau ${weetNiet.niveau}`);
    const nieuw = async (id) => { await v.klik('#nieuw'); await v.klik('#wis-ja'); await v.klik('#voorbeelden summary'); await v.klik(`[data-voorbeeld="${id}"]`); };
    await nieuw('amsterdam-hent');
    const hent = NASLAG.voorbeelden.find((x) => x.id === 'amsterdam-hent').invoer;
    const zin1 = (await tekst(v, '#kop-wat')).toLowerCase();
    controle('[vervolg] meer soorten in één tender staan alle in zin 1', [hent.tendersoort, ...hent.extraTendersoorten].every((id) => zin1.includes(NASLAG.tendersoorten.find((t) => t.id === id).kort.slice(1).toLowerCase())), zin1);
    await nieuw('zaaksysteem');
    const vb = Kern.beginDossier(NASLAG.voorbeelden.find((x) => x.id === 'zaaksysteem').invoer, AMBTENAAR);
    controle('[vervolg] een voorbeeld geeft het niveau en de telling van de kern', (await lijf(v)).niveau === String(vb.niveau.geldend) && (await tekst(v, '#kop-eisen .tekst')) === Kern.maakDocument(vb).tellingen.zin);
    await v.klik('#kop-kantoor'); await v.klik('#voorbeeld-kantoor');
    const metVoorbeeld = { zin: await tekst(v, '#kop-kantoor'), paneel: await tekst(v, '#diep-kantoor'), knop: await v.evalueer(() => !!document.getElementById('voorbeeld-kantoor')), ...(await lijf(v)) };
    controle('[vervolg] voorbeeld-Kantoor: gemerkt als voorbeeld, daarna mag het definitief, knop weg', /voorbeeld/i.test(metVoorbeeld.zin) && /geen echt oordeel/.test(metVoorbeeld.paneel) && metVoorbeeld.mag === 'ja' && !metVoorbeeld.knop, metVoorbeeld.zin);
    await v.klik('#kop-eisen'); await v.klik('#eis-helpdesk'); await v.klik('[data-actie=weghalen]'); await v.klik('#reden-weg-tender'); await v.klik('#reden-weg-reden'); await v.typ(TAAK.weg.reden); await v.klik('#reden-weg-naam'); await v.typ(TAAK.naam); await v.klik('#reden-weg-klaar');
    await v.klik('#kop-kantoor'); await v.klik('#stuur');
    controle('[vervolg] een weggehaalde eis gaat ter kennisname mee en wacht niet op een besluit',
      (await tekst(v, '#zaken [data-s=kennisname]')) === 'Ter kennisname gestuurd; de eis is al weg.' && (await lijf(v)).mag === 'ja');
    // Verlagen: eerst BSN erbij op de BAG-module, dan weer weg.
    await nieuw('bag');
    await v.klik('#kop-gegevens'); await v.klik('#g-identificatienummer-ja');
    const hoog = (await opgeslagen(v)).dossier;
    await v.klik('#g-identificatienummer-nee');
    const gevraagd = { vraag: await tekst(v, '#reden-invoer h4'), niveau: (await lijf(v)).niveau };
    const lager = Kern.wijzigInvoer(hoog, { gegevens: { identificatienummer: 'nee' } }, AMBTENAAR, 'proefberekening');
    controle('[vervolg] een verlaging vraagt eerst een reden, met het verschil van de kern', gevraagd.vraag.startsWith(Kern.verschil(hoog, lager).zin) && gevraagd.niveau === String(hoog.niveau.geldend), gevraagd.vraag);
    await v.klik('#reden-invoer-reden'); await v.typ('Het BSN blijft in de koppeling, niet in dit systeem.');
    const naamWeer = await v.evalueer(() => (document.getElementById('reden-invoer-naam') || {}).value);
    controle('[vervolg] na "Nieuw dossier" is de naam weer leeg', naamWeer === '');
    await v.klik('#reden-invoer-naam'); await v.typ(TAAK.naam);
    await v.klik('#reden-invoer-klaar');
    controle('[vervolg] met de reden daalt het niveau', (await lijf(v)).niveau === String(lager.niveau.geldend), `${hoog.niveau.geldend} → ${lager.niveau.geldend}`);
    const kenmerken = await v.evalueer(() => Opslag.dossiers().map((d) => d.id));
    controle('[vervolg] snel na elkaar begonnen dossiers overschrijven elkaar niet', kenmerken.length === 4 && new Set(kenmerken).size === 4, kenmerken.join(', '));
    // Een dossier dat een ander scherm begon, gaat hier verder.
    await v.evalueer((invoer, door) => Opslag.schrijfDossier(Kern.beginDossier(invoer, door, { id: 'van-elders' })), NASLAG.voorbeelden.find((x) => x.id === 'ggd-hn').invoer, AMBTENAAR);
    await v.ga(BESTAND);
    controle('[vervolg] verder met het huidige dossier van de gedeelde opslag', /GGD Hollands Noorden/.test(await tekst(v, '#kop-wat')) && v.fouten.length === 0, v.fouten.slice(0, 2).join(' | '));
    await v.sluit();

    // Zijpaden: elke knop die er staat moet ook werken.
    const z = await Tab.nieuw(cdp, 1280, 800);
    await z.minderBeweging(); await z.gaSchoon(BESTAND);
    const vrij = 'zaaksysteem met bsn en jeugdzorg';
    await z.typ(vrij); await z.toets('Enter'); await z.typ('Gemeente Voorbeeld'); await z.toets('Enter');
    const herkend = await tekst(z, '.herkend');
    await z.klik('#neem-over'); await z.klik('#rest-niet');
    const inv = (await opgeslagen(z)).dossier.invoer, voorstel = Kern.stelVoor(vrij);
    controle('[zijpaden] gegevens uit een vrije omschrijving worden pas na "Neem over" gezet', Object.entries(voorstel.antwoorden).every(([id, a]) => inv.gegevens[id] === a) && /Herkend in uw omschrijving/.test(herkend) && inv.omschrijving === vrij, herkend);
    await z.klik('#kop-niveau'); await z.klik('#ander-niveau summary'); await z.klik('#ander-niveau .knoppen button:last-child');
    await z.klik('#reden-niveau-tender'); await z.klik('#reden-niveau-reden'); await z.typ('De raad wil het hoogste niveau.'); await z.klik('#reden-niveau-naam'); await z.typ(TAAK.naam); await z.klik('#reden-niveau-klaar');
    const hoger = { ...(await lijf(z)), zin: await tekst(z, '#kop-niveau') };
    controle('[zijpaden] een hoger niveau vragen geldt meteen en staat in de zin', hoger.niveau === '4' && /De raad wil het hoogste niveau/.test(hoger.zin), hoger.zin.slice(0, 80));
    await z.klik('#ander-niveau .knop'); await z.klik('#intrek-tender'); await z.klik('#intrek-reden'); await z.typ('Toch het niveau van de regels.'); await z.klik('#intrek-klaar');
    controle('[zijpaden] de niveauwijziging intrekken brengt het niveau van de regels terug', (await lijf(z)).niveau === '3');
    await z.klik('#kop-eisen'); await z.klik('#eis-helpdesk'); await z.klik('[data-actie=weghalen]'); await z.klik('#reden-weg-tender'); await z.klik('#reden-weg-reden'); await z.typ('Wij hebben een eigen servicedesk.'); await z.klik('#reden-weg-klaar');
    const naWeg = await lijf(z);
    await z.klik('#tab-niet');
    const eerste = await z.evalueer(() => { const r = document.querySelector('#eisenlijst .eisrij'); return { id: r.dataset.eis, label: r.querySelector('.label') ? r.querySelector('.label').textContent : '' }; });
    await z.klik('#eis-helpdesk'); await z.klik('#eisenlijst .eisdetail .knoppen button'); await z.klik('#intrek-tender'); await z.klik('#intrek-reden'); await z.typ('Bij nader inzien toch nodig.'); await z.klik('#intrek-klaar');
    const naTerug = await lijf(z);
    controle('[zijpaden] een weggehaalde eis staat bovenaan bij "gelden niet" en kan terug', Number(naWeg.gekozen) === Number(naTerug.gekozen) - 1 && eerste.id === 'helpdesk' && eerste.label === 'door u weggehaald');
    await z.klik('#tab-niet'); await z.klik('#eis-locatie-4'); await z.klik('#eisenlijst .eisdetail .knoppen button');
    const vooraf = await z.evalueer(() => ({ titel: document.getElementById('nieuw-titel').value, tekst: document.getElementById('nieuw-tekst').value.length }));
    await z.klik('#reden-nieuw-fout-systeem'); await z.klik('#reden-nieuw-reden'); await z.typ('Onze back-ups moeten ook in de EU staan.'); await z.klik('#reden-nieuw-klaar');
    const naOpnemen = await lijf(z);
    controle('[zijpaden] een afgevallen eis toch opnemen vult het formulier vooraf en voegt de eis toe', vooraf.titel.length > 0 && vooraf.tekst > 0 && Number(naOpnemen.gekozen) === Number(naTerug.gekozen) + 1);
    await z.klik('#kop-contract'); await z.klik('#andere-vormen summary');
    const namen = [];
    for (const vorm of ['html', 'markdown', 'csv', 'json']) namen.push((await volgendeDownload(cdp, () => z.klik(`[data-vorm=${vorm}]`))).naam);
    controle('[zijpaden] de andere bestandsvormen downloaden ook', namen.length === 4, namen.join(', '));
    await z.klik('#kop-kantoor'); await z.toets('Escape');
    const dicht = await z.evalueer(() => ({ open: document.querySelector('.kop[aria-expanded=true]') ? 'ja' : 'nee', focus: document.activeElement.id }));
    controle('[zijpaden] Escape sluit het open paneel en zet de focus op de zin', dicht.open === 'nee' && dicht.focus === 'kop-kantoor');
    const voorHerladen = await z.evalueer(() => document.getElementById('vel').innerText);
    await z.ga(BESTAND);
    controle('[zijpaden] na herladen staat hetzelfde dossier er weer', voorHerladen === await z.evalueer(() => document.getElementById('vel').innerText));
    controle('[zijpaden] geen consolefouten', z.fouten.length === 0, z.fouten.slice(0, 3).join(' | '));
    await z.sluit();

    // Een browser die niets mag bewaren: één zin, en het werk gaat door.
    const g = await Tab.nieuw(cdp, 1280, 800);
    await g.stuur('Page.addScriptToEvaluateOnNewDocument', { source: 'Storage.prototype.getItem = Storage.prototype.setItem = Storage.prototype.removeItem = function () { throw new Error("geen opslag"); };' });
    await g.ga(BESTAND);
    await g.typ(TAAK.zoek); await g.toets('Enter');
    controle('[zonder opslag] zegt dat het werk alleen in dit tabblad blijft en werkt door', /alleen in dit tabblad/.test(await tekst(g, '#voet')) && /zaaksysteem/.test(await tekst(g, '#kop-wat')) && g.fouten.length === 0, g.fouten.slice(0, 2).join(' | '));
    await g.sluit();
  }
} finally { await server.stop(); await stop(); await fs.rm(downloadMap, { recursive: true, force: true }); }

// ------------------------------------------------------------------ de maat
const m = maten.file1280;
const maat = {
  gemetenOp: 'standaardtaak (zaaksysteem voor een gemeente) tot en met de download van Word, 1280×800, door doorloop.mjs',
  schermen: 1,
  toestanden: m.heleTaak.toestanden,
  totHetNiveau: m.totNiveau,
  woordenOpHetSchermBijHetNiveau: m.eindbeeldNiveau,
  totHetContract: { klikken: m.heleTaak.klikken, toetsen: m.heleTaak.toetsen, woorden: m.heleTaak.woorden, woordenZonderEisenlijsten: m.heleTaak.woordenZonderEisenlijsten },
  toelichting: 'Echte muisklikken en toetsaanslagen (ook het typen van namen en redenen). De taak bevat het bekijken van de bron van het niveau, een eis weghalen en een toevoegen, twee bewuste pogingen zonder reden, versturen naar het Kantoor en de download.',
};
if (!KORT) await fs.writeFile(path.join(HIER, 'maat.json'), JSON.stringify(maat, null, 2) + '\n');
console.log('\nMaat (1280×800):');
console.log(`  tot het niveau met reden: ${m.totNiveau.klikken} klikken, ${m.totNiveau.toetsen} toetsaanslagen; het beeld telt dan ${m.eindbeeldNiveau} woorden`);
console.log(`  tot het Word-sjabloon:    ${m.heleTaak.klikken} klikken, ${m.heleTaak.toetsen} toetsaanslagen, ${m.heleTaak.toestanden} toestanden`);
const mis = uitslag.filter((u) => !u.goed);
console.log(`\n${uitslag.length - mis.length} van ${uitslag.length} controles geslaagd.`);
process.exit(mis.length ? 1 : 0);
