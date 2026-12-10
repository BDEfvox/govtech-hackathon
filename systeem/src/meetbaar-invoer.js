// Strenge controle van wat de API voor meetbaar maken binnenkrijgt. Onbekende velden worden geweigerd (een tikfout
// blijft zo niet stil), lengtes en aantallen zijn begrensd (CPU per verzoek, opslag, kosten per modelaanroep).
// Fouten zijn MeetbaarFout; te grote invoer krijgt status 413. Portable core: geen node:-imports.
import { MeetbaarFout, SOV_DOELEN } from './meetbaar.js';
import { leesToets } from './toets-b.js';
import { leesKd } from './matrix-kd.js';

export const LIMIETEN = {
  naam: 200,
  organisatie: 200,
  omschrijving: 4000,
  niveauHerkomst: 1000,
  afvallerReden: 1000,
  documenten: 5,
  documentTekens: 60_000,
  documentenTekens: 120_000,
  door: 100,
  reden: 2000,
  waarde: 200,
};

const FUNC_BASIS = ['omschrijving', 'tendersoort', 'leveringsmodel', 'onderdeel', 'persoonsgegevens', 'gegevenssoorten', 'koppelingen', 'waarde', 'looptijdMaanden', 'bestuurslaag', 'kritikaliteit', 'bbn'];
// Aanbestedingsfeiten die vulFeit (meetbaar.js) in open plekken zet.
const FUNC_FEITEN = ['ingangsdatum', 'verlengingen', 'arrondissement', 'facturering', 'aansprakelijkheidAfwijking'];
const ID = /^[a-z0-9][a-z0-9-]{0,79}$/;

const isObject = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
const ontbreekt = (x) => x === undefined || x === null;

function fout(code, bericht, status) {
  const e = new MeetbaarFout(code, bericht);
  if (status) e.status = status;
  return e;
}
const ongeldig = (bericht) => fout('ongeldige_invoer', bericht);
const teGroot = (bericht) => fout('te_groot', bericht, 413);
const leeg = (x) => x === undefined || x === null || x === '';

function object(x, naam, velden) {
  if (!isObject(x)) throw ongeldig(`"${naam}" moet een object zijn.`);
  const onbekend = Object.keys(x).filter((k) => !velden.includes(k));
  if (onbekend.length) throw fout('onbekend_veld', `Onbekend veld in "${naam}": ${onbekend.slice(0, 5).join(', ').slice(0, 200)}. Toegestaan: ${velden.join(', ')}.`);
  return x;
}

function tekst(x, naam, max, { verplicht = false } = {}) {
  if (!leeg(x) && typeof x !== 'string') throw ongeldig(`"${naam}" moet tekst zijn.`);
  const t = (x ?? '').trim();
  if (!t && verplicht) throw fout('ontbrekend_veld', `Veld "${naam}" ontbreekt.`);
  if (t.length > max) throw teGroot(`"${naam}" is te lang: ${t.length} tekens, hoogstens ${max}.`);
  return t;
}

function lijst(x, naam, max) {
  if (ontbreekt(x)) return [];
  if (!Array.isArray(x)) throw ongeldig(`"${naam}" moet een lijst zijn.`);
  if (x.length > max) throw teGroot(`"${naam}" heeft ${x.length} onderdelen, hoogstens ${max}.`);
  return x;
}

function geheel(x, naam, min, max) {
  if (!Number.isInteger(x) || x < min || x > max) throw ongeldig(`"${naam}" moet een geheel getal van ${min} tot en met ${max} zijn.`);
  return x;
}

function id(x, naam) {
  if (typeof x !== 'string' || !ID.test(x)) throw ongeldig(`"${naam}" moet een id zijn (kleine letters, cijfers en streepjes).`);
  return x;
}

/** scope in de vorm van selecteer.py: { omvang, schaal: { applicaties }, veldgroepen, datasoorten, voorwaarden } */
function leesScope(x) {
  if (ontbreekt(x)) return {};
  const s = object(x, 'casus.selectie.scope', ['omvang', 'schaal', 'veldgroepen', 'datasoorten', 'voorwaarden']);
  const uit = {};
  for (const k of ['omvang', 'veldgroepen', 'datasoorten']) {
    if (s[k] === undefined) continue;
    uit[k] = lijst(s[k], `scope.${k}`, 50).map((w) => tekst(w, `scope.${k}`, 80, { verplicht: true }));
  }
  if (s.schaal !== undefined) {
    const schaal = object(s.schaal, 'scope.schaal', ['applicaties', 'organisaties']);
    uit.schaal = {};
    for (const [k, w] of Object.entries(schaal)) if (w !== null) uit.schaal[k] = geheel(w, `scope.schaal.${k}`, 1, 100_000);
  }
  if (s.voorwaarden !== undefined) {
    if (!isObject(s.voorwaarden)) throw ongeldig('"scope.voorwaarden" moet een object zijn.');
    const paren = Object.entries(s.voorwaarden);
    if (paren.length > 30) throw teGroot('"scope.voorwaarden" heeft te veel onderdelen.');
    for (const [k, w] of paren) {
      id(k, 'scope.voorwaarden');
      if (typeof w !== 'boolean') throw ongeldig(`"scope.voorwaarden.${k}" moet waar of onwaar zijn.`);
    }
    uit.voorwaarden = Object.fromEntries(paren);
  }
  return uit;
}

function leesFeiten(f) {
  const uit = {};
  const ingang = tekst(f.ingangsdatum, 'func.ingangsdatum', 60);
  if (ingang) uit.ingangsdatum = ingang;
  if (!ontbreekt(f.verlengingen)) {
    const v = object(f.verlengingen, 'func.verlengingen', ['aantal', 'maanden']);
    uit.verlengingen = {};
    if (v.aantal !== undefined) uit.verlengingen.aantal = geheel(v.aantal, 'func.verlengingen.aantal', 0, 50);
    if (v.maanden !== undefined) uit.verlengingen.maanden = geheel(v.maanden, 'func.verlengingen.maanden', 1, 600);
  }
  for (const [k, max] of [['arrondissement', 100], ['facturering', 500], ['aansprakelijkheidAfwijking', 1000]]) {
    const t = tekst(f[k], `func.${k}`, max);
    if (t) uit[k] = t;
  }
  return uit;
}

function leesCasus(x) {
  const c = object(x, 'casus', ['naam', 'organisatie', 'bestuurslaag', 'func', 'selectie', 'toets', 'kd']);
  const f = object(c.func, 'casus.func', [...FUNC_BASIS, ...FUNC_FEITEN]);
  const s = object(c.selectie, 'casus.selectie', ['niveau', 'niveauHerkomst', 'tendersoort', 'scope']);
  const niveau = geheel(s.niveau, 'casus.selectie.niveau', 0, 4);
  const niveauHerkomst = tekst(s.niveauHerkomst, 'casus.selectie.niveauHerkomst', LIMIETEN.niveauHerkomst, { verplicht: true });
  const tendersoort = leeg(s.tendersoort) ? null : id(s.tendersoort, 'casus.selectie.tendersoort');
  if (!leeg(c.bestuurslaag) && !leeg(f.bestuurslaag) && c.bestuurslaag !== f.bestuurslaag) {
    throw ongeldig('"casus.bestuurslaag" en "casus.func.bestuurslaag" spreken elkaar tegen.');
  }
  tekst(f.omschrijving, 'casus.func.omschrijving', LIMIETEN.omschrijving);
  tekst(f.tendersoort, 'casus.func.tendersoort', 80);
  lijst(f.gegevenssoorten, 'casus.func.gegevenssoorten', 20);

  const basis = Object.fromEntries(FUNC_BASIS.filter((k) => f[k] !== undefined).map((k) => [k, f[k]]));
  basis.bestuurslaag = leeg(c.bestuurslaag) ? f.bestuurslaag : c.bestuurslaag;
  // De witte lijst hieronder (valideer): leveringsmodel, persoonsgegevens en bestuurslaag zijn verplicht, omdat de
  // wettelijke plichten (dekking) ervan afhangen.
  const v = valideer({
    naam: tekst(c.naam, 'casus.naam', LIMIETEN.naam, { verplicht: true }),
    organisatie: tekst(c.organisatie, 'casus.organisatie', LIMIETEN.organisatie),
    seal: `seal${niveau}`,
    func: basis,
  });
  if (!v.ok) throw ongeldig(v.fouten.map((e) => `casus.${e.veld}: ${e.bericht}`).join(' ').slice(0, 1000));
  if (v.invoer.func.looptijdMaanden > 600) throw ongeldig('"casus.func.looptijdMaanden" is hoogstens 600.');
  const toets = leesToets(c.toets);
  if (toets.fout) throw fout(toets.fout.code, toets.fout.bericht);
  const kd = leesKd(c.kd);
  if (kd.fout) throw fout(kd.fout.code, kd.fout.bericht);
  // Alleen bekende velden gaan door: de aanroeper kan geen "voorbeeld" of "uitsluitenBronnen" meegeven.
  return {
    naam: v.invoer.naam,
    organisatie: v.invoer.organisatie || null,
    func: { ...v.invoer.func, ...leesFeiten(f) },
    selectie: { niveau, niveauHerkomst, tendersoort, scope: leesScope(s.scope) },
    ...(toets.toets ? { toets: toets.toets } : {}),
    ...(kd.kd ? { kd: kd.kd } : {}),
  };
}

function leesAfvaller(x, i) {
  const naam = `afvallers[${i}]`;
  const a = object(x, naam, ['id', 'titel', 'regel', 'groep', 'reden', 'zichtbaar', 'kern']);
  const uit = { id: id(a.id, `${naam}.id`), reden: tekst(a.reden, `${naam}.reden`, LIMIETEN.afvallerReden, { verplicht: true }) };
  for (const k of ['titel', 'regel', 'groep']) {
    const t = tekst(a[k], `${naam}.${k}`, 200);
    if (t) uit[k] = t;
  }
  if (a.zichtbaar !== undefined) uit.zichtbaar = a.zichtbaar === true;
  if (a.kern !== undefined) uit.kern = a.kern === true;
  return uit;
}

function leesDocumenten(x) {
  let totaal = 0;
  return lijst(x, 'inkoperDocumenten', LIMIETEN.documenten).map((d, i) => {
    const naam = `inkoperDocumenten[${i}]`;
    object(d, naam, ['titel', 'tekst']);
    const inhoud = tekst(d.tekst, `${naam}.tekst`, LIMIETEN.documentTekens, { verplicht: true });
    totaal += inhoud.length;
    if (totaal > LIMIETEN.documentenTekens) throw teGroot(`De documenten van de inkoper zijn samen te lang: hoogstens ${LIMIETEN.documentenTekens} tekens.`);
    return { titel: tekst(d.titel, `${naam}.titel`, LIMIETEN.naam), tekst: inhoud };
  });
}

/** Body van POST /api/meetbaar. Of de ids bestaan, controleert selectieUitIds. */
export function valideerAanvraag(body, { aantalClausules }) {
  const b = object(body, 'body', ['casus', 'gekozen', 'afvallers', 'inkoperDocumenten']);
  const casus = leesCasus(b.casus);
  if (!Array.isArray(b.gekozen) || !b.gekozen.length) throw ongeldig('"gekozen" moet een lijst met minstens één clausule-id zijn.');
  const gekozen = lijst(b.gekozen, 'gekozen', aantalClausules).map((x, i) => id(x, `gekozen[${i}]`));
  return {
    casus,
    gekozen,
    afvallers: lijst(b.afvallers, 'afvallers', aantalClausules).map(leesAfvaller),
    inkoperDocumenten: leesDocumenten(b.inkoperDocumenten),
  };
}

/** Body van POST …/oordeel: veldlijst, types en lengtes. De inhoudelijke regels (oordeel, waarde, alternatief, reden)
 *  controleert beoordeelVoorstel. */
export function valideerOordeel(body) {
  const b = object(body, 'body', ['oordeel', 'waarde', 'alternatief', 'reden', 'door']);
  const kiestAlternatief = b.alternatief !== undefined && b.alternatief !== null;
  if (kiestAlternatief) geheel(b.alternatief, 'alternatief', 0, 99);
  return {
    oordeel: b.oordeel,
    waarde: tekst(b.waarde, 'waarde', LIMIETEN.waarde),
    ...(kiestAlternatief ? { alternatief: b.alternatief } : {}),
    reden: tekst(b.reden, 'reden', LIMIETEN.reden),
    door: tekst(b.door, 'door', LIMIETEN.door, { verplicht: true }),
  };
}

/** Body van POST …/profiel. */
export function valideerProfiel(body) {
  const b = object(body, 'body', ['doel', 'niveau', 'reden', 'door']);
  if (!SOV_DOELEN.includes(b.doel)) throw fout('onbekend_doel', `Doel moet een van ${SOV_DOELEN.join(', ')} zijn.`);
  return {
    doel: b.doel,
    niveau: geheel(b.niveau, 'niveau', 0, 4),
    reden: tekst(b.reden, 'reden', LIMIETEN.reden, { verplicht: true }),
    door: tekst(b.door, 'door', LIMIETEN.door, { verplicht: true }),
  };
}

/** Body van POST …/metis-clausules; mag ontbreken. */
export function valideerMetisClausules(body) {
  const b = object(body ?? {}, 'body', ['opnieuw']);
  if (b.opnieuw !== undefined && typeof b.opnieuw !== 'boolean') throw ongeldig('"opnieuw" moet waar of onwaar zijn.');
  return { opnieuw: b.opnieuw === true };
}

// ---------------------------------------------------------------------------------------------
// Validatie van de casusinvoer van de inkoper (SEAL + FUNC, witte lijst).

const SEAL_NIVEAUS = ['seal0', 'seal1', 'seal2', 'seal3', 'seal4'];
const LEVERINGSMODELLEN = ['saas', 'paas', 'iaas', 'on-premise', 'hosting', 'maatwerk'];
const ONDERDELEN = ['kernsysteem', 'module'];
const BESTUURSLAGEN = ['gemeente', 'provincie', 'waterschap', 'rijk'];
const KRITIKALITEIT = ['kritiek', 'kern', 'ondersteunend'];
const BBN_NIVEAUS = ['BBN1', 'BBN2', 'BBN3'];
export const GEGEVENSSOORTEN = ['openbaar', 'wettelijk', 'persoonsgegevens', 'bijzonder', 'staatsgeheim'];

function nlGetal(v) {
  if (typeof v === 'number') return v;
  if (typeof v !== 'string') return NaN;
  const s = v.trim();
  if (/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(s)) return Number(s.replaceAll('.', '').replace(',', '.'));
  if (/^-?\d+(,\d+)?$/.test(s)) return Number(s.replace(',', '.'));
  return NaN;
}

/** @returns {{ ok: true, invoer: object } | { ok: false, fouten: { veld: string, bericht: string }[] }} */
export function valideer(invoer) {
  const fouten = [];
  const meld = (veld, bericht) => fouten.push({ veld, bericht });
  const trim = (v) => (typeof v === 'string' ? v.trim() : '');
  const opsom = (a) => a.join(', ');

  if (!isObject(invoer)) {
    return { ok: false, fouten: [{ veld: '', bericht: 'De invoer moet een object zijn.' }] };
  }
  const f = isObject(invoer.func) ? invoer.func : null;
  if (!f) meld('func', 'Het veld "func" ontbreekt of is geen object.');
  const func = f ?? {};

  const kies = (veld, w, toegestaan, { verplichtBericht, onbekendNaam } = {}) => {
    if (leeg(w)) { if (verplichtBericht) meld(veld, verplichtBericht); return undefined; }
    if (!toegestaan.includes(w)) { meld(veld, `${onbekendNaam} "${w}". Kies uit: ${opsom(toegestaan)}.`); return undefined; }
    return w;
  };

  const naam = trim(invoer.naam);
  if (!naam) meld('naam', 'De naam van de aankoop is verplicht.');
  const seal = kies('seal', invoer.seal, SEAL_NIVEAUS, {
    verplichtBericht: `Het SEAL-niveau is verplicht (${opsom(SEAL_NIVEAUS)}). Het systeem kiest dit niet zelf.`,
    onbekendNaam: 'Onbekend SEAL-niveau',
  });
  if (invoer.organisatie != null && typeof invoer.organisatie !== 'string') meld('organisatie', 'De organisatie moet tekst zijn.');
  if (func.omschrijving !== undefined && typeof func.omschrijving !== 'string') meld('func.omschrijving', 'De omschrijving moet tekst zijn.');

  const lm = kies('func.leveringsmodel', func.leveringsmodel, LEVERINGSMODELLEN, {
    verplichtBericht: `Het leveringsmodel is verplicht (${opsom(LEVERINGSMODELLEN)}).`,
    onbekendNaam: 'Onbekend leveringsmodel',
  });
  if (typeof func.persoonsgegevens !== 'boolean') meld('func.persoonsgegevens', 'Geef met ja of nee aan of er persoonsgegevens worden verwerkt (waar/onwaar).');
  const bl = kies('func.bestuurslaag', func.bestuurslaag, BESTUURSLAGEN, {
    verplichtBericht: `De bestuurslaag is verplicht (${opsom(BESTUURSLAGEN)}); die bepaalt GIBIT of ARBIT/ARVODI.`,
    onbekendNaam: 'Onbekende bestuurslaag',
  });
  const onderdeel = kies('func.onderdeel', leeg(func.onderdeel) ? 'kernsysteem' : func.onderdeel, ONDERDELEN, { onbekendNaam: 'Onbekend onderdeel' });
  const kritikaliteit = kies('func.kritikaliteit', func.kritikaliteit, KRITIKALITEIT, { onbekendNaam: 'Onbekende kritikaliteit' });
  const bbn = kies('func.bbn', func.bbn, BBN_NIVEAUS, { onbekendNaam: 'Onbekend BBN-niveau' });

  let soorten = [];
  if (func.gegevenssoorten != null) {
    if (!Array.isArray(func.gegevenssoorten)) meld('func.gegevenssoorten', 'De gegevenssoorten moeten een lijst zijn.');
    else {
      for (const s of func.gegevenssoorten) {
        if (!GEGEVENSSOORTEN.includes(s)) meld('func.gegevenssoorten', `Onbekende gegevenssoort "${s}". Kies uit: ${opsom(GEGEVENSSOORTEN)}.`);
      }
      soorten = [...new Set(func.gegevenssoorten)];
    }
  }
  if (func.persoonsgegevens === false && soorten.some((s) => s === 'persoonsgegevens' || s === 'bijzonder')) {
    meld('func.gegevenssoorten', 'Kies geen gewone of bijzondere persoonsgegevens als gegevenssoort als je hebt aangegeven dat er geen persoonsgegevens worden verwerkt.');
  }
  if (!leeg(func.tendersoort) && typeof func.tendersoort !== 'string') {
    meld('func.tendersoort', 'De tendersoort moet een id uit de lijst met tendersoorten zijn.');
  }

  const positief = (veld, v, { heel = false, min = 0 } = {}) => {
    if (leeg(v)) return undefined;
    const n = nlGetal(v);
    if (!Number.isFinite(n)) {
      meld(veld, typeof v === 'string' && v.includes('.')
        ? `Geef voor "${veld}" een gewoon getal zonder punten, met een komma voor decimalen.`
        : `Het veld "${veld}" moet een getal zijn.`);
      return undefined;
    }
    if (n < min) { meld(veld, `Het veld "${veld}" mag niet kleiner zijn dan ${min}.`); return undefined; }
    if (heel && !Number.isInteger(n)) { meld(veld, `Het veld "${veld}" moet een heel getal zijn.`); return undefined; }
    return n;
  };
  const waarde = positief('func.waarde', func.waarde);
  const looptijd = positief('func.looptijdMaanden', func.looptijdMaanden, { heel: true, min: 1 });
  const koppelingen = positief('func.koppelingen', func.koppelingen, { heel: true });

  if (fouten.length) return { ok: false, fouten };
  return {
    ok: true,
    invoer: {
      naam,
      organisatie: trim(invoer.organisatie),
      seal,
      func: {
        omschrijving: trim(func.omschrijving),
        tendersoort: trim(func.tendersoort),
        leveringsmodel: lm,
        onderdeel,
        persoonsgegevens: func.persoonsgegevens,
        gegevenssoorten: soorten,
        bestuurslaag: bl,
        ...(koppelingen !== undefined ? { koppelingen } : {}),
        ...(waarde !== undefined ? { waarde } : {}),
        ...(looptijd !== undefined ? { looptijdMaanden: looptijd } : {}),
        ...(kritikaliteit ? { kritikaliteit } : {}),
        ...(bbn ? { bbn } : {}),
      },
    },
  };
}
