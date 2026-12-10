// Koppelstuk `oud-systeem`: de bestaande backend in systeem/src/, zonder taalmodel.
// De API wordt in het geheugen opgebouwd zoals systeem/test/api-meetbaar.test.js dat doet, met het nepmodel
// (maakMockProvider: geen netwerk, geen sleutel). Niets in systeem/ wordt gewijzigd en er start geen server.
//
// Wat dit systeem doet: eisen meetbaar maken (open plekken vullen met een waarde en een letterlijk citaat),
// oordelen van de ambtenaar vastleggen en het niveauprofiel per doel bijhouden. Het rekent zelf geen SEAL-niveau
// uit en kiest zelf geen eisen: het niveau staat als aanname in de casus en de selectie komt uit
// systeem/data/selectie-*.json (docs/controles/matrix-gelijk-in-alle-systemen.md:10).
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { REPO, ontbreekt, KoppelstukFout, lijst, maakSessie, handelingMetingen } from './gemeen.mjs';

const SYS = path.join(REPO, 'systeem');
const lees = (rel) => JSON.parse(fs.readFileSync(path.join(SYS, rel), 'utf8'));
const bestaat = (rel) => fs.existsSync(path.join(SYS, rel));
const laad = (rel) => import(pathToFileURL(path.join(SYS, rel)).href);

// Casus uit de documenten -> bestandsnaam in systeem/casussen/.
const CASUS = { 'bag-purmerend': 'bag-purmerend', zaaksysteem: 'zaaksysteem-saas', 'amsterdam-hent': 'amsterdam-hent' };
const GEEN_NIVEAU = 'het systeem rekent geen SEAL-niveau uit: het gebruikt het aangenomen veld seal uit de casus (docs/controles/matrix-gelijk-in-alle-systemen.md:10)';
const GEEN_KANTOOR = 'het systeem kent het Kantoor niet: een besluit bereikt de eisenset niet (docs/controles/werking-systeem.md:135-142)';

let gedeeld = null;
async function basis() {
  if (gedeeld) return gedeeld;
  const [{ maakApi }, bronnen, { maakMockProvider }, mb] = await Promise.all([
    laad('src/api.js'), laad('src/bronnen.js'), laad('src/ai/provider.js'), laad('src/meetbaar.js'),
  ]);
  gedeeld = { maakApi, bronnen, maakMockProvider, ZEKERHEID: mb.ZEKERHEID, corpus: bronnen.laadCorpus(lees('data/corpus.json')), clausules: lees('data/clausules.json') };
  return gedeeld;
}

async function maakApiSessie() {
  const b = await basis();
  const rijen = new Map();
  let n = 0;
  const handel = b.maakApi({
    corpus: b.corpus, clausules: b.clausules, provider: b.maakMockProvider(),
    opslag: {
      async lees(id) { return structuredClone(rijen.get(id) ?? null); },
      async schrijf(o) { rijen.set(o.id, structuredClone(o)); },
      async lijst() { return [...rijen.values()].map((o) => ({ id: o.id, status: o.status })); },
    },
    nu: () => new Date('2026-12-10T09:00:00.000Z'), id: () => `an_scenario${++n}`, logFout() {},
  });
  return async (method, pad, body) => {
    const [kaal, zoek = ''] = pad.split('?');
    const r = await handel({ method, pad: kaal, query: new URLSearchParams(zoek), body });
    const isJson = String(r.headers['content-type'] || '').startsWith('application/json');
    return { status: r.status, data: isJson ? JSON.parse(r.body) : r.body };
  };
}

export const systeem = {
  id: 'oud-systeem', label: 'oud-systeem',
  async open(invoer) {
    const naam = CASUS[invoer.voorbeeld];
    if (invoer.toets || invoer.selectie) ontbreekt('het systeem heeft geen eigen rekenregels voor niveau of eisenselectie; die staan in de site en in Python');
    if (!naam) ontbreekt(`het systeem heeft geen casus voor deze tender; het werkt alleen op de casussen in systeem/casussen/ (${Object.keys(CASUS).join(', ')})`);
    const casus = lees(`casussen/${naam}.json`);
    const selectieBestand = bestaat(`data/selectie-${naam}.json`) ? lees(`data/selectie-${naam}.json`) : null;
    const uitkomsten = [];
    let m = null, vraag = null, eerste = null, exportTekst = '';

    if (invoer.meetbaar) {
      if (!selectieBestand) ontbreekt(`voor casus ${naam} is geen selectie in systeem/data/, dus meetbaar maken kan niet`);
      const b = await basis();
      vraag = await maakApiSessie();
      const r = await vraag('POST', '/api/meetbaar', {
        casus: { naam: casus.naam, organisatie: casus.organisatie, bestuurslaag: casus.func.bestuurslaag, func: structuredClone(casus.func),
          selectie: { niveau: casus.selectie.niveau, niveauHerkomst: casus.selectie.niveauHerkomst, tendersoort: casus.selectie.tendersoort, scope: structuredClone(casus.selectie.scope) } },
        gekozen: selectieBestand.gekozen.map((g) => g.id), afvallers: structuredClone(selectieBestand.afvallers),
      });
      if (r.status !== 201) throw new KoppelstukFout(`POST /api/meetbaar gaf ${r.status}: ${JSON.stringify(r.data).slice(0, 200)}`);
      eerste = r.data; m = r.data;

      for (const h of lijst(invoer.handelingen)) {
        if (h.wie === 'kantoor' || h.wat === 'kantoor-besluit') {
          uitkomsten.push({ ontbreekt: GEEN_KANTOOR });
        } else if (h.wat === 'doelniveau-wijzigen') {
          const p = await vraag('POST', `/api/meetbaar/${m.id}/profiel`, { doel: h.doel, niveau: h.niveau, reden: h.reden || '', door: h.door || 'A. Ambtenaar' });
          if (p.status === 200) m = p.data;
          uitkomsten.push({ aanvaard: p.status === 200 });
        } else if (h.wat === 'voorstel-beoordelen') {
          const v = m.voorstellen[0];
          const o = await vraag('POST', `/api/meetbaar/${m.id}/voorstellen/${encodeURIComponent(v.id)}/oordeel`, { oordeel: h.oordeel, waarde: h.waarde, reden: h.reden, door: h.door });
          if (o.status === 200) m = o.data;
          uitkomsten.push({ aanvaard: o.status === 200 });
        } else if (h.wat === 'signaal-taalmodel') {
          // Het signaal (Metis) mag niets beslissen: waarden, zekerheden en selectie blijven gelijk.
          const s = await vraag('POST', `/api/meetbaar/${m.id}/metis-clausules`, {});
          if (s.status === 200) m = s.data.meetbaar || s.data;
          uitkomsten.push({ aanvaard: s.status === 200 });
        } else {
          uitkomsten.push({ ontbreekt: `het systeem kent de handeling '${h.wat}' niet: eisen toevoegen, weghalen en het niveau kiezen gebeuren in de site` });
        }
      }
      const e = await vraag('GET', `/api/meetbaar/${m.id}/pve?formaat=md`);
      exportTekst = typeof e.data === 'string' ? e.data : JSON.stringify(e.data);
      const ej = await vraag('GET', `/api/meetbaar/${m.id}/pve?formaat=json`);
      exportTekst += '\n' + (typeof ej.data === 'string' ? ej.data : JSON.stringify(ej.data));
      gedeeldeBronnen = b;
    } else {
      // Zonder meetbaar-aanvraag: handelingen van ambtenaar, jurist en Kantoor kent het systeem niet.
      for (const h of lijst(invoer.handelingen)) {
        uitkomsten.push({ ontbreekt: (h.wie === 'kantoor' || h.wat === 'kantoor-besluit') ? GEEN_KANTOOR
          : `het systeem kent de handeling '${h.wat}' niet: eisen toevoegen, weghalen en het niveau kiezen gebeuren in de site` });
      }
    }
    const nodig = () => { if (!m) throw new KoppelstukFout('scenario vraagt een meting van het meetbaar-resultaat zonder invoer.meetbaar'); return m; };
    const kern = (x) => JSON.stringify(x.voorstellen.map((v) => [v.id, v.waarde, v.zekerheid, lijst(v.alternatieven).map((a) => a.waarde)]));
    const opname = bestaat(`ui/proef/meetbaar-${naam}.json`) ? lees(`ui/proef/meetbaar-${naam}.json`) : null;

    return maakSessie({
      // Niveau: alleen de aanname uit het casusbestand.
      'casus.niveau': () => Number(String(casus.seal || '').replace('seal', '')),
      'niveau.eis': () => ontbreekt(GEEN_NIVEAU), 'niveau.streef': () => ontbreekt(GEEN_NIVEAU),
      'niveau.K': () => ontbreekt(GEEN_NIVEAU), 'niveau.D': () => ontbreekt(GEEN_NIVEAU),
      // Eisen: het selectiebestand dat de backend inleest.
      'eisen.aantal': () => (selectieBestand || ontbreekt(`geen selectie voor casus ${naam} in systeem/data/`)).gekozen.length,
      'eisen.ids': () => (selectieBestand || ontbreekt(`geen selectie voor casus ${naam} in systeem/data/`)).gekozen.map((g) => g.id),
      'eisen.afgevallen': () => (selectieBestand || ontbreekt(`geen selectie voor casus ${naam} in systeem/data/`)).afvallers.length,
      'eisen.totaal': () => { const s = selectieBestand || ontbreekt(`geen selectie voor casus ${naam} in systeem/data/`); return s.gekozen.length + s.afvallers.length; },
      // De opname die de Proef afspeelt (systeem/ui/proef/meetbaar-*.json): hoeveel eisen telt die?
      'opname.eisen.aantal': () => { if (!opname) ontbreekt(`geen opname voor casus ${naam}`); return opname.meetbaar.selectie.telling.gekozen; },
      'opname.eisen.totaal': () => { if (!opname) ontbreekt(`geen opname voor casus ${naam}`); const s = opname.meetbaar.selectie; return s.telling.gekozen + s.telling.afgevallen; },
      // Meetbaar maken.
      'meetbaar.openPlekken': () => nodig().telling.openPlekken,
      'meetbaar.onbekendeOpenPlekken': () => nodig().telling.perSoort.onbekend || 0,
      // Onafhankelijk nageteld: staat elk citaat letterlijk in de opgeslagen bron?
      'meetbaar.citatenNietLetterlijk': () => nodig().voorstellen.filter((v) => v.citaat && v.bron && v.bron.bronId && !gedeeldeBronnen.bronnen.vindCitaat(gedeeldeBronnen.corpus, v.citaat, { bronId: v.bron.bronId })).length,
      'meetbaar.voorstellenMetCitaat': () => nodig().voorstellen.filter((v) => v.citaat).length,
      'meetbaar.zekerheidBuitenRegel': () => { const mag = new Set(Object.values(gedeeldeBronnen.ZEKERHEID)); return nodig().voorstellen.filter((v) => !mag.has(v.zekerheid)).length; },
      'meetbaar.nepmodelGemeld': () => nodig().mock === true && /MOCK/.test(exportTekst),
      'meetbaar.signaalVerandertWaarden': () => kern(nodig()) !== kern(eerste),
      'uitvoer.svbOfAtlasVelden': () => (exportTekst.match(/svb|atlas/gi) || []).length + (JSON.stringify(nodig()).match(/"svb[A-Za-z]*"|"atlas[A-Za-z]*"/gi) || []).length,
      'kantoor.besluitVerwerkt': () => ontbreekt(GEEN_KANTOOR),
      'kantoor.voorBibliotheek': () => ontbreekt(GEEN_KANTOOR),
      ...handelingMetingen(uitkomsten),
    });
  },
};
let gedeeldeBronnen = null;
