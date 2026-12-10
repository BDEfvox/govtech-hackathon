// Recente TenderNed-tenders als voorbeeld bij de gekozen soort inkoop (dataset uit PR 63, js/recente-tenders.js).
// Toont: de CPV-code die het meest wordt gebruikt (voorstel voor uw tender) en de nieuwste tenders van dezelfde soort,
// eerst van hetzelfde soort organisatie. Alleen ter informatie: het niveau en de eisen hangen er niet van af.
(function (root) {
  var CS = root.CS = root.CS || {};
  var SOORT = { gemeente: ['Gemeente'], ministerie: ['Rijk'], uitvoering: ['Rijk', 'Gemeenschappelijke regeling / uitvoeringsorganisatie'], hogecolleges: ['Rijk'],
    provincie: ['Provincie'], waterschap: ['Waterschap'], samenwerking: ['Gemeenschappelijke regeling / uitvoeringsorganisatie', 'Regionaal of lokaal (niet nader bepaald)'], openbaarlichaam: ['Gemeente'] };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function lijst(id) { return typeof CS.recenteTendersPerSoort === 'function' && id ? CS.recenteTendersPerSoort(id) : []; }
  function cpvTop(l, n) {
    var tel = {}, oms = {};
    l.forEach(function (t) { if (!t.cpv) return; tel[t.cpv] = (tel[t.cpv] || 0) + 1; oms[t.cpv] = t.cpvOmschrijving || ''; });
    return Object.keys(tel).sort(function (a, b) { return tel[b] - tel[a] || (a < b ? -1 : 1); }).slice(0, n).map(function (c) { return { cpv: c, omschrijving: oms[c], aantal: tel[c] }; });
  }
  function voorbeelden(l, groep, n) {
    var eigen = SOORT[groep] || [];
    var s = l.slice().sort(function (a, b) {
      var ea = eigen.indexOf(a.soortOrganisatie) >= 0 ? 0 : 1, eb = eigen.indexOf(b.soortOrganisatie) >= 0 ? 0 : 1;
      return ea - eb || (a.datum < b.datum ? 1 : a.datum > b.datum ? -1 : 0);
    });
    return s.slice(0, n);
  }
  function voorstelCpv(tender) { var t = cpvTop(lijst(tender), 1)[0]; return t || null; }
  function html(a) {
    a = a || {};
    var l = lijst(a.tender);
    if (!l.length) return '';
    var top = cpvTop(l, 3), vb = voorbeelden(l, a.organisatieGroep, 5);
    var nieuw = l.reduce(function (m, t) { return t.datum > m ? t.datum : m; }, '');
    return '<details class="uitklap recent"><summary>Zo deden anderen het: ' + l.length + ' recente tenders van deze soort op TenderNed</summary><div class="uitklap__inhoud">' +
      '<p><strong>CPV-code voor uw tender (voorstel):</strong> ' + esc(top[0].cpv) + ' ' + esc(top[0].omschrijving) + '. Deze code staat bij ' + top[0].aantal + ' van de ' + l.length + ' tenders.</p>' +
      (top.length > 1 ? '<p class="tn-klein">Ook gebruikt: ' + top.slice(1).map(function (c) { return esc(c.cpv) + ' ' + esc(c.omschrijving) + ' (' + c.aantal + ')'; }).join('; ') + '.</p>' : '') +
      '<p><strong>Nieuwste tenders' + (SOORT[a.organisatieGroep] ? ', eerst van uw soort organisatie' : '') + ':</strong></p><ul class="recent__lijst">' +
      vb.map(function (t) { return '<li>' + esc(t.datum) + ', ' + esc(t.organisatie) + ': <a href="' + esc(t.url) + '" target="_blank" rel="noopener">' + esc(t.titel) + '<span class="verborgen"> (opent in een nieuw tabblad)</span></a></li>'; }).join('') + '</ul>' +
      '<p class="tn-klein">Bron: TenderNed, ' + (CS.recenteTendersMeta ? CS.recenteTendersMeta.aantal + ' recente tenders in ' + CS.recenteTendersMeta.soorten + ' soorten' : 'recente tenders') + ', nieuwste van deze soort ' + esc(nieuw) + '. De indeling in soorten is automatisch en kan afwijken. Het SEAL-niveau en de eisen hangen hier niet van af.</p></div></details>';
  }
  CS.recent = { html: html, cpvTop: function (id, n) { return cpvTop(lijst(id), n || 3); }, voorstelCpv: voorstelCpv, voorbeelden: function (a, n) { return voorbeelden(lijst(a.tender), a.organisatieGroep, n || 5); } };
})(typeof globalThis !== 'undefined' ? globalThis : this);
