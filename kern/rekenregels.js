// De twee rekenregels van de matrix die zowel niveau.js (de uitkomst) als naslag.js (K per tendersoort,
// de zestien cellen) nodig hebben: K uit de tabelregel van een soort, en eis en streef van een cel.
// Overgenomen uit seal-formule/matrix.py; alle waarden komen uit bundel.matrix (matrix-k-d.yaml).
// Concept, opgesteld met hulp van AI; geen juridisch advies.

// K van een tabelregel uit bundel.soorten; null is een onbekende tendersoort.
// Geeft { K, regels: [{ id, uitkomst, waarom }] } in de volgorde waarin de regels zijn toegepast.
export function kVan(matrix, soort) {
  const kr = matrix.K_regels, regels = [];
  const pas = (id, waarom, k) => { regels.push({ id, uitkomst: 'K' + k, waarom }); return k; };
  if (!soort) {
    const r = kr.stap0.onbekend;
    return { K: pas(r.id, r.waarom, r.k), regels };
  }
  // Een ontbrekend B-antwoord telt als de hoogste waarde (MATRIX-K-D.md §1).
  const b = soort.b ?? Math.max(...Object.keys(kr.b_naar_k).map(Number));
  const vanB = kr.b_naar_k[b];
  let k = pas(kr.b_vragen.id, kr.b_vragen.waarom, vanB.k);
  pas('K-B' + b, vanB.waarom, k);
  const vt = kr.vervangtijd[soort.vervangtijd_band];
  if (vt.plus !== undefined) k = pas(vt.id, vt.waarom, k < 4 ? Math.min(vt.max_na_plus, k + vt.plus) : k);
  const s0 = kr.stap0[soort.stap0 === 'kritiek' && soort.formeel ? 'kritiek_formeel' : soort.stap0];
  k = pas(s0.id, s0.waarom, Math.max(s0.min, Math.min(s0.max, k)));
  if (vt.plus === undefined) k = pas(vt.id, vt.waarom, Math.min(vt.max, k));
  // De ondergrens van stap 0 geldt ook na de begrenzing door de vervangtijd: formeel kritiek blijft minstens K3.
  if (k < s0.min) k = pas(s0.id, s0.waarom, s0.min);
  return { K: k, regels };
}

// Eis en streef van de cel K × D: de matrix, het streefniveau bij K4 en de ondergrens. Zonder verhogingen per soort.
export function celVan(matrix, K, D) {
  const cel = matrix.matrix[K][D];
  const eis = Math.max(cel, matrix.vloer);
  const streef = Math.max(eis, K === 4 ? matrix.k4_streefniveau : eis);
  return { cel, eis, streef };
}
