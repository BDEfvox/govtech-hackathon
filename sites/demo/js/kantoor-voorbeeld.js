// Het Kantoor: VOORBEELDDATA voor de demo. Het Kantoor zelf is een concept en wordt niet gebouwd (besluit 10 dec 2026).
// Idee: een centrale groep juristen beoordeelt elk voorstel "fout in het systeem" op rechtmatigheid. Drie mensen scoren
// onafhankelijk; zonder consensus telt de strengste uitkomst (seal-formule/MATRIX-K-D.md, 7b punt 8). Een besluit geldt
// daarna voor iedereen. Niets hieronder is een echte beoordeling: organisaties en besluiten zijn verzonnen.
// Alleen weergave in het rapport (eisenrapport.js, hoofdstuk 5). Dit bestand verandert geen niveau en geen eisenselectie.
(function (root) {
  'use strict';
  var CS = root.CS = root.CS || {};

  var LABEL = 'Voorbeeld. Het Kantoor is een concept; deze beoordelingen zijn verzonnen om te laten zien hoe het zou werken.';
  var STATUS_NIEUW = 'Ontvangen door het Kantoor (voorbeeld): in behandeling. Drie juristen beoordelen het voorstel onafhankelijk; een besluit geldt daarna voor iedereen.';

  // Eerdere voorstellen van andere organisaties, met het besluit van het Kantoor. Verzonnen.
  var BESLUITEN = [
    { datum: '24 november 2026', van: 'Een gemeente', voorstel: 'Weghalen: eis over gegevenslocatie bij de inkoop van kantoormeubilair.',
      besluit: 'goedgekeurd', toelichting: 'Klopt: bij meubilair verwerkt de leverancier geen gegevens. De regel is aangepast; de eis valt voortaan voor iedereen af bij deze soort inkoop.' },
    { datum: '2 december 2026', van: 'Een waterschap', voorstel: 'Toevoegen: verplichte broncode-escrow bij elk zaaksysteem.',
      besluit: 'afgekeurd', toelichting: 'Geen openbare bron schrijft dit voor bij elk zaaksysteem. Mag wel als eis alleen voor deze tender, met reden.' },
    { datum: '8 december 2026', van: 'Een veiligheidsregio', voorstel: 'Meldkamersystemen een klasse hoger voor kritikaliteit (K4 in plaats van K3).',
      besluit: 'in behandeling', toelichting: 'Twee van de drie juristen zijn het eens. Zonder consensus geldt voorlopig de strengste uitkomst.' }
  ];
  var KLEUR = { goedgekeurd: 'Goedgekeurd', afgekeurd: 'Afgekeurd', 'in behandeling': 'In behandeling' };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }

  // HTML voor onder de voorstellen in hoofdstuk 5. aantal: hoeveel eigen voorstellen "fout in het systeem".
  // metVoorbeelden: de eerdere besluiten tonen (alleen op het scherm, niet in print of Word).
  function html(aantal, metVoorbeelden) {
    var h = '<div class="r-kantoor-voorbeeld"><p class="r-klein"><strong>' + esc(LABEL) + '</strong></p>' +
      '<p class="r-klein">' + (aantal === 1 ? 'Uw voorstel' : 'Uw ' + aantal + ' voorstellen') + ': ' + esc(STATUS_NIEUW) + '</p>';
    if (metVoorbeelden) {
      h += '<details class="print-verberg"><summary>Zo beslist het Kantoor (eerdere voorstellen, verzonnen)</summary><ul class="r-afvallers">' +
        BESLUITEN.map(function (b) {
          return '<li><strong>' + esc(KLEUR[b.besluit] || b.besluit) + ':</strong> ' + esc(b.voorstel) +
            '<br><span class="r-klein">' + esc(b.van) + ', ' + esc(b.datum) + '. ' + esc(b.toelichting) + '</span></li>';
        }).join('') + '</ul></details>';
    }
    return h + '</div>';
  }

  CS.kantoorVoorbeeld = { LABEL: LABEL, STATUS_NIEUW: STATUS_NIEUW, BESLUITEN: BESLUITEN, html: html };
})(typeof globalThis !== 'undefined' ? globalThis : this);
