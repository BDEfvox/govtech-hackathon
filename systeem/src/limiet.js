// Limiet op de eindpunten die betaalde taalmodellen aanroepen. Portable (INTERN.md regel 1): de opslag en de klok komen
// binnen als argument. Zie CONTRACT.md, "Limiet".
//
// opslag = { verhoog(sleutel, verlooptMs) → nieuwe stand van de teller (begint bij 1) }
// Vaste vensters: elk venster heeft een eigen sleutel. `verlooptMs` is het einde van het venster; daarna mag de rij weg.

const TIEN_MINUTEN = 10 * 60 * 1000;
const DAG = 24 * 60 * 60 * 1000;

// Alleen POST-verzoeken die een model kunnen aanroepen. Oordelen en profielwijzigingen zijn gewone code en tellen niet.
export const STANDAARD_REGELS = {
  paden: [/^\/api\/tenderspecifiek(\/|$)/, /^\/api\/meetbaar$/, /^\/api\/meetbaar\/[^/]+\/metis-clausules$/, /^\/api\/dossiers\/[^/]+\/meetbaar$/],
  perIp: { max: 20, vensterMs: TIEN_MINUTEN },
  perDag: { max: 400, vensterMs: DAG },   // globaal; een venster van een dag begint om 00:00 UTC
};

/** Opslag in het geheugen, voor de lokale server en de tests. */
export function maakGeheugenLimietOpslag({ nu = () => new Date() } = {}) {
  const tellers = new Map();
  return {
    tellers,
    async verhoog(sleutel, verlooptMs) {
      const t = nu().getTime();
      for (const [k, rij] of tellers) if (rij.verlooptMs <= t) tellers.delete(k);
      const n = (tellers.get(sleutel)?.n ?? 0) + 1;
      tellers.set(sleutel, { n, verlooptMs });
      return n;
    },
  };
}

// IPv6 telt per /64 (de eerste vier groepen): binnen zo'n blok kan iemand vrij van adres wisselen.
export function netVan(ip) {
  if (!ip.includes(':')) return ip;
  const [voor, na = ''] = ip.split('::');
  const a = voor ? voor.split(':') : [];
  const b = na ? na.split(':') : [];
  const vol = ip.includes('::') ? [...a, ...Array(Math.max(0, 8 - a.length - b.length)).fill('0'), ...b] : a;
  return vol.slice(0, 4).map((g) => g.toLowerCase().replace(/^0+(?=.)/, '')).join(':');
}

// Het IP-adres komt niet leesbaar in de opslag. Dit is een pseudoniem, geen anonimisering.
async function hashIp(ip) {
  const som = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(ip));
  return [...new Uint8Array(som).slice(0, 12)].map((x) => x.toString(16).padStart(2, '0')).join('');
}

function wachttijd(seconden) {
  if (seconden < 90) return `${seconden} seconden`;
  const minuten = Math.ceil(seconden / 60);
  if (minuten < 90) return `${minuten} minuten`;
  return `ongeveer ${Math.ceil(minuten / 60)} uur`;
}

export function maakLimiet({ opslag, nu = () => new Date(), regels = STANDAARD_REGELS, logFout = console.error }) {
  /** Tel dit verzoek in het venster van nu. */
  async function tel(naam, { vensterMs }, t) {
    const venster = Math.floor(t / vensterMs);
    const einde = (venster + 1) * vensterMs;
    return { n: await opslag.verhoog(`${naam}:${venster}`, einde), wacht: Math.max(1, Math.ceil((einde - t) / 1000)) };
  }
  const weiger = (wat, wacht) => ({
    toegestaan: false, status: 429, code: 'te_veel_verzoeken', wachtSeconden: wacht,
    fout: `${wat} Probeer het over ${wachttijd(wacht)} opnieuw.`,
  });

  return {
    async controleer({ ip, pad, methode }) {
      if (methode !== 'POST' || !regels.paden.some((p) => p.test(pad))) return { toegestaan: true };
      try {
        const t = nu().getTime();
        // Eerst per IP: een geweigerd verzoek mag niet van de dagruimte van iedereen afgaan.
        const eigen = await tel(`ip:${await hashIp(netVan(ip || 'onbekend'))}`, regels.perIp, t);
        if (eigen.n > regels.perIp.max) return weiger('Te veel verzoeken vanaf dit adres.', eigen.wacht);
        const allen = await tel('dag', regels.perDag, t);
        if (allen.n > regels.perDag.max) return weiger('De daglimiet van deze demo is bereikt.', allen.wacht);
        return { toegestaan: true };
      } catch (e) {
        // Bewust doorlaten: de demo blijft werken. De fout gaat naar het log en het antwoord zegt het in een header.
        logFout(e);
        return { toegestaan: true, headers: { 'x-limiet': 'niet-gecontroleerd' } };
      }
    },
  };
}

/**
 * Zet de limiet vóór `handel`. Geeft een functie met dezelfde vorm als `handel`.
 * `kostNiets(verzoek)` → true voor een verzoek dat toch geweigerd wordt zonder model (ongeldige invoer): telt niet mee.
 */
export function metLimiet(handel, limiet, ip, kostNiets = () => false) {
  return async (verzoek) => {
    if (kostNiets(verzoek)) return handel(verzoek);
    const uitkomst = await limiet.controleer({ ip, pad: verzoek.pad, methode: verzoek.method });
    if (!uitkomst.toegestaan) {
      return {
        status: uitkomst.status,
        headers: {
          'content-type': 'application/json; charset=utf-8',
          'retry-after': String(uitkomst.wachtSeconden),
          'access-control-expose-headers': 'retry-after',
        },
        body: JSON.stringify({ fout: uitkomst.fout, code: uitkomst.code }),
      };
    }
    const antwoord = await handel(verzoek);
    if (!uitkomst.headers) return antwoord;
    return { ...antwoord, headers: { ...antwoord.headers, ...uitkomst.headers, 'access-control-expose-headers': 'x-limiet' } };
  };
}
