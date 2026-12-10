// Portable afhandeling van de JSON-API uit CONTRACT.md.
// De Node-server (src/node/server.js) en de Cloudflare Worker (src/worker/) gebruiken allebei deze module.
// Geen platform-API's hier: data, opslag, klok en id-maker komen binnen via `deps`.

import * as bronnen from './bronnen.js';
import { maakMeetbaar, selectieUitIds, beoordeelVoorstel, wijzigProfiel, voegMetisToe, voegClausuleMetisToe, voegAfvallerMetisToe, voegMetisRondesSamen, kanBeslissen, redenGeenMetis, MeetbaarFout } from './meetbaar.js';
import { meetbaarPve, MOCK_UITLEG } from './meetbaar-pve.js';
import { sealEisenVoor } from './seal-meetbaar.js';
import { valideerAanvraag, valideerOordeel, valideerProfiel, valideerMetisClausules } from './meetbaar-invoer.js';
import { maakTenderspecifiek } from './tenderspecifiek.js';

export const VERSIE = '0.1.0';
// Eén Metis-aanroep per clausule of afvaller; het gratis Workers-plan staat hoogstens 50 subrequests per verzoek toe.
export const MAX_METIS_PER_VERZOEK = 40;

export const MAX_BODY = 1_000_000;
export const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-headers': 'content-type',
  'access-control-allow-methods': 'GET, POST, OPTIONS',
};
/** Tien willekeurige hex-tekens voor een nieuw resultaat-id. */
export const nieuwId = () => [...crypto.getRandomValues(new Uint8Array(5))].map((x) => x.toString(16).padStart(2, '0')).join('');

const MEETBAAR_FORMATEN = ['json', 'csv', 'md'];
const isMeetbaarId = (id) => String(id).startsWith('mb_');
// Gedeeld door alle handlers, ook die de Worker per verzoek maakt.
const mutaties = new Map();

export class ApiFout extends Error {
  constructor(status, code, bericht) {
    super(bericht);
    this.status = status;
    this.code = code;
  }
}

function decode(s) {
  try {
    return decodeURIComponent(s);
  } catch (e) {
    if (e instanceof URIError) throw new ApiFout(400, 'ongeldig_pad', 'Ongeldig pad in het verzoek.');
    throw e;
  }
}

async function metMutatie(id, voerUit) {
  const vorige = mutaties.get(id) ?? Promise.resolve();
  const huidige = vorige.catch(() => {}).then(voerUit);
  mutaties.set(id, huidige);
  try {
    return await huidige;
  } finally {
    if (mutaties.get(id) === huidige) mutaties.delete(id);
  }
}

const json = (status, body) =>
  ({ status, headers: { 'content-type': 'application/json; charset=utf-8' }, body: JSON.stringify(body) });

const bijlage = (uit) => ({
  status: 200,
  headers: { 'content-type': uit.mime, 'content-disposition': `attachment; filename="${uit.bestandsnaam}"` },
  body: uit.inhoud,
});

function vereist(waarde, veld) {
  if (typeof waarde !== 'string' || !waarde.trim()) throw new ApiFout(400, 'ontbrekend_veld', `Veld '${veld}' ontbreekt.`);
  return waarde.trim();
}

/**
 * @param {object} deps  { corpus, clausules, provider, opslag, nu, id, logFout }
 *   opslag: { lees(id) → object|null, schrijf(object) }
 */
export function maakApi(deps) {
  const { opslag } = deps;
  const nu = deps.nu || (() => new Date());

  async function laadMeetbaar(id) {
    const m = isMeetbaarId(id) ? await opslag.lees(id) : null;
    if (!m) throw new ApiFout(404, 'onbekend_meetbaar', `Meetbaar-resultaat '${id}' bestaat niet (meer).`);
    return m;
  }

  /** Lees, wijzig (puur), zet de tijd en bewaar; wijzigingen op hetzelfde id lopen na elkaar.
   *  Geeft `wijzig` het gelezen object zelf terug, dan is er niets te bewaren.
   *  De wachtrij werkt alleen binnen één proces: in de Worker kan een ander verzoek in een andere instantie draaien.
   *  Met `voegSamen(vers, nieuw, oud)` wordt vlak voor het bewaren opnieuw gelezen; is het resultaat intussen
   *  bewaard door iemand anders, dan gaat de eigen wijziging op die versie. Voor de lange Metis-stap. */
  function wijzigMeetbaar(id, wijzig, voegSamen) {
    return metMutatie(id, async () => {
      const oud = await laadMeetbaar(id);
      let nieuw = await kern(() => wijzig(oud));
      if (nieuw === oud) return json(200, oud);
      if (voegSamen) {
        const vers = await laadMeetbaar(id);
        if (vers.bijgewerkt !== oud.bijgewerkt) nieuw = voegSamen(vers, nieuw, oud);
      }
      nieuw.bijgewerkt = nu().toISOString();
      await opslag.schrijf(nieuw);
      return json(200, nieuw);
    });
  }

  async function nieuwMeetbaar(body) {
    const aanvraag = await kern(() => valideerAanvraag(body, { aantalClausules: deps.clausules.aantal }));
    const selectie = await kern(() => selectieUitIds(deps.clausules, {
      ...aanvraag.casus.selectie, gekozen: aanvraag.gekozen, afvallers: aanvraag.afvallers,
    }));
    const { provider } = deps;
    if (!provider || provider.beschikbaar === false) {
      throw new ApiFout(503, 'geen_provider', `Meetbaar maken kan nu niet. ${provider?.reden || 'Er is geen AI-provider geconfigureerd.'} Er is niets bewaard.`);
    }
    const zonderMetis = await kern(() => maakMeetbaar(aanvraag.casus, {
      selectie, corpus: deps.corpus, bronnen, provider, nu, inkoperDocumenten: aanvraag.inkoperDocumenten,
    }));
    const { perAanroep } = zonderMetis.ai;
    if (perAanroep.length && perAanroep.every((a) => a.fout)) {
      throw new ApiFout(502, 'ai_fout', `Alle ${perAanroep.length} modelaanroepen zijn mislukt: ${perAanroep[0].fout} Er is niets bewaard.`);
    }
    // Metis-kansen na de chataanroepen (hoogstens twee per grootheid). Mislukt Metis, dan staat dat per voorstel
    // als 'niet-gedraaid' met een reden; het Meetbaar wordt toch bewaard.
    const { meetbaar } = await kern(() => voegMetisToe(zonderMetis, { provider, nu }));
    const tijd = nu().toISOString();
    const uit = {
      id: `mb_${deps.id().replace(/^an_/, '')}`,
      soort: 'meetbaar',
      status: 'meetbaar',
      aangemaakt: tijd,
      bijgewerkt: tijd,
      ...(provider.naam === 'mock' ? { mock: true, mockUitleg: MOCK_UITLEG } : {}),
      invoer: aanvraag.casus,
      ...meetbaar,
    };
    await opslag.schrijf(uit);
    return json(201, uit);
  }

  /** Eén stuk van de Metis-controle: eerst de gekozen clausules, dan de afvallers, samen hoogstens
   *  MAX_METIS_PER_VERZOEK aanroepen. De aanroeper herhaalt tot `metisVoortgang.klaar`. */
  async function metisClausules(meetbaar, body) {
    const { opnieuw } = valideerMetisClausules(body);
    if (!opnieuw && meetbaar.metisClausules?.voortgang?.klaar && meetbaar.metisAfvallers?.voortgang?.klaar) return meetbaar;
    const { provider } = deps;
    if (!kanBeslissen(provider)) {
      throw new ApiFout(503, 'geen_provider', `De clausules aan Metis voorleggen kan nu niet. ${redenGeenMetis(provider)} Er is niets gewijzigd.`);
    }
    const eerder = opnieuw ? 0 : meetbaar.clausules.filter((c) => c.signalen).length;
    const gekozen = await voegClausuleMetisToe(meetbaar, { provider, nu, max: MAX_METIS_PER_VERZOEK, opnieuw });
    // ook zonder budget aanroepen: met `opnieuw` moeten de oude uitkomsten van de afvallers nu weg
    const max = MAX_METIS_PER_VERZOEK - (gekozen.voortgang.gedaan - eerder);
    const afvallers = await voegAfvallerMetisToe(gekozen.meetbaar, { provider, bibliotheek: deps.clausules, nu, max, opnieuw });
    const gedaan = gekozen.voortgang.gedaan + afvallers.voortgang.gedaan;
    const totaal = gekozen.voortgang.totaal + afvallers.voortgang.totaal;
    return { ...afvallers.meetbaar, metisVoortgang: { gedaan, totaal, klaar: gedaan === totaal } };
  }

  async function kern(fn) {
    try {
      return await fn();
    } catch (e) {
      if (e instanceof ApiFout) throw e;
      if (e instanceof MeetbaarFout) {
        throw new ApiFout(e.status || (e.code === 'onbekend_voorstel' ? 404 : 400), e.code, e.message);
      }
      throw e;
    }
  }

  const routes = [
    ['GET', /^\/api\/status$/, async () => json(200, {
      versie: VERSIE,
      ai: {
        beschikbaar: !!(deps.provider && deps.provider.beschikbaar),
        reden: deps.provider ? deps.provider.reden || null : 'Geen AI-provider geconfigureerd.',
        provider: deps.provider ? deps.provider.naam : null,
        chatModel: deps.provider ? deps.provider.chatModel || null : null,
        signaalModel: deps.provider ? deps.provider.signaalModel || null : null,
      },
      bronnen: deps.corpus.bronnen.length,
      passages: deps.corpus.passages.length,
      clausules: deps.clausules ? deps.clausules.aantal : 0,
    })],

    ['GET', /^\/api\/bronnen$/, async () => json(200, deps.corpus.bronnen)],

    ['GET', /^\/api\/bronnen\/([^/]+)\/context$/, async ({ params: [bronId], query }) => {
      const citaat = vereist(query.get('citaat'), 'citaat');
      if (!deps.corpus.bronnen.some((b) => b.id === bronId)) throw new ApiFout(404, 'onbekende_bron', `Bron '${bronId}' bestaat niet.`);
      const ctx = bronnen.context(deps.corpus, bronId, citaat);
      if (!ctx) throw new ApiFout(404, 'citaat_niet_gevonden', 'Dit citaat staat niet letterlijk in de opgeslagen bron.');
      return json(200, ctx);
    }],

    // Staatloos: er wordt niets bewaard.
    ['POST', /^\/api\/tenderspecifiek$/, async ({ body }) => json(200, await kern(() => maakTenderspecifiek(body, {
      corpus: deps.corpus, bronnen, clausules: deps.clausules, provider: deps.provider, nu,
    })))],

    ['POST', /^\/api\/meetbaar$/, ({ body }) => nieuwMeetbaar(body)],

    ['GET', /^\/api\/meetbaar\/([^/]+)$/, async ({ params: [id] }) => json(200, await laadMeetbaar(id))],

    ['POST', /^\/api\/meetbaar\/([^/]+)\/voorstellen\/([^/]+)\/oordeel$/, ({ params: [id, vid], body }) =>
      wijzigMeetbaar(id, (m) => beoordeelVoorstel(m, vid, valideerOordeel(body), nu))],

    ['POST', /^\/api\/meetbaar\/([^/]+)\/profiel$/, ({ params: [id], body }) => wijzigMeetbaar(id, (m) => {
      const { doel, niveau, reden, door } = valideerProfiel(body);
      return wijzigProfiel(m, doel, niveau, reden, door, nu);
    })],

    ['POST', /^\/api\/meetbaar\/([^/]+)\/metis-clausules$/, ({ params: [id], body }) =>
      wijzigMeetbaar(id, (m) => metisClausules(m, body), voegMetisRondesSamen)],

    ['GET', /^\/api\/meetbaar\/([^/]+)\/seal-eisen$/, async ({ params: [id] }) => {
      const { uitkomst, reden } = sealEisenVoor(await laadMeetbaar(id));
      if (!uitkomst) throw new ApiFout(409, 'geen_profiel', reden);
      return json(200, uitkomst);
    }],

    ['GET', /^\/api\/meetbaar\/([^/]+)\/pve$/, async ({ params: [id], query }) => {
      const formaat = query.get('formaat') || 'json';
      if (!MEETBAAR_FORMATEN.includes(formaat)) throw new ApiFout(400, 'onbekend_formaat', `Formaat moet een van ${MEETBAAR_FORMATEN.join(', ')} zijn.`);
      return bijlage(meetbaarPve(await laadMeetbaar(id), formaat));
    }],
  ];

  /** @param {{ method: string, pad: string, query: URLSearchParams, body: any }} verzoek */
  return async function handel(verzoek) {
    try {
      for (const [methode, patroon, fn] of routes) {
        const m = verzoek.pad.match(patroon);
        if (m && methode === verzoek.method) {
          return await fn({ params: m.slice(1).map(decode), query: verzoek.query, body: verzoek.body });
        }
      }
      if (routes.some(([, patroon]) => patroon.test(verzoek.pad))) {
        return json(405, { fout: 'Deze methode kan niet op dit pad.', code: 'methode_niet_toegestaan' });
      }
      return json(404, { fout: 'Onbekend API-pad.', code: 'onbekend_pad' });
    } catch (e) {
      if (e instanceof ApiFout) return json(e.status, { fout: e.message, code: e.code });
      (deps.logFout ?? console.error)(e);
      return json(500, { fout: 'Interne fout in de analyse.', code: 'interne_fout' });
    }
  };
}
