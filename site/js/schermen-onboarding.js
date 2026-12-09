(function (root) {
  var CS = root.CS = root.CS || {};
  CS.schermen = CS.schermen || [];
  var esc = CS.esc || function (s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  };
  var ui = { team: '', org: null, naam: '', rol: '', antw: {}, ingeleverd: false, beheer: false, fouten: [], bericht: '', focus: '' };
  var ROLLEN = ['Jurist', 'CISO', 'Privacy-officer', 'Proceseigenaar', 'Inkoper', 'Anders'];
  var UITLEG = {
    B: 'B is beschikbaarheid. 1 betekent dat u uitval nauwelijks merkt. 5 betekent dat uitval direct mensen of de samenleving raakt.',
    I: 'I is integriteit. 1 betekent dat fouten makkelijk te herstellen zijn. 5 betekent dat fouten ernstige schade geven.',
    V: 'V is vertrouwelijkheid. Openbaar mag iedereen zien. Geheim mag alleen een kleine, vaste groep zien.',
    K: 'Kritikaliteit zegt hoe erg uitval van het proces is. Kritiek is niet op te vangen. Kern is tijdelijk op te vangen. Ondersteunend kan langer wachten.'
  };

  function orgVan(state) {
    if (ui.org === null) ui.org = ((state.aankoop || {}).organisatie || '').trim();
    return ui.org;
  }
  function namenLijst() {
    var uit = [];
    ((CS.organisaties && CS.organisaties.groepen) || []).forEach(function (g) { (g.namen || []).forEach(function (n) { uit.push(n); }); });
    return uit;
  }
  function waardeTekst(item, w) {
    var C = CS.consensus.schalen;
    if (item.type === 'V') return C.vLabel[w] || w;
    if (item.type === 'K') return C.kLabel[w] || w;
    return String(w);
  }
  function verdelingTekst(item, verd) {
    var sleutels = Object.keys(verd || {});
    if (!sleutels.length) return 'Nog geen beoordelingen';
    var C = CS.consensus.schalen;
    if (item.type === 'V') sleutels.sort(function (a, b) { return C.V.indexOf(a) - C.V.indexOf(b); });
    else if (item.type === 'K') sleutels.sort(function (a, b) { return C.K.indexOf(a) - C.K.indexOf(b); });
    else sleutels.sort();
    return sleutels.map(function (k) { return waardeTekst(item, item.type === 'B' || item.type === 'I' ? Number(k) : k) + ' (' + verd[k] + ' keer)'; }).join(', ');
  }
  function statusTekst(x) {
    if (x.status === 'eens') return 'Eens';
    if (x.status === 'te-weinig') return 'Te weinig beoordelingen';
    return x.eindregel ? 'Strengste waarde' : 'Bespreken';
  }
  function procent(x) { return Math.round(x * 100) + '%'; }

  function opties(lijst, huidig, leeg) {
    return '<option value="">' + esc(leeg || 'Kies') + '</option>' + lijst.map(function (o) {
      return '<option value="' + esc(o[0]) + '"' + (String(huidig) === String(o[0]) ? ' selected' : '') + '>' + esc(o[1]) + '</option>';
    }).join('');
  }
  function schaalOpties(item, huidig) {
    var C = CS.consensus.schalen, l;
    if (item.type === 'V') l = C.V.map(function (x) { return [x, C.vLabel[x]]; });
    else if (item.type === 'K') l = C.K.map(function (x) { return [x, C.kLabel[x]]; });
    else l = [1, 2, 3, 4, 5].map(function (x) { return [x, String(x)]; });
    return opties(l, huidig == null ? '' : huidig, 'Kies');
  }

  // ---------- deel 1 ----------
  function formulier(org) {
    var ronde = org.trim() ? CS.consensus.ronde(org) : 1;
    var alle = CS.consensus.items(), lijst = alle, verd = {};
    if (ronde === 2) {
      var r2 = CS.consensus.itemsRonde2(org);
      lijst = r2.map(function (x) { return alle.filter(function (i) { return i.id === x.id; })[0]; }).filter(Boolean);
      r2.forEach(function (x) { verd[x.id] = x.ronde1 ? x.ronde1.verdeling : {}; });
    }
    var kop = ''+
      '<div class="onb-rij"><div class="veld"><label class="veld__label" for="onb-naam">Uw naam</label>' +
      '<input class="invoer" type="text" id="onb-naam" autocomplete="off" value="' + esc(ui.naam) + '"></div>' +
      '<div class="veld"><label class="veld__label" for="onb-rol">Uw rol</label><select class="keuze" id="onb-rol">' +
      opties(ROLLEN.map(function (r) { return [r, r]; }), ui.rol) + '</select></div></div>';
    if (ronde === 2) {
      kop += '<div class="melding melding--info"><p class="melding__titel">Ronde 2</p><p>Alleen de punten zonder overeenstemming staan hieronder. U ziet hoe de anderen kozen, zonder namen.</p></div>';
    }
    var html = kop, soortenIds = {}, n = 0;
    lijst.forEach(function (item) { if (item.type !== 'K') soortenIds[item.ref] = true; });
    var soorten = (CS.regels.gegevenssoorten || []).filter(function (s) { return soortenIds[s.id]; });
    function veld(item) {
      var id = 'onb-v' + (n++);
      var h = '<div class="veld"><label class="veld__label" for="' + id + '">' + esc(item.type === 'K' ? 'Kritikaliteit' : item.type) + '</label>' +
        '<select class="keuze" id="' + id + '" data-onb="' + esc(item.id) + '">' + schaalOpties(item, ui.antw[item.id]) + '</select>';
      if (verd[item.id]) h += '<p class="veld__hint">Eerste ronde: ' + esc(verdelingTekst(item, verd[item.id])) + '</p>';
      return h + '</div>';
    }
    if (soorten.length) {
      html += '<h3 class="tussenkop">Soorten gegevens</h3><p class="toelichting">' + esc(UITLEG.B) + '</p><p class="toelichting">' + esc(UITLEG.I) + '</p><p class="toelichting">' + esc(UITLEG.V) + '</p>';
      soorten.forEach(function (s) {
        html += '<fieldset class="onb-set"><legend>' + esc(s.kort || s.label) + '</legend><p class="veld__hint">' + esc(s.uitleg || '') + '</p><div class="onb-rij onb-rij--drie">';
        ['B', 'I', 'V'].forEach(function (t) {
          var it = lijst.filter(function (x) { return x.type === t && x.ref === s.id; })[0];
          if (it) html += veld(it);
        });
        html += '</div></fieldset>';
      });
    }
    var krit = lijst.filter(function (x) { return x.type === 'K'; });
    if (krit.length) {
      html += '<h3 class="tussenkop">Tendergroepen</h3><p class="toelichting">' + esc(UITLEG.K) + '</p><div class="onb-rij">';
      krit.forEach(function (it) {
        var id = 'onb-v' + (n++);
        html += '<div class="veld"><label class="veld__label" for="' + id + '">' + esc(it.ref) + '</label><select class="keuze" id="' + id + '" data-onb="' + esc(it.id) + '">' + schaalOpties(it, ui.antw[it.id]) + '</select>';
        if (verd[it.id]) html += '<p class="veld__hint">Eerste ronde: ' + esc(verdelingTekst(it, verd[it.id])) + '</p>';
        html += '</div>';
      });
      html += '</div>';
    }
    html += '<div id="onb-fouten" aria-live="polite">' + foutenHtml() + '</div>' +
      '<div class="knoppenrij"><button type="button" class="knop knop--primair" data-onb-actie="inleveren">Lever in</button></div>';
    return html;
  }
  function foutenHtml() {
    if (!ui.fouten.length) return '';
    return '<div class="melding melding--fout" role="alert"><p class="melding__titel">Dit mist nog</p><ul class="lijst">' +
      ui.fouten.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul></div>';
  }
  function klaarHtml() {
    return '<div class="melding melding--succes" id="onb-klaar" tabindex="-1"><p class="melding__titel">Ingeleverd</p>' +
      '<p>Ingeleverd. U kunt dit bestand delen met de beheerder.</p></div>' +
      '<div class="knoppenrij"><button type="button" class="knop knop--secundair" data-onb-actie="download-mijn">Download mijn beoordeling</button> ' +
      '<button type="button" class="knop knop--secundair" data-onb-actie="volgende-beoordelaar">Volgende beoordelaar</button></div>';
  }

  // ---------- deel 2 ----------
  function standHtml(org) {
    if (!org.trim()) return '<p>Vul eerst een organisatie in.</p>';
    var s = CS.consensus.stand(org);
    var rijen = s.items.map(function (x) {
      return '<tr><th scope="row">' + esc(x.label) + '</th><td>' + esc(verdelingTekst(x, x.inRonde2 ? x.verdeling : x.verdeling)) + '</td><td>' +
        esc(x.uitkomst == null ? 'Nog niet te bepalen' : waardeTekst(x, x.uitkomst)) + '</td><td>' + esc(statusTekst(x)) + '</td><td>' + esc(x.reden) + '</td></tr>';
    }).join('');
    var heeftBespreken = s.items.some(function (x) { return x.status === 'bespreken' && !x.eindregel; });
    return '<p>Ronde ' + s.ronde + '. Aantal beoordelaars: <strong>' + s.n + '</strong>. Overeenstemming: <strong>' + procent(s.overeenstemming) + '</strong>. ' +
      'Vaste regels (voorbeeld): minstens ' + CS.consensus.regels.minBeoordelaars + ' beoordelaars, B en I mogen ' + CS.consensus.regels.maxSpreiding + ' verschillen.</p>' +
      '<div class="tabelwrap"><table class="tabel tabel--compact tabel--onb"><thead><tr><th scope="col">Onderdeel</th><th scope="col">Verdeling</th><th scope="col">Uitkomst</th><th scope="col">Status</th><th scope="col">Reden</th></tr></thead><tbody>' +
      rijen + '</tbody></table></div>' +
      '<div class="knoppenrij"><label class="knop knop--secundair" for="onb-bestanden">Laad beoordelingen van collega\'s</label>' +
      '<input class="verborgen" type="file" id="onb-bestanden" accept=".json,application/json" multiple> ' +
      (s.ronde === 1 && heeftBespreken ? '<button type="button" class="knop knop--secundair" data-onb-actie="ronde2">Start ronde 2</button>' : '') + '</div>' +
      '<div id="onb-import" aria-live="polite">' + (ui.bericht ? '<p>' + esc(ui.bericht) + '</p>' : '') + '</div>';
  }

  // ---------- deel 3 ----------
  function vastHtml(org) {
    if (!org.trim()) return '<p>Vul eerst een organisatie in.</p>';
    var s = CS.consensus.stand(org), v = CS.consensus.vastgesteld(org), h = '';
    if (!v) {
      if (s.teWeinig) h += '<p>Vaststellen kan pas als elk onderdeel genoeg beoordelingen heeft. Er missen er nog ' + s.teWeinig + '.</p>';
      else h += '<div class="knoppenrij"><button type="button" class="knop knop--primair" data-onb-actie="vaststellen">Stel de indeling vast</button></div>';
      return h;
    }
    var C = CS.consensus.schalen, soorten = (CS.regels.gegevenssoorten || []).filter(function (x) { return v.soorten[x.id]; });
    var rijen = soorten.map(function (x) {
      var w = v.soorten[x.id];
      return '<tr><th scope="row">' + esc(x.kort || x.label) + '</th><td>' + esc(w.b) + '</td><td>' + esc(w.i) + '</td><td>' + esc(C.vLabel[w.v] || w.v) + '</td></tr>';
    }).join('');
    var krit = Object.keys(v.kritikaliteit).map(function (g) {
      return '<tr><th scope="row">' + esc(g) + '</th><td>' + esc(C.kLabel[v.kritikaliteit[g]] || v.kritikaliteit[g]) + '</td></tr>';
    }).join('');
    var eind = Object.keys(v.redenen || {}).length;
    return '<div class="melding melding--succes"><p class="melding__titel">Vastgesteld</p><p>' + esc(CS.consensus.motivering(v)) + ' Overeenstemming: ' + procent(v.overeenstemming) + '. ' +
      'Nieuwe tenders van deze organisatie gebruiken deze waarden.' + (eind ? ' Bij ' + eind + ' onderdelen gold de strengste waarde.' : '') + '</p></div>' +
      '<div class="tabelwrap"><table class="tabel tabel--compact tabel--onb"><thead><tr><th scope="col">Soort gegevens</th><th scope="col">B</th><th scope="col">I</th><th scope="col">V</th></tr></thead><tbody>' + rijen + '</tbody></table></div>' +
      '<div class="tabelwrap"><table class="tabel tabel--compact tabel--onb"><thead><tr><th scope="col">Tendergroep</th><th scope="col">Kritikaliteit</th></tr></thead><tbody>' + krit + '</tbody></table></div>' +
      '<div class="knoppenrij"><button type="button" class="knop knop--secundair" data-onb-actie="download-vast">Download vastgestelde indeling</button></div>';
  }

  function deel(nr, titel, open, inhoud) {
    return '<details class="onb-deel" id="onb-deel' + nr + '"' + (open ? ' open' : '') + '><summary class="onb-deel__kop"><span class="onb-deel__nr">' + nr + '</span> ' + esc(titel) + '</summary><div class="onb-deel__inhoud">' + inhoud + '</div></details>';
  }
  function bouw(org) {
    var s = org.trim() ? CS.consensus.stand(org) : null;
    var vast = org.trim() ? CS.consensus.vastgesteld(org) : null;
    var zicht = ui.ingeleverd || ui.beheer;
    var stap = !zicht ? 1 : (vast || (s && !s.teWeinig && !s.teBespreken) ? 3 : 2);
    var d1 = ui.ingeleverd ? '<p>Uw beoordeling is opgeslagen op deze computer.</p>' : formulier(org);
    var verborgen = '<p>U ziet de stand nadat u uw eigen beoordeling heeft ingeleverd.</p><div class="knoppenrij"><button type="button" class="knop knop--link" data-onb-actie="beheer">Ik beheer alleen en beoordeel niet zelf</button></div>';
    return (ui.ingeleverd ? klaarHtml() : '') + deel(1, 'Uw beoordeling', stap === 1, d1) +
      deel(2, 'Stand', stap === 2, zicht ? standHtml(org) : verborgen) +
      deel(3, 'Vaststellen', stap === 3, zicht ? vastHtml(org) : '<p>Dit volgt na de stand.</p>');
  }

  function download(naam, tekst) {
    try {
      var blob = new Blob([tekst], { type: 'application/json' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = naam;
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    } catch (e) { /* geen download mogelijk */ }
  }
  function bestandsnaam(s) { return String(s || 'organisatie').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'organisatie'; }

  function standaardHtml(org) {
    var v = org.trim() ? CS.consensus.vastgesteld(org) : null;
    var team = ui.team || (v && v.team) || '';
    return '<section class="onb-standaard" id="onb-standaard" aria-labelledby="onb-standaard-kop"><h2 class="tussenkop" id="onb-standaard-kop">Standaardinstellingen</h2>' +
      '<div class="onb-rij"><div class="veld"><label class="veld__label" for="onb-org">Organisatie of groep organisaties</label>' +
      '<input class="invoer" type="text" id="onb-org" list="onb-organisaties" autocomplete="off" value="' + esc(org) + '">' +
      '<datalist id="onb-organisaties">' + namenLijst().map(function (n) { return '<option value="' + esc(n) + '"></option>'; }).join('') + '</datalist>' +
      '<p class="veld__hint">Een eigen naam voor een groep mag ook.</p></div>' +
      '<div class="veld"><label class="veld__label" for="onb-team">Naam van het team</label><input class="invoer" type="text" id="onb-team" autocomplete="off" value="' + esc(team) + '"></div>' +
      '<div class="veld"><p class="veld__label">Datum</p><p id="onb-datum">' + esc(v ? CS.consensus.datumLang(v.datum) : 'Nog niet vastgesteld') + '</p></div></div></section>';
  }

  var scherm = {
    id: 'onboarding', volgorde: 0.6, titel: 'Onboarding van uw organisatie', kort: 'Onboarding', inVoortgang: false, geenVolgende: true, inhoudBreed: true,
    render: function (state) {
      var org = orgVan(state);
      return standaardHtml(org) + '<div id="onb-root">' + bouw(org) + '</div>';
    },
    koppel: function (el, state) {
      function teken() {
        var r = el.querySelector('#onb-root'); if (!r) return;
        r.innerHTML = bouw(ui.org || '');
        var dt = el.querySelector('#onb-datum');
        if (dt) { var vv = (ui.org || '').trim() ? CS.consensus.vastgesteld(ui.org) : null; dt.textContent = vv ? CS.consensus.datumLang(vv.datum) : 'Nog niet vastgesteld'; }
        if (ui.focus) { var f = el.querySelector(ui.focus); if (f) { try { f.focus(); } catch (e) { /* geen focus */ } } ui.focus = ''; }
      }
      function lever() {
        var org = (ui.org || '').trim(), f = [];
        if (!org) f.push('Vul uw organisatie in.');
        if (!ui.naam.trim()) f.push('Vul uw naam in.');
        if (!ui.rol) f.push('Kies uw rol.');
        var ronde = org ? CS.consensus.ronde(org) : 1;
        var lijst = CS.consensus.items();
        if (ronde === 2) { var ids = CS.consensus.itemsRonde2(org).map(function (x) { return x.id; }); lijst = lijst.filter(function (i) { return ids.indexOf(i.id) >= 0; }); }
        var mis = lijst.filter(function (i) { return ui.antw[i.id] == null || ui.antw[i.id] === ''; });
        if (mis.length) f.push('Kies een waarde bij ' + mis.length + (mis.length === 1 ? ' onderdeel.' : ' onderdelen.'));
        ui.fouten = f;
        if (f.length) { var b = el.querySelector('#onb-fouten'); if (b) b.innerHTML = foutenHtml(); return; }
        var antw = {}; lijst.forEach(function (i) { antw[i.id] = ui.antw[i.id]; });
        CS.consensus.leverIn(org, { naam: ui.naam, rol: ui.rol, ronde: ronde, antwoorden: antw });
        ui.ingeleverd = true; ui.focus = '#onb-klaar';
        teken();
      }
      el.addEventListener('input', function (e) {
        if (e.target && e.target.id === 'onb-team') ui.team = e.target.value;
        if (e.target && e.target.id === 'onb-naam') ui.naam = e.target.value;
      });
      el.addEventListener('change', function (e) {
        var t = e.target; if (!t) return;
        if (t.id === 'onb-org') { ui.org = t.value; ui.ingeleverd = false; ui.fouten = []; ui.bericht = ''; ui.focus = '#onb-org'; teken(); }
        else if (t.id === 'onb-rol') ui.rol = t.value;
        else if (t.id === 'onb-naam') ui.naam = t.value;
        else if (t.id === 'onb-bestanden') {
          var files = Array.prototype.slice.call(t.files || []), tot = 0, fout = 0, klaar = 0, laatsteOrg = '';
          if (!files.length) return;
          files.forEach(function (fl) {
            var lees = fl.text ? fl.text() : new Promise(function (ok, nee) { var fr = new FileReader(); fr.onload = function () { ok(fr.result); }; fr.onerror = nee; fr.readAsText(fl); });
            lees.then(function (tekst) {
              var r = CS.consensus.importeer(tekst);
              if (r.ok) { tot += r.toegevoegd; laatsteOrg = r.organisatie; } else fout++;
            }, function () { fout++; }).then(function () {
              if (++klaar < files.length) return;
              if (laatsteOrg && !(ui.org || '').trim()) ui.org = laatsteOrg;
              ui.bericht = tot + ' beoordelingen toegevoegd.' + (fout ? ' ' + fout + ' bestand(en) waren geen geldige beoordeling.' : '');
              ui.focus = '#onb-import'; teken();
            });
          });
        } else if (t.getAttribute && t.getAttribute('data-onb')) {
          var id = t.getAttribute('data-onb'), w = t.value;
          ui.antw[id] = w === '' ? null : (/^[BI]:/.test(id) ? Number(w) : w);
        }
      });
      el.addEventListener('click', function (e) {
        var b = e.target && e.target.closest ? e.target.closest('button[data-onb-actie]') : null;
        if (!b) return;
        var a = b.getAttribute('data-onb-actie'), org = (ui.org || '').trim();
        if (a === 'inleveren') lever();
        else if (a === 'volgende-beoordelaar') { ui.naam = ''; ui.rol = ''; ui.antw = {}; ui.ingeleverd = false; ui.fouten = []; ui.focus = '#onb-naam'; teken(); }
        else if (a === 'download-mijn') download('beoordeling-' + bestandsnaam(org) + '-' + bestandsnaam(ui.naam) + '.json', CS.consensus.exporteer(org, { naam: ui.naam }));
        else if (a === 'beheer') { ui.beheer = true; teken(); }
        else if (a === 'ronde2') { CS.consensus.volgendeRonde(org); ui.antw = {}; ui.ingeleverd = false; ui.bericht = ''; ui.focus = '#onb-naam'; teken(); }
        else if (a === 'vaststellen') { CS.consensus.stelVast(org, ui.naam, ui.team); teken(); var d = el.querySelector('#onb-deel3'); if (d) d.scrollIntoView && d.scrollIntoView({ block: 'nearest' }); }
        else if (a === 'download-vast') download('indeling-' + bestandsnaam(org) + '.json', CS.consensus.exporteerVastgesteld(org));
      });
    },
    valideer: function () { return []; }
  };
  CS.schermen.push(scherm);

  if (typeof document !== 'undefined') {
    document.addEventListener('click', function (e) {
      var a = e.target && e.target.closest ? e.target.closest('.onboarding-link') : null;
      if (!a) return;
      e.preventDefault();
      ui.org = null; ui.ingeleverd = false; ui.beheer = false; ui.fouten = []; ui.bericht = ''; ui.antw = {};
      if (CS.app) CS.app.gaNaar('onboarding');
    });
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
