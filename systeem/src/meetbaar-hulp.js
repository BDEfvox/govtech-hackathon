// Gedeelde kleine hulpfuncties voor de meetbaar-kern (meetbaar.js, meetbaar-metis.js, meetbaar-pve.js).
// Portable core: geen node:-imports.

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
