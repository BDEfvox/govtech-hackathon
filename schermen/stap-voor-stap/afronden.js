// Het Kantoor (wat ligt er, wat vraagt het), de eindpagina en het document.
// Dit scherm speelt het Kantoor niet na: besluiten komen van de werkbank, via de gedeelde opslag.
(function () {
  'use strict';
  var Kern = window.Kern, Opslag = window.Opslag, S = window.Stap, P = S.paginas, esc = S.esc, vind = S.vind;

  var ZAAK = { 'eis-toevoegen': 'Nieuwe eis beoordelen', 'eis-weghalen': 'Eis weghalen', 'eis-wijzigen': 'Eis wijzigen', 'niveau-verlagen': 'Lager niveau', rechtmatigheid: 'Zijn de eisen rechtmatig?', 'ter-kennisname': 'Eis weggehaald' };
  var WERKBANK = '<p><a class="linkactie" id="werkbank" href="../werkbank/index.html">Open de werkbank van het Kantoor</a></p>';
  function openVraag(z) { return (z.vragen || []).filter(function (v) { return !v.antwoord; })[0]; }

  // Wat er van dit dossier bij het Kantoor ligt, ook een verzamelzaak die een ander dossier instuurde.
  function zaken(d, kantoor) {
    return kantoor.zaken.filter(function (z) {
      return z.herkomst.dossierId === d.id || (z.status === 'open' && d.eisen.some(function (e) { return e.rechtmatigheid.zaakId === z.id; }));
    });
  }
  function over(d, z) {
    if (z.voorstel.eis) return '<p>' + esc(z.voorstel.eis.titel) + '</p>';
    var titels = z.voorstel.eisIds.map(function (id) { var e = vind(d.eisen, id); return e ? e.titel : id; });
    if (!titels.length) return '';
    if (z.soort !== 'rechtmatigheid') return '<p>' + esc(titels.join(', ')) + '</p>';
    return '<details id="zaak-' + esc(z.id) + '"><summary>Welke eisen?</summary><ul>' + titels.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></details>';
  }
  function zaakStatus(z) {
    if (z.status === 'ingetrokken') return 'Ingetrokken';
    if (z.status === 'besloten') return 'Besloten: ' + z.besluit.uitkomst;
    if (openVraag(z)) return 'Het Kantoor heeft een vraag';
    return z.soort === 'ter-kennisname' ? 'Ter kennisname' : 'Wacht op een besluit';
  }
  function zaakRij(d, z, metStatus) {
    return '<li data-zaak="' + esc(z.soort) + '"><h3>' + esc(ZAAK[z.soort] || z.soort) + (metStatus ? '<span class="label">' + esc(zaakStatus(z)) + '</span>' : '') + '</h3>' +
      over(d, z) + '<p class="zacht">' + (z.soort === 'rechtmatigheid' ? '' : 'Reden: ') + esc(z.voorstel.reden) + '</p>' +
      (z.status === 'besloten' && metStatus ? '<p>' + esc(z.besluit.door.wie) + ': ' + esc(z.besluit.reden) + '</p>' : '') + '</li>';
  }

  // Wat zou er nu naar het Kantoor gaan? De kern is zuiver: proberen verandert niets.
  function zending(d) {
    var kantoor = Opslag.leesKantoor();
    var uit = Kern.stuurNaarKantoor(kantoor, { dossier: d, door: S.door() });
    return uit.dossier === d ? null : { uit: uit, nieuw: uit.kantoor.zaken.slice(kantoor.zaken.length) };
  }

  function vraagBlok(v, nr) {
    return '<div class="vraagblok" data-zaakid="' + esc(v.zaakId) + '"><p><strong>' + esc(v.door.wie) + ' vraagt:</strong> ' + esc(v.vraag) + '</p>' +
      S.veld('antwoord-' + v.zaakId, 'Uw antwoord', '', { regels: 3, hint: 'In gewone woorden. Het komt in het logboek.' }) +
      '<p><button type="submit" class="knop knop--primair" value="' + esc(v.zaakId) + '">Verstuur antwoord' + (nr ? ' ' + (nr + 1) : '') + '</button></p></div>';
  }

  function voorbeeldBlok(kantoor) {
    if (kantoor.voorbeeld) {
      var z = kantoor.zaken[0];
      return '<div class="voorbeeld" id="isvoorbeeld"><p><span class="label">voorbeeld</span> Dit is een voorbeeld-Kantoor.</p><details class="begrip" id="voorbeelduitleg"><summary>Wie besloot er?</summary><p>' + esc(z.besluit.door.wie) + ': ' + esc(z.besluit.reden) + '</p></details></div>';
    }
    if (kantoor.zaken.length || Object.keys(kantoor.bibliotheek).length) return '';
    return '<div class="voorbeeld"><p><span class="label">voorbeeld</span> Geen jurist bij de hand? Voor een demo kan een voorbeeld-Kantoor de eisen beoordelen. Dat is geen echt oordeel.</p>' +
      '<p><button type="button" class="knop knop--klein" id="voorbeeldkantoor">Gebruik het voorbeeld-Kantoor</button></p></div>';
  }

  P.kantoor = function () {
    var eerst = S.eerst();
    if (eerst) return eerst;
    var d = S.dossier(), kantoor = Opslag.leesKantoor(), vast = S.vast();
    var vragen = d.kantoorvragen || [], z = vast ? null : zending(d), ligt = zaken(d, kantoor);
    var wacht = d.eisen.some(function (e) { return e.status === 'gekozen' && e.rechtmatigheid.status !== 'rechtmatig'; });
    var kop = vragen.length ? 'Het Kantoor heeft een vraag'
      : z && !ligt.length && !d.eisen.some(function (e) { return e.status === 'gekozen' && e.rechtmatigheid.status === 'rechtmatig'; }) ? 'Het Kantoor heeft deze eisen nog niet beoordeeld'
      : 'Het Kantoor';
    return {
      titel: kop, stap: 4, terug: 'eisen',
      html: S.begrippen(['kantoor', 'rechtmatig']) +
        vragen.map(vraagBlok).join('') +
        (z ? '<section id="insturen"><h2>' + (ligt.length ? 'Nog niet ingestuurd' : 'Dit gaat naar het Kantoor') + '</h2>' +
          (z.nieuw.length ? '<ul class="eisen">' + z.nieuw.map(function (x) { return zaakRij(d, x, false); }).join('') + '</ul>' : '<p>Er komt geen nieuwe zaak bij; de stand bij het Kantoor wordt bijgewerkt.</p>') +
          '<p><button type="submit" class="knop' + (vragen.length ? '' : ' knop--primair') + '" value="insturen">Zet in de wachtrij van het Kantoor</button></p></section>' : '') +
        (ligt.length ? '<h2>Wat er bij het Kantoor ligt</h2><p class="zacht">Kenmerk: ' + esc(d.id) + '</p><ul class="eisen" id="zaken">' + ligt.map(function (x) { return zaakRij(d, x, true); }).join('') + '</ul>'
          : !z ? '<p>' + (wacht ? 'Er ligt niets van dit dossier bij het Kantoor.' : 'Alle eisen die gelden zijn beoordeeld.') + '</p>' : '') +
        voorbeeldBlok(kantoor) + WERKBANK +
        '<div class="knoppenrij"><a class="knop' + (z || vragen.length ? '' : ' knop--primair') + '" href="#/sjabloon">Bekijk het contractsjabloon</a></div>',
      na: function (f) {
        var knop = f.querySelector('#voorbeeldkantoor');
        if (knop) knop.addEventListener('click', function () {
          if (Opslag.leesKantoor().zaken.length) { S.ga('kantoor'); return; }
          Opslag.zetVoorbeeldKantoor(S.nu());
          var voor = S.dossier();
          S.verwerk();
          S.ga('kantoor', 'Het voorbeeld-Kantoor staat klaar. ' + Kern.verschil(voor, S.dossier()).zin);
        });
      },
      verder: function (f, wie) {
        var actie = wie && wie.value;
        if (!actie) return;
        try {
          if (actie === 'insturen') {
            var vers = Kern.stuurNaarKantoor(Opslag.leesKantoor(), { dossier: S.dossier(), door: S.door() });
            Opslag.schrijfKantoor(vers.kantoor);
            S.zet(vers.dossier);
            S.ga('kantoor', 'Ingestuurd. U ziet hier wat het Kantoor beslist.');
            return;
          }
          var veld = 'antwoord-' + actie, antwoord = S.waarde(f, veld);
          if (!antwoord) { S.toonFouten([{ veld: veld, tekst: 'Schrijf uw antwoord op' }]); return; }
          try {
            var uit = Kern.stuurNaarKantoor(Opslag.leesKantoor(), { dossier: S.dossier(), door: S.door(), antwoorden: [{ zaakId: actie, antwoord: antwoord }] });
          } catch (e) {
            if (e.code !== 'reden-verplicht') throw e;
            S.toonFouten([{ veld: veld, tekst: e.message }]);
            return;
          }
          Opslag.schrijfKantoor(uit.kantoor);
          S.zet(uit.dossier);
          S.verwerk();
          S.ga('kantoor', 'Uw antwoord is naar het Kantoor gestuurd.');
        } catch (e) { S.toonFouten([{ veld: 'scherm', tekst: e.message }]); }
      }
    };
  };

  // ================================================================= de eindpagina
  var AANZET = { ambtenaar: 'U bent nu aan zet.', kantoor: 'Het Kantoor is nu aan zet.', niemand: 'Niemand hoeft nog iets te doen.' };
  function doen(reden) {
    var naar = null, tekst = '';
    if (reden.code === 'weet-ik-niet' || reden.code === 'invoer-onvolledig') { naar = 'vraag/' + S.vraagVan(reden.details && reden.details.veld) + '?terug=sjabloon'; tekst = 'Pas uw antwoord aan'; }
    else if (reden.code === 'wacht-op-kantoor' || reden.code === 'eis-niet-rechtmatig' || reden.code === 'vraag-van-kantoor') {
      naar = 'kantoor';
      tekst = reden.code === 'vraag-van-kantoor' ? 'Beantwoord de vraag' : 'Naar het Kantoor';
    }
    return naar ? ' <a href="#/' + naar + '">' + tekst + '</a>' : '';
  }

  S.download = function (vorm) {
    var bestand = Kern.exporteer(Kern.maakDocument(S.dossier()), vorm);
    var url = URL.createObjectURL(new Blob([bestand.inhoud], { type: typeof bestand.inhoud === 'string' ? bestand.mime + ';charset=utf-8' : bestand.mime }));
    var a = document.createElement('a');
    a.href = url;
    a.download = bestand.naam;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  };

  P.sjabloon = function () {
    var eerst = S.eerst();
    if (eerst) return eerst;
    var d = S.dossier(), doc = Kern.maakDocument(d, { delen: [] }), vast = S.vast();
    var blokkeert = d.poort.redenen.filter(function (x) { return x.blokkeert; }), letOp = d.poort.redenen.filter(function (x) { return !x.blokkeert; });
    var kantoor = Opslag.leesKantoor();
    return {
      titel: vast ? 'Uw contractsjabloon is definitief' : d.poort.mag ? 'Uw sjabloon kan definitief worden' : 'Uw contractsjabloon is een concept', stap: 5, terug: 'kantoor',
      html: '<p><span class="stempel">' + esc(doc.stempel) + '</span></p><p id="doctitel"><strong>' + esc(doc.titel) + '</strong></p>' + S.telling(doc.tellingen) +
        (kantoor.voorbeeld ? '<p><span class="label">voorbeeld</span> De beoordeling komt van het voorbeeld-Kantoor, niet van een echte jurist.</p>' : '') +
        '<p><button type="button" class="knop knop--primair" data-vorm="docx">Download als Word (.docx)</button></p>' +
        '<p><a class="linkactie" href="#/document">Lees en print het sjabloon</a></p>' +
        '<details class="begrip" id="vormen"><summary>Andere bestandsvormen</summary><p class="rijtje"><button type="button" class="knop knop--klein" data-vorm="html">Webpagina</button> <button type="button" class="knop knop--klein" data-vorm="markdown">Tekst (Markdown)</button> <button type="button" class="knop knop--klein" data-vorm="csv">Eisenlijst (CSV)</button> <button type="button" class="knop knop--klein" data-vorm="json">Gegevens (JSON)</button></p></details>' +
        (blokkeert.length ? '<h2>Waarom nog niet definitief</h2><p id="aanzet">' + AANZET[d.poort.aanZet] + '</p><ul id="blokkades" class="eisen">' + blokkeert.map(function (x) { return '<li data-code="' + x.code + '"><span class="reden">' + esc(x.tekst) + '</span>' + doen(x) + '</li>'; }).join('') + '</ul>' : '') +
        (!vast && d.poort.mag ? '<h2>Definitief maken</h2><p>Niets houdt het meer tegen. Na deze stap kunt u niets meer wijzigen.</p><p><button type="submit" class="knop" value="definitief">Maak definitief</button></p>' : '') +
        (letOp.length ? '<details id="ooknog"><summary>Houdt niet tegen, wel nog doen</summary><ul>' + letOp.map(function (x) { return '<li>' + esc(x.tekst) + '</li>'; }).join('') + '</ul></details>' : '') +
        S.begrippen(['definitief']) + '<p class="zacht">Kenmerk: <strong>' + esc(doc.kenmerk) + '</strong>. U vindt dit dossier terug op de beginpagina.</p>',
      na: function (f) {
        f.querySelectorAll('[data-vorm]').forEach(function (k) { k.addEventListener('click', function () { S.download(k.dataset.vorm); }); });
      },
      verder: function (f, wie) {
        if (!wie || wie.value !== 'definitief') return;
        try { S.zet(Kern.maakDefinitief(S.dossier(), S.door())); S.ga('sjabloon', 'Het dossier is definitief.'); }
        catch (e) { S.toonFouten([{ veld: 'scherm', tekst: e.message }]); }
      }
    };
  };

  // ================================================================= het document
  function blok(b) {
    if (b.soort === 'kop') return '<h3>' + esc(b.tekst) + '</h3>';
    if (b.soort === 'alinea') return '<p>' + esc(b.tekst) + '</p>';
    if (b.soort === 'melding') return '<div class="melding' + (b.ernst === 'info' ? '' : ' melding--let-op') + '"><p><strong>' + (b.ernst === 'blokkeert' ? 'Houdt definitief tegen:' : 'Let op:') + '</strong> ' + esc(b.tekst) + '</p></div>';
    if (b.soort === 'lijst') return b.punten.length ? '<ul>' + b.punten.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul>' : '';
    if (b.soort === 'tabel') {
      if (!b.rijen.length) return '<p>Geen.</p>';
      return '<div class="tabelwrap" tabindex="0" role="region" aria-label="Tabel"><table><thead><tr>' + b.kolommen.map(function (k) { return '<th scope="col">' + esc(k) + '</th>'; }).join('') + '</tr></thead><tbody>' +
        b.rijen.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
    }
    var e = b.eis;
    return '<article data-eis="' + esc(e.id) + '"><h3>' + esc(e.nummer + ' ' + e.titel) + (e.markering ? '<span class="label">' + esc(e.markering) + '</span>' : '') + '</h3><ol>' +
      e.leden.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ol><p class="zacht">Bron: ' + esc(e.bron) + '</p>' +
      (e.voetnoten.length ? '<ul class="zacht">' + e.voetnoten.map(function (v) { return '<li>' + esc(v) + '</li>'; }).join('') + '</ul>' : '') + '</article>';
  }

  P.document = function () {
    var eerst = S.eerst();
    if (eerst) return eerst;
    var doc = Kern.maakDocument(S.dossier());
    return {
      titel: doc.titel, stap: 5, terug: 'sjabloon',
      html: '<p><span class="stempel">' + esc(doc.stempel) + '</span> Kenmerk ' + esc(doc.kenmerk) + '</p><p class="niet-printen rijtje"><button type="button" class="knop knop--primair" data-vorm="docx">Download als Word (.docx)</button> <button type="button" class="knop" id="print">Print of bewaar als PDF</button></p>' +
        '<div class="document">' + doc.delen.map(function (deel) { return '<section data-deel="' + deel.soort + '"><h2>' + esc(deel.titel) + '</h2>' + deel.blokken.map(blok).join('') + '</section>'; }).join('') +
        '<p class="zacht">' + esc(doc.voetnoot) + '</p></div>',
      na: function (f) {
        f.querySelector('#print').addEventListener('click', function () { window.print(); });
        f.querySelector('[data-vorm]').addEventListener('click', function () { S.download('docx'); });
      }
    };
  };

  S.start();
})();
