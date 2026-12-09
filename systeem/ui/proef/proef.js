// Weergave "Proef: casussen": speelt per casus de opname van een echte run van de meetbaar-stroom af.
// Geen AI-aanroepen. Beoordelen, niveau aanpassen en het PvE gebruiken de portable core uit kern/ (= systeem/src/,
// gekopieerd door scripts/bouw-worker.mjs, lokaal geserveerd door scripts/serveer-ui.mjs). Datalogica: proef-data.js;
// register van opnames en casuskeuze: casussen.js.
import * as kern from '../kern/meetbaar.js';
import * as P from './proef-data.js';
import { sealEisenVoor, sealBronTitel } from '../kern/seal-meetbaar.js';
import { heeftScorendeNiveaus } from '../kern/meetbaar-pve.js';
import * as SE from './seal-data.js';
import { laadSealMetis, metisVoorEis } from './seal-metis.js';
import { CASUSSEN, HOOFDCASUS, leesHash, maakHash, kiesCasus, laadOpnames } from './casussen.js';

const TABS = [
  ['overzicht', 'Overzicht en invoer'],
  ['verschil', 'Wat verschilt en waarom'],
  ['seal', 'SEAL-eisen'],
  ['plekken', 'Open plekken'],
  ['kaarten', 'Grootheden'],
  ['clausules', 'Clausules volgens Metis'],
  ['pve', 'PvE-voorbeeld'],
  ['boom', 'Redeneerboom'],
  ['trechter', 'Eisentrechter'],
  ['eerlijk', 'Eerlijkheid en wat ontbreekt'],
];
const WIE_CHIP = { regel: 'ok', taalmodel: 'acc', code: '', metis: 'mt', ambtenaar: 'bd' };
const UITKOMST = {
  code: ['ingevuld door code', 'ok'],
  voorstel: ['voorstel', 'acc'],
  ambtenaar: ['open voor ambtenaar', 'warn'],
  inkoper: ['open voor inkoper', ''],
  inschrijver: ['open voor inschrijver', ''],
};
const OORDEEL_CHIP = { open: '', akkoord: 'ok', 'andere-waarde': 'warn', afgewezen: 'bad' };
const STANDAARD_DOOR = 'ambtenaar (deze browser)';

const E = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const chip = (t, c = '') => `<span class="chip${c ? ` ${c}` : ''}">${E(t)}</span>`;
const wieChip = (w) => chip(P.WIE[w] ?? w, WIE_CHIP[w] ?? '');
const getalKort = (n) => Number(n).toLocaleString('nl-NL', { maximumFractionDigits: 2 });
const getal = (n, d = 0) => (n == null ? 'onbekend' : Number(n).toLocaleString('nl-NL', { maximumFractionDigits: d, minimumFractionDigits: d }));
const mark = (delen) => delen.map((d) => (d.m ? `<mark>${E(d.t)}</mark>` : E(d.t))).join('');
const vlagChip = (t = 'Metis twijfelt') => `<span class="chip pf-vlag">⚠ ${E(t)}</span>`;

const S = {
  casussen: [], // het register met per casus de geladen opname of de reden dat die er niet is
  casus: HOOFDCASUS,
  geheugen: new Map(), // per casus wat bij wisselen bewaard blijft (ook zonder localStorage)
  opname: null,
  meetbaar: null,
  sealMetis: new Map(), // per casus de Metis-opname (of waarom die er niet is); blijft staan bij wisselen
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
  sealFilter: 'alle',
  wisBevestig: false,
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

const PER_CASUS = ['acties', 'overgeslagen', 'open', 'fout', 'pveFilter', 'clausuleFilter', 'afvFilter', 'kaartVolgorde', 'sealFilter'];
const verseStaat = () => ({ acties: [], overgeslagen: [], open: new Set(), fout: {}, pveFilter: 'alle', clausuleFilter: 'alle', afvFilter: 'alle', kaartVolgorde: 'regeltabel', sealFilter: 'alle' });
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
// Bouwstenen

const det = (key, summary, body, cls = 'more') => `<details class="${cls}" data-d="${E(key)}"${S.open.has(key) ? ' open' : ''}><summary>${summary}</summary>${body}</details>`;
const kv = (rijen) => `<dl class="kv">${rijen.map(([k, v]) => `<div><dt>${E(k)}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
const foutRegel = (k) => (S.fout[k] ? `<p class="pf-fout" role="alert">${E(S.fout[k])}</p>` : '');
const zekBalk = (z) => `<span class="pf-zb" aria-hidden="true"><i style="width:${Math.max(0, Math.min(100, Number(z) || 0))}%"></i></span>`;

function statusBalk() {
  const vs = S.meetbaar.voorstellen;
  const tel = (s) => vs.filter((v) => (v.beoordeling?.status ?? 'open') === s).length;
  const beoordeeld = vs.length - tel('open');
  const profiel = S.acties.filter((a) => a.type === 'profiel').length;
  return `<div class="pf-status" id="pf-status">
<p><b>${beoordeeld} van ${vs.length}</b> voorstellen beoordeeld: ${tel('akkoord')} akkoord, ${tel('andere-waarde')} andere waarde, ${tel('afgewezen')} afgewezen${profiel ? ` · ${profiel} niveauwijziging${profiel === 1 ? '' : 'en'}` : ''}.</p>
<label class="pf-door"><span>Naam beoordelaar</span><input type="text" id="pf-door" value="${E(S.door)}" maxlength="60" autocomplete="off"></label>
<button type="button" class="btn" data-act="wis"${S.acties.length ? '' : ' disabled'}>${S.wisBevestig ? 'Klik nogmaals om te wissen' : 'Beoordelingen wissen'}</button>
<p class="pf-klein">${S.opslag ? 'Uw beoordelingen blijven in deze browser bewaard (localStorage), alleen voor u.' : 'Opslaan in deze browser lukt niet (privévenster of geblokkeerde opslag): uw beoordelingen gelden tot u de pagina sluit.'}</p>
${S.overgeslagen.length ? `<p class="pf-fout">${S.overgeslagen.length} eerder bewaarde actie(s) konden niet opnieuw worden toegepast en zijn verwijderd: ${E(S.overgeslagen.map((o) => o.fout).join('; '))}</p>` : ''}
</div>`;
}

const tabsZichtbaar = () => TABS.filter(([k]) => (k !== 'clausules' || S.meetbaar?.metisClausules) && (k !== 'verschil' || geladen().length > 1));

function tabsHtml() {
  const tel = { plekken: P.openPlekken(S.meetbaar).totaal, kaarten: S.meetbaar.voorstellen.length };
  return `<div class="ctabs pf-tabs" role="tablist" aria-label="Onderdelen van de proef">${tabsZichtbaar().map(([k, l]) => `<button type="button" role="tab" id="pf-t-${k}" aria-selected="${k === S.tab}" tabindex="${k === S.tab ? 0 : -1}" data-tab="${k}">${E(l)}${tel[k] ? ` (${tel[k]})` : ''}</button>`).join('')}</div>`;
}

// ---------------------------------------------------------------------------------------------
// Overzicht en invoer

function feitenHtml() {
  const f = P.feiten(S.opname);
  const stat = (k, n, t) => `<div class="pf-stat"><div class="k">${E(k)}</div><div class="n">${n}</div>${t ? `<div class="t">${t}</div>` : ''}</div>`;
  return `<div class="card"><div class="ch">Feiten van de run</div><p class="cs">Uit de opname van ${E(f.gemaakt ? new Date(f.gemaakt).toLocaleString('nl-NL', { dateStyle: 'long', timeStyle: 'short' }) : 'onbekende datum')}. ${f.mock ? '<b>Let op: dit is een mock-run.</b>' : 'Een echte run (mock: nee).'}</p>
<div class="pf-stats">
${stat('Casus', E(f.casus), `${E(f.organisatie ?? '')} ${f.voorbeeld ? chip('voorbeeldcasus, zelfgekozen waarden', 'warn') : ''}`)}
${stat('Model (GreenPT)', E(f.model ?? 'onbekend'), 'stelt alleen voor; beslist niets')}
${stat('Aanroepen', getal(f.aanroepen), `één per grootheid${f.fouten ? `, ${f.fouten} fout` : ', geen fouten'}`)}
${stat('Tokens in / uit', `${getal(f.invoerTokens)} / ${getal(f.uitvoerTokens)}`, 'zoals GreenPT ze meldt')}
${stat('Energie', `${getal(f.energieWh, 2)} Wh`, f.co2Gram != null ? `${getal(f.co2Gram, 3)} g CO₂ (GreenPT)` : '')}
${stat('Duur', `${getal((f.duurMs ?? 0) / 1000, 1)} s`, 'hele run, met 4 aanroepen tegelijk')}
</div>${metisFeitenHtml(f.metisRondes, stat)}</div>`;
}

const RONDE_UITKOMST = { waarden: 'Voorstellen met een kans', clausules: 'Gekozen clausules met kansen', afvallers: 'Afvallers met een kans' };

function metisFeitenHtml(rondes, stat) {
  if (!rondes.length) return '';
  const blok = (x) => `<div class="sh4">Metis ${E(x.label)}</div><div class="pf-stats">
${stat('Aanroepen van Metis', getal(x.aanroepen), x.fouten ? `${x.fouten} fout` : 'geen fouten')}
${stat('Invoertokens', getal(x.invoerTokens), 'zoals GreenPT ze meldt')}
${stat('Energie', `${getal(x.energieWh, 2)} Wh`, x.co2Gram != null ? `${getal(x.co2Gram, 3)} g CO₂ (GreenPT)` : '')}
${stat(RONDE_UITKOMST[x.k], getal(x.gesignaleerd), `${getal(x.k === 'afvallers' ? P.afvallersMetis(S.opname).mogelijkGemist : x.gevlagd)} ${x.k === 'afvallers' ? 'mogelijk gemist' : 'gevlagd'}`)}
</div>`;
  return `<p class="pf-klein pf-kopje"><b>Metis, apart geteld per ronde</b> (niet in de aantallen hierboven en niet bij elkaar opgeteld). Beslismodel van GreenPT dat kansen geeft op ja/nee-vragen. Alleen een signaal.</p>
${rondes.map(blok).join('')}
${S.meetbaar.metisClausules ? '<p class="pf-klein">De clausules zijn beoordeeld met de voorgestelde waarden van de opname; een andere waarde van de ambtenaar laat de ronde niet opnieuw draaien.</p>' : ''}`;
}

function invoerHtml() {
  const c = P.casusVelden(S.opname);
  const opd = c.opdracht ? kv(Object.entries(c.opdracht).map(([k, v]) => [k, E(typeof v === 'boolean' ? (v ? 'ja' : 'nee') : v)])) : '<p class="muted">Niet in het spoor gevonden.</p>';
  return `<div class="card"><div class="ch">Invoer: de casus</div><p class="cs">De velden zoals de opname ze bewaart.${S.opname.meetbaar.casus?.voorbeeld === true ? ' Alles is een zelfgekozen voorbeeld; er is geen echte aanbesteding.' : ''}</p>
${kv(c.velden.map(([k, v]) => [k, E(v)]))}
<div class="sh4">Wat het taalmodel over de casus kreeg</div><p class="pf-klein">Het blok OPDRACHT in elke prompt (uit het spoor).</p>${opd}
<div class="sh4">Aanbestedingsfeiten die code uit de casus invulde</div>
<ul class="pf-lijst">${c.ingevuld.map((x) => `<li><b>${E(x.waarde)}</b> in ${E(x.titel)} (${E(x.label)}) ${chip(x.herkomst ?? 'herkomst onbekend', 'warn')}<span class="rk">${E(x.afleiding ?? '')}</span></li>`).join('')}</ul></div>`;
}

function toetsHtml() {
  const lijst = P.toetsantwoorden(S.meetbaar);
  if (!lijst.length) return '';
  const grootheden = (gs) => gs.map((g) => (g.voorstelId ? `<a href="${maakHash(S.casus, 'kaarten')}" data-kaart="${E(g.voorstelId)}">${E(g.naam)}</a>` : E(g.naam))).join(', ');
  return `<div class="card" id="pf-toets"><div class="ch">Invoer: antwoorden op de classificatietoets (${lijst.length})</div><p class="cs">${lijst.some((x) => x.voorbeeld) ? `${chip('voorbeeldantwoorden, niet van de inkoper', 'warn')} ` : ''}Bij elk antwoord staat wie antwoordde (herkomst). Een vaste regel zet een antwoord om in een waarde; die staat dan als kandidaat bij de grootheid.</p>
<ul class="pf-toets">${lijst.map((x) => `<li><p><b>${x.vraagId ? `Vraag ${E(x.vraagId)}` : 'Vraag'}${x.onderwerp ? ` · ${E(x.onderwerp)}` : ''}</b></p>${x.vraag ? `<p>${E(x.vraag)}</p>` : ''}
<p>Antwoord${x.antwoordId != null && x.antwoordId !== x.label ? ` <span class="muted">(${E(x.antwoordId)})</span>` : ''}: <b>${E(x.label ?? x.antwoordId ?? 'geen omschrijving')}</b> ${x.waarde != null ? chip(`waarde: ${x.waarde}`, 'acc') : chip('geen waarde')}</p>
${x.grootheden.length ? `<p class="pf-klein">Gaat over: ${grootheden(x.grootheden)}</p>` : ''}${x.herkomst ? `<p class="pf-klein">Herkomst: ${E(x.herkomst)}</p>` : ''}</li>`).join('')}</ul></div>`;
}

/** De invoer van de matrix K×D in gewone woorden: stap 0, de toetsantwoorden en wat verder is aangevinkt. */
function kdInvoerTekst(i = {}) {
  const lijst = (o, kies) => Object.entries(o ?? {}).filter(([, x]) => kies(x)).map(([k]) => k).join(', ');
  const ja = lijst(i.v, (x) => x === 'ja');
  const weetNiet = lijst(i.v, (x) => x === 'weet-ik-niet');
  const open = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => `V${n}`).filter((n) => i.v?.[n] === undefined).join(', ');
  return [
    `stap 0 "${i.stap0}"${i.formeelKritiek ? ' (formeel aangewezen)' : ''}`,
    Object.entries(i.b ?? {}).map(([k, x]) => `${k} = ${x}`).join(', '),
    `vervangtijd band ${i.vervangtijd}`,
    `V-vragen ja: ${ja || 'geen'}`,
    weetNiet ? `weet ik niet: ${weetNiet}` : '',
    open ? `niet beantwoord: ${open}` : '',
    i.bijzonder ? 'bijzondere persoonsgegevens' : '',
    i.bsnAantal ? `BSN van ${i.bsnAantal} personen` : '',
    i.financieelOfInlog ? 'financiële of inloggegevens' : '',
    i.staatsgeheim ? 'staatsgeheim' : '',
    i.atlas ? `ATLAS-profiel ${i.atlas}` : '',
    i.integriteit ? `integriteit ${i.integriteit}` : '',
    i.wettelijkMinimum ? `wettelijk minimum ${i.wettelijkMinimum}` : '',
    i.verzwaring ? 'verzwaring' : '',
  ].filter(Boolean).join('; ');
}

/** Waar het niveau vandaan komt: de matrix K×D (met invoer, regels en meldingen) of de aanname van de casus. */
function profielUitlegHtml() {
  const m = S.meetbaar;
  const p = m.profiel?.['SOV-1'];
  const wijzig = 'Afwijken mag alleen met een reden en nooit onder de ondergrens; dat doet <code>wijzigProfiel</code> uit de kern.';
  if (!p?.bepaling) return `<p class="cs">Deze casus heeft geen invoer voor de matrix K×D: elk doel krijgt het aangenomen casusniveau, met herkomst "aanname casus". ${wijzig}</p>`;
  const b = p.bepaling;
  const kd = huidigeCasus()?.kd;
  const her = m.profielHerberekend;
  const opname = her
    ? `<p class="note">De opname is gemaakt vóór de matrix. ${wieChip('regel')} De kern rekende het profiel opnieuw uit met de invoer hieronder (<code>maakNiveauprofiel</code>, geen taalmodel). ${her.gelijk ? `De matrix komt uit op het niveau dat de opname aannam (SEAL-${E(her.aanname)}), dus selectie en voorstellen blijven geldig.` : `De opname nam SEAL-${E(her.aanname)} aan; selectie en voorstellen volgen nog dat niveau, alleen het profiel en de SEAL-eisen volgen de matrix.`}</p>`
    : '';
  return `<p class="cs">${wieChip('regel')} Octavians matrix K×D (voorlopig) bepaalt het niveau: <b>${E(b.K)} × ${E(b.D)}</b> geeft eis <b>SEAL-${E(b.eis)}</b>, streefniveau SEAL-${E(b.streef)}. Alle acht doelen krijgen dat niveau; een verschil per doel (formule v3) staat nog niet op main. ${wijzig}</p>
${kv([
    ['Invoer', `${E(kdInvoerTekst(b.invoer))}${kd?.herkomst ? `<span class="rk">${E(kd.herkomst)}</span>` : ''}`],
    ...(kd?.toelichting ? [['Toelichting', E(kd.toelichting)]] : []),
    ...(b.regels?.length ? [['Toegepaste regels', b.regels.map((r) => `<span class="rk"><b>${E(r.id)}</b> ${E(r.waarom)}</span>`).join('')]] : []),
    ...(b.meldingen?.length ? [['Meldingen van de matrix', b.meldingen.map((x) => `<span class="rk">${E(x)}</span>`).join('')]] : []),
    ['Bron', E(b.bron)],
  ])}
${opname}`;
}

function profielHtml() {
  const prof = S.meetbaar.profiel ?? {};
  const rijen = Object.entries(prof).map(([doel, p]) => {
    const open = S.form?.doel === doel;
    const gesch = (p.geschiedenis ?? []).map((g) => `<span class="rk">SEAL-${g.van} → SEAL-${g.naar}: ${E(g.reden)} (${E(g.door)})</span>`).join('');
    const formulier = open ? `<form class="pf-form" data-form="profiel" data-doel="${E(doel)}">
<label>Nieuw niveau <select name="niveau">${[0, 1, 2, 3, 4].map((n) => `<option value="${n}"${n === p.niveau ? ' selected' : ''}>SEAL-${n}</option>`).join('')}</select></label>
<label class="pf-groei">Reden (verplicht) <input type="text" name="reden" required maxlength="200" placeholder="bijvoorbeeld: BIA noemt dit een kernproces"></label>
<button type="submit" class="btn pf-prim">Niveau aanpassen</button><button type="button" class="btn" data-act="sluit">Annuleren</button>${foutRegel(`p:${doel}`)}</form>` : '';
    const cel = (label, inhoud, cls = '') => `<td${cls ? ` class="${cls}"` : ''} data-l="${label}"><div>${inhoud}</div></td>`;
    return `<tr>${cel('SOV-doel', E(doel), 'id')}${cel('Niveau', `<span class="pf-nw">SEAL-${E(p.niveau)}</span>`)}${cel('Vorm', E(p.vorm))}${cel('Herkomst', `${chip(p.herkomst, p.herkomst === 'aanname casus' ? 'warn' : 'acc')}${gesch}`)}${cel('Ondergrens', `${E(p.ondergrens)}<span class="rk">${E(p.ondergrensHerkomst ?? '')}</span>`)}${cel('', open ? '' : `<button type="button" class="btn pf-sm" data-act="profiel" data-doel="${E(doel)}">Aanpassen</button>`)}</tr>${open ? `<tr class="pf-formrij"><td colspan="6">${formulier}</td></tr>` : ''}`;
  }).join('');
  return `<div class="card" id="pf-profiel"><div class="ch">Invoer: niveauprofiel per SOV-doel</div>${profielUitlegHtml()}
<div class="tw"><table class="st pf-vgl"><thead><tr><th scope="col">SOV-doel</th><th scope="col">Niveau</th><th scope="col">Vorm</th><th scope="col">Herkomst</th><th scope="col">Ondergrens</th><th></th></tr></thead><tbody>${rijen}</tbody></table></div>
<p class="note">Na een wijziging wordt Octavians selectie <b>niet</b> opnieuw gedraaid: de gekozen clausules blijven die van SEAL-${E(S.meetbaar.casus?.niveau)}. De kern legt dat vast in de log ("niet-gedraaid").</p></div>`;
}

function documentHtml() {
  return P.inkoperDocumenten(S.opname).map((d) => `<div class="card"><div class="ch">Invoer: document van de inkoper</div>
<p class="cs">${/voorbeelddocument/i.test(d.titel) ? `${chip('voorbeelddocument, door het team opgesteld', 'warn')} ` : ''}${E(d.titel)}. De tekst hieronder komt uit de passages in het spoor van de opname (${d.delen.length} delen)${d.volledig === true ? '; de log meldt hetzelfde aantal passages, dus dit is het hele document' : d.volledig === false ? '; let op: de log meldt een ander aantal passages, dus de tekst is mogelijk onvolledig' : ''}.</p>
${det(`doc:${d.bronId}`, 'Tekst tonen', `<div class="pf-doc">${d.delen.map((p) => `<p class="pf-klein">${E(p.plaats)} (${E(p.id)})</p><pre>${E(p.tekst)}</pre>`).join('')}</div>`)}</div>`).join('');
}

const gemistChip = () => vlagChip('Metis: mogelijk gemist');

/** Relevantiekans, vlag en aanroep van Metis bij een afgevallen clausule; leeg als de opname daar niets over heeft. */
function afvallerMetisHtml(a) {
  const x = P.afvallerSignaal(a);
  if (!x) return '';
  if (x.kans == null) return `<span class="rk">Metis: niet voorgelegd. ${E(x.reden ?? '')}</span>`;
  const sp = P.afvallerSpoor(S.opname, a.id);
  return ` ${chip(`Metis relevant ${x.kans}`)}${x.mogelijkGemist ? ` ${gemistChip()}<span class="pf-waarschuwing">⚠ ${E(x.mogelijkGemist.uitleg)}</span>` : ''}${sp ? det(`mca:${a.id}`, 'Metis-aanroep', metisAanroepHtml(sp)) : ''}`;
}

function selectieHtml() {
  const s = P.selectie(S.opname);
  const am = P.afvallersMetis(S.opname);
  const filter = am.beschikbaar ? S.afvFilter : 'alle';
  const afv = P.filterAfvallers(s.afvallers, filter).map((a) => det(`afv:${a.regel}`, `${E(a.regel)}: ${a.aantal} ${filter === 'gemist' ? 'mogelijk gemist' : 'afgevallen'}`, a.redenen.map((r) => `<div class="pf-reden"><p>${E(r.reden)} <span class="muted">(${r.items.length})</span></p><ul>${r.items.map((x) => `<li>${E(x.titel)} <span class="muted">${E(x.id)}</span>${afvallerMetisHtml(x)}</li>`).join('')}</ul></div>`).join(''))).join('');
  const gek = s.gekozenPerHoofdstuk.map((h) => det(`gek:${h.hoofdstuk}`, `${E(h.hoofdstuk)}: ${h.clausules.length}`, `<ul class="pf-lijst">${h.clausules.map((c) => `<li>${E(c.titel)} <span class="muted">${E(c.id)}</span> ${c.openPlekken.length ? chip(`${c.openPlekken.length} open plek${c.openPlekken.length === 1 ? '' : 'ken'}`, 'acc') : ''}</li>`).join('')}</ul>`)).join('');
  const afvKop = am.beschikbaar ? `<div class="pf-chips"><span class="seg-c" role="group" aria-label="Filter afvallers">${filterKnop('afvf', 'alle', 'Alle afvallers', filter)}${filterKnop('afvf', 'gemist', `Mogelijk gemist (${am.mogelijkGemist})`, filter)}</span><span class="pf-klein">Signaal van Metis; de vaste selectie beslist.</span></div>` : '';
  return `<div class="card" id="pf-selectie"><div class="ch">Selectie: Octavians vaste regels</div><p class="cs">${wieChip('regel')} ${E(s.bron ?? 'selecteer.py')}. Uit ${s.bibliotheek} clausules: <b>${s.gekozen} gekozen</b> en <b>${s.afgevallen} afgevallen</b>, elk afgevallen artikel met regel en reden. Ons systeem leest dit alleen.</p>
<div class="grid2"><div><div class="sh4">Afgevallen per regel</div>${afvKop}${afv || '<p class="muted">Geen.</p>'}</div><div><div class="sh4">Gekozen per hoofdstuk</div>${gek}${s.redenGekozenInOpname ? '' : '<p class="pf-klein">De opname bewaart per gekozen clausule geen reden; alleen de afvallers hebben er een.</p>'}</div></div></div>`;
}

function overzichtHtml() {
  return `<div class="stack">${feitenHtml()}<div class="grid2">${invoerHtml()}<div class="stack">${documentHtml()}${toetsHtml()}</div></div>${profielHtml()}${selectieHtml()}</div>`;
}

// ---------------------------------------------------------------------------------------------
// SEAL-eisen: van het niveau per doel naar eisen. Alleen vaste regels (kern/seal-eisen.js), live uit het profiel.

const eisenTekst = (n) => `${n} eis${n === 1 ? '' : 'en'}`;
const sealStat = (k, n, t = '') => `<div class="pf-stat"><div class="k">${E(k)}</div><div class="n">${E(n)}</div>${t ? `<div class="t">${E(t)}</div>` : ''}</div>`;

function sealOverzichtHtml(uitkomst) {
  const rijen = SE.sealRijen(S.meetbaar.profiel, uitkomst);
  const metMatrix = rijen.some((r) => r.bepaling);
  const bronnen = [...new Set(rijen.map((r) => r.bepaling?.bron).filter(Boolean))];
  const cel = (label, inhoud) => `<td data-l="${E(label)}"><div>${inhoud}</div></td>`;
  const kort = (label, inhoud) => cel(label, `<span class="pf-nw">${inhoud}</span>`);
  const rij = (r) => `<tr>${cel('SOV-doel', `<b>${E(r.sov)}</b><span class="rk">${E(r.nl)}</span>`)}${kort('Niveau', `SEAL-${E(r.niveau)}`)}${kort('Streefniveau', `SEAL-${E(r.streef)}`)}${cel('Herkomst', E(r.herkomst ?? 'onbekend'))}${metMatrix ? `${kort('K', E(r.bepaling?.K ?? '–'))}${kort('D', E(r.bepaling?.D ?? '–'))}${cel('Meldingen van de matrix', r.bepaling?.meldingen.length ? r.bepaling.meldingen.map((m) => `<span class="rk">${E(m)}</span>`).join('') : '<span class="muted">geen</span>')}` : ''}${cel('Eisen', E(r.aantal))}</tr>`;
  return `<div class="tw"><table class="st pf-vgl"><thead><tr><th scope="col">SOV-doel</th><th scope="col">Niveau</th><th scope="col">Streefniveau</th><th scope="col">Herkomst</th>${metMatrix ? '<th scope="col">K</th><th scope="col">D</th><th scope="col">Meldingen van de matrix</th>' : ''}<th scope="col">Eisen</th></tr></thead><tbody>${rijen.map(rij).join('')}</tbody></table></div>
${bronnen.map((b) => `<p class="pf-klein">Bron van K en D: ${E(b)}</p>`).join('')}`;
}

/** De Metis-opname van één casus ophalen; één keer. Tekent alleen het paneel opnieuw als die casus nog openstaat. */
async function laadMetisVoor(c) {
  if (S.sealMetis.has(c.id)) return;
  const regelsVersie = sealEisenVoor(c.opname.meetbaar).uitkomst?.regelsVersie;
  if (!regelsVersie) return;
  S.sealMetis.set(c.id, { status: 'laden', reden: null, opname: null });
  S.sealMetis.set(c.id, await laadSealMetis(c.id, (url) => fetch(url), { regelsVersie }));
  if (S.casus === c.id && S.tab === 'seal') S.root.querySelector('#pf-paneel').innerHTML = sealHtml();
}

/** De Metis-uitslag per eis van de huidige casus. Per eis opnieuw gecontroleerd: een ander profiel maakt haar verouderd. */
function metisPerEis(uitkomst) {
  const lading = S.sealMetis.get(S.casus);
  const perEis = new Map(uitkomst.eisen.map((e) => [e.id, lading?.status === 'ok' ? metisVoorEis(lading.opname, e.id, { regelsVersie: uitkomst.regelsVersie, eis: e }) : null]));
  return { lading, perEis };
}

/** Eén kansentabel per koppeling: alle niveaus van het criterium, met het door de regel gekozen niveau gemarkeerd in tekst. */
function metisKoppelingHtml(k) {
  const rij = (x) => `<tr${x.gekozen ? ' class="pf-gekozen"' : ''}><td data-l="Niveau"><div>${E(x.niveau)}${x.gekozen ? ` ${chip('gekozen door de regel', 'acc')}` : ''}</div></td><td data-l="Omschrijving"><div>${E(x.naam)}</div></td><td data-l="Kans"><div><b>${E(P.kansTekst(x.kans))}</b>${x.kansen.length > 1 ? `<span class="rk">twee volgordes: ${E(x.kansen.map(P.kansTekst).join(' en '))}; spreiding ${E(P.kansTekst(x.spreiding))}</span>` : ''}</div></td></tr>`;
  return `<p class="pf-klein">Kans per niveau van het criterium dat dit het minimum is bij SEAL-${E(k.sealNiveau)}. Elk niveau is los beoordeeld; de kansen tellen niet op tot 1.</p>
<div class="tw"><table class="st pf-vgl"><thead><tr><th scope="col">Niveau</th><th scope="col">Omschrijving</th><th scope="col">Kans</th></tr></thead><tbody>${k.kandidaten.map(rij).join('')}</tbody></table></div>`;
}

/** Het blok "Metis-signaal" in een eis. Geldt de reden voor de hele opname, dan staat die één keer bovenaan. */
function metisSignaalHtml(uitslag) {
  if (!uitslag) return '';
  const kop = '<div class="pf-signaal"><div class="sh4">Metis-signaal</div>';
  if (uitslag.status !== 'ok') return `${kop}<p class="pf-klein">${E(uitslag.reden)}</p></div>`;
  const m = SE.metisSamenvatting(uitslag.metis);
  const chips = m.vlaggen.length ? m.vlaggen.map((v) => vlagChip(v.label)).join(' ') : m.kansen && m.koppeling ? chip('geen vlag', 'ok') : chip('niet volledig beoordeeld');
  return `${kop}<p class="pf-metis">${wieChip('metis')} ${chips}${uitslag.mock ? ` ${chip('mock-opname', 'warn')}` : ''}</p>
${m.vlaggen.length ? `<ul class="pf-lijst">${m.vlaggen.map((v) => `<li><b>${E(v.label)}.</b> ${E(v.uitleg)}</li>`).join('')}</ul>` : ''}
${m.kansen ? `<dl class="pf-kansen">${m.kansen.map((k) => `<div${k.vlag ? ' class="vlag"' : ''}><dt>${E(k.label)}${k.vlag ? ' ⚠ vlag' : ''}</dt><dd>${E(P.clausuleKansTekst(k.kans))}</dd></div>`).join('')}</dl>` : `<p class="pf-klein">${E(m.kansenReden)}</p>`}
${m.koppeling ? metisKoppelingHtml(m.koppeling) : `<p class="pf-klein">${E(m.koppelingReden)}</p>`}</div>`;
}

function sealSchaalHtml(e) {
  const s = SE.schaalWeergave(e.schaal);
  const cel = (label, inhoud) => `<td data-l="${E(label)}"><div>${inhoud}</div></td>`;
  const citaten = (r) => (r.citaten.length ? det(`sec:${e.id}:${r.niveau}`, `Letterlijke tekst (${r.citaten.length})`, r.citaten.map((c) => `<blockquote class="quote">${E(c)}</blockquote>`).join('')) : '');
  const bewijs = (b) => (b ? `${E(b.tekst)}<span class="rk">sterkte ${E(b.sterkte)} van 5: ${E(b.sterkteNaam)}</span>` : '<span class="muted">geen</span>');
  const rij = (r) => `<tr${r.niveau === e.niveau ? ' class="pf-anders"' : ''}>${cel('Niveau', `${E(r.niveau)}${r.niveau === e.niveau ? '<span class="rk">deze eis</span>' : ''}`)}${cel('Omschrijving', `${E(r.naam)}${citaten(r)}`)}${cel('Status', E(r.status))}${s.metBewijs ? cel('Bewijs', bewijs(r.bewijs)) : ''}${s.metPunten ? cel('Punten', r.punten === null ? '<span class="muted">–</span>' : E(getalKort(r.punten))) : ''}</tr>`;
  return `<div class="tw"><table class="st pf-vgl"><thead><tr><th scope="col">Niveau</th><th scope="col">Omschrijving</th><th scope="col">Status</th>${s.metBewijs ? '<th scope="col">Bewijs</th>' : ''}${s.metPunten ? '<th scope="col">Punten</th>' : ''}</tr></thead><tbody>${s.rijen.map(rij).join('')}</tbody></table></div>`;
}

function sealEisHtml(e, uitslag) {
  const bronnen = SE.bronnenSamen(e.bronnen);
  return `<section class="pf-seis">
<p class="pf-ph">${chip(...(SE.VORM_CHIP[e.vorm] ?? [e.vorm]))} <b>${E(SE.eisNaam(e))}</b>${SE.heeftMetisVlag(uitslag) ? ` ${vlagChip('Metis-vlag')}` : ''}</p>
<p>${E(e.tekst)}</p>
${kv([
    ['Toets', E(e.toets)],
    ['Bewijs', `${E(e.bewijs.tekst)}<span class="rk">sterkte ${E(e.bewijs.sterkte)} van 5: ${E(e.bewijs.sterkteNaam)}</span>`],
    ['Moment', E(e.moment)],
    ...(e.vervolg ? [['Vervolg', E(e.vervolg)]] : []),
    ...(e.openPlekken?.length ? [['Nog in te vullen', e.openPlekken.map((p) => `<span class="rk">${E(SE.openPlekTekst(p))}</span>`).join('')]] : []),
  ])}
<div class="sh4">Schaal</div>${sealSchaalHtml(e)}
<div class="sh4">Zekerheid volgens regel</div><p>${wieChip('regel')} <b>${E(e.zekerheid.waarde)}%</b> ${zekBalk(e.zekerheid.waarde)}</p><p class="pf-klein">${E(e.zekerheid.regel)}</p>
<div class="sh4">Waarom deze koppeling (${E(e.koppeling.regel)})</div><p>${E(e.koppeling.waarom)}</p>${e.koppeling.keuze ? `<p><b>Keuze bij dit niveau:</b> ${E(e.koppeling.keuze)}</p>` : ''}
${e.waarschuwingen.map((w) => `<p class="pf-waarschuwing" role="note">⚠ ${E(w)}</p>`).join('')}
${metisSignaalHtml(uitslag)}
${det(`seb:${e.id}`, `Bronnen (${bronnen.length})`, `<ul class="pf-lijst">${bronnen.map((b) => `<li><b>${E(sealBronTitel(b.bronId))}</b> <span class="muted">${E(b.bronId)} · ${E(b.rollen.join('; '))}</span><blockquote class="quote">${E(b.citaat)}</blockquote></li>`).join('')}</ul>`)}
</section>`;
}

/** `d.eisen` is al gefilterd; `d.eisIds` zijn alle eisen van het doel. */
function sealDoelHtml(d, perEis) {
  const totaal = d.eisIds.length;
  const metVlag = d.eisIds.filter((id) => SE.heeftMetisVlag(perEis.get(id))).length;
  const x = SE.doelExtra(d);
  const zonderSignaal = SE.metisTelling(d.eisIds.map((id) => perEis.get(id)));
  const verborgen = zonderSignaal.verouderd + zonderSignaal.nietBeoordeeld;
  const kop = `<span class="pf-kn">${E(d.sov)} · ${E(d.nl)}</span>${chip(`SEAL-${d.niveau}${d.streef > d.niveau ? ` · streef SEAL-${d.streef}` : ''}`)}${totaal ? chip(eisenTekst(totaal), 'ok') : chip('geen eis', 'warn')}${metVlag ? vlagChip(`${metVlag} met Metis-vlag`) : ''}`;
  const citaat = (tekst, bronId) => `<blockquote class="quote">${E(tekst)}<cite>${E(sealBronTitel(bronId))}</cite></blockquote>`;
  const body = `<div class="pf-kb">
<p class="pf-klein">${E(d.naam)}</p>
${x.weging ? `<p><b>Weging in de CSF: ${E(SE.procentTekst(x.weging.waarde))}%</b></p>${x.weging.citaat ? citaat(x.weging.citaat, x.weging.bronId) : ''}` : ''}
<div class="sh4">Wat de CSF-tabel bij SEAL-${E(d.niveau)} noemt</div>${d.csfCel.map((c) => citaat(c.citaat, c.bronId)).join('')}${x.onvolledig.map((c) => `<p class="pf-onvolledig">${chip(c.label, 'warn')}</p>${citaat(c.tekst, c.bronId)}`).join('')}${x.zonderCsfTekst ? '<p class="muted">Voor dit doel en niveau hebben we geen aaneengesloten citaat uit de CSF-tabel.</p>' : ''}
${d.geenEisReden ? `<p class="note"><b>Geen eis.</b> ${E(d.geenEisReden)}</p>` : ''}
${d.eisen.map((e) => sealEisHtml(e, perEis.get(e.id))).join('')}
${totaal && !d.eisen.length ? `<p class="muted">Geen eis met een Metis-vlag bij dit doel${verborgen ? ` (${eisenTekst(verborgen)} zonder bruikbaar signaal)` : ''}. Kies "Alle eisen" om ze te zien.</p>` : ''}
${d.nietGevraagd.length ? `<div class="sh4">Niet gevraagd (${d.nietGevraagd.length})</div><ul class="pf-lijst">${d.nietGevraagd.map((n) => `<li><b>${E(n.titel)}</b><span class="rk">${E(n.reden)}</span></li>`).join('')}</ul>` : ''}
${d.verwanteClausules.length ? `<div class="sh4">Verwante clausules (${d.verwanteClausules.length})</div><p class="pf-klein">Octavians gekozen clausules die ook ${E(d.sov)} noemen. Ze staan los van de SEAL-eisen hierboven.</p><ul class="pf-lijst">${d.verwanteClausules.map((c) => `<li>${E(c.titel)} <span class="muted">${E(c.id)}</span></li>`).join('')}</ul>` : ''}
</div>`;
  return `<article class="pf-kaart">${det(`se:${d.sov}`, kop, body, 'pf-k')}</article>`;
}

/** Bovenaan het tabblad: de vaste zin, de telling en het filter, of één rustige regel als er geen signaal is. */
function sealMetisKopHtml(lading, perEis) {
  const t = SE.metisTelling([...perEis.values()]);
  const ok = lading?.status === 'ok';
  const opnieuw = lading?.status === 'verouderd' && !/Draai Metis opnieuw/.test(lading.reden) ? ' Draai Metis opnieuw.' : '';
  const stand = !lading || lading.status === 'laden'
    ? '<p class="pf-klein">De Metis-opname wordt geladen…</p>'
    : ok ? '' : `<p class="pf-klein">Geen Metis-signaal: ${E(lading.reden)}${opnieuw}</p>`;
  const rest = [t.verouderd ? `${t.verouderd} verouderd (draai Metis opnieuw)` : '', t.nietBeoordeeld ? `${t.nietBeoordeeld} niet beoordeeld` : ''].filter(Boolean).join(', ');
  return `<div class="pf-metiskop"><div class="sh4">Metis-signaal</div>
<p>${wieChip('metis')} ${E(SE.SEAL_METIS_ZIN)}${ok && lading.opname?.mock ? ` ${chip('mock-opname: geen echte Metis-kansen', 'warn')}` : ''}</p>
${stand}
${ok ? `<div class="pf-stats">${sealStat('Eisen met een Metis-vlag', t.beoordeeld ? t.metVlag : '–', `van ${t.beoordeeld} beoordeelde eisen${rest ? `; ${rest}` : ''}`)}</div>` : ''}
${ok ? `<div class="pf-chips" id="pf-sealfilter"><span class="seg-c" role="group" aria-label="Eisen tonen">${filterKnop('sealf', 'alle', `Alle eisen (${t.eisen})`, S.sealFilter)}${filterKnop('sealf', 'vlag', `Alleen met vlag (${t.metVlag})`, S.sealFilter)}</span></div>` : ''}
</div>`;
}

function sealHtml() {
  const { uitkomst, reden } = sealEisenVoor(S.meetbaar);
  if (!uitkomst) return `<div class="card"><div class="ch">Van SEAL-niveau naar SEAL-eisen</div><p class="cs">${E(reden)}</p></div>`;
  const t = uitkomst.telling;
  const { lading, perEis } = metisPerEis(uitkomst);
  const groepen = SE.filterMetVlag(SE.sealGroepen(uitkomst), perEis, lading?.status === 'ok' ? S.sealFilter : 'alle'); // zonder signaal niets verbergen
  return `<div class="stack"><div class="card" id="pf-seal"><div class="ch">Van SEAL-niveau naar SEAL-eisen</div>
<p class="cs">Per soevereiniteitsdoel maken vaste regels uit het SEAL-niveau meetbare eisen, met de tekst uit openbare bronnen. ${wieChip('regel')} <b>Geen taalmodel beslist hier iets.</b> De koppeltabel is een concept (${E(uitkomst.label)}) dat nog goedgekeurd moet worden. Past u op het Overzicht een niveau aan, dan rekent dit tabblad opnieuw.</p>
${sealOverzichtHtml(uitkomst)}
<div class="pf-stats pf-kopje">
${sealStat('Eisen', t.eisen)}
${sealStat('Minimumeisen', t.minimumeisen, 'knock-out')}
${sealStat('Gunningscriteria', t.gunningscriteria)}
${sealStat('Criteria niet gevraagd', t.nietGevraagd)}
${sealStat('Doelen zonder eis', t.doelenZonderEis.length, t.doelenZonderEis.join(', '))}
</div>
${sealMetisKopHtml(lading, perEis)}</div>
<div class="card"><div class="trb"><h3>Per soevereiniteitsdoel</h3><span><button type="button" class="btn" data-act="alles" data-pre="se:" data-aan="1">Alles uitklappen</button> <button type="button" class="btn" data-act="alles" data-pre="se:" data-aan="0">Alles inklappen</button></span></div>
<div class="pf-kaarten">${groepen.map((g) => sealDoelHtml(g, perEis)).join('')}</div></div>
<div class="card"><div class="ch">De vaste regels</div><p class="cs">${chip(uitkomst.label, 'warn')} Versie ${E(uitkomst.versie)}, regeltabel ${E(uitkomst.regelsVersie)}.</p><ul class="pf-lijst">${Object.values(uitkomst.regels).map((r) => `<li>${E(r)}</li>`).join('')}</ul></div></div>`;
}

/** Het blok op "Wat verschilt en waarom": de SEAL-eisen van de twee opnames, zonder uw beoordelingen. */
function sealVergelijkHtml(ca, cb) {
  const [ra, rb] = [ca, cb].map((c) => sealEisenVoor(c.opname.meetbaar));
  const kop = '<div class="card" id="pf-vgl-seal"><div class="ch">Verschil in SEAL-eisen</div>';
  if (!ra.uitkomst || !rb.uitkomst) return `${kop}<p class="cs">${E(ra.reden ?? rb.reden)}</p></div>`;
  const v = SE.vergelijkSealEisen(ra.uitkomst, rb.uitkomst);
  const cel = (c, e) => `<td data-l="${E(c.titel)}"><div><b>niveau ${E(e.niveau)}</b>: ${E(e.niveauNaam)}<br>${chip(...(SE.VORM_CHIP[e.vorm] ?? [e.vorm]))}<span class="rk">SEAL-${E(e.sealNiveau)}${e.streefNiveau != null ? ` · streefniveau van het criterium: ${E(e.streefNiveau)}` : ''}</span></div></td>`;
  const rij = (x) => `<tr class="pf-anders"><td data-l="Eis"><div><b>${E(SE.eisNaam(x.a))}</b><span class="rk">${E(x.a.sov)}</span></div></td>${cel(ca, x.a)}${cel(cb, x.b)}<td data-l="Waarom"><div>${chip(`anders: ${x.verschillen.join(', ')}`, 'warn')}<span class="rk">${E(ca.titel)}: ${E(x.redenen.a)}</span><span class="rk">${E(cb.titel)}: ${E(x.redenen.b)}</span></div></td></tr>`;
  const alleen = (lijst, hier, daar) => `<div><div class="sh4">Alleen in ${E(hier.titel)} (${lijst.length})</div>${lijst.length ? `<ul class="pf-lijst">${lijst.map((x) => `<li><b>${E(SE.eisNaam(x.eis))}</b> <span class="muted">${E(x.eis.sov)} · ${E(x.eis.vorm)}, niveau ${E(x.eis.niveau)}</span><span class="rk">${E(daar.titel)}: ${E(x.reden)}</span></li>`).join('')}</ul>` : '<p class="muted">Geen.</p>'}</div>`;
  return `${kop}
<p class="cs">${E(ca.titel)} (${E(SE.niveausTekst(ra.uitkomst))}) naast ${E(cb.titel)} (${E(SE.niveausTekst(rb.uitkomst))}), met vaste regels (${E(ra.uitkomst.label)}). ${v.anders.length} met een ander minimum of een andere vorm, ${v.gelijk.length} gelijk, ${v.alleenA.length} alleen in ${E(ca.titel)}, ${v.alleenB.length} alleen in ${E(cb.titel)}.</p>
${v.anders.length ? `<div class="tw"><table class="st pf-vgl"><thead><tr><th scope="col">Eis</th><th scope="col">${E(ca.titel)}</th><th scope="col">${E(cb.titel)}</th><th scope="col">Waarom</th></tr></thead><tbody>${v.anders.map(rij).join('')}</tbody></table></div>` : ''}
<div class="grid2">${alleen(v.alleenA, ca, cb)}${alleen(v.alleenB, cb, ca)}</div>
${v.gelijk.length ? `<p class="pf-klein">Gelijk in beide: ${v.gelijk.map((x) => `${E(SE.eisNaam(x.a))} (niveau ${E(x.a.niveau)}, ${E(x.a.vorm)})`).join('; ')}.</p>` : ''}
<p class="pf-klein">Details: <a href="${maakHash(ca.id, 'seal')}">SEAL-eisen van ${E(ca.titel)}</a> · <a href="${maakHash(cb.id, 'seal')}">SEAL-eisen van ${E(cb.titel)}</a></p></div>`;
}

// ---------------------------------------------------------------------------------------------
// Open plekken

function plekkenHtml() {
  const op = P.openPlekken(S.meetbaar);
  const samen = Object.entries(op.perUitkomst).map(([k, n]) => chip(`${n} ${UITKOMST[k]?.[0] ?? k}`, UITKOMST[k]?.[1] ?? '')).join(' ');
  return `<div class="card"><div class="ch">Alle ${op.totaal} open plekken, per soort</div><p class="cs">De soort komt uit een vaste regel (label en tekst rond de plek, nooit het clausule-id). Alleen meetwaarden gaan naar het taalmodel.</p><div class="pf-chips">${samen}</div>
${op.groepen.map((g) => `<div class="sh4">${E(g.label)} (${g.plekken.length})</div><div class="tw"><table class="st"><thead><tr><th>Clausule</th><th>Plek</th><th>Wat er gebeurt</th><th>Waarom</th></tr></thead><tbody>${g.plekken.map((x) => `<tr><td data-l="Clausule">${E(x.clausuleTitel)}<span class="rk">${E(x.clausuleId)} #${E(x.plek.nr)}</span></td><td data-l="Plek">${E(x.plek.label || '(geen label)')}</td><td data-l="Uitkomst">${chip(UITKOMST[x.uitkomst.soort]?.[0] ?? x.uitkomst.soort, UITKOMST[x.uitkomst.soort]?.[1] ?? '')}<span class="rk">${E(x.uitkomst.tekst)}${x.uitkomst.voorstelId ? ` · <a href="${maakHash(S.casus, 'kaarten')}" data-kaart="${E(x.uitkomst.voorstelId)}">naar de kaart</a>` : ''}</span></td><td data-l="Waarom">${E(x.uitkomst.detail ?? '')}</td></tr>`).join('')}</tbody></table></div>`).join('')}</div>`;
}

// ---------------------------------------------------------------------------------------------
// Grootheden: een kaart per voorstel

function oordeelHtml(g) {
  const b = g.beoordeling ?? { status: 'open' };
  const huidig = b.status === 'open' ? chip('nog niet beoordeeld') : `${chip(P.OORDEEL_LABEL[b.status], OORDEEL_CHIP[b.status])}${b.label ? ` ${chip(b.label, b.status === 'andere-waarde' ? 'warn' : 'ok')}` : ''} <span class="pf-klein">${b.waarde ? `waarde "${E(b.waarde)}"` : ''}${b.reden ? ` · reden: ${E(b.reden)}` : ''} · door ${E(b.door)}</span>`;
  const f = S.form && S.form.id === g.id ? S.form : null;
  let formulier = '';
  if (f) {
    formulier = `<form class="pf-form" data-form="oordeel" data-id="${E(g.id)}" data-oordeel="${E(f.oordeel)}">${f.oordeel === 'andere-waarde' ? `<label>Waarde <input type="text" name="waarde" required maxlength="80" value="${E(g.waarde ?? '')}"></label>` : ''}<label class="pf-groei">Reden (verplicht) <input type="text" name="reden" required maxlength="200"></label><button type="submit" class="btn pf-prim">${f.oordeel === 'andere-waarde' ? 'Andere waarde opslaan' : 'Afwijzen'}</button><button type="button" class="btn" data-act="sluit">Annuleren</button></form>`;
  }
  return `<div class="pf-oordeel"><div class="sh4">Oordeel van de ambtenaar</div><p>${huidig}</p>
<div class="pf-knoppen">${g.kanAkkoord ? `<button type="button" class="btn pf-prim" data-act="akkoord" data-id="${E(g.id)}">Akkoord</button>` : '<span class="pf-klein">Akkoord kan niet: er is geen gecontroleerde waarde.</span>'}
<button type="button" class="btn" data-act="vorm" data-id="${E(g.id)}" data-oordeel="andere-waarde">Andere waarde</button>
<button type="button" class="btn" data-act="vorm" data-id="${E(g.id)}" data-oordeel="afgewezen">Afwijzen</button>
${b.status !== 'open' ? `<button type="button" class="btn" data-act="terug" data-id="${E(g.id)}">Oordeel terugdraaien</button>` : ''}</div>${formulier}${foutRegel(`o:${g.id}`)}</div>`;
}

function controleHtml(c) {
  const r = (x, ja, nee) => (x === true ? `<li class="ja">${E(ja)}</li>` : x === false ? `<li class="nee">${E(nee)}</li>` : `<li class="nvt">${E(ja)}: niet gecontroleerd (geen citaat)</li>`);
  // Bij een toetsantwoord staat de waarde niet letterlijk in het citaat: ze volgt uit een vaste tabel.
  const waarde = c.waardeUitTabel === undefined ? r(c.waardeInCitaat, 'Waarde staat in het citaat', 'Waarde staat niet in het citaat') : r(c.waardeUitTabel, 'Waarde volgt uit de vaste tabel bij dit antwoord', 'Waarde volgt niet uit de vaste tabel');
  return `<ul class="pf-ctl">${r(c.citaatInBron, 'Citaat staat letterlijk in de bron', 'Citaat staat niet letterlijk in de bron')}${waarde}</ul>`;
}

function alternatievenHtml(g) {
  if (!g.alternatieven.length) return '';
  return `<div class="sh4">Alternatieven (${g.alternatieven.length})</div><ul class="pf-alt">${g.alternatieven.map((a) => `<li><p><b>${E(a.waarde)}</b> ${a.bronSoort ? chip(a.bronSoort) : ''} ${a.zekerheid != null ? chip(`${a.zekerheid}% volgens regel`) : ''} ${a.pastBeter ? vlagChip('volgens Metis beter passend') : ''}</p>${metisRegel(a.metisKans)}${a.citaat ? `<blockquote class="quote">${mark(a.citaatDelen)}<cite>${E(P.bronNaam(a.bron))}</cite></blockquote>` : ''}${a.controles ? controleHtml(a.controles) : ''}${a.zekerheidRegel ? `<p class="pf-klein">${E(a.zekerheidRegel)}</p>` : ''}${a.toelichting ? `<p class="pf-klein">Toelichting: ${E(a.toelichting)}</p>` : ''}<button type="button" class="btn" data-act="alt" data-id="${E(g.id)}" data-i="${a.index}">Kies dit alternatief</button></li>`).join('')}</ul><p class="pf-klein">Een alternatief kiezen telt als oordeel "andere waarde", met als reden "alternatief uit &lt;bron&gt;".</p>`;
}

/** De regel "Kans volgens Metis" onder een kandidaat; leeg als Metis hem niet beoordeelde. */
function metisRegel(k) {
  return k ? `<p class="pf-metis">${wieChip('metis')} Kans volgens Metis <b>${E(k.tekst)}</b> <span class="muted">(${E(k.rondes)})</span></p>` : '';
}

function metisBlok(g) {
  if (!S.meetbaar.metis) return '';
  const kop = '<div class="sh4">Past de waarde?</div>';
  if (!g.metisKans) return `${kop}<p class="pf-klein">${E(g.metisReden ?? 'Metis heeft deze waarde niet beoordeeld.')}</p>`;
  return `${kop}${metisRegel(g.metisKans)}
${g.vlaggen.map((v) => `<p class="pf-waarschuwing" role="note">⚠ ${E(v.uitleg)}</p>`).join('')}
<p class="pf-klein"><b>Zekerheid volgens regel</b> gaat over hoe sterk de bron is. <b>Kans volgens Metis</b> gaat over of de waarde bij deze open plek past. Metis is alleen een signaal en verandert niets; u beslist.</p>`;
}

function metisAanroepenHtml(g) {
  if (!g.metisSpoor.length) return '';
  const json = (x) => `<pre class="pf-pre">${E(JSON.stringify(x, null, 2))}</pre>`;
  return det(`me:${g.id}`, `Metis-aanroepen (${g.metisSpoor.length})`, g.metisSpoor.map((a, i) => `<div class="sh4">Ronde ${i + 1}: ${E(a.volgorde)}</div><p class="pf-klein">State (wat Metis kreeg)</p>${json(a.state)}<p class="pf-klein">Vragen</p>${json(a.vragen)}<p class="pf-klein">Antwoorden</p>${a.antwoorden ? `<ul class="pf-lijst">${a.antwoorden.map((x) => `<li>${E(x.id)}: kans ${E(P.kansTekst(x.kans))}</li>`).join('')}</ul>` : `<p class="pf-fout">Fout: ${E(a.fout)}</p>`}`).join(''));
}

/** De noot geldt alleen voor art. 25 van de Data Act: daarover gaat de uitleg (overstappen, niet sancties). */
const isDataAct25 = (bron) => bron?.bronId === 'data-act' && /art\.\s*25\b/.test(bron.plaats ?? '');

function dataActNoot(g) {
  if (g.grootheid !== 'overgangsperiode-sanctie' || !isDataAct25(g.bron)) return '';
  return `<p class="note"><b>Let op bij deze kaart.</b> ${E(g.zekerheid)}% zegt dat de bron een wettekst is, niet dat de waarde bij deze clausule past. ${E(g.bron.plaats)} van de Data Act gaat over overstappen wanneer dat technisch niet haalbaar is, niet over sancties.${g.metisKans ? ` Metis geeft een kans van ${E(g.metisKans.tekst)} dat de waarde past${g.metisKans.kansen.length === 1 ? '; er is hier maar één kandidaat, dus die kans ligt niet op dezelfde schaal als bij kaarten met alternatieven' : ''}.` : ''} Of "${E(g.waarde)}" hier past, beoordeelt de ambtenaar.</p>`;
}

function kaartHtml(g) {
  const b = g.beoordeling?.status ?? 'open';
  const kop = `<span class="pf-kn">${E(g.naam)}</span><span class="pf-kw">${g.waarde ? E(g.waarde) : '<i>geen waarde</i>'}</span>${chip(g.statusLabel, g.status === 'voorgesteld' ? 'ok' : g.waarde ? 'warn' : 'bad')}${chip(`${g.zekerheid}%`, '')}${g.metisKans ? chip(`Metis ${g.metisKans.tekst}`) : ''}${g.vlaggen.length ? vlagChip() : ''}${chip(P.OORDEEL_LABEL[b], OORDEEL_CHIP[b])}`;
  const toets = P.toetsVraag(g.bron);
  const wie = g.voorsteller;
  const bron = g.bron ? kv([
    ['Bron', `${E(toets ? P.bronNaam(g.bron) : g.bron.titel ?? g.bron.bronId)}${g.bron.url ? ` <a href="${E(g.bron.url)}" target="_blank" rel="noopener">openen ↗</a>` : ''}`],
    ...(toets && !g.bron.plaats ? [] : [['Plaats', E(g.bron.plaats ?? 'onbekend')]]),
    ['Soort', `${chip(g.bronSoort ?? 'onbekend', g.bronSoort === 'precedent' ? 'warn' : '')}${g.label && g.label !== g.bronSoort ? ` ${chip(g.label, 'warn')}` : ''}`],
  ]) : '';
  const passages = det(`pas:${g.id}`, `Passages die het model kreeg (${g.passages.length}, BM25)`, `<ul class="pf-lijst">${g.passages.map((p) => `<li>${E(P.bronNaam(p))} <span class="muted">${E(p.id)}</span>${p.id === g.bron?.passageId ? ` ${chip('geciteerd', 'acc')}` : ''}</li>`).join('')}</ul><p class="pf-klein">Toegestane bronnen volgens ${wieChip('regel')} ${E(g.regel ?? '')} (regel van ons, geen bron): ${E(g.toegestaan.join(', '))}.</p>`);
  const spoor = g.aanroep ? `${det(`pr:${g.id}`, 'Prompt (gebruikersbericht) tonen', `<pre class="pf-pre">${E(g.aanroep.gebruiker)}</pre>`)}${det(`an:${g.id}`, 'Ruw antwoord van het model tonen', `<pre class="pf-pre">${E(g.aanroep.antwoord)}</pre>${g.aanroep.afgekapt ? '<p class="pf-fout">Het antwoord is afgekapt.</p>' : ''}${g.aanroep.fout ? `<p class="pf-fout">Fout: ${E(g.aanroep.fout)}</p>` : ''}`)}` : '<p class="pf-klein">Geen aanroep in het spoor.</p>';
  const body = `<div class="pf-kb">
<div class="pf-k2"><div>
${g.waarde ? `<div class="sh4">Waarde</div><p class="pf-groot">${E(g.waarde)} <span class="muted">(eenheid van de grootheid: ${E(g.eenheid)})</span></p>` : `<div class="sh4">Geen waarde</div><p>Het model vond in de passages geen waarde. Reden van het model:</p>`}
${g.citaat ? `<div class="sh4">Citaat</div><blockquote class="quote">${mark(g.citaatDelen)}<cite>${E(P.bronNaam(g.bron))}</cite></blockquote>` : ''}
${g.afgewezenDoorCode ? `<p class="pf-fout">Door code afgewezen: ${E(g.afgewezenDoorCode.reden)} (voorgestelde waarde "${E(g.afgewezenDoorCode.waarde)}").</p>` : ''}
<div class="sh4">${g.waarde ? (wie === 'taalmodel' ? 'Toelichting van het model' : 'Toelichting') : ''}</div><p>${wieChip(wie)} ${E(g.toelichting ?? '')}</p>
</div><div>
${bron}
<div class="sh4">Controles</div>${wieChip('code')}${controleHtml(g.controles)}
<div class="sh4">Zekerheid volgens regel</div><p>${wieChip('regel')} <b>${E(g.zekerheid)}%</b> volgens regel ${zekBalk(g.zekerheid)}</p><p class="pf-klein">${g.zekerheidRegel ? `${E(g.zekerheidRegel.replace(/\.\s*$/, ''))}. ` : ''}Dit is geen gekalibreerde kans.</p>
${metisBlok(g)}
</div></div>
${dataActNoot(g)}
<div class="sh4">Komt in deze clausules</div><ul class="pf-lijst">${g.plekken.map((p) => `<li>${E(p.titel)} <span class="muted">${E(p.clausuleId)} #${E(p.plekNr)}</span>${p.status === 'eenheid-past-niet' ? ` ${chip('eenheid past niet: blijft open', 'warn')}<span class="rk">${E(p.reden)}</span>` : ''}</li>`).join('')}</ul>
${passages}${spoor}${metisAanroepenHtml(g)}
${alternatievenHtml(g)}
${oordeelHtml(g)}
</div>`;
  return `<article class="pf-kaart" id="kaart-${E(g.id.replace(/[^a-z0-9-]/gi, '-'))}">${det(`k:${g.id}`, kop, body, 'pf-k')}</article>`;
}

function volgordeHtml() {
  const v = S.meetbaar.beoordelingsvolgorde;
  if (!v) return '';
  const knop = (k, t) => `<button type="button" data-act="volgorde" data-v="${k}" aria-pressed="${S.kaartVolgorde === k}">${t}</button>`;
  return `<div class="pf-chips" id="pf-volgorde"><span class="seg-c" role="group" aria-label="Volgorde van de kaarten">${knop('regeltabel', 'Volgorde: regeltabel')}${knop('metis', 'Eerst beoordelen (Metis)')}</span><span class="pf-klein">${S.kaartVolgorde === 'metis' ? E(v.regel) : 'De volgorde van de regeltabel.'}</span></div>`;
}

function metisUitlegHtml() {
  const x = S.meetbaar.metis;
  if (!x) return '';
  const vraag = S.opname.spoor.metis?.[0]?.vragen?.[0]?.vraag;
  return `<div class="sh4">Metis (apart van het taalmodel)</div>
${kv([
    ...(vraag ? [['Vraag per kandidaat (voorbeeld)', E(vraag)]] : []),
    ['Ja, als', E(x.criteria?.true)],
    ['Nee, als', E(x.criteria?.false)],
    ['Regel', E(x.regel)],
    ...Object.entries(x.vlagRegels ?? {}).map(([code, tekst]) => [`Vlag ${code}`, E(tekst.replace(/(\d)\.(\d)/g, '$1,$2'))]),
  ])}`;
}

function kaartenHtml() {
  const gs = P.sorteerGrootheden(P.grootheden(S.opname, S.meetbaar), S.meetbaar, S.kaartVolgorde);
  return `<div class="card"><div class="trb"><h3>Per grootheid een kaart (${gs.length})</h3><span><button type="button" class="btn" data-act="alles" data-pre="k:" data-aan="1">Alles uitklappen</button> <button type="button" class="btn" data-act="alles" data-pre="k:" data-aan="0">Alles inklappen</button></span></div>
<p class="cs">Eén aanroep van het taalmodel per grootheid; de waarde geldt voor alle plekken van die grootheid. ${wieChip('taalmodel')} stelt voor, ${wieChip('code')} controleert, ${wieChip('regel')} geeft de zekerheid, ${S.meetbaar.metis ? `${wieChip('metis')} geeft een kans dat de waarde past, ` : ''}${wieChip('ambtenaar')} beslist.</p>
${det('systeemprompt', 'Systeemprompt (voor alle aanroepen gelijk) en Metis-vraag tonen', `<pre class="pf-pre">${E(S.opname.spoor.systeem)}</pre>${metisUitlegHtml()}`)}
${volgordeHtml()}
<div class="pf-kaarten">${gs.map(kaartHtml).join('')}</div></div>`;
}

// ---------------------------------------------------------------------------------------------
// Clausules volgens Metis

const filterKnop = (act, v, tekst, huidig) => `<button type="button" data-act="${act}" data-v="${v}" aria-pressed="${huidig === v}">${E(tekst)}</button>`;
const vlagWaarschuwingen = (vlaggen) => vlaggen.map((v) => `<p class="pf-waarschuwing" role="note"><b>⚠ ${E(P.VLAG_LABEL[v.code] ?? v.code)}.</b> ${E(v.uitleg)}</p>`).join('');

/** Eén Metis-aanroep uit het spoor: wat Metis las, de vragen en de antwoorden. */
function metisAanroepHtml(a) {
  const { clausule, ...rest } = a.state ?? {};
  const { tekst, ...velden } = clausule ?? {};
  const meta = Object.entries({ ...rest.opdracht, ...velden }).filter(([, v]) => v != null);
  const vragen = (a.vragen ?? []).map((q) => `<li><b>${E(q.id)}</b>: ${E(q.vraag)}<span class="rk">Ja, als: ${E(q.criteria?.true)}</span><span class="rk">Nee, als: ${E(q.criteria?.false)}</span></li>`).join('');
  const antwoorden = a.antwoorden ? `<ul class="pf-lijst">${a.antwoorden.map((x) => `<li>${E(x.id)}: kans ${E(getal(x.kans, 4))}</li>`).join('')}</ul>` : `<p class="pf-fout">Fout: ${E(a.fout)}</p>`;
  return `${tekst ? `<div class="sh4">Tekst zoals Metis die las</div><pre class="pf-pre">${E([].concat(tekst).join('\n'))}</pre>` : `<div class="sh4">Wat Metis kreeg</div><pre class="pf-pre">${E(JSON.stringify(a.state, null, 2))}</pre>`}
${tekst && meta.length ? `<p class="pf-klein">Verder meegegeven: ${meta.map(([k, v]) => `${E(k)}: ${E(v)}`).join(' · ')}</p>` : ''}
<div class="sh4">Vragen</div><ul class="pf-lijst">${vragen}</ul><div class="sh4">Antwoorden</div><p class="pf-klein">Zoals Metis ze gaf, met vier decimalen. De kansen hierboven zijn eerst op drie en dan op twee decimalen afgerond, dus het laatste cijfer kan één verschillen.</p>${antwoorden}`;
}

function clausulesHtml() {
  const x = P.clausulesMetis(S.opname, S.meetbaar);
  if (!x) return '<div class="card"><p>Deze opname heeft geen Metis-ronde per clausule.</p></div>';
  const am = P.afvallersMetis(S.opname);
  const lijst = P.filterClausules(x.clausules, S.clausuleFilter);
  const kaart = (c) => `<li id="cm-${E(c.id)}"><div class="pf-ph"><b>${E(c.nr)} ${E(c.titel)}</b> <span class="muted">${E(c.id)}</span></div>
${c.kansen.length ? `<dl class="pf-kansen">${c.kansen.map((k) => `<div${c.vlaggen.some((v) => v.code.endsWith(k.id)) ? ' class="vlag"' : ''}><dt>${E(k.id)}</dt><dd>${E(k.tekst)}</dd></div>`).join('')}</dl>` : `<p class="pf-klein">${E(c.reden ?? '')}</p>`}
${vlagWaarschuwingen(c.vlaggen)}
${c.spoor ? det(`mc:${c.id}`, 'Metis-aanroep: tekst, vragen en antwoorden', metisAanroepHtml(c.spoor)) : ''}</li>`;
  return `<div class="card"><div class="ch">Clausules volgens Metis</div>
<p class="cs">${wieChip('metis')} Per gekozen clausule vier kansen op een ja/nee-vraag: toetsbaar, maas, uitsluiting en relevant. Bij toetsbaar en relevant is laag een waarschuwing, bij maas en uitsluiting hoog.</p>
<p class="note"><b>Metis verandert niets.</b> De selectie en de tekst van elke clausule blijven gelijk; ${wieChip('ambtenaar')} beslist. De kansen zijn niet gekalibreerd en gaan uit van de voorgestelde waarden van de opname.</p>
${x.reden ? `<p class="pf-fout">Metis niet gedraaid: ${E(x.reden)}</p>` : ''}
<div class="pf-chips" id="pf-pervlag">${x.perVlag.map((v) => chip(`${v.aantal} ${v.label}`, v.aantal ? 'warn' : '')).join('')}<span class="pf-klein">${x.gevlagd} van de ${x.totaal} clausules gevlagd; een clausule kan meer dan één vlag hebben.</span></div>
${det('cm:regels', 'Wanneer komt er een vlag?', `<ul class="pf-lijst">${x.perVlag.map((v) => `<li><b>${E(v.label)}</b>: ${E(v.regel)}</li>`).join('')}</ul>`)}
${am.beschikbaar ? `<p class="pf-klein">Ook de afgevallen clausules: ${am.mogelijkGemist} mogelijk gemist volgens Metis. Zie <a href="${maakHash(S.casus, 'overzicht')}">Overzicht, Selectie</a>.</p>` : ''}
<div class="pf-chips" id="pf-clausulefilter"><span class="seg-c" role="group" aria-label="Filter clausules">${filterKnop('clf', 'alle', `Alle (${x.totaal})`, S.clausuleFilter)}${filterKnop('clf', 'gevlagd', `Alleen gevlagd (${x.gevlagd})`, S.clausuleFilter)}</span></div>
<ol class="pf-pve">${lijst.map(kaart).join('')}</ol></div>`;
}

// ---------------------------------------------------------------------------------------------
// PvE-voorbeeld

/** Eén SEAL-eis in het PvE-voorbeeld: compacter dan op het tabblad SEAL-eisen (geen koppeling, geen Metis). */
function pveSealEisHtml(e) {
  const s = SE.schaalWeergave(e.schaal);
  const bronnen = SE.bronnenSamen(e.bronnen);
  const cel = (label, inhoud) => `<td data-l="${E(label)}"><div>${inhoud}</div></td>`;
  const bewijs = (b) => (b ? `${E(b.tekst)}<span class="rk">sterkte ${E(b.sterkte)} van 5: ${E(b.sterkteNaam)}</span>` : '<span class="muted">–</span>');
  const extra = (r, i) => `${r.citaten.map((c) => `<blockquote class="quote">${E(c)}</blockquote>`).join('')}${(e.schaal[i].openPlekken ?? []).map((p) => `<span class="rk">Nog in te vullen: ${E(SE.openPlekTekst(p))}</span>`).join('')}`;
  const rij = (r, i) => `<tr>${cel('Niveau', E(r.niveau))}${cel('Omschrijving', `${E(r.naam)}${extra(r, i)}`)}${s.metPunten ? cel('Punten', r.punten === null ? '<span class="muted">–</span>' : E(getalKort(r.punten))) : ''}${cel('Status', E(r.status))}${s.metBewijs ? cel('Bewijs', bewijs(r.bewijs)) : ''}</tr>`;
  const tabel = `<div class="tw"><table class="st pf-vgl"><thead><tr><th scope="col">Niveau</th><th scope="col">Omschrijving</th>${s.metPunten ? '<th scope="col">Punten</th>' : ''}<th scope="col">Status</th>${s.metBewijs ? '<th scope="col">Bewijs</th>' : ''}</tr></thead><tbody>${s.rijen.map(rij).join('')}</tbody></table></div>`;
  const schaal = e.vorm === 'gunningscriterium' ? tabel : heeftScorendeNiveaus(e) ? det(`pses:${e.id}`, 'Schaal en punten boven het minimum', tabel) : '';
  return `<li class="pf-seis">
<p class="pf-ph">${chip(...(SE.VORM_CHIP[e.vorm] ?? [e.vorm]))} <b>${E(SE.eisNaam(e))}</b></p>
<p>${E(e.tekst)}</p>
${kv([
    ['Toets', E(e.toets)],
    ['Bewijs', `${E(e.bewijs.tekst)}<span class="rk">sterkte ${E(e.bewijs.sterkte)} van 5: ${E(e.bewijs.sterkteNaam)}</span>`],
    ['Moment', E(e.moment)],
    ...(e.vervolg ? [['Vervolg', E(e.vervolg)]] : []),
    ...(e.openPlekken?.length ? [['Nog in te vullen', e.openPlekken.map((p) => `<span class="rk">${E(SE.openPlekTekst(p))}</span>`).join('')]] : []),
    ['Zekerheid volgens regel', `${E(e.zekerheid.waarde)}%`],
  ])}
${e.waarschuwingen.map((w) => `<p class="pf-waarschuwing" role="note">⚠ ${E(w)}</p>`).join('')}
${schaal}
${det(`pseb:${e.id}`, `Bronnen (${bronnen.length})`, `<ul class="pf-lijst">${bronnen.map((b) => `<li><b>${E(sealBronTitel(b.bronId))}</b> <span class="muted">${E(b.rollen.join('; '))}</span><blockquote class="quote">${E(b.citaat)}</blockquote></li>`).join('')}</ul>`)}
</li>`;
}

function pveSealDoelHtml(d) {
  const delen = P.pveSealDelen(d.eisen);
  const x = SE.doelExtra(d);
  const [min, gun] = delen.map((deel) => deel.eisen.length);
  const kop = `<span class="pf-kn">${E(d.sov)} · ${E(d.nl)}</span>${chip(`SEAL-${d.niveau}${d.streef > d.niveau ? ` · streef SEAL-${d.streef}` : ''}`)}${d.eisen.length ? `${chip(`${min} minimum`, min ? 'bad' : '')}${chip(`${gun} gunning`, gun ? 'acc' : '')}` : chip('geen eis', 'warn')}`;
  const citaat = (tekst, bronId) => `<blockquote class="quote">${E(tekst)}<cite>${E(sealBronTitel(bronId))}</cite></blockquote>`;
  const body = `<div class="pf-kb">
${x.weging ? `<p><b>Weging in de CSF: ${E(SE.procentTekst(x.weging.waarde))}%</b></p>${x.weging.citaat ? citaat(x.weging.citaat, x.weging.bronId) : ''}` : ''}
${x.onvolledig.map((c) => `<p class="pf-onvolledig">${chip(c.label, 'warn')}</p>${citaat(c.tekst, c.bronId)}`).join('')}
${d.geenEisReden ? `<p class="note"><b>Geen eis.</b> ${E(d.geenEisReden)}</p>` : delen.map((deel) => `<h4 class="sh4 pf-kopje">${E(deel.titel)} (${deel.eisen.length})</h4>${deel.eisen.length ? `<ul class="pf-sealpve">${deel.eisen.map(pveSealEisHtml).join('')}</ul>` : '<p class="muted">Geen bij dit doel.</p>'}`).join('')}
${d.nietGevraagd.length ? `<h4 class="sh4 pf-kopje">Niet gevraagd (${d.nietGevraagd.length})</h4><ul class="pf-lijst">${d.nietGevraagd.map((n) => `<li><b>${E(n.titel)}</b><span class="rk">${E(n.reden)}</span></li>`).join('')}</ul>` : ''}
</div>`;
  return `<article class="pf-kaart">${det(`pse:${d.sov}`, kop, body, 'pf-k')}</article>`;
}

/** De SEAL-eisen zoals ze in het PvE-model staan (live uit het profiel). */
function pveSealHtml(pve) {
  const u = pve.sealEisen;
  const kop = '<div class="card" id="pf-pve-seal"><div class="trb"><h3>SEAL-eisen in het PvE</h3>';
  if (!u) return `${kop}</div><p class="cs">${E(pve.sealEisenReden)}</p></div>`;
  const t = u.telling;
  return `${kop}<span><button type="button" class="btn" data-act="alles" data-pre="pse:" data-aan="1">Alles uitklappen</button> <button type="button" class="btn" data-act="alles" data-pre="pse:" data-aan="0">Alles inklappen</button></span></div>
<p class="cs">${chip('concept, nog goed te keuren', 'warn')} ${wieChip('regel')} ${E(t.eisen)} eisen uit het huidige profiel: ${E(t.minimumeisen)} minimumeisen en ${E(t.gunningscriteria)} gunningscriteria. Past u op het Overzicht een niveau aan, dan verandert dit mee. De Markdown-export bevat het volledige hoofdstuk met de vaste regels.</p>
<div class="pf-kaarten">${SE.sealGroepen(u).map(pveSealDoelHtml).join('')}</div></div>`;
}

function pveHtml() {
  const pve = kern.maakMeetbaarPve(S.meetbaar);
  const w = P.pveWeergave(pve);
  const m = pve.meta;
  const lijst = S.pveFilter === 'open' ? w.filter((c) => c.plekken.length) : w;
  const plekKlasse = (p) => (p.ingevuld ? (p.label === 'aangepast door ambtenaar' ? 'pf-m-aan' : 'pf-m-in') : p.wie === 'ambtenaar' && p.herkomst ? 'pf-m-vs' : 'pf-m-open');
  const lid = (l) => l.delen.map((d) => (d.plek ? `<mark class="${plekKlasse(d.plek)}" title="${E(d.plek.ingevuld ? `${d.plek.label ?? ''} ${d.plek.herkomst ?? ''}`.trim() : `in te vullen door ${d.plek.wie}`)}">${E(d.t)}</mark>` : E(d.t))).join('');
  return `<div class="stack"><div class="card"><div class="trb"><h3>PvE-voorbeeld (${m.aantalClausules} clausules)</h3><span class="pf-knoppen"><button type="button" class="btn" data-act="dl" data-f="csv">CSV</button><button type="button" class="btn" data-act="dl" data-f="md">Markdown</button><button type="button" class="btn" data-act="dl" data-f="json">JSON</button></span></div>
<p class="cs">Gemaakt in uw browser met <code>maakMeetbaarPve</code> uit de kern, op de opname plus uw beoordelingen. Open plekken: ${m.openPlekken.ingevuld} van ${m.openPlekken.totaal} ingevuld, ${m.openPlekken.open} nog open. Voorstellen: ${m.voorstellen.akkoord} akkoord, ${m.voorstellen.andereWaarde} aangepast, ${m.voorstellen.afgewezen} afgewezen, ${m.voorstellen.open} nog niet beoordeeld. De Markdown- en CSV-export bevatten geen Metis-signalen; de JSON is volledig en bevat ze wel. De CSV is voor inschrijvers. Haal uit de Markdown eerst de vaste regels, zekerheid en waarschuwingen van de SEAL-eisen; die zijn voor de inkoper. De SEAL-eisen staan onder de clausules.</p>
<div class="pf-chips"><span class="pf-lg"><mark class="pf-m-in">waarde</mark> ingevuld</span><span class="pf-lg"><mark class="pf-m-aan">waarde</mark> aangepast door ambtenaar</span><span class="pf-lg"><mark class="pf-m-vs">[voorstel]</mark> nog te beoordelen</span><span class="pf-lg"><mark class="pf-m-open">[open]</mark> nog in te vullen</span>
<span class="seg-c" role="group" aria-label="Filter"><button type="button" data-act="pvef" data-v="alle" aria-pressed="${S.pveFilter === 'alle'}">Alle clausules</button><button type="button" data-act="pvef" data-v="open" aria-pressed="${S.pveFilter === 'open'}">Alleen met open plekken</button></span></div>
<p class="note">${E(pve.disclaimer)}</p>
<ol class="pf-pve">${lijst.map((c) => `<li><div class="pf-ph"><b>${E(c.nr)} ${E(c.titel)}</b> ${chip(c.soortRegel)} ${chip(`moment: ${c.moment}`)} ${c.sov.length ? chip(`${c.sov.join(', ')} (${c.vorm ?? 'vorm onbekend'})`, 'acc') : chip('geen SOV-doel')}</div>
<ol class="pf-leden">${c.leden.map((l) => `<li>${lid(l)}</li>`).join('')}</ol>
${kv([
    ['Bewijs', E(c.bewijs)],
    ...(P.pveSignalen(c.plekken).length ? [['Zekerheid en Metis (alleen voor de ambtenaar; niet in Markdown en CSV voor inschrijvers)', P.pveSignalen(c.plekken, S.meetbaar.voorstellen).map((x) => `<span class="rk">${E(x.naam)}: ${E(x.tekst)}</span>`).join('')]] : []),
    ...(c.metisVlaggen?.length ? [['Metis-vlaggen bij de clausule (alleen voor de ambtenaar; niet in Markdown en CSV voor inschrijvers)', vlagWaarschuwingen(c.metisVlaggen)]] : []),
    ...(c.plekken.filter((p) => !p.ingevuld).length ? [['Nog in te vullen', c.plekken.filter((p) => !p.ingevuld).map((p) => `${E(p.label || p.soort)}: <b>${E(p.wie)}</b>`).join('; ')]] : []),
    ...(c.bronnen.length ? [['Bron van de waarde', c.bronnen.map((b) => `${E(P.bronNaam(b))}<span class="rk">"${E(b.citaat)}"</span>`).join('')]] : []),
    ...(c.bronClausule ? [['Bron van de clausule', `${E(c.bronClausule)} <span class="muted">(Octavian; niet de bron van de waarde)</span>`]] : []),
  ])}</li>`).join('')}</ol></div>
${pveSealHtml(pve)}</div>`;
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

function ketenHtml(keten) {
  return `<ol class="pf-keten">${keten.map((s) => `<li><span class="pf-st">${E(s.stap)}</span>${wieChip(s.wie)}<span class="pf-tx">${E(s.tekst)}${s.detail ? `<span class="rk">${E(s.detail)}</span>` : ''}</span></li>`).join('')}</ol>`;
}

function boomHtml() {
  const b = P.boomModel(S.opname, S.meetbaar);
  const s = b.selectie;
  const afv = det('b:afv', `<span class="pf-bt">${s.afgevallen} afgevallen</span>${wieChip('regel')}<span class="muted">elk met regel en reden</span>`, `<ul class="pf-boom">${s.afvallers.map((a) => `<li>${det(`b:afv:${a.regel}`, `<span class="pf-bt">${E(a.regel)}</span> <span class="muted">${a.aantal}</span>`, `<ul class="pf-boom">${a.redenen.flatMap((r) => r.items.map((x) => `<li class="pf-blad">${E(x.titel)} <span class="muted">${E(x.id)}</span><span class="rk">${E(r.reden)}</span>${P.afvallerStap(x) ? ketenHtml([P.afvallerStap(x)]) : ''}</li>`)).join('')}</ul>`, 'pf-bd')}</li>`).join('')}</ul>`, 'pf-bd');
  const clausule = (c) => {
    const kop = `<span class="pf-bt">${E(c.nr)} ${E(c.titel)}</span>${c.plekken.length ? chip(`${c.plekken.length} open plek${c.plekken.length === 1 ? '' : 'ken'}`, 'acc') : chip('geen open plek')}${c.vaag.length ? chip(`${c.vaag.length} vage term`, 'warn') : ''}${c.gevlagd ? vlagChip(`Metis: ${c.gevlagd} vlag${c.gevlagd === 1 ? '' : 'gen'}`) : ''}`;
    const vaag = c.vaag.map((v) => `<li class="pf-blad">${wieChip('code')} vage term "${E(v.term)}" in lid ${v.lid + 1}: alleen gemarkeerd, niet ingevuld<span class="rk">${E(v.context)}</span></li>`).join('');
    const plekken = c.plekken.map((p) => `<li>${det(`b:p:${c.id}#${p.nr}`, `<span class="pf-bt">#${E(p.nr)} ${E(p.label || '(geen label)')}</span>${chip(P.SOORT_LABEL[p.soort] ?? p.soort)}${chip(UITKOMST[p.uitkomst.soort]?.[0] ?? p.uitkomst.soort, UITKOMST[p.uitkomst.soort]?.[1] ?? '')}`, ketenHtml(p.keten), 'pf-bd')}</li>`).join('');
    const leeg = c.plekken.length ? '' : `<li class="pf-blad">${wieChip('code')} geen open plek: de tekst gaat ongewijzigd naar het PvE (alleen variabelen zoals {{opdrachtgever}} worden ingevuld)</li>`;
    return `<li>${det(`b:c:${c.id}`, kop, `<p class="pf-klein">${E(c.soortRegel)}${c.sov.length ? ` · ${E(c.sov.join(', '))}` : ''} · ${E(c.id)}</p><ul class="pf-boom">${leeg}${vaag}${plekken}${c.metisStap ? `<li class="pf-blad">${ketenHtml([c.metisStap])}</li>` : ''}</ul>`, 'pf-bd')}</li>`;
  };
  return `<div class="card"><div class="trb"><h3>Redeneerboom op de opname</h3><span><button type="button" class="btn" data-act="alles" data-pre="b:" data-aan="1">Alles uitklappen</button> <button type="button" class="btn" data-act="alles" data-pre="b:" data-aan="0">Alles inklappen</button></span></div>
<p class="cs">De keten per open plek: clausule → open plek → soort (regel) → grootheid (regel) → passages (BM25, met bron) → voorstel (GreenPT) → controles (code) → zekerheid (regel) → kans dat de waarde past (Metis, alleen een signaal) → oordeel (ambtenaar, live uit uw beoordelingen). Elke clausule en elke open plek staat erin, ook als hij open blijft.${S.meetbaar.metisClausules ? ' Per gekozen clausule staat er daarnaast een Metis-stap met vier kansen en de vlaggen.' : ''}</p>
<div class="lgrow"><span class="lb">Wie deed de stap:</span>${Object.keys(P.WIE).map(wieChip).join('')}</div>
<ul class="pf-boom pf-wortel"><li><div class="pf-bkop"><span class="pf-bt">Bibliotheek: ${s.bibliotheek} clausules</span>${wieChip('regel')}<span class="muted">selectie: ${E(s.bron ?? 'selecteer.py')}</span></div>
<ul class="pf-boom"><li>${afv}</li><li>${det('b:gek', `<span class="pf-bt">${s.gekozen} gekozen</span>${chip(`${b.aantalPlekken} open plekken`, 'acc')}`, `<ul class="pf-boom">${b.clausules.map(clausule).join('')}</ul>`, 'pf-bd')}</li></ul></li></ul></div>`;
}

// ---------------------------------------------------------------------------------------------
// Eisentrechter

function trechterHtml() {
  const t = P.trechter(S.opname, S.meetbaar);
  const max = Math.max(...t.map((s) => s.n), 1);
  return `<div class="card"><div class="ch">Eisentrechter op de opname</div><p class="cs">Elk aantal is berekend uit de opname; de laatste stap uit uw beoordelingen in deze browser. De eenheid verandert onderweg (clausules, open plekken, voorstellen), dus de balken zijn geen percentages van één geheel.</p>
<ol class="pf-tr">${t.map((s) => `<li${s.live ? ' class="live"' : ''}><div class="pf-trn"><b>${getal(s.n)}</b> <span>${E(s.eenheid)}</span></div><div class="pf-trb"><span class="pf-trbar"><i style="width:${(100 * s.n) / max}%${s.n ? ';min-width:3px' : ''}"></i></span><p>${E(s.label)} ${wieChip(s.wie)}${s.live ? ` ${chip('live', 'acc')}` : ''}</p>${s.detail ? `<p class="pf-klein">${E(s.detail)}</p>` : ''}</div></li>`).join('')}</ol></div>`;
}

// ---------------------------------------------------------------------------------------------
// Eerlijkheid en wat ontbreekt nog

function eerlijkHtml() {
  const o = P.ontbreekt(S.opname, S.meetbaar);
  const da = S.meetbaar.voorstellen.find((v) => v.grootheid === 'overgangsperiode-sanctie' && isDataAct25(v.bron) && v.waarde);
  const voorbeeld = da ? `<p>Voorbeeld uit deze opname: "<b>${E(da.waarde)}</b>" uit de Data Act (${E(da.bron.plaats)}) krijgt <b>${E(da.zekerheid)}%</b>, omdat de bron een wettekst is.${da.metis ? ` Metis geeft een kans van <b>${E(P.kansTekst(da.metis.kans))}</b> dat de waarde hier past${da.metis.kansen.length === 1 ? ' (één kandidaat, dus niet te vergelijken met kansen uit een lijst met alternatieven)' : ''}.` : ''} Die bepaling gaat over overstappen wanneer dat technisch niet haalbaar is, niet over sancties. De waarde komt toch in de clausule over sancties of blokkades (${E(da.gebruiktIn.map((g) => g.clausuleId).join(', '))}). Dit is precies wat de ambtenaar moet beoordelen.</p><blockquote class="quote">${mark(P.markeer(da.citaat, da.waarde))}<cite>${E(P.bronNaam(da.bron))}</cite></blockquote>` : '';
  const lijst = (items, f) => (items.length ? `<ul class="pf-lijst">${items.map(f).join('')}</ul>` : '<p class="muted">Geen.</p>');
  const me = o.metis;
  const metisKaart = me ? `<div class="card" id="pf-metis-eerlijk"><div class="ch">Metis-kansen: wat ze wel en niet zeggen</div><p class="cs">Zekerheid volgens regel gaat over hoe sterk de bron is; de kans volgens Metis over of de waarde bij de open plek past.</p>
${lijst(me.punten, (x) => `<li>${E(x)}</li>`)}
<div class="sh4">Gevlagd in deze opname (${me.voorbeelden.length})</div>${lijst(me.voorbeelden, (x) => `<li><b>${E(x.naam)}</b>: "${E(x.waarde)}", zekerheid ${E(x.zekerheid)}% volgens regel, kans volgens Metis ${E(x.kans?.tekst)}${x.uitleg.map((u) => `<span class="rk">${E(u)}</span>`).join('')}${x.eneKandidaat ? '<span class="rk">Eén kandidaat: deze kans is niet te vergelijken met een kans uit een lijst met alternatieven.</span>' : ''}</li>`)}</div>` : '';
  const mc = o.metisClausules;
  const clausuleKaart = mc ? `<div class="card" id="pf-metis-clausules-eerlijk"><div class="ch">Metis per clausule: wat het wel en niet zegt</div>${lijst(mc, (x) => `<li>${E(x)}</li>`)}</div>` : '';
  return `<div class="stack"><div class="card"><div class="ch">De zekerheid zegt hoe sterk de soort bron is, niet of de waarde past</div><p class="cs">Zekerheid volgens regel: wettekst 95%, norm of handreiking 85%, document van de inkoper 80%, precedent 70% of 55%, waarde niet letterlijk in het citaat hoogstens 30%, geen bron 0%. Geen gekalibreerde kans.</p>${voorbeeld}</div>
${metisKaart}
${clausuleKaart}
<div class="card"><div class="ch">Wat ontbreekt nog</div>
<div class="sh4">Grootheden zonder waarde (${o.geenWaarde.length})</div>${lijst(o.geenWaarde, (x) => `<li><b>${E(x.naam)}</b>: de ambtenaar vult in<span class="rk">Reden van het model: ${E(x.reden)}</span></li>`)}
<div class="sh4">Plekken waar de eenheid niet past (${o.eenheidPastNiet.length})</div>${lijst(o.eenheidPastNiet, (x) => `<li>${E(x.titel)} (${E(x.label)})<span class="rk">${E(x.reden)}</span></li>`)}
<div class="sh4">Vage termen (${o.vaag.length}): alleen gemeld, niet ingevuld</div>${lijst(o.vaag, (x) => `<li>"${E(x.term)}" in ${E(x.clausuleId)}, lid ${x.lid + 1}<span class="rk">${E(x.context)}</span></li>`)}
<div class="sh4">Dekking van WET: alleen een vaste lijst uit wet.js</div>${lijst(o.dekking, (x) => `<li>${chip(x.status, x.status === 'gedekt' ? 'ok' : 'bad')} ${E(x.titel)} <span class="muted">(${E([x.bron?.titel ?? x.bron?.bronId, x.bron?.plaats].filter(Boolean).join(', '))})</span>${x.toelichting ? `<span class="rk">${E(x.toelichting)}</span>` : ''}</li>`)}
<p class="pf-klein">Alleen de wettelijke ondergrenzen die wet.js kent, worden gecontroleerd. Een plicht die daar niet in staat, ziet het systeem niet.</p>
<div class="sh4">Beleidskeuzes zonder voorbeeld (${o.beleidskeuzes.length})</div>${lijst(o.beleidskeuzes, (x) => `<li>${E(x.titel)}: ${E(x.label)}<span class="rk">${E(x.toelichting)} Het systeem zoekt (nog) geen voorbeeld met citaat.</span></li>`)}
<div class="sh4">Bewijsregels zijn grof</div><p>Bewijs en bewijsmoment komen uit een kleine regeltabel per onderwerp, niet per clausule. Zo vaak komt elke regel voor in de ${S.meetbaar.clausules.length} clausules:</p>${lijst(o.bewijsregels, (x) => `<li><b>${E(x.regel)}</b>: ${x.aantal}</li>`)}
<div class="sh4">Niveau</div><p>${S.meetbaar.profiel?.['SOV-1']?.bepaling ? `Het niveau komt uit de voorlopige matrix K×D (herkomst: ${E(o.profielHerkomst.join(', '))}); de invoer K en D is een aanname van het team. Alle acht doelen krijgen hetzelfde niveau: een verschil per doel (formule v3) staat nog niet op main.` : `Het profiel is een aanname per casus (herkomst: ${E(o.profielHerkomst.join(', '))}). Deze casus heeft geen invoer voor de matrix K×D.`}</p>
</div></div>`;
}

// ---------------------------------------------------------------------------------------------
// Wat verschilt en waarom (alleen als er twee opnames zijn)

const jaNee = (x) => (x === true ? 'ja' : x === false ? 'nee' : null);
const VERSCHIL_CHIP = { gelijk: ['zelfde waarde', 'ok'], anders: ['andere waarde', 'warn'], 'zonder-waarde': ['waarde ontbreekt', ''] };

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
    return `<tr${x === y ? '' : ' class="pf-anders"'}><td data-l="Kenmerk"><div>${E(naam)}</div></td><td data-l="${E(ca.titel)}"><div>${E(x)}</div></td><td data-l="${E(cb.titel)}"><div>${E(y)}</div></td></tr>`;
  }).join('');
  return `<div class="tw"><table class="st pf-vgl"><thead><tr><th scope="col">Kenmerk</th><th scope="col">${E(ca.titel)}</th><th scope="col">${E(cb.titel)}</th></tr></thead><tbody>${tr}</tbody></table></div>
<p class="pf-klein">Gemarkeerde regels verschillen. De korte scope-omschrijving staat in het register van deze pagina; de rest komt uit de opnames.</p>`;
}

function alleenHtml(kant, hier, daar, key) {
  const groepen = kant.groepen.map((g) => det(`${key}:${g.regel}`, `${E(g.regel ?? 'Geen regel bekend')} · ${E(g.uitleg)}: ${g.clausules.length}`, `<ul class="pf-lijst">${g.clausules.map((c) => `<li><b>${E(c.titel)}</b> <span class="muted">${E(c.id)}</span><span class="rk">${E(daar.titel)}: ${c.regel ? `${E(c.regel)}. ` : ''}${E(c.reden)}</span></li>`).join('')}</ul>`)).join('');
  return `<div><div class="sh4">Wel in ${E(hier.titel)}, niet in ${E(daar.titel)} (${kant.aantal})</div>${groepen || '<p class="muted">Geen.</p>'}</div>`;
}

function kandidaatCel(k, c) {
  if (!k) return '<span class="muted">komt in deze casus niet voor</span>';
  if (!k.waarde) return `<span class="muted">geen waarde: ${E(P.STATUS_VOORSTEL[k.status] ?? k.status)}</span>`;
  return `<a href="${maakHash(c.id, 'kaarten')}" data-casus="${E(c.id)}" data-kaart="${E(k.voorstelId)}"><b>${E(k.waarde)}</b></a><span class="rk">${E(k.bron ?? 'onbekende bron')}</span><span class="rk">${E(k.bronSoort ?? 'soort onbekend')} · zekerheid ${E(k.zekerheid ?? 0)}% volgens regel</span>`;
}

function verschilHtml() {
  const [ca, cb] = paar();
  const v = P.vergelijk(ca.opname, cb.opname);
  const tel = (s) => v.grootheden.filter((g) => g.verschil === s).length;
  const uitslag = (g) => {
    if (VERSCHIL_CHIP[g.verschil]) return chip(...VERSCHIL_CHIP[g.verschil]);
    const c = g.verschil === 'alleen-a' ? ca : cb;
    return `${chip(`alleen ${c.titel}`, 'acc')}${g.waarom.map((w) => `<span class="rk">${w.regel ? `${E(w.regel)}: ` : ''}${E(w.titel)}. ${E(w.reden)}</span>`).join('')}`;
  };
  const rijen = v.grootheden.map((g) => `<tr><td data-l="Grootheid"><div><b>${E(g.naam)}</b></div></td><td data-l="${E(ca.titel)}"><div>${kandidaatCel(g.a, ca)}</div></td><td data-l="${E(cb.titel)}"><div>${kandidaatCel(g.b, cb)}</div></td><td data-l="Verschil"><div>${uitslag(g)}</div></td></tr>`).join('');
  return `<div class="stack"><div class="card"><div class="ch">Wat verschilt en waarom</div>
<p class="cs">${E(ca.titel)} naast ${E(cb.titel)}, berekend uit de twee opnames (zonder uw beoordelingen).</p>
${v.a.bibliotheek === v.b.bibliotheek ? '' : `<p class="pf-waarschuwing">⚠ Let op: de twee opnames gebruiken een verschillende bibliotheek (${v.a.bibliotheek} en ${v.b.bibliotheek} clausules).</p>`}
${profielVergelijkHtml(v, ca, cb)}</div>
${sealVergelijkHtml(ca, cb)}
<div class="card" id="pf-vgl-clausules"><div class="trb"><h3>Verschil in clausules</h3><span><button type="button" class="btn" data-act="alles" data-pre="v:" data-aan="1">Alles uitklappen</button> <button type="button" class="btn" data-act="alles" data-pre="v:" data-aan="0">Alles inklappen</button></span></div>
<p class="cs">${v.gedeeld} clausules zijn in beide casussen gekozen. Hieronder de rest, gegroepeerd op de ${wieChip('regel')} waarop de clausule in de andere casus afviel, met de reden.</p>
<div class="grid2">${alleenHtml(v.alleenA, ca, cb, 'v:a')}${alleenHtml(v.alleenB, cb, ca, 'v:b')}</div></div>
<div class="card"><div class="ch">Verschil in meetwaarden</div>
<p class="cs">Per grootheid de waarde, de bron en de zekerheid: ${tel('anders')} met een andere waarde, ${tel('gelijk')} gelijk, ${tel('zonder-waarde')} waar minstens één casus nog geen waarde heeft, ${tel('alleen-a')} alleen in ${E(ca.titel)}, ${tel('alleen-b')} alleen in ${E(cb.titel)}.</p>
<div class="tw"><table class="st pf-vgl"><thead><tr><th scope="col">Grootheid</th><th scope="col">${E(ca.titel)}</th><th scope="col">${E(cb.titel)}</th><th scope="col">Verschil</th></tr></thead><tbody>${rijen}</tbody></table></div></div></div>`;
}

// ---------------------------------------------------------------------------------------------
// Tekenen

const PANEEL = { overzicht: overzichtHtml, verschil: verschilHtml, seal: sealHtml, plekken: plekkenHtml, kaarten: kaartenHtml, clausules: clausulesHtml, pve: pveHtml, boom: boomHtml, trechter: trechterHtml, eerlijk: eerlijkHtml };

function keuzeHtml() {
  const STATUS = { ontbreekt: ['nog geen opname', 'warn'], fout: ['opname onleesbaar', 'bad'] };
  const knop = (c) => `<button type="button" class="pf-casusknop" data-casus="${E(c.id)}" aria-pressed="${c.id === S.casus}"><b>${E(c.titel)}</b><span>${E(c.scope)}</span>${STATUS[c.status] ? chip(...STATUS[c.status]) : ''}</button>`;
  const verschil = geladen().length > 1 && S.opname && S.tab !== 'verschil' ? '<button type="button" class="btn" data-tab="verschil">Wat verschilt en waarom →</button>' : '';
  return `<div class="pf-casussen" role="group" aria-label="Kies een casus">${S.casussen.map(knop).join('')}</div>${verschil}`;
}

/** De kop van de gekozen casus: wat er is afgespeeld, of waarom er niets te zien is. */
function casusHtml() {
  const c = huidigeCasus();
  if (c.status === 'ontbreekt') return `<div class="card"><div class="ch">Nog geen opname voor deze casus</div><p class="cs">${E(c.titel)} (${E(c.scope)}) is nog niet met de meetbaar-stroom gedraaid. Zodra de opname er staat, verschijnt ze hier.</p></div>`;
  if (c.status === 'fout') return `<div class="card"><div class="ch">De opname kon niet worden geladen</div><p class="cs">${E(c.titel)}: ${E(c.reden)}</p></div>`;
  const f = P.feiten(S.opname);
  return `<p class="pf-intro">Een afgespeelde opname van de meetbaar-stroom op de casus "${E(f.casus)}" (${E(f.organisatie ?? 'organisatie onbekend')}${f.voorbeeld ? ', een voorbeeld met zelfgekozen waarden' : ''}). Octavians vaste regels kozen de clausules; ons systeem vulde elke open meetwaarde met een waarde uit een letterlijk citaat, liet code dat controleren en gaf een zekerheid volgens regel.${f.metis ? ` Metis, een beslismodel van GreenPT, gaf per waarde een kans dat die bij de open plek past${S.meetbaar.metisClausules ? ' en per gekozen clausule vier kansen' : ''}${S.meetbaar.metisAfvallers ? ', en keek nog eens naar de afgevallen clausules' : ''}; dat is alleen een signaal.` : ''} U beslist als ambtenaar.</p>
<div class="note pf-geen-ai"><b>Er worden hier geen nieuwe AI-aanroepen gedaan.</b> Alles komt uit de opname van één ${f.mock ? 'mock-run' : 'echte run'} (${E(f.model ?? 'model onbekend')}, ${getal(f.aanroepen)} aanroepen)${f.metisRondes.length ? `, met daarnaast Metis, per ronde apart geteld: ${f.metisRondes.map((r) => `${getal(r.aanroepen)} aanroepen ${r.label} (ongeveer ${getal(r.invoerTokens)} tokens en ${getal(r.energieWh, 2)} Wh)`).join('; ')}; uw browser leest alleen de opgeslagen kansen` : ''}. Beoordelen, het niveau aanpassen en het PvE draaien in uw browser, met dezelfde code als de server (<code>kern/meetbaar.js</code>).</div>`;
}

function teken(anker) {
  const root = S.root;
  const oud = anker ? root.querySelector(anker) : null;
  const top = oud ? oud.getBoundingClientRect().top : null;
  root.querySelector('#pf-keuze').innerHTML = keuzeHtml();
  root.querySelector('#pf-casus').innerHTML = casusHtml();
  root.querySelector('#pf-status').outerHTML = S.opname ? statusBalk() : '<div id="pf-status" hidden></div>';
  root.querySelector('#pf-tabs').innerHTML = S.opname ? tabsHtml() : '';
  const paneel = root.querySelector('#pf-paneel');
  paneel.innerHTML = S.opname ? PANEEL[S.tab]() : '';
  paneel.hidden = !S.opname;
  if (S.opname) paneel.setAttribute('aria-labelledby', `pf-t-${S.tab}`);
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
  root.addEventListener('click', (e) => {
    const t = e.target.closest('[data-tab],[data-act],[data-kaart],[data-casus]');
    if (!t) return;
    if (t.dataset.tab) {
      const bovenDeTabs = t.closest('#pf-keuze'); // vóór het tekenen: daarna bestaat de knop niet meer
      kies(t.dataset.tab);
      schrijfHash();
      // De knop "Wat verschilt en waarom" verdwijnt bij het klikken: breng de gekozen tab in beeld.
      if (bovenDeTabs) root.querySelector('#pf-tabs').scrollIntoView({ block: 'start' });
      return;
    }
    if (t.dataset.kaart) {
      e.preventDefault();
      if (t.dataset.casus && t.dataset.casus !== S.casus) wisselCasus(t.dataset.casus);
      S.open.add(`k:${t.dataset.kaart}`);
      kies('kaarten');
      schrijfHash();
      root.querySelector(`#kaart-${t.dataset.kaart.replace(/[^a-z0-9-]/gi, '-')}`)?.scrollIntoView({ block: 'start' });
      return;
    }
    if (t.dataset.casus) {
      kies(S.tab, t.dataset.casus, '#pf-keuze');
      schrijfHash();
      root.querySelector(`.pf-casusknop[data-casus="${S.casus}"]`)?.focus({ preventScroll: true });
      return;
    }
    const id = t.dataset.id;
    const kaart = id ? `#kaart-${id.replace(/[^a-z0-9-]/gi, '-')}` : null;
    switch (t.dataset.act) {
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
          teken('#pf-status');
          setTimeout(() => {
            if (S.wisBevestig) {
              S.wisBevestig = false;
              teken('#pf-status');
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
        const aan = t.dataset.aan === '1';
        S.root.querySelectorAll(`#pf-paneel details[data-d^="${t.dataset.pre}"]`).forEach((d) => {
          d.open = aan;
          if (aan) S.open.add(d.dataset.d);
          else S.open.delete(d.dataset.d);
        });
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
      case 'sealf':
        S.sealFilter = t.dataset.v;
        teken('#pf-sealfilter');
        S.root.querySelector(`#pf-sealfilter [data-v="${S.sealFilter}"]`)?.focus({ preventScroll: true });
        break;
      case 'pvef':
        S.pveFilter = t.dataset.v;
        teken();
        break;
      default:
    }
  });
  // Alleen de gekozen tab zit in de tabvolgorde (tabindex 0): de andere zijn met de pijltjes, Home en End te kiezen.
  root.addEventListener('keydown', (e) => {
    const t = e.target.closest?.('.pf-tabs [role=tab]');
    if (!t) return;
    const tabs = tabsZichtbaar().map(([k]) => k);
    const i = tabs.indexOf(t.dataset.tab);
    const n = { ArrowRight: (i + 1) % tabs.length, ArrowLeft: (i - 1 + tabs.length) % tabs.length, Home: 0, End: tabs.length - 1 }[e.key];
    if (n === undefined) return;
    e.preventDefault();
    kies(tabs[n]);
    schrijfHash();
    root.querySelector(`#pf-t-${tabs[n]}`)?.focus();
  });
  root.addEventListener('submit', (e) => {
    const f = e.target.closest('form[data-form]');
    if (!f) return;
    e.preventDefault();
    const fd = new FormData(f);
    if (f.dataset.form === 'oordeel') {
      const id = f.dataset.id;
      voerUit({ type: 'oordeel', voorstelId: id, oordeel: f.dataset.oordeel, waarde: fd.get('waarde') ?? undefined, reden: String(fd.get('reden') ?? ''), door: door(), op: nu() }, `o:${id}`);
      teken(`#kaart-${id.replace(/[^a-z0-9-]/gi, '-')}`);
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
  const opnames = await laadOpnames(CASUSSEN, (url) => fetch(url), P.controleerOpname);
  // Opnames van vóór de matrix: de kern rekent het profiel opnieuw uit het kd-blok van de casus (vaste regel).
  S.casussen = opnames.map((c) => (c.status === 'ok' ? { ...c, opname: P.metMatrixProfiel(c.opname, c.kd, kern) } : c));
  const h = gevraagd();
  const { casus, tab } = kiesCasus(h);
  wisselCasus(casus);
  S.tab = geldigeTab(tab);
  root.innerHTML = `<div class="vh"><h2>Proef: casussen</h2><p>Kies een casus. Elke casus is een eigen opname van de meetbaar-stroom.</p></div>
<div id="pf-keuze"></div>
<div id="pf-casus"></div>
<div id="pf-status"></div>
<div id="pf-tabs"></div>
<div id="pf-paneel" role="tabpanel"></div>`;
  koppel();
  teken();
  if (h) schrijfHash();
  geladen().forEach(laadMetisVoor); // niet wachten: de pagina staat er al
  const hoofd = S.casussen.find((c) => c.id === HOOFDCASUS);
  if (hoofd?.status !== 'ok') return null;
  const cijfers = P.swimlaneCijfers(hoofd.opname);
  if (typeof zetSwimlane === 'function') zetSwimlane(cijfers);
  return cijfers;
}
