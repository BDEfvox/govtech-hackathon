// Prototype bronnen-eerst (voorheen Proeflab): speelt één opgenomen run af (bronnen-eerst). De pagina haalt alleen ./bronnen-eerst-hilversum-esb.json op
// en doet geen API-aanroepen. Alle getallen komen uit het bestand (zie lab-data.js); alleen uitleg staat vast in de tekst.
import * as L from './lab-data.js';

const nl = new Intl.NumberFormat('nl-NL');
const nl1 = new Intl.NumberFormat('nl-NL', { maximumFractionDigits: 1 });
const nl2 = new Intl.NumberFormat('nl-NL', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const nl3 = new Intl.NumberFormat('nl-NL', { minimumFractionDigits: 3, maximumFractionDigits: 3 });
const getal = (n) => nl.format(Math.round(n));
const sec = (ms) => (ms < 1000 ? `${nl.format(Math.round(ms))} ms` : `${nl1.format(ms / 1000)} s`);
const datum = (iso) => new Date(iso).toLocaleString('nl-NL', { dateStyle: 'long', timeStyle: 'short' });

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
const vul = (el, ...kinderen) => { el.replaceChildren(...kinderen.flat(Infinity).filter((x) => x != null && x !== false)); return el; };
/** Chip uit het thema; alleen afwijkingen krijgen een kleur ('warn' of 'bad'). */
const chip = (tekst, soort = '') => h('span', { class: soort ? `chip ${soort}` : 'chip' }, tekst);
const scrollbak = (naam, inhoud) => h('div', { class: 'scroll', tabindex: '0', role: 'region', 'aria-label': naam }, inhoud);
/** Uitklaprij uit het thema. `sleutel` onthoudt of de rij open staat als het onderdeel opnieuw wordt getekend. */
const rij = ({ sleutel, klas, open, kop }, ...inhoud) => h('details', { class: klas ? `rij ${klas}` : 'rij', 'data-k': sleutel, open }, h('summary', null, kop), h('div', { class: 'rij-b' }, inhoud));
const titelCel = (t) => h('span', { class: 'rij-t' }, t);
const gegeven = (t, klas) => h('span', { class: klas ? `rij-m ${klas}` : 'rij-m' }, t);
const uitleg = (kop, ...inhoud) => h('details', { class: 'uitleg', 'data-k': `uitleg:${kop}` }, h('summary', null, kop), h('div', { class: 'uitleg-b' }, inhoud));
const meta = (id, tekst) => { $(`#m-${id}`).textContent = tekst; };

/** Tekent `el` opnieuw en houdt open rijen open en de toetsenbordfocus op dezelfde knop of rij. */
function behoud(el, ...kinderen) {
  const open = new Map([...el.querySelectorAll('details[data-k]')].map((d) => [d.dataset.k, d.open]));
  const actief = el.contains(document.activeElement) ? document.activeElement : null;
  const sleutel = (x) => x?.dataset.f || (x?.tagName === 'SUMMARY' ? x.parentElement.dataset.k : null);
  const focus = sleutel(actief);
  vul(el, ...kinderen);
  for (const d of el.querySelectorAll('details[data-k]')) if (open.has(d.dataset.k)) d.open = open.get(d.dataset.k);
  if (focus) [...el.querySelectorAll('[data-f], summary')].find((x) => sleutel(x) === focus)?.focus({ preventScroll: true });
}

let D; // opname
const staat = { run: 0, zoek: '', aanleiding: '', regel: '', eis: null, maat: 'tokens' };
const run = () => D.runs[staat.run];

// ---------------------------------------------------------------- kop

function toonHero() {
  const r = run();
  vul($('#feiten'),
    ...[
      ['Casus', `${D.casus.naam}, ${D.casus.organisatie}`],
      ['SEAL in deze run', L.runLabel(r)],
      ['Model', `${r.model} (GreenPT)`],
      ['Opgenomen', datum(D.gemaakt)],
    ].flatMap(([k, v]) => [h('dt', null, k), h('dd', null, v)]));
  vul($('#opnamenoot'),
    h('p', null, h('strong', null, 'Afgespeelde opname van één echte run.'),
      ` Er worden geen nieuwe AI-aanroepen gedaan. Wat u ziet is eerder vastgelegd met het model ${r.model} op ${datum(D.gemaakt)}${D.mock ? ' (let op: dit is een mock-opname, geen echt model)' : ''}.`));
  if (D.mock) vul($('#opnameregel'), chip('mock-opname, geen echt model', 'warn'));
}

function bouwSchakel() {
  const knoppen = $('#schakelknoppen');
  behoud(knoppen, D.runs.map((r, i) => h('button', {
    type: 'button', 'aria-pressed': String(i === staat.run), 'data-f': `run:${i}`,
    onclick: () => { staat.run = i; staat.regel = ''; toonAlles(); },
  }, L.runLabel(r))));
  $('#schakel').hidden = false;
}

// ---------------------------------------------------------------- 1. het idee

function toonIdee() {
  const r = run();
  const c = L.runCijfers(r);
  // door: wie het werk doet (script of vaste regel, chat-model, Metis of mens); bepaalt de kleur van het cijfer
  const stappen = [
    { door: 'mens', kort: 'Inkoper', wie: 'Inkoper', titel: 'Invoer: FUNC en SEAL', badge: 'beslist', tekst: 'De inkoper vult in wat de dienst moet doen (leveringsmodel, gegevens, schaal, omschrijving). In deze opname is het SEAL-niveau ook invoer, overgenomen uit de aanbesteding. In het doelsysteem bepalen vaste regels het niveau per SOV-doel.', cijfers: [[L.profielRijen(r.profiel).length, 'velden ingevuld']], rechts: [`${L.profielRijen(r.profiel).length} velden`] },
    { door: 'script', kort: 'Regels', wie: 'Regels', titel: 'Welke bronnen gelden', badge: 'vaste regel, 100% herleidbaar', tekst: 'Regels van ons bepalen uit SEAL, FUNC en WET welke bronnen gelden. De regel zelf is geen bron.', cijfers: [[c.regels, 'regels toegepast'], [c.bronnen, 'bronnen']], rechts: [`${getal(c.bronnen)} bronnen`] },
    { door: 'script', kort: 'Zoeken', wie: 'Zoeken', titel: 'Passages ophalen', badge: 'geen AI', tekst: 'Alleen in de normbronnen. Eerdere aanbestedingen zijn uitgesloten als bron.', cijfers: [[c.passages, 'passages']], rechts: [`${getal(c.passages)} passages`] },
    { door: 'model', kort: 'Chat-model', wie: 'Chat-model', titel: 'Eisen opstellen', badge: 'stelt voor', tekst: 'Het model schrijft eisen uitsluitend uit de gegeven passages en geeft per eis een letterlijk citaat.', cijfers: [[c.eisen, 'eisen opgesteld'], [c.aanroepen, 'aanroepen']], rechts: [`${getal(c.eisen)} eisen`] },
    { door: 'script', kort: 'Code', wie: 'Controle (onze code)', titel: 'Citaat en WET controleren', badge: 'vaste code', tekst: 'Elk citaat moet woord voor woord in de passage staan. Op elke eis draaien WET-controles.', cijfers: [[c.citatenGeaccepteerd, 'citaten geaccepteerd'], [c.citatenAfgewezen, 'afgewezen', c.citatenAfgewezen ? 'bad' : ''], [c.wetVlaggen, 'WET-vlaggen', c.wetVlaggen ? 'warn' : '']], rechts: c.citatenAfgewezen ? [`${getal(c.citatenAfgewezen)} afgewezen`, 'bad'] : c.wetVlaggen ? [`${getal(c.wetVlaggen)} WET-vlaggen`, 'warn'] : [`${getal(c.citatenGeaccepteerd)} citaten`] },
    { door: 'metis', kort: 'Metis', wie: 'Metis (beslismodel)', titel: 'Score per keuze', badge: 'geeft een kans', tag: 'nog niet in deze run', tekst: 'Het percentage dat een keuze klopt, zodat de ambtenaar de zwakke eerst controleert.', cijfers: [], rechts: ['nog niet', 'warn'] },
    { door: 'mens', kort: 'Ambtenaar', wie: 'Ambtenaar', titel: 'Controleren en beslissen', badge: 'beslist', tekst: 'De ambtenaar loopt elke stap na en keurt goed, past aan of wijst af. De opname bevat nog geen beoordelingen.', cijfers: [[c.openEisen, 'eisen open', 'warn']], rechts: [`${getal(c.openEisen)} open`, 'warn'] },
  ];
  behoud($('#stappen'), stappen.map((s, i) => h('li', { class: `door-${s.door}` },
    rij({ sleutel: `stap:${i}`, klas: 'stap-rij', kop: [h('span', { class: 'punt' }, String(i + 1)), titelCel(s.titel), gegeven(s.kort, 'wie'), gegeven(...s.rechts)] },
      h('div', { class: 'chips' }, chip(s.wie), chip(s.badge), s.tag && chip(s.tag, 'warn')),
      h('p', null, s.tekst),
      s.cijfers.length ? h('ul', { class: 'cijfers' }, s.cijfers.map(([n, t, k]) => h('li', { class: k || null }, h('b', null, getal(n)), ' ', t))) : null))));
  vul($('#stelling'),
    h('p', null, h('strong', null, 'De AI kiest niet welke bronnen gelden: regels kiezen, de code controleert de citaten, de ambtenaar beslist. Let op: in dit prototype kiest het model nog wel de soort van elke eis (knock-out, wens) en het aantal eisen.')),
    h('p', null, h('strong', null, 'Nog niet in deze run. '), 'Functionele eisen (wat de dienst moet kunnen) worden straks opgesteld uit FUNC plus bronnen als GEMMA. In deze run komen alle eisen uit SEAL-, FUNC- en WET-regels met normbronnen.'));
  meta('idee', `${stappen.length} stappen`);
}

// ---------------------------------------------------------------- 2. invoer

function toonInvoer() {
  const r = run();
  const rijen = L.profielRijen(r.profiel);
  const beperkingen = L.beperkingenVanRun(r);
  const bm = L.buitenModel(D);
  behoud($('#invoerinhoud'),
    scrollbak('FUNC en SEAL', h('table', { class: 'tabel' },
      h('thead', null, h('tr', null, h('th', null, 'Veld'), h('th', null, 'Waarde'), h('th', null, 'Soort'))),
      h('tbody', null, rijen.map((x) => h('tr', null, h('th', { scope: 'row' }, x.label), h('td', null, x.waarde), h('td', null, chip(x.soort))))))),
    uitleg('Herkomst van de velden',
      h('p', null, 'De inkoper levert dit. Het is de ongewijzigde invoer (profiel) van deze run.'),
      h('p', null, h('strong', null, 'Waar komt het SEAL-niveau vandaan? '), r.sealHerkomst)),
    h('div', { class: 'rijen' },
      rij({ sleutel: 'wet', kop: [titelCel('WET: grenzen van het systeem'), gegeven(`${beperkingen.length} beperkingen`)] },
        h('p', { class: 'stil' }, `Dit blok stond letterlijk in de opdracht aan het model (${beperkingen.length} beperkingen, onder "BEPERKINGEN (WET)"). De inkoper hoeft dit niet zelf in te vullen.`),
        h('ul', { class: 'lijst' }, beperkingen.map((b) => h('li', null, b)))),
      rij({ sleutel: 'wetregels', kop: [titelCel('Wettelijke regels met bron'), gegeven(`${r.wet.length} regels`)] },
        h('div', { class: 'rijen' }, r.wet.map((w, i) => rij({ sleutel: `wetregel:${i}`, kop: [titelCel(w.titel), gegeven(w.groep)] },
          h('p', { class: 'stil' }, w.bron.plaats),
          h('p', null, w.regel),
          h('blockquote', null, w.bron.citaat, h('footer', null, `${w.bron.titel}, ${w.bron.plaats}`, w.bron.letterlijkInBron ? ' · letterlijk in de bron gecontroleerd' : '')),
          h('p', null, h('strong', null, 'Uitkomst voor deze casus: '), w.uitkomst))))),
      rij({ sleutel: 'buiten', kop: [titelCel('Wat het model niet kreeg'), gegeven(bm.schoon ? 'gecontroleerd' : 'overlap gevonden', bm.schoon ? null : 'bad')] },
        h('p', { class: 'stil' }, 'Dit weten wij over de casus, maar het is bewust niet meegestuurd. Zo kan het model het niet overschrijven.'),
        h('p', { role: 'status' },
          h('strong', null, bm.schoon ? 'Gecontroleerd: ' : 'Let op: '),
          bm.schoon
            ? `geen van de ${bm.prompts} prompts bevat de toelichting of de SEAL-herkomst van de casus, en geen van de ${bm.citatenGecontroleerd} citaten komt uit een uitgesloten bron (${bm.passagesUitUitgesloten} passages uit uitgesloten bronnen in de opname).`
            : `er is overlap gevonden: ${bm.gelekt.length} stukken tekst in de prompts, ${bm.citatenUitUitgesloten.length} citaten uit uitgesloten bronnen.`),
        h('h4', { class: 'tussen' }, 'Toelichting op de casus (niet meegestuurd)'), h('p', null, bm.toelichting),
        h('h4', { class: 'tussen' }, 'Herkomst van het SEAL-niveau (niet meegestuurd)'), h('p', null, bm.sealHerkomst),
        h('h4', { class: 'tussen' }, `Eerdere aanbestedingen: uitgesloten als bron (${bm.uitgesloten.length})`),
        h('ul', { class: 'lijst' }, bm.uitgesloten.map((u) => h('li', null, u.titel, ' ', h('span', { class: 'stil' }, `(${u.id})`)))),
        h('p', { class: 'stil' }, 'In deze run waren eerdere aanbestedingen uitgesloten als bron. In de meetbaar-stroom tellen ze wel als precedent: nooit als bron voor zichzelf, en met een plafond op de zekerheid.'))));
  meta('invoer', `${rijen.length} velden`);
}

// ---------------------------------------------------------------- 3. bronnen

function toonDekking() {
  const r = run();
  const rijen = L.dekking(D, r);
  behoud($('#dekking'), h('div', { class: 'rijen' }, rijen.map((x) => rij({
    sleutel: `regel:${x.id}`,
    klas: staat.regel === x.id ? 'regel-rij gekozen' : 'regel-rij',
    kop: [titelCel(x.naam), gegeven(x.aanleiding, 'aanleiding'),
      x.status === 'eisen' ? gegeven(`${getal(x.eisen)} eisen`) : gegeven(x.statusNaam, x.status === 'fout' ? 'bad' : null)],
  },
  h('p', null, x.reden),
  h('dl', { class: 'waarde-lijst' },
    h('dt', null, 'Aanleiding'), h('dd', null, x.aanleiding),
    h('dt', null, 'Bronnen'), h('dd', null, h('ul', { class: 'kaal' }, x.bronTitels.map((t) => h('li', null, t)))),
    h('dt', null, 'Passages'), h('dd', null, getal(x.passages)),
    h('dt', null, 'Status'), h('dd', null, x.statusNaam, x.geenEisReden && h('div', null, x.geenEisReden), x.fout && h('div', null, String(x.fout))),
    h('dt', null, 'Eisen'), h('dd', null, getal(x.eisen)),
    h('dt', null, 'Regel-id'), h('dd', { class: 'mono' }, x.id)),
  h('button', {
    type: 'button', class: 'btn sm', 'aria-pressed': String(staat.regel === x.id), 'data-f': `regel:${x.id}`,
    onclick: () => kiesRegel(staat.regel === x.id ? '' : x.id, true),
  }, 'Toon de eisen van deze regel')))));
  meta('bronnen', `${rijen.length} regels`);
}

function kiesRegel(id, spring) {
  staat.regel = id;
  toonDekking();
  vulRegelFilter();
  toonEisLijst();
  if (spring) {
    openOnderdeel('eis');
    $('#eis > summary').focus({ preventScroll: true });
  }
}

// ---------------------------------------------------------------- 4. volg één eis

function vulRegelFilter() {
  const sel = $('#f-regel');
  vul(sel, h('option', { value: '' }, 'Alle regels'), run().regels.map((r) => h('option', { value: r.id }, `${L.regelNaam(r)} (${r.eisIds.length})`)));
  sel.value = staat.regel;
}

function toonEisLijst() {
  const lijst = L.filterEisen(run(), { zoek: staat.zoek, aanleiding: staat.aanleiding, regel: staat.regel });
  $('#eistelling').textContent = `${lijst.length} van ${run().eisen.length} eisen`;
  if (!lijst.some((e) => e.id === staat.eis)) staat.eis = lijst[0]?.id ?? null;
  const vak = $('#eislijst');
  const positie = vak.scrollTop;
  behoud(vak, lijst.length
    ? lijst.map((e) => h('li', null, h('button', { type: 'button', 'aria-pressed': String(e.id === staat.eis), 'data-f': `eis:${e.id}`, onclick: () => { staat.eis = e.id; toonEisLijst(); } },
      h('span', { class: 'naam' }, e.titel), h('small', null, e.soort), e.vlaggen ? h('small', { class: 'warn' }, `${e.vlaggen} WET-vlag`) : null)))
    : h('li', { class: 'stil leeg' }, 'Geen eisen gevonden met dit filter.'));
  vak.scrollTop = positie;
  meta('eis', `${run().eisen.length} eisen`);
  toonReis();
}

function pre(tekst, naam) {
  return h('pre', { class: 'code', tabindex: '0', 'aria-label': naam }, tekst);
}

/** Schuift de passage zo dat het gemarkeerde citaat in beeld staat (kan pas als de rij open is). */
function toonCitaat(vak) {
  const mark = vak.querySelector('mark');
  if (mark) vak.scrollTop = Math.max(0, mark.offsetTop - 40);
}

function passageBlok(passage, citaat) {
  if (!passage) return h('p', { class: 'stil' }, 'De passage staat niet in de opname.');
  const m = L.markeerCitaat(passage.tekst, citaat);
  if (!m) {
    return h('div', null,
      h('p', null, chip('citaat niet gelokaliseerd', 'warn'), ' Het citaat is niet terug te vinden in de passagetekst; hieronder staat het apart.'),
      h('blockquote', null, citaat),
      h('div', { class: 'passage', tabindex: '0', 'aria-label': 'Passagetekst' }, passage.tekst));
  }
  const mark = h('mark', null, m.treffer);
  const vak = h('div', { class: 'passage', tabindex: '0', 'aria-label': 'Passagetekst met het citaat gemarkeerd' }, m.voor, mark, m.na);
  requestAnimationFrame(() => toonCitaat(vak));
  return vak;
}

function toonReis() {
  const uit = $('#reis');
  const k = staat.eis ? L.eisKetting(D, run(), staat.eis) : null;
  if (!k) { vul(uit, h('p', { class: 'stil' }, 'Kies een eis in de lijst.')); return; }
  const { eis, regel, passage } = k;
  // door: script of vaste regel, chat-model, Metis of mens; rechts: het stille gegeven van de stap
  const stap = (nr, titel, door, rechts, ...inhoud) => h('li', { class: `door-${door}` },
    rij({ sleutel: `reis:${nr}`, open: nr === 4, kop: [h('span', { class: 'punt' }, String(nr)), titelCel(titel), rechts && gegeven(...rechts)] }, inhoud));
  const antwoord = k.trace ? L.parseAntwoord(k.trace.antwoord) : null;
  const verworpen = L.verworpenLijst(run());
  behoud(uit,
    h('h3', null, eis.titel),
    h('p', { class: 'stil mono' }, `${eis.id} · ${eis.aanleiding.join('+')} · ${L.regelNaam(eis.regel)}`),
    h('ol', { class: 'tl' },
      stap(1, 'Invoer die dit aanzette', 'mens', ['Inkoper'],
        ...k.invoer.map((i) => h('p', null, chip(i.soort), ' ', i.tekst)),
        h('p', { class: 'stil' }, `Aanleiding: ${eis.aanleiding.join(' + ')}.`)),
      stap(2, 'Regel: waarom deze geldt', 'script', ['Regel'],
        h('p', null, h('strong', null, L.regelNaam(eis.regel)), ' ', chip('regel van ons, geen bron')),
        h('p', null, regel?.reden),
        regel && h('p', { class: 'stil' }, `Doel: ${regel.doel}. ${regel.passageIds.length} passages uit ${regel.bronIds.length} bronnen.`)),
      stap(3, 'Bronpassage', 'script', ['Bron'],
        h('p', null, h('strong', null, eis.bron.titel), `, ${eis.bron.plaats} `, h('span', { class: 'stil mono' }, eis.bron.passageId), k.bronDoc?.versie ? h('span', { class: 'stil' }, ` · ${k.bronDoc.versie}`) : null),
        passageBlok(passage, eis.bron.citaat),
        eis.citaten.length > 1 || eis.citaten.some((c) => c.passageId !== eis.bron.passageId)
          ? h('div', null, h('h4', { class: 'tussen' }, `Alle citaten bij deze eis (${eis.citaten.length})`),
            h('ul', { class: 'lijst' }, k.citaten.map((c) => h('li', null, h('strong', null, c.titel), `, ${c.plaats}: `, h('q', null, c.citaat.replace(/\s+/g, ' ')), ' ', chip(c.gevonden ? 'woord voor woord gevonden' : 'niet gevonden', c.gevonden ? '' : 'bad')))))
          : null),
      stap(4, 'Voorgestelde eis', 'model', ['Chat-model'],
        h('p', { class: 'eistekst' }, eis.tekst),
        h('p', null, chip('voorstel van het model', 'acc')),
        h('dl', { class: 'waarde-lijst' },
          h('dt', null, 'Soort'), h('dd', null, eis.soort, ' ', h('span', { class: 'stil' }, '(gekozen door het model)')),
          h('dt', null, 'Bewijs'), h('dd', null, eis.bewijs),
          h('dt', null, 'Moment'), h('dd', null, eis.moment))),
      stap(5, 'Waarom (uitleg van het model)', 'model', ['Chat-model'], h('p', null, chip('modeltekst', 'acc')), h('p', null, eis.uitleg)),
      stap(6, 'Controle door onze code', 'script',
        k.vlaggen.length ? [`${k.vlaggen.length} WET-vlag`, 'warn'] : k.controleOk ? ['ok'] : ['niet ok', 'bad'],
        h('p', null, chip(k.controleOk ? 'ok' : 'niet ok', k.controleOk ? '' : 'bad'), ' ', k.markering ? `Citaat woord voor woord gevonden in ${eis.bron.titel} (${eis.bron.plaats}).` : 'Het hoofdcitaat is niet in de passage gelokaliseerd.'),
        k.vlaggen.length ? h('div', null, k.vlaggen.map((v) => h('div', { class: 'vlag' }, chip(`WET-vlag: ${v.code}`, v.ernst === 'waarschuwing' ? 'warn' : 'bad'), h('p', null, v.tekst), h('p', { class: 'stil' }, v.wet))))
          : h('p', { class: 'stil' }, 'Geen WET-vlaggen op deze eis.')),
      stap(7, 'Score (Metis)', 'metis', ['nog niet', 'warn'], h('p', null, chip('nog niet in deze run', 'warn'), ' Hier komt het percentage dat deze keuze klopt.')),
      stap(8, 'Ambtenaar', 'mens', ['open', 'warn'], h('p', null, chip('open', 'warn'), ' Nog niet beoordeeld: goedkeuren, aanpassen of afwijzen.'))),
    h('div', { class: 'spoor' },
      k.trace && uitleg('Volledige prompt en ruw antwoord van het model',
        h('p', { class: 'stil' }, `regel ${eis.regel}${k.trace.afgekapt ? ' · antwoord afgekapt' : ''}`),
        h('h4', { class: 'tussen' }, 'Prompt (gebruiker)'), pre(k.trace.gebruiker, 'Prompt'),
        h('h4', { class: 'tussen' }, 'Antwoord van het model'), pre(antwoord ? JSON.stringify(antwoord, null, 2) : k.trace.antwoord, 'Antwoord'))),
    h('div', null,
      uitleg(`Verworpen concepten (${verworpen.length} in deze run)`,
        verworpen.length
          ? h('ul', { class: 'lijst' }, verworpen.map((v) => h('li', null, h('strong', null, v.titel || v.id || 'concept'), v.reden ? `: ${v.reden}` : ' (geen citaat dat woord voor woord klopte)')))
          : h('p', null, 'Geen enkel concept is verworpen: bij elke eis is minstens één citaat woord voor woord gevonden.'))));
  for (const vak of uit.querySelectorAll('details[open] .passage')) requestAnimationFrame(() => toonCitaat(vak));
}

// ---------------------------------------------------------------- 5. SEAL-vergelijking

function toonVerschil() {
  const v = L.sealVergelijking(D);
  const max = Math.max(...v.tellingen.flatMap((t) => Object.values(t)), 1);
  const bars = h('div', { class: 'soortbars', role: 'table', 'aria-label': 'Eisen per soort per SEAL-niveau' },
    v.soorten.map((s) => h('div', { class: 'srij', role: 'row' },
      h('div', { role: 'rowheader' }, s),
      h('div', { class: 'sbalken' }, v.runs.map((r, i) => h('div', { class: 'sb', role: 'cell' },
        h('span', { class: 'baan', 'aria-hidden': 'true' }, h('span', { class: `bar b${i}`, style: `width:${(v.tellingen[i][s] / max) * 100}%` })),
        h('em', null, `${L.sealNaam(r.seal)}: ${v.tellingen[i][s]}`)))))));
  const totaal = h('p', { class: 'stil' }, `Totaal: ${v.totaal.map((t, i) => `${L.sealNaam(v.runs[i].seal)} ${t} eisen`).join(', ')}.`);
  const notitie = h('div', { class: 'afwijking' },
    v.meerKnockOutBijLager
      ? [chip(`Meer knock-outs bij ${L.sealNaam(v.runs[1].seal)}: ${v.knockOut[1]} tegen ${v.knockOut[0]}`, 'warn'), h('br'),
        uitleg('Waarom dat niet klopt', h('p', null, h('strong', null, 'Let op: '), `Bij ${L.sealNaam(v.runs[1].seal)} staan meer knock-out eisen (${v.knockOut[1]}) dan bij ${L.sealNaam(v.runs[0].seal)} (${v.knockOut[0]}). Dat klopt niet met de bedoeling. Nu kiest het model de soort van een eis. Dat wordt een vaste regel: het minimale SEAL-niveau per doelstelling is dan de knock-out eis.`))]
      : uitleg('Knock-out eisen', h('p', null, `${L.sealNaam(v.runs[0].seal)} heeft ${v.knockOut[0]} knock-out eisen, ${L.sealNaam(v.runs[1].seal)} heeft er ${v.knockOut[1]}. Nu kiest het model de soort van een eis; dat wordt een vaste regel (het minimale SEAL-niveau per doelstelling als knock-out).`)));
  const tabel = h('table', { class: 'tabel vergelijk-tabel' },
    h('thead', null, h('tr', null, h('th', { scope: 'col' }, 'Doelstelling'), v.runs.map((r) => h('th', { scope: 'col' }, L.sealNaam(r.seal))))),
    h('tbody', null, v.regels.map((x) => h('tr', null,
      h('th', { scope: 'row' }, x.naam),
      [x.a, x.b].map((eisen) => h('td', null, h('ul', { class: 'kaal' }, eisen.map((e) => h('li', null, e.titel, h('span', { class: e.soort === 'knock-out eis' ? 'soort ko' : 'soort' }, e.soort))))))))));
  behoud($('#verschilinhoud'), bars, totaal, notitie,
    h('div', { class: 'rijen' },
      rij({ sleutel: 'doelstellingen', kop: [titelCel('Per doelstelling'), gegeven('SOV-1 t/m SOV-8')] }, scrollbak('Eisen per doelstelling', tabel)),
      rij({ sleutel: 'niveaus', kop: [titelCel('SEAL verandert wel de formulering'), gegeven(`${v.niveaus.reduce((t, l) => t + l.length, 0)} citaten`)] },
        h('p', { class: 'stil' }, 'In de eisen zelf worden de niveau-omschrijvingen van het CSF aangehaald. Hieronder staan ze per run, zoals ze in de eisen zijn geciteerd.'),
        v.niveaus.map((lijst, i) => h('div', null,
          h('h4', { class: 'tussen' }, `${L.sealNaam(v.runs[i].seal)}: ${lijst.length} citaten van niveau-omschrijvingen`),
          lijst.length ? lijst.map((n) => h('blockquote', null, n.citaat, h('footer', null, `${n.plaats} · bij eis "${n.eisTitel}"`))) : h('p', { class: 'stil' }, 'Geen niveau-omschrijving geciteerd.'))))));
  meta('verschil', `${v.totaal[0]} en ${v.totaal[1]} eisen`);
}

// ---------------------------------------------------------------- 6. verbruik

function toonVerbruik() {
  const alle = D.runs.map((r) => ({ r, v: L.verbruik(r) }));
  const runs = h('div', { class: 'runs' }, alle.map(({ r, v }, i) => h('div', { 'aria-current': i === staat.run ? 'true' : null },
    h('h3', null, L.runLabel(r), i === staat.run && chip('geselecteerd', 'acc')),
    h('table', { class: 'kv' }, h('tbody', null,
      [['Aanroepen', getal(v.aanroepen)], ['Invoertokens', getal(v.invoerTokens)], ['Uitvoertokens', getal(v.uitvoerTokens)],
        ['Energie', `${nl2.format(v.energieWh)} Wh`], ['CO₂', `${nl3.format(v.co2Gram)} g`], ['Duur', sec(v.duurMs)]]
        .map(([k, w]) => h('tr', null, h('th', { scope: 'row' }, k), h('td', null, w))))))));
  const v = alle[staat.run].v;
  const waarde = (a) => (staat.maat === 'tokens' ? a.tokens : a.energieWh);
  const max = Math.max(...v.perAanroep.map(waarde), 1e-9);
  const eenheid = (n) => (staat.maat === 'tokens' ? `${getal(n)} tokens` : `${nl3.format(n)} Wh`);
  const maatKnoppen = h('div', { class: 'seg-c', role: 'group', 'aria-label': 'Maat voor de balken' }, [['tokens', 'Tokens'], ['wh', 'Energie (Wh)']].map(([id, t]) => h('button', {
    type: 'button', 'aria-pressed': String(staat.maat === id), 'data-f': `maat:${id}`, onclick: () => { staat.maat = id; toonVerbruik(); },
  }, t)));
  const balken = scrollbak(`Verbruik per aanroep: ${L.runLabel(run())}`, v.perAanroep.map((a) => h('div', { class: 'trij' },
    h('div', null, a.naam, h('small', null, a.regelId)),
    h('div', { class: 'balkje', 'aria-hidden': 'true' }, h('i', { style: `width:${(waarde(a) / max) * 100}%` })),
    h('div', { class: 'tijd' }, eenheid(waarde(a)), h('small', null, sec(a.ms))))));
  behoud($('#verbruikinhoud'), runs,
    h('div', { class: 'per-kop' }, h('h3', null, `Per aanroep: ${L.runLabel(run())}`), maatKnoppen),
    balken,
    h('p', { class: 'stil' }, 'Metis (de score per keuze) heeft in deze runs niet gedraaid. Het verbruik hierboven is dus alleen dat van het chat-model.'));
  meta('verbruik', `${nl2.format(v.energieWh)} Wh`);
}

// ---------------------------------------------------------------- 7. wat ontbreekt

function toonOntbreekt() {
  const o = L.ontbreekt(D);
  const ko = L.sealVergelijking(D);
  const wetRegel = o.wet.map((w) => `${L.sealNaam(w.seal)}: ${w.avgCitaten.length ? `AVG-citaten uit ${w.avgCitaten.join(', ')}` : 'geen AVG-citaten'}; art. 28 ${w.art28 ? `${w.art28}×` : 'niet'} geciteerd, art. 33 ${w.art33 ? `${w.art33}×` : 'niet'} geciteerd`);
  const allesGemist = o.wet.every((w) => w.artikel28Gemist && w.artikel33Gemist);
  const items = [
    ['Scores', 'Nog geen percentage per keuze', 'Het Metis-beslismodel heeft in deze runs niet gedraaid. Daardoor kan de ambtenaar de zwakke keuzes nog niet eerst controleren.'],
    ['Soort van eis', 'Het model kiest knock-out, wens enzovoort', `Het model bepaalt nu de soort van elke eis. Dat moet een vaste regel worden. Zichtbaar effect: ${L.sealNaam(ko.runs[0].seal)} heeft ${ko.knockOut[0]} knock-out eisen, ${L.sealNaam(ko.runs[1].seal)} heeft er ${ko.knockOut[1]}.`],
    ['WET-artikelen', allesGemist ? 'AVG art. 28 en art. 33 zijn gemist' : 'Artikelen worden gezocht, niet vastgezet', `De WET-artikelen worden gezocht, niet vastgezet. ${allesGemist ? 'In deze runs is geen enkel citaat uit AVG art. 28 (verwerkersovereenkomst) of art. 33 (melding datalek) gekomen: die zijn gemist.' : 'Controleer hieronder wat wel en niet is geciteerd.'}`, wetRegel],
    ['Functionele eisen', 'Nog niet gebouwd', 'Eisen over wat de dienst moet kunnen volgen later uit FUNC plus GEMMA en de volledige lijst van het Forum Standaardisatie.'],
    ['Forum Standaardisatie', 'Maar deels in de bronnen', `Er zijn ${o.forum.passages} passages van "${o.forum.titel || 'Forum Standaardisatie'}" in de bronnen. De volledige lijst ontbreekt nog.`],
    ['Meetbaarheid', 'Sommige eisen herhalen een procedure', `Sommige eisen geven de beoordelingsprocedure van het kader weer in plaats van een meetbaar criterium. Eisen waarvan de titel over de beoordeling zelf gaat: ${o.procedure.map((p) => `${L.sealNaam(p.seal)} ${p.eisen.length}`).join(', ')} (telling op titel, dus een ondergrens).`],
    ['Dekking', 'Vergelijking met Hilversum niet getoond', 'De vergelijking met het antwoord van de echte aanbesteding (op woordbasis) is niet in deze pagina opgenomen.'],
  ];
  behoud($('#mist'), items.map(([tag, kop, tekst, extra]) => h('li', null,
    rij({ sleutel: `mist:${tag}`, kop: [titelCel(kop), gegeven(tag)] },
      h('p', null, tekst), extra && h('ul', { class: 'lijst' }, extra.map((e) => h('li', null, e)))))));
  meta('ontbreekt', `${items.length} punten`);
}

// ---------------------------------------------------------------- 8. woordenlijst

const WOORDEN = [
  ['SEAL', 'Zekerheidsniveau voor digitale soevereiniteit in het EU Cloud Sovereignty Framework, van SEAL-0 tot SEAL-4. Hoe hoger, hoe meer controle binnen de EU. In dit prototype is het niveau invoer; in het doelsysteem bepalen vaste regels het per SOV-doel (Octavians formule v3, later op main).'],
  ['SOV', 'De 8 soevereiniteitsdoelstellingen van het CSF: SOV-1 strategisch, SOV-2 juridisch, SOV-3 data en AI, SOV-4 operationeel, SOV-5 toeleveringsketen, SOV-6 technologie, SOV-7 veiligheid en naleving, SOV-8 duurzaamheid. Per doelstelling geldt een minimaal SEAL-niveau.'],
  ['FUNC', 'Wat de dienst moet doen: leveringsmodel, gegevens, schaal en een omschrijving. Dit vult de inkoper in.'],
  ['WET', 'De wettelijke ondergrens en grenzen die het systeem toevoegt, zoals proportionaliteit, gelijke behandeling, "of gelijkwaardig" en geen merknamen.'],
  ['Normbron', 'Een wet, kader of handreiking waaruit eisen mogen komen. Eerdere aanbestedingen zijn geen normbron.'],
  ['Regel (van ons)', 'Een vaste regel die bepaalt welke bronnen bij de invoer horen. De regel zelf is geen bron en geen AI.'],
  ['Passage', 'Een stuk tekst uit een normbron dat aan het model wordt aangeboden.'],
  ['Letterlijk citaat', 'Een stuk tekst dat het model aanhaalt en dat onze code woord voor woord in de passage terugvindt.'],
  ['WET-vlag', 'Een waarschuwing van onze code bij een eis, bijvoorbeeld bij een mogelijke eis op nationaliteit of een norm zonder "of gelijkwaardig".'],
  ['Knock-out eis', 'Een eis waaraan de inschrijver moet voldoen. Anders valt de inschrijving af.'],
  ['Wens', 'Een eis waarvoor de inschrijver extra punten kan krijgen, maar waaraan niet voldaan hoeft te worden.'],
  ['Geschiktheidseis', 'Een eis aan de inschrijver zelf, zoals ervaring of financiële draagkracht.'],
  ['Uitvoeringsvoorwaarde', 'Een voorwaarde waaraan de winnaar zich tijdens de uitvoering moet houden.'],
  ['Contractbepaling', 'Een afspraak die in de overeenkomst wordt vastgelegd.'],
  ['Metis', 'Het beslismodel dat per keuze een percentage geeft dat de keuze klopt. In deze run nog niet gebruikt.'],
  ['Token', 'Een stukje tekst (ongeveer drie tot vier letters) waarin een model rekent. Invoer is wat het model leest, uitvoer wat het schrijft.'],
  ['Wh', 'Wattuur: de energie die een aanroep volgens de provider kostte. 1.000 Wh is 1 kWh.'],
  ['CO₂', 'De gram CO₂ die bij die energie hoort, volgens de opgave van de provider.'],
];

function toonWoorden() {
  vul($('#woordenlijst'), WOORDEN.map(([t, u]) => rij({ sleutel: `woord:${t}`, kop: titelCel(t) }, h('p', null, u))));
  meta('woorden', `${WOORDEN.length} termen`);
}

// ---------------------------------------------------------------- start

function toonAlles() {
  bouwSchakel();
  toonHero();
  toonIdee();
  toonInvoer();
  toonDekking();
  vulRegelFilter();
  toonEisLijst();
  toonVerschil();
  toonVerbruik();
  toonOntbreekt();
}

function koppelFilters() {
  $('#zoek').addEventListener('input', (e) => { staat.zoek = e.target.value; toonEisLijst(); });
  $('#f-aanleiding').addEventListener('change', (e) => { staat.aanleiding = e.target.value; toonEisLijst(); });
  $('#f-regel').addEventListener('change', (e) => { staat.regel = e.target.value; toonDekking(); toonEisLijst(); });
}

// ---------------------------------------------------------------- ankers

/** Opent het onderdeel met dit id en schuift ernaartoe. Geeft false als het geen onderdeel is. */
function openOnderdeel(id) {
  const d = [...document.querySelectorAll('details.onderdeel')].find((x) => x.id === id);
  if (!d) return false;
  d.open = true;
  d.scrollIntoView({ block: 'start' });
  return true;
}
const uitAnker = () => openOnderdeel(location.hash.slice(1));

// Een passage in een dichte rij kan pas naar het citaat schuiven als de rij opengaat.
document.addEventListener('toggle', (e) => {
  if (e.target.open) for (const vak of e.target.querySelectorAll('.passage')) toonCitaat(vak);
}, true);

async function start() {
  try {
    const res = await fetch('./bronnen-eerst-hilversum-esb.json');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    D = await res.json();
  } catch (e) {
    $('#laden').replaceWith(h('div', { class: 'fout-melding', role: 'alert' }, `De opname kon niet worden geladen (${e.message}). Open de pagina via een webserver, bijvoorbeeld met "python3 -m http.server" in de map systeem/ui.`));
    return;
  }
  $('#laden').remove();
  $('#onderdelen').hidden = false;
  toonWoorden();
  koppelFilters();
  toonAlles();
  vul($('#voet'), `Opname ${D.versie}, gemaakt op ${datum(D.gemaakt)}. Dit is een afspeelpagina: er worden geen AI-aanroepen gedaan.`);
  window.addEventListener('hashchange', uitAnker);
  // Zonder anker staat alleen het eerste onderdeel open. Het lettertype kan de hoogtes nog veranderen: daarna nog eens schuiven.
  if (!uitAnker()) $('#idee').open = true;
  else document.fonts?.ready.then(uitAnker);
}

start();
