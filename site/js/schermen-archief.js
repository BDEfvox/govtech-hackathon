(function (root) {
  const CS = root.CS = root.CS || {};
  CS.schermen = CS.schermen || [];
  const H = CS.hulp, { esc, datumTekst } = H;
  const ui = { org: null, bevestig: '', zoek: '', bericht: '' };

  // tenderId moet een sessie-herstel overleven.
  const basisState = CS.nieuweState;
  CS.nieuweState = () => Object.assign(basisState(), { tenderId: '' });

  const knop = (soort, actie, waarde, tekst) =>
    `<button type="button" class="knop knop--${soort} knop--klein" data-archief-${actie}="${waarde}">${tekst}</button>`;

  function rijHtml(t) {
    const id = esc(t.id);
    const knoppen = ui.bevestig === t.id
      ? `<span>Weet u het zeker?</span> ${knop('secundair', 'ja', id, 'Ja, verwijder')} ${knop('link', 'nee', 1, 'Nee')}`
      : `${knop('secundair', 'open', id, 'Open')} ${knop('link', 'kopie', id, 'Maak kopie')} ${knop('link', 'verwijder', id, 'Verwijder')}`;
    // data-l: de kolomnaam, die op de telefoon voor de waarde staat (stijl-paneel.css, archief).
    return `<tr data-tender="${id}"><th scope="row">${esc(t.titel)}</th><td data-l="Datum">${esc(datumTekst(t.datum))}</td>` +
      `<td data-l="Gegevens">${esc(t.aantal)}</td><td data-l="Niveaus">${esc((t.niveaus || []).join(', '))}</td><td>${knoppen}</td></tr>`;
  }
  function tabelHtml(org) {
    if (!org.trim()) return '<p>Kies een organisatie om het archief te zien.</p>';
    if (!CS.geheugen.tenders(org).length) return '<p>Er zijn nog geen tenders bewaard voor deze organisatie.</p>';
    const gevonden = CS.geheugen.tenders(org, ui.zoek);
    if (!gevonden.length) return '<p>Geen tenders gevonden bij deze zoekterm.</p>';
    return H.tabel('tabel tabel--compact', ['Tender', 'Datum', 'Gegevens', 'Niveaus', 'Acties'], gevonden.map(rijHtml).join(''));
  }
  const berichtHtml = () => (ui.bericht ? `<p>${esc(ui.bericht)}</p>` : '');

  CS.schermen.push({
    id: 'archief', volgorde: 0.5, titel: 'Archief', kort: 'Archief', inVoortgang: false, geenVolgende: true, inhoudBreed: true,
    render(state) {
      const org = H.orgVan(ui, state);
      return H.orgVeld('archief-organisatie', 'archief-organisaties', 'Organisatie', org) +
        '<div class="veld"><label class="veld__label" for="archief-zoek">Zoeken in het archief</label>' +
        `<input class="invoer" type="search" id="archief-zoek" autocomplete="off" value="${esc(ui.zoek)}"></div>` +
        `<div id="archief-tabel" aria-live="polite">${tabelHtml(org)}</div>` +
        '<div class="knoppenrij">' +
        '<button type="button" class="knop knop--secundair" data-archief-export="1">Exporteer als bestand</button> ' +
        '<label class="knop knop--secundair" for="archief-import">Importeer een bestand</label>' +
        '<input class="verborgen" type="file" id="archief-import" accept=".json,application/json"></div>' +
        `<div id="archief-bericht" role="status" aria-live="polite">${berichtHtml()}</div>`;
    },
    koppel(el, state, app) {
      const zet = (kiezer, eigenschap, waarde) => { const x = el.querySelector(kiezer); if (x) x[eigenschap] = waarde; };
      const focus = (kiezer) => el.querySelector(kiezer)?.focus();
      const ververs = () => zet('#archief-tabel', 'innerHTML', tabelHtml(ui.org || ''));
      const melding = (tekst) => { ui.bericht = tekst; zet('#archief-bericht', 'innerHTML', berichtHtml()); };

      el.addEventListener('input', (e) => {
        if (e.target.id === 'archief-organisatie') { ui.org = e.target.value; ui.bevestig = ''; melding(''); ververs(); }
        else if (e.target.id === 'archief-zoek') { ui.zoek = e.target.value; ui.bevestig = ''; ververs(); }
      });
      el.addEventListener('change', (e) => {
        const t = e.target;
        if (t.id !== 'archief-import') return;
        const bestand = t.files && t.files[0];
        if (!bestand) return;
        H.leesBestand(bestand).then((tekst) => {
          const r = CS.geheugen.importeerTenders(tekst);
          if (!r.ok) { melding('Dit bestand is geen geldig archief.'); return; }
          Object.assign(ui, { org: r.organisatie, zoek: '', bevestig: '' });
          zet('#archief-organisatie', 'value', r.organisatie);
          zet('#archief-zoek', 'value', '');
          melding(`${H.meervoud(r.aantal, 'tender', 'tenders')} geïmporteerd.`);
          ververs();
        }, () => melding('Dit bestand is niet te lezen.'));
        t.value = '';
      });
      el.addEventListener('click', (e) => {
        const b = e.target.closest?.('button');
        if (!b) return;
        const data = (actie) => b.getAttribute(`data-archief-${actie}`);
        let id;
        if ((id = data('open'))) {
          const s = CS.geheugen.laadTender(ui.org, id);
          if (!s) return;
          Object.assign(s, { tenderId: id, verst: 'resultaat', stap: 'resultaat' });
          app.state = s;
          app.bewaar();
          app.gaNaar('resultaat');
        } else if ((id = data('kopie'))) {
          const nieuw = CS.geheugen.kopieerTender(ui.org, id);
          melding(nieuw ? 'Kopie gemaakt.' : 'Kopie maken is niet gelukt.');
          ververs();
          if (nieuw) focus(`[data-archief-open="${nieuw}"]`);
        } else if ((id = data('verwijder'))) {
          ui.bevestig = id; ververs();
          focus('[data-archief-ja]');
        } else if (data('nee')) {
          ui.bevestig = ''; ververs();
        } else if ((id = data('ja'))) {
          CS.geheugen.verwijderTender(ui.org, id);
          if (state.tenderId === id) state.tenderId = '';
          ui.bevestig = ''; melding('Tender verwijderd.'); ververs();
        } else if (data('export')) {
          if (!(ui.org || '').trim()) { melding('Kies eerst een organisatie.'); return; }
          H.downloadJson(`archief-${H.slug(ui.org, 'organisatie')}.json`, CS.geheugen.exporteerTenders(ui.org));
        }
      });
    },
    valideer: () => []
  });

  // Een tender komt in het archief zodra het resultaatscherm is bereikt, en wordt daar bijgewerkt.
  const app = CS.app;
  function bewaarResultaat() {
    if (app.state && app.state.stap === 'resultaat') {
      CS.geheugen.bewaarTender(app.state);
      app.bewaar();
    }
  }
  // Het archief hoort niet in de gewone stappenreeks: sla het over bij Volgende en Vorige.
  const { volgende, vorige, gaNaar } = app;
  app.volgende = (...args) => {
    if (app.state.stap === 'start') { app.gaNaar('aankoop'); return; }
    volgende.apply(app, args);
    bewaarResultaat();
  };
  app.gaNaar = (...args) => { gaNaar.apply(app, args); bewaarResultaat(); };
  app.vorige = (...args) => {
    if (app.state.stap === 'aankoop') { app.gaNaar('start'); return; }
    vorige.apply(app, args);
  };

  if (typeof document === 'undefined') return;
  ['change', 'click', 'input'].forEach((soort) => {
    document.addEventListener(soort, () => setTimeout(bewaarResultaat, 0), true);
  });
  // Link "Archief" in de voettekst.
  document.addEventListener('click', (e) => {
    if (!e.target.closest?.('#archief-link')) return;
    e.preventDefault();
    Object.assign(ui, { org: null, bevestig: '', zoek: '', bericht: '' });
    CS.app.gaNaar('archief');
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
