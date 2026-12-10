(function (root) {
  const CS = root.CS = root.CS || {};

  // Privacy: dit bestand leest ALLEEN kolomkoppen (de eerste niet-lege rij per blad).
  // Gegevensrijen worden nooit bewaard, gelogd of teruggegeven. Geen netwerk, geen bibliotheken.

  const MAX_KOLOMMEN = 500;
  const CSV_BYTES = 65536;
  const MAX_UITGEPAKT = 64 * 1024 * 1024;   // veiligheidsgrens per onderdeel (zipbom)
  const MAX_BESTAND = 2 * 1024 * 1024 * 1024;
  const MAX_KLEIN_ONDERDEEL = 8 * 1024 * 1024;
  const INVOER_STUK = 16384;

  const stat = { gelezenBytes: 0, uitgepaktBytes: 0 };

  const fout = (tekst) => Object.assign(new Error(tekst), { lezerFout: true });

  const MELDING_XLS = 'Dit is een oud Excel-bestand (.xls). Sla het bestand op als .xlsx of .csv en probeer het opnieuw.';
  const MELDING_WACHTWOORD = 'Dit bestand is met een wachtwoord beveiligd of versleuteld. ' +
    'Sla het zonder wachtwoord op als .xlsx of .csv en probeer het opnieuw.';
  const MELDING_KAPOT = 'Dit is geen geldig bestand, of het is beschadigd. Open het in Excel en sla het opnieuw op als .xlsx of .csv.';
  const MELDING_GROOT = 'Dit bestand is te groot of heeft een formaat (ZIP64) dat niet wordt ondersteund. ' +
    'Sla het op als .csv, of maak het bestand kleiner.';

  // ---------- gedeelde hulpfuncties ----------

  const ENTITEITEN = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };

  // Eerst de XML-entiteiten, daarna de OOXML-escape voor tekens (bv. _x000D_).
  function decodeerEntiteiten(s) {
    return s.replace(/&(#x[0-9a-fA-F]+|#[0-9]+|amp|lt|gt|quot|apos);/g, (m, e) => {
      if (ENTITEITEN[e]) return ENTITEITEN[e];
      const n = e[1] === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      try { return String.fromCodePoint(n); } catch (x) { return ''; }
    }).replace(/_x([0-9a-fA-F]{4})_/g, (m, h) => String.fromCharCode(parseInt(h, 16)));
  }

  function kolomIndex(ref) {
    const m = /^[A-Za-z]+/.exec(ref);
    return m ? [...m[0].toUpperCase()].reduce((n, letter) => n * 26 + letter.charCodeAt(0) - 64, 0) - 1 : -1;
  }

  const lijktOpGetal = (s) => /^[-+]?[\d\s.,]+(e[-+]?\d+)?%?$/i.test(s) && /\d/.test(s);
  const begintMet = (bytes, ...kenmerk) => kenmerk.every((b, i) => bytes[i] === b);
  const isOle = (bytes) => begintMet(bytes, 0xD0, 0xCF, 0x11, 0xE0);   // oud .xls of versleuteld

  // Maakt van ruwe koppen (array met mogelijk gaten) een nette lijst en voegt waarschuwingen toe.
  function rondKoppenAf(bladnaam, ruw, waarschuwingen, extraKolommenBuiten) {
    let koppen = Array.from(ruw, (k) => String(k ?? '').trim());
    const afgekapt = extraKolommenBuiten || koppen.length > MAX_KOLOMMEN;
    koppen = koppen.slice(0, MAX_KOLOMMEN);
    while (koppen.length && koppen[koppen.length - 1] === '') koppen.pop();
    const gevuld = koppen.filter(Boolean);
    const blad = `"${bladnaam}"`;
    if (afgekapt) {
      waarschuwingen.push(`Blad ${blad} heeft meer dan ${MAX_KOLOMMEN} kolommen. Wij gebruiken alleen de eerste ${MAX_KOLOMMEN}.`);
    }
    if (!gevuld.length) {
      waarschuwingen.push(`Blad ${blad} is leeg. Er is geen rij met kolomkoppen gevonden.`);
      return [];
    }
    const gezien = {};
    const dubbel = gevuld.filter((k) => {
      const sleutel = k.toLowerCase(), eerder = gezien[sleutel];
      gezien[sleutel] = (eerder || 0) + 1;
      return eerder === 1;
    });
    if (dubbel.length) {
      waarschuwingen.push(`Blad ${blad} heeft kolomnamen die vaker voorkomen: ${dubbel.join(', ')}. Controleer of dit klopt.`);
    }
    if (gevuld.every(lijktOpGetal)) {
      waarschuwingen.push(`De eerste rij van blad ${blad} bestaat alleen uit getallen. Dit lijkt geen rij met kolomkoppen. ` +
        'Controleer of de kolomnamen in de eerste rij staan.');
    }
    return koppen;
  }

  // ---------- CSV ----------

  const SCHEIDERS = [';', ',', '\t', '|'];

  // Leest een record vanaf pos. Geeft { velden, volgende, openQuote }.
  function leesRecord(t, pos, scheid) {
    const velden = [];
    let veld = '', inQ = false, begin = true;
    for (let i = pos; i < t.length; i++) {
      const c = t[i];
      if (inQ) {
        if (c !== '"') veld += c;
        else if (t[i + 1] === '"') { veld += '"'; i++; } else inQ = false;
      } else if (c === '"' && begin) {
        inQ = true; begin = false;
      } else if (c === scheid) {
        velden.push(veld); veld = ''; begin = true;
      } else if (c === '\n' || c === '\r') {
        if (c === '\r' && t[i + 1] === '\n') i++;
        velden.push(veld);
        return { velden, volgende: i + 1, openQuote: false };
      } else {
        veld += c; begin = false;
      }
    }
    velden.push(veld);
    return { velden, volgende: t.length, openQuote: inQ };
  }

  // Het teken dat in het eerste record het vaakst buiten aanhalingstekens staat.
  function kiesScheider(t, pos) {
    const tel = Object.fromEntries(SCHEIDERS.map((s) => [s, 0]));
    let inQ = false;
    for (let i = pos; i < t.length; i++) {
      const c = t[i];
      if (c === '"') { if (inQ && t[i + 1] === '"') i++; else inQ = !inQ; }
      else if (!inQ && (c === '\n' || c === '\r')) break;
      else if (!inQ && tel[c] !== undefined) tel[c]++;
    }
    const max = Math.max(...Object.values(tel));
    return max ? SCHEIDERS.find((s) => tel[s] === max) : ',';
  }

  const BOMS = [['utf-8', 0xEF, 0xBB, 0xBF], ['utf-16le', 0xFF, 0xFE], ['utf-16be', 0xFE, 0xFF]];

  function decodeerCsv(bytes, bestandIsGroter) {
    const bom = BOMS.find(([, ...kenmerk]) => begintMet(bytes, ...kenmerk));
    if (bom) return new TextDecoder(bom[0]).decode(bytes.subarray(bom.length - 1), { stream: bestandIsGroter });
    try {
      // stream:true zodat een afgesneden teken aan het eind van het stuk geen fout geeft
      return new TextDecoder('utf-8', { fatal: true }).decode(bytes, { stream: true });
    } catch (e) {
      try { return new TextDecoder('windows-1252').decode(bytes); }
      catch (e2) { return new TextDecoder('iso-8859-1').decode(bytes); }
    }
  }

  async function leesCsv(file, naam) {
    const bytes = await leesBytes(file, 0, CSV_BYTES);
    if (begintMet(bytes, 0x50, 0x4B, 0x03, 0x04)) {
      throw fout('Dit bestand heeft de extensie .csv, maar het is een Excel-bestand. Hernoem het naar .xlsx of sla het op als .csv.');
    }
    if (isOle(bytes)) throw fout(MELDING_XLS);
    if (bytes[0] !== 0xFF && bytes[0] !== 0xFE && bytes.subarray(0, 4096).includes(0)) throw fout(MELDING_KAPOT);
    const tekst = decodeerCsv(bytes, file.size > CSV_BYTES);

    // lege regels aan het begin overslaan, daarna eventueel de Excel-regel "sep=;"
    let pos = 0;
    while (pos < tekst.length && /[\r\n]/.test(tekst[pos])) pos++;
    const sep = /^sep=(.)\r?\n/i.exec(tekst.slice(pos, pos + 12));
    if (sep) pos += sep[0].length;
    const scheid = sep ? sep[1] : kiesScheider(tekst, pos);

    let koppen = [], afgesneden = false;
    while (pos < tekst.length) {
      const rec = leesRecord(tekst, pos, scheid);
      pos = rec.volgende;
      if (rec.velden.every((v) => v.trim() === '')) continue;
      koppen = rec.velden;
      afgesneden = rec.openQuote || (file.size > CSV_BYTES && pos >= tekst.length);
      break;
    }
    const waarschuwingen = afgesneden ? ['De eerste rij is erg lang of niet goed afgesloten. Controleer de kolomnamen.'] : [];
    const kolommen = rondKoppenAf(naam, koppen, waarschuwingen);
    return { bestandsnaam: file.name, soort: 'csv', bladen: [{ naam, kolommen }], waarschuwingen };
  }

  // ---------- ZIP ----------

  const dv = (u8) => new DataView(u8.buffer, u8.byteOffset, u8.byteLength);

  async function leesBytes(blob, van, tot) {
    const buf = await blob.slice(van, tot).arrayBuffer();
    stat.gelezenBytes += buf.byteLength;
    return new Uint8Array(buf);
  }

  async function leesCentraleMap(blob) {
    const grootte = blob.size;
    if (grootte < 22) throw fout(MELDING_KAPOT);
    const staart = await leesBytes(blob, grootte - Math.min(grootte, 22 + 65535), grootte);
    const d = dv(staart);
    let p = staart.length - 22;
    while (p >= 0 && d.getUint32(p, true) !== 0x06054b50) p--;
    if (p < 0) throw fout(MELDING_KAPOT);
    const aantal = d.getUint16(p + 10, true), cdGrootte = d.getUint32(p + 12, true), cdOffset = d.getUint32(p + 16, true);
    if (aantal === 0xFFFF || cdGrootte === 0xFFFFFFFF || cdOffset === 0xFFFFFFFF) throw fout(MELDING_GROOT);
    if (cdOffset + cdGrootte > grootte || cdGrootte > 16 * 1024 * 1024) throw fout(MELDING_KAPOT);
    const cd = await leesBytes(blob, cdOffset, cdOffset + cdGrootte);
    const c = dv(cd), items = {}, dec = new TextDecoder('utf-8');
    for (let n = 0, o = 0; n < aantal; n++) {
      if (o + 46 > cd.length || c.getUint32(o, true) !== 0x02014b50) throw fout(MELDING_KAPOT);
      const [vlag, methode] = [8, 10].map((x) => c.getUint16(o + x, true));
      const [gcomp, gonc, lokaal] = [20, 24, 42].map((x) => c.getUint32(o + x, true));
      const [naamLengte, extra, commentaar] = [28, 30, 32].map((x) => c.getUint16(o + x, true));
      const naam = dec.decode(cd.subarray(o + 46, o + 46 + naamLengte));
      if ([gcomp, gonc, lokaal].includes(0xFFFFFFFF)) throw fout(MELDING_GROOT);
      items[naam.replace(/^\/+/, '')] = { methode, gcomp, gonc, lokaal, versleuteld: (vlag & 1) === 1 };
      o += 46 + naamLengte + extra + commentaar;
    }
    return items;
  }

  async function dataBereik(blob, e) {
    const kop = await leesBytes(blob, e.lokaal, e.lokaal + 30);
    const d = dv(kop);
    if (kop.length < 30 || d.getUint32(0, true) !== 0x04034b50) throw fout(MELDING_KAPOT);
    const start = e.lokaal + 30 + d.getUint16(26, true) + d.getUint16(28, true);
    if (start + e.gcomp > blob.size) throw fout(MELDING_KAPOT);
    return [start, start + e.gcomp];
  }

  // Geeft { read(), cancel() } met de uitgepakte bytes van een onderdeel (read -> {done, value}).
  // We voeren de gecomprimeerde bytes zelf in kleine stukken aan en alleen als de lezer erom vraagt:
  // zo wordt van een groot blad alleen het begin gelezen en uitgepakt (ook in browsers/Node
  // die anders eerst het hele onderdeel zouden inlezen).
  async function onderdeelStroom(blob, e) {
    if (e.versleuteld) throw fout(MELDING_WACHTWOORD);
    if (e.methode !== 0 && e.methode !== 8) throw fout(MELDING_KAPOT);
    let [pos, eind] = await dataBereik(blob, e);
    const volgendStuk = () => {
      const van = pos;
      pos = Math.min(pos + INVOER_STUK, eind);
      return leesBytes(blob, van, pos);
    };
    if (e.methode === 0) {
      return {
        read: async () => (pos >= eind ? { done: true } : { done: false, value: await volgendStuk() }),
        cancel: async () => { pos = eind; }
      };
    }
    const ds = new DecompressionStream('deflate-raw');
    const w = ds.writable.getWriter(), r = ds.readable.getReader();
    let leesP = null, schrijfP = null, gesloten = false, klaar = false;
    return {
      async read() {
        if (klaar) return { done: true };
        leesP = leesP || r.read();
        for (;;) {
          if (!schrijfP && pos < eind) schrijfP = volgendStuk().then((u8) => w.write(u8)).then(() => { schrijfP = null; });
          else if (!schrijfP && !gesloten) { gesloten = true; w.close().catch(() => {}); }
          const wachten = [leesP.then((gelezen) => ({ gelezen }))];
          if (schrijfP) wachten.push(schrijfP.then(() => ({})));
          const { gelezen } = await Promise.race(wachten);
          if (gelezen) {
            leesP = null;
            klaar = gelezen.done;
            return gelezen;
          }
        }
      },
      async cancel() {
        klaar = true;
        try { await r.cancel(); } catch (x) { /* al klaar */ }
        try { await w.abort(); } catch (x) { /* al klaar */ }
        schrijfP?.catch(() => {});
      }
    };
  }

  // Leest een onderdeel streamend als tekst. verwerk(stuk, einde) geeft true terug als we kunnen stoppen.
  async function leesTekstStroom(blob, e, verwerk) {
    const stroom = await onderdeelStroom(blob, e);
    const dec = new TextDecoder('utf-8');
    let totaal = 0;
    try {
      for (;;) {
        const r = await stroom.read();
        if (r.done) { verwerk(dec.decode(), true); return; }
        totaal += r.value.length;
        stat.uitgepaktBytes += r.value.length;
        if (totaal > MAX_UITGEPAKT) throw fout(MELDING_GROOT);
        if (verwerk(dec.decode(r.value, { stream: true }), false)) return;
      }
    } finally {
      await stroom.cancel();
    }
  }

  async function leesKleinOnderdeel(blob, e) {
    if (e.gonc > MAX_KLEIN_ONDERDEEL) throw fout(MELDING_GROOT);
    let tekst = '';
    await leesTekstStroom(blob, e, (s) => { tekst += s; });
    return tekst;
  }

  // ---------- XLSX ----------

  function tekstUitSi(xml) {
    const schoon = xml.replace(/<rPh[\s\S]*?<\/rPh>/g, '').replace(/<phoneticPr[^>]*\/>/g, '');
    return Array.from(schoon.matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g), (m) => decodeerEntiteiten(m[1])).join('');
  }

  function attr(tag, naam) {
    const m = new RegExp(`(?:^|[\\s:])${naam}="([^"]*)"`).exec(tag);
    return m ? decodeerEntiteiten(m[1]) : null;
  }

  function leesCellen(rijXml) {
    let volgende = 0;
    return Array.from(rijXml.matchAll(/<c(\s[^>]*?)?(?:\/>|>([\s\S]*?)<\/c>)/g), ([, a = '', inhoud = '']) => {
      const ref = attr(a, 'r');
      let kol = ref ? kolomIndex(ref) : volgende;
      if (kol < 0) kol = volgende;
      volgende = kol + 1;
      const t = attr(a, 't') || 'n';
      const v = /<v(?:\s[^>]*)?>([\s\S]*?)<\/v>/.exec(inhoud)?.[1];
      const cel = { kol, tekst: '', idx: -1 };   // idx: plaats in de gedeelde teksten
      if (t === 'inlineStr') {
        const is = /<is(?:\s[^>]*)?>([\s\S]*?)<\/is>/.exec(inhoud);
        cel.tekst = is ? tekstUitSi(is[1]) : '';
      } else if (v !== undefined) {
        if (t === 's') cel.idx = Number.isNaN(parseInt(v, 10)) ? -1 : parseInt(v, 10);
        else if (t === 'b') cel.tekst = v.trim() === '1' ? 'WAAR' : 'ONWAAR';
        else cel.tekst = decodeerEntiteiten(v);
      }
      return cel;
    });
  }

  // Leest streamend tot de eerste niet-lege rij compleet is. Geeft de cellen van die rij (of []).
  async function leesEersteRij(blob, e) {
    let buf = '', gevonden = [];
    await leesTekstStroom(blob, e, (stuk) => {
      buf += stuk;
      for (;;) {
        const s = /<row[\s>\/]/.exec(buf);
        if (!s) {
          // houd alleen een staart over voor het geval '<row' over de stukgrens valt
          buf = buf.slice(-8);
          return false;
        }
        const gt = buf.indexOf('>', s.index);
        if (gt >= 0 && buf[gt - 1] === '/') { buf = buf.slice(gt + 1); continue; }     // <row .../> is leeg
        const eind = gt < 0 ? -1 : buf.indexOf('</row>', gt);
        if (eind < 0) { buf = buf.slice(s.index); return false; }
        const cellen = leesCellen(buf.slice(gt + 1, eind)).filter((c) => c.idx >= 0 || c.tekst.trim() !== '');
        buf = buf.slice(eind + 6);
        if (cellen.length) { gevonden = cellen; return true; }
      }
    });
    return gevonden;
  }

  async function leesGedeeldeTekst(blob, e, nodig) {
    const hoogste = Math.max(...nodig), uit = {};
    let nummer = 0, buf = '';
    await leesTekstStroom(blob, e, (stuk) => {
      buf += stuk;
      for (;;) {
        const s = /<si(?:\s[^>]*)?(\/?)>/.exec(buf);
        if (!s) { buf = buf.slice(-8); return false; }
        const begin = s.index + s[0].length;
        let tekst = '';
        if (s[1] === '/') {
          buf = buf.slice(begin);
        } else {
          const eind = buf.indexOf('</si>', begin);
          if (eind < 0) { buf = buf.slice(s.index); return false; }
          if (nodig.has(nummer)) tekst = tekstUitSi(buf.slice(begin, eind));
          buf = buf.slice(eind + 5);
        }
        if (nodig.has(nummer)) uit[nummer] = tekst;
        if (++nummer > hoogste) return true;
      }
    });
    return uit;
  }

  function pad(basis, doel) {
    if (doel.startsWith('/')) return doel.replace(/^\/+/, '');
    const uit = [];
    (basis + doel).split('/').forEach((d) => {
      if (d === '..') uit.pop(); else if (d !== '.' && d !== '') uit.push(d);
    });
    return uit.join('/');
  }

  async function leesXlsx(file) {
    if (typeof DecompressionStream === 'undefined') {
      throw fout('Deze browser kan Excel-bestanden niet lezen. Gebruik een recente versie van Chrome, Edge, Firefox of Safari, ' +
        'of lever een .csv-bestand aan.');
    }
    const items = await leesCentraleMap(file);
    const wbItem = items['xl/workbook.xml'];
    if (!wbItem) throw fout('Dit lijkt geen Excel-werkmap (.xlsx). Open het bestand in Excel en sla het opnieuw op als .xlsx.');
    const wb = await leesKleinOnderdeel(file, wbItem);
    const relsItem = items['xl/_rels/workbook.xml.rels'];
    const rels = {};
    if (relsItem) {
      for (const [, a] of (await leesKleinOnderdeel(file, relsItem)).matchAll(/<Relationship\b([^>]*?)\/?>/g)) {
        const rid = attr(a, 'Id'), doel = attr(a, 'Target');
        if (rid && doel) rels[rid] = { doel, type: attr(a, 'Type') || '' };
      }
    }
    const bladen = [];
    let nr = 0;
    for (const [, a] of wb.matchAll(/<sheet\b([^>]*?)\/?>/g)) {
      nr++;
      const rId = attr(a, 'id');       // r:id (voorvoegsel kan anders heten)
      const rel = rId ? rels[rId] : null;
      if (rel?.type && !/\/worksheet$/.test(rel.type)) continue;   // grafiekbladen e.d. hebben geen koppen
      bladen.push({
        naam: attr(a, 'name') || `Blad${nr}`,
        verborgen: (attr(a, 'state') || 'visible') !== 'visible',
        bestand: rel ? pad('xl/', rel.doel) : `xl/worksheets/sheet${nr}.xml`
      });
    }
    if (!bladen.length) throw fout('Dit Excel-bestand bevat geen werkbladen.');

    const nodig = new Set();
    for (const blad of bladen) {
      if (!items[blad.bestand]) throw fout(MELDING_KAPOT);
      blad.cellen = await leesEersteRij(file, items[blad.bestand]);
      blad.cellen.forEach((c) => { if (c.idx >= 0 && c.kol < MAX_KOLOMMEN) nodig.add(c.idx); });
    }
    const ssItem = items['xl/sharedStrings.xml'];
    const gedeeld = nodig.size && ssItem ? await leesGedeeldeTekst(file, ssItem, nodig) : {};

    const waarschuwingen = [];
    const uit = bladen.map(({ naam, verborgen, cellen }) => {
      const ruw = [];
      let buiten = false;
      cellen.forEach((c) => {
        if (c.kol >= MAX_KOLOMMEN) buiten = true;
        else ruw[c.kol] = c.idx >= 0 ? (gedeeld[c.idx] || '') : c.tekst;
      });
      if (verborgen) {
        waarschuwingen.push(`Blad "${naam}" is verborgen in Excel. Wij hebben het wel gelezen. Controleer of u dit blad wilt gebruiken.`);
      }
      return { naam, kolommen: rondKoppenAf(naam, ruw, waarschuwingen, buiten) };
    });
    return { bestandsnaam: file.name, soort: 'xlsx', bladen: uit, waarschuwingen };
  }

  // ---------- publieke functie ----------

  async function leesKoppen(file) {
    stat.gelezenBytes = 0;
    stat.uitgepaktBytes = 0;
    if (!file || typeof file.slice !== 'function' || typeof file.name !== 'string' || !file.name) throw fout(MELDING_KAPOT);
    const { name: naam } = file, punt = naam.lastIndexOf('.');
    const ext = punt >= 0 ? naam.slice(punt).toLowerCase() : '';
    if (ext === '.xls') throw fout(MELDING_XLS);
    if (ext !== '.xlsx' && ext !== '.csv') throw fout('Dit bestandstype wordt niet ondersteund. Lever een .xlsx- of .csv-bestand aan.');
    if (file.size === 0) throw fout('Dit bestand is leeg.');
    if (file.size > MAX_BESTAND) throw fout(MELDING_GROOT);
    try {
      if (ext === '.csv') return await leesCsv(file, punt > 0 ? naam.slice(0, punt) : naam);
      const kop = await leesBytes(file, 0, 8);
      if (isOle(kop)) throw fout(MELDING_WACHTWOORD);
      if (!begintMet(kop, 0x50, 0x4B)) throw fout(MELDING_KAPOT);
      return await leesXlsx(file);
    } catch (e) {
      if (e?.lezerFout) throw e;
      throw fout(MELDING_KAPOT);
    }
  }

  CS.lezer = { ondersteund: ['.xlsx', '.csv'], leesKoppen, _statistiek: stat };
})(typeof globalThis !== 'undefined' ? globalThis : this);
