// Eén opslagplek voor alle schermen, in de browser (localStorage).
// Zo ziet de werkbank van het Kantoor de zaken die een ambtenaar in een ander scherm instuurde, en ziet de
// ambtenaar het besluit terug. Alleen opslag: rekenen doet de kern (kern/dist/kern.js, globaal `Kern`).
//
// Gebruik (klassiek script, na kern.js):  <script src="../gedeeld/opslag.js"></script>
//   Opslag.dossiers()                 → [{ id, naam, bijgewerkt, status, niveau }], nieuwste eerst
//   Opslag.leesDossier(id)            → Dossier of null
//   Opslag.schrijfDossier(dossier)    → bewaart het dossier (met Kern.bewaar) en maakt het het huidige
//   Opslag.schrijfDossier(dossier, { huidig: false })  → bewaart alleen; voor de werkbank, die dossiers van anderen bijwerkt
//   Opslag.verwijderDossier(id)
//   Opslag.huidig() / Opslag.zetHuidig(id)   → het dossier waar de ambtenaar mee bezig is
//   Opslag.leesKantoor()              → het ene gedeelde Kantoor (leeg bij het begin: geen eis is beoordeeld)
//   Opslag.schrijfKantoor(kantoor)
//   Opslag.zetVoorbeeldKantoor(nu)    → begin met Kern.voorbeeldKantoor: een als voorbeeld gemerkte jurist keurde de bibliotheek goed
//   Opslag.bijWijziging(functie)      → wordt aangeroepen als een ander tabblad iets bewaarde
//   Opslag.wis()                      → alles weg (nieuwe demo)
//   Opslag.werkt                      → false als de browser geen opslag toestaat; dan blijft alles in het geheugen van dit tabblad
//
// Zonder server delen tabbladen de opslag alleen als ze van dezelfde herkomst komen. In Chrome geldt dat ook voor
// bestanden die rechtstreeks van schijf zijn geopend (file://); in Firefox en Safari niet altijd. Gebruik voor een
// demo met twee rollen daarom één browser, of een lokale server.
(function (w) {
  'use strict';
  var SLEUTEL = 'inkooptafel-v1';
  var geheugen = null, luisteraars = [], werkt = true;

  function leeg() { return { versie: 1, dossiers: {}, kantoor: null, huidig: null }; }

  function lees() {
    try {
      var tekst = w.localStorage.getItem(SLEUTEL);
      if (tekst) { var stand = JSON.parse(tekst); if (stand && stand.versie === 1) return stand; }
    } catch (e) { werkt = false; }
    return geheugen || leeg();
  }

  function schrijf(stand) {
    geheugen = stand;
    try { w.localStorage.setItem(SLEUTEL, JSON.stringify(stand)); } catch (e) { werkt = false; }
  }

  function leegKantoor() { return { vorm: 1, zaken: [], bibliotheek: {} }; }

  var Opslag = {
    get werkt() { return werkt; },

    dossiers: function () {
      var d = lees().dossiers;
      return Object.keys(d).map(function (id) {
        return { id: id, naam: d[id].naam, bijgewerkt: d[id].bijgewerkt, status: d[id].status, niveau: d[id].niveau };
      }).sort(function (a, b) { return a.bijgewerkt < b.bijgewerkt ? 1 : -1; });
    },

    leesDossier: function (id) {
      var rij = lees().dossiers[id];
      return rij ? w.Kern.laad(rij.tekst) : null;
    },

    schrijfDossier: function (dossier, opties) {
      var stand = lees();
      stand.dossiers[dossier.id] = {
        naam: (dossier.invoer && dossier.invoer.naam) || dossier.id,
        bijgewerkt: new Date().toISOString(),
        status: dossier.status,
        niveau: dossier.niveau && dossier.niveau.geldend,
        tekst: w.Kern.bewaar(dossier)
      };
      if (!opties || opties.huidig !== false) stand.huidig = dossier.id;
      schrijf(stand);
    },

    verwijderDossier: function (id) {
      var stand = lees();
      delete stand.dossiers[id];
      if (stand.huidig === id) stand.huidig = null;
      schrijf(stand);
    },

    huidig: function () { var stand = lees(); return stand.huidig && stand.dossiers[stand.huidig] ? stand.huidig : null; },
    zetHuidig: function (id) { var stand = lees(); stand.huidig = id; schrijf(stand); },

    leesKantoor: function () { return lees().kantoor || leegKantoor(); },
    schrijfKantoor: function (kantoor) { var stand = lees(); stand.kantoor = kantoor; schrijf(stand); },
    zetVoorbeeldKantoor: function (nu) { Opslag.schrijfKantoor(w.Kern.voorbeeldKantoor(nu || new Date().toISOString())); },

    bijWijziging: function (functie) { luisteraars.push(functie); },

    wis: function () {
      geheugen = null;
      try { w.localStorage.removeItem(SLEUTEL); } catch (e) { werkt = false; }
    }
  };

  w.addEventListener('storage', function (gebeurtenis) {
    if (gebeurtenis.key === SLEUTEL || gebeurtenis.key === null) luisteraars.forEach(function (f) { f(); });
  });

  w.Opslag = Opslag;
})(window);
