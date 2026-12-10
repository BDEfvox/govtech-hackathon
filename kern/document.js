// Van dossier naar `Document`: de ene structuur waaruit scherm, Word, HTML, Markdown en CSV komen.
// Dit is de enige plek die telt. Alles komt uit het dossier zoals het is opgeslagen; er wordt niets
// opnieuw uitgerekend. De bundel hoort bij de vaste signatuur van een module en wordt niet gelezen:
// de versie in de voetnoot is die waarmee het dossier is gerekend.
// Concept, opgesteld met hulp van AI; geen juridisch advies.

import { KernFout } from './fout.js';
import { stukken, datumNl } from './export/gemeen.js';

/** @typedef {import('./typen.js').Dossier} Dossier */
/** @typedef {import('./typen.js').Document} Document */

const DEELSOORTEN = ['samenvatting', 'niveau', 'eisen', 'afgevallen', 'wijzigingen', 'open-punten', 'verantwoording', 'logboek'];
const ONDERDEEL = { contract: 'contract', pve: 'programma van eisen', geschiktheid: 'geschiktheidseis', gunning: 'gunningscriterium' };

const tekstVan = (x) => (typeof x === 'string' ? x.trim() : '');
const heeftWaarde = (plek) => plek.status === 'akkoord' || plek.status === 'eigen-waarde';
const alinea = (tekst) => ({ soort: 'alinea', tekst });
const melding = (ernst, tekst) => ({ soort: 'melding', ernst, tekst });
const lijst = (punten) => (punten.length ? [{ soort: 'lijst', punten }] : []);
const tabel = (kolommen, rijen, leeg) => (rijen.length ? [{ soort: 'tabel', kolommen, rijen }] : [alinea(leeg)]);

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
    const over = eis.plekken.filter((p) => p.lid === i);
    return stukken(lid).map((s) => {
      if (!s.plek) return s.tekst;
      const label = s.tekst.slice('[INVULLEN:'.length, -1).trim();
      const n = over.findIndex((p) => p.label === label);
      if (n < 0) return s.tekst;
      const p = over.splice(n, 1)[0], noot = voetnootBij(p);
      if (noot) voetnoten.push(noot);
      return heeftWaarde(p) ? p.waarde : s.tekst;
    }).join('');
  });
  return { leden, voetnoten };
}

function markeringVan(eis) {
  const r = eis.rechtmatigheid.status, delen = [];
  if (eis.herkomst === 'toegevoegd') delen.push('toegevoegd');
  if (r === 'niet-beoordeeld') delen.push('nog niet beoordeeld door het Kantoor');
  if (r === 'bij-kantoor') delen.push('ligt bij het Kantoor');
  if (r === 'afgewezen') delen.push('afgewezen door het Kantoor');
  return delen.join(', ');
}

// De eisen per hoofdstuk, in de volgorde van het dossier; bijlagen komen na alle artikelen.
function eisBlokken(gekozen) {
  const opVolgorde = [...gekozen.filter((e) => e.soort !== 'bijlage'), ...gekozen.filter((e) => e.soort === 'bijlage')];
  const hoofdstukken = [...new Set(opVolgorde.map((e) => e.hoofdstuk))];
  return hoofdstukken.flatMap((h, hi) => [
    { soort: 'kop', tekst: (hi + 1) + '. ' + h.replace('continuiteit', 'continuïteit') },
    ...opVolgorde.filter((e) => e.hoofdstuk === h).map((e, ei) => ({
      soort: 'eis',
      eis: { id: e.id, nummer: (hi + 1) + '.' + (ei + 1), titel: e.titel, bron: e.bron, reden: e.reden, markering: markeringVan(e), ...ledenMetWaarden(e) },
    })),
  ]);
}

function watVan(w) {
  return w.soort + (w.eisId ? ' ' + w.eisId : '') + (w.eis ? ' "' + w.eis.titel + '"' : '') +
    (w.naar ? ' naar ' + w.naar : '') + (w.wijzigingId ? ' ' + w.wijzigingId : '');
}

/**
 * @param {object} bundel    Niet gelezen; zie de kop van dit bestand.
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
  const tellingen = {
    gekozen: gekozen.length,
    afgevallen: af.length,
    toegevoegd: gekozen.filter((e) => e.herkomst === 'toegevoegd').length,
    weggehaald: af.filter((e) => e.regel === 'wijziging' && e.herkomst === 'bibliotheek').length,
    openPlekken: gekozen.reduce((t, e) => t + e.plekken.filter((p) => !heeftWaarde(p)).length, 0),
    nietRechtmatig: gekozen.filter((e) => e.rechtmatigheid.status !== 'rechtmatig').length,
  };
  const vragen = new Map();
  gekozen.forEach((e) => e.openVragen.forEach((v) => vragen.set(v, [...(vragen.get(v) || []), e.titel])));
  const openPunten = [
    ...redenen.map((r) => (r.blokkeert ? 'Houdt definitief tegen: ' : 'Let op: ') + r.tekst),
    ...[...vragen].map(([v, titels]) => 'Open vraag "' + v + '" bij: ' + titels.join(', ') + '.'),
    ...gekozen.flatMap((e) => e.signalen.map((s) => 'Signaal bij "' + e.titel + '" (' + s.van + ', beslist niets): ' + s.tekst)),
  ];

  const inhoud = {
    samenvatting: ['Samenvatting', [
      alinea((tekstVan(inv.organisatie) || 'De opdrachtgever') + ' koopt in: ' + (tekstVan(inv.naam) || 'nog geen naam opgegeven') + '.'),
      alinea('Beschermingsniveau SEAL-' + n.geldend + (n.streef > n.geldend ? ' (niveau ' + n.streef + ' weegt mee bij de gunning)' : '') + '. ' +
        tellingen.gekozen + ' eisen gelden, ' + tellingen.afgevallen + ' gelden niet.'),
      ...dossier.logboek.filter((r) => r.actie === 'definitief').map((r) => alinea(r.tekst.replace(/\.$/, '') + ' op ' + datumNl(r.wanneer) + '.')),
      ...redenen.filter((r) => r.blokkeert).map((r) => melding('blokkeert', r.tekst)),
    ]],
    niveau: ['Hoe het niveau is bepaald', [
      ...n.uitleg.map(alinea),
      ...n.meldingen.map((m) => melding(m.ernst, m.tekst)),
      ...tabel(['Stap', 'Regel', 'Uitkomst', 'Reden', 'Bron'], n.stappen.map((s) => [s.stap, s.regel, s.uitkomst, s.reden, s.bron]), 'Geen stappen vastgelegd.'),
    ]],
    eisen: ['Eisen (' + tellingen.gekozen + ')', eisBlokken(gekozen)],
    afgevallen: ['Eisen die voor deze tender niet gelden (' + tellingen.afgevallen + ')',
      tabel(['Id', 'Eis', 'Regel', 'Reden', 'Bron'], af.map((e) => [e.id, e.titel, e.regel, e.reden, e.bron]), 'Geen eis is afgevallen.')],
    wijzigingen: ['Wijzigingen met reden (' + dossier.wijzigingen.length + ')',
      tabel(['Nr', 'Wat', 'Soort reden', 'Reden', 'Wie', 'Wanneer', 'Status'], dossier.wijzigingen.map((w) => [
        w.id, watVan(w), w.redenSoort, w.reden, w.door.wie + ' (' + w.door.rol + ')', datumNl(w.door.wanneer), w.status + (w.zaakId ? ' (zaak ' + w.zaakId + ')' : ''),
      ]), 'Er zijn geen wijzigingen.')],
    'open-punten': ['Open punten', openPunten.length ? lijst(openPunten) : [alinea('Er zijn geen open punten.')]],
    verantwoording: ['Verantwoording per eis',
      tabel(['Id', 'Eis', 'Onderdeel', 'Bron', 'Regel', 'Rechtmatigheid'],
        gekozen.map((e) => [e.id, e.titel, ONDERDEEL[e.vorm] || e.vorm, e.bron, e.regel, e.rechtmatigheid.status]), 'Geen eis is gekozen.')],
    logboek: ['Logboek', tabel(['Wanneer', 'Wie', 'Wat', 'Reden'],
      dossier.logboek.map((r) => [datumNl(r.wanneer), r.naam ? r.naam + ' (' + r.wie + ')' : r.wie, r.tekst, r.reden || '']), 'Het logboek is leeg.')],
  };

  return {
    titel: 'Eisenset ' + (tekstVan(inv.naam) || dossier.id) + ', SEAL-' + n.geldend,
    kenmerk: dossier.id,
    status: dossier.status,
    stempel: dossier.status === 'definitief' ? 'DEFINITIEF' : 'CONCEPT',
    datum: dossier.logboek.length ? dossier.logboek[dossier.logboek.length - 1].wanneer : '',
    tellingen,
    delen: DEELSOORTEN.filter((s) => wil.includes(s)).map((s) => ({ soort: s, titel: inhoud[s][0], blokken: inhoud[s][1] })),
    voetnoot: 'Concept, opgesteld met hulp van AI; geen juridisch advies. Gegevensbundel ' + dossier.bundel +
      '. Geen taalmodel besliste over niveau, eisen of waarden.',
  };
}
