// Metis per SEAL-eis (GreenPT /v1/systemone). Alleen een signaal, zoals in meetbaar-metis.js: Metis verandert nooit
// het niveau, de vorm, de tekst, de zekerheid of welke SEAL-eisen er zijn. De regeltabel beslist, de ambtenaar beoordeelt.
//
// Twee losse rondes per eis:
// - eis-ronde: één aanroep met de vier vragen uit CLAUSULE_VRAGEN (toetsbaar, maas, uitsluiting, relevant), met de
//   SEAL-eis op de plaats van de clausule. Zelfde vlaggen en drempels als per clausule;
// - koppeling-ronde: welk niveau van het criterium hoort minimaal bij dit SEAL-niveau? Metis beoordeelt alle niveaus
//   samen, in de volgorde van de schaal en omgekeerd; kans is het gemiddelde, spreiding het verschil (zoals per waarde).
//
// Naar Metis gaan van de opdracht alleen naam en tendersoort, plus het SEAL-niveau. Nooit SVB- of ATLAS-velden. In de
// koppeling-ronde gaan de status uit de schaal en het gekozen niveau bewust niet mee: dat zou het antwoord voorzeggen.
// Elke kandidaat krijgt het citaat van zijn niveau mee (eis.schaal[].citaten), zodat de ronde eerlijk is verdeeld; een
// niveau zonder citaat in de bron krijgt alleen nummer en naam.
// Portable core: geen node:-imports.

import {
  CLAUSULE_VRAGEN, DREMPEL_TOETSBAAR, DREMPEL_MAAS, DREMPEL_UITSLUITING, DREMPEL_RELEVANT,
  METIS_DREMPEL, MARGE_ALTERNATIEF, DREMPEL_SPREIDING, PARALLEL,
  bepaalClausuleVlaggen, bepaalVlaggen, beoordelingsvolgorde, kanBeslissen, redenGeenMetis,
  middelKansen, pool, rond, getal, fmt, toon, ms,
} from './meetbaar-metis.js';
import { CSF_SEAL } from './seal-criteria.js';

export const SEAL_METIS_VERSIE = 'metis-seal-eisen-2026-12-10.3';

export const KOPPELING_CRITERIA = {
  true: 'Dit is het laagste niveau van het criterium dat waarmaakt wat de CSF-tekst op dit SEAL-niveau voor dit doel vraagt.',
  false: 'Dit niveau haalt niet wat de CSF-tekst op dit SEAL-niveau vraagt (te laag), of vraagt meer dan dat (te hoog).',
};
export const koppelingVraag = (nr, niveau, naam, seal) =>
  `Is kandidaat ${nr} (niveau ${niveau}, "${naam}") het minimum dat bij SEAL-${seal} voor dit doel past?`;

export const SEAL_VLAG_REGELS = {
  'niet-toetsbaar': `De kans op toetsbaar is lager dan ${DREMPEL_TOETSBAAR}.`,
  maas: `De kans op een maas is ${DREMPEL_MAAS} of hoger.`,
  uitsluiting: `De kans op uitsluiting op herkomst is ${DREMPEL_UITSLUITING} of hoger.`,
  'mogelijk-niet-relevant': `De kans dat de eis bij deze opdracht hoort is lager dan ${DREMPEL_RELEVANT}.`,
  'koppeling-twijfel': `Het gekozen criteriumniveau krijgt een kans onder ${METIS_DREMPEL}.`,
  'ander-niveau-past-beter': `Een ander niveau krijgt een kans die minstens ${MARGE_ALTERNATIEF} hoger is dan die van het gekozen niveau.`,
  wisselvallig: `De twee beoordelingen van het gekozen niveau verschillen ${DREMPEL_SPREIDING} of meer.`,
};

export const SEAL_METIS_REGEL =
  'Metis beoordeelt per SEAL-eis vier ja/nee-vragen en daarna alle niveaus van het criterium samen, in de volgorde van de schaal en omgekeerd. Metis verandert geen niveau, vorm, tekst, zekerheid of eis (vaste regel).';
export const SEAL_VOLGORDE_REGEL =
  'Eerst de eisen met een Metis-vlag, dan de laagste Metis-kans van het gekozen criteriumniveau, dan de volgorde van de regeltabel. Eisen zonder kans en zonder vlag komen daarna (vaste regel).';

const geldig = (x) => typeof x === 'number' && x >= 0 && x <= 1;

/** De state en vragen van de eis-ronde. De SEAL-eis staat onder `clausule`, omdat de beproefde vragen dat woord gebruiken. */
export function eisVerzoek(eis, opdracht) {
  const state = {
    opdracht: { naam: opdracht?.naam ?? null, tendersoort: opdracht?.tendersoort ?? null, sealNiveau: eis.sealNiveau },
    clausule: {
      titel: eis.criterium.titel,
      soortRegel: eis.soortRegel,
      vorm: eis.vorm,
      bewijs: eis.bewijs?.tekst ?? null,
      moment: eis.moment ?? null,
      tekst: [eis.tekst],
      toets: eis.toets,
    },
  };
  const vragen = CLAUSULE_VRAGEN.map((q) => ({ id: q.id, type: 'noul', vraag: q.vraag, criteria: { ...q.criteria } }));
  return { state, vragen };
}

/**
 * De niveaus van de schaal als kandidaten, elk met het citaat van dat niveau (schaal[].citaten). Een oude uitvoer zonder
 * citaten in de schaal valt terug op de bronnen (dan heeft alleen het gekozen niveau een citaat).
 */
export function kandidaatNiveaus(eis) {
  return (eis.schaal ?? []).map(({ niveau, naam, citaten }) => {
    const lijst = Array.isArray(citaten) ? citaten : (eis.bronnen ?? []).filter((b) => b.rol === `niveau ${niveau}`).map((b) => b.citaat);
    const citaat = lijst.join(' … ');
    return { niveau, naam, ...(citaat ? { citaat } : {}) };
  });
}

/** Het SEAL-niveau waarop de regel koos: het eisniveau, of het streefniveau als alleen dat de eis oplevert. */
export const sealVanKoppeling = (eis) => eis.anker?.seal ?? eis.sealNiveau;

/** De state en vragen van de koppeling-ronde; `volgorde` is een lijst indexen in de kandidatenlijst. */
export function koppelingVerzoek(doel, eis, volgorde) {
  const seal = sealVanKoppeling(eis);
  const kandidaten = kandidaatNiveaus(eis);
  const beschrijving = (eis.bronnen ?? []).filter((b) => b.rol === 'beschrijving van het criterium').map((b) => b.citaat);
  const state = {
    sealNiveau: { niveau: seal, definitie: CSF_SEAL[seal] ?? null },
    doel: {
      sov: eis.sov,
      naam: eis.sovNaam,
      // De cel van het doel hoort bij het eisniveau; bij een streefniveau zeggen alleen de ankers iets.
      csfBijDitNiveau: doel?.niveau === seal ? (doel.csfCel ?? []).map((c) => c.citaat) : [],
      // de ankers heten "CSF-tabel, …" of "CSF-definitie SEAL-n"
      csfTabel: (eis.bronnen ?? []).filter((b) => b.rol.startsWith('CSF-')).map((b) => ({ waar: b.rol, tekst: b.citaat })),
    },
    // De beschrijving van het criterium uit de bron (bijvoorbeeld 5.1.3, waar de niveaus alleen een naam hebben).
    criterium: {
      titel: eis.criterium.titel,
      ...(beschrijving.length ? { beschrijving } : {}),
    },
    kandidaten: volgorde.map((i, pos) => ({ nr: pos + 1, ...kandidaten[i] })),
  };
  const vragen = volgorde.map((i, pos) => ({
    id: `niveau_${pos + 1}`,
    type: 'noul',
    vraag: koppelingVraag(pos + 1, kandidaten[i].niveau, kandidaten[i].naam, seal),
    criteria: { ...KOPPELING_CRITERIA },
  }));
  return { state, vragen };
}

const EIS_UITLEG = {
  'niet-toetsbaar': (k) => `Metis twijfelt of een beoordelaar met het genoemde bewijs kan vaststellen of de leverancier voldoet (kans op toetsbaar ${toon(k)}). Controleer de toets en het bewijs.`,
  maas: (k) => `Metis ziet een mogelijke maas waarmee een leverancier de eis kan ontwijken (kans ${toon(k)}). Controleer uitzonderingen, open termen, termijnen en gevolgen.`,
  uitsluiting: (k) => `Metis: deze eis kan leveranciers uitsluiten op herkomst. Controleer of de eis gekoppeld is aan een benoemd risico en proportioneel is. (Kans ${toon(k)}.)`,
  'mogelijk-niet-relevant': (k) => `Onze vaste regeltabel maakte deze eis; Metis twijfelt of ze bij deze opdracht hoort. De regel beslist; bespreek het. (Kans dat ze erbij hoort: ${toon(k)}.)`,
};

// Een gunningscriterium sluit niemand uit; dat moet in de uitleg staan.
const GUNNING_UITLEG = {
  uitsluiting: (k) => `Metis: dit criterium kan leveranciers benadelen op herkomst. Het is een gunningscriterium en sluit niet uit; controleer of de punten gekoppeld zijn aan een benoemd risico en proportioneel zijn. (Kans ${toon(k)}.)`,
};
const GUNNING_KOPPELING = ' Dit is een gunningscriterium: het niveau is de drempel voor punten, niet voor uitsluiting.';

/** Dezelfde codes en drempels als per clausule, met uitleg die over de SEAL-eis gaat. */
export function bepaalEisVlaggen(kansen, vorm = 'minimumeis') {
  return bepaalClausuleVlaggen(kansen).map((v) => {
    const uitleg = (vorm === 'gunningscriterium' && GUNNING_UITLEG[v.code]) || EIS_UITLEG[v.code];
    return { ...v, uitleg: uitleg(v.kans) };
  });
}

/**
 * Vlaggen van de koppeling-ronde: de drempels van de ronde per waarde, met het gekozen niveau als bovenste.
 * `schaal` (uit de eis) zegt welke niveaus volgens onze regel nooit een minimum zijn; Metis weet dat niet.
 */
export function bepaalKoppelingVlaggen(gekozen, kandidaten, schaal = []) {
  const top = kandidaten.find((k) => k.niveau === gekozen);
  if (!top) return [];
  const rest = kandidaten.filter((k) => k !== top);
  const alsKandidaat = (k) => ({ waarde: k.naam, metis: { kans: k.kans, kansen: k.kansen, spreiding: k.spreiding } });
  return bepaalVlaggen([top, ...rest].map(alsKandidaat)).map((v) => {
    if (v.code === 'past-twijfel') {
      return { code: 'koppeling-twijfel', niveau: top.niveau, kans: top.kans, uitleg: `Metis twijfelt of niveau ${top.niveau} ("${top.naam}") het minimum is dat bij dit SEAL-niveau past (kans ${toon(top.kans)}). De regel beslist; bespreek de koppeling.` };
    }
    if (v.code === 'alternatief-past-beter') {
      const ander = rest[v.alternatief];
      const status = schaal.find((s) => s.niveau === ander.niveau)?.status ?? '';
      const verboden = status.includes('nooit minimum');
      const waarom = [status.includes('Nederland') ? 'vraagt iets in Nederland' : null, status.includes('Europese herkomst') ? 'vraagt Europese herkomst' : null].filter(Boolean).join(' en ');
      const letOp = verboden ? ` Let op: niveau ${ander.niveau}${waarom ? ` ${waarom} en` : ''} is volgens onze regel nooit een minimum; neem het niet over als minimumeis.` : '';
      return { code: 'ander-niveau-past-beter', niveau: ander.niveau, naam: ander.naam, kans: ander.kans, ...(verboden ? { nooitMinimum: true } : {}), uitleg: `Metis acht niveau ${ander.niveau} ("${ander.naam}") beter passend als minimum dan het gekozen niveau ${top.niveau} (${fmt(ander.kans)} tegen ${fmt(top.kans)}). De regel beslist; bespreek de koppeling.${letOp}` };
    }
    return { code: v.code, niveau: top.niveau, kans: top.kans, spreiding: v.spreiding, uitleg: `Metis gaf het gekozen niveau in de twee volgordes sterk verschillende kansen (${top.kansen.map(fmt).join(' en ')}).` };
  });
}

/** De volgorde van beoordelen: dezelfde regel als bij de waarden, met de kans van het gekozen niveau. */
export function sealBeoordelingsvolgorde(eisen) {
  return beoordelingsvolgorde(eisen.map((e) => {
    const k = e.metis?.koppeling?.kandidaten?.find((x) => x.niveau === e.niveau)?.kans;
    const vlaggen = e.metis?.vlaggen ?? [];
    // Wel een vlag maar geen koppelingskans (mislukte ronde): achteraan in de groep met vlaggen.
    return { id: e.id, metis: { kans: k ?? (vlaggen.length ? 1 : undefined) }, signalen: { vlaggen } };
  }));
}

const RONDES = ['eis', 'koppeling'];
const aanroepenVoor = (eis, ronde) => (ronde === 'koppeling' && kandidaatNiveaus(eis).length > 1 ? 2 : 1);

/**
 * Voegt Metis-kansen en vlaggen toe aan de uitvoer van maakSealEisen. Puur: geeft een kopie terug.
 * Toegevoegd: `metis` op elke eis, en `metis` (verbruik en regels) en `beoordelingsvolgorde` op het resultaat. Verder
 * verandert er niets. Een ronde met een uitkomst (ook een mislukte) wordt niet opnieuw gevraagd, zodat de aanroeper
 * met `max` aanroepen per keer kan werken tot `voortgang.klaar`. De twee volgordes van een koppeling-ronde horen bij
 * elkaar; daarom is `max` minstens 2.
 * @param {object} sealResultaat  uitvoer van maakSealEisen (eventueel met eerdere Metis-rondes)
 * @param {{ provider: object, opdracht?: {naam?:string, tendersoort?:string}, nu?: () => Date, max?: number, spoor?: boolean }} deps
 * @returns {Promise<{ sealResultaat: object, spoor: object[]|null, voortgang: { gedaan: number, totaal: number, klaar: boolean } }>}
 */
export async function voegSealMetisToe(sealResultaat, { provider, opdracht = null, nu = () => new Date(), max = Infinity, spoor = false }) {
  if (!(max >= 2)) throw new Error('max moet minstens 2 zijn: de koppeling-ronde vraagt twee aanroepen.');
  const kopie = structuredClone(sealResultaat);
  const eisen = kopie.eisen ?? [];
  const doelen = new Map((kopie.doelen ?? []).map((d) => [d.sov, d]));
  const sporen = spoor ? [] : null;
  const kan = kanBeslissen(provider);
  const oud = kopie.metis;
  const voortgang = () => {
    const totaal = eisen.length * RONDES.length;
    const gedaan = eisen.reduce((s, e) => s + RONDES.filter((r) => e.metis?.[r]).length, 0);
    return { gedaan, totaal, klaar: gedaan === totaal };
  };
  const ronde = {
    versie: SEAL_METIS_VERSIE,
    model: oud?.model ?? provider?.signaalModel ?? null,
    beschikbaar: kan,
    ...(kan ? {} : { reden: redenGeenMetis(provider) }),
    regel: SEAL_METIS_REGEL,
    vragen: structuredClone(CLAUSULE_VRAGEN),
    koppelingCriteria: { ...KOPPELING_CRITERIA },
    drempels: {
      toetsbaar: DREMPEL_TOETSBAAR, maas: DREMPEL_MAAS, uitsluiting: DREMPEL_UITSLUITING, relevant: DREMPEL_RELEVANT,
      koppeling: METIS_DREMPEL, margeAnderNiveau: MARGE_ALTERNATIEF, spreiding: DREMPEL_SPREIDING,
    },
    vlagRegels: { ...SEAL_VLAG_REGELS },
    aanroepen: oud?.aanroepen ?? 0,
    invoerTokens: oud?.invoerTokens ?? 0,
    energieWh: oud?.energieWh ?? 0,
    co2Gram: oud?.co2Gram ?? 0,
    fouten: oud?.fouten ?? 0,
    gesignaleerd: 0,
    gevlagd: 0,
    perVlag: {},
    voortgang: null,
    perAanroep: [...(oud?.perAanroep ?? [])],
  };

  const taken = [];
  let budget = max;
  if (kan) {
    plannen: for (const eis of eisen) {
      for (const naam of RONDES) {
        if (eis.metis?.[naam]) continue;
        const kost = aanroepenVoor(eis, naam);
        if (kost > budget) break plannen;
        budget -= kost;
        taken.push({ eis, naam });
      }
    }
  }

  /** Eén aanroep: telt het verbruik en geeft de kans per vraag, of gooit als er een kans ontbreekt. */
  async function vraag({ eisId, welke, volgorde }, { state, vragen }) {
    const start = ms(nu);
    const waar = { eisId, ronde: welke, ...(volgorde ? { volgorde } : {}) };
    ronde.aanroepen++;
    try {
      const r = await provider.beslis({ state, vragen });
      const imp = r.impact ?? null;
      ronde.invoerTokens += getal(imp?.invoerTokens);
      ronde.energieWh += getal(imp?.energieWh);
      ronde.co2Gram += getal(imp?.co2Gram);
      const per = new Map((r.antwoorden ?? []).map((a) => [a?.id, a?.kans]));
      const ontbreekt = vragen.filter((q) => !geldig(per.get(q.id)));
      if (ontbreekt.length) throw new Error(`geen kans op ${ontbreekt.map((q) => q.id).join(', ')}`);
      ronde.perAanroep.push({ ...waar, ms: ms(nu) - start, tokens: imp?.invoerTokens ?? null, energieWh: imp?.energieWh ?? null, co2Gram: imp?.co2Gram ?? null });
      if (sporen) sporen.push({ ...waar, state, vragen, antwoorden: (r.antwoorden ?? []).map((a) => ({ id: a.id, kans: a.kans })) });
      const model = r.model ?? provider.signaalModel ?? null;
      ronde.model = model;
      return { per, model };
    } catch (e) {
      ronde.fouten++;
      ronde.perAanroep.push({ ...waar, ms: ms(nu) - start, fout: e.message });
      if (sporen) sporen.push({ ...waar, state, vragen, antwoorden: null, fout: e.message });
      throw e;
    }
  }

  const bron = provider?.naam === 'mock' ? 'mock' : 'metis';

  async function eisRonde(eis) {
    try {
      const { per, model } = await vraag({ eisId: eis.id, welke: 'eis' }, eisVerzoek(eis, opdracht));
      const kansen = Object.fromEntries(CLAUSULE_VRAGEN.map((q) => [q.id, rond(per.get(q.id))]));
      return { bron, model, kansen, vlaggen: bepaalEisVlaggen(kansen, eis.vorm) };
    } catch (e) {
      return { bron: 'niet-gedraaid', model: provider.signaalModel ?? null, vlaggen: [], reden: `Metis-aanroep mislukt: ${e.message}` };
    }
  }

  async function koppelingRonde(eis) {
    const niveaus = kandidaatNiveaus(eis);
    const basis = { sealNiveau: sealVanKoppeling(eis), gekozen: eis.niveau };
    const vooruit = niveaus.map((_, i) => i);
    const volgordes = niveaus.length > 1 ? [['regelvolgorde', vooruit], ['omgekeerd', [...vooruit].reverse()]] : [['regelvolgorde', vooruit]];
    const kansen = niveaus.map(() => []);
    let model = provider.signaalModel ?? null;
    for (const [naam, volgorde] of volgordes) {
      try {
        const r = await vraag({ eisId: eis.id, welke: 'koppeling', volgorde: naam }, koppelingVerzoek(doelen.get(eis.sov), eis, volgorde));
        model = r.model;
        volgorde.forEach((i, pos) => kansen[i].push(r.per.get(`niveau_${pos + 1}`)));
      } catch (e) {
        return { bron: 'niet-gedraaid', model, ...basis, vlaggen: [], reden: `Metis-aanroep mislukt (${naam}): ${e.message}` };
      }
    }
    const kandidaten = niveaus.map(({ niveau, naam, citaat }, i) => ({ niveau, naam, metCitaat: !!citaat, ...middelKansen(kansen[i]) }));
    const vlaggen = bepaalKoppelingVlaggen(eis.niveau, kandidaten, eis.schaal);
    if (eis.vorm === 'gunningscriterium') for (const v of vlaggen) v.uitleg += GUNNING_KOPPELING;
    return { bron, model, ...basis, kandidaten, vlaggen };
  }

  const uitkomsten = new Map();
  await pool(taken, PARALLEL, async ({ eis, naam }) => {
    uitkomsten.set(`${eis.id}|${naam}`, await (naam === 'eis' ? eisRonde(eis) : koppelingRonde(eis)));
  });

  // Het blok per eis in vaste sleutelvolgorde opbouwen, niet in de volgorde van binnenkomst.
  for (const eis of eisen) {
    const delen = Object.fromEntries(RONDES.map((r) => [r, uitkomsten.get(`${eis.id}|${r}`) ?? eis.metis?.[r]]).filter(([, v]) => v));
    const gedaan = Object.values(delen);
    if (!gedaan.length) {
      const reden = kan ? 'Nog niet aan de beurt geweest.' : `Metis niet gedraaid: ${ronde.reden}`;
      eis.metis = { bron: 'niet-gedraaid', model: null, vlaggen: [], reden };
      continue;
    }
    const gelukt = gedaan.find((d) => d.bron !== 'niet-gedraaid');
    eis.metis = {
      bron: gelukt?.bron ?? 'niet-gedraaid',
      model: gelukt?.model ?? gedaan[0].model,
      vlaggen: gedaan.flatMap((d) => d.vlaggen),
      ...(gelukt ? {} : { reden: gedaan.map((d) => d.reden).join(' ') }),
      ...delen,
    };
  }

  const plaats = new Map(eisen.map((e, i) => [e.id, i]));
  const sorteer = (a, b) => plaats.get(a.eisId) - plaats.get(b.eisId)
    || RONDES.indexOf(a.ronde) - RONDES.indexOf(b.ronde)
    || (a.volgorde === 'omgekeerd') - (b.volgorde === 'omgekeerd');
  ronde.perAanroep.sort(sorteer);
  if (sporen) sporen.sort(sorteer);
  ronde.invoerTokens = Math.round(ronde.invoerTokens);
  ronde.gesignaleerd = eisen.filter((e) => e.metis.bron !== 'niet-gedraaid').length;
  ronde.gevlagd = eisen.filter((e) => e.metis.vlaggen.length).length;
  ronde.perVlag = Object.fromEntries(Object.keys(SEAL_VLAG_REGELS).map((code) => [code, eisen.filter((e) => e.metis.vlaggen.some((v) => v.code === code)).length]));
  ronde.voortgang = voortgang();
  kopie.metis = ronde;
  kopie.beoordelingsvolgorde = { regel: SEAL_VOLGORDE_REGEL, ids: sealBeoordelingsvolgorde(eisen) };
  return { sealResultaat: kopie, spoor: sporen, voortgang: voortgang() };
}
