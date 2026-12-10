// Het SEAL-niveau uit de matrix K × D met de hele afleiding. Vaste regels, geen taalmodel.
// K en D komen uit één tabel per tendersoort (bundel.soorten); opgegeven gegevens verhogen D alleen.
//
// 'weet-ik-niet' (ook een ontbrekend antwoord) geeft altijd een blokkerende melding. Wat ermee wordt
// gerekend staat in bundel.matrix.onbekend: 'per-vraag' (ONTWERP §7: de hoogste waarde die dát antwoord kan
// opleveren) of 'altijd-hoogste' (de waarde van regel D-TWIJFEL).
// Concept, opgesteld met hulp van AI; geen juridisch advies.

import { KernFout } from './fout.js';
import { kVan, celVan } from './rekenregels.js';
import { stelVoor } from './naslag.js';

/** @typedef {import('./typen.js').Invoer} Invoer */
/** @typedef {import('./typen.js').Niveau} Niveau */

const ANTWOORDEN = ['ja', 'nee', 'weet-ik-niet'];
const BRON_MATRIX = 'seal-formule/matrix-k-d.yaml';
const BRON_SOORT = 'seal-formule/kd-per-soort.yaml';
// MATRIX-K-D.md §5, "zeer gevoelig en moeilijk vervangbaar". De voorwaarden staan niet in matrix-k-d.yaml
// (daar alleen 'waarom'); zolang dat zo is staan ze hier op één plek, gelijk aan matrix.py.
const ZEER_GEVOELIG = { D: 3, kVanaf: 2, bandVanaf: 3, streef: 4 };

const ongeldig = (tekst) => new KernFout('invoer-ongeldig', tekst);

function dRegel(matrix, id) { return matrix.D_regels.find((r) => r.id === id).d; }

// Leest de velden van de invoer die het niveau bepalen en weigert onbekende waarden.
function lees(bundel, invoer) {
  const soortId = invoer.tendersoort ?? null, antwoorden = invoer.gegevens || {};
  const soort = soortId !== null && Object.hasOwn(bundel.soorten, soortId) ? bundel.soorten[soortId] : null;
  if (!soort && soortId !== null && soortId !== 'weet-ik-niet') throw ongeldig('Onbekende tendersoort: ' + soortId);
  Object.entries(antwoorden).forEach(([id, a]) => {
    if (!bundel.gegevenssoorten.some((g) => g.id === id)) throw ongeldig('Onbekende gegevenssoort: ' + id);
    if (!ANTWOORDEN.includes(a)) throw ongeldig('Het antwoord bij ' + id + ' moet ja, nee of weet-ik-niet zijn.');
  });
  const ja = bundel.gegevenssoorten.filter((g) => antwoorden[g.id] === 'ja');
  const onbekend = bundel.gegevenssoorten.filter((g) => antwoorden[g.id] !== 'ja' && antwoorden[g.id] !== 'nee');
  return { soortId: soort ? soortId : null, soort, ja, onbekend };
}

// Eis en streef bij K, D en de soort: de cel, de ondergrens en de verhogingen. Elke stap met reden en bron.
function seal(matrix, K, D, soort) {
  const stappen = [];
  const stap = (naam, regel, uitkomst, reden, bron) => stappen.push({ stap: naam, regel, uitkomst, reden, bron });
  const c = celVan(matrix, K, D);
  let { eis, streef } = c;
  stap('cel', 'CEL-K' + K + '-D' + D, 'eis ' + c.cel, 'De matrix geeft bij K' + K + ' en D' + D + ' niveau ' + c.cel + '.', BRON_MATRIX + ', matrix');
  stap('vloer', 'VLOER', 'eis ' + eis, 'Het niveau is nooit lager dan SEAL-' + matrix.vloer + '.', BRON_MATRIX + ', vloer');
  if (streef > eis) stap('streef', 'STREEF', 'streef ' + streef, 'Bij K4 weegt niveau ' + streef + ' mee bij de gunning.', BRON_MATRIX + ', k4_streefniveau');
  if (soort?.verzwaring) {
    const v = matrix.verzwaring, hoger = Math.min(v.max, eis + v.plus);
    if (hoger > eis) {
      eis = hoger;
      streef = Math.max(streef, eis);
      stap('verzwaring', 'VERZWARING', 'eis ' + eis, v.waarom, BRON_MATRIX + ', verzwaring');
    }
  }
  if (soort?.wettelijk_minimum) {
    const minimum = soort.wettelijk_minimum;
    if (!soort.wettelijk_bron) throw new KernFout('bundel-ongeldig', 'Een wettelijk minimum zonder vindplaats geldt niet: ' + soort.naam);
    if (minimum > eis) {
      eis = minimum;
      streef = Math.max(streef, eis);
      stap('wettelijk-minimum', 'WETTELIJK-MINIMUM', 'eis ' + eis, 'Wet of beleid schrijft minstens SEAL-' + minimum + ' voor.', soort.wettelijk_bron);
    }
  }
  const g = ZEER_GEVOELIG;
  if (D === g.D && K >= g.kVanaf && soort?.vervangtijd_band >= g.bandVanaf && streef < g.streef) {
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

function meldingenVan(bundel, invoer, { soort, ja, onbekend }, dBij) {
  const uit = [];
  const meld = (code, ernst, veld, tekst) => uit.push({ code, ernst, veld, tekst });
  if (!soort) meld('tendersoort-onbekend', 'blokkeert', 'tendersoort',
    'De tendersoort is niet bekend. Wij rekenen voorlopig met de hoogste kritikaliteit (K4). Kies een tendersoort om het niveau vast te stellen.');
  onbekend.forEach((g) => meld('gegevens-onbekend', 'blokkeert', 'gegevens.' + g.id,
    'Niet bekend: "' + g.naam + '". Wij rekenen voorlopig met D' + dBij(g) + ' voor dit antwoord. Zoek het uit en antwoord ja of nee.'));
  if (ja.some((g) => g.id === 'openbaar') && ja.length > 1) meld('gegevens-tegenstrijdig', 'let-op', 'gegevens.openbaar',
    'U koos "alleen openbare gegevens" en ook andere gegevens. De zwaarste soort telt.');
  if (!invoer.scope?.leveringsmodel?.length) meld('scope-onbekend', 'let-op', 'scope.leveringsmodel',
    'Het leveringsmodel is niet gekozen; er vallen geen eisen af op scope.');
  if (invoer.scope?.applicaties == null) meld('omvang-onbekend', 'info', 'scope.applicaties',
    'Het aantal applicaties is niet opgegeven; er vallen geen eisen af op omvang.');
  return uit.concat(stelVoor(bundel, invoer.omschrijving).meldingen);
}

// Hooguit vier zinnen gewone taal uit bundel.teksten.zinnen, zonder regel-id's.
function uitlegVan(teksten, n, gelezen) {
  const t = teksten.zinnen;
  const vul = (zin) => zin.replace('{eis}', n.eis).replace('{streef}', n.streef);
  const twijfel = !gelezen.soort ? t.soort_onbekend : gelezen.onbekend.length ? t.gegevens_onbekend : null;
  const waarom = t.bepalend[n.waarom] || null;
  const streef = n.streef > n.eis ? vul(n.K === 4 ? t.streef_k4 : t.streef) : null;
  const zinnen = [t.k[n.K], t.d[n.D], twijfel, waarom, streef].filter(Boolean);
  // Past het niet in vier zinnen, dan vervalt "waarom": de twijfel en het streefniveau vragen iets van de ambtenaar.
  return zinnen.length > 4 ? zinnen.filter((z) => z !== waarom) : zinnen;
}

/**
 * @param {Object} bundel
 * @param {Partial<Invoer>} invoer  Ontbrekende velden tellen als niet ingevuld.
 * @returns {Niveau}  `geldend` is gelijk aan `eis`: wijzigingen horen bij het dossier.
 * @throws {KernFout} 'invoer-ongeldig' bij een onbekende tendersoort, gegevenssoort of antwoord.
 */
export function bepaalNiveau(bundel, invoer) {
  const inv = invoer || {}, matrix = bundel.matrix;
  const modus = matrix.onbekend;
  if (modus !== 'per-vraag' && modus !== 'altijd-hoogste') throw new KernFout('bundel-ongeldig', 'Onbekende waarde van matrix.onbekend: ' + modus);
  const gelezen = lees(bundel, inv), { soortId, soort, ja, onbekend } = gelezen;
  const dBij = (g) => (modus === 'altijd-hoogste' ? dRegel(matrix, 'D-TWIJFEL') : g.d);

  const k = kVan(matrix, soort), K = k.K;
  const stappen = k.regels.map((r) => ({ stap: 'K', regel: r.id, uitkomst: r.uitkomst, reden: r.waarom, bron: BRON_MATRIX + ', regel ' + r.id }));

  // D: de tabel (of D-REST als de soort onbekend is), dan de aangevinkte gegevens, dan de onbekende antwoorden.
  let D = soort ? soort.d : dRegel(matrix, 'D-REST');
  const dStap = (stap, regel, reden, bron) => stappen.push({ stap, regel, uitkomst: 'D' + D, reden, bron });
  if (soort) dStap('D', 'D-SOORT', 'De tabel geeft voor deze soort D' + D + '. ' + soort.onderbouwing, BRON_SOORT + ', ' + soortId);
  else dStap('D', 'D-REST', 'De soort is onbekend; D begint op D' + D + ' en gaat alleen omhoog door de gegevens.', BRON_MATRIX + ', regel D-REST');
  const hoogsteJa = Math.max(0, ...ja.map((g) => g.d));
  if (hoogsteJa > D) {
    D = hoogsteJa;
    dStap('D', 'D-GEGEVENS', 'Opgegeven gegevens (' + ja.filter((g) => g.d === D).map((g) => g.naam).join(', ') + ') geven D' + D + '; de hoogste telt en D gaat alleen omhoog.',
      BRON_SOORT + ', d_per_gegevenssoort');
  }
  const zonderOnbekend = D;
  const hoogsteOnbekend = Math.max(0, ...onbekend.map(dBij));
  D = Math.max(D, hoogsteOnbekend);
  if (onbekend.length) {
    dStap('onbekend', 'D-TWIJFEL', 'Bij ' + onbekend.length + ' gegevenssoort(en) is het antwoord "weet ik niet"; wij rekenen voorlopig met het strengste.',
      BRON_MATRIX + ', regel D-TWIJFEL');
  }

  const uitkomst = seal(matrix, K, D, soort), { eis, streef } = uitkomst;
  stappen.push(...uitkomst.stappen);
  const waarom = bepalendVan(matrix, K, D, uitkomst);
  const rustOpOnbekend = !soort || seal(matrix, K, zonderOnbekend, soort).eis < eis;

  return {
    K, D, eis, streef, geldend: eis, stappen,
    meldingen: meldingenVan(bundel, inv, gelezen, dBij),
    uitleg: uitlegVan(bundel.teksten, { K, D, eis, streef, waarom }, gelezen),
    bepalend: rustOpOnbekend ? 'onbekend' : waarom,
  };
}
