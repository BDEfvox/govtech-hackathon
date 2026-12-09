// thema.js: licht of donker voor alle pagina's van de UI (routekaart, Proef, prototype, testpagina).
// Zonder keuze volgt de pagina het systeem. Een keuze blijft bewaard in deze browser en geldt ook in een iframe.
// Laad dit script in de <head>, vóór de stijlbladen, zodat de pagina niet knippert: <script src="thema.js"></script>
// Voor een schermafbeelding of demo: ?thema=dark of ?thema=light in de URL (wordt niet bewaard).
(function () {
  var SLEUTEL = 'inkooptafel-thema';
  var d = document.documentElement;
  var geldig = function (v) { return v === 'dark' || v === 'light' ? v : null; };

  function bewaard() {
    try { return geldig(window.localStorage.getItem(SLEUTEL)); } catch (e) { return null; }
  }
  function uitUrl() {
    try { return geldig(new URLSearchParams(window.location.search).get('thema')); } catch (e) { return null; }
  }
  function pasToe(v) {
    if (v) d.dataset.theme = v; else delete d.dataset.theme;
  }
  function meld() {
    d.dispatchEvent(new CustomEvent('themawissel', { detail: window.thema.huidig() }));
  }

  pasToe(uitUrl() || bewaard());

  window.thema = {
    /** 'dark' of 'light': wat de pagina nu toont. */
    huidig: function () {
      return geldig(d.dataset.theme) || (window.matchMedia && window.matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light');
    },
    /** Kies 'dark' of 'light'; null volgt weer het systeem. */
    zet: function (v) {
      v = geldig(v);
      pasToe(v);
      try { if (v) window.localStorage.setItem(SLEUTEL, v); else window.localStorage.removeItem(SLEUTEL); } catch (e) { /* zonder opslag geldt de keuze tot de pagina sluit */ }
      meld();
    },
    wissel: function () { this.zet(this.huidig() === 'dark' ? 'light' : 'dark'); },
  };

  // Een keuze in een ander venster of in de omliggende pagina (iframe) meteen overnemen.
  window.addEventListener('storage', function (e) {
    if (e.key === SLEUTEL) { pasToe(bewaard()); meld(); }
  });
})();
