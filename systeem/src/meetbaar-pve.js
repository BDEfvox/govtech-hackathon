// PvE uit een Meetbaar: per clausule de definitieve tekst met de ingevulde waarden. Open plekken blijven zichtbaar,
// met wie ze moet invullen. Export als JSON, CSV en Markdown. Pure functies; hergebruikt csvCel en DISCLAIMER van pve.js.
// Portable core: geen node:-imports.
import { csvCel, DISCLAIMER } from './pve.js';
import { invulling } from './meetregels.js';
import { sealEisenVoor, sealBronTitel } from './seal-meetbaar.js';

// Namen zoals in het CSF zelf (eu-csf-2025, p. 3); dezelfde lijst als in opbouw.js.
const SEAL_NAMEN = ['No Sovereignty', 'Jurisdictional Sovereignty', 'Data Sovereignty', 'Digital Resilience', 'Full Digital Sovereignty'];
const LABEL_AANGEPAST = 'aangepast door ambtenaar';
const LABEL_GOEDGEKEURD = 'voorstel goedgekeurd';
const LABEL_ALTERNATIEF = 'alternatief gekozen door ambtenaar';
export const MOCK_UITLEG = 'MOCK: een nepmodel zonder netwerk heeft de voorstellen gemaakt. Alleen om het systeem te testen; gebruik geen enkele waarde in een echte aanbesteding.';

export class MeetbaarPveFout extends Error {
  constructor(code, bericht) {
    super(bericht);
    this.name = 'MeetbaarPveFout';
    this.code = code;
  }
}

/** De variabelen in de lidteksten ({{opdrachtgever}}, …) die de casus invult. Onbekende blijven zichtbaar. */
export function variabelen(meetbaar) {
  const c = meetbaar.casus ?? {};
  const uit = {};
  if (c.organisatie) uit.opdrachtgever = c.organisatie;
  if (c.naam) uit.aankoop = c.naam;
  if (Number.isInteger(c.niveau)) {
    uit.niveau = `SEAL-${c.niveau}`;
    uit.niveaunaam = SEAL_NAMEN[c.niveau];
  }
  return uit;
}

const naam = (plek, v) => plek.label || v?.naam || 'waarde';
/** De Metis-kans van een gekozen alternatief: uit de beoordeling, anders van het alternatief zelf. Een eigen waarde heeft er geen. */
const metisVanAlternatief = (v, b) => (typeof b.metisKans === 'number' ? b.metisKans : v?.alternatieven?.[b.alternatief]?.metis?.kans ?? null);

/** Wat er op de plaats van één open plek komt te staan, en wie hem nog moet invullen. */
export function plekUitkomst(meetbaar, plek) {
  const basis = { nr: plek.nr, lid: plek.lid, label: plek.label, soort: plek.soort, voorstelId: plek.voorstelId ?? null };
  if (plek.soort === 'meetwaarde') {
    const v = (meetbaar.voorstellen ?? []).find((x) => x.id === plek.voorstelId);
    const b = v?.beoordeling ?? { status: 'open' };
    const bron = v?.bron && v.controles?.citaatInBron ? { bronId: v.bron.bronId, titel: v.bron.titel, plaats: v.bron.plaats, citaat: v.citaat } : null;
    if (b.status === 'andere-waarde') {
      const inv = invulling(b.waarde, plek.eenheid);
      // een gekozen alternatief brengt zijn eigen bron en citaat mee; een zelf ingevulde waarde heeft geen bron
      if (inv.past && Number.isInteger(b.alternatief)) {
        return { ...basis, tekst: inv.tekst, ingevuld: true, wie: null, label: LABEL_ALTERNATIEF, herkomst: `alternatief met citaat, gekozen door ${b.door}`, bron: { bronId: b.bron.bronId, titel: b.bron.titel, plaats: b.bron.plaats, citaat: b.citaat }, zekerheid: b.zekerheid, metisKans: metisVanAlternatief(v, b) };
      }
      if (inv.past) return { ...basis, tekst: inv.tekst, ingevuld: true, wie: null, label: LABEL_AANGEPAST, herkomst: `ambtenaar (${b.door})`, bron: null, zekerheid: null };
      return { ...basis, tekst: `[in te vullen door ambtenaar: ${inv.reden}]`, ingevuld: false, wie: 'ambtenaar', label: null, herkomst: null, bron: null, zekerheid: null };
    }
    if (b.status === 'akkoord') {
      if (plek.status === 'voorgesteld') return { ...basis, tekst: plek.waarde, ingevuld: true, wie: null, label: LABEL_GOEDGEKEURD, herkomst: `voorstel met citaat, goedgekeurd door ${b.door}`, bron, zekerheid: v.zekerheid, metisKans: v.metis?.kans ?? null };
      return { ...basis, tekst: `[in te vullen door ambtenaar: ${plek.reden ?? naam(plek, v)}]`, ingevuld: false, wie: 'ambtenaar', label: null, herkomst: null, bron: null, zekerheid: null };
    }
    if (b.status === 'afgewezen') {
      return { ...basis, tekst: `[in te vullen door inkoper: ${naam(plek, v)} (voorstel afgewezen)]`, ingevuld: false, wie: 'inkoper', label: null, herkomst: null, bron: null, zekerheid: null };
    }
    if (plek.status === 'voorgesteld') {
      return { ...basis, tekst: `[voorstel: ${plek.waarde}, nog niet beoordeeld]`, ingevuld: false, wie: 'ambtenaar', label: null, herkomst: 'voorstel met citaat', bron, zekerheid: v?.zekerheid ?? null, metisKans: v?.metis?.kans ?? null };
    }
    return { ...basis, tekst: `[in te vullen door ambtenaar: ${naam(plek, v)}]`, ingevuld: false, wie: 'ambtenaar', label: null, herkomst: null, bron: null, zekerheid: v?.zekerheid ?? 0 };
  }
  if ((plek.soort === 'aanbestedingsfeit' || plek.soort === 'profielkeuze') && plek.waarde) {
    return { ...basis, tekst: plek.waarde, ingevuld: true, wie: null, label: null, herkomst: plek.herkomst, bron: null, zekerheid: null };
  }
  const wie = plek.soort === 'inschrijver' ? 'inschrijver' : 'inkoper';
  const voorvoegsel = plek.soort === 'beleidskeuze' ? 'beleidskeuze, in te vullen door inkoper' : plek.soort === 'onbekend' ? 'onbekende open plek, in te vullen door inkoper' : `in te vullen door ${wie}`;
  return { ...basis, tekst: `[${voorvoegsel}: ${plek.label || 'waarde'}]`, ingevuld: false, wie, label: null, herkomst: null, bron: null, zekerheid: null };
}

/** De definitieve lidteksten van één clausule. Eerst de open plekken (van achter naar voor, want start/eind
 *  wijzen in de ruwe lidtekst), daarna de variabelen; een onbekende variabele blijft zichtbaar. */
export function definitieveTekst(meetbaar, clausule) {
  const vars = variabelen(meetbaar);
  const uitkomsten = clausule.openPlekken.map((p) => ({ p, u: plekUitkomst(meetbaar, p) }));
  const leden = clausule.tekst.map((lid, i) => {
    let t = lid;
    for (const { p, u } of uitkomsten.filter((x) => x.p.lid === i).sort((a, b) => b.p.start - a.p.start)) {
      if (!/^\[INVULLEN/.test(t.slice(p.start, p.eind))) throw new MeetbaarPveFout('positie', `Open plek ${clausule.id}#${p.nr} wijst niet naar [INVULLEN…].`);
      t = t.slice(0, p.start) + u.tekst + t.slice(p.eind);
    }
    return t.replace(/\{\{(\w+)\}\}/g, (heel, n) => vars[n] ?? `[${n}: in te vullen door inkoper]`);
  });
  return { leden, plekken: uitkomsten.map((x) => x.u) };
}

/** De SEAL-eisen per soevereiniteitsdoel, uit het profiel; zonder log. Zonder geldig profiel: null met de reden. */
function sealDeel(meetbaar) {
  const { uitkomst, reden } = sealEisenVoor(meetbaar);
  if (!uitkomst) return { sealEisen: null, sealEisenReden: reden };
  const { log, ...sealEisen } = uitkomst;
  return { sealEisen: structuredClone(sealEisen) };
}

/** Het PvE-model: per clausule de definitieve tekst, soort regel, bewijs, moment, SOV-doel, vorm en bronnen. */
export function maakMeetbaarPve(meetbaar) {
  const clausules = meetbaar.clausules.map((c, i) => {
    const { leden, plekken } = definitieveTekst(meetbaar, c);
    const bronnen = [];
    for (const p of plekken) if (p.bron && !bronnen.some((b) => b.bronId === p.bron.bronId && b.citaat === p.bron.citaat)) bronnen.push({ ...p.bron, voorstelId: p.voorstelId });
    return {
      nr: `C-${String(i + 1).padStart(2, '0')}`,
      id: c.id,
      titel: c.titel,
      hoofdstuk: c.hoofdstuk,
      soortRegel: c.soortRegel,
      sov: [...c.sov],
      vorm: c.vorm,
      bewijs: c.bewijs,
      moment: c.moment,
      tekst: leden,
      plekken,
      bronnen,
      bronClausule: c.bronClausule,
      // Alleen in de JSON (Markdown en CSV zijn voor inschrijvers). Zonder kansen geen lege vlaggenlijst: dat zou
      // lezen als "niets gevonden".
      ...(c.metis ? { metis: { ...c.metis }, metisVlaggen: (c.signalen?.vlaggen ?? []).map((x) => ({ ...x })) } : {}),
    };
  });
  const seal = sealDeel(meetbaar);
  const vs = meetbaar.voorstellen ?? [];
  const telB = (s) => vs.filter((v) => (v.beoordeling?.status ?? 'open') === s).length;
  return {
    meta: {
      naam: meetbaar.casus?.naam ?? null,
      organisatie: meetbaar.casus?.organisatie ?? null,
      niveau: meetbaar.casus?.niveau ?? null,
      niveauHerkomst: meetbaar.casus?.niveauHerkomst ?? null,
      voorbeeld: meetbaar.casus?.voorbeeld === true,
      ...(meetbaar.mock === true ? { mock: true, mockUitleg: MOCK_UITLEG } : {}),
      gemaakt: meetbaar.log?.at(-1)?.tijd ?? null,
      aantalClausules: clausules.length,
      openPlekken: telOpenPlekken(clausules, seal.sealEisen),
      voorstellen: { totaal: vs.length, open: telB('open'), akkoord: telB('akkoord'), andereWaarde: telB('andere-waarde'), afgewezen: telB('afgewezen') },
    },
    clausules,
    // Alleen in de JSON. Zonder kans geen lege vlaggenlijst: dat zou lezen als "gecontroleerd, niets gevonden".
    afvallers: (meetbaar.selectie?.afvallers ?? []).map((a) => ({
      id: a.id,
      titel: a.titel,
      regel: a.regel,
      groep: a.groep,
      reden: a.reden,
      ...(a.metis ? { metis: { ...a.metis }, vlaggen: (a.signalen?.vlaggen ?? []).map((x) => ({ ...x })) } : {}),
    })),
    ...seal,
    dekking: (meetbaar.dekking ?? []).map((d) => structuredClone(d)),
    vaag: (meetbaar.vaag ?? []).map((v) => ({ ...v })),
    disclaimer: DISCLAIMER,
  };
}

// ---------- weergave

const sovTekst = (c) => (c.sov.length ? `${c.sov.join(', ')} (${c.vorm ?? 'vorm onbekend'})` : 'geen SOV-doel');
const bronTekst = (b) => [b.titel ?? b.bronId, b.plaats].filter(Boolean).join(', ');
const wieTekst = (p) => `${p.label || p.soort}: ${p.wie === 'ambtenaar' ? 'ambtenaar' : p.wie === 'inschrijver' ? 'inschrijver' : 'inkoper'}`;

const eenRegel = (t) => String(t ?? '').replace(/\s+/g, ' ').trim();
const openPlekTekst = (p) => (typeof p === 'string' ? p : p?.label ?? p?.tekst ?? JSON.stringify(p));

const bewijsTekst = (b) => `${b.tekst} (sterkte ${b.sterkte} van 5: ${b.sterkteNaam})`;
const tabelCel = (t) => eenRegel(t).replace(/\|/g, '\\|');
const citaatRegel = (c) => `“${eenRegel(c)}”`;

/** Zijn er niveaus die punten opleveren? Zonder `punten` zegt de status het ("telt in de gunning"). */
export const heeftScorendeNiveaus = (e) => e.vorm === 'gunningscriterium' || e.schaal.some((s) => s.punten > 0 || /telt in de gunning/.test(s.status));

/** De plek van het gekozen niveau kan al in de schaalrij staan. */
function losseSealPlekken(e, schaal) {
  const inRij = schaal.find((s) => s.niveau === e.niveau)?.openPlekken ?? [];
  return (e.openPlekken ?? []).filter((p) => !inRij.some((q) =>
    (p?.grootheid ?? null) === (q?.grootheid ?? null) && openPlekTekst(p) === openPlekTekst(q)));
}

function telOpenPlekken(clausules, seal) {
  const clausuleplekken = clausules.flatMap((c) => c.plekken);
  const ingevuld = clausuleplekken.filter((p) => p.ingevuld).length;
  const sealPlekken = (seal?.eisen ?? []).reduce((aantal, e) => {
    const schaal = heeftScorendeNiveaus(e) ? e.schaal : [];
    const inSchaal = schaal.reduce((som, s) => som + (s.openPlekken?.length ?? 0), 0);
    return aantal + losseSealPlekken(e, schaal).length + inSchaal;
  }, 0);
  const totaal = clausuleplekken.length + sealPlekken;
  return { totaal, ingevuld, open: totaal - ingevuld };
}

/**
 * Bij elke eis met scorende niveaus alle niveaus van de schaal: de inschrijver moet zien waarvoor hij punten krijgt en
 * hoe hij dat bewijst. `punten`, `bewijs`, `citaten` en `openPlekken` per niveau zijn optioneel: zonder veld geen
 * kolom of lijst.
 */
function sealSchaalMarkdown(e) {
  if (!heeftScorendeNiveaus(e)) return [];
  const metPunten = e.schaal.some((s) => s.punten !== undefined);
  const metBewijs = e.schaal.some((s) => s.bewijs);
  const metPlekken = e.schaal.some((s) => s.openPlekken?.length);
  const rij = (cellen) => `| ${cellen.join(' | ')} |`;
  const kop = ['Niveau', 'Omschrijving', ...(metPunten ? ['Punten'] : []), 'Status', ...(metBewijs ? ['Bewijs'] : []), ...(metPlekken ? ['Open plekken'] : [])];
  const u = [e.vorm === 'gunningscriterium' ? '**Schaal en punten:**' : '**Schaal (boven het minimum telt in de gunning):**', '', rij(kop), rij(kop.map(() => '---'))];
  for (const s of e.schaal) {
    const plekken = s.openPlekken?.length
      ? `**nog in te vullen vóór publicatie: ${tabelCel(s.openPlekken.map(openPlekTekst).join('; '))}**`
      : '–';
    u.push(rij([
      s.niveau, tabelCel(s.naam), ...(metPunten ? [s.punten ?? '–'] : []), tabelCel(s.status),
      ...(metBewijs ? [s.bewijs ? tabelCel(bewijsTekst(s.bewijs)) : '–'] : []), ...(metPlekken ? [plekken] : []),
    ]));
  }
  u.push('');
  const metCitaat = e.schaal.filter((s) => s.citaten?.length);
  if (metCitaat.length) {
    u.push(`Letterlijke tekst per niveau (${sealBronTitel(e.criterium.bronId)}):`, '', ...metCitaat.map((s) => `- niveau ${s.niveau}: ${s.citaten.map(citaatRegel).join(' … ')}`), '');
  }
  return u;
}

/** Eén SEAL-eis voor de inkoper. De koppeling (waarom en keuze) en Metis-signalen staan alleen in JSON en op de pagina. */
function sealEisMarkdown(e) {
  const kop = [e.criterium.nummer, e.criterium.titel].filter(Boolean).join(' ');
  const u = [`##### ${kop} (${e.vorm})`, '', e.tekst, ''];
  u.push(`- **Vorm:** ${e.vorm}`);
  u.push(`- **Toets:** ${e.toets}`);
  u.push(`- **Bewijs:** ${bewijsTekst(e.bewijs)}`);
  u.push(`- **Moment van bewijs:** ${e.moment}`);
  if (e.vervolg) u.push(`- **Daarna:** ${e.vervolg}`);
  const plekken = losseSealPlekken(e, heeftScorendeNiveaus(e) ? e.schaal : []);
  if (plekken.length) u.push(`- **Nog in te vullen door inkoper:** ${plekken.map(openPlekTekst).join('; ')}`);
  u.push(`- **Zekerheid volgens regel:** ${e.zekerheid.waarde}%`);
  if (e.waarschuwingen.length) u.push('- **Waarschuwingen voor de inkoper:**', ...e.waarschuwingen.map((w) => `  - ${eenRegel(w)}`));
  u.push('', ...sealSchaalMarkdown(e));
  u.push('Bronnen:', '');
  const perCitaat = new Map();
  for (const b of e.bronnen) {
    const sleutel = `${b.bronId}|${b.citaat}`;
    if (!perCitaat.has(sleutel)) perCitaat.set(sleutel, { ...b, rollen: [] });
    perCitaat.get(sleutel).rollen.push(b.rol);
  }
  for (const b of perCitaat.values()) u.push(`- ${sealBronTitel(b.bronId)} (${b.rollen.join('; ')}): ${citaatRegel(b.citaat)}`);
  u.push('');
  return u;
}

/** Eén soevereiniteitsdoel: minimumeisen en gunningscriteria gescheiden, en wat niet gevraagd wordt met de reden. */
function sealDoelMarkdown(d, eisen) {
  const u = [`### ${d.sov} ${d.naam}: SEAL-${d.niveau}${d.streef > d.niveau ? ` (streef SEAL-${d.streef})` : ''}`, ''];
  if (d.weging) u.push(`Weging in de score volgens het CSF: ${String(d.weging.waarde).replace('.', ',')}% (${sealBronTitel(d.weging.bronId)}: ${citaatRegel(d.weging.citaat)})`, '');
  for (const c of d.csfCelOnvolledig ?? []) u.push(`CSF-tabel bij SEAL-${d.niveau}, ${c.label} (${sealBronTitel(c.bronId)}): ${citaatRegel(c.tekst)}`, '');
  if (!eisen.length) u.push(`Geen eis. ${d.geenEisReden}`, '');
  else {
    for (const [titel, vorm] of [['Minimumeisen (knock-out)', 'minimumeis'], ['Gunningscriteria', 'gunningscriterium']]) {
      const deel = eisen.filter((e) => e.vorm === vorm);
      u.push(`#### ${titel}`, '');
      if (!deel.length) u.push('Geen bij dit doel.', '');
      for (const e of deel) u.push(...sealEisMarkdown(e));
    }
  }
  if (d.nietGevraagd.length) u.push('#### Niet gevraagd', '', ...d.nietGevraagd.map((x) => `- ${x.titel}: ${x.reden}`), '');
  return u;
}

/** Het hoofdstuk SEAL-eisen: eerst wat het is en de vaste regels, dan per doel de eisen. */
function sealMarkdown(m) {
  const u = ['## SEAL-eisen per soevereiniteitsdoel', ''];
  const s = m.sealEisen;
  if (!s) return [...u, m.sealEisenReden, ''];
  u.push(`> **Concept, nog goed te keuren** (${s.label}): vaste regels koppelen het SEAL-niveau aan eisen uit openbare bronnen. Geen taalmodel beslist hierin. De koppeltabel is nog niet goedgekeurd en de ambtenaar heeft deze eisen nog niet beoordeeld.`, '>');
  u.push('> Voor de inkoper: haal de vaste regels, de zekerheid en de waarschuwingen uit dit hoofdstuk voordat het PvE naar inschrijvers gaat.', '');
  u.push(`${s.telling.eisen} eisen: ${s.telling.minimumeisen} minimumeisen en ${s.telling.gunningscriteria} gunningscriteria. Criteria niet gevraagd: ${s.telling.nietGevraagd}. Versie ${s.versie}, regeltabel ${s.regelsVersie}.`, '');
  u.push('### Vaste regels', '', ...Object.values(s.regels).map((r) => `- ${r}`), '');
  const zekerheden = new Map(s.eisen.map((e) => [e.zekerheid.regel, e.zekerheid.waarde]));
  if (zekerheden.size) u.push('### Zekerheid volgens regel', '', ...[...zekerheden].map(([regel, waarde]) => `- ${waarde}%: ${regel}`), '');
  for (const d of s.doelen) u.push(...sealDoelMarkdown(d, d.eisIds.map((id) => s.eisen.find((e) => e.id === id))));
  return u;
}

function naarMarkdown(m) {
  const u = [];
  u.push(`# Programma van Eisen (meetbaar): ${m.meta.naam ?? ''}`.trimEnd(), '');
  if (m.meta.mock) u.push(`> **${MOCK_UITLEG}**`, '');
  u.push(`- **Organisatie:** ${m.meta.organisatie ?? 'niet opgegeven'}${m.meta.voorbeeld ? ' (voorbeeldcasus)' : ''}`);
  u.push(`- **Niveau:** ${m.meta.niveau != null ? `SEAL-${m.meta.niveau}` : 'onbekend'}${m.meta.niveauHerkomst ? ` (herkomst: ${m.meta.niveauHerkomst})` : ''}`);
  u.push(`- **Clausules:** ${m.meta.aantalClausules}`);
  const plekken = telOpenPlekken(m.clausules, m.sealEisen);
  u.push(`- **Open plekken:** ${plekken.ingevuld} van ${plekken.totaal} ingevuld, ${plekken.open} nog open`);
  u.push(`- **Voorstellen:** ${m.meta.voorstellen.akkoord} akkoord, ${m.meta.voorstellen.andereWaarde} aangepast, ${m.meta.voorstellen.afgewezen} afgewezen, ${m.meta.voorstellen.open} nog niet beoordeeld`);
  u.push('', `> ${DISCLAIMER}`, '', '## Clausules', '');
  for (const c of m.clausules) {
    u.push(`### ${c.nr} ${c.titel}`, '');
    c.tekst.forEach((t, i) => u.push(`${i + 1}. ${t}`));
    u.push('');
    u.push(`- **Hoofdstuk:** ${c.hoofdstuk ?? 'onbekend'}`);
    u.push(`- **Soort regel:** ${c.soortRegel}`);
    u.push(`- **SOV-doel en vorm:** ${sovTekst(c)}`);
    u.push(`- **Bewijs:** ${c.bewijs}`);
    u.push(`- **Moment van bewijs:** ${c.moment}`);
    const open = c.plekken.filter((p) => !p.ingevuld);
    if (open.length) u.push(`- **Nog in te vullen:** ${open.map(wieTekst).join('; ')}`);
    for (const p of c.plekken.filter((x) => x.ingevuld)) u.push(`- **Ingevuld:** ${p.label || p.soort} = ${p.tekst} (${p.label === LABEL_AANGEPAST || p.label === LABEL_ALTERNATIEF ? p.label : p.herkomst ?? 'onbekende herkomst'})`);
    for (const b of c.bronnen) u.push(`- **Bron van de waarde:** ${bronTekst(b)}`, '', `> ${String(b.citaat).replace(/\s+/g, ' ')}`, '');
    if (c.bronClausule) u.push(`- **Bron van de clausule (Octavian):** ${c.bronClausule}`);
    u.push('');
  }
  u.push(...sealMarkdown(m));
  u.push('## Dekking van wettelijke plichten', '');
  if (!m.dekking.length) u.push('Geen wettelijke plichten in deze casus.', '');
  for (const d of m.dekking) u.push(`- **${d.titel}** (${[d.bron.titel ?? d.bron.bronId, d.bron.plaats].filter(Boolean).join(', ')}): ${d.status}${d.gedektDoor.length ? ` door ${d.gedektDoor.map((x) => x.clausuleId).join(', ')}` : ''}${d.toelichting ? `. ${d.toelichting}` : ''}`);
  u.push('', '## Vage termen (melding, niet ingevuld)', '');
  if (!m.vaag.length) u.push('Geen.');
  for (const v of m.vaag) u.push(`- ${v.clausuleId} lid ${v.lid + 1}: "${v.term}"`);
  u.push('', '---', '', DISCLAIMER, '');
  return u.join('\n');
}

function naarCsv(m) {
  const kop = ['Nr', 'Clausule', 'Hoofdstuk', 'Soort regel', 'SOV-doel', 'Vorm', 'Tekst', 'Nog in te vullen (wie)', 'Bewijs', 'Moment van bewijs', 'Bronnen', 'Voldoet (ja/nee)', 'Toelichting inschrijver'];
  const rijen = m.meta.mock ? [[MOCK_UITLEG], kop] : [kop];
  for (const c of m.clausules) {
    rijen.push([
      c.nr, c.titel, c.hoofdstuk ?? '', c.soortRegel, c.sov.join(', '), c.vorm ?? '', c.tekst.map((t, i) => `${i + 1}. ${t}`).join('\n'),
      c.plekken.filter((p) => !p.ingevuld).map(wieTekst).join('; '), c.bewijs, c.moment,
      [...c.bronnen.map(bronTekst), ...(c.bronClausule ? [`clausule: ${c.bronClausule}`] : [])].join('; '), '', '',
    ]);
  }
  return `﻿${rijen.map((r) => r.map(csvCel).join(';')).join('\r\n')}\r\n`;
}

function slug(n) {
  const s = String(n ?? '').normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  return s || 'pve';
}

/** formaat: 'json' | 'md' | 'csv' → { inhoud, mime, bestandsnaam } */
export function meetbaarPve(meetbaar, formaat) {
  return exporteerPve(maakMeetbaarPve(meetbaar), formaat);
}

/** Hetzelfde vanuit een al gemaakt PvE-model (uitvoer van maakMeetbaarPve). */
export function exporteerPve(m, formaat) {
  const basis = `pve-meetbaar-${slug(m.meta.naam)}${m.meta.mock ? '-mock' : ''}`;
  switch (formaat) {
    case 'json': return { inhoud: JSON.stringify(m, null, 2), mime: 'application/json; charset=utf-8', bestandsnaam: `${basis}.json` };
    case 'md': return { inhoud: naarMarkdown(m), mime: 'text/markdown; charset=utf-8', bestandsnaam: `${basis}.md` };
    case 'csv': return { inhoud: naarCsv(m), mime: 'text/csv; charset=utf-8', bestandsnaam: `${basis}.csv` };
    default: throw new MeetbaarPveFout('onbekend_formaat', `Onbekend formaat: ${String(formaat)}. Kies json, md of csv.`);
  }
}
