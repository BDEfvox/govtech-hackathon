// Aftekenen per eis door een jurist (wens Octavian 10 dec): elke eis staat volledig op de site en wordt door een
// benoemde jurist afgetekend voordat de tender gedownload kan worden. Elke aftekening en elke wijziging komt in een log,
// zodat later terug te zien is wie de verantwoordelijkheid voor welke eis nam.
// DEMO: inloggen gaat hier met alleen een naam. In het echt via het inlogsysteem van de organisatie.
(function (root) {
  var CS = root.CS = root.CS || {};
  function lijst(x) { return Array.isArray(x) ? x : []; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function er() { return CS.eisenRapport; }
  function ap(state) { return er().aanpassingen(state); }
  function niveauVan(state) { var s = er().selectie(state); return s ? s.niveau : null; }
  // Waar de jurist voor tekent: de tekst zoals die in het contract komt, dus met de ingevulde waarden (zelfde weg als
  // lidTekst in eisenrapport.js), plus de goedgekeurde waarden die in de bijlage belanden. Een tenderspecifieke eis staat
  // letterlijk in het contract (en selectie() roept status() zelf aan, dus daar niet opnieuw selecteren).
  function sleutel(e, state, v) {
    var leden = lijst(e && e.tekst);
    if (!e || e.ts || !(v = v || niveauVan(state))) return JSON.stringify(leden);
    var op = CS.openPlekken, vulIn = er().vulIn;
    var tekst = leden.map(function (p, i) { return op ? op.vul(e, i, p, state, v, vulIn) : vulIn(p, state, v); });
    var los = op ? op.waarden(state, [e]).filter(function (w) { return w.positie < 0; }).map(function (w) { return w.naam + ': ' + w.waarde; }) : [];
    return JSON.stringify(tekst.concat(los));
  }
  function tijdNl(iso) {
    try { return new Date(iso).toLocaleString('nl-NL', { timeZone: 'Europe/Amsterdam', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }); }
    catch (x) { return String(iso || '').replace('T', ' ').slice(0, 16); }
  }
  function eisen(state) { var s = er().selectie(state); return s ? s.eisen : []; }

  function inloggen(state, naam, functie) {
    naam = String(naam == null ? '' : naam).trim();
    if (naam.length < 2) return { ok: false, fout: 'Vul uw volledige naam in.' };
    state.jurist = { naam: naam, functie: String(functie == null ? '' : functie).trim() || 'jurist', rol: 'jurist', methode: 'demo-login', sinds: new Date().toISOString() };
    er().apLog(state, 'ingelogd', '', '', 'Ingelogd als jurist (demo-login, alleen naam)');
    er().apBewaar(state);
    return { ok: true };
  }
  function uitloggen(state) {
    if (state.jurist) { er().apLog(state, 'uitgelogd', '', '', ''); er().apBewaar(state); }
    delete state.jurist;
  }
  // Geldig afgetekend: er is een aftekening en de tekst is sindsdien niet veranderd.
  function status(state, e, v) {
    var a = ap(state).afgetekend[e.id];
    if (!a) return { ok: false };
    if (a.tekst !== sleutel(e, state, v)) return { ok: false, vervallen: a };
    return { ok: true, af: a };
  }
  function teken(state, e, v) {
    var j = state.jurist;
    ap(state).afgetekend[e.id] = { door: j.naam, functie: j.functie, rol: 'jurist', methode: j.methode, tijd: new Date().toISOString(), tekst: sleutel(e, state, v) };
    er().apLog(state, 'afgetekend', e.id, e.titel, 'Eis volledig gelezen en goedgekeurd');
  }
  function aftekenen(state, id) {
    if (!state.jurist) return { ok: false, fout: 'Log eerst in als jurist.' };
    var e = eisen(state).filter(function (x) { return x.id === id; })[0];
    if (!e) return { ok: false, fout: 'Deze eis staat niet in de tender.' };
    teken(state, e); er().apBewaar(state);
    return { ok: true };
  }
  function intrekken(state, id) {
    if (!state.jurist) return { ok: false, fout: 'Log eerst in als jurist.' };
    var a = ap(state).afgetekend[id];
    if (!a) return { ok: false, fout: 'Deze eis is niet afgetekend.' };
    delete ap(state).afgetekend[id];
    var e = eisen(state).filter(function (x) { return x.id === id; })[0];
    er().apLog(state, 'aftekening ingetrokken', id, e ? e.titel : id, 'Eerder afgetekend door ' + a.door);
    er().apBewaar(state);
    return { ok: true };
  }
  function aftekenenAlle(state, gelezen) {
    if (!state.jurist) return { ok: false, fout: 'Log eerst in als jurist.' };
    if (!gelezen) return { ok: false, fout: 'Bevestig eerst dat u alle open eisen volledig hebt gelezen.' };
    var n = 0;
    var v = niveauVan(state);
    eisen(state).forEach(function (e) { if (!status(state, e, v).ok) { teken(state, e, v); n++; } });
    er().apBewaar(state);
    return { ok: true, aantal: n };
  }
  function overzicht(state) {
    var s = er().selectie(state), al = s ? s.eisen : [], open = al.filter(function (e) { return !status(state, e, s.niveau).ok; });
    return { totaal: al.length, klaar: al.length - open.length, open: open, compleet: al.length > 0 && open.length === 0 };
  }
  function klaar(state) { return overzicht(state).compleet; }

  // Per artikel in het rapport op het scherm.
  function eisHtml(state, e) {
    var st = status(state, e);
    if (st.ok) return '<p class="aft aft--ok print-verberg"><span aria-hidden="true">&#10003;</span> Afgetekend door ' + esc(st.af.door) + ' (' + esc(st.af.functie || 'jurist') + ') op ' + esc(tijdNl(st.af.tijd)) + '.' +
      (state.jurist ? ' <button type="button" class="knop knop--secundair knop--klein" data-actie="af-intrek" data-id="' + esc(e.id) + '">Aftekening intrekken</button>' : '') + '</p>';
    var h = '<p class="aft aft--open print-verberg">' + (st.vervallen ? 'Aftekening vervallen: de tekst is gewijzigd na aftekening door ' + esc(st.vervallen.door) + '.' : 'Nog niet afgetekend door een jurist.');
    if (state.jurist) h += ' <button type="button" class="knop knop--primair knop--klein" data-actie="af-teken" data-id="' + esc(e.id) + '">Aftekenen als ' + esc(state.jurist.naam) + '</button>';
    else h += ' <a href="#aftekenen" class="r-klein">Log in als jurist om af te tekenen.</a>';
    return h + '</p>';
  }

  var ACTIE = { afgetekend: 'Afgetekend', 'aftekening vervallen': 'Aftekening vervallen', weggehaald: 'Weggehaald', toegevoegd: 'Toegevoegd', gewijzigd: 'Tekst gewijzigd', opgenomen: 'Opgenomen', teruggezet: 'Teruggezet', aangenomen: 'Voorstel aangenomen', 'voorstel verwijderd': 'Voorstel verwijderd', ingelogd: 'Ingelogd', 'aftekening ingetrokken': 'Aftekening ingetrokken', uitgelogd: 'Uitgelogd' };
  function paneelHtml(state) {
    var o = overzicht(state), j = state.jurist, log = ap(state).log;
    var pct = o.totaal ? Math.round(100 * o.klaar / o.totaal) : 0;
    var h = '<section class="aftekenen print-verberg" id="aftekenen" aria-labelledby="aft-kop"><h2 class="tussenkop" id="aft-kop">Aftekenen door de jurist</h2>' +
      '<p>Voordat de tender gedownload kan worden, tekent een jurist elke eis af. Zo ligt de verantwoordelijkheid voor elke eis bij een persoon, en kunt u later terugzien wie welke eis heeft goedgekeurd. Past iemand een eis daarna aan, dan vervalt de aftekening van die eis.</p>' +
      '<p class="aft-demo"><strong>Demo:</strong> hier logt u in met alleen uw naam. In het echt logt de jurist in via het inlogsysteem van de organisatie, zodat vaststaat wie het is.</p>';
    if (!j) {
      h += '<div class="aft-login"><div class="veld"><label class="veld__label" for="aft-naam">Naam van de jurist</label><input class="invoer" type="text" id="aft-naam" autocomplete="name" data-enter-blijf="1"></div>' +
        '<div class="veld"><label class="veld__label" for="aft-functie">Functie (niet verplicht)</label><input class="invoer" type="text" id="aft-functie" placeholder="bijvoorbeeld inkoopjurist" data-enter-blijf="1"></div>' +
        '<button type="button" class="knop knop--primair" data-actie="af-login">Inloggen als jurist (demo)</button><p class="veld__fout aft-fout" role="alert" hidden></p></div>';
    } else {
      h += '<p class="aft-ingelogd">Ingelogd als <strong>' + esc(j.naam) + '</strong> (' + esc(j.functie) + ') sinds ' + esc(tijdNl(j.sinds)) + '. <button type="button" class="knop knop--link knop--klein" data-actie="af-uit">Uitloggen</button></p>';
    }
    h += '<p class="aft-voortgang"><strong>' + o.klaar + ' van ' + o.totaal + ' eisen afgetekend.</strong>' + (o.compleet ? ' U kunt de tender downloaden.' : ' Nog ' + o.open.length + ' open. Teken elke eis apart af, onder het artikel in het rapport hieronder.') + '</p>' +
      '<div class="aft-balk" role="progressbar" aria-valuemin="0" aria-valuemax="' + o.totaal + '" aria-valuenow="' + o.klaar + '"><span style="width:' + pct + '%"></span></div>';
    if (false) {
      h += '<div class="aft-alles"><label class="vinkje"><input type="checkbox" id="aft-gelezen"><span>Ik heb alle ' + o.open.length + ' open eisen volledig gelezen en neem er de verantwoordelijkheid voor.</span></label>' +
        '<button type="button" class="knop knop--secundair" data-actie="af-alles">Alle open eisen aftekenen</button><p class="veld__fout aft-fout2" role="alert" hidden></p></div>';
    }
    if (log.length) {
      h += '<details class="uitklap aft-log"><summary>Wijzigings- en aftekenlog (' + log.length + ' regels)</summary><div class="uitklap__inhoud"><table class="tabel"><thead><tr><th>Tijd</th><th>Wie</th><th>Wat</th><th>Eis</th><th>Reden</th></tr></thead><tbody>' +
        log.slice().reverse().slice(0, 200).map(function (x) {
          return '<tr><td>' + esc(tijdNl(x.tijd)) + '</td><td>' + esc(x.wie) + ' (' + esc(x.rol) + ')</td><td>' + esc(ACTIE[x.actie] || x.actie) + '</td><td>' + esc(x.titel || x.eisId) + '</td><td>' + esc(x.reden) + '</td></tr>';
        }).join('') + '</tbody></table></div></details>';
    }
    return h + '</section>';
  }
  // Een cel die met = + - @ tab of CR begint leest een rekenblad als formule: met een apostrof ervoor blijft het tekst.
  function csvVeld(v) { v = String(v == null ? '' : v); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return /[";\r\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
  function logCsv(state) {
    var rijen = [['tijd', 'wie', 'rol', 'actie', 'eis-id', 'eis', 'reden']].concat(ap(state).log.map(function (x) { return [x.tijd, x.wie, x.rol, x.actie, x.eisId, x.titel, x.reden]; }));
    var s = er().selectie(state);
    var per = (s ? s.eisen : []).map(function (e) { var st = status(state, e, s.niveau); return [e.id, e.titel, st.ok ? 'afgetekend' : (st.vervallen ? 'vervallen' : 'open'), st.ok ? st.af.door : '', st.ok ? st.af.tijd : '']; });
    return rijen.map(function (r) { return r.map(csvVeld).join(';'); }).join('\r\n') + '\r\n\r\n' +
      [['eis-id', 'eis', 'status', 'afgetekend door', 'tijd']].concat(per).map(function (r) { return r.map(csvVeld).join(';'); }).join('\r\n') + '\r\n';
  }

  // Het scherm van eisenrapport.js opnieuw tekenen (aftekenpaneel, downloads, rapport) vanuit een andere module.
  var HERTEKEN = null;
  function herteken(state) {
    if (!HERTEKEN || HERTEKEN.state !== state) return false;
    HERTEKEN.ververs();
    return true;
  }
  function koppel(el, state, ververs) {
    HERTEKEN = { state: state, ververs: ververs };
    el.addEventListener('click', function (ev) {
      var k = ev.target && ev.target.closest ? ev.target.closest('[data-actie^="af-"]') : null;
      if (!k) return;
      ev.preventDefault();
      var a = k.getAttribute('data-actie'), res = { ok: true };
      if (a === 'af-login') res = inloggen(state, (el.querySelector('#aft-naam') || {}).value, (el.querySelector('#aft-functie') || {}).value);
      else if (a === 'af-uit') uitloggen(state);
      else if (a === 'af-teken') res = aftekenen(state, k.getAttribute('data-id'));
      else if (a === 'af-intrek') res = intrekken(state, k.getAttribute('data-id'));
      else if (a === 'af-alles') res = aftekenenAlle(state, (el.querySelector('#aft-gelezen') || {}).checked);
      if (!res.ok) {
        var m = el.querySelector(a === 'af-alles' ? '.aft-fout2' : '.aft-fout');
        if (m) { m.textContent = res.fout; m.hidden = false; }
        return;
      }
      ververs();
    });
    el.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter' && ev.target && (ev.target.id === 'aft-naam' || ev.target.id === 'aft-functie')) {
        ev.preventDefault(); ev.stopPropagation();
        var b = el.querySelector('[data-actie="af-login"]'); if (b) b.click();
      }
    }, true);
  }

  CS.aftekenen = { intrekken: intrekken, inloggen: inloggen, uitloggen: uitloggen, aftekenen: aftekenen, aftekenenAlle: aftekenenAlle, status: status, overzicht: overzicht, klaar: klaar,
    eisHtml: eisHtml, paneelHtml: paneelHtml, logCsv: logCsv, koppel: koppel, herteken: herteken, tijdNl: tijdNl };
  if (typeof module !== 'undefined' && module.exports) module.exports = CS.aftekenen;
})(typeof globalThis !== 'undefined' ? globalThis : this);
