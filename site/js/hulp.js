/* Gedeelde hulpfuncties voor de wizard (index.html). Laadt als eerste script. */
(function (root) {
  var CS = root.CS = root.CS || {};

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function lijst(x) { return Array.isArray(x) ? x : []; }
  function eigen(o, k) { return !!o && Object.prototype.hasOwnProperty.call(o, k); }

  function zonderDiakrieten(s) {
    var t = String(s == null ? '' : s).toLowerCase();
    try { t = t.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); } catch (e) { /* oud */ }
    return t;
  }
  function norm(s) { return zonderDiakrieten(s).replace(/[^a-z0-9]+/g, ' ').trim(); }

  function slug(s, standaard) {
    var d = standaard || '';
    return String(s || d).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || d;
  }

  function meervoud(n, een, meer) { return n + ' ' + (n === 1 ? een : meer); }

  var MAANDEN = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
  function vandaag() { return new Date().toISOString().slice(0, 10); }
  function datumTekst(d) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d || '');
    return m ? m[3] + '-' + m[2] + '-' + m[1] : (d || '');
  }
  function datumLang(d) {
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(d || '');
    return m ? parseInt(m[3], 10) + ' ' + MAANDEN[parseInt(m[2], 10) - 1] + ' ' + m[1] : String(d || '');
  }

  function download(naam, inhoud, mime, opties) {
    var o = opties || {};
    var doe = function () {
      var blob = new Blob([inhoud], { type: mime || 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url; a.download = naam; a.style.display = 'none';
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    };
    if (o.stil) {
      try { doe(); } catch (e) { /* geen download mogelijk */ }
      return;
    }
    doe();
  }

  // Geeft string of null als localStorage werkt, undefined als localStorage ontbreekt of blokkeert.
  function opslagLees(sleutel) {
    try {
      if (root.localStorage) return root.localStorage.getItem(sleutel);
    } catch (e) { /* opslag geblokkeerd */ }
    return undefined;
  }
  function opslagSchrijf(sleutel, tekst) {
    try {
      if (root.localStorage) { root.localStorage.setItem(sleutel, tekst); return true; }
    } catch (e) { /* opslag geblokkeerd */ }
    return false;
  }
  function opslagLeesJson(sleutel, standaard) {
    var ruw = opslagLees(sleutel);
    if (ruw == null) return standaard;
    try { var d = JSON.parse(ruw); return d == null ? standaard : d; } catch (e) { return standaard; }
  }
  function opslagSchrijfJson(sleutel, waarde) {
    return opslagSchrijf(sleutel, JSON.stringify(waarde));
  }

  function zoekOpId(arr, id) {
    var l = lijst(arr);
    for (var i = 0; i < l.length; i++) { if (l[i] && l[i].id === id) return l[i]; }
    return null;
  }
  function soortLabel(id, standaard) {
    var s = zoekOpId(CS.regels && CS.regels.gegevenssoorten, id);
    if (s && s.label) return s.label;
    return standaard !== undefined ? standaard : (id || '');
  }
  function tenderLabel(id, standaard) {
    var t = zoekOpId(CS.tendersoorten, id);
    if (t) return t.label || t.naam || t.id || '';
    return standaard !== undefined ? standaard : (id || '');
  }

  CS.esc = esc;
  CS.hulp = {
    esc: esc, lijst: lijst, eigen: eigen,
    zonderDiakrieten: zonderDiakrieten, norm: norm, slug: slug, meervoud: meervoud,
    MAANDEN: MAANDEN, vandaag: vandaag, datumTekst: datumTekst, datumLang: datumLang,
    download: download,
    opslagLees: opslagLees, opslagSchrijf: opslagSchrijf,
    opslagLeesJson: opslagLeesJson, opslagSchrijfJson: opslagSchrijfJson,
    zoekOpId: zoekOpId, soortLabel: soortLabel, tenderLabel: tenderLabel
  };

  // localStorage met een kopie in het geheugen, voor als de browser de opslag blokkeert (geheugen.js, consensus.js).
  CS.hulp.opslagMetReserve = function () {
    const reserve = {};
    return {
      // Geeft altijd een object; {} als er niets bruikbaars staat.
      lees(sleutel) {
        const ruw = opslagLees(sleutel) ?? reserve[sleutel];
        try {
          const d = ruw ? JSON.parse(ruw) : null;
          return d && typeof d === 'object' ? d : {};
        } catch (e) { return {}; }
      },
      schrijf(sleutel, waarde) {
        const tekst = JSON.stringify(waarde);
        reserve[sleutel] = tekst;
        opslagSchrijf(sleutel, tekst);
      }
    };
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

/* Gedeeld door de schermen Archief en Onboarding (schermen-archief.js, schermen-onboarding.js). */
(function (root) {
  var CS = root.CS, H = CS.hulp;

  // De organisatie van een scherm: eenmalig uit de aankoop (zolang ui.org null is), daarna wat de gebruiker typt.
  H.orgVan = function (ui, state) {
    if (ui.org === null) ui.org = ((state.aankoop || {}).organisatie || '').trim();
    return ui.org;
  };
  // Tekstveld voor de organisatie, met alle overheidsorganisaties als suggestie.
  H.orgVeld = function (id, lijstId, label, waarde, na) {
    var namen = ((CS.organisaties && CS.organisaties.groepen) || []).reduce(function (l, g) { return l.concat(g.namen || []); }, []);
    return '<div class="veld"><label class="veld__label" for="' + id + '">' + label + '</label>' +
      '<input class="invoer" type="text" id="' + id + '" list="' + lijstId + '" autocomplete="off" value="' + H.esc(waarde) + '">' +
      '<datalist id="' + lijstId + '">' + namen.map(function (n) { return '<option value="' + H.esc(n) + '"></option>'; }).join('') +
      '</datalist>' + (na || '') + '</div>';
  };
  H.tabel = function (klasse, koppen, rijen) {
    return '<div class="tabelwrap"><table class="' + klasse + '"><thead><tr>' +
      koppen.map(function (k) { return '<th scope="col">' + k + '</th>'; }).join('') +
      '</tr></thead><tbody>' + rijen + '</tbody></table></div>';
  };
  H.downloadJson = function (naam, tekst) { H.download(naam, tekst, 'application/json', { stil: true }); };
  // Belofte met de tekst van een gekozen bestand; FileReader voor browsers zonder File.text().
  H.leesBestand = function (bestand) {
    if (bestand.text) return bestand.text();
    return new Promise(function (ok, nee) {
      var fr = new FileReader();
      fr.onload = function () { ok(fr.result); };
      fr.onerror = nee;
      fr.readAsText(bestand);
    });
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
