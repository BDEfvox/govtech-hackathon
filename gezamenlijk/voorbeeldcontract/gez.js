// Voorbeeldcontract gezamenlijke inkoop met drie percelen (SEAL 2, 3, 4), huisstijl Den Haag.
const { chromium } = require('playwright'); const fs = require('fs');
const geis = JSON.parse(fs.readFileSync('/tmp/geis.json', 'utf8'));
const UIT = process.argv[2] || '/tmp/gez';
fs.mkdirSync(UIT, { recursive: true });
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  p.on('pageerror', e => console.log('FOUT', e.message));
  await p.goto('file:///home/claude/repo/demo/dist/index.html#voorbeeld=zaaksysteem');
  await p.waitForSelector('.e-rapport', { state: 'attached', timeout: 20000 }); await p.waitForTimeout(800);
  const d = await p.evaluate((geis) => {
    const s = CS.app.state, ER = CS.eisenRapport;
    const NAAM = 'Zaaksysteem regio Haaglanden';
    const PERC = [
      { n: 1, niveau: 2, titel: 'Meldingen openbare ruimte', deeln: 'Gemeente Den Haag, Gemeente Delft, Gemeente Zoetermeer', K: 2, D: 2,
        waarom: 'Meldingen over de openbare ruimte (losse stoeptegel, zwerfafval). Naam en contactgegevens van de melder, geen BSN of bijzondere persoonsgegevens (D2). Een week zonder is op te vangen (K2).' },
      { n: 2, niveau: 3, titel: 'Zaken en vergunningen', deeln: 'Gemeente Den Haag, Gemeente Delft, Gemeente Zoetermeer', K: 2, D: 3,
        waarom: 'Vergunningen en zaken van inwoners en bedrijven, met BSN in bulk (D3). Een week zonder is op te vangen (K2). Gedeelde classificatie van de applicatiefamilie zaaksysteem.' },
      { n: 3, niveau: 4, titel: 'Veilig Thuis', deeln: 'Veilig Thuis Haaglanden', K: 3, D: 4,
        waarom: 'Meldingen over huiselijk geweld met afgeschermde adressen: uitlekken kan levensgevaar opleveren (D4). Afwijking van de gedeelde classificatie, vastgesteld door de privacy officer van Veilig Thuis (rol).' }];
    const voorstel = CS.tenderNiveau.voorstel(s).eis;
    const per = {};
    PERC.forEach(pc => {
      if (pc.niveau === voorstel) CS.tenderNiveau.wisKeuze(s);
      else s.niveauKeuze = { niveau: pc.niveau, reden: 'Perceel ' + pc.n + ' van de gezamenlijke inkoop: ' + pc.waarom, wie: 'Penvoerder Gemeente Den Haag (rol)', datum: '2026-12-10' };
      const doc = new DOMParser().parseFromString('<div>' + ER.inhoudVoor(s, 'schoon') + '</div>', 'text/html');
      const lijst = []; let hfd = '';
      doc.body.firstChild.querySelectorAll('h3, .r-artikel').forEach(el => {
        if (el.tagName === 'H3') { hfd = el.textContent; return; }
        const kop = el.querySelector('.r-artkop strong');
        const sleutel = el.textContent.replace(/Artikel \d+:/, '').replace(/\b\d+\.\d+\b/g, '').replace(/SEAL[- ]?(niveau )?\d/gi, 'SEAL-x').replace(/\s+/g, ' ').trim();
        lijst.push({ id: el.id.replace('r-art-', ''), hfd, el, sleutel, kop });
      });
      per[pc.n] = lijst;
    });
    CS.tenderNiveau.wisKeuze(s);
    // Algemeen = in alle drie percelen met precies dezelfde tekst.
    const tel = {}; PERC.forEach(pc => per[pc.n].forEach(a => { tel[a.id + '|' + a.sleutel] = (tel[a.id + '|' + a.sleutel] || 0) + 1; }));
    const alg = a => tel[a.id + '|' + a.sleutel] === PERC.length;
    const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const gArt = e => { const el = document.createElement('div'); el.className = 'r-artikel';
      el.innerHTML = '<p class="r-artkop"><strong>Artikel 1: ' + esc(e.titel) + '</strong></p><table class="r-leden"><tr><td class="r-lidnr">1.1</td><td>' + esc(e.tekst) + '</td></tr></table>';
      return { id: e.id, hfd: 'Samen inkopen', el, kop: el.querySelector('strong') }; };
    function deel(arts, prefix) {
      let h = '', hfd = null, nr = 0;
      arts.forEach(a => {
        if (a.hfd !== hfd) { hfd = a.hfd; h += '<h3>' + esc(hfd) + '</h3>'; }
        const c = a.el.cloneNode(true), k = c.querySelector('.r-artkop strong');
        if (prefix === '') c.querySelectorAll('td').forEach(td => { if (!td.classList.contains('r-lidnr')) td.textContent = td.textContent.replace(/SEAL-niveau \d/g, 'het SEAL-niveau van het perceel').replace(/SEAL-\d/g, 'het SEAL-niveau van het perceel'); });
        if (k && /^Artikel \d+:/.test(k.textContent)) {
          const nn = prefix + (++nr);
          k.textContent = k.textContent.replace(/^Artikel \d+:/, 'Artikel ' + nn + ':');
          c.querySelectorAll('td.r-lidnr').forEach(td => { td.textContent = td.textContent.replace(/^\d+\./, nn + '.'); });
        }
        c.querySelectorAll('em').forEach(x => x.remove());
        h += c.outerHTML;
      });
      return { h, nr };
    }
    const basis = per[2];
    const algArts = basis.filter(alg).concat(geis.filter(e => Number(e.vanaf_niveau) <= 2).map(gArt));
    const A = deel(algArts, '');
    const percHtml = PERC.map(pc => {
      const eigen = per[pc.n].filter(a => !alg(a)).concat(geis.filter(e => Number(e.vanaf_niveau) > 2 && pc.niveau >= Number(e.vanaf_niveau)).map(gArt));
      const r = deel(eigen, 'P' + pc.n + '.');
      pc.aantal = r.nr; pc.totaal = per[pc.n].length;
      return { pc, h: r.h };
    });
    const hs = ER.huisstijl(s), wie = 'Gemeente Den Haag';
    const p = (t, bold) => ({ soort: 'p', runs: [{ t, b: !!bold }] });
    const niveauZin = 'de opdracht is verdeeld in drie percelen naar beschermingsniveau van het EU Cloud Sovereignty Framework: perceel 1 op SEAL-niveau 2, perceel 2 op SEAL-niveau 3 en perceel 3 op SEAL-niveau 4 (Aanbestedingswet 2012 art. 1.5 lid 3), omdat een gedeelde omgeving zo sterk is als de zwakste schakel en geen deelnemer hoeft te betalen voor een niveau dat hij niet nodig heeft;';
    const om = CS.contractOpmaak.voor(hs.naam, { wie, kort: 'Den Haag', naam: NAAM, datum: new Date().toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' }),
      kenmerk: CS.contractOpmaak.kenmerk('Den Haag', NAAM, 2026), niveauZin, tekstSz: Math.round(hs.zet.grootte * 2), voorwaarden: String(hs.voorwaarden || '').replace(/\.$/, ''),
      demoRegel: 'Demo: nagebouwd sjabloon van een hackathonteam, geen document van de gemeente Den Haag. Verzonnen scenario.' });
    const kopRij = ['Perceel', 'Omvang', 'Deelnemers', 'Niveau', 'Artikelen'].map(t => ({ runs: [{ t, b: true }], kop: true }));
    const rijen = [kopRij].concat(PERC.map(pc => [String(pc.n), pc.titel, pc.deeln.replace(/Gemeente /g, ''), 'K' + pc.K + ', D' + pc.D + ': SEAL-' + pc.niveau, 'Deel A (' + A.nr + ') + ' + pc.aantal].map(t => ({ runs: [{ t }] }))));
    const blokken = [{ soort: 'logo', hoogte: 2.4 }].concat(om.voor, [
      p('Gezamenlijke inkoop. Gemeente Den Haag treedt op als penvoerder, mede namens de gemeenten Delft en Zoetermeer en Veilig Thuis Haaglanden (Aanbestedingswet 2012 art. 2.11a). Elke deelnemer neemt alleen af binnen het perceel waarvoor hij in de aankondiging staat.', false),
      { soort: 'pagina' }, { soort: 'h2', runs: [{ t: 'Percelen' }] },
      p('De opdracht bestaat uit drie percelen. Per perceel geldt het hoogste beschermingsniveau van de deelnemers in dat perceel. Een Leverancier kan op één of meer percelen inschrijven; per perceel wordt afzonderlijk gegund.'),
      { soort: 'tabel', rijen },
      p('Deel A geldt voor alle percelen. Deel B bevat per perceel de artikelen die bij het beschermingsniveau van dat perceel horen; die gaan voor als zij strenger zijn dan Deel A of de algemene voorwaarden.'),
      { soort: 'pagina' }, { soort: 'h1', runs: [{ t: 'Deel A. Bepalingen voor alle percelen' }] }],
      CS.docx.vanHtml(A.h));
    percHtml.forEach(({ pc, h }) => {
      blokken.push({ soort: 'pagina' }, { soort: 'h1', runs: [{ t: 'Deel B, perceel ' + pc.n + ': ' + pc.titel + ' (SEAL-' + pc.niveau + ')' }] },
        { soort: 'tabel', rijen: [['Deelnemers', pc.deeln], ['Kritikaliteit', 'K' + pc.K], ['Gegevens', 'D' + pc.D], ['Beschermingsniveau', 'SEAL-' + pc.niveau + ' (hoogste van K en D; SEAL-2 is de ondergrens)'], ['Onderbouwing', pc.waarom]].map(r => r.map((t, i) => ({ runs: [{ t, b: i === 0 }] }))) },
        p('Naast Deel A gelden voor dit perceel de volgende ' + pc.aantal + ' artikelen.'));
      blokken.push(...CS.docx.vanHtml(h));
    });
    blokken.push({ soort: 'pagina' }, ...om.na, { soort: 'klein', runs: [{ t: 'Opmaak nagebouwd naar: ' + om.bron.label + ', ' + om.bron.url + '. Perceelindeling volgens bonus C3 (map gezamenlijk/, regels G-ZWAKSTE-SCHAKEL en G-PERCELEN).' }] });
    const u = CS.docx.maak({ titel: 'Overeenkomst ' + NAAM, organisatie: wie, logo: hs.logo, zet: hs.zet, voorbladMidden: true, watermerk: true, kopLinks: om.kopLinks, kopRegel2: om.kopRegel2,
      kleur: hs.kleur, kleur2: hs.kleur2, lettertype: hs.font, lettertypeKop: hs.font, voetregels: om.voetregels, status: 'Concept', demo: true, blokken });
    let t = ''; for (let i = 0; i < u.length; i += 8192) t += String.fromCharCode.apply(null, u.subarray(i, i + 8192));
    return { b64: btoa(t), alg: A.nr, perc: PERC.map(pc => [pc.n, pc.niveau, pc.aantal, pc.totaal]) };
  }, geis);
  fs.writeFileSync(UIT + '/contract-zaaksysteem-haaglanden-3-percelen.docx', Buffer.from(d.b64, 'base64'));
  console.log('algemeen', d.alg, 'percelen', JSON.stringify(d.perc));
  await b.close();
})();
