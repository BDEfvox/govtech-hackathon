// Matrix kritikaliteit K1-K4 × gegevens D1-D4 → SEAL 2-4, versie 2: een JS-port van Octavians matrix.py.
//
// Bron: seal-formule/matrix-k-d.yaml (versie 2) en seal-formule/matrix.py @ b097ad5; uitleg in
// seal-formule/MATRIX-K-D.md. VOORLOPIG, niet juridisch getoetst. Team-eigen matrix (opgesteld met hulp van AI);
// niets overgenomen uit de niet-openbare DACC-matrix. Licentie van de regels: CC BY 4.0.
//
// matrix.py is leidend: zelfde regels, zelfde volgorde, zelfde teksten en meldingen. Wijzig de regels niet hier,
// maar neem ze over uit de bron en draai scripts/matrix-kd-pariteit.py; test/matrix-kd.test.js vergelijkt deze port
// met de uitkomsten van matrix.py. Wat wij toevoegen: de vorm van de invoer (casus.kd) en de id's S-… van de stappen
// na K en D, die in matrix.py alleen een zin zijn. Geen taalmodel.
// Portable core: geen imports.

/** De inhoud van matrix-k-d.yaml, met dezelfde sleutels, plus `bron`. */
export const MATRIX_KD = {
  versie: 2,
  licentie: 'CC BY 4.0',
  // SEAL 0 en 1 vervallen.
  vloer: 2,
  K_regels: {
    b_vragen: {
      id: 'K-B',
      waarom: 'Alleen B3 (dienstverlening), B4 (wettelijke plicht) en B7 (herstel) tellen; B2 imago, B5 kosten en B6 moraal niet, anders komt de kantinekassa op K4. De hoogste telt, nooit optellen.',
      tellen_mee: ['B3', 'B4', 'B7'],
    },
    // Hoogste B-score → K.
    b_naar_k: {
      5: { k: 4, waarom: 'B5: geen minuut tot hooguit 4 uur zonder (herstel < 4 uur) is K4.' },
      4: { k: 3, waarom: 'B4: hooguit een dag zonder (dagdeel, 8 werkuren) is K3.' },
      3: { k: 2, waarom: 'B3: hooguit een week zonder (16 werkuren, herstel 8-24 uur) is K2.' },
      2: { k: 1, waarom: 'B2: een week tot een maand zonder is K1.' },
      1: { k: 1, waarom: 'B1: een maand of langer zonder is K1.' },
    },
    stap0: {
      kritiek: { id: 'K-S0-kritiek', max: 4, min: 1, waarom: 'Kritiek: K4 is mogelijk.' },
      kritiek_formeel: { id: 'K-S0-formeel', max: 4, min: 3, waarom: 'Formeel aangewezen als kritiek (vitaal, essentieel onder de Cyberbeveiligingswet): minstens K3.' },
      kern: { id: 'K-S0-kern', max: 3, min: 1, waarom: 'Kern: hooguit K3; tijd alleen is niet genoeg (stap 0 begrenst).' },
      ondersteunend: { id: 'K-S0-ondersteunend', max: 2, min: 1, waarom: 'Ondersteunend: hooguit K2; de kantinekassa is geen DigiD.' },
      onbekend: { id: 'K-S0-onbekend', k: 4, waarom: "Onbekend: voorlopig de hoogste waarde (K4) en melding 'twijfel'; de proceseigenaar zoekt het binnen 10 werkdagen uit, het sjabloon is niet printbaar." },
    },
    // Band 0-4: 0 tot 3 dagen, 1 tot 2 weken, 2 tot 3 maanden, 3 tot een jaar, 4 langer dan een jaar of onbekend.
    vervangtijd: {
      0: { id: 'K-V-0', max: 1, waarom: 'Binnen 3 dagen te vervangen of te herbouwen: hooguit K1.' },
      1: { id: 'K-V-1', max: 2, waarom: 'Binnen 2 weken te vervangen: hooguit K2.' },
      2: { id: 'K-V-2', max: 3, waarom: 'Binnen 3 maanden te vervangen: hooguit K3.' },
      3: { id: 'K-V-3', max: 4, waarom: 'Tot een jaar om te vervangen: geen begrenzing; K4 kan alleen via de tijd.' },
      4: { id: 'K-V-4', plus: 1, max_na_plus: 3, waarom: 'Langer dan een jaar of niet te vervangen: een klasse hoger, hooguit K3 (K4 alleen via de tijd).' },
    },
  },
  D_regels: [
    { id: 'D-V3', d: 4, waarom: 'V3 (levensgevaar) = ja: D4. Geheim is niet altijd D4; pas levensgevaar of staatsgeheim is D4.' },
    { id: 'D-STAATSGEHEIM', d: 4, waarom: 'Staatsgeheim: D4 (gevaar voor de staat).' },
    { id: 'D-V1', d: 3, waarom: 'V1 = ja (bestuurlijk geheim, bijv. grondaankoop): zware schade, D3 en niet D4.' },
    { id: 'D-V2', d: 3, waarom: 'V2 = ja (voorlopig Geheim): D3.' },
    { id: 'D-V7', d: 3, waarom: 'V7 = ja: Geheim, D3.' },
    { id: 'D-V4', d: 3, waarom: 'V4 = ja (zware schade bij Vertrouwelijk): D3.' },
    { id: 'D-BIJZONDER', d: 3, waarom: 'Bijzondere of strafrechtelijke persoonsgegevens (AVG art. 9 en 10): D3.' },
    { id: 'D-BSN', d: 3, waarom: 'BSN van meer dan 1.000 personen: D3. De grens van 1.000 is een eigen keuze.' },
    { id: 'D-FIN', d: 3, waarom: 'Financiele of inloggegevens: identiteitsfraude of afpersing mogelijk, D3.' },
    { id: 'D-V5', d: 2, waarom: 'V5 = ja (herkenbaar maken, ook door combinatie van velden): D2.' },
    { id: 'D-V6', d: 2, waarom: 'V6 = ja (bedrijfsvertrouwelijk): D2.' },
    { id: 'D-OPENBAAR', d: 1, waarom: 'V8 ja en V1-V7 nee: openbaar, D1.' },
    { id: 'D-REST', d: 2, waarom: 'Niet openbaar bevestigd maar ook geen V-vraag ja: Vertrouwelijk, D2.' },
    { id: 'D-TWIJFEL', d: 4, waarom: "Weet-ik-niet of antwoord ontbreekt: voorlopig D4 en melding 'twijfel'; het uitzoeken is aan de proceseigenaar." },
  ],
  bsn_grens: 1000,
  // Cel = minimumeis (SEAL). Rij = K, kolom = D.
  matrix: {
    1: { 1: 2, 2: 2, 3: 3, 4: 4 },
    2: { 1: 2, 2: 2, 3: 3, 4: 4 },
    3: { 1: 3, 2: 3, 3: 3, 4: 4 },
    4: { 1: 3, 2: 3, 3: 3, 4: 4 },
  },
  k4_streefniveau: 4,
  atlas_vloer: {
    A: { eis: 2, streef: 2, waarom: 'ATLAS-profiel A: ondergrens SEAL 2.' },
    B: { eis: 3, streef: 3, waarom: 'ATLAS-profiel B: ondergrens SEAL 3.' },
    C: { eis: 3, streef: 4, waarom: 'ATLAS-profiel C: eis 3, streef 4 (C alleen selectief, zoals K4).' },
  },
  integriteit5_min: 3,
  verzwaring: { plus: 1, max: 3, waarom: 'Openbare orde, veiligheid, justitie, opsporing, defensie of brongegevens basisregistratie: een niveau hoger, hooguit 3.' },
  zeer_gevoelig: { waarom: 'D3, vervangtijd langer dan 3 maanden en minstens K2: streef 4, eis blijft 3.' },
  bron: { pad: 'seal-formule/matrix-k-d.yaml', code: 'seal-formule/matrix.py', commit: 'b097ad5', status: 'voorlopig, niet juridisch getoetst' },
};

export const MATRIX_HERKOMST = `matrix K×D (versie ${MATRIX_KD.versie} @ ${MATRIX_KD.bron.commit}, ${MATRIX_KD.bron.status})`;
export const TWIJFEL = 'twijfel';

export const STAP0 = ['kritiek', 'kern', 'ondersteunend', 'onbekend'];
export const ANTWOORDEN = ['ja', 'nee', 'weet-ik-niet'];
export const V_VRAGEN = ['V1', 'V2', 'V3', 'V4', 'V5', 'V6', 'V7', 'V8'];

const heeft = (o, k) => Object.hasOwn(o, k);
const regel = ({ id, waarom }) => ({ id, waarom });

/** De regel als zin, precies zoals matrix.py haar schrijft: "id: waarom", of alleen de zin bij onze S-id's. */
export const regelTekst = (r) => (r.id.startsWith('S-') ? r.waarom : `${r.id}: ${r.waarom}`);

/**
 * K1-K4 uit de toets (matrix.py: k_uit_toets_uitleg). `b`: scores 1-5 per B-vraag; alleen B3, B4 en B7 tellen.
 * `vervangtijd`: band 0-4. Ongeldige invoer: RangeError.
 * @returns {{ klasse: 1|2|3|4, regels: {id:string,waarom:string}[], meldingen: string[] }}
 */
export function kKlasse(stap0, b = {}, vervangtijd, formeelKritiek = false) {
  const kr = MATRIX_KD.K_regels;
  const s = String(stap0).trim().toLowerCase();
  if (!STAP0.includes(s)) throw new RangeError(`Onbekende waarde stap 0: ${JSON.stringify(s)}; kies uit ${STAP0.join(', ')}.`);
  if (![0, 1, 2, 3, 4].includes(vervangtijd)) throw new RangeError('De vervangtijdband moet 0-4 zijn.');
  if (s === 'onbekend') {
    const r = kr.stap0.onbekend;
    return { klasse: r.k, regels: [regel(r)], meldingen: [TWIJFEL] };
  }
  const tellen = kr.b_vragen.tellen_mee.filter((vraag) => heeft(b ?? {}, vraag));
  if (!tellen.length) throw new RangeError('Geen van B3, B4, B7 ingevuld.');
  for (const vraag of tellen) if (![1, 2, 3, 4, 5].includes(b[vraag])) throw new RangeError(`${vraag} moet 1-5 zijn.`);
  const hoogste = Math.max(...tellen.map((vraag) => b[vraag]));
  const regels = [regel(kr.b_vragen), { id: `K-B${hoogste}`, waarom: kr.b_naar_k[hoogste].waarom }];
  let k = kr.b_naar_k[hoogste].k;
  // Vervangtijd: band 4 eerst een klasse omhoog (hooguit K3, K4 blijft K4), band 0-3 begrenzen na stap 0.
  const vt = kr.vervangtijd[vervangtijd];
  if (heeft(vt, 'plus')) {
    if (k < 4) k = Math.min(vt.max_na_plus, k + vt.plus);
    regels.push(regel(vt));
  }
  const s0 = kr.stap0[s === 'kritiek' && formeelKritiek ? 'kritiek_formeel' : s];
  k = Math.max(s0.min, Math.min(s0.max, k));
  regels.push(regel(s0));
  if (heeft(vt, 'max') && !heeft(vt, 'plus')) {
    k = Math.min(vt.max, k);
    regels.push(regel(vt));
  }
  return { klasse: k, regels, meldingen: [] };
}

/**
 * D1-D4 uit de toets (matrix.py: d_uit_toets_uitleg). `v`: antwoord per V-vraag; een ontbrekende vraag telt als
 * "weet-ik-niet" en geeft D4 met melding "twijfel".
 * @returns {{ klasse: 1|2|3|4, regels: {id:string,waarom:string}[], meldingen: string[] }}
 */
export function dKlasse(v = {}, { bijzonder = false, bsnAantal = 0, financieelOfInlog = false, staatsgeheim = false } = {}) {
  for (const [vraag, a] of Object.entries(v)) {
    if (!ANTWOORDEN.includes(a)) throw new RangeError(`${vraag}: het antwoord moet ja, nee of weet-ik-niet zijn.`);
  }
  if (typeof bsnAantal !== 'number' || !(bsnAantal >= 0)) throw new RangeError('Het aantal BSN moet 0 of hoger zijn.');
  const opId = Object.fromEntries(MATRIX_KD.D_regels.map((r) => [r.id, r]));
  const ja = (vraag) => v[vraag] === 'ja';
  // Treffers van hoog naar laag: de hoogste D bepaalt, met alle regels die die D geven.
  const treffers = [
    ja('V3') && 'D-V3',
    staatsgeheim && 'D-STAATSGEHEIM',
    ...['V1', 'V2', 'V7', 'V4'].map((vraag) => ja(vraag) && `D-${vraag}`),
    bijzonder && 'D-BIJZONDER',
    bsnAantal > MATRIX_KD.bsn_grens && 'D-BSN',
    financieelOfInlog && 'D-FIN',
    ...['V5', 'V6'].map((vraag) => ja(vraag) && `D-${vraag}`),
  ].filter(Boolean);
  let d;
  let regels;
  if (treffers.length) {
    d = Math.max(...treffers.map((id) => opId[id].d));
    regels = treffers.filter((id) => opId[id].d === d).map((id) => regel(opId[id]));
  } else if (V_VRAGEN.slice(0, 7).every((vraag) => v[vraag] === 'nee') && v.V8 === 'ja') {
    d = 1;
    regels = [regel(opId['D-OPENBAAR'])];
  } else {
    d = 2;
    regels = [regel(opId['D-REST'])];
  }
  let meldingen = [];
  // Weet-ik-niet of ontbrekend telt als twijfel: hoogste waarde, tenzij D4 al vaststaat.
  const onzeker = V_VRAGEN.filter((vraag) => (heeft(v, vraag) ? v[vraag] : 'weet-ik-niet') === 'weet-ik-niet');
  if (onzeker.length && d < 4) {
    d = 4;
    const t = opId['D-TWIJFEL'];
    regels = [{ id: t.id, waarom: `${t.waarom} (${onzeker.join(', ')})` }];
    meldingen = [TWIJFEL];
  }
  return { klasse: d, regels, meldingen };
}

/**
 * SEAL-eis en streefniveau uit K, D en de verhogingen (matrix.py: seal). Elke stap die iets verandert staat in
 * `regels`. De eis is nooit lager dan de vloer (2); D4 geeft altijd eis 4.
 */
export function sealVanKD(K, D, { atlas = null, integriteit = 1, wettelijkMinimum = null, verzwaring = false, vervangtijd = null } = {}) {
  if (![1, 2, 3, 4].includes(K) || ![1, 2, 3, 4].includes(D)) throw new RangeError('K en D moeten 1-4 zijn.');
  if (![null, 'A', 'B', 'C'].includes(atlas)) throw new RangeError('Het ATLAS-profiel moet null, A, B of C zijn.');
  if (![1, 2, 3, 4, 5].includes(integriteit)) throw new RangeError('De integriteit moet 1-5 zijn.');
  if (![null, 0, 1, 2, 3, 4].includes(wettelijkMinimum)) throw new RangeError('Het wettelijk minimum moet null of 0-4 zijn.');
  let eis = MATRIX_KD.matrix[K][D];
  let streef = eis;
  const regels = [{ id: 'S-CEL', waarom: `Matrix K${K} x D${D}: eis ${eis}.` }];
  if (K === 4 && D < 4) {
    streef = MATRIX_KD.k4_streefniveau;
    regels.push({ id: 'S-K4', waarom: `K4: eis ${eis}, streef ${streef} als gunningscriterium.` });
  }
  if (eis < MATRIX_KD.vloer) {
    eis = Math.max(eis, MATRIX_KD.vloer);
    regels.push({ id: 'S-VLOER', waarom: `Vloer: nooit lager dan SEAL ${MATRIX_KD.vloer}.` });
  }
  const verhoog = (nieuweEis, nieuwStreef, id, waarom) => {
    if (nieuweEis > eis || nieuwStreef > streef) {
      eis = Math.max(eis, nieuweEis);
      streef = Math.max(streef, nieuwStreef);
      regels.push({ id, waarom });
    }
  };
  if (atlas) {
    const a = MATRIX_KD.atlas_vloer[atlas];
    verhoog(a.eis, a.streef, 'S-ATLAS', `ATLAS ${atlas}: eis minstens ${a.eis}, streef ${a.streef}. ${a.waarom}`);
  }
  if (integriteit === 5) {
    const m = MATRIX_KD.integriteit5_min;
    verhoog(m, m, 'S-INTEGRITEIT', `Integriteit 5 (fraude of verkeerde besluiten met grote gevolgen): eis minstens ${m}.`);
  }
  if (verzwaring) {
    const z = MATRIX_KD.verzwaring;
    verhoog(Math.min(z.max, eis + z.plus), 0, 'S-VERZWARING', `Verzwaring: ${z.waarom}`);
  }
  if (D === 3 && K >= 2 && vervangtijd !== null && vervangtijd >= 3) {
    verhoog(0, 4, 'S-ZEERGEVOELIG', `Zeer gevoelig en moeilijk vervangbaar: ${MATRIX_KD.zeer_gevoelig.waarom}`);
  }
  if (wettelijkMinimum) {
    verhoog(wettelijkMinimum, wettelijkMinimum, 'S-WET', `Wettelijk minimum ${wettelijkMinimum} (vindplaats verplicht).`);
  }
  return { eis, streef: Math.max(streef, eis), regels };
}

/**
 * De hele keten voor een blok kd: K uit de toets, D uit de toets, dan het niveau. Dezelfde volgorde als familie() in
 * matrix.py. Er is altijd een niveau: onbekend of ontbrekend rekent met de hoogste waarde en meldt "twijfel".
 * @returns {{ K: string, D: string, eis: number, streef: number, meldingen: string[], regels: object[], herkomst: string }}
 */
export function sealUitMatrix(kd = {}) {
  const k = kKlasse(kd.stap0, kd.b ?? {}, kd.vervangtijd, kd.formeelKritiek ?? false);
  const d = dKlasse(kd.v ?? {}, kd);
  const s = sealVanKD(k.klasse, d.klasse, kd);
  return {
    K: `K${k.klasse}`,
    D: `D${d.klasse}`,
    eis: s.eis,
    streef: s.streef,
    meldingen: [...k.meldingen, ...d.meldingen],
    regels: [...k.regels, ...d.regels, ...s.regels],
    herkomst: MATRIX_HERKOMST,
  };
}

export const KD_LIMIETEN = { herkomst: 300, toelichting: 1000, bsnAantal: 1_000_000_000 };

const KD_VLAGGEN = ['formeelKritiek', 'bijzonder', 'financieelOfInlog', 'staatsgeheim', 'verzwaring'];
const KD_VELDEN = ['stap0', 'formeelKritiek', 'b', 'vervangtijd', 'v', 'bijzonder', 'bsnAantal', 'financieelOfInlog', 'staatsgeheim', 'atlas', 'integriteit', 'wettelijkMinimum', 'verzwaring', 'herkomst', 'toelichting'];
const isObject = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);

/**
 * Controleer het blok `casus.kd` (dezelfde vorm van antwoord als leesToets in toets-b.js):
 * { stap0, formeelKritiek?, b: { B3?, B4?, B7? }, vervangtijd, v: { V1…V8 }, bijzonder?, bsnAantal?, financieelOfInlog?,
 *   staatsgeheim?, atlas?, integriteit?, wettelijkMinimum?, verzwaring?, herkomst, toelichting? }
 * → { kd: null | {…} } of { fout: { code, bericht } }. Weggelaten velden blijven weg: matrix.py kiest de standaard.
 */
export function leesKd(x) {
  const fout = (bericht, code = 'ongeldige_invoer') => ({ fout: { code, bericht } });
  const onbekendVeld = (o, naam, velden) => {
    const weg = Object.keys(o).filter((k) => !velden.includes(k));
    return weg.length ? fout(`Onbekend veld in "${naam}": ${weg.slice(0, 5).join(', ').slice(0, 200)}. Toegestaan: ${velden.join(', ')}.`, 'onbekend_veld') : null;
  };
  const ontbreekt = (veld, uitleg) => fout(`Veld "casus.kd.${veld}" ontbreekt (${uitleg}).`, 'ontbrekend_veld');
  if (x === undefined || x === null) return { kd: null };
  if (!isObject(x)) return fout('"casus.kd" moet een object zijn.');
  const vreemd = onbekendVeld(x, 'casus.kd', KD_VELDEN);
  if (vreemd) return vreemd;
  if (!STAP0.includes(x.stap0)) return fout(`"casus.kd.stap0" moet een van ${STAP0.join(', ')} zijn.`);
  const kd = { stap0: x.stap0 };

  if (x.vervangtijd === undefined) return ontbreekt('vervangtijd', 'de band 0-4; 4 als het onbekend is');
  if (![0, 1, 2, 3, 4].includes(x.vervangtijd)) return fout('"casus.kd.vervangtijd" moet 0, 1, 2, 3 of 4 zijn.');
  kd.vervangtijd = x.vervangtijd;

  const bVragen = MATRIX_KD.K_regels.b_vragen.tellen_mee;
  if (x.b !== undefined) {
    if (!isObject(x.b)) return fout('"casus.kd.b" moet een object zijn.');
    const w = onbekendVeld(x.b, 'casus.kd.b', bVragen);
    if (w) return w;
    for (const [vraag, score] of Object.entries(x.b)) if (![1, 2, 3, 4, 5].includes(score)) return fout(`"casus.kd.b.${vraag}" moet 1 tot en met 5 zijn.`);
    kd.b = { ...x.b };
  }
  if (x.stap0 !== 'onbekend' && !Object.keys(x.b ?? {}).length) return ontbreekt('b', `een score op ${bVragen.join(', ')}`);

  if (x.v === undefined) return ontbreekt('v', 'de antwoorden op V1 tot en met V8');
  if (!isObject(x.v)) return fout('"casus.kd.v" moet een object zijn.');
  const w = onbekendVeld(x.v, 'casus.kd.v', V_VRAGEN);
  if (w) return w;
  for (const [vraag, a] of Object.entries(x.v)) if (!ANTWOORDEN.includes(a)) return fout(`"casus.kd.v.${vraag}" moet een van ${ANTWOORDEN.join(', ')} zijn.`);
  kd.v = { ...x.v };

  for (const veld of KD_VLAGGEN) {
    if (x[veld] === undefined) continue;
    if (typeof x[veld] !== 'boolean') return fout(`"casus.kd.${veld}" moet true of false zijn.`);
    kd[veld] = x[veld];
  }
  if (x.bsnAantal !== undefined) {
    if (!(Number.isInteger(x.bsnAantal) && x.bsnAantal >= 0 && x.bsnAantal <= KD_LIMIETEN.bsnAantal)) return fout('"casus.kd.bsnAantal" moet een geheel aantal van 0 of hoger zijn.');
    kd.bsnAantal = x.bsnAantal;
  }
  for (const [veld, keuzes, tekst] of [
    ['atlas', [null, 'A', 'B', 'C'], 'null, A, B of C'],
    ['integriteit', [1, 2, 3, 4, 5], '1 tot en met 5'],
    ['wettelijkMinimum', [null, 0, 1, 2, 3, 4], 'null of 0 tot en met 4'],
  ]) {
    if (x[veld] === undefined) continue;
    if (!keuzes.includes(x[veld])) return fout(`"casus.kd.${veld}" moet ${tekst} zijn.`);
    kd[veld] = x[veld];
  }

  for (const veld of ['herkomst', 'toelichting']) {
    if (x[veld] !== undefined && x[veld] !== null && typeof x[veld] !== 'string') return fout(`"casus.kd.${veld}" moet tekst zijn.`);
    const tekst = (x[veld] ?? '').trim();
    if (tekst.length > KD_LIMIETEN[veld]) return fout(`"casus.kd.${veld}" is te lang: hoogstens ${KD_LIMIETEN[veld]} tekens.`);
    if (tekst) kd[veld] = tekst;
  }
  if (!kd.herkomst) return ontbreekt('herkomst', 'wie de antwoorden invulde');
  return { kd };
}
