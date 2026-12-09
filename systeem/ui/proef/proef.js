// Weergave "Proef": speelt per casus de opname van een echte run van de meetbaar-stroom af, als rustig leesscherm.
// Geen AI-aanroepen. Beoordelen, niveau aanpassen en het PvE gebruiken de portable core uit kern/ (= systeem/src/,
// gekopieerd door scripts/bouw-worker.mjs, lokaal geserveerd door scripts/serveer-ui.mjs). Datalogica: proef-data.js;
// register van opnames en casuskeuze: casussen.js.
// Opbouw van het scherm: een kop (casus, scope, keuzeschakelaar), de voortgang, hooguit vier tabbladen (de rest onder
// "Meer") en daaronder per tabblad lijsten van uitklaprijen. Wat niet in het eerste beeld hoort, zit één klik diep.
import * as kern from '../kern/meetbaar.js';
import * as P from './proef-data.js';
import { CASUSSEN, HOOFDCASUS, leesHash, maakHash, kiesCasus, laadOpnames } from './casussen.js';

// Tabsleutels (ook in de hash) met hun korte label. De eerste drie staan altijd in beeld, in de volgorde waarin een
// ambtenaar werkt; de rest zit onder de pil "Meer".
const TABS = [
  ['overzicht', 'Overzicht'],
  ['kaarten', 'Beoordelen'],
  ['pve', 'PvE'],
  ['plekken', 'Open plekken'],
  ['clausules', 'Clausules volgens Metis'],
  ['verschil', 'Wat verschilt'],
  ['boom', 'Redeneerboom'],
  ['trechter', 'Eisentrechter'],
  ['eerlijk', 'Eerlijkheid'],
];
const HOOFDTABS = ['overzicht', 'kaarten', 'pve'];
const UITKOMST = {
  code: 'ingevuld door code',
  voorstel: 'voorstel',
  ambtenaar: 'open voor ambtenaar',
  inkoper: 'open voor inkoper',
  inschrijver: 'open voor inschrijver',
};
/** Korte labels voor een voorstel dat afwijkt; het volledige label (P.STATUS_VOORSTEL) staat in de open rij. */
const STATUS_KORT = {
  'waarde-niet-in-citaat': 'niet letterlijk in het citaat',
  afgewezen: 'door code afgewezen',
  'geen-waarde': 'geen waarde',
  'geen-passages': 'geen passages',
  'niet-gedraaid': 'niet gedraaid',
  fout: 'fout bij de aanroep',
};
/** Korte naam van een casus in de keuzeschakelaar; de volledige titel staat als paginatitel. */
const KORT = { 'zaaksysteem-saas': 'Zaaksysteem', 'bag-purmerend': 'BAG Purmerend' };
const STANDAARD_DOOR = 'ambtenaar (deze browser)';

const E = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const chip = (t, c = '') => `<span class="chip nw${c ? ` ${c}` : ''}">${E(t)}</span>`;
const wie = (w) => E(P.WIE[w] ?? w);
const getal = (n, d = 0) => (n == null ? 'onbekend' : Number(n).toLocaleString('nl-NL', { maximumFractionDigits: d, minimumFractionDigits: d }));
const mark = (delen) => delen.map((d) => (d.m ? `<mark>${E(d.t)}</mark>` : E(d.t))).join('');
const vlagChip = (t = 'Metis twijfelt') => chip(t, 'warn');
const meervoud = (n, een, meer) => `${n} ${n === 1 ? een : meer}`;
const ankerId = (id) => `kaart-${String(id).replace(/[^a-z0-9-]/gi, '-')}`;

const S = {
  casussen: [], // het register met per casus de geladen opname of de reden dat die er niet is
  casus: HOOFDCASUS,
  geheugen: new Map(), // per casus wat bij wisselen bewaard blijft (ook zonder localStorage)
  opname: null,
  meetbaar: null,
  acties: [],
  overgeslagen: [],
  door: STANDAARD_DOOR,
  tab: 'overzicht',
  open: new Set(),
  form: null, // { id, oordeel } of { doel } (profiel)
  fout: {},
  pveFilter: 'alle',
  clausuleFilter: 'alle',
  afvFilter: 'alle',
  kaartVolgorde: 'regeltabel',
  wisBevestig: false,
  instellingen: false, // het paneel met naam, wissen en opslag is standaard dicht
  root: null,
  opslag: true,
};

// ---------------------------------------------------------------------------------------------
// Opslag per kijker (localStorage met try/catch; de pagina werkt ook zonder)

function laadStaat() {
  try {
    const ruw = window.localStorage.getItem(P.staatSleutel(S.opname));
    if (!ruw) return;
    const s = JSON.parse(ruw);
    if (Array.isArray(s.acties)) S.acties = s.acties;
    if (typeof s.door === 'string' && s.door.trim()) S.door = s.door;
  } catch {
    S.opslag = false;
  }
}

function bewaarStaat() {
  try {
    window.localStorage.setItem(P.staatSleutel(S.opname), JSON.stringify({ acties: S.acties, door: S.door }));
    S.opslag = true;
  } catch {
    S.opslag = false;
  }
}

function speelAf() {
  const r = P.pasActiesToe(S.opname, S.acties, kern);
  S.meetbaar = r.meetbaar;
  S.overgeslagen = r.overgeslagen;
  if (r.overgeslagen.length) {
    S.acties = r.toegepast;
    bewaarStaat();
  }
}

function voerUit(actie, foutSleutel) {
  try {
    S.meetbaar = P.probeerActie(S.meetbaar, actie, kern);
    S.acties.push(actie);
    bewaarStaat();
    delete S.fout[foutSleutel];
    S.form = null;
    return true;
  } catch (e) {
    S.fout[foutSleutel] = e?.message ?? String(e);
    return false;
  }
}

// ---------------------------------------------------------------------------------------------
// Casuskeuze

const PER_CASUS = ['acties', 'overgeslagen', 'open', 'fout', 'pveFilter', 'clausuleFilter', 'afvFilter', 'kaartVolgorde'];
const verseStaat = () => ({ acties: [], overgeslagen: [], open: new Set(), fout: {}, pveFilter: 'alle', clausuleFilter: 'alle', afvFilter: 'alle', kaartVolgorde: 'regeltabel' });
const geladen = () => S.casussen.filter((c) => c.status === 'ok');
const huidigeCasus = () => S.casussen.find((c) => c.id === S.casus);

/** Maak `id` de getoonde casus. Beoordelingen, uitgeklapte delen en filters horen bij één casus. */
function wisselCasus(id) {
  if (S.opname) S.geheugen.set(S.opname.casusId, Object.fromEntries(PER_CASUS.map((k) => [k, S[k]])));
  S.casus = id;
  S.form = null;
  S.wisBevestig = false;
  S.opname = huidigeCasus()?.opname ?? null;
  S.meetbaar = null;
  const bewaard = S.opname ? S.geheugen.get(S.opname.casusId) : null;
  Object.assign(S, verseStaat(), bewaard);
  if (!S.opname) return;
  if (!bewaard) laadStaat();
  speelAf();
}

const nu = () => new Date().toISOString();
const door = () => (S.door && S.door.trim()) || STANDAARD_DOOR;

// ---------------------------------------------------------------------------------------------
// Bouwstenen: uitklaprij, uitleg-uitklapper, feitregel, paneelkop

/** Een uitleg-uitklapper (details.uitleg): een stille tekstknop die toelichting toont. */
const uitleg = (key, summary, body, extra = '') => `<details class="uitleg pf-u${extra ? ` ${extra}` : ''}" data-d="${E(key)}"${S.open.has(key) ? ' open' : ''}><summary>${summary}</summary><div class="uitleg-b">${body}</div></details>`;

/** Een uitklaprij (details.rij): links een titel, rechts hooguit twee stille gegevens, de inhoud na een klik. */
function rij(key, { t, voor = '', m = '', w = '', na = '', id = '', cls = '' }, body) {
  return `<details class="rij${cls ? ` ${cls}` : ''}" data-d="${E(key)}"${id ? ` id="${E(id)}"` : ''}${S.open.has(key) ? ' open' : ''}><summary>${voor}<span class="rij-t">${t}</span>${na}${m ? `<span class="rij-m">${m}</span>` : ''}${w ? `<span class="rij-w">${w}</span>` : ''}</summary><div class="rij-b">${body}</div></details>`;
}

/** Dezelfde regel zonder uitklappen (als er niets te tonen is). */
const lijn = ({ t, voor = '', m = '' }) => `<div class="pf-lijn">${voor}<span class="rij-t">${t}</span>${m ? `<span class="rij-m">${m}</span>` : ''}</div>`;

const feit = (k, v) => `<div class="pf-feit"><span>${E(k)}</span><span>${v}</span></div>`;
const feiten = (rijen) => `<div class="pf-feiten">${rijen.map(([k, v]) => feit(k, v)).join('')}</div>`;
const kop = (titel, zin = '', rechts = '') => `<div class="pf-pkop"><div><h3>${titel}</h3>${zin ? `<p>${zin}</p>` : ''}</div>${rechts}</div>`;
const sub = (t) => `<p class="pf-sub">${t}</p>`;
const foutRegel = (k) => (S.fout[k] ? `<p class="pf-fout" role="alert">${E(S.fout[k])}</p>` : '');
const zekBalk = (z) => `<span class="pf-zb" aria-hidden="true"><i style="width:${Math.max(0, Math.min(100, Number(z) || 0))}%"></i></span>`;
const pre = (x) => `<pre class="pf-pre">${E(x)}</pre>`;
const filterKnop = (act, v, tekst, huidig) => `<button type="button" data-act="${act}" data-v="${v}" aria-pressed="${huidig === v}">${E(tekst)}</button>`;

/** Knop "Alles uitklappen" of "Alles inklappen" voor de rijen met deze sleutels. */
function allesKnop(pre, sleutels) {
  const alles = sleutels.length > 0 && sleutels.every((k) => S.open.has(k));
  return `<button type="button" class="btn kaal pf-36" data-act="alles" data-pre="${E(pre)}">${alles ? 'Alles inklappen' : 'Alles uitklappen'}</button>`;
}

const ICOON = {
  akkoord: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3.2 3L13 4.5"/></svg>',
  'andere-waarde': '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10.5 2.5l3 3L6 13H3v-3z"/></svg>',
  afgewezen: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg>',
  pijl: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4"/></svg>',
};

/** Stil statusteken van een voorstel: open cirkel, vinkje, potlood of kruis; met tekst voor schermlezers. */
const statusTeken = (status) => `<span class="pf-teken pf-t-${E(status)}" title="${E(P.OORDEEL_LABEL[status] ?? status)}">${ICOON[status] ?? ''}<span class="pf-sr">${E(P.OORDEEL_LABEL[status] ?? status)}</span></span>`;

// ---------------------------------------------------------------------------------------------
// Kop, voortgang en tabbladen

function keuzeHtml() {
  const STATUS = { ontbreekt: 'nog geen opname', fout: 'opname onleesbaar' };
  const knop = (c) => `<button type="button" class="pf-casusknop" data-casus="${E(c.id)}" aria-pressed="${c.id === S.casus}" title="${E(c.titel)}${STATUS[c.status] ? `: ${STATUS[c.status]}` : ''}">${E(KORT[c.id] ?? c.titel)}${STATUS[c.status] ? `<span class="pf-sr"> (${STATUS[c.status]})</span>` : ''}</button>`;
  return S.casussen.length > 1 ? `<div class="seg-c pf-keuze" id="pf-keuze" role="group" aria-label="Kies een casus">${S.casussen.map(knop).join('')}</div>` : '<div id="pf-keuze"></div>';
}

/** De kop van de gekozen casus: titel, scope als stille regel, keuzeschakelaar en de uitleg over de opname. */
function casusHtml() {
  const c = huidigeCasus();
  const titel = `<div class="pf-kop-r"><h2>${E(c.titel)}</h2>${keuzeHtml()}</div>`;
  if (c.status === 'ontbreekt') return `${titel}<p>${E(c.scope)}</p><p class="pf-leeg">Nog geen opname voor deze casus. ${E(c.titel)} is nog niet met de meetbaar-stroom gedraaid; zodra de opname er staat, verschijnt ze hier.</p>`;
  if (c.status === 'fout') return `${titel}<p>${E(c.scope)}</p><p class="pf-fout" role="alert">De opname kon niet worden geladen: ${E(c.reden)}</p>`;
  const f = P.feiten(S.opname);
  const intro = `<p>Een afgespeelde opname van de meetbaar-stroom op de casus "${E(f.casus)}" (${E(f.organisatie ?? 'organisatie onbekend')}${f.voorbeeld ? ', een voorbeeld met zelfgekozen waarden' : ''}). Octavians vaste regels kozen de clausules; ons systeem vulde elke open meetwaarde met een waarde uit een letterlijk citaat, liet code dat controleren en gaf een zekerheid volgens regel.${f.metis ? ` Metis, een beslismodel van GreenPT, gaf per waarde een kans dat die bij de open plek past${S.meetbaar.metisClausules ? ' en per gekozen clausule vier kansen' : ''}${S.meetbaar.metisAfvallers ? ', en keek nog eens naar de afgevallen clausules' : ''}; dat is alleen een signaal.` : ''} U beslist als ambtenaar.</p>`;
  const geenAi = `<p>Er worden hier geen nieuwe AI-aanroepen gedaan. Alles komt uit de opname van één ${f.mock ? 'mock-run' : 'echte run'} (${E(f.model ?? 'model onbekend')}, ${getal(f.aanroepen)} aanroepen)${f.metisRondes.length ? `, met daarnaast Metis, per ronde apart geteld: ${f.metisRondes.map((r) => `${getal(r.aanroepen)} aanroepen ${r.label} (ongeveer ${getal(r.invoerTokens)} tokens en ${getal(r.energieWh, 2)} Wh)`).join('; ')}; uw browser leest alleen de opgeslagen kansen` : ''}. Beoordelen, het niveau aanpassen en het PvE draaien in uw browser, met dezelfde code als de server (<code>kern/meetbaar.js</code>).</p>`;
  return `${titel}<p>${E(c.scope)}${f.voorbeeld ? ` ${chip('voorbeeldcasus', 'warn')}` : ''}</p>
${uitleg('pf:over', 'Over deze opname · geen nieuwe AI-aanroepen', `${intro}${geenAi}`, 'pf-over')}`;
}

function statusHtml() {
  const vs = S.meetbaar.voorstellen;
  const tel = (s) => vs.filter((v) => (v.beoordeling?.status ?? 'open') === s).length;
  const beoordeeld = vs.length - tel('open');
  const profiel = S.acties.filter((a) => a.type === 'profiel').length;
  const delen = [
    tel('akkoord') && `${tel('akkoord')} akkoord`,
    tel('andere-waarde') && `${tel('andere-waarde')} andere waarde`,
    tel('afgewezen') && `${tel('afgewezen')} afgewezen`,
    profiel && meervoud(profiel, 'niveauwijziging', 'niveauwijzigingen'),
  ].filter(Boolean);
  const pct = vs.length ? Math.round((100 * beoordeeld) / vs.length) : 0;
  const inst = S.instellingen ? `<div class="pf-inst" id="pf-inst">
<label class="pf-door"><span>Naam beoordelaar</span><input type="text" class="veld" id="pf-door" value="${E(S.door)}" maxlength="60" autocomplete="off"></label>
<button type="button" class="btn pf-36" data-act="wis"${S.acties.length ? '' : ' disabled'}>${S.wisBevestig ? 'Klik nogmaals om te wissen' : 'Beoordelingen wissen'}</button>
<p class="stil">${S.opslag ? 'Uw beoordelingen blijven in deze browser bewaard (localStorage), alleen voor u.' : 'Opslaan in deze browser lukt niet (privévenster of geblokkeerde opslag): uw beoordelingen gelden tot u de pagina sluit.'}</p>
</div>` : '';
  return `<div class="pf-vg-r"><p><span class="pf-vg-n">${beoordeeld} van ${vs.length}</span> beoordeeld${delen.length ? `<span class="stil"> · ${E(delen.join(' · '))}</span>` : ''}</p>
<button type="button" class="btn kaal pf-36" data-act="inst" aria-expanded="${S.instellingen}" aria-controls="pf-inst">Instellingen</button></div>
<div class="voortgang" role="progressbar" aria-label="Voorstellen beoordeeld" aria-valuemin="0" aria-valuemax="${vs.length}" aria-valuenow="${beoordeeld}"><i style="width:${pct}%"></i></div>
${inst}
${S.overgeslagen.length ? `<p class="pf-fout">${S.overgeslagen.length} eerder bewaarde actie(s) konden niet opnieuw worden toegepast en zijn verwijderd: ${E(S.overgeslagen.map((o) => o.fout).join('; '))}</p>` : ''}`;
}

const tabsZichtbaar = () => TABS.filter(([k]) => (k !== 'clausules' || S.meetbaar?.metisClausules) && (k !== 'verschil' || geladen().length > 1));

function tabsHtml() {
  const zicht = tabsZichtbaar();
  const hoofd = zicht.filter(([k]) => HOOFDTABS.includes(k));
  const meer = zicht.filter(([k]) => !HOOFDTABS.includes(k));
  const gekozenMeer = meer.find(([k]) => k === S.tab);
  const tel = { kaarten: S.meetbaar.voorstellen.length };
  const tab = ([k, l]) => `<button type="button" role="tab" id="pf-t-${k}" aria-selected="${k === S.tab}" aria-controls="pf-paneel" tabindex="${k === S.tab || (gekozenMeer && k === hoofd[0][0]) ? 0 : -1}" data-tab="${k}">${E(l)}${tel[k] ? ` <span class="pf-tel">${tel[k]}</span>` : ''}</button>`;
  const menu = meer.length ? `<div class="pf-meer"><button type="button" class="pf-meerknop" data-act="meer" aria-haspopup="true" aria-expanded="false" aria-controls="pf-meermenu"${gekozenMeer ? ` id="pf-t-${gekozenMeer[0]}" aria-current="true"` : ''}>${E(gekozenMeer ? gekozenMeer[1] : 'Meer')}${ICOON.pijl}</button>
<div class="pf-menu" id="pf-meermenu" role="menu" aria-label="Meer onderdelen" hidden>${meer.map(([k, l]) => `<button type="button" role="menuitem" tabindex="-1" data-tab="${k}"${k === S.tab ? ' aria-current="true"' : ''}>${E(l)}</button>`).join('')}</div></div>` : '';
  return `<div class="pf-tabbalk"><div class="ctabs pf-tabs" role="tablist" aria-label="Onderdelen van de proef">${hoofd.map(tab).join('')}</div>${menu}</div>`;
}

// ---------------------------------------------------------------------------------------------
// Overzicht

const RONDE_UITKOMST = { waarden: 'Voorstellen met een kans', clausules: 'Gekozen clausules met kansen', afvallers: 'Afvallers met een kans' };

function feitenHtml() {
  const f = P.feiten(S.opname);
  const body = `<p class="pf-alinea">Uit de opname van ${E(f.gemaakt ? new Date(f.gemaakt).toLocaleString('nl-NL', { dateStyle: 'long', timeStyle: 'short' }) : 'onbekende datum')}. ${f.mock ? 'Let op: dit is een mock-run.' : 'Een echte run (mock: nee).'}</p>
${feiten([
    ['Casus', `${E(f.casus)}${f.organisatie ? ` · ${E(f.organisatie)}` : ''}${f.voorbeeld ? ` ${chip('voorbeeldcasus, zelfgekozen waarden', 'warn')}` : ''}`],
    ['Model (GreenPT)', `${E(f.model ?? 'onbekend')}<span class="pf-rk">stelt alleen voor; beslist niets</span>`],
    ['Aanroepen', `${getal(f.aanroepen)}<span class="pf-rk">één per grootheid${f.fouten ? `, ${f.fouten} fout` : ', geen fouten'}</span>`],
    ['Tokens in / uit', `${getal(f.invoerTokens)} / ${getal(f.uitvoerTokens)}<span class="pf-rk">zoals GreenPT ze meldt</span>`],
    ['Energie', `${getal(f.energieWh, 2)} Wh${f.co2Gram != null ? `<span class="pf-rk">${getal(f.co2Gram, 3)} g CO₂ (GreenPT)</span>` : ''}`],
    ['Duur', `${getal((f.duurMs ?? 0) / 1000, 1)} s<span class="pf-rk">hele run, met 4 aanroepen tegelijk</span>`],
  ])}${metisFeitenHtml(f.metisRondes)}`;
  return rij('ov:feiten', { t: 'Feiten van de run', m: `${getal(f.aanroepen)} aanroepen` }, body);
}

function metisFeitenHtml(rondes) {
  if (!rondes.length) return '';
  const blok = (x) => `${sub(`Metis ${E(x.label)}`)}${feiten([
    ['Aanroepen van Metis', `${getal(x.aanroepen)}<span class="pf-rk">${x.fouten ? `${x.fouten} fout` : 'geen fouten'}</span>`],
    ['Invoertokens', `${getal(x.invoerTokens)}<span class="pf-rk">zoals GreenPT ze meldt</span>`],
    ['Energie', `${getal(x.energieWh, 2)} Wh${x.co2Gram != null ? `<span class="pf-rk">${getal(x.co2Gram, 3)} g CO₂ (GreenPT)</span>` : ''}`],
    [RONDE_UITKOMST[x.k], `${getal(x.gesignaleerd)}<span class="pf-rk">${getal(x.k === 'afvallers' ? P.afvallersMetis(S.opname).mogelijkGemist : x.gevlagd)} ${x.k === 'afvallers' ? 'mogelijk gemist' : 'gevlagd'}</span>`],
  ])}`;
  return `${sub('Metis, apart geteld per ronde')}<p class="pf-alinea stil">Niet in de aantallen hierboven en niet bij elkaar opgeteld. Beslismodel van GreenPT dat kansen geeft op ja/nee-vragen. Alleen een signaal.</p>
${rondes.map(blok).join('')}
${S.meetbaar.metisClausules ? '<p class="pf-alinea stil">De clausules zijn beoordeeld met de voorgestelde waarden van de opname; een andere waarde van de ambtenaar laat de ronde niet opnieuw draaien.</p>' : ''}`;
}

function invoerHtml() {
  const c = P.casusVelden(S.opname);
  const opd = c.opdracht ? feiten(Object.entries(c.opdracht).map(([k, v]) => [k, E(typeof v === 'boolean' ? (v ? 'ja' : 'nee') : v)])) : '<p class="stil">Niet in het spoor gevonden.</p>';
  const body = `<p class="pf-alinea stil">De velden zoals de opname ze bewaart.${S.opname.meetbaar.casus?.voorbeeld === true ? ' Alles is een zelfgekozen voorbeeld; er is geen echte aanbesteding.' : ''}</p>
${feiten(c.velden.map(([k, v]) => [k, E(v)]))}
${uitleg('ov:opdracht', 'Wat het taalmodel over de casus kreeg', `<p>Het blok OPDRACHT in elke prompt (uit het spoor).</p>${opd}`)}
${c.ingevuld.length ? uitleg('ov:ingevuld', `Aanbestedingsfeiten die code uit de casus invulde (${c.ingevuld.length})`, `<ul class="pf-lijst">${c.ingevuld.map((x) => `<li><span class="pf-ink">${E(x.waarde)}</span> in ${E(x.titel)} (${E(x.label)}) · herkomst: ${E(x.herkomst ?? 'herkomst onbekend')}<span class="pf-rk">${E(x.afleiding ?? '')}</span></li>`).join('')}</ul>`) : ''}`;
  return rij('ov:invoer', { t: 'De casus', m: E(P.feiten(S.opname).organisatie ?? '') }, body);
}

function toetsHtml() {
  const lijst = P.toetsantwoorden(S.meetbaar);
  if (!lijst.length) return '';
  const grootheden = (gs) => gs.map((g) => (g.voorstelId ? `<a href="${maakHash(S.casus, 'kaarten')}" data-kaart="${E(g.voorstelId)}">${E(g.naam)}</a>` : E(g.naam))).join(', ');
  const body = `<p class="pf-alinea stil">${lijst.some((x) => x.voorbeeld) ? `${chip('voorbeeldantwoorden, niet van de inkoper', 'warn')} ` : ''}Bij elk antwoord staat wie antwoordde (herkomst). Een vaste regel zet een antwoord om in een waarde; die staat dan als kandidaat bij de grootheid.</p>
<ul class="pf-lijnen">${lijst.map((x) => `<li><p class="pf-ink">${x.vraagId ? `Vraag ${E(x.vraagId)}` : 'Vraag'}${x.onderwerp ? ` · ${E(x.onderwerp)}` : ''}</p>${x.vraag ? `<p>${E(x.vraag)}</p>` : ''}
<p>Antwoord${x.antwoordId != null && x.antwoordId !== x.label ? ` <span class="stil">(${E(x.antwoordId)})</span>` : ''}: <span class="pf-ink">${E(x.label ?? x.antwoordId ?? 'geen omschrijving')}</span> · ${x.waarde != null ? `waarde: <span class="pf-acc">${E(x.waarde)}</span>` : 'geen waarde'}</p>
${x.grootheden.length ? `<p class="stil">Gaat over: ${grootheden(x.grootheden)}</p>` : ''}${x.herkomst ? `<p class="stil">Herkomst: ${E(x.herkomst)}</p>` : ''}</li>`).join('')}</ul>`;
  return rij('ov:toets', { t: 'Classificatietoets', m: meervoud(lijst.length, 'antwoord', 'antwoorden'), id: 'pf-toets' }, body);
}

function profielHtml() {
  const prof = S.meetbaar.profiel ?? {};
  const items = Object.entries(prof).map(([doel, p]) => {
    const open = S.form?.doel === doel;
    const gesch = (p.geschiedenis ?? []).map((g) => `<span class="pf-rk">SEAL-${g.van} → SEAL-${g.naar}: ${E(g.reden)} (${E(g.door)})</span>`).join('');
    const formulier = open ? `<form class="pf-form" data-form="profiel" data-doel="${E(doel)}">
<label>Nieuw niveau <select class="veld" name="niveau">${[0, 1, 2, 3, 4].map((n) => `<option value="${n}"${n === p.niveau ? ' selected' : ''}>SEAL-${n}</option>`).join('')}</select></label>
<label class="pf-groei">Reden (verplicht) <input type="text" class="veld" name="reden" required maxlength="200" placeholder="bijvoorbeeld: BIA noemt dit een kernproces"></label>
<span class="pf-knoppen"><button type="submit" class="btn prim pf-36">Niveau aanpassen</button><button type="button" class="btn pf-36" data-act="sluit">Annuleren</button></span>${foutRegel(`p:${doel}`)}</form>` : '';
    return `<li><div class="pf-prof"><span class="pf-ink">${E(doel)}</span><span class="pf-acc">SEAL-${E(p.niveau)}</span>${open ? '' : `<button type="button" class="btn pf-36" data-act="profiel" data-doel="${E(doel)}">Aanpassen</button>`}</div>
<span class="pf-rk">Vorm: ${E(p.vorm)} · herkomst: ${E(p.herkomst)} · ondergrens: ${E(p.ondergrens)}${p.ondergrensHerkomst ? ` (${E(p.ondergrensHerkomst)})` : ''}</span>${gesch}${formulier}</li>`;
  }).join('');
  const body = `${uitleg('ov:profieluitleg', 'Hoe het profiel nu werkt', `<p>Op main vult nog geen formule het profiel: elk doel krijgt het aangenomen casusniveau, met herkomst "aanname casus". Octavians formule v3 per SOV-doel komt later (PR 16, nog niet op main). Afwijken mag alleen met een reden en nooit onder de ondergrens; dat doet <code>wijzigProfiel</code> uit de kern.</p><p>Na een wijziging wordt Octavians selectie niet opnieuw gedraaid: de gekozen clausules blijven die van SEAL-${E(S.meetbaar.casus?.niveau)}. De kern legt dat vast in de log ("niet-gedraaid").</p>`)}
<ul class="pf-lijnen">${items}</ul>`;
  return rij('ov:profiel', { t: 'Niveauprofiel per SOV-doel', m: S.meetbaar.casus?.niveau != null ? `SEAL-${E(S.meetbaar.casus.niveau)}` : '', id: 'pf-profiel' }, body);
}

function documentHtml() {
  return P.inkoperDocumenten(S.opname).map((d) => rij(`ov:doc:${d.bronId}`, { t: 'Document van de inkoper', m: meervoud(d.delen.length, 'deel', 'delen') }, `<p class="pf-alinea stil">${/voorbeelddocument/i.test(d.titel) ? `${chip('voorbeelddocument, door het team opgesteld', 'warn')} ` : ''}${E(d.titel)}. De tekst hieronder komt uit de passages in het spoor van de opname (${d.delen.length} delen)${d.volledig === true ? '; de log meldt hetzelfde aantal passages, dus dit is het hele document' : d.volledig === false ? '; let op: de log meldt een ander aantal passages, dus de tekst is mogelijk onvolledig' : ''}.</p>
${uitleg(`doc:${d.bronId}`, 'Tekst tonen', d.delen.map((p) => `<p class="stil">${E(p.plaats)} (${E(p.id)})</p>${pre(p.tekst)}`).join(''))}`)).join('');
}

/** Relevantiekans, vlag en aanroep van Metis bij een afgevallen clausule; leeg als de opname daar niets over heeft. */
function afvallerMetisHtml(a) {
  const x = P.afvallerSignaal(a);
  if (!x) return '';
  if (x.kans == null) return `<span class="pf-rk">Metis: niet voorgelegd. ${E(x.reden ?? '')}</span>`;
  const sp = P.afvallerSpoor(S.opname, a.id);
  return ` <span class="stil">· Metis relevant ${E(x.kans)}</span>${x.mogelijkGemist ? ` ${vlagChip('Metis: mogelijk gemist')}<span class="pf-rk pf-warn">${E(x.mogelijkGemist.uitleg)}</span>` : ''}${sp ? uitleg(`mca:${a.id}`, 'Metis-aanroep', metisAanroepHtml(sp)) : ''}`;
}

function selectieHtml() {
  const s = P.selectie(S.opname);
  const am = P.afvallersMetis(S.opname);
  const filter = am.beschikbaar ? S.afvFilter : 'alle';
  const afv = P.filterAfvallers(s.afvallers, filter).map((a) => uitleg(`afv:${a.regel}`, `${E(a.regel)}: ${a.aantal} ${filter === 'gemist' ? 'mogelijk gemist' : 'afgevallen'}`, a.redenen.map((r) => `<div class="pf-reden"><p>${E(r.reden)} <span class="stil">(${r.items.length})</span></p><ul class="pf-lijst">${r.items.map((x) => `<li>${E(x.titel)} <span class="stil">${E(x.id)}</span>${afvallerMetisHtml(x)}</li>`).join('')}</ul></div>`).join(''))).join('');
  const gek = s.gekozenPerHoofdstuk.map((h) => uitleg(`gek:${h.hoofdstuk}`, `${E(h.hoofdstuk)}: ${h.clausules.length}`, `<ul class="pf-lijst">${h.clausules.map((c) => `<li>${E(c.titel)} <span class="stil">${E(c.id)}</span>${c.openPlekken.length ? ` <span class="stil">· ${meervoud(c.openPlekken.length, 'open plek', 'open plekken')}</span>` : ''}</li>`).join('')}</ul>`)).join('');
  const afvKop = am.beschikbaar ? `<div class="pf-balk"><span class="seg-c" role="group" aria-label="Filter afvallers">${filterKnop('afvf', 'alle', 'Alle afvallers', filter)}${filterKnop('afvf', 'gemist', `Mogelijk gemist (${am.mogelijkGemist})`, filter)}</span><span class="stil">Signaal van Metis; de vaste selectie beslist.</span></div>` : '';
  const body = `<p class="pf-alinea stil">${wie('regel')}: ${E(s.bron ?? 'selecteer.py')}. Uit ${s.bibliotheek} clausules: ${s.gekozen} gekozen en ${s.afgevallen} afgevallen, elk afgevallen artikel met regel en reden. Ons systeem leest dit alleen.</p>
${sub(`Afgevallen per regel (${s.afgevallen})`)}${afvKop}<div class="pf-groepen">${afv || '<p class="stil">Geen.</p>'}</div>
${sub(`Gekozen per hoofdstuk (${s.gekozen})`)}<div class="pf-groepen">${gek}</div>${s.redenGekozenInOpname ? '' : '<p class="stil">De opname bewaart per gekozen clausule geen reden; alleen de afvallers hebben er een.</p>'}`;
  return rij('ov:selectie', { t: 'Selectie: Octavians vaste regels', m: `${s.gekozen} van ${s.bibliotheek} gekozen`, id: 'pf-selectie' }, body);
}

function overzichtHtml() {
  const s = P.selectie(S.opname);
  const op = P.openPlekken(S.meetbaar);
  const vs = S.meetbaar.voorstellen;
  const metWaarde = vs.filter((v) => v.waarde).length;
  const g = (n, t) => `<div class="pf-getal"><b>${n}</b><span>${t}</span></div>`;
  return `${kop('Wat de run opleverde', `${E(P.feiten(S.opname).casus)}, afgespeeld uit de opname.`)}
<div class="pf-getallen">${g(s.gekozen, `clausules gekozen, van ${s.bibliotheek}`)}${g(op.totaal, 'open plekken')}${g(`${metWaarde} van ${vs.length}`, 'grootheden met een waarde')}</div>
<div class="rijen">${feitenHtml()}${invoerHtml()}${documentHtml()}${toetsHtml()}${profielHtml()}${selectieHtml()}</div>`;
}

// ---------------------------------------------------------------------------------------------
// Open plekken

function plekkenHtml() {
  const op = P.openPlekken(S.meetbaar);
  const samen = Object.entries(op.perUitkomst).map(([k, n]) => `${n} ${UITKOMST[k] ?? k}`).join(' · ');
  const groep = (g) => rij(`pl:${g.label}`, { t: E(g.label), m: meervoud(g.plekken.length, 'plek', 'plekken') }, `<ul class="pf-lijnen">${g.plekken.map((x) => `<li><p class="pf-ink">${E(x.clausuleTitel)} <span class="stil">${E(x.clausuleId)} #${E(x.plek.nr)}</span></p>
<p>Plek: ${E(x.plek.label || '(geen label)')} · ${x.uitkomst.soort === 'ambtenaar' ? chip(UITKOMST.ambtenaar, 'warn') : E(UITKOMST[x.uitkomst.soort] ?? x.uitkomst.soort)}</p>
<p class="stil">${E(x.uitkomst.tekst)}${x.uitkomst.voorstelId ? ` · <a href="${maakHash(S.casus, 'kaarten')}" data-kaart="${E(x.uitkomst.voorstelId)}">naar het voorstel</a>` : ''}</p>${x.uitkomst.detail ? `<p class="stil">Waarom: ${E(x.uitkomst.detail)}</p>` : ''}</li>`).join('')}</ul>`);
  return `${kop(`${op.totaal} open plekken`, 'Ingedeeld per soort door een vaste regel.')}
<p class="pf-stilregel">${E(samen)}</p>
${uitleg('pl:uitleg', 'Hoe de soort bepaald wordt', '<p>De soort komt uit een vaste regel (label en tekst rond de plek, nooit het clausule-id). Alleen meetwaarden gaan naar het taalmodel.</p>')}
<div class="rijen pf-ruimte">${op.groepen.map(groep).join('')}</div>`;
}

// ---------------------------------------------------------------------------------------------
// Beoordelen: één uitklaprij per voorstel

function oordeelHtml(g) {
  const b = g.beoordeling ?? { status: 'open' };
  const huidig = b.status === 'open' ? '' : `<p class="pf-oo">${statusTeken(b.status)}<span>${E(P.OORDEEL_LABEL[b.status])}${b.label ? ` (${E(b.label)})` : ''}${b.waarde ? ` · waarde "${E(b.waarde)}"` : ''}${b.reden ? ` · reden: ${E(b.reden)}` : ''} · door ${E(b.door)}</span></p>`;
  const f = S.form && S.form.id === g.id ? S.form : null;
  const formulier = f ? `<form class="pf-form" data-form="oordeel" data-id="${E(g.id)}" data-oordeel="${E(f.oordeel)}">${f.oordeel === 'andere-waarde' ? `<label>Waarde <input type="text" class="veld" name="waarde" required maxlength="80" value="${E(g.waarde ?? '')}"></label>` : ''}<label class="pf-groei">Reden (verplicht) <input type="text" class="veld" name="reden" required maxlength="200"></label><span class="pf-knoppen"><button type="submit" class="btn prim pf-36">${f.oordeel === 'andere-waarde' ? 'Andere waarde opslaan' : 'Afwijzen'}</button><button type="button" class="btn pf-36" data-act="sluit">Annuleren</button></span></form>` : '';
  const akkoord = !g.kanAkkoord ? '<span class="stil">Akkoord kan niet: er is geen gecontroleerde waarde.</span>' : b.status === 'akkoord' ? '' : `<button type="button" class="btn prim pf-36" data-act="akkoord" data-id="${E(g.id)}">Akkoord</button>`;
  return `<div class="pf-oordeel">${huidig}
<div class="pf-knoppen" role="group" aria-label="Oordeel over ${E(g.naam)}">${akkoord}
<button type="button" class="btn pf-36" data-act="vorm" data-id="${E(g.id)}" data-oordeel="andere-waarde">Andere waarde</button>
<button type="button" class="btn pf-36" data-act="vorm" data-id="${E(g.id)}" data-oordeel="afgewezen">Afwijzen</button>
${b.status !== 'open' ? `<button type="button" class="btn kaal pf-36" data-act="terug" data-id="${E(g.id)}">Ongedaan maken</button>` : ''}</div>${formulier}${foutRegel(`o:${g.id}`)}</div>`;
}

function controleHtml(c) {
  const r = (x, ja, nee) => (x === true ? `<li class="ja">${E(ja)}</li>` : x === false ? `<li class="nee">${E(nee)}</li>` : `<li class="nvt">${E(ja)}: niet gecontroleerd (geen citaat)</li>`);
  // Bij een toetsantwoord staat de waarde niet letterlijk in het citaat: ze volgt uit een vaste tabel.
  const waarde = c.waardeUitTabel === undefined ? r(c.waardeInCitaat, 'Waarde staat in het citaat', 'Waarde staat niet in het citaat') : r(c.waardeUitTabel, 'Waarde volgt uit de vaste tabel bij dit antwoord', 'Waarde volgt niet uit de vaste tabel');
  return `<ul class="pf-ctl">${r(c.citaatInBron, 'Citaat staat letterlijk in de bron', 'Citaat staat niet letterlijk in de bron')}${waarde}</ul>`;
}

/** Alleen een web-adres wordt een link; elk ander soort adres (javascript:, data:) niet. */
const webAdres = (u) => (/^https?:\/\//i.test(String(u ?? '')) ? String(u) : null);

/** Een bron als kleine chip; met een link als de bron een web-adres heeft. */
function bronChip(bron) {
  if (!bron) return '';
  const naam = E(P.bronNaam(bron));
  return webAdres(bron.url) ? `<a class="chip pf-bron" href="${E(bron.url)}" target="_blank" rel="noopener" title="${naam}">${naam} <span aria-hidden="true">↗</span><span class="pf-sr"> (opent in een nieuw venster)</span></a>` : `<span class="chip pf-bron" title="${naam}">${naam}</span>`;
}

function alternatievenHtml(g) {
  if (!g.alternatieven.length) return '';
  return uitleg(`ka:${g.id}`, `Alternatieven (${g.alternatieven.length})`, `<ul class="pf-lijnen">${g.alternatieven.map((a) => `<li class="pf-alt"><p><span class="pf-acc">${E(a.waarde)}</span>${a.bronSoort ? ` <span class="stil">· ${E(a.bronSoort)}</span>` : ''}${a.zekerheid != null ? ` <span class="stil">· ${E(a.zekerheid)}% volgens regel</span>` : ''} ${a.pastBeter ? vlagChip('volgens Metis beter passend') : ''}</p>${metisRegel(a.metisKans)}${a.citaat ? `<blockquote class="pf-citaat">${mark(a.citaatDelen)}</blockquote><p>${bronChip(a.bron)}</p>` : ''}${a.controles ? controleHtml(a.controles) : ''}${a.zekerheidRegel ? `<p class="stil">${E(a.zekerheidRegel)}</p>` : ''}${a.toelichting ? `<p class="stil">Toelichting: ${E(a.toelichting)}</p>` : ''}<p><button type="button" class="btn pf-36" data-act="alt" data-id="${E(g.id)}" data-i="${a.index}">Kies dit alternatief</button></p></li>`).join('')}</ul><p>Een alternatief kiezen telt als oordeel "andere waarde", met als reden "alternatief uit &lt;bron&gt;".</p>`);
}

/** De regel "Kans volgens Metis" onder een kandidaat; leeg als Metis hem niet beoordeelde. */
function metisRegel(k) {
  return k ? `<p class="pf-metis">${wie('metis')}: kans volgens Metis <span class="pf-ink">${E(k.tekst)}</span> <span class="stil">(${E(k.rondes)})</span></p>` : '';
}

function metisBlok(g) {
  if (!S.meetbaar.metis) return '';
  const kop2 = sub('Past de waarde?');
  if (!g.metisKans) return `${kop2}<p>${E(g.metisReden ?? 'Metis heeft deze waarde niet beoordeeld.')}</p>`;
  return `${kop2}${metisRegel(g.metisKans)}
<p>Zekerheid volgens regel gaat over hoe sterk de bron is. Kans volgens Metis gaat over of de waarde bij deze open plek past. Metis is alleen een signaal en verandert niets; u beslist.</p>`;
}

function metisAanroepenHtml(g) {
  if (!g.metisSpoor.length) return '';
  const json = (x) => pre(JSON.stringify(x, null, 2));
  return uitleg(`me:${g.id}`, `Metis-aanroepen (${g.metisSpoor.length})`, g.metisSpoor.map((a, i) => `${sub(`Ronde ${i + 1}: ${E(a.volgorde)}`)}<p class="stil">State (wat Metis kreeg)</p>${json(a.state)}<p class="stil">Vragen</p>${json(a.vragen)}<p class="stil">Antwoorden</p>${a.antwoorden ? `<ul class="pf-lijst">${a.antwoorden.map((x) => `<li>${E(x.id)}: kans ${E(P.kansTekst(x.kans))}</li>`).join('')}</ul>` : `<p class="pf-fout">Fout: ${E(a.fout)}</p>`}`).join(''));
}

/** De noot geldt alleen voor art. 25 van de Data Act: daarover gaat de uitleg (overstappen, niet sancties). */
const isDataAct25 = (bron) => bron?.bronId === 'data-act' && /art\.\s*25\b/.test(bron.plaats ?? '');

function dataActNoot(g) {
  if (g.grootheid !== 'overgangsperiode-sanctie' || !isDataAct25(g.bron)) return '';
  return `<p class="pf-let">Let op bij dit voorstel. ${E(g.zekerheid)}% zegt dat de bron een wettekst is, niet dat de waarde bij deze clausule past. ${E(g.bron.plaats)} van de Data Act gaat over overstappen wanneer dat technisch niet haalbaar is, niet over sancties.${g.metisKans ? ` Metis geeft een kans van ${E(g.metisKans.tekst)} dat de waarde past${g.metisKans.kansen.length === 1 ? '; er is hier maar één kandidaat, dus die kans ligt niet op dezelfde schaal als bij kaarten met alternatieven' : ''}.` : ''} Of "${E(g.waarde)}" hier past, beoordeelt de ambtenaar.</p>`;
}

function kaartHtml(g) {
  const b = g.beoordeling ?? { status: 'open' };
  const st = b.status ?? 'open';
  const getoond = st === 'andere-waarde' && b.waarde ? b.waarde : g.waarde;
  const afwijking = `${g.status !== 'voorgesteld' ? chip(STATUS_KORT[g.status] ?? g.statusLabel, g.status === 'geen-waarde' || g.status === 'geen-passages' ? '' : 'bad') : ''}${g.vlaggen.length ? vlagChip() : ''}`;
  const toets = P.toetsVraag(g.bron);
  const bronFeiten = g.bron ? [
    ['Bron', `${E(toets ? P.bronNaam(g.bron) : g.bron.titel ?? g.bron.bronId)}${webAdres(g.bron.url) ? ` · <a href="${E(g.bron.url)}" target="_blank" rel="noopener">openen ↗</a>` : ''}`],
    ...(toets && !g.bron.plaats ? [] : [['Plaats', E(g.bron.plaats ?? 'onbekend')]]),
    ['Soort', `${E(g.bronSoort ?? 'onbekend')}${g.label && g.label !== g.bronSoort ? ` · ${E(g.label)}` : ''}`],
  ] : [];
  const citaat = g.citaat ? `<blockquote class="pf-citaat">${mark(g.citaatDelen)}</blockquote><p class="pf-bronnen">${bronChip(g.bron)}</p>` : '';
  const geenWaarde = g.waarde ? '' : `<p>Het model vond in de passages geen waarde. Reden van het model:</p><p class="stil">${E(g.toelichting ?? '')}</p>`;
  const controles = uitleg(`kc:${g.id}`, 'Controles en zekerheid', `${feiten([
    ...(g.waarde ? [['Waarde', `${E(g.waarde)}<span class="pf-rk">eenheid van de grootheid: ${E(g.eenheid)}</span>`]] : [['Eenheid', E(g.eenheid)]]),
    ['Status', E(g.statusLabel)],
    ...(g.waarde ? [[g.voorsteller === 'taalmodel' ? 'Toelichting van het model' : 'Toelichting', `${wie(g.voorsteller)}: ${E(g.toelichting ?? '')}`]] : []),
    ...bronFeiten,
    ['Controles door code', controleHtml(g.controles)],
    ['Zekerheid volgens regel', `${E(g.zekerheid)}% volgens regel ${zekBalk(g.zekerheid)}<span class="pf-rk">${E(g.zekerheidRegel ?? '')}. Dit is geen gekalibreerde kans.</span>`],
  ])}${metisBlok(g)}`);
  const clausules = uitleg(`kw:${g.id}`, `Komt in ${meervoud(g.plekken.length, 'clausule', 'clausules')}`, `<ul class="pf-lijst">${g.plekken.map((p) => `<li>${E(p.titel)} <span class="stil">${E(p.clausuleId)} #${E(p.plekNr)}</span>${p.status === 'eenheid-past-niet' ? ` ${chip('eenheid past niet: blijft open', 'warn')}<span class="pf-rk">${E(p.reden)}</span>` : ''}</li>`).join('')}</ul>`);
  const passages = uitleg(`pas:${g.id}`, `Passages die het model kreeg (${g.passages.length}, BM25)`, `<ul class="pf-lijst">${g.passages.map((p) => `<li>${E(P.bronNaam(p))} <span class="stil">${E(p.id)}</span>${p.id === g.bron?.passageId ? ' <span class="pf-acc">· geciteerd</span>' : ''}</li>`).join('')}</ul><p>Toegestane bronnen volgens ${wie('regel')} ${E(g.regel ?? '')} (regel van ons, geen bron): ${E(g.toegestaan.join(', '))}.</p>`);
  const spoor = g.aanroep ? `${uitleg(`pr:${g.id}`, 'Prompt (gebruikersbericht)', pre(g.aanroep.gebruiker))}${uitleg(`an:${g.id}`, 'Ruw antwoord van het model', `${pre(g.aanroep.antwoord)}${g.aanroep.afgekapt ? '<p class="pf-fout">Het antwoord is afgekapt.</p>' : ''}${g.aanroep.fout ? `<p class="pf-fout">Fout: ${E(g.aanroep.fout)}</p>` : ''}`)}` : '<p>Geen aanroep in het spoor.</p>';
  const aanroepen = uitleg(`kr:${g.id}`, 'Aanroepen en passages', `${passages}${spoor}${metisAanroepenHtml(g)}`);
  const body = `<div class="pf-kb">
${citaat}${geenWaarde}
${g.afgewezenDoorCode ? `<p class="pf-fout">Door code afgewezen: ${E(g.afgewezenDoorCode.reden)} (voorgestelde waarde "${E(g.afgewezenDoorCode.waarde)}").</p>` : ''}
${g.vlaggen.map((v) => `<p class="pf-let" role="note">${E(v.uitleg)}</p>`).join('')}
${dataActNoot(g)}
${oordeelHtml(g)}
<div class="pf-meerinfo">${controles}${alternatievenHtml(g)}${clausules}${aanroepen}</div>
</div>`;
  return rij(`k:${g.id}`, {
    t: E(g.naam),
    voor: statusTeken(st),
    na: afwijking ? `<span class="pf-chips">${afwijking}</span>` : '',
    w: getoond ? `<span class="${st === 'afgewezen' ? 'pf-weg' : ''}">${E(getoond)}</span>` : '',
    id: ankerId(g.id),
    cls: 'pf-kaart pf-g',
  }, body);
}

function volgordeHtml() {
  const v = S.meetbaar.beoordelingsvolgorde;
  if (!v) return '';
  const knop = (k, t) => `<button type="button" data-act="volgorde" data-v="${k}" aria-pressed="${S.kaartVolgorde === k}">${t}</button>`;
  return `<span class="seg-c" id="pf-volgorde" role="group" aria-label="Volgorde van de voorstellen">${knop('regeltabel', 'Regeltabel')}${knop('metis', 'Eerst twijfel (Metis)')}</span>`;
}

function metisUitlegHtml() {
  const x = S.meetbaar.metis;
  if (!x) return '';
  const vraag = S.opname.spoor.metis?.[0]?.vragen?.[0]?.vraag;
  return `${sub('Metis (apart van het taalmodel)')}${feiten([
    ...(vraag ? [['Vraag per kandidaat (voorbeeld)', E(vraag)]] : []),
    ['Ja, als', E(x.criteria?.true)],
    ['Nee, als', E(x.criteria?.false)],
    ['Regel', E(x.regel)],
    ...Object.entries(x.vlagRegels ?? {}).map(([code, tekst]) => [`Vlag ${code}`, E(tekst.replace(/(\d)\.(\d)/g, '$1,$2'))]),
  ])}`;
}

function kaartenHtml() {
  const gs = P.sorteerGrootheden(P.grootheden(S.opname, S.meetbaar), S.meetbaar, S.kaartVolgorde);
  const v = S.meetbaar.beoordelingsvolgorde;
  const rollen = `Taalmodel stelt voor, Code controleert, Regel geeft de zekerheid, ${S.meetbaar.metis ? 'Metis (signaal) geeft een kans dat de waarde past, ' : ''}Ambtenaar beslist.`;
  const hoe = uitleg('u:kaarten', 'Hoe dit werkt', `<p>Eén aanroep van het taalmodel per grootheid; de waarde geldt voor alle plekken van die grootheid. ${rollen}</p>${v ? `<p>Volgorde: ${S.kaartVolgorde === 'metis' ? E(v.regel) : 'de volgorde van de regeltabel.'}</p>` : ''}
${uitleg('systeemprompt', 'Systeemprompt (voor alle aanroepen gelijk) en Metis-vraag', `${pre(S.opname.spoor.systeem)}${metisUitlegHtml()}`)}`);
  return `${kop('Voorstellen beoordelen', 'Eén waarde per grootheid; akkoord, een andere waarde of afwijzen.')}
<div class="pf-balk">${volgordeHtml()}${allesKnop('k:', gs.map((g) => `k:${g.id}`))}</div>
${hoe}
<div class="rijen pf-ruimte">${gs.map(kaartHtml).join('')}</div>`;
}

// ---------------------------------------------------------------------------------------------
// Clausules volgens Metis

const vlagWaarschuwingen = (vlaggen) => vlaggen.map((v) => `<p class="pf-let" role="note">${E(P.VLAG_LABEL[v.code] ?? v.code)}. ${E(v.uitleg)}</p>`).join('');

/** Eén Metis-aanroep uit het spoor: wat Metis las, de vragen en de antwoorden. */
function metisAanroepHtml(a) {
  const { clausule, ...rest } = a.state ?? {};
  const { tekst, ...velden } = clausule ?? {};
  const meta = Object.entries({ ...rest.opdracht, ...velden }).filter(([, v]) => v != null);
  const vragen = (a.vragen ?? []).map((q) => `<li>${E(q.id)}: ${E(q.vraag)}<span class="pf-rk">Ja, als: ${E(q.criteria?.true)}</span><span class="pf-rk">Nee, als: ${E(q.criteria?.false)}</span></li>`).join('');
  const antwoorden = a.antwoorden ? `<ul class="pf-lijst">${a.antwoorden.map((x) => `<li>${E(x.id)}: kans ${E(getal(x.kans, 4))}</li>`).join('')}</ul>` : `<p class="pf-fout">Fout: ${E(a.fout)}</p>`;
  return `${tekst ? `${sub('Tekst zoals Metis die las')}${pre([].concat(tekst).join('\n'))}` : `${sub('Wat Metis kreeg')}${pre(JSON.stringify(a.state, null, 2))}`}
${tekst && meta.length ? `<p class="stil">Verder meegegeven: ${meta.map(([k, v]) => `${E(k)}: ${E(v)}`).join(' · ')}</p>` : ''}
${sub('Vragen')}<ul class="pf-lijst">${vragen}</ul>${sub('Antwoorden')}<p class="stil">Zoals Metis ze gaf, met vier decimalen. De kansen hierboven zijn eerst op drie en dan op twee decimalen afgerond, dus het laatste cijfer kan één verschillen.</p>${antwoorden}`;
}

function clausulesHtml() {
  const x = P.clausulesMetis(S.opname, S.meetbaar);
  if (!x) return `${kop('Clausules volgens Metis')}<p>Deze opname heeft geen Metis-ronde per clausule.</p>`;
  const am = P.afvallersMetis(S.opname);
  const lijst = P.filterClausules(x.clausules, S.clausuleFilter);
  const regel = (c) => rij(`mcr:${c.id}`, {
    t: E(c.titel),
    voor: `<span class="pf-nr">${E(c.nr)}</span>`,
    na: c.vlaggen.length ? `<span class="pf-chips">${c.vlaggen.map((v) => vlagChip(P.VLAG_LABEL[v.code] ?? v.code)).join('')}</span>` : '',
    id: `cm-${c.id}`,
  }, `<p class="stil">${E(c.id)}</p>
${c.kansen.length ? `<dl class="pf-kansen">${c.kansen.map((k) => `<div${c.vlaggen.some((v) => v.code.endsWith(k.id)) ? ' class="vlag"' : ''}><dt>${E(k.id)}</dt><dd>${E(k.tekst)}</dd></div>`).join('')}</dl>` : `<p>${E(c.reden ?? '')}</p>`}
${vlagWaarschuwingen(c.vlaggen)}
${c.spoor ? uitleg(`mc:${c.id}`, 'Metis-aanroep: tekst, vragen en antwoorden', metisAanroepHtml(c.spoor)) : ''}`);
  return `${kop('Clausules volgens Metis', `${x.gevlagd} van de ${x.totaal} clausules gevlagd; Metis verandert niets.`)}
${x.reden ? `<p class="pf-fout">Metis niet gedraaid: ${E(x.reden)}</p>` : ''}
<p class="pf-stilregel" id="pf-pervlag">${x.perVlag.map((v) => `${v.aantal} ${E(v.label)}`).join(' · ')}</p>
${uitleg('cm:regels', 'Wat de kansen betekenen', `<p>${wie('metis')}: per gekozen clausule vier kansen op een ja/nee-vraag: toetsbaar, maas, uitsluiting en relevant. Bij toetsbaar en relevant is laag een waarschuwing, bij maas en uitsluiting hoog.</p>
<p>Metis verandert niets. De selectie en de tekst van elke clausule blijven gelijk; ${wie('ambtenaar')} beslist. De kansen zijn niet gekalibreerd en gaan uit van de voorgestelde waarden van de opname.</p>
<p>Een clausule kan meer dan één vlag hebben. Wanneer komt er een vlag?</p><ul class="pf-lijst">${x.perVlag.map((v) => `<li>${E(v.label)}: ${E(v.regel)}</li>`).join('')}</ul>
${am.beschikbaar ? `<p>Ook de afgevallen clausules: ${am.mogelijkGemist} mogelijk gemist volgens Metis. Zie <a href="${maakHash(S.casus, 'overzicht')}">Overzicht, Selectie</a>.</p>` : ''}`)}
<div class="pf-balk" id="pf-clausulefilter"><span class="seg-c" role="group" aria-label="Filter clausules">${filterKnop('clf', 'alle', `Alle (${x.totaal})`, S.clausuleFilter)}${filterKnop('clf', 'gevlagd', `Alleen gevlagd (${x.gevlagd})`, S.clausuleFilter)}</span></div>
<div class="rijen">${lijst.map(regel).join('')}</div>`;
}

// ---------------------------------------------------------------------------------------------
// PvE

function pveHtml() {
  const pve = kern.maakMeetbaarPve(S.meetbaar);
  const w = P.pveWeergave(pve);
  const m = pve.meta;
  const lijst = S.pveFilter === 'open' ? w.filter((c) => c.plekken.length) : w;
  const plekKlasse = (p) => (p.ingevuld ? (p.label === 'aangepast door ambtenaar' ? 'pf-m-aan' : 'pf-m-in') : p.wie === 'ambtenaar' && p.herkomst ? 'pf-m-vs' : 'pf-m-open');
  const lid = (l) => l.delen.map((d) => (d.plek ? `<mark class="${plekKlasse(d.plek)}" title="${E(d.plek.ingevuld ? `${d.plek.label ?? ''} ${d.plek.herkomst ?? ''}`.trim() : `in te vullen door ${d.plek.wie}`)}">${E(d.t)}</mark>` : E(d.t))).join('');
  const clausule = (c) => {
    const open = c.plekken.filter((p) => !p.ingevuld);
    const signalen = P.pveSignalen(c.plekken, S.meetbaar.voorstellen);
    const body = `<p class="stil">${E(c.soortRegel)} · moment: ${E(c.moment)} · ${c.sov.length ? `${E(c.sov.join(', '))} (${E(c.vorm ?? 'vorm onbekend')})` : 'geen SOV-doel'}</p>
<ol class="pf-leden">${c.leden.map((l) => `<li>${lid(l)}</li>`).join('')}</ol>
${feiten([
    ['Bewijs', E(c.bewijs)],
    ...(open.length ? [['Nog in te vullen', open.map((p) => `${E(p.label || p.soort)}: ${E(p.wie)}`).join('; ')]] : []),
    ...(c.bronnen.length ? [['Bron van de waarde', c.bronnen.map((b) => `${E(P.bronNaam(b))}<span class="pf-rk">"${E(b.citaat)}"</span>`).join('')]] : []),
    ...(c.bronClausule ? [['Bron van de clausule', `${E(c.bronClausule)} <span class="stil">(Octavian; niet de bron van de waarde)</span>`]] : []),
    ...(signalen.length ? [['Zekerheid en Metis (alleen voor de ambtenaar; niet in Markdown en CSV voor inschrijvers)', signalen.map((x) => `<span class="pf-rk">${E(x.naam)}: ${E(x.tekst)}</span>`).join('')]] : []),
  ])}
${c.metisVlaggen?.length ? `${sub('Metis-vlaggen bij de clausule (alleen voor de ambtenaar; niet in Markdown en CSV voor inschrijvers)')}${vlagWaarschuwingen(c.metisVlaggen)}` : ''}`;
    return rij(`pve:${c.id}`, {
      t: E(c.titel),
      voor: `<span class="pf-nr">${E(c.nr)}</span>`,
      na: c.metisVlaggen?.length ? `<span class="pf-chips">${vlagChip()}</span>` : '',
      m: open.length ? meervoud(open.length, 'open plek', 'open plekken') : '',
    }, body);
  };
  const export_ = `<span class="pf-knoppen" role="group" aria-label="Exporteren"><button type="button" class="btn pf-36" data-act="dl" data-f="csv">CSV</button><button type="button" class="btn pf-36" data-act="dl" data-f="md">Markdown</button><button type="button" class="btn pf-36" data-act="dl" data-f="json">JSON</button></span>`;
  return `${kop('Programma van eisen', `${m.aantalClausules} clausules; ${m.openPlekken.ingevuld} van ${m.openPlekken.totaal} open plekken ingevuld.`, export_)}
<p class="pf-stilregel">${E(pve.disclaimer)}</p>
<div class="pf-balk"><span class="seg-c" role="group" aria-label="Filter"><button type="button" data-act="pvef" data-v="alle" aria-pressed="${S.pveFilter === 'alle'}">Alle clausules</button><button type="button" data-act="pvef" data-v="open" aria-pressed="${S.pveFilter === 'open'}">Met open plekken</button></span>${allesKnop('pve:', lijst.map((c) => `pve:${c.id}`))}</div>
<p class="pf-legenda"><span><mark class="pf-m-in">waarde</mark> ingevuld</span><span><mark class="pf-m-aan">waarde</mark> aangepast door ambtenaar</span><span><mark class="pf-m-vs">[voorstel]</mark> nog te beoordelen</span><span><mark class="pf-m-open">[open]</mark> nog in te vullen</span></p>
${uitleg('u:pve', 'Over dit PvE', `<p>${E(pve.disclaimer)}</p><p>Gemaakt in uw browser met <code>maakMeetbaarPve</code> uit de kern, op de opname plus uw beoordelingen. Open plekken: ${m.openPlekken.ingevuld} van ${m.openPlekken.totaal} ingevuld, ${m.openPlekken.open} nog open. Voorstellen: ${m.voorstellen.akkoord} akkoord, ${m.voorstellen.andereWaarde} aangepast, ${m.voorstellen.afgewezen} afgewezen, ${m.voorstellen.open} nog niet beoordeeld. De Markdown- en CSV-export zijn voor inschrijvers en bevatten geen Metis-signalen; de JSON is volledig en bevat ze wel.</p>`)}
<div class="rijen pf-ruimte">${lijst.map(clausule).join('')}</div>`;
}

function download(fmt) {
  const { inhoud, mime, bestandsnaam } = kern.meetbaarPve(S.meetbaar, fmt);
  const url = URL.createObjectURL(new Blob([inhoud], { type: mime }));
  const a = document.createElement('a');
  a.href = url;
  a.download = bestandsnaam;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// ---------------------------------------------------------------------------------------------
// Redeneerboom

const boomDet = (key, summary, body) => `<details class="pf-bd" data-d="${E(key)}"${S.open.has(key) ? ' open' : ''}><summary>${summary}</summary>${body}</details>`;

function ketenHtml(keten) {
  return `<ol class="pf-keten">${keten.map((s) => `<li><span class="pf-st">${E(s.stap)}</span><span class="pf-wie">${wie(s.wie)}</span><span class="pf-tx">${E(s.tekst)}${s.detail ? `<span class="pf-rk">${E(s.detail)}</span>` : ''}</span></li>`).join('')}</ol>`;
}

function boomHtml() {
  const b = P.boomModel(S.opname, S.meetbaar);
  const s = b.selectie;
  const afv = boomDet('b:afv', `<span class="pf-bt">${s.afgevallen} afgevallen</span><span class="stil">${wie('regel')} · elk met regel en reden</span>`, `<ul class="pf-boom">${s.afvallers.map((a) => `<li>${boomDet(`b:afv:${a.regel}`, `<span class="pf-bt">${E(a.regel)}</span> <span class="stil">${a.aantal}</span>`, `<ul class="pf-boom">${a.redenen.flatMap((r) => r.items.map((x) => `<li class="pf-blad">${E(x.titel)} <span class="stil">${E(x.id)}</span><span class="pf-rk">${E(r.reden)}</span>${P.afvallerStap(x) ? ketenHtml([P.afvallerStap(x)]) : ''}</li>`)).join('')}</ul>`)}</li>`).join('')}</ul>`);
  const clausule = (c) => {
    const kop2 = `<span class="pf-bt">${E(c.nr)} ${E(c.titel)}</span><span class="stil">${c.plekken.length ? meervoud(c.plekken.length, 'open plek', 'open plekken') : 'geen open plek'}</span>${c.vaag.length ? chip(meervoud(c.vaag.length, 'vage term', 'vage termen'), 'warn') : ''}${c.gevlagd ? vlagChip(`Metis: ${meervoud(c.gevlagd, 'vlag', 'vlaggen')}`) : ''}`;
    const vaag = c.vaag.map((v) => `<li class="pf-blad">${wie('code')}: vage term "${E(v.term)}" in lid ${v.lid + 1}: alleen gemarkeerd, niet ingevuld<span class="pf-rk">${E(v.context)}</span></li>`).join('');
    const plekken = c.plekken.map((p) => `<li>${boomDet(`b:p:${c.id}#${p.nr}`, `<span class="pf-bt">#${E(p.nr)} ${E(p.label || '(geen label)')}</span><span class="stil">${E(P.SOORT_LABEL[p.soort] ?? p.soort)} · ${E(UITKOMST[p.uitkomst.soort] ?? p.uitkomst.soort)}</span>`, ketenHtml(p.keten))}</li>`).join('');
    const leeg = c.plekken.length ? '' : `<li class="pf-blad">${wie('code')}: geen open plek: de tekst gaat ongewijzigd naar het PvE (alleen variabelen zoals {{opdrachtgever}} worden ingevuld)</li>`;
    return `<li>${boomDet(`b:c:${c.id}`, kop2, `<p class="stil pf-bmeta">${E(c.soortRegel)}${c.sov.length ? ` · ${E(c.sov.join(', '))}` : ''} · ${E(c.id)}</p><ul class="pf-boom">${leeg}${vaag}${plekken}${c.metisStap ? `<li class="pf-blad">${ketenHtml([c.metisStap])}</li>` : ''}</ul>`)}</li>`;
  };
  const sleutels = ['b:afv', 'b:gek', ...s.afvallers.map((a) => `b:afv:${a.regel}`), ...b.clausules.map((c) => `b:c:${c.id}`)];
  return `${kop('Redeneerboom', 'Van bibliotheek tot oordeel, voor elke open plek.')}
<div class="pf-balk">${uitleg('u:boom', 'Hoe u de boom leest', `<p>De keten per open plek: clausule → open plek → soort (regel) → grootheid (regel) → passages (BM25, met bron) → voorstel (GreenPT) → controles (code) → zekerheid (regel) → kans dat de waarde past (Metis, alleen een signaal) → oordeel (ambtenaar, live uit uw beoordelingen). Elke clausule en elke open plek staat erin, ook als hij open blijft.${S.meetbaar.metisClausules ? ' Per gekozen clausule staat er daarnaast een Metis-stap met vier kansen en de vlaggen.' : ''}</p><p>Bij elke stap staat wie hem deed: ${Object.keys(P.WIE).map(wie).join(', ')}.</p>`)}${allesKnop('b:', sleutels)}</div>
<ul class="pf-boom pf-wortel"><li><div class="pf-bkop"><span class="pf-bt">Bibliotheek: ${s.bibliotheek} clausules</span><span class="stil">${wie('regel')} · selectie: ${E(s.bron ?? 'selecteer.py')}</span></div>
<ul class="pf-boom"><li>${afv}</li><li>${boomDet('b:gek', `<span class="pf-bt">${s.gekozen} gekozen</span><span class="stil">${b.aantalPlekken} open plekken</span>`, `<ul class="pf-boom">${b.clausules.map(clausule).join('')}</ul>`)}</li></ul></li></ul>`;
}

// ---------------------------------------------------------------------------------------------
// Eisentrechter

function trechterHtml() {
  const t = P.trechter(S.opname, S.meetbaar);
  const max = Math.max(...t.map((s) => s.n), 1);
  const stap = (s, i) => {
    const titel = `${E(s.eenheid)} ${E(s.label)}<span class="pf-bar${s.live ? ' live' : ''}" aria-hidden="true"><i style="width:${(100 * s.n) / max}%${s.n ? ';min-width:3px' : ''}"></i></span>`;
    const voor = `<span class="pf-trn">${getal(s.n)}</span>`;
    const m = `${wie(s.wie)}${s.live ? ' · live' : ''}`;
    return s.detail ? rij(`tr:${i}`, { t: titel, voor, m }, `<p>${E(s.detail)}</p>`) : lijn({ t: titel, voor, m });
  };
  return `${kop('Eisentrechter', 'Van bibliotheek tot goedgekeurd voorstel, uit de opname en uw beoordelingen.')}
${uitleg('tr:uitleg', 'Hoe u de trechter leest', '<p>Elk aantal is berekend uit de opname; de laatste stap uit uw beoordelingen in deze browser. De eenheid verandert onderweg (clausules, open plekken, voorstellen), dus de balken zijn geen percentages van één geheel.</p>')}
<div class="rijen pf-ruimte pf-tr">${t.map(stap).join('')}</div>`;
}

// ---------------------------------------------------------------------------------------------
// Eerlijkheid en wat ontbreekt nog

function eerlijkHtml() {
  const o = P.ontbreekt(S.opname, S.meetbaar);
  const da = S.meetbaar.voorstellen.find((v) => v.grootheid === 'overgangsperiode-sanctie' && isDataAct25(v.bron) && v.waarde);
  const voorbeeld = da ? `<p>Voorbeeld uit deze opname: "${E(da.waarde)}" uit de Data Act (${E(da.bron.plaats)}) krijgt ${E(da.zekerheid)}%, omdat de bron een wettekst is.${da.metis ? ` Metis geeft een kans van ${E(P.kansTekst(da.metis.kans))} dat de waarde hier past${da.metis.kansen.length === 1 ? ' (één kandidaat, dus niet te vergelijken met kansen uit een lijst met alternatieven)' : ''}.` : ''} Die bepaling gaat over overstappen wanneer dat technisch niet haalbaar is, niet over sancties. De waarde komt toch in de clausule over sancties of blokkades (${E(da.gebruiktIn.map((g) => g.clausuleId).join(', '))}). Dit is precies wat de ambtenaar moet beoordelen.</p><blockquote class="pf-citaat">${mark(P.markeer(da.citaat, da.waarde))}</blockquote><p>${bronChip(da.bron)}</p>` : '';
  const lijst = (items, f) => (items.length ? `<ul class="pf-lijst">${items.map(f).join('')}</ul>` : '<p class="stil">Geen.</p>');
  const me = o.metis;
  const mc = o.metisClausules;
  const gedekt = o.dekking.filter((x) => x.status === 'gedekt').length;
  const rijen = [
    rij('ee:zekerheid', { t: 'Zekerheid zegt iets over de bron', m: 'niet of de waarde past' }, `<p>De zekerheid zegt hoe sterk de soort bron is, niet of de waarde past. Zekerheid volgens regel: wettekst 95%, norm of handreiking 85%, document van de inkoper 80%, precedent 70% of 55%, waarde niet letterlijk in het citaat hoogstens 30%, geen bron 0%. Geen gekalibreerde kans.</p>${voorbeeld}`),
    me ? rij('ee:metis', { t: 'Metis-kansen: wat ze wel en niet zeggen', m: `${me.voorbeelden.length} gevlagd`, id: 'pf-metis-eerlijk' }, `<p>Zekerheid volgens regel gaat over hoe sterk de bron is; de kans volgens Metis over of de waarde bij de open plek past.</p>
${lijst(me.punten, (x) => `<li>${E(x)}</li>`)}
${sub(`Gevlagd in deze opname (${me.voorbeelden.length})`)}${lijst(me.voorbeelden, (x) => `<li><span class="pf-ink">${E(x.naam)}</span>: "${E(x.waarde)}", zekerheid ${E(x.zekerheid)}% volgens regel, kans volgens Metis ${E(x.kans?.tekst)}${x.uitleg.map((u) => `<span class="pf-rk">${E(u)}</span>`).join('')}${x.eneKandidaat ? '<span class="pf-rk">Eén kandidaat: deze kans is niet te vergelijken met een kans uit een lijst met alternatieven.</span>' : ''}</li>`)}`) : '',
    mc ? rij('ee:metiscl', { t: 'Metis per clausule: wat het wel en niet zegt', id: 'pf-metis-clausules-eerlijk' }, lijst(mc, (x) => `<li>${E(x)}</li>`)) : '',
    rij('ee:geenwaarde', { t: 'Grootheden zonder waarde', m: String(o.geenWaarde.length) }, lijst(o.geenWaarde, (x) => `<li><span class="pf-ink">${E(x.naam)}</span>: de ambtenaar vult in<span class="pf-rk">Reden van het model: ${E(x.reden)}</span></li>`)),
    rij('ee:eenheid', { t: 'Plekken waar de eenheid niet past', m: String(o.eenheidPastNiet.length) }, lijst(o.eenheidPastNiet, (x) => `<li>${E(x.titel)} (${E(x.label)})<span class="pf-rk">${E(x.reden)}</span></li>`)),
    rij('ee:vaag', { t: 'Vage termen: alleen gemeld, niet ingevuld', m: String(o.vaag.length) }, lijst(o.vaag, (x) => `<li>"${E(x.term)}" in ${E(x.clausuleId)}, lid ${x.lid + 1}<span class="pf-rk">${E(x.context)}</span></li>`)),
    rij('ee:wet', { t: 'Dekking van WET: alleen een vaste lijst', m: `${gedekt} van ${o.dekking.length} gedekt` }, `${lijst(o.dekking, (x) => `<li>${x.status === 'gedekt' ? E(x.status) : chip(x.status, 'bad')} · ${E(x.titel)} <span class="stil">(${E([x.bron?.titel ?? x.bron?.bronId, x.bron?.plaats].filter(Boolean).join(', '))})</span>${x.toelichting ? `<span class="pf-rk">${E(x.toelichting)}</span>` : ''}</li>`)}<p>Dekking van WET: alleen een vaste lijst uit wet.js. Alleen de wettelijke ondergrenzen die wet.js kent, worden gecontroleerd. Een plicht die daar niet in staat, ziet het systeem niet.</p>`),
    rij('ee:beleid', { t: 'Beleidskeuzes zonder voorbeeld', m: String(o.beleidskeuzes.length) }, lijst(o.beleidskeuzes, (x) => `<li>${E(x.titel)}: ${E(x.label)}<span class="pf-rk">${E(x.toelichting)} Het systeem zoekt (nog) geen voorbeeld met citaat.</span></li>`)),
    rij('ee:bewijs', { t: 'Bewijsregels zijn grof', m: meervoud(o.bewijsregels.length, 'regel', 'regels') }, `<p>Bewijs en bewijsmoment komen uit een kleine regeltabel per onderwerp, niet per clausule. Zo vaak komt elke regel voor in de ${S.meetbaar.clausules.length} clausules:</p>${lijst(o.bewijsregels, (x) => `<li>${E(x.regel)}: ${x.aantal}</li>`)}`),
    rij('ee:niveau', { t: 'Niveau is een aanname', m: E(o.profielHerkomst.join(', ')) }, `<p>Het profiel is een aanname per casus (herkomst: ${E(o.profielHerkomst.join(', '))}). Octavians formule v3 per SOV-doel staat nog niet op main.</p>`),
  ];
  return `${kop('Eerlijkheid en wat ontbreekt', 'Wat de cijfers wel en niet zeggen.')}
<div class="rijen">${rijen.join('')}</div>`;
}

// ---------------------------------------------------------------------------------------------
// Wat verschilt en waarom (alleen als er twee opnames zijn)

const jaNee = (x) => (x === true ? 'ja' : x === false ? 'nee' : null);
const VERSCHIL = { gelijk: 'zelfde waarde', anders: 'andere waarde', 'zonder-waarde': 'waarde ontbreekt' };

/** De twee vergeleken casussen, altijd in de volgorde van het register. */
const paar = () => geladen().slice(0, 2);

function profielVergelijkHtml(v, ca, cb) {
  const rijen = [
    ['Niveau (aanname of keuze per casus)', (p) => (p.niveau == null ? null : `SEAL-${p.niveau}`)],
    ['Tendersoort', (p) => p.tendersoort],
    ['Scope (korte omschrijving)', (p, c) => c.scope],
    ['Organisatie', (p) => p.organisatie],
    ['Opdracht', (p) => p.omschrijving],
    ['Leveringsmodel', (p) => p.leveringsmodel],
    ['Bestuurslaag', (p) => p.bestuurslaag],
    ['Kritikaliteit', (p) => p.kritikaliteit],
    ['Persoonsgegevens', (p) => jaNee(p.persoonsgegevens)],
    ['Gekozen clausules', (p) => `${p.gekozen} van ${p.bibliotheek}`],
    ['Open plekken', (p) => p.openPlekken],
  ];
  const tr = rijen.map(([naam, f]) => {
    const [x, y] = [f(v.a, ca) ?? 'niet in de opname', f(v.b, cb) ?? 'niet in de opname'];
    return `<tr${x === y ? '' : ' class="pf-anders"'}><th scope="row">${E(naam)}${x === y ? '' : '<span class="pf-sr"> (verschilt)</span>'}</th><td>${E(x)}</td><td>${E(y)}</td></tr>`;
  }).join('');
  return `<div class="pf-tw"><table class="pf-tabel"><thead><tr><th scope="col">Kenmerk</th><th scope="col">${E(ca.titel)}</th><th scope="col">${E(cb.titel)}</th></tr></thead><tbody>${tr}</tbody></table></div>
<p class="stil pf-onder">Regels met een stip verschillen. De korte scope-omschrijving staat in het register van deze pagina; de rest komt uit de opnames.</p>`;
}

function alleenHtml(kant, hier, daar, key) {
  const groepen = kant.groepen.map((g) => rij(`${key}:${g.regel}`, { t: `${E(g.regel ?? 'Geen regel bekend')} · ${E(g.uitleg)}`, m: String(g.clausules.length) }, `<ul class="pf-lijst">${g.clausules.map((c) => `<li><span class="pf-ink">${E(c.titel)}</span> <span class="stil">${E(c.id)}</span><span class="pf-rk">${E(daar.titel)}: ${c.regel ? `${E(c.regel)}. ` : ''}${E(c.reden)}</span></li>`).join('')}</ul>`)).join('');
  return `${sub(`Wel in ${E(hier.titel)}, niet in ${E(daar.titel)} (${kant.aantal})`)}<div class="rijen">${groepen || lijn({ t: '<span class="stil">Geen.</span>' })}</div>`;
}

function kandidaatCel(k, c) {
  if (!k) return '<span class="stil">komt in deze casus niet voor</span>';
  if (!k.waarde) return `<span class="stil">geen waarde: ${E(P.STATUS_VOORSTEL[k.status] ?? k.status)}</span>`;
  return `<a href="${maakHash(c.id, 'kaarten')}" data-casus="${E(c.id)}" data-kaart="${E(k.voorstelId)}">${E(k.waarde)}</a><span class="pf-rk">${E(k.bron ?? 'onbekende bron')}</span><span class="pf-rk">${E(k.bronSoort ?? 'soort onbekend')} · zekerheid ${E(k.zekerheid ?? 0)}% volgens regel</span>`;
}

function verschilHtml() {
  const [ca, cb] = paar();
  const v = P.vergelijk(ca.opname, cb.opname);
  const tel = (s) => v.grootheden.filter((g) => g.verschil === s).length;
  const rechts = (g) => {
    if (g.verschil === 'anders') return { na: `<span class="pf-chips">${chip(VERSCHIL.anders, 'warn')}</span>`, m: `${E(g.a?.waarde)} / ${E(g.b?.waarde)}` };
    if (VERSCHIL[g.verschil]) return { m: VERSCHIL[g.verschil] };
    return { m: `alleen ${E((g.verschil === 'alleen-a' ? ca : cb).titel)}` };
  };
  const waarom = (g) => (g.waarom?.length ? g.waarom.map((w) => `<span class="pf-rk">${w.regel ? `${E(w.regel)}: ` : ''}${E(w.titel)}. ${E(w.reden)}</span>`).join('') : '');
  const grootheid = (g) => rij(`vg:${g.naam}`, { t: E(g.naam), ...rechts(g) }, `<div class="pf-twee"><div>${sub(E(ca.titel))}${kandidaatCel(g.a, ca)}</div><div>${sub(E(cb.titel))}${kandidaatCel(g.b, cb)}</div></div>${waarom(g)}`);
  const sleutels = v.grootheden.map((g) => `vg:${g.naam}`);
  return `${kop('Wat verschilt en waarom', `${E(ca.titel)} naast ${E(cb.titel)}, uit de twee opnames.`)}
${v.a.bibliotheek === v.b.bibliotheek ? '' : `<p class="pf-let">Let op: de twee opnames gebruiken een verschillende bibliotheek (${v.a.bibliotheek} en ${v.b.bibliotheek} clausules).</p>`}
<p class="pf-sectie">Meetwaarden</p>
<div class="pf-balk"><p class="stil" title="${tel('zonder-waarde')} waar minstens één casus nog geen waarde heeft">${[[tel('anders'), 'andere waarde'], [tel('gelijk'), 'gelijk'], [tel('zonder-waarde'), 'waarde ontbreekt'], [tel('alleen-a'), `alleen ${E(ca.titel)}`], [tel('alleen-b'), `alleen ${E(cb.titel)}`]].filter(([n]) => n).map(([n, t]) => `${n} ${t}`).join(' · ')}</p>${allesKnop('vg:', sleutels)}</div>
<div class="rijen">${v.grootheden.map(grootheid).join('')}</div>
<p class="pf-sectie" id="pf-vgl-clausules">Clausules</p>
<p class="stil">${v.gedeeld} clausules zijn in beide casussen gekozen. Hieronder de rest, gegroepeerd op de regel waarop de clausule in de andere casus afviel, met de reden.</p>
${alleenHtml(v.alleenA, ca, cb, 'v:a')}${alleenHtml(v.alleenB, cb, ca, 'v:b')}
<p class="pf-sectie">Kenmerken</p>
${profielVergelijkHtml(v, ca, cb)}`;
}

// ---------------------------------------------------------------------------------------------
// Tekenen

const PANEEL = { overzicht: overzichtHtml, verschil: verschilHtml, plekken: plekkenHtml, kaarten: kaartenHtml, clausules: clausulesHtml, pve: pveHtml, boom: boomHtml, trechter: trechterHtml, eerlijk: eerlijkHtml };

/** Alleen de statusbalk opnieuw tekenen. De rest van de pagina blijft staan, dus een half ingevuld formulier ook.
 *  Staat de focus in de balk (het naamveld, een knop), dan blijft die daar, met de getypte tekst. */
function tekenStatus() {
  const status = S.root.querySelector('#pf-status');
  const a = document.activeElement;
  const had = a && a.id && status.contains(a) ? { id: a.id, waarde: a.value, van: a.selectionStart, tot: a.selectionEnd } : null;
  status.innerHTML = S.opname ? statusHtml() : '';
  status.hidden = !S.opname;
  const el = had ? status.querySelector(`#${CSS.escape(had.id)}`) : null;
  if (!el) return;
  if (typeof had.waarde === 'string' && 'value' in el) el.value = had.waarde;
  el.focus({ preventScroll: true });
  if (had.van != null && el.setSelectionRange) el.setSelectionRange(had.van, had.tot);
}

/** Beschrijft het element met de focus, zodat het na opnieuw tekenen terug te vinden is. */
function focusSleutel(root) {
  const a = document.activeElement;
  if (!a || a === document.body || !root.contains(a)) return null;
  const rij = a.closest('details.rij[id]')?.id ?? null;
  if (a.id) return { sel: `#${CSS.escape(a.id)}`, rij };
  const d = a.dataset;
  if (!d.act) return rij ? { sel: null, rij } : null;
  const sel = `[data-act="${CSS.escape(d.act)}"]` + ['id', 'v', 'i', 'oordeel', 'f', 'doel', 'pre'].filter((k) => d[k] != null).map((k) => `[data-${k}="${CSS.escape(d[k])}"]`).join('');
  return { sel, rij };
}

/** Na opnieuw tekenen is de focus weg (het oude element bestaat niet meer): zet hem terug op dezelfde knop,
 *  of op de kop van dezelfde rij als de knop verdwenen is. Een toetsenbordgebruiker begint dan niet weer bovenaan. */
function herstelFocus(root, f) {
  if (!f || (document.activeElement && document.activeElement !== document.body && root.contains(document.activeElement))) return;
  const rij = f.rij ? root.querySelector(`#${CSS.escape(f.rij)}`) : null;
  const doel = (f.sel && ((rij && rij.querySelector(f.sel)) || root.querySelector(f.sel))) || (rij && rij.querySelector(':scope > summary'));
  doel?.focus({ preventScroll: true });
}

function teken(anker) {
  const root = S.root;
  const oud = anker ? root.querySelector(anker) : null;
  const top = oud ? oud.getBoundingClientRect().top : null;
  const focus = focusSleutel(root);
  root.querySelector('#pf-casus').innerHTML = casusHtml();
  tekenStatus();
  root.querySelector('#pf-tabs').innerHTML = S.opname ? tabsHtml() : '';
  const paneel = root.querySelector('#pf-paneel');
  paneel.innerHTML = S.opname ? PANEEL[S.tab]() : '';
  paneel.hidden = !S.opname;
  if (S.opname) {
    // Een tabblad uit het menu "Meer" is geen tab in de tablijst: dan is het paneel een gebied met een eigen naam.
    const hoofd = HOOFDTABS.includes(S.tab);
    paneel.setAttribute('role', hoofd ? 'tabpanel' : 'region');
    if (hoofd) {
      paneel.removeAttribute('aria-label');
      paneel.setAttribute('aria-labelledby', `pf-t-${S.tab}`);
    } else {
      paneel.removeAttribute('aria-labelledby');
      paneel.setAttribute('aria-label', TABS.find(([k]) => k === S.tab)?.[1] ?? 'Onderdeel');
    }
  }
  herstelFocus(root, focus);
  if (top != null) {
    const nieuw = root.querySelector(anker);
    if (nieuw) {
      const d = nieuw.getBoundingClientRect().top - top;
      if (Math.abs(d) > 0.5) window.scrollBy(0, d);
    }
  }
}

/** Een tab die deze casus niet heeft, wordt het overzicht. */
const geldigeTab = (tab) => (S.opname && !tabsZichtbaar().some(([k]) => k === tab) ? 'overzicht' : tab);

/** Toon een casus en tabblad. */
function kies(tab, casus = S.casus, anker) {
  if (casus !== S.casus) wisselCasus(casus);
  S.tab = geldigeTab(tab);
  S.form = null;
  teken(anker);
}

const gevraagd = () => leesHash(location.hash, S.casussen.map((c) => c.id), TABS.map(([k]) => k));

/** Zet casus en tab in de hash, zodat de link ze bewaart. */
const schrijfHash = () => history.replaceState(null, '', maakHash(S.casus, S.tab));

// Het menu "Meer": opent onder de pil, sluit met Escape, een klik ernaast of een keuze.
const menu = () => S.root.querySelector('#pf-meermenu');
function zetMenu(open, focus = true) {
  const m = menu();
  const knop = S.root.querySelector('.pf-meerknop');
  if (!m || !knop) return;
  m.hidden = !open;
  knop.setAttribute('aria-expanded', String(open));
  if (open && focus) (m.querySelector('[aria-current="true"]') ?? m.querySelector('[role=menuitem]'))?.focus();
}

function koppel() {
  const root = S.root;
  root.addEventListener('toggle', (e) => {
    const d = e.target.closest?.('details[data-d]');
    if (!d) return;
    if (d.open) S.open.add(d.dataset.d);
    else S.open.delete(d.dataset.d);
  }, true);
  root.addEventListener('input', (e) => {
    if (e.target.id === 'pf-door') {
      S.door = e.target.value;
      bewaarStaat();
    }
  });
  document.addEventListener('click', (e) => {
    if (!e.target.closest?.('.pf-meer') && menu() && !menu().hidden) zetMenu(false);
  });
  root.addEventListener('keydown', (e) => {
    // Pijltjestoetsen in de tabbladen (rovende tabindex) en in het menu "Meer".
    const tab = e.target.closest?.('[role=tab]');
    if (tab && ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) {
      const tabs = [...root.querySelectorAll('.pf-tabs [role=tab]')];
      const i = tabs.indexOf(tab);
      const j = e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : (i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
      e.preventDefault();
      kies(tabs[j].dataset.tab);
      schrijfHash();
      root.querySelector(`#pf-t-${S.tab}`)?.focus();
      return;
    }
    const item = e.target.closest?.('[role=menuitem]');
    if (item && ['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) {
      const items = [...menu().querySelectorAll('[role=menuitem]')];
      const i = items.indexOf(item);
      const j = e.key === 'Home' ? 0 : e.key === 'End' ? items.length - 1 : (i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
      e.preventDefault();
      items[j].focus();
      return;
    }
    if (e.key === 'Escape' && menu() && !menu().hidden) {
      zetMenu(false);
      root.querySelector('.pf-meerknop')?.focus();
      return;
    }
    if (e.key === 'Tab' && item) zetMenu(false, false);
    if (e.target.classList?.contains('pf-meerknop') && e.key === 'ArrowDown') {
      e.preventDefault();
      zetMenu(true);
    }
  });
  root.addEventListener('click', (e) => {
    const t = e.target.closest('[data-tab],[data-act],[data-kaart],[data-casus]');
    if (!t) return;
    if (t.dataset.tab) {
      const uitMenu = t.getAttribute('role') === 'menuitem';
      kies(t.dataset.tab);
      schrijfHash();
      // Houd de focus op de gekozen tab (of op de pil "Meer", die nu de naam van het tabblad toont).
      (uitMenu ? root.querySelector('.pf-meerknop') : root.querySelector(`#pf-t-${S.tab}`))?.focus({ preventScroll: true });
      return;
    }
    if (t.dataset.kaart) {
      e.preventDefault();
      if (t.dataset.casus && t.dataset.casus !== S.casus) wisselCasus(t.dataset.casus);
      S.open.add(`k:${t.dataset.kaart}`);
      kies('kaarten');
      schrijfHash();
      root.querySelector(`#${ankerId(t.dataset.kaart)}`)?.scrollIntoView({ block: 'start' });
      return;
    }
    if (t.dataset.casus) {
      kies(S.tab, t.dataset.casus, '#pf-keuze');
      schrijfHash();
      root.querySelector(`.pf-casusknop[data-casus="${S.casus}"]`)?.focus({ preventScroll: true });
      return;
    }
    const id = t.dataset.id;
    const kaart = id ? `#${ankerId(id)}` : null;
    switch (t.dataset.act) {
      case 'meer':
        zetMenu(menu()?.hidden ?? false);
        break;
      case 'inst':
        S.instellingen = !S.instellingen;
        tekenStatus();
        if (S.instellingen) root.querySelector('#pf-door')?.focus({ preventScroll: true });
        else root.querySelector('[data-act="inst"]')?.focus({ preventScroll: true });
        break;
      case 'akkoord':
        voerUit({ type: 'oordeel', voorstelId: id, oordeel: 'akkoord', door: door(), op: nu() }, `o:${id}`);
        teken(kaart);
        break;
      case 'vorm':
        S.form = { id, oordeel: t.dataset.oordeel };
        delete S.fout[`o:${id}`];
        teken(kaart);
        S.root.querySelector(`${kaart} form input`)?.focus({ preventScroll: true });
        break;
      case 'alt':
        try {
          voerUit(P.actieAlternatief(S.meetbaar, id, Number(t.dataset.i), door(), nu()), `o:${id}`);
        } catch (err) {
          S.fout[`o:${id}`] = err.message;
        }
        teken(kaart);
        break;
      case 'terug':
        S.acties = S.acties.filter((a) => !(a.type === 'oordeel' && a.voorstelId === id));
        bewaarStaat();
        speelAf();
        teken(kaart);
        break;
      case 'sluit':
        S.form = null;
        teken(t.closest('.pf-kaart') ? `#${t.closest('.pf-kaart').id}` : '#pf-profiel');
        break;
      case 'profiel':
        S.form = { doel: t.dataset.doel };
        teken('#pf-profiel');
        S.root.querySelector('#pf-profiel form input')?.focus({ preventScroll: true });
        break;
      case 'wis':
        if (!S.wisBevestig) {
          S.wisBevestig = true;
          tekenStatus();
          root.querySelector('[data-act="wis"]')?.focus({ preventScroll: true });
          setTimeout(() => {
            if (S.wisBevestig) {
              S.wisBevestig = false;
              tekenStatus();
            }
          }, 4000);
          break;
        }
        S.wisBevestig = false;
        S.acties = [];
        try {
          window.localStorage.removeItem(P.staatSleutel(S.opname));
        } catch {
          /* geen opslag: niets te wissen */
        }
        speelAf();
        teken('#pf-status');
        break;
      case 'alles': {
        // Met data-aan: vast aan of uit. Zonder: de knop doet wat erop staat (uitklappen, daarna inklappen).
        const ds = [...S.root.querySelectorAll(`#pf-paneel details[data-d^="${t.dataset.pre}"]`)];
        const aan = t.dataset.aan ? t.dataset.aan === '1' : t.textContent.trim() !== 'Alles inklappen';
        ds.forEach((d) => {
          d.open = aan;
          if (aan) S.open.add(d.dataset.d);
          else S.open.delete(d.dataset.d);
        });
        if (!t.dataset.aan) t.textContent = aan ? 'Alles inklappen' : 'Alles uitklappen';
        break;
      }
      case 'dl':
        download(t.dataset.f);
        break;
      case 'volgorde':
        S.kaartVolgorde = t.dataset.v;
        teken('#pf-volgorde');
        break;
      case 'clf':
        S.clausuleFilter = t.dataset.v;
        teken('#pf-clausulefilter');
        break;
      case 'afvf':
        S.afvFilter = t.dataset.v;
        teken('#pf-selectie');
        break;
      case 'pvef':
        S.pveFilter = t.dataset.v;
        teken();
        break;
      default:
    }
  });
  root.addEventListener('submit', (e) => {
    const f = e.target.closest('form[data-form]');
    if (!f) return;
    e.preventDefault();
    const fd = new FormData(f);
    if (f.dataset.form === 'oordeel') {
      const id = f.dataset.id;
      voerUit({ type: 'oordeel', voorstelId: id, oordeel: f.dataset.oordeel, waarde: fd.get('waarde') ?? undefined, reden: String(fd.get('reden') ?? ''), door: door(), op: nu() }, `o:${id}`);
      teken(`#${ankerId(id)}`);
    } else if (f.dataset.form === 'profiel') {
      const doel = f.dataset.doel;
      if (voerUit({ type: 'profiel', doel, niveau: Number(fd.get('niveau')), reden: String(fd.get('reden') ?? ''), door: door(), op: nu() }, `p:${doel}`)) S.form = null;
      else S.form = { doel };
      teken('#pf-profiel');
    }
  });
  window.addEventListener('hashchange', () => {
    const h = gevraagd();
    if (!h) return;
    const { casus, tab } = kiesCasus(h, S);
    if (casus !== S.casus || tab !== S.tab) kies(tab, casus);
    schrijfHash();
  });
}

/**
 * Start de weergave in `root`. `zetSwimlane(cijfers)` krijgt de aantallen van de hoofdcasus voor het diagram,
 * welke casus de pagina ook toont. Een ontbrekende of onleesbare opname laat de andere casussen gewoon werken.
 * @returns {Promise<object|null>} de cijfers
 */
export async function start({ root, zetSwimlane } = {}) {
  S.root = root;
  P.controleerKern(kern);
  S.casussen = await laadOpnames(CASUSSEN, (url) => fetch(url), P.controleerOpname);
  const h = gevraagd();
  const { casus, tab } = kiesCasus(h);
  wisselCasus(casus);
  S.tab = geldigeTab(tab);
  root.innerHTML = `<div class="kolom pf">
<header class="kop pf-kop" id="pf-casus"></header>
<section class="pf-vg" id="pf-status" aria-label="Voortgang"></section>
<div id="pf-tabs"></div>
<div id="pf-paneel" role="tabpanel"></div>
</div>`;
  koppel();
  teken();
  if (h) schrijfHash();
  const hoofd = S.casussen.find((c) => c.id === HOOFDCASUS);
  if (hoofd?.status !== 'ok') return null;
  const cijfers = P.swimlaneCijfers(hoofd.opname);
  if (typeof zetSwimlane === 'function') zetSwimlane(cijfers);
  return cijfers;
}
