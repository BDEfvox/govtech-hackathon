// Het SEAL-niveau uit de matrix K × D met de hele afleiding. Vaste regels, geen taalmodel.
// K en D komen uit één tabel per tendersoort (bundel.soorten); opgegeven gegevens verhogen D alleen.
// Omvat de opdracht meer soorten inkoop (`extraTendersoorten`), dan tellen de hoogste K en de hoogste D.
//
// 'weet-ik-niet' (ook een ontbrekend antwoord) geeft altijd een melding. Zij houdt "definitief" alleen tegen
// als het antwoord het niveau nog kan veranderen. Wat ermee wordt gerekend staat in bundel.matrix.onbekend:
// 'per-vraag' (ONTWERP §7: de hoogste waarde die dát antwoord kan opleveren) of 'altijd-hoogste' (de waarde
// van regel D-TWIJFEL). De zinnen voor mensen komen uit bundel.teksten (kern/gegevens/teksten.yaml).
// Concept, opgesteld met hulp van AI; geen juridisch advies.

import { KernFout } from './fout.js';
import { kVan, celVan } from './rekenregels.js';
import { stelVoor } from './naslag.js';

/** @typedef {import('./typen.js').Invoer} Invoer */
/** @typedef {import('./typen.js').Niveau} Niveau */

const ANTWOORDEN = ['ja', 'nee', 'weet-ik-niet'];
// De vindplaats van een rekenregel. Het is een regel van dit systeem en geen wet; de tekst zegt dat, zodat een scherm
// dat "bron" toont niets anders suggereert.
const BRON_MATRIX = 'rekenregels van dit systeem, seal-formule/matrix-k-d.yaml';
const BRON_SOORT = 'rekenregels van dit systeem, seal-formule/kd-per-soort.yaml';
// MATRIX-K-D.md §5, "zeer gevoelig en moeilijk vervangbaar". De voorwaarden staan niet in matrix-k-d.yaml
// (daar alleen 'waarom'); zolang dat zo is staan ze hier op één plek, gelijk aan matrix.py.
const ZEER_GEVOELIG = { D: 3, kVanaf: 2, bandVanaf: 3, streef: 4 };

const ongeldig = (tekst) => new KernFout('invoer-ongeldig', tekst);
const vul = (zin, waarden) => String(zin).replace(/\{(\w+)\}/g, (m, k) => (k in waarden ? waarden[k] : m));
const opsomming = (namen) => (namen.length > 2 ? namen.slice(0, 2).join(', ') + ' en ' + (namen.length - 2) + ' andere' : namen.join(' en '));

function dRegel(matrix, id) { return matrix.D_regels.find((r) => r.id === id).d; }

// Leest de velden van de invoer die het niveau bepalen en weigert onbekende waarden.
function lees(bundel, invoer) {
  const eerste = invoer.tendersoort ?? null, extra = invoer.extraTendersoorten || [], antwoorden = invoer.gegevens || {};
  const bekend = (id) => Object.hasOwn(bundel.soorten, id);
  if (eerste !== null && eerste !== 'weet-ik-niet' && !bekend(eerste)) throw ongeldig('Onbekende tendersoort: ' + eerste);
  if (!Array.isArray(extra)) throw ongeldig('extraTendersoorten moet een lijst zijn.');
  extra.forEach((id) => { if (!bekend(id)) throw ongeldig('Onbekende tendersoort: ' + id); });
  Object.entries(antwoorden).forEach(([id, a]) => {
    if (!bundel.gegevenssoorten.some((g) => g.id === id)) throw ongeldig('Onbekende gegevenssoort: ' + id);
    if (!ANTWOORDEN.includes(a)) throw ongeldig('Het antwoord bij ' + id + ' moet ja, nee of weet-ik-niet zijn.');
  });
  const hoofd = eerste !== null && bekend(eerste);
  // Zonder bekende hoofdsoort tellen de extra soorten niet: dan is de soort inkoop gewoon onbekend.
  const ids = hoofd ? [...new Set([eerste, ...extra])] : [];
  const ja = bundel.gegevenssoorten.filter((g) => antwoorden[g.id] === 'ja');
  const onbekend = bundel.gegevenssoorten.filter((g) => antwoorden[g.id] !== 'ja' && antwoorden[g.id] !== 'nee');
  return { soorten: ids.map((id) => ({ id, soort: bundel.soorten[id] })), ja, onbekend };
}

// De soorten samen als één tabelregel voor de verhogingen na de cel: geldt een verhoging voor een van de
// soorten, dan geldt zij voor de opdracht.
function samen(soorten) {
  if (!soorten.length) return null;
  const metMinimum = soorten.filter((s) => s.soort.wettelijk_minimum).sort((a, b) => b.soort.wettelijk_minimum - a.soort.wettelijk_minimum)[0];
  soorten.forEach(({ soort }) => {
    if (soort.wettelijk_minimum && !soort.wettelijk_bron) throw new KernFout('bundel-ongeldig', 'Een wettelijk minimum zonder vindplaats geldt niet: ' + soort.naam);
  });
  return {
    verzwaring: soorten.find((s) => s.soort.verzwaring) || null,
    vervangtijd_band: Math.max(...soorten.map((s) => s.soort.vervangtijd_band)),
    minimum: metMinimum || null,
  };
}

// Eis en streef bij K en D: de cel, de ondergrens en de verhogingen. Elke stap met haar eigen uitkomst.
function seal(matrix, K, D, groep) {
  const stappen = [];
  const stap = (naam, regel, uitkomst, reden, bron, soort) => stappen.push({ stap: naam, regel, uitkomst, reden, bron, soort: soort || null });
  const c = celVan(matrix, K, D);
  let { eis, streef } = c;
  stap('cel', 'CEL-K' + K + '-D' + D, 'eis ' + c.cel, 'De matrix geeft bij K' + K + ' en D' + D + ' niveau ' + c.cel + '.', BRON_MATRIX + ', matrix');
  stap('vloer', 'VLOER', 'eis ' + eis, 'Het niveau is nooit lager dan SEAL-' + matrix.vloer + '.', BRON_MATRIX + ', vloer');
  if (streef > eis) stap('streef', 'STREEF', 'streef ' + streef, 'Bij K4 weegt niveau ' + streef + ' mee bij de gunning.', BRON_MATRIX + ', k4_streefniveau');
  if (groep?.verzwaring) {
    const v = matrix.verzwaring, hoger = Math.min(v.max, eis + v.plus);
    if (hoger > eis) {
      eis = hoger;
      streef = Math.max(streef, eis);
      stap('verzwaring', 'VERZWARING', 'eis ' + eis, v.waarom, BRON_MATRIX + ', verzwaring', groep.verzwaring);
    }
  }
  if (groep?.minimum) {
    const { soort } = groep.minimum, minimum = soort.wettelijk_minimum;
    if (minimum > eis) {
      eis = minimum;
      streef = Math.max(streef, eis);
      stap('wettelijk-minimum', 'WETTELIJK-MINIMUM', 'eis ' + eis, 'Wet of beleid schrijft minstens SEAL-' + minimum + ' voor.', soort.wettelijk_bron, groep.minimum);
    }
  }
  const g = ZEER_GEVOELIG;
  if (D === g.D && K >= g.kVanaf && groep?.vervangtijd_band >= g.bandVanaf && streef < g.streef) {
    streef = g.streef;
    stap('streef', 'STREEF', 'streef ' + streef, matrix.zeer_gevoelig.waarom, BRON_MATRIX + ', zeer_gevoelig');
  }
  return { eis, streef, stappen };
}

// Wat bepaalt de eis (los van onbekende antwoorden)? Eerst wat boven de cel uitkomt, anders de zwaarste as.
function bepalendVan(matrix, K, D, { eis, stappen }) {
  if (stappen.some((s) => s.stap === 'wettelijk-minimum')) return 'wettelijk-minimum';
  if (eis > celVan(matrix, K, D).eis) return 'verzwaring';
  const doorK = celVan(matrix, K, 1).cel === eis, doorD = celVan(matrix, 1, D).cel === eis;
  if (doorK && doorD && eis === matrix.vloer) return 'vloer';
  if (doorK === doorD) return 'beide';
  return doorK ? 'K' : 'D';
}

/**
 * @param {Object} bundel
 * @param {Partial<Invoer>} invoer  Ontbrekende velden tellen als niet ingevuld.
 * @returns {Niveau}  `geldend` is gelijk aan `eis`: wijzigingen horen bij het dossier.
 * @throws {KernFout} 'invoer-ongeldig' bij een onbekende tendersoort, gegevenssoort of antwoord.
 */
export function bepaalNiveau(bundel, invoer) {
  const inv = invoer || {}, matrix = bundel.matrix, t = bundel.teksten, namen = t.namen;
  const modus = matrix.onbekend;
  if (modus !== 'per-vraag' && modus !== 'altijd-hoogste') throw new KernFout('bundel-ongeldig', 'Onbekende waarde van matrix.onbekend: ' + modus);
  const { soorten, ja, onbekend } = lees(bundel, inv);
  const dBij = (g) => (modus === 'altijd-hoogste' ? dRegel(matrix, 'D-TWIJFEL') : g.d);
  const klasse = (d) => namen.d[d].toLowerCase() + ' (D' + d + ')';
  const kNaam = (k) => namen.k[k].toLowerCase() + ' (K' + k + ')';
  const soortInvoer = (s) => ({ veld: 'tendersoort', antwoord: s.id, label: s.soort.naam });
  const gegevensInvoer = (g, antwoord) => ({ veld: 'gegevens.' + g.id, antwoord, label: g.naam });
  const SOORT_ONBEKEND = { veld: 'tendersoort', antwoord: 'weet-ik-niet', label: t.velden.tendersoort };
  const stappen = [];

  // K: per soort uit de tabel; de hoogste telt. Zonder bekende soort de hoogste waarde.
  const perSoort = soorten.map((s) => ({ ...s, k: kVan(matrix, s.soort) }));
  const kSoort = perSoort.reduce((hoogste, s) => (!hoogste || s.k.K > hoogste.k.K ? s : hoogste), null);
  const k = kSoort ? kSoort.k : kVan(matrix, null), K = k.K;
  const kInvoer = kSoort ? soortInvoer(kSoort) : SOORT_ONBEKEND;
  k.regels.forEach((r) => {
    const naK = Number(r.uitkomst.slice(1));
    stappen.push({ stap: 'K', regel: r.id, uitkomst: r.uitkomst, reden: r.waarom, bron: BRON_MATRIX + ', regel ' + r.id,
      uitleg: vul(kSoort ? t.stappen.K : t.stappen.K_onbekend, { soort: kSoort?.soort.naam, k: kNaam(naK) }), invoer: [kInvoer] });
  });
  if (perSoort.length > 1) {
    stappen.push({ stap: 'K', regel: 'K-MEERDERE-SOORTEN', uitkomst: 'K' + K, bron: 'ontwerp van dit systeem, kern/ONTWERP.md §9 (besluit 10 december 2026); zoals contracten/regels/selecteer.py',
      reden: 'De opdracht omvat meer soorten inkoop (' + perSoort.map((s) => s.soort.naam + ': K' + s.k.K).join('; ') + '). De hoogste telt.',
      uitleg: vul(t.stappen.K_meerdere, { soort: kSoort.soort.naam, k: kNaam(K) }), invoer: perSoort.map(soortInvoer) });
  }

  // D: de tabel (of D-REST als de soort onbekend is), dan de opgegeven gegevens, dan de onbekende antwoorden.
  const dSoort = soorten.reduce((hoogste, s) => (!hoogste || s.soort.d > hoogste.soort.d ? s : hoogste), null);
  let D = dSoort ? dSoort.soort.d : dRegel(matrix, 'D-REST');
  if (dSoort) {
    stappen.push({ stap: 'D', regel: 'D-SOORT', uitkomst: 'D' + D, bron: BRON_SOORT + ', ' + dSoort.id,
      reden: 'De tabel geeft voor deze soort D' + D + '. ' + dSoort.soort.onderbouwing
        + (soorten.length > 1 ? ' (Hoogste van ' + soorten.map((s) => s.soort.naam + ': D' + s.soort.d).join('; ') + '.)' : ''),
      uitleg: vul(t.stappen.D_soort, { soort: dSoort.soort.naam, d: klasse(D) }), invoer: [soortInvoer(dSoort)] });
  } else {
    stappen.push({ stap: 'D', regel: 'D-REST', uitkomst: 'D' + D, bron: BRON_MATRIX + ', regel D-REST',
      reden: 'De soort is onbekend; D begint op D' + D + ' en gaat alleen omhoog door de gegevens.',
      uitleg: vul(t.stappen.D_rest, { d: klasse(D) }), invoer: [SOORT_ONBEKEND] });
  }
  const dTabel = D;
  const hoogsteJa = Math.max(0, ...ja.map((g) => g.d));
  if (hoogsteJa > D) {
    D = hoogsteJa;
    const dragers = ja.filter((g) => g.d === D);
    stappen.push({ stap: 'D', regel: 'D-GEGEVENS', uitkomst: 'D' + D, bron: BRON_SOORT + ', d_per_gegevenssoort',
      reden: 'Opgegeven gegevens (' + dragers.map((g) => g.naam).join(', ') + ') geven D' + D + '; de hoogste telt en D gaat alleen omhoog.',
      uitleg: vul(t.stappen.D_gegevens, { gegevens: opsomming(dragers.map((g) => '"' + g.naam + '"')), d: klasse(D) }),
      invoer: dragers.map((g) => gegevensInvoer(g, 'ja')) });
  }
  const zonderOnbekend = D;
  const hoogsteOnbekend = Math.max(0, ...onbekend.map(dBij));
  D = Math.max(D, hoogsteOnbekend);
  const dragendOnbekend = D > zonderOnbekend ? onbekend.filter((g) => dBij(g) === D) : [];
  if (onbekend.length) {
    const hoger = D > zonderOnbekend;
    stappen.push({ stap: 'onbekend', regel: 'D-TWIJFEL', uitkomst: 'D' + D, bron: BRON_MATRIX + ', regel D-TWIJFEL',
      reden: 'Bij ' + onbekend.length + ' gegevenssoort(en) is het antwoord "weet ik niet". '
        + (hoger ? 'Wij rekenen voorlopig met de hoogste waarde die zo\'n antwoord nog kan geven: D' + D + '.' : 'Geen daarvan kan hoger uitkomen dan D' + D + '; de uitkomst verandert niet.'),
      uitleg: vul(hoger ? t.stappen.D_onbekend_hoger : t.stappen.D_onbekend_gelijk,
        { vragen: opsomming((hoger ? dragendOnbekend : onbekend).map((g) => '"' + g.naam + '"')), d: klasse(D) }),
      invoer: (hoger ? dragendOnbekend : onbekend).map((g) => gegevensInvoer(g, 'weet-ik-niet')) });
  }

  const groep = samen(soorten);
  const uitkomst = seal(matrix, K, D, groep), { eis, streef } = uitkomst;
  uitkomst.stappen.forEach(({ soort, ...s }) => {
    const sleutel = s.stap === 'streef' ? (s.regel === 'STREEF' && s.bron.endsWith('zeer_gevoelig') ? 'streef_gevoelig' : 'streef') : s.stap;
    stappen.push({ ...s, uitleg: vul(t.stappen[sleutel], { k: kNaam(K), d: klasse(D), eis: s.uitkomst.replace(/\D/g, ''), streef }),
      invoer: soort ? [soortInvoer(soort)] : [] });
  });
  const waarom = bepalendVan(matrix, K, D, uitkomst);
  const zonder = seal(matrix, K, zonderOnbekend, groep);
  const rustOpOnbekend = !soorten.length || zonder.eis < eis || zonder.streef < streef;

  // Welke invoer draagt de uitkomst? De as (of assen) die de eis bepaalt, met de antwoorden die haar zo hoog maken.
  const dDragers = dragendOnbekend.length ? dragendOnbekend.map((g) => ({ ...gegevensInvoer(g, 'weet-ik-niet'), as: 'D' }))
    : [...(dSoort && dTabel === D ? [{ ...soortInvoer(dSoort), as: 'D' }] : []), ...ja.filter((g) => g.d === D).map((g) => ({ ...gegevensInvoer(g, 'ja'), as: 'D' }))];
  const doorK = waarom === 'K' || waarom === 'beide' || (!soorten.length && celVan(matrix, K, 1).cel === eis);
  const doorD = waarom === 'D' || waarom === 'beide' || dragendOnbekend.length > 0;
  const extra = uitkomst.stappen.filter((s) => s.soort && (s.stap === 'verzwaring' || s.stap === 'wettelijk-minimum')).map((s) => ({ ...soortInvoer(s.soort), as: s.stap }));
  const bepaaldDoor = [...extra, ...(doorK ? [{ ...kInvoer, as: 'K' }] : []), ...(doorD ? dDragers : [])];

  // Meldingen. Een onbekend antwoord houdt "definitief" alleen tegen als het het niveau nog kan veranderen.
  const meldingen = [];
  const meld = (code, ernst, veld, tekst, extraVelden) => meldingen.push({ code, ernst, veld, tekst, ...extraVelden });
  if (!soorten.length) meld('tendersoort-onbekend', 'blokkeert', 'tendersoort', t.meldingen.tendersoort_onbekend, { kanVeranderen: { niveau: true, eisen: true } });
  onbekend.forEach((g) => {
    const metJa = seal(matrix, K, Math.max(zonderOnbekend, dBij(g)), groep);
    const draagt = metJa.eis > zonder.eis || metJa.streef > zonder.streef;
    meld('gegevens-onbekend', draagt ? 'blokkeert' : 'let-op', 'gegevens.' + g.id,
      vul(draagt ? t.meldingen.gegevens_onbekend_draagt : t.meldingen.gegevens_onbekend_draagt_niet, { naam: g.naam, klasse: klasse(dBij(g)) }),
      { kanVeranderen: { niveau: draagt, eisen: null } });
  });
  if (ja.some((g) => g.id === 'openbaar') && ja.length > 1) meld('gegevens-tegenstrijdig', 'let-op', 'gegevens.openbaar', t.meldingen.gegevens_tegenstrijdig);
  if (!inv.scope?.leveringsmodel?.length) meld('scope-onbekend', 'let-op', 'scope.leveringsmodel', t.meldingen.scope_onbekend);
  if (inv.scope?.applicaties == null) meld('omvang-onbekend', 'info', 'scope.applicaties', t.meldingen.omvang_onbekend);
  meldingen.push(...stelVoor(bundel, inv.omschrijving).meldingen);

  // Hooguit vier zinnen gewone taal. Wat niet bekend is, wordt niet als feit gebracht.
  const z = t.zinnen;
  const kZin = soorten.length ? z.k[K] : z.soort_onbekend;
  const dZin = dragendOnbekend.length
    ? vul(z.gegevens_onbekend, { vragen: opsomming(dragendOnbekend.map((g) => '"' + g.naam + '"')), d: klasse(D) })
    : z.d[D];
  const waaromZin = z.bepalend[waarom] || null;
  const streefZin = streef > eis ? vul(K === 4 ? z.streef_k4 : z.streef, { eis, streef }) : null;
  const zinnen = [kZin, dZin, waaromZin, streefZin].filter(Boolean);

  return {
    K, D, eis, streef, geldend: eis, stappen, meldingen,
    uitleg: zinnen.slice(0, 4),
    bepalend: rustOpOnbekend ? 'onbekend' : waarom,
    bepaaldDoor,
    voorlopig: rustOpOnbekend,
  };
}
