// dist/ambtenaar.html in een echte browser (Playwright): geen consolefouten, de vier stappen, foutmeldingen, besluit inlezen, aanvraag en .docx downloaden.
// Eerst bouwen: cd site && python3 bouw.py. Zonder Playwright of zonder dist wordt de test overgeslagen (exitcode 0).
var fs = require('fs'), os = require('os'), path = require('path');
var pagina = path.join(__dirname, '..', 'dist', 'ambtenaar.html'), pw;
try { pw = require('playwright'); } catch (e) { console.log('(playwright niet beschikbaar: overgeslagen)'); process.exit(0); }
if (!fs.existsSync(pagina)) { console.log('(dist/ambtenaar.html ontbreekt: overgeslagen)'); process.exit(0); }
var ok = 0, fout = 0;
function is(w, tekst) { if (w) ok++; else { fout++; console.log('MISLUKT: ' + tekst); } }
(async function () {
  var browser = await pw.chromium.launch(), ctx = await browser.newContext({ acceptDownloads: true }), page = await ctx.newPage(), fouten = [];
  page.on('console', function (m) { if (m.type() === 'error' || m.type() === 'warning') fouten.push(m.type() + ': ' + m.text()); });
  page.on('pageerror', function (e) { fouten.push('pageerror: ' + e.message); });
  page.on('requestfailed', function (r) { fouten.push('request mislukt: ' + r.url().slice(0, 80)); });
  await page.goto('file://' + pagina);
  await page.click('[data-actie="voorbeeld"]');
  await page.click('[data-actie="verder"]');
  is(/Uw beschermingsniveau/.test(await page.textContent('h1')), 'stap 2 bereikt');
  await page.click('[data-actie="verder"]');
  is(/De eisen in uw contract/.test(await page.textContent('h1')), 'stap 3 bereikt');
  var tekst = await page.textContent('#e-main');
  is(/nog niet door het Kantoor getoetst/.test(tekst) && /Eisenset versie/.test(tekst), 'eisenscherm: status en versie');
  is(await page.locator('.e-status--concept').count() > 10, 'eisenscherm: status per eis');
  is(await page.locator('details.e-weglaat').count() === 1 && await page.locator('details.e-weglaat[open]').count() === 0, 'weglatingen staan ingeklapt');
  await page.click('details.e-weglaat summary');
  is(await page.locator('details.e-weglaat li').count() > 10, 'weglatingen met reden uitgeklapt');
  // open vragen
  var vragen = await page.locator('.e-vraag').count();
  is(vragen >= 2, 'open vragen als keuze: ' + vragen);
  var voor = Number((/(\d+) eisen/.exec(await page.textContent('.e-intro')) || [])[1]);
  await page.locator('.e-vraag').first().locator('input[value="nee"]').check();
  var na = Number((/(\d+) eisen/.exec(await page.textContent('.e-intro')) || [])[1]);
  is(na < voor, 'antwoord nee haalt een eis weg (' + voor + ' naar ' + na + ')');
  await page.locator('.e-vraag').first().locator('input[value="onbekend"]').check();
  // reden te kort
  await page.locator('details.e-groep > summary').first().click();
  await page.locator('[data-actie="weg-open"]').first().click();
  await page.fill('#e-reden-e', 'kort');
  await page.click('[data-actie="weg-opslaan"]');
  is(await page.locator('#e-reden-e-fout').count() === 1 && /20 tekens/.test(await page.textContent('#e-reden-e-fout')), 'reden te kort: foutmelding zichtbaar');
  is(await page.inputValue('#e-reden-e') === 'kort', 'getypte tekst blijft staan');
  await page.fill('#e-reden-e', 'Past niet bij onze inkoop van dit zaaksysteem');
  await page.click('[data-actie="weg-opslaan"]');
  is(await page.locator('.e-eisen li.weg, .e-eisen li.wacht').count() === 1, 'eis weggehaald met een goede reden');
  // nieuwe eis
  await page.click('[data-actie="toe-open"]');
  await page.fill('#e-toe-titel', 'Open opslag');
  await page.fill('#e-toe-tekst', 'De leverancier mag de opslag van gegevens uitvoeren buiten de EU, met een rapport.');
  await page.fill('#e-reden-t', 'Dat is goedkoper voor ons');
  await page.click('[data-actie="toe-opslaan"]');
  is(/kan niet worden toegevoegd/.test(await page.textContent('#e-toe-tekst-fout')), 'eis tegen een beschermingseis geweigerd');
  await page.fill('#e-toe-tekst', 'De leverancier levert binnen 30 dagen een testrapport over de back-ups.');
  await page.click('[data-actie="toe-opslaan"]');
  is(await page.locator('li.toe').count() === 1, 'goede nieuwe eis toegevoegd');
  await page.click('[data-actie="verder"]');
  is(/Afronden/.test(await page.textContent('h1')), 'stap 4 bereikt');
  is(await page.locator('[data-actie="definitief"]').count() === 0 && /concept/.test(await page.textContent('#e-main')), 'definitief maken kan niet zolang er blokkades zijn');
  is(await page.locator('[data-actie="word"]').isDisabled(), 'Word eerst na naam');
  await page.fill('#e-wie', 'A. Jansen'); await page.fill('#e-functie', 'inkoper');
  await page.fill('#e-kleur', '#b01c2e');
  // aanvraag
  var dl = page.waitForEvent('download');
  await page.click('[data-actie="kantoor"]');
  var d1 = await dl, f1 = path.join(os.tmpdir(), 'aanvraag-' + process.pid + '.json'); await d1.saveAs(f1);
  var aanvraag = JSON.parse(fs.readFileSync(f1, 'utf8'));
  is(aanvraag.soort === 'kantoor-aanvraag' && aanvraag.versie === 2 && /\|/.test(aanvraag.id) && aanvraag.punten.length === 2 && aanvraag.eisenset_versie === 1, 'aanvraag v2 gedownload met 2 punten');
  // docx
  dl = page.waitForEvent('download');
  await page.click('[data-actie="word"]');
  var d2 = await dl, f2 = path.join(os.tmpdir(), 'rapport-' + process.pid + '.docx'); await d2.saveAs(f2);
  var b = fs.readFileSync(f2);
  is(/\.docx$/.test(d2.suggestedFilename()) && b[0] === 0x50 && b[1] === 0x4b && b.length > 5000, 'docx gedownload: ' + d2.suggestedFilename() + ' ' + b.length + ' bytes');
  // besluit inlezen: een afkeuring en een goedkeuring op de eigen punten
  var besluiten = await page.evaluate(function (a) {
    var vorige = '0'.repeat(64), uit = a.punten.map(function (p, i) {
      var b = { id: 'b' + (i + 1), tijdstip: '2026-12-1' + i + 'T10:00:00Z', jurist: { naam: 'Mr. J. de Vries', rol: 'jurist' }, type: p.type, aanvraagId: a.id, puntId: p.id,
        besluit: p.type === 'weghalen' ? 'afgekeurd' : 'goedgekeurd', reden: p.type === 'weghalen' ? 'Deze eis moet blijven staan.' : 'Akkoord voor deze tender.', bereik: 'tender', vorige_hash: vorige };
      if (p.eisId) b.eisId = p.eisId;
      b.hash = CS.smart.hashVan(b); vorige = b.hash; return b;
    });
    return { soort: 'kantoor-besluiten', versie: 2, datum: '2026-12-12', demo: true, besluiten: uit };
  }, aanvraag);
  var f3 = path.join(os.tmpdir(), 'besluiten-' + process.pid + '.json'); fs.writeFileSync(f3, JSON.stringify(besluiten));
  await page.setInputFiles('#e-besluit', f3);
  await page.waitForSelector('.e-melding[role="status"]');
  is(/2 besluiten ingelezen/.test(await page.textContent('.e-melding[role="status"]')), 'besluiten ingelezen');
  is(/nieuwer \(versie 2\)/.test(await page.textContent('#e-main')), 'melding: eisenset is nieuwer');
  await page.click('[data-actie="terug"]');
  var scherm3 = await page.textContent('#e-main');
  is(/Besluiten van het Kantoor/.test(scherm3) && /Deze eis moet blijven staan\./.test(scherm3) && /Goedgekeurd door Mr\. J\. de Vries, jurist/.test(scherm3), 'eisenscherm toont de besluiten met naam, rol en reden');
  is(await page.locator('.e-eisen li.weg, .e-eisen li.wacht').count() === 0, 'afgekeurd weghalen: eis staat weer in het contract');
  // geknoeid bestand
  besluiten.besluiten[0].reden = 'Aangepast';
  fs.writeFileSync(f3, JSON.stringify(besluiten));
  await page.setInputFiles('#e-besluit', f3);
  await page.waitForFunction(function () { return /klopt niet/.test(document.getElementById('e-main').textContent); });
  is(true, 'geknoeid bestand geweigerd');
  // rapport
  await page.click('[data-actie="verder"]');
  await page.fill('#e-wie', 'A. Jansen');
  await page.click('[data-actie="rapport"]');
  var rap = await page.textContent('.e-rapport');
  is(/Concept/.test(rap) && /Demo/.test(rap) && /Niet in uw contract en waarom/.test(rap) && /Afgekeurd door Mr\. J\. de Vries/.test(rap), 'rapport: concept, demo, weglatingen en besluiten');
  is(await page.evaluate(function () { return getComputedStyle(document.querySelector('.r-org')).color; }) === 'rgb(176, 28, 46)', 'rapport in de kleur van de organisatie');
  // herladen: toestand blijft
  await page.reload();
  is(await page.locator('.e-rapport').count() === 1, 'na herladen staat het rapport er nog');
  is(fouten.length === 0, 'geen consolefouten: ' + fouten.join(' | '));
  // pagina zonder opgeslagen toestand opent zonder fouten
  var schoon = await ctx.newPage(), f = [];
  schoon.on('console', function (m) { if (m.type() === 'error') f.push(m.text()); }); schoon.on('pageerror', function (e) { f.push(e.message); });
  await schoon.goto('file://' + pagina); await schoon.evaluate(function () { localStorage.clear(); }); await schoon.reload();
  is(f.length === 0 && /Waar is uw tender voor/.test(await schoon.textContent('h1')), 'schone start zonder consolefouten');
  await browser.close();
  [f1, f2, f3].forEach(function (x) { try { fs.unlinkSync(x); } catch (e) { /* weg */ } });
  console.log(ok + ' geslaagd, ' + fout + ' mislukt');
  process.exit(fout ? 1 : 0);
})().catch(function (e) { console.log('MISLUKT: ' + (e && e.stack || e)); process.exit(1); });
