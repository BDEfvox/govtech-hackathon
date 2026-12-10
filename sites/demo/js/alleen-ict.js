// Besluit Octavian 10 dec 2026: de demo toont alleen inkoop met gegevens of ICT, want alleen die krijgt een SEAL-niveau.
// Inkoop zonder ICT-dienst (bouw, schoonmaak, catering, inhuur van mensen, enz.) staat niet in de keuzelijst.
// De volledige lijst blijft bewaard in CS.tendersoortenAlle (en in de eisendatabase).
(function (root) {
  var CS = root.CS = root.CS || {};
  var alle = Array.isArray(CS.tendersoorten) ? CS.tendersoorten : [];
  var ZONDER_ICT = { 'prov-ov': 1, 'prov-wegen': 1, 'prov-natuur': 1 };
  function zonderIct(t) {
    if (ZONDER_ICT[t.id]) return true;
    return /^(fys|fac|inh)-/.test(t.id) && t.id !== 'inh-ict' && (t.seal === 'seal0' || t.seal === 'seal1');
  }
  CS.tendersoortenAlle = alle;
  CS.tendersoortZonderIct = zonderIct;
  CS.tendersoorten = alle.filter(function (t) { return !zonderIct(t); });
})(typeof globalThis !== 'undefined' ? globalThis : this);
