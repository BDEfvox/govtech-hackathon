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
