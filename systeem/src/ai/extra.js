// Extra kandidaten: de chat-LLM stelt eisen voor die in de bronpassages staan maar niet in de bestaande lijst.
// Alleen voorstellen met een letterlijk citaat (bronnen.vindCitaat) worden Suggestie; de rest gaat naar `verworpen`.
import { haalJson, korteHash, impactKort } from './json.js';
import * as prompts from './prompts.js';
import { controleerCitaat, maakBron, AFGEWEZEN } from './verificatie.js';

export const SOEVEREINITEIT_ONDERWERPEN = [
  'exit',
  'data-export',
  'jurisdictie',
  'sleutelbeheer',
  'subverwerkers',
  'open standaarden',
  'continuïteit',
  'broncode escrow',
];
export const K_PER_ZOEKVRAAG = 4;
export const MAX_PASSAGES = 14;

/** Zoekvragen uit de invoer en de vaste soevereiniteitsonderwerpen. */
export function zoekvragen(invoer) {
  const f = invoer.func || {};
  const basis = [f.omschrijving, f.leveringsmodel].filter(Boolean).join(' ');
  const q = [];
  if (f.omschrijving) q.push(f.omschrijving);
  if (f.leveringsmodel) q.push(`${f.leveringsmodel} ${f.tendersoort || ''} eisen leverancier`.trim());
  if (invoer.seal) q.push(`${invoer.seal.replace(/^seal/i, 'SEAL ')} soevereiniteit eisen`);
  for (const t of SOEVEREINITEIT_ONDERWERPEN) q.push(`${t} ${f.leveringsmodel || ''}`.trim());
  if (!q.length && basis) q.push(basis);
  return q;
}

export async function zoekExtra(invoer, bestaand, { provider, corpus, bronnen, log = () => {}, max = 8 }) {
  const verworpen = [];
  const bronTitel = (id) => bronnen.bron(corpus, id)?.titel || id;

  // Retrieval: round-robin over de zoekvragen zodat elke vraag aan bod komt voordat de limiet bereikt is.
  const treffers = zoekvragen(invoer).map((q) => bronnen.zoek(corpus, q, { k: K_PER_ZOEKVRAAG }) || []);
  const ids = [];
  for (let rij = 0; rij < K_PER_ZOEKVRAAG && ids.length < MAX_PASSAGES; rij++) {
    for (const t of treffers) {
      const h = t[rij];
      if (h && !ids.includes(h.passageId) && ids.length < MAX_PASSAGES) ids.push(h.passageId);
    }
  }
  const passages = ids.map((id) => bronnen.passage(corpus, id)).filter(Boolean);
  if (!passages.length) {
    log({ wie: 'Regel', actie: 'passages-zoeken', kandidaatId: null, uitkomst: 'Geen bronpassages gevonden voor deze opdracht; geen extra voorstellen gevraagd.' });
    return { voorstellen: [], verworpen };
  }

  let antwoord;
  try {
    antwoord = await provider.chat({
      systeem: prompts.EXTRA_SYSTEEM,
      gebruiker: prompts.extraGebruiker(invoer, bestaand, passages, { max, bronTitel }),
      json: true,
      maxTokens: 4000,
      temperatuur: 0,
    });
  } catch (e) {
    log({ wie: 'Chat-LLM', actie: 'extra-voorstellen', kandidaatId: null, uitkomst: `niet-gedraaid: modelaanroep mislukt: ${e.message}`, model: provider.chatModel ?? null, impact: null, promptVersie: prompts.versie });
    throw e;
  }
  let lijst;
  try {
    if (antwoord.afgekapt === true) throw new Error('GreenPT brak het antwoord af (max_tokens bereikt).');
    const j = haalJson(antwoord.tekst);
    lijst = j?.voorstellen;
    if (!Array.isArray(lijst)) throw new Error('Het JSON-antwoord mist de lijst "voorstellen".');
  } catch (e) {
    log({ wie: 'Chat-LLM', actie: 'extra-voorstellen', kandidaatId: null, uitkomst: `niet-gedraaid: antwoord niet leesbaar: ${e.message}`, model: antwoord.model, impact: impactKort(antwoord.impact), promptVersie: prompts.versie });
    throw e;
  }

  const bestaandCitaten = new Set(
    bestaand.map((b) => b?.bron?.citaat).filter(Boolean).map((c) => bronnen.normaliseer(c))
  );
  const bestaandIds = new Set(bestaand.map((b) => b.id));
  const passageIds = passages.map((p) => p.id);
  const voorstellen = [];

  for (const v of lijst) {
    const titel = typeof v?.titel === 'string' ? v.titel.trim() : '';
    const wijs = (reden, citaat = null) => verworpen.push({ titel: titel || '(zonder titel)', citaat, reden });
    const citaat = typeof v?.citaat === 'string' ? v.citaat.trim() : '';
    if (!titel || typeof v.tekst !== 'string' || !v.tekst.trim()) { wijs('voorstel mist titel of tekst', citaat || null); continue; }
    if (!citaat) { wijs('geen citaat opgegeven', null); continue; }
    if (!prompts.SOORTEN.includes(v.soort)) { wijs(`ongeldige soort: ${JSON.stringify(v.soort)}`, citaat); continue; }
    const b = v.bewijs || {};
    if (!Number.isInteger(b.sterkte) || b.sterkte < 1 || b.sterkte > 5 || !prompts.MOMENTEN.includes(b.moment) || typeof b.wat !== 'string' || !b.wat.trim()) {
      wijs('ongeldig bewijs (wat, sterkte 1-5, moment)', citaat);
      continue;
    }
    const vc = controleerCitaat(citaat, passageIds, v.passageId, { corpus, bronnen });
    if (!vc.gevonden) {
      wijs(AFGEWEZEN, citaat);
      log({ wie: 'Regel', actie: 'extra-verworpen', kandidaatId: null, titel, citaat, uitkomst: `${AFGEWEZEN}: voorstel "${titel}" verworpen${vc.reden ? ` (${vc.reden})` : ''}.` });
      continue;
    }
    const id = `ai:${korteHash(bronnen.normaliseer(citaat))}`;
    if (bestaandIds.has(id) || bestaandCitaten.has(bronnen.normaliseer(citaat)) || voorstellen.some((s) => s.id === id)) {
      wijs('dubbel: dit citaat staat al bij een bestaande eis of voorstel', citaat);
      continue;
    }
    if (voorstellen.length >= max) { wijs(`boven het maximum van ${max} voorstellen`, citaat); continue; }
    const bron = maakBron(vc, citaat, { corpus, bronnen });
    voorstellen.push({
      id,
      stroom: 'ai',
      catalogus: 'ai',
      titel,
      tekst: v.tekst.trim(),
      soort: v.soort,
      bewijs: { wat: b.wat.trim(), sterkte: b.sterkte, moment: b.moment },
      aanleiding: ['FUNC'],
      reden: typeof v.reden === 'string' && v.reden.trim() ? v.reden.trim() : 'Voorgesteld door de Chat-LLM op basis van het citaat.',
      bron,
      uitleg: typeof v.reden === 'string' && v.reden.trim() ? v.reden.trim() : null,
      signalen: { bron: 'niet-gedraaid', relevantie: null, bronSteunt: null, vlaggen: [] },
      controles: [],
      beoordeling: { status: 'open', door: null, op: null, toelichting: null, geschiedenis: [] },
      volgorde: null,
    });
    log({ wie: 'Regel', actie: 'citaatcontrole', kandidaatId: id, uitkomst: `Citaat letterlijk gevonden in ${bron.titel}, ${bron.plaats ?? 'onbekende plaats'}.` });
  }

  log({
    wie: 'Chat-LLM',
    actie: 'extra-voorstellen',
    kandidaatId: null,
    uitkomst: `${voorstellen.length} voorstel(len) met geverifieerd citaat, ${verworpen.length} verworpen, op basis van ${passages.length} bronpassages.`,
    model: antwoord.model,
    impact: impactKort(antwoord.impact),
    promptVersie: prompts.versie,
  });
  return { voorstellen, verworpen };
}
