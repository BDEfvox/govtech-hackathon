// De dossier-API: HTTP op de kern (zie DOSSIER-API.md). Geen eigen regels en geen tellingen: elke route controleert
// de vorm van het verzoek, roept de kern aan en bewaart de uitkomst. Portable (INTERN.md regel 1).

import * as standaardKern from './kern-ingang.js';

// Kleine letters: de bestandsopslag staat op een schijf die hoofdletters niet onderscheidt.
const ID = /^[a-z0-9_-]{4,61}$/;
const KANTOOR = 'kantoor_stand';
const sleutelVan = (id) => `ds_${id}`;
// KernFouten die over de stand van dossier of Kantoor gaan (409); de rest gaat over het verzoek (400).
const CONFLICTEN = new Set(['dossier-definitief', 'poort-dicht', 'al-besloten', 'geen-voorstel', 'dossier-onleesbaar']);
const SIGNAALVELDEN = ['id', 'titel', 'vindplaats', 'datum', 'samenvatting'];

class VerzoekFout extends Error {
  constructor(status, code, melding) {
    super(melding);
    this.status = status;
    this.code = code;
  }
}

const isObject = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
const isTekst = (x) => typeof x === 'string' && x.trim() !== '';
const isTekstLijst = (x) => Array.isArray(x) && x.every(isTekst);

const antwoord = (status, body) => ({ status, headers: { 'content-type': 'application/json; charset=utf-8' }, body });
const json = (status, waarde) => antwoord(status, JSON.stringify(waarde));
const fout = (status, code, melding, details = null) => json(status, { fout: { code, melding, details } });

// Wijzigingen op dezelfde sleutel lopen na elkaar. Dit werkt binnen één proces (zie DOSSIER-API.md).
const wachtrij = new Map();
async function opSlot(sleutel, voerUit) {
  const huidige = (wachtrij.get(sleutel) ?? Promise.resolve()).catch(() => {}).then(voerUit);
  wachtrij.set(sleutel, huidige);
  try {
    return await huidige;
  } finally {
    if (wachtrij.get(sleutel) === huidige) wachtrij.delete(sleutel);
  }
}

// Elke route: [methode, patroon, functie]. De functie krijgt de omgeving van één verzoek.
const ROUTES = [
  ['GET', /^\/api\/naslag$/, ({ kern }) => json(200, kern.naslag())],

  ['POST', /^\/api\/voorstel$/, ({ kern, body }) => json(200, kern.stelVoor(body.omschrijving))],

  ['POST', /^\/api\/dossiers$/, async (v) => {
    const { kern, body } = v;
    const kantoor = await v.leesKantoor();
    const dossier = kern.beginDossier(body.invoer, v.door(body.door), { id: body.id, bibliotheekstand: kantoor?.bibliotheek });
    if (!ID.test(dossier.id) || (body.id !== undefined && body.id !== dossier.id)) {
      throw new VerzoekFout(400, 'id-ongeldig', 'Een id heeft 4 tot 61 tekens: kleine letters, cijfers, - en _.');
    }
    return opSlot(sleutelVan(dossier.id), async () => {
      if (await v.opslag.lees(sleutelVan(dossier.id))) {
        throw new VerzoekFout(409, 'dossier-bestaat', `Dossier '${dossier.id}' bestaat al. Kies een ander id.`);
      }
      await v.bewaarDossier(dossier);
      return antwoord(201, kern.bewaar(dossier));
    });
  }],

  ['GET', /^\/api\/dossiers\/([^/]+)$/, async (v, id) => antwoord(200, v.kern.bewaar(await v.leesDossier(id)))],

  ['POST', /^\/api\/dossiers\/([^/]+)\/invoer$/, (v, id) => {
    const { deel, door, reden } = v.body;
    if (!isObject(deel)) throw new VerzoekFout(400, 'verzoek-ongeldig', "Geef de velden die veranderen in 'deel'.");
    return v.wijzig(id, (d) => v.kern.wijzigInvoer(d, deel, v.door(door), reden));
  }],

  ['POST', /^\/api\/dossiers\/([^/]+)\/wijzigingen$/, (v, id) =>
    v.wijzig(id, (d) => v.kern.pasWijzigingToe(d, { ...v.body, door: v.door(v.body.door) }))],

  ['POST', /^\/api\/dossiers\/([^/]+)\/meetbaar$/, (v, id) => {
    const { bronnen = [], eisIds } = v.body;
    // Een verzoek mag alleen documenten van de inkoper meegeven: de soort bron bepaalt de zekerheid.
    const geldig = Array.isArray(bronnen) && bronnen.every((b) => isObject(b) && b.soort === 'inkoper' && isTekst(b.id) && isTekst(b.titel)
      && Array.isArray(b.passages) && b.passages.every((p) => isObject(p) && isTekst(p.tekst)));
    if (!geldig) throw new VerzoekFout(400, 'bronnen-ongeldig', "'bronnen' is een lijst { id, titel, soort: 'inkoper', passages: [{ plaats, tekst }] }.");
    if (eisIds !== undefined && !isTekstLijst(eisIds)) throw new VerzoekFout(400, 'verzoek-ongeldig', "'eisIds' is een lijst van eis-id's.");
    return v.wijzig(id, (d) => v.kern.maakMeetbaar(d, {
      bronnen: [...bronnen, ...(v.deps.bronnen ?? [])], wanneer: v.wanneer, signalen: v.deps.signalen, eisIds,
    }));
  }],

  ['POST', /^\/api\/dossiers\/([^/]+)\/plekken\/([^/]+)$/, (v, id, plekId) =>
    v.wijzig(id, (d) => v.kern.beoordeelPlek(d, plekId, { ...v.body, door: v.door(v.body.door) }))],

  // Eerst het Kantoor bewaren: mislukt daarna het dossier, dan staat een zaak dubbel in plaats van nergens.
  ['POST', /^\/api\/dossiers\/([^/]+)\/naar-kantoor$/, (v, id) => opSlot(sleutelVan(id), () => opSlot(KANTOOR, async () => {
    const uit = v.kern.stuurNaarKantoor(await v.leesKantoor(), { dossier: await v.leesDossier(id), door: v.door(v.body.door) });
    await v.bewaarKantoor(uit.kantoor);
    await v.bewaarDossier(uit.dossier);
    return json(200, uit);
  }))],

  ['POST', /^\/api\/dossiers\/([^/]+)\/verwerk-besluiten$/, (v, id) =>
    v.wijzig(id, async (d) => v.kern.verwerkBesluiten(d, await v.leesKantoor(), v.wanneer))],

  ['POST', /^\/api\/dossiers\/([^/]+)\/definitief$/, (v, id) =>
    v.wijzig(id, (d) => v.kern.maakDefinitief(d, v.door(v.body.door)))],

  ['GET', /^\/api\/dossiers\/([^/]+)\/document$/, async (v, id) => {
    const delen = v.query.get('delen');
    const document = v.kern.maakDocument(await v.leesDossier(id), delen === null ? undefined : { delen: delen.split(',') });
    const vorm = v.query.get('vorm');
    if (vorm === null) return json(200, document);
    const bestand = v.kern.exporteer(document, vorm);
    const tekenset = typeof bestand.inhoud === 'string' ? '; charset=utf-8' : '';
    return {
      status: 200,
      headers: { 'content-type': bestand.mime + tekenset, 'content-disposition': `attachment; filename="${bestand.naam}"` },
      body: bestand.inhoud,
    };
  }],

  // Een zending zonder signalen geeft het lege Kantoor van de kern.
  ['GET', /^\/api\/kantoor$/, async (v) =>
    json(200, (await v.leesKantoor()) ?? v.kern.stuurNaarKantoor(null, { signalen: [], wanneer: v.wanneer }).kantoor)],

  ['POST', /^\/api\/kantoor\/zaken\/([^/]+)\/besluit$/, (v, zaakId) => opSlot(KANTOOR, async () => {
    const uit = v.kern.besluitKantoor(await v.leesKantoor(), zaakId, { ...v.body, door: v.door(v.body.door) });
    await v.bewaarKantoor(uit);
    return json(200, uit);
  })],

  ['POST', /^\/api\/kantoor\/signalen$/, (v) => {
    const { signalen } = v.body;
    const geldig = Array.isArray(signalen)
      && signalen.every((s) => isObject(s) && SIGNAALVELDEN.every((k) => isTekst(s[k])) && isTekstLijst(s.eisIds));
    if (!geldig) throw new VerzoekFout(400, 'signalen-ongeldig', `'signalen' is een lijst met per signaal ${SIGNAALVELDEN.join(', ')} en eisIds.`);
    return opSlot(KANTOOR, async () => {
      const uit = v.kern.stuurNaarKantoor(await v.leesKantoor(), { signalen, wanneer: v.wanneer }).kantoor;
      await v.bewaarKantoor(uit);
      return json(200, uit);
    });
  }],
];

/** De omgeving van één verzoek: de klok is eenmaal gelezen en lezen en schrijven gaan via de opslag van `deps`. */
function omgeving(verzoek, deps) {
  const { kern, opslag } = deps;
  const wanneer = deps.nu().toISOString();
  const v = {
    deps, kern, opslag, wanneer,
    query: verzoek.query,
    body: verzoek.body,
    // Naam en rol komen uit het verzoek, het tijdstip altijd van de server.
    door: (door) => (isObject(door) ? { ...door, wanneer } : undefined),
    async leesDossier(id) {
      const rij = ID.test(id) ? await opslag.lees(sleutelVan(id)) : null;
      if (!rij) throw new VerzoekFout(404, 'dossier-onbekend', `Dossier '${id}' bestaat niet.`);
      return kern.laad(rij.tekst);
    },
    bewaarDossier: (d) => opslag.schrijf({ id: sleutelVan(d.id), status: d.status, bijgewerkt: wanneer, tekst: kern.bewaar(d) }),
    leesKantoor: async () => (await opslag.lees(KANTOOR))?.kantoor ?? null,
    bewaarKantoor: (kantoor) => opslag.schrijf({ id: KANTOOR, status: 'kantoor', bijgewerkt: wanneer, kantoor }),
    /** Lees, pas toe en bewaar. Geeft `stap` het gelezen dossier zelf terug, dan is er niets te bewaren. */
    wijzig: (id, stap) => opSlot(sleutelVan(id), async () => {
      const oud = await v.leesDossier(id);
      const nieuw = await stap(oud);
      if (nieuw !== oud) await v.bewaarDossier(nieuw);
      return antwoord(200, kern.bewaar(nieuw));
    }),
  };
  return v;
}

/**
 * Behandelt één verzoek.
 * @param {{ method: string, pad: string, query: URLSearchParams, body: any }} verzoek
 * @param {object} deps  { kern, opslag, signalen, nu, bronnen, logFout }
 *   opslag: { lees(id) → object|null, schrijf(object) }; nu() → Date; signalen: de signaalgever van de kern, of undefined;
 *   bronnen: Bron[] van de server, waarin `meetbaar` zoekt.
 * @returns {Promise<{ status: number, headers: object, body: string|Uint8Array }>}
 */
export async function behandel(verzoek, deps) {
  try {
    for (const [methode, patroon, route] of ROUTES) {
      const treffer = methode === verzoek.method && verzoek.pad.match(patroon);
      if (!treffer) continue;
      if (methode === 'POST' && !isObject(verzoek.body)) throw new VerzoekFout(400, 'verzoek-ongeldig', 'Stuur een JSON-object.');
      let delen;
      try {
        delen = treffer.slice(1).map(decodeURIComponent);
      } catch {
        throw new VerzoekFout(400, 'ongeldig-pad', 'Ongeldig pad in het verzoek.');
      }
      return await route(omgeving(verzoek, deps), ...delen);
    }
    return fout(404, 'onbekend-pad', 'Onbekend API-pad.');
  } catch (e) {
    if (e instanceof VerzoekFout) return fout(e.status, e.code, e.message);
    if (e instanceof deps.kern.KernFout) return fout(CONFLICTEN.has(e.code) ? 409 : 400, e.code, e.message, e.details);
    (deps.logFout ?? console.error)(e);
    return fout(500, 'interne-fout', 'Interne fout in de server.');
  }
}

/** De signaalgever van de kern op een AI-provider uit src/ai/. Zonder bruikbaar model: undefined (de kern logt dat). */
export function maakSignalen(provider) {
  if (!provider?.beschikbaar) return undefined;
  const voorvoegsel = provider.naam === 'mock' ? 'MOCK, geen echt model. ' : '';
  return async ({ eis, plekId, waarde, citaat }) => {
    // Alleen deze vier velden gaan naar het model: de eistekst zelf bevat de naam van de organisatie.
    const { antwoorden } = await provider.beslis({
      state: { eis: eis.titel, plek: eis.plekken.find((p) => p.id === plekId)?.label, waarde, citaat },
      vragen: [{ id: 'past', type: 'noul', vraag: 'Gaat de waarde in het citaat over hetzelfde als de open plek in deze eis?' }],
    });
    const kans = antwoorden.find((a) => a.id === 'past')?.kans;
    if (typeof kans !== 'number') throw new Error('Het model gaf geen kans terug.');
    return [{ van: 'taalmodel', soort: 'past-bij-eis', sterkte: kans,
      tekst: `${voorvoegsel}Kans volgens het taalmodel dat deze waarde bij de eis past: ${Math.round(kans * 100)}%.` }];
  };
}

/** Het bronnencorpus van systeem/ als `Bron[]`. Tot de kern dit zelf doet (kern/bronnen.js, werkpakket 4). */
export function bronnenUitCorpus(corpus) {
  const per = new Map(corpus.bronnen.map((b) => [b.id, { id: b.id, titel: b.titel, soort: b.soort, passages: [] }]));
  for (const p of corpus.passages) per.get(p.bronId)?.passages.push({ plaats: p.plaats, tekst: p.tekst });
  return [...per.values()];
}

const isDossierPad = (pad) => /^\/api\/(naslag|voorstel|dossiers|kantoor)(\/|$)/.test(pad);

/** Zet de dossier-API naast de bestaande API: haar paden gaan naar `behandel`, al het andere naar `handel`. */
export function metDossierApi(handel, { opslag, nu, provider, corpus, logFout }) {
  const deps = {
    kern: standaardKern, opslag, nu, logFout, signalen: maakSignalen(provider),
    get bronnen() { return bronnenUitCorpus(corpus); },   // alleen opbouwen als een verzoek erom vraagt
  };
  return (verzoek) => (isDossierPad(verzoek.pad) ? behandel(verzoek, deps) : handel(verzoek));
}
