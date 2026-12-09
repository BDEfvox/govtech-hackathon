// Portable request handler for the JSON API in CONTRACT.md.
// The Node server (src/node/server.js) and the Cloudflare Worker (src/worker/) both wrap this.
// No platform APIs here: data, storage, clock and id generator arrive through `deps`.

import { maakAnalyse, voerAiStapUit, heranalyseer } from './analyse.js';
import { beoordeel, pasAan, markeerOpnieuw } from './beoordeling.js';
import { individueleEisen, pve } from './pve.js';
import { bouwBoom } from './boom.js';
import { context as bronContext, vindCitaat } from './bronnen.js';
import { controleer } from './wet.js';

export const VERSIE = '0.1.0';

const LEVERINGSMODELLEN = ['saas', 'paas', 'iaas', 'on-premise', 'hosting', 'maatwerk'];
const BESTUURSLAGEN = ['gemeente', 'provincie', 'waterschap', 'rijk'];
const KRITIKALITEIT = ['kritiek', 'kern', 'ondersteunend'];
const BBN = ['BBN1', 'BBN2', 'BBN3'];
const FORMATEN = ['json', 'md', 'csv', 'doc'];
const DOMEINFOUTEN = ['BeoordelingFout', 'PveFout', 'InvoerFout', 'AnalyseFout'];
// Shared across API handlers, including the per-request Worker handlers.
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

function json(status, body) {
  return { status, headers: { 'content-type': 'application/json; charset=utf-8' }, body: JSON.stringify(body) };
}

function vereist(waarde, veld) {
  if (typeof waarde !== 'string' || !waarde.trim()) throw new ApiFout(400, 'ontbrekend_veld', `Veld '${veld}' ontbreekt.`);
  return waarde.trim();
}

/**
 * @param {object} deps  { site, catalogusVng, corpus, kandidaatPassages, provider, casussen, opslag, nu, id, aiAllesToegestaan, logFout }
 *   opslag: { lees(id) → Analyse|null, schrijf(analyse), lijst() → [{id, naam, bijgewerkt}] }
 */
export function maakApi(deps) {
  const { opslag } = deps;
  const nu = deps.nu || (() => new Date());

  // The review functions do not rebuild the tree; do it after every change so it shows the ambtenaar's steps.
  async function bewaar(analyse) {
    analyse.boom = bouwBoom(analyse, { bronnenMeta: deps.corpus.bronnen });
    await opslag.schrijf(analyse);
    return analyse;
  }

  async function laad(id) {
    const a = await opslag.lees(id);
    if (!a) throw new ApiFout(404, 'onbekende_analyse', `Analyse '${id}' bestaat niet (meer).`);
    return a;
  }

  function vindSuggestie(analyse, sid) {
    if (!analyse.suggesties.some((s) => s.id === sid)) {
      throw new ApiFout(404, 'onbekende_suggestie', `Suggestie '${sid}' hoort niet bij deze analyse.`);
    }
  }

  async function kern(fn) {
    try {
      return await fn();
    } catch (e) {
      if (e instanceof ApiFout) throw e;
      if (e?.name === 'AiFout') throw new ApiFout(502, 'ai_fout', e.message);
      if (e?.domein === true || DOMEINFOUTEN.includes(e?.name)) {
        throw new ApiFout(e.status || 400, e.code || 'ongeldige_invoer', e.message);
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
      catalogi: {
        sjabloon: deps.site.artikelen.length,
        'vng-cloud': deps.catalogusVng.eisen.length,
      },
    })],

    ['GET', /^\/api\/opties$/, async () => json(200, {
      seal: deps.site.regels.niveaus.filter((n) => /^seal\d$/.test(n.id)).map((n) => ({ id: n.id, label: n.label, naam: n.naam })),
      leveringsmodellen: LEVERINGSMODELLEN,
      onderdelen: ['kernsysteem', 'module'],
      bestuurslagen: BESTUURSLAGEN,
      kritikaliteit: KRITIKALITEIT,
      bbn: BBN,
      gegevenssoorten: deps.site.regels.gegevenssoorten.map((g) => ({ id: g.id, label: g.label })),
      tendersoorten: deps.site.tendersoorten,
    })],

    ['GET', /^\/api\/casussen$/, async () => json(200, deps.casussen)],

    ['GET', /^\/api\/bronnen$/, async () => json(200, deps.corpus.bronnen)],

    ['GET', /^\/api\/bronnen\/([^/]+)\/context$/, async ({ params: [bronId], query }) => {
      const citaat = vereist(query.get('citaat'), 'citaat');
      if (!deps.corpus.bronnen.some((b) => b.id === bronId)) throw new ApiFout(404, 'onbekende_bron', `Bron '${bronId}' bestaat niet.`);
      const ctx = bronContext(deps.corpus, bronId, citaat);
      if (!ctx) throw new ApiFout(404, 'citaat_niet_gevonden', 'Dit citaat staat niet letterlijk in de opgeslagen bron.');
      return json(200, ctx);
    }],

    ['GET', /^\/api\/analyses$/, async () => json(200, await opslag.lijst())],

    ['POST', /^\/api\/analyses$/, async ({ body }) => {
      const analyse = await kern(() => maakAnalyse(body, deps));
      await opslag.schrijf(analyse);
      return json(201, analyse);
    }],

    ['GET', /^\/api\/analyses\/([^/]+)$/, async ({ params: [id] }) => json(200, await laad(id))],

    ['POST', /^\/api\/analyses\/([^/]+)\/ai$/, async ({ params: [id], body }) => {
      const alles = !!(body && body.alles);
      if (alles && !deps.aiAllesToegestaan) {
        throw new ApiFout(400, 'alles_niet_toegestaan', "'alles' kan hier niet; roep dit endpoint herhaald aan tot de status 'klaar' is.");
      }
      return metMutatie(id, async () => {
        const analyse = await laad(id);
        const nieuw = await kern(() => voerAiStapUit(analyse, deps, { alles }));
        await opslag.schrijf(nieuw);
        return json(200, nieuw);
      });
    }],

    ['POST', /^\/api\/analyses\/([^/]+)\/suggesties\/([^/]+)\/beoordeling$/, ({ params: [id, sid], body }) => metMutatie(id, async () => {
      const analyse = await laad(id);
      vindSuggestie(analyse, sid);
      const nieuw = await kern(() => beoordeel(analyse, sid, {
        oordeel: body && body.oordeel,
        door: vereist(body && body.door, 'door'),
        toelichting: (body && body.toelichting) || null,
      }, nu()));
      return json(200, await bewaar(nieuw));
    })],

    ['POST', /^\/api\/analyses\/([^/]+)\/suggesties\/([^/]+)\/aanpassing$/, ({ params: [id, sid], body }) => metMutatie(id, async () => {
      const analyse = await laad(id);
      vindSuggestie(analyse, sid);
      const nieuw = await kern(() => pasAan(analyse, sid, {
        tekst: vereist(body && body.tekst, 'tekst'),
        door: vereist(body && body.door, 'door'),
        toelichting: (body && body.toelichting) || null,
      }, {
        vindCitaat: (t, o) => vindCitaat(deps.corpus, t, o),
        controleer: (s, inv) => controleer(s, inv),
      }, nu()));
      return json(200, await bewaar(nieuw));
    })],

    ['POST', /^\/api\/analyses\/([^/]+)\/suggesties\/([^/]+)\/opnieuw$/, ({ params: [id, sid], body }) => metMutatie(id, async () => {
      const analyse = await laad(id);
      vindSuggestie(analyse, sid);
      const toelichting = vereist(body && body.toelichting, 'toelichting');
      const door = vereist(body && body.door, 'door');
      const gemarkeerd = await kern(() => markeerOpnieuw(analyse, sid, { toelichting, door }, nu()));
      await bewaar(gemarkeerd);
      const nieuw = await kern(() => heranalyseer(gemarkeerd, sid, toelichting, deps));
      return json(200, await bewaar(nieuw));
    })],

    ['GET', /^\/api\/analyses\/([^/]+)\/eisen$/, async ({ params: [id] }) => json(200, individueleEisen(await laad(id)))],

    ['GET', /^\/api\/analyses\/([^/]+)\/pve$/, async ({ params: [id], query }) => {
      const formaat = query.get('formaat') || 'json';
      if (!FORMATEN.includes(formaat)) throw new ApiFout(400, 'onbekend_formaat', `Formaat moet een van ${FORMATEN.join(', ')} zijn.`);
      const analyse = await laad(id);
      const uit = await kern(() => pve(analyse, formaat));
      return {
        status: 200,
        headers: {
          'content-type': uit.mime,
          'content-disposition': `attachment; filename="${uit.bestandsnaam}"`,
        },
        body: uit.inhoud,
      };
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
