// Besluit Octavian 10 dec 2026 (10:33): de demo toont alleen soorten inkoop "waarvan we weten dat ze goed zijn omdat er veel
// data is vanuit TenderNed". Drempel (eigen keuze, gemeten): minstens 100 tenders van deze soort op TenderNed (2016-2026,
// CS.recenteTendersMeta.perSoort[..].beschikbaar) én een gelezen tender met documenten (CS.tenderDocumenten.perSoort).
// Alleen de keuzelijst wordt kleiner; alle soorten en hun data blijven bestaan (CS.tendersoorten, CS.tendersoortenAlle).
(function (root) {
  var CS = root.CS = root.CS || {};
  var DREMPEL = 100;
  var meta = (CS.recenteTendersMeta || {}).perSoort || {}, docs = (CS.tenderDocumenten || {}).perSoort || {};
  function veelData(id) { return ((meta[id] || {}).beschikbaar || 0) >= DREMPEL && !!docs[id]; }
  CS.veelData = { drempel: DREMPEL, geldt: veelData };
  CS.tendersoortenKeuze = (Array.isArray(CS.tendersoorten) ? CS.tendersoorten : []).filter(function (t) { return veelData(t.id); });
})(typeof globalThis !== 'undefined' ? globalThis : this);
