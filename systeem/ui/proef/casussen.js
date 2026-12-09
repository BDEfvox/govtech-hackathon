// Register van de opnames die de weergave "Proef: casussen" kan afspelen, plus de logica van de casuskeuze.
// Pure functies zonder imports, zodat de tests ze in Node draaien.
// Een casus toevoegen: een regel in CASUSSEN en de opname (versie proeflab-meetbaar-1) naast dit bestand.
// `kd` is een kopie van het kd-blok uit casussen/<id>.json (de invoer van de matrix K×D); een test houdt ze gelijk.
// Opnames van vóór de matrix krijgen daarmee in de browser het profiel uit de matrix (proef-data.js, metMatrixProfiel).

export const CASUSSEN = [
  {
    id: 'zaaksysteem-saas',
    titel: 'Zaaksysteem als SaaS',
    scope: 'SEAL-3 · SaaS voor één gemeente · persoonsgegevens (BSN, naam, adres)',
    url: new URL('./meetbaar-zaaksysteem-saas.json', import.meta.url).href,
    kd: {"stap0": "kern", "urenZonder": 72, "d": 3, "herkomst": "aanname van het team (voorbeeldcasus), geen gegevens van een gemeente", "toelichting": "Stap 0 'kern': een belangrijke taak, uitval is tijdelijk op te vangen. Uitvalduur: aangenomen dat de gemeente 72 uur zonder het zaaksysteem kan; de voorbeeld-BIA noemt een hersteltijd van 8 uur, en ook dan blijft de uitkomst K2 omdat stap 0 'kern' op K2 begrenst. D3: de voorbeeld-BIA noemt zaakdossiers met BSN, naam en adres van inwoners en bedrijven, voor de hele gemeente; de matrix noemt 'BSN in bulk' als voorbeeld bij D3. De casus noemt geen bijzondere persoonsgegevens."},
  },
  {
    id: 'bag-purmerend',
    titel: 'BAG Purmerend',
    scope: 'SEAL-2 · SaaS voor vier gemeenten · vooral openbare registergegevens',
    url: new URL('./meetbaar-bag-purmerend.json', import.meta.url).href,
    kd: {"stap0": "kern", "urenZonder": 168, "d": 2, "herkomst": "aanname van het team, geen gegevens van de gemeente Purmerend", "toelichting": "Stap 0 'kern': een belangrijke taak, uitval is tijdelijk op te vangen. Uitvalduur: aangenomen 168 uur (een week); elke duur tot en met 336 uur geeft met stap 0 'kern' dezelfde K2. D2: vooral openbare registergegevens plus accounts van medewerkers (naam, e-mail). De verzwaring voor brongegevens van een basisregistratie (MATRIX-K-D.md, PR 20) zit niet in deze matrix en is hier niet toegepast."},
  },
];

/** De casus van het diagram "Ons systeem", en de casus bij een link zonder casus in de hash. */
export const HOOFDCASUS = 'zaaksysteem-saas';

/** Leest "#proef/<casus>/<tab>", "#proef/<casus>", "#proef/<tab>" of "#proef".
 *  Null als de hash niet bij de Proef hoort; casus en tab zijn null als ze er niet in staan. */
export function leesHash(hash, casusIds, tabs) {
  const [weergave, ...delen] = String(hash ?? '').replace(/^#/, '').split('/');
  if (weergave !== 'proef') return null;
  const casus = casusIds.includes(delen[0]) ? delen[0] : null;
  const rest = casus ? delen[1] : delen[0];
  return { casus, tab: tabs.includes(rest) ? rest : null };
}

export const maakHash = (casus, tab) => `#proef/${casus}/${tab}`;

/** Welke casus en welk tabblad de pagina moet tonen. Zonder casus in de hash blijft de huidige staan; zonder tab de
 *  huidige tab als alleen de weergave is aangeklikt, anders het overzicht. */
export function kiesCasus(gelezen, huidig = {}) {
  const casus = gelezen?.casus ?? huidig.casus ?? HOOFDCASUS;
  const tab = gelezen?.tab ?? (gelezen?.casus ? 'overzicht' : huidig.tab ?? 'overzicht');
  return { casus, tab };
}

/** Haalt elke opname op. Een ontbrekend bestand (404) is geen fout: die casus heeft dan nog geen opname.
 *  `haal` is fetch (of een namaak in de test), `controleer` gooit bij een onleesbare opname. Gooit zelf nooit.
 *  → per casus { ...casus, status: 'ok' | 'ontbreekt' | 'fout', opname, reden } */
export async function laadOpnames(casussen, haal, controleer) {
  return Promise.all(
    casussen.map(async (c) => {
      try {
        const antwoord = await haal(c.url);
        if (antwoord.status === 404) return { ...c, status: 'ontbreekt', opname: null, reden: null };
        if (!antwoord.ok) return { ...c, status: 'fout', opname: null, reden: `De opname kon niet worden geladen (${antwoord.status}).` };
        return { ...c, status: 'ok', opname: controleer(await antwoord.json()), reden: null };
      } catch (e) {
        return { ...c, status: 'fout', opname: null, reden: e?.message ?? String(e) };
      }
    }),
  );
}
