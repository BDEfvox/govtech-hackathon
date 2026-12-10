// Optionele Kantoor-koppeling (docs/workflow/kantoor-koppeling.md). Portable: geen platform-API's hier.
// De site gebruikt deze routes alleen met ?kantoor=<url>; zonder server werken de bestanden.
//
//   POST /kantoor/aanvragen    aanvraag van de ambtenaar opslaan (zonder token)
//   GET  /kantoor/aanvragen    aanvragen lezen                    (Bearer KANTOOR_TOKEN)
//   POST /kantoor/besluiten    besluitenbestand van het Kantoor   (Bearer KANTOOR_TOKEN)
//   GET  /kantoor/besluiten    laatste besluitenbestand lezen (zonder token)
//   GET|PUT /register/<organisatie>   register van een organisatie
//
// deps.kantoorOpslag = { lees(naam) -> object|null, schrijf(naam, object) }, deps.kantoorToken = geheim (string).
// Een token is geen persoonlijke inlog: wie besloot blijft een ingevulde naam in het besluit zelf.

import crypto from 'node:crypto';

const GENESIS = '0'.repeat(64);
const AI_NAAM = /\b(ai|a\.i\.|llm|gpt|claude|fable|taalmodel|model|bot|assistent|wetwacht|automaat|systeem)\b/i;
const TYPEN = ['eis-status', 'weghalen', 'toevoegen', 'niveau', 'wetwacht'];
const ORGANISATIE = /^[A-Za-z0-9][A-Za-z0-9 ._-]{0,79}$/;

export class KantoorFout extends Error {
  constructor(status, code, bericht) {
    super(bericht);
    this.status = status;
    this.code = code;
  }
}

const json = (status, body) => ({ status, headers: { 'content-type': 'application/json; charset=utf-8' }, body: JSON.stringify(body) });

/** Zelfde JSON als Python json.dumps(sort_keys=True, ensure_ascii=False, separators=(',', ':')). */
export function canoniek(w) {
  if (Array.isArray(w)) return `[${w.map(canoniek).join(',')}]`;
  if (w && typeof w === 'object') {
    return `{${Object.keys(w).sort().map((k) => `${JSON.stringify(k)}:${canoniek(w[k])}`).join(',')}}`;
  }
  return JSON.stringify(w);
}

export function hashBesluit(b) {
  const { hash, ...kern } = b;
  return crypto.createHash('sha256').update(canoniek(kern), 'utf8').digest('hex');
}

/** Controleert naam, rol, reden en hashketen. Geeft de laatste hash terug. */
export function valideerBesluiten(doc) {
  if (!doc || doc.soort !== 'kantoor-besluiten' || !Array.isArray(doc.besluiten)) {
    throw new KantoorFout(400, 'ongeldig_bestand', 'Geen besluitenbestand van het Kantoor (soort kantoor-besluiten verwacht).');
  }
  let vorige = null;
  for (const b of doc.besluiten) {
    const fout = (t) => new KantoorFout(400, 'ongeldig_besluit', `Besluit ${b?.id ?? '?'}: ${t}`);
    const naam = String(b?.jurist?.naam ?? '').trim();
    const rol = String(b?.jurist?.rol ?? '').trim();
    if (!naam || !rol) throw fout('naam en rol zijn verplicht.');
    if (AI_NAAM.test(naam) || AI_NAAM.test(rol)) throw fout('een taalmodel of systeem mag niet beslissen.');
    if (rol.toLowerCase() !== 'jurist') throw fout('de rol moet jurist zijn.');
    if (!String(b.reden ?? '').trim()) throw fout('een reden is verplicht.');
    if (!TYPEN.includes(b.type) || !['goedgekeurd', 'afgekeurd'].includes(b.besluit) || !['tender', 'iedereen'].includes(b.bereik)) {
      throw fout('type, besluit of bereik is onbekend.');
    }
    if (hashBesluit(b) !== b.hash) throw fout('de inhoud komt niet overeen met de hash.');
    if (vorige !== null && b.vorige_hash !== vorige) throw fout('de keten is verbroken.');
    if (vorige === null && typeof b.vorige_hash !== 'string') throw fout('vorige_hash ontbreekt.');
    vorige = b.hash;
  }
  return vorige ?? GENESIS;
}

function valideerAanvraag(doc) {
  if (!doc || doc.soort !== 'kantoor-aanvraag' || doc.versie !== 2 || typeof doc.id !== 'string' || !doc.id.trim() || !Array.isArray(doc.punten)) {
    throw new KantoorFout(400, 'ongeldige_aanvraag', 'Geen aanvraag volgens versie 2 (soort kantoor-aanvraag, id en punten verplicht).');
  }
}

function sleutelBijToken(token) {
  return crypto.createHash('sha256').update(String(token), 'utf8').digest();
}

export function maakKantoorApi(deps) {
  const opslag = deps.kantoorOpslag;

  function eisToken(verzoek) {
    if (!deps.kantoorToken) throw new KantoorFout(503, 'token_niet_ingesteld', 'KANTOOR_TOKEN is niet ingesteld op de server.');
    const kop = String(verzoek.headers?.authorization ?? '');
    const m = kop.match(/^Bearer\s+(.+)$/i);
    if (!m || !crypto.timingSafeEqual(sleutelBijToken(m[1].trim()), sleutelBijToken(deps.kantoorToken))) {
      throw new KantoorFout(401, 'niet_toegestaan', 'Een geldig Bearer-token (KANTOOR_TOKEN) is nodig.');
    }
  }

  const routes = [
    ['POST', /^\/kantoor\/aanvragen$/, async ({ body }) => {
      valideerAanvraag(body);
      const lijst = (await opslag.lees('aanvragen')) ?? [];
      const nieuw = lijst.filter((a) => a.id !== body.id);
      nieuw.push({ ...body, ontvangen: deps.nu().toISOString() });
      await opslag.schrijf('aanvragen', nieuw);
      return json(201, { ok: true, id: body.id, aantal: nieuw.length });
    }],
    ['GET', /^\/kantoor\/aanvragen$/, async (v) => {
      eisToken(v);
      return json(200, { soort: 'kantoor-aanvragen', aanvragen: (await opslag.lees('aanvragen')) ?? [] });
    }],
    ['POST', /^\/kantoor\/besluiten$/, async (v) => {
      eisToken(v);
      const laatste = valideerBesluiten(v.body);
      const vorig = await opslag.lees('besluiten');
      const eerste = v.body.besluiten[0]?.vorige_hash;
      if (vorig && v.body.besluiten.length && eerste !== vorig.laatste_hash && eerste !== GENESIS) {
        throw new KantoorFout(409, 'keten_sluit_niet_aan', 'Het eerste besluit sluit niet aan op het laatst opgeslagen besluit.');
      }
      await opslag.schrijf('besluiten', { doc: v.body, laatste_hash: laatste });
      return json(201, { ok: true, besluiten: v.body.besluiten.length, laatste_hash: laatste });
    }],
    ['GET', /^\/kantoor\/besluiten$/, async () => {
      const b = await opslag.lees('besluiten');
      if (!b) return json(404, { fout: 'Er is nog geen besluitenbestand.', code: 'geen_besluiten' });
      return json(200, b.doc);
    }],
    ['GET', /^\/register\/([^/]+)$/, async ({ params: [org] }) => {
      const r = await opslag.lees(registerNaam(org));
      if (!r) return json(404, { fout: 'Geen register voor deze organisatie.', code: 'geen_register' });
      return json(200, r);
    }],
    ['PUT', /^\/register\/([^/]+)$/, async ({ params: [org], body }) => {
      if (!body || typeof body !== 'object' || Array.isArray(body)) throw new KantoorFout(400, 'ongeldig_register', 'Een register is een JSON-object.');
      await opslag.schrijf(registerNaam(org), body);
      return json(200, { ok: true });
    }],
  ];

  function registerNaam(org) {
    if (!ORGANISATIE.test(org)) throw new KantoorFout(400, 'ongeldige_organisatie', 'Ongeldige organisatienaam.');
    return `register-${Buffer.from(org, 'utf8').toString('hex')}`;
  }

  /** Geeft null als het pad geen Kantoor-pad is. verzoek = { method, pad, headers, body } */
  async function handel(verzoek) {
    const kandidaat = routes.filter(([, p]) => p.test(verzoek.pad));
    if (!kandidaat.length) return null;
    try {
      for (const [methode, patroon, fn] of kandidaat) {
        const m = verzoek.pad.match(patroon);
        if (methode === verzoek.method) {
          return await fn({ ...verzoek, params: m.slice(1).map(decodeURIComponent), body: verzoek.body });
        }
      }
      return json(405, { fout: 'Deze methode kan niet op dit pad.', code: 'methode_niet_toegestaan' });
    } catch (e) {
      if (e instanceof KantoorFout) return json(e.status, { fout: e.message, code: e.code });
      (deps.logFout ?? console.error)(e);
      return json(500, { fout: 'Interne fout bij het Kantoor.', code: 'interne_fout' });
    }
  }
  return handel;
}
