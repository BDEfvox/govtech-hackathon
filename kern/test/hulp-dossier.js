// Hulp voor de tests van dossier, Kantoor en poort (geen testbestand): het oppervlak van index.js, waarbij
// elk argument eerst tot op de bodem wordt bevroren. Een functie die haar invoer wijzigt, gooit dan een TypeError.
import * as Oppervlak from '../index.js';
import { BUNDEL } from '../gegevens/bundel.js';
import { bepaalNiveau } from '../niveau.js';
import { kiesEisen } from '../eisen.js';

export { BUNDEL };
export const REKEN = { bepaalNiveau: (i) => bepaalNiveau(BUNDEL, i), kiesEisen: (i, n, s) => kiesEisen(BUNDEL, i, n, s) };

const NAMEN = ['beginDossier', 'wijzigInvoer', 'pasWijzigingToe', 'bewaar', 'laad', 'stuurNaarKantoor', 'besluitKantoor', 'verwerkBesluiten', 'magDefinitief', 'maakDefinitief'];

// Bevriest een argument tot op de bodem: een functie die haar invoer wijzigt, gooit dan een TypeError.
export function bevries(x) {
  if (x && typeof x === 'object' && !Object.isFrozen(x)) {
    Object.values(x).forEach(bevries);
    Object.freeze(x);
  }
  return x;
}

export const Kern = {
  ...Oppervlak,
  ...Object.fromEntries(NAMEN.map((n) => [n, (...a) => Oppervlak[n](...a.map((x) => bevries(x)))])),
};

export const T = (min) => '2026-12-10T09:' + String(min).padStart(2, '0') + ':00.000Z';
export const ambtenaar = (min) => ({ wie: 'A. Ambtenaar', rol: 'ambtenaar', wanneer: T(min), functie: 'inkoopadviseur' });
export const jurist = (min) => ({ wie: 'J. Jurist', rol: 'kantoor', wanneer: T(min) });
export const gekozen = (d) => d.eisen.filter((e) => e.status === 'gekozen');
export const eisVan = (d, id) => d.eisen.find((e) => e.id === id);
export const code = (c) => (e) => e.code === c;
export const voorbeeld = (id) => Oppervlak.naslag().voorbeelden.find((v) => v.id === id);
export const begin = (id = 'zaaksysteem', opties) => Kern.beginDossier(voorbeeld(id).invoer, ambtenaar(0), { id: 'dossier-' + id, ...opties });
export const gewoneEis = (d) => gekozen(d).find((e) => !e.wettelijk && e.regel !== 'R-KERN' && e.herkomst === 'bibliotheek');
export const kernEis = (d) => gekozen(d).find((e) => !e.wettelijk && e.regel === 'R-KERN');
export const NIEUWE_EIS = { titel: 'Koppeling met het archief', tekst: ['Leverancier levert binnen [INVULLEN: aantal] maanden een koppeling.'], hoofdstuk: 'Dienstverlening', bron: '' };

export const wijzig = (d, soort, extra, min = 1) => Kern.pasWijzigingToe(d, { soort, redenSoort: 'tenderspecifiek', reden: 'Een reden die lang genoeg is.', door: ambtenaar(min), ...extra });
export const stuur = (k, d, min = 10, extra) => Kern.stuurNaarKantoor(k, { dossier: d, door: ambtenaar(min), ...extra });
export const besluit = (k, zaakId, uitkomst, extra, min = 20) => Kern.besluitKantoor(k, zaakId, { uitkomst, reden: 'Gemotiveerd door het Kantoor.', door: jurist(min), ...extra });
export const zaak = (k, soort) => k.zaken.find((z) => z.soort === soort);
// Alle eisen van een dossier rechtmatig laten verklaren.
export function keurEisenGoed(k, d) {
  const verstuurd = stuur(k, d);
  const z = verstuurd.kantoor.zaken.find((x) => x.soort === 'rechtmatigheid' && x.status === 'open');
  const uit = besluit(verstuurd.kantoor, z.id, 'goedgekeurd');
  return { kantoor: uit, dossier: Kern.verwerkBesluiten(verstuurd.dossier, uit, T(30)) };
}
