// Ingang "Ik bepaal het niveau met de SEAL-formule": vragen, antwoordopties en toelichtingen komen letterlijk uit
// js/sealformule-regels.js (gegenereerd uit seal-formule.yaml); de berekening is js/sealformule.js (bereken.py).
(function (root) {
  var CS = root.CS = root.CS || {};
  function esc(s) { return CS.esc ? CS.esc(s) : String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function regels() { return CS.sealformuleRegels; }
  function beschikbaar() { return !!(CS.sealformule && CS.sealformuleRegels); }

  // Antwoorden (positie in de keuzelijst als tekst, of leeg) naar de invoer van bereken().
  function invoerUit(antw) {
    antw = antw || {};
    var R = regels(), inv = {}, ontbreekt = [], ja = {};
    R.vragen.forEach(function (q) {
      var s = antw[q.id];
      if (s === undefined || s === null || s === '' || !q.opties[Number(s)]) { ontbreekt.push(q.id); return; }
      var w = q.opties[Number(s)].waarde;
      if (q.factor === 'scope') ja[q.id] = w;
      else if (q.factor === 'wettelijk_minimum') {
        if (w === 0) { inv.wettelijk_minimum = 0; inv.wettelijk_bron = ''; }
        else {
          var n = Number(antw.wm_niveau);
          if (!(n >= 1 && n <= 4)) ontbreekt.push('wm_niveau');
          else { inv.wettelijk_minimum = n; inv.wettelijk_bron = String(antw.wm_bron || ''); }
        }
      } else inv[q.factor] = w;
    });
    if (!ontbreekt.length) inv.scope = CS.sealformule.scopeVan(ja.host, ja.toegang, ja.licentie);
    var uitNodig = !!inv.scope && (inv.scope === 'software' || inv.scope === 'geen') && inv.gegevens >= 1;
    if (uitNodig) inv.toegang_uitgesloten = String(antw.toegang_uitgesloten) === '0';
    else inv.toegang_uitgesloten = false;
    return { invoer: inv, ontbreekt: ontbreekt, uitgeslotenNodig: uitNodig };
  }

  // { invoer, uitkomst, fout, ontbreekt, uitgeslotenNodig }
  function bepaal(antw) {
    var x = invoerUit(antw), uit = { invoer: x.invoer, uitkomst: null, fout: '', ontbreekt: x.ontbreekt, uitgeslotenNodig: x.uitgeslotenNodig };
    if (x.ontbreekt.length) return uit;
    try { uit.uitkomst = CS.sealformule.bereken(x.invoer); } catch (e) { uit.fout = e.message; }
    return uit;
  }

  function radios(naam, opties, gekozen, metToelichting) {
    return opties.map(function (o, i) {
      var uitleg = metToelichting && (o.toelichting || o.voorbeeld)
        ? '<br><span class="toelichting">' + esc(o.toelichting || '') + (o.voorbeeld ? ' Voorbeeld: ' + esc(o.voorbeeld) + '.' : '') + '</span>' : '';
      return '<label class="vinkje"><input type="radio" name="' + esc(naam) + '" value="' + i + '"' + (String(gekozen) === String(i) ? ' checked' : '') + '><span>' + esc(o.label) + uitleg + '</span></label>';
    }).join('');
  }

  function extraHtml(antw, b) {
    var R = regels(), h = '';
    if (b.uitgeslotenNodig) {
      h += '<fieldset class="keuzegroep" id="fq-toegang_uitgesloten"><legend class="keuzegroep__legenda">' + esc(R.toegang_uitgesloten.vraag) + '</legend>' +
        radios('fq-toegang_uitgesloten', R.toegang_uitgesloten.opties, antw.toegang_uitgesloten, false) +
        '<p class="toelichting">' + esc(R.toegang_regel) + '</p></fieldset>';
    }
    var wmq = R.vragen.filter(function (q) { return q.factor === 'wettelijk_minimum'; })[0];
    if (wmq && antw.wettelijk_minimum !== undefined && wmq.opties[Number(antw.wettelijk_minimum)] && wmq.opties[Number(antw.wettelijk_minimum)].waarde !== 0) {
      h += '<div class="veld"><label class="veld__label" for="fq-wm_niveau">Minimumniveau volgens de wet of het beleid</label>' +
        '<select class="keuze" id="fq-wm_niveau"><option value="">Kies</option>' + [1, 2, 3, 4].map(function (n) { return '<option value="' + n + '"' + (String(antw.wm_niveau) === String(n) ? ' selected' : '') + '>SEAL-' + n + '</option>'; }).join('') + '</select></div>' +
        '<div class="veld"><label class="veld__label" for="fq-wm_bron">Vindplaats en datum</label>' +
        '<input class="invoer" type="text" id="fq-wm_bron" autocomplete="off" value="' + esc(antw.wm_bron || '') + '"></div>';
    }
    return h;
  }

  function profielHtml(u) {
    var rij = CS.sealformule.DOELEN.map(function (d) {
      var n = u.per_doel[d], e = u.eis[d];
      return '<tr><th scope="row">' + esc(d) + '</th><td>' + (n == null ? 'n.v.t.' : 'SEAL-' + n) + '</td><td>' + (e == null ? 'n.v.t.' : (e ? 'SEAL-' + e : 'geen')) + '</td><td>' + esc(u.vorm[d]) +
        '</td><td>' + esc(u.redenen[d] || '') + '</td></tr>';
    }).join('');
    return '<div class="tabel-wrap"><table class="tabel"><caption class="verborgen">Profiel per soevereiniteitsdoel</caption><thead><tr><th scope="col">Doel</th><th scope="col">Streefniveau</th><th scope="col">Minimumeis</th><th scope="col">Vorm</th><th scope="col">Reden</th></tr></thead><tbody>' + rij + '</tbody></table></div>';
  }
  function lijstHtml(items) { return items && items.length ? '<ul class="lijst">' + items.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' : ''; }

  // Uitkomst: streefniveau, minimumeis, profiel per doel en redenen.
  function uitkomstHtml(b, bevestigd) {
    if (b.fout) return '<div class="melding melding--fout" role="alert"><p>' + esc(b.fout) + '</p></div>';
    if (b.ontbreekt.length) return '<div class="melding"><p>Beantwoord alle vragen om het niveau te zien. Nog open: ' + b.ontbreekt.length + '.</p></div>';
    var u = b.uitkomst;
    if (u.streefniveau == null) return '<div class="melding melding--waarschuwing"><p>' + esc(u.toelichting) + '</p></div>';
    var h = '<div class="melding melding--succes"><p><strong>Streefniveau SEAL-' + u.streefniveau + '</strong>, minimumeis SEAL-' + u.eisniveau + '.</p>' +
      (u.bepalend.length ? '<p>Bepaald door: ' + esc(u.bepalend.join(', ')) + '.</p>' : '') + '</div>';
    h += '<h3 class="tussenkop">Profiel per soevereiniteitsdoel</h3>' + profielHtml(u);
    if (u.marktwaarschuwing) h += '<p class="toelichting">' + esc(u.marktwaarschuwing) + '</p>';
    if (u.waarschuwingen.length) h += '<div class="melding melding--waarschuwing">' + lijstHtml(u.waarschuwingen) + '</div>';
    if (u.bewijsplicht.length) h += '<p>Bewijsplicht</p>' + lijstHtml(u.bewijsplicht);
    if (u.motivering_verplicht) h += '<p class="toelichting">' + esc(regels().motivering) + '</p>';
    h += '<p class="toelichting">' + esc(u.geldt_voor) + '</p>';
    h += '<label class="vinkje"><input type="checkbox" id="formule-bevestig"' + (bevestigd ? ' checked' : '') + '><span>Ik bevestig streefniveau SEAL-' + u.streefniveau + ' als niveau voor dit systeem</span></label>';
    return h;
  }

  function formuleVan(z) {
    if (!z.formule || typeof z.formule !== 'object') z.formule = {};
    var f = z.formule;
    if (!f.antw || typeof f.antw !== 'object') f.antw = {};
    if (typeof f.sleutel !== 'string') f.sleutel = '';
    f.bevestigd = f.bevestigd === true;
    return f;
  }

  // Het volledige blok voor het aankoopscherm.
  function blokHtml(z) {
    if (!beschikbaar()) return '';
    var R = regels(), f = formuleVan(z), b = bepaal(f.antw);
    var vragen = R.vragen.map(function (q) {
      return '<fieldset class="keuzegroep" id="fq-' + esc(q.id) + '"><legend class="keuzegroep__legenda">' + esc(q.vraag) + '</legend>' +
        radios('fq-' + q.id, q.opties, f.antw[q.id], q.factor !== 'scope') + '</fieldset>';
    }).join('');
    return '<h2 class="tussenkop">SEAL-formule versie ' + esc(R.versie) + '</h2>' +
      '<details class="uitklap"><summary>Invulregels</summary>' + lijstHtml(R.invulregel) + '</details>' +
      vragen + '<div id="formule-extra">' + extraHtml(f.antw, b) + '</div>' +
      '<div id="formule-uitkomst" aria-live="polite">' + uitkomstHtml(b, f.bevestigd) + '</div>';
  }

  // Neemt de uitkomst over in state.zelf (niveau voor CS.selectie.selecteer). Geeft true als het een formuleveld was.
  function verwerk(e, el, state, app) {
    var t = e.target;
    if (!t || !t.id && !t.name) return false;
    var z = state.zelf, f = formuleVan(z), nieuw = false;
    var m = /^fq-(.+)$/.exec(t.name || '') ;
    if (t.id === 'formule-bevestig') { f.bevestigd = !!t.checked; app.bewaar(); return true; }
    if (m && t.type === 'radio') { f.antw[m[1]] = t.value; }
    else if (t.id === 'fq-wm_niveau') f.antw.wm_niveau = t.value;
    else if (t.id === 'fq-wm_bron') f.antw.wm_bron = t.value;
    else return false;
    var b = bepaal(f.antw), sleutel = JSON.stringify(b.invoer) + '|' + b.ontbreekt.join(',');
    if (sleutel !== f.sleutel) { f.sleutel = sleutel; f.bevestigd = false; }
    f.invoer = b.ontbreekt.length ? null : b.invoer;
    z.niveau = b.uitkomst && b.uitkomst.streefniveau != null ? 'seal' + b.uitkomst.streefniveau : '';
    var ex = el.querySelector('#formule-extra'), ui = el.querySelector('#formule-uitkomst');
    if (ex && t.type !== 'text' && t.id !== 'fq-wm_niveau') ex.innerHTML = extraHtml(f.antw, b);
    if (ui) ui.innerHTML = uitkomstHtml(b, f.bevestigd);
    app.bewaar();
    return true;
  }

  function fouten(state) {
    var z = state.zelf || {}, f = formuleVan(z), b = bepaal(f.antw), uit = [];
    if (b.ontbreekt.length) uit.push({ veldId: 'fq-' + b.ontbreekt[0], tekst: 'Beantwoord alle vragen van de SEAL-formule.' });
    else if (b.fout) uit.push({ veldId: 'formule-uitkomst', tekst: b.fout });
    else if (b.uitkomst.streefniveau == null) uit.push({ veldId: 'formule-uitkomst', tekst: 'De formule geeft geen SEAL-niveau: ' + b.uitkomst.toelichting });
    else if (!f.bevestigd) uit.push({ veldId: 'formule-bevestig', tekst: 'Bevestig het niveau.' });
    return uit;
  }

  // Opname in de export: formule-invoer en uitkomst (opnieuw berekend uit de bewaarde antwoorden).
  function exportVan(state) {
    var z = state && state.zelf;
    if (!z || z.via !== 'formule' || !beschikbaar()) return null;
    var b = bepaal(formuleVan(z).antw);
    if (!b.uitkomst) return null;
    return { formule: 'SEAL-formule versie ' + CS.sealformule.VERSIE, invoer: b.invoer, uitkomst: b.uitkomst, bevestigd: formuleVan(z).bevestigd };
  }
  function resultaatHtml(state) {
    var x = exportVan(state);
    if (!x) return '';
    var u = x.uitkomst;
    return '<h2 class="tussenkop">SEAL-formule versie ' + esc(CS.sealformule.VERSIE) + '</h2>' +
      '<p>Streefniveau SEAL-' + u.streefniveau + ', minimumeis SEAL-' + u.eisniveau + '. De eisen hieronder volgen uit het streefniveau.</p>' +
      profielHtml(u) + lijstHtml(u.bepalend.length ? ['Bepaald door: ' + u.bepalend.join(', ')] : []);
  }

  CS.formuleUi = { beschikbaar: beschikbaar, invoerUit: invoerUit, bepaal: bepaal, blokHtml: blokHtml, verwerk: verwerk, fouten: fouten, exportVan: exportVan, resultaatHtml: resultaatHtml, profielHtml: profielHtml };
})(typeof globalThis !== 'undefined' ? globalThis : this);
