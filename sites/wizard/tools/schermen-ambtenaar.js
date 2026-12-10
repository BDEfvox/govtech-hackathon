// Doorklik van de eenvoudige site (dist/ambtenaar.html) met Playwright: maakt de vijf schermen voor de pitch en het rapport als PDF.
// Gebruik: node sites/wizard/tools/schermen-ambtenaar.js $(pwd)/site/dist/ambtenaar.html /map/voor/schermen 2
// Exitcode 1 bij een fout in de pagina.
const { chromium } = require('playwright');
(async () => {
  const [,, url, dir, scale] = process.argv;
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: Number(scale || 1) });
  let fout = 0; p.on('pageerror', e => { fout = 1; console.log('ERR', e.message); }); p.on('console', m => m.type() === 'error' && console.log('CONSOLE', m.text()));
  await p.goto('file://' + url);
  await p.click('[data-actie="voorbeeld"]'); await p.waitForTimeout(300);
  await p.evaluate(() => { document.body.style.zoom = '0.78'; window.scrollTo(0, 0); });
  await p.screenshot({ path: dir + '/tender.png' }); await p.evaluate(() => { document.body.style.zoom = ''; });
  await p.click('[data-actie="verder"]'); await p.waitForTimeout(200);
  await p.screenshot({ path: dir + '/seal.png' });
  await p.click('[data-actie="verder"]'); await p.waitForTimeout(200);
  await p.evaluate(() => { document.querySelector('details[data-h="Afhankelijkheid en markt"]').open = true; });
  await p.click('[data-actie="weg-open"][data-id="percelen-datacompartiment"]'); await p.waitForTimeout(100);
  await p.fill('#e-reden-e', 'De opdracht is te klein om in percelen te knippen; één leverancier beheert alles.');
  await p.click('[data-actie="weg-opslaan"]'); await p.waitForTimeout(100);
  await p.evaluate(() => { document.querySelector('[data-actie="terug-eis"]').closest('li').scrollIntoView({ block: 'center' }); });
  await p.screenshot({ path: dir + '/eisen.png' });
  await p.click('[data-actie="verder"]'); await p.waitForTimeout(100);
  await p.fill('#e-wie', 'M. de Vries'); await p.fill('#e-functie', 'Inkoopadviseur ICT'); await p.waitForTimeout(100);
  await p.evaluate(() => window.scrollTo(0, 330)); await p.screenshot({ path: dir + '/print.png' });
  await p.click('[data-actie="rapport"]'); await p.waitForTimeout(200);
  console.log((await p.innerText('main')).replace(/\s+/g, ' ').slice(0, 300));
  await p.emulateMedia({ media: 'print' });
  await p.pdf({ path: dir + '/rapport.pdf', format: 'A4', printBackground: true, margin: { top: '16mm', bottom: '18mm', left: '16mm', right: '16mm' } });
  await b.close(); process.exit(fout);
})();
