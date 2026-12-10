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
//   Opslag.opgeruimd                  → namen van dossiers die zijn verwijderd omdat de opslag vol was (zie onder)
//   Opslag.stand()                    → alles in één object ({ dossiers, kantoor, huidig }), voor tests
//
// Elk dossier, het Kantoor en de keuze "huidig" staan onder een eigen sleutel. Twee tabbladen die vlak na elkaar
// bewaren, overschrijven zo elkaars werk niet: de ambtenaar schrijft zijn dossier, de werkbank het Kantoor.
// Schrijven twee tabbladen tegelijk hetzelfde dossier of allebei het Kantoor, dan wint de laatste.
//
// De browser geeft ongeveer vijf miljoen tekens; een dossier is er ruim een kwart miljoen. Is de opslag vol, dan
// gaat het oudste dossier weg dat niet het huidige is, en staat de naam in Opslag.opgeruimd (ook voor andere tabbladen).
//
// Zonder server delen tabbladen de opslag alleen als ze van dezelfde herkomst komen. In Chrome geldt dat ook voor
// bestanden die rechtstreeks van schijf zijn geopend (file://); in Firefox en Safari niet altijd. Gebruik voor een
// demo met twee rollen daarom één browser, of een lokale server.
(function (w) {
  'use strict';
  var VOOR = 'inkooptafel-v1:', DOSSIER = VOOR + 'd:', KOP = VOOR + 'm:', KANTOOR = VOOR + 'kantoor', HUIDIG = VOOR + 'huidig', OPGERUIMD = VOOR + 'opgeruimd';
  var geheugen = {}, luisteraars = [], werkt = true;

  // ------------------------------------------------------------------ laag: sleutel en tekst, met het geheugen als uitweg
  function haal(sleutel) {
    if (werkt) { try { return w.localStorage.getItem(sleutel); } catch (e) { werkt = false; } }
    return Object.prototype.hasOwnProperty.call(geheugen, sleutel) ? geheugen[sleutel] : null;
  }
  function weg(sleutel) {
    delete geheugen[sleutel];
    if (werkt) { try { w.localStorage.removeItem(sleutel); } catch (e) { werkt = false; } }
  }
  function sleutels(begin) {
    var uit = [], i, k;
    if (werkt) {
      try { for (i = 0; i < w.localStorage.length; i++) { k = w.localStorage.key(i); if (k && k.indexOf(begin) === 0) uit.push(k); } return uit; }
      catch (e) { werkt = false; uit = []; }
    }
    for (k in geheugen) if (Object.prototype.hasOwnProperty.call(geheugen, k) && k.indexOf(begin) === 0) uit.push(k);
    return uit;
  }
  function zet(sleutel, tekst) {
    geheugen[sleutel] = tekst;
    while (werkt) {
      try { w.localStorage.setItem(sleutel, tekst); return; }
      catch (e) {
        var vol = e && (e.name === 'QuotaExceededError' || e.name === 'NS_ERROR_DOM_QUOTA_REACHED' || e.code === 22 || e.code === 1014);
        var oud = vol ? oudsteAndere(sleutel) : null;
        if (!oud) { neemOver(); return; }          // niets meer op te ruimen, of opslag geweigerd: verder in het geheugen
        weg(DOSSIER + oud.id); weg(KOP + oud.id);
        try { w.localStorage.setItem(OPGERUIMD, JSON.stringify((json(OPGERUIMD) || []).concat(oud.naam))); } catch (f) { /* de melding past er niet bij */ }
      }
    }
  }
  // De browser weigert opslag: wat er al stond, gaat mee naar het geheugen van dit tabblad.
  function neemOver() {
    var i, k;
    try { for (i = 0; i < w.localStorage.length; i++) { k = w.localStorage.key(i); if (k && k.indexOf(VOOR) === 0 && !(k in geheugen)) geheugen[k] = w.localStorage.getItem(k); } } catch (e) { /* niets te lezen */ }
    werkt = false;
  }
  function json(sleutel) { var t = haal(sleutel); if (!t) return null; try { return JSON.parse(t); } catch (e) { return null; } }

  // ------------------------------------------------------------------ dossiers
  function koppen() {
    return sleutels(KOP).map(function (k) {
      var kop = json(k) || {}, id = k.slice(KOP.length);
      return { id: id, naam: kop.naam || id, bijgewerkt: kop.bijgewerkt || '', status: kop.status, niveau: kop.niveau };
    }).sort(function (a, b) { return a.bijgewerkt < b.bijgewerkt ? 1 : -1; });
  }
  function huidig() { var id = haal(HUIDIG); return id && haal(KOP + id) ? id : null; }
  function oudsteAndere(sleutel) {
    var nu = huidig(), rij = koppen().filter(function (d) { return d.id !== nu && DOSSIER + d.id !== sleutel && KOP + d.id !== sleutel; });
    return rij.length ? rij[rij.length - 1] : null;
  }
  function leegKantoor() { return { vorm: 1, zaken: [], bibliotheek: {} }; }

  var Opslag = {
    get werkt() { return werkt; },
    get opgeruimd() { return json(OPGERUIMD) || []; },

    dossiers: koppen,

    leesDossier: function (id) {
      var tekst = haal(DOSSIER + id);
      return tekst ? w.Kern.laad(tekst) : null;
    },

    schrijfDossier: function (dossier, opties) {
      zet(DOSSIER + dossier.id, w.Kern.bewaar(dossier));
      zet(KOP + dossier.id, JSON.stringify({
        naam: (dossier.invoer && dossier.invoer.naam) || dossier.id,
        bijgewerkt: new Date().toISOString(),
        status: dossier.status,
        niveau: dossier.niveau && dossier.niveau.geldend
      }));
      if (!opties || opties.huidig !== false) zet(HUIDIG, dossier.id);
    },

    verwijderDossier: function (id) {
      weg(DOSSIER + id); weg(KOP + id);
      if (haal(HUIDIG) === id) weg(HUIDIG);
    },

    huidig: huidig,
    zetHuidig: function (id) { if (id) zet(HUIDIG, id); else weg(HUIDIG); },

    leesKantoor: function () { return json(KANTOOR) || leegKantoor(); },
    schrijfKantoor: function (kantoor) { zet(KANTOOR, JSON.stringify(kantoor)); },
    zetVoorbeeldKantoor: function (nu) { Opslag.schrijfKantoor(w.Kern.voorbeeldKantoor(nu || new Date().toISOString())); },

    bijWijziging: function (functie) { luisteraars.push(functie); },

    wis: function () {
      sleutels(VOOR).forEach(weg);
      geheugen = {};
    },

    stand: function () {
      var dossiers = {};
      koppen().forEach(function (d) { dossiers[d.id] = { naam: d.naam, bijgewerkt: d.bijgewerkt, status: d.status, niveau: d.niveau, tekst: haal(DOSSIER + d.id) }; });
      return { dossiers: dossiers, kantoor: json(KANTOOR), huidig: huidig() };
    }
  };

  w.addEventListener('storage', function (gebeurtenis) {
    if (gebeurtenis.key === null || gebeurtenis.key.indexOf(VOOR) === 0) luisteraars.forEach(function (f) { f(); });
  });

  w.Opslag = Opslag;
})(window);
