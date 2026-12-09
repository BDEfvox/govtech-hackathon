// Metis-kansen per SEAL-eis lezen uit een opname (scripts/seal-metis-proef.mjs), voor de pagina.
// Pure functies zonder imports, zodat de tests ze in Node draaien. De huidige regelsVersie geeft de pagina mee
// (uit de uitvoer van maakSealEisen). Een opname bij een andere versie is verouderd: dan komen er geen kansen terug.

export const SEAL_METIS_OPNAME_VERSIE = 'proeflab-seal-metis-1';

export const sealMetisUrl = (casusId) => new URL(`./seal-metis-${casusId}.json`, import.meta.url).href;

/**
 * Korte vingerafdruk (FNV-1a) van de inhoud van een SEAL-eis die Metis beoordeelt. De regeltabel kan veranderen zonder
 * nieuwe regelsVersie; dan verraadt dit dat de kansen over een andere eis gaan. Het script zet hem in de opname.
 */
export function vingerafdruk(eis) {
  const inhoud = JSON.stringify([
    eis.sealNiveau, eis.anker?.seal, eis.niveau, eis.vorm, eis.tekst, eis.toets, eis.bewijs?.tekst, eis.moment,
    (eis.schaal ?? []).map((x) => [x.niveau, x.naam, x.citaten ?? []]), (eis.bronnen ?? []).map((b) => [b.rol, b.citaat]),
  ]);
  let h = 0x811c9dc5;
  for (let i = 0; i < inhoud.length; i++) h = Math.imul(h ^ inhoud.charCodeAt(i), 0x01000193) >>> 0;
  return h.toString(16).padStart(8, '0');
}

const uitslag = (status, reden = null, extra = {}) => ({ status, reden, ...extra });
const isObject = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
const isKans = (x) => x === null || Number.isFinite(x);
const zijnKansen = (x) => isObject(x) && Object.values(x).every(isKans);
const isKandidaat = (k) => isObject(k) && (k.kansen == null || (Array.isArray(k.kansen) && k.kansen.every(isKans)));

/** Een overgeslagen ronde ontbreekt; een mislukte ronde kan alleen een reden hebben. */
function geldigeRonde(ronde, veld, controleer) {
  if (ronde === undefined) return true;
  if (!isObject(ronde)) return false;
  if (ronde.bron === 'niet-gedraaid' && ronde[veld] === undefined) return true;
  return controleer(ronde[veld]);
}

function ongeldigVeld(record) {
  if (!isObject(record) || !Array.isArray(record.vlaggen)
    || !record.vlaggen.every((v) => isObject(v) && typeof v.code === 'string')) return 'vlaggen';
  if (!geldigeRonde(record.eis, 'kansen', zijnKansen)) return 'eis.kansen';
  if (!geldigeRonde(record.koppeling, 'kandidaten', (x) => Array.isArray(x) && x.every(isKandidaat))) return 'koppeling.kandidaten';
  return null;
}

/** Is deze opname bruikbaar bij deze regeltabel? → { status: 'ok' | 'ontbreekt' | 'verouderd' | 'fout', reden } */
export function controleerSealMetis(opname, { regelsVersie } = {}) {
  if (!opname) return uitslag('ontbreekt', 'Er is geen Metis-opname voor deze casus.');
  if (opname.versie !== SEAL_METIS_OPNAME_VERSIE || !opname.eisen || typeof opname.eisen !== 'object') {
    return uitslag('fout', `Onleesbare Metis-opname (versie ${String(opname.versie)}).`);
  }
  if (!regelsVersie) return uitslag('fout', 'De huidige versie van de regeltabel ontbreekt; de opname is niet te controleren.');
  if (opname.regelsVersie !== regelsVersie) {
    return uitslag('verouderd', `De Metis-opname hoort bij regeltabel ${opname.regelsVersie}; de huidige is ${regelsVersie}. Draai Metis opnieuw.`);
  }
  return uitslag('ok');
}

/**
 * Het Metis-blok van één SEAL-eis. Geef `eis` mee (de pagina hoort dat altijd te doen): na een gewijzigd profiel of een
 * gewijzigde regeltabel houdt een eis hetzelfde id maar niet dezelfde inhoud, en dan is de opname verouderd.
 * → { status, reden, mock, metis } ; metis is null bij elke status behalve 'ok'.
 */
export function metisVoorEis(opname, eisId, { regelsVersie, eis = null } = {}) {
  const mock = opname?.mock === true;
  const geen = (status, reden) => ({ status, reden, mock, metis: null });
  const c = controleerSealMetis(opname, { regelsVersie });
  if (c.status !== 'ok') return geen(c.status, c.reden);
  if (!Object.hasOwn(opname.eisen, eisId)) return geen('ontbreekt', 'Metis heeft deze eis niet beoordeeld.');
  const metis = opname.eisen[eisId];
  const veld = ongeldigVeld(metis);
  if (veld) return geen('fout', `De Metis-opname voor deze eis bevat een ongeldig veld: ${veld}.`);
  if (eis && metis.vingerafdruk !== vingerafdruk(eis)) {
    return geen('verouderd', 'Deze eis is gewijzigd sinds Metis haar beoordeelde. Draai Metis opnieuw.');
  }
  return { status: 'ok', reden: null, mock, metis };
}

/**
 * Haalt de opname van een casus op. Een ontbrekend bestand (404) is geen fout. Gooit nooit.
 * `haal` is fetch (of een namaak in de test). → { status, reden, opname } ; opname is null als ze niet te lezen is.
 */
export async function laadSealMetis(casusId, haal, { regelsVersie } = {}) {
  try {
    const antwoord = await haal(sealMetisUrl(casusId));
    if (antwoord.status === 404) return { ...controleerSealMetis(null), opname: null };
    if (!antwoord.ok) return uitslag('fout', `De Metis-opname kon niet worden geladen (${antwoord.status}).`, { opname: null });
    const opname = await antwoord.json();
    if (opname?.casusId !== casusId) return uitslag('fout', `De Metis-opname hoort bij casus ${String(opname?.casusId)}.`, { opname: null });
    return { ...controleerSealMetis(opname, { regelsVersie }), opname };
  } catch (e) {
    return uitslag('fout', e?.message ?? String(e), { opname: null });
  }
}
