// Koppeling SVB-profiel (A/B/C) aan landingszones (bonus C5).
// Deterministisch: elke uitkomst volgt uit een regel met een criterium-ID uit
// de openbare SVB-checklists (concept v0.4). Geen LLM, geen weging.
//
// Pijlers (onze werkindeling, nog te toetsen bij de SVB):
//   toestaan = mag de data daar staan (locatie, rechtsmacht, zeggenschap)
//   landen   = kan de landing zone de workload technisch dragen (sleutels, control plane)
//   leveren  = kan de leverancier het bewijs en de exit leveren (export, audit)
// Uitkomst per pijler: "ja", "uitzondering" (alleen met bestuurlijk
// uitzonderingsbesluit en restrisicoacceptatie) of "nee".

export const PROFIELEN = ['A', 'B', 'C'];
export const PIJLERS = ['toestaan', 'landen', 'leveren'];
// Indicatief volgens SVB (resources/svb/README.md): A ~ SEAL-2, B ~ SEAL-3, C ~ SEAL-4.
export const SEAL_PER_PROFIEL = { A: 2, B: 3, C: 4 };

const ja = () => ({ uitkomst: 'ja' });
const nee = (reden) => ({ uitkomst: 'nee', reden });
const uitz = (reden) => ({ uitkomst: 'uitzondering', reden });

export const REGELS = [
  // Profiel A
  { profiel: 'A', pijler: 'toestaan', criterium: 'A D1.1',
    eis: 'Opslag en verwerking, ook back-ups, binnen de EU/EER',
    toets: (z) => (z.datalocatie === 'buiten_eer' ? nee('data staan of worden verwerkt buiten de EER') : ja()) },
  { profiel: 'A', pijler: 'landen', criterium: 'A D2.3',
    eis: 'Klantbeheerde sleutels zijn beschikbaar',
    toets: (z) => (z.sleutels === 'leverancier' ? nee('alleen de leverancier beheert de sleutels') : ja()) },
  { profiel: 'A', pijler: 'leveren', criterium: 'A D5.1',
    eis: 'Contractueel recht op export van alle data en metadata bij beëindiging',
    toets: (z) => (z.export !== 'volledig_contract' ? nee('volledige export is niet contractueel geborgd') : ja()) },
  { profiel: 'A', pijler: 'leveren', criterium: 'A O3.3',
    eis: 'Recht op eigen onderzoek en externe audit',
    toets: (z) => (z.auditrecht ? ja() : nee('geen auditrecht')) },

  // Profiel B (bovenop A)
  { profiel: 'B', pijler: 'toestaan', criterium: 'B D1.3',
    eis: 'Beheer en onderhoud binnen de EER',
    toets: (z) => (z.beheerlocatie !== 'nl_eer' ? nee('beheer of support op afstand van buiten de EER') : ja()) },
  { profiel: 'B', pijler: 'toestaan', criterium: 'B J.2 (voorvraag)',
    eis: 'Geen mitigatieplafond door rechtsmacht buiten de EU/EER',
    toets: (z) => (z.toegangskanaal === 'aanwezig'
      ? uitz('een overheid buiten de EU kan toegang afdwingen; maatregelen alleen volstaan niet (mitigatieplafond)')
      : ja()) },
  { profiel: 'B', pijler: 'landen', criterium: 'B D2.1',
    eis: 'Primaire zeggenschap over sleutels bij de opdrachtgever, geen override van de leverancier',
    toets: (z) => (['klant_primair', 'klant_extern'].includes(z.sleutels) ? ja() : nee('opdrachtgever heeft geen primaire zeggenschap over de sleutels')) },
  { profiel: 'B', pijler: 'landen', criterium: 'B O1.3',
    eis: 'Security operations en control plane onder regie van opdrachtgever of EU',
    toets: (z) => (z.control_plane === 'buiten_eu' ? nee('control plane staat onder regie buiten de EU') : ja()) },

  // Profiel C (bovenop A en B)
  { profiel: 'C', pijler: 'toestaan', criterium: 'C J.2 (knock-out)',
    eis: 'Leverancier en uiteindelijke moeder gevestigd in EU/EER/EFTA, geen beslissende controle van buiten Europa',
    toets: (z) => (z.moeder !== 'eu' ? nee('moedermaatschappij buiten de EU: knock-out voor profiel C') : ja()) },
  { profiel: 'C', pijler: 'toestaan', criterium: 'C J.1',
    eis: 'Geen kritieke afhankelijkheid onder rechtsmacht buiten de EU',
    toets: (z) => (z.toegangskanaal !== 'geen_geverifieerd'
      ? uitz('immuniteit voor rechtsmacht buiten de EU is niet geverifieerd; profiel C alleen met uitzonderingsbesluit')
      : ja()) },
  { profiel: 'C', pijler: 'landen', criterium: 'C D2.1',
    eis: 'Exclusieve sleutelzeggenschap, sleutels buiten het platform van de leverancier',
    toets: (z) => (z.sleutels === 'klant_extern' ? ja() : nee('sleutels staan niet buiten het platform van de leverancier')) },
];

const RANG = { ja: 0, uitzondering: 1, nee: 2 };
const slechtste = (a, b) => (RANG[a] >= RANG[b] ? a : b);

/** Toets één zone voor één profiel; profielen stapelen (B bevat A, C bevat A en B). */
export function toetsProfiel(zone, profiel) {
  const tot = PROFIELEN.indexOf(profiel);
  if (tot < 0) throw new Error(`Onbekend profiel: ${profiel}`);
  const pijlers = Object.fromEntries(PIJLERS.map((p) => [p, { uitkomst: 'ja', redenen: [] }]));
  for (const r of REGELS) {
    if (PROFIELEN.indexOf(r.profiel) > tot) continue;
    const u = r.toets(zone);
    const p = pijlers[r.pijler];
    p.uitkomst = slechtste(p.uitkomst, u.uitkomst);
    if (u.uitkomst !== 'ja') p.redenen.push({ criterium: r.criterium, eis: r.eis, reden: u.reden, uitkomst: u.uitkomst });
  }
  const uitkomst = PIJLERS.map((p) => pijlers[p].uitkomst).reduce(slechtste, 'ja');
  return { profiel, uitkomst, pijlers };
}

/** Hoogste profiel dat een zone zonder uitzonderingsbesluit aantoonbaar ondersteunt (of null). */
export function hoogsteProfiel(zone) {
  let beste = null;
  for (const p of PROFIELEN) {
    if (toetsProfiel(zone, p).uitkomst === 'ja') beste = p; else break;
  }
  return beste;
}

/** Benodigd profiel bij een SEAL-niveau (indicatief: t/m SEAL-2 = A, SEAL-3 = B, SEAL-4 = C). */
export function profielVoorSeal(seal) {
  if (!Number.isInteger(seal) || seal < 0 || seal > 4) throw new Error(`Ongeldig SEAL-niveau: ${seal}`);
  return seal <= 2 ? 'A' : seal === 3 ? 'B' : 'C';
}

/** Overzicht: welke zones zijn passend voor een SEAL-niveau, met reden per zone die afvalt. */
export function zonesVoorSeal(zones, seal) {
  const profiel = profielVoorSeal(seal);
  return zones.map((z) => ({ id: z.id, naam: z.naam, profiel, ...toetsProfiel(z, profiel) }));
}

export function controleerZone(zone, eigenschappen) {
  const fouten = [];
  for (const [k, toegestaan] of Object.entries(eigenschappen)) {
    if (!toegestaan.includes(zone[k])) fouten.push(`${zone.id ?? '?'}: ${k}=${JSON.stringify(zone[k])} niet in ${JSON.stringify(toegestaan)}`);
  }
  return fouten;
}
