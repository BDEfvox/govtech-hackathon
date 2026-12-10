// Eenvoudige wachtwoordpoort voor de gehoste site (HTTP Basic Auth), puur om bots en toevallige bezoekers buiten
// te houden; geen echte beveiliging. Het wachtwoord staat als Worker-geheim SITE_WACHTWOORD op Cloudflare
// (`npx wrangler@4 secret put SITE_WACHTWOORD`), nooit in de repo. De gebruikersnaam maakt niet uit.
// Zonder geheim laat de poort alles door, zodat lokaal draaien en tests blijven werken.

const REALM = 'Ons systeem';

/** Haalt het wachtwoord uit een `Authorization: Basic …`-kop; null als die ontbreekt of ongeldig is. */
export function wachtwoordUitKop(kop) {
  const treffer = /^Basic\s+([A-Za-z0-9+/=]+)\s*$/i.exec(kop || '');
  if (!treffer) return null;
  let tekst;
  try {
    const bytes = Uint8Array.from(atob(treffer[1]), (teken) => teken.charCodeAt(0));
    tekst = new TextDecoder().decode(bytes);
  } catch {
    return null;
  }
  const dubbelepunt = tekst.indexOf(':');
  return dubbelepunt === -1 ? null : tekst.slice(dubbelepunt + 1);
}

/** Vergelijkt twee teksten zonder vroeg te stoppen bij het eerste verschil. */
function gelijk(a, b) {
  const x = new TextEncoder().encode(a);
  const y = new TextEncoder().encode(b);
  let verschil = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i += 1) verschil |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return verschil === 0;
}

/**
 * Geeft null als het verzoek door mag, anders een 401-antwoord dat de browser om het wachtwoord laat vragen.
 * OPTIONS (CORS-preflight) mag altijd door: browsers sturen daar nooit inloggegevens mee.
 */
export function poort(request, wachtwoord, extraKoppen = {}) {
  if (!wachtwoord || request.method === 'OPTIONS') return null;
  const gegeven = wachtwoordUitKop(request.headers.get('authorization'));
  if (gegeven !== null && gelijk(gegeven, wachtwoord)) return null;
  return new Response('Wachtwoord nodig.', {
    status: 401,
    headers: {
      ...extraKoppen,
      'www-authenticate': `Basic realm="${REALM}", charset="UTF-8"`,
      'content-type': 'text/plain; charset=utf-8',
      'cache-control': 'no-store',
      'x-robots-tag': 'noindex, nofollow',
    },
  });
}
