// Datalogica van het tabblad "SEAL-eisen" en van de vergelijking van SEAL-eisen tussen twee casussen.
// Pure functies zonder imports, zodat de tests ze in Node draaien. De eisen zelf komen uit de kern
// (maakSealEisen); hier wordt alleen gegroepeerd, opgemaakt en vergeleken.

export const VORM_CHIP = { minimumeis: ['minimumeis (knock-out)', 'bad'], gunningscriterium: ['gunningscriterium', 'acc'] };

export const eisNaam = (e) => [e.criterium.nummer, e.criterium.titel].filter(Boolean).join(' ');

const tekstVan = (x) => (typeof x === 'string' ? x : x?.tekst ?? x?.melding ?? x?.label ?? JSON.stringify(x));
export const openPlekTekst = tekstVan;

/** De bepaling uit de matrix K×D zoals het profiel haar bewaart (optioneel veld), in één vorm. Null als ze ontbreekt. */
export function bepalingVan(p) {
  const b = p?.bepaling;
  if (!b) return null;
  return {
    K: b.K ?? null,
    D: b.D ?? null,
    eis: b.eis ?? null,
    streef: b.streef ?? null,
    meldingen: [b.meldingen ?? []].flat().map(tekstVan),
    bron: b.bron ?? null,
  };
}

/** Per doel de regel van het overzicht: niveau, streef en herkomst uit de uitkomst; de bepaling uit het profiel. */
export function sealRijen(profiel, uitkomst) {
  return uitkomst.doelen.map((d) => ({
    sov: d.sov,
    naam: d.naam,
    nl: d.nl,
    niveau: d.niveau,
    streef: d.streef,
    herkomst: d.herkomst,
    bepaling: bepalingVan(profiel?.[d.sov]),
    aantal: d.eisIds.length,
  }));
}

/** Per doel zijn eisen erbij, in de volgorde van de uitkomst. */
export function sealGroepen(uitkomst) {
  const opId = new Map(uitkomst.eisen.map((e) => [e.id, e]));
  return uitkomst.doelen.map((d) => ({ ...d, eisen: d.eisIds.map((id) => opId.get(id)) }));
}

/** Dezelfde bronpassage kan onder meer dan één rol staan (niveau en CSF-tabel): één keer tonen, met alle rollen. */
export function bronnenSamen(bronnen) {
  const uit = new Map();
  for (const b of bronnen ?? []) {
    const sleutel = `${b.bronId}|${b.citaat}`;
    if (!uit.has(sleutel)) uit.set(sleutel, { bronId: b.bronId, citaat: b.citaat, rollen: [] });
    uit.get(sleutel).rollen.push(b.rol);
  }
  return [...uit.values()];
}

// ---------------------------------------------------------------------------------------------
// Vergelijken van twee casussen. De id van een eis (doel + criterium) bevat geen niveau, dus dezelfde id is hetzelfde
// criterium.

/** Waarom `eis` aan de andere kant ontbreekt: de reden van die kant zelf. */
function waaromNiet(eis, ander) {
  const doel = ander.doelen.find((d) => d.sov === eis.sov);
  const nv = doel?.nietGevraagd.find((x) => x.criterium === eis.criterium.id);
  return nv?.reden ?? doel?.geenEisReden ?? 'De uitkomst van de andere casus noemt hiervoor geen reden.';
}

/** Hoe het niveau van één kant tot stand kwam: de eigen keuze bij de eis, anders de regel. */
function keuzeVan(e) {
  if (e.koppeling?.keuze) return e.koppeling.keuze;
  if (e.niveau === e.sealNiveau + 1) return `Geen aparte keuze: vaste regel SEAL-n → niveau n+1 (SEAL-${e.sealNiveau} → niveau ${e.niveau}).`;
  return `Geen aparte keuze: niveau ${e.niveau} volgens de koppeltabel.`;
}

const kenmerken = (e) => ({ vorm: e.vorm, niveau: e.niveau, streefNiveau: e.streefNiveau ?? null });

/**
 * @returns {{ alleenA: object[], alleenB: object[], anders: object[], gelijk: object[] }}
 *   alleenA/B: { eis, reden }. anders: { a, b, verschillen: ('vorm'|'niveau'|'streefniveau')[], redenen: {a, b} }.
 *   gelijk: { a, b }.
 */
export function vergelijkSealEisen(a, b) {
  const [ea, eb] = [a, b].map((u) => new Map(u.eisen.map((e) => [e.id, e])));
  const uit = { alleenA: [], alleenB: [], anders: [], gelijk: [] };
  for (const [id, x] of ea) {
    const y = eb.get(id);
    if (!y) {
      uit.alleenA.push({ eis: x, reden: waaromNiet(x, b) });
      continue;
    }
    const [kx, ky] = [kenmerken(x), kenmerken(y)];
    const verschillen = [
      ...(kx.vorm !== ky.vorm ? ['vorm'] : []),
      ...(kx.niveau !== ky.niveau ? ['niveau'] : []),
      ...(kx.streefNiveau !== ky.streefNiveau ? ['streefniveau'] : []),
    ];
    if (verschillen.length) uit.anders.push({ a: x, b: y, verschillen, redenen: { a: keuzeVan(x), b: keuzeVan(y) } });
    else uit.gelijk.push({ a: x, b: y });
  }
  for (const [id, y] of eb) if (!ea.has(id)) uit.alleenB.push({ eis: y, reden: waaromNiet(y, a) });
  return uit;
}

/** "SEAL-3", of "SEAL-2 en SEAL-3" als de doelen verschillen. */
export function niveausTekst(uitkomst) {
  const n = [...new Set(uitkomst.doelen.map((d) => d.niveau))].sort();
  return n.map((x) => `SEAL-${x}`).join(' en ');
}

// ---------------------------------------------------------------------------------------------
// Velden die de motor niet altijd levert: citaten, bewijs en punten per schaalregel, de weging van een doel en
// onvolledige tekst uit de CSF-tabel. Ontbreekt een veld, dan toont de pagina niets extra.

/** De schaal in één vorm, plus welke kolommen zin hebben (alleen als minstens één regel de gegevens heeft). */
export function schaalWeergave(schaal) {
  const rijen = (schaal ?? []).map((x) => ({
    niveau: x.niveau,
    naam: x.naam,
    status: x.status,
    citaten: (x.citaten ?? []).filter(Boolean),
    bewijs: x.bewijs ?? null,
    punten: Number.isFinite(x.punten) ? x.punten : null,
  }));
  return { rijen, metPunten: rijen.some((r) => r.punten !== null), metBewijs: rijen.some((r) => r.bewijs !== null) };
}

/** De weging van een doel (of null) en de onvolledige CSF-tekst; `zonderCsfTekst` als de pagina niets te citeren heeft. */
export function doelExtra(doel) {
  const weging = doel?.weging && doel.weging.waarde != null ? doel.weging : null;
  const onvolledig = doel?.csfCelOnvolledig ?? [];
  return { weging, onvolledig, zonderCsfTekst: !(doel?.csfCel ?? []).length && !onvolledig.length };
}

export const procentTekst = (waarde) => (typeof waarde === 'number' ? String(waarde).replace('.', ',') : String(waarde).replace(/\s*%$/, ''));

// ---------------------------------------------------------------------------------------------
// Metis per SEAL-eis: alleen een signaal. De pagina geeft hier per eis de uitslag van metisVoorEis (seal-metis.js) in.

export const SEAL_METIS_ZIN = 'Metis is een signaal; de regel beslist, de ambtenaar beoordeelt. Metis verandert geen niveau, vorm, tekst of zekerheid.';

export const SEAL_VLAG_LABEL = {
  'niet-toetsbaar': 'niet toetsbaar',
  maas: 'mogelijke maas',
  uitsluiting: 'uitsluiting op herkomst',
  'mogelijk-niet-relevant': 'mogelijk niet relevant',
  'koppeling-twijfel': 'twijfel over het niveau',
  'ander-niveau-past-beter': 'ander niveau past beter',
  wisselvallig: 'wisselvallige beoordeling',
};

/** De vier ja/nee-vragen: [sleutel in de opname, label, de vlag die erbij hoort]. */
export const METIS_EISVRAGEN = [
  ['toetsbaar', 'Toetsbaar', 'niet-toetsbaar'],
  ['maas', 'Maas', 'maas'],
  ['uitsluiting', 'Uitsluiting', 'uitsluiting'],
  ['relevant', 'Relevant', 'mogelijk-niet-relevant'],
];

/**
 * Het record van één eis uit de Metis-opname in de vorm die de pagina toont. Eén van de twee rondes kan mislukt zijn:
 * dan staat bij die ronde de reden en geen kansen.
 */
export function metisSamenvatting(record) {
  const vlaggen = (record?.vlaggen ?? []).map((v) => ({ code: v.code, label: SEAL_VLAG_LABEL[v.code] ?? v.code, uitleg: v.uitleg ?? '' }));
  const codes = new Set(vlaggen.map((v) => v.code));
  const kansen = record?.eis?.kansen;
  const k = record?.koppeling;
  const kandidaten = k?.kandidaten;
  return {
    vlaggen,
    kansen: kansen ? METIS_EISVRAGEN.map(([id, label, code]) => ({ id, label, kans: kansen[id] ?? null, vlag: codes.has(code) })) : null,
    kansenReden: kansen ? null : record?.eis?.reden ?? record?.reden ?? 'Metis heeft de vier vragen niet beantwoord.',
    koppeling: kandidaten
      ? { sealNiveau: k.sealNiveau, gekozen: k.gekozen, kandidaten: kandidaten.map((x) => ({ niveau: x.niveau, naam: x.naam, kans: x.kans ?? null, kansen: x.kansen ?? [], spreiding: x.spreiding ?? null, gekozen: x.niveau === k.gekozen })) }
      : null,
    koppelingReden: kandidaten ? null : k?.reden ?? record?.reden ?? 'Metis heeft de niveaus niet beoordeeld.',
  };
}

/** Alleen een bruikbare uitslag (status 'ok') met minstens één vlag telt als gevlagd. */
export const heeftMetisVlag = (uitslag) => uitslag?.status === 'ok' && !!uitslag.metis?.vlaggen?.length;

/** Een eis zonder beantwoorde ronde heeft geen signaal, ook al past de opname bij de eis. */
const beoordeeld = (uitslag) => uitslag?.status === 'ok' && !!(uitslag.metis?.eis?.kansen || uitslag.metis?.koppeling?.kandidaten);

/** Telling bovenaan het tabblad, over de uitslagen per eis. */
export function metisTelling(uitslagen) {
  const n = (f) => uitslagen.filter(f).length;
  return {
    eisen: uitslagen.length,
    beoordeeld: n(beoordeeld),
    metVlag: n(heeftMetisVlag),
    verouderd: n((u) => u?.status === 'verouderd'),
    nietBeoordeeld: n((u) => u?.status !== 'verouderd' && !beoordeeld(u)),
  };
}

/** Filter "alle / alleen met vlag" op de groepen van sealGroepen. De volgorde blijft die van de regeltabel. */
export function filterMetVlag(groepen, perEis, filter) {
  if (filter !== 'vlag') return groepen;
  return groepen.map((g) => ({ ...g, eisen: g.eisen.filter((e) => heeftMetisVlag(perEis.get(e.id))) }));
}
