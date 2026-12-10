// Van dossier naar `Document`: de ene structuur waaruit scherm, Word, HTML, Markdown en CSV komen.
// Dit is de enige plek die telt. Alles komt uit het dossier zoals het is opgeslagen; er wordt niets
// opnieuw uitgerekend. Uit de bundel komen alleen vaste teksten (de aanhef en het slot van de overeenkomst,
// de namen van de niveaus); de versie in de voetnoot is die waarmee het dossier is gerekend.
// Concept, opgesteld met hulp van AI; geen juridisch advies.

import { KernFout } from './fout.js';
import { stukken, datumNl } from './export/gemeen.js';

/** @typedef {import('./typen.js').Dossier} Dossier */
/** @typedef {import('./typen.js').Document} Document */

const DEELSOORTEN = ['samenvatting', 'niveau', 'aanhef', 'eisen', 'ondertekening', 'afgevallen', 'wijzigingen', 'open-punten', 'verantwoording', 'logboek'];
const ONDERDEEL = { contract: 'contract', pve: 'programma van eisen', geschiktheid: 'geschiktheidseis', gunning: 'gunningscriterium' };
const OORDEEL = { rechtmatig: 'rechtmatig verklaard', 'niet-beoordeeld': 'nog niet beoordeeld', 'bij-kantoor': 'ligt bij het Kantoor', afgewezen: 'afgewezen' };

const tekstVan = (x) => (typeof x === 'string' ? x.trim() : '');
const heeftWaarde = (plek) => plek.status === 'akkoord' || plek.status === 'eigen-waarde';
const alinea = (tekst) => ({ soort: 'alinea', tekst });
const melding = (ernst, tekst) => ({ soort: 'melding', ernst, tekst });
const lijst = (punten) => (punten.length ? [{ soort: 'lijst', punten }] : []);
const tabel = (kolommen, rijen, leeg) => (rijen.length ? [{ soort: 'tabel', kolommen, rijen }] : [alinea(leeg)]);
const aantal = (n, een, meer) => n + ' ' + (n === 1 ? een : meer);

// Een ingevulde waarde op de plaats van de open plek. Staat de eenheid al achter de plek ("[INVULLEN: aantal]
// maanden") en eindigt de waarde op dezelfde eenheid ("6 maanden"), dan komt alleen het getal in de tekst.
function waardeOpPlek(waarde, vervolg) {
  const na = /^\s*([^\s.,;:()]+)/.exec(vervolg || ''), delen = String(waarde).trim().split(/\s+/);
  if (na && delen.length > 1 && delen[delen.length - 1].toLowerCase() === na[1].toLowerCase()) return delen.slice(0, -1).join(' ');
  return String(waarde).trim();
}

/** De tellingen van het document, met één zin die een scherm letterlijk kan tonen. */
function tel(gekozen, af) {
  const rm = (status) => gekozen.filter((e) => e.rechtmatigheid.status === status).length;
  const toegevoegd = gekozen.filter((e) => e.herkomst === 'toegevoegd').length;
  const weggehaald = af.filter((e) => e.regel === 'wijziging' && e.herkomst === 'bibliotheek').length;
  const afgewezen = rm('afgewezen'), nogNiet = gekozen.length - rm('rechtmatig') - afgewezen;
  const uit = {
    gekozen: gekozen.length,
    uitBibliotheek: gekozen.length - toegevoegd,
    toegevoegd,
    afgevallen: af.length,
    weggehaald,
    nietVanToepassing: af.length - weggehaald,
    openPlekken: gekozen.reduce((t, e) => t + e.plekken.filter((p) => !heeftWaarde(p)).length, 0),
    nietRechtmatig: nogNiet + afgewezen,
    nogNietBeoordeeld: nogNiet,
    afgewezenDoorKantoor: afgewezen,
    zonderOpenbareBron: gekozen.filter((e) => e.herkomst === 'bibliotheek' && e.bronOpenbaar === false).length,
  };
  uit.zin = aantal(uit.gekozen, 'eis geldt', 'eisen gelden') + (toegevoegd
    ? ': ' + uit.uitBibliotheek + ' uit de bibliotheek en ' + toegevoegd + ' die u toevoegde.'
    : uit.gekozen ? ', alle uit de bibliotheek.' : '.');
  uit.uitleg = [
    weggehaald ? aantal(weggehaald, 'eis is', 'eisen zijn') + ' weggehaald met een reden.' : '',
    uit.nietVanToepassing ? aantal(uit.nietVanToepassing, 'eis uit de bibliotheek is', 'eisen uit de bibliotheek zijn') + ' op deze tender niet van toepassing.' : '',
    !gekozen.length ? '' : nogNiet ? nogNiet + ' van de ' + aantal(uit.gekozen, 'eis', 'eisen') + ' ' + (nogNiet === 1 ? 'is' : 'zijn') + ' nog niet door het Kantoor beoordeeld.'
      : 'Het Kantoor heeft ' + (afgewezen ? uit.gekozen - afgewezen + ' van de ' + uit.gekozen + ' eisen' : 'alle eisen') + ' beoordeeld en rechtmatig verklaard.',
    afgewezen ? aantal(afgewezen, 'eis heeft', 'eisen heeft') + ' het Kantoor afgewezen.' : '',
    uit.openPlekken ? 'Op ' + aantal(uit.openPlekken, 'plek', 'plekken') + ' moet nog iets worden ingevuld.' : '',
    uit.zonderOpenbareBron ? aantal(uit.zonderOpenbareBron, 'eis heeft', 'eisen hebben') + ' nog geen openbare bron (eigen afleiding van het projectteam).' : '',
  ].filter(Boolean);
  return uit;
}

function voetnootBij(p) {
  if (p.status === 'akkoord') {
    return p.waarde + ': "' + p.citaat + '" (' + p.bron.titel + (p.bron.plaats ? ', ' + p.bron.plaats : '') +
      '; zekerheid ' + p.zekerheid.procent + '% volgens regel ' + p.zekerheid.regel + '; akkoord van ' + p.oordeel.door.wie + ')';
  }
  if (p.status === 'eigen-waarde') return p.waarde + ': eigen waarde van ' + p.oordeel.door.wie + ' (' + p.oordeel.reden + ')';
  if (p.status === 'voorgesteld') {
    return 'Voorstel voor "' + p.label + '", nog niet beoordeeld: ' + p.waarde + ' ("' + p.citaat + '", ' + p.bron.titel + ', zekerheid ' + p.zekerheid.procent + '%)';
  }
  return null;
}

// De leden met de geldende waarden. Een voorstel zonder oordeel blijft '[INVULLEN: …]' (Y6).
// Een plek wordt op lid én label gezocht, zodat een waarde nooit op een andere open plek belandt.
function ledenMetWaarden(eis) {
  const voetnoten = [];
  const leden = eis.tekst.map((lid, i) => {
    const over = eis.plekken.filter((p) => p.lid === i), delen = stukken(lid);
    return delen.map((s, si) => {
      if (!s.plek) return s.tekst;
      const label = s.tekst.slice('[INVULLEN:'.length, -1).trim();
      const n = over.findIndex((p) => p.label === label);
      if (n < 0) return s.tekst;
      const p = over.splice(n, 1)[0], noot = voetnootBij(p);
      if (noot) voetnoten.push(noot);
      return heeftWaarde(p) ? waardeOpPlek(p.waarde, delen[si + 1] && !delen[si + 1].plek ? delen[si + 1].tekst : '') : s.tekst;
    }).join('');
  });
  return { leden, voetnoten };
}

function markeringVan(eis) {
  const r = eis.rechtmatigheid.status, delen = [];
  if (eis.herkomst === 'toegevoegd') delen.push('toegevoegd');
  if (r === 'niet-beoordeeld') delen.push('nog niet door het Kantoor beoordeeld');
  if (r === 'bij-kantoor') delen.push('ligt bij het Kantoor');
  if (r === 'afgewezen') delen.push('afgewezen door het Kantoor');
  return delen.join(', ');
}

// De eisen per hoofdstuk, in de volgorde van het dossier; bijlagen komen na alle artikelen. Een bijlage houdt
// haar eigen letter (zoals in het Word-sjabloon en in de verwijzingen "bijlage C"): kop "Bijlagen", nummer 'A',
// leden A.1, A.2. De letter komt uit de titel, zodat zij gelijk blijft als een andere bijlage afvalt.
function eisBlokken(gekozen) {
  const opVolgorde = [...gekozen.filter((e) => e.soort !== 'bijlage'), ...gekozen.filter((e) => e.soort === 'bijlage')];
  const hoofdstukken = [...new Set(opVolgorde.map((e) => e.hoofdstuk))];
  return hoofdstukken.flatMap((h, hi) => {
    const eisen = opVolgorde.filter((e) => e.hoofdstuk === h);
    const letters = eisen.map((e) => (e.soort === 'bijlage' ? /^Bijlage ([A-Z]+):\s*(.+)$/.exec(e.titel) : null));
    const bijlagen = eisen.length > 0 && letters.every(Boolean);
    return [
      { soort: 'kop', tekst: bijlagen ? 'Bijlagen' : (hi + 1) + '. ' + h.replace('continuiteit', 'continuïteit') },
      ...eisen.map((e, ei) => ({
        soort: 'eis',
        eis: { id: e.id, nummer: bijlagen ? letters[ei][1] : (hi + 1) + '.' + (ei + 1), titel: bijlagen ? letters[ei][2] : e.titel, bron: e.bron,
          bronOpenbaar: e.bronOpenbaar !== false, vorm: e.vorm, reden: e.reden, markering: markeringVan(e), ...ledenMetWaarden(e) },
      })),
    ];
  });
}

function watVan(w) {
  return w.soort + (w.eisId ? ' ' + w.eisId : '') + (w.eis ? ' "' + w.eis.titel + '"' : '') +
    (w.naar ? ' naar ' + w.naar : '') + (w.wijzigingId ? ' ' + w.wijzigingId : '');
}

/**
 * @param {object} bundel    Alleen voor vaste teksten; zie de kop van dit bestand.
 * @param {Dossier} dossier
 * @param {{delen?: string[]}} [opties]
 * @returns {Document}
 */
export function maakDocument(bundel, dossier, opties) {
  const wil = (opties && opties.delen) || DEELSOORTEN;
  const onbekend = wil.filter((s) => !DEELSOORTEN.includes(s));
  if (onbekend.length) throw new KernFout('deel-onbekend', 'Onbekend deel van het document: ' + onbekend.join(', ') + '.');

  const gekozen = dossier.eisen.filter((e) => e.status === 'gekozen');
  const af = dossier.eisen.filter((e) => e.status === 'afgevallen');
  const n = dossier.niveau, inv = dossier.invoer, redenen = dossier.poort.redenen;
  const tellingen = tel(gekozen, af);
  const vragen = new Map();
  gekozen.forEach((e) => e.openVragen.forEach((v) => vragen.set(v, [...(vragen.get(v) || []), e.titel])));
  // De vaste teksten van de overeenkomst (contracten/generator/bron/sjabloon.yaml), met de gegevens van deze tender.
  const teksten = bundel.teksten, ov = teksten.overeenkomst;
  const waarden = { aankoop: tekstVan(inv.naam) || '[INVULLEN: naam van de aankoop]', opdrachtgever: tekstVan(inv.organisatie) || '[INVULLEN: naam opdrachtgever]',
    niveau: String(n.geldend), niveaunaam: teksten.namen.seal[n.geldend] };
  const vul = (tekst) => String(tekst).replace(/\{\{(\w+)\}\}/g, (heel, sleutel) => (sleutel in waarden ? waarden[sleutel] : heel));
  const vastgesteld = dossier.logboek.filter((r) => r.actie === 'definitief'), definitief = vastgesteld.length ? vastgesteld : null;
  const openPunten = [
    ...redenen.map((r) => (r.blokkeert ? 'Houdt definitief tegen: ' : 'Let op: ') + r.tekst),
    ...[...vragen].map(([v, titels]) => 'Open vraag "' + v + '" bij: ' + titels.join(', ') + '.'),
    ...gekozen.flatMap((e) => e.signalen.map((s) => 'Signaal bij "' + e.titel + '" (' + s.van + ', beslist niets): ' + s.tekst)),
  ];

  const inhoud = {
    samenvatting: ['Samenvatting', [
      alinea((tekstVan(inv.organisatie) || 'De opdrachtgever') + ' koopt in: ' + (tekstVan(inv.naam) || 'nog geen naam opgegeven') + '.'),
      alinea('Beschermingsniveau SEAL-' + n.geldend + (n.streef > n.geldend ? ' (niveau ' + n.streef + ' weegt mee bij de gunning)' : '') + '. ' +
        tellingen.zin),
      ...lijst(tellingen.uitleg),
      ...(n.voorlopig ? [melding('let-op', teksten.document.voorlopig)] : []),
      ...dossier.logboek.filter((r) => r.actie === 'definitief').map((r) => alinea(r.tekst.replace(/\.$/, '') + ' op ' + datumNl(r.wanneer) + '.')),
      ...redenen.filter((r) => r.blokkeert).map((r) => melding('blokkeert', r.tekst)),
    ]],
    niveau: ['Hoe het niveau is bepaald', [
      ...n.uitleg.map(alinea),
      ...n.meldingen.map((m) => melding(m.ernst, m.tekst)),
      ...tabel(['Stap', 'Regel', 'Uitkomst', 'Reden', 'Bron'], n.stappen.map((s) => [s.stap, s.regel, s.uitkomst, s.reden, s.bron]), 'Geen stappen vastgelegd.'),
    ]],
    aanhef: [vul(ov.titel), [
      ...ov.aanhef.map((r) => alinea(vul(r))),
      { soort: 'kop', tekst: 'Overwegende dat' },
      ...lijst(ov.overwegingen.map(vul)),
    ]],
    eisen: ['Eisen (' + tellingen.gekozen + ')', eisBlokken(gekozen)],
    ondertekening: ['Ondertekening', [
      ...(definitief ? definitief.map((r) => alinea(r.tekst.replace(/\.$/, '') + ' op ' + datumNl(r.wanneer) + '.')) : [melding('let-op', teksten.document.concept_niet_tekenen)]),
      ...ov.slot.map((r) => alinea(vul(r))),
      ...tabel(['', 'Opdrachtgever', 'Leverancier'], [
        ['Naam', '[INVULLEN: naam]', '[INVULLEN: naam]'], ['Functie', '[INVULLEN: functie]', '[INVULLEN: functie]'],
        ['Datum', '[INVULLEN: datum]', '[INVULLEN: datum]'], ['Handtekening', '', ''],
      ], ''),
    ]],
    afgevallen: ['Eisen die voor deze tender niet gelden (' + tellingen.afgevallen + ')',
      tabel(['Id', 'Eis', 'Regel', 'Reden', 'Bron'], af.map((e) => [e.id, e.titel, e.regel, e.reden, e.bron]), 'Geen eis is afgevallen.')],
    wijzigingen: ['Wijzigingen met reden (' + dossier.wijzigingen.length + ')',
      tabel(['Nr', 'Wat', 'Soort reden', 'Reden', 'Wie', 'Wanneer', 'Status'], dossier.wijzigingen.map((w) => [
        w.id, watVan(w), w.redenSoort, w.reden, w.door.wie + ' (' + w.door.rol + ')', datumNl(w.door.wanneer), w.status + (w.zaakId ? ' (zaak ' + w.zaakId + ')' : ''),
      ]), 'Er zijn geen wijzigingen.')],
    'open-punten': ['Open punten', openPunten.length ? lijst(openPunten) : [alinea('Er zijn geen open punten.')]],
    verantwoording: ['Verantwoording per eis',
      tabel(['Id', 'Eis', 'Onderdeel', 'Bron', 'Regel', 'Beoordeling door het Kantoor'],
        gekozen.map((e) => [e.id, e.titel, ONDERDEEL[e.vorm] || e.vorm, e.bron, e.regel, OORDEEL[e.rechtmatigheid.status] || e.rechtmatigheid.status]), 'Geen eis is gekozen.')],
    logboek: ['Logboek', tabel(['Wanneer', 'Wie', 'Wat', 'Reden'],
      dossier.logboek.map((r) => [datumNl(r.wanneer), r.naam ? r.naam + ' (' + r.wie + ')' : r.wie, r.tekst, r.reden || '']), 'Het logboek is leeg.')],
  };

  return {
    titel: 'Eisenset ' + (tekstVan(inv.naam) || dossier.id) + ', SEAL-' + n.geldend,
    kenmerk: dossier.id,
    status: dossier.status,
    stempel: dossier.status === 'definitief' ? 'DEFINITIEF' : 'CONCEPT',
    voorlopig: !!n.voorlopig,
    aanZet: dossier.poort.aanZet || 'ambtenaar',
    datum: dossier.logboek.length ? dossier.logboek[dossier.logboek.length - 1].wanneer : '',
    tellingen,
    delen: DEELSOORTEN.filter((s) => wil.includes(s)).map((s) => ({ soort: s, titel: inhoud[s][0], blokken: inhoud[s][1] })),
    voetnoot: (dossier.status === 'definitief' ? 'Opgesteld' : 'Concept, opgesteld') + ' met hulp van AI; geen juridisch advies. Gegevensbundel ' + dossier.bundel +
      '. Geen taalmodel besliste over niveau, eisen of waarden.',
  };
}
