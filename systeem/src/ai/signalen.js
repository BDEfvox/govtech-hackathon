// Signalen (Metis): per suggestie één beslis-aanroep. Metis is alleen een signaal: het laat nooit een suggestie
// vallen of wijzigen; het zet de beoordelingsvolgorde en kan vlaggen verhogen.
import { impactKort } from './json.js';

export const VLAG_DREMPEL = 0.5;

export const VRAGEN = {
  relevantie: (func) => `Is deze eis relevant voor ${func.omschrijving || 'deze opdracht'} (leveringsmodel: ${func.leveringsmodel || 'onbekend'})?`,
  steun: () => 'Ondersteunt deze bronpassage deze eis?',
  merk: () => 'Noemt deze eis een merk, product of herkomst?',
  toetsbaar: () => 'Is deze eis toetsbaar met het genoemde bewijs?',
  kennis: () => 'Vraagt deze eis kennis in plaats van een prestatie?',
  nationaliteit: () => 'Sluit deze eis leveranciers uit op nationaliteit of eigendom?',
};

// code van de vlag → vraagsleutel, en of de vlag de omgekeerde kans van de vraag is
const VLAGGEN = [
  { code: 'merk', sleutel: 'merk', omgekeerd: false },
  { code: 'niet-toetsbaar', sleutel: 'toetsbaar', omgekeerd: true },
  { code: 'kennis-ipv-prestatie', sleutel: 'kennis', omgekeerd: false },
  { code: 'nationaliteit', sleutel: 'nationaliteit', omgekeerd: false },
];

/** Alleen eis, bronpassage en FUNC-profiel gaan naar Metis; nooit SVB/ATLAS-velden of casusdocumenten. */
export function metisState(s, invoer) {
  const f = invoer.func || {};
  const profiel = {
    omschrijving: f.omschrijving,
    tendersoort: f.tendersoort,
    leveringsmodel: f.leveringsmodel,
    onderdeel: f.onderdeel,
    persoonsgegevens: f.persoonsgegevens,
    gegevenssoorten: f.gegevenssoorten,
    bestuurslaag: f.bestuurslaag,
    kritikaliteit: f.kritikaliteit,
    bbn: f.bbn,
    seal: invoer.seal,
  };
  for (const k of Object.keys(profiel)) if (profiel[k] === undefined || profiel[k] === null) delete profiel[k];
  return {
    eis: { titel: s.titel, tekst: s.tekst, soort: s.soort, bewijs: s.bewijs },
    bronpassage: s.bron?.citaat ?? null,
    opdracht: profiel,
  };
}

/** Is deze suggestie al aan Metis voorgelegd (geslaagd, of geprobeerd en mislukt)? */
export function isGesignaleerd(s) {
  const sig = s.signalen;
  return !!sig && (sig.bron === 'metis' || sig.bron === 'mock' || (sig.bron === 'niet-gedraaid' && !!sig.reden));
}

const METIS_TEGELIJK = 5;

async function metPool(lijst, n, fn) {
  let i = 0;
  const werker = async () => {
    while (i < lijst.length) await fn(lijst[i++]);
  };
  await Promise.all(Array.from({ length: Math.min(n, lijst.length) }, werker));
}

/**
 * @param {object[]} suggesties
 * @param {object} invoer
 * @param {{provider, log?, max?:number, drempel?:number}} deps
 * @returns {Promise<Map<string, Signalen>>} Alleen de verwerkte suggesties (de eerste `max` nog niet gesignaleerde).
 *   Mislukt een aanroep, dan krijgt die suggestie { bron:'niet-gedraaid', reden } zodat de aanroeper hem niet eindeloos opnieuw probeert.
 */
export async function signaleer(suggesties, invoer, { provider, log = () => {}, max = Infinity, drempel = VLAG_DREMPEL }) {
  const uit = new Map();
  const func = invoer.func || {};
  const open = suggesties.filter((s) => !isGesignaleerd(s)).slice(0, max);

  // Tot METIS_TEGELIJK aanroepen tegelijk (Workers staat 6 open verbindingen per verzoek toe).
  const een = async (s) => {
    const heeftBron = !!s.bron?.citaat;
    const vragen = [
      { id: 'relevantie', type: 'noul', vraag: VRAGEN.relevantie(func) },
      ...(heeftBron ? [{ id: 'steun', type: 'noul', vraag: VRAGEN.steun() }] : []),
      ...['merk', 'toetsbaar', 'kennis', 'nationaliteit'].map((id) => ({ id, type: 'noul', vraag: VRAGEN[id]() })),
    ];
    let r;
    try {
      r = await provider.beslis({ state: metisState(s, invoer), vragen });
    } catch (e) {
      const reden = `Metis-aanroep mislukt: ${e.message}`;
      uit.set(s.id, { bron: 'niet-gedraaid', relevantie: null, bronSteunt: null, vlaggen: [], reden });
      log({ wie: 'Metis', actie: 'signalen', kandidaatId: s.id, uitkomst: `niet-gedraaid: ${reden}`, model: provider.signaalModel ?? null, impact: null });
      return;
    }
    const antwoorden = Array.isArray(r.antwoorden) ? r.antwoorden : [];
    const kans = (id) => antwoorden.find((a) => a?.id === id)?.kans ?? null;
    const onbeantwoord = vragen.filter(({ id }) => !Number.isFinite(kans(id))).map(({ id }) => id);
    if (onbeantwoord.length) {
      const reden = `Metis gaf geen antwoord op: ${onbeantwoord.join(', ')}`;
      uit.set(s.id, { bron: 'niet-gedraaid', relevantie: null, bronSteunt: null, vlaggen: [], reden, model: r.model });
      log({ wie: 'Metis', actie: 'signalen', kandidaatId: s.id, uitkomst: `niet-gedraaid: ${reden}`, model: r.model, impact: impactKort(r.impact) });
      return;
    }
    const vlaggen = [];
    for (const v of VLAGGEN) {
      const p = kans(v.sleutel);
      const k = Math.round((v.omgekeerd ? 1 - p : p) * 1000) / 1000;
      if (k >= drempel) vlaggen.push({ code: v.code, vraag: vraagTekst(v.sleutel, func), kans: k });
    }
    const signalen = {
      bron: provider.naam === 'mock' ? 'mock' : 'metis',
      model: r.model,
      relevantie: kans('relevantie'),
      bronSteunt: heeftBron ? kans('steun') : null,
      vlaggen,
    };
    uit.set(s.id, signalen);
    log({
      wie: 'Metis',
      actie: 'signalen',
      kandidaatId: s.id,
      uitkomst: `Relevantie ${fmt(signalen.relevantie)}, bronsteun ${fmt(signalen.bronSteunt)}, ${vlaggen.length} vlag(gen)${vlaggen.length ? `: ${vlaggen.map((x) => x.code).join(', ')}` : ''}.`,
      model: r.model,
      impact: impactKort(r.impact),
    });
  };
  await metPool(open, METIS_TEGELIJK, een);
  return uit;
}

function vraagTekst(sleutel, func) {
  return VRAGEN[sleutel](func);
}
function fmt(x) {
  return typeof x === 'number' ? x.toFixed(2) : 'n.v.t.';
}
