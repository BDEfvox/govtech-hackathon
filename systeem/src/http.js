// Wat de Node-server en de Worker delen: de grenzen van een verzoek, de CORS-koppen en het antwoord buiten de dossier-API.
export const MAX_BODY = 1_000_000;

export const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-headers': 'content-type',
  'access-control-allow-methods': 'GET, POST, OPTIONS',
};

const antwoordFout = (status, code, melding) => ({
  status, headers: { 'content-type': 'application/json; charset=utf-8' }, body: JSON.stringify({ fout: { code, melding, details: null } }),
});

/** Zelfde vorm als de fouten van de dossier-API (DOSSIER-API.md). */
export class ApiFout extends Error {
  constructor(status, code, melding) {
    super(melding);
    this.status = status;
    this.code = code;
  }

  antwoord() { return antwoordFout(this.status, this.code, this.message); }
}

/** Voor een /api/-pad dat niet van de dossier-API is. */
export const onbekendPad = async () => antwoordFout(404, 'onbekend-pad', 'Onbekend API-pad.');
