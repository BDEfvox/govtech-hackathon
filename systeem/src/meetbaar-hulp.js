// Gedeelde hulpfuncties voor de meetbaar-kern (meetbaar.js, meetbaar-metis.js, meetbaar-pve.js) en het prototype
// opbouw.js. Portable core: geen node:-imports.
import { haalJson, kortAf } from './ai/json.js';
import { MAX_PASSAGE_TEKENS } from './ai/prompts.js';

export const PARALLEL = 4;
export const LABEL_AANGEPAST = 'aangepast door ambtenaar';
export const LABEL_GOEDGEKEURD = 'voorstel goedgekeurd';
export const LABEL_ALTERNATIEF = 'alternatief gekozen door ambtenaar';

export class MeetbaarFout extends Error {
  constructor(code, bericht) {
    super(bericht);
    this.name = 'MeetbaarFout';
    this.code = code;
  }
}

// Namen zoals in het CSF zelf (eu-csf-2025, p. 3). De implementatiegids noemt SEAL-3 "Technological Sovereignty".
export const SEAL_NAMEN = ['No Sovereignty', 'Jurisdictional Sovereignty', 'Data Sovereignty', 'Digital Resilience',
  'Full Digital Sovereignty'];

/** Het SEAL-niveau (0–4) uit een tekst als "seal4" of "SEAL-3", of null als het ontbreekt of onleesbaar is. */
export function sealUitTekst(tekst) {
  const m = /^\s*seal\s*[-_ ]?\s*(\d)\s*$/i.exec(String(tekst ?? ''));
  return m && Number(m[1]) <= 4 ? Number(m[1]) : null;
}

export const isTekst = (x) => typeof x === 'string' && x.trim().length > 0;
export const getal = (x) => (typeof x === 'number' && Number.isFinite(x) ? x : 0);

export function tijdstip(nu) {
  const w = typeof nu === 'function' ? nu() : nu ?? new Date();
  const d = w instanceof Date ? w : new Date(w);
  if (Number.isNaN(d.getTime())) throw new MeetbaarFout('ongeldige_invoer', 'Ongeldige tijd van de klok.');
  return d.toISOString();
}

export const ms = (nu) => new Date(tijdstip(nu)).getTime();

/** Voert taken uit met hoogstens `max` aanroepen tegelijk. */
export async function pool(taken, max, f) {
  let i = 0;
  const werker = async () => {
    while (i < taken.length) {
      const j = i++;
      await f(taken[j], j);
    }
  };
  await Promise.all(Array.from({ length: Math.min(max, taken.length) }, werker));
}

/** Hangt logstappen achteraan `meetbaar.log` met oplopende nummers. */
export function voegStappenToe(meetbaar, stappen) {
  if (!stappen.length) return;
  const log = meetbaar.log ?? (meetbaar.log = []);
  let nr = log.reduce((m, x) => Math.max(m, Number(x.nr) || 0), 0);
  for (const s of stappen) log.push({ nr: ++nr, ...s });
}

// ---------------------------------------------------------------------------------------------
// Passages en citaten

/** Verzamelt passage-ids zonder dubbele, alleen uit bronnen die `mag`; `voeg` vult aan tot `max` in totaal. */
export function maakPassageLijst(mag) {
  const ids = new Set();
  return {
    voeg(hits, max) {
      for (const h of hits) {
        if (ids.size >= max) return;
        if (mag(h.bronId)) ids.add(h.passageId);
      }
    },
    ids: () => [...ids],
  };
}

/**
 * Zoekt het citaat letterlijk in de aangeboden passages, eerst in de passage die het model noemde.
 * `zoek(passageId)` is de citaatcontrole in die passage. → { vc } of { reden } (die van de eerste mislukte passage)
 */
export function zoekCitaat(passageIds, genoemd, zoek, mag = () => true) {
  const volgorde = [...(passageIds.includes(genoemd) ? [genoemd] : []), ...passageIds.filter((p) => p !== genoemd)];
  let reden;
  for (const passageId of volgorde) {
    const r = zoek(passageId);
    if (r?.gevonden && mag(r.bronId)) return { vc: r };
    reden ??= r?.reden;
  }
  return { reden };
}

export const passageBlok = (p, titel) =>
  `### PASSAGE ${p.id} | ${titel || p.bronId} | ${p.plaats || ''}\n${kortAf(p.tekst, MAX_PASSAGE_TEKENS)}\n### EINDE PASSAGE`;

/** Voor het spoor: de passageteksten zoals het model ze kreeg. */
export function bewaarPassages(map, passages, bronTitel) {
  for (const p of passages) {
    map[p.id] ??= {
      id: p.id, bronId: p.bronId, titel: bronTitel(p.bronId), plaats: p.plaats ?? null, tekst: kortAf(p.tekst, MAX_PASSAGE_TEKENS),
    };
  }
}

// ---------------------------------------------------------------------------------------------
// Chataanroep

/**
 * Eén chataanroep met verbruik en spoor. `sleutel` ({ voorstelId } of { regelId }) komt vooraan in elke regel.
 * Telt in `telling` de aanroep en de tokens, energie en CO2 op. → { antwoord } of { fout }
 */
export async function vraagChat({ provider, nu, sleutel, systeem, gebruiker, maxTokens, telling, perAanroep, sporen, bijFout }) {
  const start = ms(nu);
  let antwoord;
  try {
    antwoord = await provider.chat({ systeem, gebruiker, json: true, maxTokens, temperatuur: 0 });
  } catch (e) {
    telling.aanroepen++;
    perAanroep.push({ ...sleutel, ms: ms(nu) - start, ...bijFout, fout: e.message });
    sporen?.push({ ...sleutel, gebruiker, antwoord: null, fout: e.message });
    return { fout: e.message };
  }
  const imp = antwoord.impact || null;
  telling.aanroepen++;
  for (const k of ['invoerTokens', 'uitvoerTokens', 'energieWh', 'co2Gram']) telling[k] += getal(imp?.[k]);
  perAanroep.push({
    ...sleutel, ms: ms(nu) - start, tokens: { invoer: imp?.invoerTokens ?? null, uitvoer: imp?.uitvoerTokens ?? null },
    energieWh: imp?.energieWh ?? null, co2Gram: imp?.co2Gram ?? null,
  });
  sporen?.push({
    ...sleutel, gebruiker, antwoord: typeof antwoord.tekst === 'string' ? antwoord.tekst : null, afgekapt: antwoord.afgekapt === true,
  });
  return { antwoord };
}

/** Het JSON-object uit een chatantwoord; gooit met een leesbare reden. */
export function leesObject(antwoord) {
  if (antwoord.afgekapt === true) throw new Error('het antwoord is afgebroken (max_tokens bereikt)');
  const j = haalJson(antwoord.tekst);
  if (!j || typeof j !== 'object' || Array.isArray(j)) throw new Error('het antwoord is geen JSON-object');
  return j;
}
