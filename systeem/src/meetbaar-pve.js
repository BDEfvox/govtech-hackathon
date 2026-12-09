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
  const alle = clausules.flatMap((c) => c.plekken);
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
      openPlekken: { totaal: alle.length, ingevuld: alle.filter((p) => p.ingevuld).length, open: alle.filter((p) => !p.ingevuld).length },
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
    ...sealDeel(meetbaar),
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

/** Eén SEAL-eis voor de inschrijver: geen zekerheid, waarschuwingen of koppeling (die zijn voor de ambtenaar). */
function sealEisMarkdown(e) {
  const kop = [e.criterium.nummer, e.criterium.titel].filter(Boolean).join(' ');
  const u = [`#### ${kop} (${e.vorm})`, '', e.tekst, ''];
  u.push(`- **Vorm:** ${e.vorm}`);
  u.push(`- **Toets:** ${e.toets}`);
  u.push(`- **Bewijs:** ${e.bewijs.tekst} (sterkte ${e.bewijs.sterkte} van 5: ${e.bewijs.sterkteNaam})`);
  u.push(`- **Moment van bewijs:** ${e.moment}`);
  if (e.vervolg) u.push(`- **Daarna:** ${e.vervolg}`);
  if (e.openPlekken?.length) u.push(`- **Nog in te vullen door inkoper:** ${e.openPlekken.map(openPlekTekst).join('; ')}`);
  // Bij een gunningscriterium verwijst de eistekst naar de schaal; die hoort er dan bij.
  if (e.vorm === 'gunningscriterium') u.push('- **Schaal:**', ...e.schaal.map((s) => `  - niveau ${s.niveau}, ${s.naam}: ${s.status}`));
  u.push('', 'Bronnen:', '');
  const perCitaat = new Map();
  for (const b of e.bronnen) {
    const sleutel = `${b.bronId}|${b.citaat}`;
    if (!perCitaat.has(sleutel)) perCitaat.set(sleutel, { ...b, rollen: [] });
    perCitaat.get(sleutel).rollen.push(b.rol);
  }
  for (const b of perCitaat.values()) u.push(`- ${sealBronTitel(b.bronId)} (${b.rollen.join('; ')}): “${eenRegel(b.citaat)}”`);
  u.push('');
  return u;
}

function sealMarkdown(m) {
  const u = ['## SEAL-eisen per soevereiniteitsdoel', ''];
  const s = m.sealEisen;
  if (!s) return [...u, m.sealEisenReden, ''];
  u.push(`> Concept (${s.label}): vaste regels koppelen het SEAL-niveau aan eisen uit openbare bronnen. Geen taalmodel beslist hierin. De koppeltabel is nog niet goedgekeurd en de ambtenaar heeft deze eisen nog niet beoordeeld.`, '');
  for (const d of s.doelen) {
    u.push(`### ${d.sov} ${d.naam}: SEAL-${d.niveau}${d.streef > d.niveau ? ` (streef SEAL-${d.streef})` : ''}`, '');
    const eisen = d.eisIds.map((id) => s.eisen.find((e) => e.id === id));
    if (!eisen.length) u.push(`Geen eis. ${d.geenEisReden}`, '');
    for (const e of eisen) u.push(...sealEisMarkdown(e));
    if (d.nietGevraagd.length) u.push('Niet gevraagd:', '', ...d.nietGevraagd.map((x) => `- ${x.titel}: ${x.reden}`), '');
  }
  return u;
}

function naarMarkdown(m) {
  const u = [];
  u.push(`# Programma van Eisen (meetbaar): ${m.meta.naam ?? ''}`.trimEnd(), '');
  if (m.meta.mock) u.push(`> **${MOCK_UITLEG}**`, '');
  u.push(`- **Organisatie:** ${m.meta.organisatie ?? 'niet opgegeven'}${m.meta.voorbeeld ? ' (voorbeeldcasus)' : ''}`);
  u.push(`- **Niveau:** ${m.meta.niveau != null ? `SEAL-${m.meta.niveau}` : 'onbekend'}${m.meta.niveauHerkomst ? ` (herkomst: ${m.meta.niveauHerkomst})` : ''}`);
  u.push(`- **Clausules:** ${m.meta.aantalClausules}`);
  u.push(`- **Open plekken:** ${m.meta.openPlekken.ingevuld} van ${m.meta.openPlekken.totaal} ingevuld, ${m.meta.openPlekken.open} nog open`);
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
  const m = maakMeetbaarPve(meetbaar);
  const basis = `pve-meetbaar-${slug(m.meta.naam)}${m.meta.mock ? '-mock' : ''}`;
  switch (formaat) {
    case 'json': return { inhoud: JSON.stringify(m, null, 2), mime: 'application/json; charset=utf-8', bestandsnaam: `${basis}.json` };
    case 'md': return { inhoud: naarMarkdown(m), mime: 'text/markdown; charset=utf-8', bestandsnaam: `${basis}.md` };
    case 'csv': return { inhoud: naarCsv(m), mime: 'text/csv; charset=utf-8', bestandsnaam: `${basis}.csv` };
    default: throw new MeetbaarPveFout('onbekend_formaat', `Onbekend formaat: ${String(formaat)}. Kies json, md of csv.`);
  }
}
