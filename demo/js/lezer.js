(function (root) {
  var CS = root.CS = root.CS || {};

  // Privacy: dit bestand leest ALLEEN kolomkoppen (de eerste niet-lege rij per blad).
  // Gegevensrijen worden nooit bewaard, gelogd of teruggegeven. Geen netwerk, geen bibliotheken.

  var MAX_KOLOMMEN = 500;
  var CSV_BYTES = 65536;
  var MAX_UITGEPAKT = 64 * 1024 * 1024;   // veiligheidsgrens per onderdeel (zipbom)
  var MAX_BESTAND = 2 * 1024 * 1024 * 1024;
  var MAX_KLEIN_ONDERDEEL = 8 * 1024 * 1024;

  var stat = { gelezenBytes: 0, uitgepaktBytes: 0 };

  function fout(tekst) {
    var e = new Error(tekst);
    e.lezerFout = true;
    return e;
  }

  var MELDING_XLS = 'Dit is een oud Excel-bestand (.xls). Sla het bestand op als .xlsx of .csv en probeer het opnieuw.';
  var MELDING_WACHTWOORD = 'Dit bestand is met een wachtwoord beveiligd of versleuteld. Sla het zonder wachtwoord op als .xlsx of .csv en probeer het opnieuw.';
  var MELDING_KAPOT = 'Dit is geen geldig bestand, of het is beschadigd. Open het in Excel en sla het opnieuw op als .xlsx of .csv.';
  var MELDING_GROOT = 'Dit bestand is te groot of heeft een formaat (ZIP64) dat niet wordt ondersteund. Sla het op als .csv, of maak het bestand kleiner.';

  // ---------- gedeelde hulpfuncties ----------

  function decodeerEntiteiten(s) {
    if (s.indexOf('&') === -1 && s.indexOf('_x') === -1) return s;
    s = s.replace(/&(#x[0-9a-fA-F]+|#[0-9]+|amp|lt|gt|quot|apos);/g, function (m, e) {
      switch (e) {
        case 'amp': return '&';
        case 'lt': return '<';
        case 'gt': return '>';
        case 'quot': return '"';
        case 'apos': return "'";
      }
      var n = e.charAt(1) === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      try { return String.fromCodePoint(n); } catch (x) { return ''; }
    });
    // OOXML-escape voor tekens, bv. _x000D_
    return s.replace(/_x([0-9a-fA-F]{4})_/g, function (m, h) { return String.fromCharCode(parseInt(h, 16)); });
  }

  function kolomIndex(ref) {
    var m = /^([A-Za-z]+)/.exec(ref || '');
    if (!m) return -1;
    var letters = m[1].toUpperCase(), n = 0;
    for (var i = 0; i < letters.length; i++) n = n * 26 + (letters.charCodeAt(i) - 64);
    return n - 1;
  }

  function lijktOpGetal(s) {
    return /^[-+]?[\d\s.,]+(e[-+]?\d+)?%?$/i.test(s) && /\d/.test(s);
  }

  // Maakt van ruwe koppen (array met mogelijk gaten) een nette lijst en voegt waarschuwingen toe.
  function rondKoppenAf(bladnaam, ruw, waarschuwingen, extraKolommenBuiten) {
    var koppen = [];
    for (var i = 0; i < ruw.length; i++) koppen.push(String(ruw[i] === undefined ? '' : ruw[i]).trim());
    var afgekapt = !!extraKolommenBuiten;
    if (koppen.length > MAX_KOLOMMEN) { koppen = koppen.slice(0, MAX_KOLOMMEN); afgekapt = true; }
    while (koppen.length && koppen[koppen.length - 1] === '') koppen.pop();
    var vul = koppen.filter(function (k) { return k !== ''; });
    var b = '"' + bladnaam + '"';
    if (afgekapt) {
      waarschuwingen.push('Blad ' + b + ' heeft meer dan ' + MAX_KOLOMMEN + ' kolommen. Wij gebruiken alleen de eerste ' + MAX_KOLOMMEN + '.');
    }
    if (!vul.length) {
      waarschuwingen.push('Blad ' + b + ' is leeg. Er is geen rij met kolomkoppen gevonden.');
      return [];
    }
    var gezien = {}, dubbel = [];
    vul.forEach(function (k) {
      var sl = k.toLowerCase();
      if (gezien[sl] === 1) dubbel.push(k);
      gezien[sl] = (gezien[sl] || 0) + 1;
    });
    if (dubbel.length) {
      waarschuwingen.push('Blad ' + b + ' heeft kolomnamen die vaker voorkomen: ' + dubbel.join(', ') + '. Controleer of dit klopt.');
    }
    if (vul.every(lijktOpGetal)) {
      waarschuwingen.push('De eerste rij van blad ' + b + ' bestaat alleen uit getallen. Dit lijkt geen rij met kolomkoppen. Controleer of de kolomnamen in de eerste rij staan.');
    }
    return koppen;
  }

  function bestandsnaamZonderExtensie(naam) {
    var i = naam.lastIndexOf('.');
    return i > 0 ? naam.slice(0, i) : naam;
  }

  // ---------- CSV ----------

  var SCHEIDERS = [';', ',', '\t', '|'];

  function leesRecord(t, pos, scheid) {
    // Leest een record vanaf pos. Geeft { velden, volgende, openQuote }.
    var velden = [], veld = '', inQ = false, i = pos, n = t.length, begin = true, hadQuote = false;
    for (; i < n; i++) {
      var c = t.charAt(i);
      if (inQ) {
        if (c === '"') {
          if (t.charAt(i + 1) === '"') { veld += '"'; i++; } else { inQ = false; }
        } else { veld += c; }
      } else if (c === '"' && begin) {
        inQ = true; begin = false; hadQuote = true;
      } else if (c === scheid) {
        velden.push(veld); veld = ''; begin = true; hadQuote = false;
      } else if (c === '\n' || c === '\r') {
        if (c === '\r' && t.charAt(i + 1) === '\n') i++;
        velden.push(veld);
        return { velden: velden, volgende: i + 1, openQuote: false };
      } else {
        veld += c; begin = false;
      }
    }
    velden.push(veld);
    return { velden: velden, volgende: n, openQuote: inQ };
  }

  function telScheiders(t, pos) {
    // telt scheidingstekens buiten aanhalingstekens in het eerste record
    var tel = {}, inQ = false;
    SCHEIDERS.forEach(function (s) { tel[s] = 0; });
    for (var i = pos; i < t.length; i++) {
      var c = t.charAt(i);
      if (c === '"') { if (inQ && t.charAt(i + 1) === '"') i++; else inQ = !inQ; }
      else if (!inQ && (c === '\n' || c === '\r')) break;
      else if (!inQ && tel[c] !== undefined) tel[c]++;
    }
    return tel;
  }

  function decodeerCsv(bytes, bestandIsGroter) {
    var b = bytes;
    if (b.length >= 3 && b[0] === 0xEF && b[1] === 0xBB && b[2] === 0xBF) {
      return new TextDecoder('utf-8').decode(b.subarray(3), { stream: bestandIsGroter });
    }
    if (b.length >= 2 && b[0] === 0xFF && b[1] === 0xFE) return new TextDecoder('utf-16le').decode(b.subarray(2), { stream: bestandIsGroter });
    if (b.length >= 2 && b[0] === 0xFE && b[1] === 0xFF) return new TextDecoder('utf-16be').decode(b.subarray(2), { stream: bestandIsGroter });
    try {
      // stream:true zodat een afgesneden teken aan het eind van het stuk geen fout geeft
      return new TextDecoder('utf-8', { fatal: true }).decode(b, { stream: true });
    } catch (e) {
      try { return new TextDecoder('windows-1252').decode(b); }
      catch (e2) { return new TextDecoder('iso-8859-1').decode(b); }
    }
  }

  async function leesCsv(file, naam) {
    var buf = await file.slice(0, CSV_BYTES).arrayBuffer();
    stat.gelezenBytes += buf.byteLength;
    var bytes = new Uint8Array(buf);
    if (bytes.length >= 4 && bytes[0] === 0x50 && bytes[1] === 0x4B && bytes[2] === 0x03 && bytes[3] === 0x04) {
      throw fout('Dit bestand heeft de extensie .csv, maar het is een Excel-bestand. Hernoem het naar .xlsx of sla het op als .csv.');
    }
    if (bytes.length >= 4 && bytes[0] === 0xD0 && bytes[1] === 0xCF && bytes[2] === 0x11 && bytes[3] === 0xE0) {
      throw fout(MELDING_XLS);
    }
    for (var z = 0; z < Math.min(bytes.length, 4096); z++) {
      if (bytes[z] === 0 && !(bytes[0] === 0xFF || bytes[0] === 0xFE)) throw fout(MELDING_KAPOT);
    }
    var tekst = decodeerCsv(bytes, file.size > CSV_BYTES);
    var pos = 0, scheid = null, waarschuwingen = [];

    // lege regels aan het begin overslaan
    while (pos < tekst.length && /[\r\n]/.test(tekst.charAt(pos))) pos++;
    // Excel-regel "sep=;"
    var sep = /^sep=(.)\r?\n/i.exec(tekst.slice(pos, pos + 12));
    if (sep) { scheid = sep[1]; pos += sep[0].length; }
    if (scheid === null) {
      var tel = telScheiders(tekst, pos), beste = ',', max = 0;
      SCHEIDERS.forEach(function (s) { if (tel[s] > max) { max = tel[s]; beste = s; } });
      scheid = beste;
    }
    var koppen = null, afgesneden = false;
    while (pos < tekst.length) {
      var rec = leesRecord(tekst, pos, scheid);
      pos = rec.volgende;
      var leeg = rec.velden.every(function (v) { return v.trim() === ''; });
      if (!leeg) {
        koppen = rec.velden;
        afgesneden = rec.openQuote || (file.size > CSV_BYTES && pos >= tekst.length);
        break;
      }
    }
    if (afgesneden) {
      waarschuwingen.push('De eerste rij is erg lang of niet goed afgesloten. Controleer de kolomnamen.');
    }
    var lijst = rondKoppenAf(naam, koppen || [], waarschuwingen);
    return {
      bestandsnaam: file.name,
      soort: 'csv',
      bladen: [{ naam: naam, kolommen: lijst }],
      waarschuwingen: waarschuwingen
    };
  }

  // ---------- ZIP ----------

  function dv(u8) { return new DataView(u8.buffer, u8.byteOffset, u8.byteLength); }

  async function leesBytes(blob, van, tot) {
    var buf = await blob.slice(van, tot).arrayBuffer();
    stat.gelezenBytes += buf.byteLength;
    return new Uint8Array(buf);
  }

  async function leesCentraleMap(blob) {
    var grootte = blob.size;
    if (grootte < 22) throw fout(MELDING_KAPOT);
    var staartLen = Math.min(grootte, 22 + 65535);
    var staart = await leesBytes(blob, grootte - staartLen, grootte);
    var d = dv(staart), p = -1;
    for (var i = staart.length - 22; i >= 0; i--) {
      if (d.getUint32(i, true) === 0x06054b50) { p = i; break; }
    }
    if (p < 0) throw fout(MELDING_KAPOT);
    var aantal = d.getUint16(p + 10, true);
    var cdGrootte = d.getUint32(p + 12, true);
    var cdOffset = d.getUint32(p + 16, true);
    if (aantal === 0xFFFF || cdGrootte === 0xFFFFFFFF || cdOffset === 0xFFFFFFFF) throw fout(MELDING_GROOT);
    if (cdOffset + cdGrootte > grootte || cdGrootte > 16 * 1024 * 1024) throw fout(MELDING_KAPOT);
    var cd = await leesBytes(blob, cdOffset, cdOffset + cdGrootte);
    var c = dv(cd), o = 0, items = {}, dec = new TextDecoder('utf-8');
    for (var n = 0; n < aantal; n++) {
      if (o + 46 > cd.length || c.getUint32(o, true) !== 0x02014b50) throw fout(MELDING_KAPOT);
      var vlag = c.getUint16(o + 8, true);
      var methode = c.getUint16(o + 10, true);
      var gcomp = c.getUint32(o + 20, true);
      var gonc = c.getUint32(o + 24, true);
      var nl = c.getUint16(o + 28, true), el = c.getUint16(o + 30, true), cl = c.getUint16(o + 32, true);
      var lokaal = c.getUint32(o + 42, true);
      var naam = dec.decode(cd.subarray(o + 46, o + 46 + nl));
      if (gcomp === 0xFFFFFFFF || gonc === 0xFFFFFFFF || lokaal === 0xFFFFFFFF) throw fout(MELDING_GROOT);
      items[naam.replace(/^\/+/, '')] = { naam: naam, methode: methode, gcomp: gcomp, gonc: gonc, lokaal: lokaal, versleuteld: (vlag & 1) === 1 };
      o += 46 + nl + el + cl;
    }
    return items;
  }

  async function dataBereik(blob, e) {
    var kop = await leesBytes(blob, e.lokaal, e.lokaal + 30);
    var d = dv(kop);
    if (kop.length < 30 || d.getUint32(0, true) !== 0x04034b50) throw fout(MELDING_KAPOT);
    var start = e.lokaal + 30 + d.getUint16(26, true) + d.getUint16(28, true);
    if (start + e.gcomp > blob.size) throw fout(MELDING_KAPOT);
    return [start, start + e.gcomp];
  }

  // Geeft { read(), cancel() } met de uitgepakte bytes van een onderdeel (read -> {done, value}).
  // We voeren de gecomprimeerde bytes zelf in kleine stukken aan en alleen als de lezer erom vraagt:
  // zo wordt van een groot blad alleen het begin gelezen en uitgepakt (ook in browsers/Node
  // die anders eerst het hele onderdeel zouden inlezen).
  var INVOER_STUK = 16384;

  async function onderdeelStroom(blob, e) {
    if (e.versleuteld) throw fout(MELDING_WACHTWOORD);
    if (e.methode !== 0 && e.methode !== 8) throw fout(MELDING_KAPOT);
    var b = await dataBereik(blob, e);
    var pos = b[0], eind = b[1];
    if (e.methode === 0) {
      return {
        read: async function () {
          if (pos >= eind) return { done: true };
          var tot = Math.min(pos + INVOER_STUK, eind);
          var u8 = await leesBytes(blob, pos, tot);
          pos = tot;
          return { done: false, value: u8 };
        },
        cancel: async function () { pos = eind; }
      };
    }
    var ds = new DecompressionStream('deflate-raw');
    var w = ds.writable.getWriter(), r = ds.readable.getReader();
    var leesP = null, schrijfP = null, gesloten = false, klaar = false;
    function voerStuk() {
      var van = pos, tot = Math.min(pos + INVOER_STUK, eind);
      pos = tot;
      return leesBytes(blob, van, tot).then(function (u8) { return w.write(u8); }).then(function () { schrijfP = null; });
    }
    return {
      read: async function () {
        if (klaar) return { done: true };
        if (!leesP) leesP = r.read();
        for (;;) {
          var wachten = [leesP.then(function (x) { return { lees: x }; })];
          if (schrijfP) wachten.push(schrijfP.then(function () { return {}; }));
          else if (pos < eind) { schrijfP = voerStuk(); wachten.push(schrijfP.then(function () { return {}; })); }
          else if (!gesloten) { gesloten = true; w.close().catch(function () {}); }
          var uit = await Promise.race(wachten);
          if (uit.lees) {
            leesP = null;
            if (uit.lees.done) klaar = true;
            return uit.lees;
          }
        }
      },
      cancel: async function () {
        klaar = true;
        try { await r.cancel(); } catch (x) { /* al klaar */ }
        try { await w.abort(); } catch (x) { /* al klaar */ }
        if (schrijfP) schrijfP.catch(function () {});
      }
    };
  }

  // Leest een onderdeel streamend als tekst. verwerk(stuk, einde) geeft true terug als we kunnen stoppen.
  async function leesTekstStroom(blob, e, verwerk) {
    var stroom = await onderdeelStroom(blob, e);
    var dec = new TextDecoder('utf-8');
    var totaal = 0;
    try {
      for (;;) {
        var r = await stroom.read();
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
    var tekst = '';
    await leesTekstStroom(blob, e, function (s) { tekst += s; return false; });
    return tekst;
  }

  // ---------- XLSX ----------

  function tekstUitSi(xml) {
    xml = xml.replace(/<rPh[\s\S]*?<\/rPh>/g, '').replace(/<phoneticPr[^>]*\/>/g, '');
    var uit = '', re = /<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g, m;
    while ((m = re.exec(xml))) uit += decodeerEntiteiten(m[1]);
    return uit;
  }

  function attr(tag, naam) {
    var re = new RegExp('(?:^|[\\s:])' + naam + '="([^"]*)"');
    var m = re.exec(tag);
    return m ? decodeerEntiteiten(m[1]) : null;
  }

  function leesCellen(rijXml) {
    var cellen = [], re = /<c(\s[^>]*?)?(?:\/>|>([\s\S]*?)<\/c>)/g, m, volgende = 0;
    while ((m = re.exec(rijXml))) {
      var a = m[1] || '', inhoud = m[2] || '';
      var ref = attr(a, 'r');
      var kol = ref ? kolomIndex(ref) : volgende;
      if (kol < 0) kol = volgende;
      volgende = kol + 1;
      var t = attr(a, 't') || 'n';
      var vm = /<v(?:\s[^>]*)?>([\s\S]*?)<\/v>/.exec(inhoud);
      var cel = { kol: kol, type: t, tekst: '', idx: -1 };
      if (t === 'inlineStr') {
        var im = /<is(?:\s[^>]*)?>([\s\S]*?)<\/is>/.exec(inhoud);
        cel.tekst = im ? tekstUitSi(im[1]) : '';
      } else if (vm) {
        var v = vm[1];
        if (t === 's') { cel.idx = parseInt(v, 10); if (isNaN(cel.idx)) cel.idx = -1; }
        else if (t === 'b') cel.tekst = v.trim() === '1' ? 'WAAR' : 'ONWAAR';
        else cel.tekst = decodeerEntiteiten(v);
      }
      cellen.push(cel);
    }
    return cellen;
  }

  function celIsLeeg(c) { return c.idx < 0 && c.tekst.trim() === ''; }

  // Leest streamend tot de eerste niet-lege rij compleet is. Geeft de cellen van die rij (of []).
  async function leesEersteRij(blob, e) {
    var buf = '', gevonden = null;
    await leesTekstStroom(blob, e, function (stuk, einde) {
      buf += stuk;
      for (;;) {
        var s = /<row[\s>\/]/.exec(buf);
        if (!s) {
          // houd alleen een staart over voor het geval '<row' over de stukgrens valt
          if (buf.length > 8) buf = buf.slice(buf.length - 8);
          return false;
        }
        var gt = buf.indexOf('>', s.index);
        if (gt < 0) { buf = buf.slice(s.index); return false; }
        if (buf.charAt(gt - 1) === '/') { buf = buf.slice(gt + 1); continue; }     // <row .../> is leeg
        var eind = buf.indexOf('</row>', gt);
        if (eind < 0) { buf = buf.slice(s.index); return false; }
        var cellen = leesCellen(buf.slice(gt + 1, eind)).filter(function (c) { return !celIsLeeg(c); });
        buf = buf.slice(eind + 6);
        if (cellen.length) { gevonden = cellen; return true; }
      }
    });
    return gevonden || [];
  }

  async function leesGedeeldeTekst(blob, e, nodig) {
    var lijst = Object.keys(nodig).map(Number), uit = {};
    if (!lijst.length) return uit;
    var hoogste = Math.max.apply(null, lijst), index = 0, buf = '';
    await leesTekstStroom(blob, e, function (stuk) {
      buf += stuk;
      for (;;) {
        var s = /<si(?:\s[^>]*)?(\/?)>/.exec(buf);
        if (!s) { if (buf.length > 8) buf = buf.slice(buf.length - 8); return false; }
        var tekst;
        if (s[1] === '/') {
          tekst = '';
          buf = buf.slice(s.index + s[0].length);
        } else {
          var eind = buf.indexOf('</si>', s.index + s[0].length);
          if (eind < 0) { buf = buf.slice(s.index); return false; }
          tekst = nodig[index] ? tekstUitSi(buf.slice(s.index + s[0].length, eind)) : '';
          buf = buf.slice(eind + 5);
        }
        if (nodig[index]) uit[index] = tekst;
        index++;
        if (index > hoogste) return true;
      }
    });
    return uit;
  }

  function pad(basis, doel) {
    if (doel.charAt(0) === '/') return doel.replace(/^\/+/, '');
    var delen = (basis + doel).split('/'), uit = [];
    delen.forEach(function (d) {
      if (d === '..') uit.pop(); else if (d !== '.' && d !== '') uit.push(d);
    });
    return uit.join('/');
  }

  async function leesXlsx(file) {
    if (typeof DecompressionStream === 'undefined') {
      throw fout('Deze browser kan Excel-bestanden niet lezen. Gebruik een recente versie van Chrome, Edge, Firefox of Safari, of lever een .csv-bestand aan.');
    }
    var items = await leesCentraleMap(file);
    var wbItem = items['xl/workbook.xml'];
    if (!wbItem) throw fout('Dit lijkt geen Excel-werkmap (.xlsx). Open het bestand in Excel en sla het opnieuw op als .xlsx.');
    var wb = await leesKleinOnderdeel(file, wbItem);
    var relsItem = items['xl/_rels/workbook.xml.rels'];
    var rels = {};
    if (relsItem) {
      var relXml = await leesKleinOnderdeel(file, relsItem), rm, rre = /<Relationship\b([^>]*?)\/?>/g;
      while ((rm = rre.exec(relXml))) {
        var rid = attr(rm[1], 'Id'), doel = attr(rm[1], 'Target'), type = attr(rm[1], 'Type') || '';
        if (rid && doel) rels[rid] = { doel: doel, type: type };
      }
    }
    var bladen = [], sm, sre = /<sheet\b([^>]*?)\/?>/g, nr = 0;
    while ((sm = sre.exec(wb))) {
      nr++;
      var naam = attr(sm[1], 'name') || ('Blad' + nr);
      var staat = attr(sm[1], 'state') || 'visible';
      var rId = attr(sm[1], 'id');       // r:id (voorvoegsel kan anders heten)
      var rel = rId ? rels[rId] : null;
      var bestand = rel ? pad('xl/', rel.doel) : 'xl/worksheets/sheet' + nr + '.xml';
      if (rel && !/\/worksheet$/.test(rel.type) && rel.type) continue;   // grafiekbladen e.d. hebben geen koppen
      bladen.push({ naam: naam, verborgen: staat !== 'visible', bestand: bestand });
    }
    if (!bladen.length) throw fout('Dit Excel-bestand bevat geen werkbladen.');

    var waarschuwingen = [];
    var nodig = {};
    for (var i = 0; i < bladen.length; i++) {
      var it = items[bladen[i].bestand];
      if (!it) throw fout(MELDING_KAPOT);
      bladen[i].cellen = await leesEersteRij(file, it);
      bladen[i].cellen.forEach(function (c) { if (c.idx >= 0 && c.kol < MAX_KOLOMMEN) nodig[c.idx] = true; });
    }
    var gedeeld = {};
    if (Object.keys(nodig).length) {
      var ssItem = items['xl/sharedStrings.xml'];
      if (ssItem) gedeeld = await leesGedeeldeTekst(file, ssItem, nodig);
    }
    var uit = bladen.map(function (b) {
      var ruw = [], buiten = false;
      b.cellen.forEach(function (c) {
        if (c.kol >= MAX_KOLOMMEN) { buiten = true; return; }
        var t = c.idx >= 0 ? (gedeeld[c.idx] || '') : c.tekst;
        ruw[c.kol] = t;
      });
      if (b.verborgen) waarschuwingen.push('Blad "' + b.naam + '" is verborgen in Excel. Wij hebben het wel gelezen. Controleer of u dit blad wilt gebruiken.');
      return { naam: b.naam, kolommen: rondKoppenAf(b.naam, ruw, waarschuwingen, buiten) };
    });
    return { bestandsnaam: file.name, soort: 'xlsx', bladen: uit, waarschuwingen: waarschuwingen };
  }

  // ---------- publieke functie ----------

  async function leesKoppen(file) {
    stat.gelezenBytes = 0; stat.uitgepaktBytes = 0;
    if (!file || typeof file.slice !== 'function' || typeof file.name !== 'string' || !file.name) {
      throw fout(MELDING_KAPOT);
    }
    var naam = file.name, lc = naam.toLowerCase();
    var ext = lc.lastIndexOf('.') >= 0 ? lc.slice(lc.lastIndexOf('.')) : '';
    if (ext === '.xls') throw fout(MELDING_XLS);
    if (ext !== '.xlsx' && ext !== '.csv') {
      throw fout('Dit bestandstype wordt niet ondersteund. Lever een .xlsx- of .csv-bestand aan.');
    }
    if (file.size === 0) throw fout('Dit bestand is leeg.');
    if (file.size > MAX_BESTAND) throw fout(MELDING_GROOT);
    try {
      if (ext === '.csv') return await leesCsv(file, bestandsnaamZonderExtensie(naam));
      var kop = await leesBytes(file, 0, 8);
      if (kop[0] === 0xD0 && kop[1] === 0xCF && kop[2] === 0x11 && kop[3] === 0xE0) throw fout(MELDING_WACHTWOORD);
      if (!(kop[0] === 0x50 && kop[1] === 0x4B)) throw fout(MELDING_KAPOT);
      return await leesXlsx(file);
    } catch (e) {
      if (e && e.lezerFout) throw e;
      throw fout(MELDING_KAPOT);
    }
  }

  CS.lezer = {
    ondersteund: ['.xlsx', '.csv'],
    leesKoppen: leesKoppen,
    _statistiek: stat
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
