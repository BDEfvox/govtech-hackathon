// Het dossier in zichzelf kloppend houden: invoer, wijzigingen, herberekenen, logboek, opslaan en laden.
// `herbereken` is de enige plek die niveau, eisen en poort zet.
//
// `bundel`: hier worden alleen versie, soorten, gegevenssoorten, selectie.scopes en eisen gelezen.
// `reken`: {bepaalNiveau(invoer), kiesEisen(invoer, niveau, bibliotheekstand)}, al aan de bundel gebonden.
// Concept, opgesteld met hulp van AI; geen juridisch advies.

import { KernFout } from './fout.js';
import { tekstVan, eigen, kopie, controleerDoor, controleerReden, nietDefinitief, log, magDefinitief } from './poort.js';

const ANTWOORDEN = ['ja', 'nee', 'weet-ik-niet'];
const ORGANISATIES = ['gemeente', 'provincie', 'waterschap', 'rijk', 'samenwerking', 'onbekend'];
const REDENSOORTEN = ['tenderspecifiek', 'fout-in-systeem'];
const VORMEN = ['contract', 'pve', 'geschiktheid', 'gunning'];
const EIGEN_HOOFDSTUK = 'Specifiek voor deze tendersoort';

// ------------------------------------------------------------------------------------- invoer

function legeInvoer() {
  return { naam: '', organisatie: '', organisatieSoort: 'onbekend', tendersoort: null, extraTendersoorten: [], omschrijving: '', gegevens: {},
    scope: { leveringsmodel: [], applicaties: null, toegangLeverancier: 'weet-ik-niet', toegangOnderbouwing: '' }, voorwaarden: {} };
}

function moet(voorwaarde, melding) {
  if (!voorwaarde) throw new KernFout('invoer-ongeldig', melding);
}
const isObject = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
function bekendeVelden(deel, model, waar) {
  moet(isObject(deel), waar + ' moet een object zijn.');
  Object.keys(deel).forEach((k) => moet(eigen(model, k), 'Onbekend veld in ' + waar + ': ' + k));
}

// Voegt een deel van de invoer samen met de bestaande invoer en controleert elke waarde.
// `gegevens`, `scope` en `voorwaarden` worden per sleutel samengevoegd.
function voegInvoerSamen(bundel, basis, invoer) {
  const uit = kopie(basis), deel = invoer || {};
  uit.extraTendersoorten ??= [];   // dossiers van vóór 10 december 2026 hebben het veld nog niet
  bekendeVelden(deel, uit, 'de invoer');
  ['naam', 'organisatie', 'omschrijving'].filter((k) => eigen(deel, k)).forEach((k) => {
    moet(typeof deel[k] === 'string', 'Het veld ' + k + ' moet tekst zijn.');
    uit[k] = deel[k];
  });
  if (eigen(deel, 'organisatieSoort')) {
    moet(ORGANISATIES.includes(deel.organisatieSoort), 'Onbekende soort organisatie: ' + deel.organisatieSoort);
    uit.organisatieSoort = deel.organisatieSoort;
  }
  if (eigen(deel, 'tendersoort')) {
    const t = deel.tendersoort;
    moet(t === null || t === 'weet-ik-niet' || eigen(bundel.soorten, t), 'Onbekende tendersoort: ' + t);
    uit.tendersoort = t;
  }
  if (eigen(deel, 'extraTendersoorten')) {
    const extra = deel.extraTendersoorten;
    moet(Array.isArray(extra) && extra.every((t) => eigen(bundel.soorten, t)), 'extraTendersoorten moet een lijst bekende tendersoorten zijn.');
    uit.extraTendersoorten = [...new Set(extra)];
  }
  // De hoofdsoort staat niet ook bij de extra soorten.
  uit.extraTendersoorten = uit.extraTendersoorten.filter((t) => t !== uit.tendersoort);
  if (eigen(deel, 'gegevens')) {
    moet(isObject(deel.gegevens), 'gegevens moet een object zijn.');
    Object.entries(deel.gegevens).forEach(([id, a]) => {
      moet(bundel.gegevenssoorten.some((g) => g.id === id), 'Onbekende gegevenssoort: ' + id);
      moet(ANTWOORDEN.includes(a), 'Het antwoord bij ' + id + ' moet ja, nee of weet-ik-niet zijn.');
      uit.gegevens[id] = a;
    });
  }
  if (eigen(deel, 'scope')) {
    const s = deel.scope;
    bekendeVelden(s, uit.scope, 'scope');
    if (eigen(s, 'leveringsmodel')) {
      moet(Array.isArray(s.leveringsmodel), 'Het leveringsmodel moet een lijst zijn.');
      s.leveringsmodel.forEach((x) => moet(eigen(bundel.selectie.scopes, x), 'Onbekend leveringsmodel: ' + x));
      uit.scope.leveringsmodel = s.leveringsmodel.slice();
    }
    if (eigen(s, 'applicaties')) {
      moet(s.applicaties === null || (Number.isInteger(s.applicaties) && s.applicaties > 0), 'Het aantal applicaties moet een heel getal boven nul zijn, of leeg.');
      uit.scope.applicaties = s.applicaties;
    }
    if (eigen(s, 'toegangLeverancier')) {
      moet(ANTWOORDEN.includes(s.toegangLeverancier), 'Toegang van de leverancier moet ja, nee of weet-ik-niet zijn.');
      uit.scope.toegangLeverancier = s.toegangLeverancier;
    }
    if (eigen(s, 'toegangOnderbouwing')) {
      moet(typeof s.toegangOnderbouwing === 'string', 'De onderbouwing van de toegang moet tekst zijn.');
      uit.scope.toegangOnderbouwing = s.toegangOnderbouwing;
    }
  }
  if (eigen(deel, 'voorwaarden')) {
    moet(isObject(deel.voorwaarden), 'voorwaarden moet een object zijn.');
    Object.entries(deel.voorwaarden).forEach(([id, v]) => {
      moet(isObject(v) && ANTWOORDEN.includes(v.antwoord), 'Het antwoord bij voorwaarde ' + id + ' moet ja, nee of weet-ik-niet zijn.');
      uit.voorwaarden[id] = { antwoord: v.antwoord, onderbouwing: String(v.onderbouwing || '') };
    });
  }
  return uit;
}

// Eén controle op een nieuwe of vastgestelde eistekst, ook voor het besluit van het Kantoor.
export function controleerNieuweEis(e, code, melding) {
  if (!e || !tekstVan(e.titel) || !Array.isArray(e.tekst) || !e.tekst.length || !e.tekst.every((t) => tekstVan(t))
    || (e.vorm && !VORMEN.includes(e.vorm))) throw new KernFout(code, melding);
  const uit = { titel: e.titel.trim(), tekst: e.tekst.map((t) => t.trim()), hoofdstuk: tekstVan(e.hoofdstuk) || EIGEN_HOOFDSTUK, bron: tekstVan(e.bron) };
  if (e.vorm) uit.vorm = e.vorm;
  // De afbakening (alleen het Kantoor gebruikt haar): voor welke tendersoorten en niveaus de eis geldt.
  if (e.tendersoorten != null) {
    if (!Array.isArray(e.tendersoorten) || !e.tendersoorten.every((x) => tekstVan(x))) throw new KernFout(code, 'De tendersoorten van een eis zijn een lijst met id\'s.');
    if (e.tendersoorten.length) uit.tendersoorten = [...new Set(e.tendersoorten)];
  }
  if (e.niveaus != null) {
    if (!Array.isArray(e.niveaus) || !e.niveaus.every((x) => [2, 3, 4].includes(x))) throw new KernFout(code, 'De niveaus van een eis zijn een lijst uit 2, 3 en 4.');
    if (e.niveaus.length) uit.niveaus = [...new Set(e.niveaus)].sort();
  }
  return uit;
}

// ------------------------------------------------------------------------------------- het dossier uitrekenen

const teltMee = (w) => ['geldt', 'goedgekeurd', 'wacht-op-kantoor'].includes(w.status);

// De niveauwijziging op de uitkomst van de matrix. `w.van` is het niveau volgens de regels waarbij de
// wijziging is gevraagd (en door het Kantoor gezien): een akkoord geldt niet voor een strengere situatie.
function pasNiveauToe(niveau, wijzigingen) {
  const w = wijzigingen.findLast((x) => x.soort === 'niveau' && teltMee(x));
  if (!w) return;
  const van = w.van ?? niveau.eis;   // oudere dossiers hebben het veld nog niet
  const lager = w.naar < van;
  const melding = (code, tekst) => niveau.meldingen.push({ code, ernst: 'let-op', veld: 'niveau', tekst });
  const pasToe = (reden) => {
    niveau.geldend = w.naar;
    niveau.stappen.push({ stap: 'wijziging', regel: w.id, uitkomst: 'geldend ' + w.naar, bron: 'dossier, wijziging ' + w.id, reden: reden + w.door.wie + (w.reden ? ': ' + w.reden : '.') });
  };
  if (!lager) {
    if (w.naar > niveau.eis) pasToe('Hoger gekozen door ');
    else if (w.naar < niveau.eis) melding('niveauwijziging-zonder-effect', 'De regels vragen nu niveau ' + niveau.eis + '; uw eerdere keuze voor ' + w.naar + ' doet daardoor niets.');
  } else if (w.status === 'wacht-op-kantoor') {
    melding('verlaging-wacht-op-kantoor', 'U vroeg niveau ' + w.naar + ' in plaats van ' + van + '. Tot het Kantoor beslist gelden de eisen van niveau ' + niveau.eis + '.'
      + (niveau.eis === van ? '' : ' De regels geven nu niveau ' + niveau.eis + ': trek deze vraag in en stel haar zo nodig opnieuw.'));
  } else if (niveau.eis > van) {
    melding('verlaging-vervallen', 'Het akkoord op niveau ' + w.naar + ' gold toen de regels niveau ' + van + ' gaven. Nu is dat ' + niveau.eis + '; vraag de verlaging opnieuw.');
  } else if (w.naar < niveau.eis) {
    pasToe('Lager, goedgekeurd door het Kantoor, gevraagd door ');
  }
}

// De toegevoegde eisen laat kiesEisen zelf maken (variabelen invullen, open plekken herkennen) door ze
// als tijdelijke 'kantoor-…'-eis in de bibliotheeklaag te leggen; daarna krijgen ze hun eigen id.
const proefId = (w) => 'kantoor-eigen-' + w.id.slice(1);

function kiesMetToevoegingen(reken, dossier, niveau) {
  const stand = dossier.bibliotheekstand;
  // Een toevoeging die het Kantoor in de bibliotheek zette, komt daar vandaan en niet meer uit het dossier.
  const toegevoegd = dossier.wijzigingen.filter((w) => w.soort === 'toevoegen' && w.status !== 'ingetrokken' && !(w.zaakId && stand['kantoor-' + w.zaakId]));
  const proef = Object.fromEntries(toegevoegd.map((w) => [proefId(w), { status: 'rechtmatig', zaakId: w.id, sinds: w.door.wanneer, eis: w.eis }]));
  const alle = kopie(reken.kiesEisen(dossier.invoer, niveau, { ...stand, ...proef }));
  const eisen = alle.filter((e) => !eigen(proef, e.id));
  toegevoegd.forEach((w) => {
    const gemaakt = alle.find((e) => e.id === proefId(w));
    if (!gemaakt) throw new KernFout('rekenfout', 'kiesEisen gaf de toegevoegde eis van wijziging ' + w.id + ' niet terug.');
    const id = 'eigen-' + w.id.slice(1);
    const rm = (status, toelichting) => ({ status, zaakId: w.zaakId, sinds: null, toelichting });
    const nieuw = { ...gemaakt, id, herkomst: 'toegevoegd', status: 'gekozen', regel: 'wijziging', wijzigingId: w.id,
      reden: 'Toegevoegd door ' + w.door.wie + ': ' + w.reden,
      plekken: gemaakt.plekken.map((p, i) => ({ ...p, id: id + '#' + (i + 1) })),
      rechtmatigheid: rm('niet-beoordeeld', 'Toegevoegd; het Kantoor heeft deze eis nog niet beoordeeld.') };
    if (w.status === 'afgewezen') {
      nieuw.status = 'afgevallen';
      nieuw.reden = 'Toegevoegd door ' + w.door.wie + ', afgewezen door het Kantoor.';
      nieuw.rechtmatigheid = rm('afgewezen', 'Het Kantoor heeft deze toevoeging afgewezen.');
    } else if (w.status === 'goedgekeurd') nieuw.rechtmatigheid = rm('rechtmatig', 'Het Kantoor heeft deze toevoeging goedgekeurd voor deze tender.');
    else if (w.zaakId) nieuw.rechtmatigheid = rm('bij-kantoor', 'Deze toevoeging ligt bij het Kantoor.');
    eisen.push(nieuw);
  });
  return eisen;
}

function pasWeghalenToe(eisen, wijzigingen) {
  wijzigingen.filter((w) => w.soort === 'weghalen' && w.status !== 'ingetrokken').forEach((w) => {
    const e = eisen.find((x) => x.id === w.eisId);
    if (!e || e.status !== 'gekozen') return;
    if (e.wettelijk) {
      e.reden = 'Weghalen (wijziging ' + w.id + ') kan niet: het is nu een wettelijke minimumeis. ' + e.reden;
      return;
    }
    // Is de eis na een nieuwe bundel een kern-eis, dan gaat zij niet zonder het Kantoor weg.
    if (w.status === 'geldt' && e.regel === 'R-KERN') w.status = 'wacht-op-kantoor';
    if (w.status === 'afgewezen') {
      e.reden = 'Het Kantoor wees het weghalen af (zaak ' + w.zaakId + '); de eis geldt.'
        + (w.redenSoort === 'fout-in-systeem' && e.regel !== 'R-KERN' ? ' Wilt u haar alleen in deze tender niet, haal haar dan weg als tenderspecifiek.' : '')
        + ' ' + e.reden;
    } else if (w.status === 'geldt' || w.status === 'goedgekeurd') {
      e.status = 'afgevallen';
      e.regel = 'wijziging';
      e.wijzigingId = w.id;
      e.reden = 'Weggehaald door ' + w.door.wie + ' (' + (w.redenSoort === 'tenderspecifiek' ? 'alleen deze tender' : 'fout in het systeem') + '): ' + w.reden;
    }
  });
}

// Wat de ambtenaar al over open plekken besloot, de signalen en wat bij het Kantoor ligt, gaan mee.
function neemMee(eisen, vorige) {
  const opId = new Map(vorige.map((e) => [e.id, e]));
  eisen.forEach((e) => {
    const v = opId.get(e.id);
    if (!v) return;
    e.signalen = v.signalen;
    e.plekken = e.plekken.map((p) => {
      const oud = v.plekken.find((x) => x.id === p.id && x.label === p.label);
      return oud ? { ...oud, lid: p.lid } : p;
    });
    if (e.rechtmatigheid.status === 'niet-beoordeeld' && v.rechtmatigheid.status === 'bij-kantoor') e.rechtmatigheid = v.rechtmatigheid;
  });
}

/** Rekent niveau, eisen en poort uit de invoer, de wijzigingen en de bibliotheekstand. Geeft een nieuw dossier. */
// Kan een onbeantwoorde vraag over gegevens de eisenlijst nog veranderen? De kern rekent de lijst uit met 'ja' en
// met 'nee' en vergelijkt. Verandert niveau noch lijst, dan zegt de melding dat de vraag kan blijven staan.
function vulKanVeranderen(bundel, reken, dossier, niveau, eisen) {
  const open = niveau.meldingen.filter((m) => m.code === 'gegevens-onbekend' && m.kanVeranderen);
  if (!open.length) return;
  const gekozen = (lijst) => lijst.filter((e) => e.status === 'gekozen').map((e) => e.id).join(' ');
  const nu = gekozen(eisen);
  const met = (id, antwoord) => {
    const proef = { ...dossier, invoer: { ...dossier.invoer, gegevens: { ...dossier.invoer.gegevens, [id]: antwoord } } };
    const n = kopie(reken.bepaalNiveau(proef.invoer));
    pasNiveauToe(n, kopie(dossier.wijzigingen));
    return gekozen(kiesMetToevoegingen(reken, proef, n.geldend));
  };
  open.forEach((m) => {
    const id = m.veld.slice('gegevens.'.length);
    m.kanVeranderen.eisen = met(id, 'ja') !== nu || met(id, 'nee') !== nu;
    if (!m.kanVeranderen.niveau && !m.kanVeranderen.eisen) {
      const naam = bundel.gegevenssoorten.find((g) => g.id === id)?.naam || id;
      m.tekst = bundel.teksten.meldingen.gegevens_onbekend_verandert_niets.replace('{naam}', naam);
    }
  });
}

export function herbereken(bundel, reken, dossier) {
  const uit = kopie(dossier);
  const niveau = kopie(reken.bepaalNiveau(uit.invoer));
  pasNiveauToe(niveau, uit.wijzigingen);
  niveau.streef = Math.max(niveau.streef, niveau.geldend);

  const eisen = kiesMetToevoegingen(reken, uit, niveau.geldend);
  vulKanVeranderen(bundel, reken, uit, niveau, eisen);
  pasWeghalenToe(eisen, uit.wijzigingen);
  neemMee(eisen, uit.eisen);
  uit.niveau = niveau;
  uit.eisen = eisen;

  // Een vraag over een ingetrokken wijziging hoeft niet meer te worden beantwoord.
  const vragen = (uit.kantoorvragen || []).filter((v) => !uit.wijzigingen.some((w) => w.id === v.wijzigingId && w.status === 'ingetrokken'));
  if (vragen.length) uit.kantoorvragen = vragen;
  else delete uit.kantoorvragen;

  if (uit.bundel !== bundel.versie) {
    log(uit, 'regel', '', uit.logboek.at(-1).wanneer, 'eisen-gekozen', 'Opnieuw uitgerekend met gegevensbundel ' + bundel.versie + ' (was ' + uit.bundel + ').');
    uit.bundel = bundel.versie;
  }
  uit.poort = magDefinitief(uit);
  return uit;
}

// ------------------------------------------------------------------------------------- beginnen en invoer

const aantalGekozen = (d) => d.eisen.filter((e) => e.status === 'gekozen').length;
const niveauTekst = (n) => 'K' + n.K + ' × D' + n.D + ' geeft SEAL-' + n.eis + ' (streef ' + n.streef + ')';
const eisenTekst = (d) => aantalGekozen(d) + ' eisen gekozen, ' + (d.eisen.length - aantalGekozen(d)) + ' afgevallen.';

export function beginDossier(bundel, reken, invoer, door, opties = {}) {
  const wie = controleerDoor(door);
  const leeg = { vorm: 1, id: tekstVan(opties.id) || 'dossier-' + wie.wanneer.replace(/\D/g, '').slice(0, 14), bundel: bundel.versie, status: 'concept',
    invoer: voegInvoerSamen(bundel, legeInvoer(), invoer), niveau: null, eisen: [], wijzigingen: [],
    bibliotheekstand: kopie(opties.bibliotheekstand || {}), logboek: [], poort: { mag: false, redenen: [] } };
  log(leeg, wie.rol, wie.wie, wie.wanneer, 'begonnen', 'Dossier begonnen.');
  const uit = herbereken(bundel, reken, leeg);
  log(uit, 'regel', '', wie.wanneer, 'niveau-bepaald', niveauTekst(uit.niveau) + '.');
  log(uit, 'regel', '', wie.wanneer, 'eisen-gekozen', eisenTekst(uit));
  return uit;
}

export function wijzigInvoer(bundel, reken, dossier, deel, door, reden) {
  nietDefinitief(dossier);
  const wie = controleerDoor(door), oud = dossier.invoer, nieuw = voegInvoerSamen(bundel, oud, deel);
  // Een verlaging vraagt een reden: 'ja' valt weg of een bekende tendersoort wordt vervangen, en de regels
  // geven daardoor minder. Vergeleken wordt de matrix zelf, zonder wijzigingen van het niveau.
  const jaValtWeg = bundel.gegevenssoorten.some((g) => oud.gegevens[g.id] === 'ja' && nieuw.gegevens[g.id] !== 'ja');
  const soortVervangen = (eigen(bundel.soorten, oud.tendersoort) && nieuw.tendersoort !== oud.tendersoort)
    || (oud.extraTendersoorten || []).some((t) => !nieuw.extraTendersoorten.includes(t));
  const voor = reken.bepaalNiveau(oud), na = reken.bepaalNiveau(nieuw);
  const daalt = na.eis < voor.eis || na.streef < voor.streef;
  const opgegeven = (jaValtWeg || soortVervangen) && daalt ? controleerReden(reden) : tekstVan(reden);

  const begin = { ...kopie(dossier), invoer: nieuw };
  log(begin, wie.rol, wie.wie, wie.wanneer, 'invoer-gewijzigd', 'Invoer gewijzigd: ' + Object.keys(deel || {}).join(', ') + '.', opgegeven);
  const uit = herbereken(bundel, reken, begin);
  if (uit.niveau.eis !== dossier.niveau.eis || na.streef !== voor.streef) {
    log(uit, 'regel', '', wie.wanneer, 'niveau-bepaald', niveauTekst(uit.niveau) + '; was SEAL-' + dossier.niveau.eis + '.');
  }
  if (aantalGekozen(uit) !== aantalGekozen(dossier)) log(uit, 'regel', '', wie.wanneer, 'eisen-gekozen', eisenTekst(uit));
  return uit;
}

// ------------------------------------------------------------------------------------- wijzigen met reden

export function pasWijzigingToe(bundel, reken, dossier, wijziging) {
  nietDefinitief(dossier);
  const w = wijziging || {};
  if (!['toevoegen', 'weghalen', 'niveau', 'intrekken'].includes(w.soort)) throw new KernFout('wijziging-onbekend', 'Onbekende soort wijziging: ' + w.soort);
  const wie = controleerDoor(w.door);
  // Alleen wie strenger kiest dan wat nu geldt, hoeft niets uit te leggen (docs/controles/werking-site.md, B4).
  const strenger = w.soort === 'niveau' && w.naar > dossier.niveau.geldend;
  const reden = strenger ? tekstVan(w.reden) : controleerReden(w.reden);
  if (w.soort !== 'intrekken' && !strenger && !REDENSOORTEN.includes(w.redenSoort)) throw new KernFout('reden-verplicht', 'Kies de soort reden: tenderspecifiek of fout-in-systeem.');
  const uit = kopie(dossier);
  const nieuw = { id: 'w' + (uit.wijzigingen.length + 1), soort: w.soort, redenSoort: REDENSOORTEN.includes(w.redenSoort) ? w.redenSoort : 'tenderspecifiek',
    reden, door: wie, status: 'geldt', zaakId: null };
  let tekst;

  if (w.soort === 'toevoegen') {
    nieuw.eis = controleerNieuweEis(w.eis, 'eis-ongeldig', 'Een nieuwe eis heeft een titel en minstens één lid met tekst nodig.');
    nieuw.status = 'wacht-op-kantoor';
    tekst = 'Eis toegevoegd: ' + nieuw.eis.titel + '.';
  } else if (w.soort === 'weghalen') {
    const e = uit.eisen.find((x) => x.id === w.eisId);
    if (!e || e.status !== 'gekozen') throw new KernFout('eis-onbekend', 'Deze eis staat niet in de gekozen set: ' + w.eisId);
    if (e.wettelijk) throw new KernFout('eis-wettelijk', 'Een wettelijke minimumeis kan niet worden weggehaald.');
    if (e.herkomst === 'toegevoegd') throw new KernFout('eis-onbekend', 'Een toegevoegde eis haalt u weg door de toevoeging in te trekken (wijziging ' + e.wijzigingId + ').');
    const loopt = uit.wijzigingen.find((x) => x.soort === 'weghalen' && x.eisId === e.id && x.status === 'wacht-op-kantoor');
    if (loopt) throw new KernFout('al-aangevraagd', 'Het weghalen van deze eis wacht al op het Kantoor (wijziging ' + loopt.id + ').');
    nieuw.eisId = e.id;
    if (e.regel === 'R-KERN') nieuw.status = 'wacht-op-kantoor';
    tekst = 'Eis weggehaald: ' + e.titel + (nieuw.status === 'wacht-op-kantoor' ? ' (kern-eis: blijft staan tot het Kantoor akkoord geeft).' : '.');
  } else if (w.soort === 'niveau') {
    const eisNiveau = uit.niveau.eis;
    if (![2, 3, 4].includes(w.naar) || w.naar === eisNiveau) throw new KernFout('niveau-ongeldig', 'Kies niveau 2, 3 of 4, anders dan het niveau volgens de regels (' + eisNiveau + ').');
    uit.wijzigingen.filter((x) => x.soort === 'niveau' && teltMee(x)).forEach((x) => { x.status = 'ingetrokken'; });   // één niveauwijziging tegelijk
    nieuw.naar = w.naar;
    nieuw.van = eisNiveau;
    if (w.naar < eisNiveau) nieuw.status = 'wacht-op-kantoor';
    tekst = 'Niveau ' + w.naar + ' gevraagd in plaats van ' + eisNiveau + (w.naar < eisNiveau ? ' (lager: wacht op het Kantoor).' : ' (hoger: geldt direct).');
  } else {
    const doel = uit.wijzigingen.find((x) => x.id === w.wijzigingId);
    if (!doel || doel.soort === 'intrekken' || doel.status === 'ingetrokken') throw new KernFout('wijziging-onbekend', 'Deze wijziging bestaat niet of is al ingetrokken: ' + w.wijzigingId);
    if (doel.status === 'goedgekeurd' || doel.status === 'afgewezen') throw new KernFout('al-besloten', 'Het Kantoor heeft over deze wijziging al besloten.');
    doel.status = 'ingetrokken';
    nieuw.wijzigingId = doel.id;
    tekst = 'Wijziging ' + doel.id + ' ingetrokken.';
  }

  uit.wijzigingen.push(nieuw);
  log(uit, wie.rol, wie.wie, wie.wanneer, 'wijziging', tekst, reden);
  return herbereken(bundel, reken, uit);
}

// ------------------------------------------------------------------------------------- opslaan en laden

/** JSON met de sleutels op alfabet: gelijke inhoud geeft gelijke tekst, hoe het object ook is opgebouwd. */
export function canoniek(x) {
  return JSON.stringify(x, (k, v) => (isObject(v) ? Object.fromEntries(Object.keys(v).sort().map((s) => [s, v[s]])) : v));
}

export function bewaar(dossier) {
  return canoniek(dossier);
}

// De vorm van een dossier (typen.js), veld voor veld. Elke controle krijgt de waarde en haar plaats.
function onleesbaar(pad, verwacht) {
  return new KernFout('dossier-onleesbaar', 'Dit dossier is niet leesbaar: veld ' + pad + ' moet ' + verwacht + ' zijn.', { veld: pad });
}
const soort = (verwacht, goed) => (v, pad) => { if (!goed(v)) throw onleesbaar(pad, verwacht); };
const T = soort('tekst', (v) => typeof v === 'string');
const G = soort('een getal', (v) => typeof v === 'number');
const B = soort('waar of onwaar', (v) => typeof v === 'boolean');
const keuze = (...w) => soort('een van ' + w.join(', '), (v) => w.includes(v));
const ofNull = (c) => (v, pad) => { if (v !== null) c(v, pad); };
const lijst = (c) => (v, pad) => {
  if (!Array.isArray(v)) throw onleesbaar(pad, 'een lijst');
  v.forEach((x, i) => c(x, pad + '[' + i + ']'));
};
const kaart = (c) => (v, pad) => {
  if (!isObject(v)) throw onleesbaar(pad, 'een object');
  Object.entries(v).forEach(([k, x]) => c(x, pad + '.' + k));
};
const vorm = (verplicht, mag = {}) => (v, pad) => {
  if (!isObject(v)) throw onleesbaar(pad || '(het hele dossier)', 'een object');
  const op = (k) => (pad ? pad + '.' : '') + k;
  Object.entries(verplicht).forEach(([k, c]) => c(v[k], op(k)));
  Object.entries(mag).filter(([k]) => eigen(v, k)).forEach(([k, c]) => c(v[k], op(k)));
};

const OBJECT = (v, pad) => { if (!isObject(v)) throw onleesbaar(pad, 'een object'); };
const NIVEAU = keuze(2, 3, 4), KLASSE = keuze(1, 2, 3, 4), ERNST = keuze('info', 'let-op', 'blokkeert');
const ANTWOORD = keuze(...ANTWOORDEN), TEKSTEN = lijst(T), TEKST_OF_NIETS = ofNull(T);
const DOOR = vorm({ wie: T, rol: keuze('ambtenaar', 'jurist', 'kantoor'), wanneer: T }, { functie: T });
const NIEUWE_EIS = vorm({ titel: T, tekst: TEKSTEN, hoofdstuk: T, bron: T }, { vorm: keuze(...VORMEN), tendersoorten: TEKSTEN, niveaus: lijst(NIVEAU) });
const BRONVERWIJZING = vorm({ id: T, titel: T, soort: T, plaats: T });
const ZEKERHEID = vorm({ procent: G, regel: T, uitleg: T });
const PLEK = vorm({ id: T, lid: G, label: T, grootheid: TEKST_OF_NIETS, status: keuze('open', 'voorgesteld', 'akkoord', 'eigen-waarde', 'afgewezen'),
  waarde: TEKST_OF_NIETS, citaat: TEKST_OF_NIETS, bron: ofNull(BRONVERWIJZING), zekerheid: ofNull(ZEKERHEID),
  alternatieven: lijst(vorm({ waarde: T, citaat: T, bron: BRONVERWIJZING, zekerheid: ZEKERHEID })),
  oordeel: ofNull(vorm({ oordeel: keuze('akkoord', 'eigen-waarde', 'afgewezen'), reden: T, door: DOOR })) }, { onvolledig: T });
const EIS = vorm({ id: T, titel: T, tekst: TEKSTEN, hoofdstuk: T, soort: keuze('artikel', 'bijlage'), vorm: keuze(...VORMEN), bron: T, wettelijk: B,
  herkomst: keuze('bibliotheek', 'toegevoegd'), status: keuze('gekozen', 'afgevallen'), regel: T, reden: T, wijzigingId: TEKST_OF_NIETS,
  openVragen: TEKSTEN, plekken: lijst(PLEK),
  signalen: lijst(vorm({ van: keuze('taalmodel', 'wetwacht', 'regel'), soort: T, tekst: T }, { sterkte: G, plekId: T })),
  rechtmatigheid: vorm({ status: keuze('rechtmatig', 'niet-beoordeeld', 'bij-kantoor', 'afgewezen'), zaakId: TEKST_OF_NIETS, sinds: TEKST_OF_NIETS, toelichting: T }) },
  { bronOpenbaar: B });
const INVOERVELD = vorm({ veld: T, antwoord: T, label: T }, { as: T });
const DOSSIER = vorm({
  vorm: keuze(1), id: T, bundel: T, status: keuze('concept', 'definitief'),
  invoer: vorm({ naam: T, organisatie: T, organisatieSoort: keuze(...ORGANISATIES), tendersoort: TEKST_OF_NIETS, omschrijving: T,
    gegevens: kaart(ANTWOORD),
    scope: vorm({ leveringsmodel: TEKSTEN, applicaties: ofNull(G), toegangLeverancier: ANTWOORD, toegangOnderbouwing: T }),
    voorwaarden: kaart(vorm({ antwoord: ANTWOORD, onderbouwing: T })) }, { extraTendersoorten: TEKSTEN }),
  niveau: vorm({ K: KLASSE, D: KLASSE, eis: NIVEAU, streef: NIVEAU, geldend: NIVEAU,
    stappen: lijst(vorm({ stap: T, regel: T, uitkomst: T, reden: T, bron: T }, { uitleg: T, invoer: lijst(INVOERVELD) })),
    meldingen: lijst(vorm({ code: T, ernst: ERNST, tekst: T }, { veld: T, kanVeranderen: vorm({ niveau: B, eisen: ofNull(B) }) })),
    uitleg: TEKSTEN, bepalend: keuze('K', 'D', 'beide', 'vloer', 'verzwaring', 'wettelijk-minimum', 'onbekend') },
  { bepaaldDoor: lijst(INVOERVELD), voorlopig: B }),
  eisen: lijst(EIS),
  wijzigingen: lijst(vorm({ id: T, soort: keuze('toevoegen', 'weghalen', 'niveau', 'intrekken'), redenSoort: keuze(...REDENSOORTEN), reden: T, door: DOOR,
    status: keuze('geldt', 'wacht-op-kantoor', 'goedgekeurd', 'afgewezen', 'ingetrokken'), zaakId: TEKST_OF_NIETS },
  { eisId: T, eis: NIEUWE_EIS, naar: NIVEAU, van: NIVEAU, wijzigingId: T })),
  bibliotheekstand: kaart(vorm({ status: keuze('rechtmatig', 'afgewezen', 'vervallen'), zaakId: T, sinds: T, eis: ofNull(NIEUWE_EIS) })),
  logboek: lijst(vorm({ wanneer: T, wie: keuze('regel', 'ambtenaar', 'jurist', 'kantoor', 'taalmodel'), naam: T, actie: T, tekst: T }, { reden: T })),
  poort: vorm({ mag: B, redenen: lijst(vorm({ code: T, blokkeert: B, tekst: T, eisIds: TEKSTEN }, { wie: keuze('ambtenaar', 'kantoor'), details: OBJECT })) }, { aanZet: keuze('ambtenaar', 'kantoor', 'niemand') }),
}, {
  kantoorvragen: lijst(vorm({ zaakId: T, wijzigingId: TEKST_OF_NIETS, vraag: T, door: DOOR })),
});

export function laad(tekst) {
  let d;
  try { d = JSON.parse(tekst); } catch (e) { throw new KernFout('dossier-onleesbaar', 'Dit is geen leesbaar dossier (geen geldige JSON).'); }
  if (isObject(d) && d.vorm !== 1) throw new KernFout('vorm-onbekend', 'Dit dossier heeft een onbekende vorm: ' + d.vorm);
  DOSSIER(d, '');
  return d;
}
