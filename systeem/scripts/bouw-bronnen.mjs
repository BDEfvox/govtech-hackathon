#!/usr/bin/env node
// Bouwt het brondocumentencorpus voor "Ons systeem".
//
//   node scripts/bouw-bronnen.mjs              gebruik opgeslagen originelen (download wat ontbreekt)
//   node scripts/bouw-bronnen.mjs --download   download alle originelen opnieuw
//
// Uitvoer:
//   bronnen/origineel/<bestand>        gedownloade originelen (gitignored)
//   bronnen/teksten/<bronId>.txt       uitgepakte platte tekst per bron
//   bronnen/bronnen.json               metadata per bron (incl. sha256 van het origineel)
//   data/corpus.json                   { versie, gebouwd, bronnen, passages, index } voor src/bronnen.js
//
// Downloads zijn onbetrouwbare data: ze worden alleen gelezen (pdftotext, tekstverwerking), nooit uitgevoerd.
// Een bron die niet te downloaden is, wordt overgeslagen en gemeld; er wordt geen tekst verzonnen.

import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync, copyFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tokeniseer } from '../src/bronnen.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const REPO = resolve(ROOT, '..');
const ORIGINEEL = join(ROOT, 'bronnen', 'origineel');
const TEKSTEN = join(ROOT, 'bronnen', 'teksten');
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36';
const PASSAGE_MIN = 400;
const PASSAGE_MAX = 1200;
const MAX_CORPUS_BYTES = 8 * 1024 * 1024;
const PDFTOTEXT = existsSync('/opt/homebrew/bin/pdftotext') ? '/opt/homebrew/bin/pdftotext' : 'pdftotext';

const EU = '© Europese Unie, hergebruik toegestaan met bronvermelding';
const WETTEKST = 'Wettekst, geen auteursrecht (Auteurswet art. 11)';

// formaat: pdf | html | eu-xhtml | aw-xml.  plaats: pagina | artikel-punt | artikel-lid | kop | vng | aw
const BRONNEN = [
  { id: 'eu-csf-2025', titel: 'Cloud Sovereignty Framework', uitgever: 'Europese Commissie, DG DIGIT', versie: 'v1.2.1 (oktober 2025)', datum: '2025-10',
    url: 'https://commission.europa.eu/document/download/09579818-64a6-4dd5-9577-446ab6219113_en?filename=Cloud-Sovereignty-Framework.pdf',
    soort: 'beleid', taal: 'en', licentie: EU, bestand: 'eu-csf-2025.pdf', formaat: 'pdf', plaats: 'pagina' },
  { id: 'eu-csf-guidance', titel: 'Cloud Sovereignty Framework: Implementation guidance', uitgever: 'Europese Commissie, DG DIGIT', versie: 'implementation guidance (PDF van 2026-06-03)', datum: '2026-06',
    url: 'https://commission.europa.eu/document/download/2ad80a48-166f-4c77-a513-80c53ca2a128_en?filename=Cloud+Sovereignty+Framework+-+Implementation+guidance.pdf',
    soort: 'handreiking', taal: 'en', licentie: EU, bestand: 'eu-csf-guidance.pdf', formaat: 'pdf', plaats: 'pagina' },
  { id: 'vng-handreiking-cloud-2026', titel: 'Handreiking Eisen aan gemeentelijke Cloudvoorzieningen', uitgever: 'VNG (Vereniging van Nederlandse Gemeenten)', versie: 'juli 2026 (concept na marktconsultatie)', datum: '2026-07',
    url: 'https://vng.nl/sites/default/files/2026-07/handreiking-cloud-voor-gemeenten.pdf',
    soort: 'handreiking', taal: 'nl', licentie: '© VNG, publiek gepubliceerd', bestand: 'vng-handreiking-cloud-2026.pdf', formaat: 'pdf', plaats: 'vng' },
  { id: 'gibit-2025', titel: 'GIBIT 2025: Gemeentelijke inkoopvoorwaarden bij IT-overeenkomsten (artikelen)', uitgever: 'VNG Realisatie', versie: 'GIBIT 2025 (PDF van 12 februari 2026)', datum: '2026-02-12',
    url: 'https://vng.nl/sites/default/files/2026-03/gibit-2025-artikelen.pdf',
    soort: 'voorwaarden', taal: 'nl', licentie: '© VNG Realisatie, publiek gepubliceerd (gibit.nl)', bestand: 'gibit-2025.pdf', formaat: 'pdf', plaats: 'artikel-punt' },
  { id: 'bio2-2026', titel: 'Baseline Informatiebeveiliging Overheid 2 (BIO2)', uitgever: 'Staatscourant (officiële bekendmaking)', versie: 'v1.3, Stcrt. 2026, 7416', datum: '2026',
    url: 'https://zoek.officielebekendmakingen.nl/stcrt-2026-7416-n1.html',
    soort: 'norm', taal: 'nl', licentie: 'Officiële bekendmaking in de Staatscourant, geen auteursrecht (Auteurswet art. 11)', bestand: 'bio2-2026.html', formaat: 'html', plaats: 'kop', htmlBegin: 'id="broodtekst"', htmlEind: 'Permanente link' },
  { id: 'arvodi-2025', titel: 'Algemene Rijksvoorwaarden voor het verstrekken van opdrachten tot het uitvoeren van diensten 2025 (ARVODI-2025)', uitgever: 'Rijksoverheid (PIANOo)', versie: 'ARVODI-2025', datum: '2025-03-17',
    url: 'https://www.pianoo.nl/sites/default/files/media/documents/2025-03/arvodi-2025-maart2025.pdf',
    soort: 'voorwaarden', taal: 'nl', licentie: 'Besluit van de Minister-president, publiek gepubliceerd door PIANOo', bestand: 'arvodi-2025.pdf', formaat: 'pdf', plaats: 'artikel-punt' },
  { id: 'arbit-2022', titel: 'Rectificatie besluit vaststelling ARBIT-2022 (alleen het besluit; de voorwaarden zelf staan niet in de bronnen)', uitgever: 'Staatscourant (officiële bekendmaking)', versie: 'Stcrt. 2022, 22806 (besluit van één pagina; de voorwaarden zelf staan niet in de bronnen)', datum: '2022-11-08',
    url: 'https://zoek.officielebekendmakingen.nl/stcrt-2022-22806-n1.pdf',
    soort: 'voorwaarden', taal: 'nl', licentie: 'Officiële bekendmaking in de Staatscourant, geen auteursrecht (Auteurswet art. 11)', bestand: 'arbit-2022.pdf', formaat: 'pdf', plaats: 'artikel-punt' },
  { id: 'aanbestedingswet-2012', titel: 'Aanbestedingswet 2012', uitgever: 'Rijksoverheid (wetten.overheid.nl, BWB)', versie: 'geconsolideerde tekst', datum: null,
    url: 'https://wetten.overheid.nl/BWBR0032203',
    soort: 'wet', taal: 'nl', licentie: WETTEKST, bestand: 'aanbestedingswet-2012.xml', formaat: 'aw-xml', plaats: 'aw', downloadBwb: 'BWBR0032203' },
  { id: 'gids-proportionaliteit', titel: 'Gids Proportionaliteit', uitgever: 'PIANOo, Expertisecentrum Aanbesteden', versie: '3e herziening, 1 januari 2022', datum: '2022-01-01',
    url: 'https://www.pianoo.nl/sites/default/files/media/documents/2021-10/gids_proportionaliteit_3e_herziening-januari2022.pdf',
    soort: 'handreiking', taal: 'nl', licentie: 'Publiek gepubliceerd door PIANOo (pianoo.nl/nl/regelgeving/document/12664/gids-proportionaliteit)', bestand: 'gids-proportionaliteit.pdf', formaat: 'pdf', plaats: 'pagina' },
  { id: 'avg', titel: 'Algemene verordening gegevensbescherming (AVG), Verordening (EU) 2016/679', uitgever: 'Europees Parlement en Raad van de Europese Unie', versie: 'PB L 119 van 4.5.2016 (Nederlandstalig)', datum: '2016-04-27',
    url: 'https://eur-lex.europa.eu/legal-content/NL/TXT/HTML/?uri=CELEX:32016R0679', downloadUrl: 'http://publications.europa.eu/resource/celex/32016R0679',
    soort: 'wet', taal: 'nl', licentie: EU, bestand: 'avg.xhtml', formaat: 'eu-xhtml', plaats: 'artikel-lid', accept: 'application/xhtml+xml' },
  { id: 'data-act', titel: 'Dataverordening, Verordening (EU) 2023/2854', uitgever: 'Europees Parlement en Raad van de Europese Unie', versie: 'PB L 2023/2854 van 22.12.2023 (Nederlandstalig)', datum: '2023-12-13',
    url: 'https://eur-lex.europa.eu/legal-content/NL/TXT/HTML/?uri=CELEX:32023R2854', downloadUrl: 'http://publications.europa.eu/resource/celex/32023R2854',
    soort: 'wet', taal: 'nl', licentie: EU, bestand: 'data-act.xhtml', formaat: 'eu-xhtml', plaats: 'artikel-lid', accept: 'application/xhtml+xml' },
  { id: 'rijk-cloudbeleid-2026', titel: 'Herziening rijksbreed cloudbeleid 2026', uitgever: 'Rijksoverheid (stuk aan de Tweede Kamer)', versie: 'definitief, 3 juli 2026', datum: '2026-07-03',
    url: 'https://www.tweedekamer.nl/downloads/document?id=2026D35295',
    soort: 'beleid', taal: 'nl', licentie: 'Rijksoverheid, publiek gepubliceerd via tweedekamer.nl', bestand: 'rijk-cloudbeleid-2026.pdf', formaat: 'pdf', plaats: 'pagina' },
  { id: 'hilversum-esb-leidraad', titel: 'Aanbestedingsleidraad Enterprise Service Bus (Gemeente Hilversum)', uitgever: 'Gemeente Hilversum', versie: '1.3 definitief', datum: '2026-06-22',
    url: 'lokaal:aanbestedingen/aanbesteding-hilversum-esb/documenten/Aanbestedingsleidraad ESB versie 1.3.pdf',
    soort: 'aanbesteding', taal: 'nl', licentie: 'Publiek aanbestedingsdocument van een overheidsorganisatie', bestand: 'hilversum-esb-leidraad.pdf', formaat: 'pdf', plaats: 'pagina',
    lokaal: 'aanbestedingen/aanbesteding-hilversum-esb/documenten/Aanbestedingsleidraad ESB versie 1.3.pdf' },
  { id: 'dh-leidraad', titel: 'Aanbestedingsleidraad E-Depot Den Haag (kenmerk 210162)', uitgever: 'Gemeente Den Haag', versie: '20 december 2021', datum: '2021-12-20',
    url: 'https://www.tenderned.nl/papi/tenderned-rs-tns/v2/publicaties/247525/documenten/7413962/content',
    soort: 'aanbesteding', taal: 'nl', licentie: 'Publiek aanbestedingsdocument (TenderNed)', bestand: 'dh-leidraad.pdf', formaat: 'pdf', plaats: 'pagina' },
  { id: 'dh-edepot', titel: 'Concept Overeenkomst e-depot Den Haag (kenmerk 210162)', uitgever: 'Gemeente Den Haag', versie: 'concept, 2022-2030', datum: '2022-02-10',
    url: 'https://www.tenderned.nl/papi/tenderned-rs-tns/v2/publicaties/247525/documenten/7560759/content',
    soort: 'aanbesteding', taal: 'nl', licentie: 'Publiek aanbestedingsdocument (TenderNed)', bestand: 'dh-edepot.pdf', formaat: 'pdf', plaats: 'pagina' },
  { id: 'dh-bieb', titel: 'Overeenkomst Nieuw Haags Bibliotheeksysteem (kenmerk 210078)', uitgever: 'Gemeente Den Haag', versie: 'concept-overeenkomst', datum: '2021-07-21',
    url: 'https://www.tenderned.nl/papi/tenderned-rs-tns/v2/publicaties/233644/documenten/6921901/content',
    soort: 'aanbesteding', taal: 'nl', licentie: 'Publiek aanbestedingsdocument (TenderNed)', bestand: 'dh-bieb.pdf', formaat: 'pdf', plaats: 'pagina' },
  { id: 'forum-standaardisatie', titel: 'Open standaarden: verplicht (pas toe of leg uit)', uitgever: 'Forum Standaardisatie (Logius)', versie: 'webpagina zoals opgehaald', datum: null, // datum = opgehaald-datum van het bestand (zie main)
    url: 'https://www.forumstandaardisatie.nl/open-standaarden/verplicht',
    soort: 'norm', taal: 'nl', licentie: 'Publieke website van Forum Standaardisatie', bestand: 'forum-standaardisatie.html', formaat: 'html', plaats: 'kop', htmlBegin: '<main', htmlEind: '</main>', optioneel: true },
  // Openbaar beoordelingsinstrument van de Rijksoverheid: vijf dimensies, niveaus 1–5, deels meetbare criteria.
  // Een openbare "Soeverein-app" met criteria is niet gevonden (zoektocht 9 dec 2026); dit is de dichtstbijzijnde openbare bron.
  { id: 'dictu-toetsingsinstrument-2026', titel: 'Toetsingsinstrument Soevereiniteit Clouddiensten', uitgever: 'DICTU (Rijksoverheid)', versie: 'v1.0.1 (januari 2026)', datum: '2026-01',
    url: 'https://www.dictu.nl/sites/default/files/bestanden/website/DICTU%20Toetsingsinstrument%20Soevereiniteit%20Clouddiensten%20v1.0.1.pdf',
    soort: 'handreiking', taal: 'nl', licentie: 'Rijksoverheid (DICTU), publiek gepubliceerd; geen licentievermelding in het document gevonden', bestand: 'dictu-toetsingsinstrument-2026.pdf', formaat: 'pdf', plaats: 'pagina' },
];

// ---------------------------------------------------------------------------------------------
// Downloaden

function curl(url, uit, { accept } = {}) {
  const args = ['-sL', '-m', '180', '-A', UA, '--fail', '-o', uit];
  if (accept) args.push('-H', `Accept: ${accept}`, '-H', 'Accept-Language: nl');
  args.push(url);
  execFileSync('curl', args, { stdio: ['ignore', 'ignore', 'pipe'] });
}

function haalOp(b, forceer) {
  const doel = join(ORIGINEEL, b.bestand);
  if (existsSync(doel) && !forceer && statSync(doel).size > 0) return doel;
  if (b.lokaal) {
    const bron = join(REPO, b.lokaal);
    if (!existsSync(bron)) throw new Error(`lokaal bestand ontbreekt: ${b.lokaal}`);
    copyFileSync(bron, doel);
    return doel;
  }
  let url = b.downloadUrl ?? b.url;
  if (b.downloadBwb) {
    // het register geeft per wet een manifest met de laatste toestand (_latestItem)
    const manifest = join(ORIGINEEL, `${b.id}.manifest.tmp`);
    curl(`https://repository.officiele-overheidspublicaties.nl/bwb/${b.downloadBwb}/`, manifest);
    const m = /_latestItem="([^"]+)"/.exec(readFileSync(manifest, 'utf8'));
    if (!m) throw new Error('manifest van het wettenregister bevat geen _latestItem');
    url = `https://repository.officiele-overheidspublicaties.nl/bwb/${b.downloadBwb}/${m[1]}`;
    b.downloadUrl = url;
  }
  curl(url, doel, { accept: b.accept });
  if (statSync(doel).size < 1000) throw new Error('download is vrijwel leeg (bot-check of fout?)');
  return doel;
}

// ---------------------------------------------------------------------------------------------
// Tekstextractie → blokken { tekst, pagina? }

const ENTITEITEN = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', shy: '­', ndash: '–', mdash: '—', euro: '€',
  hellip: '…', laquo: '«', raquo: '»', lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”', sbquo: '‚', bdquo: '„',
  eacute: 'é', egrave: 'è', ecirc: 'ê', euml: 'ë', iuml: 'ï', icirc: 'î', ouml: 'ö', ocirc: 'ô', uuml: 'ü', ucirc: 'û',
  auml: 'ä', acirc: 'â', agrave: 'à', aacute: 'á', ccedil: 'ç', oacute: 'ó', iacute: 'í', uacute: 'ú', ntilde: 'ñ',
  Eacute: 'É', copy: '©', reg: '®', deg: '°', sect: '§', middot: '·', bull: '•', times: '×', plusmn: '±',
  frac12: '½', sup2: '²', trade: '™', thinsp: ' ', ensp: ' ', emsp: ' ', minus: '−', rarr: '→', larr: '←',
};

function decodeer(s) {
  return s.replace(/&(#x[0-9a-fA-F]+|#\d+|[A-Za-z][A-Za-z0-9]*);/g, (m, e) => {
    if (e[0] === '#') {
      const code = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      try { return String.fromCodePoint(code); } catch { return m; }
    }
    return ENTITEITEN[e] ?? m;
  });
}

function pdfBlokken(pad) {
  const ruw = execFileSync(PDFTOTEXT, [pad, '-'], { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
  const paginas = ruw.split('\f');
  if (paginas.length && paginas[paginas.length - 1].trim() === '') paginas.pop();
  const blokken = [];
  paginas.forEach((p, i) => {
    for (const blok of p.split(/\n[ \t]*\n+/)) {
      const t = blok.replace(/[ \t]+$/gm, '').trim();
      if (t) blokken.push({ tekst: t, pagina: i + 1 });
    }
  });
  return { blokken, paginas: paginas.length };
}

// Kop- en voetregels die op de meeste pagina's staan, en losse paginanummers, vallen weg.
function filterPaginaruis(blokken, aantalPaginas) {
  const perTekst = new Map();
  for (const b of blokken) {
    if (b.tekst.length > 120) continue;
    if (!perTekst.has(b.tekst)) perTekst.set(b.tekst, new Set());
    perTekst.get(b.tekst).add(b.pagina);
  }
  const ruis = new Set();
  if (aantalPaginas >= 6) {
    for (const [t, set] of perTekst) if (set.size >= Math.max(4, aantalPaginas * 0.5)) ruis.add(t);
  }
  return blokken.filter((b) => !ruis.has(b.tekst) && !/^\d{1,3}$/.test(b.tekst) && !/^Pagina \d+ van \d+$/i.test(b.tekst));
}

function htmlBlokken(html, { koppen, begin, eind }) {
  let h = html;
  if (begin) { const i = h.indexOf(begin); if (i < 0) throw new Error(`begin-markering ${begin} niet gevonden`); h = h.slice(i); }
  if (eind) { const j = h.indexOf(eind, 1); if (j > 0) h = h.slice(0, j); }
  h = h.replace(/\s+/g, ' ');
  h = h.replace(/<!--[\s\S]*?-->/g, ' ');
  h = h.replace(/<(script|style|head|nav|footer|header|form|noscript|svg)\b[\s\S]*?<\/\1>/gi, ' ');
  if (koppen) {
    h = h.replace(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi, '\n\n\u0001$2\n\n');
    // Staatscourant-opmaak gebruikt geen h-tags maar class="tussenkop…" / "kop…"
    h = h.replace(/<(p|div)\b[^>]*class="[^"]*\b(?:tussenkop|staatscourant_kop|kop)[a-z_]*\b[^"]*"[^>]*>([\s\S]*?)<\/\1>/gi, '\n\n\u0001$2\n\n');
  }
  h = h.replace(/<br\s*\/?>/gi, ' ');
  h = h.replace(/<\/?(p|div|li|ul|ol|tr|td|th|table|tbody|thead|section|article|aside|main|dt|dd|dl|blockquote|pre|hr|caption|figure|figcaption|h[1-6]|body|html)\b[^>]*>/gi, '\n\n');
  h = h.replace(/<[^>]*>/g, '');
  h = decodeer(h);
  const blokken = [];
  for (const blok of h.split(/\n\s*\n/)) {
    const kop = blok.includes('\u0001');
    const t = blok.replace(/\u0001/g, '').replace(/[ \t\r\f\v ]+/g, ' ').replace(/\s*\n\s*/g, ' ').trim();
    if (t) blokken.push({ tekst: t, kop });
  }
  return blokken;
}

function awBlokken(xml) {
  const blokken = [];
  const artikelRe = /<artikel\b[^>]*>([\s\S]*?)<\/artikel>/g;
  let m;
  while ((m = artikelRe.exec(xml))) {
    const inhoud = m[1].replace(/<meta-data>[\s\S]*?<\/meta-data>/g, '');
    const nr = /<kop>[\s\S]*?<nr[^>]*>([^<]+)<\/nr>/.exec(inhoud)?.[1]?.trim();
    if (!nr) continue;
    const zonderKop = inhoud.replace(/<kop>[\s\S]*?<\/kop>/, '');
    const platte = (s) => decodeer(s
      .replace(/<lidnr[^>]*>[\s\S]*?<\/lidnr>/g, '')
      .replace(/<li\.nr[^>]*>([\s\S]*?)<\/li\.nr>/g, '\n$1 ')
      .replace(/<\/(al|li|lijst|tr|kop|titel)>/g, '\n')
      .replace(/<[^>]*>/g, ''))
      .split('\n').map((r) => r.replace(/\s+/g, ' ').trim()).filter(Boolean).join('\n');
    const leden = [...zonderKop.matchAll(/<lid\b[^>]*>([\s\S]*?)<\/lid>/g)];
    const groep = `art. ${nr}`;
    const delen = [];
    if (leden.length) {
      for (const l of leden) {
        const lidnr = /<lidnr[^>]*>([^<]*)<\/lidnr>/.exec(l[1])?.[1]?.trim();
        const t = platte(l[1]);
        if (t) delen.push({ tekst: lidnr ? `${lidnr}. ${t}` : t, plaats: lidnr ? `art. ${nr} lid ${lidnr}` : groep, kort: lidnr ?? '' });
      }
    } else {
      const t = platte(zonderKop);
      if (t) delen.push({ tekst: t, plaats: groep, kort: '' });
    }
    if (!delen.length || delen.every((d) => /^\[?\s*vervallen\s*\]?\.?$/i.test(d.tekst.replace(/^\d+\.\s*/, '')))) continue;
    delen.forEach((d, i) => blokken.push({ ...d, groep, groepLabel: groep, eerste: i === 0, laatste: i === delen.length - 1 }));
  }
  return blokken;
}

// ---------------------------------------------------------------------------------------------
// Plaatsbepaling

const KOP_ARTIKEL = /^Artikel\s+(\d+[a-z]?)\b\.?(?:\s+[A-Z][^.]{0,140})?$/;

function eerstelijn(t) { return t.split('\n')[0].trim(); }

function plaatsPagina(blokken) {
  return blokken.map((b) => ({ ...b, plaats: `p. ${b.pagina}`, groep: null, kort: String(b.pagina) }));
}

// pdftotext zet een artikelkop soms zonder lege regel achter de vorige alinea; knip het blok dan vóór die regel,
// zodat de kop het artikel opent in plaats van onzichtbaar midden in een blok te staan.
function splitOpArtikelkop(blokken) {
  const uit = [];
  for (const b of blokken) {
    const regels = b.tekst.split('\n');
    if (regels.length < 2) { uit.push(b); continue; }
    let huidig = [];
    const leeg = () => { const t = huidig.join('\n').trim(); if (t) uit.push({ ...b, tekst: t }); huidig = []; };
    for (const r of regels) {
      if (huidig.length && KOP_ARTIKEL.test(r.trim())) leeg();
      huidig.push(r);
    }
    leeg();
  }
  return uit;
}

function plaatsArtikel(ruweBlokken, stijl, heeftPaginas) {
  const blokken = splitOpArtikelkop(ruweBlokken);
  const uit = [];
  let art = null;
  let overweging = null;
  let sub = null; // { plaats, kort }
  for (const b of blokken) {
    const regel = eerstelijn(b.tekst);
    const kop = KOP_ARTIKEL.exec(regel);
    if (kop) {
      art = kop[1]; overweging = null; sub = null;
    } else if (/^(BIJLAGE|Bijlage)\b(?!\s*:)/.test(regel) && regel.length < 80) {
      // "Bijlage: een aanhangsel ..." is een definitie in artikel 1, geen bijlagekop
      art = null; sub = null;
    } else if (!art && stijl === 'artikel-lid' && /^\((\d{1,3})\)$/.test(b.tekst)) {
      overweging = b.tekst.slice(1, -1);
      continue; // het losse nummer zelf is geen brontekst
    } else if (art) {
      if (stijl === 'artikel-punt') {
        const los = /^(\d{1,2})\.(\d{1,3})$/.exec(b.tekst);
        if (los && los[1] === art) { sub = { plaats: `art. ${art}.${los[2]}`, kort: `${art}.${los[2]}` }; continue; }
        const inline = /^(\d{1,2})\.(\d{1,3})\s/.exec(regel);
        if (inline && inline[1] === art) sub = { plaats: `art. ${art}.${inline[2]}`, kort: `${art}.${inline[2]}` };
      } else {
        const lid = /^(\d{1,2})\.\s/.exec(regel);
        if (lid) sub = { plaats: `art. ${art} lid ${lid[1]}`, kort: lid[1] };
      }
    }
    if (art) {
      uit.push({ ...b, groep: `art. ${art}`, groepLabel: `art. ${art}`, plaats: sub?.plaats ?? `art. ${art}`, kort: sub?.kort ?? '' });
    } else if (overweging) {
      uit.push({ ...b, groep: `overweging ${overweging}`, groepLabel: `overweging ${overweging}`, plaats: `overweging ${overweging}`, kort: '' });
    } else if (heeftPaginas) {
      uit.push({ ...b, plaats: `p. ${b.pagina}`, groep: null, kort: String(b.pagina) });
    } else {
      uit.push({ ...b, plaats: 'aanhef', groep: 'aanhef', groepLabel: 'aanhef', kort: '' });
    }
  }
  return uit;
}

function plaatsKop(blokken) {
  const uit = [];
  let kop = 'begin van het document';
  for (const b of blokken) {
    if (b.kop) kop = b.tekst.length > 90 ? `${b.tekst.slice(0, 87)}…` : b.tekst;
    uit.push({ ...b, plaats: kop, groep: kop, groepLabel: kop, kort: '' });
  }
  return uit;
}

// VNG: eisen G/S/P + nummer. In het hoofdstuk staan ze als "G11 – Titel", in de bijlage PvE als losse regel "G11".
function plaatsVng(blokken) {
  // de echte kop staat in pdftotext vaak als regel binnen een blok ("10\nBijlage PvE Gemeentelijke Cloud\nEis/\nWens");
  // de inhoudsopgave heeft hem ook, dus de LAATSTE blok met die kop als regel is de bijlage zelf
  let laatsteBijlage = -1;
  blokken.forEach((b, i) => { if (b.tekst.split('\n').some((r) => r.trim() === 'Bijlage PvE Gemeentelijke Cloud')) laatsteBijlage = i; });
  const uit = [];
  let id = null;
  let inBijlage = false;
  let paginaVorig = 0;
  blokken.forEach((b, i) => {
    // in het hoofdstuk geldt een kop (en de inhoudsopgave-regels) alleen tot de paginagrens; zo blijft een
    // inhoudsopgave-regel niet aan alle volgende pagina's hangen. In de bijlage loopt een rij door.
    if (!inBijlage && b.pagina !== paginaVorig) id = null;
    paginaVorig = b.pagina;
    if (i === laatsteBijlage) { inBijlage = true; id = null; }
    if (inBijlage && /(^|\n)Bijlage\s+EMVI/i.test(b.tekst)) { inBijlage = false; id = null; }
    const regel = eerstelijn(b.tekst);
    const kopMatch = /^([GSP]\d{2})\s+[–—-]\s+\S/.exec(regel);
    if (kopMatch) id = kopMatch[1];
    else if (inBijlage && /^[GSP]\d{2}$/.test(b.tekst)) id = b.tekst;
    let plaats;
    if (inBijlage) plaats = id ? `Bijlage PvE, ${id}` : 'Bijlage PvE';
    else if (id) plaats = id;
    else plaats = `p. ${b.pagina}`;
    const grp = id ? plaats : null;
    uit.push({ ...b, plaats, groep: grp, groepLabel: plaats, kort: id ?? String(b.pagina) });
  });
  return uit;
}

// ---------------------------------------------------------------------------------------------
// Passages

function splitLang(tekst) {
  // te lange blokken: knip op zinsgrenzen (of regelgrenzen) tot stukken van ≤ PASSAGE_MAX
  const delen = [];
  let rest = tekst;
  while (rest.length > PASSAGE_MAX) {
    let knip = -1;
    for (const re of [/[.;:!?]["')\]]?\s/g, /\n/g, /\s/g]) {
      re.lastIndex = 0;
      let m;
      let laatste = -1;
      while ((m = re.exec(rest)) && m.index + m[0].length <= PASSAGE_MAX) laatste = m.index + m[0].length;
      if (laatste > PASSAGE_MIN) { knip = laatste; break; }
    }
    if (knip < 0) knip = PASSAGE_MAX;
    delen.push(rest.slice(0, knip).trim());
    rest = rest.slice(knip).trim();
  }
  if (rest) delen.push(rest);
  return delen;
}

function pakPassages(bronId, blokken) {
  // splits te lange blokken; onthoud of een stuk het begin/einde van zijn groep is
  const stukken = [];
  for (const b of blokken) {
    const delen = b.tekst.length > PASSAGE_MAX ? splitLang(b.tekst) : [b.tekst];
    delen.forEach((t, i) => stukken.push({
      ...b, tekst: t,
      eerste: b.eerste ?? undefined, laatste: b.laatste ?? undefined,
      _eersteStuk: i === 0, _laatsteStuk: i === delen.length - 1,
    }));
  }
  // groepsgrenzen bepalen (voor "hele artikel in één passage")
  stukken.forEach((s, i) => {
    const vorige = stukken[i - 1];
    const volgende = stukken[i + 1];
    s._groepBegin = !!s.groep && (!vorige || vorige.groep !== s.groep);
    s._groepEinde = !!s.groep && (!volgende || volgende.groep !== s.groep);
  });
  const passages = [];
  let cur = null;
  const sluit = () => {
    if (!cur) return;
    const eerste = cur.stukken[0];
    const laatste = cur.stukken[cur.stukken.length - 1];
    let plaats = eerste.plaats;
    if (eerste.groep) {
      if ((eerste._groepBegin && laatste._groepEinde) || eerste.plaats === eerste.groepLabel) plaats = eerste.groepLabel;
      else if (laatste.plaats !== eerste.plaats && laatste.kort) plaats = `${eerste.plaats}–${laatste.kort}`;
    } else if (laatste.pagina && eerste.pagina && laatste.pagina !== eerste.pagina) {
      plaats = `p. ${eerste.pagina}–${laatste.pagina}`;
    }
    passages.push({ id: `${bronId}#${passages.length + 1}`, bronId, plaats, tekst: cur.stukken.map((s) => s.tekst).join('\n\n') });
    cur = null;
  };
  for (const s of stukken) {
    if (cur) {
      const lengte = cur.lengte + 2 + s.tekst.length;
      const zelfdeGroep = s.groep ? cur.groep === s.groep : (cur.groep === null && cur.lengte < PASSAGE_MIN);
      if (!(zelfdeGroep && lengte <= PASSAGE_MAX)) sluit();
    }
    if (!cur) cur = { stukken: [], lengte: -2, groep: s.groep ?? null };
    cur.stukken.push(s);
    cur.lengte += 2 + s.tekst.length;
  }
  sluit();
  return passages;
}

// ---------------------------------------------------------------------------------------------
// BM25-index

function bouwIndex(passages, geenIndex) {
  const termen = new Map();
  const dl = new Array(passages.length).fill(0);
  let totaal = 0;
  let geteld = 0;
  passages.forEach((p, i) => {
    if (geenIndex.has(p.bronId)) return;
    const tf = new Map();
    const tokens = tokeniseer(p.tekst);
    for (const t of tokens) tf.set(t, (tf.get(t) ?? 0) + 1);
    dl[i] = tokens.length;
    totaal += tokens.length;
    geteld++;
    for (const [t, n] of tf) {
      if (!termen.has(t)) termen.set(t, []);
      termen.get(t).push(i, n);
    }
  });
  const obj = {};
  for (const t of [...termen.keys()].sort()) obj[t] = termen.get(t);
  return { N: geteld, avgdl: Math.round((totaal / Math.max(1, geteld)) * 1000) / 1000, k1: 1.2, b: 0.75, dl, termen: obj };
}

// ---------------------------------------------------------------------------------------------
// Hoofdprogramma

function sha256(pad) {
  return createHash('sha256').update(readFileSync(pad)).digest('hex');
}

function extraheer(b, pad) {
  if (b.formaat === 'pdf') {
    const { blokken, paginas } = pdfBlokken(pad);
    const schoon = filterPaginaruis(blokken, paginas);
    if (b.plaats === 'pagina') return plaatsPagina(schoon);
    if (b.plaats === 'vng') return plaatsVng(schoon);
    return plaatsArtikel(schoon, b.plaats, true);
  }
  const ruw = readFileSync(pad, 'utf8');
  if (b.formaat === 'aw-xml') return awBlokken(ruw);
  if (b.formaat === 'eu-xhtml') return plaatsArtikel(htmlBlokken(ruw, { koppen: false }), b.plaats, false);
  if (b.formaat === 'html') return plaatsKop(htmlBlokken(ruw, { koppen: true, begin: b.htmlBegin, eind: b.htmlEind }));
  throw new Error(`onbekend formaat ${b.formaat}`);
}

// Opgehaald-datum = datum van het opgeslagen bestand (mtime), niet een vaste waarde.
function opgehaaldOp(b, pad) {
  return statSync(pad).mtime.toISOString().slice(0, 10);
}

function main() {
  const forceer = process.argv.includes('--download');
  mkdirSync(ORIGINEEL, { recursive: true });
  mkdirSync(TEKSTEN, { recursive: true });
  mkdirSync(join(ROOT, 'data'), { recursive: true });

  const metas = [];
  const passages = [];
  const mislukt = [];
  const teksten = [];
  for (const b of BRONNEN) {
    let pad;
    try {
      pad = haalOp(b, forceer);
      const blokken = extraheer(b, pad);
      const ps = pakPassages(b.id, blokken);
      const tekst = ps.map((p) => p.tekst).join('\n\n');
      if (tekst.length < 500) throw new Error(`te weinig tekst uitgepakt (${tekst.length} tekens)`);
      teksten.push([join(TEKSTEN, `${b.id}.txt`), `${tekst}\n`]);
      const meta = {
        id: b.id, titel: b.titel, uitgever: b.uitgever, versie: b.versie, datum: b.datum, url: b.url,
        ...(b.downloadUrl ? { downloadUrl: b.downloadUrl } : {}),
        opgehaald: opgehaaldOp(b, pad), sha256: sha256(pad), soort: b.soort, taal: b.taal, licentie: b.licentie, tekens: tekst.length,
      };
      if (b.id === 'forum-standaardisatie') meta.datum = meta.opgehaald; // webpagina: de toestand op de ophaaldatum
      if (b.id === 'aanbestedingswet-2012') {
        const inwerking = /inwerkingtreding="(\d{4}-\d{2}-\d{2})"/.exec(readFileSync(pad, 'utf8').slice(0, 2000))?.[1];
        meta.datum = inwerking ?? null;
        meta.versie = `geconsolideerde tekst per ${inwerking ?? 'onbekend'}`;
      }
      metas.push(meta);
      passages.push(...ps);
      console.log(`${b.id.padEnd(30)} ${String(tekst.length).padStart(8)} tekens ${String(ps.length).padStart(5)} passages`);
    } catch (e) {
      const reden = String(e.stderr ?? e.message ?? e).trim().split('\n')[0];
      mislukt.push({ id: b.id, reden });
      console.error(`OVERGESLAGEN ${b.id}: ${reden}`);
    }
  }

  const kritiek = mislukt.filter((m) => !BRONNEN.find((b) => b.id === m.id).optioneel);
  if (kritiek.length) {
    console.error(`\nMislukt (niet optioneel), er wordt niets geschreven: ${kritiek.map((m) => `${m.id} (${m.reden})`).join('; ')}`);
    process.exit(1);
  }

  const geenIndex = new Set();
  let json;
  for (const kandidaat of [null, 'data-act', 'avg']) {
    if (kandidaat) geenIndex.add(kandidaat);
    json = JSON.stringify({
      versie: 1,
      gebouwd: new Date().toISOString(),
      bronnen: metas,
      ...(geenIndex.size ? { zonderIndex: [...geenIndex] } : {}),
      passages,
      index: bouwIndex(passages, geenIndex),
    });
    if (Buffer.byteLength(json) <= MAX_CORPUS_BYTES) break;
    console.warn(`corpus.json is ${(Buffer.byteLength(json) / 1048576).toFixed(1)} MB: index van ${kandidaat ?? 'eerste kandidaat'} wordt weggelaten`);
  }
  if (Buffer.byteLength(json) > MAX_CORPUS_BYTES) {
    console.error(`\ncorpus.json is nog ${(Buffer.byteLength(json) / 1048576).toFixed(2)} MB, boven de grens van ${MAX_CORPUS_BYTES / 1048576} MB, ook zonder index van ${[...geenIndex].join(', ')}; niet geschreven.`);
    process.exit(1);
  }
  for (const [pad, inhoud] of teksten) writeFileSync(pad, inhoud);
  writeFileSync(join(ROOT, 'bronnen', 'bronnen.json'), `${JSON.stringify(metas, null, 2)}\n`);
  writeFileSync(join(ROOT, 'data', 'corpus.json'), json);
  console.log(`\ncorpus.json: ${(Buffer.byteLength(json) / 1048576).toFixed(2)} MB, ${passages.length} passages, ${metas.length} bronnen${geenIndex.size ? `, zonder index: ${[...geenIndex].join(', ')}` : ''}`);
  if (mislukt.length) console.log(`Overgeslagen bronnen: ${mislukt.map((m) => `${m.id} (${m.reden})`).join('; ')}`);
}

main();
