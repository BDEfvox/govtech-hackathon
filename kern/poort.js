// De poort "mag definitief", en de controles die ook dossier.js en kantoor.js aan de deur doen (wie,
// reden, al definitief) met de logregel die daarbij hoort. Die staan hier omdat dit de onderste module
// van het pakket is: poort.js importeert niets van dossier.js, zodat er geen kring ontstaat.
//
// De poort leest alleen het dossier: geen bundel en geen rekenfuncties.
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

const meervoud = (n, een, meer) => n + ' ' + (n === 1 ? een : meer);

/**
 * De poort "mag definitief". Elke reden heeft een zin in gewone taal (`tekst`), wie er iets aan moet doen
 * (`wie`) en de technische velden apart (`details`). `aanZet` zegt in één woord wie nu aan de beurt is.
 */
export function magDefinitief(dossier) {
  const redenen = [];
  const reden = (code, blokkeert, wie, tekst, eisIds, details) => redenen.push({ code, blokkeert, wie, tekst, eisIds, ...(details ? { details } : {}) });
  const gekozen = dossier.eisen.filter((e) => e.status === 'gekozen');
  const titel = (eisId) => (dossier.eisen.find((e) => e.id === eisId) || {}).titel || eisId;

  dossier.niveau.meldingen.filter((m) => m.ernst === 'blokkeert').forEach((m) => reden('weet-ik-niet', true, 'ambtenaar', m.tekst, [], { melding: m.code, veld: m.veld || null }));
  if (!tekstVan(dossier.invoer.organisatie)) reden('invoer-onvolledig', true, 'ambtenaar', 'De naam van de organisatie ontbreekt.', [], { veld: 'organisatie' });

  dossier.wijzigingen.filter((w) => w.status === 'wacht-op-kantoor').forEach((w) => {
    const wat = w.soort === 'toevoegen' ? 'De eis die u toevoegde ("' + w.eis.titel + '")'
      : w.soort === 'weghalen' ? 'Het weghalen van de eis "' + titel(w.eisId) + '"'
        : 'Uw verzoek om niveau ' + w.naar + ' in plaats van ' + dossier.niveau.eis;
    reden('wacht-op-kantoor', true, w.zaakId ? 'kantoor' : 'ambtenaar',
      wat + (w.zaakId ? ' wacht op een besluit van het Kantoor.' : ' moet nog naar het Kantoor worden gestuurd.'),
      w.eisId ? [w.eisId] : [], { wijzigingId: w.id, soort: w.soort, zaakId: w.zaakId });
  });
  (dossier.kantoorvragen || []).forEach((v) => {
    const w = dossier.wijzigingen.find((x) => x.id === v.wijzigingId);
    reden('vraag-van-kantoor', true, 'ambtenaar', 'Het Kantoor heeft een vraag gesteld: "' + v.vraag + '" Beantwoord die eerst.',
      w && w.eisId ? [w.eisId] : [], { zaakId: v.zaakId, wijzigingId: v.wijzigingId });
  });

  // "Niet rechtmatig verklaard" leest als "onrechtmatig"; het gaat om eisen die het Kantoor nog niet beoordeelde.
  const niet = gekozen.filter((e) => e.rechtmatigheid.status !== 'rechtmatig');
  if (niet.length) {
    const aantal = (status) => niet.filter((e) => e.rechtmatigheid.status === status).length;
    const bij = aantal('bij-kantoor'), af = aantal('afgewezen'), nietIngestuurd = niet.length - bij - af, wacht = bij + nietIngestuurd;
    const zinnen = [];
    if (wacht) {
      const waar = [bij ? bij + ' ' + (bij === 1 ? 'ligt' : 'liggen') + ' bij het Kantoor' : '', nietIngestuurd ? nietIngestuurd + ' ' + (nietIngestuurd === 1 ? 'is' : 'zijn') + ' nog niet ingestuurd' : ''].filter(Boolean).join(', ');
      zinnen.push(wacht + ' van de ' + meervoud(gekozen.length, 'eis', 'eisen') + ' ' + (wacht === 1 ? 'is' : 'zijn') + ' nog niet door het Kantoor beoordeeld (' + waar + ').');
    }
    if (af) zinnen.push(meervoud(af, 'eis', 'eisen') + ' heeft het Kantoor afgewezen; haal die weg of pas ze aan.');
    reden('eis-niet-rechtmatig', true, nietIngestuurd || af ? 'ambtenaar' : 'kantoor', zinnen.join(' '), niet.map((e) => e.id), { bijKantoor: bij, afgewezen: af, nietIngestuurd });
  }

  const metPlek = gekozen.filter((e) => e.plekken.some((p) => p.status !== 'akkoord' && p.status !== 'eigen-waarde'));
  if (metPlek.length) {
    reden('open-plek', false, 'ambtenaar', meervoud(metPlek.length, 'eis heeft', 'eisen hebben') + ' nog iets dat u moet invullen; dat blijft in het document staan als "[INVULLEN: …]".', metPlek.map((e) => e.id));
  }
  const metVraag = gekozen.filter((e) => e.openVragen.length);
  if (metVraag.length) {
    reden('open-vraag', false, 'ambtenaar', meervoud(metVraag.length, 'eis blijft', 'eisen blijven') + ' staan omdat een vraag over een wettelijke voorwaarde nog niet is beantwoord.', metVraag.map((e) => e.id));
  }

  const blok = redenen.filter((r) => r.blokkeert);
  const aanZet = dossier.status === 'definitief' || !blok.length ? 'niemand' : blok.some((r) => r.wie === 'ambtenaar') ? 'ambtenaar' : 'kantoor';
  return { mag: !blok.length, aanZet, redenen };
}

export function maakDefinitief(dossier, door) {
  nietDefinitief(dossier);
  const wie = controleerDoor(door), poort = magDefinitief(dossier);
  if (!poort.mag) throw new KernFout('poort-dicht', 'Dit dossier kan nog niet definitief worden.', poort.redenen.filter((r) => r.blokkeert));
  const uit = kopie(dossier);
  uit.status = 'definitief';
  uit.poort = poort;
  log(uit, wie.rol, wie.wie, wie.wanneer, 'definitief', 'Definitief gemaakt door ' + wie.wie + (wie.functie ? ' (' + wie.functie + ')' : '') + '.');
  return uit;
}
