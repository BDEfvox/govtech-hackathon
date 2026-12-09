// Verificatie: de chat-LLM zoekt een letterlijk citaat bij een catalogus-eis en legt uit waarom de eis past.
// Het model beslist nooit of een eis wordt opgenomen; elk citaat gaat door bronnen.vindCitaat.
import { haalJson, impactKort, deelImpact } from './json.js';
import * as prompts from './prompts.js';

export const BATCH_GROOTTE = 8;
export const MAX_PASSAGES_PER_EIS = 5;
export const AFGEWEZEN = 'citaat niet letterlijk gevonden';
const STEUNT = new Set(['ja', 'deels', 'nee', 'geen']);

/** Zoekt het citaat binnen de aangeboden passages (eerst de door het model genoemde). */
export function controleerCitaat(citaat, passageIds, genoemd, { corpus, bronnen }) {
  const volgorde = [...(genoemd && passageIds.includes(genoemd) ? [genoemd] : []), ...passageIds.filter((p) => p !== genoemd)];
  let reden;
  for (const passageId of volgorde) {
    const r = bronnen.vindCitaat(corpus, citaat, { passageId });
    if (r?.gevonden) return r;
    reden ??= r?.reden;
  }
  return { gevonden: false, reden: reden ?? 'niet in de aangeboden passages' };
}

/** Bouwt het Bron-object van CONTRACT.md uit een geslaagde citaatcontrole. */
export function maakBron(vc, citaat, { corpus, bronnen }) {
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

/**
 * @param {{id,titel,tekst,bronHint?,passageIds?}[]} kandidaten
 * @returns {Promise<{kandidaatId, bron, uitleg, steunt:'ja'|'deels'|'nee'|null, verworpen?:string, fout?:string}[]>}
 *   Zelfde volgorde als `kandidaten`. `fout` (met steunt null) = deze eis is niet gecontroleerd (modelaanroep of
 *   antwoord mislukt); de aanroeper markeert die als 'niet-gecontroleerd'. Er wordt niets stilletjes opgevuld.
 */
export async function verifieer(kandidaten, { provider, corpus, bronnen, log = () => {}, feedback = null }) {
  const uit = new Map();
  const klaar = []; // kandidaten met passages
  const bronTitel = (id) => bronnen.bron(corpus, id)?.titel || id;

  for (const k of kandidaten) {
    let ids = (k.passageIds || []).filter((id) => bronnen.passage(corpus, id));
    let via = 'vooraf berekend';
    if (!ids.length) {
      ids = (bronnen.zoek(corpus, `${k.titel} ${k.tekst}`, { k: MAX_PASSAGES_PER_EIS }) || []).map((h) => h.passageId);
      via = 'gezocht op titel en tekst';
    }
    ids = ids.slice(0, MAX_PASSAGES_PER_EIS);
    if (!ids.length) {
      uit.set(k.id, { kandidaatId: k.id, bron: null, uitleg: null, steunt: 'nee' });
      log({ wie: 'Regel', actie: 'passages-zoeken', kandidaatId: k.id, uitkomst: 'Geen bronpassages gevonden; niets om te controleren.' });
      continue;
    }
    klaar.push({ ...k, passageIds: ids, passages: ids.map((id) => bronnen.passage(corpus, id)), via });
  }

  for (let i = 0; i < klaar.length; i += BATCH_GROOTTE) {
    const batch = klaar.slice(i, i + BATCH_GROOTTE);
    let antwoord;
    try {
      antwoord = await provider.chat({
        systeem: prompts.VERIFICATIE_SYSTEEM,
        gebruiker: prompts.verificatieGebruiker(batch, { bronTitel, feedback }),
        json: true,
        maxTokens: 4000,
        temperatuur: 0,
      });
    } catch (e) {
      for (const k of batch) markeerFout(k.id, `Modelaanroep mislukt: ${e.message}`, uit, log, provider);
      continue;
    }
    const impact = deelImpact(antwoord.impact, batch.length);
    let lijst;
    try {
      if (antwoord.afgekapt === true) throw new Error('GreenPT brak het antwoord af (max_tokens bereikt).');
      const j = haalJson(antwoord.tekst);
      lijst = j?.resultaten;
      if (!Array.isArray(lijst)) throw new Error('Het JSON-antwoord mist de lijst "resultaten".');
    } catch (e) {
      for (const k of batch) markeerFout(k.id, `Antwoord van het model niet leesbaar: ${e.message}`, uit, log, provider, antwoord, impact);
      continue;
    }
    const perEis = new Map(lijst.filter((r) => r && typeof r.eisId === 'string').map((r) => [r.eisId, r]));

    for (const k of batch) {
      const r = perEis.get(k.id);
      const stapBasis = { wie: 'Chat-LLM', actie: 'verificatie', kandidaatId: k.id, model: antwoord.model, impact: impactKort(impact), promptVersie: prompts.versie };
      if (!r) {
        uit.set(k.id, { kandidaatId: k.id, bron: null, uitleg: null, steunt: null, fout: 'Het model gaf geen antwoord voor deze eis.' });
        log({ ...stapBasis, uitkomst: 'niet-gedraaid: het model gaf geen antwoord voor deze eis.' });
        continue;
      }
      if (!STEUNT.has(r.steunt)) {
        uit.set(k.id, { kandidaatId: k.id, bron: null, uitleg: null, steunt: null, fout: `Ongeldige waarde voor "steunt": ${JSON.stringify(r.steunt)}` });
        log({ ...stapBasis, uitkomst: `niet-gedraaid: ongeldige waarde voor "steunt" (${JSON.stringify(r.steunt)}).` });
        continue;
      }
      const uitleg = typeof r.uitleg === 'string' && r.uitleg.trim() ? r.uitleg.trim() : null;
      const steunt = r.steunt === 'geen' ? 'nee' : r.steunt;
      const citaat = typeof r.citaat === 'string' && r.citaat.trim() ? r.citaat.trim() : null;

      if (r.steunt === 'geen' || r.steunt === 'nee' || !citaat) {
        const reden = r.steunt === 'ja' || r.steunt === 'deels' ? 'Het model meldt steun maar geeft geen citaat.' : null;
        const res = { kandidaatId: k.id, bron: null, uitleg: null, steunt: 'nee' };
        if (reden) res.verworpen = reden;
        uit.set(k.id, res);
        log({ ...stapBasis, uitkomst: reden ? `Geen bruikbaar citaat: ${reden}` : 'Geen passage gevonden die de eis ondersteunt.' });
        continue;
      }

      const vc = controleerCitaat(citaat, k.passageIds, r.passageId, { corpus, bronnen });
      if (!vc.gevonden) {
        uit.set(k.id, { kandidaatId: k.id, bron: null, uitleg: null, steunt: 'nee', verworpen: AFGEWEZEN });
        log({ ...stapBasis, uitkomst: `Citaat voorgesteld door het model (${steunt}), maar afgewezen na controle.` });
        log({ wie: 'Regel', actie: 'citaatcontrole', kandidaatId: k.id, uitkomst: `${AFGEWEZEN}${vc.reden ? ` (${vc.reden})` : ''}` });
        continue;
      }
      const bron = maakBron(vc, citaat, { corpus, bronnen });
      uit.set(k.id, { kandidaatId: k.id, bron, uitleg, steunt });
      log({ ...stapBasis, uitkomst: `Citaat gevonden in ${bron.titel}, ${bron.plaats ?? 'onbekende plaats'} (${steunt}).` });
      log({ wie: 'Regel', actie: 'citaatcontrole', kandidaatId: k.id, uitkomst: `Citaat letterlijk gevonden in ${bron.titel}, ${bron.plaats ?? 'onbekende plaats'}.` });
    }
  }
  return kandidaten.map((k) => uit.get(k.id));
}

function markeerFout(id, fout, uit, log, provider, antwoord, impact = null) {
  uit.set(id, { kandidaatId: id, bron: null, uitleg: null, steunt: null, fout });
  log({
    wie: 'Chat-LLM',
    actie: 'verificatie',
    kandidaatId: id,
    uitkomst: `niet-gedraaid: ${fout}`,
    model: antwoord?.model ?? provider.chatModel ?? null,
    impact,
    promptVersie: prompts.versie,
  });
}
