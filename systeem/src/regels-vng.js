// Stroom 2: de 59 eisen uit de VNG Handreiking Cloud (bijlage PvE) met de tabel van §4.3.
// Regels (geen taalmodel):
//  - toepassingsgebied Algemeen geldt altijd bij clouddienstverlening;
//  - SaaS-eisen gelden bij leveringsmodel saas; PaaS/IaaS-eisen bij paas, iaas en hosting;
//  - on-premise en maatwerk: de handreiking gaat over clouddiensten, dus alle eisen vallen weg (met reden);
//  - de bron is de toelichting zoals de bijlage hem geeft; staat die niet letterlijk in de opgeslagen bron, dan is de verificatie 'geen-bron-gevonden' (ook als alleen de naam elders voorkomt);
//  - verplicht bij het gekozen BBN-niveau -> knock-out eis; gewenst -> wens; anders weggelaten;
//  - ontbreekt het BBN, dan blijven de eisen die in het toepassingsgebied vallen staan als wens, met reden "BBN onbekend: ambtenaar beslist".

export const VNG_BRON_ID = 'vng-handreiking-cloud-2026';

// 'hosting' → PaaS/IaaS is onze aanname, niet iets uit de tabel van de VNG; de reden bij de eis zegt dat (zie HOSTING_NOOT).
const CLOUD_MODELLEN = { saas: 'SaaS', paas: 'PaaS/IaaS', iaas: 'PaaS/IaaS', hosting: 'PaaS/IaaS' };
const HOSTING_NOOT = ' Let op: de VNG-tabel kent geen leveringsmodel "hosting"; dat we het als PaaS/IaaS behandelen is onze aanname. De ambtenaar bevestigt of dat klopt.';
const MODEL_NAAM = { saas: 'SaaS', paas: 'PaaS', iaas: 'IaaS', hosting: 'hosting', 'on-premise': 'on-premise', maatwerk: 'maatwerk' };

// Sterkte van het bewijs, 1 zelfverklaring · 2 contractuele toezegging · 3 document · 4 test/demonstratie · 5 onafhankelijke audit/certificaat.
export const BEWIJS_STERKTE = {
  Verklaring: 1,
  Motivatie: 1,
  Contract: 2,
  SLA: 2,
  Architectuurdocument: 3,
  Architectuur: 3,
  Ontwerp: 3,
  Ketenoverzicht: 3,
  Overzicht: 3,
  Register: 3,
  Plan: 3,
  Roadmap: 3,
  Documentatie: 3,
  Governance: 3,
  Repository: 3,
  Code: 3,
  Rapport: 3,
  Monitoringrapport: 3,
  Testrapport: 4,
  Test: 4,
  Certificaat: 5,
  Audit: 5,
  Auditrapport: 5,
};
const TIJDENS_CONTRACT = new Set(['Monitoringrapport']);

export function bewijsVan(proof) {
  const wat = proof == null ? '' : String(proof).trim();
  if (!wat) return null;
  const sterkte = Object.prototype.hasOwnProperty.call(BEWIJS_STERKTE, wat) ? BEWIJS_STERKTE[wat] : null;
  return { wat, sterkte, moment: TIJDENS_CONTRACT.has(wat) ? 'tijdens contract' : 'bij inschrijving' };
}

function scopeSleutel(scope) {
  return scope === 'Algemeen' ? 'all' : scope;
}

// De plaats is die van de passage waarin het geverifieerde citaat echt staat (uit het corpus), niet een aanname
// op basis van het eis-id: dezelfde toelichting kan ook onder een andere eis in hoofdstuk 3 staan.
function plaatsVan(treffer) {
  return treffer.plaats ?? null;
}

function verificatieVan(eis, vng) {
  const c = eis.controle || {};
  const bronBasis = {
    bronId: vng.bron.bronId,
    titel: vng.bron.titel,
    versie: vng.bron.versie ?? null,
    url: vng.bron.url ?? null,
    opgehaald: vng.bron.opgehaald ?? null,
    gevondenDoor: 'catalogus',
  };
  if (c.uitleg && c.uitleg.gevonden) {
    return { ...bronBasis, plaats: plaatsVan(c.uitleg), passageId: c.uitleg.passageId ?? null, citaat: eis.explanation, verificatie: 'letterlijk-in-bron' };
  }
  return {
    ...bronBasis, plaats: null, passageId: null, citaat: null, verificatie: 'geen-bron-gevonden',
    opmerking: c.naam && c.naam.gevonden
      ? 'De toelichting van deze eis uit het overzichtsbestand staat niet letterlijk in de opgeslagen bron. Alleen de naam komt daar letterlijk voor (niet in de bijlage met eisen).'
      : 'Noch de naam noch de toelichting van deze eis is letterlijk in de opgeslagen bron teruggevonden.',
    naamGevondenOp: c.naam && c.naam.gevonden ? (c.naam.plaats ?? null) : null,
  };
}

/**
 * @param {object} invoer gevalideerde invoer
 * @param {object} vng data/catalogus-vng.json: { bron, risks, levels, eisen: [{ id, type, scope, risk, name, explanation, proof, controle }] }
 * @returns {{ kandidaten: object[], weggelaten: object[], stappen: object[] }}
 */
export function vngStroom(invoer, vng) {
  const f = invoer.func || {};
  const model = f.leveringsmodel;
  const gebied = CLOUD_MODELLEN[model] || null; // 'SaaS' | 'PaaS/IaaS' | null
  const bbn = f.bbn || null;
  const niveau = bbn && vng.levels ? vng.levels[bbn] : null;
  const kandidaten = [];
  const weggelaten = [];
  const stappen = [];

  const weg = (eis, reden) => {
    const id = `vng:${eis.id}`;
    weggelaten.push({ kandidaatId: id, titel: eis.name, catalogus: 'vng-cloud', reden, wie: 'Regel' });
    stappen.push({ wie: 'Regel', actie: 'selectie', kandidaatId: id, uitkomst: `Weggelaten: ${reden}` });
  };

  for (const eis of vng.eisen) {
    // 1. toepassingsgebied
    if (!gebied) {
      weg(eis, `De VNG-handreiking gaat over clouddiensten (SaaS, PaaS/IaaS, hosting). Dit contract is ${MODEL_NAAM[model] || model}: deze eis is daarom niet van toepassing. Levert de leverancier de dienst ook gehost, kies dan het leveringsmodel saas, paas, iaas of hosting.`);
      continue;
    }
    if (eis.scope !== 'Algemeen' && eis.scope !== gebied) {
      weg(eis, eis.scope === 'SaaS'
        ? `Geldt alleen voor SaaS-diensten (toepassingsgebied SaaS); dit contract is ${MODEL_NAAM[model]}.`
        : `Geldt alleen voor PaaS/IaaS-diensten (toepassingsgebied PaaS/IaaS); dit contract is ${MODEL_NAAM[model]}.`);
      continue;
    }
    const hostingNoot = model === 'hosting' ? HOSTING_NOOT : '';
    const gebiedTekst = eis.scope === 'Algemeen' ? `geldt voor ${MODEL_NAAM[model]} (toepassingsgebied Algemeen)` : `geldt voor ${MODEL_NAAM[model]} (toepassingsgebied ${eis.scope})`;

    // 2. niveau (BBN)
    let soort;
    let reden;
    if (!niveau) {
      soort = 'wens';
      reden = `BBN onbekend: ambtenaar beslist. De eis ${gebiedTekst}; of hij verplicht is hangt van het BBN-niveau af (VNG §4.3).${hostingNoot}`;
    } else {
      const sleutel = scopeSleutel(eis.scope);
      const verplicht = (niveau.required?.[sleutel] || []).includes(eis.id);
      const gewenst = (niveau.desired?.[sleutel] || []).includes(eis.id);
      if (verplicht) {
        soort = 'knock-out eis';
        reden = `Vereist bij ${bbn} (VNG §4.3) en ${gebiedTekst}.${eis.type === 'Wens' ? ' De bijlage zelf noemt deze eis een wens; de tabel in §4.3 maakt hem vereist bij dit niveau.' : ''}${hostingNoot}`;
      } else if (gewenst) {
        soort = 'wens';
        reden = `Gewenst bij ${bbn} (VNG §4.3) en ${gebiedTekst}.${hostingNoot}`;
      } else {
        weg(eis, `Niet vereist en niet gewenst bij ${bbn} (VNG §4.3).`);
        continue;
      }
    }

    const id = `vng:${eis.id}`;
    kandidaten.push({
      id,
      stroom: 'regel',
      catalogus: 'vng-cloud',
      titel: eis.name,
      tekst: eis.explanation,
      soort,
      bewijs: bewijsVan(eis.proof),
      aanleiding: ['FUNC'],
      reden,
      bron: verificatieVan(eis, vng),
      uitleg: null,
      signalen: { bron: 'niet-gedraaid', relevantie: null, bronSteunt: null, vlaggen: [] },
      controles: [],
      beoordeling: { status: 'open', door: null, op: null, toelichting: null, geschiedenis: [] },
      volgorde: null,
      risico: vng.risks?.[eis.risk] ?? null,
      toepassingsgebied: eis.scope,
    });
    stappen.push({ wie: 'Regel', actie: 'selectie', kandidaatId: id, uitkomst: `Voorgesteld als ${soort}: ${reden}` });
  }
  return { kandidaten, weggelaten, stappen };
}
