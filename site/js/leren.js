(function (root) {
  var CS = root.CS = root.CS || {};
  var H = CS.hulp;
  var SLEUTEL = 'cs-leren-v1';
  var geheugen = null; // terugval als localStorage ontbreekt

  function leesUit(sleutel, reserve) {
    var r = H.opslagLees(sleutel);
    if (r !== undefined) {
      try { var x = r ? JSON.parse(r) : []; return Array.isArray(x) ? x : []; } catch (e) { /* terugval */ }
    }
    return reserve ? reserve.slice() : [];
  }
  function lees() { return leesUit(SLEUTEL, geheugen); }
  function schrijf(lijst) {
    geheugen = lijst.slice();
    H.opslagSchrijfJson(SLEUTEL, lijst);
  }

  function bewaar(a) {
    if (!a || !a.eisId) { return false; }
    var item = {
      eisId: String(a.eisId), niveau: String(a.niveau || ''), tekst: String(a.tekst || ''),
      motivering: String(a.motivering || ''), vervallen: !!a.vervallen,
      datum: a.datum || H.vandaag(), organisatie: String(a.organisatie || '')
    };
    var l = lees();
    l.push(item);
    schrijf(l);
    return true;
  }

  // Alleen rechtmatigheid wordt onthouden. Een tender-specifieke aanpassing nooit.
  function registreer(reden, a) {
    if (reden !== 'rechtmatigheid') { return false; }
    return bewaar(a);
  }

  function voorstel(eisId, niveau) {
    var l = lees();
    for (var i = l.length - 1; i >= 0; i--) {
      if (l[i] && l[i].eisId === String(eisId) && l[i].niveau === String(niveau)) { return l[i]; }
    }
    return null;
  }

  function alle() { return lees(); }
  function wis() { schrijf([]); }
  function exporteer() { return JSON.stringify({ versie: 1, aanpassingen: lees(), toevoegingen: leesT() }, null, 2); }

  // ---------- toevoegingen van extra eisen (V9) ----------
  var SLEUTEL_T = 'cs-leren-toevoegingen-v1';
  var geheugenT = null;
  function leesT() { return leesUit(SLEUTEL_T, geheugenT); }
  function schrijfT(lijst) {
    geheugenT = lijst.slice();
    H.opslagSchrijfJson(SLEUTEL_T, lijst);
  }
  function registreerToevoeging(a) {
    if (!a || !a.eisId) { return false; }
    var l = leesT();
    l.push({
      organisatie: String(a.organisatie || ''), tender: String(a.tender || ''), groep: String(a.groep || ''),
      eisId: String(a.eisId), datum: a.datum || H.vandaag()
    });
    schrijfT(l);
    return true;
  }
  // Per eis: hoe vaak deze organisatie hem toevoegde bij dezelfde tendersoort (tender) en bij dezelfde groep bij een andere tendersoort (groep).
  function tellingen(organisatie, tender, groep) {
    var uit = {};
    leesT().forEach(function (x) {
      if (!x || x.organisatie !== String(organisatie || '')) { return; }
      var gelijkT = x.tender === String(tender || '');
      var gelijkG = !gelijkT && groep && x.groep === String(groep);
      if (!gelijkT && !gelijkG) { return; }
      if (!uit[x.eisId]) { uit[x.eisId] = { tender: 0, groep: 0 }; }
      if (gelijkT) { uit[x.eisId].tender++; } else { uit[x.eisId].groep++; }
    });
    return uit;
  }
  function wisToevoegingen() { schrijfT([]); }
  function importeer(tekst) {
    var d;
    try { d = JSON.parse(tekst); } catch (e) { return false; }
    if (!d || typeof d !== 'object') { return false; }
    if (Array.isArray(d.toevoegingen)) {
      var l = leesT();
      d.toevoegingen.forEach(function (x) { if (x && x.eisId) { l.push({ organisatie: String(x.organisatie || ''), tender: String(x.tender || ''), groep: String(x.groep || ''), eisId: String(x.eisId), datum: String(x.datum || '') }); } });
      schrijfT(l);
    }
    return true;
  }

  function download() { H.download('geleerde-aanpassingen.json', exporteer(), 'application/json'); }

  CS.leren = { bewaar: bewaar, registreer: registreer, voorstel: voorstel, alle: alle, wis: wis, exporteer: exporteer, download: download,
    registreerToevoeging: registreerToevoeging, tellingen: tellingen, wisToevoegingen: wisToevoegingen, importeer: importeer };
})(typeof globalThis !== 'undefined' ? globalThis : this);
