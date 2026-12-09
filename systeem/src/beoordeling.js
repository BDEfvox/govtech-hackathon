// Beoordeling door de ambtenaar: pure functies, analyse erin, nieuwe analyse eruit.
// Niets hier muteert de invoer; elke functie werkt op een structuredClone.
// De klok wordt van buiten aangeleverd (nu: () => Date | Date | ISO-string).

export class BeoordelingFout extends Error {
  constructor(code, bericht) {
    super(bericht);
    this.name = 'BeoordelingFout';
    this.code = code;
  }
}

export const GEVERIFIEERD = ['letterlijk-in-bron', 'onderbouwd-met-citaat'];

export const LABEL_BRON_GEVERIFIEERD = 'bron geverifieerd';
export const LABEL_AANGEPAST = 'aangepast door ambtenaar';
export const LABEL_EIGEN_TEKST = 'eigen tekst, geen bron';
export const LABEL_GEEN_GEVERIFIEERDE_BRON = 'geen geverifieerde bron';
export const NOTITIE_TEKST_ONGECONTROLEERD =
  'Tekst aangepast na de bronnencheck; of het citaat de nieuwe tekst nog dekt, is niet opnieuw gecontroleerd.';

export const STATUSSEN = ['open', 'correct', 'incorrect', 'aangepast', 'opnieuw-geanalyseerd'];

/** Heeft deze suggestie een bron met een door het systeem gevonden citaat? */
export function heeftGeverifieerdeBron(suggestie) {
  const b = suggestie?.bron;
  return !!(
    b
    && GEVERIFIEERD.includes(b.verificatie)
    && typeof b.bronId === 'string' && b.bronId.trim()
    && typeof b.citaat === 'string' && b.citaat.trim()
  );
}

/**
 * Tel de beoordelingen. 'opnieuw-geanalyseerd' ligt weer bij de ambtenaar en telt als open.
 * Een onbekende status is een fout in de data en wordt niet stilzwijgend als open geteld.
 */
export function telBeoordeling(suggesties) {
  const t = { open: 0, correct: 0, incorrect: 0, aangepast: 0 };
  for (const s of suggesties ?? []) {
    const st = s.beoordeling?.status ?? 'open';
    if (!STATUSSEN.includes(st)) {
      throw new BeoordelingFout('onbekende_status', `Onbekende beoordelingsstatus "${String(st)}" bij ${s.id}.`);
    }
    if (st === 'correct') t.correct++;
    else if (st === 'incorrect') t.incorrect++;
    else if (st === 'aangepast') t.aangepast++;
    else t.open++;
  }
  return t;
}

/** Tel de bronverificaties (uit bron.verificatie), voor de samenvatting. */
export function telVerificatie(suggesties) {
  const t = { letterlijkInBron: 0, onderbouwdMetCitaat: 0, geenBron: 0 };
  for (const s of suggesties ?? []) {
    const v = s.bron?.verificatie;
    if (v === 'letterlijk-in-bron') t.letterlijkInBron++;
    else if (v === 'onderbouwd-met-citaat') t.onderbouwdMetCitaat++;
    else if (v === 'geen-bron-gevonden') t.geenBron++;
  }
  return t;
}

function tijdstip(nu) {
  const w = typeof nu === 'function' ? nu() : nu ?? new Date();
  const d = w instanceof Date ? w : new Date(w);
  if (Number.isNaN(d.getTime())) throw new BeoordelingFout('ongeldige_invoer', 'Ongeldige tijd van de klok.');
  return d.toISOString();
}

function tekstVeld(waarde, naam) {
  if (typeof waarde !== 'string' || !waarde.trim()) {
    throw new BeoordelingFout('ongeldige_invoer', `Het veld "${naam}" is verplicht.`);
  }
  return waarde.trim();
}

function optioneel(waarde) {
  return typeof waarde === 'string' && waarde.trim() ? waarde.trim() : null;
}

function zoek(kopie, suggestieId) {
  const s = (kopie.suggesties ?? []).find((x) => x.id === suggestieId);
  if (!s) throw new BeoordelingFout('onbekende_suggestie', `Onbekende suggestie: ${suggestieId}`);
  return s;
}

function voegStapToe(kopie, tijd, stap) {
  kopie.log ??= [];
  const nr = kopie.log.reduce((m, x) => Math.max(m, Number(x.nr) || 0), 0) + 1;
  kopie.log.push({ nr, tijd, wie: 'Ambtenaar', ...stap });
}

function rondAf(kopie, tijd) {
  kopie.samenvatting = { ...(kopie.samenvatting ?? {}), ...telBeoordeling(kopie.suggesties), ...telVerificatie(kopie.suggesties) };
  kopie.bijgewerkt = tijd;
  return kopie;
}

function bewaarVorige(s, extra = {}) {
  const b = s.beoordeling;
  b.geschiedenis ??= [];
  b.geschiedenis.push({
    status: b.status,
    door: b.door ?? null,
    op: b.op ?? null,
    toelichting: b.toelichting ?? null,
    tekst: s.tekst,
    eisLabel: s.eisLabel ?? null,
    eisNotitie: s.eisNotitie ?? null,
    opnieuwGevraagd: b.opnieuwGevraagd ? structuredClone(b.opnieuwGevraagd) : null,
    ...extra,
  });
}

function nieuweBeoordeling(s) {
  s.beoordeling ??= { status: 'open', door: null, op: null, toelichting: null, geschiedenis: [] };
  return s.beoordeling;
}

export function beoordeel(analyse, suggestieId, { oordeel, door, toelichting } = {}, nu) {
  const kopie = structuredClone(analyse);
  const s = zoek(kopie, suggestieId);
  if (oordeel !== 'correct' && oordeel !== 'incorrect') {
    throw new BeoordelingFout('ongeldig_oordeel', `Oordeel moet "correct" of "incorrect" zijn, niet: ${String(oordeel)}`);
  }
  const wie = tekstVeld(door, 'door');
  const tijd = tijdstip(nu);
  // Hetzelfde oordeel met dezelfde toelichting nog eens: niets te doen, geen extra geschiedenis of logregel.
  if (s.beoordeling?.status === oordeel && (s.beoordeling.toelichting ?? null) === optioneel(toelichting)) {
    return kopie;
  }
  const b = nieuweBeoordeling(s);
  bewaarVorige(s);
  b.status = oordeel;
  b.door = wie;
  b.op = tijd;
  b.toelichting = optioneel(toelichting);
  delete b.opnieuwGevraagd;
  voegStapToe(kopie, tijd, {
    actie: 'beoordeling',
    kandidaatId: suggestieId,
    uitkomst: b.toelichting ? `${oordeel}: ${b.toelichting}` : oordeel,
    door: wie,
  });
  return rondAf(kopie, tijd);
}

/**
 * Sla een aangepaste eistekst op en controleer de bron opnieuw, zonder taalmodel.
 * deps.vindCitaat(tekst, { bronId? }) → { gevonden: boolean, bronId?, plaats?, ... } (de exacte-tekstcontrole van bronnen.js).
 * deps.controleer(suggestie, invoer) → controles[] (optioneel; de WET-controles op de nieuwe tekst).
 */
export function pasAan(analyse, suggestieId, { tekst, door, toelichting } = {}, { vindCitaat, controleer } = {}, nu) {
  const kopie = structuredClone(analyse);
  const s = zoek(kopie, suggestieId);
  const nieuweTekst = tekstVeld(tekst, 'tekst');
  const wie = tekstVeld(door, 'door');
  if (typeof vindCitaat !== 'function') {
    throw new BeoordelingFout('geen_bronnencheck', 'De bronnencheck (vindCitaat) is niet meegegeven; aanpassen zonder controle wordt niet toegestaan.');
  }
  const tijd = tijdstip(nu);
  const b = nieuweBeoordeling(s);
  const bronVoor = s.bron ? structuredClone(s.bron) : null;
  const eerdereBronGeverifieerd = heeftGeverifieerdeBron(s);
  bewaarVorige(s, { bron: bronVoor });

  // Zonder bronId zoeken we in alle bronnen; overslaan zou de controle stilzwijgend weglaten.
  const bronId = typeof s.bron?.bronId === 'string' && s.bron.bronId.trim() ? s.bron.bronId : null;
  const treffer = vindCitaat(nieuweTekst, bronId ? { bronId } : {});
  const gevondenIn = treffer?.gevonden ? (bronId ?? treffer.bronId ?? null) : null;
  let label;
  let uitkomstDeel;
  delete s.eisNotitie; // de oude waarde staat in de geschiedenis (bewaarVorige)
  if (gevondenIn) {
    label = LABEL_BRON_GEVERIFIEERD;
    const basis = bronId ? { ...s.bron } : {};
    s.bron = { ...basis, bronId: gevondenIn, citaat: nieuweTekst, verificatie: 'letterlijk-in-bron', gevondenDoor: 'regel' };
    if (treffer.plaats) s.bron.plaats = treffer.plaats;
    uitkomstDeel = bronId ? 'nieuwe tekst letterlijk in de bron gevonden' : `nieuwe tekst letterlijk gevonden in ${gevondenIn} (alle bronnen doorzocht)`;
  } else if (eerdereBronGeverifieerd) {
    label = LABEL_AANGEPAST;
    // De oorspronkelijke bron blijft staan, maar of die de BEWERKTE tekst nog dekt is niet gecontroleerd.
    const verificatie = s.bron.verificatie === 'letterlijk-in-bron' ? 'onderbouwd-met-citaat' : s.bron.verificatie;
    s.bron = { ...s.bron, verificatie };
    s.signalen = { ...(s.signalen ?? {}), bronSteunt: null };
    s.eisNotitie = NOTITIE_TEKST_ONGECONTROLEERD;
    uitkomstDeel = 'oorspronkelijke bron behouden; steun voor de aangepaste tekst niet gecontroleerd';
  } else {
    label = LABEL_EIGEN_TEKST;
    uitkomstDeel = 'geen geverifieerde bron voor de nieuwe tekst';
  }

  s.tekst = nieuweTekst;
  s.eisLabel = label;
  if (typeof controleer === 'function') s.controles = controleer(s, kopie.invoer);
  b.status = 'aangepast';
  b.door = wie;
  b.op = tijd;
  b.toelichting = optioneel(toelichting);
  delete b.opnieuwGevraagd; // de oude waarde staat in de geschiedenis (bewaarVorige)
  voegStapToe(kopie, tijd, {
    actie: 'aanpassing',
    kandidaatId: suggestieId,
    uitkomst: `tekst aangepast; label: ${label} (${uitkomstDeel})`,
    door: wie,
  });
  return rondAf(kopie, tijd);
}

/**
 * De ambtenaar vraagt een nieuwe analyse van alleen deze suggestie. De status blijft 'incorrect'
 * tot de orchestrator heranalyseert en 'opnieuw-geanalyseerd' zet.
 */
export function markeerOpnieuw(analyse, suggestieId, { toelichting, door } = {}, nu) {
  const kopie = structuredClone(analyse);
  const s = zoek(kopie, suggestieId);
  const reden = tekstVeld(toelichting, 'toelichting');
  const wie = tekstVeld(door, 'door');
  const tijd = tijdstip(nu);
  const b = nieuweBeoordeling(s);
  bewaarVorige(s); // legt ook eisLabel, eisNotitie en een eerder opnieuwGevraagd vast
  delete s.eisLabel;
  delete s.eisNotitie;
  b.status = 'incorrect';
  b.door = wie;
  b.op = tijd;
  b.toelichting = reden;
  b.opnieuwGevraagd = { door: wie, op: tijd, toelichting: reden };
  voegStapToe(kopie, tijd, {
    actie: 'opnieuw',
    kandidaatId: suggestieId,
    uitkomst: `nieuwe analyse gevraagd: ${reden}`,
    door: wie,
  });
  return rondAf(kopie, tijd);
}
