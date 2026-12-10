// De selectie van eisen: zelfde regels en volgorde als contracten/regels/selecteer.py, op bundel.eisen en
// bundel.selectie. Elke eis van de bibliotheek komt terug, gekozen of afgevallen, met regel en reden.
// Daarna de laag van het Kantoor: rechtmatigheid, vervangen teksten, vervallen en toegevoegde eisen.
// Concept, opgesteld met hulp van AI; geen juridisch advies.

import { KernFout } from './fout.js';
import { grootheidVan } from './meetregels.js';

/** @typedef {import('./typen.js').Invoer} Invoer */
/** @typedef {import('./typen.js').Eis} Eis */
/** @typedef {import('./typen.js').Bibliotheekstand} Bibliotheekstand */

const ANTWOORDEN = ['ja', 'nee', 'weet-ik-niet'];
const PLEK = /\[INVULLEN:\s*([^\]]*)\]/g;
const heeftTekst = (x) => !!String(x ?? '').trim();
const raakt = (set, lijst) => (lijst || []).some((x) => set.has(x));
const gesorteerd = (set) => [...set].sort().join(', ');
const vul = (tekst, w) => String(tekst).replace(/\{(\w+)\}/g, (m, k) => (k in w ? w[k] : m));

// ------------------------------------------------------------------------------------- de selectieregels

// R-KERN: eis-id → reden (lijst, hoofdstuk of trefwoord in het id, min de uitzonderingen).
function kernEisen(bundel) {
  const { eisen, uitzonderingen = {}, hoofdstukken = {}, id_trefwoorden: trefwoorden = {} } = bundel.selectie.kern;
  const kern = new Map();
  bundel.eisen.forEach(({ id, hoofdstuk }) => {
    if (Object.hasOwn(eisen, id)) kern.set(id, eisen[id]);
    else if (Object.hasOwn(uitzonderingen, id)) return;
    else if (Object.hasOwn(hoofdstukken, hoofdstuk)) kern.set(id, hoofdstukken[hoofdstuk]);
    else {
      const woord = Object.keys(trefwoorden).find((w) => id.includes(w));
      if (woord !== undefined) kern.set(id, trefwoorden[woord]);
    }
  });
  return kern;
}

// eis-id → de scope- of omvanggroep waarin de eis zit.
const perEis = (groepen) => new Map(groepen.flatMap((g) => g.eisen.map((id) => [id, g])));

function redenNiveau(e, niveau) {
  const laag = Math.min(...e.niveaus), hoog = Math.max(...e.niveaus);
  if (niveau < laag) return `Geldt pas vanaf SEAL-${laag}: ${e.afvalreden_niveau}`;
  if (niveau > hoog) return `Op SEAL-${niveau} vervangen door een strengere variant van deze eis (geldt t/m SEAL-${hoog}).`;
  return e.afvalreden_niveau;
}

// Vorm in de aanbesteding. Een geschiktheidseis die de markt kan beperken is op SEAL-3/4 alleen een knock-out met motivering.
function vormVan(e, niveau) {
  if (e.vorm === 'geschiktheid' && e.letop === 'kan-markt-beperken' && niveau >= 3 && !e.motivering_knockout) {
    return { vorm: 'pve', opmerking: 'Geen knock-out: geschiktheidseis die de markt kan beperken heeft op SEAL-3/4 een motiveringszin nodig; opgenomen als programma-van-eisen-eis.' };
  }
  return { vorm: e.vorm, opmerking: e.motivering_knockout || '' };
}

/**
 * De selectie zelf, met dezelfde mogelijkheden als selecteer.py (meerdere tendersoorten).
 * @param {Object} bundel
 * @param {Object} vraag
 * @param {number} vraag.niveau
 * @param {string[]} vraag.tendersoorten
 * @param {string[]} vraag.scopes         Leeg is onbekend: dan valt niets af op scope.
 * @param {number|null} vraag.applicaties  null is onbekend: dan valt niets af op omvang.
 * @param {string[]} vraag.datasoorten
 * @param {Object<string, {antwoord: string, onderbouwing?: string}>} vraag.voorwaarden
 * @param {boolean} vraag.geenToegang     Onderbouwd vastgelegd dat de leverancier geen toegang heeft.
 * @returns {{eis: Object, status: 'gekozen'|'afgevallen', regel: string, reden: string, vorm: string, openVraag: string|null}[]}
 */
export function selecteer(bundel, vraag) {
  const sel = bundel.selectie, { niveau } = vraag;
  const tenders = new Set(vraag.tendersoorten), scopes = new Set(vraag.scopes);
  scopes.forEach((s) => { if (!Object.hasOwn(sel.scopes, s)) throw new KernFout('invoer-ongeldig', 'Onbekend leveringsmodel: ' + s); });
  // R-DATASOORT-STANDAARD: gebruik door personen, logs en telemetrie zijn persoonsgegevens, ook als "openbaar" is gekozen.
  // De invoer kent geen onderbouwde uitzondering daarop.
  const ds = new Set([...vraag.datasoorten, 'persoonsgegevens']);
  [...ds].forEach((x) => (sel.datasoorten_impliceert?.[x] || []).forEach((y) => ds.add(y)));
  const kern = kernEisen(bundel), scopeGroep = perEis(sel.scope_groepen), omvangGroep = perEis(sel.omvang_groepen);
  const klassen = sel.omvang_klassen, n = vraag.applicaties;
  const klasse = n ? Object.keys(klassen).filter((k) => n >= klassen[k].vanaf_applicaties)
    .sort((a, b) => klassen[b].vanaf_applicaties - klassen[a].vanaf_applicaties)[0] : null;
  const gevoelig = raakt(ds, sel.omvang_nooit_bij_datasoorten);

  // De regels voor een eis die niet kern en niet wettelijk-altijd is: { regel, reden } als hij afvalt, anders { openVraag }.
  function toets(e) {
    let openVraag = null;
    const g = scopeGroep.get(e.id);
    if (g && scopes.size && !raakt(scopes, g.geldtVoor)) {
      if (!g.vereist_toegang_bevestiging || vraag.geenToegang) return { regel: 'R-SCOPE', reden: vul(g.reden, { scope: gesorteerd(scopes) }) };
      openVraag = 'scope-toegang';   // R-SCOPE-FEITELIJK: de eis blijft staan tot toegang aantoonbaar nee is
    }
    const og = omvangGroep.get(e.id);
    if (og && klasse && !gevoelig && klassen[klasse].vanaf_applicaties < klassen[og.minimaal].vanaf_applicaties) {
      return { regel: 'R-OMVANG', reden: vul(og.reden, { applicaties: n, klasse }) };
    }
    if (e.datasoorten?.length && !raakt(ds, e.datasoorten)) {
      return { regel: 'R-DATASOORT', reden: `Vervalt: de scope bevat geen ${e.datasoorten.join(' of ')} (datasoort van deze scope: ${gesorteerd(ds)}).` };
    }
    const { voorwaarde: c, voorwaardetekst } = e.wettelijk;
    const vervalt = (waarom) => ({ regel: 'R-VOORWAARDE', reden: `Vervalt: voorwaarde "${c}" ${waarom}. ${voorwaardetekst}` });
    if (!c) return { openVraag };
    if (Object.hasOwn(sel.voorwaarden_afgeleid, c)) return raakt(ds, sel.voorwaarden_afgeleid[c]) ? { openVraag } : vervalt('geldt niet');
    const antwoord = vraag.voorwaarden[c];
    if (antwoord?.antwoord === 'ja') return { openVraag };
    if (antwoord?.antwoord === 'nee' && heeftTekst(antwoord.onderbouwing)) return vervalt('is beantwoord met nee');
    return { openVraag: openVraag || c };   // niet beantwoord, of nee zonder onderbouwing: de eis blijft staan
  }

  return bundel.eisen.map((e) => {
    const af = (regel, reden) => ({ eis: e, status: 'afgevallen', regel, reden, vorm: e.vorm, openVraag: null });
    if (!e.niveaus.includes(niveau)) return af('R-NIVEAU', redenNiveau(e, niveau));
    if (!kern.has(e.id) && e.tendersoorten?.length && !raakt(tenders, e.tendersoorten)) return af('R-TENDER', e.afvalreden_tender);
    const uitkomst = kern.has(e.id) || e.wettelijk.altijd ? { openVraag: null } : toets(e);
    if (uitkomst.regel) return af(uitkomst.regel, uitkomst.reden);
    const { vorm, opmerking } = vormVan(e, niveau);
    const regel = kern.has(e.id) ? 'R-KERN' : e.wettelijk.altijd ? 'R-WETTELIJK' : 'R-GEKOZEN';
    const reden = [kern.get(e.id), e.reden || 'Geldt op dit niveau en voor deze scope.', opmerking].filter(Boolean).join(' ');
    return { eis: e, status: 'gekozen', regel, reden, vorm, openVraag: uitkomst.openVraag };
  });
}

// ------------------------------------------------------------------------------------- de eis in een dossier

/**
 * De open plekken in de leden van een eis, genummerd in tekstvolgorde. `grootheid` is de meetregel die de
 * plek kent (meetregels.js), of null: dan blijft de plek eerlijk open.
 * @param {string} eisId
 * @param {string[]} leden
 */
export function plekkenVan(eisId, leden) {
  const uit = [];
  leden.forEach((tekst, lid) => {
    for (const m of String(tekst).matchAll(PLEK)) {
      const id = eisId + '#' + (uit.length + 1), label = m[1].trim();
      uit.push({ id, lid, label, grootheid: grootheidVan({ tekst: leden }, { id, lid, label }),
        status: 'open', waarde: null, citaat: null, bron: null, zekerheid: null, alternatieven: [], oordeel: null });
    }
  });
  return uit;
}

// Vult {{opdrachtgever}}, {{aankoop}}, {{niveau}}, {{niveaunaam}} en {{gegevens}} in.
function invuller(bundel, invoer, niveau) {
  const gegevens = bundel.gegevenssoorten.filter((g) => invoer.gegevens?.[g.id] !== 'nee').map((g) => g.naam.toLowerCase());
  const w = {
    opdrachtgever: String(invoer.organisatie ?? '').trim() || 'Opdrachtgever',
    aankoop: String(invoer.naam ?? '').trim() || 'de opdracht',
    niveau: 'SEAL-' + niveau, niveaunaam: bundel.teksten.namen.seal[niveau],
    gegevens: gegevens.join(', ') || 'de gegevens van de opdrachtgever',
  };
  return (tekst) => String(tekst).replace(/\{\{\s*(\w+)\s*\}\}/g, (m, k) => (Object.hasOwn(w, k) ? w[k] : m));
}

function rechtmatigheidVan(stand) {
  if (stand?.status === 'rechtmatig') return { status: 'rechtmatig', zaakId: stand.zaakId, sinds: stand.sinds, toelichting: 'Het Kantoor heeft deze eis rechtmatig verklaard.' };
  if (stand?.status === 'afgewezen') return { status: 'afgewezen', zaakId: stand.zaakId, sinds: stand.sinds, toelichting: 'Het Kantoor heeft deze eis afgewezen.' };
  return { status: 'niet-beoordeeld', zaakId: null, sinds: null, toelichting: 'Het Kantoor heeft deze eis nog niet beoordeeld.' };
}

// Leest de scope en de voorwaarden uit de invoer tot een vraag voor `selecteer`.
function vraagVan(bundel, invoer, niveau) {
  const scope = invoer.scope || {}, antwoorden = invoer.gegevens || {};
  const soort = invoer.tendersoort ?? null, extra = invoer.extraTendersoorten || [];
  [soort, ...extra].forEach((id) => {
    if (id !== null && id !== 'weet-ik-niet' && !Object.hasOwn(bundel.soorten, id)) throw new KernFout('invoer-ongeldig', 'Onbekende tendersoort: ' + id);
  });
  Object.entries(invoer.voorwaarden || {}).forEach(([id, v]) => {
    if (!ANTWOORDEN.includes(v?.antwoord)) throw new KernFout('invoer-ongeldig', 'Het antwoord bij voorwaarde ' + id + ' moet ja, nee of weet-ik-niet zijn.');
  });
  return {
    niveau,
    // Meer soorten inkoop in één opdracht: de eisen van elke soort gelden (de vereniging, zoals selecteer.py).
    tendersoorten: soort !== null && soort !== 'weet-ik-niet' ? [...new Set([soort, ...extra])] : [],
    scopes: scope.leveringsmodel || [],
    applicaties: scope.applicaties ?? null,
    // Alles wat niet met 'nee' is beantwoord telt mee: 'weet-ik-niet' laat nooit een eis afvallen.
    datasoorten: bundel.selectie.datasoorten.filter((id) => antwoorden[id] !== 'nee'),
    voorwaarden: invoer.voorwaarden || {},
    geenToegang: scope.toegangLeverancier === 'nee' && heeftTekst(scope.toegangOnderbouwing),
  };
}

/**
 * @param {Object} bundel
 * @param {Partial<Invoer>} invoer
 * @param {2|3|4} niveau
 * @param {Object<string, Bibliotheekstand>} [bibliotheekstand]
 * @returns {Eis[]}  De bibliotheek in haar volgorde, daarna wat het Kantoor toevoegde.
 * @throws {KernFout} 'niveau-ongeldig', 'invoer-ongeldig'.
 */
export function kiesEisen(bundel, invoer, niveau, bibliotheekstand) {
  if (!Number.isInteger(niveau) || niveau < bundel.matrix.vloer || niveau > 4) {
    throw new KernFout('niveau-ongeldig', 'Het niveau moet ' + bundel.matrix.vloer + ' t/m 4 zijn.');
  }
  const inv = invoer || {}, stand = bibliotheekstand || {}, invullen = invuller(bundel, inv, niveau);
  // Een eis zoals hij in het dossier staat. `nieuw` is de tekst die het Kantoor vaststelde, `uitBundel` de bibliotheekeis.
  const maak = (id, uitBundel, nieuw, keuze) => {
    const leden = (nieuw || uitBundel).tekst.map(invullen);
    // De openbare bron. Heeft een bibliotheekeis er geen (alleen interne herkomst), dan zegt de kern dat eerlijk.
    const bron = nieuw?.bron || uitBundel?.bron || '';
    return {
      id, titel: (nieuw || uitBundel).titel, tekst: leden,
      hoofdstuk: uitBundel ? uitBundel.hoofdstuk : nieuw.hoofdstuk,
      soort: uitBundel ? uitBundel.soort : 'artikel',
      vorm: keuze.vorm,
      bron: bron || (uitBundel ? bundel.teksten.bron.eigen_afleiding : ''),
      bronOpenbaar: !!bron,
      wettelijk: !!uitBundel?.wettelijk.altijd,
      herkomst: 'bibliotheek',
      status: keuze.status, regel: keuze.regel, reden: keuze.reden, wijzigingId: null,
      openVragen: keuze.openVraag ? [keuze.openVraag] : [],
      plekken: plekkenVan(id, leden),
      signalen: [],
      rechtmatigheid: rechtmatigheidVan(stand[id]),
    };
  };

  const uit = selecteer(bundel, vraagVan(bundel, inv, niveau)).map((keuze) => {
    const e = keuze.eis, s = stand[e.id];
    const vervallen = s?.status === 'vervallen' && !e.wettelijk.altijd;
    return maak(e.id, e, s?.eis || null, vervallen
      ? { ...keuze, status: 'afgevallen', regel: 'R-KANTOOR', openVraag: null, reden: 'Het Kantoor heeft deze eis voor iedereen laten vervallen (zaak ' + s.zaakId + ').' }
      : keuze);
  });
  Object.keys(stand).sort().forEach((id) => {
    const s = stand[id];
    if (!id.startsWith('kantoor-') || !s.eis || s.status !== 'rechtmatig') return;
    // De afbakening die het Kantoor meegaf: alleen voor deze tendersoorten of deze niveaus. Zonder afbakening geldt de eis overal.
    const soorten = [inv.tendersoort, ...(inv.extraTendersoorten || [])].filter(Boolean);
    const buitenSoort = s.eis.tendersoorten?.length && !soorten.some((x) => s.eis.tendersoorten.includes(x));
    const buitenNiveau = s.eis.niveaus?.length && !s.eis.niveaus.includes(niveau);
    const basis = { regel: 'R-KANTOOR', vorm: s.eis.vorm || 'contract', openVraag: null };
    uit.push(maak(id, null, s.eis, buitenSoort || buitenNiveau
      ? { ...basis, status: 'afgevallen', reden: 'Door het Kantoor toegevoegd (zaak ' + s.zaakId + '), maar alleen voor '
        + (buitenSoort ? 'andere soorten inkoop' : 'niveau ' + s.eis.niveaus.join(' en ')) + '.' }
      : { ...basis, status: 'gekozen', reden: 'Door het Kantoor toegevoegd aan de bibliotheek (zaak ' + s.zaakId + ').' }));
  });
  return uit;
}
