(function (root) {
  const CS = root.CS = root.CS || {};

  /* ============================================================================================
     Ons systeem in de site (SPEC: systeem/CONTRACT.md).
     Deel 1: de vertaler van de state van de site naar de invoer van Ons systeem (zuiver, zonder DOM)
             en de aanvraag voor POST /api/meetbaar (systeem/KOPPELING-SITE.md).
     Deel 2: het paneel op het resultaatscherm, onder "Uw sjablonen".
     ============================================================================================ */

  // Waar Ons systeem draait als de pagina niet van die server komt (bijvoorbeeld dist/index.html als bestand).
  const GEHOSTE_BASIS = 'https://ons-systeem.goals-app.workers.dev';
  const OPSLAGSLEUTEL = 'cs-ons-systeem';

  const H = CS.hulp, { esc, lijst: lijstVan, meervoud, tenderLabel } = H;

  /* ======================= Deel 1: de vertaler (zuiver) ======================= */

  const SEAL = ['seal0', 'seal1', 'seal2', 'seal3', 'seal4'];
  const LEVERINGSMODELLEN = {
    saas: 'Software als dienst (SaaS): de leverancier host en beheert de software',
    paas: 'Platform als dienst (PaaS): een platform om op te bouwen',
    iaas: 'Infrastructuur als dienst (IaaS): servers en opslag uit de cloud',
    hosting: 'Hosting van uw eigen software',
    'on-premise': 'Op uw eigen servers (on-premise)',
    maatwerk: 'Maatwerk: software die speciaal voor u wordt gebouwd'
  };
  const BESTUURSLAGEN = { gemeente: 'Gemeente', provincie: 'Provincie', waterschap: 'Waterschap', rijk: 'Rijk' };
  // Alleen waar de tendersoort het leveringsmodel vrijwel zeker maakt. Altijd getoond als aanname.
  const LEVERING_UIT_TENDER = { 'ict-saas': 'saas', 'ict-maatwerk': 'maatwerk', 'ict-datacenter': 'hosting' };
  const KRITIKALITEIT = ['kritiek', 'kern', 'ondersteunend'];

  const aankoopVan = (state) => (state && state.aankoop) || {};

  // Wat de tendersoort over het leveringsmodel zegt: { waarde, afgeleid }. Leeg als het niet duidelijk is.
  function leveringsmodelVoor(state) {
    const w = LEVERING_UIT_TENDER[aankoopVan(state).tender];
    return w ? { waarde: w, afgeleid: true } : { waarde: '', afgeleid: false };
  }
  // De bestuurslaag zoals de site die kent (uit de gekozen organisatie). Leeg als de site het niet weet.
  function bestuurslaagVoor(state) {
    const b = aankoopVan(state).bestuurslaag;
    return { waarde: H.eigen(BESTUURSLAGEN, b) ? b : '', afgeleid: false };
  }
  const heeftPersoonsgegevens = (soorten) => lijstVan(soorten).some((s) => s === 'persoonsgegevens' || s === 'bijzonder');

  // Zet de state van de site en een niveau met soorten gegevens om in de invoer van Ons systeem (SEAL + FUNC).
  // Dit is het omgekeerde van siteStaat in systeem/src/regels-sjabloon.js. Velden die de site niet kent
  // (leveringsmodel, soms bestuurslaag) komen uit `keuzes`, nooit uit een stille gok. BBN, waarde en looptijd kent de site niet.
  function invoerVoor(state, comp, keuzes = {}) {
    const a = aankoopVan(state);
    const niveau = comp && typeof comp.niveau === 'object' && comp.niveau ? comp.niveau.niveau : comp && comp.niveau;
    const soorten = lijstVan(comp && comp.soorten).slice();
    const tender = H.zoekOpId(CS.tendersoorten, a.tender) ? a.tender : '';
    const namen = soorten.map((id) => H.soortLabel(id, id)).join(', ').toLowerCase();
    const func = {
      omschrijving: [
        tender ? `Soort inkoop: ${tenderLabel(tender)}.` : '',
        soorten.length ? `Soorten gegevens in dit contract: ${namen}.` : ''
      ].filter(Boolean).join(' '),
      tendersoort: tender,
      persoonsgegevens: heeftPersoonsgegevens(soorten),
      gegevenssoorten: soorten
    };
    const levering = keuzes.leveringsmodel || leveringsmodelVoor(state).waarde;
    if (levering) func.leveringsmodel = levering;
    const bestuurslaag = keuzes.bestuurslaag || bestuurslaagVoor(state).waarde;
    if (bestuurslaag) func.bestuurslaag = bestuurslaag;
    if (KRITIKALITEIT.includes(a.kritikaliteit)) func.kritikaliteit = a.kritikaliteit;
    return {
      naam: String(a.naam || '').trim() || (tender ? tenderLabel(tender) : 'Uitbesteding'),
      organisatie: String(a.organisatie || '').trim(),
      seal: niveau,
      sealHerkomst: 'Indeling van Contractsjablonen op maat, uit de gegevens die de gebruiker aanleverde ' +
        'en de kritikaliteit van het proces.',
      func
    };
  }

  /* ---- de aanvraag voor POST /api/meetbaar (KOPPELING-SITE.md §1) ---- */
  const FUNC_SOORTEN = ['openbaar', 'wettelijk', 'persoonsgegevens', 'bijzonder', 'staatsgeheim']; // func.gegevenssoorten
  // De toetsvragen letterlijk uit data/toets.yaml van GovTechNL / Gemeente Amsterdam (CC BY 4.0); een test vergelijkt ze.
  const TOETSVRAGEN = [
    {
      id: 'B3',
      tekst: 'Hoe lang kan informatie ontbreken voordat dienstverlening aan inwoners, bedrijven of ketenpartners hapert? ' +
        'Hoe snel moet herstel plaatsvinden?',
      antwoorden: ['max-4-werkuren', '8-werkuren', '16-werkuren', '40-werkuren', 'meer-dan-40-werkuren']
    },
    {
      id: 'B7',
      tekst: 'Hoeveel tijd mag herstel kosten voordat dienstverlening hapert of herstelkosten hoog worden? ' +
        'Hoeveel dataverlies is aanvaardbaar?',
      antwoorden: ['minder-dan-4-uur', 'tot-8-uur', '8-tot-24-uur', 'meer-dan-24-uur', 'meer-dan-een-week']
    }
  ];

  // De soorten gegevens van de aangeleverde kolommen. Bij "Ik weet het niveau al" zijn er geen gegevens aangeleverd
  // (wat er nog in state.kolommen staat, hoort bij een eerdere keuze).
  function soortenVan(state) {
    if (!state || state.ingang === 'zelf') return [];
    let delen = [];
    try { delen = lijstVan(CS.sjabloon.compartimenten(state)); } catch { /* geen indeling te maken */ }
    const soorten = delen.flatMap((c) => lijstVan(c.kolommen)).map((e) => e && e.kolom && e.kolom.soort);
    return [...new Set(soorten)].filter((s) => FUNC_SOORTEN.includes(s));
  }
  // Weet de site uit de aangeleverde gegevens al dat er persoonsgegevens zijn? Zo niet, dan vraagt het paneel het.
  const persoonsgegevensBekend = (state) => heeftPersoonsgegevens(soortenVan(state));
  // Wat de gebruiker nog moet kiezen. Scope en omvang heeft de site al gevraagd.
  function nogTeKiezen(state, keuzes = {}) {
    const mist = {
      bestuurslaag: !(keuzes.bestuurslaag || bestuurslaagVoor(state).waarde),
      leveringsmodel: !keuzes.leveringsmodel,
      persoonsgegevens: !persoonsgegevensBekend(state) && !['ja', 'nee'].includes(keuzes.persoonsgegevens)
    };
    return Object.keys(mist).filter((k) => mist[k]);
  }
  function herkomstNiveau(state) {
    const z = (state && state.zelf) || {};
    if (state.ingang === 'zelf') {
      const profiel = /^profiel/.test(z.niveau || '') ? ` (profiel ${z.niveau.slice(-1)})` : '';
      return `Door de gebruiker zelf gekozen bij "Ik weet het niveau of profiel al"${profiel}.`;
    }
    if (z.voorstel && z.niveau === z.voorstel) {
      return 'Voorstel uit de aangeleverde gegevens (het hoogste niveau), door de gebruiker bevestigd.';
    }
    const voorstel = z.voorstel ? `; het voorstel uit de gegevens was ${z.voorstel.toUpperCase().replace('SEAL', 'SEAL-')}` : '';
    const tekst = `Door de gebruiker gekozen${voorstel}.`;
    return (z.onderbouwing ? `${tekst} Onderbouwing: ${z.onderbouwing}` : tekst).slice(0, 1000);
  }
  // De body voor POST /api/meetbaar uit de selectie die het resultaatscherm al toont. Zuiver: geen DOM, geen netwerk.
  // `r` is de uitkomst van CS.selectie met het niveau erbij, `datasoorten` zijn die waarmee de site selecteerde.
  // De volgorde van de sleutels telt mee: afdruk() vergelijkt de JSON-tekst met die van bewaarde resultaten.
  function aanvraagVoor(state, r, datasoorten, keuzes = {}) {
    const z = (state && state.zelf) || {};
    const soorten = soortenVan(state);
    if (!heeftPersoonsgegevens(soorten) && keuzes.persoonsgegevens === 'ja') soorten.push('persoonsgegevens');
    const invoer = invoerVoor(state, { niveau: SEAL[r.niveau], soorten }, keuzes);
    const bekend = CS.selectie.scopes();
    let bron = lijstVan(z.scopes).length ? z.scopes : [z.scope];
    // Gegevensroute: dezelfde scope als de selectie van het scherm. Die kan ook uit de korte vragen komen ("Wat koopt u in?",
    // zie CS.niveau.selectieInvoer); alleen state.zelf lezen gaf dan een lege scope in het dossier.
    if (state && state.ingang !== 'zelf') {
      try { bron = lijstVan(CS.niveau.selectieInvoer(state, r.niveau).scope); } catch { /* dan de scope uit state.zelf */ }
    }
    const casus = {
      naam: invoer.naam,
      organisatie: invoer.organisatie,
      bestuurslaag: invoer.func.bestuurslaag,
      func: invoer.func,
      selectie: {
        niveau: r.niveau,
        niveauHerkomst: herkomstNiveau(state),
        tendersoort: invoer.func.tendersoort || null,
        scope: {
          omvang: bron.filter((s) => !!bekend[s]),
          schaal: r.applicaties ? { applicaties: r.applicaties } : {},
          veldgroepen: [],
          datasoorten: lijstVan(datasoorten).slice(),
          voorwaarden: {}
        }
      }
    };
    const antwoorden = Object.fromEntries(TOETSVRAGEN.filter((v) => keuzes[v.id]).map((v) => [v.id, keuzes[v.id]]));
    if (Object.keys(antwoorden).length) casus.toets = { beschikbaarheid: antwoorden, herkomst: 'inkoper' };
    return { casus, gekozen: r.gekozen.map((e) => e.id), afvallers: r.afvallers };
  }
  // Korte vingerafdruk van een aanvraag, om te zien of de keuzes na het maken zijn veranderd.
  function afdruk(body) {
    const t = JSON.stringify(body);
    let h = 5381;
    for (let i = 0; i < t.length; i++) h = ((h << 5) + h + t.charCodeAt(i)) | 0;
    return `${t.length}:${(h >>> 0).toString(36)}`;
  }

  /* ======================= Deel 2: het paneel ======================= */

  const P = {};            // paneelstaat per systeem en niveau (sleutel van de kaart), zodat die een hertekening overleeft
  let KAART = null;        // de ene kaart op het scherm: { r, datasoorten, sleutel }, gezet door sectie()
  let HUIDIG = null;       // laatste state van de site
  let NAAM = '';
  const API = { fase: 'onbekend', basis: '', status: null }; // fase: onbekend | zoeken | ok | geen

  const opslag = () => H.opslagLeesJson(OPSLAGSLEUTEL, {});
  function wijzigOpslag(wijziging) {
    const o = opslag();
    wijziging(o);
    H.opslagSchrijfJson(OPSLAGSLEUTEL, o);
  }
  const bewaard = (sleutel) => (opslag().meetbaar || {})[sleutel];
  const bewaar = (sleutel, wat) => wijzigOpslag((o) => { o.meetbaar = o.meetbaar || {}; o.meetbaar[sleutel] = wat; });
  const wis = (sleutel) => wijzigOpslag((o) => { if (o.meetbaar) delete o.meetbaar[sleutel]; });
  const naam = () => NAAM || opslag().naam || (HUIDIG && HUIDIG.aftekenaar && HUIDIG.aftekenaar.naam) || '';

  function sleutelVan(state, niveau) {
    const a = aankoopVan(state);
    return [a.naam || '', a.organisatie || '', a.tender || '', state.ingang === 'zelf' ? 'zelf' : 'gegevens', SEAL[niveau]].join('|');
  }
  function paneel() {
    const sleutel = KAART ? KAART.sleutel : '0';
    P[sleutel] = P[sleutel] || {
      fase: 'rust', uit: null, fout: '', keuzes: {}, open: {}, form: null, itemFout: {}, bezigItem: '',
      bevestig: false, focus: '', metisBezig: false, metisFout: '', afdruk: ''
    };
    return P[sleutel];
  }
  // Antwoorden van de server kunnen binnenkomen als er intussen een andere kaart op het scherm staat.
  const isHuidig = (p) => !!KAART && P[KAART.sleutel] === p;
  const tekenPaneel = (p) => { if (isHuidig(p)) teken(); };

  /* ---- verbinding ---- */
  function haal(url, opties, ms) {
    if (typeof root.fetch !== 'function') return Promise.reject(new Error('Deze browser kan geen verbinding maken.'));
    let timer;
    if (ms && typeof root.AbortController === 'function') {
      const ac = new root.AbortController();
      opties.signal = ac.signal;
      timer = root.setTimeout(() => ac.abort(), ms);
    }
    return root.fetch(url, opties).finally(() => root.clearTimeout(timer));
  }
  async function vraag(methode, pad, body) {
    const opties = { method: methode, headers: {} };
    if (body !== undefined) {
      opties.headers['content-type'] = 'application/json';
      opties.body = JSON.stringify(body);
    }
    let r;
    try { r = await haal(API.basis + pad, opties); } catch { throw new Error('Geen verbinding met Ons systeem.'); }
    const tekst = await r.text();
    let d = null;
    try { d = tekst ? JSON.parse(tekst) : null; } catch { /* geen JSON: hieronder als fout gemeld */ }
    if (r.ok && d) return d;
    const fout = new Error((d && d.fout) || `Ons systeem gaf een fout (${r.status}).`);
    fout.status = r.status;
    fout.code = d && d.code;
    throw fout;
  }
  function foutTekst(e) {
    if (e && e.code === 'geen_provider') return `Het taalmodel is niet beschikbaar. ${e.message}`;
    if (e && (e.code === 'onbekend_pad' || (e.status === 404 && !e.code))) {
      return 'Deze server van Ons systeem kent "meetbaar maken" nog niet.';
    }
    return (e && e.message) || 'Dit is niet gelukt.';
  }
  async function proefBasis(basis) {
    const r = await haal(`${basis}/api/status`, {}, 6000);
    const status = r.ok ? await r.json() : null;
    if (!status || typeof status !== 'object' || !status.versie) throw new Error('status');
    return { basis, status };
  }
  // Zelfde server als de pagina als die antwoordt, anders de gehoste versie.
  function zoekApi() {
    if (API.fase === 'zoeken') return API.belofte;
    API.fase = 'zoeken';
    const http = root.location && /^https?:$/.test(root.location.protocol);
    API.belofte = (http ? proefBasis('') : Promise.reject(new Error('geen server')))
      .catch(() => proefBasis(GEHOSTE_BASIS))
      .then(
        (gevonden) => { Object.assign(API, { fase: 'ok' }, gevonden); },
        () => { Object.assign(API, { fase: 'geen', basis: '', status: null }); }
      );
    return API.belofte;
  }
  const verbind = () => zoekApi().then(() => { tekenApi(); laadBewaard(); });

  /* ---- hulpjes voor tekst en HTML ---- */
  function getal(n, decimalen = 0) {
    if (n == null || !isFinite(Number(n))) return 'onbekend';
    return Number(n).toLocaleString('nl-NL', { maximumFractionDigits: decimalen });
  }
  const procent = (kans) => `${getal(Number(kans) * 100)}%`;
  const enc = encodeURIComponent;
  const domId = (x) => `os-d-0-${String(x).replace(/[^A-Za-z0-9_-]/g, '_')}`;
  const chip = (t) => `<span class="label label--neutraal">${esc(t)}</span>`;
  // De argumenten van deze bouwstenen zijn HTML: wie gewone tekst meegeeft, ontsnapt die zelf met esc().
  const toelichting = (html) => `<p class="toelichting">${html}</p>`;
  const zacht = (html) => `<span class="toelichting">${html}</span>`;
  const kop4 = (html) => `<h4 class="os-kop4">${html}</h4>`;
  const melding = (soort, html, attrs = '') => `<div class="melding melding--${soort}"${attrs}>${html}</div>`;
  const knop = (actie, tekst, soort = 'secundair', attrs = '') =>
    `<button type="button" class="knop knop--${soort} knop--klein" data-os="${actie}"${attrs}>${tekst}</button>`;
  const knoppen = (html) => `<div class="knoppenrij os-knoppen">${html}</div>`;
  const voortgang = (html) => `<div class="os-voortgang" role="status" aria-live="polite">${html}</div>`;
  const UIT = ' disabled aria-disabled="true"';
  const ul = (items, maak, klasse = 'lijst') => `<ul class="${klasse}">${items.map((x) => maak(x)).join('')}</ul>`;
  const ulOf = (items, maak, leeg) => (items.length ? ul(items, maak) : leeg);

  // Uitklapblok dat zijn stand onthoudt, ook als de kaart opnieuw getekend wordt.
  function uitklap(p, sleutel, kop, inhoud, standaardOpen) {
    const open = p.open[sleutel] == null ? !!standaardOpen : p.open[sleutel];
    return `<details class="uitklap" data-os-d="${esc(sleutel)}"${open ? ' open' : ''}>` +
      `<summary id="${esc(domId(sleutel))}">${kop}</summary><div class="os-inhoud">${inhoud}</div></details>`;
  }
  function bronRegel(b) {
    b = b || {};
    const link = /^https?:\/\//i.test(String(b.url || ''))
      ? ` <a href="${esc(b.url)}" target="_blank" rel="noopener">Open de bron</a>` : '';
    return esc(b.titel || b.bronId || 'Bron') + (b.plaats ? `, ${esc(b.plaats)}` : '') + link;
  }

  /* ---- paneel: de vragen vooraf ---- */
  const KEUZE_NAMEN = {
    bestuurslaag: 'de bestuurslaag', leveringsmodel: 'het leveringsmodel', persoonsgegevens: 'of er persoonsgegevens zijn'
  };

  // opties: paren [waarde, tekst]; de eerste keuze (standaard "Kies") heeft een lege waarde.
  function veldHtml(k, label, opties, waarde, uitleg, leeg = 'Kies') {
    const id = `os-${k}-0`;
    const keuzes = [['', leeg], ...opties].map(([w, tekst]) =>
      `<option value="${esc(w)}"${(waarde || '') === w ? ' selected' : ''}>${esc(tekst)}</option>`).join('');
    return `<div class="veld"><label for="${id}">${esc(label)}</label>` +
      `<select class="keuze" id="${id}" data-os-keuze="${esc(k)}">${keuzes}</select>` +
      (uitleg ? toelichting(esc(uitleg)) : '') + '</div>';
  }
  function vragenHtml(p) {
    const k = p.keuzes, levering = leveringsmodelVoor(HUIDIG).waarde;
    let h = '';
    if (!bestuurslaagVoor(HUIDIG).waarde) {
      h += veldHtml('bestuurslaag', 'Bestuurslaag', Object.entries(BESTUURSLAGEN), k.bestuurslaag,
        'De site kent de bestuurslaag van uw organisatie niet.');
    }
    h += veldHtml('leveringsmodel', 'Leveringsmodel', Object.entries(LEVERINGSMODELLEN), k.leveringsmodel, levering
      ? `Uw soort inkoop (${tenderLabel(aankoopVan(HUIDIG).tender)}) wijst op ${LEVERINGSMODELLEN[levering].split(':')[0]}. U kiest zelf.`
      : 'Ons systeem kiest dit niet zelf.');
    if (persoonsgegevensBekend(HUIDIG)) {
      h += '<p><strong>Persoonsgegevens:</strong> ja, dat volgt uit de gegevens die u aanleverde.</p>';
    } else {
      const waarom = HUIDIG.ingang === 'zelf'
        ? 'U leverde geen gegevens aan, dus de site weet dit niet.' : 'Uit de aangeleverde gegevens blijkt het niet.';
      h += veldHtml('persoonsgegevens', 'Verwerkt de leverancier persoonsgegevens?', [['ja', 'Ja'], ['nee', 'Nee']], k.persoonsgegevens,
        `${waarom} Denk ook aan accounts van medewerkers. De wettelijke plichten uit de AVG hangen hiervan af.`);
    }
    const toets = TOETSVRAGEN.map((v) =>
      veldHtml(v.id, `${v.id}. ${v.tekst}`, v.antwoorden.map((a) => [a, a]), k[v.id], '', 'Weet ik niet')).join('');
    return `${h}<fieldset class="os-toets"><legend>Twee toetsvragen (niet verplicht)</legend>${toets}` +
      toelichting('Vragen en antwoordkeuzes: toets.yaml van GovTechNL / Gemeente Amsterdam, CC BY 4.0. ' +
        'Bij "weet ik niet" sturen wij geen antwoord mee.') + '</fieldset>';
  }
  function rustHtml(p) {
    const mis = nogTeKiezen(HUIDIG, p.keuzes);
    let h = vragenHtml(p);
    // De selectie van het scherm blijft zoals ze is. Rekende zij niet met persoonsgegevens, dan zeggen wij dat.
    if (p.keuzes.persoonsgegevens === 'ja' && !persoonsgegevensBekend(HUIDIG) && !heeftPersoonsgegevens(KAART.datasoorten)) {
      h += melding('waarschuwing os-pg', '<p><strong>Let op:</strong> de eisen hierboven zijn gekozen zonder persoonsgegevens. ' +
        'Clausules die alleen daarbij horen, zoals de verwerkersrelatie, zitten er niet in en komen ook niet in dit resultaat. ' +
        (HUIDIG.ingang === 'zelf' ? 'Wilt u ze wel, kies dan bij de uitbesteding "Ik lever gegevens aan".'
          : 'Voeg de gegevens toe bij het aanleveren, dan telt de selectie ze mee.') + '</p>');
    }
    h += '<p><button type="button" class="knop knop--primair" id="os-start-0" data-os="start"' +
      `${mis.length ? UIT : ''}>Maak de eisen meetbaar</button></p>`;
    if (mis.length) {
      h += `<p class="toelichting os-hint">Kies eerst ${esc(mis.map((m) => KEUZE_NAMEN[m]).join(', '))}.</p>`;
    }
    return h;
  }
  const wachtHtml = () => voortgang('<p><strong>Bezig met meetbaar maken.</strong></p>' +
    '<ol class="lijst"><li><strong>Chatfase:</strong> het taalmodel zoekt per grootheid een waarde met een citaat. ' +
    'De code controleert of het citaat echt in de bron staat.</li>' +
    '<li><strong>Metis-fase:</strong> Metis schat per waarde of die bij de open plek past.</li></ol>' +
    '<p><progress aria-label="Bezig"></progress></p>' +
    toelichting('Beide fasen horen bij één aanvraag, daarom ziet u niet welke nu loopt. ' +
      'Daarna controleert Metis de clausules; die voortgang ziet u wel. Dit kan een minuut duren.'));

  /* ---- paneel: het resultaat ---- */
  const isMock = (uit) => !!uit.mock || lijstVan(uit.voorstellen).some((v) => v.signalen && v.signalen.bron === 'mock');
  const clausuleVan = (uit, id) => lijstVan(uit.clausules).find((c) => c.id === id);
  // De vier rondes met het taalmodel of Metis: [naam in het overzicht, naam bij fouten, gegevens].
  const rondes = (uit) => [
    ['Chat (taalmodel)', 'chat', uit.ai], ['Metis over de waarden', 'Metis (waarden)', uit.metis],
    ['Metis over de clausules', 'Metis (clausules)', uit.metisClausules],
    ['Metis over de afvallers', 'Metis (afvallers)', uit.metisAfvallers]
  ];

  function rondeRegel([wat, , r]) {
    if (!r) return `<li>${esc(`${wat}: nog niet gedraaid.`)}</li>`;
    const uitvoer = r.uitvoerTokens != null ? `, ${getal(r.uitvoerTokens)} uitvoertokens` : '';
    return `<li>${esc(`${wat}: ${getal(r.aanroepen)} aanroepen, ${getal(r.invoerTokens)} invoertokens${uitvoer}, ` +
      `${getal(r.energieWh, 2)} Wh.`)}</li>`;
  }
  function tellingenHtml(uit) {
    const t = uit.telling || {};
    const telling = `${meervoud(t.clausules, 'clausule', 'clausules')} met samen ` +
      `${meervoud(t.openPlekken, 'open plek', 'open plekken')}: ${t.ingevuld} ingevuld, ${t.voorgesteld} voorgesteld, ${t.open} nog open.`;
    return `${kop4('Overzicht')}<ul class="lijst os-tellers"><li>${esc(telling)}</li>${rondes(uit).map(rondeRegel).join('')}</ul>`;
  }
  function toetsHtml(uit) {
    const antwoorden = lijstVan(uit.toetsantwoorden);
    if (!antwoorden.length) return '';
    return kop4('Uw toetsantwoorden') + ul(antwoorden, (x) => {
      const waarde = x.waarde != null ? `<strong>${esc(x.waarde)}</strong>` : '<strong>open band</strong>, u noemt zelf een grens';
      return `<li><strong>${esc(x.vraag)}</strong>: ${esc(x.vraagtekst)}<br>Antwoord: ${esc(x.antwoord)}. Waarde: ${waarde}<br>` +
        zacht(`Herkomst: ${esc(x.herkomst)}. Bron van de vraag: GovTechNL / Gemeente Amsterdam, CC BY 4.0.`) + '</li>';
    });
  }
  // De kans volgens Metis van één kandidaat. Een ontbrekende kans is nooit 0%.
  function kansTekst(k, signalen) {
    const m = k.metis;
    if (!m || m.kans == null) {
      if (signalen && signalen.bron === 'niet-gedraaid') return `Metis niet gedraaid: ${signalen.reden || 'geen reden opgegeven'}`;
      return 'Geen Metis-kans beschikbaar.';
    }
    const spreiding = m.spreiding == null ? ' (één ronde)'
      : ` (rondes: ${lijstVan(m.kansen).map(procent).join(' en ')}, spreiding ${getal(m.spreiding * 100)} procentpunt)`;
    return `Kans volgens Metis: ${procent(m.kans)}${spreiding}`;
  }
  // Waarde, citaat en zekerheid van een voorstel of van een alternatief daarvoor.
  function kandidaatHtml(k, signalen) {
    const waarde = k.waarde != null ? `<strong>${esc(k.waarde)}</strong>` : '<strong>Geen waarde: u vult zelf in</strong>';
    let h = `<p class="os-waarde">${waarde}</p>`;
    if (k.citaat) h += `<blockquote class="os-citaat"><p>${esc(k.citaat)}</p><footer>${bronRegel(k.bron)}</footer></blockquote>`;
    if (k.controles && k.controles.waardeInCitaat === false) {
      h += '<p class="os-let">Let op: de waarde staat niet in het citaat. Controleer dit zelf.</p>';
    }
    h += '<ul class="lijst os-maten">';
    if (k.zekerheidRegel) {
      const zekerheid = esc(`Zekerheid volgens regel: ${k.zekerheid}% (${k.zekerheidRegel})`);
      h += `<li>${zekerheid}${k.label ? ` ${chip(k.label)}` : ''}</li>`;
    }
    return `${h}<li>${esc(kansTekst(k, signalen))}</li></ul>`;
  }
  function vlaggenHtml(vlaggen, extra = () => '') {
    if (!lijstVan(vlaggen).length) return '';
    return ul(vlaggen, (x) => `<li><strong>${esc(`Vlag ${x.code}`)}</strong>` +
      `${typeof x.kans === 'number' ? ` (${procent(x.kans)})` : ''}: ${esc(x.uitleg || '')}${extra(x)}</li>`, 'os-vlaggen');
  }
  const OORDEEL_TEKST = { open: 'nog niet beoordeeld', akkoord: 'akkoord', 'andere-waarde': 'andere waarde', afgewezen: 'afgewezen' };

  // Het formulier bij "Andere waarde" en "Afwijzen".
  function formHtml(form, v) {
    let h = '';
    if (form.soort === 'andere-waarde') {
      h += `<div class="veld"><label for="os-waarde-0">Uw waarde${v.eenheid ? ` (eenheid: ${esc(v.eenheid)})` : ''}</label>` +
        `<input type="text" id="os-waarde-0" class="invoer" maxlength="200" data-os-form="waarde" value="${esc(form.waarde || '')}"></div>`;
    }
    const vraagTekst = form.soort === 'afgewezen' ? 'Waarom wijst u dit af?' : 'Waarom deze waarde?';
    h += `<div class="veld"><label for="os-reden-0">${vraagTekst}</label>` +
      '<textarea id="os-reden-0" class="invoer" rows="3" maxlength="2000" data-os-form="reden">' +
      `${esc(form.reden || '')}</textarea></div>`;
    return `<div class="os-form">${h}` +
      knoppen(knop('form-opslaan', 'Opslaan', 'primair') + knop('form-annuleer', 'Annuleren')) + '</div>';
  }
  // Het oordeel van de ambtenaar over een voorstel, met de knoppen of het formulier om het te geven.
  function oordeelHtml(p, v) {
    const b = v.beoordeling || {}, status = b.status || 'open';
    let h = '';
    if (status !== 'open') {
      const tekst = `Uw oordeel: ${OORDEEL_TEKST[status]}` + (b.waarde != null ? ` "${b.waarde}"` : '') +
        (b.label ? ` (${b.label})` : '') + `. Door ${b.door || 'onbekend'}.` + (b.reden ? ` Reden: ${b.reden}` : '');
      h += melding(status === 'afgewezen' ? 'waarschuwing' : 'succes', `<p>${esc(tekst)}</p>`);
    }
    if (p.itemFout[v.id]) h += melding('fout', `<p>${esc(p.itemFout[v.id])}</p>`, ' role="alert"');
    if (p.bezigItem === v.id) return `${h}<p class="os-bezig" role="status">Bezig met opslaan.</p>`;
    if (p.form && p.form.vid === v.id) return h + formHtml(p.form, v);
    const kan = v.waarde != null && v.controles && v.controles.citaatInBron === true;
    const ingedrukt = (kan ? '' : UIT) + (status === 'akkoord' ? ' aria-pressed="true"' : '');
    return h + knoppen(knop('akkoord', 'Akkoord', 'secundair', ingedrukt) +
      knop('andere-waarde', 'Andere waarde') + knop('afgewezen', 'Afwijzen'));
  }
  function alternatievenHtml(p, v) {
    const alternatieven = lijstVan(v.alternatieven);
    if (!alternatieven.length) return '';
    const bezig = p.bezigItem === v.id ? ' disabled' : '';
    return `<p class="os-eis__label">${esc(`Alternatieven (${alternatieven.length})`)}</p>` + alternatieven.map((a, n) =>
      `<div class="os-alt">${toelichting(`Alternatief ${n + 1}`)}${kandidaatHtml(a, v.signalen || {})}` +
      (a.toelichting ? toelichting(esc(a.toelichting)) : '') +
      `<p>${knop('alternatief', 'Kies dit alternatief', 'secundair', ` data-os-alt="${n}"${bezig}`)}</p></div>`).join('');
  }
  function gebruiktHtml(p, uit, v) {
    const clausules = [...new Set(lijstVan(v.gebruiktIn).map((g) => clausuleVan(uit, g.clausuleId)).filter(Boolean))];
    if (!clausules.length) return '';
    const kop = esc(`Gebruikt in ${meervoud(clausules.length, 'clausule', 'clausules')}`);
    return uitklap(p, `gebruikt:${v.id}`, kop, ul(clausules, (c) => {
      const kenmerken = [c.soortRegel, lijstVan(c.sov).join(', '), c.vorm,
        c.moment ? `moment: ${c.moment}` : '', c.bewijs ? `bewijs: ${c.bewijs}` : ''];
      return `<li><strong>${esc(c.titel)}</strong><br>${zacht(esc(kenmerken.filter(Boolean).join(' · ')))}</li>`;
    }));
  }
  function voorstelHtml(p, uit, v, nr) {
    const b = v.beoordeling || {}, status = b.status || 'open', signalen = v.signalen || {};
    const alternatieven = lijstVan(v.alternatieven);
    const voorstel = v.waarde != null ? `voorstel: ${v.waarde}` : 'u vult in';
    const stand = status === 'open' ? voorstel : OORDEEL_TEKST[status] + (b.waarde != null ? `: ${b.waarde}` : '');
    const aandacht = lijstVan(signalen.vlaggen).length ? ' <span class="label label--uitzoeken">Metis vraagt aandacht</span>' : '';
    let h = kandidaatHtml(v, signalen);
    h += vlaggenHtml(signalen.vlaggen, (x) => (x.code === 'alternatief-past-beter' && alternatieven[x.alternatief]
      ? esc(` Zie alternatief ${x.alternatief + 1} hieronder.`) : ''));
    if (v.status !== 'voorgesteld') h += toelichting(esc(`Status: ${v.status}.`));
    if (v.toelichting) h += toelichting(esc(v.toelichting));
    if (v.afgewezen) h += toelichting(esc(`Afgewezen door de controle: ${v.afgewezen.reden}`));
    h += oordeelHtml(p, v) + alternatievenHtml(p, v);
    const weg = lijstVan(v.afgewezenKandidaten);
    if (weg.length) {
      h += '<p class="os-eis__label">Afgevallen kandidaten</p>' +
        ul(weg, (x) => `<li>${esc(`${x.waarde || 'geen waarde'}: ${x.reden}`)}</li>`);
    }
    h += gebruiktHtml(p, uit, v);
    if (v.volgordeRegel && alternatieven.length) h += toelichting(esc(v.volgordeRegel));
    return `<details class="os-eis os-eis--${esc(status)}" data-os-d="${esc(v.id)}" data-os-vid="${esc(v.id)}"` +
      `${p.open[v.id] ? ' open' : ''}><summary id="${esc(domId(v.id))}">` +
      `<span class="os-eis__titel">${nr}. ${esc(v.naam)}</span> ${chip(stand)}${aandacht}</summary>` +
      `<div class="os-eis__inhoud">${h}</div></details>`;
  }
  function voorstellenHtml(p, uit) {
    const alle = lijstVan(uit.voorstellen), volgorde = uit.beoordelingsvolgorde || {};
    const perId = new Map(alle.map((v) => [v.id, v]));
    // Eerst de volgorde van de server, daarna wat daar niet in staat.
    const geordend = lijstVan(volgorde.ids).map((id) => perId.get(id)).filter(Boolean);
    geordend.push(...alle.filter((v) => !geordend.includes(v)));
    const open = alle.filter((v) => !v.beoordeling || v.beoordeling.status === 'open').length;
    return kop4(esc(`Voorstellen (${geordend.length}, ${open} nog te beoordelen)`)) +
      (volgorde.regel ? toelichting(`Volgorde: ${esc(volgorde.regel)}`) : '') +
      `<div class="os-lijst">${geordend.map((v, n) => voorstelHtml(p, uit, v, n + 1)).join('')}</div>`;
  }
  function openPlekkenHtml(p, uit) {
    const plekken = lijstVan(uit.clausules).flatMap((c) =>
      lijstVan(c.openPlekken).filter((o) => !o.voorstelId).map((o) => ({ c, o })));
    if (!plekken.length) return '';
    const kop = esc(`Open plekken zonder voorstel van het model (${plekken.length})`);
    return uitklap(p, 'plekken', kop, ul(plekken, ({ c, o }) => {
      const stand = o.waarde != null
        ? `${esc(o.waarde)} ${zacht(`(${esc(o.herkomst || 'ingevuld')})`)}`
        : `${esc(o.reden || 'nog open')} ${zacht(`(in te vullen door ${esc(o.wie)})`)}`;
      return `<li><strong>${esc(c.titel)}</strong> (${esc(o.label)}): ${stand}</li>`;
    }));
  }
  function dekkingHtml(p, uit) {
    const niet = lijstVan(uit.dekking).filter((d) => d.status !== 'gedekt');
    const vaag = lijstVan(uit.vaag);
    const plicht = (d) => `<li><strong>${esc(d.titel)}</strong>: ${esc(d.toelichting || d.regel || '')}` +
      `${d.bron ? `<br>${zacht(bronRegel(d.bron))}` : ''}</li>`;
    const term = (x) => {
      const c = clausuleVan(uit, x.clausuleId);
      return `<li><strong>${esc(x.term)}</strong> in ${esc(c ? c.titel : x.clausuleId)}: ${esc(x.melding)}` +
        `${x.context ? `<br>${zacht(esc(x.context))}` : ''}</li>`;
    };
    return uitklap(p, 'dekking', esc(`Wettelijke plichten die niet gedekt zijn (${niet.length})`),
      ulOf(niet, plicht, '<p>Alle plichten die wij controleren zijn gedekt.</p>'), niet.length > 0) +
      uitklap(p, 'vaag', esc(`Vage termen (${vaag.length})`), ulOf(vaag, term, '<p>Geen vage termen gevonden.</p>'));
  }
  // De stand van de Metis-controle: bezig, nog niet af (met knop om verder te gaan) of klaar.
  function metisStandHtml(p, v) {
    if (p.metisBezig) {
      return voortgang(`<p>Metis controleert${v ? `: ${v.gedaan} van ${v.totaal} gedaan.` : ' de eerste clausules.'}</p>` +
        '<p><progress aria-label="Voortgang van Metis"' +
        `${v ? ` max="${Number(v.totaal)}" value="${Number(v.gedaan)}"` : ''}></progress></p>`);
    }
    if (v && v.klaar) return `<p>Klaar: ${esc(`${v.gedaan} van ${v.totaal}`)} gecontroleerd.</p>`;
    const tekst = p.metisFout || `Metis heeft nog niet alles gecontroleerd${v ? ` (${v.gedaan} van ${v.totaal})` : ''}.`;
    return melding(p.metisFout ? 'fout' : 'info', `<p>${esc(tekst)}</p><p>${knop('metis', 'Ga verder met de Metis-controle')}</p>`,
      p.metisFout ? ' role="alert"' : '');
  }
  function metisHtml(p, uit) {
    const v = uit.metisVoortgang;
    const clausules = lijstVan(uit.clausules);
    const gevlagd = clausules.filter((c) => c.signalen && lijstVan(c.signalen.vlaggen).length);
    const nietGedraaid = clausules.filter((c) => c.signalen && c.signalen.bron === 'niet-gedraaid');
    const wacht = clausules.filter((c) => !c.signalen).length;
    const afvallers = lijstVan(uit.selectie && uit.selectie.afvallers);
    const gemist = afvallers.filter((a) => a.signalen && lijstVan(a.signalen.vlaggen).some((x) => x.code === 'mogelijk-gemist'));
    const nietGevraagd = afvallers.filter((a) => a.signalen && a.signalen.bron === 'niet-gedraaid').length;

    let h = kop4('Metis over de clausules en de afvallers') + metisStandHtml(p, v);

    let vooraf = wacht ? toelichting(esc(`${meervoud(wacht, 'clausule is', 'clausules zijn')} nog niet gecontroleerd.`)) : '';
    if (nietGedraaid.length) {
      const aantal = meervoud(nietGedraaid.length, 'clausule', 'clausules');
      vooraf += toelichting(esc(`Metis niet gedraaid bij ${aantal}: ${nietGedraaid[0].signalen.reden || ''}`));
    }
    h += uitklap(p, 'gevlagd', esc(`Gevlagde gekozen clausules (${gevlagd.length})`), vooraf + ulOf(gevlagd,
      (c) => `<li><strong>${esc(c.titel)}</strong>${vlaggenHtml(c.signalen.vlaggen)}</li>`,
      toelichting('Nog geen vlaggen. Dat is geen goedkeuring.')));

    const overig = nietGevraagd ? ' ' + esc(`Bij ${meervoud(nietGevraagd, 'afvaller', 'afvallers')} is Metis niet gedraaid ` +
      '(onder meer afvallers op niveau). Dat is geen goed- of afkeuring.') : '';
    h += uitklap(p, 'gemist', esc(`Afvallers met "mogelijk gemist" (${gemist.length})`),
      toelichting(`De selectieregel blijft beslissen. De vlag zegt: bespreek het.${overig}`) + ulOf(gemist,
        (a) => `<li><strong>${esc(a.titel || a.id)}</strong><br>${zacht(esc(`Reden van de regel: ${a.reden}`))}` +
          `${vlaggenHtml(a.signalen.vlaggen)}</li>`,
        toelichting('Nog geen afvallers met deze vlag.')), gemist.length > 0);

    const fouten = ((uit.metisClausules && uit.metisClausules.fouten) || 0) + ((uit.metisAfvallers && uit.metisAfvallers.fouten) || 0);
    if (v && v.klaar && !p.metisBezig && fouten) h += `<p>${knop('metis-opnieuw', 'Metis-controle opnieuw draaien', 'link')}</p>`;
    return h;
  }
  function pveHtml(uit) {
    const basis = `${API.basis}/api/meetbaar/${enc(uit.id)}/pve?formaat=`;
    const downloads = [['md', 'Download het PvE (Markdown)'], ['csv', 'Download de conformiteitenlijst (CSV)'],
      ['json', 'Download het dossier (JSON)']];
    return kop4('Programma van Eisen') +
      toelichting('Niet-beoordeelde voorstellen staan er als "[voorstel: …, nog niet beoordeeld]" in. Open plekken blijven zichtbaar.') +
      ul(downloads, ([formaat, tekst]) =>
        `<li><a class="knop knop--link knop--klein" href="${esc(basis + formaat)}" rel="noopener" download>${esc(tekst)}</a></li>`,
      'downloads os-downloads') +
      toelichting('JSON: volledig dossier voor de ambtenaar, met Metis-signalen; niet voor inschrijvers.');
  }
  function resultaatHtml(p) {
    const uit = p.uit;
    let h = '';
    if (isMock(uit)) {
      const uitleg = String(uit.mockUitleg || 'Er draait geen echt model. De waarden en kansen zijn onzin.');
      h += melding('waarschuwing', `<p><strong>MOCK.</strong> ${esc(uitleg.replace(/^MOCK:\s*een/, 'Een'))}</p>`);
    }
    if (p.stale) {
      h += melding('waarschuwing', '<p>Uw keuzes zijn veranderd sinds dit resultaat. Wat hieronder staat hoort bij de oude keuzes. ' +
        'Kies onderaan "Opnieuw meetbaar maken".</p>');
    }
    const mislukt = rondes(uit).filter(([, , r]) => r && r.fouten > 0);
    if (mislukt.length) {
      h += melding('waarschuwing', '<p><strong>Een deel van de aanroepen is mislukt:</strong> ' +
        `${esc(mislukt.map(([, kort, r]) => `${kort} ${r.fouten}`).join(', '))}. Het resultaat is dus niet volledig.</p>`,
      ' role="alert"');
    }
    h += melding('info', '<p><strong>Metis signaleert alleen. De ambtenaar beslist.</strong> ' +
      'Een kans of vlag verandert geen waarde, volgorde van bronnen of selectie.</p>');
    return h + tellingenHtml(uit) + toetsHtml(uit) + voorstellenHtml(p, uit) + openPlekkenHtml(p, uit) +
      dekkingHtml(p, uit) + metisHtml(p, uit) + pveHtml(uit);
  }

  /* ---- paneel: de kaart ---- */
  function niveauKop(id) {
    const n = H.zoekOpId(CS.regels && CS.regels.niveaus, id) || {};
    return `<span class="label label--${esc(id)}">${esc(n.label || String(id).toUpperCase().replace('SEAL', 'SEAL-'))}</span> ` +
      esc(n.naam || '');
  }
  function kaartHtml() {
    if (!KAART) return '';
    const p = paneel();
    let h = '<h3 class="os-kaart__titel" id="os-titel-0" tabindex="-1">' +
      `${niveauKop(SEAL[KAART.r.niveau])} ${zacht('voor het hele systeem')}</h3>`;
    if (p.fase === 'bezig') return h + wachtHtml();
    if (p.fase === 'laden') return `${h}<p class="os-bezig" role="status">Het bewaarde resultaat wordt opgehaald.</p>`;
    if (p.fase === 'klaar' && p.uit) {
      h += resultaatHtml(p);
      if (!p.bevestig) return `${h}<p class="print-verberg">${knop('opnieuw', 'Opnieuw meetbaar maken', 'link')}</p>`;
      return h + melding('waarschuwing', '<p>Opnieuw maken gebruikt het taalmodel opnieuw. U begint dan zonder oordelen. Wilt u dat?</p>' +
        knoppen(knop('opnieuw-ja', 'Ja, opnieuw', 'primair') + knop('opnieuw-nee', 'Nee')));
    }
    if (p.fout) {
      const opnieuw = p.fase === 'laadfout' ? `<p>${knop('laad', 'Opnieuw ophalen')}</p>` : '';
      h += melding('fout', `<p>${esc(p.fout)}</p>${opnieuw}`, ' role="alert"');
    }
    return h + rustHtml(p);
  }
  // Teken de kaart opnieuw en houd de focus (en de cursor) op hetzelfde veld.
  function teken() {
    const d = root.document;
    const el = d && d.getElementById('os-k-0');
    if (!el) return;
    const p = paneel(), actief = d.activeElement;
    let focus = p.focus, cursor = null;
    if (!focus && actief && actief.id && el.contains(actief)) {
      focus = actief.id;
      if (typeof actief.selectionStart === 'number') cursor = [actief.selectionStart, actief.selectionEnd];
    }
    el.innerHTML = kaartHtml();
    p.focus = '';
    const doel = focus && d.getElementById(focus);
    if (!doel) return;
    try { doel.focus({ preventScroll: true }); } catch { doel.focus(); }
    if (cursor) { try { doel.setSelectionRange(cursor[0], cursor[1]); } catch { /* niet bij elk veld */ } }
  }
  function apiHtml() {
    if (API.fase === 'zoeken' || API.fase === 'onbekend') return 'Verbinding met Ons systeem controleren…';
    if (API.fase === 'geen') {
      return '<span class="melding melding--info os-geenapi"><span>Ons systeem is nu niet bereikbaar. ' +
        'Dit onderdeel is een extra: uw sjablonen en downloads hierboven werken gewoon. ' +
        'Probeer het later nog eens, of open deze pagina via de server van Ons systeem.</span> ' +
        `${knop('verbind', 'Opnieuw proberen')}</span>`;
    }
    const ai = (API.status && API.status.ai) || {};
    let model = ai.beschikbaar ? 'Het taalmodel staat aan.' : 'Het taalmodel is niet beschikbaar, meetbaar maken kan nu niet.';
    if (ai.provider === 'mock') model = 'MOCK: er draait geen echt model.';
    const waar = API.basis ? ` (${API.basis.replace(/^https?:\/\//, '')})` : '';
    return esc(`Verbonden met Ons systeem${waar}. ${model}`);
  }
  function tekenApi() {
    const d = root.document, el = d && d.getElementById('os-api');
    if (!el) return;
    el.innerHTML = apiHtml();
    const kaarten = d.getElementById('os-kaarten');
    if (kaarten) kaarten.hidden = API.fase !== 'ok';
  }

  /* ---- paneel: de sectie ---- */
  // Eén blok voor het hele systeem, op de selectie die het resultaatscherm toont.
  function sectie(state, r, datasoorten) {
    KAART = null;
    if (!state || !r || !SEAL[r.niveau] || !lijstVan(r.gekozen).length) return '';
    HUIDIG = state;
    KAART = { r, datasoorten: lijstVan(datasoorten), sleutel: sleutelVan(state, r.niveau) };
    return '<section class="os print-verberg" id="os-sectie" aria-labelledby="os-kop">' +
      '<h2 class="tussenkop" id="os-kop">Eisen meetbaar maken (Ons systeem)</h2>' +
      '<p>Ons systeem gebruikt de eisen die hierboven door vaste regels zijn gekozen. ' +
      'Het zoekt bij elke open meetwaarde een voorstel met een letterlijk citaat uit een bron. U beoordeelt elk voorstel zelf.</p>' +
      `<p class="os-api" id="os-api" aria-live="polite">${apiHtml()}</p>` +
      `<div id="os-kaarten"${API.fase === 'ok' ? '' : ' hidden'}>` +
      '<div class="veld os-naamveld"><label for="os-naam">Uw naam (nodig om te beoordelen)</label>' +
      `<input type="text" id="os-naam" class="invoer" maxlength="100" value="${esc(naam())}" autocomplete="name"></div>` +
      `<div class="kaart os-kaart"><div class="kaart__inhoud" id="os-k-0">${kaartHtml()}</div></div></div></section>`;
  }

  /* ---- paneel: verzoeken ---- */
  function bepaalStale() {
    const p = paneel();
    p.stale = false;
    if (!KAART || !p.uit || !p.afdruk || nogTeKiezen(HUIDIG, p.keuzes).length) return;
    p.stale = afdruk(aanvraagVoor(HUIDIG, KAART.r, KAART.datasoorten, p.keuzes)) !== p.afdruk;
  }
  // Neem een resultaat over, tenzij er al een nieuwer resultaat van hetzelfde id staat.
  function neemOver(p, uit) {
    if (p.uit && p.uit.id === uit.id && String(uit.bijgewerkt) < String(p.uit.bijgewerkt)) return;
    p.uit = uit;
  }
  // POST …/metis-clausules herhalen tot klaar (KOPPELING-SITE.md §2).
  async function controleerClausules(p, opnieuw) {
    if (p.metisBezig || !p.uit) return;
    const id = p.uit.id;
    const vervangen = () => !p.uit || p.uit.id !== id; // intussen opnieuw gemaakt
    let gedaan = -1, body = opnieuw ? { opnieuw: true } : undefined;
    p.metisBezig = true;
    p.metisFout = '';
    tekenPaneel(p);
    try {
      for (;;) {
        const uit = await vraag('POST', `/api/meetbaar/${enc(id)}/metis-clausules`, body);
        if (vervangen()) return;
        neemOver(p, uit);
        const v = uit.metisVoortgang || {};
        if (v.klaar || !(v.gedaan > gedaan)) break;
        gedaan = v.gedaan;
        body = undefined;
        tekenPaneel(p);
      }
    } catch (e) {
      if (vervangen()) return;
      p.metisFout = foutTekst(e);
    }
    p.metisBezig = false;
    tekenPaneel(p);
  }
  // De startknop verdwijnt bij het hertekenen; zonder dit viel de focus terug op <body> (toetsenbord en schermlezer kwijt).
  // Alleen als de focus nog op <body> of in deze kaart staat: wie intussen elders verder werkt, houdt zijn plek.
  // Pas bij de uitkomst, niet tijdens "bezig": de korte bezig-weergave maakt de pagina tijdelijk korter, en een focus op de
  // kop op dat moment liet de pagina 350 tot 980 px wegscrollen (gemeten met npm run doorklik:site). Tijdens bezig meldt
  // het statusvak (role="status") de voortgang.
  function toonUitkomst(p) {
    if (!isHuidig(p)) return;
    const d = root.document, actief = d && d.activeElement, el = d && d.getElementById('os-k-0');
    if (!actief || actief === d.body || (el && el.contains(actief))) p.focus = 'os-titel-0';
    teken();
  }
  function start() {
    const p = paneel();
    if (!KAART || p.fase === 'bezig' || nogTeKiezen(HUIDIG, p.keuzes).length) return;
    const keuzes = { ...p.keuzes };
    let body;
    try {
      body = aanvraagVoor(HUIDIG, KAART.r, KAART.datasoorten, keuzes);
    } catch (e) {
      p.fout = foutTekst(e);
      teken();
      return;
    }
    const merk = afdruk(body), { sleutel } = KAART, basis = API.basis;
    Object.assign(p, {
      fase: 'bezig', fout: '', uit: null, open: {}, form: null, itemFout: {}, bevestig: false, metisBezig: false, metisFout: ''
    });
    teken();
    vraag('POST', '/api/meetbaar', body).then((uit) => {
      Object.assign(p, { uit, fase: 'klaar', afdruk: merk, stale: false });
      bewaar(sleutel, { id: uit.id, basis, keuzes, afdruk: merk });
      toonUitkomst(p);
      controleerClausules(p);
    }, (e) => {
      p.fase = 'rust';
      p.fout = foutTekst(e);
      toonUitkomst(p);
    });
  }
  // Haal het resultaat op dat deze browser eerder voor dezelfde kaart op dezelfde server maakte.
  function laadBewaard() {
    if (!KAART) return;
    const p = paneel(), { sleutel } = KAART;
    if (p.uit || p.fase === 'bezig' || p.fase === 'laden') return;
    const b = bewaard(sleutel);
    if (!b || b.basis !== API.basis) return;
    Object.assign(p, { fase: 'laden', fout: '', keuzes: b.keuzes || {}, afdruk: b.afdruk || '' });
    teken();
    vraag('GET', `/api/meetbaar/${enc(b.id)}`).then((uit) => {
      Object.assign(p, { uit, fase: 'klaar' });
      if (!isHuidig(p)) return;
      bepaalStale();
      teken();
    }, (e) => {
      if (e && e.code === 'onbekend_meetbaar') { // de server kent het resultaat niet meer
        wis(sleutel);
        p.fase = 'rust';
        p.fout = 'Het bewaarde resultaat bestaat niet meer op de server. Maak het opnieuw.';
      } else {
        p.fase = 'laadfout';
        p.fout = foutTekst(e);
      }
      tekenPaneel(p);
    });
  }
  function oordeel(vid, body) {
    const p = paneel(), door = String(naam() || '').trim();
    p.open[vid] = true;
    if (!door) {
      p.itemFout[vid] = 'Vul eerst uw naam in, bovenaan dit onderdeel.';
      p.focus = 'os-naam';
      teken();
      return;
    }
    body.door = door;
    const id = p.uit.id;
    p.bezigItem = vid;
    p.itemFout[vid] = '';
    teken();
    vraag('POST', `/api/meetbaar/${enc(id)}/voorstellen/${enc(vid)}/oordeel`, body).then((uit) => {
      p.bezigItem = '';
      if (p.uit && p.uit.id === id) {
        neemOver(p, uit);
        if (p.form && p.form.vid === vid) p.form = null; // een concept bij een ander voorstel blijft staan
        if (isHuidig(p)) p.focus = domId(vid);
      }
      tekenPaneel(p);
    }, (e) => {
      p.bezigItem = '';
      p.itemFout[vid] = foutTekst(e);
      tekenPaneel(p);
    });
  }

  /* ---- paneel: gebeurtenissen ---- */
  function openFormulier(p, vid, soort) {
    p.form = { vid, soort };
    p.open[vid] = true;
    p.itemFout[vid] = '';
    p.focus = soort === 'afgewezen' ? 'os-reden-0' : 'os-waarde-0';
    teken();
  }
  function bewaarFormulier(p, vid) {
    if (!p.form) return;
    const { soort } = p.form;
    const waarde = String(p.form.waarde || '').trim(), reden = String(p.form.reden || '').trim();
    let fout = '';
    if (!reden) fout = 'Schrijf kort op waarom.';
    if (soort === 'andere-waarde' && !waarde) fout = 'Vul uw waarde in.';
    if (fout) {
      p.itemFout[vid] = fout;
      teken();
      return;
    }
    oordeel(vid, soort === 'andere-waarde' ? { oordeel: soort, reden, waarde } : { oordeel: soort, reden });
  }
  // Wat elke knop in de kaart doet (data-os).
  const ACTIES = {
    start,
    laad(p) { p.fase = 'rust'; laadBewaard(); },
    opnieuw(p) { p.bevestig = true; teken(); },
    'opnieuw-nee'(p) { p.bevestig = false; teken(); },
    // Terug naar de vragen: de gebruiker kan zijn keuzes eerst aanpassen.
    'opnieuw-ja'(p) {
      wis(KAART.sleutel);
      Object.assign(p, { fase: 'rust', uit: null, fout: '', bevestig: false, metisBezig: false, focus: 'os-start-0' });
      teken();
    },
    metis(p) { controleerClausules(p); },
    'metis-opnieuw'(p) { controleerClausules(p, true); },
    akkoord(p, vid) { oordeel(vid, { oordeel: 'akkoord' }); },
    alternatief(p, vid, el) { oordeel(vid, { oordeel: 'andere-waarde', alternatief: Number(el.getAttribute('data-os-alt')) }); },
    'andere-waarde'(p, vid) { openFormulier(p, vid, 'andere-waarde'); },
    afgewezen(p, vid) { openFormulier(p, vid, 'afgewezen'); },
    'form-annuleer'(p, vid) {
      p.form = null;
      p.itemFout[vid] = '';
      p.focus = domId(vid);
      teken();
    },
    'form-opslaan': bewaarFormulier
  };

  function inKaart(el) {
    while (el && el.nodeType === 1) {
      if (el.id === 'os-k-0') return true;
      el = el.parentNode;
    }
    return false;
  }
  function klik(ev) {
    const el = ev.target.closest?.('[data-os]');
    if (!el) return;
    const actie = el.getAttribute('data-os');
    ev.preventDefault();
    if (actie === 'verbind') {
      API.fase = 'onbekend';
      tekenApi();
      verbind();
      return;
    }
    if (!inKaart(el) || el.disabled) return;
    const item = el.closest('[data-os-vid]');
    ACTIES[actie]?.(paneel(), item ? item.getAttribute('data-os-vid') : '', el);
  }
  function typ(ev) {
    const t = ev.target;
    if (t.id === 'os-naam') {
      NAAM = t.value;
      wijzigOpslag((o) => { o.naam = NAAM; });
      return;
    }
    const veld = t.getAttribute('data-os-form');
    // Wat getypt is blijft staan als de kaart opnieuw getekend wordt.
    if (veld && inKaart(t) && paneel().form) paneel().form[veld] = t.value;
  }
  function wijzig(ev) {
    const t = ev.target, k = t.getAttribute('data-os-keuze');
    if (!k || !inKaart(t)) return;
    const p = paneel();
    p.keuzes[k] = t.value;
    p.fout = '';
    p.focus = t.id;
    teken();
  }
  function klap(ev) {
    const d = ev.target, sleutel = d.getAttribute('data-os-d');
    if (sleutel != null && inKaart(d)) paneel().open[sleutel] = !!d.open;
  }

  function koppel(el, state) {
    if (!el || !state) return;
    HUIDIG = state;
    if (!el.querySelector || !el.querySelector('#os-sectie')) return;
    // toggle bubbelt niet, dus die luisteraar staat in de capture-fase.
    [['click', klik], ['input', typ], ['change', wijzig], ['toggle', klap, true]].forEach(([soort, functie, capture]) => {
      el.removeEventListener(soort, functie, capture);
      el.addEventListener(soort, functie, capture);
    });
    if (KAART && paneel().fase === 'klaar') {
      bepaalStale();
      teken();
    }
    if (API.fase === 'ok' || API.fase === 'geen') {
      tekenApi();
      laadBewaard();
      return;
    }
    verbind();
  }

  CS.onsSysteem = {
    invoerVoor,
    aanvraagVoor,
    nogTeKiezen,
    persoonsgegevensBekend,
    toetsvragen: TOETSVRAGEN,
    leveringsmodelVoor,
    bestuurslaagVoor,
    sectie,
    koppel
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
