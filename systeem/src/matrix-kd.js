// Matrix kritikaliteit K1-K4 × gegevens D1-D4 → SEAL 0-4: een JS-versie van Octavians matrix.py, met de regels als data.
//
// Bron: seal-formule/matrix-k-d.yaml en seal-formule/matrix.py @ d02ab44 (PR 20). VOORLOPIG: K en D zijn nog niet af.
// Team-eigen matrix (opgesteld met hulp van AI); niets overgenomen uit de niet-openbare DACC-matrix.
// Stap 0 komt uit docs/classification-model.md van govtechnl/onegov3-inkooptafel (CC BY 4.0).
// Niet getoetst door een jurist of inkoopdeskundige.
//
// Dit bestand is een spiegel van versie 1: wijzig de regels niet hier, maar neem ze over uit de bron
// (test/matrix-kd.test.js vergelijkt ze met test/fixtures/matrix-k-d-v1.yaml). Op main staat intussen versie 2
// van seal-formule/matrix-k-d.yaml; die is hier nog niet overgenomen. Geen taalmodel.
// Portable core: geen imports.

export const MATRIX_KD = {
  versie: 1,
  licentie: 'CC BY 4.0',
  K: {
    vraag: 'Hoe lang kunnen we zonder deze functie?',
    // Eerst kiest de tijd de klasse, daarna begrenst stap 0 die klasse (min, max). Bovengrens in uren, inclusief.
    tijdklassen: [
      { klasse: 4, tot_uren: 4, tekst: 'geen minuut tot hooguit 4 uur', voorbeelden: ['DigiD', 'meldkamer 112', 'waterkeringen (SCADA)'] },
      { klasse: 3, tot_uren: 72, tekst: 'hooguit 72 uur, zonder betrouwbare terugval', voorbeelden: ['uitkeringen betalen', 'burgerzaken aan de balie'] },
      { klasse: 2, tot_uren: 336, tekst: '3 dagen tot 2 weken, tijdelijk op te vangen', voorbeelden: ['zaaksysteem', 'vergunningen'] },
      { klasse: 1, tot_uren: null, tekst: 'langer dan 2 weken, tot een maand of meer', voorbeelden: ['intranet', 'rapportage', 'planning'] },
    ],
    stap0: {
      kritiek: { min: 3, max: 4, tekst: 'formeel aangewezen als kritiek, of ernstige gevolgen na 72 uur uitval zonder betrouwbare terugval' },
      kern: { min: 1, max: 2, tekst: 'belangrijke taak; gevolgen van uitval tijdelijk op te vangen' },
      ondersteunend: { min: 1, max: 1, tekst: 'vooral sturing, planning of beheer; de hoofdtaak kan voorlopig door' },
      onbekend: { min: null, max: null, tekst: 'gevolgen nog onduidelijk; de proceseigenaar laat het uitzoeken. Geen niveau.' },
    },
  },
  D: {
    vraag: 'Wat kan iemand met deze gegevens als ze allemaal op straat liggen?',
    klassen: {
      1: { tekst: 'niets', voorbeelden: ['open data', 'al openbare stukken', 'geanonimiseerde statistiek'] },
      2: { tekst: 'hinder: spam, phishing, gezichtsverlies', voorbeelden: ['naam, adres, e-mail', 'interne notities'] },
      3: { tekst: 'zware schade voor mensen: fraude, afpersing, discriminatie', voorbeelden: ['BSN in bulk', 'gezondheid', 'strafrecht', 'schulden', 'inloggegevens'] },
      4: { tekst: 'gevaar voor levens of voor de staat', voorbeelden: ['afgeschermde adressen', 'getuigen', 'defensie', 'staatsgeheim', 'sleutels van vitale systemen'] },
    },
  },
  // Cel = minimumeis (SEAL). Rij = K, kolom = D.
  matrix: {
    1: { 1: 0, 2: 2, 3: 3, 4: 4 },
    2: { 1: 2, 2: 2, 3: 3, 4: 4 },
    3: { 1: 3, 2: 3, 3: 3, 4: 4 },
    4: { 1: 3, 2: 3, 3: 3, 4: 4 },
  },
  // K4 geeft streefniveau 4; een harde eis op 4 is nog een open beslissing.
  k4_streefniveau: 4,
  k4_harde_eis_4: false,
  bron: { pad: 'seal-formule/matrix-k-d.yaml', commit: 'd02ab44', pr: 20, status: 'voorlopig' },
};

export const MATRIX_HERKOMST = 'matrix K×D (voorlopig, PR 20 @ d02ab44)';
const MELDING_ONBEKEND = 'Proceskritikaliteit of uitvalduur onbekend: de proceseigenaar laat het uitzoeken. Geen niveau.';

/**
 * K1-K4 uit proceskritikaliteit (stap 0) en hoe lang we zonder kunnen (uren).
 * `klasse: null` betekent: eerst uitzoeken, geen niveau. Ongeldige invoer: RangeError.
 * @returns {{ klasse: 1|2|3|4|null, meldingen: string[] }}
 */
export function kKlasse(stap0, urenZonder, regels = MATRIX_KD) {
  const s = typeof stap0 === 'string' ? stap0.trim().toLowerCase() : stap0;
  const grenzen = regels.K.stap0;
  if (typeof s !== 'string' || !Object.hasOwn(grenzen, s)) {
    throw new RangeError(`Onbekende waarde stap 0: ${JSON.stringify(s)}; kies uit ${Object.keys(grenzen).sort().join(', ')}.`);
  }
  if (s === 'onbekend' || urenZonder === null || urenZonder === undefined) return { klasse: null, meldingen: [MELDING_ONBEKEND] };
  // Strenger dan matrix.py: NaN of tekst zou daar stil K1 kunnen geven of pas later fout gaan.
  if (typeof urenZonder !== 'number' || Number.isNaN(urenZonder)) throw new RangeError('urenZonder moet een getal in uren zijn, of null (onbekend).');
  if (urenZonder < 0) throw new RangeError('urenZonder kan niet negatief zijn.');
  const tijd = regels.K.tijdklassen.find((t) => t.tot_uren === null || urenZonder <= t.tot_uren).klasse;
  const { min, max } = grenzen[s];
  const klasse = Math.min(max, Math.max(min, tijd));
  const meldingen = [];
  if (klasse !== tijd) {
    meldingen.push(`Uitvalduur wijst op K${tijd}, stap 0 '${s}' geeft K${klasse}. De proceseigenaar kijkt stap 0 of de uitvalduur opnieuw na.`);
  }
  return { klasse, meldingen };
}

/** SEAL-eis en streefniveau uit stap 0, uitvalduur en D1-D4. Zonder K: eis en streef null, nooit een stil getal. */
export function sealUitMatrix({ stap0, urenZonder, d } = {}, regels = MATRIX_KD) {
  if (![1, 2, 3, 4].includes(d)) throw new RangeError('D moet 1, 2, 3 of 4 zijn.');
  const { klasse, meldingen } = kKlasse(stap0, urenZonder, regels);
  if (klasse === null) return { K: null, D: `D${d}`, eis: null, streef: null, meldingen, herkomst: MATRIX_HERKOMST };
  let eis = regels.matrix[klasse][d];
  let streef = eis;
  if (klasse === 4) {
    streef = Math.max(eis, regels.k4_streefniveau);
    if (regels.k4_harde_eis_4) eis = 4;
  }
  return { K: `K${klasse}`, D: `D${d}`, eis, streef, meldingen, herkomst: MATRIX_HERKOMST };
}

export const KD_LIMIETEN = { herkomst: 300, toelichting: 1000 };

/**
 * Controleer het blok `casus.kd`: { stap0, urenZonder, d, herkomst, toelichting? } (dezelfde vorm van antwoord als
 * leesToets in toets-b.js). → { kd: null | {...} } of { fout: { code, bericht } }.
 */
export function leesKd(x) {
  const fout = (bericht, code = 'ongeldige_invoer') => ({ fout: { code, bericht } });
  if (x === undefined || x === null) return { kd: null };
  if (typeof x !== 'object' || Array.isArray(x)) return fout('"casus.kd" moet een object zijn.');
  const velden = ['stap0', 'urenZonder', 'd', 'herkomst', 'toelichting'];
  const onbekend = Object.keys(x).filter((k) => !velden.includes(k));
  if (onbekend.length) return fout(`Onbekend veld in "casus.kd": ${onbekend.slice(0, 5).join(', ').slice(0, 200)}. Toegestaan: ${velden.join(', ')}.`, 'onbekend_veld');
  const keuzes = Object.keys(MATRIX_KD.K.stap0);
  if (!keuzes.includes(x.stap0)) return fout(`"casus.kd.stap0" moet een van ${keuzes.join(', ')} zijn.`);
  if (x.urenZonder === undefined) return fout('Veld "casus.kd.urenZonder" ontbreekt (een aantal uren, of null als het onbekend is).', 'ontbrekend_veld');
  if (x.urenZonder !== null && !(Number.isFinite(x.urenZonder) && x.urenZonder >= 0)) return fout('"casus.kd.urenZonder" moet een getal van 0 of hoger zijn, of null (onbekend).');
  if (![1, 2, 3, 4].includes(x.d)) return fout('"casus.kd.d" moet 1, 2, 3 of 4 zijn.');
  const tekst = {};
  for (const [veld, max] of Object.entries(KD_LIMIETEN)) {
    if (x[veld] !== undefined && x[veld] !== null && typeof x[veld] !== 'string') return fout(`"casus.kd.${veld}" moet tekst zijn.`);
    tekst[veld] = (x[veld] ?? '').trim();
    if (tekst[veld].length > max) return fout(`"casus.kd.${veld}" is te lang: hoogstens ${max} tekens.`);
  }
  if (!tekst.herkomst) return fout('Veld "casus.kd.herkomst" ontbreekt (wie stap 0, uitvalduur en D invulde).', 'ontbrekend_veld');
  return {
    kd: { stap0: x.stap0, urenZonder: x.urenZonder, d: x.d, herkomst: tekst.herkomst, ...(tekst.toelichting ? { toelichting: tekst.toelichting } : {}) },
  };
}
