// Eisenset, rapport en Word-contract voor de site van 9 december (synthese met main).
// Eisen: CS.selectie (141 eisen, zelfde regels als contracten/regels/selecteer.py). Niveau: CS.tenderNiveau (matrix K x D).
// Bijlagen voor de bonuspunten: C6 register (CS.register), C5 landingszones en C1 open source (CS.bijlagen),
// C2 volwassenheidsmodel (contracten/volwassenheid/domeinen.yaml), C3 gezamenlijke inkoop.
// Huisstijl alleen in het eindproduct; nagebouwd, zonder logo en met een demoregel.
// Vaste regels, geen taalmodel. Concept, opgesteld met behulp van AI; niet getoetst door een jurist. Geen juridisch advies.
(function (root) {
  var CS = root.CS = root.CS || {};
  function lijst(x) { return Array.isArray(x) ? x : []; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function eersteZin(t) { t = String(t || ''); var m = /^(.{20,220}?[.!?])(\s|$)/.exec(t); return m ? m[1] : t.slice(0, 220); }

  // ---------------------------------------------------------------- organisatie en huisstijl
  function aankoop(state) { return (state && state.aankoop) || {}; }
  function groepVan(state) { return aankoop(state).organisatieGroep || ''; }
  function orgKort(state) { return String(aankoop(state).organisatie || '').replace(/^(Gemeente|Provincie|Waterschap)\s+/i, '').replace(/\s*\(.*\)\s*$/, '').trim(); }
  function opdrachtgever(state) {
    var o = String(aankoop(state).organisatie || '').replace(/\s*\(.*\)\s*$/, '').trim();
    if (!o) return 'de opdrachtgever';
    if (groepVan(state) === 'gemeente' && !/^Gemeente /i.test(o)) return 'Gemeente ' + o;
    return o;
  }
  // Kleuren en letter gemeten op de eigen website van de gemeente (10 dec 2026), overgenomen uit PR 40.
  var HUISSTIJL = {
    'Den Haag': { kleur: '1160A0', kleur2: '1C8641', font: 'TheSans', web: 'TheSans, Arial, sans-serif',
      adres: 'zetelende te 2511 BT Den Haag aan het Spui 70', vertegenwoordiger: 'daartoe aangewezen door de burgemeester of door het college van burgemeester en wethouders',
      voorwaarden: 'GIBIT 2023 (volgens denhaag.nl de voorwaarden voor alle ICT-opdrachten; controleer of inmiddels GIBIT 2025 geldt)' },
    'Amsterdam': { kleur: '004699', kleur2: 'EC0000', font: 'Amsterdam Sans', web: '"Amsterdam Sans", Arial, sans-serif',
      adres: 'gevestigd te 1011 PN Amsterdam aan het Amstel 1', vertegenwoordiger: 'daartoe gemandateerd door het college van burgemeester en wethouders' },
    'Purmerend': { kleur: '00365F', kleur2: '007C57', font: 'Cantarell', web: 'Cantarell, Arial, sans-serif' }
  };
  function huisstijl(state) {
    var h = HUISSTIJL[orgKort(state)] || {};
    return { eigen: !!HUISSTIJL[orgKort(state)], kleur: h.kleur || '154273', kleur2: h.kleur2 || h.kleur || '154273', font: h.font || 'Calibri', web: h.web || '',
      adres: h.adres || 'gevestigd te [INVULLEN: adres]', vertegenwoordiger: h.vertegenwoordiger || 'daartoe bevoegd',
      voorwaarden: h.voorwaarden || (groepVan(state) === 'gemeente' ? 'GIBIT (controleer de geldende versie)' : 'ARBIT (controleer de geldende versie)') };
  }
  function demoRegel(state) { return 'Demo: nagebouwd sjabloon van een hackathonteam, geen document van ' + opdrachtgever(state).replace(/^Gemeente/, 'de gemeente') + '.'; }

  // ---------------------------------------------------------------- eisen
  var EIS = null;
  function eisVan(id) {
    if (!EIS) { EIS = {}; lijst((CS.selectieregels || {}).eisen).forEach(function (e) { EIS[e.id] = e; }); }
    return EIS[id] || null;
  }
  function tenderLabel(state) {
    var id = aankoop(state).tender;
    var t = lijst(CS.tendersoorten).filter(function (x) { return x.id === id; })[0];
    return t ? t.label : (aankoop(state).naam || 'uw inkoop');
  }
  // Eén selectie voor scherm, afdruk, Word en export.
  function selectie(state) {
    var v = CS.tenderNiveau && CS.tenderNiveau.voorstel(state);
    if (!v || !CS.selectie) return null;
    var toegestaan = lijst(((CS.selectieregels || {}).selectie || {}).datasoorten);
    var ds = CS.tenderNiveau.soorten(state).filter(function (d) { return toegestaan.indexOf(d) >= 0; });
    var t = aankoop(state).tender;
    var r;
    try { r = CS.selectie.selecteer({ niveau: v.eis, tender: t && t !== 'anders' ? [t] : [], datasoorten: ds }); } catch (e) { return null; }
    var eisen = lijst(r.gekozen).map(function (g) {
      var e = eisVan(g.id) || {};
      return { id: g.id, titel: g.titel, hoofdstuk: e.hoofdstuk || 'Overig', reden: g.reden || e.reden || '', bron: g.bron || e.bron || '',
        wettelijk: !!g.wettelijk_altijd, kern: !!g.kern, tekst: lijst(e.tekst) };
    });
    return { niveau: v, ruw: r, eisen: eisen, afvallers: lijst(r.afvallers).filter(function (a) { return a.zichtbaar; }), alleAfvallers: lijst(r.afvallers) };
  }
  function hoofdstukken(eisen) {
    var volg = [], per = {};
    eisen.forEach(function (e) { if (!per[e.hoofdstuk]) { per[e.hoofdstuk] = []; volg.push(e.hoofdstuk); } per[e.hoofdstuk].push(e); });
    return volg.map(function (h) { return { naam: h, eisen: per[h] }; });
  }

  // ---------------------------------------------------------------- bonus
  // C2: drie domeinen van het DACC Volwassenheidsmodel (openbaar bekend); koppeling aan eis-ids en klassen zijn aannames van het team.
  var VOLWASSEN = {
    verwacht: { 2: 'midden', 3: 'hoog', 4: 'hoog' },
    domeinen: [
      { naam: 'Strategie en bedrijfsvoering', eisen: ['exitplan-1', 'exitplan-3', 'bijlage-f', 'backup', 'beschikbaarheid', 'groeipad-seal', 'soc-continuiteit-zorg', 'ict-escrow'],
        advies: 'Leg vóór gunning vast wie het exitplan bezit en oefent; plan de jaarlijkse herijking in de eigen jaarcyclus.' },
      { naam: 'Technologie', eisen: ['exit-portabiliteit', 'ict-exit-data-act', 'ict-open-standaarden', 'dataoverdracht', 'locatie-1', 'locatie-2', 'locatie-4', 'versleuteling-2', 'versleuteling-3', 'soc-istandaarden'],
        advies: 'Toets bij de oplevering of een proefexport echt in te lezen is bij een ander pakket of in eigen beheer.' },
      { naam: 'Leveranciersmanagement', eisen: ['subverwerkers-1', 'subverwerkers-2', 'ict-subverwerkers', 'bijlage-d', 'keten-3', 'keten-4', 'ketenafhankelijkheid-laag', 'zeggenschap', 'jurisdictie-2', 'jurisdictie-3', 'buitenlandse-bevelen', 'sanctiebestendigheid', 'audit-1', 'audit-2', 'audit-4', 'bewijs-actueel', 'combinatievorming'],
        advies: 'Wijs een contractmanager aan die de meldingen over subverwerkers, zeggenschap en bewijs echt leest en opvolgt.' }
    ]
  };
  // C3: eisen die ertoe doen als meerdere organisaties samen inkopen of één dienst delen.
  var SAMEN = /exit|portabiliteit|dataoverdracht|combinatievorming|percelen|subverwerk|zeggenschap|open-standaard/;

  function register(state, s) {
    if (!CS.register) return null;
    try {
      return CS.register.rapportages(CS.register.maak({
        context: { organisatie: opdrachtgever(state), tendersoort: aankoop(state).tender, naam: aankoop(state).naam || tenderLabel(state) },
        profiel: { niveau: s.niveau.eis, voorstel: s.niveau.eis, onderbouwing: '' },
        eisen: s.eisen.map(function (e) { return { id: e.id, regel: 'gekozen', eis: e.titel, bron: e.bron, reden: e.reden }; }),
        kantoor: [], nu: '2026-12-10T00:00:00Z'
      }));
    } catch (e) { return null; }
  }

  var BETEKENIS = {
    2: 'De gegevens en het beheer vallen onder Europees recht. Een partij van buiten Europa kan de dienst niet volledig beheersen.',
    3: 'Gegevens, sleutels en beheer zijn in Europese handen. Een buitenlandse overheid kan de leverancier niet dwingen om erbij te komen of de dienst uit te zetten.',
    4: 'De hele dienst, van techniek tot beheer, is in Europese handen en blijft werken als de verbinding met landen buiten Europa wegvalt.'
  };
  var SOORTLABEL = { openbaar: 'Openbare gegevens', wettelijk: 'Door wet gebonden gegevens', persoonsgegevens: 'Persoonsgegevens',
    identificatienummer: 'BSN of ander identificatienummer', bijzonder: 'Bijzondere persoonsgegevens', staatsgeheim: 'Staatsgeheimen' };

  // ---------------------------------------------------------------- rapport (scherm, print en Word)
  function html(state, metTekst) {
    var s = selectie(state);
    if (!s) return '';
    var v = s.niveau, hs = huisstijl(state);
    var datum = new Date().toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' });
    var h = '<article class="e-rapport" style="--accent:#' + hs.kleur + ';--accent2:#' + hs.kleur2 + (hs.web ? ';font-family:' + esc(hs.web) : '') + '">' +
      '<header class="r-kop"><div class="r-org"><span class="r-logovak">[logo]</span> ' + esc(opdrachtgever(state)) + '</div><div class="r-stempel concept">Concept</div></header>' +
      '<h1>Beschermingsniveau en eisen</h1><p class="r-sub">' + esc(aankoop(state).naam || tenderLabel(state)) + ' &middot; ' + esc(datum) + '</p>' +
      '<section class="r-uitkomst"><div class="r-getal"><small>SEAL</small>' + v.eis + '</div><div><p><strong>Uw contract vraagt SEAL-niveau ' + v.eis + '.</strong>' +
      (v.streef > v.eis ? ' Een aanbieder die SEAL-' + v.streef + ' haalt, krijgt extra punten bij de gunning.' : '') + '</p><p>' + esc(BETEKENIS[v.eis] || '') + '</p>' +
      '<p><strong>' + s.eisen.length + ' eisen</strong> in het contract, ' + s.alleAfvallers.length + ' eisen uit de bibliotheek van ' + (s.eisen.length + s.alleAfvallers.length) + ' vallen af met een reden.</p></div></section>' +
      '<h2>1. Waarom dit niveau</h2><ul>' + lijst(v.uitleg).map(function (u) { return '<li>' + esc(u) + '</li>'; }).join('') + '</ul>' +
      '<table class="r-tabel"><tr><th>Soort inkoop</th><td>' + esc(tenderLabel(state)) + '</td></tr><tr><th>Gegevens</th><td>' +
      esc(CS.tenderNiveau.soorten(state).map(function (d) { return SOORTLABEL[d] || d; }).join(', ') || 'geen gegevens opgegeven') + '</td></tr>' +
      '<tr><th>Matrix</th><td>Kritikaliteit K' + v.K + ', gegevens D' + v.D + '. De hoogste telt; SEAL-2 is de ondergrens.</td></tr></table>' +
      '<p class="r-klein">Niet hoger dan nodig: een hoger niveau kost geld en sluit aanbieders uit. Daarom kiezen wij het niveau dat bij deze inkoop past, niet standaard het hoogste.</p>';
    var zones = ((CS.bijlagen || {}).landingszones || {}).perNiveau || {};
    var past = lijst(zones[v.eis]).filter(function (z) { return z.uitkomst === 'ja'; });
    if (past.length) {
      h += '<h2>2. Welke oplossingen passen</h2><p>Soorten oplossingen die bij SEAL-' + v.eis + ' passen zonder uitzonderingsbesluit (landingsplaatsen per SVB-profiel):</p><ul>' +
        past.map(function (z) { return '<li>' + esc(z.naam) + '</li>'; }).join('') + '</ul>' +
        '<p class="r-klein">Dit gaat over soorten aanbieders, niet over een merk. Past geen enkele aanbieder alleen, dan mag een combinatie of consortium inschrijven.</p>';
    }
    h += '<h2>3. De eisen (' + s.eisen.length + ')</h2>' + hoofdstukken(s.eisen).map(function (g) {
      return '<h3>' + esc(g.naam) + '</h3><ol class="r-eisen">' + g.eisen.map(function (e) {
        return '<li><strong>' + esc(e.titel) + '</strong>' + (e.wettelijk ? ' <em>(wettelijk verplicht)</em>' : '') +
          (metTekst ? e.tekst.map(function (p) { return '<p>' + esc(String(p).replace(/\{\{\s*opdrachtgever\s*\}\}/g, opdrachtgever(state))) + '</p>'; }).join('') : '<br><span class="r-klein">' + esc(eersteZin(e.reden)) + '</span>') +
          (e.bron ? '<br><span class="r-klein r-bron">Bron: ' + esc(e.bron) + '</span>' : '') + '</li>';
      }).join('') + '</ol>';
    }).join('');
    if (s.afvallers.length) {
      var GROEP = { 'vervangen': 'Vervangen door een strengere variant van dezelfde eis', 'hoger-niveau': 'Pas nodig bij een hoger SEAL-niveau' }, per = {}, volg = [];
      s.afvallers.forEach(function (a) { var g = a.groep || 'overig'; if (!per[g]) { per[g] = []; volg.push(g); } per[g].push(a); });
      h += '<h2>4. Eisen die voor deze tender niet gelden (' + s.afvallers.length + ')</h2><p class="r-klein">Elke weglating heeft een reden. Eisen die alleen bij een andere soort inkoop horen (' +
        (s.alleAfvallers.length - s.afvallers.length) + ') staan in de export, met reden.</p>' +
        volg.map(function (g) {
          return '<h3>' + esc(GROEP[g] || (g.charAt(0).toUpperCase() + g.slice(1).replace(/-/g, ' '))) + '</h3><ul class="r-afvallers">' +
            per[g].map(function (a) { return '<li><strong>' + esc(a.titel) + '.</strong> <span class="r-klein">' + esc(a.reden || '') + '</span></li>'; }).join('') + '</ul>';
        }).join('');
    }
    var reg = register(state, s);
    if (reg && CS.register.KADERS) {
      h += '<h2>Bijlage A. Eén keer vastleggen, per wet verantwoorden</h2><p class="r-klein">Dezelfde vastlegging dient voor elke verantwoording. Of een wet voor uw organisatie geldt, beoordeelt de jurist.</p><table class="r-tabel r-rijen"><tr><th>Kader</th><th>Eisen</th><th>Geldt</th></tr>' +
        CS.register.KADERS.map(function (kd) {
          var a = (reg[kd.id] || {}).aantallen || {};
          return '<tr><td>' + esc(kd.titel) + '</td><td>' + (a.maatregel || 0) + '</td><td>' + esc(kd.geldt) + '</td></tr>';
        }).join('') + '</table>';
    }
    var gekozen = {}; s.eisen.forEach(function (e) { gekozen[e.id] = true; });
    h += '<h2>Bijlage B. Koppeling met het Volwassenheidsmodel Digitale Autonomie</h2><p class="r-klein">Het model van het DACC kijkt naar het proces; deze eisen gaan over het systeem. Een proces dat op SEAL-' + v.eis +
      ' leunt, heeft per domein minstens volwassenheid "' + (VOLWASSEN.verwacht[v.eis] || 'midden') + '" nodig (aanname van het team).</p><table class="r-tabel r-rijen"><tr><th>Domein</th><th>Eisen in dit contract</th><th>Advies voor de organisatie</th></tr>' +
      VOLWASSEN.domeinen.map(function (d) {
        var n = d.eisen.filter(function (id) { return gekozen[id]; }).length;
        return '<tr><td>' + esc(d.naam) + '</td><td>' + n + '</td><td>' + esc(d.advies) + '</td></tr>';
      }).join('') + '</table>';
    var samen = s.eisen.filter(function (e) { return SAMEN.test(e.id); });
    h += '<h2>Bijlage C. Samen inkopen met andere organisaties</h2><p class="r-klein">Kopen meerdere organisaties samen in, stel dan het niveau één keer vast met de onboarding (meerdere beoordelaars, overeenstemming, één indeling). Het hoogste niveau van de deelnemers telt. Deze eisen regelen dat elke deelnemer zelf kan uitstappen en de keten kan zien:</p><ul class="r-klein">' +
      samen.map(function (e) { return '<li>' + esc(e.titel) + '</li>'; }).join('') + '</ul>';
    var lv = (CS.bijlagen || {}).levensvatbaarheid;
    if (lv) h += '<h2>Bijlage D. Overweegt u open source?</h2><p class="r-klein">Toets dan of het project levensvatbaar is. Vaste drempels, aanname van het team:</p><ul class="r-klein">' +
      lijst(lv.regels).map(function (r) { return '<li><strong>' + esc(r.naam) + '.</strong> ' + esc(r.waarom) + '</li>'; }).join('') + '</ul>';
    h += '<footer class="r-voet"><p><strong>Verantwoordelijk:</strong> ______________________ (naam, functie). Handtekening: ______________________</p>' +
      '<p>Dit rapport is gemaakt met vaste rekenregels. Geen taalmodel beslist over niveau of eisen; de regels staan leesbaar in contracten/regels/selectie.yaml en seal-formule/matrix-k-d.yaml. De eisen zijn een voorstel van het team en nog niet getoetst door een jurist. Geen juridisch advies.</p><p class="r-demo">' + esc(demoRegel(state)) + '</p></footer></article>';
    return h;
  }

  // ---------------------------------------------------------------- Word-contract in huisstijl (CS.docx uit PR 40)
  function docxBytes(state) {
    var s = selectie(state); if (!s || !CS.docx) return null;
    var hs = huisstijl(state), wie = opdrachtgever(state), naam = aankoop(state).naam || tenderLabel(state);
    var p = function (t, b) { return { soort: 'p', runs: [{ t: t, b: !!b }] }; };
    var voor = ['Concept Overeenkomst ' + naam, '[INVULLEN: looptijd]', wie, '-', '[Leverancier]'].map(function (r, i) {
      return { soort: 'voorblad', voor: i === 0 ? 2400 : 0, runs: [{ t: r, b: i === 0, sz: i === 0 ? 48 : 28, kleur: i === 0 ? hs.kleur : '333333' }] };
    });
    voor.push({ soort: 'voorblad', voor: 2400, runs: [{ t: demoRegel(state), sz: 18, kleur: '888888' }] }, { soort: 'pagina' },
      { soort: 'h2', runs: [{ t: 'Partijen' }] },
      p('1. ' + wie + ', ' + hs.adres + ', te dezen rechtsgeldig vertegenwoordigd door [INVULLEN: functie, naam], ' + hs.vertegenwoordiger + ', hierna te noemen: Opdrachtgever;'),
      p('2. [INVULLEN: volledige statutaire naam Leverancier], statutair gevestigd te [INVULLEN: plaats], ingeschreven bij de Kamer van Koophandel onder nummer [INVULLEN], hierna te noemen: Leverancier;'),
      p('Op deze overeenkomst zijn van toepassing: ' + hs.voorwaarden + '. De eisen hieronder gaan voor als zij strenger zijn.'),
      p('Beschermingsniveau: SEAL ' + s.niveau.eis + '. De onderbouwing en de volledige eisen staan hieronder.', true), { soort: 'pagina' });
    var na = [{ soort: 'h2', runs: [{ t: 'Ondertekening' }] }, p('Aldus overeengekomen en in tweevoud ondertekend,'),
      p(orgKort(state) + ', [datum]          [Plaats], [datum]'), p('[functie en naam ondertekenaar]          [naam en functie Leverancier]')];
    return CS.docx.maak({ titel: 'Overeenkomst ' + naam, organisatie: wie, kleur: hs.kleur, kleur2: hs.kleur2, lettertype: hs.font,
      logoVak: '[logo]', voetregels: ['Paraaf Opdrachtgever:            Paraaf Leverancier:', demoRegel(state)], status: 'Concept', demo: true,
      blokken: voor.concat(CS.docx.vanHtml(html(state, true)), na) });
  }

  function slug(state) { return String(aankoop(state).naam || 'tender').toLowerCase().replace(/^voorbeeld:\s*/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'tender'; }
  // In de artifact-viewer gaat een download via claude.use('downloads'); daarbuiten via een gewone link.
  function linkDownload(inhoud, type, naam) {
    var blob = new Blob([inhoud], { type: type });
    var url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = naam; a.style.display = 'none';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 500);
  }
  function download(inhoud, type, naam) {
    if (root.claude && typeof root.claude.use === 'function') {
      root.claude.use('downloads').then(function (d) {
        if (!d) { linkDownload(inhoud, type, naam); return; }
        var data = typeof inhoud === 'string' ? inhoud : new Blob([inhoud], { type: type });
        return d.save({ filename: naam, data: data }).catch(function () { /* geweigerd door de gebruiker */ });
      }, function () { linkDownload(inhoud, type, naam); });
      return naam;
    }
    linkDownload(inhoud, type, naam);
    return naam;
  }
  function downloadWord(state) { var b = docxBytes(state); return b ? download(b, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'contract-' + slug(state) + '.docx') : null; }
  function downloadCsv(state) { var s = selectie(state); return s ? download('﻿' + CS.selectie.exportCsv(s.ruw), 'text/csv', 'eisenset-' + slug(state) + '.csv') : null; }
  function downloadJson(state) { var s = selectie(state); return s ? download(CS.selectie.exportJson(s.ruw), 'application/json', 'eisenset-' + slug(state) + '.json') : null; }

  // Blok op het scherm Resultaat.
  function blok(state) {
    var s = selectie(state);
    if (!s) return '';
    return '<h2 class="tussenkop">Uw eisen voor deze tender</h2>' +
      '<div class="melding melding--succes"><p>' + s.eisen.length + ' eisen passen bij SEAL-' + s.niveau.eis + ' en bij wat u inkoopt. Elke eis heeft een bron. ' +
      s.alleAfvallers.length + ' eisen vallen af, elk met een reden.</p></div>' +
      '<div class="knoppenrij print-verberg">' +
      (CS.docx ? '<button type="button" class="knop knop--primair" data-actie="er-word">Download het contract (Word)</button>' : '') +
      '<button type="button" class="knop knop--secundair" data-actie="er-print">Print het rapport</button>' +
      '<button type="button" class="knop knop--secundair" data-actie="er-csv">Eisenset als CSV</button>' +
      '<button type="button" class="knop knop--secundair" data-actie="er-json">Eisenset als JSON</button></div>' +
      '<details class="uitklap er-uitklap" open><summary>Rapport: niveau, eisen, bronnen en verantwoording</summary><div class="uitklap__inhoud">' + html(state, false) + '</div></details>';
  }

  // Knoppen; app.js geeft geen eigen afhandeling voor deze acties.
  function koppel(el, state) {
    el.addEventListener('click', function (e) {
      var k = e.target && e.target.closest ? e.target.closest('[data-actie^="er-"]') : null;
      if (!k) return;
      var a = k.getAttribute('data-actie');
      if (a === 'er-word') downloadWord(state);
      else if (a === 'er-csv') downloadCsv(state);
      else if (a === 'er-json') downloadJson(state);
      else if (a === 'er-print') {
        var d = el.querySelector('.er-uitklap'); if (d) d.open = true;
        document.body.classList.add('print-rapport');
        try { root.print(); } catch (x) { /* print geweigerd in een kader */ }
        setTimeout(function () { document.body.classList.remove('print-rapport'); }, 500);
      }
    });
  }

  CS.eisenRapport = { selectie: selectie, html: html, blok: blok, koppel: koppel, docxBytes: docxBytes, huisstijl: huisstijl, opdrachtgever: opdrachtgever };
  if (typeof module !== 'undefined' && module.exports) module.exports = CS.eisenRapport;
})(typeof globalThis !== 'undefined' ? globalThis : this);
