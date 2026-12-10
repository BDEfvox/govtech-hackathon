// Tijdelijk: snelle rooktest tijdens het bouwen.
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { startChrome, Tab } from './chrome.mjs';
const HIER = path.dirname(fileURLToPath(import.meta.url));
const UIT = process.argv[2];
const { cdp, stop } = await startChrome();
try {
  for (const [b, h] of [[1280, 800], [390, 844]]) {
    const t = await Tab.nieuw(cdp, b, h);
    await t.minderBeweging(); await t.gaSchoon(pathToFileURL(path.join(HIER, 'index.html')).href);
    await t.foto(path.join(UIT, `a-begin-${b}.png`));
    await t.typ('zaak'); await t.foto(path.join(UIT, `b-zoek-${b}.png`));
    await t.toets('Enter'); await t.typ('Gemeente Voorbeeld'); await t.toets('Enter');
    await t.foto(path.join(UIT, `c-gegevens-${b}.png`), { volledig: true });
    await t.klik('#g-persoonsgegevens-ja'); await t.klik('#g-identificatienummer-ja');
    await t.foto(path.join(UIT, `d-half-${b}.png`), { volledig: true });
    await t.klik('#rest-niet');
    await t.foto(path.join(UIT, `e-zes-${b}.png`), { volledig: true });
    await t.klik('#kop-niveau'); await t.klik('#berekening summary'); await t.foto(path.join(UIT, `f-niveau-${b}.png`), { volledig: true });
    await t.klik('#kop-eisen'); await t.klik('#eis-helpdesk'); await t.foto(path.join(UIT, `g-eisen-${b}.png`), { volledig: true, maxHoogte: 1800 });
    await t.klik('#tab-niet'); await t.foto(path.join(UIT, `h-niet-${b}.png`), { volledig: true, maxHoogte: 1200 });
    await t.klik('#kop-kantoor'); await t.foto(path.join(UIT, `i-kantoor-${b}.png`), { volledig: true });
    await t.klik('#kop-contract'); await t.klik('#bekijk'); await t.foto(path.join(UIT, `j-contract-${b}.png`), { volledig: true, maxHoogte: 2000 });
    console.log(b, 'fouten:', t.fouten, 'te breed:', await t.teBreed(), 'stand:', await t.evalueer(() => ({ ...document.body.dataset })));
    await t.sluit();
  }
} finally { await stop(); }
