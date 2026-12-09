// Nederlandse prompts voor de Chat-LLM-stappen. Alleen publieke bronpassages en de gestructureerde invoer
// gaan naar het model: geen casusdocumenten, geen SVB/ATLAS-velden (zie INTERN.md, regel 4).
import { kortAf } from './json.js';

export const versie = 'ai-prompts-2026-12-09.1';

export const MAX_PASSAGE_TEKENS = 2000;

export const SOORTEN = ['knock-out eis', 'wens', 'geschiktheidseis', 'uitvoeringsvoorwaarde', 'contractbepaling'];
export const MOMENTEN = ['bij inschrijving', 'na voorlopige gunning', 'tijdens contract'];

const REGELS = `Regels die altijd gelden:
1. Gebruik uitsluitend de bronpassages die hieronder staan. Gebruik geen andere kennis als bron.
2. Een citaat moet LETTERLIJK, teken voor teken, uit één bronpassage zijn gekopieerd (minimaal één hele zin, geen samenvatting, geen weglatingen, geen aanpassing van spelling of leestekens). Een citaat dat niet letterlijk in de passage staat wordt automatisch afgewezen.
3. Jij beslist NIET of een eis wordt opgenomen, niet over het SEAL-niveau en niet over de indeling van eisen. Die beslissingen zijn al genomen door vaste regels en door mensen. Jij zoekt alleen bronnen en legt uit.
4. Staat er in de passages niets dat de eis ondersteunt, antwoord dan 'geen' en zet citaat en passageId op null. Verzin nooit een citaat.
5. Antwoord uitsluitend met één JSON-object in het hieronder gegeven schema, zonder tekst ervoor of erna.
6. Uitleg is kort (één of twee zinnen), in helder Nederlands, zonder jargon en zonder te herhalen wat het citaat al zegt.`;

export const VERIFICATIE_SYSTEEM = `Je helpt een gemeentelijk inkoper bij het onderbouwen van eisen voor een aanbesteding. Voor elke eis in de lijst zoek je in de aangeleverde bronpassages een letterlijk citaat dat de eis ondersteunt en leg je kort uit waarom de eis van toepassing is.

${REGELS}

Schema:
{"resultaten":[{"eisId":"<id van de eis>","steunt":"ja"|"deels"|"nee"|"geen","passageId":"<id van de passage waaruit het citaat komt, of null>","citaat":"<letterlijk citaat of null>","uitleg":"<korte uitleg of null>"}]}
Betekenis van steunt: "ja" = de passage ondersteunt de eis volledig; "deels" = de passage ondersteunt een deel van de eis; "nee" = de passage gaat over hetzelfde onderwerp maar ondersteunt de eis niet; "geen" = geen enkele passage is relevant. Geef precies één resultaat per eis.`;

export const EXTRA_SYSTEEM = `Je helpt een gemeentelijk inkoper bij het vinden van eisen die nog ontbreken in een lijst. Je leest bronpassages en stelt hooguit het gevraagde aantal EXTRA eisen voor die (a) duidelijk in de passages staan, (b) passen bij de beschreven opdracht en (c) nog niet in de bestaande lijst staan.

${REGELS}
7. Elke eis heeft een letterlijk citaat uit één passage. Een eis zonder letterlijk citaat mag je niet voorstellen.
8. Stel niets voor dat al (ook met andere woorden) in de bestaande lijst staat. Liever geen voorstel dan een zwak of dubbel voorstel; een lege lijst is een geldig antwoord.
9. Formuleer de eis als toetsbare prestatie van de leverancier, zonder merknamen, producten of nationaliteitseisen.

Schema:
{"voorstellen":[{"titel":"<korte titel>","tekst":"<eis, één of twee zinnen>","soort":"knock-out eis"|"wens"|"geschiktheidseis"|"uitvoeringsvoorwaarde"|"contractbepaling","bewijs":{"wat":"<welk bewijs de leverancier levert>","sterkte":1|2|3|4|5,"moment":"bij inschrijving"|"na voorlopige gunning"|"tijdens contract"},"passageId":"<id>","citaat":"<letterlijk citaat>","reden":"<waarom deze eis past, één zin>"}]}
Bewijssterkte: 1 zelfverklaring, 2 contractuele toezegging, 3 document, 4 test of demonstratie, 5 onafhankelijke audit of certificaat.`;

function passageBlok(p, bronTitel) {
  const kop = `### PASSAGE ${p.id} | ${bronTitel || p.bronId} | ${p.plaats || ''}`;
  return `${kop}\n${kortAf(p.tekst, MAX_PASSAGE_TEKENS)}\n### EINDE PASSAGE`;
}

/**
 * @param {{id,titel,tekst,bronHint?,passages:[{id,bronId,plaats,tekst}]}[]} kandidaten
 * @param {{ bronTitel:(bronId)=>string, feedback?:string|null }} opties
 */
export function verificatieGebruiker(kandidaten, { bronTitel = () => '', feedback = null } = {}) {
  const eisen = kandidaten
    .map(
      (k) =>
        `### EIS ${k.id}\nTitel: ${k.titel}\nTekst: ${k.tekst}\n` +
        (k.bronHint ? `Bronaanwijzing uit de catalogus: ${k.bronHint}\n` : '') +
        `Passages: ${k.passages.map((p) => p.id).join(' | ')}\n### EINDE EIS`
    )
    .join('\n');
  const gezien = new Set();
  const passages = [];
  for (const k of kandidaten) {
    for (const p of k.passages) {
      if (gezien.has(p.id)) continue;
      gezien.add(p.id);
      passages.push(passageBlok(p, bronTitel(p.bronId)));
    }
  }
  const opm = feedback
    ? `\nOpmerking van de ambtenaar bij een eerdere uitkomst (gebruik die alleen als hulp om de juiste passage te vinden; de regels hierboven blijven gelden): ${String(
        feedback
      ).slice(0, 800)}\n`
    : '';
  return `TAAK: verificatie
Zoek voor elke eis hieronder een letterlijk citaat in de bijbehorende passages (zie de regel "Passages:" bij de eis).
${opm}
EISEN
${eisen}

BRONPASSAGES
${passages.join('\n')}

Geef alleen het JSON-object met "resultaten".`;
}

/** Alleen deze velden van de invoer gaan naar het model; naam en organisatie blijven er bewust uit. */
export function invoerProfiel(invoer) {
  const f = invoer.func || {};
  const p = {
    seal: invoer.seal,
    omschrijving: f.omschrijving,
    tendersoort: f.tendersoort,
    leveringsmodel: f.leveringsmodel,
    onderdeel: f.onderdeel,
    persoonsgegevens: f.persoonsgegevens,
    gegevenssoorten: f.gegevenssoorten,
    bestuurslaag: f.bestuurslaag,
    kritikaliteit: f.kritikaliteit,
    bbn: f.bbn,
  };
  for (const k of Object.keys(p)) if (p[k] === undefined || p[k] === null) delete p[k];
  return p;
}

export function extraGebruiker(invoer, bestaand, passages, { max, bronTitel = () => '' }) {
  const lijst = bestaand
    .slice(0, 120)
    .map((b) => `- ${b.titel}`)
    .join('\n');
  return `TAAK: extra
Stel hooguit ${max} extra eisen voor die in de passages staan en nog niet in de bestaande lijst voorkomen.

OPDRACHT (gestructureerde invoer)
${JSON.stringify(invoerProfiel(invoer), null, 2)}

BESTAANDE EISEN (titels)
${lijst || '(geen)'}

BRONPASSAGES
${passages.map((p) => passageBlok(p, bronTitel(p.bronId))).join('\n')}

Geef alleen het JSON-object met "voorstellen".`;
}
