// Gedeelde constanten en het invoerprofiel voor de Chat-LLM-stappen. Alleen publieke bronpassages en de
// gestructureerde invoer gaan naar het model: geen casusdocumenten, geen SVB/ATLAS-velden (zie INTERN.md).

export const MAX_PASSAGE_TEKENS = 2000;

export const SOORTEN = ['knock-out eis', 'wens', 'geschiktheidseis', 'uitvoeringsvoorwaarde', 'contractbepaling'];
export const MOMENTEN = ['bij inschrijving', 'na voorlopige gunning', 'tijdens contract'];

/** Alleen deze velden van de invoer gaan naar het model; naam en organisatie blijven er bewust uit. */
export function invoerProfiel(invoer) {
  const f = invoer.func || {};
  const p = {
    seal: invoer.seal,
    omschrijving: f.omschrijving,
    tendersoort: f.tendersoort,
    leveringsmodel: f.leveringsmodel,
    onderdeel: f.onderdeel,
    persoonsgegevens: f.persoonsgegevens,
    gegevenssoorten: f.gegevenssoorten,
    bestuurslaag: f.bestuurslaag,
    kritikaliteit: f.kritikaliteit,
    bbn: f.bbn,
  };
  for (const k of Object.keys(p)) if (p[k] === undefined || p[k] === null) delete p[k];
  return p;
}
