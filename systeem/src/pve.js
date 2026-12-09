// Individuele eisen en PvE-export (json, md, csv, doc). Pure functies; geen klok nodig:
// "gemaakt" is het moment van de laatste wijziging van de analyse.
import { heeftGeverifieerdeBron, LABEL_BRON_GEVERIFIEERD, LABEL_GEEN_GEVERIFIEERDE_BRON, LABEL_EIGEN_TEKST } from './beoordeling.js';

export class PveFout extends Error {
  constructor(code, bericht) {
    super(bericht);
    this.name = 'PveFout';
    this.code = code;
  }
}

export const DISCLAIMER = 'Concept. Niet juridisch getoetst.';
const STERKTE = {
  1: 'zelfverklaring',
  2: 'contractuele toezegging',
  3: 'document',
  4: 'test/demonstratie',
  5: 'onafhankelijke audit/certificaat',
};

const volgorde = (a, b) => {
  const va = a.volgorde ?? Infinity;
  const vb = b.volgorde ?? Infinity;
  if (va !== vb) return va < vb ? -1 : 1;
  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
};

/** Het label van een eis. 'bron geverifieerd' alleen als de bron NU geverifieerd is; een oud opgeslagen label telt niet. */
export function eisLabel(s) {
  const geverifieerd = heeftGeverifieerdeBron(s);
  if (s.eisLabel && s.eisLabel !== LABEL_BRON_GEVERIFIEERD) return s.eisLabel;
  return geverifieerd ? LABEL_BRON_GEVERIFIEERD : LABEL_GEEN_GEVERIFIEERDE_BRON;
}

export function individueleEisen(analyse) {
  return (analyse.suggesties ?? [])
    .filter((s) => ['correct', 'aangepast'].includes(s.beoordeling?.status))
    .sort(volgorde)
    .map((s, i) => {
      const geverifieerd = heeftGeverifieerdeBron(s);
      return {
      nr: `E-${String(i + 1).padStart(2, '0')}`,
      suggestieId: s.id,
      titel: s.titel,
      tekst: s.tekst,
      soort: s.soort,
      bewijs: s.bewijs ? { ...s.bewijs } : null,
      // Een citaat dat het systeem niet in de bron vond, wordt niet als citaat geëxporteerd.
      bron: s.bron ? { ...s.bron, ...(geverifieerd ? {} : { citaat: null }) } : null,
      label: eisLabel(s),
      notitie: s.eisNotitie ?? null,
      goedgekeurdDoor: s.beoordeling.door ?? null,
      goedgekeurdOp: s.beoordeling.op ?? null,
      // Extra velden (niet in CONTRACT.md, alleen toegevoegd): voor de toetsing in de export.
      aanleiding: s.aanleiding ? [...s.aanleiding] : [],
      reden: s.reden ?? null,
      controles: (s.controles ?? []).map((c) => ({ ...c })),
      bronGeverifieerd: geverifieerd,
      };
    });
}

function weggelatenLijst(analyse) {
  const regels = (analyse.weggelaten ?? []).map((w) => ({
    kandidaatId: w.kandidaatId, titel: w.titel, catalogus: w.catalogus, reden: w.reden, wie: w.wie ?? 'Regel',
  }));
  const afgekeurd = (analyse.suggesties ?? [])
    .filter((s) => s.beoordeling?.status === 'incorrect')
    .sort(volgorde)
    .map((s) => ({
      kandidaatId: s.id, titel: s.titel, catalogus: s.catalogus,
      reden: s.beoordeling.toelichting ? `Beoordeeld als incorrect: ${s.beoordeling.toelichting}` : 'Beoordeeld als incorrect door de ambtenaar.',
      wie: 'Ambtenaar',
    }));
  return [...regels, ...afgekeurd];
}

function model(analyse) {
  const eisen = individueleEisen(analyse);
  const inv = analyse.invoer ?? {};
  const suggesties = analyse.suggesties ?? [];
  const nietBeoordeeld = suggesties.filter((s) => !['correct', 'aangepast', 'incorrect'].includes(s.beoordeling?.status)).length;
  const toetsing = [];
  for (const e of eisen) for (const c of e.controles) toetsing.push({ nr: e.nr, titel: e.titel, ...c });
  return {
    meta: {
      naam: inv.naam ?? null,
      organisatie: inv.organisatie ?? null,
      seal: inv.seal ?? null,
      sealHerkomst: inv.sealHerkomst ?? null,
      gemaakt: analyse.bijgewerkt ?? analyse.aangemaakt ?? null,
      aantalEisen: eisen.length,
      aantalWeggelaten: weggelatenLijst(analyse).length,
      nietBeoordeeld,
    },
    eisen,
    weggelaten: weggelatenLijst(analyse),
    wet: (analyse.wet ?? []).map((w) => structuredClone(w)),
    controles: toetsing,
    disclaimer: DISCLAIMER,
  };
}

const sealTekst = (m) => `${String(m.seal ?? '').replace(/^seal/i, 'SEAL-') || 'SEAL onbekend'}${m.sealHerkomst ? ` (herkomst: ${m.sealHerkomst})` : ''}`;
const bewijsTekst = (b) => (b ? `${b.wat} (sterkte ${b.sterkte}: ${STERKTE[b.sterkte] ?? 'onbekend'})` : 'niet opgegeven');
function bronGetoond(e) {
  // Een citaat telt alleen als bron als het systeem het in de opgeslagen bron heeft gevonden.
  return e.bronGeverifieerd && e.label !== LABEL_EIGEN_TEKST ? e.bron : null;
}
const bronRegel = (b) => [b.titel ?? b.bronId, b.versie, b.plaats].filter(Boolean).join(', ');

function slug(naam) {
  const s = String(naam ?? '').normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  return s || 'pve';
}

// ---------- markdown
function citaatBlok(c) {
  return String(c).split(/\r?\n/).map((r) => `> ${r}`).join('\n');
}

function naarMarkdown(m) {
  const u = [];
  u.push(`# Programma van Eisen: ${m.meta.naam ?? ''}`.trimEnd());
  u.push('');
  u.push(`- **Organisatie:** ${m.meta.organisatie ?? 'niet opgegeven'}`);
  u.push(`- **SEAL:** ${sealTekst(m.meta)}`);
  u.push(`- **Gemaakt:** ${m.meta.gemaakt ?? 'onbekend'}`);
  u.push(`- **Aantal eisen:** ${m.meta.aantalEisen}`);
  u.push('');
  u.push(`> ${DISCLAIMER}`);
  if (m.meta.nietBeoordeeld) {
    u.push('');
    u.push(`**Let op:** ${m.meta.nietBeoordeeld} suggestie(s) zijn nog niet beoordeeld en staan niet in dit PvE.`);
  }
  u.push('', '## Eisen', '');
  if (!m.eisen.length) u.push('Er zijn nog geen goedgekeurde eisen.', '');
  for (const e of m.eisen) {
    u.push(`### ${e.nr} ${e.titel}`, '');
    u.push(e.tekst, '');
    u.push(`- **Soort:** ${e.soort}`);
    u.push(`- **Bewijs:** ${bewijsTekst(e.bewijs)}`);
    u.push(`- **Moment van bewijs:** ${e.bewijs?.moment ?? 'niet opgegeven'}`);
    const b = bronGetoond(e);
    if (b) {
      u.push(`- **Bron:** ${bronRegel(b)}${b.url ? ` (${b.url})` : ''}`);
      u.push('', citaatBlok(b.citaat), '');
    } else {
      u.push('- **Bron:** geen geverifieerde bron', '');
    }
    u.push(`- **Label:** ${e.label}`);
    if (e.notitie) u.push(`- **Notitie:** ${e.notitie}`);
    u.push(`- **Goedgekeurd door:** ${e.goedgekeurdDoor ?? 'onbekend'}${e.goedgekeurdOp ? ` op ${e.goedgekeurdOp}` : ''}`);
    u.push('');
  }
  u.push('## Weggelaten eisen en waarom', '');
  if (!m.weggelaten.length) u.push('Geen.', '');
  for (const w of m.weggelaten) u.push(`- **${w.titel}** (${w.kandidaatId}): ${w.reden} (${w.wie})`);
  if (m.weggelaten.length) u.push('');
  u.push('## Toetsing aan wet- en regelgeving', '');
  for (const w of m.wet) {
    u.push(`### ${w.titel}`, '', w.regel, '', `- **Uitkomst:** ${w.uitkomst}`);
    if (w.bron) u.push(`- **Bron:** ${[w.bron.plaats, w.bron.bronId].filter(Boolean).join(', ')}${w.bron.url ? ` (${w.bron.url})` : ''}${w.bron.gecontroleerdOp ? `, gecontroleerd op ${w.bron.gecontroleerdOp}` : ''}`);
    u.push('');
  }
  if (!m.wet.length) u.push('Geen wetregels in deze analyse.', '');
  u.push('### Waarschuwingen per eis', '');
  if (!m.controles.length) u.push('Geen.', '');
  for (const c of m.controles) u.push(`- ${c.nr} ${c.titel}: ${c.ernst}, ${c.tekst}${c.wet ? ` (${c.wet})` : ''}`);
  if (m.controles.length) u.push('');
  u.push('---', '', DISCLAIMER, '');
  return u.join('\n');
}

// ---------- csv
export function csvCel(w) {
  let t = String(w ?? '');
  // Voorkomt formule-uitvoering in Excel, ook na voorafgaande witruimte of een nieuwe regel.
  if (/^\s*[=+\-@]/.test(t) || /^[\t\r\n]/.test(t)) t = `'${t}`;
  return /[;"\r\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
}

function naarCsv(m) {
  const kop = ['Nr', 'Eis', 'Soort', 'Bewijs', 'Moment van bewijs', 'Bron', 'Label', 'Notitie', 'Voldoet (ja/nee)', 'Toelichting inschrijver'];
  const rijen = [kop];
  for (const e of m.eisen) {
    const b = bronGetoond(e);
    rijen.push([e.nr, `${e.titel}: ${e.tekst}`, e.soort, bewijsTekst(e.bewijs), e.bewijs?.moment ?? '', b ? bronRegel(b) : 'geen geverifieerde bron', e.label, e.notitie ?? '', '', '']);
  }
  return `﻿${rijen.map((r) => r.map(csvCel).join(';')).join('\r\n')}\r\n`;
}

// ---------- doc (HTML dat Word opent)
const h = (t) => String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

function naarDoc(m) {
  const u = [];
  u.push('<!DOCTYPE html>');
  u.push('<html lang="nl" xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word">');
  u.push('<head><meta charset="utf-8">');
  u.push(`<title>Programma van Eisen: ${h(m.meta.naam)}</title>`);
  u.push('<style>body{font-family:Calibri,Arial,sans-serif;font-size:11pt;line-height:1.4}h1{font-size:20pt}h2{font-size:15pt;margin-top:18pt}h3{font-size:12pt;margin-top:12pt}blockquote{margin:6pt 0 6pt 18pt;padding-left:8pt;border-left:3pt solid #999;color:#333}.disclaimer{font-style:italic}</style>');
  u.push('</head><body>');
  u.push(`<h1>Programma van Eisen: ${h(m.meta.naam)}</h1>`);
  u.push('<ul>');
  u.push(`<li><b>Organisatie:</b> ${h(m.meta.organisatie ?? 'niet opgegeven')}</li>`);
  u.push(`<li><b>SEAL:</b> ${h(sealTekst(m.meta))}</li>`);
  u.push(`<li><b>Gemaakt:</b> ${h(m.meta.gemaakt ?? 'onbekend')}</li>`);
  u.push(`<li><b>Aantal eisen:</b> ${m.meta.aantalEisen}</li>`);
  u.push('</ul>');
  u.push(`<p class="disclaimer">${h(DISCLAIMER)}</p>`);
  if (m.meta.nietBeoordeeld) u.push(`<p><b>Let op:</b> ${m.meta.nietBeoordeeld} suggestie(s) zijn nog niet beoordeeld en staan niet in dit PvE.</p>`);
  u.push('<h2>Eisen</h2>');
  if (!m.eisen.length) u.push('<p>Er zijn nog geen goedgekeurde eisen.</p>');
  for (const e of m.eisen) {
    u.push(`<h3>${h(e.nr)} ${h(e.titel)}</h3>`);
    u.push(`<p>${h(e.tekst)}</p>`);
    u.push('<ul>');
    u.push(`<li><b>Soort:</b> ${h(e.soort)}</li>`);
    u.push(`<li><b>Bewijs:</b> ${h(bewijsTekst(e.bewijs))}</li>`);
    u.push(`<li><b>Moment van bewijs:</b> ${h(e.bewijs?.moment ?? 'niet opgegeven')}</li>`);
    const b = bronGetoond(e);
    u.push(b ? `<li><b>Bron:</b> ${h(bronRegel(b))}${b.url ? ` (${h(b.url)})` : ''}</li>` : '<li><b>Bron:</b> geen geverifieerde bron</li>');
    u.push(`<li><b>Label:</b> ${h(e.label)}</li>`);
    if (e.notitie) u.push(`<li><b>Notitie:</b> ${h(e.notitie)}</li>`);
    u.push(`<li><b>Goedgekeurd door:</b> ${h(e.goedgekeurdDoor ?? 'onbekend')}${e.goedgekeurdOp ? ` op ${h(e.goedgekeurdOp)}` : ''}</li>`);
    u.push('</ul>');
    if (b) u.push(`<blockquote>${String(b.citaat).split(/\r?\n/).map(h).join('<br>')}</blockquote>`);
  }
  u.push('<h2>Weggelaten eisen en waarom</h2>');
  if (!m.weggelaten.length) u.push('<p>Geen.</p>');
  else u.push(`<ul>${m.weggelaten.map((w) => `<li><b>${h(w.titel)}</b> (${h(w.kandidaatId)}): ${h(w.reden)} (${h(w.wie)})</li>`).join('')}</ul>`);
  u.push('<h2>Toetsing aan wet- en regelgeving</h2>');
  for (const w of m.wet) {
    u.push(`<h3>${h(w.titel)}</h3><p>${h(w.regel)}</p><ul><li><b>Uitkomst:</b> ${h(w.uitkomst)}</li>`);
    if (w.bron) u.push(`<li><b>Bron:</b> ${h([w.bron.plaats, w.bron.bronId].filter(Boolean).join(', '))}${w.bron.url ? ` (${h(w.bron.url)})` : ''}${w.bron.gecontroleerdOp ? `, gecontroleerd op ${h(w.bron.gecontroleerdOp)}` : ''}</li>`);
    u.push('</ul>');
  }
  if (!m.wet.length) u.push('<p>Geen wetregels in deze analyse.</p>');
  u.push('<h3>Waarschuwingen per eis</h3>');
  if (!m.controles.length) u.push('<p>Geen.</p>');
  else u.push(`<ul>${m.controles.map((c) => `<li>${h(c.nr)} ${h(c.titel)}: ${h(c.ernst)}, ${h(c.tekst)}${c.wet ? ` (${h(c.wet)})` : ''}</li>`).join('')}</ul>`);
  u.push(`<hr><p class="disclaimer">${h(DISCLAIMER)}</p>`);
  u.push('</body></html>');
  return u.join('\n');
}

export function pve(analyse, formaat) {
  const m = model(analyse);
  const basis = `programma-van-eisen-${slug(m.meta.naam)}`;
  switch (formaat) {
    case 'json':
      return { inhoud: JSON.stringify(m, null, 2), mime: 'application/json; charset=utf-8', bestandsnaam: `${basis}.json` };
    case 'md':
      return { inhoud: naarMarkdown(m), mime: 'text/markdown; charset=utf-8', bestandsnaam: `${basis}.md` };
    case 'csv':
      return { inhoud: naarCsv(m), mime: 'text/csv; charset=utf-8', bestandsnaam: `${basis}.csv` };
    case 'doc':
      return { inhoud: naarDoc(m), mime: 'application/msword', bestandsnaam: `${basis}.doc` };
    default:
      throw new PveFout('onbekend_formaat', `Onbekend formaat: ${String(formaat)}. Kies json, md, csv of doc.`);
  }
}
