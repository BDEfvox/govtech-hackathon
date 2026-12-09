// Datalogica van de weergave "Proef: casussen": afgespeelde opnames van de meetbaar-stroom.
// Pure functies zonder imports. De functies uit de portable core (beoordeelVoorstel, wijzigProfiel, maakMeetbaarPve,
// meetbaarPve) worden meegegeven als `kern`: in de browser uit kern/meetbaar.js, in de test uit src/meetbaar.js.
// Zo staat er nergens een tweede versie van de logica. Alle aantallen komen uit de opname en de browserstaat.

export const KERN_NODIG = ['beoordeelVoorstel', 'wijzigProfiel', 'maakMeetbaarPve', 'meetbaarPve'];

export const SOORTEN = ['aanbestedingsfeit', 'profielkeuze', 'meetwaarde', 'beleidskeuze', 'inschrijver', 'onbekend'];
export const SOORT_LABEL = {
  aanbestedingsfeit: 'Aanbestedingsfeit',
  profielkeuze: 'Profielkeuze',
  meetwaarde: 'Meetwaarde',
  beleidskeuze: 'Beleidskeuze',
  inschrijver: 'Inschrijver',
  onbekend: 'Onbekende open plek',
};

/** Wie deed een stap. Dezelfde rollen als in het swimlane-diagram; Metis geeft alleen een signaal en beslist niets. */
export const WIE = { regel: 'Regel', taalmodel: 'Taalmodel', code: 'Code', metis: 'Metis (signaal)', ambtenaar: 'Ambtenaar' };

export const STATUS_VOORSTEL = {
  voorgesteld: 'voorstel met gecontroleerd citaat',
  'waarde-niet-in-citaat': 'waarde staat niet letterlijk in het citaat',
  afgewezen: 'citaat niet letterlijk gevonden: door code afgewezen',
  'geen-waarde': 'geen waarde in de bronnen',
  'geen-passages': 'geen passages gevonden',
  'niet-gedraaid': 'niet gedraaid',
  fout: 'fout bij de aanroep',
};

export const OORDEEL_LABEL = { open: 'nog niet beoordeeld', akkoord: 'akkoord', 'andere-waarde': 'andere waarde', afgewezen: 'afgewezen' };

export class ProefFout extends Error {
  constructor(bericht) {
    super(bericht);
    this.name = 'ProefFout';
  }
}

// ---------------------------------------------------------------------------------------------
// Opname

/** Controleert de vorm van de opname (CONTRACT.md, "Meetbaar"). Gooit een ProefFout met een leesbare reden. */
export function controleerOpname(o) {
  if (!o || typeof o !== 'object') throw new ProefFout('De opname is geen object.');
  if (o.versie !== 'proeflab-meetbaar-1') throw new ProefFout(`Onbekende versie van de opname: ${String(o.versie)}.`);
  const m = o.meetbaar;
  if (!m || !Array.isArray(m.clausules) || !Array.isArray(m.voorstellen)) throw new ProefFout('De opname mist meetbaar.clausules of meetbaar.voorstellen.');
  if (!o.spoor || !Array.isArray(o.spoor.aanroepen)) throw new ProefFout('De opname mist het spoor (prompts en antwoorden).');
  return o;
}

/** De kern moet de vier functies leveren; anders weigeren we liever dan iets na te bouwen. */
export function controleerKern(kern) {
  const mist = KERN_NODIG.filter((k) => typeof kern?.[k] !== 'function');
  if (mist.length) throw new ProefFout(`De kernmodules ontbreken: ${mist.join(', ')}.`);
  return kern;
}

const allePlekken = (m) => m.clausules.flatMap((c) => c.openPlekken.map((p) => ({ clausule: c, plek: p })));

// ---------------------------------------------------------------------------------------------
// Metis: alleen lezen wat in de opname staat. Een kans is een signaal; hij verandert niets aan waarde of zekerheid.

/** Een kans in Nederlandse notatie met twee decimalen (0.206 → "0,21"). */
export const kansTekst = (x) => (typeof x === 'number' && Number.isFinite(x) ? x.toFixed(2).replace('.', ',') : 'n.v.t.');

/** De kans van één kandidaat met de rondes erachter, of null als Metis hem niet beoordeelde. */
export function metisKans(metis) {
  if (typeof metis?.kans !== 'number') return null;
  const kansen = Array.isArray(metis.kansen) ? metis.kansen : [];
  const spreiding = typeof metis.spreiding === 'number' ? metis.spreiding : null;
  return {
    kans: metis.kans,
    kansen,
    spreiding,
    tekst: kansTekst(metis.kans),
    rondes: kansen.length > 1 ? `twee rondes: ${kansen.map(kansTekst).join(' en ')}; spreiding ${kansTekst(spreiding)}` : 'één ronde (één kandidaat), geen spreiding',
  };
}

const vlaggenVan = (v) => v?.signalen?.vlaggen ?? [];

/** De Metis-aanroepen van één voorstel uit het spoor: state, vragen en antwoorden per ronde. */
export function metisSpoor(opname, voorstelId) {
  return (opname.spoor.metis ?? []).filter((a) => a.voorstelId === voorstelId);
}

/** Het verbruik en de uitkomst van Metis, apart van de aanroepen van het taalmodel. Null zonder Metis in de opname. */
export function metisFeiten(m) {
  return rondeFeiten(m.metis);
}

/** Dezelfde boekhouding voor elke Metis-ronde (per waarde, per gekozen clausule, per afgevallen clausule). */
export function rondeFeiten(x) {
  if (!x) return null;
  return {
    model: x.model ?? null,
    beschikbaar: x.beschikbaar !== false,
    aanroepen: x.aanroepen ?? 0,
    invoerTokens: x.invoerTokens ?? null,
    energieWh: x.energieWh ?? null,
    co2Gram: x.co2Gram ?? null,
    fouten: x.fouten ?? 0,
    gesignaleerd: x.gesignaleerd ?? 0,
    gevlagd: x.gevlagd ?? 0,
  };
}

const RONDES = [
  ['waarden', 'metis', 'per waarde'],
  ['clausules', 'metisClausules', 'per gekozen clausule'],
  ['afvallers', 'metisAfvallers', 'per afgevallen clausule'],
];

/** De Metis-rondes die in de opname staan, elk met zijn eigen verbruik. Nooit bij elkaar of bij het taalmodel opgeteld. */
export function metisRondes(m) {
  return RONDES.filter(([, veld]) => m[veld]).map(([k, veld, label]) => ({ k, label, ...rondeFeiten(m[veld]) }));
}

// ---------------------------------------------------------------------------------------------
// Metis per clausule: vier kansen en vaste vlaggen. Een signaal; selectie en tekst veranderen niet.

export const CLAUSULE_KANSEN = ['toetsbaar', 'maas', 'uitsluiting', 'relevant'];

export const VLAG_LABEL = {
  'niet-toetsbaar': 'niet toetsbaar',
  maas: 'mogelijke maas',
  uitsluiting: 'uitsluiting op herkomst',
  'mogelijk-niet-relevant': 'mogelijk niet relevant',
  'mogelijk-gemist': 'mogelijk gemist',
};

/** Zoals de kern: drie decimalen als een kans net onder 0,5 anders als "0,50" naast een vlag "onder 0,5" zou staan. */
export const clausuleKansTekst = (x) => (typeof x === 'number' && x < 0.5 && Number(x.toFixed(2)) >= 0.5 ? x.toFixed(3).replace('.', ',') : kansTekst(x));

const nlGetallen = (t) => String(t ?? '').replace(/(\d)\.(\d)/g, '$1,$2');

/** Kansen en vlaggen van één gekozen clausule, of null als Metis haar niet voorgelegd kreeg. */
export function clausuleSignaal(c) {
  if (!c?.signalen && !c?.metis) return null;
  return {
    kansen: c.metis ? CLAUSULE_KANSEN.map((id) => ({ id, kans: c.metis[id] ?? null, tekst: clausuleKansTekst(c.metis[id]) })) : [],
    vlaggen: vlaggenVan(c),
    reden: c.signalen?.reden ?? null,
  };
}

/** Het overzicht "Clausules volgens Metis". Null als de opname geen ronde per clausule heeft. */
export function clausulesMetis(opname, m) {
  const x = m.metisClausules;
  if (!x) return null;
  const spoor = new Map((opname.spoor.metisClausules ?? []).map((a) => [a.clausuleId, a]));
  const clausules = m.clausules.map((c, i) => ({
    nr: `C-${String(i + 1).padStart(2, '0')}`,
    id: c.id,
    titel: c.titel,
    hoofdstuk: c.hoofdstuk ?? null,
    ...(clausuleSignaal(c) ?? { kansen: [], vlaggen: [], reden: 'Metis heeft deze clausule niet beoordeeld.' }),
    spoor: spoor.get(c.id) ?? null,
  }));
  return {
    model: x.model ?? null,
    totaal: clausules.length,
    gesignaleerd: x.gesignaleerd ?? 0,
    gevlagd: x.gevlagd ?? 0,
    fouten: x.fouten ?? 0,
    reden: x.beschikbaar === false ? x.reden ?? null : null,
    perVlag: Object.entries(x.perVlag ?? {}).map(([code, aantal]) => ({ code, label: VLAG_LABEL[code] ?? code, aantal, regel: nlGetallen(x.vlagRegels?.[code]) })),
    clausules,
  };
}

export function filterClausules(clausules, filter = 'alle') {
  return filter === 'gevlagd' ? clausules.filter((c) => c.vlaggen.length) : [...clausules];
}

/** Wat Metis over één afgevallen clausule zei, of null als de opname daar niets over heeft. */
export function afvallerSignaal(a) {
  if (!a?.signalen && !a?.metis) return null;
  const relevant = a.metis?.relevant;
  return {
    kans: typeof relevant === 'number' ? clausuleKansTekst(relevant) : null,
    mogelijkGemist: vlaggenVan(a).find((x) => x.code === 'mogelijk-gemist') ?? null,
    reden: a.signalen?.reden ?? null,
  };
}

/** Telling over de afvallers. `beschikbaar` is false zolang de opname deze ronde niet heeft. */
export function afvallersMetis(opname) {
  const m = opname.meetbaar;
  const alle = (m.selectie?.afvallers ?? []).map(afvallerSignaal).filter(Boolean);
  return {
    beschikbaar: Boolean(m.metisAfvallers),
    beoordeeld: alle.filter((x) => x.kans != null).length,
    nietBeoordeeld: alle.filter((x) => x.kans == null).length,
    mogelijkGemist: alle.filter((x) => x.mogelijkGemist).length,
  };
}

/** De afvallers uit selectie() per regel en reden; met 'gemist' alleen die Metis als mogelijk gemist vlagt. */
export function filterAfvallers(groepen, filter = 'alle') {
  if (filter !== 'gemist') return groepen;
  return groepen
    .map((g) => {
      const redenen = g.redenen.map((r) => ({ ...r, items: r.items.filter((a) => afvallerSignaal(a)?.mogelijkGemist) })).filter((r) => r.items.length);
      return { ...g, redenen, aantal: redenen.reduce((t, r) => t + r.items.length, 0) };
    })
    .filter((g) => g.aantal);
}

/** De Metis-aanroep over één afgevallen clausule uit het spoor, of null. */
export function afvallerSpoor(opname, id) {
  return (opname.spoor.metisAfvallers ?? []).find((a) => (a.afvallerId ?? a.clausuleId ?? a.id) === id) ?? null;
}

/** Sorteert de kaarten: 'regeltabel' (zoals de opname) of 'metis' (de vaste regel uit beoordelingsvolgorde). */
export function sorteerGrootheden(gs, m, volgorde = 'regeltabel') {
  const ids = m.beoordelingsvolgorde?.ids;
  if (volgorde !== 'metis' || !ids?.length) return [...gs];
  const plaats = new Map(ids.map((id, i) => [id, i]));
  const op = (g) => plaats.get(g.id) ?? ids.length;
  return [...gs].sort((a, b) => op(a) - op(b));
}

/** Feiten van de run: casus, model, aanroepen, tokens, energie, duur. */
export function feiten(opname) {
  const m = opname.meetbaar;
  const ai = m.ai ?? {};
  return {
    casus: m.casus?.naam ?? opname.casusId,
    organisatie: m.casus?.organisatie ?? null,
    voorbeeld: m.casus?.voorbeeld === true,
    mock: opname.mock === true,
    gemaakt: opname.gemaakt ?? null,
    model: ai.model ?? null,
    aanroepen: ai.aanroepen ?? opname.spoor.aanroepen.length,
    invoerTokens: ai.invoerTokens ?? null,
    uitvoerTokens: ai.uitvoerTokens ?? null,
    energieWh: ai.energieWh ?? null,
    co2Gram: ai.co2Gram ?? null,
    fouten: ai.fouten ?? 0,
    duurMs: m.duurMs ?? null,
    versie: m.versie ?? null,
    metis: metisFeiten(m),
    metisRondes: metisRondes(m),
  };
}

/** Het profiel dat in de prompts aan het model is meegegeven (blok OPDRACHT). Uit het spoor, niet verzonnen. */
export function opdrachtUitSpoor(opname) {
  for (const a of opname.spoor.aanroepen) {
    const t = String(a.gebruiker ?? '');
    const i = t.indexOf('\nOPDRACHT\n');
    if (i < 0) continue;
    const rest = t.slice(i + '\nOPDRACHT\n'.length);
    const eind = rest.indexOf('\n\nBRONPASSAGES');
    try {
      return JSON.parse(eind >= 0 ? rest.slice(0, eind) : rest);
    } catch {
      /* volgende aanroep proberen */
    }
  }
  return null;
}

/** De casusvelden zoals de opname ze bewaart, plus de feiten die code uit de casus invulde (met afleiding). */
export function casusVelden(opname) {
  const m = opname.meetbaar;
  const c = m.casus ?? {};
  const velden = [
    ['Naam', c.naam],
    ['Organisatie', c.organisatie],
    [m.profielHerberekend ? 'Niveau in de opname (aanname, vóór de matrix)' : 'Niveau (aanname)', Number.isInteger(c.niveau) ? `SEAL-${c.niveau}` : null],
    ['Herkomst niveau', m.profielHerberekend && c.niveauHerkomst ? `${c.niveauHerkomst} (Tekst uit de opname van vóór de matrix. Het niveauprofiel komt nu uit de matrix K×D; zie "Invoer: niveauprofiel per SOV-doel".)` : c.niveauHerkomst],
    ['Tendersoort', c.tendersoort],
    ['Voorbeeldcasus', c.voorbeeld === true ? 'ja: zelfgekozen voorbeeldwaarden, geen echte aanbesteding' : 'nee'],
    ['Uitgesloten bronnen (leave-one-out)', (c.uitsluitenBronnen ?? []).length ? c.uitsluitenBronnen.join(', ') : c.voorbeeld === true ? 'geen (er is geen eigen aanbestedingsdocument)' : 'geen'],
  ].filter(([, v]) => v != null && v !== '');
  const opdracht = opdrachtUitSpoor(opname);
  const ingevuld = allePlekken(m)
    .filter(({ plek }) => (plek.soort === 'aanbestedingsfeit' || plek.soort === 'profielkeuze') && plek.waarde)
    .map(({ clausule, plek }) => ({ clausuleId: clausule.id, titel: clausule.titel, label: plek.label, waarde: plek.waarde, afleiding: plek.afleiding ?? null, herkomst: plek.herkomst ?? null }));
  return { velden, opdracht, ingevuld };
}

/** Aantal passages dat de opname voor de documenten van de inkoper meldt (logstap "bronnen"), of null. */
function gemeldePassages(m) {
  const stap = (m.log ?? []).find((l) => l.actie === 'bronnen' && /document/.test(l.uitkomst ?? ''));
  const r = stap ? /\((\d+) passages?\)/.exec(stap.uitkomst) : null;
  return r ? Number(r[1]) : null;
}

/** De documenten van de inkoper, met de tekst opgebouwd uit de passages in het spoor (deel 1, 2, …). */
export function inkoperDocumenten(opname) {
  const m = opname.meetbaar;
  const passages = Object.values(opname.spoor.passages ?? {});
  const gemeld = gemeldePassages(m);
  const docs = (m.casus?.inkoperDocumenten ?? []).map((d) => {
    const delen = passages
      .filter((p) => p.bronId === d.bronId)
      .map((p) => ({ ...p, n: Number(/#(\d+)$/.exec(p.id)?.[1] ?? 0) }))
      .sort((a, b) => a.n - b.n);
    const nrs = delen.map((p) => p.n);
    const aaneengesloten = nrs.every((n, i) => n === i + 1);
    return { bronId: d.bronId, titel: d.titel, delen, tekst: delen.map((p) => p.tekst).join('\n\n'), aaneengesloten };
  });
  const totaal = docs.reduce((s, d) => s + d.delen.length, 0);
  const volledig = gemeld == null ? null : gemeld === totaal && docs.every((d) => d.aaneengesloten);
  return docs.map((d) => ({ ...d, volledig, gemeldePassages: gemeld }));
}

/** Octavians selectie: gekozen per hoofdstuk, afvallers per regel en daarbinnen per reden. */
export function selectie(opname) {
  const m = opname.meetbaar;
  const s = m.selectie ?? {};
  const gekozenPerHoofdstuk = new Map();
  for (const c of m.clausules) {
    const h = c.hoofdstuk ?? 'Zonder hoofdstuk';
    if (!gekozenPerHoofdstuk.has(h)) gekozenPerHoofdstuk.set(h, []);
    gekozenPerHoofdstuk.get(h).push(c);
  }
  const perRegel = new Map();
  for (const a of s.afvallers ?? []) {
    if (!perRegel.has(a.regel)) perRegel.set(a.regel, new Map());
    const r = perRegel.get(a.regel);
    if (!r.has(a.reden)) r.set(a.reden, []);
    r.get(a.reden).push(a);
  }
  const afvallers = [...perRegel].map(([regel, redenen]) => ({
    regel,
    aantal: [...redenen.values()].reduce((t, l) => t + l.length, 0),
    redenen: [...redenen].map(([reden, items]) => ({ reden, items })),
  })).sort((a, b) => b.aantal - a.aantal || a.regel.localeCompare(b.regel));
  return {
    bron: s.bron ?? null,
    bibliotheek: s.bibliotheek?.aantal ?? m.clausules.length + (s.afvallers ?? []).length,
    gekozen: m.clausules.length,
    afgevallen: (s.afvallers ?? []).length,
    gekozenPerHoofdstuk: [...gekozenPerHoofdstuk].map(([hoofdstuk, clausules]) => ({ hoofdstuk, clausules })),
    afvallers,
    redenGekozenInOpname: m.clausules.some((c) => c.reden != null),
  };
}

// ---------------------------------------------------------------------------------------------
// Open plekken

/** Wat er met één open plek gebeurt, op grond van soort, status en wie (zoals de kern ze vastlegde). */
export function plekUitkomst(m, plek) {
  if ((plek.soort === 'aanbestedingsfeit' || plek.soort === 'profielkeuze') && plek.waarde) {
    return { soort: 'code', tekst: `ingevuld door code: ${plek.waarde}`, detail: [plek.afleiding, plek.herkomst && `herkomst: ${plek.herkomst}`].filter(Boolean).join(' · ') || null };
  }
  if (plek.soort === 'meetwaarde') {
    const v = (m.voorstellen ?? []).find((x) => x.id === plek.voorstelId);
    if (plek.status === 'voorgesteld') return { soort: 'voorstel', tekst: `voorstel: ${plek.waarde}`, detail: v ? `${v.zekerheid}% volgens regel` : null, voorstelId: plek.voorstelId };
    if (plek.status === 'eenheid-past-niet') return { soort: 'ambtenaar', tekst: 'open: de ambtenaar vult in (eenheid past niet)', detail: plek.reden ?? null, voorstelId: plek.voorstelId };
    return { soort: 'ambtenaar', tekst: 'open: de ambtenaar vult in (geen waarde uit de bronnen)', detail: plek.reden ?? null, voorstelId: plek.voorstelId };
  }
  if (plek.soort === 'inschrijver') return { soort: 'inschrijver', tekst: 'open: in te vullen door inschrijver', detail: plek.toelichting ?? null };
  if (plek.soort === 'beleidskeuze') return { soort: 'inkoper', tekst: 'open: beleidskeuze van de inkoper (geen voorstel)', detail: plek.toelichting ?? null };
  return { soort: 'inkoper', tekst: 'open: in te vullen door inkoper', detail: plek.reden ?? plek.toelichting ?? null };
}

/** Alle open plekken, gegroepeerd per soort, met de uitkomst. */
export function openPlekken(m) {
  const alle = allePlekken(m).map(({ clausule, plek }) => ({ clausuleId: clausule.id, clausuleTitel: clausule.titel, plek, uitkomst: plekUitkomst(m, plek) }));
  const groepen = SOORTEN.map((soort) => ({ soort, label: SOORT_LABEL[soort], plekken: alle.filter((x) => x.plek.soort === soort) })).filter((g) => g.plekken.length);
  const perUitkomst = {};
  for (const x of alle) perUitkomst[x.uitkomst.soort] = (perUitkomst[x.uitkomst.soort] ?? 0) + 1;
  return { totaal: alle.length, groepen, perUitkomst, alle };
}

// ---------------------------------------------------------------------------------------------
// Grootheden (één voorstel per grootheid)

export function bronSoortLabel(soort) {
  if (soort === 'wet') return 'wet';
  if (['norm', 'handreiking', 'beleid', 'voorwaarden'].includes(soort)) return 'norm';
  if (soort === 'inkoper') return 'document van de inkoper';
  if (soort === 'aanbesteding') return 'precedent';
  return soort ? `onbekend (${soort})` : null;
}

const GETALWOORDEN = ['een', 'één', 'twee', 'drie', 'vier', 'vijf', 'zes', 'zeven', 'acht', 'negen', 'tien', 'elf', 'twaalf', 'dertien', 'veertien', 'vijftien', 'twintig', 'dertig', 'veertig', 'vijftig', 'zestig', 'negentig', 'honderd'];

/** Delen van `tekst` met de waarde gemarkeerd: [{ t, m }]. Eerst de hele waarde (hoofdletterongevoelig), anders elk
 *  getal of getalwoord uit de waarde, van links naar rechts. Alleen voor de weergave; de controle zelf doet de kern. */
export function markeer(tekst, waarde) {
  const t = String(tekst ?? '');
  if (!waarde || !t) return [{ t, m: false }];
  const laag = t.toLowerCase();
  const heel = String(waarde).toLowerCase().trim();
  const bereiken = [];
  const i = laag.indexOf(heel);
  if (heel && i >= 0) bereiken.push([i, i + heel.length]);
  else {
    let cursor = 0;
    for (const w of heel.split(/[\s()]+/).filter(Boolean)) {
      const kaal = w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}%]+$/gu, '');
      if (!kaal || !(/\d/.test(kaal) || GETALWOORDEN.includes(kaal))) continue;
      let j = laag.indexOf(kaal, cursor);
      if (j < 0) j = laag.indexOf(kaal);
      if (j < 0) continue;
      bereiken.push([j, j + kaal.length]);
      cursor = j + kaal.length;
    }
  }
  bereiken.sort((a, b) => a[0] - b[0]);
  const uit = [];
  let pos = 0;
  for (const [a, b] of bereiken) {
    if (a < pos) continue;
    if (a > pos) uit.push({ t: t.slice(pos, a), m: false });
    uit.push({ t: t.slice(a, b), m: true });
    pos = b;
  }
  if (pos < t.length) uit.push({ t: t.slice(pos), m: false });
  return uit;
}

/** De alternatieven van een voorstel (veld `alternatieven`, zelfde velden als een voorstel). Leeg als het veld ontbreekt. */
export function alternatieven(v) {
  return (Array.isArray(v?.alternatieven) ? v.alternatieven : [])
    .map((a, index) => ({ ...a, index }))
    .filter((a) => a && typeof a.waarde === 'string' && a.waarde.trim());
}

// Antwoorden uit de classificatietoets als bron. De titel van de bron zegt wie antwoordde: de inkoper, of het team met
// een voorbeeldantwoord. Een voorbeeld mag nooit als antwoord van de inkoper op de pagina komen.

/** Het vraagnummer van een toetsbron ("toets:B7" → "B7"), of null bij elke andere bron. */
export const toetsVraag = (bron) => /^toets:([^#]+)/.exec(bron?.bronId ?? '')?.[1] ?? null;

/** De soort van een bron voor de weergave; een toetsantwoord is geen "document van de inkoper". */
export function bronSoortVan(bron) {
  if (!toetsVraag(bron)) return bronSoortLabel(bron?.soort);
  return /voorbeeld/i.test(bron.titel ?? '') ? 'voorbeeld-toetsantwoord, niet van de inkoper' : 'toetsantwoord van de inkoper';
}

export function bronNaam(bron) {
  if (!bron) return 'onbekende bron';
  const vraag = toetsVraag(bron);
  if (vraag) return bron.titel ?? `Classificatietoets, vraag ${vraag} (antwoord van de inkoper)`;
  return [bron.titel ?? bron.bronId, bron.plaats].filter(Boolean).join(', ');
}

/** Per grootheid de kaartgegevens: voorstel, citaat met markering, bron, controles, zekerheid, spoor, clausules. */
export function grootheden(opname, m) {
  const titel = new Map(m.clausules.map((c) => [c.id, c.titel]));
  return m.voorstellen.map((v) => {
    const aanroep = opname.spoor.aanroepen.find((a) => a.voorstelId === v.id) ?? null;
    const passages = (v.passageIds ?? []).map((id) => opname.spoor.passages?.[id] ?? { id, bronId: id.split('#')[0], titel: null, plaats: null, tekst: null });
    const plekken = (v.gebruiktIn ?? []).map((g) => {
      const c = m.clausules.find((x) => x.id === g.clausuleId);
      const p = c?.openPlekken.find((x) => x.nr === g.plekNr);
      return { ...g, titel: titel.get(g.clausuleId) ?? g.clausuleId, status: p?.status ?? null, reden: p?.reden ?? null, label: p?.label ?? null };
    });
    return {
      id: v.id,
      naam: v.naam,
      grootheid: v.grootheid,
      eenheid: v.eenheid,
      status: v.status,
      statusLabel: STATUS_VOORSTEL[v.status] ?? v.status,
      waarde: v.waarde,
      citaat: v.citaat,
      citaatDelen: markeer(v.citaat, v.waarde),
      bron: v.bron,
      bronSoort: bronSoortVan(v.bron),
      voorsteller: voorsteller(v),
      controles: v.controles ?? {},
      zekerheid: v.zekerheid,
      zekerheidRegel: v.zekerheidRegel,
      label: v.label,
      toelichting: v.toelichting,
      afgewezenDoorCode: v.afgewezen ?? null,
      kanAkkoord: Boolean(v.waarde) && v.controles?.citaatInBron === true,
      regel: v.bronnen?.regel ?? null,
      toegestaan: v.bronnen?.toegestaan ?? [],
      passages,
      plekken,
      aanroep,
      alternatieven: alternatieven(v).map((a) => ({
        ...a,
        bronSoort: bronSoortVan(a.bron),
        citaatDelen: markeer(a.citaat, a.waarde),
        metisKans: metisKans(a.metis),
        pastBeter: vlaggenVan(v).some((x) => x.code === 'alternatief-past-beter' && x.alternatief === a.index),
      })),
      metisKans: metisKans(v.metis),
      vlaggen: vlaggenVan(v),
      metisReden: v.signalen?.reden ?? null,
      metisSpoor: metisSpoor(opname, v.id),
      beoordeling: v.beoordeling ?? { status: 'open' },
    };
  });
}

// ---------------------------------------------------------------------------------------------
// Browserstaat: een lijst acties, afgespeeld met de kernfuncties

export function staatSleutel(opname) {
  return `inkooptafel-proef:${opname.casusId}:${opname.gemaakt}`;
}

/**
 * Met een kd-blok rekent de kern doelen die de casusaanname nog volgen opnieuw uit met maakNiveauprofiel.
 * `profielOpname` bewaart het oorspronkelijke profiel. `profielHerberekend.doelen` noemt de herberekende doelen;
 * `gelijk` geeft aan of ze allemaal op het aangenomen casusniveau uitkomen.
 */
export function metMatrixProfiel(opname, kd, kern) {
  const m = opname?.meetbaar;
  if (!kd || !m?.profiel || typeof kern?.maakNiveauprofiel !== 'function') return opname;
  const aanname = m.casus?.niveau;
  const aannames = Object.entries(m.profiel).filter(([, p]) => p?.herkomst === 'aanname casus' && p.geschiedenis?.length === 0);
  if (!aannames.length) return opname;
  let matrix;
  try {
    matrix = kern.maakNiveauprofiel({ selectie: { niveau: aanname, niveauHerkomst: m.casus?.niveauHerkomst ?? null }, kd });
  } catch {
    return opname;
  }
  const profiel = { ...m.profiel };
  const doelen = [];
  for (const [doel, { ondergrens, ondergrensHerkomst }] of aannames) {
    if (!Object.hasOwn(matrix, doel)) continue;
    profiel[doel] = {
      ...matrix[doel],
      ...(ondergrens > 0 ? { ondergrens, ondergrensHerkomst } : {}),
    };
    doelen.push(doel);
  }
  if (!doelen.length) return opname;
  const gelijk = doelen.every((doel) => profiel[doel].niveau === aanname);
  return {
    ...opname,
    meetbaar: { ...m, profiel, profielOpname: m.profiel, profielHerberekend: { aanname: aanname ?? null, gelijk, doelen } },
  };
}

/** Speelt de acties af op de opname. Een actie die de kern weigert, wordt overgeslagen en gemeld. */
export function pasActiesToe(opname, acties, kern) {
  controleerKern(kern);
  let m = opname.meetbaar;
  const toegepast = [];
  const overgeslagen = [];
  for (const a of Array.isArray(acties) ? acties : []) {
    const nu = () => new Date(a?.op ?? 0);
    try {
      if (a?.type === 'oordeel') m = kern.beoordeelVoorstel(m, a.voorstelId, oordeelInvoer(a), nu);
      else if (a?.type === 'profiel') m = kern.wijzigProfiel(m, a.doel, a.niveau, a.reden, a.door, nu);
      else throw new ProefFout(`Onbekende actie: ${String(a?.type)}`);
      toegepast.push(a);
    } catch (e) {
      overgeslagen.push({ actie: a, fout: e?.message ?? String(e) });
    }
  }
  return { meetbaar: m, toegepast, overgeslagen };
}

/** Probeer één nieuwe actie; gooit de fout van de kern door, zodat de pagina hem bij het formulier kan tonen. */
export function probeerActie(m, actie, kern) {
  const nu = () => new Date(actie.op);
  if (actie.type === 'oordeel') return kern.beoordeelVoorstel(m, actie.voorstelId, oordeelInvoer(actie), nu);
  if (actie.type === 'profiel') return kern.wijzigProfiel(m, actie.doel, actie.niveau, actie.reden, actie.door, nu);
  throw new ProefFout(`Onbekende actie: ${String(actie.type)}`);
}

/** Invoer voor beoordeelVoorstel. Een gekozen alternatief gaat als index naar de kern, zodat waarde, bron en citaat
 *  van dat alternatief meegaan naar het PvE; dan geen losse waarde meesturen (de kern weigert beide tegelijk). */
function oordeelInvoer(a) {
  if (Number.isInteger(a.alternatief)) return { oordeel: 'andere-waarde', alternatief: a.alternatief, reden: a.reden, door: a.door };
  return { oordeel: a.oordeel, waarde: a.waarde, reden: a.reden, door: a.door };
}

/** De actie die hoort bij het kiezen van een alternatief: oordeel andere-waarde, reden "alternatief uit <bron>". */
export function actieAlternatief(m, voorstelId, index, door, op) {
  const v = m.voorstellen.find((x) => x.id === voorstelId);
  if (!v) throw new ProefFout(`Onbekend voorstel: ${voorstelId}`);
  const a = alternatieven(v).find((x) => x.index === index);
  if (!a) throw new ProefFout(`Voorstel ${voorstelId} heeft geen alternatief ${index}.`);
  return { type: 'oordeel', voorstelId, oordeel: 'andere-waarde', waarde: a.waarde, reden: `alternatief uit ${bronNaam(a.bron)}`, door, op, alternatief: index };
}

// ---------------------------------------------------------------------------------------------
// Eisentrechter

/** Elke stap van de trechter, berekend uit de opname (en voor de laatste stappen uit de browserstaat). */
export function trechter(opname, m) {
  const s = selectie(opname);
  const alle = allePlekken(m).map((x) => x.plek);
  const meet = alle.filter((p) => p.soort === 'meetwaarde');
  const grootheden = new Set(meet.map((p) => p.grootheid ?? p.voorstelId));
  const gecontroleerd = m.voorstellen.filter((v) => v.waarde && v.controles?.citaatInBron === true);
  const gevlagd = gecontroleerd.filter((v) => vlaggenVan(v).length).length;
  const metisDetail = m.metis?.beschikbaar ? `; ${gevlagd} gevlagd door Metis (signaal, beslist niets)` : '';
  const clausuleDetail = m.metisClausules && m.metisClausules.beschikbaar !== false
    ? `; ${m.clausules.filter((c) => vlaggenVan(c).length).length} van de ${s.gekozen} gekozen clausules gevlagd door Metis (signaal)`
    : '';
  const afv = afvallersMetis(opname);
  const gemistDetail = afv.beschikbaar && afv.beoordeeld ? `; ${afv.mogelijkGemist} afgevallen clausules mogelijk gemist volgens Metis (signaal)` : '';
  const oordeel = (st) => m.voorstellen.filter((v) => (v.beoordeling?.status ?? 'open') === st).length;
  return [
    { k: 'bibliotheek', n: s.bibliotheek, eenheid: 'clausules', label: 'in Octavians bibliotheek', wie: 'regel' },
    { k: 'gekozen', n: s.gekozen, eenheid: 'clausules', label: 'gekozen door de vaste selectie', detail: `${s.afgevallen} afgevallen, elk met regel en reden${clausuleDetail}${gemistDetail}`, wie: 'regel' },
    { k: 'metPlekken', n: m.clausules.filter((c) => c.openPlekken.length).length, eenheid: 'clausules', label: 'met open plekken', detail: `${m.clausules.filter((c) => !c.openPlekken.length).length} zonder open plek gaan ongewijzigd door`, wie: 'code' },
    { k: 'plekken', n: alle.length, eenheid: 'open plekken', label: 'gevonden en ingedeeld per soort', detail: SOORTEN.map((so) => [so, alle.filter((p) => p.soort === so).length]).filter(([, n]) => n).map(([so, n]) => `${n} ${SOORT_LABEL[so].toLowerCase()}`).join(', '), wie: 'regel' },
    { k: 'meetwaarden', n: meet.length, eenheid: 'meetwaarden', label: `in ${grootheden.size} grootheden`, detail: `één aanroep van het taalmodel per grootheid (${grootheden.size})`, wie: 'regel', grootheden: grootheden.size },
    { k: 'gecontroleerd', n: gecontroleerd.length, eenheid: 'voorstellen', label: 'met een gecontroleerd citaat', detail: `${m.voorstellen.length - gecontroleerd.length} grootheden zonder bruikbare waarde${metisDetail}`, wie: 'code' },
    { k: 'goedgekeurd', n: oordeel('akkoord'), eenheid: 'voorstellen', label: 'goedgekeurd door de ambtenaar (live)', detail: `${oordeel('andere-waarde')} aangepast, ${oordeel('afgewezen')} afgewezen, ${oordeel('open')} nog open`, wie: 'ambtenaar', live: true },
  ];
}

// ---------------------------------------------------------------------------------------------
// Redeneerboom

function stap(stapNaam, wie, tekst, detail = null) {
  return { stap: stapNaam, wie, tekst, detail };
}

/** De Metis-stap van een voorstel, of null als de opname geen signalen heeft. */
function metisStap(v) {
  if (!v.signalen) return null;
  const k = metisKans(v.metis);
  if (!k) return stap('Metis', 'metis', 'geen kans', v.signalen.reden ?? null);
  const vlaggen = vlaggenVan(v);
  const detail = [`${k.rondes}.`, ...vlaggen.map((x) => `Vlag: ${x.uitleg}`), 'Alleen een signaal: waarde en zekerheid blijven gelijk.'].join(' ');
  return stap('Metis', 'metis', `kans ${k.tekst} dat de waarde past${vlaggen.length ? ': Metis twijfelt' : ''}`, detail);
}

/** De Metis-stap van een gekozen clausule (op clausuleniveau, niet in de keten van een open plek). */
export function clausuleStap(c) {
  const x = clausuleSignaal(c);
  if (!x) return null;
  if (!x.kansen.length) return stap('Metis', 'metis', 'geen kansen', x.reden);
  const kansen = x.kansen.map((k) => `${k.id} ${k.tekst}`).join(' · ');
  const vlag = x.vlaggen.length ? `: vlag ${x.vlaggen.map((v) => VLAG_LABEL[v.code] ?? v.code).join(', ')}` : '';
  return stap('Metis', 'metis', `${kansen}${vlag}`, [...x.vlaggen.map((v) => v.uitleg), 'Alleen een signaal: selectie en tekst blijven gelijk.'].join(' '));
}

/** De Metis-stap van een afgevallen clausule, of null als de opname daar niets over heeft. */
export function afvallerStap(a) {
  const x = afvallerSignaal(a);
  if (!x) return null;
  if (x.kans == null) return stap('Metis', 'metis', 'niet voorgelegd', x.reden);
  return stap('Metis', 'metis', `relevant ${x.kans}${x.mogelijkGemist ? `: vlag ${VLAG_LABEL['mogelijk-gemist']}` : ''}`, [x.mogelijkGemist?.uitleg, 'Alleen een signaal: de vaste selectie beslist.'].filter(Boolean).join(' '));
}

/** Wie de waarde voorstelde. Een toetsantwoord dat het model niet als passage kreeg, komt uit een vaste regel. */
export function voorsteller(v) {
  const vraag = toetsVraag(v?.bron);
  return vraag && !(v.passageIds ?? []).some((id) => toetsVraag({ bronId: id }) === vraag) ? 'regel' : 'taalmodel';
}

function oordeelStap(v) {
  const b = v?.beoordeling ?? { status: 'open' };
  const kans = typeof b.metisKans === 'number' ? ` · kans volgens Metis ${Number.isInteger(b.alternatief) ? 'voor dit alternatief ' : ''}${kansTekst(b.metisKans)}` : '';
  if (b.status === 'akkoord') return stap('Oordeel', 'ambtenaar', `akkoord met "${b.waarde}"`, `door ${b.door}${b.reden ? `: ${b.reden}` : ''}${kans}`);
  if (b.status === 'andere-waarde') return stap('Oordeel', 'ambtenaar', `andere waarde "${b.waarde}" (aangepast door ambtenaar)`, `door ${b.door}: ${b.reden}${kans}`);
  if (b.status === 'afgewezen') return stap('Oordeel', 'ambtenaar', 'afgewezen: de inkoper vult in', `door ${b.door}: ${b.reden}`);
  return stap('Oordeel', 'ambtenaar', 'nog niet beoordeeld');
}

/** De keten voor één open plek: soort → (grootheid → passages → voorstel → controles → zekerheid → Metis → oordeel). */
export function plekKeten(opname, m, plek) {
  const s = [stap('Soort', 'regel', SOORT_LABEL[plek.soort] ?? plek.soort, [plek.regel, plek.toelichting].filter(Boolean).join(': '))];
  if (plek.soort === 'aanbestedingsfeit' || plek.soort === 'profielkeuze') {
    if (plek.waarde) s.push(stap('Invullen', 'code', `ingevuld: ${plek.waarde}`, [plek.afleiding, plek.herkomst && `herkomst: ${plek.herkomst}`].filter(Boolean).join(' · ') || null));
    else s.push(stap('Invullen', 'code', 'open: in te vullen door inkoper', plek.reden ?? null));
    return s;
  }
  if (plek.soort !== 'meetwaarde') {
    const u = plekUitkomst(m, plek);
    s.push(stap('Uitkomst', 'regel', u.tekst, plek.reden ?? null));
    return s;
  }
  const v = m.voorstellen.find((x) => x.id === plek.voorstelId);
  if (!v) {
    s.push(stap('Grootheid', 'regel', 'geen voorstel gevonden in de opname', plek.voorstelId ?? null));
    return s;
  }
  s.push(stap('Grootheid', 'regel', v.naam, `${v.bronnen?.regel ?? plek.regel} (regel van ons, geen bron); eenheid ${v.eenheid}`));
  const titels = [...new Set((v.passageIds ?? []).map((id) => (toetsVraag({ bronId: id }) ? bronNaam({ bronId: id }) : opname.spoor.passages?.[id]?.titel ?? id.split('#')[0])))];
  s.push(stap('Passages', 'code', `${(v.passageIds ?? []).length} passages (BM25) uit ${titels.length} bronnen`, titels.join('; ')));
  if (v.waarde) s.push(stap('Voorstel', voorsteller(v), `"${v.waarde}" uit ${bronNaam(v.bron)}`, v.toelichting ?? null));
  else s.push(stap('Voorstel', 'taalmodel', STATUS_VOORSTEL[v.status] ?? v.status, v.toelichting ?? null));
  if (v.status !== 'geen-waarde' && v.status !== 'geen-passages' && v.status !== 'niet-gedraaid') {
    const c = v.controles ?? {};
    const ja = (x) => (x === true ? 'ja' : x === false ? 'nee' : 'niet gecontroleerd');
    let t = `citaat letterlijk: ${ja(c.citaatInBron)}; ${c.waardeUitTabel === undefined ? `waarde in citaat: ${ja(c.waardeInCitaat)}` : `waarde volgt uit de vaste tabel: ${ja(c.waardeUitTabel)}`}`;
    if (plek.status === 'eenheid-past-niet') t += '; eenheid past niet bij deze plek';
    s.push(stap('Controles', 'code', t, plek.status === 'eenheid-past-niet' ? plek.reden : v.afgewezen?.reden ?? null));
  }
  s.push(stap('Zekerheid', 'regel', `${v.zekerheid}%`, v.zekerheidRegel ?? null));
  const metis = metisStap(v);
  if (metis) s.push(metis);
  s.push(oordeelStap(v));
  return s;
}

/** Het hele model van de boom: selectie, afvallers, en elke gekozen clausule met elke open plek. Niets valt weg. */
export function boomModel(opname, m) {
  const s = selectie(opname);
  const vaag = m.vaag ?? [];
  const clausules = m.clausules.map((c, i) => ({
    nr: `C-${String(i + 1).padStart(2, '0')}`,
    id: c.id,
    titel: c.titel,
    soortRegel: c.soortRegel,
    sov: c.sov ?? [],
    vaag: vaag.filter((x) => x.clausuleId === c.id),
    metisStap: clausuleStap(c),
    gevlagd: vlaggenVan(c).length,
    plekken: c.openPlekken.map((p) => ({ nr: p.nr, label: p.label, soort: p.soort, uitkomst: plekUitkomst(m, p), keten: plekKeten(opname, m, p) })),
  }));
  return { selectie: s, clausules, aantalPlekken: clausules.reduce((t, c) => t + c.plekken.length, 0) };
}

// ---------------------------------------------------------------------------------------------
// PvE: waarden in de definitieve tekst markeren (de tekst zelf komt uit maakMeetbaarPve)

/** Splitst een definitieve lidtekst in delen; elk deel dat de tekst van een plek is, krijgt die plek erbij.
 *  Van links naar rechts, in de volgorde van de plekken. → { delen: [{ t, plek? }], gevonden, gemist } */
export function pveDelen(lid, plekken) {
  const t = String(lid);
  const delen = [];
  let pos = 0;
  let gevonden = 0;
  const gemist = [];
  for (const p of plekken) {
    const j = t.indexOf(p.tekst, pos);
    if (j < 0 || !p.tekst) {
      gemist.push(p);
      continue;
    }
    if (j > pos) delen.push({ t: t.slice(pos, j) });
    delen.push({ t: p.tekst, plek: p });
    pos = j + p.tekst.length;
    gevonden++;
  }
  if (pos < t.length) delen.push({ t: t.slice(pos) });
  return { delen, gevonden, gemist };
}

/** De plekken met een waarde waarvoor een zekerheid of een Metis-kans bestaat, als tekst voor de weergave. */
export function pveSignalen(plekken, voorstellen = []) {
  return plekken
    .map((p) => {
      const delen = [];
      if (typeof p.zekerheid === 'number' && p.zekerheid > 0) delen.push(`zekerheid ${p.zekerheid}% volgens regel`);
      if (typeof p.metisKans === 'number') delen.push(`kans volgens Metis ${kansTekst(p.metisKans)}`);
      // niet p.label: na een oordeel staat daar de status ("alternatief gekozen door ambtenaar")
      const naam = voorstellen.find((v) => v.id === p.voorstelId)?.naam ?? `plek ${p.nr}`;
      return delen.length ? { nr: p.nr, naam, voorstelId: p.voorstelId, tekst: delen.join(' · ') } : null;
    })
    .filter(Boolean);
}

/** Per clausule van het PvE de leden als delen. */
export function pveWeergave(pve) {
  return pve.clausules.map((c) => ({
    ...c,
    leden: c.tekst.map((lid, i) => pveDelen(lid, c.plekken.filter((p) => p.lid === i).sort((a, b) => a.nr - b.nr))),
  }));
}

/** De SEAL-eisen van één doel in de twee delen van het PvE; ook een leeg deel blijft staan. */
export function pveSealDelen(eisen) {
  return [['minimumeis', 'Minimumeisen (knock-out)'], ['gunningscriterium', 'Gunningscriteria']]
    .map(([vorm, titel]) => ({ vorm, titel, eisen: eisen.filter((e) => e.vorm === vorm) }));
}

// ---------------------------------------------------------------------------------------------
// Aantallen voor het swimlane-diagram en "wat ontbreekt nog"

export function swimlaneCijfers(opname) {
  const m = opname.meetbaar;
  const s = selectie(opname);
  const op = openPlekken(m);
  const f = feiten(opname);
  const meet = op.alle.filter((x) => x.plek.soort === 'meetwaarde');
  return {
    niveau: m.casus?.niveau ?? null,
    bibliotheek: s.bibliotheek,
    gekozen: s.gekozen,
    afgevallen: s.afgevallen,
    afvallersPerRegel: s.afvallers.map((a) => [a.regel, a.aantal]),
    metPlekken: m.clausules.filter((c) => c.openPlekken.length).length,
    plekken: op.totaal,
    metSov: m.clausules.filter((c) => (c.sov ?? []).length).length,
    perSoort: Object.fromEntries(op.groepen.map((g) => [g.soort, g.plekken.length])),
    meetwaarden: meet.length,
    grootheden: m.voorstellen.length,
    gecontroleerd: m.voorstellen.filter((v) => v.waarde && v.controles?.citaatInBron === true).length,
    geenWaarde: m.voorstellen.filter((v) => !v.waarde).length,
    model: f.model,
    aanroepen: f.aanroepen,
    metisAanroepen: f.metis?.aanroepen ?? 0,
    metisGesignaleerd: f.metis?.gesignaleerd ?? 0,
    metisGevlagd: f.metis?.gevlagd ?? 0,
    clausulesPve: m.clausules.length,
    ...(m.metisClausules ? { metisClausuleAanroepen: m.metisClausules.aanroepen ?? 0, metisClausulesGevlagd: m.metisClausules.gevlagd ?? 0 } : {}),
    ...(m.metisAfvallers ? { metisAfvallerAanroepen: m.metisAfvallers.aanroepen ?? 0, metisAfvallersGemist: afvallersMetis(opname).mogelijkGemist } : {}),
  };
}

/** Wat ontbreekt nog: eerlijk, uit de opname. */
export function ontbreekt(opname, m) {
  const op = openPlekken(m);
  const perBewijs = new Map();
  for (const c of m.clausules) perBewijs.set(c.bewijsRegel ?? 'onbekend', (perBewijs.get(c.bewijsRegel ?? 'onbekend') ?? 0) + 1);
  return {
    geenWaarde: m.voorstellen.filter((v) => !v.waarde).map((v) => ({ id: v.id, naam: v.naam, reden: v.toelichting })),
    eenheidPastNiet: op.alle.filter((x) => x.plek.status === 'eenheid-past-niet').map((x) => ({ clausuleId: x.clausuleId, titel: x.clausuleTitel, label: x.plek.label, reden: x.plek.reden })),
    vaag: (m.vaag ?? []).map((v) => ({ ...v })),
    dekking: (m.dekking ?? []).map((d) => ({ titel: d.titel, status: d.status, bron: d.bron, toelichting: d.toelichting ?? null, gedektDoor: d.gedektDoor ?? [] })),
    beleidskeuzes: op.alle.filter((x) => x.plek.soort === 'beleidskeuze').map((x) => ({ clausuleId: x.clausuleId, titel: x.clausuleTitel, label: x.plek.label, toelichting: x.plek.toelichting })),
    bewijsregels: [...perBewijs].map(([regel, aantal]) => ({ regel, aantal })).sort((a, b) => b.aantal - a.aantal),
    profielHerkomst: [...new Set(Object.values(m.profiel ?? {}).map((p) => p.herkomst))],
    metis: metisBeperkingen(m),
    metisClausules: metisClausuleBeperkingen(m),
  };
}

/** Wat u over de Metis-rondes per clausule moet weten. Null als de opname geen van beide heeft. */
export function metisClausuleBeperkingen(m) {
  if (!m.metisClausules && !m.metisAfvallers) return null;
  return [
    'Metis-kansen per clausule zijn niet gekalibreerd: 0,74 betekent niet dat er in 74 van de 100 gevallen echt een maas is.',
    'Relevantie is een tweede blik. Octavians vaste selectie beslist; Metis voegt niets toe en haalt niets weg.',
    'De vlag "uitsluiting op herkomst" is geen verbod: soevereiniteitseisen raken herkomst bewust. Ze betekent: controleer of de herkomsteis gekoppeld is aan een benoemd risico en proportioneel is (jurycriterium X2).',
    'De clausules zijn beoordeeld met de voorgestelde waarden van de opname. Kiest u als ambtenaar een andere waarde, dan draait de ronde niet opnieuw.',
    ...(m.metisAfvallers ? ['"Mogelijk gemist" bij een afgevallen clausule is een vraag om nog eens te kijken. Afvallers door R-NIVEAU worden niet aan Metis voorgelegd.'] : []),
  ];
}

/** Wat u over de Metis-kansen moet weten, met de gevlagde voorstellen als voorbeeld. Null zonder Metis in de opname. */
export function metisBeperkingen(m) {
  if (!m.metis) return null;
  const metStoringsdienst = m.voorstellen.some((v) => v.id === 'voorstel:storingsdienst');
  const punten = [
    'Metis-kansen zijn niet gekalibreerd: 0,90 betekent niet dat de waarde in 90 van de 100 gevallen past.',
    'De kandidaten van een grootheid worden samen beoordeeld, dus een kans is relatief ten opzichte van de andere kandidaten. Een kans bij één enkele kandidaat ligt daarom niet op dezelfde schaal.',
    'Uit een proef bleek dat de positie in de lijst meetelt. Daarom beoordeelt Metis in twee rondes (regelvolgorde en omgekeerd) en telt het gemiddelde.',
    'Metis beslist niets: het verandert geen waarde, volgorde van kandidaten, zekerheid of selectie. De ambtenaar beslist.',
    `Beter passend is niet hetzelfde als meetbaar. Een alternatief kan over het goede onderwerp gaan zonder concrete waarde${metStoringsdienst ? ', zoals "buiten de openingstijden van de helpdesk" bij de storingsdienst: dan moet de ambtenaar nog een tijdvenster kiezen' : ''}.`,
  ];
  const voorbeelden = m.voorstellen
    .filter((v) => vlaggenVan(v).length)
    .map((v) => ({
      id: v.id,
      naam: v.naam,
      waarde: v.waarde,
      zekerheid: v.zekerheid,
      kans: metisKans(v.metis),
      uitleg: vlaggenVan(v).map((x) => x.uitleg),
      eneKandidaat: v.metis?.kansen?.length === 1,
    }));
  return { punten, voorbeelden };
}

// ---------------------------------------------------------------------------------------------
// Antwoorden uit de classificatietoets (meetbaar.toetsantwoorden, optioneel)

/** De toetsantwoorden in één vorm. Verdraagt "vraag" als nummer (B7) of als tekst; leeg als het veld ontbreekt. */
export function toetsantwoorden(m) {
  const lijst = Array.isArray(m?.toetsantwoorden) ? m.toetsantwoorden : [];
  const namen = new Map((m?.voorstellen ?? []).map((v) => [v.grootheid, { naam: v.naam, voorstelId: v.id }]));
  const nummer = /^[A-Z]\d+[a-z]?$/;
  return lijst.filter(Boolean).map((x) => {
    const vraag = String(x.vraag ?? '');
    const vraagId = x.vraagId ?? (nummer.test(vraag) ? vraag : nummer.test(String(x.id ?? '')) ? x.id : null);
    return {
      vraagId,
      vraag: x.vraagtekst ?? (vraag && vraag !== vraagId ? vraag : null),
      onderwerp: x.onderwerp ?? null,
      voorbeeld: /^voorbeeld/i.test(x.herkomst ?? ''),
      antwoordId: x.antwoordId ?? x['antwoord-id'] ?? x.antwoord_id ?? x.antwoord ?? null,
      label: x.label ?? null,
      waarde: x.waarde ?? null,
      grootheden: [x.grootheden ?? []].flat().map((g) => ({ grootheid: g, naam: namen.get(g)?.naam ?? g, voorstelId: namen.get(g)?.voorstelId ?? null })),
      herkomst: x.herkomst ?? null,
    };
  });
}

// ---------------------------------------------------------------------------------------------
// Twee casussen vergelijken: wat verschilt en waarom. Alleen uit de twee opnames, zonder beoordelingen.

/** Wat elke regel van Octavians selectie betekent, in de volgorde waarin de pagina ze toont: scope eerst. */
export const REGEL_UITLEG = {
  'R-TENDER': 'door de tendersoort',
  'R-SCOPE': 'door de scope',
  'R-OMVANG': 'door de omvang',
  'R-DATASOORT': 'door de soort gegevens',
  'R-VOORWAARDE': 'door een voorwaarde die niet geldt',
  'R-NIVEAU': 'door het niveau',
};
const REGEL_VOLGORDE = Object.keys(REGEL_UITLEG);
const regelPlaats = (r) => (REGEL_VOLGORDE.includes(r) ? REGEL_VOLGORDE.indexOf(r) : REGEL_VOLGORDE.length);
const GEEN_REDEN = 'De opname van de andere casus noemt deze clausule niet bij de afvallers, dus er is geen reden bekend.';

/** Niveau, tendersoort en wat de opname verder over de opdracht bewaart. */
export function casusProfiel(opname) {
  const m = opname.meetbaar;
  const c = m.casus ?? {};
  const o = opdrachtUitSpoor(opname) ?? {};
  const s = selectie(opname);
  return {
    casusId: opname.casusId,
    naam: c.naam ?? opname.casusId,
    organisatie: c.organisatie ?? null,
    niveau: c.niveau ?? null,
    tendersoort: c.tendersoort ?? null,
    voorbeeld: c.voorbeeld === true,
    omschrijving: o.omschrijving ?? null,
    leveringsmodel: o.leveringsmodel ?? null,
    bestuurslaag: o.bestuurslaag ?? null,
    kritikaliteit: o.kritikaliteit ?? null,
    persoonsgegevens: o.persoonsgegevens ?? null,
    bibliotheek: s.bibliotheek,
    gekozen: s.gekozen,
    openPlekken: allePlekken(m).length,
  };
}

const afvallerOpId = (opname) => new Map((opname.meetbaar.selectie?.afvallers ?? []).map((a) => [a.id, a]));

function waaromAfgevallen(afvallers, clausule) {
  const a = afvallers.get(clausule.id);
  return { id: clausule.id, titel: clausule.titel ?? clausule.id, regel: a?.regel ?? null, groep: a?.groep ?? null, reden: a?.reden ?? GEEN_REDEN };
}

/** De clausules die in `van` gekozen zijn en in `ander` niet, per regel waarop ze daar afvielen. */
function alleenGekozenIn(van, ander) {
  const gekozen = new Set(ander.meetbaar.clausules.map((c) => c.id));
  const afvallers = afvallerOpId(ander);
  const items = van.meetbaar.clausules.filter((c) => !gekozen.has(c.id)).map((c) => waaromAfgevallen(afvallers, c));
  const perRegel = new Map();
  for (const x of items) perRegel.set(x.regel, [...(perRegel.get(x.regel) ?? []), x]);
  const groepen = [...perRegel]
    .map(([regel, clausules]) => ({ regel, uitleg: REGEL_UITLEG[regel] ?? (regel ? 'door een andere regel' : 'reden onbekend'), clausules }))
    .sort((a, b) => regelPlaats(a.regel) - regelPlaats(b.regel));
  return { aantal: items.length, groepen };
}

const kandidaat = (v) => (v ? { voorstelId: v.id, waarde: v.waarde ?? null, status: v.status, bron: v.waarde && v.bron ? bronNaam(v.bron) : null, bronSoort: v.waarde ? bronSoortVan(v.bron) : null, zekerheid: v.zekerheid ?? null } : null);

/** Per grootheid beide kanten naast elkaar. Ontbreekt een grootheid aan één kant, dan met de reden: waarom de
 *  clausules die erom vragen daar niet gekozen zijn. */
function vergelijkGrootheden(a, b) {
  const perId = (o) => new Map(o.meetbaar.voorstellen.map((v) => [v.grootheid, v]));
  const [va, vb] = [perId(a), perId(b)];
  const ontbreektOmdat = (v, van, ander) => {
    const gekozen = new Set(ander.meetbaar.clausules.map((c) => c.id));
    const afvallers = afvallerOpId(ander);
    const titel = new Map(van.meetbaar.clausules.map((c) => [c.id, c.titel]));
    return [...new Set((v.gebruiktIn ?? []).map((g) => g.clausuleId))].filter((id) => !gekozen.has(id)).map((id) => waaromAfgevallen(afvallers, { id, titel: titel.get(id) }));
  };
  return [...new Set([...va.keys(), ...vb.keys()])].map((grootheid) => {
    const [x, y] = [va.get(grootheid), vb.get(grootheid)];
    // 'zonder-waarde': minstens één van de twee heeft de grootheid wel, maar nog geen waarde.
    const verschil = !y ? 'alleen-a' : !x ? 'alleen-b' : !x.waarde || !y.waarde ? 'zonder-waarde' : x.waarde === y.waarde ? 'gelijk' : 'anders';
    return {
      grootheid,
      naam: (x ?? y).naam,
      a: kandidaat(x),
      b: kandidaat(y),
      verschil,
      waarom: !y ? ontbreektOmdat(x, a, b) : !x ? ontbreektOmdat(y, b, a) : [],
    };
  });
}

/** Alles wat tussen twee opnames verschilt. Pure functie: verandert niets aan de opnames. */
export function vergelijk(a, b) {
  const ids = new Set(b.meetbaar.clausules.map((c) => c.id));
  return {
    a: casusProfiel(a),
    b: casusProfiel(b),
    gedeeld: a.meetbaar.clausules.filter((c) => ids.has(c.id)).length,
    alleenA: alleenGekozenIn(a, b),
    alleenB: alleenGekozenIn(b, a),
    grootheden: vergelijkGrootheden(a, b),
  };
}
