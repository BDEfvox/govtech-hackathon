// Meet de drie ruwe ideeën met dezelfde standaardtaak: organisatie, soort inkoop, zes antwoorden over gegevens,
// daarna de eisen en de reden waarom het contract nog een concept is. Telt klikken, toetsaanslagen en leeswerk.
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { startChrome, Tab } from '../chrome.mjs';
import * as Kern from '../../../kern/voorlopig-node.js';

const HIER = path.dirname(fileURLToPath(import.meta.url));
const FOTOS = path.join(HIER, '..', 'schermfotos');
const verwacht = Kern.beginDossier({ organisatie: 'Gemeente Voorbeeld', tendersoort: 'ict-zaak', naam: 'Zaaksysteem en workflow',
  gegevens: { openbaar: 'nee', persoonsgegevens: 'ja', identificatienummer: 'ja', bijzonder: 'nee', levensgevaar: 'nee', staatsgeheim: 'nee' } },
  { wie: 'Ambtenaar', rol: 'ambtenaar', wanneer: '2026-12-10T09:00:00.000Z' }, { id: 'ruw' });
const verwachtGekozen = verwacht.eisen.filter((e) => e.status === 'gekozen').length;

const IDEEEN = {
  zin: async (t) => { await t.klik('[data-gegeven=persoonsgegevens]'); await t.lees(); await t.klik('[data-gegeven=identificatienummer]'); await t.lees(); await t.klik('#rest-niet'); },
  peil: async (t) => { await t.klik('[data-gegeven=persoonsgegevens]'); await t.lees(); await t.klik('[data-gegeven=identificatienummer]'); await t.lees(); await t.klik('#rest-niet'); },
  strengste: async (t) => {
    for (const [id, keus] of [['openbaar', 'nee'], ['persoonsgegevens', 'ja'], ['identificatienummer', 'ja'], ['bijzonder', 'nee'], ['levensgevaar', 'nee'], ['staatsgeheim', 'nee']]) {
      await t.klik(`[data-gegeven=${id}][data-keus=${keus}]`); await t.lees();
    }
  },
};

const { cdp, stop } = await startChrome();
const uitkomsten = [];
try {
  for (const [naam, gegevens] of Object.entries(IDEEEN)) {
    const t = await Tab.nieuw(cdp, 1280, 800);
    await t.ga(pathToFileURL(path.join(HIER, naam + '.html')).href);
    await t.lees();
    await t.foto(path.join(FOTOS, `ruw-${naam}-begin.png`));
    await t.klik('#organisatie'); await t.typ('Gemeente Voorbeeld'); await t.toets('Tab'); await t.lees();
    await t.klik('#soort'); await t.typ('zaak'); await t.lees(); await t.klik('[data-soort=ict-zaak]'); await t.lees();
    await gegevens(t); await t.lees();
    const totNiveau = { klikken: t.klikken, toetsen: t.toetsen, woorden: t.woorden() };
    for (const s of await t.evalueer(() => Array.from(document.querySelectorAll('summary')).map((_, i) => i))) {
      await t.evalueer((i) => document.querySelectorAll('summary')[i].setAttribute('data-nr', i), s);
      await t.klik(`summary[data-nr="${s}"]`); await t.lees();
    }
    const stand = await t.evalueer(() => ({ niveau: document.body.dataset.niveau, gekozen: document.body.dataset.gekozen, voorlopig: document.body.dataset.voorlopig }));
    await t.evalueer(() => { document.querySelectorAll('details').forEach((d) => { d.open = false; }); window.scrollTo(0, 0); });
    await t.foto(path.join(FOTOS, `ruw-${naam}.png`));
    uitkomsten.push({ idee: naam, schermen: 1, toestanden: t.toestanden, klikkenTotNiveau: totNiveau.klikken, toetsenTotNiveau: totNiveau.toetsen, woordenTotNiveau: totNiveau.woorden,
      klikken: t.klikken, toetsen: t.toetsen, woorden: t.woorden(), klopt: Number(stand.niveau) === verwacht.niveau.eis && Number(stand.gekozen) === verwachtGekozen && stand.voorlopig === 'nee', fouten: t.fouten.length });
    if (t.fouten.length) console.log(naam, 'consolefouten:', t.fouten);
    await t.sluit();
  }
} finally { await stop(); }
console.table(uitkomsten);
process.exit(uitkomsten.every((u) => u.klopt && !u.fouten) ? 0 : 1);
