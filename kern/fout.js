// De ene foutsoort van de kern. Een scherm of de API leest `code` (vast, voor de logica) en toont
// `message` (Nederlands, voor de gebruiker). `details` draagt extra gegevens, bijvoorbeeld de
// redenen van de poort bij 'poort-dicht'.

export class KernFout extends Error {
  /**
   * @param {string} code      Vaste code, bijvoorbeeld 'reden-verplicht'.
   * @param {string} melding   Nederlandse melding voor de gebruiker.
   * @param {*} [details]      Extra gegevens bij de fout.
   */
  constructor(code, melding, details) {
    super(melding);
    this.name = 'KernFout';
    this.code = code;
    this.details = details === undefined ? null : details;
  }
}
