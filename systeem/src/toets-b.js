// Vragen B3 en B7 van de classificatietoets, en de vaste regel die een antwoord omzet in een meetwaarde.
//
// Bron van de vraagteksten en antwoord-id's, LETTERLIJK overgenomen: GovTechNL / Gemeente Amsterdam,
// Classificatietoets (beta), data/toets.yaml in github.com/govtechnl/onegov3-inkooptafel, licentie CC BY 4.0,
// versie van 26 november 2026 (commit db7950b), gelezen op 9 december 2026.
// toets.yaml geeft bij B3 en B7 geen aparte labels: het antwoord-id is de enige letterlijke antwoordtekst.
// De tabel `waarde` is van ons (een vaste regel), niet uit de toets.
//
// Geen taalmodel (ook Metis niet) vult de toets in of leidt een waarde uit een antwoord af: dat doet alleen deze code.
// Portable core: geen imports.

export const TOETS_BRON = {
  titel: 'Classificatietoets proces- en dataclassificatie (GovTechNL / Gemeente Amsterdam, CC BY 4.0)',
  pad: 'data/toets.yaml',
  versie: '26 november 2026 (db7950b)',
  url: 'https://github.com/govtechnl/onegov3-inkooptafel/blob/main/data/toets.yaml',
};

export const LABEL_TOETS = 'toetsantwoord van de inkoper';
export const LABEL_TOETS_VOORBEELD = 'voorbeeld-toetsantwoord, niet van de inkoper';

export const TOETS_REGEL =
  'Vaste regel: de waarde is de grens van de gekozen band, namelijk de langste duur die de inkoper nog accepteert. Een open band zonder bovengrens geeft geen waarde. Het systeem rekent werkuren niet om in uren.';

/** `waarde: null` = open band zonder bovengrens. */
export const TOETS_VRAGEN = {
  B3: {
    onderwerp: 'Dienstverlening / hersteltijd',
    tekst: 'Hoe lang kan informatie ontbreken voordat dienstverlening aan inwoners, bedrijven of ketenpartners hapert? Hoe snel moet herstel plaatsvinden?',
    grootheden: ['hersteltijd'],
    antwoorden: {
      'max-4-werkuren': '4 werkuren',
      '8-werkuren': '8 werkuren',
      '16-werkuren': '16 werkuren',
      '40-werkuren': '40 werkuren',
      'meer-dan-40-werkuren': null,
    },
  },
  B7: {
    onderwerp: 'Herstel / dataverlies (RTO/RPO)',
    tekst: 'Hoeveel tijd mag herstel kosten voordat dienstverlening hapert of herstelkosten hoog worden? Hoeveel dataverlies is aanvaardbaar?',
    grootheden: ['hersteltijd', 'herstelpunt'],
    antwoorden: {
      'minder-dan-4-uur': '4 uur',
      'tot-8-uur': '8 uur',
      '8-tot-24-uur': '24 uur',
      'meer-dan-24-uur': null,
      'meer-dan-een-week': null,
    },
  },
};

/** Welke vraag levert per grootheid de kandidaat (vaste regel, de eerste met een gesloten band). B7 gaat voor: die
 *  vraagt direct naar herstel en dataverlies, in klokuren zoals de open plekken; B3 antwoordt in werkuren. */
export const TOETS_VOORKEUR = { hersteltijd: ['B7', 'B3'], herstelpunt: ['B7'] };

const MAX_HERKOMST = 200;
const isObject = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);

/**
 * Controleer het blok `casus.toets`: { beschikbaarheid: { B3?, B7? }, herkomst } (de vorm van het assessment-schema
 * van GovTechNL, plus onze herkomst). → { toets: null | { beschikbaarheid, herkomst } } of { fout: { code, bericht } }.
 */
export function leesToets(x) {
  const fout = (bericht, code = 'ongeldige_invoer') => ({ fout: { code, bericht } });
  if (x === undefined || x === null) return { toets: null };
  const onbekendVeld = (o, naam, velden) => {
    const weg = Object.keys(o).filter((k) => !velden.includes(k));
    return weg.length ? fout(`Onbekend veld in "${naam}": ${weg.slice(0, 5).join(', ').slice(0, 200)}. Toegestaan: ${velden.join(', ')}.`, 'onbekend_veld') : null;
  };
  if (!isObject(x)) return fout('"casus.toets" moet een object zijn.');
  const w = onbekendVeld(x, 'casus.toets', ['beschikbaarheid', 'herkomst']);
  if (w) return w;
  if (!isObject(x.beschikbaarheid)) return fout('"casus.toets.beschikbaarheid" moet een object zijn.');
  const vragen = Object.keys(TOETS_VRAGEN);
  const v = onbekendVeld(x.beschikbaarheid, 'casus.toets.beschikbaarheid', vragen);
  if (v) return v;
  const beschikbaarheid = {};
  for (const vraag of vragen) {
    const antwoord = x.beschikbaarheid[vraag];
    if (antwoord === undefined || antwoord === null || antwoord === '') continue;
    const keuzes = Object.keys(TOETS_VRAGEN[vraag].antwoorden);
    if (typeof antwoord !== 'string' || !keuzes.includes(antwoord)) return fout(`"casus.toets.beschikbaarheid.${vraag}" moet een van ${keuzes.join(', ')} zijn.`);
    beschikbaarheid[vraag] = antwoord;
  }
  if (!Object.keys(beschikbaarheid).length) return fout(`"casus.toets.beschikbaarheid" heeft geen antwoord op ${vragen.join(' of ')}.`);
  const herkomst = typeof x.herkomst === 'string' ? x.herkomst.trim() : '';
  if (!herkomst) return fout('Veld "casus.toets.herkomst" ontbreekt (wie antwoordde: "inkoper" of "voorbeeldantwoord van het team").', 'ontbrekend_veld');
  if (herkomst.length > MAX_HERKOMST) return fout(`"casus.toets.herkomst" is te lang: hoogstens ${MAX_HERKOMST} tekens.`);
  return { toets: { beschikbaarheid, herkomst } };
}

/** Een herkomst die met "voorbeeld" begint, is geen antwoord van de inkoper. */
export const isVoorbeeldAntwoord = (herkomst) => /^voorbeeld/i.test(herkomst);

/** De antwoorden als lijst, met de uitkomst van de tabel. */
export function toetsAntwoorden(toets) {
  if (!toets) return [];
  return Object.entries(toets.beschikbaarheid).map(([vraag, antwoord]) => {
    const q = TOETS_VRAGEN[vraag];
    return { vraag, onderwerp: q.onderwerp, vraagtekst: q.tekst, antwoord, label: antwoord, waarde: q.antwoorden[antwoord], grootheden: [...q.grootheden], herkomst: toets.herkomst };
  });
}

export const toetsCitaat = (vraag, antwoord) => `${TOETS_VRAGEN[vraag].tekst}\nAntwoord: ${antwoord}`;

/**
 * Mechanische controle van een kandidaat uit de toets (in plaats van "waarde letterlijk in citaat", want "24 uur"
 * staat in de band "8-tot-24-uur" niet als hoeveelheid): het citaat is letterlijk de opgeslagen vraag met een bestaand
 * antwoord, en de waarde is precies die van de tabel.
 */
export function controleerToets({ vraag, antwoord, waarde, citaat }) {
  const q = TOETS_VRAGEN[vraag];
  const citaatInBron = Boolean(q) && Object.hasOwn(q.antwoorden, antwoord) && citaat === toetsCitaat(vraag, antwoord);
  return { citaatInBron, waardeUitTabel: citaatInBron && waarde !== null && q.antwoorden[antwoord] === waarde };
}
