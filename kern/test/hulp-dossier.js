// Hulp voor de tests van dossier, Kantoor en poort (geen testbestand): bindt de modules aan een
// proefbundel uit site/js en rekent met bepaalNiveau en kiesEisen uit de voorlopige kern. De rest van
// het oppervlak (meetbaar, document) komt uit de voorlopige kern. Na de integratie: gewoon index.js.
import * as Voorlopig from '../voorlopig-node.js';
import * as dossier from '../dossier.js';
import * as kantoor from '../kantoor.js';
import * as poort from '../poort.js';

export const BUNDEL = {
  versie: Voorlopig.naslag().bundel,
  soorten: globalThis.CS.matrixRegels.soorten,
  gegevenssoorten: Voorlopig.naslag().gegevenssoorten,
  selectie: globalThis.CS.selectieregels.selectie,
  eisen: globalThis.CS.selectieregels.eisen,
};
export const REKEN = { bepaalNiveau: Voorlopig.bepaalNiveau, kiesEisen: Voorlopig.kiesEisen };

const NAMEN = ['beginDossier', 'wijzigInvoer', 'pasWijzigingToe', 'bewaar', 'laad', 'stuurNaarKantoor', 'besluitKantoor', 'verwerkBesluiten', 'magDefinitief', 'maakDefinitief'];
const bron = { ...dossier, ...kantoor, ...poort };

// Bevriest een argument tot op de bodem: een functie die haar invoer wijzigt, gooit dan een TypeError.
export function bevries(x) {
  if (x && typeof x === 'object' && !Object.isFrozen(x)) {
    Object.values(x).forEach(bevries);
    Object.freeze(x);
  }
  return x;
}

export const Kern = {
  ...Voorlopig,
  ...Object.fromEntries(NAMEN.map((n) => [n, (...a) => bron[n](BUNDEL, REKEN, ...a.map((x) => bevries(x)))])),
};

export const T = (min) => '2026-12-10T09:' + String(min).padStart(2, '0') + ':00.000Z';
export const ambtenaar = (min) => ({ wie: 'A. Ambtenaar', rol: 'ambtenaar', wanneer: T(min), functie: 'inkoopadviseur' });
export const jurist = (min) => ({ wie: 'J. Jurist', rol: 'kantoor', wanneer: T(min) });
export const gekozen = (d) => d.eisen.filter((e) => e.status === 'gekozen');
export const eisVan = (d, id) => d.eisen.find((e) => e.id === id);
export const code = (c) => (e) => e.code === c;
export const voorbeeld = (id) => Voorlopig.naslag().voorbeelden.find((v) => v.id === id);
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
