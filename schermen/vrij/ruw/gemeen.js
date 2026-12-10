// Gedeeld door de drie ruwe ideeën: de stand (alleen de invoer), rekenen met de kern en een zoekveld voor de soort inkoop.
// Ruw: elke wijziging begint een nieuw dossier; redenen en opslaan zitten alleen in de uitgewerkte variant.
(function () {
  var Kern = window.Kern, naslag = Kern.naslag();
  var stand = { invoer: { naam: '', organisatie: '', organisatieSoort: 'onbekend', tendersoort: null, omschrijving: '', gegevens: {} } };
  var door = { wie: 'Ambtenaar', rol: 'ambtenaar', wanneer: new Date().toISOString() };
  function el(naam, attrs, kinderen) {
    var e = document.createElement(naam);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === 'tekst') e.textContent = attrs[k]; else if (k.slice(0, 2) === 'op') e.addEventListener(k.slice(2), attrs[k]); else if (attrs[k] != null && attrs[k] !== false) e.setAttribute(k, attrs[k]);
    });
    (kinderen || []).forEach(function (k) { if (k != null) e.appendChild(typeof k === 'string' ? document.createTextNode(k) : k); });
    return e;
  }
  function dossier() { return Kern.beginDossier(stand.invoer, door, { id: 'ruw' }); }
  // Het niveau als alleen deze gegevenssoort erin zou staan: de kern rekent, het scherm toont.
  function niveauBij(soortId) {
    var g = {}; naslag.gegevenssoorten.forEach(function (s) { g[s.id] = s.id === soortId ? 'ja' : 'nee'; });
    return Kern.bepaalNiveau(Object.assign({}, stand.invoer, { gegevens: g, scope: { leveringsmodel: [], applicaties: null, toegangLeverancier: 'weet-ik-niet', toegangOnderbouwing: '' }, voorwaarden: {} })).eis;
  }
  // Zoekveld: typ een paar letters, kies uit de lijst. Zoekt in de namen van de 107 soorten.
  function zoekSoort(naKeuze) {
    var lijst = el('ul', { class: 'treffers', role: 'listbox' });
    var veld = el('input', { type: 'text', id: 'soort', 'aria-label': 'Wat koopt u in?', placeholder: 'typ bijvoorbeeld: zaak', autocomplete: 'off', opinput: function () {
      var q = veld.value.trim().toLowerCase(); lijst.textContent = '';
      if (q.length < 2) return;
      naslag.tendersoorten.filter(function (t) { return t.naam.toLowerCase().indexOf(q) >= 0; }).slice(0, 6).forEach(function (t) {
        lijst.appendChild(el('li', {}, [el('button', { type: 'button', 'data-soort': t.id, tekst: t.naam, opclick: function () { stand.invoer.tendersoort = t.id; stand.invoer.naam = t.naam; naKeuze(); } })]));
      });
    } });
    return el('span', { class: 'zoek' }, [veld, lijst]);
  }
  function soortNaam() { var t = naslag.tendersoorten.find(function (x) { return x.id === stand.invoer.tendersoort; }); return t ? t.naam : null; }
  function antwoord(id) { return stand.invoer.gegevens[id] || 'weet-ik-niet'; }
  function restNiet() { naslag.gegevenssoorten.forEach(function (s) { if (antwoord(s.id) === 'weet-ik-niet') stand.invoer.gegevens[s.id] = 'nee'; }); }
  window.Ruw = { Kern: Kern, naslag: naslag, stand: stand, el: el, dossier: dossier, niveauBij: niveauBij, zoekSoort: zoekSoort, soortNaam: soortNaam, antwoord: antwoord, restNiet: restNiet };
})();
