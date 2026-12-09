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
    kd: {"stap0": "kern", "b": {"B7": 4}, "vervangtijd": 3, "v": {"V1": "nee", "V2": "nee", "V3": "nee", "V4": "ja", "V5": "ja", "V6": "nee", "V7": "nee", "V8": "nee"}, "bsnAantal": 10000, "verzwaring": false, "herkomst": "aanname van het team (voorbeeldcasus), geen gegevens van een gemeente", "toelichting": "Stap 0 'kern', de kritikaliteit van de casus. B7 = 4 (herstel tot 8 uur): de voorbeeld-BIA noemt een hersteltijd van 8 uur; B3 en B4 zijn niet beantwoord. Vervangtijd band 3 (tot een jaar): onze aanname, het voorstel in MATRIX-K-D.md voor een zaaksysteem als SaaS. V4 en V5 ja en BSN van meer dan 1.000 personen: de BIA noemt zaakdossiers met BSN, naam en adres; het aantal 10.000 is onze aanname. Over geheim, levensgevaar, openbaarheid en bijzondere persoonsgegevens zegt de casus niets; die vragen staan als aanname op nee. Geen verzwaring en geen ATLAS-profiel."},
  },
  {
    id: 'bag-purmerend',
    titel: 'BAG Purmerend',
    scope: 'SEAL-3 uit de matrix (selectie op SEAL-2) · SaaS voor vier gemeenten · vooral openbare registergegevens',
    url: new URL('./meetbaar-bag-purmerend.json', import.meta.url).href,
    kd: {"stap0": "kern", "b": {"B3": 3, "B7": 3}, "vervangtijd": 3, "v": {"V1": "nee", "V2": "nee", "V3": "nee", "V4": "nee", "V5": "ja", "V6": "nee", "V7": "nee", "V8": "nee"}, "verzwaring": true, "herkomst": "aanname van het team, geen gegevens van de gemeente Purmerend", "toelichting": "Stap 0 'kern', de kritikaliteit die we bij deze casus aannemen. B3 = 3 en B7 = 3: onze voorbeeldantwoorden uit de toets van deze casus (16 werkuren; herstel 8 tot 24 uur). Vervangtijd band 3 (tot een jaar), zoals de site voor standaard-SaaS; band 4 geeft K3 en hetzelfde niveau. V5 ja: accounts van medewerkers (naam, e-mail). De andere V-vragen nee, ook V8: het zijn vooral openbare registergegevens, niet alleen. Verzwaring: de BAG is een basisregistratie (brongegevens), dus een niveau hoger, hooguit 3."},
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
