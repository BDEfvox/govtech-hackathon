// Proeflab: speelt één opgenomen AI-run af. De pagina haalt alleen ./spoor-hilversum.json op en doet geen API-aanroepen.
// Alle getallen worden uit het bestand berekend; niets staat hardcoded.

const nl = new Intl.NumberFormat('nl-NL');
const nl1 = new Intl.NumberFormat('nl-NL', { maximumFractionDigits: 1 });
const nl2 = new Intl.NumberFormat('nl-NL', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const nl3 = new Intl.NumberFormat('nl-NL', { minimumFractionDigits: 3, maximumFractionDigits: 3 });
const getal = (n) => nl.format(Math.round(n));
const pct = (x) => `${nl.format(Math.round(x * 100))}%`;
const sec = (ms) => (ms < 1000 ? `${nl.format(Math.round(ms))} ms` : `${nl1.format(ms / 1000)} s`);
const kans2 = (k) => (typeof k === 'number' ? nl2.format(k) : '–');

/** Kleine DOM-bouwer: tekst gaat altijd als tekstknoop erin, nooit als HTML. */
function h(tag, props, ...kinderen) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'tekst') el.textContent = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'stijl') el.style.cssText = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const kind of kinderen.flat(Infinity)) {
    if (kind == null || kind === false) continue;
    el.append(kind.nodeType ? kind : document.createTextNode(String(kind)));
  }
  return el;
}
const $ = (s, w = document) => w.querySelector(s);
const leeg = (el) => {
  el.replaceChildren();
  el.append = (...k) => Element.prototype.append.apply(el, k.flat(Infinity).filter((x) => x != null && x !== false));
  return el;
};

const FASEN = {
  verificatie: { naam: 'Verificatie', wie: 'Chat-model', kleur: 'f-verificatie' },
  extra: { naam: 'Extra voorstellen', wie: 'Chat-model', kleur: 'f-extra' },
  signalen: { naam: 'Signalen', wie: 'Metis', kleur: 'f-signalen' },
  regels: { naam: 'Regels', wie: 'Regels', kleur: 'f-regels' },
};
const BRONLABEL = {
  'letterlijk-in-bron': ['Letterlijk in bron', 'ok'],
  'onderbouwd-met-citaat': ['Onderbouwd met citaat', 'ok'],
  'geen-bron-gevonden': ['Geen bron gevonden', 'bad'],
};
const STEUNT = { ja: ['Model: steunt', 'ai'], deels: ['Model: steunt deels', 'ai'], nee: ['Model: steunt niet', 'ai'] };
const STATUS = { open: 'Open: wacht op de ambtenaar', correct: 'Correct', incorrect: 'Onjuist', aangepast: 'Aangepast' };
const WIE_TEKEN = { Inkoper: 'I', Regel: 'R', 'Chat-LLM': 'C', Metis: 'M', Ambtenaar: 'A', Wet: 'W' };
const WIE_NAAM = { Inkoper: 'Inkoper', Regel: 'Regels', 'Chat-LLM': 'Chat-model', Metis: 'Metis', Ambtenaar: 'Ambtenaar', Wet: 'WET-controle' };
const ACTIE = { invoer: 'Invoer', selectie: 'Selectie', wet: 'WET-controle', controle: 'WET-controle', verificatie: 'Bron zoeken', citaatcontrole: 'Woordelijke controle', 'extra-voorstellen': 'Extra voorstel', signalen: 'Signalen' };
const VRAGEN = [
  { id: 'relevantie', kort: 'Relevantie', uitleg: 'Past deze eis bij de opdracht? Een score: hoe lager, hoe vroeger de ambtenaar de eis ziet.', soort: 'score' },
  { id: 'steun', kort: 'Bronsteun', uitleg: 'Ondersteunt de bronpassage de eis? Een score; zonder bron geldt "n.v.t.".', soort: 'score' },
  { id: 'merk', kort: 'Merk', uitleg: 'Noemt de eis een merk, product of herkomst? Vlag bij een kans vanaf de drempel.', soort: 'vlag' },
  { id: 'toetsbaar', kort: 'Toetsbaar', uitleg: 'Is de eis te toetsen met het genoemde bewijs? Vlag "niet toetsbaar" bij een kans onder de drempel.', soort: 'omgekeerd' },
  { id: 'kennis', kort: 'Kennis', uitleg: 'Vraagt de eis kennis in plaats van een prestatie? Vlag vanaf de drempel.', soort: 'vlag' },
  { id: 'nationaliteit', kort: 'Nationaliteit', uitleg: 'Sluit de eis leveranciers uit op nationaliteit of eigendom? Vlag vanaf de drempel.', soort: 'vlag' },
];
const VLAGNAAM = { merk: 'merk', 'niet-toetsbaar': 'niet toetsbaar', 'kennis-ipv-prestatie': 'kennis i.p.v. prestatie', nationaliteit: 'nationaliteit' };

let D; // opname
let A; // analyse
const X = {}; // afgeleide indexen
const staat = { tab: 'verificatie', keuze: { verificatie: 0, extra: 0 }, metisAlleenVlag: false, metisMarkeer: null, eis: null, zoek: '', metWeg: false };

// ---------------------------------------------------------------- data

function sealNaam(s) { return s ? s.replace(/^seal/i, 'SEAL-') : '–'; }

function parseJson(tekst) { try { return JSON.parse(tekst); } catch { return null; } }

/** Splitst een verificatie-prompt in eisen en aangeboden passages. */
function parsePrompt(gebruiker) {
  const eisen = [];
  const re = /### EIS (\S+)\n([\s\S]*?)### EINDE EIS/g;
  let m;
  while ((m = re.exec(gebruiker))) {
    const blok = m[2];
    const regel = (naam) => (blok.match(new RegExp(`^${naam}: ?(.*)$`, 'm')) || [])[1] || '';
    eisen.push({ id: m[1], titel: regel('Titel'), passages: regel('Passages').split('|').map((x) => x.trim()).filter(Boolean) });
  }
  const passages = [];
  const rp = /### PASSAGE ([^\n]+)\n/g;
  while ((m = rp.exec(gebruiker))) {
    const delen = m[1].split(' | ');
    passages.push({ id: delen[0], bron: delen.length > 2 ? delen.slice(1, -1).join(' | ') : (delen[1] || ''), plaats: delen.length > 2 ? delen[delen.length - 1] : '' });
  }
  return { eisen, passages };
}

function bouwIndex() {
  X.sug = new Map(A.suggesties.map((s) => [s.id, s]));
  X.weg = new Map(A.weggelaten.map((w) => [w.kandidaatId, w]));
  X.log = new Map();
  for (const l of A.log) {
    if (!l.kandidaatId) continue;
    if (!X.log.has(l.kandidaatId)) X.log.set(l.kandidaatId, []);
    X.log.get(l.kandidaatId).push(l);
  }
  X.chat = D.aanroepen.filter((c) => c.soort === 'chat');
  X.verif = D.aanroepen.filter((c) => c.fase === 'verificatie');
  X.extra = D.aanroepen.filter((c) => c.fase === 'extra');
  X.metis = D.aanroepen.filter((c) => c.soort === 'metis');
  X.metisPer = new Map();
  for (const c of X.metis) for (const id of c.kandidaten) X.metisPer.set(id, c);
  X.verifPer = new Map();
  for (const c of X.verif) for (const id of c.kandidaten) X.verifPer.set(id, c);
  X.antw = new Map(); // call.nr → geparsed antwoord
  X.prompt = new Map();
  X.voorstellen = [];
  for (const c of X.extra) {
    const p = antwoord(c);
    for (const v of p?.voorstellen || []) X.voorstellen.push({ ...v, call: c });
  }
  const drempel = D.drempels?.vlag ?? 0.5;
  X.drempel = drempel;
}
function antwoord(call) {
  if (!X.antw.has(call.nr)) X.antw.set(call.nr, parseJson(call.antwoord));
  return X.antw.get(call.nr);
}
function promptVan(call) {
  if (!X.prompt.has(call.nr)) X.prompt.set(call.nr, parsePrompt(call.gebruiker));
  return X.prompt.get(call.nr);
}
function somFase(f, veld) { return D.totalen[f]?.[veld] ?? 0; }
function kans(call, id) { return call?.antwoorden?.find((a) => a.id === id)?.kans; }
function controleLog(id) { return (X.log.get(id) || []).filter((l) => l.actie === 'citaatcontrole'); }
function geaccepteerd(l) { return /^Citaat letterlijk gevonden/.test(l.uitkomst || ''); }

// ---------------------------------------------------------------- bouwstenen

function chip(label, waarde) { return h('div', { class: 'chip' }, label, h('b', { tekst: waarde })); }
function label(tekst, soort) { return h('span', { class: `label ${soort || 'neutraal'}`, tekst }); }
function sprong(tekst, fn) { return h('button', { class: 'sprong', type: 'button', onclick: fn }, tekst); }
function code(tekst) { return h('pre', { class: 'code', tabindex: '0' }, tekst); }
function uitklap(titel, inhoud, extra) {
  return h('details', {}, h('summary', {}, titel, extra ? h('span', { class: 'zacht' }, extra) : null), inhoud);
}
function mooi(tekst) {
  const p = parseJson(tekst);
  return p ? JSON.stringify(p, null, 2) : String(tekst ?? '');
}
function impactChips(c) {
  const i = c.impact || {};
  return h('div', { class: 'chips' },
    chip('Tijd', sec(c.ms)),
    chip('Invoertokens', getal(i.invoerTokens || 0)),
    chip('Uitvoertokens', getal(i.uitvoerTokens || 0)),
    chip('Energie', `${nl2.format(i.energieWh || 0)} Wh`),
    chip('CO₂', `${nl3.format(i.co2Gram || 0)} g`),
    chip('Model', c.model || '–'));
}
function bronLabel(v) { const [t, s] = BRONLABEL[v] || [v || 'Niet gecontroleerd', 'neutraal']; return label(t, s); }

// ---------------------------------------------------------------- kop

function kop() {
  const inv = A.invoer;
  const dat = new Date(D.gemaakt);
  const datum = isNaN(dat) ? D.gemaakt : new Intl.DateTimeFormat('nl-NL', { dateStyle: 'long', timeStyle: 'short' }).format(dat);
  const feit = (k, v) => h('div', { class: 'feit' }, h('dt', { tekst: k }), h('dd', { tekst: v }));
  leeg($('#feiten')).append(
    feit('Casus', inv.naam),
    feit('Organisatie', inv.organisatie),
    feit('Niveau', `${sealNaam(inv.seal)}${inv.func?.bbn ? ` · ${inv.func.bbn}` : ''}`),
    feit('Opname', datum),
    feit('Chat-model', D.modellen.chat),
    feit('Signaalmodel', D.modellen.signaal === 'metis' ? 'Metis' : D.modellen.signaal),
  );
}

// ---------------------------------------------------------------- 1. wie beslist wat

function station(nr, naam, rol, soort, tekst, cijfers) {
  return h('article', { class: `station ${soort}` },
    h('span', { class: 'nr', tekst: `Station ${nr}` }),
    h('h3', { tekst: naam }),
    h('span', { class: 'rol', tekst: rol }),
    h('p', { tekst }),
    h('div', { class: 'cijfers' }, cijfers.map(([n, t, k]) => h('div', { class: `cijfer ${k || ''}` }, h('b', { tekst: n }), h('span', { tekst: t })))));
}

function wieBeslist() {
  const s = A.samenvatting;
  const regelSug = A.suggesties.filter((x) => x.stroom === 'regel').length;
  const aiSug = A.suggesties.filter((x) => x.catalogus === 'ai').length;
  const controles = A.log.filter((l) => l.actie === 'citaatcontrole');
  const goed = controles.filter(geaccepteerd).length;
  const fout = controles.length - goed;
  const gevlagd = A.suggesties.filter((x) => x.signalen?.vlaggen?.length).length;
  const metisAnders = A.log.filter((l) => l.wie === 'Metis' && l.actie !== 'signalen').length;
  const verifEisen = X.verif.reduce((n, c) => n + c.kandidaten.length, 0);
  const extraVoorstel = X.voorstellen.length;
  const goedgekeurd = (s.correct || 0) + (s.aangepast || 0);

  leeg($('#lijn')).append(
    station(1, 'Regels', 'Beslist', 'beslist',
      'De catalogusregels en de tabel van de VNG kiezen elke eis of laten hem weg, altijd met een reden. Hier beslist geen AI.',
      [[getal(s.kandidaten), 'kandidaten'], [getal(s.voorgesteld), 'voorgesteld'], [getal(s.weggelaten), 'weggelaten, elk met reden']]),
    station(2, 'Chat-model', 'Stelt voor', 'ai',
      'Het model zoekt in aangeboden bronpassages een citaat bij een eis. Het mag ook enkele extra eisen voorstellen. Het kiest niets.',
      [[getal(X.verif.length), `aanroepen voor ${getal(verifEisen)} eisen`], [getal(extraVoorstel), `extra voorstellen, ${getal(aiSug)} aangenomen`]]),
    station(3, 'Woordelijke controle', 'Beslist', 'beslist',
      'Onze code vergelijkt elk citaat woord voor woord met de opgeslagen bron. Alleen een letterlijke treffer telt; de rest wordt afgewezen.',
      [[getal(controles.length), 'citaten gecontroleerd'], [getal(goed), 'letterlijk gevonden', 'ok'], [getal(fout), 'afgewezen', fout ? 'bad' : '']]),
    station(4, 'Metis', 'Sorteert', 'ai',
      'Metis geeft per eis een kans op zes vragen en vlagt wat boven de drempel komt. Het voegt niets toe en haalt niets weg.',
      [[getal(X.metis.length), 'aanroepen, 6 vragen elk'], [getal(gevlagd), `eisen gevlagd (drempel ${nl2.format(X.drempel)})`], [getal(metisAnders), 'eisen toegevoegd of verwijderd']]),
    station(5, 'Ambtenaar', 'Beslist', 'beslist',
      'De ambtenaar oordeelt correct of onjuist, past aan of vraagt een nieuwe analyse. Alleen goedgekeurde eisen komen in het PvE.',
      [[getal(s.open), 'eisen wachten op oordeel'], [getal(goedgekeurd), 'goedgekeurd voor het PvE', goedgekeurd ? 'ok' : '']]),
  );

  const lijst = h('ul', {},
    h('li', { tekst: `${getal(regelSug)} van de ${getal(A.suggesties.length)} eisen kozen de regels.` }),
    h('li', { tekst: `${getal(aiSug)} ${aiSug === 1 ? 'eis kwam' : 'eisen kwamen'} van het model en staan er alleen omdat het citaat woord voor woord klopt.` }),
    h('li', { tekst: `${getal(s.geenBron)} eisen hebben geen verifieerbare bron${fout ? `: bij ${getal(fout)} klopte het citaat niet, bij ${getal(Math.max(s.geenBron - fout, 0))} gaf het model geen citaat` : ''}. Ze blijven staan, maar de ambtenaar ziet dat.` }),
    h('li', { tekst: `Metis voegde ${getal(metisAnders)} eisen toe of weg; het veranderde alleen de volgorde.` }));
  leeg($('#stelling')).append(
    h('div', { class: 'kern' }, h('p', { stijl: 'margin:0' }, h('strong', { tekst: 'De AI kiest nooit welke eisen er komen. ' }), 'Regels kiezen, onze code controleert en de ambtenaar beslist. Het model zoekt bronnen, Metis helpt bij de volgorde.')),
    h('div', {}, h('strong', { tekst: 'In deze run' }), lijst));
}

// ---------------------------------------------------------------- 2. verbruik

function verbruik() {
  const fasen = ['verificatie', 'extra', 'signalen'];
  const naam = { verificatie: 'Verificatie', extra: 'Extra voorstellen', signalen: 'Metis' };
  const sub = { verificatie: 'Chat-model, bronnen zoeken', extra: 'Chat-model, nieuwe eisen', signalen: 'Metis, zes vragen per eis' };
  leeg($('#kaarten')).append(fasen.map((f) => {
    const t = D.totalen[f];
    const r = (k, v) => h('tr', {}, h('td', { tekst: k }), h('td', { tekst: v }));
    return h('div', { class: `kaart ${FASEN[f].kleur}` },
      h('h3', {}, h('span', { class: 'stip' }), naam[f]),
      h('div', { class: 'sub', tekst: sub[f] }),
      h('table', {}, h('tbody', {},
        r('Aanroepen', `${getal(t.aanroepen)}${t.mislukt ? ` (${t.mislukt} mislukt)` : ''}`),
        r('Invoertokens', getal(t.invoerTokens)),
        r('Uitvoertokens', getal(t.uitvoerTokens)),
        r('Energie', `${nl2.format(t.energieWh)} Wh`),
        r('CO₂', `${nl3.format(t.co2Gram)} g`),
        r('Rekentijd model', sec(t.ms)))));
  }));

  const maten = [
    ['Aanroepen', 'aanroepen', getal],
    ['Invoertokens', 'invoerTokens', getal],
    ['Uitvoertokens', 'uitvoerTokens', getal],
    ['Energie (Wh)', 'energieWh', (n) => nl2.format(n)],
    ['CO₂ (gram)', 'co2Gram', (n) => nl3.format(n)],
    ['Rekentijd model', 'ms', sec],
  ];
  const leg = h('div', { class: 'legenda' }, fasen.map((f) => h('span', { class: FASEN[f].kleur }, h('i', { class: 'stip' }), naam[f])));
  const rijen = maten.map(([k, veld, fmt]) => {
    const tot = fasen.reduce((n, f) => n + somFase(f, veld), 0) || 1;
    return h('div', { class: 'arij' }, h('div', { class: 'naam', tekst: k }),
      h('div', { class: 'stapel', role: 'img', 'aria-label': `${k}: ` + fasen.map((f) => `${naam[f]} ${pct(somFase(f, veld) / tot)}`).join(', ') },
        fasen.map((f) => {
          const aandeel = somFase(f, veld) / tot;
          return h('span', { class: FASEN[f].kleur, stijl: `flex:${Math.max(aandeel, 0.0001)} 1 0`, title: `${naam[f]}: ${fmt(somFase(f, veld))} (${pct(aandeel)})` },
            aandeel >= 0.06 ? `${fmt(somFase(f, veld))} · ${pct(aandeel)}` : (aandeel >= 0.02 ? pct(aandeel) : ''));
        })));
  });
  const tokM = somFase('signalen', 'invoerTokens') / (fasen.reduce((n, f) => n + somFase(f, 'invoerTokens'), 0) || 1);
  const whV = somFase('verificatie', 'energieWh') / (fasen.reduce((n, f) => n + somFase(f, 'energieWh'), 0) || 1);
  const whM = somFase('signalen', 'energieWh') / (fasen.reduce((n, f) => n + somFase(f, 'energieWh'), 0) || 1);
  leeg($('#aandeel')).append(
    h('h3', { tekst: 'Aandeel per fase' }), leg, rijen,
    h('p', { class: 'uitleg', tekst: `Weinig grote aanroepen kosten veel energie, veel kleine weinig. De ${getal(D.totalen.verificatie.aanroepen)} verificaties lezen lange bronpassages en schrijven antwoorden: ${pct(whV)} van de energie. De ${getal(D.totalen.signalen.aanroepen)} Metis-aanroepen zijn klein en schrijven niets, maar lezen samen toch ${pct(tokM)} van de invoertokens, voor slechts ${pct(whM)} van de energie.` }),
    h('p', { class: 'noot', tekst: 'Prijzen staan niet in de opname, dus er zijn geen bedragen getoond. Rekentijd is de som van alle aanroepen; parallelle aanroepen tellen allemaal mee.' }));

  const stukken = D.stukken;
  const max = Math.max(...stukken.map((x) => x.ms), 1);
  const totaal = stukken.reduce((n, x) => n + x.ms, 0);
  const daarna = (v) => {
    if (!v) return '';
    if (v.stap === 'klaar') return 'daarna: klaar';
    const n = { verificatie: 'verificatie', extra: 'extra voorstellen', signalen: 'Metis' }[v.stap] || v.stap;
    return `daarna: ${n} ${getal(v.gedaan)} van ${getal(v.totaal)}`;
  };
  leeg($('#tijdlijn')).append(
    h('h3', { tekst: 'Wachttijd per stap' }),
    h('p', { class: 'zacht klein', tekst: `Zo lang wacht de pagina bij elke klik op de volgende stap. Samen ${sec(totaal)}.` }),
    stukken.map((x) => h('div', { class: `trij ${(FASEN[x.fase] || FASEN.regels).kleur}` },
      h('div', { class: 'lab' }, x.nr === 0 ? 'Regels en WET' : `Stap ${x.nr}: ${FASEN[x.fase]?.naam || x.fase}`, h('small', { tekst: daarna(x.voortgang) })),
      h('div', { class: 'balkje', role: 'img', 'aria-label': sec(x.ms) }, h('i', { stijl: `width:${(x.ms / max) * 100}%` })),
      h('div', { class: 'tijd', tekst: sec(x.ms) }))),
    h('p', { class: 'noot', tekst: 'De regels zijn in milliseconden klaar. Het model rekent seconden; Metis is snel omdat de vragen klein zijn en parallel lopen.' }));
}

// ---------------------------------------------------------------- 3. stap voor stap

function tabs() {
  const defs = [
    ['verificatie', 'Verificatie', X.verif.length],
    ['extra', 'Extra voorstellen', X.voorstellen.length],
    ['metis', 'Metis', A.suggesties.length],
  ];
  const balk = leeg($('#tabs'));
  for (const [id, naam, n] of defs) {
    balk.append(h('button', {
      type: 'button', role: 'tab', id: `tab-${id}`, 'aria-selected': String(staat.tab === id),
      onclick: () => { staat.tab = id; tabs(); toonTab(); },
    }, naam, h('span', { class: 'telt', tekst: id === 'verificatie' ? `${n} aanroepen` : id === 'extra' ? `${n} voorstellen` : `${n} eisen` })));
  }
}
function toonTab() {
  const doel = leeg($('#tabinhoud'));
  if (staat.tab === 'verificatie') doel.append(tabVerificatie());
  else if (staat.tab === 'extra') doel.append(tabExtra());
  else doel.append(tabMetis());
}

function tabVerificatie() {
  const i = Math.min(staat.keuze.verificatie, X.verif.length - 1);
  const call = X.verif[i];
  const knoppen = h('div', { class: 'keuze', role: 'group', 'aria-label': 'Aanroepen' }, X.verif.map((c, n) =>
    h('button', { type: 'button', 'aria-pressed': String(n === i), onclick: () => { staat.keuze.verificatie = n; toonTab(); } },
      `Aanroep ${n + 1}`, h('small', { tekst: `${getal(c.kandidaten.length)} eisen · ${sec(c.ms)}` }))));
  return h('div', { class: 'tweekol' }, knoppen, h('div', { class: 'paneel', id: 'verif-paneel' }, verifDetail(call, i)));
}

function verifDetail(call, i) {
  const p = promptVan(call);
  const ant = antwoord(call);
  const res = new Map((ant?.resultaten || []).map((r) => [r.eisId, r]));
  const kaart = (e) => {
    const r = res.get(e.id);
    const s = X.sug.get(e.id);
    const logs = controleLog(e.id);
    const l = logs[logs.length - 1];
    const bv = s?.bron?.verificatie;
    const ok = bv === 'letterlijk-in-bron' || bv === 'onderbouwd-met-citaat';
    const soort = !r?.citaat ? 'neutraal' : ok ? 'ok' : 'bad';
    return h('div', { class: 'eis', 'data-eis': e.id },
      h('header', {}, h('b', { tekst: e.titel || s?.titel || e.id }), h('span', { class: 'mono', tekst: e.id }),
        s ? sprong('Volg deze eis', () => openEis(e.id)) : null),
      h('div', { class: 'vergelijk' },
        h('div', { class: 'model' }, h('h4', { tekst: 'Het model zegt' }),
          r ? [label(...(STEUNT[r.steunt] || [`Model: ${r.steunt}`, 'ai'])), r.citaat ? h('blockquote', { tekst: r.citaat }) : h('p', { class: 'zacht klein', tekst: 'Geen citaat voorgesteld.' }),
            r.passageId ? h('p', { class: 'klein' }, 'Passage: ', h('span', { class: 'mono', tekst: r.passageId })) : null,
            r.uitleg ? h('p', { class: 'klein', tekst: r.uitleg }) : null]
            : h('p', { class: 'zacht klein', tekst: 'Het model gaf geen antwoord voor deze eis.' }),
          h('p', { class: 'klein zacht' }, 'Aangeboden passages: ', e.passages.join(', ') || '–')),
        h('div', { class: `wij ${soort}` }, h('h4', { tekst: 'Onze controle' }),
          !r?.citaat ? h('p', { class: 'klein', tekst: 'Er was geen citaat om te controleren.' }) : [
            ok ? label('Geaccepteerd', 'ok') : label('Afgewezen', 'bad'), ' ', bv ? bronLabel(bv) : null,
            l ? h('p', { class: 'klein', tekst: l.uitkomst }) : h('p', { class: 'klein', tekst: bv === 'letterlijk-in-bron' ? 'De eistekst staat al letterlijk in de bron.' : '' }),
            s?.bron?.citaat && ok ? [h('p', { class: 'klein zacht', tekst: `Opgeslagen bron: ${s.bron.titel || ''}${s.bron.plaats ? `, ${s.bron.plaats}` : ''}` }), h('blockquote', { tekst: s.bron.citaat })] : null,
            !ok && s?.bron?.reden ? h('p', { class: 'klein', tekst: `Reden: ${s.bron.reden}. De eis blijft staan, zonder bron.` }) : null])));
  };
  const nGoed = p.eisen.filter((e) => { const v = X.sug.get(e.id)?.bron?.verificatie; return v === 'letterlijk-in-bron' || v === 'onderbouwd-met-citaat'; }).length;
  return h('div', {},
    h('h3', { tekst: `Aanroep ${i + 1} van ${X.verif.length}: ${getal(p.eisen.length)} eisen` }),
    impactChips(call),
    call.fout ? h('p', { class: 'label bad', tekst: `Fout: ${call.fout}` }) : null,
    call.afgekapt ? h('p', { class: 'label warn', tekst: 'Het antwoord is afgekapt.' }) : null,
    h('p', { class: 'kop-uitleg', tekst: `Het model kreeg ${getal(p.eisen.length)} eisen met ${getal(p.passages.length)} bronpassages en zocht per eis een citaat. Onze code controleerde elk citaat: ${getal(nGoed)} van ${getal(p.eisen.length)} klopte woord voor woord.` }),
    p.eisen.map(kaart),
    uitklap('Aangeboden passages', h('table', { class: 'passages' },
      h('thead', {}, h('tr', {}, h('th', { tekst: 'Id' }), h('th', { tekst: 'Bron' }), h('th', { tekst: 'Plaats' }))),
      h('tbody', {}, p.passages.map((x) => h('tr', {}, h('td', { class: 'mono', tekst: x.id }), h('td', { tekst: x.bron }), h('td', { tekst: x.plaats }))))), `${getal(p.passages.length)} passages`),
    uitklap('Systeemprompt', code(call.systeem), `${getal(call.systeem.length)} tekens`),
    uitklap('Gebruikersprompt', code(call.gebruiker), `${getal(call.gebruiker.length)} tekens`),
    uitklap('Ruw antwoord van het model', code(mooi(call.antwoord)), `max. ${getal(call.maxTokens)} uitvoertokens`));
}

function tabExtra() {
  const call = X.extra[0];
  if (!call) return h('div', { class: 'paneel' }, h('p', { tekst: 'Deze opname bevat geen aanroep voor extra voorstellen.' }));
  const acc = new Map(A.suggesties.filter((x) => x.catalogus === 'ai').map((x) => [x.titel, x]));
  const ver = new Map(A.aiVerworpen.map((x) => [x.titel, x]));
  const kaart = (v) => {
    const s = acc.get(v.titel);
    const w = ver.get(v.titel);
    const logs = s ? controleLog(s.id) : [];
    const l = logs[logs.length - 1];
    const soort = s ? 'ok' : w ? 'bad' : 'neutraal';
    return h('div', { class: 'eis' },
      h('header', {}, h('b', { tekst: v.titel }), h('span', { class: 'label neutraal', tekst: v.soort || 'eis' }),
        s ? label('Aangenomen', 'ok') : w ? label('Verworpen', 'bad') : label('Onbekend', 'neutraal'),
        s ? sprong('Volg deze eis', () => openEis(s.id)) : null),
      h('div', { class: 'vergelijk' },
        h('div', { class: 'model' }, h('h4', { tekst: 'Het model stelt voor' }),
          h('p', { class: 'klein', tekst: v.tekst }),
          v.citaat ? h('blockquote', { tekst: v.citaat }) : null,
          v.passageId ? h('p', { class: 'klein' }, 'Passage: ', h('span', { class: 'mono', tekst: v.passageId })) : null,
          v.reden ? h('p', { class: 'klein zacht', tekst: `Reden van het model: ${v.reden}` }) : null),
        h('div', { class: `wij ${soort}` }, h('h4', { tekst: 'Onze beslissing' }),
          s ? [label('Aangenomen', 'ok'), ' ', bronLabel(s.bron?.verificatie), l ? h('p', { class: 'klein', tekst: l.uitkomst }) : null,
            h('p', { class: 'klein', tekst: 'Het citaat staat woord voor woord in de bron, dus het voorstel gaat naar de ambtenaar.' })]
            : w ? [label('Verworpen', 'bad'), h('p', { class: 'klein', tekst: `Reden: ${w.reden}.` })]
              : h('p', { class: 'klein', tekst: 'Geen uitkomst gevonden in de opname.' }))));
  };
  const n = X.voorstellen.length;
  return h('div', { class: 'paneel' },
    h('h3', { tekst: 'Extra voorstellen van het model' }),
    impactChips(call),
    h('p', { class: 'kop-uitleg', tekst: `Het model mocht hooguit 8 eisen voorstellen die niet in de lijst staan. Het deed er ${getal(n)}. ${getal(acc.size)} haalden onze controle, ${getal(A.aiVerworpen.length)} werd verworpen. Ook hier beslist de ambtenaar uiteindelijk.` }),
    X.voorstellen.map(kaart),
    uitklap('Systeemprompt', code(call.systeem), `${getal(call.systeem.length)} tekens`),
    uitklap('Gebruikersprompt', code(call.gebruiker), `${getal(call.gebruiker.length)} tekens`),
    uitklap('Ruw antwoord van het model', code(mooi(call.antwoord))));
}

function mbalk(waarde, soort, lijn, gevlagd) {
  if (typeof waarde !== 'number') return h('span', { class: 'mb-leeg', tekst: 'n.v.t.' });
  const kleur = soort === 'score' ? 'score' : (gevlagd ? 'vlag' : '');
  return h('span', { class: `mb ${kleur}`, title: `${nl2.format(waarde)}${lijn != null ? ` (drempel ${nl2.format(lijn)})` : ''}` },
    h('i', { stijl: `width:${Math.max(0, Math.min(1, waarde)) * 100}%` }),
    lijn != null ? h('u', { stijl: `left:${lijn * 100}%` }) : null,
    h('em', { tekst: nl2.format(waarde) }));
}

function tabMetis() {
  const rijen = [...A.suggesties].sort((a, b) => a.volgorde - b.volgorde);
  const alleen = staat.metisAlleenVlag;
  const dr = X.drempel;
  const hoofd = h('tr', {}, h('th', { tekst: '#' }), h('th', { tekst: 'Eis' }), VRAGEN.map((v) => h('th', { title: v.uitleg, tekst: v.kort })), h('th', { tekst: 'Vlaggen' }));
  const lijf = h('tbody', {}, rijen.filter((s) => !alleen || s.signalen?.vlaggen?.length).map((s) => {
    const c = X.metisPer.get(s.id);
    const gevlagd = new Set((s.signalen?.vlaggen || []).map((f) => f.code));
    const cel = (v) => {
      let w = kans(c, v.id);
      if (v.id === 'steun' && s.signalen?.bronSteunt == null) w = null;
      if (v.soort === 'score') return h('td', { class: 'bar' }, mbalk(w, 'score', null, false));
      const code = { merk: 'merk', toetsbaar: 'niet-toetsbaar', kennis: 'kennis-ipv-prestatie', nationaliteit: 'nationaliteit' }[v.id];
      return h('td', { class: 'bar' }, mbalk(w, 'vlag', v.soort === 'omgekeerd' ? 1 - dr : dr, gevlagd.has(code)));
    };
    return h('tr', { 'data-eis': s.id, class: staat.metisMarkeer === s.id ? 'markeer' : '' },
      h('td', { class: 'nr', tekst: String(s.volgorde) }),
      h('td', { class: 'titel' }, h('button', { type: 'button', onclick: () => openEis(s.id), title: 'Volg deze eis' }, s.titel),
        s.catalogus === 'ai' ? [' ', label('AI-voorstel', 'ai')] : null),
      VRAGEN.map(cel),
      h('td', {}, (s.signalen?.vlaggen || []).map((f) => h('span', { class: 'vl', tekst: VLAGNAAM[f.code] || f.code })), s.signalen?.vlaggen?.length ? null : h('span', { class: 'mb-leeg', tekst: '–' })));
  }));
  const gevlagd = rijen.filter((s) => s.signalen?.vlaggen?.length).length;
  return h('div', { class: 'paneel' },
    h('h3', { tekst: 'Metis: zes vragen per eis' }),
    h('p', { class: 'kop-uitleg', tekst: `Metis beantwoordt per eis zes ja/nee-vragen met een kans. Een kans vanaf de drempel (${nl2.format(dr)}) levert een vlag op. Metis voegt geen eis toe en haalt er geen weg: het bepaalt alleen de volgorde.` }),
    h('div', { class: 'vragen' }, VRAGEN.map((v) => h('div', {}, h('b', { tekst: v.kort + ': ' }), v.uitleg))),
    h('p', { class: 'kop-uitleg', tekst: 'Waarom deze volgorde? Gevlagde eisen staan bovenaan, daarna de eisen waar de relevantie of bronsteun het laagst is. Zo bekijkt de ambtenaar eerst wat het meest twijfelachtig is. De ambtenaar kan elke eis alsnog zelf beoordelen.' }),
    h('div', { class: 'mtools' },
      h('label', {}, h('input', { type: 'checkbox', checked: alleen || null, onchange: (e) => { staat.metisAlleenVlag = e.target.checked; toonTab(); } }), ' Alleen gevlagde eisen'),
      h('span', { class: 'zacht', tekst: `${getal(gevlagd)} van ${getal(rijen.length)} eisen gevlagd. De zwarte streep is de drempel; rood is een vlag.` })),
    h('div', { class: 'mscroll', tabindex: '0' }, h('table', { class: 'metis' }, h('thead', {}, hoofd), lijf)));
}

// ---------------------------------------------------------------- sprongen

function naarStappen(tab, na) {
  staat.tab = tab; tabs(); toonTab();
  $('#stappen').scrollIntoView();
  if (na) requestAnimationFrame(na);
}
function openVerificatie(callNr, eisId) {
  const n = X.verif.findIndex((c) => c.nr === callNr);
  if (n >= 0) staat.keuze.verificatie = n;
  naarStappen('verificatie', () => {
    const el = eisId ? document.querySelector(`#verif-paneel [data-eis="${CSS.escape(eisId)}"]`) : null;
    if (el) { el.scrollIntoView({ block: 'center' }); el.animate([{ outline: '3px solid #ffb612' }, { outline: '3px solid transparent' }], { duration: 2200 }); }
  });
}
function openMetisRij(id) {
  staat.metisAlleenVlag = false;
  naarStappen('metis', () => {
    const el = document.querySelector(`table.metis tr[data-eis="${CSS.escape(id)}"]`);
    if (el) { el.scrollIntoView({ block: 'center' }); el.animate([{ background: '#ffe9a8' }, { background: 'transparent' }], { duration: 2400 }); }
  });
}
function openExtra() { naarStappen('extra'); }
function openEis(id) {
  staat.eis = id;
  const zoekveld = $('#zoek');
  lijstEisen();
  reis();
  $('#eis').scrollIntoView();
  const knop = document.querySelector(`#eislijst button[data-id="${CSS.escape(id)}"]`);
  if (knop) knop.scrollIntoView({ block: 'nearest' });
  zoekveld.blur?.();
}

// ---------------------------------------------------------------- 4. volg één eis

function lijstEisen() {
  const q = staat.zoek.trim().toLowerCase();
  const items = [...A.suggesties].sort((a, b) => a.volgorde - b.volgorde).map((s) => ({ id: s.id, titel: s.titel, tekst: s.tekst || '', sub: `#${s.volgorde} · ${s.catalogus === 'ai' ? 'AI-voorstel' : s.catalogus === 'sjabloon' ? 'sjabloon' : 'VNG'}`, weg: false }));
  if (staat.metWeg) items.push(...A.weggelaten.map((w) => ({ id: w.kandidaatId, titel: w.titel, tekst: w.reden || '', sub: 'weggelaten', weg: true })));
  const gevonden = items.filter((x) => !q || `${x.titel} ${x.id} ${x.tekst}`.toLowerCase().includes(q));
  const ul = leeg($('#eislijst'));
  if (!gevonden.length) ul.append(h('li', { class: 'zacht klein', stijl: 'padding:.5rem' }, 'Geen eisen gevonden.'));
  for (const x of gevonden) {
    ul.append(h('li', {}, h('button', { type: 'button', 'data-id': x.id, 'aria-pressed': String(staat.eis === x.id), onclick: () => { staat.eis = x.id; lijstEisen(); reis(); } },
      x.titel, h('small', { tekst: x.sub }))));
  }
}

function stapKaart(wieSleutel, titel, kinderen, extraKop) {
  return h('li', { class: `wie-${wieSleutel}` }, h('span', { class: 'punt', tekst: WIE_TEKEN[wieSleutel] || '•' }),
    h('div', { class: 'stap' }, h('header', {}, h('b', { tekst: WIE_NAAM[wieSleutel] || wieSleutel }), h('span', { class: 'zacht', tekst: titel }), extraKop), kinderen));
}

function reis() {
  const doel = leeg($('#reis'));
  const id = staat.eis;
  if (!id) { doel.append(h('p', { class: 'zacht', tekst: 'Kies links een eis om de reis te zien.' })); return; }
  const s = X.sug.get(id);
  const w = X.weg.get(id);
  if (!s && !w) { doel.append(h('p', { class: 'zacht', tekst: 'Deze eis staat niet in de opname.' })); return; }
  const logs = X.log.get(id) || [];
  const stappen = [];

  if (s) {
    const voorstel = s.catalogus === 'ai' ? X.voorstellen.find((v) => v.titel === s.titel) : null;
    if (voorstel) {
      stappen.push(stapKaart('Chat-LLM', 'Extra voorstel', [
        h('p', { tekst: 'Het model stelde deze eis voor, omdat hij nog niet in de lijst stond.' }),
        voorstel.reden ? h('p', { class: 'klein zacht', tekst: `Reden van het model: ${voorstel.reden}` }) : null,
        voorstel.citaat ? h('blockquote', { tekst: voorstel.citaat }) : null,
      ], sprong('Bekijk aanroep', openExtra)));
    }
    for (const l of logs) {
      if (l.actie === 'selectie') {
        const reden = s.reden && !(l.uitkomst || '').includes(s.reden) ? s.reden : null;
        stappen.push(stapKaart('Regel', 'Selectie', [
          h('p', { tekst: l.uitkomst }), reden ? h('p', { class: 'klein', tekst: `Reden: ${reden}` }) : null,
          s.aanleiding?.length ? h('p', { class: 'klein zacht', tekst: `Aanleiding: ${s.aanleiding.join(', ')}` }) : null]));
      } else if (l.wie === 'Chat-LLM' && l.actie === 'verificatie') {
        const call = X.verifPer.get(id);
        const r = call ? (antwoord(call)?.resultaten || []).find((x) => x.eisId === id) : null;
        stappen.push(stapKaart('Chat-LLM', 'Bron zoeken', [
          h('p', { tekst: l.uitkomst }),
          r?.citaat ? h('blockquote', { tekst: r.citaat }) : null,
          r?.uitleg ? h('p', { class: 'klein zacht', tekst: r.uitleg }) : null,
          call ? h('p', { class: 'klein zacht', tekst: `Aanroep ${X.verif.indexOf(call) + 1}: ${sec(call.ms)}, ${getal(call.impact.invoerTokens)} invoertokens in totaal voor ${call.kandidaten.length} eisen` }) : null,
        ], call ? sprong('Bekijk aanroep', () => openVerificatie(call.nr, id)) : null));
      } else if (l.actie === 'citaatcontrole') {
        const ok = geaccepteerd(l);
        stappen.push(stapKaart('Regel', 'Woordelijke controle', [
          h('p', {}, ok ? label('Geaccepteerd', 'ok') : label('Afgewezen', 'bad'), ' ', h('span', { tekst: l.uitkomst })),
          s.bron?.citaat && ok ? [h('blockquote', { tekst: s.bron.citaat }), h('p', { class: 'klein zacht', tekst: `${s.bron.titel || ''}${s.bron.plaats ? `, ${s.bron.plaats}` : ''}` })] : null]));
      } else if (l.wie === 'Metis') {
        const c = X.metisPer.get(id);
        const sg = s.signalen || {};
        stappen.push(stapKaart('Metis', 'Signalen', [
          h('p', { tekst: l.uitkomst }),
          c ? h('div', { class: 'metisreis', stijl: 'display:grid;grid-template-columns:repeat(3,auto);gap:.4rem 1.6rem;margin:.4rem 0;justify-content:start' }, VRAGEN.map((v) => {
            let wd = kans(c, v.id);
            if (v.id === 'steun' && sg.bronSteunt == null) wd = null;
            const code = { merk: 'merk', toetsbaar: 'niet-toetsbaar', kennis: 'kennis-ipv-prestatie', nationaliteit: 'nationaliteit' }[v.id];
            const gv = (sg.vlaggen || []).some((f) => f.code === code);
            return h('div', { class: 'klein' }, h('div', { tekst: v.kort }), v.soort === 'score' ? mbalk(wd, 'score') : mbalk(wd, 'vlag', v.soort === 'omgekeerd' ? 1 - X.drempel : X.drempel, gv));
          })) : null,
          (sg.vlaggen || []).length ? h('p', {}, 'Vlaggen: ', sg.vlaggen.map((f) => h('span', { class: 'vl', tekst: VLAGNAAM[f.code] || f.code }))) : h('p', { class: 'klein zacht', tekst: 'Geen vlaggen.' }),
          h('p', { class: 'klein zacht', tekst: `Beoordelingsvolgorde: nummer ${s.volgorde} van ${A.suggesties.length}.` }),
        ], c ? sprong('Bekijk in tabel', () => openMetisRij(id)) : null));
      } else {
        stappen.push(stapKaart(l.wie, ACTIE[l.actie] || l.actie, h('p', { tekst: l.uitkomst })));
      }
    }
    if (s.controles?.length) {
      stappen.push(stapKaart('Wet', 'WET-controles', s.controles.map((c) => h('div', { stijl: 'margin:.2rem 0' },
        label(c.ernst === 'let-op' ? 'Let op' : 'Waarschuwing', 'warn'), ' ', h('b', { class: 'klein', tekst: c.code }),
        h('p', { class: 'klein', tekst: c.tekst }), c.wet ? h('p', { class: 'klein zacht', tekst: c.wet }) : null))));
    } else {
      stappen.push(stapKaart('Wet', 'WET-controles', h('p', { class: 'klein', tekst: 'Geen opmerkingen bij deze eis.' })));
    }
    const b = s.beoordeling || {};
    stappen.push(stapKaart('Ambtenaar', 'Status', h('p', { tekst: STATUS[b.status] || b.status || 'Open' + (b.door ? ` (${b.door})` : '') }), null));
  } else {
    for (const l of logs) stappen.push(stapKaart(l.wie, ACTIE[l.actie] || l.actie, h('p', { tekst: l.uitkomst })));
    stappen.push(stapKaart('Regel', 'Weggelaten', [h('p', { tekst: w.reden }), h('p', { class: 'klein zacht', tekst: 'Geen AI betrokken: de regels lieten deze eis weg, dus er ging ook niets naar het model of naar Metis.' })]));
  }

  const kopStatus = s ? [label(STATUS[s.beoordeling?.status] || 'Open', 'neutraal'), ' ', s.bron?.verificatie ? bronLabel(s.bron.verificatie) : null, ' ', s.catalogus === 'ai' ? label('AI-voorstel', 'ai') : label(s.catalogus === 'sjabloon' ? 'Sjabloon' : 'VNG-catalogus', 'neutraal')]
    : [label('Weggelaten', 'warn')];
  doel.append(
    h('h3', { tekst: s?.titel || w.titel }),
    h('p', {}, kopStatus, ' ', h('span', { class: 'mono zacht klein', tekst: id })),
    s?.tekst ? h('p', { class: 'tekst', tekst: s.tekst }) : null,
    h('ol', { class: 'tl' }, stappen));
}

function volgEis() {
  $('#zoek').addEventListener('input', (e) => { staat.zoek = e.target.value; lijstEisen(); });
  $('#f-weg').addEventListener('change', (e) => { staat.metWeg = e.target.checked; lijstEisen(); });
  staat.eis = [...A.suggesties].sort((a, b) => a.volgorde - b.volgorde)[0]?.id || null;
  lijstEisen();
  reis();
}

// ---------------------------------------------------------------- start

function voet() {
  leeg($('#voet')).append(
    h('p', { tekst: `Opname versie ${D.versie} van ${D.gemaakt}. ${D.uitleg || ''}` }),
    h('p', { tekst: 'Prijzen staan niet in de opname; er zijn daarom geen bedragen getoond.' }));
}

async function start() {
  let data;
  try {
    const r = await fetch('./spoor-hilversum.json');
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    data = await r.json();
  } catch (e) {
    $('#laden').replaceWith(h('div', { class: 'breed' }, h('div', { class: 'fout-melding', role: 'alert' },
      h('strong', { tekst: 'De opname kon niet worden geladen. ' }), `(${e.message}) Open deze pagina via de server: node src/node/server.js --mock, en ga naar /systeem/lab/.`)));
    return;
  }
  D = data; A = data.analyse;
  bouwIndex();
  kop();
  wieBeslist();
  verbruik();
  tabs(); toonTab();
  volgEis();
  voet();
  $('#laden').remove();
  for (const el of document.querySelectorAll('section.blok[hidden]')) el.hidden = false;
}

start().catch((e) => {
  console.error(e);
  $('#laden')?.replaceWith(h('div', { class: 'breed' }, h('div', { class: 'fout-melding', role: 'alert', tekst: `Er ging iets mis bij het tonen van de opname: ${e.message}` })));
});
