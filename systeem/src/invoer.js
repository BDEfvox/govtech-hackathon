// Validatie van de invoer van de inkoper (SEAL + FUNC), zie CONTRACT.md, tabel "Invoer".
// Geeft alleen de bekende velden terug (witte lijst): onbekende of ongewenste velden worden niet doorgegeven.

export const SEAL_NIVEAUS = ['seal0', 'seal1', 'seal2', 'seal3', 'seal4'];
export const LEVERINGSMODELLEN = ['saas', 'paas', 'iaas', 'on-premise', 'hosting', 'maatwerk'];
export const ONDERDELEN = ['kernsysteem', 'module'];
export const BESTUURSLAGEN = ['gemeente', 'provincie', 'waterschap', 'rijk'];
export const KRITIKALITEIT = ['kritiek', 'kern', 'ondersteunend'];
export const BBN_NIVEAUS = ['BBN1', 'BBN2', 'BBN3'];
export const GEGEVENSSOORTEN = ['openbaar', 'wettelijk', 'persoonsgegevens', 'bijzonder', 'staatsgeheim'];

const lijst = (a) => a.join(', ');

function tekst(v) {
  return typeof v === 'string' ? v.trim() : '';
}

function getal(v) {
  if (typeof v === 'number') return v;
  if (typeof v !== 'string') return NaN;
  const s = v.trim();
  if (/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(s)) return Number(s.replaceAll('.', '').replace(',', '.'));
  if (/^-?\d+(,\d+)?$/.test(s)) return Number(s.replace(',', '.'));
  return NaN;
}

/**
 * @param {object} invoer
 * @param {{ tendersoorten?: string[], gegevenssoorten?: string[] }} [bekend] optioneel: ids uit de site-data
 * @returns {{ ok: true, invoer: object } | { ok: false, fouten: { veld: string, bericht: string }[] }}
 */
export function valideer(invoer, bekend = {}) {
  const fouten = [];
  const fout = (veld, bericht) => fouten.push({ veld, bericht });

  if (!invoer || typeof invoer !== 'object' || Array.isArray(invoer)) {
    return { ok: false, fouten: [{ veld: '', bericht: 'De invoer moet een object zijn.' }] };
  }
  const func = invoer.func;
  if (!func || typeof func !== 'object' || Array.isArray(func)) {
    fout('func', 'Het veld "func" ontbreekt of is geen object.');
  }
  const f = func && typeof func === 'object' && !Array.isArray(func) ? func : {};

  const naam = tekst(invoer.naam);
  if (!naam) fout('naam', 'De naam van de aankoop is verplicht.');

  const seal = invoer.seal;
  if (seal == null || seal === '') fout('seal', `Het SEAL-niveau is verplicht (${lijst(SEAL_NIVEAUS)}). Het systeem kiest dit niet zelf.`);
  else if (!SEAL_NIVEAUS.includes(seal)) fout('seal', `Onbekend SEAL-niveau "${seal}". Kies uit: ${lijst(SEAL_NIVEAUS)}.`);

  if (invoer.sealHerkomst != null && typeof invoer.sealHerkomst !== 'string') fout('sealHerkomst', 'De herkomst van het SEAL-niveau moet tekst zijn.');
  if (invoer.organisatie != null && typeof invoer.organisatie !== 'string') fout('organisatie', 'De organisatie moet tekst zijn.');
  if (f.omschrijving !== undefined && typeof f.omschrijving !== 'string') fout('func.omschrijving', 'De omschrijving moet tekst zijn.');

  const lm = f.leveringsmodel;
  if (lm == null || lm === '') fout('func.leveringsmodel', `Het leveringsmodel is verplicht (${lijst(LEVERINGSMODELLEN)}).`);
  else if (!LEVERINGSMODELLEN.includes(lm)) fout('func.leveringsmodel', `Onbekend leveringsmodel "${lm}". Kies uit: ${lijst(LEVERINGSMODELLEN)}.`);

  if (typeof f.persoonsgegevens !== 'boolean') fout('func.persoonsgegevens', 'Geef met ja of nee aan of er persoonsgegevens worden verwerkt (waar/onwaar).');

  const bl = f.bestuurslaag;
  if (bl == null || bl === '') fout('func.bestuurslaag', `De bestuurslaag is verplicht (${lijst(BESTUURSLAGEN)}); die bepaalt GIBIT of ARBIT/ARVODI.`);
  else if (!BESTUURSLAGEN.includes(bl)) fout('func.bestuurslaag', `Onbekende bestuurslaag "${bl}". Kies uit: ${lijst(BESTUURSLAGEN)}.`);

  const onderdeel = f.onderdeel == null || f.onderdeel === '' ? 'kernsysteem' : f.onderdeel;
  if (!ONDERDELEN.includes(onderdeel)) fout('func.onderdeel', `Onbekend onderdeel "${onderdeel}". Kies uit: ${lijst(ONDERDELEN)}.`);

  if (f.kritikaliteit != null && f.kritikaliteit !== '' && !KRITIKALITEIT.includes(f.kritikaliteit)) {
    fout('func.kritikaliteit', `Onbekende kritikaliteit "${f.kritikaliteit}". Kies uit: ${lijst(KRITIKALITEIT)}.`);
  }
  if (f.bbn != null && f.bbn !== '' && !BBN_NIVEAUS.includes(f.bbn)) {
    fout('func.bbn', `Onbekend BBN-niveau "${f.bbn}". Kies uit: ${lijst(BBN_NIVEAUS)}.`);
  }

  const toegestaneSoorten = bekend.gegevenssoorten?.length ? bekend.gegevenssoorten : GEGEVENSSOORTEN;
  let soorten = [];
  if (f.gegevenssoorten != null) {
    if (!Array.isArray(f.gegevenssoorten)) fout('func.gegevenssoorten', 'De gegevenssoorten moeten een lijst zijn.');
    else {
      for (const s of f.gegevenssoorten) {
        if (!toegestaneSoorten.includes(s)) fout('func.gegevenssoorten', `Onbekende gegevenssoort "${s}". Kies uit: ${lijst(toegestaneSoorten)}.`);
      }
      soorten = [...new Set(f.gegevenssoorten)];
    }
  }
  if (f.persoonsgegevens === false && soorten.some((s) => s === 'persoonsgegevens' || s === 'bijzonder')) {
    fout('func.gegevenssoorten', 'Kies geen gewone of bijzondere persoonsgegevens als gegevenssoort als je hebt aangegeven dat er geen persoonsgegevens worden verwerkt.');
  }

  if (f.tendersoort != null && f.tendersoort !== '') {
    if (typeof f.tendersoort !== 'string') fout('func.tendersoort', 'De tendersoort moet een id uit de lijst met tendersoorten zijn.');
    else if (bekend.tendersoorten && !bekend.tendersoorten.includes(f.tendersoort)) {
      fout('func.tendersoort', `Onbekende tendersoort "${f.tendersoort}". Gebruik een id uit /api/opties.`);
    }
  }

  const positief = (veld, v, { heel = false, min = 0 } = {}) => {
    if (v == null || v === '') return undefined;
    const n = getal(v);
    if (!Number.isFinite(n)) {
      fout(veld, typeof v === 'string' && v.includes('.')
        ? `Geef voor "${veld}" een gewoon getal zonder punten, met een komma voor decimalen.`
        : `Het veld "${veld}" moet een getal zijn.`);
      return undefined;
    }
    if (n < min) { fout(veld, `Het veld "${veld}" mag niet kleiner zijn dan ${min}.`); return undefined; }
    if (heel && !Number.isInteger(n)) { fout(veld, `Het veld "${veld}" moet een heel getal zijn.`); return undefined; }
    return n;
  };
  const waarde = positief('func.waarde', f.waarde);
  const looptijd = positief('func.looptijdMaanden', f.looptijdMaanden, { heel: true, min: 1 });
  const koppelingen = positief('func.koppelingen', f.koppelingen, { heel: true });

  if (fouten.length) return { ok: false, fouten };

  const schoon = {
    naam,
    organisatie: tekst(invoer.organisatie),
    seal,
    sealHerkomst: tekst(invoer.sealHerkomst),
    func: {
      omschrijving: tekst(f.omschrijving),
      tendersoort: tekst(f.tendersoort),
      leveringsmodel: lm,
      onderdeel,
      persoonsgegevens: f.persoonsgegevens,
      gegevenssoorten: soorten,
      bestuurslaag: bl,
    },
  };
  if (koppelingen !== undefined) schoon.func.koppelingen = koppelingen;
  if (waarde !== undefined) schoon.func.waarde = waarde;
  if (looptijd !== undefined) schoon.func.looptijdMaanden = looptijd;
  if (f.kritikaliteit) schoon.func.kritikaliteit = f.kritikaliteit;
  if (f.bbn) schoon.func.bbn = f.bbn;
  return { ok: true, invoer: schoon };
}
