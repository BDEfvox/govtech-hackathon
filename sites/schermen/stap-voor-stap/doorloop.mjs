#!/usr/bin/env node
// Doorloopt de standaardtaak (zaaksysteem voor een gemeente) in headless Chrome en vergelijkt de uitkomst met de kern.
// Geen afhankelijkheden (Node 22+). Gebruik: node sites/schermen/stap-voor-stap/doorloop.mjs [--fotos]
// Met --fotos schrijft hij schermfotos/; zonder die vlag niets in de repository.
// Rondes: server en los bestand (file://), 1280x800 en 390x844, plus alleen toetsenbord. Elke ronde begint met een lege opslag.
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { startChrome, startServer, Tab, slaap, nieuweContext } from '../gedeeld/chrome.mjs';
import * as Kern from '../../../kern/index.js';

const HIER = path.dirname(fileURLToPath(import.meta.url));
const WORTEL = path.resolve(HIER, '..', '..', '..');
const FOTOS = path.join(HIER, 'schermfotos');
const SCHRIJF = process.argv.includes('--fotos');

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

// ------------------------------------------------------------------ controles
let fouten = 0;
function controleer(goed, wat) { if (!goed) fouten++; console.log((goed ? 'PASS ' : 'FAIL ') + wat); }

// ------------------------------------------------------------------ het tabblad
class Blad extends Tab {
  // Zonder `context` een eigen browsercontext, dus een lege opslag.
  static async open(cdp, breedte, hoogte, toetsenbord, context) {
    const t = await Blad.nieuw(cdp, breedte, hoogte, { context: context || await nieuweContext(cdp) });
    Object.assign(t, { toetsenbord, tellen: true, schermen: new Map(), smal: [] });
    await t.stuur('Emulation.setFocusEmulationEnabled', { enabled: true });
    return t;
  }
  async ga(url) { await this.stuur('Page.navigate', { url }); await this.tot("document.body && document.body.hasAttribute('data-scherm')"); }
  async tot(uitdrukking, wat = uitdrukking) {
    if (await this.wachtTot(`!!(${uitdrukking})`, { pogingen: 150, pauze: 40, slikFouten: true })) return;
    throw new Error('wachten mislukt: ' + wat + ' (scherm ' + await this.evalueer('document.body.getAttribute("data-scherm")') + ')');
  }
  // Staat op het verwachte scherm: noteer woorden en controleer op horizontaal schuiven.
  async op(scherm) {
    await this.tot(`document.body.getAttribute('data-scherm') === ${JSON.stringify(scherm)}`);
    const m = await this.evalueer(`(() => {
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
      const p = await this.evalueer(`(() => { const e = ${el}; e.scrollIntoView({ block: 'center' }); const r = e.getClientRects()[0]; return { x: r.x + Math.min(r.width / 2, 12), y: r.y + r.height / 2 }; })()`);
      await this.muisklik(p);
      if (this.tellen) this.klikken++;
      await slaap(30);
      return;
    }
    const soort = await this.evalueer(`(() => { const e = ${el}; return e.tagName === 'INPUT' ? e.type : e.tagName; })()`);
    const bij = soort === 'radio' ? `document.activeElement.name === ${el}.name` : `document.activeElement === ${el}`;
    await this.tabNaar(bij, selector + ' ' + (tekst || ''));
    if (soort === 'radio') {
      for (let i = 0; i < 20 && !await this.evalueer(`document.activeElement === ${el}`); i++) await this.toets('ArrowDown', 'ArrowDown', 40);
      if (!await this.evalueer(`${el}.checked`)) await this.toets(' ', 'Space', 32, ' ');
    } else if (soort === 'checkbox') await this.toets(' ', 'Space', 32, ' ');
    else await this.toets('Enter', 'Enter', 13, '\r');
    await slaap(30);
  }
  async tabNaar(voorwaarde, wat) {
    if (!await this.tabTot(`!!(document.activeElement && ${voorwaarde})`, () => this.toets('Tab', 'Tab', 9))) throw new Error('met Tab niet bereikbaar: ' + wat);
    const zichtbaar = await this.evalueer(`(() => { const s = getComputedStyle(document.activeElement); return s.outlineStyle !== 'none'; })()`);
    if (!zichtbaar) throw new Error('geen zichtbare focus op ' + wat);
  }
  async typ(selector, tekst) {
    if (this.toetsenbord) await this.tabNaar(`document.activeElement.matches(${JSON.stringify(selector)})`, selector);
    else await this.klik(selector);
    await this.evalueer(`document.querySelector(${JSON.stringify(selector)}).select()`);
    await this.stuur('Input.insertText', { text: tekst });
    if (this.tellen) this.toetsen += tekst.length;
  }
  async verder(tekst) { await this.klik('#scherm button[type=submit]', tekst); }
  async foto(naam, anker = '.proefbanner') {
    if (!this.fotos) return;
    await this.evalueer(`document.fonts.ready.then(() => { document.querySelector(${JSON.stringify(anker)}).scrollIntoView(); document.activeElement && document.activeElement.blur(); })`);
    await this.stuur('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 1, y: 1 });
    await slaap(80);
    const bytes = await super.foto(SCHRIJF ? path.join(FOTOS, naam + '.png') : null);
    controleer(bytes < 400 * 1024, `schermfoto ${naam}.png is ${Math.round(bytes / 1024)} KB`);
  }
}

// ------------------------------------------------------------------ hulp voor de rondes
const N = Kern.naslag();
const HUIDIG = 'Opslag.leesDossier(Opslag.huidig())';
const dossierUit = async (t) => Kern.laad(await t.evalueer(`Kern.bewaar(${HUIDIG})`));
const kantoorUit = (t) => t.evalueer('Opslag.leesKantoor()');
const tekst = (t, selector) => t.evalueer(`document.querySelector(${JSON.stringify(selector)}).textContent.trim()`);
const zichtbaar = (t, selector) => t.evalueer(`!!document.querySelector(${JSON.stringify(selector)}) && document.querySelector(${JSON.stringify(selector)}).getClientRects().length > 0`);

// Punt 1: bij een vraag die nog niet is beantwoord is niets aangevinkt, en de pagina zegt wat dat betekent.
async function onbeantwoord(t, welke) {
  const r = await t.evalueer("({ aan: document.querySelectorAll('#scherm input:checked').length, zin: (document.getElementById('onbeantwoord') || {}).textContent || '' })");
  controleer(r.aan === 0 && r.zin.includes('strengste'), `punt 1, ${welke}: niets aangevinkt en de pagina zegt dat er met het strengste wordt gerekend`);
}
async function begrippen(t, ids) {
  const goed = await t.evalueer(`${JSON.stringify(ids)}.every((id) => { const e = document.querySelector('[data-begrip="' + id + '"] dd'); const b = Kern.naslag().begrippen.find((x) => x.id === id); return e && e.textContent.startsWith(b.uitleg) && !e.closest('details').open; })`);
  controleer(goed, `punt 3: uitleg van ${ids.join(', ')} komt van de kern en staat één klik diep`);
}

// ------------------------------------------------------------------ de ronde: de standaardtaak
async function ronde(cdp, { naam, url, breedte, hoogte, toetsenbord = false, fotos = false, extra = false, kantoorvraag = false }) {
  console.log(`\n== ${naam}`);
  const t = await Blad.open(cdp, breedte, hoogte, toetsenbord);
  t.fotos = fotos;
  const breedFoto = breedte > 500;
  await t.ga(url);
  await t.op('start');
  controleer(await t.evalueer("Opslag.dossiers().length === 0 && !document.getElementById('dossiers')"), 'begint met een lege opslag');
  await t.verder('Beginnen');

  await t.op('vraag/over');
  if (extra) {
    t.tellen = false;
    await t.verder('Verder');
    await t.tot("document.querySelector('.foutsamenvatting') && document.activeElement === document.querySelector('.foutsamenvatting')");
    controleer(await t.evalueer("document.title.startsWith('Fout: ') && document.querySelectorAll('.veld--fout').length === 3"), 'lege vraag: samenvatting met focus, fout bij de drie verplichte velden');
    await t.klik('.foutsamenvatting a', 'Vul uw naam');
    controleer(await t.evalueer("document.activeElement.id === 'wie'"), 'link in de samenvatting zet de focus in het veld');
    t.tellen = true;
  }
  await t.typ('#wie', TAAK.wie);
  await t.typ('#organisatie', TAAK.organisatie);
  await t.typ('#naam', TAAK.naam);
  await t.typ('#omschrijving', TAAK.omschrijving);
  await t.verder('Verder');

  await t.op('vraag/soort');
  await onbeantwoord(t, 'soort inkoop');
  controleer(await t.evalueer("document.getElementById('soortkeuze-hint').textContent.includes('mede uw niveau')"), 'punt 3: onder de vraag staat wat het antwoord doet');
  await begrippen(t, ['k', 'd']);
  await t.klik(`input[name=soort][value="${TAAK.soort}"]`);
  await t.verder('Verder');

  await t.op('vraag/gegevens');
  controleer(await t.evalueer("!document.querySelector('#scherm input:checked') && !document.getElementById('onbeantwoord')") &&
    await tekst(t, '#gegevenskeuze-hint') === 'Zolang u niets aankruist, rekenen we met het strengste. Zodra u iets aankruist, telt wat u leeg laat als nee.',
    'één toelichting bij de gegevenskeuze beschrijft beide situaties');
  controleer(await t.evalueer("document.querySelectorAll('.gegeven[data-soort]').length") === N.gegevenssoorten.length, `punt 4: alle ${N.gegevenssoorten.length} soorten gegevens op één pagina`);
  await begrippen(t, ['d', 'bsn']);
  if (extra) {
    t.tellen = false;
    await t.verder('Verder');
    await t.tot("document.querySelector('.foutsamenvatting')");
    controleer((await dossierUit(t)).invoer.gegevens.openbaar === undefined, 'niets aanvinken wordt niet stil als "nee" opgeslagen');
    t.tellen = true;
  }
  if (!breedFoto) await t.foto('1-gegevens-smal', '.navbalk');
  for (const [id, a] of Object.entries(TAAK.gegevens)) {
    if (a !== 'nee') await t.klik(`#${a === 'ja' ? 'g' : 'w'}-${id}`);
  }
  await t.verder('Verder');

  await t.op('vraag/opdracht');
  await onbeantwoord(t, 'opdracht');
  await t.klik('#model-saas');
  await t.typ('#applicaties', '1');
  await t.verder('Verder');
  await t.op('vraag/toegang');
  await onbeantwoord(t, 'toegang');
  await t.klik('#toegang-ja');
  await t.verder('Verder');
  await t.op('controleer');
  await t.verder('Bekijk het niveau');

  await t.op('niveau');
  let d = await dossierUit(t);
  const n = await t.evalueer("({ niveau: Number(document.querySelector('[data-niveau]').dataset.niveau), voorlopig: document.querySelector('[data-niveau]').hasAttribute('data-voorlopig'), uitleg: [...document.querySelectorAll('#uitleg li')].map((e) => e.textContent), door: [...document.querySelectorAll('#bepaalddoor [data-veld]')].map((e) => e.dataset.veld), telling: document.getElementById('telling').textContent })");
  controleer(n.niveau === d.niveau.geldend && n.voorlopig === d.niveau.voorlopig && JSON.stringify(n.uitleg) === JSON.stringify(d.niveau.uitleg)
    && JSON.stringify(n.door) === JSON.stringify(d.niveau.bepaaldDoor.map((b) => b.veld)) && n.telling === Kern.maakDocument(d).tellingen.zin,
  `niveau, uitleg, bepalende antwoorden en telling gelijk aan de kern: SEAL-${n.niveau}, "${n.telling}"`);
  if (breedFoto) await t.foto('2-niveau', '.navbalk');
  await t.verder('Bekijk de eisen');

  await t.op('eisen');
  const o = await t.evalueer("({ ids: [...document.querySelectorAll('.onderwerp li[data-eis]')].map((e) => e.dataset.eis), open: document.querySelectorAll('.onderwerp[open]').length, telling: document.getElementById('telling').textContent })");
  const inDoc = Kern.maakDocument(d).delen.find((x) => x.soort === 'eisen').blokken.filter((b) => b.soort === 'eis').map((b) => b.eis.id);
  controleer(JSON.stringify(o.ids) === JSON.stringify(inDoc) && o.open === 0 && o.telling === Kern.maakDocument(d).tellingen.zin, 'punt 2: alle eisen van het document op één pagina, per onderwerp ingeklapt, met de telling van de kern');
  await t.klik('details[data-hoofdstuk$="Dienstverlening"] > summary');
  if (extra) {
    t.tellen = false;
    await t.foto('3-alle-eisen', '#telling');
    const zonderBron = d.eisen.find((e) => e.status === 'gekozen' && !e.bronOpenbaar);
    controleer(await t.evalueer(`document.querySelector('li[data-eis="${zonderBron.id}"]').textContent.includes(${JSON.stringify(zonderBron.bron)})`), 'eis zonder openbare bron: de zin van de kern staat erbij');
    await t.typ('#zoek', 'back-up');
    controleer(await t.evalueer("document.querySelectorAll('.onderwerp[open] li[data-eis]:not([hidden])').length > 0 && !!document.querySelector('li[data-eis][hidden]')"), 'punt 2: zoeken toont treffers en verbergt de rest');
    await t.typ('#zoek', 'qqqqq');
    controleer(await zichtbaar(t, '#niets'), 'zoeken zonder treffer zegt dat');
    await t.evalueer("(() => { const z = document.getElementById('zoek'); z.value = ''; z.dispatchEvent(new Event('input')); })()");
    await t.klik('#alles');
    controleer(await t.evalueer("[...document.querySelectorAll('.onderwerp')].every((e) => e.open)"), 'punt 2: alles in één keer openklappen');
    await t.klik('#alles');
    await t.klik('details[data-hoofdstuk$="Dienstverlening"] > summary');
    t.tellen = true;
  }
  await t.klik(`a[href="#/eis/${TAAK.weg.id}"]`);
  await t.op('eis/' + TAAK.weg.id);
  await t.klik('#scherm a.knop', 'Haal deze eis weg');
  await t.op('weghalen/' + TAAK.weg.id);
  if (extra) {
    t.tellen = false;
    await t.typ('#reden', 'te kort');
    await t.verder('Haal de eis weg');
    await t.tot("document.querySelector('.foutsamenvatting')");
    controleer(await t.evalueer("document.querySelector('.foutsamenvatting').innerText.includes('Kies waar dit speelt') && document.getElementById('reden').value === 'te kort'"), 'fout bij weghalen: ingevulde tekst blijft staan');
    await t.klik(`input[name=redenSoort][value=${TAAK.weg.redenSoort}]`);
    await t.verder('Haal de eis weg');
    await t.tot("document.querySelector('.foutsamenvatting').innerText.includes('tien tekens')");
    controleer(true, 'te korte reden: de melding van de kern staat bij het veld');
    t.tellen = true;
  }
  await t.klik(`input[name=redenSoort][value=${TAAK.weg.redenSoort}]`);
  await t.typ('#reden', TAAK.weg.reden);
  await t.verder('Haal de eis weg');
  await t.op('eisen');
  controleer(await t.evalueer("document.querySelector('.melding--gelukt').textContent.includes('1 eis eraf')"), 'na weghalen: het verschil van de kern als zin');
  await t.klik('a[href="#/toevoegen"]');
  await t.op('toevoegen');
  await t.typ('#eistitel', TAAK.nieuw.titel);
  await t.typ('#eistekstveld', TAAK.nieuw.tekst);
  await t.klik(`input[name=redenSoort][value=${TAAK.nieuw.redenSoort}]`);
  await t.typ('#reden', TAAK.nieuw.reden);
  await t.verder('Voeg de eis toe');
  await t.op('eisen');
  await t.verder('Verder naar het Kantoor');

  await t.op('kantoor');
  controleer(await t.evalueer("document.getElementById('titel').textContent.includes('nog niet beoordeeld') && !document.querySelector('#scherm .melding--fout') && !!document.getElementById('voorbeeldkantoor') && document.getElementById('werkbank').getAttribute('href') === '../werkbank/index.html'"),
    'punt 5: rustige wachtstand, link naar de werkbank, voorbeeld-Kantoor zolang het Kantoor leeg is');
  controleer(await tekst(t, '.voorbeeld .label') === 'demo' && await zichtbaar(t, '.voorbeeld .linkknop#voorbeeldkantoor') &&
    await tekst(t, '.voorbeeld p:last-child') === 'Een voorbeeldjurist keurt dan de bibliotheek goed. Geen echt besluit.', 'de rustige demo-actie heeft een label en uitleg');
  await t.verder('Zet in de wachtrij');
  await t.tot("document.getElementById('zaken')");
  const zakenOpScherm = await t.evalueer("[...document.querySelectorAll('#zaken [data-zaak]')].map((e) => e.dataset.zaak + ' ' + e.querySelector('.label').textContent)");
  controleer(!(await t.evalueer("!!document.getElementById('voorbeeldkantoor') || !!document.getElementById('insturen')")), 'na insturen: geen voorbeeldknop en niets meer om in te sturen');
  await t.klik('#scherm a.knop', 'Bekijk het contractsjabloon');
  await t.op('sjabloon');
  const klikkenTotSjabloon = t.klikken, toetsenTotSjabloon = t.toetsen, schermen = t.schermen.size, woorden = [...t.schermen.values()].reduce((a, b) => a + b, 0);
  if (breedFoto) await t.foto('5-sjabloon', '.navbalk');

  // Het eindresultaat naast de kern.
  const v = verwacht();
  d = await dossierUit(t);
  const kern = (x) => JSON.stringify({ niveau: [x.niveau.K, x.niveau.D, x.niveau.eis, x.niveau.geldend, x.niveau.streef], eisen: x.eisen.map((e) => e.id + ':' + e.status + ':' + e.rechtmatigheid.status), poort: [x.poort.mag, x.poort.redenen.map((r) => r.code + r.blokkeert)], tellingen: Kern.maakDocument(x).tellingen });
  controleer(kern(d) === kern(v.dossier), `dossier in de gedeelde opslag gelijk aan de kern: SEAL-${d.niveau.geldend}, ${v.doc.tellingen.zin}`);
  const verwachteZaken = v.kantoor.zaken.map((z) => z.soort + ' ' + (z.soort === 'ter-kennisname' ? 'Ter kennisname' : 'Wacht op een besluit'));
  controleer(JSON.stringify(zakenOpScherm) === JSON.stringify(verwachteZaken), 'zaken op het scherm gelijk aan de kern: ' + zakenOpScherm.join(', '));
  const s = await t.evalueer("({ titel: document.getElementById('doctitel').textContent, telling: document.getElementById('telling').textContent, redenen: [...document.querySelectorAll('#blokkades .reden')].map((e) => e.textContent), stempel: document.querySelector('.stempel').textContent })");
  const blok = v.dossier.poort.redenen.filter((r) => r.blokkeert).map((r) => r.tekst);
  controleer(s.titel === v.doc.titel && s.telling === v.doc.tellingen.zin && s.stempel === v.doc.stempel, `eindpagina toont titel, stempel en telling van de kern: ${s.titel}, ${s.stempel}`);
  controleer(blok.length > 0 && JSON.stringify(s.redenen) === JSON.stringify(blok), `punt 6: de ${blok.length} zinnen van de poort staan er letterlijk`);
  controleer(await zichtbaar(t, 'button[data-vorm=docx]') && await t.evalueer("!document.querySelector('button[data-vorm=docx]').closest('details')"), 'punt 6: de Word-download staat open in beeld');

  await t.evalueer("window.__blobs = []; const maak = URL.createObjectURL; URL.createObjectURL = (b) => { window.__blobs.push(b); return maak(b); };");
  await t.klik('button[data-vorm=docx]');
  await t.tot('window.__blobs.length === 1');
  const word = await t.evalueer('window.__blobs[0].arrayBuffer().then((b) => ({ type: window.__blobs[0].type, bytes: Array.from(new Uint8Array(b)) }))');
  const verwachtWord = Kern.exporteer(Kern.maakDocument(d), 'docx');
  controleer(word.bytes[0] === 0x50 && word.bytes[1] === 0x4b && word.type === verwachtWord.mime && Buffer.from(word.bytes).equals(Buffer.from(verwachtWord.inhoud)),
    `Word-download (${Math.round(word.bytes.length / 1024)} KB) is byte voor byte de export van de kern`);
  await t.klik('a[href="#/document"]');
  await t.op('document');
  const opDocument = await t.evalueer("document.querySelectorAll('.document article[data-eis]').length");
  controleer(opDocument === v.doc.tellingen.gekozen, `het sjabloon op het scherm bevat ${opDocument} eisen`);
  t.tellen = false;

  await t.evalueer("location.hash = '#/start'");
  await t.op('start');
  controleer(await t.evalueer("document.querySelectorAll('#dossiers li').length === 1 && document.querySelector('#dossiers li').textContent.includes('Zaaksysteem')"), 'punt 6: "Mijn dossiers" op de beginpagina');

  controleer(await tekst(t, '#opslag') === 'Alles blijft in deze browser; er gaat niets naar een server.', 'Mijn dossiers legt de opslag in de browser uit');
  if (kantoorvraag) await kantoorRonde(cdp, t, url);
  if (extra) await randgevallen(t, url);

  controleer(await t.evalueer("document.fonts.ready.then(() => [...document.fonts].some((f) => f.family.includes('Source Sans') && f.status === 'loaded')) "), 'punt 7: lettertype Source Sans 3 geladen');
  controleer(await t.evalueer("getComputedStyle(document.querySelector('.navbalk')).backgroundColor === 'rgb(21, 66, 115)' && !!document.querySelector('.kruimels [aria-current]')"), 'punt 7: Rijksblauwe balk en kruimelpad');
  controleer(schermen < 27, `punt 4: ${schermen} schermen tot het sjabloon (was 27)`);
  controleer(t.smal.length === 0, 'nergens horizontaal schuiven' + (t.smal.length ? ': ' + t.smal.join(', ') : ''));
  controleer(t.fouten.length === 0, 'geen consolefouten' + (t.fouten.length ? ': ' + t.fouten.join(' | ') : ''));
  console.log(`MAAT ${naam}: ${schermen} schermen, ${klikkenTotSjabloon} klikken, ${toetsenTotSjabloon} toetsaanslagen tot het sjabloon, ${woorden} woorden in beeld`);
  await t.sluit();
}

// Punt 5: de jurist werkt in een ander tabblad (hier nagebootst met de kern en de gedeelde opslag).
async function kantoorRonde(cdp, t, url) {
  const jurist = await Blad.open(cdp, 1280, 800, false, t.context);
  await jurist.ga(url);
  const besluit = (zaak, uitkomst, reden) => jurist.evalueer(`Opslag.schrijfKantoor(Kern.besluitKantoor(Opslag.leesKantoor(), ${JSON.stringify(zaak)}, { uitkomst: ${JSON.stringify(uitkomst)}, reden: ${JSON.stringify(reden)}, bereik: 'alleen-deze-tender', door: { wie: 'mr. Test', rol: 'kantoor', wanneer: new Date().toISOString() } }))`);
  const toevoeging = (await kantoorUit(jurist)).zaken.find((z) => z.soort === 'eis-toevoegen').id;
  await t.evalueer("location.hash = '#/kantoor'");
  await t.op('kantoor');
  const vraag = 'In welke taal moet de handleiding precies zijn?';
  await besluit(toevoeging, 'terug-met-vraag', vraag);
  await t.tot("document.querySelector('.vraagblok')", 'de vraag verschijnt zonder herladen');
  controleer(await t.evalueer(`document.querySelector('.vraagblok').textContent.includes(${JSON.stringify(vraag)}) && document.getElementById('titel').textContent.includes('vraag')`), 'punt 5: de vraag van het Kantoor verschijnt vanzelf, met antwoordveld');
  await t.typ(`#antwoord-${toevoeging}`, 'Kort');
  await t.klik('.vraagblok button');
  await t.tot("document.querySelector('.foutsamenvatting')");
  controleer(await t.evalueer("document.querySelector('.foutsamenvatting').textContent.includes('tien tekens')"), 'te kort antwoord: de melding van de kern staat bij het veld');
  const antwoord = 'In gewoon Nederlands, ook de schermteksten.';
  await t.typ(`#antwoord-${toevoeging}`, antwoord);
  // Het andere tabblad bewaart iets terwijl er getypt is: de tekst moet blijven staan.
  await jurist.evalueer("(() => { const k = Opslag.leesKantoor(); k.proefteken = 1; Opslag.schrijfKantoor(k); })()");
  await slaap(250);
  controleer(await t.evalueer(`document.getElementById('antwoord-${toevoeging}').value === ${JSON.stringify(antwoord)}`), 'getypt antwoord blijft staan als een ander tabblad iets bewaart');
  if (t.fotos) await t.foto('4-kantoor-vraag', '.navbalk');
  await t.klik('.vraagblok button');
  await t.tot("!document.querySelector('.vraagblok')");
  const zaak = (await kantoorUit(t)).zaken.find((z) => z.id === toevoeging);
  controleer(zaak.vragen[0].antwoord.tekst === antwoord && !((await dossierUit(t)).kantoorvragen || []).length, 'punt 5: het antwoord staat bij de zaak en de vraag is weg uit het dossier');
  await besluit(toevoeging, 'goedgekeurd', 'Redelijke eis voor deze tender.');
  await t.tot("document.getElementById('zaken').textContent.includes('Besloten: goedgekeurd')");
  controleer((await dossierUit(t)).wijzigingen.some((w) => w.soort === 'toevoegen' && w.status === 'goedgekeurd'), 'besluit uit het andere tabblad komt vanzelf in dossier en scherm');
  const eerste = await t.evalueer("JSON.stringify(Opslag.stand())");
  await slaap(300);
  controleer(eerste === await t.evalueer("JSON.stringify(Opslag.stand())"), 'twee tabbladen blijven niet naar elkaar schrijven');
  t.fouten.push(...jurist.fouten);
  await jurist.sluit();
}

// Wat buiten het rechte pad ligt.
async function randgevallen(t) {
  const ga = async (hash) => { await t.evalueer(`location.hash = '#/${hash}'`); await t.op(hash.split('?')[0]); };
  const aantal = async () => (await dossierUit(t)).eisen.filter((e) => e.status === 'gekozen').length;
  await ga('eisen');
  const voor = await aantal();
  await t.klik('#wijzigingen a[href^="#/intrekken/"]', 'Trek in');
  await t.op('intrekken/w1');
  await t.typ('#reden', 'De servicedesk komt er toch niet.');
  await t.verder('Trek de wijziging in');
  await t.op('eisen');
  controleer(await aantal() === voor + 1 && await tekst(t, '#telling') === Kern.maakDocument(await dossierUit(t)).tellingen.zin, 'ingetrokken: de weggehaalde eis geldt weer, telling bijgewerkt');
  await ga('niet');
  controleer(await t.evalueer("document.querySelectorAll('.onderwerp li .hint').length > 50"), 'eisen die niet gelden staan er met reden');
  await ga('vraag/soort?terug=controleer');
  await t.klik('input[name=soort][value=lijst]');
  await t.evalueer("document.getElementById('soortlijst').value = ''");
  await t.verder('Verder');
  await t.tot("document.querySelector('.foutsamenvatting') && document.getElementById('soortlijst').getAttribute('aria-invalid') === 'true'");
  controleer(true, '"Iets anders" zonder keuze geeft een fout bij de lijst');
  await ga('vraag/toegang?terug=controleer');
  await t.klik('#toegang-nee');
  controleer(await zichtbaar(t, '#onderbouwing'), 'bij "Nee" verschijnt de onderbouwing');
  // Eerst omhoog met gegevens waardoor iemand in gevaar kan komen, daarna weer omlaag: dat vraagt een reden.
  await ga('vraag/gegevens?terug=niveau');
  await t.klik('#g-levensgevaar');
  await t.verder('Verder');
  await t.op('niveau');
  controleer(await t.evalueer("document.querySelector('[data-niveau]').dataset.niveau === '4' && document.querySelector('.melding--gelukt').textContent.includes('naar 4')"), 'hoger niveau: het scherm zegt wat er veranderde');
  await ga('vraag/gegevens?terug=niveau');
  await t.klik('#g-levensgevaar');
  await t.verder('Verder');
  await t.tot("document.getElementById('reden') && document.querySelector('.foutsamenvatting')");
  controleer(true, 'niveau omlaag: het scherm vraagt de reden die de kern eist');
  await t.typ('#reden', 'Afgeschermde adressen komen niet in dit systeem.');
  await t.verder('Verder');
  await t.op('niveau');
  controleer(await t.evalueer("document.querySelector('[data-niveau]').dataset.niveau === '3'"), 'na de reden daalt het niveau naar 3');
  const wettelijk = (await dossierUit(t)).eisen.find((e) => e.wettelijk && e.status === 'gekozen');
  await ga('eis/' + wettelijk.id);
  controleer(await t.evalueer("!document.querySelector('#scherm a[href^=\"#/weghalen\"]') && document.getElementById('scherm').innerText.includes('wettelijke eis')"), 'wettelijke eis: geen knop om weg te halen, wel de uitleg');
  await t.stuur('Page.reload');
  await t.tot("document.body && document.body.hasAttribute('data-scherm')");
  controleer(await tekst(t, '#titel') === wettelijk.titel, 'herladen houdt dossier en pagina');
  await ga('start');
  await t.klik('#scherm a.knop', 'Ga verder met');
  await t.op('eis/' + wettelijk.id);
  controleer(true, '"Ga verder" komt uit op het laatst bezochte scherm');

  // Nieuw dossier: het oude blijft in "Mijn dossiers".
  await ga('start');
  const oud = (await dossierUit(t)).id;
  await t.klik('#nieuw');
  await t.tot("document.getElementById('voorbeeld')");
  if (t.fotos) await t.foto('6-mijn-dossiers', '.proefbanner');
  controleer(await t.evalueer('Opslag.huidig() === null && Opslag.dossiers().length === 1'), '"Nieuw dossier" wist niets');
  await t.klik('[data-open]');
  await t.tot("document.body.getAttribute('data-scherm') !== 'start'");
  controleer((await dossierUit(t)).id === oud, 'een dossier uit de lijst weer openen');

  // Een dossier dat een ander scherm in de gedeelde opslag zette (dit scherm kent er niets van).
  const vreemd = await t.evalueer("(() => { const v = Kern.naslag().voorbeelden.find((x) => x.id === 'bag'); const d = Kern.beginDossier(v.invoer, { wie: 'Ander Scherm', rol: 'ambtenaar', wanneer: new Date().toISOString() }, { id: 'vreemd' }); Opslag.schrijfDossier(d); localStorage.removeItem('stap-voor-stap-scherm'); return d.niveau.geldend; })()");
  await t.stuur('Page.reload');
  await t.tot("document.body && document.body.hasAttribute('data-scherm')");
  await ga('sjabloon');
  controleer(await tekst(t, '#doctitel') === Kern.maakDocument(await dossierUit(t)).titel && (await dossierUit(t)).id === 'vreemd', `een dossier uit een ander scherm gaat gewoon verder (SEAL-${vreemd})`);
  await ga('kantoor');

  // De demo met het voorbeeld-Kantoor, vanaf een lege opslag tot definitief.
  await t.evalueer("Opslag.wis(); localStorage.removeItem('stap-voor-stap-scherm'); location.hash = '#/start'");
  await t.stuur('Page.reload');
  await t.tot("document.getElementById('voorbeeld')");
  await t.klik('#voorbeeld');
  await t.op('vraag/over');
  await t.typ('#wie', 'Sam');
  await t.verder('Verder');
  await t.op('controleer');
  await t.verder('Bekijk het niveau');
  await t.op('niveau');
  controleer(true, 'voorbeeld invullen: na alleen de naam staat het niveau er');
  await ga('kantoor');
  await t.klik('#voorbeeldkantoor');
  await t.tot("document.getElementById('isvoorbeeld')");
  controleer((await kantoorUit(t)).voorbeeld === true && (await dossierUit(t)).poort.mag, 'voorbeeld-Kantoor: als "voorbeeld" gemerkt en de poort gaat open');
  controleer(!(await tekst(t, '#titel')).includes('nog niet beoordeeld'), 'na het voorbeeld-Kantoor zegt de kop niet meer "nog niet beoordeeld"');
  await ga('sjabloon');
  await t.klik('#scherm button[value=definitief]');
  await t.tot("document.querySelector('.stempel').textContent === 'DEFINITIEF'");
  controleer((await dossierUit(t)).status === 'definitief' && await zichtbaar(t, 'button[data-vorm=docx]') && !(await t.evalueer("!!document.getElementById('blokkades')")), 'definitief maken kan als de poort open is');
  await t.evalueer("location.hash = '#/vraag/gegevens'");
  await t.op('controleer');
  controleer(!(await t.evalueer("!!document.querySelector('#scherm a[href^=\"#/vraag/\"]')")), 'definitief dossier: niets meer te wijzigen');
}

const server = await startServer(WORTEL);
const { cdp, stop } = await startChrome({ bestandstoegang: false, vlaggen: ['--disable-gpu'] });
const URL_SERVER = server.basis + '/sites/schermen/stap-voor-stap/index.html';
try {
  const URL_BESTAND = pathToFileURL(path.join(HIER, 'index.html')).href;
  controleer(existsSync(path.join(HIER, '..', 'werkbank', 'index.html')), 'de werkbank waar het scherm naar verwijst bestaat');
  await ronde(cdp, { naam: 'server, muis 1280x800', url: URL_SERVER, breedte: 1280, hoogte: 800, fotos: true, extra: true, kantoorvraag: true });
  await ronde(cdp, { naam: 'server, muis 390x844', url: URL_SERVER, breedte: 390, hoogte: 844, fotos: true });
  await ronde(cdp, { naam: 'server, alleen toetsenbord 1280x800', url: URL_SERVER, breedte: 1280, hoogte: 800, toetsenbord: true });
  await ronde(cdp, { naam: 'los bestand (file://) 1280x800', url: URL_BESTAND, breedte: 1280, hoogte: 800, kantoorvraag: true });
  await ronde(cdp, { naam: 'los bestand (file://) 390x844', url: URL_BESTAND, breedte: 390, hoogte: 844 });
} catch (e) {
  fouten++;
  console.log('FAIL doorloop afgebroken: ' + (process.env.SPOOR ? e.stack : e.message));
} finally {
  await stop();
  await server.stop();
}
console.log(fouten ? `\n${fouten} fout(en)` : '\nAlles geslaagd');
process.exit(fouten ? 1 : 0);
