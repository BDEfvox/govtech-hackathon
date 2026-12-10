// Stroom 1: de eigen contractartikelen van de site, gekozen door de eigen regels van de site
// (CS.sjabloon.eisen en CS.sjabloon.afgevallen, op SEAL-niveau, tendersoort en soorten gegevens).
// Dit bestand kiest zelf niets: het zet de uitkomst van de site om naar Suggestie en Weggelaten.
// Geen taalmodel kiest of laat iets vallen.

const NIEUW = (v) => (v == null ? '' : String(v));

/** Soorten gegevens die voor de regels van de site tellen. */
export function soortenVan(invoer) {
  const f = invoer.func || {};
  const soorten = [...(f.gegevenssoorten || [])];
  if (f.persoonsgegevens === true && !soorten.includes('persoonsgegevens')) soorten.push('persoonsgegevens');
  return soorten;
}

function nlLijst(items) {
  return items.length > 1 ? `${items.slice(0, -1).join(', ')} en ${items[items.length - 1]}` : (items[0] || '');
}

/** Staat zoals de site hem verwacht (state.aankoop) en het compartiment (niveau + soorten). */
export function siteStaat(invoer, site) {
  const f = invoer.func || {};
  const soorten = soortenVan(invoer);
  const labels = new Map((site.regels?.gegevenssoorten || []).map((g) => [g.id, g.label || g.id]));
  const state = {
    aankoop: { naam: invoer.naam, organisatie: invoer.organisatie || '', tender: f.tendersoort || '' },
    aanpassingen: {},
    zonderLeren: true, // geen lokaal geleerde aanpassingen: dezelfde invoer geeft altijd dezelfde uitkomst
  };
  const compartiment = {
    niveau: invoer.seal,
    soorten,
    kolommen: soorten.map((id) => ({ kolom: { naam: labels.get(id) || id, soort: id, blad: 'Invoer van de inkoper' }, redenen: [] })),
  };
  return { state, compartiment };
}

function niveauLabel(site, id) {
  const n = (site.regels?.niveaus || []).find((x) => x.id === id);
  return n?.label || String(id).toUpperCase().replace('SEAL', 'SEAL-');
}

function tenderLabel(site, id) {
  return (site.tendersoorten || []).find((t) => t.id === id)?.label || id;
}

/** Regeltekst: waarom dit artikel hier geldt, uit de eigen gegevens van het artikel. */
export function gelduReden(art, invoer, site) {
  const delen = [];
  if (art) {
    const niv = (art.niveaus || []).map((id) => niveauLabel(site, id));
    delen.push(`Geldt op ${niveauLabel(site, invoer.seal)} (dit artikel geldt bij: ${niv.join(', ')})`);
    const f = invoer.func || {};
    if (Array.isArray(art.alsTender) && art.alsTender.length && f.tendersoort && art.alsTender.includes(f.tendersoort)) {
      delen.push(`en bij tendersoort "${tenderLabel(site, f.tendersoort)}"`);
    }
    const als = Array.isArray(art.alsSoort) ? art.alsSoort : art.alsSoort ? [art.alsSoort] : [];
    if (als.length) {
      const labels = new Map((site.regels?.gegevenssoorten || []).map((g) => [g.id, (g.label || g.id).toLowerCase()]));
      const aanwezig = als.filter((s) => soortenVan(invoer).includes(s)).map((s) => labels.get(s) || s);
      delen.push(`omdat er ${nlLijst(aanwezig)} in het contract zitten`);
    }
  } else {
    delen.push(`Geldt op ${niveauLabel(site, invoer.seal)}`);
  }
  return `${delen.join(' ')}.`;
}

function invulvelden(tekst) {
  const uit = [];
  for (const m of NIEUW(tekst).matchAll(/\[INVULLEN:\s*([^\]]*)\]/g)) uit.push(m[1].trim());
  return [...new Set(uit)];
}

function brontekstLeden(tekst) {
  return NIEUW(tekst).split('\n').map((x) => x.trim()).filter(Boolean);
}

/** Deterministische bronnencontrole: staan alle leden van het artikel letterlijk in opgeslagen bronnen?
 *  Met `letterlijk` (data/sjabloon-letterlijk.json, gebouwd door scripts/bouw-catalogus.mjs) is dit een opzoeking
 *  op de genormaliseerde lidtekst; zonder die tabel zoekt het met bronnen.vindCitaat (bouwscript en tests).
 *  De tabel bevat alleen leden zonder invulvelden: een ingevulde naam of waarde staat in geen publieke bron. */
function zoekBron(leden, { corpus, bronnen, letterlijk }) {
  if (!corpus || !bronnen) return { status: 'geen-corpus' };
  let eerste;
  for (const lid of leden) {
    let r;
    if (letterlijk) {
      const tekst = bronnen.normaliseer(lid);
      const treffer = letterlijk[tekst];
      const passage = treffer && bronnen.passage(corpus, treffer.passageId);
      if (tekst && passage && passage.bronId === treffer.bronId && bronnen.normaliseer(passage.tekst).includes(tekst)) {
        r = { gevonden: true, bronId: passage.bronId, passageId: passage.id, plaats: passage.plaats };
      }
    } else {
      r = bronnen.vindCitaat(corpus, lid);
    }
    if (!r?.gevonden) return { status: 'niet-gevonden' };
    eerste ??= { citaat: lid, r };
  }
  return eerste ? { status: 'gevonden', van: leden.length, ...eerste } : { status: 'niet-gevonden' };
}

function maakBron(zoek, bronHint, { corpus, bronnen }) {
  if (zoek.status === 'gevonden') {
    const meta = bronnen.bron(corpus, zoek.r.bronId) || {};
    return {
      bronId: zoek.r.bronId,
      titel: meta.titel ?? zoek.r.bronId,
      versie: meta.versie ?? null,
      url: meta.url ?? null,
      opgehaald: meta.opgehaald ?? null,
      plaats: zoek.r.plaats ?? null,
      passageId: zoek.r.passageId ?? null,
      citaat: zoek.citaat,
      verificatie: 'letterlijk-in-bron',
      gevondenDoor: 'regel',
      dekking: `alle ${zoek.van} leden`,
      bronHint: bronHint || null,
    };
  }
  return {
    bronId: null, titel: null, versie: null, url: null, opgehaald: null, plaats: null, passageId: null, citaat: null,
    verificatie: 'niet-gecontroleerd',
    gevondenDoor: null,
    bronHint: bronHint || null,
  };
}

/**
 * @param {object} invoer gevalideerde invoer
 * @param {{ sjabloon, artikelen, tendersoorten, regels }} site uit laadSiteData
 * @param {{ corpus?: object, bronnen?: object }} [bron] voor de letterlijke bronnencontrole
 * @returns {{ kandidaten: object[], weggelaten: object[], stappen: object[] }}
 */
export function sjabloonStroom(invoer, site, { corpus = null, bronnen = null, letterlijk = null } = {}) {
  const { state, compartiment } = siteStaat(invoer, site);
  const eisen = site.sjabloon.eisen(state, compartiment);
  const afgevallen = site.sjabloon.afgevallen(state, compartiment);
  const perId = new Map(site.artikelen.map((a) => [String(a.id), a]));
  const stappen = [];
  const kandidaten = [];
  const weggelaten = [];
  const gezien = new Set();

  if (!corpus || !bronnen) {
    stappen.push({ wie: 'Regel', actie: 'bronnencontrole', kandidaatId: null, uitkomst: 'niet gedraaid: geen bronnencorpus geladen; geen enkel contractartikel is op letterlijke bronnen gecontroleerd.' });
  }

  for (const eis of eisen) {
    const art = perId.get(String(eis.id)) || null;
    const id = `sjabloon:${eis.id}`;
    gezien.add(String(eis.id));
    const aanleiding = ['SEAL'];
    const f = invoer.func || {};
    const tenderGeraakt = !!(art && Array.isArray(art.alsTender) && art.alsTender.length && f.tendersoort && art.alsTender.includes(f.tendersoort));
    const soortGeraakt = !!(art && art.alsSoort && (Array.isArray(art.alsSoort) ? art.alsSoort.length : true));
    if (tenderGeraakt || soortGeraakt) aanleiding.push('FUNC');
    if (eis.wettelijk === true || (art && art.wettelijk === true)) aanleiding.push('WET');

    const conclusie = eis.motivering && eis.motivering.conclusie ? String(eis.motivering.conclusie).trim() : '';
    const reden = [gelduReden(art, invoer, site), conclusie].filter(Boolean).join(' ');

    const leden = brontekstLeden(eis.tekst);
    const zoek = zoekBron(leden, { corpus, bronnen, letterlijk });
    const bron = maakBron(zoek, eis.bron, { corpus, bronnen });

    kandidaten.push({
      id,
      stroom: 'regel',
      catalogus: 'sjabloon',
      titel: eis.titel,
      tekst: eis.tekst,
      soort: 'contractbepaling',
      bewijs: null,
      aanleiding,
      reden,
      bron,
      uitleg: null,
      signalen: { bron: 'niet-gedraaid', relevantie: null, bronSteunt: null, vlaggen: [] },
      controles: [],
      beoordeling: { status: 'open', door: null, op: null, toelichting: null, geschiedenis: [] },
      volgorde: null,
      hoofdstuk: eis.hoofdstuk || '',
      wettelijk: eis.wettelijk === true,
      ondergrens: eis.ondergrens || '',
      toelichting: art && art.toelichting ? art.toelichting : '',
      invullen: invulvelden(eis.tekst),
    });
    stappen.push({
      wie: 'Regel', actie: 'selectie', kandidaatId: id,
      uitkomst: `Voorgesteld: ${reden}${zoek.status === 'gevonden' ? ` Alle leden staan letterlijk in opgeslagen bronnen. Het getoonde citaat is van het eerste lid, uit ${bron.titel}.` : ''}`,
    });
  }

  for (const a of afgevallen) {
    gezien.add(String(a.id));
    const id = `sjabloon:${a.id}`;
    weggelaten.push({ kandidaatId: id, titel: a.titel, catalogus: 'sjabloon', reden: a.reden, wie: 'Regel' });
    stappen.push({ wie: 'Regel', actie: 'selectie', kandidaatId: id, uitkomst: `Weggelaten: ${a.reden}` });
  }

  // Een artikel dat de site noch kiest noch laat vallen: nooit stil verdwijnen.
  for (const art of site.artikelen) {
    const aid = String(art.id);
    if (gezien.has(aid)) continue;
    const reden = 'De regels van de site hebben dit artikel niet gekozen en gaven geen afvalreden.';
    weggelaten.push({ kandidaatId: `sjabloon:${aid}`, titel: art.titel || aid, catalogus: 'sjabloon', reden, wie: 'Regel' });
    stappen.push({ wie: 'Regel', actie: 'selectie', kandidaatId: `sjabloon:${aid}`, uitkomst: `Weggelaten: ${reden}` });
  }

  return { kandidaten, weggelaten, stappen };
}
