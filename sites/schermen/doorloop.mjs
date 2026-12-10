// Doorloop van de ingang (sites/schermen/index.html) in headless Chrome, via file:// en via een server, op 1280 en 390 breed.
// Controleert: geen consolefouten, niets te breed, elke link wijst naar een bestaand scherm, en de stand die de
// pagina toont klopt met wat er in de gedeelde opslag staat (leeg, voorbeeld-Kantoor, een dossier, opnieuw beginnen).
//   node sites/schermen/doorloop.mjs [--fotos]
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { startChrome, startServer, Tab } from './gedeeld/chrome.mjs';

const HIER = path.dirname(fileURLToPath(import.meta.url)), WORTEL = path.resolve(HIER, '..', '..');
const FOTOS = process.argv.includes('--fotos');
let fouten = 0, controles = 0;
function controleer(waar, wat) { controles++; if (!waar) { fouten++; console.log('  FOUT: ' + wat); } }

const { cdp, stop } = await startChrome();
const server = await startServer(WORTEL);
try {
  for (const [soort, adres] of [['bestand', pathToFileURL(path.join(HIER, 'index.html')).href], ['server', server.basis + '/sites/schermen/index.html']]) {
    for (const [breedte, hoogte] of [[1280, 800], [390, 844]]) {
      const t = await Tab.nieuw(cdp, breedte, hoogte), waar = soort + ' ' + breedte + ': ';
      await t.gaSchoon(adres);
      const stand = () => t.evalueer(() => document.getElementById('stand').textContent);
      controleer(/Nog geen dossier/.test(await stand()) && /nog niets beoordeeld/.test(await stand()), waar + 'lege stand staat er');
      controleer(!(await t.teBreed()), waar + 'pagina past in de breedte');

      const links = await t.evalueer(() => [...document.querySelectorAll('main a[href]')].map((a) => a.getAttribute('href')));
      controleer(links.length === 7, waar + 'zeven ingangen (' + links.length + ')');
      for (const l of links) controleer(existsSync(path.join(HIER, l.split('#')[0])), waar + 'link bestaat: ' + l);
      if (FOTOS && soort === 'bestand') await t.foto(path.join(HIER, 'schermfotos', 'ingang-' + breedte + '.png'), { volledig: true });

      await t.klik('#knop-voorbeeld');
      controleer(/voorbeeld-Kantoor/.test(await stand()) && /1 besluit/.test(await stand()), waar + 'voorbeeld-Kantoor staat in de stand');
      controleer(await t.evalueer(() => !document.getElementById('knop-voorbeeld') && Opslag.leesKantoor().voorbeeld === true), waar + 'het Kantoor in de opslag is als voorbeeld gemerkt');

      // Een dossier dat een scherm bewaart, staat hier in de lijst en is het dossier waarmee u verder gaat.
      await t.evalueer(() => {
        const d = Kern.beginDossier({ naam: 'Zaaksysteem', tendersoort: Kern.naslag().tendersoorten[0].id }, { wie: 'A. Voorbeeld', rol: 'ambtenaar', wanneer: new Date().toISOString() }, { id: 'proef-1' });
        Opslag.schrijfDossier(d); window.dispatchEvent(new Event('focus'));
      });
      controleer(/^1 dossier\./.test(await stand()), waar + 'één dossier in de stand');
      controleer(await t.evalueer(() => { const r = document.querySelectorAll('#dossiers input[type=radio]'); return r.length === 1 && r[0].checked && /Zaaksysteem/.test(document.getElementById('dossiers').textContent); }), waar + 'het dossier staat in de lijst en is gekozen');

      await t.klik('#knop-opnieuw');
      controleer(await t.evalueer(() => Opslag.dossiers().length === 1 && !!document.getElementById('knop-toch-niet')), waar + 'opnieuw beginnen vraagt eerst om bevestiging');
      await t.klik('#knop-opnieuw');
      controleer(/Nog geen dossier/.test(await stand()) && await t.evalueer(() => Opslag.dossiers().length === 0 && Opslag.leesKantoor().zaken.length === 0), waar + 'na bevestigen is alles weg');
      controleer(t.fouten.length === 0, waar + 'geen consolefouten: ' + t.fouten.join(' | '));
      await t.sluit();
    }
  }
} finally { await server.stop(); await stop(); }
console.log(fouten ? 'GEFAALD: ' + fouten + ' van ' + controles + ' controles' : 'ok: ' + controles + ' controles, ingang via bestand en server, 1280 en 390');
process.exit(fouten ? 1 : 0);
