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
const label = (tekst, soort = 'neutraal') => h('span', { class: `label ${soort}` }, tekst);
const scrollbak = (naam, inhoud) => h('div', { class: 'scroll', tabindex: '0', role: 'region', 'aria-label': naam }, inhoud);
const ankerLabel = { SEAL: 'ok', FUNC: 'ai', WET: 'warn' };

let D; // opname
const staat = { run: 0, zoek: '', aanleiding: '', regel: '', eis: null, maat: 'tokens' };
const run = () => D.runs[staat.run];

// ---------------------------------------------------------------- hero

function toonHero() {
  const r = run();
  vul($('#feiten'),
    ...[
      ['Casus', `${D.casus.naam}, ${D.casus.organisatie}`],
      ['SEAL in deze run', L.runLabel(r)],
      ['Model', `${r.model} (GreenPT)`],
      ['Opgenomen', datum(D.gemaakt)],
    ].map(([k, v]) => h('div', { class: 'feit' }, h('dt', null, k), h('dd', null, v))));
  vul($('#opnamenoot'),
    h('strong', null, 'Afgespeelde opname van één echte run'),
    ` Er worden geen nieuwe AI-aanroepen gedaan. Wat u ziet is eerder vastgelegd met het model ${r.model} op ${datum(D.gemaakt)}${D.mock ? ' (let op: dit is een mock-opname, geen echt model)' : ''}.`);
}

function bouwSchakel() {
  const knoppen = $('#schakelknoppen');
  vul(knoppen, D.runs.map((r, i) => h('button', {
    type: 'button', 'aria-pressed': String(i === staat.run), class: 'schakelknop',
    onclick: () => { staat.run = i; staat.regel = ''; toonAlles(); },
  }, L.runLabel(r))));
  $('#schakel').hidden = false;
}

// ---------------------------------------------------------------- 1. het idee

function toonIdee() {
  const r = run();
  const c = L.runCijfers(r);
  const stappen = [
    { wie: 'Inkoper', titel: 'Invoer: FUNC en SEAL', badge: ['beslist', 'beslist'], tekst: 'De inkoper vult in wat de dienst moet doen (leveringsmodel, gegevens, schaal, omschrijving). In deze opname is het SEAL-niveau ook invoer, overgenomen uit de aanbesteding. In het doelsysteem bepalen vaste regels het niveau per SOV-doel.', cijfers: [[L.profielRijen(r.profiel).length, 'velden ingevuld']] },
    { wie: 'Regels', titel: 'Welke bronnen gelden', badge: ['vaste regel, 100% herleidbaar', 'vast'], tekst: 'Regels van ons bepalen uit SEAL, FUNC en WET welke bronnen gelden. De regel zelf is geen bron.', cijfers: [[c.regels, 'regels toegepast'], [c.bronnen, 'bronnen']] },
    { wie: 'Zoeken', titel: 'Passages ophalen', badge: ['geen AI', 'vast'], tekst: 'Alleen in de normbronnen. Eerdere aanbestedingen zijn uitgesloten als bron.', cijfers: [[c.passages, 'passages']] },
    { wie: 'Chat-model', titel: 'Eisen opstellen', badge: ['stelt voor', 'ai'], tekst: 'Het model schrijft eisen uitsluitend uit de gegeven passages en geeft per eis een letterlijk citaat.', cijfers: [[c.eisen, 'eisen opgesteld'], [c.aanroepen, 'aanroepen']] },
    { wie: 'Controle (onze code)', titel: 'Citaat en WET controleren', badge: ['vaste code', 'vast'], tekst: 'Elk citaat moet woord voor woord in de passage staan. Op elke eis draaien WET-controles.', cijfers: [[c.citatenGeaccepteerd, 'citaten geaccepteerd', 'ok'], [c.citatenAfgewezen, 'afgewezen', c.citatenAfgewezen ? 'bad' : ''], [c.wetVlaggen, 'WET-vlaggen', c.wetVlaggen ? 'warn' : '']] },
    { wie: 'Metis (beslismodel)', titel: 'Score per keuze', badge: ['geeft een kans', 'ai'], tag: 'nog niet in deze run', tekst: 'Het percentage dat een keuze klopt, zodat de ambtenaar de zwakke eerst controleert.', cijfers: [] },
    { wie: 'Ambtenaar', titel: 'Controleren en beslissen', badge: ['beslist', 'beslist'], tekst: 'De ambtenaar loopt elke stap na en keurt goed, past aan of wijst af. De opname bevat nog geen beoordelingen.', cijfers: [[c.openEisen, 'eisen open', 'warn']] },
  ];
  vul($('#stappen'), stappen.map((s, i) => h('li', { class: `stap-kaart ${s.badge[1]}${s.tag ? ' nog-niet' : ''}` },
    h('span', { class: 'nr' }, `Stap ${i + 1}`),
    h('h3', null, s.titel),
    h('div', { class: 'wie' }, s.wie),
    h('div', { class: 'badges' }, label(s.badge[0], s.badge[1] === 'beslist' ? 'ok' : s.badge[1] === 'ai' ? 'ai' : 'neutraal'), s.tag && label(s.tag, 'warn')),
    h('p', null, s.tekst),
    s.cijfers.length ? h('div', { class: 'cijfers' }, s.cijfers.map(([n, t, k]) => h('div', { class: `cijfer ${k || ''}` }, h('b', null, getal(n)), t))) : null)));
  vul($('#stelling'),
    h('div', { class: 'kern' }, h('strong', null, 'De AI kiest niet welke bronnen gelden: regels kiezen, de code controleert de citaten, de ambtenaar beslist. Let op: in dit prototype kiest het model nog wel de soort van elke eis (knock-out, wens) en het aantal eisen.')),
    h('div', null,
      h('strong', null, 'Nog niet in deze run'),
      h('p', { class: 'klein' }, 'Functionele eisen (wat de dienst moet kunnen) worden straks opgesteld uit FUNC plus bronnen als GEMMA. In deze run komen alle eisen uit SEAL-, FUNC- en WET-regels met normbronnen.')));
}

// ---------------------------------------------------------------- 2. invoer

function toonInvoer() {
  const r = run();
  const rijen = L.profielRijen(r.profiel);
  const beperkingen = L.beperkingenVanRun(r);
  const bm = L.buitenModel(D);
  const uit = $('#invoerinhoud');
  vul(uit,
    h('div', { class: 'kaart' },
      h('h3', null, 'FUNC en SEAL zoals ze naar het model gingen'),
      h('p', { class: 'klein zacht' }, 'De inkoper levert dit. Het is de ongewijzigde invoer (profiel) van deze run.'),
      scrollbak('FUNC en SEAL', h('table', { class: 'tabel' },
        h('thead', null, h('tr', null, h('th', null, 'Veld'), h('th', null, 'Waarde'), h('th', null, 'Soort'))),
        h('tbody', null, rijen.map((x) => h('tr', null, h('th', { scope: 'row' }, x.label), h('td', null, x.waarde), h('td', null, label(x.soort, ankerLabel[x.soort]))))))),
      h('p', { class: 'noot' }, h('strong', null, 'Waar komt het SEAL-niveau vandaan? '), r.sealHerkomst)),
    h('div', { class: 'kaart' },
      h('h3', null, 'WET: de grenzen die het systeem toevoegt'),
      h('p', { class: 'klein zacht' }, `Dit blok stond letterlijk in de opdracht aan het model (${beperkingen.length} beperkingen, onder "BEPERKINGEN (WET)"). De inkoper hoeft dit niet zelf in te vullen.`),
      h('ul', { class: 'lijst' }, beperkingen.map((b) => h('li', null, b))),
      h('h4', { class: 'tussen' }, `Wettelijke regels met bron (${r.wet.length})`),
      h('div', { class: 'wetlijst' }, r.wet.map((w) => h('details', { class: 'wetregel' },
        h('summary', null, label(w.groep, 'warn'), h('b', null, w.titel), h('span', { class: 'zacht klein' }, w.bron.plaats)),
        h('div', { class: 'binnen' },
          h('p', null, w.regel),
          h('blockquote', null, w.bron.citaat, h('footer', null, `${w.bron.titel}, ${w.bron.plaats}`, w.bron.letterlijkInBron ? ' · letterlijk in de bron gecontroleerd' : '')),
          h('p', { class: 'klein' }, h('strong', null, 'Uitkomst voor deze casus: '), w.uitkomst)))))),
    h('div', { class: 'kaart' },
      h('h3', null, 'Wat het model niet kreeg'),
      h('p', { class: 'klein zacht' }, 'Dit weten wij over de casus, maar het is bewust niet meegestuurd. Zo kan het model het niet overschrijven.'),
      h('div', { class: 'uitgehouden' },
        h('div', null, h('h4', null, 'Toelichting op de casus'), label('niet meegestuurd', 'bad'), h('p', { class: 'klein' }, bm.toelichting)),
        h('div', null, h('h4', null, 'Herkomst van het SEAL-niveau'), label('niet meegestuurd', 'bad'), h('p', { class: 'klein' }, bm.sealHerkomst))),
      h('h4', { class: 'tussen' }, `Eerdere aanbestedingen: uitgesloten als bron (${bm.uitgesloten.length})`),
      h('ul', { class: 'lijst' }, bm.uitgesloten.map((u) => h('li', null, u.titel, ' ', h('span', { class: 'zacht klein' }, `(${u.id})`)))),
      h('p', { class: 'klein' }, 'In deze run waren eerdere aanbestedingen uitgesloten als bron. In de meetbaar-stroom tellen ze wel als precedent: nooit als bron voor zichzelf, en met een plafond op de zekerheid.'),
      h('div', { class: `controle-lijn ${bm.schoon ? 'ok' : 'bad'}`, role: 'status' },
        h('strong', null, bm.schoon ? 'Gecontroleerd: ' : 'Let op: '),
        bm.schoon
          ? `geen van de ${bm.prompts} prompts bevat de toelichting of de SEAL-herkomst van de casus, en geen van de ${bm.citatenGecontroleerd} citaten komt uit een uitgesloten bron (${bm.passagesUitUitgesloten} passages uit uitgesloten bronnen in de opname).`
          : `er is overlap gevonden: ${bm.gelekt.length} stukken tekst in de prompts, ${bm.citatenUitUitgesloten.length} citaten uit uitgesloten bronnen.`)));
}

// ---------------------------------------------------------------- 3. bronnen

function toonDekking() {
  const r = run();
  const rijen = L.dekking(D, r);
  const uit = $('#dekking');
  const kop = h('p', { class: 'klein' }, label('regels van ons, geen bron', 'warn'), ' Wij kiezen met deze regels welke bronnen gelden; de bronnen zelf staan in de kolom "Bronnen".');
  const tabel = h('table', { class: 'tabel dekking' },
    h('thead', null, h('tr', null, ['Aanleiding', 'Regel', 'Waarom deze regel geldt', 'Bronnen', 'Passages', 'Status', 'Eisen'].map((k) => h('th', { scope: 'col' }, k)))),
    h('tbody', null, rijen.map((x) => h('tr', { class: staat.regel === x.id ? 'gekozen' : '' },
      h('td', null, label(x.aanleiding, ankerLabel[x.aanleiding])),
      h('th', { scope: 'row' }, h('button', {
        type: 'button', class: 'rijknop', 'aria-pressed': String(staat.regel === x.id), title: 'Toon de eisen van deze regel',
        onclick: () => kiesRegel(staat.regel === x.id ? '' : x.id, true),
      }, x.naam), h('div', { class: 'klein zacht mono' }, x.id)),
      h('td', { class: 'reden' }, x.reden),
      h('td', null, h('ul', { class: 'kaal' }, x.bronTitels.map((t) => h('li', null, t)))),
      h('td', { class: 'num' }, getal(x.passages)),
      h('td', null, label(x.statusNaam, x.status === 'eisen' ? 'ok' : x.status === 'fout' ? 'bad' : 'neutraal'), x.geenEisReden && h('div', { class: 'klein' }, x.geenEisReden), x.fout && h('div', { class: 'klein' }, String(x.fout))),
      h('td', { class: 'num' }, getal(x.eisen))))));
  vul(uit, kop, scrollbak('Dekking per regel', tabel));
}

function kiesRegel(id, spring) {
  staat.regel = id;
  toonDekking();
  vulRegelFilter();
  toonEisLijst();
  if (spring) $('#eis').scrollIntoView({ behavior: 'smooth', block: 'start' });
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
  vul($('#eislijst'), lijst.length
    ? lijst.map((e) => h('li', null, h('button', { type: 'button', 'aria-pressed': String(e.id === staat.eis), onclick: () => { staat.eis = e.id; toonEisLijst(); toonReis(); } },
      e.titel, h('small', null, `${e.aanleiding.join('+')} · ${L.regelNaam(e.regel)} · ${e.soort}`, e.vlaggen ? ` · ${e.vlaggen} WET-vlag` : ''))))
    : h('li', { class: 'zacht klein', style: 'padding:.5rem' }, 'Geen eisen gevonden met dit filter.'));
  toonReis();
}

function pre(tekst, naam) {
  return h('pre', { class: 'code', tabindex: '0', 'aria-label': naam }, tekst);
}

function passageBlok(passage, citaat) {
  if (!passage) return h('p', { class: 'klein zacht' }, 'De passage staat niet in de opname.');
  const m = L.markeerCitaat(passage.tekst, citaat);
  if (!m) {
    return h('div', null,
      h('p', { class: 'klein' }, label('citaat niet gelokaliseerd', 'warn'), ' Het citaat is niet terug te vinden in de passagetekst; hieronder staat het apart.'),
      h('blockquote', null, citaat),
      h('div', { class: 'passage', tabindex: '0', 'aria-label': 'Passagetekst' }, passage.tekst));
  }
  const mark = h('mark', null, m.treffer);
  const vak = h('div', { class: 'passage', tabindex: '0', 'aria-label': 'Passagetekst met het citaat gemarkeerd' }, m.voor, mark, m.na);
  requestAnimationFrame(() => { vak.scrollTop = Math.max(0, mark.offsetTop - vak.offsetTop - 40); });
  return vak;
}

function toonReis() {
  const uit = $('#reis');
  const k = staat.eis ? L.eisKetting(D, run(), staat.eis) : null;
  if (!k) { vul(uit, h('p', { class: 'zacht' }, 'Kies een eis in de lijst.')); return; }
  const { eis, regel, passage } = k;
  const stap = (nr, titel, wie, ...inhoud) => h('li', { class: `wie-${wie}` }, h('span', { class: 'punt' }, String(nr)), h('div', { class: 'stap' }, h('header', null, h('b', null, titel)), inhoud));
  const antwoord = k.trace ? L.parseAntwoord(k.trace.antwoord) : null;
  vul(uit,
    h('h3', null, eis.titel),
    h('p', { class: 'klein zacht mono' }, `${eis.id} · ${eis.aanleiding.join('+')} · ${L.regelNaam(eis.regel)}`),
    h('ol', { class: 'tl' },
      stap(1, 'Invoer die dit aanzette', 'Inkoper',
        ...k.invoer.map((i) => h('p', null, label(i.soort, ankerLabel[i.soort]), ' ', i.tekst)),
        h('p', { class: 'klein zacht' }, `Aanleiding: ${eis.aanleiding.join(' + ')}.`)),
      stap(2, 'Regel: waarom deze regel geldt', 'Regel',
        h('p', null, h('strong', null, L.regelNaam(eis.regel)), ' ', label('regel van ons, geen bron', 'warn')),
        h('p', null, regel?.reden),
        regel && h('p', { class: 'klein zacht' }, `Doel: ${regel.doel}. ${regel.passageIds.length} passages uit ${regel.bronIds.length} bronnen.`)),
      stap(3, 'Bronpassage', 'Bron',
        h('p', null, h('strong', null, eis.bron.titel), `, ${eis.bron.plaats} `, h('span', { class: 'klein zacht mono' }, eis.bron.passageId), k.bronDoc?.versie ? h('span', { class: 'klein zacht' }, ` · ${k.bronDoc.versie}`) : null),
        passageBlok(passage, eis.bron.citaat),
        eis.citaten.length > 1 || eis.citaten.some((c) => c.passageId !== eis.bron.passageId)
          ? h('div', null, h('h4', { class: 'tussen' }, `Alle citaten bij deze eis (${eis.citaten.length})`),
            h('ul', { class: 'lijst' }, k.citaten.map((c) => h('li', null, h('strong', null, c.titel), `, ${c.plaats}: `, h('q', null, c.citaat.replace(/\s+/g, ' ')), ' ', label(c.gevonden ? 'woord voor woord gevonden' : 'niet gevonden', c.gevonden ? 'ok' : 'bad')))))
          : null),
      stap(4, 'Voorgestelde eis', 'Chat-model',
        h('p', null, label('voorstel van het model', 'ai')),
        h('div', { class: 'eistekst' }, eis.tekst),
        h('dl', { class: 'velden' },
          h('dt', null, 'Soort'), h('dd', null, eis.soort, ' ', label('gekozen door het model', 'ai')),
          h('dt', null, 'Bewijs'), h('dd', null, eis.bewijs),
          h('dt', null, 'Moment'), h('dd', null, eis.moment))),
      stap(5, 'Waarom (uitleg van het model)', 'Chat-model', h('p', null, label('modeltekst', 'ai')), h('p', null, eis.uitleg)),
      stap(6, 'Controle door onze code', 'Controle',
        h('p', null, label(k.controleOk ? 'ok' : 'niet ok', k.controleOk ? 'ok' : 'bad'), ' ', k.markering ? `Citaat woord voor woord gevonden in ${eis.bron.titel} (${eis.bron.plaats}).` : 'Het hoofdcitaat is niet in de passage gelokaliseerd.'),
        k.vlaggen.length ? h('div', null, k.vlaggen.map((v) => h('div', { class: 'vlag' }, label(`WET-vlag: ${v.code}`, v.ernst === 'waarschuwing' ? 'warn' : 'bad'), h('p', { class: 'klein' }, v.tekst), h('p', { class: 'klein zacht' }, v.wet))))
          : h('p', { class: 'klein zacht' }, 'Geen WET-vlaggen op deze eis.')),
      stap(7, 'Score (Metis)', 'Metis', h('p', null, label('nog niet in deze run', 'warn'), ' Hier komt het percentage dat deze keuze klopt.')),
      stap(8, 'Ambtenaar', 'Ambtenaar', h('p', null, label('open', 'warn'), ' Nog niet beoordeeld: goedkeuren, aanpassen of afwijzen.'))),
    k.trace && h('details', null,
      h('summary', null, 'Volledige prompt en ruw antwoord van het model', h('span', { class: 'zacht' }, `regel ${eis.regel}${k.trace.afgekapt ? ' · antwoord afgekapt' : ''}`)),
      h('h4', { class: 'tussen' }, 'Prompt (gebruiker)'), pre(k.trace.gebruiker, 'Prompt'),
      h('h4', { class: 'tussen' }, 'Antwoord van het model'), pre(antwoord ? JSON.stringify(antwoord, null, 2) : k.trace.antwoord, 'Antwoord')),
    h('div', { class: 'verworpen' },
      h('h4', null, `Verworpen concepten (${L.verworpenLijst(run()).length} in deze run)`),
      L.verworpenLijst(run()).length
        ? h('ul', { class: 'lijst' }, L.verworpenLijst(run()).map((v) => h('li', null, h('strong', null, v.titel || v.id || 'concept'), v.reden ? `: ${v.reden}` : ' (geen citaat dat woord voor woord klopte)')))
        : h('p', { class: 'klein zacht' }, 'Geen enkel concept is verworpen: bij elke eis is minstens één citaat woord voor woord gevonden.')));
}

// ---------------------------------------------------------------- 5. SEAL-vergelijking

function toonVerschil() {
  const v = L.sealVergelijking(D);
  const uit = $('#verschilinhoud');
  const max = Math.max(...v.tellingen.flatMap((t) => Object.values(t)), 1);
  const bars = h('div', { class: 'kaart' },
    h('h3', null, 'Aantal eisen per soort'),
    h('div', { class: 'soortbars', role: 'table', 'aria-label': 'Eisen per soort per SEAL-niveau' },
      v.soorten.map((s) => h('div', { class: 'srij', role: 'row' },
        h('div', { class: 'snaam', role: 'rowheader' }, s),
        h('div', { class: 'sbalken' }, v.runs.map((r, i) => h('div', { class: 'sb', role: 'cell' },
          h('span', { class: `bar b${i}`, style: `width:${(v.tellingen[i][s] / max) * 100}%` }),
          h('em', null, `${L.sealNaam(r.seal)}: ${v.tellingen[i][s]}`))))))),
    h('p', { class: 'klein zacht' }, `Totaal: ${v.totaal.map((t, i) => `${L.sealNaam(v.runs[i].seal)} ${t} eisen`).join(', ')}.`));
  const notitie = v.meerKnockOutBijLager
    ? h('div', { class: 'uitleg waarschuwing' }, h('strong', null, 'Let op: '), `Bij ${L.sealNaam(v.runs[1].seal)} staan meer knock-out eisen (${v.knockOut[1]}) dan bij ${L.sealNaam(v.runs[0].seal)} (${v.knockOut[0]}). Dat klopt niet met de bedoeling. Nu kiest het model de soort van een eis. Dat wordt een vaste regel: het minimale SEAL-niveau per doelstelling is dan de knock-out eis.`)
    : h('div', { class: 'uitleg' }, `${L.sealNaam(v.runs[0].seal)} heeft ${v.knockOut[0]} knock-out eisen, ${L.sealNaam(v.runs[1].seal)} heeft er ${v.knockOut[1]}. Nu kiest het model de soort van een eis; dat wordt een vaste regel (het minimale SEAL-niveau per doelstelling als knock-out).`);
  const tabel = h('table', { class: 'tabel vergelijk-tabel' },
    h('thead', null, h('tr', null, h('th', { scope: 'col' }, 'Doelstelling'), v.runs.map((r) => h('th', { scope: 'col' }, L.sealNaam(r.seal))))),
    h('tbody', null, v.regels.map((x) => h('tr', null,
      h('th', { scope: 'row' }, x.naam),
      [x.a, x.b].map((eisen) => h('td', null, h('ul', { class: 'kaal' }, eisen.map((e) => h('li', null, e.titel, ' ', label(e.soort, e.soort === 'knock-out eis' ? 'bad' : 'neutraal'))))))))));
  const niveaus = h('div', { class: 'kaart' },
    h('h3', null, 'SEAL verandert wel de formulering'),
    h('p', { class: 'klein zacht' }, 'In de eisen zelf worden de niveau-omschrijvingen van het CSF aangehaald. Hieronder staan ze per run, zoals ze in de eisen zijn geciteerd.'),
    h('div', { class: 'tweekolom' }, v.niveaus.map((lijst, i) => h('div', null,
      h('h4', null, `${L.sealNaam(v.runs[i].seal)}: ${lijst.length} citaten van niveau-omschrijvingen`),
      lijst.length ? lijst.map((n) => h('blockquote', null, n.citaat, h('footer', null, `${n.plaats} · bij eis "${n.eisTitel}"`))) : h('p', { class: 'klein zacht' }, 'Geen niveau-omschrijving geciteerd.')))));
  vul(uit, bars, notitie,
    h('h3', { class: 'tussen' }, 'Per doelstelling (SOV-1 t/m SOV-8)'),
    scrollbak('Eisen per doelstelling', tabel), niveaus);
}

// ---------------------------------------------------------------- 6. verbruik

function toonVerbruik() {
  const uit = $('#verbruikinhoud');
  const alle = D.runs.map((r) => ({ r, v: L.verbruik(r) }));
  const kaarten = h('div', { class: 'kaarten' }, alle.map(({ r, v }, i) => h('div', { class: 'kaart', 'aria-current': i === staat.run ? 'true' : null },
    h('h3', null, L.runLabel(r), i === staat.run && ' ', i === staat.run && label('geselecteerd', 'ok')),
    h('table', { class: 'kv' }, h('tbody', null,
      [['Aanroepen', getal(v.aanroepen)], ['Invoertokens', getal(v.invoerTokens)], ['Uitvoertokens', getal(v.uitvoerTokens)],
        ['Energie', `${nl2.format(v.energieWh)} Wh`], ['CO₂', `${nl3.format(v.co2Gram)} g`], ['Duur', sec(v.duurMs)]]
        .map(([k, w]) => h('tr', null, h('th', { scope: 'row' }, k), h('td', null, w))))))));
  const v = alle[staat.run].v;
  const waarde = (a) => (staat.maat === 'tokens' ? a.tokens : a.energieWh);
  const max = Math.max(...v.perAanroep.map(waarde), 1e-9);
  const eenheid = (n) => (staat.maat === 'tokens' ? `${getal(n)} tokens` : `${nl3.format(n)} Wh`);
  const maatKnoppen = h('div', { class: 'knoppen', role: 'group', 'aria-label': 'Maat voor de balken' }, [['tokens', 'Tokens'], ['wh', 'Energie (Wh)']].map(([id, t]) => h('button', {
    type: 'button', class: 'schakelknop', 'aria-pressed': String(staat.maat === id), onclick: () => { staat.maat = id; toonVerbruik(); },
  }, t)));
  const balken = h('div', { class: 'kaart' },
    h('h3', null, `Per aanroep: ${L.runLabel(run())}`), maatKnoppen,
    h('div', { class: 'trijen' }, v.perAanroep.map((a) => h('div', { class: 'trij' },
      h('div', { class: 'lab' }, a.naam, h('small', null, a.regelId)),
      h('div', { class: 'balkje', 'aria-hidden': 'true' }, h('i', { style: `width:${(waarde(a) / max) * 100}%` })),
      h('div', { class: 'tijd' }, eenheid(waarde(a)), h('small', null, sec(a.ms)))))));
  vul(uit, kaarten, balken, h('p', { class: 'noot' }, 'Metis (de score per keuze) heeft in deze runs niet gedraaid. Het verbruik hierboven is dus alleen dat van het chat-model.'));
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
  vul($('#mist'), items.map(([tag, kop, tekst, extra]) => h('li', { class: 'mistitem' },
    label(tag, 'warn'), h('h3', null, kop), h('p', null, tekst), extra && h('ul', { class: 'lijst klein' }, extra.map((e) => h('li', null, e))))));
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
  vul($('#woordenlijst'), WOORDEN.map(([t, u]) => h('div', null, h('dt', null, t), h('dd', null, u))));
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
  for (const s of document.querySelectorAll('main section')) s.hidden = false;
  toonWoorden();
  koppelFilters();
  toonAlles();
  vul($('#voet'), `Opname ${D.versie}, gemaakt op ${datum(D.gemaakt)}. Dit is een afspeelpagina: er worden geen AI-aanroepen gedaan.`);
}

start();
