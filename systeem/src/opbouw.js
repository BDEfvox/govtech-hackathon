// Eisen uit bronnen: bronnen eerst. Prototype naast de meetbaar-stroom.
//
// Werkwijze: FUNC (wat de dienst moet doen) en het SEAL-niveau komen van de inkoper, WET (ondergrens en
// grenzen) van het systeem. Een expliciete regeltabel (BRONREGELS: onze eigen regels, geen bron) bepaalt per
// aanleiding welke normbronnen gelezen worden. Per regel zoekt BM25 passages, schrijft het taalmodel eisen
// UITSLUITEND uit die passages, en controleert gewone code elk citaat letterlijk. Niets komt uit een catalogus.
//
// Portable core: geen node:-imports, geen fs, geen process.env. Alles wat nodig is wordt meegegeven.
import { haalJson, kortAf } from './ai/json.js';
import { SOORTEN, MOMENTEN, MAX_PASSAGE_TEKENS, invoerProfiel } from './ai/prompts.js';
import { wetRegels, controleer } from './wet.js';

/** Zoekt het citaat binnen de aangeboden passages (eerst de door het model genoemde). */
function controleerCitaat(citaat, passageIds, genoemd, { corpus, bronnen }) {
  const volgorde = [...(genoemd && passageIds.includes(genoemd) ? [genoemd] : []), ...passageIds.filter((p) => p !== genoemd)];
  let reden;
  for (const passageId of volgorde) {
    const r = bronnen.vindCitaat(corpus, citaat, { passageId });
    if (r?.gevonden) return r;
    reden ??= r?.reden;
  }
  return { gevonden: false, reden: reden ?? 'niet in de aangeboden passages' };
}

/** Bouwt een bronobject uit een geslaagde citaatcontrole. */
function maakBron(vc, citaat, { corpus, bronnen }) {
  const meta = bronnen.bron(corpus, vc.bronId) || {};
  return {
    bronId: vc.bronId,
    titel: meta.titel ?? vc.bronId,
    versie: meta.versie ?? null,
    url: meta.url ?? null,
    opgehaald: meta.opgehaald ?? null,
    plaats: vc.plaats ?? null,
    passageId: vc.passageId ?? null,
    citaat,
    verificatie: 'onderbouwd-met-citaat',
    gevondenDoor: 'chat-llm',
  };
}

export const versie = 'opbouw-2026-12-09.1';

export const MAX_PASSAGES_PER_REGEL = 8;
export const PARALLEL = 4;
export const MAX_EISEN_PER_REGEL = 4;
export const REGEL_LABEL = 'regel van ons, geen bron';

/** De vier documenten met soort 'aanbesteding' zijn eerdere aanbestedingen, geen norm.
 *  Ze zijn uitgesloten van zoeken én van de citaatcontrole. Een test houdt deze lijst gelijk aan het corpus. */
export const AANBESTEDING_BRONNEN = ['hilversum-esb-leidraad', 'dh-leidraad', 'dh-edepot', 'dh-bieb'];
export const NORM_BRONNEN = [
  'eu-csf-2025', 'eu-csf-guidance', 'vng-handreiking-cloud-2026', 'gibit-2025', 'bio2-2026', 'arvodi-2025',
  'arbit-2022', 'aanbestedingswet-2012', 'gids-proportionaliteit', 'avg', 'data-act', 'rijk-cloudbeleid-2026',
  'forum-standaardisatie', 'dictu-toetsingsinstrument-2026',
];
/** Dezelfde lijst, afgeleid uit het meegegeven corpus (dat is wat de bouwfunctie echt gebruikt). */
export function normBronnenVan(corpus) {
  return corpus.bronnen.filter((b) => b.soort !== 'aanbesteding').map((b) => b.id);
}

const CSF = ['eu-csf-2025', 'eu-csf-guidance'];
// Namen zoals in het CSF zelf (eu-csf-2025, p. 3). De implementatiegids noemt SEAL-3 "Technological Sovereignty".
const SEAL_NAMEN = ['No Sovereignty', 'Jurisdictional Sovereignty', 'Data Sovereignty', 'Digital Resilience', 'Full Digital Sovereignty'];
const CLOUD = ['saas', 'paas', 'iaas', 'hosting'];

/** Het SEAL-niveau (0–4) uit invoer.seal ("seal4", "SEAL-3"), of null als het ontbreekt of onleesbaar is. */
export function sealNiveau(invoer) {
  const m = /^\s*seal\s*[-_ ]?\s*(\d)\s*$/i.exec(String(invoer?.seal ?? ''));
  if (!m) return null;
  const n = Number(m[1]);
  return n >= 0 && n <= 4 ? n : null;
}

const func = (invoer) => invoer?.func || {};
const isCloud = (invoer) => CLOUD.includes(func(invoer).leveringsmodel);
const isIct = (invoer) => String(func(invoer).tendersoort ?? '').toLowerCase().startsWith('ict');

// ---------------------------------------------------------------------------------------------
// SEAL-rijen: één per Sovereignty Objective van het EU Cloud Sovereignty Framework (CSF).
// Volgens het CSF is het SEAL-niveau het MINIMALE zekerheidsniveau voor elk van de acht doelstellingen.
// De koppeling aan Nederlandse en Europese bronnen hieronder is ons oordeel (waar een doelstelling in de
// praktijk wordt ingevuld), niet een bron. Daarom staat de reden bij elke rij en heet de tabel "regel van ons".
const SOV = [
  { n: 1, naam: 'Strategic Sovereignty', nl: 'strategische soevereiniteit', bron: ['vng-handreiking-cloud-2026', 'rijk-cloudbeleid-2026'],
    waarom: 'de VNG-handreiking en het rijksbrede cloudbeleid behandelen strategische afhankelijkheid, lock-in en exit' },
  { n: 2, naam: 'Legal & Jurisdictional Sovereignty', nl: 'juridische soevereiniteit en rechtsmacht', bron: ['rijk-cloudbeleid-2026', 'vng-handreiking-cloud-2026'],
    waarom: 'het rijksbrede cloudbeleid en de VNG-handreiking behandelen toepasselijk recht, rechtsmacht en buitenlandse overheidstoegang' },
  { n: 3, naam: 'Data & AI Sovereignty', nl: 'data- en AI-soevereiniteit', bron: ['avg', 'data-act', 'vng-handreiking-cloud-2026'],
    waarom: 'de AVG (doorgifte, beveiliging) en de Data Act (toegang, overdraagbaarheid) regelen zeggenschap over gegevens' },
  { n: 4, naam: 'Operational Sovereignty', nl: 'operationele soevereiniteit', bron: ['data-act', 'vng-handreiking-cloud-2026', 'gibit-2025'],
    waarom: 'de Data Act (overstappen), de VNG-handreiking en GIBIT 2025 (levering, beheer, exit) gaan over het draaiend houden en overdragen van de dienst' },
  { n: 5, naam: 'Supply Chain Sovereignty', nl: 'soevereiniteit in de leveranciersketen', bron: ['avg', 'vng-handreiking-cloud-2026'],
    waarom: 'de AVG (subverwerkers) en de VNG-handreiking behandelen onderaannemers en ketenafhankelijkheid' },
  { n: 6, naam: 'Technology Sovereignty', nl: 'technologische soevereiniteit', bron: ['forum-standaardisatie', 'vng-handreiking-cloud-2026'],
    waarom: 'het Forum Standaardisatie (open standaarden) en de VNG-handreiking gaan over open, uitwisselbare technologie' },
  { n: 7, naam: 'Security & Compliance Sovereignty', nl: 'beveiliging en compliance', bron: ['bio2-2026', 'vng-handreiking-cloud-2026'],
    waarom: 'de BIO2 is de overheidsnorm voor informatiebeveiliging en de VNG-handreiking werkt die uit voor cloud' },
  { n: 8, naam: 'Environmental Sustainability', nl: 'milieuduurzaamheid', bron: ['vng-handreiking-cloud-2026'],
    waarom: 'alleen de VNG-handreiking raakt duurzaamheid; de CSF-passages zelf blijven de hoofdbron' },
];

const sealRij = (s) => ({
  id: `seal-sov${s.n}`,
  aanleiding: 'SEAL',
  sov: `SOV-${s.n}`,
  sovNaam: s.naam,
  geldt: (invoer) => (sealNiveau(invoer) ?? 0) >= 1,
  nietReden: () => 'Het SEAL-niveau is 0 of onbekend: er gelden geen soevereiniteitseisen uit het CSF.',
  reden: (invoer) =>
    `SEAL-${sealNiveau(invoer)} is gekozen. Volgens het CSF is dat het minimale zekerheidsniveau voor SOV-${s.n} (${s.naam}). ` +
    `Gekoppeld aan ${s.bron.join(' en ')} omdat ${s.waarom} (ons oordeel, geen bron).`,
  bronIds: [...CSF, ...s.bron],
  zoekvraag: `SOV-${s.n} ${s.naam} ${s.nl}`,
  doel: `Eisen voor ${s.nl} (SOV-${s.n}) op het gekozen SEAL-niveau`,
});

export const BRONREGELS = [
  ...SOV.map(sealRij),
  {
    id: 'func-cloud-vng',
    aanleiding: 'FUNC',
    geldt: (i) => isCloud(i),
    nietReden: () => 'Het leveringsmodel is geen SaaS, PaaS, IaaS of hosting: de cloudhandreiking is hier niet het uitgangspunt.',
    reden: (i) => `Leveringsmodel ${func(i).leveringsmodel}: de VNG-handreiking cloud geeft de gemeentelijke aandachtspunten voor een clouddienst.`,
    bronIds: ['vng-handreiking-cloud-2026'],
    zoekvraag: 'cloud dienst eisen inkoop aandachtspunten leverancier',
    doel: 'Cloudspecifieke eisen uit de VNG-handreiking',
  },
  {
    id: 'func-bio2',
    aanleiding: 'FUNC',
    geldt: (i) => Boolean(func(i).bbn || func(i).kritikaliteit),
    nietReden: () => 'Er is geen BBN-niveau en geen kritikaliteit opgegeven: de BIO2 is niet als aanleiding gekozen.',
    reden: (i) => `Basisbeveiligingsniveau ${func(i).bbn ?? 'onbekend'}, kritikaliteit ${func(i).kritikaliteit ?? 'onbekend'}: de BIO2 is de beveiligingsnorm voor overheidsinformatie.`,
    bronIds: ['bio2-2026'],
    zoekvraag: 'informatiebeveiliging beheersmaatregelen BBN',
    doel: 'Beveiligingseisen uit de BIO2 bij dit BBN-niveau en deze kritikaliteit',
  },
  {
    id: 'func-voorwaarden',
    aanleiding: 'FUNC',
    geldt: (i) => Boolean(func(i).bestuurslaag),
    nietReden: () => 'De bestuurslaag is niet opgegeven: onbekend welke algemene voorwaarden gelden.',
    reden: (i) => (func(i).bestuurslaag === 'rijk'
      ? 'Bestuurslaag Rijk: ARVODI-2025 is de standaard voor diensten.'
      : `Bestuurslaag ${func(i).bestuurslaag}: GIBIT 2025 is de standaard voor ICT-overeenkomsten van gemeenten, provincies en waterschappen.`),
    bronIds: ['gibit-2025', 'arvodi-2025'],
    bronIdsVoor: (i) => (func(i).bestuurslaag === 'rijk' ? ['arvodi-2025'] : ['gibit-2025']),
    zoekvraag: 'algemene inkoopvoorwaarden verplichtingen leverancier',
    doel: 'Contractuele uitvoeringsvoorwaarden uit de algemene voorwaarden die bij de bestuurslaag horen',
  },
  {
    id: 'wet-avg',
    aanleiding: 'WET',
    geldt: (i) => func(i).persoonsgegevens === true,
    nietReden: () => 'Er worden geen persoonsgegevens verwerkt: de AVG-verplichtingen voor verwerkers zijn niet als aanleiding gekozen.',
    reden: () => 'Er worden persoonsgegevens verwerkt: de AVG eist een verwerkersovereenkomst (art. 28), passende beveiliging (art. 32) en regels voor doorgifte buiten de EU.',
    bronIds: ['avg'],
    zoekvraag: 'verwerker verwerkersovereenkomst artikel 28 beveiliging artikel 32 doorgifte derde landen',
    doel: 'Verplichtingen van de leverancier als verwerker van persoonsgegevens',
  },
  {
    id: 'wet-data-act',
    aanleiding: 'WET',
    geldt: (i) => isCloud(i),
    nietReden: () => 'Geen clouddienst: de overstapregels van de Data Act zijn niet als aanleiding gekozen.',
    reden: (i) => `Leveringsmodel ${func(i).leveringsmodel}: de Data Act regelt het overstappen tussen aanbieders van data-verwerkingsdiensten (exit).`,
    bronIds: ['data-act'],
    zoekvraag: 'overstappen tussen aanbieders gegevensverwerkingsdiensten exit overdracht gegevens',
    doel: 'Overstap- en exitverplichtingen uit de Data Act',
  },
  {
    id: 'wet-open-standaarden',
    aanleiding: 'WET',
    geldt: (i) => isIct(i),
    nietReden: () => 'Geen ICT-aanbesteding: pas-toe-of-leg-uit voor open standaarden is niet als aanleiding gekozen.',
    reden: (i) => `Tendersoort ${func(i).tendersoort}: voor ICT geldt de lijst "pas toe of leg uit" van het Forum Standaardisatie.`,
    bronIds: ['forum-standaardisatie'],
    zoekvraag: (i) => `pas toe leg uit open standaarden koppelingen${func(i).koppelingen ? ` ${func(i).koppelingen} koppelingen` : ''} interoperabiliteit`,
    doel: 'Open standaarden die bij pas-toe-of-leg-uit horen, voor de koppelingen van deze dienst',
  },
];

export function zoekvraagVan(regel, invoer) {
  return typeof regel.zoekvraag === 'function' ? regel.zoekvraag(invoer) : regel.zoekvraag;
}
export function bronIdsVan(regel, invoer) {
  return regel.bronIdsVoor ? regel.bronIdsVoor(invoer) : regel.bronIds;
}

/** Gooit als een regel naar een bron verwijst die niet in het corpus staat. */
export function controleerRegeltabel(corpus, regels = BRONREGELS) {
  const ids = new Set(corpus.bronnen.map((b) => b.id));
  for (const r of regels) for (const b of r.bronIds) if (!ids.has(b)) throw new Error(`Regel ${r.id} verwijst naar onbekende bron "${b}".`);
  const norm = new Set(normBronnenVan(corpus));
  const ontbreekt = NORM_BRONNEN.filter((b) => !norm.has(b));
  if (ontbreekt.length || norm.size !== NORM_BRONNEN.length) throw new Error('NORM_BRONNEN wijkt af van de normbronnen in het corpus.');
}

// ---------------------------------------------------------------------------------------------
// Zoeken per regel

/** Passages voor één regel, alleen uit normbronnen. Volgorde: CSF-doelstelling (max 3), CSF-niveau (2),
 *  per bron van de regel de beste, daarna de beste overall op zoekvraag + omschrijving. Max 8. */
export function zoekPassages(regel, invoer, { corpus, bronnen }) {
  const norm = new Set(normBronnenVan(corpus));
  const toegestaan = bronIdsVan(regel, invoer).filter((b) => norm.has(b));
  const uit = [];
  const gezien = new Set();
  const voeg = (hits) => {
    for (const h of hits) {
      if (uit.length >= MAX_PASSAGES_PER_REGEL) return;
      if (gezien.has(h.passageId) || !norm.has(h.bronId)) continue;
      gezien.add(h.passageId);
      uit.push(h.passageId);
    }
  };
  if (regel.aanleiding === 'SEAL') {
    const csf = toegestaan.filter((b) => CSF.includes(b));
    voeg(bronnen.zoek(corpus, `${regel.sov} ${regel.sovNaam} Sovereignty Objective contributing factors`, { k: 3, bronIds: csf }));
    const niveau = sealNiveau(invoer);
    voeg(bronnen.zoek(corpus, `SEAL-${niveau} ${SEAL_NAMEN[niveau]}`, { k: 2, bronIds: csf.filter((b) => b === 'eu-csf-2025') }));
  }
  const vraag = `${zoekvraagVan(regel, invoer)} ${func(invoer).omschrijving ?? ''}`.trim();
  for (const b of toegestaan) if (!CSF.includes(b)) voeg(bronnen.zoek(corpus, vraag, { k: 1, bronIds: [b] }));
  voeg(bronnen.zoek(corpus, vraag, { k: MAX_PASSAGES_PER_REGEL, bronIds: toegestaan }));
  return uit;
}

// ---------------------------------------------------------------------------------------------
// Prompts

export const OPBOUW_SYSTEEM = `Je schrijft eisen voor een Nederlandse gemeentelijke aanbesteding. Je schrijft ze UITSLUITEND op basis van de bronpassages die in de opdracht staan. Je bent geen bron: wat niet in de passages staat, schrijf je niet.

Elke eis heeft deze velden:
- "titel": korte titel.
- "tekst": de eis zelf, toetsbaar en meetbaar, functioneel geformuleerd, toegesneden op de beschreven dienst en (bij een SEAL-regel) op het SEAL-niveau.
- "soort": een van ${JSON.stringify(SOORTEN)}.
- "bewijs": wat de inschrijver moet aanleveren om de eis aan te tonen.
- "moment": een van ${JSON.stringify(MOMENTEN)}.
- "citaten": lijst van {"passageId","citaat"}. Het citaat is LETTERLIJK, teken voor teken, uit die ene passage gekopieerd (minimaal 25 tekens, geen samenvatting, geen weglatingen, geen aangepaste spelling). Een citaat dat niet letterlijk in de passage staat, wordt automatisch afgewezen en dan vervalt de eis.
- "waarom": één of twee zinnen: hoe de eis uit het citaat volgt en waarom hij bij deze dienst past.

Geef 1 tot ${MAX_EISEN_PER_REGEL} eisen. Steunen de passages niets voor deze dienst, geef dan geen eisen maar "geenEis": {"reden": "..."}. Liever geen eis dan een zwakke.

Houd je aan de BEPERKINGEN in de opdracht. Verzin geen bronnen en citeer niets wat niet in de passages staat. Jij beslist niet of de eis uiteindelijk wordt opgenomen: dat doet de controle en de ambtenaar.

Antwoord uitsluitend met één JSON-object, zonder tekst ervoor of erna:
{"eisen":[{"titel":"","tekst":"","soort":"","bewijs":"","moment":"","citaten":[{"passageId":"","citaat":""}],"waarom":""}],"geenEis":null}
of, als er niets is: {"eisen":[],"geenEis":{"reden":""}}`;

const EIGEN_BEPERKINGEN = [
  'Eisen staan in verhouding tot het voorwerp en de waarde van de opdracht (proportionaliteit); zwaar bewijs of een knock-out alleen als dat past bij de waarde en de aard van de dienst.',
  'Geen merk-, product- of leveranciersnamen.',
  'Verwijs je naar een norm, standaard of certificaat, voeg dan "of gelijkwaardig" toe en accepteer gelijkwaardig bewijs.',
  'Geen eisen aan nationaliteit, herkomst, eigendom of vestigingsplaats van de leverancier die gelijke behandeling doorbreken; formuleer functioneel (toepasselijk recht, locatie van gegevens, sleutelbeheer, exit).',
  'Vraag een toetsbare prestatie, geen "kennis van" of "ervaring met".',
];

/** De WET-grenzen als tekst voor in de prompt. Alleen titel en regel van de wetregel, plus de uitkomst voor de
 *  regels die over waarde en omzet gaan; verder niets uit de casus. */
export function beperkingenTekst(wet) {
  const regels = wet
    .filter((r) => r.groep === 'proportionaliteit' || r.groep === 'specificaties')
    .map((r) => `- ${r.titel}: ${r.regel}${['aw-1.10-1', 'aw-2.90-5'].includes(r.id) ? ` ${r.uitkomst}` : ''}`);
  return [...EIGEN_BEPERKINGEN.map((b) => `- ${b}`), ...regels].join('\n');
}

export function maakProfiel(invoer) {
  const f = func(invoer);
  const p = { ...invoerProfiel(invoer) };
  if (invoer.naam) p.naam = invoer.naam;
  if (typeof f.waarde === 'number') p.waarde = f.waarde;
  if (f.looptijdMaanden != null) p.looptijdMaanden = f.looptijdMaanden;
  if (f.koppelingen != null) p.koppelingen = f.koppelingen;
  return p;
}

function passageBlok(p, bronTitel) {
  return `### PASSAGE ${p.id} | ${bronTitel || p.bronId} | ${p.plaats || ''}\n${kortAf(p.tekst, MAX_PASSAGE_TEKENS)}\n### EINDE PASSAGE`;
}

export function opbouwGebruiker({ regel, invoer, profiel, passages, bronTitel, beperkingen }) {
  const niveau = sealNiveau(invoer);
  const sealBlok = regel.aanleiding === 'SEAL'
    ? `\nSEAL-niveau: SEAL-${niveau} (${SEAL_NAMEN[niveau]}). Doelstelling: ${regel.sov} ${regel.sovNaam}. Het SEAL-niveau is het minimale zekerheidsniveau voor deze doelstelling; stem de eisen daarop af.\n`
    : '';
  return `TAAK: eisen-uit-bronnen

OPDRACHT (gestructureerde invoer)
${JSON.stringify(profiel, null, 2)}

REGEL
id: ${regel.id}
doel: ${regel.doel}
reden: ${regel.reden(invoer)}
${sealBlok}
BEPERKINGEN (WET)
${beperkingen}

BRONPASSAGES
${passages.map((p) => passageBlok(p, bronTitel(p.bronId))).join('\n')}

Geef alleen het JSON-object.`;
}

// ---------------------------------------------------------------------------------------------
// Uitvoeren

async function pool(taken, max, f) {
  const uit = new Array(taken.length);
  let i = 0;
  const lopers = Array.from({ length: Math.min(max, taken.length) }, async () => {
    while (i < taken.length) {
      const j = i++;
      uit[j] = await f(taken[j], j);
    }
  });
  await Promise.all(lopers);
  return uit;
}

const getal = (x) => (typeof x === 'number' && Number.isFinite(x) ? x : 0);
const isTekst = (x) => typeof x === 'string' && x.trim().length > 0;

/**
 * @param {object} invoer casus-invoer ({naam, seal, func:{…}})
 * @param {{corpus, bronnen, provider, nu?:()=>Date}} deps
 */
export async function bouwUitBronnen(invoer, { corpus, bronnen, provider, nu = () => new Date(), spoor = false }) {
  const t0 = nu().getTime();
  controleerRegeltabel(corpus);
  const norm = new Set(normBronnenVan(corpus));
  const bronTitel = (id) => bronnen.bron(corpus, id)?.titel || id;
  const wet = wetRegels(invoer, { corpus, bronnen });
  const beperkingen = beperkingenTekst(wet);
  const profiel = maakProfiel(invoer);

  const regels = [];
  const taken = [];
  for (const r of BRONREGELS) {
    const geldt = Boolean(r.geldt(invoer));
    const basis = { id: r.id, aanleiding: r.aanleiding, label: REGEL_LABEL, geldt, bronIds: bronIdsVan(r, invoer).filter((b) => norm.has(b)), passageIds: [], eisIds: [], geenEisReden: null, fout: null };
    if (!geldt) {
      regels.push({ ...basis, reden: r.nietReden(invoer), status: 'niet-van-toepassing' });
      continue;
    }
    const rij = { ...basis, reden: r.reden(invoer), doel: r.doel, status: 'fout' };
    regels.push(rij);
    taken.push({ r, rij });
  }

  const eisen = [];
  const verworpen = [];
  const aanroepen = [];
  const impact = { aanroepen: 0, invoerTokens: 0, uitvoerTokens: 0, energieWh: 0, co2Gram: 0 };
  let model = provider.chatModel ?? null;
  // Met `spoor` bewaren we per aanroep de prompt, het ruwe antwoord en de passageteksten (voor het Proeflab).
  const sporen = spoor ? [] : null;
  const spoorPassages = spoor ? {} : null;

  await pool(taken, PARALLEL, async ({ r, rij }) => {
    let passageIds;
    try {
      passageIds = zoekPassages(r, invoer, { corpus, bronnen });
    } catch (e) {
      rij.status = 'fout';
      rij.fout = `Zoeken mislukt: ${e.message}`;
      return;
    }
    rij.passageIds = passageIds;
    if (!passageIds.length) {
      rij.status = 'geen-eis';
      rij.geenEisReden = 'Geen passages gevonden in de bronnen van deze regel; er is niets aan het model voorgelegd.';
      return;
    }
    const passages = passageIds.map((id) => bronnen.passage(corpus, id));
    const gebruiker = opbouwGebruiker({ regel: r, invoer, profiel, passages, bronTitel, beperkingen });
    if (spoor) {
      for (const p of passages) {
        spoorPassages[p.id] ??= { id: p.id, bronId: p.bronId, titel: bronTitel(p.bronId), plaats: p.plaats ?? null, tekst: kortAf(p.tekst, MAX_PASSAGE_TEKENS) };
      }
    }
    const start = nu().getTime();
    let antwoord;
    try {
      antwoord = await provider.chat({ systeem: OPBOUW_SYSTEEM, gebruiker, json: true, maxTokens: 5000, temperatuur: 0 });
    } catch (e) {
      aanroepen.push({ regelId: r.id, ms: nu().getTime() - start, tokens: null, fout: e.message });
      if (spoor) sporen.push({ regelId: r.id, gebruiker, antwoord: null, fout: e.message });
      impact.aanroepen++;
      rij.status = 'fout';
      rij.fout = `Modelaanroep mislukt: ${e.message}`;
      return;
    }
    const ms = nu().getTime() - start;
    const imp = antwoord.impact || null;
    aanroepen.push({ regelId: r.id, ms, tokens: { invoer: imp?.invoerTokens ?? null, uitvoer: imp?.uitvoerTokens ?? null }, energieWh: imp?.energieWh ?? null, co2Gram: imp?.co2Gram ?? null });
    if (spoor) sporen.push({ regelId: r.id, gebruiker, antwoord: typeof antwoord.tekst === 'string' ? antwoord.tekst : null, afgekapt: antwoord.afgekapt === true });
    impact.aanroepen++;
    impact.invoerTokens += getal(imp?.invoerTokens);
    impact.uitvoerTokens += getal(imp?.uitvoerTokens);
    impact.energieWh += getal(imp?.energieWh);
    impact.co2Gram += getal(imp?.co2Gram);
    if (antwoord.model) model = antwoord.model;

    let j;
    try {
      if (antwoord.afgekapt === true) throw new Error('het antwoord is afgebroken (max_tokens bereikt)');
      j = haalJson(antwoord.tekst);
      if (!j || typeof j !== 'object' || Array.isArray(j)) throw new Error('het antwoord is geen JSON-object');
      const lijst = j.eisen;
      if (lijst != null && !Array.isArray(lijst)) throw new Error('"eisen" is geen lijst');
      if (!(lijst?.length) && !isTekst(j.geenEis?.reden)) throw new Error('het antwoord bevat geen eisen en geen "geenEis" met reden');
    } catch (e) {
      rij.status = 'fout';
      rij.fout = `Antwoord van het model niet bruikbaar: ${e.message}`;
      return;
    }

    const lijst = Array.isArray(j.eisen) ? j.eisen : [];
    lijst.forEach((e, idx) => {
      const id = `bron:${r.id}:${idx + 1}`;
      const afwijs = (reden) => verworpen.push({ id, regel: r.id, titel: e?.titel ?? null, tekst: e?.tekst ?? null, citaten: Array.isArray(e?.citaten) ? e.citaten : [], reden });
      if (!e || typeof e !== 'object') return afwijs('Geen geldig eis-object.');
      if (!isTekst(e.titel) || !isTekst(e.tekst)) return afwijs('Titel of tekst ontbreekt.');
      if (!SOORTEN.includes(e.soort)) return afwijs(`Ongeldige soort: ${JSON.stringify(e.soort)}.`);
      if (!MOMENTEN.includes(e.moment)) return afwijs(`Ongeldig moment: ${JSON.stringify(e.moment)}.`);
      if (!Array.isArray(e.citaten) || !e.citaten.length) return afwijs('Geen citaten opgegeven.');

      const goed = [];
      const fout = [];
      for (const c of e.citaten) {
        if (!c || !isTekst(c.citaat)) { fout.push('leeg citaat'); continue; }
        const vc = controleerCitaat(c.citaat, passageIds, c.passageId, { corpus, bronnen });
        if (vc.gevonden && norm.has(vc.bronId)) goed.push({ vc, citaat: c.citaat.trim() });
        else fout.push(vc.gevonden ? `bron ${vc.bronId} is geen normbron` : vc.reden || 'niet gevonden');
      }
      if (!goed.length) return afwijs(`Geen enkel citaat letterlijk gevonden in de aangeboden passages (${[...new Set(fout)].join('; ')}).`);

      const eis = {
        id,
        stroom: 'bronnen',
        aanleiding: [r.aanleiding],
        regel: r.id,
        titel: e.titel.trim(),
        tekst: e.tekst.trim(),
        soort: e.soort,
        bewijs: e.bewijs ?? null,
        moment: e.moment,
        reden: rij.reden,
        uitleg: isTekst(e.waarom) ? e.waarom.trim() : null,
        bron: maakBron(goed[0].vc, goed[0].citaat, { corpus, bronnen }),
        citaten: goed.map(({ vc, citaat }) => ({ bronId: vc.bronId, titel: bronTitel(vc.bronId), plaats: vc.plaats ?? null, passageId: vc.passageId, citaat })),
        verworpenCitaten: fout.length,
      };
      eis.controles = controleer(eis, invoer);
      eisen.push(eis);
      rij.eisIds.push(id);
    });

    if (rij.eisIds.length) rij.status = 'eisen';
    else {
      rij.status = 'geen-eis';
      rij.geenEisReden = isTekst(j.geenEis?.reden)
        ? j.geenEis.reden.trim()
        : `Alle ${lijst.length} voorgestelde eisen zijn verworpen bij de controle (zie verworpen).`;
    }
  });

  // volgorde van de regeltabel in de uitvoer, niet van binnenkomst
  const volgorde = new Map(BRONREGELS.map((r, i) => [r.id, i]));
  const num = (id) => Number(id.split(':')[2]);
  const sorteer = (a, b) => volgorde.get(a.regel) - volgorde.get(b.regel) || num(a.id) - num(b.id);
  eisen.sort(sorteer);
  verworpen.sort(sorteer);
  aanroepen.sort((a, b) => volgorde.get(a.regelId) - volgorde.get(b.regelId));
  if (spoor) sporen.sort((a, b) => volgorde.get(a.regelId) - volgorde.get(b.regelId));

  return {
    versie,
    model,
    profiel,
    regels,
    eisen,
    suggesties: eisen,
    weggelaten: [],
    verworpen,
    wet,
    impact,
    aanroepen,
    duurMs: nu().getTime() - t0,
    ...(spoor ? { spoor: { systeem: OPBOUW_SYSTEEM, aanroepen: sporen, passages: spoorPassages } } : {}),
  };
}
