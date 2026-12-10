(function (root) {
  const CS = root.CS = root.CS || {};
  const SLEUTEL = 'cs-wizard';
  const VERSIE = 2;
  const TITEL = 'Contractsjablonen op maat';
  const TEKSTTYPES = ['text', 'search', 'email', 'tel', 'url', 'number', 'password', ''];
  const { esc } = CS.hulp;

  CS.nieuweState = () => ({
    stap: 'start',
    verst: 'start',
    aankoop: { naam: '', organisatie: '', organisatieGroep: '', bestuurslaag: '', kritikaliteit: 'kern', tender: '', kenmerken: [] },
    zelf: { niveau: '', scope: '', omvang: 'klein' },
    aanlevering: '',
    gekozenItems: [],
    gegevensUit: [],
    invoer: { wijze: '', tekst: '', waarden: {}, omgezet: false, bron: '' },
    bestand: null,
    kolommen: [],
    gegevensBevestigd: false,
    groepen: {},
    verplaatsingen: {},
    aanpassingen: {}
  });

  // ---------- hulpfuncties ----------
  const el = (id) => (typeof document !== 'undefined' ? document.getElementById(id) : null);
  const zet = (id, html) => { const n = el(id); if (n) n.innerHTML = html; };
  const alle = (binnen, selector) => [...binnen.querySelectorAll(selector)];
  const foutTekst = (e) => (e && e.message ? e.message : String(e));
  const naamVan = (s) => s.kort || s.titel || s.id;
  const focusZonderRollen = (n) => { try { n.focus({ preventScroll: true }); } catch (e) { n.focus(); } };
  const focusTitel = () => { const h = el('titel'); if (h) h.focus(); };
  const rolNaar = (n, block) => { if (n.scrollIntoView) { try { n.scrollIntoView({ block }); } catch (e) { /* oud */ } } };

  const schermen = () => (CS.schermen || []).filter((s) => s && s.id).sort((a, b) => (a.volgorde || 0) - (b.volgorde || 0));
  const index = (lijst, id) => lijst.findIndex((s) => s.id === id);
  // Vraagt een scherm iets over de huidige state; een scherm dat daarbij vastloopt telt als 'nee'.
  const zegtJa = (s, vraag) => {
    try { return typeof s[vraag] === 'function' && s[vraag](app.state) === true; } catch (e) { return false; }
  };
  // Een scherm kan zich laten overslaan.
  const inVoortgang = (s) => s.inVoortgang !== false && !zegtJa(s, 'overslaan');
  // vanzelfOverslaan: er valt niets te kiezen (bijvoorbeeld Controle zonder onbekende gegevens).
  // Anders dan overslaan blijft het scherm in de stappenbalk staan.
  function buur(lijst, i, richting) {
    let j = i + richting;
    while (j >= 0 && j < lijst.length && (zegtJa(lijst[j], 'overslaan') || zegtJa(lijst[j], 'vanzelfOverslaan'))) j += richting;
    return j;
  }

  // Neemt uit een bewaarde state alleen waarden over die hetzelfde soort zijn als in een nieuwe state.
  function herstelState(ruw) {
    const basis = CS.nieuweState();
    if (!ruw || typeof ruw !== 'object') return basis;
    const isObject = (x) => !!x && typeof x === 'object';
    Object.keys(basis).forEach((k) => {
      if (!(k in ruw) || ruw[k] === undefined) return;
      const b = basis[k], r = ruw[k];
      if (k === 'aankoop') {
        if (!isObject(r)) return;
        Object.keys(b).forEach((veld) => {
          if (typeof r[veld] === 'string') b[veld] = r[veld];
          else if (veld === 'kenmerken' && Array.isArray(r[veld])) b[veld] = r[veld].filter((x) => typeof x === 'string');
        });
        ['richtlijnen', 'tenderAnders'].forEach((veld) => { if (typeof r[veld] === 'string') b[veld] = r[veld]; });
        return;
      }
      let past;
      if (Array.isArray(b)) past = Array.isArray(r);
      else if (b === null) past = r === null || typeof r === 'object';
      else if (typeof b === 'object') past = isObject(r) && !Array.isArray(r);
      else past = typeof r === typeof b;
      if (past) basis[k] = r;
    });
    // Ons systeem gebruikt de naam uit oude sessies als die daar nog niet is ingevuld.
    if (isObject(ruw.aftekenaar) && !Array.isArray(ruw.aftekenaar)) basis.aftekenaar = ruw.aftekenaar;
    if (typeof CS.migreerState === 'function') CS.migreerState(basis);   // oude state: tekst uit de oude wijzen komt in de richtlijnen
    return basis;
  }

  function laadOpgeslagen() {
    try {
      const ruw = root.sessionStorage && root.sessionStorage.getItem(SLEUTEL);
      const p = ruw ? JSON.parse(ruw) : null;
      return p && p.versie === VERSIE ? herstelState(p.state) : null;
    } catch (e) { return null; }
  }

  function hashStap() {
    try {
      const m = /[#&]stap=([A-Za-z0-9_-]+)/.exec(root.location.hash || '');
      return m ? m[1] : null;
    } catch (e) { return null; }
  }

  // ---------- de app ----------
  const app = CS.app = {
    state: CS.nieuweState(),
    huidig: null,
    renderMislukt: false,

    start() {
      app.state = laadOpgeslagen() || app.state;
      const lijst = schermen();
      const verst = Math.max(0, index(lijst, app.state.verst));
      const gewenst = index(lijst, hashStap());
      zet('regelstatus', '');
      bindVast();
      toon(gewenst >= 0 && gewenst <= verst ? lijst[gewenst].id : app.state.stap, { historie: 'vervang', focus: false });
    },

    gaNaar(id, opties) {
      toon(id, { historie: opties?.vanafHistorie ? 'geen' : 'duw', focus: true });
    },

    volgende() {
      const lijst = schermen();
      const i = index(lijst, app.state.stap);
      if (i < 0 || i >= lijst.length - 1 || buur(lijst, i, 1) >= lijst.length) return;
      const s = lijst[i];
      let fouten = [];
      if (!app.renderMislukt && typeof s.valideer === 'function') {
        try { fouten = s.valideer(app.state) || []; }
        catch (e) {
          toonFouten([{ tekst: 'Controleren van dit scherm mislukte: ' + (e && e.message ? e.message : e) }]);
          return;
        }
      }
      if (fouten.length) { toonFouten(fouten); return; }
      wisFouten();
      app.bewaar();
      const j = buur(lijst, i, 1);   // na het valideren: dat kan bepalen of een volgend scherm vanzelf wordt overgeslagen
      if (j < lijst.length) duw(lijst[j].id);
    },

    vorige() {
      const lijst = schermen();
      const i = index(lijst, app.state.stap);
      if (i <= 0) return;
      const j = buur(lijst, i, -1);
      if (j >= 0) duw(lijst[j].id);
    },

    herteken() {
      const s = app.huidig;
      if (!s) return;
      const actief = document.activeElement;
      const id = actief && actief.id;
      let selectie = null;
      try { if (actief && actief.selectionStart != null) selectie = [actief.selectionStart, actief.selectionEnd]; } catch (e) { /* geen tekstveld */ }
      const x = root.pageXOffset || 0, y = root.pageYOffset || 0;
      wisFouten();
      voortgang(schermen(), s);
      vulScherm(s);
      const nieuw = id ? el(id) : null;
      if (nieuw && nieuw.focus) {
        focusZonderRollen(nieuw);
        try { if (selectie && nieuw.setSelectionRange) nieuw.setSelectionRange(...selectie); } catch (e) { /* geen tekstveld */ }
      }
      root.scrollTo(x, y);
    },

    bewaar() {
      try {
        if (root.sessionStorage) root.sessionStorage.setItem(SLEUTEL, JSON.stringify({ versie: VERSIE, state: app.state }));
      } catch (e) { /* sessionStorage kan geblokkeerd zijn */ }
    },

    opnieuw(bevestigd) {
      if (bevestigd === true) doeOpnieuw();
      else vraagOpnieuw();
    }
  };

  // ---------- schermwissel ----------
  const duw = (id) => toon(id, { historie: 'duw', focus: true });

  function toon(id, o) {
    const lijst = schermen();
    if (!lijst.length) {
      app.huidig = null;
      zetTitel(TITEL, 'Er zijn geen schermen geladen');
      voortgang(lijst, null);
      zet('scherm', foutmelding('De schermen konden niet worden geladen',
        'Laad de pagina opnieuw. Blijft dit gebeuren, controleer dan of alle bestanden bij elkaar staan.'));
      zet('knoppen', '');
      return;
    }
    let i = index(lijst, id), fout = null;
    if (i < 0) { i = 0; fout = 'Het gevraagde scherm bestaat niet. U bent naar het begin gebracht.'; }
    const s = lijst[i];
    app.state.stap = s.id;
    const verst = index(lijst, app.state.verst);
    if (verst < 0 || i > verst) app.state.verst = s.id;
    app.huidig = s;

    wisFouten();
    zet('bevestiging', '');
    const hoofd = el('inhoud');
    if (hoofd) hoofd.className = 'inhoud' + (s.inhoudBreed === true ? ' inhoud--breed' : '');

    const pos = voortgang(lijst, s);
    const titelTekst = s.titel || s.kort || s.id;
    zetTitel(titelTekst, pos);
    const h = el('titel');
    if (h) h.textContent = titelTekst;

    vulScherm(s, fout);
    knoppen(lijst, i, s);
    app.bewaar();

    if (o.historie === 'duw' || o.historie === 'vervang') {
      try {
        const url = '#stap=' + s.id;
        if (o.historie === 'duw' && hashStap() !== s.id) root.history.pushState({ stap: s.id }, '', url);
        else root.history.replaceState({ stap: s.id }, '', url);
      } catch (e) { /* file:// of iframe */ }
    }
    if (o.focus !== false) {
      if (h) focusZonderRollen(h);
      root.scrollTo(0, 0);
    }
  }

  function zetTitel(titel, pos) {
    document.title = (pos ? pos + ': ' : '') + titel + ' - ' + TITEL;
  }

  // Vervangt het formulier door een leeg formulier, zodat luisteraars van het vorige scherm verdwijnen.
  function vulScherm(s, extraMelding) {
    const oud = el('scherm');
    const form = document.createElement('form');
    form.id = 'scherm';
    form.setAttribute('novalidate', '');
    form.addEventListener('submit', (e) => e.preventDefault());
    form.addEventListener('keydown', enterIsVolgende);
    oud.parentNode.replaceChild(form, oud);
    let html;
    app.renderMislukt = false;
    try {
      if (typeof s.render !== 'function') throw new Error('Dit scherm heeft geen inhoud.');
      html = String(s.render(app.state) ?? '');
    } catch (e) {
      app.renderMislukt = true;
      html = foutmelding('Dit scherm kon niet worden getoond', foutTekst(e) + ' U kunt terug naar de vorige stap of opnieuw beginnen.');
    }
    if (extraMelding) html = `<div class="melding melding--waarschuwing" role="status"><p>${esc(extraMelding)}</p></div>` + html;
    form.innerHTML = html;
    if (app.renderMislukt || typeof s.koppel !== 'function') return;
    try { s.koppel(form, app.state, app); }
    catch (e) {
      form.insertAdjacentHTML('afterbegin', foutmelding('Een onderdeel van dit scherm werkt niet', foutTekst(e)));
    }
  }

  const foutmelding = (titel, tekst) =>
    `<div class="melding melding--fout" role="alert"><p class="melding__titel">${esc(titel)}</p><p>${esc(tekst)}</p></div>`;

  function enterIsVolgende(e) {
    if (e.key !== 'Enter' || e.defaultPrevented || e.isComposing) return;
    const t = e.target;
    if (!t || t.tagName !== 'INPUT' || !TEKSTTYPES.includes((t.getAttribute('type') || '').toLowerCase())) return;
    if (t.getAttribute('role') === 'combobox' && t.getAttribute('aria-expanded') === 'true') return;
    e.preventDefault();
    app.volgende();
  }

  // ---------- voortgang en knoppen ----------
  const stapLink = (s, binnen) => `<a href="#stap=${esc(s.id)}" data-stap="${esc(s.id)}">${binnen}</a>`;

  // De voortgang staat als kruimelpad in de blauwe balk: Start, daarna alle stappen. Afgeronde en al bereikte stappen
  // zijn links, de huidige stap is vet, latere stappen zijn lichter. Onder de balk staat de regel "Stap 2 van 5 | Gegevens".
  function voortgang(lijst, huidig) {
    const c = el('voortgang');
    zet('stapinfo', '');
    if (!c) return '';
    const vs = lijst.filter(inVoortgang);
    const begin = lijst[0];
    const thuis = huidig && begin && huidig !== begin
      ? '<li class="kruimels__thuis">' +
        stapLink(begin, `<span class="kruimels__thuistekst">${esc(begin.kort || begin.titel || 'Start')}</span>`) + '</li>'
      : '';
    if (!huidig || !inVoortgang(huidig) || !vs.length) {
      c.innerHTML = thuis ? `<ol class="kruimels__lijst">${thuis}</ol>` : '';
      c.hidden = !thuis;
      return '';
    }
    const nu = vs.indexOf(huidig);
    const verst = index(lijst, app.state.verst);
    const pos = `Stap ${nu + 1} van ${vs.length}`;
    const stappen = vs.map((s, j) => {
      const naam = esc(naamVan(s));
      const li = (klasse, binnen, extra = '') => `<li class="voortgang__stap${klasse}"${extra}>${binnen}</li>`;
      if (j === nu) return li(' voortgang__stap--actief', naam, ' aria-current="step"');
      if (j < nu) return li(' voortgang__stap--klaar', stapLink(s, naam + '<span class="verborgen"> (afgerond)</span>'));
      return index(lijst, s.id) <= verst ? li('', stapLink(s, naam)) : li(' voortgang__stap--later', naam);
    });
    c.innerHTML = `<ol class="kruimels__lijst voortgang">${thuis}${stappen.join('')}</ol>`;
    c.hidden = false;
    zet('stapinfo', `<p class="stapteller"><span>${esc(pos)}</span><span>${esc(naamVan(huidig))}</span></p>`);
    return pos;
  }

  function knoppen(lijst, i, s) {
    const knop = (soort, id, tekst) => `<button type="button" class="knop knop--${soort}" id="${id}">${tekst}</button>`;
    const geen = typeof s.geenVolgende === 'function' ? s.geenVolgende(app.state) === true : s.geenVolgende === true;
    let h = '';
    if (!geen && i < lijst.length - 1) h += knop('primair', 'knop-volgende', esc(s.volgendeTekst || 'Volgende'));
    if (i > 0) h += knop('link', 'knop-vorige', 'Vorige');
    if (s.id === 'start') h += '<p class="knoppenrij__extra"><a href="#stap=onboarding" class="onboarding-link">Onboarding</a></p>';
    zet('knoppen', h);
  }

  // ---------- foutafhandeling bij validatie ----------
  const doosVan = (veld) => (veld && veld.closest ? veld.closest('.veld') || veld.closest('fieldset') : null);

  function wisFouten() {
    zet('fouten', '');
    const form = el('scherm');
    if (!form) return;
    alle(form, '[data-app-fout]').forEach((n) => {
      if (n.classList.contains('veld__fout')) { n.remove(); return; }
      n.classList.remove('veld--fout');
      n.removeAttribute('data-app-fout');
    });
  }

  function focusVeld(id) {
    const n = el(id);
    if (!n) return;
    let doel = n;
    if (!/^(INPUT|SELECT|TEXTAREA|BUTTON|A)$/.test(n.tagName)) {
      doel = n.querySelector('input:not([type=hidden]),select,textarea,button') || n;
      if (doel === n) n.setAttribute('tabindex', '-1');
    }
    doel.focus();
    rolNaar(doel, 'center');
  }

  // Zet de melding ook onder het veld zelf, als het scherm dat niet al deed.
  function markeer(fout, nr) {
    const veld = fout.veldId && el(fout.veldId);
    const doos = doosVan(veld);
    if (!doos) return;
    if (doos.querySelector('.veld__fout')) { doos.classList.add('veld--fout'); return; }
    if (!doos.classList.contains('veld--fout')) { doos.classList.add('veld--fout'); doos.setAttribute('data-app-fout', '1'); }
    const p = document.createElement('p');
    p.className = 'veld__fout';
    p.id = `fout-${fout.veldId}-${nr}`;
    p.setAttribute('data-app-fout', '1');
    p.textContent = fout.tekst;
    doos.appendChild(p);
    if (/^(INPUT|SELECT|TEXTAREA)$/.test(veld.tagName)) {
      veld.setAttribute('aria-invalid', 'true');
      const d = veld.getAttribute('aria-describedby');
      veld.setAttribute('aria-describedby', (d ? d + ' ' : '') + p.id);
    }
  }

  function toonFouten(fouten) {
    wisFouten();
    const regels = fouten.map((f) =>
      `<li>${f.veldId ? `<a href="#${esc(f.veldId)}" data-veld="${esc(f.veldId)}">${esc(f.tekst)}</a>` : esc(f.tekst)}</li>`);
    const c = el('fouten');
    c.innerHTML = '<div class="foutsamenvatting" role="alert" tabindex="-1" id="foutsamenvatting">' +
      `<h2 class="tussenkop">Er is iets niet goed ingevuld</h2><ul class="lijst">${regels.join('')}</ul></div>`;
    fouten.forEach(markeer);
    // Onthoud bij welke regels het veld zelf ook een foutmarkering heeft: alleen die regels verdwijnen vanzelf (werkSamenvattingBij).
    alle(c, 'a[data-veld]').forEach((a) => {
      if (veldHeeftFout(a.getAttribute('data-veld'))) a.setAttribute('data-gemarkeerd', '1');
    });
    const sam = el('foutsamenvatting');
    if (sam) { sam.focus(); rolNaar(sam, 'start'); }
  }

  function veldHeeftFout(id) {
    const doos = doosVan(el(id));
    return !!(doos && (doos.classList.contains('veld--fout') || doos.querySelector('.veld__fout')));
  }

  // Een regel in de foutsamenvatting verdwijnt zodra de fout bij dat veld is opgelost; de lege samenvatting verdwijnt helemaal.
  function werkSamenvattingBij() {
    const sam = el('foutsamenvatting');
    if (!sam) return;
    alle(sam, 'a[data-veld][data-gemarkeerd]').forEach((a) => {
      if (!veldHeeftFout(a.getAttribute('data-veld'))) a.parentNode?.remove();
    });
    if (!sam.querySelector('li')) zet('fouten', '');
  }

  // Een foutmelding die de app zelf bij een veld zette, verdwijnt zodra de gebruiker dat veld aanpast.
  function wisVeldFout(e) {
    const doos = e.target?.closest?.('[data-app-fout].veld--fout');
    if (!doos) return;
    doos.classList.remove('veld--fout');
    doos.removeAttribute('data-app-fout');
    alle(doos, '.veld__fout[data-app-fout]').forEach((n) => {
      alle(doos, '[aria-describedby]').forEach((v) => {
        const rest = (v.getAttribute('aria-describedby') || '').split(/\s+/).filter((x) => x && x !== n.id);
        if (rest.length) v.setAttribute('aria-describedby', rest.join(' '));
        else v.removeAttribute('aria-describedby');
      });
      n.remove();
    });
    alle(doos, '[aria-invalid="true"]').forEach((v) => v.removeAttribute('aria-invalid'));
  }

  // ---------- opnieuw beginnen ----------
  function vraagOpnieuw() {
    const b = el('bevestiging');
    if (!b) { doeOpnieuw(); return; }
    b.innerHTML = '<div class="melding melding--waarschuwing" role="group" aria-labelledby="opnieuw-titel" id="opnieuw-melding">' +
      '<p class="melding__titel" id="opnieuw-titel">Weet u zeker dat u opnieuw wilt beginnen?</p>' +
      '<p>Alles wat u hebt ingevuld wordt gewist.</p>' +
      '<div class="rij"><button type="button" class="knop knop--primair knop--klein" id="opnieuw-ja">Ja, opnieuw beginnen</button>' +
      '<button type="button" class="knop knop--secundair knop--klein" id="opnieuw-nee">Nee, terug</button></div></div>';
    el('opnieuw-nee')?.focus();
    rolNaar(b, 'start');
  }

  function annuleerOpnieuw() {
    zet('bevestiging', '');
    focusTitel();
  }

  function doeOpnieuw() {
    app.state = CS.nieuweState();
    try { if (root.sessionStorage) root.sessionStorage.removeItem(SLEUTEL); } catch (e) { /* geblokkeerd */ }
    const lijst = schermen();
    duw(lijst.length ? lijst[0].id : 'start');
  }

  // ---------- vaste listeners (één keer) ----------
  // Selector en wat een klik daarop doet; de eerste die past wint.
  const KLIKKEN = [
    // De skiplink zet de focus op de titel van het scherm; zonder dit zou de sprong naar #inhoud als een stapwissel gelden.
    ['.skiplink', () => (el('titel') || el('inhoud'))?.focus()],
    ['#knop-volgende', () => app.volgende()],
    ['#knop-vorige', () => app.vorige()],
    ['#opnieuw-ja', () => doeOpnieuw()],
    ['#opnieuw-nee', () => annuleerOpnieuw()],
    ['#opnieuw-link', () => vraagOpnieuw()],
    ['#voortgang a[data-stap]', (a) => {
      const lijst = schermen();
      const i = index(lijst, a.getAttribute('data-stap'));
      if (i >= 0 && i <= index(lijst, app.state.verst)) duw(lijst[i].id);
    }],
    ['#fouten a[data-veld]', (a) => focusVeld(a.getAttribute('data-veld'))],
    ['#merk-link', () => {
      const eerste = schermen()[0];
      if (eerste) duw(eerste.id);
    }],
    ['#naar-boven', () => {
      root.scrollTo(0, 0);
      const kop = el('titel');
      if (kop) focusZonderRollen(kop);
    }]
  ];

  let gebonden = false;
  function bindVast() {
    if (gebonden) return;
    gebonden = true;
    document.addEventListener('click', (e) => {
      for (const [selector, doe] of KLIKKEN) {
        const a = e.target?.closest?.(selector);
        if (!a) continue;
        e.preventDefault();
        doe(a);
        return;
      }
    });
    document.addEventListener('input', wisVeldFout);
    document.addEventListener('change', wisVeldFout);
    // Na elke wijziging (en nadat het scherm zichzelf heeft bijgewerkt) de samenvatting gelijk trekken met de velden.
    const naWijziging = () => setTimeout(werkSamenvattingBij, 0);
    ['input', 'change', 'click'].forEach((soort) => document.addEventListener(soort, naWijziging));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && el('opnieuw-melding') && el('bevestiging')?.contains(document.activeElement)) annuleerOpnieuw();
    });
    // Terugknop/hash: nooit verder dan de verst bereikte stap.
    root.addEventListener('popstate', () => {
      const lijst = schermen();
      const i = Math.min(Math.max(0, index(lijst, hashStap())), Math.max(0, index(lijst, app.state.verst)));
      toon(lijst[i] ? lijst[i].id : 'start', { historie: 'vervang', focus: true });
    });
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
