// Voorlopige uitvoering van het oppervlak uit index.js, bovenop de bestaande logica van de site
// (globalThis.CS uit site/js: matrix, selectie, herkenning, tendersoorten). Bedoeld om vandaag al tegen
// echte uitkomsten te bouwen; de echte kern (index.js) vervangt dit bestand functie voor functie.
//
// Wat hier uit de oude logica komt: K, D en het niveau (CS.matrix), de keuze van eisen (CS.selectie),
// de herkenning van de tendersoort (CS.herkenning), de eisteksten (CS.selectieregels).
// Wat hier eenvoudig en in het geheugen is, omdat de oude logica het niet kan: 'weet-ik-niet' als
// antwoord, wijzigingen met reden, het Kantoor als wachtrij, de poort, het document, en het vullen van
// open plekken (zoekt op eenheid en trefwoorden; de echte versie gebruikt de meetregels uit systeem/).
// Word-export zit er niet in: `exporteer(document, 'docx')` weigert met een duidelijke melding.
//
// Laden: Node via voorlopig-node.js; de browser via dist/kern.js (zie ONTWERP.md).
// Concept, opgesteld met hulp van AI; geen juridisch advies.

import { KernFout } from './fout.js';

export { KernFout };

/** @typedef {import('./typen.js').Invoer} Invoer */
/** @typedef {import('./typen.js').Dossier} Dossier */
/** @typedef {import('./typen.js').Eis} Eis */
/** @typedef {import('./typen.js').Kantoor} Kantoor */

const BUNDEL = 'voorlopig-2026-12-10';
const ANTWOORDEN = ['ja', 'nee', 'weet-ik-niet'];
const ROLLEN = ['ambtenaar', 'jurist', 'kantoor'];
const REDENSOORTEN = ['tenderspecifiek', 'fout-in-systeem'];
const BRON_MATRIX = 'seal-formule/matrix-k-d.yaml';
const BRON_SOORT = 'seal-formule/kd-per-soort.yaml';

// ------------------------------------------------------------------------------------- hulp

function CS() {
  const cs = globalThis.CS;
  if (!cs || !cs.matrix || !cs.matrixRegels || !cs.selectie || !cs.selectieregels) {
    throw new KernFout('oude-logica-ontbreekt', 'De voorlopige kern heeft de scripts uit site/js nodig (globalThis.CS). Laad kern/dist/kern.js of kern/voorlopig-node.js.');
  }
  return cs;
}
function kopie(x) { return JSON.parse(JSON.stringify(x)); }
function eigen(o, k) { return !!o && Object.prototype.hasOwnProperty.call(o, k); }
function tekstVan(x) { return typeof x === 'string' ? x.trim() : ''; }

function controleerDoor(door) {
  if (!door || !tekstVan(door.wie) || ROLLEN.indexOf(door.rol) < 0 || !tekstVan(door.wanneer)) {
    throw new KernFout('door-ongeldig', 'Geef op wie dit doet: naam, rol (ambtenaar, jurist of kantoor) en tijdstip.');
  }
  const uit = { wie: door.wie.trim(), rol: door.rol, wanneer: door.wanneer };
  if (tekstVan(door.functie)) uit.functie = door.functie.trim();
  return uit;
}
function controleerReden(reden) {
  if (tekstVan(reden).length < 10) throw new KernFout('reden-verplicht', 'Geef een reden van minstens tien tekens.');
  return reden.trim();
}
function nietDefinitief(dossier) {
  if (dossier.status === 'definitief') throw new KernFout('dossier-definitief', 'Dit dossier is definitief en kan niet meer worden gewijzigd.');
}
function log(dossier, wie, naam, wanneer, actie, tekst, reden) {
  const regel = { wanneer, wie, naam: naam || '', actie, tekst };
  if (reden) regel.reden = reden;
  dossier.logboek.push(regel);
}

// ------------------------------------------------------------------------------------- naslag

// De zes gegevenssoorten van de eenvoudige site, met de trefwoorden waarmee stelVoor ze herkent.
const GEGEVENS = [
  { id: 'openbaar', naam: 'Alleen openbare gegevens', voorbeeld: 'open data, kaarten, gepubliceerde besluiten',
    woorden: /\b(open data|openbare (?:gegevens|stukken|informatie)|gepubliceerd|kaartlagen?)\b/g },
  { id: 'persoonsgegevens', naam: 'Gegevens over mensen', voorbeeld: 'namen, adressen, e-mail, dossiers van inwoners of medewerkers',
    woorden: /\b(inwoners?|burgers?|klanten?|client(?:en)?|leerlingen?|medewerkers?|personeel|persoonsgegevens|naam|namen|adres(?:sen)?|e-?mail|dossiers?|aanvragers?)\b/g },
  { id: 'identificatienummer', naam: 'BSN of een ander persoonsnummer', voorbeeld: 'burgerservicenummer, BRP, DigiD',
    woorden: /\b(bsn|burgerservicenummer|brp|basisregistratie personen|digid|persoonsnummer|v-nummer)\b/g },
  { id: 'bijzonder', naam: 'Gevoelige gegevens over mensen', voorbeeld: 'gezondheid, jeugdzorg, schulden, strafrecht, geloof',
    woorden: /\b(gezondheid|medisch\w*|zorg\w*|jeugd\w*|ggd|patient\w*|strafrecht\w*|strafbla\w*|politie|justitie\w*|schuld\w*|religie|geloof|etnisch\w*|biometri\w*|vingerafdruk\w*|wmo)\b/g },
  { id: 'levensgevaar', naam: 'Gegevens waardoor iemand in gevaar kan komen', voorbeeld: 'afgeschermde adressen, getuigen, meldingen van huiselijk geweld',
    woorden: /\b(afgeschermd\w*|geheim adres|getuigen\w*|veilig thuis|huiselijk geweld|kindermishandeling|bedreigd\w*)\b/g },
  { id: 'staatsgeheim', naam: 'Staatsgeheim of gerubriceerd', voorbeeld: 'stukken met een rubricering',
    woorden: /\b(staatsgeheim\w*|gerubriceerd\w*|rubricering|stg geheim|zeer geheim)\b/g },
];
const NIVEAUNAMEN = {
  2: 'De gegevens en het beheer vallen onder Europees recht. Een partij van buiten Europa kan de dienst niet volledig beheersen.',
  3: 'Gegevens, sleutels en beheer zijn in Europese handen. Een buitenlandse overheid kan de leverancier niet dwingen om erbij te komen of de dienst uit te zetten.',
  4: 'De dienst staat volledig onder Europese zeggenschap, ook de techniek en de keten van leveranciers.',
};
// Voorbeelden om mee te beginnen. De invoer is een aanname van het team, geen uitkomst van een echte aanbesteding.
const VOORBEELDEN = [
  { id: 'zaaksysteem', titel: 'Zaaksysteem voor een gemeente (SaaS)', invoer: {
    naam: 'Zaaksysteem', organisatie: 'Gemeente Voorbeeld', organisatieSoort: 'gemeente', tendersoort: 'ict-zaak',
    omschrijving: 'Een zaaksysteem als dienst voor alle afdelingen, met dossiers van inwoners en BSN.',
    gegevens: { openbaar: 'nee', persoonsgegevens: 'ja', identificatienummer: 'ja', bijzonder: 'nee', levensgevaar: 'nee', staatsgeheim: 'nee' },
    scope: { leveringsmodel: ['saas'], applicaties: 1, toegangLeverancier: 'ja', toegangOnderbouwing: '' }, voorwaarden: {} } },
  { id: 'bag', titel: 'BAG-module voor vier gemeenten (SaaS, vooral openbare gegevens)', invoer: {
    naam: 'BAG-applicatie', organisatie: 'Gemeente Purmerend', organisatieSoort: 'gemeente', tendersoort: 'ict-saas',
    omschrijving: 'Een module voor de basisregistratie adressen en gebouwen, voor vier gemeenten samen.',
    gegevens: { openbaar: 'ja', persoonsgegevens: 'ja', identificatienummer: 'nee', bijzonder: 'nee', levensgevaar: 'nee', staatsgeheim: 'nee' },
    scope: { leveringsmodel: ['saas'], applicaties: 1, toegangLeverancier: 'ja', toegangOnderbouwing: '' }, voorwaarden: {} } },
  { id: 'forensisch', titel: 'Applicatie forensische geneeskunde (GGD, bijzondere persoonsgegevens)', invoer: {
    naam: 'Applicatie forensische geneeskunde', organisatie: 'GGD Voorbeeld', organisatieSoort: 'samenwerking', tendersoort: 'soc-ggd',
    omschrijving: 'Vervanging van één applicatie voor forensische geneeskunde, gebruikt door meerdere GGD\'en.',
    gegevens: { openbaar: 'nee', persoonsgegevens: 'ja', identificatienummer: 'ja', bijzonder: 'ja', levensgevaar: 'nee', staatsgeheim: 'nee' },
    scope: { leveringsmodel: ['saas'], applicaties: 1, toegangLeverancier: 'ja', toegangOnderbouwing: '' }, voorwaarden: {} } },
];

function dVanGegevens(id) { const d = CS().matrixRegels.d_per_gegevenssoort || {}; return eigen(d, id) ? d[id] : null; }
function soortBekend(id) { return typeof id === 'string' && eigen(CS().matrixRegels.soorten, id); }
function bibliotheek() { return CS().selectieregels.eisen; }

// Open vragen bij wettelijke voorwaarden: de voorwaarden die de selectie niet zelf uit de gegevens afleidt.
function voorwaardenLijst() {
  const afgeleid = CS().selectieregels.selectie.voorwaarden_afgeleid || {}, gezien = {}, uit = [];
  bibliotheek().forEach((e) => {
    const c = e.wettelijk && e.wettelijk.voorwaarde;
    if (!c || eigen(afgeleid, c) || gezien[c]) return;
    gezien[c] = true;
    uit.push({ id: c, vraag: e.wettelijk.voorwaardetekst || ('Geldt de voorwaarde "' + c + '"?') });
  });
  return uit;
}

export function naslag() {
  const cs = CS(), tabel = cs.matrix.tabel();
  const namenK = {}, namenD = {};
  tabel.rijen.forEach((r) => { namenK[r.k] = r.label; });
  tabel.kolommen.forEach((k) => { namenD[k.d] = k.label; });
  return {
    bundel: BUNDEL,
    tendersoorten: cs.tendersoorten.filter((t) => soortBekend(t.id)).map((t) => {
      const m = cs.matrix.voorstel({ tender: t.id, datasoorten: [] });
      return { id: t.id, naam: t.label, groep: t.groep, K: m.K, D: m.D };
    }),
    gegevenssoorten: GEGEVENS.map((g) => ({ id: g.id, naam: g.naam, voorbeeld: g.voorbeeld, D: dVanGegevens(g.id) })),
    scopes: Object.keys(cs.selectie.scopes()).map((id) => ({ id, naam: cs.selectie.scopes()[id].omschrijving })),
    voorwaarden: voorwaardenLijst(),
    matrix: tabel.rijen.map((r) => ({ k: r.k, naam: r.label, cellen: r.cellen })),
    namen: { k: namenK, d: namenD, niveau: kopie(NIVEAUNAMEN) },
    eisen: bibliotheek().map((e) => ({ id: e.id, titel: e.titel, hoofdstuk: e.hoofdstuk })),
    voorbeelden: kopie(VOORBEELDEN),
  };
}

// Richtlijnen in vrije tekst die botsen met een eis. Alleen een melding; de eisen van het niveau gaan voor.
const BOTSINGEN = [
  { woorden: /\b(buiten de (?:eu|europese unie)|verenigde staten|amerika\w*|\bvs\b|azure|aws|google cloud)\b/g,
    tekst: 'gaat over opslag of beheer buiten de Europese Unie. De eisen van het SEAL-niveau gaan voor.' },
  { woorden: /\b(geen exit|zonder exit\w*|geen overstap\w*)\b/g,
    tekst: 'sluit een exit uit. U moet altijd kunnen overstappen; de exit-eisen gaan voor.' },
];
function zonderAccenten(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
function treffers(re, tekst) { const uit = []; tekst.replace(re, (m) => { if (uit.indexOf(m) < 0) uit.push(m); return m; }); return uit; }

export function stelVoor(omschrijving) {
  const cs = CS(), tekst = zonderAccenten(omschrijving);
  const uit = { tendersoorten: [], gegevens: {}, meldingen: [] };
  if (!tekst.trim()) return uit;
  let t = null;
  try { t = cs.herkenning ? cs.herkenning.tender(String(omschrijving)) : null; } catch (e) { t = null; }
  if (t && soortBekend(t.id)) uit.tendersoorten.push({ id: t.id, naam: t.label, woorden: [] });
  GEGEVENS.forEach((g) => { const w = treffers(g.woorden, tekst); if (w.length) uit.gegevens[g.id] = w; });
  BOTSINGEN.forEach((b) => {
    const w = treffers(b.woorden, tekst);
    if (w.length) uit.meldingen.push({ code: 'richtlijn-botst', ernst: 'let-op', veld: 'omschrijving', tekst: 'Uw omschrijving noemt "' + w.join('", "') + '": dat ' + b.tekst });
  });
  return uit;
}

// ------------------------------------------------------------------------------------- invoer

function legeInvoer() {
  return { naam: '', organisatie: '', organisatieSoort: 'onbekend', tendersoort: null, omschrijving: '', gegevens: {},
    scope: { leveringsmodel: [], applicaties: null, toegangLeverancier: 'weet-ik-niet', toegangOnderbouwing: '' }, voorwaarden: {} };
}
function ongeldig(tekst) { return new KernFout('invoer-ongeldig', tekst); }

// Voegt een deel van de invoer samen met de bestaande invoer en controleert elke waarde.
function voegInvoerSamen(basis, deel) {
  const uit = kopie(basis), d = deel || {};
  ['naam', 'organisatie', 'omschrijving'].forEach((k) => {
    if (eigen(d, k)) { if (typeof d[k] !== 'string') throw ongeldig('Het veld ' + k + ' moet tekst zijn.'); uit[k] = d[k]; }
  });
  if (eigen(d, 'organisatieSoort')) {
    if (['gemeente', 'provincie', 'waterschap', 'rijk', 'samenwerking', 'onbekend'].indexOf(d.organisatieSoort) < 0) throw ongeldig('Onbekende soort organisatie: ' + d.organisatieSoort);
    uit.organisatieSoort = d.organisatieSoort;
  }
  if (eigen(d, 'tendersoort')) {
    if (d.tendersoort !== null && d.tendersoort !== 'weet-ik-niet' && !soortBekend(d.tendersoort)) throw ongeldig('Onbekende tendersoort: ' + d.tendersoort);
    uit.tendersoort = d.tendersoort;
  }
  if (eigen(d, 'gegevens')) {
    Object.keys(d.gegevens || {}).forEach((id) => {
      if (!GEGEVENS.some((g) => g.id === id)) throw ongeldig('Onbekende gegevenssoort: ' + id);
      if (ANTWOORDEN.indexOf(d.gegevens[id]) < 0) throw ongeldig('Het antwoord bij ' + id + ' moet ja, nee of weet-ik-niet zijn.');
      uit.gegevens[id] = d.gegevens[id];
    });
  }
  if (eigen(d, 'scope')) {
    const s = d.scope || {};
    if (eigen(s, 'leveringsmodel')) {
      const bekend = CS().selectie.scopes();
      if (!Array.isArray(s.leveringsmodel)) throw ongeldig('Het leveringsmodel moet een lijst zijn.');
      s.leveringsmodel.forEach((x) => { if (!eigen(bekend, x)) throw ongeldig('Onbekend leveringsmodel: ' + x); });
      uit.scope.leveringsmodel = s.leveringsmodel.slice();
    }
    if (eigen(s, 'applicaties')) {
      if (s.applicaties !== null && !(Number.isInteger(s.applicaties) && s.applicaties > 0)) throw ongeldig('Het aantal applicaties moet een heel getal boven nul zijn, of leeg.');
      uit.scope.applicaties = s.applicaties;
    }
    if (eigen(s, 'toegangLeverancier')) {
      if (ANTWOORDEN.indexOf(s.toegangLeverancier) < 0) throw ongeldig('Toegang van de leverancier moet ja, nee of weet-ik-niet zijn.');
      uit.scope.toegangLeverancier = s.toegangLeverancier;
    }
    if (eigen(s, 'toegangOnderbouwing')) uit.scope.toegangOnderbouwing = String(s.toegangOnderbouwing || '');
  }
  if (eigen(d, 'voorwaarden')) {
    Object.keys(d.voorwaarden || {}).forEach((id) => {
      const v = d.voorwaarden[id] || {};
      if (ANTWOORDEN.indexOf(v.antwoord) < 0) throw ongeldig('Het antwoord bij voorwaarde ' + id + ' moet ja, nee of weet-ik-niet zijn.');
      uit.voorwaarden[id] = { antwoord: v.antwoord, onderbouwing: String(v.onderbouwing || '') };
    });
  }
  return uit;
}

function antwoord(invoer, id) { const a = (invoer.gegevens || {})[id]; return ANTWOORDEN.indexOf(a) >= 0 ? a : 'weet-ik-niet'; }

// ------------------------------------------------------------------------------------- niveau

function stapVan(tekst, tendersoort) {
  const m = /^([A-Za-z0-9-]+): ([\s\S]*)$/.exec(tekst);
  if (m && /^K-/.test(m[1])) return { stap: 'K', regel: m[1], uitkomst: '', reden: m[2], bron: BRON_MATRIX + ', regel ' + m[1] };
  if (m && m[1] === 'D-SOORT') return { stap: 'D', regel: 'D-SOORT', uitkomst: '', reden: m[2], bron: BRON_SOORT + (tendersoort ? ', ' + tendersoort : '') };
  if (m && /^D-/.test(m[1])) return { stap: 'D', regel: m[1], uitkomst: '', reden: m[2], bron: BRON_MATRIX + ', d_per_gegevenssoort' };
  const cel = /^Matrix K(\d) x D(\d): eis (\d)/.exec(tekst);
  if (cel) return { stap: 'cel', regel: 'CEL-K' + cel[1] + '-D' + cel[2], uitkomst: 'eis ' + cel[3], reden: tekst, bron: BRON_MATRIX + ', matrix' };
  if (/streef/i.test(tekst)) return { stap: 'streef', regel: 'STREEF', uitkomst: '', reden: tekst, bron: BRON_MATRIX };
  if (/ondergrens|vloer/i.test(tekst)) return { stap: 'vloer', regel: 'VLOER', uitkomst: '', reden: tekst, bron: BRON_MATRIX + ', vloer' };
  return { stap: 'verzwaring', regel: 'VERZWARING', uitkomst: '', reden: tekst, bron: BRON_MATRIX };
}

export function bepaalNiveau(invoer) {
  const cs = CS(), inv = voegInvoerSamen(legeInvoer(), invoer);
  const bekend = soortBekend(inv.tendersoort);
  const meldingen = [], ja = [], onbekend = [];
  GEGEVENS.forEach((g) => {
    const a = antwoord(inv, g.id);
    if (a === 'ja') ja.push(g.id);
    if (a === 'weet-ik-niet') onbekend.push(g.id);
  });
  // 'weet-ik-niet' rekent met de hoogste waarde die het antwoord kan opleveren: alsof de gegevenssoort erin zit.
  const m = cs.matrix.voorstel({ tender: bekend ? inv.tendersoort : null, datasoorten: ja.concat(onbekend) });
  const stappen = m.redenen.map((r) => stapVan(r, bekend ? inv.tendersoort : null));
  stappen.forEach((s) => { if (s.stap === 'K' && !s.uitkomst) s.uitkomst = 'K' + m.K; if (s.stap === 'D' && !s.uitkomst) s.uitkomst = 'D' + m.D; if (s.stap === 'streef') s.uitkomst = 'streef ' + m.streef; });
  if (!bekend) {
    meldingen.push({ code: 'tendersoort-onbekend', ernst: 'blokkeert', veld: 'tendersoort',
      tekst: 'De tendersoort is niet bekend. Wij rekenen voorlopig met de hoogste kritikaliteit (K4). Kies een tendersoort om het niveau vast te stellen.' });
  }
  onbekend.forEach((id) => {
    const g = GEGEVENS.filter((x) => x.id === id)[0];
    meldingen.push({ code: 'gegevens-onbekend', ernst: 'blokkeert', veld: 'gegevens.' + id,
      tekst: 'Niet bekend: "' + g.naam + '". Wij rekenen voorlopig alsof deze gegevens erin zitten (D' + dVanGegevens(id) + '). Zoek het uit en antwoord ja of nee.' });
  });
  if (onbekend.length) {
    stappen.push({ stap: 'onbekend', regel: 'D-TWIJFEL', uitkomst: 'D' + m.D, bron: BRON_MATRIX + ', regel D-TWIJFEL',
      reden: 'Bij ' + onbekend.length + ' gegevenssoort(en) is het antwoord "weet ik niet"; die tellen voorlopig mee alsof ze erin zitten.' });
  }
  if (antwoord(inv, 'openbaar') === 'ja' && ja.length > 1) {
    meldingen.push({ code: 'gegevens-tegenstrijdig', ernst: 'let-op', veld: 'gegevens.openbaar',
      tekst: 'U koos "alleen openbare gegevens" en ook andere gegevens. De zwaarste soort telt.' });
  }
  if (!inv.scope.leveringsmodel.length) meldingen.push({ code: 'scope-onbekend', ernst: 'let-op', veld: 'scope.leveringsmodel', tekst: 'Het leveringsmodel is niet gekozen; er vallen geen eisen af op scope.' });
  if (inv.scope.applicaties == null) meldingen.push({ code: 'omvang-onbekend', ernst: 'info', veld: 'scope.applicaties', tekst: 'Het aantal applicaties is niet opgegeven; er vallen geen eisen af op omvang.' });
  stelVoor(inv.omschrijving).meldingen.forEach((x) => meldingen.push(x));

  // Draagt een 'weet-ik-niet' de uitkomst? Vergelijk met de uitkomst als alle onbekende antwoorden 'nee' waren.
  let bepalend = m.bepalend === 'atlas' ? 'verzwaring' : m.bepalend;
  if (!bekend) bepalend = 'onbekend';
  else if (onbekend.length && cs.matrix.voorstel({ tender: inv.tendersoort, datasoorten: ja }).eis < m.eis) bepalend = 'onbekend';
  const uitleg = m.uitleg.slice();
  if (onbekend.length && uitleg.length < 4) uitleg.push('Niet alle gegevens zijn bekend; daarom rekenen wij voorlopig met het strengste.');
  return { K: m.K, D: m.D, eis: m.eis, streef: m.streef, geldend: m.eis, stappen, meldingen, uitleg: uitleg.slice(0, 4), bepalend };
}

// ------------------------------------------------------------------------------------- eisen

const PLEK = /\[INVULLEN:\s*([^\]]*)\]/g;

function plekkenVan(eisId, leden) {
  const uit = [];
  leden.forEach((lid, i) => {
    String(lid).replace(PLEK, (heel, label) => {
      uit.push({ id: eisId + '#' + (uit.length + 1), lid: i, label: label.trim(), grootheid: null, status: 'open', waarde: null, citaat: null,
        bron: null, zekerheid: null, alternatieven: [], oordeel: null });
      return heel;
    });
  });
  return uit;
}
function vulVariabelen(tekst, invoer, niveau) {
  const w = { opdrachtgever: tekstVan(invoer.organisatie) || 'Opdrachtgever', aankoop: tekstVan(invoer.naam) || 'de opdracht',
    niveau: 'SEAL-' + niveau, niveaunaam: 'SEAL-' + niveau,
    gegevens: GEGEVENS.filter((g) => antwoord(invoer, g.id) !== 'nee').map((g) => g.naam.toLowerCase()).join(', ') || 'de gegevens van de opdrachtgever' };
  return String(tekst).replace(/\{\{\s*(\w+)\s*\}\}/g, (m, k) => (eigen(w, k) ? w[k] : m));
}
function rechtmatigheidVan(stand, eisId) {
  const s = stand && stand[eisId];
  if (s && s.status === 'rechtmatig') return { status: 'rechtmatig', zaakId: s.zaakId, sinds: s.sinds, toelichting: 'Het Kantoor heeft deze eis rechtmatig verklaard.' };
  if (s && s.status === 'afgewezen') return { status: 'afgewezen', zaakId: s.zaakId, sinds: s.sinds, toelichting: 'Het Kantoor heeft deze eis afgewezen.' };
  return { status: 'niet-beoordeeld', zaakId: null, sinds: null, toelichting: 'Het Kantoor heeft deze eis nog niet beoordeeld.' };
}
function eisUitBibliotheek(e, invoer, niveau, stand) {
  const vervangen = stand && stand[e.id] && stand[e.id].eis;   // het Kantoor stelde een nieuwe tekst vast
  const leden = (vervangen ? vervangen.tekst : e.tekst).map((t) => vulVariabelen(t, invoer, niveau));
  return { id: e.id, titel: vervangen ? vervangen.titel : e.titel, tekst: leden, hoofdstuk: e.hoofdstuk, soort: e.soort, vorm: e.vorm,
    bron: vervangen && vervangen.bron ? vervangen.bron : e.bron, wettelijk: !!(e.wettelijk && e.wettelijk.altijd), herkomst: 'bibliotheek',
    status: 'gekozen', regel: '', reden: '', wijzigingId: null, openVragen: [], plekken: plekkenVan(e.id, leden), signalen: [],
    rechtmatigheid: rechtmatigheidVan(stand, e.id) };
}
function eisUitNieuw(id, nieuw, invoer, niveau) {
  const leden = (nieuw.tekst || []).map((t) => vulVariabelen(t, invoer, niveau));
  return { id, titel: nieuw.titel, tekst: leden, hoofdstuk: nieuw.hoofdstuk || 'Specifiek voor deze tendersoort', soort: 'artikel', vorm: nieuw.vorm || 'contract',
    bron: nieuw.bron || '', wettelijk: false, herkomst: 'toegevoegd', status: 'gekozen', regel: 'wijziging', reden: '', wijzigingId: null, openVragen: [],
    plekken: plekkenVan(id, leden), signalen: [], rechtmatigheid: { status: 'niet-beoordeeld', zaakId: null, sinds: null, toelichting: 'Toegevoegd; het Kantoor heeft deze eis nog niet beoordeeld.' } };
}

export function kiesEisen(invoer, niveau, bibliotheekstand) {
  const cs = CS(), inv = voegInvoerSamen(legeInvoer(), invoer), stand = bibliotheekstand || {};
  if ([2, 3, 4].indexOf(niveau) < 0) throw new KernFout('niveau-ongeldig', 'Het niveau moet 2, 3 of 4 zijn.');
  const bekendeDs = cs.selectieregels.selectie.datasoorten || [];
  const voorwaarden = {}, motivering = {};
  Object.keys(inv.voorwaarden).forEach((id) => {
    const v = inv.voorwaarden[id];
    if (v.antwoord === 'weet-ik-niet') return;      // niet beantwoord: de eis blijft staan met een open vraag
    voorwaarden[id] = v.antwoord === 'ja';
    motivering[id] = v.onderbouwing;
  });
  const r = cs.selectie.selecteer({
    niveau,
    tender: soortBekend(inv.tendersoort) ? [inv.tendersoort] : null,
    scope: inv.scope.leveringsmodel.length ? inv.scope.leveringsmodel : undefined,
    omvang: inv.scope.applicaties || undefined,
    datasoorten: GEGEVENS.filter((g) => antwoord(inv, g.id) !== 'nee' && bekendeDs.indexOf(g.id) >= 0).map((g) => g.id),
    voorwaarden, voorwaarden_motivering: motivering,
    toegang_leverancier: inv.scope.toegangLeverancier === 'nee' ? 'geen' : 'onbekend',
    toegang_bevestiging: inv.scope.toegangOnderbouwing,
  });
  const gekozen = {}, af = {};
  r.gekozen.forEach((g) => { gekozen[g.id] = g; });
  r.afvallers.forEach((a) => { af[a.id] = a; });
  const uit = bibliotheek().map((e) => {
    const eis = eisUitBibliotheek(e, inv, niveau, stand);
    const g = gekozen[e.id], a = af[e.id];
    if (g) {
      eis.regel = g.kern ? 'R-KERN' : (eis.wettelijk ? 'R-WETTELIJK' : 'R-GEKOZEN');
      eis.reden = (g.kern && g.kern_reden ? g.kern_reden + ' ' : '') + (e.reden || 'Geldt op dit niveau en voor deze scope.');
      if (g.open_vraag) eis.openVragen = [g.open_vraag];
    } else {
      eis.status = 'afgevallen'; eis.regel = a ? a.regel : 'R-NIVEAU'; eis.reden = a && a.reden ? a.reden : 'Geldt niet voor deze tender.';
    }
    if (stand[e.id] && stand[e.id].status === 'vervallen' && !eis.wettelijk) {
      eis.status = 'afgevallen'; eis.regel = 'R-KANTOOR'; eis.reden = 'Het Kantoor heeft deze eis voor iedereen laten vervallen (zaak ' + stand[e.id].zaakId + ').';
    }
    return eis;
  });
  // Eisen die het Kantoor voor iedereen toevoegde.
  Object.keys(stand).sort().forEach((id) => {
    const s = stand[id];
    if (!/^kantoor-/.test(id) || !s.eis || s.status !== 'rechtmatig') return;
    const eis = eisUitNieuw(id, s.eis, inv, niveau);
    eis.herkomst = 'bibliotheek'; eis.regel = 'R-KANTOOR'; eis.reden = 'Door het Kantoor toegevoegd aan de bibliotheek (zaak ' + s.zaakId + ').';
    eis.rechtmatigheid = rechtmatigheidVan(stand, id);
    uit.push(eis);
  });
  return uit;
}

// ------------------------------------------------------------------------------------- het dossier uitrekenen

function isLager(w, niveau) { return w.soort === 'niveau' && w.naar < niveau.eis; }
function telt(w) { return w.status === 'geldt' || w.status === 'goedgekeurd' || w.status === 'wacht-op-kantoor'; }

// Rekent niveau, eisen en poort uit de invoer, de wijzigingen en de bibliotheekstand. Wat de ambtenaar al
// over open plekken besloot en wat bij het Kantoor ligt, gaat mee van de vorige stand van de eisen.
function herbereken(dossier) {
  const vorige = {};
  (dossier.eisen || []).forEach((e) => { vorige[e.id] = e; });
  const niveau = bepaalNiveau(dossier.invoer);
  dossier.wijzigingen.filter((w) => w.soort === 'niveau' && telt(w)).forEach((w) => {
    if (w.naar > niveau.eis || (w.naar < niveau.eis && w.status === 'goedgekeurd')) {
      niveau.geldend = w.naar;
      niveau.stappen.push({ stap: 'wijziging', regel: w.id, uitkomst: 'geldend ' + w.naar, bron: 'dossier, wijziging ' + w.id,
        reden: (w.naar > niveau.eis ? 'Hoger gekozen door ' : 'Lager, goedgekeurd door het Kantoor, gevraagd door ') + w.door.wie + ': ' + w.reden });
    } else if (w.naar < niveau.eis) {
      niveau.geldend = niveau.eis;
      niveau.meldingen.push({ code: 'verlaging-wacht-op-kantoor', ernst: 'let-op', veld: 'niveau',
        tekst: 'U vroeg niveau ' + w.naar + ' in plaats van ' + niveau.eis + '. Tot het Kantoor beslist gelden de eisen van niveau ' + niveau.eis + '.' });
    }
  });
  niveau.streef = Math.max(niveau.streef, niveau.geldend);

  const stand = dossier.bibliotheekstand || {};
  const eisen = kiesEisen(dossier.invoer, niveau.geldend, stand);
  const opId = {};
  eisen.forEach((e) => { opId[e.id] = e; });
  dossier.wijzigingen.forEach((w) => {
    const nr = w.id.replace(/^w/, '');
    if (w.soort === 'toevoegen' && w.status !== 'ingetrokken') {
      if (w.zaakId && stand['kantoor-' + w.zaakId]) return;       // staat nu in de bibliotheek, komt daar vandaan
      const eis = eisUitNieuw('eigen-' + nr, w.eis, dossier.invoer, niveau.geldend);
      eis.wijzigingId = w.id;
      eis.reden = 'Toegevoegd door ' + w.door.wie + ': ' + w.reden;
      if (w.status === 'afgewezen') { eis.status = 'afgevallen'; eis.reden = 'Toegevoegd door ' + w.door.wie + ', afgewezen door het Kantoor.'; eis.rechtmatigheid = { status: 'afgewezen', zaakId: w.zaakId, sinds: null, toelichting: 'Het Kantoor heeft deze toevoeging afgewezen.' }; }
      else if (w.status === 'goedgekeurd') eis.rechtmatigheid = { status: 'rechtmatig', zaakId: w.zaakId, sinds: null, toelichting: 'Het Kantoor heeft deze toevoeging goedgekeurd voor deze tender.' };
      else if (w.zaakId) eis.rechtmatigheid = { status: 'bij-kantoor', zaakId: w.zaakId, sinds: null, toelichting: 'Deze toevoeging ligt bij het Kantoor.' };
      eisen.push(eis); opId[eis.id] = eis;
    }
    if (w.soort === 'weghalen' && (w.status === 'geldt' || w.status === 'goedgekeurd')) {
      const eis = opId[w.eisId];
      if (eis && eis.status === 'gekozen' && !eis.wettelijk) {
        eis.status = 'afgevallen'; eis.regel = 'wijziging'; eis.wijzigingId = w.id;
        eis.reden = 'Weggehaald door ' + w.door.wie + ' (' + (w.redenSoort === 'tenderspecifiek' ? 'alleen deze tender' : 'fout in het systeem') + '): ' + w.reden;
      }
    }
  });
  // Meenemen van de vorige stand: oordelen over open plekken, signalen en wat bij het Kantoor ligt.
  eisen.forEach((e) => {
    const v = vorige[e.id];
    if (!v) return;
    e.signalen = v.signalen || [];
    e.plekken = e.plekken.map((p) => {
      const oud = (v.plekken || []).filter((x) => x.id === p.id && x.label === p.label)[0];
      return oud ? Object.assign({}, oud, { lid: p.lid }) : p;
    });
    if (e.rechtmatigheid.status === 'niet-beoordeeld' && v.rechtmatigheid && v.rechtmatigheid.status === 'bij-kantoor') e.rechtmatigheid = v.rechtmatigheid;
  });
  dossier.niveau = niveau;
  dossier.eisen = eisen;
  dossier.poort = magDefinitief(dossier);
  return dossier;
}

function leegDossier(id) {
  return { vorm: 1, id, bundel: BUNDEL, status: 'concept', invoer: legeInvoer(), niveau: null, eisen: [], wijzigingen: [], bibliotheekstand: {}, logboek: [], poort: { mag: false, redenen: [] } };
}

export function beginDossier(invoer, door, opties) {
  const wie = controleerDoor(door), o = opties || {};
  const dossier = leegDossier(tekstVan(o.id) || 'dossier-' + wie.wanneer.replace(/\D/g, '').slice(0, 14));
  dossier.invoer = voegInvoerSamen(legeInvoer(), invoer);
  dossier.bibliotheekstand = kopie(o.bibliotheekstand || {});
  log(dossier, wie.rol, wie.wie, wie.wanneer, 'begonnen', 'Dossier begonnen.');
  herbereken(dossier);
  log(dossier, 'regel', '', wie.wanneer, 'niveau-bepaald', 'K' + dossier.niveau.K + ' × D' + dossier.niveau.D + ' geeft SEAL-' + dossier.niveau.eis + ' (streef ' + dossier.niveau.streef + ').');
  log(dossier, 'regel', '', wie.wanneer, 'eisen-gekozen', telGekozen(dossier) + ' eisen gekozen, ' + (dossier.eisen.length - telGekozen(dossier)) + ' afgevallen.');
  return dossier;
}
function telGekozen(dossier) { return dossier.eisen.filter((e) => e.status === 'gekozen').length; }

export function wijzigInvoer(dossier, deel, door, reden) {
  nietDefinitief(dossier);
  const wie = controleerDoor(door), uit = kopie(dossier), oud = dossier.invoer;
  uit.invoer = voegInvoerSamen(oud, deel);
  const nieuwNiveau = bepaalNiveau(uit.invoer);
  // Een verlaging vraagt een reden: 'ja' wordt 'nee', of een bekende tendersoort wordt vervangen, en het niveau daalt.
  const jaNaarNee = GEGEVENS.some((g) => antwoord(oud, g.id) === 'ja' && antwoord(uit.invoer, g.id) !== 'ja');
  const soortVervangen = soortBekend(oud.tendersoort) && uit.invoer.tendersoort !== oud.tendersoort;
  const daalt = nieuwNiveau.eis < dossier.niveau.eis || nieuwNiveau.streef < dossier.niveau.streef;
  let opgegeven = '';
  if ((jaNaarNee || soortVervangen) && daalt) opgegeven = controleerReden(reden);
  else if (tekstVan(reden)) opgegeven = reden.trim();
  log(uit, wie.rol, wie.wie, wie.wanneer, 'invoer-gewijzigd', 'Invoer gewijzigd: ' + Object.keys(deel || {}).join(', ') + '.', opgegeven);
  herbereken(uit);
  if (uit.niveau.eis !== dossier.niveau.eis || uit.niveau.streef !== dossier.niveau.streef) {
    log(uit, 'regel', '', wie.wanneer, 'niveau-bepaald', 'K' + uit.niveau.K + ' × D' + uit.niveau.D + ' geeft SEAL-' + uit.niveau.eis + ' (streef ' + uit.niveau.streef + '); was SEAL-' + dossier.niveau.eis + '.');
  }
  if (telGekozen(uit) !== telGekozen(dossier)) log(uit, 'regel', '', wie.wanneer, 'eisen-gekozen', telGekozen(uit) + ' eisen gekozen, ' + (uit.eisen.length - telGekozen(uit)) + ' afgevallen.');
  return uit;
}

// ------------------------------------------------------------------------------------- meetbaar maken

// Vaste volgorde en vaste zekerheid per soort bron (overgenomen uit systeem/src/meetbaar.js).
const BRONVOLGORDE = ['inkoper', 'wet', 'norm', 'handreiking', 'beleid', 'voorwaarden', 'aanbesteding'];
const ZEKERHEID = {
  wet: { procent: 95, regel: 'Z-WET', uitleg: 'Wettekst noemt de waarde (95%).' },
  norm: { procent: 85, regel: 'Z-NORM', uitleg: 'Norm, handreiking, beleid of voorwaarden noemen de waarde (85%).' },
  handreiking: { procent: 85, regel: 'Z-NORM', uitleg: 'Norm, handreiking, beleid of voorwaarden noemen de waarde (85%).' },
  beleid: { procent: 85, regel: 'Z-NORM', uitleg: 'Norm, handreiking, beleid of voorwaarden noemen de waarde (85%).' },
  voorwaarden: { procent: 85, regel: 'Z-NORM', uitleg: 'Norm, handreiking, beleid of voorwaarden noemen de waarde (85%).' },
  inkoper: { procent: 80, regel: 'Z-INKOPER', uitleg: 'Document van de inkoper noemt de waarde (80%).' },
  aanbesteding: { procent: 55, regel: 'Z-PRECEDENT', uitleg: 'Precedent in een andere aanbesteding (55%).' },
};
const EENHEDEN = { uur: 'uur|uren', uren: 'uur|uren', minuten: 'minuut|minuten', dagen: 'dag|dagen|werkdagen|kalenderdagen', werkdagen: 'werkdag|werkdagen', weken: 'week|weken',
  maanden: 'maand|maanden', maand: 'maand|maanden', jaar: 'jaar|jaren', jaren: 'jaar|jaren', procent: '%|procent', percentage: '%|procent' };
const STOPWOORDEN = ['leverancier', 'opdrachtgever', 'overeenkomst', 'binnen', 'minstens', 'uiterlijk', 'worden', 'wordt', 'heeft', 'hebben', 'andere', 'deze', 'welke', 'waarin', 'tussen'];

function woordenVan(tekst) {
  return zonderAccenten(tekst).split(/[^a-z0-9]+/).filter((w) => w.length >= 5 && STOPWOORDEN.indexOf(w) < 0);
}
// De eenheid van een open plek: uit het label ('percentage') of uit het woord dat in de eis direct op de plek volgt.
function eenheidVan(eis, plek) {
  const label = zonderAccenten(plek.label);
  const inLabel = Object.keys(EENHEDEN).filter((k) => new RegExp('\\b' + k + '\\b').test(label))[0];
  if (inLabel) return inLabel;
  const lid = String(eis.tekst[plek.lid] || ''), na = lid.split('[INVULLEN: ' + plek.label + ']')[1] || '';
  const volgend = zonderAccenten(na).trim().split(/[^a-z%]+/)[0];
  return eigen(EENHEDEN, volgend) ? volgend : null;
}
function zinnenVan(tekst) { return String(tekst).split(/(?<=[.;!?])\s+|\n+/).map((z) => z.trim()).filter((z) => z.length >= 25); }

function zoekKandidaten(eis, plek, bronnen) {
  const eenheid = eenheidVan(eis, plek);
  if (!eenheid) return { eenheid: null, kandidaten: [] };
  const lid = String(eis.tekst[plek.lid] || ''), voor = lid.split('[INVULLEN: ' + plek.label + ']')[0] || '';
  const trefwoorden = woordenVan(eis.titel + ' ' + voor.split(/\s+/).slice(-12).join(' '));
  const getal = new RegExp('(\\d+(?:[.,]\\d+)?)\\s?(' + EENHEDEN[eenheid] + ')(?![a-z])', 'i');
  const kandidaten = [];
  (bronnen || []).forEach((b) => {
    (b.passages || []).forEach((p) => {
      zinnenVan(p.tekst).forEach((zin) => {
        const m = getal.exec(zin);
        if (!m) return;
        const zinWoorden = woordenVan(zin), raak = trefwoorden.filter((w, i) => trefwoorden.indexOf(w) === i && zinWoorden.indexOf(w) >= 0).length;
        if (raak < 2 || String(p.tekst).indexOf(zin) < 0) return;      // het citaat moet letterlijk in de bron staan
        const z = ZEKERHEID[b.soort] || ZEKERHEID.aanbesteding;
        kandidaten.push({ waarde: m[1] + (m[2] === '%' ? '%' : ' ' + m[2]), citaat: zin, raak,
          bron: { id: b.id, titel: b.titel, soort: b.soort, plaats: p.plaats || '' }, zekerheid: kopie(z) });
      });
    });
  });
  kandidaten.sort((a, b) => (BRONVOLGORDE.indexOf(a.bron.soort) - BRONVOLGORDE.indexOf(b.bron.soort)) || (b.raak - a.raak));
  kandidaten.forEach((k) => { delete k.raak; });
  return { eenheid, kandidaten };
}

export async function maakMeetbaar(dossier, middelen) {
  nietDefinitief(dossier);
  const m = middelen || {}, wanneer = tekstVan(m.wanneer);
  if (!wanneer) throw new KernFout('door-ongeldig', 'Geef het tijdstip mee (middelen.wanneer).');
  const uit = kopie(dossier), alleen = Array.isArray(m.eisIds) ? m.eisIds : null;
  let gevuld = 0, open = 0, signaalFout = '';
  for (const eis of uit.eisen) {
    if (eis.status !== 'gekozen' || (alleen && alleen.indexOf(eis.id) < 0)) continue;
    for (const plek of eis.plekken) {
      if (plek.oordeel) continue;                                     // al beoordeeld door de ambtenaar
      const gevonden = zoekKandidaten(eis, plek, m.bronnen);
      plek.grootheid = gevonden.eenheid ? 'eenheid:' + gevonden.eenheid : null;
      const eerste = gevonden.kandidaten[0];
      if (!eerste) { plek.status = 'open'; plek.waarde = null; plek.citaat = null; plek.bron = null; plek.zekerheid = null; plek.alternatieven = []; open++; continue; }
      plek.status = 'voorgesteld'; plek.waarde = eerste.waarde; plek.citaat = eerste.citaat; plek.bron = eerste.bron; plek.zekerheid = eerste.zekerheid;
      plek.alternatieven = gevonden.kandidaten.slice(1, 4);
      gevuld++;
      if (typeof m.signalen === 'function' && !signaalFout) {
        try {
          const signalen = await m.signalen({ eis: kopie(eis), plekId: plek.id, waarde: plek.waarde, citaat: plek.citaat });
          (Array.isArray(signalen) ? signalen : []).forEach((s) => {
            if (!s || !tekstVan(s.tekst)) return;
            const schoon = { van: s.van === 'wetwacht' || s.van === 'regel' ? s.van : 'taalmodel', soort: tekstVan(s.soort) || 'signaal', tekst: s.tekst.trim(), plekId: plek.id };
            if (typeof s.sterkte === 'number') schoon.sterkte = Math.max(0, Math.min(1, s.sterkte));
            eis.signalen = eis.signalen.filter((x) => !(x.plekId === plek.id && x.soort === schoon.soort && x.van === schoon.van)).concat([schoon]);
          });
        } catch (e) { signaalFout = String((e && e.message) || e); }
      }
    }
  }
  log(uit, 'regel', '', wanneer, 'plek-gevuld', gevuld + ' open plekken kregen een voorstel met citaat; ' + open + ' bleven open.');
  if (typeof m.signalen !== 'function') log(uit, 'taalmodel', '', wanneer, 'niet-gedraaid', 'Signalen zijn niet gedraaid.', 'Er is geen signaalgever aangesloten.');
  else if (signaalFout) log(uit, 'taalmodel', '', wanneer, 'niet-gedraaid', 'Signalen zijn niet (volledig) gedraaid.', signaalFout);
  uit.poort = magDefinitief(uit);
  return uit;
}

export function beoordeelPlek(dossier, plekId, oordeel) {
  nietDefinitief(dossier);
  const o = oordeel || {}, wie = controleerDoor(o.door), uit = kopie(dossier);
  let plek = null;
  uit.eisen.forEach((e) => e.plekken.forEach((p) => { if (p.id === plekId) plek = p; }));
  if (!plek) throw new KernFout('plek-onbekend', 'Deze open plek bestaat niet: ' + plekId);
  if (['akkoord', 'eigen-waarde', 'afgewezen'].indexOf(o.oordeel) < 0) throw new KernFout('oordeel-ongeldig', 'Het oordeel moet akkoord, eigen-waarde of afgewezen zijn.');
  let reden = tekstVan(o.reden);
  if (o.oordeel === 'akkoord' && !(plek.waarde && plek.citaat)) throw new KernFout('geen-voorstel', 'Er is geen voorstel om mee akkoord te gaan.');
  if (o.oordeel !== 'akkoord') reden = controleerReden(o.reden);
  if (o.oordeel === 'eigen-waarde') {
    if (!tekstVan(o.waarde)) throw new KernFout('waarde-verplicht', 'Geef de waarde op.');
    plek.waarde = o.waarde.trim(); plek.citaat = null; plek.bron = null; plek.zekerheid = null;
  }
  plek.status = o.oordeel;
  plek.oordeel = { oordeel: o.oordeel, reden, door: wie };
  log(uit, wie.rol, wie.wie, wie.wanneer, 'plek-beoordeeld', 'Open plek ' + plekId + ': ' + o.oordeel + (o.oordeel === 'afgewezen' ? '' : ' (' + plek.waarde + ')') + '.', reden);
  uit.poort = magDefinitief(uit);
  return uit;
}

// ------------------------------------------------------------------------------------- wijzigen met reden

export function pasWijzigingToe(dossier, wijziging) {
  nietDefinitief(dossier);
  const w = wijziging || {}, wie = controleerDoor(w.door), reden = controleerReden(w.reden), uit = kopie(dossier);
  if (['toevoegen', 'weghalen', 'niveau', 'intrekken'].indexOf(w.soort) < 0) throw new KernFout('wijziging-onbekend', 'Onbekende soort wijziging: ' + w.soort);
  if (w.soort !== 'intrekken' && REDENSOORTEN.indexOf(w.redenSoort) < 0) throw new KernFout('reden-verplicht', 'Kies de soort reden: tenderspecifiek of fout-in-systeem.');
  const nieuw = { id: 'w' + (uit.wijzigingen.length + 1), soort: w.soort, redenSoort: w.redenSoort || 'tenderspecifiek', reden, door: wie, status: 'geldt', zaakId: null };
  let tekst = '';
  if (w.soort === 'toevoegen') {
    const e = w.eis || {};
    if (!tekstVan(e.titel) || !Array.isArray(e.tekst) || !e.tekst.length || !e.tekst.every((t) => tekstVan(t))) throw new KernFout('eis-ongeldig', 'Een nieuwe eis heeft een titel en minstens één lid met tekst nodig.');
    nieuw.eis = { titel: e.titel.trim(), tekst: e.tekst.map((t) => t.trim()), hoofdstuk: tekstVan(e.hoofdstuk) || 'Specifiek voor deze tendersoort', bron: tekstVan(e.bron) };
    if (e.vorm) nieuw.eis.vorm = e.vorm;
    nieuw.status = 'wacht-op-kantoor';
    tekst = 'Eis toegevoegd: ' + nieuw.eis.titel + '.';
  } else if (w.soort === 'weghalen') {
    const eis = uit.eisen.filter((x) => x.id === w.eisId)[0];
    if (!eis || eis.status !== 'gekozen') throw new KernFout('eis-onbekend', 'Deze eis staat niet in de gekozen set: ' + w.eisId);
    if (eis.wettelijk) throw new KernFout('eis-wettelijk', 'Een wettelijke minimumeis kan niet worden weggehaald.');
    nieuw.eisId = eis.id;
    if (eis.herkomst === 'toegevoegd' && eis.wijzigingId) throw new KernFout('eis-onbekend', 'Een toegevoegde eis haalt u weg door de toevoeging in te trekken (wijziging ' + eis.wijzigingId + ').');
    if (eis.regel === 'R-KERN') nieuw.status = 'wacht-op-kantoor';
    tekst = 'Eis weggehaald: ' + eis.titel + (nieuw.status === 'wacht-op-kantoor' ? ' (kern-eis: blijft staan tot het Kantoor akkoord geeft).' : '.');
  } else if (w.soort === 'niveau') {
    if ([2, 3, 4].indexOf(w.naar) < 0 || w.naar === uit.niveau.eis) throw new KernFout('niveau-ongeldig', 'Kies niveau 2, 3 of 4, anders dan het niveau volgens de regels (' + uit.niveau.eis + ').');
    nieuw.naar = w.naar;
    uit.wijzigingen.forEach((x) => { if (x.soort === 'niveau' && telt(x)) x.status = 'ingetrokken'; });   // één niveauwijziging tegelijk
    if (w.naar < uit.niveau.eis) nieuw.status = 'wacht-op-kantoor';
    tekst = 'Niveau ' + w.naar + ' gevraagd in plaats van ' + uit.niveau.eis + (nieuw.status === 'wacht-op-kantoor' ? ' (lager: wacht op het Kantoor).' : ' (hoger: geldt direct).');
  } else {
    const doel = uit.wijzigingen.filter((x) => x.id === w.wijzigingId)[0];
    if (!doel || doel.soort === 'intrekken') throw new KernFout('wijziging-onbekend', 'Deze wijziging bestaat niet: ' + w.wijzigingId);
    if (doel.status === 'goedgekeurd' || doel.status === 'afgewezen') throw new KernFout('al-besloten', 'Het Kantoor heeft over deze wijziging al besloten.');
    if (doel.status === 'ingetrokken') throw new KernFout('wijziging-onbekend', 'Deze wijziging is al ingetrokken.');
    doel.status = 'ingetrokken';
    nieuw.wijzigingId = doel.id;
    tekst = 'Wijziging ' + doel.id + ' ingetrokken.';
  }
  uit.wijzigingen.push(nieuw);
  log(uit, wie.rol, wie.wie, wie.wanneer, 'wijziging', tekst, reden);
  return herbereken(uit);
}

// ------------------------------------------------------------------------------------- het Kantoor

function leegKantoor() { return { vorm: 1, zaken: [], bibliotheek: {} }; }
function nieuweZaak(kantoor, soort, herkomst, voorstel) {
  const zaak = { id: 'z' + (kantoor.zaken.length + 1), soort, herkomst, voorstel, status: 'open', besluit: null, gevolg: null };
  kantoor.zaken.push(zaak);
  return zaak;
}

export function stuurNaarKantoor(kantoor, zending) {
  const k = kantoor ? kopie(kantoor) : leegKantoor(), z = zending || {};
  if (Array.isArray(z.signalen)) {
    if (!tekstVan(z.wanneer)) throw new KernFout('door-ongeldig', 'Geef het tijdstip mee (zending.wanneer).');
    z.signalen.forEach((s) => {
      if (k.zaken.some((x) => x.herkomst.signaalId === s.id)) return;
      nieuweZaak(k, 'eis-wijzigen', { van: 'wetwacht', dossierId: null, wijzigingId: null, signaalId: s.id, wie: 'Wetwacht', wanneer: z.wanneer },
        { eisIds: (s.eisIds || []).slice(), eis: null, van: null, naar: null, redenSoort: 'nieuwe-wet',
          reden: s.titel + ' (' + s.vindplaats + ', ' + s.datum + '): ' + s.samenvatting });
    });
    return { kantoor: k, dossier: null };
  }
  if (!z.dossier) throw new KernFout('zending-ongeldig', 'Geef een dossier of een lijst signalen mee.');
  nietDefinitief(z.dossier);
  const wie = controleerDoor(z.door), d = kopie(z.dossier);
  let aantal = 0;
  const herkomst = (wijzigingId) => ({ van: 'dossier', dossierId: d.id, wijzigingId, signaalId: null, wie: wie.wie, wanneer: wie.wanneer });
  d.wijzigingen.forEach((w) => {
    if (w.zaakId || w.soort === 'intrekken') return;
    const moet = w.status === 'wacht-op-kantoor' || (w.status === 'geldt' && w.redenSoort === 'fout-in-systeem' && w.soort === 'weghalen');
    if (!moet) return;
    let zaak;
    if (w.soort === 'toevoegen') zaak = nieuweZaak(k, 'eis-toevoegen', herkomst(w.id), { eisIds: [], eis: kopie(w.eis), van: null, naar: null, redenSoort: w.redenSoort, reden: w.reden });
    else if (w.soort === 'weghalen') zaak = nieuweZaak(k, 'eis-weghalen', herkomst(w.id), { eisIds: [w.eisId], eis: null, van: null, naar: null, redenSoort: w.redenSoort, reden: w.reden });
    else zaak = nieuweZaak(k, 'niveau-verlagen', herkomst(w.id), { eisIds: [], eis: null, van: d.niveau.eis, naar: w.naar, redenSoort: w.redenSoort, reden: w.reden });
    w.zaakId = zaak.id; aantal++;
  });
  // Eén zaak voor de gekozen eisen die het Kantoor nog niet beoordeelde. Ligt een eis al in een open zaak, dan sluit het dossier daarbij aan.
  const inZaak = {};
  k.zaken.forEach((x) => { if (x.soort === 'rechtmatigheid' && x.status === 'open') x.voorstel.eisIds.forEach((id) => { inZaak[id] = x.id; }); });
  const nieuwTeBeoordelen = d.eisen.filter((e) => e.status === 'gekozen' && e.herkomst === 'bibliotheek' && e.rechtmatigheid.status === 'niet-beoordeeld' && !inZaak[e.id]).map((e) => e.id);
  if (nieuwTeBeoordelen.length) {
    const zaak = nieuweZaak(k, 'rechtmatigheid', herkomst(null), { eisIds: nieuwTeBeoordelen, eis: null, van: null, naar: null, redenSoort: 'tenderspecifiek',
      reden: nieuwTeBeoordelen.length + ' eisen uit de bibliotheek zijn nog niet door het Kantoor beoordeeld.' });
    nieuwTeBeoordelen.forEach((id) => { inZaak[id] = zaak.id; });
    aantal++;
  }
  d.eisen.forEach((e) => {
    if (e.status === 'gekozen' && e.herkomst === 'bibliotheek' && e.rechtmatigheid.status === 'niet-beoordeeld' && inZaak[e.id]) {
      e.rechtmatigheid = { status: 'bij-kantoor', zaakId: inZaak[e.id], sinds: null, toelichting: 'Deze eis ligt ter beoordeling bij het Kantoor.' };
    }
  });
  log(d, wie.rol, wie.wie, wie.wanneer, 'naar-kantoor', aantal + ' zaak of zaken naar het Kantoor gestuurd.');
  return { kantoor: k, dossier: herbereken(d) };
}

export function besluitKantoor(kantoor, zaakId, besluit) {
  if (!kantoor) throw new KernFout('zaak-onbekend', 'Er is geen Kantoor met zaken.');
  const k = kopie(kantoor), zaak = k.zaken.filter((x) => x.id === zaakId)[0], b = besluit || {};
  if (!zaak) throw new KernFout('zaak-onbekend', 'Deze zaak bestaat niet: ' + zaakId);
  if (zaak.status === 'besloten') throw new KernFout('al-besloten', 'Over deze zaak is al besloten.');
  const wie = controleerDoor(b.door);
  if (wie.rol !== 'kantoor') throw new KernFout('rol-ongeldig', 'Alleen een jurist van het Kantoor kan besluiten.');
  if (['goedgekeurd', 'afgewezen', 'aangepast'].indexOf(b.uitkomst) < 0) throw new KernFout('besluit-ongeldig', 'Het besluit moet goedgekeurd, afgewezen of aangepast zijn.');
  const reden = controleerReden(b.reden);
  let eis = null;
  if (b.uitkomst === 'aangepast') {
    const e = b.eis || {};
    if (!tekstVan(e.titel) || !Array.isArray(e.tekst) || !e.tekst.length) throw new KernFout('tekst-verplicht', 'Bij "aangepast" hoort de vastgestelde tekst van de eis.');
    eis = { titel: e.titel.trim(), tekst: e.tekst.map((t) => String(t).trim()), hoofdstuk: tekstVan(e.hoofdstuk) || 'Specifiek voor deze tendersoort', bron: tekstVan(e.bron) };
  }
  // Een verlaging van het niveau geldt altijd alleen voor die tender; rechtmatigheid en Wetwacht altijd voor de bibliotheek.
  let bereik = b.bereik === 'bibliotheek' ? 'bibliotheek' : 'alleen-deze-tender';
  if (zaak.soort === 'niveau-verlagen') bereik = 'alleen-deze-tender';
  if (zaak.soort === 'rechtmatigheid' || zaak.soort === 'eis-wijzigen') bereik = 'bibliotheek';
  zaak.status = 'besloten';
  zaak.besluit = { uitkomst: b.uitkomst, reden, door: wie, eis, bereik };
  const acties = [], akkoord = b.uitkomst !== 'afgewezen', stand = (status, e) => ({ status, zaakId: zaak.id, sinds: wie.wanneer, eis: e || null });
  if (zaak.soort === 'rechtmatigheid') {
    zaak.voorstel.eisIds.forEach((id) => { k.bibliotheek[id] = stand(akkoord ? 'rechtmatig' : 'afgewezen'); acties.push({ eisId: id, actie: akkoord ? 'rechtmatig' : 'onrechtmatig' }); });
  } else if (zaak.soort === 'eis-toevoegen' && akkoord && bereik === 'bibliotheek') {
    const id = 'kantoor-' + zaak.id;
    k.bibliotheek[id] = stand('rechtmatig', eis || zaak.voorstel.eis); acties.push({ eisId: id, actie: 'toevoegen' });
  } else if (zaak.soort === 'eis-weghalen' && akkoord && bereik === 'bibliotheek') {
    zaak.voorstel.eisIds.forEach((id) => { k.bibliotheek[id] = stand('vervallen'); acties.push({ eisId: id, actie: 'vervallen' }); });
  } else if (zaak.soort === 'eis-wijzigen' && b.uitkomst === 'aangepast') {
    zaak.voorstel.eisIds.slice(0, 1).forEach((id) => { k.bibliotheek[id] = stand('rechtmatig', eis); acties.push({ eisId: id, actie: 'tekst-wijzigen' }); });
  }
  zaak.gevolg = { dossierId: zaak.herkomst.dossierId, bibliotheek: acties };
  return k;
}

export function verwerkBesluiten(dossier, kantoor, wanneer) {
  if (!kantoor) return dossier;
  nietDefinitief(dossier);
  if (!tekstVan(wanneer)) throw new KernFout('door-ongeldig', 'Geef het tijdstip mee.');
  const uit = kopie(dossier);
  let veranderd = JSON.stringify(uit.bibliotheekstand) !== JSON.stringify(kantoor.bibliotheek || {});
  uit.bibliotheekstand = kopie(kantoor.bibliotheek || {});
  uit.wijzigingen.forEach((w) => {
    if (!w.zaakId || (w.status !== 'wacht-op-kantoor' && w.status !== 'geldt')) return;
    const zaak = kantoor.zaken.filter((x) => x.id === w.zaakId)[0];
    if (!zaak || zaak.status !== 'besloten') return;
    const b = zaak.besluit;
    w.status = b.uitkomst === 'afgewezen' ? 'afgewezen' : 'goedgekeurd';
    if (b.uitkomst === 'aangepast' && w.soort === 'toevoegen' && b.eis) w.eis = kopie(b.eis);
    veranderd = true;
    log(uit, 'kantoor', b.door.wie, wanneer, 'besluit-verwerkt', 'Het Kantoor heeft wijziging ' + w.id + ' ' + (b.uitkomst === 'afgewezen' ? 'afgewezen' : b.uitkomst) + ' (zaak ' + zaak.id + ').', b.reden);
  });
  // Eisen die bij het Kantoor lagen en nu een oordeel hebben, krijgen dat oordeel bij het herberekenen.
  uit.eisen.forEach((e) => { if (e.rechtmatigheid.status === 'bij-kantoor' && uit.bibliotheekstand[e.id]) e.rechtmatigheid = rechtmatigheidVan(uit.bibliotheekstand, e.id); });
  if (!veranderd) return dossier;
  if (!uit.logboek.length || uit.logboek[uit.logboek.length - 1].actie !== 'besluit-verwerkt') log(uit, 'regel', '', wanneer, 'besluit-verwerkt', 'De stand van het Kantoor is overgenomen in het dossier.');
  return herbereken(uit);
}

// ------------------------------------------------------------------------------------- de poort

export function magDefinitief(dossier) {
  const redenen = [], gekozen = dossier.eisen.filter((e) => e.status === 'gekozen');
  (dossier.niveau ? dossier.niveau.meldingen : []).forEach((m) => {
    if (m.ernst === 'blokkeert') redenen.push({ code: 'weet-ik-niet', blokkeert: true, tekst: m.tekst, eisIds: [] });
  });
  if (!tekstVan(dossier.invoer.organisatie)) redenen.push({ code: 'invoer-onvolledig', blokkeert: true, tekst: 'De naam van de organisatie ontbreekt.', eisIds: [] });
  dossier.wijzigingen.filter((w) => w.status === 'wacht-op-kantoor').forEach((w) => {
    redenen.push({ code: 'wacht-op-kantoor', blokkeert: true, eisIds: w.eisId ? [w.eisId] : [],
      tekst: 'Wijziging ' + w.id + ' (' + w.soort + ') wacht op een besluit van het Kantoor' + (w.zaakId ? ' (zaak ' + w.zaakId + ').' : '; ze is nog niet verstuurd.') });
  });
  const niet = gekozen.filter((e) => e.rechtmatigheid.status !== 'rechtmatig');
  if (niet.length) {
    const bij = niet.filter((e) => e.rechtmatigheid.status === 'bij-kantoor').length, afgewezen = niet.filter((e) => e.rechtmatigheid.status === 'afgewezen').length;
    redenen.push({ code: 'eis-niet-rechtmatig', blokkeert: true, eisIds: niet.map((e) => e.id),
      tekst: niet.length + ' van de ' + gekozen.length + ' gekozen eisen zijn niet rechtmatig verklaard door het Kantoor (' + bij + ' liggen bij het Kantoor, ' + afgewezen + ' afgewezen, ' + (niet.length - bij - afgewezen) + ' nog niet ingestuurd).' });
  }
  const metOpenPlek = gekozen.filter((e) => e.plekken.some((p) => p.status !== 'akkoord' && p.status !== 'eigen-waarde'));
  if (metOpenPlek.length) redenen.push({ code: 'open-plek', blokkeert: false, eisIds: metOpenPlek.map((e) => e.id), tekst: metOpenPlek.length + ' eisen hebben nog een open plek; die blijft in het document staan als "[INVULLEN: …]".' });
  const metVraag = gekozen.filter((e) => e.openVragen.length);
  if (metVraag.length) redenen.push({ code: 'open-vraag', blokkeert: false, eisIds: metVraag.map((e) => e.id), tekst: metVraag.length + ' eisen blijven staan omdat een vraag over een wettelijke voorwaarde nog niet is beantwoord.' });
  return { mag: !redenen.some((r) => r.blokkeert), redenen };
}

export function maakDefinitief(dossier, door) {
  nietDefinitief(dossier);
  const wie = controleerDoor(door), poort = magDefinitief(dossier);
  if (!poort.mag) throw new KernFout('poort-dicht', 'Dit dossier kan nog niet definitief worden.', poort.redenen.filter((r) => r.blokkeert));
  const uit = kopie(dossier);
  uit.status = 'definitief'; uit.poort = poort;
  log(uit, wie.rol, wie.wie, wie.wanneer, 'definitief', 'Definitief gemaakt door ' + wie.wie + (wie.functie ? ' (' + wie.functie + ')' : '') + '.');
  return uit;
}

// ------------------------------------------------------------------------------------- het document

const DEELSOORTEN = ['samenvatting', 'niveau', 'eisen', 'afgevallen', 'wijzigingen', 'open-punten', 'verantwoording', 'logboek'];

function ledenMetWaarden(eis) {
  const voetnoten = [], leden = eis.tekst.map((lid, i) => {
    const plekken = eis.plekken.filter((p) => p.lid === i);
    let n = 0;
    return String(lid).replace(PLEK, (heel) => {
      const p = plekken[n++];
      if (!p) return heel;
      if (p.status === 'akkoord' || p.status === 'eigen-waarde') {
        voetnoten.push(p.status === 'akkoord'
          ? p.waarde + ': "' + p.citaat + '" (' + p.bron.titel + (p.bron.plaats ? ', ' + p.bron.plaats : '') + '; zekerheid ' + p.zekerheid.procent + '% volgens regel ' + p.zekerheid.regel + '; akkoord van ' + p.oordeel.door.wie + ')'
          : p.waarde + ': eigen waarde van ' + p.oordeel.door.wie + ' (' + p.oordeel.reden + ')');
        return p.waarde;
      }
      if (p.status === 'voorgesteld') voetnoten.push('Voorstel voor "' + p.label + '", nog niet beoordeeld: ' + p.waarde + ' ("' + p.citaat + '", ' + p.bron.titel + ', zekerheid ' + p.zekerheid.procent + '%)');
      return heel;
    });
  });
  return { leden, voetnoten };
}
function markeringVan(eis) {
  const r = eis.rechtmatigheid.status, delen = [];
  if (eis.herkomst === 'toegevoegd') delen.push('toegevoegd');
  if (r === 'niet-beoordeeld') delen.push('nog niet beoordeeld door het Kantoor');
  if (r === 'bij-kantoor') delen.push('ligt bij het Kantoor');
  if (r === 'afgewezen') delen.push('afgewezen door het Kantoor');
  return delen.join(', ');
}
function datumNl(iso) { const m = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}:\d{2}))?/.exec(String(iso)); return m ? m[3] + '-' + m[2] + '-' + m[1] + (m[4] ? ' ' + m[4] : '') : String(iso); }

export function maakDocument(dossier, opties) {
  const o = opties || {}, wil = Array.isArray(o.delen) ? o.delen : DEELSOORTEN;
  const gekozen = dossier.eisen.filter((e) => e.status === 'gekozen'), af = dossier.eisen.filter((e) => e.status === 'afgevallen');
  const n = dossier.niveau, inv = dossier.invoer;
  const tellingen = {
    gekozen: gekozen.length, afgevallen: af.length,
    toegevoegd: gekozen.filter((e) => e.herkomst === 'toegevoegd').length,
    weggehaald: af.filter((e) => e.regel === 'wijziging' && e.herkomst === 'bibliotheek').length,
    openPlekken: gekozen.reduce((t, e) => t + e.plekken.filter((p) => p.status !== 'akkoord' && p.status !== 'eigen-waarde').length, 0),
    nietRechtmatig: gekozen.filter((e) => e.rechtmatigheid.status !== 'rechtmatig').length,
  };
  const delen = [];
  const deel = (soort, titel, blokken) => { if (wil.indexOf(soort) >= 0) delen.push({ soort, titel, blokken }); };

  deel('samenvatting', 'Samenvatting', [
    { soort: 'alinea', tekst: (tekstVan(inv.organisatie) || 'De opdrachtgever') + ' koopt in: ' + (tekstVan(inv.naam) || 'nog geen naam opgegeven') + '.' },
    { soort: 'alinea', tekst: 'Beschermingsniveau SEAL-' + n.geldend + (n.streef > n.geldend ? ' (niveau ' + n.streef + ' weegt mee bij de gunning)' : '') + '. ' + tellingen.gekozen + ' eisen gelden, ' + tellingen.afgevallen + ' gelden niet.' },
  ].concat(dossier.poort.redenen.filter((r) => r.blokkeert).map((r) => ({ soort: 'melding', ernst: 'blokkeert', tekst: r.tekst }))));

  deel('niveau', 'Hoe het niveau is bepaald', n.uitleg.map((u) => ({ soort: 'alinea', tekst: u }))
    .concat(n.meldingen.map((m) => ({ soort: 'melding', ernst: m.ernst, tekst: m.tekst })))
    .concat([{ soort: 'tabel', kolommen: ['Stap', 'Regel', 'Uitkomst', 'Reden', 'Bron'], rijen: n.stappen.map((s) => [s.stap, s.regel, s.uitkomst, s.reden, s.bron]) }]));

  const eisBlokken = [], hoofdstukken = [];
  gekozen.forEach((e) => { if (hoofdstukken.indexOf(e.hoofdstuk) < 0) hoofdstukken.push(e.hoofdstuk); });
  hoofdstukken.forEach((h, hi) => {
    eisBlokken.push({ soort: 'kop', tekst: (hi + 1) + '. ' + h });
    gekozen.filter((e) => e.hoofdstuk === h).forEach((e, ei) => {
      const l = ledenMetWaarden(e);
      eisBlokken.push({ soort: 'eis', eis: { id: e.id, nummer: (hi + 1) + '.' + (ei + 1), titel: e.titel, leden: l.leden, bron: e.bron, reden: e.reden, voetnoten: l.voetnoten, markering: markeringVan(e) } });
    });
  });
  deel('eisen', 'Eisen (' + tellingen.gekozen + ')', eisBlokken);
  deel('afgevallen', 'Eisen die voor deze tender niet gelden (' + tellingen.afgevallen + ')', [
    { soort: 'tabel', kolommen: ['Id', 'Eis', 'Regel', 'Reden', 'Bron'], rijen: af.map((e) => [e.id, e.titel, e.regel, e.reden, e.bron]) }]);
  deel('wijzigingen', 'Wijzigingen met reden (' + dossier.wijzigingen.length + ')', [
    { soort: 'tabel', kolommen: ['Nr', 'Wat', 'Soort reden', 'Reden', 'Wie', 'Wanneer', 'Status'],
      rijen: dossier.wijzigingen.map((w) => [w.id, w.soort + (w.eisId ? ' ' + w.eisId : '') + (w.eis ? ' "' + w.eis.titel + '"' : '') + (w.naar ? ' naar ' + w.naar : '') + (w.wijzigingId ? ' ' + w.wijzigingId : ''),
        w.redenSoort, w.reden, w.door.wie + ' (' + w.door.rol + ')', datumNl(w.door.wanneer), w.status + (w.zaakId ? ' (zaak ' + w.zaakId + ')' : '')]) }]);
  const vragen = {};
  gekozen.forEach((e) => e.openVragen.forEach((v) => { (vragen[v] = vragen[v] || []).push(e.titel); }));
  deel('open-punten', 'Open punten', [
    { soort: 'lijst', punten: dossier.poort.redenen.map((r) => (r.blokkeert ? 'Houdt definitief tegen: ' : 'Let op: ') + r.tekst) },
    { soort: 'lijst', punten: Object.keys(vragen).map((v) => 'Open vraag "' + v + '" bij: ' + vragen[v].join(', ') + '.') },
  ]);
  deel('verantwoording', 'Verantwoording per eis', [
    { soort: 'tabel', kolommen: ['Id', 'Eis', 'Bron', 'Regel', 'Rechtmatigheid'], rijen: gekozen.map((e) => [e.id, e.titel, e.bron, e.regel, e.rechtmatigheid.status]) }]);
  deel('logboek', 'Logboek', [
    { soort: 'tabel', kolommen: ['Wanneer', 'Wie', 'Wat', 'Reden'], rijen: dossier.logboek.map((r) => [datumNl(r.wanneer), r.naam ? r.naam + ' (' + r.wie + ')' : r.wie, r.tekst, r.reden || '']) }]);

  const laatste = dossier.logboek.length ? dossier.logboek[dossier.logboek.length - 1].wanneer : '';
  return {
    titel: 'Eisenset ' + (tekstVan(inv.naam) || dossier.id) + ', SEAL-' + n.geldend,
    kenmerk: dossier.id, status: dossier.status, stempel: dossier.status === 'definitief' ? 'DEFINITIEF' : 'CONCEPT', datum: laatste, tellingen, delen,
    voetnoot: 'Concept, opgesteld met hulp van AI; geen juridisch advies. Gegevensbundel ' + dossier.bundel + '. Geen taalmodel besliste over niveau, eisen of waarden.',
  };
}

// ------------------------------------------------------------------------------------- exporteren

function csvVeld(x) { const t = x == null ? '' : String(x); return /[";,\r\n]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t; }
function slug(t) { return zonderAccenten(t).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'eisenset'; }
function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function mdCel(s) { return String(s == null ? '' : s).replace(/\|/g, '\\|').replace(/\r?\n/g, ' '); }

function naarMarkdown(doc) {
  const r = ['# ' + doc.titel, '', '**' + doc.stempel + '** · kenmerk ' + doc.kenmerk + (doc.datum ? ' · ' + datumNl(doc.datum) : ''), ''];
  doc.delen.forEach((d) => {
    r.push('## ' + d.titel, '');
    d.blokken.forEach((b) => {
      if (b.soort === 'kop') r.push('### ' + b.tekst, '');
      else if (b.soort === 'alinea') r.push(b.tekst, '');
      else if (b.soort === 'melding') r.push('> **' + (b.ernst === 'blokkeert' ? 'Houdt definitief tegen' : 'Let op') + ':** ' + b.tekst, '');
      else if (b.soort === 'lijst') { b.punten.forEach((p) => r.push('- ' + p)); if (b.punten.length) r.push(''); }
      else if (b.soort === 'tabel') {
        r.push('| ' + b.kolommen.join(' | ') + ' |', '|' + b.kolommen.map(() => '---').join('|') + '|');
        b.rijen.forEach((rij) => r.push('| ' + rij.map(mdCel).join(' | ') + ' |'));
        r.push('');
      } else if (b.soort === 'eis') {
        const e = b.eis;
        r.push('#### ' + e.nummer + ' ' + e.titel + (e.markering ? ' _(' + e.markering + ')_' : ''), '');
        e.leden.forEach((l, i) => r.push((i + 1) + '. ' + l));
        r.push('', '_Bron: ' + (e.bron || 'geen bron opgegeven') + '_', '');
        e.voetnoten.forEach((v) => r.push('- ' + v));
        if (e.voetnoten.length) r.push('');
      }
    });
  });
  r.push('---', doc.voetnoot, '');
  return r.join('\n');
}
function naarCsv(doc) {
  const kolommen = ['id', 'nummer', 'eis', 'status', 'regel_of_markering', 'reden', 'bron', 'tekst'], r = [kolommen.join(',')];
  doc.delen.forEach((d) => d.blokken.forEach((b) => {
    if (d.soort === 'eisen' && b.soort === 'eis') r.push([b.eis.id, b.eis.nummer, b.eis.titel, 'gekozen', b.eis.markering, b.eis.reden, b.eis.bron, b.eis.leden.join(' ')].map(csvVeld).join(','));
    if (d.soort === 'afgevallen' && b.soort === 'tabel') b.rijen.forEach((x) => r.push([x[0], '', x[1], 'afgevallen', x[2], x[3], x[4], ''].map(csvVeld).join(',')));
  }));
  return r.join('\r\n') + '\r\n';
}
function naarHtml(doc) {
  const r = ['<!doctype html><html lang="nl"><head><meta charset="utf-8"><title>' + esc(doc.titel) + '</title>',
    '<style>body{font:16px/1.5 system-ui,sans-serif;max-width:50rem;margin:2rem auto;padding:0 1rem}table{border-collapse:collapse;width:100%;font-size:.85em}td,th{border:1px solid #999;padding:.25rem .4rem;text-align:left;vertical-align:top}.stempel{font-weight:700;letter-spacing:.1em}.melding{border-left:4px solid #b00;padding:.25rem .75rem;background:#fdf3f3}.bron{color:#444;font-size:.9em}</style></head><body>',
    '<h1>' + esc(doc.titel) + '</h1><p><span class="stempel">' + esc(doc.stempel) + '</span> · kenmerk ' + esc(doc.kenmerk) + '</p>'];
  doc.delen.forEach((d) => {
    r.push('<section data-deel="' + esc(d.soort) + '"><h2>' + esc(d.titel) + '</h2>');
    d.blokken.forEach((b) => {
      if (b.soort === 'kop') r.push('<h3>' + esc(b.tekst) + '</h3>');
      else if (b.soort === 'alinea') r.push('<p>' + esc(b.tekst) + '</p>');
      else if (b.soort === 'melding') r.push('<p class="melding">' + esc(b.tekst) + '</p>');
      else if (b.soort === 'lijst') r.push('<ul>' + b.punten.map((p) => '<li>' + esc(p) + '</li>').join('') + '</ul>');
      else if (b.soort === 'tabel') r.push('<table><thead><tr>' + b.kolommen.map((k) => '<th>' + esc(k) + '</th>').join('') + '</tr></thead><tbody>' +
        b.rijen.map((rij) => '<tr>' + rij.map((c) => '<td>' + esc(c) + '</td>').join('') + '</tr>').join('') + '</tbody></table>');
      else if (b.soort === 'eis') r.push('<article data-eis="' + esc(b.eis.id) + '"><h4>' + esc(b.eis.nummer + ' ' + b.eis.titel) + (b.eis.markering ? ' <small>(' + esc(b.eis.markering) + ')</small>' : '') + '</h4><ol>' +
        b.eis.leden.map((l) => '<li>' + esc(l) + '</li>').join('') + '</ol><p class="bron">Bron: ' + esc(b.eis.bron || 'geen bron opgegeven') + '</p>' +
        (b.eis.voetnoten.length ? '<ul class="bron">' + b.eis.voetnoten.map((v) => '<li>' + esc(v) + '</li>').join('') + '</ul>' : '') + '</article>');
    });
    r.push('</section>');
  });
  r.push('<hr><p class="bron">' + esc(doc.voetnoot) + '</p></body></html>');
  return r.join('\n');
}

export function exporteer(document, vorm) {
  const naam = slug(document.titel) + (document.status === 'definitief' ? '' : '-concept');
  if (vorm === 'markdown') return { naam: naam + '.md', mime: 'text/markdown', inhoud: naarMarkdown(document) };
  if (vorm === 'csv') return { naam: naam + '.csv', mime: 'text/csv', inhoud: naarCsv(document) };
  if (vorm === 'html') return { naam: naam + '.html', mime: 'text/html', inhoud: naarHtml(document) };
  if (vorm === 'json') return { naam: naam + '.json', mime: 'application/json', inhoud: JSON.stringify(document, null, 2) };
  if (vorm === 'docx') throw new KernFout('vorm-niet-beschikbaar', 'Word-export zit nog niet in de voorlopige kern; gebruik voorlopig html of markdown.');
  throw new KernFout('vorm-onbekend', 'Onbekende exportvorm: ' + vorm);
}

// ------------------------------------------------------------------------------------- opslaan en laden

export function bewaar(dossier) { return JSON.stringify(dossier); }

export function laad(tekst) {
  let d;
  try { d = JSON.parse(tekst); } catch (e) { throw new KernFout('dossier-onleesbaar', 'Dit is geen leesbaar dossier (geen geldige JSON).'); }
  if (!d || typeof d !== 'object' || d.vorm !== 1) throw new KernFout('vorm-onbekend', 'Dit dossier heeft een onbekende vorm.');
  ['id', 'invoer', 'niveau', 'eisen', 'wijzigingen', 'bibliotheekstand', 'logboek', 'poort'].forEach((k) => {
    if (d[k] == null) throw new KernFout('dossier-onleesbaar', 'In dit dossier ontbreekt het onderdeel "' + k + '".');
  });
  return d;
}
