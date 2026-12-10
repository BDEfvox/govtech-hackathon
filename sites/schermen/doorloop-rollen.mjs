#!/usr/bin/env node
// Eén doorloop over de rollen heen, door de echte schermen: ambtenaar → Kantoor → definitief.
// Chrome headless, één browserprofiel, per rol een eigen tabblad. Elke handeling is een echte klik of toetsaanslag;
// alleen het controleren gaat via Opslag.stand() en de kern. Elke keten begint met een lege opslag.
//
//   node sites/schermen/doorloop-rollen.mjs            alle ketens
//   node sites/schermen/doorloop-rollen.mjs A B        alleen die ketens
//   node sites/schermen/doorloop-rollen.mjs --fotos    schrijft ook de schermfoto's (sites/schermen/schermfotos/rollen-*.png)
//
// A: gesprek → werkbank → gesprek (server en file://, 1280×800 en 390×844)
// B: vrij → werkbank (terug met vraag) → vrij → werkbank → document (jurist van de organisatie)
// C: stap-voor-stap → werkbank (afwijzing) → stap-voor-stap → werkbank, tab Dossiers
// Het eindresultaat (niveau, tellingzin, poort, status, eisen in het Word-bestand) wordt vergeleken met kern/index.js,
// waarin dezelfde handelingen in Node worden nagespeeld. Exitcode 0: alles goed. 1: minstens één FAIL.

import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { startChrome, startServer, Tab, slaap } from './gedeeld/chrome.mjs';
import * as Kern from '../../kern/index.js';

const HIER = path.dirname(fileURLToPath(import.meta.url));
const WORTEL = path.resolve(HIER, '..', '..');
const FOTOS = path.join(HIER, 'schermfotos');
const MET_FOTOS = process.argv.includes('--fotos');
const GEKOZEN = process.argv.slice(2).filter((a) => /^[ABC]$/.test(a));
const N = Kern.naslag();

const JURIST_KANTOOR = 'E. Jurist (voorbeeld)';          // de naam die de werkbank al invult
const GOED = 'Akkoord: past bij de opdracht en de bron klopt.';

// ------------------------------------------------------------------------------------------ uitslag
let goedAantal = 0;
const mis = [];
let keten = '';
function toets(goed, wat, detail) {
  if (goed) goedAantal++; else mis.push(`${keten}: ${wat}`);
  console.log((goed ? 'PASS ' : 'FAIL ') + wat + (!goed && detail !== undefined ? '  → ' + (typeof detail === 'string' ? detail : JSON.stringify(detail)).slice(0, 500) : ''));
}

// ------------------------------------------------------------------------------------------ tabbladen
let cdp, basisHttp, downloadMap;
const adres = (via, pad) => (via === 'server' ? `${basisHttp}/sites/schermen/${pad}` : pathToFileURL(path.join(HIER, pad)).href);

// Alleen het tabblad vooraan tekent frames; daarom komt elk tabblad eerst naar voren.
const voor = (t) => t.stuur('Page.bringToFront');
async function ga(t, url) { await voor(t); await t.ga(url); }
async function gaSchoon(t, url) { await voor(t); await t.gaSchoon(url); }
async function klik(t, selector) { await voor(t); await t.wachtOp(selector); await t.klik(selector); }
// Klik op het element met deze tekst (de hulp kent alleen selectors; het merkteken verandert niets aan het scherm).
async function klikTekst(t, selector, tekst) {
  await voor(t);
  await wacht(t, (s, x) => Array.from(document.querySelectorAll(s)).some((e) => e.getClientRects().length && e.textContent.trim().startsWith(x)), `${selector} "${tekst}"`, selector, tekst);
  await t.evalueer((s, x) => {
    document.querySelectorAll('[data-doorloop]').forEach((e) => e.removeAttribute('data-doorloop'));
    Array.from(document.querySelectorAll(s)).find((e) => e.getClientRects().length && e.textContent.trim().startsWith(x)).setAttribute('data-doorloop', '');
  }, selector, tekst);
  await t.klik('[data-doorloop]');
}
async function vul(t, selector, tekst) { await klik(t, selector); await t.typ(tekst); }
async function wacht(t, fn, wat, ...args) {
  for (let i = 0; i < 120; i++) { if (await t.evalueer(fn, ...args)) return; await slaap(50); }
  const nu = await t.evalueer(() => location.pathname.split('/schermen/')[1] + location.hash + ' | ' + document.body.innerText.replace(/\s+/g, ' ').slice(0, 300));
  throw new Error(`Niet bereikt: ${wat} (nu: ${nu})`);
}
const ziet = (t, tekst, wat) => wacht(t, (x) => document.body.innerText.replace(/\s+/g, ' ').includes(x), wat || `de tekst "${tekst}"`, tekst);
const stand = (t) => t.evalueer(() => Opslag.stand());
const huidigDossier = async (t) => { const s = await stand(t); return Kern.laad(s.dossiers[s.huidig].tekst); };
async function foto(t, naam) {
  if (!MET_FOTOS) return;
  await voor(t);
  await slaap(150);
  const grootte = await t.foto(path.join(FOTOS, `rollen-${naam}.png`));
  toets(grootte < 400 * 1024, `schermfoto rollen-${naam}.png is ${Math.round(grootte / 1024)} KB (onder 400)`);
}

// ------------------------------------------------------------------------------------------ downloads en Word
async function download(doe) {
  for (const n of await fs.readdir(downloadMap)) await fs.rm(path.join(downloadMap, n));
  await doe();
  for (let i = 0; i < 200; i++) {
    const naam = (await fs.readdir(downloadMap)).find((n) => n.endsWith('.docx'));
    if (naam) return { naam, bytes: await fs.readFile(path.join(downloadMap, naam)) };
    await slaap(50);
  }
  throw new Error('Geen Word-download binnen 10 s.');
}
// De zip van de kern is niet gecomprimeerd: de koppen van de eisen (stijl Artikel) staan leesbaar in het bestand.
const eisenInWord = (bytes) => Array.from(bytes.toString('utf8').matchAll(/<w:pStyle w:val="Artikel"\/><\/w:pPr><w:r><w:t xml:space="preserve">([^<]*)</g), (m) => m[1]);
const eisKoppen = (d) => Kern.maakDocument(d).delen.find((x) => x.soort === 'eisen').blokken.filter((b) => b.soort === 'eis')
  .map((b) => `${b.eis.nummer} ${b.eis.titel}`.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

// Het eindresultaat: wat in de opslag staat en wat is gedownload, naast het in Node nagespeelde dossier.
async function vergelijkEind(t, id, kern, bestand) {
  const opgeslagen = Kern.laad((await stand(t)).dossiers[id].tekst);
  const kort = (d) => ({ niveau: d.niveau.geldend, zin: Kern.maakDocument(d).tellingen.zin, mag: d.poort.mag, aanZet: d.poort.aanZet, status: d.status,
    eisen: d.eisen.filter((e) => e.status === 'gekozen').map((e) => e.titel), wijzigingen: d.wijzigingen.map((w) => `${w.soort}:${w.status}`) });
  const a = kort(opgeslagen), b = kort(kern);
  for (const k of Object.keys(b)) toets(JSON.stringify(a[k]) === JSON.stringify(b[k]), `eindresultaat ${k} is dat van de kern${typeof b[k] === 'object' ? ` (${b[k].length})` : ` (${b[k]})`}`, { scherm: a[k], kern: b[k] });
  const word = eisenInWord(bestand.bytes), verwacht = eisKoppen(kern);
  toets(verwacht.length > 0 && JSON.stringify(word) === JSON.stringify(verwacht), `het Word-bestand heeft de ${verwacht.length} eisen van de kern`, { word: word.length, kern: verwacht.length });
  const export_ = Kern.exporteer(Kern.maakDocument(opgeslagen), 'docx');
  toets(bestand.naam === export_.naam && Buffer.from(export_.inhoud).equals(bestand.bytes), `het Word-bestand ${bestand.naam} is byte voor byte de export van het opgeslagen dossier`);
}

// ------------------------------------------------------------------------------------------ dezelfde handelingen in de kern
const nu = () => new Date().toISOString();
const ambtenaar = (wie) => ({ wie, rol: 'ambtenaar', wanneer: nu() });
const kantoorlid = () => ({ wie: JURIST_KANTOOR, rol: 'kantoor', functie: 'jurist van het Kantoor', wanneer: nu() });
function besluitInKern(proef, zaakId, uitkomst, reden) {
  proef.kantoor = Kern.besluitKantoor(proef.kantoor, zaakId, { uitkomst, reden, bereik: 'alleen-deze-tender', eis: null, door: kantoorlid() });
  proef.dossier = Kern.verwerkBesluiten(proef.dossier, proef.kantoor, nu());
}

// ------------------------------------------------------------------------------------------ het Kantoor (werkbank)
const KNOP = { goedgekeurd: 'Goedkeuren', afgewezen: 'Afwijzen', 'terug-met-vraag': 'Terug met vraag' };
async function openZaak(w, zaakId) {
  await voor(w);
  await wacht(w, (id) => !!document.querySelector(`.rij[data-rij="${id}"]`), `zaak ${zaakId} in de wachtrij`, zaakId);
  // Smal: staat het detail in beeld, dan eerst terug naar de lijst.
  if (await w.evalueer((id) => !document.querySelector(`.rij[data-rij="${id}"]`).getClientRects().length, zaakId)) await klik(w, '.terug');
  await klik(w, `.rij[data-rij="${zaakId}"]`);
}
// Beoordeelt een open zaak in de werkbank en speelt hetzelfde besluit na in de kern.
async function besluit(w, proef, zaak, uitkomst, reden, huidig, naOpenen) {
  await openZaak(w, zaak.id);
  const waarom = await w.evalueer(() => document.getElementById('blok-waarom').textContent);
  toets(waarom.includes(zaak.voorstel.reden), `werkbank, zaak ${zaak.id} (${zaak.soort}): de reden van de ambtenaar staat erbij`, waarom.slice(0, 200));
  if (zaak.voorstel.eis) toets(await w.evalueer((x) => document.getElementById('detail').textContent.includes(x), zaak.voorstel.eis.tekst[0]), `werkbank, zaak ${zaak.id}: de tekst van de nieuwe eis staat erbij`);
  if (naOpenen) await naOpenen();
  await klikTekst(w, '.vak-dicht .knop', zaak.soort === 'ter-kennisname' ? 'Kennisnemen' : KNOP[uitkomst]);
  await vul(w, '#vak-reden', reden);
  await klik(w, '#vak-leg');
  if (uitkomst === 'terug-met-vraag') await wacht(w, (id) => (Opslag.leesKantoor().zaken.find((z) => z.id === id).vragen || []).length > 0, 'de vraag is bewaard', zaak.id);
  else await wacht(w, (id) => Opslag.leesKantoor().zaken.find((z) => z.id === id).status === 'besloten', `zaak ${zaak.id} is besloten`, zaak.id);
  besluitInKern(proef, zaak.id, uitkomst, reden);
  const s = await stand(w);
  toets(s.huidig === huidig, `werkbank, zaak ${zaak.id}: ${uitkomst}; het huidige dossier van de ambtenaar is niet veranderd`, { was: huidig, nu: s.huidig });
}
// De open zaken zoals de werkbank ze kreeg: dezelfde als de kern voor dezelfde handelingen maakt.
async function wachtrij(w, proef) {
  await voor(w);
  const open = (await stand(w)).kantoor.zaken.filter((z) => z.status === 'open');
  const vorm = (z) => `${z.id}:${z.soort}:${z.voorstel.eisIds.length}`;
  toets(JSON.stringify(open.map(vorm)) === JSON.stringify(proef.kantoor.zaken.filter((z) => z.status === 'open').map(vorm)), `het Kantoor kreeg de ${open.length} zaken die de kern ook maakt`, open.map(vorm));
  await wacht(w, (n) => document.getElementById('teller-open').textContent === String(n), `de werkbank telt ${open.length} open zaken zonder herladen`, open.length);
  toets(true, `werkbank: de ${open.length} zaken verschijnen vanzelf in de wachtrij`);
  return open;
}
// De tab Dossiers van de werkbank: wat zij van een dossier toont, naast de kern.
async function dossierInWerkbank(w, id, kern) {
  await voor(w);
  await klik(w, '.tab[data-weergave="dossiers"]');
  if (await w.evalueer((x) => !!document.querySelector(`.rij[data-rij="${x}"]`).getClientRects().length, id)) await klik(w, `.rij[data-rij="${id}"]`);
  const s = await w.evalueer(() => ({ niveau: document.querySelector('.niveau-zin').textContent, telling: document.getElementById('telling').textContent,
    kan: !!document.getElementById('knop-definitief'), detail: document.getElementById('detail').textContent }));
  const doc = Kern.maakDocument(kern);
  toets(s.niveau.startsWith(`SEAL-${kern.niveau.geldend}.`) && s.telling === doc.tellingen.zin, `werkbank, Dossiers: SEAL-${kern.niveau.geldend} en "${doc.tellingen.zin}"`, s);
  toets(s.kan === (kern.status !== 'definitief' && kern.poort.mag) && s.detail.includes(doc.stempel), `werkbank, Dossiers: poort ${kern.status === 'definitief' ? 'gesloten (definitief)' : kern.poort.mag ? 'open' : 'dicht'} en stempel "${doc.stempel}"`, { kan: s.kan });
}

// ------------------------------------------------------------------------------------------ keten A: gesprek ↔ werkbank
const A = { wie: 'S. de Vries', organisatie: 'Gemeente Voorbeeld', wat: 'zaaksysteem', soort: 'ict-zaak',
  eis: { titel: 'Koppeling met het zaakarchief', tekst: 'De leverancier levert een koppeling met het bestaande zaakarchief.' },
  reden: 'Het archief is verplicht voor onze zaken.' };
const tot = (t, scherm) => wacht(t, (x) => document.body.getAttribute('data-scherm') === x, `scherm ${scherm}`, scherm);
async function ketenA({ via, tab, fotos }) {
  const g = await tab(), w = await tab();
  await gaSchoon(g, adres(via, 'gesprek/index.html'));
  await ga(w, adres(via, 'werkbank/index.html'));          // al open vóór er iets is ingestuurd
  const verder = () => klik(g, '#voet [data-verder]');

  await verder(); await tot(g, 'vraag=wie');
  await vul(g, '#wie-naam', A.wie);
  await vul(g, '#wie-org', A.organisatie);
  await verder(); await tot(g, 'vraag=wat');
  await g.typ(A.wat);
  await klik(g, `#inhoud .keuze[data-keuze="${A.soort}"]`);
  await verder();
  const gevraagd = [];
  const antwoord = { 'g-levensgevaar': 'N', 'g-staatsgeheim': 'N', model: '1', omvang: '1', toegang: 'J' };
  for (let i = 0; i < 15; i++) {
    await wacht(g, (oud) => { const s = document.body.getAttribute('data-scherm'); return s === 'overzicht' || (s.startsWith('vraag=') && s !== oud && s !== 'vraag=wat'); }, 'de volgende vraag', 'vraag=' + (gevraagd.at(-1) || 'wat'));
    const scherm = await g.evalueer(() => document.body.getAttribute('data-scherm'));
    if (scherm === 'overzicht') break;
    const id = scherm.slice(6);
    if (!antwoord[id]) throw new Error('Onverwachte vraag: ' + id);
    gevraagd.push(id);
    await klik(g, `#inhoud .keuze[data-toets="${antwoord[id]}"]`);
    await verder();
  }
  await tot(g, 'overzicht');
  await verder(); await tot(g, 'eisen');
  await klik(g, '[data-actie="toevoegen"]'); await tot(g, 'toevoegen');
  await vul(g, '#eis-titel', A.eis.titel);
  await vul(g, '#eis-tekst', A.eis.tekst);
  await verder();
  await klik(g, '#inhoud .keuze[data-toets="1"]');
  await vul(g, '#wreden', A.reden);
  await verder(); await ziet(g, 'De eis staat erbij');
  await verder(); await tot(g, 'eisen');
  await verder(); await tot(g, 'kantoor');
  await verder(); await ziet(g, 'wacht op een besluit');          // "Verstuur naar het Kantoor"
  if (fotos) await foto(g, 'a-1-gesprek-verstuurd');

  // Hetzelfde in de kern.
  const door = ambtenaar(A.wie);
  let d = Kern.beginDossier({ organisatie: A.organisatie }, door, { id: 'proef-a' });
  d = Kern.wijzigInvoer(d, { tendersoort: A.soort, naam: A.wat, omschrijving: A.wat }, door);
  const scope = {};
  if (gevraagd.includes('model')) scope.leveringsmodel = [N.scopes[0].id];
  if (gevraagd.includes('omvang')) scope.applicaties = 1;
  if (gevraagd.includes('toegang')) scope.toegangLeverancier = 'ja';
  d = Kern.wijzigInvoer(d, { gegevens: Object.fromEntries(gevraagd.filter((q) => q.startsWith('g-')).map((q) => [q.slice(2), 'nee'])), scope }, door);
  d = Kern.pasWijzigingToe(d, { soort: 'toevoegen', redenSoort: 'tenderspecifiek', reden: A.reden, door, eis: { titel: A.eis.titel, tekst: [A.eis.tekst], hoofdstuk: '', bron: '' } });
  const proef = Kern.stuurNaarKantoor(null, { dossier: d, door });

  const huidig = (await stand(g)).huidig;
  await g.evalueer(() => { window.nietHerladen = true; });
  const open = await wachtrij(w, proef);
  toets(await w.evalueer((x) => document.getElementById('lijst').textContent.includes(x), A.eis.titel), 'werkbank: de toegevoegde eis staat in de wachtrij');
  for (const zaak of open) await besluit(w, proef, zaak, 'goedgekeurd', GOED, huidig, fotos && zaak.voorstel.eis ? () => foto(w, 'a-2-werkbank-zaak') : null);
  toets(await w.evalueer(() => document.getElementById('teller-open').textContent === '0'), 'werkbank: de wachtrij is leeg');

  // Terug in het gesprek, zonder herladen.
  await voor(g);
  await wacht(g, () => Array.from(document.querySelectorAll('[data-zaak] .status')).every((e) => /Besloten: goedgekeurd/.test(e.innerText)), 'de besluiten staan in het gesprek');
  await ziet(g, `${JURIST_KANTOOR}: ${GOED}`, 'de reden van het Kantoor staat in het gesprek');
  toets(await g.evalueer(() => window.nietHerladen === true), 'gesprek: de besluiten en de reden staan er, zonder de pagina opnieuw te laden');
  await verder(); await tot(g, 'contract');
  const slot = () => g.evalueer(() => { const e = document.querySelector('#inhoud [data-stempel]'); return { niveau: Number(e.dataset.niveau), mag: e.dataset.mag, aanZet: e.dataset.aanzet, zin: JSON.parse(e.dataset.tellingen).zin, stempel: e.dataset.stempel }; });
  let s = await slot();
  toets(s.mag === 'true' && proef.dossier.poort.mag && s.niveau === proef.dossier.niveau.geldend && s.zin === Kern.maakDocument(proef.dossier).tellingen.zin, 'gesprek: de poort is open, niveau en telling zoals de kern', s);
  await klik(g, '[data-actie="definitief"]');
  if (await g.evalueer(() => !!document.getElementById('tekent'))) await vul(g, '#tekent', A.wie);
  await klik(g, '[data-actie="bevestig"]');
  await ziet(g, 'Uw contract is definitief');
  const definitief = Kern.maakDefinitief(proef.dossier, ambtenaar(A.wie));
  s = await slot();
  toets(s.stempel === Kern.maakDocument(definitief).stempel && s.zin === Kern.maakDocument(definitief).tellingen.zin && s.niveau === definitief.niveau.geldend, `gesprek: definitief, stempel "${s.stempel}"`, s);
  if (fotos) await foto(g, 'a-3-gesprek-definitief');
  const bestand = await download(() => verder());
  await vergelijkEind(g, huidig, definitief, bestand);
  await dossierInWerkbank(w, huidig, definitief);
}

// ------------------------------------------------------------------------------------------ keten B: vrij ↔ werkbank → document
const B = { naam: 'A. de Vries', organisatie: 'Gemeente Voorbeeld', soort: 'ict-zaak', ja: ['persoonsgegevens', 'identificatienummer'],
  weg: { eisId: 'helpdesk', reden: 'Wij hebben een eigen servicedesk.' },
  eis: { titel: 'Koppeling met het zaakarchief', tekst: 'Leverancier levert een koppeling met het bestaande zaakarchief.', hoofdstuk: 'Dienstverlening' },
  reden: 'De raad vroeg hier in 2025 om.',
  vraag: 'Met welk zaakarchief moet de koppeling werken?',
  antwoord: 'Met het zaakarchief van de gemeente zelf.',
  jurist: 'C. de Jong' };
async function ketenB({ via, tab, fotos }) {
  const v = await tab(), w = await tab();
  await gaSchoon(v, adres(via, 'vrij/index.html'));
  await ga(w, adres(via, 'werkbank/index.html'));

  await vul(v, '#zoek', 'zaak'); await v.toets('Enter');
  await v.typ(B.organisatie); await v.toets('Enter');
  for (const id of B.ja) await klik(v, `#g-${id}-ja`);
  await klik(v, '#rest-niet');
  await klik(v, '#kop-eisen');
  await klik(v, `#eis-${B.weg.eisId}`);
  await klik(v, '[data-actie=weghalen]');
  await klik(v, '#reden-weg-tender');
  await vul(v, '#reden-weg-naam', B.naam);
  await vul(v, '#reden-weg-reden', B.weg.reden);
  await klik(v, '#reden-weg-klaar');
  await klik(v, '#eis-toevoegen');
  await vul(v, '#nieuw-titel', B.eis.titel);
  await v.toets('Tab'); await v.typ(B.eis.tekst);
  await klik(v, '#reden-nieuw-tender');
  await vul(v, '#reden-nieuw-reden', B.reden);
  await klik(v, '#reden-nieuw-klaar');
  await klik(v, '#kop-kantoor');
  await klik(v, '#stuur');
  await ziet(v, 'wacht op besluit');

  const door = ambtenaar(B.naam), naamloos = ambtenaar('Ambtenaar (naam niet ingevuld)');
  let d = Kern.beginDossier({}, naamloos, { id: 'proef-b' });
  d = Kern.wijzigInvoer(d, { tendersoort: B.soort, naam: N.tendersoorten.find((t) => t.id === B.soort).naam }, naamloos);
  d = Kern.wijzigInvoer(d, { organisatie: B.organisatie }, naamloos);
  for (const id of B.ja) d = Kern.wijzigInvoer(d, { gegevens: { [id]: 'ja' } }, naamloos);
  d = Kern.wijzigInvoer(d, { gegevens: Object.fromEntries(N.gegevenssoorten.filter((s) => !B.ja.includes(s.id)).map((s) => [s.id, 'nee'])) }, naamloos);
  d = Kern.pasWijzigingToe(d, { soort: 'weghalen', eisId: B.weg.eisId, redenSoort: 'tenderspecifiek', reden: B.weg.reden, door });
  d = Kern.pasWijzigingToe(d, { soort: 'toevoegen', redenSoort: 'tenderspecifiek', reden: B.reden, door, eis: { titel: B.eis.titel, tekst: [B.eis.tekst], hoofdstuk: B.eis.hoofdstuk, bron: '' } });
  const proef = Kern.stuurNaarKantoor(null, { dossier: d, door });

  const huidig = (await stand(v)).huidig;
  await v.evalueer(() => { window.nietHerladen = true; });
  const open = await wachtrij(w, proef);
  const nieuw = open.find((z) => z.soort === 'eis-toevoegen');
  await besluit(w, proef, nieuw, 'terug-met-vraag', B.vraag, huidig);
  for (const zaak of open.filter((z) => z !== nieuw)) await besluit(w, proef, zaak, 'goedgekeurd', GOED, huidig);

  // De vraag komt vanzelf bij de ambtenaar, die antwoordt.
  await voor(v);
  await wacht(v, () => /een vraag/.test(document.getElementById('kop-kantoor').innerText), 'de vraag staat in zin 5');
  if (await v.evalueer(() => document.getElementById('kop-kantoor').getAttribute('aria-expanded') !== 'true')) await klik(v, '#kop-kantoor');
  await ziet(v, B.vraag, 'de vraag van het Kantoor');
  toets(await v.evalueer(() => window.nietHerladen === true), 'vrij: de vraag van het Kantoor staat er, zonder herladen');
  if (fotos) { await v.evalueer(() => document.getElementById('kop-kantoor').scrollIntoView()); await foto(v, 'b-1-vrij-vraag'); }
  await vul(v, '#antwoord-0', B.antwoord);
  await klik(v, '#antwoord-0-klaar');
  await wacht(v, (id) => (Opslag.leesKantoor().zaken.find((z) => z.id === id).vragen[0].antwoord || {}).tekst !== undefined, 'het antwoord is bewaard', nieuw.id);
  const beantwoord = Kern.stuurNaarKantoor(proef.kantoor, { dossier: proef.dossier, door: ambtenaar(B.naam), antwoorden: [{ zaakId: nieuw.id, antwoord: B.antwoord }] });
  Object.assign(proef, beantwoord);

  await openZaak(w, nieuw.id);
  await wacht(w, (x) => (document.getElementById('blok-vragen') || { textContent: '' }).textContent.includes(x), 'het antwoord bij de zaak', B.antwoord);
  toets(true, 'werkbank: het antwoord van de ambtenaar staat bij de zaak');
  if (fotos) { await w.evalueer(() => document.getElementById('blok-vragen').scrollIntoView({ block: 'center' })); await foto(w, 'b-2-werkbank-antwoord'); }
  await besluit(w, proef, nieuw, 'goedgekeurd', GOED, huidig);
  await voor(v);
  await ziet(v, GOED, 'het besluit bij de ambtenaar');
  toets(await v.evalueer(() => document.body.dataset.mag === 'ja' && window.nietHerladen === true), 'vrij: het besluit staat er en de poort is open, zonder herladen');

  // De jurist van de organisatie opent het contract in het scherm "document".
  const j = await tab();
  await ga(j, adres(via, 'document/index.html'));
  await ziet(j, `kenmerk ${huidig}`, 'het document opent op het dossier van de ambtenaar');
  toets(true, 'document: opent op het huidige dossier van de ambtenaar');
  toets(await j.evalueer((x) => document.body.textContent.includes(x), B.eis.titel), 'document: de toegevoegde eis uit het scherm vrij staat in het contract');
  toets(await j.evalueer((n) => document.querySelector('.balk-niveau').textContent.includes('SEAL-' + n), proef.dossier.niveau.geldend), `document: SEAL-${proef.dossier.niveau.geldend}`);
  await klik(j, '[data-a="als-jurist"]');
  await klik(j, '#balk [data-a="form"][data-soort="definitief"]');
  await vul(j, '#f-naam', B.jurist);
  await klik(j, 'form[data-form="definitief"] button[type=submit]');
  await wacht(j, () => document.body.getAttribute('data-stand') === 'definitief', 'het dossier is definitief');
  const definitief = Kern.maakDefinitief(proef.dossier, { wie: B.jurist, rol: 'jurist', wanneer: nu() });
  const einde = Kern.maakDocument(definitief);
  const balk = await j.evalueer(() => document.getElementById('balk').textContent);
  toets(balk.includes(einde.stempel) && balk.includes(`SEAL-${definitief.niveau.geldend}`) && balk.includes('Definitief.'), `document: definitief met stempel "${einde.stempel}"`, balk.slice(0, 200));
  if (fotos) { await j.evalueer(() => window.scrollTo(0, 0)); await foto(j, 'b-3-document-definitief'); }
  const bestand = await download(() => klik(j, '#balk [data-a="word"]'));
  await vergelijkEind(j, huidig, definitief, bestand);
  await voor(v);
  await wacht(v, () => Opslag.leesDossier(Opslag.huidig()).status === 'definitief' && /definitief/i.test(document.getElementById('kop-contract').innerText), 'vrij ziet het definitieve contract');
  toets((await stand(v)).huidig === huidig, 'vrij: het contract is definitief en nog steeds het huidige dossier');
  await dossierInWerkbank(w, huidig, definitief);
}

// ------------------------------------------------------------------------------------------ keten C: stap voor stap ↔ werkbank
const C = { wie: 'R. Jansen', voorbeeld: 'bag-purmerend',
  eis: { titel: 'Kaartlaag in de huisstijl van de gemeente', tekst: 'Leverancier levert de kaartlagen in de huisstijl van de gemeente.' },
  reden: 'Onze inwoners herkennen de huisstijl.',
  afwijzing: 'Dit is een wens en geen eis die u kunt toetsen.' };
async function ketenC({ via, tab, fotos }) {
  const s = await tab(), w = await tab();
  await gaSchoon(s, adres(via, 'stap-voor-stap/index.html'));
  await ga(w, adres(via, 'werkbank/index.html'));
  const invoer = N.voorbeelden.find((x) => x.id === C.voorbeeld).invoer;
  const op = (scherm) => wacht(s, (x) => document.body.getAttribute('data-scherm') === x, `scherm ${scherm}`, scherm);
  const verder = () => klik(s, '#scherm button[type=submit]');

  await op('start'); await klikTekst(s, '#scherm button[type=submit]', 'Beginnen');
  await op('vraag/over');
  await vul(s, '#wie', C.wie);
  await vul(s, '#organisatie', invoer.organisatie);
  await vul(s, '#naam', invoer.naam);
  await vul(s, '#omschrijving', invoer.omschrijving);
  await verder(); await op('vraag/soort');
  await klik(s, `#soort-${invoer.tendersoort}`);
  await verder(); await op('vraag/gegevens');
  for (const [id, a] of Object.entries(invoer.gegevens)) if (a !== 'nee') await klik(s, `#${a === 'ja' ? 'g' : 'w'}-${id}`);
  await verder(); await op('vraag/opdracht');
  for (const id of invoer.scope.leveringsmodel) await klik(s, `#model-${id}`);
  await vul(s, '#applicaties', String(invoer.scope.applicaties));
  await verder(); await op('vraag/toegang');
  await klik(s, `#toegang-${invoer.scope.toegangLeverancier}`);
  await verder(); await op('controleer');
  await verder(); await op('niveau');
  await verder(); await op('eisen');
  await klik(s, 'a[href="#/toevoegen"]'); await op('toevoegen');
  await vul(s, '#eistitel', C.eis.titel);
  await vul(s, '#eistekstveld', C.eis.tekst);
  await klik(s, '#redenSoort-tenderspecifiek');
  await vul(s, '#reden', C.reden);
  await verder(); await op('eisen');
  await verder(); await op('kantoor');
  await klik(s, '#scherm button[value=insturen]');
  await ziet(s, 'Wacht op een besluit');

  const door = ambtenaar(C.wie);
  let d = Kern.beginDossier({ organisatie: invoer.organisatie, naam: invoer.naam, omschrijving: invoer.omschrijving }, door, { id: 'proef-c' });
  d = Kern.wijzigInvoer(d, { tendersoort: invoer.tendersoort }, door);
  d = Kern.wijzigInvoer(d, { gegevens: invoer.gegevens }, door);
  d = Kern.wijzigInvoer(d, { scope: { leveringsmodel: invoer.scope.leveringsmodel, applicaties: invoer.scope.applicaties } }, door);
  d = Kern.wijzigInvoer(d, { scope: { toegangLeverancier: invoer.scope.toegangLeverancier, toegangOnderbouwing: '' } }, door);
  d = Kern.pasWijzigingToe(d, { soort: 'toevoegen', redenSoort: 'tenderspecifiek', reden: C.reden, door, eis: { titel: C.eis.titel, tekst: [C.eis.tekst], bron: '' } });
  const proef = Kern.stuurNaarKantoor(null, { dossier: d, door });

  const huidig = (await stand(s)).huidig;
  await s.evalueer(() => { window.nietHerladen = true; });
  const open = await wachtrij(w, proef);
  const nieuw = open.find((z) => z.soort === 'eis-toevoegen');
  await besluit(w, proef, nieuw, 'afgewezen', C.afwijzing, huidig);
  for (const zaak of open.filter((z) => z !== nieuw)) await besluit(w, proef, zaak, 'goedgekeurd', GOED, huidig);

  await voor(s);
  await ziet(s, 'Besloten: afgewezen', 'de afwijzing in stap voor stap');
  await ziet(s, `${JURIST_KANTOOR}: ${C.afwijzing}`, 'de reden van de afwijzing');
  toets(await s.evalueer(() => window.nietHerladen === true), 'stap voor stap: de afwijzing en de reden staan er, zonder herladen');
  if (fotos) { await s.evalueer(() => document.querySelector('#zaken [data-zaak="eis-toevoegen"]').scrollIntoView({ block: 'center' })); await foto(s, 'c-1-stap-voor-stap-afgewezen'); }
  await klik(s, '#scherm a[href="#/sjabloon"]'); await op('sjabloon');
  await klik(s, '#kruimels a[href="#/eisen"]'); await op('eisen');
  const eisen = await s.evalueer((titel) => ({ geldt: Array.from(document.querySelectorAll('.onderwerp li[data-eis]')).map((li) => li.textContent).some((t) => t.includes(titel)),
    aantal: document.querySelectorAll('.onderwerp li[data-eis]').length, telling: document.getElementById('telling').textContent, wijzigingen: (document.getElementById('wijzigingen') || { textContent: '' }).textContent }), C.eis.titel);
  toets(!eisen.geldt && eisen.aantal === eisKoppen(proef.dossier).length && eisen.telling === Kern.maakDocument(proef.dossier).tellingen.zin && eisen.wijzigingen.includes('Status: Afgewezen'),
    `stap voor stap: de afgewezen eis telt niet mee (${eisen.aantal} eisen, "${eisen.telling}")`, eisen);

  // De jurist van de organisatie maakt het dossier definitief in de tab Dossiers van de werkbank.
  await dossierInWerkbank(w, huidig, proef.dossier);
  await klik(w, '#knop-definitief');
  await wacht(w, (id) => Opslag.leesDossier(id).status === 'definitief', 'het dossier is definitief', huidig);
  const definitief = Kern.maakDefinitief(proef.dossier, { wie: 'D. Jurist (voorbeeld)', rol: 'jurist', functie: 'jurist van de organisatie', wanneer: nu() });
  await dossierInWerkbank(w, huidig, definitief);
  if (fotos) { await w.evalueer(() => { const r = document.getElementById('rol'); if (r) r.scrollTop = 0; }); await foto(w, 'c-2-werkbank-definitief'); }
  const bestand = await download(() => klik(w, '#knop-word'));
  await vergelijkEind(w, huidig, definitief, bestand);
  toets((await stand(w)).huidig === huidig, 'definitief maken in de werkbank verandert het huidige dossier niet');
  await voor(s);
  await klik(s, '#kruimels a[href="#/sjabloon"]');
  await ziet(s, 'Uw contractsjabloon is definitief');
  toets(await s.evalueer((x) => document.body.innerText.includes(x) && window.nietHerladen === true, Kern.maakDocument(definitief).tellingen.zin), 'stap voor stap: de ambtenaar ziet het definitieve sjabloon, zonder herladen');
}

// ------------------------------------------------------------------------------------------ draaien
async function ronde(naam, doe, { via = 'server', breedte = 1280, hoogte = 800, fotos = false } = {}) {
  keten = `${naam}, ${via}, ${breedte}×${hoogte}`;
  console.log(`\n== keten ${keten}`);
  const tabs = [];
  const tab = async () => { const t = await Tab.nieuw(cdp, breedte, hoogte); await t.minderBeweging(); tabs.push(t); return t; };
  try { await doe({ via, tab, fotos }); } catch (e) { toets(false, 'de keten kwam tot het eind', e.message); }
  const fouten = tabs.flatMap((t) => t.fouten);
  toets(!fouten.length, 'geen consolefouten in een van de tabbladen', fouten.slice(0, 3));
  for (const t of tabs) { await voor(t); if (await t.teBreed()) toets(false, 'niet zijwaarts schuiven', await t.evalueer(() => location.pathname + location.hash)); await t.sluit(); }
}

const { cdp: verbinding, stop } = await startChrome();
cdp = verbinding;
const server = await startServer(WORTEL);
basisHttp = server.basis;
downloadMap = await fs.mkdtemp(path.join(os.tmpdir(), 'doorloop-rollen-'));
try {
  await cdp.stuur('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: downloadMap });
  const doe = (letter) => !GEKOZEN.length || GEKOZEN.includes(letter);
  if (doe('A')) {
    await ronde('A', ketenA, { fotos: true });
    await ronde('A', ketenA, { via: 'file' });
    await ronde('A', ketenA, { breedte: 390, hoogte: 844 });
    await ronde('A', ketenA, { via: 'file', breedte: 390, hoogte: 844 });
  }
  if (doe('B')) await ronde('B', ketenB, { fotos: true });
  if (doe('C')) await ronde('C', ketenC, { fotos: true });
} finally {
  await stop();
  await server.stop();
  await fs.rm(downloadMap, { recursive: true, force: true });
}
console.log(`\n${goedAantal} PASS, ${mis.length} FAIL`);
for (const m of mis) console.log('  FAIL ' + m);
process.exit(mis.length ? 1 : 0);
