// De poort "mag definitief", en de controles die ook dossier.js en kantoor.js aan de deur doen (wie,
// reden, al definitief) met de logregel die daarbij hoort. Die staan hier omdat dit de onderste module
// van het pakket is: poort.js importeert niets van dossier.js, zodat er geen kring ontstaat.
//
// Elke functie van het pakket krijgt (bundel, reken, …), ook als zij die niet gebruikt, zodat index.js
// ze allemaal op dezelfde manier bindt.
// Concept, opgesteld met hulp van AI; geen juridisch advies.

import { KernFout } from './fout.js';

const ROLLEN = ['ambtenaar', 'jurist', 'kantoor'];

export function tekstVan(x) { return typeof x === 'string' ? x.trim() : ''; }
export function eigen(o, k) { return !!o && Object.prototype.hasOwnProperty.call(o, k); }
export function kopie(x) { return JSON.parse(JSON.stringify(x)); }

export function controleerDoor(door) {
  if (!door || !tekstVan(door.wie) || !ROLLEN.includes(door.rol) || !tekstVan(door.wanneer)) {
    throw new KernFout('door-ongeldig', 'Geef op wie dit doet: naam, rol (ambtenaar, jurist of kantoor) en tijdstip.');
  }
  const uit = { wie: door.wie.trim(), rol: door.rol, wanneer: door.wanneer };
  if (tekstVan(door.functie)) uit.functie = door.functie.trim();
  return uit;
}

export function controleerReden(reden) {
  if (tekstVan(reden).length < 10) throw new KernFout('reden-verplicht', 'Geef een reden van minstens tien tekens.');
  return reden.trim();
}

export function nietDefinitief(dossier) {
  if (dossier.status === 'definitief') throw new KernFout('dossier-definitief', 'Dit dossier is definitief en kan niet meer worden gewijzigd.');
}

// Vult het logboek van een kopie aan. Het logboek wordt nergens anders aangeraakt.
export function log(dossier, wie, naam, wanneer, actie, tekst, reden) {
  const regel = { wanneer, wie, naam: naam || '', actie, tekst };
  if (reden) regel.reden = reden;
  dossier.logboek.push(regel);
}

export function magDefinitief(bundel, reken, dossier) {
  const redenen = [];
  const reden = (code, blokkeert, tekst, eisIds) => redenen.push({ code, blokkeert, tekst, eisIds });
  const gekozen = dossier.eisen.filter((e) => e.status === 'gekozen');

  dossier.niveau.meldingen.filter((m) => m.ernst === 'blokkeert').forEach((m) => reden('weet-ik-niet', true, m.tekst, []));
  if (!tekstVan(dossier.invoer.organisatie)) reden('invoer-onvolledig', true, 'De naam van de organisatie ontbreekt.', []);

  dossier.wijzigingen.filter((w) => w.status === 'wacht-op-kantoor').forEach((w) => {
    reden('wacht-op-kantoor', true, 'Wijziging ' + w.id + ' (' + w.soort + ') wacht op een besluit van het Kantoor'
      + (w.zaakId ? ' (zaak ' + w.zaakId + ').' : '; ze is nog niet verstuurd.'), w.eisId ? [w.eisId] : []);
  });
  (dossier.kantoorvragen || []).forEach((v) => {
    const w = dossier.wijzigingen.find((x) => x.id === v.wijzigingId);
    reden('vraag-van-kantoor', true, 'Het Kantoor stuurde zaak ' + v.zaakId + ' terug met een vraag: "' + v.vraag + '" Beantwoord die eerst.',
      w && w.eisId ? [w.eisId] : []);
  });

  const niet = gekozen.filter((e) => e.rechtmatigheid.status !== 'rechtmatig');
  if (niet.length) {
    const aantal = (status) => niet.filter((e) => e.rechtmatigheid.status === status).length;
    const bij = aantal('bij-kantoor'), af = aantal('afgewezen');
    reden('eis-niet-rechtmatig', true, niet.length + ' van de ' + gekozen.length + ' gekozen eisen zijn niet rechtmatig verklaard door het Kantoor ('
      + bij + ' liggen bij het Kantoor, ' + af + ' afgewezen, ' + (niet.length - bij - af) + ' nog niet ingestuurd).', niet.map((e) => e.id));
  }

  const metPlek = gekozen.filter((e) => e.plekken.some((p) => p.status !== 'akkoord' && p.status !== 'eigen-waarde'));
  if (metPlek.length) reden('open-plek', false, metPlek.length + ' eisen hebben nog een open plek; die blijft in het document staan als "[INVULLEN: …]".', metPlek.map((e) => e.id));
  const metVraag = gekozen.filter((e) => e.openVragen.length);
  if (metVraag.length) reden('open-vraag', false, metVraag.length + ' eisen blijven staan omdat een vraag over een wettelijke voorwaarde nog niet is beantwoord.', metVraag.map((e) => e.id));

  return { mag: !redenen.some((r) => r.blokkeert), redenen };
}

export function maakDefinitief(bundel, reken, dossier, door) {
  nietDefinitief(dossier);
  const wie = controleerDoor(door), poort = magDefinitief(bundel, reken, dossier);
  if (!poort.mag) throw new KernFout('poort-dicht', 'Dit dossier kan nog niet definitief worden.', poort.redenen.filter((r) => r.blokkeert));
  const uit = kopie(dossier);
  uit.status = 'definitief';
  uit.poort = poort;
  log(uit, wie.rol, wie.wie, wie.wanneer, 'definitief', 'Definitief gemaakt door ' + wie.wie + (wie.functie ? ' (' + wie.functie + ')' : '') + '.');
  return uit;
}
