#!/usr/bin/env node
// Doorloop van de variant "vrij" (zes zinnen) in headless Chrome, zonder afhankelijkheden.
//
//   node schermen/vrij/doorloop.mjs            alles: standaardtaak op 1280×800 en 390×844, controles, schermfoto's, maat
//   node schermen/vrij/doorloop.mjs --kort     alleen de standaardtaak op 1280×800 (snel, geen schermfoto's)
//
// Wat het doet:
// 1. De standaardtaak van begin tot eind (zaaksysteem voor een gemeente): zeggen wat je koopt en welke gegevens erin staan,
//    het niveau met de reden zien, de eisen en de afgevallen eisen zien, een eis weghalen en een eis toevoegen met reden,
//    naar het Kantoor sturen en de status zien, het contract bekijken en zien waarom het nog niet definitief mag.
//    Elke klik is een echte muisklik, elke toets een echte toetsaanslag; het script telt ze.
// 2. Dezelfde handelingen rechtstreeks op de kern in Node, en vergelijkt het dossier van de pagina daarmee.
// 3. Controles: geen consolefouten, geen horizontaal schuiven, alles met het toetsenbord, zichtbare focus,
//    contrast minstens 4,5:1 (licht en donker), de pagina werkt via http én als los bestand, het vervolg tot "definitief".
// Eindigt met PASS/FAIL per controle, de maat (ook in maat.json) en exitcode 0 of 1.

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { startChrome, startServer, Tab } from './chrome.mjs';
import * as Kern from '../../kern/voorlopig-node.js';

const HIER = path.dirname(fileURLToPath(import.meta.url));
const WORTEL = path.resolve(HIER, '..', '..');
const FOTOS = path.join(HIER, 'schermfotos');
const KORT = process.argv.includes('--kort');
const BESTAND = pathToFileURL(path.join(HIER, 'index.html')).href;

// De invoer van de standaardtaak, één keer vastgelegd voor de pagina en voor de kern.
const TAAK = {
  zoek: 'zaak', soort: 'ict-zaak', organisatie: 'Gemeente Voorbeeld', ja: ['persoonsgegevens', 'identificatienummer'],
  weg: { eisId: 'helpdesk', redenSoort: 'tenderspecifiek', reden: 'Wij hebben een eigen servicedesk.' },
  naam: 'A. de Vries',
  erbij: { titel: 'Koppeling met het zaakarchief', tekst: 'Leverancier levert een koppeling met het bestaande zaakarchief.', hoofdstuk: 'Dienstverlening', redenSoort: 'tenderspecifiek', reden: 'De raad vroeg hier in 2025 om.' },
};

const uitslag = [];
function controle(naam, goed, detail = '') { uitslag.push({ naam, goed: !!goed, detail }); console.log(`${goed ? 'PASS' : 'FAIL'}  ${naam}${detail ? '  — ' + detail : ''}`); }

// ------------------------------------------------------------------ dezelfde taak rechtstreeks op de kern
function taakOpKern() {
  const door = { wie: 'Ambtenaar (naam niet opgegeven)', rol: 'ambtenaar', wanneer: '2026-12-10T09:00:00.000Z' };
  const metNaam = { ...door, wie: TAAK.naam };
  const soort = Kern.naslag().tendersoorten.find((t) => t.id === TAAK.soort);
  let d = Kern.beginDossier({}, door);
  d = Kern.wijzigInvoer(d, { tendersoort: TAAK.soort, naam: soort.naam }, door);
  d = Kern.wijzigInvoer(d, { organisatie: TAAK.organisatie }, door);
  for (const id of TAAK.ja) d = Kern.wijzigInvoer(d, { gegevens: { [id]: 'ja' } }, door);
  const rest = Object.fromEntries(Kern.naslag().gegevenssoorten.filter((s) => !TAAK.ja.includes(s.id)).map((s) => [s.id, 'nee']));
  d = Kern.wijzigInvoer(d, { gegevens: rest }, door);
  const naGegevens = d;
  d = Kern.pasWijzigingToe(d, { soort: 'weghalen', eisId: TAAK.weg.eisId, redenSoort: TAAK.weg.redenSoort, reden: TAAK.weg.reden, door: metNaam });
  d = Kern.pasWijzigingToe(d, { soort: 'toevoegen', redenSoort: TAAK.erbij.redenSoort, reden: TAAK.erbij.reden, door: metNaam, eis: { titel: TAAK.erbij.titel, tekst: [TAAK.erbij.tekst], hoofdstuk: TAAK.erbij.hoofdstuk, bron: '' } });
  const uit = Kern.stuurNaarKantoor(null, { dossier: d, door: metNaam });
  return { naGegevens, dossier: uit.dossier, kantoor: uit.kantoor };
}
// Wat van een dossier moet overeenkomen (tijdstippen en het kenmerk verschillen per keer en tellen niet mee).
function vingerafdruk(d, kantoor) {
  const doc = Kern.maakDocument(d);
  return {
    niveau: { K: d.niveau.K, D: d.niveau.D, eis: d.niveau.eis, streef: d.niveau.streef, geldend: d.niveau.geldend, bepalend: d.niveau.bepalend, uitleg: d.niveau.uitleg },
    eisen: d.eisen.map((e) => [e.id, e.status, e.regel, e.rechtmatigheid.status, e.titel].join('|')),
    wijzigingen: d.wijzigingen.map((w) => [w.id, w.soort, w.status, w.zaakId, w.redenSoort, w.reden, w.door.wie].join('|')),
    poort: { mag: d.poort.mag, redenen: d.poort.redenen.map((r) => [r.code, r.blokkeert, r.tekst].join('|')) },
    tellingen: doc.tellingen, stempel: doc.stempel, titel: doc.titel,
    artikelen: doc.delen.find((x) => x.soort === 'eisen').blokken.filter((b) => b.soort === 'eis').map((b) => b.eis.nummer + ' ' + b.eis.id),
    zaken: kantoor ? kantoor.zaken.map((z) => [z.id, z.soort, z.status, z.voorstel.eisIds.length].join('|')) : [],
  };
}

// ------------------------------------------------------------------ de standaardtaak in de pagina
async function standaardtaak(t, foto) {
  const maat = {}, zonderLijsten = new Set();
  const paginaStand = () => t.evalueer(() => ({ ...document.body.dataset }));
  // Leest het beeld twee keer: alles (zonder de tekst van het contract), en hetzelfde zonder de lijsten met eisen.
  const lees = async () => { await t.lees(); await t.lees('[data-geen-leeswerk], .onzichtbaar, #eisenlijst', zonderLijsten); };
  await lees();
  await foto('1-begin');

  // (1) Zeggen wat je koopt en voor wie: de cursor staat al in het zoekveld.
  await t.typ(TAAK.zoek); await lees();
  await t.toets('Enter'); await lees();
  await t.typ(TAAK.organisatie); await t.toets('Enter'); await lees();
  // (1) Welke gegevens: tik aan wat erin staat, de rest in één keer.
  await t.klik(`#g-${TAAK.ja[0]}-ja`); await lees();
  await t.klik(`#g-${TAAK.ja[1]}-ja`); await lees();
  await foto('2-meetlat');
  await t.klik('#rest-niet'); await lees();
  // (2) Het niveau met de reden en het antwoord dat het bepaalt staan nu in zin 3, zonder klik.
  maat.totNiveau = { klikken: t.klikken, toetsen: t.toetsen, woorden: t.woorden() };
  maat.eindbeeldNiveau = (await t.lees('[data-geen-leeswerk], .onzichtbaar', new Set())).join(' ').split(' ').length;
  const naGegevens = { stand: await paginaStand(), zin3: await t.evalueer(() => document.getElementById('kop-niveau').innerText), dossier: await opgeslagen(t) };
  await foto('3-zes-zinnen');

  // (3) De eisen met bron en reden, en de eisen die afvielen met reden.
  await t.klik('#kop-eisen'); await lees();
  await t.klik(`#eis-${TAAK.weg.eisId}`); await lees();
  const detail = await t.evalueer(() => document.querySelector('.eisdetail').innerText);
  await t.klik('#tab-niet'); await lees();
  const nietRijen = await t.evalueer(() => Array.from(document.querySelectorAll('#eisenlijst .eisrij')).map((r) => ({ id: r.dataset.eis, reden: r.querySelector('.waarom') ? r.querySelector('.waarom').textContent : '' })));
  await t.klik('#tab-gelden'); await lees();
  // (4) Een eis weghalen, met een reden.
  await t.klik(`#eis-${TAAK.weg.eisId}`);
  await t.klik('[data-actie=weghalen]'); await lees();
  await t.klik('#reden-weg-klaar');   // nog niets ingevuld: de pagina vraagt eerst voor wie dit geldt
  const zonderKeuze = await t.evalueer(() => document.getElementById('reden-weg-fout').textContent);
  await t.klik('#reden-weg-tender');
  await t.klik('#reden-weg-naam'); await t.typ(TAAK.naam);
  await t.klik('#reden-weg-klaar');   // nog geen reden: de kern weigert
  const zonderReden = await t.evalueer(() => document.getElementById('reden-weg-fout').textContent);
  await t.typ(TAAK.weg.reden);        // de cursor staat na de weigering in het veld voor de reden
  await foto('4-eis-weghalen', '#reden-weg');
  await t.klik('#reden-weg-klaar'); await lees();
  // (4) Een eis toevoegen, met een reden.
  await t.klik('#eis-toevoegen'); await lees();
  await t.typ(TAAK.erbij.titel); await t.toets('Tab'); await t.typ(TAAK.erbij.tekst);
  await t.klik('#reden-nieuw-tender');
  await t.klik('#reden-nieuw-reden'); await t.typ(TAAK.erbij.reden);
  await t.klik('#reden-nieuw-klaar'); await lees();
  // (5) Wat naar het Kantoor gaat, versturen, en de status.
  await t.klik('#kop-kantoor'); await lees();
  await t.klik('#stuur'); await lees();
  const zaken = await t.evalueer(() => Array.from(document.querySelectorAll('#zaken .zaak')).map((z) => ({ id: z.dataset.zaak, status: z.dataset.status, tekst: z.innerText })));
  await foto('5-kantoor');
  // (6) Het contract, en waarom het nog niet definitief mag.
  await t.klik('#kop-contract'); await lees();
  const tegen = await t.evalueer(() => Array.from(document.querySelectorAll('#tegen li')).map((li) => li.firstChild.textContent.trim()));
  await t.klik('#bekijk'); await lees();
  maat.heleTaak = { klikken: t.klikken, toetsen: t.toetsen, woorden: t.woorden(), woordenZonderEisenlijsten: t.woorden(zonderLijsten), toestanden: t.toestanden };
  const papier = await t.evalueer(() => ({
    stempel: document.querySelector('#papier .stempel').textContent, titel: document.querySelector('#papier h3').textContent,
    artikelen: Array.from(document.querySelectorAll('#papier [data-deel=eisen] [data-eis]')).map((e) => e.querySelector('h6').firstChild.textContent.split(' ')[0] + ' ' + e.dataset.eis),
    knoppen: Array.from(document.querySelectorAll('[data-vorm]')).map((k) => k.dataset.vorm),
  }));
  await foto('6-contract');
  return { maat, naGegevens, detail, nietRijen, zonderReden, zonderKeuze, zaken, tegen, papier, eind: { stand: await paginaStand(), dossier: await opgeslagen(t) } };
}
// Het dossier zoals de pagina het bewaart (de tekst van Kern.bewaar), teruggelezen met de kern in Node.
async function opgeslagen(t) {
  const o = JSON.parse(await t.evalueer(() => localStorage.getItem('schermen-vrij-zes-zinnen')));
  return { dossier: Kern.laad(o.dossier), kantoor: o.kantoor };
}
function gelijk(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
function eersteVerschil(a, b) { for (const k of Object.keys(a)) if (!gelijk(a[k], b[k])) return `${k}: pagina ${JSON.stringify(a[k]).slice(0, 160)} ≠ kern ${JSON.stringify(b[k]).slice(0, 160)}`; return ''; }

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
const maten = {};
try {
  const kern = taakOpKern();
  for (const [breedte, hoogte] of KORT ? [[1280, 800]] : [[1280, 800], [390, 844]]) {
    const t = await Tab.nieuw(cdp, breedte, hoogte);
    await t.minderBeweging();
    await t.gaSchoon(BESTAND);
    const groottes = [], teBreed = [];
    // Een foto van de hele pagina, of (met `bij`) van het venster rond één onderdeel.
    const foto = async (naam, bij) => {
      if (await t.teBreed()) teBreed.push(naam);
      if (KORT) return;
      const wil = breedte === 1280 ? ['1-begin', '2-meetlat', '3-zes-zinnen', '4-eis-weghalen', '5-kantoor'] : ['2-meetlat'];
      if (!wil.includes(naam)) return;
      if (bij) { await t.evalueer((s) => document.querySelector(s).scrollIntoView({ block: 'center' }), bij); await t.rust(); }
      const bestand = path.join(FOTOS, breedte === 1280 ? `${naam}-1280.png` : `6-meetlat-390.png`);
      groottes.push([path.basename(bestand), await t.foto(bestand, { volledig: !bij, maxHoogte: breedte === 1280 ? 1500 : 2300 })]);
    };
    const r = await standaardtaak(t, foto);
    maten[breedte] = r.maat;
    const b = `[${breedte}] `;
    controle(b + 'geen consolefouten tijdens de standaardtaak', t.fouten.length === 0, t.fouten.slice(0, 3).join(' | '));
    controle(b + 'nergens horizontaal schuiven', teBreed.length === 0, teBreed.join(', '));
    // Na de gegevens: niveau en eisen gelijk aan de kern.
    const paginaNaGegevens = vingerafdruk(r.naGegevens.dossier.dossier, null), kernNaGegevens = vingerafdruk(kern.naGegevens, null);
    controle(b + 'na de gegevens: dossier van de pagina gelijk aan de kern', gelijk(paginaNaGegevens, kernNaGegevens), eersteVerschil(paginaNaGegevens, kernNaGegevens));
    controle(b + 'zin 3 toont het niveau en de uitleg van de kern', r.naGegevens.zin3.includes('beschermingsniveau ' + kern.naGegevens.niveau.geldend) && kern.naGegevens.niveau.uitleg.every((z) => r.naGegevens.zin3.includes(z)));
    controle(b + 'zin 3 noemt het antwoord dat het niveau bepaalt', /Dit antwoord bepaalt het: BSN of een ander persoonsnummer\. Zonder zou het niveau 2 zijn\./.test(r.naGegevens.zin3.replace(/\s+/g, ' ')));
    controle(b + 'de pagina toont de tellingen van de kern', Number(r.naGegevens.stand.gekozen) === Kern.maakDocument(kern.naGegevens).tellingen.gekozen && Number(r.naGegevens.stand.afgevallen) === Kern.maakDocument(kern.naGegevens).tellingen.afgevallen);
    const eis = kern.naGegevens.eisen.find((e) => e.id === TAAK.weg.eisId);
    controle(b + 'een eis toont reden en bron van de kern', r.detail.includes(eis.reden) && r.detail.includes(eis.bron));
    const afgevallen = kern.naGegevens.eisen.filter((e) => e.status === 'afgevallen');
    controle(b + 'elke afgevallen eis staat er met de reden van de kern', r.nietRijen.length === afgevallen.length && afgevallen.every((e) => r.nietRijen.some((x) => x.id === e.id && x.reden === e.reden)), `${r.nietRijen.length} van ${afgevallen.length}`);
    controle(b + 'weghalen zonder reden wordt geweigerd, met de melding van de kern', /Kies/.test(r.zonderKeuze) && /reden/.test(r.zonderReden), `"${r.zonderReden}"`);
    // Aan het eind: het hele dossier, de zaken en het document gelijk aan de kern.
    const pagina = vingerafdruk(r.eind.dossier.dossier, r.eind.dossier.kantoor), verwacht = vingerafdruk(kern.dossier, kern.kantoor);
    controle(b + 'eindresultaat: dossier, wijzigingen, poort en zaken gelijk aan de kern', gelijk(pagina, verwacht), eersteVerschil(pagina, verwacht));
    controle(b + 'het contract op het scherm heeft dezelfde artikelen in dezelfde volgorde als de kern', gelijk(r.papier.artikelen, verwacht.artikelen) && r.papier.stempel === verwacht.stempel && r.papier.titel === verwacht.titel, `${r.papier.artikelen.length} artikelen, stempel ${r.papier.stempel}`);
    controle(b + 'de status bij het Kantoor staat per zaak op het scherm', r.zaken.length === kern.kantoor.zaken.length && r.zaken.every((z) => z.status === 'open' && /wacht op besluit/.test(z.tekst)), `${r.zaken.length} zaken`);
    controle(b + 'zin 6 zegt waarom het contract nog niet definitief mag, in de woorden van de kern', gelijk(r.tegen, kern.dossier.poort.redenen.filter((x) => x.blokkeert).map((x) => x.tekst)) && r.eind.stand.mag === 'nee', `${r.tegen.length} redenen`);
    controle(b + 'alleen bestandsvormen die de kern kan maken worden aangeboden', r.papier.knoppen.length > 0 && r.papier.knoppen.every((v) => { try { Kern.exporteer(Kern.maakDocument(kern.dossier), v); return true; } catch { return false; } }), r.papier.knoppen.join(', '));
    if (!KORT) {
      controle(b + 'schermfoto\'s onder 400 KB', groottes.every(([, g]) => g < 400 * 1024), groottes.map(([n, g]) => `${n} ${Math.round(g / 1024)} KB`).join(', '));
      // Contrast, licht en donker, met de panelen open die de meeste soorten tekst tonen.
      for (const thema of ['light', 'dark']) {
        await t.stuur('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: thema }, { name: 'prefers-reduced-motion', value: 'reduce' }] });
        let laagste = 99; const slecht = [];
        for (const zin of ['gegevens', 'niveau', 'eisen', 'kantoor', 'contract']) {
          await t.evalueer((z) => { if (document.getElementById('kop-' + z).getAttribute('aria-expanded') !== 'true') document.getElementById('kop-' + z).click(); }, zin);
          await t.rust();
          const c = await t.evalueer(contrastInPagina); laagste = Math.min(laagste, c.laagste); slecht.push(...c.slecht);
        }
        controle(b + `contrast minstens 4,5:1 (${thema === 'light' ? 'licht' : 'donker'})`, slecht.length === 0, `laagste ${laagste}:1` + (slecht.length ? ' · ' + slecht.slice(0, 4).join(' · ') : ''));
      }
    }
    await t.sluit();
  }

  if (!KORT) {
    // Alleen met het toetsenbord, via http: invoer, meetlat, eisen, contract. Focus moet steeds zichtbaar zijn.
    const t = await Tab.nieuw(cdp, 1280, 800);
    await t.gaSchoon(server.basis + '/schermen/vrij/index.html');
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
    const geenKnoppen = await t.evalueer(() => Array.from(document.querySelectorAll('[onclick], div[role=button], span[role=button]')).length);
    controle('[toetsenbord, http] de hele route lukt zonder muis', bereikt && naMeetlat.niveau === '3' && naMeetlat.focus === 'kop-gegevens' && eisOpen && papier && geenKnoppen === 0, `niveau ${naMeetlat.niveau}, focus na de meetlat op ${naMeetlat.focus}`);
    controle('[toetsenbord, http] de focus is steeds zichtbaar', zichtbaar);
    controle('[toetsenbord, http] geen consolefouten via de server', t.fouten.length === 0, t.fouten.slice(0, 3).join(' | '));
    await t.sluit();

    // "Weet ik niet" is een gewoon antwoord, een verlaging vraagt een reden, en het vervolg tot definitief werkt.
    const v = await Tab.nieuw(cdp, 1280, 800);
    await v.minderBeweging(); await v.gaSchoon(BESTAND);
    await v.typ('zaak'); await v.toets('ArrowUp'); await v.toets('Enter');       // pijl omhoog vanaf de eerste: de laatste keuze, "Ik weet het niet"
    const weetNiet = await v.evalueer(() => ({ zin: document.getElementById('kop-wat').innerText, voorlopig: document.body.dataset.voorlopig, niveau: document.body.dataset.niveau }));
    controle('[vervolg] "weet ik niet" kan en rekent met het strengste', /u weet nog niet wat/.test(weetNiet.zin) && weetNiet.voorlopig === 'ja' && weetNiet.niveau === '4', `niveau ${weetNiet.niveau}, voorlopig ${weetNiet.voorlopig}`);
    await v.klik('#nieuw'); await v.klik('#wis-ja');
    await v.klik('[data-voorbeeld=zaaksysteem]');
    const voorbeeld = Kern.beginDossier(Kern.naslag().voorbeelden[0].invoer, { wie: 'x', rol: 'ambtenaar', wanneer: '2026-12-10T09:00:00.000Z' });
    controle('[vervolg] een voorbeeld laden geeft in één klik het niveau van de kern', (await v.evalueer(() => document.body.dataset.niveau)) === String(voorbeeld.niveau.geldend));
    await v.klik('#kop-gegevens'); await v.klik('#g-identificatienummer-nee');
    const vraag = await v.evalueer(() => { const f = document.getElementById('reden-invoer'); return { tekst: f ? f.querySelector('h4').textContent : '', niveau: document.body.dataset.niveau }; });
    controle('[vervolg] een antwoord dat het niveau verlaagt vraagt eerst een reden', /daalt hierdoor van 3 naar 2/.test(vraag.tekst) && vraag.niveau === '3', vraag.tekst);
    await v.typ('Het BSN blijft in de koppeling, niet in dit systeem.'); await v.klik('#reden-invoer-naam'); await v.typ(TAAK.naam); await v.klik('#reden-invoer-klaar');
    controle('[vervolg] met de reden daalt het niveau', (await v.evalueer(() => document.body.dataset.niveau)) === '2');
    await v.klik('#kop-kantoor'); await v.klik('#stuur'); await v.klik('#speel');
    await v.klik('#besluit-z1-goedgekeurd'); await v.klik('#besluit-z1-reden'); await v.typ('Getoetst aan de bronnen; akkoord.'); await v.klik('#besluit-z1-jurist'); await v.typ('mr. J. Bakker'); await v.klik('#besluit-z1-klaar');
    const naBesluit = await v.evalueer(() => ({ mag: document.body.dataset.mag, zin5: document.getElementById('kop-kantoor').innerText, zin6: document.getElementById('kop-contract').innerText }));
    controle('[vervolg] na het besluit van het Kantoor mag het contract definitief', naBesluit.mag === 'ja' && /alle eisen/.test(naBesluit.zin5) && /mag definitief/.test(naBesluit.zin6), naBesluit.zin6.replace(/\s+/g, ' '));
    await v.klik('#kop-contract'); await v.klik('#definitief'); await v.klik('#bekijk');
    const definitief = await v.evalueer(() => ({ stempel: document.body.dataset.stempel, papier: document.querySelector('#papier .stempel').textContent, zin6: document.getElementById('kop-contract').innerText }));
    controle('[vervolg] definitief maken geeft het stempel DEFINITIEF', definitief.stempel === 'DEFINITIEF' && definitief.papier === 'DEFINITIEF', definitief.zin6.replace(/\s+/g, ' '));
    controle('[vervolg] geen consolefouten', v.fouten.length === 0, v.fouten.slice(0, 3).join(' | '));
    await v.sluit();

    // Zijpaden: elke knop die er staat moet ook werken.
    const z = await Tab.nieuw(cdp, 1280, 800);
    await z.minderBeweging(); await z.gaSchoon(BESTAND);
    const stand = () => z.evalueer(() => ({ ...document.body.dataset }));
    await z.typ('zaaksysteem met bsn en jeugdzorg'); await z.toets('Enter'); await z.typ('Gemeente Voorbeeld'); await z.toets('Enter');
    const herkend = await z.evalueer(() => (document.querySelector('.herkend') || { innerText: '' }).innerText.replace(/\s+/g, ' '));
    await z.klik('#neem-over'); await z.klik('#rest-niet');
    const naHerkend = JSON.parse(await z.evalueer(() => localStorage.getItem('schermen-vrij-zes-zinnen')));
    const inv = Kern.laad(naHerkend.dossier).invoer, voorstel = Kern.stelVoor('zaaksysteem met bsn en jeugdzorg');
    controle('[zijpaden] gegevens uit een vrije omschrijving worden aangeboden en pas na "Neem over" gezet', Object.keys(voorstel.gegevens).length > 0 && Object.keys(voorstel.gegevens).every((id) => inv.gegevens[id] === 'ja') && /Herkend in uw omschrijving/.test(herkend) && inv.omschrijving === 'zaaksysteem met bsn en jeugdzorg', herkend);
    // Een ander niveau vragen en dat weer intrekken.
    await z.klik('#kop-niveau'); await z.klik('#ander-niveau summary'); await z.klik('#ander-niveau .knoppen button:last-child');
    await z.klik('#reden-niveau-tender'); await z.klik('#reden-niveau-reden'); await z.typ('De raad wil het hoogste niveau.'); await z.klik('#reden-niveau-naam'); await z.typ(TAAK.naam); await z.klik('#reden-niveau-klaar');
    const hoger = { stand: await stand(), zin: await z.evalueer(() => document.getElementById('kop-niveau').innerText.replace(/\s+/g, ' ')) };
    controle('[zijpaden] een hoger niveau vragen geldt meteen en staat in de zin', hoger.stand.niveau === '4' && /U koos zelf niveau 4; de regels geven niveau 3\./.test(hoger.zin), hoger.zin.slice(0, 80));
    await z.klik('#ander-niveau .knop'); await z.klik('#intrek-tender'); await z.klik('#intrek-reden'); await z.typ('Toch het niveau van de regels.'); await z.klik('#intrek-klaar');
    controle('[zijpaden] de niveauwijziging intrekken brengt het niveau van de regels terug', (await stand()).niveau === '3');
    // Een eis weghalen en terugzetten; een afgevallen eis toch opnemen.
    await z.klik('#kop-eisen'); await z.klik('#eis-helpdesk'); await z.klik('[data-actie=weghalen]'); await z.klik('#reden-weg-tender'); await z.klik('#reden-weg-reden'); await z.typ('Wij hebben een eigen servicedesk.'); await z.klik('#reden-weg-klaar');
    const naWeg = await stand();
    await z.klik('#tab-niet');
    const eerste = await z.evalueer(() => { const r = document.querySelector('#eisenlijst .eisrij'); return { id: r.dataset.eis, label: r.querySelector('.label') ? r.querySelector('.label').textContent : '' }; });
    await z.klik('#eis-helpdesk'); await z.klik('#eisenlijst .eisdetail .knoppen button'); await z.klik('#intrek-tender'); await z.klik('#intrek-reden'); await z.typ('Bij nader inzien toch nodig.'); await z.klik('#intrek-klaar');
    const naTerug = await stand();
    controle('[zijpaden] een weggehaalde eis staat bovenaan bij "gelden niet" en kan terug', Number(naWeg.gekozen) === Number(naTerug.gekozen) - 1 && eerste.id === 'helpdesk' && eerste.label === 'door u weggehaald', `${naWeg.gekozen} → ${naTerug.gekozen} eisen`);
    await z.klik('#tab-niet'); await z.klik('#eis-locatie-4'); await z.klik('#eisenlijst .eisdetail .knoppen button');
    const vooraf = await z.evalueer(() => ({ titel: document.getElementById('nieuw-titel').value, tekst: document.getElementById('nieuw-tekst').value.length }));
    await z.klik('#reden-nieuw-fout-systeem'); await z.klik('#reden-nieuw-reden'); await z.typ('Onze back-ups moeten ook in de EU staan.'); await z.klik('#reden-nieuw-klaar');
    const naOpnemen = await stand();
    controle('[zijpaden] een afgevallen eis toch opnemen vult het formulier vooraf en voegt de eis toe', vooraf.titel.length > 0 && vooraf.tekst > 0 && Number(naOpnemen.gekozen) === Number(naTerug.gekozen) + 1, `"${vooraf.titel}", ${naOpnemen.gekozen} eisen`);
    // Escape sluit het paneel; herladen houdt het dossier vast.
    await z.klik('#kop-kantoor'); await z.toets('Escape');
    const dicht = await z.evalueer(() => ({ open: document.querySelector('.kop[aria-expanded=true]') ? 'ja' : 'nee', focus: document.activeElement.id }));
    controle('[zijpaden] Escape sluit het open paneel en zet de focus op de zin', dicht.open === 'nee' && dicht.focus === 'kop-kantoor', `focus op ${dicht.focus}`);
    const voorHerladen = await z.evalueer(() => document.getElementById('vel').innerText);
    await z.ga(BESTAND);
    const naHerladen = await z.evalueer(() => document.getElementById('vel').innerText);
    controle('[zijpaden] na herladen staat hetzelfde dossier er weer', voorHerladen === naHerladen && (await stand()).gekozen === naOpnemen.gekozen);
    controle('[zijpaden] geen consolefouten', z.fouten.length === 0, z.fouten.slice(0, 3).join(' | '));
    await z.sluit();
  }
} finally { await server.stop(); await stop(); }

// ------------------------------------------------------------------ de maat
const m = maten[1280];
const maat = {
  gemetenOp: 'standaardtaak (zaaksysteem voor een gemeente), 1280×800, door doorloop.mjs',
  schermen: 1,
  toestanden: m.heleTaak.toestanden,
  totHetNiveau: m.totNiveau,
  woordenOpHetSchermBijHetNiveau: m.eindbeeldNiveau,
  totHetContract: { klikken: m.heleTaak.klikken, toetsen: m.heleTaak.toetsen, woorden: m.heleTaak.woorden, woordenZonderEisenlijsten: m.heleTaak.woordenZonderEisenlijsten },
  toelichting: 'Klikken zijn echte muisklikken, toetsen echte toetsaanslagen (ook het typen van namen en redenen). Woorden: elke regel tekst die onderweg in beeld kwam, één keer geteld, zonder de tekst van het contract zelf; "zonder eisenlijsten" laat ook de titels, redenen en teksten van de 141 eisen weg. Toestanden: het aantal keren dat het beeld na een handeling is gelezen. De taak bevat een eis weghalen én een eis toevoegen, en twee bewuste pogingen zonder reden.',
};
if (!KORT) await fs.writeFile(path.join(HIER, 'maat.json'), JSON.stringify(maat, null, 2) + '\n');
console.log('\nMaat (1280×800):');
console.log(`  schermen: 1 (één pagina; ${m.heleTaak.toestanden} toestanden)`);
console.log(`  tot het niveau met reden:   ${m.totNiveau.klikken} klikken, ${m.totNiveau.toetsen} toetsaanslagen, ${m.totNiveau.woorden} woorden onderweg; het beeld met het niveau telt ${m.eindbeeldNiveau} woorden`);
console.log(`  tot het contractsjabloon:   ${m.heleTaak.klikken} klikken, ${m.heleTaak.toetsen} toetsaanslagen, ${m.heleTaak.woordenZonderEisenlijsten} woorden zonder de lijsten met eisen (${m.heleTaak.woorden} met)`);
const mis = uitslag.filter((u) => !u.goed);
console.log(`\n${uitslag.length - mis.length} van ${uitslag.length} controles geslaagd.`);
process.exit(mis.length ? 1 : 0);
