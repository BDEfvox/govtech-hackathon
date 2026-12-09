(function (root) {
  var CS = root.CS = root.CS || {};
  var VOORVOEGSEL = 'cs-geheugen-v1:';
  var MAX_UITBESTEDINGEN = 20;
  var reserve = {};

  function norm(s) {
    var t = String(s == null ? '' : s).toLowerCase();
    try { t = t.normalize('NFD').replace(/[̀-ͯ]/g, ''); } catch (e) { /* oud */ }
    return t.replace(/[^a-z0-9]+/g, ' ').trim();
  }
  function sleutel(org) { return VOORVOEGSEL + norm(org); }

  function lees(org) {
    var k = sleutel(org), ruw = null;
    try { ruw = root.localStorage.getItem(k); } catch (e) { ruw = reserve[k] || null; }
    if (ruw == null && reserve[k]) ruw = reserve[k];
    var d = null;
    try { d = ruw ? JSON.parse(ruw) : null; } catch (e2) { d = null; }
    if (!d || typeof d !== 'object') d = {};
    if (!d.kolommen || typeof d.kolommen !== 'object' || Array.isArray(d.kolommen)) d.kolommen = {};
    if (!Array.isArray(d.uitbestedingen)) d.uitbestedingen = [];
    if (!Array.isArray(d.tenders)) d.tenders = [];
    return d;
  }
  function schrijf(org, d) {
    var k = sleutel(org), t = JSON.stringify(d);
    reserve[k] = t;
    try { root.localStorage.setItem(k, t); } catch (e) { /* geblokkeerd: alleen in dit tabblad */ }
  }

  function bewaar(state) {
    try {
      var org = ((state && state.aankoop && state.aankoop.organisatie) || '').trim();
      var kols = (state && state.kolommen) || [];
      if (!org || !kols.length) return;
      var d = lees(org), lijst = [];
      kols.forEach(function (k) {
        var n = norm(k.naam);
        if (!n || !k.soort || k.soort === 'onbekend') return;
        d.kolommen[n] = k.soort;
        lijst.push({ naam: k.naam, blad: k.blad || '', soort: k.soort });
      });
      var naam = ((state.aankoop && state.aankoop.naam) || '').trim() || 'Zonder naam';
      d.uitbestedingen = d.uitbestedingen.filter(function (u) { return norm(u.naam) !== norm(naam); });
      d.uitbestedingen.unshift({ naam: naam, datum: new Date().toISOString().slice(0, 10), kolommen: lijst });
      d.uitbestedingen = d.uitbestedingen.slice(0, MAX_UITBESTEDINGEN);
      schrijf(org, d);
    } catch (e) { /* geheugen is een extra, nooit blokkeren */ }
  }

  /* ---- archief: complete tenders per organisatie ---- */
  function kloon(x) { return JSON.parse(JSON.stringify(x)); }
  function nieuwId() { return 't' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  // Titel van een bewaarde tender: tendersoort plus datum, met de eigen naam erachter als die is ingevuld.
  // Zonder bekende tendersoort blijft het de eigen naam (of 'Zonder naam'), zoals bij oudere bewaarde items.
  function archiefTitel(state, datum) {
    var a = (state && state.aankoop) || {};
    var naam = ((a.naam || '') + '').trim();
    var label = '';
    ((CS.tendersoorten) || []).forEach(function (t) { if (t && t.id === a.tender) label = t.label || ''; });
    if (!label) return naam || 'Zonder naam';
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(datum || '');
    var tekst = label + ' ' + (m ? m[3] + '-' + m[2] + '-' + m[1] : (datum || ''));
    return naam && naam !== label ? tekst + ' - ' + naam : tekst;
  }
  function bewaarTender(state) {
    try {
      var org = ((state && state.aankoop && state.aankoop.organisatie) || '').trim();
      if (!org || !(state.kolommen || []).length) return null;
      if (!state.tenderId) state.tenderId = nieuwId();
      var kopie = kloon(state);
      delete kopie.stap;
      var niveaus = [];
      try {
        var ind = CS.indeling, nv = (CS.regels && CS.regels.niveaus) || [];
        if (ind && ind.samenvatting) {
          var sm = ind.samenvatting(state);
          nv.forEach(function (n) { if (sm.perNiveau && sm.perNiveau[n.id] && n.id !== 'uitzoeken') niveaus.push(n.label || n.id); });
        }
      } catch (e1) { /* niveaus zijn een extra */ }
      var datum = new Date().toISOString().slice(0, 10);
      var item = {
        id: state.tenderId,
        titel: archiefTitel(state, datum),
        datum: datum,
        aantal: state.kolommen.length,
        niveaus: niveaus,
        state: kopie
      };
      var d = lees(org);
      var i = -1;
      d.tenders.forEach(function (t, j) { if (t.id === item.id) i = j; });
      if (i >= 0) d.tenders[i] = item; else d.tenders.unshift(item);
      schrijf(org, d);
      return item.id;
    } catch (e) { return null; }
  }
  function tenders(org, zoek) {
    try {
      if (!org || !String(org).trim()) return [];
      var q = norm(zoek);
      return lees(org).tenders.filter(function (t) {
        return !q || norm(t.titel + ' ' + t.datum + ' ' + (t.niveaus || []).join(' ')).indexOf(q) >= 0;
      }).map(function (t) {
        return { id: t.id, titel: t.titel, datum: t.datum, aantal: t.aantal, niveaus: t.niveaus || [] };
      });
    } catch (e) { return []; }
  }
  function laadTender(org, id) {
    try {
      var r = null;
      lees(org).tenders.forEach(function (t) { if (t.id === id) r = kloon(t.state); });
      return r;
    } catch (e) { return null; }
  }
  function verwijderTender(org, id) {
    try {
      var d = lees(org);
      d.tenders = d.tenders.filter(function (t) { return t.id !== id; });
      schrijf(org, d);
      return true;
    } catch (e) { return false; }
  }

  function kopieerTender(org, id) {
    try {
      var d = lees(org), bron = null;
      d.tenders.forEach(function (t) { if (t.id === id) bron = t; });
      if (!bron) return null;
      var nieuw = kloon(bron);
      nieuw.id = nieuwId();
      nieuw.titel = 'Kopie van ' + bron.titel;
      nieuw.datum = new Date().toISOString().slice(0, 10);
      nieuw.state.tenderId = nieuw.id;
      if (nieuw.state.aankoop) { var nm = ((nieuw.state.aankoop.naam || '') + '').trim(); nieuw.state.aankoop.naam = nm ? 'Kopie van ' + nm : 'Kopie'; }
      d.tenders.unshift(nieuw);
      schrijf(org, d);
      return nieuw.id;
    } catch (e) { return null; }
  }
  function exporteerTenders(org) {
    return JSON.stringify({ soort: 'cs-archief', versie: 1, organisatie: String(org || ''), tenders: lees(org).tenders }, null, 2);
  }
  function importeerTenders(tekst) {
    try {
      var j = JSON.parse(tekst);
      if (!j || typeof j !== 'object' || j.soort !== 'cs-archief' || typeof j.organisatie !== 'string' || !j.organisatie.trim() || !Array.isArray(j.tenders)) return { ok: false, aantal: 0 };
      var d = lees(j.organisatie), n = 0;
      j.tenders.forEach(function (t) {
        if (!t || typeof t.id !== 'string' || !t.id || typeof t.titel !== 'string' || !t.state || typeof t.state !== 'object' || Array.isArray(t.state)) return;
        var item = { id: t.id, titel: t.titel, datum: typeof t.datum === 'string' ? t.datum : '', aantal: Number(t.aantal) || 0, niveaus: Array.isArray(t.niveaus) ? t.niveaus.filter(function (x) { return typeof x === 'string'; }) : [], state: t.state };
        var i = -1;
        d.tenders.forEach(function (x, k) { if (x.id === item.id) i = k; });
        if (i >= 0) d.tenders[i] = item; else d.tenders.push(item);
        n++;
      });
      schrijf(j.organisatie, d);
      return { ok: true, organisatie: j.organisatie, aantal: n };
    } catch (e) { return { ok: false, aantal: 0 }; }
  }

  function voorstel(org, kolomnaam) {
    try {
      if (!org || !String(org).trim()) return null;
      var s = lees(org).kolommen[norm(kolomnaam)];
      return typeof s === 'string' && s ? s : null;
    } catch (e) { return null; }
  }

  function lijst(org) {
    try { return org && String(org).trim() ? lees(org).uitbestedingen : []; } catch (e) { return []; }
  }

  function exporteer(org) {
    var d = lees(org);
    return JSON.stringify({ versie: 1, organisatie: String(org || ''), kolommen: d.kolommen, uitbestedingen: d.uitbestedingen }, null, 2);
  }

  function importeer(tekst) {
    try {
      var j = JSON.parse(tekst);
      if (!j || typeof j !== 'object' || !j.organisatie || typeof j.organisatie !== 'string') return { ok: false, aantal: 0 };
      var d = lees(j.organisatie), n = 0;
      var kk = j.kolommen && typeof j.kolommen === 'object' && !Array.isArray(j.kolommen) ? j.kolommen : {};
      Object.keys(kk).forEach(function (naam) {
        if (typeof kk[naam] === 'string' && kk[naam].length < 60) { d.kolommen[norm(naam)] = kk[naam]; n++; }
      });
      (Array.isArray(j.uitbestedingen) ? j.uitbestedingen : []).forEach(function (u) {
        if (!u || typeof u.naam !== 'string' || !Array.isArray(u.kolommen)) return;
        var schoon = u.kolommen.filter(function (k) { return k && typeof k.naam === 'string' && typeof k.soort === 'string'; })
          .map(function (k) { return { naam: k.naam, blad: typeof k.blad === 'string' ? k.blad : '', soort: k.soort }; });
        d.uitbestedingen = d.uitbestedingen.filter(function (x) { return norm(x.naam) !== norm(u.naam); });
        d.uitbestedingen.push({ naam: u.naam, datum: typeof u.datum === 'string' ? u.datum : '', kolommen: schoon });
      });
      d.uitbestedingen = d.uitbestedingen.slice(0, MAX_UITBESTEDINGEN);
      schrijf(j.organisatie, d);
      return { ok: true, organisatie: j.organisatie, aantal: n };
    } catch (e) { return { ok: false, aantal: 0 }; }
  }

  // Wachtrij voor het Kantoor: een kopie in localStorage, zodat een backend de wijzigingen later kan inlezen.
  var KANTOOR_SLEUTEL = 'cs-kantoor-v1';
  function bewaarKantoor(wachtrij) {
    var t = JSON.stringify(Array.isArray(wachtrij) ? wachtrij : []);
    reserve[KANTOOR_SLEUTEL] = t;
    try { root.localStorage.setItem(KANTOOR_SLEUTEL, t); } catch (e) { /* geblokkeerd: alleen in dit tabblad */ }
  }
  function leesKantoor() {
    var ruw = null;
    try { ruw = root.localStorage.getItem(KANTOOR_SLEUTEL); } catch (e) { ruw = null; }
    if (ruw == null) ruw = reserve[KANTOOR_SLEUTEL] || null;
    try { var d = ruw ? JSON.parse(ruw) : []; return Array.isArray(d) ? d : []; } catch (e2) { return []; }
  }

  CS.geheugen = { bewaarKantoor: bewaarKantoor, leesKantoor: leesKantoor, bewaar: bewaar, voorstel: voorstel, bewaarTender: bewaarTender, tenders: tenders, laadTender: laadTender, verwijderTender: verwijderTender, kopieerTender: kopieerTender, exporteerTenders: exporteerTenders, importeerTenders: importeerTenders, lijst: lijst, exporteer: exporteer, importeer: importeer, norm: norm };
})(typeof globalThis !== 'undefined' ? globalThis : this);
