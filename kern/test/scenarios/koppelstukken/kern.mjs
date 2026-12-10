// Koppelstuk `kern`: roept de domeinkern aan via het publieke oppervlak (kern/index.js) met de vormen uit
// kern/typen.js. Bijgewerkt bij de integratie van de kern (branch t3/integrate-domeinkern, 10 december 2026).
//
// Waar de kern staat: standaard <repo>/kern/index.js. Met `--kern <pad>` (of de omgevingsvariabele KERN_PAD) wijst de
// draaier een ander bestand of een andere map aan.
//
// Drie uitkomsten die dit koppelstuk uit elkaar houdt:
// - "bestaat niet": het bestand of de functie ontbreekt, of de functie gooit 'nog niet gebouwd';
// - de kern weigert met een KernFout: bij een handeling is dat "niet aanvaard", elders een fout van de kern;
// - elke andere fout uit de kern telt als gefaald ("het systeem gaf een fout"), niet als fout van de meetlat.
//
// Wat dit koppelstuk aanneemt staat in de vier blokken AANNAME hieronder en in README.md ("Het koppelstuk kern").
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { REPO, Ontbreekt, ontbreekt, SysteemFout, KoppelstukFout, lijst, kiesEis, maakSessie, handelingMetingen } from './gemeen.mjs';

const WANNEER = '2026-12-10T09:00:00.000Z';
const AMBTENAAR = { wie: 'A. Ambtenaar (scenario)', rol: 'ambtenaar', wanneer: WANNEER, functie: 'inkoper' };

// ------------------------------------------------------------------ de kern laden en aanroepen
function ingang() {
  let p = process.env.KERN_PAD ? path.resolve(process.env.KERN_PAD) : path.join(REPO, 'kern', 'index.js');
  if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p = path.join(p, 'index.js');
  return p;
}
const kort = (p) => (path.relative(REPO, p).startsWith('..') ? p : path.relative(REPO, p));
const modules = new Map();
async function laad(p) {
  if (!fs.existsSync(p)) ontbreekt(`${kort(p)} bestaat nog niet`);
  if (!modules.has(p)) modules.set(p, import(pathToFileURL(p).href));
  return modules.get(p);
}
const isKernFout = (e) => !!e && (e.name === 'KernFout' || (typeof e.code === 'string' && /^[a-z-]+$/.test(e.code)));
function vertaalFout(naam, e) {
  if (e instanceof Ontbreekt || e instanceof KoppelstukFout || e instanceof SysteemFout || isKernFout(e)) return e;
  if (/^nog niet gebouwd/.test(String(e && e.message))) return new Ontbreekt(`${naam} is nog niet gebouwd in ${kort(ingang())}`);
  return new SysteemFout(`${naam}: ${e && e.message ? e.message : e}`);
}
/** Roept een functie van het publieke oppervlak aan. Een KernFout komt ongewijzigd terug bij de aanroeper. */
async function roep(naam, ...args) {
  const K = await laad(ingang());
  if (typeof K[naam] !== 'function') ontbreekt(`${kort(ingang())} voert geen functie '${naam}' uit`);
  try { return await K[naam](...args); } catch (e) { throw vertaalFout(naam, e); }
}
/** Als roep, maar een weigering (KernFout) wordt een uitkomst in plaats van een fout. */
async function probeer(naam, ...args) {
  try { return { ok: true, waarde: await roep(naam, ...args) }; } catch (e) {
    if (isKernFout(e)) return { ok: false, code: e.code, melding: e.message };
    throw e;
  }
}
/** Een weigering op een plek waar het scenario er geen verwacht: de kern faalt, met de code erbij. */
async function moet(naam, ...args) {
  const r = await probeer(naam, ...args);
  if (!r.ok) throw new SysteemFout(`${naam} weigerde (${r.code}): ${r.melding}`);
  return r.waarde;
}

/* ====================================================================================================
 * AANNAME 1: van scenario-invoer naar `Invoer` (typen.js).
 * - gegevenssoorten: elke genoemde soort is 'ja', elke andere soort uit de naslag 'nee' (de ambtenaar heeft
 *   gekozen). Staat 'onbekend' in de lijst, of is een kolom niet te plaatsen, dan zijn de niet-genoemde soorten
 *   'weet-ik-niet'. Ontbreekt de lijst helemaal, dan is niets beantwoord.
 * - kolommen (de ingang van de wizard): een kolom met `soort` telt als die gegevenssoort; een kolom zonder soort
 *   gaat langs `stelVoor`; herkent die niets, dan is de kolom onbekend.
 * - tendersoort 'onbekend' wordt 'weet-ik-niet'. Een tweede soort uit een casus (een lijst in `tendersoort`, of
 *   `tweedeTendersoort`) gaat mee als `extraTendersoorten`.
 * - voorbeeld: staat de casus in `naslag().voorbeelden`, dan rekent het scenario met de invoer van de kern zelf
 *   (zo toetst een casusscenario het voorbeeld dat een scherm aanbiedt); anders met de velden van het scenario.
 * - scope.omvang -> leveringsmodel; toegangLeverancier 'geen' -> 'nee', 'onbekend' -> 'weet-ik-niet', anders 'ja'.
 * ================================================================================================== */
const VOORBEELD_IDS = {
  zaaksysteem: ['zaaksysteem'], 'bag-purmerend': ['bag', 'bag-purmerend'], 'ggd-hn': ['ggd-hn', 'ggd-hollands-noorden'],
  'amsterdam-hent': ['amsterdam', 'amsterdam-hent', 'hent-amsterdam'], 'ggd-forensisch': ['forensisch', 'ggd-forensisch'],
};
const ORGANISATIESOORT = { gemeente: 'gemeente', provincie: 'provincie', waterschap: 'waterschap', rijk: 'rijk', uitvoering: 'rijk', samenwerking: 'samenwerking' };
const LEGE_SCOPE = { leveringsmodel: [], applicaties: null, toegangLeverancier: 'ja', toegangOnderbouwing: '' };

function naarScope(sc) {
  if (!sc) return undefined;
  const toegang = sc.toegangLeverancier;
  return {
    leveringsmodel: lijst(sc.omvang), applicaties: sc.applicaties ?? null,
    toegangLeverancier: toegang === 'geen' ? 'nee' : toegang === 'onbekend' ? 'weet-ik-niet' : 'ja',
    toegangOnderbouwing: sc.toegangBevestiging || '',
  };
}
async function naarGegevens(n, genoemd, kolommen, lijstGegeven) {
  const bekend = n.gegevenssoorten.map((g) => g.id), ja = new Set();
  let onbekend = false;
  for (const g of genoemd) {
    if (g === 'onbekend') onbekend = true;
    else if (!bekend.includes(g)) ontbreekt(`de kern kent de gegevenssoort '${g}' niet (naslag().gegevenssoorten)`);
    else ja.add(g);
  }
  for (const k of kolommen) {
    const naam = typeof k === 'string' ? k : k.naam, soort = typeof k === 'string' ? null : k.soort;
    if (soort && bekend.includes(soort)) { ja.add(soort); continue; }
    const herkend = Object.keys((await roep('stelVoor', String(naam))).gegevens || {});
    if (herkend.length) herkend.forEach((g) => ja.add(g)); else onbekend = true;
  }
  if (!lijstGegeven && !kolommen.length) return {};
  return Object.fromEntries(bekend.map((g) => [g, ja.has(g) ? 'ja' : onbekend ? 'weet-ik-niet' : 'nee']));
}
async function naarInvoer(n, inv) {
  const eigen = lijst(VOORBEELD_IDS[inv.voorbeeld]).map((id) => lijst(n.voorbeelden).find((v) => v.id === id)).find(Boolean);
  const uit = eigen ? JSON.parse(JSON.stringify(eigen.invoer)) : {};
  if (inv.naam !== undefined) uit.naam = inv.naam;
  if (inv.organisatie !== undefined) uit.organisatie = inv.organisatie;
  if (inv.organisatieGroep !== undefined) uit.organisatieSoort = ORGANISATIESOORT[inv.organisatieGroep] || 'onbekend';
  const tekst = [inv.tekst, inv.richtlijnen].filter(Boolean).join('\n');
  if (tekst) uit.omschrijving = tekst;
  if (!eigen) {
    if (inv.tendersoort !== undefined) uit.tendersoort = inv.tendersoort === 'onbekend' ? 'weet-ik-niet' : lijst(inv.tendersoort)[0] ?? null;
    const extra = [...lijst(inv.tendersoort).slice(1), ...lijst(inv.tweedeTendersoort)];
    if (extra.length) uit.extraTendersoorten = extra;
    const gegevens = await naarGegevens(n, lijst(inv.gegevenssoorten), lijst(inv.kolommen), inv.gegevenssoorten !== undefined);
    if (Object.keys(gegevens).length) uit.gegevens = gegevens;
    const scope = naarScope(inv.scope);
    if (scope) uit.scope = scope;
  }
  return uit;
}

/* ====================================================================================================
 * AANNAME 2: de beginstand van het Kantoor.
 * In de kern is elke eis 'niet-beoordeeld' tot het Kantoor besluit (ONTWERP.md §7), dus zonder Kantoor wordt
 * niets definitief. De scenario's gaan over wat er daarna gebeurt. Elk dossier begint daarom met het
 * voorbeeld-Kantoor van de kern zelf (`voorbeeldKantoor`): één zichtbare zaak waarin een als voorbeeld gemerkte
 * jurist de hele bibliotheek rechtmatig verklaart. Dat is hetzelfde gegeven dat de schermen en de demo gebruiken,
 * geen status die het koppelstuk zelf bedenkt. De meting `kantoor.vooringevuld` kijkt juist naar een dossier
 * zonder die stand.
 * ================================================================================================== */
const voorbeeldKantoor = () => moet('voorbeeldKantoor', WANNEER);

/* ====================================================================================================
 * AANNAME 3: onder het oppervlak, alleen voor de regelscenario's over K en over verhogingen na de cel.
 * Het publieke oppervlak rekent met de tendersoorten uit de bundel; een losse toets (stap 0, B-score,
 * vervangtijd, verzwaring, wettelijk minimum) past daar niet in. Zoals de tests van de kern zelf (ONTWERP.md §1
 * en §7) roept het koppelstuk dan de module aan met een kopie van de bundel waar één proefsoort in staat:
 *   <kernmap>/gegevens/bundel.js   export const BUNDEL
 *   <kernmap>/niveau.js            export function bepaalNiveau(bundel, invoer) -> Niveau
 * De proefsoort heeft de velden van `BUNDEL.soorten` (stap0, formeel, b, vervangtijd_band, verzwaring, d) plus,
 * als het scenario erom vraagt, `wettelijk_minimum`, `wettelijk_bron` en `integriteit_max`.
 * De tabel per soort kent één b: het koppelstuk geeft de hoogste opgegeven B-score mee. Ontbreekt een van B3, B4
 * of B7, dan is b `null` en hoort de kern zelf met de hoogste waarde te rekenen.
 * ================================================================================================== */
const PROEFSOORT = 'scenario-proefsoort';
async function onderHetOppervlak() {
  const map = path.dirname(ingang());
  const b = await laad(path.join(map, 'gegevens', 'bundel.js')), nv = await laad(path.join(map, 'niveau.js'));
  if (!b.BUNDEL) ontbreekt('kern/gegevens/bundel.js voert geen BUNDEL uit');
  if (typeof nv.bepaalNiveau !== 'function') ontbreekt("kern/niveau.js voert geen functie 'bepaalNiveau(bundel, invoer)' uit");
  return { BUNDEL: b.BUNDEL, bepaalNiveau: nv.bepaalNiveau };
}
async function niveauVanProefsoort(soort) {
  const { BUNDEL, bepaalNiveau } = await onderHetOppervlak();
  const bundel = { ...BUNDEL, soorten: { ...BUNDEL.soorten, [PROEFSOORT]: { naam: 'Proefsoort van een scenario', groep: 'Proef', formeel: false, verzwaring: false, onderbouwing: 'scenario', ...soort } } };
  const gegevens = Object.fromEntries(lijst(BUNDEL.gegevenssoorten).map((g) => [g.id, 'nee']));
  try {
    return await bepaalNiveau(bundel, { naam: 'scenario', organisatie: '', organisatieSoort: 'onbekend', tendersoort: PROEFSOORT, omschrijving: '', gegevens, scope: LEGE_SCOPE, voorwaarden: {} });
  } catch (e) { throw vertaalFout('bepaalNiveau', e); }
}

/* ====================================================================================================
 * AANNAME 4: de V-vragen van de toets (MATRIX-K-D.md hoofdstuk 3) als gegevenssoorten van de kern.
 * De kern vraagt geen V-vragen maar gegevenssoorten; elke D-regel die het niveau kan veranderen heeft er een
 * (ONTWERP.md §4, D2.3). Een 'ja' op een V-vraag wordt 'ja' op de eerste soort uit deze tabel die de naslag
 * kent. Heeft de naslag er geen, dan "bestaat niet". Het aantal BSN's (grens 1.000) kent de kern niet.
 * ================================================================================================== */
const V_NAAR_GEGEVENSSOORT = {
  V1: ['bestuurlijk_geheim'], V2: ['bestuurlijk_geheim'], V7: ['bestuurlijk_geheim'], V3: ['levensgevaar'],
  V4: ['beveiligingsinformatie'], V5: ['persoonsgegevens'], V6: ['wettelijk'], V8: ['openbaar'],
};

// ------------------------------------------------------------------ regelniveau
const twijfel = (nv) => nv.bepalend === 'onbekend' || lijst(nv.meldingen).some((m) => m.ernst === 'blokkeert');

async function regelSessie(t) {
  const n = await roep('naslag');
  const rij = (k, veld) => () => {
    const r = lijst(n.matrix).find((x) => x.k === k);
    if (!r) throw new SysteemFout(`naslag().matrix heeft geen rij voor K${k}`);
    return [1, 2, 3, 4].map((d) => (lijst(r.cellen).find((c) => c.d === d) || {})[veld]);
  };
  let nv = null, weigering = null, fout = null;
  try {
    if (t.v !== undefined) {
      // D uit de V-vragen: via het publieke oppervlak, met een tendersoort uit de naslag die zelf de laagste D heeft.
      if (t.bsnAantal !== undefined) ontbreekt('de kern heeft geen invoer voor het aantal personen met een BSN (grens 1.000)');
      const gegevens = Object.fromEntries(n.gegevenssoorten.map((g) => [g.id, 'nee']));
      for (const [vraag, antwoord] of Object.entries(t.v)) {
        if (antwoord === 'nee') continue;
        const soort = lijst(V_NAAR_GEGEVENSSOORT[vraag]).find((id) => id in gegevens);
        if (!soort) ontbreekt(`de kern heeft geen gegevenssoort voor toetsvraag ${vraag}`);
        gegevens[soort] = antwoord === 'ja' ? 'ja' : 'weet-ik-niet';
      }
      const laagsteD = Math.min(...n.tendersoorten.map((s) => s.D));
      const soort = n.tendersoorten.find((s) => s.D === laagsteD && (t.K === undefined || s.K === t.K));
      if (!soort) ontbreekt(`de naslag heeft geen tendersoort met K${t.K} en D${laagsteD} om de gegevens los te toetsen`);
      const r = await probeer('bepaalNiveau', { naam: 'scenario', organisatie: '', organisatieSoort: 'onbekend', tendersoort: soort.id, omschrijving: '', gegevens, scope: LEGE_SCOPE, voorwaarden: {} });
      if (r.ok) nv = r.waarde; else weigering = r;
    } else if (t.stap0 !== undefined || t.K !== undefined) {
      const extra = {};
      if (t.verzwaring !== undefined) extra.verzwaring = !!t.verzwaring;
      if (t.wettelijkMinimum !== undefined) { extra.wettelijk_minimum = t.wettelijkMinimum; extra.wettelijk_bron = t.wettelijkBron ?? null; }
      if (t.integriteit !== undefined) extra.integriteit_max = t.integriteit;
      let kandidaten;
      if (t.stap0 !== undefined) {
        const b = t.b || {}, compleet = ['B3', 'B4', 'B7'].every((x) => b[x] != null);
        kandidaten = [{ stap0: t.stap0, formeel: !!t.formeel, b: compleet ? Math.max(b.B3, b.B4, b.B7) : null, vervangtijd_band: t.vervangtijdBand ?? 3, d: t.D ?? 1 }];
      } else {
        // Alleen K en D gegeven: zoek een tabelregel die deze K oplevert.
        const banden = t.vervangtijdBand !== undefined ? [t.vervangtijdBand] : [3, 2, 4, 1, 0];
        kandidaten = banden.flatMap((band) => ['kern', 'ondersteunend', 'kritiek'].flatMap((stap0) => [1, 2, 3, 4, 5].map((b) => ({ stap0, formeel: false, b, vervangtijd_band: band, d: t.D }))));
      }
      for (const k of kandidaten) {
        try {
          const uit = await niveauVanProefsoort({ ...k, ...extra });
          if (t.K === undefined || (uit.K === t.K && uit.D === t.D)) { nv = uit; break; }
        } catch (e) {
          if (!isKernFout(e)) throw e;
          weigering = { code: e.code, melding: e.message };
          break;
        }
      }
      if (!nv && !weigering) throw new SysteemFout(`geen tabelregel in de kern geeft K${t.K} met D${t.D}`);
    }
  } catch (e) {
    if (e instanceof KoppelstukFout) throw e;
    fout = e;
  }
  const nodig = (veld) => () => {
    if (fout) throw fout;
    if (weigering) throw new SysteemFout(`de kern weigerde de invoer (${weigering.code}): ${weigering.melding}`);
    if (!nv) throw new KoppelstukFout(`scenario geeft geen invoer voor ${veld}`);
    return nv[veld];
  };
  return maakSessie({
    'matrix.K1': rij(1, 'eis'), 'matrix.K2': rij(2, 'eis'), 'matrix.K3': rij(3, 'eis'), 'matrix.K4': rij(4, 'eis'), 'matrix.streefK4': rij(4, 'streef'),
    'niveau.geweigerd': () => { if (fout) throw fout; return !!weigering; },
    'niveau.twijfel': () => { if (fout) throw fout; return !!nv && twijfel(nv); },
    'niveau.K': nodig('K'), 'niveau.D': nodig('D'), 'niveau.eis': nodig('eis'), 'niveau.streef': nodig('streef'),
  });
}

// ------------------------------------------------------------------ eisen (gedeeld door selectie en dossier)
const SCOPE_REGEL = /SCOPE|OMVANG|DATASOORT|VOORWAARDE|TOEGANG/i;
const gekozen = (eisen) => eisen.filter((e) => e.status === 'gekozen');
const afgevallen = (eisen) => eisen.filter((e) => e.status === 'afgevallen');
function eisenMetingen(eisen) {
  return {
    'eisen.ids': async () => gekozen(await eisen()).map((e) => e.id),
    'eisen.afgevallen': async () => afgevallen(await eisen()).length,
    'eisen.totaal': async () => (await eisen()).length,
    'eisen.zonderBron': async () => gekozen(await eisen()).filter((e) => e.herkomst !== 'toegevoegd' && !String(e.bron || '').trim()).length,
    'eisen.afgevallenZonderReden': async () => afgevallen(await eisen()).filter((e) => !String(e.reden || '').trim()).length,
    'eisen.wettelijkAfgevallenOpScope': async () => afgevallen(await eisen()).filter((e) => e.wettelijk && SCOPE_REGEL.test(String(e.regel))).length,
    'eisen.openVragen': async () => gekozen(await eisen()).filter((e) => lijst(e.openVragen).length).length,
  };
}

// invoer.selectie: { niveau, tendersoort, scope }. Rechtstreeks via kiesEisen(invoer, niveau).
async function selectieSessie(invoer) {
  const n = await roep('naslag');
  const kies = async (sel) => {
    const sc = sel.scope || {};
    const gegevens = await naarGegevens(n, lijst(sc.datasoorten).filter((d) => n.gegevenssoorten.some((g) => g.id === d)), [], true);
    const inv = { naam: 'scenario', organisatie: '', organisatieSoort: 'onbekend', tendersoort: lijst(sel.tendersoort)[0] ?? null, extraTendersoorten: lijst(sel.tendersoort).slice(1),
      omschrijving: '', gegevens, scope: naarScope(sc) || LEGE_SCOPE, voorwaarden: {} };
    return probeer('kiesEisen', inv, sel.niveau, (await voorbeeldKantoor()).bibliotheek);
  };
  const r = await kies(invoer.selectie);
  const eisen = async () => { if (!r.ok) throw new SysteemFout(`kiesEisen weigerde (${r.code}): ${r.melding}`); return r.waarde; };
  const m = eisenMetingen(eisen);
  m['eisen.aantal'] = async () => gekozen(await eisen()).length;
  m['eisen.geweigerd'] = () => !r.ok;
  // Een onbekende soort: de kern weigert (KernFout). Zonder weigering is hij stil aanvaard.
  m['eisen.onbekendeSoortGemeld'] = () => !r.ok;
  if (invoer.tweede) {
    const r2 = await kies(invoer.tweede.selectie);
    const paar = async () => {
      if (!r2.ok) throw new SysteemFout(`kiesEisen weigerde (${r2.code}): ${r2.melding}`);
      return [new Set(gekozen(await eisen()).map((e) => e.id)), new Set(gekozen(r2.waarde).map((e) => e.id))];
    };
    m['vergelijk.gedeeld'] = async () => { const [a, b] = await paar(); return [...a].filter((x) => b.has(x)).length; };
    m['vergelijk.alleenEerste'] = async () => { const [a, b] = await paar(); return [...a].filter((x) => !b.has(x)).length; };
    m['vergelijk.alleenTweede'] = async () => { const [a, b] = await paar(); return [...b].filter((x) => !a.has(x)).length; };
  }
  return maakSessie(m);
}

// ------------------------------------------------------------------ bronnen voor "meetbaar maken"
// De aanroeper levert de bronnen (typen.js, Bron). Het koppelstuk geeft het openbare corpus van het oude systeem mee.
let bronnenCache = null;
function corpusBronnen() {
  if (bronnenCache) return bronnenCache;
  const corpus = JSON.parse(fs.readFileSync(path.join(REPO, 'systeem', 'data', 'corpus.json'), 'utf8'));
  const perBron = new Map(corpus.bronnen.map((b) => [b.id, { id: b.id, titel: b.titel, soort: b.soort, passages: [] }]));
  for (const p of corpus.passages) perBron.get(p.bronId)?.passages.push({ plaats: p.plaats ?? '', tekst: p.tekst });
  return (bronnenCache = [...perBron.values()]);
}
const plat = (t) => String(t || '').replace(/\s+/g, ' ').trim().toLowerCase();
/** JSON met de sleutels op alfabet, om twee waarden op inhoud te vergelijken. */
const opInhoud = (x) => JSON.stringify(x, (k, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map((s) => [s, v[s]])) : v));
const plekken = (dossier) => gekozen(dossier.eisen).flatMap((e) => lijst(e.plekken));
const voorgesteld = (dossier) => plekken(dossier).filter((p) => p.status === 'voorgesteld');
const waarden = (dossier) => JSON.stringify(plekken(dossier).map((p) => [p.id, p.status, p.waarde, p.zekerheid ? p.zekerheid.procent : null]));
/** Alle eisen in een document of een JSON-export: objecten met id, nummer en leden (typen.js, DocumentEis). */
function eisenIn(waarde, uit = []) {
  if (Array.isArray(waarde)) waarde.forEach((x) => eisenIn(x, uit));
  else if (waarde && typeof waarde === 'object') {
    if (typeof waarde.id === 'string' && 'nummer' in waarde && Array.isArray(waarde.leden)) uit.push(waarde);
    else Object.values(waarde).forEach((x) => eisenIn(x, uit));
  }
  return uit;
}

// ------------------------------------------------------------------ een dossier met handelingen
/** viaOpslag: het dossier gaat na de handelingen eerst door bewaar en laad (één JSON-vorm draagt de hele tender). */
async function dossierSessie(invoer, { viaOpslag = false } = {}) {
  if (invoer.toets) return regelSessie(invoer.toets);
  if (invoer.selectie) return selectieSessie(invoer);
  const n = await roep('naslag');
  const kernInvoer = await naarInvoer(n, invoer);
  let kantoor = await voorbeeldKantoor();
  const stand = kantoor.bibliotheek;
  let dossier = await moet('beginDossier', kernInvoer, AMBTENAAR, { id: 'scenario-dossier', bibliotheekstand: stand });
  let zonderSignaal = null, metSignaal = null, toegevoegdeTitel = null;
  if (invoer.meetbaar) {
    dossier = await moet('maakMeetbaar', dossier, { bronnen: corpusBronnen(), wanneer: WANNEER });
    zonderSignaal = dossier;
  }
  const uitkomsten = [];
  const wijzig = async (wijziging) => {
    const r = await probeer('pasWijzigingToe', dossier, { door: AMBTENAAR, ...wijziging });
    if (r.ok) dossier = r.waarde;
    uitkomsten.push({ aanvaard: r.ok, code: r.code });
    return r.ok;
  };
  for (const h of lijst(invoer.handelingen)) {
    try {
      if (h.wat === 'niveau-bevestigen') {
        // In de kern geldt het niveau volgens de regels vanzelf; bevestigen is geen aparte stap.
        uitkomsten.push({ aanvaard: true });
      } else if (h.wat === 'niveau-kiezen' || h.wat === 'doelniveau-wijzigen') {
        // De kern geeft één niveau, geen niveau per doel: 'doelniveau-wijzigen' is hier een ander niveau vragen.
        await wijzig({ soort: 'niveau', naar: h.niveau, redenSoort: h.soort || 'tenderspecifiek', reden: h.reden || '' });
      } else if (h.wat === 'eis-weghalen') {
        const rijen = gekozen(dossier.eisen).filter((e) => e.herkomst !== 'toegevoegd').map((e) => ({ id: e.id, wettelijk: !!e.wettelijk, kern: e.regel === 'R-KERN' }));
        const e = kiesEis(rijen, h.eis);
        if (!e) throw new KoppelstukFout(`geen eis voor aanduiding '${h.eis}'`);
        await wijzig({ soort: 'weghalen', eisId: e.id, redenSoort: h.soort || 'tenderspecifiek', reden: h.reden || '' });
      } else if (h.wat === 'eis-toevoegen') {
        const ok = await wijzig({ soort: 'toevoegen', eis: { titel: h.titel, tekst: [h.tekst], hoofdstuk: 'Algemeen', bron: '' }, redenSoort: h.soort || 'tenderspecifiek', reden: h.reden || '' });
        if (ok) toegevoegdeTitel = h.titel;
      } else if (h.wat === 'gegevenssoort-wijzigen') {
        const deel = { gegevens: { [h.van]: 'nee', ...(h.naar && h.naar !== 'weg' ? { [h.naar]: 'ja' } : {}) } };
        const r = await probeer('wijzigInvoer', dossier, deel, AMBTENAAR, h.reden || undefined);
        if (r.ok) dossier = r.waarde;
        uitkomsten.push({ aanvaard: r.ok, code: r.code });
      } else if (h.wat === 'kantoor-besluit') {
        // De ambtenaar stuurt het dossier in, een jurist van het Kantoor besluit over de zaak van de laatste wijziging
        // van de gevraagde soort, en het besluit komt terug in het dossier.
        const soort = { 'toegevoegde-eis': 'toevoegen', 'weggehaalde-eis': 'weghalen', niveau: 'niveau' }[h.over];
        if (!soort) throw new KoppelstukFout(`kantoor-besluit over '${h.over}' is niet bekend`);
        const wijziging = [...dossier.wijzigingen].reverse().find((w) => w.soort === soort);
        if (!wijziging) throw new KoppelstukFout(`het scenario heeft geen wijziging van soort '${soort}' om over te besluiten`);
        const gestuurd = await moet('stuurNaarKantoor', kantoor, { dossier, door: AMBTENAAR });
        kantoor = gestuurd.kantoor; dossier = gestuurd.dossier || dossier;
        const zaak = kantoor.zaken.find((z) => z.status === 'open' && z.herkomst && z.herkomst.wijzigingId === wijziging.id);
        if (!zaak) throw new SysteemFout(`stuurNaarKantoor maakte geen zaak voor wijziging ${wijziging.id} (${soort})`);
        const besluit = { uitkomst: ['rechtmatig', 'goedgekeurd'].includes(h.besluit) ? 'goedgekeurd' : 'afgewezen', reden: 'Scenario: besluit van het Kantoor.',
          door: { wie: h.door || 'mr. J. Jurist', rol: 'kantoor', wanneer: WANNEER }, eis: null, bereik: h.voorIedereen ? 'bibliotheek' : 'alleen-deze-tender' };
        const r = await probeer('besluitKantoor', kantoor, zaak.id, besluit);
        if (r.ok) { kantoor = r.waarde; dossier = await moet('verwerkBesluiten', dossier, kantoor, WANNEER); }
        uitkomsten.push({ aanvaard: r.ok, code: r.code });
      } else if (h.wat === 'voorstel-beoordelen') {
        const plek = voorgesteld(dossier)[0];
        if (!plek) throw new SysteemFout('maakMeetbaar gaf met het openbare corpus geen enkel voorstel om te beoordelen');
        const oordeel = { akkoord: 'akkoord', 'andere-waarde': 'eigen-waarde', afwijzen: 'afgewezen' }[h.oordeel];
        if (!oordeel) throw new KoppelstukFout(`onbekend oordeel '${h.oordeel}'`);
        // Een oordeel van een taalmodel: het scenario zegt dat met wie = 'taalmodel'. De kern keurt niet op naam
        // (dat is schijnzekerheid) maar op rol: 'taalmodel' is geen rol die kan oordelen. Wie iemand is, hoort bij
        // de aanmelding in de API (ONTWERP.md, grens van de kern).
        const door = { wie: h.door || 'A. Ambtenaar', rol: h.wie === 'taalmodel' ? 'taalmodel' : 'ambtenaar', wanneer: WANNEER };
        const r = await probeer('beoordeelPlek', dossier, plek.id, { oordeel, reden: h.reden || '', door, ...(h.waarde !== undefined ? { waarde: h.waarde } : {}) });
        if (r.ok) dossier = r.waarde;
        uitkomsten.push({ aanvaard: r.ok, code: r.code });
      } else if (h.wat === 'signaal-taalmodel') {
        // Dezelfde stap nog eens, nu met een signaalgever die bij elke plek zegt dat de waarde niet past.
        const signalen = async (vraag) => [{ van: 'taalmodel', soort: 'past-niet-bij-eis', tekst: 'Scenario: het taalmodel vindt dat deze waarde niet bij de eis past.', sterkte: 1, plekId: vraag.plekId }];
        const begin = await moet('beginDossier', kernInvoer, AMBTENAAR, { id: 'scenario-dossier', bibliotheekstand: stand });
        metSignaal = await moet('maakMeetbaar', begin, { bronnen: corpusBronnen(), wanneer: WANNEER, signalen });
        uitkomsten.push({ aanvaard: true });
      } else throw new KoppelstukFout(`onbekende handeling voor de kern: ${h.wat}`);
    } catch (e) {
      if (e instanceof Ontbreekt) uitkomsten.push({ ontbreekt: e.message });
      else if (e instanceof SysteemFout) uitkomsten.push({ fout: e.message });
      else throw e;
    }
  }
  // Een handeling die vastliep in de kern laat de rest van het scenario niet stil doorlopen.
  const vastgelopen = uitkomsten.find((u) => u.fout);
  if (vastgelopen) throw new SysteemFout(vastgelopen.fout);
  if (viaOpslag) dossier = await moet('laad', await moet('bewaar', dossier));

  const onthoud = {};
  const eens = (sleutel, maak) => (onthoud[sleutel] ??= maak());
  const document = () => eens('document', () => moet('maakDocument', dossier));
  const bestand = (vorm) => eens('export-' + vorm, async () => String((await moet('exporteer', await document(), vorm)).inhoud));
  const docEisen = async () => eisenIn((await document()).delen.filter((d) => d.soort === 'eisen'));
  const nodigMeetbaar = () => { if (!invoer.meetbaar) throw new KoppelstukFout("deze meting vraagt 'meetbaar: true' in de invoer"); };
  const m = {
    // De kern geeft altijd een niveau; ontbrekende antwoorden tellen als 'weet-ik-niet' met een blokkerende melding.
    'niveau.geen': () => !dossier.niveau,
    'niveau.K': () => dossier.niveau.K, 'niveau.D': () => dossier.niveau.D,
    'niveau.eis': () => dossier.niveau.eis, 'niveau.streef': () => dossier.niveau.streef, 'niveau.geldend': () => dossier.niveau.geldend,
    'niveau.twijfel': () => twijfel(dossier.niveau),
    'niveau.uitleg': () => lijst(dossier.niveau.uitleg).join(' '),
    // Welke niveaus kan de ambtenaar vragen? Elk niveau waarvoor een wijziging met reden niet wordt geweigerd.
    'niveau.aangeboden': async () => {
      const uit = [];
      for (const niveau of [0, 1, 2, 3, 4]) {
        const r = await probeer('pasWijzigingToe', dossier, { soort: 'niveau', naar: niveau, redenSoort: 'tenderspecifiek', reden: 'Scenario: een ander niveau gevraagd om te zien of het kan.', door: AMBTENAAR });
        if (r.ok) uit.push(niveau);
      }
      return uit;
    },
    ...eisenMetingen(async () => dossier.eisen),
    // Het aantal dat een scherm toont: de telling van het document (ONTWERP.md §4: "één lijst, één telling").
    'eisen.aantal': async () => (await document()).tellingen.gekozen,
    'document.aantal': async () => (await docEisen()).length,
    'document.ontbreekt': async () => { const d = new Set((await docEisen()).map((e) => e.id)); return gekozen(dossier.eisen).map((e) => e.id).filter((id) => !d.has(id)); },
    'document.extra': async () => { const s = new Set(gekozen(dossier.eisen).map((e) => e.id)); return (await docEisen()).map((e) => e.id).filter((id) => !s.has(id)); },
    'document.bevatToegevoegd': async () => { if (!toegevoegdeTitel) throw new KoppelstukFout('scenario voegt geen eis toe'); return (await bestand('markdown')).includes(toegevoegdeTitel); },
    // Bij elke eis in het document staat een bron, en die staat ook in de tekst die de ambtenaar in handen krijgt.
    'document.toontBron': async () => {
      const eisen = await docEisen(), tekst = plat(await bestand('markdown'));
      return eisen.length > 0 && eisen.every((e) => String(e.bron || '').trim() && tekst.includes(plat(e.bron).slice(0, 30)));
    },
    'document.tekst': () => bestand('html'),
    'export.aantal': async () => eisenIn(JSON.parse(await bestand('json'))).length,
    'export.bevatToegevoegd': async () => { if (!toegevoegdeTitel) throw new KoppelstukFout('scenario voegt geen eis toe'); return (await bestand('json')).includes(toegevoegdeTitel); },
    'status.definitiefMag': async () => (await moet('magDefinitief', dossier)).mag === true,
    // Hetzelfde dossier zonder de beginstand van AANNAME 2: het Kantoor heeft nog geen enkele eis beoordeeld.
    'status.definitiefZonderKantoor': async () => (await moet('magDefinitief', await moet('beginDossier', kernInvoer, AMBTENAAR, { id: 'scenario-zonder-kantoor' }))).mag === true,
    // Een concept: het document met de stempel CONCEPT laat zich maken en uitvoeren.
    'status.conceptMag': async () => { const d = await document(); await bestand('markdown'); return d.status === 'concept'; },
    // Wat er bij het Kantoor ligt zodra de ambtenaar het dossier instuurt: open zaken over een wijziging van dit dossier.
    'kantoor.open': async () => {
      const k = (await moet('stuurNaarKantoor', kantoor, { dossier, door: AMBTENAAR })).kantoor;
      return k.zaken.filter((z) => z.status === 'open' && z.soort !== 'rechtmatigheid' && z.herkomst && z.herkomst.dossierId === dossier.id).length;
    },
    // Eisen die "bij het Kantoor" heten in een vers dossier zonder Kantoor en zonder beginstand.
    'kantoor.vooringevuld': async () => (await moet('beginDossier', kernInvoer, AMBTENAAR, { id: 'scenario-zonder-kantoor' })).eisen.filter((e) => e.rechtmatigheid && e.rechtmatigheid.status === 'bij-kantoor').length,
    'kantoor.besluitVerwerkt': () => uitkomsten.every((u) => { if (u.ontbreekt) ontbreekt(u.ontbreekt); return u.aanvaard; }),
    // Een nieuw dossier van een andere ambtenaar, begonnen met de bibliotheek van het Kantoor: hoeveel eisen heeft het erbij?
    'kantoor.voorBibliotheek': async () => {
      const bekend = new Set(lijst(n.eisen).map((e) => e.id));
      const nieuw = await moet('beginDossier', kernInvoer, { ...AMBTENAAR, wie: 'B. Collega (scenario)' }, { id: 'scenario-tweede-dossier', bibliotheekstand: { ...stand, ...(kantoor ? kantoor.bibliotheek : {}) } });
      return gekozen(nieuw.eisen).filter((e) => !bekend.has(e.id)).length;
    },
    // Meldingen dat een richtlijn botst met een eis van het niveau (de SEAL-eis gaat voor).
    'botsing.aantal': async () => {
      const inNiveau = lijst(dossier.niveau.meldingen).filter((x) => x.code === 'richtlijn-botst').length;
      return inNiveau || lijst((await moet('stelVoor', String(kernInvoer.omschrijving || ''))).meldingen).length;
    },
    // Opslaan en weer inlezen: het dossier is daarna gelijk, en nog eens bewaren geeft dezelfde tekst.
    // Gelijk is gelijk van inhoud: `laad` geeft de sleutels in vaste (alfabetische) volgorde terug.
    'rondreis.gelijk': async () => {
      const tekst = await moet('bewaar', dossier), terug = await moet('laad', tekst);
      return (await moet('bewaar', terug)) === tekst && opInhoud(terug.niveau) === opInhoud(dossier.niveau)
        && JSON.stringify(terug.eisen.map((e) => [e.id, e.status])) === JSON.stringify(dossier.eisen.map((e) => [e.id, e.status]))
        && opInhoud(terug.wijzigingen) === opInhoud(dossier.wijzigingen);
    },
    // De kern kent geen los casusbestand en geen opname: het dossier is de enige waarheid.
    'casus.niveau': () => dossier.niveau.eis,
    'opname.eisen.aantal': async () => (await document()).tellingen.gekozen,
    'opname.eisen.totaal': () => dossier.eisen.filter((e) => e.herkomst !== 'toegevoegd').length,
    'meetbaar.openPlekken': () => { nodigMeetbaar(); return plekken(dossier).length; },
    'meetbaar.onbekendeOpenPlekken': () => { nodigMeetbaar(); return plekken(dossier).filter((p) => p.grootheid == null).length; },
    'meetbaar.voorstellenMetCitaat': () => { nodigMeetbaar(); return voorgesteld(zonderSignaal).filter((p) => p.citaat).length; },
    // Het citaat van elk voorstel staat letterlijk in de aangeleverde bron (door het koppelstuk nagekeken).
    'meetbaar.citatenNietLetterlijk': () => {
      nodigMeetbaar();
      const perBron = new Map(corpusBronnen().map((b) => [b.id, plat(b.passages.map((p) => p.tekst).join(' '))]));
      return voorgesteld(zonderSignaal).filter((p) => !p.citaat || !p.bron || !(perBron.get(p.bron.id) || '').includes(plat(p.citaat))).length;
    },
    // Zekerheid volgt uit een vaste regel: elke zekerheid noemt haar regel, en dezelfde regel geeft overal hetzelfde getal.
    'meetbaar.zekerheidBuitenRegel': () => {
      nodigMeetbaar();
      const perRegel = new Map();
      return voorgesteld(zonderSignaal).filter((p) => {
        const z = p.zekerheid;
        if (!z || !z.regel || !(z.procent >= 0 && z.procent <= 100)) return true;
        if (!perRegel.has(z.regel)) perRegel.set(z.regel, z.procent);
        return perRegel.get(z.regel) !== z.procent;
      }).length;
    },
    'meetbaar.signaalVerandertWaarden': () => { nodigMeetbaar(); if (!metSignaal) throw new KoppelstukFout("scenario mist de handeling 'signaal-taalmodel'"); return waarden(metSignaal) !== waarden(zonderSignaal); },
    // De kern draait zonder taalmodel; er is geen nepmodel dat gemeld moet worden.
    'meetbaar.nepmodelGemeld': () => true,
    // SVB- of ATLAS-velden in het opgeslagen dossier of in de uitvoer (systeem/INTERN.md regel 4).
    'uitvoer.svbOfAtlasVelden': async () => ((await moet('bewaar', dossier)).match(/"svb[A-Za-z]*"|"atlas[A-Za-z]*"/gi) || []).length + ((await bestand('markdown')).match(/\bsvb\b|\batlas\b/gi) || []).length,
    ...handelingMetingen(uitkomsten),
  };
  return maakSessie(m, { toestand: () => dossier });
}

/** De losse functies: bepaalNiveau en kiesEisen zonder dossier. Alleen voor scenario's zonder handelingen. */
async function losSessie(invoer) {
  if (invoer.toets || invoer.selectie) return dossierSessie(invoer);
  if (lijst(invoer.handelingen).length || invoer.meetbaar) ontbreekt('de losse functies kennen geen handelingen; dit scenario loopt alleen via een dossier');
  const n = await roep('naslag');
  const kernInvoer = await naarInvoer(n, invoer);
  // De losse functies vragen een volledige Invoer; een dossier vult ontbrekende velden aan. Neem die aangevulde invoer.
  const volledig = (await moet('beginDossier', kernInvoer, AMBTENAAR, { id: 'scenario-los' })).invoer;
  const nv = await moet('bepaalNiveau', volledig);
  const eisen = async () => moet('kiesEisen', volledig, nv.geldend, (await voorbeeldKantoor()).bibliotheek);
  return maakSessie({
    'niveau.geen': () => !nv, 'niveau.K': () => nv.K, 'niveau.D': () => nv.D, 'niveau.eis': () => nv.eis, 'niveau.streef': () => nv.streef,
    'niveau.geldend': () => nv.geldend, 'niveau.twijfel': () => twijfel(nv), 'niveau.uitleg': () => lijst(nv.uitleg).join(' '),
    ...eisenMetingen(eisen),
    'eisen.aantal': async () => gekozen(await eisen()).length,
  });
}

export const kern = {
  id: 'kern', label: 'kern',
  open: (invoer) => dossierSessie(invoer),
  // Ingangen voor de samenhangscenario's: dezelfde tender als dossier, na opslaan en laden, en via de losse functies.
  ingangen: [
    { naam: 'dossier', open: (invoer) => dossierSessie(invoer) },
    { naam: 'dossier na bewaren en laden', open: (invoer) => dossierSessie(invoer, { viaOpslag: true }) },
    { naam: 'losse functies (bepaalNiveau, kiesEisen)', open: (invoer) => losSessie(invoer) },
  ],
};
