// De dossiers uit de twee paden van oppervlak.test.js, op een paar momenten, als invoer voor de
// tests van document en export. Ook gebruikt door test_export.py.
import * as Kern from '../index.js';

const T = (min) => '2026-12-10T09:' + String(min).padStart(2, '0') + ':00.000Z';
const ambtenaar = (min) => ({ wie: 'A. Ambtenaar', rol: 'ambtenaar', wanneer: T(min), functie: 'inkoopadviseur' });
const jurist = (min) => ({ wie: 'J. Jurist', rol: 'kantoor', wanneer: T(min) });
const voorbeeld = (id) => Kern.naslag().voorbeelden.find((v) => v.id === id).invoer;
const gekozen = (d) => d.eisen.filter((e) => e.status === 'gekozen');
const goedgekeurd = (reden, min, extra) => ({ uitkomst: 'goedgekeurd', reden, door: jurist(min), ...extra });

async function zaaksysteem() {
  let d = Kern.beginDossier({ ...voorbeeld('zaaksysteem'), naam: 'Zaaksysteem', organisatie: 'Gemeente Voorbeeld' }, ambtenaar(1), { id: 'zaak-1' });
  const gewoon = gekozen(d).find((e) => !e.wettelijk && e.regel !== 'R-KERN');
  d = Kern.pasWijzigingToe(d, { soort: 'weghalen', eisId: gewoon.id, redenSoort: 'tenderspecifiek', reden: 'Deze dienst wordt in onze opdracht niet afgenomen.', door: ambtenaar(4) });
  d = Kern.pasWijzigingToe(d, { soort: 'toevoegen', redenSoort: 'fout-in-systeem', reden: 'Deze eis ontbreekt voor elk zaaksysteem.', door: ambtenaar(5),
    eis: { titel: 'Hersteltijd van de koppeling met het archief', tekst: ['Na een verstoring van de koppeling met het e-depot geldt een hersteltijd van [INVULLEN: aantal uren].'], hoofdstuk: 'Dienstverlening', bron: '' } });
  d = Kern.pasWijzigingToe(d, { soort: 'niveau', naar: 2, redenSoort: 'tenderspecifiek', reden: 'De applicatie bevat alleen een proefomgeving.', door: ambtenaar(6) });
  const bronnen = [{ id: 'gibit-2025', titel: 'GIBIT 2025 (proeftekst voor de test)', soort: 'voorwaarden', passages: [
    { plaats: 'art. 9.1', tekst: 'Algemene bepaling over de dienst. De hersteltijd na een verstoring bedraagt ten hoogste 8 uur, gerekend vanaf de melding.' }] }];
  d = await Kern.maakMeetbaar(d, { bronnen, wanneer: T(7), signalen: async () => [{ van: 'taalmodel', soort: 'past-niet-bij-eis', tekst: 'De termijn gaat over oplevering.', sterkte: 0.4 }] });
  const voorgesteld = d;
  d = Kern.beoordeelPlek(d, 'eigen-2#1', { oordeel: 'akkoord', reden: '', door: ambtenaar(8) });
  const concept = d;
  let kantoor;
  ({ kantoor, dossier: d } = Kern.stuurNaarKantoor(null, { dossier: d, door: ambtenaar(10) }));
  const bijKantoor = d;
  kantoor = Kern.besluitKantoor(kantoor, 'z2', goedgekeurd('Rechtmatig en nuttig voor elk zaaksysteem.', 12, { bereik: 'bibliotheek' }));
  kantoor = Kern.besluitKantoor(kantoor, 'z3', { uitkomst: 'afgewezen', reden: 'Een proefomgeving bevat dezelfde gegevens.', door: jurist(13) });
  kantoor = Kern.besluitKantoor(kantoor, 'z4', goedgekeurd('De eisen zijn getoetst en rechtmatig.', 15));
  d = Kern.maakDefinitief(Kern.verwerkBesluiten(d, kantoor, T(16)), ambtenaar(19));
  return { 'zaak, voorstel': voorgesteld, 'zaak, concept': concept, 'zaak, bij het Kantoor': bijKantoor, 'zaak, definitief': d };
}

function bag() {
  let d = Kern.beginDossier(voorbeeld('bag'), ambtenaar(1), { id: 'bag-1' });
  d = Kern.wijzigInvoer(d, { organisatie: 'Gemeente Voorbeeld', gegevens: { levensgevaar: 'nee' } }, ambtenaar(2), 'Nagevraagd bij de beheerder.');
  const kernEis = gekozen(d).find((e) => e.regel === 'R-KERN' && !e.wettelijk);
  d = Kern.pasWijzigingToe(d, { soort: 'weghalen', eisId: kernEis.id, redenSoort: 'tenderspecifiek', reden: 'Deze eis is voor deze kleine module te zwaar.', door: ambtenaar(5) });
  const concept = d;
  let kantoor;
  ({ kantoor, dossier: d } = Kern.stuurNaarKantoor(null, { dossier: d, door: ambtenaar(7) }));
  kantoor = Kern.besluitKantoor(kantoor, 'z1', goedgekeurd('Voor deze module is de eis niet proportioneel.', 9, { bereik: 'alleen-deze-tender' }));
  kantoor = Kern.besluitKantoor(kantoor, 'z2', goedgekeurd('De eisen zijn getoetst en rechtmatig.', 10));
  d = Kern.maakDefinitief(Kern.verwerkBesluiten(d, kantoor, T(13)), ambtenaar(14));
  return { 'bag, concept': concept, 'bag, definitief': d, leeg: Kern.beginDossier({}, ambtenaar(0)) };
}

export async function dossiers() {
  return { ...(await zaaksysteem()), ...bag() };
}
export { Kern };
