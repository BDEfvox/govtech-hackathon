#!/usr/bin/env node
// Draait de scenario's uit kern/test/scenarios/*.json tegen het oude systeem en tegen de kern.
// Nul afhankelijkheden (alleen Node). Uitleg van de indeling: kern/test/scenarios/README.md.
//
//   node kern/test/draai-scenarios.mjs                  alle systemen, tabel per systeem; faalt sinds sites/wizard/ op 10 dec
//                                                       2026 is verwijderd (oud-site-*), gebruik --systeem kern
//   node kern/test/draai-scenarios.mjs --eis kern       faalt (exit 1) als de kern een meegeteld scenario niet haalt zonder
//                                                       verklaring (`kernAfwijking`), of er een haalt dat als afwijking staat
//   node kern/test/draai-scenarios.mjs --systeem kern   alleen dit systeem (oud-site-wizard, oud-site-eenvoudig, oud-systeem, kern)
//   node kern/test/draai-scenarios.mjs --groep niveau   alleen deze groep;  --scenario N01  alleen dit scenario
//   node kern/test/draai-scenarios.mjs --nulmeting      schrijft kern/test/scenarios/NULMETING.md opnieuw (niet draaien:
//                                                       zonder sites/wizard/ overschrijft dit de meting met een kapotte run)
//   node kern/test/draai-scenarios.mjs --json           de uitkomsten als JSON op stdout
//   node kern/test/draai-scenarios.mjs --kern <pad>     de kern staat ergens anders (bestand of map)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { Ontbreekt, SysteemFout, KoppelstukFout } from './scenarios/koppelstukken/gemeen.mjs';

const HIER = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HIER, '..', '..');
const MAP = path.join(HIER, 'scenarios');

// ------------------------------------------------------------------ opties
const args = process.argv.slice(2);
const optie = (naam) => { const i = args.indexOf('--' + naam); return i < 0 ? null : (args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : true); };
const EIS = optie('eis'), ALLEEN_SYSTEEM = optie('systeem'), ALLEEN_GROEP = optie('groep'), ALLEEN_SCENARIO = optie('scenario');
const NULMETING = optie('nulmeting') === true, ALS_JSON = optie('json') === true;
if (typeof optie('kern') === 'string') process.env.KERN_PAD = path.resolve(optie('kern'));
/** Een afwijking uit een fout van een koppelstuk: het systeem heeft de functie niet, of het systeem liep vast. */
const afwijking = (e, v) => ({ tekst: e instanceof SysteemFout || e.systeemFout ? `het systeem gaf een fout: ${e.message}` : `bestaat niet: ${e.message}`,
  bestaatNiet: !(e instanceof SysteemFout || e.systeemFout), waarom: (v && v.waarom) || '', vindplaats: v && v.vindplaats });
const vanSysteem = (e) => e instanceof Ontbreekt || e instanceof SysteemFout;

// ------------------------------------------------------------------ systemen
async function laadSystemen() {
  const [site, sys, kern] = await Promise.all([
    import('./scenarios/koppelstukken/oud-site.mjs'), import('./scenarios/koppelstukken/oud-systeem.mjs'), import('./scenarios/koppelstukken/kern.mjs'),
  ]);
  return [site.wizard, site.eenvoudig, sys.systeem, kern.kern];
}
const OUD = ['oud-site-wizard', 'oud-site-eenvoudig', 'oud-systeem'];
function geldtVoor(scenario) {
  const uit = new Set();
  for (const g of scenario.geldtVoor || ['oud-site']) {
    if (g === 'oud-site') { uit.add('oud-site-wizard'); uit.add('oud-site-eenvoudig'); } else uit.add(g);
  }
  return uit;
}

// ------------------------------------------------------------------ scenario's laden en nakijken
function laadGroepen() {
  const bestanden = fs.readdirSync(MAP).filter((f) => /^\d\d-.*\.json$/.test(f)).sort();
  const fouten = [], ids = new Set();
  const groepen = bestanden.map((bestand) => {
    const g = JSON.parse(fs.readFileSync(path.join(MAP, bestand), 'utf8'));
    g.bestand = bestand;
    for (const s of g.scenarios) {
      const waar = `${bestand} ${s.id}`;
      if (!s.id || !s.naam || !s.invoer) fouten.push(`${waar}: id, naam en invoer zijn verplicht`);
      if (ids.has(s.id)) fouten.push(`${waar}: id komt twee keer voor`);
      ids.add(s.id);
      const besluit = s.status === 'besluit-eigenaar';
      if (besluit && (!Array.isArray(s.lezingen) || s.lezingen.length < 2)) fouten.push(`${waar}: besluit-eigenaar vraagt minstens twee lezingen`);
      if (!besluit && !(s.verwacht || []).length && !(s.samenhang || []).length) fouten.push(`${waar}: geen verwachting`);
      const alle = [...(s.verwacht || []), ...(s.lezingen || []).flatMap((l) => l.verwacht || [])];
      for (const v of alle) {
        if (!v.meet) fouten.push(`${waar}: verwachting zonder 'meet'`);
        if (!v.vindplaats) fouten.push(`${waar}: verwachting ${v.meet} heeft geen vindplaats`);
        else for (const f of controleerVindplaats(v.vindplaats)) fouten.push(`${waar}: ${f}`);
      }
      if ((s.samenhang || []).length && !s.vindplaats) fouten.push(`${waar}: samenhang vraagt een vindplaats op het scenario`);
      if (s.vindplaats) for (const f of controleerVindplaats(s.vindplaats)) fouten.push(`${waar}: ${f}`);
      for (const g2 of s.geldtVoor || []) if (!['oud-site', ...OUD].includes(g2)) fouten.push(`${waar}: onbekend systeem in geldtVoor: ${g2}`);
      if (s.kernAfwijking && (!AFWIJKING[s.kernAfwijking.soort] || !String(s.kernAfwijking.reden || '').trim())) fouten.push(`${waar}: kernAfwijking vraagt een soort (${Object.keys(AFWIJKING).join(', ')}) en een reden`);
    }
    return g;
  });
  return { groepen, fouten };
}
/** Waarom de kern een scenario niet haalt: een keuze met verwijzing, een open besluit, of nog niet gebouwd. */
const AFWIJKING = { 'bewust-anders': 'bewust anders', 'wacht-op-besluit': 'wacht op besluit', 'nog-niet-gebouwd': 'nog niet gebouwd' };
const regelsVan = {};
/** Een vindplaats is "pad:regel" of "pad:van-tot", meerdere gescheiden door "; ". Het bestand moet bestaan en zo lang zijn. */
function controleerVindplaats(tekst) {
  const fouten = [];
  for (const deel of String(tekst).split(';').map((x) => x.trim()).filter(Boolean)) {
    const m = /^([^:]+):(\d+)(?:-(\d+))?$/.exec(deel);
    if (!m) { fouten.push(`vindplaats '${deel}' is geen pad:regel`); continue; }
    const p = path.join(REPO, m[1]);
    if (!fs.existsSync(p)) { fouten.push(`vindplaats ${m[1]} bestaat niet`); continue; }
    regelsVan[m[1]] ??= fs.readFileSync(p, 'utf8').split('\n').length;
    if (Number(m[3] || m[2]) > regelsVan[m[1]]) fouten.push(`vindplaats ${deel}: het bestand heeft maar ${regelsVan[m[1]]} regels`);
  }
  return fouten;
}

// ------------------------------------------------------------------ verwachtingen toetsen
const toon = (w) => { const t = typeof w === 'string' ? w : JSON.stringify(w); return t && t.length > 90 ? t.slice(0, 87) + '...' : String(t); };
function vergelijk(v, waarde, andere) {
  if ('is' in v) return [JSON.stringify(waarde) === JSON.stringify(v.is), `${toon(v.is)}`];
  if ('minstens' in v) return [typeof waarde === 'number' && waarde >= v.minstens, `minstens ${v.minstens}`];
  if ('hoogstens' in v) return [typeof waarde === 'number' && waarde <= v.hoogstens, `hoogstens ${v.hoogstens}`];
  if ('bevat' in v) return [Array.isArray(waarde) ? waarde.includes(v.bevat) : String(waarde).includes(v.bevat), `iets met ${toon(v.bevat)} erin`];
  if ('bevatNiet' in v) return [Array.isArray(waarde) ? !waarde.includes(v.bevatNiet) : !String(waarde).includes(v.bevatNiet), `niets met ${toon(v.bevatNiet)} erin`];
  if ('leeg' in v) return [(Array.isArray(waarde) ? waarde.length === 0 : !waarde) === v.leeg, v.leeg ? 'leeg' : 'niet leeg'];
  if ('isMeting' in v) return [JSON.stringify(waarde) === JSON.stringify(andere), `gelijk aan ${v.isMeting} (${toon(andere)})`];
  throw new KoppelstukFout(`verwachting op ${v.meet} heeft geen vergelijking (is, minstens, hoogstens, bevat, bevatNiet, leeg, isMeting)`);
}
/** Toetst een lijst verwachtingen op een sessie. Geeft de lijst afwijkingen: { tekst, bestaatNiet, waarom, vindplaats }. */
async function toets(sessie, verwacht) {
  const mis = [];
  for (const v of verwacht) {
    try {
      const waarde = await sessie.meet(v.meet);
      const andere = 'isMeting' in v ? await sessie.meet(v.isMeting) : undefined;
      const [goed, wat] = vergelijk(v, waarde, andere);
      if (!goed) mis.push({ tekst: `${v.meet}: verwacht ${wat}, kreeg ${toon(waarde)}`, waarom: v.waarom || '', vindplaats: v.vindplaats });
    } catch (e) {
      if (vanSysteem(e)) mis.push(afwijking(e, v));
      else throw e;
    }
  }
  return mis;
}

async function openSessie(systeem, invoer, ingang) {
  try { return { sessie: await (ingang ? ingang.open(invoer) : systeem.open(invoer)) }; } catch (e) {
    if (vanSysteem(e)) return { ontbreekt: e.message, fout: { message: e.message, systeemFout: e instanceof SysteemFout } };
    throw e;
  }
}

async function beoordeel(scenario, systeem, systemen) {
  const isKern = systeem.id === 'kern';
  if (isKern && scenario.nietVoorKern) return { uitkomst: 'niet-meegeteld', reden: scenario.nietVoorKern };
  if (!isKern && !geldtVoor(scenario).has(systeem.id)) return { uitkomst: 'niet-meegeteld', reden: scenario.buitenBereik || 'gaat niet over dit systeem' };
  try {
    if (scenario.status === 'besluit-eigenaar') {
      const o = await openSessie(systeem, scenario.invoer);
      const volgt = [];
      for (const l of scenario.lezingen) {
        if (o.ontbreekt) break;
        const mis = await toets(o.sessie, l.verwacht || []);
        if (!mis.length) volgt.push(l.naam);
      }
      const nu = o.ontbreekt ? afwijking(o.fout).tekst : (volgt.length ? `volgt nu: ${volgt.join(' en ')}` : 'volgt nu geen van de lezingen');
      return { uitkomst: 'niet-meegeteld', besluit: true, reden: `besluit-eigenaar; ${nu}` };
    }
    const mis = [];
    if ((scenario.samenhang || []).length) {
      const sm = await samenhang(scenario, systeem, systemen);
      if (sm.nietMeegeteld && !sm.length && !(scenario.verwacht || []).length) return { uitkomst: 'niet-meegeteld', reden: sm.nietMeegeteld };
      mis.push(...sm);
    }
    if ((scenario.verwacht || []).length) {
      const o = await openSessie(systeem, scenario.invoer);
      if (o.ontbreekt) mis.push(afwijking(o.fout, scenario.verwacht[0]));
      else mis.push(...await toets(o.sessie, scenario.verwacht));
    }
    const verklaring = isKern && scenario.kernAfwijking ? { verklaring: scenario.kernAfwijking } : {};
    if (!mis.length) return { uitkomst: 'geslaagd', reden: '', ...verklaring };
    return { uitkomst: 'gefaald', bestaatNiet: mis.every((m) => m.bestaatNiet), reden: mis.map((m) => m.tekst).join(' | '), afwijkingen: mis, ...verklaring };
  } catch (e) {
    if (e instanceof KoppelstukFout) return { uitkomst: 'meetlatfout', reden: e.message };
    return { uitkomst: 'meetlatfout', reden: `onverwachte fout in het koppelstuk: ${e && e.stack ? e.stack.split('\n').slice(0, 3).join(' / ') : e}` };
  }
}

/** Samenhang: dezelfde tender via elke ingang geeft dezelfde meting. Oud: de ingangen uit geldtVoor. Kern: kern.ingangen. */
async function samenhang(scenario, systeem, systemen) {
  const isKern = systeem.id === 'kern';
  const ingangen = isKern
    ? systeem.ingangen.map((i) => ({ naam: i.naam, eigen: true, open: () => openSessie(systeem, scenario.invoer, i) }))
    : systemen.filter((s) => geldtVoor(scenario).has(s.id)).map((s) => ({ naam: s.label, eigen: s.id === systeem.id, open: () => openSessie(s, scenario.invoer) }));
  const mis = [];
  for (const pad of scenario.samenhang) {
    const waarden = [];
    for (const i of ingangen) {
      const o = await i.open();
      try {
        if (o.ontbreekt) throw (o.fout.systeemFout ? new SysteemFout(o.ontbreekt) : new Ontbreekt(o.ontbreekt));
        waarden.push({ naam: i.naam, eigen: i.eigen, waarde: await o.sessie.meet(pad) });
      } catch (e) {
        if (!vanSysteem(e)) throw e;
        waarden.push({ naam: i.naam, eigen: i.eigen, ontbreekt: e.message, fout: e });
      }
    }
    const zelf = waarden.find((w) => w.eigen);
    if (zelf && zelf.ontbreekt) { mis.push(afwijking(zelf.fout, scenario)); continue; }
    // Een ingang van hetzelfde systeem die vastloopt, is zelf een afwijking; een ingang die de functie niet heeft, valt af.
    const vast = waarden.find((w) => w.ontbreekt && w.fout instanceof SysteemFout);
    if (vast) { mis.push({ ...afwijking(vast.fout, scenario), tekst: `${vast.naam}: het systeem gaf een fout: ${vast.ontbreekt}` }); continue; }
    const meetbaar = waarden.filter((w) => !w.ontbreekt);
    if (meetbaar.length < 2) { mis.nietMeegeteld = 'geen tweede ingang om mee te vergelijken'; continue; }
    const sorteer = (w) => JSON.stringify(Array.isArray(w) ? [...w].sort() : w);
    if (new Set(meetbaar.map((w) => sorteer(w.waarde))).size > 1) {
      mis.push({ tekst: `${pad} verschilt per ingang: ${meetbaar.map((w) => `${w.naam} ${toon(Array.isArray(w.waarde) ? w.waarde.length + ' stuks' : w.waarde)}`).join(', ')}`, waarom: scenario.waarom || '', vindplaats: scenario.vindplaats });
    }
  }
  return mis;
}

// ------------------------------------------------------------------ draaien
const { groepen, fouten } = laadGroepen();
if (fouten.length) {
  console.error('De scenariobestanden kloppen niet:\n  ' + fouten.join('\n  '));
  process.exit(2);
}
const systemen = (await laadSystemen());
const actief = systemen.filter((s) => !ALLEEN_SYSTEEM || NULMETING || s.id === ALLEEN_SYSTEEM);
if (!actief.length) { console.error(`Onbekend systeem: ${ALLEEN_SYSTEEM}. Kies uit: ${systemen.map((s) => s.id).join(', ')}.`); process.exit(2); }

const uitkomsten = {};   // systeem-id -> scenario-id -> uitkomst
for (const s of actief) uitkomsten[s.id] = {};
for (const g of groepen) {
  if (ALLEEN_GROEP && g.groep !== ALLEEN_GROEP) continue;
  for (const sc of g.scenarios) {
    if (ALLEEN_SCENARIO && sc.id !== ALLEEN_SCENARIO) continue;
    for (const s of actief) uitkomsten[s.id][sc.id] = await beoordeel(sc, s, systemen);
  }
}

function tel(id) {
  const t = { geslaagd: 0, gefaald: 0, bestaatNiet: 0, verklaard: 0, nietMeegeteld: 0, besluit: 0, meetlatfout: 0 };
  for (const u of Object.values(uitkomsten[id])) {
    if (u.uitkomst === 'geslaagd') t.geslaagd++;
    else if (u.uitkomst === 'gefaald') { t.gefaald++; if (u.bestaatNiet) t.bestaatNiet++; if (u.verklaring) t.verklaard++; } else if (u.uitkomst === 'meetlatfout') t.meetlatfout++;
    else { t.nietMeegeteld++; if (u.besluit) t.besluit++; }
  }
  t.meegeteld = t.geslaagd + t.gefaald;
  return t;
}
function samenvatting(s) {
  const t = tel(s.id);
  const pct = t.meegeteld ? Math.round((100 * t.geslaagd) / t.meegeteld) : 0;
  return `${s.label}: ${t.geslaagd} van ${t.meegeteld} geslaagd (${pct}%), ${t.gefaald} gefaald waarvan ${t.bestaatNiet} "bestaat niet"${s.id === 'kern' ? ` en ${t.verklaard} met een verklaring` : ''}, ${t.nietMeegeteld} niet meegeteld` +
    (t.meetlatfout ? `, ${t.meetlatfout} FOUT IN DE MEETLAT` : '');
}
const TEKEN = { geslaagd: 'geslaagd', gefaald: 'GEFAALD', 'niet-meegeteld': 'niet meegeteld', meetlatfout: 'MEETLATFOUT' };

if (ALS_JSON) {
  console.log(JSON.stringify({ systemen: actief.map((s) => ({ id: s.id, label: s.label, telling: tel(s.id) })), uitkomsten }, null, 1));
} else if (!NULMETING) {
  for (const s of actief) {
    console.log(`\n== ${s.label} ==`);
    for (const g of groepen) {
      const rijen = g.scenarios.filter((sc) => uitkomsten[s.id][sc.id]);
      if (!rijen.length) continue;
      console.log(`\n  ${g.titel}`);
      for (const sc of rijen) {
        const u = uitkomsten[s.id][sc.id];
        console.log(`  ${sc.id.padEnd(4)} ${TEKEN[u.uitkomst].padEnd(15)} ${sc.naam}${u.reden ? `\n       ${u.uitkomst === 'gefaald' ? 'reden: ' : ''}${u.reden}` : ''}`
          + (u.verklaring ? `\n       ${AFWIJKING[u.verklaring.soort]}: ${u.verklaring.reden}` : ''));
      }
    }
  }
  console.log('\n== Samenvatting ==');
  for (const s of actief) console.log(samenvatting(s));
}

if (NULMETING) schrijfNulmeting();

const meetlatfouten = actief.reduce((n, s) => n + tel(s.id).meetlatfout, 0);
if (meetlatfouten) { console.error(`\n${meetlatfouten} scenario('s) liepen vast in een koppelstuk. Dat is een fout van de meetlat, niet van het systeem.`); process.exit(2); }
if (EIS) {
  const s = actief.find((x) => x.id === EIS);
  if (!s) { console.error(`--eis ${EIS}: dit systeem is niet gedraaid.`); process.exit(2); }
  // Een scenario dat de kern niet haalt, moet een verklaring hebben; een verklaring bij een scenario dat slaagt, is verouderd.
  const u = Object.entries(uitkomsten[s.id]);
  const onverklaard = u.filter(([, x]) => x.uitkomst === 'gefaald' && !x.verklaring).map(([id]) => id);
  const verouderd = u.filter(([, x]) => x.uitkomst === 'geslaagd' && x.verklaring).map(([id]) => id);
  if (onverklaard.length) console.error(`\n--eis ${EIS}: gefaald zonder verklaring: ${onverklaard.join(', ')}.`);
  if (verouderd.length) console.error(`\n--eis ${EIS}: slaagt nu, haal 'kernAfwijking' weg bij: ${verouderd.join(', ')}.`);
  if (onverklaard.length || verouderd.length) process.exit(1);
}
process.exit(0);

// ------------------------------------------------------------------ nulmeting als document
/** Het hoofdstuk "Na integratie": per scenario het oude systeem tegenover de kern, en bij elk niet gehaald scenario waarom. */
function naIntegratie(r, oud, cel) {
  const K = uitkomsten.kern, alle = groepen.flatMap((g) => g.scenarios);
  const tk = tel('kern');
  const kernCel = (u) => (u.uitkomst === 'geslaagd' ? 'geslaagd' : u.uitkomst === 'gefaald' ? `**${u.verklaring ? AFWIJKING[u.verklaring.soort] : 'gefaald'}**` : u.besluit ? 'wacht op besluit' : '–');
  const eenZin = (tekst) => String(tekst || '').replace(/\s+/g, ' ').trim();
  r.push('## Na integratie: het oude systeem tegenover de kern', '');
  r.push(`De kern haalt ${tk.geslaagd} van de ${tk.meegeteld} scenario's die meetellen. ${tk.gefaald} haalt zij niet${tk.gefaald === tk.verklaard ? '; bij elk daarvan staat hieronder waarom' : `, waarvan ${tk.gefaald - tk.verklaard} zonder verklaring`}. ${tk.besluit} scenario's wachten op een besluit van de eigenaar en tellen nergens mee.`, '');
  const terug = alle.filter((sc) => oud.some((s) => (uitkomsten[s.id][sc.id] || {}).uitkomst === 'geslaagd') && K[sc.id].uitkomst !== 'geslaagd');
  if (!terug.length) r.push('Elk scenario dat een oud systeem haalde, haalt de kern ook.', '');
  else {
    r.push('Door een oud systeem gehaald en door de kern niet:', '');
    for (const sc of terug) r.push(`- **${sc.id}** (${oud.filter((s) => (uitkomsten[s.id][sc.id] || {}).uitkomst === 'geslaagd').map((s) => s.label).join(', ')}): ${K[sc.id].verklaring ? `${AFWIJKING[K[sc.id].verklaring.soort]}. ${eenZin(K[sc.id].verklaring.reden)}` : K[sc.id].uitkomst === 'niet-meegeteld' ? `telt voor de kern niet mee: ${eenZin(K[sc.id].reden)}` : `gefaald: ${eenZin(K[sc.id].reden)}`}`);
    r.push('');
  }
  const gehaald = (id) => Object.values(uitkomsten[id]).filter((u) => u.uitkomst === 'geslaagd').length;
  const nieuw = alle.filter((sc) => K[sc.id].uitkomst === 'geslaagd' && !oud.some((s) => (uitkomsten[s.id][sc.id] || {}).uitkomst === 'geslaagd'));
  r.push(`Nieuw gehaald (geen enkel oud systeem haalde ze): ${nieuw.length} scenario's${nieuw.length ? ` (${nieuw.map((sc) => sc.id).join(', ')})` : ''}.`, '');
  r.push('| Systeem | Geslaagd | Telt mee |', '|---|---|---|');
  for (const s of systemen) r.push(`| ${s.label} | ${gehaald(s.id)} | ${tel(s.id).meegeteld} |`);
  r.push('');

  r.push('### Wat de kern niet haalt, en waarom', '');
  for (const sc of alle.filter((x) => K[x.id].uitkomst === 'gefaald')) {
    const u = K[sc.id];
    r.push(`- **${sc.id}. ${sc.naam}.** ${u.verklaring ? `${AFWIJKING[u.verklaring.soort][0].toUpperCase()}${AFWIJKING[u.verklaring.soort].slice(1)}: ${eenZin(u.verklaring.reden)}` : `Gefaald zonder verklaring: ${eenZin(u.reden)}`}`);
  }
  r.push('', '### Wacht op een besluit van de eigenaar', '');
  for (const sc of alle.filter((x) => K[x.id].besluit)) {
    r.push(`- **${sc.id}. ${sc.naam}** ${eenZin(sc.toelichting)} De keuze: ${sc.lezingen.map((l) => l.naam).join(', of ')}. De kern ${eenZin(K[sc.id].reden.replace('besluit-eigenaar; ', ''))}${sc.kernLezing ? ` (${eenZin(sc.kernLezing)})` : ''}.`);
  }
  r.push('', '### Per scenario', '');
  r.push('| Nr | Scenario | Wizard | Eenvoudige site | Systeem | Kern |', '|---|---|---|---|---|---|');
  for (const g of groepen) {
    r.push(`| | **${g.titel}** | | | | |`);
    for (const sc of g.scenarios) r.push(`| ${sc.id} | ${sc.naam} | ${oud.map((s) => cel(uitkomsten[s.id][sc.id])).join(' | ')} | ${kernCel(K[sc.id])} |`);
  }
  r.push('', 'Een streepje betekent: het scenario gaat niet over dat systeem. "Bestaat niet" betekent: het systeem heeft de functie niet.', '');
}

function schrijfNulmeting() {
  const oud = systemen.filter((s) => OUD.includes(s.id));
  let commit = '';
  try { commit = execFileSync('git', ['-C', REPO, 'log', '-1', '--format=%h %s', '--', 'sites/demo', 'systeem', 'contracten', 'seal-formule', 'wetwacht'], { encoding: 'utf8' }).trim(); } catch (e) { commit = 'onbekend'; }
  const cel = (u) => (!u ? '' : u.uitkomst === 'geslaagd' ? 'geslaagd' : u.uitkomst === 'gefaald' ? (u.bestaatNiet ? '**bestaat niet**' : '**gefaald**') : u.besluit ? 'besluit-eigenaar' : '–');
  const r = [];
  r.push('# Nulmeting: de scenario\'s tegen het oude systeem', '');
  r.push('Dit bestand is gemaakt door `node kern/test/draai-scenarios.mjs --nulmeting`; wijzig het niet met de hand.');
  const datum = new Date().toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' });
  r.push(`Stand van de oude code: \`${commit}\`. Gedraaid op ${datum}, zonder taalmodel en zonder netwerk.`, '');
  r.push('## Uitkomst per systeem', '');
  for (const s of systemen) r.push(`- ${samenvatting(s)}`);
  r.push('', 'Een scenario telt voor een systeem alleen mee als het over dat systeem gaat. "Bestaat niet" betekent: het systeem heeft de functie niet; dat telt als gefaald. Scenario\'s met `besluit-eigenaar` tellen nergens mee.', '');
  r.push('De regel over de kern hierboven is de stand van `kern/index.js` op het moment van draaien; de uitkomst per scenario staat onder "Na integratie".', '');
  naIntegratie(r, oud, cel);
  for (const g of groepen) {
    r.push(`## ${g.titel}`, '', g.dekt ? `Dekt: ${g.dekt}` : '', '');
    r.push('| Nr | Scenario | Wizard | Eenvoudige site | Systeem |', '|---|---|---|---|---|');
    for (const sc of g.scenarios) r.push(`| ${sc.id} | ${sc.naam} | ${oud.map((s) => cel(uitkomsten[s.id][sc.id])).join(' | ')} |`);
    r.push('');
    const regels = [];
    for (const sc of g.scenarios) for (const s of oud) {
      const u = uitkomsten[s.id][sc.id];
      if (!u || u.uitkomst !== 'gefaald') continue;
      const verwacht = [...new Set((u.afwijkingen || []).map((a) => `${a.waarom}${a.waarom ? ' ' : ''}(${a.vindplaats})`))].join('; ');
      regels.push(`- **${sc.id}, ${s.label.replace('oud-site (', '').replace(')', '').replace('oud-', '')}.** Wat er gebeurde: ${u.reden}. De documenten verwachten: ${verwacht}.`);
    }
    if (regels.length) r.push('Gefaald:', '', ...regels, '');
  }
  const besluiten = groepen.flatMap((g) => g.scenarios.filter((sc) => sc.status === 'besluit-eigenaar'));
  r.push('## Besluit van de eigenaar nodig (telt niet mee)', '');
  for (const sc of besluiten) {
    r.push(`### ${sc.id}. ${sc.naam}`, '', sc.toelichting || '', '');
    for (const l of sc.lezingen) r.push(`- **${l.naam}** (${l.vindplaats || l.verwacht.map((v) => v.vindplaats).join('; ')}): ${l.verwacht.map((v) => `${v.meet} ${'is' in v ? '= ' + toon(v.is) : 'minstens' in v ? '≥ ' + v.minstens : 'hoogstens' in v ? '≤ ' + v.hoogstens : ''}`).join(', ')}`);
    r.push('', `Nu: ${oud.filter((s) => geldtVoor(sc).has(s.id)).map((s) => `${s.label}: ${uitkomsten[s.id][sc.id].reden.replace('besluit-eigenaar; ', '')}`).join('; ')}.`, '');
  }
  const extra = path.join(MAP, 'niet-opgenomen.md');
  if (fs.existsSync(extra)) r.push(fs.readFileSync(extra, 'utf8').trim(), '');
  fs.writeFileSync(path.join(MAP, 'NULMETING.md'), r.join('\n').replace(/\n{3,}/g, '\n\n'));
  console.log('Geschreven: kern/test/scenarios/NULMETING.md');
  for (const s of systemen) console.log(samenvatting(s));
}
