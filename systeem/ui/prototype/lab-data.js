// Prototype bronnen-eerst (voorheen Proeflab): pure datalogica. Geen DOM, zodat node het kan testen (test/lab-data.test.js).
// Alle getallen worden uit de opname berekend; alleen uitlegtekst is statisch.

export const SOV_NAMEN = {
  'seal-sov1': 'SOV-1 Strategische soevereiniteit',
  'seal-sov2': 'SOV-2 Juridische soevereiniteit en rechtsmacht',
  'seal-sov3': 'SOV-3 Data- en AI-soevereiniteit',
  'seal-sov4': 'SOV-4 Operationele soevereiniteit',
  'seal-sov5': 'SOV-5 Toeleveringsketen',
  'seal-sov6': 'SOV-6 Technologische soevereiniteit',
  'seal-sov7': 'SOV-7 Veiligheid en naleving',
  'seal-sov8': 'SOV-8 Duurzaamheid',
};
const REGELNAMEN = {
  'func-cloud-vng': 'FUNC cloud (VNG-handreiking)',
  'func-bio2': 'FUNC beveiliging (BIO2)',
  'func-voorwaarden': 'FUNC algemene voorwaarden (GIBIT)',
  'wet-avg': 'WET AVG (persoonsgegevens)',
  'wet-data-act': 'WET Data Act (exit)',
  'wet-open-standaarden': 'WET open standaarden',
};
const STATUSNAAM = { eisen: 'Eisen gemaakt', 'geen-eis': 'Geen eis', fout: 'Fout', 'niet-van-toepassing': 'Niet van toepassing' };
const PROFIELLABELS = [
  ['seal', 'SEAL-niveau', (v) => String(v).replace(/^seal/i, 'SEAL-')],
  ['omschrijving', 'Omschrijving van de dienst'],
  ['tendersoort', 'Soort aanbesteding'],
  ['leveringsmodel', 'Leveringsmodel'],
  ['onderdeel', 'Onderdeel'],
  ['persoonsgegevens', 'Persoonsgegevens', (v) => (v ? 'ja' : 'nee')],
  ['gegevenssoorten', 'Soorten gegevens', (v) => v.join(', ')],
  ['bestuurslaag', 'Bestuurslaag'],
  ['kritikaliteit', 'Kritikaliteit'],
  ['bbn', 'Beveiligingsniveau (BBN)'],
  ['naam', 'Naam van de dienst'],
  ['waarde', 'Geraamde waarde', (v) => `€ ${v.toLocaleString('nl-NL')}`],
  ['looptijdMaanden', 'Looptijd', (v) => `${v} maanden`],
  ['koppelingen', 'Aantal koppelingen'],
];
const SEAL_VELDEN = new Set(['seal']);
const SOORTEN = ['knock-out eis', 'geschiktheidseis', 'uitvoeringsvoorwaarde', 'contractbepaling', 'wens'];

const uniek = (a) => [...new Set(a)];
const norm = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();
const somVan = (a, f) => a.reduce((t, x) => t + (f(x) || 0), 0);

export const sealNaam = (s) => (s ? String(s).replace(/^seal/i, 'SEAL-') : '–');

export function runLabel(run) {
  return run.echteSeal ? `${sealNaam(run.seal)} (uit de aanbesteding)` : `${sealNaam(run.seal)} (testvariant)`;
}

export function regelNaam(regel) {
  const id = typeof regel === 'string' ? regel : regel.id;
  return SOV_NAMEN[id] || REGELNAMEN[id] || id;
}

/** Eén regel-id → leesbare naam, ook voor eis-ids als "bron:seal-sov1:2". */
export function statusNaam(s) { return STATUSNAAM[s] || s; }

// ------------------------------------------------------------ hoofdgetallen

export function runCijfers(run) {
  const toegepast = run.regels.filter((r) => r.geldt);
  const bronIds = uniek(toegepast.flatMap((r) => r.bronIds));
  const passageIds = uniek(toegepast.flatMap((r) => r.passageIds));
  const geaccepteerd = somVan(run.eisen, (e) => e.citaten.length);
  const afgewezen = somVan(run.eisen, (e) => e.verworpenCitaten) + (run.verworpen?.length || 0);
  const vlaggen = run.eisen.flatMap((e) => e.controles);
  return {
    regels: toegepast.length,
    regelsTotaal: run.regels.length,
    bronnen: bronIds.length,
    passages: passageIds.length,
    eisen: run.eisen.length,
    aanroepen: run.impact.aanroepen,
    citatenGeaccepteerd: geaccepteerd,
    citatenAfgewezen: afgewezen,
    verworpenConcepten: run.verworpen?.length || 0,
    wetVlaggen: vlaggen.length,
    wetRegels: run.wet.length,
    openEisen: run.eisen.length, // de opname bevat nog geen beoordelingen
  };
}

// ------------------------------------------------------------ invoer

export function profielRijen(profiel) {
  const rijen = [];
  const gezien = new Set();
  for (const [sleutel, label, fmt] of PROFIELLABELS) {
    if (!(sleutel in profiel)) continue;
    gezien.add(sleutel);
    const v = profiel[sleutel];
    rijen.push({ sleutel, label, waarde: fmt ? fmt(v) : String(v), soort: SEAL_VELDEN.has(sleutel) ? 'SEAL' : 'FUNC' });
  }
  for (const k of Object.keys(profiel)) {
    if (!gezien.has(k)) rijen.push({ sleutel: k, label: k, waarde: typeof profiel[k] === 'object' ? JSON.stringify(profiel[k]) : String(profiel[k]), soort: 'FUNC' });
  }
  return rijen;
}

/** De WET-beperkingen die het model kreeg: het blok tussen "BEPERKINGEN (WET)" en "BRONPASSAGES". */
export function parseBeperkingen(prompt) {
  const a = prompt.indexOf('BEPERKINGEN (WET)');
  if (a < 0) return [];
  const b = prompt.indexOf('BRONPASSAGES', a);
  const blok = prompt.slice(a + 'BEPERKINGEN (WET)'.length, b < 0 ? undefined : b);
  const regels = [];
  for (const lijn of blok.split('\n')) {
    if (/^- /.test(lijn)) regels.push(lijn.slice(2).trim());
    else if (lijn.trim() && regels.length) regels[regels.length - 1] += ` ${lijn.trim()}`;
  }
  return regels;
}

export function beperkingenVanRun(run) {
  const spoor = run.sporen[0];
  return spoor ? parseBeperkingen(spoor.gebruiker) : [];
}

function vensters(tekst, n = 50, stap = 10) {
  const t = norm(tekst);
  const uit = [];
  for (let i = 0; i + n <= t.length; i += stap) uit.push(t.slice(i, i + n));
  if (t.length < n && t.length >= 20) uit.push(t);
  return uit;
}

/** Wat het model niet kreeg, plus de controle dat het ook echt niet in de prompts staat. */
export function buitenModel(d) {
  const prompts = d.runs.flatMap((r) => r.sporen.map((s) => norm(s.gebruiker))).concat(norm(d.systeemPrompt));
  const alle = prompts.join('\n');
  const geheim = [d.casus.toelichting, ...d.runs.map((r) => r.sealHerkomst), d.casus.sealHerkomst];
  const gelekt = [];
  for (const g of geheim) {
    if (!g) continue;
    if (alle.includes(norm(g))) gelekt.push(g);
    for (const v of vensters(g)) if (alle.includes(v)) { gelekt.push(v); break; }
  }
  const uitgeslotenIds = new Set(d.uitgesloten.map((u) => u.id));
  const citatenUitUitgesloten = [];
  let citaten = 0;
  for (const r of d.runs) {
    for (const e of r.eisen) {
      for (const c of [e.bron, ...e.citaten]) {
        if (!c) continue;
        citaten++;
        if (uitgeslotenIds.has(c.bronId)) citatenUitUitgesloten.push({ eis: e.id, bronId: c.bronId });
      }
    }
  }
  const passagesUitUitgesloten = Object.values(d.passages).filter((p) => uitgeslotenIds.has(p.bronId)).length;
  const normIds = new Set(d.bronnen.map((b) => b.id));
  const bronnenOverlap = [...uitgeslotenIds].filter((id) => normIds.has(id));
  return {
    toelichting: d.casus.toelichting,
    sealHerkomst: d.casus.sealHerkomst,
    uitgesloten: d.uitgesloten,
    prompts: d.runs.reduce((t, r) => t + r.sporen.length, 0),
    gelekt,
    citatenGecontroleerd: citaten,
    citatenUitUitgesloten,
    passagesUitUitgesloten,
    bronnenOverlap,
    schoon: !gelekt.length && !citatenUitUitgesloten.length && !passagesUitUitgesloten && !bronnenOverlap.length,
  };
}

// ------------------------------------------------------------ dekking en eisen

export function dekking(d, run) {
  const titel = (id) => d.bronnen.find((b) => b.id === id)?.titel || id;
  return run.regels.map((r) => ({
    id: r.id,
    naam: regelNaam(r),
    aanleiding: r.aanleiding,
    reden: r.reden,
    doel: r.doel,
    geldt: r.geldt,
    bronTitels: r.bronIds.map(titel),
    passages: r.passageIds.length,
    status: r.status,
    statusNaam: statusNaam(r.status),
    eisen: r.eisIds.length,
    geenEisReden: r.geenEisReden,
    fout: r.fout,
  }));
}

export function eisLijst(run) {
  return run.eisen.map((e) => ({
    id: e.id, titel: e.titel, regel: e.regel, aanleiding: e.aanleiding, soort: e.soort,
    vlaggen: e.controles.length,
    zoektekst: norm(`${e.id} ${e.titel} ${e.tekst} ${e.soort} ${e.regel}`).toLowerCase(),
  }));
}

export function filterEisen(run, { zoek = '', aanleiding = '', regel = '' } = {}) {
  const q = norm(zoek).toLowerCase();
  return eisLijst(run).filter((e) =>
    (!q || e.zoektekst.includes(q)) && (!aanleiding || e.aanleiding.includes(aanleiding)) && (!regel || e.regel === regel));
}

/** Zoekt het citaat in de passage, wit-ruimte-ongevoelig. Geeft {voor, treffer, na} of null. */
export function markeerCitaat(tekst, citaat) {
  const q = norm(citaat);
  if (!q || !tekst) return null;
  // genormaliseerde tekst met index terug naar het origineel
  let n = '';
  const kaart = [];
  let spatie = true;
  for (let i = 0; i < tekst.length; i++) {
    if (/\s/.test(tekst[i])) {
      if (!spatie) { n += ' '; kaart.push(i); spatie = true; }
    } else { n += tekst[i]; kaart.push(i); spatie = false; }
  }
  const pos = n.indexOf(q);
  if (pos < 0) return null;
  const start = kaart[pos];
  const eind = kaart[pos + q.length - 1] + 1;
  return { voor: tekst.slice(0, start), treffer: tekst.slice(start, eind), na: tekst.slice(eind) };
}

export function eisKetting(d, run, eisId) {
  const eis = run.eisen.find((e) => e.id === eisId);
  if (!eis) return null;
  const regel = run.regels.find((r) => r.id === eis.regel);
  const passage = d.passages[eis.bron.passageId] || null;
  const trace = run.sporen.find((s) => s.regelId === eis.regel) || null;
  const bronDoc = d.bronnen.find((b) => b.id === eis.bron.bronId) || null;
  const markering = passage ? markeerCitaat(passage.tekst, eis.bron.citaat) : null;
  const citaten = eis.citaten.map((c) => {
    const p = d.passages[c.passageId];
    return { ...c, gevonden: !!(p && markeerCitaat(p.tekst, c.citaat)) };
  });
  const invoer = [];
  if (eis.aanleiding.includes('SEAL')) invoer.push({ soort: 'SEAL', tekst: `SEAL-niveau: ${sealNaam(run.profiel.seal)}` });
  if (eis.aanleiding.includes('FUNC')) {
    const sleutels = (regel?.reden.match(/^[^:]+/) || [''])[0];
    invoer.push({ soort: 'FUNC', tekst: sleutels || regel?.doel || '' });
  }
  if (eis.aanleiding.includes('WET')) invoer.push({ soort: 'WET', tekst: regel?.reden ? (regel.reden.match(/^[^:]+/) || [''])[0] : '' });
  return {
    eis, regel, passage, bronDoc, markering, citaten, trace, invoer,
    controleOk: !!markering || citaten.some((c) => c.gevonden),
    verificatie: eis.bron.verificatie,
    vlaggen: eis.controles,
    verworpen: (run.verworpen || []).filter((v) => (v.regelId || v.regel) === eis.regel),
  };
}

export function verworpenLijst(run) { return run.verworpen || []; }

export function parseAntwoord(tekst) {
  try { return JSON.parse(tekst); } catch { return null; }
}

// ------------------------------------------------------------ SEAL-vergelijking

export function soortTelling(run) {
  const t = Object.fromEntries(SOORTEN.map((s) => [s, 0]));
  for (const e of run.eisen) t[e.soort] = (t[e.soort] || 0) + 1;
  return t;
}

export function sealVergelijking(d) {
  const [a, b] = [d.runs.find((r) => r.echteSeal) || d.runs[0], d.runs.find((r) => !r.echteSeal) || d.runs[1]];
  const tel = [a, b].map(soortTelling);
  const regels = Object.keys(SOV_NAMEN).map((id) => ({
    id, naam: SOV_NAMEN[id],
    a: a.eisen.filter((e) => e.regel === id).map((e) => ({ id: e.id, titel: e.titel, soort: e.soort })),
    b: b.eisen.filter((e) => e.regel === id).map((e) => ({ id: e.id, titel: e.titel, soort: e.soort })),
  }));
  const ko = [tel[0]['knock-out eis'], tel[1]['knock-out eis']];
  return {
    runs: [a, b], tellingen: tel, soorten: SOORTEN, regels,
    knockOut: ko,
    meerKnockOutBijLager: ko[1] > ko[0],
    niveaus: [niveauCitaten(d, a), niveauCitaten(d, b)],
    totaal: [a.eisen.length, b.eisen.length],
  };
}

/** Citaten uit de niveau-omschrijvingen van het CSF ("SEAL-2 Data Sovereignty: …"), zoals ze in de eisen zijn aangehaald. */
export function niveauCitaten(d, run) {
  const niveauPassages = new Set(Object.values(d.passages).filter((p) => /^\s*SEAL-[0-4]\b/.test(p.tekst) || /\bSEAL-[0-4] [A-Z]/.test(p.tekst.slice(0, 200))).map((p) => p.id));
  const uit = [];
  const gezien = new Set();
  for (const e of run.eisen) {
    for (const c of e.citaten) {
      if (!niveauPassages.has(c.passageId)) continue;
      const k = `${c.passageId}|${norm(c.citaat)}`;
      if (gezien.has(k)) continue;
      gezien.add(k);
      uit.push({ eisId: e.id, eisTitel: e.titel, passageId: c.passageId, plaats: c.plaats, citaat: norm(c.citaat) });
    }
  }
  return uit;
}

// ------------------------------------------------------------ verbruik

export function verbruik(run) {
  const i = run.impact;
  return {
    aanroepen: i.aanroepen, invoerTokens: i.invoerTokens, uitvoerTokens: i.uitvoerTokens,
    energieWh: i.energieWh, co2Gram: i.co2Gram, duurMs: run.duurMs,
    perAanroep: run.aanroepen.map((a) => ({
      regelId: a.regelId, naam: regelNaam(a.regelId), ms: a.ms,
      tokens: (a.tokens?.invoer || 0) + (a.tokens?.uitvoer || 0),
      invoer: a.tokens?.invoer || 0, uitvoer: a.tokens?.uitvoer || 0,
      energieWh: a.energieWh, co2Gram: a.co2Gram,
    })),
  };
}

// ------------------------------------------------------------ wat nog ontbreekt

export function ontbreekt(d) {
  const per = d.runs.map((run) => {
    const citaten = run.eisen.flatMap((e) => [e.bron, ...e.citaten]).filter(Boolean);
    const avg = citaten.filter((c) => c.bronId === 'avg');
    const art = (nr) => avg.filter((c) => new RegExp(`\\bart\\. ${nr}\\b`).test(c.plaats)).length;
    return {
      seal: run.seal, run,
      avgCitaten: uniek(avg.map((c) => c.plaats)),
      art28: art(28), art33: art(33),
      artikel28Gemist: art(28) === 0, artikel33Gemist: art(33) === 0,
    };
  });
  const forum = d.bronnen.find((b) => b.id === 'forum-standaardisatie');
  const forumPassages = Object.values(d.passages).filter((p) => p.bronId === 'forum-standaardisatie').length;
  const kenmerkend = (run) => run.eisen.filter((e) => /beoordeling|assessment/i.test(e.titel));
  return {
    wet: per,
    forum: { aanwezig: !!forum, titel: forum?.titel, passages: forumPassages },
    procedure: d.runs.map((r) => ({ seal: r.seal, eisen: kenmerkend(r).map((e) => ({ id: e.id, titel: e.titel })) })),
  };
}
