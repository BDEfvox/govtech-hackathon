// Redeneerboom, alleen opgebouwd uit de analyse (invoer, wet, suggesties, weggelaten, log).
// Nooit uit wat een model over zijn eigen redenering zegt. Ids komen uit paden en refs, niet uit willekeur.
import { telBeoordeling } from './beoordeling.js';

const CATALOGUS_VOLGORDE = ['sjabloon', 'vng-cloud'];
const CATALOGUS_NAAM = { sjabloon: 'Contractsjablonen (sjabloon)', 'vng-cloud': 'VNG cloud-catalogus (vng-cloud)' };
const SOORT_VOLGORDE = ['knock-out eis', 'wens', 'geschiktheidseis', 'uitvoeringsvoorwaarde', 'contractbepaling'];
const SOORT_MEERVOUD = {
  'knock-out eis': 'Knock-out eisen',
  wens: 'Wensen',
  geschiktheidseis: 'Geschiktheidseisen',
  uitvoeringsvoorwaarde: 'Uitvoeringsvoorwaarden',
  contractbepaling: 'Contractbepalingen',
};
const NIET_GEDRAAID = /^niet[\s-]gedraaid\b/i;
const nietGedraaid = (uitkomst) => NIET_GEDRAAID.test(String(uitkomst ?? '').trim());
const vergelijk = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

const kort = (t, n = 90) => {
  const s = String(t ?? '').replace(/\s+/g, ' ').trim();
  return s.length > n ? `${s.slice(0, n - 1)}…` : s;
};

function knoop(id, label, soort, wie, { status = null, detail = null, ref = null, kinderen = [] } = {}) {
  return { id, label, soort, wie, status, detail, ref, kinderen };
}

const sealGetal = (seal) => String(seal ?? '').replace(/^seal/i, '') || '?';

function volgordeSleutel(a, b) {
  const va = a.volgorde ?? Infinity;
  const vb = b.volgorde ?? Infinity;
  if (va !== vb) return va < vb ? -1 : 1;
  return vergelijk(a.id, b.id);
}

function stapKnoop(prefix, stap, i) {
  const id = `${prefix}:stap:${stap.nr ?? i + 1}`;
  const uitkomst = String(stap.uitkomst ?? '').trim();
  const details = [uitkomst];
  if (stap.tijd) details.push(`Tijd: ${stap.tijd}`);
  if (stap.model) details.push(`Model: ${stap.model}`);
  if (stap.door) details.push(`Door: ${stap.door}`);
  if (stap.impact) details.push(`Impact: ${stap.impact.energieWh ?? 'onbekend'} Wh, ${stap.impact.co2Gram ?? 'onbekend'} g CO2`);
  let label;
  if (nietGedraaid(uitkomst)) {
    const reden = uitkomst.replace(/^niet[\s-]gedraaid\s*[:\-–]?\s*/i, '');
    label = `niet gedraaid: ${kort(reden || stap.actie, 80)}`;
  } else {
    label = `${stap.actie}: ${kort(uitkomst, 80)}`;
  }
  return knoop(id, label, 'stap', stap.wie ?? null, { detail: details.join('\n') });
}

export function bouwBoom(analyse, { bronnenMeta } = {}) {
  const invoer = analyse.invoer ?? {};
  const func = invoer.func ?? {};
  const suggesties = [...(analyse.suggesties ?? [])].sort(volgordeSleutel);
  const wegGezien = new Set();
  const weggelaten = (analyse.weggelaten ?? []).filter((w) => {
    if (wegGezien.has(w.kandidaatId)) return false;
    wegGezien.add(w.kandidaatId);
    return true;
  });
  const log = analyse.log ?? [];
  const wet = analyse.wet ?? [];

  // Elke logstap komt precies één keer in de boom: verworpen AI-voorstellen in hun eigen groep,
  // stappen van een bekende kandidaat bij die kandidaat, stappen zonder kandidaat in 'Overige stappen',
  // en stappen van een onbekende kandidaat in 'Stappen zonder geplaatste kandidaat'.
  const verworpen = log.filter((s) => s.actie === 'extra-verworpen');
  const bekend = new Set([...suggesties.map((s) => s.id), ...weggelaten.map((w) => w.kandidaatId)]);
  const stappenPer = new Map();
  for (const s of log) {
    if (s.actie === 'extra-verworpen') continue;
    if (s.kandidaatId == null) continue;
    if (!stappenPer.has(s.kandidaatId)) stappenPer.set(s.kandidaatId, []);
    stappenPer.get(s.kandidaatId).push(s);
  }
  const stappenVan = (id) => stappenPer.get(id) ?? [];

  // ---- Invoer
  const funcVelden = [
    ['omschrijving', 'Omschrijving'], ['tendersoort', 'Tendersoort'], ['leveringsmodel', 'Leveringsmodel'],
    ['onderdeel', 'Onderdeel'], ['persoonsgegevens', 'Persoonsgegevens'], ['gegevenssoorten', 'Gegevenssoorten'],
    ['koppelingen', 'Koppelingen'], ['waarde', 'Waarde (€)'], ['looptijdMaanden', 'Looptijd (maanden)'],
    ['bestuurslaag', 'Bestuurslaag'], ['kritikaliteit', 'Kritikaliteit'], ['bbn', 'BBN'],
  ];
  const funcKinderen = [];
  for (const [veld, naam] of funcVelden) {
    const w = func[veld];
    if (w === undefined || w === null || (Array.isArray(w) && !w.length)) continue;
    const tekst = typeof w === 'boolean' ? (w ? 'ja' : 'nee') : Array.isArray(w) ? w.join(', ') : String(w);
    funcKinderen.push(knoop(`invoer:func:${veld}`, `${naam}: ${kort(tekst, 60)}`, 'groep', 'Inkoper', { detail: tekst }));
  }
  const invoerKnoop = knoop('invoer', 'Invoer', 'groep', 'Inkoper', {
    kinderen: [
      knoop('invoer:seal', `SEAL-${sealGetal(invoer.seal)}`, 'groep', 'Inkoper', {
        detail: `Herkomst: ${invoer.sealHerkomst ?? 'niet opgegeven'}\nSEAL wordt niet door het systeem bepaald.`,
        kinderen: [
          knoop('invoer:seal:herkomst', `Herkomst: ${kort(invoer.sealHerkomst ?? 'niet opgegeven', 70)}`, 'groep', 'Inkoper'),
          knoop('invoer:seal:noot', 'SEAL wordt niet door het systeem bepaald', 'groep', 'Inkoper'),
        ],
      }),
      knoop('invoer:func', 'FUNC', 'groep', 'Inkoper', { kinderen: funcKinderen }),
    ],
  });

  // ---- WET
  const wetKnoop = knoop('wet', 'WET (door het systeem)', 'groep', 'Regel', {
    kinderen: wet.map((w) => knoop(`wet:${w.id}`, `${w.titel}: ${kort(w.uitkomst, 70)}`, 'stap', 'Regel', {
      detail: [
        w.regel,
        `Bron: ${w.bron?.plaats ?? ''} (${w.bron?.bronId ?? ''})${w.bron?.url ? ` ${w.bron.url}` : ''}`,
        w.bron?.citaat ? `Citaat: ${w.bron.citaat}` : null,
        w.bron?.gecontroleerdOp ? `Gecontroleerd op: ${w.bron.gecontroleerdOp}` : null,
        `Uitkomst: ${w.uitkomst}`,
      ].filter(Boolean).join('\n'),
      kinderen: [],
    })),
  });

  // ---- Bronnen
  const meta = new Map();
  if (Array.isArray(bronnenMeta)) for (const m of bronnenMeta) meta.set(m.id ?? m.bronId, m);
  else if (bronnenMeta && typeof bronnenMeta === 'object') for (const [k, m] of Object.entries(bronnenMeta)) meta.set(k, m);
  const gebruikt = new Map(); // bronId -> { titel, versie, url, opgehaald, aantal }
  const noteer = (b, soort) => {
    if (!b?.bronId) return;
    const e = gebruikt.get(b.bronId) ?? { bronId: b.bronId, titel: b.titel ?? null, versie: b.versie ?? null, url: b.url ?? null, opgehaald: b.opgehaald ?? b.gecontroleerdOp ?? null, eisen: 0, wet: 0 };
    e.titel ??= b.titel ?? null;
    e.versie ??= b.versie ?? null;
    e.url ??= b.url ?? null;
    e[soort]++;
    gebruikt.set(b.bronId, e);
  };
  for (const s of suggesties) noteer(s.bron, 'eisen');
  for (const w of wet) noteer(w.bron, 'wet');
  const bronKinderen = [...gebruikt.values()]
    .sort((a, b) => vergelijk(a.bronId, b.bronId))
    .map((e) => {
      const m = meta.get(e.bronId) ?? {};
      const titel = m.titel ?? e.titel ?? e.bronId;
      const versie = m.versie ?? e.versie;
      const url = m.url ?? e.url;
      const delen = [];
      if (e.eisen) delen.push(`${e.eisen} eisen`);
      if (e.wet) delen.push(`${e.wet} wetregels`);
      return knoop(`bron:${e.bronId}`, `${titel}${delen.length ? ` (${delen.join(', ')})` : ''}`, 'bron', 'Regel', {
        detail: [versie ? `Versie: ${versie}` : null, url ? `URL: ${url}` : null, m.opgehaald ?? e.opgehaald ? `Opgehaald: ${m.opgehaald ?? e.opgehaald}` : null, m.sha256 ? `sha256: ${m.sha256}` : null].filter(Boolean).join('\n') || null,
      });
    });
  const bronnenKnoop = knoop('bronnen', `Bronnen (${bronKinderen.length})`, 'bronnen', 'Regel', { kinderen: bronKinderen });

  // ---- Kandidaten per catalogus (alles, ook weggelaten)
  const viaAi = (s) => s.stroom === 'ai' || s.catalogus === 'ai';
  const perCat = new Map();
  const zet = (cat, k) => { if (!perCat.has(cat)) perCat.set(cat, []); perCat.get(cat).push(k); };
  const gezien = new Set();
  for (const s of suggesties) {
    if (viaAi(s)) continue;
    gezien.add(s.id);
    const status = s.beoordeling?.status ?? 'open';
    zet(s.catalogus, { ref: s.id, titel: s.titel, status, stappen: stappenVan(s.id), detail: [s.reden, s.tekst].filter(Boolean).join('\n'), wie: 'Regel', weg: false });
  }
  for (const w of [...weggelaten].sort((a, b) => vergelijk(a.kandidaatId, b.kandidaatId))) {
    if (gezien.has(w.kandidaatId)) continue;
    gezien.add(w.kandidaatId);
    zet(w.catalogus, { ref: w.kandidaatId, titel: w.titel, status: 'weggelaten', stappen: stappenVan(w.kandidaatId), detail: `Weggelaten: ${w.reden}`, wie: w.wie ?? 'Regel', weg: true, reden: w.reden });
  }
  const maakKandidaat = (k) => {
    const kinderen = k.stappen.map((s, i) => stapKnoop(`kandidaat:${k.ref}`, s, i));
    if (k.weg && !k.stappen.length) {
      kinderen.push(knoop(`kandidaat:${k.ref}:weggelaten`, `Weggelaten: ${kort(k.reden, 80)}`, 'stap', k.wie, { detail: k.reden }));
    }
    return knoop(`kandidaat:${k.ref}`, k.titel, 'kandidaat', k.wie, { status: k.status, detail: k.detail, ref: k.ref, kinderen });
  };
  const cats = [...perCat.keys()].sort((a, b) => {
    const ia = CATALOGUS_VOLGORDE.indexOf(a); const ib = CATALOGUS_VOLGORDE.indexOf(b);
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || vergelijk(a, b);
  });
  const catKnopen = cats.map((c) => {
    const lijst = perCat.get(c);
    const weg = lijst.filter((k) => k.weg).length;
    return knoop(`kandidaten:${c}`, `${CATALOGUS_NAAM[c] ?? c} (${lijst.length}; ${lijst.length - weg} voorgesteld, ${weg} weggelaten)`, 'groep', null, {
      kinderen: lijst.map(maakKandidaat),
    });
  });
  const totaalKand = [...perCat.values()].reduce((n, l) => n + l.length, 0);
  const kandidatenKnoop = knoop('kandidaten', `Kandidaten (${totaalKand})`, 'kandidaten', 'Regel', { kinderen: catKnopen });

  // ---- Extra door AI
  const aiSugg = suggesties.filter(viaAi);
  const aiKinderen = aiSugg.map((s) => maakKandidaat({
    ref: s.id, titel: s.titel, status: s.beoordeling?.status ?? 'open', stappen: stappenVan(s.id), detail: [s.reden, s.tekst].filter(Boolean).join('\n'), wie: 'Chat-LLM', weg: false,
  }));
  const verworpenKnoop = knoop('extra:verworpen', `Verworpen: citaat niet letterlijk gevonden (${verworpen.length})`, 'groep', 'Chat-LLM', {
    kinderen: verworpen.map((s, i) => knoop(`extra:verworpen:${s.nr ?? i + 1}`, kort(s.titel ?? s.uitkomst, 80), 'stap', s.wie ?? 'Chat-LLM', {
      status: 'verworpen',
      detail: [s.titel ? `Titel: ${s.titel}` : null, s.citaat ? `Opgegeven citaat: ${s.citaat}` : null, `Uitkomst: ${s.uitkomst}`].filter(Boolean).join('\n'),
    })),
  });
  const extraKnoop = knoop('extra', `Extra gevonden door AI (${aiSugg.length})`, 'groep', 'Chat-LLM', { kinderen: [...aiKinderen, verworpenKnoop] });

  // ---- Stappen zonder kandidaat: o.a. AI-fasen die niet draaiden
  const globaal = log.filter((s) => s.kandidaatId == null && s.actie !== 'extra-verworpen');
  const globaalKinderen = globaal.map((s, i) => stapKnoop('verwerking', s, i));
  // Alleen een globale niet-gedraaid-stap (zonder kandidaat) vervangt de algemene melding over de AI.
  const nietGedraaidGlobaal = globaal.some((s) => nietGedraaid(s.uitkomst));
  if (analyse.ai && analyse.ai.beschikbaar === false && !nietGedraaidGlobaal) {
    globaalKinderen.push(knoop('verwerking:ai', `niet gedraaid: ${kort(analyse.ai.reden ?? 'AI niet beschikbaar', 80)}`, 'stap', 'Chat-LLM', { detail: analyse.ai.reden ?? null }));
  }
  const verwerkingKnoop = globaalKinderen.length
    ? knoop('verwerking', `Overige stappen (${globaalKinderen.length})`, 'groep', null, { kinderen: globaalKinderen })
    : null;

  // ---- Stappen van een kandidaat die nergens in de boom staat
  const wees = log.filter((s) => s.actie !== 'extra-verworpen' && s.kandidaatId != null && !bekend.has(s.kandidaatId));
  const weesKnoop = wees.length
    ? knoop('zonder-kandidaat', `Stappen zonder geplaatste kandidaat (${wees.length})`, 'groep', null, {
      detail: 'Logstappen waarvan de kandidaat niet bij de suggesties, de weggelaten kandidaten of de AI-voorstellen staat.',
      kinderen: wees.map((s, i) => {
        const k = stapKnoop('zonder-kandidaat', s, i);
        k.detail = `Kandidaat: ${s.kandidaatId}\n${k.detail}`;
        return k;
      }),
    })
    : null;

  // ---- Uitkomst
  const soorten = [...new Set(suggesties.map((s) => s.soort))].sort((a, b) => {
    const ia = SOORT_VOLGORDE.indexOf(a); const ib = SOORT_VOLGORDE.indexOf(b);
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || vergelijk(a, b);
  });
  const soortKnopen = soorten.map((soort) => {
    const lijst = suggesties.filter((s) => s.soort === soort);
    return knoop(`uitkomst:${soort}`, `${SOORT_MEERVOUD[soort] ?? soort} (${lijst.length})`, 'groep', null, {
      kinderen: lijst.map((s) => knoop(`uitkomst:${soort}:${s.id}`, s.titel, 'uitkomst', viaAi(s) ? 'Chat-LLM' : 'Regel', {
        status: s.beoordeling?.status ?? 'open', ref: s.id,
        detail: s.bron?.verificatie ? `Bron: ${s.bron.verificatie}` : null,
      })),
    });
  });
  const wegKnoop = knoop('uitkomst:weggelaten', `Weggelaten met reden (${weggelaten.length})`, 'groep', null, {
    kinderen: weggelaten.map((w) => knoop(`uitkomst:weggelaten:${w.kandidaatId}`, w.titel, 'uitkomst', w.wie ?? 'Regel', {
      status: 'weggelaten', ref: w.kandidaatId, detail: w.reden,
    })),
  });
  const t = telBeoordeling(suggesties);
  const beoordelingKnoop = knoop('uitkomst:beoordeling', `Beoordeling: ${t.open} open, ${t.correct} correct, ${t.incorrect} incorrect, ${t.aangepast} aangepast`, 'groep', 'Ambtenaar', {
    kinderen: [
      knoop('uitkomst:beoordeling:open', `Open (${t.open})`, 'groep', 'Ambtenaar'),
      knoop('uitkomst:beoordeling:correct', `Correct (${t.correct})`, 'groep', 'Ambtenaar'),
      knoop('uitkomst:beoordeling:incorrect', `Incorrect (${t.incorrect})`, 'groep', 'Ambtenaar'),
      knoop('uitkomst:beoordeling:aangepast', `Aangepast (${t.aangepast})`, 'groep', 'Ambtenaar'),
    ],
  });
  const uitkomstKnoop = knoop('uitkomst', 'Uitkomst', 'uitkomst', null, { kinderen: [...soortKnopen, wegKnoop, beoordelingKnoop] });

  return knoop('root', `Aanvraag: ${invoer.naam ?? 'zonder naam'}, SEAL-${sealGetal(invoer.seal)}`, 'aanvraag', 'Inkoper', {
    detail: [invoer.organisatie, func.omschrijving].filter(Boolean).join('\n') || null,
    kinderen: [invoerKnoop, wetKnoop, bronnenKnoop, kandidatenKnoop, extraKnoop, ...(verwerkingKnoop ? [verwerkingKnoop] : []), ...(weesKnoop ? [weesKnoop] : []), uitkomstKnoop],
  });
}
